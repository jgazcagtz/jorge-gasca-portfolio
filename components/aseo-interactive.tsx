"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { aseoAgents, aseoUi, aseoWorkflow, aseoWorkflowKindLabels } from "@/lib/aseo";
import type { Locale } from "@/lib/site";
import { LazyAseoSimulator } from "@/components/lazy-aseo-simulator";
import styles from "./aseo-interactive.module.css";

export function AseoInteractive({ locale, children }: { locale: Locale; children: ReactNode }) {
  const [selectedId, setSelectedId] = useState(aseoAgents[0].id);
  const [activeNode, setActiveNode] = useState("request");
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const agent = aseoAgents.find(({ id }) => id === selectedId)!;
  const ui = (key: keyof typeof aseoUi) => aseoUi[key][locale];

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const direction = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    const next = (index + direction + aseoAgents.length) % aseoAgents.length;
    buttons.current[next]?.focus();
    setSelectedId(aseoAgents[next].id);
  }

  return (
    <div className={styles.root}>
      <p>{ui("selectAgent")}</p>
      <p className={styles.legend}>{ui("agentLegend")}</p>
      <div className={styles.agents} role="group" aria-label={ui("agentLegend")}>
        {aseoAgents.map((item, index) => (
          <button key={item.id} type="button" ref={(node) => { buttons.current[index] = node; }}
            className={styles.agent} aria-pressed={selectedId === item.id} aria-controls="aseo-explorer"
            data-active={activeNode === item.id} onClick={() => setSelectedId(item.id)} onKeyDown={(event) => moveFocus(event, index)}>
            <span className={styles.kind}>{ui("agentKind")}</span>
            <strong>{item.name[locale]}</strong>
            <span>{item.summary[locale]}</span>
            {activeNode === item.id ? <span className={styles.marker}>{ui("simulatedActive")}</span> : null}
            {selectedId === item.id ? <span className={styles.marker}>{ui("selectedAgent")}</span> : null}
          </button>
        ))}
      </div>
      <p className={styles.legend}>{ui("workflowLegend")}</p>
      <ol className={styles.workflow}>
        {aseoWorkflow.map((element) => (
          <li key={element.id} data-kind={element.kind} data-active={activeNode === element.id}>
            <span className={styles.kind}>{aseoWorkflowKindLabels[element.kind][locale]}</span>
            <strong>{element.label[locale]}</strong><p>{element.description[locale]}</p>
            {activeNode === element.id ? <span className={styles.marker}>{ui("simulatedActive")}</span> : null}
          </li>
        ))}
      </ol>
      <section id="aseo-explorer" className={styles.explorer} aria-labelledby="aseo-explorer-title">
        <h3 id="aseo-explorer-title">{ui("explorer")}</h3>
        <h4>{agent.name[locale]}</h4>
        <p>{agent.summary[locale]}</p>
        <p><strong>{agent.role[locale]}</strong></p>
        <details key={agent.id}>
          <summary>{ui("explorerDetails")}</summary>
          <dl>{(["purpose", "input", "output", "permissions", "tools", "decisionAuthority", "handoffDestination", "failureBehavior"] as const).map((field) => <div key={field}><dt>{ui(field)}</dt><dd>{agent[field][locale]}</dd></div>)}</dl>
          <h4>{ui("responsibilities")}</h4>
          <ul>{agent.responsibilities.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul>
        </details>
      </section>
      {children}
      <LazyAseoSimulator locale={locale} onActiveNode={setActiveNode} />
    </div>
  );
}
