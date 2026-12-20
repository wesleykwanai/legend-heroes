// 把 6欄×5列 的 Gemini 角色大圖 (jpeg) 切成 64×64 的 5 條 strip，輸出到 assets/characters/<pack>/side_view/strips/。
// 只用 Node 內建模組 + ffmpeg-static 解 jpeg。用法：node tools/sheet2strips.js
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');
const FFMPEG = require('ffmpeg-static');

const ROOT = path.join(__dirname, '..');
const SRC = 'C:/Users/kth/Documents/character packs/Legend-heroes';
const OUT = path.join(ROOT, 'assets', 'characters');
const TMP = 'C:/Users/kth/Documents/character packs/.pi/tmp';

const MAP = {
  n_aldric:         'Heroes/Aldric.jpeg',     // swordsman
  n_torvald:        'Heroes/Torvald.jpeg',    // warrior
  n_rhoswen:        'Heroes/Rhoswen.jpeg',    // archer
  n_corvin:         'Heroes/Corvin.jpeg',     // hunter
  n_maelis:         'Heroes/Maelis.jpeg',     // wizard
  n_seraphine:      'Heroes/Seraphine.jpeg',  // healer
  n_vesper:         'Heroes/Vesper.jpeg',     // assassin
  boss_beholder:    'Boss/The Beholder.jpeg',
  boss_chaos_shadow:'Boss/The Chaos Shadow.jpeg',
  boss_gargoyl:     'Boss/The Gargoyl.jpeg',
  boss_ghost_king:  'Boss/The Ghost King.jpeg',
  boss_molten_core: 'Boss/The Molten Core.jpeg',
  boss_mummy_king:  'Boss/The Mummy King.jpeg',
  boss_toy_king:    'Boss/The Toy King.jpeg',
  boss_frost_queen: 'Boss/The Frost Queen.jpeg',
  boss_moss_king:   'Boss/The Moss King.jpeg',
  monster_blob:       'monsters/01_布丁_blob.png',
  monster_bat:        'monsters/02_蝙蝠_bat.png',
  monster_sprout:     'monsters/03_芽怪_sprout.png',
  monster_beetle:     'monsters/04_甲蟲_beetle.png',
  monster_wisp:       'monsters/05_鬼火_wisp.png',
  monster_crab:       'monsters/06_螃蟹_crab.png',
  monster_ghost:      'monsters/07_幽靈_ghost.png',
  monster_slime:      'monsters/08_大史萊姆_slime.png',
  monster_toy:        'monsters/09_玩具獸_toy.png',
  monster_dusk:       'monsters/10_黃昏弓手_dusk.png',
  monster_bog:        'monsters/11_澤鬼_bog.png',
  monster_zombie:     'monsters/12_殭屍_zombie.png',
  monster_dragonling: 'monsters/13_幼龍_dragonling.png',
  monster_pirate:     'monsters/14_海盜_pirate.png',
  monster_brute:      'monsters/15_巨魔_brute.png',
  monster_paper:      'monsters/16_紙妖_paper.png',
  monster_ink:        'monsters/17_墨魘_ink.png',
  monster_worm:       'monsters/18_書蟲_worm.png',
  monster_spike:      'monsters/19_三角刺瘀_spike.png',
  monster_spider:     'monsters/20_圓規蜘蛛_spider.png',
  monster_tesla:      'monsters/21_電弧球_tesla.png',
  monster_feather:    'monsters/22_羽毛幽靈_feather.png',
  monster_bottle:     'monsters/23_墨水瓶怪_bottle.png',
  monster_fungus:     'monsters/24_爆炸菌_fungus.png',
  monster_pot:        'monsters/25_陶罐怪_pot.png',
  monster_terracotta: 'monsters/26_兵馬俑_terracotta.png',
  monster_kite:       'monsters/27_風箏妖_kite.png',
};

const ROWS = 5, COLS = 6;
const ANIMS = ['idle', 'walk', 'attack', 'hurt', 'death'];
const USED = [4, 6, 6, 3, 5];   // 每行用到幾多格
const TARGET_H = 57;            // 最高一格縮到 57px（腳底 row 59，頭頂 row 3），跟現有素材一樣

const TOL_KEY = 12;             // 像素離背景色幾遠就當「可能係背景」
const POCKET_SIZE = 100;        // 格內封閉背景洞：最少幾多 px
const POCKET_MEAN = 5.6;        // 封閉洞的平均距離要幾貼背景色

