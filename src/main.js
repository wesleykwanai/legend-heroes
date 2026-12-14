window.__t0 = performance.now();
import { sfx } from './systems/sfx.js';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { SelectScene } from './scenes/SelectScene.js';
import { MapScene } from './scenes/MapScene.js';
import { ReportScene } from './scenes/ReportScene.js';
import { GameScene } from './scenes/GameScene.js';
import { LevelUpScene } from './scenes/LevelUpScene.js';
import { QuizScene } from './scenes/QuizScene.js';
import { StoneRoomScene } from './scenes/StoneRoomScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { ResultScene } from './scenes/ResultScene.js';
import { ReviveScene } from './scenes/ReviveScene.js';
import { BestiaryScene } from './scenes/BestiaryScene.js';
import { ShopScene } from './scenes/ShopScene.js';
import { DPR } from './ui/dpr.js';
import { DW, DH, OS } from './ui/design.js';
import { applyFromHash, shareUrl } from './systems/savecode.js';
import { startQuality } from './systems/perf.js';
import { unlockAudio, loadMute, setMuted, isMuted } from './systems/sfx.js';

// iOS 必須由用戶手勢解鎖音頻，所以第一次觸控／按鍵就 resume
loadMute();
['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
  window.addEventListener(ev, unlockAudio, { passive: true }));

window.addEventListener('DOMContentLoaded', () => {
  const b = document.getElementById('mute');
  if (!b) return;
  const paint = () => {
    b.textContent = isMuted() ? '🔇' : '🔊';
    b.classList.toggle('off', isMuted());
  };
  b.addEventListener('click', e => { e.stopPropagation(); setMuted(!isMuted()); paint(); });
  paint();
});

// 畫質分級必須在任何場景建立之前決定（首次開機會按裝置能力選起點）
startQuality();

// 開機第一件事：如果網址帶了 #LS=... 就先把進度匯入。
// 必須在任何場景建立之前做，否則存檔已經被讀走就套用不到。
const importedProgress = applyFromHash();

// ── 高解像文字 ──────────────────────────────────────────────
// pixelArt 係俾像素圖用（最近鄰、關抗鋸齒），但文字要跟螢幕原生解像度先會清。
// Phaser 3.90 唔畀用 register() 覆蓋內建 factory（hasOwnProperty 保護、靜默跳過），
// 所以要直接改 prototype。所有場景的 this.add.text / this.make.text 自動生效。
// 分享進度連結：保存那條連結 = 保存進度，換機唔需要抄任何數字。
{
  const btn = document.getElementById('share');
  if (btn) {
    btn.style.display = 'block';
    btn.addEventListener('click', async () => {
      const url = shareUrl();
      let copied = false;
      try { await navigator.clipboard.writeText(url); copied = true; } catch { /* 非 https / 冇權限 */ }
      if (!copied) { try { window.prompt('複製這條連結（保存它＝保存進度）', url); } catch { /* ignore */ } }
      const old = btn.textContent;
      btn.textContent = copied ? '✓' : '↗';
      setTimeout(() => { btn.textContent = old; }, 1500);
    });
  }
}

class CrispText extends Phaser.GameObjects.Text {
  constructor(scene, x, y, text, style) {
    super(scene, x, y, text, style);
    // OS 倍過取樣之下，字要再乘 OS 才不會被相機放大時糊掉。
    this.setResolution(DPR * OS);
  }
  updateText(runPostMerge) {
    super.updateText(runPostMerge);
    // 文字貼圖用線性取樣（放大縮小都抗鋸齒），唔跟像素圖用最近鄰
    if (this.texture && this.texture.source) this.texture.source.scaleMode = Phaser.ScaleModes.LINEAR;
  }
}
Phaser.GameObjects.GameObjectFactory.prototype.text = function (x, y, text, style) {
  return this.displayList.add(new CrispText(this.scene, x, y, text, style));
};
Phaser.GameObjects.GameObjectCreator.prototype.text = function (config) {
  return new CrispText(this.scene, config.x, config.y, config.text, config.style);
};

