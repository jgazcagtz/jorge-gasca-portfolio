import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { test } from "@playwright/test";

test("production SEO and sitemap cover every public route", async ({ baseURL }) => {
  test.setTimeout(180_000);
  await promisify(execFile)(process.execPath, ["tests/audit-production-seo.mjs", baseURL!], { timeout: 160_000 });
});
