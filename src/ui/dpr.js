// 螢幕 DPR：所有模組共用（main.js 做 HiDPI buffer，GameScene.fitCamera 計縮放都要除返佢）
//
// 為甚麼要限：iPad 9（2160×1620）同 iPad 6（2048×1536）的 CSS 視窗大約 1080×810，
// 若照 DPR 2 全開，canvas buffer 就 3.5 Mpx —— 每幀 60 次，即 210 Mpx/s 的填充，
// 未計幾百個 sprite 的 overdraw。A10 + 2GB RAM 的舊 iPad 撐不住，會掉到 30–40fps。
//
// 所以用「總像素預算」而唔係固定倍率：
//   觸控裝置 ≤ 2.2 Mpx（≈ iPad 9 的 1.55 倍、iPad 6 的 1.45 倍）
//   桌面     ≤ 4.5 Mpx
// 這比「一律 DPR 1.5」更準，因為桌面大螢幕不會被無謂壓低，而 iPad 一定被壓到安全水平。
//
// 弱機可開網址加 ?dpr=1（或 1.5）強制指定；範圍 0.5–2。

const q = new URLSearchParams(location.search).get('dpr');

const TOUCH = matchMedia('(pointer: coarse)').matches
  || /iPad|iPhone|Android|Mobile/i.test(navigator.userAgent);

const MAX_PX = TOUCH ? 2_200_000 : 4_500_000;

function pick() {
  if (q) return Math.max(0.5, Math.min(2, Number(q) || 1));
  const raw = window.devicePixelRatio || 1;
  // 先用 CSS 視窗尺寸估像素量，再用預算反推可用的倍率
  const w = Math.max(320, window.innerWidth);
  const h = Math.max(320, window.innerHeight);
  const cap = Math.sqrt(MAX_PX / (w * h));
  return Math.max(0.5, Math.min(2, Math.min(raw, cap)));
}

export const DPR = pick();
