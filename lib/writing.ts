import type { Locale } from "@/lib/site";

export type WritingSection = {
  heading?: string;
  /** Paragraph text. `[label](href)` inline links are rendered by the page. */
  paragraphs: string[];
};

export type LocalizedWritingPost = {
  title: string;
  dek: string;
  seoTitle: string;
  seoDescription: string;
  sections: WritingSection[];
};

export type WritingPost = {
  slug: string;
  /** Publication date when known; posts without a known date must omit it. */
  date?: string;
  copy: Record<Locale, LocalizedWritingPost>;
};

export const writingUiCopy = {
  en: {
    eyebrow: "Writing",
    title: "Notes from shipping product and automation.",
    intro:
      "Short, practical notes on product delivery, GTM systems, and AI automation. Everything here reflects what I actually built, shipped, or verified — no invented numbers.",
    readPost: "Read note",
    published: "Published",
    by: "By",
    back: "All writing",
  },
  es: {
    eyebrow: "Escritos",
    title: "Notas de entregar producto y automatización.",
    intro:
      "Notas breves y prácticas sobre entrega de producto, sistemas GTM y automatización con IA. Todo lo que aparece aquí refleja lo que construí, publiqué o verifiqué; sin números inventados.",
    readPost: "Leer nota",
    published: "Publicado",
    by: "Por",
    back: "Todos los escritos",
  },
} as const;

