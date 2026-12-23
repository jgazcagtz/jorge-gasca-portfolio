import { CONTACT, emailHref, localePath, whatsappHref, type Locale } from "@/lib/site";

type AnswerPart = string | { label: string; href: string };

function linkedAnswer(...parts: AnswerPart[]) {
  return { parts, answer: parts.map(part => typeof part === "string" ? part : part.label).join("") };
}

export type HomeCopy = {
  nav: {
    work: string;
    approach: string;
    experience: string;
    cv: string;
    writing: string;
    contact: string;
    menu: string;
    theme: string;
    language: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    role: string;
    summary: string;
    availability: string;
    languages: string;
    primaryCta: string;
    secondaryCta: string;
    proofLabel: string;
  };
  work: {
    eyebrow: string;
    title: string;
    intro: string;
    featured: string;
    web: string;
    labs: string;
    viewCase: string;
  };
  testimonials: {
    eyebrow: string;
    title: string;
  };
  automationLab: {
    eyebrow: string;
    title: string;
    intro: string;
    recruiterTitle: string;
    recruiterPoints: string[];
    featuredLabel: string;
    detailLabel: string;
    workflowLabel: string;
    stackLabel: string;
    impactLabel: string;
    systemLabel: string;
    problemLabel: string;
    logicLabel: string;
    integrationsLabel: string;
    aiLabel: string;
    outcomeLabel: string;
    note: string;
  };
  approach: {
    eyebrow: string;
    title: string;
    intro: string;
    steps: Array<{
      title: string;
      body: string;
      capabilities: { title: string; items: string[] };
    }>;
  };
  experience: {
    eyebrow: string;
    title: string;
    intro: string;
    items: Array<{ period: string; title: string; body: string }>;
    cta: string;
  };
  partner: {
    label: string;
    body: string;
    cta: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    intro: string;
    rolesTitle: string;
    rolesBody: string;
    projectsTitle: string;
    projectsBody: string;
    whatsapp: string;
    email: string;
    linkedIn: string;
    phone: string;
  };
  footer: {
    note: string;
    rights: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    intro: string;
    items: Array<{ question: string; answer: string; parts?: AnswerPart[] }>;
  };
};