// ── CRC32 / PNG ──────────────────────────────────────────────
const CRC = (() => { const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return buf => { let c = -1; for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ -1) >>> 0; };
})();

function writePng(file, w, h, rgba) {
  const stride = w * 4;
  const raw = Buffer.alloc(h * (stride + 1));
  for (let y = 0; y < h; y++) { raw[y * (stride + 1)] = 0; rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride); }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(CRC(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]));
}

// ── JPEG 解碼（交給 ffmpeg，輸出 raw RGBA）────────────────────
function jpegSize(file) {
  const b = fs.readFileSync(file);
  for (let p = 2; p < b.length;) {
    if (b[p] !== 0xFF) { p++; continue; }
    const m = b[p + 1];
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
      return { w: b.readUInt16BE(p + 7), h: b.readUInt16BE(p + 5) };
    }
    p += 2 + b.readUInt16BE(p + 2);
  }
  throw new Error('no SOF in ' + file);
}

function loadJpeg(file) {
  let w, h;
  if (file.toLowerCase().endsWith('.png')) {
    const b = fs.readFileSync(file);
    w = b.readUInt32BE(16); h = b.readUInt32BE(20);
  } else ({ w, h } = jpegSize(file));
  fs.mkdirSync(TMP, { recursive: true });
  const raw = path.join(TMP, 'sheet.raw');
  execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgba', raw]);
  const buf = fs.readFileSync(raw);
  fs.unlinkSync(raw);
  if (buf.length !== w * h * 4) throw new Error(`raw size ${buf.length} != ${w * h * 4}`);
  return { w, h, buf };
}

// 背景色 = 全圖眾數顏色（唔可以抽圖邊：有啲圖外圍有一圈深色框）
function detectBg({ w, h, buf }) {
  const m = new Map();
  for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) {
    const i = (y * w + x) * 4;
    const k = buf[i] + ',' + buf[i + 1] + ',' + buf[i + 2];
    m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number);
}

// 逐像素計「離背景色幾遠」（raw），以及 3×3 平滑後的值（blur，用嚟做 flood-fill 判斷，
// 免得 jpeg 雜訊尖峰堵住 flood-fill，亦唔會因為容差大而漏水入深色衫）
function prepDiff({ w, h, buf }, bg) {
  const raw = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    raw[i] = Math.max(Math.abs(buf[i * 4] - bg[0]), Math.abs(buf[i * 4 + 1] - bg[1]), Math.abs(buf[i * 4 + 2] - bg[2]));
  }
  const blur = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const nx = x + i, ny = y + j;
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const k = (ny * w + nx) * 4;
      r += buf[k]; g += buf[k + 1]; b += buf[k + 2]; n++;
    }
    r /= n; g /= n; b /= n;
    blur[y * w + x] = Math.round(Math.max(Math.abs(r - bg[0]), Math.abs(g - bg[1]), Math.abs(b - bg[2])));
  }
  return { raw, blur };
}

