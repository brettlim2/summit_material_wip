/* ============================================================================
   MessyNet — always-on table display (?display=1)
   A hands-free attract loop for a portrait tablet at the booth. Cycles the
   roster (MN_DISPLAY), and for each brand walks a passer-by through the
   "movements" of the Tangle graph — it loops, jumps, switches, turns — where the
   camera physically performs the move AND the matching real pattern lights up,
   with a big glanceable narration box. Touch pauses the loop to explore; it
   resumes on idle. Reuses ONE MN.viz.graph3d instance (setData per brand) so it
   can run for hours without leaking.

   Internal camera-move names: loop / flip / twist / turn / whole.
   On-screen vocabulary matches the Tangle concept: IT LOOPS / JUMPS / SWITCHES /
   TURNS / READ IT WHOLE.
   ========================================================================== */
(function () {
  const MN = window.MN = window.MN || {};

  const T = { HOLD: 6000, INTRO: 4800, CLOSER: 6000, TRAVEL: 1600, SWEEP: 4200, COPY_DELAY: 300, IDLE_RESUME: 15000 };

  function start(opts) {
    opts = opts || {};
    const qs = new URLSearchParams(location.search);
    const DATA = window.MN_DISPLAY;
    const app = document.getElementById('app');
    if (!DATA || !DATA.order || !DATA.order.length || !app) { if (app) app.innerHTML = '<div class="kiosk-empty">No display data. Run <code>node tools/bake.mjs</code>.</div>'; return; }

    // optional single-brand lock: ?only=biore
    const only = qs.get('only');
    const order = only && DATA.brands[only] ? [only] : DATA.order.filter(k => DATA.brands[k]);
    if (!order.length) { app.innerHTML = '<div class="kiosk-empty">No display data. Run <code>node tools/bake.mjs</code>.</div>'; return; }

    // merged platform map (colours are shared across brands) for the one graph instance
    const allPlatforms = {};
    order.forEach(k => Object.assign(allPlatforms, DATA.brands[k].platforms || {}));

    /* ---------- DOM ---------- */
    document.title = 'MessyNet · always-on';
    app.innerHTML = '';
    const root = el(`
      <div class="kiosk" id="kiosk">
        <div class="kiosk__ribbon">
          <span class="kiosk__mark">M</span>
          <span class="kiosk__brand" id="k-brand">—</span>
          <span class="kiosk__meta" id="k-meta"></span>
          <span class="kiosk__wm">MessyNet · Summit 2026</span>
        </div>
        <div class="kiosk__stage">
          <div id="kiosk-graph"></div>
          <svg class="kiosk__leaders" id="k-leaders" preserveAspectRatio="none"></svg>
          <div class="kiosk__cards" id="k-cards" aria-hidden="true"></div>
          <div class="kiosk__legend" id="k-legend" aria-hidden="true"></div>
          <div class="kiosk__paused" id="k-paused">paused — drag to explore</div>
        </div>
        <div class="kiosk__narr" id="k-narr">
          <div class="kiosk__kicker" id="k-kicker"></div>
          <h2 class="kiosk__head" id="k-head"></h2>
          <p class="kiosk__body" id="k-body"></p>
          <div class="kiosk__chip" id="k-chip"></div>
        </div>
        <div class="kiosk__foot">
          <div class="kiosk__dots" id="k-dots"></div>
          <div class="kiosk__hint">tap · drag to explore</div>
          <div class="kiosk__progress"><span class="kiosk__bar" id="k-bar"></span></div>
        </div>
      </div>`);
    app.appendChild(root);

    const ref = (id) => document.getElementById(id);
    const elBrand = ref('k-brand'), elMeta = ref('k-meta'), elKicker = ref('k-kicker'),
      elHead = ref('k-head'), elBody = ref('k-body'), elChip = ref('k-chip'),
      elDots = ref('k-dots'), elBar = ref('k-bar'), elNarr = ref('k-narr'), elPaused = ref('k-paused'),
      elCards = ref('k-cards'), elLeaders = ref('k-leaders'), elLegend = ref('k-legend');

    /* ---------- graph (built once, reused) ---------- */
    let paused = false;
    const graph = MN.viz.graph3d(ref('kiosk-graph'), DATA.brands[order[0]].projection, {
      kiosk: true, fill: true, colorBy: 'platform', platforms: allPlatforms,
      onInteract: () => onInteract(),
      onFrame: () => updateLeaders(),          // keep callout leader-lines pinned to their nodes
    });
    const HOME = graph.home();

    /* ---------- sequencing ---------- */
    let brandIdx = 0, brand = null, seq = [], si = 0, stepTimer = null, copyTimer = null, idleTimer = null;

    function startBrand() {
      brand = DATA.brands[order[brandIdx]];
      graph.setData(brand.projection);
      buildLegend(brand);
      clearCards();
      updateRibbon(brand);
      driftNarration(brandIdx);
      seq = buildSeq(brand);
      si = 0;
      renderDots();
      runStep();
    }

    function buildSeq(b) {
      const a = avail();
      const s = [{ id: 'intro', dur: T.INTRO }];
      if (a.loops) s.push({ id: 'loop', dur: T.HOLD });
      if (a.jumps) s.push({ id: 'flip', dur: T.HOLD });
      if (a.switches) s.push({ id: 'twist', dur: T.HOLD });
      s.push({ id: 'turn', dur: T.HOLD });
      s.push({ id: 'closer', dur: T.CLOSER });
      return s;
    }

    function runStep() {
      clearTimeout(stepTimer); clearTimeout(copyTimer);
      if (paused) return;
      const step = seq[si];
      if (!step) { brandIdx = (brandIdx + 1) % order.length; startBrand(); return; }
      enterMove(brand, step.id);
      setProgress(step.dur);
      renderDots();
      stepTimer = setTimeout(() => { si++; runStep(); }, step.dur);
    }

    /* ---------- one movement: camera move + highlight + narration ---------- */
    function enterMove(b, id) {
      const cam = graph.getCam();
      if (id === 'intro') {
        graph.setMode(null);
        graph.setCam({ yaw: HOME.yaw, pitch: HOME.pitch, dist: 3.4, fx: 0, fy: 0, fz: 0 });   // hard cut
        graph.moveTo({ dist: 2.4 }, 900, null, () => graph.setSpin(true));                     // fast push-in = the 2s hook
      } else if (id === 'loop') {
        const f = graph.focusInfo('loops');
        graph.setMode('loops');
        graph.moveTo({ fx: f.fx, fy: f.fy, fz: f.fz, dist: clamp(1.8, 2.6, 1.5 + 1.9 * f.r), pitch: -0.30 }, T.TRAVEL, null, () => graph.setSpin(true));
      } else if (id === 'flip') {
        graph.setMode('jumps'); graph.setSpin(false);
        graph.moveTo({ fx: 0, fy: 0, fz: 0, dist: 2.6, pitch: -0.18, yaw: cam.yaw + Math.PI }, T.SWEEP);  // sweep across the platform split
      } else if (id === 'twist') {
        graph.setMode('switches'); graph.setSpin(false);
        graph.moveTo({ fx: 0, fy: 0, fz: 0, dist: 2.3, pitch: 0.95 }, 2600);                    // pitch over the top — parallax opens the structure
      } else if (id === 'turn') {
        const f = graph.focusInfo('turns');
        graph.setMode('turns'); graph.setSpin(false);
        graph.moveTo({ fx: f.fx, fy: f.fy, fz: f.fz, dist: clamp(1.8, 2.8, 1.5 + 2.0 * f.r), pitch: -0.45, yaw: cam.yaw + 0.7 }, 1900, null, () => graph.setSpin(true));
      } else { // closer — tween to the nearest HOME-equivalent yaw so it doesn't whip around a full turn
        graph.setMode(null);
        const nearYaw = HOME.yaw + Math.round((cam.yaw - HOME.yaw) / (2 * Math.PI)) * 2 * Math.PI;
        graph.moveTo({ yaw: nearYaw, pitch: HOME.pitch, dist: 2.9, fx: 0, fy: 0, fz: 0 }, T.TRAVEL, null, () => graph.setSpin(true));
      }
      // stagger the copy behind the motion (motion is the hook)
      const copy = copyFor(b, id);
      copyTimer = setTimeout(() => { updateNarration(copy); showCards(repFor(b, id)); }, T.COPY_DELAY);
    }

    /* ---------- narration copy (real numbers; concept vocabulary) ---------- */
    function copyFor(b, id) {
      const B = b.behaviors || {};
      const posts = (b.totalPosts || 0).toLocaleString();
      const nP = b.projection.points.length, nE = (b.projection.edges || []).length;
      const plats = Object.keys(b.platforms).map(k => (b.platforms[k] || {}).label || k);
      if (id === 'intro') return { kicker: (b.region || '') + ' · ' + (b.window || '90 days'), head: b.name, body: posts + ' posts across ' + listOf(plats) + ' — read as one shape, not a feed.', chip: nP + ' placed · ' + nE + ' links' };
      if (id === 'loop') { const l = B.loops || {}; return { kicker: 'IT LOOPS', head: 'The conversation loops', body: (l.label ? l.label + ' ' : 'One theme ') + 'keeps coming back across the window.', chip: l.metric || (nP + ' posts') }; }
      if (id === 'flip') { const pr = topJumpPair(b), j = B.jumps || {}; return { kicker: 'IT JUMPS', head: 'It jumps platforms', body: pr ? 'The same story hops ' + pr.a + ' ⇄ ' + pr.b + '.' : 'The same story crosses platforms.', chip: j.metric || ((pr ? pr.n : '') + ' crossings') }; }
      if (id === 'twist') { const s = B.switches || {}; return { kicker: 'IT SWITCHES', head: 'It switches language', body: 'One thread, more than one language — ' + (s.label || 'read whole') + '.', chip: s.metric || 'multilingual' }; }
      if (id === 'turn') { const t = B.turns || {}; return { kicker: 'IT TURNS', head: 'It turns loud', body: (t.label ? t.label + ' ' : 'One cluster ') + 'pulls the most engagement — the moment that moved.', chip: t.metric || 'peak engagement' }; }
      return { kicker: 'READ IT WHOLE', head: 'Read it whole', body: posts + ' posts, placed by meaning. Volume flattens this — we don’t.', chip: nP + ' placed · ' + nE + ' links' };
    }

    let narrToken = 0;
    function updateNarration(c) {
      const my = ++narrToken;
      elNarr.classList.remove('in');
      setTimeout(() => {
        if (my !== narrToken) return;
        elKicker.textContent = c.kicker || '';
        elHead.innerHTML = esc(String(c.head || '').replace(/[.]\s*$/, '')) + '<span class="volt-stop">.</span>';
        elBody.textContent = c.body || '';
        elChip.textContent = c.chip || '';
        elNarr.classList.add('in');
      }, 200);
    }

    /* ---------- ribbon / dots / progress ---------- */
    function updateRibbon(b) {
      elBrand.textContent = b.name;
      const shorts = Object.keys(b.platforms).map(k => (b.platforms[k] || {}).short || k);
      elMeta.textContent = (b.totalPosts || 0).toLocaleString() + ' posts · ' + shorts.join(' · ') + ' · ' + (b.window || '90 days');
    }
    function renderDots() {
      elDots.innerHTML = '';
      seq.forEach((s, i) => { const d = document.createElement('i'); if (i === si) d.className = 'on'; elDots.appendChild(d); });
    }
    function setProgress(dur) {
      elBar.style.transition = 'none'; elBar.style.width = '0%';
      void elBar.offsetWidth;
      elBar.style.transition = 'width ' + dur + 'ms linear'; elBar.style.width = '100%';
    }
    function freezeProgress() {
      const w = getComputedStyle(elBar).width; elBar.style.transition = 'none'; elBar.style.width = w;
    }

    /* ---------- movement availability (fraction guards, per Cursor review) ---------- */
    // Gate movements on the SAME predicate the graph highlights use (focusInfo →
    // active-set fraction) so the gate can't desync from what actually lights up.
    // setData() has already run for this brand by the time buildSeq calls this.
    function avail() {
      const frac = (m) => graph.focusInfo(m).frac;
      const lo = frac('loops'), ju = frac('jumps'), sw = frac('switches');
      return { loops: lo > 0.05 && lo < 0.6, jumps: ju > 0.03 && ju < 0.85, switches: sw >= 0.05, turns: true };
    }
    function topJumpPair(b) {
      const pts = b.projection.points, counts = {};
      (b.projection.edges || []).forEach(e => { const a = pts[e[0]], z = pts[e[1]]; if (a && z && a.p !== z.p) { const k = [a.p, z.p].sort().join('|'); counts[k] = (counts[k] || 0) + 1; } });
      let best = null, bn = 0; Object.keys(counts).forEach(k => { if (counts[k] > bn) { bn = counts[k]; best = k; } });
      if (!best) return null;
      const parts = best.split('|'), lbl = (k) => (b.platforms[k] || {}).label || k;
      return { a: lbl(parts[0]), b: lbl(parts[1]), n: bn };
    }

    /* ---------- platform legend: teach the colour→platform mapping ---------- */
    function glyphSVG(key) { return '<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">' + (PLATFORM_GLYPH[key] || PLATFORM_GLYPH._) + '</svg>'; }
    function buildLegend(b) {
      const keys = Object.keys(b.platforms);
      elLegend.innerHTML = '<span class="kiosk__legend-lead">each dot = a real post · colour = platform</span>' +
        keys.map(k => { const p = b.platforms[k]; return '<span class="pchip"><span class="pchip__g" style="color:' + p.color + '">' + glyphSVG(k) + '</span><span class="pchip__l">' + esc(p.label) + '</span></span>'; }).join('');
    }

    /* ---------- real post callout cards ---------- */
    const sentClass = (sn) => sn > 0.2 ? 'pos' : sn < -0.05 ? 'neg' : 'neu';
    const fmtDate = (MN.transform && MN.transform.mmdd) || ((x) => x);
    // hero = the single-card moments (intro/turn/closer feature THE loud post — the
    // one volt node). No photos: real text set as a pull-quote + a big stat number
    // does the "eye-catching" work instead, and it looks identical across all 4 brands.
    function cardHTML(i, hero) {
      const p = graph.points()[i]; if (!p) return '';
      const plat = brand.platforms[p.p] || { label: p.p, color: '#00C4B0' };
      const cls = hero ? 'post-card post-card--hero' : 'post-card';
      return '<div class="' + cls + '">' +
        '<div class="post-card__head"><span class="post-card__glyph" style="color:' + plat.color + '">' + glyphSVG(p.p) + '</span>' +
        '<span class="post-card__plat">' + esc(plat.label) + '</span>' +
        '<span class="post-card__sent post-card__sent--' + sentClass(p.sn || 0) + '"></span></div>' +
        (hero ? '<div class="post-card__quote">' + esc(p.t || '') + '</div>' : '<div class="post-card__text">' + esc(p.t || '') + '</div>') +
        (p.a ? '<div class="post-card__author">' + (hero ? '— ' : '') + esc(p.a) + '</div>' : '') +
        (hero
          ? '<div class="post-card__stat"><span class="post-card__stat-n">' + (p.en || 0).toLocaleString() + '</span><span class="post-card__stat-l">engagements' + (p.dt ? ' · ' + esc(fmtDate(p.dt)) : '') + '</span></div>'
          : '<div class="post-card__meta">' + (p.en || 0).toLocaleString() + ' engagements' + (p.dt ? ' · ' + esc(fmtDate(p.dt)) : '') + '</div>') +
        '</div>';
    }
    let activeCards = [], cardToken = 0;
    const SVGNS = 'http://www.w3.org/2000/svg';
    function clearCards() { activeCards = []; elCards.innerHTML = ''; elLeaders.innerHTML = ''; elCards.classList.remove('in'); }
    const elStage = ref('kiosk-graph').parentElement;   // .kiosk__stage — the shared coordinate origin for cards/leaders/canvas
    // getBoundingClientRect (not offsetLeft/Top) so the centered hero slot's CSS
    // transform: translate(-50%, …) is accounted for correctly.
    function reanchor() {
      const sr = elStage.getBoundingClientRect();
      activeCards.forEach(c => { const r = c.cardEl.getBoundingClientRect(); c.ax = r.left - sr.left + r.width / 2; c.ay = r.top - sr.top + r.height; });
    }
    function showCards(idxs) {
      clearCards();
      idxs = (idxs || []).filter((i, k, arr) => i != null && i >= 0 && arr.indexOf(i) === k).slice(0, 2);  // dedupe
      if (!idxs.length) return;
      const twin = idxs.length >= 2, hero = !twin, my = ++cardToken;
      idxs.forEach((i, k) => {
        const slotCls = twin ? (k === 0 ? 'slot-left' : 'slot-right') : 'slot-hero';
        const wrap = el('<div class="kiosk__card-slot ' + slotCls + '">' + cardHTML(i, hero) + '</div>');
        elCards.appendChild(wrap);
        const line = document.createElementNS(SVGNS, 'line'); line.setAttribute('class', 'leader-line');
        const dot = document.createElementNS(SVGNS, 'circle'); dot.setAttribute('class', 'leader-dot'); dot.setAttribute('r', '5');
        elLeaders.appendChild(line); elLeaders.appendChild(dot);
        activeCards.push({ idx: i, cardEl: wrap, line: line, dot: dot, ax: null, ay: null });
      });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (my !== cardToken) return;              // a newer movement already claimed the cards
        elCards.classList.add('in');
        reanchor();
        updateLeaders();
      }));
    }
    function updateLeaders() {
      const loud = graph.loudIndex();
      for (let n = 0; n < activeCards.length; n++) {
        const c = activeCards[n], ns = graph.nodeScreen(c.idx);
        if (!ns || c.ax == null) { c.line.style.opacity = '0'; c.dot.style.opacity = '0'; continue; }
        // stop the line just outside the node disc so it never paints over the node
        const dx = c.ax - ns.sx, dy = c.ay - ns.sy, len = Math.hypot(dx, dy) || 1, gap = (ns.r || 4) + 5;
        c.line.setAttribute('x1', Math.round(ns.sx + dx / len * gap)); c.line.setAttribute('y1', Math.round(ns.sy + dy / len * gap));
        c.line.setAttribute('x2', Math.round(c.ax)); c.line.setAttribute('y2', Math.round(c.ay));
        c.line.style.opacity = '1';
        if (c.idx === loud) { c.dot.style.opacity = '0'; }   // never ring the one volt element in teal
        else { c.dot.setAttribute('cx', Math.round(ns.sx)); c.dot.setAttribute('cy', Math.round(ns.sy)); c.dot.style.opacity = '1'; }
      }
    }
    // pick the representative post(s) to feature for a movement
    function repFor(b, id) {
      const pts = graph.points(), loud = graph.loudIndex();
      if (!pts.length) return [];
      const idx = pts.map((_, i) => i), eng = (i) => pts[i].en || 0;
      const topByEng = (arr) => arr.slice().sort((a, c) => eng(c) - eng(a))[0];
      // prefer on-topic posts (p.ok, from bake) within a candidate pool; fall back to
      // the full pool if the corpus has no keyword hits or none land in this pool —
      // keeps a noisy scraped corpus from featuring an unrelated post as the story.
      const preferOk = (arr) => { const ok = arr.filter(i => pts[i].ok); return ok.length ? ok : arr; };
      if (id === 'loop') {
        const cc = {}; pts.forEach(p => cc[p.c] = (cc[p.c] || 0) + 1);
        let topC = pts[0].c, tn = 0; Object.keys(cc).forEach(k => { if (cc[k] > tn) { tn = cc[k]; topC = +k; } });
        const inC = idx.filter(i => pts[i].c === topC);
        return [topByEng(preferOk(inC.length ? inC : idx))];
      }
      if (id === 'flip') {
        let best = null, bs = -1, bestOk = null, bsOk = -1;
        (b.projection.edges || []).forEach(e => {
          const a = pts[e[0]], z = pts[e[1]]; if (!a || !z || a.p === z.p) return;
          const s = eng(e[0]) + eng(e[1]);
          if (s > bs) { bs = s; best = e; }
          if (a.ok && z.ok && s > bsOk) { bsOk = s; bestOk = e; }   // twin-card pair, both endpoints on-topic if possible
        });
        const e = bestOk || best;
        return e ? [e[0], e[1]] : [loud];
      }
      if (id === 'twist') {
        const non = idx.filter(i => (pts[i]._lang || 'English') !== 'English');   // _lang cached in viz build()
        const eng2 = idx.filter(i => (pts[i]._lang || 'English') === 'English');
        return [non.length ? topByEng(non) : loud, eng2.length ? topByEng(eng2) : loud];
      }
      return [loud]; // intro / turn / closer → the loudest post (the volt node)
    }

    /* ---------- interaction: pause on touch, resume on idle ---------- */
    function onInteract() {
      paused = true;
      clearTimeout(stepTimer); clearTimeout(copyTimer);
      graph.stop();                          // freeze camera (spin + in-flight tween) so a tap truly pauses
      freezeProgress();
      root.classList.add('is-paused');
      clearTimeout(idleTimer);
      idleTimer = setTimeout(resume, T.IDLE_RESUME);
    }
    function resume() {
      if (!paused) return;
      paused = false;
      root.classList.remove('is-paused');
      runStep();            // re-enter the current movement
    }

    /* ---------- screen wake lock ---------- */
    let wl = null;
    async function reqWake() { try { if ('wakeLock' in navigator) { wl = await navigator.wakeLock.request('screen'); } } catch (e) { } }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') { reqWake(); if (!paused) runStep(); }
    });
    window.addEventListener('resize', reanchor);   // keep card→node leader anchors correct after rotation
    reqWake();

    /* ---------- go ---------- */
    startBrand();

    /* ---------- helpers ---------- */
    function driftNarration(i) { elNarr.style.transform = 'translateY(' + ((i % 3) - 1) * 3 + 'px)'; }
  }

  function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  function listOf(a) { a = a || []; if (a.length <= 1) return a[0] || ''; if (a.length === 2) return a[0] + ' and ' + a[1]; return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function clamp(lo, hi, v) { return v < lo ? lo : v > hi ? hi : v; }

  // Monochrome platform glyphs (currentColor). Recognizable silhouettes; tinted
  // with the platform's teal-family node colour — no external brand colours.
  const PLATFORM_GLYPH = {
    facebook: '<path fill="currentColor" d="M13.5 21v-8h2.6l.4-3.1h-3V7.9c0-.9.25-1.5 1.55-1.5H16.6V3.7C16.3 3.66 15.3 3.6 14.2 3.6c-2.35 0-3.95 1.43-3.95 4.07V9.9H7.6V13h2.65v8z"/>',
    instagram: '<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17" cy="7" r="1.4" fill="currentColor"/>',
    linkedin: '<path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 11-.02 5.001A2.5 2.5 0 014.98 3.5zM3 8.98h4V21H3zM9.5 8.98h3.83v1.64h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.14V21h-4v-5.5c0-1.31-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9V21h-4z"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M10.2 9.2v5.6l4.9-2.8z"/>',
    tiktok: '<path fill="currentColor" d="M14.2 3c.3 2.05 1.5 3.6 3.55 3.9v2.45c-1.3 0-2.5-.35-3.55-1v5.55a5.05 5.05 0 11-5.05-5.05c.28 0 .55.02.82.06v2.55a2.5 2.5 0 101.68 2.36V3z"/>',
    reddit: '<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="12.5" r="1.2" fill="currentColor"/><circle cx="15" cy="12.5" r="1.2" fill="currentColor"/>',
    _: '<circle cx="12" cy="12" r="6" fill="currentColor"/>',
  };

  MN.display = { start };
})();
