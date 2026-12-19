(function () {
  'use strict';

  const TABLE = 'transfers';

  const config = () => {
    const shared = window.ParlaVisits && typeof window.ParlaVisits.config === 'function'
      ? window.ParlaVisits.config()
      : {};
    return { url: shared.url || '', key: shared.key || '' };
  };

  const enabled = () => {
    const { url, key } = config();
    return Boolean(url && key);
  };

  const headers = () => {
    const { key } = config();
    return { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  };

  const newId = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

  const send = ({ from, to, coins, note }) => {
    if (!enabled()) return Promise.resolve(false);
    const { url } = config();
    return fetch(`${url}/rest/v1/${TABLE}`, {
      method: 'POST',
      headers: { ...headers(), Prefer: 'return=minimal' },
      body: JSON.stringify([{
        id: newId(),
        from_wallet: String(from || '').toLowerCase(),
        to_wallet: String(to || '').toLowerCase(),
        coins: Math.round(Number(coins) || 0),
        note: note || null,
      }]),
    }).then((res) => res.ok).catch(() => false);
  };

  const incoming = (address) => {
    if (!enabled() || !address) return Promise.resolve(null);
    const { url } = config();
    const filter = `to_wallet=eq.${encodeURIComponent(String(address).toLowerCase())}`;
    return fetch(`${url}/rest/v1/${TABLE}?${filter}&select=id,from_wallet,coins,note,sent_at&order=sent_at.desc&limit=50`, {
      headers: headers(),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((rows) => (Array.isArray(rows) ? rows.map((row) => ({
        id: row.id,
        from: row.from_wallet || '',
        coins: Number(row.coins) || 0,
        note: row.note || '',
        at: row.sent_at,
      })) : null))
      .catch(() => null);
  };

  window.ParlaTransfers = { send, incoming, enabled };
})();