// ── 切格、退地 ────────────────────────────────────────────────
function cutCell(img, bg, diff, x0, y0, x1, y1, opts = {}) {
  const TOLS = opts.tols || [16, 22, 30, 38];
  const MINCOMP = opts.minComp ?? 12;
  const cw = x1 - x0, ch = y1 - y0;
  const px = Buffer.alloc(cw * ch * 4);       // RGBA，alpha 0/255
  const opaque = new Uint8Array(cw * ch);
  const dist = (gx, gy) => diff.raw[gy * img.w + gx];
  // 1) 由格邊 flood-fill 背景。由鬆到緊試容差：先用細容差（唔會漏水入深色衫），
  //    若連 20% 格面積都清唔到（例如有深色格線／外框），就試下一個
  const seen = new Uint8Array(cw * ch);
  const qx = [], qy = [];
  let tol = 0;
  for (const t of TOLS) {
    seen.fill(0); qx.length = 0; qy.length = 0; tol = t;
    const tryp = (x, y) => {
      if (x < x0 || x >= x1 || y < y0 || y >= y1) return;
      const idx = (y - y0) * cw + (x - x0);
      if (seen[idx]) return;
      if ((opts.rawFlood ? diff.raw : diff.blur)[y * img.w + x] > tol) return;
      seen[idx] = 1; qx.push(x); qy.push(y);
    };
    for (let x = x0; x < x1; x++) { tryp(x, y0); tryp(x, y1 - 1); }
    for (let y = y0; y < y1; y++) { tryp(x0, y); tryp(x1 - 1, y); }
    for (let h = 0; h < qx.length; h++) {
      const x = qx[h], y = qy[h];
      tryp(x + 1, y); tryp(x - 1, y); tryp(x, y + 1); tryp(x, y - 1);
    }
    if (qx.length >= cw * ch * 0.2) break;
  }
  if (process.env.DBG4) { let n=0; for(let i=0;i<cw*ch;i++) if(!seen[i]) n++; console.log(`   flood tol=${tol} flushed=${qx.length} remain=${n}`); }
  // 2) 其餘像素：搵格內封閉的背景洞（例如弓弦/光弧圍住嘅背景），只清真正平坦嘅洞
  const cand = new Uint8Array(cw * ch);
  for (let li = 0; li < cw * ch; li++) {
    const ly = Math.floor(li / cw), lx = li % cw;
    if (seen[li]) continue;
    if (dist(x0 + lx, y0 + ly) <= TOL_KEY) cand[li] = 1;
  }
  const cseen = new Uint8Array(cw * ch);
  for (let start = 0; start < cw * ch; start++) {
    if (!cand[start] || cseen[start]) continue;
    const stack = [start]; cseen[start] = 1;
    const comp = [];
    let sumd = 0;
    while (stack.length) {
      const k = stack.pop(); comp.push(k);
      const ly = Math.floor(k / cw), lx = k % cw;
      sumd += dist(x0 + lx, y0 + ly);
      for (const nk of [k - 1, k + 1, k - cw, k + cw]) {
        if (nk < 0 || nk >= cw * ch) continue;
        const nlx = nk % cw;
        if (Math.abs(nlx - lx) > 1) continue;
        if (cand[nk] && !cseen[nk]) { cseen[nk] = 1; stack.push(nk); }
      }
    }
    if (comp.length >= POCKET_SIZE && sumd / comp.length <= POCKET_MEAN) {
      for (const k of comp) seen[k] = 1;
    }
  }
  for (let li = 0; li < cw * ch; li++) if (!seen[li]) opaque[li] = 1;
  // 3) 清走孤立單點（jpeg 邊緣雜訊）
  const kill = [];
  if (!opts.keepIsolated)
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const li = y * cw + x;
    if (!opaque[li]) continue;
    let nb = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      if (!i && !j) continue;
      const nx = x + i, ny = y + j;
      if (nx < 0 || nx >= cw || ny < 0 || ny >= ch) continue;
      if (opaque[ny * cw + nx]) nb++;
    }
    if (nb === 0) kill.push(li);
  }
  for (const li of kill) opaque[li] = 0;
  // 3b) 清走格線上嘅殘留細線（有些圖格與格之間有深色框線，退地唔到但絕對唔係角色）
  const label = new Int32Array(cw * ch).fill(-1);
  for (let start = 0; start < cw * ch; start++) {
    if (!opaque[start] || label[start] >= 0) continue;
    const id = start;
    const stack = [start]; label[start] = id;
    const pix = [];
    let bx0 = cw, bx1 = -1, by0 = ch, by1 = -1;
    while (stack.length) {
      const k = stack.pop(); pix.push(k);
      const ly = Math.floor(k / cw), lx = k % cw;
      if (lx < bx0) bx0 = lx; if (lx > bx1) bx1 = lx;
      if (ly < by0) by0 = ly; if (ly > by1) by1 = ly;
      for (const nk of [k - 1, k + 1, k - cw, k + cw]) {
        if (nk < 0 || nk >= cw * ch) continue;
        if (Math.abs((nk % cw) - lx) > 1) continue;
        if (opaque[nk] && label[nk] < 0) { label[nk] = id; stack.push(nk); }
      }
    }
    const bw = bx1 - bx0 + 1, bh = by1 - by0 + 1;
    // JPEG  ringing 碎點：1–12 px 的孤立小塊，一定唔係角色（投影物如箭／手里劍都 ≫ 30 px）
    if (pix.length <= MINCOMP) { for (const k of pix) opaque[k] = 0; continue; }
    if (process.env.DBG2 && pix.length < 400) {
      let md = 0; for (const k of pix) md += dist(x0 + (k % cw), y0 + Math.floor(k / cw));
      console.log(`      comp size=${pix.length} meanD=${(md / pix.length).toFixed(0)}`);
    }
    const atEdge = bx0 <= 0 || bx1 >= cw - 1 || by0 <= 0 || by1 >= ch - 1;
    const edgeCount = (bx0 <= 0) + (bx1 >= cw - 1) + (by0 <= 0) + (by1 >= ch - 1);
    // 格框線（例：風箏妖淺灰粗框）：佔满格、掂到三條邊以上、而格中心 12px 內幾乎完全冇像素（空心框）
    let inner = 0;
    if (edgeCount >= 3) for (const k of pix) { const lx = k % cw, ly = Math.floor(k / cw); if (lx > bx0 + 12 && lx < bx1 - 12 && ly > by0 + 12 && ly < by1 - 12) inner++; }
    const isFrame = edgeCount >= 3 && inner / pix.length < 0.02;
    if (process.env.DBG5 && edgeCount >= 2) console.log(`      big ~ size=${pix.length} bbox=${bx0},${bx1},${by0},${by1} edge=${edgeCount} inner=${inner} frame=${isFrame}`);
    // 角色唔應該掂到格邊（prompt 預留 2–4px）；掂邊而又細 = 格線／雜點
    if (isFrame || (pix.length < cw * ch * 0.05 && (atEdge || bw >= cw * 0.9 || bh >= ch * 0.9))) {
      for (const k of pix) opaque[k] = 0;
    }
  }
  if (process.env.DBG4) { let n=0; for(let i=0;i<cw*ch;i++) if(opaque[i]) n++; console.log(`   opaque=${n}`); }
  // 4) 寫入 RGBA + bbox
  let minx = cw, maxx = -1, miny = ch, maxy = -1;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const li = y * cw + x;
    if (!opaque[li]) continue;
    const si = ((y + y0) * img.w + (x + x0)) * 4;
    const di = li * 4;
    px[di] = img.buf[si]; px[di + 1] = img.buf[si + 1]; px[di + 2] = img.buf[si + 2]; px[di + 3] = 255;
    if (x < minx) minx = x; if (x > maxx) maxx = x;
    if (y < miny) miny = y; if (y > maxy) maxy = y;
  }
  if (process.env.DBG) { let top=0,left=0,right=0,bot=0; for(let x=0;x<cw;x++){ if(opaque[x])top++; if(opaque[(ch-1)*cw+x])bot++; } for(let y=0;y<ch;y++){ if(opaque[y*cw])left++; if(opaque[y*cw+cw-1])right++; } console.log("  cell", x0,y0, "edges t/l/r/b", top,left,right,bot, "bbox", minx,maxx,miny,maxy); }
  if (maxx < 0) return null;
  return { cw, ch, px, minx, maxx, miny, maxy };
}

