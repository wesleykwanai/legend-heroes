import { FONT, center, btn, uiScale } from '../ui/widgets.js';
import { ENEMIES } from '../data/enemies.js';
import { BESTIARY } from '../data/bestiary.js';
import { load } from '../save.js';

const ORDER = ['blob', 'bat', 'sprout', 'beetle', 'wisp', 'crab', 'ghost', 'slime', 'king', 'queen', 'demon', 'ghostking', 'mummy', 'beholder', 'toyking', 'gargoyle', 'chaos'];

export class BestiaryScene extends Phaser.Scene {
  constructor() { super('Bestiary'); }

  create() {
    this.cameras.main.setBackgroundColor('#0c1424');
    const c = this.add.container(0, 0).setScale(uiScale(this));
    center(this, c);

    const seen = load().seen || {};

    c.add(this.add.text(0, -300, '怪物圖鑑', {
      fontFamily: FONT, fontSize: '40px', color: '#eaf1ff', fontStyle: 'bold',
    }).setOrigin(0.5));

    const got = ORDER.filter(id => seen[id]).length;
    c.add(this.add.text(0, -256, `已記錄 ${got} / ${ORDER.length}　—　打死牠們就會自動登記`, {
      fontFamily: FONT, fontSize: '18px', color: '#7e93bb',
    }).setOrigin(0.5));

    // ── 卡片格 ──
    this.cards = [];
    ORDER.forEach((id, i) => {
      const x = -500 + (i % 6) * 200;
      const y = -180 + Math.floor(i / 6) * 110;
      const known = !!seen[id];
      const e = ENEMIES[id];

      const box = this.add.rectangle(x, y, 186, 96, known ? 0x18243d : 0x121a2c)
        .setStrokeStyle(2, known ? 0x3d5680 : 0x1d2740);
      c.add(box);

      if (known) {
        c.add(this.add.text(x, y - 30, e.name, {
          fontFamily: FONT, fontSize: '18px', color: '#cfe0ff', fontStyle: 'bold',
        }).setOrigin(0.5));
        c.add(this.add.text(x, y + 2, `HP ${e.hp}　攻 ${e.atk}`, {
          fontFamily: FONT, fontSize: '14px', color: '#7e93bb',
        }).setOrigin(0.5));
        c.add(this.add.text(x, y + 26, e.boss ? '王' : `經驗 +${e.xp}`, {
          fontFamily: FONT, fontSize: '14px', color: e.boss ? '#ffd24d' : '#5f7ba8',
        }).setOrigin(0.5));
      } else {
        c.add(this.add.text(x, y, '?', {
          fontFamily: FONT, fontSize: '34px', color: '#2b3a58', fontStyle: 'bold',
        }).setOrigin(0.5));
      }

      if (known) {
        box.setInteractive({ useHandCursor: true })
          .on('pointerdown', () => this.show(id));
        this.cards.push({ id, box });
      }
    });

    // 選取框（移動，不重畫）
    this.sel = this.add.rectangle(0, 0, 190, 100).setStrokeStyle(3, 0x6fe8c8);
    this.sel.setVisible(false);
    c.add(this.sel);

    // ── 詳情面板 ──
    this.detail = [];
    const d = c;
    this.panel = this.add.rectangle(0, 150, 1200, 270, 0x152038).setStrokeStyle(2, 0x2d4066);
    d.add(this.panel);
    this.detail.push(this.panel);

    this.dName = this.add.text(-560, 42, '', {
      fontFamily: FONT, fontSize: '30px', color: '#eaf1ff', fontStyle: 'bold',
    }).setOrigin(0, 0);
    this.dStat = this.add.text(-560, 88, '', {
      fontFamily: FONT, fontSize: '19px', color: '#8fa3c8',
    }).setOrigin(0, 0);
    this.dLink = this.add.text(-560, 122, '', {
      fontFamily: FONT, fontSize: '19px', color: '#ffd24d',
    }).setOrigin(0, 0);
    this.dFact = this.add.text(-560, 158, '', {
      fontFamily: FONT, fontSize: '23px', color: '#dfe9ff', lineSpacing: 10,
      wordWrap: { width: 1120, useAdvancedWrap: true },
    }).setOrigin(0, 0);
    [this.dName, this.dStat, this.dLink, this.dFact].forEach(t => d.add(t));

    c.add(btn(this, 540, -300, 150, 46, '↩ 返回', () => this.scene.start('Title'),
      { size: '17px', color: 0x22304f }));

    // 預設選第一個已解鎖的
    const first = ORDER.find(id => seen[id]);
    if (first) this.show(first);
    else this.dFact.setText('還沒有任何紀錄。進入遊戲，遇過的怪物會自動出現在這裡。');
  }

  show(id) {
    const e = ENEMIES[id];
    const b = BESTIARY[id] || {};
    const card = this.cards.find(k => k.id === id);
    if (card) {
      this.sel.setPosition(card.box.x, card.box.y).setVisible(true);
    }
    this.dName.setText(e.name);
    this.dStat.setText(`生命 ${e.hp}　攻擊 ${e.atk}　速度 ${e.speed}　經驗 +${e.xp}${e.boss ? '　（王）' : ''}`);
    this.dLink.setText('常識連結：' + (b.key || '—'));
    this.dFact.setText(b.fact || '');
  }
}
