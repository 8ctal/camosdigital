import { CALENDLY_URL, CONTACT_EMAIL, FACEBOOK_URL, INSTAGRAM_URL } from "@/lib/site";

/**
 * Flee's knowledge base — the only thing the assistant is allowed to say.
 * Phase 1 of ASSISTANT.md: no model, no account, no cost. Each entry is one
 * complete answer to one question, tagged with the words a visitor would
 * actually type. `search()` keeps the same signature the vector-backed
 * version will have later, so the route never changes.
 *
 * FACTS ONLY. Nothing here may be invented: no prices, no client names, no
 * metrics. If a fact is not confirmed by the owner, it does not belong here.
 */

export type CtaKind = "calendly" | "email" | "quote";

export type KbEntry = {
  id: string;
  /** words a visitor types — accents optional, both languages */
  tags: readonly string[];
  es: string;
  en: string;
  cta?: CtaKind;
};

export const KB: readonly KbEntry[] = [
  {
    id: "contact",
    tags: [
      "contacto", "contactar", "correo", "email", "mail", "escribir", "telefono",
      "hablar", "comunicar", "contact", "reach", "phone", "write",
    ],
    es: `Puedes escribirnos a ${CONTACT_EMAIL} y respondemos en menos de 24 horas. Si prefieres hablar, agenda 30 minutos en el calendario. También estamos en Facebook e Instagram como @camosdigital.`,
    en: `Write to us at ${CONTACT_EMAIL} — we answer within 24 hours. If you'd rather talk, book 30 minutes on the calendar. We're also on Facebook and Instagram as @camosdigital.`,
    cta: "email",
  },
  {
    id: "book",
    tags: [
      "agendar", "cita", "llamada", "reunion", "calendly", "calendario", "hablar",
      "book", "call", "meeting", "schedule", "demo",
    ],
    es: "Agendar es el primer paso: una llamada de 30 minutos donde revisamos tu negocio y qué necesitas. Sales de ahí con un diagnóstico, y en 48 horas hábiles tienes propuesta con precio fijo.",
    en: "Booking is the first step: a 30-minute call where we go through your business and what you need. You leave with a diagnosis, and within 48 business hours you have a proposal with a fixed price.",
    cta: "calendly",
  },
  {
    id: "services",
    tags: [
      "servicios", "que hacen", "ofrecen", "trabajan", "ayudar", "services",
      "what do you do", "offer",
    ],
    es: "Trabajamos en tres frentes: branding (marca, identidad, sistema visual), software a medida (sitios web, e-commerce, web apps y apps móviles) y marketing digital (SEO, GEO, contenido, performance y automatización con IA). Puedes contratarlos por separado o juntos.",
    en: "We work on three fronts: branding (identity and visual system), custom software (websites, e-commerce, web apps and mobile apps) and digital marketing (SEO, GEO, content, performance and AI automation). Hire them separately or together.",
  },
  {
    id: "branding",
    tags: [
      "marca", "branding", "identidad", "logo", "logotipo", "naming", "manual",
      "brand", "identity", "visual",
    ],
    es: "En branding hacemos naming, identidad visual, sistema de marca y manual de uso. El objetivo es simple: que te reconozcan en dos segundos y que la marca se sostenga igual en la web, en redes y en impreso.",
    en: "Branding covers naming, visual identity, the brand system and usage guidelines. The goal is simple: people recognise you in two seconds, and the brand holds up on the web, on social and in print.",
  },
  {
    id: "software",
    tags: [
      "web", "pagina", "sitio", "software", "app", "aplicacion", "movil", "android",
      "ios", "tienda", "ecommerce", "e-commerce", "landing", "sistema", "plataforma",
      "website", "mobile", "store", "dashboard",
    ],
    es: "Construimos software a medida: landing pages, sitios corporativos, tiendas online, web apps y apps móviles para iOS y Android desde una sola base de código. Todo sale a producción con analítica y SEO técnico, y el código queda a tu nombre.",
    en: "We build custom software: landing pages, corporate sites, online stores, web apps and mobile apps for iOS and Android from a single codebase. Everything ships with analytics and technical SEO, and the code is yours.",
  },
  {
    id: "marketing",
    tags: [
      "marketing", "seo", "geo", "publicidad", "anuncios", "ads", "posicionamiento",
      "google", "contenido", "redes", "automatizacion", "ia", "ai", "growth",
    ],
    es: "En marketing digital cubrimos SEO técnico y de contenido, GEO (que las IA como ChatGPT o Gemini te citen), campañas de performance y automatización con IA para tareas repetitivas. Todo se mide: cada mes recibes un reporte con qué movió los números.",
    en: "Digital marketing covers technical and content SEO, GEO (getting cited by AI answers like ChatGPT or Gemini), performance campaigns and AI automation for repetitive work. Everything is measured: each month you get a report on what moved the numbers.",
  },
  {
    id: "price",
    tags: [
      "precio", "cuanto", "cuesta", "vale", "costo", "presupuesto", "cotizacion",
      "cotizar", "tarifa", "price", "cost", "budget", "quote", "how much",
    ],
    es: "No vendemos paquetes cerrados de catálogo porque el precio depende del alcance. Después de una llamada de 30 minutos recibes una propuesta con alcance definido y precio fijo: lo que ves es lo que pagas. También puedes armar tu cotización en la sección de cotización de esta página.",
    en: "We don't sell off-the-shelf packages because price depends on scope. After a 30-minute call you get a proposal with defined scope and a fixed price: what you see is what you pay. You can also build your quote in the quote section of this page.",
    cta: "quote",
  },
  {
    id: "timeline",
    tags: [
      "tiempo", "tarda", "demora", "plazo", "cuando", "semanas", "entrega", "rapido",
      "how long", "time", "weeks", "deadline",
    ],
    es: "Una landing suele estar en producción en 2 o 3 semanas. Un sitio corporativo o una tienda toman entre 4 y 8 semanas. El software a medida y las apps dependen del alcance, y el cronograma queda por escrito en la propuesta antes de empezar.",
    en: "A landing page is usually live in 2 to 3 weeks. A corporate site or a store takes 4 to 8 weeks. Custom software and apps depend on scope, and the schedule is written into the proposal before we start.",
  },
  {
    id: "process",
    tags: [
      "proceso", "como trabajan", "fases", "etapas", "metodologia", "pasos",
      "process", "how do you work", "phases", "steps",
    ],
    es: "Seis fases: descubrimiento (día 1), propuesta y cotización (48 horas), estrategia y diseño (semanas 1–2), construcción (semanas 2–5), lanzamiento (semana 6) y crecimiento mensual. Cada fase termina con algo en tus manos, no con una promesa.",
    en: "Six phases: discovery (day 1), proposal and quote (48 hours), strategy and design (weeks 1–2), build (weeks 2–5), launch (week 6) and monthly growth. Every phase ends with something in your hands, not a promise.",
  },
  {
    id: "ownership",
    tags: [
      "propiedad", "codigo", "dominio", "hosting", "accesos", "mio", "dueño",
      "ownership", "code", "domain", "access",
    ],
    es: "Dominio, hosting, código y cuentas de analítica quedan a tu nombre y con tus accesos. Si algún día quieres seguir con otro equipo, te llevas todo sin pedir permiso.",
    en: "Domain, hosting, code and analytics accounts are in your name with your access. If you ever continue with another team, you take everything with you.",
  },
  {
    id: "location",
    tags: [
      "donde", "ubicacion", "colombia", "bogota", "pais", "remoto", "presencial",
      "internacional", "where", "location", "remote", "country",
    ],
    es: "Somos un estudio colombiano y trabajamos 100% en remoto, así que la ubicación no es problema. Las reuniones son por video y el avance vive en un enlace de pruebas que puedes abrir cuando quieras.",
    en: "We're a Colombian studio working fully remote, so location is not a problem. Meetings happen over video and progress lives on a staging link you can open any time.",
  },
  {
    id: "aftercare",
    tags: [
      "mantenimiento", "soporte", "despues", "lanzamiento", "mensual", "garantia",
      "support", "maintenance", "after launch", "monthly",
    ],
    es: "Después del lanzamiento puedes quedarte con el plan de crecimiento mensual (datos, contenido, experimentos y automatizaciones) o quedarte solo con el sitio. No hay contratos que te amarren para poder lanzar.",
    en: "After launch you can keep the monthly growth plan (data, content, experiments and automations) or keep just the site. No contracts lock you in to launch.",
  },
  {
    id: "portfolio",
    tags: [
      "portafolio", "trabajos", "casos", "ejemplos", "proyectos", "clientes",
      "portfolio", "work", "examples", "cases",
    ],
    es: "En la sección de portafolio hay 18 piezas que puedes abrir una por una para ver cómo se resolvió cada una. Son marcas de demostración creadas por nosotros para mostrar el oficio, no clientes reales.",
    en: "The portfolio section has 18 pieces you can open one by one to see how each was solved. They are demo brands we created to show craft — not real clients.",
  },
  {
    id: "social",
    tags: [
      "redes", "instagram", "facebook", "sociales", "seguir", "social", "follow",
    ],
    es: `Estamos en Instagram (${INSTAGRAM_URL}) y en Facebook (${FACEBOOK_URL}). Ahí publicamos el trabajo nuevo.`,
    en: `We're on Instagram (${INSTAGRAM_URL}) and Facebook (${FACEBOOK_URL}). That's where new work gets posted.`,
  },
  {
    id: "flee",
    tags: [
      "flee", "quien eres", "robot", "muñeco", "asistente", "bot", "personaje",
      "who are you", "mascot", "assistant",
    ],
    es: "Soy Flee, la inteligencia residente de CAMOS. Vivo en esta página y respondo lo básico: servicios, proceso, tiempos y cómo contactarnos. Lo que no sé, te lo pasa un humano.",
    en: "I'm Flee, the resident intelligence at CAMOS. I live on this page and answer the basics: services, process, timings and how to reach us. Anything else goes to a human.",
  },
];

