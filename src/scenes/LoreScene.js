import { FONT, btn, center, uiScale } from '../ui/widgets.js';
import { DW, DH } from '../ui/design.js';
import { PROLOGUE, ENDING, LINEAGE } from '../data/lore.js';
import { JOBS, JOB_ORDER } from '../data/jobs.js';

export class LoreScene extends Phaser.Scene {
  constructor() { super('Lore'); }

  create() {
    const bg = this.add.tileSprite(0, 0, DW, DH, 'bg').setOrigin(0);
    const fitBg = () => bg.setSize(DW, DH);
    this.scale.on('resize', fitBg);
    this.events.once('shutdown', () => this.scale.off('resize', fitBg));

    const c = this.add.container(0, 0).setScale(uiScale(this));
    center(this, c);

    c.add(this.add.text(-600, -300, '序章 · 輪迴九門', {
      fontFamily: FONT, fontSize: '40px', color: '#eaf1ff', fontStyle: 'bold',
    }).setOrigin(0, 0.5));

    let y = -240;
    const W = 1180;
    for (const p of PROLOGUE) {
      const t = this.add.text(-600, y, p, {
        fontFamily: FONT, fontSize: '22px', color: '#c7d6f0', lineSpacing: 8,
        // 中文冇空格，普通 wordWrap 只會喺空格斷行 → 一定要 advanced（會逐字斷）
        wordWrap: { width: W, useAdvancedWrap: true },
      });
      c.add(t);
      y += t.displayHeight + 16;
    }

    const endT = this.add.text(-600, y + 6, ENDING, {
      fontFamily: FONT, fontSize: '22px', color: '#ffd98a', wordWrap: { width: W, useAdvancedWrap: true },
    });
    c.add(endT);

    // 七脈對應（劍—奧德里克…），職業卡塞唔落，所以放喺序章
    const lin = JOB_ORDER
      .filter(k => JOBS[k] && LINEAGE[k])
      .map(k => `${LINEAGE[k]}—${JOBS[k].cn}`).join('、');
    c.add(this.add.text(-600, endT.y + endT.displayHeight + 26, `七脈：${lin}`, {
      fontFamily: FONT, fontSize: '20px', color: '#8fa8d8', wordWrap: { width: W, useAdvancedWrap: true },
    }));

    c.add(btn(this, 545, -300, 150, 52, '返回', () => this.scene.start('Title'),
      { size: '20px', color: 0x22304f }));
  }
}
