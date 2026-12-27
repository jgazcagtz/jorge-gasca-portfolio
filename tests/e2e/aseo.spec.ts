import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  aseoAgents, aseoCaveats, aseoCiRuns, aseoEvidenceBuckets, aseoRole,
  aseoScenarios, aseoSimulationParameters, aseoSimulationUi, aseoUi,
} from "../../lib/aseo";
import { getCaseStudy } from "../../lib/case-studies";

const locales = ["en", "es"] as const;
type Locale = typeof locales[number];
const study = getCaseStudy("aseo")!;
const anchors = ["architecture", "verification", "engineering", "role", "glossary"];
const github = "https://github.com/jgazcagtz/jorge-gasca-portfolio";
const disclaimers = {
  en: "Interactive architecture demonstration — simulated execution",
  es: "Demostración interactiva de la arquitectura — ejecución simulada",
};
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const route = (locale: Locale) => locale === "en" ? "/work/aseo" : "/es/work/aseo";
const localized = (locale: Locale, path: string) => locale === "en" ? path : `/es${path}`;
const agents = (page: Page) => page.locator('button[aria-controls="aseo-explorer"]');
const simRoot = (page: Page) => page.locator('div[aria-labelledby="aseo-simulator-title"]');
const control = (page: Page, locale: Locale, key: "play" | "pause" | "next" | "previous" | "reset") =>
  page.getByRole("button", { name: aseoSimulationUi[key][locale], exact: true });

async function loadSimulator(page: Page) {
  await page.locator("#aseo-simulator-title").scrollIntoViewIfNeeded();
  await expect(page.locator("#aseo-scenario")).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
}

function stateValue(page: Page, label: string) {
  return simRoot(page).locator("dl > div").filter({ has: page.locator("dt", { hasText: label }) }).locator("dd");
}

async function expectFocusVisible(locator: Locator) {
  await expect(locator).toBeFocused();
  const outline = await locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return { width: parseFloat(style.outlineWidth), style: style.outlineStyle };
  });
  expect(outline.width).toBeGreaterThanOrEqual(2);
  expect(outline.style).not.toBe("none");
}

