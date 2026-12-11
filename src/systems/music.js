// ══════════════════════════════════════════════════════════════
//  程序生成配樂 v2（零版權風險 —— 冇任何錄音、冇任何取樣）
//
//  v1 的問題（用戶：蠢、慢、冇力）：
//   - 冇底鼓 / 軍鼓，只有 hi-hat → 冇律動
//   - 冇旋律，只有一個 5 音琶音無限循環 → 呆板
//   - 96 BPM 對 survivor 類太慢
//   - 冇和弦進行，永遠同一個根音 → 單調
//
//  v2 改法：
//   - 完整鼓組：底鼓（四拍）+ 軍鼓（2、4 拍）+ 16 分 hi-hat 帶重音
//   - 4 小節和弦進行 Am–F–C–G，有真正的前進感
//   - 獨立旋律線，每小節不同
//   - 132–156 BPM
// ══════════════════════════════════════════════════════════════
import { audioCtx, isMuted } from './sfx.js';

const MOODS = {
  field: { bpm: 132, mel: 0.055, bass: 0.115, kick: 0.30, snare: 0.10, hat: 0.022, swing: 0 },
  tense: { bpm: 150, mel: 0.060, bass: 0.125, kick: 0.34, snare: 0.12, hat: 0.026, swing: 0 },
  boss: { bpm: 156, mel: 0.062, bass: 0.130, kick: 0.36, snare: 0.13, hat: 0.028, swing: 0 },
  // 困住：慢、低、心跳。無鼓組過門，只有悶悶的心跳踢。
  trapped: { bpm: 74, mel: 0.050, bass: 0.150, kick: 0.42, snare: 0.0, hat: 0.010, swing: 0 },
};

// ── 9 張地圖各一首 BGM ──
// 只改參數：調式、根音、波形、和弦進行、種子。旋律由 seed 確定性生成。
const MAP_BGM = {
  forest: { bpm: 128, root: 0, wave: 'square', chords: [0, 5, 3, 7], scale: [0, 2, 3, 5, 7, 8, 10], seed: 7 },
  castle: { bpm: 116, root: 0, wave: 'triangle', chords: [0, 8, 5, 7], scale: [0, 2, 3, 5, 7, 8, 11], seed: 13 },
  lava: { bpm: 146, root: -3, wave: 'sawtooth', chords: [0, 1, 5, 3], scale: [0, 1, 3, 5, 6, 8, 10], seed: 21 },
  ice: { bpm: 106, root: 3, wave: 'sine', chords: [0, 5, 9, 7], scale: [0, 2, 4, 5, 7, 9, 11], seed: 33 },
  desert: { bpm: 136, root: 2, wave: 'square', chords: [0, 3, 7, 5], scale: [0, 1, 4, 5, 7, 8, 10], seed: 41 },
  abyss: { bpm: 92, root: -5, wave: 'sawtooth', chords: [0, 1, 6, 8], scale: [0, 1, 3, 6, 8, 10, 11], seed: 55 },
  lower: { bpm: 122, root: 5, wave: 'triangle', chords: [0, 5, 8, 3], scale: [0, 2, 3, 5, 7, 8, 10], seed: 63 },
  upper: { bpm: 134, root: -2, wave: 'square', chords: [0, 7, 5, 9], scale: [0, 2, 4, 6, 7, 9, 11], seed: 71 },
  whole: { bpm: 150, root: 0, wave: 'sawtooth', chords: [0, 10, 5, 7], scale: [0, 2, 3, 6, 7, 9, 10], seed: 83 },
};

// 由 seed 確定性生成 64 步旋律（同一個 seed 每次都一樣）
const _melCache = {};
function melodyFor(cfg) {
  if (!cfg) return MEL;
  if (_melCache[cfg.seed]) return _melCache[cfg.seed];
  let x = cfg.seed * 2654435761 % 4294967296;
  const rnd = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  const out = new Array(64).fill(-1);
  for (let bar = 0; bar < 4; bar++) {
    const base = cfg.chords[bar] + 12;
    for (let s = 0; s < 16; s++) {
      const i = bar * 16 + s;
      const onBeat = s % 4 === 0;
      const pc = s % 8 === 0;
      if (!onBeat && rnd() > 0.42) continue;   // 拍子上必出，拍子中間稀疏
      const deg = (rnd() * cfg.scale.length) | 0;
      let n = (pc ? base : base + cfg.scale[deg]);
      if (rnd() > 0.7) n += 12;
      out[i] = n;
    }
  }
  _melCache[cfg.seed] = out;
  return out;
}

// 和弦根音（相對 A，半音）：Am – F – C – G
const CHORD = [0, 8, 3, 10];

// 旋律：每小節 16 個 16 分音符，值是相對 A4(69) 的半音，-1 = 休止
// A 小調音階：A0 B2 C3 D5 E7 F8 G10
const MEL = [
  12, -1, 15, -1, 19, -1, 17, 15, 12, -1, 10, -1, 12, -1, -1, -1,   // Am
  8, -1, 12, -1, 15, -1, 17, 15, 12, -1, 8, -1, 10, -1, -1, -1,     // F
  15, -1, 19, -1, 22, -1, 19, 17, 15, -1, 12, -1, 15, -1, -1, -1,   // C
  12, -1, 15, -1, 17, -1, 19, 17, 15, -1, 12, -1, 10, -1, -1, -1,   // G
];

// 低音節奏：16 步內打這些位置（推車式 8 分 + 切分）
const BASS_STEPS = [0, 3, 6, 8, 11, 14];
const KICK_STEPS = [0, 6, 8, 14];
const SNARE_STEPS = [4, 12];

