import { EDB } from './src/data/bank/edb.js';

// 只驗「純算式」題：q 裡面有可解析的算式，答案就一定算得出來。
// 這係唯一可以唔靠人手、獨立驗 k 是否正確的方法。
const op = { '+': (a, b) => a + b, '−': (a, b) => a - b, '-': (a, b) => a - b, '×': (a, b) => a * b, '*': (a, b) => a * b, '÷': (a, b) => a / b, '/': (a, b) => a / b };
const num = s => Number(String(s).replace(/[^\d.\-]/g, ''));

let checked = 0, ok = 0;
const wrong = [];
const skipped = {};

for (const [g, list] of Object.entries(EDB)) {
  for (const q of list) {
    const text = String(q.q);
    // 拆做「數字 運算符 數字 [運算符 數字...] = ___」
    const m = text.match(/^[^\d]*([\d.]+(?:\s*[+\-−×÷*/]\s*[\d.]+)+)\s*(?:=|=|＝)\s*(?:\?|___|＿+|…+)?/);
    if (!m) { skipped[g] = (skipped[g] || 0) + 1; continue; }
    const expr = m[1].replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
    let val;
    try {
      // 只接受純數字與 + - * / 的算式，其他一律跳過
      if (!/^[\d.\s+\-*/]+$/.test(expr)) { skipped[g] = (skipped[g] || 0) + 1; continue; }
      // eslint-disable-next-line no-new-func
      val = Function('"use strict";return (' + expr + ')')();
    } catch { skipped[g] = (skipped[g] || 0) + 1; continue; }
    if (!Number.isFinite(val)) { skipped[g] = (skipped[g] || 0) + 1; continue; }

    checked++;
    const given = num(q.a[q.k]);
    // 分數／除不盡／有餘數的題目唔可以用浮點比
    if (Math.abs(given - val) < 1e-6) ok++;
    else wrong.push({ g, id: q.id, q: q.q, k: q.k, a: q.a, expect: val, given });
  }
}

console.log(`可算題 ${checked}｜k 正確 ${ok}｜錯 ${wrong.length}`);
for (const w of wrong.slice(0, 25)) {
  console.log(`  ${w.id} ${w.q} → a[${w.k}]="${w.given}" 應為 ${w.expect}  [${w.a.join(' / ')}]`);
}
if (wrong.length > 25) console.log(`  …其餘 ${wrong.length - 25} 條`);
