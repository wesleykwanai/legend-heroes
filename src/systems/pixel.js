// ══════════════════════════════════════════════════════════════
//  像素美術（全部由程式繪製，零圖檔都跑得）
//
//  風格：2.5D 斜俯視 —— 由上而下打光、左亮右暗、底部加暗邊，
//  令平面色塊產生「立體」錯覺。
//
//  對齊規則（同 GameScene 約定）：
//    · 所有角色 sprite 用 originY = 1（腳底貼齊 y 座標）
//    · depth = y，所以行得越低就越前面
//
//  ★ 想換成自己的 PNG：去 art.js 的 SPRITE_FILES 加一行就蓋掉。
// ══════════════════════════════════════════════════════════════

import { THEME } from '../data/config.js';
import { MAPS } from '../data/maps.js';

export const GRID_W = 24;      // 所有角色貼圖都是 24 格寬
export const GRID_H = 28;      // 28 格高 = 一個完整身體 + 頭頂空間

// ── 調色盤 ───────────────────────────────────────────────────
export const C = {
  ink: 0x090d18,
  ink2: 0x1b2233,
  skin: 0xf3c79b,
  skinD: 0xbe8752,
  steel: 0xa9bbd6,
  steelD: 0x62748f,
  gold: 0xf2c14e,
  goldD: 0xa8811f,
  wood: 0x8a5a2b,
  woodD: 0x4d3115,
  bone: 0xe3dcc6,
  white: 0xffffff,
};

function hex(n) {
  return '#' + (n >>> 0).toString(16).padStart(6, '0');
}

// ── 色階（hue shifting）──────────────────────────────────────
// 手繪像素圖同程式生成的差距，80% 就在這裡：
//   陰影 = 同時往藍紫偏移（不只變暗）　高光 = 同時往黃紅偏移（不只變亮）
// 純乘色會令暗部死灰、亮部死白，看起來像貼紙。
// ★ 全專案 26 個繪製函數都經過這個函數，所以改這裡就等於全部精靈圖一齊升級。
export function shade(n, f) {
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;

  if (f >= 0) {
    // 高光：藍色加得最少 → 整體偏暖黃，不會變白
    r += (255 - r) * f * 1.00;
    g += (255 - g) * f * 0.90;
    b += (255 - b) * f * 0.52;
  } else {
    const k = -f;                     // 0..1
    // 陰影：紅色跌得最快、藍色保留最多 → 暗部偏藍
    r *= 1 - k * 0.96;
    g *= 1 - k * 1.00;
    b *= 1 - k * 0.58;
    // 補回少許紅 → 帶出紫調（純藍會發灰、不自然）
    r += k * 16;
  }

  const c = v => Math.max(0, Math.min(255, Math.round(v)));
  return (c(r) << 16) | (c(g) << 8) | c(b);
}

// shade 本身已做冷／暖色相偏移，shadeC 只保留作兼容舊呼叫點，否則陰影會被偏移兩次、過藍。
export function shadeC(n, f) { return shade(n, f); }

// ── 畫布工具 ─────────────────────────────────────────────────
function makeG(ctx, b, gw, gh) {
  const g = {
    b,
    gw, gh,

    r(x, y, w, h, col) {
      if (w <= 0 || h <= 0) return;
      ctx.fillStyle = typeof col === 'number' ? hex(col) : col;
      ctx.globalAlpha = 1;
      ctx.fillRect(Math.round(x * b), Math.round(y * b), Math.max(1, Math.round(w * b)), Math.max(1, Math.round(h * b)));
    },

    p(x, y, col) { g.r(x, y, 1, 1, col); },

    // 清空（圓角用）
    clear(x, y, w, h) {
      if (w <= 0 || h <= 0) return;
      ctx.clearRect(Math.round(x * b), Math.round(y * b), Math.max(1, Math.round(w * b)), Math.max(1, Math.round(h * b)));
    },

    ell(cx, cy, rx, ry, col) {
      const yr = Math.ceil(ry);
      for (let dy = -yr; dy <= yr; dy++) {
        const t = 1 - (dy * dy) / (ry * ry);
        if (t < 0) continue;
        const half = Math.round(rx * Math.sqrt(t));
        if (half <= 0) { if (Math.abs(dy) <= 0.5) g.p(cx, cy + dy, col); continue; }
        g.r(cx - half, cy + dy, half * 2, 1, col);
      }
    },

    // 頂面亮、左側次亮、右側暗、底邊最暗 —— 2.5D 的核心
    vol(x, y, w, h, base, o = {}) {
      const top = o.top ?? 0.34, side = o.side ?? -0.30;
      g.r(x - 1, y - 1, w + 2, h + 2, shadeC(base, -0.66));      // 深色外框
      g.r(x, y, w, h, base);
      g.r(x, y, w, 1, shade(base, top));                          // 頂面
      g.r(x, y, 1, h, shade(base, top * 0.6));                    // 左側
      g.r(x + w - 1, y, 1, h, shadeC(base, side * 1.1));          // 右側
      g.r(x, y + h - 1, w, 1, shadeC(base, side * 1.4));          // 底邊
      return g;
    },

    // 橢圓地面投影（三層，越內越深）
    shadow(cx, cy, rx, ry, a = 0.32) {
      g.ell(cx, cy, rx, ry, `rgba(0,0,0,${(a * 0.42).toFixed(3)})`);
      g.ell(cx, cy, Math.round(rx * 0.76), Math.max(1.2, ry * 0.78), `rgba(0,0,0,${(a * 0.72).toFixed(3)})`);
      g.ell(cx, cy, Math.max(2, Math.round(rx * 0.48)), Math.max(1, ry * 0.56), `rgba(0,0,0,${a})`);
    },
  };
  return g;
}

function tex(scene, key, gw, gh, block, draw) {
  if (scene.textures.exists(key)) return;
  const cv = scene.textures.createCanvas(key, gw * block, gh * block);
  if (!cv) return;
  draw(makeG(cv.getContext(), block, gw, gh), gw, gh);
  cv.refresh();
}

// 給預覽頁用：不註冊貼圖，直接回傳 canvas
function heroCanvas(spec, style, pose, block) {
  const cv = document.createElement('canvas');
  cv.width = GRID_W * block;
  cv.height = GRID_H * block;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawHero(makeG(ctx, block, GRID_W, GRID_H), spec, pose, style);
  return applyTreat(cv, (HERO_STYLES[style] || {}).treat);
}

export function previewHero(spec, style, pose = 0, block = 3) {
  return heroCanvas(spec, style, pose, block).toDataURL('image/png');
}

// 眼白 1 px 在左上，令眼神有方向感
function eye(g, x, y) {
  g.r(x, y, 2, 2, C.ink);
  g.p(x, y, C.white);
}
function mouth(g, x, y, w = 2, col = C.skinD) { g.r(x, y, w, 1, col); }

// ── 帽子：(hx, hy) = 頭部左上角，hw = 頭寬。全部相對頭部，改比例不會跑位 ──
function hat(g, kind, hx, hy, hw, cloth, cl, cd) {
  switch (kind) {
    case 'band': {                     // 頭巾 + 後方飄帶
      const y = hy + 1;
      g.r(hx - 1, y, hw + 2, 2, cloth);
      g.r(hx - 1, y, hw + 2, 1, cl);
      g.r(hx - 4, y + 1, 4, 2, cloth);
      g.r(hx - 4, y + 1, 4, 1, cl);
      g.p(hx - 2, y + 2, cd);
      break;
    }

    case 'horn': {                     // 金角頭盔
      const y = hy - 1;
      g.r(hx - 1, y, hw + 2, 4, C.steel);
      g.r(hx - 1, y, hw + 2, 1, shade(C.steel, 0.42));
      g.r(hx - 1, y + 3, hw + 2, 1, C.steelD);
      g.r(hx + Math.round(hw / 2) - 1, y + 1, 2, 2, shade(C.steel, -0.15));
      g.r(hx - 4, y + 2, 3, 2, C.gold);
      g.r(hx - 5, y + 1, 2, 2, C.gold);
      g.p(hx - 5, y + 1, shade(C.gold, 0.42));
      g.r(hx + hw + 1, y + 2, 3, 2, C.gold);
      g.r(hx + hw + 3, y + 1, 2, 2, C.gold);
      g.p(hx + hw + 4, y + 1, shade(C.gold, 0.42));
      break;
    }

    case 'hood': {                     // 斗篷帽
      const y = hy - 2;
      g.r(hx - 2, y, hw + 4, 5, cloth);
      g.r(hx - 2, y, hw + 4, 1, cl);
      g.r(hx - 2, y + 5, 2, 4, cloth);
      g.r(hx + hw, y + 5, 2, 4, cd);
      g.r(hx, y + 4, hw, 1, shadeC(cloth, -0.5));
      break;
    }

    case 'cap': {                      // 草帽 + 羽毛
      const y = hy - 2;
      g.r(hx + 1, y, hw - 2, 3, C.woodD);
      g.r(hx + 1, y, hw - 2, 1, C.wood);
      g.r(hx - 2, y + 3, hw + 4, 2, C.wood);
      g.r(hx - 2, y + 3, hw + 4, 1, shade(C.wood, 0.28));
      g.r(hx - 2, y + 4, hw + 4, 1, C.woodD);
      g.r(hx + hw - 3, y - 2, 1, 5, C.bone);
      g.p(hx + hw - 3, y - 2, C.white);
      break;
    }

    case 'cone': {                     // 巫師尖帽（向右歪）
      const cx = hx + Math.round(hw / 2);
      for (let i = 0; i < 5; i++) {
        const w = Math.max(2, hw + 2 - i * 3);
        g.r(cx - Math.round(w / 2) + Math.round(i * 0.6), hy - 1 - i, w, 1,
          i === 0 ? shade(cloth, 0.14) : cloth);
      }
      g.r(hx - 2, hy, hw + 4, 1, cd);
      g.r(hx - 1, hy - 1, hw + 2, 1, shade(cloth, 0.2));
      g.p(cx + 2, hy - 3, C.gold);
      g.p(cx - 2, hy - 1, shade(cloth, 0.45));
      break;
    }

    case 'halo': {                     // 光環 + 布帶
      const y = hy - 2;
      g.r(hx + 1, y, hw - 2, 1, C.gold);
      g.r(hx, y + 1, hw, 1, shade(C.gold, 0.45));
      g.p(hx, y + 1, C.goldD);
      g.p(hx + hw - 1, y + 1, C.goldD);
      g.r(hx - 1, hy + 1, hw + 2, 2, cloth);
      g.r(hx - 1, hy + 1, hw + 2, 1, cl);
      break;
    }
  }
}

