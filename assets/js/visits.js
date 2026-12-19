(function () {
  'use strict';

  const DEVICE_KEY = 'parla.device.v1';
  const LOCAL_KEY = 'parla.visits.v1';
  const CONFIG_KEY = 'parla.visits.config';
  const LIMIT = 200;

  const read = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  };

  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* storage unavailable */ }
  };

  const deviceId = () => {
    let id = read(DEVICE_KEY, '');
    if (typeof id !== 'string' || id.length < 8) {
      id = `d${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
      write(DEVICE_KEY, id);
    }
    return id;
  };

  const deviceLabel = () => {
    const ua = navigator.userAgent;
    const platform = /iPhone|iPad|iPod/.test(ua) ? 'iOS'
      : /Android/.test(ua) ? 'Android'
        : /Macintosh/.test(ua) ? 'Mac'
          : /Windows/.test(ua) ? 'Windows'
            : /Linux/.test(ua) ? 'Linux' : 'Otro';
    const browser = /Edg\//.test(ua) ? 'Edge'
      : /OPR\//.test(ua) ? 'Opera'
        : /Firefox\//.test(ua) ? 'Firefox'
          : /Chrome\//.test(ua) ? 'Chrome'
            : /Safari\//.test(ua) ? 'Safari' : 'Navegador';
    return `${platform} · ${browser}`;
  };

  const config = () => {
    const stored = read(CONFIG_KEY, null) || {};
    const base = window.PARLA_VISITS || {};
    return {
      url: String(stored.url || base.url || '').replace(/\/+$/, ''),
      key: String(stored.key || base.key || ''),
      table: String(stored.table || base.table || 'visits'),
    };
  };

  const enabled = () => {
    const { url, key } = config();
    return Boolean(url && key);
  };

  const headers = () => {
    const { key } = config();
    return { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  };

  const push = (entry) => {
    if (!enabled()) return Promise.resolve(false);
    const { url, table } = config();
    return fetch(`${url}/rest/v1/${table}?on_conflict=id`, {
      method: 'POST',
      headers: { ...headers(), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([{
        id: entry.id,
        seen_at: entry.at,
        lang: entry.lang,
        view: entry.view,
        wallet: entry.wallet || null,
        device: entry.device,
        tz: entry.tz,
      }]),
    }).then((res) => res.ok).catch(() => false);
  };

  const record = ({ lang, view, wallet } = {}) => {
    const entry = {
      id: deviceId(),
      at: new Date().toISOString(),
      lang: lang === 'en' ? 'en' : 'es',
      view: view || '',
      wallet: wallet || '',
      device: deviceLabel(),
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    };
    const list = read(LOCAL_KEY, []).filter((row) => row && row.id !== entry.id);
    list.unshift(entry);
    write(LOCAL_KEY, list.slice(0, LIMIT));
    push(entry);
    return entry;
  };

  const local = () => read(LOCAL_KEY, []).filter((row) => row && row.at);

  const fetchRemote = () => {
    if (!enabled()) return Promise.resolve(null);
    const { url, table } = config();
    return fetch(`${url}/rest/v1/${table}?select=id,seen_at,lang,view,wallet,device,tz&order=seen_at.desc&limit=100`, {
      headers: headers(),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => (Array.isArray(rows) ? rows.map((row) => ({
        id: row.id,
        at: row.seen_at,
        lang: row.lang || 'es',
        view: row.view || '',
        wallet: row.wallet || '',
        device: row.device || '',
        tz: row.tz || '',
      })) : null))
      .catch(() => null);
  };

  // Accepts the project URL, a bare project ref, or the dashboard page URL and
  // always stores the https://<ref>.supabase.co form the REST calls need.
  const normalizeUrl = (value) => {
    let url = String(value || '').trim();
    if (!url) return '';
    const dashboard = url.match(/supabase\.com\/dashboard\/project\/([a-z0-9]+)/i);
    if (dashboard) {
      url = `https://${dashboard[1]}.supabase.co`;
    } else if (!/^https?:\/\//i.test(url)) {
      url = /^[a-z0-9]+$/i.test(url) ? `https://${url}.supabase.co` : `https://${url}`;
    }
    return url.replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');
  };

  const setConfig = (url, key) => {
    write(CONFIG_KEY, { url: normalizeUrl(url), key: String(key || '').trim() });
    return enabled();
  };

  window.ParlaVisits = { record, local, fetchRemote, setConfig, config, enabled, deviceId };
})();
