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
  {
    slug: "zentix-crm-handoff",
    date: "2026-12-22",
    copy: {
      en: {
        title: "The CRM handoff in Zentix starts with customer context",
        dek: "A conversation moving between channels is not enough. The useful handoff carries the customer context into follow-up without crossing account boundaries.",
        seoTitle: "Zentix: customer context in the CRM handoff | Jorge Gasca",
        seoDescription: "How Jorge Gasca connected Zentix conversations, shared contacts, CRM follow-up, and human handoff while keeping public checks separate from private actions.",
        sections: [
          {
            heading: "Keep the customer, not the channel, at the center",
            paragraphs: [
              "In the [Zentix case study](/work/zentix), the operating problem is a customer who starts in one channel and continues in another. Without a shared contact record and clear handoff rules, the team loses context and the customer has to repeat the story.",
              "I framed the product around that continuity: agent setup, conversations from the web, WhatsApp, and Telegram, CRM follow-up, and human handoff belong to the same journey. The organizing question was which context needed to follow the customer, not how many channels the interface could display.",
            ],
          },
          {
            heading: "Connect the conversation to follow-up",
            paragraphs: [
              "I connected conversations with contacts, leads, deals, appointments, quotes, and notifications. Those connections make CRM follow-up part of the conversation journey rather than a separate collection of screens. The case documents that product flow; it does not publish a required-field schema or a guarantee that every downstream action completed.",
              "Customer identity and context also set a boundary. I kept public checks read-only and separate from authenticated, account-bound actions. A public widget should not trigger private CRM work without the right identity and context, even when the conversation itself is easy to demonstrate.",
            ],
          },
          {
            heading: "Verify the journey at its boundaries",
            paragraphs: [
              "The checks documented in the case cover the widget, webhooks, authentication boundaries, and responsive dashboard behavior as one journey. That scope matters: a working screen alone says less about a handoff than the relationship between the conversation, its account boundary, and the follow-up flow.",
              "This follows the standard in [what verified means](/writing/what-verified-means): name the checks that were actually run, rather than treating verified as a claim about everything beyond the interface. The case describes what I built and checked; it does not establish an external provider's delivery guarantee.",
            ],
          },
          {
            heading: "Keep the limitations beside the handoff",
            paragraphs: [
              "The public screenshots and walkthrough use example content. They do not expose customer accounts, private conversations, or admin tools. Zentix is documented as a live B2B SaaS product, while its repository and account areas remain private.",
              "Those limitations are part of reading the result correctly. The walkthrough shows how setup, channels, CRM, and human handoff fit together. It does not prove message delivery by an external messaging or AI provider, nor does it justify a claim about customer response times or business impact.",
            ],
          },
        ],
      },
      es: {
        title: "El traspaso al CRM en Zentix empieza por el contexto",
        dek: "Cambiar de canal no debería obligar al cliente a contar todo otra vez. En Zentix, esa pregunta organiza el recorrido y los límites de las acciones privadas.",
        seoTitle: "Zentix: contexto del cliente y traspaso al CRM | Jorge Gasca",
        seoDescription: "Cómo conecté en Zentix las conversaciones, los contactos y el seguimiento en CRM, sin confundir las consultas públicas con las acciones privadas de cada cuenta.",
        sections: [
          {
            heading: "La continuidad importa más que el canal",
            paragraphs: [
              "El problema del [caso de Zentix](/es/work/zentix) aparece cuando una persona empieza una conversación por un canal y la continúa por otro. Si no hay un contacto compartido y reglas claras para el traspaso, el equipo pierde información y el cliente termina explicando de nuevo lo que necesita.",
              "Por eso reuní la configuración del agente, las conversaciones web, WhatsApp y Telegram, el seguimiento en CRM y la atención humana en un mismo recorrido. La decisión que ordenó el producto fue qué contexto debía acompañar al cliente, no cuántos canales podía mostrar una pantalla.",
            ],
          },
          {
            heading: "Del mensaje al seguimiento, con identidad y contexto",
            paragraphs: [
              "Conecté las conversaciones con contactos, prospectos, oportunidades, citas, cotizaciones y notificaciones. Así, el seguimiento comercial forma parte del recorrido de la conversación. El caso muestra esa relación; no publica un esquema de campos obligatorios ni confirma que cada acción posterior haya terminado.",
              "También separé las consultas públicas, de solo lectura, de las acciones privadas de cada cuenta. Que un widget pueda mostrar una conversación no le da permiso para ejecutar tareas en el CRM: para eso hacen falta la identidad y el contexto correctos.",
            ],
          },
          {
            heading: "Qué se revisó como un solo recorrido",
            paragraphs: [
              "El caso documenta pruebas del widget, los webhooks, los límites de autenticación y el comportamiento responsive del panel. Revisarlos como un recorrido permite describir algo más útil que una pantalla aislada: cómo se relacionan la conversación, la cuenta y el seguimiento.",
              "Es el mismo criterio de [qué significa verificado](/es/writing/what-verified-means): decir qué se revisó, sin extender la etiqueta a todo lo que pasa después. Lo que construí y probé no equivale a una garantía de entrega de los proveedores externos.",
            ],
          },
          {
            heading: "Las limitaciones también explican el resultado",
            paragraphs: [
              "Las capturas y el recorrido públicos usan contenido de ejemplo. No muestran cuentas de clientes, conversaciones privadas ni herramientas administrativas. Zentix se presenta como un SaaS B2B en operación, con el repositorio y las áreas de cuenta privados.",
              "Ese límite de evidencia importa. El recorrido deja ver cómo encajan la configuración, los canales, el CRM y la atención humana; no confirma la entrega de un proveedor de mensajería o IA. Tampoco permite afirmar tiempos de respuesta de clientes ni impacto comercial medido.",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "minitiendai-storefront-flow",
    date: "2026-12-22",
    copy: {
      en: {
        title: "MiniTiendAI: a store creation flow that does not depend on AI",
        dek: "The MVP offered several ways into a useful storefront. Generation could accelerate setup, but the merchant still needed a way to edit and move forward.",
        seoTitle: "MiniTiendAI: from idea to editable store | Jorge Gasca",
        seoDescription: "The MiniTiendAI MVP creation flow: AI, templates, manual entry, and imports, followed by owner editing, responsive shopping, and an external WhatsApp handoff.",
        sections: [
          {
            heading: "Offer more than one starting point",
            paragraphs: [
              "The [MiniTiendAI case study](/work/minitiendai) starts with a first-time seller who needs a useful storefront without learning a complicated dashboard. I brought AI-assisted, template, manual, and import-based creation into one product journey instead of making generation the only entrance.",
              "The product helps a small business create a shareable store or menu, organize products, and turn a cart into a WhatsApp order. That is the scope of the MVP described in the case, not a claim that it replaces every part of a larger commerce platform.",
            ],
          },
          {
            heading: "Let the owner correct the first result",
            paragraphs: [
              "I treated AI generation as an accelerator, not a gate. Manual editing remained available when generation was unavailable or produced something the owner did not want. The owner could preview and edit the store before sharing it, rather than having to accept the first generated result.",
              "My work also covered storefront themes, product data, catalog, cart, ordering, and image fallbacks on desktop and mobile. The design principle was to shorten setup without taking control away from the owner. The case does not give a measured setup-time reduction, so I do not attach a number to that intention.",
            ],
          },
          {
            heading: "Check ownership as well as shopping",
            paragraphs: [
              "The documented checks include authentication, store ownership, saved dashboard state, and the handoff from cart to WhatsApp. Store creation and shopping are connected in the product, but they ask different questions: who can manage the store, and how can a shopper move from catalog to order handoff?",
              "The public walkthrough follows a synthetic restaurant store, adds a demo item to the cart, and reaches WhatsApp without sending a message. It makes the journey inspectable without presenting a merchant's actual products, orders, or customer account as public evidence.",
            ],
          },
          {
            heading: "What the MVP evidence leaves out",
            paragraphs: [
              "The limitations are explicit: owner, admin, and customer account data stay out of the portfolio. WhatsApp and provider-hosted payment links are external handoffs. Opening one does not confirm that a message was delivered or a payment settled.",
              "As in [what verified means](/writing/what-verified-means), those boundaries belong beside the result. The evidence supports the creation and storefront journey, not a merchant's revenue or a future feature roadmap. I can describe the choices in this MVP without claiming outcomes that the demo cannot establish.",
            ],
          },
        ],
      },
      es: {
        title: "MiniTiendAI: llegar a una tienda sin depender de la IA",
        dek: "Para quien vende por primera vez, generar algo no basta. El recorrido tenía que permitir elegir cómo empezar, revisar la tienda y corregirla antes de compartirla.",
        seoTitle: "MiniTiendAI: de la idea a una tienda editable | Jorge Gasca",
        seoDescription: "El recorrido del MVP de MiniTiendAI reúne IA, plantillas, carga manual e importación, con edición del dueño, compra responsive y un paso externo a WhatsApp.",
        sections: [
          {
            heading: "No todos los negocios empiezan igual",
            paragraphs: [
              "El [caso de MiniTiendAI](/es/work/minitiendai) parte de alguien que quiere vender sin aprender un panel complicado. Reuní la creación asistida por IA, las plantillas, la carga manual y la importación en un mismo recorrido. Generar contenido era una opción para empezar, no el requisito para abrir una tienda.",
              "El alcance del MVP era concreto: crear una tienda o menú compartible, ordenar productos y llevar un carrito hacia un pedido por WhatsApp. Eso describe un recorrido útil para un negocio pequeño, no la sustitución de todas las funciones de una plataforma de comercio más grande.",
            ],
          },
          {
            heading: "La primera propuesta no tiene la última palabra",
            paragraphs: [
              "Mantuve la edición manual cuando la generación no estaba disponible o el resultado no servía al negocio. El dueño podía revisar y editar la tienda antes de compartirla. La IA debía ayudar a avanzar, no dejar a la persona atorada con una propuesta que no podía corregir.",
              "También trabajé los temas de la tienda, los datos de producto, el catálogo, el carrito, el pedido y los reemplazos de imagen en desktop y móvil. La intención era facilitar la configuración sin quitarle control al dueño; el caso no aporta una reducción de tiempo medida y no la presento como tal.",
            ],
          },
          {
            heading: "Revisar quién administra y cómo compra el cliente",
            paragraphs: [
              "Las pruebas documentadas incluyen autenticación, propiedad de las tiendas, estado guardado del panel y el paso del carrito a WhatsApp. No basta con ver un catálogo: también importa quién puede administrar la tienda y cómo llega el comprador al siguiente paso.",
              "En el recorrido público se abre la tienda ficticia de un restaurante, se agrega un producto de demostración y se llega a WhatsApp sin enviar el mensaje. Así se puede entender el flujo sin publicar productos reales, pedidos ni datos de una cuenta de cliente.",
            ],
          },
          {
            heading: "Limitaciones de lo que muestra el MVP",
            paragraphs: [
              "La información de dueños, administradores y clientes queda fuera del portafolio. WhatsApp y los enlaces de pago llevan a servicios externos: abrirlos no confirma la entrega del mensaje ni la liquidación del pago. Esa es una frontera de la evidencia, no un detalle que convenga esconder.",
              "Como explico en [qué significa verificado](/es/writing/what-verified-means), el alcance de la revisión debe acompañar al resultado. Aquí puedo hablar de la creación de tiendas y del recorrido de compra; no de ingresos de un comercio ni de una lista de funciones futuras que el caso no documenta.",
            ],
          },
        ],
      },
    },
  },
  {
    slug: "pizzago-provider-payments",
    date: "2026-12-22",
    copy: {
      en: {
        title: "PizzaGo: payment links mark the edge of the ordering flow",
        dek: "The storefront and branch panel are one product. Payment settlement is a different claim, and a provider link does not make that claim for the portfolio.",
        seoTitle: "PizzaGo: provider payments and product scope | Jorge Gasca",
        seoDescription: "PizzaGo's pickup flow, rebrandable licensing model, and provider-hosted payment links: what the product covers and why the demo does not prove settlement.",
        sections: [
          {
            heading: "Build the ordering journey around the branch",
            paragraphs: [
              "In the [PizzaGo case study](/work/pizzago), I built an ordering journey from branch selection through cart, payment method, and an order status the customer can follow. The admin panel adds branches, an editable menu, and reporting to the pickup storefront.",
              "Payments are handed to PayPal, Stripe, or Mercado Pago links. That describes an external payment boundary in the product, not an in-house checkout claim. A portfolio visitor seeing the order flow has not thereby seen a settled transaction.",
            ],
          },
          {
            heading: "Keep licensing and payment claims separate",
            paragraphs: [
              "I kept branding, currency, logo, and contact details in one configuration file so the same build could be rebranded and resold. The case also documents license offers for agencies serving restaurant clients. Those are the stated product and licensing choices, not evidence that an agency completed a payment integration.",
              "The documented infrastructure decision was static hosting with Firebase instead of adding a server. The case does not establish that licensing caused the provider-link payment choice, so I do not turn those neighboring facts into a claim about its original motivation.",
            ],
          },
          {
            heading: "A boundary is not a payment receipt",
            paragraphs: [
              "The consequence for the portfolio is specific: I can show the ordering journey and name the payment providers, but I cannot use the link opening as proof of settlement. That is the same distinction explained in [what verified means](/writing/what-verified-means), where the claim stops at the scope of the check.",
              "The case does not document settlement confirmation, reconciliation, or refund behavior. This note therefore does not claim those capabilities are present or absent. It keeps the payment discussion at the provider-link boundary that the existing evidence actually supports.",
            ],
          },
          {
            heading: "Read the demo with its limitations",
            paragraphs: [
              "The sales page and storefront demo were recorded in September 2026; neither currently has a verified live link in the case. The walkthrough uses a seed menu, and the orders in the landing illustration are product mockups rather than customer activity. The repository and license delivery remain private.",
              "These limitations rule out claims about real merchant orders, revenue, or successful charges. They still leave a useful product story: pickup ordering, branch administration, editable branding, and a licensing offer, with the payment handoff clearly separated from what the public demo can prove.",
            ],
          },
        ],
      },
      es: {
        title: "PizzaGo: el enlace de pago marca hasta dónde llega la evidencia",
        dek: "Ver el carrito y elegir un método de pago no demuestra una cobranza. La tienda, el panel de sucursales y la liquidación del proveedor son alcances distintos.",
        seoTitle: "PizzaGo: enlaces de pago y alcance del producto | Jorge Gasca",
        seoDescription: "El flujo pickup de PizzaGo, su modelo de licencias y los enlaces de pago externos: qué cubre el producto y por qué la demo no confirma una cobranza liquidada.",
        sections: [
          {
            heading: "Primero, saber qué sucursal prepara el pedido",
            paragraphs: [
              "En el [caso de PizzaGo](/es/work/pizzago) construí el recorrido desde la selección de sucursal hasta el carrito, el método de pago y un estado que el cliente puede seguir. El panel agrega administración de sucursales, menú editable y reportes a la tienda pickup.",
              "Los pagos se delegan a enlaces de PayPal, Stripe o Mercado Pago. Es un paso hacia un proveedor externo, no una afirmación de checkout propio. Que el recorrido permita elegir cómo pagar no demuestra que se haya liquidado una transacción.",
            ],
          },
          {
            heading: "Una licencia no confirma una integración de pagos",
            paragraphs: [
              "Concentré marca, moneda, logo y contacto en un archivo de configuración para que el mismo código pudiera renombrarse y revenderse. El caso también documenta una oferta de licencias para agencias con clientes restauranteros. Eso describe el modelo del producto; no prueba que una agencia haya completado una integración de pagos.",
              "La decisión de infraestructura que sí aparece en el caso es usar hosting estático y Firebase en lugar de agregar un servidor. No se documenta que el modelo de licencias haya causado la elección de enlaces de pago. Prefiero conservar esa diferencia antes que inventar una explicación retrospectiva.",
            ],
          },
          {
            heading: "Llegar al proveedor no equivale a cobrar",
            paragraphs: [
              "La consecuencia para el portafolio es puntual: puedo mostrar el recorrido de pedido y nombrar los proveedores, pero no usar la apertura del enlace como comprobante de pago. Es la misma distinción de [qué significa verificado](/es/writing/what-verified-means): la afirmación termina donde termina la revisión.",
              "El caso no documenta confirmaciones de liquidación, conciliación ni devoluciones. Por eso esta nota no afirma que esas capacidades existan o falten. La conversación sobre pagos se mantiene en el límite que sí sostiene la evidencia: el paso al enlace del proveedor.",
            ],
          },
          {
            heading: "Las limitaciones de una demo archivada",
            paragraphs: [
              "La página de ventas y la tienda demo se grabaron en septiembre de 2026; el caso no ofrece un enlace activo verificado para ninguna. El recorrido usa un menú semilla, y los pedidos de la ilustración son maquetas, no actividad de clientes. El repositorio y la entrega de licencias siguen siendo privados.",
              "Con esos límites no puedo afirmar pedidos reales, ingresos ni cobros exitosos de un comercio. Sí puedo explicar el producto que construí: pedidos pickup, panel con sucursales, marca editable y una oferta de licencia, sin confundir ese trabajo con lo que ocurre después del enlace de pago.",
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
