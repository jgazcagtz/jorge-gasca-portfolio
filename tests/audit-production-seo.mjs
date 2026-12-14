// Run against a local `next start` server: node tests/audit-production-seo.mjs http://127.0.0.1:3000
import { auditedRoutes } from './public-routes.mjs';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const base = new URL(process.argv[2]);
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname));
const origin = 'https://jgasca.io';
const linkedin = 'https://linkedin.com/in/jorge-gasca-guti%C3%A9rrez-4580b2210';
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const read = async path => {
    const response = await fetch(new URL(path, base));
    assert.equal(response.status, 200, path);
    return response.text();
  };
  const sitemap = await read('/sitemap.xml');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).href);
  assert.deepEqual(urls.sort(), auditedRoutes.map(path => new URL(path, origin).href).sort(), 'Sitemap must list each public registry route exactly once');
  const paths = auditedRoutes;
  assert.ok((await read('/robots.txt')).includes(`${origin}/sitemap.xml`));
  assert.ok((await read('/llms.txt')).includes(linkedin));
  const images = new Set();
  for (const path of paths) {
    const response = await page.goto(new URL(path, base).href, {waitUntil: 'domcontentloaded'});
    assert.equal(response.status(), 200, path);
    const locale = /^\/es(?:\/|$)/.test(path) ? 'es' : 'en';
    const en = path.replace(/^\/es(?=\/|$)/, '') || '/';
    const es = `/es${en === '/' ? '' : en}`;
    const href = selector => page.locator(selector).getAttribute('href');
    const meta = key => page.locator(`meta[name="${key}"],meta[property="${key}"]`).getAttribute('content');
    assert.equal(await page.locator('html').getAttribute('lang'), locale, path);
    assert.ok(await page.title());
    assert.ok(await meta('description'));
    assert.equal(new URL(await href('link[rel="canonical"]')).href, new URL(path, origin).href);
    for (const [lang,target] of Object.entries({en,es,'x-default':en})) {
      assert.equal(new URL(await href(`link[hreflang="${lang}"]`)).href, new URL(target, origin).href);
      assert.ok(paths.includes(target));
    }
    for (const key of ['og:image','twitter:image']) {
      const image = new URL(await meta(key));
      assert.equal(image.origin, origin);
      assert.ok(await meta(`${key}:alt`));
      images.add(image.pathname + image.search);
    }
    const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
    assert.ok(graph.find(node => node['@type'] === 'Person' && node['@id'] === `${origin}/#jorge-gasca`)?.sameAs.includes(linkedin), path);
    const links = await page.locator('a[href*="linkedin.com"]').evaluateAll(nodes => nodes.map(a => a.href));
    assert.deepEqual([...new Set(links)], [linkedin], path);
    if (await page.locator('meta[name="robots"]').count()) assert.doesNotMatch(await meta('robots'), /noindex/i, path);
    if (en === '/') {
      const faq = graph.find(n => n['@type'] === 'FAQPage');
      const details = await page.locator('#faq details').allTextContents();
      assert.equal(details.length, faq.mainEntity.length);
      for (const [i, question] of faq.mainEntity.entries()) {
        assert.ok(details[i].includes(question.name) && details[i].includes(question.acceptedAnswer.text), path);
      }
    }
    if (en.startsWith('/writing/')) {
      assert.ok(await page.locator('time[datetime]').count(), path);
      assert.equal(await page.locator('article header a').filter({hasText: 'Jorge Gasca'}).getAttribute('href'), locale === 'es' ? '/es' : '/', path);
    }
    if (en === '/writing') assert.ok(graph.some(n => n['@type'] === 'Blog' && n.inLanguage === locale));
    if (en.startsWith('/writing/')) assert.ok(graph.some(n => n['@type'] === 'BlogPosting' && n.inLanguage === locale));
  }
  for (const path of images) {
    try {
      const response = await fetch(new URL(path, base));
      assert.equal(response.status, 200, path);
      assert.match(response.headers.get('content-type'), /^image\/png/);
      const png = Buffer.from(await response.arrayBuffer());
      assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
      assert.equal(png.readUInt32BE(16), 1200, path);
      assert.equal(png.readUInt32BE(20), 630, path);
    } catch (cause) {
      throw new Error(`Invalid social card: ${path}`, { cause });
    }
  }
  console.log(`Passed: ${paths.length} sitemap pages, ${images.size} social images, robots.txt and llms.txt.`);
} finally {
  await browser.close();
}
