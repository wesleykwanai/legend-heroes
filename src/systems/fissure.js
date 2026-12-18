// ══════════════════════════════════════════════════════════════
//  算式裂隙：地上隨機出現的裂縫，走過去自己按才出題。
//
//  ★ 三種模式，只改 src/data/config.js 的 FISSURE.mode
//    'pressure'（現行）裂隙會枯萎，不理它 → 懈怠疊層 → 經驗變慢
//    'free'            裂隙永遠不枯萎，零壓力
//    'off'             完全關閉
//
//  為甚麼是「自願」：survivor 類的核心快感是「我控制我的節奏」。
//  定時彈題會在最緊張的一刻斬斷戰鬥；升級時彈題會偷走 build 選擇權。
//  裂隙把決定權還給學生 —— 想安全時先補血，想衝時繞過去。
// ══════════════════════════════════════════════════════════════
import { WORLD, FISSURE } from '../data/config.js';
import { hud } from '../ui/hud.js';

const TEX = 'wormhole_v2';

// 黑洞／蟲洞貼圖：紫色引力光環 + 純黑事件視界 + 斜置吸積盤 + 旋臂
function makeTexture(scene) {
  if (scene.textures.exists(TEX)) return;
  const S = 96, c = S / 2;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // 1) 外圍紫色引力光環（由外到內漸亮）
  for (let i = 8; i >= 1; i--) {
    g.fillStyle(0x8a5cff, 0.05 + (8 - i) * 0.013);
    g.fillCircle(c, c, (c - 2) * (i / 8));
  }

  // 2) 事件視界：暗紫邊 + 純黑核心（讀成「有東西凹入去」）
  g.fillStyle(0x2a1440, 1); g.fillCircle(c, c, 22);
  g.fillStyle(0x05030a, 1); g.fillCircle(c, c, 17);

  // 3) 吸積盤：斜置的亮橢圓環
  g.lineStyle(3, 0xc9a4ff, 0.85); g.strokeEllipse(c, c + 3, 62, 20);
  g.lineStyle(2, 0xffffff, 0.50); g.strokeEllipse(c, c - 2, 46, 15);

  // 4) 旋臂：四段短弧，暗示旋轉
  for (const [a0, len] of [[0.2, 1.0], [1.9, 0.9], [3.5, 1.0], [5.1, 0.8]]) {
    g.lineStyle(2, 0x9d7bff, 0.7);
    g.beginPath();
    g.arc(c, c, 27, a0, a0 + len, false);
    g.strokePath();
  }

  g.generateTexture(TEX, S, S);
  g.destroy();
}

export class Fissure {
  constructor(scene) {
    this.s = scene;
    this.list = [];          // { spr, born, life }
    this.lazy = 0;           // 懈怠層數
    this.near = null;
    this.mode = FISSURE.mode;
    this.enabled = this.mode !== 'off' && FISSURE.count > 0;
    if (!this.enabled) return;

    makeTexture(scene);
    this.eKey = scene.input.keyboard.addKey('E');
    for (let i = 0; i < FISSURE.count; i++) this.spawn();
  }

  // ── 生成一條 ──
  spawn() {
    const p = this.s.player;
    let x = 0, y = 0, tries = 0;
    do {
      x = 240 + Math.random() * (WORLD.w - 480);
      y = 240 + Math.random() * (WORLD.h - 480);
      tries++;
    } while (Phaser.Math.Distance.Between(x, y, p.x, p.y) < FISSURE.spawnMin && tries < 40);

    // pixelfx「Arcane orb」= 漂浮紫球漩渦（pixelfx.io，MIT）；冇動畫就退回自繪蟲洞
    const hasRift = this.s.anims.exists('pfx_rift');
    const rs = hasRift ? 0.7 : 1;    // Arcane orb 一格 136×112，0.7 → 約 95 px
    const spr = (hasRift
      ? this.s.add.sprite(x, y, 'pfx_rift').play({ key: 'pfx_rift', repeat: -1, startFrame: Phaser.Math.Between(0, 23) })
      : this.s.add.image(x, y, TEX))
      .setDepth(2).setAlpha(0).setAngle(Phaser.Math.Between(-30, 30)).setScale(rs);
    spr.setInteractive({ useHandCursor: true });
    spr.on('pointerdown', () => { if (this.near === spr) this.open(); });

    const f = {
      spr,
      born: this.s.time.now,
      life: this.mode === 'pressure' ? FISSURE.lifeSec * 1000 : Infinity,
    };
    this.list.push(f);

    this.s.tweens.add({ targets: spr, alpha: 1, duration: 460 });
    this.s.tweens.add({ targets: spr, scale: { from: rs * 0.45, to: rs }, duration: 460, ease: 'Back.out' });
    return f;
  }

