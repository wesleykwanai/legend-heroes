// ══════════════════════════════════════════════════════════════
//  八段職業生涯的專屬技能（升職時免費贈送）
//
//  每條職業線 8 段：基礎職業 + 7 次升職，每段一個獨有技能（max:1）。
//
//  ★ 想改某一段的技能：去 classes.js 改該段的 gift 指向這裡的 key。
//  ★ 想加第 9 段：這裡加一條 + classes.js 加 PROMOTE 一條，就完成。
//
//  可用參數（全部已在 GameScene.js / conjure.js 實作）：
//    s.atkPower()                       目前攻擊力
//    s.meleeArc({range, arc, knock, dmg})
//    s.blast({x, y, radius, tex, dmg, knock, slow, slowMs})
//    s.fireShot({angle, speed, dmg, tex, pierce, scale})
//    s.buffAttack(pct, ms) / s.buffStat('def'|'spd', pct, ms)
//    s.heal(fraction)  s.aimAngle()  s.nearestEnemyFrom(x, y, r)
//    auraAt(s, {...})  ▸ 持續傷害圈
//    summon(s, {...})  ▸ 自動射擊的召喚物
//
//  ⚠ 平衡：所有數值都按「一次升職 ≈ 15% 輸出提升」抓，七次升職後大約
//    是基礎的三倍。想整體調強／調弱，改最下面的 POWER 常數就夠。
// ══════════════════════════════════════════════════════════════
import { auraAt, summon } from '../systems/conjure.js';

const POWER = 1.0;        // ← 全域平衡旋鈕（1 = 現在；1.2 = 全部強 20%）

const RING = 'fx_ring';
const SLASH = 'fx_slash';
const A_arrow = 'shot_arrow', A_lance = 'shot_lance', A_spear = 'shot_spear';
const A_orb = 'shot_orb', A_holy = 'shot_holy';
const A_claw = 'shot_claw', A_leaf = 'shot_leaf', A_dragon = 'shot_dragon';
const A_star = 'shot_star', A_shadow = 'shot_shadow', A_hammer = 'shot_hammer';
const A_feather = 'shot_feather';

const A = (job, name, icon, cd, desc, cast) =>
  ({ job, name, icon, kind: 'active', max: 1, cd, tier: 3, desc: () => desc, cast });

const P = (job, name, icon, desc, add) =>
  ({ job, name, icon, kind: 'passive', max: 1, tier: 3, desc: () => desc, add });

const P_ = () => POWER;

// 全向射 n 支
const ring = (s, n, dmg, speed, tex, spread) => {
  for (let i = 0; i < n; i++) {
    s.fireShot({ angle: (i / n) * Math.PI * 2 + (spread || 0), dmg, speed, tex });
  }
};
// 扇向最近敵人射 n 支
const fan = (s, n, dmg, speed, tex, width) => {
  const base = s.aimAngle();
  for (let i = 0; i < n; i++) {
    s.fireShot({ angle: base + (i - (n - 1) / 2) * width, dmg, speed, tex });
  }
};
// 月牙斬：扇形 + 視覺
const cut = (s, range, arc, mult, knock) => {
  s.meleeArc({ range, arc, knock, dmg: s.atkPower() * mult });
  s.ringFx(s.player.x, s.player.y, range * 0.8, 0xffffff);
};

