// 種子隨機數（mulberry32）。
//
// 為甚麼要它：survivor 類的「公平比較」需要一整局的所有隨機決定都相同。
// 老師可以叫全班用同一個種子開局，這樣兩個學生殺得多殺得少，
// 差別就只剩下「走位與選技能」，而不是「誰昨日運氣好」。
//
// ★ 只用在「會影響局面」的地方：出哪隻怪、在哪裡出、精英判定、升級三選一。
//   特效火花、美術抽樣仍然用 Math.random()，那些不影響公平性。

export function makeRng(seed) {
  let s = (Number(seed) || 1) >>> 0;
  return function rand() {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 今日挑戰用的種子：同一天全班相同，跨日自動換局。
export function todaySeed() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

// 種子寫成 6 位數字，方便老師抄在黑板上
export function seedText(seed) {
  return String(seed).padStart(6, '0').slice(-6);
}
