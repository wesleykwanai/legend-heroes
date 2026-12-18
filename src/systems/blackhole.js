// ══════════════════════════════════════════════════════════════
//  黑洞：隨機、稀有、突然出現，幾秒後突然消失。
//  玩家走近 → 強制吸入（不可抵抗）→ 吸入過場 → 隨機二選一：
//    A 隨機傳送：扣 10% 生命，在地圖隨機位置彈出
//    B 石室：送進明亮石室，5 條問題；答對 ≥3 = 全部技能 +1
// ══════════════════════════════════════════════════════════════
import { WORLD } from '../data/config.js';
import { hud } from '../ui/hud.js';
import { randomRealm } from './minimap.js';
import { music } from './music.js';
import { DW, DH } from '../ui/design.js';

const TEX = 'bh_void';
const LIFE = 25000;                 // 存在 25 秒後消失（用戶要求 20–30 秒，留足夠時間走過去）
const SUCK_R = 66;                  // 吸入半徑
const RARE_MS = [45000, 70000];     // 出現間隔（低機率）
const MIN_DIST = 220;               // 不在玩家腳下生成
const MAX_DIST = 620;               // 但要在附近

function makeTexture(scene) {
  if (scene.textures.exists(TEX)) return;
  const S = 96, c = S / 2;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // 紫色引力光環
  for (let i = 9; i >= 1; i--) {
    g.fillStyle(0x7b3cff, 0.04 + (9 - i) * 0.014);
    g.fillCircle(c, c, (c - 2) * (i / 9));
  }
  // 事件視界
  g.fillStyle(0x1d0b33, 1); g.fillCircle(c, c, 23);
  g.fillStyle(0x000000, 1); g.fillCircle(c, c, 18);
  // 吸積盤
  g.lineStyle(3, 0xc9a4ff, 0.9); g.strokeEllipse(c, c + 2, 66, 21);
  g.lineStyle(2, 0xffffff, 0.55); g.strokeEllipse(c, c - 2, 48, 15);
  // 旋臂
  for (const [a0, len] of [[0.3, 1.1], [1.9, 1.0], [3.4, 1.1], [5.0, 0.9]]) {
    g.lineStyle(2, 0x9d6bff, 0.75);
    g.beginPath(); g.arc(c, c, 28, a0, a0 + len, false); g.strokePath();
  }
  g.generateTexture(TEX, S, S);
  g.destroy();
}

export class BlackHole {
  constructor(scene) {
    this.s = scene;
    this.cur = null;          // { spr, born }
    this.busy = false;        // 吸入過程中，唔好再生成／再吸
    this.next = Phaser.Math.Between(RARE_MS[0], RARE_MS[1]);
    makeTexture(scene);

    // 引路標記：小圓牌 «黑洞» + 外圍一個指向黑洞的箭頭（文字方向固定，只有箭頭轉）
    const badge = scene.add.container(0, 0).setDepth(999997).setVisible(false);
    const disc = scene.add.circle(0, 0, 15, 0x0b1020, 0.92).setStrokeStyle(2, 0xd9b3ff, 0.95);
    const label = scene.add.text(0, 0, '黑洞', {
      fontFamily: 'system-ui, "Microsoft JhengHei", sans-serif',
      fontSize: '13px', color: '#e8d6ff', fontStyle: 'bold',
    }).setOrigin(0.5);
    const chev = scene.add.graphics();
    chev.lineStyle(4, 0xd9b3ff, 0.95);
    chev.beginPath(); chev.moveTo(-5, -7); chev.lineTo(5, 0); chev.lineTo(-5, 7); chev.strokePath();
    chev.setPosition(26, 0);
    badge.add([disc, label, chev]);
    this.arrow = badge;
    this.chev = chev;
  }

