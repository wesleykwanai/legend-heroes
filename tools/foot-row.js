// 量每個角色的腳底基線 + 檢查有無齊 7 個動作
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function readPng(file) {
  const b = fs.readFileSync(file);
  let p = 8, w = 0, h = 0, color = 6;
  const idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p), type = b.slice(p + 4, p + 8).toString(), data = b.slice(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); color = data[9]; }
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  const CH = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[color] || 4;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * CH, out = Buffer.alloc(h * stride);
  let q = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[q++], line = raw.slice(q, q + stride); q += stride;
    const cur = y * stride, prev = cur - stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= CH ? out[cur + i - CH] : 0, bb = y > 0 ? out[prev + i] : 0;
      const c = (i >= CH && y > 0) ? out[prev + i - CH] : 0;
      let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += bb; else if (f === 3) v += (a + bb) >> 1;
      else if (f === 4) { const pa = Math.abs(bb - c), pb = Math.abs(a - c), pc = Math.abs(a + bb - 2 * c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? bb : c); }
      out[cur + i] = v & 255;
    }
  }
  return { w, h, CH, out };
}

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'ref', 'LootStrike', 'LootStrike_Assets', 'characters');
const CELL = 144;
const ANIMS = ['idle', 'run', 'attack1', 'attack2', 'attack3', 'hurt', 'death'];
const ids = (process.argv[2] || '').split(',').filter(Boolean);

for (const id of ids) {
  const dir = path.join(SRC, id);
  const have = [], missing = [];
  for (const a of ANIMS) (fs.existsSync(path.join(dir, a + '.png')) ? have : missing).push(a);

  const idle = path.join(dir, 'idle.png');
  if (!fs.existsSync(idle)) { console.log(`${id} NO IDLE`); continue; }
  const { w, h, CH, out } = readPng(idle);
  const frames = Math.round(w / CELL);
  // 第一幀的腳底：掃 x 0..143，找最低的不透明像素
  let foot = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < CELL; x++) {
      const a = CH === 4 ? out[(y * w + x) * 4 + 3] : (CH === 2 ? out[(y * w + x) * 2 + 1] : 255);
      if (a > 0) { foot = y + 1; break; }
    }
  }
  console.log(`${id}  foot=${foot}  frames(idle)=${frames}  missing=[${missing.join(',')}]`);
}
