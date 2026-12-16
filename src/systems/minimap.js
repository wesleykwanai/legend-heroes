// ══════════════════════════════════════════════════════════════
//  「迷你地圖」＝子地圖（秘境）：黑洞有機會把你送進另一個完整地圖，
//  打 40–70 秒，其間有小怪、小王同環境機關，打完（或時間到）返原本場。
//  六個秘境任何一張大圖都會隨機遇到 —— 唔對應大圖。
//  每個秘境借用一張現有大圖的地形（mapId），所以唔需要新貼圖。
// ══════════════════════════════════════════════════════════════
import { hud } from '../ui/hud.js';
import { WORLD } from '../data/config.js';

export const REALMS = [
  { id: 'firefly', name: '螢火之林', mapId: 'forest',
    foes: ['wisp', 'sprout', 'beetle'], boss: 'fungus',
    hz: ['dark', 'meteor', 'push'], bad: 0x8ff0a0,
    reward: { kind: 'atk', text: '攻擊 +10%' } },
  { id: 'clock', name: '鐘樓之內', mapId: 'castle',
    foes: ['toy', 'tesla', 'bottle'], boss: 'tesla',
    hz: ['push', 'sweep', 'slow'], bad: 0xffd48a,
    reward: { kind: 'cd', text: '技能冷卻 -15%' } },
  { id: 'lava', name: '熔岩浮台', mapId: 'lava',
    foes: ['wisp', 'brute', 'dragonling'], boss: 'brute',
    hz: ['meteor', 'zones', 'slow'], bad: 0xff7043,
    reward: { kind: 'hp', text: '生命上限 +15%' } },
  { id: 'ice', name: '碎冰湖', mapId: 'ice',
    foes: ['crab', 'bat', 'ghost'], boss: 'ghost',
    hz: ['shove', 'zones', 'slow'], bad: 0x9fd8ff,
    reward: { kind: 'spd', text: '移動速度 +12%' } },
  { id: 'sand', name: '沙之井', mapId: 'desert',
    foes: ['worm', 'terracotta', 'spider'], boss: 'terracotta',
    hz: ['zones', 'dark', 'meteor'], bad: 0xe8cf9a,
    reward: { kind: 'level', text: '立即升一級' } },
  { id: 'library', name: '沉書庫', mapId: 'abyss',
    foes: ['paper', 'ink', 'pot'], boss: 'ink',
    hz: ['pages', 'push', 'slow'], bad: 0xbfa8ff,
    reward: { kind: 'skill', text: '隨機技能 +1 級' } },
];

export function randomRealm() {
  return REALMS[Math.floor(Math.random() * REALMS.length)];
}

/** 秘境環境機關（跑在子地圖場景裡面，世界座標） */
export class SubHazards {
  constructor(scene) {
    this.s = scene;
    this.realm = null;
    this.t = 0;
    this.hz = {};
    this.zones = [];
    this.pages = [];
    this.ov = null;
    this.sweep = null;
    this.parts = [];
  }

  start(realm) {
    this.realm = realm;
    this.t = 0;
    this.hz = {};
    const s = this.s;
    // 進入提示
    hud.toast(`秘境：「${realm.name}」—— 撐 40–70 秒`, 2600);
  }

  update(dt) {
    const r = this.realm;
    if (!r) return;
    this.t += dt;
    for (const k of r.hz) this[`hz_${k}`]?.(dt);
  }

  /** pct = 最大生命百分比（3 = 3%）；用 pct 而唔係固定數，跟進度（生命 300→1000）都一樣痛 */
  hurt(pct) {
    const s = this.s;
    if (s.ms < (this.hurtT || 0)) return;
    this.hurtT = s.ms + 600;
    // ★ SubMapScene.onTouch(e) 只收一個參數（e.atk）；之前傳 (player, {atk}) → e 變咗玩家 sprite，
    //   e.atk undefined → 每次都扣 8。
    const dmg = Math.max(4, Math.round(((s.st && s.st.maxHp) || 300) * pct / 100));
    s.onTouch({ atk: dmg, active: true });
  }

  /** 慢速機關（hz_slow）用：SubMapScene 冇 buffStat，直接查 */
  speedMul() { return this.hz.slowUntil > this.t ? 0.55 : 1; }

  /** 直接搬玩家（Arcade body 要 reset 才會跟） */
  moveTo(x, y) {
    const s = this.s;
    x = Phaser.Math.Clamp(x, 30, WORLD.w - 30);
    y = Phaser.Math.Clamp(y, 30, WORLD.h - 30);
    if (s.player.body?.reset) s.player.body.reset(x, y); else s.player.setPosition(x, y);
  }

  // ── 機關 ──
  hz_dark() {
    const s = this.s;
    if (!this.ov) this.ov = s.add.rectangle(0, 0, 4000, 4000, 0x000000, 0).setScrollFactor(0).setDepth(900000);
    this.ov.setAlpha(Math.max(0, 0.5 + 0.42 * Math.sin(this.t * 1.15)));
  }

  hz_meteor() {
    const s = this.s;
    this.hz.mT = (this.hz.mT ?? 1.5) - 1 / 60;
    if (this.hz.mT > 0) return;
    this.hz.mT = 2.2;
    const a = Math.random() * Math.PI * 2, rr = 60 + Math.random() * 300;
    const x = s.player.x + Math.cos(a) * rr, y = s.player.y + Math.sin(a) * rr;
    const w = s.add.circle(x, y, 62, this.realm.bad, 0.18).setStrokeStyle(3, this.realm.bad, 0.7).setDepth(4);
    s.tweens.add({ targets: w, alpha: 0.5, duration: 500, yoyo: true });
    s.time.delayedCall(850, () => {
      w.destroy();
      if (!this.realm || !s.scene.isActive()) return;
      s.ringFx?.(x, y, 62, this.realm.bad);
      if (Phaser.Math.Distance.Between(x, y, s.player.x, s.player.y) < 62) this.hurt(3);
    });
  }

