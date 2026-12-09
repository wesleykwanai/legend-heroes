// 設計雛度（版面單位）：所有場景座標都係按呢個尺寸寫死。
// canvas buffer = 設計尺寸 × OS，相機 zoom = OS，所以畫面永遠剛好 1280×720 個設計單位，
// 但 buffer 像素數 = 螢幕物理像素（4K 屏字都清）。
export const DW = 1280;
export const DH = 720;

// 過取樣倍率：canvas buffer = 1280×720 × OS，相機 zoom = OS。
// 世界單位永遠 1280×720（所有場景座標寫死）。
// ★ OS 現在故意不是整數：要令 canvas buffer 像素 ≡ 螢幕物理像素（1:1，不經瀏覽器再縮放）。
//   1:1 之後，字就是真的用足全額 DPR 畫出來，不會被瀏覽器 weighted-blend 成灰邊（
//   那才是「字看起來糊」的真正原因）。像素圖用 NEAREST 取樣，邊依然係 hard edge。
const fitW = Math.min(
  window.innerWidth || DW,
  ((window.innerHeight || DH) * DW) / DH,   // 16:9 區的實際寬度（不是螢幕寬）
);
export const OS = (() => {
  const q = new URLSearchParams(location.search).get('os');
  if (q) return Math.max(0.5, Math.min(3, +q || 1));
  const px = fitW * (window.devicePixelRatio || 1);  // 可用物理像素寬
  let k = px / DW;
  k = Math.min(k, 2.6);
  // 安全阀：buffer 超過 4.2 Mpx 就退回（弱機、4K 屏），寧可輕微縮放也不要掉幀。
  const maxPx = 4_200_000;
  if (DW * DH * k * k > maxPx) k = Math.sqrt(maxPx / (DW * DH));
  return Math.max(1, k);
})();