// ── HiDPI 相機縮放 ──────────────────────────────────────────
// 每個場景 create() 跑完之後，將佢自己設嘅 zoom 乘 DPR。用 prototype wrapper
// 而唔係 scene 事件，原因：場景 stop 時 Systems 會 wipe 事件 listener 兼摧毀
// 相機，事件 hook 會無聲消失；SceneManager.create 係每次開場景（包括重開）
// 必經之路，包佢最穩陣。一定要喺 new Phaser.Game 之前裝，因為 Boot/Title
// 係喺 Game 構造器入面同步開嘅。
// ── HiDPI：canvas buffer = 設計尺寸 × DPR ──────────────────
// 版面永遠用 1280×720 設計單位（所有場景座標寫死），但 buffer 放大 DPR 倍，
// 再由「每個場景的相機 zoom = DPR」把設計單位映射到 buffer → 1 設計像素 = DPR 物理像素。
// 唔這樣做，4K 屏上 1280×720 的 buffer 被放大 2.7 倍，字同像素邊就糊。
// 場景唔需要自己設相機（GameScene 除外，它的縮放按級距自行乘 DPR，
// 所以這裡只叫它自己重新 fit 一次）。
// 用 prototype wrapper 而唔係逐個場景改：SceneManager.create 係每次開場景（包括重開）必經之路，
// 而且一定要喺 new Phaser.Game 之前裝（Boot/Title 係喺 Game 構造器內同步開嘅）。
const origCreate = Phaser.Scenes.SceneManager.prototype.create;
Phaser.Scenes.SceneManager.prototype.create = function (scene) {
  scene.sys.events.once('create', () => {
    // ★ 新場景頭 200ms 關閉輸入：上一個場景的同一下 click 會落到新場景的按鈕上，
    //   造成「選地圖一按就直入遊戲」、「答題一開就自動選咗答案」。
    if (scene.input) {
      scene.input.enabled = false;
      setTimeout(() => { if (scene.input) scene.input.enabled = true; }, 200);
    }
    const cam = scene.cameras && scene.cameras.main;
    if (!cam) return;
    // 每次換場景重新算畫布尺寸（遊戲中會切到「填滿」模式）
    setTimeout(() => { if (window.fitCanvas) window.fitCanvas(); }, 0);
    if (scene.scene.key === 'Game') { if (scene.fitCamera) scene.fitCamera(); return; }
    cam.setSize(scene.scale.width, scene.scale.height);
    cam.setZoom(OS);
    // ★ 世界 0..1280 要對齊視窗左上角：Phaser 的 worldView.x = scrollX + (w − w/zoom)/2，
    //   所以 scrollX 必須是 −(w − w/zoom)/2，唔係 0（設 0 就會看到 296..1576）。
    const ix = -(cam.width - cam.width / cam.zoom) / 2;
    const iy = -(cam.height - cam.height / cam.zoom) / 2;
    cam.setScroll(ix, iy);
  });
  return origCreate.call(this, scene);
};

