// ══════════════════════════════════════════════════════════════
//  自適應畫質
//
//  為甚麼要有：學生用 iPad / 舊 Android，老師用桌面機，差很遠。
//  全部特效開到最大在桌面 60fps，在三年舊 iPad 可能 25fps —— 卡頓比醜更趕客。
//
//  策略：真實 frame time 監測，慢就自動降一級。**只降不升**（避免抖動）。
//  學生唔會見到任何選單跳出來，體驗上只有「順」。
//
//  三級分別影響：粒子數量 / 傷害數字 / 地面雜物 / 怪物上限
//  解像度（DPR）在開機時決定，運行中改不了（要重建 canvas）。
// ══════════════════════════════════════════════════════════════

const TIERS = [
  { particles: 1,    dmgNumbers: true,  propScale: 1,    enemyScale: 1 },
  { particles: 0.55, dmgNumbers: true,  propScale: 0.70, enemyScale: 0.85 },
  { particles: 0.22, dmgNumbers: false, propScale: 0.45, enemyScale: 0.65 },
];

export const TIER_NAME = ['高', '中', '低'];

// 全遊戲共用。fx.js / GameScene / spawner 直接讀。
export const Q = { tier: 0, auto: true, ...TIERS[0] };

const KEY = 'ls.quality';
let acc = 0, n = 0;

export function applyTier(t, auto = Q.auto) {
  Q.tier = Math.max(0, Math.min(TIERS.length - 1, t | 0));
  Object.assign(Q, TIERS[Q.tier]);
  Q.auto = !!auto;
  acc = 0; n = 0;
  try { localStorage.setItem(KEY, JSON.stringify({ tier: Q.tier, auto: Q.auto })); } catch (e) { /* 無痕模式 */ }
}

// 開機呼叫一次
export function startQuality() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* ignore */ }
  if (saved && typeof saved.tier === 'number') { applyTier(saved.tier, saved.auto !== false); return; }

  // 第一次開：按裝置能力選起點。寧願先低（可以手動升），不要一開始就卡。
  const nav = navigator;
  const weak = (nav.hardwareConcurrency || 4) <= 4
    || /iPad|iPhone|Android|Mobile/i.test(nav.userAgent);
  applyTier(weak ? 1 : 0, true);
}

// 每幀餵原始 delta（毫秒）。只會在 auto 模式下降級。
export function sampleFrame(ms) {
  if (!Q.auto || ms <= 0 || ms > 200) return;   // 忽略切分頁/暫停造成的巨大 delta
  acc += ms; n++;
  if (n < 90) return;                            // 約 1.5 秒才判斷一次
  const avg = acc / n;
  acc = 0; n = 0;
  if (avg > 26 && Q.tier < 2) applyTier(Q.tier + 1);        // < 38fps → 再降一級
  else if (avg > 19 && Q.tier === 0) applyTier(1);          // < 52fps → 先降到中
}

// 手動設定（暫停選單用）。設一次就關掉自動。
export function setQualityManual(tier) {
  applyTier(tier, false);
}