export const writingPosts: WritingPost[] = [
  {
    slug: "what-verified-means",
    date: "2026-10-17",
    copy: {
      en: {
        title: "What verified means when I ship an automation",
        dek: "The most useful word in my portfolio is also the easiest to abuse. Here is how I scope it, case by case.",
        seoTitle: "What verified means when I ship | Jorge Gasca",
        seoDescription:
          "How Jorge Gasca applies the verified label in his portfolio: which checks count, which claims stay out, and why honest limits make automation work easier to trust.",
        sections: [
          {
            paragraphs: [
              "Every case study in this portfolio carries a stage label like Live MVP, Live pilot, or Simulated POC, and some results are introduced as verified. Those words do specific work. This note explains how I use them — as a scoped description of what was checked in each case, not as a blanket claim about every result I have shipped.",
              "When a case says a result is verified, it means what that case describes: the specific journey, the screens, and the checks I actually ran. If a case does not state a check, I do not claim it.",
            ],
          },
          {
            heading: "Verification is scoped, not universal",
            paragraphs: [
              "Verification is per case. In the [MiniTiendAI case study](/work/minitiendai), for example, the checked journey covers store creation and the storefront flows on desktop and mobile, with the walkthrough labeled as a synthetic demo. That is the scope — it does not extend to a merchant's real orders or revenue.",
            ],
          },
          {
            heading: "What verified does not mean",
            paragraphs: [
              "The exclusions matter more than the inclusions. Opening a WhatsApp link does not confirm a message was delivered. A payment link loading does not confirm a settled charge — the [PizzaGo case](/work/pizzago) hands payments to provider links and states that limit explicitly. A demo with seed data does not confirm a merchant's orders. Those claims stay out of the portfolio because I cannot stand behind them from my side of the handoff.",
            ],
          },
          {
            heading: "Why limitations stay visible",
            paragraphs: [
              "Automations invite optimistic claims because their failures are quiet. A workflow that silently drops an edge case still looks like a success on a dashboard. That is why every case keeps a limitations section next to the outcome: the honest list of what stayed hard is part of the result, not a footnote to it.",
            ],
          },
          {
            heading: "The checks I apply before calling something shipped",
            paragraphs: [
              "First, the happy path works on real screens, not only in a build log. Second, the failure paths either recover or report themselves. Third, someone other than me could run the flow tomorrow from the documentation I left behind.",
              "That last point is the real standard. Verified is not a badge I award a release; it is a scoped statement of what the next person can check.",
            ],
          },
        ],
      },
      es: {
        title: "Qué significa verificado cuando entrego una automatización",
        dek: "La palabra más útil de mi portafolio también es la más fácil de abusar. Así la acoto, caso por caso.",
        seoDescription:
          "Cómo aplica Jorge Gasca la etiqueta verificado en su portafolio: qué revisiones cuentan, qué afirmaciones quedan fuera y por qué los límites honestos dan confianza.",
        seoTitle: "Qué significa verificado al entregar | Jorge Gasca",
        sections: [
          {
            paragraphs: [
              "Cada caso de estudio en este portafolio lleva una etiqueta de etapa como MVP en vivo, Piloto en vivo o POC simulado, y algunos resultados se presentan como verificados. Esas palabras hacen un trabajo específico. Esta nota explica cómo las uso: como una descripción acotada de lo que se revisó en cada caso, no como una afirmación general sobre todo lo que he entregado.",
              "Cuando un caso dice que un resultado está verificado, significa lo que ese caso describe: el recorrido específico, las pantallas y las revisiones que realmente hice. Si un caso no menciona una revisión, no la afirmo.",
            ],
          },
          {
            heading: "La verificación es acotada, no universal",
            paragraphs: [
              "La verificación es por caso. En el [caso de MiniTiendAI](/es/work/minitiendai), por ejemplo, el recorrido revisado cubre la creación de tiendas y los flujos de la tienda en desktop y móvil, con el recorrido etiquetado como demo sintética. Ese es el alcance; no cubre los pedidos ni los ingresos reales de un comercio.",
            ],
          },
          {
            heading: "Lo que verificado no significa",
            paragraphs: [
              "Las exclusiones importan más que las inclusiones. Abrir un enlace de WhatsApp no confirma que un mensaje se entregó. Que cargue un enlace de pago no confirma una cobranza liquidada: el [caso de PizzaGo](/es/work/pizzago) delega los pagos a enlaces del proveedor y lo declara como límite. Una demo con datos semilla no confirma los pedidos de un comercio. Esas afirmaciones quedan fuera del portafolio porque no puedo sostenerlas desde mi lado del handoff.",
            ],
          },
          {
            heading: "Por qué los límites quedan visibles",
            paragraphs: [
              "Las automatizaciones invitan a afirmaciones optimistas porque sus fallas son silenciosas. Un flujo que descarta un caso límite sin avisar sigue pareciendo un éxito en un dashboard. Por eso cada caso conserva una sección de limitaciones junto al resultado: la lista honesta de lo que siguió difícil es parte del resultado, no una nota al pie.",
            ],
          },
          {
            heading: "Las revisiones que aplico antes de llamar entregado algo",
            paragraphs: [
              "Primera: el camino feliz funciona en pantallas reales, no solo en el log del build. Segunda: los caminos de falla se recuperan o se reportan solos. Tercera: alguien además de mí podría ejecutar el flujo mañana con la documentación que dejé.",
              "Ese último punto es el estándar real. Verificado no es una insignia que otorgo a un release; es una declaración acotada de lo que la siguiente persona puede comprobar.",
            ],
          },
        ],
      },
    },
  },
];

export const writingSlugs = writingPosts.map((post) => post.slug);

export function getWritingPost(slug: string) {
  return writingPosts.find((post) => post.slug === slug);
}

export function writingHubPath(locale: Locale) {
  return locale === "es" ? "/es/writing" : "/writing";
}

export function writingPostPath(locale: Locale, slug: string) {
  return locale === "es" ? `/es/writing/${slug}` : `/writing/${slug}`;
}

/** Parse `[label](href)` inline links inside a writing paragraph. */
export function parseWritingLinks(
  paragraph: string,
): Array<{ kind: "text"; text: string } | { kind: "link"; label: string; href: string }> {
  const parts: Array<
    { kind: "text"; text: string } | { kind: "link"; label: string; href: string }
  > = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(paragraph)) !== null) {
    if (match.index > cursor) {
      parts.push({ kind: "text", text: paragraph.slice(cursor, match.index) });
    }
    parts.push({ kind: "link", label: match[1], href: match[2] });
    cursor = match.index + match[0].length;
  }
  if (cursor < paragraph.length) {
    parts.push({ kind: "text", text: paragraph.slice(cursor) });
  }
  return parts;
}
