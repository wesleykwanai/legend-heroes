// heroArt.js — 主角外觀層（介面不變：preloadHero / attachHero / tickHero / heroAttack / heroHurt / heroDie）
// 素材：Fantasy RPG Characters (acubibeovip) — 免費商用、可修改、不可轉售素材本身
// 每個角色 5 條 strip：idle 4 幀、walk 6 幀、attack 6 幀、hurt 3 幀、death 5 幀；全部 64x64，腳底固定在第 59 行。

const PACK = 'assets/characters';

// 職業 → 素材角色。素材包只有 7 個角色，7 個職業刚好用盡，冇多余可以再加
const CHARS = {
  // 每個職業一個獨立素材，不再靠 tint 區分（重複皮膚會被看成同一個角色）
  swordsman: { char: 'holy_knight',       tint: null },
  warrior:   { char: 'berserker',         tint: null },
  archer:    { char: 'elven_archer',      tint: null },
  hunter:    { char: 'shuriken_assassin', tint: null },
  wizard:    { char: 'arcane_mage',       tint: null },
  healer:    { char: 'dark_lord',         tint: null },
  assassin:  { char: 'dagger_assassin',   tint: null },
  // ★ 隱藏角色（遊戲管理員專用）：Vital Bracelet 的 All Might。
  //   flipInv：這套原畫面向左邊，所以左右翻轉要反過來做。
  gm_might:  { char: 'gm_allmight', tint: null, flipInv: true },
};

const ANIMS = {
  idle: { src: 'idle',   rate: 6,  repeat: -1 },
  run:  { src: 'walk',   rate: 12, repeat: -1 },
  atk1: { src: 'attack', rate: 16, repeat: 0 },
  atk2: { src: 'attack', rate: 16, repeat: 0 },
  atk3: { src: 'attack', rate: 16, repeat: 0 },
  hit:  { src: 'hurt',   rate: 14, repeat: 0 },
  death:{ src: 'death',  rate: 8,  repeat: 0 },
};

export const FRAME = 64;
export const FOOT_ROW = 60;          // 腳底(59) 下一行，作為 originY
export const SCALE = 0.9;            // 64 * 0.9 ≈ 58px 高，跟原本角色大小相若

// 原生素材每套動作的幀數。實測 All Might 只有 3 幀攻擊（原生 6 幀），
// 同一個 frameRate 之下他的動作時間只有一半 → 看起來「跳」得快。
// 所以播放速度按「原生幀數 ÷ 實際幀數」補償，時長就一致。
const NATIVE_FRAMES = { idle: 4, run: 6, atk1: 6, atk2: 6, atk3: 6, hit: 3, death: 5 };

// 整體放慢倍率（只影響補幀的角色）。0.72 = 慢 28%
const RATE_MULT = { gm_might: 0.72 };

const texKey = (char, anim) => `fr_${char}_${anim}`;
const animKey = (job, state) => `hg_${job}_${state}`;

/** 選角頁用：某個職業的 idle 貼圖 key（素材未載入就回 null） */
export function heroIdleKey(job) {
  const c = CHARS[job];
  return c ? texKey(c.char, 'idle') : null;
}

/** 在 BootScene 的 preload 期間載入全部 strip */
export function preloadHero(scene) {
  if (!scene || !scene.load) return;
  for (const char of new Set(Object.values(CHARS).map(c => c.char))) {
    for (const a of new Set(Object.values(ANIMS).map(x => x.src))) {
      const inline = (window.__HERO_DATA || {})[texKey(char, a)];
      const key = texKey(char, a);
      // ★ 已經有這個貼圖就不要再排：重開遊戲時 Loader 會因為重複鍵而收唔到
      //   complete，整個場景永遠停在 LOADING，成個遊戲死掉。
      if (scene.textures.exists(key)) continue;
      // ★ 單檔版（file://）沒有服務器：內嵌資料沒有的圖一定 404，而請求一掛起
      //   Loader 就永遠不會 complete（畫面停在 Loading…、點什麼都沒反應）。
      //   所以 file:// 下只載入真的內嵌了的圖。
      if (!inline && location.protocol === 'file:') continue;
      scene.load.spritesheet(key, inline || `${PACK}/${char}/side_view/strips/${char}_${a}.png`, {
        frameWidth: FRAME,
        frameHeight: FRAME,
      });
    }
  }
}

