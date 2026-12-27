"use client";

import { useState } from "react";
import { aseoBrowserDistribution, aseoCiRuns, aseoUi } from "@/lib/aseo";
import type { Locale } from "@/lib/site";
import styles from "./aseo-metrics.module.css";

export function AseoMetrics({ locale }: { locale: Locale }) {
  const [selected, setSelected] = useState<number>(aseoCiRuns[0].number);
  const ui = (key: keyof typeof aseoUi) => aseoUi[key][locale];
  return (
    <div className={styles.root}>
      <h3>{ui("ciTitle")}</h3>
      <div role="group" aria-label={ui("ciSelect")} className={styles.controls}>
        {aseoCiRuns.map((run) => <button type="button" key={run.number} aria-pressed={selected === run.number} aria-controls={`aseo-ci-${run.number}`} onClick={() => setSelected(run.number)}>{ui("ciRun")} #{run.number}</button>)}
      </div>
      <div className={styles.runs}>
        {aseoCiRuns.map((run) => <article key={run.number} id={`aseo-ci-${run.number}`} data-selected={selected === run.number} className={styles.run} aria-labelledby={`aseo-ci-title-${run.number}`}>
          <h4 id={`aseo-ci-title-${run.number}`}>{ui("ciRun")} #{run.number}</h4>
          {selected === run.number ? <p className={styles.highlight}>{ui("ciSelected")}</p> : null}
          <dl>
            <div><dt>{ui("event")}</dt><dd><code>{run.event}</code></dd></div>
            <div><dt>{ui("commit")}</dt><dd><code>{run.commit}</code></dd></div>
            <div><dt>{ui("conclusion")}</dt><dd>{ui("ciSuccess")}</dd></div>
            <div><dt>{ui("passed")}</dt><dd>{run.passed}/{run.passed}</dd></div>
            <div><dt>{ui("duration")}</dt><dd>{run.duration}</dd></div>
            <div><dt>{ui("browserSplit")}</dt><dd>{aseoBrowserDistribution.map(({ browser, count }) => <span className={styles.browser} key={browser}>{count} {browser}</span>)}</dd></div>
          </dl>
          <p>{ui("verifiedGithub")}</p>
          <div className={styles.links}><a href={run.url} target="_blank" rel="noopener noreferrer">{ui("runEvidence")} #{run.number}</a><a href={run.jobUrl} target="_blank" rel="noopener noreferrer">{ui("job")}: {run.jobId}</a></div>
        </article>)}
      </div>
    </div>
  );
}
