// ══════════════════════════════════════════════════════════════
//  程序生成角色（可愛風 + 少年身形）
//
//  設計約束（上一版失敗的原因，全部數字化寫在這裡）：
//    ① 頭寬 12 < 肩寬 13 → 頭不可以比肩闊（否則變木板插頭）
//    ② 手臂中心 x = cx±7，軀幹半寬 5 → 手臂一定在軀幹「外面」
//    ③ 兩腿各自 4px 寬，中間留 2px 空隙 → 一定見到兩條腿
//    ④ 武器由手向「外側」延伸，左邊永遠不出現長斜線
//    ⑤ 全圖 1px 深暖棕描邊 → 深色背景上輪廓實淨
//    ⑥ 頭 12px / 身高 50px ≈ 4 頭身 → 少年，不是 chibi
// ══════════════════════════════════════════════════════════════

export const W = 48;
export const H = 56;
export const FRAMES = 6;
export const STATES = ['idle', 'run', 'atk1', 'atk2', 'atk3', 'hit', 'death'];

// ── 顏色工具 ────────────────────────────────────────────────
const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const css = a => `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})`;

function shade(c, f) {
  const a = typeof c === 'string' ? hex(c) : c.slice();
  if (f >= 0) {
    a[0] += (255 - a[0]) * f * 1.00;
    a[1] += (255 - a[1]) * f * 0.90;
    a[2] += (255 - a[2]) * f * 0.66;
  } else {
    const k = -f;
    a[0] *= 1 - k * 0.90;
    a[1] *= 1 - k * 1.00;
    a[2] *= 1 - k * 0.72;
    a[0] += k * 12;
  }
  return css(a);
}

const SKIN = '#f6cfb2';
const SKIN_S = '#d69c7c';
const OUT = '#33211f';        // 描邊：深暖棕，不用死黑（死黑會變硬、變 8-bit 廉價感）
const BLUSH = '#ef8b92';

// ── 職業外觀 ────────────────────────────────────────────────
export const JOBS = {
  swordsman: { name: '劍士', hair: '#3f2b21', cloth: '#4f74d8', cloth2: '#2f4aa0',
               trim: '#eee6d0', metal: '#d2dcec', boot: '#5c3b28', prop: 'sword' },
  warrior:   { name: '戰士', hair: '#6d3a1c', cloth: '#c8572e', cloth2: '#8e3218',
               trim: '#f2c260', metal: '#dcb865', boot: '#4b2c1c', prop: 'axe' },
  archer:    { name: '弓箭手', hair: '#7d4c22', cloth: '#41aa65', cloth2: '#247a42',
               trim: '#e2dab4', metal: '#bcc8d4', boot: '#4e3620', prop: 'bow' },
  hunter:    { name: '獵人', hair: '#4c3322', cloth: '#cba42a', cloth2: '#8a6c12',
               trim: '#f2e8c0', metal: '#c4a442', boot: '#402b18', prop: 'spear' },
  wizard:    { name: '巫師', hair: '#8b7cda', cloth: '#8b70da', cloth2: '#563fa8',
               trim: '#f2eab4', metal: '#cbbbf2', boot: '#33265a', prop: 'staff' },
  healer:    { name: '聖騎士', hair: '#ead9a2', cloth: '#efe8da', cloth2: '#b8ac90',
               trim: '#f2ca62', metal: '#eadcb2', boot: '#6c5b3b', prop: 'mace' },
};

// ══════════════════════════════════════════════════════════════
//  像素繪圖基元
// ══════════════════════════════════════════════════════════════
function rect(ctx, x, y, w, h, c) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function px(ctx, x, y, c) { rect(ctx, x, y, 1, 1, c); }

function line(ctx, x0, y0, x1, y1, w, c) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  const o = (w / 2) | 0;
  for (let g = 0; g < 400; g++) {
    rect(ctx, x0 - o, y0 - o, w, w, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
  }
}

