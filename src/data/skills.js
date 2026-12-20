// ══════════════════════════════════════════════════════════════
//  技能樹。每個技能 = 一段資料 + 一個 cast 函式。
//
//  kind:'active'  → 自動按 cd 施放
//  kind:'passive' → 只改數值
//  tier           → 1 一開始就有 / 2 要前置 / 3 終極
//  req            → { key, lv }  前置技能要達到幾級才會出現
//  job            → 屬於哪個職業（共用被動不用填）
//
//  ★ 想加技能：抄一個最似的，改 key / name / 數值 / cast。
//  ★ 想改樹的形狀：改 req 那一行就夠。
// ══════════════════════════════════════════════════════════════
import { SHARED_POOL } from './jobs.js';
import { CAREER_SKILLS } from './careerSkills.js';

export const SKILLS = {

  // ══════════════════════════════════════════════════════════
  //  劍士 Swordsman ── 起始：斬擊
  //    ├ 迴旋斬 ─→ 劍刃風暴 ─┐
  //    └ 震地擊 ─→ 裂地斬   ─┴→ 處決
  // ══════════════════════════════════════════════════════════
  slash: {
    name: '斬擊', icon: '🗡', kind: 'active', max: 6, cd: 600, job: 'swordsman', tier: 1,
    desc: lv => `面前揮砍　傷害 ${Math.round((1 + 0.22 * lv) * 100)}%　範圍 ${84 + 6 * lv}`,
    cast: (s, lv) => s.meleeArc({
      range: 84 + 6 * lv, arc: 1.75, knock: 70,
      dmg: s.atkPower() * (1 + 0.22 * lv),
    }),
  },
  // ── 刺客專屬基礎技能（不跟劍士共用）──
  backstab: {
    name: '背刺', icon: '🔪', kind: 'active', max: 6, cd: 420, job: 'assassin', tier: 1,
    desc: lv => `快速刺擊　傷害 ${Math.round((1.05 + 0.25 * lv) * 100)}%　範圍 ${80 + 5 * lv}`,
    cast: (s, lv) => s.meleeArc({
      range: 80 + 5 * lv, arc: 1.5, knock: 0,
      dmg: s.atkPower() * (1.05 + 0.25 * lv),
    }),
  },

  shadowstep: {
    name: '影步', icon: '💨', kind: 'active', max: 6, cd: 1900, job: 'assassin', tier: 1,
    desc: lv => `閃身周身割擊　傷害 ${Math.round((1.05 + 0.3 * lv) * 100)}%　半徑 ${90 + 9 * lv}`,
    cast: (s, lv) => s.blast({
      radius: 90 + 9 * lv, tex: 'fx_ring',
      dmg: s.atkPower() * (1.05 + 0.3 * lv),
    }),
  },

  whirl: {
    name: '迴旋斬', icon: '🌀', kind: 'active', max: 6, cd: 2600, job: 'swordsman', tier: 1,
    desc: lv => `自身周圍旋斬　傷害 ${Math.round((1.1 + 0.3 * lv) * 100)}%　半徑 ${105 + 10 * lv}`,
    cast: (s, lv) => s.blast({
      radius: 105 + 10 * lv, tex: 'fx_ring',
      dmg: s.atkPower() * (1.1 + 0.3 * lv),
    }),
  },
  slam: {
    name: '震地擊', icon: '💥', kind: 'active', max: 6, cd: 3600, job: 'swordsman', tier: 1,
    desc: lv => `大範圍震傷　傷害 ${Math.round((1.4 + 0.35 * lv) * 100)}%　半徑 ${140 + 12 * lv}`,
    cast: (s, lv) => s.blast({
      radius: 140 + 12 * lv, tex: 'fx_ring', knock: 190,
      dmg: s.atkPower() * (1.4 + 0.35 * lv),
    }),
  },
  rage: {
    name: '狂怒', icon: '🔥', kind: 'active', max: 5, cd: 12000, job: 'swordsman', tier: 1,
    desc: lv => `6 秒內攻擊 +${20 + 6 * lv}%`,
    cast: (s, lv) => {
      s.buffAttack(0.20 + 0.06 * lv, 6000);
      s.player.setTint(0xff9a6a);
      s.fx.aura(s.player, 120, 0xff7a4d);
      s.time.delayedCall(6000, () => s.player.active && s.player.clearTint());
    },
  },
  bladestorm: {
    name: '劍刃風暴', icon: '🌪', kind: 'active', max: 5, cd: 900, job: 'swordsman', tier: 2,
    req: { key: 'whirl', lv: 2 },
    desc: lv => `高速小旋斬　傷害 ${Math.round((0.55 + 0.16 * lv) * 100)}%　半徑 ${85 + 9 * lv}`,
    cast: (s, lv) => {
      s.blast({
        radius: 85 + 9 * lv, tex: 'fx_ring', tint: 0xa8d8ff,
        dmg: s.atkPower() * (0.55 + 0.16 * lv),
      });
      // 劍刃風暴：周圍隨機三個方向同時開斬，讀得出「高速」
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * Math.PI * 2;
        s.fx.slash(s.player.x + Math.cos(a) * 30, s.player.y + Math.sin(a) * 18,
          a, 70, 0xa8d8ff);
      }
    },
  },
  runeedge: {
    name: '裂地斬', icon: '⚡', kind: 'active', max: 5, cd: 2200, job: 'swordsman', tier: 2,
    req: { key: 'slam', lv: 2 },
    desc: lv => `前方超長斬擊　傷害 ${Math.round((1.6 + 0.4 * lv) * 100)}%　範圍 ${210 + 18 * lv}`,
    cast: (s, lv) => {
      s.meleeArc({
        range: 210 + 18 * lv, arc: 1.1, knock: 120, tint: 0xbfe9ff,
        dmg: s.atkPower() * (1.6 + 0.4 * lv),
      });
      s.fx.beam(s.player.x, s.player.y - 18, s.facing, 210 + 18 * lv, 0xbfe9ff);
      s.cameras.main.flash(70, 180, 220, 255);
    },
  },
  execution: {
    name: '處決', icon: '☠', kind: 'active', max: 5, cd: 5000, job: 'swordsman', tier: 3,
    req: { key: 'bladestorm', lv: 1 },
    desc: lv => `對最近敵人單體重擊　傷害 ${Math.round((3.0 + 0.8 * lv) * 100)}%`,
    cast: (s, lv) => {
      const e = s.nearestEnemy(620);
      if (!e) return;
      s.blast({
        x: e.x, y: e.y, radius: 70, tex: 'fx_ring', tint: 0xff5a5a, knock: 60,
        dmg: s.atkPower() * (3.0 + 0.8 * lv),
      });
      s.spark(e.x, e.y, 0xff8a8a);
      s.fx.pillar(e.x, e.y + 10, 0xff5a5a, 1.1);
      s.cameras.main.shake(90, 0.006);
    },
  },

  // ══════════════════════════════════════════════════════════
  //  戰士 Warrior ── 起始：重斬
  //    ├ 盾擊震地 ─→ 盾牆 ─┐
  //    └ 戰吼    ─→ 狂暴 ─┴→ 泰坦之怒
  // ══════════════════════════════════════════════════════════
  crush: {
    name: '重斬', icon: '🪓', kind: 'active', max: 6, cd: 780, job: 'warrior', tier: 1,
    desc: lv => `大扇形重擊　傷害 ${Math.round((1.3 + 0.34 * lv) * 100)}%　範圍 ${96 + 7 * lv}`,
    cast: (s, lv) => s.meleeArc({
      range: 96 + 7 * lv, arc: 2.6, knock: 150,
      dmg: s.atkPower() * (1.3 + 0.34 * lv),
    }),
  },
  bash: {
    name: '鐵壁回震', icon: '🛡', kind: 'active', max: 6, cd: 5000, job: 'warrior', tier: 1,
    desc: lv => `3 秒減傷 ${30 + 5 * lv}%，身邊持續震傷 ${Math.round((0.45 + 0.1 * lv) * 100)}%／次`,
    cast: (s, lv) => {
      // 舊設計是「全場震傷」，但震傷 = 怪物永遠埋不到身 = 無敵。
      // 新設計改成防禦型：不推人，改成減傷 + 身邊持續傷害，你要主動走進怪堆才吃得到傷害。
      s.buffStat('def', 0.30 + 0.05 * lv, 3000);
      s.blast({
        radius: 96 + 6 * lv, tex: 'fx_ring', tint: 0xffc78a, knock: 0,
        dmg: s.atkPower() * (0.45 + 0.1 * lv),
        dot: s.atkPower() * (0.08 + 0.02 * lv), dotMs: 3000,
      });
    },
  },
  warcry: {
    name: '戰吼', icon: '📢', kind: 'active', max: 5, cd: 13000, job: 'warrior', tier: 1,
    desc: lv => `7 秒內攻擊 +${25 + 7 * lv}%`,
    cast: (s, lv) => {
      s.buffAttack(0.25 + 0.07 * lv, 7000);
      s.fx.aura(s.player, 150, 0xffd08a);
    },
  },
  ironhide: {
    name: '鐵皮', icon: '🪨', kind: 'passive', max: 5, job: 'warrior', tier: 1,
    desc: lv => `減傷 ${5 * lv}%`,
    add: (m, lv) => { m.defPct += 0.05 * lv; },
  },
  shieldwall: {
    name: '盾牆', icon: '🧱', kind: 'active', max: 5, cd: 9000, job: 'warrior', tier: 2,
    req: { key: 'bash', lv: 2 },
    desc: lv => `5 秒內減傷 +${18 + 5 * lv}%　並減傷 ${5 + 2 * lv}%`,
    cast: (s, lv) => {
      s.buffStat('def', 0.18 + 0.05 * lv, 5000);
      s.heal((5 + 2 * lv) / 100);
      s.fx.aura(s.player, 130, 0xffd08a);
    },
  },
  berserk: {
    name: '狂暴', icon: '😤', kind: 'active', max: 5, cd: 11000, job: 'warrior', tier: 2,
    req: { key: 'warcry', lv: 2 },
    desc: lv => `6 秒內攻擊 +${15 + 5 * lv}%、移速 +${10 + 3 * lv}%`,
    cast: (s, lv) => {
      s.buffAttack(0.15 + 0.05 * lv, 6000);
      s.buffStat('spd', 0.10 + 0.03 * lv, 6000);
      s.player.setTint(0xff6a4d);
      s.fx.aura(s.player, 120, 0xff6a4d);
      s.time.delayedCall(6000, () => s.player.active && s.player.clearTint());
    },
  },
  titan: {
    name: '泰坦之怒', icon: '🗿', kind: 'active', max: 5, cd: 7000, job: 'warrior', tier: 3,
    req: { key: 'shieldwall', lv: 1 },
    desc: lv => `全場震裂　傷害 ${Math.round((2.0 + 0.5 * lv) * 100)}%　半徑 ${190 + 16 * lv}`,
    cast: (s, lv) => {
      s.blast({
        radius: 190 + 16 * lv, tex: 'fx_ring', tint: 0xffb060, knock: 120,
        dmg: s.atkPower() * (2.0 + 0.5 * lv),
      });
      s.heal(0.06);
      s.fx.pillar(s.player.x, s.player.y + 20, 0xffb060, 1.3);
      s.cameras.main.shake(180, 0.012);
    },
  },

  // ══════════════════════════════════════════════════════════
  //  弓箭手 Archer ── 起始：射擊
  //    ├ 三連矢 ─→ 箭暴 ─┐
  //    └ 破甲強擊 → 貫日 ─┴→ 死亡箭雨
  // ══════════════════════════════════════════════════════════
  arrow: {
    name: '射擊', icon: '🏹', kind: 'active', max: 6, cd: 440, job: 'archer', tier: 1,
    desc: lv => `射一支箭　傷害 ${Math.round((1 + 0.2 * lv) * 100)}%`,
    cast: (s, lv) => s.fireShot({
      dmg: s.atkPower() * (1 + 0.2 * lv), speed: 580, tex: 'shot_arrow',
    }),
  },
  multishot: {
    name: '三連矢', icon: '↗', kind: 'active', max: 6, cd: 1700, job: 'archer', tier: 1,
    desc: lv => `散射 ${2 + lv} 支箭　每支 ${Math.round((0.7 + 0.12 * lv) * 100)}%`,
    cast: (s, lv) => {
      const n = 2 + lv, spread = 0.34;
      for (let i = 0; i < n; i++) {
        s.fireShot({
          angle: s.aimAngle() + (i - (n - 1) / 2) * spread,
          dmg: s.atkPower() * (0.7 + 0.12 * lv), speed: 560, tex: 'shot_arrow',
        });
      }
    },
  },
  snipe: {
    name: '破甲強擊', icon: '🎯', kind: 'active', max: 5, cd: 2100, job: 'archer', tier: 1,
    desc: lv => `貫穿 ${2 + lv} 隻　傷害 ${Math.round((2.4 + 0.6 * lv) * 100)}%`,
    cast: (s, lv) => s.fireShot({
      dmg: s.atkPower() * (2.4 + 0.6 * lv), speed: 940, tex: 'shot_lance',
      pierce: 2 + lv, scale: 1.3,
    }),
  },
  hail: {
    name: '箭雨', icon: '☔', kind: 'active', max: 6, cd: 3000, job: 'archer', tier: 1,
    desc: lv => `向四方亂射 ${4 + lv} 支箭`,
    cast: (s, lv) => {
      for (let i = 0; i < 4 + lv; i++) {
        s.fireShot({
          angle: Math.random() * Math.PI * 2,
          dmg: s.atkPower() * 0.8, speed: 460, tex: 'shot_arrow',
        });
      }
    },
  },
  stormofarrows: {
    name: '箭暴', icon: '🌧', kind: 'active', max: 5, cd: 3200, job: 'archer', tier: 2,
    req: { key: 'multishot', lv: 2 },
    desc: lv => `連續 5 波散射　每支 ${Math.round((0.5 + 0.1 * lv) * 100)}%`,
    cast: (s, lv) => {
      const n = 3 + lv;
      for (let w = 0; w < 5; w++) {
        s.time.delayedCall(w * 130, () => {
          if (!s.scene.isActive()) return;
          for (let i = 0; i < n; i++) {
            s.fireShot({
              angle: s.aimAngle() + (i - (n - 1) / 2) * 0.3,
              dmg: s.atkPower() * (0.5 + 0.1 * lv), speed: 600, tex: 'shot_arrow',
            });
          }
        });
      }
    },
  },
  sunpiercer: {
    name: '貫日', icon: '🌞', kind: 'active', max: 5, cd: 2600, job: 'archer', tier: 2,
    req: { key: 'snipe', lv: 2 },
    desc: lv => `貫穿全場　傷害 ${Math.round((2.8 + 0.7 * lv) * 100)}%`,
    cast: (s, lv) => {
      s.fireShot({
        dmg: s.atkPower() * (2.8 + 0.7 * lv), speed: 1400, tex: 'fx_beam',
        pierce: 99, scale: 1, tint: 0xfff2a8,
      });
      s.fx.beam(s.player.x, s.player.y - 18, s.aimAngle(), 900, 0xfff2a8);
      s.cameras.main.flash(60, 255, 240, 160);
    },
  },
  rainofdeath: {
    name: '死亡箭雨', icon: '🏹', kind: 'active', max: 5, cd: 6000, job: 'archer', tier: 3,
    req: { key: 'stormofarrows', lv: 1 },
    desc: lv => `5 處落箭　每處 ${Math.round((1.6 + 0.4 * lv) * 100)}%`,
    cast: (s, lv) => {
      for (let i = 0; i < 5; i++) {
        s.time.delayedCall(i * 110, () => {
          if (!s.scene.isActive()) return;
          const e = s.nearestEnemy(700);
          const x = e ? e.x : s.player.x + (Math.random() - 0.5) * 400;
          const y = e ? e.y : s.player.y + (Math.random() - 0.5) * 400;
          s.blast({
            x, y, radius: 85, tex: 'fx_ring', tint: 0xffd76a, knock: 70,
            dmg: s.atkPower() * (1.6 + 0.4 * lv),
          });
        });
      }
    },
  },

  // ══════════════════════════════════════════════════════════
  //  獵人 Hunter ── 起始：投矛
  //    ├ 捕獸夾 ─→ 陷坑 ─┐
  //    └ 毒霧   ─→ 瘟疫 ─┴→ 獵殺標記
  // ══════════════════════════════════════════════════════════
  throw: {
    name: '投矛', icon: '🔱', kind: 'active', max: 6, cd: 520, job: 'hunter', tier: 1,
    desc: lv => `投出長矛　傷害 ${Math.round((1.4 + 0.3 * lv) * 100)}%　貫穿 1`,
    cast: (s, lv) => s.fireShot({
      dmg: s.atkPower() * (1.4 + 0.3 * lv), speed: 640, tex: 'shot_spear', pierce: 1,
    }),
  },
  trap: {
    name: '捕獸夾', icon: '🪤', kind: 'active', max: 6, cd: 3400, job: 'hunter', tier: 1,
    desc: lv => `在敵人腳下布夾　傷害 ${Math.round((2.0 + 0.5 * lv) * 100)}%　減速`,
    cast: (s, lv) => {
      const e = s.nearestEnemy(560);
      if (!e) return;
      s.blast({
        x: e.x, y: e.y, radius: 90 + 8 * lv, tex: 'fx_ring', delay: 260,
        tint: 0xc9a227, slow: 0.55, slowMs: 2200, knock: 90,
        dmg: s.atkPower() * (2.0 + 0.5 * lv),
      });
    },
  },
  venom: {
    name: '毒霧', icon: '🟢', kind: 'active', max: 6, cd: 3000, job: 'hunter', tier: 1,
    desc: lv => `中毒持續 3 秒　每秒 ${(0.35 + 0.09 * lv).toFixed(2)} 倍傷害`,
    cast: (s, lv) => s.blast({
      radius: 110 + 10 * lv, tex: 'fx_ring', tint: 0x8fe07a,
      dmg: s.atkPower() * (0.5 + 0.12 * lv),
      dot: s.atkPower() * (0.35 + 0.09 * lv), dotMs: 3000,
    }),
  },
  scatter: {
    name: '散彈投擲', icon: '✳', kind: 'active', max: 6, cd: 2000, job: 'hunter', tier: 1,
    desc: lv => `扇形投出 ${4 + lv} 支矛`,
    cast: (s, lv) => {
      const n = 4 + lv;
      for (let i = 0; i < n; i++) {
        s.fireShot({
          angle: s.aimAngle() + (i - (n - 1) / 2) * 0.22,
          dmg: s.atkPower() * 0.75, speed: 520, tex: 'shot_spear',
        });
      }
    },
  },
  bearpit: {
    name: '陷坑', icon: '🕳', kind: 'active', max: 5, cd: 5000, job: 'hunter', tier: 2,
    req: { key: 'trap', lv: 2 },
    desc: lv => `大範圍困住敵人　傷害 ${Math.round((1.2 + 0.3 * lv) * 100)}%　持續毒傷`,
    cast: (s, lv) => {
      const e = s.nearestEnemy(600);
      if (!e) return;
      s.blast({
        x: e.x, y: e.y, radius: 150 + 12 * lv, tex: 'fx_ring', tint: 0xb08a3a,
        slow: 0.75, slowMs: 3000, delay: 200,
        dmg: s.atkPower() * (1.2 + 0.3 * lv),
        dot: s.atkPower() * (0.3 + 0.08 * lv), dotMs: 3000,
      });
    },
  },
  plague: {
    name: '瘟疫', icon: '☣', kind: 'active', max: 5, cd: 4200, job: 'hunter', tier: 2,
    req: { key: 'venom', lv: 2 },
    desc: lv => `大範圍劇毒　每秒 ${(0.6 + 0.15 * lv).toFixed(2)} 倍傷害`,
    cast: (s, lv) => s.blast({
      radius: 155 + 14 * lv, tex: 'fx_ring', tint: 0x7aff9a,
      slow: 0.35, slowMs: 2000,
      dmg: s.atkPower() * (0.4 + 0.1 * lv),
      dot: s.atkPower() * (0.6 + 0.15 * lv), dotMs: 4000,
    }),
  },
  markprey: {
    name: '獵殺標記', icon: '🎖', kind: 'active', max: 5, cd: 5500, job: 'hunter', tier: 3,
    req: { key: 'bearpit', lv: 1 },
    desc: lv => `標記最近敵人並引爆　傷害 ${Math.round((2.6 + 0.7 * lv) * 100)}%`,
    cast: (s, lv) => {
      const e = s.nearestEnemy(700);
      if (!e) return;
      s.blast({
        x: e.x, y: e.y, radius: 100, tex: 'fx_ring', tint: 0xff6a6a, knock: 120,
        dmg: s.atkPower() * (2.6 + 0.7 * lv),
        dot: s.atkPower() * 0.5, dotMs: 2000,
      });
      s.fx.pillar(e.x, e.y + 8, 0xff6a6a, 1.0);
      s.ringFx(e.x, e.y, 130, 0xff6a6a);
    },
  },

  // ══════════════════════════════════════════════════════════
  //  巫師 Wizard ── 起始：魔法彈
  //    ├ 魔力爆發 ─→ 奧術連爆 ─┐
  //    └ 冰霜新星 ─→ 冰錐     ─┴→ 奇點
  // ══════════════════════════════════════════════════════════
  bolt: {
    name: '魔法彈', icon: '✨', kind: 'active', max: 6, cd: 780, job: 'wizard', tier: 1,
    desc: lv => `發射魔力球　傷害 ${Math.round((0.85 + 0.16 * lv) * 100)}%`,
    cast: (s, lv) => s.fireShot({
      dmg: s.atkPower() * (0.85 + 0.16 * lv), speed: 430, tex: 'shot_orb',
      scale: 1 + 0.06 * lv,
    }),
  },
  nova: {
    name: '魔力爆發', icon: '💫', kind: 'active', max: 6, cd: 3000, job: 'wizard', tier: 1,
    desc: lv => `自身爆炸　傷害 ${Math.round((0.8 + 0.17 * lv) * 100)}%　半徑 ${100 + 10 * lv}`,
    cast: (s, lv) => s.blast({
      radius: 100 + 10 * lv, tex: 'fx_ring',
      dmg: s.atkPower() * (0.8 + 0.17 * lv),
    }),
  },
  frost: {
    name: '冰霜新星', icon: '❄', kind: 'active', max: 6, cd: 3600, job: 'wizard', tier: 1,
    desc: lv => `範圍減速 45%　傷害 ${Math.round((0.65 + 0.15 * lv) * 100)}%`,
    cast: (s, lv) => s.blast({
      radius: 120 + 10 * lv, tex: 'fx_ring', tint: 0x7fe3ff,
      slow: 0.45, slowMs: 2600, anim: 'frost',
      dmg: s.atkPower() * (0.65 + 0.15 * lv),
    }),
  },
  meteor: {
    name: '隕石', icon: '☄', kind: 'active', max: 6, cd: 4800, job: 'wizard', tier: 1,
    desc: lv => `轟炸最近敵人　傷害 ${Math.round((0.9 + 0.16 * lv) * 100)}%`,
    cast: (s, lv) => {
      const e = s.nearestEnemy(640);
      if (!e) return;
      s.blast({
        x: e.x, y: e.y, radius: 80 + 8 * lv, tex: 'fx_ring', delay: 360,
        tint: 0xffb04d, knock: 0,
        dmg: s.atkPower() * (1.8 + 0.4 * lv),
      });
    },
  },
  arcaneblast: {
    name: '奧術連爆', icon: '🔮', kind: 'active', max: 5, cd: 3000, job: 'wizard', tier: 2,
    req: { key: 'nova', lv: 2 },
    desc: lv => `連續 3 次爆炸　每次 ${Math.round((0.8 + 0.2 * lv) * 100)}%`,
    cast: (s, lv) => {
      for (let i = 0; i < 3; i++) {
        s.time.delayedCall(i * 180, () => {
          if (!s.scene.isActive()) return;
          s.blast({
            radius: (120 + 12 * lv) * (1 + i * 0.15), tex: 'fx_ring', tint: 0xc7a8ff,
            dmg: s.atkPower() * (0.8 + 0.2 * lv),
          });
        });
      }
    },
  },
  icelance: {
    name: '冰錐', icon: '🧊', kind: 'active', max: 5, cd: 2000, job: 'wizard', tier: 2,
    req: { key: 'frost', lv: 2 },
    desc: lv => `貫穿冰刺　傷害 ${Math.round((1.8 + 0.45 * lv) * 100)}%　減速`,
    cast: (s, lv) => {
      s.fireShot({
        dmg: s.atkPower() * (1.8 + 0.45 * lv), speed: 820, tex: 'fx_beam',
        pierce: 99, tint: 0x9fe8ff, slow: 0.6, slowMs: 2000,
      });
      s.fx.beam(s.player.x, s.player.y - 18, s.aimAngle(), 760, 0x9fe8ff);
    },
  },
  singularity: {
    name: '奇點', icon: '🌌', kind: 'active', max: 5, cd: 7000, job: 'wizard', tier: 3,
    req: { key: 'arcaneblast', lv: 1 },
    desc: lv => `吸引全場並引爆　傷害 ${Math.round((2.2 + 0.6 * lv) * 100)}%　半徑 ${200 + 16 * lv}`,
    cast: (s, lv) => {
      s.blast({
        radius: 200 + 16 * lv, tex: 'fx_ring', tint: 0x8a6aff, knock: -80,
        dmg: s.atkPower() * (2.2 + 0.6 * lv),
      });
      s.fx.decal(s.player.x, s.player.y, 220, 0x4a2a8a);
      s.fx.pillar(s.player.x, s.player.y + 20, 0x8a6aff, 1.4);
      s.cameras.main.flash(120, 140, 110, 255);
      s.cameras.main.shake(160, 0.01);
    },
  },

  // ══════════════════════════════════════════════════════════
  //  牧師 Healer ── 起始：聖光擊
  //    ├ 聖域   ─→ 聖光連爆 ─┐
  //    └ 祝福(被動) → 殉道  ─┴→ 昇華
  // ══════════════════════════════════════════════════════════
  smite: {
    name: '聖光擊', icon: '✝', kind: 'active', max: 6, cd: 500, job: 'healer', tier: 1,
    desc: lv => `射出聖光（穿透 3 隻）　傷害 ${Math.round((1.1 + 0.24 * lv) * 100)}%`,
    cast: (s, lv) => s.fireShot({
      dmg: s.atkPower() * (1.1 + 0.24 * lv), speed: 460, tex: 'shot_holy', pierce: 2,
    }),
  },
  sanctuary: {
    name: '聖域', icon: '⛪', kind: 'active', max: 6, cd: 6000, job: 'healer', tier: 1,
    desc: lv => `減傷 ${8 + 3 * lv}% ＋ 聖光傷害 ${Math.round((0.8 + 0.2 * lv) * 100)}%`,
    cast: (s, lv) => {
      s.heal((8 + 3 * lv) / 100);
      s.fx.pillar(s.player.x, s.player.y + 20, 0xfff3c4, 1.0);
      s.blast({
        radius: 125 + 10 * lv, tex: 'fx_ring', tint: 0xfff3c4,
        dmg: s.atkPower() * (0.8 + 0.2 * lv),
      });
    },
  },
  bless: {
    name: '堅壁', icon: '🙏', kind: 'passive', max: 5, job: 'healer', tier: 1,
    desc: lv => `最大生命 +${10 * lv}%　每秒減傷 ${(0.9 * lv).toFixed(1)}`,
    add: (m, lv) => { m.hpPct += 0.10 * lv; m.regen += 0.9 * lv; },
  },
  purge: {
    name: '大審判', icon: '🌟', kind: 'active', max: 6, cd: 5200, job: 'healer', tier: 1,
    desc: lv => `超大聖光　傷害 ${Math.round((1.8 + 0.45 * lv) * 100)}%　減傷 ${4 + lv}%`,
    cast: (s, lv) => {
      s.heal((4 + lv) / 100);
      s.fx.pillar(s.player.x, s.player.y + 20, 0xffe9a8, 1.25);
      s.blast({
        radius: 165 + 12 * lv, tex: 'fx_ring', tint: 0xffe9a8, knock: 140,
        dmg: s.atkPower() * (1.8 + 0.45 * lv),
      });
    },
  },
  holynova: {
    name: '聖光連爆', icon: '💛', kind: 'active', max: 5, cd: 3800, job: 'healer', tier: 2,
    req: { key: 'sanctuary', lv: 2 },
    desc: lv => `連續 2 環聖光　每環 ${Math.round((1.0 + 0.25 * lv) * 100)}%`,
    cast: (s, lv) => {
      for (let i = 0; i < 2; i++) {
        s.time.delayedCall(i * 260, () => {
          if (!s.scene.isActive()) return;
          s.blast({
            radius: (140 + 12 * lv) * (1 + i * 0.2), tex: 'fx_ring', tint: 0xffeaa0,
            knock: 120, dmg: s.atkPower() * (1.0 + 0.25 * lv),
          });
        });
      }
      s.heal(0.05);
      s.fx.pillar(s.player.x, s.player.y + 20, 0xffeaa0, 1.1);
    },
  },
  martyr: {
    name: '殉道', icon: '🕯', kind: 'active', max: 5, cd: 4600, job: 'healer', tier: 2,
    req: { key: 'bless', lv: 2 },
    desc: lv => `自身周圍持續聖火　每秒 ${(0.5 + 0.13 * lv).toFixed(2)} 倍傷害`,
    cast: (s, lv) => s.blast({
      radius: 130 + 12 * lv, tex: 'fx_ring', tint: 0xffc46a,
      dmg: s.atkPower() * (0.4 + 0.1 * lv),
      dot: s.atkPower() * (0.5 + 0.13 * lv), dotMs: 3000,
    }),
  },
  ascend: {
    name: '昇華', icon: '👑', kind: 'active', max: 5, cd: 9000, job: 'healer', tier: 3,
    req: { key: 'holynova', lv: 1 },
    desc: lv => `大幅減傷　傷害 ${Math.round((2.4 + 0.6 * lv) * 100)}%　並短暫減傷`,
    cast: (s, lv) => {
      s.heal(0.35);
      s.buffStat('def', 0.3, 4000);
      s.blast({
        radius: 175 + 14 * lv, tex: 'fx_ring', tint: 0xffffff, knock: 120,
        dmg: s.atkPower() * (2.4 + 0.6 * lv),
      });
      s.fx.pillar(s.player.x, s.player.y + 20, 0xffffff, 1.5);
      s.cameras.main.flash(180, 255, 250, 200);
    },
  },

  // ══════════════════════════════════════════════════════════
  // ══════════════════════════════════════════════════════════
  //  第二輪擴充：每個職業再加 T2 × 1、T3 × 1
  //  樹形變成 T1×4 / T2×3 / T3×2，後期有兩個終極方向
  // ══════════════════════════════════════════════════════════

  // ───── 劍士 ─────
  parry: {
    name: '格播反擊', icon: '✳', kind: 'active', max: 4, cd: 5000,
    job: 'swordsman', tier: 2, req: { key: 'slash', lv: 3 },
    desc: lv => `減傷 ${20 + 8 * lv}%（2 秒），並向四周反震 ${Math.round((0.8 + 0.2 * lv) * 100)}% 攻擊`,
    cast: (s, lv) => {
      s.buffStat('def', 0.20 + 0.08 * lv, 2000);
      s.fx.aura(s.player, 95, 0xbfe9ff);
      s.time.delayedCall(160, () => s.blast({
        radius: 95, tex: 'fx_ring', tint: 0xbfe9ff, knock: 160,
        dmg: s.atkPower() * (0.8 + 0.2 * lv),
      }));
    },
  },
  swordrain: {
    name: '萬劍歸宗', icon: '⟡', kind: 'active', max: 3, cd: 6500,
    job: 'swordsman', tier: 3, req: { key: 'parry', lv: 1 },
    desc: lv => `向四周射進 ${8 + 3 * lv} 道劍氣，每道 ${Math.round((0.6 + 0.2 * lv) * 100)}% 攻擊`,
    cast: (s, lv) => {
      const n = 8 + 3 * lv;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        s.time.delayedCall(i * 55, () => {
          if (!s.player.active) return;
          s.fx.slash(s.player.x, s.player.y, a, 80, 0xdcefff);
          s.fireShot({
            angle: a, dmg: s.atkPower() * (0.6 + 0.2 * lv), speed: 560,
            tex: 'fx_beam', pierce: 2, tint: 0xdcefff,
          });
        });
      }
      s.cameras.main.flash(90, 200, 225, 255);
    },
  },

  // ───── 戰士 ─────
  bulwark: {
    name: '壝壘', icon: '▣', kind: 'active', max: 4, cd: 8000,
    job: 'warrior', tier: 2, req: { key: 'ironhide', lv: 2 },
    desc: lv => `減傷 ${28 + 8 * lv}%（6 秒），並抓住周圍敵人`,
    cast: (s, lv) => {
      s.buffStat('def', 0.28 + 0.08 * lv, 6000);
      s.fx.aura(s.player, 165, 0xffd08a);
      s.blast({
        radius: 165, tex: 'fx_ring', tint: 0xffd08a, knock: -140,
        dmg: s.atkPower() * 0.5,
      });
    },
  },
  colossus: {
    name: '巨像', icon: '⛰', kind: 'active', max: 3, cd: 9000,
    job: 'warrior', tier: 3, req: { key: 'titan', lv: 1 },
    desc: lv => `全場震地 ${Math.round((3.2 + 0.9 * lv) * 100)}% 攻擊，自身減傷並變大`,
    cast: (s, lv) => {
      s.blast({
        radius: 420, tex: 'fx_ring', tint: 0xff9a4d, knock: 120,
        dmg: s.atkPower() * (3.2 + 0.9 * lv),
      });
      s.fx.pillar(s.player.x, s.player.y + 20, 0xff9a4d, 1.8);
      s.buffStat('def', 0.4, 5000);
      s.player.setScale(1.35);
      s.time.delayedCall(5000, () => s.player.active && s.player.setScale(1));
      s.cameras.main.shake(320, 0.022);
      s.cameras.main.flash(160, 255, 180, 90);
    },
  },

  // ───── 弓手 ─────
  rapidfire: {
    name: '連射', icon: '⋯', kind: 'active', max: 4, cd: 3000,
    job: 'archer', tier: 2, req: { key: 'arrow', lv: 3 },
    desc: lv => `0.9 秒內連發 ${4 + lv} 箭，每箭 ${Math.round((0.7 + 0.15 * lv) * 100)}% 攻擊`,
    cast: (s, lv) => {
      const n = 4 + lv;
      for (let i = 0; i < n; i++) {
        s.time.delayedCall(i * 150, () => {
          if (!s.player.active) return;
          s.fireShot({
            dmg: s.atkPower() * (0.7 + 0.15 * lv), speed: 900,
            tex: 'shot_arrow', tint: 0xd8ffbc,
          });
          s.fx.slash(s.player.x, s.player.y - 18, s.aimAngle(), 46, 0xd8ffbc);
        });
      }
    },
  },
  phoenixarrow: {
    name: '鳳凰箭', icon: '❥', kind: 'active', max: 3, cd: 5500,
    job: 'archer', tier: 3, req: { key: 'sunpiercer', lv: 1 },
    desc: lv => `射出鳳凰箭，貫穿並在終點爆出 ${Math.round((2.4 + 0.7 * lv) * 100)}% 範圍傷害`,
    cast: (s, lv) => {
      const a = s.aimAngle();
      s.fx.beam(s.player.x, s.player.y - 18, a, 620, 0xffb060);
      s.fireShot({
        angle: a, dmg: s.atkPower() * (1.2 + 0.3 * lv), speed: 760,
        tex: 'fx_beam', pierce: 99, tint: 0xffb060, scale: 1.2,
      });
      const tx = s.player.x + Math.cos(a) * 300;
      const ty = s.player.y + Math.sin(a) * 300;
      s.time.delayedCall(400, () => s.blast({
        x: tx, y: ty, radius: 140, tex: 'fx_ring', tint: 0xffb060,
        dmg: s.atkPower() * (2.4 + 0.7 * lv),
      }));
      s.cameras.main.flash(90, 255, 190, 120);
    },
  },

  // ───── 獵人 ─────
  snare: {
    name: '绦索', icon: '⌗', kind: 'active', max: 4, cd: 3600,
    job: 'hunter', tier: 2, req: { key: 'scatter', lv: 2 },
    desc: lv => `沿朝向鋪 3 個陷阱區，減速 ${45 + 5 * lv}%`,
    cast: (s, lv) => {
      const a = s.aimAngle();
      const slow = 0.45 + 0.05 * lv;
      for (let i = 1; i <= 3; i++) {
        const x = s.player.x + Math.cos(a) * 90 * i;
        const y = s.player.y + Math.sin(a) * 90 * i;
        s.fx.decal(x, y, 90, 0x6a8a3a);
        s.blast({
          x, y, radius: 78, tex: 'fx_ring', tint: 0x9fd06a,
          dmg: s.atkPower() * 0.35, slow, slowMs: 2600,
        });
      }
    },
  },
  apexhunt: {
    name: '頂峰狩獵', icon: '❖', kind: 'active', max: 3, cd: 7000,
    job: 'hunter', tier: 3, req: { key: 'markprey', lv: 1 },
    desc: lv => `同時標記 ${2 + lv} 個目標，每個受 ${Math.round((2.6 + 0.8 * lv) * 100)}% 攻擊`,
    cast: (s, lv) => {
      const n = 2 + lv;
      let from = { x: s.player.x, y: s.player.y };
      const hit = new Set();
      for (let i = 0; i < n; i++) {
        const e = s.nearestEnemyFrom(from.x, from.y, 900, null);
        if (!e || hit.has(e)) break;
        hit.add(e);
        const a = Math.atan2(e.y - from.y, e.x - from.x);
        s.fx.beam(from.x, from.y - 18, a, 420, 0xffd06a);
        s.fx.pillar(e.x, e.y + 8, 0xffd06a, 1.0);
        s.blast({
          x: e.x, y: e.y, radius: 95, tex: 'fx_ring', tint: 0xffd06a,
          dmg: s.atkPower() * (2.6 + 0.8 * lv),
        });
        from = { x: e.x, y: e.y };
      }
      s.cameras.main.flash(80, 255, 220, 140);
    },
  },

  // ───── 巫師 ─────
  chainlightning: {
    name: '連鎖閃電', icon: 'ϟ', kind: 'active', max: 4, cd: 2400,
    job: 'wizard', tier: 2, req: { key: 'bolt', lv: 3 },
    desc: lv => `閃電跳 ${2 + lv} 下，每下 ${Math.round((0.9 + 0.25 * lv) * 100)}% 攻擊`,
    cast: (s, lv) => {
      let from = { x: s.player.x, y: s.player.y };
      let prev = null;
      for (let i = 0; i < 2 + lv; i++) {
        const e = s.nearestEnemyFrom(from.x, from.y, 340, prev);
        if (!e) break;
        const a = Math.atan2(e.y - from.y, e.x - from.x);
        s.fx.beam(from.x, from.y - 18, a, 340, 0xbfe0ff);
        s.blast({
          x: e.x, y: e.y, radius: 42, tex: 'fx_ring', tint: 0xbfe0ff,
          dmg: s.atkPower() * (0.9 + 0.25 * lv),
        });
        from = { x: e.x, y: e.y };
        prev = e;
      }
      s.cameras.main.flash(50, 190, 225, 255);
    },
  },
  meteorstorm: {
    name: '隕石風暴', icon: '☄', kind: 'active', max: 3, cd: 8500,
    job: 'wizard', tier: 3, req: { key: 'meteor', lv: 2 },
    desc: lv => `連續落下 ${2 + lv} 顆隕石，每顆 ${Math.round((1.0 + 0.28 * lv) * 100)}% 攻擊`,
    cast: (s, lv) => {
      const n = 2 + lv;
      for (let i = 0; i < n; i++) {
        s.time.delayedCall(i * 200, () => {
          const t = s.nearestEnemy(700);
          const x = t ? t.x + Math.random() * 80 - 40 : s.player.x + Math.random() * 200 - 100;
          const y = t ? t.y + Math.random() * 80 - 40 : s.player.y + Math.random() * 200 - 100;
          s.fx.decal(x, y, 120, 0x5a2a10);
          s.blast({
            x, y, radius: 120, tex: 'fx_ring', tint: 0xff7a3a, knock: 100,
            dmg: s.atkPower() * (2.0 + 0.6 * lv),
          });
          s.cameras.main.shake(90, 0.008);
        });
      }
    },
  },

  // ───── 牧師 ─────
  divinewrath: {
    name: '神恩', icon: '✧', kind: 'active', max: 4, cd: 4200,
    job: 'healer', tier: 2, req: { key: 'smite', lv: 3 },
    desc: lv => `減傷 ${2 + lv}% HP，並對最強敵人降下聖光 ${Math.round((1.8 + 0.5 * lv) * 100)}%`,
    cast: (s, lv) => {
      s.heal((2 + lv) / 100);
      s.fx.aura(s.player, 110, 0xfff3c4);
      const e = s.nearestEnemy(760);
      if (!e) return;
      const a = Math.atan2(e.y - s.player.y, e.x - s.player.x);
      s.fx.beam(s.player.x, s.player.y - 18, a, 500, 0xfff3c4);
      s.fx.pillar(e.x, e.y + 8, 0xfff3c4, 1.2);
      s.blast({
        x: e.x, y: e.y, radius: 85, tex: 'fx_ring', tint: 0xfff3c4,
        dmg: s.atkPower() * (1.8 + 0.5 * lv),
      });
    },
  },
  resurrect: {
    name: '聖盾', icon: '☩', kind: 'active', max: 2, cd: 14000,
    job: 'healer', tier: 3, req: { key: 'ascend', lv: 1 },
    desc: lv => `減傷 ${30 + 8 * lv}% HP，並獲得 ${(1.6 + 0.4 * lv).toFixed(1)} 秒減傷 70%`,
    cast: (s, lv) => {
      s.heal((30 + 8 * lv) / 100);
      s.buffStat('def', 0.70, 1600 + 400 * lv);
      s.fx.pillar(s.player.x, s.player.y + 20, 0xfff8d0, 1.9);
      s.fx.aura(s.player, 230, 0xfff8d0, 1200);
      s.blast({
        radius: 230, tex: 'fx_ring', tint: 0xfff8d0, knock: 120,
        dmg: s.atkPower() * 2.0,
      });
      s.cameras.main.flash(240, 255, 255, 230);
    },
  },

  //  共用被動（所有職業都會抽到）
  // ══════════════════════════════════════════════════════════
  might: {
    name: '力量', icon: '⚔', kind: 'passive', max: 5, tier: 1,
    desc: lv => `攻擊力 +${10 * lv}%`,
    add: (m, lv) => { m.atkPct += 0.10 * lv; },
  },
  haste: {
    name: '迅捷', icon: '⚡', kind: 'passive', max: 5, tier: 1,
    desc: lv => `技能冷卻 -${6 * lv}%`,
    add: (m, lv) => { m.cdPct += 0.06 * lv; },
  },
  vital: {
    name: '體魄', icon: '❤', kind: 'passive', max: 5, tier: 1,
    desc: lv => `最大生命 +${12 * lv}%`,
    add: (m, lv) => { m.hpPct += 0.12 * lv; },
  },
  swift: {
    name: '疾行', icon: '👟', kind: 'passive', max: 5, tier: 1,
    desc: lv => `移動速度 +${6 * lv}%`,
    add: (m, lv) => { m.spdPct += 0.06 * lv; },
  },
  magnet: {
    name: '磁力', icon: '🧲', kind: 'passive', max: 3, tier: 1,
    desc: lv => `吸取範圍 +${45 * lv}%`,
    add: (m, lv) => { m.pickPct += 0.45 * lv; },
  },
  crit: {
    name: '爆擊', icon: '💢', kind: 'passive', max: 5, tier: 1,
    desc: lv => `爆擊率 +${6 * lv}%，爆擊造成 200% 傷害`,
    add: (m, lv) => { m.crit += 0.06 * lv; },
  },
  armor: {
    name: '護甲', icon: '🛡', kind: 'passive', max: 5, tier: 1,
    desc: lv => `受到傷害 -${6 * lv}%`,
    add: (m, lv) => { m.defPct += 0.06 * lv; },
  },

  // ═══════════════════════════════════════════════════════════
  //  武器進化：基礎攻擊滿級後的升級版
  //  replaces → 學到時把舊技能從 owned 移除，攻擊方式整個換掉（視覺上看得見的成長）
  // ═══════════════════════════════════════════════════════════

  evoSlash: {
    name: '劍氣斬', icon: '🌪', kind: 'active', max: 1, cd: 520, job: 'swordsman', tier: 2,
    req: { key: 'slash', lv: 4 }, replaces: 'slash',
    desc: () => '斬擊進化：更快、更遠的劍氣扇形',
    cast: s => s.meleeArc({ range: 150, arc: 2.1, knock: 90, dmg: s.atkPower() * 2.1 }),
  },

  evoCrush: {
    name: '崩山斧', icon: '⛰', kind: 'active', max: 1, cd: 900, job: 'warrior', tier: 2,
    req: { key: 'crush', lv: 4 }, replaces: 'crush',
    desc: () => '重擊進化：更大範圍、更強撀退',
    cast: s => s.meleeArc({ range: 175, arc: 2.4, knock: 120, dmg: s.atkPower() * 3.2 }),
  },

  evoArrow: {
    name: '追魂箭', icon: '🏹', kind: 'active', max: 1, cd: 380, job: 'archer', tier: 2,
    req: { key: 'arrow', lv: 4 }, replaces: 'arrow',
    desc: () => '射擊進化：三矢齊發且可貫穿兩人',
    cast: s => {
      for (let i = -1; i <= 1; i++) {
        s.fireShot({ angle: s.aimAngle() + i * 0.16, dmg: s.atkPower() * 1.1, pierce: 2, tex: 'shot_arrow' });
      }
    },
  },

  evoThrow: {
    name: '毒牙飛刀', icon: '🗡', kind: 'active', max: 1, cd: 460, job: 'hunter', tier: 2,
    req: { key: 'throw', lv: 4 }, replaces: 'throw',
    desc: () => '飛刀進化：穿透且令敵人減速',
    cast: s => s.fireShot({
      dmg: s.atkPower() * 1.6, pierce: 3, tex: 'shot_spear',
      slow: 0.45, slowMs: 1600, tint: 0xa8ff9b,
    }),
  },

  evoBolt: {
    name: '秘法光束', icon: '✧', kind: 'active', max: 1, cd: 520, job: 'wizard', tier: 2,
    req: { key: 'bolt', lv: 4 }, replaces: 'bolt',
    desc: () => '魔彈進化：高速貫穿光束',
    cast: s => s.fireShot({
      dmg: s.atkPower() * 1.9, pierce: 6, tex: 'shot_lance',
      speed: 780, scale: 1.2, tint: 0xc9a8ff,
    }),
  },

  evoSmite: {
    name: '神罰', icon: '⚡', kind: 'active', max: 1, cd: 760, job: 'healer', tier: 2,
    req: { key: 'smite', lv: 4 }, replaces: 'smite',
    desc: () => '聖光進化：更大的神聖爆發',
    cast: s => s.blast({ radius: 145, dmg: s.atkPower() * 1.7, tint: 0xfff0b0 }),
  },

  // ═══════════════════════════════════════════════════════════
  //  上級職業專屬技能（升職時免費贈送）
  //  job 寫的是「上級職業」的 key，所以基礎職業永遠抽不到。
  // ═══════════════════════════════════════════════════════════

  sigBlade: {
    name: '裂空斬', icon: '⚔', kind: 'active', max: 4, cd: 2300, job: 'swordmaster', tier: 1,
    desc: lv => `巨型扇形斬　傷害 ${(2 + 0.6 * lv).toFixed(1)} 倍　撀退 240`,
    cast: (s, lv) => s.meleeArc({
      range: 160 + 16 * lv, arc: 2.3, knock: 120,
      dmg: s.atkPower() * (2 + 0.6 * lv),
    }),
  },

  sigRage: {
    name: '血怒', icon: '🩸', kind: 'active', max: 4, cd: 15000, job: 'berserker', tier: 1,
    desc: lv => `9 秒攻擊 +${40 + 10 * lv}%、減傷 25%，並減傷 ${8 + 2 * lv}% 生命`,
    cast: (s, lv) => {
      s.buffStat('atk', 0.40 + 0.10 * lv, 9000);
      s.buffStat('def', 0.25, 9000);
      s.heal(0.08 + 0.02 * lv);
      s.fx.aura(s.player, 150, 0xff7a8a, 900);
    },
  },

  sigArrow: {
    name: '貫日箭', icon: '🏹', kind: 'active', max: 4, cd: 1900, job: 'deadeye', tier: 1,
    desc: lv => `高速貫穿箭　傷害 ${(3 + 0.8 * lv).toFixed(1)} 倍　無限穿透`,
    cast: (s, lv) => {
      s.fireShot({ dmg: s.atkPower() * (3 + 0.8 * lv), tex: 'shot_lance', pierce: 99, speed: 900, scale: 1.4, tint: 0xa8ffd0 });
      s.fx.chips(s.player.x, s.player.y, 6, 0xa8ffd0);
    },
  },

  sigBeast: {
    name: '獸群撕咬', icon: '🐺', kind: 'active', max: 4, cd: 3000, job: 'beastmaster', tier: 1,
    desc: lv => `召喚獸群撕咬　傷害 ${(1.6 + 0.4 * lv).toFixed(1)} 倍　半徑 ${190 + 18 * lv}`,
    cast: (s, lv) => {
      s.blast({ radius: 190 + 18 * lv, dmg: s.atkPower() * (1.6 + 0.4 * lv), knock: 160, tint: 0xffd24d });
      s.fx.aura(s.player, 190, 0xffd24d, 600);
    },
  },

  sigMeteor: {
    name: '星隕', icon: '☄', kind: 'active', max: 4, cd: 4200, job: 'archmage', tier: 1,
    desc: lv => `召落 4 顆隕石　每顆 ${(0.85 + 0.18 * lv).toFixed(2)} 倍`,
    cast: (s, lv) => {
      for (let i = 0; i < 4; i++) {
        s.time.delayedCall(i * 130, () => {
          const a = Math.random() * Math.PI * 2;
          const r = 90 + Math.random() * 170;
          const x = s.player.x + Math.cos(a) * r;
          const y = s.player.y + Math.sin(a) * r;
          s.fx.pillar(x, y, 0xffc27a, 0.9);
          s.blast({ x, y, radius: 80, dmg: s.atkPower() * (0.85 + 0.18 * lv), tint: 0xffc27a });
        });
      }
    },
  },

  sigSanct: {
    name: '聖域', icon: '✧', kind: 'active', max: 4, cd: 12000, job: 'saint', tier: 1,
    desc: lv => `減傷 ${12 + 3 * lv}% 生命並減傷 30%，持續灼傷周圍敵人`,
    cast: (s, lv) => {
      s.heal(0.12 + 0.03 * lv);
      s.buffStat('def', 0.30, 6000);
      s.blast({ radius: 170, dmg: s.atkPower() * 0.8, dot: s.atkPower() * 0.35, dotMs: 4000, tint: 0xfff0b0 });
      s.fx.ring(s.player.x, s.player.y, 170, 0xfff0b0);
    },
  },
};

