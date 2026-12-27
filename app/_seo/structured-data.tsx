import {
  listedCaseStudies,
  type CaseStudy,
} from "@/lib/case-studies";
import {
  cvHubPath,
  cvUiCopy,
  cvVariantPath,
  cvVariants,
  getCvProjects,
  getCvSkillGroups,
  type CvVariant,
} from "@/lib/cv";
import { homeCopy } from "@/lib/home";
import { HOME_TITLES } from "@/lib/seo";
import {
  writingHubPath,
  writingPosts,
  writingUiCopy,
  writingPostPath,
  type WritingPost,
} from "@/lib/writing";
import {
  absoluteUrl,
  CONTACT,
  localePath,
  SITE_URL,
  type Locale,
} from "@/lib/site";

const PERSON_ID = `${SITE_URL}/#jorge-gasca`;
const WEBSITE_ID = `${SITE_URL}/#website`;

function personNode(locale: Locale) {
  return {
    "@id": PERSON_ID,
    "@type": "Person",
    name: "Jorge Manuel Gasca Gutiérrez",
    alternateName: "Jorge Gasca",
    url: SITE_URL,
    image: absoluteUrl("/media/jorge-gasca-portrait.webp"),
    description: homeCopy[locale].hero.summary,
    email: CONTACT.email,
    telephone: CONTACT.phoneDisplay,
    jobTitle: "Product Specialist",
    worksFor: {
      "@type": "Organization",
      name: "Apollo.io",
      url: "https://www.apollo.io/",
    },
    affiliation: {
      "@type": "Organization",
      name: "Marblism",
      url: "https://marblism.com",
    },
    hasOccupation: [
      { "@type": "Occupation", name: "Product Specialist" },
      { "@type": "Occupation", name: "Sales Automation Specialist" },
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: locale === "en" ? "Mexico City" : "Ciudad de México",
      addressCountry: "MX",
    },
    sameAs: [CONTACT.linkedIn, CONTACT.github],
    knowsLanguage: ["Spanish", "English", "Portuguese"],
    knowsAbout: [
      "Sales automation",
      "SaaS onboarding",
      "Customer adoption",
      "CRM workflows",
      "Product UX",
      "Product quality assurance",
      "AI workflow design",
      "Web and API delivery",
      "GTM systems",
      "Revenue operations",
      "Sales operations",
      "Marketing operations",
      "Customer enablement",
      "Conversational AI",
      "Product delivery",
      "Sales and CRM automation",
      "AI workflows",
      "Responsive QA",
      "Web/API delivery",
      "Multi-agent systems",
      "AI orchestration",
      "Agentic workflows",
      "Context engineering",
      "Developer tooling",
      "Automated QA",
      "Applied AI engineering",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "professional and project inquiries",
      telephone: CONTACT.phoneDisplay,
      email: CONTACT.email,
      availableLanguage: ["English", "Spanish"],
      areaServed: "Worldwide",
    },
  };
}

export function homeStructuredData(locale: Locale) {
  const pageUrl = absoluteUrl(localePath(locale));
  const profileId = `${pageUrl}#profile`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@id": profileId,
        "@type": "ProfilePage",
        url: pageUrl,
        name: HOME_TITLES[locale],
        description: homeCopy[locale].hero.summary,
        inLanguage: locale,
        mainEntity: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        // Only the studies the home page actually lists are parts of it;
        // unlisted case pages remain reachable on their own.
        hasPart: listedCaseStudies.map((study) => ({
          "@id": `${absoluteUrl(localePath(locale, `/work/${study.slug}`))}#case-study`,
        })),
      },
      personNode(locale),
      {
        "@id": WEBSITE_ID,
        "@type": "WebSite",
        name: "Jorge Gasca",
        url: SITE_URL,
        inLanguage: ["en", "es"],
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        url: pageUrl,
        inLanguage: locale,
        mainEntity: homeCopy[locale].faq.items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export function caseStudyStructuredData(
  locale: Locale,
  study: CaseStudy,
) {
  const copy = study.copy[locale];
  const pageUrl = absoluteUrl(localePath(locale, `/work/${study.slug}`));
  const homeUrl = absoluteUrl(localePath(locale));
  const productName = copy.title.split(" — ")[0];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@id": `${pageUrl}#case-study`,
        "@type": "CreativeWork",
        url: pageUrl,
        name: copy.title,
        description: copy.summary,
        abstract: copy.summary,
        creditText: copy.ownership,
        inLanguage: locale,
        image: absoluteUrl(study.media.desktop.src),
        author: { "@id": PERSON_ID },
        creator: { "@id": PERSON_ID },
        copyrightHolder: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        mainEntityOfPage: pageUrl,
        about: {
          "@type": "SoftwareApplication",
          name: productName,
          // Private internal tools have no public URL; omit rather than invent.
          ...(study.liveUrl ? { url: study.liveUrl } : {}),
        },
      },
      {
        "@id": `${pageUrl}#breadcrumb`,
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: locale === "en" ? "Jorge Gasca portfolio" : "Portafolio de Jorge Gasca",
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: copy.title,
            item: pageUrl,
          },
        ],
      },
      personNode(locale),
      {
        "@id": WEBSITE_ID,
        "@type": "WebSite",
        name: "Jorge Gasca",
        url: SITE_URL,
        inLanguage: ["en", "es"],
        author: { "@id": PERSON_ID },
      },
    ],
  };
}

