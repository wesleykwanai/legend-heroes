// ══════════════════════════════════════════════════════════════
//  視覺特效層。所有技能都經這裡出動畫，所以加技能時動畫唔會落後。
//
//  設計重點：
//  1. 粒子發射器只建一個，重複 explode()。每個特效開一個新 emitter 會炸記憶體。
//  2. 所有特效都自動清理（tween/timer 完結即 destroy），唔會累積。
//  3. 深度一律用 y 排，貼合 2.5D 斜俯視（見 GameScene 的 depth 規則）。
// ══════════════════════════════════════════════════════════════

import { Q } from './perf.js';

// 弱機減粒子：至少保留 1 粒，否則連命中回饋都消失
const qn = n => Math.max(1, Math.round(n * Q.particles));

export class Fx {
  constructor(scene) {
    this.scene = scene;
    this.noRing = false;
    this.noChips = false;   // true = 不要腳下藍白色碎屑（All Might）    // true = 這個角色不要 fx_ring 圓圈（All Might）

    // 共用粒子（火花）：加色混合，快、亮、貼近像素風
    this.sparks = scene.add.particles(0, 0, 'px_dot', {
      speed: { min: 40, max: 210 },
      angle: { min: 0, max: 360 },
      lifespan: { min: 180, max: 420 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      blendMode: 'ADD',
      emitting: false,
    }).setDepth(9000);

    // 碎屑（唔用加色，有重量感）
    this.debris = scene.add.particles(0, 0, 'px_spark', {
      speed: { min: 30, max: 140 },
      angle: { min: 0, max: 360 },
      gravityY: 340,
      lifespan: { min: 260, max: 520 },
      scale: { start: 1, end: 0.4 },
      alpha: { start: 1, end: 0 },
      emitting: false,
    }).setDepth(9001);
  }

  // ── 火花爆開 ────────────────────────────────────────────
  burst(x, y, n = 8, tint = 0xffffff) {
    this.sparks.setParticleTint(tint);
    this.sparks.explode(qn(n), x, y);
  }

  // ── 龍捲風像素素材：4 幀程序生成（16×24 格，3px 一格），唔需要外部 PNG ──
  ensureCrack() {
    const sk = this.scene;
    if (!sk.textures.exists('fx_crk3')) {
      const S = 40, B = 3, N = 3;                       // 40 格 × 3px，3 幀（越裂越開）
      const cv = sk.textures.createCanvas('fx_crk3', S * B * N, S * B);
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const arms = 9;
      for (let f = 0; f < N; f++) {
        const ox = f * S * B + (S / 2) * B;
        const grow = 0.45 + f * 0.27;
        for (let a = 0; a < arms; a++) {
          const ang = (a / arms) * Math.PI * 2 + 0.35 + (a % 2) * 0.22;
          const len = (S / 2 - 4) * grow;
          for (let t = 2; t <= len; t++) {
            const jit = Math.sin(t * 1.7 + a * 2.1) * 1.7;          // 鋸齒，唔好直線
            const px = Math.cos(ang) * t - Math.sin(ang) * jit;
            const py = (Math.sin(ang) * t + Math.cos(ang) * jit) * 0.62;   // 壓扁：俯視地面
            const X = Math.round((S / 2 + px)) * B, Y = Math.round((S / 2 + py)) * B;
            if (X < 0 || Y < 0 || X > (S - 1) * B || Y > (S - 1) * B) continue;
            ctx.fillStyle = t < 4 ? '#0d0904' : (t % 3 === 0 ? '#8a5f36' : '#3a2612');
            ctx.fillRect(ox + X, Y, B, B);
            if (t < len * 0.7) { ctx.fillStyle = '#c99055'; ctx.fillRect(ox + X, Y - B, B, B); }
          }
        }
        ctx.fillStyle = '#0f0a04';
        ctx.fillRect(ox + (S / 2 - 1) * B, (S / 2 - 1) * B, B * 3, B * 2);   // 中心碎坑
      }
      cv.refresh();
      for (let f = 0; f < N; f++) cv.add(f, 0, f * S * B, 0, S * B, S * B);
    }
    if (!sk.anims.exists('an_crk3')) {
      sk.anims.create({
        key: 'an_crk3',
        frames: [0, 1, 2].map(f => ({ key: 'fx_crk3', frame: f })),
        frameRate: 16, repeat: 0,
      });
    }
  }
  /** 地裂：All Might 震地時腳下爆開的裂縫（貼地面，唔蓋住角色） */
  crack(x, y) {
    this.ensureCrack();
    if (!this.scene.textures.exists('fx_crk3')) return;
    const spr = this.scene.add.sprite(x, y, 'fx_crk3')
      .setOrigin(0.5, 0.62).setDepth(-50).setScale(0.9).setAlpha(1);
    spr.play('an_crk3');
    this.scene.tweens.add({
      targets: spr, scale: 2.1, alpha: 0, delay: 200, duration: 700,
      ease: 'Quad.easeOut', onComplete: () => spr.destroy(),
    });
  }
  ensureTornado() {
    const sk = this.scene;
    if (!sk.textures.exists('fx_torn4')) {
      const FW = 16, FH = 24, B = 3, N = 4;
      const cv = sk.textures.createCanvas('fx_torn4', FW * N * B, FH * B);
      if (!cv) return;
      const ctx = cv.getContext('2d');
      for (let f = 0; f < N; f++) {
        const ph = (f / N) * Math.PI * 2;
        for (let y = 0; y < FH; y++) {
          const t = y / (FH - 1);
          const hw = 6.4 - t * 5.2;                                  // 上闊下窄：頂部接雲、底部觸地
          const cx = FW / 2 + Math.sin(t * Math.PI * 2.6 + ph) * (0.6 + t * 1.8);
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
            const e = Math.abs(dx) / hw;
            if (e > 1) continue;
            ctx.fillStyle = e > 0.88 ? '#2c6480' : e > 0.7 ? '#4f93b8' : e > 0.4 ? '#8ed2ec' : '#e8faff';
            ctx.fillRect((f * FW + Math.round(cx + dx)) * B, y * B, B, B);
          }
        }
      }
      cv.refresh();
      for (let f = 0; f < N; f++) cv.add(f, 0, f * FW * B, 0, FW * B, FH * B);
    }
    if (!sk.anims.exists('an_torn4')) {
      sk.anims.create({
        key: 'an_torn4',
        frames: [0, 1, 2, 3].map(f => ({ key: 'fx_torn4', frame: f })),
        frameRate: 14, repeat: -1,
      });
    }
  }

