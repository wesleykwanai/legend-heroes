// 網頁版打包：57 個 ES module → 1 個 assets/app.js，並自動 bump 版本號。
// 用法：node build-web.js（改完 src/ 之後跑一次）
// 註：build/ 是 gitignore 的，所以輸出放在 assets/ 才推得上 GitHub Pages。
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'assets', 'app.js');

console.log('[1/2] esbuild 打包 src/main.js ...');
execFileSync(
  'cmd',
  ['/c', 'npx', '--yes', 'esbuild', 'src/main.js',
    '--bundle', '--format=iife', '--target=es2020', '--minify',
    '--loader:.png=dataurl',
    '--outfile=' + OUT],
  { cwd: ROOT, stdio: 'inherit' }
);

// 自動 bump：學生機的瀏覽器不會拿舊 bundle
const p = path.join(ROOT, 'index.html');
let html = fs.readFileSync(p, 'utf8');
const m = html.match(/app\.js\?v=(\d+)/);
const v = m ? Number(m[1]) + 1 : 1;
html = html
  .replace(/assets\/app\.js\?v=\d+/, 'assets/app.js?v=' + v)
  .replace(/src\/main\.js\?v=\d+/, 'assets/app.js?v=' + v);
fs.writeFileSync(p, html, 'utf8');

const kb = Math.round(fs.statSync(OUT).size / 1024);
console.log('[2/2] 完成 → assets/app.js (' + kb + ' KB)，index.html 版本 v' + v);
