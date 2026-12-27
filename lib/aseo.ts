/** ASEO's bilingual content contract. No runtime imports: safe for route tooling. */
export type AseoLocale = "en" | "es";
export type AseoText = Record<AseoLocale, string>;
export type EvidenceClass =
  | "verified-github"
  | "architecture-design"
  | "aseo-reported"
  | "unmeasured";

const text = (en: string, es: string): AseoText => ({ en, es });

export const aseoRole = text(
  "I independently designed and implemented ASEO to explore how specialized AI agents could collaborate across planning, software implementation, review and verification. I defined the orchestration logic, agent responsibilities, execution boundaries and quality controls, then applied the architecture to a real software delivery workflow.",
  "Diseñé e implementé ASEO de manera independiente para explorar cómo distintos agentes de inteligencia artificial podían colaborar en la planificación, implementación, revisión y verificación de software. Definí la lógica de orquestación, las responsabilidades de los agentes, los límites de ejecución y los controles de calidad, y posteriormente apliqué la arquitectura a un proceso real de desarrollo.",
);

export const aseoDisclaimer = text(
  "Interactive architecture demonstration — simulated execution",
  "Demostración interactiva de la arquitectura — ejecución simulada",
);


export const aseoTags = [
  "Applied AI Engineering", "Multi-Agent Systems", "Agentic Workflows",
  "AI Orchestration", "Context Engineering", "Developer Tooling",
  "Software Architecture", "Automated QA", "CI/CD", "Playwright", "TypeScript", "Next.js",
] as const;

export type AseoAgent = {
  id: string;
  name: AseoText;
  role: AseoText;
  summary: AseoText;
  purpose: AseoText;
  responsibilities: AseoText[];
  input: AseoText;
  output: AseoText;
  permissions: AseoText;
  tools: AseoText;
  decisionAuthority: AseoText;
  handoffDestination: AseoText;
  failureBehavior: AseoText;
};

