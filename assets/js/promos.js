(function () {
  const REGULAR_FREE_SECONDS = 300;
  const HOLIDAY_FREE_SECONDS = 1800;
  const HOLIDAYS = {
    valentine: { es: 'San Valentín', en: "Valentine's Day" },
    muertos: { es: 'Día de Muertos', en: 'Day of the Dead' },
    navidad: { es: 'Navidad', en: 'Christmas' },
    nuevo: { es: 'Año Nuevo', en: 'New Year' },
    gracias: { es: 'Día de Gracias', en: 'Thanksgiving' },
  };

  const override = new URLSearchParams(location.search).get('promo');

  const mexicoToday = () => {
    if (override && /^\d{2}-\d{2}$/.test(override)) {
      const [month, day] = override.split('-').map(Number);
      return { year: new Date().getFullYear(), month, day };
    }
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const get = (type) => Number(parts.find((p) => p.type === type).value);
    return { year: get('year'), month: get('month'), day: get('day') };
  };

  const promoFor = () => {
    const { year, month, day } = mexicoToday();
    if (month === 2 && day === 14) return 'valentine';
    if (month === 11 && (day === 1 || day === 2)) return 'muertos';
    if (month === 12 && (day === 24 || day === 25)) return 'navidad';
    if ((month === 12 && day === 31) || (month === 1 && day === 1)) return 'nuevo';
    if (month === 11) {
      const thursday = new Date(Date.UTC(year, 10, day)).getUTCDay() === 4;
      if (thursday && day >= 22 && day <= 28) return 'gracias';
    }
    return null;
  };

  const windowSeconds = () => (promoFor() ? HOLIDAY_FREE_SECONDS : REGULAR_FREE_SECONDS);

  const freeSeconds = () => (location.search.includes('p2ptest') ? 20 : windowSeconds());

  const minutes = () => Math.round(windowSeconds() / 60);

  const copy = {
    es: {
      tag: (m) => `${m} min gratis`,
      title: (m) => `Llamadas P2P con ${m} min gratis`,
      desc: (m) =>
        `Habla ${m} minutos gratis en cada conexión, sin límite de duración. El audio y el video van directos entre los dos navegadores, cifrados E2E.`,
      createHint: (m) => `Comparte el código. La llamada empieza sola y los primeros ${m} minutos son gratis.`,
      joinHint: (m) => `Pídele el código a quien creó la sala. Tienes ${m} minutos gratis.`,
      note: (m) => `Cifrado E2E: Parla no escucha ni graba. ${m} min gratis por conexión; después, 20/min.`,
      event: (name) => `Hoy · ${name} · ${minutes()} min gratis`,
    },
    en: {
      tag: (m) => `${m} min free`,
      title: (m) => `P2P calls with ${m} min free`,
      desc: (m) =>
        `Talk free for ${m} minutes on every connection, with no time limit. Audio and video go directly between the two browsers, E2E-encrypted.`,
      createHint: (m) => `Share the code. The call starts on its own and the first ${m} minutes are free.`,
      joinHint: (m) => `Ask whoever created the room for the code. You get ${m} free minutes.`,
      note: (m) => `E2E-encrypted: Parla never listens or records. ${m} free minutes per connection; after that, 20/min.`,
      event: (name) => `Today · ${name} · ${minutes()} min free`,
    },
  };

  const applyCopy = (lang) => {
    const m = minutes();
    const c = copy[lang === 'en' ? 'en' : 'es'];
    const promo = promoFor();
    const set = (sel, value) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = value;
    };
    set('[data-promo-tag]', c.tag(m));
    set('[data-promo-title]', c.title(m));
    set('[data-promo-desc]', c.desc(m));
    set('[data-promo-create-hint]', c.createHint(m));
    set('[data-promo-join-hint]', c.joinHint(m));
    set('[data-promo-note]', c.note(m));
    document.querySelectorAll('[data-promo-event]').forEach((el) => {
      if (promo) {
        el.textContent = c.event(HOLIDAYS[promo][lang === 'en' ? 'en' : 'es']);
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });
  };

  window.ParlaPromos = { freeSeconds, promoFor, applyCopy };
})();
