import type { Locale } from "@/lib/site";

export type CaseStudySlug =
  | "zentix"
  | "hablaya"
  | "minitiendai"
  | "ordenai"
  | "zentix-office"
  | "tonalli-ai"
  | "pizzago"
  | "musas-beauty"
  | "ixeli"
  | "aseo";

export type EvidenceClassification =
  | "public-marketing"
  | "synthetic-demo"
  | "guest-runtime"
  | "simulation"
  | "illustration"
  | "diagram";

type EvidenceAssetBase = {
  id: string;
  classification: EvidenceClassification;
  captureUrl: string;
  src: string;
  viewport: { width: number; height: number };
  captureDate: string;
  privacyReviewed: true;
  alt: Record<Locale, string>;
  caption: Record<Locale, string>;
  caveat: Record<Locale, string>;
};

export type ImageEvidenceAsset = EvidenceAssetBase & {
  kind: "image";
};

export type VideoEvidenceAsset = EvidenceAssetBase & {
  kind: "video";
  poster: string;
  sources: {
    webm: string;
    mp4: string;
  };
  durationSeconds: number;
};

export type EvidenceAsset = ImageEvidenceAsset | VideoEvidenceAsset;

export type CaseStudyMedia = {
  desktop: ImageEvidenceAsset;
  mobile: ImageEvidenceAsset;
  walkthrough: VideoEvidenceAsset | null;
  secondary?: ImageEvidenceAsset[];
};

export type LocalizedCaseStudy = {
  title: string;
  seoTitle: string;
  seoDescription: string;
  stageLabel: string;
  sourceLabel: string;
  role: string;
  cardResult: string;
  summary: string;
  ownership: string;
  challenge: string;
  actions: string[];
  outcome: string;
  decisionRationale: string;
  reflection: string;
  currentStatus: string;
  limitations: string[];
  coverAlt: string;
  videoDescription: string;
  videoTranscript: string;
};

/**
 * Compact stat line rendered on the homepage work cards. Values must be real,
 * verified numbers; while a value is still a `TODO-NUMBER` placeholder it is
 * only rendered in development and never ships to production.
 */
export type CaseStudyMetric = {
  value: Record<Locale, string>;
  label: Record<Locale, string>;
};

export type CaseStudy = {
  slug: CaseStudySlug;
  featured: boolean;
  sequence: number;
  /** Withdrawn from the home work section; the case page stays reachable. */
  unlisted?: boolean;
  /** "web" groups client and internal web-development work on the home page. */
  group?: "web";
  stage:
    | "live-saas"
    | "live-edtech"
    | "live-mvp"
    | "live-pilot"
    | "simulated-poc"
    | "live-demo"
    | "live-client-site"
    | "archived-mvp"
    | "internal-tool";
  sourceVisibility: "private" | "public";
  /** Absent when there is no public URL (private tools or unavailable deployments). */
  liveUrl?: string;
  sourceUrl?: string;
  accent: "violet" | "coral" | "lime" | "orange" | "blue" | "cyan";
  stack: string[];
  metrics?: CaseStudyMetric[];
  media: CaseStudyMedia;
  copy: Record<Locale, LocalizedCaseStudy>;
};

