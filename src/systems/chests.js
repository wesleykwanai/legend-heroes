// ══════════════════════════════════════════════════════════════
//  地圖木箱：隨機出現在附近，行近按 E 或點擊開箱 → 隨機獎勵。
//  （不進入任何場景，即開即拿）
// ══════════════════════════════════════════════════════════════
import { hud } from '../ui/hud.js';
import { sfx } from './sfx.js';
import { SKILLS } from '../data/skills.js';
import { WORLD } from '../data/config.js';
import { pfx } from './pfx.js';

const TEX = 'chest_wood';
const TEX_OPEN = 'chest_wood_open';
const MAX_ALIVE = 2;
const LIFE = 60000;
const RARE_MS = [26000, 42000];
const NEAR = 78;

function block(g, x, y, w, h, color) { g.fillStyle(color, 1); g.fillRect(x, y, w, h); }

function makeTextures(scene) {
  if (!scene.textures.exists(TEX)) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    block(g, 2, 12, 36, 18, 0x7c4f2c);      // 箱身
    block(g, 4, 15, 32, 12, 0x8f5c33);
    block(g, 2, 2, 36, 11, 0xa06a3c);       // 蓋
    block(g, 4, 4, 32, 7, 0xb87a45);
    block(g, 2, 11, 36, 3, 0xd8b455);       // 金屬帶
    block(g, 16, 2, 8, 28, 0xd8b455);
    block(g, 16, 2, 4, 28, 0xb8933f);
    block(g, 17, 15, 6, 7, 0xf2d98a);       // 鎖
    block(g, 19, 18, 2, 3, 0x2a1e10);
    g.lineStyle(1, 0x2a1e10, 1).strokeRect(2, 2, 36, 28);
    g.generateTexture(TEX, 40, 32);
    g.destroy();
  }
  if (!scene.textures.exists(TEX_OPEN)) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    block(g, 2, 14, 36, 16, 0x7c4f2c);
    block(g, 4, 17, 32, 10, 0x8f5c33);
    block(g, 3, 2, 34, 7, 0x6b4526);         // 蓋向後翻
    block(g, 6, 14, 28, 4, 0xffe9a8);        // 箱口金光
    g.lineStyle(1, 0x2a1e10, 1).strokeRect(2, 14, 36, 16);
    g.generateTexture(TEX_OPEN, 40, 32);
    g.destroy();
  }
}

export class Chests {
  constructor(scene) {
    this.s = scene;
    this.list = [];
    this.next = Phaser.Math.Between(12000, 18000);   // 第一隻早少少出
    makeTextures(scene);
  }

  update() {
    const s = this.s;
    if (!s.running || !s.player) return;
    const dt = Math.min(200, s.game.loop.delta || 16);

    for (let i = this.list.length - 1; i >= 0; i--) {
      const c = this.list[i];
      if (s.time.now - c.born > LIFE) {
        s.tweens.add({ targets: c.spr, alpha: 0, duration: 300, onComplete: () => c.spr.destroy() });
        this.list.splice(i, 1);
      }
    }

    this.next -= dt;
    if (this.next <= 0) {
      this.next = Phaser.Math.Between(RARE_MS[0], RARE_MS[1]);
      if (this.list.length < MAX_ALIVE) this.spawn();
    }

    // 行近提示 + E / 點擊開箱
    const near = this.nearest();
    if (this.hint) { this.hint.destroy(); this.hint = null; }
    if (near) {
      this.hint = s.add.text(near.spr.x, near.spr.y - 34, '按 E 開箱', {
        fontFamily: 'system-ui, "Microsoft JhengHei", sans-serif',
        fontSize: '15px', color: '#ffe9a8', stroke: '#000', strokeThickness: 3,
      }).setOrigin(0.5).setDepth(999998);
      if (s.keys && s.keys.e && Phaser.Input.Keyboard.JustDown(s.keys.e)) this.open(near);
    }
  }

  nearest() {
    const s = this.s;
    let best = null, bd = NEAR;
    for (const c of this.list) {
      if (c.done) continue;
      const d = Phaser.Math.Distance.Between(c.spr.x, c.spr.y, s.player.x, s.player.y);
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  }

  spawn() {
    const s = this.s, p = s.player;
    const a = Math.random() * Math.PI * 2;
    const r = Phaser.Math.Between(260, 520);
    const x = Phaser.Math.Clamp(p.x + Math.cos(a) * r, 120, WORLD.w - 120);
    const y = Phaser.Math.Clamp(p.y + Math.sin(a) * r, 120, WORLD.h - 120);

    const spr = s.add.sprite(x, y, TEX).setOrigin(0.5, 0.86).setDepth(3).setScale(0.2).setAlpha(0);
    spr.setInteractive({ useHandCursor: true });
    const c = { spr, born: s.time.now, done: false };
    spr.on('pointerdown', () => {
      const d = Phaser.Math.Distance.Between(spr.x, spr.y, s.player.x, s.player.y);
      if (d < NEAR * 2) this.open(c); else hud.toast('行近啲先開到', 900);
    });
    s.tweens.add({ targets: spr, alpha: 1, scale: 1, duration: 420, ease: 'Back.out' });
    this.list.push(c);
  }

  open(c) {
    if (c.done) return;
    c.done = true;
    const s = this.s;
    c.spr.setTexture(TEX_OPEN);
    if (s.jobKey !== 'gm_might') pfx(s, 'chest', c.spr.x, c.spr.y, { depth: c.spr.y + 1 });
    sfx.gold();
    s.tweens.add({ targets: c.spr, alpha: 0, duration: 500, delay: 400, onComplete: () => c.spr.destroy() });
    this.list = this.list.filter(o => o !== c);

    // ── 隨機獎勵 ──
    const pool = ['heal', 'xp', 'skill', 'heal', 'xp'];
    const pick = pool[(Math.random() * pool.length) | 0];

    if (pick === 'heal') {
      const n = Math.round(s.maxHp * 0.3);
      s.hp = Math.min(s.maxHp, s.hp + n);
      hud.toast(`木箱：回復 ${n} 生命`, 1400);
    } else if (pick === 'xp') {
      s.gainXp(35);
      hud.toast('木箱：+35 經驗', 1400);
    } else {
      const keys = Object.keys(s.owned || {}).filter(k => SKILLS[k] && (s.owned[k] || 1) < (SKILLS[k].max || 5));
      if (!keys.length) { s.gainXp(20); hud.toast('木箱：+20 經驗', 1400); return; }
      const k = keys[(Math.random() * keys.length) | 0];
      const lv = (s.owned[k] || 1) + 1;
      s.applySkill(k, lv);
      hud.toast(`木箱：「${SKILLS[k].name}」升到 ${lv} 級`, 1600);
    }
  }

  clear() {
    this.list.forEach(c => c.spr && c.spr.destroy());
    this.list = [];
    if (this.hint) { this.hint.destroy(); this.hint = null; }
  }
}