export const CAREER_SKILLS = {

  // ══════════ 刺客線 ══════════
  sigShadow: A('shadowblade', '暗影突襲', '↯', 900, '短距突進　兩段各 95%，可穿透',
    s => { for (let i = 0; i < 2; i++)
             s.fireShot({ angle: s.aimAngle(), dmg: s.atkPower() * 0.95 * P_(), speed: 820, tex: A_claw, pierce: 1 }); }),

  sigVenom: A('venomancer', '劇毒領域', '☠', 3200, '5 秒毒域，每 0.5 秒 45% 傷害',
    s => auraAt(s, { radius: 165, dmg: s.atkPower() * 0.45 * P_(), ms: 5000, tick: 500, tint: 0x9be07a, tex: RING })),

  sigNight: A('nightstalker', '夜襲', '☾', 1600, '單體背刺　320%，穿透 2 隻',
    s => s.fireShot({ angle: s.aimAngle(), dmg: s.atkPower() * 3.2 * P_(), speed: 980, tex: A_shadow, pierce: 2 })),

  sigBlood: A('bloodblade', '血刃亂舞', '✳', 1400, '八方向血刃　每道 110%',
    s => ring(s, 8, s.atkPower() * 1.1 * P_(), 620, A_claw)),

  sigShadowlord: A('shadowlord', '影分身', '❖', 5000, '召喚 2 道影分身（8 秒）',
    s => summon(s, { count: 2, tex: 'sum_sword', tex2: A_shadow, dmg: s.atkPower() * 0.45 * P_(), ms: 8000, cd: 420 })),

  sigFaceless: A('faceless', '無面', '◍', 2600, '周身 175 半徑爆發　200% + 震傷',
    s => s.blast({ radius: 175, tex: RING, dmg: s.atkPower() * 2.0 * P_(), knock: 90 })),

  sigReaper: A('reaper', '死神收割', '⚰', 3000, '九道鐮刀環 + 340 半徑重擊 260%',
    s => { ring(s, 9, s.atkPower() * 1.2 * P_(), 700, A_shadow);
           s.blast({ radius: 340, tex: SLASH, dmg: s.atkPower() * 2.6 * P_() }); }),

  // ══════════ 劍士線 ══════════
  sigBlade: A('swordmaster', '十字斬', '✖', 900, '十字雙段斬　170% + 110%',
    s => { cut(s, 110, 2.4, 1.7 * P_(), 80); cut(s, 136, 1.2, 1.1 * P_(), 80); }),

  sigDash: A('rangerblade', '疾風突刺', '➤', 1300, '三連刺擊　每下 90%，可穿透',
    s => { for (let i = 0; i < 3; i++)
             s.fireShot({ angle: s.aimAngle(), dmg: s.atkPower() * 0.9 * P_(), speed: 760, tex: A_lance, pierce: 1 }); }),

  sigStorm: A('bladelord', '劍刃風暴', '🌪', 1500, '周身 165 半徑旋斬　180%',
    s => s.blast({ radius: 165, tex: SLASH, dmg: s.atkPower() * 1.8 * P_() })),

  sigSwordRain: A('swordking', '萬劍歸宗', '⚔', 2000, '八方向劍氣　每道 100%',
    s => ring(s, 8, s.atkPower() * 1.0 * P_(), 480, A_lance)),

  sigPierce: A('swordlord', '破軍斬', '↦', 1400, '貫穿直線　280%，穿透 4 隻',
    s => s.fireShot({ angle: s.aimAngle(), dmg: s.atkPower() * 2.8 * P_(), speed: 900, tex: A_lance, pierce: 4 })),

  sigDomain: A('swordsect', '劍域', '◎', 6000, '6 秒劍域，每 0.4 秒 55% 傷害',
    s => auraAt(s, { radius: 200, dmg: s.atkPower() * 0.55 * P_(), ms: 6000, tick: 400, tint: 0xbfe9ff, tex: RING })),

  sigImmortal: A('immortal', '誅仙劍陣', '✵', 3200, '召喚三把劍靈（8 秒）＋ 劍環爆發',
    s => { summon(s, { count: 3, tex: 'sum_sword', tex2: A_lance, dmg: s.atkPower() * 0.5 * P_(), ms: 8000, cd: 500 });
           s.blast({ radius: 190, tex: RING, dmg: s.atkPower() * 1.6 * P_() }); }),

  // ══════════ 戰士線 ══════════
  sigShield: A('heavy', '盾擊', '⬤', 1000, '近身重擊　160% 並大幅震傷',
    s => s.meleeArc({ range: 110, arc: 2.0, knock: 120, dmg: s.atkPower() * 1.6 * P_() })),

  sigQuake: A('breaker', '裂地', '≋', 1900, '150 半徑地震　190%',
    s => s.blast({ radius: 150, tex: RING, dmg: s.atkPower() * 1.9 * P_(), knock: 120 })),

  sigWarcry: A('centurion', '戰吼', '📢', 9000, '8 秒攻擊 +40%',
    s => { s.buffAttack(0.40, 8000); s.player.setTint(0xffd08a);
           s.time.delayedCall(8000, () => s.player.active && s.player.clearTint()); }),

  sigRage: A('berserker', '狂怒', '🔥', 10000, '7 秒攻擊 +55%',
    s => { s.buffAttack(0.55, 7000); s.player.setTint(0xff9a6a);
           s.time.delayedCall(7000, () => s.player.active && s.player.clearTint()); }),

  sigCharge: A('general', '衝鋒', '⇉', 1600, '貫穿衝撞 200% ＋ 環擊 120%',
    s => { s.fireShot({ angle: s.aimAngle(), dmg: s.atkPower() * 2.0 * P_(), speed: 1000, tex: A_spear, pierce: 3 });
           s.blast({ radius: 120, tex: RING, dmg: s.atkPower() * 1.2 * P_() }); }),

  sigIronWall: A('warlord', '鐵壁', '🛡', 11000, '8 秒減傷 +50%，環擊 220%',
    s => { s.buffStat('def', 0.50, 8000);
           s.blast({ radius: 175, tex: RING, dmg: s.atkPower() * 2.2 * P_(), knock: 180 }); }),

  sigJudgment: A('wargod', '天罰戰鎚', '🔨', 3000, '240 半徑審判 320% ＋ 120 半徑 140%',
    s => { s.blast({ radius: 240, tex: A_hammer, dmg: s.atkPower() * 3.2 * P_(), knock: 120 });
           s.blast({ radius: 130, tex: RING, dmg: s.atkPower() * 1.4 * P_() }); }),

  // ══════════ 弓箭手線 ══════════
  sigArrow: A('deadeye', '精準射擊', '◎', 1100, '一發 260% 貫穿 2 隻',
    s => s.fireShot({ angle: s.aimAngle(), dmg: s.atkPower() * 2.6 * P_(), speed: 900, tex: A_arrow, pierce: 2 })),

  sigVolley: A('stalker', '箭雨', '⋱', 1400, '五連扇形，每支 80%',
    s => fan(s, 5, s.atkPower() * 0.8 * P_(), 620, A_arrow, 0.16)),

  sigHawk: A('hawkeye', '鷹眼', '👁', 1900, '長距貫穿 300%，穿透 5 隻',
    s => s.fireShot({ angle: s.aimAngle(), dmg: s.atkPower() * 3.0 * P_(), speed: 1100, tex: A_lance, pierce: 5 })),

  sigSky: A('skyshot', '破空', '↟', 2300, '十二方向箭環，每支 110%',
    s => ring(s, 12, s.atkPower() * 1.1 * P_(), 700, A_arrow)),

  sigTenK: A('arrowking', '萬箭齊發', '✸', 2700, '二十支箭全向散射，每支 95%',
    s => ring(s, 20, s.atkPower() * 0.95 * P_(), 640, A_arrow, 0.15)),

  sigSunset: A('sunset', '落日', '☀', 2100, '巨型箭 380% 貫穿全部',
    s => s.fireShot({ angle: s.aimAngle(), dmg: s.atkPower() * 3.8 * P_(), speed: 1200, tex: A_arrow, pierce: 99, scale: 2 })),

  sigNine: A('sunscorch', '九日齊落', '☼', 3200, '九發巨型箭扇形，每發 260%',
    s => fan(s, 9, s.atkPower() * 2.6 * P_(), 950, A_arrow, 0.12)),

  // ══════════ 獵人線 ══════════
  sigTrap: A('trapper', '獸夾', '◈', 1900, '190 半徑夾擊 210%',
    s => s.blast({ radius: 190, tex: RING, dmg: s.atkPower() * 2.1 * P_(), knock: 60 })),

  sigBeast: A('beasttalk', '狼群', '🐺', 9000, '召喚兩隻狼（9 秒）自動撕咬',
    s => summon(s, { count: 2, tex: 'sum_wolf', tex2: A_claw, dmg: s.atkPower() * 0.55 * P_(), ms: 9000, cd: 520 })),

  sigThorn: A('wildlord', '荊棘領域', '❋', 7000, '5 秒荊棘圈，每 0.5 秒 60% 傷害',
    s => auraAt(s, { radius: 175, dmg: s.atkPower() * 0.6 * P_(), ms: 5000, tick: 500, tint: 0x8fe07a, tex: RING })),

  sigStampede: A('beastking', '群獸奔騰', '🦌', 3000, '十六方向奔騰，每道 150%',
    s => ring(s, 16, s.atkPower() * 1.5 * P_(), 600, A_claw, 0.1)),

  sigDragon: A('dragontamer', '龍息', '🐉', 3200, '前方大火柱 420%，貫穿全部',
    s => s.fireShot({ angle: s.aimAngle(), dmg: s.atkPower() * 4.2 * P_(), speed: 780, tex: A_dragon, pierce: 99, scale: 2 })),

  sigForest: A('forestlord', '森羅', '🌳', 8000, '6 秒森羅領域，每 0.4 秒 70% ＋ 首擊 300%',
    s => { s.blast({ radius: 230, tex: RING, dmg: s.atkPower() * 3.0 * P_(), knock: 150 });
           auraAt(s, { radius: 230, dmg: s.atkPower() * 0.7 * P_(), ms: 6000, tick: 400, tint: 0x9ae86a, tex: RING }); }),

  sigRevive: P('forestgod', '萬物復甦', '✚', '最大血量 +35%，減傷 +20%',
    stats => { stats.hpPct += 0.35; stats.defPct += 0.20; }),

  // ══════════ 巫師線 ══════════
  sigHex: A('sorcerer', '暗影咒', '☾', 1500, '160 半徑暗影爆 200%',
    s => s.blast({ radius: 160, tex: A_shadow, dmg: s.atkPower() * 2.0 * P_() })),

  sigElement: A('elementalist', '元素爆', '❂', 1900, '八方向元素彈，每發 140%',
    s => ring(s, 8, s.atkPower() * 1.4 * P_(), 470, A_orb)),

  sigMeteor: A('archmage', '隕石', '☄', 3400, '150 半徑隕石 150%',
    s => s.blast({ radius: 150, tex: A_star, dmg: s.atkPower() * 1.5 * P_() })),

  sigArcane: A('arcanelord', '奧術洪流', '✧', 2600, '十六道奧術彈全向，每道 130%',
    s => ring(s, 16, s.atkPower() * 1.3 * P_(), 520, A_orb, 0.19)),

  sigStar: A('starweaver', '星爆', '✫', 3600, '165 半徑星爆 180% ＋ 八向星彈',
    s => { s.blast({ radius: 165, tex: A_star, dmg: s.atkPower() * 1.8 * P_() });
           ring(s, 8, s.atkPower() * 1.0 * P_(), 540, A_shadow, 0.3); }),

  sigDoom: A('herald', '天譴', '✹', 3200, '雙重衝擊波 360% ＋ 180%',
    s => { s.blast({ radius: 200, tex: A_shadow, dmg: s.atkPower() * 3.6 * P_() });
           s.blast({ radius: 300, tex: RING, dmg: s.atkPower() * 1.8 * P_(), knock: 150 }); }),

  sigTime: A('timegod', '時間靜止', '⏳', 9000, '6 秒內全場減速 65%，攻擊 +30%',
    s => { s.buffAttack(0.30, 6000);
           s.blast({ radius: 620, tex: A_star, dmg: s.atkPower() * 2.0 * P_(), slow: 0.65, slowMs: 6000 }); }),

  // ══════════ 牧師線 ══════════
  sigCleric: A('cleric', '聖光', '✦', 1300, '140 半徑聖光 170%，減傷 5%',
    s => { s.blast({ radius: 140, tex: A_holy, dmg: s.atkPower() * 1.7 * P_() }); s.heal(0.05); }),

  sigExorcise: A('exorcist', '驅魔', '†', 1800, '200 半徑淨化 220%，震傷',
    s => s.blast({ radius: 200, tex: A_feather, dmg: s.atkPower() * 2.2 * P_(), knock: 170 })),

  sigPriest: A('priest', '神聖鏈', '⛓', 2000, '十方向聖光鏈，每道 140%，減傷 4%',
    s => { ring(s, 10, s.atkPower() * 1.4 * P_(), 560, A_holy); s.heal(0.04); }),

  sigSanct: A('saint', '聖域', '✧', 6000, '5 秒聖域，每 0.5 秒 65% ＋ 減傷 30%',
    s => { auraAt(s, { radius: 200, dmg: s.atkPower() * 0.65 * P_(), ms: 5000, tick: 500, tint: 0xfff0b0, tex: RING });
           s.buffStat('def', 0.30, 6000); s.heal(0.08); }),

  sigBishop: A('bishop', '天使降臨', '☨', 10000, '召喚兩隻小天使（10 秒）＋ 聖光環',
    s => { summon(s, { count: 2, tex: 'sum_angel', tex2: A_feather, dmg: s.atkPower() * 0.5 * P_(), ms: 10000, cd: 700 });
           ring(s, 12, s.atkPower() * 1.3 * P_(), 600, A_holy, 0.12); s.heal(0.10); }),

  sigAngel: A('archangel', '神罰', '✟', 4200, '雙重聖光審判 340% ＋ 200%，減傷 12%',
    s => { s.blast({ radius: 260, tex: A_feather, dmg: s.atkPower() * 3.4 * P_() });
           s.blast({ radius: 150, tex: RING, dmg: s.atkPower() * 2.0 * P_(), knock: 120 });
           s.heal(0.12); }),

  sigOracle: P('oracle', '神諭', '✡', '減傷 +30%，最大血量 +30%，攻擊 +25%',
    stats => { stats.defPct += 0.30; stats.hpPct += 0.30; stats.atkPct += 0.25; }),
};