// ── 武器：(wx, by) = 身體右上角外的第一格、bh = 身高。全部相對身體 ──
function weapon(g, kind, wx, by, bh) {
  switch (kind) {
    case 'sword': {
      const t = by - 7;
      g.r(wx, t, 2, 12, C.steel);
      g.r(wx, t, 1, 12, shade(C.steel, 0.45));
      g.r(wx + 1, t, 1, 12, C.steelD);
      g.p(wx, t - 1, C.white);
      g.r(wx - 2, t + 12, 6, 1, C.gold);
      g.r(wx, t + 13, 2, 4, C.woodD);
      g.p(wx, t + 17, C.gold);
      break;
    }

    case 'axe':
      g.r(wx, by - 5, 2, 16, C.wood);
      g.r(wx, by - 5, 1, 16, shade(C.wood, 0.3));
      g.r(wx - 6, by - 6, 6, 4, C.steel);
      g.r(wx - 6, by - 6, 6, 1, shade(C.steel, 0.5));
      g.r(wx - 6, by - 3, 6, 1, C.steelD);
      g.r(wx - 7, by - 5, 1, 2, C.steel);
      break;

    case 'bow':
      g.r(wx, by - 7, 1, 2, C.wood);
      g.r(wx + 1, by - 5, 1, 10, C.wood);
      g.r(wx, by + 5, 1, 2, C.wood);
      g.r(wx, by - 5, 1, 10, 'rgba(255,255,255,0.35)');
      g.p(wx, by - 7, C.bone);
      break;

    case 'spear':
      g.r(wx, by - 9, 2, 20, C.wood);
      g.r(wx, by - 9, 1, 20, shade(C.wood, 0.3));
      g.r(wx - 1, by - 13, 4, 4, C.steel);
      g.p(wx, by - 14, C.steelD);
      g.r(wx - 1, by - 9, 4, 1, C.steelD);
      break;

    case 'staff':
      g.r(wx, by - 4, 2, 15, C.wood);
      g.r(wx, by - 4, 1, 15, shade(C.wood, 0.3));
      g.r(wx - 2, by - 9, 5, 5, C.ink);
      g.r(wx - 1, by - 8, 3, 3, 0xb388ff);
      g.p(wx - 1, by - 8, 0xe9dcff);
      g.p(wx, by - 9, C.white);
      break;

    case 'mace':
      g.r(wx, by - 2, 2, 13, C.wood);
      g.r(wx, by - 2, 1, 13, shade(C.wood, 0.3));
      g.r(wx - 2, by - 7, 6, 6, C.ink);
      g.r(wx - 1, by - 6, 4, 4, C.gold);
      g.r(wx - 1, by - 6, 2, 2, shade(C.gold, 0.5));
      break;
  }
}

// ══════════════════════════════════════════════════════════════
//  角色風格：4 個候選，改 HERO_STYLE 就換
//  版權：全部由下面程式繪製，零第三方素材
// ══════════════════════════════════════════════════════════════
// 比例約束：頭 + 身 + 腿 合共 ≤ 18 格（足底 27 − 帽子空間）
// 超過就會把帽頂推出畫布外被切掉
export const HERO_STYLES = {
  s1: {
    name: '三頭身 Q 版', blurb: '頭身平衡、層次最豐富、無粗邊',
    headH: 8, bodyH: 6, legH: 5, headW: 12, bodyW: 11, treat: null,
  },
  s2: {
    name: '五頭身冒險者', blurb: '小頭長腿、窄身、1px 黑邊，似正統像素 RPG',
    headH: 7, bodyH: 8, legH: 6, headW: 10, bodyW: 11,
    treat: { outline: 1, levels: 5, sat: 1.25, ink: 0x120a14 },
  },
  s3: {
    name: '繪本柔光', blurb: '圓頭圓身、無黑邊、低飽和，最温柔',
    headH: 8, bodyH: 6, legH: 5, headW: 13, bodyW: 12,
    treat: { soft: true, sat: 0.82, levels: 14 },
  },
  s4: {
    name: '硬派闊肩', blurb: '窄頭闊膊、2px 粗黑邊，剪影最霸氣',
    headH: 7, bodyH: 7, legH: 6, headW: 11, bodyW: 14,
    treat: { outline: 2, levels: 6, sat: 1.45, ink: 0x1a0f1a },
  },
};

// 記住上次選的風格（在 styles.html 揀）
const SAVED_STYLE = (() => { try { return localStorage.getItem('heroStyle'); } catch (e) { return null; } })();
let HERO_STYLE = HERO_STYLES[SAVED_STYLE] ? SAVED_STYLE : 's1';
export function setHeroStyle(id) { if (HERO_STYLES[id]) HERO_STYLE = id; }
export function getHeroStyle() { return HERO_STYLE; }

// 只平移 y，其餘行為不變 —— 令 hat()/weapon() 不用改
function shifted(g, oy) {
  if (!oy) return g;
  const s = Object.create(g);
  s.r = (x, y, w, h, c) => g.r(x, y + oy, w, h, c);
  s.p = (x, y, c) => g.p(x, y + oy, c);
  s.ell = (cx, cy, rx, ry, c) => g.ell(cx, cy + oy, rx, ry, c);
  return s;
}

// 像素後處理：飽和 / 色階 / 外輪廓 / 柔光
// shortcut: 只在 24×28 這種細圖上用，大圖逐像素會變慢
function applyTreat(srcCv, t) {
  if (!t) return srcCv;
  const W = srcCv.width, H = srcCv.height;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c2 = cv.getContext('2d');
  c2.imageSmoothingEnabled = false;
  c2.drawImage(srcCv, 0, 0);
  const img = c2.getImageData(0, 0, W, H);
  const d = img.data;

  if (t.sat && t.sat !== 1) {
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      d[i] = Math.max(0, Math.min(255, l + (d[i] - l) * t.sat));
      d[i + 1] = Math.max(0, Math.min(255, l + (d[i + 1] - l) * t.sat));
      d[i + 2] = Math.max(0, Math.min(255, l + (d[i + 2] - l) * t.sat));
    }
  }

  if (t.levels) {
    const L = t.levels - 1;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      d[i] = Math.round((d[i] / 255) * L) * (255 / L);
      d[i + 1] = Math.round((d[i + 1] / 255) * L) * (255 / L);
      d[i + 2] = Math.round((d[i + 2] / 255) * L) * (255 / L);
    }
  }

  if (t.outline) {
    const ink = t.ink ?? 0x120a14;
    const ir = (ink >> 16) & 255, ig = (ink >> 8) & 255, ib = ink & 255;
    const a0 = new Uint8Array(W * H);
    for (let p = 0; p < W * H; p++) a0[p] = d[p * 4 + 3];
    for (let pass = 0; pass < t.outline; pass++) {
      const grew = [];
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const p = y * W + x;
          if (a0[p]) continue;
          let near = false;
          for (let dy = -1; dy <= 1 && !near; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx, ny = y + dy;
              if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
              if (a0[ny * W + nx]) { near = true; break; }
            }
          }
          if (!near) continue;
          d[p * 4] = ir; d[p * 4 + 1] = ig; d[p * 4 + 2] = ib; d[p * 4 + 3] = 255;
          grew.push(p);
        }
      }
      for (const p of grew) a0[p] = 1;
    }
  }

  if (t.soft) {
    const a1 = new Uint8Array(W * H);
    for (let p = 0; p < W * H; p++) a1[p] = d[p * 4 + 3];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const p = y * W + x;
        if (!a1[p]) continue;
        const up = y > 0 ? a1[p - W] : 0;
        const lf = x > 0 ? a1[p - 1] : 0;
        if (!up || !lf) {
          d[p * 4] = Math.min(255, d[p * 4] + 44);
          d[p * 4 + 1] = Math.min(255, d[p * 4 + 1] + 44);
          d[p * 4 + 2] = Math.min(255, d[p * 4 + 2] + 44);
        }
      }
    }
  }

  c2.putImageData(img, 0, 0);
  return cv;
}

