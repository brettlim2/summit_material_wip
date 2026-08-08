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

  // graph3d(host, proj, opts) — hand-rolled 3D scatter on canvas.
  //   opts.kiosk   true → touch drags rotate (touch-action:none), spin starts off
  //   opts.fill    true → canvas fills host height (kiosk) instead of the story cap
  //   opts.onInteract(kind)  fired on user drag/tap so the kiosk can pause its loop
  // Reused across brands via setData(); driven by moveTo()/focusInfo() for the
  // always-on choreography. Returns the same {play,setMode,modeCounts} as before
  // (backward-compatible with the Tangle story beat) plus the camera API.
  function graph3d(host, proj, opts) {
    opts = opts || {};
    const kiosk = !!opts.kiosk;
    host.innerHTML = '';
    const canvas = document.createElement('canvas'); host.appendChild(canvas);
    const tip = document.createElement('div'); tip.className = 'viz-node-tip'; host.appendChild(tip);
    const ctx = canvas.getContext('2d');
    const platforms = opts.platforms || {};
    const colorBy = opts.colorBy || 'cluster';
    const onInteract = typeof opts.onInteract === 'function' ? opts.onInteract : null;
    const onFrame = typeof opts.onFrame === 'function' ? opts.onFrame : null;   // per-frame hook (kiosk callouts track nodes)
    const baseCol = (p) => colorBy === 'platform' ? ((platforms[p.p] || {}).color || COL.teal) : (clusterCol[p.c] || COL.teal);

    // ---- data state, rebuilt in place by setData() (no DOM churn, no leak) ----
    let pts = [], EDGES = [], clusterCol = {}, loud = 0, topC = 0, topN = 0;
    let jumpPts = new Set(), turnsSet = new Set();
    function build(projection) {
      proj = projection || proj;
      clusterCol = {};
      (proj.clusters || []).forEach(c => { clusterCol[c.id] = CLUSTER_PAL[((c.ci != null ? c.ci : c.id) % CLUSTER_PAL.length + CLUSTER_PAL.length) % CLUSTER_PAL.length]; });
      pts = (proj.points || []).map(p => Object.assign({}, p));
      EDGES = proj.edges || [];
      if (!pts.length) return;
      // robust normalization: median center + 2–98 pct span, so one outlier can't
      // shrink the core and a camera keyframe tuned on one brand transfers to the next.
      const AX = ['x', 'y', 'z'], med = {}, lo = {}, hi = {};
      AX.forEach(a => { const vs = pts.map(p => p[a]).sort((u, v) => u - v); lo[a] = vs[Math.floor(vs.length * 0.02)]; hi[a] = vs[Math.min(vs.length - 1, Math.ceil(vs.length * 0.98))]; med[a] = vs[Math.floor(vs.length / 2)]; });
      const span = Math.max.apply(null, AX.map(a => hi[a] - lo[a])) || 1;
      pts.forEach(p => { p.X = (p.x - med.x) / span; p.Y = (p.y - med.y) / span; p.Z = (p.z - med.z) / span; p._on = 1; p._lang = langOf3(p.t || ''); });
      // The volt anchor prefers on-topic posts (p.ok, set at bake time) — a scraped
      // corpus can contain off-topic noise with huge engagement (e.g. viral unrelated
      // news); the one signal on screen shouldn't be a random unrelated post. Falls
      // back to the pure engagement leader if nothing is flagged on-topic. (loudSet
      // guards the comparison baseline so an ineligible pts[0] can't suppress a
      // later, legitimately-eligible, lower-engagement pick.)
      const hasOk = pts.some(p => p.ok);
      loud = 0; let loudSet = false;
      pts.forEach((p, i) => { if (hasOk && !p.ok) return; if (!loudSet || (p.e || 0) > (pts[loud].e || 0)) { loud = i; loudSet = true; } });
      const cc = {}; pts.forEach(p => { cc[p.c] = (cc[p.c] || 0) + 1; });
      topC = pts[0].c; topN = 0; Object.keys(cc).forEach(k => { if (cc[k] > topN) { topN = cc[k]; topC = +k; } });
      jumpPts = new Set();
      EDGES.forEach(e => { const a = pts[e[0]], b = pts[e[1]]; if (a && b && a.p !== b.p) { jumpPts.add(e[0]); jumpPts.add(e[1]); } });
      const byE = pts.map((p, i) => i).sort((a, b) => (pts[b].e || 0) - (pts[a].e || 0));
      turnsSet = new Set(byE.slice(0, Math.max(3, Math.round(pts.length * 0.18))));
    }
    build(proj);

    // ---- highlight modes ----
    let mode = null;
    function active(i) {
      if (i === loud) return true;              // keep the single volt anchor always lit
      if (!mode) return true; const p = pts[i];
      if (mode === 'loops') return p.c === topC;
      if (mode === 'jumps') return jumpPts.has(i);
      if (mode === 'switches') return p._lang !== 'English';
      if (mode === 'turns') return turnsSet.has(i);
      return true;
    }
    function edgeActive(e) {
      if (mode === 'jumps') { const a = pts[e[0]], b = pts[e[1]]; return a && b && a.p !== b.p; }
      return active(e[0]) && active(e[1]);
    }

    // ---- camera: translate-before-rotate, explicit time-based tweens ----
    const HOME = { yaw: 0.6, pitch: -0.35, dist: 2.4, fx: 0, fy: 0, fz: 0 };
    const cam = Object.assign({}, HOME);
    let tween = null, spin = !kiosk, spinRate = 0.19; // rad/s
    const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    function getCam() { return Object.assign({}, cam); }
    function moveTo(target, ms, ease, onDone) {
      tween = { from: Object.assign({}, cam), to: Object.assign({}, cam, target), t0: performance.now(), ms: Math.max(1, ms || 900), ease: ease || easeInOut, onDone: onDone || null };
    }
    function tickTween(now) {
      if (!tween) return;
      const p = Math.min(1, (now - tween.t0) / tween.ms), e = tween.ease(p);
      for (const k in tween.to) cam[k] = tween.from[k] + (tween.to[k] - tween.from[k]) * e;
      if (p >= 1) { const d = tween.onDone; tween = null; if (d) d(); }
    }
    // robust centroid + spread + fraction of a mode's active set (for the sequencer)
    function focusInfo(m) {
      const prev = mode; mode = m || null;
      const idx = []; for (let i = 0; i < pts.length; i++) if (active(i)) idx.push(i);
      mode = prev;
      if (!idx.length) return { fx: 0, fy: 0, fz: 0, r: 1, frac: 0 };
      const md = (arr) => { const s = arr.slice().sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
      const fx = md(idx.map(i => pts[i].X)), fy = md(idx.map(i => pts[i].Y)), fz = md(idx.map(i => pts[i].Z));
      let r = 0; idx.forEach(i => { const p = pts[i]; r = Math.max(r, Math.hypot(p.X - fx, p.Y - fy, p.Z - fz)); });
      return { fx, fy, fz, r, frac: idx.length / pts.length };
    }

    let W, H, dpr, R, cx, cy, rScale;
    function resize() {
      W = host.clientWidth || 320;
      H = opts.fill ? (host.clientHeight || Math.round(W * 1.2)) : Math.round(Math.min(460, Math.max(340, W)));
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      R = Math.min(W, H) * 0.52; cx = W / 2; cy = H / 2; rScale = Math.max(0.85, R / 240);
    }
    resize();

    const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
    // trig hoisted per-frame into draw() — the camera is constant within a frame
    function project(p, o, cyw, syw, cp, sp) {
      const X = p.X - cam.fx, Y = p.Y - cam.fy, Z = p.Z - cam.fz;
      const x1 = X * cyw - Z * syw, z1 = X * syw + Z * cyw;
      const y1 = Y * cp - z1 * sp, z2 = Y * sp + z1 * cp;
      const sc = cam.dist / Math.max(0.35, cam.dist + z2);   // clamp denom: no sign-flip / blow-up
      o.sx = cx + x1 * sc * R; o.sy = cy + y1 * sc * R; o.sc = sc; o.depth = z2; return o;
    }

    const P2 = []; const order = []; let frameN = 0;
    function draw(dt) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (!pts.length) return;
      const cyw = Math.cos(cam.yaw), syw = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
      for (let i = 0; i < pts.length; i++) { const o = P2[i] || (P2[i] = {}); project(pts[i], o, cyw, syw, cp, sp); }
      const k = clamp01(dt / 0.4);                       // highlight cross-fade
      for (let i = 0; i < pts.length; i++) { const t = active(i) ? 1 : 0; pts[i]._on += (t - pts[i]._on) * k; }
      // edges — batched into two strokes (faint + bright), teal when jumping
      const faint = new Path2D(), bright = new Path2D();
      for (let n = 0; n < EDGES.length; n++) {
        const e = EDGES[n], a = P2[e[0]], b = P2[e[1]]; if (!a || !b) continue;
        const path = edgeActive(e) ? bright : faint;
        path.moveTo(a.sx, a.sy); path.lineTo(b.sx, b.sy);
      }
      ctx.lineWidth = 1; ctx.strokeStyle = COL.wire; ctx.globalAlpha = 0.05; ctx.stroke(faint);
      ctx.lineWidth = 1.2 * rScale; ctx.strokeStyle = (mode === 'jumps') ? COL.teal : COL.wire; ctx.globalAlpha = (mode === 'jumps') ? 0.5 : 0.28; ctx.stroke(bright);
      ctx.globalAlpha = 1; ctx.lineWidth = 1;
      // nodes — depth sorted (re-sort throttled; order barely changes under a slow camera)
      if (order.length !== pts.length) { order.length = pts.length; for (let i = 0; i < pts.length; i++) order[i] = i; }
      if (frameN++ % 4 === 0) order.sort((a, b) => P2[b].depth - P2[a].depth);
      for (let oi = 0; oi < order.length; oi++) {
        const i = order[oi], p = pts[i], q = P2[i];
        const near = clamp01(1 - (q.depth + 1) / 2), onF = p._on;
        const rBase = Math.min(26, Math.max(1.4, (2.6 + 6.4 * (p.e || 0)) * q.sc * rScale));
        // kiosk: subtle size pulse on the volt node (flat scale, no glow) so touch is obvious at distance
        const pulse = (kiosk && i === loud && !dragging) ? (1 + 0.07 * Math.sin(performance.now() * 0.0035)) : 1;
        const rad = (i === loud ? rBase * 2.2 : rBase * (0.7 + 0.3 * onF)) * pulse;   // one volt: larger solid disc — no ring/glow
        ctx.globalAlpha = i === loud ? 1 : clamp01(0.1 + (0.4 + 0.6 * near - 0.1) * onF);
        ctx.beginPath(); ctx.arc(q.sx, q.sy, rad, 0, 7);
        ctx.fillStyle = i === loud ? COL.volt : baseCol(p);   // de-emphasis is alpha-only — keep platform colour (so 'mist' can't be mistaken for a platform)
        ctx.fill();
        p._sx = q.sx; p._sy = q.sy; p._r = rad;
      }
      ctx.globalAlpha = 1;
    }

    // ---- loop: 30fps cap + dt-based spin/tween, pauses off-screen ----
    let raf = 0, visible = true, lastFrame = 0, lastDraw = 0, dragging = false, moved = false, lastX = 0, lastY = 0;
    const FRAME = 1000 / 30;
    function loop(now) {
      raf = visible ? requestAnimationFrame(loop) : 0;
      now = now || performance.now();
      if (now - lastDraw < FRAME) return;
      const dt = Math.min(0.05, (now - (lastFrame || now)) / 1000); lastFrame = now; lastDraw = now;
      tickTween(now);
      if (spin && !dragging && !tween) cam.yaw += spinRate * dt;
      draw(dt);
      if (onFrame) onFrame();
    }

    // ---- interaction ----
    function onDown(x, y) { dragging = true; moved = false; lastX = x; lastY = y; if (onInteract) onInteract('down'); }
    function onMove(x, y) { if (!dragging) return; const dx = x - lastX, dy = y - lastY; if (Math.abs(dx) + Math.abs(dy) > 3) moved = true; cam.yaw += dx * 0.01; cam.pitch += dy * 0.01; cam.pitch = Math.max(-1.3, Math.min(1.3, cam.pitch)); lastX = x; lastY = y; spin = false; tween = null; }
    function onUp(x, y) { if (!dragging) return; dragging = false; if (!moved) pick(x, y); }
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
    const passive = kiosk ? { passive: false } : { passive: true };
    canvas.style.touchAction = kiosk ? 'none' : 'pan-y';
    const onMD = e => onDown(e.clientX, e.clientY);
    const onWMove = e => onMove(e.clientX, e.clientY);
    const onWUp = e => onUp(e.clientX, e.clientY);
    const onTS = e => { const t = e.touches[0]; if (t) { if (kiosk) e.preventDefault(); onDown(t.clientX, t.clientY); } };
    const onTM = e => { const t = e.touches[0]; if (t) { if (kiosk) e.preventDefault(); onMove(t.clientX, t.clientY); } };
    const onTE = e => { const t = e.changedTouches[0]; if (t) onUp(t.clientX, t.clientY); };
    const onTC = () => { dragging = false; };   // cancelled touch must not leave drag stuck (would freeze spin forever)
    canvas.addEventListener('mousedown', onMD);
    window.addEventListener('mousemove', onWMove);
    window.addEventListener('mouseup', onWUp);
    canvas.addEventListener('touchstart', onTS, passive);
    canvas.addEventListener('touchmove', onTM, passive);
    canvas.addEventListener('touchend', onTE);

    canvas.addEventListener('touchcancel', onTC);
    let io = null;
    try { io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }, { threshold: 0 }); io.observe(canvas); } catch (e) { }
    let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(resize, 160); };
    window.addEventListener('resize', onResize);
    let ro = null; try { ro = new ResizeObserver(onResize); ro.observe(host); } catch (e) { }   // re-measure when the stage (not just window) changes
    raf = requestAnimationFrame(loop);

    function destroy() {
      visible = false; if (raf) cancelAnimationFrame(raf); raf = 0; clearTimeout(rt);
      window.removeEventListener('mousemove', onWMove); window.removeEventListener('mouseup', onWUp); window.removeEventListener('resize', onResize);
      canvas.removeEventListener('mousedown', onMD); canvas.removeEventListener('touchstart', onTS); canvas.removeEventListener('touchmove', onTM); canvas.removeEventListener('touchend', onTE); canvas.removeEventListener('touchcancel', onTC);
      if (io) { try { io.disconnect(); } catch (e) { } }
      if (ro) { try { ro.disconnect(); } catch (e) { } }
      host.innerHTML = '';
    }

    return {
      play() { spin = true; if (!raf && visible) raf = requestAnimationFrame(loop); },
      pause() { spin = false; },
      setSpin(v) { spin = !!v; if (v && !raf && visible) raf = requestAnimationFrame(loop); },
      setMode(m) { mode = m || null; if (tip) tip.classList.remove('show'); if (!raf && visible) raf = requestAnimationFrame(loop); },
      modeCounts() { return { loops: topN, jumps: jumpPts.size, switches: pts.filter(p => p._lang !== 'English').length, turns: turnsSet.size }; },
      setData(projection) { build(projection); frameN = 0; P2.length = 0; order.length = 0; },   // reuse canvas; no realloc
      moveTo, getCam, focusInfo, home() { return Object.assign({}, HOME); },
      setCam(c) { tween = null; Object.assign(cam, c); if (!raf && visible) raf = requestAnimationFrame(loop); },
      stop() { tween = null; spin = false; },   // freeze all camera motion (used on kiosk pause)
      pointCount() { return pts.length; },
      points() { return pts; },                  // enriched nodes (p/a/t/en/dt/sn/c/e) for callout cards
      loudIndex() { return loud; },
      nodeScreen(i) { const p = pts[i]; return (p && p._sx != null) ? { sx: p._sx, sy: p._sy, r: p._r } : null; },
      resize, destroy,
    };
  }

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  window.MN = window.MN || {};
  window.MN.viz = { timeline, platformBars, bloom, graph3d, CLUSTER_PAL };
})();
