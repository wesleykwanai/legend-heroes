// ══════════════════════════════════════════════════════════════
//  RO 風格角色實驗 —— 劍士（Lord Knight 氣質）
//  72 × 96 畫布，3.7 頭身，分層裝備，選擇性描邊，5 階明暗
//
//  同舊版的分別（這正是「kid size」的真正成因）：
//   舊：48×56，2.5 頭身，一個色塊身體，全周 1px 近黑描邊，3 階
//   新：72×96，3.7 頭身，每個裝備獨立剪影，描邊=部位深階（受光邊不描），5 階
// ══════════════════════════════════════════════════════════════

const C = {
  steelD: 0x272d3c, steel: 0x515b71, steelL: 0x8794ad, steelH: 0xc2cee2, steelW: 0xeff4ff,
  leaD: 0x36240f, lea: 0x6b4a2a, leaL: 0xa17a4b,
  clothD: 0x4e1119, cloth: 0x8a2230, clothL: 0xc04052,
  skinD: 0xa96b46, skin: 0xe2aa80, skinL: 0xf8d4b2,
  hair: 0xc9902f, hairD: 0x8a5f18, hairL: 0xf0c257,
  goldD: 0x7a5f1d, gold: 0xc9a03c, goldL: 0xf3d67a,
  capeD: 0x340910, cape: 0x6d1622, capeL: 0x9c2635,
  bladeW: 0xf6faff, blade: 0xaab7d0, bladeD: 0x5d687e,
  eye: 0x1a1f2e, eyeL: 0x6fd8ff,
};

export const RO_W = 72;
export const RO_H = 96;
export const RO_FRAMES = 4;

export function buildROHero(scene) {
  const key = 'ro_warrior';
  if (scene.textures.exists(key)) scene.textures.remove(key);

  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  for (let f = 0; f < RO_FRAMES; f++) drawFrame(g, f * RO_W, f);
  g.generateTexture(key, RO_W * RO_FRAMES, RO_H);
  g.destroy();
  return key;
}

// ── 工具 ─────────────────────────────────────────────
const mk = (g, ox) => {
  let X = ox;
  const api = {
    set x(v) { X = v; },
    get x() { return X; },
    r(x, y, w, h, c) { g.fillStyle(c, 1); g.fillRect(Math.round(X + x), Math.round(y), w, h); },
    p(x, y, c) { g.fillStyle(c, 1); g.fillRect(Math.round(X + x), Math.round(y), 1, 1); },
    // 選擇性描邊：只在「下／右」邊描，受光邊留白 —— RO 的關鍵手法
    shadeEdge(x, y, w, h, c) {
      g.fillStyle(c, 1);
      g.fillRect(Math.round(X + x), Math.round(y + h - 1), w, 1);
      g.fillRect(Math.round(X + x + w - 1), Math.round(y + 1), 1, h - 1);
    },
    ell(cx, cy, rx, ry, c) {
      g.fillStyle(c, 1);
      for (let j = -ry; j <= ry; j++) {
        const t = 1 - (j * j) / (ry * ry);
        if (t <= 0) continue;
        const ww = Math.round(rx * Math.sqrt(t));
        g.fillRect(Math.round(X + cx - ww), Math.round(cy + j), ww * 2 + 1, 1);
      }
    },
  };
  return api;
};

