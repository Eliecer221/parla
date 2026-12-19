(function () {
  'use strict';

  const TABLE = 'transfers';
  const OUTBOX = 'parla.transfers.outbox';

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

  const readOutbox = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(OUTBOX) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (err) {
      return [];
    }
  };

  const writeOutbox = (list) => {
    try {
      localStorage.setItem(OUTBOX, JSON.stringify(list.slice(-200)));
    } catch (err) { /* storage unavailable */ }
  };

  const queue = (item) => writeOutbox(readOutbox().concat([item]));

  const drop = (id) => writeOutbox(readOutbox().filter((item) => item.id !== id));

  const post = (item) => {
    const { url } = config();
    return fetch(`${url}/rest/v1/${TABLE}`, {
      method: 'POST',
      headers: { ...headers(), Prefer: 'return=minimal' },
      body: JSON.stringify([{
        id: item.id,
        from_wallet: item.from,
        to_wallet: item.to,
        coins: item.coins,
        note: item.note || null,
      }]),
    }).then((res) => res.ok).catch(() => false);
  };

  // A send stays in the outbox until the shared table accepts it, so a missing
  // or unreachable database never loses coins that already left the balance.
  const send = ({ from, to, coins, note }) => {
    const item = {
      id: newId(),
      from: String(from || '').toLowerCase(),
      to: String(to || '').toLowerCase(),
      coins: Math.round(Number(coins) || 0),
      note: note || null,
      at: new Date().toISOString(),
    };
    if (!enabled()) {
      queue(item);
      return Promise.resolve(false);
    }
    return post(item).then((ok) => {
      if (!ok) queue(item);
      return ok;
    });
  };

  const flush = async () => {
    if (!enabled()) return 0;
    let delivered = 0;
    for (const item of readOutbox()) {
      const ok = await post(item);
      if (ok) {
        drop(item.id);
        delivered += 1;
      }
    }
    return delivered;
  };

  const pending = () => readOutbox().length;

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

  window.ParlaTransfers = { send, incoming, enabled, flush, pending };
})();
