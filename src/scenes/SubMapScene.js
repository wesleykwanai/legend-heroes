// ══════════════════════════════════════════════════════════════
//  SubMapScene — 秘境（迷你地圖）子地圖場景
//  這是一張「完整但短」的地圖：自己的地形、小怪、小王、環境機關，
//  讀 40–70 秒（小王 40–60 秒出現，70 秒未完就崩塌）。
//  打完（或崩塌）就返原本場，原本場的 5 分鐘計時凍結唔計。
// ══════════════════════════════════════════════════════════════
import { preloadHero, attachHero, tickHero, heroAttack, heroIdleKey } from '../systems/heroArt.js';
import { ENEMIES } from '../data/enemies.js';
import { getMap } from '../data/maps.js';
import { WORLD } from '../data/config.js';
import { SubHazards, applyRealmReward } from '../systems/minimap.js';
import { hud } from '../ui/hud.js';
import { sfx } from '../systems/sfx.js';

const BOSS_MIN = 40, BOSS_MAX = 60, HARD_AT = 70;

export class SubMapScene extends Phaser.Scene {
  constructor() { super('SubMap'); }

  init(data) {
    this.realm = data.realm;
    this.job = data.job || 'warrior';
    this.st = data.stats || { atk: 20, spd: 190, maxHp: 300 };
    this.hp = this.st.maxHp;
    this.won = false;
    this.done = false;
    this.t = 0;
    this.bossAt = Phaser.Math.Between(BOSS_MIN, BOSS_MAX);
    this.boss = null;
    this.nextSpawn = 0.6;
    this.spawned = 0;
    this.hitCd = 0;
    this.hurtCd = 0;
    this.dead = false;
  }

  preload() { preloadHero(this); }

  create() {
    const map = getMap(this.realm.mapId) || getMap('forest');
    this.map = map;
    this.physics.world.setBounds(0, 0, WORLD.w, WORLD.h);

    this.add.tileSprite(0, 0, WORLD.w, WORLD.h, 'gnd_' + map.id).setOrigin(0).setDepth(0);
    this.cameras.main.setBackgroundColor(map.theme.bg);
    this.cameras.main.setBounds(0, 0, WORLD.w, WORLD.h);

    const px = WORLD.w * 0.5, py = WORLD.h * 0.5;
    this.player = this.physics.add.sprite(px, py, 'p_' + this.job);
    this.player.setCollideWorldBounds(true);
    this.player.setOrigin(0.5, 0.9);
    this.heroArt = attachHero(this, this.player, this.job);
    this.cameras.main.startFollow(this.player, true, 0.15, 0.15);
    this.cameras.main.setZoom(Phaser.Math.Clamp(this.scale.width / 1000, 0.85, 1.3));

    this.enemies = this.physics.add.group();
    this.physics.add.overlap(this.player, this.enemies, (_p, e) => this.onTouch(e), null, this);

    // 環境機關
    this.hz = new SubHazards(this);
    this.hz.start(this.realm);

    // HUD（自己一套，唔碰主場景 DOM HUD）
    this.txt = this.add.text(20, 16, '', {
      fontFamily: 'system-ui, sans-serif', fontSize: '20px', color: '#ffffff',
      stroke: '#000', strokeThickness: 4,
    }).setScrollFactor(0).setDepth(950000);
    this.hpBar = this.add.rectangle(0, 0, 220, 14, 0x000000, 0.6).setOrigin(0, 0).setScrollFactor(0).setDepth(950000);
    this.hpFill = this.add.rectangle(0, 0, 220, 14, 0x4fd07a).setOrigin(0, 0).setScrollFactor(0).setDepth(950001);

    this.keys = this.input.keyboard.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D' });
    this.stick = this.registry.get('stick') || null;

    this.cameras.main.fadeIn(240, 0, 0, 0);
    sfx.boss?.();
  }

  spawnFoe(id, isBoss) {
    const def = ENEMIES[id];
    if (!def) return null;
    const a = Math.random() * Math.PI * 2;
    const rad = 420 + Math.random() * 120;
    const x = Phaser.Math.Clamp(this.player.x + Math.cos(a) * rad, 40, WORLD.w - 40);
    const y = Phaser.Math.Clamp(this.player.y + Math.sin(a) * rad, 40, WORLD.h - 40);
    const spr = this.enemies.create(x, y, 'e_' + id);
    if (!spr) return null;
    spr.setOrigin(0.5, 1).setDepth(y).setTint(this.map.foeTint);
    spr.body.setCircle(def.r, spr.width / 2 - def.r, spr.height - def.r);
    const mul = isBoss ? 8 : 1;
    spr.maxHp = def.hp * mul * 0.9;
    spr.hp = spr.maxHp;
    spr.atk = def.atk * (isBoss ? 1.6 : 1);
    spr.speed = def.speed * (isBoss ? 0.8 : 1);
    spr.isBoss = !!isBoss;
    spr.foeId = id;
    return spr;
  }