function rrect(ctx, x, y, w, h, r, c) {
  for (let row = 0; row < h; row++) {
    let ins = 0;
    if (row < r) ins = Math.round(r - Math.sqrt(Math.max(0, r * r - (r - row) * (r - row))));
    else if (row >= h - r) { const k = row - (h - r) + 1; ins = Math.round(r - Math.sqrt(Math.max(0, r * r - (r - k) * (r - k)))); }
    rect(ctx, x + ins, y + row, w - ins * 2, 1, c);
  }
}

function ellipse(ctx, cx, cy, rx, ry, c) {
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    rect(ctx, cx - w, cy + y, w * 2 + 1, 1, c);
  }
}

// 空心橢圓環（弓、光環用）
function ring(ctx, cx, cy, rx, ry, c, thick) {
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    const w2 = Math.round((rx - thick) * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    if (w - w2 > 0) {
      rect(ctx, cx - w, cy + y, w - w2, 1, c);
      rect(ctx, cx + w2 + 1, cy + y, w - w2, 1, c);
    }
  }
}

// ══════════════════════════════════════════════════════════════
//  姿態：只描述「軀幹前傾 lean」與「四肢擺動 swing」
// ══════════════════════════════════════════════════════════════
const deg = d => (d * Math.PI) / 180;

const POSES = {
  idle:  [[0, 0], [0, 2], [0, 3], [0, 2], [0, 0], [0, -2]],
  run:   [[28, 34], [8, 8], [-20, -30], [-28, -34], [-8, -8], [20, 30]],
  atk1:  [[0, 0], [-18, -30], [-30, -46], [30, 50], [18, 26], [0, 0]],
  atk2:  [[0, 0], [16, 28], [28, 44], [-28, -48], [-16, -24], [0, 0]],
  atk3:  [[-10, -20], [-28, -44], [-40, -58], [42, 62], [22, 30], [2, 0]],
  hit:   [[-8, -6], [-14, -16], [-20, -24], [-16, -18], [-8, -8], [0, 0]],
  death: [[0, 0], [-6, -10], [-12, -20], [-20, -30], [-30, -42], [-38, -52]],
};

const BOB = {
  idle: [0, -1, -1, 0, 0, 0],
  run: [0, -2, 0, 0, -2, 0],
  atk1: [0, 0, -1, 1, 0, 0],
  atk2: [0, 0, -1, 1, 0, 0],
  atk3: [-1, -2, -2, 1, 0, 0],
  hit: [0, -1, -2, -1, 0, 0],
  death: [0, 1, 3, 6, 10, 15],
};

