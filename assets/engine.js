/* ============================================================================
   MessyNet — story engine (beat-based)
   Each concept declares an independent `story` (an ordered list of beats).
   The engine renders the beats in sequence, wires the scroll chrome, the
   lazy visualizations and the lead form. No ?c= → the concept hub.
   ========================================================================== */
(function () {
  const MN = window.MN;
  const qs = new URLSearchParams(location.search);
  const DEBUG = qs.get('debug') === '1';
  const app = document.getElementById('app');

  function node(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const $ = (sel, r) => (r || document).querySelector(sel);
  const $$ = (sel, r) => Array.from((r || document).querySelectorAll(sel));

  const state = { concept: null, brand: null, data: null, source: 'sample', fillers: [] };

  /* ========================================================================
     BOOT
     ====================================================================== */
  function boot() {
    if (qs.get('display') && MN.display) return MN.display.start();   // always-on table kiosk
    const slug = qs.get('c');
    if (!slug || !MN.concepts[slug]) return renderHub();
    state.concept = MN.concepts[slug];
    state.brand = qs.get('brand') || state.concept.brand || MN_DATA.default;
    state.data = MN_DATA.brands[state.brand] || MN_DATA.brands[MN_DATA.default];
    renderStory();
    loadLive();
  }

  async function loadLive() {
    setSource(state.source, true);
    try {
      const res = await MN.api.getBrand(state.brand);
      if (res && res.data) { state.data = res.data; state.source = res.source; state.fillers.forEach(f => { try { f(); } catch (e) {} }); }
      setSource(state.source, true);
    } catch (e) { setSource('sample', true); }
    setTimeout(() => setSource(state.source, false), 4200);
  }
  function setSource(src, show) {
    let b = $('.mn-src'); if (!b) { b = node('<div class="mn-src"></div>'); document.body.appendChild(b); }
    b.className = 'mn-src ' + (src === 'live' ? 'live' : 'sample') + ((show || DEBUG) ? ' show' : '');
    b.textContent = src === 'live' ? '● live · MessyNet API' : '○ bundled snapshot · real data, offline-safe';
  }

  /* ========================================================================
     STORY
     ====================================================================== */
  function renderStory() {
    const c = state.concept;
    document.title = c.name + ' · MessyNet';
    app.innerHTML = '';
    app.appendChild(node('<div class="mn-progress"><div class="mn-progress__bar"></div></div>'));
    app.appendChild(node(
      `<div class="mn-topbar" id="topbar">
         <div class="mn-topbar__brand"><span class="mn-topbar__mark">M</span><span class="mn-topbar__name">MessyNet</span></div>
         <div class="mn-topbar__step" id="stepcount">01 / ${String(c.story.length).padStart(2, '0')}</div>
       </div>`));
    const stage = node('<div class="mn-stage" id="stage"></div>');
    app.appendChild(stage);

    c.story.forEach((beat, i) => { const s = renderBeat(beat, c, i); s.dataset.idx = i; stage.appendChild(s); });

    app.appendChild(node(
      `<div class="mn-dock" id="dock">
         <button class="mn-btn" id="dockcta">${esc(c.cta)} <span class="mn-btn__arrow">→</span></button>
         <div class="mn-dock__hint">when it matters to you, you see it</div>
       </div>`));
    $('#dockcta').addEventListener('click', () => scrollToId('step-form'));

    setSource('sample', false);
    observe(stage);
  }

  /* ---------- primitives ---------- */
  function mkStep(surface, id, inner) { return node(`<section class="mn-step mn-step--${surface}" id="${id}">${inner}</section>`); }
  const kick = (t) => t ? `<div class="mn-kicker step-kicker reveal">${esc(t)}</div>` : '';
  function headHTML(head) { const h = String(head || '').replace(/[.]\s*$/, ''); return esc(h).replace(/\n/g, '<br>') + '<span class="volt-stop">.</span>'; }
  function scrollCue() { return `<div class="scroll-cue reveal d5">SCROLL<span></span></div>`; }
  function scrollToId(id) { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  /* ---------- lazy viz registry ---------- */
  function registerViz(section, sel, kind) { section._viz = { sel: sel, kind: kind, done: false }; }
  function initViz(section) {
    const v = section._viz; if (!v) return;
    const host = $(v.sel, section); if (!host || host.clientWidth === 0) return;
    if (v.kind === 'timeline') MN.viz.timeline(host, state.data.timeline);
    else if (v.kind === 'platform') MN.viz.platformBars(host, state.data.platformSplit, state.data.platforms);
    else if (v.kind === 'bloom') MN.viz.bloom(host, state.data.graph, { platforms: state.data.platforms });
    else if (v.kind === 'graph3d') { if (state.data.projection) MN.viz.graph3d(host, state.data.projection, { platforms: state.data.platforms }); else MN.viz.bloom(host, state.data.graph, { platforms: state.data.platforms }); }
    v.done = true;
  }

  /* ========================================================================
     BEAT RENDERERS
     ====================================================================== */
  function renderBeat(beat, c, i) {
    const id = beat.t === 'form' ? 'step-form' : 'beat-' + i;
    const fn = BEATS[beat.t] || BEATS.statement;
    return fn(beat, c, i, id);
  }

  const BEATS = {
    /* a full-screen declarative insight */
    statement(beat, c, i, id) {
      const xl = beat.size === 'xl' ? ' xl' : '';
      return mkStep(beat.surface || 'night', id,
        kick(beat.kicker) +
        `<h2 class="step-lead${xl} reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        scrollCue());
    },

    /* the raw, messy, multilingual noise */
    noise(beat, c, i, id) {
      const s = mkStep(beat.surface || 'deep', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div class="noise-stream reveal d3 mt-s5" id="noise-${i}"></div>` + scrollCue());
      const fill = () => {
        const host = $('#noise-' + i, s); if (!host) return; host.innerHTML = '';
        state.data.noise.slice(0, 7).forEach((m, k) => {
          const p = state.data.platforms[m.plat] || { short: m.plat };
          host.appendChild(node(
            `<div class="noise-msg ${m.sent}" style="animation-delay:${k * 90}ms">
               <div class="noise-msg__meta"><span class="noise-msg__plat">${esc(p.short)}</span><span class="noise-msg__lang">${esc(m.lang)}</span></div>
               <div class="noise-msg__text">${esc(m.text)}</div></div>`));
        });
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* the specimen sheet — big-type stats */
    spec(beat, c, i, id) {
      const s = mkStep(beat.surface || 'day', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>
         <div class="reveal d2 mt-s5" id="spec-${i}" style="border-top:2px solid var(--mn-ink);border-bottom:2px solid var(--mn-ink);padding:18px 0;display:flex;flex-direction:column;gap:16px"></div>
         <div class="mn-mono reveal d3 mt-s4" style="font-size:9px;letter-spacing:.08em;color:var(--mn-day-mist)">${esc(state.data.figuresNote || '')}</div>` + scrollCue());
      const fill = () => {
        const host = $('#spec-' + i, s); if (!host) return;
        host.innerHTML = (Array.isArray(state.data.stats) ? state.data.stats : []).slice(0, 4).map(r =>
          `<div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px">
             <span class="mn-display" style="font-size:clamp(34px,11vw,52px);color:var(--mn-ink)">${esc(r.n)}</span>
             <span class="mn-mono" style="font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--mn-day-mist);text-align:right">${esc(r.label)}</span></div>`).join('');
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* presence vs attention — big-type contrast */
    attentionShare(beat, c, i, id) {
      const s = mkStep(beat.surface || 'day', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div id="att-${i}" class="reveal d3 mt-s5"></div>` + scrollCue());
      const fill = () => {
        const host = $('#att-' + i, s); if (!host) return;
        const a = state.data.attention || { postShare: 0, attentionShare: 0, posts: 0, eng: 0 };
        host.innerHTML =
          `<div style="margin-bottom:22px">
             <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap">
               <span class="mn-display" style="font-size:clamp(44px,15vw,72px);color:var(--mn-ink)">${a.postShare}%</span>
               <span class="mn-mono" style="font-size:11px;letter-spacing:.06em;color:var(--mn-day-mist)">of the posts are about you</span>
             </div>
             <div style="height:4px;border-radius:2px;background:var(--mn-day-line);overflow:hidden;margin-top:10px"><div style="height:100%;width:${a.postShare}%;background:var(--mn-day-line-strong)"></div></div>
           </div>
           <div style="margin-bottom:18px">
             <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap">
               <span class="mn-display" style="font-size:clamp(44px,15vw,72px);color:var(--mn-ink)">${a.attentionShare}%</span>
               <span class="mn-mono" style="font-size:11px;letter-spacing:.06em;color:var(--mn-day-mist)">of the attention is actually yours</span>
             </div>
             <div style="height:4px;border-radius:2px;background:var(--mn-day-line);overflow:hidden;margin-top:10px"><div style="height:100%;width:${a.attentionShare}%;background:var(--mn-deep)"></div></div>
           </div>
           <div class="mn-mono" style="font-size:11px;letter-spacing:.06em;color:var(--mn-day-mist)">The other ${100 - a.attentionShare}% of the engagement is on posts that don’t even tag you.</div>`;
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* stat grid ("we read it") */
    stats(beat, c, i, id) {
      const s = mkStep(beat.surface || 'night', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div class="mn-datacard reveal d3 mt-s5">
           <div class="mn-datacard__head"><span>${esc(state.data.window)} · ${esc(state.data.brand)}</span><span class="mn-datacard__live"><span class="beat"></span> reviewing</span></div>
           <div class="mn-stats" id="stats-${i}"></div>
         </div>` + scrollCue());
      const fill = () => {
        const host = $('#stats-' + i, s); if (!host) return;
        host.innerHTML = (Array.isArray(state.data.stats) ? state.data.stats : []).map(x =>
          `<div class="mn-stat"><div class="mn-stat__n ${x.accent === 'volt' ? 'volt' : (x.accent === 'teal' ? 'teal' : '')}">${esc(x.n)}</div><div class="mn-stat__l">${esc(x.label)}</div></div>`).join('');
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* the shape — sentiment × volume */
    timeline(beat, c, i, id) {
      const s = mkStep(beat.surface || 'night', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div class="mn-datacard reveal d3 mt-s5">
           <div class="mn-datacard__head"><span>Sentiment × volume</span><span>concern · total</span></div>
           <div class="chart-frame" id="tl-${i}" data-viz></div>
           <div class="chart-cap"><span id="tlm-${i}"></span><span>${esc(state.data.timeline.unit)}</span></div>
         </div>` + scrollCue());
      registerViz(s, '#tl-' + i, 'timeline');
      const fill = () => { const mk = (state.data.timeline.days.find(d => d.mark) || {}).mark; const el = $('#tlm-' + i, s); if (el) el.textContent = mk ? '— ' + mk + ' —' : ''; };
      state.fillers.push(fill); fill();
      return s;
    },

    /* the meaning — narrative clusters + share of voice */
    narratives(beat, c, i, id) {
      const s = mkStep(beat.surface || 'night', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div class="narr-list reveal d3 mt-s5" id="narr-${i}"></div>` + scrollCue());
      const fill = () => {
        const host = $('#narr-' + i, s); if (!host) return; host.innerHTML = '';
        const col = { neg: 'var(--mn-neg)', neu: 'var(--mn-neu)', pos: 'var(--mn-pos)' };
        const txt = { neg: 'var(--mn-ice)', neu: 'var(--mn-night)', pos: 'var(--mn-night)' };
        const lbl = { neg: 'CONCERN', neu: 'NEUTRAL', pos: 'POSITIVE' };
        state.data.narratives.forEach(n => {
          const el = node(
            `<div class="narr">
               <span class="narr__glyph" style="background:${col[n.sent]};color:${txt[n.sent]}">${n.share}</span>
               <div class="narr__body"><div class="narr__label">${esc(n.label)}</div><div class="narr__meta"><span style="color:var(--mn-faint)">${lbl[n.sent]}</span> · ${esc(n.sample)}</div></div>
               <span class="narr__bar"><span style="width:${Math.min(100, n.share * 2)}%;background:${col[n.sent]}"></span></span></div>`);
          el.addEventListener('click', () => { const m = $('.narr__meta', el); m.style.whiteSpace = m.style.whiteSpace === 'normal' ? 'nowrap' : 'normal'; });
          host.appendChild(el);
        });
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* share of voice by platform (standalone) */
    platformBars(beat, c, i, id) {
      const s = mkStep(beat.surface || 'night', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div class="mn-datacard reveal d3 mt-s5">
           <div class="mn-datacard__head"><span>Share of voice · by platform</span></div>
           <div id="pf-${i}" data-viz></div>
         </div>` + scrollCue());
      registerViz(s, '#pf-' + i, 'platform');
      return s;
    },

    /* the four tangle behaviours — mini-diagrams + real numbers (throughline) */
    behaviors(beat, c, i, id) {
      const SVG = {
        loops: `<svg viewBox="0 0 56 44" width="56" height="44" fill="none" stroke="var(--mn-teal)" stroke-width="2" stroke-linecap="round"><path d="M42 15 a13 13 0 1 0 3 11"/><path d="M45 26 l-5 -2 M45 26 l-2 5"/></svg>`,
        jumps: `<svg viewBox="0 0 56 44" width="56" height="44" fill="none" stroke="var(--mn-teal)" stroke-width="2" stroke-linecap="round"><path d="M10 30 Q28 3 46 30"/><path d="M46 30 l-5 -2 M46 30 l-1 -5"/><circle cx="10" cy="32" r="3.5" fill="var(--mn-teal)" stroke="none"/><circle cx="46" cy="32" r="3.5" fill="var(--mn-teal)" stroke="none"/></svg>`,
        switches: `<svg viewBox="0 0 56 44" width="56" height="44" fill="none" stroke="var(--mn-teal)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 32 L28 12 L48 32"/><circle cx="8" cy="32" r="3" fill="var(--mn-teal)" stroke="none"/><circle cx="28" cy="12" r="3" fill="var(--mn-teal)" stroke="none"/><circle cx="48" cy="32" r="3" fill="var(--mn-teal)" stroke="none"/></svg>`,
        turns: `<svg viewBox="0 0 56 44" width="56" height="44" fill="none" stroke="var(--mn-teal)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 34 L18 24 L28 30 L40 9 L52 26"/></svg>`,
      };
      const order = [['loops', 'IT LOOPS'], ['jumps', 'IT JUMPS'], ['switches', 'IT SWITCHES'], ['turns', 'IT TURNS']];
      const s = mkStep(beat.surface || 'night', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div class="reveal d3 mt-s5" style="display:flex;flex-direction:column;gap:10px" id="beh-${i}"></div>` +
        `<div class="mn-mono reveal d4" style="font-size:10px;letter-spacing:.06em;color:var(--mn-faint);margin-top:12px">${esc(beat.foot || 'All four, live in one brand — Bioré, last 90 days.')}</div>` +
        scrollCue());
      const fill = () => {
        const host = $('#beh-' + i, s); if (!host) return; host.innerHTML = '';
        const B = state.data.behaviors || {};
        order.forEach(([key, title]) => {
          const b = B[key] || {};
          host.appendChild(node(
            `<div style="display:flex;gap:14px;align-items:center;border:1px solid var(--mn-border);border-radius:10px;background:var(--mn-card);padding:14px">
               <div style="flex:none;width:56px;height:44px">${SVG[key]}</div>
               <div style="flex:1;min-width:0">
                 <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><span class="mn-mono" style="color:var(--mn-teal);font-size:12px;font-weight:600;letter-spacing:.1em">${title}</span><span class="mn-mono" style="font-size:10px;color:var(--mn-ice)">${esc(b.label || '')}</span></div>
                 <div style="font-size:13px;line-height:1.45;color:var(--mn-body);margin-top:4px">${esc(b.note || '')}</div>
                 <div class="mn-mono" style="font-size:10px;color:var(--mn-mist);margin-top:5px">${esc(b.metric || '')}</div>
               </div></div>`));
        });
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* ranked creators by reach */
    amplifiers(beat, c, i, id) {
      const s = mkStep(beat.surface || 'night', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div id="amp-${i}" class="reveal d3 mt-s5"></div>` + scrollCue());
      const fill = () => {
        const host = $('#amp-' + i, s); if (!host) return;
        const rows = Array.isArray(state.data.amplifiers) ? state.data.amplifiers : [];
        const maxReach = Math.max(1, ...rows.map(r => r.reach || 0));
        host.innerHTML = rows.map((r, k) => {
          const platLabel = (state.data.platforms[r.plat] || {}).label || r.plat;
          const pct = Math.round((r.reach / maxReach) * 100);
          const rank = String(k + 1).padStart(2, '0');
          return `<div style="display:flex;align-items:center;gap:12px;border:1px solid var(--mn-border);border-radius:10px;background:var(--mn-card);padding:12px 14px;margin-bottom:8px">
               <span class="mn-mono" style="flex:none;font-size:12px;letter-spacing:.1em;color:var(--mn-teal);font-weight:600">${rank}</span>
               <div style="flex:1;min-width:0">
                 <div style="font-weight:700;color:var(--mn-heading);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.handle)}</div>
                 <div class="mn-mono" style="font-size:10px;letter-spacing:.06em;color:var(--mn-mist);margin-top:3px">${esc(platLabel)} · ${r.posts} posts · ${(r.eng || 0).toLocaleString()} engagements</div>
               </div>
               <div style="flex:none;width:72px">
                 <div style="height:6px;border-radius:3px;background:var(--mn-wire);overflow:hidden"><div style="height:100%;width:${pct}%;background:var(--mn-teal);border-radius:3px"></div></div>
                 <div class="mn-mono" style="font-size:9px;letter-spacing:.04em;color:var(--mn-mist);margin-top:4px;text-align:right">reach ${(r.reach || 0).toLocaleString()}</div>
               </div>
             </div>`;
        }).join('');
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* burst early-warning score + sigma bars */
    earlyWarning(beat, c, i, id) {
      const s = mkStep(beat.surface || 'night', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div id="ew-${i}" class="reveal d3 mt-s5"></div>` + scrollCue());
      const fill = () => {
        const host = $('#ew-' + i, s); if (!host) return;
        const ew = state.data.earlyWarning || { score: 0, sentimentDelta: 0, bursts: [] };
        const bursts = Array.isArray(ew.bursts) ? ew.bursts : [];
        const maxSigma = Math.max(1, ...bursts.map(b => b.sigma || 0));
        const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const fmt = (iso) => {
          const p = String(iso || '').split('-');
          if (p.length < 3) return iso || '';
          return MON[(+p[1]) - 1] + ' ' + (+p[2]);
        };
        const delta = ew.sentimentDelta;
        const deltaStr = (delta > 0 ? '+' : '') + delta;
        host.innerHTML =
          `<div class="mn-mono" style="font-size:10px;letter-spacing:.08em;color:var(--mn-mist);margin-bottom:14px">EARLY-WARNING SCORE ${esc(String(ew.score))} · SENTIMENT Δ ${esc(String(deltaStr))}</div>` +
          bursts.map((b, k) => {
            const pct = Math.round((b.sigma / maxSigma) * 100);
            const fillC = k === 0 ? 'var(--mn-volt)' : 'var(--mn-teal)';
            return `<div style="display:grid;grid-template-columns:52px 1fr 40px;align-items:center;gap:10px;margin-bottom:10px">
               <span class="mn-mono" style="font-size:11px;letter-spacing:.06em;color:var(--mn-mist)">${esc(fmt(b.date))}</span>
               <div style="height:8px;border-radius:4px;background:var(--mn-wire);overflow:hidden"><div style="height:100%;width:${pct}%;background:${fillC};border-radius:4px"></div></div>
               <span class="mn-mono" style="font-size:11px;letter-spacing:.04em;color:var(--mn-ice);text-align:right">${b.sigma}σ</span>
             </div>`;
          }).join('') +
          `<div class="mn-mono" style="font-size:9px;letter-spacing:.06em;color:var(--mn-faint);margin-top:8px">σ = multiples of a normal day. Flagged as they formed.</div>`;
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* brand share vs engagement share gap */
    voiceGap(beat, c, i, id) {
      const s = mkStep(beat.surface || 'night', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div id="vg-${i}" class="reveal d3 mt-s5"></div>` + scrollCue());
      const fill = () => {
        const host = $('#vg-' + i, s); if (!host) return;
        const rows = Array.isArray(state.data.voiceGap) ? state.data.voiceGap.slice(0, 3) : [];
        host.innerHTML = rows.map(r => {
          const postPct = Math.round(r.brandShare * 100) + '%';
          const earnN = r.engShare * 100;
          const earnPct = (earnN < 10 ? earnN.toFixed(1) : Math.round(earnN)) + '%';
          return `<div style="border:1px solid var(--mn-border);border-radius:10px;background:var(--mn-card);padding:12px 14px;margin-bottom:8px">
               <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:10px">
                 <span style="font-weight:700;color:var(--mn-heading)">${esc(r.label)}</span>
                 <span class="mn-mono" style="font-size:10px;letter-spacing:.06em;color:var(--mn-mist)">${(r.eng || 0).toLocaleString()} eng</span>
               </div>
               <div style="display:grid;grid-template-columns:96px 1fr 44px;align-items:center;gap:8px;margin-bottom:6px">
                 <span class="mn-mono" style="font-size:10px;letter-spacing:.06em;color:var(--mn-mist)">you post</span>
                 <div style="height:8px;border-radius:4px;background:var(--mn-wire);overflow:hidden"><div style="height:100%;width:${r.brandShare * 100}%;background:var(--mn-mist);border-radius:4px"></div></div>
                 <span class="mn-mono" style="font-size:11px;letter-spacing:.04em;color:var(--mn-ice);text-align:right">${postPct}</span>
               </div>
               <div style="display:grid;grid-template-columns:96px 1fr 44px;align-items:center;gap:8px">
                 <span class="mn-mono" style="font-size:10px;letter-spacing:.06em;color:var(--mn-mist)">you earn</span>
                 <div style="height:8px;border-radius:4px;background:var(--mn-wire);overflow:hidden"><div style="height:100%;width:${r.engShare * 100}%;background:var(--mn-teal);border-radius:4px"></div></div>
                 <span class="mn-mono" style="font-size:11px;letter-spacing:.04em;color:var(--mn-ice);text-align:right">${earnPct}</span>
               </div>
             </div>`;
        }).join('');
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* vanity vs depth engagement split */
    deepEngagement(beat, c, i, id) {
      const s = mkStep(beat.surface || 'night', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div id="de-${i}" class="reveal d3 mt-s5"></div>` + scrollCue());
      const fill = () => {
        const host = $('#de-' + i, s); if (!host) return;
        const rows = Array.isArray(state.data.deepEngagement) ? state.data.deepEngagement : [];
        host.innerHTML = rows.map(r => {
          const platLabel = (state.data.platforms[r.platform] || {}).label || r.platform;
          const vanity = Math.round(r.vanityPct * 100);
          const depth = Math.round(r.depthPct * 100);
          return `<div style="margin-bottom:16px">
               <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:8px">
                 <span style="font-weight:700;color:var(--mn-heading)">${esc(platLabel)}</span>
                 <span class="mn-mono" style="font-size:10px;letter-spacing:.06em;color:var(--mn-mist)">${r.posts} posts</span>
               </div>
               <div style="display:flex;height:14px;overflow:hidden;border-radius:5px">
                 <div style="width:${r.vanityPct * 100}%;background:var(--mn-faint)"></div>
                 <div style="width:${r.depthPct * 100}%;background:var(--mn-teal)"></div>
               </div>
               <div class="mn-mono" style="display:flex;justify-content:space-between;font-size:10px;letter-spacing:.06em;margin-top:6px">
                 <span style="color:var(--mn-mist)">${vanity}% vanity (likes)</span>
                 <span style="color:var(--mn-ice)">${depth}% depth (comments · saves)</span>
               </div>
             </div>`;
        }).join('');
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* the 3D graph (with optional tangle behaviour modes) */
    graph3d(beat, c, i, id) {
      const hasProj = !!(state.data.projection && state.data.projection.points && state.data.projection.points.length);
      const s = mkStep(beat.surface || 'deep', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div class="viz-holder reveal d3 mt-s5"><div id="g3d-${i}"></div><div class="viz-hint">${hasProj ? 'drag · tap' : 'tap a node'}</div><div class="viz-legend" id="g3dl-${i}"></div></div>` +
        (beat.modes && hasProj
          ? `<div class="chip-row reveal d4" id="modes-${i}" style="margin-top:14px">
               <button class="chip on" data-m="">Whole</button>
               <button class="chip" data-m="loops">It loops</button>
               <button class="chip" data-m="jumps">It jumps</button>
               <button class="chip" data-m="switches">It switches</button>
               <button class="chip" data-m="turns">It turns</button>
             </div>
             <p class="step-body reveal d4" id="desc-${i}" style="margin-top:12px;min-height:46px;font-size:14px"></p>`
          : `<div class="chart-cap reveal d4"><span id="g3dcap-${i}">semantic clusters · 3D layout</span><span id="g3dcnt-${i}"></span></div>`) +
        scrollCue());

      // custom viz init (so we can capture the api for modes)
      s._viz = { done: false, custom: true };
      s._initViz = () => {
        const host = $('#g3d-' + i, s); if (!host || host.clientWidth === 0) return;
        let api = null;
        if (hasProj) api = MN.viz.graph3d(host, state.data.projection, { platforms: state.data.platforms, colorBy: beat.colorBy });
        else MN.viz.bloom(host, state.data.graph, { platforms: state.data.platforms });
        const B = state.data.behaviors || {};
        const bd = (k, pre) => B[k] ? (pre + (B[k].label ? B[k].label + ' — ' : '') + B[k].metric + '. ' + B[k].note) : '';
        const desc = beat.desc || {
          '': 'The whole conversation, placed by meaning — posts that talk alike sit together.',
          loops: bd('loops', 'IT LOOPS · ') || 'IT LOOPS — the cluster the conversation keeps returning to.',
          jumps: bd('jumps', 'IT JUMPS · ') || 'IT JUMPS — the links that cross from one platform to another.',
          switches: bd('switches', 'IT SWITCHES · ') || 'IT SWITCHES — the posts that change language mid-thread.',
          turns: bd('turns', 'IT TURNS · ') || 'IT TURNS — the loudest posts, where the mood moves.',
        };
        const dEl = $('#desc-' + i, s); if (dEl) dEl.textContent = desc[''];
        const modes = $('#modes-' + i, s);
        if (modes && api) modes.addEventListener('click', (e) => {
          const b = e.target.closest('.chip'); if (!b) return;
          $$('.chip', modes).forEach(x => x.classList.remove('on')); b.classList.add('on');
          const m = b.dataset.m || ''; api.setMode(m || null);
          if (dEl) dEl.textContent = desc[m] || desc[''];
        });
        s._viz.done = true;
      };
      const fill = () => {
        const lg = $('#g3dl-' + i, s); if (!lg) return; lg.innerHTML = '';
        if (hasProj && beat.colorBy === 'platform') {
          const used = new Set(state.data.projection.points.map(p => p.p));
          Object.keys(state.data.platforms).filter(k => used.has(k)).forEach(k => { const p = state.data.platforms[k]; lg.appendChild(node(`<span><i style="background:${p.color}"></i>${esc(p.label)}</span>`)); });
          const cnt = $('#g3dcnt-' + i, s); if (cnt) cnt.textContent = state.data.projection.points.length + ' posts · ' + (state.data.projection.edges || []).length + ' links';
        } else if (hasProj) {
          const pal = MN.viz.CLUSTER_PAL || [];
          (state.data.projection.clusters || []).forEach(cl => {
            const cc = pal[((cl.ci != null ? cl.ci : cl.id) % pal.length + pal.length) % pal.length];
            lg.appendChild(node(`<span><i style="background:${cc}"></i>${esc((cl.label || '').replace(/^[^·]*·\s*/, ''))}</span>`));
          });
          const cnt = $('#g3dcnt-' + i, s); if (cnt) cnt.textContent = state.data.projection.points.length + ' posts · ' + (state.data.projection.edges || []).length + ' links';
        } else {
          const used = new Set((state.data.graph.nodes || []).map(n => n.plat));
          Object.keys(state.data.platforms).filter(k => used.has(k)).forEach(k => { const p = state.data.platforms[k]; lg.appendChild(node(`<span><i style="background:${p.color}"></i>${esc(p.label)}</span>`)); });
        }
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* the signal — the brief that reaches you */
    signal(beat, c, i, id) {
      const s = mkStep(beat.surface || 'night', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div class="signal-card reveal d3 mt-s5" id="sig-${i}"></div>` +
        (beat.foot ? `<p class="step-body reveal d4 mt-s4" style="font-style:italic;color:var(--mn-mist)">“${esc(beat.foot)}”</p>` : '') +
        scrollCue());
      const fill = () => {
        const host = $('#sig-' + i, s); if (!host) return; const sg = state.data.signal;
        host.innerHTML =
          `<div class="signal-card__tag">◆ ${esc(sg.tag)}</div>
           <div class="signal-card__title">${esc(sg.title)}</div>
           <div class="signal-card__body">${esc(sg.body)}</div>
           <div class="signal-card__body" style="margin-top:10px;color:var(--mn-ice)"><strong style="color:var(--mn-teal)">Recommend →</strong> ${esc(sg.recommend)}</div>
           <div class="signal-card__foot">${sg.meta.map(m => '<span>' + esc(m) + '</span>').join('')}</div>`;
      };
      state.fillers.push(fill); fill();
      return s;
    },

    /* the split day/night toggle */
    splitToggle(beat, c, i, id) {
      const s = mkStep(beat.surface || 'deep', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div class="reveal d3 mt-s5" style="border:1px solid var(--mn-border);border-radius:12px;overflow:hidden">
           <div id="split-panel-${i}" style="min-height:210px;position:relative"></div>
           <div style="display:flex;border-top:1px solid var(--mn-border)">
             <button class="split-toggle on" data-m="night" style="flex:1;padding:12px;font-family:var(--mn-font-mono);font-size:11px;letter-spacing:.1em">🌙 WHILE YOU SLEPT</button>
             <button class="split-toggle" data-m="day" style="flex:1;padding:12px;font-family:var(--mn-font-mono);font-size:11px;letter-spacing:.1em">☀️ YOUR MORNING</button>
           </div>
         </div>` + scrollCue());
      const render = (m) => {
        const p = $('#split-panel-' + i, s); if (!p) return;
        if (m === 'night') {
          p.style.background = 'var(--mn-panel)';
          p.innerHTML = `<div style="padding:18px"><div class="mn-mono" style="font-size:10px;color:var(--mn-teal);letter-spacing:.12em;margin-bottom:10px">02:14 — 06:59 · INGESTION NEVER CLOCKS OUT</div>
            <div class="noise-stream">${state.data.noise.slice(0, 4).map((mm, k) => { const pl = state.data.platforms[mm.plat] || {}; return `<div class="noise-msg ${mm.sent}" style="animation-delay:${k * 80}ms"><div class="noise-msg__meta"><span class="noise-msg__plat">${esc(pl.short || mm.plat)}</span><span class="noise-msg__lang">${esc(mm.lang)}</span></div><div class="noise-msg__text">${esc(mm.text)}</div></div>`; }).join('')}</div>
            <div class="mn-mono" style="font-size:9px;color:var(--mn-mist);margin-top:10px">the overnight noise · guardrails deciding what crosses over →</div></div>`;
        } else {
          p.style.background = 'var(--mn-day)';
          const sg = state.data.signal;
          p.innerHTML = `<div style="padding:18px"><div class="mn-mono" style="font-size:10px;color:var(--mn-deep);letter-spacing:.12em;margin-bottom:10px">07:30 — ONE THING REACHED YOUR PHONE</div>
            <div style="background:#fff;border:1px solid var(--mn-day-line-strong);border-left:3px solid var(--mn-volt);border-radius:8px;padding:14px">
              <div class="mn-mono" style="font-size:9px;letter-spacing:.14em;color:var(--mn-deep);text-transform:uppercase;margin-bottom:6px">◆ priority signal</div>
              <div style="font-family:var(--mn-font-display);font-weight:700;font-size:16px;color:var(--mn-ink);line-height:1.2;margin-bottom:6px">${esc(sg.title)}</div>
              <div style="font-size:13px;color:var(--mn-ink-body);line-height:1.5">If it woke you, it earned it.</div></div>
            <div class="mn-mono" style="font-size:9px;color:var(--mn-day-mist);margin-top:10px">everything else waited for the brief.</div></div>`;
        }
      };
      injectOnce('split-toggle-css', '.split-toggle{color:var(--mn-mist);background:transparent;transition:all .2s;cursor:pointer}.split-toggle.on{background:var(--mn-card);color:var(--mn-heading)}.split-toggle+.split-toggle{border-left:1px solid var(--mn-border)}');
      s.addEventListener('click', (e) => { const b = e.target.closest('.split-toggle'); if (!b) return; $$('.split-toggle', s).forEach(x => x.classList.remove('on')); b.classList.add('on'); render(b.dataset.m); });
      requestAnimationFrame(() => render('night'));
      return s;
    },

    /* the last-mile route map (interactive) */
    lastmileMap(beat, c, i, id) {
      const s = mkStep(beat.surface || 'deep', id,
        kick(beat.kicker) +
        `<h2 class="step-lead reveal d1">${headHTML(beat.head)}</h2>` +
        (beat.body ? `<p class="step-body reveal d2">${esc(beat.body)}</p>` : '') +
        `<div class="viz-holder reveal d3 mt-s5" style="background:var(--mn-abyss)"><svg id="lm-${i}" viewBox="0 0 340 300" width="100%" height="300"></svg></div>
         <div class="mn-mono reveal d4" style="font-size:11px;color:var(--mn-mist);margin-top:12px;text-align:center" id="lmc-${i}">6 streets live · one feed back to you</div>` + scrollCue());
      requestAnimationFrame(() => buildLastMile($('#lm-' + i, s), $('#lmc-' + i, s)));
      return s;
    },

    /* the lead form */
    form(beat, c, i, id) {
      const markets = ['Philippines', 'Indonesia', 'Thailand', 'Vietnam', 'India', 'Singapore', 'Japan', 'Other APAC'];
      const s = mkStep(beat.surface || 'day', id,
        kick('Book the conversation · ' + esc(c.name)) +
        `<h2 class="step-lead reveal d1">${esc(c.cta)}<span class="volt-stop">.</span></h2>
         ${beat.payoff ? '<p class="step-body reveal d2" style="font-weight:700;color:var(--mn-ink);font-size:17px">' + esc(beat.payoff) + '</p>' : ''}
         <p class="step-body reveal d2">Tell us what you’re tracking and where. We’ll set up a follow-up call to walk through exactly this — on your brand, your markets.</p>
         <form class="mn-form reveal d3" id="lead-form" novalidate>
           <div class="mn-field"><label>Name</label><input name="name" autocomplete="name" required placeholder="Your name"></div>
           <div class="mn-field two"><div><label>Company</label><input name="company" autocomplete="organization" placeholder="Company"></div><div><label>Role</label><input name="role" autocomplete="organization-title" placeholder="Role"></div></div>
           <div class="mn-field"><label>Work email</label><input name="email" type="email" autocomplete="email" required placeholder="you@company.com"></div>
           <div class="mn-field"><label>Market of interest</label><div class="mn-select-wrap"><select name="market" id="lead-market">${markets.map(m => `<option>${esc(m)}</option>`).join('')}</select></div></div>
           <div class="mn-field"><label>What are you tracking?</label><textarea name="tracking" placeholder="A brand, a risk, a launch, a market your tools can’t see…"></textarea></div>
           <label class="mn-form__consent"><input type="checkbox" name="consent" required><span>I’d like MessyNet to contact me about a demo. We’ll only use these details to set up the call.</span></label>
           <div class="mn-form__status" id="form-status"></div>
           <button type="submit" class="mn-btn" id="form-submit">${esc(c.cta)} <span class="mn-btn__arrow">→</span></button>
           <div class="center mn-mono" style="font-size:10px;letter-spacing:.1em;color:var(--mn-day-mist);margin-top:4px">messy.network · hello@messy.network</div>
         </form>`);
      requestAnimationFrame(() => wireForm(s, c));
      return s;
    },
  };

  function wireForm(s, c) {
    const form = $('#lead-form', s), status = $('#form-status', s), btn = $('#form-submit', s);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      if (!data.name || !data.email) { status.className = 'mn-form__status err'; status.textContent = 'Name and email, please.'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) { status.className = 'mn-form__status err'; status.textContent = 'That email looks off.'; return; }
      if (!form.consent.checked) { status.className = 'mn-form__status err'; status.textContent = 'Please tick consent so we can reach you.'; return; }
      btn.disabled = true; btn.style.opacity = .6; status.className = 'mn-form__status'; status.textContent = 'Sending…';
      data.concept = c.name; data.brand_demo = state.brand;
      const res = await MN.api.submitLead(data);
      form.innerHTML =
        `<div class="form-success">
           <div class="form-success__check"><svg viewBox="0 0 24 24" fill="none" stroke="#F5F2E9" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></div>
           <h3 class="mn-display" style="font-size:26px;color:var(--mn-ink);margin-bottom:8px">You’re on our map<span class="volt-stop">.</span></h3>
           <p style="font-size:15px;color:var(--mn-ink-body);line-height:1.55;max-width:32ch;margin:0 auto">Thanks${data.name ? ', ' + esc(String(data.name).split(' ')[0]) : ''}. We’ll be in touch to set up your call — and we’ll bring ${esc(state.data.brand)}, or your brand, read the MessyNet way.</p>
           <div class="mn-mono" style="font-size:10px;letter-spacing:.1em;color:var(--mn-day-mist);margin-top:18px">${res.delivered ? 'sent · hello@messy.network' : 'saved · we’ll sync when you’re back online'}</div>
         </div>`;
      $('.mn-progress__bar').style.width = '100%';
    });
  }

  /* ========================================================================
     SCROLL OBSERVER
     ====================================================================== */
  function observe(stage) {
    const steps = $$('.mn-step', stage), total = steps.length;
    const bar = $('.mn-progress__bar'), counter = $('#stepcount'), topbar = $('#topbar'), dock = $('#dock');
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const idx = +e.target.dataset.idx;
        bar.style.width = ((idx + 1) / total * 100) + '%';
        counter.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
        topbar.classList.toggle('on-day', e.target.classList.contains('mn-step--day'));
        dock.classList.toggle('show', idx >= 1 && idx < total - 1);
        $$('.reveal', e.target).forEach(r => r.classList.add('in'));
        if (e.target._viz && !e.target._viz.done) { if (e.target._viz.custom) e.target._initViz(); else initViz(e.target); }
      });
    }, { threshold: 0.55 });
    steps.forEach(s => io.observe(s));
    setTimeout(() => $$('.reveal', steps[0]).forEach(r => r.classList.add('in')), 60);
  }

  /* ========================================================================
     HOOKS
     ====================================================================== */
  const HOOKS = {
    specimen(c) {
      return mkStep('deep', 'beat-0',
        `<div class="mn-kicker step-kicker reveal" style="color:var(--mn-teal)">${esc(c.kicker)} · Meltwater Summit 2026</div>
         <div class="reveal d1" style="margin:10px 0 18px">
           ${c.hookHead.map(w => `<div class="mn-display" style="font-size:clamp(48px,17vw,86px);line-height:.92;color:transparent;-webkit-text-stroke:2px var(--mn-heading);letter-spacing:-.02em">${esc(w)}</div>`).join('')}
           <div class="mn-display" style="font-size:clamp(48px,17vw,86px);line-height:.92;color:var(--mn-volt)">.</div>
         </div>
         <p class="step-body reveal d2">${esc(c.hookSub)}</p>${hookStart()}`);
    },
    split(c) {
      const s = mkStep('deep', 'beat-0',
        `<div class="mn-kicker step-kicker reveal" style="color:var(--mn-teal)">${esc(c.kicker)} · Meltwater Summit 2026</div>
         <div class="split-cut reveal d1" id="split-cut">
           <div class="split-half night"><span class="split-tag">02:14 · while you slept</span><span class="split-word">NIGHT</span></div>
           <div class="split-half day"><span class="split-tag">07:30 · you, unbothered</span><span class="split-word">DAY</span></div>
           <div class="split-line"></div>
         </div>
         <h2 class="step-lead reveal d2" style="margin-top:20px">${c.hookHead.map(esc).join('<br>')}<span class="volt-stop">.</span></h2>
         <p class="step-body reveal d3">${esc(c.hookSub)}</p>${hookStart()}`);
      injectOnce('split-css', `
        .split-cut{position:relative;height:190px;border-radius:12px;overflow:hidden;border:1px solid var(--mn-border);display:flex}
        .split-half{flex:1;display:flex;flex-direction:column;justify-content:flex-end;padding:14px;position:relative}
        .split-half.night{background:var(--mn-panel)} .split-half.day{background:var(--mn-day)}
        .split-word{font-family:var(--mn-font-display);font-weight:700;font-size:34px;letter-spacing:.02em}
        .split-half.night .split-word{color:var(--mn-heading)} .split-half.day .split-word{color:var(--mn-ink)}
        .split-tag{font-family:var(--mn-font-mono);font-size:9px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:auto}
        .split-half.night .split-tag{color:var(--mn-teal)} .split-half.day .split-tag{color:var(--mn-day-mist)}
        .split-line{position:absolute;top:0;bottom:0;left:50%;width:2px;background:var(--mn-volt)}`);
      return s;
    },
    tangle(c) {
      const s = mkStep('deep', 'beat-0',
        `<div class="mn-kicker step-kicker reveal" style="color:var(--mn-teal)">${esc(c.kicker)} · Meltwater Summit 2026</div>
         <div class="reveal d1" style="margin:8px 0 6px"><svg id="tangle-svg" viewBox="0 0 320 150" width="100%" height="150" style="overflow:visible"></svg></div>
         <h2 class="step-lead reveal d2">${c.hookHead.map(esc).join('<br>')}<span class="volt-stop">.</span></h2>
         <p class="step-body reveal d3">${esc(c.hookSub)}</p>${hookStart()}`);
      requestAnimationFrame(() => drawTangle($('#tangle-svg', s)));
      return s;
    },
    lastmile(c) {
      const s = mkStep('deep', 'beat-0',
        `<div class="mn-kicker step-kicker reveal" style="color:var(--mn-teal)">${esc(c.kicker)} · Meltwater Summit 2026</div>
         <div class="reveal d1" style="margin:8px 0"><svg id="map-hook" viewBox="0 0 320 180" width="100%" height="180"></svg></div>
         <h2 class="step-lead reveal d2">${c.hookHead.map(esc).join('<br>')}<span class="volt-stop">.</span></h2>
         <p class="step-body reveal d3">${esc(c.hookSub)}</p>${hookStart()}`);
      requestAnimationFrame(() => drawMapHook($('#map-hook', s)));
      return s;
    },
  };
  function hookStart() { return `<div class="reveal d4" style="margin-top:26px"><button class="mn-btn mn-btn--ghost" onclick="this.closest('.mn-step').nextElementSibling.scrollIntoView({behavior:'smooth'})">Begin the story <span class="mn-btn__arrow">↓</span></button></div>`; }

  // hook is rendered as a beat
  BEATS.hook = function (beat, c) { return (HOOKS[c.hook] || HOOKS.specimen)(c); };

  /* ---------- hook / map drawing ---------- */
  function drawTangle(svg) {
    if (!svg) return; const NS = 'http://www.w3.org/2000/svg';
    const tangle = 'M10,75 C60,10 90,140 130,80 C160,40 150,120 190,90 C230,60 210,10 250,75 C275,110 300,50 310,75';
    const clean = 'M10,75 C40,74 70,76 100,75 C130,74 160,76 190,75 C220,74 250,76 280,75 C295,75 305,75 310,75';
    const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'var(--mn-teal)'); p.setAttribute('stroke-width', '2.5'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('d', tangle); svg.appendChild(p);
    const dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', '5'); dot.setAttribute('fill', 'var(--mn-volt)'); dot.setAttribute('cx', '310'); dot.setAttribute('cy', '75'); svg.appendChild(dot);
    const nb = clean.match(/-?\d+\.?\d*/g).map(Number);
    const lerp = (k) => { let i = 0; return tangle.replace(/-?\d+\.?\d*/g, (m) => { const av = parseFloat(m); const bv = nb[i] != null ? nb[i] : av; i++; return (av + (bv - av) * k).toFixed(1); }); };
    const t0 = performance.now(); let vis = true, run = false;
    function loop(now) { if (!svg.isConnected || !vis) { run = false; return; } let k = ((now - t0) % 4600) / 4600; k = k < .5 ? k * 2 : 1 - (k - .5) * 2; const e = k * k * (3 - 2 * k); p.setAttribute('d', lerp(e)); requestAnimationFrame(loop); }
    try { new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !run) { run = true; requestAnimationFrame(loop); } }, { threshold: 0 }).observe(svg); } catch (e) {}
    run = true; requestAnimationFrame(loop);
  }
  function drawMapHook(svg) {
    if (!svg) return; const NS = 'http://www.w3.org/2000/svg';
    const add = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; };
    add('path', { d: 'M0,150 C80,150 120,120 160,110 C210,98 240,96 320,80', fill: 'none', stroke: 'var(--mn-heading)', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .85 });
    add('circle', { cx: 160, cy: 110, r: 9, fill: 'var(--mn-teal)' });
    add('text', { x: 150, y: 132, 'font-family': 'monospace', 'font-size': 9, fill: 'var(--mn-mist)' }).textContent = 'DEPOT';
    const streets = [[160, 110, 60, 40], [160, 110, 90, 60], [160, 110, 120, 30], [160, 110, 220, 45], [160, 110, 250, 70], [160, 110, 280, 30]];
    streets.forEach((st, i) => {
      add('path', { d: `M${st[0]},${st[1]} L${st[2]},${st[3]}`, stroke: 'var(--mn-teal)', 'stroke-width': 1.4, 'stroke-dasharray': '3 3', opacity: 0, style: `animation:dash 2s ${i * .15}s forwards` });
      add('circle', { cx: st[2], cy: st[3], r: 3.5, fill: 'var(--mn-teal)', opacity: 0, style: `animation:fadein .5s ${.4 + i * .15}s forwards` });
    });
    injectOnce('map-css', '@keyframes dash{to{opacity:.9}}@keyframes fadein{to{opacity:1}}');
  }
  function buildLastMile(svg, countEl) {
    if (!svg) return; const NS = 'http://www.w3.org/2000/svg';
    const add = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e; };
    add('path', { d: 'M-5,250 C80,250 130,210 170,180', fill: 'none', stroke: 'var(--mn-heading)', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .85 });
    add('text', { x: 8, y: 268, 'font-family': 'monospace', 'font-size': 9, fill: 'var(--mn-mist)' }, 'MELTWATER TRUNK RD');
    add('circle', { cx: 170, cy: 180, r: 11, fill: 'var(--mn-volt)' });
    add('text', { x: 186, y: 184, 'font-family': 'monospace', 'font-size': 9, fill: 'var(--mn-ice)' }, 'DEPOT · one feed');
    const streets = [
      { x: 90, y: 90, l: 'Messaging group' }, { x: 150, y: 50, l: 'Super-app reviews' }, { x: 240, y: 70, l: 'Vernacular forum' },
      { x: 280, y: 130, l: 'Community page' }, { x: 250, y: 210, l: 'Comment threads' }, { x: 120, y: 150, l: 'Short video' },
    ];
    const on = new Set(streets.map((_, i) => i));
    streets.forEach((st, i) => {
      const pth = add('path', { d: `M170,180 L${st.x},${st.y}`, stroke: 'var(--mn-teal)', 'stroke-width': 1.6, 'stroke-dasharray': '3 3', opacity: .9, style: 'cursor:pointer', 'pointer-events': 'stroke' });
      const dot = add('circle', { cx: st.x, cy: st.y, r: 5, fill: 'var(--mn-teal)', style: 'cursor:pointer' });
      const lbl = add('text', { x: st.x, y: st.y - 9, 'font-family': 'monospace', 'font-size': 8, fill: 'var(--mn-mist)', 'text-anchor': 'middle' }, st.l);
      const toggle = () => {
        if (on.has(i)) { on.delete(i); pth.setAttribute('opacity', .15); dot.setAttribute('fill', 'var(--mn-wire)'); lbl.setAttribute('opacity', .3); }
        else { on.add(i); pth.setAttribute('opacity', .9); dot.setAttribute('fill', 'var(--mn-teal)'); lbl.setAttribute('opacity', 1); }
        countEl.textContent = on.size + (on.size === 1 ? ' street live · ' : ' streets live · ') + 'one feed back to you';
      };
      dot.addEventListener('click', toggle); pth.addEventListener('click', toggle);
    });
  }

  /* ========================================================================
     HUB
     ====================================================================== */
  function renderHub() {
    document.title = 'MessyNet · Summit 2026';
    const C = MN.concepts;
    app.innerHTML =
      `<div class="hub">
         <div class="hub__brand"><span class="hub__mark">M</span><span class="mn-mono" style="font-size:12px;letter-spacing:.1em;color:var(--mn-day-mist)">MessyNet · Meltwater Summit 2026</span></div>
         <h1 class="hub__title">Read the noise.<br>Keep the signal<span class="volt-stop">.</span></h1>
         <p class="hub__sub">Consumer-behaviour intelligence from the noisy parts of the internet — APAC markets, APAC languages. Four ways in, one for each audience. Pick one.</p>
         <div class="hub__index">Four concepts · scan or tap</div>
         <div class="hub__grid">
           ${C._order.map(slug => { const c = C[slug]; return `<a class="hub-card" href="?c=${slug}">
             <span class="hub-card__n">${c.index}</span>
             <span class="hub-card__b"><span class="hub-card__t">${esc(c.name)}</span><span class="hub-card__d">${esc(C._blurb[slug])}</span></span>
             <span class="hub-card__go">→</span></a>`; }).join('')}
         </div>
         <div class="hub__foot">messy.network · hello@messy.network</div>
       </div>`;
  }

  function injectOnce(id, css) { if (document.getElementById(id)) return; const st = document.createElement('style'); st.id = id; st.textContent = css; document.head.appendChild(st); }

  document.addEventListener('DOMContentLoaded', boot);
  if (document.readyState !== 'loading') boot();
})();