// ── 主繪製 ───────────────────────────────────────────
function drawFrame(g, ox, phase) {
  const k = mk(g, ox);
  const bob = phase % 2 === 1 ? -1 : 0;
  const Y = v => v + bob;

  // ── 地面投影 ──
  k.ell(34, 92, 15, 4, 0x1b1428);

  // ── 披風（在身體後面）──
  const sway = phase === 1 ? 2 : phase === 3 ? -2 : 0;
  k.r(20 + sway, 36, 6, 26, C.capeD);
  k.r(22 + sway, 34, 10, 28, C.cape);
  k.r(24 + sway, 36, 8, 22, C.capeL);
  k.shadeEdge(20 + sway, 34, 12, 28, C.capeD);
  k.r(21 + sway, 60, 5, 4, C.capeD);
  k.r(41 - sway, 38, 5, 24, C.capeD);
  k.r(42 - sway, 40, 4, 18, C.cape);

  // ── 腿（分幀擺動）──
  const legPos = [
    { a: 0, b: 0 },     // 0 中立
    { a: -4, b: 4 },    // 1 左腳前
    { a: 0, b: 0 },     // 2 中立
    { a: 4, b: -4 },    // 3 右腳前
  ][phase];

  // 左腿（畫面左側 = 角色右腳）
  const lx = 27 + legPos.a;
  k.r(lx, Y(63), 8, 12, C.steelL);         // 大腿甲
  k.r(lx, Y(63), 3, 12, C.steelH);         // 受光
  k.shadeEdge(lx, Y(63), 8, 12, C.steelD);
  k.r(lx, Y(75), 8, 11, C.steel);          // 護腿
  k.r(lx, Y(75), 2, 11, C.steelL);
  k.r(lx - 1, Y(86), 10, 7, C.leaD);       // 靴
  k.r(lx, Y(86), 9, 5, C.lea);
  k.r(lx, Y(86), 9, 2, C.leaL);
  k.r(lx - 1, Y(91), 10, 2, C.leaD);

  // 右腿
  const rx = 37 + legPos.b;
  k.r(rx, Y(63), 8, 12, C.steel);          // 大腿甲（背光較暗）
  k.r(rx, Y(63), 2, 12, C.steelL);
  k.shadeEdge(rx, Y(63), 8, 12, C.steelD);
  k.r(rx, Y(75), 8, 11, C.steelD);
  k.r(rx, Y(75), 2, 11, C.steel);
  k.r(rx - 1, Y(86), 10, 7, C.leaD);
  k.r(rx, Y(86), 9, 5, C.lea);
  k.r(rx, Y(86), 9, 2, C.leaL);

  // ── 腰甲 / 裙甲 ──
  k.r(24, Y(56), 24, 8, C.steelD);
  k.r(25, Y(56), 22, 5, C.steel);
  k.r(27, Y(56), 14, 2, C.steelL);
  k.r(30, Y(60), 12, 5, C.clothD);
  k.r(31, Y(60), 10, 4, C.cloth);

  // ── 軀幹（胸甲）──
  k.r(25, Y(33), 22, 25, C.steelD);
  k.r(26, Y(33), 20, 23, C.steel);
  k.r(27, Y(34), 8, 20, C.steelL);         // 左受光面
  k.r(28, Y(35), 4, 16, C.steelH);
  k.r(38, Y(34), 7, 20, C.steelD);         // 右背光面
  // 胸口中線 + 腰帶
  k.r(35, Y(35), 2, 18, C.cloth);
  k.r(25, Y(50), 22, 4, C.leaD);
  k.r(26, Y(50), 20, 3, C.lea);
  k.r(33, Y(50), 6, 3, C.gold);
  k.r(34, Y(51), 4, 1, C.goldL);

  // ── 肩甲（大型剪影，RO 的靈魂）──
  // 左肩（受光）
  k.ell(23, Y(34), 8, 6, C.steelD);
  k.ell(22, Y(33), 7, 5, C.steel);
  k.ell(21, Y(32), 5, 3, C.steelH);
  k.r(16, Y(29), 4, 3, C.steel);           // 肩甲尖刺
  k.r(16, Y(29), 2, 2, C.steelW);
  k.r(17, Y(36), 11, 3, C.goldD);
  k.r(18, Y(36), 9, 2, C.gold);
  // 右肩（背光）
  k.ell(46, Y(34), 8, 6, C.steelD);
  k.ell(47, Y(33), 7, 5, C.steel);
  k.ell(48, Y(32), 4, 3, C.steelL);
  k.r(51, Y(29), 4, 3, C.steelD);
  k.r(17 + 34, Y(36), 11, 3, C.goldD);

  // ── 手臂 ──
  const armSw = phase === 1 ? 2 : phase === 3 ? -2 : 0;
  // 左臂（持盾側，向後）
  k.r(18, Y(37 + 0), 6, 13, C.steelD);
  k.r(19, Y(37), 4, 12, C.steel);
  k.r(18, Y(49), 7, 8, C.leaD);
  k.r(19, Y(49), 6, 6, C.lea);
  // 右臂（持劍，向前）
  k.r(41 + armSw, Y(37), 7, 14, C.steelD);
  k.r(42 + armSw, Y(37), 5, 13, C.steelL);
  k.r(42 + armSw, Y(38), 2, 10, C.steelH);
  k.r(41 + armSw, Y(50), 8, 8, C.leaD);
  k.r(42 + armSw, Y(50), 7, 6, C.lea);
  k.r(42 + armSw, Y(50), 7, 2, C.leaL);

  // ── 劍（巨型剪影，向右上斜）──
  const sx = 47 + armSw, sy = Y(46);
  k.r(sx, sy + 6, 10, 3, C.goldD);         // 劍格
  k.r(sx, sy + 6, 10, 2, C.gold);
  k.p(sx + 9, sy + 6, C.goldL);
  k.r(sx + 3, sy + 9, 4, 6, C.leaD);       // 握柄
  k.r(sx + 4, sy + 9, 2, 5, C.lea);
  k.p(sx + 4, sy + 15, C.gold);            // 劍首
  k.p(sx + 5, sy + 15, C.goldL);
  // 劍身
  k.r(sx + 2, sy - 22, 5, 28, C.bladeD);
  k.r(sx + 3, sy - 21, 4, 27, C.blade);
  k.r(sx + 3, sy - 21, 2, 26, C.bladeW);   // 高光刃線
  k.r(sx + 5, sy - 20, 1, 24, C.bladeD);
  k.p(sx + 4, sy - 24, C.bladeW);          // 劍尖

  // ── 頭 ──
  k.r(30, Y(29), 9, 5, C.skinD);           // 頸
  k.r(31, Y(29), 7, 4, C.skin);
  // 臉
  k.r(27, Y(16), 17, 15, C.skinD);
  k.r(28, Y(16), 15, 14, C.skin);
  k.r(28, Y(17), 6, 11, C.skinL);          // 左臉受光
  k.r(41, Y(17), 3, 12, C.skinD);          // 右臉背光
  // 頭髮（從頭盔下露出）
  k.r(27, Y(15), 17, 4, C.hairD);
  k.r(28, Y(15), 15, 3, C.hair);
  k.r(29, Y(15), 9, 1, C.hairL);
  k.r(25, Y(18), 3, 8, C.hairD);           // 左側髮
  k.r(26, Y(18), 2, 7, C.hair);
  k.r(43, Y(18), 3, 7, C.hairD);           // 右側髮
  // 眼睛（3/4 視角：偏向角色面向的一側＝畫面右）
  k.r(35, Y(22), 3, 2, C.eye);
  k.r(39, Y(22), 3, 2, C.eye);
  k.p(36, Y(22), C.eyeL);
  k.p(40, Y(22), C.eyeL);
  k.r(34, Y(21), 4, 1, C.skinD);           // 眉
  k.r(39, Y(21), 4, 1, C.skinD);
  k.p(33, Y(26), C.skinD);                 // 鼻影
  k.r(36, Y(27), 4, 1, C.skinD);           // 嘴

  // ── 頭盔（大型帶翼剪影）──
  k.r(26, Y(14), 19, 4, C.steelD);         // 盔沿
  k.r(27, Y(13), 17, 3, C.steel);
  k.r(28, Y(13), 12, 1, C.steelL);
  // 盔頂
  k.ell(35, Y(11), 9, 6, C.steelD);
  k.ell(34, Y(10), 8, 5, C.steel);
  k.ell(33, Y(9), 6, 3, C.steelL);
  k.ell(32, Y(8), 3, 2, C.steelH);
  k.r(34, Y(4), 3, 8, C.steelD);           // 盔脊
  k.r(35, Y(4), 1, 8, C.steelL);
  // 護鼻
  k.r(35, Y(15), 2, 7, C.steelD);
  k.r(35, Y(15), 1, 6, C.steel);
  // 盔羽 / 翼（左右各一，剪影關鍵）
  for (let i = 0; i < 4; i++) {
    k.r(22 - i, Y(10 + i), 4 + i, 2, i === 0 ? C.steelH : C.steel);
    k.r(22 - i, Y(10 + i), 4 + i, 1, C.steelW);
  }
  for (let i = 0; i < 4; i++) {
    k.r(45, Y(10 + i), 4 + i, 2, i === 0 ? C.steel : C.steelD);
  }
  k.p(19, Y(9), C.steelW);

  // ── 寶石（胸前亮點，RO 常見）──
  k.r(34, Y(39), 4, 4, C.goldD);
  k.r(35, Y(39), 2, 2, 0x5fd0ff);
  k.p(35, Y(39), 0xd8f6ff);
}
