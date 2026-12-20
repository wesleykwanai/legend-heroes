import { WORLD, RUN, PLAYER, XP, DMG, THEME } from '../data/config.js';
import { JOBS } from '../data/jobs.js';
import { getMap } from '../data/maps.js';
import { getForm } from '../data/forms.js';
import { learn, setBank, beginRun } from '../systems/learning.js';
import { ENEMIES } from '../data/enemies.js';
import { SKILLS, rollChoices } from '../data/skills.js';
import { PROMOTE, CLASSES } from '../data/classes.js';
import { makeRng, seedText } from '../systems/rng.js';
import { DDA, COMBO, REVIVE, LEVELUP_HEAL, RANDOM_BONUS, BOSS } from '../data/config.js';
import { Spawner } from '../systems/spawner.js';
import { Fx } from '../systems/fx.js';
import { Fissure } from '../systems/fissure.js';
import { clears } from '../systems/board.js';
import { Crates } from '../systems/crates.js';
import { BlackHole } from '../systems/blackhole.js';
import { MistGate } from '../systems/mistgate.js';
import { Q, sampleFrame } from '../systems/perf.js';
import { attachHero, tickHero, heroAttack, heroHurt, heroDie, heroIdleKey, preloadHero } from '../systems/heroArt.js';
import { loadMightFx, mightSmash } from '../systems/mightFx.js';
import { pfx } from '../systems/pfx.js';
import { buildHeroTextures } from '../systems/art.js';
import { attachFoe } from '../systems/monsterArt.js';
import { bossTex } from '../systems/bossArt.js';
import { Chests } from '../systems/chests.js';
import { sfx } from '../systems/sfx.js';
import { music } from '../systems/music.js';
import { PROPS } from '../systems/pixel.js';
import { Stick } from '../ui/stick.js';
import { hud } from '../ui/hud.js';
import { DPR } from '../ui/dpr.js';
import { save, load, awardAnswer, markSeen } from '../save.js';
import { applyShop, shardsFor } from '../data/shop.js';
import { DW, DH, OS } from '../ui/design.js';

const BOSS_IDS = ['king', 'queen', 'demon'];

