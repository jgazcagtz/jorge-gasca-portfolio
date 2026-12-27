"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  aseoAgents, aseoScenarios, aseoSimulationOwners, aseoSimulationParameters,
  aseoSimulationUi, aseoUi, aseoWorkflow,
} from "@/lib/aseo";
import type { Locale } from "@/lib/site";
import styles from "./aseo-simulator.module.css";

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const motionSnapshot = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const serverMotionSnapshot = () => false;

export function AseoSimulator({ locale, onActiveNode }: { locale: Locale; onActiveNode: (node: string) => void }) {
  const [scenarioId, setScenarioId] = useState(aseoScenarios[0].id);
  const [stepIndex, setStepIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotion, motionSnapshot, serverMotionSnapshot);
  const scenario = aseoScenarios.find(({ id }) => id === scenarioId)!;
  const step = scenario.steps[stepIndex];
  const atEnd = stepIndex === scenario.steps.length - 1;
  const playing = running && !atEnd && !reducedMotion;
  const history = scenario.steps.slice(0, stepIndex + 1);
  const agent = aseoAgents.find(({ id }) => id === (aseoSimulationOwners[step.node] ?? step.node));
  const workflow = aseoWorkflow.find(({ id }) => id === step.node);
  const review = [...history].reverse().find((entry) => entry.node === "reviewer");
  const retries = history.filter((entry) => entry.node === "builder" && entry.status === "correction").length;
  const ui = (key: keyof typeof aseoSimulationUi) => aseoSimulationUi[key][locale];
  const statusLabels = { active: ui("statusActive"), pass: ui("statusPass"), fail: ui("statusFail"), correction: ui("statusCorrection"), escalation: ui("statusEscalation") };

  useEffect(() => { onActiveNode(step.node); }, [step.node, onActiveNode]);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setStepIndex(stepIndex + 1);
      if (stepIndex + 1 === scenario.steps.length - 1) setRunning(false);
    }, aseoSimulationParameters.stepDelayMs);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, scenario.steps.length]);

  function move(delta: number) {
    setRunning(false);
    setStepIndex((index) => Math.min(scenario.steps.length - 1, Math.max(0, index + delta)));
  }

  return (
    <div className={styles.simulator} aria-labelledby="aseo-simulator-title">
      <p className={styles.parameters}>{ui("parameters")}</p>
      <label className={styles.selectLabel} htmlFor="aseo-scenario">{ui("scenario")}</label>
      <select id="aseo-scenario" value={scenarioId} onChange={(event) => {
        setRunning(false);
        setStepIndex(0);
        setScenarioId(event.target.value as typeof scenarioId);
      }}>{aseoScenarios.map((item) => <option key={item.id} value={item.id}>{item.title[locale]}</option>)}</select>
      <div className={styles.controls}>
        <button type="button" onClick={() => setRunning(!playing)} disabled={atEnd || reducedMotion}>{playing ? ui("pause") : ui("play")}</button>
        <button type="button" onClick={() => move(-1)} disabled={stepIndex === 0}>{ui("previous")}</button>
        <button type="button" onClick={() => move(1)} disabled={atEnd}>{ui("next")}</button>
        <button type="button" onClick={() => { setRunning(false); setStepIndex(0); }}>{ui("reset")}</button>
      </div>
      {reducedMotion ? <p>{ui("reducedMotion")}</p> : null}
      <p role="status">{ui("status")}: {atEnd ? ui("complete") : playing ? ui("running") : ui("paused")} · {statusLabels[step.status]}</p>
      <div className={styles.progress} role="progressbar" aria-label={ui("progress")} aria-valuemin={0} aria-valuemax={scenario.steps.length} aria-valuenow={stepIndex + 1} aria-valuetext={`${ui("step")} ${stepIndex + 1} / ${scenario.steps.length}`}>
        <span style={{ width: `${((stepIndex + 1) / scenario.steps.length) * 100}%` }} />
      </div>
      <p>{ui("step")} {stepIndex + 1} / {scenario.steps.length}</p>
      <dl className={styles.state}>
        <div><dt>{ui("stage")}</dt><dd>{step.label[locale]}</dd></div>
        <div><dt>{ui("activeAgent")}</dt><dd>{agent?.name[locale] ?? ui("noAgent")}</dd></div>
        <div><dt>{ui("responsibility")}</dt><dd>{workflow?.description[locale] ?? agent?.purpose[locale]}</dd></div>
        <div><dt>{aseoUi.input[locale]}</dt><dd>{agent?.input[locale] ?? ui("humanInput")}</dd></div>
        <div><dt>{aseoUi.output[locale]}</dt><dd>{agent?.output[locale] ?? ui("humanOutput")}</dd></div>
        <div><dt>{ui("review")}</dt><dd>{!review ? ui("reviewPending") : review.status === "fail" ? ui("reviewFail") : ui("reviewPass")}</dd></div>
        {scenarioId === "escalation" ? <div><dt>{ui("retries")}</dt><dd>{retries} / {aseoSimulationParameters.illustrativeRetryLimit}</dd></div> : null}
      </dl>
      {step.detail ? <p className={styles.feedback}>{step.detail[locale]}</p> : null}
      <h4 id="aseo-event-log-title">{ui("log")}</h4>
      <div role="log" aria-labelledby="aseo-event-log-title" aria-live="polite" aria-relevant="additions text">
        <ol className={styles.log}>
          {history.map((entry, index) => <li key={`${scenario.id}-${index}`}><strong>{statusLabels[entry.status]}</strong> · {entry.label[locale]}{entry.detail ? <p>{entry.detail[locale]}</p> : null}</li>)}
        </ol>
      </div>
    </div>
  );
}
