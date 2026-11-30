import type { CSSProperties } from "react";
import styles from "./scroll-fx.module.css";

/**
 * Process meter — a decorative scroll-driven illustration of the four-step
 * working process. It deliberately carries no literal stats: no percentage,
 * no counter, no readiness claim. The strip fills and the pulse dots light
 * up as the section scrolls past, and the phase words below track the same
 * progress. Without JS or with reduced motion it rests in a neutral state —
 * never a "0%"-style readout.
 */

const stateWords = {
  en: ["Signal", "Design", "Automate", "Verify"],
  es: ["Señal", "Diseño", "Automatizar", "Verificar"],
} as const;

const titles = {
  en: "Process in motion",
  es: "Proceso en marcha",
} as const;

export function ExperienceMeter({ locale }: { locale: "en" | "es" }) {
  const words = stateWords[locale];
  return (
    <div className={styles.meter} data-fx="meter" data-fx-meter-block aria-hidden="true">
      <div className={styles.meterHead}>
        <span className={styles.meterTitle}>{titles[locale]}</span>
        <span className={styles.meterPulse}>
          <i /><i /><i />
        </span>
      </div>
      <div className={styles.meterTrack}>
        <span className={styles.meterFill} />
        <span className={styles.meterTicks}>
          {[0, 1, 2, 3, 4].map((tick) => (
            <i key={tick} style={{ "--tick": tick } as CSSProperties} />
          ))}
        </span>
        <span className={styles.meterBolt}>
          <svg viewBox="0 0 24 24">
            <path d="M13 2 L5 14 h6 l-2 8 8 -12 h-6 Z" />
          </svg>
        </span>
      </div>
      <div className={styles.meterStates}>
        {words.map((word, index) => (
          <span key={word} data-state-index={index + 1}>
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}
