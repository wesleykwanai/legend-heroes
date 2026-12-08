// ══════════════════════════════════════════════════════════════
//  持續領域（aura）與召喚物（summon / pet）
//
//  這兩個系統原本不存在 —— 之前所有技能都只是「一次性傷害」，
//  所以「荊棘領域」「狼群」其實只是投射物，唔似持續效果。
//  這裡用最少的程式補上：唔需要改 GameScene 的任何一行。
//
//  auraAt(s, opts)   在玩家身上開一個持續傷害圈
//  summon(s, opts)   召喚會跟住玩家、自動射擊的寵物
//
//  兩者都用 Phaser 的 timer / scene 事件，唔會拖慢主迴圈。
// ══════════════════════════════════════════════════════════════

// ── 持續傷害圈 ──────────────────────────────────────────────
// radius 半徑 / dmg 每 tick 傷害 / ms 持續毫秒 / tick 多少毫秒打一次
// follow 是否跟住玩家 / tint 顏色 / tex 貼圖
export function auraAt(s, o) {
  const {
    radius = 140, dmg = 10, ms = 4000, tick = 500,
    follow = true, tint = 0x9fe8ff, tex = 'fx_ring',
  } = o;

  const ring = s.add.image(s.player.x, s.player.y, tex)
    .setTint(tint).setAlpha(0.45).setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(s.player.y - 2);
  ring.setScale((radius * 2) / ring.width);

  const hits = Math.max(1, Math.floor(ms / tick));
  const hurt = () => {
    if (!s.player || !s.player.active) return;
    const cx = follow ? s.player.x : ring.x;
    const cy = follow ? s.player.y : ring.y;
    for (const e of s.enemies.getChildren()) {
      if (!e.active) continue;
      if (Phaser.Math.Distance.Between(cx, cy, e.x, e.y) <= radius) {
        s.damageEnemy(e, dmg);
      }
    }
    if (follow) { ring.x = s.player.x; ring.y = s.player.y; ring.setDepth(s.player.y - 2); }
  };

  s.time.addEvent({ delay: tick, repeat: hits - 1, callback: hurt });
  s.tweens.add({
    targets: ring, alpha: 0.12, duration: ms,
    onUpdate: () => {
      if (follow && s.player && s.player.active) {
        ring.x = s.player.x; ring.y = s.player.y; ring.setDepth(s.player.y - 2);
      }
    },
    onComplete: () => ring.destroy(),
  });
}

// ── 召喚物 ─────────────────────────────────────────────────
// count 數量 / tex 貼圖 / dmg 每發傷害 / ms 存在毫秒 / cd 射擊間隔
export function summon(s, o) {
  const {
    count = 3, tex = 'sum_wolf', tex2 = 'shot_claw',
    dmg = 20, ms = 8000, cd = 700, radius = 60, scale = 1.6, tint,
  } = o;

  s._pets = s._pets || [];
  for (let i = 0; i < count; i++) {
    const p = s.add.image(s.player.x, s.player.y, tex)
      .setDepth(s.player.y).setScale(scale);
    if (tint) p.setTint(tint);
    p._ang = (i / count) * Math.PI * 2;
    p._next = 0;
    p._until = s.ms + ms;
    p._dmg = dmg;
    p._tex2 = tex2;
    p._cd = cd;
    p._radius = radius;
    s._pets.push(p);
  }

  // 只需要註冊一次，之後每一幀自動跑
  if (!s._petHook) {
    s._petHook = true;
    s.events.on('update', () => tickPets(s));
    s.events.once('shutdown', () => { s._petHook = false; s._pets = []; });
  }
}

function tickPets(s) {
  const pets = s._pets;
  if (!pets || !pets.length) return;

  for (let i = pets.length - 1; i >= 0; i--) {
    const p = pets[i];
    if (!p.active || s.ms > p._until || !s.player || !s.player.active) {
      if (p.active) p.destroy();
      pets.splice(i, 1);
      continue;
    }

    // 繞住玩家轉，並平滑跟上
    p._ang += 0.035;
    const tx = s.player.x + Math.cos(p._ang) * p._radius;
    const ty = s.player.y + Math.sin(p._ang) * p._radius;
    p.x += (tx - p.x) * 0.2;
    p.y += (ty - p.y) * 0.2;
    p.setDepth(p.y);

    // 自動射擊最近的敵人
    if (s.ms > p._next) {
      p._next = s.ms + p._cd;
      const e = s.nearestEnemyFrom(p.x, p.y, 460);
      if (e) {
        const a = Math.atan2(e.y - p.y, e.x - p.x);
        s.fireShot({ angle: a, dmg: p._dmg, speed: 640, tex: p._tex2, pierce: 0 });
        s.spark(p.x, p.y, 0xfff2cc);
      }
    }
  }
}
