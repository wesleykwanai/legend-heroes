// ══════════════════════════════════════════════════════════════
//  迷你地圖（秘境）：黑洞吸完之後傳送入去的 20–30 秒小戰場。
//  六個秘境隨機出現在任何一張大圖（唔對應大圖）。
//  每個秘境：3 種環境機關 + 小怪 + 小王 → 打完有永久獎勵（本局有效）。
// ══════════════════════════════════════════════════════════════
import { hud } from '../ui/hud.js';
import { sfx } from './sfx.js';

const R0 = 320;                 // 初始半徑
const BOSS_MIN = 40, BOSS_MAX = 60;   // 小王在 40–60 秒之間出現
const HARD_AT = 70;                  // 70 秒秘境關閉（未打贏就無獎勵返回）

export const REALMS = [
  { id: 'firefly', name: '螢火之林', floor: 0x0e1e14, edge: 0x8ff0a0,
    foes: ['wisp', 'sprout', 'beetle'], boss: 'fungus',
    hz: ['dark', 'meteor', 'push'], bad: 0x8ff0a0,
    reward: { kind: 'atk', text: '攻擊 +10%' } },
  { id: 'clock', name: '鐘樓之內', floor: 0x1a1410, edge: 0xffd48a,
    foes: ['toy', 'tesla', 'bottle'], boss: 'tesla',
    hz: ['push', 'sweep', 'slow'], bad: 0xffd48a,
    reward: { kind: 'cd', text: '技能冷卻 -15%' } },
  { id: 'lava', name: '熔岩浮台', floor: 0x2a0f0a, edge: 0xff9a4d,
    foes: ['wisp', 'brute', 'dragonling'], boss: 'brute',
    hz: ['meteor', 'shrink', 'zones'], bad: 0xff7043,
    reward: { kind: 'hp', text: '生命上限 +15%' } },
  { id: 'ice', name: '碎冰湖', floor: 0x0d1a26, edge: 0x9fd8ff,
    foes: ['crab', 'bat', 'ghost'], boss: 'ghost',
    hz: ['shove', 'zones', 'slow'], bad: 0x9fd8ff,
    reward: { kind: 'spd', text: '移動速度 +12%' } },
  { id: 'sand', name: '沙之井', floor: 0x241c10, edge: 0xe8cf9a,
    foes: ['worm', 'terracotta', 'spider'], boss: 'terracotta',
    hz: ['shrink', 'dark', 'meteor'], bad: 0xe8cf9a,
    reward: { kind: 'level', text: '立即升一級' } },
  { id: 'library', name: '沉書庫', floor: 0x141026, edge: 0xbfa8ff,
    foes: ['paper', 'ink', 'pot'], boss: 'ink',
    hz: ['pages', 'push', 'slow'], bad: 0xbfa8ff,
    reward: { kind: 'skill', text: '隨機技能 +1 級' } },
];

export class MiniArena {
  constructor(scene) {
    this.s = scene;
    this.cur = null;
  }

  enter(id) {
    const s = this.s;
    if (this.cur) return;
    const def = REALMS.find(r => r.id === id) || REALMS[Phaser.Math.Between(0, REALMS.length - 1)];
    const cx = s.player.x, cy = s.player.y;
    const c = {
      def, t: 0, cx, cy, r: R0,
      nextSpawn: 0.5, spawned: 0, boss: null,
      bossAt: Phaser.Math.Between(BOSS_MIN, BOSS_MAX) * 1, hardAt: HARD_AT,
      zones: [], warns: [], hz: {}, hurtT: 0, sweepG: null, ov: null, pages: [],
    };
    this.cur = c;

    // 清場：現有怪物／子彈全部收走（唔計經驗）
    (s.enemies?.getChildren() || []).forEach(e => {
      if (!e.active) return;
      e.setActive(false).setVisible(false);
      if (e.body) e.body.enable = false;
    });
    (s.bullets?.getChildren?.() || []).forEach(b => { if (b.active) { b.setActive(false).setVisible(false); if (b.body) b.body.enable = false; } });

    c.floor = s.add.ellipse(cx, cy, R0 * 2, R0 * 2, def.floor, 0.94).setDepth(1);
    c.ring = s.add.circle(cx, cy, R0).setStrokeStyle(7, def.edge, 0.85).setDepth(2);

    s.cameras.main.flash(260, 255, 255, 255);
    sfx.boss?.();
    hud.toast(`秘境：「${def.name}」—— 守住，打退小王`, 2600);
  }

