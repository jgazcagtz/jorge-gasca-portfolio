import { MetaLabel } from "@/components/design-primitives";
import {
  automationLabOverviewCopy,
  automationLabSystems,
} from "@/lib/automation-lab";
import type { Locale } from "@/lib/site";
import styles from "./automation-lab-overview.module.css";

/**
 * Server-rendered, JavaScript-free overview of the four automation systems.
 * It gives the section real initial HTML (purpose + honest limits per system)
 * while the interactive graph itself stays behind the lazy client boundary.
 */
export function AutomationLabOverview({ locale }: { locale: Locale }) {
  const copy = automationLabOverviewCopy[locale];

  return (
    <section
      id="automation-lab-overview"
      className={styles.overview}
      data-automation-lab-overview
      aria-label={copy.sectionLabel}
    >
      <div className={styles.overviewHeader}>
        <MetaLabel>{copy.overviewLabel}</MetaLabel>
        <p className={styles.overviewIntro}>{copy.intro}</p>
      </div>

      <ul className={styles.overviewGrid}>
        {automationLabSystems.map((system, index) => (
          <li
            key={system.id}
            className={styles.overviewCard}
            data-accent={system.accent}
            data-system={system.id}
          >
            <div className={styles.cardHead}>
              <span className={styles.overviewIndex} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className={styles.cardTitle}>{system.title[locale]}</h3>
            </div>
            <p className={styles.cardPurpose}>{system.purpose[locale]}</p>
            <p className={styles.cardLimit}>
              <strong>{copy.limitLabel}</strong> {system.limit[locale]}
            </p>
            <span className={styles.cardMeta} aria-hidden="true">
              {system.nodeIds.length} {copy.nodesLabel} · n8n
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