// ══════════════════════════════════════════════════════════════
//  主體
// ══════════════════════════════════════════════════════════════
function drawBody(ctx, job, state, f) {
  const C = JOBS[job];
  const P = POSES[state][f];
  const lean = deg(P[0]);
  const swing = deg(P[1]);
  const bob = BOB[state][f];
  const dying = state === 'death';

  const groundY = 54;
  const cx = 24;

  // 骨架高度（少年：腿長 20、軀幹 12、頭 12）
  const hipY = groundY - 22 + bob;
  const shY = hipY - 12;
  const neckY = shY - 2;
  const headTop = neckY - 11;
  const headCX = cx + Math.round(Math.sin(lean) * -3);
  const headW = 10, headH = 11;

  const clothD = shade(C.cloth, -0.26);
  const clothL = shade(C.cloth, 0.20);

  // ── 影子 ──
  ellipse(ctx, cx, groundY + 1, Math.max(4, 9 - Math.round(f * 1.4)), 2, 'rgba(0,0,0,0.30)');

  // 站立時兩腿也要分開（否則前腿完全蓋住後腿 → 只見一條腿）
  const stance = state === 'idle' ? 0.13 : 0;

  // ── 後腿（先畫，被前腿蓋住一部分）──
  drawLeg(ctx, cx - 4, hipY, -swing * 0.9 - stance, -1, shade(C.boot, -0.22), shade(C.cloth2, -0.24), true);
  // ── 後臂 ──
  drawArm(ctx, cx - 7, shY + 1, -swing * 0.85 + 0.25, shade(C.cloth2, -0.26), shade(SKIN_S, -0.12), true);

  // ── 軀幹：肩 13 → 腰 9（少年腰身）──
  const torsoH = 12;
  for (let y = 0; y < torsoH; y++) {
    const t = y / (torsoH - 1);
    const w = Math.round(9 + 4 * (1 - t) * (1 - t));      // y=0 → 13（肩），y=11 → 9
    const shift = Math.round(Math.sin(lean) * (torsoH - y) * 0.45);
    const x = cx - Math.round(w / 2) + shift;
    const col = y === 0 ? clothL : y >= torsoH - 2 ? clothD : C.cloth;
    rect(ctx, x, shY + y, w, 1, col);
    px(ctx, x, shY + y, shade(col, -0.18));                // 左側暗邊（光源在右上）
    px(ctx, x + w - 1, shY + y, shade(col, 0.16));         // 右側受光
  }
  // 腰帶（比軀幹寬 1px，做出分界）
  const waistW = 9;
  rect(ctx, cx - Math.round(waistW / 2) - 1, hipY - 2, waistW + 2, 2, C.trim);
  rect(ctx, cx - Math.round(waistW / 2) - 1, hipY, waistW + 2, 1, shade(C.trim, -0.35));
  // 胸前的雙排扣
  px(ctx, cx - 1, shY + 3, shade(C.trim, -0.15));
  px(ctx, cx - 1, shY + 6, shade(C.trim, -0.15));
  px(ctx, cx + 1, shY + 3, shade(C.trim, -0.15));
  px(ctx, cx + 1, shY + 6, shade(C.trim, -0.15));

  // ── 前腿 ──
  drawLeg(ctx, cx + 4, hipY, swing * 0.9 + stance, 1, C.boot, C.cloth2, false);

  // ── 頸 ──
  rect(ctx, headCX - 2, neckY, 4, 3, shade(SKIN, -0.10));

  // ── 頭 ──
  const hx = headCX - Math.round(headW / 2);
  rrect(ctx, hx, headTop, headW, headH, 4, SKIN);
  // 下巴／臉頰陰影
  rect(ctx, hx + 2, headTop + headH - 1, headW - 4, 1, SKIN_S);
  // 右頰受光
  rect(ctx, hx + headW - 2, headTop + 3, 1, headH - 5, shade(SKIN, 0.28));

  // ── 頭髮：每職業不同剪影（否則六個都像同一頂帽）──
  const hair = C.hair;
  const hw = headW;
  rrect(ctx, hx - 1, headTop - 1, hw + 2, 4, 2, hair);
  if (job === 'warrior') {
    // 短刺髮
    for (let i = 0; i < 5; i++) rect(ctx, hx + 1 + i * 2, headTop - 2 - (i % 2), 2, 2, hair);
  } else if (job === 'swordsman') {
    // 側分：右邊長一點
    rect(ctx, hx + hw - 2, headTop + 2, 3, 6, hair);
    rect(ctx, hx - 1, headTop + 2, 2, 3, hair);
  } else if (job === 'hunter') {
    // 中短、齊額
    rect(ctx, hx - 1, headTop + 2, hw + 2, 2, hair);
  } else if (job === 'healer') {
    // 垂至肩
    rect(ctx, hx - 2, headTop + 1, 3, 10, hair);
    rect(ctx, hx + hw - 1, headTop + 1, 3, 10, hair);
  } else {
    // archer（被兜帽蓋住）/ wizard（被帽子蓋住）
    rect(ctx, hx - 1, headTop + 1, 2, 4, hair);
    rect(ctx, hx + hw - 1, headTop + 1, 2, 3, hair);
  }
  rect(ctx, hx + 1, headTop + 2, hw - 4, 1, shade(hair, 0.26)); // 瀏海高光

  // ── 臉 ──
  const eyeY = headTop + 6;
  const eyeL = hx + 2, eyeR = hx + 7;
  const blink = (state === 'idle' && f === 4);
  if (dying && f >= 3) {
    rect(ctx, eyeL, eyeY + 1, 3, 1, OUT);
    rect(ctx, eyeR, eyeY + 1, 3, 1, OUT);
  } else if (blink || (state === 'hit' && f > 0 && f < 4)) {
    rect(ctx, eyeL, eyeY + 1, 3, 1, OUT);
    rect(ctx, eyeR, eyeY + 1, 3, 1, OUT);
  } else {
    for (const ex of [eyeL, eyeR]) {
      rect(ctx, ex, eyeY, 3, 3, '#fdfdfd');
      rect(ctx, ex + (ex === eyeL ? 0 : 1), eyeY, 2, 2, '#2c2338');
      px(ctx, ex + (ex === eyeL ? 0 : 2), eyeY, '#ffffff');
    }
  }
  // 嘴
  rect(ctx, hx + Math.round(headW / 2) - 1, eyeY + 4, 2, 1, shade(SKIN, -0.42));

  // 腮紅（2px，遠處才看得見）
  rect(ctx, eyeL - 1, eyeY + 3, 2, 1, BLUSH);
  rect(ctx, eyeR + 2, eyeY + 3, 2, 1, BLUSH);
  // 嘴
  if (dying) rect(ctx, hx + 5, headTop + 9, 2, 1, OUT);
  else px(ctx, hx + 5, headTop + 9, OUT);

  // ── 頭飾 ──
  drawHat(ctx, job, C, hx, headTop, headW);

  // ── 前臂（最上層）── 回傳手掌真正位置，武器必須掛在手上
  // 手要伸到驅幹外面，不然武器會橫過胸前
  const hand = drawArm(ctx, cx + 9, shY + 1, swing * 0.85 - 0.25, shade(C.cloth, -0.30), SKIN, false);

  // ── 武器：由手掌向外上方延伸，永遠不橫過身體 ──
  drawProp(ctx, C, hand.x, hand.y, swing);
}

