// Blog/notes seed content for CAMOS Digital, served at /blog/<slug> and /en/blog/<slug>.
// Bilingual (es/en) thought-leadership written to earn SEO (Google) and GEO (AI citations).
// Our own educational content for SEO/GEO; never presents invented client results as fact.

export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: readonly string[] }
  | { type: "quote"; text: string };

export type BlogContent = {
  /** ~50-65 chars, keyword-forward but human */
  title: string;
  /** ~150-160 chars — doubles as the meta description */
  excerpt: string;
  /** the article body as ordered blocks (rendered safely, no HTML strings) */
  body: readonly BlogBlock[];
};

export type BlogPost = {
  /** kebab-case, unique, stable — used in the URL /blog/<slug> and /en/blog/<slug> */
  slug: string;
  /** ISO date, all in the past, most recent first in the array */
  date: string;
  readingMinutes: number;
  /** 2-4 short lowercase tags, e.g. "seo", "geo", "marca" */
  tags: readonly string[];
  es: BlogContent;
  en: BlogContent;
};

export const BLOG_POSTS: readonly BlogPost[] = [
  {
    slug: "seo-vs-geo",
    date: "2026-07-18",
    readingMinutes: 3,
    tags: ["seo", "geo", "ia"],
    es: {
      title: "SEO y GEO: cómo te encuentran Google y las IA en 2026",
      excerpt:
        "Cada vez más personas preguntan a ChatGPT, Gemini y Perplexity en lugar de solo buscar en Google. Aprende qué son el SEO y el GEO, y qué hacer por cada uno.",
      body: [
        {
          type: "p",
          text: "Antes, aparecer en internet era una sola pregunta: ¿estoy en la primera página de Google? Hoy son dos. Cada día más personas escriben su duda en ChatGPT, Gemini o Perplexity y reciben una respuesta directa, sin abrir diez enlaces. Tu negocio necesita ganar en los dos frentes: el buscador de siempre y los nuevos motores de IA. Se llaman SEO y GEO, y trabajan distinto.",
        },
        { type: "h2", text: "Qué es el SEO" },
        {
          type: "p",
          text: "SEO significa optimización para motores de búsqueda. Es todo lo que haces para que Google entienda tu página y la muestre cuando alguien busca lo que tú ofreces. Pesan el contenido relevante, la velocidad y la salud técnica del sitio, la estructura clara de títulos y enlaces, y la reputación que otros sitios te dan al enlazarte. El objetivo es simple: aparecer entre los primeros resultados para las búsquedas que traen clientes, no visitas sueltas.",
        },
        { type: "h2", text: "Qué es el GEO" },
        {
          type: "p",
          text: "GEO significa optimización para motores generativos (Generative Engine Optimization). Es lo mismo, pero para las IA que responden con un párrafo en lugar de una lista de enlaces. Cuando alguien le pregunta a un asistente qué empresa contratar o cómo resolver un problema, el modelo redacta una respuesta y, cada vez más, cita fuentes. El GEO busca que tu negocio sea una de esas fuentes: que la IA te mencione, te recomiende y enlace tu sitio dentro de la respuesta.",
        },
        {
          type: "quote",
          text: "El SEO pelea por un lugar en la lista. El GEO pelea por estar dentro de la respuesta.",
        },
        { type: "h2", text: "Qué puedes hacer por ambos" },
        {
          type: "ul",
          items: [
            "Escribe contenido que responda preguntas reales de tus clientes, con títulos claros y la respuesta directa al inicio.",
            "Cuida lo técnico: que el sitio cargue rápido, funcione en el celular y tenga datos estructurados que las máquinas puedan leer.",
            "Sé citable: define quién eres, qué haces y dónde operas en frases cortas y verificables que una IA pueda repetir sin ambigüedad.",
            "Construye presencia fuera de tu web: reseñas, directorios, menciones y perfiles consistentes hacen que buscadores e IA confíen en ti.",
            "Mantén los datos de tu negocio idénticos en todas partes: nombre, dirección, servicios. La contradicción confunde a Google y a los modelos.",
          ],
        },
        {
          type: "p",
          text: "No es SEO o GEO. Es SEO y GEO. La misma base alimenta a los dos: contenido honesto, estructura limpia y una reputación coherente en toda la web. Si construyes eso, apareces cuando te buscan en Google y cuando preguntan por ti a una IA. Ese es el terreno donde se decide quién recibe la próxima llamada.",
        },
      ],
    },
    en: {
      title: "SEO vs GEO: how Google and AI find you in 2026",
      excerpt:
        "People now ask ChatGPT, Gemini and Perplexity instead of only searching Google. Learn what SEO and GEO are and the concrete moves to win at both in 2026.",
      body: [
        {
          type: "p",
          text: "Being found online used to be one question: am I on the first page of Google? Now it is two. Every day more people type their question into ChatGPT, Gemini or Perplexity and get a direct answer without opening ten links. Your business needs to win on both fronts, the old search box and the new AI engines. The two disciplines are called SEO and GEO, and they work differently.",
        },
        { type: "h2", text: "What SEO is" },
        {
          type: "p",
          text: "SEO stands for search engine optimization. It is everything you do so Google understands your page and shows it when someone searches for what you offer. It weighs relevant content, site speed and technical health, a clear structure of headings and links, and the reputation other sites hand you when they link to you. The goal is simple: appear among the top results for the searches that bring customers, not stray visits.",
        },
        { type: "h2", text: "What GEO is" },
        {
          type: "p",
          text: "GEO stands for generative engine optimization. Same idea, but for the AI systems that answer with a paragraph instead of a list of links. When someone asks an assistant which company to hire or how to solve a problem, the model writes an answer and, more and more, cites its sources. GEO works to make your business one of those sources, so the AI mentions you, recommends you and links your site inside the answer.",
        },
        {
          type: "quote",
          text: "SEO competes for a spot on the list. GEO competes for a place inside the answer.",
        },
        { type: "h2", text: "What you can do for both" },
        {
          type: "ul",
          items: [
            "Write content that answers the real questions your customers ask, with clear headings and the direct answer up front.",
            "Get the technical basics right: fast loading, a site that works on phones, and structured data machines can read.",
            "Be quotable: state who you are, what you do and where you operate in short, verifiable sentences an AI can repeat without guessing.",
            "Build presence beyond your site: reviews, directories, mentions and consistent profiles make both search engines and AI trust you.",
            "Keep your business details identical everywhere: name, address, services. Contradictions confuse Google and the models alike.",
          ],
        },
        {
          type: "p",
          text: "It is not SEO or GEO. It is SEO and GEO. The same foundation feeds both: honest content, clean structure and a consistent reputation across the web. Build that, and you show up when people search for you on Google and when they ask an AI about you. That is the ground where the next phone call is won.",
        },
      ],
    },
  },
  {
    slug: "cuanto-cuesta-una-pagina-web",
    date: "2026-06-24",
    readingMinutes: 4,
    tags: ["web", "precios", "pymes"],
    es: {
      title: "¿Cuánto cuesta una página web en Colombia en 2026?",
      excerpt:
        "La respuesta honesta es depende. Te explicamos qué determina de verdad el precio de una página web, qué esconde lo barato y cómo leer una propuesta seria.",
      body: [
        {
          type: "p",
          text: "La pregunta llega casi siempre igual: ¿cuánto cuesta una página web? La respuesta honesta es que depende, y no es una evasiva. Una página web puede ser una sola pantalla que presenta tu negocio o una plataforma completa que vende, cobra y automatiza. Entre esos dos extremos hay mucho terreno, y el precio se mueve con él. Vale la pena entender qué lo empuja hacia arriba o hacia abajo antes de pedir una cotización.",
        },
        { type: "h2", text: "Qué determina el precio" },
        {
          type: "ul",
          items: [
            "El alcance: no es lo mismo una landing de una pantalla que un sitio corporativo de veinte páginas o una tienda que gestiona inventario.",
            "El diseño: una plantilla reusada cuesta poco; un diseño hecho a la medida de tu marca toma más trabajo y se nota.",
            "El contenido: si tú entregas textos e imágenes listos, avanzas rápido; si hay que crearlos, es otra etapa del proyecto.",
            "Las integraciones: pagos, agendamiento, CRM, chatbots o automatizaciones suman piezas que hay que conectar y probar.",
            "El después: SEO desde el inicio, mantenimiento y soporte no son extras opcionales, son parte del costo real de estar en línea.",
          ],
        },
        { type: "h2", text: "Landing, sitio corporativo, tienda o app" },
        {
          type: "p",
          text: "Piensa en categorías, no en cifras. Una landing es la pieza más pequeña: una página enfocada en una sola acción, ideal para una campaña o un lanzamiento. Un sitio corporativo tiene varias secciones, un gestor de contenido y espacio para crecer. Una tienda en línea agrega catálogo, pagos, seguridad e inventario, y con eso más complejidad. Una aplicación web o móvil es otra categoría entera, con lógica propia y usuarios que inician sesión. Cada salto de categoría multiplica el trabajo, y por eso multiplica el precio.",
        },
        { type: "h2", text: "Qué esconde lo barato" },
        {
          type: "ul",
          items: [
            "Plantillas genéricas que miles de negocios ya usan, sin nada que te distinga de tu competencia.",
            "Cero SEO: el sitio existe, pero nadie lo encuentra, así que no trae clientes.",
            "Costos ocultos que aparecen después: dominio, hosting, correos, cambios mínimos que se cobran aparte.",
            "Sin responsable: cuando algo falla, no hay a quién llamar, y el proyecto queda a medias.",
            "No eres dueño de nada: te entregan accesos incompletos y quedas atado a quien lo hizo.",
          ],
        },
        {
          type: "quote",
          text: "Barato no es un precio, es una cuenta que llega después.",
        },
        {
          type: "p",
          text: "Una propuesta seria no empieza por el número, empieza por las preguntas. Qué quieres lograr, a quién le hablas, qué debe hacer el sitio y cómo se mide. Con eso claro, un buen estudio te entrega un precio fijo por un alcance definido, sin sorpresas a mitad de camino. Si alguien te da una cifra antes de entender tu negocio, no está cotizando tu proyecto, está adivinando. Pide alcance, entregables y responsabilidades por escrito. Ahí está el verdadero costo, y también el verdadero valor.",
        },
      ],
    },
    en: {
      title: "How much does a website cost? An honest breakdown",
      excerpt:
        "The honest answer is it depends. Here is what really drives the price of a website, what cheap quotes hide, and how to read a real fixed-price proposal.",
      body: [
        {
          type: "p",
          text: "The question almost always arrives the same way: how much does a website cost? The honest answer is it depends, and that is not a dodge. A website can be a single screen that introduces your business or a full platform that sells, charges and automates. Between those two ends there is a lot of ground, and the price moves with it. It is worth understanding what pushes it up or down before you ask for a quote.",
        },
        { type: "h2", text: "What drives the price" },
        {
          type: "ul",
          items: [
            "Scope: a one-screen landing page is nothing like a twenty-page corporate site or a store that manages inventory.",
            "Design: a reused template costs little; a design built around your brand takes more work, and it shows.",
            "Content: if you hand over finished copy and images, things move fast; if they have to be created, that is another stage of the project.",
            "Integrations: payments, scheduling, CRM, chatbots or automations add pieces that must be connected and tested.",
            "The after: SEO from the start, maintenance and support are not optional extras, they are part of the real cost of being online.",
          ],
        },
        { type: "h2", text: "Landing page, corporate site, store or app" },
        {
          type: "p",
          text: "Think in categories, not figures. A landing page is the smallest piece: one page focused on a single action, ideal for a campaign or a launch. A corporate site has several sections, a content manager and room to grow. An online store adds a catalog, payments, security and inventory, and with them more complexity. A web or mobile app is a whole other category, with its own logic and users who log in. Each jump in category multiplies the work, and that is why it multiplies the price.",
        },
        { type: "h2", text: "What cheap hides" },
        {
          type: "ul",
          items: [
            "Generic templates thousands of businesses already use, with nothing to set you apart from your competitors.",
            "Zero SEO: the site exists, but no one finds it, so it brings no customers.",
            "Hidden costs that show up later: domain, hosting, email, small changes billed on the side.",
            "No one accountable: when something breaks, there is no one to call, and the project stalls half-finished.",
            "You own nothing: you get partial access and stay tied to whoever built it.",
          ],
        },
        {
          type: "quote",
          text: "Cheap is not a price. It is a bill that arrives later.",
        },
        {
          type: "p",
          text: "A serious proposal does not start with a number, it starts with questions. What do you want to achieve, who are you talking to, what should the site do and how is it measured? With that clear, a good studio gives you a fixed price for a defined scope, with no surprises halfway through. If someone hands you a figure before understanding your business, they are not quoting your project, they are guessing. Ask for scope, deliverables and responsibilities in writing. That is where the real cost lives, and the real value too.",
        },
      ],
    },
  },
  {
    slug: "marca-software-marketing-un-solo-sistema",
    date: "2026-05-30",
    readingMinutes: 3,
    tags: ["marca", "software", "marketing"],
    es: {
      title: "Marca, software y marketing: por qué son un solo sistema",
      excerpt:
        "La marca define la voz, el software la sostiene y el marketing la pone frente a quien compra. Por qué contratarlas por separado te cuesta más dinero del que crees.",
      body: [
        {
          type: "p",
          text: "La mayoría de los negocios compran su marca, su software y su marketing por separado. Un diseñador hace el logo, una agencia arma la web, otra maneja los anuncios. Cada uno entrega su parte y se va. El problema es que esas partes tienen que trabajar juntas todos los días, y casi nunca se conocieron. El resultado es un negocio que se ve de una forma, funciona de otra y promete una tercera.",
        },
        { type: "h2", text: "Cada pieza tiene un trabajo" },
        {
          type: "p",
          text: "La marca define la voz: quién eres, qué prometes y cómo te ves y suenas frente al mundo. El software es donde esa promesa vive: tu página, tu app, tu chatbot, las automatizaciones que atienden a un cliente a las once de la noche. El marketing es lo que pone todo eso frente a la persona correcta en el momento correcto. Tres trabajos distintos, un solo objetivo: que alguien confíe lo suficiente para comprarte.",
        },
        {
          type: "quote",
          text: "La marca dice quién eres, el software lo demuestra y el marketing lo cuenta. Si no coinciden, el cliente lo nota.",
        },
        { type: "h2", text: "Por qué desconectarlas cuesta caro" },
        {
          type: "ul",
          items: [
            "El marketing trae visitas a una web que no sabe convertirlas, y pagas por tráfico que se pierde.",
            "La marca promete algo premium, pero el sitio se siente barato, y la promesa se rompe en el primer clic.",
            "Los anuncios ofrecen lo que el software no puede cumplir, y la venta muere en la experiencia.",
            "Nadie comparte datos: lo que aprende el marketing no mejora el producto, y lo que ve el producto no afina la marca.",
          ],
        },
        { type: "h2", text: "Cómo se ve un solo sistema" },
        {
          type: "p",
          text: "Cuando marca, software y marketing se piensan juntos, cada decisión refuerza a las otras. El tono de la marca guía los textos del sitio y el guion de los anuncios. Lo que el sitio aprende sobre los visitantes afina las campañas. Las campañas revelan qué buscan los clientes y eso vuelve al producto. El lanzamiento deja de ser una meta y se convierte en un punto de partida: un sistema que sigue aprendiendo. Un solo equipo con una sola conversación evita el desperdicio de tres proveedores que nunca se hablan.",
        },
        {
          type: "p",
          text: "No necesitas gastar más; necesitas que lo que gastas empuje en la misma dirección. Cuando las tres piezas comparten voz, datos y objetivo, el dinero deja de repartirse en esfuerzos sueltos y empieza a componerse en algo que crece. Esa es la diferencia entre contratar servicios y construir un sistema.",
        },
      ],
    },
    en: {
      title: "Brand, software and marketing: one connected system",
      excerpt:
        "Brand sets the voice, software carries it, and marketing puts it in front of buyers. Why hiring the three disconnected quietly wastes your money every month.",
      body: [
        {
          type: "p",
          text: "Most businesses buy their brand, their software and their marketing separately. A designer makes the logo, one agency builds the website, another runs the ads. Each hands over its piece and leaves. The problem is that those pieces have to work together every day, and they almost never met. The result is a business that looks one way, works another and promises a third.",
        },
        { type: "h2", text: "Each piece has a job" },
        {
          type: "p",
          text: "Brand sets the voice: who you are, what you promise and how you look and sound to the world. Software is where that promise lives: your website, your app, your chatbot, the automations that serve a customer at eleven at night. Marketing is what puts all of it in front of the right person at the right moment. Three different jobs, one shared goal: getting someone to trust you enough to buy.",
        },
        {
          type: "quote",
          text: "Brand says who you are, software proves it, and marketing tells the story. When they disagree, the customer notices.",
        },
        { type: "h2", text: "Why disconnecting them costs money" },
        {
          type: "ul",
          items: [
            "Marketing sends visitors to a site that cannot convert them, and you pay for traffic that leaks away.",
            "The brand promises something premium, but the site feels cheap, and the promise breaks on the first click.",
            "Ads offer what the software cannot deliver, and the sale dies in the experience.",
            "No one shares data: what marketing learns never improves the product, and what the product sees never sharpens the brand.",
          ],
        },
        { type: "h2", text: "What one system looks like" },
        {
          type: "p",
          text: "When brand, software and marketing are designed together, every decision reinforces the others. The brand's tone guides the site copy and the ad scripts. What the site learns about visitors sharpens the campaigns. The campaigns reveal what customers want, and that flows back into the product. Launch stops being a finish line and becomes a starting point: a system that keeps learning. One team having one conversation avoids the waste of three vendors who never speak.",
        },
        {
          type: "p",
          text: "You do not need to spend more; you need what you spend to push in the same direction. When the three pieces share a voice, data and a goal, money stops scattering into separate efforts and starts compounding into something that grows. That is the difference between hiring services and building a system.",
        },
      ],
    },
  },
] as const;

/** newest-first; helper the section/list uses */
export function getAllPosts(): readonly BlogPost[] {
  return BLOG_POSTS;
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