  hz_push() {
    const s = this.s;
    this.hz.pT = (this.hz.pT ?? 6) - 1 / 60;
    if (this.hz.pT > 0) return;
    this.hz.pT = 9;
    const a = Math.random() * Math.PI * 2;
    this.moveTo(s.player.x + Math.cos(a) * 80, s.player.y + Math.sin(a) * 80);
    s.cameras.main.shake(180, 0.005);
  }

  hz_shove() {
    const s = this.s;
    this.hz.sT = (this.hz.sT ?? 3) - 1 / 60;
    if (this.hz.sT > 0) return;
    this.hz.sT = 3.4;
    const a = Math.random() * Math.PI * 2;
    this.moveTo(s.player.x + Math.cos(a) * 60, s.player.y + Math.sin(a) * 60);
  }

  hz_slow() {
    this.hz.lT = (this.hz.lT ?? 4) - 1 / 60;
    if (this.hz.lT > 0) return;
    this.hz.lT = 5;
    // ★ 舊碼 call s.buffStat() —— SubMapScene 根本冇呢個 method → 3 個秘境（鐘樓/熔岩/碎冰）一入就 crash。
    this.hz.slowUntil = this.t + 2.2;
  }

  hz_zones() {
    const s = this.s;
    this.hz.zT = (this.hz.zT ?? 1) - 1 / 60;
    if (this.hz.zT <= 0) {
      this.hz.zT = 3;
      const a = Math.random() * Math.PI * 2, rr = 80 + Math.random() * 240;
      const x = s.player.x + Math.cos(a) * rr, y = s.player.y + Math.sin(a) * rr;
      const g = s.add.circle(x, y, 58, this.realm.bad, 0.22).setStrokeStyle(2, this.realm.bad, 0.6).setDepth(3);
      this.zones.push({ x, y, r: 58, until: this.t + 2.6, g });
    }
    for (const z of this.zones) {
      if (Phaser.Math.Distance.Between(z.x, z.y, s.player.x, s.player.y) < z.r) this.hurt(2);
      if (this.t > z.until) { z.g.destroy(); z.dead = true; }
    }
    this.zones = this.zones.filter(z => !z.dead);
  }

  hz_sweep() {
    const s = this.s;
    // ★ 舊碼條線以玩家為軸心 → 玩家永遠貼住條線（distance 0）→ 每 0.6 秒必扣血。
    //   改成「以場中央為軸心旋轉的長指針」，離線 >22px 就安全。
    const cx = WORLD.w / 2, cy = WORLD.h / 2;
    const ang = this.t * 1.4, len = Math.max(WORLD.w, WORLD.h);
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const x1 = cx - dx * len, y1 = cy - dy * len, x2 = cx + dx * len, y2 = cy + dy * len;
    if (!this.sweep) this.sweep = s.add.graphics().setDepth(3);
    this.sweep.clear();
    this.sweep.lineStyle(10, this.realm.bad, 0.8);
    this.sweep.beginPath(); this.sweep.moveTo(x1, y1); this.sweep.lineTo(x2, y2); this.sweep.strokePath();
    const dist = Math.abs((s.player.x - x1) * dy - (s.player.y - y1) * dx);
    if (dist < 22) this.hurt(3);
  }

  hz_pages() {
    const s = this.s;
    this.hz.gT = (this.hz.gT ?? 0.6) - 1 / 60;
    if (this.hz.gT > 0) return;
    this.hz.gT = 1.4;
    const y = Phaser.Math.Between(50, 670);
    const g = s.add.rectangle(1400, y, 260, 78, 0x0b1020, 0.86).setScrollFactor(0).setDepth(900001);
    this.pages.push(g);
    s.tweens.add({ targets: g, x: -160, duration: 3600, onComplete: () => g.destroy() });
  }

  destroy() {
    this.ov?.destroy(); this.sweep?.destroy();
    this.zones.forEach(z => z.g?.destroy());
    this.pages.forEach(p => p?.destroy());
    this.zones = []; this.pages = []; this.ov = null; this.sweep = null; this.realm = null;
  }
}

/** 獎勵生效（parent 係原本那個 GameScene） */
export function applyRealmReward(parent, realm) {
  const r = realm.reward;
  if (!parent.miniBonus) parent.miniBonus = { atkPct: 0, cdPct: 0, hpPct: 0, spdPct: 0 };
  if (r.kind === 'atk') parent.miniBonus.atkPct += 0.10;
  else if (r.kind === 'cd') parent.miniBonus.cdPct -= 0.15;
  else if (r.kind === 'hp') parent.miniBonus.hpPct += 0.15;
  else if (r.kind === 'spd') parent.miniBonus.spdPct += 0.12;
  else if (r.kind === 'level') parent.gainXp?.(parent.xpNeedFor(parent.level));
  else if (r.kind === 'skill') {
    const keys = Object.keys(parent.owned || {});
    if (keys.length) {
      const k = keys[Math.floor(Math.random() * keys.length)];
      parent.applySkill(k, (parent.owned[k] || 1) + 1);
    }
  }
  parent.recomputeStats?.();
}
