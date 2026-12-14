import { classifyAvailability } from "./lib/availability.mjs";

const urls = [
  "https://zentixchatbot.cloud/",
  "https://hablaya.cloud/",
  "https://minitiendai.com/",
  "https://ordenai.cloud/",
  "https://zentix-office.vercel.app/demo/",
  "https://tonalli.cloud/app",
  "https://musas.beauty/",
  "https://github.com/jgazcagtz",
];

const results = await Promise.all(
  urls.map(async (url) => {
    try {
      const response = await fetch(url, {
        redirect: "follow",
        signal: AbortSignal.timeout(20_000),
        headers: { "user-agent": "jorge-gasca-portfolio-link-check/1.0" },
      });
      return { url, status: response.status, ok: response.ok };
    } catch (error) {
      return {
        url,
        status: 0,
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }),
);

for (const result of results) {
  const outcome = classifyAvailability(result.status);
  console.log(`${outcome} ${result.status || "network error"} ${result.url}`);
}

const failures = results.filter((result) => !result.ok);
if (failures.length > 0) {
  console.error(JSON.stringify(failures, null, 2));
  process.exitCode = 1;
}
