// 自動玩家：直接驅動每個答題場景，記錄「顯示的題目 / 按了哪個選項 / 系統判對定判錯」。
// 目的：獨立驗證 q.k 與實際批改是否一致，唔靠人手玩。
(() => {
  const g = window.game;
  const S = k => g.scene.getScene(k);
  const act = () => g.scene.getScenes(true).map(s => s.scene.key);
  const L = window.__auto = { log: [], tail: [], n: 0, deaths: [], on: true, phase: 1 };

  g.scene.start('Game', { job: 'swordsman', map: 'forest', seed: 424242 });

  const t = setInterval(() => {
    if (!L.on) return;
    const a = act();
    const game = S('Game');

    // 記錄血量最低點 + 死亡事件
    if (game && game.scene.isActive() && typeof game.hp === 'number') {
      L.minHp = Math.min(L.minHp === undefined ? 1e9 : L.minHp, Math.round(game.hp));
      L.tail.push(Math.round(game.hp));
      if (L.tail.length > 40) L.tail.shift();
      if (L.phase === 1) game.hp = Math.max(game.hp, 500);   // 第一階段：不死，專心測批改
    }
    if (window.__death && !L.deaths.length) L.deaths.push(window.__death);

    // ── Quiz ──
    if (a.indexOf('Quiz') >= 0) {
      const s = S('Quiz');
      if (s.q && !s.done) {
        L.n++;
        const wantRight = L.n % 2 === 1;
        const i = wantRight ? s.q.k : (s.q.k + 1) % s.q.a.length;
        const rq = s.game_.runQuiz;
        const b = { ok: rq.ok, tried: rq.tried };
        s.answer(i);
        L.log.push({
          sc: 'Quiz', id: s.q.id, q: s.q.q, opts: s.q.a.join('|'), k: s.q.k,
          clicked: i, chose: s.q.a[i], kText: s.q.a[s.q.k],
          wantRight, dOk: rq.ok - b.ok, dTried: rq.tried - b.tried,
        });
      }
      return;
    }

    // ── Revive ──
    if (a.indexOf('Revive') >= 0) {
      const s = S('Revive');
      if (!s.locked && !s.done && s.qs && s.qs[s.idx]) {
        L.n++;
        const q = s.qs[s.idx];
        const wantRight = L.n % 2 === 1;
        const i = wantRight ? q.k : (q.k + 1) % q.a.length;
        L.log.push({ sc: 'Revive', id: q.id, q: q.q, k: q.k, clicked: i, wantRight, okBefore: s.ok });
        s.answer(i);
      }
      return;
    }

    // ── StoneRoom ──
    if (a.indexOf('StoneRoom') >= 0) {
      const s = S('StoneRoom');
      if (s.q && !s.done && !s.locked) {
        L.n++;
        const wantRight = L.n % 2 === 1;
        const i = wantRight ? s.q.k : (s.q.k + 1) % s.q.a.length;
        const rb = s.right;
        L.log.push({ sc: 'Stone', id: s.q.id, q: s.q.q, k: s.q.k, clicked: i, wantRight, rightBefore: rb });
        s.answer(i);
        L.log[L.log.length - 1].rightAfter = s.right;
      }
      return;
    }

    // ── LevelUp（揀卡 → 算式閘）──
    if (a.indexOf('LevelUp') >= 0) {
      const s = S('LevelUp');
      const conv = (s.children && s.children.list || []).filter(o => o.type === 'Container');
      // 有「? = ?」算式嗰個容器就係閘
      const gate = conv.find(c => (c.list || []).some(x => typeof x.text === 'string' && /=\s*\?$/.test(x.text)));
      if (gate) {
        const txts = (gate.list || []).filter(x => typeof x.text === 'string');
        const exprT = txts.find(x => /=\s*\?$/.test(x.text));
        const expr = exprT.text.replace(/=\s*\?$/, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
        let v = NaN;
        try { v = Function('"use strict";return (' + expr + ')')(); } catch (e) {}
        const optT = txts.filter(x => /^-?[\d.]+$/.test(x.text.trim()));
        const target = optT.find(x => Math.abs(Number(x.text) - v) < 1e-6);
        const rects = (gate.list || []).filter(x => x.type === 'Rectangle');
        const idx = optT.indexOf(target);
        L.log.push({ sc: 'LU', expr: exprT.text, expect: v, opts: optT.map(o => o.text).join('|'), pick: target ? target.text : 'NONE' });
        if (target && rects[idx]) rects[idx].emit('pointerdown');
        else if (rects[0]) rects[0].emit('pointerdown');
      } else {
        // 揀第一張卡
        const card = conv.find(c => (c.list || []).some(x => x.type === 'Rectangle'));
        const hit = card && (card.list || []).find(x => x.type === 'Rectangle' && x.input);
        if (hit) { L.log.push({ sc: 'LU-card', n: conv.length }); hit.emit('pointerdown'); }
      }
      return;
    }

    // 冇彈窗 → 主動開一題（唔等計時器）
    if (game && game.scene.isActive() && !game.paused && !game.dying && (L.n === 0 || L.log.length < 40)) {
      game.openQuiz();
    }
  }, 400);

  window.__autoStop = () => { L.on = false; clearInterval(t); };
  return 'installed';
})();