// buffer = 設計尺寸 × OS（OS 見 ui/design.js，1 或 2）。
// 世界永遠 1280×720：相機 zoom = OS、viewport = buffer，所以 worldView = buffer/OS = 1280×720。
// 以前 OS 對不上是因為只改了 gameSize 沒有同步相機 zoom；現在兩邊都只由 OS 決定。
window.game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#0a0f1a',
  scale: {
    // ★ 由 Phaser 自己揾最適合的解析度：設計高度固定 720，寬度跟視窗比例，
    //   FIT 會把畫布等比縮放至剛好填滿視窗（寬高縮放比相同，所以冇黑邊、冇拉伸）。
    mode: Phaser.Scale.NONE,   // ★ 自己計尺寸（見下面 fitCanvas），不用 Phaser 量父容器
    autoCenter: Phaser.Scale.CENTER_BOTH,
    // expandParent 會令 Phaser 用畫布尺寸去改父容器，再影響下一次計算 → 尺寸會越縮越細。
    // 父容器 #game 已經是視窗大小，不需要它去動。
    expandParent: false,
    width: Math.round(DW * OS),
    height: Math.round(DH * OS),
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false, gravity: { y: 0 } },
  },
  // 像素風三件套：關掉平滑、對齊像素、貼圖用最近鄰取樣
  pixelArt: true,
  render: { antialias: false, roundPixels: true },
  scene: [
    BootScene, TitleScene, MapScene, SelectScene, ReportScene,
    GameScene, LevelUpScene, QuizScene, PauseScene, ResultScene, ReviveScene,
    BestiaryScene, ShopScene, StoneRoomScene,
  ],
});

// ── 相機 zoom × DPR 已移除。
// 教訓：把 DPR 當相機 zoom 用時，ScaleManager 的 displayScale 和相機 zoom 會互相干涉，
// 結果「物件在 A、畫面在 B」。現在只有一條規則：
//     gameSize = CSS px，相機 zoom = 1（GameScene 除外，它用級距）→ 1 世界單位 = 1 CSS px。
// 代價：Retina 屏上緩衝區等於 CSS 像素，會被瀏覽器放大一次，字會輕微柔。
// 好處：所有版面計算就係 CSS px，可預測、可測試。
// pixelArt:true 令 Phaser 加上 image-rendering:pixelated，結果文字全部變成鋸齒。
// 貼圖是 1:1 繪製，改成 auto 只影響最終 blit，像素圖不會模糊，字則變平滑。
if (window.game.canvas) window.game.canvas.style.imageRendering = 'auto';

// ── 畫布尺寸：自己算，不信 Phaser 對父容器的量測 ─────────────
// 症狀（Android 實機）：遊戲只佔畫面中間一小塊，左右大量空位；有時畫布比視窗更闊。
// 根因：Scale.FIT 用「父容器量到的尺寸」做等比縮放，而手機瀏覽器在網址欄伸縮、
//       轉向、首次佈局時父容器的量測會停留在舊值（headless 亦測到同一現象：
//       window 800×365 但 FIT 算出只有 474×267）。
// 現在改為直接讀 visualViewport（無則 innerWidth/Height），等比算出畫布 CSS 尺寸並置中。
const fitCanvas = () => {
  const vv = window.visualViewport;
  const vw = Math.max(1, Math.round(vv ? vv.width : window.innerWidth));
  const vh = Math.max(1, Math.round(vv ? vv.height : window.innerHeight));
  // 預設：完整顯示（等比塞入，可能有黑邊）
  // ?fit=fill：放大到填滿整個畫面（畫面邊緣會被裁走，但字最大）
  // 選單頁：完整顯示（版面不會被裁）；遊戲中：填滿（HUD 是 DOM，裁不到 HUD）
  const q = new URLSearchParams(location.search).get('fit');
  const act = window.game && window.game.scene && window.game.scene.getScenes(true)[0];
  const inGame = !!(act && act.scene && act.scene.key === 'Game');
  // 實機數據（Android 橫向）：viewport 980×297 = 3.3:1。填滿會裁走 46% 世界高度，
  // 玩家看不到上下敵人 —— 所以預設回復完整顯示；想試填滿就加 ?fit=fill。
  const FILL = q === 'fill';
  const k = FILL ? Math.max(vw / DW, vh / DH) : Math.min(vw / DW, vh / DH);
  const cw = Math.round(DW * k), ch = Math.round(DH * k);
  const c = window.game.canvas;
  if (!c) return;
  c.style.display = 'block';
  c.style.width = cw + 'px';
  c.style.height = ch + 'px';
  c.style.marginLeft = Math.round((vw - cw) / 2) + 'px';
  c.style.marginTop = Math.round((vh - ch) / 2) + 'px';
  window.__fit = { vw, vh, css: [cw, ch], k: +k.toFixed(4) };
};
window.fitCanvas = fitCanvas;
fitCanvas();

