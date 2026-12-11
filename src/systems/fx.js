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
    this.noRing = false;    // true = 這個角色不要 fx_ring 圓圈（All Might）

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

  // ── 碎屑（打擊感）──────────────────────────────────────
  chips(x, y, n = 5, tint = 0xffffff) {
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
