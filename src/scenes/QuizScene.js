import { FONT, dim, center, btn, uiScale } from '../ui/widgets.js';
import { QUIZ_SECONDS } from '../data/questions.js';
import { learn, currentBank } from '../systems/learning.js';
import { hud } from '../ui/hud.js';
import { DW, DH } from '../ui/design.js';

const UI = 1280, UIH = 720;

export class QuizScene extends Phaser.Scene {
  constructor() { super('Quiz'); }

  create(data) {
    this.game_ = data.game;
    this.done = false;
    this.q = learn.pick(data.units);
    if (this.q) learn.reserve(this.q.id);    // 一抽出就標記本局已用（唔依靠答完才記，防中途離場後重出）

    dim(this, 0.82);

    const S0 = uiScale(this);
    // 手機橫向：S0 只有 ~0.5，題目字 34px 縮到 18px。
    // 所以手機不用「縮放設計稿」，直接用真實 CSS 像素排一個大字版（選項改成 2×2）。
    const MW = DW, MH = DH;
    this.M = S0 < 0.7;
    this.MW = MW; this.MH = MH;
    const S = this.M ? 1 : S0;
    const T = -MH / 2;                 // 手機用：畫面頂部（容器置中後）
    const c = this.add.container(0, 0).setScale(S);
    center(this, c);
    this.box = c;

    if (!this.q) {                       // 題庫空了 / 本局已出完：說清楚，不要無警無告地消失
      const empty = !(currentBank()?.list?.length);
      c.add(this.add.text(0, 0, empty ? '這個科目暫時沒有題目' : '本局已經出了全部題目，休息一下', {
        fontFamily: FONT, fontSize: '26px', color: '#8fa6cc',
      }).setOrigin(0.5));
      this.time.delayedCall(1200, () => this.close());
      return;
    }

    // ── 標題 + 單元標籤 + 難度 ──
    c.add(this.add.text(0, this.M ? T + 26 : -282, '裂隙挑戰', {
      fontFamily: FONT, fontSize: this.M ? '20px' : '38px', color: '#6fe8c8', fontStyle: 'bold',
    }).setOrigin(0.5));

    const stars = '★'.repeat(this.q.lv) + '☆'.repeat(3 - this.q.lv);
    c.add(this.add.text(0, this.M ? T + 48 : -236, stars, {
      fontFamily: FONT, fontSize: this.M ? '14px' : '19px', color: '#8fa6cc',
    }).setOrigin(0.5));

    // ── 題目 ──
    c.add(this.add.text(0, this.M ? T + 96 : -150, this.q.q, {
      fontFamily: FONT, fontSize: this.M ? '24px' : '34px', color: '#eaf1ff',
      wordWrap: { width: this.M ? MW - 60 : 900, useAdvancedWrap: true }, align: 'center', lineSpacing: 8,
    }).setOrigin(0.5));

    // ── 選項：桌面一列四個；手機 2×2（橫向畫面高只有 ~390，四行會迫爆）──
    this.answers = [];
    const optW = this.M ? (MW - 80) / 2 : 820;
    const optH = this.M ? 50 : 66;
    this.q.a.forEach((text, i) => {
      const x = this.M ? (i % 2 ? optW / 2 + 10 : -optW / 2 - 10) : 0;
      const y = this.M ? T + 196 + Math.floor(i / 2) * 58 : -46 + i * 80;
      const b = btn(this, x, y, optW, optH, `${'甲乙丙丁'[i]}.  ${text}`,
        () => this.answer(i), { size: this.M ? '18px' : '25px', color: 0x1b2a49, hover: 0x2c4066 });
      c.add(b);
      this.answers.push(b);
    });

    // ── 倒數條 ──
    const barW = this.M ? MW - 80 : 820;
    const barY = this.M ? T + 336 : 280;
    c.add(this.add.rectangle(0, barY, barW, 10, 0x22304f).setOrigin(0.5));
    this.bar = this.add.rectangle(-barW / 2, barY, barW, 10, 0x6fe8c8).setOrigin(0, 0.5);
    c.add(this.bar);

    if (!this.M) {
      c.add(this.add.text(0, 312, '答對：減傷 + 短暫強化　答錯：記入錯題簿　逾時：加 5 秒',
        { fontFamily: FONT, fontSize: '17px', color: '#6f83a8' }).setOrigin(0.5));
    }

    this.extended = false;
    this.askTimer(QUIZ_SECONDS * 1000);
  }

  // 計時條。逾時不會直接算錯：先加 5 秒（只加一次），仍然逾時才算答錯。
  askTimer(ms) {
    this.bar.setScale(1, 1);
    this.tweens.add({
      targets: this.bar, scaleX: 0, duration: ms,
      onComplete: () => this.onTimeout(),
    });
  }

  onTimeout() {
    if (this.done) return;
    if (this.extended) { this.answer(-1); return; }
    this.extended = true;
    this.askTimer(5000);
    this.add.text(0, this.M ? this.MH / 2 - 14 : 246, '⏳ 加 5 秒', {
      fontFamily: FONT, fontSize: this.M ? '18px' : '22px', color: '#ffd24d', fontStyle: 'bold',
    }).setOrigin(0.5).setScale(this.M ? 1 : uiScale(this));
    hud.toast('再想想，加 5 秒', 1400);
  }

