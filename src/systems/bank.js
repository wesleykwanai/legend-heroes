// ══════════════════════════════════════════════════════════════
//  題庫總管：五科題目 + Google Sheet 載入。
//
//  ★ 最重要的一段：把 Google Sheet 的 ID 填進下面。
//
//  做法（同 tug_hero 一樣用「課題,題目,正確答案,錯答1,錯答2,錯答3,解釋」七欄）：
//   1. 開一個 Google Sheet，每科一個工作表（tab），
//      tab 名要完全一樣：中文 / 英文 / 數學 / 科學 / 人文
//   2. 檔案 → 共用 → 發佈到網絡 → 選「CSV」
//   3. 把 ID 貼落下面 SHEET.id（網址中 /d/ 與 /edit 之間那串）
//   4. 重新載入遊戲。連得上就用 Sheet，連不上就用本機題庫，唔會白畫面。
//
//  注意：發佈後的 Sheet 是「公開可讀」。唔好放學生姓名。
// ══════════════════════════════════════════════════════════════
import { QUESTIONS as MATH_Q, UNITS as MATH_U, BY_ID as MATH_BYID } from '../data/questions.js';
import { SEEDS } from '../data/bank/seeds.js';
import { EDB } from '../data/bank/edb.js';

export const SHEET = {
  // 例：id: '1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789'
  // 或者直接貼整條「發佈到網絡」的 CSV 網址模板，用 {sheet} 代表工作表名：
  //   id: 'https://docs.google.com/spreadsheets/d/e/2PACX-xxx/pub?gid=0&single=true&output=csv'
  id: '',
  tabs: { chi: '中文', eng: '英文', mat: '數學', sci: '科學', hum: '人文' },
};

// ── 老師的 Sheet ID 存在瀏覽器，不用改程式 ─────────────────
// 開 bank.html 貼上連結即可。這行必須在 SHEET 宣告之後。
export const SHEET_KEY = 'ls.sheetId';
try {
  const saved = localStorage.getItem(SHEET_KEY);
  if (saved) SHEET.id = saved;
} catch (e) { /* 無痕模式等情況，當作冇存過 */ }

export function savedSheetId() {
  try { return localStorage.getItem(SHEET_KEY) || ''; } catch (e) { return ''; }
}

export function saveSheetId(id) {
  SHEET.id = (id || '').trim();
  try { localStorage.setItem(SHEET_KEY, SHEET.id); } catch (e) { /* ignore */ }
  return SHEET.id;
}

// 範本（7 欄）：複製去 Google Sheet 第一行即可
// Excel 會把 9/4 當成日期，前後加 ="" 可以保留原樣
export const SAMPLE_CSV =
  '課題,題目,正確答案,錯答1,錯答2,錯答3,解釋\n' +
  '乘除法,7 × 8 = ?,56,54,63,48,7×8 可以想成 7×4 再乘 2\n' +
  '分數,2/5 + 1/5 = ?,3/5,3/10,2/6,1/5,分母相同，分子相加，分母不變\n' +
  '面積,長 6cm、寬 4cm 的長方形面積是多少？,24 cm²,10 cm²,20 cm²,48 cm²,長 × 寬 = 6 × 4\n';

// ── 由 Sheet 建出來的題庫會蓋過這裡 ──────────────────────────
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

const MAP_BANK = {
  forest: 'p1',  castle: 'p1',  lava: 'p1',     // 一年級
  ice:    'p2',  desert: 'p2',  abyss: 'p2',    // 二年級
  lower:  'p13',                                // 初小 P1–P3
  upper:  'p46',                                // 高小 P4–P6
  whole:  'p16',                                // 全校 P1–P6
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

export { MAP_BANK };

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

// Excel 會把 =\"9/4\" 當成保護格式，要拆返開
function unwrap(c) { return c.replace(/^=\s*"(.*)"$/, '$1').trim(); }

// 支援引號、欄內逗號、欄內換行、"" 轉義
function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; }
        else q = false;
      } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function rowsToQuestions(rows, prefix) {
  const out = [];
  for (const raw of rows) {
    const r = raw.map(unwrap);
    if (!r.length || !r.some(c => c)) continue;
    // 略過標題行 / 提示行
    if (/題目/.test(r.join('')) && /正確/.test(r.join(''))) continue;
    if (r[0] && r[0].indexOf('※') === 0) continue;
    if (r.length < 5 || !r[0] || !r[1] || !r[2]) continue;

    const unit = r[0];
    const q = r[1];
    const correct = r[2];
    const wrongs = r.slice(3, 7).filter(Boolean);
    if (!unit || !q || !correct || !wrongs.length) continue;

    const id = prefix + '-' + hash(q + '|' + correct);
    const options = [correct, ...wrongs];
    while (options.length < 4) options.push('以上皆不是');

    // 打散：由 hash 決定轉幾格，令正確答案唔會永遠排第一
    const shift = parseInt(hash(id).slice(-2), 36) % options.length;
    const a = options.slice(-shift).concat(options.slice(0, -shift));

    out.push({ id, unit, lv: 1, q, a, k: shift, why: r[7] || '' });
  }
  return out;
}

function csvUrl(tab, id = SHEET.id) {
  if (/^https?:\/\//i.test(id)) {
    return id.indexOf('{sheet}') >= 0
      ? id.replace('{sheet}', encodeURIComponent(tab))
      : id;
  }
  return 'https://docs.google.com/spreadsheets/d/' + id +
    '/gviz/tq?tqx=out:csv&sheet=' + encodeURIComponent(tab);
}

// 給 bank.html 用：只預覽，不覆蓋現有題庫
// 回傳 [{ key, tab, count, sample, ok, error }]
export async function previewSheet(id) {
  const out = [];
  for (const [key, tab] of Object.entries(SHEET.tabs)) {
    try {
      const res = await fetch(csvUrl(tab, id), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status + '（檢查「任何人連結」權限）');
      const list = rowsToQuestions(parseCSV(await res.text()), key);
      out.push({ key, tab, count: list.length, sample: list[0] ? list[0].q : '', ok: list.length > 0 });
    } catch (e) {
      out.push({ key, tab, count: 0, ok: false, error: e.message });
    }
  }
  return out;
}

// 回傳 { ok: [...], failed: [...] }；任何一科失敗都只影響該科
export async function loadFromSheets() {
  const report = { ok: [], failed: [] };
  if (!SHEET.id) return report;

  await Promise.all(Object.entries(SHEET.tabs).map(async ([key, tab]) => {
    try {
      const res = await fetch(csvUrl(tab), { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const list = rowsToQuestions(parseCSV(await res.text()), key);
      if (!list.length) throw new Error('讀不到題目（檢查欄位）');
      setBank(key, list, null, 'sheet');
      report.ok.push(key + '(' + list.length + ')');
    } catch (err) {
      report.failed.push(key + ': ' + err.message);
    }
  }));
  return report;
}