export const aseoAgents: AseoAgent[] = [
  {
    id: "orchestrator",
    name: text("Orchestrator / Router", "Orquestador / Enrutador"),
    role: text("Coordination", "Coordinación"),
    summary: text("Keeps the workflow moving without substituting for human authorization.", "Coordina el proceso sin sustituir la autorización humana."),
    purpose: text("Route bounded tasks and enforce handoff order.", "Distribuir tareas acotadas y hacer cumplir el orden de entrega."),
    responsibilities: [text("Classify the request and distribute relevant context.", "Clasificar la solicitud y distribuir el contexto pertinente."), text("Track verdicts, retries and escalation boundaries.", "Dar seguimiento a dictámenes, reintentos y límites de escalamiento.")],
    input: text("Human request, constraints and current workflow state.", "Solicitud humana, restricciones y estado actual del proceso."),
    output: text("Scoped assignments and an integration or escalation decision.", "Asignaciones acotadas y una decisión de integración o escalamiento."),
    permissions: text("Coordinate approved work; cannot grant human consent.", "Coordinar trabajo aprobado; no puede otorgar consentimiento humano."),
    tools: text("Task state, agent delegation and repository status.", "Estado de tareas, delegación de agentes y estado del repositorio."),
    decisionAuthority: text("Choose the next allowed workflow transition.", "Elegir la siguiente transición permitida del proceso."),
    handoffDestination: text("Architect, Builder, Reviewer or human owner.", "Arquitecto, Implementador, Revisor o responsable humano."),
    failureBehavior: text("Stop or escalate when a gate fails or retries are exhausted.", "Detener o escalar cuando falla una condición o se agotan los reintentos."),
  },
  {
    id: "architect",
    name: text("Architect / Auditor", "Arquitecto / Auditor"),
    role: text("Planning and constraints", "Planificación y restricciones"),
    summary: text("Turns a request into a bounded plan with testable acceptance criteria.", "Convierte una solicitud en un plan acotado con criterios verificables."),
    purpose: text("Ground the plan in repository facts before implementation.", "Fundamentar el plan en hechos del repositorio antes de implementar."),
    responsibilities: [text("Inspect conventions, risks and existing behavior.", "Inspeccionar convenciones, riesgos y comportamiento existente."), text("Define milestones and reproducible acceptance checks.", "Definir hitos y verificaciones de aceptación reproducibles.")],
    input: text("Scoped request and read access to relevant repository context.", "Solicitud acotada y acceso de lectura al contexto relevante del repositorio."),
    output: text("Evidence-backed plan, constraints and acceptance criteria.", "Plan respaldado por evidencia, restricciones y criterios de aceptación."),
    permissions: text("Inspect and propose; do not implement or approve changes.", "Inspeccionar y proponer; no implementar ni aprobar cambios."),
    tools: text("Repository reading, search and diagnostic commands.", "Lectura del repositorio, búsqueda y comandos de diagnóstico."),
    decisionAuthority: text("Recommend a feasible implementation path within scope.", "Recomendar una ruta de implementación viable dentro del alcance."),
    handoffDestination: text("Orchestrator, then Builder after the planning gate.", "Orquestador y después Implementador tras la condición de planificación."),
    failureBehavior: text("Report missing evidence or conflicting requirements rather than invent facts.", "Reportar evidencia faltante o requisitos contradictorios sin inventar hechos."),
  },
  {
    id: "builder",
    name: text("Builder / Engineer", "Implementador / Ingeniero"),
    role: text("Implementation", "Implementación"),
    summary: text("Implements the approved plan and supplies reproducible verification evidence.", "Implementa el plan aprobado y aporta evidencia de verificación reproducible."),
    purpose: text("Produce a scoped working change in an isolated worktree.", "Producir un cambio funcional y acotado en un worktree aislado."),
    responsibilities: [text("Implement small milestones and preserve unrelated work.", "Implementar hitos pequeños y preservar trabajo ajeno."), text("Run checks and report actual results, including failures.", "Ejecutar verificaciones y reportar resultados reales, incluidos los fallos.")],
    input: text("Approved plan, acceptance criteria and isolated task worktree.", "Plan aprobado, criterios de aceptación y worktree aislado de la tarea."),
    output: text("Patch, check results and explicit remaining limitations.", "Cambios, resultados de verificaciones y limitaciones pendientes explícitas."),
    permissions: text("Edit scoped files and run approved checks; never self-approve.", "Editar archivos dentro del alcance y ejecutar verificaciones; nunca autoaprobarse."),
    tools: text("Editor, shell, compiler, linter and test runners.", "Editor, terminal, compilador, linter y ejecutores de pruebas."),
    decisionAuthority: text("Implementation details within the approved plan.", "Detalles de implementación dentro del plan aprobado."),
    handoffDestination: text("Independent Reviewer through the Orchestrator.", "Revisor independiente a través del Orquestador."),
    failureBehavior: text("Report blocked steps; correct review findings and re-run verification.", "Reportar pasos bloqueados; corregir hallazgos y repetir verificaciones."),
  },
  {
    id: "reviewer",
    name: text("Reviewer / QA", "Revisor / QA"),
    role: text("Independent evaluation", "Evaluación independiente"),
    summary: text("Checks the actual change against the plan instead of trusting its author's report.", "Verifica el cambio real contra el plan en lugar de confiar en el reporte de su autor."),
    purpose: text("Evaluate scope, correctness and reproducible acceptance evidence.", "Evaluar alcance, corrección y evidencia de aceptación reproducible."),
    responsibilities: [text("Inspect the diff and independently repeat relevant checks.", "Inspeccionar las diferencias y repetir verificaciones pertinentes de forma independiente."), text("Issue a clear PASS or FAIL verdict with actionable findings.", "Emitir un dictamen PASS o FAIL claro con hallazgos accionables.")],
    input: text("Plan, patch, Builder report and verification artifacts.", "Plan, cambios, reporte del Implementador y artefactos de verificación."),
    output: text("Internal verdict and specific findings mapped to acceptance criteria.", "Dictamen interno y hallazgos específicos vinculados a criterios de aceptación."),
    permissions: text("Read and verify; do not silently repair or approve one's own implementation.", "Leer y verificar; no corregir silenciosamente ni aprobar una implementación propia."),
    tools: text("Diff inspection, repository search and independent test commands.", "Inspección de diferencias, búsqueda y comandos de prueba independientes."),
    decisionAuthority: text("Accept or reject the reviewed patch at the internal review gate.", "Aceptar o rechazar el cambio evaluado en la condición de revisión interna."),
    handoffDestination: text("Orchestrator for integration, correction or escalation.", "Orquestador para integración, corrección o escalamiento."),
    failureBehavior: text("Return FAIL with evidence; block progress pending correction or human decision.", "Devolver FAIL con evidencia; bloquear el avance hasta corregir o recibir una decisión humana."),
  },
];