  // ── 攻擊：一圈龍捲風先圍住主角，再向外飛散 ──────────────────
  tornado(x, y, n = 5) {
    this.ensureTornado();
    if (!this.scene.textures.exists('fx_torn4')) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.45;
      const spr = this.scene.add.sprite(
        x + Math.cos(a) * 42, y + Math.sin(a) * 25, 'fx_torn4',
      ).setOrigin(0.5, 1).setDepth(y + 4 + i * 0.01).setScale(0.8);
      spr.play('an_torn4');
      this.scene.tweens.add({
        targets: spr,
        x: x + Math.cos(a) * 132,
        y: y + Math.sin(a) * 79,
        scale: 1.45,
        alpha: 0,
        duration: 470,
        ease: 'Cubic.easeOut',
        onComplete: () => spr.destroy(),
      });
    }
    this.burst(x, y, 6, 0xdff4ff);
  }

  // ── 碎屑（打擊感）──────────────────────────────────────
  chips(x, y, n = 5, tint = 0xffffff) {
    if (this.noChips) return;          // All Might：腳下不再噴藍白色碎屑
    this.debris.setParticleTint(tint);
    this.debris.explode(qn(n), x, y);
  }

  // ── 斬擊：彎月帶由窄變闊、同時抽淡 ────────────────────────
  slash(x, y, angle, range, tint = 0xfff2cc) {
    const sc = range / 76;
    for (let i = 0; i < 2; i++) {
      const spr = this.scene.add.image(x, y - 18, 'fx_pie')
        .setDepth(y + 1 + i)
        .setRotation(angle)
        .setScale(sc * (0.82 + i * 0.18))
        .setTint(tint)
        .setAlpha(i === 0 ? 0.7 : 0.35);
      this.scene.tweens.add({
        targets: spr,
        alpha: 0,
        scaleX: sc * (1.1 + i * 0.25),
        scaleY: sc * (1.1 + i * 0.25),
        duration: 150 + i * 60,
        ease: 'Cubic.easeOut',
        onComplete: () => spr.destroy(),
      });
    }
  }

  // ── 衝擊環：兩層 + 邊緣火花 ──────────────────────────────
  ring(x, y, radius, tint = 0xbfe9ff, opts = {}) {
    if (this.noRing) return;      // All Might：不要白色圓圈
    const base = radius / 58;
    for (let i = 0; i < 2; i++) {
      const spr = this.scene.add.image(x, y, 'fx_ring')
        .setDepth(y - 0.5 - i * 0.1)
        .setScale(base * (0.55 - i * 0.12))
        .setTint(tint)
        .setAlpha(i === 0 ? 0.95 : 0.45);
      this.scene.tweens.add({
        targets: spr,
        scale: base * (1.06 + i * 0.22),
        duration: 130,
        ease: 'Cubic.easeOut',
      });
      // 先張開（130ms）再慢慢淡出（合共 ~1 秒）。
      // 參考 RO Survivor：範圍圈係「玩者要讀到」的資訊，不是一閃即逝的特效。
      this.scene.tweens.add({
        targets: spr,
        alpha: 0,
        delay: 170,
        duration: 760 + i * 140,
        ease: 'Quad.easeIn',
        onComplete: () => spr.destroy(),
      });
    }
    if (opts.sparks !== false) {
      // 沿圓周平均灑火花，令「範圍」讀得出來
      const n = Math.min(14, Math.max(6, Math.round(radius / 22)));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        this.burst(x + Math.cos(a) * radius * 0.75, y + Math.sin(a) * radius * 0.55, 1, tint);
      }
    }
    if (opts.decal) this.decal(x, y, radius, tint);
  }

  // ── 地面焦痕（技能落地痕跡）──────────────────────────────
  decal(x, y, radius, tint = 0x000000, life = 1400) {
    const spr = this.scene.add.image(x, y, 'decal')
      .setDepth(y - 2)
      .setScale((radius / 32) * 0.9)
      .setAlpha(0.5)
      .setTint(tint);
    this.scene.tweens.add({
      targets: spr, alpha: 0, duration: life, ease: 'Quad.easeIn',
      onComplete: () => spr.destroy(),
    });
  }

  // ── 光柱：由地升起再收 ───────────────────────────────────
  pillar(x, y, tint = 0xfff3c4, h = 1) {
    const spr = this.scene.add.image(x, y + 10, 'fx_pillar')
      .setOrigin(0.5, 1)
      .setDepth(y + 2)
      .setTint(tint)
      .setAlpha(0.9)
      .setScale(1, 0.2);
    this.scene.tweens.add({
      targets: spr, scaleY: h, alpha: 0.55, duration: 120, ease: 'Cubic.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: spr, alpha: 0, scaleX: 1.6, duration: 260,
          onComplete: () => spr.destroy(),
        });
      },
    });
  }

  // ── 光束：由起點射出，沿途灑火花 ─────────────────────────
  beam(x, y, angle, len, tint = 0xfff2a8) {
    const spr = this.scene.add.image(x, y, 'fx_beam')
      .setOrigin(0, 0.5)
      .setDepth(y + 2)
      .setRotation(angle)
      .setTint(tint)
      .setAlpha(0.95)
      .setScale(0.2, 1.4);
    this.scene.tweens.add({
      targets: spr, scaleX: len / 160, duration: 90, ease: 'Cubic.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: spr, alpha: 0, duration: 180,
          onComplete: () => spr.destroy(),
        });
      },
    });
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      this.burst(x + Math.cos(angle) * len * t, y + Math.sin(angle) * len * t, 2, tint);
    }
  }

  // ── 環身光環（buff / 開技）──────────────────────────────
  aura(target, radius, tint = 0xffd08a, ms = 700) {
    if (this.noRing) return;      // All Might：不要白色圓圈
    const spr = this.scene.add.image(target.x, target.y, 'fx_ring')
      .setDepth(target.y - 0.6)
      .setScale(radius / 58 * 0.5)
      .setTint(tint)
      .setAlpha(0.9);
    this.scene.tweens.add({
      targets: spr, scale: radius / 58, alpha: 0, duration: ms,
      ease: 'Sine.easeOut', onComplete: () => spr.destroy(),
    });
    this.burst(target.x, target.y - 20, 10, tint);
  }

  // ── 升級 ─────────────────────────────────────────────────
  levelUp(target) {
    this.ring(target.x, target.y, 150, 0xffe38a);
    this.pillar(target.x, target.y + 20, 0xffe38a, 1.2);
    this.burst(target.x, target.y - 30, 20, 0xfff0b0);
  }
}