// ── 全螢幕：手機橫向時瀏覽器工具列佔掉 1/3 高度，全螢幕後可大 25–30% ──
// 必須在「用戶手勢」內呼叫，所以綁在第一次點擊。
let fsTried = false;
const goFullscreen = () => {
  if (fsTried) return;
  fsTried = true;
  try {
    const el = document.documentElement;
    const rq = el.requestFullscreen || el.webkitRequestFullscreen;
    if (rq) {
      const p = rq.call(el);
      if (p && p.then) p.then(() => {
        try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape'); } catch (_) {}
        setTimeout(fitCanvas, 120);
      }).catch(() => {});
    }
  } catch (_) { /* 桌面／不支援就算了 */ }
};
// ★ 只在觸控裝置自動全螢幕。PC（有滑鼠／大螢幕）唔應該被搶全螢幕。
const IS_TOUCH = (navigator.maxTouchPoints || 0) > 0 || matchMedia('(pointer: coarse)').matches;
if (IS_TOUCH && window.innerWidth < 1200) {
  document.addEventListener('pointerdown', goFullscreen, { once: true });
}
document.addEventListener('fullscreenchange', () => setTimeout(fitCanvas, 120));
document.addEventListener('webkitfullscreenchange', () => setTimeout(fitCanvas, 120));
window.addEventListener('resize', fitCanvas);
window.addEventListener('orientationchange', () => setTimeout(fitCanvas, 150));
if (window.visualViewport) window.visualViewport.addEventListener('resize', fitCanvas);
// 手機瀏覽器（Android Chrome）在網址欄收合、轉向、進入全螢幕時，尺寸會遲 0.3–1.5 秒才穩定。
// 開機後補做幾次，否則會沿用第一次量到的舊尺寸。
[60, 200, 500, 1000, 1800, 3000].forEach(t => setTimeout(fitCanvas, t));

// ── ?diag=1：把實際量到的尺寸印在畫面上（實機排查用）──────────
if (location.search.includes('diag')) {
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:0;bottom:0;z-index:99999;background:#000c;color:#9fe;'
    + 'font:16px/1.5 ui-monospace,monospace;padding:8px 10px;white-space:pre;pointer-events:none';
  document.body.appendChild(d);
  const paint = () => {
    const vv = window.visualViewport;
    d.textContent = [
      `innerW×H  = ${window.innerWidth} × ${window.innerHeight}`,
      `visualVP  = ${vv ? Math.round(vv.width) + ' × ' + Math.round(vv.height) : 'n/a'}`,
      `dpr       = ${window.devicePixelRatio}`,
      `canvas css= ${window.game.canvas.style.width} × ${window.game.canvas.style.height}`,
      `canvas buf= ${window.game.canvas.width} × ${window.game.canvas.height}`,
      `OS        = ${OS}`,
      `screen    = ${screen.width} × ${screen.height}`,
    ].join('\n');
  };
  paint();
  window.addEventListener('resize', paint);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', paint);
  setInterval(paint, 800);
}

