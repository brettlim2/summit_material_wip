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
        <div class="kiosk__stage"><div id="kiosk-graph"></div><div class="kiosk__paused" id="k-paused">paused — drag to explore</div></div>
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
      elDots = ref('k-dots'), elBar = ref('k-bar'), elNarr = ref('k-narr'), elPaused = ref('k-paused');

    /* ---------- graph (built once, reused) ---------- */
    let paused = false;
    const graph = MN.viz.graph3d(ref('kiosk-graph'), DATA.brands[order[0]].projection, {
      kiosk: true, fill: true, colorBy: 'platform', platforms: allPlatforms,
      onInteract: () => onInteract(),
    });
    const HOME = graph.home();

    /* ---------- sequencing ---------- */
    let brandIdx = 0, brand = null, seq = [], si = 0, stepTimer = null, copyTimer = null, idleTimer = null;

    function startBrand() {
      brand = DATA.brands[order[brandIdx]];
      graph.setData(brand.projection);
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
      copyTimer = setTimeout(() => updateNarration(copy), T.COPY_DELAY);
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

  MN.display = { start };
})();
