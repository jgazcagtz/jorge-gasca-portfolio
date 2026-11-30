import { expect, test, type Page } from "@playwright/test";

/*
 * Writing routes: actionable reading links, visible authorship and time,
 * localized social-image metadata, and article structured data tied to the
 * existing Person identity.
 */

const postSlug = "what-verified-means";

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

  test(`${hub} index offers a real reading link per post`, async ({ page }) => {
    const response = await page.goto(hub, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    const readLink = page.getByRole("link", { name: readLabel });
    await expect(readLink).toHaveCount(1);
    expect(await readLink.getAttribute("href")).toBe(post);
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
}
