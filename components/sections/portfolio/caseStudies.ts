/**
 * Single source of truth for the portfolio ring gallery and its case-study detail view.
 * Each entry carries the image, the work type and bilingual copy (es primary, en secondary).
 *
 * PROOF INTEGRITY: these 18 brands are fictional demo brands built in-house to show craft.
 * They are NOT clients and must never be presented as client case studies. No results,
 * metrics, revenue, traffic, timelines, testimonials or real names may ever appear here —
 * only design and engineering decisions visible in the mockup itself.
 */

export type WorkType = "web" | "ecommerce" | "app" | "landing" | "corporate" | "brand";

export type CaseStudyCopy = {
  /** one line, max ~70 chars — what the piece is */
  tagline: string;
  /** the sector/vertical, 1-3 words, lowercase, e.g. "moda · e-commerce" */
  sector: string;
  /** the design problem the piece solves — 2 sentences max, ~200 chars */
  challenge: string;
  /** how it was designed/built — 2-3 sentences, ~320 chars */
  approach: string;
  /** 3 or 4 concrete things that were designed/built, each ~60 chars, sentence case, no trailing period */
  highlights: readonly string[];
};

export type CaseStudy = {
  slug: string;
  src: string;
  name: string;
  type: WorkType;
  /** 3-5 short technical chips shared across locales */
  stack: readonly string[];
  es: CaseStudyCopy;
  en: CaseStudyCopy;
};

