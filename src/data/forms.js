// ══════════════════════════════════════════════════════════════
//  形態技能：每個職業 1 個「改變手感」的技能。
//  解鎖條件：答對 N 題某類題（見 unlock 欄）。
//  ★ 名字是暫定的，用戶可以改。
// ══════════════════════════════════════════════════════════════

export const FORMS = {
  swordsman: {
    key: 'cleave',
    name: '三連斬',           // 用戶選的
    desc: '每第 3 下斬擊變成橫掃，打中的敵人被震退',
    unlock: { unit: 'mul', n: 3 },   // 答對 3 題乘法
    effect: 'cleave',
  },
  warrior: {
    key: 'quake',
    name: '地裂',             // 暫定，可改
    desc: '每第 5 下攻擊震飛周圍所有敵人',
    unlock: { unit: 'add', n: 3 },   // 答對 3 題加法
    effect: 'quake',
  },
  archer: {
    key: 'split',
    name: '散射',             // 用戶選的
    desc: '箭矢命中後分裂成 3 支小箭',
    unlock: { unit: 'div', n: 3 },   // 答對 3 題除法
    effect: 'split',
  },
  hunter: {
    key: 'chain',
    name: '連鎖矛',           // 暫定，可改
    desc: '投矛命中後跳向附近另圈個敵人',
    unlock: { unit: 'frac', n: 3 },  // 答對 3 題分數
    effect: 'chain',
  },
  wizard: {
    key: 'blast',
    name: '烈焰爆',           // 用戶選的
    desc: '火球落地時爆炸，範圍傷害',
    unlock: { unit: 'mul', n: 3 },   // 答對 3 題乘法
    effect: 'blast',
  },
  healer: {
    key: 'pulse',
    name: '聖環',             // 暫定，可改
    desc: '每 8 秒放出守護波，同時傷害周圍敵人',
    unlock: { unit: 'add', n: 3 },   // 答對 3 題加法
    effect: 'pulse',
  },
};

// 取得某職業的形態技能
export function getForm(jobKey) {
  return FORMS[jobKey] || null;
}
