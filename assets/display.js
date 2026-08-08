/* ============================================================================
   MessyNet — always-on table display (?display=1)
   Portrait-tablet attract loop for the booth. Walk-by path is short and
   glanceable: Hook → Proof → CTA. Touch pauses for free explore; on idle
   resume the full Tangle walk (loops / jumps / switches / turns) plays once
   before the next brand. Reuses ONE MN.viz.graph3d instance (setData per brand).
   ========================================================================== */
(function () {
  const MN = window.MN = window.MN || {};

  const T = {
    HOOK: 4000, PROOF: 5000, CLOSER: 4000, HOLD: 6000,
    TRAVEL: 1600, SWEEP: 4200, COPY_DELAY: 300, IDLE_RESUME: 15000,
  };

  // Kiosk-only platform colours — separable at 1–3 m. Still flat MessyNet tones
  // (no external brand blues/magentas). Never mist #8FA8A3 (reserved for fade).
  const KIOSK_COLORS = {
    facebook:  '#00C4B0',
    tiktok:    '#F3F7F6',
    instagram: '#4A9B90',
    linkedin:  '#145A52',
    youtube:   '#A8E0D8',
    reddit:    '#2E7D74',
  };

  function start(opts) {
    opts = opts || {};
    const qs = new URLSearchParams(location.search);
    const DATA = window.MN_DISPLAY;
    const app = document.getElementById('app');
    if (!DATA || !DATA.order || !DATA.order.length || !app) {
      if (app) app.innerHTML = '<div class="kiosk-empty">No display data. Run <code>node tools/bake.mjs</code>.</div>';
      return;
    }

    const only = qs.get('only');
    const forceFull = qs.get('full') === '1';   // opt into always-on Tangle walk
    const order = only && DATA.brands[only]
      ? [only]
      : DATA.order.filter(k => DATA.brands[k] && brandAttractOk(DATA.brands[k]));
    if (!order.length) {
      app.innerHTML = '<div class="kiosk-empty">No display data. Run <code>node tools/bake.mjs</code>.</div>';
      return;
    }

    const allPlatforms = {};
    order.forEach(k => Object.assign(allPlatforms, kioskPlatforms(DATA.brands[k].platforms || {})));

    /* ---------- DOM ---------- */
    document.title = 'MessyNet · always-on';
    app.innerHTML = '';
    const root = el(`
      <div class="kiosk" id="kiosk">
        <div class="kiosk__ribbon">
          <span class="kiosk__mark">MessyNet</span>
          <span class="kiosk__brand" id="k-brand">—</span>
          <span class="kiosk__meta" id="k-meta"></span>
          <span class="kiosk__wm">Summit 2026</span>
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
          <div class="kiosk__chip" id="k-chip" hidden></div>
        </div>
        <div class="kiosk__foot">
          <div class="kiosk__dots" id="k-dots"></div>
          <div class="kiosk__hint" id="k-hint">Touch to explore</div>
          <div class="kiosk__progress"><span class="kiosk__bar" id="k-bar"></span></div>
        </div>
      </div>`);
    app.appendChild(root);

    const ref = (id) => document.getElementById(id);
    const elBrand = ref('k-brand'), elMeta = ref('k-meta'), elKicker = ref('k-kicker'),
      elHead = ref('k-head'), elBody = ref('k-body'), elChip = ref('k-chip'),
      elDots = ref('k-dots'), elBar = ref('k-bar'), elNarr = ref('k-narr'),
      elCards = ref('k-cards'), elLeaders = ref('k-leaders'), elLegend = ref('k-legend'),
      elHint = ref('k-hint');

    /* ---------- graph (built once, reused) ---------- */
    let paused = false, mode = 'attract', lingerPending = false, seenPause = false;
    let usedReps = new Set();
    const graph = MN.viz.graph3d(ref('kiosk-graph'), DATA.brands[order[0]].projection, {
      kiosk: true, fill: true, colorBy: 'platform', platforms: allPlatforms,
      onInteract: () => onInteract(),
      onFrame: () => updateLeaders(),
    });
    const HOME = graph.home();

    /* ---------- sequencing ---------- */
    let brandIdx = 0, brand = null, seq = [], si = 0, stepTimer = null, copyTimer = null, idleTimer = null;

    function startBrand() {
      brand = DATA.brands[order[brandIdx]];
      // apply kiosk colours onto this brand's platform map for cards/legend
      brand = Object.assign({}, brand, { platforms: kioskPlatforms(brand.platforms || {}) });
      graph.setData(brand.projection);
      usedReps = new Set();
      buildLegend(brand);
      clearCards();
      updateRibbon(brand);
      mode = forceFull ? 'linger' : 'attract';
      lingerPending = false;
      seq = buildSeq(brand, mode);
      si = 0;
      renderDots();
      runStep();
    }

    function buildSeq(b, m) {
      const a = avail();
      if (m === 'linger') {
        const s = [];
        if (a.loops) s.push({ id: 'loop', dur: T.HOLD });
        if (a.jumps) s.push({ id: 'flip', dur: T.HOLD });
        if (a.switches) s.push({ id: 'twist', dur: T.HOLD });
        s.push({ id: 'turn', dur: T.HOLD });
        s.push({ id: 'closer', dur: T.CLOSER });
        return s.length ? s : [{ id: 'closer', dur: T.CLOSER }];
      }
      const proof = a.jumps ? 'flip' : 'turn';
      return [
        { id: 'intro', dur: T.HOOK },
        { id: proof, dur: T.PROOF },
        { id: 'closer', dur: T.CLOSER },
      ];
    }

    function runStep() {
      clearTimeout(stepTimer); clearTimeout(copyTimer);
      if (paused) return;
      const step = seq[si];
      if (!step) {
        if (mode === 'attract' && lingerPending) {
          lingerPending = false;
          mode = 'linger';
          seq = buildSeq(brand, 'linger');
          si = 0;
          runStep();
          return;
        }
        brandIdx = (brandIdx + 1) % order.length;
        startBrand();
        return;
      }
      enterMove(brand, step.id);
      setProgress(step.dur);
      renderDots();
      stepTimer = setTimeout(() => { si++; runStep(); }, step.dur);
    }

    /* ---------- one movement: camera move + highlight + narration ---------- */
    function enterMove(b, id) {
      root.classList.toggle('is-hook', id === 'intro');
      root.classList.toggle('is-closer', id === 'closer');
      root.classList.toggle('is-linger', mode === 'linger');
      root.classList.toggle('is-attract', mode === 'attract');

      const cam = graph.getCam();
      if (id === 'intro') {
        graph.setMode(null);
        graph.setCam({ yaw: HOME.yaw, pitch: HOME.pitch, dist: 3.4, fx: 0, fy: 0, fz: 0 });
        graph.moveTo({ dist: 2.4 }, 900, null, () => graph.setSpin(true));
      } else if (id === 'loop') {
        const f = graph.focusInfo('loops');
        graph.setMode('loops');
        graph.moveTo({ fx: f.fx, fy: f.fy, fz: f.fz, dist: clamp(1.8, 2.6, 1.5 + 1.9 * f.r), pitch: -0.30 }, T.TRAVEL, null, () => graph.setSpin(true));
      } else if (id === 'flip') {
        graph.setMode('jumps'); graph.setSpin(false);
        graph.moveTo({ fx: 0, fy: 0, fz: 0, dist: 2.6, pitch: -0.18, yaw: cam.yaw + Math.PI }, T.SWEEP);
      } else if (id === 'twist') {
        graph.setMode('switches'); graph.setSpin(false);
        graph.moveTo({ fx: 0, fy: 0, fz: 0, dist: 2.3, pitch: 0.95 }, 2600);
      } else if (id === 'turn') {
        const f = graph.focusInfo('turns');
        graph.setMode('turns'); graph.setSpin(false);
        graph.moveTo({ fx: f.fx, fy: f.fy, fz: f.fz, dist: clamp(1.8, 2.8, 1.5 + 2.0 * f.r), pitch: -0.45, yaw: cam.yaw + 0.7 }, 1900, null, () => graph.setSpin(true));
      } else {
        graph.setMode(null);
        const nearYaw = HOME.yaw + Math.round((cam.yaw - HOME.yaw) / (2 * Math.PI)) * 2 * Math.PI;
        graph.moveTo({ yaw: nearYaw, pitch: HOME.pitch, dist: 2.9, fx: 0, fy: 0, fz: 0 }, T.TRAVEL, null, () => graph.setSpin(true));
      }
      const copy = copyFor(b, id);
      copyTimer = setTimeout(() => { updateNarration(copy); showCards(repFor(b, id)); }, T.COPY_DELAY);
    }

    /* ---------- narration ---------- */
    function copyFor(b, id) {
      const B = b.behaviors || {};
      const posts = (b.totalPosts || 0).toLocaleString();
      const plats = Object.keys(b.platforms).map(k => (b.platforms[k] || {}).label || k);
      const nPlat = plats.length;

      if (id === 'intro') {
        return {
          kicker: 'MESSYNET · ' + (b.window || '90 days'),
          head: 'See the whole conversation',
          body: posts + ' real posts about ' + b.name + ' across ' + listOf(plats) + ' — one shape, not a feed.',
          chip: posts + ' posts · ' + nPlat + ' platform' + (nPlat === 1 ? '' : 's'),
        };
      }
      if (id === 'loop') {
        const l = B.loops || {};
        return {
          kicker: 'IT LOOPS',
          head: 'The conversation comes back',
          body: (l.label ? l.label + ' ' : 'One theme ') + 'keeps returning across the window.',
          chip: l.metric || (posts + ' posts'),
        };
      }
      if (id === 'flip') {
        const pr = topJumpPair(b), j = B.jumps || {};
        return {
          kicker: 'IT JUMPS',
          head: 'The same story crosses platforms',
          body: pr ? pr.a + ' ⇄ ' + pr.b + ' — one conversation, not siloed feeds.' : 'The same story crosses platforms.',
          chip: j.metric || (pr ? pr.n + ' crossings' : ''),
        };
      }
      if (id === 'twist') {
        const s = B.switches || {};
        return {
          kicker: 'IT SWITCHES',
          head: 'One thread, more than one language',
          body: (s.label || 'Multilingual') + ' — read whole, not one tongue at a time.',
          chip: s.metric || 'multilingual',
        };
      }
      if (id === 'turn') {
        const t = B.turns || {};
        return {
          kicker: mode === 'attract' ? b.name.toUpperCase() : 'IT TURNS',
          head: mode === 'attract' ? 'This is what moved' : 'It turns loud',
          body: (t.label ? t.label + ' ' : 'One cluster ') + 'pulled the most engagement — the moment that moved.',
          chip: t.metric || 'peak engagement',
        };
      }
      // closer
      return {
        kicker: 'READ IT WHOLE',
        head: 'Ask us for your brand’s shape',
        body: posts + ' posts about ' + b.name + ', placed by meaning. We’ll pull yours live at the booth.',
        chip: 'Talk to us · Summit 2026',
        chipCta: true,
      };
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
        if (c.chip) {
          elChip.hidden = false;
          elChip.textContent = c.chip;
          elChip.classList.toggle('kiosk__chip--cta', !!c.chipCta);
        } else {
          elChip.hidden = true;
          elChip.textContent = '';
          elChip.classList.remove('kiosk__chip--cta');
        }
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

    function avail() {
      const frac = (m) => graph.focusInfo(m).frac;
      const lo = frac('loops'), ju = frac('jumps'), sw = frac('switches');
      return { loops: lo > 0.05 && lo < 0.6, jumps: ju > 0.03 && ju < 0.85, switches: sw >= 0.05, turns: true };
    }
    function topJumpPair(b) {
      const pts = b.projection.points, counts = {};
      (b.projection.edges || []).forEach(e => {
        const a = pts[e[0]], z = pts[e[1]];
        if (a && z && a.p !== z.p) { const k = [a.p, z.p].sort().join('|'); counts[k] = (counts[k] || 0) + 1; }
      });
      let best = null, bn = 0;
      Object.keys(counts).forEach(k => { if (counts[k] > bn) { bn = counts[k]; best = k; } });
      if (!best) return null;
      const parts = best.split('|'), lbl = (k) => (b.platforms[k] || {}).label || k;
      return { a: lbl(parts[0]), b: lbl(parts[1]), n: bn };
    }

    /* ---------- legend ---------- */
    function glyphSVG(key) {
      return '<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">' + (PLATFORM_GLYPH[key] || PLATFORM_GLYPH._) + '</svg>';
    }
    function buildLegend(b) {
      const keys = Object.keys(b.platforms);
      elLegend.innerHTML = '<span class="kiosk__legend-lead">each dot = a real post · colour = platform</span>' +
        keys.map(k => {
          const p = b.platforms[k];
          return '<span class="pchip"><span class="pchip__g" style="color:' + p.color + '">' + glyphSVG(k) + '</span><span class="pchip__l">' + esc(p.label) + '</span></span>';
        }).join('');
    }

    /* ---------- callout cards ---------- */
    const fmtDate = (MN.transform && MN.transform.mmdd) || ((x) => x);
    function cardHTML(i, hero) {
      const p = graph.points()[i]; if (!p) return '';
      const plat = brand.platforms[p.p] || { label: p.p, color: '#00C4B0' };
      const cls = hero ? 'post-card post-card--hero' : 'post-card';
      // No sentiment dots on attract — too small at distance and add chrome noise.
      const sent = mode === 'linger'
        ? '<span class="post-card__sent post-card__sent--' + sentClass(p.sn || 0) + '"></span>'
        : '';
      return '<div class="' + cls + '">' +
        '<div class="post-card__head"><span class="post-card__glyph" style="color:' + plat.color + '">' + glyphSVG(p.p) + '</span>' +
        '<span class="post-card__plat">' + esc(plat.label) + '</span>' + sent + '</div>' +
        (hero ? '<div class="post-card__quote">' + esc(p.t || '') + '</div>' : '<div class="post-card__text">' + esc(p.t || '') + '</div>') +
        (p.a ? '<div class="post-card__author">' + (hero ? '— ' : '') + esc(p.a) + '</div>' : '') +
        (hero
          ? '<div class="post-card__stat"><span class="post-card__stat-n">' + (p.en || 0).toLocaleString() + '</span><span class="post-card__stat-l">engagements' + (p.dt ? ' · ' + esc(fmtDate(p.dt)) : '') + '</span></div>'
          : '<div class="post-card__meta">' + (p.en || 0).toLocaleString() + ' engagements' + (p.dt ? ' · ' + esc(fmtDate(p.dt)) : '') + '</div>') +
        '</div>';
    }
    const sentClass = (sn) => sn > 0.2 ? 'pos' : sn < -0.05 ? 'neg' : 'neu';

    let activeCards = [], cardToken = 0;
    const SVGNS = 'http://www.w3.org/2000/svg';
    function clearCards() { activeCards = []; elCards.innerHTML = ''; elLeaders.innerHTML = ''; elCards.classList.remove('in'); }
    const elStage = ref('kiosk-graph').parentElement;
    function reanchor() {
      const sr = elStage.getBoundingClientRect();
      activeCards.forEach(c => {
        const r = c.cardEl.getBoundingClientRect();
        c.ax = r.left - sr.left + r.width / 2;
        c.ay = r.top - sr.top + r.height;
      });
    }
    function showCards(idxs) {
      clearCards();
      const maxCards = mode === 'attract' ? 1 : 2;
      idxs = (idxs || []).filter((i, k, arr) => i != null && i >= 0 && arr.indexOf(i) === k).slice(0, maxCards);
      if (!idxs.length) return;
      const twin = idxs.length >= 2, hero = !twin, my = ++cardToken;
      idxs.forEach((i, k) => {
        // Attract: edge slot so the constellation stays visible. Linger: side twins or hero.
        let slotCls;
        if (mode === 'attract') slotCls = 'slot-edge';
        else if (twin) slotCls = (k === 0 ? 'slot-left' : 'slot-right');
        else slotCls = 'slot-hero';
        const wrap = el('<div class="kiosk__card-slot ' + slotCls + '">' + cardHTML(i, hero || mode === 'attract') + '</div>');
        elCards.appendChild(wrap);
        const line = document.createElementNS(SVGNS, 'line'); line.setAttribute('class', 'leader-line');
        const dot = document.createElementNS(SVGNS, 'circle'); dot.setAttribute('class', 'leader-dot'); dot.setAttribute('r', '5');
        elLeaders.appendChild(line); elLeaders.appendChild(dot);
        activeCards.push({ idx: i, cardEl: wrap, line: line, dot: dot, ax: null, ay: null });
        usedReps.add(i);
      });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (my !== cardToken) return;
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
        const dx = c.ax - ns.sx, dy = c.ay - ns.sy, len = Math.hypot(dx, dy) || 1, gap = (ns.r || 4) + 5;
        c.line.setAttribute('x1', Math.round(ns.sx + dx / len * gap));
        c.line.setAttribute('y1', Math.round(ns.sy + dy / len * gap));
        c.line.setAttribute('x2', Math.round(c.ax));
        c.line.setAttribute('y2', Math.round(c.ay));
        c.line.style.opacity = '1';
        if (c.idx === loud) { c.dot.style.opacity = '0'; }
        else {
          c.dot.setAttribute('cx', Math.round(ns.sx));
          c.dot.setAttribute('cy', Math.round(ns.sy));
          c.dot.style.opacity = '1';
        }
      }
    }

    function repFor(b, id) {
      // Hook + closer: graph wins the viewport — no covering card.
      if (id === 'intro' || id === 'closer') return [];
      const pts = graph.points(), loud = graph.loudIndex();
      if (!pts.length) return [];
      const idx = pts.map((_, i) => i), eng = (i) => pts[i].en || 0;
      const unused = (arr) => {
        const fresh = arr.filter(i => !usedReps.has(i));
        return fresh.length ? fresh : arr;
      };
      const topByEng = (arr) => unused(arr).slice().sort((a, c) => eng(c) - eng(a))[0];
      const preferOk = (arr) => { const ok = arr.filter(i => pts[i].ok); return ok.length ? ok : arr; };
      // Attract floor: prefer English so the quote reads at a glance.
      const preferEn = (arr) => {
        if (mode !== 'attract') return arr;
        const en = arr.filter(i => (pts[i]._lang || 'English') === 'English');
        return en.length ? en : arr;
      };

      if (id === 'loop') {
        const cc = {}; pts.forEach(p => cc[p.c] = (cc[p.c] || 0) + 1);
        let topC = pts[0].c, tn = 0;
        Object.keys(cc).forEach(k => { if (cc[k] > tn) { tn = cc[k]; topC = +k; } });
        const inC = idx.filter(i => pts[i].c === topC);
        return [topByEng(preferEn(preferOk(inC.length ? inC : idx)))];
      }
      if (id === 'flip') {
        let best = null, bs = -1, bestOk = null, bsOk = -1;
        (b.projection.edges || []).forEach(e => {
          const a = pts[e[0]], z = pts[e[1]]; if (!a || !z || a.p === z.p) return;
          const s = eng(e[0]) + eng(e[1]);
          if (s > bs) { bs = s; best = e; }
          if (a.ok && z.ok && s > bsOk) { bsOk = s; bestOk = e; }
        });
        const e = bestOk || best;
        if (!e) return [topByEng(preferEn(preferOk(idx)))];
        // Attract: one endpoint (English-first). Linger: twin cards.
        if (mode === 'attract') {
          const cand = preferEn(preferOk(e.slice()));
          return [topByEng(cand.length ? cand : e.slice())];
        }
        return [e[0], e[1]];
      }
      if (id === 'twist') {
        const non = idx.filter(i => (pts[i]._lang || 'English') !== 'English');
        const eng2 = idx.filter(i => (pts[i]._lang || 'English') === 'English');
        return [
          non.length ? topByEng(non) : loud,
          eng2.length ? topByEng(eng2) : loud,
        ];
      }
      // turn — prefer English on attract; avoid repeating prior reps
      return [topByEng(preferEn(preferOk(idx))) || loud];
    }

    /* ---------- interaction ---------- */
    function onInteract() {
      paused = true;
      seenPause = true;
      lingerPending = true;
      root.classList.add('is-paused');
      root.classList.add('is-invite');
      elHint.textContent = 'Drag to explore';
      clearTimeout(stepTimer); clearTimeout(copyTimer);
      graph.stop();
      freezeProgress();
      clearTimeout(idleTimer);
      idleTimer = setTimeout(resume, T.IDLE_RESUME);
    }
    function resume() {
      if (!paused) return;
      paused = false;
      root.classList.remove('is-paused');
      elHint.textContent = seenPause ? 'Touch for the full walk' : 'Touch to explore';
      // After explore, play the Tangle linger once before advancing brands.
      if (lingerPending && mode === 'attract') {
        lingerPending = false;
        mode = 'linger';
        seq = buildSeq(brand, 'linger');
        si = 0;
        usedReps = new Set();
        runStep();
        return;
      }
      runStep();
    }

    /* ---------- screen wake lock ---------- */
    let wl = null;
    async function reqWake() { try { if ('wakeLock' in navigator) { wl = await navigator.wakeLock.request('screen'); } } catch (e) { } }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') { reqWake(); if (!paused) runStep(); }
    });
    window.addEventListener('resize', reanchor);
    reqWake();

    startBrand();
  }

  /* ---------- helpers ---------- */
  function brandAttractOk(b) {
    // Multi-platform listening is the booth story — skip single-platform roster
    // entries unless locked with ?only=.
    return Object.keys(b.platforms || {}).length >= 2;
  }
  function kioskPlatforms(src) {
    const out = {};
    Object.keys(src || {}).forEach(k => {
      out[k] = Object.assign({}, src[k]);
      if (KIOSK_COLORS[k]) out[k].color = KIOSK_COLORS[k];
    });
    return out;
  }
  function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  function listOf(a) {
    a = a || [];
    if (a.length <= 1) return a[0] || '';
    if (a.length === 2) return a[0] + ' and ' + a[1];
    return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  }
  function clamp(lo, hi, v) { return v < lo ? lo : v > hi ? hi : v; }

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
