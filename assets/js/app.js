(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const STORAGE_KEY = 'parla.state.v1';

  let intFmt;
  let decFmt;
  let oneFmt;
  const buildFormatters = () => {
    const locale = state.lang === 'en' ? 'en-US' : 'es-ES';
    intFmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 0, useGrouping: 'always' });
    decFmt = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    oneFmt = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  };

  const fmtInt = (n) => intFmt.format(Math.round(n));
  const fmtDec = (n) => decFmt.format(n);
  const fmtOne = (n) => oneFmt.format(n);

  const mmss = (totalSeconds) => {
    const s = Math.max(0, Math.floor(totalSeconds));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  const humanTime = (seconds) => {
    const mins = Math.round(seconds / 60);
    if (mins < 60) return `${mins} min`;
    return `${Math.floor(mins / 60)} h ${mins % 60} m`;
  };

  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const uid = () => `id-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;

  /* ========================================================================
     Data
     ======================================================================== */

  const HOSTS = [
    {
      id: 'mariana', name: 'Mariana Costa', country: 'Brasil', language: 'Portugués',
      tz: 'America/Sao_Paulo', speechLang: 'pt-BR', voice: "Oi! Que bom te ver por aqui. Vamos falar de música e do Rio?",
      ai: true, rate: 20, videoRate: 35, freeFirst: true, img: 'assets/img/mariana.jpg',
      topics: ['idiomas', 'viajes'],
      bio: 'Te ayudo a soltar tu portugués con charlas sobre música, viajes por Río y consejos locales en sesiones de 5 a 15 minutos.',
      captions: [
        { orig: 'Vamos falar de música brasileira?', tr: '¿Hablamos de música brasileña?' },
        { orig: 'O Rio tem praias lindas e muita música ao vivo.', tr: 'Río tiene playas hermosas y mucha música en vivo.' },
        { orig: 'Você fala muito bem! Vamos praticar mais.', tr: '¡Hablas muy bien! Practiquemos un poco más.' },
      ],
      chat: {
        greeting: { orig: 'Oi! Tudo bem? Sobre o que você quer falar?', tr: '¡Hola! ¿Todo bien? ¿De qué quieres hablar?' },
        quick: ['Practicar portugués', 'Viajes por Río', 'Música brasileña'],
        replies: [
          { orig: 'Perfeito! Vamos começar devagar, sem pressa.', tr: '¡Perfecto! Empecemos despacio, sin prisa.' },
          { orig: 'Adoro falar do Rio. Você já visitou o Brasil?', tr: 'Me encanta hablar de Río. ¿Ya visitaste Brasil?' },
          { orig: 'Que legal! Me conta mais sobre você.', tr: '¡Qué bien! Cuéntame más sobre ti.' },
        ],
      },
    },
    {
      id: 'mateo', name: 'Mateo Ríos', country: 'Argentina', language: 'Programación',
      tz: 'America/Argentina/Buenos_Aires', speechLang: 'es-AR', voice: "¡Hola! Soy Mateo. Traé tu código y lo revisamos juntos.",
      ai: false, rate: 28, videoRate: 43, freeFirst: false, img: 'assets/img/mateo.jpg',
      topics: ['programacion'],
      bio: 'Reviso tu código en vivo, resolvemos bugs juntos y te explico arquitectura sin vueltas en sesiones cortas.',
      captions: [
        { orig: '¿Quieres que revisemos tu último commit?' },
        { orig: 'Empecemos por el error de la consola.' },
        { orig: 'Tu función quedó mucho más limpia.' },
      ],
      chat: {
        greeting: { orig: '¡Hola! ¿En qué proyecto estás trabajando?' },
        quick: ['Revisar mi código', 'Dudas de React', 'Consejos de portafolio'],
        replies: [
          { orig: 'Dale, compárteme el error y lo vemos juntos.' },
          { orig: 'Para React, empieza separando el estado de la vista.' },
          { orig: 'Tu portafolio necesita dos proyectos bien contados, no diez.' },
        ],
      },
    },
    {
      id: 'lucia', name: 'Lucía Ferrer', country: 'España', language: 'Cocina',
      tz: 'Europe/Madrid', speechLang: 'es-ES', voice: "¡Hola! Soy Lucía. Hoy cocinamos algo rico, ¿te animas?",
      ai: false, rate: 24, videoRate: 39, freeFirst: true, img: 'assets/img/lucia.jpg',
      topics: ['cocina'],
      bio: 'Cocinamos juntos una receta sencilla por videollamada y te paso mis trucos de cocina mediterránea.',
      captions: [
        { orig: 'Hoy hacemos una paella para dos.' },
        { orig: 'El secreto está en no remover el arroz.' },
        { orig: '¡Mira qué color tiene el sofrito!' },
      ],
      chat: {
        greeting: { orig: '¡Hola! ¿Qué te apetece cocinar hoy?' },
        quick: ['Receta de paella', 'Cocina rápida', 'Postres fáciles'],
        replies: [
          { orig: 'Con arroz, azafrán y paciencia ya tienes media paella.' },
          { orig: 'Para algo rápido: tortilla de patatas y listo.' },
          { orig: 'Un buen postre no necesita más de cinco ingredientes.' },
        ],
      },
    },
    {
      id: 'kenji', name: 'Kenji Watanabe', country: 'Japón', language: 'Idiomas',
      tz: 'Asia/Tokyo', speechLang: 'ja-JP', voice: "こんにちは、健二です。ゆっくり日本語を話しましょう。",
      ai: true, rate: 32, videoRate: 47, freeFirst: false, img: 'assets/img/kenji.jpg',
      topics: ['idiomas'],
      bio: 'Practica japonés conversacional conmigo. Hablamos despacio y con traducción IA en vivo.',
      captions: [
        { orig: 'ゆっくり話しましょう。', tr: 'Hablemos despacio.' },
        { orig: '日本語はとても面白いです。', tr: 'El japonés es muy interesante.' },
        { orig: 'いい発音ですね！', tr: '¡Tu pronunciación es buena!' },
      ],
      chat: {
        greeting: { orig: 'こんにちは！今日は何を話しましょうか。', tr: '¡Hola! ¿De qué hablamos hoy?' },
        quick: ['Practicar japonés', 'Cultura japonesa', 'Viajar a Tokio'],
        replies: [
          { orig: 'いいですね。ゆっくり練習しましょう。', tr: '¡Genial! Practiquemos despacio.' },
          { orig: '東京は春が一番きれいです。', tr: 'Tokio es más bonito en primavera.' },
          { orig: 'とても上手です！', tr: '¡Lo haces muy bien!' },
        ],
      },
    },
    {
      id: 'amara', name: 'Amara Okafor', country: 'Nigeria', language: 'Viajes',
      tz: 'Africa/Lagos', speechLang: 'en-NG', voice: "Hi! I am Amara. Let us talk about travel and practise English.",
      ai: true, rate: 18, videoRate: 33, freeFirst: true, img: 'assets/img/amara.jpg',
      topics: ['viajes'],
      bio: 'Te cuento cómo viajar por África Occidental con poco presupuesto y te ayudo con tu inglés.',
      captions: [
        { orig: "Let's talk about Lagos!", tr: '¡Hablemos de Lagos!' },
        { orig: 'Have you traveled to Africa before?', tr: '¿Has viajado a África antes?' },
        { orig: "You're doing great!", tr: '¡Lo estás haciendo muy bien!' },
      ],
      chat: {
        greeting: { orig: 'Hi! Where would you like to travel next?', tr: '¡Hola! ¿A dónde te gustaría viajar?' },
        quick: ['Viajar a Lagos', 'Practicar inglés', 'Presupuesto bajo'],
        replies: [
          { orig: 'Lagos is loud, warm and full of music.', tr: 'Lagos es ruidosa, cálida y llena de música.' },
          { orig: 'You can travel for less than you think.', tr: 'Puedes viajar por menos de lo que crees.' },
          { orig: 'Your English is getting better!', tr: '¡Tu inglés está mejorando!' },
        ],
      },
    },
    {
      id: 'theo', name: 'Théo Laurent', country: 'Francia', language: 'Idiomas',
      tz: 'Europe/Paris', speechLang: 'fr-FR', voice: "Salut ! Moi c’est Théo. On parle de cinéma et de voyages ?",
      ai: true, rate: 22, videoRate: 37, freeFirst: false, img: 'assets/img/theo.jpg',
      topics: ['idiomas', 'viajes'],
      bio: 'Conversación en francés sobre cine, viajes y cultura. Corrijo tu pronunciación sin interrumpir.',
      captions: [
        { orig: 'On parle de Paris ?', tr: '¿Hablamos de París?' },
        { orig: 'Ta prononciation est très bonne.', tr: 'Tu pronunciación es muy buena.' },
        { orig: 'À bientôt !', tr: '¡Hasta pronto!' },
      ],
      chat: {
        greeting: { orig: 'Salut ! On parle de quoi aujourd’hui ?', tr: '¡Hola! ¿De qué hablamos hoy?' },
        quick: ['Practicar francés', 'Cine francés', 'Viajar a París'],
        replies: [
          { orig: 'Très bien, allons-y doucement.', tr: 'Muy bien, vamos despacio.' },
          { orig: 'J’adore le cinéma français.', tr: 'Me encanta el cine francés.' },
          { orig: 'C’est très bien ! Continue.', tr: '¡Está muy bien! Continúa.' },
        ],
      },
    },
    {
      id: 'sofia', name: 'Sofía Méndez', country: 'México', language: 'Cocina',
      tz: 'America/Mexico_City', speechLang: 'es-MX', voice: "¡Hola! Soy Sofía. ¿Qué se te antoja cocinar hoy?",
      ai: false, rate: 16, videoRate: 31, freeFirst: true, img: 'assets/img/sofia.jpg',
      topics: ['cocina'],
      bio: 'Te enseño recetas mexicanas de todos los días: mole, salsas y pan dulce en charlas de 10 minutos.',
      captions: [
        { orig: '¿Probaste el mole de mi abuela?' },
        { orig: 'La salsa necesita chile y paciencia.' },
        { orig: '¡Quedó delicioso!' },
      ],
      chat: {
        greeting: { orig: '¡Hola! ¿Qué antojo traes hoy?' },
        quick: ['Receta de mole', 'Salsas mexicanas', 'Pan dulce'],
        replies: [
          { orig: 'El mole lleva chocolate y mucho cariño.' },
          { orig: 'Empieza con una salsa de tomate verde.' },
          { orig: 'El pan dulce sabe mejor recién hecho.' },
        ],
      },
    },
    {
      id: 'noah', name: 'Noah Berg', country: 'Alemania', language: 'Programación',
      tz: 'Europe/Berlin', speechLang: 'de-DE', voice: "Hallo! Ich bin Noah. Wollen wir zusammen programmieren?",
      ai: true, rate: 30, videoRate: 45, freeFirst: false, img: 'assets/img/noah.jpg',
      topics: ['programacion'],
      bio: 'Pair programming en inglés o alemán. Revisamos tests, rendimiento y buenas prácticas.',
      captions: [
        { orig: 'Wir sprechen langsam.', tr: 'Hablemos despacio.' },
        { orig: 'Deutsch ist logisch.', tr: 'El alemán es lógico.' },
        { orig: 'Sehr gut gemacht!', tr: '¡Muy bien hecho!' },
      ],
      chat: {
        greeting: { orig: 'Hallo! Woran arbeitest du gerade?', tr: '¡Hola! ¿En qué estás trabajando?' },
        quick: ['Revisar tests', 'Dudas de TypeScript', 'Practicar alemán'],
        replies: [
          { orig: 'Fangen wir mit einem kleinen Test an.', tr: 'Empecemos con una prueba pequeña.' },
          { orig: 'TypeScript hilft, Fehler früher zu finden.', tr: 'TypeScript ayuda a encontrar errores antes.' },
          { orig: 'Sehr gut! Weiter so.', tr: '¡Muy bien! Sigue así.' },
        ],
      },
    },
  ];

  const PACKS = [
    { coins: 100, price: 1.0, note: '≈ 5 min de voz' },
    { coins: 300, price: 2.85, note: 'Ahorra 5%', badge: 'Popular' },
    { coins: 700, price: 6.3, note: 'Ahorra 10%' },
    { coins: 1500, price: 12.75, note: 'Ahorra 15%' },
  ];
  const CUSTOM_MIN = 100;
  const CUSTOM_MAX = 10000;
  let customCoins = 0;
  let customError = '';

  // Same discount tiers as the packs so a manual amount never costs more per coin.
  const priceFor = (coins) => {
    const rate = coins >= 1500 ? 0.85 : coins >= 700 ? 0.9 : coins >= 300 ? 0.95 : 1;
    return Math.round(coins * 0.01 * rate * 100) / 100;
  };

  const seedState = () => ({
    balance: 140,
    hostMode: true,
    translation: true,
    notifications: true,
    voiceRate: 20,
    videoRate: 35,
    theme: 'light',
    lang: 'es',
    adsOff: false,
    refBannerClosed: false,
    topic: 'todos',
    callFilter: 'todas',
    selectedPack: 300,
    payMethod: 'USDC',
    email: '',
    adminFee: 0,
    platformFee: 0,
    wallet: '',
    entered: false,
    claimed: [],
    profile: {
      name: 'Elena Vargas',
      handle: '@elena.v',
      city: 'Ciudad de México',
      bio: 'Practico idiomas todas las tardes. Te ayudo con español y con charlas tranquilas.',
      calls: 128,
    },
    photo: '',
    history: [
      { id: 'h1', hostId: 'mariana', direction: 'out', mode: 'voice', seconds: 724, amount: -240, group: 'Hoy', when: '09:14' },
      { id: 'h2', hostId: 'lucia', direction: 'in', mode: 'voice', seconds: 1452, amount: 576, group: 'Hoy', when: '08:02' },
      { id: 'h3', hostId: 'kenji', direction: 'out', mode: 'video', seconds: 512, amount: -256, group: 'Ayer', when: '21:40' },
      { id: 'h4', hostId: 'amara', direction: 'in', mode: 'video', seconds: 905, amount: 525, group: 'Ayer', when: '18:12' },
      { id: 'h5', hostId: 'mateo', direction: 'out', mode: 'voice', seconds: 378, amount: -168, group: 'Esta semana', when: '16 dic · 12:30' },
      { id: 'h6', hostId: 'theo', direction: 'in', mode: 'voice', seconds: 1870, amount: 682, group: 'Esta semana', when: '15 dic · 20:05' },
    ],
    tx: [
      { id: 't1', kind: 'recharge', title: 'Recarga de 100 monedas', when: 'Hoy · 08:12', amount: 100 },
      { id: 't2', kind: 'call', title: 'Llamada con Mariana Costa', hostName: 'Mariana Costa', when: 'Hoy · 09:14', amount: -240 },
      { id: 't3', kind: 'earning', title: 'Ganancia como anfitriona', when: 'Ayer · 18:12', amount: 525 },
      { id: 't4', kind: 'withdraw', title: 'Retiro a USDC', when: '16 dic · 10:02', amount: -500 },
      { id: 't5', kind: 'recharge', title: 'Recarga de 300 monedas', when: '14 dic · 19:40', amount: 300 },
    ],
  });

  const loadState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return seedState();
      const parsed = JSON.parse(raw);
      delete parsed.ad;
      const base = seedState();
      return {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        history: Array.isArray(parsed.history) ? parsed.history : base.history,
        tx: Array.isArray(parsed.tx) ? parsed.tx : base.tx,
      };
    } catch (err) {
      return seedState();
    }
  };

  let state = loadState();

  const I18N_EN = {
    'Voz y video · +18': 'Voice & video · 18+',
    'Cobrar': 'Earnings',
    'Tarifas': 'Rates',
    'Explorar': 'Explore',
    'Llamadas': 'Calls',
    'Monedero': 'Wallet',
    'Perfil': 'Profile',
    'Personas en línea': 'People online',
    'Traducción IA': 'AI translation',
    'Todos': 'All',
    'Todas': 'All',
    'Idiomas': 'Languages',
    'Viajes': 'Travel',
    'Programación': 'Programming',
    'Cocina': 'Cooking',
    'Idioma': 'Language',
    'No hay personas en línea con este tema ahora mismo. Prueba otro filtro.': 'No one is online with this topic right now. Try another filter.',
    'Chat gratis': 'Free chat',
    'Llamar': 'Call',
    '1er min gratis': '1st min free',
    'Libre ahora': 'Free now',
    'Cómo funciona': 'How it works',
    'Ayuda': 'Help',
    'Cuenta': 'Account',
    'Administración': 'Administration',
    'Ganancias de la plataforma': 'Platform earnings',
    'Ganancias y movimientos de la plataforma.': 'Platform earnings and movements.',
    'Correo de la cuenta': 'Account email',
    'Sin correo': 'No email',
    'Correo electrónico': 'Email address',
    'Para avisos y para recuperar el acceso.': 'For alerts and account recovery.',
    'Se guarda solo en este dispositivo. Todavía no es una cuenta con contraseña.': 'Saved on this device only. It is not an account with a password yet.',
    'Escribe un correo válido.': 'Enter a valid email address.',
    'Guardar correo': 'Save email',
    'Manual': 'Manual',
    'Manual de uso': 'User manual',
    'Cómo cobrar, ganar y retirar': 'How to charge, earn and withdraw',
    'Resumen en la página de inicio': 'Summary on the landing page',
    'Todo lo que necesitas para empezar en Parla.': 'Everything you need to get started on Parla.',
    'Llamadas P2P ilimitadas': 'Unlimited P2P calls',
    'Directas, cifradas E2E y sin costo por minuto.': 'Direct, E2E-encrypted, and free per minute.',
    'Nuevo': 'New',
    'Crear sala': 'Create room',
    'Unirme': 'Join',
    'Habla todo lo que quieras, sin reloj ni monedas. El audio y el video van directos entre los dos navegadores.': 'Talk as long as you like, with no clock or coins. Audio and video go directly between the two browsers.',
    'Crear sala y esperar': 'Create room & wait',
    'Código de sala': 'Room code',
    'Copiar': 'Copy',
    'Compartir': 'Share',
    'Comparte el código. Cuando entre alguien, la llamada empieza sola.': 'Share the code. When someone joins, the call starts on its own.',
    'Código de la sala': 'Room code',
    'Entrar a la sala': 'Join room',
    'Pídele el código a quien creó la sala.': 'Ask whoever created the room for the code.',
    'Cifrado E2E: Parla no escucha ni graba la llamada. Las llamadas P2P son gratis e ilimitadas.': 'E2E encrypted: Parla does not listen to or record the call. P2P calls are free and unlimited.',
    'Esperando a que entre alguien…': 'Waiting for someone to join…',
    'Conectando…': 'Connecting…',
    'Silencio': 'Mute',
    'Finalizar': 'End',
    'Llamadas P2P con 5 min gratis': 'P2P calls with 5 min free',
    'Habla 5 minutos gratis en cada conexión. El audio y el video van directos entre los dos navegadores, cifrados E2E.': 'Talk free for 5 minutes on every connection. Audio and video go directly between the two browsers, E2E-encrypted.',
    'Habla 5 minutos gratis en cada conexión, sin límite de duración. El audio y el video van directos entre los dos navegadores, cifrados E2E.': 'Talk free for 5 minutes on every connection, with no time limit. Audio and video go directly between the two browsers, E2E-encrypted.',
    'Cifradas E2E. Después, 20/min.': 'E2E-encrypted. Then 20/min.',
    '5 min gratis': '5 min free',
    'En llamada · cobrando 20/min': 'On call · 20/min',
    'En llamada · ganando 20/min': 'On call · earning 20/min',
    'Comparte el código. La llamada empieza sola y los primeros 5 minutos son gratis.': 'Share the code. The call starts on its own and the first 5 minutes are free.',
    'Pídele el código a quien creó la sala. Tienes 5 minutos gratis.': 'Ask whoever created the room for the code. You get 5 free minutes.',
    'Cifrado E2E: Parla no escucha ni graba. 5 min gratis por conexión; después, 20/min.': 'E2E encrypted: Parla does not listen or record. 5 free minutes per connection; then 20/min.',
    'Invita y ganen 60 monedas': 'Invite friends, both get 60 coins',
    'Comparte tu enlace. Tu amigo empieza con 60 monedas y tú también.': 'Share your link. Your friend starts with 60 coins and so do you.',
    'Tu amigo empieza con 60 monedas y tú también.': 'Your friend starts with 60 coins and so do you.',
    'Invitar': 'Invite',
    'Copiar enlace': 'Copy link',
    'Publicidad': 'Ad',
    'Habla sin cortes': 'Talk without limits',
    'Recarga 300 monedas por $2,85 y sigue la conversación.': 'Top up 300 coins for $2.85 and keep talking.',
    'Ver paquetes': 'See packs',
    'Ocultar anuncio': 'Hide ad',
    '5:00 gratis': '5:00 free',
    '20/min después': '20/min after',
    'Eso es todo por ahora. Vuelve más tarde para descubrir nuevas personas.': 'That is everyone for now. Come back later to discover new people.',
    'Dirección Polygon': 'Polygon address',
    'Conectar dirección': 'Connect address',
    'Aquí recibes las ganancias en USDC.': 'This is where you receive your USDC earnings.',
    'Tu dirección (empieza por 0x)': 'Your address (starts with 0x)',
    'Solo para recibir. No pedimos firma, ni gas, ni clave privada.': 'Receiving only. We never ask for a signature, gas or a private key.',
    'Foto de perfil': 'Profile photo',
    'JPG o PNG. Se guarda en este dispositivo.': 'JPG or PNG. Saved on this device.',
    'Cambiar': 'Change',
    'Cambiar foto de perfil': 'Change profile photo',
    'Quitar foto': 'Remove photo',
    'Llamadas P2P': 'P2P calls',
    'Cifradas E2E. Después, 20/min.': 'E2E-encrypted. Then 20/min.',
    'hora local': 'local time',
    'Escuchar saludo': 'Hear hello',
    'Detener saludo': 'Stop hello',
    'Este navegador no puede reproducir el saludo.': 'This browser cannot play the hello.',
    'Recibes llamadas': 'Receiving calls',
    'Voz': 'Voice',
    'Video': 'Video',
    'Retiro en USDC': 'Withdraw in USDC',
    'Modo oyente · No recibes llamadas': 'Listener mode · Not receiving calls',
    'Activa Cobrar para ganar monedas': 'Turn on Charge to earn coins',
    'Activar': 'Turn on',
    'IA': 'AI',
    'Español': 'Spanish',
    'Portugués': 'Portuguese',
    'Inglés': 'English',
    'Brasil': 'Brazil',
    'España': 'Spain',
    'Japón': 'Japan',
    'Francia': 'France',
    'Alemania': 'Germany',
    'México': 'Mexico',
    'Nigeria': 'Nigeria',
    'Argentina': 'Argentina',
    'Tu historial de voz y video, con lo que ganaste y gastaste.': 'Your voice and video history, with what you earned and spent.',
    'Salientes': 'Outgoing',
    'Entrantes': 'Incoming',
    'Ganado': 'Earned',
    'Gastado': 'Spent',
    'Tiempo': 'Time',
    'en llamada': 'on calls',
    'Todavía no hay llamadas en este filtro.': 'No calls in this filter yet.',
    'Hoy': 'Today',
    'Ayer': 'Yesterday',
    'Esta semana': 'This week',
    'Entrante': 'Incoming',
    'Saliente': 'Outgoing',
    'Gratis': 'Free',
    'monedas': 'coins',
    'min como anfitriona': 'min as a host',
    'llamadas': 'calls',
    'Monedas para llamar, ganancias y retiros en USDC.': 'Coins to call, earnings and USDC withdrawals.',
    'Saldo disponible': 'Available balance',
    'Recargar': 'Top up',
    'Retirar USDC': 'Withdraw USDC',
    'Ganado esta semana': 'Earned this week',
    'Recargar monedas': 'Top up coins',
    '1 moneda ≈ 0,01 USDC': '1 coin ≈ 0.01 USDC',
    'Popular': 'Popular',
    'Tarjeta': 'Card',
    'Ahorra 5%': 'Save 5%',
    'Ahorra 10%': 'Save 10%',
    'Ahorra 15%': 'Save 15%',
    '≈ 5 min de voz': '≈ 5 min of voice',
    'Pagar': 'Pay',
    'Recibes': 'You get',
    'Pago protegido. Las monedas no caducan.': 'Protected payment. Coins never expire.',
    'Movimientos': 'Activity',
    'Ver llamadas': 'View calls',
    'Recarga de': 'Top-up of',
    'Retiro de': 'Withdrawal of',
    'Ganancia como anfitriona': 'Host earnings',
    'Llamada con': 'Call with',
    'Ahora': 'Now',
    'Hace 2 h': '2 h ago',
    'Hace 2 días': '2 days ago',
    'valoración': 'rating',
    'respuesta': 'response',
    'Tus tarifas': 'Your rates',
    'Editar': 'Edit',
    'Llamada de voz': 'Voice call',
    'Cobras por minuto': 'You charge per minute',
    'Videollamada': 'Video call',
    'Cámara + traducción IA': 'Camera + AI translation',
    'Preferencias': 'Preferences',
    'Recibir llamadas': 'Receive calls',
    'Apareces en línea ahora': 'You appear online now',
    'Subtítulos en tus llamadas': 'Captions on your calls',
    'Notificaciones': 'Notifications',
    'Avisos de llamadas y pagos': 'Call and payment alerts',
    'Apariencia': 'Appearance',
    'Claro': 'Light',
    'Oscuro': 'Dark',
    'Sistema': 'System',
    'Wallet USDC': 'USDC wallet',
    'Conectar con MetaMask': 'Connect with MetaMask',
    'Cerrar sesión': 'Sign out',
    'Desconecta tu wallet de este dispositivo': 'Disconnects your wallet from this device',
    'o pega tu dirección': 'or paste your address',
    'Conectada': 'Connected',
    'Parla · v1.0 · Solo mayores de 18': 'Parla · v1.0 · 18+ only',
    'Términos y privacidad': 'Terms & privacy',
    'Coste': 'Cost',
    'Silencio': 'Mute',
    'Altavoz': 'Speaker',
    'Finalizar': 'End',
    'Llamada finalizada': 'Call ended',
    'Con': 'With',
    'Duración': 'Duration',
    'Saldo': 'Balance',
    'Aprovechaste tu primer minuto gratis.': 'You used your free first minute.',
    'Cuenta administrativa · libre': 'Admin account · free',
    'Cuenta administrativa · llamada sin coste.': 'Admin account · this call was free.',
    'Listo': 'Done',
    'Llamar de nuevo': 'Call again',
    'No se descontaron monedas en esta llamada.': 'No coins were deducted on this call.',
    'En línea · Chat gratis': 'Online · Free chat',
    'Traducción IA activa · gratis': 'AI translation on · free',
    'Escribe un mensaje…': 'Type a message…',
    'Escribe un mensaje': 'Type a message',
    'Editar perfil': 'Edit profile',
    'Así te ven las personas antes de llamarte.': 'This is how people see you before calling.',
    'Nombre': 'Name',
    'Ciudad': 'City',
    'Tu saludo': 'Your greeting',
    '/140 caracteres': '/140 characters',
    'Guardar cambios': 'Save changes',
    'Lo que cobras por cada minuto.': 'What you charge per minute.',
    'Tarifa por minuto': 'Rate per minute',
    'Incluye traducción IA': 'Includes AI translation',
    'Tu primer minuto con cada persona es gratis. Después se cobra por segundo.': 'Your first minute with each person is free. After that you pay per second.',
    'Guardar tarifas': 'Save rates',
    'Elige un paquete y paga como prefieras.': 'Pick a pack and pay your way.',
    'Convierte tus monedas y recibe en Polygon.': 'Convert your coins and receive on Polygon.',
    'Disponible': 'Available',
    'Enviar': 'Send',
    'Enviar monedas': 'Send coins',
    'Manda monedas a otra persona con su dirección Polygon.': 'Send coins to someone with their Polygon address.',
    'Dirección Polygon de quien recibe': "Receiver's Polygon address",
    'Monedas a enviar': 'Coins to send',
    'Le llegan': 'They receive',
    'Comisión': 'Fee',
    '0 monedas · sin costo': '0 coins · no fee',
    'Revisa la dirección: el envío no se puede deshacer.': 'Check the address: a send cannot be undone.',
    'Se acredita en la cuenta de esa dirección cuando abra Parla.': 'It lands on that account when they open Parla.',
    'Sin base de datos compartida el envío queda pendiente y se entrega al activarla.': 'With no shared database the send waits here and goes out once it is on.',
    'Entregamos': 'Delivered',
    'Monedas a retirar': 'Coins to withdraw',
    'Otra cantidad, a mano': 'Another amount, by hand',
    'Todo': 'All',
    'Comisión de red': 'Network fee',
    '0 USDC · la cubre Parla': '0 USDC · covered by Parla',
    'Wallet Polygon': 'Polygon wallet',
    'El mínimo es 100 monedas.': 'The minimum is 100 coins.',
    'Retirar': 'Withdraw',
    'Se descontaron': 'We deducted',
    'de tu saldo.': 'from your balance.',
    'Procesando…': 'Processing…',
    'Conversa en 19 idiomas y cobra por minuto en USDC.': 'Chat in 19 languages and get paid by the minute in USDC.',
    'Entra con tu dirección Polygon': 'Enter with your Polygon address',
    'Sin correo ni registro previo. Coloca tu billetera Polygon para cobrar tus ganancias en USDC.': 'No email, no sign-up. Add your Polygon wallet to collect your earnings in USDC.',
    'Tu dirección Polygon (USDC)': 'Your Polygon address (USDC)',
    'Confirmar dirección Polygon': 'Confirm Polygon address',
    'La dirección debe tener 42 caracteres y empezar por 0x.': 'The address must be 42 characters and start with 0x.',
    'Explorar sin conectar': 'Explore without connecting',
    'Solo para mayores de 18 años · 1 billetera por persona. Disponible en 10 países, incluyendo Venezuela.': '18+ only · one wallet per person. Available in 10 countries, including Venezuela.',
  };

  const t = (key) => (state.lang === 'en' ? (I18N_EN[key] || key) : key);

  const textCache = new WeakMap();

  const translateStatic = () => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.closest('.ms, script, style, [data-no-i18n]')) continue;
      let entry = textCache.get(node);
      if (!entry || (node.nodeValue !== entry.src && node.nodeValue !== entry.out)) {
        entry = { src: node.nodeValue, out: node.nodeValue };
        textCache.set(node, entry);
      }
      const key = entry.src.trim();
      entry.out = key && state.lang === 'en' && I18N_EN[key]
        ? entry.src.replace(key, I18N_EN[key])
        : entry.src;
      if (node.nodeValue !== entry.out) node.nodeValue = entry.out;
    }
  };

  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* storage unavailable */ }
  };

  const hostById = (id) => HOSTS.find((h) => h.id === id);

  const TOPIC_LABEL = { todos: 'Todos', idiomas: 'Idiomas', viajes: 'Viajes', programacion: 'Programación', cocina: 'Cocina' };

  /* ========================================================================
     Elements
     ======================================================================== */

  const els = {
    hostToggle: $('#hostToggle'),
    refBanner: $('#referralBanner'),
    manualBody: $('#manualBody'),
    profileEmail: $('#profileEmail'),
    adminRow: $('#adminRow'),
    adminBody: $('#adminBody'),
    walletShort: $('#walletShort'),
    walletStateBadge: $('#walletStateBadge'),
    withdrawStateBadge: $('#withdrawStateBadge'),
    closeSessionRow: $('#closeSessionRow'),
    closeSessionLabel: $('#closeSessionLabel'),
    closeSessionNote: $('#closeSessionNote'),
    walletInput: $('#walletInput'),
    profileAvatar: $('#profileAvatar'),
    photoInput: $('#photoInput'),
    editPhotoPreview: $('#editPhotoPreview'),
    changePhotoBtn: $('#changePhotoBtn'),
    editPhotoBtn: $('#editPhotoBtn'),
    editPhotoClear: $('#editPhotoClear'),
    accessScreen: $('#accessScreen'),
    accessForm: $('#accessForm'),
    accessMetaMask: $('#accessMetaMask'),
    accessOr: $('#accessOr'),
    sheetMetaMask: $('#sheetMetaMask'),
    accessWallet: $('#accessWallet'),
    accessError: $('#accessError'),
    accessSkip: $('#accessSkip'),
    walletError: $('#walletError'),
    withdrawAddr: $('#withdrawAddr'),
    emailInput: $('#emailInput'),
    emailError: $('#emailError'),
    hostStatus: $('#hostStatus'),
    hostStatusTitle: $('#hostStatusTitle'),
    hostStatusSub: $('#hostStatusSub'),
    hostStatusAction: $('#hostStatusAction'),
    feed: $('#hostFeed'),
    filters: $('#topicFilters'),
    callFilters: $('#callFilters'),
    callList: $('#callList'),
    txList: $('#txList'),
    packs: $('#packs'),
    packsSheet: $('#packsSheet'),
    payMethods: $('#payMethods'),
    payMethodsSheet: $('#payMethodsSheet'),
    rechargeBtn: $('#rechargeBtn'),
    rechargeSummary: $('#rechargeSummary'),
    confirmRecharge: $('#confirmRecharge'),
    customCoins: $('#customCoins'),
    customCoinsError: $('#customCoinsError'),
    withdrawAmount: $('#withdrawAmount'),
    withdrawSummary: $('#withdrawSummary'),
    withdrawError: $('#withdrawError'),
    confirmWithdraw: $('#confirmWithdraw'),
    sendAddress: $('#sendAddress'),
    sendAmount: $('#sendAmount'),
    sendError: $('#sendError'),
    sendSummary: $('#sendSummary'),
    sendNoteText: $('#sendNoteText'),
    confirmSend: $('#confirmSend'),
    balanceUsdc: $('#balanceUsdc'),
    weekEarnings: $('#weekEarnings'),
    weekEarningsSub: $('#weekEarningsSub'),
    statEarned: $('#statEarned'),
    statSpent: $('#statSpent'),
    statTime: $('#statTime'),
    profileName: $('#profileName'),
    profileHandle: $('#profileHandle'),
    profileCalls: $('#profileCalls'),
    profileVoiceRate: $('#profileVoiceRate'),
    profileVideoRate: $('#profileVideoRate'),
    voiceRateValue: $('#voiceRateValue'),
    videoRateValue: $('#videoRateValue'),
    toast: $('#toast'),
    themePicker: $('#themePicker'),
    langPicker: $('#langPicker'),
    callScreen: $('#callScreen'),
    callPhoto: $('#callPhoto'),
    callName: $('#callName'),
    callMeta: $('#callMeta'),
    callAiBadge: $('#callAiBadge'),
    callTimer: $('#callTimer'),
    callRateBadge: $('#callRateBadge'),
    callCost: $('#callCost'),
    callFreeNote: $('#callFreeNote'),
    capOriginal: $('#capOriginal'),
    capTranslated: $('#capTranslated'),
    callCaptions: $('#callCaptions'),
    miniCall: $('#miniCall'),
    miniTimer: $('#miniTimer'),
    btnMute: $('#btnMute'),
    btnSpeaker: $('#btnSpeaker'),
    btnVideo: $('#btnVideo'),
    btnEnd: $('#btnEnd'),
    chatMessages: $('#chatMessages'),
    chatQuick: $('#chatQuick'),
    chatAvatar: $('#chatAvatar'),
    chatTitle: $('#chatTitle'),
    chatForm: $('#chatForm'),
    chatInput: $('#chatInput'),
  };

  /* ========================================================================
     Formatting helpers for state
     ======================================================================== */

  const totals = () => {
    let earned = 0;
    let spent = 0;
    let seconds = 0;
    state.history.forEach((h) => {
      seconds += h.seconds;
      if (h.amount >= 0) earned += h.amount;
      else spent += Math.abs(h.amount);
    });
    const incoming = state.history.filter((h) => h.direction === 'in');
    const weekSeconds = incoming.reduce((acc, h) => acc + h.seconds, 0);
    const weekCoins = incoming.reduce((acc, h) => acc + h.amount, 0);
    return { earned, spent, seconds, weekSeconds, weekCoins, incoming: incoming.length };
  };

  /* ========================================================================
     Rendering
     ======================================================================== */

  const renderBalance = () => {
    $$('[data-balance]').forEach((node) => { node.textContent = fmtInt(state.balance); });
    if (els.balanceUsdc) els.balanceUsdc.textContent = `≈ ${fmtDec(state.balance / 100)} USDC`;
    const withdrawBalance = $('.withdraw-balance .mono');
    if (withdrawBalance) withdrawBalance.innerHTML = `<span data-balance>${fmtInt(state.balance)}</span> ${t('monedas')}`;
    updateWithdrawPreview();
  };

  const renderHostMode = () => {
    const on = state.hostMode;
    els.hostToggle.setAttribute('aria-checked', String(on));
    els.hostStatus.dataset.on = String(on);

    if (on) {
      els.hostStatusTitle.textContent = `${t('Recibes llamadas')} · ${t('Voz')} ${state.voiceRate}/min`;
      els.hostStatusSub.textContent = `${t('Video')} ${state.videoRate}/min · ${t('Retiro en USDC')}`;
      els.hostStatusAction.textContent = t('Tarifas');
      els.hostStatusAction.dataset.open = 'rates';
      delete els.hostStatusAction.dataset.action;
    } else {
      els.hostStatusTitle.textContent = t('Modo oyente · No recibes llamadas');
      els.hostStatusSub.textContent = t('Activa Cobrar para ganar monedas');
      els.hostStatusAction.textContent = t('Activar');
      delete els.hostStatusAction.dataset.open;
      els.hostStatusAction.dataset.action = 'enable-host';
    }

    $$('[data-switch="hostMode"]').forEach((sw) => sw.setAttribute('aria-checked', String(on)));
  };

  const renderRates = () => {
    els.voiceRateValue.textContent = state.voiceRate;
    els.videoRateValue.textContent = state.videoRate;
    els.profileVoiceRate.textContent = `${state.voiceRate}/min`;
    els.profileVideoRate.textContent = `${state.videoRate}/min`;
    renderHostMode();
  };

  const hostCard = (host) => `
    <article class="host-card" data-host="${host.id}">
      <header class="host-card__top">
        <div class="host-card__person">
          <div class="avatar-wrap">
            <img class="avatar" src="${host.img}" alt="Foto de ${esc(host.name)}" loading="lazy">
            <span class="avatar__online" aria-label="En línea"></span>
          </div>
          <div class="host-card__id">
            <h2 class="host-card__name">${esc(host.name)}</h2>
            <p class="host-card__meta">${t(host.country)} · ${t(host.language)}${host.ai ? ` · ${t('IA')}` : ''}</p>
          </div>
        </div>
        <div class="host-card__rate">
          <span class="mono host-card__price">${host.rate}/min</span>
          ${host.freeFirst
            ? `<span class="host-card__free">${t('1er min gratis')}</span>`
            : `<span class="host-card__free host-card__free--muted">${t('Video')} ${host.videoRate}/min</span>`}
        </div>
      </header>

      <div class="host-card__signals">
        <span class="host-card__local">
          <span class="host-card__free-now"><span class="dot" aria-hidden="true"></span>${t('Libre ahora')}</span>
          <span class="host-card__time">
            <span class="ms" aria-hidden="true">schedule</span>
            <span class="mono" data-local-time="${host.id}">--:--</span>
            <span class="host-card__tz">${t('hora local')}</span>
          </span>
        </span>
        <button class="voice-btn" type="button" data-voice="${host.id}" aria-label="${t('Escuchar saludo')} · ${esc(host.name)}">
          <span class="ms" aria-hidden="true">play_arrow</span>
          <span data-voice-label>${t('Escuchar saludo')}</span>
        </button>
      </div>

      <p class="host-card__quote">“${esc(host.bio)}”</p>

      <div class="host-card__tags">
        ${host.topics.map((topic) => `<span class="tag">${t(TOPIC_LABEL[topic] || topic)}</span>`).join('')}
      </div>

      <footer class="host-card__actions">
        <button class="btn btn--secondary" type="button" data-chat="${host.id}">
          <span class="ms" aria-hidden="true">chat_bubble</span>
          ${t('Chat gratis')}
        </button>
        <button class="btn btn--primary" type="button" data-call="${host.id}">
          <span class="ms" aria-hidden="true">call</span>
          ${t('Llamar')} · <span class="btn__num">${host.rate}/min</span>
        </button>
      </footer>
    </article>
  `;

  const localTimeFor = (tz) => {
    try {
      return new Intl.DateTimeFormat(state.lang === 'en' ? 'en-US' : 'es-ES', {
        hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz,
      }).format(new Date());
    } catch (err) {
      return '--:--';
    }
  };

  const updateLocalTimes = () => {
    $$('[data-local-time]').forEach((el) => {
      const host = hostById(el.dataset.localTime);
      if (host) el.textContent = localTimeFor(host.tz);
    });
  };

  let speakingId = null;

  const resetVoiceButtons = () => {
    $$('[data-voice]').forEach((btn) => {
      btn.classList.remove('is-playing');
      const icon = btn.querySelector('.ms');
      if (icon) icon.textContent = 'play_arrow';
      const label = btn.querySelector('[data-voice-label]');
      if (label) label.textContent = t('Escuchar saludo');
    });
  };

  const stopVoice = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    speakingId = null;
    resetVoiceButtons();
  };

  const playVoice = (host, btn) => {
    if (!('speechSynthesis' in window)) {
      toast(t('Este navegador no puede reproducir el saludo.'));
      return;
    }
    if (speakingId === host.id) {
      stopVoice();
      return;
    }
    stopVoice();
    const utterance = new SpeechSynthesisUtterance(host.voice);
    utterance.lang = host.speechLang;
    utterance.rate = 0.95;
    utterance.onend = () => {
      if (speakingId === host.id) stopVoice();
    };
    utterance.onerror = () => {
      if (speakingId === host.id) stopVoice();
    };
    speakingId = host.id;
    btn.classList.add('is-playing');
    const icon = btn.querySelector('.ms');
    if (icon) icon.textContent = 'stop';
    const label = btn.querySelector('[data-voice-label]');
    if (label) label.textContent = t('Detener saludo');
    window.speechSynthesis.speak(utterance);
  };

  const adBanner = () => `
    <aside class="ad-banner" aria-label="${t('Publicidad')}">
      <div class="ad-banner__top">
        <span class="ad-banner__label">${t('Publicidad')}</span>
        <button class="ad-banner__close" type="button" data-ad-dismiss aria-label="${t('Ocultar anuncio')}">
          <span class="ms" aria-hidden="true">close</span>
        </button>
      </div>
      <div class="ad-banner__body">
        <span class="ad-banner__mark" aria-hidden="true"><span class="ms ms--fill">payments</span></span>
        <div>
          <h3 class="ad-banner__title">${t('Habla sin cortes')}</h3>
          <p class="ad-banner__text">${t('Recarga 300 monedas por $2,85 y sigue la conversación.')}</p>
        </div>
      </div>
      <button class="btn btn--secondary btn--sm ad-banner__cta" type="button" data-open="recharge">${t('Ver paquetes')}</button>
    </aside>`;

  const renderFeed = () => {
    const list = state.topic === 'todos'
      ? HOSTS
      : HOSTS.filter((h) => h.topics.includes(state.topic));
    const cards = list.map(hostCard);
    if (!state.adsOff && cards.length > 2) cards.splice(2, 0, adBanner());

    els.feed.innerHTML = cards.length
      ? cards.join('')
      : `<p class="feed-empty">${t('No hay personas en línea con este tema ahora mismo. Prueba otro filtro.')}</p>`;

    $$('.chip', els.filters).forEach((chip) => {
      const selected = chip.dataset.topic === state.topic;
      chip.classList.toggle('is-selected', selected);
      chip.setAttribute('aria-pressed', String(selected));
    });

    updateLocalTimes();
  };

  const historyRow = (entry) => {
    const host = hostById(entry.hostId);
    if (!host) return '';
    const isIn = entry.direction === 'in';
    const dirIcon = isIn ? 'south_west' : 'north_east';
    const modeLabel = entry.mode === 'video' ? t('Video') : t('Voz');
    const amount = entry.amount === 0
      ? `<span class="call-row__amount">${t('Gratis')}</span>`
      : `<span class="call-row__amount ${isIn ? 'call-row__amount--in' : ''}">${isIn ? '+' : '−'}${fmtInt(Math.abs(entry.amount))}</span>`;

    return `
      <article class="call-row">
        <img class="avatar" src="${host.img}" alt="" loading="lazy">
        <div class="call-row__body">
          <h3 class="call-row__name">${esc(host.name)}</h3>
          <p class="call-row__meta">
            <span class="ms dir ${isIn ? 'dir--in' : ''}" aria-hidden="true">${dirIcon}</span>
            ${isIn ? t('Entrante') : t('Saliente')} · ${modeLabel} · ${mmss(entry.seconds)}
          </p>
        </div>
        <div class="call-row__right">
          ${amount}
          <span class="call-row__time">${esc(whenLabel(entry.when))}</span>
        </div>
      </article>
    `;
  };

  const renderHistory = () => {
    const list = state.callFilter === 'todas'
      ? state.history
      : state.history.filter((h) => (state.callFilter === 'entrantes' ? h.direction === 'in' : h.direction === 'out'));

    if (!list.length) {
      els.callList.innerHTML = `<p class="feed-empty">${t('Todavía no hay llamadas en este filtro.')}</p>`;
    } else {
      const order = ['Hoy', 'Ayer', 'Esta semana'];
      const groups = [...new Set(list.map((h) => h.group))].sort((a, b) => order.indexOf(a) - order.indexOf(b));
      els.callList.innerHTML = groups.map((group) => `
        <p class="group-label">${t(group)}</p>
        ${list.filter((h) => h.group === group).map(historyRow).join('')}
      `).join('');
    }

    $$('.segmented__btn', els.callFilters).forEach((btn) => {
      const selected = btn.dataset.callFilter === state.callFilter;
      btn.classList.toggle('is-active', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });
  };

  const renderStats = () => {
    const stats = totals();
    els.statEarned.textContent = fmtInt(stats.earned);
    els.statSpent.textContent = fmtInt(stats.spent);
    els.statTime.textContent = humanTime(stats.seconds);
    els.weekEarnings.textContent = fmtInt(stats.weekCoins);
    els.weekEarningsSub.textContent = `${Math.round(stats.weekSeconds / 60)} ${t('min como anfitriona')} · ${stats.incoming} ${t('llamadas')}`;
  };

  const txTitle = (tx) => {
    if (tx.kind === 'recharge') return `${t('Recarga de')} ${fmtInt(Math.abs(tx.amount))} ${t('monedas')}`;
    if (tx.kind === 'withdraw') return `${t('Retiro de')} ${fmtDec(Math.abs(tx.amount) / 100)} USDC`;
    if (tx.kind === 'earning') return t('Ganancia como anfitriona');
    if (tx.kind === 'call') return tx.hostName ? `${t('Llamada con')} ${tx.hostName}` : tx.title;
    return tx.title || '';
  };

  const MONTHS_EN = { ene: 'Jan', feb: 'Feb', mar: 'Mar', abr: 'Apr', may: 'May', jun: 'Jun', jul: 'Jul', ago: 'Aug', sep: 'Sep', oct: 'Oct', nov: 'Nov', dic: 'Dec' };

  const whenLabel = (when) => {
    let out = when.replace(/^Hoy/, t('Hoy')).replace(/^Ayer/, t('Ayer')).replace(/^Ahora$/, t('Ahora'));
    if (state.lang === 'en') {
      out = out.replace(/\b(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\b/g, (m) => MONTHS_EN[m]);
      out = out.replace(/^(\d{1,2}) ([A-Z][a-z]{2})( · .*)$/, '$2 $1$3');
    }
    return out;
  };

  const txRow = (tx) => {
    const meta = {
      recharge: { icon: 'add', cls: 'tx-row__icon--in' },
      earning: { icon: 'trending_up', cls: 'tx-row__icon--in' },
      call: { icon: 'call', cls: 'tx-row__icon--out' },
      withdraw: { icon: 'north_east', cls: 'tx-row__icon--out' },
      transfer: { icon: 'send', cls: tx.amount > 0 ? 'tx-row__icon--in' : 'tx-row__icon--out' },
    }[tx.kind] || { icon: 'payments', cls: '' };

    return `
      <div class="tx-row">
        <span class="tx-row__icon ${meta.cls}"><span class="ms" aria-hidden="true">${meta.icon}</span></span>
        <div class="tx-row__body">
          <span class="tx-row__title">${esc(txTitle(tx))}</span>
          <span class="tx-row__date">${esc(whenLabel(tx.when))}</span>
        </div>
        <span class="tx-row__amount ${tx.amount > 0 ? 'tx-row__amount--in' : ''}">${tx.amount > 0 ? '+' : '−'}${fmtInt(Math.abs(tx.amount))}</span>
      </div>
    `;
  };

  const renderTx = () => {
    els.txList.innerHTML = state.tx.slice(0, 6).map(txRow).join('');
  };

  const renderPacks = () => {
    const html = PACKS.map((pack) => {
      const selected = !customCoins && pack.coins === state.selectedPack;
      return `
        <button class="pack ${selected ? 'is-selected' : ''}" type="button" data-pack="${pack.coins}" aria-pressed="${selected}">
          ${pack.badge ? `<span class="badge badge--accent pack__badge">${t(pack.badge)}</span>` : ''}
          <span class="pack__coins">${fmtInt(pack.coins)}</span>
          <span class="pack__unit">${t('monedas')}</span>
          <span class="pack__price">$${fmtDec(pack.price)}</span>
          <span class="pack__unit">${t(pack.note)}</span>
        </button>
      `;
    }).join('');

    if (els.packs) els.packs.innerHTML = html;
    if (els.packsSheet) els.packsSheet.innerHTML = html;

    const pack = PACKS.find((p) => p.coins === state.selectedPack) || PACKS[1];
    const coins = customCoins || pack.coins;
    const price = customCoins ? priceFor(customCoins) : pack.price;
    els.rechargeBtn.textContent = `${t('Recargar')} · $${fmtDec(price)}`;
    els.rechargeSummary.textContent = `${fmtInt(coins)} ${t('monedas')}`;
    els.confirmRecharge.textContent = `${t('Pagar')} $${fmtDec(price)}`;
    els.confirmRecharge.disabled = Boolean(customError);
  };

  const renderPayMethods = () => {
    $$('.pay-method').forEach((btn) => {
      const selected = btn.dataset.pay === state.payMethod;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });
  };

  const DEFAULT_PHOTO = 'assets/img/elena.jpg';

  const renderProfile = () => {
    const photo = state.photo || DEFAULT_PHOTO;
    if (els.profileAvatar && els.profileAvatar.getAttribute('src') !== photo) els.profileAvatar.src = photo;
    if (els.editPhotoPreview && els.editPhotoPreview.getAttribute('src') !== photo) els.editPhotoPreview.src = photo;
    if (els.editPhotoClear) els.editPhotoClear.hidden = !state.photo;
    els.profileName.textContent = state.profile.name;
    els.profileHandle.textContent = `${state.profile.handle} · ${state.profile.city}`;
    els.profileCalls.textContent = fmtInt(state.profile.calls);
    if (els.profileEmail) els.profileEmail.textContent = state.email || t('Sin correo');
    if (els.adminRow) els.adminRow.hidden = !isAdmin();
  };

  const renderPrefs = () => {
    $$('[data-switch="translation"]').forEach((sw) => sw.setAttribute('aria-checked', String(state.translation)));
    $$('[data-switch="notifications"]').forEach((sw) => sw.setAttribute('aria-checked', String(state.notifications)));
    renderHostMode();
  };

  const renderTheme = () => {
    $$('[data-theme-value]', els.themePicker).forEach((btn) => {
      const selected = btn.dataset.themeValue === state.theme;
      btn.classList.toggle('is-active', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });
  };

  const renderLang = () => {
    $$('[data-lang-value]', els.langPicker).forEach((btn) => {
      const selected = btn.dataset.langValue === state.lang;
      btn.classList.toggle('is-active', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });
  };

  const renderBanners = () => {
    if (els.refBanner) els.refBanner.hidden = Boolean(state.refBannerClosed);
  };

  const manualCopy = () => {
    const en = state.lang === 'en';
    const voice = Number(state.voiceRate) || 20;
    const video = Number(state.videoRate) || 35;
    const usdc = (coins) => `${fmtDec(coins / 100)} USDC`;

    const facts = [
      { value: en ? '5 min' : '5 min', label: en ? 'free per call' : 'gratis por conexión' },
      { value: `${voice}/min`, label: en ? 'voice' : 'voz' },
      { value: `${video}/min`, label: en ? 'video' : 'video' },
      { value: '100 = 1', label: en ? 'coins = USDC' : 'monedas = USDC' },
    ];

    const sections = [
      {
        icon: 'bolt',
        title: en ? 'Getting started' : 'Cómo empezar',
        steps: en
          ? [
            'Complete your profile: name, city and the languages you speak. Connect your Polygon address to get paid, or tap Connect with MetaMask if you have the wallet installed; Parla remembers it on this device.',
            'Turn on the Earnings switch in the header so you show up online and receive calls.',
            'Set your voice and video rates in Profile → Your rates.',
            'Share your invite link: you and your friend both get 60 coins.',
          ]
          : [
            'Completa tu perfil: nombre, ciudad y los idiomas que hablas. Conecta tu dirección Polygon para cobrar o toca Conectar con MetaMask si tienes la billetera instalada; Parla la recuerda en este dispositivo.',
            'Activa el interruptor Cobrar en la cabecera para aparecer en línea y recibir llamadas.',
            'Ajusta tus tarifas de voz y video en Perfil → Tus tarifas.',
            'Comparte tu enlace de invitación: tú y tu amigo reciben 60 monedas.',
          ],
      },
      {
        icon: 'call',
        title: en ? 'How to connect a P2P room' : 'Cómo conectar una sala P2P',
        steps: en
          ? [
            'In Explore, find the P2P calls card. Whoever waits taps Create room; the other person taps Join.',
            'Tap Create room and wait. A 6-character code appears with the Copy and Share buttons.',
            'The other person types that code under Join and taps Enter room.',
            'The call starts on its own when they come in. Allow camera and microphone if the browser asks.',
            'Inside the call you have Mute, Video and End. The bar on top shows the free minutes or what is being charged.',
            'When someone hangs up the other person goes back to the room and sees "The other person hung up". You can open a new room right away.',
          ]
          : [
            'En Explorar, busca la tarjeta Llamadas P2P. Quien espera toca Crear sala; la otra persona toca Unirme.',
            'Toca Crear sala y esperar. Aparece un código de 6 caracteres con los botones Copiar y Compartir.',
            'La otra persona escribe ese código en Unirme y toca Entrar a la sala.',
            'La llamada empieza sola cuando la otra persona entra. Acepta cámara y micrófono si el navegador lo pide.',
            'Dentro de la llamada tienes Silencio, Video y Finalizar. La barra de arriba muestra los minutos gratis o lo que se está cobrando.',
            'Si alguien cuelga, la otra persona vuelve a la sala y ve "La otra persona colgó". Puedes abrir otra sala al momento.',
          ],
        note: en
          ? 'Each code connects two people only. Audio and video travel directly between both browsers, end to end encrypted, and Parla never records them. You need an internet connection and camera and microphone permission.'
          : 'Cada código conecta solo a dos personas. El audio y el video van directos entre los dos navegadores, cifrados de extremo a extremo, y Parla no los graba. Necesitas conexión a internet y permiso de cámara y micrófono.',
      },
      {
        icon: 'payments',
        title: en ? 'How you earn coins' : 'Cómo ganas monedas',
        rows: [
          [en ? 'Voice call' : 'Llamada de voz', `${voice}/min`],
          [en ? 'Video call' : 'Videollamada', `${video}/min`],
          [en ? 'P2P call' : 'Llamada P2P', '20/min'],
        ],
        body: en
          ? `At ${voice}/min, half an hour of voice pays ${fmtInt(voice * 30)} coins (${usdc(voice * 30)}). One hour of video pays ${fmtInt(video * 60)} coins (${usdc(video * 60)}).`
          : `Con ${voice}/min, media hora de voz son ${fmtInt(voice * 30)} monedas (${usdc(voice * 30)}). Una hora de video son ${fmtInt(video * 60)} monedas (${usdc(video * 60)}).`,
        note: en
          ? 'On P2P calls the first stretch of every connection is free (5 minutes; 30 on holidays), and with hosts the first minute is free. Nothing is charged or earned during it; after that, billing runs by the second.'
          : 'En las llamadas P2P el primer tramo de cada conexión es gratis (5 minutos; 30 en festivos) y con los anfitriones el primer minuto es gratis. Ahí no se cobra ni se gana; después se cobra por segundo.',
      },
      {
        icon: 'currency_exchange',
        title: en ? 'Coins and withdrawals' : 'Monedas y retiros',
        rows: en
          ? [
            ['1 coin', '0.01 USDC'],
            ['100 coins', '1.00 USDC'],
            ['Minimum withdrawal', '100 coins'],
            ['Fee', '0 · covered by Parla'],
          ]
          : [
            ['1 moneda', '0,01 USDC'],
            ['100 monedas', '1,00 USDC'],
            ['Retiro mínimo', '100 monedas'],
            ['Comisión', '0 · la cubre Parla'],
          ],
        note: en
          ? 'Your balance updates every second while you talk. Withdrawals land in your Polygon wallet; timing depends on the network.'
          : 'El saldo se actualiza cada segundo mientras hablas. El retiro llega a tu wallet en Polygon; el tiempo depende de la red.',
      },
      {
        icon: 'translate',
        title: en ? 'AI translation' : 'Traducción IA',
        body: en
          ? 'With translation on you see live subtitles in your language while the other person speaks. Toggle it in Profile → AI translation.'
          : 'Con la traducción activa ves subtítulos en vivo en tu idioma mientras la otra persona habla. Se enciende o apaga en Perfil → Traducción IA.',
      },
      {
        icon: 'schedule',
        title: en ? 'Free minutes and promos' : 'Minutos gratis y promociones',
        body: en
          ? 'Every P2P connection starts with 5 free minutes; on holidays it is 30 (February 14, November 1 and 2, December 24 and 25, December 31, January 1 and Thanksgiving). With hosts in the app, the first minute is free.'
          : 'Cada conexión P2P arranca con 5 minutos gratis; en festivos son 30 (14 de febrero, 1 y 2 de noviembre, 24 y 25 de diciembre, 31 de diciembre, 1 de enero y el Día de Acción de Gracias). Con los anfitriones de la app, el primer minuto es gratis.',
      },
      {
        icon: 'shield',
        title: en ? 'Privacy and safety' : 'Privacidad y seguridad',
        body: en
          ? 'P2P calls are never recorded and the media does not go through Parla servers. Adults only (18+). Payments are processed with protection, and if a call drops you only pay for the time you talked.'
          : 'Las llamadas P2P no se graban y el audio y el video no pasan por servidores de Parla. Solo mayores de 18. Los pagos se procesan con protección y, si una llamada se corta, solo pagas el tiempo que hablaste.',
      },
    ];

    const faq = en
      ? [
        ['When do I start earning?', 'As soon as the free stretch of the connection ends. From that second on, every minute is added to your balance.'],
        ['Is there a time limit?', 'No. You can talk as long as you want; billing is per minute with no cap.'],
        ['How do I withdraw?', 'Wallet → Withdraw USDC. The minimum is 100 coins and Parla covers the fee.'],
        ['Can I change my rates?', 'Yes, in Profile → Your rates with the + and − buttons. The change applies to your next calls.'],
        ['Where do I see what I earned?', 'In Calls (Earned) and in Wallet (Earned this week plus every movement).'],
        ['How do I sign out?', 'Profile → Sign out and tap twice to confirm. Your wallet is removed from this device and the access screen comes back; your coins stay in this browser.'],
        ['My camera does not show up in the room', 'Check the camera and microphone permission for the site in your browser and enter again. If only video fails, the call keeps going with audio.'],
      ]
      : [
        ['¿Cuándo empiezo a cobrar?', 'Cuando termina el tramo gratis de la conexión. Desde ese segundo, cada minuto se suma a tu saldo.'],
        ['¿Hay límite de duración?', 'No. Puedes hablar todo lo que quieras; el cobro es por minuto y sin tope.'],
        ['¿Cómo retiro mis monedas?', 'Monedero → Retirar USDC. El mínimo es 100 monedas y la comisión la cubre Parla.'],
        ['¿Puedo cambiar mis tarifas?', 'Sí, en Perfil → Tus tarifas con los botones + y −. El cambio aplica a las siguientes llamadas.'],
        ['¿Dónde veo lo que gané?', 'En Llamadas (Ganado) y en Monedero (Ganado esta semana y cada movimiento).'],
        ['¿Cómo cierro sesión?', 'Perfil → Cerrar sesión y toca dos veces para confirmar. Tu wallet se borra de este dispositivo y vuelve la pantalla de acceso; las monedas siguen en este navegador.'],
        ['No me aparece mi cámara en la sala', 'Revisa el permiso de cámara y micrófono del sitio en tu navegador y vuelve a entrar. Si solo falla el video, la llamada sigue con audio.'],
      ];

    return {
      intro: en
        ? 'Parla is a live conversation app: practice languages, give quick mentoring and earn coins for every minute you talk as a host. Coins convert to USDC.'
        : 'Parla es una app de conversaciones en vivo: practicas idiomas, das mentorías cortas y ganas monedas por cada minuto que hablas como anfitrión. Las monedas se convierten en USDC.',
      facts,
      sections,
      faq,
      faqTitle: en ? 'Frequently asked' : 'Preguntas frecuentes',
      foot: en
        ? 'You can reopen this manual any time from Profile → Help.'
        : 'Puedes volver a abrir este manual cuando quieras desde Perfil → Ayuda.',
    };
  };

  const renderManual = () => {
    if (!els.manualBody) return;
    const copy = manualCopy();
    const facts = copy.facts
      .map((f) => `<div class="manual-fact"><span class="mono manual-fact__value">${f.value}</span><span class="label-sm muted">${f.label}</span></div>`)
      .join('');
    const sections = copy.sections
      .map((s) => `
        <section class="manual-card">
          <header class="manual-card__head">
            <span class="manual-card__icon" aria-hidden="true"><span class="ms">${s.icon}</span></span>
            <h2 class="title-md">${s.title}</h2>
          </header>
          ${s.body ? `<p class="body-md muted">${s.body}</p>` : ''}
          ${s.steps ? `<ol class="manual-steps">${s.steps.map((step, i) => `<li><span class="manual-steps__num mono">${i + 1}</span><span class="body-md">${step}</span></li>`).join('')}</ol>` : ''}
          ${s.rows ? `<div class="manual-rows">${s.rows.map(([k, v]) => `<div class="manual-row"><span class="body-md">${k}</span><span class="mono">${v}</span></div>`).join('')}</div>` : ''}
          ${s.note ? `<p class="manual-note"><span class="ms" aria-hidden="true">info</span><span class="label-sm">${s.note}</span></p>` : ''}
        </section>`)
      .join('');
    const faq = copy.faq
      .map(([q, a]) => `<details><summary>${q}</summary><p class="body-md muted">${a}</p></details>`)
      .join('');
    els.manualBody.innerHTML = `
      <div class="manual-hero">
        <p class="body-md">${copy.intro}</p>
        <div class="manual-facts">${facts}</div>
      </div>
      ${sections}
      <section class="manual-card">
        <header class="manual-card__head">
          <span class="manual-card__icon" aria-hidden="true"><span class="ms">question_answer</span></span>
          <h2 class="title-md">${copy.faqTitle}</h2>
        </header>
        <div class="manual-faq">${faq}</div>
      </section>
      <p class="manual-foot label-sm muted">${copy.foot}</p>`;
  };

  const shortAddr = (addr) => (addr.length > 12 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr);

  const renderWallet = () => {
    const en = state.lang === 'en';
    if (els.walletShort) els.walletShort.textContent = state.wallet ? shortAddr(state.wallet) : (en ? 'Connect address' : 'Conectar dirección');
    if (els.withdrawAddr) els.withdrawAddr.textContent = state.wallet ? shortAddr(state.wallet) : (en ? 'No address' : 'Sin dirección');
    [els.walletStateBadge, els.withdrawStateBadge].forEach((badge) => { if (badge) badge.hidden = !state.wallet; });
    if (els.closeSessionRow) els.closeSessionRow.hidden = !state.wallet;
  };

  const ADMIN_EMAIL = 'eliecerdepablos@gmail.com';
  const ADMIN_WALLET = '0xb8ae095350e8b141204b4bd61894be08efed54fc';

  const isAdmin = () => String(state.email || '').trim().toLowerCase() === ADMIN_EMAIL
    || String(state.wallet || '').trim().toLowerCase() === ADMIN_WALLET;

  const renderAdmin = () => {
    const byEmail = String(state.email || '').trim().toLowerCase() === ADMIN_EMAIL;
    if (!els.adminBody) return;
    const en = state.lang === 'en';
    if (!isAdmin()) {
      els.adminBody.innerHTML = `
        <div class="manual-card">
          <div class="manual-card__head">
            <span class="manual-card__icon"><span class="ms ms--fill" aria-hidden="true">lock</span></span>
            <h2 class="title-md">${en ? 'Restricted access' : 'Acceso restringido'}</h2>
          </div>
          <p class="body-md muted">${en
            ? `This panel belongs to the administration account. Connect its Polygon address in Profile → USDC wallet, or enter <strong>${ADMIN_EMAIL}</strong> as the account email.`
            : `Este panel es de la cuenta administrativa. Conecta su dirección Polygon en Perfil → Wallet USDC, o escribe <strong>${ADMIN_EMAIL}</strong> como correo de la cuenta.`}</p>
          <button class="btn btn--primary btn--block" type="button" data-open="access">${en ? 'Enter with Polygon address' : 'Entrar con dirección Polygon'}</button>
          <button class="btn btn--secondary btn--block" type="button" data-go="perfil">${en ? 'Go to profile' : 'Ir al perfil'}</button>
        </div>`;
      return;
    }

    const sum = (kind) => state.tx.filter((t) => t.kind === kind).reduce((acc, t) => acc + t.amount, 0);
    const recharged = sum('recharge');
    const withdrawn = -sum('withdraw');
    const hostPaid = sum('earning');
    const callVolume = -sum('call');
    const usdc = (coins) => `${fmtDec(coins / 100)} USDC`;
    const margin = recharged - withdrawn - hostPaid;
    const fee = commissionPct();
    const commission = Math.round(Number(state.platformFee) || 0);
    const fees = [0, 5, 10, 20];

    const movements = state.tx.slice(0, 6).map((t) => `
      <div class="manual-row">
        <span class="label-md">${esc(txTitle(t))}</span>
        <span class="mono tabular-nums ${t.amount < 0 ? '' : 'success'}">${t.amount > 0 ? '+' : ''}${fmtInt(t.amount)}</span>
      </div>`).join('');

    els.adminBody.innerHTML = `
      <div class="manual-hero">
        <p class="body-md muted">${en ? 'Administration session' : 'Sesión de administración'}: <strong>${byEmail ? ADMIN_EMAIL : state.wallet}</strong>.</p>
        <p class="label-sm success">${en ? 'Admin account: all calls are free, voice and video, P2P included.' : 'Cuenta administrativa: todas las llamadas son libres, voz y video, incluidas las P2P.'}</p>
        <div class="manual-facts">
          <div class="manual-fact"><span class="manual-fact__value mono tabular-nums">${usdc(callVolume)}</span><span class="label-sm muted">${en ? 'call volume' : 'volumen de llamadas'}</span></div>
          <div class="manual-fact"><span class="manual-fact__value mono tabular-nums">${usdc(hostPaid)}</span><span class="label-sm muted">${en ? 'paid to hosts' : 'pagado a anfitriones'}</span></div>
          <div class="manual-fact"><span class="manual-fact__value mono tabular-nums">${usdc(recharged)}</span><span class="label-sm muted">${en ? 'recharged' : 'recargado'}</span></div>
          <div class="manual-fact"><span class="manual-fact__value mono tabular-nums">${usdc(withdrawn)}</span><span class="label-sm muted">${en ? 'withdrawn' : 'retirado'}</span></div>
        </div>
      </div>

      <div class="manual-card">
        <div class="manual-card__head">
          <span class="manual-card__icon"><span class="ms ms--fill" aria-hidden="true">person</span></span>
          <h2 class="title-md">${en ? 'People who connected' : 'Usuarios conectados'}</h2>
        </div>
        <div class="manual-facts manual-facts--three">
          <div class="manual-fact"><span class="manual-fact__value mono tabular-nums" id="visitorsToday">—</span><span class="label-sm muted">${en ? 'today' : 'hoy'}</span></div>
          <div class="manual-fact"><span class="manual-fact__value mono tabular-nums" id="visitorsWeek">—</span><span class="label-sm muted">${en ? '7 days' : '7 días'}</span></div>
          <div class="manual-fact"><span class="manual-fact__value mono tabular-nums" id="visitorsTotal">—</span><span class="label-sm muted">${en ? 'total' : 'total'}</span></div>
        </div>
        <div class="manual-rows" id="adminVisitorsList"></div>
        <p class="manual-note"><span class="ms" aria-hidden="true">info</span><span id="adminVisitorsNote"></span></p>
        <div id="adminVisitorsSetup" hidden>
          <label class="field-label" for="visitsUrl">${en ? 'Supabase URL' : 'URL de Supabase'}</label>
          <div class="field"><input class="field__input" id="visitsUrl" type="url" placeholder="https://tuproyecto.supabase.co" autocomplete="off" spellcheck="false"></div>
          <label class="field-label" for="visitsKey">${en ? 'Anon or publishable key' : 'Clave anon o publishable'}</label>
          <div class="field"><input class="field__input" id="visitsKey" type="text" placeholder="eyJhbGciOi… o sb_publishable_…" autocomplete="off" spellcheck="false"></div>
          <p class="manual-note"><span class="ms" aria-hidden="true">info</span><span>${en
            ? 'Where to find them: open your project in Supabase and use the Connect button, or Settings → API Keys. The URL looks like https://tuproyecto.supabase.co; the key starts with eyJ (anon) or sb_publishable_. Paste the dashboard link too, it gets converted.'
            : 'Dónde están: abre tu proyecto en Supabase y usa el botón Connect, o Settings → API Keys. La URL se ve así https://tuproyecto.supabase.co; la clave empieza por eyJ (anon) o sb_publishable_. También puedes pegar el enlace del panel y se convierte.'}</span></p>
          <button class="btn btn--secondary btn--block" type="button" id="visitsSave">${en ? 'Save database' : 'Guardar base de datos'}</button>
          <p class="manual-note"><span class="ms" aria-hidden="true">info</span><span>${en
            ? 'Saving here applies to this browser only. So everyone shares the same tables, put the URL and key in assets/js/config.js.'
            : 'Guardar aquí vale solo para este navegador. Para que todas las personas compartan las mismas tablas, pon la URL y la clave en assets/js/config.js.'}</span></p>
        </div>
        <div id="adminVisitsLink" hidden>
          <label class="field-label" for="visitsLink">${en ? 'Setup link' : 'Enlace de configuración'}</label>
          <div class="field"><input class="field__input" id="visitsLink" type="text" readonly></div>
          <button class="btn btn--secondary btn--block" type="button" id="visitsLinkCopy">${en ? 'Copy setup link' : 'Copiar enlace de configuración'}</button>
          <p class="manual-note"><span class="ms" aria-hidden="true">info</span><span>${en
            ? 'Open this link on another device, or in the MetaMask browser, and that device connects to the same database. It carries only the public key.'
            : 'Abre este enlace en otro dispositivo, o en el navegador de MetaMask, y ese dispositivo se conecta a la misma base. Solo lleva la clave pública.'}</span></p>
        </div>
        <a class="btn btn--ghost btn--block" href="validar.html" target="_blank" rel="noopener">${en ? 'Open the validation page' : 'Abrir la ventana de validación'}</a>
        <button class="btn btn--secondary btn--block" type="button" id="adminVisitorsRefresh">${en ? 'Refresh' : 'Actualizar'}</button>
      </div>

      <div class="manual-card">
        <div class="manual-card__head">
          <span class="manual-card__icon"><span class="ms ms--fill" aria-hidden="true">payments</span></span>
          <h2 class="title-md">${en ? 'Platform result' : 'Resultado de la plataforma'}</h2>
        </div>
        <div class="manual-rows">
          <div class="manual-row"><span class="label-md muted">${en ? 'Coins recharged' : 'Monedas recargadas'}</span><span class="mono tabular-nums">${fmtInt(recharged)}</span></div>
          <div class="manual-row"><span class="label-md muted">${en ? 'Coins withdrawn' : 'Monedas retiradas'}</span><span class="mono tabular-nums">${fmtInt(withdrawn)}</span></div>
          <div class="manual-row"><span class="label-md muted">${en ? 'Coins paid to hosts' : 'Monedas pagadas a anfitriones'}</span><span class="mono tabular-nums">${fmtInt(hostPaid)}</span></div>
          <div class="manual-row"><span class="label-lg">${en ? 'Margin' : 'Margen'}</span><span class="mono tabular-nums">${usdc(margin)}</span></div>
        </div>
        <p class="manual-note"><span class="ms" aria-hidden="true">info</span><span>${en
          ? 'Every paid minute is split: the host gets the rate minus commission, and the platform keeps that commission. What is paid to hosts already has the commission taken out.'
          : 'Cada minuto pagado se reparte: el anfitrión recibe la tarifa menos la comisión, y la plataforma se queda esa comisión. Lo pagado a anfitriones ya viene con el descuento hecho.'}</span></p>
      </div>

      <div class="manual-card">
        <div class="manual-card__head">
          <span class="manual-card__icon"><span class="ms ms--fill" aria-hidden="true">currency_exchange</span></span>
          <h2 class="title-md">${en ? 'Commission' : 'Comisión'}</h2>
        </div>
        <div class="quick-amounts">
          ${fees.map((f) => `<button type="button" class="chip ${f === fee ? 'is-selected' : ''}" data-fee="${f}" aria-pressed="${f === fee}">${f}%</button>`).join('')}
        </div>
        <div class="manual-rows">
          <div class="manual-row"><span class="label-md muted">${en ? 'Commission on calls' : 'Comisión sobre llamadas'}</span><span class="mono tabular-nums">${fmtInt(fee)}%</span></div>
          <div class="manual-row"><span class="label-md muted">${en ? 'Commission collected' : 'Comisión cobrada'}</span><span class="mono tabular-nums">${fmtInt(commission)}</span></div>
          <div class="manual-row"><span class="label-lg">${en ? 'In USDC' : 'En USDC'}</span><span class="mono tabular-nums">${usdc(commission)}</span></div>
          <div class="manual-row"><span class="label-md muted">${en ? 'Host gets, per 20/min' : 'Anfitrión por 20/min'}</span><span class="mono tabular-nums">${fmtInt(20 - commissionOf(20))}</span></div>
          <div class="manual-row"><span class="label-md muted">${en ? 'Platform gets, per 20/min' : 'Plataforma por 20/min'}</span><span class="mono tabular-nums">${fmtInt(commissionOf(20))}</span></div>
        </div>
        <p class="manual-note"><span class="ms" aria-hidden="true">info</span><span>${en
          ? 'The rate applies from the next paid minute. Commission collected counts what was taken on this device.'
          : 'La comisión se aplica desde el próximo minuto pagado. Comisión cobrada cuenta lo descontado en este dispositivo.'}</span></p>
      </div>

      <div class="manual-card">
        <div class="manual-card__head">
          <span class="manual-card__icon"><span class="ms ms--fill" aria-hidden="true">schedule</span></span>
          <h2 class="title-md">${en ? 'Recent movements' : 'Movimientos recientes'}</h2>
        </div>
        <div class="manual-rows">${movements}</div>
      </div>

      <div class="manual-card">
        <div class="manual-card__head">
          <span class="manual-card__icon"><span class="ms ms--fill" aria-hidden="true">account_balance_wallet</span></span>
          <h2 class="title-md">${en ? 'Payout account' : 'Cuenta de cobro'}</h2>
        </div>
        ${state.wallet ? `<button class="wallet-card__address wallet-card__address--wrap" type="button" data-copy-wallet aria-label="${en ? 'Copy payout address' : 'Copiar dirección de cobro'}">
          <span class="mono label-sm" style="white-space:normal;word-break:break-all">${state.wallet}</span>
          <span class="ms" aria-hidden="true">content_copy</span>
        </button>` : `<button class="btn btn--secondary btn--block" type="button" data-open="wallet">${en ? 'Connect Polygon address' : 'Conectar dirección Polygon'}</button>`}
        <p class="manual-note"><span class="ms" aria-hidden="true">info</span><span>${en
          ? 'Receiving USDC needs no permission: anyone can send to this address, with or without this app. Sending on its own is not automatic; a transfer must be signed by a wallet that holds the USDC and pays the gas. Never put a private key in a web page.'
          : 'Recibir USDC no pide permiso: cualquiera puede enviar a esta dirección, con o sin esta app. Pero el envío no ocurre solo: lo tiene que firmar una wallet que tenga el USDC y pague el gas. Nunca pongas una clave privada en una página web.'}</span></p>
      </div>

      <p class="manual-note"><span class="ms" aria-hidden="true">shield</span><span>${en
        ? 'No server, no real lock: the panel opens with the admin email or address, and anyone who types them sees it. No real money is at stake, but the data here stays visible. It closes with a real login (Supabase Auth and per-row permissions).'
        : 'Sin servidor no hay candado real: el panel se abre con el correo o la dirección de administración, y cualquiera que los escriba lo ve. No hay dinero real en juego, pero los datos del panel quedan a la vista. Se cierra con un login de verdad (Supabase Auth y permisos por fila).'}</span></p>
    `;
    renderVisitors();
  };

  const visitorsWhen = (iso) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString(state.lang === 'en' ? 'en' : 'es', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
    });
  };

  const renderVisitors = async () => {
    const list = els.adminBody && els.adminBody.querySelector('#adminVisitorsList');
    if (!list) return;
    const en = state.lang === 'en';
    const V = window.ParlaVisits;
    if (!V) {
      list.innerHTML = `<div class="manual-row"><span class="label-md muted">${en ? 'Not available.' : 'No disponible.'}</span></div>`;
      return;
    }
    const remote = await V.fetchRemote();
    const rows = (remote || V.local()).slice(0, 40);
    const now = Date.now();
    const since = (ms) => rows.filter((row) => now - new Date(row.at).getTime() <= ms).length;
    const put = (id, value) => {
      const el = els.adminBody.querySelector(id);
      if (el) el.textContent = value;
    };
    put('#visitorsToday', fmtInt(since(86400000)));
    put('#visitorsWeek', fmtInt(since(7 * 86400000)));
    put('#visitorsTotal', fmtInt(rows.length));
    list.innerHTML = rows.length
      ? rows.map((row) => `<div class="manual-row">
          <span class="label-md">${esc(row.device || (en ? 'Unknown device' : 'Dispositivo desconocido'))}${row.wallet ? ` · <span class="mono">${esc(shortAddr(row.wallet))}</span>` : ''}</span>
          <span class="label-sm muted tabular-nums">${esc(visitorsWhen(row.at))}</span>
        </div>`).join('')
      : `<div class="manual-row"><span class="label-md muted">${en ? 'No visits recorded yet.' : 'Todavía no hay visitas registradas.'}</span></div>`;
    const setup = els.adminBody.querySelector('#adminVisitorsSetup');
    if (setup) setup.hidden = V.enabled();
    const linkBlock = els.adminBody.querySelector('#adminVisitsLink');
    const linkField = els.adminBody.querySelector('#visitsLink');
    if (linkBlock) linkBlock.hidden = !V.enabled();
    if (linkField && V.enabled()) linkField.value = dbSetupLink();
    const note = els.adminBody.querySelector('#adminVisitorsNote');
    if (note) {
      note.textContent = remote
        ? (en
          ? 'Shared database: every device that opens Parla is listed here. Stores language, device, time zone and wallet, never an IP or a name.'
          : 'Base de datos compartida: aquí aparece cada dispositivo que abre Parla. Guarda idioma, dispositivo, zona horaria y wallet, nunca IP ni nombre.')
        : (en
          ? 'Only this device: with no shared database the panel cannot see other people. Paste a Supabase URL and anon key to collect them all.'
          : 'Solo este dispositivo: sin una base de datos compartida el panel no ve a otras personas. Pega la URL y la clave anon de Supabase para reunirlas todas.');
    }
  };

  const renderAll = () => {
    renderBalance();
    renderBanners();
    renderHostMode();
    renderRates();
    renderFeed();
    renderHistory();
    renderStats();
    renderTx();
    renderPacks();
    renderPayMethods();
    renderProfile();
    renderPrefs();
    renderTheme();
    renderLang();
    renderManual();
    renderWallet();
    renderAdmin();
  };

  /* ========================================================================
     Toast
     ======================================================================== */

  let toastTimer = null;
  const toast = (message, messageEn) => {
    els.toast.textContent = state.lang === 'en' ? (messageEn || I18N_EN[message] || message) : message;
    els.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 2600);
  };

  /* ========================================================================
     Navigation
     ======================================================================== */

  const VIEWS = ['explorar', 'llamadas', 'monedero', 'perfil', 'manual', 'admin'];

  const setView = (view, { updateHash = true } = {}) => {
    if (!VIEWS.includes(view)) view = 'explorar';
    $$('.view').forEach((section) => section.classList.toggle('is-active', section.dataset.view === view));
    const navView = view === 'manual' || view === 'admin' ? 'perfil' : view;
    $$('.nav-item').forEach((btn) => {
      const active = btn.dataset.nav === navView;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    if (view === 'admin') renderAdmin();
    if (updateHash && window.location.hash !== `#${view}`) {
      history.replaceState(null, '', `#${view}`);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  /* ========================================================================
     Sheets
     ======================================================================== */

  const sheetIds = {
    rates: 'sheetRates',
    recharge: 'sheetRecharge',
    withdraw: 'sheetWithdraw',
    send: 'sheetSend',
    chat: 'sheetChat',
    summary: 'sheetSummary',
    profile: 'sheetProfile',
    email: 'sheetEmail',
    wallet: 'sheetWallet',
  };

  let lastFocused = null;

  const anySheetOpen = () => $$('.sheet-root').some((root) => !root.hidden);

  const lockScroll = () => {
    document.body.classList.toggle('is-locked', anySheetOpen() || call.active);
  };

  const openSheet = (name) => {
    const id = sheetIds[name];
    const root = id && document.getElementById(id);
    if (!root) return;
    $$('.sheet-root').forEach((sheet) => { sheet.hidden = true; });
    lastFocused = document.activeElement;
    root.hidden = false;
    if (name === 'recharge') resetCustomAmount();
    lockScroll();
    const focusable = root.querySelector('button, [href], input, textarea');
    if (focusable) setTimeout(() => focusable.focus({ preventScroll: true }), 60);
  };

  const ADDR_RE = /^0x[a-fA-F0-9]{40}$/;

  const commissionPct = () => Math.min(50, Math.max(0, Number(state.adminFee) || 0));
  const commissionOf = (coins) => Math.round((coins * commissionPct()) / 100);

  const recordVisit = () => {
    if (!window.ParlaVisits) return;
    window.ParlaVisits.record({
      lang: state.lang,
      wallet: state.wallet,
      view: window.location.hash.replace('#', '') || 'explorar',
    });
  };

  const connectWallet = (value) => {
    state.wallet = value;
    state.entered = true;
    save();
    renderAll();
    recordVisit();
    claimTransfers();
    return isAdmin();
  };

  const walletProvider = () => (typeof window.ethereum !== 'undefined' ? window.ethereum : null);

  const connectMetaMask = async (source) => {
    const provider = walletProvider();
    if (!provider) return;
    const trigger = source === 'access' ? els.accessMetaMask : els.sheetMetaMask;
    if (trigger) trigger.disabled = true;
    try {
      const accounts = await provider.request({ method: 'eth_requestAccounts' });
      const address = String((Array.isArray(accounts) && accounts[0]) || '');
      if (!ADDR_RE.test(address)) throw new Error('unusable-address');
      const admin = connectWallet(address);
      closeAccess();
      closeAllSheets();
      toast(
        admin ? 'Cuenta administrativa verificada' : 'MetaMask conectada · tu sesión queda guardada',
        admin ? 'Admin account verified' : 'MetaMask connected · your session is saved',
      );
      if (source === 'access') setView(admin ? 'admin' : 'explorar');
    } catch (err) {
      const rejected = err && (err.code === 4001 || err.code === 'ACTION_REJECTED');
      toast(
        rejected
          ? 'Cancelaste la conexión en MetaMask.'
          : 'No pudimos leer tu cuenta de MetaMask. Pega la dirección a mano.',
        rejected
          ? 'You cancelled the connection in MetaMask.'
          : 'We could not read your MetaMask account. Paste the address instead.',
      );
    } finally {
      if (trigger) trigger.disabled = false;
    }
  };

  const openAccess = () => {
    els.accessWallet.value = state.wallet || '';
    els.accessError.hidden = true;
    els.accessScreen.hidden = false;
    document.body.classList.add('access-open');
  };

  const closeAccess = () => {
    els.accessScreen.hidden = true;
    document.body.classList.remove('access-open');
  };

  const closeSheet = (root) => {
    if (!root) return;
    root.hidden = true;
    lockScroll();
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus({ preventScroll: true });
    }
  };

  const closeAllSheets = () => {
    $$('.sheet-root').forEach((root) => { root.hidden = true; });
    lockScroll();
  };

  /* ========================================================================
     Call
     ======================================================================== */

  const call = {
    active: false,
    minimized: false,
    host: null,
    startedAt: 0,
    elapsed: 0,
    billedSeconds: 0,
    cost: 0,
    rate: 0,
    freeSeconds: 0,
    mode: 'voice',
    tickId: null,
    captionId: null,
    captionIndex: 0,
    muted: false,
    speaker: false,
    video: false,
  };

  const setCaption = (index) => {
    if (!call.host) return;
    const list = call.host.captions || [];
    if (!list.length) return;
    const caption = list[index % list.length];
    els.capOriginal.textContent = caption.orig;
    const showTranslation = Boolean(caption.tr) && state.translation;
    els.capTranslated.textContent = caption.tr || '';
    els.callCaptions.querySelector('.call__cap-tr').hidden = !showTranslation;
  };

  const updateCallClock = () => {
    if (!call.active) return;
    const now = Date.now();
    call.elapsed = Math.max(0, (now - call.startedAt) / 1000);

    const billable = Math.max(0, call.elapsed - call.freeSeconds);
    if (!isAdmin() && billable > call.billedSeconds) {
      const delta = billable - call.billedSeconds;
      call.cost += (delta / 60) * call.rate;
      call.billedSeconds = billable;
    }

    els.callTimer.textContent = mmss(call.elapsed);
    els.miniTimer.textContent = mmss(call.elapsed);
    els.callCost.textContent = fmtOne(call.cost);

    const freeLeft = call.host.freeFirst ? Math.max(0, call.freeSeconds - call.elapsed) : 0;
    if (isAdmin()) {
      els.callFreeNote.hidden = false;
      els.callFreeNote.textContent = t('Cuenta administrativa · libre');
    } else if (freeLeft > 0.5) {
      els.callFreeNote.hidden = false;
      els.callFreeNote.textContent = `${t('Gratis')} · ${mmss(freeLeft)}`;
    } else {
      els.callFreeNote.hidden = true;
    }
  };

  const startCall = (hostId) => {
    stopVoice();
    const host = hostById(hostId);
    if (!host) return;

    if (state.balance <= 0) {
      toast('Necesitas monedas para llamar', 'You need coins to call');
      openSheet('recharge');
      return;
    }

    closeAllSheets();
    Object.assign(call, {
      active: true,
      minimized: false,
      host,
      startedAt: Date.now(),
      elapsed: 0,
      billedSeconds: 0,
      cost: 0,
      rate: host.rate,
      freeSeconds: host.freeFirst ? 60 : 0,
      mode: 'voice',
      muted: false,
      speaker: false,
      video: false,
      captionIndex: 0,
    });

    els.callPhoto.src = host.img;
    els.callPhoto.alt = '';
    $('#callAvatar').src = host.img;
    $('#callAvatar').alt = `Foto de ${host.name}`;
    $('#miniPhoto').src = host.img;
    $('#miniName').textContent = host.name;
    els.callName.textContent = host.name;
    els.callMeta.textContent = `${t(host.country)} · ${t(host.language)}${host.ai ? ` → ${t('Español')}` : ''}`;
    els.callAiBadge.hidden = !host.ai;
    els.callRateBadge.textContent = `${host.rate}/min`;
    els.callCost.textContent = '0,0';
    if (isAdmin()) {
      els.callFreeNote.hidden = false;
      els.callFreeNote.textContent = t('Cuenta administrativa · libre');
    } else {
      els.callFreeNote.hidden = !host.freeFirst;
      if (host.freeFirst) els.callFreeNote.textContent = `${t('Gratis')} · 01:00`;
    }

    els.btnMute.setAttribute('aria-pressed', 'false');
    els.btnMute.querySelector('.ms').textContent = 'mic';
    els.btnSpeaker.setAttribute('aria-pressed', 'false');
    els.btnSpeaker.querySelector('.ms').textContent = 'volume_up';
    els.btnVideo.setAttribute('aria-pressed', 'false');
    els.btnVideo.querySelector('.ms').textContent = 'videocam_off';

    setCaption(0);
    call.captionIndex = 1;

    els.callScreen.hidden = false;
    els.miniCall.hidden = true;
    lockScroll();

    clearInterval(call.tickId);
    clearInterval(call.captionId);
    call.tickId = setInterval(updateCallClock, 500);
    call.captionId = setInterval(() => {
      if (!call.active) return;
      setCaption(call.captionIndex);
      call.captionIndex += 1;
    }, 6500);
    updateCallClock();
  };

  const endCall = () => {
    if (!call.active) return;
    clearInterval(call.tickId);
    clearInterval(call.captionId);
    call.tickId = null;
    call.captionId = null;

    const host = call.host;
    const elapsed = Math.max(0, Math.round(call.elapsed));
    const cost = Math.min(Math.round(call.cost), state.balance);

    state.balance -= cost;
    state.profile.calls += 1;

    const entry = {
      id: uid(),
      hostId: host.id,
      direction: 'out',
      mode: call.video ? 'video' : 'voice',
      seconds: elapsed,
      amount: -cost,
      group: 'Hoy',
      when: 'Ahora',
    };
    state.history.unshift(entry);

    if (cost > 0) {
      state.tx.unshift({
        id: uid(),
        kind: 'call',
        title: `Llamada con ${host.name}`,
        hostName: host.name,
        when: 'Ahora',
        amount: -cost,
      });
      state.platformFee += commissionOf(cost);
    }

    save();

    call.active = false;
    call.minimized = false;
    els.callScreen.hidden = true;
    els.miniCall.hidden = true;
    lockScroll();

    call.summary = { host, elapsed, cost };
    renderSummary();

    renderAll();
    openSheet('summary');
  };

  const renderSummary = () => {
    const data = call.summary;
    if (!data) return;
    const { host, elapsed, cost } = data;
    $('#summarySub').textContent = `${t('Con')} ${host.name}`;
    $('#summaryDuration').textContent = mmss(elapsed);
    $('#summaryCost').textContent = `${fmtInt(cost)} ${t('monedas')}`;
    $('#summaryBalance').textContent = fmtInt(state.balance);

    let note = `${t('Se descontaron')} ${fmtInt(cost)} ${t('monedas')} ${t('de tu saldo.')}`;
    if (isAdmin()) note = t('Cuenta administrativa · llamada sin coste.');
    else if (cost === 0 && host.freeFirst) note = t('Aprovechaste tu primer minuto gratis.');
    else if (cost === 0) note = t('No se descontaron monedas en esta llamada.');
    $('#summaryNote').textContent = note;
  };

  const minimizeCall = () => {
    if (!call.active) return;
    call.minimized = true;
    els.callScreen.hidden = true;
    els.miniCall.hidden = false;
    lockScroll();
  };

  const restoreCall = () => {
    if (!call.active) return;
    call.minimized = false;
    els.miniCall.hidden = true;
    els.callScreen.hidden = false;
    lockScroll();
  };

  const toggleCallControl = (kind) => {
    if (!call.active) return;
    if (kind === 'mute') {
      call.muted = !call.muted;
      els.btnMute.setAttribute('aria-pressed', String(call.muted));
      els.btnMute.querySelector('.ms').textContent = call.muted ? 'mic_off' : 'mic';
      toast(call.muted ? 'Micrófono silenciado' : 'Micrófono activo', call.muted ? 'Microphone muted' : 'Microphone on');
    }
    if (kind === 'speaker') {
      call.speaker = !call.speaker;
      els.btnSpeaker.setAttribute('aria-pressed', String(call.speaker));
      els.btnSpeaker.querySelector('.ms').textContent = call.speaker ? 'volume_off' : 'volume_up';
      toast(call.speaker ? 'Altavoz desactivado' : 'Altavoz activo', call.speaker ? 'Speaker off' : 'Speaker on');
    }
    if (kind === 'video') {
      call.video = !call.video;
      call.mode = call.video ? 'video' : 'voice';
      call.rate = call.video ? call.host.videoRate : call.host.rate;
      els.btnVideo.setAttribute('aria-pressed', String(call.video));
      els.btnVideo.querySelector('.ms').textContent = call.video ? 'videocam' : 'videocam_off';
      els.callRateBadge.textContent = `${call.rate}/min`;
      toast(
        call.video ? `Video activado · ${call.rate}/min` : `Video desactivado · ${call.rate}/min`,
        call.video ? `Video on · ${call.rate}/min` : `Video off · ${call.rate}/min`,
      );
    }
  };

  /* ========================================================================
     Chat
     ======================================================================== */

  const chatState = {
    host: null,
    messages: [],
    replyIndex: 0,
  };

  const bubble = (message) => {
    const isHost = message.from === 'host';
    const showTr = isHost && message.tr && state.translation;
    return `
      <div class="bubble ${isHost ? 'bubble--host' : 'bubble--me'}">
        <span>${esc(message.text)}</span>
        ${showTr ? `<span class="bubble__tr"><span class="ms" aria-hidden="true">translate</span>${esc(message.tr)}</span>` : ''}
      </div>
    `;
  };

  const renderChat = () => {
    els.chatMessages.innerHTML = chatState.messages.map(bubble).join('');
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  };

  const openChat = (hostId) => {
    stopVoice();
    const host = hostById(hostId);
    if (!host) return;
    chatState.host = host;
    chatState.replyIndex = 0;
    chatState.messages = [{ from: 'host', text: host.chat.greeting.orig, tr: host.chat.greeting.tr }];

    els.chatAvatar.src = host.img;
    els.chatAvatar.alt = `Foto de ${host.name}`;
    els.chatTitle.textContent = host.name;
    els.chatQuick.innerHTML = host.chat.quick.map((q) => `<button class="chip chip--sm" type="button" data-quick="${esc(q)}">${esc(q)}</button>`).join('');
    els.chatInput.value = '';
    renderChat();
    openSheet('chat');
  };

  const sendChat = (text) => {
    const value = String(text || '').trim();
    if (!value || !chatState.host) return;
    chatState.messages.push({ from: 'me', text: value });
    renderChat();

    const host = chatState.host;
    els.chatMessages.insertAdjacentHTML('beforeend', '<div class="bubble bubble--host bubble--typing" id="chatTyping"><span></span><span></span><span></span></div>');
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;

    setTimeout(() => {
      const typing = $('#chatTyping');
      if (typing) typing.remove();
      const reply = host.chat.replies[chatState.replyIndex % host.chat.replies.length];
      chatState.replyIndex += 1;
      chatState.messages.push({ from: 'host', text: reply.orig, tr: reply.tr });
      renderChat();
    }, 900);
  };

  /* ========================================================================
     Recharge / withdraw
     ======================================================================== */

  const updateWithdrawPreview = () => {
    if (!els.withdrawAmount) return;
    const value = Number(els.withdrawAmount.value || 0);
    const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
    els.withdrawSummary.textContent = `${fmtDec(safe / 100)} USDC`;
    els.confirmWithdraw.textContent = `${t('Retirar')} · ${fmtDec(safe / 100)} USDC`;
    els.confirmWithdraw.disabled = safe < 100 || safe > state.balance;
  };

  const validateWithdraw = (showError = true) => {
    const value = Number(els.withdrawAmount.value || 0);
    let message = '';
    if (state.lang === 'en') {
      if (!value || value < 100) message = 'The minimum withdrawal is 100 coins.';
      else if (value > state.balance) message = `You only have ${fmtInt(state.balance)} coins available.`;
    } else if (!value || value < 100) message = 'El mínimo para retirar es 100 monedas.';
    else if (value > state.balance) message = `Solo tienes ${fmtInt(state.balance)} monedas disponibles.`;
    els.withdrawError.textContent = message;
    els.withdrawError.hidden = !message || !showError;
    return !message;
  };

  const openWithdraw = () => {
    if (!state.wallet) {
      els.walletInput.value = '';
      els.walletError.hidden = true;
      openSheet('wallet');
      toast('Conecta tu dirección Polygon para retirar', 'Connect your Polygon address to withdraw');
      return;
    }
    els.withdrawAmount.value = Math.min(100, state.balance) || 100;
    els.withdrawError.hidden = true;
    updateWithdrawPreview();
    openSheet('withdraw');
  };

  const resetCustomAmount = () => {
    customCoins = 0;
    customError = '';
    if (els.customCoins) els.customCoins.value = '';
    if (els.customCoinsError) {
      els.customCoinsError.textContent = '';
      els.customCoinsError.hidden = true;
    }
    renderPacks();
  };

  const updateCustomAmount = () => {
    const raw = els.customCoins.value.trim();
    const value = Math.floor(Number(raw));
    if (!raw) {
      customCoins = 0;
      customError = '';
    } else if (!Number.isFinite(value) || value <= 0) {
      customCoins = 0;
      customError = state.lang === 'en' ? 'Type how many coins you want.' : 'Escribe cuántas monedas quieres.';
    } else if (value < CUSTOM_MIN) {
      customCoins = value;
      customError = state.lang === 'en' ? `The minimum is ${CUSTOM_MIN} coins.` : `El mínimo son ${CUSTOM_MIN} monedas.`;
    } else if (value > CUSTOM_MAX) {
      customCoins = value;
      customError = state.lang === 'en' ? `The maximum is ${fmtInt(CUSTOM_MAX)} coins.` : `El máximo son ${fmtInt(CUSTOM_MAX)} monedas.`;
    } else {
      customCoins = value;
      customError = '';
    }
    els.customCoinsError.textContent = customError;
    els.customCoinsError.hidden = !customError;
    renderPacks();
  };

  const confirmRecharge = () => {
    const pack = PACKS.find((p) => p.coins === state.selectedPack) || PACKS[1];
    const coins = customCoins || pack.coins;
    if (els.confirmRecharge.disabled || customError || coins < CUSTOM_MIN) return;
    els.confirmRecharge.disabled = true;
    const previous = els.confirmRecharge.textContent;
    els.confirmRecharge.textContent = t('Procesando…');

    setTimeout(() => {
      state.balance += coins;
      state.tx.unshift({
        id: uid(),
        kind: 'recharge',
        title: `${t('Recarga de')} ${fmtInt(coins)} ${t('monedas')}`,
        when: 'Ahora',
        amount: coins,
      });
      save();
      renderBalance();
      renderTx();
      els.confirmRecharge.disabled = false;
      els.confirmRecharge.textContent = previous;
      closeAllSheets();
      toast(`Recarga lista · +${fmtInt(coins)} monedas`, `Top-up complete · +${fmtInt(coins)} coins`);
    }, 850);
  };

  const confirmWithdraw = () => {
    if (!validateWithdraw(true)) return;
    const value = Math.round(Number(els.withdrawAmount.value));
    const usdc = fmtDec(value / 100);

    state.balance -= value;
    state.tx.unshift({
      id: uid(),
      kind: 'withdraw',
      title: `Retiro de ${usdc} USDC`,
      when: 'Ahora',
      amount: -value,
    });
    save();
    renderBalance();
    renderTx();
    els.withdrawAmount.value = 100;
    updateWithdrawPreview();
    closeAllSheets();
    toast(`Retiro enviado · ${usdc} USDC a tu wallet`, `Withdrawal sent · ${usdc} USDC to your wallet`);
  };

  const sendShared = () => Boolean(window.ParlaTransfers && window.ParlaTransfers.enabled());

  const sendProblem = () => {
    const en = state.lang === 'en';
    const address = (els.sendAddress.value || '').trim();
    const value = Math.round(Number(els.sendAmount.value || 0));
    if (!address) return en ? 'Type the Polygon address of the person receiving.' : 'Escribe la dirección Polygon de quien recibe.';
    if (!ADDR_RE.test(address)) return en ? 'That does not look like a Polygon address.' : 'Esa no parece una dirección Polygon.';
    if (state.wallet && address.toLowerCase() === state.wallet.toLowerCase()) {
      return en ? 'That is your own address.' : 'Esa es tu propia dirección.';
    }
    if (!value || value < 1) return en ? 'Send at least 1 coin.' : 'Envía al menos 1 moneda.';
    if (value > state.balance) return en ? `You only have ${fmtInt(state.balance)} coins.` : `Solo tienes ${fmtInt(state.balance)} monedas.`;
    return '';
  };

  const updateSendPreview = () => {
    const value = Math.max(0, Math.round(Number(els.sendAmount.value || 0)) || 0);
    els.sendSummary.textContent = `${fmtInt(value)} ${t('monedas')}`;
    els.confirmSend.textContent = `${t('Enviar')} · ${fmtInt(value)} ${t('monedas')}`;
    els.confirmSend.disabled = Boolean(sendProblem());
  };

  const validateSend = (showError = true) => {
    const problem = sendProblem();
    els.sendError.textContent = problem;
    els.sendError.hidden = !problem || !showError;
    return !problem;
  };

  const sendNoteCopy = () => (sendShared()
    ? t('Se acredita en la cuenta de esa dirección cuando abra Parla.')
    : t('Sin base de datos compartida el envío queda pendiente y se entrega al activarla.'));

  const openSend = () => {
    if (!state.wallet) {
      els.walletInput.value = '';
      els.walletError.hidden = true;
      openSheet('wallet');
      toast('Conecta tu dirección Polygon para enviar', 'Connect your Polygon address to send');
      return;
    }
    els.sendAddress.value = '';
    els.sendAmount.value = Math.min(20, state.balance) || 1;
    els.sendError.hidden = true;
    els.sendNoteText.textContent = sendNoteCopy();
    updateSendPreview();
    openSheet('send');
  };

  const confirmSend = () => {
    if (!validateSend(true)) return;
    const address = els.sendAddress.value.trim();
    const value = Math.round(Number(els.sendAmount.value));

    state.balance -= value;
    state.tx.unshift({
      id: uid(),
      kind: 'transfer',
      title: `Monedas enviadas a ${shortAddr(address)}`,
      when: 'Ahora',
      amount: -value,
    });
    save();
    renderBalance();
    renderTx();
    const done = (delivered) => {
      closeAllSheets();
      if (delivered) {
        toast(`Enviadas · ${fmtInt(value)} monedas a ${shortAddr(address)}`, `Sent · ${fmtInt(value)} coins to ${shortAddr(address)}`);
        return;
      }
      toast(
        `Guardadas · ${fmtInt(value)} monedas para ${shortAddr(address)} · salen al activar la base compartida`,
        `Saved · ${fmtInt(value)} coins for ${shortAddr(address)} · they go out once the shared database is on`,
      );
    };
    if (window.ParlaTransfers) {
      window.ParlaTransfers.send({ from: state.wallet, to: address, coins: value })
        .then(done)
        .catch(() => done(false));
    } else {
      done(false);
    }
  };

  const flushPendingSends = async () => {
    if (!window.ParlaTransfers || !window.ParlaTransfers.flush) return;
    const delivered = await window.ParlaTransfers.flush();
    if (delivered > 0) {
      toast(`Entregamos ${fmtInt(delivered)} envíos pendientes`, `Delivered ${fmtInt(delivered)} pending sends`);
    }
  };

  const claimTransfers = async () => {
    if (!sendShared() || !state.wallet) return;
    await flushPendingSends();
    const rows = await window.ParlaTransfers.incoming(state.wallet);
    if (!rows || !rows.length) return;
    const claimed = new Set(Array.isArray(state.claimed) ? state.claimed : []);
    let total = 0;
    rows.forEach((row) => {
      if (!row.id || claimed.has(row.id)) return;
      claimed.add(row.id);
      total += row.coins;
      state.tx.unshift({
        id: uid(),
        kind: 'transfer',
        title: `Monedas recibidas de ${shortAddr(row.from)}`,
        when: 'Ahora',
        amount: row.coins,
      });
    });
    if (!total) return;
    state.claimed = Array.from(claimed).slice(-200);
    state.balance += total;
    save();
    renderBalance();
    renderTx();
    toast(`Recibiste ${fmtInt(total)} monedas`, `You received ${fmtInt(total)} coins`);
  };

  /* ========================================================================
     Theme
     ======================================================================== */

  const media = window.matchMedia('(prefers-color-scheme: dark)');

  const applyTheme = () => {
    const resolved = state.theme === 'system' ? (media.matches ? 'dark' : 'light') : state.theme;
    document.documentElement.dataset.theme = resolved;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#11131B' : '#FAF8FF');
    renderTheme();
  };

  media.addEventListener('change', () => {
    if (state.theme === 'system') applyTheme();
  });

  const applyLang = () => {
    document.documentElement.lang = state.lang;
    document.title = state.lang === 'en' ? 'Parla — Explore hosts' : 'Parla — Explorar anfitriones';
    buildFormatters();
    renderAll();
    renderSummary();
    els.chatInput.placeholder = t('Escribe un mensaje…');
    translateStatic();
    if (window.ParlaPromos) window.ParlaPromos.applyCopy(state.lang);
  };

  /* ========================================================================
     Events
     ======================================================================== */

  const setHostMode = (on) => {
    state.hostMode = on;
    save();
    renderHostMode();
    toast(
      on ? 'Modo anfitrión activo · recibes llamadas' : 'Modo oyente · no recibes llamadas',
      on ? 'Host mode on · you are receiving calls' : 'Listener mode · you are not receiving calls',
    );
  };

  els.hostToggle.addEventListener('click', () => setHostMode(!state.hostMode));

  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-go],[data-nav],[data-open],[data-close-sheet],[data-toast],[data-topic],[data-call-filter],[data-call],[data-chat],[data-pack],[data-pay],[data-step],[data-amount],[data-theme-value],[data-lang-value],[data-switch],[data-action],[data-quick],[data-voice],[data-ad-dismiss],[data-dismiss-banner]');
    if (!target) return;

    if (target.hasAttribute('data-ad-dismiss')) {
      state.adsOff = true;
      save();
      renderFeed();
      return;
    }

    if (target.dataset.dismissBanner) {
      state.refBannerClosed = true;
      save();
      renderBanners();
      return;
    }

    if (target.dataset.action === 'enable-host') { setHostMode(true); return; }
    if (target.dataset.voice) {
      const host = hostById(target.dataset.voice);
      if (host) playVoice(host, target);
      return;
    }
    if (target.dataset.toast) { toast(target.dataset.toast, 'Terms & privacy available at parla.app'); return; }

    if (target.dataset.go) { setView(target.dataset.go); return; }
    if (target.dataset.nav) { setView(target.dataset.nav); return; }

    if (target.dataset.open) {
      const name = target.dataset.open;
      if (name === 'withdraw') openWithdraw();
      else if (name === 'send') openSend();
      else if (name === 'access') openAccess();
      else if (name === 'recharge') openSheet('recharge');
      else if (name === 'wallet') {
        els.walletInput.value = state.wallet || '';
        els.walletError.hidden = true;
        openSheet('wallet');
      } else if (name === 'email') {
        els.emailInput.value = state.email || '';
        els.emailError.hidden = true;
        openSheet('email');
      } else if (name === 'profile') {
        renderProfile();
        $('#editName').value = state.profile.name;
        $('#editCity').value = state.profile.city;
        $('#editBio').value = state.profile.bio;
        $('#bioCount').textContent = state.profile.bio.length;
        openSheet('profile');
      } else openSheet(name);
      return;
    }

    if (target.hasAttribute('data-close-sheet')) {
      closeSheet(target.closest('.sheet-root'));
      return;
    }

    if (target.dataset.topic) {
      state.topic = target.dataset.topic;
      save();
      renderFeed();
      return;
    }

    if (target.dataset.callFilter) {
      state.callFilter = target.dataset.callFilter;
      save();
      renderHistory();
      return;
    }

    if (target.dataset.call) { startCall(target.dataset.call); return; }
    if (target.dataset.chat) { openChat(target.dataset.chat); return; }

    if (target.dataset.pack) {
      state.selectedPack = Number(target.dataset.pack);
      save();
      resetCustomAmount();
      return;
    }

    if (target.dataset.pay) {
      state.payMethod = target.dataset.pay;
      save();
      renderPayMethods();
      return;
    }

    if (target.dataset.step) {
      const key = target.dataset.step === 'voice' ? 'voiceRate' : 'videoRate';
      const next = Math.min(100, Math.max(5, state[key] + Number(target.dataset.delta)));
      state[key] = next;
      save();
      renderRates();
      return;
    }

    if (target.dataset.sendAmount) {
      const value = target.dataset.sendAmount === 'max'
        ? state.balance
        : Number(target.dataset.sendAmount);
      els.sendAmount.value = value;
      updateSendPreview();
      validateSend(true);
      return;
    }

    if (target.dataset.amount) {
      const value = target.dataset.amount === 'max'
        ? state.balance
        : Number(target.dataset.amount);
      els.withdrawAmount.value = value;
      updateWithdrawPreview();
      validateWithdraw(true);
      return;
    }

    if (target.dataset.themeValue) {
      state.theme = target.dataset.themeValue;
      save();
    

  applyTheme();
      return;
    }

    if (target.dataset.langValue) {
      state.lang = target.dataset.langValue;
      save();
      applyLang();
      return;
    }

    if (target.dataset.switch) {
      const key = target.dataset.switch;
      state[key] = !state[key];
      save();
      renderPrefs();
      toast(
        state[key] ? 'Preferencia activada' : 'Preferencia desactivada',
        state[key] ? 'Preference on' : 'Preference off',
      );
      return;
    }

    if (target.dataset.quick) {
      sendChat(target.dataset.quick);
    }
  });

  // Nav buttons use data-nav, handled above. Bottom nav clicks also re-render? not needed.

  els.withdrawAmount.addEventListener('input', () => {
    updateWithdrawPreview();
    validateWithdraw(Number(els.withdrawAmount.value) > state.balance);
  });

  els.sendAmount.addEventListener('input', () => {
    updateSendPreview();
    validateSend(Number(els.sendAmount.value) > state.balance);
  });
  els.sendAddress.addEventListener('input', () => {
    updateSendPreview();
    validateSend(els.sendAddress.value.trim().length > 0);
  });
  els.confirmSend.addEventListener('click', confirmSend);

  els.confirmWithdraw.addEventListener('click', confirmWithdraw);
  els.confirmRecharge.addEventListener('click', confirmRecharge);
  els.customCoins.addEventListener('input', updateCustomAmount);

  const resizeImage = (file, width, height) => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.max(width / img.width, height / img.height);
      const drawWidth = img.width * scale;
      const drawHeight = img.height * scale;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(
        img,
        (width - drawWidth) / 2,
        (height - drawHeight) / 2,
        drawWidth,
        drawHeight,
      );
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('read failed'));
    };
    img.src = url;
  });

  const resizePhoto = (file) => resizeImage(file, 320, 320);

  els.photoInput.addEventListener('change', () => {
    const file = els.photoInput.files && els.photoInput.files[0];
    els.photoInput.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Ese archivo no es una imagen', 'That file is not an image');
      return;
    }
    resizePhoto(file)
      .then((dataUrl) => {
        state.photo = dataUrl;
        save();
        renderProfile();
        toast('Foto actualizada', 'Photo updated');
      })
      .catch(() => toast('No se pudo leer la imagen', 'Could not read the image'));
  });

  els.changePhotoBtn.addEventListener('click', () => els.photoInput.click());
  els.editPhotoBtn.addEventListener('click', () => els.photoInput.click());
  els.editPhotoClear.addEventListener('click', () => {
    state.photo = '';
    save();
    renderProfile();
    toast('Foto eliminada', 'Photo removed');
  });

  $('#saveProfile').addEventListener('click', () => {
    const name = $('#editName').value.trim() || 'Elena Vargas';
    const city = $('#editCity').value.trim() || 'Ciudad de México';
    state.profile.name = name;
    state.profile.city = city;
    state.profile.bio = $('#editBio').value.trim();
    save();
    renderProfile();
    closeAllSheets();
    toast('Perfil actualizado', 'Profile updated');
  });

  els.adminBody.addEventListener('click', (event) => {
    if (event.target.closest('[data-copy-wallet]')) {
      navigator.clipboard.writeText(state.wallet)
        .then(() => toast('Dirección copiada', 'Address copied'))
        .catch(() => toast(shortAddr(state.wallet)));
      return;
    }
    if (event.target.closest('#adminVisitorsRefresh')) {
      recordVisit();
      renderVisitors();
      return;
    }
    if (event.target.closest('#visitsLinkCopy')) {
      const link = dbSetupLink();
      if (!link) return;
      copyText(link).then((ok) => toast(ok ? 'Enlace copiado' : link, ok ? 'Link copied' : link));
      return;
    }
    if (event.target.closest('#visitsSave')) {
      const url = els.adminBody.querySelector('#visitsUrl');
      const key = els.adminBody.querySelector('#visitsKey');
      if (!url || !key || !window.ParlaVisits) return;
      const ok = window.ParlaVisits.setConfig(url.value, key.value);
      if (!ok) {
        toast(
          'Revisa la URL y la clave: no pueden ser las de ejemplo ni quedar vacías.',
          'Check the URL and key: they cannot be the example ones or empty.',
        );
        return;
      }
      recordVisit();
      checkDb().then((result) => { if (result && result.ok) renderVisitors(); });
      renderAdmin();
      return;
    }
    const btn = event.target.closest('[data-fee]');
    if (!btn) return;
    state.adminFee = Number(btn.dataset.fee) || 0;
    save();
    renderAdmin();
  });

  $('#saveWallet').addEventListener('click', () => {
    const value = els.walletInput.value.trim();
    if (!ADDR_RE.test(value)) {
      els.walletError.hidden = false;
      els.walletInput.focus();
      return;
    }
    const admin = connectWallet(value);
    closeAllSheets();
    toast(admin ? 'Cuenta administrativa verificada' : 'Dirección conectada', admin ? 'Admin account verified' : 'Address connected');
  });

  els.accessForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = els.accessWallet.value.trim();
    if (!ADDR_RE.test(value)) {
      els.accessError.hidden = false;
      els.accessWallet.focus();
      return;
    }
    const admin = connectWallet(value);
    closeAccess();
    setView(admin ? 'admin' : 'explorar');
    toast(admin ? 'Cuenta administrativa verificada' : 'Dirección conectada', admin ? 'Admin account verified' : 'Address connected');
  });

  els.accessWallet.addEventListener('input', () => {
    els.accessError.hidden = true;
  });

  [['accessMetaMask', 'access'], ['sheetMetaMask', 'sheet']].forEach(([key, source]) => {
    if (els[key]) els[key].addEventListener('click', () => connectMetaMask(source));
  });

  let signOutArmedUntil = 0;
  let signOutTimer = null;
  let signOutCopy = null;

  const resetSignOut = () => {
    signOutArmedUntil = 0;
    clearTimeout(signOutTimer);
    if (!signOutCopy) return;
    els.closeSessionLabel.textContent = signOutCopy.label;
    els.closeSessionNote.textContent = signOutCopy.note;
    signOutCopy = null;
  };

  els.closeSessionRow.addEventListener('click', () => {
    const en = state.lang === 'en';
    if (Date.now() > signOutArmedUntil) {
      signOutCopy = { label: els.closeSessionLabel.textContent, note: els.closeSessionNote.textContent };
      signOutArmedUntil = Date.now() + 5000;
      els.closeSessionLabel.textContent = en ? 'Tap again to sign out' : 'Toca de nuevo para cerrar sesión';
      els.closeSessionNote.textContent = en ? 'Your wallet is removed from this device' : 'Tu wallet se borra de este dispositivo';
      clearTimeout(signOutTimer);
      signOutTimer = setTimeout(resetSignOut, 5000);
      return;
    }
    resetSignOut();
    state.wallet = '';
    state.entered = false;
    save();
    closeAllSheets();
    renderAll();
    setView('explorar');
    openAccess();
    toast('Sesión cerrada', 'Signed out');
  });

  els.accessSkip.addEventListener('click', () => {
    state.entered = true;
    save();
    closeAccess();
    setView('explorar');
  });

  els.walletInput.addEventListener('input', () => {
    els.walletError.hidden = true;
  });

  $('#saveEmail').addEventListener('click', () => {
    const value = els.emailInput.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(value);
    els.emailError.hidden = valid;
    if (!valid) {
      els.emailInput.focus();
      return;
    }
    state.email = value;
    save();
    renderProfile();
    renderAdmin();
    closeAllSheets();
    toast('Correo guardado en este dispositivo', 'Email saved on this device');
  });

  els.emailInput.addEventListener('input', () => {
    els.emailError.hidden = true;
  });

  $('#editBio').addEventListener('input', (event) => {
    $('#bioCount').textContent = event.target.value.length;
  });

  $('#copyAddress').addEventListener('click', async () => {
    if (!state.wallet) {
      openSheet('wallet');
      return;
    }
    try {
      await navigator.clipboard.writeText(state.wallet);
      toast('Dirección copiada', 'Address copied');
    } catch (err) {
      toast(shortAddr(state.wallet));
    }
  });

  els.chatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = els.chatInput.value;
    els.chatInput.value = '';
    sendChat(value);
  });

  els.btnMute.addEventListener('click', () => toggleCallControl('mute'));
  els.btnSpeaker.addEventListener('click', () => toggleCallControl('speaker'));
  els.btnVideo.addEventListener('click', () => toggleCallControl('video'));
  els.btnEnd.addEventListener('click', endCall);
  $('#callMinimize').addEventListener('click', minimizeCall);
  $('#miniReturn').addEventListener('click', restoreCall);
  $('#miniEnd').addEventListener('click', endCall);

  $('#callAgain').addEventListener('click', () => {
    const host = call.host;
    closeAllSheets();
    if (host) startCall(host.id);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = $$('.sheet-root').find((root) => !root.hidden);
    if (open) {
      closeSheet(open);
    } else if (call.active && !call.minimized) {
      minimizeCall();
    }
  });

  window.addEventListener('hashchange', () => {
    setView(window.location.hash.replace('#', ''), { updateHash: false });
  });

  /* ========================================================================
     Init
     ======================================================================== */

  /* ========================================================================
     Referral + P2P bridge
     ======================================================================== */

  const INVITE_KEY = 'parla.invite.code';
  const INVITE_CLAIMED = 'parla.invite.claimed';
  const REF_BONUS = 60;

  const getInviteCode = () => {
    let code = null;
    try { code = localStorage.getItem(INVITE_KEY); } catch (err) { /* storage blocked */ }
    if (!code) {
      code = `PARLA-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      try { localStorage.setItem(INVITE_KEY, code); } catch (err) { /* storage blocked */ }
    }
    return code;
  };

  const inviteLink = () => `${window.location.origin}${window.location.pathname}?ref=${getInviteCode()}`;

  const dbSetupLink = () => {
    const cfg = window.ParlaVisits && window.ParlaVisits.config ? window.ParlaVisits.config() : {};
    if (!cfg.url || !cfg.key) return '';
    const params = new URLSearchParams({ db: cfg.url, key: cfg.key });
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  };

  const dbCheckCopy = (result) => {
    if (!result || result.reason === 'empty') return ['Faltan la URL o la clave', 'URL or key missing'];
    if (result.ok) return ['Base de datos conectada', 'Database connected'];
    if (result.reason === 'auth') return ['La clave no abre esta base. Copia la clave anon o publishable.', 'That key does not open this database. Copy the anon or publishable key.'];
    if (result.reason === 'missing') return ['La base responde pero falta la tabla. Corre supabase/schema.sql.', 'The database answers but the table is missing. Run supabase/schema.sql.'];
    if (result.reason === 'network') return ['No pude llegar a esa URL. Revisa la dirección del proyecto.', 'Could not reach that URL. Check the project address.'];
    return [`La base respondió ${result.status}. Revisa la URL y la clave.`, `The database answered ${result.status}. Check the URL and key.`];
  };

  const checkDb = () => {
    const V = window.ParlaVisits;
    if (!V || !V.check) return Promise.resolve(null);
    return V.check().then((result) => {
      const [es, en] = dbCheckCopy(result);
      toast(es, en);
      return result;
    });
  };

  // The anon key is public by design; it only reaches what RLS allows. The
  // parameters are dropped from the address bar right after they are applied.
  const applyDbLink = () => {
    if (!window.ParlaVisits || !window.ParlaVisits.setConfig) return false;
    const params = new URLSearchParams(window.location.search);
    const url = params.get('db') || params.get('supabase') || '';
    const key = params.get('key') || params.get('dbkey') || params.get('anon') || '';
    if (!url || !key) return false;
    const ok = window.ParlaVisits.setConfig(url, key);
    params.delete('db');
    params.delete('supabase');
    params.delete('key');
    params.delete('dbkey');
    params.delete('anon');
    const search = params.toString();
    history.replaceState(null, '', `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`);
    if (ok) checkDb();
    else toast(
      'El enlace trae los valores de ejemplo. Cámbialos por la URL y la clave de tu proyecto.',
      'The link carries the example values. Replace them with your project URL and key.',
    );
    return ok;
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      return false;
    }
  };

  const initReferral = () => {
    $$('.js-invite-code').forEach((el) => { el.textContent = getInviteCode(); });

    $$('.js-invite-copy').forEach((copyBtn) => {
      copyBtn.addEventListener('click', async () => {
        const ok = await copyText(inviteLink());
        toast(
          ok ? 'Enlace copiado. Compártelo y ganen 60 monedas.' : inviteLink(),
          ok ? 'Link copied. Share it and you both get 60 coins.' : inviteLink(),
        );
      });
    });

    $$('.js-invite-share').forEach((shareBtn) => {
      shareBtn.addEventListener('click', async () => {
        const text = state.lang === 'en'
          ? `Join me on Parla and start with ${REF_BONUS} coins.`
          : `Únete a Parla y empieza con ${REF_BONUS} monedas.`;
        if (navigator.share) {
          try {
            await navigator.share({ title: 'Parla', text, url: inviteLink() });
            return;
          } catch (err) { /* cancelled */ }
        }
        const ok = await copyText(`${text} ${inviteLink()}`);
        toast(ok ? 'Enlace copiado' : inviteLink(), ok ? 'Link copied' : inviteLink());
      });
    });

    const ref = new URLSearchParams(window.location.search).get('ref');
    let claimed = null;
    try { claimed = localStorage.getItem(INVITE_CLAIMED); } catch (err) { /* storage blocked */ }
    if (ref && !claimed) {
      try { localStorage.setItem(INVITE_CLAIMED, '1'); } catch (err) { /* storage blocked */ }
      state.balance += REF_BONUS;
      state.tx.unshift({
        id: `ref-${Date.now()}`,
        kind: 'bonus',
        title: 'Bono de invitación',
        when: 'Hoy',
        amount: REF_BONUS,
      });
      save();
      renderBalance();
      renderHistory();
      setTimeout(() => toast(
        `Bono de bienvenida · +${REF_BONUS} monedas`,
        `Welcome bonus · +${REF_BONUS} coins`,
      ), 900);
    }
  };

  window.ParlaApp = {
    getBalance: () => state.balance,
    isAdmin: () => isAdmin(),
    spendCoins: (amount, title) => {
      if (!Number.isFinite(amount) || amount <= 0) return false;
      if (state.balance < amount) return false;
      state.balance -= amount;
      state.platformFee += commissionOf(amount);
      state.tx.unshift({ id: `p2p-${Date.now()}`, kind: 'call', title, when: 'Ahora', amount: -amount });
      save();
      renderBalance();
      renderHistory();
      return true;
    },
    earnCoins: (amount, title) => {
      if (!Number.isFinite(amount) || amount <= 0) return false;
      const fee = commissionOf(amount);
      state.balance += amount - fee;
      state.platformFee += fee;
      state.tx.unshift({ id: `p2p-${Date.now()}`, kind: 'earning', title, when: 'Ahora', amount: amount - fee });
      save();
      renderBalance();
      renderHistory();
      return true;
    },
    netRate: (coins) => coins - commissionOf(coins),
    commissionOf,
    toast: (es, en) => toast(es, en),
  };

  const provider = walletProvider();
  if (provider) {
    [els.accessMetaMask, els.accessOr, els.sheetMetaMask].forEach((el) => { if (el) el.hidden = false; });
    if (typeof provider.on === 'function') {
      provider.on('accountsChanged', (accounts) => {
        const address = String((Array.isArray(accounts) && accounts[0]) || '');
        if (!state.wallet || !ADDR_RE.test(address)) return;
        if (address.toLowerCase() === state.wallet.toLowerCase()) return;
        connectWallet(address);
        toast('Cuenta de MetaMask actualizada', 'MetaMask account updated');
      });
    }
  }

  applyTheme();
  applyLang();
  if (!state.wallet && !state.entered) openAccess();
  initReferral();
  setView(window.location.hash.replace('#', '') || 'explorar', { updateHash: false });
  if (!window.location.hash) history.replaceState(null, '', '#explorar');
  updateLocalTimes();
  setInterval(updateLocalTimes, 60000);
  applyDbLink();
  recordVisit();
  claimTransfers();
})();
