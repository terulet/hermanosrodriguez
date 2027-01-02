(() => {
  'use strict';
  const id = window.HRODRIGUEZ_GA4_ID;
  if (!/^G-[A-Z0-9]{6,}$/.test(id || '')) return;
  if (new URLSearchParams(location.search).has('boab_qa')) return;

  const key = 'hrodriguez_analytics_consent';
  const words = {
    es: ['Medición de visitas', 'Si aceptas, usamos Google Analytics para saber de dónde vienen las visitas y qué páginas se consultan.', 'Aceptar analítica', 'Rechazar analítica', 'Preferencias de analítica', 'Política de cookies', '/cookies.html'],
    ca: ['Mesura de visites', 'Si acceptes, fem servir Google Analytics per saber d’on venen les visites i quines pàgines es consulten.', 'Acceptar l’analítica', 'Rebutjar l’analítica', 'Preferències d’analítica', 'Política de galetes', '/cookies.html'],
    fr: ['Mesure des visites', 'Avec votre accord, Google Analytics mesure la provenance des visites et les pages consultées.', 'Accepter la mesure', 'Refuser la mesure', 'Préférences de mesure', 'Politique de cookies', '/cookies.html'],
    en: ['Visit measurement', 'With your permission, Google Analytics measures where visits come from and which pages are viewed.', 'Accept analytics', 'Reject analytics', 'Analytics preferences', 'Cookie policy', '/cookies.html'],
  };
  const [title, description, accept, reject, preferences, policy, policyUrl] =
    words[document.documentElement.lang.split('-')[0]] || words.es;
  const consentDuration = 365 * 24 * 60 * 60 * 1000;
  let loaded = false;
  let choice;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved?.id === id && Number.isFinite(saved.expires) && saved.expires > Date.now()) {
      choice = saved.choice;
    } else if (saved) {
      localStorage.removeItem(key);
      removeAnalyticsCookies();
    }
  } catch { return; }

  function analytics() {
    if (loaded) return;
    loaded = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const source = new URL(location.href);
    const page = new URL(source.origin);
    page.pathname = source.pathname;
    for (const name of ['utm_source', 'utm_medium', 'utm_campaign']) {
      const value = source.searchParams.get(name);
      if (value && /^[A-Za-z0-9_.-]{1,60}$/.test(value)) page.searchParams.set(name, value);
    }
    const referringPage = document.referrer && new URL(document.referrer);
    const referrer = referringPage && ['https:', 'http:'].includes(referringPage.protocol)
      ? referringPage.origin + '/' : '';
    window.gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', id, {
      send_page_view: false, page_location: page.href, page_referrer: referrer,
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    window.gtag('event', 'page_view', { page_location: page.href, page_referrer: referrer });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.append(tag);
  }

  function removeAnalyticsCookies() {
    for (const name of document.cookie.split(';').map(part => part.split('=')[0].trim())) {
      if (name !== '_ga' && !name.startsWith('_ga_')) continue;
      document.cookie = name + '=; Path=/; Max-Age=0';
      document.cookie = name + '=; Path=/; Max-Age=0; Domain=' + location.hostname.replace(/^www\./, '');
    }
  }

  function button(label, action) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = label;
    node.addEventListener('click', action);
    return node;
  }

  const banner = document.createElement('section');
  banner.className = 'mr-analytics-banner';
  banner.setAttribute('aria-label', title);
  banner.hidden = true;
  const heading = document.createElement('strong');
  heading.textContent = title;
  const note = document.createElement('p');
  note.textContent = description + ' ';
  const link = document.createElement('a');
  link.href = policyUrl;
  link.textContent = policy;
  note.append(link);
  function save(value) {
    try {
      localStorage.setItem(key, JSON.stringify({ choice: value, id, expires: Date.now() + consentDuration }));
    } catch { return; }
    banner.hidden = true;
    settings.focus({ preventScroll: true });
    if (value === 'accepted') analytics();
    else {
      window['ga-disable-' + id] = true;
      removeAnalyticsCookies();
      if (loaded) location.reload();
    }
  }
  const controls = document.createElement('div');
  controls.append(button(accept, () => save('accepted')), button(reject, () => save('rejected')));
  banner.append(heading, note, controls);
  document.body.append(banner);
  const settings = button(preferences, () => { banner.hidden = false; controls.querySelector('button').focus(); });
  settings.className = 'mr-analytics-settings';
  (document.querySelector('footer') || document.body).append(settings);
  if (choice === 'accepted') analytics();
  else if (choice !== 'rejected') banner.hidden = false;
})();