export type WorkflowKind = "input" | "classification" | "control" | "infrastructure" | "external" | "integration" | "verification" | "human";
export const aseoWorkflowKindLabels: Record<WorkflowKind, AseoText> = {
  input: text("Input", "Entrada"),
  classification: text("Classification", "Clasificación"),
  control: text("Control", "Control"),
  infrastructure: text("Infrastructure", "Infraestructura"),
  external: text("External service", "Servicio externo"),
  integration: text("Integration", "Integración"),
  verification: text("Verification", "Verificación"),
  human: text("Human decision", "Decisión humana"),
};
export const aseoWorkflow: { id: string; kind: WorkflowKind; label: AseoText; description: AseoText }[] = [
  { id: "request", kind: "input", label: text("Human request", "Solicitud humana"), description: text("Defines the goal and authorization boundaries.", "Define el objetivo y los límites de autorización.") },
  { id: "classification", kind: "classification", label: text("Task classification", "Clasificación de tarea"), description: text("Routes the request by scope and constraints.", "Distribuye la solicitud según alcance y restricciones.") },
  { id: "criteria", kind: "control", label: text("Acceptance criteria", "Criterios de aceptación"), description: text("Makes the completion conditions explicit.", "Hace explícitas las condiciones de finalización.") },
  { id: "worktree", kind: "infrastructure", label: text("Isolated worktree", "Worktree aislado"), description: text("Separates task changes from the integration branch.", "Separa los cambios de la tarea de la rama de integración.") },
  { id: "checks", kind: "verification", label: text("Deterministic checks", "Verificaciones deterministas"), description: text("Runs lint, type checks, build and regression tests.", "Ejecuta lint, tipos, compilación y pruebas de regresión.") },
  { id: "retry", kind: "control", label: text("Correction and retry limit", "Corrección y límite de reintentos"), description: text("Bounds repeated correction attempts.", "Acota los intentos repetidos de corrección.") },
  { id: "ci", kind: "external", label: text("External CI", "CI externo"), description: text("Provides repository-hosted verification evidence.", "Proporciona evidencia de verificación alojada en el repositorio.") },
  { id: "integration", kind: "integration", label: text("Integration gate", "Condición de integración"), description: text("Requires an accepted patch and authorized integration.", "Requiere un cambio aceptado y una integración autorizada.") },
  { id: "human", kind: "human", label: text("Human escalation", "Escalamiento humano"), description: text("Resolves ambiguity, exhausted retries and authorization decisions.", "Resuelve ambigüedades, reintentos agotados y decisiones de autorización.") },
];

export type SimulationStep = { node: string; status: "active" | "pass" | "fail" | "correction" | "escalation"; label: AseoText; detail?: AseoText };

export const aseoSimulationOwners: Record<string, string | null> = {
  request: null, classification: "orchestrator", criteria: "architect",
  worktree: "builder", checks: "builder", retry: "orchestrator",
  ci: "reviewer", integration: "orchestrator", human: null,
};

export const aseoSimulationParameters = { stepDelayMs: 1800, illustrativeRetryLimit: 1 } as const;
export const aseoScenarios: { id: "success" | "correction" | "escalation"; title: AseoText; steps: SimulationStep[] }[] = [
  {
    id: "success", title: text("A — Successful delivery", "A — Entrega exitosa"),
    steps: [
      { node: "request", status: "active", label: text("Receive bounded request", "Recibir solicitud acotada") },
      { node: "architect", status: "pass", label: text("Define plan and acceptance criteria", "Definir plan y criterios de aceptación") },
      { node: "builder", status: "pass", label: text("Implement in isolated worktree", "Implementar en worktree aislado") },
      { node: "checks", status: "pass", label: text("Run deterministic verification", "Ejecutar verificación determinista") },
      { node: "reviewer", status: "pass", label: text("Independent review: PASS", "Revisión independiente: PASS") },
      { node: "integration", status: "pass", label: text("Authorized integration and external CI", "Integración autorizada y CI externo") },
    ],
  },
  {
    id: "correction", title: text("B — Review feedback and correction", "B — Hallazgos de revisión y corrección"),
    steps: [
      { node: "builder", status: "active", label: text("Submit implementation for review", "Entregar implementación para revisión") },
      { node: "reviewer", status: "fail", label: text("Reviewer: FAIL with specific findings", "Revisor: FAIL con hallazgos específicos"), detail: text("Illustrative finding: a required field is not validated. Add validation and a regression test before re-review.", "Hallazgo ilustrativo: un campo obligatorio no se valida. Agrega validación y una prueba de regresión antes de repetir la revisión.") },
      { node: "orchestrator", status: "correction", label: text("Route feedback to Builder", "Enviar hallazgos al Implementador") },
      { node: "builder", status: "correction", label: text("Correct the reported issues", "Corregir los problemas reportados"), detail: text("Illustrative correction: validate the required field and add the missing regression test; then repeat verification.", "Corrección ilustrativa: validar el campo obligatorio y agregar la prueba de regresión faltante y luego repetir las verificaciones.") },
      { node: "checks", status: "pass", label: text("Re-run verification", "Repetir verificaciones") },
      { node: "reviewer", status: "pass", label: text("Independent re-review: PASS", "Nueva revisión independiente: PASS") },
      { node: "integration", status: "pass", label: text("Proceed to authorized integration", "Continuar a integración autorizada") },
    ],
  },
  {
    id: "escalation", title: text("C — Retry limit and human escalation", "C — Límite de reintentos y escalamiento humano"),
    steps: [
      { node: "checks", status: "fail", label: text("Verification fails", "Falla la verificación") },
      { node: "builder", status: "correction", label: text("Attempt scoped corrections", "Intentar correcciones acotadas") },
      { node: "checks", status: "fail", label: text("Verification still fails", "La verificación sigue fallando") },
      { node: "retry", status: "fail", label: text("Configured retry limit reached", "Se alcanza el límite configurado de reintentos") },
      { node: "human", status: "escalation", label: text("HUMAN ESCALATION — no integration", "ESCALAMIENTO HUMANO — sin integración") },
    ],
  },
];

