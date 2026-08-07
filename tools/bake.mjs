/* ============================================================================
   tools/bake.mjs — generate assets/display-data.js (MN_DISPLAY) for the
   always-on table display. Runs the SHARED transform (assets/transform.js) over
   each roster brand's raw analysis and writes the display subset (projection +
   behaviours + meta) so the kiosk never depends on the flaky/CORS-blocked API.

   Data source (per brand): a pre-captured raw analysis JSON in RAW_DIR, else a
   live analyze→poll→fetch against the API. Pre-capture keeps the build
   deterministic and offline-safe.

     node tools/bake.mjs                 # use RAW_DIR (default), fall back to API
     RAW_DIR=/path/to/raw node tools/bake.mjs
     API=http://localhost:8790 LIMIT=2000 node tools/bake.mjs

   Re-run any time to refresh the snapshots.
   ========================================================================== */
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import fs from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
const T = require('../assets/transform.js');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const API = (process.env.API || 'http://localhost:8790').replace(/\/$/, '');
const LIMIT = parseInt(process.env.LIMIT || '2000', 10);
const RAW_DIR = process.env.RAW_DIR ||
  '/private/tmp/claude-501/-Users-brettlim-Documents-GitHub-Summit-Concepts/938fb7b0-70e3-4bf5-9e83-154f8173d16f/scratchpad/raw_hi';

/* platform display — teal family + tonal neutrals only (design-system: flat
   colour, only teal/deep/volt identify the brand; volt is never a category). */
// five distinguishable steps within the teal family (no external brand colour,
// none equal to the de-emphasis mist #8FA8A3 which would misread as a platform).
const PLATFORMS = {
  facebook:  { label: 'Facebook',  short: 'FB', color: '#00C4B0' }, // saturated teal
  tiktok:    { label: 'TikTok',    short: 'TT', color: '#7FE3D6' }, // light aqua
  instagram: { label: 'Instagram', short: 'IG', color: '#4FBEAF' }, // mid teal
  linkedin:  { label: 'LinkedIn',  short: 'LI', color: '#2E7D74' }, // dark teal
  youtube:   { label: 'YouTube',   short: 'YT', color: '#C3D4D1' }, // pale teal
  reddit:    { label: 'Reddit',    short: 'RD', color: '#8FA8A3' }, // mist (rarely present)
};

/* roster — display metadata. Data comes from the real analysis; this is only the
   framing (name, sector, region). Order = cycle order (Bioré anchors). */
const ROSTER = [
  { key: 'biore',    requester: 'Biore',             name: 'Bioré',        sector: 'Beauty · skincare',            region: 'APAC',
    keywords: ['biore', 'bioré', 'sabun', 'skincare', 'sunscreen', 'uv'] },
  { key: 'manulife', requester: 'manulife',          name: 'Manulife',     sector: 'Insurance · financial services', region: 'Singapore · APAC',
    keywords: ['manulife'] },
  { key: 'reliance', requester: '26080401_reliance', name: 'Reliance Jio', sector: 'Telecom',                       region: 'India',
    codeMap: { '?': 'youtube' }, keywords: ['jio', 'reliance'] },
  // NOTE: 26062401_gcash (32k docs) is NOT GCash content — verified Aug 2026, its
  // corpus is 100% unrelated global geopolitical news (Iran/Russia/Israel/China),
  // despite the name — a data-labeling mismatch upstream. GCash_IG is the real,
  // on-topic corpus (54/96 sampled posts explicitly mention GCash; every cluster is
  // a genuine GCash campaign — #GCashStories, #KasamaMoMangarap, #GInsure, #GGives).
  { key: 'gcash',    requester: 'GCash_IG',          name: 'GCash',        sector: 'Fintech · e-wallet',            region: 'Philippines',
    keywords: ['gcash', 'gsave', 'gcredit', 'gforest', 'gxchange', 'ginsure', 'ggives'] },
];

