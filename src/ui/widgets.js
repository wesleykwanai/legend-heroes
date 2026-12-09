import { DW, DH, OS } from './design.js';
// 共用小工具：按鈕、面板、字體。想改按鈕外觀只需改這裡。
export const FONT = 'system-ui, -apple-system, "Microsoft JhengHei", "PingFang TC", sans-serif';

export function btn(scene, x, y, w, h, label, onClick, opt = {}) {
  const base = opt.color ?? 0x22304f;
  const hover = opt.hover ?? 0x33456e;
  const stroke = opt.stroke ?? 0x5b7fc7;
  const bg = scene.add.rectangle(0, 0, w, h, base).setStrokeStyle(2, stroke);
  const txt = scene.add.text(0, 0, label, {
    fontFamily: FONT, fontSize: opt.size ?? '22px', color: '#eaf1ff', align: 'center',
  }).setOrigin(0.5);
  const c = scene.add.container(x, y, [bg, txt]);

  bg.setInteractive({ useHandCursor: true })
    .on('pointerover', () => bg.setFillStyle(hover))
    .on('pointerout', () => bg.setFillStyle(base))
    .on('pointerdown', () => { bg.setFillStyle(base); onClick(); });

  return c;
}

export function panel(scene, x, y, w, h) {
  const g = scene.add.graphics();
  g.fillStyle(0x0e1526, 0.92).fillRoundedRect(-w / 2, -h / 2, w, h, 16);
  g.lineStyle(2, 0x3d5a8f, 0.9).strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
  g.setPosition(x, y);
  return g;
}

// 全螢幕半透明遮罩
export function dim(scene, alpha = 0.72) {
  const r = scene.add.rectangle(0, 0, 10, 10, 0x05070f, alpha).setOrigin(0);
  const fit = () => r.setSize(DW, DH);
  fit();
  scene.scale.on('resize', fit);
  r.once('destroy', () => scene.scale.off('resize', fit));
  return r;
}

// 把容器固定在畫面中央，並跟隨 resize
// ★ 世界座標 = backing px（gameSize = CSS × DPR），相機 zoom = DPR。
//   Phaser 相機 originX/Y = 0.5，即係它永遠對準「world 中心」= gameSize/2，
//   而唔係 world 原點。所以置中要用 scale.width/2，唔好用 innerWidth/2：
//   DPR=1 時兩者相同（所以低 DPI 電腦永遠睇唔到問題），
//   DPR=1.79 時會差 (1−1/DPR)×100% ≈ 10% —— 全部元素一致偏左就係咁來的。
export function center(scene, container) {
  // ★ 相機 zoom ≥ 1 時，容器座標係「世界單位」。cam.midPoint 只在 preRender 更新，
  //   剛改完 zoom 那一個 tick 讀到的是舊值（會導致整個畫面貼右）；所以直接計。
  const put = () => {
    // ★ 先把相機鎖死在「世界 = 0..1280 × 0..720」：改 zoom 而不重算 scroll，
    //   相機會看住世界外面（scrollX = −296），全部內容就向右俰 300 單位。
    const cam = scene.cameras.main;
    cam.setSize(scene.scale.width, scene.scale.height);
    cam.setZoom(OS);
    // ★ 世界 0..1280 要對齊視窗左上：Phaser 的 worldView.x = scrollX + (w − w/zoom)/2，
    //   所以 scrollX = −(w − w/zoom)/2；設 0 就會看到 296..1576（全部內容偏右）。
    cam.setScroll(-(cam.width - cam.width / cam.zoom) / 2, -(cam.height - cam.height / cam.zoom) / 2);
    // ★ 世界座標永遠剛好 1280×720（相機 zoom = OS、viewport = gameSize）。
    //   以前用 cam.width/(2*zoom) 計，但 cam.width 有時係 stale 的 CSS 值（1040），
    //   唔係 buffer 值（1872），結果整塊內容只放到畫面 55% 位置 —— 所有東西
    //   偏左上的根源。設計空間既然是常數，就直接用常數。
    const mx = DW / 2, my = DH / 2;
    container.setPosition(mx, my);
    // ★ 容器的「原點」唔一定係內容的視覺中心：LevelUp 由 y = -260 開始排到 +700，
    //   只設原點就等於整塊向上偏。用 local bounds 把視覺中心對齊畫面中心。
    const b = container.getBounds();
    if (b.width > 0 && b.height > 0) {
      container.x += mx - (b.x + b.width / 2);
      container.y += my - (b.y + b.height / 2);
    }
  };
  put();
  // ★ 內容通常係喺 center() 之後才逐個 add 入去，所以第一次 put() 量到嘅 bounds 係空嘅。
  //   延後再量幾次，才能把「視覺中心」對齊畫面中心（否則整個區塊會偏埋一邊）。
  //   多幾輪係因為有些場景在 create() 後仍然持續 add（標題畫面就是）。
  [0, 80, 240, 600, 1200].forEach(ms => scene.time.delayedCall(ms, put));
  // resize 事件只在用戶拖窗時觸發；開關 DevTools、轉向、手機地址欄收合都會改變
  // 可視高度卻不一定發 resize。ResizeObserver 籫住得到這些情況。
  if (typeof ResizeObserver !== 'undefined' && !scene.__ro) {
    scene.__ro = new ResizeObserver(put);
    scene.__ro.observe(document.documentElement);
    scene.events.once('shutdown', () => { scene.__ro.disconnect(); scene.__ro = null; });
  }
  scene.scale.on('resize', put);
  container.once('destroy', () => scene.scale.off('resize', put));
  return container;
}

// UI 縮放。★ 現在畫布是固定設計空間（高 720，寬跟視窗比例），Phaser 的 Scale.FIT
// 會把整個設計空間等比縮放到螢幕，所以正常情況 UI 用 1.0 就係最正確的比例。
// 只有設計寬度變窄（直立、窄視窗）時才按比例縮細，避免排版溢出；永遠不放大。
export function uiScale(scene, UI = 1280, UIH = 720) {
  const w = (scene.scale && DW) || UI;
  return Math.min(1, w / UI);
}