export const aseoSimulationUi = {
  disclaimer: aseoDisclaimer,
  scenario: text("Scenario", "Escenario"),
  previous: text("Previous step", "Paso anterior"),
  stage: text("Current stage", "Etapa actual"),
  activeAgent: text("Active agent", "Agente activo"),
  responsibility: text("Responsibility", "Responsabilidad"),
  review: text("Review status", "Estado de revisión"),
  reviewPending: text("Not reviewed", "Sin revisión"),
  reviewFail: text("FAIL — correction required", "FAIL — requiere corrección"),
  reviewPass: text("PASS — internally accepted", "PASS — aceptado internamente"),
  retries: text("Correction attempts / retry limit", "Intentos de corrección / límite de reintentos"),
  parameters: text("Illustrative parameters: one correction attempt before escalation in scenario C. Playback timing does not represent measured execution time.", "Parámetros ilustrativos: un intento de corrección antes del escalamiento en el escenario C. El tiempo de reproducción no representa un tiempo de ejecución medido."),
  log: text("Simulated event log", "Registro de eventos simulados"),
  paused: text("Paused", "En pausa"),
  running: text("Running", "En ejecución"),
  noAgent: text("Human decision — no active AI agent", "Decisión humana — sin agente de IA activo"),
  humanInput: text("Request, constraints or unresolved findings.", "Solicitud, restricciones o hallazgos pendientes."),
  humanOutput: text("Authorized direction or an escalation decision; no automatic integration.", "Dirección autorizada o decisión de escalamiento; sin integración automática."),
  progress: text("Scenario progress", "Avance del escenario"),
  statusActive: text("In progress", "En proceso"),
  statusPass: text("PASS", "PASS"),
  statusFail: text("FAIL", "FAIL"),
  statusCorrection: text("Correction", "Corrección"),
  statusEscalation: text("Human escalation — stopped", "Escalamiento humano — detenido"),
  play: text("Play simulation", "Reproducir simulación"),
  pause: text("Pause simulation", "Pausar simulación"),
  reset: text("Reset simulation", "Reiniciar simulación"),
  next: text("Next step", "Siguiente paso"),
  speed: text("Playback speed", "Velocidad de reproducción"),
  status: text("Simulation status", "Estado de simulación"),
  step: text("Step", "Paso"),
  complete: text("Simulation complete", "Simulación completada"),
  reducedMotion: text("Reduced motion: advance one step at a time.", "Movimiento reducido: avanza un paso a la vez."),
};

export const aseoMetrics: { id: string; value: string; label: AseoText; evidenceClass: EvidenceClass }[] = [
  { id: "agents", value: "4", label: text("Defined agent roles", "Roles de agentes definidos"), evidenceClass: "architecture-design" },
  { id: "verdicts", value: "4", label: text("Internal review verdicts: PASS", "Dictámenes de revisión interna: PASS"), evidenceClass: "aseo-reported" },
  { id: "criteria", value: "19/19", label: text("Acceptance criteria per review", "Criterios de aceptación por revisión"), evidenceClass: "aseo-reported" },
  { id: "pre-merge", value: "167/167", label: text("Pre-merge E2E tests", "Pruebas E2E antes de integrar"), evidenceClass: "verified-github" },
  { id: "post-merge", value: "167/167", label: text("Post-merge E2E tests", "Pruebas E2E después de integrar"), evidenceClass: "verified-github" },
  { id: "files", value: "21", label: text("Changed files", "Archivos modificados"), evidenceClass: "verified-github" },
  { id: "commits", value: "4", label: text("Commits", "Commits"), evidenceClass: "verified-github" },
  { id: "additions", value: "+1,460", label: text("Lines added", "Líneas agregadas"), evidenceClass: "verified-github" },
  { id: "deletions", value: "−465", label: text("Lines removed", "Líneas eliminadas"), evidenceClass: "verified-github" },
];

export const aseoPullRequest = {
  number: 31,
  url: "https://github.com/jgazcagtz/jorge-gasca-portfolio/pull/31",
  merged: true,
  changedFiles: 21,
  commits: 4,
  additions: 1460,
  deletions: 465,
  evidenceClass: "verified-github" as const,
};

export const aseoCiRuns = [
  { number: 68, runId: "51251740215", jobId: "158312552118", event: "pull_request", commit: "a1a3006", conclusion: "success", passed: 167, duration: "2.3m", url: "https://github.com/jgazcagtz/jorge-gasca-portfolio/actions/runs/51251740215", jobUrl: "https://github.com/jgazcagtz/jorge-gasca-portfolio/actions/runs/51251740215/job/158312552118", evidenceClass: "verified-github" },
  { number: 69, runId: "51252432719", jobId: "158314785704", event: "push", commit: "d7d253a", conclusion: "success", passed: 167, duration: "2.0m", url: "https://github.com/jgazcagtz/jorge-gasca-portfolio/actions/runs/51252432719", jobUrl: "https://github.com/jgazcagtz/jorge-gasca-portfolio/actions/runs/51252432719/job/158314785704", evidenceClass: "verified-github" },
] as const;