  update() {
    const s = this.s;
    if (!s.player || !s.player.active || this.busy) return;

    if (!this.cur) {
      this.next -= Math.min(200, s.game.loop.delta || 16);
      if (this.next <= 0) {
        this.next = Phaser.Math.Between(RARE_MS[0], RARE_MS[1]);
        if (s.running) this.spawn();
      }
      return;
    }

    const age = s.time.now - this.cur.born;
    const left = LIFE - age;

    if (left <= 0) { this.vanish(); return; }
    if (left < 1800) {
      // 消失前急速拉扯
      this.cur.spr.setAlpha(0.4 + 0.6 * Math.abs(Math.sin(s.time.now / 90)));
      this.cur.spr.setScale((this.cur.base || 1) * (1 + (1800 - left) / 1800 * 0.5));
    }

    if (s.running) {
      const d = Phaser.Math.Distance.Between(this.cur.spr.x, this.cur.spr.y, s.player.x, s.player.y);
      const ang = Phaser.Math.Angle.Between(s.player.x, s.player.y, this.cur.spr.x, this.cur.spr.y);
      // 標記黏在角色頭上跟住走；只有外圍箭頭會轉向黑洞
      this.arrow.setPosition(s.player.x, s.player.y - 104).setVisible(d > SUCK_R);
      this.chev.setRotation(ang);
      this.arrow.setScale(1 + 0.08 * Math.sin(s.time.now / 150));
      if (d < SUCK_R) this.suck();
    }
  }

  spawn() {
    const s = this.s, p = s.player;
    const a = Math.random() * Math.PI * 2;
    const r = Phaser.Math.Between(MIN_DIST, MAX_DIST);
    const x = Phaser.Math.Clamp(p.x + Math.cos(a) * r, 200, WORLD.w - 200);
    const y = Phaser.Math.Clamp(p.y + Math.sin(a) * r, 200, WORLD.h - 200);

    // pixelfx 黑洞動畫（shadow/void-orb）；All Might 不套通用特效，用原本程式畫版
    const anim = s.jobKey !== 'gm_might' && s.anims.exists('pfx_hole');
    const base = anim ? 0.7 : 1;   // void-orb 可見 126×137 → 0.7 = 88×96
    const spr = anim
      ? s.add.sprite(x, y, 'pfx_hole').play({ key: 'pfx_hole', repeat: -1 }).setDepth(3)
      : s.add.image(x, y, TEX).setDepth(3);
    spr.setScale(base * 0.2).setAlpha(0);
    s.tweens.add({ targets: spr, alpha: 1, scale: base, duration: 520, ease: 'Back.out' });
    if (!anim) s.tweens.add({ targets: spr, angle: 360, duration: 6000, repeat: -1 });
    this.cur = { spr, born: s.time.now, base };
    hud.toast('黑洞出現了！跟著紫色箭頭走過去', 2200);
  }

  vanish() {
    const s = this.s;
    const spr = this.cur.spr;
    this.cur = null;
    this.arrow.setVisible(false);
    s.tweens.add({ targets: spr, alpha: 0, scale: 0.1, duration: 300, onComplete: () => spr.destroy() });
  }

  // ── 被吸入：過場 → 隨機 A / B ──
  suck() {
    if (this.busy) return;
    this.busy = true;

    const s = this.s;
    const hole = this.cur;
    if (!hole) { this.busy = false; return; }

    // 1) 鎖住操作
    s.running = false;
    s.paused = true;
    s.player.setVelocity(0, 0);
    if (s.stick) s.stick.hide();
    music.setMood('trapped');        // 第 3 首：困住

    const cam = s.cameras.main;
    const hx = hole.spr.x, hy = hole.spr.y;

    // 2) 鏡頭拉近黑洞
    cam.pan(hx, hy, 520, 'Sine.easeInOut');
    cam.zoomTo(1.9, 700, 'Sine.easeIn');

    // 3) 主角被拉向黑洞 + 縮小
    s.tweens.add({
      targets: s.player, x: hx, y: hy, scale: 0.15, alpha: 0.35,
      duration: 760, ease: 'Quad.easeIn',
    });

    // 4) 白光一閃
    const flash = s.add.rectangle(DW / 2, DH / 2, DW * 3, DH * 3, 0xffffff, 0)
      .setScrollFactor(0).setDepth(9999999);
    s.tweens.add({ targets: flash, alpha: 1, duration: 260, delay: 520 });

    // ★ 死線：scene.time 會隨暫停一起停，所以用 wall clock 做保險。
    //   3.5 秒後如果還是 busy（過場斷了、石室開唔起、答題冇回來），強制還原，
    //   否則玩家會「卡住唔能行」。
    this.deadline = setTimeout(() => {
      if (!this.busy) return;
      this.busy = false;
      if (s.scene.isPaused()) s.resumeRun();
      else this.resume();
    }, 3500);

    // 5) 過場完結 → 二選一
    s.time.delayedCall(880, () => {
      hole.spr.destroy();
      this.cur = null;
      cam.zoomTo(1, 260);
      s.tweens.add({ targets: flash, alpha: 0, duration: 240, onComplete: () => flash.destroy() });

      this.goRandomOutcome();
    });
  }

