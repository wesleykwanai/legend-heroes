// ══════════════════════════════════════════════════════════════
//  霧門：通往「試煉之間」的入口。
//  兩種出現方式（用戶選 B + E）：
//    B 定時開關：每隔 52–72 秒在玩家附近開一道，存在 15 秒
//    E 稀有掉落：每隔 30–45 秒揀一隻活著的怪上身染上霧氣（頭上有霧環），
//                打死牠 → 原地開一道霧門
//  走入霧門 → 暫停本局 → 開 StoneRoom（試煉之間：5 題，答對 3 = 全部技能 +1）
// ══════════════════════════════════════════════════════════════
import { WORLD } from '../data/config.js';
import { hud } from '../ui/hud.js';

const LIFE = 15000;                  // 霧門存在 15 秒
const ENTER_R = 96;                  // 進入半徑（覆蓋整個霧門圖：120×143）
const ENTER_CY = -40;                // 判定點在門錨點（底）對上 40px = 圖的中央
const GAP_MS = [52000, 72000];       // B：定時開關
const BEARER_MS = [30000, 45000];    // E：稀有掉落間隔
const MIN_DIST = 240, MAX_DIST = 620;

function makeTexture(scene) {
  if (scene.textures.exists('mist_ring')) return;
  const S = 72, c = S / 2;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  for (let i = 6; i >= 1; i--) {
    g.lineStyle(2, 0xbfe9ff, 0.10 + (6 - i) * 0.06);
    g.strokeCircle(c, c, (c - 3) * (i / 6));
  }
  g.generateTexture('mist_ring', S, S);
  g.destroy();
}

export class MistGate {
  constructor(scene) {
    this.s = scene;
    this.cur = null;      // { spr, born, x, y }
    this.busy = false;
    this.gap = Phaser.Math.Between(GAP_MS[0], GAP_MS[1]);
    this.bearerIn = Phaser.Math.Between(BEARER_MS[0], BEARER_MS[1]);
    this.bearer = null;
    makeTexture(scene);

    // 引路標記：牌 «試煉之間» + 外圍一個指向入口的箭頭（文字方向固定，只有箭頭轉）
    const badge = scene.add.container(0, 0).setDepth(999997).setVisible(false);
    const disc = scene.add.graphics();
    disc.fillStyle(0x0b2030, 0.92); disc.lineStyle(2, 0xbfe9ff, 0.95);
    disc.fillRoundedRect(-36, -14, 72, 28, 14); disc.strokeRoundedRect(-36, -14, 72, 28, 14);
    const label = scene.add.text(0, 0, '試煉之間', {
      fontFamily: 'system-ui, "Microsoft JhengHei", sans-serif',
      fontSize: '12px', color: '#dff3ff', fontStyle: 'bold',
    }).setOrigin(0.5);
    const chev = scene.add.graphics();
    chev.lineStyle(4, 0xbfe9ff, 0.95);
    chev.beginPath(); chev.moveTo(-5, -7); chev.lineTo(5, 0); chev.lineTo(-5, 7); chev.strokePath();
    chev.setPosition(47, 0);
    badge.add([disc, label, chev]);
    this.arrow = badge;
    this.chev = chev;
  }

  update() {
    const s = this.s;
    if (!s.player || !s.player.active || this.busy) return;
    const dt = Math.min(200, s.game.loop.delta || 16);

    // B：定時開關
    if (!this.cur) {
      this.gap -= dt;
      if (this.gap <= 0) {
        this.gap = Phaser.Math.Between(GAP_MS[0], GAP_MS[1]);
        if (s.running) this.spawn();
      }
    }

    // E：揀一隻怪上身（未有人選中、未死）
    if (!this.bearer || !this.bearer.active || this.bearer.hp <= 0) {
      if (this.bearer && (!this.bearer.active || this.bearer.hp <= 0)) {
        // 霧行者死亡 → 原地開門
        const bx = this.bearer.x, by = this.bearer.y;
        this.bearer = null;
        this.bearerIn = Phaser.Math.Between(BEARER_MS[0], BEARER_MS[1]);
        if (s.running && !this.cur) this.spawn(bx, by, '霧行者倒下了 —— 「試煉之間」的入口開在牠倒下的地方');
      } else {
        this.bearerIn -= dt;
        if (this.bearerIn <= 0 && s.running) this.markBearer();
      }
    }

    if (this.bearer?.mistRing) this.bearer.mistRing.setPosition(this.bearer.x, this.bearer.y);

    if (!this.cur) { this.arrow.setVisible(false); return; }

    const age = s.time.now - this.cur.born;
    const left = LIFE - age;
    if (left <= 0) { this.vanish(); return; }
    if (left < 2000) this.cur.spr.setAlpha(0.35 + 0.65 * Math.abs(Math.sin(s.time.now / 110)));

    if (s.running) {
      // swift3: 判定用圖的中央 + 大圈，玩家行到去「視覺上入咗門」就一定觸發
      const d = Phaser.Math.Distance.Between(this.cur.x, this.cur.y + ENTER_CY, s.player.x, s.player.y);
      const ang = Phaser.Math.Angle.Between(s.player.x, s.player.y, this.cur.x, this.cur.y);
      // 標記黏在角色頭上跟住走；只有外圍箭頭會轉向霧門
      this.arrow.setPosition(s.player.x, s.player.y - 104).setVisible(d > ENTER_R);
      this.chev.setRotation(ang);
      this.arrow.setScale(1 + 0.08 * Math.sin(s.time.now / 150));
      if (d < ENTER_R) this.enter();
    }
  }

