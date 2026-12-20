// DOM HUD。放在 canvas 上面，用 CSS 排位，所以你改 index.html 的 CSS 就可以改外觀。
const $ = id => document.getElementById(id);

export class Hud {
  constructor() {
    this.el = $('hud');
    this.hpFill = $('hp-fill');
    this.hpText = $('hp-text');
    this.xpFill = $('xp-fill');
    this.cTime = $('c-time');
    this.cLv = $('c-lv');
    this.cKill = $('c-kill');
    this.slots = $('slots');
    this.msg = $('msg');
    this.cCombo = $('combo');
    this._toastTimer = 0;
  }

  show(on) {
    this.el.classList.toggle('on', !!on);
    document.getElementById('vignette').classList.toggle('on', !!on);
  }

  update({ hp, maxHp, xp, xpNeed, lv, time, kills }) {
    const pct = Math.max(0, Math.min(1, hp / maxHp));
    this.hpFill.style.width = (pct * 100) + '%';
    this.hpFill.classList.toggle('low', pct < 0.3);
    const hpShow = Math.min(Math.max(0, Math.ceil(hp)), Math.round(maxHp));
    this.hpText.textContent = `${hpShow} / ${Math.round(maxHp)}`;
    this.xpFill.style.width = Math.max(0, Math.min(1, xp / xpNeed)) * 100 + '%';
    this.cTime.textContent = `${String(Math.floor(time / 60)).padStart(2, '0')}:${String(Math.floor(time % 60)).padStart(2, '0')}`;
    this.cLv.textContent = 'Lv ' + lv;
    this.cKill.textContent = '擊殺 ' + kills;
  }

  // 連擊顯示。n < 2 時不出現（打死一隻怪就彈「×1」很蠢）。
  setCombo(n) {
    const el = this.cCombo;
    if (!el) return;
    if (n < 2) { el.classList.remove('on'); return; }
    el.textContent = '×' + n;
    el.classList.add('on');
    el.style.animation = 'none';
    void el.offsetWidth;          // 強制 reflow，令彈跳動畫每次都重播
    el.style.animation = '';
  }

  setSkills(list) {
    this.slots.innerHTML = list.map(s =>
      `<div class="slot" title="${s.name}"><b>${s.icon}</b><i>${s.lv}</i></div>`
    ).join('');
  }

  toast(text, ms = 1600) {
    this.msg.textContent = text;
    this.msg.classList.add('on');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this.msg.classList.remove('on'), ms);
  }
}

export const hud = new Hud();