  // ── 黑洞隨機去處 ──
  //   開局頭 1 分鐘（elapsed < 60）：只有 2 種 —— 原圖隨機位置 / 石室
  //   1 分鐘之後：8 種等機率 —— 原圖隨機位置、石室、六個秘境
  goRandomOutcome() {
    const s = this.s;
    if (s.elapsed < 60) {
      if (Math.random() < 0.5) this.goStoneRoom(); else this.goTeleport();
      return;
    }
    const r = Math.floor(Math.random() * 8);
    if (r === 0) this.goTeleport();
    else if (r === 1) this.goStoneRoom();
    else this.goMini();
  }

  // ── 秘境：傳送入另一張完整但短的地圖（SubMapScene） ──
  goMini() {
    const s = this.s;
    clearTimeout(this.deadline);
    this.busy = false;
    this.resume();
    s.scene.launch('SubMap', {
      realm: randomRealm(), job: s.jobKey,
      // ★ GameScene 冇 `this.atk` / `this.spd`（攻擊係 atkPower()；速度係 base.speed × 加成）。
      //   之前傳 undefined → 秘境內 atk = NaN → 打怪永遠唔死；spd = NaN → 角色唔行得。
      stats: {
        atk: s.atkPower ? s.atkPower() : s.base.atk,
        spd: s.base.speed * (1 + (s.mods?.spdPct || 0)),
        maxHp: s.maxHp,
      },
    });
    s.scene.pause();
  }

  // ── A：隨機傳送，扣 10% 生命 ──
  goTeleport() {
    const s = this.s;
    const p = s.player;

    const lost = Math.round(s.maxHp * 0.10);
    s.hp = Math.max(1, s.hp - lost);          // 不會直接扣死
    if (s.hudShake) s.hudShake();

    const x = 260 + Math.random() * (WORLD.w - 520);
    const y = 260 + Math.random() * (WORLD.h - 520);
    p.setPosition(x, y);
    p.setScale(1).setAlpha(1);
    p.setTint(0xff9a9a);
    s.time.delayedCall(200, () => p.clearTint());
    s.cameras.main.centerOn(x, y);

    hud.toast(`被丟到地圖另一處　-${lost} HP`, 2200);
    this.resume();
    s.grantInvuln(10000);          // 離開黑洞 10 秒無敵
  }

  // ── B：石室 ──
  goStoneRoom() {
    const s = this.s;
    // ★ 一定要取消 3.5 秒保險線：石室係一個真房間，玩家可能行 10 秒以上。
    //   唔取消嘅話保險線會 resume 遊戲 → 石室開住但敵人照打（用戶報的 bug）。
    clearTimeout(this.deadline);
    this.busy = false;
    s.scene.pause();
    s.scene.launch('StoneRoom', { game: s });
  }

  resume() {
    const s = this.s;
    this.busy = false;
    // ★ 必須走 resumeRun()：它會一併做「搖桿 show、鏡頭回到 OS、無敵、補黑泚」。
    //   舊版自己寫 4 行，漏了 stick.show() → 觸控裝置吸完之後完全行唔到；
    //   而且寫死 zoomTo(1)，在 OS=1.46 之下鏡頭會縮錯。
    s.resumeRun();
    music.setMood('field');
  }

  destroy() {
    if (this.cur) { this.cur.spr.destroy(); this.cur = null; }
  }
}