function restyle(scene, key, t) {
  if (!t) return;
  const texture = scene.textures.get(key);
  const src = texture && texture.getSourceImage();
  if (!src || !src.width) return;
  const cv = applyTreat(src, t);
  scene.textures.remove(key);
  scene.textures.addCanvas(key, cv);
}

/**
 * 角色專用後處理（方向 2/4/5）：在真 48×56 畫布上逐像素做。
 *   ① 五階色調 —— 像素藝術靠色階分層，不是靠漸層
 *   ② 描邊改「鄰接填色的暗化版」，不用純黑（純黑描邊像貼紙）
 *   ③ Rim light —— 上／左 1px 暖亮邊，下／右 1px 冷暗邊
 */
function polishTexture(scene, key) {
  const t = scene.textures.get(key);
  const src = t && t.getSourceImage();
  if (!src || !src.width || typeof src.getContext !== 'function') return;

  const W = src.width, H = src.height, N = W * H;
  const ctx = src.getContext('2d');
  if (!ctx || typeof ctx.getImageData !== 'function') return;
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;

  const A = new Uint8Array(N);
  for (let p = 0; p < N; p++) A[p] = d[p * 4 + 3] > 8 ? 1 : 0;

  // ① 五階
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    d[i] = Math.round(d[i] / 51) * 51;
    d[i + 1] = Math.round(d[i + 1] / 51) * 51;
    d[i + 2] = Math.round(d[i + 2] / 51) * 51;
  }
  const base = new Uint8ClampedArray(d);
  const luma = (a, o) => a[o] * 0.299 + a[o + 1] * 0.587 + a[o + 2] * 0.114;

  // ② 描邊重上色
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      if (!A[p]) continue;
      const o = p * 4;
      if (luma(base, o) >= 40) continue;
      let sr = 0, sg = 0, sb = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const q = ny * W + nx;
          if (!A[q]) continue;
          const qo = q * 4;
          if (luma(base, qo) < 48) continue;
          sr += base[qo]; sg += base[qo + 1]; sb += base[qo + 2]; n++;
        }
      }
      if (!n) continue;
      d[o] = (sr / n) * 0.52;
      d[o + 1] = (sg / n) * 0.48;
      d[o + 2] = (sb / n) * 0.66;
    }
  }

  // ③ Rim light
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      if (!A[p]) continue;
      const o = p * 4;
      if (luma(d, o) < 40) continue;            // 唔好照亮描邊
      const up = y > 0 ? A[p - W] : 0, lf = x > 0 ? A[p - 1] : 0;
      const dn = y < H - 1 ? A[p + W] : 0, rt = x < W - 1 ? A[p + 1] : 0;
      if (!up || !lf) {
        d[o] = Math.min(255, d[o] + 44);
        d[o + 1] = Math.min(255, d[o + 1] + 32);
        d[o + 2] = Math.min(255, d[o + 2] + 14);
      } else if (!dn || !rt) {
        d[o] *= 0.76; d[o + 1] *= 0.78; d[o + 2] *= 0.88;
      }
    }
  }

  ctx.putImageData(img, 0, 0);
}

// ══════════════════════════════════════════════════════════════
//  主角：足底固定在 y=27，骨架由下往上推 —— 改比例也不會飄
//  pose 0=中立 1=左腳踏前 2=中立 3=右腳踏前
// ══════════════════════════════════════════════════════════════
const GAIT = [
  { l: 0, r: 0, bob: 0, arm: 0, lean: 0 },
  { l: -1, r: 0, bob: 1, arm: 1, lean: 0 },
  { l: -1, r: 0, bob: 2, arm: 1, lean: 0 },
  { l: 0, r: 0, bob: 0, arm: 0, lean: 0 },
  { l: 0, r: -1, bob: 1, arm: -1, lean: 0 },
  { l: 0, r: -1, bob: 2, arm: -1, lean: 0 },
];

// 方向 6：6 格行走。4 格在 48×56 解析度下會明顯跳格。
export const HERO_FRAMES = GAIT.length;

// 把 24×28 的繪圖座標放大到 48×56。
// 身體仍以 2px 為單位（保持像素剪影一致），外圍細節由 polishTexture 用真 1px 畫。
function scaled(g, k) {
  const s = Object.create(g);
  s.r = (x, y, w, h, c) => g.r(x * k, y * k, w * k, h * k, c);
  s.p = (x, y, c) => { for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) g.p(x * k + dx, y * k + dy, c); };
  s.clear = (x, y, w, h) => g.clear(x * k, y * k, w * k, h * k);
  s.ell = (cx, cy, rx, ry, c) => g.ell(cx * k, cy * k, rx * k, ry * k, c);
  s.vol = (cx, cy, rx, ry, c) => g.vol(cx * k, cy * k, rx * k, ry * k, c);
  s.shadow = (cx, cy, rx, ry, a) => g.shadow(cx * k, cy * k, rx * k, ry * k, a);
  return s;
}

function drawHero(g, spec, pose = 0, style = 's1') {
  const cfg = HERO_STYLES[style] || HERO_STYLES.s1;
  const { headH, bodyH, legH, headW, bodyW } = cfg;
  const G = GAIT[((pose % 4) + 4) % 4];

  const cloth = spec.color;
  const cl = shade(cloth, 0.36), cd = shadeC(cloth, -0.42), cin = shadeC(cloth, -0.7);

  const feet = 27;
  const bootH = Math.max(2, Math.round(legH * 0.5));
  const legTop = feet - legH;
  const bodyBot = legTop;
  const bodyTop = bodyBot - bodyH + G.bob;
  const headBot = bodyTop;
  const headTop = headBot - headH;
  const oy = headTop - 9;                 // 帽子 / 武器的整體位移
  const bx = Math.round(12 - bodyW / 2);
  const hx = Math.round(12 - headW / 2);

  g.shadow(12, feet - 1, 7, 2, 0.34);

  // ── 腿：上粗下細，抬腳時膝蓋以上留短一點 ──
  const thighH = Math.max(1, legH - bootH + 1);
  g.r(8, legTop, 3, thighH, cd);
  g.r(14, legTop, 3, thighH, cd);

  // 靴子（抬腳 = 整體上移 1 格）用深棕，跟布料分開，腳才看得見
  const bY = feet - bootH;
  g.vol(7, bY + G.l, 4, bootH, C.woodD, { top: 0.4 });
  g.vol(13, bY + G.r, 4, bootH, C.woodD, { top: 0.4 });

  // ── 手臂：往內靠 1 格（不要像衣架），並隨步伐前後擺 ──
  g.vol(bx - 2, bodyTop + 1 + G.arm, 3, bodyH, cloth, { top: 0.22 });
  g.vol(bx + bodyW - 1, bodyTop + 1 - G.arm, 3, bodyH, cloth, { top: 0.22 });
  // 手掌（皮膚色）
  g.r(bx - 2, bodyTop + bodyH + G.arm, 3, 2, C.skinD);
  g.r(bx + bodyW - 1, bodyTop + bodyH - G.arm, 3, 2, C.skin);

  // ── 身：上闊下窄（壯士型），再加腰帶 ──
  g.vol(bx, bodyTop, bodyW, bodyH, cloth);
  // 腰部收窄 1 格 → 不再是方塊
  g.clear(bx, bodyTop + bodyH - 1, 1, 1);
  g.clear(bx + bodyW - 1, bodyTop + bodyH - 1, 1, 1);
  g.r(bx, bodyTop, bodyW, 1, cl);                        // 肩頂亮
  g.r(bx + 1, bodyTop, bodyW - 2, 1, shade(cloth, 0.5));  // 肩線
  g.r(bx + 1, bodyTop + bodyH - 2, bodyW - 2, 2, cd);    // 腰帶（緊貼收窄處）
  const mid = bx + Math.round(bodyW / 2) - 1;
  g.r(mid, bodyTop + bodyH - 2, 2, 2, C.gold);           // 腰扣
  g.p(mid, bodyTop + bodyH - 2, shade(C.gold, 0.5));
  g.r(bx + 2, bodyTop + 1, 2, 2, shade(cloth, 0.16));    // 胸口高光

  // ── 頸（短，但要有）──
  g.r(11, headBot - 1, 2, 2, C.skinD);

  // ── 頭：圓角矩形 + 頭髮 ──
  g.vol(hx, headTop, headW, headH, C.skin, { top: 0.30, side: -0.34 });
  g.clear(hx, headTop, 1, 1);                            // 四角削圓
  g.clear(hx + headW - 1, headTop, 1, 1);
  g.clear(hx, headBot - 1, 1, 1);
  g.clear(hx + headW - 1, headBot - 1, 1, 1);
  g.r(hx, headTop + 2, 1, Math.max(1, headH - 4), shade(C.skin, 0.2));
  g.r(hx + headW - 1, headTop + 2, 1, Math.max(1, headH - 4), shadeC(C.skin, -0.3));
  g.r(hx, headBot - 1, headW, 1, shadeC(C.skin, -0.36));  // 下巴暗

  // 頭發：頂上 2 行 + 兩側鬢角，不然像光頭
  const hair = spec.hair ?? 0x2f2119;
  g.r(hx + 1, headTop, headW - 2, 1, hair);
  g.r(hx + 1, headTop + 1, 2, 1, hair);
  g.r(hx + headW - 3, headTop + 1, 2, 1, hair);
  g.r(hx, headTop + 1, 1, 3, hair);              // 左鬢
  g.r(hx + headW - 1, headTop + 1, 1, 3, hair);  // 右鬢
  g.p(hx + Math.round(headW / 2) - 1, headTop + 1, shade(hair, 0.24));

  // 五官：眼偏下（斜俯視），但要低於帽簷
  const eyeY = headTop + headH - 4;
  eye(g, hx + 2, eyeY);
  eye(g, hx + headW - 4, eyeY);
  mouth(g, hx + Math.round(headW / 2) - 1, eyeY + 2, 2);

  hat(g, spec.hat, hx, headTop, headW, cloth, cl, cd);
  weapon(g, spec.weapon, bx + bodyW + 1, bodyTop, bodyH);

  return g;
}