const makeMedia = (
  config: {
    slug: CaseStudySlug;
    product: Record<Locale, string>;
    captureUrl: string;
    captureDate?: string;
    classification: EvidenceClassification;
    walkthroughClassification?: EvidenceClassification;
    /** `false` when no walkthrough video is published for this project. */
    walkthrough?: boolean;
    alt: Record<Locale, string>;
    caveat: Record<Locale, string>;
    durationSeconds: number;
  },
): CaseStudyMedia => {
  const basePath = `/evidence/${config.slug}/${config.slug}`;
  const common = {
    classification: config.classification,
    captureUrl: config.captureUrl,
    captureDate: config.captureDate ?? "2026-08-09",
    privacyReviewed: true as const,
    alt: config.alt,
    caveat: config.caveat,
  };

  return {
    desktop: {
      ...common,
      id: `${config.slug}-desktop`,
      kind: "image",
      src: `${basePath}-desktop.png`,
      viewport: { width: 1440, height: 900 },
      caption: {
        en: `${config.product.en} on desktop.`,
        es: `${config.product.es} en desktop.`,
      },
    },
    mobile: {
      ...common,
      id: `${config.slug}-mobile`,
      kind: "image",
      src: `${basePath}-mobile.png`,
      viewport: { width: 390, height: 693 },
      caption: {
        en: `${config.product.en} on mobile.`,
        es: `${config.product.es} en móvil.`,
      },
    },
    walkthrough:
      config.walkthrough === false
        ? null
        : {
            ...common,
            classification:
              config.walkthroughClassification ?? config.classification,
            id: `${config.slug}-walkthrough`,
            kind: "video",
            src: `${basePath}-walkthrough.webm`,
            poster: `${basePath}-desktop.png`,
            sources: {
              webm: `${basePath}-walkthrough.webm`,
              mp4: `${basePath}-walkthrough.mp4`,
            },
            durationSeconds: config.durationSeconds,
            viewport: { width: 1440, height: 900 },
            caption: {
              en: `Short walkthrough of ${config.product.en}.`,
              es: `Recorrido breve por ${config.product.es}.`,
            },
          },
  };
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "zentix",
    featured: true,
    sequence: 1,
    stage: "live-saas",
    sourceVisibility: "private",
    liveUrl: "https://zentixchatbot.cloud/",
    accent: "violet",
    metrics: [
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Conversation channels unified",
          es: "Canales de conversación unificados",
        },
      },
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "CRM record types linked to conversations",
          es: "Tipos de registro de CRM vinculados a conversaciones",
        },
      },
    ],
    stack: [
      "HTML",
      "CSS",
      "JavaScript",
      "Vercel Functions",
      "Firebase Auth",
      "Firestore",
      "AI provider APIs",
      "Webhooks",
    ],
    media: makeMedia({
      slug: "zentix",
      product: { en: "Zentix", es: "Zentix" },
      captureUrl: "https://zentixchatbot.cloud/",
      classification: "public-marketing",
      alt: {
        en: "Zentix homepage showing an AI-agent conversation and Web, WhatsApp, Telegram, and CRM connections.",
        es: "Página de Zentix con una conversación de un agente de IA y conexiones con Web, WhatsApp, Telegram y CRM.",
      },
      caveat: {
        en: "The conversation shown is a public example, not customer activity.",
        es: "La conversación mostrada es un ejemplo público, no actividad de clientes.",
      },
      durationSeconds: 20,
    }),
    copy: {
      en: {
        title: "Zentix — AI agents that keep customer context together",
        seoTitle: "Zentix — AI conversations and CRM context | Jorge Gasca",
        seoDescription:
          "How Jorge Gasca designed and built Zentix workflows for AI-assisted conversations, CRM context, and human handoff.",
        stageLabel: "Live B2B SaaS",
        sourceLabel: "Private source",
        role: "Independent product builder",
        cardResult:
          "Connected web, WhatsApp, Telegram, CRM context, and human handoff in one product flow.",
        summary:
          "Zentix gives small teams one place to handle AI-assisted conversations from the web, WhatsApp, and Telegram, then carry useful context into the CRM or a human handoff.",
        ownership:
          "I framed the product, designed the agent setup and CRM journey, built the public widget and channel connections, and handled responsive QA and release checks.",
        challenge:
          "A customer can start in one channel and continue in another. Without a shared contact record and clear handoff rules, the team loses context and the customer has to repeat the story.",
        actions: [
          "I designed a setup flow for business context, FAQs, channel connections, and response boundaries.",
          "I connected conversations with contacts, leads, deals, appointments, quotes, and notifications.",
          "I tested the widget, webhooks, authentication boundaries, and responsive dashboard behavior as one journey.",
        ],
        outcome:
          "The live product now presents agent setup, multichannel conversations, CRM follow-up, and human handoff as parts of the same customer journey rather than separate tools.",
        decisionRationale:
          "I kept public checks read-only and separated them from authenticated, account-bound actions. A public widget should never be able to trigger private CRM work without the right identity and context.",
        reflection:
          "The hardest part was not adding another channel; it was deciding which context must follow the customer. That became the organizing principle for the product.",
        currentStatus:
          "Zentix is a live B2B SaaS product. The portfolio links to the product, while the repository and account areas remain private.",
        limitations: [
          "The screenshots use public example content and do not show customer accounts, admin tools, or private conversations.",
          "A portfolio walkthrough can show the journey, but it does not prove delivery by an external messaging or AI provider.",
        ],
        coverAlt: "Zentix homepage with an AI-agent conversation and channel connections.",
        videoDescription:
          "A short walkthrough from agent setup to channel connections and CRM follow-up.",
        videoTranscript:
          "The walkthrough opens with the Zentix agent setup, moves through the available web and messaging channels, and finishes on the CRM and human-handoff parts of the customer journey. All visible information is public example content.",
      },
      es: {
        title: "Zentix — Agentes de IA que conservan el contexto del cliente",
        seoTitle: "Zentix — Conversaciones con IA y contexto CRM | Jorge Gasca",
        seoDescription:
          "Cómo Jorge Gasca diseñó y construyó en Zentix los flujos de conversaciones con IA, contexto de CRM y atención humana.",
        stageLabel: "SaaS B2B en vivo",
        sourceLabel: "Código privado",
        role: "Creador independiente de producto",
        cardResult:
          "Conecté web, WhatsApp, Telegram, contexto de CRM y transferencia humana en un solo flujo.",
        summary:
          "Zentix permite que equipos pequeños atiendan conversaciones con IA desde web, WhatsApp y Telegram, y pasen el contexto útil al CRM o a una persona.",
        ownership:
          "Definí el producto, diseñé la configuración de agentes y el recorrido del CRM, construí el widget público y las conexiones de canales, y me encargué del QA responsive y las revisiones de lanzamiento.",
        challenge:
          "Un cliente puede comenzar en un canal y continuar en otro. Sin un contacto compartido y reglas claras de transferencia, el equipo pierde el contexto y el cliente tiene que volver a explicar todo.",
        actions: [
          "Diseñé una configuración que reúne contexto del negocio, preguntas frecuentes, canales y límites de respuesta.",
          "Conecté las conversaciones con contactos, prospectos, oportunidades, citas, cotizaciones y notificaciones.",
          "Probé como un solo recorrido el widget, los webhooks, los límites de autenticación y el panel responsive.",
        ],
        outcome:
          "El producto activo presenta la configuración del agente, las conversaciones multicanal, el seguimiento en CRM y la atención humana como partes del mismo recorrido.",
        decisionRationale:
          "Mantuve las consultas públicas en modo de solo lectura y separadas de las acciones privadas de cada cuenta. Un widget público no debe activar tareas en el CRM sin identidad y contexto correctos.",
        reflection:
          "Lo más difícil no fue agregar otro canal, sino decidir qué información debe acompañar al cliente. Esa pregunta terminó organizando todo el producto.",
        currentStatus:
          "Zentix es un SaaS B2B en operación. El portafolio enlaza el producto, pero el repositorio y las áreas de cuenta permanecen privados.",
        limitations: [
          "Las imágenes usan contenido público de ejemplo; no muestran cuentas, herramientas administrativas ni conversaciones de clientes.",
          "El recorrido permite entender el producto, pero no confirma la entrega de un proveedor externo de mensajería o IA.",
        ],
        coverAlt: "Página de Zentix con una conversación de un agente de IA y conexiones de canales.",
        videoDescription:
          "Un recorrido breve desde la configuración del agente hasta los canales y el seguimiento en CRM.",
        videoTranscript:
          "El recorrido comienza con la configuración del agente de Zentix, pasa por las conexiones web y de mensajería, y termina en las partes de CRM y atención humana. Toda la información visible es contenido público de ejemplo.",
      },
    },
  },
  {
    slug: "hablaya",
    featured: false,
    sequence: 2,
    stage: "live-edtech",
    sourceVisibility: "private",
    liveUrl: "https://hablaya.cloud/",
    accent: "coral",
    metrics: [
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Languages available for practice",
          es: "Idiomas disponibles para practicar",
        },
      },
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Practice modes in the learner journey",
          es: "Modos de práctica en el recorrido de aprendizaje",
        },
      },
    ],
    stack: [
      "JavaScript",
      "HTML",
      "CSS",
      "Firebase Auth",
      "Firestore",
      "Vercel Functions",
      "AI providers",
      "Speech services",
      "PWA",
    ],
    media: makeMedia({
      slug: "hablaya",
      product: { en: "HablaYa", es: "HablaYa" },
      captureUrl: "https://hablaya.cloud/",
      classification: "public-marketing",
      alt: {
        en: "HablaYa learning page showing multilingual practice with voice and text options.",
        es: "Página de HablaYa con práctica de idiomas y opciones de voz y texto.",
      },
      caveat: {
        en: "The visible learner interface is public example content, not learner activity.",
        es: "La interfaz visible usa contenido público de ejemplo, no actividad de estudiantes.",
      },
      durationSeconds: 20,
    }),
    copy: {
      en: {
        title: "HablaYa — Language practice that stays in one place",
        seoTitle: "HablaYa — Guided language practice | Jorge Gasca",
        seoDescription:
          "How Jorge Gasca built a responsive language-learning journey across lessons, text and voice practice, vocabulary, and progress.",
        stageLabel: "Live EdTech product",
        sourceLabel: "Private source",
        role: "Independent product builder",
        cardResult:
          "Unified lessons, voice and text practice, vocabulary, games, and progress in one responsive journey.",
        summary:
          "HablaYa brings guided lessons, text and voice practice, vocabulary, games, and progress into one responsive learning journey.",
        ownership:
          "I designed the learning experience, connected the practice and content systems, built the responsive multilingual interface, and tested releases across the learner journey.",
        challenge:
          "Learners lose momentum when the lesson, conversation practice, vocabulary, and progress record feel like separate products. The experience needed a clear loop from learning something to using it.",
        actions: [
          "I brought lessons, conversations, activities, games, vocabulary, and progress into a shared navigation model.",
          "I built multilingual, responsive, and installable web-app behavior for practice across devices.",
          "I added review boundaries around generated course and audio material before it can be treated as finished content.",
        ],
        outcome:
          "The live product gives learners a clearer path from a lesson into practice and back to saved progress, with text and voice available from the same experience.",
        decisionRationale:
          "I kept chat and voice interactions in the foreground while secondary work runs without blocking the learner. Practice feels broken if the interface makes someone wait without useful feedback.",
        reflection:
          "Building HablaYa reinforced that a learning product is not a content library. The useful product is the practice loop and the confidence to take the next turn.",
        currentStatus:
          "HablaYa is a live EdTech product. Its current production repository is private.",
        limitations: [
          "Portfolio media uses public example screens and does not include learner accounts, conversations, or progress records.",
          "Authenticated chat delivery and real-device microphone quality require separate testing and are not demonstrated by these public captures.",
        ],
        coverAlt: "HablaYa learning page with multilingual practice and voice and text options.",
        videoDescription:
          "A short learner journey from a lesson into practice and feedback.",
        videoTranscript:
          "The walkthrough starts on a HablaYa learning activity, moves into text and voice practice, and ends with the feedback and progress areas that help the learner choose what to do next. The screens use public example content.",
      },
      es: {
        title: "HablaYa — Práctica de idiomas en un solo recorrido",
        seoTitle: "HablaYa — Práctica guiada de idiomas | Jorge Gasca",
        seoDescription:
          "Cómo Jorge Gasca construyó un recorrido responsive para aprender idiomas con lecciones, práctica por texto y voz, vocabulario y progreso.",
        stageLabel: "Producto EdTech en vivo",
        sourceLabel: "Código privado",
        role: "Creador independiente de producto",
        cardResult:
          "Unifiqué lecciones, práctica por voz y texto, vocabulario, juegos y progreso en un recorrido responsive.",
        summary:
          "HablaYa reúne lecciones guiadas, práctica por texto y voz, vocabulario, juegos y progreso en una experiencia que funciona en distintos dispositivos.",
        ownership:
          "Diseñé la experiencia de aprendizaje, conecté los sistemas de práctica y contenido, construí la interfaz multilingüe y responsive, y probé los lanzamientos desde el punto de vista del estudiante.",
        challenge:
          "Se pierde el ritmo cuando la lección, la conversación, el vocabulario y el progreso parecen productos separados. Hacía falta un ciclo claro entre aprender algo y ponerlo en práctica.",
        actions: [
          "Organicé lecciones, conversaciones, actividades, juegos, vocabulario y progreso dentro de una navegación común.",
          "Construí una experiencia multilingüe, responsive e instalable para practicar en distintos dispositivos.",
          "Agregué revisiones para que el contenido y el audio generados no se presenten como terminados antes de ser evaluados.",
        ],
        outcome:
          "El producto activo ofrece un camino más claro de la lección a la práctica y de regreso al progreso guardado, con texto y voz dentro de la misma experiencia.",
        decisionRationale:
          "Mantuve el chat y la voz como tareas principales mientras los procesos secundarios trabajan sin bloquear la pantalla. La práctica pierde sentido si la interfaz deja esperando al estudiante sin explicar qué ocurre.",
        reflection:
          "HablaYa me confirmó que un producto educativo no es una biblioteca de contenido. El valor está en el ciclo de práctica y en darle al estudiante confianza para intentar el siguiente turno.",
        currentStatus:
          "HablaYa es un producto EdTech en operación. El repositorio de la versión actual es privado.",
        limitations: [
          "Los medios del portafolio usan pantallas públicas de ejemplo; no incluyen cuentas, conversaciones ni registros de progreso de estudiantes.",
          "La entrega del chat autenticado y la calidad del micrófono en dispositivos reales requieren pruebas aparte y no se demuestran con estas capturas.",
        ],
        coverAlt: "Página de HablaYa con práctica de idiomas y opciones de voz y texto.",
        videoDescription:
          "Un recorrido breve desde una lección hasta la práctica y la retroalimentación.",
        videoTranscript:
          "El recorrido comienza en una actividad de HablaYa, pasa a la práctica por texto y voz, y termina en las áreas de retroalimentación y progreso que ayudan a elegir el siguiente paso. Las pantallas usan contenido público de ejemplo.",
      },
    },
  },
  {
    slug: "minitiendai",
    featured: true,
    sequence: 3,
    stage: "live-mvp",
    sourceVisibility: "private",
    liveUrl: "https://minitiendai.com/",
    accent: "lime",
    metrics: [
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Store creation paths for owners",
          es: "Caminos de creación de tienda para dueños",
        },
      },
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Steps from catalog to WhatsApp order",
          es: "Pasos del catálogo al pedido por WhatsApp",
        },
      },
    ],
    stack: [
      "HTML",
      "CSS",
      "JavaScript",
      "Firebase Auth",
      "Firestore",
      "Storage",
      "Vercel Functions",
      "WhatsApp",
    ],
    media: {
      ...makeMedia({
        slug: "minitiendai",
        product: { en: "MiniTiendAI", es: "MiniTiendAI" },
        captureUrl: "https://minitiendai.com/",
        classification: "public-marketing",
        walkthroughClassification: "synthetic-demo",
        alt: {
          en: "MiniTiendAI homepage explaining how small businesses can create an online store and receive WhatsApp orders.",
          es: "Página principal de MiniTiendAI que explica cómo crear una tienda en línea y recibir pedidos por WhatsApp.",
        },
        caveat: {
          en: "The homepage is public; any store, products, cart, and order shown in the walkthrough are synthetic demo content.",
          es: "La página principal es pública; la tienda, los productos, el carrito y el pedido del recorrido son datos de demostración.",
        },
        durationSeconds: 24.08,
      }),
      secondary: [
        {
          id: "minitiendai-demo-store",
          kind: "image",
          classification: "synthetic-demo",
          captureUrl: "https://minitiendai.com/store.html?demo=restaurant",
          src: "/evidence/minitiendai/minitiendai-demo-store.png",
          viewport: { width: 1440, height: 900 },
          captureDate: "2026-08-09",
          privacyReviewed: true,
          alt: {
            en: "Synthetic MiniTiendAI restaurant demo with menu categories, products, cart controls, and a WhatsApp order action.",
            es: "Demo ficticia de un restaurante en MiniTiendAI con categorías, productos, carrito y una acción para pedir por WhatsApp.",
          },
          caption: {
            en: "Public synthetic demo store.",
            es: "Tienda pública con datos de demostración.",
          },
          caveat: {
            en: "The restaurant name, products, prices, and order are synthetic.",
            es: "El restaurante, los productos, los precios y el pedido son ficticios.",
          },
        },
      ],
    },
    copy: {
      en: {
        title: "MiniTiendAI — A simpler path from idea to online store",
        seoTitle: "MiniTiendAI — Store creation and WhatsApp orders | Jorge Gasca",
        seoDescription:
          "How Jorge Gasca led MiniTiendAI product development for store creation, responsive shopping, cart, and WhatsApp ordering.",
        stageLabel: "Live MVP",
        sourceLabel: "Private source",
        role: "Product Development Manager",
        cardResult:
          "Shipped a responsive storefront flow that turns a catalog and cart into a WhatsApp order.",
        summary:
          "MiniTiendAI helps a small business create a shareable store or menu, organize products, and turn a cart into a WhatsApp order without setting up a large commerce platform.",
        ownership:
          "As Product Development Manager from March 2024 to May 2025, I led the creation journeys, storefront UX, product data, commerce handoffs, QA, and release checks.",
        challenge:
          "A first-time seller needs to go from a business idea to a useful storefront without learning a complicated dashboard or depending on AI generation for every step.",
        actions: [
          "I brought AI-assisted, template, manual, and import-based creation into one product journey.",
          "I designed the storefront themes, catalog, cart, ordering flow, and image fallbacks for desktop and mobile.",
          "I kept manual editing available when generation was unavailable or produced something the owner did not want.",
          "I tested authentication, store ownership, saved dashboard state, and the handoff from cart to WhatsApp.",
        ],
        outcome:
          "The live MVP now offers several ways to create a store, lets the owner preview and edit it, and gives shoppers a mobile-friendly path from catalog to WhatsApp.",
        decisionRationale:
          "I treated AI generation as an accelerator, not a gate. A merchant can still create and edit a useful store when generation is unavailable or the first result is not right.",
        reflection:
          "The most useful automation was the one that shortened setup without taking control away from the owner. That balance shaped both the creation flow and the editing tools.",
        currentStatus:
          "MiniTiendAI is a live MVP with private source. The homepage is the primary portfolio image; the restaurant storefront is a separate public demo with synthetic data.",
        limitations: [
          "The portfolio does not show owner, admin, or customer account data.",
          "WhatsApp and provider-hosted payment links are external handoffs; opening a link does not confirm message delivery or payment settlement.",
        ],
        coverAlt: "MiniTiendAI homepage with its online-store and WhatsApp-ordering message.",
        videoDescription:
          "A short path from the MiniTiendAI homepage into a demo store, cart, and WhatsApp handoff.",
        videoTranscript:
          "The walkthrough begins on the MiniTiendAI homepage, opens the public synthetic restaurant store, adds a demo item to the cart, and reaches the WhatsApp order handoff without sending a message. The restaurant, products, prices, and cart are all demo data.",
      },
      es: {
        title: "MiniTiendAI — Un camino sencillo de la idea a la tienda",
        seoTitle: "MiniTiendAI — Tiendas y pedidos por WhatsApp | Jorge Gasca",
        seoDescription:
          "Cómo Jorge Gasca lideró el desarrollo de MiniTiendAI: creación de tiendas, compra responsive, carrito y pedidos por WhatsApp.",
        stageLabel: "MVP en vivo",
        sourceLabel: "Código privado",
        role: "Product Development Manager",
        cardResult:
          "Lancé un flujo responsive que convierte catálogo y carrito en un pedido por WhatsApp.",
        summary:
          "MiniTiendAI ayuda a un pequeño negocio a crear una tienda o menú compartible, ordenar sus productos y convertir el carrito en un pedido por WhatsApp sin instalar una gran plataforma de comercio.",
        ownership:
          "Como Product Development Manager de marzo de 2024 a mayo de 2025, lideré los recorridos de creación, la UX de la tienda, los datos de producto, las conexiones comerciales, el QA y las revisiones de lanzamiento.",
        challenge:
          "Quien vende por primera vez necesita pasar de una idea a una tienda útil sin aprender un panel complicado ni depender de la generación con IA para cada paso.",
        actions: [
          "Reuní en un solo recorrido la creación asistida por IA, las plantillas, la carga manual y la importación.",
          "Diseñé los temas, el catálogo, el carrito, el pedido y los reemplazos de imagen para desktop y móvil.",
          "Mantuve la edición manual cuando la generación no estaba disponible o el primer resultado no servía al negocio.",
          "Probé la autenticación, la propiedad de las tiendas, el estado guardado del panel y el paso del carrito a WhatsApp.",
        ],
        outcome:
          "El MVP activo ofrece varias formas de crear una tienda, permite verla y editarla antes de compartirla, y da al comprador un camino cómodo del catálogo a WhatsApp desde el celular.",
        decisionRationale:
          "Usé la generación con IA para acelerar el trabajo, no para bloquearlo. El negocio puede crear y editar su tienda aunque la generación falle o el primer resultado no sea el adecuado.",
        reflection:
          "La automatización más útil fue la que redujo el tiempo de configuración sin quitarle control al dueño. Ese equilibrio definió tanto la creación como las herramientas de edición.",
        currentStatus:
          "MiniTiendAI es un MVP en operación con código privado. La página principal es la imagen central del caso; el restaurante es una demo pública separada con datos ficticios.",
        limitations: [
          "El portafolio no muestra información de dueños, administradores ni clientes.",
          "WhatsApp y los enlaces de pago son pasos hacia servicios externos; abrirlos no confirma la entrega del mensaje ni la liquidación del pago.",
        ],
        coverAlt: "Página principal de MiniTiendAI con su propuesta de tienda en línea y pedidos por WhatsApp.",
        videoDescription:
          "Un recorrido breve desde la página principal de MiniTiendAI hasta una tienda demo, el carrito y el paso a WhatsApp.",
        videoTranscript:
          "El recorrido comienza en la página principal de MiniTiendAI, abre la tienda pública ficticia de un restaurante, agrega un producto de demostración al carrito y llega al paso de pedido por WhatsApp sin enviar el mensaje. El restaurante, los productos, los precios y el carrito son datos de demostración.",
      },
    },
  },
  {
    slug: "ordenai",
    featured: true,
    sequence: 4,
    stage: "live-pilot",
    sourceVisibility: "private",
    liveUrl: "https://ordenai.cloud/",
    accent: "orange",
    metrics: [
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Order intake channels connected",
          es: "Canales de entrada de pedidos conectados",
        },
      },
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Operational views on the shared order",
          es: "Vistas operativas sobre el pedido compartido",
        },
      },
    ],
    stack: [
      "React",
      "TypeScript",
      "Vite",
      "Firebase Auth",
      "Firestore",
      "Vercel Functions",
      "Sentry",
      "Channel webhooks",
    ],
    media: makeMedia({
      slug: "ordenai",
      product: { en: "OrdenAI", es: "OrdenAI" },
      captureUrl: "https://ordenai.cloud/",
      classification: "public-marketing",
      alt: {
        en: "OrdenAI homepage showing a restaurant order workflow across customer channels and operations.",
        es: "Página de OrdenAI con un flujo de pedidos que conecta canales de clientes y operaciones del restaurante.",
      },
      caveat: {
        en: "This public pilot view is not an authenticated restaurant account or a claim of general availability.",
        es: "Esta vista pública del piloto no es una cuenta autenticada de restaurante ni implica disponibilidad general.",
      },
      durationSeconds: 20,
    }),
    copy: {
      en: {
        title: "OrdenAI — Restaurant orders without the channel gaps",
        seoTitle: "OrdenAI — Multichannel restaurant orders | Jorge Gasca",
        seoDescription:
          "How Jorge Gasca designed OrdenAI to connect restaurant order capture, kitchen work, inventory, and customer channels.",
        stageLabel: "Live pilot",
        sourceLabel: "Private source",
        role: "Independent product builder",
        cardResult:
          "Connected customer ordering channels with kitchen, catalog, inventory, and operations views.",
        summary:
          "OrdenAI connects orders from web and messaging channels with the restaurant’s kitchen, catalog, inventory, customer records, and daily operations.",
        ownership:
          "I designed the product domain, mapped the customer-to-kitchen journey, built the responsive workflows and channel connections, and handled security boundaries, monitoring, and release checks.",
        challenge:
          "An order can arrive through the web, WhatsApp, or Telegram, but the kitchen still needs one reliable version of what was ordered. Separate systems create duplicate work and make status changes hard to trust.",
        actions: [
          "I defined how organizations, locations, team membership, catalogs, and orders fit together.",
          "I connected channel intake to a shared order model and the kitchen’s working view.",
          "I added localization, responsive behavior, release checks, and monitoring around the operational flow.",
        ],
        outcome:
          "The limited pilot uses one server-controlled order record across the public menu, messaging intake, kitchen status, inventory changes, and customer follow-up.",
        decisionRationale:
          "I made order changes repeat-safe and kept an audit trail because messaging providers can retry a webhook. The restaurant should not receive a duplicate order because the network repeated a request.",
        reflection:
          "OrdenAI made the difference between a feature and an operation very concrete: a button is easy; a trustworthy order needs history, ownership, and a safe response when another system retries.",
        currentStatus:
          "OrdenAI is a live, limited pilot with private source. It is not presented as a generally available enterprise platform.",
        limitations: [
          "Native payments, refunds, POS hardware, enterprise SSO, and SCIM are outside the pilot.",
          "Opening a provider-hosted payment link does not confirm that a payment was completed.",
        ],
        coverAlt: "OrdenAI homepage with a restaurant order workflow across customer channels and operations.",
        videoDescription:
          "A short path from menu and channel setup to an order and its restaurant operations view.",
        videoTranscript:
          "The walkthrough begins with the OrdenAI menu and channel setup, follows a synthetic order into the shared order flow, and finishes on the restaurant operations view. No customer or restaurant account information is shown.",
      },
      es: {
        title: "OrdenAI — Pedidos de restaurante sin perderlos entre canales",
        seoTitle: "OrdenAI — Pedidos de restaurante multicanal | Jorge Gasca",
        seoDescription:
          "Cómo Jorge Gasca diseñó OrdenAI para conectar pedidos, cocina, inventario y canales de atención en restaurantes.",
        stageLabel: "Piloto en vivo",
        sourceLabel: "Código privado",
        role: "Creador independiente de producto",
        cardResult:
          "Conecté los canales de pedido con cocina, catálogo, inventario y vistas operativas.",
        summary:
          "OrdenAI conecta los pedidos que llegan por web y mensajería con cocina, catálogo, inventario, clientes y la operación diaria del restaurante.",
        ownership:
          "Diseñé el modelo del producto, tracé el camino del cliente a cocina, construí los flujos responsive y las conexiones de canales, y trabajé en seguridad, monitoreo y revisiones de lanzamiento.",
        challenge:
          "Un pedido puede llegar por web, WhatsApp o Telegram, pero cocina necesita una sola versión confiable. Los sistemas separados duplican trabajo y vuelven difíciles de creer los cambios de estado.",
        actions: [
          "Definí cómo se relacionan organizaciones, sucursales, integrantes, catálogos y pedidos.",
          "Conecté la entrada desde cada canal con un pedido compartido y la vista de trabajo de cocina.",
          "Agregué localización, comportamiento responsive, revisiones de lanzamiento y monitoreo al flujo operativo.",
        ],
        outcome:
          "El piloto limitado usa un solo registro de pedido controlado por el servidor para el menú público, la mensajería, el estado de cocina, los cambios de inventario y el seguimiento al cliente.",
        decisionRationale:
          "Hice que los cambios de pedido soportaran reintentos y conservaran historial porque los proveedores de mensajería pueden repetir un webhook. Un problema de red no debe crear un pedido duplicado.",
        reflection:
          "OrdenAI volvió muy concreta la diferencia entre una función y una operación: un botón es sencillo; un pedido confiable necesita historia, responsables y una respuesta segura cuando otro sistema reintenta.",
        currentStatus:
          "OrdenAI es un piloto activo y limitado con código privado. No se presenta como una plataforma empresarial de disponibilidad general.",
        limitations: [
          "Los pagos nativos, reembolsos, hardware POS, SSO empresarial y SCIM quedan fuera del piloto.",
          "Abrir un enlace de pago alojado por un proveedor no confirma que el pago se haya completado.",
        ],
        coverAlt: "Página de OrdenAI con un flujo de pedidos entre canales de clientes y operaciones.",
        videoDescription:
          "Un recorrido breve desde la configuración del menú y los canales hasta un pedido y su vista operativa.",
        videoTranscript:
          "El recorrido comienza con la configuración del menú y los canales de OrdenAI, sigue un pedido ficticio dentro del flujo compartido y termina en la vista operativa del restaurante. No se muestra información de clientes ni de cuentas de restaurantes.",
      },
    },
  },
  {
    slug: "zentix-office",
    featured: false,
    sequence: 5,
    // Withdrawn from the home work section; the case page stays reachable.
    unlisted: true,
    stage: "simulated-poc",
    sourceVisibility: "private",
    liveUrl: "https://zentix-office.vercel.app/demo/",
    accent: "blue",
    metrics: [
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Automated quality checks in CI",
          es: "Verificaciones automáticas de calidad en CI",
        },
      },
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Bilingual journeys in the POC",
          es: "Recorridos bilingües del POC",
        },
      },
    ],
    stack: [
      "Vite",
      "TypeScript",
      "HTML",
      "CSS",
      "Vercel Functions",
      "Playwright",
      "Lighthouse",
    ],
    media: makeMedia({
      slug: "zentix-office",
      product: { en: "Zentix Office", es: "Zentix Office" },
      captureUrl: "https://zentix-office.vercel.app/demo/",
      classification: "simulation",
      alt: {
        en: "Zentix Office simulated control room with AI team cards, sample activity, and a status board.",
        es: "Sala de control simulada de Zentix Office con tarjetas de equipo, actividad de ejemplo y un tablero de estado.",
      },
      caveat: {
        en: "Every activity and status shown is simulated; this is not an operational system.",
        es: "Toda la actividad y los estados son simulados; no es un sistema en operación.",
      },
      durationSeconds: 20,
    }),
    copy: {
      en: {
        title: "Zentix Office — Showing an AI-team idea without faking activity",
        seoTitle: "Zentix Office — AI-team simulation | Jorge Gasca",
        seoDescription:
          "How Jorge Gasca built a bilingual, clearly labeled simulation for evaluating an AI-team concept before integration.",
        stageLabel: "Simulated POC",
        sourceLabel: "Private source",
        role: "Independent product builder",
        cardResult:
          "Made the AI-team concept inspectable without presenting simulated activity as live telemetry.",
        summary:
          "Zentix Office is a bilingual concept site and control-room simulation for explaining how a team of AI agents might be evaluated before any real integration.",
        ownership:
          "I reframed the concept, designed the bilingual acquisition and demo journeys, built the TypeScript implementation, and added privacy boundaries and automated checks.",
        challenge:
          "A prospective customer needs to understand a complex agent system before connecting data or tools, but a polished simulation can easily be mistaken for live operational activity.",
        actions: [
          "I separated the acquisition, demo, and privacy journeys and kept the simulation label visible throughout the control room.",
          "I built the sample team, activity, and status interactions, then added input controls, browser-local recording boundaries, and automated QA.",
        ],
        outcome:
          "The public POC lets someone inspect the concept, switch languages, and explore the simulated control room while the page continuously identifies the experience as a simulation.",
        decisionRationale:
          "I chose a permanent simulation label instead of a one-time disclaimer. The distinction between sample activity and real telemetry should remain clear at the exact moment someone sees a status or event.",
        reflection:
          "This project was a useful reminder that transparency is part of the interface. A caveat hidden in documentation cannot correct a misleading product screen.",
        currentStatus:
          "The bilingual static experience is available for inspection. Zentix Office remains a simulated POC, not an operating AI team.",
        limitations: [
          "The API health route currently returns 503 because its runtime configuration is missing.",
          "The evaluation form, notification delivery, booking handoff, and operational automation are not presented as working.",
          "Optional screen recording is user-initiated and stays in the browser; it is not an uploaded session replay.",
        ],
        coverAlt: "Zentix Office simulation with AI team cards, sample activity, and a status board.",
        videoDescription:
          "A short tour of the labeled simulation, sample team, activity, and status controls.",
        videoTranscript:
          "The walkthrough opens with the visible simulation notice, moves through the sample AI-team cards and activity, and finishes on the status board. The events and statuses are fictional examples and do not come from a live operation.",
      },
      es: {
        title: "Zentix Office — Explicar un equipo de IA sin fingir actividad",
        seoTitle: "Zentix Office — Simulación de un equipo de IA | Jorge Gasca",
        seoDescription:
          "Cómo Jorge Gasca construyó una simulación bilingüe y claramente identificada para evaluar el concepto de un equipo de IA antes de integrarlo.",
        stageLabel: "POC simulado",
        sourceLabel: "Código privado",
        role: "Creador independiente de producto",
        cardResult:
          "Hice inspeccionable el concepto de equipo con IA sin presentar actividad simulada como telemetría real.",
        summary:
          "Zentix Office es un sitio bilingüe y una sala de control simulada para explicar cómo podría evaluarse un equipo de agentes de IA antes de conectar herramientas o datos reales.",
        ownership:
          "Replanteé el concepto, diseñé los recorridos bilingües de presentación y demo, construí la implementación en TypeScript, y agregué límites de privacidad y pruebas automatizadas.",
        challenge:
          "Una persona necesita entender un sistema complejo antes de integrarlo, pero una simulación bien presentada puede confundirse con actividad operativa real.",
        actions: [
          "Separé los recorridos de presentación, demo y privacidad, y mantuve visible la etiqueta de simulación en toda la sala de control.",
          "Construí el equipo, la actividad y los estados de ejemplo, y después agregué controles de entrada, límites para la grabación local y QA automatizado.",
        ],
        outcome:
          "El POC público permite revisar el concepto, cambiar de idioma y explorar la sala de control mientras la interfaz recuerda en todo momento que se trata de una simulación.",
        decisionRationale:
          "Elegí una etiqueta permanente en lugar de un aviso que aparece una sola vez. La diferencia entre actividad ficticia y telemetría real debe quedar clara justo cuando alguien ve un estado o evento.",
        reflection:
          "Este proyecto me recordó que la transparencia también se diseña. Un aviso escondido en la documentación no corrige una pantalla que puede llevar a una conclusión equivocada.",
        currentStatus:
          "La experiencia bilingüe está disponible para inspección. Zentix Office sigue siendo un POC simulado, no un equipo de IA en operación.",
        limitations: [
          "La ruta de salud de la API devuelve 503 porque falta la configuración de runtime.",
          "El formulario de evaluación, las notificaciones, la agenda y la automatización operativa no se presentan como funcionales.",
          "La grabación opcional la inicia la persona y permanece en el navegador; no es una grabación de sesión enviada a un servidor.",
        ],
        coverAlt: "Simulación de Zentix Office con tarjetas de equipo, actividad ficticia y un tablero de estado.",
        videoDescription:
          "Un recorrido breve por el aviso de simulación, el equipo de ejemplo, la actividad y los estados.",
        videoTranscript:
          "El recorrido comienza con el aviso visible de simulación, pasa por las tarjetas del equipo ficticio y su actividad, y termina en el tablero de estado. Los eventos y estados son ejemplos; no provienen de una operación real.",
      },
    },
  },
  {
    slug: "tonalli-ai",
    featured: false,
    sequence: 6,
    stage: "live-demo",
    sourceVisibility: "private",
    liveUrl: "https://tonalli.cloud/app",
    accent: "cyan",
    metrics: [
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Routable model providers",
          es: "Proveedores de modelos enrutables",
        },
      },
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Scheduled delivery channels",
          es: "Canales de entrega programada",
        },
      },
    ],
    stack: [
      "JavaScript SPA",
      "HTML",
      "CSS",
      "Vercel Functions",
      "Supabase",
      "AI providers",
      "Speech services",
      "Telegram",
    ],
    media: makeMedia({
      slug: "tonalli-ai",
      product: { en: "Tonalli AI", es: "Tonalli AI" },
      captureUrl: "https://tonalli.cloud/app",
      classification: "guest-runtime",
      alt: {
        en: "Tonalli AI guest workspace with model and mode controls, a conversation composer, tools, and artifacts navigation.",
        es: "Espacio de invitado de Tonalli AI con controles de modelo y modo, compositor, herramientas y artefactos.",
      },
      caveat: {
        en: "The guest capture uses synthetic content and does not show an account, private prompt, or provider configuration.",
        es: "La captura de invitado usa contenido ficticio y no muestra cuentas, prompts privados ni configuración de proveedores.",
      },
      durationSeconds: 20,
    }),
    copy: {
      en: {
        title: "Tonalli AI — One workspace for models, tools, and follow-up",
        seoTitle: "Tonalli AI — Models and tools in one workspace | Jorge Gasca",
        seoDescription:
          "How Jorge Gasca designed Tonalli AI to connect multi-model chat, tools, files, artifacts, voice, and scheduled follow-up.",
        stageLabel: "Live product demo",
        sourceLabel: "Private source",
        role: "Independent product builder",
        cardResult:
          "Combined models, tools, artifacts, scheduling, and delivery visibility in one guest workspace.",
        summary:
          "Tonalli AI brings chat, tools, files, voice, messaging, generated artifacts, and scheduled prompts into one experimental workspace.",
        ownership:
          "I designed the interaction model, connected model and tool workflows, built persistence and messaging behavior, and tested scheduled delivery and its failure states.",
        challenge:
          "AI-assisted work becomes hard to continue when the conversation, source files, generated result, and reminder to act on it all live in different products.",
        actions: [
          "I designed the model, mode, streaming-chat, and agent-tool experience around one conversation.",
          "I connected saved chats, custom agents, memory, files, voice, messaging, and rendered artifacts.",
          "I made scheduled delivery record its outcome and added a plain-text Telegram retry when formatted delivery fails.",
        ],
        outcome:
          "The live demo now shows how a conversation can continue into a tool result or artifact, remain available in the workspace, and become a scheduled follow-up on the web or Telegram.",
        decisionRationale:
          "I persisted the delivery result, not just the schedule request. A reminder feature is only useful when the person can see whether delivery succeeded, failed, or needs another attempt.",
        reflection:
          "Tonalli AI pushed me to think beyond the chat response. The useful unit of work includes the artifact, the next action, and a visible record of what happened afterward.",
        currentStatus:
          "Tonalli AI is a live product demo with private source. A guest workspace is publicly viewable, while provider-dependent actions require configured services.",
        limitations: [
          "The portfolio media uses synthetic guest content and does not include an account, a private prompt, or provider settings.",
          "The public capture does not by itself confirm model availability, voice or bot delivery, or a scheduled execution.",
        ],
        coverAlt: "Tonalli AI guest workspace with model controls, a composer, tools, and artifacts.",
        videoDescription:
          "A short synthetic flow from a conversation to an artifact and a scheduled follow-up.",
        videoTranscript:
          "The walkthrough opens a synthetic conversation in the Tonalli AI guest workspace, shows the related artifact area, and finishes on the scheduling controls and delivery-status view. No private prompt is submitted and no provider delivery is claimed by the recording.",
      },
      es: {
        title: "Tonalli AI — Modelos, herramientas y seguimiento en un mismo lugar",
        seoTitle: "Tonalli AI — Modelos y herramientas en un espacio | Jorge Gasca",
        seoDescription:
          "Cómo Jorge Gasca diseñó Tonalli AI para conectar chat multimodelo, herramientas, archivos, artefactos, voz y seguimiento programado.",
        stageLabel: "Demo de producto en vivo",
        sourceLabel: "Código privado",
        role: "Creador independiente de producto",
        cardResult:
          "Reuní modelos, herramientas, artefactos, programación y visibilidad de entrega en un espacio de invitado.",
        summary:
          "Tonalli AI reúne chat, herramientas, archivos, voz, mensajería, artefactos y prompts programados dentro de un espacio de trabajo experimental.",
        ownership:
          "Diseñé el modelo de interacción, conecté los flujos de modelos y herramientas, construí la persistencia y la mensajería, y probé la entrega programada y sus fallas.",
        challenge:
          "Es difícil continuar un trabajo asistido por IA cuando la conversación, los archivos, el resultado y el recordatorio para usarlo viven en productos distintos.",
        actions: [
          "Diseñé la experiencia de modelos, modos, chat en streaming y herramientas alrededor de una sola conversación.",
          "Conecté conversaciones guardadas, agentes, memoria, archivos, voz, mensajería y artefactos.",
          "Hice que cada entrega programada guardara su resultado y agregué un reintento en texto simple cuando falla el formato de Telegram.",
        ],
        outcome:
          "La demo activa muestra cómo una conversación puede continuar en una herramienta o artefacto, permanecer disponible y convertirse en un seguimiento programado en web o Telegram.",
        decisionRationale:
          "Guardé el resultado de la entrega, no solo la solicitud de programación. Un recordatorio sirve cuando la persona puede saber si se entregó, falló o necesita otro intento.",
        reflection:
          "Tonalli AI me hizo pensar más allá de la respuesta del chat. El trabajo también incluye el artefacto, la siguiente acción y un registro visible de lo que ocurrió después.",
        currentStatus:
          "Tonalli AI es una demo activa con código privado. El espacio de invitado puede verse públicamente, mientras las acciones que dependen de proveedores necesitan servicios configurados.",
        limitations: [
          "Los medios del portafolio usan contenido ficticio en modo invitado y no incluyen cuentas, prompts privados ni configuración de proveedores.",
          "La captura pública no confirma por sí sola la disponibilidad de modelos, la entrega por voz o bots ni una ejecución programada.",
        ],
        coverAlt: "Espacio de invitado de Tonalli AI con controles de modelo, compositor, herramientas y artefactos.",
        videoDescription:
          "Un recorrido breve y ficticio desde una conversación hasta un artefacto y un seguimiento programado.",
        videoTranscript:
          "El recorrido abre una conversación ficticia en el espacio de invitado de Tonalli AI, muestra el área de artefactos y termina en los controles de programación y estado de entrega. No se envía un prompt privado ni se afirma que un proveedor haya realizado la entrega.",
      },
    },
  },
  {
    slug: "pizzago",
    featured: false,
    sequence: 7,
    stage: "archived-mvp",
    sourceVisibility: "private",
    accent: "orange",
    metrics: [
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Integrated payment providers",
          es: "Proveedores de pago integrados",
        },
      },
      {
        value: { en: "TODO-NUMBER", es: "TODO-NUMBER" },
        label: {
          en: "Branch roles managed in the panel",
          es: "Roles de sucursal gestionados en el panel",
        },
      },
    ],
    stack: [
      "HTML",
      "CSS",
      "JavaScript",
      "Firebase Auth",
      "Firestore",
      "PayPal",
      "Stripe",
      "Mercado Pago",
      "Static hosting",
    ],
    media: makeMedia({
      slug: "pizzago",
      product: { en: "PizzaGo", es: "PizzaGo" },
      captureUrl: "https://pizzago.online/",
      captureDate: "2026-09-19",
      classification: "public-marketing",
      alt: {
        en: "PizzaGo landing page with its pickup-ordering pitch, pricing rows, and an illustrated admin dashboard.",
        es: "Página de PizzaGo con su propuesta de pedidos pickup, sus precios y una ilustración del panel administrativo.",
      },
      caveat: {
        en: "The landing illustration, the storefront demo, and the walkthrough use published marketing mockups and seed menu data, not merchant orders or revenue.",
        es: "La ilustración de la landing, la demo de tienda y el recorrido usan maquetas publicadas y datos de menú semilla, no pedidos ni ingresos de comercios.",
      },
      durationSeconds: 21.8,
    }),
    copy: {
      en: {
        title: "PizzaGo — Pickup ordering and branch admin for small pizzerias",
        seoTitle: "PizzaGo — Pickup orders and branch admin | Jorge Gasca",
        seoDescription:
          "How Jorge Gasca built PizzaGo: a pickup-ordering storefront, a branch-aware admin panel, and a licensing model for small pizzerias.",
        stageLabel: "Archived storefront demo",
        sourceLabel: "Private source",
        role: "Independent product builder",
        cardResult:
          "Built a pickup storefront with a branch-aware panel, live order status, and payment links: software the owner can rebrand and resell.",
        summary:
          "PizzaGo is a pickup-ordering storefront plus an admin panel for small pizzerias: branches, live order status, an editable menu, payment links, and reporting, with the brand defined in a single configuration file.",
        ownership:
          "I framed the product, built the storefront and the admin panel, wrote the Firestore rules and role model, produced the sales landing and its pricing, and tested the ordering journey on desktop and mobile.",
        challenge:
          "Small pizzerias take orders through chat, phone calls, and paper. The owner needs a menu that can change without a developer, and the customer needs to know which branch will prepare the order.",
        actions: [
          "I built one ordering journey from branch selection through cart, payment method, and a status the customer can follow.",
          "I kept branding, currency, logo, and contact details in a single configuration file so the same build can be resold.",
          "I separated admin and staff permissions in Firestore rules so the panel cannot be opened by an unlisted account.",
          "I wrote the sales landing, the three license models, and the lead form that feeds the panel.",
        ],
        outcome:
          "The result is a product the owner can run and rebrand alone, plus a license offer for agencies that need the same system for their own restaurant clients.",
        decisionRationale:
          "I kept the system on static hosting with Firebase instead of adding a server, so a small restaurant pays almost nothing to run it and a junior developer can maintain the code.",
        reflection:
          "PizzaGo confirmed that the hard part of commerce is not the cart. It is deciding how much the owner can change alone before a developer becomes necessary.",
        currentStatus:
          "The sales page and storefront demo were recorded in September 2026. Neither currently has a verified live link. The repository and the license delivery stay private.",
        limitations: [
          "The screenshots and walkthrough use the published landing and the public demo store; they do not show a real merchant's orders or revenue.",
          "The orders visible in the landing illustration are product mockups, not customer activity.",
          "Payments are handed to PayPal, Stripe, or Mercado Pago links; the portfolio does not confirm a settled transaction.",
        ],
        coverAlt:
          "PizzaGo landing page with its pickup-ordering message and an illustrated admin dashboard.",
        videoDescription:
          "A short scroll through the PizzaGo landing and its public storefront demo.",
        videoTranscript:
          "The walkthrough opens on the PizzaGo landing, moves through the features, pricing, and FAQ sections, and finishes on the public storefront demo with its seed menu and cart. The orders shown in the landing illustration are product mockups, not customer activity.",
      },
      es: {
        title: "PizzaGo — Pedidos pickup y panel con sucursales para pizzerías",
        seoTitle: "PizzaGo — Pedidos pickup y gestión de sucursales | Jorge Gasca",
        seoDescription:
          "Cómo Jorge Gasca construyó PizzaGo: tienda de pedidos pickup, panel con sucursales y un modelo de licencias para pizzerías pequeñas.",
        stageLabel: "Demo de tienda archivada",
        sourceLabel: "Código privado",
        role: "Creador independiente de producto",
        cardResult:
          "Construí una tienda pickup con panel de sucursales, estado de pedidos en vivo y enlaces de pago: software que el dueño puede renombrar y revender.",
        summary:
          "PizzaGo es una tienda de pedidos pickup con panel de administración para pizzerías pequeñas: sucursales, estado de pedidos en vivo, menú editable, enlaces de pago y reportes, con la marca definida en un solo archivo de configuración.",
        ownership:
          "Definí el producto, construí la tienda y el panel, escribí las reglas y el modelo de roles de Firestore, produje la landing de ventas con sus precios y probé el recorrido de pedido en desktop y móvil.",
        challenge:
          "Las pizzerías pequeñas reciben pedidos por chat, teléfono y papel. El dueño necesita un menú que pueda cambiar sin programador y el cliente necesita saber qué sucursal preparará su pedido.",
        actions: [
          "Construí un recorrido único desde la elección de sucursal hasta el carrito, el método de pago y un estado que el cliente puede seguir.",
          "Concentré marca, moneda, logo y datos de contacto en un solo archivo para que el mismo código se pueda revender.",
          "Separé los permisos de administrador y staff en las reglas de Firestore para que el panel no se abra con una cuenta no autorizada.",
          "Escribí la landing de ventas, los tres esquemas de licencia y el formulario de leads que alimenta el panel.",
        ],
        outcome:
          "El resultado es un producto que el dueño puede operar y renombrar por su cuenta, más una oferta de licencia para agencias que necesitan el mismo sistema con sus clientes.",
        decisionRationale:
          "Mantuve el sistema con hosting estático y Firebase en lugar de agregar un servidor, para que un restaurante pequeño casi no pague operación y cualquier desarrollador junior pueda mantener el código.",
        reflection:
          "PizzaGo me confirmó que la parte difícil del comercio no es el carrito, sino decidir cuánto puede cambiar el dueño solo antes de necesitar a un desarrollador.",
        currentStatus:
          "La página de ventas y la tienda de demostración se grabaron en septiembre de 2026. Ninguna cuenta actualmente con un enlace activo verificado. El repositorio y la entrega de licencias siguen siendo privados.",
        limitations: [
          "Las capturas y el recorrido usan la landing publicada y la tienda de demostración; no muestran pedidos ni ingresos de un comercio real.",
          "Los pedidos que aparecen en la ilustración de la landing son maquetas del producto, no actividad de clientes.",
          "Los pagos se delegan a enlaces de PayPal, Stripe o Mercado Pago; el portafolio no confirma una transacción liquidada.",
        ],
        coverAlt:
          "Landing de PizzaGo con su propuesta de pedidos pickup y la ilustración del panel administrativo.",
        videoDescription:
          "Un recorrido breve por la landing de PizzaGo y su demo pública de tienda.",
        videoTranscript:
          "El recorrido abre en la landing de PizzaGo, pasa por las secciones de funciones, precios y preguntas, y termina en la demo pública de la tienda con su menú semilla y su carrito. Los pedidos de la ilustración de la landing son maquetas del producto, no actividad de clientes.",
      },
    },
  },
  {
    slug: "musas-beauty",
    featured: false,
    sequence: 8,
    group: "web",
    stage: "live-client-site",
    sourceVisibility: "private",
    liveUrl: "https://musas.beauty/",
    accent: "violet",
    stack: [
      "Next.js 15",
      "TypeScript",
      "Tailwind CSS",
      "Google Sheets API",
      "DeepSeek",
      "Vercel",
    ],
    media: makeMedia({
      slug: "musas-beauty",
      product: { en: "Musas Care & Body", es: "Musas Care & Body" },
      captureUrl: "https://musas.beauty/",
      captureDate: "2026-12-01",
      classification: "public-marketing",
      walkthrough: false,
      alt: {
        en: "Musas Care & Body homepage with its headline, appointment buttons, and a line-art portrait illustration.",
        es: "Portada de Musas Care & Body con su titular, botones para agendar y una ilustración de línea de un rostro.",
      },
      caveat: {
        en: "Only the public marketing homepage is shown. No appointment record, client account, admin panel, or conversation with the assistant was opened or captured.",
        es: "Solo se muestra la portada pública del sitio. No se abrió ni capturó ninguna cita, cuenta de clienta, panel de administración ni conversación con la asistente.",
      },
      durationSeconds: 0,
    }),
    copy: {
      en: {
        title: "Musas Care & Body — A studio website with real appointment booking",
        seoTitle: "Musas Care & Body — Studio booking website | Jorge Gasca",
        seoDescription:
          "How Jorge Gasca built musas.beauty: a studio website with a treatment guide, real appointment booking into Google Sheets, an AI assistant, and a private admin panel.",
        stageLabel: "Live client website",
        sourceLabel: "Private source",
        role: "Full-stack web developer",
        cardResult:
          "Built and shipped the studio's production site: treatments guide, real appointment booking into the studio's spreadsheet, an AI assistant, and a private admin panel.",
        summary:
          "musas.beauty is the website of a body-care and contouring studio in Monterrey: a guide by zone, treatments and packages, a store, an AI assistant named Musa, and appointment requests that are saved for real in the studio's Google Sheet.",
        ownership:
          "I designed and developed the whole site as its sole author: the public pages, the booking and chat endpoints, the private admin panel, the visual system, the deployment, and the custom domain.",
        challenge:
          "A studio with a personal, sensitive service needed a site that explains treatments without overpromising, lets a client request a real appointment, and gives the owner a booking log she can actually read.",
        actions: [
          "I designed and built the public site: zone guide, treatments, packages, store, and FAQ, with a custom visual system in Tailwind.",
          "I built the booking flow and the server endpoint that validates each appointment and writes it to the studio's Google Sheet.",
          "I integrated the Musa assistant as a server-side adapter with input validation, rate limiting, timeouts, and an explicit simulated mode.",
          "I built the private admin panel with server-side session authentication and shipped the site on Vercel with the musas.beauty domain and SSL.",
        ],
        outcome:
          "The result is a live client site where a visitor can explore the treatments and request an appointment that lands in the studio's own spreadsheet.",
        decisionRationale:
          "I persisted bookings into Google Sheets with a service account signed using Node's native crypto, instead of adding a database, so the owner can read every request in a tool she already uses and the storage can be swapped later without touching the interface.",
        reflection:
          "Musas taught me that a booking form is a promise about a handoff. The interface matters less than making sure the request reaches the owner reliably and that the site never invents a price or a schedule.",
        currentStatus:
          "Musas is live at musas.beauty, served over HTTPS from Vercel, with the www host redirecting to the main domain. The repository is private.",
        limitations: [
          "The screenshots show the public homepage only; appointment records, client accounts, the admin panel, and conversations with the assistant are not published.",
          "Payments are not processed online: the checkout simulates card, transfer, and in-studio payment, and real payment happens by transfer or at the studio, confirmed by WhatsApp.",
          "The assistant works through an adapter: without a provider key it runs in an explicitly labeled simulated mode, and no conversation logs are published.",
        ],
        coverAlt:
          "Musas Care & Body homepage with its headline, appointment buttons, and a line-art portrait illustration.",
        videoDescription:
          "No walkthrough video is published for this client project.",
        videoTranscript:
          "No walkthrough video is published for this client project; the public homepage screenshots are the evidence shown.",
      },
      es: {
        title: "Musas Care & Body — Sitio web de estética con agenda de citas real",
        seoTitle: "Musas Care & Body — Sitio web para agendar citas | Jorge Gasca",
        seoDescription:
          "Cómo Jorge Gasca construyó musas.beauty: sitio de un estudio de estética con guía de tratamientos, agenda de citas real en Google Sheets, asistente de IA y panel privado.",
        stageLabel: "Sitio web de cliente en producción",
        sourceLabel: "Código privado",
        role: "Desarrollador web full-stack",
        cardResult:
          "Construí y publiqué el sitio en producción del estudio: guía de tratamientos, agenda de citas real en la hoja de cálculo del estudio, asistente de IA y panel privado.",
        summary:
          "musas.beauty es el sitio de un estudio de cuidado y contorno corporal en Monterrey: guía por zona, tratamientos y paquetes, tienda, una asistente de IA llamada Musa y solicitudes de cita que se guardan de verdad en la hoja de Google del estudio.",
        ownership:
          "Diseñé y desarrollé todo el sitio como único autor: las páginas públicas, los endpoints de agenda y chat, el panel privado, el sistema visual, el despliegue y el dominio propio.",
        challenge:
          "Un estudio con un servicio personal y delicado necesitaba un sitio que explicara los tratamientos sin prometer de más, permitiera pedir una cita real y le diera a la dueña un registro de citas que de verdad pudiera revisar.",
        actions: [
          "Diseñé y construí el sitio público: guía por zona, tratamientos, paquetes, tienda y preguntas, con un sistema visual propio en Tailwind.",
          "Construí el flujo de agenda y el endpoint que valida cada cita y la escribe en la hoja de Google del estudio.",
          "Integré a la asistente Musa como adaptador del servidor, con validación de entrada, límite de peticiones, tiempos de espera y un modo simulado explícito.",
          "Construí el panel privado con sesión validada en el servidor y publiqué el sitio en Vercel con el dominio musas.beauty y SSL.",
        ],
        outcome:
          "El resultado es un sitio de cliente en producción donde cualquier persona puede revisar los tratamientos y pedir una cita que llega a la hoja del propio estudio.",
        decisionRationale:
          "Guardé las citas en Google Sheets con una cuenta de servicio firmada con el crypto nativo de Node, en vez de agregar una base de datos, para que la dueña pueda leer cada solicitud en una herramienta que ya usa y el almacenamiento se pueda cambiar después sin tocar la interfaz.",
        reflection:
          "Musas me enseñó que un formulario de cita es una promesa de entrega. La interfaz importa menos que asegurarse de que la solicitud le llegue a la dueña y de que el sitio nunca invente un precio ni un horario.",
        currentStatus:
          "Musas está en vivo en musas.beauty, servido con HTTPS desde Vercel y con el dominio www redirigiendo al principal. El repositorio es privado.",
        limitations: [
          "Las capturas muestran solo la portada pública; no se publican registros de citas, cuentas de clientas, el panel de administración ni conversaciones con la asistente.",
          "Los pagos no se procesan en línea: el checkout simula tarjeta, transferencia y pago en el estudio, y el pago real es por transferencia o en el establecimiento, confirmado por WhatsApp.",
          "La asistente funciona con un adaptador: sin una llave del proveedor opera en un modo simulado claramente señalado, y no se publican conversaciones.",
        ],
        coverAlt:
          "Portada de Musas Care & Body con su titular, botones para agendar y una ilustración de línea.",
        videoDescription:
          "No se publica un video de recorrido para este proyecto de cliente.",
        videoTranscript:
          "No se publica un video de recorrido para este proyecto de cliente; la evidencia que se muestra son las capturas de la portada pública.",
      },
    },
  },
  {
    slug: "ixeli",
    featured: false,
    sequence: 9,
    group: "web",
    stage: "internal-tool",
    sourceVisibility: "private",
    accent: "blue",
    stack: [
      "Vue 3",
      "Vite",
      "TypeScript",
      "Pinia",
      "ECharts",
      "Fastify",
      "Node.js",
    ],
    media: makeMedia({
      slug: "ixeli",
      product: { en: "Ixeli Mission Control", es: "Ixeli Mission Control" },
      // No capture exists: the panel is private. This identifier states the
      // provenance of a schematic (it still parses as a URL for the contract).
      captureUrl: "schematic:ixeli-mission-control",
      captureDate: "2026-12-01",
      classification: "diagram",
      walkthrough: false,
      alt: {
        en: "Schematic of Ixeli Mission Control: a Vue dashboard over a Fastify API, in front of agents, watchdogs, and deploy scripts.",
        es: "Esquema de Ixeli Mission Control: un panel en Vue sobre una API Fastify, frente a agentes, watchdogs y scripts de despliegue.",
      },
      caveat: {
        en: "This is a schematic drawn from the project's repository structure, not a screenshot. The panel is private and authenticated, so its interface is not published.",
        es: "Este es un esquema dibujado a partir de la estructura del repositorio del proyecto, no una captura. El panel es privado y con autenticación, así que su interfaz no se publica.",
      },
      durationSeconds: 0,
    }),
    copy: {
      en: {
        title: "Ixeli Mission Control — A private operations dashboard for AI services",
        seoTitle: "Ixeli Mission Control — Private AI operations | Jorge Gasca",
        seoDescription:
          "How Jorge Gasca built Ixeli Mission Control: a private Vue 3 and ECharts dashboard over a Fastify API for operating agents, watchdogs, and deployments.",
        stageLabel: "Private internal tool",
        sourceLabel: "Private source",
        role: "Web developer, primary author",
        cardResult:
          "Built a private operations dashboard in Vue 3 over a Fastify API for monitoring agents, watchdogs, and deployments from one place.",
        summary:
          "Ixeli Mission Control is a private operations panel for the Ixeli AI services: a single-page Vue dashboard with charts over a TypeScript API, in front of agent profiles, service watchdogs, deploy scripts, and server sampling.",
        ownership:
          "I wrote most of the codebase: the Vue dashboard, the Fastify API, and the operating scripts around them. Other contributors committed changes and product direction came from the team.",
        challenge:
          "Running several AI services means watching agents, restarts, deployments, and servers at the same time. The team needed one screen to see what is running and act on it instead of jumping between scripts and terminals.",
        actions: [
          "I built the single-page dashboard in Vue 3 with Pinia state, routing, and ECharts visualizations for the service data.",
          "I wrote the Fastify API in TypeScript that fronts the operations data for the panel.",
          "I organized the operating scripts around the panel: agent profiles, a service watchdog, deploy scripts, and server sampling.",
        ],
        outcome:
          "The result is a private dashboard from which the Ixeli AI services, their agents, and their operating scripts can be monitored in one place.",
        decisionRationale:
          "I kept the web panel and the API as separate small packages in one repository, so each can be deployed where it is needed and the dashboard never has to share a runtime with the services it watches.",
        reflection:
          "This project taught me that an operations panel is only useful if the team trusts it at a glance, so the data flow had to stay simple and each script observable.",
        currentStatus:
          "The panel is private and internal. There is no public URL; the evidence published here is a schematic drawn from the repository structure.",
        limitations: [
          "The panel is private and authenticated, so no interface screenshot is published; the image here is a schematic, not a capture.",
          "I authored most of the codebase, not all of it: other contributors committed changes and product direction came from the team.",
          "No usage metrics are published; this case does not claim uptime, incident counts, or time saved.",
        ],
        coverAlt:
          "Schematic of Ixeli Mission Control: a Vue dashboard over a Fastify API, in front of agents, watchdogs, and deploy scripts.",
        videoDescription:
          "No walkthrough video is published for this private tool.",
        videoTranscript:
          "No walkthrough video is published for this private tool; the schematic is the only evidence shown.",
      },
      es: {
        title: "Ixeli Mission Control — Panel privado de operaciones para servicios de IA",
        seoTitle: "Ixeli Mission Control — Operaciones privadas de IA | Jorge Gasca",
        seoDescription:
          "Cómo Jorge Gasca construyó Ixeli Mission Control: un panel privado en Vue 3 y ECharts sobre una API Fastify para operar agentes, watchdogs y despliegues.",
        stageLabel: "Herramienta interna privada",
        sourceLabel: "Código privado",
        role: "Desarrollador web, autor principal",
        cardResult:
          "Construí un panel privado de operaciones en Vue 3 sobre una API Fastify para monitorear agentes, watchdogs y despliegues desde un solo lugar.",
        summary:
          "Ixeli Mission Control es un panel privado de operaciones para los servicios de Ixeli AI: una aplicación de una sola página en Vue con gráficas sobre una API en TypeScript, frente a perfiles de agentes, watchdogs de servicios, scripts de despliegue y muestreo de servidores.",
        ownership:
          "Escribí la mayor parte del código: el panel en Vue, la API en Fastify y los scripts de operación alrededor. Otras personas del equipo hicieron cambios y la dirección de producto vino del equipo.",
        challenge:
          "Operar varios servicios de IA significa vigilar al mismo tiempo agentes, reinicios, despliegues y servidores. El equipo necesitaba una sola pantalla para ver qué está corriendo y actuar, en lugar de saltar entre scripts y terminales.",
        actions: [
          "Construí el panel de una sola página en Vue 3, con estado en Pinia, ruteo y gráficas en ECharts para los datos de los servicios.",
          "Escribí la API en Fastify con TypeScript que entrega los datos de operación al panel.",
          "Organicé los scripts de operación alrededor del panel: perfiles de agentes, un watchdog de servicios, scripts de despliegue y muestreo de servidores.",
        ],
        outcome:
          "El resultado es un panel privado desde el que se pueden monitorear en un solo lugar los servicios de Ixeli AI, sus agentes y sus scripts de operación.",
        decisionRationale:
          "Mantuve el panel web y la API como paquetes pequeños y separados dentro del mismo repositorio, para que cada uno se despliegue donde se necesita y el panel nunca comparta entorno con los servicios que vigila.",
        reflection:
          "Este proyecto me enseñó que un panel de operaciones solo sirve si el equipo confía en él de un vistazo, así que el flujo de datos tenía que ser simple y cada script, observable.",
        currentStatus:
          "El panel es privado e interno. No tiene URL pública; la evidencia que se publica aquí es un esquema dibujado a partir de la estructura del repositorio.",
        limitations: [
          "El panel es privado y con autenticación, así que no se publica ninguna captura de su interfaz; la imagen de este caso es un esquema, no una captura.",
          "Escribí la mayor parte del código, no todo: otras personas del equipo hicieron cambios y la dirección de producto vino del equipo.",
          "No se publican métricas de uso; este caso no afirma tiempos de actividad, número de incidentes ni tiempo ahorrado.",
        ],
        coverAlt:
          "Esquema de Ixeli Mission Control: un panel en Vue sobre una API Fastify, frente a agentes, watchdogs y scripts de despliegue.",
        videoDescription:
          "No se publica un video de recorrido para esta herramienta privada.",
        videoTranscript:
          "No se publica un video de recorrido para esta herramienta privada; el esquema es la única evidencia que se muestra.",
      },
    },
  },
  {
    slug: "aseo",
    featured: false,
    sequence: 10,
    stage: "internal-tool",
    sourceVisibility: "private",
    accent: "cyan",
    stack: ["TypeScript", "Next.js", "Playwright", "GitHub Actions", "Git worktrees", "Native SVG/CSS"],
    media: makeMedia({
      slug: "aseo", product: { en: "ASEO", es: "ASEO" },
      captureUrl: "schematic:aseo-architecture", captureDate: "2026-12-26", classification: "diagram", walkthrough: false,
      alt: { en: "Four ASEO agents and nine workflow elements.", es: "Cuatro agentes ASEO y nueve elementos de proceso." },
      caveat: { en: "Schematic — not a screenshot", es: "Esquema — no es una captura de pantalla" }, durationSeconds: 0,
    }),
    copy: {
  en: {
    title: "ASEO — Multi-Agent Software Engineering Orchestration",
    seoTitle: "ASEO — Multi-Agent Software Engineering | Jorge Gasca",
    seoDescription: "Explore ASEO, a four-agent software engineering architecture designed by Jorge Gasca, with interactive orchestration diagrams and 167 verified end-to-end tests.",
    stageLabel: "Internal engineering system",
    sourceLabel: "Private source",
    role: "Designer and developer",
    cardResult: "Four specialized agent roles; 167/167 E2E tests passed before and after merge.",
    summary: "I designed and implemented a four-agent architecture that coordinates planning, software implementation, independent review and automated verification across AI-assisted development workflows. I applied the system to a real bilingual software project, with 167 end-to-end tests passing both before and after integration.",
    ownership: "I independently designed and implemented ASEO to explore how specialized AI agents could collaborate across planning, software implementation, review and verification. I defined the orchestration logic, agent responsibilities, execution boundaries and quality controls, then applied the architecture to a real software delivery workflow.",
    challenge: "AI-assisted implementation needs explicit ownership, review boundaries and reproducible verification. A plausible narrative alone cannot establish that a change satisfies its acceptance criteria or survives integration into the actual application.",
    actions: [
      "Defined four specialized roles with explicit permissions, structured handoffs and verdict-driven execution boundaries.",
      "Applied worktree isolation, acceptance criteria and deterministic checks to a real bilingual software delivery workflow.",
      "Separated independently visible GitHub evidence from implementation-reported controls and outcomes that were not measured.",
    ],
    outcome: "The integrated change is linked to a successful pull request and two successful CI runs, each passing the same 167-test suite. The public evidence supports regression verification, not a claim of faster or fully autonomous development.",
    decisionRationale: "Separated planning, implementation and review so that the agent writing a change does not approve its own work. External CI complements agent judgments with repeatable checks against the integrated repository.",
    reflection: "The useful result is a traceable engineering workflow rather than a productivity multiplier. An optimization milestone was reverted after inconclusive measurements, reinforcing the need to distinguish design intent, internal reports and independently visible outcomes.",
    currentStatus: "Applied internal architecture with private source and public integration evidence. The architecture demonstration represents simulated execution, not a live agent session.",
    limitations: [
      "Most browser executions used Chromium; the small Firefox and WebKit smoke subsets do not establish full cross-browser coverage.",
      "Internal review verdicts and historical audit reductions are implementation-reported; time, cost and comparative productivity gains were not measured.",
      "The performance optimization was reverted after inconclusive measurements; no performance improvement is claimed.",
    ],
    coverAlt: "Schematic of four ASEO agent roles and nine distinct workflow and infrastructure elements.",
    videoDescription: "Static architecture schematic; no recorded execution is published.",
    videoTranscript: "No walkthrough video is published for this internal engineering system.",
  },
  es: {
    title: "ASEO — Orquestación multiagente para ingeniería de software",
    seoTitle: "ASEO — Ingeniería de software multiagente | Jorge Gasca",
    seoDescription: "Conoce ASEO, una arquitectura de cuatro agentes diseñada por Jorge Gasca, con diagramas interactivos y 167 pruebas end-to-end verificadas.",
    stageLabel: "Sistema interno de ingeniería",
    sourceLabel: "Código privado",
    role: "Diseñador y desarrollador",
    cardResult: "Cuatro roles especializados; 167/167 pruebas E2E aprobadas antes y después de integrar.",
    summary: "Diseñé e implementé una arquitectura de cuatro agentes que coordina la planificación, implementación de software, revisión independiente y verificación automatizada en procesos de desarrollo asistido por IA. Apliqué el sistema a un proyecto de software bilingüe real, con 167 pruebas end-to-end aprobadas antes y después de la integración.",
    ownership: "Diseñé e implementé ASEO de manera independiente para explorar cómo distintos agentes de inteligencia artificial podían colaborar en la planificación, implementación, revisión y verificación de software. Definí la lógica de orquestación, las responsabilidades de los agentes, los límites de ejecución y los controles de calidad, y posteriormente apliqué la arquitectura a un proceso real de desarrollo.",
    challenge: "La implementación asistida por IA necesita responsabilidades explícitas, límites de revisión y verificaciones reproducibles. Una explicación convincente no demuestra por sí sola que un cambio cumpla los criterios de aceptación ni que funcione después de integrarse en la aplicación real.",
    actions: [
      "Definí cuatro roles especializados con permisos explícitos, entregas estructuradas y límites de ejecución controlados por dictámenes.",
      "Apliqué aislamiento con worktrees, criterios de aceptación y verificaciones deterministas a un proceso real de entrega de software bilingüe.",
      "Separé la evidencia visible en GitHub de los controles reportados por la implementación y de los resultados que no fueron medidos.",
    ],
    outcome: "El cambio integrado cuenta con un pull request exitoso y dos ejecuciones de CI aprobadas, cada una con la misma suite de 167 pruebas. La evidencia pública respalda la verificación de regresiones, no una afirmación de desarrollo más rápido o completamente autónomo.",
    decisionRationale: "Separé planificación, implementación y revisión para que el agente que escribe un cambio no apruebe su propio trabajo. El CI externo complementa los juicios de los agentes con verificaciones repetibles del repositorio integrado.",
    reflection: "El resultado útil es un proceso de ingeniería trazable, no un multiplicador de productividad. Una optimización se revirtió tras mediciones inconclusas, reforzando la necesidad de distinguir intención de diseño, reportes internos y resultados visibles de forma independiente.",
    currentStatus: "Arquitectura interna aplicada, con código privado y evidencia pública de integración. La demostración representa una ejecución simulada, no una sesión de agentes en vivo.",
    limitations: [
      "La mayoría de las pruebas de navegador usó Chromium; los pequeños subconjuntos de Firefox y WebKit no demuestran cobertura completa entre navegadores.",
      "Los dictámenes internos y las reducciones históricas de auditoría son reportados por la implementación; no se midieron ahorros de tiempo, costos ni productividad comparativa.",
      "La optimización de rendimiento se revirtió tras mediciones inconclusas; no se afirma una mejora de rendimiento.",
    ],
    coverAlt: "Esquema de cuatro roles de agentes ASEO y nueve elementos distintos de proceso e infraestructura.",
    videoDescription: "Esquema estático de arquitectura; no se publica una ejecución grabada.",
    videoTranscript: "No se publica un video de recorrido para este sistema interno de ingeniería.",
  },
},
  },
];

