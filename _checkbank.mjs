import { EDB } from './src/data/bank/edb.js';
import { SEEDS } from './src/data/bank/seeds.js';

const bad = { empty: [], kOOR: [], wMismatch: [], optMismatch: [], dup: [], noWhy: [] };
let n = 0;
const seen = new Set();

for (const [g, list] of Object.entries(EDB)) {
  for (const q of list) {
    n++;
    if (seen.has(q.q)) bad.dup.push(`${g} ${q.id} ${q.q}`);
    seen.add(q.q);
    if (!Array.isArray(q.a) || q.a.length !== 4) { bad.optMismatch.push(`${g} ${q.id} a.length=${q.a && q.a.length}`); continue; }
    if (q.k < 0 || q.k > 3) { bad.kOOR.push(`${g} ${q.id} k=${q.k}`); continue; }
    if (!Array.isArray(q.w) || q.w.length !== 4) bad.optMismatch.push(`${g} ${q.id} w.length=${q.w && q.w.length}`);
    if (q.w && q.w[q.k] !== '') bad.wMismatch.push(`${g} ${q.id} k=${q.k} → a[k]="${q.a[q.k]}" w[k]="${q.w[q.k]}"`);
    const blanks = q.w ? q.w.filter(x => x === '').length : -1;
    if (blanks === 0 && q.w && q.w.length === 4) bad.noWhy.push(`${g} ${q.id} 冇空白位 w=${JSON.stringify(q.w)}`);
  }
}

let sn = 0;
const seedList = Array.isArray(SEEDS) ? SEEDS : (SEEDS && SEEDS.list) || [];
for (const q of seedList) {
  sn++;
  if (q.k < 0 || q.k > 3) bad.kOOR.push(`SEED ${q.id} k=${q.k}`);
}

const show = (k, v) => `${k.padEnd(14)} ${v.length}${v.length ? '\n   ' + v.slice(0, 6).join('\n   ') : ''}`;
console.log(`EDB 題數 ${n}｜種子 ${sn}`);
console.log(show('k 越界', bad.kOOR));
console.log(show('w[k] 唔係空', bad.wMismatch));
console.log(show('選項數唔對', bad.optMismatch));
console.log(show('冇空白回饋', bad.noWhy));
console.log(show('重複題目', bad.dup));
