import type { MetadataRoute } from "next";
import { caseStudySlugs } from "@/lib/case-studies";
import { cvVariantSlugs } from "@/lib/cv";
import { SITE_URL } from "@/lib/site";
import { writingSlugs } from "@/lib/writing";

// No global lastModified stamp: per-item publication dates live on Writing
// pages; case studies and CVs do not carry verified modification dates.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    ...caseStudySlugs.map((slug) => `/work/${slug}`),
    "/cv",
    ...cvVariantSlugs.map((slug) => `/cv/${slug}`),
    "/writing",
    ...writingSlugs.map((slug) => `/writing/${slug}`),
  ];

  return pages.flatMap((path) => {
    const enUrl = `${SITE_URL}${path}`;
    const esUrl = `${SITE_URL}/es${path}`;
    const alternates = {
      languages: {
        en: enUrl,
        es: esUrl,
        "x-default": enUrl,
      },
    };

    return [
      { url: enUrl, alternates },
      { url: esUrl, alternates },
    ];
  });
}
