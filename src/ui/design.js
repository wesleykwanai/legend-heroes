// 設計雛度（版面單位）：所有場景座標都係按呢個尺寸寫死。
// canvas buffer = 設計尺寸 × OS，相機 zoom = OS，所以畫面永遠剛好 1280×720 個設計單位，
// 但 buffer 像素數 = 螢幕物理像素（4K 屏字都清）。
export const DW = 1280;
export const DH = 720;

// 過取樣倍率 = DPR × 最適合縮放比（main.js 的 applyFit 計）。1 設計單位 → OS 個 buffer 像素。
export let OS = 1;
export const setOS = (v) => { OS = v; };
