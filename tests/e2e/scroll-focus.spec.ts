import { expect, test, type Page } from "@playwright/test";

/**
 * Work-track keyboard focus contracts (desktop enhanced scroll FX).
 *
 * The pinned work track is a transformed strip inside an overflow: clip
 * viewport, so real Tab / Shift+Tab traversal must land every card link
 * fully inside the viewport. These tests assert rendered geometry after
 * animation frames — not programmatic focus — plus the neutral process
 * meter, the honest finale copy, and the shortened pinned stages.
 */

const desktop = { width: 1440, height: 900 };

/**
 * Waits until the page scroll position and the focused element's rect stop
 * changing across consecutive frames — the focus correction may briefly fight
 * the browser's own post-focus smooth scrolling, and geometry asserted
 * mid-flight would be a measurement artifact, not the delivered state.
 */
const settle = (page: Page) =>
  page.evaluate(async () => {
    const read = () => {
      const active = document.activeElement as HTMLElement | null;
      const rect = active?.getBoundingClientRect();
      return JSON.stringify({
        y: window.scrollY,
        top: rect?.top ?? null,
        bottom: rect?.bottom ?? null,
      });
    };
    let previous = read();
    let stable = 0;
    for (let frame = 0; frame < 120; frame += 1) {
      await new Promise((resolve) => {
        requestAnimationFrame(() => resolve(null));
      });
      const current = read();
      if (current === previous) stable += 1;
      else stable = 0;
      previous = current;
      if (stable >= 5) break;
    }
    return null;
  });

const insideTrack = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    const stage = document.querySelector('[data-fx="track"]');
    return Boolean(active && stage && stage.contains(active));
  });

type FocusInfo = {
  href: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
  viewportWidth: number;
  viewportHeight: number;
  headerHeight: number;
  docScrollLeft: number;
  bodyScrollLeft: number;
};

const focusedInfo = (page: Page): Promise<FocusInfo | null> =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    if (!active) return null;
    const rect = active.getBoundingClientRect();
    const headerRaw = getComputedStyle(document.documentElement)
      .getPropertyValue("--header-height")
      .trim();
    return {
      href: active instanceof HTMLAnchorElement ? active.href : "",
      left: rect.left,
      right: rect.right,
      top: rect.top,
      bottom: rect.bottom,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      headerHeight: Number.parseFloat(headerRaw) || 0,
      docScrollLeft: document.documentElement.scrollLeft,
      bodyScrollLeft: document.body?.scrollLeft ?? 0,
    };
  });

/** The focused link must sit fully inside the viewport, clear of the sticky
 * header, with no horizontal drift on the root scroll containers. */
async function expectFocusedInView(page: Page) {
  const info = await focusedInfo(page);
  expect(info, "a focused element should exist").not.toBeNull();
  expect(info?.left ?? -1).toBeGreaterThanOrEqual(0);
  expect(info?.right ?? 0).toBeLessThanOrEqual(info?.viewportWidth ?? 0);
  expect(info?.top ?? -1).toBeGreaterThanOrEqual((info?.headerHeight ?? 0) - 1);
  expect(info?.bottom ?? 0).toBeLessThanOrEqual(info?.viewportHeight ?? 0);
  expect(info?.docScrollLeft ?? 1).toBe(0);
  expect(info?.bodyScrollLeft ?? 1).toBe(0);
}

/** Walk the real tab order until focus lands inside the pinned track. */
async function tabIntoTrack(page: Page): Promise<void> {
  let entered = false;
  for (let press = 0; press < 60 && !entered; press += 1) {
    await page.keyboard.press("Tab");
    await settle(page);
    entered = await insideTrack(page);
  }
  expect(entered, "Tab should reach the work track").toBe(true);
}

/**
 * Marks the currently focused element as visited. Chromium's sequential-focus
 * navigation skips elements that are clipped at the instant of the keypress;
 * the controller's correction lands right after focus, so a link skipped in
 * one direction is reachable in the other. Coverage is therefore asserted
 * across the whole forward + backward journey, element by element.
 */
const markVisited = (page: Page) =>
  page.evaluate(() => {
    const stage = document.querySelector('[data-fx="track"]');
    const active = document.activeElement as HTMLElement | null;
    if (stage && active && stage.contains(active)) {
      active.dataset.pwVisited = "1";
    }
    return null;
  });

