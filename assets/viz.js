/* ============================================================================
   MessyNet — visualizations (vanilla canvas + SVG, no dependencies)
     MN.viz.timeline(el, timeline)      layered volume + sentiment over time
     MN.viz.platformBars(el, split)     share-of-voice by platform
     MN.viz.bloom(el, graph, opts)      the network "bloom" — one message → everywhere
   ========================================================================== */
(function () {
  const CSS = getComputedStyle(document.documentElement);
  const c = (n) => CSS.getPropertyValue(n).trim();
  const COL = {
    neg: c('--mn-neg') || '#0E4D46',
    neu: c('--mn-neu') || '#8FA8A3',
    pos: c('--mn-pos') || '#00C4B0',
    volt: c('--mn-volt') || '#BBFF2B',
    teal: c('--mn-teal') || '#00C4B0',
    mist: c('--mn-mist') || '#8FA8A3',
    wire: c('--mn-wire') || '#1C3833',
    deep: c('--mn-deep') || '#0E4D46',
    ink: c('--mn-ice') || '#DEE9E7',
    night: c('--mn-night') || '#0B0E18',
  };
  const SENT = { neg: COL.neg, neu: COL.neu, pos: COL.pos };
  const SVGNS = 'http://www.w3.org/2000/svg';
  const el = (t, a) => { const e = document.createElementNS(SVGNS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };

  /* ---- layered volume timeline (SVG) ---------------------------------- */
  function timeline(host, tl) {
    host.innerHTML = '';
    const W = Math.max(280, host.clientWidth), H = 190;
    const padB = 22, padT = 14, padX = 2;
    const days = tl.days;
    const totals = days.map(d => d.pos + d.neu + d.neg);
    const max = Math.max.apply(null, totals) * 1.06;
    const iw = W - padX * 2, ih = H - padB - padT;
    const x = (i) => padX + (i / (days.length - 1)) * iw;
    const y = (v) => padT + ih - (v / max) * ih;

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', height: H, role: 'img' });

    // brand-true tonal stack: one material (teal), two densities.
    // concern = the negative slice (denser); the rest = neutral+positive (light).
    const bands = [
      { key: 'concern', color: COL.pos, op: .9,  base: (d) => 0,       top: (d) => d.neg },
      { key: 'rest',    color: COL.pos, op: .34, base: (d) => d.neg,   top: (d) => d.neg + d.neu + d.pos },
    ];
    const clip = el('clipPath', { id: 'tl-clip' });
    const clipRect = el('rect', { x: 0, y: 0, width: 0, height: H });
    clip.appendChild(clipRect); svg.appendChild(clip);
    const g = el('g', { 'clip-path': 'url(#tl-clip)' });

    bands.forEach(b => {
      let up = '', dn = '';
      days.forEach((d, i) => { up += `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(b.top(d)).toFixed(1)} `; });
      for (let i = days.length - 1; i >= 0; i--) dn += `L${x(i).toFixed(1)},${y(b.base(days[i])).toFixed(1)} `;
      g.appendChild(el('path', { d: up + dn + 'Z', fill: b.color, 'fill-opacity': b.op }));
    });
    svg.appendChild(g);

    // event markers
    days.forEach((d, i) => {
      if (!d.mark) return;
      svg.appendChild(el('line', { x1: x(i), y1: padT, x2: x(i), y2: padT + ih, stroke: COL.volt, 'stroke-width': 1, 'stroke-dasharray': '2 3', 'stroke-opacity': .8 }));
      svg.appendChild(el('circle', { cx: x(i), cy: padT + 3, r: 3, fill: COL.volt }));
    });
    // baseline
    svg.appendChild(el('line', { x1: padX, y1: padT + ih, x2: W - padX, y2: padT + ih, stroke: COL.wire, 'stroke-width': 1 }));

    // x labels (first, peak, last)
    const peakI = totals.indexOf(Math.max.apply(null, totals));
    [[0, days[0].d], [peakI, days[peakI].d], [days.length - 1, days[days.length - 1].d]].forEach(([i, lbl]) => {
      const t = el('text', { x: Math.min(W - 18, Math.max(14, x(i))), y: H - 6, 'text-anchor': i === 0 ? 'start' : i === days.length - 1 ? 'end' : 'middle', fill: COL.mist, 'font-size': 9, 'font-family': "'JetBrains Mono',monospace" });
      t.textContent = lbl; svg.appendChild(t);
    });

    host.appendChild(svg);
    // animate the reveal
    let w = 0; const dur = 900, t0 = performance.now();
    (function frame(now) {
      const p = Math.min(1, (now - t0) / dur); clipRect.setAttribute('width', (W * (0.02 + 0.98 * p)).toFixed(1));
      if (p < 1) requestAnimationFrame(frame);
    })(t0);
  }

  /* ---- platform share-of-voice bars ----------------------------------- */
  function platformBars(host, split, platforms) {
    host.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:9px';
    split.forEach((s, idx) => {
      const p = platforms[s.key] || { label: s.key, color: COL.teal };
      const row = document.createElement('div');
      row.style.cssText = 'display:grid;grid-template-columns:96px 1fr 34px;align-items:center;gap:10px';
      row.innerHTML =
        `<span style="font-family:var(--mn-font-mono);font-size:10px;letter-spacing:.05em;color:var(--mn-mist);text-align:right">${p.label}</span>` +
        `<span style="height:9px;border-radius:5px;background:var(--mn-wire);overflow:hidden;display:block"><b class="pb" style="display:block;height:100%;width:0;background:${p.color};transition:width .8s cubic-bezier(.2,.7,.2,1);transition-delay:${idx * 70}ms;border-radius:5px"></b></span>` +
        `<span style="font-family:var(--mn-font-mono);font-size:11px;color:var(--mn-ice)">${s.pct}%</span>`;
      wrap.appendChild(row);
      requestAnimationFrame(() => requestAnimationFrame(() => { row.querySelector('.pb').style.width = s.pct + '%'; }));
    });
    host.appendChild(wrap);
  }

  /* ---- the bloom (network graph on canvas) ---------------------------- */
  function bloom(host, graph, opts) {
    opts = opts || {};
    const platforms = opts.platforms || {};
    const colorBy = opts.colorBy || 'platform';   // 'platform' | 'sentiment'
    host.innerHTML = '';
    const canvas = document.createElement('canvas');
    host.appendChild(canvas);
    const tip = document.createElement('div');
    tip.className = 'viz-node-tip'; host.appendChild(tip);

    const nodeColor = (n) => colorBy === 'sentiment' ? SENT[n.sent] : ((platforms[n.plat] || {}).color || COL.teal);

    // ---- seeded layout via light force simulation ----
    let seed = 20260805;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) & 0x7fffffff; return seed / 0x7fffffff; };
    const N = graph.nodes.map((n, i) => ({ ...n, i, x: Math.cos(i) * 40 + (rnd() - .5) * 30, y: Math.sin(i * 1.3) * 40 + (rnd() - .5) * 30, vx: 0, vy: 0 }));
    const byId = {}; N.forEach(n => byId[n.id] = n);
    const E = graph.edges.map(([a, b]) => [byId[a], byId[b]]).filter(e => e[0] && e[1]);
    const origin = byId[graph.nodes[0].id];

    for (let it = 0; it < 320; it++) {
      for (let a = 0; a < N.length; a++) for (let b = a + 1; b < N.length; b++) {
        let dx = N[a].x - N[b].x, dy = N[a].y - N[b].y; let d2 = dx * dx + dy * dy + .01; let d = Math.sqrt(d2);
        const f = 900 / d2; N[a].vx += (dx / d) * f; N[a].vy += (dy / d) * f; N[b].vx -= (dx / d) * f; N[b].vy -= (dy / d) * f;
      }
      E.forEach(([a, b]) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - 62) * .04; a.vx += (dx / d) * k; a.vy += (dy / d) * k; b.vx -= (dx / d) * k; b.vy -= (dy / d) * k; });
      N.forEach(n => { n.vx += -n.x * .006; n.vy += -n.y * .006; n.x += n.vx *= .82; n.y += n.vy *= .82; });
    }
    origin.x = 0; origin.y = 0;
    // normalize to [0,1]
    const xs = N.map(n => n.x), ys = N.map(n => n.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    N.forEach(n => { n.nx = (n.x - minX) / (maxX - minX || 1); n.ny = (n.y - minY) / (maxY - minY || 1); });

    // ---- render state ----
    let W, H, dpr, px, py, R;
    function resize() {
      W = host.clientWidth; H = Math.round(Math.min(420, Math.max(320, W * 0.92)));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.height = H + 'px';
      const pad = 42; R = Math.min(W, H) / 2;
      px = (nx) => pad + nx * (W - pad * 2);
      py = (ny) => pad + ny * (H - pad * 2);
    }
    resize();
    const ctx = canvas.getContext('2d');

    const maxT = Math.max.apply(null, N.map(n => n.t)) || 1;
    let started = 0, playing = true;
    const GROW = 4200;

    function appearAmt(n, elapsed) {
      const at = (n.t / maxT) * (GROW - 700);
      return Math.max(0, Math.min(1, (elapsed - at) / 620));
    }

    function draw(now) {
      const elapsed = now - started;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // edges
      E.forEach(([a, b]) => {
        const aa = appearAmt(a, elapsed), bb = appearAmt(b, elapsed);
        const amt = Math.min(aa, bb); if (amt <= 0.01) return;
        const ax = px(a.nx), ay = py(a.ny), bx = px(b.nx), by = py(b.ny);
        const mx = (ax + bx) / 2 + (ay - by) * .12, my = (ay + by) / 2 + (bx - ax) * .12;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by);
        ctx.strokeStyle = COL.wire; ctx.globalAlpha = .55 * amt; ctx.lineWidth = 1; ctx.stroke();
        ctx.globalAlpha = 1;
      });

      // nodes
      const idle = elapsed / 1000;
      N.forEach(n => {
        const amt = appearAmt(n, elapsed); if (amt <= 0.001) return;
        const driftx = Math.sin(idle * .6 + n.i) * 1.4, drifty = Math.cos(idle * .5 + n.i * 1.7) * 1.4;
        const cx = px(n.nx) + driftx, cy = py(n.ny) + drifty;
        n._cx = cx; n._cy = cy;
        const base = 5 + n.r * 12, rad = base * (0.4 + 0.6 * amt);
        const col = (n === origin) ? COL.volt : nodeColor(n);   // origin = the one volt signal
        // flat filled core only — no halo, no glow, no ring (design-system)
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.fillStyle = col; ctx.globalAlpha = amt; ctx.fill();
        ctx.globalAlpha = 1;
        if (n === origin) { ctx.beginPath(); ctx.arc(cx, cy, rad * .4, 0, 7); ctx.fillStyle = COL.night; ctx.fill(); }
      });

      if (playing && elapsed < GROW + 400) requestAnimationFrame(draw);
      else if (playing) { playing = false; drawStatic(); }   // settle — no perpetual rAF
    }
    // Final resting frame: nodes/edges at their layout positions, no drift.
    // Stopping here keeps the phone cool and the renderer responsive.
    function drawStatic() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      E.forEach(([a, b]) => {
        const ax = px(a.nx), ay = py(a.ny), bx = px(b.nx), by = py(b.ny);
        const mx = (ax + bx) / 2 + (ay - by) * .12, my = (ay + by) / 2 + (bx - ax) * .12;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by);
        ctx.strokeStyle = COL.wire; ctx.globalAlpha = .55; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1;
      });
      N.forEach(n => {
        const cx = px(n.nx), cy = py(n.ny); n._cx = cx; n._cy = cy;
        const rad = 5 + n.r * 12; const col = (n === origin) ? COL.volt : nodeColor(n);
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.fillStyle = col; ctx.fill();
        if (n === origin) { ctx.beginPath(); ctx.arc(cx, cy, rad * .4, 0, 7); ctx.fillStyle = COL.night; ctx.fill(); }
      });
    }

    function play() { playing = true; started = performance.now(); requestAnimationFrame(draw); }

    // interaction: tap a node
    function pick(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const mx = clientX - rect.left, my = clientY - rect.top;
      let best = null, bd = 26 * 26;
      N.forEach(n => { if (n._cx == null) return; const d = (n._cx - mx) ** 2 + (n._cy - my) ** 2; if (d < bd) { bd = d; best = n; } });
      if (best) {
        tip.innerHTML = `<div class="p">${(platforms[best.plat] || {}).label || best.plat} · +${best.t}h</div><div class="t">${best.label}${best.note ? '<br><span style="color:var(--mn-mist)">' + best.note + '</span>' : ''}</div>`;
        let tx = best._cx + 14, ty = best._cy - 10;
        tip.style.left = Math.min(W - 200, Math.max(6, tx)) + 'px';
        tip.style.top = Math.max(6, ty) + 'px';
        tip.classList.add('show');
      } else tip.classList.remove('show');
    }
    canvas.addEventListener('click', (e) => pick(e.clientX, e.clientY));
    canvas.addEventListener('touchstart', (e) => { if (e.touches[0]) pick(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });

    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (!playing) drawStatic(); }, 160); });

    play();
    return { play };
  }

  /* ---- 3D graph projection (PCA/embedding scatter) on canvas ---------- */
  // Brand-safe cluster palette: teal family + neutral tones only. Volt is
  // reserved for the single loudest point (the one signal), never a category.
  const CLUSTER_PAL = ['#00C4B0', '#7FE3D6', '#3E8C82', '#8FA8A3', '#C3D4D1', '#5F7A76', '#4FBEAF', '#9FCFC8'];
  function langOf3(t) {
    if (/[฀-๿]/.test(t)) return 'Thai';
    if (/[ঀ-৿]/.test(t)) return 'Bengali';
    if (/[぀-ヿ一-鿿]/.test(t)) return 'JP/CN';
    if (/[ăâđêôơưĂÂĐÊÔƠƯàáảãạèéẻẽẹìíóòùỳ]/.test(t)) return 'Vietnamese';
    return 'English';
  }

  function graph3d(host, proj, opts) {
    opts = opts || {};
    host.innerHTML = '';
    const canvas = document.createElement('canvas'); host.appendChild(canvas);
    const tip = document.createElement('div'); tip.className = 'viz-node-tip'; host.appendChild(tip);
    const ctx = canvas.getContext('2d');

    const clusterCol = {};
    (proj.clusters || []).forEach(c => { clusterCol[c.id] = CLUSTER_PAL[((c.ci != null ? c.ci : c.id) % CLUSTER_PAL.length + CLUSTER_PAL.length) % CLUSTER_PAL.length]; });
    const platforms = opts.platforms || {};
    const colorBy = opts.colorBy || 'cluster';
    const baseCol = (p) => colorBy === 'platform' ? ((platforms[p.p] || {}).color || COL.teal) : (clusterCol[p.c] || COL.teal);

    // normalize coords to a centered cube
    const pts = (proj.points || []).map(p => Object.assign({}, p));
    if (!pts.length) return { play() {} };
    const AX = ['x', 'y', 'z'], mn = {}, mx = {};
    AX.forEach(a => { mn[a] = Math.min.apply(null, pts.map(p => p[a])); mx[a] = Math.max.apply(null, pts.map(p => p[a])); });
    const span = Math.max.apply(null, AX.map(a => mx[a] - mn[a])) || 1;
    pts.forEach(p => { p.X = (p.x - (mn.x + mx.x) / 2) / span; p.Y = (p.y - (mn.y + mx.y) / 2) / span; p.Z = (p.z - (mn.z + mx.z) / 2) / span; });
    let loud = 0; pts.forEach((p, i) => { if ((p.e || 0) > (pts[loud].e || 0)) loud = i; });

    // ---- behaviour highlight precompute (for the Tangle "read it" modes) ----
    pts.forEach(p => { p._lang = langOf3(p.t || ''); });
    const cc = {}; pts.forEach(p => { cc[p.c] = (cc[p.c] || 0) + 1; });
    let topC = pts[0].c, topN = 0; Object.keys(cc).forEach(k => { if (cc[k] > topN) { topN = cc[k]; topC = +k; } });
    const jumpPts = new Set();
    (proj.edges || []).forEach(e => { const a = pts[e[0]], b = pts[e[1]]; if (a && b && a.p !== b.p) { jumpPts.add(e[0]); jumpPts.add(e[1]); } });
    const byE = pts.map((p, i) => i).sort((a, b) => (pts[b].e || 0) - (pts[a].e || 0));
    const turnsSet = new Set(byE.slice(0, Math.max(3, Math.round(pts.length * 0.18))));
    let mode = null;
    function active(i) {
      if (!mode) return true; const p = pts[i];
      if (mode === 'loops') return p.c === topC;
      if (mode === 'jumps') return jumpPts.has(i);
      if (mode === 'switches') return p._lang !== 'English';
      if (mode === 'turns') return turnsSet.has(i) || i === loud;
      return true;
    }
    function edgeActive(e) {
      if (mode === 'jumps') { const a = pts[e[0]], b = pts[e[1]]; return a && b && a.p !== b.p; }
      return active(e[0]) && active(e[1]);
    }

    let W, H, dpr, R, cx, cy;
    function resize() {
      W = host.clientWidth; H = Math.round(Math.min(460, Math.max(340, W * 1.0)));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.height = H + 'px';
      R = Math.min(W, H) * 0.52; cx = W / 2; cy = H / 2;
    }
    resize();

    let yaw = 0.6, pitch = -0.35, spin = true, dragging = false, moved = false, lastX = 0, lastY = 0, raf = 0, visible = true;
    const DIST = 2.4;
    function project(p) {
      const cyw = Math.cos(yaw), syw = Math.sin(yaw);
      const x1 = p.X * cyw - p.Z * syw, z1 = p.X * syw + p.Z * cyw;
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const y1 = p.Y * cp - z1 * sp, z2 = p.Y * sp + z1 * cp;
      const sc = DIST / (DIST + z2);
      return { sx: cx + x1 * sc * R, sy: cy + y1 * sc * R, sc: sc, depth: z2 };
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const P2 = pts.map(project);
      ctx.lineWidth = 1;
      (proj.edges || []).forEach(e => {
        const a = P2[e[0]], b = P2[e[1]]; if (!a || !b) return;
        const d = (a.depth + b.depth) / 2, near = 1 - (d + 1) / 2;
        const on = edgeActive(e);
        ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy);
        if (mode === 'jumps' && on) { ctx.strokeStyle = COL.teal; ctx.globalAlpha = 0.35 + 0.45 * near; ctx.lineWidth = 1.4; }
        else { ctx.strokeStyle = COL.wire; ctx.globalAlpha = on ? (0.10 + 0.26 * near) : 0.03; ctx.lineWidth = 1; }
        ctx.stroke();
      });
      ctx.globalAlpha = 1; ctx.lineWidth = 1;
      const order = pts.map((p, i) => i).sort((a, b) => P2[b].depth - P2[a].depth);
      order.forEach(i => {
        const p = pts[i], q = P2[i];
        const near = 1 - (q.depth + 1) / 2, on = active(i);
        const rad = Math.max(on ? 2 : 1.4, (3.2 + 7 * (p.e || 0)) * q.sc) * (on ? 1 : 0.7);
        ctx.globalAlpha = on ? (0.4 + 0.6 * near) : 0.12;
        ctx.beginPath(); ctx.arc(q.sx, q.sy, rad, 0, 7);
        ctx.fillStyle = !on ? COL.mist : ((i === loud) ? COL.volt : baseCol(p));
        ctx.fill();
        p._sx = q.sx; p._sy = q.sy; p._r = rad;
      });
      ctx.globalAlpha = 1;
    }
    function loop() { if (spin && !dragging) yaw += 0.0032; draw(); if (visible) raf = requestAnimationFrame(loop); else raf = 0; }

    // interaction — drag to rotate, tap to inspect
    function onDown(x, y) { dragging = true; moved = false; lastX = x; lastY = y; }
    function onMove(x, y) { if (!dragging) return; const dx = x - lastX, dy = y - lastY; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; yaw += dx * 0.01; pitch += dy * 0.01; pitch = Math.max(-1.3, Math.min(1.3, pitch)); lastX = x; lastY = y; spin = false; }
    function onUp(x, y) { dragging = false; if (!moved) pick(x, y); }
    function pick(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const mx = clientX - rect.left, my = clientY - rect.top;
      let best = null, bd = 24 * 24;
      pts.forEach(p => { if (p._sx == null) return; const d = (p._sx - mx) ** 2 + (p._sy - my) ** 2; if (d < bd) { bd = d; best = p; } });
      if (best) {
        const pl = (platforms[best.p] || {}).label || best.p;
        const cl = ((proj.clusters || []).find(c => c.id === best.c) || {}).label || ('cluster ' + best.c);
        tip.innerHTML = `<div class="p">${esc(pl)} · ${esc(cl)}</div><div class="t">${best.a ? '<b>' + esc(best.a) + '</b><br>' : ''}${esc(best.t || '')}</div>`;
        tip.style.left = Math.min(W - 200, Math.max(6, best._sx + 12)) + 'px';
        tip.style.top = Math.max(6, best._sy - 10) + 'px';
        tip.classList.add('show');
      } else tip.classList.remove('show');
    }
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('mousedown', e => onDown(e.clientX, e.clientY));
    window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', e => onUp(e.clientX, e.clientY));
    canvas.addEventListener('touchstart', e => { const t = e.touches[0]; if (t) onDown(t.clientX, t.clientY); }, { passive: true });
    canvas.addEventListener('touchmove', e => { const t = e.touches[0]; if (t) { onMove(t.clientX, t.clientY); } }, { passive: true });
    canvas.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (t) onUp(t.clientX, t.clientY); });

    try { new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }, { threshold: 0 }).observe(canvas); } catch (e) { }
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); draw(); }, 160); });
    raf = requestAnimationFrame(loop);
    return {
      play() { spin = true; },
      setMode(m) { mode = m || null; if (tip) tip.classList.remove('show'); if (!raf && visible) raf = requestAnimationFrame(loop); },
      modeCounts() { return { loops: topN, jumps: jumpPts.size, switches: pts.filter(p => p._lang !== 'English').length, turns: turnsSet.size }; },
    };
  }

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  window.MN = window.MN || {};
  window.MN.viz = { timeline, platformBars, bloom, graph3d, CLUSTER_PAL };
})();
