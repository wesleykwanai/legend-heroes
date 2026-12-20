import { FONT, btn, center, uiScale } from '../ui/widgets.js';
import { learn, currentBank, setBank } from '../systems/learning.js';
import { MAPS } from '../data/maps.js';
import { getBank } from '../systems/bank.js';
import { DW, DH } from '../ui/design.js';

const hex = n => '#' + n.toString(16).padStart(6, '0');

const UI = 1280, UIH = 720;

// 純文字報告：老師可以直接貼去 Word / 電郵
export class ReportScene extends Phaser.Scene {
  constructor() { super('Report'); }

  create() {
    this.add.tileSprite(0, 0, DW, DH, 'bg').setOrigin(0);
    const S = uiScale(this);
    const c = this.add.container(0, 0).setScale(S);
    center(this, c);

    this.c = c;
    this.status = this.add.text(0, 268, '', {
      fontFamily: FONT, fontSize: '17px', color: '#7ee0a8',
    }).setOrigin(0.5);
    c.add(this.status);

    this.inner = this.add.container(0, 0);
    c.add(this.inner);
    this.render_();

    c.add(btn(this, 555, -330, 150, 52, '返回', () => this.scene.start('Title'),
      { size: '20px', color: 0x22304f }));

    c.add(btn(this, -330, 315, 260, 62, '換學生', () => {
      const n = window.prompt('學生姓名（最多 12 字）', learn.student);
      if (n) { learn.setStudent(n); this.render_(); }
    }, { size: '20px', color: 0x22304f }));

    c.add(btn(this, 0, 315, 260, 62, '複製報告', async () => {
      const txt = learn.report();
      try {
        await navigator.clipboard.writeText(txt);
        this.status.setText('已複製，可以直接貼去 Word');
      } catch {
        // 有些瀏覽器（非 https / 非 localhost）不准用剪貼板，退回顯示全文
        console.log(txt);
        this.status.setText('瀏覽器不准複製，已印在 console（按 F12 看）');
      }
    }, { size: '20px' }));

    c.add(btn(this, 330, 315, 260, 62, '重設紀錄', () => {
      if (!window.confirm(`確定清空「${learn.student}」的全部答題紀錄？`)) return;
      learn.reset();
      this.render_();
      this.status.setText('已重設');
    }, { size: '20px', color: 0x3a2030, hover: 0x53303f, stroke: 0xa4607e }));
  }

  render_() {
    const c = this.inner;
    c.removeAll(true);

    const s = learn.stats();

    c.add(this.add.text(-600, -330, '學習報告', {
      fontFamily: FONT, fontSize: '42px', color: '#eaf1ff', fontStyle: 'bold',
    }).setOrigin(0, 0.5));

    c.add(this.add.text(-600, -288, `學生：${learn.student}`, {
      fontFamily: FONT, fontSize: '22px', color: '#8fe3ff',
    }).setOrigin(0, 0.5));

    // ── 科目切換：一份報告睇一科，五科輪流睇 ──
    const bw = 84, gap = 6;
    const bx0 = -(MAPS.length * (bw + gap)) / 2 + bw / 2;
    MAPS.forEach((m, i) => {
      const on = getBank(m.id) === currentBank();
      const b = btn(this, bx0 + i * (bw + gap), -322, bw, 36, m.tag, () => {
        setBank(m.id);
        this.render_();
      }, {
        size: '14px',
        color: on ? 0x2a3f6b : 0x18243c,
        stroke: on ? m.accent : 0x2a3a58,
      });
      c.add(b);
    });

    // ── 左：總結 + 各單元掌握度 ──
    c.add(this.add.text(-600, -248,
      `答題 ${s.asked} 次　答對 ${s.ok}　答錯 ${s.no}　正確率 ${s.rate}%`, {
        fontFamily: FONT, fontSize: '18px', color: '#9fb3d8',
      }).setOrigin(0, 0.5));

    c.add(this.add.text(-600, -218,
      `已掌握 ${s.mastered} / ${s.total} 題`, {
        fontFamily: FONT, fontSize: '18px', color: '#9fb3d8',
      }).setOrigin(0, 0.5));

    if (!s.asked) {
      c.add(this.add.text(0, 40,
        '還未有答題紀錄。\n玩一局，答幾條題，再回來看這裡。', {
          fontFamily: FONT, fontSize: '24px', color: '#6f88b8',
          align: 'center', lineSpacing: 12,
        }).setOrigin(0.5));
      return;
    }

    const mx = learn.mastery();
    c.add(this.add.text(-600, -170, '各單元掌握度（弱 → 強）', {
      fontFamily: FONT, fontSize: '19px', color: '#f0c96a',
    }).setOrigin(0, 0.5));

    mx.slice(0, 9).forEach((u, i) => {
      const y = -128 + i * 42;
      c.add(this.add.text(-600, y, u.label, {
        fontFamily: FONT, fontSize: '16px', color: '#c6d4ec',
      }).setOrigin(0, 0.5));

      const bx = -430, bw = 200;
      const g = this.add.graphics();
      g.fillStyle(0x0b1220, 0.9).fillRoundedRect(bx, y - 9, bw, 18, 9);
      const col = u.pct >= 80 ? 0x4dd07a : u.pct >= 50 ? 0xf0c96a : 0xe0653f;
      g.fillStyle(col, 1).fillRoundedRect(bx, y - 9, Math.max(6, bw * u.pct / 100), 18, 9);
      g.lineStyle(1, 0x33456a, 0.9).strokeRoundedRect(bx, y - 9, bw, 18, 9);
      c.add(g);

      c.add(this.add.text(bx + bw + 14, y, `${u.pct}%`, {
        fontFamily: FONT, fontSize: '16px', color: '#eaf1ff',
      }).setOrigin(0, 0.5));
    });

    // ── 右：錯題簿 ──
    const err = learn.errors();
    c.add(this.add.text(-160, -170, `錯題簿（${err.length} 題要重練）`, {
      fontFamily: FONT, fontSize: '19px', color: '#ff9fae',
    }).setOrigin(0, 0.5));

    if (!err.length) {
      c.add(this.add.text(-160, -120, '暫時沒有錯題，很好！', {
        fontFamily: FONT, fontSize: '18px', color: '#7ee0a8',
      }).setOrigin(0, 0.5));
      return;
    }

    err.slice(0, 6).forEach(({ q, r }, i) => {
      const y = -128 + i * 62;
      c.add(this.add.text(-160, y, `［${currentBank().units[q.unit] || q.unit}］${q.q}`, {
        fontFamily: FONT, fontSize: '16px', color: '#c6d4ec',
        wordWrap: { width: 700, useAdvancedWrap: true },
      }).setOrigin(0, 0.5));
      c.add(this.add.text(-160, y + 24,
        `答案：${q.a[q.k]}　·　錯了 ${r.no} 次　·　答對 ${r.ok} 次`, {
          fontFamily: FONT, fontSize: '14px', color: '#7e93bb',
        }).setOrigin(0, 0.5));
    });

    if (err.length > 6) {
      c.add(this.add.text(-160, 300, `…還有 ${err.length - 6} 題，見「複製報告」全文`, {
        fontFamily: FONT, fontSize: '15px', color: '#6f88b8',
      }).setOrigin(0, 0.5));
    }
  }
}
