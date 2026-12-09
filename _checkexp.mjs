import { EDB } from './src/data/bank/edb.js';

// 第二重獨立驗證：edb.js 每題的 e（解釋）通常會在最後講出答案，
// 例如「2 + 14 = 16，所以答案是 14」。把 e 裡面講的答案抽出來同 a[k] 比對。
// 呢個驗證唔用 k、唔用 w，係完全獨立嘅一條線。
const pats = [
  /(?:答案|答|結果|即|應該|等於)\s*(?:是|係|為|：|:)?\s*([^\s，。、；;！!]+)/g,
  /(?:所以|因此|故此)\s*([^\s，。、；;！!]+)/g,
];

const norm = s => String(s).replace(/[\s　]/g, '').replace(/[，。、；;！!?？]/g, '');
let cross = 0, agree = 0, disagree = [];
let noExp = 0;

for (const [g, list] of Object.entries(EDB)) {
  for (const q of list) {
    const e = q.e || '';
    if (!e) { noExp++; continue; }
    const want = norm(q.a[q.k]);
    // 由尾向前找，因為解釋通常最後才講答案
    let found = null;
    for (const s of e.split(/[，。；;、]/).reverse()) {
      const m = s.match(/(?:答案|所以|即|等於|就是|係)\s*(?:是|係|為|：|:)?\s*(.+)$/);
      if (m) { found = norm(m[1]).replace(/^(?:答案)?(?:是|係|為|就是|即|等於)/, '').replace(/^[^\d\u4e00-\u9fff]+/, ''); break; }
    }
    if (!found) continue;
    cross++;
    if (found.includes(want) || want.includes(found)) agree++;
    else disagree.push({ g, id: q.id, q: q.q, a: q.a, k: q.k, kText: q.a[q.k], fromE: found, e });
  }
}

console.log(`有解釋但抽唔到答案：${noExp}｜抽到答案：${cross}｜同 k 一致：${agree}｜矛盾：${disagree.length}`);
for (const d of disagree.slice(0, 20)) {
  console.log(`  ${d.id} ${d.q}\n     a=[${d.a.join(' | ')}]  k=${d.k}→"${d.kText}"  解釋講「${d.fromE}」\n     e=${d.e}`);
}
