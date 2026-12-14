// ══════════════════════════════════════════════════════════════
//  All Might 專屬：漫畫擬聲字「SMASH!!」。
//  規則（用戶指定）：
//   · 不是每次攻擊都出 —— 每次攻擊 40% 機會
//   · 兩款圖隨機
//   · 上一輪播完之後最少隔 3 秒才可以再播（loop）
//  素材：assets/fx/smash1.png / smash2.png（已去背、裁邊、縮到 520px 寬）
// ══════════════════════════════════════════════════════════════
import { sfx } from './sfx.js';

const KEYS = ['fx_smash1', 'fx_smash2', 'fx_smash3'];
const GAP = 3000;          // 上一輪「結束」之後的冷卻
const HOLD = 520;          // 停留時間
const FADE = 260;          // 淡出時間
const CHANCE = 0.4;        // 每次攻擊出現的機率

let nextAt = 0;            // 場景時間（ms），下一輪最早可以播的時間

/** 延後載入：只有 All Might 開局才抓這兩張圖，不拖慢其他角色 */
export function loadMightFx(scene) {
  const todo = KEYS.filter(k => !scene.textures.exists(k));
  if (!todo.length) return;
  todo.forEach(k => scene.load.image(k,
    (window.__FX_DATA && window.__FX_DATA[`${k.replace('fx_', '')}.png`])   // 單檔版：已內嵌 data URL
    || `assets/fx/${k.replace('fx_', '')}.png`));
  scene.load.start();
}

/**
 * 在 (x, y) 播一次擬聲字。y 是角色腳底，字會浮在頭上。
 * @returns {boolean} 有沒有真的播
 */
export function mightSmash(scene, x, y) {
  if (!scene || !scene.time) return false;
  if (scene.time.now < nextAt) return false;
  // ★ 台詞仲未講完（USoS 有 8 秒）→ 這一輪唔出字。字同聲永远一起出現，一句接一句。
  if (sfx.smashBusy()) return false;
  if (Math.random() > CHANCE) return false;

  const key = KEYS[(Math.random() * KEYS.length) | 0];
  if (!scene.textures.exists(key)) return false;

  const spr = scene.add.sprite(x, y - 96, key)
    .setDepth(900)
    .setAngle(Phaser.Math.Between(-7, 7))
    .setScale(0.34)
    .setAlpha(1);

  // ★ 一開場就鎖下一輪時間：播 520ms + 淡出 260ms + 再等 3 秒，防止連點疊畫面
  nextAt = scene.time.now + HOLD + FADE + GAP;

  // 聲音跟字同步：只有真的出字才出聲，所以最多每 3.78 秒一次（不會連環轟炸）
  try { sfx.smash(); } catch (_) { /* 音效不可弄髒主循環 */ }

  // 打出：彈一下放大（Back.Out 有回彈感），再加一點上飄
  scene.tweens.add({
    targets: spr,
    scale: 0.92,
    y: spr.y - 26,
    duration: 240,
    ease: 'Back.Out',
  });

  // 停留後淡出、放大消失
  scene.time.delayedCall(HOLD, () => {
    if (!spr.active) return;
    scene.tweens.add({
      targets: spr,
      alpha: 0,
      scale: 1.04,
      duration: FADE,
      ease: 'Quad.In',
      onComplete: () => { spr.destroy(); },
    });
  });

  return true;
}