// 腿：髖 → 膝 → 腳。side = -1 後腿 / +1 前腿
function drawLeg(ctx, x, y, a, side, boot, pant, back) {
  const kx = x + Math.sin(a) * 9;
  const ky = y + Math.cos(a) * 9;
  const fx = kx + Math.sin(a * 0.55) * 9;
  const fy = ky + Math.cos(a * 0.55) * 9;

  line(ctx, x, y, kx, ky, 4, pant);
  line(ctx, kx, ky, fx, fy, 3, pant);

  // 靴：3px 高，向前伸 1px
  const bx = fx - 1 + side;
  rect(ctx, bx - 1, fy - 1, 6, 3, boot);
  rect(ctx, bx - 1, fy + 1, 6, 1, shade(boot, -0.42));
  px(ctx, bx + 3, fy - 1, shade(boot, 0.22));
}

// 臂：肩 → 肘 → 手。回傳手掌座標（武器要掛在這裡）
function drawArm(ctx, x, y, a, sleeve, skin, back) {
  const ex = x + Math.sin(a) * 6;
  const ey = y + Math.cos(a) * 6;
  const hx2 = ex + Math.sin(a * 0.65) * 6;
  const hy2 = ey + Math.cos(a * 0.65) * 6;

  line(ctx, x, y, ex, ey, 3, sleeve);
  line(ctx, ex, ey, hx2, hy2, 3, skin);
  rect(ctx, hx2 - 1, hy2 - 1, 3, 3, skin);
  return { x: Math.round(hx2), y: Math.round(hy2) };
}

