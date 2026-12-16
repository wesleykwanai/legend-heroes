import { FONT, btn, center, uiScale } from '../ui/widgets.js';
import { MAPS } from '../data/maps.js';
import { getBank, MAP_BANK, GRADE_LABEL } from '../systems/bank.js';
import { DW, DH } from '../ui/design.js';

const UI = 1280, UIH = 720;
const hex = n => '#' + n.toString(16).padStart(6, '0');

// 每個科目手繪一枚像素徽章（唔用 emoji：彩色 emoji 同像素風唔夾）
function drawEmblem(g, id, cx, cy) {
  const u = 4;                     // 一個像素 = 4 單位，保持粗顆粒
  const R = (x, y, w, h, c) => g.fillStyle(c, 1).fillRect(cx + x * u, cy + y * u, w * u, h * u);

  if (id === 'forest') {          // 樹
    R(-4, -5, 1, 10, 0x4f7a46);
    R(-4, -5, 1, 1, 0x8fc47a);
    R(-2, -1, 1, 1, 0x3a5c34);
    R(1, 1, 1, 1, 0x3a5c34);
    R(-6, -4, 2, 1, 0x8fc47a); R(4, -2, 2, 1, 0x8fc47a);
    R(-6, 2, 2, 1, 0x6ba05c); R(4, 4, 2, 1, 0x6ba05c);
    R(-4, 5, 9, 1, 0x2a3f2a);
  } else if (id === 'castle') {   // 石牆
    R(-4, -5, 9, 11, 0x2b3050);
    R(-4, -5, 9, 1, 0x6b73a0);
    R(-3, -4, 7, 9, 0x4a5278);
    R(-3, -2, 7, 1, 0x2b3050);
    R(-3, 1, 7, 1, 0x2b3050);
    R(-1, -4, 1, 2, 0x2b3050);
    R(1, 1, 1, 2, 0x2b3050);
  } else if (id === 'abyss') {    // 晶柱
    R(-1, -6, 3, 2, 0xbfe9ff);
    R(-2, -4, 5, 2, 0x8fd3ef);
    R(-3, -2, 7, 3, 0x63b6da);
    R(-2, 1, 5, 3, 0x4a90b5);
    R(-1, 4, 3, 2, 0x35708f);
    R(-2, -2, 1, 4, 0xe6f7ff);
  } else if (id === 'lava') {     // 火焰
    R(0, -6, 1, 2, 0xffe08a);
    R(-1, -4, 3, 2, 0xffb24d);
    R(-2, -2, 5, 4, 0xff8a3c);
    R(-3, 2, 7, 3, 0xe0522a);
    R(-2, 4, 5, 1, 0xffd24d);
    R(-3, 5, 7, 1, 0x3a201a);
  } else if (id === 'ice') {       // 雪花
    R(0, -6, 1, 13, 0xbfe9ff);
    R(-4, -4, 1, 9, 0x8fd3ef);
    R(4, -4, 1, 9, 0x8fd3ef);
    R(-1, -1, 3, 1, 0xe6f7ff);
    R(-2, -4, 1, 2, 0x8fd3ef);
    R(2, -4, 1, 2, 0x8fd3ef);
    R(-2, 3, 1, 2, 0x8fd3ef);
    R(2, 3, 1, 2, 0x8fd3ef);
  } else {                        // 荒漠：石柱與橫樑
    R(-5, -6, 11, 2, 0xd8c89a);
    R(-5, -6, 11, 1, 0xf2e6bd);
    R(-4, -4, 3, 8, 0xc0ad7c);
    R(2, -4, 3, 8, 0xc0ad7c);
    R(-5, 4, 11, 2, 0xb09c6a);
  }
}

export class MapScene extends Phaser.Scene {
  constructor() { super('Map'); }