// ══════════════════════════════════════════════════════════════
//  怪物
// ══════════════════════════════════════════════════════════════
function drawFoe(g, s) {
  const c = s.color;
  const l = shade(c, 0.40), d = shadeC(c, -0.42), k = shadeC(c, -0.68);

  switch (s.shape) {
    case 'bat': {
      g.shadow(12, 26, 7, 2.4, 0.26);
      g.vol(1, 13, 8, 5, d, { top: 0.2 });
      g.vol(15, 13, 8, 5, d, { top: 0.2 });
      g.r(1, 13, 8, 1, shade(d, 0.3));
      g.r(15, 13, 8, 1, shade(d, 0.3));
      g.vol(8, 13, 8, 9, c);
      g.ell(12, 12, 4, 3, c);
      g.ell(12, 11, 4, 1, l);
      g.r(8, 8, 2, 3, c); g.r(14, 8, 2, 3, d);            // 耳
      g.p(8, 8, k); g.p(15, 8, k);
      eye(g, 9, 14); eye(g, 13, 14);
      g.r(11, 18, 2, 1, C.bone);                          // 牙
      break;
    }

    case 'zombie': {
      g.shadow(12, 27, 8, 3, 0.32);
      g.r(8, 22, 3, 5, k); g.r(13, 22, 3, 5, k);           // 腿
      g.r(7, 26, 4, 2, k); g.r(13, 26, 4, 2, k);           // 腳
      g.r(7, 14, 10, 9, c);                                // 軀體
      g.r(7, 14, 10, 2, l);
      g.r(7, 21, 10, 2, d);                                // 下擺破爛
      g.r(8, 23, 2, 2, d); g.r(13, 23, 2, 2, d);
      g.r(2, 15, 5, 2, d); g.r(17, 15, 5, 2, d);           // 僵直前伸的手臂
      g.r(1, 15, 2, 2, k); g.r(21, 15, 2, 2, k);
      g.r(8, 6, 8, 8, c);                                  // 頭
      g.r(8, 6, 8, 1, l);
      g.r(9, 5, 6, 1, k);                                  // 亂髮
      g.p(10, 10, 0xff5a5a); g.p(13, 10, 0xff5a5a);        // 紅眼
      g.r(10, 13, 4, 1, k);                                // 嘴
      g.p(11, 13, C.bone); g.p(13, 13, C.bone);
      break;
    }

    case 'dragon': {
      g.shadow(12, 27, 10, 3, 0.34);
      g.r(1, 23, 6, 2, d); g.r(0, 22, 3, 2, d);            // 尾巴
      g.r(9, 22, 3, 4, k); g.r(14, 22, 3, 4, k);           // 腿
      g.vol(4, 14, 5, 6, d);                               // 翅膀
      g.r(4, 13, 1, 7, k); g.r(7, 14, 1, 6, k);
      g.vol(12, 19, 8, 7, c);                              // 身體
      g.vol(12, 22, 5, 3, l);                              // 腹部
      g.r(9, 12, 4, 7, c);                                 // 頸
      g.r(9, 7, 9, 6, c);                                  // 頭
      g.r(9, 7, 9, 1, l);
      g.r(15, 10, 5, 3, c); g.r(15, 10, 5, 1, l);          // 吻
      g.r(18, 11, 2, 1, k);                                // 鼻孔
      g.r(9, 4, 2, 3, d); g.r(12, 4, 2, 2, d);             // 角
      g.r(10, 12, 2, 3, l); g.r(11, 12, 1, 3, k);          // 背上尖刺
      g.r(14, 8, 2, 2, k); g.p(15, 8, 0xffd24d);           // 黃瞳
      break;
    }

    case 'feather': {
      g.shadow(12, 25, 5, 2, 0.18);
      g.r(11, 4, 2, 20, l);                    // 羽軸
      g.r(7, 7, 4, 1, c); g.r(13, 7, 4, 1, c);     // 羽枝（左右交錯）
      g.r(6, 10, 5, 1, c); g.r(13, 10, 5, 1, c);
      g.r(6, 13, 5, 1, c); g.r(13, 13, 5, 1, c);
      g.r(7, 16, 4, 1, c); g.r(13, 16, 4, 1, c);
      g.r(8, 19, 3, 1, d); g.r(13, 19, 3, 1, d);
      g.r(9, 22, 2, 1, d); g.r(13, 22, 2, 1, d);
      g.r(10, 11, 2, 2, k); g.p(11, 12, 0xff5a5a);
      g.r(13, 11, 2, 2, k); g.p(14, 12, 0xff5a5a);
      break;
    }

    case 'bottle': {
      g.shadow(12, 26, 7, 2, 0.26);
      g.r(6, 11, 12, 13, c);                   // 瓶身
      g.r(6, 11, 12, 1, l);
      g.r(6, 23, 12, 1, d);
      g.r(8, 15, 8, 4, 0xe8e0c8);              // 標籤
      g.r(10, 16, 4, 2, d);
      g.r(9, 8, 6, 3, shadeC(c, -0.3));        // 瓶口
      g.r(9, 5, 6, 3, 0xb07a4a);               // 軟木塞
      g.r(3, 15, 3, 2, c); g.r(18, 15, 3, 2, c);          // 手臂
      g.r(9, 12, 2, 2, k); g.p(10, 13, 0x7fd0e8);
      g.r(13, 12, 2, 2, k); g.p(14, 13, 0x7fd0e8);
      g.p(17, 24, k); g.r(11, 25, 2, 1, k);    // 滴墨
      break;
    }

    case 'fungus': {
      g.shadow(12, 26, 8, 2.4, 0.24);
      g.vol(12, 12, 9, 5, c);                  // 寬傘
      g.r(3, 12, 18, 3, c);
      g.r(3, 14, 18, 1, d);
      g.p(8, 10, 0xfff3a0); g.p(9, 10, 0xfff3a0);        // 發光斑點
      g.p(15, 11, 0xfff3a0); g.p(16, 11, 0xfff3a0);
      g.p(12, 8, 0xfff3a0);
      g.r(9, 15, 6, 9, l);                     // 柄
      g.r(9, 15, 1, 9, 0xe8e0d0);
      g.r(8, 24, 3, 2, 0xe8e0d0); g.r(13, 24, 3, 2, 0xe8e0d0);   // 腳
      g.r(10, 19, 2, 2, k); g.r(13, 19, 2, 2, k);
      break;
    }

    case 'pot': {
      g.shadow(12, 26, 7, 2, 0.24);
      g.vol(12, 17, 8, 8, c);                  // 罐身
      g.r(6, 6, 12, 2, shadeC(c, 0.18));       // 罐沿
      g.r(7, 8, 10, 3, d);                     // 罐口
      g.r(10, 13, 1, 5, k); g.r(11, 17, 2, 1, k); g.r(13, 18, 1, 3, k);   // 裂紋
      g.r(5, 21, 14, 1, shadeC(c, -0.32));     // 紋帶
      g.r(9, 12, 2, 1, 0xffb84d); g.r(14, 12, 2, 1, 0xffb84d);   // 裂縫透光
      g.r(8, 24, 2, 2, d); g.r(14, 24, 2, 2, d);
      break;
    }

    case 'terracotta': {
      g.shadow(12, 26, 6, 2, 0.26);
      g.r(8, 21, 3, 5, d); g.r(13, 21, 3, 5, d);          // 腿
      g.r(7, 26, 4, 2, 0x8a7a6a); g.r(12, 26, 4, 2, 0x8a7a6a);
      g.r(8, 12, 8, 10, c);                    // 甲身
      g.r(8, 15, 8, 1, shadeC(c, -0.3)); g.r(8, 18, 8, 1, shadeC(c, -0.3));
      g.r(2, 13, 6, 1, 0x8a7a6a); g.r(2, 13, 1, 12, 0x8a7a6a);  // 長矛
      g.r(20, 14, 3, 2, c);                    // 左臂
      g.r(8, 5, 8, 7, 0xd8c8a8);               // 頭
      g.r(7, 3, 10, 3, 0x8a7a6a);              // 頭盔
      g.r(6, 5, 2, 3, 0x8a7a6a); g.r(16, 5, 2, 3, 0x8a7a6a);   // 盔耳
      g.r(10, 8, 2, 1, k); g.r(13, 8, 2, 1, k);           // 眼縫
      break;
    }

    case 'kite': {
      g.shadow(12, 25, 5, 2, 0.18);
      g.r(9, 4, 7, 2, c);                      // 菱形本體（堆疊矩形）
      g.r(6, 6, 13, 3, c);
      g.r(4, 9, 17, 5, c);
      g.r(6, 14, 13, 3, c);
      g.r(9, 17, 7, 2, c);
      g.r(11, 4, 2, 15, l); g.r(4, 11, 17, 1, l);         // 骨架
      g.r(9, 9, 2, 2, k); g.p(10, 10, 0x5affb0);
      g.r(13, 9, 2, 2, k); g.p(14, 10, 0x5affb0);
      g.r(12, 19, 1, 4, d); g.r(13, 23, 1, 2, 0xff8a3a);  // 尾巴
      g.r(14, 21, 2, 1, 0xff8a3a); g.r(11, 20, 1, 1, 0xffd24d);
      break;
    }

    case 'paper': {
      g.shadow(12, 25, 7, 2, 0.20);
      g.r(4, 8, 15, 13, c);                    // 紙身
      g.r(4, 8, 15, 1, l);                     // 頂邊受光
      g.r(4, 20, 15, 1, d);                    // 底邊
      g.r(15, 8, 4, 4, d);                     // 右上摺角
      g.r(15, 8, 3, 1, l);                     // 摺邊高光
      g.r(6, 21, 2, 2, c); g.r(11, 21, 3, 2, c); g.r(17, 21, 2, 2, c);  // 撕爛的下緣
      g.r(6, 17, 11, 1, shadeC(c, -0.25));     // 紙紋
      g.r(7, 11, 3, 3, k); g.p(8, 12, 0xff5a5a);
      g.r(13, 11, 3, 3, k); g.p(14, 12, 0xff5a5a);
      g.p(2, 10, c); g.p(21, 14, c); g.p(3, 19, d);   // 飄散的碎屑
      break;
    }

    case 'ink': {
      g.shadow(12, 26, 8, 2.5, 0.26);
      g.vol(12, 13, 9, 8, c);                  // 圓頂
      g.r(3, 13, 18, 6, c);                    // 下身
      g.r(5, 19, 3, 4, c); g.r(5, 23, 2, 2, d);           // 滴落
      g.r(11, 19, 3, 6, c); g.r(11, 25, 2, 2, d);
      g.r(16, 19, 3, 3, c);
      g.r(6, 8, 1, 4, l); g.r(7, 7, 4, 1, l);  // 高光弧
      g.r(9, 11, 7, 6, 0xf4f4ff);              // 單眼白
      g.r(11, 13, 3, 3, k); g.p(12, 14, 0xff3a3a);
      break;
    }

    case 'worm': {
      g.shadow(12, 26, 7, 2, 0.22);
      g.vol(6, 21, 5, 4, c);                   // 尾節
      g.vol(12, 18, 5, 4, shadeC(c, 0.12));    // 中節
      g.vol(17, 13, 5, 4.5, l);                // 頭節（最亮）
      g.r(9, 19, 1, 3, d); g.r(14, 15, 1, 3, d);          // 節間凹線
      g.r(16, 11, 2, 2, k); g.p(17, 12, 0xffe45a);
      g.r(19, 11, 2, 2, k); g.p(20, 12, 0xffe45a);
      g.r(17, 7, 1, 3, d); g.r(20, 8, 1, 2, d);          // 觸角
      g.r(1, 25, 4, 1, 0xd8cfae);              // 嘴邊的書頁碎片
      g.r(2, 23, 2, 1, 0xd8cfae);
      break;
    }

    case 'spike': {
      g.shadow(12, 26, 8, 2, 0.24);
      g.vol(12, 19, 8, 6, c);                  // 低矮身體
      g.r(4, 13, 3, 8, d); g.p(5, 12, l);      // 五根背刺
      g.r(8, 11, 3, 10, d); g.p(9, 10, l);
      g.r(12, 10, 3, 11, d); g.p(13, 9, l);
      g.r(16, 11, 3, 10, d); g.p(17, 10, l);
      g.r(20, 13, 3, 8, d); g.p(21, 12, l);
      g.r(9, 17, 2, 2, k); g.r(14, 17, 2, 2, k);
      g.r(7, 25, 2, 2, d); g.r(15, 25, 2, 2, d);          // 腳
      break;
    }

    case 'spider': {
      g.shadow(12, 26, 9, 2, 0.20);
      g.r(2, 12, 1, 2, d); g.r(2, 14, 6, 1, d); g.r(3, 20, 1, 5, d);       // 左長腳
      g.r(21, 12, 1, 2, d); g.r(16, 14, 6, 1, d); g.r(20, 20, 1, 5, d);    // 右長腳
      g.r(5, 15, 1, 2, c); g.r(6, 17, 5, 1, c); g.r(5, 22, 1, 3, c);
      g.r(18, 15, 1, 2, c); g.r(13, 17, 5, 1, c); g.r(18, 22, 1, 3, c);
      g.vol(12, 20, 5, 5, c);                  // 腹
      g.vol(12, 13, 4, 3.5, l);                // 頭
      g.p(10, 12, 0xff3a3a); g.p(12, 11, 0xff3a3a);
      g.p(13, 12, 0xff3a3a); g.p(11, 14, 0xff3a3a); g.p(14, 14, 0xff3a3a);  // 眼群
      break;
    }

    case 'tesla': {
      g.shadow(12, 26, 7, 2, 0.30);
      g.r(2, 10, 3, 1, 0xfff3a0); g.r(4, 8, 2, 2, l);     // 電弧（先畫，球會蓋住中段）
      g.r(19, 11, 3, 1, 0xfff3a0); g.r(18, 13, 2, 2, l);
      g.r(9, 3, 1, 3, 0xfff3a0); g.r(13, 3, 1, 3, l);
      g.vol(12, 16, 8, 8, c);                  // 核心球
      g.r(8, 15, 8, 1, 0xfff3a0);              // 內圈電光
      g.r(9, 18, 6, 1, 0xfff3a0);
      g.r(9, 24, 6, 2, d);                     // 底座
      break;
    }

    case 'pirate': {
      g.shadow(12, 27, 8, 3, 0.3);
      g.r(8, 22, 3, 5, k); g.r(13, 22, 3, 5, k);           // 腿
      g.r(7, 26, 4, 2, 0x6b4a2a); g.r(13, 26, 4, 2, 0x6b4a2a);  // 靴
      g.r(7, 14, 10, 9, c);                                // 軀體
      g.r(7, 17, 10, 1, shadeC(c, -0.3));                  // 間條
      g.r(7, 20, 10, 1, shadeC(c, -0.3));
      g.r(2, 15, 5, 2, c); g.r(17, 15, 5, 2, c);            // 手臂
      g.r(19, 8, 2, 10, 0xdfe6f0);                         // 彎刀
      g.r(17, 16, 4, 2, 0x8a7a4a);                         // 刀柄護手
      g.r(8, 7, 8, 7, 0xd8b48c);                           // 頭
      g.r(7, 5, 10, 3, 0xb03a3a);                          // 頭巾
      g.r(15, 4, 3, 2, 0xb03a3a);                          // 巾尾
      g.r(8, 9, 9, 1, k);                                  // 眼罩帶
      g.r(9, 9, 3, 2, k);                                  // 眼罩
      g.p(13, 10, 0x2a2018);                               // 另一隻眼
      g.r(9, 13, 6, 2, 0x6a5a4a);                          // 鬍
      break;
    }

    case 'brute': {
      g.shadow(12, 27, 11, 3.4, 0.34);
      g.r(6, 21, 5, 6, k); g.r(13, 21, 5, 6, k);           // 粗腿
      g.ell(12, 18, 10, 8, c);                             // 圈形身軀
      g.ell(12, 15, 8, 4, l);                              // 受光
      g.ell(3, 14, 4, 4, d); g.ell(21, 14, 4, 4, d);       // 巨肩
      g.r(1, 15, 4, 8, k); g.r(19, 15, 4, 8, k);           // 粗臂
      g.r(0, 22, 4, 3, k); g.r(20, 22, 4, 3, k);           // 拳
      g.vol(12, 9, 7, 6, c);                               // 頭
      g.vol(12, 6, 7, 3, l);
      g.r(8, 8, 8, 2, k);                                  // 深眉
      g.p(10, 11, 0xff7040); g.p(14, 11, 0xff7040);        // 小紅眼
      g.r(8, 13, 2, 2, C.bone); g.r(14, 13, 2, 2, C.bone); // 旗牙
      g.r(5, 4, 3, 2, d); g.r(16, 4, 3, 2, d);             // 臂甲尖
      break;
    }

    case 'beetle': {
      g.shadow(12, 27, 9, 3, 0.32);
      g.r(2, 20, 4, 1, k); g.r(18, 20, 4, 1, k);           // 觸鬚
      g.r(3, 23, 4, 1, k); g.r(17, 23, 4, 1, k);           // 腳
      g.ell(12, 22, 10, 8, k);                            // 殼（暗）
      g.ell(12, 22, 9, 7, c);
      g.ell(12, 19, 8, 3, l);                             // 殼背反光
      g.r(12, 15, 1, 13, d);                              // 中縫
      g.ell(11, 21, 3, 2, shade(c, 0.2));
      g.vol(8, 14, 8, 5, d);                              // 頭
      eye(g, 9, 16); eye(g, 13, 16);
      g.r(5, 13, 2, 2, k); g.r(17, 13, 2, 2, k);           // 大顎
      break;
    }

    case 'wisp': {
      g.shadow(12, 27, 5, 2, 0.2);
      g.ell(12, 16, 11, 10, 'rgba(255,255,255,0.06)');     // 靈氣
      g.ell(12, 16, 8, 7, 'rgba(255,255,255,0.10)');
      g.ell(12, 17, 7, 7, k);
      g.ell(12, 17, 6, 6, c);
      g.ell(12, 14, 5, 3, l);
      g.ell(11, 14, 2, 1, shade(c, 0.6));
      g.r(9, 23, 2, 3, d); g.r(13, 23, 2, 4, d);           // 火舌
      eye(g, 9, 16); eye(g, 13, 16);
      break;
    }

    case 'crab': {
      g.shadow(12, 27, 10, 3, 0.32);
      // 螯
      g.vol(0, 15, 5, 5, k); g.vol(1, 14, 2, 2, d);
      g.vol(19, 15, 5, 5, k); g.vol(21, 14, 2, 2, d);
      // 腿
      g.r(3, 24, 4, 1, k); g.r(17, 24, 4, 1, k);
      g.r(4, 26, 3, 1, k); g.r(17, 26, 3, 1, k);
      // 殼
      g.ell(12, 21, 9, 6, k);
      g.ell(12, 21, 8, 5, c);
      g.ell(12, 19, 7, 2, l);
      g.ell(10, 20, 3, 1, shade(c, 0.25));
      // 眼柱
      g.r(9, 12, 2, 4, d); g.r(13, 12, 2, 4, d);
      eye(g, 9, 11); eye(g, 13, 11);
      break;
    }

    case 'ghost': {
      g.shadow(12, 26, 7, 2.4, 0.2);
      g.ell(12, 17, 8, 8, k);
      g.ell(12, 17, 7, 7, c);
      g.ell(12, 14, 5, 3, l);
      // 下擺波浪
      for (let i = 0; i < 4; i++) g.r(5 + i * 4, 23, 4, 3, i % 2 ? c : k);
      // 眼窩（空洞）
      g.r(8, 15, 3, 3, k); g.r(13, 15, 3, 3, k);
      g.r(9, 16, 1, 1, 'rgba(255,255,255,0.85)');
      g.r(14, 16, 1, 1, 'rgba(255,255,255,0.85)');
      g.r(11, 20, 2, 2, k);
      break;
    }

    case 'crown': {
      // 首領：大史萊姆 + 王冠
      g.shadow(12, 27, 11, 3.4, 0.4);
      g.ell(12, 20, 11, 9, k);
      g.ell(12, 20, 10, 8, c);
      g.ell(12, 16, 8, 3, l);
      g.ell(10, 17, 3, 2, shade(c, 0.3));
      eye(g, 8, 19); eye(g, 14, 19);
      g.r(10, 24, 4, 1, k);
      // 王冠
      g.r(5, 6, 14, 4, C.goldD);
      g.r(5, 6, 14, 1, shade(C.gold, 0.4));
      g.r(5, 5, 2, 2, C.gold); g.r(11, 4, 2, 3, C.gold); g.r(17, 5, 2, 2, C.gold);
      g.p(11, 3, C.white);
      g.r(9, 7, 2, 2, 0xd0324b);                           // 紅寶石
      g.r(14, 7, 1, 1, 0x4ea0d0);
      break;
    }

    case 'blob':
    default: {
      g.shadow(12, 26, 8, 2.8, 0.3);
      g.ell(12, 21, 8, 6, k);
      g.ell(12, 21, 7, 5, c);
      g.ell(12, 18, 6, 2, l);
      g.ell(10, 18, 2, 1, shade(c, 0.55));
      g.r(6, 22, 2, 2, d);
      eye(g, 9, 17); eye(g, 13, 17);
      mouth(g, 11, 21, 2, k);
      break;
    }
  }
}