// 帽子
function drawHat(ctx, job, C, hx, top, headW) {
  const cx = hx + Math.round(headW / 2);
  switch (job) {
    case 'wizard': {
      // 尖帽：由寬 13 收窄到 1，高 10
      for (let i = 0; i < 10; i++) {
        const w = Math.max(1, 13 - i * 1.4) | 0;
        const x = cx - Math.round(w / 2) + Math.round(i * 0.35);
        rect(ctx, x, top - 7 + i, w, 1, i < 3 ? shade(C.cloth, 0.20) : C.cloth);
      }
      rect(ctx, cx - 7, top - 1, 14, 2, shade(C.cloth2, -0.08));
      px(ctx, cx - 5, top, C.trim); px(ctx, cx + 4, top, C.trim);
      break;
    }
    case 'archer': {
      // 兜帽：只蓋頭頂與兩側，不遮臉（臉已經先畫好，遮了就冇眼）
      rrect(ctx, hx - 2, top - 2, headW + 4, 4, 2, C.cloth2);
      rect(ctx, hx - 2, top + 2, 3, 8, C.cloth2);
      rect(ctx, hx + headW - 1, top + 2, 3, 7, C.cloth2);
      rect(ctx, hx - 1, top - 1, 2, 2, shade(C.cloth2, 0.28));
      break;
    }
    case 'hunter': {
      rect(ctx, hx - 1, top - 2, headW + 2, 3, C.cloth2);
      rect(ctx, hx - 1, top + 1, headW + 2, 1, shade(C.cloth2, -0.3));
      rect(ctx, cx + 1, top - 6, 2, 5, '#d8483a');                  // 羽毛
      break;
    }
    case 'warrior': {
      // 角盔：罩額頭，露出臉下半
      rrect(ctx, hx - 1, top - 3, headW + 2, 6, 3, C.metal);
      rect(ctx, hx - 2, top - 6, 2, 4, shade(C.metal, -0.15));      // 左角
      rect(ctx, hx + headW, top - 6, 2, 4, shade(C.metal, -0.15));  // 右角
      rect(ctx, hx + 2, top - 1, headW - 4, 1, shade(C.metal, -0.45));
      break;
    }
    case 'healer': {
      // 光環浮在頭頂上方 1px（不壓住頭髮）
      ring(ctx, cx, top - 6, 6, 2, '#f2d464', 1);
      px(ctx, cx - 2, top - 7, '#fff6c0');
      break;
    }
    default: {
      // 劍士：頭巾
      rect(ctx, hx - 1, top, headW + 2, 2, C.cloth2);
      rect(ctx, hx + headW - 1, top + 2, 3, 4, C.cloth2);
      break;
    }
  }
}

