// 只用 Node 內建模組的小伺服器（冇 Node 就用 start.bat 的 python 分支）
// ★ 必須用 ESM import —— 因為 package.json 有 "type": "module"，
//   用 require 會即時報 "require is not defined in ES module scope"
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const START_PORT = Number(process.argv[2]) || 8123;
const ROOT = __dirname;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
};

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);

  // 開發用：POST /_save?name=xxx.png 把 body 寫入 _shots/
  // 只用於我截圖驗證，不影響遊戲（生產環境可直接刪這一段）
  if (req.method === 'POST' && url === '/_save') {
    const name = (new URL(req.url, 'http://x').searchParams.get('name') || 'shot.png')
      .replace(/[^\w.\-]/g, '');
    const dir = path.join(ROOT, '_shots');
    fs.mkdirSync(dir, { recursive: true });
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      fs.writeFileSync(path.join(dir, name), Buffer.concat(chunks));
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('saved ' + name);
    });
    return;
  }

  const rel = url === '/' ? 'index.html' : url.replace(/^\/+/, '');
  const file = path.join(ROOT, rel);

  if (!file.startsWith(ROOT)) { res.writeHead(403).end('forbidden'); return; }

  // 開發用：遊戲畫面快照上傳（POST 一段 data:image/png;base64,...）
  if (req.method === 'POST' && url === '/_shot') {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const b64 = Buffer.concat(chunks).toString().replace(/^data:image\/png;base64,/, '');
      const dir = path.join(ROOT, '_shots');
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'last.png'), Buffer.from(b64, 'base64'));
      res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok');
    });
    return;
  }

  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(data);
  });
});

// 端口被佔用（例如之前開過沒關）就自動試下一個，唔會一開就爆掉
let port = START_PORT;
let tries = 0;

function open(url) {
  if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore' });
  else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], { stdio: 'ignore' });
}

server.on('error', err => {
  if (err.code === 'EADDRINUSE' && tries < 10) {
    console.log(`Port ${port} is in use, trying ${port + 1}...`);
    port++; tries++;
    setTimeout(() => server.listen(port), 60);
  } else {
    console.error('Cannot start server: ' + err.message);
    process.exit(1);
  }
});

server.listen(port, () => {
  const url = 'http://localhost:' + port + '/';
  console.log('');
  console.log('  Learn Survivor is running: ' + url);
  console.log('  Close this window (or press Ctrl+C) to stop.');
  console.log('');
  if (!process.env.NO_OPEN) open(url);
});