// 一個 frame → 64×64：同一個 scale、腳底貼 row 59、水平用全角色同一個基準
function renderFrame(cell, s, cxRef) {
  const raw = Buffer.alloc(64 * 64 * 4);
  const bot = cell.maxy;
  for (let dy = 0; dy < 64; dy++) {
    const sy = Math.round((dy - 59) / s + bot);
    if (sy < 0 || sy >= cell.ch) continue;
    for (let dx = 0; dx < 64; dx++) {
      const sx = Math.round((dx - 32) / s + cxRef);
      if (sx < 0 || sx >= cell.cw) continue;
      const si = (sy * cell.cw + sx) * 4;
      if (!cell.px[si + 3]) continue;
      const di = (dy * 64 + dx) * 4;
      raw[di] = cell.px[si]; raw[di + 1] = cell.px[si + 1]; raw[di + 2] = cell.px[si + 2]; raw[di + 3] = 255;
    }
  }
  // 對位修正：抽樣後最低像素未必正好落在 row 59；超出右/左邊界就推返入去
  let minx = 64, maxx = -1, botRow = -1;
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (raw[(y * 64 + x) * 4 + 3]) {
    if (x < minx) minx = x; if (x > maxx) maxx = x; if (y > botRow) botRow = y;
  }
  let dx = 0, dy = 59 - botRow;
  if (maxx + dx > 63) dx = 63 - maxx;
  if (minx + dx < 0) dx = -minx;
  if (dx === 0 && dy === 0) return raw;
  const out = Buffer.alloc(64 * 64 * 4);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const tx = x + dx, ty = y + dy;
    if (tx < 0 || tx > 63 || ty < 0 || ty > 63) continue;
    const si = (y * 64 + x) * 4;
    if (!raw[si + 3]) continue;
    const di = (ty * 64 + tx) * 4;
    out[di] = raw[si]; out[di + 1] = raw[si + 1]; out[di + 2] = raw[si + 2]; out[di + 3] = 255;
  }
  return out;
}

