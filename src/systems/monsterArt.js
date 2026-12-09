// monsterArt.js — 怪物外觀層（新素材：Monster Anim Pack by Cole Foster, CC0）
// 介面：preloadFoe(scene) / attachFoe(scene, spr, id) / foeHurt(spr) / foeDie(spr)
// sheet 佈局：448x1280 = 7 欄 x 20 行，每格 64x64
//   行 = 方向(0=down,1=left,2=right,3=up) * 5 + 動作(0=attack,1=death,2=fly,3=hurt,4=idle)
//   幀數：attack 6 / death 7 / fly 6 / hurt 3 / idle 4
// 舊的程序繪製怪物一律保留（本模組只覆蓋貼圖，素材缺失時 attachFoe 回 false，上層維持原樣）

const PACK = 'assets/monsters';

// 24 種舊怪 → 24 個新變體（一一對應，種類不變）
export const FOE_MAP = {
  blob: 'slime_grape',
  bat: 'bat_cave',
  sprout: 'mushroom_moss',
  beetle: 'stag_beetle_emerald',
  wisp: 'ghost_ember',
  crab: 'rhino_beetle_rose',
  ghost: 'ghost_shade',
  slime: 'slime_honey',
  zombie: 'ghost_bog',
  dragonling: 'bat_jade',
  pirate: 'goblin_archer_desert',
  brute: 'rhino_beetle_mahogany',
  paper: 'mushroom_chanterelle',
  ink: 'slime_acid',
  worm: 'stag_beetle_amethyst',
  spike: 'rhino_beetle_scarab',
  spider: 'stag_beetle_verdigris',
  tesla: 'slime_ember',
  feather: 'bat_night',
  bottle: 'mushroom_inkcap',
  fungus: 'ladybird_ruby',
  pot: 'ladybird_mint',
  terracotta: 'goblin_archer_forest',
  kite: 'ladybird_sun',
  // 年級帶專用
  toy: 'ladybird_sun',
  dusk: 'goblin_archer_dusk',
  bog: 'ghost_bog',
};

const ROW = { attack: 0, death: 1, fly: 2, hurt: 3, idle: 4 };
const COUNT = { attack: 6, death: 7, fly: 6, hurt: 3, idle: 4 };
const DIR = { down: 0, left: 1, right: 2, up: 3 };
const COLS = 7;
const FRAME = 64;
const SCALE = 1;   // 64px 原大小，跟原本程序繪製怪物尺寸相若

const texKey = (variant) => `mf_${variant}`;
const animKey = (id, act) => `fa_${id}_${act}`;

export function preloadFoe(scene) {
  if (!scene || !scene.load) return;
  for (const variant of new Set(Object.values(FOE_MAP))) {
    const inline = (window.__FOE_DATA || {})[texKey(variant)];
    if (scene.textures.exists(texKey(variant))) continue;   // 重複鍵會令 Loader 卡死
    scene.load.spritesheet(texKey(variant), inline || `${PACK}/${variant}.png`, {
      frameWidth: FRAME,
      frameHeight: FRAME,
    });
  }
}

function buildAnims(scene, id) {
  const variant = FOE_MAP[id];
  const tex = texKey(variant);
  if (!scene.textures.exists(tex)) return false;
  const dirRow = DIR.down;
  for (const act of Object.keys(ROW)) {
    const key = animKey(id, act);
    if (scene.anims.exists(key)) continue;
    const start = (dirRow * 5 + ROW[act]) * COLS;
    const frames = [];
    for (let i = 0; i < COUNT[act]; i++) frames.push({ key: tex, frame: start + i });
    scene.anims.create({
      key,
      frames,
      frameRate: act === 'death' ? 10 : act === 'attack' ? 14 : 9,
      repeat: act === 'death' || act === 'hurt' || act === 'attack' ? 0 : -1,
    });
  }
  return true;
}

/** 把敵人 sprite 換成新素材；回 false 表示此 id 沒有對應素材 */
export function attachFoe(scene, spr, id) {
  if (!spr || !FOE_MAP[id]) return false;
  if (!buildAnims(scene, id)) return false;
  spr.setTexture(texKey(FOE_MAP[id]), 0);
  spr.setScale(SCALE);
  spr.play(animKey(id, 'fly'), true);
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