  onTouch(e) {
    if (this.dead || this.done) return;
    if (this.ms < this.hurtCd) return;
    this.hurtCd = this.ms + 600;
    this.hp -= e.atk || 8;
    this.player.setTint(0xff8080);
    this.time.delayedCall(160, () => this.player?.clearTint?.());
    if (this.hp <= 0) this.end(false, '倒下');
  }

  update(_time, delta) {
    if (this.done) return;
    const dt = Math.min(delta, 60) / 1000;
    this.ms = (this.ms || 0) + delta;
    this.t += dt;
    const p = this.player;

    // 移動
    const k = this.keys, sp = this.st.spd * (this.map.id ? 1 : 1);
    let vx = 0, vy = 0;
    if (k.left.isDown || this.stick?.x < -0.2) vx -= 1;
    if (k.right.isDown || this.stick?.x > 0.2) vx += 1;
    if (k.up.isDown || this.stick?.y < -0.2) vy -= 1;
    if (k.down.isDown || this.stick?.y > 0.2) vy += 1;
    const len = Math.hypot(vx, vy) || 1;
    p.setVelocity(vx / len * sp, vy / len * sp);
    tickHero(p, vx / len, vy / len);

    // 出怪 / 出小王
    if (this.t >= this.nextSpawn && this.spawned < 30) {
      this.nextSpawn = this.t + 1.5; this.spawned++;
      const f = this.realm.foes;
      this.spawnFoe(f[Phaser.Math.Between(0, f.length - 1)], false);
    }
    if (!this.boss && this.t >= this.bossAt) {
      this.boss = this.spawnFoe(this.realm.boss, true);
      hud.toast('小王出現了！', 1600);
    }
    if (this.boss && (!this.boss.active || this.boss.hp <= 0)) { this.end(true); return; }
    if (this.t >= HARD_AT) { this.end(false, '秘境崩塌'); return; }

    // 怪物追主角
    (this.enemies.getChildren() || []).forEach(e => {
      if (!e.active) return;
      const a = Math.atan2(p.y - e.y, p.x - e.x);
      e.setVelocity(Math.cos(a) * e.speed, Math.sin(a) * e.speed);
      e.setDepth(e.y);
    });

    // 自動攻擊：每 hitCd 打最近一隻（範圍 120）
    this.hitCd -= dt;
    if (this.hitCd <= 0) {
      let best = null, bd = 130;
      (this.enemies.getChildren() || []).forEach(e => {
        if (!e.active) return;
        const d = Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y);
        if (d < bd) { bd = d; best = e; }
      });
      if (best) {
        this.hitCd = 0.42;
        heroAttack(p);
        best.hp -= this.st.atk;
        best.setTintFill(0xffffff);
        this.time.delayedCall(70, () => best?.clearTint?.());
        if (best.hp <= 0) { best.setActive(false).setVisible(false); best.body.enable = false; }
      }
    }

    this.hz.update(dt);

    // HUD
    const left = Math.max(0, Math.round(HARD_AT - this.t));
    this.txt.setText(`秘境「${this.realm.name}」　${left}s　${this.boss ? '小王已出現' : '小王潛伏中'}`);
    const w = Math.max(0, 220 * (this.hp / this.st.maxHp));
    this.hpFill.width = w;
    this.hpBar.setPosition(20, 52); this.hpFill.setPosition(20, 52);
  }

  end(won, why = '') {
    if (this.done) return;
    this.done = true;
    const parent = this.scene.get('Game');
    this.player.setVelocity(0, 0);
    this.hz.destroy();

    if (won) {
      applyRealmReward(parent, this.realm);
      hud.toast(`秘境「${this.realm.name}」完成 —— ${this.realm.reward.text}`, 3000);
      sfx.levelup?.();
    } else {
      hud.toast(`${why}：無獎勵返回`, 2400);
    }

    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.time.delayedCall(340, () => {
      this.scene.stop();
      if (parent && parent.scene.isPaused('Game')) parent.scene.resume('Game');
      // 無敵只限「返到原本那張圖」之後 —— 秘境裡面一律不給無敵。
      if (parent) { parent.resumeRun(); parent.grantInvuln(15000); }
    });
  }
}
