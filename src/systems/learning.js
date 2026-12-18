// ══════════════════════════════════════════════════════════════
//  學習引擎：把每次答題結果變成「錯題簿 + 間隔重複」排程。
//
//  原理（Leitner 盒子）：
//    每條題目有一個 box 0–4。
//      答對 → box +1（唔會再問得咁密）
//      答錯 → box 返去 0（短期內一定會再見到它）
//    出題時優先抽「夠期要複習」的題目，而且 box 越細越優先。
//    這樣學生自然會集中練自己未掌握的地方，而唔需要老師手動篩。
//
//  所有資料存 localStorage；每個學生分開一份。
// ══════════════════════════════════════════════════════════════
import { getBank } from './bank.js';

// 當前科目題庫（由 GameScene 於開局時設定）
let bankKey = 'mat';
export function setBank(key) { if (key) bankKey = key; }
export function currentBank() { return getBank(bankKey); }
function B() {
  const b = getBank(bankKey);
  // 該科目題庫空了（或其他科目的地圖）→ 用數學題庫頂住，絕不出空白畫面
  return b && b.list && b.list.length ? b : getBank('mat');
}

const KEY = 'learn_survivor_progress_v1';
const GAP = [2, 3, 6, 12, 24];   // box 0..4：相隔幾多次出題機會就再抽

let cache = null;

// ★ 一局之內唔可以重複出題：用一個「本局已出過」集合。
//   300 條題目抽 10 次本來都唔應該撞（生日悖論下約 15%），但如果地圖只用某一單元
//   （例如只得 12 條），隨機抽就一定會撞。這個集合把「本局重複」直接歸零。
const runSeen = new Set();
export function beginRun() { runSeen.clear(); }
export function runSeenSet() { return runSeen; }

function blank() { return { served: 0, items: {} }; }

function read() {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && raw.students && raw.current && raw.students[raw.current]) cache = raw;
  } catch { /* 壞檔就重新開始 */ }
  if (!cache) cache = { current: '學生', students: { '學生': blank() } };
  return cache;
}

function write() {
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* 私隱模式會失敗 */ }
}

function me() { const r = read(); return r.students[r.current]; }
function rand(a) { return a[(Math.random() * a.length) | 0]; }

