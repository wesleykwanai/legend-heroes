import { FONT, dim, center, btn, uiScale } from '../ui/widgets.js';
import { SKILLS, rollChoices } from '../data/skills.js';
import { sfx } from '../systems/sfx.js';
import { hud } from '../ui/hud.js';
import { currentBank } from '../systems/learning.js';
import { load, spendTicket } from '../save.js';

const UI = 1280, UIH = 720;
const ICON = '"Segoe UI Emoji", "Apple Color Emoji", system-ui, sans-serif';

const HEAL = { name: '不屈', icon: '💠', desc: () => '9 秒內減傷 55%' };

// ── 算式產生器（只給數學地圖用）──────────────────────────
// 只用香港小學程度的四則運算；三條算式的答案保證唔相同。
const rad = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function mkSum() {
  switch (rad(1, 4)) {
    case 1: { const a = rad(3, 9), b = rad(3, 9); return { text: `${a} × ${b}`, value: a * b }; }
    case 2: { const b = rad(3, 9), q = rad(3, 9); return { text: `${b * q} ÷ ${b}`, value: q }; }
    case 3: { const a = rad(13, 89), b = rad(11, 59); return { text: `${a} + ${b}`, value: a + b }; }
    default: { const a = rad(3, 9), b = rad(2, 9), c = rad(11, 49); return { text: `${a} × ${b} + ${c}`, value: a * b + c }; }
  }
}

function threeSums(a) {
  const out = [];
  for (let guard = 0; out.length < a && guard < 400; guard++) {
    const s = mkSum();
    if (out.some(o => o.value === s.value)) continue;
    out.push(s);
  }
  return out.length === a ? out : null;
}

// ── 字詞辨識（中文／英文／科學／人文地圖）──────────────────
// 由該科題庫抽一題，把 4 個選項分派到卡片上，其中一張是正確答案。
// 題庫題數太少（少過卡片數）就退回普通升級，唔好硬做。
function wordChallenge(a) {
  const baak = currentBank();
  const list = (baak && baak.list) || [];
  if (list.length < a) return null;

  const q = list[Math.floor(Math.random() * list.length)];
  if (!q || !Array.isArray(q.a) || q.a.length < a || q.k == null) return null;

  const opts = q.a.map((text, i) => ({ text, correct: i === q.k }));
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  return { prompt: q.q, options: opts.slice(0, a) };
}

export class LevelUpScene extends Phaser.Scene {
  constructor() { super('LevelUp'); }