export const aseoBrowserDistribution = [
  { browser: "Chromium", count: 163 },
  { browser: "firefox-smoke", count: 2 },
  { browser: "webkit-smoke", count: 2 },
] as const;

export const aseoCaveats = [
  text("The browser majority is Chromium: 163 Chromium tests plus 2 firefox-smoke and 2 webkit-smoke tests. This is not full cross-browser coverage.", "La mayoría corresponde a Chromium: 163 pruebas de Chromium, 2 firefox-smoke y 2 webkit-smoke. No es cobertura completa entre navegadores."),
  text("The two runs total 334 executions of the same 167-test suite, not 334 unique tests.", "Las dos ejecuciones suman 334 ejecuciones de la misma suite de 167 pruebas, no 334 pruebas únicas."),
  text("E2E duration is not total development time or total CI time.", "La duración E2E no es el tiempo total de desarrollo ni el tiempo total de CI."),
  text("The four PASS verdicts are internal ASEO reviews, not GitHub approvals. The 19/19 criteria apply per review; they are not 76 unique criteria.", "Los cuatro dictámenes PASS son revisiones internas de ASEO, no aprobaciones de GitHub. Los 19/19 criterios corresponden a cada revisión; no son 76 criterios únicos."),
  text("The historical vulnerability reduction from 18 to 0 is PR-reported only; it is not independently reproduced here.", "La reducción histórica de vulnerabilidades de 18 a 0 solo se reporta en el PR; no se reproduce de forma independiente aquí."),
  text("M7 optimization was reverted after inconclusive measurements; no performance improvement is claimed.", "La optimización M7 se revirtió tras mediciones inconclusas; no se afirma una mejora de rendimiento."),
];

export const aseoEvidenceBuckets = [
  {
    id: "verified", title: text("Verified", "Verificado"),
    items: [
      text("Successful PR merge", "Integración exitosa del PR"),
      text("CI #68", "CI #68"), text("CI #69", "CI #69"),
      text("167 pre-merge E2E", "167 pruebas E2E antes de integrar"),
      text("167 post-merge E2E", "167 pruebas E2E después de integrar"),
      text("Repository change statistics", "Estadísticas de cambios del repositorio"),
      text("Verified browser distribution", "Distribución de navegadores verificada"),
      text("Automated regression tests", "Pruebas automatizadas de regresión"),
    ],
  },
  {
    id: "reported", title: text("Reported by ASEO implementation", "Reportado por la implementación de ASEO"),
    items: [
      text("4 internal review verdicts", "4 dictámenes de revisión interna"),
      text("19/19 per review", "19/19 por revisión"),
      text("Review independence", "Independencia de revisión"),
      text("Fail-closed behavior", "Bloqueo ante fallos"),
      text("Diff re-hashing", "Recálculo de hashes de diferencias"),
      text("Historical audit reduction 18→0", "Reducción histórica de auditoría 18→0"),
      text("Historical screenshot comparisons", "Comparaciones históricas de capturas"),
      text("Historical layout measurements", "Mediciones históricas de distribución visual"),
    ],
  },
  {
    id: "unmeasured", title: text("Unmeasured", "No medido"),
    items: [
      text("Development time savings", "Ahorro de tiempo de desarrollo"),
      text("Engineering cost reductions", "Reducción de costos de ingeniería"),
      text("Token cost savings", "Ahorro de costos de tokens"),
      text("Search ranking improvements", "Mejoras de posicionamiento en buscadores"),
      text("Recruiter conversion improvements", "Mejoras de conversión de reclutadores"),
      text("Productivity multipliers", "Multiplicadores de productividad"),
      text("Complete autonomous execution", "Ejecución completamente autónoma"),
      text("Comparative performance vs alternative workflows", "Rendimiento comparativo frente a procesos alternativos"),
    ],
  },
];