  // ── 每幀 ──
  update() {
    if (!this.enabled) return;
    const now = this.s.time.now;
    const p = this.s.player;

    let near = null, best = 92;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const f = this.list[i];
      const d = Phaser.Math.Distance.Between(f.spr.x, f.spr.y, p.x, p.y);
      if (d < best) { best = d; near = f.spr; }

      if (!Number.isFinite(f.life)) continue;      // free 模式：永不枯萎
      const left = f.life - (now - f.born);
      if (left <= 0) { this.wither(f); continue; }
      if (left < 6000) {                           // 最後 6 秒開始閃
        const fast = left < 2500;
        f.spr.setAlpha(0.55 + 0.45 * Math.abs(Math.sin(now / (fast ? 110 : 260))));
      }
    }

    this.near = near;
    this.prompt();
    if (this.near && Phaser.Input.Keyboard.JustDown(this.eKey)) this.open();
  }

  prompt() {
    if (!this.tip) {
      this.tip = this.s.add.text(0, 0, 'E ／ 點擊　進入裂隙', {
        fontFamily: 'system-ui, "Microsoft JhengHei", sans-serif',
        fontSize: '19px', color: '#8bffd0', fontStyle: 'bold',
      }).setOrigin(0.5).setDepth(999998).setVisible(false);
      this.tip.setShadow(0, 2, '#000000', 4);
    }
    if (this.near) {
      this.tip.setPosition(this.near.x, this.near.y - 62).setVisible(true);
    } else {
      this.tip.setVisible(false);
    }
  }

  // ── 枯萎 ──
  wither(f) {
    const i = this.list.indexOf(f);
    if (i >= 0) this.list.splice(i, 1);
    this.s.tweens.add({
      targets: f.spr, alpha: 0, scale: f.spr.scale * 0.55, duration: 420,
      onComplete: () => f.spr.destroy(),
    });

    if (this.mode === 'pressure') {
      this.lazy = Math.min(FISSURE.witherMax, this.lazy + 1);
      hud.toast(`裂隙枯萎了…懈怠 ${this.lazy}/${FISSURE.witherMax}（經驗 -${Math.round(this.lazy * FISSURE.witherXp * 100)}%）`, 2200);
    }
    this.s.time.delayedCall(FISSURE.respawnSec * 1000, () => this.refill());
  }

  refill() {
    if (!this.enabled) return;
    while (this.list.length < FISSURE.count) this.spawn();
  }

  // ── 開題 ──
  open() {
    const spr = this.near;
    if (!spr) return;
    const f = this.list.find(o => o.spr === spr);
    if (!f) return;

    const i = this.list.indexOf(f);
    if (i >= 0) this.list.splice(i, 1);
    f.spr.destroy();
    this.near = null;
    if (this.tip) this.tip.setVisible(false);

    const s = this.s;
    s.paused = true;
    s.running = false;
    s.player.setVelocity(0, 0);
    s.stick.hide();
    s.scene.pause();
    s.scene.launch('Quiz', { game: s });
  }

  // QuizScene 答對時，經 GameScene.rewardControl() 呼叫
  // ★ 黑洞答對 = 全遊戲唯一的回血來源（20% 最大生命）
  onCorrect() {
    const s = this.s;
    const before = s.hp;
    s.hp = Math.min(s.maxHp, s.hp + s.maxHp * FISSURE.correctHealPct);
    const got = Math.round(s.hp - before);
    if (got > 0) s.fx.aura(s.player, 150, 0x7cf0a0);

    const healed = got > 0 ? `回復 ${got} HP` : '生命已滿';

    if (this.mode !== 'pressure' || this.lazy <= 0) {
      hud.toast(`答對！${healed}`, 1800);
      return;
    }
    this.lazy--;
    hud.toast(`答對！${healed}　懈怠 -1（剩 ${this.lazy} 層）`, 1800);
  }

  // 經驗懲罰係數（0 = 無懲罰）
  xpPenalty() {
    return this.enabled ? this.lazy * FISSURE.witherXp : 0;
  }
}