for (const locale of locales) {
  test(`${locale}: ASEO hero, discovery, related work and evidence image contracts`, async ({ page, request }) => {
    const response = await page.goto(route(locale), { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page.locator("main#main-content")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(study.copy[locale].title);
    await expect(page.locator("main > header")).toContainText(study.copy[locale].summary);
    await expect(page.locator('img[src*="aseo-desktop.png"]')).toHaveCount(1);
    await expect(page.locator('img[src*="aseo-mobile.png"]')).toHaveCount(1);
    const related = page.locator('section[aria-labelledby="related-title"]');
    await expect(related.locator('a[href*="/cv/"]')).toHaveCount(1);
    await expect(related.locator('a[href*="/work/"]')).toHaveCount(2);
    for (const path of ["/cv/ai-automation", "/work/tonalli-ai", "/work/ixeli"]) {
      await expect(related.locator(`a[href="${localized(locale, path)}"]`)).toHaveCount(1);
    }
    await expect(related.locator('a[href*="/writing/"]')).toHaveCount(0);
    await expect(page.locator(`main a[href="${localized(locale, "/writing/what-verified-means")}"]`)).toHaveCount(1);
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    const discovery = await request.get("/llms.txt");
    expect(discovery.status()).toBe(200);
    const llms = await discovery.text();
    for (const path of ["/work/aseo", "/es/work/aseo"]) {
      expect(xml).toContain(`https://jgasca.io${path}`);
      expect(llms).toContain(`https://jgasca.io${path}`);
    }
    expect(llms).toContain("ASEO");
    expect(llms).toContain("simulated execution");
    await page.goto(locale === "en" ? "/" : "/es");
    const card = page.locator('#work article[data-product="aseo"]');
    await expect(card).toHaveCount(1);
    await card.locator(`a[href="${route(locale)}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`${route(locale)}$`));
    await expect(page.locator("h1")).toHaveText(study.copy[locale].title);
  });

  test(`${locale}: language switching preserves all five supported section hashes with JavaScript`, async ({ page }) => {
    const alternate = locale === "en" ? "es" : "en";
    for (const anchor of anchors) {
      await page.goto(`${route(locale)}#${anchor}`);
      await expect(page.locator("[data-locale-switch]")).toHaveAttribute("href", `${route(alternate)}#${anchor}`);
      await page.locator("[data-locale-switch]").click();
      await expect(page).toHaveURL(new RegExp(`${route(alternate)}#${anchor}$`));
      await expect(page.locator("html")).toHaveAttribute("lang", alternate);
      await expect(page.locator(`[id="${anchor}"]`)).toHaveCount(1);
    }
  });

  test(`${locale}: no-JS case content and project-route language switching remain usable`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
    try {
      const page = await context.newPage();
      await page.goto(`${route(locale)}#architecture`);
      await expect(page.locator("h1")).toHaveText(study.copy[locale].title);
      await expect(page.locator("main > header")).toContainText(study.copy[locale].summary);
      await expect(page.locator('ol[class*="milestones"] > li')).toHaveCount(8);
      await expect(page.locator('#verification dl[class*="metrics"] > div')).toHaveCount(9);
      await expect(page.locator("#role")).toContainText(aseoRole[locale]);
      await expect(page.locator("#evidence article")).toHaveCount(3);
      await expect(page.locator("#engineering details")).toHaveCount(9);
      await page.locator("#engineering details").first().locator("summary").click();
      await expect(page.locator("#engineering details").first().locator("p")).toBeVisible();
      await expect(page.locator("#engineering dl dt")).toHaveCount(9);
      await expect(page.getByRole("heading", { name: disclaimers[locale], exact: true })).toBeVisible();
      const alternative = page.locator("details").filter({ has: page.locator("#agent-orchestrator") });
      await alternative.locator("summary").click();
      for (const agent of aseoAgents) {
        await expect(page.locator(`#agent-${agent.id}`)).toBeVisible();
        await expect(alternative).toContainText(agent.permissions[locale]);
      }
      const scenarios = page.locator('details[class*="scenarios"]');
      await scenarios.locator("summary").click();
      for (const scenario of aseoScenarios) {
        await expect(scenarios.getByRole("heading", { name: scenario.title[locale], exact: true })).toBeVisible();
        await expect(scenarios).toContainText(scenario.steps.at(-1)!.label[locale]);
      }
      await expect(page.locator("#aseo-ci-68")).toContainText("a1a3006");
      await expect(page.locator("#aseo-ci-69")).toContainText("d7d253a");
      // Fragments are client-only: without JS the existing LocaleSwitch intentionally
      // preserves the project route, not the hash. Its effect adds shared hashes with JS.
      const alternate = locale === "en" ? "es" : "en";
      await expect(page.locator("[data-locale-switch]")).toHaveAttribute("href", route(alternate));
      await page.locator("[data-locale-switch]").click();
      await expect(page).toHaveURL(new RegExp(`${route(alternate)}$`));
      await expect(page.locator("html")).toHaveAttribute("lang", alternate);
    } finally {
      await context.close();
    }
  });

  test(`@cross-browser ${locale}: agent explorer supports pointer, keyboard and visible focus`, async ({ page }) => {
    await page.goto(route(locale));
    const buttons = agents(page);
    await expect(buttons).toHaveCount(4);
    await expect(page.locator("li[data-kind]")).toHaveCount(9);
    await expect(page.locator("li[data-kind] button")).toHaveCount(0);
    await expect(page.getByText(aseoUi.agentLegend[locale], { exact: true })).toBeVisible();
    await expect(page.getByText(aseoUi.workflowLegend[locale], { exact: true })).toBeVisible();
    for (const button of await buttons.all()) {
      const box = await button.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
    await buttons.nth(2).click();
    await expect(buttons.nth(2)).toHaveAttribute("aria-pressed", "true");
    const explorer = page.locator("#aseo-explorer");
    await expect(explorer.locator("h4").first()).toHaveText(aseoAgents[2].name[locale]);
    await expect(explorer).toContainText(aseoAgents[2].summary[locale]);
    await buttons.first().focus();
    await page.keyboard.press("ArrowRight");
    await expectFocusVisible(buttons.nth(1));
    await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("ArrowDown");
    await expectFocusVisible(buttons.nth(2));
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowUp");
    await expectFocusVisible(buttons.first());
    await page.keyboard.press("Tab");
    await expectFocusVisible(buttons.nth(1));
    await page.keyboard.press("Enter");
    await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await expect(buttons.nth(2)).toHaveAttribute("aria-pressed", "true");
    await explorer.locator("summary").click();
    for (const field of ["purpose", "input", "output", "permissions", "tools", "decisionAuthority", "handoffDestination", "failureBehavior"] as const) {
      await expect(explorer).toContainText(aseoAgents[2][field][locale]);
    }
    await expect(explorer.locator("details")).toHaveAttribute("open", "");
  });

  test(`${locale}: scenario A controls complete deterministically without external requests`, async ({ page, baseURL }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(route(locale));
    await loadSimulator(page);
    await expect(page.getByRole("heading", { name: disclaimers[locale], exact: true })).toBeVisible();
    const external: string[] = [];
    await page.route("**/*", async (request) => {
      const url = new URL(request.request().url());
      if (/^https?:$/.test(url.protocol) && url.origin !== new URL(baseURL!).origin) {
        external.push(url.href);
        await request.abort();
      } else await request.continue();
    });
    const progress = page.getByRole("progressbar");
    const log = page.getByRole("log");
    await expect(control(page, locale, "previous")).toBeDisabled();
    await expect(page.getByRole("status")).toContainText(aseoSimulationUi.paused[locale]);
    await control(page, locale, "next").click();
    await expect(progress).toHaveAttribute("aria-valuenow", "2");
    await expect(agents(page).nth(1)).toHaveAttribute("data-active", "true");
    await expect(stateValue(page, aseoSimulationUi.activeAgent[locale])).toHaveText(aseoAgents[1].name[locale]);
    await expect(stateValue(page, aseoUi.input[locale])).toHaveText(aseoAgents[1].input[locale]);
    await expect(stateValue(page, aseoUi.output[locale])).toHaveText(aseoAgents[1].output[locale]);
    await control(page, locale, "previous").click();
    await expect(progress).toHaveAttribute("aria-valuenow", "1");
    await expect(log.locator("li")).toHaveCount(1);
    await control(page, locale, "play").click();
    await expect(progress).toHaveAttribute("aria-valuenow", "2", { timeout: 5_000 });
    await control(page, locale, "pause").click();
    // Wait beyond a complete tick to prove pausing cancels its scheduled advance.
    await page.waitForTimeout(aseoSimulationParameters.stepDelayMs + 150);
    await expect(progress).toHaveAttribute("aria-valuenow", "2");
    await control(page, locale, "reset").click();
    await expect(progress).toHaveAttribute("aria-valuenow", "1");
    for (let index = 0; index < 4; index++) await control(page, locale, "next").click();
    await expect(stateValue(page, aseoSimulationUi.review[locale])).toHaveText(aseoSimulationUi.reviewPass[locale]);
    await control(page, locale, "play").click();
    await expect(progress).toHaveAttribute("aria-valuenow", "6", { timeout: 5_000 });
    await expect(page.getByRole("status")).toContainText(aseoSimulationUi.complete[locale]);
    await expect(control(page, locale, "next")).toBeDisabled();
    await expect(control(page, locale, "play")).toBeDisabled();
    await expect(log.locator("li")).toHaveCount(6);
    await expect(log).toContainText(aseoScenarios[0].steps[5].label[locale]);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });

  test(`${locale}: scenario B exposes FAIL, actionable correction, re-verification and PASS`, async ({ page }) => {
    await page.goto(route(locale));
    await loadSimulator(page);
    await page.locator("#aseo-scenario").selectOption("correction");
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "7");
    await control(page, locale, "next").click();
    await expect(stateValue(page, aseoSimulationUi.review[locale])).toHaveText(aseoSimulationUi.reviewFail[locale]);
    await expect(simRoot(page)).toContainText(aseoScenarios[1].steps[1].detail![locale]);
    await expect(agents(page).nth(3)).toHaveAttribute("data-active", "true");
    await control(page, locale, "next").click();
    await control(page, locale, "next").click();
    await expect(agents(page).nth(2)).toHaveAttribute("data-active", "true");
    await expect(simRoot(page)).toContainText(aseoScenarios[1].steps[3].detail![locale]);
    await control(page, locale, "next").click();
    await expect(page.locator('li[data-kind="verification"]')).toHaveAttribute("data-active", "true");
    await expect(stateValue(page, aseoSimulationUi.review[locale])).toHaveText(aseoSimulationUi.reviewFail[locale]);
    await control(page, locale, "next").click();
    await expect(stateValue(page, aseoSimulationUi.review[locale])).toHaveText(aseoSimulationUi.reviewPass[locale]);
    await control(page, locale, "next").click();
    await expect(page.getByRole("log").locator("li")).toHaveCount(7);
    await expect(page.getByRole("log").locator("li strong")).toHaveText(["In progress", "FAIL", "Correction", "Correction", "PASS", "PASS", "PASS"].map((label) => locale === "en" ? label : ({ "In progress": "En proceso", Correction: "Corrección" }[label] ?? label)));
    await expect(page.locator('li[data-kind="integration"]')).toHaveAttribute("data-active", "true");
    await page.locator("#aseo-scenario").selectOption("success");
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
    await expect(page.getByRole("log").locator("li")).toHaveCount(1);
  });

  test(`${locale}: scenario C reaches its illustrative retry limit and stops at human escalation`, async ({ page }) => {
    await page.goto(route(locale));
    await loadSimulator(page);
    await page.locator("#aseo-scenario").selectOption("escalation");
    await expect(simRoot(page)).toContainText(aseoSimulationUi.parameters[locale]);
    await expect(stateValue(page, aseoSimulationUi.retries[locale])).toHaveText("0 / 1");
    await control(page, locale, "next").click();
    await expect(stateValue(page, aseoSimulationUi.retries[locale])).toHaveText("1 / 1");
    await control(page, locale, "next").click();
    await control(page, locale, "next").click();
    await expect(page.getByRole("log").locator("li").last()).toContainText(aseoScenarios[2].steps[3].label[locale]);
    await control(page, locale, "play").click();
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5", { timeout: 5_000 });
    await expect(page.getByRole("status")).toContainText(aseoSimulationUi.statusEscalation[locale]);
    await expect(page.locator('li[data-kind="human"]')).toHaveAttribute("data-active", "true");
    await expect(control(page, locale, "next")).toBeDisabled();
    await expect(control(page, locale, "play")).toBeDisabled();
    await expect(stateValue(page, aseoSimulationUi.activeAgent[locale])).toHaveText(aseoSimulationUi.noAgent[locale]);
    // A terminal escalation must not advance or append an integration event later.
    await page.waitForTimeout(aseoSimulationParameters.stepDelayMs + 150);
    await expect(page.getByRole("log").locator("li")).toHaveCount(5);
    await expect(page.getByRole("log").locator("li").last()).toContainText(aseoScenarios[2].steps[4].label[locale]);
    await control(page, locale, "reset").click();
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
    await expect(stateValue(page, aseoSimulationUi.retries[locale])).toHaveText("0 / 1");
  });

  test(`${locale}: CI comparison, browser caveats, evidence tiers and GitHub links stay exact`, async ({ page }) => {
    await page.goto(route(locale));
    const expectedRuns = [
      { number: 68, event: "pull_request", commit: "a1a3006", duration: "2.3m", run: "51251740215", job: "158312552118" },
      { number: 69, event: "push", commit: "d7d253a", duration: "2.0m", run: "51252432719", job: "158314785704" },
    ];
    for (const run of expectedRuns) {
      const card = page.locator(`#aseo-ci-${run.number}`);
      for (const value of [run.event, run.commit, run.duration, "167/167", "163 Chromium", "2 firefox-smoke", "2 webkit-smoke"]) await expect(card).toContainText(value);
      await page.getByRole("button", { name: `${aseoUi.ciRun[locale]} #${run.number}`, exact: true }).click();
      await expect(card).toHaveAttribute("data-selected", "true");
      await expect(page.locator(`#aseo-ci-${run.number === 68 ? 69 : 68}`)).toHaveAttribute("data-selected", "false");
      await expect(card).toContainText(aseoUi.ciSelected[locale]);
      await expect(card).toContainText(aseoUi.ciSuccess[locale]);
      const url = `${github}/actions/runs/${run.run}`;
      await expect(card.locator(`a[href="${url}"]`)).toHaveCount(1);
      await expect(card.locator(`a[href="${url}/job/${run.job}"]`)).toHaveCount(1);
    }
    const chart = page.locator("#verification svg");
    await expect(chart).toHaveAttribute("aria-label", aseoUi.browserChartAlt[locale]);
    await expect(chart.locator("text")).toHaveText(["Chromium", "163", "firefox-smoke", "2", "webkit-smoke", "2"]);
    for (const caveat of aseoCaveats.slice(0, 4)) await expect(page.locator("#verification")).toContainText(caveat[locale]);
    for (const bucket of aseoEvidenceBuckets) {
      const article = page.locator("#evidence article").filter({ has: page.getByRole("heading", { name: bucket.title[locale], exact: true }) });
      await expect(article).toBeVisible();
      await expect(article.locator("li")).toHaveCount(8);
    }
    const urls = [`${github}/pull/31`, ...aseoCiRuns.flatMap(({ url, jobUrl }) => [url, jobUrl])];
    for (const url of urls) {
      const links = page.locator(`main a[href="${url}"]`);
      expect(await links.count()).toBeGreaterThan(0);
      for (const link of await links.all()) {
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", /\bnoopener\b/);
        await expect(link).toHaveAttribute("rel", /\bnoreferrer\b/);
      }
    }
  });

  test(`${locale}: mounted simulator and expanded explorer pass axe in light and dark themes`, async ({ page }) => {
    await page.goto(route(locale));
    for (const theme of ["light", "dark"]) {
      await page.evaluate((value) => localStorage.setItem("jorge-theme", value), theme);
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await loadSimulator(page);
      await page.locator("#aseo-explorer summary").click();
      await control(page, locale, "next").click();
      const result = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
      expect(result.violations, `${locale} / ${theme}`).toEqual([]);
    }
  });

  test(`@cross-browser ${locale}: reduced motion keeps simulation manual and keyboard-operable`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route(locale));
    await loadSimulator(page);
    await expect(control(page, locale, "play")).toBeDisabled();
    await expect(simRoot(page)).toContainText(aseoSimulationUi.reducedMotion[locale]);
    await control(page, locale, "next").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
    await expectFocusVisible(control(page, locale, "next"));
    const duration = await page.locator('div[role="progressbar"] > span').evaluate((element) => getComputedStyle(element).transitionDuration);
    expect(duration.split(",").every((value) => parseFloat(value) <= 0.01)).toBe(true);
    await control(page, locale, "previous").click();
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
  });
}

for (const width of [320, 390, 430]) {
  test(`ASEO mobile ${width}px: both locales and themes avoid overflow and retain navigation`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/work/aseo");
    for (const locale of locales) {
      for (const theme of ["light", "dark"]) {
        await page.evaluate((value) => localStorage.setItem("jorge-theme", value), theme);
        await page.goto(route(locale));
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        await loadSimulator(page);
        await page.locator("#aseo-explorer summary").click();
        await control(page, locale, "next").click();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `${locale} / ${theme} / ${width}px`).toBeLessThanOrEqual(1);
        await page.evaluate(() => window.scrollTo(0, 0));
        const menu = page.getByRole("button", { name: /^(Menu|Menú)$/ });
        await menu.click();
        await expect(menu.locator("..")).toHaveAttribute("open", "");
        await page.keyboard.press("Escape");
        await expect(menu.locator("..")).not.toHaveAttribute("open", "");
        await expect(menu).toBeFocused();
        await expect(page.locator("[data-locale-switch]")).toHaveAttribute("href", route(locale === "en" ? "es" : "en"));
      }
    }
  });
}