/** what a visitor is offered when the answer is not in the KB */
export const HANDOFF = {
  es: `Eso mejor te lo responde el equipo. Escríbenos a ${CONTACT_EMAIL} o agenda una llamada de 30 minutos y lo resolvemos ahí mismo.`,
  en: `That one is better answered by the team. Write to ${CONTACT_EMAIL} or book a 30-minute call and we'll settle it there.`,
} as const;

export const CTA_URL: Record<CtaKind, string> = {
  calendly: CALENDLY_URL,
  email: `mailto:${CONTACT_EMAIL}`,
  quote: "#quote",
};

const STOP_WORDS = new Set([
  "que", "como", "para", "por", "con", "una", "uno", "los", "las", "del", "the",
  "and", "for", "you", "your", "are", "can", "does", "his", "her", "hacen",
  "tienen", "puedo", "quiero", "hola", "buenas", "dias", "tardes",
]);

/** lowercase, strip accents and punctuation, drop filler words */
export function tokenize(input: string): readonly string[] {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

export type KbHit = { entry: KbEntry; score: number };

/**
 * Keyword overlap against each entry's tags. Deliberately simple: with under
 * a hundred entries this beats an embedding round-trip, and the signature
 * survives the upgrade to vectors (see ASSISTANT.md, fase 3).
 */
export function search(query: string, limit = 3): readonly KbHit[] {
  const words = tokenize(query);
  if (words.length === 0) return [];

  const hits = KB.map((entry) => {
    let score = 0;
    for (const word of words) {
      for (const tag of entry.tags) {
        if (tag === word) score += 3;
        else if (tag.includes(word) || word.includes(tag)) score += 1.5;
      }
    }
    return { entry, score: score / words.length };
  })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score);

  return hits.slice(0, limit);
}

/** the confidence line below which we hand off instead of guessing */
export const MATCH_THRESHOLD = 1.2;