// ── 縮放：完全交給 Phaser Scale.FIT ───────────────────────
// 設計空間永遠 1280×720；FIT 負責等比縮放＋置中，畫布永遠不會超出視窗，
// 所以「內容擠左邊／右邊被切」在結構上不可能再發生。
// 舊版自己算 setGameSize + setParentSize + refresh + 逐場景改相機 viewport，
// 任何一步次序或時機錯（尤其是開機階段）就會被切；整套刪掉。
const updateDomScale = () => {
  const w = window.innerWidth || DW, h = window.innerHeight || DH;
  const ui = Math.max(0.85, Math.min(1.15, Math.min(w / DW, h / DH)));   // 手機上 HUD／按鈕唔好縮得太細
  document.documentElement.style.setProperty('--ui', ui.toFixed(3));
  window.__fit = {
    w, h,
    design: [window.game.scale.width, window.game.scale.height],
    css: [window.game.canvas.style.width, window.game.canvas.style.height],
  };
};
window.addEventListener('resize', updateDomScale);
window.addEventListener('orientationchange', () => setTimeout(updateDomScale, 120));
window.game.events.once('ready', updateDomScale);
// 首次尺寸計算要等 Boot 完成、Title 接手之後（見 applyFit 內的 Boot 守衛）
// ★ 唔可以在此「補推」Title：BootScene.preload 要上網載怪物圖，慢網絡下 250ms 时
//   Boot 仍在 LOADING，這段就會提前 start('Title') 兼 stop('Boot')，
//   結果一整個開機從未建立貼圖 → 整個畫面都是錄色格仔（missing texture）。
//   BootScene.create() 自己會 scene.start('Title')，不需要備份。

// ── QA 用：?manual 手動推 frame（headless／背景分頁 RAF 唔跑，但 game.step 仍然會渲染）──
// ── QA／調音用：?mute=smash,tornado,blast —— 逐個關掉音效 ──
{
  const mm = location.search.match(/mute=([a-z,]+)/);
  if (mm) {
    const off = mm[1].split(',').filter(Boolean);
    for (const k of off) {
      if (typeof sfx[k] === 'function') sfx[k] = () => {};
    }
    window.__muted = off;
  }
}

if (location.search.includes('manual')) {
  const t0 = performance.now();
  let n = 0;
  setInterval(() => { const gg = window.game; if (gg && !window.__stepOff) gg.step(t0 + (n++) * 16.7, 16.7); }, 3);
}

// ── QA 用：?demo=fissure 自動跳到裂隙答題的「答對回饋」並停住（截圖驗版面） ──
if (location.search.includes('demo=fissure')) {
  let stage = 0, answered = false;
  setInterval(() => {
    const g = window.game;
    if (!g || !g.scene) return;
    const s = g.scene.getScene('Game');
    if (stage === 0) {
      if (g.scene.isActive('Title')) g.scene.start('Game', { job: 'swordsman', map: 'mat', seed: 606 });
      if (s) s.openLevelUp = () => {};                  // 停升級，直接去裂隙
      if (g.scene.isActive('LevelUp')) { g.scene.stop('LevelUp'); g.scene.resume('Game'); }
      if (s && s.scene.isActive()) stage = 2;           // Game 跑起就等答題
      return;
    }
    if (stage === 1) { stage = 2; return; }
    if (stage === 2) {
      const q = g.scene.getScene('Quiz');
      if (!answered && g.scene.isActive('Quiz') && q && q.q) {
        answered = true; q.close = () => {}; q.answer(q.q.k); return;
      }
      const r = g.scene.getScene('Revive');
      if (!answered && g.scene.isActive('Revive') && r && r.qs) { answered = true; r.answer(r.qs[r.idx].k); return; }
      if (!answered && s && g.scene.isActive('Game')) { try { g.scene.launch('Quiz', { game: s }); } catch (e) {} }
    }
  }, 60);
}

// ── QA 用：?demo=quiz 只開答題面板並停在「答對回饋」畫面（截圖驗版面） ──
if (location.search.includes('demo=quiz')) {
  let answered = false;
  setInterval(() => {
    const g = window.game;
    if (!g || !g.scene) return;
    const q = g.scene.getScene('Quiz');
    if (!g.scene.isActive('Quiz')) {
      if (g.scene.isActive('Title')) { try { g.scene.start('Quiz', { game: null }); } catch (e) {} }
      return;
    }
    if (!answered && q && q.q) {
      answered = true;
      q.close = () => {};
      q.answer(q.q.k);
    }
  }, 60);
}

