// 接收遊戲截圖：POST /snap?n=xxx  body = dataURL(base64) → 寫成 ${n}.png
// 只在本機開發用，不部署。
const http = require('http');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'snaps');
fs.mkdirSync(OUT, { recursive: true });

http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.method !== 'POST') { res.writeHead(200); return res.end('snap server ok'); }

  const name = (new URL(req.url, 'http://x').searchParams.get('n') || 'shot').replace(/[^\w.-]/g, '');
  let buf = '';
  req.on('data', d => { buf += d; });
  req.on('end', () => {
    const b64 = buf.replace(/^data:image\/\w+;base64,/, '');
    const file = path.join(OUT, name + '.png');
    try {
      fs.writeFileSync(file, Buffer.from(b64, 'base64'));
      console.log('saved', file, b64.length);
      res.writeHead(200); res.end(file);
    } catch (e) { res.writeHead(500); res.end(String(e)); }
  });
}).listen(8125, () => console.log('snap server http://127.0.0.1:8125'));
