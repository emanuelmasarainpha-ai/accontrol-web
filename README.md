# ACCONTROL · sitio web

Página pública para conocer ACCONTROL e instalarla en Windows, Mac, Linux, Android o iPhone, con un blog de
finanzas y negocios y las páginas informativas y legales. HTML, CSS y JavaScript puros: no hay que instalar nada.

## Ver en tu computadora

```bash
node tools/serve.mjs
```

y abre http://localhost:5300 (imita a Vercel: `/blog`, `/blog/fondo-emergencia`, `/contacto`… sin «.html»).

## Publicar

El repositorio está conectado a Vercel: cada cambio que se sube a la rama `main` se publica solo. Antes de subir:

```bash
node tools/build-site.mjs   # vuelve a generar el blog, las páginas, sitemap.xml y robots.txt
node tools/check-site.mjs   # revisa enlaces, títulos, h1, JSON-LD, sitemap y el código de AdSense según su estado
```

Las páginas generadas (`blog/`, `sobre-nosotros.html`, `contacto.html`, `privacidad.html`, `cookies.html`,
`terminos.html`, `404.html`, `sitemap.xml`, `robots.txt`) se suben a GitHub junto con lo demás: Vercel no compila nada.

## Cómo publicar un artículo nuevo

1. Crea un archivo en `content/blog/`. El nombre del archivo es la dirección: `content/blog/mi-articulo.html` → `/blog/mi-articulo`.
2. Empieza con este encabezado (la descripción, de 120 a 160 letras):

   ```
   ---
   title: El título del artículo
   description: Una o dos frases que resumen el artículo (es lo que muestra Google).
   date: 2026-12-01
   category: finanzas-personales
   featured: false
   ---
   ```

   `category` es una de las de `site.config.mjs` (`finanzas-personales`, `emprendimiento`, `administracion-de-negocios`,
   `educacion-financiera`, `productividad`, `tecnologia-y-finanzas`). `featured: true` lo pone en «Destacados» (máximo 3).
   Opcional: `updated:` (fecha de la última revisión) e `image:`, `imageAlt:`, `imageWidth:`, `imageHeight:`, `imageCaption:`.
3. Debajo, el texto en HTML sencillo: `<p>`, `<h2>`, `<h3>`, `<ul>`, `<ol>`, `<strong>`, `<a href="/blog/otro">`,
   tablas dentro de `<div class="table-wrap">`. **No uses `<h1>`**: el título ya lo es. Con 4 o más `<h2>` se crea sola
   la tabla de contenido.
4. Ejecuta `node tools/build-site.mjs` y `node tools/check-site.mjs`, revisa en `node tools/serve.mjs` y sube los cambios.

El listado, las categorías, los artículos relacionados, el buscador y el sitemap se actualizan solos.

### Video del artículo

Cada artículo puede llevar un video horizontal (1920×1080) bajo el título. En el encabezado:
`video: /assets/videos/<nombre>.mp4`, `videoPoster: /assets/videos/<nombre>.jpg` (portada) y
`videoDuration: PT1M14S` (duración). Opcional: `videoCaption:` y `videoDate:`. El generador pone el reproductor
(se carga solo al darle play) y los datos de video para Google. Los videos se hacen en la carpeta
`accontrol-blog-videos` (ver su `LEEME.md`). Llevan la voz de cada guion, sincronizada palabra a palabra.

## Activar el formulario de contacto

**Activado** (22 nov 2026) con Formspree: `https://formspree.io/f/meagpodq`. Los mensajes llegan al correo de ACCONTROL.
Para cambiar de servicio o de formulario:

