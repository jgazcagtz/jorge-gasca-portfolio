import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  aseoAgents, aseoBrowserDistribution, aseoCaveats, aseoCiRuns,
  aseoDisclaimer, aseoEvidenceBuckets, aseoGlossary,
  aseoMetrics, aseoMilestones, aseoPullRequest, aseoRole, aseoScenarios, aseoWorkflow,
  aseoSimulationOwners, aseoSimulationParameters, aseoSimulationUi, aseoUi, aseoWorkflowKindLabels,
} from "../lib/aseo";

import { getCaseStudy } from "../lib/case-studies";
import { SHARED_ANCHOR_IDS } from "../lib/site";

const aseoCopy = getCaseStudy("aseo")!.copy;
const locales = ["en", "es"] as const;

describe("ASEO content contract", () => {
  it("separates four agents from nine workflow elements and three simulated scenarios", () => {
    expect(aseoAgents).toHaveLength(4);
    expect(new Set(aseoAgents.map((agent) => agent.id)).size).toBe(4);
    expect(aseoWorkflow).toHaveLength(9);
    expect(aseoScenarios).toHaveLength(3);
    for (const agent of aseoAgents) {
      for (const key of ["name", "role", "purpose", "input", "output", "permissions", "tools", "decisionAuthority", "handoffDestination", "failureBehavior", "summary"] as const) {
        for (const locale of locales) expect(agent[key][locale].length).toBeGreaterThan(10);
      }
      expect(agent.responsibilities.length).toBeGreaterThan(0);
    }
    expect(aseoScenarios[1].steps.map((step) => step.status)).toEqual(["active", "fail", "correction", "correction", "pass", "pass", "pass"]);
    expect(aseoScenarios[2].steps.at(-1)?.status).toBe("escalation");
    expect(JSON.stringify(aseoScenarios)).not.toMatch(/timestamp/i);
    const page = readFileSync(new URL("../components/aseo-case-study-page.tsx", import.meta.url), "utf8");
    const sectionIds = [...page.matchAll(/<section id="([^"]+)"/g)].map((match) => match[1]);
    for (const id of [...sectionIds, "glossary"]) expect(SHARED_ANCHOR_IDS).toContain(id);
    expect(SHARED_ANCHOR_IDS).not.toContain("main-content");
  });

  it("keeps all nine metric values and their evidence classes explicit", () => {
    expect(aseoMetrics.map(({ id, value, evidenceClass }) => [id, value, evidenceClass])).toEqual([
      ["agents", "4", "architecture-design"],
      ["verdicts", "4", "aseo-reported"],
      ["criteria", "19/19", "aseo-reported"],
      ["pre-merge", "167/167", "verified-github"],
      ["post-merge", "167/167", "verified-github"],
      ["files", "21", "verified-github"],
      ["commits", "4", "verified-github"],
      ["additions", "+1,460", "verified-github"],
      ["deletions", "−465", "verified-github"],
    ]);
    for (const locale of locales) {
      expect(aseoCopy[locale].cardResult).toContain(aseoMetrics.find(({ id }) => id === "pre-merge")!.value);
      expect(aseoCopy[locale].cardResult).toMatch(/Four|Cuatro/);
      expect(Number(aseoMetrics.find(({ id }) => id === "agents")!.value)).toBe(4);
    }
    expect(aseoBrowserDistribution.map(({ count }) => count)).toEqual([163, 2, 2]);
    expect(aseoBrowserDistribution.reduce((total, { count }) => total + count, 0)).toBe(167);
  });

  it("preserves the exact PR and CI metadata", () => {
    expect(aseoPullRequest.url).toBe("https://github.com/jgazcagtz/jorge-gasca-portfolio/pull/31");
    expect(aseoPullRequest.merged).toBe(true);
    expect(aseoCiRuns.map(({ number, runId, jobId, event, commit, conclusion, passed, duration }) =>
      [number, runId, jobId, event, commit, conclusion, passed, duration])).toEqual([
      [68, "51251740215", "158312552118", "pull_request", "a1a3006", "success", 167, "2.3m"],
      [69, "51252432719", "158314785704", "push", "d7d253a", "success", 167, "2.0m"],
    ]);
    for (const run of aseoCiRuns) {
      expect(run.url).toBe(`https://github.com/jgazcagtz/jorge-gasca-portfolio/actions/runs/${run.runId}`);
      expect(run.jobUrl).toBe(`${run.url}/job/${run.jobId}`);
    }
  });

  it("states simulation and individual ownership exactly in both locales", () => {
    expect(aseoDisclaimer).toEqual({
      en: "Interactive architecture demonstration — simulated execution",
      es: "Demostración interactiva de la arquitectura — ejecución simulada",
    });
    expect(aseoRole.en).toBe("I independently designed and implemented ASEO to explore how specialized AI agents could collaborate across planning, software implementation, review and verification. I defined the orchestration logic, agent responsibilities, execution boundaries and quality controls, then applied the architecture to a real software delivery workflow.");
    expect(aseoRole.es).toBe("Diseñé e implementé ASEO de manera independiente para explorar cómo distintos agentes de inteligencia artificial podían colaborar en la planificación, implementación, revisión y verificación de software. Definí la lógica de orquestación, las responsabilidades de los agentes, los límites de ejecución y los controles de calidad, y posteriormente apliqué la arquitectura a un proceso real de desarrollo.");
  });

  it("retains every evidence bucket member without promoting reported or unmeasured results", () => {
    expect(aseoEvidenceBuckets.map(({ id }) => id)).toEqual(["verified", "reported", "unmeasured"]);
    expect(aseoEvidenceBuckets[0].items.map(({ en }) => en)).toEqual([
      "Successful PR merge", "CI #68", "CI #69", "167 pre-merge E2E", "167 post-merge E2E",
      "Repository change statistics", "Verified browser distribution", "Automated regression tests",
    ]);
    expect(aseoEvidenceBuckets[1].items.map(({ en }) => en)).toEqual([
      "4 internal review verdicts", "19/19 per review", "Review independence", "Fail-closed behavior",
      "Diff re-hashing", "Historical audit reduction 18→0", "Historical screenshot comparisons", "Historical layout measurements",
    ]);
    expect(aseoEvidenceBuckets[2].items.map(({ en }) => en)).toEqual([
      "Development time savings", "Engineering cost reductions", "Token cost savings", "Search ranking improvements",
      "Recruiter conversion improvements", "Productivity multipliers", "Complete autonomous execution", "Comparative performance vs alternative workflows",
    ]);
    for (const bucket of aseoEvidenceBuckets) {
      for (const item of bucket.items) for (const locale of locales) expect(item[locale].length).toBeGreaterThan(3);
    }
  });

  it("meets bilingual narrative and SEO bounds", () => {
    for (const locale of locales) {
      const copy = aseoCopy[locale];
      expect(copy.seoTitle).toMatch(/^ASEO — .+ \| Jorge Gasca$/);
      expect(copy.seoTitle.length).toBeLessThanOrEqual(70);
      expect(copy.seoDescription.length).toBeGreaterThanOrEqual(70);
      expect(copy.seoDescription.length).toBeLessThanOrEqual(180);
      expect(copy.actions.length).toBeGreaterThanOrEqual(2);
      expect(copy.actions.length).toBeLessThanOrEqual(4);
      for (const action of copy.actions) expect(action.length).toBeGreaterThan(24);
      expect(copy.limitations.length).toBeGreaterThanOrEqual(1);
      expect(copy.limitations.length).toBeLessThanOrEqual(3);
      for (const limitation of copy.limitations) expect(limitation.length).toBeGreaterThan(30);
    }
    expect(aseoGlossary).toHaveLength(9);
    expect(aseoCaveats).toHaveLength(6);
    expect(aseoCaveats[5].en).toMatch(/reverted.*inconclusive.*no performance improvement/i);
    const security = aseoMilestones.find(({ id }) => id === "security")!;
    expect(security.body.en).toContain("not a security sandbox");
    expect(security.body.es).toContain("no un entorno aislado de seguridad");
    for (const locale of locales) expect(security.body[locale]).not.toBe(aseoCaveats[4][locale]);
  });

  it("provides bilingual interaction labels and an identical simulation disclaimer", () => {
    expect(aseoSimulationUi.disclaimer).toEqual(aseoDisclaimer);
    for (const labels of [aseoSimulationUi, aseoUi, aseoWorkflowKindLabels]) {
      for (const label of Object.values(labels)) {
        for (const locale of locales) expect(label[locale].trim().length).toBeGreaterThan(0);
      }
    }
    for (const locale of locales) {
      expect(aseoSimulationUi.parameters[locale]).toMatch(/illustrative|ilustrativos/i);
      expect(aseoScenarios[1].steps[1].detail?.[locale].length).toBeGreaterThan(40);
      expect(aseoScenarios[1].steps[3].detail?.[locale].length).toBeGreaterThan(40);
    }
  });

  it("keeps simulator nodes resolvable and correction limits explicitly illustrative", () => {
    const agents = aseoAgents.map(({ id }) => id);
    const workflow = aseoWorkflow.map(({ id }) => id);
    for (const scenario of aseoScenarios) {
      for (const step of scenario.steps) expect([...agents, ...workflow]).toContain(step.node);
    }
    for (const element of aseoWorkflow) {
      expect(Object.hasOwn(aseoSimulationOwners, element.id)).toBe(true);
      const owner = aseoSimulationOwners[element.id];
      if (owner !== null) expect(agents).toContain(owner);
    }
    expect(aseoSimulationParameters.stepDelayMs).toBeGreaterThan(0);
    expect(aseoSimulationParameters.illustrativeRetryLimit).toBe(1);
    expect(aseoScenarios[2].steps.filter(({ node, status }) => node === "builder" && status === "correction")).toHaveLength(aseoSimulationParameters.illustrativeRetryLimit);
    expect(aseoScenarios[2].steps.at(-1)?.node).toBe("human");
    expect(aseoScenarios[2].steps.some(({ node }) => node === "integration")).toBe(false);
  });

  it("contains no fixed model identifiers, pricing, token budgets or unsupported promotional claims", () => {
    const source = readFileSync(new URL("../lib/aseo.ts", import.meta.url), "utf8");
    expect(source).not.toMatch(/\b(?:gpt[-\s]?\d|claude[-\s]?(?:\d|opus|sonnet|haiku)|gemini[-\s]?\d|o[134][-\s]?(?:mini|pro)|deepseek[-\s]?(?:r1|v3))\b/i);
    expect(source).not.toMatch(/\$\s*\d|\b\d[\d,]*\s*(?:tokens|USD)\b/i);
    expect(source).not.toMatch(/conversion rate|revenue generated|customer logos|premium editorial|co-founder/i);
    expect(source).not.toMatch(/334 unique tests(?![.,])|76 unique criteria(?![.,])/i);
  });
});
