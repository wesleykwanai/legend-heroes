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
  // 龍捲風：程序生成像素貼圖（6 幀）
  // 真實感來源：① 上闊下窄的實際漏斗剖面 ② 斜向條紋隨幀移動 = 旋轉
  //   ③ 左暗右亮的單一光源 ④ 底部揚塵（闊出去）⑤ 頂部接雲的霧邊
  ensureTornado() {
    const sk = this.scene;
    const KEY = 'fx_torn6';
    if (!sk.textures.exists(KEY)) {
      const FW = 20, FH = 28, B = 3, N = 6;
      const cv = sk.textures.createCanvas(KEY, FW * N * B, FH * B);
      if (!cv) return;
      const g = cv.getContext('2d');
      const SH = ['#123c52', '#1f6a8c', '#2f8fb4', '#5fb6d6', '#9fdcf0', '#e8fbff'];
      const rnd = (i) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
      for (let f = 0; f < N; f++) {
        const ph = (f / N) * Math.PI * 2;
        for (let y = 0; y < FH; y++) {
          const t = y / (FH - 1);
          let hw = 1.0 + 6.3 * Math.pow(1 - t, 1.25);          // 上闊下窄（真實漏斗）
          if (t > 0.9) hw += 2.6 * (t - 0.9) / 0.1;            // 底部揚塵向外撐開
          const lean = 1.1 * t * t;                            // 底部微微向右傾
          const wob = Math.sin(t * 7.5 + ph) * (0.25 + t * 0.7);
          const cx = FW / 2 - 1 + lean + wob;
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
            const e = Math.abs(dx) / hw;
            if (e > 1) continue;
            // 斜向條紋：dx 與 t 同時影響相位 → 每幀相位推進即看起來在轉
            const band = Math.sin(t * 11 - dx * 0.85 + ph * 2.2);
            let lv = 0.5 + 0.5 * band;
            lv *= 0.72 + 0.28 * (dx / hw + 1) * 0.5;            // 光源在右：左暗右亮
            lv *= 1 - 0.55 * Math.pow(e, 3);                    // 邊緣轉暗 → 有立體感
            const idx = Math.max(0, Math.min(SH.length - 1, Math.round(lv * (SH.length - 1))));
            g.fillStyle = SH[idx];
            g.fillRect((f * FW + Math.round(cx + dx)) * B, y * B, B, B);
          }
          // 揚塵：底 3 行加散落像素
          if (t > 0.86) {
            for (let k = 0; k < 3; k++) {
              const rr = rnd(f * 97 + y * 13 + k);
              const px = cx + (rr - 0.5) * (hw * 2 + 4);
              g.fillStyle = rr > 0.5 ? '#6f9a86' : '#a8bfae';
              g.fillRect((f * FW + Math.round(px)) * B, y * B, B, B);
            }
          }
        }
        // 頂部雲霧：最上 2 行額外淺色散點
        for (let k = 0; k < 5; k++) {
          const rr = rnd(f * 31 + k * 7);
          g.fillStyle = '#cfe9f4';
          g.fillRect((f * FW + Math.round(3 + rr * 14)) * B, Math.round(rr * 2) * B, B, B);
        }
      }
      cv.refresh();
      for (let f = 0; f < N; f++) cv.add(f, 0, f * FW * B, 0, FW * B, FH * B);
    }
    if (!sk.anims.exists('an_torn6')) {
      sk.anims.create({
        key: 'an_torn6',
        frames: [0, 1, 2, 3, 4, 5].map(f => ({ key: KEY, frame: f })),
        frameRate: 18, repeat: -1,
      });
    }
  }

  // ── 攻擊：一圈龍捲風先圍住主角，再向外飛散 ──────────────────
  tornado(x, y, n = 5) {
    this.ensureTornado();
    if (!this.scene.textures.exists('fx_torn6')) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.45;
      const spr = this.scene.add.sprite(
        x + Math.cos(a) * 42, y + Math.sin(a) * 25, 'fx_torn6',
      ).setOrigin(0.5, 1).setDepth(y + 4 + i * 0.01);
      // 每個大小／透明度略有差異，睇落似一堆真漏斗而唔係複製品
      const sc0 = 0.62 + Math.random() * 0.34;
      spr.setScale(sc0, sc0 * (0.85 + Math.random() * 0.4)).setAlpha(0.82 + Math.random() * 0.18);
      spr.play('an_torn6');
      spr.anims.setProgress(Math.random());
      this.scene.tweens.add({
        targets: spr,
        x: x + Math.cos(a) * 132,
        y: y + Math.sin(a) * 79,
        scale: sc0 * 1.9,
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
