// ══════════════════════════════════════════════════════════════
//  美術總入口。
//
//  預設：全部圖由 systems/pixel.js 用程式畫成像素圖（零圖檔都跑得）。
//
//  ★ 想換成自己的 PNG（itch.io 免費素材）：
//     1) 把 PNG 放入 assets/sprites/
//     2) 在下面 SPRITE_FILES 加一行 →  'p_swordsman': 'assets/sprites/hero.png'
//     3) 完成，程式會用你的圖，唔會再畫。
//     ★ 貼圖必須「腳底貼齊圖片底邊」，程式用 originY=1 對齊地面。
//     鍵名：p_<職業key>、e_<怪物id>、gem、heart、star、
//           shot_arrow、shot_lance、shot_spear、shot_orb、shot_holy、fx_spark
//           pr_grass、pr_rock、pr_tree、pr_pillar …（雜物，見 pixel.js 的 PROPS）
// ══════════════════════════════════════════════════════════════
import { JOBS } from '../data/jobs.js';
import { ENEMIES } from '../data/enemies.js';
import { makeHero, makeFoe, makeItems, makeWorldArt } from './pixel.js';
import { buildFxPack } from './fxPack.js';

export const SPRITE_FILES = {
  // 'p_swordsman': 'assets/sprites/swordsman.png',
};

export function buildHeroTextures(scene) {
  for (const [key, job] of Object.entries(JOBS)) {
    if (scene.textures.exists('p_' + key)) continue;      // 重複建會蓋掉已載入的圖
    makeHero(scene, 'p_' + key, { color: job.color, hat: job.hat, weapon: job.weapon });
  }
}

export function buildTextures(scene, opt = {}) {
  // ── 六個職業 ──
  // 選角頁才需要；Boot 傳 {heroes:false} 把它推遲（省約 100ms 開機）
  if (opt.heroes !== false) buildHeroTextures(scene);

  // ── 怪物（含王）──
  for (const [id, e] of Object.entries(ENEMIES)) {
    makeFoe(scene, 'e_' + id, { color: e.color, shape: e.shape, r: e.r, boss: e.boss });
  }

  // ── 掉落物 / 投射物 / 火花 ──
  makeItems(scene);

  // ── 地面斑塊 / 雜物 ──
  makeWorldArt(scene);

  // ── 第二批：獸爪、龍息、星芒、召喚物、爆點、月牙 ──
  buildFxPack(scene);

  // ── 斬擊扇形與衝擊環 ──
  gen(scene, 'fx_ring', 128, 128, g => {
    g.lineStyle(18, 0xffffff, 0.14); g.strokeCircle(64, 64, 58);
    g.lineStyle(7, 0xffffff, 0.9); g.strokeCircle(64, 64, 58);
  });

  // ── 光束（貫日 / 冰錐用）：中間最亮、上下衰減的橫條 ──
  gen(scene, 'fx_beam', 160, 24, g => {
    g.fillStyle(0xffffff, 0.18); g.fillRect(0, 4, 160, 16);
    g.fillStyle(0xffffff, 0.55); g.fillRect(0, 8, 160, 8);
    g.fillStyle(0xffffff, 0.95); g.fillRect(0, 11, 160, 2);
  });

  // ── 粒子（全遊戲共用，白色再染色）──
  gen(scene, 'px_dot', 8, 8, g => {
    g.fillStyle(0xffffff, 0.25); g.fillCircle(4, 4, 4);
    g.fillStyle(0xffffff, 0.65); g.fillCircle(4, 4, 2.6);
    g.fillStyle(0xffffff, 1.00); g.fillCircle(4, 4, 1.4);
  });
  gen(scene, 'px_spark', 4, 4, g => {
    g.fillStyle(0xffffff, 1).fillRect(0, 0, 4, 4);
  });

  // ── 地面焦痕（技能落地時的痕跡，會淡出）──
  gen(scene, 'decal', 64, 64, g => {
    for (let i = 8; i > 0; i--) {
      g.fillStyle(0x000000, 0.06);
      g.fillCircle(32, 32, i * 4);
    }
  });

  // ── 光柱（聖光 / 泰坦用）：由下往上收窄的柱 ──
  gen(scene, 'fx_pillar', 96, 160, g => {
    g.fillStyle(0xffffff, 0.16); g.fillRect(8, 0, 80, 160);
    g.fillStyle(0xffffff, 0.42); g.fillRect(24, 0, 48, 160);
    g.fillStyle(0xffffff, 0.85); g.fillRect(40, 0, 16, 160);
  });

  // ── 斬擊：一條彎月帶（空心！）──
  // 上一版是實心扇形，半透明，顏料一樣蓋在主角身上，主角就看不到了。
  gen(scene, 'fx_pie', 168, 168, g => {
    g.lineStyle(30, 0xffffff, 0.18);
    g.beginPath(); g.arc(84, 84, 56, -0.62, 0.62, false); g.strokePath();
    g.lineStyle(14, 0xffffff, 0.42);
    g.beginPath(); g.arc(84, 84, 64, -0.55, 0.55, false); g.strokePath();
    g.lineStyle(4, 0xffffff, 0.85);
    g.beginPath(); g.arc(84, 84, 70, -0.5, 0.5, false); g.strokePath();
  });
}

function gen(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  draw(g, w, h);
  g.generateTexture(key, w, h);
  g.destroy();
}

