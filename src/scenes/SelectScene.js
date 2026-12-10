import { FONT, btn, center, uiScale } from '../ui/widgets.js';
import { buildHeroTextures } from '../systems/art.js';
import { JOBS, JOB_ORDER } from '../data/jobs.js';
import { SKILLS } from '../data/skills.js';
import { heroIdleKey, preloadHero } from '../systems/heroArt.js';
import { getMap } from '../data/maps.js';
import { DW, DH } from '../ui/design.js';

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
    c.add(this.add.text(-560, -318, '選擇職業', {
      fontFamily: FONT, fontSize: '42px', color: '#eaf1ff', fontStyle: 'bold',
    }).setOrigin(0, 0.5));

    c.add(this.add.text(400, -318, `${map.tag} · ${map.name}`, {
      fontFamily: FONT, fontSize: '18px', color: hex(map.accent), letterSpacing: 2,
    }).setOrigin(1, 0.5));

    c.add(btn(this, 530, -318, 130, 48, '返回', () => this.scene.start('Map'),
      { size: '18px', color: 0x22304f }));

    // 七個職業：4 欄 × 2 列（卡片區從 y=-275 開始，不碰標題列）
    const W = 250, H = 272;
    const COLS = 4;
    const table = buildStars();
    JOB_ORDER.forEach((key, i) => {
      const job = JOBS[key];
      const col = i % COLS, row = (i / COLS) | 0;
      // 每列各自置中：7 個職業 = 上 4 下 3，下面三個要居中，唔可以靠左
      const rowCount = Math.min(COLS, JOB_ORDER.length - row * COLS);
      const x = (col - (rowCount - 1) / 2) * 262;
      const y = -134 + row * 288;   // 行距收緊：底行唔可以壓住底部提示

      const g = this.add.graphics();
      const paint = hi => {
        g.clear();
        g.fillStyle(hi ? 0x1f2e52 : 0x16203a, 0.97).fillRoundedRect(-W / 2, -H / 2, W, H, 18);
        g.lineStyle(hi ? 4 : 2, job.color, hi ? 1 : 0.55).strokeRoundedRect(-W / 2, -H / 2, W, H, 18);
      };
      paint(false);

      // 真的角色圖：素材 strip 第 0 帧就是 idle 站姿
      const artKey = heroIdleKey(key);
      const spr = (artKey && this.textures.exists(artKey))
        ? this.add.image(0, -88, artKey, 0).setScale(1.8)
        : this.add.image(0, -88, 'p_' + key).setScale(1.4);

      // 西式名（大字）+ 中文譯名（小字）
      const name = this.add.text(0, -2, job.hero, {
        fontFamily: FONT, fontSize: '26px', color: '#eaf1ff', fontStyle: 'bold',
      }).setOrigin(0.5);
      const cn = this.add.text(0, 22, `${job.cn}　${job.name} · ${job.en}`, {
        fontFamily: FONT, fontSize: '13px', color: '#7f93bb', letterSpacing: 1,
      }).setOrigin(0.5);

      const blurb = this.add.text(0, 44, job.blurb, {
        fontFamily: FONT, fontSize: '12px', color: '#9fb3d8',
        wordWrap: { width: W - 34 }, align: 'center',
      }).setOrigin(0.5);

      // 四項能力，用 ★ / ☆ 表示（五星滿分）
      const bars = [];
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

      const start = this.add.text(0, 121, '起始技能：' + SKILLS[job.start].name, {
        fontFamily: FONT, fontSize: '13px', color: '#f0c96a',
      }).setOrigin(0.5);

      const zone = this.add.rectangle(0, 0, W, H, 0xffffff, 0)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => paint(true))
        .on('pointerout', () => paint(false))
        .on('pointerdown', () => this.scene.start('Game', { job: key, map: this.mapKey }));

      c.add(this.add.container(x, y, [g, spr, name, cn, blurb, ...bars, start, zone]));
    });

    c.add(this.add.text(0, 330,
      '攻擊係全自動的，你只需要專心走位同答題', {
        fontFamily: FONT, fontSize: '17px', color: '#55658a',
      }).setOrigin(0.5));
  }
}