// ══════════════════════════════════════════════════════════════
//  對外接口
// ══════════════════════════════════════════════════════════════

// 主角：24×28 格 ×2 = 48×56 px。
// 跟 RO Survivor 的體型比例（主角約為小怪 1.6 倍）；
// 舊版 ×4 = 96×112，佔版面太大。
export function heroBlock() { return 2; }

export function makeHero(scene, key, spec) {
  const style = getHeroStyle();
  const treat = HERO_STYLES[style].treat;

  // 方向 1：實體貼圖 48×56、block=1 —— 一個美術像素 = 1 貼圖像素
  // （舊版是 24×28 再 ×2 放大，每個像素粗一倍）
  for (let p = 0; p < HERO_FRAMES; p++) {
    const k = p === 0 ? key : key + '_w' + p;
    tex(scene, k, GRID_W * 2, GRID_H * 2, 1, g => drawHero(scaled(g, 2), spec, p, style));
    restyle(scene, k, treat);
    polishTexture(scene, k);
  }
}

// 怪物：由半徑反推縮放格。上限 4（首領），下限 1（蝠）
function foeBlock(r) {
  return Math.max(1, Math.min(4, Math.round(r / 9)));
}

export function makeFoe(scene, key, spec) {
  tex(scene, key, GRID_W, GRID_H, foeBlock(spec.r), g => {
    if (spec.boss) bossAura(g);
    drawFoe(g, spec);
    if (spec.boss) bossHalo(g);
  });
  walkFrame(scene, key);
}

