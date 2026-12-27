import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  caseStudies,
  caseStudySlugs,
  getNextCaseStudy,
  homeWorkGroups,
  listedCaseStudies,
  type CaseStudy,
  type EvidenceAsset,
} from "../lib/case-studies";
import { homeCopy } from "../lib/home";
import {
  cvCredentials,
  cvExperience,
  cvLanguages,
  cvProjects,
  cvSkillGroups,
  cvUiCopy,
  cvVariantSlugs,
  cvVariants,
  getCvProjects,
  getCvSkillGroups,
} from "../lib/cv";
import {
  caseStudyMetadata,
  cvHubMetadata,
  cvMetadata,
  HOME_TITLES,
  homeMetadata,
  writingHubMetadata,
  writingPostMetadata,
} from "../lib/seo";
import {
  parseWritingLinks,
  writingPosts,
  writingSlugs,
  writingUiCopy,
} from "../lib/writing";
import {
  caseStudyStructuredData,
  homeStructuredData,
  writingPostStructuredData,
} from "../app/_seo/structured-data";
import { CONTACT, MARBLISM_PARTNER_URL, SITE_URL } from "../lib/site";

const expectedLaunchSlugs = [
  "zentix",
  "hablaya",
  "minitiendai",
  "ordenai",
  "zentix-office",
  "tonalli-ai",
  "pizzago",
  "musas-beauty",
  "ixeli",
  "aseo",
] as const;
const locales = ["en", "es"] as const;
const evidenceClassifications = [
  "public-marketing",
  "synthetic-demo",
  "guest-runtime",
  "simulation",
  "illustration",
  "diagram",
] as const;

function evidenceAssets(study: CaseStudy): EvidenceAsset[] {
  return [
    study.media.desktop,
    study.media.mobile,
    ...(study.media.walkthrough ? [study.media.walkthrough] : []),
    ...(study.media.secondary ?? []),
  ];
}

function publicFiles(asset: EvidenceAsset): string[] {
  return asset.kind === "video"
    ? [asset.sources.webm, asset.sources.mp4]
    : [asset.src];
}

