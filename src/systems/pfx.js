// pixelfx.io 像素特效（MIT）—— 由 tools/pfx_pack.py 打包成 pack.png + pack.json
// 用法：BootScene preload 叫 preloadPfx(this)，create 叫 buildPfx(this)；
//       遊戲中 pfx(scene, 'hit', x, y) 就播一次，播完自動銷毀。
// ★ 全部通用特效一律唔套落 All Might（jobKey === 'gm_might'）——佢係用戶專屬角色。
// scale 一律對照遊戲原有尺寸定：主角/小怪 48×56、大怪 72×84、王 96×112、
// 木箱 40×32、黑洞 96×96、fx_ring 128（直徑 116）。
// 備註：下面 scale 係用「可見內容 bbox」而不是整格尺寸計（tools/pfx_pack.py 已底部置中）。
export const PFX = {
  hit:      { dir: 'impacts_hit-spark',   scale: 0.5,  ox: 0.5, oy: 0.5 },   // 可見 98px → 49px ≈ 小怪
  death:    { dir: 'spawn_shatter-death', scale: 0.55, ox: 0.5, oy: 0.6 },   // 可見 128px → 70px
  chest:    { dir: 'pickups_chest-open',  scale: 0.8,  ox: 0.5, oy: 0.9 },   // 可見 79px → 63px（木箱 40）
  levelup:  { dir: 'ui_level-up',         scale: 0.53, ox: 0.5, oy: 0.85 },  // 可見 154px → 82px ≈ 主角×1.7
  frost:    { dir: 'ice_frost-nova',      scale: 1.5,  ox: 0.5, oy: 0.5 },   // 實際由半徑計：半徑×2 / 125
  portal:   { dir: 'arcane_portal',       scale: 1.0,  ox: 0.5, oy: 0.92 },  // 可見 117px ≈ 王 96 寬
  hole:     { dir: 'shadow_void-orb',     scale: 0.7,  ox: 0.5, oy: 0.5 },   // 可見 126×137 → ×0.7 = 88×96 ≈ 舊黑洞 96
  rift:     { dir: 'arcane_arcane-orb',   scale: 1.0,  ox: 0.5, oy: 0.5 },   // 裂縫：漂浮紫球漩渦（pixelfx Arcane orb，136×112）
};
const DIR = 'assets/fx/';
const MAX_LIVE = 24;   // 同屏太多会拖慢弱機（iPad）
// 單檔版（learn_survivor.html）會把 pack.png / pack.json 內嵌成 data URL；
// file:// 下 XHR 讀唔到 assets 檔案，所以要有這條路。
const EMB = (typeof window !== 'undefined' && window.__PFX_DATA) || null;

export function preloadPfx(scene) {
  for (const [k, v] of Object.entries(PFX)) {
    const imgKey = 'pfx_' + k;
    if (EMB && EMB[v.dir]) {
      scene.load.image(imgKey, EMB[v.dir]['pack.png']);
      scene.cache.json.add(imgKey + '_j', JSON.parse(EMB[v.dir]['pack.json']));
    } else {
      scene.load.image(imgKey, DIR + v.dir + '/pack.png');
      scene.load.json(imgKey + '_j', DIR + v.dir + '/pack.json');
    }
  }
}

export function buildPfx(scene) {
  for (const k of Object.keys(PFX)) {
    const key = 'pfx_' + k;
    const j = scene.cache.json.get(key + '_j');
    if (!j || !scene.textures.exists(key)) continue;
    const tex = scene.textures.get(key);
    const frames = j.frames.map((r, i) => {
      tex.add('f' + i, 0, r[0], r[1], r[2], r[3]);
      return { key, frame: 'f' + i, duration: Math.round(1000 / (j.fps || 30)) };
    });
    if (!scene.anims.exists(key)) scene.anims.create({ key, frames, repeat: 0 });
  }
}

// 播一次。opt: { scale, depth, tint, alpha, originY }
export function pfx(scene, key, x, y, opt = {}) {
  const def = PFX[key];
  const tk = 'pfx_' + key;
  if (!def || !scene.anims.exists(tk)) return null;
  if ((scene.__pfxLive || 0) >= MAX_LIVE) return null;
  const s = scene.add.sprite(x, y, tk)
    .setScale(opt.scale ?? def.scale)
    .setOrigin(def.ox, opt.originY ?? def.oy)
    .setDepth(opt.depth ?? y);
  if (opt.tint) s.setTint(opt.tint);
  if (opt.alpha != null) s.setAlpha(opt.alpha);
  scene.__pfxLive = (scene.__pfxLive || 0) + 1;
  s.once('animationcomplete', () => { scene.__pfxLive--; s.destroy(); });
  s.play(tk);
  return s;
}