export const aseoMilestones = [
  { id: "M1", title: text("Repository grounding", "Fundamentación en el repositorio"), body: text("Establish the existing application, constraints and evidence boundaries before proposing changes.", "Establecer la aplicación existente, las restricciones y los límites de evidencia antes de proponer cambios.") },
  { id: "M2", title: text("Scoped planning", "Planificación acotada"), body: text("Translate the request into acceptance criteria and bounded implementation steps.", "Traducir la solicitud en criterios de aceptación y pasos de implementación acotados.") },
  { id: "M3", title: text("Isolated implementation", "Implementación aislada"), body: text("Use a task worktree to separate implementation from the integration branch.", "Usar un worktree de tarea para separar la implementación de la rama de integración.") },
  { id: "M4", title: text("Independent review", "Revisión independiente"), body: text("Route the patch and evidence to a separate reviewing role. Internal review independence is implementation-reported.", "Enviar los cambios y la evidencia a un rol de revisión separado. La independencia de revisión interna es reportada por la implementación.") },
  { id: "M5", title: text("Correction and verification", "Corrección y verificación"), body: text("Turn actionable findings into bounded corrections and repeat deterministic checks before a new verdict.", "Convertir hallazgos accionables en correcciones acotadas y repetir verificaciones deterministas antes de un nuevo dictamen.") },
  { id: "M6", title: text("Integration and external CI", "Integración y CI externo"), body: text("PR #31 and CI #68/#69 provide public evidence of integration and passing regression checks.", "El PR #31 y CI #68/#69 aportan evidencia pública de integración y verificaciones de regresión aprobadas.") },
  { id: "M7", title: text("Reverted optimization", "Optimización revertida"), body: aseoCaveats[5] },
  { id: "security", title: text("Security audit boundary", "Límite de la auditoría de seguridad"), body: text("Worktree isolation is a version-control boundary, not a security sandbox: role permissions, secret-pattern exclusions and read-only review operate alongside it.", "El aislamiento con worktrees es un límite de control de versiones, no un entorno aislado de seguridad: se complementa con permisos por rol, la exclusión de patrones de secretos y una revisión de solo lectura.") },
];

export const aseoDeepDive = [
  { id: "specialization", title: text("Why four specialized agents", "Por qué cuatro agentes especializados"), body: text("Planning, implementation, review and coordination require different responsibilities. Four roles make these boundaries explicit without treating every workflow element as an agent. The author of a patch does not supply its final internal verdict.", "La planificación, implementación, revisión y coordinación requieren responsabilidades distintas. Cuatro roles hacen explícitos esos límites sin tratar cada elemento del proceso como un agente. El autor de un cambio no emite su dictamen interno final.") },
  { id: "context", title: text("Context distribution and structured handoffs", "Distribución de contexto y entregas estructuradas"), body: text("Each handoff carries the scoped request, repository facts, acceptance criteria and relevant evidence. Context engineering means distributing what a role needs while retaining constraints and unresolved findings; it does not guarantee perfect recall.", "Cada entrega incluye la solicitud acotada, hechos del repositorio, criterios de aceptación y evidencia pertinente. La ingeniería de contexto distribuye lo que cada rol necesita conservando restricciones y hallazgos pendientes; no garantiza memoria perfecta.") },
  { id: "isolation", title: text("Worktree isolation", "Aislamiento con worktrees"), body: text("A task worktree separates in-progress changes from the integration branch. It is a source-control boundary, not a security sandbox. Existing work and sensitive files still require explicit protection and human authorization.", "Un worktree de tarea separa los cambios en proceso de la rama de integración. Es un límite de control de versiones, no un entorno aislado de seguridad. El trabajo existente y los archivos sensibles aún requieren protección explícita y autorización humana.") },
  { id: "criteria", title: text("Acceptance-driven execution", "Ejecución guiada por criterios de aceptación"), body: text("The plan names observable completion conditions and commands before implementation starts. The Builder reports actual command results and the Reviewer evaluates the diff against those conditions rather than accepting a narrative alone.", "El plan define condiciones observables y comandos antes de iniciar la implementación. El Implementador reporta resultados reales y el Revisor evalúa las diferencias contra esas condiciones en lugar de aceptar solo una explicación.") },
  { id: "routing", title: text("Model routing as a concept", "Enrutamiento de modelos como concepto"), body: text("Different tasks may call for different reasoning and tool capabilities. Routing is discussed here as an architectural concept only: no specific provider configuration, pricing, token allocation or comparative model performance is asserted.", "Distintas tareas pueden requerir capacidades diferentes de razonamiento y herramientas. El enrutamiento se presenta solo como concepto arquitectónico: no se afirma una configuración de proveedor, precios, asignaciones de tokens ni rendimiento comparativo de modelos.") },
  { id: "verdicts", title: text("Verdict-driven control and bounded retries", "Control por dictámenes y reintentos acotados"), body: text("A FAIL verdict returns specific findings to the Builder, followed by correction, re-verification and another independent review. Exhausted retries or unresolved ambiguity require human escalation rather than automatic integration. Fail-closed behavior and diff re-hashing are implementation-reported controls, not independently established by a passing CI run.", "Un dictamen FAIL devuelve hallazgos específicos al Implementador, seguido de corrección, nueva verificación y otra revisión independiente. Los reintentos agotados o ambigüedades requieren escalamiento humano, no integración automática. El bloqueo ante fallos y el recálculo de hashes son controles reportados por la implementación, no demostrados de forma independiente por un CI aprobado.") },
  { id: "verification", title: text("Deterministic checks and external CI", "Verificaciones deterministas y CI externo"), body: text("Lint, type checks, builds and regression tests complement AI evaluation; neither replaces the other. External CI checks repository revisions independently of an agent's prose report, but a green run proves only the assertions that its checks actually exercise.", "Lint, tipos, compilación y pruebas de regresión complementan la evaluación por IA; ninguno sustituye al otro. El CI externo verifica revisiones del repositorio independientemente del reporte de un agente, pero una ejecución aprobada solo demuestra las condiciones que sus verificaciones ejercitan.") },
  { id: "humans", title: text("Where humans remain necessary", "Dónde siguen siendo necesarias las personas"), body: text("People define goals, authorize sensitive actions, resolve ambiguous requirements and accept delivery risk. Human review remains necessary for product intent, security decisions and judgments beyond the test suite. No complete autonomous execution is claimed.", "Las personas definen objetivos, autorizan acciones sensibles, resuelven requisitos ambiguos y aceptan las decisiones de entrega. La revisión humana sigue siendo necesaria para intención de producto, seguridad y juicios fuera de la suite de pruebas. No se afirma ejecución completamente autónoma.") },
  { id: "future", title: text("Limitations and future work", "Limitaciones y trabajo futuro"), body: text("Broader browser coverage, reproducible control audits and comparative workflow measurements would strengthen the evidence. Time, cost, search visibility and recruiting outcomes remain unmeasured. Inconclusive optimization measurements were not converted into a performance claim.", "Una cobertura más amplia de navegadores, auditorías reproducibles de controles y mediciones comparativas fortalecerían la evidencia. Tiempo, costos, visibilidad en buscadores y resultados de reclutamiento siguen sin medirse. Las mediciones inconclusas de optimización no se convirtieron en una afirmación de rendimiento.") },
];

