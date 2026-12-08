// ══════════════════════════════════════════════════════════════
//  八段職業生涯（一局內可以發生）
//
//  每條線 8 段：基礎職業 → 7 次升職。每次升職：
//    1. 換稱號（HUD 會顯示）
//    2. 免費贈送該段獨有的專屬技能（max:1，見 careerSkills.js）
//    3. 永久體質加成 + 角色染色
//
//  ★ 想改「幾時升職」→ 改該段 req 的 level / time
//  ★ 想改「升級成甚麼」→ 改 next
//  ★ 想改「送甚麼技能」 → 改 gift（技能定義在 careerSkills.js）
//  ★ 想加第 9 段 → 這裡加一條 PROMOTE + CLASSES，再在 careerSkills.js 加技能
// ══════════════════════════════════════════════════════════════

import { JOBS } from './jobs.js';

const R = (level, time) => ({ level, time });

export const PROMOTE = {
  // ── 劍士線 ──
  swordsman:   { next: 'swordmaster',  req: R(6, 30) },
  swordmaster: { next: 'rangerblade',  req: R(9, 55) },
  rangerblade: { next: 'bladelord',    req: R(12, 80) },
  bladelord:   { next: 'swordking',    req: R(15, 105) },
  swordking:   { next: 'swordlord',    req: R(18, 130) },
  swordlord:   { next: 'swordsect',    req: R(21, 155) },
  swordsect:   { next: 'immortal',     req: R(24, 180) },

  // ── 戰士線 ──
  warrior:     { next: 'heavy',        req: R(6, 30) },
  heavy:       { next: 'breaker',      req: R(9, 55) },
  breaker:     { next: 'centurion',    req: R(12, 80) },
  centurion:   { next: 'berserker',    req: R(15, 105) },
  berserker:   { next: 'general',      req: R(18, 130) },
  general:     { next: 'warlord',      req: R(21, 155) },
  warlord:     { next: 'wargod',       req: R(24, 180) },

  // ── 弓箭手線 ──
  archer:      { next: 'deadeye',      req: R(6, 30) },
  deadeye:     { next: 'stalker',      req: R(9, 55) },
  stalker:     { next: 'hawkeye',      req: R(12, 80) },
  hawkeye:     { next: 'skyshot',      req: R(15, 105) },
  skyshot:     { next: 'arrowking',    req: R(18, 130) },
  arrowking:   { next: 'sunset',       req: R(21, 155) },
  sunset:      { next: 'sunscorch',    req: R(24, 180) },

  // ── 獵人線 ──
  hunter:      { next: 'trapper',      req: R(6, 30) },
  trapper:     { next: 'beasttalk',    req: R(9, 55) },
  beasttalk:   { next: 'wildlord',     req: R(12, 80) },
  wildlord:    { next: 'beastking',    req: R(15, 105) },
  beastking:   { next: 'dragontamer',  req: R(18, 130) },
  dragontamer: { next: 'forestlord',   req: R(21, 155) },
  forestlord:  { next: 'forestgod',    req: R(24, 180) },

  // ── 巫師線 ──
  wizard:       { next: 'sorcerer',     req: R(6, 30) },
  sorcerer:     { next: 'elementalist', req: R(9, 55) },
  elementalist: { next: 'archmage',     req: R(12, 80) },
  archmage:     { next: 'arcanelord',   req: R(15, 105) },
  arcanelord:   { next: 'starweaver',   req: R(18, 130) },
  starweaver:   { next: 'herald',       req: R(21, 155) },
  herald:       { next: 'timegod',      req: R(24, 180) },

  // ── 牧師線 ──
  healer:    { next: 'cleric',    req: R(6, 30) },

  // ── 刺客線 ──
  assassin:     { next: 'shadowblade',  req: R(6, 30) },
  shadowblade:  { next: 'venomancer',   req: R(9, 55) },
  venomancer:   { next: 'nightstalker', req: R(12, 80) },
  nightstalker: { next: 'bloodblade',   req: R(15, 105) },
  bloodblade:   { next: 'shadowlord',   req: R(18, 130) },
  shadowlord:   { next: 'faceless',     req: R(21, 155) },
  faceless:     { next: 'reaper',       req: R(24, 180) },
  cleric:    { next: 'exorcist',  req: R(9, 55) },
  exorcist:  { next: 'priest',    req: R(12, 80) },
  priest:    { next: 'saint',     req: R(15, 105) },
  saint:     { next: 'bishop',    req: R(18, 130) },
  bishop:    { next: 'archangel', req: R(21, 155) },
  archangel: { next: 'oracle',    req: R(24, 180) },
};

