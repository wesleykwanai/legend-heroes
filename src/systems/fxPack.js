// ══════════════════════════════════════════════════════════════
//  第二批特效貼圖 —— 全部用程式即時繪製，**零外部圖檔**
//
//  版權說明：以下每一個圖形都是幾何圖形（矩形、圓、斜線）由程式組合而成，
//  沒有抄襲、沒有下載、沒有使用任何第三方素材。因此完全沒有版權問題，
//  可以商業使用、可以改、可以關掉。
//
//  ★ 想換成自己的圖：在 systems/art.js 的 SPRITE_FILES 加一行，
//    例如 'shot_claw': 'assets/sprites/claw.png'，程式就會用你的圖。
// ══════════════════════════════════════════════════════════════

// 生成一張 size×size 的貼圖（遊戲內再用 scale 放大成像素風）
function T(scene, key, size, draw) {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  draw(g, size);
  g.generateTexture(key, size, size);
  g.destroy();
}

export function buildFxPack(scene) {
  // ── 獵人：獸爪（三道抓痕）──
  T(scene, 'shot_claw', 10, (g) => {
    for (let i = 0; i < 3; i++) {
      const x = 1 + i * 3;
      g.fillStyle(0x3a2a18, 1); g.fillRect(x, 1, 2, 5);
      g.fillStyle(0xffe98a, 1); g.fillRect(x, 1, 1, 4);
      g.fillStyle(0xffffff, 1); g.fillRect(x, 1, 1, 1);
    }
  });

  // ── 獵人：葉刃 ──
  T(scene, 'shot_leaf', 10, (g) => {
    g.fillStyle(0x2f6b2a, 1);
    g.fillTriangle(1, 8, 5, 0, 9, 8);
    g.fillStyle(0x7fd24c, 1);
    g.fillTriangle(2, 8, 5, 1, 7, 8);
    g.fillStyle(0xd8ff9a, 1); g.fillRect(4, 2, 1, 5);
  });

  // ── 獵人／龍：龍息（橙焰）──
  T(scene, 'shot_dragon', 12, (g) => {
    g.fillStyle(0x8a2a10, 1); g.fillCircle(6, 6, 6);
    g.fillStyle(0xff6a1a, 1); g.fillCircle(6, 6, 4.5);
    g.fillStyle(0xffb03a, 1); g.fillCircle(6, 6, 3);
    g.fillStyle(0xfff0b0, 1); g.fillCircle(6, 6, 1.5);
  });

  // ── 巫師：星芒彈 ──
  T(scene, 'shot_star', 11, (g) => {
    g.fillStyle(0x6a3fb0, 1);
    g.fillRect(4, 0, 3, 11); g.fillRect(0, 4, 11, 3);
    g.fillStyle(0xd8b8ff, 1);
    g.fillRect(5, 1, 1, 9); g.fillRect(1, 5, 9, 1);
    g.fillStyle(0xffffff, 1); g.fillRect(5, 5, 1, 1);
  });

  // ── 巫師：暗影彈 ──
  T(scene, 'shot_shadow', 11, (g) => {
    g.fillStyle(0x2a1048, 1); g.fillCircle(5.5, 5.5, 5.5);
    g.fillStyle(0x7a3ac8, 1); g.fillCircle(5.5, 5.5, 4);
    g.fillStyle(0xb98cff, 1); g.fillCircle(5.5, 5.5, 2);
    g.fillStyle(0xf0e0ff, 1); g.fillRect(5, 4, 1, 1);
  });

  // ── 戰士：戰鎚 ──
  T(scene, 'shot_hammer', 12, (g) => {
    g.fillStyle(0x4a4438, 1); g.fillRect(5, 4, 2, 8);
    g.fillStyle(0x9a9488, 1); g.fillRect(1, 1, 10, 4);
    g.fillStyle(0xd8d4c8, 1); g.fillRect(2, 2, 8, 2);
    g.fillStyle(0xffd24d, 1); g.fillRect(2, 2, 1, 1);
  });

  // ── 牧師：聖光羽 ──
  T(scene, 'shot_feather', 10, (g) => {
    g.fillStyle(0xb08a2a, 1); g.fillTriangle(2, 9, 5, 0, 8, 9);
    g.fillStyle(0xfff0b0, 1); g.fillTriangle(3, 9, 5, 1, 7, 9);
    g.fillStyle(0xffffff, 1); g.fillRect(4, 3, 1, 5);
  });

  // ── 召喚物：狼 ──
  T(scene, 'sum_wolf', 14, (g) => {
    g.fillStyle(0x2a2620, 1); g.fillRect(2, 7, 10, 5); g.fillRect(9, 3, 4, 5);
    g.fillStyle(0x6b6458, 1); g.fillRect(3, 6, 8, 4); g.fillRect(10, 4, 2, 3);
    g.fillStyle(0xd8d0c0, 1); g.fillRect(10, 4, 1, 1);
    g.fillStyle(0x2a2620, 1); g.fillRect(3, 12, 2, 2); g.fillRect(9, 12, 2, 2);
    g.fillStyle(0xff5a3a, 1); g.fillRect(11, 5, 1, 1);
  });

  // ── 召喚物：小天使 ──
  T(scene, 'sum_angel', 14, (g) => {
    g.fillStyle(0x8a6a1a, 1);
    g.fillRect(6, 4, 3, 6);
    g.fillStyle(0xfff8d8, 1);
    g.fillCircle(7, 3, 2.5);
    g.fillRect(6, 6, 3, 5);
    g.fillStyle(0xfff0a0, 1);
    g.fillRect(2, 4, 4, 2); g.fillRect(9, 4, 4, 2);   // 翅膀
    g.fillStyle(0xffffff, 1); g.fillRect(6, 8, 3, 1);
  });

  // ── 召喚物：劍靈 ──
  T(scene, 'sum_sword', 14, (g) => {
    g.fillStyle(0x8fa8d8, 1); g.fillTriangle(2, 11, 7, 1, 12, 11);
    g.fillStyle(0xe8f2ff, 1); g.fillTriangle(3, 10, 7, 2, 11, 10);
    g.fillStyle(0xd8a030, 1); g.fillRect(3, 10, 9, 2);
    g.fillStyle(0xffffff, 1); g.fillRect(6, 4, 2, 4);
  });

  // ── 命中爆點（白星）──
  T(scene, 'fx_burst', 16, (g) => {
    g.fillStyle(0xfff2cc, 1);
    g.fillRect(7, 0, 3, 16); g.fillRect(0, 7, 16, 3);
    g.fillStyle(0xffffff, 1);
    g.fillRect(5, 5, 7, 7);
    g.fillTriangle(7, 1, 5, 5, 9, 5);
  });

  // ── 斬擊月牙 ──
  T(scene, 'fx_slash', 20, (g) => {
    g.fillStyle(0xffffff, 0.95);
    g.slice(10, 16, 15, Math.PI * 1.15, Math.PI * 1.85, false);
    g.fillPath();
    g.fillStyle(0xffffff, 0.35);
    g.slice(10, 16, 10, Math.PI * 1.2, Math.PI * 1.8, false);
    g.fillPath();
  });
}