  hurt(dmg) {
    const s = this.s;
    if (s.ms < this.cur.hurtT) return;
    this.cur.hurtT = s.ms + 600;
    s.onTouch(s.player, { atk: dmg, active: true });
  }

  update(dt) {
    const s = this.s, c = this.cur;
    if (!c) return;
    c.t += dt;

    // 主角唔可以走出秘境
    const dx = s.player.x - c.cx, dy = s.player.y - c.cy;
    const d = Math.hypot(dx, dy);
    if (d > c.r) {
      const k = c.r / d;
      s.player.x = c.cx + dx * k;
      s.player.y = c.cy + dy * k;
      this.hurt(4);
    }

    // 出小怪
    if (c.t >= c.nextSpawn && c.spawned < 26) {
      c.nextSpawn = c.t + 1.5;
      c.spawned++;
      const a = Math.random() * Math.PI * 2, rr = c.r * 0.8;
      const id = c.def.foes[Phaser.Math.Between(0, c.def.foes.length - 1)];
      s.spawnEnemy(id, c.cx + Math.cos(a) * rr, c.cy + Math.sin(a) * rr);
    }

    // 出小王
    if (!c.boss && c.t >= c.bossAt) {
      const a = Math.random() * Math.PI * 2;
      c.boss = s.spawnEnemy(c.def.boss, c.cx + Math.cos(a) * c.r * 0.6, c.cy + Math.sin(a) * c.r * 0.6, true);
      hud.toast('小王出現了！', 1600);
    }
    if (c.boss && (!c.boss.active || c.boss.hp <= 0)) { this.finish(true); return; }
    if (c.t >= c.hardAt) { hud.toast('秘境崩塌了，返回原地（無獎勵）', 2200); this.finish(false); return; }

    for (const k of c.def.hz) this[`hz_${k}`]?.(c, dt);
  }

  // ── 環境機關 ────────────────────────────────
  hz_dark(c) {
    const s = this.s;
    if (!c.ov) c.ov = s.add.rectangle(0, 0, 4000, 4000, 0x000000, 0).setScrollFactor(0).setDepth(900000);
    const a = 0.55 + 0.4 * Math.sin(c.t * 1.15);
    c.ov.setAlpha(Math.max(0, a));
  }

  hz_meteor(c) {
    const s = this.s;
    c.hz.meteorT = (c.hz.meteorT ?? 1.5) - 1 / 60;
    if (c.hz.meteorT <= 0) {
      c.hz.meteorT = 2.2;
      const a = Math.random() * Math.PI * 2, rr = Math.random() * c.r * 0.85;
      const x = c.cx + Math.cos(a) * rr, y = c.cy + Math.sin(a) * rr;
      const w = s.add.circle(x, y, 62, c.def.bad, 0.18).setStrokeStyle(3, c.def.bad, 0.7).setDepth(4);
      s.tweens.add({ targets: w, alpha: 0.5, duration: 500, yoyo: true });
      s.time.delayedCall(850, () => {
        w.destroy();
        if (!this.cur) return;
        s.ringFx?.(x, y, 62, c.def.bad);
        if (Phaser.Math.Distance.Between(x, y, s.player.x, s.player.y) < 62) this.hurt(10);
      });
    }
  }

  hz_push(c) {
    const s = this.s;
    c.hz.pushT = (c.hz.pushT ?? 6) - 1 / 60;
    if (c.hz.pushT <= 0) {
      c.hz.pushT = 9;
      const a = Math.atan2(s.player.y - c.cy, s.player.x - c.cx) || 0;
      const nx = s.player.x + Math.cos(a) * 70, ny = s.player.y + Math.sin(a) * 70;
      s.player.x = Math.min(c.cx + c.r, Math.max(c.cx - c.r, nx));
      s.player.y = Math.min(c.cy + c.r, Math.max(c.cy - c.r, ny));
      s.cameras.main.shake(180, 0.005);
      hud.toast('被震開了！', 1000);
    }
  }

  hz_shove(c) {
    const s = this.s;
    c.hz.shoveT = (c.hz.shoveT ?? 3) - 1 / 60;
    if (c.hz.shoveT <= 0) {
      c.hz.shoveT = 3.4;
      const a = Math.random() * Math.PI * 2;
      s.player.x += Math.cos(a) * 55; s.player.y += Math.sin(a) * 55;
    }
  }

  hz_slow(c) {
    const s = this.s;
    c.hz.slowT = (c.hz.slowT ?? 4) - 1 / 60;
    if (c.hz.slowT <= 0) {
      c.hz.slowT = 5;
      s.buffStat('spd', -0.45, 2200);
    }
  }