// ── QA 用：?demo=select 直開選角頁（截圖驗版面）──
if (location.search.includes('demo=select')) {
  const tick = setInterval(() => {
    const g = window.game;
    if (!g || !g.scene || !g.scene.isActive('Title')) return;
    clearInterval(tick);
    g.scene.start('Select', { mapKey: 'mat' });
  }, 120);
}

// ── QA 用：?demo=hero&job=gm_might 直接讓指定職業入場（驗角色圖）──
if (location.search.includes('demo=hero')) {
  const jk = (location.search.match(/job=([a-z_]+)/) || [])[1] || 'swordsman';
  const tick = setInterval(() => {
    const g = window.game;
    if (!g || !g.scene || !g.scene.isActive('Title')) return;
    clearInterval(tick);
    g.scene.start('Game', { job: jk, map: 'mat' });
    // 睇角色圖的截圖不需要升級彈窗擋住畫面
    const gi = setInterval(() => {
      const s = g.scene.getScene('Game');
      if (!s || !s.scene.isActive()) return;
      clearInterval(gi);
      s.openLevelUp = () => {};
      s.pendingLevels = 0;
      // QA 截圖不需要「倒下→復活挑戰」擋住角色
      s.openRevive = () => { s.hp = s.maxHp; };
    }, 120);
  }, 120);
}

// ── QA 用：?demo=random 驗證「隨機卡」的命運加成 ──
if (location.search.includes('demo=random')) {
  const tick = setInterval(() => {
    const g = window.game;
    if (!g || !g.scene || !g.scene.isActive('Title')) return;
    clearInterval(tick);
    g.scene.start('Game', { job: 'swordsman', map: 'mat', bonus: 'random' });
  }, 120);
}

// ── QA 用：?demo=hole 開局即生一個黑洞，驗證引路箭頭 ──
if (location.search.includes('demo=hole')) {
  let done = false;
  setInterval(() => {
    const g = window.game;
    if (!g || !g.scene) return;
    const s = g.scene.getScene('Game');
    if (g.scene.isActive('Title')) g.scene.start('Game', { job: 'swordsman', map: 'mat', seed: 606 });
    if (done || !s || !s.scene.isActive()) return;
    s.openLevelUp = () => {};
    if (g.scene.isActive('LevelUp')) { g.scene.stop('LevelUp'); g.scene.resume('Game'); }
    if (s.blackhole && s.player && s.time.now > 300) {
      s.blackhole.spawn();
      done = true;
      setTimeout(() => { window.__stepOff = true; }, 700);   // 生出來就凍住畫面
    }
  }, 60);
}

// ── QA 用：?probe=feet 列出玩家腳邊（±110px）的所有物件與粒子，寫入 <body data-probe> ──
if (location.search.includes('probe=feet')) {
  let n = 0, done = false;
  setInterval(() => {
    const g = window.game;
    if (!g || !g.scene) return;
    const s = g.scene.getScene('Game');
    if (g.scene.isActive('Title')) g.scene.start('Game', { job: 'gm_might', map: 'forest' });
    if (done || !s || !s.scene.isActive() || !s.player) return;
    s.openLevelUp = () => {};
    if (g.scene.isActive('LevelUp')) { g.scene.stop('LevelUp'); g.scene.resume('Game'); }
    if (++n < 260) return;                 // 跑一陣，等技能特效出來
    done = true;
    const px = s.player.x, py = s.player.y;
    const objs = s.children.list
      .filter(o => o.visible !== false && Math.abs(o.x - px) < 110 && Math.abs(o.y - py) < 110)
      .map(o => [o.type, (o.texture && o.texture.key) || '-',
        o.tintTopLeft ? '#' + o.tintTopLeft.toString(16) : '-',
        +(o.alpha == null ? 1 : o.alpha).toFixed(2),
        o.depth, Math.round(o.x - px), Math.round(o.y - py)]);
    document.body.dataset.probe = JSON.stringify({ n: objs.length, objs: objs.slice(0, 40) });
  }, 33);
}

