import { FONT, dim, center, btn, uiScale } from '../ui/widgets.js';
import { Q, TIER_NAME, setQualityManual } from '../systems/perf.js';

const UI = 1280, UIH = 720;

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create(data) {
    this.game_ = data.game;
    dim(this, 0.75);

    const S = uiScale(this);
    const c = this.add.container(0, 0).setScale(S);
    center(this, c);

    c.add(this.add.text(0, -180, '暫停', {
      fontFamily: FONT, fontSize: '52px', color: '#eaf1ff', fontStyle: 'bold',
    }).setOrigin(0.5));

    c.add(btn(this, 0, -50, 320, 70, '繼續遊戲', () => {
      this.scene.stop();
      this.game_.resumeRun();
    }, { size: '26px' }));

    c.add(btn(this, 0, 40, 320, 70, '重新開始', () => {
      const job = this.game_.jobKey;
      this.scene.stop('Game');
      this.scene.stop();
      this.scene.start('Game', { job });
    }, { size: '26px' }));

    c.add(btn(this, 0, 130, 320, 70, '返回主選單', () => {
      this.scene.stop('Game');
      this.scene.stop();
      this.scene.start('Title');
    }, { size: '26px', color: 0x3a2030, hover: 0x53303f, stroke: 0xa4607e }));

    // ── 畫質（學生機卡就拿低）──────────────────────────────
    c.add(this.add.text(0, 208, '畫質：卡就按「低」', {
      fontFamily: FONT, fontSize: '17px', color: '#8fa6cc',
    }).setOrigin(0.5));

    TIER_NAME.forEach((name, i) => {
      const on = Q.tier === i;
      const b = btn(this, (i - 1) * 122, 252, 112, 50, name, () => {
        setQualityManual(i);
        this.scene.restart({ game: this.game_ });
      }, {
        size: '22px',
        color: on ? 0x2f6b5b : 0x1a2636,
        hover: on ? 0x3d8a75 : 0x24344a,
        stroke: on ? 0x7fe0bb : 0x3a4d68,
      });
      c.add(b);
    });
  }
}
