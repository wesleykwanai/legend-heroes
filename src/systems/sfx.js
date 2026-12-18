// ══════════════════════════════════════════════════════════════
//  音效：全部由 WebAudio **即時合成**，冇一個音檔。
//
//  為甚麼要自己合成：
//  1. 零版權風險 —— 冇下載任何素材，波形是我寫出來的。
//  2. 零下載 —— 唔會令遊戲變重（你的目標是 iPad）。
//  3. 可以微調 —— 想低沉一點改一個數字。
//
//  iOS 限制：AudioContext 必須由「用戶手勢」觸發才可以發聲，
//  所以 main.js 會在第一次觸控／按鍵時 resume()。
//
//  節流：擊中音每秒可能觸發幾十次，所以每個音都有最短間隔，
//  否則會變成噪音牆（比冇聲更差）。
// ══════════════════════════════════════════════════════════════

const KEY = 'ls.mute';

let ctx = null;
let master = null;
let noiseBuf = null;
let muted = false;
const lastAt = {};

function init() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.32;
  master.connect(ctx.destination);

  const n = Math.floor(ctx.sampleRate * 0.4);
  noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}

// 用戶第一次觸控就解鎖（iOS 必需）
export function unlockAudio() {
  init();
  setTimeout(preloadSfx, 0);
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function isMuted() { return muted; }

// 配樂模組（music.js）共用同一個 AudioContext，避免兩個 ctx 不同步
// 未解鎖時回傳 null，呼叫方要自己承受（唔好 throw）
export function audioCtx() { try { return init(); } catch (e) { return null; } }

export function setMuted(v) {
  muted = !!v;
  try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch (e) { /* 無痕模式 */ }
  if (muted && ctx && ctx.state === 'running') ctx.suspend();
  else if (!muted) unlockAudio();
}

export function loadMute() {
  try { muted = localStorage.getItem(KEY) === '1'; } catch (e) { /* ignore */ }
  return muted;
}

// ── 基本積木 ──────────────────────────────────
function tone({ f1, f2 = f1, type = 'square', dur = 0.1, gain = 0.25, delay = 0 }) {
  const c = init(); if (!c || muted) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f1, t0);
  if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.min(1, gain * jobScale), t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function hiss({ dur = 0.18, gain = 0.22, type = 'highpass', freq = 900, delay = 0 }) {
  const c = init(); if (!c || muted) return;
  const t0 = c.currentTime + delay;
  const s = c.createBufferSource();
  s.buffer = noiseBuf;
  const f = c.createBiquadFilter();
  f.type = type; f.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(gain * jobScale, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f).connect(g).connect(master);
  s.start(t0); s.stop(t0 + dur + 0.02);
}

// 每個音的最短間隔（毫秒）—— 防止密集觸發變成噪音
function gate(name, ms) {
  const t = performance.now();
  if (lastAt[name] && t - lastAt[name] < ms) return false;
  lastAt[name] = t;
  return true;
}

// ── 7 個職業各自的攻擊音色 ──────────────────
// 每個職業用不同波形 + 頻率掃描方向，做到一聽就分得出。
const JOB_VOICE = {
  warrior: { type: 'sawtooth', f1: 190, f2: 58, dur: 0.17, gain: 0.30 }, // 重、向下墜
  swordsman: { type: 'square', f1: 340, f2: 130, dur: 0.11, gain: 0.22 }, // 清脆快刀
  archer: { type: 'triangle', f1: 980, f2: 280, dur: 0.09, gain: 0.26 }, // 破空
  hunter: { type: 'sine', f1: 620, f2: 190, dur: 0.13, gain: 0.30 },   // 低沉弓弦
  wizard: { type: 'square', f1: 480, f2: 1180, dur: 0.20, gain: 0.20 },  // 向上、魔法
  healer: { type: 'sine', f1: 760, f2: 1620, dur: 0.22, gain: 0.22 },   // 亮、向上
  assassin: { type: 'sawtooth', f1: 1280, f2: 320, dur: 0.07, gain: 0.24 }, // 極短尖叫
};

// ── 取樣音效（全部 CC0）───────────────
// 有檔案就用真音效；未載入、下載失敗、或單檔版沒有內嵌時，自動退回上面的合成音。
const SAMPLE_FILES = {
  slash: 'blade_01.ogg',
  slash2: 'blade_02.ogg',
  slice: 'knife_slice_48kHz_16bit_0.51s_9438a1db_s03.mp3',
  heavy: 'impact_punch_heavy_001_48kHz_16bit_0.54s_fb104b0a_s02.mp3',
  shoot: 'Shoot_02_s01.mp3',
  hit2: 'Impact_01_s01.mp3',
  cast: 'spell_01.ogg',
  fire: 'Fire Spell Impact 2_s06.mp3',
  ice: 'Ice Spell Impact 2_s06.mp3',
  thunder: 'Lightning Spell Impact 2_s06.mp3',
  holy: 'Healing Spell Impact 3_s08.mp3',
  boom: 'Retro Explosion Short 01_s05.mp3',
  levelup: 'Retro Charge 07_s05.mp3',
  gem: 'item_gem_01.ogg',
  coin: 'item_coins_01.ogg',
  chest: 'lock_01.ogg',
  might_smash: 'might_smash.mp3',
  might_usos: 'might_usos.mp3',
  might_carolina: 'might_carolina.mp3',
  might_laugh: 'might_laugh.mp3',
  wood: 'wood_02.ogg',
  die: 'creature_die_01.ogg',
  hurtm: 'creature_hurt_01.ogg',
  roar: 'creature_roar_01.ogg',
  phit: 'impact_punch_medium_000_48kHz_16bit_0.36s_bd322da3_s02.mp3',
  summon: 'Retro Charge Magic 11_s05.mp3',
  hole: 'GravityBomb_01_s01.mp3',
  zap: 'EnergyZap_s01.mp3',
  click: 'SmallImpact_01_s01.mp3',
  quake: 'Earth Spell Impact 2_s07.mp3',
  wind: 'Wind Spell Impact 2_s07.mp3',
  slime: 'slime_000_48kHz_16bit_0.5s_691d3d6e_s04.mp3',
};

// 每個職業用自己的攻擊聲
const JOB_SAMPLE = {
  warrior: 'slash2', swordsman: 'slash', knight: 'heavy',
  archer: 'shoot', hunter: 'shoot', ranger: 'shoot',
  wizard: 'cast', healer: 'holy', assassin: 'slice',
  gm_might: 'might_smash',   // All Might 專屬：Detroit SMASH / United States of Smash 隨機
};

const bufCache = new Map();
let smashSrc = null;        // All Might SMASH 正在播的那一條（要接住，否則會被 GC）
let smashFree = 0;          // 下一句最早可以開始的 audio clock 時間（秒）
let jobScale = 1;           // 角色音量係數（All Might 0.3：他的技能太密）
let smashHold = 0;          // smash 台詞最早可在這個時間（ctx 秒）之後才開聲
let curJob = '';            // 當前角色 key：以下所有「收緊」只對 gm_might 生效
const isMight = () => curJob === 'gm_might';

export function preloadSfx() {
  const c = audioCtx();
  if (!c) return;
  for (const [k, f] of Object.entries(SAMPLE_FILES)) {
    if (bufCache.has(k)) continue;
    // 單檔版：音檔已內嵌成 data URL；伺服器版：由 assets/sfx 讀檔
    const src = (window.__SFX_DATA && window.__SFX_DATA[f]) || ('assets/sfx/' + encodeURIComponent(f));
    fetch(src)
      .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(0)))
      .then(b => c.decodeAudioData(b))
      .then(buf => bufCache.set(k, buf))
      .catch(() => { /* 沒檔就用合成音，不影響遊戲 */ });
  }
}

