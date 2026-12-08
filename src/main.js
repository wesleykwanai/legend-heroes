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
const origCreate = Phaser.Scenes.SceneManager.prototype.create;
Phaser.Scenes.SceneManager.prototype.create = function (scene) {
  const r = origCreate.call(this, scene);
  const cam = scene.cameras && scene.cameras.main;
  if (cam) { cam._lsBaseZoom = cam.zoom; cam.setZoom(cam.zoom * DPR); }
  return r;
};

window.game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#0a0f1a',
  scale: {
    // HiDPI 一定要用 NONE：RESIZE 模式會強制 gameSize = parentSize（CSS 尺寸），
    // buffer 冇得放大。NONE 模式下 gameSize 先至係 buffer 嘅真正大小。
    mode: Phaser.Scale.NONE,
    // ★ NO_CENTER：唔要 Phaser 幫我地算邊距。它的邊距係用「父容器寬度 − canvas CSS 寬度」，
    //   只要 #game 寬度 ≠ window.innerWidth（例如 body 有 padding、scrollbar、縮放），
    //   整幅遊戲就會被推向左上，而內部內容仍然以 innerWidth 置中——這正是「全部 elements 一致偏左」的成因。
    //   改為下面 applyDpr() 直接釘死 canvas 為 100vw/100vh，永遠貼齊視窗。
    autoCenter: Phaser.Scale.NO_CENTER,
    width: Math.round(window.innerWidth * DPR),
    height: Math.round(window.innerHeight * DPR),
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

// ── 相機 zoom × DPR 之後，canvas 會缩回 CSS 尺寸；
// pixelArt:true 令 Phaser 加上 image-rendering:pixelated，結果文字全部變成鋸齒。
// 貼圖是 1:1 繪製，改成 auto 只影響最終 blit，像素圖不會模糊，字則變平滑。
if (window.game.canvas) window.game.canvas.style.imageRendering = 'auto';

// ── HiDPI 三件事 ────────────────────────────────────────────
//   1. gameSize × DPR（buffer 變大，上面 config 已做）
//   2. 每場景相機 zoom × DPR（外觀同以前一樣，圖同字都變清）
//   3. scale.zoom = 1/DPR（canvas 的 CSS 尺寸縮返啱，唔會超出視窗）
// 注意：Phaser 3.90 的 refresh() 係「每次必定 emit RESIZE」（冇變更保護），
// 所以 listener 必須有 re-entrancy flag，唔係會無限遞迴爆 stack。
let applying = false;
const applyDpr = () => {
  if (applying) return;
  applying = true;
  try {
    const sc = window.game.scale;
    const cv = window.game.canvas;
    // zoom 固定 1：如果讓 Phaser 自己用 setZoom(1/DPR) 縮 CSS 尺寸，
    // 它會跟住 parent 的尺寸算邊距，就會再次偏位。我們改用 CSS 直接釘死。
    sc.setZoom(1);
    sc.setGameSize(Math.round(window.innerWidth * DPR), Math.round(window.innerHeight * DPR));
    window.game.scene.scenes.forEach(s => {
      const cam = s.cameras && s.cameras.main;
      if (!cam) return;
      if (cam._lsBaseZoom !== undefined) cam.setZoom(cam._lsBaseZoom * DPR);
      // ★ setGameSize 只會改相機尺寸，不會重設 scroll。舊尺寸的 scroll 會留低，
      //   世界原點就唔再在畫面左上角，內容整體偏位（偏多少 = 舊值，跟舊視窗大小）。
      //   跟隨角色的相機（_follow）唔可以重設，否則玩家會被拉走。
      if (!cam._follow) cam.setScroll(0, 0);
    });
    // ★ 畫布永遠等於視窗：buffer = innerW×DPR，CSS 拉成 100vw/100vh，
    //   相機 zoom = DPR → 可見世界 = 100vw/100vh 的 CSS px。跟任何容器、任何瀏覽器縮放無關。
    if (cv) {
      cv.style.position = 'fixed';
      cv.style.left = '0';
      cv.style.top = '0';
      cv.style.margin = '0';
      cv.style.width = '100vw';
      cv.style.height = '100vh';
    }
    // HUD 縮放：以 1280×720 為 1.0，夾在 0.72–1.15 之間
    const ui = Math.max(0.72, Math.min(1.15,
      Math.min(window.innerWidth / 1280, window.innerHeight / 720)));
    document.documentElement.style.setProperty('--ui', ui.toFixed(3));
  } finally { applying = false; }
};
window.game.scale.on('resize', applyDpr);
window.addEventListener('resize', applyDpr);
// ★ Scale.NONE 在開機一瞬間把畫布尺寸寫死；之後 window 變大不會自動跟。
//   瀏覽器啟動、開關 DevTools、手機地址欄收合都可能造成「畫布 < 視窗而冇 resize 事件」。
//   畫布一旦比視窗小，所有用 innerHeight 置中的場景下半就掉出畫布外。
//   所以用 ResizeObserver 監 documentElement，尺寸不符就立即重設。
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(() => {
    const sc = window.game.scale;
    if (Math.round(window.innerWidth * DPR) !== sc.width ||
        Math.round(window.innerHeight * DPR) !== sc.height) applyDpr();
  }).observe(document.documentElement);
}
applyDpr();
// ★ 開機那一瞬 innerHeight 未必是最終值（瀏覽器未完成 layout），畫布會寫細，
//   而畫布細了之後冇任何事件會通知我們。頭 3 秒不斷重試對齃直到尺寸吻合。
let sync = 0;
const syncTick = () => {
  // ★ 無條件重設頭 180 幀：開機那一刻 window.innerWidth/Height 可能還是舊值
  //   （瀏覽器未完成 layout、字體未排好）。有條件比對的話 sc.width 會回舊值，
  //   守衛會誤判「已經一樣」而跳過修正——這正是之前一直修不動的原因。
  applyDpr();
  if (++sync < 180) requestAnimationFrame(syncTick);
};
requestAnimationFrame(syncTick);
window.addEventListener('load', () => { sync = 150; requestAnimationFrame(syncTick); });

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