export const TYPE_LABEL: Record<WorkType, { es: string; en: string }> = {
  web: { es: "diseño web", en: "web design" },
  ecommerce: { es: "e-commerce", en: "e-commerce" },
  app: { es: "web app", en: "web app" },
  landing: { es: "landing page", en: "landing page" },
  corporate: { es: "sitio corporativo", en: "corporate site" },
  brand: { es: "branding + web", en: "branding + web" },
};

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    slug: "nexora-digital-solutions",
    src: "/portfolio/nexora-digital-solutions-landing.webp",
    name: "Nexora",
    type: "web",
    stack: ["Next.js", "TypeScript", "Tailwind", "GSAP"],
    es: {
      tagline: "Landing de agencia que abre en oscuro y cierra vendiendo en claro",
      sector: "agencia digital",
      challenge:
        "Una agencia vende algo que no se puede fotografiar. La página tenía que hacer visible la capacidad técnica antes de pedirle una reunión a nadie.",
      approach:
        "La armamos sobre dos superficies: un héroe azul noche donde la interfaz flota en tres planos de profundidad con glow, y un cuerpo claro donde los servicios se leen sin ruido. El botón de demo conserva el mismo azul de arriba a abajo, así la acción nunca cambia de color.",
      highlights: [
        "Héroe oscuro con laptop, tablet y tarjetas en profundidad",
        "Grilla de cuatro servicios con íconos en tiles tintados",
        "Franja de indicadores sobre panel claro, aparte del héroe",
        "Footer de cuatro columnas con newsletter en línea",
      ],
    },
    en: {
      tagline: "An agency landing that opens dark and closes on a light selling body",
      sector: "digital agency",
      challenge:
        "An agency sells something you cannot photograph. The page had to make capability visible before asking anyone for a meeting.",
      approach:
        "We built it on two surfaces: a midnight-blue hero where the interface floats across three depth planes under a soft glow, and a light body where the services read quietly. The demo button holds one blue from top to bottom, so the action never changes color.",
      highlights: [
        "Dark hero stacking laptop, tablet and cards in depth",
        "Four-service grid with icons set in tinted tiles",
        "Metric strip on a light panel, detached from the hero",
        "Four-column footer with an inline newsletter field",
      ],
    },
  },
  {
    slug: "aurelia-fashion",
    src: "/portfolio/aurelia-fashion-ecommerce.webp",
    name: "Aurelia",
    type: "ecommerce",
    stack: ["Next.js", "Tailwind", "Shopify", "Storefront API"],
    es: {
      tagline: "Tienda de moda con portada editorial y compra en tres toques",
      sector: "moda · e-commerce",
      challenge:
        "El catálogo tenía que verse como una revista sin alargar el camino a la compra. Cada scroll extra entre la portada y el producto cuesta ventas.",
      approach:
        "Usamos una serif de display con segunda línea en itálica sobre foto de luz dura, y bajamos la temperatura a un beige de papel para que la ropa clara no se pierda. Debajo del héroe van cuatro accesos de categoría y de inmediato el riel de destacados con precio a la vista.",
      highlights: [
        "Barra superior de envío fijada sobre el nav de utilidades",
        "Cuatro tiles de categoría antes del primer producto",
        "Riel de cinco fichas con favorito y precio siempre visibles",
        "Banda oscura de promo que corta el beige antes del footer",
      ],
    },
    en: {
      tagline: "A fashion storefront with an editorial cover and a three-tap buy path",
      sector: "fashion · e-commerce",
      challenge:
        "The catalog had to read like a magazine without lengthening the road to checkout. Every extra scroll between the cover and the product costs sales.",
      approach:
        "A display serif with an italic second line sits over hard-sunlight photography, and the whole page cools into a paper beige so pale garments still separate from the background. Four category tiles follow the hero, then the featured rail lands with prices already exposed.",
      highlights: [
        "Shipping bar pinned above the utility navigation",
        "Four category tiles before the first product appears",
        "Five-card rail with wishlist and price always visible",
        "Dark promo band cutting the beige just before the footer",
      ],
    },
  },
  {
    slug: "fitcore-gym",
    src: "/portfolio/fitcore-gym-landing.webp",
    name: "FitCore",
    type: "landing",
    stack: ["Next.js", "Tailwind", "GSAP", "Embla"],
    es: {
      tagline: "Negro, verde ácido y una jerarquía que empuja a inscribirse",
      sector: "fitness · gimnasio",
      challenge:
        "Un gimnasio compite con la foto de otro gimnasio. Había que sostener la intensidad de la imagen sin que la página perdiera legibilidad ni la ruta de inscripción.",
      approach:
        "Bajamos todo a un negro casi puro y dejamos un solo verde ácido para lo accionable: titular, precio del plan medio y botón. La tipografía condensada en mayúsculas carga el héroe y los bloques siguientes se apoyan en fotografía recortada con fondo oscuro continuo.",
      highlights: [
        "Titular condensado con la palabra clave en verde ácido",
        "Cinco tarjetas de clase con foto e ícono de disciplina",
        "Tres planes con el central elevado y marcado en verde",
        "Cierre con mockups de app y badges de tienda",
      ],
    },
    en: {
      tagline: "Black, acid green, and a hierarchy that pushes toward sign-up",
      sector: "fitness · gym",
      challenge:
        "A gym competes against another gym's photograph. The page had to hold that intensity without losing legibility or burying the path to a membership.",
      approach:
        "Everything drops to near-black and a single acid green is reserved for anything actionable: the headline verb, the mid-tier price and the button. Condensed uppercase carries the hero, and the sections below lean on cut-out photography over one continuous dark ground.",
      highlights: [
        "Condensed headline with the key word in acid green",
        "Five class cards pairing photography with a discipline icon",
        "Three plans, the middle one lifted and marked in green",
        "Closing app block with device mockups and store badges",
      ],
    },
  },
  {
    slug: "luz-architecture-studio",
    src: "/portfolio/luz-architecture-studio-landing.webp",
    name: "Luz",
    type: "web",
    stack: ["Next.js", "Tailwind", "Sanity", "Lenis"],
    es: {
      tagline: "Un portafolio de arquitectura donde la foto manda y el texto respira",
      sector: "arquitectura",
      challenge:
        "El trabajo ya es la pieza de venta. Cualquier decoración de interfaz compite con la obra, así que el sitio tenía que desaparecer detrás de la fotografía.",
      approach:
        "Nos quedamos con serif fina, mayúsculas espaciadas para navegación y etiquetas, y una paleta de greige y hueso tomada de los materiales del proyecto. El titular se recuesta sobre el borde izquierdo de la foto en vez de centrarse, y las obras se listan con nombre, ciudad y año.",
      highlights: [
        "Titular montado sobre el borde de la foto del héroe",
        "Cuatro proyectos con pie de ficha en ciudad y año",
        "Banda de servicios con cinco íconos de línea sobre taupe",
        "Ilustración botánica de línea que cierra el footer",
      ],
    },
    en: {
      tagline: "Architecture portfolio where the photograph leads and the text breathes",
      sector: "architecture",
      challenge:
        "The work is already the pitch. Any interface decoration competes with the buildings, so the site had to recede behind the photography.",
      approach:
        "We kept a fine serif, letterspaced uppercase for navigation and labels, and a greige-and-bone palette pulled straight from the project materials. The headline leans against the left edge of the hero image instead of centering, and each project is captioned with name, city and year.",
      highlights: [
        "Headline set against the edge of the hero photograph",
        "Four projects captioned with city and year only",
        "Services band with five line icons on a taupe surface",
        "Botanical line drawing closing out the footer",
      ],
    },
  },
  {
    slug: "nexabank-fintech",
    src: "/portfolio/nexabank-fintech-landing.webp",
    name: "NexaBank",
    type: "app",
    stack: ["Next.js", "TypeScript", "Tailwind", "Auth flow"],
    es: {
      tagline: "Fintech explicada mostrando el producto, no prometiéndolo",
      sector: "fintech · banca digital",
      challenge:
        "Abrir una cuenta digital exige confianza antes del primer clic. El diseño tenía que resolver seguridad y claridad de producto en la misma pantalla.",
      approach:
        "El lienzo blanco flota sobre un fondo azul profundo para que la app se lea como objeto, con teléfono y tarjeta en menta sobre anillos concéntricos. Los tres tipos de cuenta usan una sola columna destacada, y el bloque de cumplimiento va antes del cierre para que la duda se resuelva sin buscar.",
      highlights: [
        "Mockup de teléfono y tarjeta sobre anillos concéntricos",
        "Tres planes de cuenta con una sola columna destacada",
        "Fila de sellos de cumplimiento antes del cierre",
        "Banda final oscura con descarga en ambas tiendas",
      ],
    },
    en: {
      tagline: "Fintech explained by showing the product instead of promising it",
      sector: "fintech · digital banking",
      challenge:
        "Opening a digital account demands trust before the first click. The design had to answer security and product clarity on the same screen.",
      approach:
        "A white canvas floats on deep blue so the app reads as an object, with the phone and mint card set against concentric rings. The three account tiers use a single highlighted column, and the compliance block lands before the closing CTA so doubt is answered without hunting for it.",
      highlights: [
        "Phone and card mockup floating over concentric rings",
        "Three account tiers with exactly one highlighted column",
        "Compliance seal row placed ahead of the closing CTA",
        "Dark end band carrying both app store downloads",
      ],
    },
  },
  {
    slug: "sabores-de-la-luz",
    src: "/portfolio/sabores-de-la-luz-restaurant-landing.webp",
    name: "Sabores de la Luz",
    type: "web",
    stack: ["Next.js", "Tailwind", "GSAP", "Schema.org"],
    es: {
      tagline: "Vinotinto, dorado y platos en primer plano para llenar la mesa",
      sector: "restaurante",
      challenge:
        "Un restaurante de autor se juega la reserva en dos segundos de apetito. La carta y el ambiente tenían que convivir sin empujar el botón de reservar hacia abajo.",
      approach:
        "Trabajamos sobre vinotinto profundo con dorado para los detalles de marca y crema para la sección de menú, de modo que el plato salga del fondo por contraste. Reservar mesa se repite en el nav y en el héroe, y los platos van con precio para que nadie tenga que abrir un PDF.",
      highlights: [
        "Héroe oscuro con plato en primer plano y titular serif",
        "Sección de menú en crema con cuatro platos y precio",
        "Banda de chef con firma manuscrita sobre vinotinto",
        "Bloque de visita con dirección, horarios y contacto",
      ],
    },
    en: {
      tagline: "Oxblood, gold and plated food up front, all aimed at the reservation",
      sector: "restaurant",
      challenge:
        "A chef-driven restaurant wins the booking in two seconds of appetite. Menu and atmosphere had to coexist without pushing the reserve button below the fold.",
      approach:
        "Deep oxblood carries the page, gold handles brand detail, and the menu section flips to cream so each dish separates from its background by contrast. Reserve a table repeats in the nav and in the hero, and dishes carry prices so nobody has to open a PDF.",
      highlights: [
        "Dark hero with a plated dish in front of a serif headline",
        "Cream menu section holding four dishes with prices",
        "Chef band with a handwritten signature over oxblood",
        "Visit block carrying address, hours and direct contact",
      ],
    },
  },
  {
    slug: "forma-creative-studio",
    src: "/portfolio/forma-creative-studio-landing.webp",
    name: "Forma",
    type: "brand",
    stack: ["Next.js", "Tailwind", "GSAP", "SVG"],
    es: {
      tagline: "Un estudio creativo que discute con color en vez de con copy",
      sector: "estudio creativo",
      challenge:
        "Un estudio de marca se evalúa por su propia marca. El sitio tenía que ser la primera prueba del sistema visual, no un contenedor neutro del portafolio.",
      approach:
        "Construimos un sistema de tres piezas: retrato recortado, círculo rojo y rectángulo azul de brocha, que se recombinan a lo largo de la página. El fondo es papel con textura sutil, la serif de display lleva un punto rojo como firma y el cierre se parte en tres paneles de color plano.",
      highlights: [
        "Retrato recortado entre círculo rojo y bloque azul",
        "Sello circular giratorio con el nombre del estudio",
        "Cinco miniaturas de trabajo con disciplina al pie",
        "Cierre en tres paneles: cita, foto y llamado a la acción",
      ],
    },
    en: {
      tagline: "A creative studio arguing with color rather than with copy",
      sector: "creative studio",
      challenge:
        "A brand studio is judged by its own brand. The site had to be the first proof of the visual system, not a neutral container for the portfolio.",
      approach:
        "We built a three-part kit — cut-out portrait, red circle, blue brushed rectangle — and recombined it down the page. The ground is lightly textured paper, the display serif signs off with a red dot, and the closing section splits into three flat color panels.",
      highlights: [
        "Cut-out portrait caught between a red circle and blue block",
        "Rotating circular seal carrying the studio name",
        "Five work thumbnails captioned by discipline",
        "Three-panel close: quote, photograph and call to action",
      ],
    },
  },
  {
    slug: "exploraterra-travel",
    src: "/portfolio/exploraterra-adventure-travel-landing.webp",
    name: "ExploraTerra",
    type: "web",
    stack: ["Next.js", "Tailwind", "Algolia", "Sanity"],
    es: {
      tagline: "El buscador flota sobre el paisaje y el viaje arranca sin scroll",
      sector: "viajes · aventura",
      challenge:
        "El paisaje vende, pero quien ya decidió viajar necesita filtrar rápido. Había que dar aire a la foto sin esconder el buscador debajo del pliegue.",
      approach:
        "Sacamos el módulo de búsqueda del héroe y lo montamos como tarjeta blanca a caballo entre la foto y el contenido, con destino, fechas y viajeros en una sola fila. Los destinos se listan con badge de duración, país, categoría y precio desde, para que comparar no obligue a entrar.",
      highlights: [
        "Tarjeta de búsqueda montada sobre el borde del héroe",
        "Cuatro destinos con badge de días y precio desde",
        "Banda de valores en arena con cuatro íconos de línea",
        "Footer verde profundo con columnas y newsletter",
      ],
    },
    en: {
      tagline: "Search floats over the landscape, so the trip starts before any scroll",
      sector: "travel · adventure",
      challenge:
        "The landscape does the selling, but a traveler who already decided needs to filter fast. The photo needed room without burying the search below the fold.",
      approach:
        "The search module lifts out of the hero and straddles the seam between photograph and content as a white card, with destination, dates and travelers on one row. Trips are listed with a duration badge, country, category and a from-price, so comparing never requires a click through.",
      highlights: [
        "Search card straddling the edge of the hero image",
        "Four trips with day-count badges and from-pricing",
        "Values band on sand with four line icons",
        "Deep green footer with link columns and newsletter",
      ],
    },
  },
  {
    slug: "hogar-alma",
    src: "/portfolio/hogar-alma-home-decor-ecommerce.webp",
    name: "Hogar Alma",
    type: "ecommerce",
    stack: ["Next.js", "Tailwind", "Shopify", "Mercado Pago"],
    es: {
      tagline: "Catálogo de decoración con calidez de revista y carrito rápido",
      sector: "decoración · e-commerce",
      challenge:
        "Vender muebles pide ambiente y ficha al mismo tiempo. El sitio tenía que inspirar como catálogo impreso y despachar como tienda, sin que una cosa ahogue a la otra.",
      approach:
        "La paleta sale del producto: terracota, arcilla y crema, con el terracota reservado para banda de anuncio y botones. Alternamos bloques de inspiración fotográfica con rejillas de producto que llevan botón de agregar directo, y el carrusel de categorías usa recortes reales en vez de íconos.",
      highlights: [
        "Barra de anuncio en terracota sobre el nav principal",
        "Carrusel de ocho categorías con recorte real de producto",
        "Fichas destacadas con botón de agregar en un solo toque",
        "Grilla de inspiración por ambiente antes del footer",
      ],
    },
    en: {
      tagline: "A decor catalog with magazine warmth and a one-tap add to cart",
      sector: "home decor · e-commerce",
      challenge:
        "Selling furniture needs atmosphere and product detail at once. The site had to inspire like a printed catalog and ship like a store, with neither smothering the other.",
      approach:
        "The palette comes out of the product itself — terracotta, clay and cream — with terracotta reserved for the announcement bar and buttons. Photographic inspiration blocks alternate with product grids that carry a direct add button, and the category carousel uses real cut-outs instead of icons.",
      highlights: [
        "Terracotta announcement bar seated above the main nav",
        "Eight-category carousel built from real product cut-outs",
        "Featured cards with a single-tap add-to-cart control",
        "Room-by-room inspiration grid ahead of the footer",
      ],
    },
  },
  {
    slug: "lex-aurea",
    src: "/portfolio/lex-aurea-law-firm-landing.webp",
    name: "Lex Aurea",
    type: "corporate",
    stack: ["Next.js", "Tailwind", "MDX", "Vercel"],
    es: {
      tagline: "Azul noche y oro para un bufete que vende criterio, no volumen",
      sector: "servicios legales",
      challenge:
        "Un bufete corporativo necesita señales de seriedad sin caer en la estética de plantilla jurídica. La discreción tenía que verse como decisión de diseño, no como falta de diseño.",
      approach:
        "Fijamos azul noche como superficie base y oro solo para acentos: palabra clave del titular, íconos de práctica y botones. Las seis áreas de práctica viven en una banda blanca con íconos de línea, y el equipo aparece con retrato y rol para que la confianza tenga cara antes del formulario.",
      highlights: [
        "Héroe con foto de torre y tarjeta de confidencialidad",
        "Seis áreas de práctica con íconos de línea en dorado",
        "Banda de equipo con retrato, nombre y especialidad",
        "Cierre de contacto con teléfono, correo y oficina",
      ],
    },
    en: {
      tagline: "Navy and gold for a firm that sells judgment rather than volume",
      sector: "legal services",
      challenge:
        "A corporate firm needs signals of seriousness without landing in stock legal-template territory. Discretion had to look like a design decision, not an absence of one.",
      approach:
        "Midnight navy anchors the surface and gold is spent only on accents: the headline's key word, practice icons and buttons. Six practice areas sit in a white band with line icons, and the team appears with portrait and role so trust has a face before the form appears.",
      highlights: [
        "Hero pairing a tower photograph with a confidentiality card",
        "Six practice areas rendered in gold line icons",
        "Team band with portrait, name and specialty per partner",
        "Contact close carrying phone, email and office address",
      ],
    },
  },
  {
    slug: "vibra-sonica",
    src: "/portfolio/vibra-sonica-music-festival-landing.webp",
    name: "Vibra Sónica",
    type: "landing",
    stack: ["Next.js", "Tailwind", "GSAP", "Ticketing"],
    es: {
      tagline: "Neón, energía de afiche y un botón de tickets que nunca se pierde",
      sector: "festival · música",
      challenge:
        "Un festival tiene que gritar sin volverse ilegible. Lineup, fechas, escenarios y compra competían por el mismo espacio de pantalla.",
      approach:
        "Tomamos la lógica del afiche: magenta y violeta como fondo continuo, verde limón exclusivo para tickets y tipografía de brocha para los titulares. El lineup se ordena por día con pestaña de color, los escenarios se distinguen por matiz y el botón de compra se repite en nav, héroe y lineup.",
      highlights: [
        "Titular de brocha sobre escenario con logo en neón",
        "Lineup en tres tarjetas, una por día con pestaña de color",
        "Cuatro escenarios diferenciados por matiz de neón",
        "Botón de tickets repetido en nav, héroe y lineup",
      ],
    },
    en: {
      tagline: "Neon, poster energy and a ticket button you never lose sight of",
      sector: "festival · music",
      challenge:
        "A festival has to shout without becoming unreadable. Lineup, dates, stages and ticket purchase were all fighting for the same screen space.",
      approach:
        "We ran it on poster logic: magenta and violet as a continuous ground, lime green reserved exclusively for tickets, brush lettering for the headlines. The lineup breaks into day cards with colored tabs, stages are separated by hue, and the buy button repeats in nav, hero and lineup.",
      highlights: [
        "Brush headline over a stage shot with a neon logo mark",
        "Lineup split into three day cards with colored tabs",
        "Four stages separated by distinct neon hues",
        "Ticket button repeated across nav, hero and lineup",
      ],
    },
  },
  {
    slug: "mar-azul",
    src: "/portfolio/mar-azul-boutique-hotel-landing.webp",
    name: "Mar Azul",
    type: "web",
    stack: ["Next.js", "Tailwind", "Booking API", "i18n"],
    es: {
      tagline: "Un hotel boutique que pone el motor de reserva antes que el relato",
      sector: "hotelería boutique",
      challenge:
        "El huésped llega con fechas en la cabeza y el hotel quiere contar una historia. Había que dejar entrar a los dos sin que la barra de reserva rompa la foto.",
      approach:
        "La barra de disponibilidad se apoya sobre el borde inferior del héroe, en blanco puro, con check-in, check-out, huéspedes y habitación. La paleta sale del mar y la arena, la serif con itálica sostiene el tono, y las habitaciones muestran metros, vista y precio por noche antes de pedir el clic.",
      highlights: [
        "Barra de disponibilidad apoyada en el borde del héroe",
        "Tres suites con metros, capacidad y precio por noche",
        "Fila de experiencias con cuatro íconos y foto de apoyo",
        "Carrusel de galería de cinco piezas antes de reseñas",
      ],
    },
    en: {
      tagline: "A boutique hotel that puts the booking bar ahead of the story",
      sector: "boutique hospitality",
      challenge:
        "Guests arrive with dates in mind while the hotel wants to tell a story. Both had to fit without the booking bar tearing a hole in the photograph.",
      approach:
        "The availability bar rests on the lower edge of the hero in pure white, holding check-in, check-out, guests and room type. The palette is lifted from sea and sand, an italic serif carries the tone, and rooms expose size, view and nightly rate before asking for a click.",
      highlights: [
        "Availability bar resting on the lower hero edge",
        "Three suites showing size, capacity and nightly rate",
        "Experiences row with four icons and a supporting photo",
        "Five-piece gallery carousel ahead of guest reviews",
      ],
    },
  },
  {
    slug: "nexora-data-platform",
    src: "/portfolio/nexora-data-platform-landing.webp",
    name: "Nexora Data",
    type: "app",
    stack: ["Next.js", "TypeScript", "Recharts", "Tailwind"],
    es: {
      tagline: "Producto SaaS que se demuestra con su propio dashboard",
      sector: "saas · analítica",
      challenge:
        "Una plataforma de datos aburre si se explica con palabras. La página tenía que mostrar la densidad real del producto sin que la captura se vuelva ilegible.",
      approach:
        "El dashboard entra completo en el héroe, con sidebar, tarjetas de KPI, serie temporal y donut, sobre negro azulado para que el azul eléctrico de los datos sea lo único que brilla. Después bajamos la densidad a propósito: logos, cuatro capacidades y una banda azul plena de cierre.",
      highlights: [
        "Captura de dashboard completa dentro del héroe oscuro",
        "Gráfica de línea y donut construidas con la misma paleta",
        "Cuatro capacidades en tarjetas con ícono en tile azul",
        "Banda de cierre en azul pleno que rompe el fondo oscuro",
      ],
    },
    en: {
      tagline: "A SaaS product that proves itself with its own dashboard",
      sector: "saas · analytics",
      challenge:
        "A data platform is dull when explained in words. The page had to show the product's real density without the screenshot collapsing into noise.",
      approach:
        "The full dashboard lands inside the hero — sidebar, KPI tiles, time series and donut — over blue-black so the electric blue of the data is the only thing glowing. Density then drops on purpose: logo row, four capability cards, and a solid blue closing band.",
      highlights: [
        "Complete dashboard screenshot held inside the dark hero",
        "Line chart and donut drawn from one shared palette",
        "Four capability cards with icons in blue tiles",
        "Solid blue closing band breaking the dark background",
      ],
    },
  },
  {
    slug: "lunavera-skincare",
    src: "/portfolio/lunavera-skincare-ecommerce.webp",
    name: "Lunavera",
    type: "ecommerce",
    stack: ["Next.js", "Tailwind", "Shopify", "Reviews API"],
    es: {
      tagline: "Skincare en rosa polvo, con la ficha de producto haciendo la venta",
      sector: "skincare · e-commerce",
      challenge:
        "En cosmética limpia la promesa se repite en toda la categoría. La diferencia tenía que salir del producto en pantalla y de la evidencia visible, no del adjetivo.",
      approach:
        "Definimos rosa polvo como base y verde salvia para el panel de beneficios, así el envase claro nunca compite con el fondo. Las categorías van en recortes circulares, cada best seller muestra calificación y número de reseñas, y los ingredientes destacados tienen su propia fila con macro.",
      highlights: [
        "Héroe partido entre retrato y bodegón de producto",
        "Seis categorías en recortes circulares sobre rosa",
        "Best sellers con estrellas y conteo de reseñas",
        "Panel salvia de beneficios frente a la fila de ingredientes",
      ],
    },
    en: {
      tagline: "Skincare in dusty rose, where the product card does the selling",
      sector: "skincare · e-commerce",
      challenge:
        "In clean beauty the promise repeats across the whole category. Differentiation had to come from the product on screen and visible evidence, not from adjectives.",
      approach:
        "Dusty rose sets the base and sage green carries the benefits panel, so pale packaging never fights its background. Categories appear as circular cut-outs, every best seller shows a rating with its review count, and hero ingredients get their own macro-photography row.",
      highlights: [
        "Hero split between portrait and product still life",
        "Six categories rendered as circular cut-outs on rose",
        "Best sellers carrying star ratings and review counts",
        "Sage benefits panel facing the ingredients row",
      ],
    },
  },
  {
    slug: "luxoria-real-estate",
    src: "/portfolio/luxoria-real-estate-landing.webp",
    name: "Luxoria",
    type: "web",
    stack: ["Next.js", "Tailwind", "Mapbox", "MLS feed"],
    es: {
      tagline: "Inmobiliaria en negro y oro donde la propiedad es la portada",
      sector: "inmobiliaria de lujo",
      challenge:
        "En lujo inmobiliario la foto nocturna vende, pero el comprador serio filtra por ubicación, tipo y precio. Las dos lógicas tenían que convivir en el mismo pliegue.",
      approach:
        "Dejamos el héroe en negro con una toma nocturna de villa iluminada y una sola palabra en itálica dorada. El buscador de cuatro campos monta el borde inferior en blanco y abre la banda clara donde viven las fichas, cada una con badge de estado, ubicación, precio y specs en íconos.",
      highlights: [
        "Buscador de cuatro campos montado sobre el héroe negro",
        "Fichas con badge de estado, precio y specs en íconos",
        "Franja negra de indicadores con íconos dorados",
        "Cuatro zonas y tres asesores con contacto directo",
      ],
    },
    en: {
      tagline: "Real estate in black and gold, where the property is the cover",
      sector: "luxury real estate",
      challenge:
        "In luxury property the night shot does the selling, but a serious buyer filters by location, type and price. Both logics had to share the same fold.",
      approach:
        "The hero stays black behind a night shot of a lit villa, with a single word set in gold italic. A four-field search bar straddles the lower edge in white and opens the light band where listings live, each with a status badge, location, price and icon-based specs.",
      highlights: [
        "Four-field search bar mounted over the black hero",
        "Listings with status badge, price and icon specs",
        "Black metric strip carrying gold line icons",
        "Four neighborhoods and three agents with direct contact",
      ],
    },
  },
  {
    slug: "patitas-felices",
    src: "/portfolio/patitas-felices-veterinary-landing.webp",
    name: "Patitas Felices",
    type: "web",
    stack: ["Next.js", "Tailwind", "WhatsApp API", "Zod"],
    es: {
      tagline: "Veterinaria cálida con la agenda de citas siempre a la vista",
      sector: "clínica veterinaria",
      challenge:
        "Quien busca veterinaria suele estar preocupado. La página tenía que bajar la ansiedad y al mismo tiempo resolver el agendamiento en el menor número de pasos.",
      approach:
        "Usamos azul y verde suaves sobre blanco, tipografía redondeada y trazos dibujados a mano para quitarle frialdad clínica. El formulario de cita vive en una tarjeta azul flotante junto a los servicios, con tres selectores y un botón naranja, y WhatsApp queda fijo en la esquina.",
      highlights: [
        "Héroe con mascota recortada sobre mancha azul suave",
        "Cinco servicios con íconos en círculos pastel",
        "Tarjeta de cita con tres selectores y botón naranja",
        "Botón flotante de WhatsApp fijado en la esquina",
      ],
    },
    en: {
      tagline: "A warm vet clinic with the appointment form permanently on screen",
      sector: "veterinary clinic",
      challenge:
        "People searching for a vet are usually worried. The page had to lower anxiety and still resolve booking in the fewest possible steps.",
      approach:
        "Soft blue and green sit on white, with rounded type and hand-drawn marks pulling the clinical chill out of the layout. The appointment form lives in a floating blue card beside the services, holding three selects and an orange button, while WhatsApp stays pinned to the corner.",
      highlights: [
        "Hero with cut-out pets over a soft blue blob shape",
        "Five services with icons set in pastel circles",
        "Appointment card with three selects and an orange button",
        "Floating WhatsApp button pinned to the lower corner",
      ],
    },
  },
  {
    slug: "evox-motors",
    src: "/portfolio/evox-motors-ev-landing.webp",
    name: "Evox Motors",
    type: "landing",
    stack: ["Next.js", "Tailwind", "GSAP", "Lenis"],
    es: {
      tagline: "Un lanzamiento eléctrico construido sobre datos duros y contraste duro",
      sector: "movilidad eléctrica",
      challenge:
        "Un auto eléctrico se compra comparando cifras, pero se desea por imagen. El reto era que las specs no rompieran la atmósfera del lanzamiento.",
      approach:
        "El vehículo va sobre fondo negro con aurora boreal y el verde ácido se reserva para acción y valores medibles. Debajo del héroe pusimos una fila de specs sin decoración y luego una tabla de rendimiento con barras etiquetadas, que se lee de un vistazo sin abrir una ficha técnica.",
      highlights: [
        "Fila de specs bajo el héroe sin tarjetas ni adornos",
        "Cuatro modelos con recorte lateral y precio desde",
        "Panel de rendimiento con barras etiquetadas y unidades",
        "Marcas diagonales en verde como firma gráfica repetida",
      ],
    },
    en: {
      tagline: "An EV launch built on hard specs and equally hard contrast",
      sector: "electric mobility",
      challenge:
        "An electric car is bought by comparing numbers but wanted for its image. The challenge was keeping the spec data from puncturing the launch atmosphere.",
      approach:
        "The vehicle sits on black under an aurora, and acid green is reserved for actions and measurable values. A bare spec row runs directly under the hero, followed by a performance panel of labeled bars with units, readable at a glance without opening a datasheet.",
      highlights: [
        "Undecorated spec row sitting directly under the hero",
        "Four models in side profile with from-pricing",
        "Performance panel of labeled bars carrying real units",
        "Diagonal green hash marks used as a repeating signature",
      ],
    },
  },
  {
    slug: "raices",
    src: "/portfolio/raices-nonprofit-landing.webp",
    name: "Raíces",
    type: "web",
    stack: ["Next.js", "Tailwind", "Stripe", "Sanity"],
    es: {
      tagline: "Fundación ambiental donde donar es siempre el camino más corto",
      sector: "fundación ambiental",
      challenge:
        "Una fundación pide dos cosas distintas: donar y ser voluntario. Si compiten en el mismo botón, se pierden las dos.",
      approach:
        "Separamos los caminos desde el nav: voluntariado en botón de contorno, donación en sólido verde. Más abajo los dos conviven en una misma banda partida, con la lista de voluntariado en salvia y el panel de donación en verde oscuro, donde los montos son chips y el botón cambia a ámbar para destacar.",
      highlights: [
        "Doble llamado en el nav: contorno para ser voluntario",
        "Tres programas con foto e ícono en sello circular",
        "Banda partida entre voluntariado y panel de donación",
        "Montos de donación como chips con botón ámbar aparte",
      ],
    },
    en: {
      tagline: "An environmental foundation where donating stays the shortest path",
      sector: "environmental nonprofit",
      challenge:
        "A foundation asks for two different things: donations and volunteers. Put them in the same button and both requests get lost.",
      approach:
        "The two paths split at the nav — volunteering as an outlined button, donation as solid green. Further down they share one split band, volunteer steps on sage and the donation panel in deep green, where amounts become chips and the button turns amber to stand apart.",
      highlights: [
        "Dual nav CTA using an outline button for volunteering",
        "Three programs with photography and circular badge icons",
        "Split band pairing volunteer steps with the donation panel",
        "Donation amounts as chips beside a separate amber button",
      ],
    },
  },
];
