import { expect, test, type Page } from "@playwright/test";

/*
 * Writing routes: actionable reading links, visible authorship and time,
 * localized social-image metadata, and article structured data tied to the
 * existing Person identity.
 */

const postSlug = "what-verified-means";
const newPosts = [
  { slug: "zentix-crm-handoff", study: "zentix" },
  { slug: "minitiendai-storefront-flow", study: "minitiendai" },
  { slug: "pizzago-provider-payments", study: "pizzago" },
] as const;

const routes = [
  { locale: "en", hub: "/writing", post: `/writing/${postSlug}` },
  { locale: "es", hub: "/es/writing", post: `/es/writing/${postSlug}` },
] as const;

async function graphNodes(page: Page) {
  return page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
    scripts.flatMap((script) => {
      const parsed = JSON.parse(script.textContent ?? "{}") as {
        "@graph"?: Array<Record<string, unknown>>;
      };
      return parsed["@graph"] ?? [parsed as Record<string, unknown>];
    }),
  );
}

for (const { locale, hub, post } of routes) {
  const readLabel = locale === "en" ? /Read note/i : /Leer nota/i;
  const expectOriginalReadingLink = async (readLink: ReturnType<Page["getByRole"]>) => {
    await expect(readLink).toHaveCount(1);
    expect(await readLink.getAttribute("href")).toBe(post);
  };

  test(`${hub} index offers a real reading link per post`, async ({ page }) => {
    const response = await page.goto(hub, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    const originalPost = page.locator("article").filter({ has: page.locator(`a[href="${post}"]`) });
    const readLink = page.getByRole("link", { name: readLabel });
    await expectOriginalReadingLink(readLink.and(originalPost.getByRole("link", { name: readLabel })));
  });

  test(`${hub} index exposes exactly four published reading links`, async ({ page, request }) => {
    const response = await page.goto(hub, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    const allReadLinks = page.getByRole("link", { name: readLabel });
    await expect(allReadLinks).toHaveCount(4);
    const expected = locale === "en" ? [
      "/writing/what-verified-means",
      "/writing/zentix-crm-handoff",
      "/writing/minitiendai-storefront-flow",
      "/writing/pizzago-provider-payments",
    ] : [
      "/es/writing/what-verified-means",
      "/es/writing/zentix-crm-handoff",
      "/es/writing/minitiendai-storefront-flow",
      "/es/writing/pizzago-provider-payments",
    ];
    expect(await allReadLinks.evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(expected);
    for (const href of expected) expect((await request.get(href)).status(), href).toBe(200);
  });

  test(`${post} shows authorship, semantic time, and article JSON-LD`, async ({
    page,
  }) => {
    const response = await page.goto(post, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    const authorLink = page.locator("header a[href='/'], header a[href='/es']");
    await expect(authorLink.first()).toBeVisible();

    const time = page.locator("article time[datetime]");
    await expect(time).toHaveCount(1);
    const datetime = await time.getAttribute("datetime");
    expect(datetime).toMatch(/^\d{4}-\d{2}-\d{2}/);

    const nodes = await graphNodes(page);
    const article = nodes.find(
      (node) => node["@type"] === "BlogPosting" || node["@type"] === "Article",
    );
    expect(article, "article JSON-LD node exists").toBeTruthy();
    expect(article!["author"]).toMatchObject({ "@id": expect.stringContaining("#jorge-gasca") });
    expect(article!["headline"]).toBeTruthy();
    expect(article!["inLanguage"]).toBe(locale);
    expect(String(article!["datePublished"])).toMatch(/^\d{4}-\d{2}-\d{2}/);
  });

  test(`${post} exposes localized OG and Twitter card images`, async ({
    request,
  }) => {
    const html = await (await request.get(post)).text();

    const ogImage = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/)?.[1];
    expect(ogImage, "og:image present").toBeTruthy();
    const twitterImage = html.match(
      /<meta\s+name="twitter:image"\s+content="([^"]+)"/,
    )?.[1];
    expect(twitterImage, "twitter:image present").toBeTruthy();

    for (const url of [ogImage!, twitterImage!]) {
      const absolute = url.startsWith("http")
        ? url
        : `https://jgasca.io${url}`;
      const image = await request.get(absolute.replace("https://jgasca.io", ""));
      expect(image.status(), url).toBe(200);
    }

    // Localized alt text rides with the OG image.
    const ogAlt = html.match(/<meta\s+property="og:image:alt"\s+content="([^"]+)"/)?.[1];
    expect(ogAlt, "og:image:alt present").toBeTruthy();
    if (locale === "es") {
      expect(html).toContain('og:locale" content="es_MX"');
    }
  });

  for (const { slug, study } of newPosts) {
    test(`${hub}/${slug} publishes dated, extractable bilingual content and social images`, async ({ browser, request }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      const route = `${hub}/${slug}`;
      expect((await page.goto(route))?.status()).toBe(200);
      await expect(page.locator("article h1")).toBeVisible();
      await expect(page.locator("article time")).toHaveAttribute("datetime", "2026-12-22");
      await expect(page.locator("article h2")).toHaveCount(4);
      await expect(page.locator(`article a[href="${locale === "es" ? "/es" : ""}/work/${study}"]`)).toHaveCount(1);
      await expect(page.locator(`article a[href="${hub}/what-verified-means"]`)).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://jgasca.io${route}`);
      const article = (await graphNodes(page)).find((node) => node["@type"] === "BlogPosting");
      expect(article?.datePublished).toBe("2026-12-22T00:00:00-06:00");
      expect(article?.inLanguage).toBe(locale);
      expect(article?.author).toMatchObject({ "@id": expect.stringContaining("#jorge-gasca") });
      for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
        const image = await page.locator(selector).getAttribute("content");
        expect(image).toBeTruthy();
        expect((await request.get(image!.replace("https://jgasca.io", ""))).status()).toBe(200);
      }
      const sitemap = await (await request.get("/sitemap.xml")).text();
      expect(sitemap).toContain(`https://jgasca.io${route}`);
      const llms = await (await request.get("/llms.txt")).text();
      expect(llms).toContain(`https://jgasca.io${route}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
      await context.close();
    });
  }
}