// Scraped social corpora carry off-topic noise (e.g. GCash's set includes generic
// "#breakingnews" TikTok content with no brand mention). Flag on-topic posts so the
// kiosk's featured "hero" story — and the camera's one-volt anchor — never surfaces
// a random unrelated post as if it were the brand's story. Falls back gracefully:
// a brand with zero keyword hits keeps its original (unfiltered) engagement leader.
function markOnTopic(points, keywords) {
  if (!keywords || !keywords.length) { points.forEach(p => p.ok = 1); return; }
  const re = new RegExp(keywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i');
  points.forEach(p => { p.ok = re.test(p.t || '') || re.test(p.a || '') ? 1 : 0; });
}

/* ---- tiny fetch/poll (Node 18+ global fetch) ---- */
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function j(url, opts) { const r = await fetch(url, opts); if (!r.ok) throw new Error('http ' + r.status + ' ' + url); return r.json(); }
async function fetchAnalysis(requester) {
  try { const c = await j(`${API}/brands/${encodeURIComponent(requester)}`); if (c && c.sov) return c; } catch (_) {}
  const job = await j(`${API}/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requester, days: 90, fast: true, limit: LIMIT }) });
  const id = job.job_id || job.id;
  for (let i = 0; i < 50; i++) { await sleep(3000); const s = await j(`${API}/jobs/${encodeURIComponent(id)}`); if (s.status === 'done') break; if (s.status === 'error' || s.status === 'failed') throw new Error('job ' + s.status); }
  return j(`${API}/brands/${encodeURIComponent(requester)}`);
}
function loadRaw(key) {
  const fp = path.join(RAW_DIR, key + '.json');
  if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8'));
  return null;
}

/* ---- build one brand's display record ---- */
function buildBrand(r, A) {
  const sample = { brand: r.name, slug: r.key, requester: r.requester, sector: r.sector, region: r.region, platforms: PLATFORMS };
  const model = T.transformAnalysis(A, sample);
  if (!model || !model.projection) throw new Error('no projection for ' + r.key);

  const proj = model.projection;
  // normalise odd platform codes (e.g. reliance '?' = youtube)
  const cm = r.codeMap || {};
  proj.points.forEach(p => { if (cm[p.p]) p.p = cm[p.p]; });

  // enrich each node with the real per-post fields the callout cards render
  // (projection point i ↔ scatter3d point i ↔ post_lookup[pid]).
  const s3pts = (A.scatter3d && A.scatter3d.points) || [];
  const pl = A.post_lookup || {};
  proj.points.forEach((p, i) => {
    const raw = pl[(s3pts[i] || {}).pid] || {};
    p.en = parseInt(raw.engagement, 10) || 0;                       // real engagement count
    p.dt = raw.date || '';                                          // post date
    p.sn = raw.sentiment != null ? +(+raw.sentiment).toFixed(2) : 0; // sentiment −1..1
  });
  markOnTopic(proj.points, r.keywords);
  const onTopicN = proj.points.filter(p => p.ok).length;
  if (r.keywords && r.keywords.length && onTopicN < proj.points.length * 0.15) {
    console.warn(`  ⚠ ${r.key}: only ${onTopicN}/${proj.points.length} posts mention the brand — corpus may be noisy/off-topic (requester "${r.requester}").`);
  }

  // only the platforms actually present, in mix order
  const present = Object.keys(model.platformMix || {}).map(k => cm[k] || k);
  proj.points.forEach(p => { if (!present.includes(p.p)) present.push(p.p); });
  const platforms = {};
  present.forEach(k => { if (PLATFORMS[k]) platforms[k] = PLATFORMS[k]; });

  return {
    key: r.key, name: r.name, requester: r.requester,
    sector: r.sector, region: r.region, window: '90 days',
    totalPosts: model.totalPosts || 0,
    platformMix: model.platformMix || {},
    crisis: model.crisis || { label: 'Watch' },
    platforms,
    projection: proj,
    behaviors: model.behaviors || null,
  };
}

/* ---- main ---- */
const brands = {};
const order = [];
for (const r of ROSTER) {
  try {
    let A = loadRaw(r.key);
    if (!A) { process.stdout.write(`${r.key}: no raw file, fetching…\n`); A = await fetchAnalysis(r.requester); }
    const rec = buildBrand(r, A);
    brands[r.key] = rec; order.push(r.key);
    const langNonEng = rec.projection.points.filter(p => T.langOf(p.t || '') !== 'English').length;
    const xedges = (rec.projection.edges || []).filter(e => { const a = rec.projection.points[e[0]], b = rec.projection.points[e[1]]; return a && b && a.p !== b.p; }).length;
    console.log(`✓ ${r.key.padEnd(9)} ${rec.projection.points.length} pts · ${(rec.projection.edges || []).length} edges · plats=[${Object.keys(rec.platforms)}] · xedges=${xedges} · nonEng=${langNonEng} · ${rec.totalPosts} posts`);
  } catch (e) {
    console.error(`✗ ${r.key}: ${e.message}`);
  }
}

const out =
`/* ============================================================================
   MessyNet — baked display snapshots for the always-on table kiosk (?display=1)
   AUTO-GENERATED by tools/bake.mjs — do not hand-edit. Re-run to refresh.
   Real analytics, transformed offline so the kiosk never needs the live API.
   ========================================================================== */
window.MN_DISPLAY = ${JSON.stringify({ order, brands }, null, 0)};
`;
const outPath = path.join(ROOT, 'assets', 'display-data.js');
fs.writeFileSync(outPath, out);
console.log(`\nwrote ${outPath} (${(out.length / 1024).toFixed(0)} KB, ${order.length} brands)`);
