import { FONT, dim, center, btn, uiScale } from '../ui/widgets.js';
import { JOBS } from '../data/jobs.js';
import { sfx } from '../systems/sfx.js';
import { addRun, top } from '../systems/board.js';
import { downloadResultCard } from '../ui/sharecard.js';
import { seedText } from '../systems/rng.js';
import { learn } from '../systems/learning.js';
import { UNITS } from '../data/questions.js';
import { FOE_MAP } from '../systems/monsterArt.js';

const UI = 1280, UIH = 720;

export class ResultScene extends Phaser.Scene {
  constructor() { super('Result'); }

  create(data) {
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
    dim(this, 0.82);

    const S = uiScale(this);
    const c = this.add.container(0, 0).setScale(S);
    center(this, c);

    const job = JOBS[data.job];

    c.add(this.add.text(0, -230, data.win ? '存活成功！' : '遊戲結束', {
      fontFamily: FONT, fontSize: '64px',
      color: data.win ? '#ffd24d' : '#ff7a8a', fontStyle: 'bold',
    }).setOrigin(0.5));

    const mm = Math.floor(data.time / 60);
    sfx[data.win ? 'win' : 'lose']();
    const ss = Math.floor(data.time % 60);

    // 本機排行榜：先把這一局寫入，才知道排名
    const run = addRun({
      job: data.job, map: data.map, jobName: job ? job.name : '',
      time: data.time, kills: data.kills, lv: data.level,
      win: data.win ? 1 : 0,
      timeText: `${mm}分${String(ss).padStart(2, '0')}秒`,
    });
    this.rank = run.rank;
    this.totalRuns = run.total;
    this.myId = run.id;
    // C4 知識圖騰：單元答對 5 題就點亮。資料直接由既有的 learn 記錄推算，
    // 不需要新存檔欄位（舊存檔自動相容）。
    const unitKeys = Object.keys(UNITS);
    const litCount = unitKeys.filter(u => learn.unitCorrect(u) >= 5).length;

    // C5 幽靈：同一個種子的最佳表現。存在獨立的 localStorage key，
    // 不動 save.js 的 schema，所以舊存檔絕對不會壞。
    const GK = 'ls_ghost_v1';
    let ghosts = {};
    try { ghosts = JSON.parse(localStorage.getItem(GK) || '{}') || {}; } catch (e) { ghosts = {}; }
    const gk = String(data.seed || 0);
    const prevGhost = ghosts[gk] || 0;
    if (data.kills > prevGhost) {
      ghosts[gk] = data.kills;
      try { localStorage.setItem(GK, JSON.stringify(ghosts)); } catch (e) { /* 私隱模式：忽略 */ }
    }

    const rows = [
      ['職業', job ? job.name : '—'],
      ['存活時間', `${mm} 分 ${String(ss).padStart(2, '0')} 秒`],
      ['擊殺數', data.kills],
      ['等級', 'Lv ' + data.level],
      ['最高連擊', '×' + (data.bestCombo || 0)],
      ['本局種子', seedText(data.seed || 0)],
      ['知識圖騰', `${litCount} / ${unitKeys.length} 已點亮`],
      ['幽靈', prevGhost > 0
        ? (data.kills > prevGhost ? `舊紀錄 ${prevGhost} 擊殺 → 破紀錄！` : `紀錄 ${prevGhost} 擊殺（差 ${prevGhost - data.kills}）`)
        : '首次挑戰這個種子'],
    ];
    rows.forEach(([k, v], i) => {
      const y = -160 + i * 42;
      c.add(this.add.text(-160, y, k, {
        fontFamily: FONT, fontSize: '24px', color: '#8fa3c8',
      }).setOrigin(0, 0.5));
      c.add(this.add.text(160, y, String(v), {
        fontFamily: FONT, fontSize: '26px', color: '#eaf1ff', fontStyle: 'bold',
      }).setOrigin(1, 0.5));
    });

    // ── 擊殺怪物圖鑑（邊些怪被你殺了、各幾隻，附怪物圖示）──
    const kb = data.killBy || {};
    const killed = Object.keys(kb)
      .filter(id => kb[id] > 0 && FOE_MAP[id])
      .sort((a, b) => kb[b] - kb[a])
      .slice(0, 6);
    if (killed.length) {
      // 壓成一行：六個大圖示會撞到下方按鈕（按鈕佔 y 269–331）
      const parts = killed.map(id => '×' + kb[id]);
      c.add(this.add.text(0, 348, '擊殺怪物 ' + Object.keys(kb).length + ' 種　' + parts.join('　'), {
        fontFamily: FONT, fontSize: '17px', color: '#8fa3c8',
      }).setOrigin(0.5));
    }

    // ── 本局答題回顧 ──
    // 設計理由：戰鬥中完全不干擾，學習的總結放在結算（學生自己決定何時答）。
    const rq = data.quiz;
    if (rq && rq.tried > 0) {
      c.add(this.add.text(0, 168, '本局答題 ' + rq.ok + ' / ' + rq.tried, {
        fontFamily: FONT, fontSize: '22px', fontStyle: 'bold',
        color: rq.ok === rq.tried ? '#8bffd0' : '#ffd24d',
      }).setOrigin(0.5));
      rq.wrong.slice(0, 2).forEach((w, i) => {
        c.add(this.add.text(0, 196 + i * 28, '✗ ' + w.q + '　你答 ' + w.given + '，正確 ' + w.right, {
          fontFamily: FONT, fontSize: '19px', color: '#ffb0b0',
        }).setOrigin(0.5));
      });
      if (rq.wrong.length > 2) {
        c.add(this.add.text(0, 252, '…另有 ' + (rq.wrong.length - 2) + ' 題，已入錯題簿', {
          fontFamily: FONT, fontSize: '17px', color: '#8fa3c8',
        }).setOrigin(0.5));
      }
    } else if (rq) {
      c.add(this.add.text(0, 182, '本局未答題　—　地圖上的 ◇ 裂隙可以自選挑戰', {
        fontFamily: FONT, fontSize: '18px', color: '#8fa3c8',
      }).setOrigin(0.5));
    }

    c.add(this.add.text(0, -196,
      '🏆 本機第 ' + this.rank + ' 名（同地圖共 ' + this.totalRuns + ' 局）', {
        fontFamily: FONT, fontSize: '21px', color: '#6fe8c8', fontStyle: 'bold',
      }).setOrigin(0.5));

    // ── 本機排行榜（左側，不遮住中間資訊）──
    this.board = top(5, data.map);
    if (this.board.length) {
      c.add(this.add.text(-500, -120, '本機排行榜', {
        fontFamily: FONT, fontSize: '17px', color: '#6fe8c8', fontStyle: 'bold',
      }).setOrigin(0, 0.5));
      this.board.forEach((e, i) => {
        const mine = e.id === this.myId;
        c.add(this.add.text(-500, -88 + i * 29,
          `${i + 1}. ${e.jobName || ''}　${e.timeText}`, {
            fontFamily: FONT, fontSize: '17px',
            color: mine ? '#ffd24d' : '#8fa3c8',
          }).setOrigin(0, 0.5));
      });
    }

    // ── 儲存成績卡（右上角，不與下方按鈕擰位）──
    c.add(btn(this, 500, -290, 230, 54, '📷 成績卡', () => {
      sfx.ui();
      downloadResultCard({
        win: data.win,
        jobName: job ? job.name : '—',
        mapName: data.mapName || data.map || '',
        timeText: `${mm}分${String(ss).padStart(2, '0')}秒`,
        kills: data.kills,
        level: data.level,
        rank: this.rank,
        total: this.totalRuns,
        board: this.board,
      }, `survivor-${mm}m${String(ss).padStart(2, '0')}s.png`);
    }, { size: '19px', color: 0x254a3f, hover: 0x2f5f50, stroke: 0x6fe8c8 }));

    // 按鈕必須在所有內容（最後一行 y≈262）之下，且 300+31 < 360 才不會衝出畫面
    c.add(btn(this, -170, 300, 300, 62, '再玩一次', () => {
      this.scene.stop('Game');
      this.scene.stop();
      // 一定要經地圖頁：直接開局會跳過選地圖，玩家會覺得「被自動跳過」
      this.scene.start('Map');
    }, { size: '24px' }));

    c.add(btn(this, 170, 300, 300, 62, '換職業 / 主選單', () => {
      this.scene.stop('Game');
      this.scene.stop();
      this.scene.start('Title');
    }, { size: '22px', color: 0x22304f }));
  }
}
