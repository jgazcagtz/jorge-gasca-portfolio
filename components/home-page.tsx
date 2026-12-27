import type { CSSProperties } from "react";
import { Fragment } from "react";
import Image from "next/image";
import { HomeStructuredData } from "@/app/_seo/structured-data";
import {
  ActionLink,
  EvidenceMedia,
  MetaLabel,
} from "@/components/design-primitives";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { AutomationLabOverview } from "@/components/automation-lab-overview";
import { LazyAutomationLab } from "@/components/lazy-automation-lab";
import { RevealController } from "@/components/reveal-controller";
import {
  ExperienceMeter,
} from "@/components/scroll-fx/experience-meter";
import { FinaleZoom } from "@/components/scroll-fx/finale-zoom";
import { ApproachScenes } from "@/components/scroll-fx/approach-scenes";
import { ScrollFxController } from "@/components/scroll-fx/scroll-fx-controller";
import {
  SectionHeadingFx,
  WordSpans,
} from "@/components/scroll-fx/section-heading-fx";
import fx from "@/components/scroll-fx/scroll-fx.module.css";
import {
  homeWorkGroups,
  visibleCardMetrics,
  type CaseStudy,
} from "@/lib/case-studies";
import { homeCopy } from "@/lib/home";
import { visibleTestimonials } from "@/lib/testimonials";
import {
  CONTACT,
  emailHref,
  localePath,
  MARBLISM_PARTNER_URL,
  whatsappHref,
  type Locale,
} from "@/lib/site";
import styles from "./home-page.module.css";

type CardStyle = CSSProperties & {
  "--case-accent": string;
  "--reveal-delay": string;
};

const accentColors: Record<CaseStudy["accent"], string> = {
  violet: "var(--accent-violet)",
  coral: "var(--accent-coral)",
  lime: "var(--accent-lime)",
  orange: "var(--accent-orange)",
  blue: "var(--accent-blue)",
  cyan: "var(--accent-cyan)",
};

const fieldLabels = {
  en: {
    top: "HUMAN / SYSTEMS",
    location: "MX / REMOTE",
    availability: "Availability",
    result: "Result",
    metrics: "Key metrics",
    role: "Jorge’s role",
    partnerAria: "Jorge Gasca’s Marblism partner disclosure",
    partnerProof: "Supporting partner",
    roleIndex: "01 / HIRING",
    projectIndex: "02 / PROJECTS",
    words: { work: "PROOF", automation: "SYSTEM", approach: "METHOD", experience: "TIMELINE" },
    trace: ["DISCOVER", "DESIGN", "AUTOMATE", "VERIFY"],
    trackLabel: "SIGNATURE WORLDS",
  },
  es: {
    top: "HUMANO / SISTEMAS",
    location: "MX / REMOTO",
    availability: "Disponibilidad",
    result: "Resultado",
    metrics: "Métricas clave",
    role: "Rol de Jorge",
    partnerAria: "Declaración del enlace de partner de Marblism de Jorge Gasca",
    partnerProof: "Partner de apoyo",
    roleIndex: "01 / OPORTUNIDADES",
    projectIndex: "02 / PROYECTOS",
    words: { work: "EVIDENCIA", automation: "SISTEMA", approach: "MÉTODO", experience: "TRAYECTORIA" },
    trace: ["DESCUBRIR", "DISEÑAR", "AUTOMATIZAR", "VERIFICAR"],
    trackLabel: "MUNDOS DISTINTIVOS",
  },
} as const;

function GiantWord({ text, align }: { text: string; align?: "left" }) {
  return (
    <div className={fx.giantWordLayer} aria-hidden="true">
      <span className={fx.giantWord} data-align={align}>
        {text}
      </span>
    </div>
  );
}

