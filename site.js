// ACCONTROL · sitio web — código de las páginas nuevas y piezas compartidas con la portada.
//   · Aviso y preferencias de cookies (también en la portada). Solo aparece si hay algo OPCIONAL que aceptar
//     (con AdSense en 'disabled' o 'ready' no hay nada). Es el que decide si se cargan los anuncios.
//   · Anuncios de AdSense: solo en estado 'active', en páginas permitidas, y si la persona aceptó la publicidad.
//   · Menú del celular, buscador del blog, «copiar enlace», tabla de contenido y formulario de contacto (páginas nuevas).
// Sin librerías.
'use strict';

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fold = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  let CONFIG = { ads: null, analytics: false, contactEndpoint: '', searchIndex: '/blog/search-index.json' };
  try { CONFIG = { ...CONFIG, ...JSON.parse($('#site-config')?.textContent || '{}') }; } catch { /* sin configuración: todo apagado */ }

  /* ════════ Consentimiento ════════ */
  const CONSENT_KEY = 'accontrol.consent.v1';
  const CONSENT_VERSION = 1;
  // Solo existen las categorías que el sitio usa de verdad. «adsPersonal» depende de «ads»: sin publicidad no hay
  // anuncios personalizados.
  const CATEGORIES = [
    ...(CONFIG.analytics ? [{ id: 'analytics', name: 'Analítica', text: 'Medir de forma agregada cuántas personas visitan el sitio y qué páginas leen.' }] : []),
    ...(CONFIG.ads ? [
      { id: 'ads', name: 'Publicidad', text: 'Mostrar anuncios de Google AdSense en los artículos del blog. Google usa cookies para mostrarlos, limitar cuántas veces ves el mismo y medirlos (también para detectar fraude).' },
      { id: 'adsPersonal', name: 'Anuncios personalizados', requires: 'ads', text: 'Permitir que Google y sus socios elijan los anuncios según tus intereses. Si no lo permites, los anuncios no se personalizan.' },
    ] : []),
  ];

  function readConsent() {
    try {
      const saved = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null');
      return saved && saved.version === CONSENT_VERSION ? saved : null;
    } catch { return null; }
  }
  function saveConsent(choices) {
    const value = { version: CONSENT_VERSION, date: new Date().toISOString(), ...choices };
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(value)); } catch { /* navegador sin almacenamiento: se aplica solo en esta visita */ }
    return value;
  }
  let consent = readConsent();
  const allowed = (id) => Boolean(consent && consent[id] === true);
  // Hay que preguntar si falta la decisión sobre alguna categoría (por ejemplo, una nueva que antes no existía).
  const mustAsk = () => CATEGORIES.some((c) => typeof consent?.[c.id] !== 'boolean');

  // Google Consent Mode v2: todo «denegado» por defecto; solo se concede lo que la persona aceptó.
  function consentMode(kind) {
    window.dataLayer = window.dataLayer || [];
    // eslint-disable-next-line prefer-rest-params
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
    const ads = allowed('ads') ? 'granted' : 'denied';
    const personal = allowed('ads') && allowed('adsPersonal') ? 'granted' : 'denied';
    const analytics = allowed('analytics') ? 'granted' : 'denied';
    window.gtag('consent', kind, { ad_storage: ads, ad_user_data: ads, ad_personalization: personal, analytics_storage: analytics });
    window.gtag('set', 'ads_data_redaction', ads === 'denied');
  }

  // Lo que estaba en vigor cuando se cargó AdSense en esta página. Si la persona lo cambia, se recarga la página:
  // un script de anuncios ya cargado no se puede «descargar».
  let adsLoadedWith = null;
  function applyConsent() {
    if (!CONFIG.ads) return;
    consentMode('update');
    if (adsLoadedWith && (adsLoadedWith.ads !== allowed('ads') || adsLoadedWith.personal !== allowed('adsPersonal'))) {
      location.reload();
      return;
    }
    if (allowed('ads')) startAds();
  }

  let banner = null;
  function hideBanner() { banner?.remove(); banner = null; }
  function decide(choices) {
    // Sin publicidad no hay personalización.
    CATEGORIES.forEach((c) => { if (c.requires && !choices[c.requires]) choices[c.id] = false; });
    consent = saveConsent(choices);
    hideBanner();
    applyConsent();
  }
  const allChoices = (value) => Object.fromEntries(CATEGORIES.map((c) => [c.id, value]));

  function showBanner() {
    if (banner || CATEGORIES.length === 0) return;
    banner = document.createElement('section');
    banner.className = 'consent';
    banner.setAttribute('aria-labelledby', 'consent-t');
    const what = CATEGORIES.filter((c) => !c.requires).map((c) => esc(c.name.toLowerCase())).join(' y ');
    banner.innerHTML = `<p class="consent__t" id="consent-t">Tu privacidad</p>
      <p class="consent__p">Usamos almacenamiento esencial para que el sitio funcione. Con tu permiso, también ${what}${CONFIG.ads ? ' (anuncios de Google en el blog, personalizados solo si lo permites)' : ''}. Si rechazas, no se carga nada de Google. Puedes cambiar tu decisión cuando quieras. <a href="/cookies">Más información</a>.</p>
      <div class="consent__actions">
        <button class="btn-line" type="button" data-consent="reject">Rechazar</button>
        <button class="btn-line" type="button" data-consent="config">Configurar</button>
        <button class="btn-fill" type="button" data-consent="accept">Aceptar</button>
      </div>`;
    banner.addEventListener('click', (e) => {
      const action = e.target.closest('[data-consent]')?.dataset.consent;
      if (action === 'accept') decide(allChoices(true));
      if (action === 'reject') decide(allChoices(false));
      if (action === 'config') openPrefs();
    });
    document.body.append(banner);
  }

  function openPrefs() {
    $('.prefs')?.remove();
    const dialog = document.createElement('dialog');
    dialog.className = 'prefs';
    dialog.setAttribute('aria-labelledby', 'prefs-t');
    const rows = CATEGORIES.map((c) => `<label class="pref"><strong>${esc(c.name)}</strong><small>${esc(c.text)}</small><input type="checkbox" name="${c.id}" ${c.requires ? `data-requires="${c.requires}"` : ''} ${allowed(c.id) ? 'checked' : ''}></label>`).join('');
    dialog.innerHTML = `<form class="prefs__in" method="dialog">
        <p class="prefs__t" id="prefs-t">Preferencias de cookies</p>
        ${CATEGORIES.length
          ? `<p class="prefs__p">Elige qué permites. Lo esencial (recordar esta elección) siempre está activo. <a href="/cookies">Política de cookies</a>.</p>
             <div class="pref"><strong>Esencial</strong><small>Recordar tu elección sobre las cookies. Siempre activo.</small><input type="checkbox" checked disabled></div>
             ${rows}
             <div class="consent__actions"><button class="btn-line" value="reject">Rechazar todo</button><button class="btn-fill" value="save">Guardar</button></div>`
          : `<p class="prefs__p">Este sitio <strong>no usa cookies opcionales</strong>: no tiene anuncios ni analítica. Solo guarda en tu navegador tu elección sobre las cookies, para cuando haya algo que decidir. <a href="/cookies">Política de cookies</a>.</p>
             <div class="consent__actions"><button class="btn-fill" value="close">Entendido</button></div>`}
      </form>`;
    // Una casilla que depende de otra (anuncios personalizados ← publicidad) solo se puede marcar si la otra lo está.
    const sync = () => $$('input[data-requires]', dialog).forEach((box) => {
      const parent = $(`input[name="${box.dataset.requires}"]`, dialog);
      box.disabled = !parent.checked;
      if (!parent.checked) box.checked = false;
    });
    dialog.addEventListener('change', sync);
    sync();
    dialog.addEventListener('close', () => {
      const value = dialog.returnValue;
      if (value === 'save') decide(Object.fromEntries(CATEGORIES.map((c) => [c.id, $(`input[name="${c.id}"]`, dialog).checked])));
      if (value === 'reject') decide(allChoices(false));
      dialog.remove();
    });
    document.body.append(dialog);
    dialog.showModal();
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-consent-open]')) openPrefs();
  });

  /* ════════ Anuncios (AdSense) ════════
     Reglas: solo en estado 'active' (CONFIG.ads existe), solo en páginas permitidas (CONFIG.ads.here), solo con la
     publicidad aceptada, un único script de Google por página, y nada de clics ni impresiones provocadas: cada bloque
     se pide una sola vez. */
  const ADS_SRC = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
  let adsStarted = false;
  function startAds() {
    if (adsStarted || !CONFIG.ads?.here) return;
    const slots = $$('[data-ad]');
    if (slots.length === 0 && !CONFIG.ads.auto) return; // nada que mostrar en esta página
    adsStarted = true;
    adsLoadedWith = { ads: allowed('ads'), personal: allowed('adsPersonal') };
    window.adsbygoogle = window.adsbygoogle || [];
    // Sin permiso de personalización, AdSense sirve anuncios no personalizados.
    window.adsbygoogle.requestNonPersonalizedAds = allowed('adsPersonal') ? 0 : 1;
    // Los espacios aparecen ya con su alto reservado (site.css) para que el texto no salte cuando llegue el anuncio.
    slots.forEach((slot) => { slot.hidden = false; });
    // Cada push({}) le pide a Google UN anuncio para el siguiente bloque vacío de la página: uno por bloque, una vez.
    slots.forEach((slot) => {
      try { window.adsbygoogle.push({}); } catch { slot.remove(); }
    });
    // Un solo script, aunque haya anuncios automáticos y bloques propios a la vez.
    if (document.querySelector(`script[src^="${ADS_SRC}"]`)) return;
    const load = () => {
      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `${ADS_SRC}?client=${encodeURIComponent(CONFIG.ads.client)}`;
      // Si un bloqueador o la red impiden cargarlo, se quitan los espacios: nada de huecos vacíos.
      script.addEventListener('error', () => $$('[data-ad]').forEach((slot) => slot.remove()));
      document.head.append(script);
    };
    // Se carga después de que la página terminó de cargar, para no frenar el texto ni las imágenes.
    if (document.readyState === 'complete') load(); else window.addEventListener('load', load, { once: true });
  }

  if (CONFIG.ads) consentMode('default');
  if (CATEGORIES.length > 0 && mustAsk()) showBanner();
  else applyConsent();

  /* ════════ Desde aquí, solo en las páginas nuevas (la portada tiene su propio menú en main.js) ════════ */
  if (!document.body.classList.contains('site')) return;

  /* Menú del celular */
  const burger = $('.gnav__burger');
  const sheet = $('#sheet');
  if (burger && sheet) {
    $$('nav > *', sheet).forEach((el, i) => el.style.setProperty('--i', i));
    const setSheet = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        sheet.hidden = false;
        requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('is-in')));
      } else {
        sheet.classList.remove('is-in');
        sheet.hidden = true;
      }
    };
    burger.addEventListener('click', () => setSheet(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', sheet).forEach((a) => a.addEventListener('click', () => setSheet(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setSheet(false); burger.focus(); }
    });
    matchMedia('(min-width: 834px)').addEventListener('change', (e) => { if (e.matches) setSheet(false); });
  }

  /* Copiar el enlace de un artículo */
  $$('[data-copy-link]').forEach((button) => {
    button.addEventListener('click', async () => {
      const status = $('[data-copy-status]');
      const url = button.dataset.copyLink;
      try {
        if (navigator.share && matchMedia('(pointer: coarse)').matches) {
          await navigator.share({ title: document.title, url });
          return;
        }
        await navigator.clipboard.writeText(url);
        if (status) status.textContent = 'Enlace copiado.';
      } catch (error) {
        if (error?.name === 'AbortError') return;
        if (status) status.textContent = 'No se pudo copiar. Copia la dirección desde la barra del navegador.';
      }
      setTimeout(() => { if (status) status.textContent = ''; }, 4000);
    });
  });

  /* Tabla de contenido: marca la sección que estás leyendo */
  const tocLinks = $$('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(tocLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        tocLinks.forEach((a) => a.removeAttribute('aria-current'));
        byId.get(entry.target.id)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    byId.forEach((_, id) => { const h = document.getElementById(id); if (h) io.observe(h); });
  }

  /* Buscador del blog */
  const searchForm = $('[data-search]');
  const results = $('[data-search-results]');
  const lists = $('[data-blog-lists]');
  if (searchForm && results) {
    const input = $('input', searchForm);
    let index = null;
    let loading = null;
    const load = () => {
      loading = loading || fetch(CONFIG.searchIndex, { headers: { Accept: 'application/json' } })
        .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
        .then((data) => { index = data; return data; });
      return loading;
    };
    const card = (p) => `<article class="card tone-${esc(p.tone)}"><a class="card__link" href="${esc(p.url)}">
        <div class="card__cover" aria-hidden="true"><span class="card__glyph">${esc(p.categoryName.charAt(0))}</span></div>
        <div class="card__body"><p class="card__meta"><span class="card__cat">${esc(p.categoryName)}</span><span>${p.minutes} min de lectura</span></p>
        <h3 class="card__title">${esc(p.title)}</h3><p class="card__excerpt">${esc(p.description)}</p></div></a></article>`;
    const show = (html) => { results.innerHTML = html; results.hidden = false; if (lists) lists.hidden = true; };
    const reset = () => { results.hidden = true; results.innerHTML = ''; if (lists) lists.hidden = false; };
    let timer = 0;
    const run = async (raw) => {
      const query = fold(raw).trim();
      if (query.length < 2) { reset(); return; }
      if (!index) show('<p class="search-results__msg">Buscando…</p>');
      try {
        const data = await load();
        const words = query.split(/\s+/);
        const found = data
          .map((p) => {
            const title = fold(p.title);
            const rest = fold(`${p.description} ${p.categoryName} ${p.text}`);
            if (!words.every((w) => title.includes(w) || rest.includes(w))) return null;
            return { p, score: words.filter((w) => title.includes(w)).length * 3 + 1 };
          })
          .filter(Boolean)
          .sort((a, b) => b.score - a.score);
        show(found.length
          ? `<h2 class="search-results__t">${found.length} ${found.length === 1 ? 'artículo' : 'artículos'} para «${esc(raw.trim())}»</h2><div class="grid">${found.map((f) => card(f.p)).join('')}</div>`
          : `<p class="search-results__msg">No encontramos artículos con «${esc(raw.trim())}». Prueba con otra palabra o mira las categorías.</p>`);
      } catch {
        show('<p class="search-results__msg">No se pudo cargar el buscador. Revisa tu conexión o navega por las categorías.</p>');
        loading = null;
      }
    };
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => run(input.value), 160); });
    searchForm.addEventListener('submit', (e) => { e.preventDefault(); run(input.value); });
    const initial = new URLSearchParams(location.search).get('q');
    if (initial) { input.value = initial; run(initial); }
  }

  /* Formulario de contacto */
  const form = $('[data-contact-form]');
  if (form) {
    const status = $('[data-contact-status]', form);
    const send = $('button[type="submit"]', form);
    const LIMITS = { name: 80, email: 120, subject: 120, message: 4000 };
    const setError = (name, text) => {
      const field = form.elements[name];
      const slot = $(`[data-error-for="${name}"]`, form);
      if (field) field.setAttribute('aria-invalid', text ? 'true' : 'false');
      if (slot) { slot.textContent = text; slot.hidden = !text; }
    };
    const validate = () => {
      const v = Object.fromEntries(['name', 'email', 'subject', 'message'].map((k) => [k, form.elements[k].value.trim()]));
      const errors = {
        name: v.name ? '' : 'Escribe tu nombre.',
        email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email) ? '' : 'Escribe un correo válido, por ejemplo nombre@ejemplo.com.',
        subject: v.subject ? '' : 'Escribe el asunto.',
        message: v.message.length >= 10 ? '' : 'Escribe tu mensaje (al menos 10 letras).',
      };
      for (const [k, max] of Object.entries(LIMITS)) if (!errors[k] && v[k].length > max) errors[k] = `Es demasiado largo (máximo ${max} letras).`;
      Object.entries(errors).forEach(([k, t]) => setError(k, t));
      return { values: v, ok: Object.values(errors).every((t) => !t) };
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'contact__status';
      if (!CONFIG.contactEndpoint || form.hasAttribute('data-disabled')) {
        status.textContent = 'El envío todavía no está activado: tu mensaje no se envió.';
        status.classList.add('is-error');
        return;
      }
      const { values, ok } = validate();
      if (!ok) { status.textContent = 'Revisa los campos marcados.'; status.classList.add('is-error'); $('[aria-invalid="true"]', form)?.focus(); return; }
      if (form.elements._gotcha.value) return; // casilla trampa para robots
      send.disabled = true;
      status.textContent = 'Enviando…';
      try {
        const reply = await fetch(CONFIG.contactEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...values, _subject: `ACCONTROL · ${values.subject}` }),
        });
        if (!reply.ok) throw new Error(String(reply.status));
        form.reset();
        status.textContent = 'Mensaje enviado. Te responderemos al correo que escribiste.';
        status.classList.add('is-ok');
      } catch {
        status.textContent = 'No se pudo enviar el mensaje. Revisa tu conexión e inténtalo de nuevo en unos minutos.';
        status.classList.add('is-error');
      } finally {
        send.disabled = false;
      }
    });
  }
})();