// ── QA 用：?test=stuck 自動驗「彈窗之後角色會唔會自己一直行」──
//   流程：入局 → 按下右鍵 → 暫停場景（模擬彈窗）→ 暫停中放開右鍵（這一吓會遺失）
//        → 回復 → 讀 velocity.x。0 = 修好；>0 = 仍然卡住。
if (location.search.includes('test=stuck')) {
  const out = document.createElement('pre');
  out.id = 'qa';
  out.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;color:#0f0;background:#000;font:12px monospace;padding:4px;white-space:pre';
  document.body.appendChild(out);
  const log = [];
  const say = (m) => { log.push(m); out.textContent = log.join('\n'); };
  let stage = 0; let t0 = 0;
  const key = (type, code, kc) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code, keyCode: kc, which: kc, bubbles: true }));
  setInterval(() => {
    const g = window.game;
    if (!g || !g.scene) return;
    const s = g.scene.getScene('Game');
    if (stage === 0) {
      if (!g.scene.isActive('Title')) return;
      g.scene.start('Game', { job: 'swordsman', map: 'forest' });
      stage = 1;
      return;
    }
    if (!s || !s.scene.isActive() || !s.player) return;
    if (stage === 1) {
      s.openLevelUp = () => {};
      // 控制組：?test=stuck&nofix=1 把修正函式覆蓋成空函式，用來證明測試抓得到 bug
      if (location.search.includes('nofix')) s.clearStuckInput = () => {};
      if (location.search.includes('stick')) {
        // 模擬「觸控搖桿 lost pointerup」：手指舉起時事件落在彈窗上，canvas 收不到
        s.stick.enabled = true;
        s.stick.active = true;
        s.stick.vec.x = 1; s.stick.vec.y = 0;
        say('模式：搖桿殘留（模擬遺失 pointerup）');
      } else {
        key('keydown', 'ArrowRight', 39);
      }
      t0 = performance.now(); stage = 2;
      setTimeout(() => {
        say('A) 按右鍵後 vx = ' + Math.round(s.player.body.velocity.x));
        s.scene.pause();                       // 模擬升級／答題彈窗
        key('keyup', 'ArrowRight', 39);        // ★ 彈窗期間放開 → Phaser 收不到
        setTimeout(() => {
          s.scene.resume();                    // 回復
          setTimeout(() => {
            const vx = Math.round(s.player.body.velocity.x);
            say('B) 回復之後 vx = ' + vx);
            say(vx === 0 ? 'RESULT: PASS（唔會自己行）' : 'RESULT: FAIL（仍然卡住 ' + vx + '）');
            say('stuckInput=' + (typeof s.clearStuckInput === 'function' ? 'yes' : 'no')
              + ' keyRight=' + (s.keys && s.keys.right ? s.keys.right.isDown : '?'));
            window.__stepOff = true;           // 凍住，方便截圖
          }, 400);
        }, 300);
      }, 600);
      stage = 3;
    }
  }, 60);
}

// ── QA 用：?demo=torn 在主角身邊放一圈龍捲風並凍住（驗動畫外觀）──
if (location.search.includes('demo=torn')) {
  let done = false;
  setInterval(() => {
    const g = window.game;
    if (!g || !g.scene) return;
    if (g.scene.isActive('Title')) g.scene.start('Game', { job: 'gm_might', map: 'forest' });
    const s = g.scene.getScene('Game');
    if (done || !s || !s.scene.isActive() || !s.player) return;
    s.openLevelUp = () => {};
    if (g.scene.isActive('LevelUp')) { g.scene.stop('LevelUp'); g.scene.resume('Game'); }
    done = true;
    s.fx.tornado(s.player.x, s.player.y + 10, 5);
    s.fx.crack(s.player.x, s.player.y + 26);
    setTimeout(() => { window.__stepOff = true; }, 130);   // 只推 130ms 就凍住
  }, 60);
}