  create() {
    this.add.tileSprite(0, 0, DW, DH, 'bg').setOrigin(0);
    // 防 click-through：上一頁按「開始遊戲」的 pointerdown 會在場景建立後立即再觸發地圖卡
    this.inputLockUntil = this.time.now + 400;
    const S = uiScale(this);
    // 手機橫向（888×390 之類）S 只有 0.5，說明字變成 9px 根本看唔到。
    // 與其全部縮細，不如省掉說明與題數，把名字放大。
    const tight = S < 0.7;
    const c = this.add.container(0, 0).setScale(S);
    center(this, c);

    c.add(this.add.text(-600, -330, '輪迴九門 · 擇一而入', {
      fontFamily: FONT, fontSize: '42px', color: '#eaf1ff', fontStyle: 'bold',
    }).setOrigin(0, 0.5));

    c.add(btn(this, 545, -330, 150, 52, '返回', () => this.scene.start('Title'),
      { size: '20px', color: 0x22304f }));

    const W = 340, H = 180;
    // 9 張圖 => 3 × 3。標題列佔 -360～-300，卡片由 -290 到 +290，底部提示在 325。
    const spots = [
      [-360, -200], [0, -200], [360, -200],
      [-360, 0], [0, 0], [360, 0],
      [-360, 200], [0, 200], [360, 200],
    ];

    MAPS.forEach((m, i) => {
      const [x, y] = spots[i];
      const g = this.add.graphics();
      const paint = hi => {
        g.clear();
        g.fillStyle(hi ? 0x1f2e52 : 0x16203a, 0.97).fillRoundedRect(-W / 2, -H / 2, W, H, 18);
        g.lineStyle(hi ? 4 : 2, m.accent, hi ? 1 : 0.55).strokeRoundedRect(-W / 2, -H / 2, W, H, 18);
        // 地圖色帶：直接用水色，一眼分辨五個世界
        g.fillStyle(m.theme.ground, 1).fillRoundedRect(-W / 2 + 14, -H / 2 + 10, W - 28, 68, 12);
        g.fillStyle(m.theme.groundAlt, 1).fillRoundedRect(-W / 2 + 14, -H / 2 + 52, W - 28, 26, 12);
      };
      paint(false);

      const emblem = this.add.graphics();
      drawEmblem(emblem, m.id, 0, -H / 2 + 42);

      const subject = this.add.text(0, -H / 2 + 80, m.tag, {
        fontFamily: FONT, fontSize: '21px', color: hex(m.accent), letterSpacing: 2,
      }).setOrigin(0.5);

      const name = this.add.text(0, -H / 2 + 116, m.name, {
        fontFamily: FONT, fontSize: tight ? '44px' : '34px', color: '#eaf1ff', fontStyle: 'bold',
      }).setOrigin(0.5);

      const blurb = tight ? null : this.add.text(0, -H / 2 + 154, m.inscription || m.blurb, {
        fontFamily: FONT, fontSize: '17px', color: '#9fb3d8', align: 'center',
      }).setOrigin(0.5);

      const count = tight ? null : this.add.text(W / 2 - 18, -H / 2 + 22, (GRADE_LABEL[MAP_BANK[m.id]] || '') + ' · ' + getBank(m.id).list.length + ' 題', {
        fontFamily: FONT, fontSize: '16px', color: '#6d80a8',
      }).setOrigin(1, 0.5);   // 貼卡片右上角（色帶內），唔再擠在第 4 行

      const zone = this.add.rectangle(0, 0, W, H, 0xffffff, 0)
        .setInteractive({ useHandCursor: true })
        .on('pointerover', () => paint(true))
        .on('pointerout', () => paint(false))
        .on('pointerdown', () => {
        if (this.time.now < this.inputLockUntil) return;   // 忽略上一頁漏過來的那一下
        this.scene.start('Select', { map: m.id });
      });

      const parts = [g, emblem, subject, name];
      if (blurb) parts.push(blurb);
      if (count) parts.push(count);
      parts.push(zone);
      c.add(this.add.container(x, y, parts));
    });

    c.add(this.add.text(0, 325, '九門並列，無有先後　·　門擇人', {
      fontFamily: FONT, fontSize: '19px', color: '#6d80a8',
    }).setOrigin(0.5));
  }
}
