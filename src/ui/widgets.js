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
  const fit = () => r.setSize(scene.scale.width, scene.scale.height);
  fit();
  scene.scale.on('resize', fit);
  r.once('destroy', () => scene.scale.off('resize', fit));
  return r;
}

// 把容器固定在畫面中央，並跟隨 resize
// ★ 一定要用 clientWidth／clientHeight（CSS px）：本專案把 gameSize 設成「視窗 × DPR」、
//   再將每個相機 zoom × DPR，所以世界座標 = CSS px。用 scale.width（backing px）
//   會把容器推到畫面右下角之外，9 張地圖卡就會超出螢幕。
export function center(scene, container) {
  const put = () => {
    const cv = scene.game && scene.game.canvas;
    const w = (cv && cv.clientWidth) || scene.scale.width;
    const h = (cv && cv.clientHeight) || scene.scale.height;
    container.setPosition(w / 2, h / 2);
  };
  put();
  scene.scale.on('resize', put);
  container.once('destroy', () => scene.scale.off('resize', put));
  return container;
}

// UI 縮放。★ 一律用這條，唔可以寫死 scale.width / 1280。
// 原因：畫布是「視窗 × DPR」的物理像素。canvas.clientWidth 才是 CSS 像素。
// 唔用相機 zoom 來除：相機 zoom 是在 create() 之後才設的，那時候讀到的是 1，會算錯。
export function uiScale(scene, UI = 1280, UIH = 720) {
  const cv = scene.game && scene.game.canvas;
  const w = (cv && cv.clientWidth) || scene.scale.width;
  const h = (cv && cv.clientHeight) || scene.scale.height;
  return Math.min(w / UI, h / UIH);
}