const cardContext: Record<Locale, Partial<Record<CaseStudy["slug"], string>>> = {
  en: {
    aseo: "Four defined agent roles with public regression evidence: 167/167 E2E tests passed before and after merge; source is private.",
    zentix: "The screenshot shows a sample conversation and its channels, not private CRM actions. I kept those behind sign-in.",
    ordenai: "A restaurant needs one queue even when orders arrive through different channels. The walkthrough follows a sample order, not a live service shift.",
  },
  es: {
    aseo: "Cuatro roles de agentes definidos con evidencia pública: 167/167 pruebas E2E aprobadas antes y después de integrar; código privado.",
    zentix: "La captura muestra una conversación de ejemplo y sus canales. Dejé las acciones privadas del CRM detrás del inicio de sesión.",
    ordenai: "Aunque los pedidos lleguen por distintos canales, cocina necesita una sola fila. El recorrido sigue un pedido de ejemplo, no un turno real.",
  },
};

function ProductCard({
  study,
  locale,
  variant,
  index,
}: {
  study: CaseStudy;
  locale: Locale;
  variant: "lead" | "standard" | "compact" | "wide";
  /** Visible position in the work section's reading order (1-based). */
  index: number;
}) {
  const copy = study.copy[locale];
  const cardStyle: CardStyle = {
    "--case-accent": accentColors[study.accent],
    "--reveal-delay": `${Math.min(index - 1, 3) * 45}ms`,
  };
  const labels = fieldLabels[locale];
  const metrics = visibleCardMetrics(study);
  const imageSizes =
    variant === "lead"
      ? "(max-width: 900px) 100vw, 64vw"
      : variant === "wide"
        ? "(max-width: 900px) 100vw, 46vw"
        : "(max-width: 800px) 100vw, 45vw";

  return (
    <article
      className={styles.productCard}
      data-variant={variant}
      data-product={study.slug}
      data-reveal
      style={cardStyle}
    >
      <div
        className={styles.productMedia}
        data-classification={study.media.desktop.classification}
      >
        <EvidenceMedia
          asset={study.media.desktop}
          locale={locale}
          role="card"
          sizes={imageSizes}
          className={styles.productMediaVisual}
          transitionName={`case-${study.slug}`}
        />
        <span className={styles.cardIndex} aria-hidden="true">
          {String(index).padStart(2, "0")}
        </span>
        <span className={styles.cardStage}>{copy.stageLabel}</span>
      </div>

      <div className={`${styles.productBody} ${fx.cardBodyFx}`}>
        <h3>
          <TrackedLink
            className={styles.productCardLink}
            href={localePath(locale, `/work/${study.slug}`)}
            transitionTypes={["case-forward"]}
            eventName="case_study_open"
            eventData={{ slug: study.slug, locale, source: "home_card" }}
          >
            {copy.title} <span aria-hidden="true">↗</span>
          </TrackedLink>
        </h3>
        <div className={styles.cardResult}>
          <span>{labels.result}</span>
          <p>{copy.cardResult}</p>
        </div>
        <p className={styles.productSummary}>{cardContext[locale][study.slug] ?? copy.challenge}</p>
        {metrics.length > 0 ? (
          <ul className={styles.cardMetrics} aria-label={labels.metrics}>
            {metrics.map((metric) => (
              <li key={metric.label[locale]}>
                <strong>{metric.value[locale]}</strong>
                <span>{metric.label[locale]}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <div className={styles.cardRole}>
          <span>{labels.role}</span>
          <strong>{copy.role}</strong>
        </div>
      </div>
    </article>
  );
}

export function HomePage({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale];
  const labels = fieldLabels[locale];
  const quotes = visibleTestimonials();
  // Three project sets: the pinned signature track, web-development work,
  // and the remaining products and experiments. Unlisted studies never
  // reach this section.
  const { signature, web, more: moreWork } = homeWorkGroups();
  // Visible numbering follows the reading order across the three sets, so
  // the cards read 01…N even when a study is withdrawn from the section.
  const readingOrder = [...signature, ...web, ...moreWork];
  const visibleIndexOf = new Map(
    readingOrder.map((study, position) => [study.slug, position + 1]),
  );
  const pad = (value: number) => String(value).padStart(2, "0");
  const rangeLabel = (list: CaseStudy[]) =>
    list.length > 0
      ? `${pad(visibleIndexOf.get(list[0].slug) ?? 1)}—${pad(
          visibleIndexOf.get(list[list.length - 1].slug) ?? 1,
        )}`
      : "";

  return (
    <main id="main-content">
      <HomeStructuredData locale={locale} />
      <RevealController />
      <ScrollFxController />

      <section
        className={`${styles.hero} ${fx.heroFx}`}
        aria-labelledby="hero-title"
        data-hero-animated
        data-fx="hero"
      >
        <div className={fx.heroWatermarkLayer} aria-hidden="true">
          <span className={fx.heroWatermark}>JG</span>
        </div>

        <div className={`${styles.heroCopy} ${fx.heroLayerCopy}`}>
          <div className={styles.heroIdentity}>
            <p className={styles.eyebrow}>{copy.hero.eyebrow}</p>
            <p className={styles.name}>Jorge Gasca</p>
            <p className={styles.heroRole}>{copy.hero.role}</p>
          </div>
          <h1 id="hero-title" aria-label={copy.hero.headline}>
            <WordSpans text={copy.hero.headline} />
          </h1>
          <p className={styles.heroSummary}>{copy.hero.summary}</p>
          <div className={styles.heroActions}>
            <ActionLink href="#work" variant="primary">{copy.hero.primaryCta}</ActionLink>
            <ActionLink href={localePath(locale, "/cv")} variant="secondary">{copy.hero.secondaryCta}</ActionLink>
          </div>
          <div className={styles.heroFacts} aria-label={labels.availability}>
            <span>{copy.hero.availability}</span>
            <span>{copy.hero.languages}</span>
          </div>
        </div>

        <div className={fx.heroLayerPortrait}>
          <figure className={styles.heroPortraitCard}>
            <Image
              src="/media/jorge-gasca-portrait.webp"
              alt={
                locale === "en"
                  ? "Black-and-white portrait of Jorge Gasca smiling with his arms crossed"
                  : "Retrato en blanco y negro de Jorge Gasca sonriendo con los brazos cruzados"
              }
              width={1254}
              height={1254}
              sizes="(max-width: 560px) 132px, (max-width: 900px) 34vw, clamp(320px, 24.4vw, 390px)"
              preload
            />
            <div className={styles.portraitTop}>
              <span>{labels.top}</span>
              <span>{labels.location}</span>
            </div>
            <figcaption>
              <MetaLabel>
                {copy.hero.proofLabel.replace(
                  "{count}",
                  String(readingOrder.length),
                )}
              </MetaLabel>
            </figcaption>
          </figure>
        </div>

        <div className={fx.heroLayerTrace}>
          <div className={styles.heroSystemTrace} aria-hidden="true">
            {labels.trace.map((word, index) => (
              <Fragment key={word}>
                {index > 0 ? <i /> : null}
                <span>{word}</span>
              </Fragment>
            ))}
          </div>
        </div>

        <span className={fx.heroCue} aria-hidden="true">
          {locale === "en" ? "Scroll" : "Desliza"}
        </span>
      </section>

      <section
        className={`${styles.workSection} ${fx.sectionFx}`}
        aria-labelledby="work-title"
        data-fx="work"
      >
        <GiantWord text={labels.words.work} />
        {/* #work starts at the heading rather than the section's top padding,
            so the deep link lands on content instead of whitespace. */}
        <div id="work">
          <SectionHeadingFx
            eyebrow={copy.work.eyebrow}
            title={copy.work.title}
            body={copy.work.intro}
            id="work-title"
          />

          <div className={styles.collectionHeader}>
            <MetaLabel>{copy.work.featured}</MetaLabel>
            <span aria-hidden="true">{rangeLabel(signature)}</span>
          </div>
          <div className={fx.workStage} data-fx="track">
            <div className={fx.workViewport} data-track-label={labels.trackLabel}>
              <div className={`${styles.signatureGrid} ${fx.signatureTrack}`}>
                {signature.map((study, index) => (
                  <ProductCard
                    key={study.slug}
                    study={study}
                    locale={locale}
                    variant={index === 0 ? "lead" : "standard"}
                    index={visibleIndexOf.get(study.slug) ?? index + 1}
                  />
                ))}
              </div>
            </div>
          </div>

          {web.length > 0 ? (
            <>
              <div className={styles.collectionHeader}>
                <MetaLabel>{copy.work.web}</MetaLabel>
                <span aria-hidden="true">{rangeLabel(web)}</span>
              </div>
              <div className={`${styles.webGrid} ${fx.moreGridFx}`}>
                {web.map((study) => (
                  <ProductCard
                    key={study.slug}
                    study={study}
                    locale={locale}
                    variant="wide"
                    index={visibleIndexOf.get(study.slug) ?? 1}
                  />
                ))}
              </div>
            </>
          ) : null}

          <div className={styles.collectionHeader}>
            <MetaLabel>{copy.work.labs}</MetaLabel>
            <span aria-hidden="true">{rangeLabel(moreWork)}</span>
          </div>
          <div className={`${styles.moreGrid} ${fx.moreGridFx}`}>
            {moreWork.map((study) => (
              <ProductCard
                key={study.slug}
                study={study}
                locale={locale}
                variant="compact"
                index={visibleIndexOf.get(study.slug) ?? 1}
              />
            ))}
          </div>
        </div>
      </section>

      {quotes.length > 0 ? (
        <section
          className={`${styles.testimonialsSection} ${fx.sectionFx}`}
          id="testimonials"
          aria-labelledby="testimonials-title"
          data-reveal
        >
          <SectionHeadingFx
            eyebrow={copy.testimonials.eyebrow}
            title={copy.testimonials.title}
            id="testimonials-title"
          />
          <div className={styles.testimonialsGrid}>
            {quotes.map((quote, index) => (
              <figure
                key={`${quote.name}-${index}`}
                className={styles.testimonialCard}
                data-reveal
                style={{ "--reveal-delay": `${index * 45}ms` } as CSSProperties}
              >
                <blockquote>
                  <p>{quote.quote[locale]}</p>
                </blockquote>
                <figcaption>
                  <strong>{quote.name}</strong>
                  <span>{quote.role[locale]} · {quote.company}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section
        className={`${styles.automationSection} ${fx.automationSectionFx} ${fx.sectionFx}`}
        id="automation-lab"
        aria-labelledby="automation-title"
        data-fx="automation"
      >
        <GiantWord text={labels.words.automation} align="left" />
        <SectionHeadingFx
          eyebrow={copy.automationLab.eyebrow}
          title={copy.automationLab.title}
          body={copy.automationLab.intro}
          id="automation-title"
        />
        <AutomationLabOverview locale={locale} />
        <LazyAutomationLab locale={locale} />
        <p>
          <a href="https://geosgtm.vercel.app/" rel="external">{locale === "en" ? "Explore The GTM Engine" : "Explora The GTM Engine"}</a>
          {locale === "en"
            ? " — an interactive proposal for how a B2B startup in Latin America could use sales signals and decide which follow-ups need human approval."
            : ": una propuesta interactiva que muestra cómo una startup B2B en América Latina podría usar señales de venta y decidir qué acciones de seguimiento requieren aprobación humana."}
        </p>
      </section>

      <section
        className={`${styles.approachSection} ${fx.sectionFx}`}
        id="approach"
        aria-labelledby="approach-title"
        data-reveal
        data-fx="scenes"
      >
        <GiantWord text={labels.words.approach} />
        <SectionHeadingFx
          eyebrow={copy.approach.eyebrow}
          title={copy.approach.title}
          body={copy.approach.intro}
          id="approach-title"
        />
        <ol className={styles.approachTrace} data-fx-steps>
          {copy.approach.steps.map((step, index) => (
            <li
              key={step.title}
              data-phase={String(index + 1).padStart(2, "0")}
              data-reveal
              style={{ "--reveal-delay": `${index * 45}ms` } as CSSProperties}
            >
              <div className={styles.traceNode} aria-hidden="true"><span /></div>
              <div className={styles.approachCopy}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
              {/* Capabilities are declared per step in content, not paired
                  by array position with an unrelated skills list. */}
              <ul aria-label={step.capabilities.title}>
                {step.capabilities.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </li>
          ))}
        </ol>
        <ApproachScenes locale={locale} />
      </section>

      <section
        className={`${styles.experienceSection} ${fx.sectionFx}`}
        id="experience"
        aria-labelledby="experience-title"
        data-reveal
        data-fx="experience"
      >
        <GiantWord text={labels.words.experience} align="left" />
        <SectionHeadingFx
          eyebrow={copy.experience.eyebrow}
          title={copy.experience.title}
          body={copy.experience.intro}
          id="experience-title"
        />
        <div className={styles.timeline}>
          {copy.experience.items.map((item, index) => (
            <article key={item.title} data-reveal style={{ "--reveal-delay": `${index * 45}ms` } as CSSProperties}>
              <span>{item.period}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
        <ExperienceMeter locale={locale} />
        <div className={styles.experienceCta}>
          <ActionLink href={localePath(locale, "/cv")} variant="secondary">
            {copy.experience.cta}
          </ActionLink>
        </div>
      </section>

      <aside
        className={`${styles.partnerBand} ${fx.partnerBandFx}`}
        aria-label={labels.partnerAria}
        data-reveal
      >
        <div className={styles.partnerMark}>
          <Image src="/media/marblism-wordmark.png" alt="Marblism" width={1484} height={432} sizes="150px" />
          <MetaLabel>{labels.partnerProof}</MetaLabel>
        </div>
        <div>
          <h2>{copy.partner.label}</h2>
          <p>{copy.partner.body}</p>
        </div>
        <a href={MARBLISM_PARTNER_URL} target="_blank" rel="sponsored noreferrer">
          {copy.partner.cta}<span aria-hidden="true">↗</span>
        </a>
      </aside>

      <section
        className={`${styles.faqSection} ${fx.sectionFx}`}
        id="faq"
        aria-labelledby="faq-title"
        data-reveal
      >
        <SectionHeadingFx
          eyebrow={copy.faq.eyebrow}
          title={copy.faq.title}
          body={copy.faq.intro}
          id="faq-title"
        />
        <div className={styles.faqList}>
          {copy.faq.items.map((item, index) => (
            <details
              key={item.question}
              className={styles.faqItem}
              data-reveal
              style={{ "--reveal-delay": `${index * 45}ms` } as CSSProperties}
              open={index === 0}
            >
              <summary>
                <span className={styles.faqIndex} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{item.question}</h3>
                <span className={styles.faqToggle} aria-hidden="true" />
              </summary>
              <p>{item.parts ? item.parts.map((part, i) => typeof part === "string" ? part : <a key={i} href={part.href}>{part.label}</a>) : item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <FinaleZoom locale={locale} />

      <section
        className={`${styles.contactSection} ${fx.contactSectionFx}`}
        id="contact"
        aria-labelledby="contact-title"
        data-reveal
        data-fx="contact"
      >
        <SectionHeadingFx
          eyebrow={copy.contact.eyebrow}
          title={copy.contact.title}
          body={copy.contact.intro}
          id="contact-title"
          tone="inverse"
        />
        <div className={styles.contactGrid}>
          <article>
            <p>{labels.roleIndex}</p>
            <h3>{copy.contact.rolesTitle}</h3>
            <p>{copy.contact.rolesBody}</p>
            <div>
              <ActionLink href={emailHref(locale, "role")} variant="inverse">{copy.contact.email}</ActionLink>
              <ActionLink href={CONTACT.linkedIn} variant="secondary" tone="inverse" external>{copy.contact.linkedIn}</ActionLink>
            </div>
          </article>
          <article>
            <p>{labels.projectIndex}</p>
            <h3>{copy.contact.projectsTitle}</h3>
            <p>{copy.contact.projectsBody}</p>
            <div>
              <ActionLink href={emailHref(locale, "project")} variant="inverse">{copy.contact.email}</ActionLink>
              <ActionLink href={whatsappHref(locale)} variant="secondary" tone="inverse" external>{copy.contact.whatsapp}</ActionLink>
            </div>
          </article>
        </div>
        <a className={styles.phoneLink} href={CONTACT.phoneHref}>
          {copy.contact.phone} · {CONTACT.phoneDisplay}<span aria-hidden="true">↗</span>
        </a>
      </section>
    </main>
  );
}
