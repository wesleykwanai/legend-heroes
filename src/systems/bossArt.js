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

const DRAW = { moss, frost, core };
const BY_ID = { king: 'moss', queen: 'frost', core: 'core' };

/** 依敵人 id 或 def 顏色生成／取得專屬 Boss 貼圖，失敗回 null（保留原本程序繪製） */
export function bossTex(scene, id, name = '') {
  let k = BY_ID[id];
  if (!k) {
    if (/菌|王/.test(name) && !/霜|熔/.test(name)) k = 'moss';
    else if (/霜|冰/.test(name)) k = 'frost';
    else if (/熔|火/.test(name)) k = 'core';
    else k = 'moss';
  }
  const key = `boss_${k}`;
  try {
    build(scene, key, DRAW[k]);
    return scene.textures.exists(key) ? key : null;
  } catch (e) {
    return null;
  }
}
