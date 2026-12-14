import { expect, test } from "@playwright/test";
import { automationLabSystems, graphNodes } from "../../lib/automation-lab";
import { CONTACT, emailHref, whatsappHref } from "../../lib/site";

for (const locale of ["en", "es"] as const) {
  const home = locale === "es" ? "/es" : "/";
  const prefix = locale === "es" ? "/es" : "";
  test(`${locale}: native menu and Lab overview work without JavaScript`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, hasTouch: true, viewport: { width: 900, height: 640 } });
    try {
      const page = await context.newPage();
      await page.goto(home);
      const menu = page.locator("details.mobileNav");
      await menu.locator("summary").tap();
      const links = menu.getByRole("link");
      await expect(links).toHaveCount(6);
      const destinations = [`${home}#work`, `${home}#approach`, `${home}#experience`, `${prefix}/cv`, `${prefix}/writing`, `${home}#contact`];
      for (let i = 0; i < destinations.length; i++) {
        await expect(links.nth(i)).toBeVisible();
        await expect(links.nth(i)).toHaveAttribute("href", destinations[i]);
      }
      await expect(page.locator(".automationLabPending")).toContainText(locale === "es" ? `${graphNodes.length} nodos / ${automationLabSystems.length} sistemas` : `${graphNodes.length} nodes / ${automationLabSystems.length} systems`);
      await links.nth(4).tap();
      await expect(page).toHaveURL(new RegExp(`${prefix}/writing$`));
    } finally { await context.close(); }
  });

  test(`${locale}: FAQ answers link to actual contact and CV destinations and match schema`, async ({ page }) => {
    await page.goto(home);
    const faq = page.locator("#faq");
    const schema = await page.locator('script[type="application/ld+json"]').evaluateAll(scripts => scripts.flatMap(s => JSON.parse(s.textContent || "{}")["@graph"] ?? []).find(n => n["@type"] === "FAQPage").mainEntity as { acceptedAnswer: { text: string } }[]);
    const items = faq.locator("details");
    await expect(items).toHaveCount(schema.length);
    for (let i = 0; i < schema.length; i++) {
      await items.nth(i).locator("summary").click();
      await expect(items.nth(i).locator("p")).toHaveText(schema[i].acceptedAnswer.text);
    }
    for (const [label, href] of [[CONTACT.email, emailHref(locale, "role")], ["LinkedIn", CONTACT.linkedIn], ["WhatsApp", whatsappHref(locale)], [`jgasca.io${prefix}/cv`, `${prefix}/cv`]]) {
      await expect(faq.getByRole("link", { name: label, includeHidden: true })).toHaveAttribute("href", href);
    }
  });
}

test("localized CV version fragment survives a round trip", async ({ page }) => {
  await page.goto("/cv#cv-versions");
  for (const target of ["/es/cv#cv-versions", "/cv#cv-versions"]) {
    const link = page.locator("[data-locale-switch]");
    await expect(link).toHaveAttribute("href", target);
    await link.click();
    await expect(page).toHaveURL(url => url.pathname + url.hash === target);
    await expect(page.locator("#cv-versions")).toBeInViewport();
  }
});

for (const path of ["/es/work/unknown-sample", "/es/cv/unknown-sample", "/es/writing/unknown-sample", "/es/unknown/nested"]) {
  test(`Spanish HTTP 404 and recovery: ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    const html = await response!.text();
    expect(html).toMatch(/<html[^>]*lang="es"/);
    expect(html).toMatch(/<h1[^>]*>[^<]+no encontrad[oa]/i);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/no encontrad[oa]/i);
    await page.getByRole("main").getByRole("link", { name: /Volver/ }).click();
    await expect(page).toHaveURL(url => url.pathname + url.hash === (path.includes("/cv/") ? "/es/cv" : path.includes("/writing/") ? "/es/writing" : "/es#work"));
  });
}

for (const both of [false, true]) {
  test(`walkthrough fetches only after click, ${both ? "both sources fail" : "MP4 survives"}`, async ({ page }) => {
    const requests: string[] = [];
    await page.route(/\/evidence\/.*\.(webm|mp4)(?:\?|$)/, route => {
      requests.push(route.request().url());
      return both || route.request().url().endsWith(".webm") ? route.abort() : route.continue();
    });
    await page.goto("/es/work/zentix");
    const play = page.getByTestId("walkthrough-play");
    await play.scrollIntoViewIfNeeded();
    expect(requests).toEqual([]);
    await play.click();
    if (both) {
      const explanation = page.getByTestId("walkthrough-fallback");
      await expect(explanation).toBeVisible();
      await expect(explanation).toBeFocused();
      await expect(explanation.getByRole("link")).toHaveAttribute("href", "#still-evidence");
      await explanation.getByRole("link").click();
      await expect(page.locator("#still-evidence")).toBeInViewport();
      await page.locator(".walkthroughNotes summary").click();
      await expect(page.locator(".walkthroughNotes details p")).toBeVisible();
      await expect(page.locator("section").filter({ has: page.locator("#evidence") }).locator("figure img").first()).toBeVisible();
    } else {
      const video = page.getByTestId("walkthrough-video");
      await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentSrc.endsWith(".mp4") && v.readyState >= 2)).toBe(true);
    }
  });
}

test("Spanish recruiter follows the automation CV to relevant evidence and downloads the Spanish role PDF", async ({ page }) => {
  await page.goto("/es");
  await page.locator(".desktopNav").getByRole("link", { name: "CV", exact: true }).click();
  await page.locator('#cv-versions a[href="/es/cv/ai-automation"]').click();
  await page.locator('main a[href="/es/work/zentix"]').first().click();
  await expect(page.locator("#evidence")).toBeVisible();
  await page.goBack();
  const downloadEvent = page.waitForEvent("download");
  await page.locator('main a[download][href$="ai-automation-es.pdf"]').first().click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("jorge-gasca-ai-automation-es.pdf");
  expect(await download.failure()).toBeNull();
});

test("prospective client reads case evidence and reaches a Spanish project inquiry draft without sending", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/es");
  await page.locator('#work a[href="/es/work/zentix"]').first().click();
  await page.locator('a[href="#evidence"]').first().click();
  await expect(page.locator("#evidence")).toBeInViewport();
  await page.locator(".walkthroughNotes summary").click();
  await expect(page.locator(".walkthroughNotes details p")).toBeVisible();
  const draft = page.locator(`main a[href="${emailHref("es", "project")}"]`);
  await draft.scrollIntoViewIfNeeded();
  await expect(draft).toBeInViewport();
  const url = new URL((await draft.getAttribute("href"))!);
  expect(url.protocol).toBe("mailto:");
  expect(url.pathname).toBe(CONTACT.email);
  expect(url.searchParams.get("subject")).toContain("Proyecto");
  expect(url.searchParams.get("body")).toContain("Hola Jorge");
});
