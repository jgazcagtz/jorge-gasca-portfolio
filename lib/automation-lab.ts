import type { Locale } from "@/lib/site";

/**
 * Shared, render-agnostic data for the automation lab: the workflow graph
 * (nodes + links) and the four systems it advertises. It contains no React,
 * no CSS modules and no client-only code, so both the server-rendered
 * overview and the client graph can read it without dragging the heavy
 * client bundle into server rendering.
 */

export type GraphLane = "intake" | "data" | "ai" | "action" | "ops";

export type GraphNode = {
  id: string;
  lane: GraphLane;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  stack: string[];
  x: number;
  y: number;
};

export type LabAccent = "coral" | "violet" | "lime" | "cyan";

export type LabSystem = {
  id: string;
  accent: LabAccent;
  title: Record<Locale, string>;
  purpose: Record<Locale, string>;
  limit: Record<Locale, string>;
  impact: Record<Locale, string>;
  problem: Record<Locale, string>;
  logic: Record<Locale, string[]>;
  aiLayer: Record<Locale, string>;
  outcome: Record<Locale, string>;
  nodeIds: string[];
};

export const graphNodes: GraphNode[] = [
  {
    id: "batch-review",
    lane: "intake",
    title: { en: "Batch Review", es: "Revisión por lotes" },
    summary: {
      en: "Collects several work items into a single review surface.",
      es: "Agrupa varios pendientes de trabajo en una sola vista de revisión.",
    },
    stack: ["n8n", "Webhook", "Review queue"],
    x: 7,
    y: 16,
  },
  {
    id: "gateway-preflight",
    lane: "ops",
    title: { en: "Gateway Preflight", es: "Validación de gateway" },
    summary: {
      en: "Checks request shape before a workflow spends downstream resources.",
      es: "Valida la estructura de cada solicitud antes de gastar recursos posteriores.",
    },
    stack: ["n8n", "API guardrail", "Validation"],
    x: 22,
    y: 9,
  },
  {
    id: "signal-os",
    lane: "data",
    title: { en: "Signal OS", es: "Signal OS" },
    summary: {
      en: "Turns free public signals into a structured GTM brief.",
      es: "Convierte señales públicas gratuitas en un brief GTM estructurado.",
    },
    stack: ["n8n", "RSS/API", "Briefing"],
    x: 25,
    y: 36,
  },
  {
    id: "guarded-enrichment",
    lane: "data",
    title: { en: "Guarded Enrichment", es: "Enriquecimiento controlado" },
    summary: {
      en: "Uses data-source guardrails before enriching a person record.",
      es: "Aplica controles de fuente de datos antes de enriquecer el registro de una persona.",
    },
    stack: ["n8n", "Data source", "Cost control"],
    x: 42,
    y: 18,
  },
  {
    id: "credit-spend",
    lane: "ops",
    title: { en: "Credit Spend Control", es: "Control de gasto de créditos" },
    summary: {
      en: "Tracks when enrichment should spend credits and when it should stop.",
      es: "Define cuándo conviene gastar créditos de enriquecimiento y cuándo parar.",
    },
    stack: ["n8n", "Rules", "Budget guardrail"],
    x: 58,
    y: 6,
  },
  {
    id: "account-preflight",
    lane: "data",
    title: { en: "Account Preflight", es: "Validación de cuenta" },
    summary: {
      en: "Checks account data before deeper qualification or outreach.",
      es: "Revisa los datos de la cuenta antes de calificarla o contactarla.",
    },
    stack: ["n8n", "Data source", "Qualification"],
    x: 59,
    y: 29,
  },
  {
    id: "aware-drafts",
    lane: "action",
    title: { en: "Aware Email Drafts", es: "Borradores de correo con contexto" },
    summary: {
      en: "Builds outbound drafts using context, limits, and run summaries.",
      es: "Redacta borradores de salida con contexto, límites y resúmenes de cada ejecución.",
    },
    stack: ["n8n", "Email workspace", "LLM"],
    x: 76,
    y: 19,
  },
  {
    id: "signal-scanner",
    lane: "data",
    title: { en: "Signal Scanner", es: "Escáner de señales" },
    summary: {
      en: "Runs scheduled scans and scores which signals deserve attention.",
      es: "Ejecuta escaneos programados y puntúa qué señales merecen atención.",
    },
    stack: ["n8n", "Scheduler", "Scoring"],
    x: 13,
    y: 55,
  },
  {
    id: "daily-briefing",
    lane: "ai",
    title: { en: "Daily Briefing", es: "Briefing diario" },
    summary: {
      en: "Converts automation and AI signals into a concise operating brief.",
      es: "Convierte señales de automatización e IA en un brief operativo breve.",
    },
    stack: ["n8n", "LLM", "Brief"],
    x: 36,
    y: 62,
  },
  {
    id: "ai-signal-brief",
    lane: "ai",
    title: { en: "AI Signal Brief", es: "Brief de señales de IA" },
    summary: {
      en: "Summarizes relevant AI and automation updates for review.",
      es: "Resume las novedades relevantes de IA y automatización para revisarlas.",
    },
    stack: ["n8n", "Feeds", "LLM"],
    x: 52,
    y: 50,
  },
  {
    id: "showcase-builder",
    lane: "action",
    title: { en: "Showcase Builder", es: "Constructor de evidencia" },
    summary: {
      en: "Packages product evidence into a reusable portfolio narrative.",
      es: "Empaqueta evidencia de producto en una narrativa reutilizable.",
    },
    stack: ["n8n", "Content logic", "Publishing"],
    x: 72,
    y: 55,
  },
  {
    id: "alert-intake",
    lane: "intake",
    title: { en: "Alert Intake", es: "Entrada de alertas" },
    summary: {
      en: "Receives uptime alerts and formats them for operational review.",
      es: "Recibe alertas de disponibilidad y las prepara para revisión operativa.",
    },
    stack: ["n8n", "Monitoring", "Webhook"],
    x: 8,
    y: 77,
  },
  {
    id: "draft-factory",
    lane: "action",
    title: { en: "Email Draft Factory", es: "Fábrica de borradores" },
    summary: {
      en: "Turns structured requests into ready-to-review outbound drafts.",
      es: "Convierte solicitudes estructuradas en borradores listos para revisar.",
    },
    stack: ["n8n", "Webhook", "LLM drafting"],
    x: 86,
    y: 39,
  },
  {
    id: "fit-intake",
    lane: "ai",
    title: { en: "High-Fit Intake", es: "Entrada de alto potencial" },
    summary: {
      en: "Scores incoming opportunities before deeper human review.",
      es: "Puntúa las oportunidades que entran antes de una revisión humana a detalle.",
    },
    stack: ["n8n", "Webhook", "Fit scoring"],
    x: 62,
    y: 80,
  },
  {
    id: "health-sweep",
    lane: "ops",
    title: { en: "Health Sweep", es: "Chequeo de salud" },
    summary: {
      en: "Checks system health and turns status into a reviewable signal.",
      es: "Revisa la salud del sistema y convierte el estado en una señal revisable.",
    },
    stack: ["n8n", "Health check", "Ops signal"],
    x: 27,
    y: 87,
  },
];

