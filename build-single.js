// 打包成單一 HTML：產出 learn_survivor.html，雙擊就能玩，可以直接寄給學生。
// 用法：雙擊 build-single.bat，或 node build-single.js
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'learn_survivor.html');
const TMP = path.join(ROOT, 'build', 'bundle.js');

fs.mkdirSync(path.dirname(TMP), { recursive: true });

console.log('[1/4] 打包 src/main.js ...');
execFileSync(
  'cmd',
  ['/c', 'npx', '--yes', 'esbuild', 'src/main.js',
    '--bundle', '--format=iife', '--target=es2020',
    '--loader:.png=dataurl',
    '--outfile=' + TMP],
  { cwd: ROOT, stdio: 'inherit' }
);

// 內嵌進 HTML 的 JS 不能含 </script，否則會提前結束標籤
const safe = s => s.replace(/<\/script/gi, '<\\/script');

// ── 把 42 張角色 PNG 內嵌成 data URL，才真正做到「一個檔案」──
console.log('[2/4] 內嵌角色圖 + 怪物圖 ...');
const HERO_PACK = 'assets/characters';
const HERO_ANIMS = ['idle', 'walk', 'attack', 'hurt', 'death'];
const FOE_PACK = 'ref/MonsterAnim/monster-anim-pack/sheets';

