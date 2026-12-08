import { SPRITE_FILES, buildTextures } from '../systems/art.js';
import { preloadHero } from '../systems/heroArt.js';
import { preloadFoe } from '../systems/monsterArt.js';
import { THEME } from '../data/config.js';
import { loadFromSheets } from '../systems/bank.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // 只有你在 art.js 的 SPRITE_FILES 填了東西才會有檔案要載入
    for (const [key, path] of Object.entries(SPRITE_FILES)) this.load.image(key, path);
    preloadHero(this);          // 真實像素角色（FantasyRPG / holy_knight 等）
    preloadFoe(this);           // 真實像素怪物（MonsterAnim, CC0）
  }

  create() {
    buildTextures(this);
    this.makeBg();
    // 題庫：先試 Google Sheet，連不上（或未設定）就用本機題庫。最多等 6 秒。
    const timeout = new Promise(r => setTimeout(() => r({ ok: [], failed: ['timeout'] }), 6000));
    Promise.race([loadFromSheets(), timeout])
      .then(rep => {
        if (rep.ok.length) console.log('題庫已由 Google Sheet 載入：' + rep.ok.join(' '));
        if (rep.failed.length) console.warn('題庫用本機備份（' + rep.failed.join('; ') + '）');
      })
      .catch(() => {})
      .finally(() => this.scene.start('Title'));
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
