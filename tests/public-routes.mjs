import { caseStudySlugs } from "../lib/case-studies.ts";
import { cvVariantSlugs } from "../lib/cv.ts";
import { writingSlugs } from "../lib/writing.ts";

export const auditedRoutes = [
  "", "/cv", "/writing",
  ...caseStudySlugs.map(slug => `/work/${slug}`),
  ...cvVariantSlugs.map(slug => `/cv/${slug}`),
  ...writingSlugs.map(slug => `/writing/${slug}`),
].flatMap(path => [path || "/", `/es${path}`]);
