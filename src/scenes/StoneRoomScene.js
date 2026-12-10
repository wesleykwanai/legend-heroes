// ══════════════════════════════════════════════════════════════
//  石室：被黑洞吸進去之後的隨機結果 B。
//  明亮石造小房間，前方一個寶箱。走近寶箱 → 5 條問題。
//  答對 ≥3 = 及格 → 全部已擁有技能 +1 級
//  不及格        → 隨機 1 個技能 -1 級
// ══════════════════════════════════════════════════════════════
import { FONT, btn, uiScale } from '../ui/widgets.js';
import { learn, currentBank } from '../systems/learning.js';
import { SKILLS } from '../data/skills.js';
import { hud } from '../ui/hud.js';
import { DW, DH, OS } from '../ui/design.js';

const TOTAL = 5;
const PASS = 3;

export class StoneRoomScene extends Phaser.Scene {
  constructor() { super('StoneRoom'); }

  create(data) {
    this.game_ = data.game;
    this.done = false;
    this.i = 0;
    this.right = 0;

    this.cameras.main.setBackgroundColor('#0b0d12');

    // ★ 完全獨立空間：先鋪一層不透光的底，唔會見到地圖同怪物
    this.add.rectangle(DW / 2, DH / 2,
      DW * 3, DH * 3, 0x0b0d12, 1)
      .setScrollFactor(0).setDepth(-20);

    const S = uiScale(this);
    const c = this.add.container(DW / 2, DH / 2).setScale(S);
    this.box = c;

    // ★ 唔用 center()：石室係對稱設計（房間以 (0,0) 為中心），而且 center() 靠
    //   getBounds() 對齊視覺中心，但容器 transform 有一幀延遲，連續呼叫會累積偏移
    //   ——實測容器被推到 x=910（應該 640），房間右半邊跌出畫面。
    this.fitRoom = () => {
      const cam = this.cameras.main;
      cam.setSize(this.scale.width, this.scale.height);
      cam.setZoom(OS);
      cam.centerOn(DW / 2, DH / 2);
      this.box.setPosition(DW / 2, DH / 2);
    };
    this.fitRoom();
    this.scale.on('resize', this.fitRoom);

    this.drawRoom(c);

    // 進場：由黑慢慢亮起
    const veil = this.add.rectangle(0, 0, 4000, 4000, 0x000000, 1).setDepth(-1);
    this.tweens.add({ targets: veil, alpha: 0, duration: 620, onComplete: () => veil.destroy() });

    c.add(this.add.text(0, -344, '石室', {
      fontFamily: FONT, fontSize: '30px', color: '#e8d8b0', fontStyle: 'bold',
    }).setOrigin(0.5));

    this.progress = this.add.text(0, -306, this.dots(), {
      fontFamily: FONT, fontSize: '22px', color: '#8fa6cc',
    }).setOrigin(0.5);
    c.add(this.progress);

    this.chest = this.drawChest(c, 0, -150);

    // 寶箱浮一下（唔再自動開題，要行過去）
    this.tweens.add({ targets: this.chest, y: -170, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.armRoom();
  }

  // ── 真·石室：玩家要自己行去寶箱，E 或點擊先開箱 ──
  armRoom() {
    const s = this.game_;
    const cur = s && s.player && s.player.anims.currentAnim;
    const idleKey = cur ? cur.key : null;
    const runKey = idleKey ? idleKey.replace(/_[a-z0-9]+$/, '_run') : null;

    this.hero = this.add.sprite(0, 210, s.player.texture.key).setOrigin(0.5, 0.86);
    if (idleKey) this.hero.play(idleKey);
    this.box.add(this.hero);
    this.heroIdle = idleKey;
    this.heroRun = runKey && this.anims.exists(runKey) ? runKey : idleKey;

    this.prompt = this.add.text(0, -76, '行近寶箱', {
      fontFamily: FONT, fontSize: '20px', color: '#ffe9a8',
    }).setOrigin(0.5).setAlpha(0);
    this.box.add(this.prompt);

    const zone = this.add.rectangle(0, -150, 200, 150, 0xffffff, 0)
      .setInteractive({ useHandCursor: true });
    this.box.add(zone);
    zone.on('pointerdown', () => this.tryOpen());

    this.keys = this.input.keyboard.addKeys('W,A,S,D,E,UP,DOWN,LEFT,RIGHT');
    this.near = false;
    this.opened = false;
  }

  update(time, delta) {
    if (!this.hero || this.opened) return;
    const k = this.keys;
    const v = 300 * delta / 1000;
    let dx = 0, dy = 0;
    if (k.LEFT.isDown || k.A.isDown) dx -= v;
    if (k.RIGHT.isDown || k.D.isDown) dx += v;
    if (k.UP.isDown || k.W.isDown) dy -= v;
    if (k.DOWN.isDown || k.S.isDown) dy += v;

    if (dx || dy) {
      this.hero.x = Phaser.Math.Clamp(this.hero.x + dx, -470, 470);
      this.hero.y = Phaser.Math.Clamp(this.hero.y + dy, 30, 250);
      if (dx) this.hero.setFlipX(dx < 0);
      if (this.heroRun && this.hero.anims.currentAnim?.key !== this.heroRun) this.hero.play(this.heroRun);
    } else if (this.heroIdle && this.hero.anims.currentAnim?.key !== this.heroIdle) {
      this.hero.play(this.heroIdle);
    }

    this.near = Phaser.Math.Distance.Between(this.hero.x, this.hero.y - 40, 0, -150) < 160;
    this.prompt.setAlpha(this.near ? 1 : 0).setText('按 E 或點寶箱');
    if (Phaser.Input.Keyboard.JustDown(k.E)) this.tryOpen();
  }

  tryOpen() {
    if (this.opened) return;
    if (!this.near) { hud.toast('要行近寶箱先開到', 1100); return; }
    this.opened = true;
    this.prompt.setText('開啟中…').setAlpha(1);
    this.tweens.add({ targets: this.chest, scaleX: 1.1, scaleY: 0.9, duration: 120, yoyo: true, repeat: 1 });
    this.cameras.main.flash(180, 255, 235, 180);
    this.time.delayedCall(340, () => {
      this.prompt.destroy();
      this.tweens.add({ targets: this.hero, alpha: 0.3, duration: 200 });   // 答題時唔遮住題目
      this.ask();
    });
  }

  shutdown() { this.scale.off('resize', this.fitRoom); }

  dots() {
    let s = '';
    for (let k = 0; k < TOTAL; k++) s += k < this.i ? (k < this.right ? '●' : '○') : '·';
    return s;
  }

  // ── 石室：明亮石牆 ──
  drawRoom(c) {
    const W = 1080, H = 640;
    const g = this.add.graphics();
    // 牆
    g.fillStyle(0x3a3f4a, 1); g.fillRect(-W / 2, -H / 2, W, H);
    // 地磚（棋盤石）
    const rows = Math.floor((H / 2 - 40) / 56);      // 只畫到牆腳，唔好畫穿房間
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < 14; x++) {
        const bx = -W / 2 + x * (W / 14), by = -40 + y * 56;
        const even = (x + y) % 2 === 0;
        g.fillStyle(even ? 0x565d6b : 0x4a5060, 1);
        g.fillRect(bx + 1, by + 1, W / 14 - 2, 54);
      }
    }
    // 最後一行剩餘高度（避免留白）
    g.fillStyle(0x565d6b, 1); g.fillRect(-W / 2, -40 + rows * 56, W, H / 2 - (-40 + rows * 56));
    // 牆腳線
    g.fillStyle(0x2a2f38, 1); g.fillRect(-W / 2, -46, W, 8);
    // 上方牆磚
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 14; x++) {
        g.fillStyle((x + y) % 2 ? 0x424854 : 0x3a404c, 1);
        g.fillRect(-W / 2 + x * (W / 14) + 1, -H / 2 + y * 54 + 1, W / 14 - 2, 52);
      }
    }
    // 兩側火把光暈
    [-W / 2 + 90, W / 2 - 90].forEach(fx => {
      for (let i = 7; i >= 1; i--) {
        g.fillStyle(0xffb257, 0.035 + (7 - i) * 0.012);
        g.fillCircle(fx, -100, 26 * (i / 7) + 16);
      }
      g.fillStyle(0xffd08a, 1); g.fillRect(fx - 3, -152, 6, 16);
      g.fillStyle(0xff9a3c, 1); g.fillRect(fx - 5, -160, 10, 10);
    });
    // 邊框
    g.lineStyle(4, 0x232830, 1); g.strokeRect(-W / 2, -H / 2, W, H);
    c.add(g);
  }

  // 2.5D 寶箱：頂面 + 正面 + 右側面，加地面投影
  drawChest(c, x, y) {
    const k = this.add.container(x, y);
    const g = this.add.graphics();

    // 地面投影
    g.fillStyle(0x000000, 0.34);
    g.fillEllipse(8, 50, 156, 30);

    // 向外光暈（畫在箱之前）
    for (let i = 5; i >= 1; i--) {
      g.fillStyle(0xffe9a8, 0.016 + (5 - i) * 0.010);
      g.fillCircle(0, 4, 48 * (i / 5) + 18);
    }

    // 右側面
    g.fillStyle(0x412a17, 1);
    g.fillPoints([{ x: 64, y: -8 }, { x: 50, y: -40 }, { x: 50, y: 16 }, { x: 64, y: 46 }], true);

    // 頂面（蓋頂，往後斜）
    g.fillStyle(0xb0763f, 1);
    g.fillPoints([{ x: -74, y: -40 }, { x: 50, y: -40 }, { x: 64, y: -8 }, { x: -60, y: -8 }], true);
    g.fillStyle(0xc98a4e, 1);
    for (let i = 0; i < 4; i++) g.fillRect(-68 + i * 30, -36 + i, 26, 3);

    // 正面
    g.fillStyle(0x8a5a33, 1); g.fillRect(-60, -8, 124, 54);
    g.fillStyle(0x744a2a, 1);
    for (let yy = 2; yy < 44; yy += 11) g.fillRect(-60, yy, 124, 2);

    // 金屬帶
    g.fillStyle(0xd8b455, 1);
    g.fillRect(-60, -8, 124, 5);
    g.fillRect(-60, 40, 124, 5);
    g.fillRect(-14, -40, 16, 32);
    g.fillRect(-14, -8, 16, 50);
    g.fillStyle(0xb8933f, 1);
    g.fillPoints([{ x: 64, y: -8 }, { x: 50, y: -40 }, { x: 58, y: -40 }, { x: 72, y: -8 }], true);

    // 鎖
    g.fillStyle(0xf2d98a, 1); g.fillRect(-8, 4, 18, 18);
    g.fillStyle(0x2a1e10, 1); g.fillRect(-1, 10, 4, 7);

    k.add(g);
    c.add(k);
    return k;
  }

  // ── 出題 ──
  ask() {
    if (this.done) return;
    this.locked = false;
    this.q = this.i < TOTAL ? learn.pick() : null;

    if (!this.q) { this.finish(); return; }

    this.progress.setText(this.dots());

    if (this.qBox) this.qBox.destroy();
    this.qBox = this.add.container(0, 40);   // 石室要留位放 4 個選項，唔可以太低
    this.box.add(this.qBox);

    // 學生不需要見到單元名
    this.qBox.add(this.add.text(0, 20, this.q.q, {
      fontFamily: FONT, fontSize: '26px', color: '#eaf1ff',
      wordWrap: { width: 900 }, align: 'center', lineSpacing: 6,
    }).setOrigin(0.5));

    this.answers = [];
    this.q.a.forEach((text, i) => {
      const b = btn(this, 0, 96 + i * 56, 820, 50, `${'甲乙丙丁'[i]}.  ${text}`,
        () => this.answer(i), { size: '21px', color: 0x1b2a49, hover: 0x2c4066 });
      this.qBox.add(b);
      this.answers.push(b);
    });
  }

  answer(i) {
    // ★ 鎖住：舊選項在 520/900ms 內仍然存在，唔鎖就會被連點／手快點到，
    //   變成「同一條題目計兩次」→ 題目被食掉、對錯錯配（2026-xx 修）
    if (this.done || this.locked) return;
    this.locked = true;

    const ok = i === this.q.k;
    if (ok) this.right++;
    learn.record(this.q.id, ok);

    this.answers.forEach((b, k) => {
      b.disableInteractive();
      if (k === this.q.k) b.setAlpha(1);
      else b.setAlpha(0.25);
    });
    hud.toast(ok ? '答對！' : '答錯了…', 900);

    this.i++;
    this.time.delayedCall(ok ? 520 : 900, () => this.ask());
  }

  // ── 結算 ──
  finish() {
    this.done = true;
    if (this.qBox) { this.qBox.destroy(); this.qBox = null; }
    this.progress.setText(this.dots());

    const s = this.game_;
    const pass = this.right >= PASS;
    const keys = Object.keys(s.owned || {}).filter(k => SKILLS[k]);

    let msg = '', detail = '';

    if (pass) {
      let n = 0;
      keys.forEach(k => {
        const max = SKILLS[k].max || 5;
        const cur = s.owned[k] || 1;
        if (cur < max) { s.applySkill(k, cur + 1); n++; }
      });
      msg = `及格！${this.right} / ${TOTAL}`;
      detail = n ? `全部技能 +1 級（${n} 個）` : '全部技能已滿級';
    } else {
      if (keys.length) {
        const k = keys[(Math.random() * keys.length) | 0];
        const cur = s.owned[k] || 1;
        if (cur > 1) {
          s.applySkill(k, cur - 1);
          detail = `「${SKILLS[k].name}」-1 級`;
        } else {
          detail = `「${SKILLS[k].name}」已是最低級`;
        }
      }
      msg = `不及格…${this.right} / ${TOTAL}`;
    }

    const c = this.box;
    c.add(this.add.text(0, -40, msg, {
      fontFamily: FONT, fontSize: '40px', color: pass ? '#7cf0a0' : '#ff8a8a', fontStyle: 'bold',
    }).setOrigin(0.5));
    c.add(this.add.text(0, 20, detail, {
      fontFamily: FONT, fontSize: '24px', color: '#eaf1ff',
    }).setOrigin(0.5));
    c.add(this.add.text(0, 64, `已答 ${TOTAL} 條：對 ${this.right}　錯 ${TOTAL - this.right}`, {
      fontFamily: FONT, fontSize: '18px', color: '#8fa6cc',
    }).setOrigin(0.5));

    c.add(btn(this, 0, 170, 340, 62, '返回地圖', () => this.leave(), { size: '24px' }));
  }

  leave() {
    this.scene.stop();
    if (this.game_) {
      if (this.game_.blackhole) this.game_.blackhole.busy = false;
      this.game_.resumeRun();
    }
  }
}
