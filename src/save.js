// 存檔：只存本地 localStorage，冇伺服器。
const KEY = 'learn_survivor_v1';

const EMPTY = { best: 0, bestKill: 0, runs: 0, wins: 0, job: 'warrior', correct: 0, tickets: 0, shards: 0, shop: {}, seen: {} };

export function load() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...EMPTY };
  }
}

// 答對一題：累計每 3 題發一張重擲券。
// 為什麼是「重擲」而不是加攻擊力：重擲 = 給你更多選擇（主導權），
// 加數值 = 數學好的學生永遠強 → 會製造無力感。這個設計兩邊都贏。
export function awardAnswer() {
  const s = load();
  const correct = (s.correct || 0) + 1;
  const patch = { correct };
  if (correct % 3 === 0) patch.tickets = (s.tickets || 0) + 1;
  return save(patch);
}

export function spendTicket() {
  const s = load();
  if (!s.tickets) return false;
  save({ tickets: s.tickets - 1 });
  return true;
}

export function save(patch) {
  const next = { ...load(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* 私隱模式會失敗，忽略 */ }
  return next;
}

// ── 知識碎片（跨局貨幣）──────────────────────────────────
export function addShards(n) {
  const s = load();
  return save({ shards: (s.shards || 0) + n });
}

// 買一級升級。買不到就回 false（錢不夠或已滿級）。
export function buyUpgrade(key, max, cost) {
  const s = load();
  const shop = { ...(s.shop || {}) };
  const lv = shop[key] || 0;
  if (lv >= max) return false;
  const price = cost(lv);
  if ((s.shards || 0) < price) return false;
  shop[key] = lv + 1;
  save({ shards: s.shards - price, shop });
  return true;
}

// ── 怪物圖鑑：記錄「見過」的怪物 ─────────────────────────
export function markSeen(id) {
  const s = load();
  const seen = { ...(s.seen || {}) };
  if (seen[id]) return s;
  seen[id] = 1;
  return save({ seen });
}