const heroData = {};
let nImg = 0;
// ★ 只內嵌 heroArt.js CHARS 真正用到的 pack：舊 pack 仲留喺 assets/ 但唔應該入單檔（省 ~6MB）
const _artSrc = fs.readFileSync(path.join(ROOT, 'src', 'systems', 'heroArt.js'), 'utf8');
const _usedChars = new Set([..._artSrc.matchAll(/char:\s*'([^']+)'/g)].map(m => m[1]));
const heroChars = fs.existsSync(path.join(ROOT, HERO_PACK))
  ? fs.readdirSync(path.join(ROOT, HERO_PACK)).filter(d => _usedChars.has(d) && fs.existsSync(path.join(ROOT, HERO_PACK, d, 'side_view')))
  : [];
for (const char of heroChars) {
  for (const a of HERO_ANIMS) {
    const p = path.join(ROOT, HERO_PACK, char, 'side_view', 'strips', char + '_' + a + '.png');
    if (!fs.existsSync(p)) continue;
    heroData['fr_' + char + '_' + a] = 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
    nImg++;
  }
}

const foeData = {};
let nFoe = 0;
if (fs.existsSync(path.join(ROOT, FOE_PACK))) {
  for (const f of fs.readdirSync(path.join(ROOT, FOE_PACK))) {
    if (!f.endsWith('.png') || f.startsWith('_')) continue;
    const p = path.join(ROOT, FOE_PACK, f);
    foeData['mf_' + f.replace(/\.png$/, '')] = 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
    nFoe++;
  }
}

// ── 音效內嵌：file:// 不能 fetch，所以音檔也要變 data URL ──
const sfxData = {};
let nSfx = 0;
const SFX_DIR = path.join(ROOT, 'assets', 'sfx');
if (fs.existsSync(SFX_DIR)) {
  for (const f of fs.readdirSync(SFX_DIR)) {
    const ext = path.extname(f).toLowerCase();
    if (ext !== '.ogg' && ext !== '.wav' && ext !== '.mp3') continue;
    const mime = ext === '.ogg' ? 'audio/ogg' : ext === '.wav' ? 'audio/wav' : 'audio/mpeg';
    sfxData[f] = 'data:' + mime + ';base64,' + fs.readFileSync(path.join(SFX_DIR, f)).toString('base64');
    nSfx++;
  }
}

// ── 特效圖內嵌（All Might 擬聲字）──
const fxData = {};
let nFx = 0;
const FX_DIR = path.join(ROOT, 'assets', 'fx');
if (fs.existsSync(FX_DIR)) {
  for (const f of fs.readdirSync(FX_DIR)) {
    if (!f.endsWith('.png') || f.startsWith('_')) continue;
    fxData[f] = 'data:image/png;base64,' + fs.readFileSync(path.join(FX_DIR, f)).toString('base64');
    nFx++;
  }
}

// ── pixelfx 特效包（assets/fx/<名>/pack.png + pack.json）內嵌 ──
const pfxData = {};
let nPfx = 0;
for (const d of (fs.existsSync(FX_DIR) ? fs.readdirSync(FX_DIR) : [])) {
  const dir = path.join(FX_DIR, d);
  if (!fs.statSync(dir).isDirectory()) continue;
  pfxData[d] = {};
  for (const f of ['pack.png', 'pack.json']) {
    const p = path.join(dir, f);
    if (!fs.existsSync(p)) continue;
    pfxData[d][f] = f.endsWith('.png')
      ? 'data:image/png;base64,' + fs.readFileSync(p).toString('base64')
      : fs.readFileSync(p, 'utf8');
    nPfx++;
  }
}

if (nImg === 0) { console.error('[!] 找不到角色圖，單檔會缺少角色。'); process.exit(1); }
console.log('     內嵌角色 ' + nImg + ' 張、怪物 ' + nFoe + ' 張、音效 ' + nSfx + ' 個、特效 ' + nFx + ' 張、pixelfx ' + nPfx + ' 檔');

// ── Boss sprite sheets（assets/bosses/<k>.png → bs_<k>）內嵌 ──
const bossData = {};
let nBoss = 0;
const BOSS_DIR = path.join(ROOT, 'assets', 'bosses');
if (fs.existsSync(BOSS_DIR)) {
  for (const f of fs.readdirSync(BOSS_DIR)) {
    if (!f.endsWith('.png') || f.startsWith('_')) continue;
    bossData['bs_' + f.replace(/\.png$/, '')] = 'data:image/png;base64,' + fs.readFileSync(path.join(BOSS_DIR, f)).toString('base64');
    nBoss++;
  }
}
console.log('     Boss sheet ' + nBoss + ' 張');

const bundle = safe(fs.readFileSync(TMP, 'utf8'));
const phaser = safe(fs.readFileSync(path.join(ROOT, 'assets', 'phaser.min.js'), 'utf8'));

console.log('[3/4] 組裝 HTML ...');
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const before = html.length;
html = html.replace(
  /<script src="assets\/phaser\.min\.js"><\/script>\s*<script[^>]*src="assets\/app\.js[^"]*"[^>]*><\/script>/,
  '<script>window.__HERO_DATA=' + JSON.stringify(heroData) + ';window.__FOE_DATA=' + JSON.stringify(foeData) +
  ';window.__SFX_DATA=' + JSON.stringify(sfxData) + ';window.__FX_DATA=' + JSON.stringify(fxData) +
  ';window.__PFX_DATA=' + JSON.stringify(pfxData) + ';window.__BOSS_DATA=' + JSON.stringify(bossData) + ';</script>\n' +
  '<script>\n' + phaser + '\n</script>\n' +
  // 包在 DOMContentLoaded 內：classic script 會在解析途中就執行，
  // 而原本的 type="module" 是延後執行。差異會令 Phaser 的 ScaleManager 讀不到父容器。
  '<script>document.addEventListener("DOMContentLoaded",function(){\n' + bundle + '\n});</script>'
);
if (html.length === before) {
  console.error('[!] 找不到要替換的 <script> 標籤，index.html 格式可能改了。');
  process.exit(1);
}

// 單檔不需要伺服器，移除任何相對資源引用殘留
fs.writeFileSync(OUT, html, 'utf8');

const mb = (fs.statSync(OUT).size / 1048576).toFixed(2);
console.log('[4/4] 完成 → ' + OUT + '  (' + mb + ' MB)');
console.log('      雙擊即可遊玩，不需要 start.bat。');
