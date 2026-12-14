"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { automationLabSystems, graphNodes } from "@/lib/automation-lab";
import type { Locale } from "@/lib/site";

/**
 * The animated workflow graph is a large block of interactive markup that sits
 * well below the fold. It is excluded from server rendering and from the
 * initial client bundle, then mounted just before it scrolls into view. The
 * component reveals its own [data-reveal] blocks after its DOM commit, so
 * there is no cross-component timing to guess.
 */
const AutomationLab = dynamic(
  () => import("@/components/automation-lab").then((mod) => mod.AutomationLab),
  { ssr: false },
);

export function LazyAutomationLab({ locale }: { locale: Locale }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setMounted(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rootRef}>
      {mounted ? (
        <AutomationLab locale={locale} />
      ) : (
        <p className="automationLabPending">
          {locale === "es" ? `Mapa ilustrativo: ${graphNodes.length} nodos / ${automationLabSystems.length} sistemas` : `Illustrative map: ${graphNodes.length} nodes / ${automationLabSystems.length} systems`}
        </p>
      )}
    </div>
  );
}
