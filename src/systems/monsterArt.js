// monsterArt.js — 怪物外觀層（自家設計：Gemini 出圖 → tools/monster_sheet.py → assets/monsters/<id>.png）
// 介面：preloadFoe(scene) / attachFoe(scene, spr, id) / foeHurt(spr) / foeDie(spr)
// sheet 佈局：6 欄 × 5 行，每格 64×65（總圖 384×325）
//   行＝動作：0 idle(4)、1 walk(6)、2 attack(6)、3 hurt(3)、4 death(5)
// 素材缺失時 attachFoe 回 false，上層維持原本程序繪製

const PACK = 'assets/monsters';

// 27 隻怪：id 同檔名一樣
export const FOE_MAP = {
  blob: 'blob', bat: 'bat', sprout: 'sprout', beetle: 'beetle', wisp: 'wisp',
  crab: 'crab', ghost: 'ghost', slime: 'slime', toy: 'toy', dusk: 'dusk',
  bog: 'bog', zombie: 'zombie', dragonling: 'dragonling', pirate: 'pirate',
  brute: 'brute', paper: 'paper', ink: 'ink', worm: 'worm', spike: 'spike',
  spider: 'spider', tesla: 'tesla', feather: 'feather', bottle: 'bottle',
  fungus: 'fungus', pot: 'pot', terracotta: 'terracotta', kite: 'kite',
};

const FW = 64, FH = 65;
const ANIMS = { idle: [0, 3, 6, -1], walk: [6, 11, 10, -1], attack: [12, 17, 12, 0], hurt: [18, 20, 10, 0], death: [24, 28, 8, 0] };

const texKey = (variant) => `mf_${variant}`;
const animKey = (id, act) => `fa_${id}_${act}`;

export function preloadFoe(scene) {
  if (!scene || !scene.load) return;
  for (const variant of new Set(Object.values(FOE_MAP))) {
    const key = texKey(variant);
    if (scene.textures.exists(key)) continue;   // 重複鍵會令 Loader 卡死
    const inline = (window.__FOE_DATA || {})[key];
    if (!inline && location.protocol === 'file:') continue;
    scene.load.spritesheet(key, inline || `${PACK}/${variant}.png`, {
      frameWidth: FW,
      frameHeight: FH,
    });
  }
}

function buildAnims(scene, id) {
  const tex = texKey(FOE_MAP[id]);
  if (!scene.textures.exists(tex)) return false;
  for (const [act, [a, b, fps, repeat]] of Object.entries(ANIMS)) {
    const key = animKey(id, act);
    if (scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: scene.anims.generateFrameNumbers(tex, { start: a, end: b }),
      frameRate: fps,
      repeat,
    });
  }
  return true;
}

/** 把敵人 sprite 換成新素材；回 false 表示此 id 沒有對應素材 */
export function attachFoe(scene, spr, id) {
  if (!spr || !FOE_MAP[id]) return false;
  if (!buildAnims(scene, id)) return false;
  spr.setTexture(texKey(FOE_MAP[id]), 0);
  spr.setScale(1);
  spr.play(animKey(id, 'walk'), true);
  spr.setData('foeId', id);
  return true;
}

export function foeHurt(spr) {
  const id = spr.getData('foeId');
  if (id && spr.scene.anims.exists(animKey(id, 'hurt'))) spr.play(animKey(id, 'hurt'), true);
}

export function foeDie(spr) {
  const id = spr.getData('foeId');
  if (id && spr.scene.anims.exists(animKey(id, 'death'))) spr.play(animKey(id, 'death'), true);
}
