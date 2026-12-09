// 本機排行榜。只存這部電腦（localStorage），不上網、不收集任何個人資料。
//
// 排名規則：先比「存活時間」，同時間再比擊殺數。
// 理由：這是 survivor 類，撐得久才是本事；擊殺數只是同一局的副指標。
const KEY = 'learn_survivor_board_v1';
const MAX = 20;

const score = e => (e.time || 0) * 1000 + (e.kills || 0);

function readAll() {
  try {
    const a = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(a) ? a : [];
  } catch { return []; }
}

function writeAll(a) {
  try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* 私隱模式會失敗 */ }
}

// mapKey：只看這張地圖（= 這個科目）的成績
export function top(n = 5, mapKey) {
  const a = readAll().filter(e => !mapKey || e.map === mapKey);
  a.sort((x, y) => score(y) - score(x));
  return a.slice(0, n);
}

// 寫入一局成績，回傳排名（1 = 最好）與同地圖總局數
export function addRun(entry) {
  const all = readAll();
  // ★ 每筆要有自己的 id。唔可以用 Date.now() 做識別，
  //   同一毫秒寫兩筆（例如測試連續寫）會撞 key，排名就會算錯。
  const e = { ...entry, id: Date.now() + '-' + Math.random().toString(36).slice(2, 8) };
  all.push(e);
  all.sort((x, y) => score(y) - score(x));
  writeAll(all.slice(0, MAX));

  const sameMap = all.filter(z => z.map === e.map);
  const rank = sameMap.findIndex(z => z.id === e.id) + 1;
  return { rank, total: sameMap.length, id: e.id };
}

export function clear() { writeAll([]); }

// 熟練度來源：累計通關（勝場）次數
export function clears() { return readAll().filter(e => e.win).length; }