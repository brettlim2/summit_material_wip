/* ============================================================================
   MessyNet — data access layer
   Live-first (analytics API at localhost:8790) with the real bundled snapshot
   as offline fallback. The bundled Bioré dataset was itself generated from the
   live API, so offline and online tell the same true story.
     ?api=https://analytics.host   override the API base
     ?src=sample                   force bundled data (kiosk / no-wifi)
   Live flow: GET /brands/{requester} (cached full analysis) — or POST /analyze
   {requester,days,fast,limit} → poll /jobs/{id} → GET /brands/{requester} —
   then MN.transform.transformAnalysis() maps the real sections onto the app's
   visual model. That mapper is shared with the Node bake script (assets/transform.js).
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

  /* ---- transform: shared pure mapper (assets/transform.js → MN.transform) ---- */
  const transformAnalysis = (window.MN && window.MN.transform && window.MN.transform.transformAnalysis)
    || function () { return null; };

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
