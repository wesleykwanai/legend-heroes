// ══════════════════════════════════════════════════════════════
//  木箱：所有地圖隨機出現的木箱。
//  走近 → 自動攻擊打中它 → 打開 → 掉 2–12 粒綠色經驗寶石。
//  同場最多 3 個，60 秒後自然消失。
// ══════════════════════════════════════════════════════════════
import { WORLD } from '../data/config.js';

const TEX = 'crate_wood';
const MAX = 3;                 // 同場上限
const LIFE = 60000;            // 存活 60 秒
const SPAWN_MS = [16000, 26000];   // 生成間隔
const HIT_RANGE = 96;          // 打到木箱的距離（= 走近）
const HIT_CD = 480;            // 兩下之間
const HITS_TO_OPEN = 2;        // 打兩下就開

function makeTexture(scene) {
  if (scene.textures.exists(TEX)) return;
  const S = 44;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  g.fillStyle(0x5a3a20, 1); g.fillRect(2, 2, 40, 40);      // 外框
  g.fillStyle(0x8a5a33, 1); g.fillRect(4, 4, 36, 36);      // 板面
  g.fillStyle(0x7a4e2b, 1);
  for (let y = 5; y < 40; y += 9) g.fillRect(4, y, 36, 1);  // 板縫
  g.fillStyle(0x5a3a20, 1); g.fillRect(2, 20, 40, 4);       // 加固條
  g.fillStyle(0xb07a45, 0.5); g.fillRect(4, 4, 36, 2);      // 高光
  g.fillStyle(0xc9b26a, 1);                                 // 金屬釘
  [[6, 6], [34, 6], [6, 34], [34, 34]].forEach(([x, y]) => g.fillRect(x, y, 3, 3));
  g.generateTexture(TEX, S, S);
  g.destroy();
}

export class Crates {
  constructor(scene) {
    this.s = scene;
    this.list = [];
    this.last = scene.time.now;
    this.nextSpawn = Phaser.Math.Between(SPAWN_MS[0], SPAWN_MS[1]);
    makeTexture(scene);
  }

  update() {
    const s = this.s, p = s.player;
    if (!p || !p.active) return;

    const now = s.time.now;
    const dt = Math.min(200, now - this.last);
    this.last = now;

    // 生成
    this.nextSpawn -= dt;
    if (this.nextSpawn <= 0) {
      this.nextSpawn = Phaser.Math.Between(SPAWN_MS[0], SPAWN_MS[1]);
      if (this.list.length < MAX && s.running) this.spawn();
    }

    for (let i = this.list.length - 1; i >= 0; i--) {
      const c = this.list[i];
      const age = now - c.born;

      // 到期自然消失
      if (age > LIFE) { this.remove(i, false); continue; }

      // 最後 8 秒閃
      if (LIFE - age < 8000) {
        c.spr.setAlpha(0.5 + 0.5 * Math.abs(Math.sin(now / 200)));
      }

      // 走近 → 自動攻擊打中
      if (!s.running) continue;
      const d = Phaser.Math.Distance.Between(c.spr.x, c.spr.y, p.x, p.y);
      if (d < HIT_RANGE && now - c.lastHit > HIT_CD) {
        c.lastHit = now;
        c.hits++;
        s.tweens.add({ targets: c.spr, angle: c.hits % 2 ? -7 : 7, duration: 70, yoyo: true });
        if (s.fx) s.fx.burst(c.spr.x, c.spr.y - 10, 3, 0xc9b26a);
        if (c.hits >= HITS_TO_OPEN) this.open(i);
      }
    }
  }

  spawn() {
    const s = this.s, p = s.player;
    let x = 0, y = 0, tries = 0;
    do {
      x = 220 + Math.random() * (WORLD.w - 440);
      y = 220 + Math.random() * (WORLD.h - 440);
      tries++;
    } while (Phaser.Math.Distance.Between(x, y, p.x, p.y) < 180 && tries < 30);

    const spr = s.add.image(x, y, TEX).setDepth(y).setScale(0.45).setAlpha(0);
    s.tweens.add({ targets: spr, alpha: 1, scale: 1, duration: 320, ease: 'Back.out' });
    this.list.push({ spr, born: s.time.now, hits: 0, lastHit: 0 });
  }

  open(i) {
    const s = this.s;
    const c = this.list[i];
    if (!c) return;
    const n = Phaser.Math.Between(2, 12);          // 2–12 粒
    for (let k = 0; k < n; k++) s.dropXp(c.spr.x, c.spr.y, 1);
    if (s.fx) s.fx.burst(c.spr.x, c.spr.y, 14, 0xc9b26a);
    this.remove(i, true);
  }

  remove(i, pop) {
    const s = this.s;
    const c = this.list[i];
    if (!c) return;
    this.list.splice(i, 1);
    s.tweens.add({
      targets: c.spr,
      alpha: 0, scale: pop ? 1.35 : 0.6, duration: pop ? 180 : 420,
      onComplete: () => c.spr.destroy(),
    });
  }

  // 換地圖／重開時清乾淨
  destroy() {
    this.list.forEach(c => c.spr && c.spr.destroy());
    this.list = [];
  }
}