// ── 首領專屬：金色光環 + 金冠，一眼分得出係王 ──
function bossAura(g) {
  for (let i = 0; i < 3; i++) {
    g.ell(12, 21, 11 - i * 2, 7 - i * 1.5, `rgba(255,206,90,${0.09 + i * 0.05})`);
  }
}
function bossHalo(g) {
  g.r(8, 0, 8, 1, shade(C.gold, 0.6));
  g.r(5, 1, 14, 1, C.gold);
  g.r(3, 2, 18, 1, C.goldD);
  g.p(11, 3, 0xff5252);
  g.p(12, 3, 0xff5252);
  g.p(4, 2, 0xff5252);
  g.p(19, 2, 0xff5252);
}

// 用真 spritesheet 就設 false，否則程式會在靚圖上硬加抖動
export const WALK_AUTO = true;

function walkFrame(scene, key) {
  if (!WALK_AUTO) return;
  if (key.startsWith('p_')) return;          // 主角已在 makeHero 逐格畫好
  if (!scene.textures.exists(key)) return;

  const texture = scene.textures.get(key);
  const src = texture && texture.getSourceImage();
  if (!src || !src.width) return;

  const W = src.width, H = src.height;
  const sq = Math.max(2, Math.round(H * 0.045));
  const dy = Math.max(1, Math.round(H * 0.04));

  // 圓形生物不可以切腿（會撕裂），改用整體壓扁 / 抬高 = 呼吸式步態
  const variants = [
    { suf: '_w1', y: -dy, h: H },
    { suf: '_w2', y: sq, h: H - sq },
    { suf: '_w3', y: -dy, h: H },
  ];

  for (const v of variants) {
    const out = key + v.suf;
    if (scene.textures.exists(out)) continue;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(src, 0, 0, W, H, 0, v.y, W, v.h);
    scene.textures.addCanvas(out, cv);
  }
}

