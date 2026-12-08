import { FONT, center, btn, uiScale } from '../ui/widgets.js';
import { SHOP } from '../data/shop.js';
import { load, buyUpgrade } from '../save.js';
import { sfx } from '../systems/sfx.js';

const KEYS = ['blade', 'heart', 'boot', 'spring'];

export class ShopScene extends Phaser.Scene {
  constructor() { super('Shop'); }

  create() {
    this.cameras.main.setBackgroundColor('#0c1424');
    this.c = this.add.container(0, 0).setScale(uiScale(this));
    center(this, this.c);
    this.build();
  }

  build() {
    const c = this.c;
    c.removeAll(true);
    // 所有物件都要加入 container，否則唔會跟住縮放／置中
    const put = o => { c.add(o); return o; };
    const txt = (x, y, s, o) => put(this.add.text(x, y, s, Object.assign({ fontFamily: FONT }, o)));

    const rec = load();
    const shards = rec.shards || 0;
    const owned = rec.shop || {};

    txt(0, -300, '碎片商店', { fontSize: '40px', color: '#eaf1ff', fontStyle: 'bold' }).setOrigin(0.5);
    txt(0, -252, `◈ 知識碎片 ${shards}　—　永久生效，跨局保留`, {
      fontSize: '20px', color: '#6fe8c8', fontStyle: 'bold',
    }).setOrigin(0.5);

    KEYS.forEach((k, i) => {
      const def = SHOP[k];
      const lv = owned[k] || 0;
      const maxed = lv >= def.max;
      const price = maxed ? 0 : def.cost(lv);
      const afford = !maxed && shards >= price;
      const y = -160 + i * 100;

      put(this.add.rectangle(0, y, 980, 86, 0x18243d)
        .setStrokeStyle(2, maxed ? 0x6fe8c8 : 0x2d4066));

      txt(-460, y - 16, `${def.icon} ${def.name}`, {
        fontSize: '24px', color: '#eaf1ff', fontStyle: 'bold',
      }).setOrigin(0, 0.5);

      txt(-460, y + 18, def.desc, { fontSize: '17px', color: '#8fa3c8' }).setOrigin(0, 0.5);

      for (let d = 0; d < def.max; d++) {
        put(this.add.circle(180 + d * 26, y, 9, d < lv ? 0x6fe8c8 : 0x2b3a58)
          .setStrokeStyle(2, d < lv ? 0x9bffe0 : 0x3a4d70));
      }

      if (maxed) {
        txt(400, y, '已滿級', { fontSize: '20px', color: '#6fe8c8', fontStyle: 'bold' }).setOrigin(0.5);
      } else {
        put(btn(this, 400, y, 200, 58, `◈ ${price}`, () => {
          if (buyUpgrade(k, def.max, def.cost)) {
            if (sfx.ui) sfx.ui();
            this.build();
          }
        }, {
          size: '22px',
          color: afford ? 0x254a3f : 0x232a3a,
          hover: afford ? 0x2f5f50 : 0x2a3242,
          stroke: afford ? 0x6fe8c8 : 0x3a4560,
        }));
      }
    });

    put(btn(this, -540, -300, 150, 46, '↩ 返回', () => this.scene.start('Title'),
      { size: '17px', color: 0x22304f }));

    txt(0, 300, '提示：答題、打怪都會賺碎片。輸了的一局也照樣有碎片。', {
      fontSize: '17px', color: '#55658a',
    }).setOrigin(0.5);
  }
}