export const aseoGlossary = [
  { term: "Multi-Agent Systems", definition: text("Multiple specialized agents coordinating toward a bounded goal.", "Varios agentes especializados que se coordinan hacia un objetivo acotado.") },
  { term: "Orchestrator–Workers", definition: text("A coordinating role distributes work to roles with narrower responsibilities.", "Un rol coordinador distribuye trabajo a roles con responsabilidades más acotadas.") },
  { term: "Evaluator–Optimizer", definition: text("An evaluation-and-correction loop, bounded by explicit stopping conditions.", "Un ciclo de evaluación y corrección acotado por condiciones explícitas de detención.") },
  { term: "Agentic Workflows", definition: text("Tool-assisted steps with explicit state, handoffs and execution boundaries.", "Pasos asistidos por herramientas con estado, entregas y límites de ejecución explícitos.") },
  { term: "Context Engineering", definition: text("Selecting and structuring the facts, constraints and evidence a role needs.", "Seleccionar y estructurar hechos, restricciones y evidencia que necesita un rol.") },
  { term: "Model Routing", definition: text("Assigning tasks according to needed capabilities; a concept, not a model-performance claim.", "Asignar tareas según las capacidades necesarias; un concepto, no una afirmación de rendimiento de modelos.") },
  { term: "Tool Use", definition: text("Interacting with repository and verification tools within authorized permissions.", "Interactuar con herramientas del repositorio y de verificación dentro de los permisos autorizados.") },
  { term: "Human-in-the-Loop", definition: text("Keeping people responsible for authorization, ambiguity and consequential decisions.", "Mantener a las personas a cargo de autorización, ambigüedades y decisiones de impacto.") },
  { term: "Deterministic Verification", definition: text("Repeatable checks with explicit assertions, complementing qualitative review.", "Verificaciones repetibles con condiciones explícitas que complementan la revisión cualitativa.") },
];

export const aseoReference = {
  url: "https://www.anthropic.com/research/building-effective-agents",
  label: text("Building effective agents — Anthropic", "Building effective agents — Anthropic"),
  note: text("Reference, not an endorsement or affiliation.", "Referencia, no un respaldo ni una afiliación."),
};

export const aseoPositioning = [
  text("Applied AI engineering", "Ingeniería aplicada de IA"),
  text("Architecture and implementation", "Arquitectura e implementación"),
  text("Evidence-aware delivery", "Entrega consciente de la evidencia"),
];