  hz_shrink(c) {
    c.r = Math.max(R0 * 0.55, R0 - c.t * 6);
    c.ring.setRadius(c.r);
  }

  hz_sweep(c) {
    const s = this.s;
    if (!c.sweepG) c.sweepG = s.add.graphics().setDepth(3);
    const ang = c.t * 2.1;
    const x2 = c.cx + Math.cos(ang) * c.r, y2 = c.cy + Math.sin(ang) * c.r;
    c.sweepG.clear();
    c.sweepG.lineStyle(10, c.def.bad, 0.8);
    c.sweepG.beginPath(); c.sweepG.moveTo(c.cx, c.cy); c.sweepG.lineTo(x2, y2); c.sweepG.strokePath();
    // 距離線段
    const px = s.player.x, py = s.player.y;
    const vx = x2 - c.cx, vy = y2 - c.cy;
    const t = Math.max(0, Math.min(1, ((px - c.cx) * vx + (py - c.cy) * vy) / (vx * vx + vy * vy)));
    const qx = c.cx + vx * t, qy = c.cy + vy * t;
    if (Math.hypot(px - qx, py - qy) < 20) this.hurt(10);
  }

  hz_zones(c) {
    const s = this.s;
    c.hz.zoneT = (c.hz.zoneT ?? 1) - 1 / 60;
    if (c.hz.zoneT <= 0) {
      c.hz.zoneT = 3;
      const a = Math.random() * Math.PI * 2, rr = Math.random() * c.r * 0.7;
      const x = c.cx + Math.cos(a) * rr, y = c.cy + Math.sin(a) * rr;
      const g = s.add.circle(x, y, 58, c.def.bad, 0.22).setStrokeStyle(2, c.def.bad, 0.6).setDepth(3);
      c.zones.push({ x, y, r: 58, until: c.t + 2.6, g });
    }
    for (const z of c.zones) {
      if (Phaser.Math.Distance.Between(z.x, z.y, s.player.x, s.player.y) < z.r) this.hurt(6);
      if (c.t > z.until) { z.g.destroy(); z.dead = true; }
    }
    c.zones = c.zones.filter(z => !z.dead);
  }

  hz_pages(c) {
    const s = this.s;
    c.hz.pageT = (c.hz.pageT ?? 0.6) - 1 / 60;
    if (c.hz.pageT <= 0) {
      c.hz.pageT = 1.4;
      const y = Phaser.Math.Between(50, 670);
      const g = s.add.rectangle(1400, y, 260, 78, 0x0b1020, 0.86).setScrollFactor(0).setDepth(900001);
      c.pages.push(g);
      s.tweens.add({ targets: g, x: -160, duration: 3600, onComplete: () => g.destroy() });
    }
    c.pages = c.pages.filter(p => p.active);
  }

  // ── 完場 ────────────────────────────────
  finish(win) {
    const s = this.s, c = this.cur;
    if (!c) return;
    this.cur = null;

    c.floor?.destroy(); c.ring?.destroy(); c.ov?.destroy(); c.sweepG?.destroy();
    c.zones.forEach(z => z.g?.destroy());
    c.pages.forEach(p => p?.destroy());
    (s.enemies?.getChildren() || []).forEach(e => {
      if (!e.active) return;
      e.setActive(false).setVisible(false);
      if (e.body) e.body.enable = false;
    });

    if (!win) return;

    const r = c.def.reward;
    if (!s.miniBonus) s.miniBonus = { atkPct: 0, cdPct: 0, hpPct: 0, spdPct: 0 };
    if (r.kind === 'atk') s.miniBonus.atkPct += 0.10;
    else if (r.kind === 'cd') s.miniBonus.cdPct -= 0.15;
    else if (r.kind === 'hp') s.miniBonus.hpPct += 0.15;
    else if (r.kind === 'spd') s.miniBonus.spdPct += 0.12;
    else if (r.kind === 'level') { s.gainXp?.(s.xpNeedFor(s.level)); }
    else if (r.kind === 'skill') {
      const keys = Object.keys(s.owned || {});
      if (keys.length) {
        const k = keys[Phaser.Math.Between(0, keys.length - 1)];
        s.applySkill(k, (s.owned[k] || 1) + 1);
      }
    }
    s.recomputeStats?.();
    s.cameras.main.flash(240, 200, 255, 220);
    hud.toast(`秘境通過！獎勵：${r.text}`, 2600);
  }
}
