import { FONT, btn, center, uiScale } from '../ui/widgets.js';
import { buildHeroTextures } from '../systems/art.js';
import { JOBS, JOB_ORDER } from '../data/jobs.js';
import { SKILLS } from '../data/skills.js';
import { heroIdleKey, preloadHero } from '../systems/heroArt.js';
import { getMap } from '../data/maps.js';
import { DW, DH } from '../ui/design.js';
import { RANDOM_BONUS } from '../data/config.js';

const UI = 1280, UIH = 720;
const hex = n => '#' + n.toString(16).padStart(6, '0');

// 星級評分：用七個職業的實際數值做相對分，數值一改星星就跟著走，不會寫死
const METRICS = [
  { key: 'hp',    label: '生命' },
  { key: 'atk',   label: '攻擊' },
  { key: 'cd',    label: '攻速', invert: true },   // 冷卻越短 = 攻速越高
  { key: 'speed', label: '移速' },
];

function buildStars() {
  const t = {};
  METRICS.forEach(m => {
    const vals = JOB_ORDER.map(k => JOBS[k][m.key] || 0);
    t[m.key] = { lo: Math.min(...vals), hi: Math.max(...vals), invert: !!m.invert, label: m.label };
  });
  return t;
}

function starsFor(v, m) {
  if (m.hi === m.lo) return 3;
  const t = m.invert ? (m.hi - v) / (m.hi - m.lo) : (v - m.lo) / (m.hi - m.lo);
  return Math.max(1, Math.min(5, Math.round(1 + 4 * t)));
}

export class SelectScene extends Phaser.Scene {
  constructor() { super('Select'); }

  init(data) { this.mapKey = (data && data.map) || 'mat'; }

  // 角色圖只在下選角頁才載（Boot 不再預載 35 條 strip）
  preload() {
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

  create() {
    buildHeroTextures(this);   // 角色圖推遲到這頁才建（開機快一倍）
    this.add.tileSprite(0, 0, DW, DH, 'bg').setOrigin(0);
    const S = uiScale(this);
    const c = this.add.container(0, 0).setScale(S);
    center(this, c);

    const map = getMap(this.mapKey);
    const title = this.add.text(-560, -318, '選擇職業', {
      fontFamily: FONT, fontSize: '42px', color: '#eaf1ff', fontStyle: 'bold',
    }).setOrigin(0, 0.5);
    c.add(title);

    // ★ 秘密入口：連點「選擇職業」四個字三次（1.5 秒內）→ 解鎖 All Might。
    //   熱區正好等於文字大小、完全透明，學生看不到也按不到（除非知道位置）。
    const hot = this.add.rectangle(-560 + title.width / 2, -318, title.width, title.height, 0xffffff, 0)
      .setInteractive();
    let taps = 0, until = 0;
    hot.on('pointerdown', () => {
      const now = this.time.now;
      if (now > until) taps = 0;
      taps++; until = now + 1500;
      if (taps >= 3) { taps = 0; this.unlockGm(); }
    });
    c.add(hot);

    c.add(this.add.text(400, -318, `${map.tag} · ${map.name}`, {
      fontFamily: FONT, fontSize: '18px', color: hex(map.accent), letterSpacing: 2,
    }).setOrigin(1, 0.5));

    c.add(btn(this, 530, -318, 130, 48, '返回', () => this.scene.start('Map'),
      { size: '18px', color: 0x22304f }));

    // 八張卡：七個職業 + 隨機（4 欄 × 2 列）
    const W = 250, H = 272;
    const COLS = 4;
    const KEYS = [...JOB_ORDER, 'random'];
    const table = buildStars();
    KEYS.forEach((key, i) => {
      const isRnd = key === 'random';
      const job = isRnd ? null : JOBS[key];
      const accent = isRnd ? 0xff5b6e : job.color;
      const col = i % COLS, row = (i / COLS) | 0;
      const rowCount = Math.min(COLS, KEYS.length - row * COLS);
      const x = (col - (rowCount - 1) / 2) * 262;
      const y = -134 + row * 288;   // 行距收緊：底行唔可以壓住底部提示

      const g = this.add.graphics();
      const paint = hi => {
        g.clear();
        g.fillStyle(hi ? 0x1f2e52 : 0x16203a, 0.97).fillRoundedRect(-W / 2, -H / 2, W, H, 18);
        g.lineStyle(hi ? 4 : 2, accent, hi ? 1 : 0.55).strokeRoundedRect(-W / 2, -H / 2, W, H, 18);
      };
      paint(false);

      // 真的角色圖：素材 strip 第 0 帧就是 idle 站姿；隨機卡用紅問號
      const artKey = isRnd ? null : heroIdleKey(key);
      const spr = isRnd
        ? this.add.text(0, -88, '?', {
            fontFamily: FONT, fontSize: '104px', color: '#ff5b6e', fontStyle: 'bold',
          }).setOrigin(0.5)
        : (artKey && this.textures.exists(artKey))
          ? this.add.image(0, -88, artKey, 0).setScale(1.8)
          : this.add.image(0, -88, 'p_' + key).setScale(1.4);

      // 西式名（大字）+ 中文譯名（小字）
      const name = this.add.text(0, -2, isRnd ? '? ? ?' : job.hero, {
        fontFamily: FONT, fontSize: '26px', color: isRnd ? '#ff5b6e' : '#eaf1ff', fontStyle: 'bold',
      }).setOrigin(0.5);
      const cn = this.add.text(0, 22, isRnd ? '隨機　Random' : `${job.cn}　${job.name} · ${job.en}`, {
        fontFamily: FONT, fontSize: '13px', color: '#7f93bb', letterSpacing: 1,
      }).setOrigin(0.5);

      const blurb = this.add.text(0, 44, isRnd ? '由天決定，抽到邊個就用邊個' : job.blurb, {
        fontFamily: FONT, fontSize: '12px', color: '#9fb3d8',
        wordWrap: { width: W - 34 }, align: 'center',
      }).setOrigin(0.5);

      // 職業卡：四項能力用 ★ / ☆（五星滿分）；隨機卡：列出補償
      const bars = [];
      if (isRnd) {
        [['起始等級', RANDOM_BONUS.startLevel + ' 級'],
         ['經驗加成', '+' + Math.round((RANDOM_BONUS.xpMul - 1) * 100) + '%']].forEach(([k, v], r) => {
          const yy = 66 + r * 18;
          bars.push(this.add.text(-W / 2 + 16, yy, k, {
            fontFamily: FONT, fontSize: '13px', color: '#7e93bb',
          }).setOrigin(0, 0.5));
          bars.push(this.add.text(W / 2 - 16, yy, v, {
            fontFamily: FONT, fontSize: '15px', color: '#ff8f9e', fontStyle: 'bold',
          }).setOrigin(1, 0.5));
        });
      } else {
        METRICS.forEach((m, r) => {
          const yy = 58 + r * 17;
          const n = starsFor(job[m.key] || 0, table[m.key]);
          bars.push(this.add.text(-W / 2 + 16, yy, m.label, {
            fontFamily: FONT, fontSize: '13px', color: '#7e93bb',
          }).setOrigin(0, 0.5));
          bars.push(this.add.text(W / 2 - 16, yy, '★'.repeat(n) + '☆'.repeat(5 - n), {
            fontFamily: FONT, fontSize: '15px', color: '#f0c96a',
          }).setOrigin(1, 0.5));
        });
      }

      const start = this.add.text(0, 121,
        isRnd ? '未知的技能' : '起始技能：' + SKILLS[job.start].name, {
          fontFamily: FONT, fontSize: '13px', color: isRnd ? '#ff8f9e' : '#f0c96a',
        }).setOrigin(0.5);

      const zone = this.add.rectangle(0, 0, W, H, 0xffffff, 0)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => paint(true))
        .on('pointerout', () => paint(false))
        .on('pointerdown', () => {
          if (!isRnd) { this.scene.start('Game', { job: key, map: this.mapKey }); return; }
          const pick = JOB_ORDER[(Math.random() * JOB_ORDER.length) | 0];
          this.scene.start('Game', { job: pick, map: this.mapKey, bonus: 'random' });
        });

      c.add(this.add.container(x, y, [g, spr, name, cn, blurb, ...bars, start, zone]));
    });

    // ★ 隱藏入口：網址 ?gm=1（開發用）；正式入口是連點「選擇職業」三次
    if (location.search.includes('gm=1')) this.showGmChip();

    c.add(this.add.text(0, 330,
      '攻擊係全自動的，你只需要專心走位同答題', {
        fontFamily: FONT, fontSize: '17px', color: '#55658a',
      }).setOrigin(0.5));
  }

