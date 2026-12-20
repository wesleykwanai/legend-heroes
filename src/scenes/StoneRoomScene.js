// ══════════════════════════════════════════════════════════════
//  試煉之間：走入霧門之後進入的房間（5 題，答對 3 = 全部技能 +1）
//  橫向像素房間（側視）：玩家只可以左右行，行到傳說寶箱前面 → E 或點擊開箱 → 5 條問題。
//  答對 ≥3 = 及格 → 全部已擁有技能 +1 級
//  不及格        → 隨機 1 個技能 -1 級
// ══════════════════════════════════════════════════════════════
import { FONT, btn, uiScale } from '../ui/widgets.js';
import { learn } from '../systems/learning.js';
import { SKILLS } from '../data/skills.js';
import { hud } from '../ui/hud.js';
import { DW, DH, OS } from '../ui/design.js';

const TOTAL = 5;
const PASS = 3;

// ── 房間尺寸（容器局部座標，房間以 x = 0 為中心）──
const ROOM_W = 1180;
const WALL_TOP = -225;          // 牆頂
const FLOOR_Y = 145;            // 地板線（腳踏這裡）
const FLOOR_H = 100;             // 地板厚度
const CHEST_X = 430;            // 寶箱位置
const WALK_MIN = -520;
const WALK_MAX = 385;           // 行到寶箱前面就停（寶箱半寬 38，留 7px 空隙）
const NEAR = 100;               // 提示／開箱距離（430 − 385 = 45 < 100，必定觸發）

export class StoneRoomScene extends Phaser.Scene {
  constructor() { super('StoneRoom'); }