  create(data) {
    this.game_ = data.game;
    this.locked = false;   // 場景實例會重用，每次開場必須重置
    const choices = data.choices || [];
    this.choices = choices;

    // ★ 技能選擇永遠自由 —— 這裡「唔會」把三張卡變成三道題。
    // 理由：survivor 類的核心樂趣是「我自己決定砌甚麼 build」，
    //       把技能卡換成算式 = 奪走選擇權 = 玩家會覺得莫名奇妙。
    // 學習改由兩條獨立通道：① 地圖裂隙（自選答題）② 熟練度解鎖技能樹世代。
    const sums = null;
    const word = null;
    this.mode = 'plain';

    dim(this, 0.78);

    const S = uiScale(this);
    const c = this.add.container(0, 0).setScale(S);
    center(this, c);

    const sub = this.mode === 'math' ? '揀答案最大嘅一張 · 答對呢張額外升一級'
      : this.mode === 'word' ? word.prompt
      : '揀一張 · 答對額外升一級';

    c.add(this.add.text(0, -270, `升級！　Lv ${this.game_.level}`, {
      fontFamily: FONT, fontSize: '46px', color: '#ffd24d', fontStyle: 'bold',
    }).setOrigin(0.5));
    c.add(this.add.text(0, -214, sub, {
      fontFamily: FONT, fontSize: '20px',
      color: this.mode === 'plain' ? '#9fb3d8' : '#ffd24d',
      wordWrap: { width: 1100 }, align: 'center',
    }).setOrigin(0.5));

    const a = choices.length;
    if (this.mode === 'math') {
      this.maxValue = Math.max(...sums.map(s => s.value));
      this.maxText = sums.find(s => s.value === this.maxValue).text + ' = ' + this.maxValue;
    } else if (this.mode === 'word') {
      this.wordAnswer = word.options.find(o => o.correct).text;
    }

    this.cards = [];
    this.gateIdx = -1;
    this.gateKey = null;
    // ★ 卡片制：三張之中選一張做「◈ 答對才拿到」的高階卡（預設選等級最高那一張）
    if (a > 1 && !choices.some(c => c.gate)) {
      let gi = 0;
      choices.forEach((c, i) => { if ((c.lv || 1) >= (choices[gi].lv || 1)) gi = i; });
      choices[gi].gate = false;   // 不再預先指定哪張係 ◈，由玩家自己揀
      this.gateIdx = gi;
      this.gateKey = choices[gi].key;
    }

    choices.forEach((ch, i) => {
      const def = ch.key === '__heal' ? HEAL : SKILLS[ch.key];
      if (!def) return;
      // 把答案寫回 choice，pick() 才可以比對對錯
      if (sums) ch.value = sums[i].value;
      if (word) { ch.word = word.options[i].text; ch.correct = word.options[i].correct; }
      const x = (i - (a - 1) / 2) * 400;
      const cont = this.card(x, 40, ch, def, sums ? sums[i] : null);
      c.add(cont);
      if (!this.cards) this.cards = [];
      this.cards.push(cont);
    });

    // ── 重擲券 ──
    // 答對 3 題換 1 張。升級看到的三張卡如果都唔啱，可以換一批。
    // 這是「給你更多選擇」，不是「拿走你的選擇」——所以學習獎勵不會破壞 build 自由。
    const tickets = load().tickets || 0;
    if (tickets > 0) {
      c.add(btn(this, 0, 272, 340, 58, '↻ 重洗（剩 ' + tickets + ' 張）', () => this.reroll(), { size: '21px' }));
    } else {
      c.add(this.add.text(0, 272, '答對 3 題 → 送 1 張重洗券', {
        fontFamily: FONT, fontSize: '18px', color: '#7c8fb5',
      }).setOrigin(0.5));
    }
  }

  reroll() {
    if (this.locked) return;
    if (!spendTicket()) { hud.toast('冇重洗券了', 1200); return; }
    this.locked = true;
    this.scene.restart({
      game: this.game_,
      choices: rollChoices(this.game_.jobKey, this.game_.owned, 3, this.game_.proficiencyTier()),
      tier: this.game_.proficiencyTier(),
    });
  }