1. Crea una cuenta en un servicio de formularios que acepte JSON, por ejemplo [Formspree](https://formspree.io)
   (tiene plan gratuito con un límite de mensajes al mes). Usa un correo de ACCONTROL para recibir los mensajes.
2. Crea un formulario y copia su dirección (algo como `https://formspree.io/f/abcdwxyz`).
3. Pégala en `CONTACT.endpoint` de `site.config.mjs`, genera, revisa y sube.
4. Envía un mensaje de prueba desde la página publicada y comprueba que te llegue.

La política de privacidad ya menciona «un servicio especializado en recibir formularios»; si quieres, añade su nombre.

## Google AdSense

Todo se controla en **un solo lugar**: `ADS` en `site.config.mjs`. Después de cualquier cambio:
`node tools/build-site.mjs`, `node tools/check-site.mjs`, revisar y subir. **No hay variables de entorno en Vercel**:
Vercel publica los archivos tal cual (no compila nada), así que una variable puesta allí no llegaría a las páginas.
El identificador de editor no es secreto (Google lo pone en cada página con anuncios), por eso va en este archivo.

### Los tres estados (`ADS.status`)

| Estado | Qué publica el sitio | Cuándo usarlo |
| --- | --- | --- |
| `'disabled'` (hoy) | Nada de Google. Sin `ads.txt`. Sin aviso de cookies. | Mientras no tengas cuenta de AdSense. |
| `'ready'` | `ads.txt` y la etiqueta `<meta name="google-adsense-account">` en todas las páginas. **Ningún anuncio, ningún script ni cookie de Google.** | Al pedir la revisión de Google. |
| `'active'` | Lo anterior + anuncios en el blog, solo para quien acepta la publicidad en el aviso de cookies. | **Solo** cuando el panel de AdSense diga que el sitio está aprobado. |

Nada en el código «aprueba» el sitio: eso lo decide Google y lo ves tú en el panel. El generador se detiene con un
mensaje claro si el estado pide un identificador y falta o está mal escrito, o si pides `'active'` sin haber revisado
los textos legales (`legalReviewed`: la fecha de tu revisión).

### Dónde van los anuncios

- **Bloques propios** (`slots`), solo en el blog:
  - `blog-list`: en el listado del blog, entre «Destacados» y «Recientes».
  - `article-middle`: a mitad de los artículos con 4 o más secciones, antes de un título (nunca dentro de una lista o tabla).
  - `article-end`: al terminar el artículo, antes de «Artículos relacionados». El recuadro «Conocer ACCONTROL» va
    después, para que ningún anuncio quede pegado a un botón de instalar.
- Cada bloque lleva una línea y la etiqueta **«Publicidad»**, con margen amplio. Su alto queda reservado desde que
  aparece (sin saltos del texto) y, si Google no tiene anuncio para ese hueco, desaparece.
- **Nunca** hay anuncios en la portada (salvo que pongas `pages.home: true`), el contacto, las páginas legales, el 404
  ni, por supuesto, dentro de la app de ACCONTROL. El revisor (`check-site.mjs`) falla si encuentra uno.
- **Anuncios automáticos** (`autoAds: true`): las páginas permitidas cargan AdSense aunque no tengan bloques propios.
  Dónde y cuántos los decide Google; se encienden y se ajustan en el panel (ver abajo). Aunque haya automáticos y
  bloques propios en la misma página, se carga **un solo** script de Google.

### Consentimiento (aviso de cookies)

- En `'active'` aparece el aviso con **Rechazar**, **Configurar** y **Aceptar**. «Configurar» tiene dos casillas:
  *Publicidad* y *Anuncios personalizados* (esta solo se puede marcar si la otra lo está).
- Antes de decidir, o si rechaza: **no se carga nada de Google**. Si acepta la publicidad pero no la personalización,
  se piden anuncios **no personalizados**. Google Consent Mode v2 empieza todo en «denegado» y solo concede lo aceptado.
- Se puede cambiar en cualquier momento con «Preferencias de cookies» (pie de cada página). Si retira el permiso, la
  página se recarga para que el script de Google deje de estar.
- **Europa (EEE), Reino Unido y Suiza:** Google exige ahí un aviso de consentimiento **certificado por Google**. El
  aviso propio del sitio **no está certificado**. Por eso, antes de pasar a `'active'`, crea el mensaje de Google
  (gratis) en AdSense → **Privacidad y mensajes** → **Normativas europeas** → Crear mensaje → Publicar. Ese mensaje
  solo lo ven los visitantes de esas regiones y aparece cuando se carga AdSense, es decir, después de que aceptan el
  aviso propio (verán los dos). Si no lo creas, Google mostrará allí pocos anuncios o ninguno.
  Opcional: el mensaje de **Normativas de los estados de EE. UU.** en la misma sección.

### Paso a paso: de hoy a tener anuncios

1. **Crear la cuenta** en https://adsense.google.com con el correo de ACCONTROL y añadir el sitio `accontr0l.com`.
2. **Copiar tu identificador**: AdSense → Cuenta → Información de la cuenta → «ID de editor» (`pub-` y 16 números).
3. En `site.config.mjs` pon `status: 'ready'` y `publisherId: 'pub-…'` (el tuyo, sin inventar). Genera, revisa y sube.
4. **Comprobar** (2 o 3 minutos después de subir):
   - Abre https://accontr0l.com/ads.txt → debe mostrar `google.com, pub-…, DIRECT, f08c47fec0942fa0`.
   - En cualquier página: clic derecho → «Ver código fuente» → busca `google-adsense-account`.
5. En AdSense → Sitios → `accontr0l.com` → **Verificar**: elige el método **«Fragmento de ads.txt»** o **«Metaetiqueta»**
   (las dos ya están publicadas) y pulsa **Solicitar revisión**. La revisión puede tardar días o semanas.
6. Mientras tanto, crea el mensaje de **Normativas europeas** (ver arriba) y los **bloques de anuncio**: AdSense →
   Anuncios → **Por bloque de anuncios** → *Anuncios de display* → tipo «Adaptable» → Crear. Crea tres (por ejemplo
   «Blog listado», «Artículo medio», «Artículo final») y copia el número `data-ad-slot` de cada uno en `slots`.
7. **Cuando el panel diga que el sitio está aprobado** («Preparado»):
   - Revisa los bloques `<!-- ads:active -->` de `content/paginas/privacidad.html` y `cookies.html` (el texto que
     se publicará con los anuncios) y pon en `legalReviewed` la fecha de esa revisión, por ejemplo `'2027-01-15'`.
     Esos textos dicen que en Europa, el Reino Unido y Suiza aparece el aviso de Google: **crea antes ese mensaje**
     (Normativas europeas), o cambia el texto.
   - Pon `status: 'active'`. Si quieres anuncios automáticos, `autoAds: true` y enciéndelos en AdSense → Anuncios →
     Por sitio → `accontr0l.com` → «Anuncios automáticos». Recomendado ahí: quitar los anuncios **viñeta** (pantalla
     completa) y, en «Exclusiones de página», excluir `/contacto`, `/privacidad`, `/cookies` y `/terminos` (en esas
     el sitio ya no carga AdSense; es una segunda protección).
   - Genera, revisa y sube.
8. **Comprobar** en https://accontr0l.com/blog/fondo-emergencia (en una ventana de incógnito):
   - Aparece el aviso de cookies. Pulsa «Rechazar»: no debe haber anuncios.
   - Abre «Preferencias de cookies», marca todo y guarda: aparecen los espacios con «Publicidad». Los anuncios
     pueden tardar en llenarse los primeros días.
   - En el navegador: F12 → Consola. No debe haber errores en rojo del sitio (los avisos de Google son suyos).
   - En F12 → Red, filtra por `adsbygoogle`: debe salir **una sola vez** por página.
   - En las páginas de privacidad, cookies, términos y contacto no debe aparecer `adsbygoogle`.

Para apagar todo en cualquier momento: `status: 'disabled'`, generar y subir (desaparecen el código y `ads.txt`).

### Reglas que no se tocan (políticas de Google)

Nunca hacer clic en tus propios anuncios ni pedir a otros que lo hagan, no poner textos como «apóyanos haciendo clic»,
no colocar anuncios junto a botones o en sitios donde se confundan con el menú, no recargar anuncios a la fuerza ni
mostrar anuncios falsos o de prueba en el sitio publicado. Las pruebas del código se hacen con un simulador local,
nunca con anuncios reales.

**Ojo con Vercel:** el plan gratuito (Hobby) es para uso personal **no comercial**; un sitio con anuncios
probablemente cuente como comercial. Revisa las «Fair Use Guidelines» de Vercel antes de activar los anuncios.

## Páginas legales

Lo que dicen de la publicidad está en bloques `<!-- ads:disabled,ready --> … <!-- /ads -->` y
`<!-- ads:active --> … <!-- /ads -->`: el generador publica solo el que corresponde a `ADS.status`, así las páginas nunca
dicen que hay anuncios cuando no los hay (ni al revés).

`content/paginas/privacidad.html`, `cookies.html` y `terminos.html` describen lo que el sitio y la app hacen hoy.
**Revísalas antes de publicar y cada vez que cambie algo** (activar el contacto, anuncios, analítica o cobros).
No son asesoría legal: conviene que las revise un profesional.

## Antes de lanzar

- Cambia `APP_URL` (línea 5 de `main.js`) por la dirección real de la app (hoy el botón «Abrir ACCONTROL» lleva a una dirección de ejemplo).
- Cuando cambies `styles.css` o `main.js`, sube el número `?v=` en `index.html`. Cuando cambies `site.css` o `site.js`,
  sube `assetVersion` en `site.config.mjs` y el `?v=` de esos dos archivos en `index.html`.
- El dominio oficial es **https://accontr0l.com** (`SITE.url` en `site.config.mjs` y las etiquetas de `index.html`: canonical, Open Graph y JSON-LD). La dirección vieja `accontrol-web.vercel.app` redirige sola al dominio (regla en `vercel.json`). Si algún día cambia el dominio, cambia esos tres sitios.

## Archivos

- `index.html`, `styles.css`, `main.js`: la portada.
- `intro.js`: la intro animada del logo en la portada. Sale cada vez que se abre o recarga la portada, salvo al entrar con un enlace a otra sección (`#resumen`, la parte de arriba, sí la muestra); se salta con un toque, una tecla o la rueda del ratón. Con «reducir movimiento» activado en el equipo, solo aparece y se desvanece.
- `site.css`, `site.js`: blog, páginas nuevas, aviso de cookies y anuncios (también los usa la portada para el pie y el aviso).
- `ads.txt`: lo crea el generador **solo** con AdSense en 'ready' o 'active' (nunca a mano).
- `site.config.mjs`: dirección del sitio, categorías, anuncios, contacto (no se publica).
- `content/blog/`, `content/paginas/`: el texto de los artículos y las páginas (no se publica).
- `tools/build-site.mjs`: genera las páginas; `tools/check-site.mjs`: las revisa; `tools/serve.mjs`: servidor local.
- `assets/`: letras (Bodoni Moda y Schibsted Grotesk, licencia OFL), logo y capturas de la app con datos DEMO.
- `vercel.json`: direcciones limpias, sin barra al final y reglas de caché.
- `PRODUCT.md`, `DESIGN.md`: producto y sistema de diseño (internos).
