/* ============================================================================
   MessyNet — data access layer
   Live-first (analytics API at localhost:8790) with the real bundled snapshot
   as offline fallback. The bundled Bioré dataset was itself generated from the
   live API, so offline and online tell the same true story.
     ?api=https://analytics.host   override the API base
     ?src=sample                   force bundled data (kiosk / no-wifi)
   Live flow: GET /brands/{requester} (cached full analysis) — or POST /analyze
   {requester,days,fast,limit} → poll /jobs/{id} → GET /brands/{requester} —
   then transformAnalysis() maps the real sections onto the app's visual model.
   ========================================================================== */
(function () {
  const qs = new URLSearchParams(location.search);
  const CONFIG = window.MN_CONFIG || {};

  const API_BASE = (qs.get('api') || CONFIG.apiBase || 'http://localhost:8790').replace(/\/$/, '');
  const FORCE_SAMPLE = qs.get('src') === 'sample' || CONFIG.forceSample === true;
  const LEAD_ENDPOINT = qs.get('lead') || CONFIG.leadEndpoint || (API_BASE + '/leads');

  const POLL_MS = 3000, POLL_MAX = 18, REQ_TIMEOUT = 9000;

  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
  const fetchJSON = (url, opts) => withTimeout(fetch(url, opts).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }), REQ_TIMEOUT);
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  /* ---- helpers ---- */
  const S = (t, n) => { t = String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); return t.length > (n || 115) ? t.slice(0, n || 115) + '…' : t; };
  const fmt = (n) => (typeof n === 'number' ? n.toLocaleString() : n);
  const sentOf = (c) => (c > 0.2 ? 'pos' : (c < -0.05 ? 'neg' : 'neu'));
  const sign2 = (c) => ((c >= 0 ? '+' : '') + (c || 0).toFixed(2));
  const mmdd = (dt) => { try { return new Date(dt).toLocaleDateString('en', { month: 'short', day: '2-digit' }); } catch (e) { return String(dt); } };
  function langOf(t) {
    if (/[฀-๿]/.test(t)) return 'Thai';
    if (/[ঀ-৿]/.test(t)) return 'Bengali';
    if (/[぀-ヿ一-鿿]/.test(t)) return 'JP/CN';
    if (/[ăâđêôơưĂÂĐÊÔƠƯàáảãạèéẻẽẹìíóòùỳ]/.test(t)) return 'Vietnamese';
    return 'English';
  }

  /* ---- transform a real analysis payload → the app's visual model ---- */
  function transformAnalysis(A, sample) {
    if (!A || !A.sov || !A.window) return null;
    const win = A.window, pm = A.platform_mix || {}, crisis = A.crisis || {}, ew = A.early_warning || {};
    const cs = A.cluster_summary || {}, mm = (A.mood_map && A.mood_map.clusters) || [];
    const total = win.post_count || 0, st = crisis.stats || {};

    const stats = [
      { n: String(total), label: 'posts · 90 days' },
      { n: String(Object.keys(pm).length), label: 'platforms' },
      { n: String(Object.keys(cs).length), label: 'narrative clusters' },
      { n: sign2(st.avg_compound || 0), label: 'avg sentiment', accent: 'volt' },
      { n: Math.round((st.neg_posts || 0) / Math.max(1, total) * 100) + '%', label: 'negative share' },
      { n: String(st.bursts || (ew.bursts || []).length), label: 'engagement bursts' },
    ];

    const burstDays = new Set((ew.bursts || []).map(b => b.date));
    const topB = (ew.bursts || []).reduce((a, b) => (!a || b.mad_score > a.mad_score) ? b : a, null);
    const negFrac = (st.neg_posts || 0) / Math.max(1, total);
    const days = (A.sov.volume || []).map(([dt, c]) => {
      const neg = Math.round(c * negFrac);
      const o = { d: mmdd(dt), pos: Math.max(0, c - neg), neu: 0, neg: neg };
      if (topB && dt === topB.date) o.mark = 'Creator-led engagement burst';
      return o;
    });
    const timeline = { unit: 'daily posts', days };

    const totP = mm.reduce((s, m) => s + (m.post_count || 0), 0) || 1;
    const narratives = [...mm].sort((a, b) => (b.post_count || 0) - (a.post_count || 0)).slice(0, 5).map(m => {
      const summ = cs[String(m.cluster_id)] || {}; const theme = summ.theme || m.cluster_label;
      return {
        id: (m.hashtag || '').replace('#', '') || String(m.cluster_id),
        label: theme + ' · ' + (m.hashtag || ''),
        share: Math.max(3, Math.round((m.post_count || 0) / totP * 100)),
        sent: sentOf(m.compound || 0),
        sample: theme + ' — ' + (m.post_count || 0) + ' posts, ' + fmt(m.total_engagement || 0) + ' engagements, sentiment ' + sign2(m.compound || 0) + '.',
      };
    });

    const pmTot = Object.values(pm).reduce((a, b) => a + b, 0) || 1;
    const platformSplit = Object.entries(pm).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ key: k, pct: Math.round(v / pmTot * 100) }));

    // bloom from the cascade (one root post → time-ringed spread)
    const casc = A.cascade || {}, root = casc.root || {}, rings = casc.rings || [];
    const nodes = [{ id: 'origin', plat: root.platform || 'tiktok', sent: sentOf(root.sentiment || 0), t: 0, r: 1.0, label: S(root.text_preview || root.author || 'origin', 48), note: (root.platform || '') + ' · ' + (root.author || '?') + ' · ' + fmt(root.engagement || 0) + ' eng' }];
    let maxE = 1; rings.forEach(rg => (rg.nodes || []).forEach(n => { maxE = Math.max(maxE, n.engagement || 0); }));
    const ringT = [1, 7, 20], edges = []; let prev = ['origin'];
    rings.forEach((rg, ri) => {
      const cur = [];
      (rg.nodes || []).forEach((n, j) => {
        const id = 'n' + ri + '_' + j;
        nodes.push({ id, plat: n.platform || 'facebook', sent: sentOf(n.sentiment || 0), t: ringT[ri] || 25, r: +(0.45 + 0.5 * ((n.engagement || 0) / maxE)).toFixed(2), label: S(n.author || 'post', 40), note: (n.platform || '') + ' · ' + fmt(n.engagement || 0) + ' eng · ' + (n.date || '') });
        edges.push([prev[j % prev.length], id]);
        if (ri >= 2 && j % 3 === 0) edges.push(['origin', id]);
        cur.push(id);
      });
      if (cur.length) prev = cur;
    });
    const graph = { nodes, edges };

    // 3D projection (PCA/embedding scatter) from scatter3d + post_lookup
    let projection = null;
    const s3 = A.scatter3d;
    if (s3 && Array.isArray(s3.points) && s3.points.length) {
      const pl = A.post_lookup || {}, pmap = { f: 'facebook', t: 'tiktok', i: 'instagram', r: 'reddit', l: 'linkedin' };
      let maxE = 1; s3.points.forEach(p => { const e = (pl[p.pid] || {}).engagement || 0; if (e > maxE) maxE = e; });
      const points = s3.points.map(p => {
        const post = pl[p.pid] || {}, e = post.engagement || 0;
        return { x: +(+p.x).toFixed(3), y: +(+p.y).toFixed(3), z: +(+p.z).toFixed(3), c: p.c, p: pmap[p.p] || p.p, e: +Math.sqrt(e / maxE).toFixed(3), a: S(post.author || '', 24), t: S(post.text || '', 70) };
      });
      const clusters = (s3.clusters || []).map(c => { const cc = cs[String(c.id)] || {}; return { id: c.id, label: c.display_name || c.label, ci: c.color_idx != null ? c.color_idx : c.id, posts: cc.post_count || 0, eng: cc.engagement || 0 }; });
      projection = { points: points, edges: s3.edges || [], clusters: clusters, method: s3.method || '' };
    }

    // the four Tangle behaviours, from real data
    let behaviors = null;
    if (projection) {
      const csArr = Object.keys(cs).map(k => cs[k]);
      const loopC = csArr.reduce((a, b) => (b.post_count || 0) > (a.post_count || 0) ? b : a, csArr[0] || {});
      const turnC = csArr.reduce((a, b) => (b.engagement || 0) > (a.engagement || 0) ? b : a, csArr[0] || {});
      const jumps = (projection.edges || []).reduce((n, e) => { const a = projection.points[e[0]], b = projection.points[e[1]]; return n + (a && b && a.p !== b.p ? 1 : 0); }, 0);
      const langs = {}; projection.points.forEach(p => { const L = langOf(p.t || ''); langs[L] = (langs[L] || 0) + 1; });
      const noneng = Object.keys(langs).reduce((n, k) => n + (k !== 'English' ? langs[k] : 0), 0);
      const abbr = { Thai: 'TH', Vietnamese: 'VI', Bengali: 'BN', 'JP/CN': 'JP' };
      const ll = Object.keys(langs).filter(k => k !== 'English').sort((a, b) => langs[b] - langs[a]).slice(0, 3).map(k => abbr[k] || k.slice(0, 2).toUpperCase());
      behaviors = {
        loops: { label: loopC.hashtag || loopC.label || '', metric: (loopC.post_count || 0) + ' posts · 90 days', note: 'The campaign tag the conversation keeps returning to — it flares, fades and comes back for weeks.' },
        jumps: { label: 'Facebook ⇄ TikTok', metric: jumps + ' platform crossings', note: 'A review on Facebook becomes a duet on TikTok — the same idea, re-cut for the next platform.' },
        switches: { label: ['EN'].concat(ll).join(' · '), metric: noneng + ' posts switch language', note: 'English, Thai and Vietnamese in one thread — read by analysts who read all three.' },
        turns: { label: turnC.hashtag || turnC.label || '', metric: fmt(turnC.engagement || 0) + ' engagements', note: 'The cluster that turned loud — where a routine skincare tip became the moment everyone amplified.' },
      };
    }

    // extra analytics moments (amplifiers, early-warning, voice-gap, deep-engagement)
    let amplifiers = null, earlyWarning = null, voiceGap = null, deepEngagement = null;
    if (A.amplifiers && Array.isArray(A.amplifiers.creators)) {
      amplifiers = A.amplifiers.creators.slice().sort((a, b) => (b.reach_score || 0) - (a.reach_score || 0)).slice(0, 5)
        .map(c => ({ handle: c.handle, plat: c.primary_platform || 'facebook', posts: c.posts || 0, eng: c.engagement || 0, reach: c.reach_score || 0, sent: sentOf(c.avg_sentiment || 0) }));
    }
    if (A.early_warning) {
      const ew = A.early_warning;
      earlyWarning = { score: +(ew.score || 0).toFixed(2), sentimentDelta: +(ew.sentiment_delta || 0).toFixed(3),
        bursts: (ew.bursts || []).slice().sort((a, b) => (b.mad_score || 0) - (a.mad_score || 0)).slice(0, 4).map(b => ({ date: b.date, sigma: +(b.mad_score || 0).toFixed(1), value: b.value || 0, baseline: Math.round(b.baseline || 0) })) };
    }
    if (A.voice_gap && Array.isArray(A.voice_gap.clusters)) {
      voiceGap = A.voice_gap.clusters.slice().sort((a, b) => (b.total_engagement || 0) - (a.total_engagement || 0)).slice(0, 5)
        .map(c => ({ label: c.hashtag || c.cluster_label, brandShare: +(c.brand_share || 0).toFixed(2), engShare: +(c.brand_eng_share || 0).toFixed(3), eng: c.total_engagement || 0 }));
    }
    if (A.deep_engagement && Array.isArray(A.deep_engagement.platforms)) {
      deepEngagement = A.deep_engagement.platforms.map(p => ({ platform: p.platform, vanityPct: +(p.vanity_pct || 0).toFixed(2), depthPct: +(p.depth_pct || 0).toFixed(2), posts: p.posts || 0 }));
    }
    let attention = null;
    if (A.competitive_sov && Array.isArray(A.competitive_sov.brands)) {
      const b = A.competitive_sov.brands.find(x => x.is_primary) || A.competitive_sov.brands[0];
      if (b) attention = { postShare: Math.round((b.post_share || 0) * 100), attentionShare: Math.round((b.attention_share || 0) * 100), posts: b.posts || 0, eng: b.engagement || 0 };
    }

    const noise = []; const seen = new Set();
    for (const cid of Object.keys(A.cluster_samples || {})) {
      const comp = (mm.find(m => String(m.cluster_id) === cid) || {}).compound || 0;
      for (const p of (A.cluster_samples[cid] || [])) {
        const t = S(p.text, 120); if (!t || seen.has(t) || t.length < 8) continue;
        seen.add(t); noise.push({ plat: p.platform, lang: langOf(p.text || ''), sent: sentOf(comp), text: t }); break;
      }
      if (noise.length >= 8) break;
    }

    const signal = {
      tag: 'Brand-health signal · ' + String(crisis.label || 'watch').toLowerCase(),
      title: (sample.signal && sample.signal.title) || 'What reached you',
      body: total + ' posts over 90 days, average sentiment ' + sign2(st.avg_compound || 0) + ', only ' + (st.neg_posts || 0) + ' negative. ' + (st.bursts || 0) + ' engagement bursts' + (topB ? ' (peak +' + (topB.mad_score || 0).toFixed(1) + 'σ on ' + mmdd(topB.date) + ')' : '') + ' driven by creators. Crisis level: ' + (crisis.label || 'Watch') + ' — nothing needs action.',
      recommend: (sample.signal && sample.signal.recommend) || '',
      meta: ['Crisis: ' + (crisis.label || 'Watch') + ' (' + (crisis.overall != null ? crisis.overall.toFixed(1) : '0.2') + ')', 'Bursts flagged: ' + (st.bursts || 0), 'Delivered to: Meltwater · #brand-health · exec brief'],
    };

    return {
      brand: A.brand || sample.brand, slug: sample.slug, requester: sample.requester,
      sector: sample.sector, region: sample.region, window: '90 days', tagline: sample.tagline,
      platforms: sample.platforms, figuresNote: sample.figuresNote,
      stats, noise, timeline, narratives, platformSplit, graph, projection, behaviors,
      amplifiers, earlyWarning, voiceGap, deepEngagement, attention, signal,
    };
  }

  async function getBrand(slug) {
    const sample = window.MN_DATA.brands[slug] || window.MN_DATA.brands[window.MN_DATA.default];
    if (FORCE_SAMPLE) return { source: 'sample', data: sample };
    const requester = sample.requester || slug;

    try {
      let A = null;
      // 1) cached full analysis?
      try { const cached = await fetchJSON(API_BASE + '/brands/' + encodeURIComponent(requester)); if (cached && cached.sov) A = cached; } catch (_) { }
      // 2) run an analysis, then read the full cached result
      if (!A) {
        const job = await fetchJSON(API_BASE + '/analyze', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ requester: requester, days: 90, fast: true, limit: 500 }),
        });
        if (job && job.job_id) {
          for (let i = 0; i < POLL_MAX; i++) {
            await sleep(POLL_MS);
            const stt = await fetchJSON(API_BASE + '/jobs/' + job.job_id);
            if (stt.status && stt.status !== 'running' && stt.status !== 'queued') {
              if (stt.status === 'error') throw new Error(stt.error || 'job error');
              break;
            }
          }
          const full = await fetchJSON(API_BASE + '/brands/' + encodeURIComponent(requester));
          if (full && full.sov) A = full;
        }
      }
      if (A) { const data = transformAnalysis(A, sample); if (data) return { source: 'live', data: data }; }
      return { source: 'sample', data: sample };
    } catch (err) {
      return { source: 'sample', data: sample, error: String(err && err.message || err) };
    }
  }

  async function submitLead(payload) {
    const record = Object.assign({ ts: new Date().toISOString(), source: 'summit-app' }, payload);
    try { const key = 'mn_leads'; const prev = JSON.parse(localStorage.getItem(key) || '[]'); prev.push(record); localStorage.setItem(key, JSON.stringify(prev)); } catch (_) { }
    try {
      await withTimeout(fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(record) }), REQ_TIMEOUT);
      return { ok: true, delivered: true };
    } catch (err) { return { ok: true, delivered: false, note: 'stored locally' }; }
  }

  window.MN = window.MN || {};
  window.MN.api = { getBrand, submitLead, transformAnalysis, API_BASE, FORCE_SAMPLE };
})();