const midi = n => 440 * Math.pow(2, (n - 69) / 12);

let ctx = null, master = null, noise = null;
let timer = null, step = 0, nextTime = 0;
let mood = 'field', running = false, ducked = false;
let mapKey = null;

function ensure() {
  if (ctx) return ctx;
  const c = audioCtx();
  if (!c) return null;
  ctx = c;
  master = ctx.createGain();
  master.gain.value = ducked ? 0.16 : 0.42;   // 配樂整體壓低，唔好搶過音效
  master.connect(ctx.destination);
  const n = Math.floor(ctx.sampleRate * 0.25);
  noise = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}

function tone(t, freq, dur, gain, type = 'square', detune = 0) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  if (detune) o.detune.value = detune;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

// 底鼓：正弦由 130Hz 滑到 45Hz —— 一下有重量感的「咚」
function kick(t, gain) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(130, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.09);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + 0.2);
}

function perc(t, gain, type, freq, dur, q = 1) {
  const s = ctx.createBufferSource();
  s.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(master);
  s.start(t); s.stop(t + dur + 0.02);
}

function schedule() {
  if (!running || !ensure()) return;
  const cfg = MAP_BGM[mapKey] || null;
  const m = MOODS[mood] || MOODS.field;
  const bpm = (mood === 'field' && cfg) ? cfg.bpm : m.bpm;
  const wave = (mood === 'field' && cfg) ? cfg.wave : 'square';
  const melArr = (mood === 'field' && cfg) ? melodyFor(cfg) : MEL;
  const chord = (mood === 'field' && cfg) ? cfg.chords : CHORD;
  const rootShift = (mood === 'field' && cfg) ? cfg.root : 0;
  const spb = 60 / bpm / 4;            // 一個 16 分音符
  const horizon = ctx.currentTime + 0.25;

  while (nextTime < horizon) {
    const t = nextTime;
    const i = step % 64;
    const bar = (i / 16) | 0;
    const beat = i % 16;
    const rootAbs = 45 + chord[bar] + rootShift;   // 低音區

    if (BASS_STEPS.includes(beat)) {
      const oct = beat === 0 || beat === 8 ? 0 : 12;
      tone(t, midi(rootAbs + oct), spb * 2.2, m.bass, 'triangle');
    }

    if (KICK_STEPS.includes(beat)) kick(t, m.kick);
    if (SNARE_STEPS.includes(beat) && m.snare > 0) perc(t, m.snare, 'bandpass', 1900, 0.11, 0.9);
    if (i % 2 === 0 && m.hat > 0) perc(t, m.hat * (i % 4 === 0 ? 1.5 : 1), 'highpass', 7200, 0.028);

    const mel = melArr[i];
    if (mel >= 0) {
      const f = midi(69 + mel + rootShift);
      tone(t, f, spb * 1.7, m.mel, wave);                    // 主旋律
      tone(t, f, spb * 1.7, m.mel * 0.45, wave, 9);          // 微失諧，厚度
    }

    if (i === 63 && m.snare > 0) perc(t, m.snare * 1.4, 'bandpass', 1200, 0.2, 0.7);

    nextTime += spb;
    step++;
  }
}

let ext = null;   // 外部音軌（All Might 主題曲）；有它就唔用程序生成

export const music = {
  start(m) {
    if (m) mood = m;
    // ★ 換角色再開局時，上一局的外部音軌（All Might 主題曲）仍在播 —— 一定要先收走
    if (ext) { ext.pause(); ext.currentTime = 0; ext = null; }
    if (running) return;
    if (!ensure()) return;
    running = true;
    if (ctx.state === 'suspended') ctx.resume();
    step = 0;
    nextTime = ctx.currentTime + 0.1;
    timer = setInterval(schedule, 100);
    schedule();
  },

  stop() {
    running = false;
    if (timer) { clearInterval(timer); timer = null; }
    if (ext) { ext.pause(); ext.currentTime = 0; ext = null; }
  },

  // 換成外部音軌（單曲循環）。src = null → 回到程序生成。
  useTrack(src) {
    this.stop();
    if (!src) return;
    ext = new Audio(src);
    ext.loop = true;
    ext.volume = 0.5;
    ext.muted = isMuted();
    // 某些瀏覽器（含單檔版 data URL）會忽略 loop，補一層 ended 保險
    ext.addEventListener('ended', () => { if (ext) { ext.currentTime = 0; ext.play().catch(() => {}); } });
    ext.play().catch(() => {});   // 未解鎖自動播放就靜靜失敗，唔影響遊戲
    // 瀏覽器擋自動播放時，等玩家第一次觸控再播
    const kick = () => { if (ext && ext.paused) ext.play().catch(() => {}); };
    window.addEventListener('pointerdown', kick, { once: false, passive: true });
    window.addEventListener('keydown', kick, { once: true });
    window.__EXT_AUDIO = ext;     // 驗證用
  },

  setMood(m) { if (MOODS[m] && m !== mood) mood = m; },

  // 換地圖 BGM。傳 null = 用預設旋律。
  setMap(k) { mapKey = MAP_BGM[k] ? k : null; },

  duck(on) {
    ducked = !!on;
    if (!master || !ctx) return;
    master.gain.setTargetAtTime(on ? 0.16 : 0.42, ctx.currentTime, 0.12);
  },

  sync() {
    if (ext) { if (isMuted()) ext.pause(); else ext.play().catch(() => {}); }
    if (running && isMuted()) this.stop();
  },
};