  answer(i) {
    if (this.done) return;
    this.done = true;
    this.tweens.killTweensOf(this.bar);

    const right = i === this.q.k;
    const rec = learn.record(this.q.id, right);

    // 本局統計（結算畫面用）
    const rq = this.game_ && this.game_.runQuiz;
    if (rq) {
      rq.tried++;
      if (right) rq.ok++;
      else if (i >= 0) rq.wrong.push({ q: this.q.q, right: this.q.a[this.q.k], given: this.q.a[i] });
    }

    // 答完就收起所有選項（以前只降到 alpha 0.22，看起來就是一塊「空的」灰框）
    this.answers.forEach(b => b.setVisible(false));

    // ── 回饋面板（蓋在選項之上）──
    const S = this.M ? 1 : uiScale(this);
    const panel = this.add.container(0, 0).setScale(S);
    center(this, panel);

    // 排版一律「由上往下累加實測高度」，不再用寫死 py/gap ——
    // 寫死偏移遇上多行（例如標題要換行）就會重疊。
    const wrapW = this.M ? this.MW - 80 : 860;
    // C3 熟練度可見化：接在同一行尾，**不可以用 \n** ——
    // 面板內座標是寫死的，多一行會把下面「正確答案」擠出邊框。
    const uc = this.q.unit ? learn.unitCorrect(this.q.unit) : 0;
    const head = right
      ? `✅ 答對！${rec.streak > 1 ? `連對 ${rec.streak} 次　` : ''}減傷 25%（4 秒）+ 攻擊 +30%（6 秒）`
        + (uc ? `　·　「${this.q.unit}」${uc} 題` : '')
      : (i === -1 ? '⏰ 時間到' : '❌ 答錯了');
    const headT = this.add.text(0, 0, head, {
      fontFamily: FONT, fontSize: this.M ? '20px' : '27px',
      color: right ? '#8bffd0' : '#ffb0b0', fontStyle: 'bold',
      wordWrap: { width: this.M ? this.MW - 60 : 840, useAdvancedWrap: true }, align: 'center',
    }).setOrigin(0.5);
    panel.add(headT);

    const ansT = this.add.text(0, 0, '正確答案：' + this.q.a[this.q.k], {
      fontFamily: FONT, fontSize: this.M ? '18px' : '23px', color: '#ffd24d',
      wordWrap: { width: this.M ? this.MW - 60 : 840, useAdvancedWrap: true }, align: 'center',
    }).setOrigin(0.5);
    panel.add(ansT);

    let whyT = null;
    if (this.q.why || (!right && this.q.w)) {
      // 答錯時先講「你選的那個」為什麼錯（迷思診斷），再講正確算法。
      const myth = (!right && this.q.w && i >= 0 && this.q.w[i]) ? this.q.w[i] : '';
      const body = (myth ? `你選的「${this.q.a[i]}」→ ${myth}\n` : '') + (this.q.why || '');
      whyT = this.add.text(0, 0, body, {
        fontFamily: FONT, fontSize: this.M ? '16px' : '20px', color: myth ? '#ffcf9a' : '#b9c8e6',
        wordWrap: { width: wrapW, useAdvancedWrap: true }, align: 'center', lineSpacing: 6,
      }).setOrigin(0.5);
      panel.add(whyT);
    }

    headT.y = headT.displayHeight / 2;
    ansT.y = headT.y + headT.displayHeight / 2 + (this.M ? 16 : 14) + ansT.displayHeight / 2;
    if (whyT) whyT.y = ansT.y + ansT.displayHeight / 2 + (this.M ? 16 : 16) + whyT.displayHeight / 2;

    // 背景框改成「依內容高度自動量度」：
    // 以前寫死 290 高、固定位移，文字一多就跑到框外，框底留一大片空白。
    let top = 1e9, bot = -1e9;
    panel.list.forEach(k => {
      if (k.type !== 'Text') return;
      top = Math.min(top, k.y - k.displayHeight / 2);
      bot = Math.max(bot, k.y + k.displayHeight / 2);
    });
    const padY = this.M ? 22 : 26;
    // ★ 必須 addAt(…, 0)：Container 係按「加入顺序」繪製，唔理 depth。
    //   以前用 add() 加在最後 → 背景框畫在文字上面，蓋成一個綠色空框。
    panel.addAt(this.add.rectangle(0, (top + bot) / 2,
      this.M ? this.MW - 30 : 900, (bot - top) + padY * 2, 0x0b1020, 0.94)
      .setStrokeStyle(2, right ? 0x3fbf9a : 0x8a4a5a), 0);
    panel.sort('depth');   // Container 預設唔會自動排序，明排序就唔會再蓋住文字

    // ★ 垂直置中：panel 原點在畫面中心，但文字用 120/166/220 這種絕對偏移，
    //   所以內容中心會比畫面中心低 ~170px（答完面板「跌到下面」的根源）。
    //   直接按實測 top/bot 把整個 panel 移正，唔靠寫死高度。
    const cy = this.cameras.main.worldView.centerY;
    panel.y = cy - ((top + bot) / 2) * S;

    if (right && this.game_) {
      this.game_.rewardControl();
    } else {
      hud.toast(i === -1 ? '時間到，已記入錯題簿' : '答錯了，已記入錯題簿', 1600);
    }

    this.time.delayedCall(right ? 1900 : 2600, () => this.close());
  }

  close() {
    this.scene.stop();
    if (this.game_) this.game_.resumeRun();
  }
}
