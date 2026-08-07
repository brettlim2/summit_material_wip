# MessyNet — Summit Concepts (interactive)

Mobile-first, step-by-step web experiences built from four brochure concepts in
`Summit Concept Studies.html`, for the **Meltwater Summit 2026**. Each brochure carries a
QR code that opens its concept's **own independent story** — a themed hook, then an escalating
marketing argument tuned to one audience, ending in a **lead-capture form** for follow-up calls.
Each is self-contained so you can A/B which narrative lands with which buyer.

The four concepts + their audiences:

| # | Concept | Audience | The argument |
|---|---------|----------|--------------|
| 1 | **The Specimen** | the executive skimmer | you're not in the room → tools count, we read → the one line that matters |
| 2 | **The Split** | the comms & risk lead | the internet has no office hours → you can't watch it all → set the line → one thing earns your morning |
| 3 | **The Tangle** | the insights & strategy lead | a conversation isn't a feed → it loops/jumps/switches/turns → volume flattens it → read it whole in 3D → we sell understanding |
| 4 | **The Last Mile** | the Meltwater / coverage buyer | your tools cover the highways → your market lives off them → we build the last-mile streets → one feed home |

Anchored on **Bioré** (real data — consumer / skincare) with **GCash** as an alternate.
Built on the MessyNet design system ("Signal in the Dark") — one volt element per surface,
flat colour, teal buttons, daylight paper for reading.

### Architecture: beat-based stories

Each concept in `assets/concepts.js` declares a `story` — an ordered list of **beats** the
engine renders in sequence, each with its own copy. Beat types: `hook`, `statement` (with an
`xl` big-type variant), `noise`, `stats`, `spec`, `timeline`, `narratives`, `platformBars`,
`behaviors` (the Tangle four-behaviour preview — mini-diagrams + real numbers), `graph3d`
(with the Tangle behaviour `modes`, and an optional `colorBy: 'platform'`), `signal`,
`splitToggle`, `lastmileMap`, `form`. Every concept carries real data viz (Specimen & Tangle
feature the 3D graph coloured by cluster; Last Mile features it coloured by platform, plus
share-of-voice + the route map; Split leans on the timeline).
To re-order or re-word a story, edit its `story` array — no engine changes needed.

## Run locally

```bash
python3 -m http.server 8123
```

Then open `http://localhost:8123/` (the concept hub) or a specific concept below.

## QR targets

Point each brochure's QR code at the matching URL on your deployed host:

| # | Concept | URL |
|---|---------|-----|
| 1 | The Specimen | `/?c=specimen` |
| 2 | The Split — Night/Day | `/?c=split` |
| 3 | The Tangle | `/?c=tangle` |
| 4 | The Last Mile | `/?c=lastmile` |

No `?c=` → the concept hub (a picker of all four). Add `&brand=gcash` to any URL to run the
demo on the GCash story instead of Bioré.

## Configuration (query params)

- `?api=https://your-api-host` — override the analytics API base (default `http://localhost:8790`).
- `?lead=https://your-endpoint` — where the contact form POSTs leads (default `<api>/leads`).
- `?src=sample` — force bundled sample data (kiosk / no-wifi safe).
- `?debug=1` — always show the live/sample data-source badge.

## How data works

The **bundled Bioré dataset is real** — generated from the live analytics API
(`requester: "Biore"`, 90-day window) and transformed into the app's shape. So even
offline, the app tells the true story (262 posts, +0.50 avg sentiment, #biore / Aqua Rich /
#skincare clusters, Facebook + TikTok, the real cascade as the "bloom").

At runtime `assets/api.js` also tries to **refresh live**: `GET /brands/{requester}` (cached
full analysis) or `POST /analyze {requester, days, fast, limit}` → poll `/jobs/{id}` → `GET
/brands/{requester}`, then `transformAnalysis()` maps the real sections (`sov`, `clusters`,
`mood_map`, `platform_mix`, `cascade`, `crisis`, `early_warning`, `cluster_samples`) onto the
visuals. On any failure it falls back to the bundled real snapshot — so it always works on
flaky wifi. Leads are saved to `localStorage` and POSTed to the lead endpoint when reachable.

> **Live refresh needs CORS.** A browser on `origin A` can only fetch the API on `origin B`
> if the API returns `Access-Control-Allow-Origin`. The analytics service currently doesn't,
> so live refresh is blocked in the browser (the app silently uses the bundled real snapshot).
> To enable live refresh, either add CORS headers to the analytics API, serve this site from
> the **same origin** as the API (e.g. reverse-proxy `/api` → `:8790`), or point `?api=` at a
> CORS-enabled host. The `requester` value per brand lives in `assets/data.js`.

To regenerate the bundled snapshot from fresh live data, re-run the analysis and re-transform
(`transformAnalysis` in `api.js` is the reference mapping).

## Files

- `index.html` — shell; loads fonts + assets (cache-busted with `?v=N` — bump on deploy).
- `assets/mn.css` — the MessyNet design system + all components.
- `assets/data.js` — bundled Bioré + GCash datasets.
- `assets/concepts.js` — the four concepts, each with its `story` (beats + copy) and audience.
- `assets/api.js` — live-first data + lead submission.
- `assets/viz.js` — timeline, share-of-voice bars, the **3D graph** projection (`graph3d`), and the 2D "bloom" fallback (vanilla canvas/SVG, no libraries).
- `assets/engine.js` — assembles the journey, the hooks, the signature interactions, the form.
