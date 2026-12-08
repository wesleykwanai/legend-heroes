// tools/build-edb.js — 把小學數學題庫轉成遊戲用的 bank 模組
// 用法：node tools/build-edb.js
//
// 來源：C:/Users/kth/Documents/concept/math-question-base/data/session_P1..P6.json
// 輸出：src/data/bank/edb.js
//
// 輸出四組 key：
//   p1..p6           單一年級（各 300 題）
//   p13  = P1–P3     初小
//   p46  = P4–P6     高小
//   p16  = P1–P6     全校
// 後三個是合併檔，bank.js 的 MAP_BANK 靠它們指地圖。

const fs = require('fs');
const path = require('path');

const SRC = 'C:/Users/kth/Documents/concept/math-question-base/data';
const OUT = path.join(__dirname, '..', 'src', 'data', 'bank', 'edb.js');

const esc = s => String(s == null ? '' : s)
  .replace(/\\/g, '\\\\')
  .replace(/'/g, "\\'")
  .replace(/[\r\n\u2028\u2029\t]+/g, ' ')
  .replace(/\u00a0/g, ' ');

// ── 1. 讀入各年級 ──────────────────────────────────────────
const byGrade = {};   // 1..6 -> [q, ...]
const unitOf = {};    // 1..6 -> Map<unit_name, count>

for (const g of [1, 2, 3, 4, 5, 6]) {
  const full = path.join(SRC, `session_P${g}.json`);
  if (!fs.existsSync(full)) { console.error('MISSING ' + full); continue; }

  const raw = JSON.parse(fs.readFileSync(full, 'utf8'));
  const list = Array.isArray(raw) ? raw : (raw.items || raw.questions || []);
  const qs = [];
  const cnt = new Map();

  for (const q of list) {
    if (!q || !q.stem || !Array.isArray(q.options) || q.options.length < 2) continue;
    const k = q.options.findIndex(o => o.ok);
    if (k < 0) continue;

    const u = String(q.unit_name || q.skill || '未分類');
    cnt.set(u, (cnt.get(u) || 0) + 1);

    qs.push({
      id: q.id,
      lv: q.level || '',
      u,
      q: q.stem,
      a: q.options.map(o => String(o.text == null ? '' : o.text)),
      k,
      w: q.options.map(o => String(o.why == null ? '' : o.why)),
      e: q.solution || '',
    });
  }

  byGrade[g] = qs;
  unitOf[g] = cnt;
  console.log(`P${g}: ${qs.length} 題, ${cnt.size} 個單元`);
}

// ── 2. 只存單一年級，合併檔由 bank.js 在執行時自己砌（避免重複儲存）──
const banks = {};
for (const g of [1, 2, 3, 4, 5, 6]) banks['p' + g] = byGrade[g] || [];

// ── 3. 輸出 ────────────────────────────────────────────────
const rows = [];
let total = 0;
for (const [key, list] of Object.entries(banks)) {
  total += list.length;
  rows.push(`  ${key}: [`);
  for (const q of list) {
    rows.push(
      `    { id: '${esc(q.id)}', lv: '${esc(q.lv)}', u: '${esc(q.u)}', q: '${esc(q.q)}',` +
      ` a: [${q.a.map(x => `'${esc(x)}'`).join(', ')}], k: ${q.k},` +
      ` w: [${q.w.map(x => `'${esc(x)}'`).join(', ')}], e: '${esc(q.e)}' },`
    );
  }
  rows.push('  ],');
}

const unitLines = Object.entries(unitOf).map(([g, cnt]) =>
  `  ${g}: [${[...cnt.entries()].sort((a, b) => b[1] - a[1])
    .map(([u, n]) => `{ u: '${esc(u)}', n: ${n} }`).join(', ')}],`
);

const body = [
  '// 由 tools/build-edb.js 自動產生，請勿手改。',
  '// 資料來源：math-question-base（小學數學題庫 P1–P6）',
  '// 每題：u=單元名 q=題目 a=選項 k=正確索引 w=各選項錯因 e=解說 lv=難度',
  'export const EDB = {',
  rows.join('\n'),
  '};',
  '',
  '// 年級 → 該年級實際有題目的單元（題數由多到少）',
  'export const EDB_UNITS = {',
  unitLines.join('\n'),
  '};',
  '',
].join('\n');

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, body, 'utf8');

console.log(`\n寫出 ${OUT}`);
console.log(`共 ${total} 題（只計單一年級，合併檔由 bank.js 執行時產生）  檔案 ${Math.round(fs.statSync(OUT).size / 1024)} KB`);
console.log('bank keys: ' + Object.keys(banks).map(k => `${k}=${banks[k].length}`).join('  '));
if (total === 0) { console.log('[!] 0 題，轉換失敗'); process.exitCode = 1; }