// 4x 預覽拼圖（方便肉眼檢查）
function preview(pack, strips, dir) {
  const Z = 4, rows = ANIMS.length;
  const W = 6 * 64 * Z, H = rows * 64 * Z + rows * 4;
  const img = Buffer.alloc(W * H * 4);
  const PVB = Number(process.env.PREVIEW_BG || 30);
  for (let i = 0; i < W * H; i++) { img[i * 4] = PVB; img[i * 4 + 1] = PVB; img[i * 4 + 2] = PVB; img[i * 4 + 3] = 255; }
  ANIMS.forEach((a, r) => {
    const st = strips[a], n = st.length / (64 * 64 * 4);
    const oy = r * (64 * Z + 4);
    for (let f = 0; f < n; f++) for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const si = (f * 64 * 64 + y * 64 + x) * 4;
      if (!st[si + 3]) continue;
      for (let k = 0; k < Z; k++) for (let j = 0; j < Z; j++) {
        const dx = (f * 64 + x) * Z + j, dy = oy + y * Z + k;
        const di = (dy * W + dx) * 4;
        img[di] = st[si]; img[di + 1] = st[si + 1]; img[di + 2] = st[si + 2]; img[di + 3] = 255;
      }
    }
  });
  writePng(path.join(dir, pack + '.png'), W, H, img);
}

// ── 主程式 ───────────────────────────────────────────────────
const only = process.argv[2] ? process.argv[2].split(',') : null;

