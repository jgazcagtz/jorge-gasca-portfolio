"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { aseoDisclaimer, aseoScenarios, aseoUi } from "@/lib/aseo";
import type { Locale } from "@/lib/site";
import styles from "./aseo-simulator.module.css";

const AseoSimulator = dynamic(
  () => import("@/components/aseo-simulator").then((module) => module.AseoSimulator),
  { ssr: false },
);

export function LazyAseoSimulator({ locale, onActiveNode }: { locale: Locale; onActiveNode: (node: string) => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setMounted(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setMounted(true);
        observer.disconnect();
      }
    }, { rootMargin: "400px 0px" });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rootRef} className={styles.root}>
      <h3 id="aseo-simulator-title">{aseoUi.simulator[locale]}</h3>
      <h4 className={styles.disclaimer}>{aseoDisclaimer[locale]}</h4>
      {!mounted ? <p>{aseoUi.simulatorPending[locale]}</p> : null}
      <details className={styles.scenarios}>
        <summary>{aseoUi.simulator[locale]}</summary>
        {aseoScenarios.map((scenario) => <section key={scenario.id}><h4>{scenario.title[locale]}</h4><ol>{scenario.steps.map((step, index) => <li key={`${step.node}-${index}`}>{step.label[locale]}{step.detail ? <p>{step.detail[locale]}</p> : null}</li>)}</ol></section>)}
      </details>
      {mounted ? <AseoSimulator locale={locale} onActiveNode={onActiveNode} /> : null}
    </div>
  );
}
