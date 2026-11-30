"use client";

import type { CSSProperties, KeyboardEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { MetaLabel } from "@/components/design-primitives";
import { homeCopy } from "@/lib/home";
import {
  automationLabSystems,
  automationLabUiCopy,
  graphLinks,
  graphNodes,
  laneLabels,
  nodeById,
  type LabAccent,
} from "@/lib/automation-lab";
import type { Locale } from "@/lib/site";
import styles from "./automation-lab.module.css";

const accentClass: Record<LabAccent, string> = {
  coral: styles.coral,
  violet: styles.violet,
  lime: styles.lime,
  cyan: styles.cyan,
};

export function AutomationLab({ locale }: { locale: Locale }) {
  const copy = homeCopy[locale].automationLab;
  const ui = automationLabUiCopy[locale];
  const baseId = useId();

  // The diagram only animates while it is actually on screen; a paused flag
  // lets people stop the indefinite drift/flow/pulse at any time.
  const shellRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);

  const [selectedSystemId, setSelectedSystemId] = useState(automationLabSystems[0].id);
  const selected =
    automationLabSystems.find((system) => system.id === selectedSystemId) ??
    automationLabSystems[0];
  const systemNodes = new Set(selected.nodeIds);

  // Clicking a node inspects that node; it never switches the active system,
  // so nodes that sit between two systems keep the current one.
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);
  const inspectedNode = inspectedNodeId
    ? graphNodes.find((node) => node.id === inspectedNodeId) ?? null
    : null;
  const inspectedSystems = inspectedNode
    ? automationLabSystems.filter((system) => system.nodeIds.includes(inspectedNode.id))
    : [];

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const onTablistKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const count = automationLabSystems.length;
    const currentIndex = automationLabSystems.findIndex(
      (system) => system.id === selected.id,
    );
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % count;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + count) % count;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = count - 1;
    } else {
      return;
    }
    event.preventDefault();
    const next = automationLabSystems[nextIndex];
    setSelectedSystemId(next.id);
    tabRefs.current[nextIndex]?.focus();
  };

  // The RevealController only scans [data-reveal] once on page load, and this
  // component mounts late, so it reveals its own blocks after its DOM commit.
  // Doing it here removes the race of guessing when the lazy chunk landed.
  useEffect(() => {
    const root = shellRef.current;
    if (!root) return;
    root
      .querySelectorAll<HTMLElement>("[data-reveal]")
      .forEach((node) => node.setAttribute("data-revealed", "true"));
  }, []);

  // Two-way observer: the CSS gates every animation behind data-inview, so
  // nothing runs while the graph is parked off-screen.
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.12 },
    );
    observer.observe(shell);
    return () => observer.disconnect();
  }, []);

  const tabId = (systemId: string) => `${baseId}-tab-${systemId}`;
  const panelId = (systemId: string) => `${baseId}-panel-${systemId}`;

  return (
    <div ref={shellRef} className={styles.lab}>
      <div className={styles.recruiterStrip} data-reveal>
        <div>
          <MetaLabel>{copy.recruiterTitle}</MetaLabel>
          <p>{copy.recruiterPoints[0]}</p>
        </div>
        <p>{copy.recruiterPoints[1]}</p>
        <p>{copy.recruiterPoints[2]}</p>
      </div>

      <div className={styles.sectionMeta}>
        <MetaLabel>{copy.featuredLabel}</MetaLabel>
        <span aria-hidden="true">{ui.counts}</span>
      </div>

      <div
        className={styles.systemTabs}
        role="tablist"
        aria-label={copy.detailLabel}
        onKeyDown={onTablistKeyDown}
      >
        {automationLabSystems.map((system, index) => {
          const isSelected = system.id === selected.id;
          return (
            <button
              key={system.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={tabId(system.id)}
              aria-selected={isSelected}
              aria-controls={panelId(system.id)}
              tabIndex={isSelected ? 0 : -1}
              className={`${styles.systemTab} ${accentClass[system.accent]}`}
              onClick={() => setSelectedSystemId(system.id)}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {system.title[locale]}
            </button>
          );
        })}
      </div>

      <article
        role="tabpanel"
        id={panelId(selected.id)}
        aria-labelledby={tabId(selected.id)}
        tabIndex={0}
        className={`${styles.caseStudy} ${accentClass[selected.accent]}`}
        data-reveal
      >
        <div className={styles.caseHeading}>
          <MetaLabel>{copy.detailLabel}</MetaLabel>
          <h3>{selected.title[locale]}</h3>
          <p>{selected.impact[locale]}</p>
        </div>

        <div className={styles.detailGrid}>
          <section>
            <span>{copy.problemLabel}</span>
            <p>{selected.problem[locale]}</p>
          </section>
          <section>
            <span>{copy.logicLabel}</span>
            <ul>
              {selected.logic[locale].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section>
            <span>{copy.integrationsLabel}</span>
            <p>
              {selected.nodeIds
                .flatMap((id) => nodeById(id).stack)
                .filter((item, index, items) => items.indexOf(item) === index)
                .join(" · ")}
            </p>
          </section>
          <section>
            <span>{copy.aiLabel}</span>
            <p>{selected.aiLayer[locale]}</p>
          </section>
          <section>
            <span>{copy.outcomeLabel}</span>
            <p>{selected.outcome[locale]}</p>
          </section>
        </div>
      </article>

      <aside
        className={styles.nodeDetail}
        data-lane={inspectedNode?.lane}
        aria-live="polite"
        data-reveal
      >
        <MetaLabel>{ui.nodeDetailLabel}</MetaLabel>
        {inspectedNode ? (
          <>
            <p className={styles.nodeDetailTitle}>
              <strong>{inspectedNode.title[locale]}</strong>
              <span>{laneLabels[inspectedNode.lane][locale]}</span>
            </p>
            <p className={styles.nodeDetailBody}>{inspectedNode.summary[locale]}</p>
            <p className={styles.nodeDetailMeta}>{inspectedNode.stack.join(" · ")}</p>
            <p className={styles.nodeDetailMeta}>
              {ui.membershipLabel}:{" "}
              {inspectedSystems.length > 0
                ? inspectedSystems
                    .map((system) =>
                      `${String(automationLabSystems.indexOf(system) + 1).padStart(2, "0")} ${system.title[locale]}`)
                    .join(" · ")
                : ui.membershipNone}
            </p>
          </>
        ) : (
          <p className={styles.nodeDetailBody}>{ui.selectHint}</p>
        )}
      </aside>

      <div
        className={`${styles.graphShell} ${accentClass[selected.accent]}`}
        data-reveal
        data-inview={inView ? "true" : "false"}
        data-paused={paused ? "true" : "false"}
      >
        <div className={styles.graphToolbar}>
          <p className={styles.graphHint} id={`${baseId}-node-hint`}>
            {ui.selectHint}
          </p>
          <button
            type="button"
            className={styles.motionToggle}
            aria-pressed={paused}
            data-testid="motion-toggle"
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? ui.resumeMotion : ui.pauseMotion}
          </button>
        </div>

        <div
          className={styles.graphStage}
          role="group"
          aria-label={`${copy.workflowLabel}: ${selected.title[locale]}`}
          aria-describedby={`${baseId}-node-hint`}
        >
          <svg
            className={styles.graphLinks}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {graphLinks.map(([from, to], index) => {
              const source = nodeById(from);
              const target = nodeById(to);
              const isActive = systemNodes.has(from) && systemNodes.has(to);
              const midX = (source.x + target.x) / 2;
              const midY = (source.y + target.y) / 2 - 9;
              return (
                <path
                  key={`${from}-${to}`}
                  className={isActive ? styles.activeLink : styles.link}
                  d={`M ${source.x} ${source.y} Q ${midX} ${midY} ${target.x} ${target.y}`}
                  pathLength="1"
                  style={{ "--link-delay": `${index * 180}ms` } as CSSProperties}
                />
              );
            })}
          </svg>

          {graphNodes.map((node, index) => {
            const isMember = systemNodes.has(node.id);
            return (
              <button
                key={node.id}
                type="button"
                className={styles.graphNode}
                data-lane={node.lane}
                data-active={isMember ? "true" : "false"}
                aria-pressed={inspectedNodeId === node.id}
                aria-describedby={`${baseId}-node-hint`}
                style={{
                  "--node-x": `${node.x}%`,
                  "--node-y": `${node.y}%`,
                  "--node-delay": `${index * 70}ms`,
                } as CSSProperties}
                onClick={() => {
                  setInspectedNodeId(node.id === inspectedNodeId ? null : node.id);
                }}
              >
                <span>{laneLabels[node.lane][locale]}</span>
                <strong>{node.title[locale]}</strong>
              </button>
            );
          })}
        </div>
      </div>

      <p className={styles.note} data-reveal>
        {copy.note}
      </p>
    </div>
  );
}
