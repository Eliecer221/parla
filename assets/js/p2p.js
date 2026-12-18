(function () {
  'use strict';

  const screen = document.getElementById('p2pScreen');
  if (!screen) return;

  const PREFIX = 'parla-love-';
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const freeWindow = () => (window.ParlaPromos ? window.ParlaPromos.freeSeconds() : 300);
  const RATE = 20;

  const isAdmin = () => Boolean(window.ParlaApp && typeof window.ParlaApp.isAdmin === 'function' && window.ParlaApp.isAdmin());

  const rateFor = () => (role === 'host' && window.ParlaApp && window.ParlaApp.netRate
    ? window.ParlaApp.netRate(RATE)
    : RATE);

  const STRINGS = {
    es: {
      preparing: 'Preparando cámara y micrófono…',
      waiting: 'Esperando a que entre alguien…',
      connecting: 'Conectando…',
      connected: 'Conectado · {m} min gratis',
      free: 'gratis',
      after: 'después',
      min: 'min',
      earning: 'ganando',
      paidGuest: 'Pagando 20 monedas/min',
      paidHost: 'Ganando 20 monedas/min',
      insufficient: 'Saldo insuficiente. Recarga monedas para seguir.',
      coins: 'monedas',
      ended: 'Llamada finalizada',
      peerLeft: 'La otra persona colgó.',
      roomReady: 'Sala creada. Comparte el código.',
      roomNotFound: 'No encontramos esa sala. Revisa el código.',
      badCode: 'Escribe el código de 6 caracteres.',
      permission: 'Permiso de cámara o micrófono denegado. Actívalo en tu navegador.',
      noDevice: 'No encontramos cámara ni micrófono en este dispositivo.',
      busyDevice: 'Tu cámara está en uso por otra aplicación.',
      insecure: 'Abre Parla con HTTPS para usar la cámara y el micrófono.',
      noPeer: 'No se pudo cargar el módulo P2P. Revisa tu conexión.',
      signaling: 'No pudimos conectar con el servidor de señalización. Inténtalo otra vez.',
      copied: 'Código copiado.',
      shareText: 'Entra a mi sala P2P de Parla con el código',
      mediaFallback: 'Seguimos solo con audio.',
      camUnavailable: 'Este dispositivo no tiene cámara.',
      connectFail: 'No pudimos conectar la llamada. Revisa tu red: si estás con VPN o datos móviles, prueba sin VPN o desde otra red.',
      adminFree: 'Llamada libre · cuenta administrativa',
      adminRate: 'sin coste',
      adminNote: 'Cuenta administrativa: todas tus llamadas son libres.',
      adminHeroTitle: 'Llamadas P2P libres en tu cuenta',
      adminHeroDesc: 'Tu cuenta administrativa no paga minutos y no tiene ventana gratis: habla lo que quieras en voz o video.',
      adminHint: 'Comparte el código. La llamada empieza sola y no se cobra ningún minuto.',
      adminE2eNote: 'Cifrado E2E: Parla no escucha ni graba. Tu cuenta administrativa no paga minutos.',
    },
    en: {
      preparing: 'Getting camera and microphone ready…',
      waiting: 'Waiting for someone to join…',
      connecting: 'Connecting…',
      connected: 'Connected · {m} min free',
      free: 'free',
      after: 'after',
      min: 'min',
      earning: 'earning',
      paidGuest: 'Paying 20 coins/min',
      paidHost: 'Earning 20 coins/min',
      insufficient: 'Not enough coins. Top up to keep talking.',
      coins: 'coins',
      ended: 'Call ended',
      peerLeft: 'The other person hung up.',
      roomReady: 'Room created. Share the code.',
      roomNotFound: 'We could not find that room. Check the code.',
      badCode: 'Enter the 6-character code.',
      permission: 'Camera or microphone permission denied. Enable it in your browser.',
      noDevice: 'No camera or microphone found on this device.',
      busyDevice: 'Your camera is being used by another app.',
      insecure: 'Open Parla over HTTPS to use the camera and microphone.',
      noPeer: 'The P2P module could not load. Check your connection.',
      signaling: 'We could not reach the signaling server. Try again.',
      copied: 'Code copied.',
      shareText: 'Join my Parla P2P room with code',
      mediaFallback: 'Continuing with audio only.',
      camUnavailable: 'This device has no camera.',
      connectFail: 'We could not connect the call. Check your network: if you are on a VPN or mobile data, try without the VPN or from another network.',
      adminFree: 'Free call · admin account',
      adminRate: 'no charge',
      adminNote: 'Admin account: all your calls are free.',
      adminHeroTitle: 'Free P2P calls on your account',
      adminHeroDesc: 'Your admin account pays no per-minute fees and has no free window: talk as long as you want in voice or video.',
      adminHint: 'Share the code. The call starts on its own and no minute is charged.',
      adminE2eNote: 'E2E encrypted: Parla does not listen or record. Your admin account pays no minutes.',
    },
  };

  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
  const t = (key) => (STRINGS[lang()] && STRINGS[lang()][key]) || STRINGS.es[key] || key;

  const $ = (selector) => screen.querySelector(selector);
  const codeBox = $('#p2pCodeBox');
  const codeEl = $('#p2pCode');
  const joinInput = $('#p2pJoinCode');
  const errorEl = $('#p2pError');
  const lobby = $('#p2pLobby');
  const stage = $('#p2pStage');
  const remoteVideo = $('#p2pRemote');
  const localVideo = $('#p2pLocal');
  const placeholder = $('#p2pPlaceholder');
  const placeholderText = $('#p2pPlaceholderText');
  const statusEl = $('#p2pStatus');
  const lobbyStatus = $('#p2pLobbyStatus');
  const adminNote = $('#p2pAdminNote');
  const billingEl = $('#p2pBilling');
  const billingLabel = $('#p2pBillingLabel');
  const billingRate = $('#p2pBillingRate');
  const billingBar = $('#p2pBillingBar');
  const balanceEl = $('#p2pBalance');
  const controls = $('#p2pControls');
  const timerEl = $('#p2pTimer');
  const muteBtn = $('[data-p2p-mute]');
  const camBtn = $('[data-p2p-cam]');
  const tabs = Array.from(screen.querySelectorAll('[data-p2p-tab]'));
  const panes = Array.from(screen.querySelectorAll('[data-p2p-pane]'));

  const lobbyCopy = {
    title: screen.querySelector('[data-promo-title]'),
    desc: screen.querySelector('[data-promo-desc]'),
    hints: Array.from(screen.querySelectorAll('[data-promo-create-hint],[data-promo-join-hint]')),
    note: screen.querySelector('[data-promo-note]'),
  };
  const baseCopy = {
    title: lobbyCopy.title ? lobbyCopy.title.textContent : '',
    desc: lobbyCopy.desc ? lobbyCopy.desc.textContent : '',
    hints: lobbyCopy.hints.map((el) => el.textContent),
    note: lobbyCopy.note ? lobbyCopy.note.textContent : '',
  };

  let peer = null;
  let call = null;
  let localStream = null;
  let roomCode = null;
  let seconds = 0;
  let timer = null;
  let muted = false;
  let camOff = false;
  let active = false;
  let role = null;
  let billedMinutes = 0;
  let connectTimer = null;
  let wakeLock = null;

  const randomCode = () => Array.from({ length: 6 }, () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]).join('');

  const setError = (message) => {
    errorEl.textContent = message || '';
    errorEl.hidden = !message;
  };

  const setStatus = (message) => {
    statusEl.textContent = message;
    lobbyStatus.textContent = message;
    lobbyStatus.hidden = !message;
  };

  const refreshBalance = () => {
    if (!balanceEl) return;
    const balance = window.ParlaApp ? window.ParlaApp.getBalance() : null;
    balanceEl.textContent = balance == null ? '' : `${balance} ${t('coins')}`;
    balanceEl.hidden = balance == null;
  };

  const setTab = (name) => {
    tabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.p2pTab === name)));
    panes.forEach((pane) => { pane.hidden = pane.dataset.p2pPane !== name; });
    setError('');
    if (name === 'join') refreshBalance();
  };

  const formatTimer = (total) => {
    const minutes = String(Math.floor(total / 60)).padStart(2, '0');
    const rest = String(total % 60).padStart(2, '0');
    return `${minutes}:${rest}`;
  };

  const startTimer = () => {
    if (timer) return;
    timer = setInterval(() => {
      seconds += 1;
      timerEl.textContent = formatTimer(seconds);
      updateBilling();
    }, 1000);
  };

  const stopTimer = () => {
    clearInterval(timer);
    timer = null;
  };

  const stopLocalStream = () => {
    if (!localStream) return;
    localStream.getTracks().forEach((track) => track.stop());
    localStream = null;
  };

  const resetUi = () => {
    stopTimer();
    seconds = 0;
    timerEl.textContent = '00:00';
    remoteVideo.srcObject = null;
    remoteVideo.hidden = true;
    localVideo.srcObject = null;
    localVideo.hidden = true;
    placeholder.hidden = false;
    controls.hidden = true;
    stage.hidden = true;
    lobby.hidden = false;
    codeBox.hidden = true;
    codeEl.textContent = '------';
    joinInput.value = '';
    lobbyStatus.hidden = true;
    billingEl.hidden = true;
    billingEl.dataset.state = 'free';
    billingLabel.textContent = `${formatTimer(freeWindow())} ${t('free')}`;
    billingRate.textContent = `${rateFor()}/min ${t('after')}`;
    billingBar.style.width = '100%';
    billedMinutes = 0;
    role = null;
    muted = false;
    camOff = false;
    muteBtn.setAttribute('aria-pressed', 'false');
    muteBtn.querySelector('.ms').textContent = 'mic';
    camBtn.setAttribute('aria-pressed', 'false');
    camBtn.querySelector('.ms').textContent = 'videocam';
    camBtn.disabled = false;
    refreshBalance();
  };

  const holdScreen = async () => {
    if (!('wakeLock' in navigator) || wakeLock) return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } catch (err) {
      wakeLock = null;
    }
  };

  const releaseScreen = () => {
    if (!wakeLock) return;
    try { wakeLock.release(); } catch (err) { /* already released */ }
    wakeLock = null;
  };

  const clearConnectTimeout = () => {
    clearTimeout(connectTimer);
    connectTimer = null;
  };

  const armConnectTimeout = () => {
    clearConnectTimeout();
    connectTimer = setTimeout(() => {
      if (!active || remoteVideo.srcObject) return;
      setError(t('connectFail'));
      cleanup();
      resetUi();
    }, 25000);
  };

  const cleanup = () => {
    stopTimer();
    clearConnectTimeout();
    releaseScreen();
    if (call) {
      try { call.close(); } catch (err) { /* already closed */ }
      call = null;
    }
    if (peer) {
      try { peer.destroy(); } catch (err) { /* already destroyed */ }
      peer = null;
    }
    stopLocalStream();
    roomCode = null;
  };

  const close = () => {
    active = false;
    cleanup();
    resetUi();
    screen.hidden = true;
    document.body.classList.remove('p2p-open');
    active = false;
    if (window.location.hash === '#p2p') {
      history.replaceState(null, '', '#explorar');
    }
  };

  const showStage = (message) => {
    lobby.hidden = true;
    stage.hidden = false;
    placeholder.hidden = false;
    placeholderText.textContent = message;
    setStatus(message);
  };

  const billMinute = () => {
    if (isAdmin()) return true;
    if (role === 'guest') {
      const paid = window.ParlaApp && window.ParlaApp.spendCoins(RATE, 'Llamada P2P · 1 min');
      if (!paid) {
        setStatus(t('insufficient'));
        if (window.ParlaApp) window.ParlaApp.toast('Saldo insuficiente. Recarga monedas.', 'Not enough coins. Top up.');
        setTimeout(() => close(), 900);
        return false;
      }
    } else if (role === 'host') {
      if (window.ParlaApp) window.ParlaApp.earnCoins(RATE, 'Ganancia P2P · 1 min');
    }
    return true;
  };

  const updateBilling = () => {
    if (isAdmin()) {
      billingEl.dataset.state = 'admin';
      billingLabel.textContent = t('adminFree');
      billingRate.textContent = t('adminRate');
      billingBar.style.width = '100%';
      return;
    }
    const free = freeWindow();
    if (seconds < free) {
      const left = free - seconds;
      billingEl.dataset.state = 'free';
      billingLabel.textContent = `${formatTimer(left)} ${t('free')}`;
      billingRate.textContent = `${rateFor()}/min ${t('after')}`;
      billingBar.style.width = `${(left / free) * 100}%`;
      return;
    }
    const dueMinutes = Math.floor((seconds - free) / 60) + 1;
    if (billingEl.dataset.state !== 'paid') {
      setStatus(role === 'host' ? t('paidHost') : t('paidGuest'));
    }
    billingEl.dataset.state = 'paid';
    billingLabel.textContent = role === 'host'
      ? `${rateFor()}/min ${t('earning')}`
      : `${RATE}/min · ${Math.min(billedMinutes, dueMinutes)} ${t('min')}`;
    billingRate.textContent = window.ParlaApp ? `${window.ParlaApp.getBalance()} ${t('coins')}` : '';
    billingBar.style.width = '100%';
    while (billedMinutes < dueMinutes) {
      billedMinutes += 1;
      if (!billMinute()) return;
    }
  };

  const showConnected = (stream) => {
    clearConnectTimeout();
    remoteVideo.srcObject = stream;
    remoteVideo.hidden = false;
    placeholder.hidden = true;
    controls.hidden = false;
    billingEl.hidden = false;
    updateBilling();
    setStatus(t('connected').replace('{m}', Math.round(freeWindow() / 60)));
    startTimer();
    holdScreen();
    const play = remoteVideo.play();
    if (play && typeof play.catch === 'function') play.catch(() => {});
  };

  const handleMediaError = (err) => {
    const name = err && err.name;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return t('insecure');
    }
    if (name === 'NotAllowedError' || name === 'SecurityError') return t('permission');
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return t('noDevice');
    if (name === 'NotReadableError' || name === 'TrackStartError') return t('busyDevice');
    return t('noDevice');
  };

  const getMedia = async () => {
    if (window.location.search.includes('p2ptest')) {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');
      let tick = 0;
      setInterval(() => {
        tick += 1;
        ctx.fillStyle = '#0B0D14';
        ctx.fillRect(0, 0, 640, 360);
        ctx.fillStyle = '#1D4ED8';
        ctx.beginPath();
        ctx.arc(320 + Math.sin(tick / 10) * 60, 180, 60, 0, Math.PI * 2);
        ctx.fill();
      }, 100);
      const stream = canvas.captureStream(15);
      const audioCtx = new AudioContext();
      const osc = audioCtx.createOscillator();
      const dest = audioCtx.createMediaStreamDestination();
      osc.connect(dest);
      osc.start();
      dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
      return stream;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('insecure');
    }
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
      });
    } catch (err) {
      if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) throw err;
      return navigator.mediaDevices.getUserMedia({ audio: true });
    }
  };

  const attachLocal = (stream) => {
    localStream = stream;
    localVideo.srcObject = stream;
    localVideo.hidden = !stream.getVideoTracks().length;
    const play = localVideo.play();
    if (play && typeof play.catch === 'function') play.catch(() => {});
    if (!stream.getVideoTracks().length) {
      camBtn.disabled = true;
      camBtn.setAttribute('aria-pressed', 'true');
      camBtn.querySelector('.ms').textContent = 'videocam_off';
    }
  };

  const bindCall = (incoming) => {
    call = incoming;
    incoming.on('stream', (stream) => showConnected(stream));
    incoming.on('close', () => {
      if (!active) return;
      stopTimer();
      resetUi();
      setError(t('peerLeft'));
      cleanup();
    });
    incoming.on('error', () => {
      setError(t('signaling'));
    });
  };

  const peerError = (err) => {
    const type = err && err.type;
    if (type === 'peer-unavailable') {
      setError(t('roomNotFound'));
      cleanup();
      resetUi();
      return;
    }
    if (type === 'unavailable-id') {
      setError(t('signaling'));
      cleanup();
      resetUi();
      return;
    }
    setError(t('signaling'));
  };

  const createRoom = async () => {
    if (typeof window.Peer !== 'function') {
      setError(t('noPeer'));
      return;
    }
    cleanup();
    resetUi();
    setError('');
    setTab('create');
    setStatus(t('preparing'));
    showStage(t('preparing'));

    try {
      attachLocal(await getMedia());
    } catch (err) {
      stage.hidden = true;
      lobby.hidden = false;
      setStatus('');
      setError(handleMediaError(err));
      return;
    }

    role = 'host';
    roomCode = randomCode();
    codeEl.textContent = roomCode;
    codeBox.hidden = false;
    lobby.hidden = false;
    stage.hidden = true;
    setStatus(t('roomReady'));

    peer = new window.Peer(PREFIX + roomCode, { debug: 0 });
    peer.on('open', () => setStatus(t('waiting')));
    peer.on('call', (incoming) => {
      incoming.answer(localStream);
      bindCall(incoming);
      showStage(t('connecting'));
      armConnectTimeout();
    });
    peer.on('error', peerError);
    peer.on('disconnected', () => {
      if (peer && !peer.destroyed) peer.reconnect();
    });
  };

  const joinRoom = async () => {
    if (typeof window.Peer !== 'function') {
      setError(t('noPeer'));
      return;
    }
    const code = joinInput.value.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(code)) {
      setError(t('badCode'));
      return;
    }

    cleanup();
    resetUi();
    setError('');
    setTab('join');
    joinInput.value = code;
    setStatus(t('preparing'));
    showStage(t('preparing'));

    try {
      attachLocal(await getMedia());
    } catch (err) {
      stage.hidden = true;
      lobby.hidden = false;
      setStatus('');
      setError(handleMediaError(err));
      return;
    }

    role = 'guest';
    roomCode = code;
    setStatus(t('connecting'));
    peer = new window.Peer(undefined, { debug: 0 });
    peer.on('open', () => {
      const outgoing = peer.call(PREFIX + roomCode, localStream);
      if (!outgoing) {
        setError(t('roomNotFound'));
        return;
      }
      bindCall(outgoing);
      armConnectTimeout();
    });
    peer.on('error', peerError);
  };

  const toggleMute = () => {
    if (!localStream) return;
    muted = !muted;
    localStream.getAudioTracks().forEach((track) => { track.enabled = !muted; });
    muteBtn.setAttribute('aria-pressed', String(muted));
    muteBtn.querySelector('.ms').textContent = muted ? 'mic_off' : 'mic';
  };

  const toggleCam = () => {
    if (!localStream || !localStream.getVideoTracks().length) {
      setError(t('camUnavailable'));
      return;
    }
    camOff = !camOff;
    localStream.getVideoTracks().forEach((track) => { track.enabled = !camOff; });
    camBtn.setAttribute('aria-pressed', String(camOff));
    camBtn.querySelector('.ms').textContent = camOff ? 'videocam_off' : 'videocam';
    localVideo.hidden = camOff;
  };

  const copyCode = async () => {
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(roomCode);
      setStatus(t('copied'));
    } catch (err) {
      joinInput.value = roomCode;
      setError(t('copied'));
    }
  };

  const shareRoom = async () => {
    if (!roomCode) return;
    const url = `${window.location.origin}${window.location.pathname}#p2p`;
    const text = `${t('shareText')} ${roomCode}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Parla P2P', text, url });
        return;
      } catch (err) {
        /* user cancelled */
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} · ${url}`);
      setStatus(t('copied'));
    } catch (err) {
      setError(`${text} · ${url}`);
    }
  };

  const open = (tabName) => {
    active = true;
    cleanup();
    resetUi();
    setError('');
    screen.hidden = false;
    document.body.classList.add('p2p-open');
    setTab(tabName === 'join' ? 'join' : 'create');
    if (adminNote) {
      const admin = isAdmin();
      adminNote.hidden = !admin;
      adminNote.lastElementChild.textContent = t('adminNote');
      if (admin) {
        if (lobbyCopy.title) lobbyCopy.title.textContent = t('adminHeroTitle');
        if (lobbyCopy.desc) lobbyCopy.desc.textContent = t('adminHeroDesc');
        if (lobbyCopy.note) lobbyCopy.note.textContent = t('adminE2eNote');
        lobbyCopy.hints.forEach((el) => { el.textContent = t('adminHint'); });
      } else {
        if (lobbyCopy.title) lobbyCopy.title.textContent = baseCopy.title;
        if (lobbyCopy.desc) lobbyCopy.desc.textContent = baseCopy.desc;
        if (lobbyCopy.note) lobbyCopy.note.textContent = baseCopy.note;
        lobbyCopy.hints.forEach((el, index) => { el.textContent = baseCopy.hints[index]; });
      }
    }
    refreshBalance();
    if (tabName === 'join') joinInput.focus();
    if (window.location.hash !== '#p2p') history.replaceState(null, '', '#p2p');
  };

  screen.addEventListener('click', (event) => {
    const target = event.target.closest('[data-p2p-tab],[data-p2p-create],[data-p2p-join],[data-p2p-copy],[data-p2p-share],[data-p2p-mute],[data-p2p-cam],[data-p2p-end],[data-p2p-close]');
    if (!target) return;

    if (target.dataset.p2pTab) { setTab(target.dataset.p2pTab); return; }
    if (target.hasAttribute('data-p2p-create')) { createRoom(); return; }
    if (target.hasAttribute('data-p2p-join')) { joinRoom(); return; }
    if (target.hasAttribute('data-p2p-copy')) { copyCode(); return; }
    if (target.hasAttribute('data-p2p-share')) { shareRoom(); return; }
    if (target.hasAttribute('data-p2p-mute')) { toggleMute(); return; }
    if (target.hasAttribute('data-p2p-cam')) { toggleCam(); return; }
    if (target.hasAttribute('data-p2p-end')) { close(); return; }
    if (target.hasAttribute('data-p2p-close')) { close(); return; }
  });

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-p2p-open]');
    if (!trigger) return;
    open(trigger.dataset.p2pOpen);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && active) close();
  });

  window.addEventListener('beforeunload', cleanup);

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#p2p' && !active) open('create');
    if (window.location.hash !== '#p2p' && active) close();
  });

  window.ParlaP2P = { open, close };

  if (window.location.hash === '#p2p') open('create');
})();
