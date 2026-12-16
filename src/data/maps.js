// ══════════════════════════════════════════════════════════════
//  六張主題地圖。每張有自己的地面材質、色調、雜物、以及獨立怪物池。
//
//  id     — 內部代號，同時係題庫 key（見 src/systems/bank.js）
//  tag    — 選單上顯示的短標籤
//  name   — 地圖名
//  mobs   — 本圖專屬怪物：[開場弱怪, 開場弱怪, 中期, 後期]
//           四張都唔同 → 每張地圖玩落去感覺完全唔一樣
//  theme  — 地面材質（mat）同顏色。mat 可選：grass / stone / crystal / lava / sand
//  foeTint/propTint — 怪物同雜物的染色
//  accent — 標題、卡片邊框的顏色
// ══════════════════════════════════════════════════════════════

export const MAPS = [
  {
    id: 'forest',
    tag: '森林',
    name: '幽暗森林',
    blurb: '月光穿不過樹冠，根鬚在動',
    inscription: '根鬚無風而動，蓋記汝曾過。',
    icon: '🌲',
    accent: 0x8fe0a8,
    foeTint: 0xe6fbe8,
    propTint: 0x8fb890,
    mobs: ['worm', 'sprout', 'beetle', 'fungus'],
    boss: 'king',
    theme: { bg: 0x131a17, ground: 0x2e4230, groundAlt: 0x26382a, mat: 'grass' },
  },
  {
    id: 'castle',
    tag: '城堡',
    name: '鬧鬼城堡',
    blurb: '燭火自己會熄，走廊比外面長',
    inscription: '燭火三熄，其三則廊盡有人。',
    icon: '🏰',
    accent: 0xc0a8ff,
    foeTint: 0xf0e8ff,
    propTint: 0xa89ac8,
    mobs: ['paper', 'ink', 'ghost', 'pot'],
    boss: 'ghostking',
    theme: { bg: 0x1a1720, ground: 0x3c3648, groundAlt: 0x332e3e, mat: 'stone' },
  },
  {
    id: 'lava',
    tag: '熔岩',
    name: '熔岩地窟',
    blurb: '腳下是岩漿，頭上是黑石',
    inscription: '彼一呼吸，汝少一寸。勿止。',
    icon: '🌋',
    accent: 0xffa04d,
    foeTint: 0xfff0e4,
    propTint: 0xd8a882,
    mobs: ['spike', 'terracotta', 'brute', 'dragonling'],
    boss: 'demon',
    theme: { bg: 0x1f1613, ground: 0x4a3832, groundAlt: 0x3f2f2a, mat: 'lava' },
  },
  {
    id: 'ice',
    tag: '冰原',
    name: '冰封荒原',
    blurb: '風割面，雪下面是舊戰場',
    inscription: '雪下乃昔之戰場，無人收骸。',
    icon: '❄️',
    accent: 0x8fd8ff,
    foeTint: 0xeaf7ff,
    propTint: 0xa8c8e0,
    mobs: ['feather', 'kite', 'crab', 'slime'],
    boss: 'queen',
    theme: { bg: 0x172024, ground: 0x3c5058, groundAlt: 0x34464e, mat: 'crystal' },
  },
  {
    id: 'desert',
    tag: '荒漠',
    name: '荒漠遺跡',
    blurb: '沙下有城市，斷柱仍在指路',
    inscription: '斷柱所指，沙下有城，其記路勝於汝。',
    icon: '🏛️',
    accent: 0xffd98a,
    foeTint: 0xfdf4dd,
    propTint: 0xd8c89a,
    mobs: ['pirate', 'zombie', 'bottle', 'tesla'],
    boss: 'mummy',
    theme: { bg: 0x241f18, ground: 0x6e6045, groundAlt: 0x62563d, mat: 'sand' },
  },
  {
    id: 'abyss',
    tag: '深淵',
    name: '水晶深淵',
    blurb: '冇光源，水晶自己會亮',
    inscription: '無光。水晶自明，以其欲為人所見。',
    icon: '💎',
    accent: 0x7fe3ff,
    foeTint: 0xeaf7ff,
    propTint: 0x9dd2e8,
    mobs: ['blob', 'bat', 'spider', 'wisp'],
    boss: 'beholder',
    theme: { bg: 0x121a22, ground: 0x334a58, groundAlt: 0x2c404c, mat: 'crystal' },
  },

  // ── 三個年級帶：不屬於任何一科，只代表學習階段 ──
  {
    id: 'lower',
    tag: '初小',
    name: '啟蒙谷',
    blurb: '一至三年級的路，行慢一點都到',
    inscription: '苗已萌矣，緩行亦至。',
    icon: '🌱',
    accent: 0xa8e08f,
    foeTint: 0xf2ffe8,
    propTint: 0xc8e8a8,
    mobs: ['toy', 'slime', 'pot', 'sprout'],
    boss: 'toyking',
    theme: { bg: 0x1c2a1c, ground: 0x4a6b3c, groundAlt: 0x3e5c32, mat: 'grass' },
  },
  {
    id: 'upper',
    tag: '高小',
    name: '試煉峰',
    blurb: '四至六年級的坡，一口氣爬上去',
    inscription: '一氣攀之，顧則不得行。',
    icon: '⛰️',
    accent: 0xb0a0ff,
    foeTint: 0xf0ecff,
    propTint: 0xa8a0d8,
    mobs: ['dusk', 'feather', 'ghost', 'spike'],
    boss: 'gargoyle',
    theme: { bg: 0x1a1630, ground: 0x4a4470, groundAlt: 0x3e3860, mat: 'crystal' },
  },
  {
    id: 'whole',
    tag: '全級',
    name: '輪迴塔',
    blurb: '一至六年級全部混在一起',
    inscription: '塔頂之門未鎖，彼欲觀汝願否自至。',
    icon: '🜛',
    accent: 0xffd68f,
    foeTint: 0xfff4e0,
    propTint: 0xd8c0a0,
    mobs: ['bog', 'beetle', 'wisp', 'terracotta'],
    boss: 'chaos',
    theme: { bg: 0x241c14, ground: 0x63503a, groundAlt: 0x544430, mat: 'sand' },
  },
];

export const MAP_BY_ID = Object.fromEntries(MAPS.map(m => [m.id, m]));

export function getMap(id) { return MAP_BY_ID[id] || MAPS[2]; }
