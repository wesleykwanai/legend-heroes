import { SPRITE_FILES, buildTextures } from '../systems/art.js';
import { preloadFoe } from '../systems/monsterArt.js';
import { THEME } from '../data/config.js';
import { preloadPfx, buildPfx } from '../systems/pfx.js';
import { preloadBoss, buildBossAnims } from '../systems/bossArt.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // 真實百分比：唔要只轉圈，讓用戶知道正在動
    const el = document.getElementById('boot');
    this.load.on('progress', p => {
      if (el) el.innerHTML = '<i></i>載入 ' + Math.round(p * 100) + '%';
    });
    this.load.on('complete', () => { if (el) el.innerHTML = '<i></i>整理素材…'; });
    // 只有你在 art.js 的 SPRITE_FILES 填了東西才會有檔案要載入
    for (const [key, path] of Object.entries(SPRITE_FILES)) this.load.image(key, path);
    // 角色圖改在選角頁才載（少 35 條 strip，約 1.4 MB）
    preloadFoe(this);           // 真實像素怪物（MonsterAnim, CC0）
    preloadPfx(this);           // pixelfx.io 特效（MIT）
    preloadBoss(this);          // 新 Boss sprite sheet（assets/bosses）
  }

  create() {
    let bt = 0;
    try {
      const b0 = performance.now();
      buildTextures(this, { heroes: false });   // 角色圖改在選角頁建
      bt = Math.round(performance.now() - b0);
      window.__bt = bt;
      buildPfx(this);
      buildBossAnims(this);
    } catch (e) {
      // 首次 create 可能太早（貼圖／字體尚未就緒）而抛錯，整個遊戲就卡在 Boot 黑屏。
      // 記下原因並延後重試一次，唔好白白浪費一次開機。
      window.__bootErr = (e && e.stack) || String(e);
      this.time.delayedCall(150, () => this.scene.restart());
      return;
    }
    this.makeBg();
    window.__bootMs = Math.round(performance.now() - (window.__t0 || 0));

    // 題庫全部內建，無需等任何網絡請求就可以開場。
    this.scene.start('Title');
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
