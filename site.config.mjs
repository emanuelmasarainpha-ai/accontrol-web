// ACCONTROL · configuración del sitio (blog, páginas legales, anuncios y contacto).
// Cambia lo que necesites aquí y después ejecuta:  node tools/build-site.mjs
// (genera el blog, las páginas, sitemap.xml, robots.txt y, solo si lo configuras, ads.txt).

export const SITE = {
  // Dirección pública del sitio, SIN barra al final (dominio propio desde dic. 2026). Si cambia, cámbiala aquí y vuelve a generar.
  url: 'https://accontr0l.com',
  name: 'ACCONTROL',
  lang: 'es-DO',
  locale: 'es_DO',
  // Imagen para compartir en redes (la que ya existe en el sitio).
  shareImage: '/assets/icon-512.png',
  logo: '/assets/icon-512.png',
  // Versión de los estilos y el código de las páginas nuevas (súbela cuando cambies site.css o site.js).
  assetVersion: '20261202a',
};

// Categorías del blog: el orden es el de los filtros. «tone» es el color de la marca que usa cada una.
export const CATEGORIES = [
  { slug: 'finanzas-personales', name: 'Finanzas personales', tone: 'personal', description: 'Organizar tu dinero, ahorrar y salir de deudas, paso a paso.' },
  { slug: 'emprendimiento', name: 'Emprendimiento', tone: 'freelancer', description: 'Las cuentas de un negocio que empieza: qué medir y qué evitar.' },
  { slug: 'administracion-de-negocios', name: 'Administración de negocios', tone: 'entrepreneur', description: 'Llevar las cuentas de un colmado, una tienda o una pequeña empresa.' },
  { slug: 'educacion-financiera', name: 'Educación financiera', tone: 'company', description: 'Los conceptos básicos del dinero, explicados con ejemplos.' },
  { slug: 'productividad', name: 'Productividad', tone: 'personal', description: 'Hábitos y rutinas para dedicarle menos tiempo a las cuentas.' },
  { slug: 'tecnologia-y-finanzas', name: 'Tecnología y finanzas', tone: 'entrepreneur', description: 'Herramientas digitales para llevar mejor el dinero.' },
];

// Artículos por página en el listado del blog.
export const PAGE_SIZE = 9;

// ─── Anuncios (Google AdSense) ───────────────────────────────────────────────
// Interruptor general de la publicidad. Tres estados (paso a paso en README.md → «Google AdSense»):
//   'disabled' → APAGADO. Ni código de Google, ni anuncios, ni ads.txt. (Estado actual.)
//   'ready'    → PREPARADO para que Google revise el sitio: publica ads.txt y la etiqueta de verificación
//                <meta name="google-adsense-account">. Todavía NO carga anuncios ni cookies de publicidad.
//   'active'   → ANUNCIOS. Ponlo SOLO cuando el panel de AdSense diga que el sitio está «Preparado/Aprobado».
//                Este archivo no puede saber si Google te aprobó: eso lo confirmas tú en el panel.
// Si vuelves a 'disabled', todo lo de Google desaparece del sitio al generar.
//
//   publisherId:   el tuyo de AdSense (Cuenta → Información de la cuenta), «pub-» y 16 números. Sirve también con «ca-».
//                  NO es una clave secreta (aparece en cada página con anuncios), pero no inventes uno.
//   autoAds:       true = las páginas permitidas cargan AdSense aunque no tengan bloques propios, para que funcionen los
//                  anuncios automáticos (se encienden en el panel: Anuncios → Por sitio → Anuncios automáticos).
//   pages:         dónde se permite cargar AdSense. Las páginas legales, el contacto y el 404 NUNCA llevan anuncios.
//                  home: false recomendado: la portada está llena de botones de instalar.
//   slots:         el número de cada bloque de anuncio que crees en AdSense (Anuncios → Por bloque de anuncios →
//                  Anuncio de display, adaptable). Vacío = ese lugar no lleva anuncio.
//   legalReviewed: la FECHA (AAAA-MM-DD) en que revisaste los bloques «ads:active» de content/paginas/privacidad.html
//                  y cookies.html (el texto que se publica al activar los anuncios). Sin fecha, el generador no deja
//                  pasar a 'active'. Esa fecha pasa a ser la «Última actualización» de esas páginas.
// Los anuncios solo se cargan después de que la persona acepta la publicidad en el aviso de cookies.
export const ADS = {
  status: 'disabled',
  publisherId: '',
  autoAds: false,
  pages: { blog: true, home: false },
  legalReviewed: '',
  slots: {
    'blog-list': '',
    'article-middle': '',
    'article-end': '',
  },
};

// ─── Contacto ────────────────────────────────────────────────────────────────
// Dirección (URL) del servicio que recibe los mensajes del formulario. Vacío = el formulario se ve, pero dice con
// claridad que todavía no envía. Sirve cualquier servicio que acepte JSON por POST (por ejemplo Formspree:
// https://formspree.io/f/XXXXXXX). Ver README.md → «Activar el formulario de contacto».
export const CONTACT = {
  endpoint: 'https://formspree.io/f/meagpodq', // Formspree: los mensajes llegan al correo de ACCONTROL
};

// ─── Analítica ───────────────────────────────────────────────────────────────
// El sitio NO usa analítica. Si un día la añades, debe pasar por el aviso de cookies (categoría «analytics»).
export const ANALYTICS = { enabled: false };