  /** 左下角的小牌：按了就直接用 All Might 開局 */
  showGmChip() {
    if (this._gmShown || !JOBS.gm_might) return;
    this._gmShown = true;
    const chip = this.add.container(270, 688);   // 螢幕座標
    const cg = this.add.graphics();
    cg.fillStyle(0x2a2140, 0.97).fillRoundedRect(-130, -25, 260, 50, 12);
    cg.lineStyle(3, 0xf2c53d, 0.9).strokeRoundedRect(-130, -25, 260, 50, 12);
    const t1 = this.add.text(-112, -17, '★ GM　All Might', {
      fontFamily: FONT, fontSize: '18px', color: '#f2c53d', fontStyle: 'bold',
    });
    const t2 = this.add.text(-112, 4, '和平的象徵・ALL MIGHT', {
      fontFamily: FONT, fontSize: '11px', color: '#c9b9ff',
    });
    const hit = this.add.rectangle(0, 0, 260, 50, 0xffffff, 0)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.scene.start('Game', { job: 'gm_might', map: this.mapKey }));
    chip.add([cg, t1, t2, hit]);
  }

  /** 連點「選擇職業」三次 → 播一次 allmight.mp3，直接用 All Might 開局（畫面無任何提示） */
  unlockGm() {
    if (!JOBS.gm_might || this._gmUsed) return;
    this._gmUsed = true;
    const src = (window.__SFX_DATA && window.__SFX_DATA['allmight.mp3']) || 'assets/sfx/allmight.mp3';
    // 用 <audio> 而不是 Phaser 音效：切場景不會中斷，音樂會一路播
    try { new Audio(src).play().catch(() => {}); } catch (e) { /* 播不到也照樣開局 */ }
    this.scene.start('Game', { job: 'gm_might', map: this.mapKey });
  }
}
