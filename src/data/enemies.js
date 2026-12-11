// 怪物表。normal 係普通怪，boss 係王。
// shape 決定程式繪製的外形，換成真圖時只要在 art.js 的 SPRITE_FILES 加檔名。
export const ENEMIES = {
  // ── 普通怪 ──
  blob:   { name: '布丁', shape: 'blob',   hp: 26,  atk: 6,  speed: 54, xp: 1, r: 16, color: 0xb46fd8 },
  bat:    { name: '蝙蝠', shape: 'bat',    hp: 18,  atk: 5,  speed: 104, xp: 1, r: 13, color: 0xd8a24a, ai: 'charge' },
  sprout: { name: '芽怪', shape: 'blob',   hp: 42,  atk: 9,  speed: 48, xp: 2, r: 19, color: 0xd8703c },
  beetle: { name: '甲蟲', shape: 'beetle', hp: 70,  atk: 12, speed: 62, xp: 3, r: 20, color: 0xc07a3a, ai: 'tank' },
  wisp:   { name: '鬼火', shape: 'wisp',   hp: 30,  atk: 8,  speed: 122, xp: 2, r: 14, color: 0x7fd0e8, ai: 'orbit' },
  crab:   { name: '螃蟹', shape: 'crab',   hp: 95,  atk: 15, speed: 58, xp: 4, r: 21, color: 0xe07a6a, ai: 'tank' },
  ghost:  { name: '幽靈', shape: 'ghost',  hp: 60,  atk: 14, speed: 92, xp: 3, r: 17, color: 0xcfd8ee, ai: 'charge' },
  slime:  { name: '大史萊姆', shape: 'blob', hp: 150, atk: 18, speed: 44, xp: 6, r: 25, color: 0x5ab8c8, ai: 'tank', noElite: true },

  // ── 年級帶專用（只在初小／高小／全級三張圖出現）──
  // 玩具獸：又細又快，成群出現。初小專用，考驗「有冇四處望」──
  toy:  { name: '玩具獸', shape: 'blob',  hp: 30,  atk: 7,  speed: 90, xp: 2, r: 14, color: 0xf0a860, ai: 'swarm' },
  // 黃昏弓手：保持距離射箭。高小專用，逼你上前追。
  dusk: { name: '黃昏弓手', shape: 'ranged', hp: 85,  atk: 16, speed: 70, xp: 5, r: 18, color: 0xd8c07a, ai: 'ranged' },
  // 澤鬼：極慢極硬，會繞圈。全級專用。
  bog:  { name: '澤鬼', shape: 'ghost',  hp: 140, atk: 19, speed: 42, xp: 5, r: 21, color: 0x7a9a6a, ai: 'tank' },

  // ── 第二批：每隻都要用不同的「應對方式」才算新種類 ──
  // 殭屍：極慢、極硬。不用閃，只考驗你打得夠不夠快。
  zombie:     { name: '殭屍', shape: 'zombie', hp: 110, atk: 15, speed: 38, xp: 4, r: 20, color: 0x8aa86a, ai: 'tank' },
  // 幼龍：保持距離吐火球。逼你主動追上去，不能站在原地打。
  dragonling: { name: '幼龍', shape: 'dragon', hp: 130, atk: 20, speed: 64, xp: 7, r: 22, color: 0xd0563a, ai: 'ranged' },
  // 海盜：成群、忽快忽慢，用数量壓死你。
  pirate:     { name: '海盜', shape: 'pirate', hp: 70,  atk: 13, speed: 88, xp: 4, r: 17, color: 0xc9a45c, ai: 'swarm' },
  // 巨魔：血厚攻高、不會做精英，但本身就是一個小屏障。
  brute:      { name: '巨魔', shape: 'brute',  hp: 300, atk: 26, speed: 46, xp: 10, r: 27, color: 0x9a6ac8, ai: 'tank', noElite: true },

  // ── 第三批：每隻用不同剪影（遠看輪廓就能分辨）──
  // 紙妖：漂浮的紙張。又薄又輕，會繞著你轉。
  paper:  { name: '紙妖', shape: 'paper', hp: 34, atk: 8, speed: 76, xp: 2, r: 15, color: 0xe8e0c8, ai: 'orbit' },
  // 墨魘：圓頂滴落，慢而厚。走過的地方會讓人看不清。
  ink:    { name: '墨魘', shape: 'ink', hp: 80, atk: 14, speed: 50, xp: 4, r: 20, color: 0x3a3550, ai: 'tank' },
  // 書蟲：三節身體，成群出現。
  worm:   { name: '書蟲', shape: 'worm', hp: 46, atk: 10, speed: 68, xp: 3, r: 16, color: 0xc8b48c, ai: 'swarm' },
  // 三角刺瘀：身上的尖刺擋子彈，逼你繞到背後。
  spike:  { name: '三角刺瘀', shape: 'spike', hp: 90, atk: 16, speed: 54, xp: 5, r: 19, color: 0x6a8ac8, ai: 'tank' },
  // 圓規蜘蛛：長腳、極快，一過就是一陣風。
  spider: { name: '圓規蜘蛛', shape: 'spider', hp: 55, atk: 12, speed: 108, xp: 4, r: 15, color: 0x9a9aa8, ai: 'charge' },
  // 電弧球：浮空，四周帶電。貼上去會痛。
  tesla:  { name: '電弧球', shape: 'tesla', hp: 70, atk: 18, speed: 70, xp: 5, r: 17, color: 0x4a8ae8, ai: 'orbit' },

  // ── 第四批：形狀本體不同（不是換色）──
  // 羽毛幽靈：又高又窄一片羽毛，飄著來。
  feather:    { name: '羽毛幽靈', shape: 'feather',    hp: 40,  atk: 11, speed: 84, xp: 3, r: 15, color: 0xd8d0e8, ai: 'orbit' },
  // 墨水瓶怪：方形瓶身 + 軟木塞，慢而厚。
  bottle:     { name: '墨水瓶怪', shape: 'bottle',     hp: 75,  atk: 13, speed: 58, xp: 4, r: 18, color: 0x4a5a8a, ai: 'tank' },
  // 爆炸菌：寬傘身、发光斑點，一碰就炸。
  fungus:     { name: '爆炸菌', shape: 'fungus',     hp: 60,  atk: 17, speed: 62, xp: 4, r: 17, color: 0xd86a4a, ai: 'charge' },
  // 陶罐怪：圓罐帶裂紋，裂縫透光。
  pot:        { name: '陶罐怪', shape: 'pot',        hp: 110, atk: 15, speed: 40, xp: 5, r: 20, color: 0x9a7a5a, ai: 'tank' },
  // 兵馬俑：人形帶盔持矛，血厚攻高。
  terracotta: { name: '兵馬俑', shape: 'terracotta', hp: 140, atk: 22, speed: 52, xp: 7, r: 21, color: 0x8a7a6a, ai: 'tank' },
  // 風箏妖：菱形本體拖著尾巴，快速環繞。
  kite:       { name: '風箏妖', shape: 'kite',       hp: 50,  atk: 14, speed: 96, xp: 4, r: 16, color: 0xc85a8a, ai: 'orbit' },

  // ── 王 ──
  king: {
    name: '王 · 綠菌王', boss: true, shape: 'crown', hp: 1400, atk: 26, speed: 54, xp: 60, r: 42, color: 0x49b06a,
  },
  queen: {
    name: '王 · 霜后', boss: true, shape: 'crown', hp: 3200, atk: 34, speed: 66, xp: 120, r: 48, color: 0x6fc8e8,
  },
  demon: {
    name: '王 · 熔核', boss: true, shape: 'crown', hp: 6000, atk: 44, speed: 72, xp: 240, r: 54, color: 0xe8683a,
  },
  ghostking: {
    name: '王 · 鎧甲幽靈', boss: true, shape: 'crown', hp: 2000, atk: 30, speed: 60, xp: 80, r: 44, color: 0x8a7fd0,
  },
  mummy: {
    name: '王 · 木乃伊', boss: true, shape: 'crown', hp: 2600, atk: 28, speed: 48, xp: 90, r: 45, color: 0xd8c48a,
  },
  beholder: {
    name: '王 · 眼魔', boss: true, shape: 'crown', hp: 3400, atk: 36, speed: 44, xp: 130, r: 46, color: 0xb04ad0,
  },
  toyking: {
    name: '王 · 玩具王', boss: true, shape: 'crown', hp: 1800, atk: 24, speed: 70, xp: 70, r: 42, color: 0xe89a52,
  },
  gargoyle: {
    name: '王 · 石像鬼', boss: true, shape: 'crown', hp: 3000, atk: 32, speed: 52, xp: 110, r: 46, color: 0x8a8a96,
  },
  chaos: {
    name: '王 · 混泥之影', boss: true, shape: 'crown', hp: 7000, atk: 48, speed: 64, xp: 280, r: 56, color: 0xff5ac8,
  },
};