export const homeCopy: Record<Locale, HomeCopy> = {
  en: {
    nav: {
      work: "Selected work",
      approach: "How I work",
      experience: "Experience",
      cv: "CV",
      writing: "Writing",
      contact: "Contact",
      menu: "Menu",
      theme: "Change color theme",
      language: "Ver en español",
    },
    hero: {
      eyebrow: "Product systems · Sales automation · Delivery / Mexico City",
      headline: "I build products around the work customers need to do.",
      role: "Product Specialist at Apollo.io · Mexico City",
      summary:
        "Bilingual Product Specialist at Apollo.io in Mexico City. I build products like Zentix, CRM automation, and AI workflows in Spanish and English.",
      availability:
        "Open to roles in GTM systems, AI automation, and product, plus selected client work across SaaS, CRM, and AI workflows.",
      languages: "Spanish and English",
      primaryCta: "Explore signature work",
      secondaryCta: "View my CV",
      proofLabel: "{count} projects. Clear ownership. Honest evidence.",
    },
    work: {
      eyebrow: "Selected work",
      title: "Proof of how I think, build, and deliver.",
      intro:
        "Three signature systems lead the story, followed by web-development work and more products. Every case makes the problem, my role, the result, and the limits easy to scan before you go deeper.",
      featured: "Signature work",
      web: "Web development",
      labs: "More products and experiments",
      viewCase: "Read case study",
    },
    testimonials: {
      eyebrow: "Testimonials",
      title: "What people say after shipping with me.",
    },
    automationLab: {
      eyebrow: "Automation Lab",
      title: "An animated map of the AI + GTM systems I build.",
      intro:
        "This illustrative map does not show live activity. It turns my n8n workflow inventory into a sanitized, animated graph of intake, data enrichment, AI logic, outbound drafting, alerts, and operating loops. The point is the architecture: from business problem to data, automation, AI, and outcome.",
      recruiterTitle: "Recruiter mode",
      recruiterPoints: [
        "What it automates: lead research, signal monitoring, scoring, drafting, and intake triage.",
        "Why it matters: less manual ops, faster response cycles, and repeatable decision logic.",
        "What I built: workflow design, automation logic, AI steps, and the system handoff points.",
      ],
      featuredLabel: "Animated workflow graph",
      detailLabel: "Selected case study",
      workflowLabel: "Workflow",
      stackLabel: "Stack",
      impactLabel: "Business impact",
      systemLabel: "System view",
      problemLabel: "Problem",
      logicLabel: "Automation logic",
      integrationsLabel: "Integrations",
      aiLabel: "AI layer",
      outcomeLabel: "Outcome",
      note:
        "This is an emulated portfolio visualization based on read-only auditing of the live n8n workspace. Provider names, internal project names, credentials, URLs, and private data are intentionally replaced with generic system labels.",
    },
    approach: {
      eyebrow: "How I work",
      title: "A system for turning ambiguity into something usable.",
      intro:
        "I move from customer signal to connected workflow, then verify the complete journey on the screens and systems people actually use.",
      steps: [
        {
          title: "Discover",
          body: "I listen to the customer, watch the workflow, and identify the moment progress stops or confidence drops.",
          capabilities: {
            title: "Customer context",
            items: ["Customer discovery", "Journey mapping", "Onboarding", "Documentation"],
          },
        },
        {
          title: "Design",
          body: "I turn the desired outcome into a sequence the customer and the team can both understand.",
          capabilities: {
            title: "Product UX and QA",
            items: ["Responsive UX", "Prototyping", "Accessibility", "Behavioral QA"],
          },
        },
        {
          title: "Automate",
          body: "I connect the interface, CRM, automation, and APIs needed to make the journey work end to end.",
          capabilities: {
            title: "Sales and CRM workflows",
            items: ["Apollo.io", "HubSpot", "Zapier / Make", "Webhooks"],
          },
        },
        {
          title: "Verify",
          body: "I check desktop and mobile behavior, document what is still limited, and improve the flow from what I observe.",
          capabilities: {
            title: "Web and API quality",
            items: ["Release verification", "REST APIs", "React / Next.js", "Vercel"],
          },
        },
      ],
    },
    experience: {
      eyebrow: "Experience",
      title: "Product judgment grounded in customer conversations.",
      intro:
        "My background spans product delivery, sales, customer enablement, support, and teaching. That mix helps me explain complex tools and improve the moments where people lose momentum.",
      items: [
        {
          period: "May 2025 — Present",
          title: "Product Specialist · Apollo.io",
          body: "I help customers understand and adopt B2B SaaS workflows across prospecting, sequences, CRM, data quality, integrations, and deliverability.",
        },
        {
          period: "Mar 2024 — May 2025",
          title: "Product Development Manager · MiniTiendAI",
          body: "I led product development for a small-business storefront MVP, working across creation flows, responsive UX, commerce handoffs, QA, and releases.",
        },
        {
          period: "Earlier experience",
          title: "Sales, customer experience, and learning",
          body: "Earlier roles in sales, customer operations, and education taught me how to ask better questions, explain unfamiliar tools, and support people through change.",
        },
      ],
      cta: "Explore role-focused CVs",
    },
    partner: {
      label: "Marblism partner",
      body:
        "As a Marblism partner, I help teams evaluate where AI employees can remove repetitive work and connect the setup to a practical sales, customer, or operations workflow. This is a sponsored partner link.",
      cta: "Explore Marblism",
    },
    faq: {
      eyebrow: "Common questions",
      title: "What teams usually ask before working with me.",
      intro: "Direct answers about availability, working languages, engagement scope, and evidence.",
      items: [
        {
          question: "What is Jorge Gasca's current role?",
          answer: "Jorge Gasca is a Product Specialist at Apollo.io since May 2025. Before that, he was Product Development Manager at MiniTiendAI from March 2024 to May 2025, leading a small-business storefront MVP across creation flows, responsive UX, commerce handoffs, QA, and releases."
        },
        {
          question: "Is Jorge Gasca available for product roles or client work?",
          ...linkedAnswer("Yes. For product roles, contact Jorge at ", { label: CONTACT.email, href: emailHref("en", "role") }, " or on ", { label: "LinkedIn", href: CONTACT.linkedIn }, ". For client projects, share a brief on ", { label: "WhatsApp", href: whatsappHref("en") }, "."),
        },
        {
          question: "Which languages does Jorge Gasca work in?",
          answer: "Spanish (native) and English (C2), with working Portuguese. The portfolio and all CVs are fully bilingual."
        },
        {
          question: "What does the portfolio evidence show?",
          answer: "Each case study labels its stage (live MVP, live pilot, simulated POC, live client site), separates what shipped from what it changed, and states which checks were verified and what stayed hard, with privacy-reviewed screenshots and, where available, a video walkthrough."
        },
        {
          question: "Where can I see role-focused CVs?",
          ...linkedAnswer("Explore four bilingual, role-focused CVs at ", { label: "jgasca.io/cv", href: localePath("en", "/cv") }, ": GTM and revenue operations, product implementation, AI automation, and customer solutions. Each has a matching two-page PDF."),
        },
      ],
    },
    contact: {
      eyebrow: "Let’s talk",
      title: "Bring me the customer problem and the operational mess.",
      intro:
        "I’m open to product roles and selected projects involving sales automation, SaaS, CRM, and AI workflows.",
      rolesTitle: "Roles",
      rolesBody: "For product, product operations, sales automation, and customer experience opportunities, reach me by email or LinkedIn.",
      projectsTitle: "Projects",
      projectsBody: "For a sales automation, SaaS, CRM, or AI workflow project, send a short brief by email or WhatsApp.",
      whatsapp: "Message on WhatsApp",
      email: "Send an email",
      linkedIn: "Connect on LinkedIn",
      phone: "Call",
    },
    footer: {
      note: "Jorge Gasca · Product Specialist · AI & Sales Automation · Mexico City",
      rights: "Personal copy, branding, and product media are rights reserved.",
    },
  },
  es: {
    nav: {
      work: "Trabajo seleccionado",
      approach: "Cómo trabajo",
      experience: "Experiencia",
      cv: "CV",
      writing: "Escritos",
      contact: "Contacto",
      menu: "Menú",
      theme: "Cambiar tema de color",
      language: "View in English",
    },
    hero: {
      eyebrow: "Sistemas de producto · Automatización de ventas · Entrega / Ciudad de México",
      headline: "Diseño productos a partir de lo que el cliente necesita resolver.",
      role: "Product Specialist en Apollo.io · Ciudad de México",
      summary:
        "Product Specialist bilingüe en Apollo.io, Ciudad de México. Construyo productos como Zentix, automatizaciones de CRM y flujos con IA en español e inglés.",
      availability:
        "Estoy abierto a puestos de sistemas GTM, automatización con IA y producto, además de proyectos seleccionados de SaaS, CRM y flujos con IA.",
      languages: "Español e inglés",
      primaryCta: "Explorar proyectos clave",
      secondaryCta: "Ver mi CV",
      proofLabel: "{count} proyectos. Responsabilidad clara. Evidencia honesta.",
    },
    work: {
      eyebrow: "Proyectos destacados",
      title: "Evidencia de cómo pienso, construyo y entrego.",
      intro:
        "Tres sistemas clave abren la historia, seguidos por proyectos de desarrollo web y más productos. Cada caso permite entender rápido el problema, mi rol, el resultado y los límites antes de profundizar.",
      featured: "Proyectos clave",
      web: "Desarrollo web",
      labs: "Más productos y experimentos",
      viewCase: "Ver proyecto",
    },
    testimonials: {
      eyebrow: "Testimonios",
      title: "Lo que dicen las personas tras trabajar conmigo.",
    },
    automationLab: {
      eyebrow: "Automation Lab",
      title: "Un mapa animado de los sistemas de IA + GTM que construyo.",
      intro:
        "Este mapa ilustrativo muestra cómo organizo los flujos en n8n: recepción de solicitudes, enriquecimiento de datos, redacción de mensajes, alertas y revisiones periódicas. No muestra actividad en tiempo real.",
      recruiterTitle: "Modo recruiter",
      recruiterPoints: [
        "Qué automatiza: investigación de prospectos, seguimiento de señales, priorización de solicitudes y redacción de mensajes.",
        "Por qué importa: menos trabajo manual, ciclos de respuesta más rápidos y lógica repetible para decidir.",
        "Qué construí: diseño del workflow, lógica de automatización, pasos con IA y puntos de handoff del sistema.",
      ],
      featuredLabel: "Grafo animado de workflows",
      detailLabel: "Caso seleccionado",
      workflowLabel: "Workflow",
      stackLabel: "Stack",
      impactLabel: "Impacto de negocio",
      systemLabel: "Vista del sistema",
      problemLabel: "Problema",
      logicLabel: "Lógica de automatización",
      integrationsLabel: "Integraciones",
      aiLabel: "Capa de IA",
      outcomeLabel: "Resultado",
      note:
        "Esta es una visualización emulada para portafolio basada en una auditoría read-only del workspace real en n8n. Nombres de proveedores, proyectos internos, credenciales, URLs y datos privados se reemplazan intencionalmente con etiquetas genéricas de sistema.",
    },
    approach: {
      eyebrow: "Cómo trabajo",
      title: "Un sistema para convertir ambigüedad en algo útil.",
      intro:
        "Paso de la señal del cliente al flujo conectado y después verifico el recorrido completo en las pantallas y sistemas que las personas usan.",
      steps: [
        {
          title: "Descubrir",
          body: "Escucho al cliente, observo el flujo y ubico el momento en que se detiene el avance o aparecen dudas.",
          capabilities: {
            title: "Contexto del cliente",
            items: ["Descubrimiento", "Diseño de recorridos", "Onboarding", "Documentación"],
          },
        },
        {
          title: "Diseñar",
          body: "Convierto el resultado esperado en una secuencia clara para el cliente y para el equipo.",
          capabilities: {
            title: "UX de producto y QA",
            items: ["UX responsive", "Prototipado", "Accesibilidad", "QA de comportamiento"],
          },
        },
        {
          title: "Automatizar",
          body: "Conecto la interfaz, el CRM, las automatizaciones y las APIs necesarias para completar el recorrido.",
          capabilities: {
            title: "Flujos de ventas y CRM",
            items: ["Apollo.io", "HubSpot", "Zapier / Make", "Webhooks"],
          },
        },
        {
          title: "Verificar",
          body: "Reviso el comportamiento en desktop y móvil, documento los límites y ajusto el flujo según lo que encuentro.",
          capabilities: {
            title: "Calidad web y de APIs",
            items: ["Verificación de releases", "APIs REST", "React / Next.js", "Vercel"],
          },
        },
      ],
    },
    experience: {
      eyebrow: "Experiencia",
      title: "Criterio de producto basado en conversaciones con clientes.",
      intro:
        "Mi experiencia reúne entrega de producto, ventas, habilitación de clientes, soporte y enseñanza. Esa combinación me ayuda a explicar herramientas complejas y mejorar los momentos donde las personas pierden impulso.",
      items: [
        {
          period: "Mayo 2025 — Actualidad",
          title: "Product Specialist · Apollo.io",
          body: "Ayudo a clientes a entender y adoptar flujos SaaS B2B de prospección, secuencias, CRM, calidad de datos, integraciones y entregabilidad.",
        },
        {
          period: "Marzo 2024 — Mayo 2025",
          title: "Product Development Manager · MiniTiendAI",
          body: "Lideré el desarrollo de un MVP de tiendas para pequeños negocios, desde los flujos de creación y la UX responsive hasta las conexiones comerciales, el QA y los lanzamientos.",
        },
        {
          period: "Experiencia anterior",
          title: "Ventas, experiencia de cliente y aprendizaje",
          body: "Mis roles anteriores en ventas, atención a clientes y educación me enseñaron a hacer mejores preguntas, explicar herramientas nuevas y acompañar procesos de cambio.",
        },
      ],
      cta: "Explorar CVs por tipo de puesto",
    },
    partner: {
      label: "Partner de Marblism",
      body:
        "Como partner de Marblism, ayudo a evaluar dónde los empleados con IA pueden reducir trabajo repetitivo y conecto la configuración con flujos prácticos de ventas, clientes u operaciones. Este es un enlace patrocinado de partner.",
      cta: "Conocer Marblism",
    },
    faq: {
      eyebrow: "Preguntas frecuentes",
      title: "Lo que los equipos suelen preguntar antes de trabajar conmigo.",
      intro: "Respuestas directas sobre disponibilidad, idiomas, alcance y evidencia.",
      items: [
        {
          question: "¿Cuál es el rol actual de Jorge Gasca?",
          answer: "Jorge Gasca es Product Specialist en Apollo.io desde mayo de 2025. Antes fue Product Development Manager en MiniTiendAI de marzo de 2024 a mayo de 2025, liderando un MVP de tiendas para pequeños negocios: flujos de creación, UX responsive, handoffs de comercio, QA y lanzamientos."
        },
        {
          question: "¿Está Jorge Gasca disponible para puestos o proyectos?",
          ...linkedAnswer("Sí. Para hablar de una vacante, escríbele a ", { label: CONTACT.email, href: emailHref("es", "role") }, " o contáctalo por ", { label: "LinkedIn", href: CONTACT.linkedIn }, ". Para un proyecto, comparte los detalles por ", { label: "WhatsApp", href: whatsappHref("es") }, "."),
        },
        {
          question: "¿En qué idiomas trabaja Jorge Gasca?",
          answer: "Español (nativo) e inglés (C2), con portugués funcional. El portafolio y todos los CVs son completamente bilingües."
        },
        {
          question: "¿Qué muestra la evidencia del portafolio?",
          answer: "Cada caso etiqueta su etapa (MVP en vivo, piloto en vivo, POC simulado, sitio de cliente en vivo), distingue qué se lanzó de qué cambió, y señala qué revisiones quedaron verificadas y qué siguió difícil, con medios revisados en privacidad."
        },
        {
          question: "¿Dónde puedo ver los CVs por tipo de puesto?",
          ...linkedAnswer("Consulta los cuatro CV por tipo de puesto en ", { label: "jgasca.io/es/cv", href: localePath("es", "/cv") }, ": operaciones comerciales, implementación de producto, automatización con IA y soluciones para clientes. Cada uno incluye un PDF de dos páginas."),
        },
      ],
    },
    contact: {
      eyebrow: "Hablemos",
      title: "Tráeme el problema del cliente y el desorden operativo.",
      intro:
        "Estoy abierto a puestos de producto y a proyectos seleccionados de automatización de ventas, SaaS, CRM y flujos con IA.",
      rolesTitle: "Oportunidades laborales",
      rolesBody: "Para puestos de producto, operaciones de producto, automatización de ventas o experiencia de cliente, contáctame por correo o LinkedIn.",
      projectsTitle: "Proyectos",
      projectsBody: "Para un proyecto de automatización de ventas, SaaS, CRM o flujos con IA, envíame un breve contexto por correo o WhatsApp.",
      whatsapp: "Escribir por WhatsApp",
      email: "Enviar correo",
      linkedIn: "Conectar en LinkedIn",
      phone: "Llamar",
    },
    footer: {
      note: "Jorge Gasca · Especialista de Producto · IA y Automatización de Ventas · Ciudad de México",
      rights: "El contenido personal, la marca y los medios de producto tienen derechos reservados.",
    },
  },
};