  /** 揀一隻普通怪做「霧行者」（身上有霧） */
  markBearer() {
    const s = this.s;
    const list = (s.enemies?.getChildren() || []).filter(e => e.active && e.visible && e !== this.bearer && !e.isBoss);
    if (!list.length) { this.bearerIn = 6000; return; }
    const e = list[Phaser.Math.Between(0, list.length - 1)];
    this.bearer = e;
    this.bearerIn = Phaser.Math.Between(BEARER_MS[0], BEARER_MS[1]);
    if (s.textures.exists('mist_ring')) {
      const ring = s.add.image(e.x, e.y, 'mist_ring').setDepth(e.depth + 1).setAlpha(0.75).setScale(0.9);
      e.once('destroy', () => ring.destroy());
      e.mistRing = ring;
    }
    e.setTint(0xbfe9ff);
  }

  spawn(x, y, msg) {
    const s = this.s;
    if (this.cur) return;
    if (x == null) {
      const p = s.player;
      const a = Math.random() * Math.PI * 2;
      const r = Phaser.Math.Between(MIN_DIST, MAX_DIST);
      x = Phaser.Math.Clamp(p.x + Math.cos(a) * r, 200, WORLD.w - 200);
      y = Phaser.Math.Clamp(p.y + Math.sin(a) * r, 200, WORLD.h - 200);
    }
    const anim = s.anims.exists('pfx_portal');
    const spr = anim
      ? s.add.sprite(x, y, 'pfx_portal').setOrigin(0.5, 0.92).setDepth(3).play({ key: 'pfx_portal', repeat: -1 })
      : s.add.image(x, y, 'mist_ring').setDepth(3);
    spr.setScale(0.4).setAlpha(0);
    s.tweens.add({ targets: spr, alpha: 1, scale: anim ? 1.05 : 1.4, duration: 420, ease: 'Back.out' });
    this.cur = { spr, born: s.time.now, x, y };
    hud.toast(msg || '「試煉之間」的入口出現了！走入去接受試煉', 2400);
  }

  vanish() {
    const s = this.s, spr = this.cur.spr;
    this.cur = null;
    this.arrow.setVisible(false);
    s.tweens.add({ targets: spr, alpha: 0, scale: 0.2, duration: 280, onComplete: () => spr.destroy() });
  }

  enter() {
    if (this.busy || !this.cur) return;
    this.busy = true;
    const s = this.s;
    const spr = this.cur.spr;
    this.cur = null;
    this.arrow.setVisible(false);

    s.running = false;
    s.player.setVelocity(0, 0);
    if (s.stick) s.stick.hide();

    const flash = s.add.rectangle(s.cameras.main.width / 2, s.cameras.main.height / 2, 4000, 4000, 0xbfe9ff, 0)
      .setScrollFactor(0).setDepth(9999999);
    s.tweens.add({ targets: flash, alpha: 1, duration: 300 });
    s.tweens.add({ targets: s.player, alpha: 0.2, scale: 0.4, duration: 340 });
    s.tweens.add({ targets: spr, alpha: 0, duration: 340 });

    s.time.delayedCall(420, () => {
      flash.destroy();
      spr.destroy();
      s.player.setAlpha(1).setScale(1);
      s.scene.pause();
      s.scene.launch('StoneRoom', { game: s });
      this.busy = false;
    });
  }

  destroy() {
    if (this.cur) { this.cur.spr.destroy(); this.cur = null; }
    if (this.bearer?.mistRing) { this.bearer.mistRing.destroy(); this.bearer.mistRing = null; }
  }
}
