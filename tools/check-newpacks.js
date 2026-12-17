// 一次性檢查：7 個新包每條 strip 的幀數、空格、腳底行、是否有幀被切邊
const fs = require('fs'); const zlib = require('zlib'); const path = require('path');

function decode(file) {
  const b = fs.readFileSync(file);
  let p = 8, w = 0, h = 0, ct = 6;
  const idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p), type = b.slice(p + 4, p + 8).toString(), data = b.slice(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ct = data[9]; }
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  const CH = { 0: 1, 2: 3, 4: 2, 6: 4 }[ct] || 4;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * CH, out = Buffer.alloc(h * stride);
  let q = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[q++];
    for (let x = 0; x < stride; x++) {
      const cur = raw[q++];
      const a = x >= CH ? out[y * stride + x - CH] : 0;
      const bb = y > 0 ? out[(y - 1) * stride + x] : 0;
      const c = (x >= CH && y > 0) ? out[(y - 1) * stride + x - CH] : 0;
      let v;
      if (f === 0) v = cur;
      else if (f === 1) v = cur + a;
      else if (f === 2) v = cur + bb;
      else if (f === 3) v = cur + ((a + bb) >> 1);
      else { const pp = a + bb - c, pa = Math.abs(pp - a), pb = Math.abs(pp - bb), pc = Math.abs(pp - c); v = cur + (pa <= pb && pa <= pc ? a : pb <= pc ? bb : c); }
      out[y * stride + x] = v & 255;
    }
  }
  return { w, h, CH, px: out };
}

const D = path.join(__dirname, '..', 'assets', 'characters');
const packs = ['n_aldric', 'n_torvald', 'n_rhoswen', 'n_corvin', 'n_maelis', 'n_seraphine', 'n_vesper'];
const exp = { idle: 4, walk: 6, attack: 6, hurt: 3, death: 5 };
let bad = 0;
for (const pack of packs) {
  const row = [];
  for (const a of Object.keys(exp)) {
    const f = path.join(D, pack, 'side_view', 'strips', `${pack}_${a}.png`);
    const { w, h, CH, px } = decode(f);
    const n = w / 64;
    const feet = []; let empty = 0, clipL = 0, clipR = 0;
    for (let i = 0; i < n; i++) {
      let low = -1;
      for (let y = h - 1; y >= 0 && low < 0; y--) {
        for (let x = i * 64; x < (i + 1) * 64; x++) {
          if (px[(y * w + x) * CH + 3] > 24) { low = y; break; }
        }
      }
      if (low < 0) { empty++; continue; }
      feet.push(low);
      // 檢查是否貼住格邊
      for (let y = 0; y < h; y++) {
        if (px[(y * w + i * 64) * CH + 3] > 24) clipL++;
        if (px[(y * w + i * 64 + 63) * CH + 3] > 24) clipR++;
      }
    }
    const mn = Math.min(...feet), mx = Math.max(...feet);
    const ok = n === exp[a] && h === 64 && empty === 0 && mn === 59 && mx === 59;
    if (!ok) bad++;
    row.push(`${a}:${n}f feet=${mn === mx ? mn : mn + '-' + mx}${empty ? ' EMPTY' + empty : ''}${clipL || clipR ? ' EDGE' + clipL + '/' + clipR : ''}${ok ? '' : ' ✗'}`);
  }
  console.log(pack.padEnd(13), row.join(' | '));
}
console.log(bad ? `${bad} strip(s) need attention` : 'ALL OK');
