// 去除 LootStrike 角色素材的「畫死白色描邊」，輸出去 assets/hero6/<char>/。
// 只用 Node 內建模組：自己解 PNG → 改像素 → 自己編 PNG。
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// ── CRC32 ────────────────────────────────────────────────────
const CRC = (() => { const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; }
  return buf => { let c = -1; for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ -1) >>> 0; };
})();

function readPng(file) {
  const b = fs.readFileSync(file);
  if (b.slice(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('not png: ' + file);
  let p = 8, w = 0, h = 0, depth = 8, color = 6, interlace = 0, plte = null;
  const idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p);
    const type = b.slice(p + 4, p + 8).toString();
    const data = b.slice(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; color = data[9]; interlace = data[12]; }
    else if (type === 'PLTE') plte = data;
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  if (depth !== 8 || interlace !== 0) throw new Error(`unsupported png depth=${depth} interlace=${interlace}: ${file}`);
  const CH = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[color];
  if (!CH) throw new Error('unsupported colorType ' + color);

  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * CH;
  const out = Buffer.alloc(h * stride);
  let q = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[q++];
    const line = raw.slice(q, q + stride); q += stride;
    const cur = y * stride, prev = cur - stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= CH ? out[cur + i - CH] : 0;
      const bb = y > 0 ? out[prev + i] : 0;
      const c = (i >= CH && y > 0) ? out[prev + i - CH] : 0;
      let v = line[i];
      if (f === 1) v += a;
      else if (f === 2) v += bb;
      else if (f === 3) v += (a + bb) >> 1;
      else if (f === 4) { const pa = Math.abs(bb - c), pb = Math.abs(a - c), pc = Math.abs(a + bb - 2 * c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? bb : c); }
      out[cur + i] = v & 255;
    }
  }

  // 一律轉成 RGBA
  const rgba = Buffer.alloc(w * h * 4);
  for (let i = 0, n = w * h; i < n; i++) {
    if (color === 6) { rgba[i * 4] = out[i * 4]; rgba[i * 4 + 1] = out[i * 4 + 1]; rgba[i * 4 + 2] = out[i * 4 + 2]; rgba[i * 4 + 3] = out[i * 4 + 3]; }
    else if (color === 2) { rgba[i * 4] = out[i * 3]; rgba[i * 4 + 1] = out[i * 3 + 1]; rgba[i * 4 + 2] = out[i * 3 + 2]; rgba[i * 4 + 3] = 255; }
    else if (color === 3) { const k = out[i] * 3; rgba[i * 4] = plte[k]; rgba[i * 4 + 1] = plte[k + 1]; rgba[i * 4 + 2] = plte[k + 2]; rgba[i * 4 + 3] = 255; }
    else if (color === 0) { rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = out[i]; rgba[i * 4 + 3] = 255; }
  }
  return { w, h, rgba };
}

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
  fs.writeFileSync(file, Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]));
}

// ── 去白邊 ───────────────────────────────────────────────────
// 只處理「與透明像素相鄰」且「亮度高」的不透明像素，把輪廓色壓暗成深色描邊。
const LUM_MIN = 120, DIM = 0.38, ADD_R = 18, ADD_G = 8, ADD_B = 10;

function dewhite(src, dst) {
  const { w, h, rgba } = readPng(src);
  const a = (x, y) => rgba[(y * w + x) * 4 + 3];
  let changed = 0;
  const out = Buffer.from(rgba);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (rgba[i + 3] === 0) continue;
      const edge = (x > 0 && a(x - 1, y) === 0) || (x < w - 1 && a(x + 1, y) === 0) ||
                   (y > 0 && a(x, y - 1) === 0) || (y < h - 1 && a(x, y + 1) === 0);
      if (!edge) continue;
      const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
      if (0.299 * r + 0.587 * g + 0.114 * b < LUM_MIN) continue;
      out[i] = Math.min(255, b * DIM + ADD_B);
      out[i + 1] = Math.min(255, g * DIM + ADD_G);
      out[i + 2] = Math.min(255, r * DIM + ADD_R);
      changed++;
    }
  }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  writePng(dst, w, h, out);
  return changed;
}

// ── 主程式 ───────────────────────────────────────────────────
const ROOT = __dirname + '\\..';
const SRC = path.join(ROOT, 'ref', 'LootStrike', 'LootStrike_Assets', 'characters');
const DST = path.join(ROOT, 'assets', 'hero6');
const CHARS = (process.argv[2] || 'char_01,char_05,char_12,char_20,char_29,char_33').split(',');
const ANIMS = ['idle.png', 'run.png', 'attack1.png', 'attack2.png', 'attack3.png', 'hurt.png', 'death.png'];

for (const id of CHARS) {
  for (const anim of ANIMS) {
    const s = path.join(SRC, id, anim);
    if (!fs.existsSync(s)) { console.log(`${id.padEnd(9)} ${anim.padEnd(12)} (missing)`); continue; }
    try {
      const n = dewhite(s, path.join(DST, id, anim));
      console.log(`${id.padEnd(9)} ${anim.padEnd(12)} rim darkened: ${n}`);
    } catch (e) { console.log(`${id.padEnd(9)} ${anim.padEnd(12)} ERROR ${e.message}`); }
  }
}
console.log('done -> ' + DST);
