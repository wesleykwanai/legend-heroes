// 版面自檢：地圖頁在各種解析度下會不會超出畫面、字體剩多少 px。
// 內容邊界（UI 單位，1280×720 設計空間）：x [-530, 630]、y [-356, 335]
const BX = [-530, 630], BY = [-356, 335];

const DEV = [
  ['iPhone 14 橫', 844, 390],
  ['iPhone SE 橫', 667, 375],
  ['Android 橫', 640, 360],
  ['iPad 10.9', 1180, 820],
  ['iPad 9 橫', 1080, 810],
  ['iPad 4:3', 1024, 768],
  ['iPad 直', 820, 1180],
  ['Laptop 1366', 1366, 768],
  ['Desktop 1920', 1920, 1080],
  ['2K 2560', 2560, 1440],
  ['4K 3840', 3840, 2160],
  ['21:9 3440', 3440, 1440],
];

let bad = 0;
console.log('裝置'.padEnd(16) + 'CSS 尺寸'.padEnd(14) + 'S'.padEnd(8) + '邊界餘裕'.padEnd(12) + '卡片名/說明');
for (const [name, w, h] of DEV) {
  const S = Math.min(w / 1280, h / 720);
  // 內容四邊離畫面邊緣還有多少 px（負數 = 出界）
  const mx = w / 2 - Math.max(Math.abs(BX[0]), BX[1]) * S;
  const my = h / 2 - Math.max(Math.abs(BY[0]), BY[1]) * S;
  const slack = Math.min(mx, my);
  if (slack < 0) bad++;
  console.log(
    name.padEnd(16) +
    `${w}×${h}`.padEnd(14) +
    S.toFixed(2).padEnd(8) +
    (slack >= 0 ? `${slack.toFixed(0)}px` : `出界 ${slack.toFixed(0)}px`).padEnd(12) +
    `${(34 * S).toFixed(0)}px / ${(18 * S).toFixed(0)}px`
  );
}
console.log(bad === 0 ? '\n全部解析度都在畫面內。' : `\n有 ${bad} 個解析度出界。`);