  create(data) {
    this.game_ = data.game;
    this.done = false;
    this.i = 0;
    this.right = 0;

    this.cameras.main.setBackgroundColor('#0b0d12');

    // ★ 完全獨立空間：先鋪一層不透光的底，唔會見到地圖同怪物
    this.add.rectangle(DW / 2, DH / 2, DW * 3, DH * 3, 0x0b0d12, 1)
      .setScrollFactor(0).setDepth(-20);

    const S = uiScale(this);
    const c = this.add.container(DW / 2, DH / 2).setScale(S);
    this.box = c;

    // ★ 唔用 center()：石室係自訂對稱版面，而且 center() 靠 getBounds() 對齊視覺中心，
    //   但容器 transform 有一幀延遲，連續呼叫會累積偏移（實測被推到 x=910）。
    this.fitRoom = () => {
      const cam = this.cameras.main;
      cam.setSize(this.scale.width, this.scale.height);
      cam.setZoom(OS);
      cam.centerOn(DW / 2, DH / 2);
      this.box.setPosition(DW / 2, DH / 2);
    };
    this.fitRoom();
    this.scale.on('resize', this.fitRoom);
    // ★ 一定要掛 scene shutdown：Phaser 唔會自動叫類別上嘅 shutdown() 方法，
    //   之前寫成 method → 離開石室後 resize 仍會叫 fitRoom → cameras.main 已 undefined → crash。
    this.events.once('shutdown', () => this.scale.off('resize', this.fitRoom));

    this.drawRoom(c);

    // 進場：由黑慢慢亮起
    const veil = this.add.rectangle(0, 0, 4000, 4000, 0x000000, 1).setDepth(-1);
    this.tweens.add({ targets: veil, alpha: 0, duration: 620, onComplete: () => veil.destroy() });

    c.add(this.add.text(0, WALL_TOP - 46, '試 煉 之 間', {
      fontFamily: FONT, fontSize: '30px', color: '#e8d8b0', fontStyle: 'bold',
    }).setOrigin(0.5));

    this.progress = this.add.text(0, WALL_TOP - 12, this.dots(), {
      fontFamily: FONT, fontSize: '20px', color: '#8fa6cc',
    }).setOrigin(0.5);
    c.add(this.progress);

    this.chest = this.drawChest(c, CHEST_X, FLOOR_Y - 28);
    this.tweens.add({ targets: this.chest, y: this.chest.y - 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.armRoom();
  }

  // ── 玩家入場：只可以左右行 ──
  armRoom() {
    const s = this.game_;
    const cur = s && s.player && s.player.anims.currentAnim;
    const idleKey = cur ? cur.key : null;
    const runKey = idleKey ? idleKey.replace(/_[a-z0-9]+$/, '_run') : null;

    this.hero = this.add.sprite(WALK_MIN + 60, FLOOR_Y + 2, s.player.texture.key).setOrigin(0.5, 0.86);
    // ★ 新 sprite 不會繼承地圖上那個 sprite 的資料：All Might 素材原方向相反（heroFlipInv）
    this.hero.setData('heroFlipInv', !!(s.player.getData && s.player.getData('heroFlipInv')));
    this.hero.setFlipX(!!s.player.flipX);
    if (idleKey) this.hero.play(idleKey);
    this.box.add(this.hero);
    this.heroIdle = idleKey;
    this.heroRun = runKey && this.anims.exists(runKey) ? runKey : idleKey;

    this.prompt = this.add.text(CHEST_X, FLOOR_Y - 96, '', {
      fontFamily: FONT, fontSize: '19px', color: '#ffe9a8',
    }).setOrigin(0.5).setAlpha(0);
    this.box.add(this.prompt);

    const zone = this.add.rectangle(CHEST_X, FLOOR_Y - 28, 110, 90, 0xffffff, 0)
      .setInteractive({ useHandCursor: true });
    this.box.add(zone);
    zone.on('pointerdown', () => this.tryOpen());

    const kb = this.input.keyboard;
    this.keys = kb ? kb.addKeys('A,D,LEFT,RIGHT,E,SPACE') : null;   // 平板／手機可能冇鍵盤外掛
    this.tapX = null;
    // ★ iPad 觸控：虛擬搖桿係全屏 DOM 圖層（#stick，z-index 10），會食晒 touch event，
    //   canvas 永遠收唔到 pointerdown → 舊版 tap-to-walk 在 iPad 完全冇反應。
    //   所以石室要開返搖桿（拖動）＋ 同時保留 canvas 點擊（滑鼠／桌面）。
    const st = this.game_ && this.game_.stick;
    if (st) { st.show(); st.active = false; st.vec.x = 0; st.vec.y = 0; }
    this.input.addPointer(2);
    // 觸控／滑鼠：點住想去的位置就走過去（石室是側視，只需要 x）
    const aim = (p) => {
      // getWorldPoint 回傳場景世界座標（相機有 zoom）；主角 x 係 container 局部座標 → 要換算
      const w = this.cameras.main.getWorldPoint(p.x, p.y);
      const sc = this.box.scaleX || 1;
      this.tapX = Phaser.Math.Clamp((w.x - this.box.x) / sc, WALK_MIN, WALK_MAX);
    };
    this.input.on('pointerdown', aim);
    this.input.on('pointermove', (p) => { if (p.isDown) aim(p); });
    this.near = false;
    this.opened = false;
  }

  update(time, delta) {
    if (!this.hero || this.opened) return;
    const k = this.keys;
    const v = 280 * delta / 1000;
    let dx = 0;
    if (k && (k.LEFT.isDown || k.A.isDown)) dx -= v;
    if (k && (k.RIGHT.isDown || k.D.isDown)) dx += v;

    // ★ 觸控搖桿（iPad／手機）：vec.x ∈ [-1,1]，死區由 Stick 處理
    const st = this.game_ && this.game_.stick;
    if (!dx && st && st.active && Math.abs(st.vec.x) > 0.05) dx = Phaser.Math.Clamp(st.vec.x, -1, 1) * v;

    // 觸控：先以點擊點為目標（鍵盤優先，兩者同時用也不會打架）
    if (!dx && this.tapX != null) {
      const d = this.tapX - this.hero.x;
      if (Math.abs(d) > 8) dx = Math.sign(d) * v; else this.tapX = null;
    }

    if (dx) {
      this.hero.x = Phaser.Math.Clamp(this.hero.x + dx, WALK_MIN, WALK_MAX);
      this.hero.setFlipX(this.hero.getData('heroFlipInv') ? dx > 0 : dx < 0);
      if (this.heroRun && this.hero.anims.currentAnim?.key !== this.heroRun) this.hero.play(this.heroRun);
    } else if (this.heroIdle && this.hero.anims.currentAnim?.key !== this.heroIdle) {
      this.hero.play(this.heroIdle);
    }

    this.near = Math.abs(this.hero.x - CHEST_X) < NEAR;
    this.prompt.setAlpha(this.near ? 1 : 0).setText(k ? '按 E / SPACE 或點寶箱' : '點寶箱開啟');
    if (this.near && k && (Phaser.Input.Keyboard.JustDown(k.E) || Phaser.Input.Keyboard.JustDown(k.SPACE))) this.tryOpen();
  }

  tryOpen() {
    if (this.opened) return;
    if (!this.near) { hud.toast('要行近寶箱先開到', 1100); return; }
    this.opened = true;
    this.prompt.setText('開啟中…').setAlpha(1);
    this.tweens.add({ targets: this.chest, scaleX: 1.08, scaleY: 0.92, duration: 110, yoyo: true, repeat: 1 });
    this.cameras.main.flash(160, 255, 235, 180);
    this.time.delayedCall(340, () => {
      this.prompt.destroy();
      this.tweens.add({ targets: this.hero, alpha: 0.28, duration: 200 });   // 答題時唔好遮住題目
      this.ask();
    });
  }

  dots() {
    let s = '';
    for (let k = 0; k < TOTAL; k++) s += k < this.i ? (k < this.right ? '●' : '○') : '·';
    return s;
  }

  /** 磚牆貼圖：48×32 無縫（上下兩行交錯），像素硬邊 */
  makeWallTile() {
    const key = 'sr_wall2';
    if (this.textures.exists(key)) return key;
    const cv = this.textures.createCanvas(key, 48, 32);
    if (!cv) return null;
    const g = cv.context;
    g.fillStyle = '#1d2128'; g.fillRect(0, 0, 48, 32);            // 灰縫
    for (let row = 0; row < 2; row++) {
      const y = row * 16, off = row % 2 ? -12 : 0;
      for (let bx = -1; bx < 3; bx++) {
        const x = bx * 24 + off;
        g.fillStyle = (row + (bx & 1)) % 2 ? '#383e47' : '#323841';
        g.fillRect(x + 1, y + 1, 22, 14);
        g.fillStyle = '#4a515d'; g.fillRect(x + 1, y + 1, 22, 2);  // 上緣高光
        g.fillStyle = '#2b3038'; g.fillRect(x + 1, y + 13, 22, 2); // 下緣陰影
      }
    }
    cv.refresh();
    return key;
  }

  /** 地板貼圖：32×16 石板 */
  makeFloorTile() {
    const key = 'sr_floor2';
    if (this.textures.exists(key)) return key;
    const cv = this.textures.createCanvas(key, 32, 16);
    if (!cv) return null;
    const g = cv.context;
    g.fillStyle = '#22262d'; g.fillRect(0, 0, 32, 16);
    for (let cx = 0; cx < 2; cx++) {
      g.fillStyle = cx % 2 ? '#4e5561' : '#464d58';
      g.fillRect(cx * 16 + 1, 1, 14, 14);
      g.fillStyle = '#5a626f'; g.fillRect(cx * 16 + 1, 1, 14, 2);
    }
    cv.refresh();
    return key;
  }

  // ── 橫向像素房間 ──
  drawRoom(c) {
    const wall = this.makeWallTile();
    const floor = this.makeFloorTile();
    const wallH = FLOOR_Y - WALL_TOP;

    if (wall) c.add(this.add.tileSprite(0, WALL_TOP + wallH / 2, ROOM_W, wallH, wall));
    if (floor) c.add(this.add.tileSprite(0, FLOOR_Y + FLOOR_H / 2, ROOM_W, FLOOR_H, floor));

    const g = this.add.graphics();
    // 牆腳陰影
    g.fillStyle(0x1e2229, 1).fillRect(-ROOM_W / 2, FLOOR_Y - 4, ROOM_W, 4);
    // 房間外框（像素風：硬邊、唔用圓角）
    g.lineStyle(6, 0x171a20, 1).strokeRect(-ROOM_W / 2 - 3, WALL_TOP - 3, ROOM_W + 6, wallH + FLOOR_H + 6);
    // 兩邊火把（方塊，唔用圓形光暈）
    [-ROOM_W / 2 + 110, ROOM_W / 2 - 110].forEach(fx => {
      g.fillStyle(0x4a3a26, 0.5).fillRect(fx - 22, -96, 44, 44);
      g.fillStyle(0x6b5232, 0.6).fillRect(fx - 14, -88, 28, 28);
      g.fillStyle(0x2a2118, 1).fillRect(fx - 3, -62, 6, 20);
      g.fillStyle(0xff9a3c, 1).fillRect(fx - 6, -80, 12, 18);
      g.fillStyle(0xffd08a, 1).fillRect(fx - 3, -76, 6, 10);
    });
    c.add(g);
  }

  // 像素寶箱：76 × 56，大約一個角色高
  drawChest(c, x, y) {
    const k = this.add.container(x, y);
    const g = this.add.graphics();
    const W2 = 38, H2 = 28;

    g.fillStyle(0x000000, 0.35).fillRect(-W2 + 6, H2 - 4, W2 * 2 - 12, 8);   // 影子
    g.fillStyle(0x7c4f2c, 1).fillRect(-W2, -H2 + 20, W2 * 2, H2 * 2 - 20);   // 箱身
    g.fillStyle(0x8f5c33, 1).fillRect(-W2 + 3, -H2 + 24, W2 * 2 - 6, H2 * 2 - 28);
    g.fillStyle(0xa06a3c, 1).fillRect(-W2, -H2, W2 * 2, 22);                 // 箱蓋
    g.fillStyle(0xb87a45, 1).fillRect(-W2 + 3, -H2 + 3, W2 * 2 - 6, 15);
    g.fillStyle(0xd8b455, 1).fillRect(-W2, -H2 + 19, W2 * 2, 6);             // 蓋/身金屬帶
    g.fillStyle(0xd8b455, 1).fillRect(-7, -H2, 14, H2 * 2);                  // 直金屬帶
    g.fillStyle(0xb8933f, 1).fillRect(-7, -H2, 5, H2 * 2);
    g.fillStyle(0xf2d98a, 1).fillRect(-8, -2, 16, 13);                       // 鎖
    g.fillStyle(0x2a1e10, 1).fillRect(-2, 2, 4, 6);
    g.lineStyle(2, 0x2a1e10, 1).strokeRect(-W2, -H2, W2 * 2, H2 * 2);        // 外框

    k.add(g);
    c.add(k);
    return k;
  }

  // ── 出題 ──
  ask() {
    if (this.done) return;
    this.locked = false;
    this.q = this.i < TOTAL ? learn.pick() : null;
    if (this.q) learn.reserve(this.q.id);

    if (!this.q) { this.finish(); return; }

    this.progress.setText(this.dots());

    if (this.qBox) this.qBox.destroy();
    this.qBox = this.add.container(0, 30);
    this.box.add(this.qBox);

    // 學生不需要見到單元名
    this.qBox.add(this.add.text(0, 20, this.q.q, {
      fontFamily: FONT, fontSize: '26px', color: '#eaf1ff',
      wordWrap: { width: 900, useAdvancedWrap: true }, align: 'center', lineSpacing: 6,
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
    // ★ 鎖住：舊選項在 520/900ms 內仍然存在，唔鎖就會被連點，同一條題目計兩次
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
      this.game_.grantInvuln(10000);     // 離開石室 10 秒無敵，唔會一返去就被打死
    }
  }
}