export const graphLinks = [
  ["batch-review", "gateway-preflight"],
  ["gateway-preflight", "guarded-enrichment"],
  ["guarded-enrichment", "credit-spend"],
  ["guarded-enrichment", "account-preflight"],
  ["account-preflight", "aware-drafts"],
  ["aware-drafts", "draft-factory"],
  ["signal-scanner", "signal-os"],
  ["signal-os", "daily-briefing"],
  ["daily-briefing", "ai-signal-brief"],
  ["ai-signal-brief", "showcase-builder"],
  ["alert-intake", "health-sweep"],
  ["health-sweep", "daily-briefing"],
  ["fit-intake", "showcase-builder"],
  ["fit-intake", "draft-factory"],
] as const;

export const automationLabSystems: LabSystem[] = [
  {
    id: "signal-intelligence",
    accent: "coral",
    title: { en: "Signal Intelligence System", es: "Sistema de inteligencia de señales" },
    purpose: {
      en: "Runs scheduled scans, ranks useful signals, and turns noisy inputs into concise GTM briefs.",
      es: "Ejecuta escaneos programados, prioriza señales útiles y convierte inputs ruidosos en briefs GTM claros.",
    },
    limit: {
      en: "Delivers briefs for human review; it does not send outreach or act on its own.",
      es: "Entrega briefs para revisión humana; no envía outreach ni actúa por su cuenta.",
    },
    impact: {
      en: "Creates a repeatable habit for market monitoring instead of manual feed checking.",
      es: "Crea un hábito repetible de monitoreo de mercado en lugar de revisar feeds a mano.",
    },
    problem: {
      en: "Useful market signals decay quickly when they are scattered across sources and reviewed inconsistently.",
      es: "Las señales útiles pierden valor rápido cuando están dispersas entre fuentes y se revisan sin consistencia.",
    },
    logic: {
      en: [
        "Run scans on a defined cadence.",
        "Normalize source data into a common shape.",
        "Score relevance before sending the brief downstream.",
      ],
      es: [
        "Ejecutar escaneos con una cadencia definida.",
        "Normalizar los datos de distintas fuentes en una forma común.",
        "Puntuar la relevancia antes de enviar el brief al siguiente paso.",
      ],
    },
    aiLayer: {
      en: "AI supports ranking and summarization after the data is collected, so the workflow stays explainable.",
      es: "La IA apoya el ranking y el resumen después de recolectar los datos, así el flujo sigue siendo explicable.",
    },
    outcome: {
      en: "A signal pipeline that can feed briefing, routing, or outbound action.",
      es: "Un pipeline de señales que puede alimentar briefings, ruteo o acciones de salida.",
    },
    nodeIds: ["signal-scanner", "signal-os", "daily-briefing", "ai-signal-brief"],
  },
  {
    id: "enrichment-governance",
    accent: "violet",
    title: { en: "Data Enrichment Governance", es: "Gobernanza de enriquecimiento" },
    purpose: {
      en: "Checks request quality, account readiness, and data-source spend before deeper enrichment.",
      es: "Revisa la calidad de la solicitud, la preparación de la cuenta y el gasto de fuente de datos antes de enriquecer.",
    },
    limit: {
      en: "Its guardrails decide when credits are spent; it does not enrich without enough signal.",
      es: "Sus controles deciden cuándo se gastan créditos; no enriquece sin señal suficiente.",
    },
    impact: {
      en: "Adds budget and quality guardrails around GTM data workflows.",
      es: "Agrega controles de presupuesto y calidad a los flujos de datos GTM.",
    },
    problem: {
      en: "Enrichment workflows can waste credits or create bad downstream data when every request is treated the same.",
      es: "Los flujos de enriquecimiento pueden desperdiciar créditos o generar datos malos cuando todas las solicitudes se tratan igual.",
    },
    logic: {
      en: [
        "Validate the request at the gateway.",
        "Check whether person and account data justify enrichment.",
        "Spend data-source credits only when the workflow has enough signal.",
      ],
      es: [
        "Validar la solicitud en el gateway.",
        "Revisar si los datos de persona y cuenta justifican el enriquecimiento.",
        "Gastar créditos de fuente de datos sólo cuando el flujo tiene señal suficiente.",
      ],
    },
    aiLayer: {
      en: "AI can interpret fit and context, while deterministic checks protect budget and data quality.",
      es: "La IA puede interpretar el potencial y el contexto, mientras los checks determinísticos protegen el presupuesto y la calidad del dato.",
    },
    outcome: {
      en: "Cleaner records, fewer wasted runs, and a better handoff into outreach or CRM work.",
      es: "Registros más limpios, menos ejecuciones desperdiciadas y una mejor entrega hacia outreach o CRM.",
    },
    nodeIds: ["gateway-preflight", "guarded-enrichment", "credit-spend", "account-preflight"],
  },
  {
    id: "outbound-factory",
    accent: "lime",
    title: { en: "Outbound Draft Factory", es: "Fábrica de borradores de salida" },
    purpose: {
      en: "Turns structured GTM requests into context-aware email drafts and run summaries.",
      es: "Convierte solicitudes GTM estructuradas en borradores de correo con contexto y resúmenes de ejecución.",
    },
    limit: {
      en: "Stops at review-ready drafts; every send still needs a person's approval.",
      es: "Se detiene en borradores listos para revisión; cada envío requiere la aprobación de una persona.",
    },
    impact: {
      en: "Reduces repetitive writing while keeping a human review step in the loop.",
      es: "Reduce la escritura repetitiva manteniendo un paso de revisión humana en el flujo.",
    },
    problem: {
      en: "Outbound preparation becomes slow when research, personalization, and draft writing happen separately.",
      es: "La preparación de salida se vuelve lenta cuando la investigación, la personalización y la redacción van por separado.",
    },
    logic: {
      en: [
        "Receive a structured draft request.",
        "Use available context and guardrails before generation.",
        "Return a draft and summary that a person can review quickly.",
      ],
      es: [
        "Recibir una solicitud estructurada de borrador.",
        "Usar el contexto disponible y los controles antes de generar.",
        "Devolver un borrador y un resumen que una persona pueda revisar rápido.",
      ],
    },
    aiLayer: {
      en: "AI drafts the message, but the automation controls intake, context, and final handoff.",
      es: "La IA redacta el mensaje, pero la automatización controla la entrada, el contexto y la entrega final.",
    },
    outcome: {
      en: "A faster route from qualified signal to reviewable outreach.",
      es: "Una ruta más rápida de la señal calificada al outreach revisable.",
    },
    nodeIds: ["aware-drafts", "draft-factory", "fit-intake"],
  },
  {
    id: "ops-monitoring",
    accent: "cyan",
    title: { en: "Ops Monitoring Loop", es: "Ciclo de monitoreo operativo" },
    purpose: {
      en: "Receives alerts, checks health, and translates operational state into reviewable signals.",
      es: "Recibe alertas, revisa la salud y traduce el estado operativo en señales revisables.",
    },
    limit: {
      en: "Turns alerts into review signals; it does not remediate or change infrastructure.",
      es: "Convierte alertas en señales para revisar; no corrige ni modifica la infraestructura.",
    },
    impact: {
      en: "Makes operational issues easier to triage before they disappear into disconnected tools.",
      es: "Facilita priorizar incidentes operativos antes de que se pierdan entre herramientas desconectadas.",
    },
    problem: {
      en: "Alerts are easy to ignore when they do not become clear action signals.",
      es: "Las alertas se ignoran fácilmente cuando no se convierten en señales claras de acción.",
    },
    logic: {
      en: [
        "Capture alert intake through a webhook.",
        "Run a health sweep to add context.",
        "Route the result into a briefing or review workflow.",
      ],
      es: [
        "Capturar las alertas mediante un webhook.",
        "Correr un chequeo de salud para agregar contexto.",
        "Enviar el resultado a un flujo de briefing o revisión.",
      ],
    },
    aiLayer: {
      en: "AI is useful for summarizing status and grouping related signals, while the workflow keeps the source trail intact.",
      es: "La IA ayuda a resumir el estado y agrupar señales relacionadas, mientras el flujo conserva la trazabilidad de la fuente.",
    },
    outcome: {
      en: "A lightweight operations loop for monitoring, briefing, and prioritization.",
      es: "Un ciclo operativo ligero para monitoreo, briefing y priorización.",
    },
    nodeIds: ["alert-intake", "health-sweep", "batch-review", "showcase-builder"],
  },
];

