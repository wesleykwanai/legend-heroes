// ══════════════════════════════════════════════════════════════
//  Boss 專屬像素外觀（72×72 程序繪製，非放大換色）
//  鍵：boss_moss / boss_frost / boss_core
// ══════════════════════════════════════════════════════════════
const S = 72;

function px(g, x, y, w, h, c, a = 1) { g.fillStyle(c, a); g.fillRect(x, y, w, h); }

function crown(g, cx, y, color) {
  px(g, cx - 14, y + 6, 28, 5, color);
  for (const dx of [-14, -5, 5, 14]) px(g, cx + dx - 3, y - 2, 6, 9, color);
  px(g, cx - 14, y + 11, 28, 3, 0x2a1e10);
}

function eyes(g, lx, y, rx, color = 0xff3b3b) {
  px(g, lx, y, 7, 7, 0x0b0d12);
  px(g, rx, y, 7, 7, 0x0b0d12);
  px(g, lx + 2, y + 2, 3, 3, color);
  px(g, rx + 2, y + 2, 3, 3, color);
}

function build(scene, key, draw) {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  draw(g);
  g.generateTexture(key, S, S);
  g.destroy();
}

// 綠菌王：巨大菌傘 + 尖冠 + 短粗菌柄
function moss(g) {
  px(g, 18, 52, 36, 16, 0x3f7a4a);          // 菌柄
  px(g, 22, 52, 12, 16, 0x4f9159);
  px(g, 6, 20, 60, 32, 0x2f6b3a);           // 菌傘
  px(g, 10, 23, 52, 10, 0x3f8a4c);
  px(g, 10, 33, 52, 14, 0x2b5f34);
  for (const [x, y, r] of [[18, 28, 5], [40, 26, 6], [30, 38, 4], [52, 34, 4], [12, 38, 3]]) {
    px(g, x, y, r * 2, r * 2, 0xc9e88b);    // 菌斑
  }
  crown(g, 36, 8, 0xf2d98a);
  eyes(g, 22, 34, 42);
  px(g, 26, 48, 20, 5, 0x1b2a1f);           // 嘴
  g.lineStyle(2, 0x17281c, 1).strokeRect(6, 20, 60, 32);
}

// 霜后：高瘦冰晶身 + 三尖冰冠 + 長披風
function frost(g) {
  px(g, 20, 46, 32, 24, 0x9fdcf2);          // 裙身
  px(g, 26, 30, 20, 20, 0xcdeffb);          // 上身
  px(g, 30, 22, 12, 12, 0xe8f8ff);          // 頸/頭
  px(g, 28, 20, 16, 6, 0xd5effa);
  for (const dx of [-12, -4, 4, 12]) {      // 冰冠
    px(g, 36 + dx - 2, 8, 4, 14, 0xbfe9ff);
    px(g, 36 + dx - 1, 4, 2, 8, 0xffffff);
  }
  px(g, 36 - 14, 18, 28, 4, 0xbfe9ff);
  eyes(g, 30, 28, 40, 0x38c8ff);
  px(g, 10, 44, 10, 28, 0x7fc4e0);          // 披風
  px(g, 52, 44, 10, 28, 0x7fc4e0);
  // 身上冰晶
  for (const [x, y] of [[22, 52], [44, 56], [30, 62]]) px(g, x, y, 6, 6, 0xffffff, 0.85);
  g.lineStyle(2, 0x2f6b8a, 1).strokeRect(20, 46, 32, 24);
}

// 熔核：岩石外殼 + 熔岩裂縫 + 單眼
function core(g) {
  px(g, 10, 26, 52, 40, 0x2a2226);          // 岩體
  px(g, 14, 30, 44, 32, 0x3c2f33);
  px(g, 16, 16, 40, 14, 0x241c20);          // 上殼
  // 尖刺
  for (const [x, y] of [[12, 18], [30, 8], [48, 18], [6, 34], [56, 34]]) {
    px(g, x, y, 8, 12, 0x4a3a36);
  }
  // 裂縫
  px(g, 24, 40, 4, 22, 0xff7a2a);
  px(g, 28, 52, 10, 4, 0xffb347);
  px(g, 44, 36, 4, 18, 0xff5a1a);
  px(g, 38, 50, 8, 4, 0xffd08a);
  px(g, 18, 34, 12, 3, 0xff8a3a);
  eyes(g, 24, 26, 42, 0xffb347);
  px(g, 36, 16, 4, 4, 0xffd08a);
  g.lineStyle(2, 0x141014, 1).strokeRect(10, 26, 52, 40);
}

