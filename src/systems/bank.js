// ══════════════════════════════════════════════════════════════
//  題庫總管：五科題目（全部內建，離線可用）
// ══════════════════════════════════════════════════════════════
import { QUESTIONS as MATH_Q, UNITS as MATH_U, BY_ID as MATH_BYID } from '../data/questions.js';
import { SEEDS } from '../data/bank/seeds.js';
import { EDB } from '../data/bank/edb.js';

const BANKS = {};

function byIdOf(list) {
  const m = {};
  for (const q of list) m[q.id] = q;
  return m;
}

function setBank(key, list, units, source) {
  BANKS[key] = {
    list,
    units: units || unitsOf(list),
    byId: byIdOf(list),
    source,
  };
}

function unitsOf(list) {
  const u = {};
  // EDB 題目用 u（真實單元名），舊題庫用 unit
  for (const q of list) { const k = q.u || q.unit; if (k && !u[k]) u[k] = k; }
  return u;
}

// 把選項位置轉一轉，否則種子題的正確答案永遠排第一，學生會學壞手勢
function shuffleOptions(list) {
  return list.map(q => {
    const shift = parseInt(hash(q.id).slice(-2), 36) % q.a.length;
    if (!shift) return q;
    const rot = arr => arr.slice(-shift).concat(arr.slice(0, -shift));
    return {
      ...q,
      a: rot(q.a),
      k: (q.k + shift) % q.a.length,
      // w 是「每個選項的錯因」，必須跟 a 一起轉，否則答錯時對不上
      w: q.w ? rot(q.w) : q.w,
    };
  });
}

// ── 本機題庫（數學用現有的 78 題，其餘四科用 seeds.js）──────
setBank('mat', MATH_Q, MATH_U, 'local');
for (const [key, s] of Object.entries(SEEDS)) {
  setBank(key, shuffleOptions(s.list), s.units, 'local');
}

// ── 小學數學題庫：每張地圖一份，直接蓋掉上面的 mat ─
//    題庫由 tools/build-edb.js 產生（src/data/bank/edb.js）
//    GameScene L47 是 setBank(this.mapKey)，所以這裡用「地圖名」做 key。
//
// edb.js 只存 p1..p6；合併檔（p13/p46/p16）在這裡即時砌出來。
const MERGE = { p13: [1, 2, 3], p46: [4, 5, 6], p16: [1, 2, 3, 4, 5, 6] };
function gradeList(key) {
  if (EDB[key]) return EDB[key];
  const gs = MERGE[key];
  return gs ? gs.flatMap(g => EDB['p' + g] || []) : [];
}

// ★ 用戶指定：一張地圖 = 一個年級，按選單次序排（第 1 張 = 小一 … 第 6 張 = 小六）
//   森林 小一、城堡 小二、熔岩 小三、冰原 小四、荒漠 小五、深淵 小六
//   之後三張年級帶：初小 P1–P3、高小 P4–P6、全級 P1–P6
const MAP_BANK = {
  forest: 'p1',                          // 小一
  castle: 'p2',                          // 小二
  lava:   'p3',                          // 小三
  ice:    'p4',                          // 小四
  desert: 'p5',                          // 小五
  abyss:  'p6',                          // 小六
  lower:  'p13',                         // 初小 P1–P3
  upper:  'p46',                         // 高小 P4–P6
  whole:  'p16',                         // 全校 P1–P6
};
const GRADE_LABEL = {
  p1: '小一', p2: '小二', p3: '小三', p4: '小四', p5: '小五', p6: '小六',
  p13: '小一至小三', p46: '小四至小六', p16: '小一至小六',
};
for (const [map, grade] of Object.entries(MAP_BANK)) {
  const src = gradeList(grade);
  if (!src.length) continue;
  // 保留真實單元名（q.u），不要用 map 蓋掉它，否則每個地圖只剩一個單元
  setBank(map, shuffleOptions(src.map(q => ({ ...q, unit: q.u, why: q.e || '' }))), null, 'edb');
}
// 讓「數學」也有一份可用（舊程式碼若仍在用 mat 就吃全校題庫）
const ALL = gradeList('p16');
if (ALL.length) {
  setBank('mat', shuffleOptions(ALL.map(q => ({ ...q, unit: q.u, why: q.e || '' }))), null, 'edb');
}

export { MAP_BANK, GRADE_LABEL };

// 供瀏覽器 console／自動測試用：window.__banks 可以直接驗題庫一致性
if (typeof window !== 'undefined') window.__banks = BANKS;

export function getBank(key) { return BANKS[key] || BANKS.mat; }

export function allBanks() {
  return Object.entries(BANKS).map(([id, b]) => ({
    id, count: b.list.length, source: b.source,
  }));
}

// ── CSV → 題目 ───────────────────────────────────────────────
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

