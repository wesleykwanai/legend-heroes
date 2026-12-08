// 出怪系統：按時間選階段、按 rate 累積出怪、低於 min 就快速補、時間到出 Boss。
//
// 兩種出怪來源，缺一不可：
//   rate → 節奏（源源不絕地來）
//   min  → 壓力（場上永遠維持一定密度，殺多少補多少）
//
// 只有 rate 的話，玩家 DPS 一旦追過出怪速度，畫面就會清空 → 遊戲失去張力。
import { WAVES } from '../data/waves.js';
import { RUN } from '../data/config.js';
import { Q } from './perf.js';

const TOP_INTERVAL = 0.08;   // 保底補怪的間隔（秒）→ 12.5 隻/秒，但只補到 min 為止

export class Spawner {
  constructor(scene) {
    this.scene = scene;
    this.acc = 0;
    this.top = 0;
    this.bossSpawned = new Set();
  }

  stageIdx(t) {
    let i = 0;
    WAVES.forEach((w, j) => { if (t >= w.t) i = j; });
    return i;
  }

  stageAt(t) {
    let cur = WAVES[0];
    for (const w of WAVES) if (t >= w.t) cur = w;
    return cur;
  }

  // 每張地圖有自己的怪物池 [早, 早, 中, 晚]，唔用波次表的 mobs。
  // 隨階段推進，可用種類由 1 種慢慢開放到全部 → 新圖唔會一開始就出大佬。
  spawnOne(stage, t) {
    const pool = (this.scene.map && this.scene.map.mobs) || stage.mobs;
    const k = Math.max(1, Math.min(pool.length, 1 + Math.floor(this.stageIdx(t ?? 0) / 3)));
    const id = pool[(this.scene.rng() * k) | 0];
    this.scene.spawnEnemy(id);
  }

  update(t, dt) {
    // Boss
    RUN.bossAt.forEach((sec, i) => {
      if (t >= sec && !this.bossSpawned.has(i)) {
        this.bossSpawned.add(i);
        this.scene.spawnBoss(i);
      }
    });

    const cap = Math.round(RUN.maxEnemies * Q.enemyScale);
    const alive = this.scene.enemies.countActive(true);
    if (alive >= cap) return;

    const stage = this.stageAt(t);
    // min 不可以超過上限的 85%，否則弱機永遠補不滿 → 每幀都狂生 → 卡死
    const min = Math.min(stage.min, Math.floor(cap * 0.85));

    // ── 保底：低於 min 就快速補，直到追上或撞到上限 ──
    if (alive < min) {
      this.top += dt;
      let n = this.scene.enemies.countActive(true);
      while (this.top >= TOP_INTERVAL && n < min && n < cap) {
        this.top -= TOP_INTERVAL;
        this.spawnOne(stage, t);
        n++;
      }
    } else {
      this.top = 0;
    }

    // ── 節奏：按 rate 穩定加壓 ──
    this.acc += stage.rate * dt * RUN.density;
    while (this.acc >= 1 && this.scene.enemies.countActive(true) < cap) {
      this.acc -= 1;
      this.spawnOne(stage, t);
    }
    if (this.acc > 4) this.acc = 4;   // 撞到上限時不要把額度無限囤積
  }
}