// 鎧甲幽靈王：漂浮鎧甲、下擺散成霧、藍焰眼
function ghostking(g) {
  px(g, 16, 26, 40, 30, 0x2f2a45);            // 胸甲
  px(g, 20, 30, 32, 22, 0x3d3760);
  px(g, 22, 12, 28, 16, 0x4a4270);            // 頭盔
  px(g, 26, 18, 20, 8, 0x141122);             // 面罩
  px(g, 28, 20, 5, 5, 0x8ff0ff); px(g, 39, 20, 5, 5, 0x8ff0ff);
  crown(g, 36, 2, 0xd8c45a);
  px(g, 10, 22, 8, 14, 0x554c80);             // 肩甲
  px(g, 54, 22, 8, 14, 0x554c80);
  for (let i = 0; i < 5; i++) {                // 霧下擺
    px(g, 16 + i * 8, 56, 8, 6 + (i % 3) * 4, 0x8a7fd0, 0.55 - i * 0.06);
  }
  px(g, 22, 44, 28, 4, 0xc8b45a);              // 腰帶
  g.lineStyle(2, 0x1a1628, 1).strokeRect(16, 26, 40, 30);
}

// 木乃伊王：綁帶包全身、條紋頭巾、單眼發光
function mummy(g) {
  px(g, 18, 22, 36, 42, 0x4a3a22);             // 本體
  for (let y = 24; y < 64; y += 7) {           // 綁帶
    px(g, 18 + ((y / 7) % 2) * 2, y, 36, 4, 0xd8c48a);
  }
  px(g, 24, 22, 24, 10, 0xe8d8a8, 0.9);
  px(g, 20, 10, 32, 14, 0x2a5a8a);             // 頭巾
  px(g, 20, 10, 32, 4, 0xd8b455);
  px(g, 16, 14, 6, 16, 0x2a5a8a); px(g, 50, 14, 6, 16, 0x2a5a8a);
  px(g, 26, 20, 6, 5, 0x0b0d12); px(g, 38, 20, 6, 5, 0x0b0d12);
  px(g, 27, 21, 3, 3, 0x6ff0b0); px(g, 39, 21, 3, 3, 0x6ff0b0);
  px(g, 54, 34, 12, 6, 0xd8c48a);             // 伸出的手臂
  g.lineStyle(2, 0x2a2010, 1).strokeRect(18, 22, 36, 42);
}

// 眼魔：大球體 + 單主眼 + 觸眼 + 利齒
function beholder(g) {
  px(g, 14, 24, 44, 34, 0x5a1f70);             // 球體
  px(g, 18, 26, 36, 26, 0x7a2f96);
  px(g, 22, 32, 28, 16, 0xf0e0f8);             // 主眼
  px(g, 32, 36, 10, 10, 0x201028);
  px(g, 34, 37, 4, 4, 0xff4a9a);
  px(g, 24, 56, 24, 8, 0x2a0a30);              // 嘴
  for (let i = 0; i < 5; i++) px(g, 25 + i * 5, 56, 3, 5, 0xf0e0f8);
  for (const [x, y] of [[10, 18], [26, 10], [44, 14], [58, 28]]) {   // 觸眼
    px(g, x, y, 8, 8, 0x5a1f70);
    px(g, x + 2, y + 2, 4, 4, 0xff8ac8);
  }
  g.lineStyle(2, 0x2a0a30, 1).strokeRect(14, 24, 44, 34);
}

// 玩具王：方塊木身、鈕扣眼、發條鑰匙、塗漆王冠
function toyking(g) {
  px(g, 20, 24, 32, 34, 0xc8763a);             // 木身
  px(g, 22, 26, 28, 30, 0xe89a52);
  px(g, 24, 10, 24, 16, 0xd8a05a);             // 方頭
  px(g, 26, 16, 6, 6, 0x201810); px(g, 40, 16, 6, 6, 0x201810);   // 鈕扣眼
  px(g, 28, 22, 16, 3, 0x201810);              // 嘴
  crown(g, 36, 0, 0x6fc8ff);                    // 藍漆王冠
  px(g, 14, 30, 6, 20, 0xc8763a); px(g, 52, 30, 6, 20, 0xc8763a); // 手
  px(g, 56, 34, 10, 4, 0xa8a8b0);              // 發條匙
  px(g, 62, 30, 4, 12, 0xa8a8b0);
  px(g, 24, 58, 8, 8, 0xc8763a); px(g, 40, 58, 8, 8, 0xc8763a);   // 腳
  g.lineStyle(2, 0x5a3418, 1).strokeRect(20, 24, 32, 34);
}

// 石像鬼：石膚、雙角、展開的翼、橙眼
function gargoyle(g) {
  px(g, 20, 26, 32, 36, 0x4a4a52);             // 軀
  px(g, 24, 28, 24, 30, 0x5c5c66);
  px(g, 24, 12, 24, 16, 0x4a4a52);             // 頭
  px(g, 20, 6, 6, 12, 0x3a3a42); px(g, 46, 6, 6, 12, 0x3a3a42);  // 角
  px(g, 28, 18, 6, 5, 0xff9a3c); px(g, 38, 18, 6, 5, 0xff9a3c);  // 橙眼
  px(g, 30, 26, 12, 4, 0x2a2a30);              // 嘴
  px(g, 2, 20, 18, 30, 0x3a3a42);              // 左翼
  px(g, 52, 20, 18, 30, 0x3a3a42);
  for (let i = 0; i < 3; i++) {
    px(g, 4 + i * 5, 24, 4, 22, 0x4a4a52);
    px(g, 56 + i * 5, 24, 4, 22, 0x4a4a52);
  }
  px(g, 22, 62, 10, 8, 0x3a3a42); px(g, 40, 62, 10, 8, 0x3a3a42); // 爪
  g.lineStyle(2, 0x22222a, 1).strokeRect(20, 26, 32, 36);
}