export function cvHubStructuredData(locale: Locale) {
  const pageUrl = absoluteUrl(cvHubPath(locale));
  const copy = cvUiCopy[locale];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@id": `${pageUrl}#cv-collection`,
        "@type": "CollectionPage",
        url: pageUrl,
        name: locale === "en" ? "Jorge Gasca CV collection" : "Colección de CV de Jorge Gasca",
        description: copy.hubSummary,
        inLanguage: locale,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: cvVariants.map((variant, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: variant.title[locale],
            url: absoluteUrl(cvVariantPath(locale, variant.slug)),
          })),
        },
        about: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      personNode(locale),
      {
        "@id": WEBSITE_ID,
        "@type": "WebSite",
        name: "Jorge Gasca",
        url: SITE_URL,
        inLanguage: ["en", "es"],
        author: { "@id": PERSON_ID },
      },
    ],
  };
}

export function cvStructuredData(locale: Locale, variant: CvVariant) {
  const pageUrl = absoluteUrl(cvVariantPath(locale, variant.slug));
  const hubUrl = absoluteUrl(cvHubPath(locale));
  const skillNames = getCvSkillGroups(variant).flatMap((group) => group.items);
  const projectNames = getCvProjects(variant).map((project) => project.name);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@id": `${pageUrl}#profile`,
        "@type": "ProfilePage",
        url: pageUrl,
        name: variant.seoTitle[locale],
        description: variant.seoDescription[locale],
        inLanguage: locale,
        mainEntity: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        about: [
          ...skillNames.map((name) => ({ "@type": "DefinedTerm", name })),
          ...projectNames.map((name) => ({ "@type": "SoftwareApplication", name })),
        ],
      },
      {
        "@id": `${pageUrl}#breadcrumb`,
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: locale === "en" ? "Jorge Gasca portfolio" : "Portafolio de Jorge Gasca",
            item: absoluteUrl(localePath(locale)),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "CV",
            item: hubUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: variant.title[locale],
            item: pageUrl,
          },
        ],
      },
      personNode(locale),
      {
        "@id": WEBSITE_ID,
        "@type": "WebSite",
        name: "Jorge Gasca",
        url: SITE_URL,
        inLanguage: ["en", "es"],
        author: { "@id": PERSON_ID },
      },
    ],
  };
}

export function WritingHubStructuredData({ locale }: { locale: Locale }) {
  const url = absoluteUrl(writingHubPath(locale));
  const blog = {
    "@id": `${url}#writing-collection`, "@type": "Blog", url,
    name: writingUiCopy[locale].title, description: writingUiCopy[locale].intro,
    inLanguage: locale, author: { "@id": PERSON_ID },
    blogPost: writingPosts.map(post => ({
      "@id": `${absoluteUrl(writingPostPath(locale, post.slug))}#blog-posting`,
    })),
  };
  return <StructuredData data={{ "@context": "https://schema.org", "@graph": [blog, personNode(locale)] }} />;
}

export function writingPostStructuredData(
  locale: Locale,
  post: WritingPost,
) {
  const copy = post.copy[locale];
  const pageUrl = absoluteUrl(writingPostPath(locale, post.slug));
  const hubUrl = absoluteUrl(writingHubPath(locale));
  // Dates only when known per post; never a global stamp or a fabricated value.
  const publishedIso = post.date
    ? `${post.date}T00:00:00-06:00`
    : undefined;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@id": `${pageUrl}#blog-posting`,
        "@type": "BlogPosting",
        url: pageUrl,
        name: copy.title,
        headline: copy.seoTitle,
        description: copy.dek,
        alternativeHeadline: copy.dek,
        inLanguage: locale,
        ...(publishedIso
          ? { datePublished: publishedIso }
          : {}),
        author: { "@id": PERSON_ID },
        creator: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        copyrightHolder: { "@id": PERSON_ID },
        isPartOf: {
          "@id": `${hubUrl}#writing-collection`,
          "@type": "Blog",
          url: hubUrl,
          name: writingUiCopy[locale].title,
          inLanguage: locale,
          author: { "@id": PERSON_ID },
        },
        mainEntityOfPage: pageUrl,
      },
      {
        "@id": `${pageUrl}#breadcrumb`,
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: locale === "en" ? "Jorge Gasca portfolio" : "Portafolio de Jorge Gasca",
            item: absoluteUrl(localePath(locale)),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: locale === "en" ? "Writing" : "Escritos",
            item: hubUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: copy.title,
            item: pageUrl,
          },
        ],
      },
      personNode(locale),
      {
        "@id": WEBSITE_ID,
        "@type": "WebSite",
        name: "Jorge Gasca",
        url: SITE_URL,
        inLanguage: ["en", "es"],
        author: { "@id": PERSON_ID },
      },
    ],
  };
}

export function serializeStructuredData(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function StructuredData({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeStructuredData(data) }}
    />
  );
}

export function HomeStructuredData({ locale }: { locale: Locale }) {
  return <StructuredData data={homeStructuredData(locale)} />;
}

export function CvHubStructuredData({ locale }: { locale: Locale }) {
  return <StructuredData data={cvHubStructuredData(locale)} />;
}

export function CvStructuredData({
  locale,
  variant,
}: {
  locale: Locale;
  variant: CvVariant;
}) {
  return <StructuredData data={cvStructuredData(locale, variant)} />;
}

export function WritingPostStructuredData({
  locale,
  post,
}: {
  locale: Locale;
  post: WritingPost;
}) {
  return <StructuredData data={writingPostStructuredData(locale, post)} />;
}
