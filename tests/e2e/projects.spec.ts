import { expect, test, type Page } from "@playwright/test";

/**
 * Projects section contracts.
 *
 * Layout: inside the pinned track every card is shown whole — never covered
 * by the sticky header and never cut by the fold — and the strip lines up
 * with the page's content edges at both ends. Content: the section lists the
 * three project sets with continuous numbering, a withdrawn study stays
 * published but unlisted, and a private tool publishes no public URL.
 */

const headerHeight = (page: Page) =>
  page.evaluate(() => {
    const raw = getComputedStyle(document.documentElement)
      .getPropertyValue("--header-height")
      .trim();
    return Number.parseFloat(raw) || 0;
  });

/** Scroll position of the pinned track at progress `p` (0 = pin start, 1 = pin end). */
const trackScrollY = (page: Page, progress: number) =>
  page.evaluate((p) => {
    const stage = document.querySelector<HTMLElement>('[data-fx="track"]');
    if (!stage) throw new Error("track stage missing");
    const header =
      Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--header-height"),
      ) || 0;
    const rect = stage.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    return top - header + p * (rect.height - window.innerHeight + header);
  }, progress);

const settle = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );

/**
 * The track carries an intentional velocity skew while the page is moving.
 * After a programmatic scroll jump that skew is still decaying, which shifts
 * the strip's bounding box by a few pixels; wait until it has settled so the
 * measurement reflects the resting layout.
 */
const waitForTrackRest = (page: Page, progress: number) =>
  page.waitForFunction(
    (target) => {
      const stage = document.querySelector<HTMLElement>('[data-fx="track"]');
      if (!stage) return false;
      const skew = Number.parseFloat(stage.style.getPropertyValue("--fx-veln") || "0");
      const rendered = Number.parseFloat(stage.style.getPropertyValue("--fx-p"));
      return Math.abs(rendered - target) < 0.001 && Math.abs(skew) < 0.0005;
    },
    progress,
    { timeout: 5_000 },
  );

