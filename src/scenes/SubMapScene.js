// ══════════════════════════════════════════════════════════════
//  SubMapScene — 秘境（迷你地圖）子地圖場景
//  這是一張「完整但短」的地圖：自己的地形、小怪、小王、環境機關，
//  讀 40–70 秒（小王 40–60 秒出現，70 秒未完就崩塌）。
//  打完（或崩塌）就返原本場，原本場的 5 分鐘計時凍結唔計。
// ══════════════════════════════════════════════════════════════
import { preloadHero, attachHero, tickHero, heroAttack, heroHurt, heroIdleKey } from '../systems/heroArt.js';
import { ENEMIES } from '../data/enemies.js';
import { getMap } from '../data/maps.js';
import { WORLD } from '../data/config.js';
import { SubHazards, applyRealmReward } from '../systems/minimap.js';
import { hud } from '../ui/hud.js';
import { sfx } from '../systems/sfx.js';
import { Fx } from '../systems/fx.js';
import { pfx } from '../systems/pfx.js';
import { attachFoe } from '../systems/monsterArt.js';
import { bossTex } from '../systems/bossArt.js';

// ★ 小王最遲 55 秒出（舊 60）：60 秒才出 + 距離 480px，慢小王（brute 37px/s）行到來已經 70 秒崩塌。
const BOSS_MIN = 40, BOSS_MAX = 55, HARD_AT = 70;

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
    this.ms = 0;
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
    // ★ 碰撞圈同 GameScene 一樣 11px（預設 body 係整格 64×64 → 怪離遠就撞到）
    this.player.body.setCircle(11, this.player.width / 2 - 11, this.player.height - 11);
    this.fx = new Fx(this);   // m13386：秘境原本冇任何 fx（火花／斬擊弧），同主場景同一套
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

    // ★ 同 GameScene 一樣支援方向鍵（舊碼只認 WASD → 用方向鍵嘅人在秘境完全行唔到）
    this.keys = this.input.keyboard.addKeys({
      up: 'W', down: 'S', left: 'A', right: 'D',
      w: 'UP', s: 'DOWN', a: 'LEFT', d: 'RIGHT',
    });
    // ★ registry 從來冇人放過 'stick'（GameScene 係自己 new Stick() 存放在 this.stick）
    //   → 舊碼永遠 null → 平板／手機完全行唔到；而且 Stick 嘅向量係 .vec 唔係 .x/.y。
    this.stick = this.scene.get('Game')?.stick || null;

    this.cameras.main.fadeIn(240, 0, 0, 0);
    sfx.boss?.();
  }

  spawnFoe(id, isBoss) {
    const def = ENEMIES[id];
    if (!def) return null;
    const a = Math.random() * Math.PI * 2;
    const rad = isBoss ? 260 + Math.random() * 100 : 420 + Math.random() * 120;
    const x = Phaser.Math.Clamp(this.player.x + Math.cos(a) * rad, 40, WORLD.w - 40);
    const y = Phaser.Math.Clamp(this.player.y + Math.sin(a) * rad, 40, WORLD.h - 40);
    const spr = this.enemies.create(x, y, 'e_' + id);
    if (!spr) return null;
    spr.setOrigin(0.5, 1).setDepth(y).setTint(this.map.foeTint);
    // ★ 同主場景一樣換新像素素材（BootScene 已 preload）：小怪 attachFoe、小王 bossTex／boss 動畫。
    //   素材缺失就維持舊程序圖（回 false／null）。
    if (isBoss) {
      const key = bossTex(this, id, def.name);
      if (key) {
        spr.setTexture(key, 0); spr.clearTint();
        if (key.startsWith('bs_')) { spr.bossSheet = key; spr.play(key + '_walk', true); spr.setScale(2.1); }
        else spr.setScale(1.7);
      }
    } else if (attachFoe(this, spr, id)) spr.clearTint();
    const bs = spr.scaleX || 1;
    const hpR = isBoss ? def.r * 1.15 * (1.7 / bs) : def.r;
    spr.body.setCircle(hpR, spr.width / 2 - hpR, spr.height - hpR);
    // ★ 秘境得 40–70 秒（小王 40–60 秒才出、70 秒崩）→ 血量要按玩家攻擊力定。
    //   舊碼跟 def.hp：熔岩 boss brute 300×8×0.9=2160 HP，強力 23 要打 39 秒 → 根本不可能完成。
    const A = this.st.atk || 20, HM = this.st.maxHp || 300;
    spr.maxHp = isBoss ? A * 10 : Math.max(8, Math.min(def.hp * 0.9, A * 3));
    spr.hp = spr.maxHp;
    spr.atk = isBoss ? Math.max(def.atk, Math.round(HM * 0.05)) : Math.max(5, Math.round(HM * 0.018));
    spr.speed = def.speed;
    spr.isBoss = !!isBoss;
    spr.foeId = id;
    return spr;
  }

  onTouch(e) {
    if (this.dead || this.done) return;
    if (this.ms < this.hurtCd) return;
    this.hurtCd = this.ms + 600;
    this.hp -= e.atk || 8;
    try { sfx.hurt(); } catch (_) { /* 音效唔可以搞亂遊戲 */ }
    heroHurt(this.player);
    this.cameras.main.shake(130, 0.006);
    this.player.setTint(0xff6a6a);
    this.time.delayedCall(110, () => this.player?.clearTint?.());
    if (this.hp <= 0) this.end(false, '倒下');
  }

  update(_time, delta) {
    if (this.done) return;
    const dt = Math.min(delta, 60) / 1000;
    this.ms = (this.ms || 0) + delta;
    this.t += dt;
    const p = this.player;

    // 移動
    const k = this.keys, sp = this.st.spd * this.hz.speedMul();
    let vx = 0, vy = 0;
    const sv = this.stick && this.stick.active ? this.stick.vec : null;
    if (k.left.isDown || k.a.isDown || (sv && sv.x < -0.2)) vx -= 1;
    if (k.right.isDown || k.d.isDown || (sv && sv.x > 0.2)) vx += 1;
    if (k.up.isDown || k.w.isDown || (sv && sv.y < -0.2)) vy -= 1;
    if (k.down.isDown || k.s.isDown || (sv && sv.y > 0.2)) vy += 1;
    const len = Math.hypot(vx, vy) || 1;
    p.setVelocity(vx / len * sp, vy / len * sp);
    // ★ tickHero 用速度平方 > 40 判斷行唔行：舊碼傳 -1..1 方向 → 永遠 < 40 → 永遠 idle，冇行走動畫
    tickHero(p, p.body.velocity.x, p.body.velocity.y);
    p.setDepth(p.y);   // 深度跟 y（怪 e.setDepth(e.y)）；唔設就一直 depth 0，怪永遠蓋住主角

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
      // ★ 小王在範圍內就先打小王（唔係打身邊最近嘅小怪）—— 舊碼會被小怪搶走攻擊，40–70 秒內打唔死。
      if (this.boss && this.boss.active && Phaser.Math.Distance.Between(p.x, p.y, this.boss.x, this.boss.y) < bd) {
        best = this.boss;
      } else (this.enemies.getChildren() || []).forEach(e => {
        if (!e.active) return;
        const d = Phaser.Math.Distance.Between(p.x, p.y, e.x, e.y);
        if (d < bd) { bd = d; best = e; }
      });
      if (best) {
        this.hitCd = 0.42;
        heroAttack(p);
        // m13386：秘境內原本完全冇聲冇特效 → 同主場景用同一套 sfx／fx／pfx
        try { sfx.attack(this.job); } catch (_) {}
        this.fx.slash(p.x, p.y, Math.atan2(best.y - p.y, best.x - p.x), 90, 0xfff2cc);
        best.hp -= this.st.atk;
        try { sfx.hit(); } catch (_) {}
        this.fx.burst(best.x, best.y, 4, 0xfff0c0);
        pfx(this, 'hit', best.x, best.y - best.displayHeight * 0.3, { scale: 0.5, depth: best.y + 1 });
        best.setTintFill(0xffffff);
        this.time.delayedCall(70, () => best?.clearTint?.());
        if (best.hp <= 0) {
          try { sfx.kill(!!best.isBoss); } catch (_) {}
          pfx(this, 'death', best.x, best.y, { scale: best.isBoss ? 1.2 : 0.55, depth: best.y - 1 });
          this.fx.chips(best.x, best.y, best.isBoss ? 10 : 4, 0xd8d0c0);
          best.setActive(false).setVisible(false); best.body.enable = false;
        }
      }
    }

    this.hz.update(dt);

    // HUD
    // ★ 主相機 zoom = OS（main.js wrapper 設）→ scrollFactor 0 嘅物件會以「畫面中央」縮放：
    //   設計座標要加 (cam.width − cam.width/zoom)/2 才對得返螢幕位置，否則整個 HUD 飛出畫面外。
    const cam = this.cameras.main;
    const hx = (cam.width - cam.width / cam.zoom) / 2, hy = (cam.height - cam.height / cam.zoom) / 2;
    const left = Math.max(0, Math.round(HARD_AT - this.t));
    this.txt.setText(`秘境「${this.realm.name}」　${left}s　${this.boss ? '小王已出現' : '小王潛伏中'}`);
    this.txt.setPosition(20 + hx, 16 + hy);
    const w = Math.max(0, 220 * (this.hp / this.st.maxHp));
    this.hpFill.width = w;
    this.hpBar.setPosition(20 + hx, 52 + hy); this.hpFill.setPosition(20 + hx, 52 + hy);
  }

  end(won, why = '') {
    if (this.done) return;
    this.done = true;
    this.won = won;
    const parent = this.scene.get('Game');
    this.player.setVelocity(0, 0);
    this.hz.destroy();

    if (won) {
      applyRealmReward(parent, this.realm);
      hud.toast(`秘境「${this.realm.name}」完成 —— ${this.realm.reward.text}`, 3000);
      sfx.levelup?.();
      this.fx.levelUp(this.player);
      pfx(this, 'levelup', this.player.x, this.player.y, { depth: this.player.y + 2 });
    } else {
      hud.toast(`${why}：無獎勵返回`, 2400);
    }

    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.time.delayedCall(340, () => {
      this.scene.stop();
      const modal = parent && (parent.scene.isActive('LevelUp') || parent.scene.isActive('Quiz') || parent.scene.isActive('Pause'));
      // ★ 奖勵若是「立即升一級」：applyRealmReward 會開 LevelUp 模態區（會 pause Game），
      //   兩者都在同一 timeline 裡：若仁後直接 resumeRun() 就會把 Game 徟了半小時（面板在前面但你被 8紛 怪追著打）。
      if (parent) {
        if (!modal) parent.resumeRun();
        parent.grantInvuln(10000);
      }
    });
  }
}