  card(x, y, ch, def, sum) {
    const W = 360, H = 380;
    const g = this.add.graphics();
    const rare = !!ch.rare || !!ch.gate;   // 金色卡：真正稀有
    const paint = hi => {
      g.clear();
      g.fillStyle(rare ? 0x2a2410 : (hi ? 0x22305a : 0x16203a), 0.98).fillRoundedRect(-W / 2, -H / 2, W, H, 20);
      g.lineStyle(rare ? 5 : (hi ? 4 : 2), rare ? 0xffc63c : (hi ? 0xffd24d : 0x4a6fa5), 1).strokeRoundedRect(-W / 2, -H / 2, W, H, 20);
      if (sum) {
        g.fillStyle(hi ? 0x0b1020 : 0x0e1526, 1).fillRoundedRect(-W / 2 + 34, -H / 2 + 18, W - 68, 62, 12);
        g.lineStyle(2, 0x3a5680, 1).strokeRoundedRect(-W / 2 + 34, -H / 2 + 18, W - 68, 62, 12);
      }
    };
    paint(false);

    // ★ 金邊會呼吸：外置一層加亮光暈 + 微縮放，令稀有卡「發光」
    const halo = rare ? this.add.graphics() : null;
    if (halo) {
      halo.lineStyle(10, 0xffc63c, 0.5).strokeRoundedRect(-W / 2 - 7, -H / 2 - 7, W + 14, H + 14, 24);
      halo.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: halo,
        alpha: { from: 0.22, to: 0.95 },
        scale: { from: 1, to: 1.025 },
        duration: 760, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    }

    const parts = halo ? [g, halo] : [g];

    // 算式或字詞模式：卡片頂部換成題目，其餘元素下移收窄
    const badge = sum ? sum.text : ch.word;
    if (badge) {
      parts.push(this.add.text(0, -H / 2 + 49, badge, {
        fontFamily: FONT, fontSize: sum ? '34px' : '26px', color: '#ffd24d', fontStyle: 'bold',
        wordWrap: { width: W - 80 }, align: 'center',
      }).setOrigin(0.5));
      parts.push(this.add.text(0, -52, def.icon, { fontFamily: ICON, fontSize: '48px' }).setOrigin(0.5));
      parts.push(this.add.text(0, 10, def.name, {
        fontFamily: FONT, fontSize: '28px', color: '#eaf1ff', fontStyle: 'bold',
      }).setOrigin(0.5));
      parts.push(this.add.text(0, 44,
        ch.key === '__heal' ? '—' : (ch.lv > 1 ? `Lv ${ch.lv - 1} → ${ch.lv}` : '新技能'),
        { fontFamily: FONT, fontSize: '20px', color: '#ffd24d' }).setOrigin(0.5));
      parts.push(this.add.text(0, 114, def.desc(ch.lv), {
        fontFamily: FONT, fontSize: '21px', color: '#dbe6fb',
        wordWrap: { width: W - 56 }, align: 'center', lineSpacing: 4,
      }).setOrigin(0.5));
    } else {
      if (ch.rare) {
        parts.push(this.add.text(0, -H / 2 + 24, '★ 稀有 · 直接升 2 級', {
          fontFamily: FONT, fontSize: '18px', color: '#1a1405', fontStyle: 'bold',
          backgroundColor: '#ffc63c', padding: { x: 10, y: 3 },
        }).setOrigin(0.5));
      }
      parts.push(this.add.text(0, -110, def.icon, { fontFamily: ICON, fontSize: '76px' }).setOrigin(0.5));
      parts.push(this.add.text(0, -24, def.name, {
        fontFamily: FONT, fontSize: '32px', color: '#eaf1ff', fontStyle: 'bold',
      }).setOrigin(0.5));
      const lvLabel = ch.key === '__heal' ? '—'
        : ch.rare
          ? (ch.lv > 1 ? `Lv ${ch.lv - 1} → ${Math.min(ch.lv + 1, SKILLS[ch.key].max)}` : `新技能 · Lv ${Math.min(2, SKILLS[ch.key].max)}`)
          : (ch.lv > 1 ? `Lv ${ch.lv - 1} → ${ch.lv}` : '新技能');
      parts.push(this.add.text(0, 20, lvLabel,
        { fontFamily: FONT, fontSize: '22px', color: '#ffd24d' }).setOrigin(0.5));
      parts.push(this.add.text(0, 100, def.desc(ch.lv), {
        fontFamily: FONT, fontSize: '25px', color: '#dbe6fb',
        wordWrap: { width: W - 52 }, align: 'center', lineSpacing: 6,
      }).setOrigin(0.5));
    }

    parts.push(this.add.rectangle(0, 0, W, H, 0xffffff, 0)
      .setInteractive({ useHandCursor: true })
      .on('pointerover', () => paint(true))
      .on('pointerout', () => paint(false))
      .on('pointerdown', () => this.pick(ch)));

    return this.add.container(x, y, parts);
  }

  pick(ch) {
    if (this.locked) return;
    this.locked = true;

    const right = this.mode === 'math' ? ch.value === this.maxValue
      : this.mode === 'word' ? !!ch.correct
      : true;

    // ◈ 高階卡：先答題，答對額外升一級，答錯仍拿基本級
    this.locked = false;
    this.askGate(ch);
    return;
    let lv = ch.lv;

    // 答對 = 這張額外升一級（唔會超過技能上限）
    if (right && this.mode !== 'plain' && ch.key !== '__heal' && SKILLS[ch.key]) {
      lv = Math.min(ch.lv + 1, SKILLS[ch.key].max);
    }

    // ★ 金色稀有卡：這一張再額外升一級（即總共 +2）
    if (ch.rare && ch.key !== '__heal' && SKILLS[ch.key]) {
      lv = Math.min(lv + 1, SKILLS[ch.key].max);
    }

    this.game_.applySkill(ch.key, lv);
    sfx.ui();

    if (this.mode === 'math') {
      hud.toast(right
        ? `答對！呢張升到 Lv ${lv}`
        : `答錯咗，最大係 ${this.maxText}`, right ? 1500 : 2400);
    } else if (this.mode === 'word') {
      hud.toast(right
        ? `答對！呢張升到 Lv ${lv}`
        : `答錯咗，正確係「${this.wordAnswer}」`, right ? 1500 : 2400);
    }

    this.scene.stop();
    this.game_.resumeRun();
  }

