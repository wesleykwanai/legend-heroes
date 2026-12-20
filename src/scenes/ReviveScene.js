// 死亡時的「復活挑戰」。
//
// 為甚麼要這樣設計：
//   ① 只在你已經快死時出現 → 完全不干擾正常戰鬥節奏
//   ② 答對一半就可以續命 → 學習變成「救命工具」，不是「罰抄」
//   ③ 有「放棄」出口 → 唔會強迫小朋友答題，答不出也可以結束
//   ④ 題目照樣寫入錯題簿（learn.record）→ 復活用的題也是有效練習
import { FONT, btn, dim, center, uiScale } from '../ui/widgets.js';
import { currentBank, learn, runSeenSet } from '../systems/learning.js';
import { REVIVE } from '../data/config.js';
import { sfx } from '../systems/sfx.js';
import { hud } from '../ui/hud.js';

export class ReviveScene extends Phaser.Scene {
  constructor() { super('Revive'); }

  create(data) {
    this.game_ = data.game || null;
    this.done = false;
    this.locked = true;
    this.idx = 0;
    this.ok = 0;

    // 抽 5 條互不重複的題目（唔用 learn.pick，避免一次抽多題打亂間隔重複的排程計數）
    const bank = currentBank();
    const all = ((bank && bank.list) || []).slice();
    const seen = runSeenSet();
    // 只用本局未出過的題（用戶 m13520：一局內每題只出一次）；不夠就少問幾條，絕不重複用舊題
    const fresh = all.filter(q => !seen.has(q.id));
    const pool = fresh;
    for (let i = pool.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    this.qs = pool.slice(0, Math.max(1, Math.min(REVIVE.need, pool.length)));
    this.qs.forEach(q => learn.reserve(q.id));    // 抽定就標記本局已用
    this.need = Math.ceil(this.qs.length / 2);

    dim(this, 0.86);

    if (!pool.length) {            // 題庫空了：唔好卡死，直接當作通過
      this.time.delayedCall(80, () => this.finishUp(true));
      return;
    }

    this.box = this.add.container(0, 0).setScale(uiScale(this));
    center(this, this.box);
    this.drawFrame();
    this.showQuestion();
  }

  drawFrame() {
    const g = this.add.graphics();
    g.fillStyle(0x101a30, 0.97).fillRoundedRect(-460, -330, 920, 660, 26);
    g.lineStyle(3, 0x6fe8c8, 0.9).strokeRoundedRect(-460, -330, 920, 660, 26);
    this.box.add(g);

    this.box.add(this.add.text(0, -284, '復活挑戰', {
      fontFamily: FONT, fontSize: '40px', color: '#6fe8c8', fontStyle: 'bold',
    }).setOrigin(0.5));
    this.box.add(this.add.text(0, -236, `答對 ${this.need} 題就可以再撐一次`, {
      fontFamily: FONT, fontSize: '21px', color: '#9fb3d8',
    }).setOrigin(0.5));

    this.prog = this.add.text(0, -196, '', {
      fontFamily: FONT, fontSize: '20px', color: '#ffd24d', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.box.add(this.prog);

    this.box.add(btn(this, 0, 302, 240, 46, '放棄，直接結束',
      () => this.finishUp(false),
      { size: '18px', color: 0x2a1a1f, hover: 0x3d2630, stroke: 0x8a5560 }));
  }

  showQuestion() {
    if (this.body) this.body.destroy(true);
    this.body = this.add.container(0, 0);
    this.box.add(this.body);

    const q = this.qs[this.idx];
    this.prog.setText(`第 ${this.idx + 1} / ${this.qs.length} 題　·　已答對 ${this.ok}`);

    this.body.add(this.add.text(0, -116, q.q, {
      fontFamily: FONT, fontSize: '34px', color: '#eaf1ff',
      wordWrap: { width: 820, useAdvancedWrap: true }, align: 'center', lineSpacing: 8,
    }).setOrigin(0.5));

    this.locked = false;
    q.a.forEach((txt, i) => {
      this.body.add(btn(this, 0, -14 + i * 74, 800, 62, `${'甲乙丙丁'[i]}.  ${txt}`,
        () => this.answer(i), { size: '24px', color: 0x1b2a49, hover: 0x2c4066 }));
    });
  }

  answer(i) {
    if (this.locked || this.done) return;
    this.locked = true;

    const q = this.qs[this.idx];
    const right = i === q.k;
    learn.record(q.id, right);

    // 照樣計入本局統計，結算畫面會顯示
    if (this.game_ && this.game_.runQuiz) {
      const rq = this.game_.runQuiz;
      rq.tried++;
      if (right) rq.ok++;
      else rq.wrong.push({ q: q.q, right: q.a[q.k], given: q.a[i] });
    }

    if (right) { this.ok++; sfx.gold(); } else { sfx.hurt(); }
    hud.toast(right ? '答對！' : '正確答案：' + q.a[q.k], right ? 800 : 1300);

    this.idx++;
    this.time.delayedCall(right ? 520 : 1200, () => {
      if (this.idx >= this.qs.length) this.finishUp(this.ok >= this.need);
      else this.showQuestion();
    });
  }

  finishUp(revive) {
    if (this.done) return;
    this.done = true;
    if (this.timerEv) this.timerEv.remove(false);

    const g = this.game_;
    const ok = this.ok, total = this.qs.length;
    this.scene.stop();

    if (revive) {
      sfx.levelup();
      if (total) hud.toast(`復活！答對 ${ok} / ${total}`, 1800);
      if (g) g.reviveNow();
    } else {
      sfx.lose();
      if (g) g.finish(false);
    }
  }
}