export const aseoUi = {
  eyebrow: text("Applied AI engineering / technical case study", "Ingeniería aplicada de IA / caso técnico"),
  architecture: text("Architecture", "Arquitectura"),
  selectAgent: text("Select an agent to explore its responsibilities. Arrow keys move between agent buttons.", "Selecciona un agente para explorar sus responsabilidades. Las flechas permiten recorrer los botones de agentes."),
  explorer: text("Agent explorer", "Explorador de agentes"),
  explorerDetails: text("Explore responsibilities and boundaries", "Explorar responsabilidades y límites"),
  simulator: text("Workflow simulator", "Simulador del proceso"),
  simulatorPending: text("Three illustrative scenarios; execution controls load near this section.", "Tres escenarios ilustrativos; los controles de ejecución cargan al acercarte a esta sección."),
  simulatedActive: text("Current simulation node", "Nodo actual de la simulación"),
  selectedAgent: text("Selected agent", "Agente seleccionado"),
  agentKind: text("Agent", "Agente"),
  ciSelect: text("Select a CI run to highlight", "Selecciona una ejecución de CI para destacar"),
  ciSelected: text("Highlighted run", "Ejecución destacada"),
  ciSuccess: text("Success", "Éxito"),
  browserSplit: text("Browser split", "Distribución de navegadores"),
  runEvidence: text("Run evidence", "Evidencia de la ejecución"),
  verification: text("Verification dashboard", "Panel de verificación"),
  evidence: text("Engineering Evidence & Verification", "Evidencia y verificación técnica"),
  milestones: text("Implementation narrative", "Narrativa de implementación"),
  engineering: text("Engineering deep dive", "Análisis técnico a fondo"),
  glossary: text("Glossary", "Glosario"),
  role: text("My Role", "Mi contribución"),
  limitations: text("Limitations", "Limitaciones"),
  technology: text("Technology", "Tecnología"),
  related: text("Related work", "Trabajo relacionado"),
  nextCase: text("Next case study", "Siguiente caso de estudio"),
  contactTitle: text("Have a software engineering challenge?", "¿Tienes un reto de ingeniería de software?"),
  contactBody: text("Let's discuss the scope, constraints and evidence your project needs.", "Conversemos sobre el alcance, las restricciones y la evidencia que necesita tu proyecto."),
  contact: text("Get in touch", "Conversemos"),
  cv: text("AI & automation CV", "CV de IA y automatización"),
  writing: text("What verified means", "Qué significa verificado"),
  desktopCaption: text("Schematic · not a screenshot", "Esquema · no es una captura de pantalla"),
  mobileCaption: text("Mobile architecture schematic · not a screenshot", "Esquema móvil de arquitectura · no es una captura de pantalla"),
  agentLegend: text("Agents: specialized decision-making roles", "Agentes: roles especializados de decisión"),
  workflowLegend: text("Workflow and infrastructure: not additional agents", "Proceso e infraestructura: no son agentes adicionales"),
  architectureAlt: text("Four specialized agents and nine workflow elements; full descriptions follow.", "Cuatro agentes especializados y nueve elementos de proceso; las descripciones completas aparecen a continuación."),
  agentDetails: text("Agent responsibilities and boundaries", "Responsabilidades y límites de los agentes"),
  workflowDetails: text("Workflow and infrastructure elements", "Elementos de proceso e infraestructura"),
  purpose: text("Purpose", "Propósito"),
  responsibilities: text("Responsibilities", "Responsabilidades"),
  input: text("Input", "Entrada"),
  output: text("Output", "Salida"),
  permissions: text("Permissions", "Permisos"),
  tools: text("Tools", "Herramientas"),
  decisionAuthority: text("Decision authority", "Autoridad de decisión"),
  handoffDestination: text("Handoff destination", "Destino de entrega"),
  failureBehavior: text("Failure behavior", "Comportamiento ante fallos"),
  browserTitle: text("Browser distribution per 167-test run", "Distribución de navegadores por ejecución de 167 pruebas"),
  browserChartAlt: text("163 Chromium, 2 Firefox smoke and 2 WebKit smoke tests per run.", "163 pruebas Chromium, 2 Firefox smoke y 2 WebKit smoke por ejecución."),
  ciTitle: text("External CI comparison", "Comparación de CI externo"),
  ciRun: text("CI run", "Ejecución de CI"),
  event: text("Event", "Evento"),
  commit: text("Commit", "Commit"),
  conclusion: text("Conclusion", "Resultado"),
  passed: text("Tests passed", "Pruebas aprobadas"),
  duration: text("E2E duration", "Duración E2E"),
  job: text("Job evidence", "Evidencia del job"),
  evidenceClass: text("Evidence class", "Clase de evidencia"),
  verifiedGithub: text("Verified on GitHub", "Verificado en GitHub"),
  architectureDesign: text("Architecture design", "Diseño de arquitectura"),
  aseoReported: text("ASEO-reported", "Reportado por ASEO"),
  unmeasured: text("Unmeasured", "No medido"),
  viewArchitecture: text("Explore architecture", "Explorar arquitectura"),
  viewVerification: text("Inspect verification", "Consultar verificación"),
  viewPr: text("View PR #31", "Ver PR #31"),
  viewCi: text("View CI evidence", "Ver evidencia de CI"),
  externalLink: text("Opens in a new tab", "Abre en una pestaña nueva"),
};

export const aseoHero = {
  tags: aseoTags,
  ctas: [
    { label: aseoUi.viewArchitecture, href: "#architecture", external: false },
    { label: aseoUi.viewVerification, href: "#verification", external: false },
    { label: aseoUi.viewPr, href: aseoPullRequest.url, external: true },
    { label: aseoUi.viewCi, href: aseoCiRuns[0].url, external: true },
  ],
};