// ── 升級時抽 3 個選項（會檢查前置條件）────────────────────────
// maxTier：熟練度解鎖到第幾代（1 只出 Tier1，2 含 Tier2，3 含 Tier3）。
// 注意：這裡只限制「可以抽到什麼」，唔限制「學生揀邊個」——自由選擇是 survivor 的核心。
// job 可以是字串（單一職業）或陣列（classChain：基礎 + 歷次晉升）。
// 只會抽到「這個職業鏈」的技能 + 通用被動，所以基礎職業永遠拿不到上級技能。
// 進化前置可以是一條，也可以是幾條一起要（例如「斬擊滿級 + 力量 Lv3」）
function reqMet(owned, req) {
  const list = Array.isArray(req) ? req : [req];
  return list.every(r => (owned[r.key] || 0) >= r.lv);
}

export function rollChoices(job, owned, n = 3, maxTier = 3, rand = Math.random) {
  const shared = new Set(SHARED_POOL);
  const allowed = new Set(Array.isArray(job) ? job : [job]);

  const pool = Object.keys(SKILLS).filter(k => {
    const d = SKILLS[k];
    if (!allowed.has(d.job) && !shared.has(k)) return false;   // 不是這職業鏈的技能
    if ((d.tier || 1) > maxTier) return false;           // 熟練度未解鎖這個世代
    if ((owned[k] || 0) >= d.max) return false;          // 已滿級
    if (d.req && !reqMet(owned, d.req)) return false;   // 前置未達
    return true;
  });

  // 權重袋：本職技能 > 共用被動；已投資過的 ×3（build 才會成形）
  const bagOf = list => {
    const bag = [];
    for (const k of list) {
      const d = SKILLS[k];
      let w = d.tier === 1 ? 3 : 2;
      // 進化卡加權：練到 Lv4 就應該很快見到，不應該等到天荒地老。
      // 不加權的話，滿級技能的 ×3 權重會完全淹沒進化卡（實測只有 10% 出現）。
      if (d.replaces) w *= 3.5;
      if (!shared.has(k)) w *= 2;
      if ((owned[k] || 0) > 0) w *= 3;
      for (let i = 0; i < w; i++) bag.push(k);
    }
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    return bag;
  };

  const jobKeys = pool.filter(k => !shared.has(k));
  const sharedKeys = pool.filter(k => shared.has(k));

  const taken = [];
  const take = (list, count) => {
    for (const k of bagOf(list)) {
      if (taken.length >= n) return;
      if (count !== undefined && taken.filter(t => list.includes(t)).length >= count) return;
      if (!taken.includes(k)) taken.push(k);
    }
  };

  // 終極技能一解鎖就保證出現（做成里程碑，不是抽獎）
  take(jobKeys.filter(k => SKILLS[k].tier === 3), 1);
  // 保證至少 2 張本職卡，否則本職技能永遠不夠級，T2/T3 解不開
  take(jobKeys, 2);
  take(sharedKeys);
  take(jobKeys);          // 補位：共用被動不夠時用本職填

  const out = taken.map(k => ({ key: k, lv: (owned[k] || 0) + 1 }));
  if (out.length === 0) out.push({ key: '__heal', lv: 1 });   // 全部滿級時保底

  // 稀有金卡：8% 機率其中一張直接升 2 級（唔會出現在保底減傷卡）
  if (out.length && Math.random() < 0.08) {
    const pool2 = out.filter(c => c.key !== '__heal' && SKILLS[c.key] && c.lv < SKILLS[c.key].max);
    if (pool2.length) pool2[(Math.random() * pool2.length) | 0].rare = true;
  }

  return out;
}

// 把八段職業的專屬技能併入技能表（gift 由升職直接發放，max:1 所以不會再抽到）
Object.assign(SKILLS, CAREER_SKILLS);