// 混沌之影：虛空軀體、三眼、觸鬚、洋紅裂光
function chaos(g) {
  px(g, 16, 18, 40, 44, 0x1a0a26);             // 虛空軀
  px(g, 20, 22, 32, 36, 0x2a0f3a);
  for (const [x, y, r] of [[24, 26, 6], [36, 24, 7], [44, 34, 5]]) {
    px(g, x, y, r * 2, r * 2, 0xff5ac8);       // 三眼
    px(g, x + 3, y + 3, r * 2 - 6, r * 2 - 6, 0x1a0a26);
  }
  px(g, 26, 48, 20, 4, 0xff9ae0);              // 裂口
  for (let i = 0; i < 4; i++) {                 // 觸鬚
    px(g, 12 + i * 14, 60 + (i % 2) * 4, 6, 10, 0x4a1a66, 0.85);
  }
  for (const [x, y] of [[8, 30], [58, 22], [50, 54]]) px(g, x, y, 7, 7, 0xff5ac8, 0.7);
  g.lineStyle(2, 0x0a0410, 1).strokeRect(16, 18, 40, 44);
}

const DRAW = { moss, frost, core, ghostking, mummy, beholder, toyking, gargoyle, chaos };
const BY_ID = {
  king: 'moss', queen: 'frost', demon: 'core',
  ghostking: 'ghostking', mummy: 'mummy', beholder: 'beholder',
  toyking: 'toyking', gargoyle: 'gargoyle', chaos: 'chaos',
};

// ── 新 Boss sprite sheet（Gemini 出圖 → tools/boss_sheet.py 抽格 → assets/bosses/<k>.png）──
// 每格 64×65、6 欄 × 5 行（30 格）；行＝動作：0 idle(4)、1 walk(6)、2 attack(6)、3 hurt(3)、4 death(5)
// 九隻王齐（moss/frost 11-18 補上）
export const BOSS_SHEETS = ['beholder', 'chaos', 'gargoyle', 'ghostking', 'core', 'mummy', 'toyking', 'moss', 'frost'];
const BS_FW = 64, BS_FH = 65;
const BS_ANIMS = { idle: [0, 3, 6, -1], walk: [6, 11, 10, -1], attack: [12, 17, 12, 0], hurt: [18, 20, 10, 0], death: [24, 28, 8, 0] };

export function preloadBoss(scene) {
  if (!scene || !scene.load) return;
  for (const k of BOSS_SHEETS) {
    const key = 'bs_' + k;
    if (scene.textures.exists(key)) continue;
    const inline = (window.__BOSS_DATA || {})[key];
    if (!inline && location.protocol === 'file:') continue;
    scene.load.spritesheet(key, inline || `assets/bosses/${k}.png`, { frameWidth: BS_FW, frameHeight: BS_FH });
  }
}

export function buildBossAnims(scene) {
  for (const k of BOSS_SHEETS) {
    const key = 'bs_' + k;
    if (!scene.textures.exists(key)) continue;
    for (const [state, [a, b, fps, repeat]] of Object.entries(BS_ANIMS)) {
      const animKey = `${key}_${state}`;
      if (scene.anims.exists(animKey)) continue;
      scene.anims.create({
        key: animKey,
        frames: scene.anims.generateFrameNumbers(key, { start: a, end: b }),
        frameRate: fps,
        repeat,
      });
    }
  }
}

function bossKey(id, name = '') {
  let k = BY_ID[id];
  if (!k) {
    if (/幽靈|鬼|鎧/.test(name)) k = 'ghostking';
    else if (/乃伊|沙|木亡/.test(name)) k = 'mummy';
    else if (/眼|魔眼/.test(name)) k = 'beholder';
    else if (/玩|玩具/.test(name)) k = 'toyking';
    else if (/像|石/.test(name)) k = 'gargoyle';
    else if (/混沌|虛空|影/.test(name)) k = 'chaos';
    else if (/霜|冰/.test(name)) k = 'frost';
    else if (/熔|火/.test(name)) k = 'core';
    else k = 'moss';
  }
  return k;
}

/** 依敵人 id 或 def 顏色生成／取得專屬 Boss 貼圖，失敗回 null（保留原本程序繪製） */
export function bossTex(scene, id, name = '') {
  const k = bossKey(id, name);
  const sheet = `bs_${k}`;
  if (scene.textures.exists(sheet)) return sheet;   // 新 sprite sheet（有動畫）
  const key = `boss_${k}`;
  try {
    build(scene, key, DRAW[k]);
    return scene.textures.exists(key) ? key : null;
  } catch (e) {
    return null;
  }
}
