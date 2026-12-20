// ══════════════════════════════════════════════════════════════
//  六個職業。
//  ★ 想加職業：複製一段、改 key、把 key 加去 JOB_ORDER 最尾。
//    hat / weapon 決定像素外觀（可選值見 systems/pixel.js 的 hat() / weapon()）
//      hat:    band 頭巾 | horn 角盔 | hood 兜帽 | cap 獵人帽 | cone 巫師帽 | halo 光環
//      weapon: sword 劍 | axe 斧 | bow 弓 | spear 矛 | staff 杖 | mace 錘
// ══════════════════════════════════════════════════════════════
export const JOB_ORDER = ['swordsman', 'warrior', 'archer', 'hunter', 'wizard', 'healer', 'assassin'];

export const JOBS = {
  swordsman: {
    hero: 'Aldric', cn: '奧德里克', name: '劍士', en: 'Swordsman',
    color: 0x5b8ff9, hat: 'band', weapon: 'sword',
    blurb: '攻守平衡，扇形斜劈清場',
    hp: 520, atk: 28, speed: 180, range: 84, cd: 620,
    start: 'slash', pool: ['whirl', 'slam', 'rage'],
  },
  warrior: {
    hero: 'Torvald', cn: '托瓦爾德', name: '戰士', en: 'Warrior',
    color: 0xe0653f, hat: 'horn', weapon: 'axe',
    blurb: '血最厚，重擊震退全場',
    hp: 700, atk: 31, speed: 174, range: 96, cd: 700,
    start: 'crush', pool: ['bash', 'warcry', 'ironhide'],
  },
  archer: {
    hero: 'Rhoswen', cn: '羅絲溫', name: '弓箭手', en: 'Archer',
    color: 0x4dd07a, hat: 'hood', weapon: 'bow',
    blurb: '遠距離連射，站遠打最安全',
    hp: 340, atk: 21, speed: 202, range: 320, cd: 430,
    start: 'arrow', pool: ['multishot', 'snipe', 'hail'],
  },
  hunter: {
    hero: 'Corvin', cn: '科爾文', name: '獵人', en: 'Hunter',
    color: 0xc9a227, hat: 'cap', weapon: 'spear',
    blurb: '投矛＋陷阱＋中毒，慢慢磨',
    hp: 400, atk: 24, speed: 190, range: 280, cd: 520,
    start: 'throw', pool: ['trap', 'venom', 'scatter'],
  },
  wizard: {
    hero: 'Maelis', cn: '梅利斯', name: '巫師', en: 'Wizard',
    color: 0xb388ff, hat: 'cone', weapon: 'staff',
    blurb: '範圍魔法，脆但清場最快',
    hp: 300, atk: 23, speed: 172, range: 300, cd: 660,
    start: 'bolt', pool: ['nova', 'frost', 'meteor'],
  },
  healer: {
    hero: 'Seraphine', cn: '瑟拉菲娜', name: '守誓者', en: 'Oathkeeper',
    color: 0xf0d88a, hat: 'halo', weapon: 'mace',
    blurb: '黑甲聖光，邊打邊自帶減傷',
    hp: 430, atk: 20, speed: 182, range: 250, cd: 600,
    regen: 0.7,                       // 天生回復值 → 會換算成常駐減傷
    start: 'smite', pool: ['sanctuary', 'bless', 'purge'],
  },
  // 第 7 個職業：用免費包最後一個未用的角色（dagger_assassin）
  assassin: {
    hero: 'Vesper', cn: '維斯珀', name: '刺客', en: 'Assassin',
    color: 0x9b7fd4, hat: 'hood', weapon: 'dagger',
    blurb: '出手最快，天生爆擊 12%、身位靈活',
    hp: 360, atk: 25, speed: 218, range: 86, cd: 330,
    crit: 0.12,                       // 天生爆擊率（用戶 m13419：刺客太弱，20 秒都撐唔到）
    start: 'backstab', pool: ['shadowstep', 'swift', 'armor'],
  },
  // ★ 隱藏職業（遊戲管理員用）：?gm=1 才在選角頁出現。
  //   不加入 JOB_ORDER，所以學生永远看不到。股價數字故意偏強。
  gm_might: {
    hero: 'All Might', cn: '歐爾麥特', name: '和平的象徵', en: 'Symbol of Peace',
    color: 0xf2c53d, hat: 'halo', weapon: 'smash',
    blurb: '遊戲管理員專用，不要告訴學生',
    hp: 4500, atk: 280, speed: 400, range: 250, cd: 80, regen: 50,
    start: 'slam', pool: ['whirl', 'titan', 'shieldwall'],
  },
};

// 所有職業共用的被動升級
export const SHARED_POOL = ['might', 'haste', 'vital', 'swift', 'magnet', 'regen', 'armor'];
