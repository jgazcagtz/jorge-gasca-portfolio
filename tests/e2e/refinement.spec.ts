import { expect, test, type Page } from "@playwright/test";

/*
 * Regression coverage for the refinement pass: inverse-surface contact
 * buttons, focus rings on dark panels, locale-switch anchor preservation,
 * and the loaded Automation Lab interaction pattern.
 */

type RGBA = [number, number, number, number];

function srgbChannel(value: number) {
  const normalized = value / 255;
  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance([r, g, b]: RGBA) {
  return (
    0.2126 * srgbChannel(r) + 0.7152 * srgbChannel(g) + 0.0722 * srgbChannel(b)
  );
}

function contrastRatio(a: RGBA, b: RGBA) {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Effective text/background pair for an element: composites translucent
 * backgrounds up the tree until an opaque surface is found.
 */
function readEffectivePair(page: Page, locator: ReturnType<Page["locator"]>) {
  return locator.evaluate((element) => {
    const parse = (value: string) => {
      const numbers = (value.match(/[\d.]+/g) ?? ["0", "0", "0"]).map(Number);
      // Opaque rgb() strings carry no alpha component.
      if (numbers.length === 3) numbers.push(1);
      return numbers;
    };
    const stack: number[] = parse(getComputedStyle(element).backgroundColor);
    let node: Element | null = element.parentElement;
    while (node && stack[3] < 1) {
      const parent = parse(getComputedStyle(node).backgroundColor);
      const outA = stack[3] + parent[3] * (1 - stack[3]);
      const mixed = outA === 0
        ? [0, 0, 0, 0]
        : [0, 1, 2].map((i) => (stack[i] * stack[3] + parent[i] * parent[3] * (1 - stack[3])) / outA).concat(outA);
      stack.length = 0;
      stack.push(...mixed);
      node = node.parentElement;
    }
    return { foreground: parse(getComputedStyle(element).color), background: stack };
  });
}

const inverseContactRoutes = [
  "/",
  "/es",
  "/work/zentix",
] as const;

for (const route of inverseContactRoutes) {
  for (const theme of ["light", "dark"] as const) {
    test(`${route} inverse secondary contact buttons keep AA contrast in ${theme} theme at rest and on hover`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.evaluate(([key, value]) => localStorage.setItem(key, value), ["jorge-theme", theme] as const);
      await page.reload({ waitUntil: "domcontentloaded" });
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      // Home: section#contact carries the id itself; case studies: the
      // chapter section contains h2#contact — cover both shapes.
      const selector = 'section[id="contact"] a[data-variant="secondary"][data-tone="inverse"], section:has([id="contact"]) a[data-variant="secondary"][data-tone="inverse"]';
      const buttons = page.locator(selector);
      const count = await buttons.count();
      expect(count, `${route} ${theme} secondary inverse buttons`).toBeGreaterThan(0);

      for (let index = 0; index < count; index += 1) {
        const button = buttons.nth(index);
        await button.scrollIntoViewIfNeeded();

        const restPair = await readEffectivePair(page, button);
        expect(
          contrastRatio(restPair.foreground as never, restPair.background as never),
          `${route} ${theme} button ${index} rest contrast`,
        ).toBeGreaterThanOrEqual(4.5);

        await button.hover();
        await page.waitForTimeout(300); // background transition settles
        const hoverPair = await readEffectivePair(page, button);
        expect(
          contrastRatio(hoverPair.foreground as never, hoverPair.background as never),
          `${route} ${theme} button ${index} hover contrast`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
}

test("keyboard focus ring stays visible on the case-study inverse contact panel in light theme", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work/zentix", { waitUntil: "domcontentloaded" });
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), ["jorge-theme", "light"] as const);
  await page.reload({ waitUntil: "domcontentloaded" });

  const whatsapp = page.locator('section[id="contact"] a[data-variant="secondary"][data-tone="inverse"], section:has([id="contact"]) a[data-variant="secondary"][data-tone="inverse"]');
  await whatsapp.scrollIntoViewIfNeeded();

  // Walk the real tab order until the WhatsApp button receives focus so
  // Chromium's :focus-visible heuristics apply (keyboard-initiated focus).
  let focused = false;
  for (let tabs = 0; tabs < 220 && !focused; tabs += 1) {
    await page.keyboard.press("Tab");
    focused = await page.evaluate(() => {
      const active = document.activeElement;
      return active instanceof HTMLAnchorElement && active.href.includes("wa.me");
    });
  }
  expect(focused, "WhatsApp button reached via keyboard").toBe(true);

  const outlineColor = await page.evaluate(() =>
    getComputedStyle(document.activeElement as Element).outlineColor,
  );
  // Light theme --focus is a dark blue (rgb(23, 70, 209)) which disappears on
  // the dark panel; the scoped override must lift the ring to the inverse ink.
  expect(outlineColor, "focus ring color on inverse panel").not.toBe("rgb(23, 70, 209)");

  const box = await whatsapp.boundingBox();
  const viewport = page.viewportSize();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width);
});

test("locale switch preserves meaningful section fragments and drops utility anchors", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto("/#work", { waitUntil: "domcontentloaded" });
  await page.locator("[data-locale-switch]").click();
  await page.waitForURL(/\/es#work$/);

  await page.goto("/work/zentix#limitations", { waitUntil: "domcontentloaded" });
  await page.locator("[data-locale-switch]").click();
  await page.waitForURL(/\/es\/work\/zentix#limitations$/);

  await page.goto("/#main-content", { waitUntil: "domcontentloaded" });
  await page.locator("[data-locale-switch]").click();
  await page.waitForURL(/\/es$/);
  expect(page.url()).not.toContain("#main-content");
});

test("loaded Automation Lab exposes complete tab semantics and keyboard operation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const lab = page.locator("#automation-lab");
  const tablist = lab.getByRole("tablist");
  // The observer watches the interactive block below the static overview,
  // not the whole section. The placeholder disappears once the block loads.
  await lab.locator(".automationLabPending").or(tablist).scrollIntoViewIfNeeded();
  await expect(tablist).toBeVisible();

  const tabs = tablist.locator('[role="tab"]');
  await expect(tabs).toHaveCount(4);

  const firstTab = tabs.nth(0);
  await expect(firstTab).toHaveAttribute("aria-selected", "true");
  const panelId = await firstTab.getAttribute("aria-controls");
  expect(panelId, "tab exposes its panel").toBeTruthy();
  const panel = page.locator(`[role="tabpanel"]#${panelId}`);
  await expect(panel).toHaveCount(1);
  await expect(panel).toBeVisible();

  // Roving focus + automatic activation via arrow keys.
  await firstTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(tabs.nth(1)).toBeFocused();
  await page.keyboard.press("End");
  await expect(tabs.nth(3)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");

  // Graph nodes are toggle buttons whose selection is semantic, and selecting
  // a node never switches the active system.
  const selectedTab = tablist.locator('[role="tab"][aria-selected="true"]');
  const systemIdBefore = await selectedTab.getAttribute("id");
  const nodeGroup = page.locator('[role="group"]');
  const nodeButton = nodeGroup.locator("button").first();
  await nodeButton.scrollIntoViewIfNeeded();
  await nodeButton.click();
  await expect(nodeButton).toHaveAttribute("aria-pressed", "true");
  const systemIdAfter = await selectedTab.getAttribute("id");
  expect(systemIdAfter, "node selection keeps the active system").toBe(systemIdBefore);
  const detail = page.locator("aside[aria-live='polite']");
  await expect(detail).toBeVisible();
  // The detail names the node, shows its summary, and lists its systems.
  await expect(detail).toContainText(/Included in|Participa en/i);

  // Continuous animation has a real pause control wired to the shell state.
  const shell = page.locator("[data-inview]");
  const pause = page.getByTestId("motion-toggle");
  await expect(pause).toHaveCount(1);
  await expect(pause).toHaveAttribute("aria-pressed", "false");
  await pause.click();
  await expect(shell).toHaveAttribute("data-paused", "true");
  await expect(pause).toHaveAttribute("aria-pressed", "true");
  await pause.click();
  await expect(shell).toHaveAttribute("data-paused", "false");
});

test("automation lab overview ships in initial HTML without JavaScript", async ({
  request,
}) => {
  const response = await request.get("/");
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain("automation-lab-overview");
  // All four systems are explained server-side, including a limit each.
  expect((html.match(/data-system=/g) ?? []).length).toBe(4);
  expect(html.toLowerCase()).toContain("limit");
});

test("reading content keeps a 14px screen floor without enlarging annotation labels", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const prefix of ["", "/es"]) {
    for (const [route, selector] of [
      [prefix || "/", '[class*="heroFacts"], [class*="cardRole"] strong, [class*="cardResult"] p, [class*="productSummary"], [class*="approachCopy"] p, [class*="timeline"] p, [class*="partnerBand"] p'],
      [`${prefix}/work/zentix`, '[class*="chapterNav"] a, [class*="proofSequence"] p, [class*="stackList"] li, [class*="nextCase"] > span:nth-child(2)'],
      [`${prefix}/cv/gtm-revops`, '[class*="truthNote"], [class*="roleList"] li, [class*="experienceItem"] > ul, [class*="projectHighlights"] p, [class*="skillGrid"] p, [class*="credentialsSection"] ul, [class*="resumeContact"] p'],
    ]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const sizes = await page.locator(selector).evaluateAll((elements) => elements.map((element) => ({ text: element.textContent?.slice(0, 80), size: parseFloat(getComputedStyle(element).fontSize) })));
      expect(sizes.length, route).toBeGreaterThan(0);
      for (const item of sizes) expect(item.size, `${route}: ${item.text}`).toBeGreaterThanOrEqual(14);
    }
  }
});