// 武器
// ★ 角度惯例：0 = 向下、π/2 = 向右、π = 向上（跟 drawArm/drawLeg 一致）
//   上一版寫 -1.15 以為是「右上」，其實指向左下 → 武器變成橫插腰間
function drawProp(ctx, C, x, y, swing) {
  const m = C.metal;
  const up = 2.72 + swing * 0.22;      // 2.72 rad ≈ 156°：幾乎豎直、微向右

  switch (C.prop) {
    case 'sword': {
      const tx = x + Math.sin(up) * 14, ty = y + Math.cos(up) * 14;
      // 護手：短而窄，不要變成大白棒
      const gx = x - Math.sin(up) * 1, gy = y - Math.cos(up) * 1;
      line(ctx, gx - Math.cos(up) * 2, gy + Math.sin(up) * 2,
                gx + Math.cos(up) * 2, gy - Math.sin(up) * 2, 2, C.trim);
      line(ctx, x, y, tx, ty, 2, shade(m, 0.12));            // 劍身
      line(ctx, x + Math.sin(up) * 3, y + Math.cos(up) * 3, tx, ty, 1, shade(m, 0.45));
      break;
    }
    case 'axe': {
      const tx = x + Math.sin(up) * 11, ty = y + Math.cos(up) * 11;
      line(ctx, x, y, tx, ty, 2, '#6e4a2a');
      rect(ctx, tx - 3, ty - 4, 7, 7, shade(m, -0.10));      // 斧頭
      rect(ctx, tx - 3, ty - 4, 7, 1, shade(m, 0.38));
      rect(ctx, tx - 3, ty + 2, 7, 1, shade(m, -0.40));
      break;
    }
    case 'bow': {
      const bx = x + 3, by = y - 1;
      ring(ctx, bx, by, 3, 8, '#7c5430', 2);
      line(ctx, bx + 3, by - 7, bx + 3, by + 7, 1, '#e8e0c4');
      px(ctx, bx + 3, by, '#f6f0d8');
      break;
    }
    case 'spear': {
      const tx = x + Math.sin(up) * 22, ty = y + Math.cos(up) * 22;
      line(ctx, x - Math.sin(up) * 6, y - Math.cos(up) * 6, tx, ty, 2, '#7c5430');
      rect(ctx, tx - 1, ty - 3, 3, 5, shade(m, 0.15));
      px(ctx, tx, ty - 3, shade(m, 0.5));
      break;
    }
    case 'staff': {
      const tx = x + Math.sin(up) * 19, ty = y + Math.cos(up) * 19;
      line(ctx, x - Math.sin(up) * 5, y - Math.cos(up) * 5, tx, ty, 2, '#5c4028');
      ellipse(ctx, tx, ty - 2, 3, 3, '#7fd4f8');
      px(ctx, tx - 1, ty - 3, '#ffffff');
      break;
    }
    case 'mace': {
      const tx = x + Math.sin(up) * 7, ty = y + Math.cos(up) * 7;
      line(ctx, x, y, tx, ty, 2, '#6c5b3b');
      ellipse(ctx, tx, ty, 3, 3, shade(C.trim, -0.06));
      px(ctx, tx - 1, ty - 2, '#fff6c6');
      px(ctx, tx + 1, ty + 1, shade(C.trim, 0.35));
      break;
    }
    default: break;
  }
}

// ══════════════════════════════════════════════════════════════
//  1px 描邊後處理（讓輪廓在深色背景上實淨）
// ══════════════════════════════════════════════════════════════
function outline(cv) {
  const ctx = cv.getContext('2d');
  const img = ctx.getImageData(0, 0, cv.width, cv.height);
  const d = img.data;
  const Wc = cv.width, Hc = cv.height;
  const src = new Uint8ClampedArray(d);
  const A = (x, y) => (x < 0 || y < 0 || x >= Wc || y >= Hc) ? 0 : src[(y * Wc + x) * 4 + 3];
  const oc = hex(OUT);

  for (let y = 0; y < Hc; y++) {
    for (let x = 0; x < Wc; x++) {
      const i = (y * Wc + x) * 4;
      if (src[i + 3] > 8) continue;                 // 已有東西
      // 只看「實心」鄰居，避免影子被描邊
      const n = Math.max(A(x - 1, y), A(x + 1, y), A(x, y - 1), A(x, y + 1));
      if (n > 200) { d[i] = oc[0]; d[i + 1] = oc[1]; d[i + 2] = oc[2]; d[i + 3] = 255; }
    }
  }
  ctx.putImageData(img, 0, 0);
}

// ══════════════════════════════════════════════════════════════
//  對外
// ══════════════════════════════════════════════════════════════
export function makeFrame(job, state, f) {
  const cell = document.createElement('canvas');
  cell.width = W; cell.height = H;
  const c2 = cell.getContext('2d');
  c2.imageSmoothingEnabled = false;
  drawBody(c2, job, state, f);
  outline(cell);
  return cell;
}

export function makeSheet(job, state) {
  const cv = document.createElement('canvas');
  cv.width = W * FRAMES;
  cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  for (let f = 0; f < FRAMES; f++) ctx.drawImage(makeFrame(job, state, f), f * W, 0);
  return cv;
}

export function makeAllSheets(job) {
  const out = {};
  for (const st of STATES) out[st] = makeSheet(job, st);
  return out;
}