const trackGeometry = (page: Page) =>
  page.evaluate(() => {
    const rect = (element: Element) => {
      const box = element.getBoundingClientRect();
      return {
        left: box.left,
        right: box.right,
        top: box.top,
        bottom: box.bottom,
      };
    };
    const headerContent = document.querySelector("header > div");
    const track = document.querySelector('[data-fx="track"] [data-track-label] > div');
    if (!headerContent || !track) throw new Error("header or track missing");
    const cards = [...track.querySelectorAll(":scope > article")].map((card) => ({
      slug: card.getAttribute("data-product"),
      ...rect(card),
    }));
    return {
      header: rect(headerContent),
      cards,
      viewport: { height: window.innerHeight, width: document.documentElement.clientWidth },
    };
  });

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
]) {
  test(`pinned track shows every card whole and aligned to the page edges at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveClass(/fx-enhanced/);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const header = await headerHeight(page);

    for (const progress of [0, 0.5, 1]) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), await trackScrollY(page, progress));
      await waitForTrackRest(page, progress);
      await settle(page);
      const { cards, header: headerBox, viewport: vp } = await trackGeometry(page);

      // Every card sits inside the pinned area: below the header, above the fold.
      for (const card of cards) {
        expect(card.top, `${card.slug} top at p=${progress}`).toBeGreaterThanOrEqual(header - 1);
        expect(card.bottom, `${card.slug} bottom at p=${progress}`).toBeLessThanOrEqual(vp.height + 1);
      }

      if (progress === 0) {
        // The first card's left edge lines up with the header's content edge.
        await expect.poll(async () => {
          const geometry = await trackGeometry(page);
          return Math.abs(geometry.cards[0].left - geometry.header.left);
        }).toBeLessThanOrEqual(1);
      }
      if (progress === 1) {
        // The last card's right edge lines up with the header's content edge.
        const last = cards[cards.length - 1];
        expect(Math.abs(last.right - headerBox.right)).toBeLessThanOrEqual(1);
      }

      // Any card that is on screen is shown at its full height (never a crop).
      for (const card of cards) {
        const onScreen = card.right > 0 && card.left < vp.width;
        if (!onScreen) continue;
        expect(card.bottom - card.top, `${card.slug} height at p=${progress}`).toBeGreaterThan(300);
      }
    }
  });
}

test("home lists nine projects in three numbered sets and never the withdrawn one", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const section = page.locator("#work");
  await expect(section.locator("article")).toHaveCount(9);
  await expect(section.locator('article[data-product="zentix-office"]')).toHaveCount(0);
  await expect(page.locator('main a[href*="zentix-office"]')).toHaveCount(0);

  const order = await section.locator("article").evaluateAll((cards) =>
    cards.map((card) => [
      card.getAttribute("data-product"),
      card.querySelector('[class*="cardIndex"]')?.textContent?.trim(),
      card.getAttribute("data-variant"),
    ]),
  );
  // Visible numbering follows reading order across the three sets.
  expect(order.map(([, index]) => index)).toEqual(
    order.map((_, position) => String(position + 1).padStart(2, "0")),
  );
  expect(order.map(([slug]) => slug)).toEqual([
    "zentix",
    "minitiendai",
    "ordenai",
    "musas-beauty",
    "ixeli",
    "hablaya",
    "tonalli-ai",
    "pizzago",
    "aseo",
  ]);
  // The web-development set uses the wide card variant.
  expect(order.filter(([slug]) => slug === "musas-beauty" || slug === "ixeli").map(([, , variant]) => variant)).toEqual([
    "wide",
    "wide",
  ]);

  // The project count in the hero caption is derived from the listed studies.
  await expect(page.getByText("9 projects. Clear ownership. Honest evidence.")).toHaveCount(1);

  await page.goto("/es", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("9 proyectos. Responsabilidad clara. Evidencia honesta.")).toHaveCount(1);
  await expect(page.locator("#work")).toContainText("Desarrollo web");
});

test("the withdrawn study stays published and is skipped by the next-case chain", async ({
  page,
}) => {
  const office = await page.goto("/work/zentix-office", { waitUntil: "domcontentloaded" });
  expect(office?.status()).toBe(200);
  await expect(page.locator("h1")).toContainText("Zentix Office");

  // HablaYa precedes the withdrawn study in the atlas order: its next case
  // skips it instead of leading readers to an unlisted project.
  await page.goto("/work/hablaya", { waitUntil: "domcontentloaded" });
  await expect(page.locator('a[class*="nextCase"]')).toHaveAttribute("href", "/work/tonalli-ai");

  // The last listed study wraps back to the first.
  await page.goto("/work/aseo", { waitUntil: "domcontentloaded" });
  await expect(page.locator('a[class*="nextCase"]')).toHaveAttribute("href", "/work/zentix");
});

test("the private internal tool publishes no public URL and labels its evidence as a schematic", async ({
  page,
}) => {
  await page.goto("/work/ixeli", { waitUntil: "domcontentloaded" });

  // The stage label appears in the hero meta and in the overview grid.
  await expect(page.getByText("Private internal tool").first()).toBeVisible();
  await expect(page.getByTestId("private-source")).toHaveText("Private source");
  await expect(page.getByRole("link", { name: /open live product/i })).toHaveCount(0);
  await expect(page.getByTestId("walkthrough-play")).toHaveCount(0);
  // Both evidence captions name the schematic and say it is not a screenshot.
  await expect(page.getByText("Schematic · not a screenshot")).toHaveCount(2);
  await expect(page.getByText(/not a screenshot/i).first()).toBeVisible();

  // Structured data omits the product URL rather than inventing one.
  const about = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.flatMap((script) => {
      const parsed = JSON.parse(script.textContent ?? "{}") as {
        "@graph"?: Array<Record<string, unknown>>;
      };
      return (parsed["@graph"] ?? []).filter((node) => node["@type"] === "CreativeWork");
    }),
  );
  expect(about).toHaveLength(1);
  expect((about[0].about as Record<string, unknown>).url).toBeUndefined();
});

test("the client website links to its live domain and publishes no walkthrough", async ({
  page,
}) => {
  await page.goto("/es/work/musas-beauty", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("Sitio web de cliente en producción").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /abrir producto/i })).toHaveAttribute(
    "href",
    "https://musas.beauty/",
  );
  await expect(page.getByTestId("walkthrough-play")).toHaveCount(0);
  await expect(page.getByText("Esquema")).toHaveCount(0);
});

for (const locale of ["en", "es"] as const) {
  test(`${locale}: listed cases expose domain-related CVs, cases, and referenced notes without JavaScript`, async ({ browser, request }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    const prefix = locale === "es" ? "/es" : "";
    const expected = [
      ["zentix", "gtm-revops"],
      ["hablaya", "customer-solutions"],
      ["minitiendai", "product-implementation"],
      ["ordenai", "product-implementation"],
      ["tonalli-ai", "ai-automation"],
      ["pizzago", "product-implementation"],
      ["musas-beauty", "customer-solutions"],
      ["ixeli", "ai-automation"],
      ["aseo", "ai-automation"],
    ];
    for (const [slug, role] of expected) {
      await page.goto(`${prefix}/work/${slug}`, { waitUntil: "domcontentloaded" });
      const related = page.locator('section[aria-labelledby="related-title"]');
      await expect(related).toBeVisible();
      await expect(related.locator(`a[href="${prefix}/cv/${role}"]`)).toHaveCount(1);
      const hrefs = await related.locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
      const cases = hrefs.filter((href) => href.startsWith(`${prefix}/work/`));
      expect(cases).toHaveLength(2);
      expect(new Set(cases).size).toBe(2);
      expect(cases).not.toContain(`${prefix}/work/${slug}`);
      expect(hrefs).not.toContain(`${prefix}/work/zentix-office`);
      const notes = hrefs.filter((href) => href.startsWith(`${prefix}/writing/`));
      const expectedNotes = ["minitiendai", "pizzago"].includes(slug)
        ? [`${prefix}/writing/what-verified-means`] : [];
      const noteForCase: Record<string, string> = {
        zentix: "zentix-crm-handoff",
        minitiendai: "minitiendai-storefront-flow",
        pizzago: "pizzago-provider-payments",
      };
      if (slug in noteForCase) expectedNotes.push(`${prefix}/writing/${noteForCase[slug]}`);
      expect(notes).toEqual(expectedNotes);
      for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
    }
    await context.close();
  });
}
