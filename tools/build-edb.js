// tools/build-edb.js — 把小學數學題庫轉成遊戲用的 bank 模組
// 用法：node tools/build-edb.js
//
// 來源：C:\Users\kth\Documents\concept\math-question-base\data\session_*.json
// 輸出：src/data/bank/edb.js
//
// 只保留遊戲會顯示的欄位。unit / unit_name / skill 這類課程代碼一律丟掉，
// 學生在遊戲裡不會看到 4N7 這種東西。

const fs = require('fs');
const path = require('path');

const SRC = 'C:/Users/kth/Documents/concept/math-question-base/data';
const OUT = path.join(__dirname, '..', 'src', 'data', 'bank', 'edb.js');

// 地圖 → 用哪一份題庫
const MAPS = {
  p1:  'session_P1.json',
  p2:  'session_P2.json',
  p13: 'session_P1-3.json',
  p46: 'session_P4-6.json',
  p16: 'session_P1-6.json',
};

// 注意：除了 \n，還要清掉 U+2028 / U+2029（JS 會當它們是換行，直接炸字串）
const esc = s => String(s == null ? '' : s)
  .replace(/\\/g, '\\\\')
  .replace(/'/g, "\\'")
  .replace(/[\r\n\u2028\u2029\t]+/g, ' ')
  .replace(/\u00a0/g, ' ');

const lines = [];
let total = 0;
const counts = {};

for (const [bankKey, file] of Object.entries(MAPS)) {
  const full = path.join(SRC, file);
  if (!fs.existsSync(full)) { console.error('MISSING ' + full); continue; }

  const raw = JSON.parse(fs.readFileSync(full, 'utf8'));
  const list = Array.isArray(raw) ? raw : (raw.items || raw.questions || []);

  const qs = [];
  for (const q of list) {
    if (!q || !q.stem || !Array.isArray(q.options) || q.options.length < 2) continue;
    const opts = q.options;
    const k = opts.findIndex(o => o.ok);
    if (k < 0) continue;                       // 沒有正確答案就丟
    const a = opts.map(o => String(o.text == null ? '' : o.text));
    const w = opts.map(o => String(o.why == null ? '' : o.why));
    qs.push({ id: q.id, q: q.stem, a, k, w, e: q.solution || '', lv: q.level || '' });
  }

  counts[bankKey] = qs.length;
  total += qs.length;
  lines.push(`  ${bankKey}: [`);
  for (const q of qs) {
    lines.push(
      `    { id: '${esc(q.id)}', lv: '${esc(q.lv)}', q: '${esc(q.q)}',` +
      ` a: [${q.a.map(x => `'${esc(x)}'`).join(', ')}], k: ${q.k},` +
      ` w: [${q.w.map(x => `'${esc(x)}'`).join(', ')}], e: '${esc(q.e)}' },`
    );
  }
  lines.push('  ],');
}

const head = [
  '// 由 tools/build-edb.js 自動產生，請勿手改。',
  '// 資料來源：math-question-base（小學數學題庫）',
  '// 每題：q=題目 a=四個選項 k=正確選項索引 w=各選項錯因 e=解說 lv=難度',
  `export const EDB = {`,
].join('\n');

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, head + '\n' + lines.join('\n') + '\n};\n', 'utf8');

const kb = Math.round(fs.statSync(OUT).size / 1024);
console.log('寫出 ' + OUT);
console.log('共 ' + total + ' 題  (' + kb + ' KB)');
for (const [k, n] of Object.entries(counts)) console.log('  ' + k.padEnd(5) + n);

// 自我檢查：抽第一題印出來看格式對不對
const probe = JSON.parse(fs.readFileSync(path.join(SRC, 'session_P1.json'), 'utf8'));
const check = (probe.items || probe)[0];
if (check) {
  console.log('\n抽樣檢查（P1 第一題）:');
  console.log('  題目  : ' + check.stem);
  console.log('  選項  : ' + check.options.map(o => (o.ok ? '✔' : ' ') + o.text).join('  '));
  console.log('  解說  : ' + check.solution);
  const wrong = check.options.find(o => !o.ok);
  console.log('  錯因  : ' + (wrong ? wrong.why : '(none)'));
} else {
  console.log('\n[!] 抽樣失敗：找不到 items[0]');
  process.exitCode = 1;
}
if (total === 0) { console.log('[!] 總題數為 0，轉換失敗'); process.exitCode = 1; }