for (const [pack, rel] of Object.entries(MAP)) {
  if (only && !only.some(o => pack === o || pack.startsWith(o))) continue;
  const srcPath = path.join(SRC, rel);
  const pvDir = path.join(path.dirname(srcPath), '_preview') + (process.env.PREVIEW_BG ? '/light' : '');
  fs.mkdirSync(pvDir, { recursive: true });
  const img = loadJpeg(srcPath);
  const bg = detectBg(img);
  const diff = prepDiff(img, bg);
  const cells = [];
  let maxH = 0, maxW = 0, cxSum = 0, cxN = 0;
  for (let r = 0; r < ROWS; r++) {
    const y0 = Math.round(r * img.h / ROWS), y1 = Math.round((r + 1) * img.h / ROWS);
    for (let c = 0; c < USED[r]; c++) {
      const x0 = Math.round(c * img.w / COLS), x1 = Math.round((c + 1) * img.w / COLS);
      let cell = cutCell(img, bg, diff, x0, y0, x1, y1);
      // 淡到只有煙霧/光點的死亡格：正常參數會清到空，改用貼身容差 + 保留細碎光點
      if (!cell) cell = cutCell(img, bg, diff, x0, y0, x1, y1, { tols: [9, 9], minComp: 0, keepIsolated: true, rawFlood: true });
      if (!cell && process.env.DBG) console.log('  retry failed', x0, y0);
      // 最尾一格真的空白（有些原圖死亡最後一格冇畫）→ 記下，之後重複前一格補齊
      if (!cell) {
        if (c === USED[r] - 1) { console.log(`   ! ${pack}_${ANIMS[r]} 原圖缺第 ${c + 1} 格（空白），重複最後一格補齊`); continue; }
        throw new Error(`${pack} row${r + 1} col${c + 1} 係空白格`);
      }
      cells.push({ anim: ANIMS[r], cell });
      const h = cell.maxy - cell.miny + 1;
      if (h > maxH) maxH = h;
      const w = cell.maxx - cell.minx + 1;
      if (w > maxW) maxW = w;
      cxSum += (cell.minx + cell.maxx) / 2; cxN++;
    }
  }
  // 水平基準：全部格 bbox 的總範圍中心（整個連招／死亡躺姿都在 64 px 內，身體自然置中）
  let gMin = Infinity, gMax = -Infinity;
  for (const { cell } of cells) { gMin = Math.min(gMin, cell.minx); gMax = Math.max(gMax, cell.maxx); }
  const cxRef = (gMin + gMax) / 2;
  const spanW = gMax - gMin + 1;
  // 一個倍率：高度目標 57 px，但最闊一格要落得入 64 px（唔剪邊）
  let s = TARGET_H / maxH;
  const sFit = 64 / spanW;
  const widthLimited = sFit < s;
  if (widthLimited) s = sFit;

  const strips = {};
  for (const a of ANIMS) strips[a] = Buffer.alloc(0);
  const report = {};
  for (const { anim, cell } of cells) {
    const f = renderFrame(cell, s, cxRef);
    strips[anim] = Buffer.concat([strips[anim], f]);
    // 檢查：腳底行、最高行、左右界
    let bot = -1, top = 64, l = 64, rr = -1;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (f[(y * 64 + x) * 4 + 3]) {
      if (y > bot) bot = y; if (y < top) top = y; if (x < l) l = x; if (x > rr) rr = x;
    }
    report[anim] = (report[anim] || []).concat([`y${top}-${bot} x${l}-${rr}`]);
    const xlo = (cell.minx - cxRef) * s + 32, xhi = (cell.maxx - cxRef) * s + 32;
    if (xlo < -0.01 || xhi > 64.01) console.log(`   \u2717 ${pack}_${anim} 越界 xlo=${xlo.toFixed(2)} xhi=${xhi.toFixed(2)}`);
    if (xhi > 63.4 || xlo < 0.6) console.log(`   \u2139 ${pack}_${anim} 貼邊 xlo=${xlo.toFixed(2)} xhi=${xhi.toFixed(2)} (格内 [0,64])`);
  }
  // 少咗尾格就重複最後一格補到標準幀數（4/6/6/3/5）
  ANIMS.forEach((a, r) => {
    while (strips[a].length < USED[r] * 4096 * 4) {
      const last = strips[a].subarray(strips[a].length - 4096 * 4);
      strips[a] = Buffer.concat([strips[a], last]);
      report[a].push(report[a][report[a].length - 1] + '(dup)');
    }
  });
  const dir = path.join(OUT, pack, 'side_view', 'strips');
  for (const a of ANIMS) {
    const n = strips[a].length / (64 * 64 * 4);
    // 逐幀 64×64 橫向排成一條 strip（唔可以直接 concat：每行要跨 64*n 像素）
    const W = 64 * n;
    const img = Buffer.alloc(W * 64 * 4);
    for (let f = 0; f < n; f++) for (let y = 0; y < 64; y++) {
      strips[a].copy(img, (y * W + f * 64) * 4, (f * 64 + y) * 64 * 4, (f * 64 + y) * 64 * 4 + 64 * 4);
    }
    writePng(path.join(dir, `${pack}_${a}.png`), W, 64, img);
  }
  preview(pack, strips, pvDir);
  // 
  // 驗証：尺寸、腳底 row 59、四角透明、冇像素越界
  let bad = 0;
  ANIMS.forEach((a, r) => {
    const n = USED[r];
    if (strips[a].length !== n * 64 * 64 * 4) { console.log(`   ✗ ${pack}_${a} 幀數 ${strips[a].length / 4096} != ${n}`); bad++; }
    for (let f = 0; f < n; f++) {
      const st = f * 4096 * 4;
      let bot = -1, l = 64, rr = -1;
      for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (strips[a][st + (y * 64 + x) * 4 + 3]) {
        if (y > bot) bot = y; if (x < l) l = x; if (x > rr) rr = x;
      }
      if (bot !== 59) { console.log(`   ✗ ${pack}_${a} f${f} 最低行 ${bot} != 59`); bad++; }
      if (l <= 0 || rr >= 63) console.log(`   ! ${pack}_${a} f${f} 掂到左右邊界 x${l}-${rr}`);
      for (const cx of [0, 63]) for (const cy of [0, 63]) if (strips[a][st + (cy * 64 + cx) * 4 + 3]) { console.log(`   ✗ ${pack}_${a} f${f} 角 (${cx},${cy}) 唔透明`); bad++; }
    }
  });
  if (bad) console.log(`   ✗ ${pack}: ${bad} 項不合格`);
  console.log(`${pack.padEnd(18)} ${path.basename(rel).padEnd(20)} bg=${bg.join(',')} maxH=${maxH} maxW=${maxW} scale=${s.toFixed(3)} cxRef=${cxRef} h=${Math.round(maxH * s)}px(${Math.round(maxH * s / 64 * 100)}%)${widthLimited ? ' [WIDTH-LIMITED]' : ''}`);
  for (const a of ANIMS) console.log(`   ${a.padEnd(7)} ${report[a].join(' | ')}`);
}
console.log('done');