export const laneLabels: Record<GraphLane, Record<Locale, string>> = {
  intake: { en: "Intake", es: "Entrada" },
  data: { en: "Data", es: "Datos" },
  ai: { en: "AI logic", es: "Lógica IA" },
  action: { en: "Action", es: "Acción" },
  ops: { en: "Ops", es: "Ops" },
};

/** Copy for the server-rendered overview (visible without JavaScript). */
export const automationLabOverviewCopy: Record<
  Locale,
  {
    sectionLabel: string;
    overviewLabel: string;
    intro: string;
    limitLabel: string;
    nodesLabel: string;
  }
> = {
  en: {
    sectionLabel: "Automation lab systems overview",
    overviewLabel: "Systems overview",
    intro:
      "Four working systems on one shared n8n backbone — what each one is for, and where it stops.",
    limitLabel: "Limits",
    nodesLabel: "nodes",
  },
  es: {
    sectionLabel: "Vista general de los sistemas del laboratorio",
    overviewLabel: "Vista general",
    intro:
      "Cuatro sistemas en operación sobre la misma base de n8n: para qué sirve cada uno y hasta dónde llega.",
    limitLabel: "Límite",
    nodesLabel: "nodos",
  },
};

/** Copy for client-only lab UI that lives outside lib/home. */
export const automationLabUiCopy: Record<
  Locale,
  {
    counts: string;
    selectHint: string;
    nodeDetailLabel: string;
    membershipLabel: string;
    membershipNone: string;
    pauseMotion: string;
    resumeMotion: string;
  }
> = {
  en: {
    counts: "15 nodes / 4 systems",
    selectHint: "Select a node to read what it does and which systems include it.",
    nodeDetailLabel: "Node detail",
    membershipLabel: "Included in",
    membershipNone: "No system includes this node.",
    pauseMotion: "Pause motion",
    resumeMotion: "Resume motion",
  },
  es: {
    counts: "15 nodos / 4 sistemas",
    selectHint: "Activa un nodo para leer qué hace y en qué sistemas participa.",
    nodeDetailLabel: "Detalle del nodo",
    membershipLabel: "Participa en",
    membershipNone: "Ningún sistema lo incluye.",
    pauseMotion: "Pausar movimiento",
    resumeMotion: "Reanudar movimiento",
  },
};

export function nodeById(id: string): GraphNode {
  const node = graphNodes.find((item) => item.id === id);
  if (!node) {
    throw new Error(`Missing graph node: ${id}`);
  }
  return node;
}