// ── 掉落物 / 投射物 ──────────────────────────────────────────
export function makeItems(scene) {
  // 經驗寶石：亮翠綠（用戶 2026-12：暗翡翠太細太暗，主圖見唔到）
  tex(scene, 'gem', 10, 10, 2, g => {
    g.ell(5, 5, 4.6, 4.6, 'rgba(10,55,35,0.95)');
    g.ell(5, 5, 3.8, 3.8, 0x2fe08a);
    g.ell(5, 6, 3.2, 2.4, 0x1fbf72);
    g.ell(4, 4, 2.0, 1.7, 0xbdffdd);
    g.p(5, 2, 0xffffff);
  });

  // 箭
  tex(scene, 'shot_arrow', 10, 4, 2, g => {
    g.r(0, 1, 7, 1, C.wood);
    g.r(0, 1, 3, 1, C.woodD);
    g.r(7, 1, 3, 1, C.steel);
    g.p(9, 1, C.white);
    g.r(0, 0, 2, 1, C.bone); g.r(0, 2, 2, 1, C.bone);
  });

  // 長矛（穿透）
  tex(scene, 'shot_spear', 12, 4, 2, g => {
    g.r(0, 1, 9, 2, C.wood);
    g.r(0, 1, 9, 1, shade(C.wood, 0.35));
    g.r(9, 0, 3, 4, C.steel);
    g.r(9, 1, 2, 1, C.white);
  });

  // 長槍（貫日）
  tex(scene, 'shot_lance', 14, 4, 2, g => {
    g.r(0, 1, 11, 2, 0xfff0b0);
    g.r(0, 1, 11, 1, 0xffffff);
    g.r(11, 0, 3, 4, 0xffd24a);
    g.p(13, 1, 0xffffff);
  });

  // 魔法彈
  tex(scene, 'shot_orb', 10, 10, 2, g => {
    g.ell(5, 5, 4.4, 4.4, 'rgba(179,136,255,0.30)');
    g.ell(5, 5, 3.2, 3.2, 0xb388ff);
    g.ell(5, 4, 1.6, 1.4, 0xf0e6ff);
    g.p(4, 3, C.white);
  });

  // 聖光彈
  tex(scene, 'shot_holy', 10, 10, 2, g => {
    g.ell(5, 5, 4.4, 4.4, 'rgba(255,240,170,0.32)');
    g.ell(5, 5, 3.2, 3.2, 0xfff0aa);
    g.r(4, 2, 2, 6, 0xffffff);
    g.r(2, 4, 6, 2, 0xffffff);
    g.p(4, 4, C.white);
  });
}

// ── 地面貼圖 & 雜物 ──────────────────────────────────────────
// 固定種子，令每次開機的地磚紋理一致
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const GROUND_TILE = 32;      // 32 格 × 4 px = 128 px，TileSprite 重複用（越大越睇唔出重複）
const GROUND_PX = 4;         // 每個美術格 = 4 貼圖像素 → 貼圖 128×128
const GROUND_RES = GROUND_TILE * GROUND_PX;

const hx = v => '#' + (v >>> 0).toString(16).padStart(6, '0');

/**
 * 方向 3：地面材質細節 —— 在真 128×128 畫布上用 1px 畫。
 * 旧版只有 32×32 格、每格 4px，所以草、磚縫、砂粒根本沒畫得出來。
 * 全部用 % S 包繞，所以 4 邊仍可無縫重複。
 */
function groundDetail(scene, key, base, alt, seed, mat) {
  const t = scene.textures.get(key);
  const src = t && t.getSourceImage();
  if (!src || typeof src.getContext !== 'function') return;
  const ctx = src.getContext('2d');
  if (!ctx || typeof ctx.fillRect !== 'function') return;

  const S = src.width;
  const rnd = seeded((seed ^ 0x5f3a) & 0x7fffffff);
  const put = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(((x % S) + S) % S, ((y % S) + S) % S, 1, 1); };
  ctx.imageSmoothingEnabled = false;

  // 共通：1px 抖動，打散 4px 方塊的斑駁感
  for (let i = 0; i < S * S * 0.10; i++) {
    put((rnd() * S) | 0, (rnd() * S) | 0, hx(shade(base, rnd() < 0.5 ? -0.06 : 0.05)));
  }

  if (mat === 'grass') {
    // 直立草葉：2–4px 高，尖端亮
    for (let i = 0; i < S * 7; i++) {
      const x = (rnd() * S) | 0, y = (rnd() * S) | 0;
      const h = 2 + ((rnd() * 3) | 0);
      const stem = hx(shade(base, 0.14));
      const tip = hx(shade(base, 0.34));
      for (let k = 0; k < h; k++) put(x + (k > 1 ? 1 : 0), y - k, k === h - 1 ? tip : stem);
    }
  } else if (mat === 'stone') {
    // 兩層磚：暗縫 + 1px 反光邊，直縫交錯
    const gap = S / 2;
    for (let y = 0; y < S; y += gap) {
      ctx.fillStyle = hx(shade(base, -0.44)); ctx.fillRect(0, y, S, 1);
      ctx.fillStyle = hx(shade(base, 0.22)); ctx.fillRect(0, y + 1, S, 1);
      const off = ((y / gap) % 2) * gap;
      for (let x = off; x < S + off; x += gap * 2) {
        ctx.fillStyle = hx(shade(base, -0.40)); ctx.fillRect((x % S), y, 1, gap);
      }
    }
  } else if (mat === 'crystal') {
    // 斜光條紋 + 亮斑
    for (let i = 0; i < S * 2; i++) {
      const x = (rnd() * S) | 0, y = (rnd() * S) | 0;
      const len = 4 + ((rnd() * 7) | 0);
      const c = hx(shade(base, rnd() < 0.3 ? 0.42 : 0.18));
      for (let k = 0; k < len; k++) put(x + k, y + k, c);
    }
  } else if (mat === 'lava') {
    // 1px 裂縫 + 餘燼
    for (let i = 0; i < S * 1.6; i++) {
      const x = (rnd() * S) | 0, y = (rnd() * S) | 0;
      const len = 3 + ((rnd() * 6) | 0);
      for (let k = 0; k < len; k++) put(x + k, y + ((rnd() * 3) | 0) - 1, hx(shade(base, -0.5)));
      if (rnd() < 0.5) put(x + ((rnd() * len) | 0), y, rnd() < 0.5 ? '#ff7a2a' : '#c85a18');
    }
  } else {
    // sand：橫向短砂紋
    for (let i = 0; i < S * 5; i++) {
      const x = (rnd() * S) | 0, y = (rnd() * S) | 0;
      const len = 2 + ((rnd() * 3) | 0);
      const c = hx(shade(base, rnd() < 0.5 ? 0.16 : -0.12));
      for (let k = 0; k < len; k++) put(x + k, y, c);
    }
  }
}

