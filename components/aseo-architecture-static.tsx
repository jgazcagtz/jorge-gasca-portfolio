import { aseoAgents, aseoUi } from "@/lib/aseo";
import type { Locale } from "@/lib/site";
import styles from "./aseo-case-study.module.css";

export function AseoArchitectureStatic({ locale }: { locale: Locale }) {
  const ui = (key: keyof typeof aseoUi) => aseoUi[key][locale];
  return (
    <div className={styles.architecture}>
      <details>
        <summary>{ui("agentDetails")}</summary>
        {aseoAgents.map((agent) => (
          <section key={agent.id} aria-labelledby={`agent-${agent.id}`}>
            <h3 id={`agent-${agent.id}`}>{agent.name[locale]}</h3>
            <dl>
              {(["purpose", "input", "output", "permissions", "tools", "decisionAuthority", "handoffDestination", "failureBehavior"] as const).map((field) => (
                <div key={field}><dt>{ui(field)}</dt><dd>{agent[field][locale]}</dd></div>
              ))}
            </dl>
            <h4>{ui("responsibilities")}</h4>
            <ul>{agent.responsibilities.map((item) => <li key={item.en}>{item[locale]}</li>)}</ul>
          </section>
        ))}
      </details>
    </div>
  );
}
