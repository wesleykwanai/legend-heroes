// ══════════════════════════════════════════════════════════════
//  出怪表。每個階段：
//    t     ：開始秒數
//    rate  ：每秒主動出幾隻（節奏）
//    min   ：場上最少要保持幾隻活怪 ← 這是「壓力」的主旋鈕
//    mobs  ：出邊幾種
//
//  ★ 為何需要 min：只有 rate 的話，玩家殺得比出得快 → 畫面清空 →
//    冇壓力、唔需要移動。Vampire Survivors 的做法是「低於 min 就快速補」，
//    令場上密度永遠維持，玩家必須清場才活得下去。
//    rate 低 + min 高 = 玩家追著打；rate 高 + min 低 = 源源不絕。
// ══════════════════════════════════════════════════════════════
export const WAVES = [
  { t: 0,   rate: 1.4, min: 8,   mobs: ['blob'] },
  { t: 25,  rate: 2.2, min: 16,  mobs: ['blob', 'bat', 'worm'] },
  { t: 55,  rate: 3.4, min: 28,  mobs: ['blob', 'bat', 'sprout', 'paper'] },
  { t: 85,  rate: 4.3, min: 42,  mobs: ['bat', 'sprout', 'pirate', 'ink'] },
  { t: 115, rate: 5.0, min: 58,  mobs: ['sprout', 'beetle', 'zombie', 'spider'] },
  { t: 150, rate: 5.7, min: 76,  mobs: ['beetle', 'wisp', 'dragonling', 'spike', 'feather'] },
  { t: 185, rate: 6.4, min: 95,  mobs: ['wisp', 'crab', 'ghost', 'pirate', 'tesla', 'bottle'] },
  { t: 220, rate: 7.1, min: 115, mobs: ['crab', 'ghost', 'zombie', 'dragonling', 'ink', 'spider', 'fungus'] },
  { t: 260, rate: 8.2, min: 140, mobs: ['ghost', 'slime', 'brute', 'dragonling', 'spike', 'tesla', 'pot', 'terracotta'] },
  { t: 290, rate: 8.8, min: 165, mobs: ['ghost', 'slime', 'brute', 'tesla', 'spike', 'paper', 'worm', 'kite'] },
];