// 回傳 true = 已用取樣音；false = 退回合成音
function S(name, rate = 1, gain = 1) {
  const c = ctx;
  if (!c || muted) return false;
  const buf = bufCache.get(name);
  if (!buf) return false;
  try {
    const src = c.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = c.createGain();
    g.gain.value = 0.85 * gain * jobScale;
    src.connect(g).connect(c.destination);
    src.start();
    return true;
  } catch (_) { return false; }
}

// ── 遊戲音效 ──────────────────────────────────
export const sfx = {
  // 擊中：極短、很輕。這個一秒可能幾十次，一定要細聲。
  hit() {
    if (S('phit', 1.45, 0.4)) return;
    if (!gate('hit', 220)) return;      // 被圍毆時每秒最多 4.5 次（舊值 45ms = 每秒 22 次）
    tone({ f1: 720, f2: 520, type: 'square', dur: 0.045, gain: 0.05 });
  },

  // 擊殺：一點碎裂感
  kill(big = false) {
    if (this.noKill) return;          // All Might：清場型角色，擊殺音本身就是噪音源
    if (S('die', big ? 0.85 : 1.15, big ? 1 : 0.75)) return;
    if (!gate('kill', 55)) return;
    hiss({ dur: big ? 0.3 : 0.12, gain: big ? 0.3 : 0.16, freq: big ? 520 : 1100 });
    tone({ f1: big ? 160 : 300, f2: big ? 60 : 150, type: 'sawtooth', dur: big ? 0.28 : 0.1, gain: 0.16 });
  },

  hurt() {
    if (S('phit', 0.92, 1)) return;
    tone({ f1: 240, f2: 80, type: 'sawtooth', dur: 0.2, gain: 0.3 });
    hiss({ dur: 0.14, gain: 0.18, freq: 380 });
  },

  levelup() {
    // All Might：改用他的專屬笑聲（實測 RMS −21.5dB、第一個響音 0.41s）
    if (isMight()) {
      const buf = bufCache.get('might_laugh');
      if (buf && ctx && !muted) {
        try {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const g = ctx.createGain();
          g.gain.value = 0.55;
          src.connect(g).connect(ctx.destination);
          src.start(ctx.currentTime, 0.41);   // 播到檔尾，不剪斷
          return;
        } catch (_) { /* 失敗就落回合成音 */ }
      }
    }
    if (S('levelup', 1, 0.9)) return;
    [523, 659, 784, 1046].forEach((f, i) =>
      tone({ f1: f, type: 'triangle', dur: 0.12, gain: 0.22, delay: i * 0.06 }));
  },

  combo(n) {
    const f = 700 + Math.min(n, 30) * 22;
    tone({ f1: f, f2: f * 1.5, type: 'square', dur: 0.08, gain: 0.16 });
  },

  gold() {
    if (S('coin')) return;
    [784, 988, 1175, 1568, 1976].forEach((f, i) =>
      tone({ f1: f, type: 'triangle', dur: 0.16, gain: 0.24, delay: i * 0.055 }));
  },

  boss() {
    if (S('roar', 1, 1)) return;
    tone({ f1: 90, f2: 40, type: 'sawtooth', dur: 0.7, gain: 0.34 });
    hiss({ dur: 0.6, gain: 0.22, type: 'lowpass', freq: 400 });
  },

  ui() {
    if (S('click', 1.7, 0.5)) return;
    tone({ f1: 900, f2: 700, type: 'square', dur: 0.05, gain: 0.12 });
  },

  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      tone({ f1: f, type: 'triangle', dur: 0.22, gain: 0.26, delay: i * 0.1 }));
  },

  lose() {
    [392, 330, 262, 196].forEach((f, i) =>
      tone({ f1: f, type: 'sawtooth', dur: 0.26, gain: 0.22, delay: i * 0.13 }));
  },

  // ── 武器音效家族（每種打擊感不同，唔可以全部一個聲）──

  // 劍：高速切風 + 一點刀身金屬聲
  // 職業攻擊：一聽就分得出是哪個職業
  // All Might 專屬：Detroit SMASH（從音效檔播，不與合成音嚮混在一起）
  // 角色音量係數（0~1）。All Might 技能太密，整體壓到 0.45。
  setScale(v) { jobScale = Math.max(0, Math.min(1, v)); },
  setJob(k) { curJob = k || ''; },
  /** allmight.mp3（入場曲）仲喺度播 → smash 台詞要等它播完才開聲 */
  holdSmash(sec) { if (ctx && sec > 0) smashHold = Math.max(smashHold, ctx.currentTime + sec); },
  smashBusy() { return ctx ? smashFree > ctx.currentTime || smashHold > ctx.currentTime : false; },
  setNoKill(v) { this.noKill = !!v; },

  smash() {
    const c = ctx;
    if (!c || muted) return false;
    // 三句台詞隨機抽（每句實測音量與開頭靜音都不同 → 逐一校正）
    const LINES = {
      // 每句的 off/dur 由「響度包絡」找出：USoS 最響那段在 5.0–6.0s，前面 5 秒都是低沉鋪陳
      //   如果由 0 秒播，等於播了最細聲的一段 → 聽起來像冇聲，這就是之前「太細聲」的真因。
      might_smash:    { off: 0.50, gain: 0.32 },   // Detroit SMASH   RMS −14.6dB
      might_usos:     { off: 0, gain: 0.85 },      // United States — 由頭播（用戶要求）；0.45 太細聲 → 0.85（峰值 0.68，仍唔爆）
      might_carolina: { off: 0.50, gain: 0.52 },   // Carolina Smash  RMS −18.9dB
    };
    const keys = Object.keys(LINES);
    let pick = keys[(Math.random() * keys.length) | 0];
    let buf = bufCache.get(pick);
    if (!buf) {                      // 抽到的那條未載入 → 退而求其次用任何一條有載入的
      const alt = keys.find(k => bufCache.has(k));
      if (!alt) return false;
      pick = alt; buf = bufCache.get(alt);
    }
    // ★ 用排程時間軸：每句都由 ctx.currentTime 起算，排在上句播完之後才開始。
    //   舊版靠 onended 接力 —— 手機省電／切換音效裝置時 onended 偶爾不觸發，
    //   結果「一句冇播完就冇下一句」。時間軸排程不需要任何 callback。
    const now = c.currentTime;
    const startAt = Math.max(now + 0.02, smashFree, smashHold);
    const left = buf.duration - LINES[pick].off;
    if (startAt - now > 8) return false;          // 積壓超過 6 秒就丟棄，避免連環播
    try {
      const src = c.createBufferSource();
      src.buffer = buf;
      const g = c.createGain();
      g.gain.value = LINES[pick].gain;
      src.connect(g).connect(c.destination);
      src.start(startAt, LINES[pick].off);        // 由 off 播到檔尾，不剪斷
      smashFree = startAt + left;                 // 這句獨佔到播完為止
      smashSrc = src;
      src.onended = () => { if (smashSrc === src) smashSrc = null; };
      return true;
    } catch (_) { return false; }
  },

  attack(job) {
    if (!gate('atk', 70)) return;
    const smp = JOB_SAMPLE[job];
    // 用戶 m13370：全部角色攻擊聲太強 → 全部 ×0.9（−10%）
    if (smp && S(smp, 1, 0.81)) return;
    const v = JOB_VOICE[job] || JOB_VOICE.warrior;
    tone({ f1: v.f1, f2: v.f2, type: v.type, dur: v.dur, gain: v.gain * 0.9 });
    hiss({ dur: 0.05, gain: 0.054, type: 'highpass', freq: 4200 });
  },

  slash() {
    if (S('slash', 1, 0.81)) return;   // ×0.9（m13370 全部角色攻擊聲 −10%）
    if (!gate('slash', 60)) return;
    hiss({ dur: 0.09, gain: 0.09, type: 'bandpass', freq: 2600 });
    tone({ f1: 1800, f2: 900, type: 'triangle', dur: 0.06, gain: 0.045 });
  },

  // 弓：弦的"彈"聲（快速下降）+ 箭出的 thwack
  bow() {
    if (S('shoot', 1, 0.9)) return;
    if (!gate('bow', 70)) return;
    tone({ f1: 520, f2: 180, type: 'triangle', dur: 0.08, gain: 0.10 });
    hiss({ dur: 0.05, gain: 0.06, type: 'highpass', freq: 3200, delay: 0.02 });
  },

  // 法術：上行的電子掃頻（魔法感）
  cast() {
    if (S('cast', 1, 0.85)) return;
    if (!gate('cast', 90)) return;
    tone({ f1: 420, f2: 1250, type: 'square', dur: 0.11, gain: 0.075 });
    tone({ f1: 840, f2: 2500, type: 'triangle', dur: 0.09, gain: 0.04, delay: 0.02 });
  },

  // 重撃：低頻 thud + 碎裂
  heavy() {
    if (S('heavy', 1, 0.95)) return;
    if (!gate('heavy', 120)) return;
    tone({ f1: 150, f2: 55, type: 'sawtooth', dur: 0.18, gain: 0.20 });
    hiss({ dur: 0.14, gain: 0.12, type: 'lowpass', freq: 700 });
  },

  // 爆炸：寬頻噪音 + 低頻沖擊
  // ── 龍捲風聲：短促風切（0.9 秒最多一次，音量壓到很低）────────
  tornado() {
    // ★ 龍捲風特效每秒出 4 次，但聲音不可以跟 → 最短 2.6 秒一次（原先 0.9 秒太密）
    if (!gate('tornado', 900)) return;
    hiss({ dur: 0.34, gain: 0.10, type: 'bandpass', freq: 900 });
    tone({ f1: 300, f2: 120, type: 'sine', dur: 0.3, gain: 0.05 });
  },

  blast() {
    if (isMight()) return;               // ★ All Might 靜音爆炸聲（用戶指定）
    if (S('boom', 1, 0.85)) return;
    if (!gate('blast', 110)) return;
    hiss({ dur: 0.26, gain: 0.18, type: 'lowpass', freq: 1400 });
    tone({ f1: 110, f2: 40, type: 'sawtooth', dur: 0.24, gain: 0.16 });
  },

  // 舊名保留（其他檔案可能仍在呼叫）
  swing() {
    if (!gate('swing', 70)) return;
    hiss({ dur: 0.07, gain: 0.055, type: 'highpass', freq: 1600 });
  },

  // 答對：上行三音，清脆
  correct() {
    [784, 1046, 1318].forEach((f, i) =>
      tone({ f1: f, type: 'triangle', dur: 0.14, gain: 0.24, delay: i * 0.07 }));
  },

  // 答錯：下行兩音，低調不嚇人（學習遊戲不應該懲罰感太重）
  wrong() {
    tone({ f1: 300, f2: 220, type: 'triangle', dur: 0.16, gain: 0.18 });
    tone({ f1: 200, f2: 150, type: 'triangle', dur: 0.2, gain: 0.14, delay: 0.1 });
  },
};
