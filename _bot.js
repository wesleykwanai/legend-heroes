// 臨時 bot harness（測試用，唔入 git）
(() => {
  const G = window.game;
  const H = window.__H = { deaths: [], inRev: false, err: null, hist: [], cool: 0 };
  const A = k => G.scene.isActive(k);

  function move(sc) {
    if (!sc || !sc.player || !sc.stick) return;
    const p = sc.player, st = sc.stick;
    const R = (sc.base && sc.base.range) || 84;
    const list = sc.enemies ? sc.enemies.getChildren() : [];
    let nd = 1e9, near = null, close = 0, cx = 0, cy = 0, cn = 0;
    for (const e of list) {
      if (!e.active) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < nd) { nd = d; near = e; }
      if (d < R * 1.2) { close++; cx += e.x; cy += e.y; cn++; }
    }
    const hr = (sc.maxHp ? sc.hp / sc.maxHp : 1);
    const melee = R <= 120;
    let vx = 0, vy = 0;
    if (hr < 0.4 && cn) {
      // 血少 → 逃離人群
      const ax = p.x - cx / cn, ay = p.y - cy / cn, m = Math.hypot(ax, ay) || 1;
      vx = ax / m; vy = ay / m;
    } else if (near && nd < 900) {
      const m = nd || 1, ux = (near.x - p.x) / m, uy = (near.y - p.y) / m;
      // 近戰：貼到 0.55R 再繞圈；遠攻：站 0.7R 繞圈
      const want = R * (melee ? 0.55 : 0.7);
      if (nd > want * 1.15) { vx = ux; vy = uy; }
      else if (nd < want * 0.6) { vx = -ux; vy = -uy; }
      else { vx = -uy; vy = ux; }
    } else if (sc.gems && sc.gems.getLength && sc.gems.getLength() > 0) {
      let gd = 1e9, gem = null;
      for (const gm of sc.gems.getChildren()) {
        if (!gm.active) continue;
        const d = Math.hypot(gm.x - p.x, gm.y - p.y);
        if (d < gd) { gd = d; gem = gm; }
      }
      if (gem) { const m = gd || 1; vx = (gem.x - p.x) / m; vy = (gem.y - p.y) / m; }
    }
    if (vx || vy) { const m = Math.hypot(vx, vy) || 1; st.active = true; st.vec.x = vx / m; st.vec.y = vy / m; }
  }

  window.__tick = function () {
    try {
      if (H.cool > 0) { H.cool--; return; }
      if (A('LevelUp')) {
        const lu = G.scene.getScene('LevelUp');
        if (lu && lu.choices && lu.choices.length) {
          // 揀最好：rare 優先，其次最高 lv
          let best = lu.choices[0];
          for (const c of lu.choices) {
            const s1 = (c.rare ? 100 : 0) + (c.lv || 1), s0 = (best.rare ? 100 : 0) + (best.lv || 1);
            if (s1 > s0) best = c;
          }
          H.cool = 15; lu.pick(best);
        }
        return;
      }
      if (A('Quiz')) { const z = G.scene.getScene('Quiz'); if (z && z.q) { H.cool = 15; z.answer(z.q.k); } return; }
      if (A('Revive')) {
        const rv = G.scene.getScene('Revive'); const sc = G.scene.getScene('Game');
        if (rv) {
          if (!H.inRev) { H.inRev = true; H.deaths.push(Math.round((sc && sc.elapsed) || 0)); }
          if (rv.qs && rv.qs[rv.idx]) { H.cool = 15; rv.answer(rv.qs[rv.idx].k); }
        }
        return;
      }
      if (A('StoneRoom')) {
        const sr = G.scene.getScene('StoneRoom');
        if (sr) {
          if (sr.done) { if (sr.leave) { H.cool = 15; sr.leave(); } }
          else if (sr.q && !sr.locked) { H.cool = 15; sr.answer(sr.q.k); }
          else if (!sr.opened) {
            if (sr.hero) sr.hero.x = 385;
            sr.near = true;
            if (sr.tryOpen) { H.cool = 15; sr.tryOpen(); }
          }
        }
        return;
      }
      if (H.inRev && A('Game')) H.inRev = false;
      if (A('SubMap')) { move(G.scene.getScene('SubMap')); return; }
      if (!A('Game')) return;
      move(G.scene.getScene('Game'));
    } catch (e) { H.err = String(e && e.message); }
  };

  window.__start = function (job, seed) {
    H.deaths = []; H.inRev = false; H.err = null; H.cool = 0; H.hist = [];
    window.__n = window.__n || 0;
    G.scene.start('Game', { job, map: 'mat', seed });
    return 'started ' + job;
  };

  window.__run = function (maxSteps) {
    let i = 0;
    for (; i < maxSteps; i++) {
      G.step(window.__t0 + (window.__n++) * 16.7, 16.7);
      window.__tick();
      if (G.scene.isActive('Result')) break;
    }
    const done = G.scene.isActive('Result');
    const g = G.scene.getScene('Game');
    if (g && g.elapsed) H.hist.push({ t: Math.round(g.elapsed), hp: Math.round(g.hp), lv: g.level, k: g.kills });
    let txt = [];
    if (done) {
      const r = G.scene.getScene('Result');
      const walk = o => { if (o.text) txt.push(String(o.text).slice(0, 24)); if (o.list) o.list.forEach(walk); };
      r.children.list.forEach(walk);
    }
    return { steps: i, done, hist: H.hist.slice(-3), deaths: H.deaths, err: H.err, txt: txt.slice(0, 8) };
  };
})();