export const caseStudySlugs = caseStudies.map((item) => item.slug);

const TODO_PLACEHOLDER = "TODO";

/**
 * Card metrics keep honest numbers only: while a metric value still carries a
 * TODO placeholder it renders in development (so gaps stay visible) and is
 * filtered out of production builds.
 */
export function visibleCardMetrics(study: CaseStudy): CaseStudyMetric[] {
  const metrics = study.metrics ?? [];
  if (process.env.NODE_ENV === "production") {
    return metrics.filter(
      (metric) =>
        !metric.value.en.startsWith(TODO_PLACEHOLDER) &&
        !metric.value.es.startsWith(TODO_PLACEHOLDER),
    );
  }
  return metrics;
}

export function getCaseStudy(slug: string) {
  return caseStudies.find((item) => item.slug === slug);
}

export function getNextCaseStudy(slug: CaseStudySlug) {
  const atlasOrder: CaseStudySlug[] = [
    "zentix",
    "minitiendai",
    "ordenai",
    "hablaya",
    "zentix-office",
    "tonalli-ai",
    "pizzago",
    "musas-beauty",
    "ixeli",
    "aseo",
  ];
  const currentIndex = atlasOrder.indexOf(slug);
  // Unlisted studies stay reachable by URL but never become a "next" target.
  for (let step = 1; step <= atlasOrder.length; step += 1) {
    const nextSlug = atlasOrder[(currentIndex + step) % atlasOrder.length];
    const next = caseStudies.find((item) => item.slug === nextSlug);
    if (next && !next.unlisted) return next;
  }
  return caseStudies[0];
}

const bySequence = (a: CaseStudy, b: CaseStudy) => a.sequence - b.sequence;

/** Case studies shown on the home page, in reading order. */
export const listedCaseStudies = caseStudies
  .filter((study) => !study.unlisted)
  .sort(bySequence);

/**
 * The three project sets of the home work section. Order matters: it is the
 * reading order used for the visible numbering (01, 02, …) on the cards.
 */
export function homeWorkGroups() {
  const signature = listedCaseStudies.filter((study) => study.featured);
  const web = listedCaseStudies.filter(
    (study) => !study.featured && study.group === "web",
  );
  const more = listedCaseStudies.filter(
    (study) => !study.featured && study.group !== "web",
  );
  return { signature, web, more };
}