function groundTile(scene, key, base, alt, seed, mat) {
  tex(scene, key, GROUND_TILE, GROUND_TILE, GROUND_PX, g => {
    g.r(0, 0, GROUND_TILE, GROUND_TILE, base);
    const rnd = seeded(seed);

    // 低頻大塊明暗：大面積由 gnd_blot / gnd_dark 在世界層鋪，
    // 貼圖本身只負責「唔係一塊純色」。
    const N = GROUND_TILE;
    for (let i = 0; i < N * N * 0.16; i++) {
      const x = Math.floor(rnd() * N);
      const y = Math.floor(rnd() * N);
      const v = rnd();
      if (v < 0.5) g.p(x, y, shadeC(base, -0.05));
      else if (v < 0.85) g.p(x, y, shadeC(base, 0.05));
      else g.p(x, y, alt);
    }
    // 每格最多一粒性格重點，稀疏到唔會形成圖案
    if (rnd() < 0.45) {
      const x = Math.floor(rnd() * N), y = Math.floor(rnd() * N);
      if (mat === 'lava') g.p(x, y, 0xb8491e);
      else if (mat === 'crystal') g.p(x, y, 0x6fa8c8);
      else if (mat === 'sand') g.r(x, y, 3, 1, shadeC(base, 0.06));
      else g.r(x, y, 2, 1, shadeC(base, -0.08));
    }
  });

  groundDetail(scene, key, base, alt, seed, mat);
}

// 雜物權重表（w = 出現機率權重）
export const PROPS = [
  { key: 'pr_grass', w: 8 },
  { key: 'pr_bush', w: 5 },
  { key: 'pr_rock', w: 4 },
  { key: 'pr_stump', w: 2 },
  { key: 'pr_tree', w: 2 },
  { key: 'pr_rubble', w: 2 },
  { key: 'pr_pillar', w: 1 },
];

export function makeWorldArt(scene) {
  // 五張地圖的地面
  for (const m of MAPS) {
    groundTile(scene, 'gnd_' + m.id, m.theme.ground, m.theme.groundAlt, m.id.charCodeAt(0) * 7919 + m.id.length, m.theme.mat);
  }

  // 地面斑塊（中性色 + 世界層 tint，貼到任何地圖都合）
  tex(scene, 'gnd_light', 28, 20, 3, g => {
    for (let i = 0; i < 5; i++) {
      g.ell(8 + i * 3, 6 + (i % 3) * 5, 5 - i * 0.4, 2.4, 'rgba(255,255,255,0.06)');
    }
  });
  tex(scene, 'gnd_dark', 28, 20, 3, g => {
    for (let i = 0; i < 5; i++) {
      g.ell(8 + i * 3, 6 + (i % 3) * 5, 5 - i * 0.4, 2.4, 'rgba(0,0,0,0.13)');
    }
  });
  tex(scene, 'gnd_dirt', 22, 16, 3, g => {
    g.ell(11, 8, 9, 5, 'rgba(255,214,150,0.10)');
    g.ell(9, 7, 4, 2, 'rgba(140,100,50,0.12)');
  });

  // 大塊不規則暗斑 —— 泥土污漬。低頻、邊緣破碎，係畫面的主要質感來源。
  tex(scene, 'gnd_blot', 64, 46, 2, g => {
    const rr = seeded(90210);
    g.ell(32, 23, 27, 16, 'rgba(0,0,0,0.34)');
    for (let i = 0; i < 8; i++) {
      const a = rr() * Math.PI * 2, d = 10 + rr() * 16;
      g.ell(32 + Math.cos(a) * d, 23 + Math.sin(a) * d * 0.6,
        7 + rr() * 10, 4 + rr() * 5, 'rgba(0,0,0,0.26)');
    }
    for (let i = 0; i < 6; i++) {
      const a = rr() * Math.PI * 2, d = 5 + rr() * 12;
      g.ell(32 + Math.cos(a) * d, 23 + Math.sin(a) * d * 0.55,
        4 + rr() * 6, 3 + rr() * 3, 'rgba(255,232,186,0.05)');
    }
  });

  // ── 草叢 ──
  tex(scene, 'pr_grass', 12, 10, 2, g => {
    g.r(0, 9, 12, 1, 'rgba(0,0,0,0.20)');
    for (const [x, h] of [[1, 4], [3, 6], [5, 3], [7, 7], [9, 4]]) {
      g.r(x, 9 - h, 1, h, 0x4f7a34);
      g.r(x, 9 - h, 1, 2, 0x86b552);           // 尖端受光
    }
    g.r(4, 8, 1, 2, 0x6a9a44);
  });

  // ── 矮灌木 ──
  tex(scene, 'pr_bush', 16, 12, 2, g => {
    g.shadow(8, 11, 6, 1.6, 0.26);
    g.ell(8, 7, 7, 5, 0x2f4a22);
    g.ell(8, 6, 6, 4, 0x4a6f31);
    g.ell(7, 4, 4, 2, 0x6d9a45);
    g.ell(6, 3, 2, 1, 0x95c05e);
    g.p(11, 6, 0xd8455c); g.p(4, 8, 0xd8455c);  // 果實
  });

  // ── 石頭（2.5D：頂面亮、右側暗）──
  tex(scene, 'pr_rock', 12, 10, 2, g => {
    g.shadow(6, 9, 5, 1.6, 0.3);
    g.ell(6, 6, 5, 3.6, 0x2c3240);
    g.ell(6, 5.4, 4.4, 3, 0x6b7488);
    g.ell(5.4, 4, 3, 1.6, 0x8d97ad);
    g.ell(4.6, 3.4, 1.6, 0.9, 0xb3bccc);
    g.r(8, 6, 2, 2, 0x4b5364);
  });

  // ── 樹頭 ──
  tex(scene, 'pr_stump', 12, 12, 2, g => {
    g.shadow(6, 11, 5, 1.8, 0.3);
    g.vol(3, 5, 6, 6, 0x7a5230, { top: 0.26 });
    g.ell(6, 5, 3.2, 1.8, 0xb98a54);           // 年輪
    g.ell(6, 5, 2.0, 1.1, 0x8d6338);
    g.ell(6, 5, 0.9, 0.5, 0xcfa471);
    g.r(3, 10, 6, 1, 0x3f2a15);
  });

  // ── 樹（最高，depth 由 y 決定）──
  tex(scene, 'pr_tree', 20, 26, 2, g => {
    g.shadow(10, 25, 8, 2.6, 0.34);
    g.vol(8, 15, 4, 10, 0x6b452a, { top: 0.24 });   // 樹幹
    g.r(8, 15, 1, 10, 0x8c6039);
    g.r(11, 15, 1, 10, 0x442c17);
    g.ell(10, 11, 9, 8, 0x22331a);                  // 樹冠（暗底）
    g.ell(10, 9, 8.4, 7, 0x35502a);
    g.ell(9, 6, 6, 4, 0x4d7038);
    g.ell(8, 4, 4, 2, 0x6d9a45);                    // 左上受光
    g.ell(7, 3, 2, 1, 0x93c05c);
    g.p(13, 11, 0x22331a); g.p(5, 10, 0x22331a);    // 陰影缺口
  });

  // ── 斷柱（遺跡感）—— 頂端故意高低不齊，不然就像桌腳 ──
  tex(scene, 'pr_pillar', 18, 30, 2, g => {
    g.shadow(9, 29, 6, 2.2, 0.34);
    // 柱腳
    g.vol(1, 24, 16, 4, 0x9aa3b5, { top: 0.34 });
    g.r(0, 27, 18, 1, 0x5b6478);
    // 柱身（短了一半）
    g.vol(4, 10, 10, 16, 0x8f98ab, { top: 0.22, side: -0.34 });
    for (let i = 0; i < 3; i++) g.r(6 + i * 3, 11, 1, 13, 0x6f788b);
    // 斷口：三級高低
    g.r(4, 9, 4, 1, 0x8f98ab);
    g.r(4, 8, 3, 1, 0x9aa3b5);
    g.r(9, 9, 3, 1, 0x7d879b);
    g.r(13, 10, 1, 1, 0x7d879b);
    g.p(7, 7, 0x9aa3b5);
    // 裂痕
    g.r(9, 15, 1, 5, 0x5b6478); g.p(10, 20, 0x5b6478);
    // 苔（斷口 + 腳邊）
    g.r(1, 23, 5, 1, 0x4f7a34); g.p(15, 22, 0x4f7a34);
    g.r(4, 9, 2, 1, 0x4f7a34); g.p(11, 10, 0x4f7a34);
  });

  // ── 倒下的柱段（橫放）──
  tex(scene, 'pr_rubble', 22, 16, 2, g => {
    g.shadow(11, 15, 9, 2, 0.3);
    g.vol(2, 6, 18, 7, 0x8f98ab, { top: 0.28, side: -0.34 });
    for (let i = 0; i < 4; i++) g.r(4 + i * 4, 7, 1, 5, 0x6f788b);
    g.r(2, 6, 3, 1, 0x9aa3b5);
    g.r(18, 13, 2, 1, 0x5b6478);
    g.r(1, 12, 4, 1, 0x4f7a34); g.p(16, 6, 0x4f7a34);
  });
}

// 世界層用的地圖底色（GameScene 拿來設背景）
export function mapBackdrop(mapId) {
  const m = MAPS.find(x => x.id === mapId);
  return (m && m.theme && m.theme.bg) || THEME.bg;
}
