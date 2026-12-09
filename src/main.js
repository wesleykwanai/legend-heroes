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
import { DW, DH, OS, setOS } from './ui/design.js';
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
    this.setResolution(DPR);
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
    const cam = scene.cameras && scene.cameras.main;
    if (!cam) return;
    if (scene.scene.key === 'Game') { if (scene.fitCamera) scene.fitCamera(); return; }
    cam.setSize(scene.scale.width, scene.scale.height);
    cam.setZoom(OS);
    cam.setScroll(0, 0);
  });
  return origCreate.call(this, scene);
};

// ── Loader 保險絲 ─────────────────────────────────────// 症狀：畫面停在「Loading…」、click 任何東西都冇反應。
// 原因：某個圖載入失敗／被取消，檔案被抽走但冇發 complete 或 error，
//       Loader 就永遠卡在「loading」状態，場景永遠進不到 create()。
// 處理：每 0.7 秒檢查一次，如果已經冇任何檔案在排隊或傳輸中，
//       但總數仍然對不上，就直接補數兼發 complete。寧可少一張圖，不可卡死。
window.__loaderFuse = 'v57';
const __stuck = new Map();
setInterval(() => {
  const g = window.game;
  if (!g || !g.isBooted) return;
  g.scene.getScenes(true).forEach(s => {
    const l = s.load;
    if (!l || !l.isLoading()) { __stuck.delete(s.scene.key); return; }
    // 只有完全冇進展（4 秒多）才動手，正常載入不受影響。
    const done = (l.totalComplete || 0) + (l.totalFailed || 0);
    const prev = __stuck.get(s.scene.key);
    const n = prev && prev.done === done ? prev.n + 1 : 1;
    __stuck.set(s.scene.key, { done, n });
    if (n >= 6) {
      console.warn('[loader] fuse', s.scene.key, done, l.totalToLoad);
      l.totalComplete = Math.max(0, (l.totalToLoad || 0) - (l.totalFailed || 0));
      l.state = Phaser.Loader.LOADER_COMPLETE;
      l.emit(Phaser.Loader.Events.COMPLETE);
      __stuck.delete(s.scene.key);
    }
  });
}, 700);

// 相機 zoom = OS —— 1 設計單位 → OS 個 buffer 像素，畫面永遠剛好 1280×720 個設計單位。
setOS(DPR * (Math.min(window.innerWidth / DW, window.innerHeight / DH) || 1));

window.game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#0a0f1a',
  scale: {
    // ★ 由 Phaser 自己揾最適合的解析度：設計高度固定 720，寬度跟視窗比例，
    //   FIT 會把畫布等比縮放至剛好填滿視窗（寬高縮放比相同，所以冇黑邊、冇拉伸）。
    mode: Phaser.Scale.FIT,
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

// ── 縮放：由 Phaser 自己計「最適合解析度」 ─────────────────
//   設計空間固定高 720；寬度 = 720 × 視窗寬高比，所以設計空間比例永遠等於視窗。
//   Scale.FIT 再把畫布等比縮放到填滿視窗 → 兩軸縮放比相同 → 冇黑邊、冇拉伸、冇偏移。
//   所有場景／UI／點擊區一律用「設計單位」：1280×720 的版面在任何螢幕都是同一比例。
let fitBusy = false;
const applyFit = () => {
  if (fitBusy) return;
  // ★ 未 boot 完唔可以碰 ScaleManager：會在場景初始化中途改尺寸，令 Boot 的
  //   scene.start('Title') 失效（畫面停在 Boot、黑屏）。等 ready 再算。
  if (!window.game.isBooted) { window.game.events.once('ready', applyFit); return; }
  // ★ 開機階段（只有 Boot 活躍）絶對不要 resize：setGameSize 會重排場景，
  //   Boot.create 剛 queue 的 scene.start('Title') 會被清掉 → 卡死在 Boot 黑屏。
  if (window.game.scene.getScenes(true).every(s => s.scene.key === 'Boot')) return;
  const w = Math.max(320, window.innerWidth || 1280);
  const h = Math.max(320, window.innerHeight || 720);
  // ★ 設計空間永遠係 1280×720 —— 所有場景、HUD、點擊區都係按呢個尺寸寫死座標。
  //   舊版把設計寬度跟視窗比例變（720 × aspect），結果畫面被拉闊，但場景內的
  //   座標仍然按 1280 寫死 → 所有東西比例全錯、偏左、底部超界。設計空間一固定，
  //   比例就永遠等於作者當初畫嘅樣，窄屏／闊屏只係上下或左右留暗邊。
  const sc = window.game.scale;
  fitBusy = true;
  try {
    // OS（過取樣倍率）= DPR × 最適合縮放比。buffer = 1280×720 × OS，畫面永遠是
    // 1280×720 個設計單位，但 buffer 像素數等於螢幕物理像素 → 4K 屏也不會糊。
    setOS(DPR * Math.min(w / DW, h / DH));
    const gw = Math.round(DW * OS), gh = Math.round(DH * OS);
    if (sc.width !== gw || sc.height !== gh) sc.setGameSize(gw, gh);
    // 餵真實視窗尺寸：updateScale() 係用「上一次」量到嘅 parentSize 計，
    // 唔餵就會停在舊尺寸（「得中間一小格」）。
    sc.setParentSize(w, h);
    sc.refresh();
    // ★ 相機 viewport 必須同步成 buffer 尺寸。setGameSize 之後相機有機會停在舊值
    //   （1040 CSS），於是相机只覆蓋半個畫面，而 center() 又用錯尺寸計中心。
    //   以後一個來源：相機 viewport = gameSize buffer，zoom = OS。
    window.game.scene.scenes.forEach(s => {
      const c = s.cameras && s.cameras.main;
      if (!c) return;
      c.setSize(sc.width, sc.height);
      if (s.scene.key === 'Game') { if (s.fitCamera) s.fitCamera(); return; }
      c.setZoom(OS);
      c.setScroll(0, 0);
    });
  } finally { fitBusy = false; }
  window.__fit = { w, h, design: [sc.width, sc.height], css: [sc.canvas.style.width, sc.canvas.style.height] };
  // DOM 版 HUD 用 CSS px，所以要自己跟視窗縮放
  const ui = Math.max(0.72, Math.min(1.15, Math.min(w / 1280, h / 720)));
  document.documentElement.style.setProperty('--ui', ui.toFixed(3));
};
window.addEventListener('resize', applyFit);
window.addEventListener('orientationchange', () => setTimeout(applyFit, 120));
// 首次尺寸計算要等 Boot 完成、Title 接手之後（見 applyFit 內的 Boot 守衛）
// ★ 保險：萬一 Boot.create() 內的 scene.start('Title') 冇生效（開機階段被
//   setGameSize／排程互相干擾，實際發生過——開機停在空畫面、點什麼都冇反應），
//   這裡直接再推一次。Title 已經跑起來就不會重複 start。
window.game.events.once('ready', () => {
  setTimeout(() => {
    const st = window.game.scene.getScene('Title').sys.settings.status;
    if (st === 0 || st === 1) window.game.scene.start('Title');
    window.game.scene.stop('Boot');   // 唔停嘅話它會一直留在活躍清單
    applyFit();
  }, 250);
});
window.addEventListener('load', applyFit);
[600, 1500, 3000].forEach(ms => setTimeout(applyFit, ms));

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