function publicFile(path: string): string {
  return join(process.cwd(), "public", path.replace(/^\//, ""));
}

describe("portfolio content contract", () => {
  it("keeps route slugs unique and defines the three signature projects in order", () => {
    expect(caseStudySlugs).toEqual(expect.arrayContaining([...expectedLaunchSlugs]));
    expect(new Set(caseStudySlugs).size).toBe(caseStudySlugs.length);
    expect(new Set(caseStudies.map((study) => study.sequence)).size).toBe(
      caseStudies.length,
    );

    const signatureProjects = caseStudies
      .filter((study) => study.featured)
      .sort((left, right) => left.sequence - right.sequence);
    expect(signatureProjects.map((study) => study.slug)).toEqual([
      "zentix",
      "minitiendai",
      "ordenai",
    ]);
    expect(caseStudies.filter((study) => !study.featured)).toHaveLength(7);
  });

  it("lists nine studies on the home page in three groups and never an unlisted one", () => {
    const { signature, web, more } = homeWorkGroups();
    expect(signature.map((study) => study.slug)).toEqual([
      "zentix",
      "minitiendai",
      "ordenai",
    ]);
    expect(web.map((study) => study.slug)).toEqual(["musas-beauty", "ixeli"]);
    expect(more.map((study) => study.slug)).toEqual([
      "hablaya",
      "tonalli-ai",
      "pizzago",
      "aseo",
    ]);

    // Zentix Office is withdrawn from the home section but stays published.
    expect(caseStudies.find((study) => study.slug === "zentix-office")?.unlisted).toBe(true);
    expect(listedCaseStudies.map((study) => study.slug)).not.toContain(
      "zentix-office",
    );
    expect(listedCaseStudies).toHaveLength(9);
    expect(
      [...signature, ...web, ...more].map((study) => study.slug).sort(),
    ).toEqual(listedCaseStudies.map((study) => study.slug).sort());

    // Every listed study is a reachable "next case"; an unlisted one never is.
    for (const study of caseStudies) {
      expect(getNextCaseStudy(study.slug).unlisted, study.slug).not.toBe(true);
    }
    // A withdrawn study does not break the chain around it.
    expect(getNextCaseStudy("hablaya").slug).toBe("tonalli-ai");
    expect(getNextCaseStudy("ixeli").slug).toBe("aseo");
    expect(getNextCaseStudy("aseo").slug).toBe("zentix");
  });

  it("gives the web-development projects honest stages, evidence, and no walkthrough", () => {
    const musas = caseStudies.find((study) => study.slug === "musas-beauty");
    const ixeli = caseStudies.find((study) => study.slug === "ixeli");

    expect(musas).toMatchObject({
      group: "web",
      stage: "live-client-site",
      sourceVisibility: "private",
      liveUrl: "https://musas.beauty/",
    });
    expect(musas?.media.walkthrough).toBeNull();
    expect(musas?.media.desktop.classification).toBe("public-marketing");

    // A private internal tool publishes no URL and no invented screenshot.
    expect(ixeli).toMatchObject({ group: "web", stage: "internal-tool" });
    expect(ixeli?.liveUrl).toBeUndefined();
    expect(ixeli?.sourceUrl).toBeUndefined();
    expect(ixeli?.media.walkthrough).toBeNull();
    expect(ixeli?.media.desktop.classification).toBe("diagram");
    expect(ixeli?.media.mobile.classification).toBe("diagram");
    for (const locale of locales) {
      // Shared authorship and the schematic nature are stated, not implied.
      expect(ixeli?.copy[locale].limitations.join(" ").toLowerCase()).toContain(
        locale === "en" ? "not a capture" : "no una captura",
      );
      expect(ixeli?.copy[locale].limitations.join(" ").toLowerCase()).toContain(
        locale === "en" ? "most of the codebase" : "la mayor parte del código",
      );
      expect(musas?.copy[locale].limitations.join(" ").toLowerCase()).toContain(
        locale === "en" ? "not processed online" : "no se procesan en línea",
      );
    }
  });

  it("keeps public and private source policies explicit", () => {
    for (const study of caseStudies) {
      const liveUrl = study.liveUrl;
      if (study.slug === "pizzago" || study.stage === "internal-tool") {
        expect(liveUrl).toBeUndefined();
      } else {
        expect(() => new URL(liveUrl ?? "")).not.toThrow();
      }
      if (study.sourceVisibility === "public") {
        expect(study.sourceUrl).toBeDefined();
        expect(() => new URL(study.sourceUrl ?? "")).not.toThrow();
      } else {
        expect(study.sourceUrl).toBeUndefined();
      }
    }

    expect(
      caseStudies.find((study) => study.slug === "zentix-office")
        ?.sourceVisibility,
    ).toBe("private");
  });

  it("provides distinct, complete bilingual case-study narratives", () => {
    const requiredTextFields = [
      "title",
      "seoTitle",
      "seoDescription",
      "stageLabel",
      "sourceLabel",
      "role",
      "cardResult",
      "summary",
      "ownership",
      "challenge",
      "outcome",
      "decisionRationale",
      "reflection",
      "currentStatus",
      "coverAlt",
      "videoDescription",
      "videoTranscript",
    ] as const;

    for (const study of caseStudies) {
      for (const locale of locales) {
        const copy = study.copy[locale];
        for (const field of requiredTextFields) {
          expect(
            copy[field].trim().length,
            `${study.slug}.${locale}.${field}`,
          ).toBeGreaterThan(
            field === "sourceLabel" || field === "stageLabel" || field === "role"
              ? 4
              : 20,
          );
        }

        expect(copy.seoTitle.length).toBeLessThanOrEqual(70);
        expect(copy.seoDescription.length).toBeGreaterThanOrEqual(70);
        expect(copy.seoDescription.length).toBeLessThanOrEqual(180);
        expect(copy.actions.length).toBeGreaterThanOrEqual(2);
        expect(copy.actions.length).toBeLessThanOrEqual(4);
        expect(copy.actions.every((action) => action.length > 24)).toBe(true);
        expect(copy.limitations.length).toBeGreaterThanOrEqual(1);
        expect(copy.limitations.length).toBeLessThanOrEqual(3);
        expect(copy.limitations.every((limitation) => limitation.length > 30)).toBe(
          true,
        );
      }

      expect(study.copy.en.summary).not.toBe(study.copy.es.summary);
      expect(study.copy.en.outcome).not.toBe(study.copy.es.outcome);
    }

    for (const locale of locales) {
      for (const field of ["summary", "challenge", "outcome", "reflection"] as const) {
        const values = caseStudies.map((study) => study.copy[locale][field]);
        expect(new Set(values).size).toBe(values.length);
      }
    }
  });

  it("uses the verified Apollo and MiniTiendAI timeline and keeps onboarding supporting", () => {
    const apolloEn = homeCopy.en.experience.items.find((item) =>
      item.title.includes("Apollo.io"),
    );
    const miniEn = homeCopy.en.experience.items.find((item) =>
      item.title.includes("MiniTiendAI"),
    );
    const apolloEs = homeCopy.es.experience.items.find((item) =>
      item.title.includes("Apollo.io"),
    );
    const miniEs = homeCopy.es.experience.items.find((item) =>
      item.title.includes("MiniTiendAI"),
    );

    expect(apolloEn).toMatchObject({
      title: "Product Specialist · Apollo.io",
      period: "May 2025 — Present",
    });
    expect(miniEn).toMatchObject({
      title: "Product Development Manager · MiniTiendAI",
      period: "Mar 2024 — May 2025",
    });
    expect(apolloEs).toMatchObject({
      title: "Product Specialist · Apollo.io",
      period: "Mayo 2025 — Actualidad",
    });
    expect(miniEs).toMatchObject({
      title: "Product Development Manager · MiniTiendAI",
      period: "Marzo 2024 — Mayo 2025",
    });

    const miniCase = caseStudies.find((study) => study.slug === "minitiendai");
    expect(miniCase?.copy.en.ownership).toContain("Product Development Manager");
    expect(miniCase?.copy.es.ownership).toContain("Product Development Manager");
    expect(miniCase?.copy.en.role).toContain("Product Development Manager");
    expect(miniCase?.copy.es.role).toContain("Product Development Manager");
    expect(homeCopy.en.hero.eyebrow.toLowerCase()).toContain("sales automation");
    expect(homeCopy.es.hero.eyebrow.toLowerCase()).toContain(
      "automatización de ventas",
    );
    expect(homeCopy.en.hero.availability.toLowerCase()).not.toContain("onboarding");
    expect(homeCopy.es.hero.availability.toLowerCase()).not.toContain("onboarding");
  });

  it("uses the approved bilingual hero promise and conversion actions", () => {
    expect(homeCopy.en.hero.headline).toMatch(/products.*customers/i);
    expect(homeCopy.es.hero.headline).toMatch(/productos.*cliente/i);
    for (const locale of ["en", "es"] as const) {
      expect(homeCopy[locale].hero.summary).toMatch(/Zentix.*CRM/);
    }
    expect(homeCopy.en.hero.primaryCta).toBe("Explore signature work");
    expect(homeCopy.en.hero.secondaryCta).toBe("View my CV");
    expect(homeCopy.es.hero.primaryCta).toBe("Explorar proyectos clave");
    expect(homeCopy.es.hero.secondaryCta).toBe("Ver mi CV");
  });

  it("maps approach steps to intentional capability groups in both locales", () => {
    for (const locale of locales) {
      const steps = homeCopy[locale].approach.steps;
      expect(steps).toHaveLength(4);

      const expectedTitles =
        locale === "en"
          ? ["Customer context", "Product UX and QA", "Sales and CRM workflows", "Web and API quality"]
          : ["Contexto del cliente", "UX de producto y QA", "Flujos de ventas y CRM", "Calidad web y de APIs"];

      steps.forEach((step, index) => {
        expect(step.capabilities.title, `${locale} step ${index}`).toBe(expectedTitles[index]);
        expect(step.capabilities.items.length).toBeGreaterThanOrEqual(3);
        expect(step.capabilities.items.every((item) => item.length > 2)).toBe(true);
      });

      expect(steps[0].capabilities.items.join(" ").toLowerCase())
        .toContain(locale === "en" ? "discovery" : "descubrimiento");
      expect(steps[1].capabilities.items.join(" ").toLowerCase())
        .toContain(locale === "en" ? "qa" : "qa");
      expect(steps[2].capabilities.items).toContain("Apollo.io");
      expect(steps[3].capabilities.items.join(" ").toLowerCase())
        .toContain(locale === "en" ? "rest apis" : "apis rest");
    }
  });

  it("stage-corrects the portfolio evidence answer instead of blanket verified claims", () => {
    const enAnswer = homeCopy.en.faq.items.find((item) =>
      item.question.includes("evidence"),
    )?.answer ?? "";
    const esAnswer = homeCopy.es.faq.items.find((item) =>
      item.question.includes("evidencia"),
    )?.answer ?? "";
    expect(enAnswer).toContain("live MVP, live pilot, simulated POC");
    expect(enAnswer.toLowerCase()).toContain("verified");
    expect(enAnswer.toLowerCase()).not.toContain("verified results");
    expect(esAnswer).toContain("MVP en vivo, piloto en vivo, POC simulado");
    expect(esAnswer.toLowerCase()).not.toContain("resultados verificados");
  });

  it("keeps metadata concise, localized, natural, and free of meta keywords", () => {
    expect(HOME_TITLES.en).toBe(
      "Jorge Gasca | Product Specialist · AI & Sales Automation",
    );
    expect(HOME_TITLES.es).toBe(
      "Jorge Gasca | Especialista de Producto · IA y Automatización de Ventas",
    );

    for (const locale of locales) {
      expect(HOME_TITLES[locale].length).toBeLessThanOrEqual(70);
      expect(homeMetadata(locale).keywords).toBeUndefined();
      for (const study of caseStudies) {
        expect(caseStudyMetadata(locale, study).keywords).toBeUndefined();
      }
    }
  });

  it("gives every case a unique product-and-domain SEO title without changing its heading", () => {
    for (const locale of locales) {
      const titles = caseStudies.map((study) => study.copy[locale].seoTitle);
      expect(new Set(titles).size).toBe(caseStudies.length);
      for (const study of caseStudies) {
        const copy = study.copy[locale];
        expect(copy.seoTitle.startsWith(`${copy.title.split(" — ")[0]} — `)).toBe(true);
        expect(copy.seoTitle).toMatch(/ — .+ \| Jorge Gasca$/);
        expect(copy.seoTitle.length).toBeLessThanOrEqual(70);
        expect(copy.seoDescription.length).toBeGreaterThanOrEqual(70);
        expect(copy.seoDescription.length).toBeLessThanOrEqual(180);
      }
    }
  });

  it("keeps one Person with deduplicated bilingual expertise covering every llms focus term", () => {
    const llms = readFileSync(join(process.cwd(), "public", "llms.txt"), "utf8");
    const focus = llms.match(/^- Focus: (.+)\.$/m)?.[1];
    expect(focus).toBeDefined();
    const expected = focus!.split(", ").map((term) => term.replace(/^and /, "").toLowerCase());
    const expertise: string[][] = [];
    for (const locale of locales) {
      const people = homeStructuredData(locale)["@graph"].filter((node) => node["@type"] === "Person");
      expect(people).toHaveLength(1);
      const terms = people.flatMap((node) => "knowsAbout" in node ? node.knowsAbout : []);
      expect(terms).toEqual(expect.arrayContaining(["CRM workflows", "Sales automation", "Product UX"]));
      const normalized = terms.map((term) => term.toLowerCase());
      expect(new Set(normalized).size).toBe(normalized.length);
      expect(normalized).toEqual(expect.arrayContaining(expected));
      expertise.push(terms);
    }
    expect(expertise[0]).toEqual(expertise[1]);
  });

  it("removes generation fingerprints, filler roles, and invented claims", () => {
    const llms = readFileSync(join(process.cwd(), "public", "llms.txt"), "utf8");
    const readme = readFileSync(join(process.cwd(), "README.md"), "utf8");
    const publishedText = JSON.stringify({
      homeCopy,
      caseStudies,
      homeTitles: HOME_TITLES,
      llms,
      readme,
    }).toLowerCase();

    for (const phrase of [
      "codex-assisted",
      "ai-readable profile",
      "visible build sha",
      "premium editorial",
      "evidence-led portfolio",
      "hybrid operator",
      "operador híbrido",
      "superficie del producto",
      "fricción de adopción",
      "evidencia en ejecución",
      "jpmorganchase",
      "jpmorgan chase",
      "viapath technologies",
      "co-founder",
      "cofounder",
      "conversion rate",
      "revenue generated",
      "customer logos",
    ]) {
      expect(publishedText, phrase).not.toContain(phrase);
    }

    expect(publishedText).not.toContain("amigoperro");
    expect(publishedText).not.toContain("betvector");
  });

  it("requires privacy-reviewed, localized media with real image and video files", () => {
    for (const study of caseStudies) {
      expect(study.media.desktop.kind).toBe("image");
      expect(study.media.mobile.kind).toBe("image");
      expect(
        study.media.desktop.viewport.width / study.media.desktop.viewport.height,
      ).toBeCloseTo(16 / 10, 2);
      expect(
        study.media.mobile.viewport.width / study.media.mobile.viewport.height,
      ).toBeCloseTo(9 / 16, 2);
      expect(Object.hasOwn(study.media, "walkthrough")).toBe(true);

      for (const asset of evidenceAssets(study)) {
        expect(asset.privacyReviewed).toBe(true);
        expect(evidenceClassifications).toContain(asset.classification);
        expect(asset.captureDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(() => new URL(asset.captureUrl)).not.toThrow();
        for (const locale of locales) {
          expect(asset.alt[locale].length).toBeGreaterThan(20);
          expect(asset.caption[locale].length).toBeGreaterThan(8);
          expect(asset.caveat[locale].length).toBeGreaterThan(20);
        }
        for (const path of publicFiles(asset)) {
          expect(existsSync(publicFile(path)), `${asset.id}: ${path}`).toBe(true);
        }

        if (asset.kind === "video") {
          expect(asset.src).toBe(asset.sources.webm);
          expect(asset.sources.webm).toMatch(/\.webm$/);
          expect(asset.sources.mp4).toMatch(/\.mp4$/);
          expect(asset.poster).toMatch(/\.png$/);
          expect(existsSync(publicFile(asset.poster))).toBe(true);
          expect(asset.durationSeconds).toBeGreaterThan(0);
          if (study.slug === "minitiendai") {
            expect(asset.durationSeconds).toBeLessThanOrEqual(25);
          } else {
            expect(asset.durationSeconds).toBeGreaterThanOrEqual(15);
            expect(asset.durationSeconds).toBeLessThanOrEqual(22);
          }
        }
      }
    }
  });

  it("uses the MiniTiendAI homepage as primary evidence and labels the demo separately", () => {
    const mini = caseStudies.find((study) => study.slug === "minitiendai");
    expect(mini).toBeDefined();
    expect(mini?.media.desktop.captureUrl).toBe("https://minitiendai.com/");
    expect(mini?.media.mobile.captureUrl).toBe("https://minitiendai.com/");
    expect(mini?.media.desktop.classification).toBe("public-marketing");
    expect(mini?.media.mobile.classification).toBe("public-marketing");
    expect(mini?.media.walkthrough?.classification).toBe("synthetic-demo");

    const demo = mini?.media.secondary?.find(
      (asset) => asset.id === "minitiendai-demo-store",
    );
    expect(demo).toMatchObject({
      kind: "image",
      classification: "synthetic-demo",
      captureUrl: "https://minitiendai.com/store.html?demo=restaurant",
    });
    expect(demo?.caption.en).toContain("synthetic");
    expect(demo?.caption.es.toLowerCase()).toContain("demostración");
  });

  it("keeps the evidence manifest aligned with typed content and classifications", () => {
    const manifest = JSON.parse(
      readFileSync(join(process.cwd(), "content", "evidence-manifest.json"), "utf8"),
    ) as {
      assets: Array<{
        id: string;
        src: string;
        kind: "image" | "video";
        url?: string;
        captureUrl?: string;
        classification: string;
        viewport: { width: number; height: number };
        captureDate: string;
        privacyReviewed: boolean;
      }>;
    };

    const typedAssets = caseStudies.flatMap(evidenceAssets);
    expect(manifest.assets.map((asset) => asset.id).sort()).toEqual(
      typedAssets.map((asset) => asset.id).sort(),
    );
    const manifestById = new Map(manifest.assets.map((asset) => [asset.id, asset]));
    for (const asset of typedAssets) {
      const manifestAsset = manifestById.get(asset.id);
      expect(manifestAsset, asset.id).toBeDefined();
      expect(manifestAsset?.src).toBe(asset.src);
      expect(manifestAsset?.kind).toBe(asset.kind);
      expect(manifestAsset?.classification).toBe(asset.classification);
      expect(manifestAsset?.url ?? manifestAsset?.captureUrl).toBe(asset.captureUrl);
      expect(manifestAsset?.viewport).toEqual(asset.viewport);
      expect(manifestAsset?.captureDate).toBe(asset.captureDate);
      expect(manifestAsset?.privacyReviewed).toBe(true);
    }
  });

  it("binds every approved media source to its exact reviewed file", () => {
    type IntegrityFile = {
      src: string;
      sha256: string;
      bytes: number;
      publicUseApproved?: boolean;
      publicationBasis?: string;
    };
    type IntegrityAsset = IntegrityFile & {
      id: string;
      files?: IntegrityFile[];
    };

    const integrity = JSON.parse(
      readFileSync(join(process.cwd(), "content", "evidence-integrity.json"), "utf8"),
    ) as { assets: IntegrityAsset[] };
    const reviewedFiles = integrity.assets.flatMap((entry) => {
      const files = entry.files?.length ? entry.files : [entry];
      return files.map((file) => ({
        ...file,
        publicUseApproved: file.publicUseApproved ?? entry.publicUseApproved,
        publicationBasis: file.publicationBasis ?? entry.publicationBasis,
      }));
    });
    const expectedFiles = caseStudies
      .flatMap(evidenceAssets)
      .flatMap(publicFiles)
      .sort();
    expect(reviewedFiles.map((file) => file.src).sort()).toEqual(expectedFiles);

    for (const approved of reviewedFiles) {
      expect(approved.publicUseApproved).toBe(true);
      expect(approved.publicationBasis).toBe(
        "owner-authorized-portfolio-evidence",
      );
      const file = readFileSync(publicFile(approved.src));
      expect(file.byteLength).toBe(approved.bytes);
      expect(createHash("sha256").update(file).digest("hex")).toBe(
        approved.sha256,
      );
    }

    for (const asset of caseStudies.flatMap(evidenceAssets)) {
      if (asset.kind !== "image") continue;
      const file = readFileSync(publicFile(asset.src));
      expect(file.subarray(1, 4).toString("ascii")).toBe("PNG");
      expect(file.readUInt32BE(16)).toBe(asset.viewport.width);
      expect(file.readUInt32BE(20)).toBe(asset.viewport.height);
    }
  });

  it("publishes a factual discovery file and Marblism partner path", () => {
    const llms = readFileSync(join(process.cwd(), "public", "llms.txt"), "utf8");
    for (const study of caseStudies) {
      expect(llms).toContain(study.copy.en.title.split(" — ")[0]);
    }
    expect(llms).toContain("https://jgasca.io/");
    expect(llms).toContain("https://jgasca.io/es");
    expect(llms).toContain("Product Specialist at Apollo.io, May 2025 to present");
    expect(llms).toContain(
      "Product Development Manager at MiniTiendAI, March 2024 to May 2025",
    );
    expect(llms.toLowerCase()).toContain("sales automation");
    expect(CONTACT.linkedIn).toBe("https://linkedin.com/in/jorge-gasca-guti%C3%A9rrez-4580b2210");
    expect(llms.match(/^- LinkedIn: (\S+)$/m)?.[1]).toBe(CONTACT.linkedIn);
    for (const locale of locales) {
      const person = homeStructuredData(locale)["@graph"].find(node => node["@type"] === "Person");
      expect(person).toMatchObject({ sameAs: expect.arrayContaining([CONTACT.linkedIn]) });
      for (const study of caseStudies) {
        expect(llms).toContain(`${SITE_URL}${locale === "es" ? "/es" : ""}/work/${study.slug}`);
      }
    }
    expect(llms).toContain("https://wa.me/525533355687");
    expect(llms).toContain("gascagtz@gmail.com");
    expect(llms).toContain(MARBLISM_PARTNER_URL);
    expect(homeCopy.en.partner.label).toContain("Marblism partner");
    expect(homeCopy.es.partner.label).toContain("Partner de Marblism");
    expect(
      existsSync(join(process.cwd(), "public", "media", "marblism-wordmark.png")),
    ).toBe(true);
    expect(llms).not.toContain("github.com/jgazcagtz/zentix_1.0");
    expect(llms.toLowerCase()).not.toContain("official partner");
    expect(llms.toLowerCase()).not.toContain("strong fit");
    expect(llms.toLowerCase()).not.toContain("legitimate business inquiries");
    expect(llms.toLowerCase()).not.toContain("complete skills inventory");
    expect(llms.toLowerCase()).not.toContain("complete build inventory");
    expect(llms.toLowerCase()).not.toContain("verified employment history");
    for (const slug of writingSlugs) {
      expect(llms).toContain(`https://jgasca.io/writing/${slug}`);
      expect(llms).toContain(`https://jgasca.io/es/writing/${slug}`);
    }
    expect(llms).toContain("https://jgasca.io/writing");
    expect(llms).toContain("https://jgasca.io/es/writing");
  });
});

const originalWritingPosts = writingPosts.filter((post) => post.slug === "what-verified-means");

describe("original writing post dates and references", () => {
  const writingPosts = originalWritingPosts;

  it("keeps per-post dates: known dates retained, none fabricated or global", () => {
    expect(writingPosts).toHaveLength(1);
    const post = writingPosts[0];
    expect(post.slug).toBe("what-verified-means");
    expect(post.date).toBe("2026-10-17");

    for (const locale of locales) {
      const metadata = writingPostMetadata(locale, post);
      const openGraph = metadata.openGraph as Record<string, unknown> | undefined;
      expect(openGraph?.publishedTime).toBe("2026-10-17T00:00:00-06:00");
      expect(openGraph?.modifiedTime).toBeUndefined();
    }
    for (const post of writingPosts) {
      for (const locale of locales) {
        const hrefs = post.copy[locale].sections.flatMap((section) => section.paragraphs)
          .flatMap(parseWritingLinks).filter((part) => part.kind === "link")
          .map((part) => part.kind === "link" ? part.href : "");
        const casePrefix = locale === "en" ? "/work/" : "/es/work/";
        expect(hrefs.some((href) => href.startsWith(`${casePrefix}minitiendai`))).toBe(true);
        expect(hrefs.some((href) => href.startsWith(`${casePrefix}pizzago`))).toBe(true);
      }
    }
  });
});

describe("writing content, dates, and schema", () => {
  it("provides distinct bilingual sections with headings and real case links", () => {
    for (const post of writingPosts) {
      for (const locale of locales) {
        const copy = post.copy[locale];
        expect(copy.title.length).toBeGreaterThan(12);
        expect(copy.seoTitle.length).toBeLessThanOrEqual(70);
        expect(copy.seoDescription.length).toBeGreaterThanOrEqual(70);
        expect(copy.seoDescription.length).toBeLessThanOrEqual(180);

        expect(copy.sections.length).toBeGreaterThanOrEqual(3);
        expect(copy.sections.some((section) => section.heading)).toBe(true);
        for (const section of copy.sections) {
          expect(section.paragraphs.length).toBeGreaterThan(0);
          for (const paragraph of section.paragraphs) {
            expect(paragraph.length).toBeGreaterThan(40);
          }
        }

        const text = copy.sections.flatMap((section) => [section.heading ?? "", ...section.paragraphs]).join(" ").toLowerCase();
        expect(text).toContain(locale === "en" ? "limitations" : "limitaciones");

        const links = copy.sections
          .flatMap((section) => section.paragraphs)
          .flatMap((paragraph) => parseWritingLinks(paragraph))
          .filter((part) => part.kind === "link");
        const hrefs = links.map((link) => (link.kind === "link" ? link.href : ""));
        const casePrefix = locale === "en" ? "/work/" : "/es/work/";
        const relevantCase: Record<string, string> = {
          "zentix-crm-handoff": "zentix",
          "minitiendai-storefront-flow": "minitiendai",
          "pizzago-provider-payments": "pizzago",
        };
        if (post.slug in relevantCase) {
          expect(hrefs).toContain(`${casePrefix}${relevantCase[post.slug]}`);
        }
      }

      expect(post.copy.en.title).not.toBe(post.copy.es.title);
    }
  });

  it("publishes exactly three new evidence notes with current dates and unique localized titles", () => {
    expect(writingPosts).toHaveLength(4);
    expect(writingPosts.map((post) => post.slug)).toEqual([
      "what-verified-means",
      "zentix-crm-handoff",
      "minitiendai-storefront-flow",
      "pizzago-provider-payments",
    ]);
    for (const locale of locales) {
      expect(new Set(writingPosts.map((post) => post.copy[locale].seoTitle)).size).toBe(4);
      for (const post of writingPosts.slice(1)) {
        expect(post.date).toBe("2026-12-22");
        const metadata = writingPostMetadata(locale, post);
        expect(metadata.openGraph).toMatchObject({ publishedTime: "2026-12-22T00:00:00-06:00" });
        const copy = post.copy[locale];
        const links = copy.sections.flatMap((section) => section.paragraphs).flatMap(parseWritingLinks);
        expect(links).toContainEqual({ kind: "link", label: locale === "en" ? "what verified means" : "qué significa verificado", href: `${locale === "es" ? "/es" : ""}/writing/what-verified-means` });
      }
    }
  });

  it("describes verification as scoped per case, not a universal assertion", () => {
    for (const locale of locales) {
      const copy = writingPosts[0].copy[locale];
      const text = copy.sections
        .flatMap((section) => [section.heading ?? "", ...section.paragraphs])
        .join(" ")
        .toLowerCase();
      expect(text).toContain(
        locale === "en" ? "not as a blanket claim" : "no como una afirmación general",
      );
      expect(text).toContain(
        locale === "en" ? "limitations" : "limitaciones",
      );
    }
  });

  it("ships localized writing social-card image routes with alt text", () => {
    // Next 16 serves file-convention images at build-hashed URLs, so the
    // contract lives in the route files: every hub and [slug] route exports a
    // localized static alt and renders the localized social card. The served
    // og:image / og:image:alt output is verified end-to-end in writing.spec.
    const routeFiles = [
      "app/(en)/writing/opengraph-image.tsx",
      "app/(en)/writing/twitter-image.tsx",
      "app/(en)/writing/[slug]/opengraph-image.tsx",
      "app/(en)/writing/[slug]/twitter-image.tsx",
      "app/(es)/es/writing/opengraph-image.tsx",
      "app/(es)/es/writing/twitter-image.tsx",
      "app/(es)/es/writing/[slug]/opengraph-image.tsx",
      "app/(es)/es/writing/[slug]/twitter-image.tsx",
    ];
    for (const file of routeFiles) {
      const source = readFileSync(join(process.cwd(), file), "utf8");
      expect(source, file).toContain("createWritingSocialCard(");
      expect(source, file).toMatch(/export const alt = "Jorge Gasca — (Writing|Escritos)/);
    }

    // No stale hand-written image URLs in metadata: convention routes supply
    // images at the hashed URLs Next generates.
    for (const locale of locales) {
      const hub = writingHubMetadata(locale);
      expect(hub.openGraph?.images).toBeUndefined();
      expect(hub.twitter?.images).toBeUndefined();
      const post = writingPostMetadata(locale, writingPosts[0]);
      expect(post.openGraph?.images).toBeUndefined();
    }

    expect(writingUiCopy.en.eyebrow).toBe("Writing");
    expect(writingUiCopy.es.eyebrow).toBe("Escritos");
  });

  it("emits BlogPosting schema with the shared Person node and omits unknown dates", () => {
    const post = writingPosts[0];
    for (const locale of locales) {
      const data = writingPostStructuredData(locale, post) as {
        "@graph": Array<Record<string, unknown>>;
      };
      const posting = data["@graph"].find((node) => node["@type"] === "BlogPosting") as {
        datePublished?: string;
        dateModified?: string;
        author: { "@id": string };
        url: string;
      };
      expect(posting.datePublished).toBe("2026-10-17T00:00:00-06:00");
      expect(posting.dateModified).toBeUndefined();
      expect(posting.author["@id"]).toBe(`${SITE_URL}/#jorge-gasca`);
      expect(posting.url).toContain(`/${locale === "es" ? "es/" : ""}writing/${post.slug}`);
    }

    for (const locale of locales) {
      const home = homeStructuredData(locale) as {
        "@graph": Array<Record<string, unknown>>;
      };
      const nodes = home["@graph"];
      expect(nodes.some((node) => node["@type"] === "SpeakableSpecification")).toBe(false);

      const faq = nodes.find((node) => node["@type"] === "FAQPage") as {
        mainEntity: Array<{ name: string }>;
      };
      expect(faq).toBeDefined();
      expect(faq.mainEntity.map((item) => item.name)).toEqual(
        homeCopy[locale].faq.items.map((item) => item.question),
      );
    }

    for (const study of caseStudies) {
      for (const locale of locales) {
        const data = caseStudyStructuredData(locale, study) as {
          "@graph": Array<Record<string, unknown>>;
        };
        const creativeWork = data["@graph"].find(
          (node) => node["@type"] === "CreativeWork",
        ) as Record<string, unknown>;
        expect(creativeWork.dateCreated).toBeUndefined();
        expect(creativeWork.dateModified).toBeUndefined();
      }
    }

    const enOpenGraph = caseStudyMetadata("en", caseStudies[0]).openGraph as Record<string, unknown> | undefined;
    const esOpenGraph = caseStudyMetadata("es", caseStudies[0]).openGraph as Record<string, unknown> | undefined;
    expect(enOpenGraph?.publishedTime).toBeUndefined();
    expect(esOpenGraph?.modifiedTime).toBeUndefined();
  });
});

describe("bilingual CV content contract", () => {
  it("publishes four distinct role variants in two locales without changing shared facts", () => {
    expect(cvVariants.map((variant) => variant.slug)).toEqual(cvVariantSlugs);
    expect(new Set(cvVariantSlugs).size).toBe(4);

    for (const variant of cvVariants) {
      expect(getCvSkillGroups(variant).map((group) => group.id).sort()).toEqual(
        cvSkillGroups.map((group) => group.id).sort(),
      );
      expect(getCvProjects(variant).map((project) => project.id).sort()).toEqual(
        cvProjects.map((project) => project.id).sort(),
      );
      expect(new Set(variant.skillOrder).size).toBe(cvSkillGroups.length);
      expect(new Set(variant.projectOrder).size).toBe(cvProjects.length);

      for (const locale of locales) {
        expect(variant.title[locale].length).toBeGreaterThan(12);
        expect(variant.summary[locale].length).toBeGreaterThan(100);
        expect(variant.seoTitle[locale].length).toBeLessThanOrEqual(60);
        expect(variant.seoDescription[locale].length).toBeGreaterThanOrEqual(100);
        expect(variant.seoDescription[locale].length).toBeLessThanOrEqual(180);
        expect(variant.fitRoles[locale].length).toBeGreaterThanOrEqual(7);
        expect(cvMetadata(locale, variant).keywords).toBeUndefined();
      }
    }

    for (const locale of locales) {
      expect(cvHubMetadata(locale).keywords).toBeUndefined();
      expect(new Set(cvVariants.map((variant) => variant.seoTitle[locale])).size).toBe(4);
      expect(new Set(cvVariants.map((variant) => variant.seoDescription[locale])).size).toBe(4);
    }
  });

  it("keeps the verified timeline and labels concurrent and grouped work explicitly", () => {
    expect(cvExperience.map((entry) => entry.id)).toEqual([
      "apollo",
      "minitiendai",
      "independent",
      "earlier",
    ]);
    expect(cvExperience[0]).toMatchObject({
      id: "apollo",
      period: { en: "May 2025 - Present", es: "Mayo 2025 - Actualidad" },
      organization: { en: "Apollo.io", es: "Apollo.io" },
    });
    expect(cvExperience[0].title.en).toContain("Product Specialist");
    expect(cvExperience[0].bullets.en.join(" ")).toContain("50+ B2B customer teams weekly");
    expect(cvExperience[1]).toMatchObject({
      id: "minitiendai",
      period: { en: "Mar 2024 - May 2025", es: "Marzo 2024 - Mayo 2025" },
    });
    expect(cvExperience[1].title.en).toBe("Product Development Manager");
    expect(cvExperience[2].context.en).toBe("Concurrent independent work");
    expect(cvExperience[3].context.en).toBe("Grouped earlier roles");
    expect(cvExperience[3].context.es).toBe("Roles anteriores agrupados");
    const employmentText = JSON.stringify(cvExperience).toLowerCase();
    expect(employmentText).not.toContain("no missing employers");
    expect(employmentText).not.toContain("dates inferred");
  });

  it("keeps the CV build and skills inventory selected, not claimed complete", () => {
    const hubText = JSON.stringify(cvUiCopy).toLowerCase();
    expect(hubText).not.toContain("complete");
    expect(cvUiCopy.en.allBuilds).toBe("Selected build inventory");
    expect(cvUiCopy.en.skills).toBe("Skills and systems");
    expect(cvUiCopy.es.allBuilds).toBe("Inventario seleccionado de proyectos");
    expect(cvUiCopy.es.skills).toBe("Habilidades y sistemas");
    // The build inventory intentionally omits PizzaGo (not part of this CV set);
    // labels must not claim completeness.
    expect(cvProjects.map((project) => project.id)).not.toContain("pizzago");
  });

  it("includes every requested project, skill system, credential, and language", () => {
    expect(cvProjects.map((project) => project.id)).toEqual([
      "zentix",
      "hablaya",
      "minitiendai",
      "ordenai",
      "zentix-office",
      "tonalli-ai",
      "gtmsnap",
      "hermes-agent-lab",
    ]);

    const skills = cvSkillGroups.flatMap((group) => group.items);
    for (const skill of [
      "Revenue Operations",
      "Customer Discovery",
      "Apollo.io",
      "HubSpot",
      "Salesforce",
      "GoHighLevel",
      "n8n",
      "Make",
      "Zapier",
      "REST APIs",
      "Webhooks",
      "MCP",
      "AI Agents",
      "Human-in-the-loop",
      "JavaScript/TypeScript",
      "Node.js",
      "React/Next.js",
      "Firebase",
      "Supabase",
      "Vercel",
      "Docker",
      "Cloudflare",
      "OpenAI",
      "Twilio",
      "WhatsApp Cloud API",
      "Cartesia",
      "Responsive UX",
      "Accessibility",
      "Behavioral QA",
      "Prototyping",
      "Documentation",
      "Release Verification",
    ]) {
      expect(skills, skill).toContain(skill);
    }

    expect(cvCredentials).toHaveLength(4);
    expect(cvLanguages.en).toEqual(["Spanish - Native", "English - C2", "Portuguese - A2"]);
    expect(cvLanguages.es).toEqual(["Español - Nativo", "Inglés - C2", "Portugués - A2"]);
  });

  it("keeps best-fit titles separate from employment history", () => {
    const employmentText = JSON.stringify(cvExperience).toLowerCase();
    const verifiedEmploymentTitles = new Set([
      "Product Development Manager",
    ]);
    const aspirationalTitles = cvVariants
      .flatMap((variant) => variant.fitRoles.en)
      .filter((title) => !verifiedEmploymentTitles.has(title));

    for (const title of aspirationalTitles) {
      expect(employmentText).not.toContain(title.toLowerCase());
    }

    const actualTitles = cvExperience.map((entry) => entry.title.en).join(" ");
    expect(actualTitles).toContain("Product Specialist");
    expect(actualTitles).toContain("Product Development Manager");
  });
});
