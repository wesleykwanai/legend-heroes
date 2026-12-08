import { SPRITE_FILES, buildTextures } from '../systems/art.js';
import { preloadFoe } from '../systems/monsterArt.js';
import { THEME } from '../data/config.js';
import { loadFromSheets } from '../systems/bank.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // 只有你在 art.js 的 SPRITE_FILES 填了東西才會有檔案要載入
    for (const [key, path] of Object.entries(SPRITE_FILES)) this.load.image(key, path);
    // 角色圖改在選角頁才載（少 35 條 strip，約 1.4 MB）
    preloadFoe(this);           // 真實像素怪物（MonsterAnim, CC0）
  }

  create() {
    buildTextures(this);
    this.makeBg();

    // 題庫唔阻塞開場：先開標題頁，Google Sheet 在背景載。
    // 之前要等它 timeout（最多 6 秒）才進 Title，學生就是看著一片黑。
    this.scene.start('Title');

    loadFromSheets()
      .then(rep => {
        if (rep.ok.length) console.log('題庫已由 Google Sheet 載入：' + rep.ok.join(' '));
        if (rep.failed.length) console.warn('題庫用本機備份（' + rep.failed.join('; ') + '）');
      })
      .catch(() => {});
  }

  makeBg() {
    if (this.textures.exists('bg')) return;
    const S = 128;
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(THEME.bg, 1).fillRect(0, 0, S, S);
    g.lineStyle(1, THEME.gridLine, 0.5);
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(S, 0);
    g.moveTo(0, 0); g.lineTo(0, S);
    g.strokePath();
    g.fillStyle(THEME.grid, 1).fillCircle(S / 2, S / 2, 2.5);
    g.generateTexture('bg', S, S);
    g.destroy();
  }
}