// 固定種子的亂數 → 每次開局地圖擺位一樣，方便你調完影一次唔用再調
function rng(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init(data = {}) {
    // ★ 保衛：任何呼叫點（復活、暫停、舊 save、鏈結）都可能沒帶 job，
    //   或者帶了改名前就的 key。以前直接讀 JOBS[key].hp → create() 拋錯，
    //   場景停在半途，畫面就是「黑底背景 + 一顆按鈕」的假死機。
    const sv = load();
    const fallback = ['warrior', 'swordsman'].find(k => JOBS[k]) || Object.keys(JOBS)[0];
    const want = data.job || sv.job;
    this.jobKey = JOBS[want] ? want : fallback;
    if (want && !JOBS[want]) console.warn('[Game] 不認識的職業 →', want, '改用', this.jobKey);

    this.mapKey = data.map || sv.map || 'mat';
    this.map = getMap(this.mapKey) || getMap('mat');
    this.mapKey = this.map.key || this.mapKey;
    setBank(this.mapKey);        // 數學圖就出數學題
    this.seedIn = Number(data.seed) || 0;
    this.bonusRandom = data.bonus === 'random';   // 選了「隨機」卡：抽到誰不確定，所以有褡償
  }

  preload() {
    // "今日挑戰" 會跳過選角頁，角色圖可能未載；已經有就唔重載
    if (this.textures.exists(heroIdleKey('swordsman'))) return;
    const d = document.createElement('div');
    d.id = 'boot';
    d.innerHTML = '<i></i>Loading…';
    document.body.appendChild(d);
    this.load.once('complete', () => {
      d.classList.add('done');
      setTimeout(() => d.remove(), 350);
    });
    preloadHero(this);
  }

  /** 無敵 N 毫秒（黑洞／石室結束後用） */
  grantInvuln(ms) {
    this.invulnUntil = Math.max(this.invulnUntil, this.ms + ms);
    if (this.player) {
      this.player.setAlpha(0.55);
      this.time.delayedCall(ms, () => { if (this.player && this.player.active) this.player.setAlpha(1); });
    }
    hud.toast(`無敵 ${Math.round(ms / 1000)} 秒`, 1400);
  }

  create() {
    buildHeroTextures(this);   // 保証：萬一跳過選角頁（測試/分享連結）也不會缺圖

    // 保險：任何路徑進入遊戲，都先關掉選單場景。
    // 否則 Title 會繼續渲染，佢嘅文字（學習報告 / 碎片商店 / WASD 提示）
    // 會浮在遊戲畫面上（實測 active 同時有 Title + Game）。
    ['Title', 'Map', 'Select', 'Report', 'Shop', 'Bestiary'].forEach(k => {
      if (this.scene.isActive(k)) this.scene.stop(k);
    });

    const job = JOBS[this.jobKey];
    this.startKey = job.start;   // 起始技能（skillCd 要用它判斷「這是不是職業本命技」）
    this.base = { hp: job.hp, atk: job.atk, speed: job.speed, range: job.range,
                  regen: job.regen || 0, cd: job.cd || 0 };
    this.shopOwned = load().shop || {};
    applyShop(this);          // 碎片商店的永久升級（只改 base，所以不會被 recomputeStats 洗掉）

    // ── 種子：同一種子 = 同一局（出哪隻怪、在哪裡出、精英判定、升級三選一都相同）──
    // 不給種子就用現在時間，變成隨機的一局。
    this.seed = this.seedIn || (Date.now() % 1000000);
    this.rng = makeRng(this.seed);

    // ── 執行狀態 ──
    this.running = true;
    this.paused = false;
    beginRun();   // 本局題目去重歸零
    this.elapsed = 0;      // 秒
    this.formCounter = 0;  // 形態技能計數器（每 N 下觸發）
    this.ms = 0;           // 毫秒（自管時鐘，唔受 scene pause 影響）
    this.invulnUntil = 0;
    this.revives = 0;        // 本局已用復活次數
    this.dying = false;      // 防止同一幀重複觸發死亡流程
    // ★ 必須每局重置：Phaser 重用同一個 Scene 實例，上一局 finish() 把 finished 設成 true 後
    //   永遠不再歸零 → 之後每一局 onDeath() / finish() / 升級 全部 early-return，
    //   就會變成「血量去到 0 都唔會死、又唔會升級」的無敵狀態。
    this.finished = false;
    this.miniBonus = null;      // 秘境獎勵（本局有效）
    this.striking = false;
    this.bossKills = 0;
    this.animT = 0;
    this._surgeAt = 0;
    this._campAt = 0;
    this._campX = undefined;
    this._campY = undefined;
    this._fxGate = 0;
    // ★ 跨局殘留：buffs / 衝擊幀 / 頓帧都是「只寫一次」的狀態，上一局留下的會拖進下一局
    this.buffs = {};
    this._impact = null;
    this._impactT = 0;
    this._impactMs = 0;
    this._hitstopUntil = 0;
    this.dmgSeq = 0;
    this.kills = 0;
    this.killBy = {};   // 逐種怪物的擊殺數，結算頁用
    // 連擊：COMBO 毫秒內有再擊殺就累積，斷了就歸零
    this.combo = 0;
    this.comboUntil = 0;
    this.bestCombo = 0;
    this.level = this.bonusRandom ? RANDOM_BONUS.startLevel : 1;
    this.xp = 0;
    this.pendingLevels = this.level - 1;   // 每升一級給一次三選一，所以 2 級 = 開局先選一次
    this.levelsDone = 0;
    // 本局答題紀錄（只剩復活挑戰在用；結算時做「錯題回顧」）
    this.runQuiz = { tried: 0, ok: 0, wrong: [] };
    this.facing = -Math.PI / 2;
    this.owned = { [job.start]: 1 };
    this.classChain = [this.jobKey];   // 基礎職業；升職後 push 上級職業
    this.cd = { [job.start]: 150 };
    this.dmgPool = [];

    this.maxHp = job.hp;
    this.hp = job.hp;
    this.fx = new Fx(this);
    this.recomputeStats();

    // ── 地面（2.5D：冇平鋪 grid，改用斑塊 + 會遮擋角色的雜物）──
    this.cameras.main.setBackgroundColor(this.map.theme.bg);
    this.buildGround();
    this.physics.world.setBounds(0, 0, WORLD.w, WORLD.h);
    this.cameras.main.setBounds(0, 0, WORLD.w, WORLD.h);

    // ── 玩家（★ 原點設在腳底，sprite.y 就等於地面位置）──
    this.player = this.physics.add.sprite(WORLD.w * 0.25, WORLD.h / 2, 'p_' + this.jobKey);
    // ⚠ setOrigin 必須在 attachHero 之前 —— 否則會蓋掉真像素素材的腳底錨點
    this.player.setOrigin(0.5, 1).setCollideWorldBounds(true);
    this.heroArt = attachHero(this, this.player, this.jobKey);   // false = 素材缺失，用回程式繪製
    this.player.body.setCircle(11, this.player.width / 2 - 11, this.player.height - 11);
    this.player.setDepth(this.player.y);
    // ── 玩家光環：唯一用亮金色畫在地上的東西，一瞬間就找到自己 ──
    this.pRing = this.add.graphics().setDepth(3);

    // 方向 7：additive 提燈光暈，跟隨角色鋪在地面（唔會遮住角色本體）
    this.playerGlow = this.add.image(this.player.x, this.player.y, 'gnd_light')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffb464)
      .setScale(2.2, 1.6)
      .setAlpha(0.16)
      .setDepth(4);

    // 程序生成配樂（零版權）：開局平靜，血量低就轉緊張
    music.start('field');
    // All Might 專屬主題曲：只有這個角色會換走程序生成配樂
    if (this.jobKey === 'gm_might') {
      loadMightFx(this);      // 漫畫擬聲字（延後載入，只限 All Might）
      window.__mightSmash = mightSmash;   // 除錯用：可在 console 觸發
      // 等 2.5 秒的解鎖語音播完，主題曲才入 —— 兩條一齊播會把語音蓋掉
      const theme = (window.__SFX_DATA && window.__SFX_DATA['allmight_theme.mp3'])
        || 'assets/sfx/allmight_theme.mp3';
      this.time.delayedCall(2600, () => { if (this.scene.isActive()) music.useTrack(theme); });
    }
    this.pRing.fillStyle(0xfff3c4, 0.10).fillCircle(0, 0, 30);
    this.pRing.fillStyle(0xfff3c4, 0.10).fillCircle(0, 0, 22);
    this.pRing.lineStyle(2, 0xffe9a8, 0.42).strokeCircle(0, 0, 26);
    // ★ All Might 隱藏腳下光環（用戶說不要白色圓圈）
    if (this.jobKey === 'gm_might') this.pRing.setVisible(false);
    // ★ All Might 完全不要 fx_ring 圓圈（震地擊／迴旋斬／加成光環都拆）
    this.fx.noRing = this.jobKey === 'gm_might';
    this.fx.noChips = this.jobKey === 'gm_might';
    // ★ 音效：All Might 技能太密 → 整體 30%，且完全不播擊殺音
    try {
      sfx.setJob(this.jobKey);
      // ★ 難度旋鈕：預設 normal（用戶 2026-12 決定：hard 之下唔玩 bonus 根本贏不了）。?diff=easy|normal|hard 可即時切換。
      //   All Might 係用戶專用角色，另外乘 MIGHT_EASE 放淡，唔受難度影響。
      const DQ = { easy: { hp: 0.8, atk: 0.8, spd: 0.95 }, normal: { hp: 1, atk: 1, spd: 1 }, hard: { hp: 1.4, atk: 1.25, spd: 1.07 } };
      const dq = (new URLSearchParams(location.search).get('diff') || 'normal').toLowerCase();
      this.diff = DQ[dq] || DQ.hard;
      this.ease = this.jobKey === 'gm_might' ? 0.5 : 1;
      sfx.setScale(this.jobKey === 'gm_might' ? 0.3 : 1);
      // ★ 入場曲 allmight.mp3 還在播時，SMASH 台詞要排到它播完之後
      const au = window.__GM_UNLOCK_AUDIO;
      if (this.jobKey === 'gm_might' && au && !au.ended) {
        sfx.holdSmash(Math.max(0, (au.duration || 0) - (au.currentTime || 0)) + 0.15);
      }
      sfx.setNoKill(false);   // 擊殺音已還原，不再對 All Might 靜音
    } catch (_) { /* 音效不可弄髒開局 */ }
    // ★ 音效總音量：All Might 技能太密，整體壓到 45%（音樂不受影響）
    try { sfx.setScale(this.jobKey === 'gm_might' ? 0.45 : 1); } catch (_) {}
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    // 暗角：用相機內建後處理（唔需要貼圖）。原本畫了 fx_vig 但冇用到。
    if (this.cameras.main.postFX) this.cameras.main.postFX.addVignette(0.5, 0.5, 0.72, 0.5);

    // ── 群組 ──
    this.enemies = this.physics.add.group({ classType: Phaser.Physics.Arcade.Sprite, maxSize: 500 });
    this.bullets = this.physics.add.group({ classType: Phaser.Physics.Arcade.Image, maxSize: 260 });
    this.gems = this.physics.add.group({ classType: Phaser.Physics.Arcade.Image, maxSize: 400 });

    this.physics.add.overlap(this.bullets, this.enemies, this.onBulletHit, null, this);
    this.physics.add.overlap(this.player, this.enemies, this.onTouch, null, this);
    // 敵人發射的危險物（幼龍的火球）。獨立 group，不用與玩家的子彈混在一起。
    this.hazards = this.physics.add.group();
    this.physics.add.overlap(this.player, this.hazards, this.onHazard, null, this);
    // 死亡監察：用獨立計時器，不依賴撞擊。之前只在 onTouch 內檢查 hp<=0，
    // 所以任何非撞擊的血量下降（持續傷害、新技能反震、測試）都會造成
    // 「畫面顯示 0 血但遊戲繼續跑」的死鎖。這個計時器毎 100ms 硬檢查一次。
    this.time.addEvent({
      delay: 100, loop: true,
      callback: () => { if (this.running && this.hp <= 0) this.onDeath(); },
    });
    this.physics.add.overlap(this.player, this.gems, this.onGem, null, this);

    // ── 輸入 ──
    this.keys = this.input.keyboard.addKeys({
      up: 'W', down: 'S', left: 'A', right: 'D',
      w: 'UP', s: 'DOWN', a: 'LEFT', d: 'RIGHT',
      e: 'E',
      esc: 'ESC',
    });
    this.stick = new Stick();
    this.stick.show();
    this.fissures = new Fissure(this);
    this.crates = new Crates(this);
    this.blackhole = new BlackHole(this);
    this.mistgate = new MistGate(this);
    this.chests = new Chests(this);
    this.input.keyboard.on('keydown-ESC', () => this.togglePause());
    document.getElementById('pause').onclick = () => this.togglePause();
    // 離開：不用先叫暫停。第一次點變成「確定?」，3 秒内再點才真的走。
    const lv = document.getElementById('leave');
    if (lv) {
      lv.textContent = '離開'; lv.classList.remove('armed');
      let armed = 0;
      lv.onclick = () => {
        if (Date.now() - armed < 3000) { this.quitToTitle(); return; }
        armed = Date.now();
        lv.textContent = '確定?'; lv.classList.add('armed');
        this.time.delayedCall(3000, () => {
          if (lv) { lv.textContent = '離開'; lv.classList.remove('armed'); }
        });
      };
    }

    // ── 出怪 ──
    this.spawner = new Spawner(this);

    // ── 相機縮放 + HUD ──
    this.fitCamera();
    this.scale.on('resize', this.fitCamera, this);
    hud.show(true);
    hud.setSkills(this.skillList());
    hud.update(this.hudData());
    hud.toast(`撐 ${RUN.duration / 60} 分鐘！用 WASD / 方向鍵移動，攻擊全自動`);
    if (this.bonusRandom) {
      this.time.delayedCall(1200, () => hud.toast(
        `命運加成：起始 ${RANDOM_BONUS.startLevel} 級 · 經驗 +${Math.round((RANDOM_BONUS.xpMul - 1) * 100)}%`, 3000));
    }

    // 任何彈窗（升級／答題／石室／暫停）都會 pause 本場景 → HUD 收起來，
    // 否則 HP 條同連擊數字會壓在彈窗上面。resume 時一定還原。
    this.events.on('pause', () => hud.show(false));
    // ★ 彈窗期間場景 pause，Phaser 的 Key 物件收不到 keyup → 回來後 isDown 永遠 true，
    //   角色就會自己一路行到地圖角落（用戶報的「無止境行去角落」）。每次 resume 清一次按鍵。
    this.events.on('resume', () => {
      hud.show(true);
      this.clearStuckInput();
    });
    this.game.events.on('blur', this.clearStuckInput, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.fitCamera, this);
      this.stick.hide();
      hud.show(false);
    });
  }

  // ════════════════════════ 每格更新 ════════════════════════
  update(time, delta) {
    this.tickImpact(delta);
    this.syncHitstop();                        // 唔靠計時器，每幀自己解凍
    this.pRing.setPosition(this.player.x, this.player.y + 2);
    if (!this.running) return;
    const dt = Math.min(delta, 60) / 1000;
    sampleFrame(delta);        // 自適應畫質：慢就自動降級（只降不升）
    this.elapsed += dt;

    this.ms += delta;
    this.fissures.update();
    this.crates.update();
    this.blackhole.update();
    this.mistgate.update();
    this.chests.update();

    // 連擊斷了
    if (this.combo > 0 && this.ms > this.comboUntil) {
      this.combo = 0;
      hud.setCombo(0);
    }

    if (this.elapsed >= RUN.duration) return this.finish(true);

    this.movePlayer(dt);
    this.tickSkills(dt);
    this.tickEnemies(dt);
    this.tickBullets();
    this.tickGems(dt);
    this.tickRegen(dt);
    this.spawner.update(this.elapsed, dt);

    // 2.5D 遮擋排序：靠近畫面下方的物件畫在上面。
    // ★ 主角 +40：擊退移除後怪物會直接疊在身上，同 y 的怪物會搶先畫、把主角淹沒。
    // 給主角一個固定優先級，保持永遠看得見（亦讓主角能適度遮住身邊的怪）。
    this.player.setDepth(this.player.y + 150);
    this.pRing.setDepth(this.player.y + 149);

    hud.update(this.hudData());
  }

  /** 清掉「卡住」的輸入：pause／切視窗／彈窗之後，按鍵與搖桿狀態都可能是舊的 */
  clearStuckInput() {
    try { if (this.input.keyboard) this.input.keyboard.resetKeys(); } catch (_) {}
    if (this.stick) {
      this.stick.active = false;
      this.stick.pid = null;
      this.stick.vec.x = 0;
      this.stick.vec.y = 0;
    }
  }

  fitCamera() {
    // 目標視野：1100×620 世界像素。桌面大螢幕可以放大，窄手機必須縮細，
    // 否則 390px 闊的手機只看到 390 個世界像素——怪一出來就已經貼到身。
    // 只走固定級距，不任意取整：像素風在 0.5 / 1 / 2 倍最清，其餘保留中間檔避免大幅跳變。
    // ★ 目標視野（世界單位）跟畫布的 CSS 寬度走：
    //   大螢幕 1100、中螢幕 900、手機 700 → 手機上主角同怪物都會放大約 1.5 倍。
    //   實機（Android 980×297、dpr 2.6）之前固定 1100，主角只有 15 CSS px，細到睇唔清。
    const cssW = (window.__fit && window.__fit.css && window.__fit.css[0]) || DW;
    const target = cssW >= 1050 ? 1100 : cssW >= 780 ? 900 : 700;
    const raw = DW / target;
    const LADDER = [0.5, 0.75, 1, 1.5, 2, 3, 4];
    let z = LADDER[0];
    for (const s of LADDER) if (s <= raw + 0.001) z = s;
    // ★ 相機 zoom 乘 OS：canvas buffer = 設計尺寸 × OS（高清），
    //   zoom 乘 OS 才能看到剛好 DW×DH 的世界。
    this.cameras.main.setZoom(z * OS);
  }

  // ── 地面佈置：明暗斑塊 + 雜物。雜物 depth = y，會真的遮住角色 ──
  buildGround() {
    // 草地貼圖鋪滿全圖（一格 48px）。冇這層，地板就只是一塊深灰純色。
    this.add.tileSprite(0, 0, WORLD.w, WORLD.h, 'gnd_' + this.map.id)
      .setOrigin(0, 0).setDepth(-90);

    const rand = rng(20250101);

    // 大而淡的明暗 / 泥地塊：打散地板，唔可以有邊界感
    for (let i = 0; i < THEME.patches; i++) {
      const x = rand() * WORLD.w, y = rand() * WORLD.h;
      const r = rand();
      const key = r < 0.34 ? 'gnd_dark' : r < 0.58 ? 'gnd_dirt' : 'gnd_light';
      this.add.image(x, y, key)
        .setDepth(-40)
        .setScale(2.6 + rand() * 4.5, 2.0 + rand() * 3.0)
        .setAlpha(0.30 + rand() * 0.30);
    }

    // 大塊污漬暗斑：RO Survivor 質感的主力。低頻、尺度大，把地板壓成「一片泥土」。
    for (let i = 0; i < THEME.blots; i++) {
      this.add.image(rand() * WORLD.w, rand() * WORLD.h, 'gnd_blot')
        .setDepth(-50)
        .setScale(1.5 + rand() * 3.6, 1.3 + rand() * 2.8)
        .setRotation((rand() - 0.5) * 0.9)
        .setAlpha(0.32 + rand() * 0.36)
        .setTint(0x1c211a);
    }

    const cx = WORLD.w / 2, cy = WORLD.h / 2;

    // ── 次生境：三條垂直帶，色調／雜物密度／種類都唔同 ──
    // 只疊半透明染層 + 換雜物袋，唔改 gnd_<map> 貼圖本身，
    // 所以無論如何都唔會弄壞地面繪製。
    const BIOMES = [
      { e: 0.50, tint: 0x24392c, alpha: 0.42, dens: 1.75,   // 密林
        bag: ['pr_grass', 'pr_grass', 'pr_bush', 'pr_bush', 'pr_tree', 'pr_stump', 'pr_rock'] },
      { e: 0.62, tint: 0xd8e0c0, alpha: 0.10, dens: 0.40,   // 空原
        bag: ['pr_grass', 'pr_grass', 'pr_rock', 'pr_rock', 'pr_bush'] },
      { e: 1.00, tint: 0x3a2a44, alpha: 0.38, dens: 1.30,   // 荒墘
        bag: ['pr_rubble', 'pr_rubble', 'pr_pillar', 'pr_pillar', 'pr_stump', 'pr_rock'] },
    ];

    let prevE = 0;
    for (const b of BIOMES) {
      const bx = prevE * WORLD.w;
      const bw = (b.e - prevE) * WORLD.w;

      // 染層：同一張地面貼圖重新上色，只鋪這條帶
      this.add.tileSprite(bx, 0, bw, WORLD.h, 'gnd_' + this.map.id)
        .setOrigin(0, 0).setDepth(-85).setTint(b.tint).setAlpha(b.alpha);

      // 邊界用大片污漬打散那條硬直線
      for (let i = 0; i < 14; i++) {
        this.add.image(bx + (rand() - 0.5) * 170, rand() * WORLD.h, 'gnd_blot')
          .setDepth(-45).setScale(2 + rand() * 3, 1.6 + rand() * 2.4)
          .setAlpha(0.22 + rand() * 0.24).setTint(b.tint);
      }

      // 這條帶自己的雜物
      const n = Math.round(THEME.props * Q.propScale * b.dens * (b.e - prevE));
      for (let i = 0; i < n; i++) {
        const x = bx + rand() * bw, y = rand() * WORLD.h;
        if (Phaser.Math.Distance.Between(x, y, cx, cy) < 220) continue;   // 出生點留空
        this.add.image(x, y, b.bag[(rand() * b.bag.length) | 0])
          .setOrigin(0.5, 1)
          .setDepth(y)
          .setTint(this.map.propTint)
          .setFlipX(rand() < 0.4);
      }
      prevE = b.e;
    }

    // ── 地標：用現有 props 拼，零新貼圖，冇「貼圖唔存在」的風險 ──
    const mark = (mx, my, kind) => {
      if (kind === 'shrine') {                      // 聖所：六柱環 + 地面光暈
        this.add.image(mx, my, 'gnd_light').setDepth(-30).setScale(4.4, 2.8).setAlpha(0.28);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const px = mx + Math.cos(a) * 100, py = my + Math.sin(a) * 70;
          this.add.image(px, py, 'pr_pillar').setOrigin(0.5, 1)
            .setDepth(py).setTint(this.map.propTint).setScale(1.4);
        }
      } else if (kind === 'grove') {                // 殘木林
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.4;
          const rr = 64 + (i % 3) * 36;
          const px = mx + Math.cos(a) * rr, py = my + Math.sin(a) * rr * 0.72;
          this.add.image(px, py, i % 2 ? 'pr_stump' : 'pr_tree').setOrigin(0.5, 1)
            .setDepth(py).setTint(this.map.propTint).setScale(1.15).setFlipX(i % 2 === 0);
        }
      } else {                                      // 瓦磎場
        for (let i = 0; i < 11; i++) {
          const a = (i / 11) * Math.PI * 2;
          const rr = 52 + (i % 4) * 30;
          const px = mx + Math.cos(a) * rr, py = my + Math.sin(a) * rr * 0.8;
          const isPillar = i % 3 === 0;
          this.add.image(px, py, isPillar ? 'pr_pillar' : 'pr_rubble').setOrigin(0.5, 1)
            .setDepth(py).setTint(this.map.propTint).setScale(1.1)
            .setRotation(isPillar ? 0 : (i - 5) * 0.12);
        }
      }
    };
    mark(WORLD.w * 0.17, WORLD.h * 0.28, 'grove');
    mark(WORLD.w * 0.50, WORLD.h * 0.66, 'shrine');
    mark(WORLD.w * 0.85, WORLD.h * 0.30, 'ruin');
    mark(WORLD.w * 0.30, WORLD.h * 0.80, 'ruin');
    mark(WORLD.w * 0.72, WORLD.h * 0.80, 'grove');
  }

  // 4 格行走：p0=中立 p1=左腳前 p2=中立 p3=右腳前
  // 貼圖尺寸全部一樣，所以唔影響碰撞圓同原點
  // Boss sheet 動作：idle / walk 循環；attack 撞到玩家時播一次
  bossAnim(e, state) {
    if (!e.bossSheet || e.bossBusy) return;
    if (state === 'attack') {
      e.bossBusy = true;
      e.play(e.bossSheet + '_attack', true);
      e.once('animationcomplete', () => { e.bossBusy = false; e.bossAnim = null; });
      return;
    }
    if (e.bossAnim !== state) { e.bossAnim = state; e.play(e.bossSheet + '_' + state, true); }
  }

  setWalk(spr, frame) {
    if (spr.getData && spr.getData('heroJob')) {   // 真像素角色：由速度決定 idle / run
      const b = spr.body;
      tickHero(spr, b ? b.velocity.x : 0, b ? b.velocity.y : 0);
      return;
    }
    const k = spr.texture.key;
    const base = k.replace(/_w\d$/, '');
    const want = frame > 0 && this.textures.exists(base + '_w' + frame) ? base + '_w' + frame : base;
    if (k !== want) spr.setTexture(want);
  }

  hudData() {
    return {
      hp: this.hp, maxHp: this.maxHp,
      xp: this.xp, xpNeed: this.xpNeedFor(), lv: this.level,
      time: this.elapsed, kills: this.kills,
    };
  }

  skillList() {
    return Object.entries(this.owned)
      .filter(([k]) => SKILLS[k])
      .map(([k, lv]) => ({ icon: SKILLS[k].icon, name: SKILLS[k].name, lv }));
  }

  // ════════════════════════ 數值 ════════════════════════
  recomputeStats() {
    const prevMax = this.maxHp || 0;
    this.mods = { atkPct: 0, hpPct: 0, spdPct: 0, cdPct: 0, defPct: 0, regen: this.base.regen, pickPct: 0, crit: this.base.crit || 0 };
    for (const [k, lv] of Object.entries(this.owned)) {
      const d = SKILLS[k];
      if (d && d.add) d.add(this.mods, lv);
    }
    if (this.miniBonus) {
      const mb = this.miniBonus;
      this.mods.atkPct += mb.atkPct || 0;
      this.mods.cdPct += mb.cdPct || 0;
      this.mods.hpPct += mb.hpPct || 0;
      this.mods.spdPct += mb.spdPct || 0;
    }
    this.maxHp = this.base.hp * (1 + this.mods.hpPct);
    if (prevMax && this.maxHp > prevMax) this.hp += this.maxHp - prevMax;
    if (this.hp > this.maxHp) this.hp = this.maxHp;
    // 治療移除後，所有「每秒回復」來源（職業天生、商店升級）一律換算成常駐減傷，
    // 否則玩家課金買回血 = 買空氣。1 HP/s ⇒ 1.2% DR，上限 35%。
    if (this.mods.regen > 0) this.mods.defPct += Math.min(0.35, this.mods.regen * 0.012);
  }

  atkPower() {
    return this.base.atk * (1 + this.mods.atkPct) * (1 + this.buffPct('atk'));
  }

  buffAttack(pct, ms) {
    this.buffStat('atk', pct, ms);
  }

  // 通用限時增益：stat = 'atk' | 'spd' | 'def'
  buffStat(stat, pct, ms) {
    if (!this.buffs) this.buffs = {};
    this.buffs[stat] = { pct, until: this.ms + ms };
  }

  buffPct(stat) {
    const b = this.buffs && this.buffs[stat];
    return b && b.until > this.ms ? b.pct : 0;
  }

  // 回血 pct = 0.25 表示回 25% 最大生命（技能與答題獎勵都會用）
  // 答對的獎勵：唔加任何數值，改為「給你主導權」——短暫無敵 + 所有技能即刻冷卻好。
  // 理由：獎勵綁數值 = 數學差的孩子永遠弱 = 學到的無助。
  rewardControl() {
    awardAnswer();                      // 答對 → 累計 3 題換 1 張重擲券
    this.fissures.onCorrect();          // 答對 → 懈怠 -1 層（並由裂隙系統回血）
    this.invulnUntil = this.ms + 3000;
    for (const k of Object.keys(this.cd)) this.cd[k] = 0;
    this.cameras.main.flash(140, 130, 255, 200);
    hud.toast('答對！無敵 3 秒 + 技能全開', 1700);
  }

  // ★ 治療已整組移除（2026-05）：HP 只會減，不會回。
  // 原本的回血量一律換成「同等 % 的限時減傷 4 秒」，所以技能不會變成空包彈，
  // 而卡片上寫幾多 % 就是幾多 % 減傷（數字保留可驗）。
  heal(pct) {
    this.buffStat('def', Math.min(0.55, pct), 4000);
    this.fx.aura(this.player, 130, 0x9fe8ff);
  }

  // ── 死亡 → 復活挑戰 ──────────────────────────────────────────
  onDeath() {
    heroDie(this.player);
    music.stop();
    if (this.dying || this.finished) return;
    // ★ 取証：如果復活挑戰在 HP > 0 時彈出，這行會記下真實數字。
    // 玩家報「未死就彈復活」時，叫佢在 Console 打 window.__death 就一目了然。
    window.__death = { hp: Math.round(this.hp), maxHp: Math.round(this.maxHp), revives: this.revives, ms: Math.round(this.ms), at: new Date().toISOString() };
    // ★ 硬防護：HP 仲有就絕對不可以進入死亡流程。
    // 任何其他呼叫點（計時器、溢出傷害、外來傷害）寫錯都不會再彈出誤導的復活挑戰。
    if (this.hp > 0) return;
    this.dying = true;
    // ★ 真 bug：update() 在 !running 時 early-return，而 onDeath 會把 running 設 false，
    // 所以死亡那一帳的 hud.update() 永遠跑不到 → HUD 凍結在「死前一帳」的血量。
    // 玩家就會見到 6/300（其實已死）同時彈出復活窗。這裡強制歸零並刷新一次。
    this.hp = Math.max(0, this.hp);
    // 直接寫 DOM：死亡時 update() 已經不再跑，不能再靠 hud.update 的內部邏輯。
    const hpT = document.getElementById('hp-text');
    const hpF = document.getElementById('hp-fill');
    if (hpT) hpT.textContent = `0 / ${Math.round(this.maxHp)}`;
    if (hpF) { hpF.style.width = '0%'; hpF.classList.add('low'); }
    hud.update(this.hudData());
    this.running = false;
    this.physics.pause();

    // ★ 玩家反餉：「未死就彈復活」。真正原因不是邏輯錯，是 HP 一歸零就立刻
    // 蓋上題目，沒有「我已經倒下」的瞬間，所以主觀上覺得自己還活著。
    // 先用紅光 + 倒下提示 + 0.65 秒停頓，再彈復活挑戰。
    this.cameras.main.flash(220, 150, 20, 20, false);
    this.cameras.main.shake(220, 0.010);
    hud.toast('你倒下了…', 900);
    sfx.lose();
    this.time.delayedCall(650, () => this.openRevive());
  }

  // 從倒下到彈題目之間的閘，也順手處理「復活次數用完 → 正式結束」
  openRevive() {
    if (this.finished) return;
    if (this.revives >= REVIVE.max) { this.finish(false); return; }
    this.scene.launch('Revive', { game: this, left: REVIVE.max - this.revives });
    this.scene.pause();
  }

  reviveNow() {
    this.revives++;
    this.dying = false;
    this.hp = Math.max(1, Math.round(this.maxHp * REVIVE.hpPct));
    this.invulnUntil = this.ms + REVIVE.invuln;
    this.running = true;
    this.physics.resume();
    this.scene.resume();

    // 復活必須有「清場」的回饋，否則一復活就立即再死，小朋友會覺得被騙
    const dmg = this.base.atk * (1 + this.mods.atkPct + this.buffPct('atk')) * 2;
    this.fx.ring(this.player.x, this.player.y, 260, 0xffe9a8);
    this.blast({
      x: this.player.x, y: this.player.y, radius: 280,
      dmg, knock: 220, tint: 0xffe9a8,
    });
  }

  xpNeedFor(lv = this.level) { return Math.round(XP.first * Math.pow(XP.growth, lv - 1)); }

  pickupRange() { return PLAYER.pickup * (1 + this.mods.pickPct); }

  // ════════════════════════ 移動 ════════════════════════
  movePlayer() {
    const k = this.keys;
    let vx = 0, vy = 0;
    if (k.left.isDown || k.a.isDown) vx -= 1;
    if (k.right.isDown || k.d.isDown) vx += 1;
    if (k.up.isDown || k.w.isDown) vy -= 1;
    if (k.down.isDown || k.s.isDown) vy += 1;
    // 只在手指真正壓住螢幕時才用搖桿，避免殘留向量讓角色自己走
    if (this.stick.active) { vx += this.stick.vec.x; vy += this.stick.vec.y; }

    const len = Math.hypot(vx, vy);
    if (len > 1) { vx /= len; vy /= len; }
    const spd = this.base.speed * (1 + this.mods.spdPct + this.buffPct('spd'));
    this.player.setVelocity(vx * spd, vy * spd);

    // 行走循環：移動時兩格交替，站住就回到第一格
    this.animT = (this.animT || 0) + this.game.loop.delta;
    const moving = (Math.abs(vx) + Math.abs(vy)) > 0.05;
    if (!moving) this.animT = 0;
    this.setWalk(this.player, moving ? Math.floor(this.animT / 96) % 6 : 0);
    if (this.playerGlow) {
      this.playerGlow.x = this.player.x;
      this.playerGlow.y = this.player.y + 10;
    }
    music.setMood(this.hp / this.maxHp < 0.3 ? 'tense' : 'field');
    if (len > 0.2) this.facing = Math.atan2(vy, vx);
    // 真像素角色（heroJob）由 heroArt.tickHero 負責翻轉 —— All Might 原畫面左，
    // 要反過來做，所以唔可以在這裡無條件覆蓋。
    if (Math.abs(vx) > 0.15 && !this.player.getData('heroJob')) this.player.setFlipX(vx < 0);
  }

  // ════════════════════════ 技能 ════════════════════════
  tickSkills(dt) {
    this.checkPromote();
    for (const [key, lv] of Object.entries(this.owned)) {
      const def = SKILLS[key];
      if (!def || def.kind !== 'active') continue;
      this.cd[key] = (this.cd[key] || 0) - dt * 1000;
      if (this.cd[key] <= 0) {
        this.cd[key] = this.skillCd(def);
        heroAttack(this.player);
        // All Might 專屬：唱聲字隨機出現（上一輪完結後 3 秒才可再出）
        if (this.jobKey === 'gm_might') mightSmash(this, this.player.x, this.player.y);
        try { def.cast(this, lv); } catch (err) { console.error('技能出錯:', key, err); }
        this.strike();
        this.checkForm();
      }
    }
  }

  // 出招時壓一下 + 彈一下（只改 scale，唔改座標，所以唔會影響碰撞同深度排序）
  // 形態技能：每 N 下攻擊觸發一次特殊效果
  checkForm() {
    const form = getForm(this.jobKey);
    if (!form) return;
    const unlocked = learn.unitCorrect(form.unlock.unit) >= form.unlock.n;
    if (!unlocked) return;

    this.formCounter++;
    const trigger = { cleave: 3, quake: 5, split: 1, chain: 1, blast: 1, pulse: 0 }[form.effect];
    if (trigger && this.formCounter % trigger !== 0) return;

    this.formCounter = 0;
    this.applyForm(form.effect);
  }

  applyForm(effect) {
    switch (effect) {
      case 'cleave':
        // 橫掃：對前方 120 度範圍內的敵人造成額外傷害 + 震退
        this.enemies.getChildren().forEach(e => {
          if (!e.active) return;
          const dx = e.x - this.player.x, dy = e.y - this.player.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 140) return;
          const ang = Math.atan2(dy, dx);
          const diff = Math.abs(((ang - this.facing) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
          if (diff > 1.0) return;
          e.hp -= this.atk * 0.6;
          const push = 80 / Math.max(dist, 1);
          e.setVelocity(e.body.velocity.x + dx * push, e.body.velocity.y + dy * push);
        });
        this.cameras.main.flash(80, 255, 220, 100);
        break;

      case 'quake':
        // 震飛：對周圍所有敵人造成傷害 + 震退
        this.enemies.getChildren().forEach(e => {
          if (!e.active) return;
          const dx = e.x - this.player.x, dy = e.y - this.player.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 180) return;
          e.hp -= this.atk * 0.4;
          const push = 120 / Math.max(dist, 1);
          e.setVelocity(dx * push, dy * push);
        });
        this.cameras.main.shake(120, 0.008);
        break;

      case 'pulse':
        // 聖環：每 8 秒自動觸發（在 update 裡處理）
        break;

      default:
        // split / chain / blast 在 skills.js 的 cast 裡處理
        break;
    }
  }

  strike() {
    if (this.striking) return;
    this.striking = true;
    this.tweens.add({
      targets: this.player,
      scaleX: 1.14, scaleY: 0.88,
      duration: 70, yoyo: true, ease: 'Quad.easeOut',
      onComplete: () => { this.striking = false; },
    });

    // 拳風：出手方向一道快速拉長淡出的光弧。
    // 像素素材只有 3 格攻擊時，這一格光弧就是「中間那幾格」的代替品。
    // ★ All Might 不出白色光弧：改為一圈龍捲風圍住他、再向外飛散
    if (this.jobKey === 'gm_might') {
      if (!this._fxGate || this.time.now - this._fxGate > 240) {
        this._fxGate = this.time.now;
        // 兩種地面效果隨機出一種：一圈龍捲風，或者腳下地裂（原本兩者都有，後來只剩龍捲風）
        if (Math.random() < 0.5) {
          this.fx.tornado(this.player.x, this.player.y + 10, 5);
          sfx.tornado();
        } else {
          this.fx.crack(this.player.x, this.player.y + 26);
        }
      }
      return;
    }
    const ax = this.player.x + Math.cos(this.facing) * 26;
    const ay = this.player.y + Math.sin(this.facing) * 26;
    const arc = this.add.ellipse(ax, ay, 32, 15, 0xffffff, 0.5)
      .setRotation(this.facing)
      .setDepth(this.player.depth + 1);
    this.tweens.add({
      targets: arc, alpha: 0, scaleX: 1.7, scaleY: 1.2,
      duration: 130, ease: 'Quad.easeOut',
      onComplete: () => arc.destroy(),
    });
  }

  skillCd(def) {
    // 職業起始技能：優先用 jobs.js 的 cd（All Might 彩蛋要自訂攻速）
    const base = (this.startKey && def === SKILLS[this.startKey] && this.base.cd) ? this.base.cd : def.cd;
    const floor = this.jobKey === 'gm_might' ? 80 : 120;
    return Math.max(floor, base * (1 - Math.min(0.7, this.mods.cdPct)));
  }

  nearestEnemyFrom(x, y, maxR = 640, exclude) {
    let best = null, bd = maxR * maxR;
    for (const e of this.enemies.getChildren()) {
      if (!e.active || e === exclude) continue;
      const dx = e.x - x, dy = e.y - y;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  nearestEnemy(maxR = 640) {
    return this.nearestEnemyFrom(this.player.x, this.player.y, maxR);
  }

  aimAngle() {
    const e = this.nearestEnemy(Math.max(520, this.base.range + 240));
    return e ? Math.atan2(e.y - this.player.y, e.x - this.player.x) : this.facing;
  }

  // 近戰扇形
  meleeArc({ range, arc = 1.75, dmg, knock = 0, tint = 0xfff2cc }) {
    try { if (this.jobKey !== 'gm_might') sfx.slash(); } catch (_) { /* 音效永遠唔可以弄髒遊戲主循環 */ }
    const a = this.facing;
    this.fx.slash(this.player.x, this.player.y, a, range, tint);
    this.fx.chips(this.player.x + Math.cos(a) * range * 0.6, this.player.y + Math.sin(a) * range * 0.6, 3, tint);

    for (const e of this.enemies.getChildren()) {
      if (!e.active) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, e.x, e.y);
      if (d > range + e.hpR) continue;
      const ang = Math.atan2(e.y - this.player.y, e.x - this.player.x);
      if (Math.abs(Phaser.Math.Angle.Wrap(ang - a)) > arc / 2) continue;
      // 擊退全關：任何扇形近戰都不再推怪。留 0 是有意——推動 = 怪永遠埋不到身 = 無敵。
      this.damageEnemy(e, dmg, 0, this.player.x, this.player.y);
    }
  }

  // 投射物
  fireShot({ angle, dmg, speed = 520, tex = 'shot_arrow', pierce = 0, scale = 1, tint, slow, slowMs = 0 }) {
    // 箭、法彈、飛刀都是走這條，用貼圖分辨──三種武器應有三種聲音
    try { sfx.attack(this.jobKey); } catch (_) { /* 音效壞了也不可以弄髒遊戲主循環 */ }
    const a = angle === undefined ? this.aimAngle() : angle;
    const off = 26;
    const x = this.player.x + Math.cos(a) * off;
    const y = this.player.y + Math.sin(a) * off;
    const b = this.bullets.get(x, y, tex);
    if (!b) return;
    b.setActive(true).setVisible(true).setDepth(y).setTexture(tex).setScale(scale);
    if (tint) b.setTint(tint); else b.clearTint();
    b.setRotation(a);
    b.body.enable = true;
    b.body.reset(x, y);
    this.physics.velocityFromRotation(a, speed, b.body.velocity);
    b.dmg = dmg;
    b.pierce = pierce;
    b.hits = [];
    b.slowM = slow ? 1 - slow : 0;      // 子彈自帶減速（子彈是 pool 重用，每次都要重設）
    b.slowMs = slowMs;
    b.bornAt = this.ms;
    // 出招閃光：令每一下射擊都看得見
    this.fx.burst(x, y, 3, tint || 0xfff0c0);
  }

  // 範圍爆炸
  blast({ x, y, radius, dmg, knock = 0, tex = 'fx_ring', tint = 0xbfe9ff, slow, slowMs = 0, delay = 0, dot = 0, dotMs = 0, anim }) {
    try { sfx.blast(); } catch (_) {}
    const px = x === undefined ? this.player.x : x;
    const py = y === undefined ? this.player.y : y;

    const apply = () => {
      for (const e of this.enemies.getChildren()) {
        if (!e.active) continue;
        const d = Phaser.Math.Distance.Between(px, py, e.x, e.y);
        if (d > radius + e.hpR) continue;
        // 同上：blast 一律不擊退。knock 參數保留但不再生效，這樣 30+ 個技能
        // 都不用逐個改，也不會再出現「一個技能推出一個安全區」。
        this.damageEnemy(e, dmg, 0, px, py);
        if (slow && e.active) { e.slowUntil = this.ms + slowMs; e.slowM = 1 - slow; }
        if (dot && e.active) { e.dotUntil = this.ms + dotMs; e.dotDmg = dot; e.dotNext = this.ms + 500; }
      }
      // All Might 不要白色範圍圓（用戶指定）；傷害照舊，只去掉圓圈
      if (this.jobKey !== 'gm_might') this.fx.ring(px, py, radius, tint, { decal: radius >= 130 });
      if (anim) this.pfx(anim, px, py, { scale: (radius * 2) / 125, depth: py - 1 });
      this.fx.chips(px, py, radius >= 130 ? 9 : 4, tint);
    };

    if (delay > 0) {
      const warn = this.jobKey === 'gm_might' ? null : this.add.image(px, py, 'fx_ring')
        .setDepth(py - 0.5).setScale(radius / 58).setTint(0xff7a4d).setAlpha(0.55);
      if (warn) this.tweens.add({ targets: warn, alpha: 0.15, duration: delay, yoyo: true, onComplete: () => warn.destroy() });
      this.time.delayedCall(delay, apply);
    } else {
      apply();
    }
  }

  ringFx(x, y, radius, tint) {
    this.fx.ring(x, y, radius, tint);
  }

  spark(x, y, tint = 0xffffff) {
    this.fx.burst(x, y, 5, tint);
  }

  // ════════════════════════ 怪物 ════════════════════════
  spawnEnemy(id, forceX, forceY, forceElite) {
    const def = ENEMIES[id];
    if (!def) return;
    markSeen(id);             // 怪物圖鑑自動登記

    let x = forceX, y = forceY;
    if (x === undefined) {
      const view = Math.max(DW, DH) / (this.cameras.main.zoom / OS);
      // 出場距離：貼近鏡頭邊緣（之前 0.62 太遠，怪物要行 4 秒才入鏡，畫面才空）
      const rad = view * 0.52 + 40;
      const a = this.rng() * Math.PI * 2;
      x = Phaser.Math.Clamp(this.player.x + Math.cos(a) * rad, 40, WORLD.w - 40);
      y = Phaser.Math.Clamp(this.player.y + Math.sin(a) * rad, 40, WORLD.h - 40);
    }

    const spr = this.enemies.get(x, y, 'e_' + id);
    if (!spr) return;

    const min = this.elapsed / 60;
    spr.setActive(true).setVisible(true).setOrigin(0.5, 1).setDepth(y).setAlpha(1).setScale(1);
    spr.setTint(this.map.foeTint);   // ★ 回收再用：順便清掉上一條命的白色閃光
    spr.walkPhase = Math.floor(Math.random() * 3);   // 行走格錯開，唔會全場同步踏步
    spr.setTexture('e_' + id);
    // 新怪物素材（MonsterAnim, CC0）：有素材就換成動畫；冇就保留程序繪製（舊設計全部保留）
    if (attachFoe(this, spr, id)) spr.clearTint();
    // ★ 貼圖變了，高度也變了 → 碰撞圓要重新貼在腳底，唔可以置中
    spr.body.setCircle(def.r, spr.width / 2 - def.r, spr.height - def.r);
    spr.hpR = def.r;
    spr.speedBase = def.speed * (1 + RUN.spdPerMin * min) * this.diff.spd * this.ease;
    // 隱藏式難度：學生答題吃力就放淡、順手就加濃（唔會顯示任何提示）
    const pace = 1 + DDA.pace * learn.momentum();
    // ★ VS 公式：時間因子 × 等級因子。單靠時間永遠追不上玩家的乘算成長。
    spr.maxHp = def.hp * (1 + RUN.hpPerMin * min * pace) * (1 + RUN.hpPerLevel * this.level) * this.diff.hp * this.ease;
    spr.atk = def.atk * (1 + RUN.atkPerMin * min * pace) * this.diff.atk * this.ease;   // ★ pace 要算進攻擊力，唔好被下一行蓋掉
    spr.hp = spr.maxHp;
    spr.xp = def.xp;
    spr.isBoss = !!def.boss;
    spr.slowUntil = 0;
    spr.slowM = 1;
    spr.knockUntil = 0;
    spr.dotUntil = 0;
    spr.dotDmg = 0;
    spr.dotNext = 0;

    // ── 行為原型（在 src/data/enemies.js 用 ai: 'charge' | 'orbit' | 'tank' 指定）──
    spr.ai = def.ai || 'chase';
    spr.shotNext = 0;
    spr.chargeUntil = 0;
    spr.chargeNext = 0;
    spr.orbitDir = Math.random() < 0.5 ? 1 : -1;

    // ── 精英怪：更硬、更大、更慢，掉三倍經驗。給玩家「見到就想先打」的目標 ──
    spr.elite = forceElite || (!def.boss && !def.noElite && this.rng() < 0.07);
    if (spr.elite) {
      spr.maxHp *= 3;
      spr.hp = spr.maxHp;
      spr.atk *= 1.3;
      spr.speedBase *= 0.85;
      spr.xp = Math.round(def.xp * 3);
      spr.hpR = def.r * 1.35;
      spr.setScale(1.35);
      spr.body.setCircle(spr.hpR, spr.width / 2 - spr.hpR, spr.height - spr.hpR);
      spr.setTint(0xffd24d);
    }

    // ── Boss：專屬像素外觀 + 1.7 倍體形 + HP +150% / ATK +60% ──
    if (spr.isBoss) {
      const key = bossTex(this, id, def.name);
      const sheet = !!key && key.startsWith('bs_');
      if (key) { spr.anims.stop(); spr.setTexture(key, 0); }
      if (sheet) { spr.bossSheet = key; spr.play(key + '_idle'); }
      // 新 sheet 每格 64px（內容約 74% 高）→ 2.1 倍放大返回舊版 72px 體形；命中圈保持同舊一樣大
      const bs = sheet ? 2.1 : 1.7;
      spr.hpR = def.r * 1.15 * (1.7 / bs);
      spr.setScale(bs);
      spr.body.setCircle(spr.hpR, spr.width / 2 - spr.hpR, spr.height - spr.hpR);
      // ★ 王改用獨立公式：唔乘玩家等級，唔再 ×2.5（三個乘數疊起來 4 分鐘的王有 11 萬血）
      spr.maxHp = def.hp * BOSS.hpBase * (1 + RUN.hpPerMin * BOSS.timeW * min * pace);
      spr.hp = spr.maxHp;
      spr.atk *= 1.6;
      // 地圖可選 bossTint 區分「同一隻王在不同地圖」；預設暖白（新 sheet 用原色）
      spr.setTint((this.map && this.map.bossTint) || (sheet ? 0xffffff : 0xfff0c0));
      // 呼吸感：微微脹縮，遠處都認得出
      this.tweens.add({
        targets: spr, scaleX: bs * 1.76 / 1.7, scaleY: bs * 1.64 / 1.7,
        duration: 760, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    }

    spr.body.enable = true;
    spr.body.reset(x, y);
    return spr;
  }

  // 通用特效（pixelfx）：All Might 唔食任何通用特效 —— 佢有自己嘅 SMASH。
  pfx(key, x, y, opt) {
    if (this.jobKey === 'gm_might') return null;
    return pfx(this, key, x, y, opt);
  }

  spawnBoss(i) {
    // ★ 一張地圖只有一種王：每一隻都係該圖指定的，唔會輪替。
    const id = (this.map && this.map.boss) || BOSS_IDS[i] || 'demon';
    const b = this.spawnEnemy(id, undefined, undefined);
    if (!b) return;
    // 傳送門：王先在門裡，半秒後才現身（portal 24 格 @30fps ≈ 0.8 秒）
    const show = () => {
      if (!b.active) return;
      b.setVisible(true); b.body.enable = true;
      this.cameras.main.shake(400, 0.008);
      hud.toast(`⚠ ${ENEMIES[id].name} 出現了！`, 2600);
    };
    if (this.jobKey === 'gm_might' || !this.pfx('portal', b.x, b.y, { depth: b.y - 1 })) { show(); return; }
    b.setVisible(false); b.body.enable = false;
    this.time.delayedCall(420, show);
  }

  tickEnemies(dt) {
    const px = this.player.x, py = this.player.y;
    for (const e of this.enemies.getChildren()) {
      if (!e.active) continue;
      e.setDepth(e.y);
      if (Phaser.Math.Distance.Between(px, py, e.x, e.y) > 2200) {
        this.enemies.killAndHide(e);
        e.body.enable = false;
        continue;
      }
      if (this.ms < e.knockUntil) continue;   // 被打退中，唔好蓋掉慣性

      // 中毒：每 500 毫秒跳一次傷害
      if (e.dotUntil) {
        if (this.ms < e.dotUntil) {
          if (this.ms >= (e.dotNext || 0)) {
            e.dotNext = this.ms + 500;
            this.damageEnemy(e, e.dotDmg, 0, e.x, e.y);
            if (!e.active) continue;
          }
        } else {
          e.dotUntil = 0;
        }
      }

      // 精英包圍的計時器。放在這圈裡配一個只穿一次的 guard，
      // 比在 update 裡再插一段好（update 很長，插錯位很容易壞）。
      if (!this._surgeAt) this._surgeAt = 42000;
      if (this.ms > this._surgeAt) { this._surgeAt = this.ms + 42000; this.surge(); }

      // ── 抗露營：自動攻擊不用瞄準，所以「企定定輸出」永遠是最優解。
      //    不逼你動遊戲就沒難度。原地不動超過 campIdle 秒 → 召喚一圈精英。
      if (PLAYER.campIdle > 0) {
        if (this._campX === undefined) { this._campX = px; this._campY = py; this._campAt = this.ms || 0; }
        if (Phaser.Math.Distance.Between(px, py, this._campX, this._campY) > PLAYER.campRadius) {
          this._campX = px; this._campY = py; this._campAt = this.ms || 0;
        } else if (this._campAt && this.ms - this._campAt > PLAYER.campIdle * 1000) {
          this._campAt = this.ms;
          this.surge();
          hud.toast('你被包圍了！快走！', 1500);
        }
      }

      const slow = this.ms < e.slowUntil ? e.slowM : 1;
      let a = Math.atan2(py - e.y, px - e.x);
      // 還在畫面外的遠處用 3 倍速跑進來，入到 420px 就回復正常速度。
      // 這樣開局不會要乾等十幾秒才有怪埋身，而玩家又不會看到怪物突然彈出。
      const dist = Phaser.Math.Distance.Between(px, py, e.x, e.y);
      const far = dist > 420;
      let spd = e.speedBase * slow * (far ? 3 : 1);

      // ── 行為原型：不同的威脅要用不同的應對，否則全部都只是「後退再打」──
      if (e.ai === 'charge') {
        // 慢慢逼近 → 突然衝刺。玩家要學「一見它發光就橫向閃」。
        if (this.ms < e.chargeUntil) {
          spd = e.speedBase * 3.4 * slow;
        } else if (this.ms < e.chargeNext) {
          spd *= 0.5;
        } else if (dist < 340 && !far) {
          e.chargeUntil = this.ms + 460;
          e.chargeNext = this.ms + 2200;
          this.fx.chips(e.x, e.y - 12, 3, 0xffb070);
        }
      } else if (e.ai === 'orbit') {
        // 繞圈：專門剋制扇形近戰，逼玩家換位置而不是原地站撸。
        const side = e.orbitDir || 1;
        if (dist > 210) a = Math.atan2(py - e.y, px - e.x);
        else if (dist < 130) a = Math.atan2(e.y - py, e.x - px);
        else { a += (Math.PI / 2) * side; spd = e.speedBase * 1.15 * slow; }
      } else if (e.ai === 'tank') {
        spd *= 0.65;
      } else if (e.ai === 'ranged') {
        // 幼龍：太近就退、太遠就追，中距離繞圈。每到冷卻就吐火球。
        // 玩家不能原地站撸，必須主動壓上去。
        if (dist < 200) a = Math.atan2(e.y - py, e.x - px);
        else if (dist < 330) { a += Math.PI / 2; spd = e.speedBase * 0.5; }
        else spd = e.speedBase * 1.1;
        if (dist < 400 && this.ms > e.shotNext) {
          e.shotNext = this.ms + 1900;
          this.enemyShot(e);
          this.fx.chips(e.x, e.y - e.hpR * 1.4, 3, 0xff9a5a);
        }
      } else if (e.ai === 'swarm') {
        // 海盜：速度忽快忽慢。一群人同時加速時很嚇人，但也能拉開。
        spd = e.speedBase * (0.85 + Math.sin((this.ms + e.walkPhase * 900) / 260) * 0.4);
      }

      e.setVelocity(Math.cos(a) * spd, Math.sin(a) * spd);
      this.setWalk(e, spd > 4 ? ((Math.floor(this.animT / 110) + e.walkPhase) % 3) + 1 : 0);
      if (e.bossSheet) this.bossAnim(e, spd > 4 ? 'walk' : 'idle');
      e.setFlipX(Math.cos(a) < 0);
    }
  }

  tickBullets() {
    for (const b of this.bullets.getChildren()) {
      if (!b.active) continue;
      b.setDepth(b.y);
      if (this.ms - b.bornAt > 1400 ||
          Phaser.Math.Distance.Between(b.x, b.y, this.player.x, this.player.y) > 1200) {
        b.setActive(false).setVisible(false);
        b.body.enable = false;
      }
    }

    // 敵人火球：1.8 秒後自動消失，不會永久飄在地圖上
    for (const h of this.hazards.getChildren()) {
      if (!h.active) continue;
      h.setDepth(h.y);
      if (this.ms - h.bornAt > 1800) {
        h.setActive(false).setVisible(false);
        h.body.enable = false;
      }
    }
  }

  onBulletHit(bullet, enemy) {
    if (!bullet.active || !enemy.active) return;
    if (bullet.hits.indexOf(enemy) !== -1) return;
    bullet.hits.push(enemy);
    // 用戶 2026-12 決定：子彈也不擊退（跟 blast/meleeArc 一致），否則投射物技能會把怪推走
    this.damageEnemy(enemy, bullet.dmg, 0, bullet.x, bullet.y);
    if (bullet.slowM && enemy.active) {
      enemy.slowUntil = this.ms + bullet.slowMs;
      enemy.slowM = bullet.slowM;
    }
    this.spark(bullet.x, bullet.y, 0xfff0c0);
    if (bullet.hits.length > bullet.pierce) {
      bullet.setActive(false).setVisible(false);
      bullet.body.enable = false;
    }
  }

  damageEnemy(e, dmg, knock, fromX, fromY) {
    if (!e.active) return;
    const crit = Math.random() < (this.mods.crit || 0);
    if (crit) dmg *= 2;
    e.hp -= dmg;
    // 命中微凍 18ms：連續命中會重疊，hitstop 內部已擋（不會累加），
    // 效果是每一擊都「咬得住」，但不會拖慢整局節奏。
    if (e.hp > 0) this.hitstop(18);
    this.dmgNumber(e.x, e.y - e.displayHeight * 0.35, Math.round(dmg), crit);
    this.pfx('hit', e.x, e.y - e.displayHeight * 0.3, { scale: crit ? 0.62 : 0.5, depth: e.y + 1 });
    if (crit) this.cameras.main.shake(70, 0.0035);
    e.setTintFill(0xffffff);
    // ★ 唔可以加 `if (e.active)` 閘：敵人被打死會即刻回收（active=false），
    // 佢就永遠照住白色出場 → 場上會出現一堆無故嘅白色橢圓。
    this.time.delayedCall(60, () => e.setTint(this.map.foeTint));

    if (knock) {
      const a = Math.atan2(e.y - fromY, e.x - fromX);
      e.setVelocity(Math.cos(a) * knock * 5, Math.sin(a) * knock * 5);
      e.knockUntil = this.ms + 130;
    }
    if (e.hp <= 0) {
      this.hitstop(e.isBoss ? 90 : 45);
      if (e.isBoss) this.impactFrame(0xffd27a, 150);   // BOSS 死：衝擊幀
      this.killEnemy(e);
    }
  }

  // ── 連擊 ──────────────────────────────
  bumpCombo() {
    this.combo++;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;
    this.comboUntil = this.ms + COMBO;
    hud.setCombo(this.combo);
    if (this.combo % 5 === 0) sfx.combo(this.combo);
  }

  // 命中硬直：物理世界停一拍再行。只用在暴擊與擊殺，
  // 如果每一下都停，密集戰鬥會變成一格格咁卡。
  // 衝擊幀：一瞬間全屏色閃，漫畫式誇張（參考 00gamedevs 的 Impact Frame）
  impactFrame(tint = 0xffffff, ms = 90) {
    if (this._impact) return;                 // 同時只容許一層，免得疊成白畫面
    const w = DW, h = DH;
    this._impact = this.add.rectangle(w / 2, h / 2, w * 3, h * 3, tint, 0.42)
      .setScrollFactor(0).setDepth(99998).setBlendMode(Phaser.BlendModes.ADD);
    this._impactT = 0;
    this._impactMs = Math.max(40, ms);
  }

  // 用 update 自己數，不用 tween：物理暫停時 tween 也會停，會卡住一層色閃
  tickImpact(delta) {
    if (!this._impact) return;
    this._impactT += delta;
    const p = 1 - this._impactT / this._impactMs;
    if (p <= 0) { this._impact.destroy(); this._impact = null; return; }
    this._impact.setAlpha(0.42 * p);
  }

  hitstop(ms = 45) {
    if (this._hitstopUntil) return;            // 重疊時不累加
    this.physics.world.pause();
    // ★ 用真實時間做截止點，唔用 this.time.delayedCall。
    // 原因：delayedCall 跑在 Scene 自己的時鐘上。只要中途有任何東西 pause 了 Game Scene
    // （升級選卡、答題、復活、暫停選單），時鐘就停 → callback 永遠不 fire →
    // physics.world 永久停在 pause 狀態 = 畫面全靜，但 DOM/WebAudio 照跑。
    this._hitstopUntil = performance.now() + ms;
  }

  // 每次 update 開頭呼叫：到時間就解凍，唔靠計時器
  syncHitstop() {
    if (!this._hitstopUntil) return;
    if (performance.now() < this._hitstopUntil) return;
    this._hitstopUntil = 0;
    this.physics.world.resume();
  }

  // 慢動作：打王最後一下。物理變慢、tween 變慢，但畫面仍在動。
  slowMo(scale = 0.3, ms = 280) {
    const pScale = this.physics.world.timeScale;
    const tScale = this.tweens.timeScale;
    this.physics.world.timeScale = 1 / scale;
    this.tweens.timeScale = scale;
    this.cameras.main.flash(90, 255, 255, 255);
    this.time.delayedCall(ms, () => {
      this.physics.world.timeScale = pScale;
      this.tweens.timeScale = tScale;
    });
  }

  // 連擊愈高，經驗愈多。上限 +50%，避免影響平衡。
  comboMul() {
    return 1 + Math.min(this.combo, 10) * 0.05;
  }

  killEnemy(e) {
    this.kills++;
    const kid = e.getData && e.getData('foeId');
    if (kid) this.killBy[kid] = (this.killBy[kid] || 0) + 1;
    this.bumpCombo();
    sfx.kill(e.isBoss);
    this.spark(e.x, e.y, e.isBoss ? 0xffd24d : 0xffffff);
    this.pfx('death', e.x, e.y, { scale: e.isBoss ? 1.2 : 0.55, depth: e.y - 1 });
    this.fx.chips(e.x, e.y, e.isBoss ? 14 : 4, e.isBoss ? 0xffd24d : 0xd8d0c0);
    if (!e.isBoss) this.cameras.main.shake(60, 0.0028);   // 每一隻雜兵死都有一下微震
    this.dropXp(e.x, e.y, e.xp * this.comboMul());
    if (e.isBoss) {
      this.bossKills = (this.bossKills || 0) + 1;
      this.slowMo(0.28, 320);
      sfx.boss();
      this.cameras.main.shake(300, 0.006);
      hud.toast('王被打倒了！', 2000);
      for (let i = 0; i < 12; i++) this.dropXp(e.x + (Math.random() - 0.5) * 90, e.y + (Math.random() - 0.5) * 90, 1);
    }
    e.setActive(false).setVisible(false);
    e.body.enable = false;
  }

  // 幼龍吐息：一顆紅火球直線飛向玩家當時的位置（不是追蹤彈，所以跑得開）。
  enemyShot(e) {
    const a = Math.atan2(this.player.y - e.y, this.player.x - e.x);
    const h = this.hazards.get(e.x, e.y - e.hpR, 'shot_orb');
    if (!h) return;
    h.setActive(true).setVisible(true).setScale(1.3).setTint(0xff6a3a);
    h.atk = e.atk * 0.8;
    h.bornAt = this.ms;
    h.body.enable = true;
    h.body.reset(e.x, e.y - e.hpR);
    h.setDepth(h.y);
    h.setVelocity(Math.cos(a) * 290, Math.sin(a) * 290);
  }

  onHazard(player, h) {
    if (!h.active) return;
    h.setActive(false).setVisible(false);
    h.body.enable = false;
    this.onTouch(player, h);
  }

  // 精英包圍：每 42 秒一圈 10 隻精英從四面圍上來。這是「壓力」的主要來源，
  // 玩家不能只靠一直後退——那個圈會收。
  surge() {
    const pool = ['crab', 'ghost', 'pirate', 'zombie'];
    const id = pool[Math.floor(this.rng() * pool.length)];
    const r = 470;
    const cnt = 10;
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2;
      this.spawnEnemy(id,
        Phaser.Math.Clamp(this.player.x + Math.cos(a) * r, 40, WORLD.w - 40),
        Phaser.Math.Clamp(this.player.y + Math.sin(a) * r, 40, WORLD.h - 40), true);
    }
    this.cameras.main.shake(260, 0.005);
    hud.toast('⚠ 精英包圍！', 1800);
  }

  onTouch(player, enemy) {
    if (!this.running || !enemy.active) return;
    if (this.ms < this.invulnUntil) return;
    this.invulnUntil = this.ms + PLAYER.invuln;
    if (enemy.bossSheet) this.bossAnim(enemy, 'attack');
    this.hp -= enemy.atk * RUN.touchMult * (1 - Math.min(0.8, this.mods.defPct + this.buffPct('def')));
    sfx.hurt();
    heroHurt(this.player);
    this.cameras.main.shake(130, 0.006);
    // 受傷：紅色閃一下。★ 唔好將角色變半透明（setAlpha(0.4)）——
    // 主角會長期「鬼影」般看不清楚。只看顏色，不看透明度。
    this.player.setTint(0xff6a6a);
    this.time.delayedCall(110, () => this.player.clearTint());
    if (this.hp <= 0) this.onDeath();
  }

  // ════════════════════════ 經驗 / 等級 ════════════════════════
  dropXp(x, y, value) {
    const g = this.gems.get(x, y, 'gem');
    if (!g) return;
    g.setActive(true).setVisible(true).setDepth(y).setScale(1);
    g.body.enable = true;
    g.body.reset(x + (Math.random() - 0.5) * 18, y + (Math.random() - 0.5) * 18);
    g.value = value;
  }

  tickGems() {
    const px = this.player.x, py = this.player.y;
    const r = this.pickupRange();
    for (const g of this.gems.getChildren()) {
      if (!g.active) continue;
      g.setDepth(g.y);
      const d = Phaser.Math.Distance.Between(px, py, g.x, g.y);
      if (d < r) {
        const a = Math.atan2(py - g.y, px - g.x);
        const spd = 240 + (r - d) * 6;
        g.setVelocity(Math.cos(a) * spd, Math.sin(a) * spd);
      } else {
        g.setVelocity(0, 0);
      }
      if (d > 1800) { g.setActive(false).setVisible(false); g.body.enable = false; }
    }
  }

  onGem(player, gem) {
    if (!gem.active) return;
    gem.setActive(false).setVisible(false);
    gem.body.enable = false;
    this.gainXp(gem.value || 1);
  }

  gainXp(n) {
    n = n * (1 - this.fissures.xpPenalty());   // 懈怠疊層：經驗變慢（軟推力）
    this.xp += this.bonusRandom ? Math.round(n * RANDOM_BONUS.xpMul) : n;
    let need = this.xpNeedFor();
    while (this.xp >= need) {
      this.xp -= need;
      this.level++;
      this.pendingLevels++;
      this.fx.levelUp(this.player);
      this.pfx('levelup', this.player.x, this.player.y, { depth: this.player.y + 2 });
      sfx.levelup();
      need = this.xpNeedFor();
    }
    if (this.pendingLevels > 0 && !this.paused) this.checkPending();
  }

  // 再生已完全移除：mods.regen 不再回血，留空是因為 update() 仍在呼叫。
  // 想加回「持續減傷」就在這裡做，不要再碰 this.hp。
  tickRegen(dt) {
    // regen = 每秒回血（jobs.js 的 regen 欄位）。0 就完全冇回復。
    if (this.mods.regen > 0 && this.hp > 0) {
      this.hp = Math.min(this.maxHp, this.hp + this.mods.regen * dt / 1000);
    }
  }

  dmgNumber(x, y, val, crit = false) {
    if (!Q.dmgNumbers) return;          // 低畫質：關掉傷害數字（最貴的文字物件）
    let t = this.dmgPool.find(o => !o.active);
    if (!t) {
      if (this.dmgPool.length >= 26) return;
      t = this.add.text(0, 0, '', {
        fontFamily: 'system-ui, -apple-system, "Microsoft JhengHei", sans-serif',
        fontSize: '22px', color: '#ffe9b0', stroke: '#0b1020', strokeThickness: 5,
      }).setOrigin(0.5).setDepth(900);
      if (!t) return;                  // 保險：文字工廠若被覆蓋壞掉，唔好拖死整個技能
      this.dmgPool.push(t);
    }
    this.tweens.killTweensOf(t);
    t.setActive(true).setVisible(true).setText(crit ? val + '!' : val)
      .setPosition(x + (Math.random() - 0.5) * 14, y - 8 - ((this.dmgSeq = (this.dmgSeq || 0) + 1) % 3) * 9)
      .setAlpha(1).setScale(crit ? 1.95 : 1.35);
    // 不要鏈式：Phaser 的 setColor 在本專案回傳的不是自己，鏈下去會 undefined
    if (crit) { t.setColor('#ffd24d'); t.setFontSize(31); }
    else { t.setColor('#ffe9b0'); t.setFontSize(22); }
    this.tweens.add({
      targets: t, y: y - DMG.rise, alpha: 0, scale: 1, duration: DMG.life, ease: 'Cubic.easeOut',
      onComplete: () => t.setActive(false).setVisible(false),
    });
  }

  // ════════════════════════ 升級 / 出題 ════════════════════════
  checkPending() {
    // ★ 死亡／結算途中不開卡：倒下後 650ms 才彈復活，但這段時間殺怪加經驗
    //   仍然會觸發升級 → 於是「人已死，卻先彈升級卡」，畫面 paused 會令
    //   復活計時器停住，玩家就永遠停在 0 HP。
    if (this.paused || this.dying || this.finished) return;
    if (this.pendingLevels > 0) {
      this.pendingLevels--;
      this.levelsDone++;
      // All Might 彩蛋：沒有技能樹，升級只用來回血，不彈三選一
      if (this.jobKey === 'gm_might') {
        this.hp = Math.min(this.maxHp, this.hp + this.maxHp * LEVELUP_HEAL);
        hud.update(this.hudData());
        return;
      }
      this.openLevelUp();
      return;
    }
  }

  openLevelUp() {
    // 升級回血 30%：揀卡時遊戲暫停，血低時會「揀完卡即刻死」，所以升一級補血
    this.hp = Math.min(this.maxHp, this.hp + this.maxHp * LEVELUP_HEAL);
    hud.update(this.hudData());
    this.paused = true;
    this.running = false;
    this.player.setVelocity(0, 0);
    this.stick.hide();
    this.scene.pause();
    this.scene.launch('LevelUp', {
      game: this,
      choices: rollChoices(this.classChain, this.owned, 3, this.proficiencyTier(), this.rng),
      tier: this.proficiencyTier(),
    });
  }

  // 熟練度：本機累計「通關場次」→ 技能樹解鎖到第幾代（永久，跨局累積）
  proficiencyTier() {
    const n = clears();
    if (n >= 5) return 3;
    if (n >= 2) return 2;
    return 1;
  }

  // ── 職業晉升 ────────────────────────────────────────────
  //  基礎職業的 req 達標就自動晉升。上級職業的技能基礎職業永遠抽不到，
  //  但舊技能全部保留（classChain 只會加，不會減）→ 玩家感覺到自己是同一隻角色在成長。
  checkPromote() {
    const cur = this.classChain[this.classChain.length - 1];
    const p = PROMOTE[cur];
    if (!p || !p.next) return;
    if (this.level < p.req.level || this.elapsed < p.req.time) return;
    this.promote(p.next);
  }

  promote(nextKey) {
    const cls = CLASSES[nextKey];
    if (!cls) return;
    this.classChain.push(nextKey);

    if (cls.buff) {
      // STAGE_GAIN：每次升職的體質增幅乘數（1 = 原設計）。
      // 七段是「累乘」，原本 +15%~30% × 7 段 ≈ ×1.94，後期只剩數字在跳，
      // 所以壓到 0.42 ≈ ×1.33，成長交給技能本身。
      const G = 0.42;
      if (cls.buff.atk) this.base.atk *= 1 + cls.buff.atk * G;
      if (cls.buff.hp) this.base.hp *= 1 + cls.buff.hp * G;
      if (cls.buff.spd) this.base.speed *= 1 + cls.buff.spd * G;
    }
    this.recomputeStats();
    this.applySkill(cls.gift);               // 專屬技能
    if (cls.buff && cls.buff.def) this.mods.defPct += cls.buff.def * 0.42;  // 要在 recompute 之後加

    const tint = cls.tint || 0xffffff;
    this.fx.ring(this.player.x, this.player.y, 230, tint);
    this.fx.burst(this.player.x, this.player.y, 26, tint);
    this.player.setTint(tint);
    hud.toast(`⚜ 晉升！${cls.name}　解鎖「${SKILLS[cls.gift].name}」`, 3200);
  }

  applySkill(key, lv = 1) {
    if (key === '__heal') { this.buffStat('def', 0.55, 9000); this.fx.aura(this.player, 170, 0x9fe8ff); return; }
    this.owned[key] = lv;
    // 武器進化：把被取代的基礎攻擊移除，攻擊方式整個換掉
    if (SKILLS[key] && SKILLS[key].replaces) {
      delete this.owned[SKILLS[key].replaces];
      delete this.cd[SKILLS[key].replaces];
    }
    this.cd[key] = 120;
    this.recomputeStats();
    hud.setSkills(this.skillList());
  }

  // 由 LevelUp / Quiz 場景呼叫
  resumeRun() {
    this.paused = false;
    this.running = true;
    this.clearStuckInput();
    // ★ 黑洞把人吸細、鏡頭拉近之後，若直接跳去石室／商店，返來就會「人變細、鏡頭壞」。
    //   所有暫停類場景回來都經這裡，一次還原最穩陣。
    if (this.player) {
      this.player.setScale(1).setAlpha(1);
      if (this.player.clearTint) this.player.clearTint();
    }
    // ★ force=true：吸黑洞時 zoomEffect（zoomTo(1.9)→zoomTo(1)）仲跑緊，Phaser 會靜靜雞無視新嘅 zoomTo
    //   → 鏡頭留喺 1 倍：成張地圖睇晒、主角睇落變細（用戶 m13386 回報）。
    this.cameras.main.zoomTo(OS, 200, 'Sine.easeOut', true);
    this.scene.resume();
    this.stick.show();
    this.fissures.refill();
    this.checkPending();
  }

  quitToTitle() {
    this.running = false;
    this.player.setVelocity(0, 0);
    this.stick.hide();
    this.scene.stop('Game');
    this.scene.start('Title');
  }

  togglePause() {
    if (!this.running) return;
    this.running = false;
    this.player.setVelocity(0, 0);
    this.stick.hide();
    this.scene.pause();
    this.scene.launch('Pause', { game: this });
  }

  // ════════════════════════ 結束 ════════════════════════
  finish(win) {
    if (this.finished) return;
    this.finished = true;
    this.running = false;
    // ★ 真 bug（遊戲凍結）：openRevive() 會 this.scene.pause()，而 finish() 結尾用
    //   this.time.delayedCall(460, …啟動 Result)。暫停中的 Scene 時鐘不會 tick，
    //   所以「答錯全部 → finish(false)」永遠啟不到 Result → 畫面定格在血量 6/300。
    //   先 resume 才有時鐘可以跑 delayedCall。
    this.scene.resume();
    this.player.setVelocity(0, 0);
    this.stick.hide();

    const prev = load();
    save({
      best: Math.max(prev.best || 0, Math.floor(this.elapsed)),
      bestKill: Math.max(prev.bestKill || 0, this.kills),
      runs: (prev.runs || 0) + 1,
      wins: (prev.wins || 0) + (win ? 1 : 0),
      job: this.jobKey,
      shards: (prev.shards || 0) + shardsFor(this.kills, this.bossKills || 0),
    });

    this.cameras.main.fade(420, 0, 0, 0, false);
    this.time.delayedCall(460, () => {
      this.scene.pause();
      this.scene.launch('Result', {
        win, time: this.elapsed, kills: this.kills, killBy: this.killBy,
        level: this.level, job: this.jobKey,
        map: this.mapKey, mapName: this.map ? this.map.name : '',
        seed: this.seed,
        quiz: this.runQuiz,
        bestCombo: this.bestCombo,
      });
    });
  }
}
