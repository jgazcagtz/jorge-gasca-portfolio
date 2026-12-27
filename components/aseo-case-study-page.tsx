import Link from "next/link";
import { EvidenceCaption, EvidenceMedia } from "@/components/design-primitives";
import { AseoArchitectureStatic } from "@/components/aseo-architecture-static";
import { AseoInteractive } from "@/components/aseo-interactive";
import { AseoMetrics } from "@/components/aseo-metrics";
import {
  aseoBrowserDistribution, aseoCaveats, aseoCiRuns, aseoDeepDive,
  aseoEvidenceBuckets, aseoGlossary, aseoHero,
  aseoMetrics, aseoMilestones, aseoPositioning, aseoReference, aseoRole, aseoUi,
} from "@/lib/aseo";
import { getCaseStudy, getNextCaseStudy } from "@/lib/case-studies";
import { emailHref, localePath, type Locale } from "@/lib/site";
import styles from "./aseo-case-study.module.css";

export function AseoCaseStudyPage({ locale }: { locale: Locale }) {
  const study = getCaseStudy("aseo")!;
  const copy = study.copy[locale];
  const next = getNextCaseStudy("aseo");
  const ui = (key: keyof typeof aseoUi) => aseoUi[key][locale];
  const classes = {
    "verified-github": ui("verifiedGithub"),
    "architecture-design": ui("architectureDesign"),
    "aseo-reported": ui("aseoReported"),
    unmeasured: ui("unmeasured"),
  };
  return (
    <main id="main-content" className={styles.page}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>{ui("eyebrow")}</p>
        <h1>{copy.title}</h1>
        <p className={styles.lead}>{copy.summary}</p>
        <p>{copy.stageLabel} · {copy.sourceLabel} · {copy.role}</p>
        <ul className={styles.tags}>{aseoHero.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        <nav className={styles.actions} aria-label={ui("architecture")}>
          {aseoHero.ctas.map((cta) => <a key={cta.href} href={cta.href} target={cta.external ? "_blank" : undefined} rel={cta.external ? "noopener noreferrer" : undefined}>{cta.label[locale]}</a>)}
        </nav>
      </header>
      <figure className={styles.desktop}>
        <EvidenceMedia asset={study.media.desktop} locale={locale} role="hero" sizes="(max-width: 900px) 100vw, 1200px" priority />
        <EvidenceCaption asset={study.media.desktop} locale={locale} classification={ui("desktopCaption")} />
      </figure>
      <section id="architecture" aria-labelledby="architecture-title">
        <h2 id="architecture-title">{ui("architecture")}</h2>
        <AseoInteractive locale={locale}>
          <AseoArchitectureStatic locale={locale} />
        </AseoInteractive>
        <figure className={styles.mobile}>
          <EvidenceMedia asset={study.media.mobile} locale={locale} role="proof" sizes="390px" />
          <EvidenceCaption asset={study.media.mobile} locale={locale} classification={ui("mobileCaption")} />
        </figure>
      </section>
      <section aria-labelledby="milestones-title">
        <h2 id="milestones-title">{ui("milestones")}</h2>
        <ol className={styles.milestones}>{aseoMilestones.map((milestone) => <li key={milestone.id}><h3>{milestone.id} · {milestone.title[locale]}</h3><p>{milestone.body[locale]}</p></li>)}</ol>
      </section>
      <section id="verification" aria-labelledby="verification-title">
        <h2 id="verification-title">{ui("verification")}</h2>
        <dl className={styles.metrics}>{aseoMetrics.map((metric) => <div key={metric.id}><dt>{metric.label[locale]}</dt><dd className={styles.value}>{metric.value}</dd><dd>{ui("evidenceClass")}: {classes[metric.evidenceClass]}</dd></div>)}</dl>
        <h3>{ui("browserTitle")}</h3>
        <svg className={styles.chart} viewBox="0 0 640 180" role="img" aria-label={ui("browserChartAlt")}>
          {aseoBrowserDistribution.map((browser, index) => <g key={browser.browser} transform={`translate(0 ${index * 58})`}><text x="0" y="26">{browser.browser}</text><rect x="170" y="8" width={browser.count * 2.4} height="28" rx="3" /><text x={180 + browser.count * 2.4} y="28">{browser.count}</text></g>)}
        </svg>
        <ul>{aseoCaveats.slice(0, 4).map((caveat) => <li key={caveat.en}>{caveat[locale]}</li>)}</ul>
        <AseoMetrics locale={locale} />
        <details><summary>{ui("ciTitle")}</summary>
        <div className={styles.tableWrap}>
          <table><caption>{ui("ciTitle")}</caption><thead><tr>{(["ciRun", "event", "commit", "conclusion", "passed", "duration", "job"] as const).map((key) => <th key={key} scope="col">{ui(key)}</th>)}</tr></thead><tbody>{aseoCiRuns.map((run) => <tr key={run.number}><th scope="row"><a href={run.url} target="_blank" rel="noopener noreferrer">#{run.number}</a></th><td>{run.event}</td><td><code>{run.commit}</code></td><td>{run.conclusion}</td><td>{run.passed}/167</td><td>{run.duration}</td><td><a href={run.jobUrl} target="_blank" rel="noopener noreferrer">{run.jobId}</a></td></tr>)}</tbody></table>
        </div>
        </details>
      </section>
      <section id="evidence" aria-labelledby="evidence-title">
        <h2 id="evidence-title">{ui("evidence")}</h2>
        <div className={styles.buckets}>{aseoEvidenceBuckets.map((bucket) => <article key={bucket.id}><h3>{bucket.title[locale]}</h3><ul>{bucket.items.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul></article>)}</div>
      </section>
      <section id="engineering" aria-labelledby="engineering-title">
        <h2 id="engineering-title">{ui("engineering")}</h2>
        {aseoDeepDive.map((section) => <details key={section.id}><summary>{section.title[locale]}</summary><p>{section.body[locale]}</p></details>)}
        <h3 id="glossary">{ui("glossary")}</h3>
        <dl className={styles.glossary}>{aseoGlossary.map((entry) => <div key={entry.term}><dt>{entry.term}</dt><dd>{entry.definition[locale]}</dd></div>)}</dl>
        <p><a href={aseoReference.url} target="_blank" rel="noopener noreferrer">{aseoReference.label[locale]}</a> · {aseoReference.note[locale]}</p>
      </section>
      <section id="role" aria-labelledby="role-title"><h2 id="role-title">{ui("role")}</h2><p className={styles.lead}>{aseoRole[locale]}</p><ul className={styles.tags}>{aseoPositioning.map((label) => <li key={label.en}>{label[locale]}</li>)}</ul></section>
      <section aria-labelledby="limitations-title"><h2 id="limitations-title">{ui("limitations")}</h2><ul>{copy.limitations.map((item) => <li key={item}>{item}</li>)}</ul></section>
      <section aria-labelledby="technology-title"><h2 id="technology-title">{ui("technology")}</h2><ul className={styles.tags}>{study.stack.map((item) => <li key={item}>{item}</li>)}</ul></section>
      <section aria-labelledby="related-title"><h2 id="related-title">{ui("related")}</h2><div className={styles.actions}><Link href={localePath(locale, "/cv/ai-automation")}>{ui("cv")}</Link>{(["tonalli-ai", "ixeli"] as const).map((slug) => <Link key={slug} href={localePath(locale, `/work/${slug}`)}>{getCaseStudy(slug)!.copy[locale].title}</Link>)}</div></section>
      <p><Link href={localePath(locale, "/writing/what-verified-means")}>{ui("writing")}</Link></p>
      <nav className={styles.next} aria-label={ui("nextCase")}><p>{ui("nextCase")}</p><Link className={styles.nextCase} href={localePath(locale, `/work/${next.slug}`)}>{next.copy[locale].title}</Link></nav>
      <section className={styles.contact} aria-labelledby="contact-title"><h2 id="contact-title">{ui("contactTitle")}</h2><p>{ui("contactBody")}</p><a href={emailHref(locale, "project")}>{ui("contact")}</a></section>
    </main>
  );
}
