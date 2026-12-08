// 檢查 PNG 解碼是否正確：印出色彩型別、透明像素數、四鄰透明的輪廓像素數
const fs = require('fs');
const zlib = require('zlib');
const file = process.argv[2];

const b = fs.readFileSync(file);
let p = 8, w = 0, h = 0, depth = 8, color = 6, interlace = 0;
const idat = [];
while (p < b.length) {
  const len = b.readUInt32BE(p);
  const type = b.slice(p + 4, p + 8).toString();
  const data = b.slice(p + 8, p + 8 + len);
  if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; color = data[9]; interlace = data[12]; }
  else if (type === 'IDAT') idat.push(data);
  else if (type === 'IEND') break;
  p += 12 + len;
}
const CH = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[color];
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
    if (f === 1) v += a; else if (f === 2) v += bb; else if (f === 3) v += (a + bb) >> 1;
    else if (f === 4) { const pa = Math.abs(bb - c), pb = Math.abs(a - c), pc = Math.abs(a + bb - 2 * c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? bb : c); }
    out[cur + i] = v & 255;
  }
}
const A = i => color === 6 ? out[i * 4 + 3] : (color === 4 ? out[i * 2 + 1] : 255);
let trans = 0, edge = 0, brightEdge = 0;
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const i = y * w + x;
  if (A(i) !== 0) continue;
  trans++;
}
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const i = y * w + x;
  if (A(i) === 0) continue;
  const e = (x > 0 && A(i - 1) === 0) || (x < w - 1 && A(i + 1) === 0) || (y > 0 && A(i - w) === 0) || (y < h - 1 && A(i + w) === 0);
  if (!e) continue;
  edge++;
  if (color === 6) { const r = out[i * 4], g = out[i * 4 + 1], bl = out[i * 4 + 2]; if (0.299 * r + 0.587 * g + 0.114 * bl > 120) brightEdge++; }
}
console.log(JSON.stringify({ file, w, h, depth, color, CH, total: w * h, transparent: trans, edgePixels: edge, brightEdge }));