/** 建立動畫並把玩家 sprite 換成真像素角色；素材缺失時回 false（上層會退回程式繪製） */
export function attachHero(scene, player, job) {
  const spec = CHARS[job] || CHARS.swordsman;
  const char = spec.char;
  if (!scene.textures.exists(texKey(char, 'idle'))) return false;

  for (const [state, cfg] of Object.entries(ANIMS)) {
    const key = animKey(job, state);
    const src = texKey(char, cfg.src);
    if (!scene.anims.exists(key) && scene.textures.exists(src)) {
      const total = scene.textures.get(src).frameTotal - 1;      // frameTotal 含 __BASE
      const native = NATIVE_FRAMES[state] || total;
      let frames, rate;
      // ★ All Might 攻擊素材只有 3 帧：0=出拳 1=收手蓄力 2=跳起踢腿。
      //   跳踢與連拳不協調，所以第 3 帧不用；重排成「蓄力×3 → 出拳×3」。
      const ATK3 = [1, 1, 1, 0, 0, 0];
      if (cfg.src === 'attack' && total === 3) {
        frames = ATK3.map(f => ({ key: src, frame: f }));
        rate = cfg.rate;
      } else if (total < native) {
        // ★ 幀數不足（All Might 攻擊只有 3 幀）：重複幀補到原生幀數，
        //   每格停留時間一致，唔會「跳」得快。
        frames = [];
        for (let i = 0; i < native; i++) {
          frames.push({ key: src, frame: Math.min(total - 1, Math.floor(i * total / native)) });
        }
        rate = cfg.rate;
      } else {
        frames = scene.anims.generateFrameNumbers(src, { start: 0, end: total - 1 });
        rate = cfg.rate * total / Math.max(1, native);   // 幀多 → 按比例加快，總時長同原生一致
      }
      rate *= (RATE_MULT[job] || 1);
      scene.anims.create({
        key,
        frames,
        frameRate: rate,
        repeat: cfg.repeat,
      });
    }
  }

  player.setTexture(texKey(char, 'idle'), 0);
  player.setOrigin(0.5, FOOT_ROW / FRAME);
  player.setScale(SCALE);
  if (spec.tint) player.setTint(spec.tint);
  player.setData('heroAnimBase', `hg_${job}`);
  player.setData('heroJob', job);   // ★ setWalk / 翻轉邏輯靠這個旗標認出「真像素角色」
  player.setData('heroFlipInv', !!spec.flipInv);
  player.play(animKey(job, 'idle'));

  // 供除錯／截圖檢查
  window.__HERO_ART = { job, char, scale: SCALE, originY: FOOT_ROW / FRAME, ready: true };
  return true;
}

/** 每幀：依移動方向切 idle / run，並左右翻轉 */
export function tickHero(sprite, vx, vy) {
  if (!sprite || !sprite.anims) return;
  const moving = (vx * vx + vy * vy) > 40;   // 速度平方，避免每幀開方
  if (sprite.getData('heroBusy')) {                               // 一次性動作播放中：不搶回 idle/run
    if (sprite.anims.isPlaying) return;
    sprite.setData('heroBusy', false);                            // 保險：事件沒觸發也不會卡死
  }
  const want = moving ? 'run' : 'idle';
  const cur = sprite.anims.currentAnim;
  if (!cur || !cur.key.endsWith(want)) {
    const key = `${sprite.getData('heroAnimBase')}_${want}`;
    if (sprite.scene.anims.exists(key)) sprite.play(key, true);
  }
  // 素材預設面向右 → 向左行就翻轉；flipInv（原畫面左）則反過來
  if (Math.abs(vx) > 4) sprite.setFlipX(sprite.getData('heroFlipInv') ? vx > 0 : vx < 0);
}

/** 一次性動作：攻擊／受傷／死亡 */
function playOnce(sprite, state) {
  if (!sprite || !sprite.anims) return;
  const key = `${sprite.getData('heroAnimBase')}_${state}`;
  if (sprite.scene.anims.exists(key)) {
    if (sprite.getData('heroBusy') && state !== 'death') return;  // 動畫未完不重播
    sprite.setData('heroBusy', true);
    sprite.off('animationcomplete');
    sprite.play(key, true);
    sprite.once('animationcomplete', () => {
      sprite.setData('heroBusy', false);
      const back = `${sprite.getData('heroAnimBase')}_idle`;
      if (sprite.scene.anims.exists(back) && sprite.active) sprite.play(back, true);
    });
  }
}

export function heroAttack(sprite) { playOnce(sprite, 'atk1'); }
export function heroHurt(sprite)   { playOnce(sprite, 'hit'); }
export function heroDie(sprite)    { playOnce(sprite, 'death'); }
