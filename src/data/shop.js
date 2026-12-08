// 知識碎片商店：跨局永久升級。
//
// 為甚麼要有這個：
//   一局 5 分鐘，輸了會覺得「白玩」。碎片把失敗變成投資，
//   學生會為了買下一級而再開一局 —— 這是最溫和的自願重複練習。
//
// ★ 想加升級項目：抄一個最像的，改 name / desc / max / cost / apply。
// ★ apply(g, lv) 只可以改 g.base，因為 recomputeStats() 會重算 mods，
//   寫進 mods 的加成會被洗掉。
export const SHOP = {
  blade: {
    name: '劍刃碎片', icon: '⚔', max: 5,
    desc: '級級 +4% 攻擊力',
    cost: lv => 40 + lv * 30,
    apply: (g, lv) => { g.base.atk *= 1 + 0.04 * lv; },
  },
  heart: {
    name: '生命碎片', icon: '❤', max: 5,
    desc: '級級 +6% 最大生命',
    cost: lv => 40 + lv * 30,
    apply: (g, lv) => { g.base.hp *= 1 + 0.06 * lv; },
  },
  boot: {
    name: '疾行碎片', icon: '👟', max: 4,
    desc: '級級 +3% 移動速度',
    cost: lv => 45 + lv * 35,
    apply: (g, lv) => { g.base.speed *= 1 + 0.03 * lv; },
  },
  spring: {
    name: '回春碎片', icon: '♻', max: 4,
    desc: '級級級秒多回復 0.3 HP',
    cost: lv => 55 + lv * 45,
    apply: (g, lv) => { g.base.regen = (g.base.regen || 0) + 0.3 * lv; },
  },
};

// 一場賺多少碎片：級 5 隻怪 1 塊，王額外多。
export const shardsFor = (kills, bossKills) => Math.floor(kills / 5) + (bossKills || 0) * 8;

export function applyShop(game) {
  const owned = (game.shopOwned) || {};
  for (const [k, def] of Object.entries(SHOP)) {
    const lv = owned[k] || 0;
    if (lv > 0 && def.apply) def.apply(game, lv);
  }
}
