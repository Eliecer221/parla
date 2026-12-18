(function () {
  'use strict';

  const LANG_KEY = 'parla.landing.lang';
  const META = {
    es: {
      title: 'Parla — Habla con el mundo entero',
      description: 'Parla — llama, haz videollamada o chatea con personas reales. Traducción IA en vivo, en los dos sentidos. Empieza gratis y gana monedas por minuto.',
      locale: 'es-ES',
    },
    en: {
      title: 'Parla — Talk to the whole world',
      description: 'Parla — call, video or chat with real people. AI translates live, both ways. Start free and earn coins per minute.',
      locale: 'en-US',
    },
  };

  const stored = (() => {
    try { return localStorage.getItem(LANG_KEY); } catch (err) { return null; }
  })();

  let lang = stored === 'es' || stored === 'en'
    ? stored
    : (navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es';

  const applyLang = (next) => {
    lang = next;
    try { localStorage.setItem(LANG_KEY, lang); } catch (err) { /* storage blocked */ }

    document.documentElement.lang = lang;

    document.querySelectorAll('[data-es]').forEach((el) => {
      const value = el.dataset[lang];
      if (typeof value === 'string') el.textContent = value;
    });

    const meta = META[lang];
    document.title = meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', meta.description);

    document.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });

    updateTimes();
  };

  const updateTimes = () => {
    document.querySelectorAll('[data-tz]').forEach((el) => {
      const timeNode = [...el.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
      if (!timeNode) return;
      try {
        timeNode.nodeValue = new Intl.DateTimeFormat(META[lang].locale, {
          hour: '2-digit', minute: '2-digit', hour12: false, timeZone: el.dataset.tz,
        }).format(new Date());
      } catch (err) {
        timeNode.nodeValue = '--:--';
      }
    });
  };

  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang));
  });

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  applyLang(lang);
  setInterval(updateTimes, 60000);

  if ('serviceWorker' in navigator) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