  // ◈ 答對額外升一級；答錯仍拿基本級（不懲罰學生）
  askGate(ch) {
    this.locked = true;
    this.answered = false;

    const s = mkSum();
    const wrongs = new Set();
    for (let guard = 0; wrongs.size < 2 && guard < 80; guard++) {
      const v = s.value + rad(2, 12) * (Math.random() < 0.5 ? -1 : 1);
      if (v > 0 && v !== s.value) wrongs.add(v);
    }
    const opts = [s.value, ...wrongs].sort(() => Math.random() - 0.5);
    const maxLv = SKILLS[ch.key] ? SKILLS[ch.key].max : ch.lv;

    const W = 800, H = 400;
    const wrap = this.add.container(0, 0);
    // ★ 這個答題面板一定要置中：容器預設在 (0,0) = 畫面左上角，
    //   800×400 的金框會只露出右下四分之一，被切在角落（用戶連續幾輪看到的「角落怪框」就是它）。
    const cam0 = this.cameras.main;
    wrap.setPosition(cam0.scrollX + cam0.width / 2, cam0.scrollY + cam0.height / 2);
    // 答題期間把整個畫面壓暗 + 攔住點擊，避免玩家以為卡片還能點
    // ★ 不要改卡片 alpha：答題面板被意外清掉時，卡片會永遠停在半透明（已出過一次）
    const scrim = this.add.rectangle(0, 0, 4000, 3000, 0x05080f, 0.78).setInteractive();
    wrap.add(scrim);
    const g = this.add.graphics();
    g.fillStyle(0x0b1020, 0.97).fillRoundedRect(-W / 2, -H / 2, W, H, 22);
    g.lineStyle(5, 0xffc63c, 1).strokeRoundedRect(-W / 2, -H / 2, W, H, 22);
    wrap.add(g);
    wrap.add(this.add.text(0, -H / 2 + 48, '◈ 答對額外升一級 · 答錯拿基本級', {
      fontFamily: FONT, fontSize: '22px', color: '#ffd24d',
    }).setOrigin(0.5));
    wrap.add(this.add.text(0, -H / 2 + 132, s.text + ' = ?', {
      fontFamily: FONT, fontSize: '56px', color: '#eaf1ff', fontStyle: 'bold',
    }).setOrigin(0.5));

    opts.forEach((v, i) => {
      const x = (i - 1) * 250;
      const bg = this.add.rectangle(x, 70, 200, 92, 0x16203a, 1)
        .setStrokeStyle(3, 0x4a6fa5).setInteractive({ useHandCursor: true });
      const txt = this.add.text(x, 70, String(v), {
        fontFamily: FONT, fontSize: '40px', color: '#eaf1ff', fontStyle: 'bold',
      }).setOrigin(0.5);
      bg.on('pointerover', () => bg.setStrokeStyle(4, 0xffd24d));
      bg.on('pointerout', () => bg.setStrokeStyle(3, 0x4a6fa5));
      bg.on('pointerdown', () => {
        if (this.answered) return;
        this.answered = true;
        const ok = v === s.value;
        wrap.destroy();
        this.grant(ch, ok ? Math.min(ch.lv + 1, maxLv) : ch.lv,
          ok ? '答對！呢張升到 Lv ' + Math.min(ch.lv + 1, maxLv)
            : '答錯：' + s.text + ' = ' + s.value + '，拿基本級');
      });
      wrap.add([bg, txt]);
    });
  }

  grant(ch, lv, note) {
    let L = lv;
    if (ch.rare && ch.key !== '__heal' && SKILLS[ch.key]) {
      L = Math.min(L + 1, SKILLS[ch.key].max);
    }
    this.game_.applySkill(ch.key, L);
    sfx.ui();
    if (note) hud.toast(note, 1900);
    this.scene.stop();
    this.game_.resumeRun();
  }
}