// ── QA 用：?demo=stone 直接跳入石室（驗「行去寶箱 → 開箱 → 答題」）──
if (location.search.includes('demo=stone')) {
  let done = false;
  setInterval(() => {
    const g = window.game;
    if (!g || !g.scene) return;
    if (g.scene.isActive('Title')) g.scene.start('Game', { job: 'swordsman', map: 'mat', seed: 606 });
    const s = g.scene.getScene('Game');
    if (done || !s || !s.scene.isActive() || !s.player) return;
    s.openLevelUp = () => {};
    if (g.scene.isActive('LevelUp')) { g.scene.stop('LevelUp'); g.scene.resume('Game'); }
    s.scene.pause();
    s.scene.launch('StoneRoom', { game: s });
    done = true;
    setTimeout(() => {
      const st = g.scene.getScene('StoneRoom'); const cam = st.cameras.main;
      const pre = document.createElement('pre'); pre.id = 'dbg';
      pre.textContent = JSON.stringify({ box: [st.box.x, st.box.y, st.box.scaleX],
        cam: [cam.zoom, cam.width, cam.height, cam.scrollX, cam.scrollY],
        wv: [cam.worldView.x, cam.worldView.width], gs: [g.scale.width, g.scale.height] });
      document.body.appendChild(pre);
      if (location.search.includes('open=1')) { st.hero.y = 40; st.near = true; st.tryOpen(); }
    }, 1200);
  }, 60);
}

// ── 版面自檢（?audit）：每秒掃一次所有場景，任何「離畫面中心太遠」的容器都記下 ──
// 呢個 bug 類型出現過兩次（quiz 面板、其他場景），所以做成常設工具：
//   開 ?audit，玩一輪，然後在 console 打 window.__layoutWarn 就見到清單。
if (location.search.includes('audit')) {
  window.__layoutWarn = [];
  setInterval(() => {
    const g = window.game;
    if (!g || !g.scene) return;
    g.scene.getScenes(true).forEach(s => {
      const cam = s.cameras && s.cameras.main;
      if (!cam || !s.children) return;
      const cx = cam.scrollX + cam.width / 2, cy = cam.scrollY + cam.height / 2;
      s.children.list.forEach(o => {
        if (o.type !== 'Container' || !o.visible) return;
        const b = o.getBounds();
        if (b.width < 80 || b.height < 80) return;
        const dx = Math.abs(b.x + b.width / 2 - cx), dy = Math.abs(b.y + b.height / 2 - cy);
        if (dx > cam.width * 0.12 || dy > cam.height * 0.12) {
          const msg = `${s.scene.key} dx=${Math.round(dx)} dy=${Math.round(dy)} ${b.width}x${b.height}`;
          if (window.__layoutWarn.indexOf(msg) < 0) { window.__layoutWarn.push(msg); console.warn('[layout]', msg); }
        }
      });
    });
  }, 1000);
}

// ── 只準橫向：直立時把主循環停掉，免得學生盯住提示時被怪打死 ──
// ★ 只限觸控裝置（手機／平板）：電腦把窗口拉成直窄時照樣可以玩。
//   (pointer:coarse) 是觸控的標準判斷；iPad 接了觸控板依然回 coarse。
const isTouch = () => window.matchMedia('(pointer:coarse)').matches ||
  (navigator.maxTouchPoints > 1 && window.matchMedia('(hover:none)').matches);
const syncOrientation = () => {
  const portrait = window.innerHeight > window.innerWidth * 1.02;
  const loop = window.game && window.game.loop;
  if (!loop) return;
  if (portrait && isTouch() && loop.running) loop.sleep();
  else if (!(portrait && isTouch()) && !loop.running) loop.wake();
};
syncOrientation();
window.addEventListener('resize', syncOrientation);
window.addEventListener('orientationchange', () => setTimeout(syncOrientation, 120));