export const learn = {
  // ── 學生管理 ────────────────────────────────────────────────
  get student() { return read().current; },
  students() { return Object.keys(read().students); },

  setStudent(name) {
    const n = String(name || '').trim().slice(0, 12);
    if (!n) return;
    const r = read();
    if (!r.students[n]) r.students[n] = blank();
    r.current = n;
    write();
  },

  reset() {
    const r = read();
    r.students[r.current] = blank();
    write();
  },

  // ── 出題 ────────────────────────────────────────────────────
  // units：只出這些學習單位的題（空 = 全部）
  pick(units) {
    const st = me();
    let pool = B().list.filter(q => !units || !units.length || units.includes(q.unit));
    if (!pool.length) return null;

    // 隱藏式難度：吃力時只出淺題，順手時推去深題；該難度冇題就用回全部
    const mom = this.momentum();
    if (mom < 0) {
      const easy = pool.filter(q => (q.lv || 1) <= 2);
      if (easy.length) pool = easy;
    } else if (mom > 0) {
      const hard = pool.filter(q => (q.lv || 1) >= 2);
      if (hard.length) pool = hard;
    }

    // ★ 本局未出過的題才可出（用戶 m13520：一局之內每題只出一次，任何地圖／模式都係）
    const unseen = pool.filter(q => !runSeen.has(q.id));
    if (!unseen.length) return null;     // 這組題已出完 → 唔重複，交返 null 給 caller 處理
    pool = unseen;

    const due = [], fresh = [], rest = [];
    for (const q of pool) {
      const r = st.items[q.id];
      if (!r) { fresh.push(q); continue; }
      const gap = GAP[Math.min(r.box, GAP.length - 1)];
      if (st.served - r.lastAt >= gap) due.push({ q, box: r.box });
      else rest.push(q);
    }

    // C2 錯題復仇：答錯過而且之後未答對的題，排在最前。
    // 理由：溫習效果最大的就是把錯過的題再答一次並答對，
    // 比單純「盒數低」的間隔重複更直接。
    const retry = due.filter(d => {
      const r = st.items[d.q.id];
      return r && r.no > 0 && r.streak === 0;
    });
    if (retry.length) return retry[(Math.random() * retry.length) | 0].q;

    if (due.length) {
      due.sort((a, b) => a.box - b.box);            // 錯得最多嘅先出
      const lowest = due[0].box;
      return rand(due.filter(d => d.box === lowest)).q;
    }
    if (fresh.length) return rand(fresh);           // 未見過嘅題
    return rand(rest.length ? rest : pool);         // 全部剛問過，隨機
  },

  // 只把那條題目標記為「本局已用」，不改動學習統計
  reserve(id) { if (id) runSeen.add(id); },

  // 記錄一次作答（correct = true/false）
  record(id, correct) {
    const st = me();
    st.served++;
    runSeen.add(id);
    const r = st.items[id] || (st.items[id] = { box: 0, ok: 0, no: 0, streak: 0, lastAt: 0 });
    r.lastAt = st.served;
    if (correct) {
      r.ok++;
      r.streak++;
      r.box = Math.min(4, r.box + 1);
      // 追蹤題型答對數（形態技能解鎖用）
      const q = B().byId[id];
      if (q && q.unit) {
        const uc = st.unitCorrect || (st.unitCorrect = {});
        uc[q.unit] = (uc[q.unit] || 0) + 1;
      }
    } else {
      r.no++;
      r.streak = 0;
      r.box = 0;
    }
    // 最近 8 題的對錯：只用作偷偷調難度，唔會顯示給學生看
    const rec = st.recent || (st.recent = []);
    rec.push(correct ? 1 : 0);
    while (rec.length > 8) rec.shift();
    write();
    return r;
  },

  // 最近的表現：-1 = 吃力（調淡）、0 = 正常、+1 = 輕松（調濃）
  momentum() {
    const rec = me().recent || [];
    if (rec.length < 4) return 0;              // 題數太少唔估
    const hit = rec.reduce((a, b) => a + b, 0) / rec.length;
    if (hit >= 0.8) return 1;
    if (hit <= 0.4) return -1;
    return 0;
  },

  // 某題型答對了幾題（形態技能解鎖用）
  unitCorrect(unit) {
    const uc = me().unitCorrect || {};
    return uc[unit] || 0;
  },

  // 某題目前的掌握度 0–1
  boxOf(id) {
    const r = me().items[id];
    return r ? r.box / 4 : 0;
  },

  // ── 統計 ────────────────────────────────────────────────────
  stats() {
    const st = me();
    let ok = 0, no = 0, mastered = 0, seen = 0;
    for (const r of Object.values(st.items)) {
      ok += r.ok; no += r.no; seen++;
      if (r.box >= 4) mastered++;
    }
    const asked = ok + no;
    return {
      asked, ok, no, seen, mastered,
      total: B().list.length,
      rate: asked ? Math.round((ok / asked) * 100) : 0,
    };
  },

  // 每個學習單元的掌握度，方便老師一眼看到弱項
  mastery() {
    const st = me();
    const out = [];
    for (const [unit, label] of Object.entries(B().units)) {
      const qs = B().list.filter(q => q.unit === unit);
      let sum = 0, n = 0;
      for (const q of qs) {
        const r = st.items[q.id];
        if (!r) continue;
        sum += r.box / 4;
        n++;
      }
      if (n) out.push({ unit, label, pct: Math.round((sum / n) * 100), n, of: qs.length });
    }
    return out.sort((a, b) => a.pct - b.pct);
  },

  // 錯題簿：仍然未掌握（box < 4）而且答錯過嘅題
  errors() {
    const st = me();
    return Object.entries(st.items)
      .filter(([, r]) => r.no > 0 && r.box < 4)
      .map(([id, r]) => ({ q: B().byId[id], r }))
      .filter(x => x.q)
      .sort((a, b) => b.r.no - a.r.no);
  },

  // 給老師 / 學生睇的文字報告（可以直接貼去 Word 或電郵）
  report() {
    const s = this.stats();
    const m = this.mastery();
    const e = this.errors();

    const lines = [
      `學生：${this.student}`,
      `答題 ${s.asked} 次，答對 ${s.ok} 次，正確率 ${s.rate}%`,
      `已掌握題目 ${s.mastered} / ${s.total}`,
      '',
      '── 各單元掌握度（由弱到強）──',
      ...m.map(x => `${x.label}：${x.pct}%（做過 ${x.n} / ${x.of} 題）`),
      '',
      '── 錯題簿（要重練）──',
      ...(e.length
        ? e.slice(0, 30).map(({ q, r }) =>
          `[${B().units[q.unit] || q.unit}] ${q.q}　答對答案：${q.a[q.k]}（錯了 ${r.no} 次）`)
        : ['（暫時沒有錯題，很好！）']),
    ];
    return lines.join('\n');
  },
};