// gift = 該段的專屬技能（在 skills.js / careerSkills.js）；
// buff = 永久體質加成；tint = 角色染色（越後段越亮）。
export const CLASSES = {
  // 劍士線：藍 → 白金
  swordmaster:  { name: '劍術師',   en: 'Swordmaster',  gift: 'sigBlade',     buff: { atk: 0.15, hp: 0.12 }, tint: 0xa8c8ff },
  rangerblade:  { name: '遊俠劍客', en: 'Ranger Blade', gift: 'sigDash',      buff: { atk: 0.15, spd: 0.10 }, tint: 0xc0dcff },
  bladelord:    { name: '劍豪',     en: 'Blade Lord',   gift: 'sigStorm',     buff: { atk: 0.18, hp: 0.10 }, tint: 0xd8e8ff },
  swordking:    { name: '劍聖',     en: 'Sword King',   gift: 'sigSwordRain', buff: { atk: 0.20, hp: 0.10 }, tint: 0xfff2cc },
  swordlord:    { name: '御劍師',   en: 'Sword Lord',   gift: 'sigPierce',    buff: { atk: 0.22, spd: 0.10 }, tint: 0xffe6a8 },
  swordsect:    { name: '劍宗',     en: 'Sword Sect',   gift: 'sigDomain',    buff: { atk: 0.24, hp: 0.15 }, tint: 0xffd98a },
  immortal:     { name: '劍仙',     en: 'Immortal',     gift: 'sigImmortal',  buff: { atk: 0.30, hp: 0.20 }, tint: 0xfff8e0 },

  // 戰士線：橙 → 赤金
  heavy:     { name: '重甲兵',  en: 'Heavy',     gift: 'sigShield',   buff: { hp: 0.20, def: 0.08 }, tint: 0xffa87a },
  breaker:   { name: '破陣軍',  en: 'Breaker',   gift: 'sigQuake',    buff: { atk: 0.16, hp: 0.12 }, tint: 0xff9870 },
  centurion: { name: '百夫長',  en: 'Centurion', gift: 'sigWarcry',   buff: { atk: 0.18, hp: 0.12 }, tint: 0xff8862 },
  berserker: { name: '狂戰士',  en: 'Berserker', gift: 'sigRage',     buff: { atk: 0.22, hp: 0.18 }, tint: 0xff9a6a },
  general:   { name: '戰將',    en: 'General',   gift: 'sigCharge',   buff: { atk: 0.20, spd: 0.10 }, tint: 0xffb060 },
  warlord:   { name: '戰王',    en: 'Warlord',   gift: 'sigIronWall', buff: { hp: 0.25, def: 0.15 }, tint: 0xffc860 },
  wargod:    { name: '戰神',    en: 'War God',   gift: 'sigJudgment', buff: { atk: 0.30, hp: 0.25 }, tint: 0xffe070 },

  // 弓箭手線：綠 → 青白
  deadeye:  { name: '神射手',   en: 'Deadeye',  gift: 'sigArrow',  buff: { atk: 0.18, spd: 0.10 }, tint: 0xa8ffd0 },
  stalker:  { name: '遊獵者',   en: 'Stalker',  gift: 'sigVolley', buff: { atk: 0.15, spd: 0.12 }, tint: 0xb8ffd8 },
  hawkeye:  { name: '鷹眼',     en: 'Hawkeye',  gift: 'sigHawk',   buff: { atk: 0.20, spd: 0.10 }, tint: 0xc8ffe0 },
  skyshot:  { name: '破空射手', en: 'Skyshot',  gift: 'sigSky',    buff: { atk: 0.20, hp: 0.10 }, tint: 0xd8ffe8 },
  arrowking:{ name: '箭聖',     en: 'Arrow King', gift: 'sigTenK', buff: { atk: 0.22, spd: 0.10 }, tint: 0xe8fff0 },
  sunset:   { name: '落日手',   en: 'Sunset',   gift: 'sigSunset', buff: { atk: 0.25, spd: 0.10 }, tint: 0xfff0c0 },
  sunscorch:{ name: '射日者',   en: 'Sunscorch',gift: 'sigNine',   buff: { atk: 0.32, spd: 0.15 }, tint: 0xfffbe0 },

  // 獵人線：土金 → 森綠
  trapper:    { name: '捕獸師',   en: 'Trapper',     gift: 'sigTrap',      buff: { atk: 0.15, hp: 0.10 }, tint: 0xd8b850 },
  beasttalk:  { name: '獸語者',   en: 'Beast Talker',gift: 'sigBeast',     buff: { atk: 0.15, spd: 0.10 }, tint: 0xd0c060 },
  wildlord:   { name: '荒野領主', en: 'Wild Lord',   gift: 'sigThorn',     buff: { hp: 0.18, def: 0.10 }, tint: 0xc8c868 },
  beastking:  { name: '獸王',     en: 'Beast King',  gift: 'sigStampede',  buff: { atk: 0.20, hp: 0.15 }, tint: 0xffd24d },
  dragontamer:{ name: '馴龍者',   en: 'Dragon Tamer',gift: 'sigDragon',    buff: { atk: 0.22, hp: 0.15 }, tint: 0xa8e07a },
  forestlord: { name: '森羅之主', en: 'Forest Lord', gift: 'sigForest',    buff: { atk: 0.22, hp: 0.20 }, tint: 0x90e070 },
  forestgod:  { name: '森林之神', en: 'Forest God',  gift: 'sigRevive',    buff: { atk: 0.20, hp: 0.30 }, tint: 0xc0ffa0 },

  // 巫師線：紫 → 星光
  sorcerer:     { name: '咒術師',   en: 'Sorcerer',     gift: 'sigHex',      buff: { atk: 0.16, hp: 0.10 }, tint: 0xc0a0ff },
  elementalist: { name: '元素師',   en: 'Elementalist', gift: 'sigElement',  buff: { atk: 0.18, hp: 0.10 }, tint: 0xb898ff },
  archmage:     { name: '大法師',   en: 'Archmage',     gift: 'sigMeteor',   buff: { atk: 0.20, hp: 0.10 }, tint: 0xc9a8ff },
  arcanelord:   { name: '奧術領主', en: 'Arcane Lord',  gift: 'sigArcane',   buff: { atk: 0.22, hp: 0.12 }, tint: 0xd8b8ff },
  starweaver:   { name: '星辰術士', en: 'Starweaver',   gift: 'sigStar',     buff: { atk: 0.24, hp: 0.12 }, tint: 0xe8d0ff },
  herald:       { name: '天啟者',   en: 'Herald',       gift: 'sigDoom',     buff: { atk: 0.26, hp: 0.15 }, tint: 0xf8e8ff },
  timegod:      { name: '時空之主', en: 'Time God',     gift: 'sigTime',     buff: { atk: 0.30, hp: 0.18 }, tint: 0xffffff },

  // 牧師線：奶油 → 純金
  cleric:    { name: '聖職者', en: 'Cleric',    gift: 'sigCleric',   buff: { hp: 0.15, def: 0.08 }, tint: 0xffeeaa },

  // ── 刺客線 ──
  shadowblade:  { name: '影刃',     en: 'Shadowblade',  gift: 'sigShadow',     buff: { atk: 0.16, spd: 0.10 }, tint: 0xb8a0e8 },
  venomancer:   { name: '毒師',     en: 'Venomancer',   gift: 'sigVenom',      buff: { atk: 0.16, hp: 0.10 },  tint: 0xa890d8 },
  nightstalker: { name: '夜行者',   en: 'Nightstalker', gift: 'sigNight',      buff: { atk: 0.18, spd: 0.12 }, tint: 0xb0a0e0 },
  bloodblade:   { name: '血刃',     en: 'Bloodblade',   gift: 'sigBlood',      buff: { atk: 0.20, hp: 0.12 },  tint: 0xc08090 },
  shadowlord:   { name: '暗影領主', en: 'Shadow Lord',  gift: 'sigShadowlord', buff: { atk: 0.22, spd: 0.10 }, tint: 0x9b7fd4 },
  faceless:     { name: '無面者',   en: 'Faceless',     gift: 'sigFaceless',   buff: { atk: 0.24, hp: 0.15 },  tint: 0xa0a0c0 },
  reaper:       { name: '死神',     en: 'Reaper',       gift: 'sigReaper',     buff: { atk: 0.30, spd: 0.15 }, tint: 0xd0c0ff },
  exorcist:  { name: '驅魔師', en: 'Exorcist',  gift: 'sigExorcise', buff: { atk: 0.16, hp: 0.12 }, tint: 0xffe89a },
  priest:    { name: '祭司',   en: 'Priest',    gift: 'sigPriest',   buff: { hp: 0.18, def: 0.10 }, tint: 0xffe08a },
  saint:     { name: '聖者',   en: 'Saint',     gift: 'sigSanct',    buff: { hp: 0.25, def: 0.10 }, tint: 0xfff0b0 },
  bishop:    { name: '主教',   en: 'Bishop',    gift: 'sigBishop',   buff: { hp: 0.22, def: 0.12 }, tint: 0xfff4c8 },
  archangel: { name: '天使長', en: 'Archangel', gift: 'sigAngel',    buff: { atk: 0.22, hp: 0.20 }, tint: 0xfff8d8 },
  oracle:    { name: '神諭者', en: 'Oracle',    gift: 'sigOracle',   buff: { hp: 0.30, def: 0.15 }, tint: 0xfffff0 },
};

// 由基礎職業一路查上去，回傳目前最高階職業的 key
export function topClass(jobKey) {
  let cur = jobKey;
  const seen = new Set([cur]);
  while (PROMOTE[cur] && PROMOTE[cur].next && !seen.has(PROMOTE[cur].next)) {
    cur = PROMOTE[cur].next;
    seen.add(cur);
  }
  return cur;
}

// 第幾段（1 = 基礎職業，8 = 最高階）
export function stageOf(jobKey) {
  let cur = jobKey, n = 1;
  const seen = new Set([cur]);
  while (PROMOTE[cur] && PROMOTE[cur].next && !seen.has(PROMOTE[cur].next)) {
    cur = PROMOTE[cur].next;
    seen.add(cur);
    n++;
  }
  return n;
}

// 給 HUD / 結算顯示：劍士 → 劍術師 → … → 劍仙
export function classLabel(chain) {
  if (!chain || !chain.length) return '';
  return chain
    .map(k => (CLASSES[k] && CLASSES[k].name) || (JOBS[k] && JOBS[k].name) || k)
    .join(' → ');
}
