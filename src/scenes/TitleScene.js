import { FONT, btn, center, uiScale } from '../ui/widgets.js';
import { load } from '../save.js';
import { RUN } from '../data/config.js';
import { todaySeed } from '../systems/rng.js';
import { JOBS } from '../data/jobs.js';
import { DW, DH } from '../ui/design.js';

const UI = 1280, UIH = 720;

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    // 進到標題頁就收埋載入提示
    const boot = document.getElementById('boot');
    if (boot) { boot.classList.add('done'); setTimeout(() => boot.remove(), 400); }

    const bg = this.add.tileSprite(0, 0, DW, DH, 'bg').setOrigin(0);
    // 畫布可能在開機後才被 resize 到真正大小；背景要跟，否則底部會係黑邊。
    const fitBg = () => bg.setSize(DW, DH);
    this.scale.on('resize', fitBg);
    this.events.once('shutdown', () => this.scale.off('resize', fitBg));

    const S = uiScale(this);
    const c = this.add.container(0, 0).setScale(S);
    center(this, c);

    const rec = load();

    c.add(this.add.text(0, -190, '傳奇群俠傳', {
      fontFamily: FONT, fontSize: '86px', color: '#eaf1ff', fontStyle: 'bold',
    }).setOrigin(0.5));
    c.add(this.add.text(0, -110, 'LEGEND HEROES', {
      fontFamily: FONT, fontSize: '22px', color: '#6f88b8', letterSpacing: 8,
    }).setOrigin(0.5));

    c.add(this.add.text(0, -30,
      `撐過 ${RUN.duration / 60} 分鐘　·　招式自動出手，你只管走位`, {
      fontFamily: FONT, fontSize: '22px', color: '#9fb3d8',
    }).setOrigin(0.5));

    c.add(btn(this, 0, 90, 340, 82, '開始遊戲', () => this.scene.start('Map'), { size: '30px' }));

    c.add(btn(this, -220, 196, 200, 62, '學習報告', () => this.scene.start('Report'),
      { size: '20px', color: 0x22304f }));

    c.add(btn(this, 0, 196, 200, 62, '怪物圖鑑', () => this.scene.start('Bestiary'),
      { size: '20px', color: 0x22304f }));

    c.add(btn(this, 220, 196, 200, 62, '碎片商店', () => this.scene.start('Shop'),
      { size: '20px', color: 0x254a3f, hover: 0x2f5f50, stroke: 0x6fe8c8 }));

    // ★ 今日挑戰唔可以放進置中的容器：佢釘在右上角，會被 center() 的
    //   「按 local bounds 重新置中」計入，結果整個標題向左偷 148px。
    //   所以獨立一個 overlay，只跟設計框的右上角。
    const top = this.add.container(DW - 118, 54);
    top.add(btn(this, 0, 0, 200, 56, '★ 今日挑戰', () => {
      const sv = load();
      this.scene.start('Game', {
        job: sv.job && JOBS[sv.job] ? sv.job : 'swordsman',
        map: sv.map || 'mat',
        seed: todaySeed(),
      });
    }, { size: '18px', color: 0x4a3a10, hover: 0x6a5418, stroke: 0xffd24d }));

    // 序章入口：同今日挑戰一樣獨立 overlay，唔入 center() 的容器
    const topL = this.add.container(118, 54);
    topL.add(btn(this, 0, 0, 180, 56, '序章', () => this.scene.start('Lore'),
      { size: '18px', color: 0x2a3550, hover: 0x3a4763, stroke: 0x8fa8d8 }));

    const best = rec.best > 0
      ? `最佳存活 ${Math.floor(rec.best / 60)} 分 ${rec.best % 60} 秒　·　最高擊殺 ${rec.bestKill}　·　勝場 ${rec.wins}/${rec.runs}`
      : '未有紀錄 —— 第一次玩？';
    c.add(this.add.text(0, 268, best, {
      fontFamily: FONT, fontSize: '19px', color: '#7e93bb',
    }).setOrigin(0.5));

    c.add(this.add.text(0, 320,
      'WASD / 方向鍵 移動　·　手機用左半邊拖曳　·　ESC 暫停', {
      fontFamily: FONT, fontSize: '17px', color: '#55658a',
    }).setOrigin(0.5));
  }
}
