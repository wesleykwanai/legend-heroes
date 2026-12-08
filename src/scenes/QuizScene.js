import { FONT, dim, center, btn, uiScale } from '../ui/widgets.js';
import { QUIZ_SECONDS } from '../data/questions.js';
import { learn, currentBank } from '../systems/learning.js';
import { hud } from '../ui/hud.js';

const UI = 1280, UIH = 720;

export class QuizScene extends Phaser.Scene {
  constructor() { super('Quiz'); }

  create(data) {
    this.game_ = data.game;
    this.done = false;
    this.q = learn.pick(data.units);

    dim(this, 0.82);

    const S = uiScale(this);
    const c = this.add.container(0, 0).setScale(S);
    center(this, c);
    this.box = c;

    if (!this.q) {                       // 題庫空了：直接返回
      this.time.delayedCall(50, () => this.close());
      return;
    }

    // ── 標題 + 單元標籤 + 難度 ──
    c.add(this.add.text(0, -282, '知識補給', {
      fontFamily: FONT, fontSize: '38px', color: '#6fe8c8', fontStyle: 'bold',
    }).setOrigin(0.5));

    const unit = currentBank().units[this.q.unit] || this.q.unit;
    const stars = '★'.repeat(this.q.lv) + '☆'.repeat(3 - this.q.lv);
    c.add(this.add.text(0, -236, `${unit}　${stars}`, {
      fontFamily: FONT, fontSize: '19px', color: '#8fa6cc',
    }).setOrigin(0.5));

    // ── 題目 ──
    c.add(this.add.text(0, -150, this.q.q, {
      fontFamily: FONT, fontSize: '34px', color: '#eaf1ff',
      wordWrap: { width: 900 }, align: 'center', lineSpacing: 8,
    }).setOrigin(0.5));

    // ── 四個選項 ──
    this.answers = [];
    this.q.a.forEach((text, i) => {
      const b = btn(this, 0, -46 + i * 80, 820, 66, `${'甲乙丙丁'[i]}.  ${text}`,
        () => this.answer(i), { size: '25px', color: 0x1b2a49, hover: 0x2c4066 });
      c.add(b);
      this.answers.push(b);
    });

    // ── 倒數條 ──
    const barW = 820;
    c.add(this.add.rectangle(0, 280, barW, 10, 0x22304f).setOrigin(0.5));
    this.bar = this.add.rectangle(-barW / 2, 280, barW, 10, 0x6fe8c8).setOrigin(0, 0.5);
    c.add(this.bar);

    c.add(this.add.text(0, 312, '答對：減傷 + 短暫強化　答錯：記入錯題簿　逾時：加 5 秒',
      { fontFamily: FONT, fontSize: '17px', color: '#6f83a8' }).setOrigin(0.5));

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
    this.add.text(0, 246, '⏳ 加 5 秒', {
      fontFamily: FONT, fontSize: '22px', color: '#ffd24d', fontStyle: 'bold',
    }).setOrigin(0.5).setScale(uiScale(this));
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

    this.answers.forEach((b, idx) => { if (idx !== this.q.k) b.setAlpha(0.22); });

    // ── 回饋面板（蓋在選項之上）──
    const S = uiScale(this);
    const panel = this.add.container(0, 0).setScale(S);
    center(this, panel);

    const py = 120;
    // C3 熟練度可見化：接在同一行尾，**不可以用 \n** ——
    // 面板內座標是寫死的，多一行會把下面「正確答案」擠出邊框。
    const uc = this.q.unit ? learn.unitCorrect(this.q.unit) : 0;
    const head = right
      ? `✅ 答對！${rec.streak > 1 ? `連對 ${rec.streak} 次　` : ''}減傷 25%（4 秒）+ 攻擊 +30%（6 秒）`
        + (uc ? `　·　「${this.q.unit}」${uc} 題` : '')
      : (i === -1 ? '⏰ 時間到' : '❌ 答錯了');
    panel.add(this.add.text(0, py, head, {
      fontFamily: FONT, fontSize: '27px',
      color: right ? '#8bffd0' : '#ffb0b0', fontStyle: 'bold',
    }).setOrigin(0.5));

    panel.add(this.add.text(0, py + 46, '正確答案：' + this.q.a[this.q.k], {
      fontFamily: FONT, fontSize: '23px', color: '#ffd24d',
    }).setOrigin(0.5));

    if (this.q.why || (!right && this.q.w)) {
      // 答錯時先講「你選的那個」為什麼錯（迷思診斷），再講正確算法。
      const myth = (!right && this.q.w && i >= 0 && this.q.w[i]) ? this.q.w[i] : '';
      const body = (myth ? `你選的「${this.q.a[i]}」→ ${myth}\n` : '') + (this.q.why || '');
      panel.add(this.add.text(0, py + 100, body, {
        fontFamily: FONT, fontSize: '20px', color: myth ? '#ffcf9a' : '#b9c8e6',
        wordWrap: { width: 860 }, align: 'center', lineSpacing: 6,
      }).setOrigin(0.5));
    }

    panel.add(this.add.rectangle(0, py - 96, 900, 290, 0x0b1020, 0.92)
      .setStrokeStyle(2, right ? 0x3fbf9a : 0x8a4a5a).setDepth(-1));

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