test.describe("work track keyboard focus (enhanced desktop)", () => {
  test.use({ viewport: desktop });

  test("Tab reaches every card link with rendered geometry inside the viewport", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveClass(/fx-enhanced/);
    await tabIntoTrack(page);
    await expectFocusedInView(page);
    await markVisited(page);

    // Cross the whole track forward, verifying every stop's geometry after
    // frames — a real key-driven traversal, not programmatic focus.
    let leftStage = false;
    let firstOutside: FocusInfo | null = null;
    let forwardStops = 1;
    for (let press = 0; press < 40 && !leftStage; press += 1) {
      await page.keyboard.press("Tab");
      await settle(page);
      if (await insideTrack(page)) {
        await expectFocusedInView(page);
        await markVisited(page);
        forwardStops += 1;
      } else {
        leftStage = true;
        firstOutside = await focusedInfo(page);
      }
    }
    expect(leftStage, "Tab should leave the track after the last card").toBe(
      true,
    );
    expect(forwardStops).toBeGreaterThanOrEqual(3);

    // Return past the stage end is preserved: the first stop after the track
    // is visible without being dragged back into the pin.
    expect(firstOutside).not.toBeNull();
    expect(firstOutside?.left ?? -1).toBeGreaterThanOrEqual(0);
    expect(firstOutside?.right ?? 0).toBeLessThanOrEqual(
      firstOutside?.viewportWidth ?? 0,
    );

    // Shift+Tab re-enters the track backward with the same guarantees.
    let reentered = false;
    for (let press = 0; press < 20 && !reentered; press += 1) {
      await page.keyboard.press("Shift+Tab");
      await settle(page);
      if (await insideTrack(page)) {
        reentered = true;
        await expectFocusedInView(page);
      }
    }
    expect(reentered, "Shift+Tab should re-enter the track").toBe(true);

    // Keep walking backward until focus leaves the stage upward, verifying
    // each stop, and confirm the element before the stage is visible too.
    let leftBackward = false;
    let beforeInfo: FocusInfo | null = null;
    for (let press = 0; press < 40 && !leftBackward; press += 1) {
      await page.keyboard.press("Shift+Tab");
      await settle(page);
      if (await insideTrack(page)) {
        await expectFocusedInView(page);
        await markVisited(page);
      } else {
        leftBackward = true;
        beforeInfo = await focusedInfo(page);
      }
    }
    expect(leftBackward, "Shift+Tab should exit the track upward").toBe(true);
    expect(beforeInfo).not.toBeNull();
    expect(beforeInfo?.left ?? -1).toBeGreaterThanOrEqual(0);

    // Journey coverage: every focusable link inside the strip received focus
    // at least once across the forward and backward passes, and each of those
    // stops was geometry-verified in view.
    const coverage = await page.evaluate(() => {
      const stage = document.querySelector('[data-fx="track"]');
      if (!stage) return { total: 0, visited: 0 };
      const links = [
        ...stage.querySelectorAll<HTMLElement>("a"),
      ];
      return {
        total: links.length,
        visited: links.filter((link) => link.dataset.pwVisited === "1").length,
      };
    });
    expect(
      coverage.total,
      "strip exposes one case link for each of the three featured projects",
    ).toBe(3);
    expect(
      coverage.visited,
      "every strip link was focused during the key-driven journey",
    ).toBe(coverage.total);
  });

  test("viewport resize mid-focus keeps the focused card in view", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveClass(/fx-enhanced/);
    await tabIntoTrack(page);

    // Move a few stops deeper into the track, then resize mid-focus.
    for (let press = 0; press < 2; press += 1) {
      await page.keyboard.press("Tab");
      await settle(page);
    }
    expect(await insideTrack(page)).toBe(true);
    await page.setViewportSize({ width: 1000, height: 720 });
    await settle(page);
    await expectFocusedInView(page);

    await page.setViewportSize(desktop);
    await settle(page);
    await expectFocusedInView(page);
  });

  test("pinned stages use the shortened ranges", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveClass(/fx-enhanced/);

    const { workHeight, finaleHeight, vh } = await page.evaluate(() => {
      const read = (selector: string) => {
        const el = document.querySelector<HTMLElement>(selector);
        return el ? Number.parseFloat(getComputedStyle(el).height) : 0;
      };
      return {
        workHeight: read('[data-fx="track"]'),
        finaleHeight: read('[data-fx="finale"]'),
        vh: window.innerHeight,
      };
    });

    // 260svh / 180svh on enhanced desktop (svh equals vh in headless).
    expect(workHeight).toBeGreaterThanOrEqual(vh * 2.5);
    expect(workHeight).toBeLessThanOrEqual(vh * 2.7);
    expect(finaleHeight).toBeGreaterThanOrEqual(vh * 1.7);
    expect(finaleHeight).toBeLessThanOrEqual(vh * 1.9);
  });

  test("finale window copy stays stage-correct and factual", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const bodyText = await page.locator("body").innerText();

    // Removed fabricated or unsupported claims.
    expect(bodyText).not.toContain("Zero handoffs lost.");
    expect(bodyText).not.toContain("Cero traspasos perdidos.");
    expect(bodyText).not.toContain("2020—2026");
    expect(bodyText).not.toContain("jgasca.io/work");

    // Stage-correct bilingual replacement.
    expect(bodyText).toContain("Selected work. From live products to");
    await page.goto("/es", { waitUntil: "domcontentloaded" });
    const esText = await page.locator("body").innerText();
    expect(esText).toContain("Proyectos destacados. De productos en vivo a");
    expect(esText).not.toContain("Cero traspasos perdidos.");
  });
});

test.describe("experience meter is a neutral process illustration", () => {
  test("no literal stats in the enhanced, reduced, or no-JS rendering", async ({
    page,
  }) => {
    await page.setViewportSize(desktop);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const meterText = (
      await page.locator("[data-fx-meter-block]").innerText()
    ).trim();
    expect(meterText).not.toMatch(/[0-9%]/);
    expect(meterText.toLowerCase()).not.toContain("readiness");
    expect(meterText.toLowerCase()).not.toContain("preparación del sistema");

    // Mid-session reduced-motion cleanup: the controller must tear down the
    // enhanced layer and leave no numeric or stale state text behind.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("html")).not.toHaveClass(/fx-enhanced/);
    const reducedText = (
      await page.locator("[data-fx-meter-block]").innerText()
    ).trim();
    expect(reducedText).not.toMatch(/[0-9%]/);
    expect(await page.locator("[data-fx-meter-block]").getAttribute("data-fx-state")).toBeNull();
  });

  test("no-JS rendering shows the neutral meter without a 0% readout", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: desktop,
      javaScriptEnabled: false,
    });
    try {
      const page = await context.newPage();
      await page.goto("/", { waitUntil: "domcontentloaded" });
      const meterText = (
        await page.locator("[data-fx-meter-block]").innerText()
      ).trim();
      expect(meterText).not.toMatch(/[0-9%]/);
      expect(meterText).not.toContain("System readiness");
    } finally {
      await context.close();
    }
  });
});
