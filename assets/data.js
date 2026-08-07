/* ============================================================================
   MessyNet — bundled sample datasets (offline fallback + demo content)
   Primary anchor: GCash (Philippine super-app / e-wallet).
   All posts are ILLUSTRATIVE composites — not real user records.
   Shape mirrors the analytics API so the live adapter can substitute fields.
   ========================================================================== */
(function () {
  // Platform hues stay inside the brand family — teal + tonal neutrals only.
  // No purple / blue / orange / red anywhere (design-system: flat colour, the
  // only identifying colours are teal, deep, volt). Volt is never a category —
  // it is reserved for the single signal per surface.
  const P = { // platform display + brand-safe tone
    messaging:   { label: 'Messaging group',   short: 'MSG',    color: '#00C4B0' }, // teal
    marketplace: { label: 'Marketplace reviews', short: 'REVIEW', color: '#7FE3D6' }, // teal light
    forum:       { label: 'Vernacular forum',  short: 'FORUM',  color: '#3E8C82' }, // teal mid
    social:      { label: 'Social / comments', short: 'SOCIAL', color: '#C3D4D1' }, // body
    news:        { label: 'News pickup',       short: 'NEWS',   color: '#8FA8A3' }, // mist
    video:       { label: 'Short video',       short: 'VIDEO',  color: '#5F7A76' }, // faint
    facebook:    { label: 'Facebook',          short: 'FB',     color: '#00C4B0' }, // teal
    tiktok:      { label: 'TikTok',            short: 'TT',     color: '#7FE3D6' }, // teal light
  };

  const gcash = {
    brand: 'GCash',
    slug: 'gcash',
    requester: 'GCash',            // data-API requester (corpus owner)
    sector: 'Fintech · super-app / e-wallet',
    region: 'Philippines · APAC',
    window: '90 days',
    tagline: 'The wallet in 90 million pockets — and everything said about it.',
    figuresNote: 'Illustrative sample · wires to the live corpus on connect',
    platforms: P,

    // headline stats
    stats: [
      { n: '412,880', label: 'mentions read' },
      { n: '4', label: 'languages' },
      { n: '6', label: 'platforms' },
      { n: '3,140', label: 'human-reviewed', accent: 'volt' },
      { n: '31%', label: 'negative share' },
      { n: '+218%', label: 'peak day' },
    ],

    // ---- STEP: THE NOISE — raw, messy, multilingual --------------------
    noise: [
      { plat:'messaging',   lang:'Taglish',  sent:'neg', text:'Guys received text "GCash account mo will be suspended, click link" — legit ba to?? 😳' },
      { plat:'social',      lang:'Filipino', sent:'neg', text:'Grabe ang daming scam text ngayon nagpapanggap na GCash. Ingat kayo mga ka-barangay.' },
      { plat:'marketplace', lang:'English',  sent:'neu', text:'Cash-in worked fine but the app was slow around lunch. 3 stars for now.' },
      { plat:'forum',       lang:'Cebuano',  sent:'neg', text:'Naa moy nakadawat ug fake GCash SMS? Naa daghan karon sa among grupo.' },
      { plat:'social',      lang:'Taglish',  sent:'neg', text:'Nag-try ako mag cash out kanina, "system error" daw. Anyone else??' },
      { plat:'video',       lang:'Filipino', sent:'neu', text:'Paano malaman kung scam yung text? Panoorin niyo to bago kayo mag-click 👇' },
      { plat:'forum',       lang:'English',  sent:'neg', text:'Thread 1/12 — breaking down the new phishing wave impersonating e-wallets in PH.' },
      { plat:'marketplace', lang:'Taglish',  sent:'pos', text:'Ang bilis naman ng GSave interest ngayon, salamat! 5 stars.' },
      { plat:'social',      lang:'English',  sent:'neg', text:'fwd: fwd: DO NOT CLICK any GCash link asking for MPIN. Share to family group.' },
      { plat:'messaging',   lang:'Filipino', sent:'neu', text:'May nakuha na ba kayong refund? Tinatanong lang, may na-report na ako.' },
      { plat:'news',        lang:'English',  sent:'neu', text:'Regulator reminds e-wallet users to verify official channels amid phishing reports.' },
      { plat:'video',       lang:'Taglish',  sent:'neg', text:'POV: gising ka ng 2AM tapos may text "transaction of ₱9,850 completed" na hindi mo alam 😭' },
      { plat:'social',      lang:'Cebuano',  sent:'pos', text:'Sayon ra kaayo mo-padala ug kwarta sa akong mama gamit ni. Salamat GCash.' },
      { plat:'forum',       lang:'English',  sent:'neg', text:'Comparing screenshots — the fake domain swaps one letter. Easy to miss on mobile.' },
    ],

    // ---- STEP: THE SHAPE — sentiment over time + event markers ---------
    timeline: {
      unit: 'daily mentions',
      days: [
        { d:'D-13', pos:410, neu:980, neg:520 },
        { d:'D-12', pos:395, neu:1010, neg:560 },
        { d:'D-11', pos:430, neu:1120, neg:610 },
        { d:'D-10', pos:380, neu:1040, neg:720 },
        { d:'D-9',  pos:360, neu:1180, neg:1180, mark:'A joke text screenshot goes viral' },
        { d:'D-8',  pos:340, neu:1260, neg:2240, mark:'Phishing wave — "account suspended" SMS' },
        { d:'D-7',  pos:355, neu:1390, neg:2980 },
        { d:'D-6',  pos:410, neu:1520, neg:2610 },
        { d:'D-5',  pos:470, neu:1610, neg:1980, mark:'Official advisory posted' },
        { d:'D-4',  pos:560, neu:1580, neg:1440 },
        { d:'D-3',  pos:640, neu:1490, neg:1120 },
        { d:'D-2',  pos:700, neu:1440, neg:980 },
        { d:'D-1',  pos:760, neu:1400, neg:900 },
        { d:'Today',pos:810, neu:1360, neg:840 },
      ],
    },

    // ---- STEP: THE MEANING — narratives / clusters ---------------------
    narratives: [
      { id:'scam',    label:'Phishing & scam texts',   share:38, sent:'neg', sample:'"Account will be suspended, click link" — impersonation SMS spreading in family group chats.' },
      { id:'outage',  label:'Cash-in / cash-out errors',share:19, sent:'neg', sample:'"System error" during cash-out, retries, and refund questions clustering midday.' },
      { id:'trust',   label:'Trust & account safety',   share:17, sent:'neu', sample:'Users coaching each other: never share your MPIN, verify the official domain.' },
      { id:'fees',    label:'Fees & charges',           share:14, sent:'neg', sample:'Debate over cash-in fees and unexpected charges after a transfer.' },
      { id:'love',    label:'Everyday convenience',     share:12, sent:'pos', sample:'Sending money home, GSave interest, paying bills — the quiet majority.' },
    ],

    // ---- STEP: SHARE OF VOICE by platform -----------------------------
    platformSplit: [
      { key:'social',      pct:34 },
      { key:'messaging',   pct:22 },
      { key:'video',       pct:16 },
      { key:'forum',       pct:12 },
      { key:'marketplace', pct:10 },
      { key:'news',        pct:6 },
    ],

    // ---- STEP: THE GRAPH — one message, then everywhere (72h bloom) ----
    // t = hour it appears (for growth animation); r = reach weight (node size)
    graph: {
      nodes: [
        { id:'origin', plat:'messaging',   sent:'neg', t:0,  r:1.0, label:'"Account mo will be suspended — click link"', note:'The first message — a family group chat, 2:14 AM.' },
        { id:'m1', plat:'messaging',   sent:'neg', t:2,  r:.7, label:'fwd: fwd: warn your family',   note:'Forwarded across 40+ chats within hours.' },
        { id:'m2', plat:'social',      sent:'neg', t:4,  r:.9, label:'"Ingat, fake GCash text"',      note:'Screenshot posted to a community page.' },
        { id:'m3', plat:'social',      sent:'neg', t:6,  r:.6, label:'comment: "nakuha rin ako"',      note:'Comment thread fills with "me too".' },
        { id:'m4', plat:'video',       sent:'neu', t:9,  r:.85,label:'"Paano malaman kung scam"',      note:'Explainer short — 1.2M views.' },
        { id:'m5', plat:'forum',       sent:'neg', t:12, r:.7, label:'Thread 1/12: phishing wave',     note:'Long-form breakdown, screenshots compared.' },
        { id:'m6', plat:'forum',       sent:'neg', t:16, r:.5, label:'"the fake domain swaps 1 letter"',note:'Vernacular forum dissects the URL.' },
        { id:'m7', plat:'marketplace', sent:'neu', t:20, r:.55,label:'review: app slow + worried',     note:'Concern leaks into store reviews.' },
        { id:'m8', plat:'video',       sent:'neg', t:24, r:.65,label:'POV: 2AM "transaction ₱9,850"',   note:'Dramatised skit — reshared widely.' },
        { id:'m9', plat:'social',      sent:'neg', t:30, r:.75,label:'"is GCash safe pa ba?"',          note:'Trust question trends in replies.' },
        { id:'m10',plat:'news',        sent:'neu', t:48, r:.95,label:'Regulator reminder to verify',    note:'Picked up by news — 72h after the first text.' },
        { id:'m11',plat:'social',      sent:'pos', t:60, r:.6, label:'official advisory + how-to',      note:'Brand + agency response begins to land.' },
        { id:'m12',plat:'messaging',   sent:'neu', t:66, r:.45,label:'"here is the real number"',       note:'Corrected info re-circulates in chats.' },
      ],
      edges: [
        ['origin','m1'],['origin','m2'],['m1','m12'],
        ['m2','m3'],['m2','m4'],['m3','m9'],
        ['m4','m5'],['m5','m6'],['m4','m8'],
        ['m2','m7'],['m9','m10'],['m10','m11'],
        ['m8','m9'],['m11','m12'],['m5','m7'],
      ],
    },

    // ---- STEP: WHAT REACHES YOU — the signal --------------------------
    signal: {
      tag: 'Priority signal · escalated',
      title: 'Impersonation SMS wave is reshaping "is GCash safe?" sentiment',
      body: 'A phishing template ("account will be suspended") jumped from family group chats to a viral explainer and a news pickup within 72 hours. Negative share rose to 31%, concentrated on trust — not on the product itself. The turn is fear, not churn.',
      recommend: 'Lead with a verify-the-source advisory in Filipino + Taglish, seed it where the conversation already is (community pages, short video), and route account-safety FAQs into support macros.',
      meta: ['Confidence: high', 'Human-reviewed: 214 posts', 'Delivered to: Meltwater · #trust-safety · exec brief'],
    },
  };

  // ── Bioré — consumer / skincare (matches the live data-API requester "Biore")
  // ── Bioré — REAL corpus from the analytics API (requester 'Biore', 90d).
  //    Regenerated from localhost:8790 /brands/Biore. Figures are live, not invented.
  // ── Bioré — REAL corpus from the analytics API (requester 'Biore', 90d).
  //    Regenerated from localhost:8790 /brands/Biore. Figures are live, not invented.
  // ── Bioré — REAL corpus from the analytics API (requester 'Biore', 90d).
  // ── Bioré — REAL corpus from the analytics API (requester 'Biore', 90d).
  // ── Bioré — REAL corpus from the analytics API (requester 'Biore', 90d).
  const biore = {
    "brand": "Bioré",
    "slug": "biore",
    "requester": "Biore",
    "sector": "Consumer · skincare / personal care",
    "region": "APAC · TH · VN · PH · ID",
    "window": "90 days",
    "tagline": "A shelf loved across APAC — and everything said about it.",
    "stats": [
      {
        "n": "262",
        "label": "posts · 90 days"
      },
      {
        "n": "2",
        "label": "platforms"
      },
      {
        "n": "8",
        "label": "narrative clusters"
      },
      {
        "n": "+0.50",
        "label": "avg sentiment",
        "accent": "volt"
      },
      {
        "n": "5%",
        "label": "negative share"
      },
      {
        "n": "4",
        "label": "engagement bursts"
      }
    ],
    "noise": [
      {
        "plat": "tiktok",
        "lang": "Vietnamese",
        "sent": "pos",
        "text": "#goclamdep #makeup #biore @Mèo thúi🐣"
      },
      {
        "plat": "tiktok",
        "lang": "Vietnamese",
        "sent": "pos",
        "text": "Glowy skin + SPF protection + STRAY KIDS collab? Say less ✨☀️ Obsessed with the Bioré UV Aqua Rich Moisturizer SPF 50 — …"
      },
      {
        "plat": "tiktok",
        "lang": "English",
        "sent": "pos",
        "text": "AD This is perfect for my type b girlies!🧴 @BioreUK NEW UV Glowy Weightless moisturiser SPF50 available @Superdrug #skin…"
      },
      {
        "plat": "facebook",
        "lang": "Vietnamese",
        "sent": "pos",
        "text": "✨ Healthy Skin Begins with the Right Cleanser! 🇯🇵🤍 প্রতিদিনের ধুলাবালি, অতিরিক্ত তেল, সানস্ক্রিন আর মেকআপ—সবকিছুর পরও ত্…"
      },
      {
        "plat": "facebook",
        "lang": "Vietnamese",
        "sent": "pos",
        "text": "✨ CLEANSE. REFRESH. GLOW. ✨ Say hello to cleaner, smoother, and healthier-looking skin with Bioré Facial Wash! 🇯🇵💙💗 💗 Bi…"
      },
      {
        "plat": "tiktok",
        "lang": "English",
        "sent": "pos",
        "text": "People worry when they hear the word ‘peel’ in skincare, but with my BioRePeel treatment it is a light to medium peel th…"
      },
      {
        "plat": "tiktok",
        "lang": "English",
        "sent": "pos",
        "text": "Biore UV Aqua Rich Protect Lotion provides sun protection in a lightweight, fast-absorbing formula that feels comfortabl…"
      }
    ],
    "timeline": {
      "unit": "daily posts",
      "days": [
        {
          "d": "Jul 18",
          "pos": 1,
          "neu": 0,
          "neg": 0
        },
        {
          "d": "Jul 19",
          "pos": 2,
          "neu": 0,
          "neg": 0
        },
        {
          "d": "Jul 20",
          "pos": 1,
          "neu": 0,
          "neg": 0
        },
        {
          "d": "Jul 21",
          "pos": 7,
          "neu": 0,
          "neg": 0,
          "mark": null
        },
        {
          "d": "Jul 22",
          "pos": 4,
          "neu": 0,
          "neg": 0
        },
        {
          "d": "Jul 23",
          "pos": 4,
          "neu": 0,
          "neg": 0
        },
        {
          "d": "Jul 24",
          "pos": 11,
          "neu": 0,
          "neg": 1,
          "mark": null
        },
        {
          "d": "Jul 25",
          "pos": 7,
          "neu": 0,
          "neg": 0
        },
        {
          "d": "Jul 26",
          "pos": 3,
          "neu": 0,
          "neg": 0
        },
        {
          "d": "Jul 27",
          "pos": 10,
          "neu": 0,
          "neg": 0,
          "mark": "Creator-led engagement burst"
        },
        {
          "d": "Jul 28",
          "pos": 9,
          "neu": 0,
          "neg": 0
        },
        {
          "d": "Jul 29",
          "pos": 13,
          "neu": 0,
          "neg": 1
        },
        {
          "d": "Jul 30",
          "pos": 12,
          "neu": 0,
          "neg": 1,
          "mark": null
        },
        {
          "d": "Jul 31",
          "pos": 5,
          "neu": 0,
          "neg": 0
        }
      ]
    },
    "narratives": [
      {
        "id": "biore",
        "label": "Makeup Bioré · #biore",
        "share": 54,
        "sent": "pos",
        "sample": "Makeup Bioré — 52 posts, 16,981 engagements, sentiment +0.51."
      },
      {
        "id": "bioreuv",
        "label": "Aqua Rich · #bioreuv",
        "share": 14,
        "sent": "pos",
        "sample": "Aqua Rich — 13 posts, 1,107 engagements, sentiment +0.34."
      },
      {
        "id": "skincare",
        "label": "Skin Perfect · #skincare",
        "share": 10,
        "sent": "pos",
        "sample": "Skin Perfect — 10 posts, 27,880 engagements, sentiment +0.60."
      },
      {
        "id": "biorejapan",
        "label": "Skin Japan · #biorejapan",
        "share": 9,
        "sent": "pos",
        "sample": "Skin Japan — 9 posts, 189 engagements, sentiment +0.94."
      },
      {
        "id": "biorepeel",
        "label": "Skin Treatment · #biorepeel",
        "share": 9,
        "sent": "pos",
        "sample": "Skin Treatment — 9 posts, 189 engagements, sentiment +0.41."
      }
    ],
    "platformSplit": [
      {
        "key": "facebook",
        "pct": 69
      },
      {
        "key": "tiktok",
        "pct": 31
      }
    ],
    "graph": {
      "nodes": [
        {
          "id": "origin",
          "plat": "tiktok",
          "sent": "neu",
          "t": 0,
          "r": 1.0,
          "label": "#goclamdep #makeup #biore @Mèo thúi🐣",
          "note": "tiktok · Mèo thúi🐣 · 6,679 eng"
        },
        {
          "id": "n0_0",
          "plat": "facebook",
          "sent": "pos",
          "t": 1,
          "r": 0.46,
          "label": "Raden Mas Munir",
          "note": "facebook · 57 eng · 2026-06-02"
        },
        {
          "id": "n1_0",
          "plat": "tiktok",
          "sent": "pos",
          "t": 7,
          "r": 0.46,
          "label": "Yaksha Angcona",
          "note": "tiktok · 47 eng · 2026-06-09"
        },
        {
          "id": "n2_0",
          "plat": "facebook",
          "sent": "pos",
          "t": 20,
          "r": 0.95,
          "label": "รีวิ๊ววว ของดีย์",
          "note": "facebook · 3,845 eng · 2026-06-15"
        },
        {
          "id": "n2_1",
          "plat": "tiktok",
          "sent": "pos",
          "t": 20,
          "r": 0.48,
          "label": "Bri",
          "note": "tiktok · 211 eng · 2026-06-13"
        },
        {
          "id": "n2_2",
          "plat": "tiktok",
          "sent": "neu",
          "t": 20,
          "r": 0.46,
          "label": "Shop ThuHương🛒",
          "note": "tiktok · 115 eng · 2026-07-02"
        },
        {
          "id": "n2_3",
          "plat": "tiktok",
          "sent": "neu",
          "t": 20,
          "r": 0.46,
          "label": "🌸Tiệm Nhà Hương🌸",
          "note": "tiktok · 62 eng · 2026-06-27"
        },
        {
          "id": "n2_4",
          "plat": "tiktok",
          "sent": "pos",
          "t": 20,
          "r": 0.45,
          "label": "Biore Indonesia",
          "note": "tiktok · 36 eng · 2026-06-19"
        },
        {
          "id": "n2_5",
          "plat": "tiktok",
          "sent": "pos",
          "t": 20,
          "r": 0.45,
          "label": "BlogAboutItAll",
          "note": "tiktok · 30 eng · 2026-06-12"
        },
        {
          "id": "n2_6",
          "plat": "facebook",
          "sent": "neu",
          "t": 20,
          "r": 0.45,
          "label": "Ainn Boru Sasada",
          "note": "facebook · 17 eng · 2026-06-23"
        },
        {
          "id": "n2_7",
          "plat": "facebook",
          "sent": "pos",
          "t": 20,
          "r": 0.45,
          "label": "JAPAN BAZAR BD",
          "note": "facebook · 8 eng · 2026-06-22"
        }
      ],
      "edges": [
        [
          "origin",
          "n0_0"
        ],
        [
          "n0_0",
          "n1_0"
        ],
        [
          "n1_0",
          "n2_0"
        ],
        [
          "origin",
          "n2_0"
        ],
        [
          "n1_0",
          "n2_1"
        ],
        [
          "n1_0",
          "n2_2"
        ],
        [
          "n1_0",
          "n2_3"
        ],
        [
          "origin",
          "n2_3"
        ],
        [
          "n1_0",
          "n2_4"
        ],
        [
          "n1_0",
          "n2_5"
        ],
        [
          "n1_0",
          "n2_6"
        ],
        [
          "origin",
          "n2_6"
        ],
        [
          "n1_0",
          "n2_7"
        ]
      ]
    },
    "signal": {
      "tag": "Brand-health signal · watch",
      "title": "A creator-led #biore & Aqua Rich wave is lifting positive share on TikTok and Facebook",
      "body": "262 posts over 90 days, average sentiment +0.50, only 12 negative. 4 engagement bursts (peak +11.8σ on Jul 27) driven by creators around #skincare and Aqua Rich (#bioreuv). Crisis level: Watch — nothing needs action.",
      "recommend": "Amplify the creators behind the #biore and #skincare bursts while the momentum is live, and keep a light watch on the 12 negative mentions before they cluster.",
      "meta": [
        "Crisis: Watch (0.2)",
        "Bursts flagged: 4",
        "Delivered to: Meltwater · #brand-health · exec brief"
      ]
    },
    "projection": {
      "points": [
        {
          "x": 0.497,
          "y": -0.114,
          "z": 0.854,
          "c": 0,
          "p": "facebook",
          "e": 0.017,
          "a": "Glow By Yuna",
          "t": "“Biore products💥 Glow starts with clean skin 💧যা আপনি দেখছেন, সেটাই পা…"
        },
        {
          "x": 0.567,
          "y": -0.215,
          "z": 0.628,
          "c": 0,
          "p": "facebook",
          "e": 0.012,
          "a": "Anggun Putri",
          "t": "“POV: nemu facial foam murah tapi hasilnya bikin muka auto fresh & glo…"
        },
        {
          "x": -0.53,
          "y": -0.34,
          "z": 0.512,
          "c": 1,
          "p": "facebook",
          "e": 0.009,
          "a": "Mica Beauty Co.",
          "t": "✨ GLOW LIKE JAPANESE SKIN ✨ Looking for the perfect sunscreen? 🌞 Try o…"
        },
        {
          "x": -0.018,
          "y": 0.622,
          "z": 0.343,
          "c": 2,
          "p": "facebook",
          "e": 0.028,
          "a": "Mik's Collection",
          "t": "☀️ BIORE UV AQUA RICH SPF50+ PA++++ 🇯🇵 Stay protected while keeping yo…"
        },
        {
          "x": 0.555,
          "y": -0.312,
          "z": 0.051,
          "c": 4,
          "p": "facebook",
          "e": 0.046,
          "a": "Japanese Glow",
          "t": "✨ Healthy Skin Begins with the Right Cleanser! 🇯🇵🤍 প্রতিদিনের ধুলাবালি…"
        },
        {
          "x": 0.369,
          "y": 0.041,
          "z": 0.666,
          "c": 0,
          "p": "facebook",
          "e": 0.188,
          "a": "Asia Research Lab by Kao",
          "t": "🚨 อย่าปล่อยให้ \"พฤติกรรมเดิมๆ\" ทำให้สิวอักเสบลุกลาม! รู้ไหม? พฤติกรรมเ…"
        },
        {
          "x": -0.753,
          "y": 0.086,
          "z": -0.278,
          "c": 5,
          "p": "facebook",
          "e": 0.0,
          "a": "eresamadolifestyle",
          "t": "✨ CLEANSE. REFRESH. GLOW. ✨ Say hello to cleaner, smoother, and health…"
        },
        {
          "x": 0.389,
          "y": 0.135,
          "z": 0.754,
          "c": 0,
          "p": "facebook",
          "e": 0.014,
          "a": "An Hnin",
          "t": "Biore UV Aqua Rich Watery Gel လေးinstock ရောက်ပါပီ လက်ကားလည်းရပါပီဂှင့…"
        },
        {
          "x": -0.592,
          "y": -0.344,
          "z": 0.573,
          "c": 1,
          "p": "facebook",
          "e": 0.05,
          "a": "Icecream Masnapa Inchern",
          "t": "☀️Biore UV Aqua Rich Watery Gel ชอบเนื้อเจลสูตรน้ำ ให้ความรู้สึกบางเบา…"
        },
        {
          "x": 0.504,
          "y": 0.045,
          "z": 0.819,
          "c": 0,
          "p": "facebook",
          "e": 0.129,
          "a": "Premium Collection Myanm…",
          "t": "Biore UV Aqua Rich Watery Gel & Essence 𝐒𝐮𝐧𝐜𝐫𝐞𝐚𝐦ကို ဘယ်နိုင်ငံထုတ်မှမက…"
        },
        {
          "x": 0.311,
          "y": 0.48,
          "z": 0.201,
          "c": 2,
          "p": "facebook",
          "e": 0.0,
          "a": "beautyby_ladykay",
          "t": "Biore UV Aqua Rich Watery Essence SPF 50+ PA++++ is a highly popular, …"
        },
        {
          "x": -0.634,
          "y": -0.237,
          "z": 0.638,
          "c": 1,
          "p": "facebook",
          "e": 0.027,
          "a": "Maru Alerta",
          "t": "A little less effort, a little more Bioré Philippines Watery Gel ☀️ L…"
        },
        {
          "x": -0.557,
          "y": -0.397,
          "z": 0.424,
          "c": 1,
          "p": "facebook",
          "e": 0.0,
          "a": "joanseah",
          "t": "I used to think sunscreen was only for when I was out under the hot su…"
        },
        {
          "x": 0.535,
          "y": 0.082,
          "z": 0.831,
          "c": 0,
          "p": "facebook",
          "e": 0.015,
          "a": "Kaimono Japinas",
          "t": "On Hand Sunscreen SPF 50+ PA++++ #biore #skinaqua"
        },
        {
          "x": 0.39,
          "y": 0.025,
          "z": 0.784,
          "c": 0,
          "p": "facebook",
          "e": 0.006,
          "a": "Abdul Rizki Erorr",
          "t": "Hallo besty 🎊✨✨Biore Make Up Remover Cleansing Oil Untuk Make Up Water…"
        },
        {
          "x": 0.488,
          "y": 0.096,
          "z": 0.796,
          "c": 0,
          "p": "facebook",
          "e": 0.04,
          "a": "Hikari Beauty",
          "t": "🌸✨ Makeup তুলুন, Glow রাখুন ✨🌸 দিন শেষে ত্বকও চায় একটু ভালোবাসা 💜 আর স…"
        },
        {
          "x": 0.538,
          "y": 0.007,
          "z": 0.803,
          "c": 0,
          "p": "facebook",
          "e": 0.019,
          "a": "HARD OFF Bodega Quarry T…",
          "t": "Bioré Makeup Remover Gel Its smooth, lightweight gel formula gently di…"
        },
        {
          "x": 0.533,
          "y": -0.16,
          "z": 0.736,
          "c": 0,
          "p": "facebook",
          "e": 0.011,
          "a": "Hiromi Kashiwa",
          "t": "Fresh na fresh ang feeling kahit mainit ang panahon. #KashiwaRecommend…"
        },
        {
          "x": 0.412,
          "y": -0.07,
          "z": 0.741,
          "c": 0,
          "p": "facebook",
          "e": 0.006,
          "a": "Petchxdiary",
          "t": "𝗕𝗶𝗼𝗿𝗲 𝗦𝗽𝗲𝗲𝗱𝘆 𝗠𝗶𝗰𝗲𝗹𝗹𝗮𝗿 𝗖𝗹𝗲𝗮𝗻𝘀𝗶𝗻𝗴 𝗙𝗼𝗮𝗺🫧 โฟมล้างหน้าถูกและดี ล้างเครื่องส…"
        },
        {
          "x": 0.712,
          "y": -0.532,
          "z": 0.106,
          "c": 4,
          "p": "facebook",
          "e": 0.021,
          "a": "Veenaura Market Place",
          "t": "🇯🇵 **Biore Japan Facial Cleanser Series – Directly Imported from Japan…"
        },
        {
          "x": 0.362,
          "y": -0.473,
          "z": 0.018,
          "c": 4,
          "p": "facebook",
          "e": 0.015,
          "a": "Veenaura Market Place",
          "t": "🇯🇵 **Biore Japan Facial Cleanser Series – Directly Imported from Japan…"
        },
        {
          "x": 0.528,
          "y": 0.078,
          "z": 0.859,
          "c": 0,
          "p": "facebook",
          "e": 0.006,
          "a": "Japan Pasabuy by: EikoMa…",
          "t": "15 KINDS of “ BIORÉ “ ANTI UV SUNSCREENS!☀️ PLUS LIMITED TIME DEALS!👌🏻…"
        },
        {
          "x": 0.425,
          "y": -0.051,
          "z": 0.866,
          "c": 0,
          "p": "facebook",
          "e": 0.017,
          "a": "JAPAN BAZAR BD",
          "t": "🌸 Biore Makeup Remover Series 🌸 মেকআপ পরিষ্কার করার জন্য জাপানের জনপ্র…"
        },
        {
          "x": 0.527,
          "y": -0.577,
          "z": -0.125,
          "c": 4,
          "p": "facebook",
          "e": 0.041,
          "a": "Japanese Glow",
          "t": "🌸 Biore Makeup Remover Collection 🌸 মেকআপ রিমুভ করা এখন আরও সহজ! 💖 Bio…"
        },
        {
          "x": 0.447,
          "y": -0.382,
          "z": 0.016,
          "c": 4,
          "p": "facebook",
          "e": 0.019,
          "a": "Zen & Glow",
          "t": "Meet the iconic 𝐁𝐢𝐨𝐫𝐞 Japan Facial Wash Series — your daily dose of fr…"
        },
        {
          "x": 0.624,
          "y": -0.483,
          "z": 0.017,
          "c": 4,
          "p": "facebook",
          "e": 0.03,
          "a": "H & H Collections - Japa…",
          "t": "💦 💦 သုံးရတာအရမ်းကောင်းတဲ့ Biore Face Wash လေးတွေဆိုင်မှာ အစုံရောက်ထားပ…"
        },
        {
          "x": 0.616,
          "y": -0.47,
          "z": 0.05,
          "c": 4,
          "p": "facebook",
          "e": 0.026,
          "a": "Khant Beauty Box InJapan",
          "t": "Bioré Zero Roll-on 🫧 တစ်နေကုန် ချွေးနံ့လုံးဝမထွက်ဘဲ ခြောက်ခြောက်သွေ့သွ…"
        },
        {
          "x": 0.475,
          "y": -0.476,
          "z": -0.042,
          "c": 4,
          "p": "facebook",
          "e": 0.017,
          "a": "All The Way From Japan",
          "t": "💜 Biore Perfect Oil Makeup Remover (Japan) 🇯🇵 অনেকেই এই প্রোডাক্টটার জ…"
        },
        {
          "x": 0.416,
          "y": -0.383,
          "z": -0.052,
          "c": 4,
          "p": "facebook",
          "e": 0.016,
          "a": "Glowbi အလှကုန် - ဂျပန်တိ…",
          "t": "မျက်နှာသစ်ပြီးရင် အသားခြောက်ကပ်ပြီး တင်းကျပ်သွားတာမျိုး မကြိုက်တဲ့ ပျိ…"
        },
        {
          "x": 0.465,
          "y": 0.053,
          "z": 0.821,
          "c": 0,
          "p": "facebook",
          "e": 0.025,
          "a": "Ainn Boru Sasada",
          "t": "Biore sabun cair refill.. Belinya di sini ya.. https://s.shopee.co.id/…"
        },
        {
          "x": 0.537,
          "y": -0.011,
          "z": 0.725,
          "c": 0,
          "p": "facebook",
          "e": 0.377,
          "a": "รีวิ๊ววว ของดีย์",
          "t": "มัดรวมคลีนซิ่งราคาน่ารัก ใช้แล้วชอบจริง เลยอยากมาแชร์เผื่อเป็นตัวเลือก…"
        },
        {
          "x": 0.455,
          "y": -0.186,
          "z": 0.612,
          "c": 0,
          "p": "facebook",
          "e": 0.0,
          "a": "Regar Ozy Amad",
          "t": "🇲🇨Gudang Promo Harian Order👉 https://s.shopee.co.id/9pQtanaVkw #Biore …"
        },
        {
          "x": 0.318,
          "y": -0.11,
          "z": 0.815,
          "c": 0,
          "p": "facebook",
          "e": 0.028,
          "a": "ROMS COSMETICS",
          "t": "Da body cũng cần được ưu tiên chống nắng mùa này nha khách ơi ☺️☺️ 𝑲𝒆𝒎…"
        },
        {
          "x": -0.024,
          "y": 0.483,
          "z": 0.4,
          "c": 2,
          "p": "facebook",
          "e": 0.025,
          "a": "Mik's Collection",
          "t": "BIORÈ BODY FOAM WASH ( JAPAN ) Best Recommended for dry skin! ✅ 780ml …"
        },
        {
          "x": 0.424,
          "y": 0.081,
          "z": 0.669,
          "c": 0,
          "p": "facebook",
          "e": 0.046,
          "a": "Raden Mas Munir",
          "t": "== Biore == ✨ Kulit terasa bersih, segar, dan wangi lebih lama! Biore …"
        },
        {
          "x": 0.601,
          "y": 0.138,
          "z": -0.552,
          "c": 6,
          "p": "tiktok",
          "e": 0.024,
          "a": "The Facialist Ascot",
          "t": "💪 Skincare isn’t just for women it’s for everyone. Men deserve healthy…"
        },
        {
          "x": 0.716,
          "y": 0.052,
          "z": -0.467,
          "c": 6,
          "p": "tiktok",
          "e": 0.038,
          "a": "the.skin.collective",
          "t": "People worry when they hear the word ‘peel’ in skincare, but with my B…"
        },
        {
          "x": 0.649,
          "y": 0.177,
          "z": -0.673,
          "c": 6,
          "p": "tiktok",
          "e": 0.024,
          "a": "Sage Studio Aesthetics",
          "t": "✨ Struggling with active acne? This treatment could be exactly what yo…"
        },
        {
          "x": 0.631,
          "y": 0.184,
          "z": -0.489,
          "c": 6,
          "p": "tiktok",
          "e": 0.009,
          "a": "Flawless Glow Esthetics",
          "t": "One of the best things about BioRePeel is that you'll notice an improv…"
        },
        {
          "x": 0.626,
          "y": 0.418,
          "z": -0.541,
          "c": 6,
          "p": "tiktok",
          "e": 0.038,
          "a": "complexionsbymia",
          "t": "This treatment stack is what you need in your life! 💕 #chemicalpeel #m…"
        },
        {
          "x": 0.511,
          "y": 0.262,
          "z": -0.49,
          "c": 6,
          "p": "tiktok",
          "e": 0.017,
          "a": "TheBathroomCosmetic",
          "t": "Diese Ergebnisse zeigen, was möglich ist, wenn die Haut individuell be…"
        },
        {
          "x": 0.225,
          "y": 0.617,
          "z": 0.296,
          "c": 2,
          "p": "tiktok",
          "e": 0.039,
          "a": "Julia Suingiu",
          "t": "Biorepeel doing her magic 🪄 #esthetician #biorepeel #chemicalpeel #ski…"
        },
        {
          "x": 0.236,
          "y": 0.394,
          "z": 0.187,
          "c": 2,
          "p": "tiktok",
          "e": 0.024,
          "a": "_opulent_beauty_",
          "t": "💚A BioRePeel, also known as a biorevitalization treatment, can have se…"
        },
        {
          "x": 0.521,
          "y": 0.199,
          "z": -0.666,
          "c": 6,
          "p": "tiktok",
          "e": 0.03,
          "a": "the.skin.collective",
          "t": "Can you get a BioRePeel treatment regularly? The answer is yes, but ho…"
        },
        {
          "x": 0.533,
          "y": -0.024,
          "z": 0.61,
          "c": 0,
          "p": "facebook",
          "e": 0.057,
          "a": "Snapby Khoti",
          "t": "BIORE UV Anti-Pollution Body Care Serum ครีมกันแดด SPF50+ PA+++ 150ml …"
        },
        {
          "x": 0.352,
          "y": 0.035,
          "z": 0.864,
          "c": 0,
          "p": "facebook",
          "e": 0.054,
          "a": "Shopping with Rin",
          "t": "Biore UV Aqua Rich Suncream 2မျိုးလုံး Instockရပါသေးတယ်ရှင့်💗 ✅ ၂ခုလုံ…"
        },
        {
          "x": 0.295,
          "y": 0.846,
          "z": 0.303,
          "c": 2,
          "p": "facebook",
          "e": 0.018,
          "a": "𝑺𝒉𝒐𝒑 𝑵𝒉𝒂̀ 𝑵𝒈𝒐̣𝒄",
          "t": "KEM CHỐNG NẮNG BODY BIORE SERUM INTENSIVE AURA SPF50+ PA+++ 150ML (NHẬ…"
        },
        {
          "x": 0.355,
          "y": -0.234,
          "z": 0.801,
          "c": 0,
          "p": "tiktok",
          "e": 0.081,
          "a": "Bri",
          "t": "This is so hydrating and smells so good #sunscreen #spf50 #moisturizer…"
        },
        {
          "x": -0.634,
          "y": -0.351,
          "z": 0.447,
          "c": 1,
          "p": "tiktok",
          "e": 0.129,
          "a": "𝑮𝒍𝒐𝒘 𝑵 𝑫𝒊𝒂𝒓𝒊𝒆𝒛",
          "t": "Glowy skin + SPF protection + STRAY KIDS collab? Say less ✨☀️ Obsessed…"
        },
        {
          "x": -0.136,
          "y": -0.156,
          "z": -0.754,
          "c": 7,
          "p": "tiktok",
          "e": 0.02,
          "a": "Mayra Martinez",
          "t": "Glow Enhancing Moisturizer, SPF 50 Sunscreen, Instant Glow Boost #tikt…"
        },
        {
          "x": 0.446,
          "y": -0.114,
          "z": 0.587,
          "c": 0,
          "p": "tiktok",
          "e": 0.088,
          "a": "Bri",
          "t": "This goes great under my makeup #sunscreen #spf50 #biore #moisturizer …"
        },
        {
          "x": 0.41,
          "y": -0.006,
          "z": 0.966,
          "c": 0,
          "p": "tiktok",
          "e": 0.016,
          "a": "Shemwellspaces",
          "t": "Especially if you’re a millennial like me 😆😅 @Biore_official #biore #s…"
        },
        {
          "x": 0.478,
          "y": 0.108,
          "z": 0.717,
          "c": 0,
          "p": "tiktok",
          "e": 0.033,
          "a": "BlogAboutItAll",
          "t": "This is a glowy SPF with skincare ingredients! Biore UV Aqua Rich Glow…"
        },
        {
          "x": 0.333,
          "y": -0.106,
          "z": 0.692,
          "c": 0,
          "p": "tiktok",
          "e": 0.037,
          "a": "Biore Indonesia",
          "t": "Daily sunscreen jadi lebih nyaman kalau texture-nya ringan dan gampang…"
        },
        {
          "x": 0.114,
          "y": -0.364,
          "z": -0.679,
          "c": 7,
          "p": "tiktok",
          "e": 0.061,
          "a": "Skinflex.ng",
          "t": "Biore UV Aqua Rich Protect Lotion provides sun protection in a lightwe…"
        },
        {
          "x": 0.364,
          "y": 0.102,
          "z": 0.814,
          "c": 0,
          "p": "tiktok",
          "e": 0.074,
          "a": "Rey Sansan",
          "t": "Biore mens sabun cuci muka #biore #bioremens #sabuncucimukacowok"
        },
        {
          "x": 0.058,
          "y": 0.521,
          "z": 0.185,
          "c": 2,
          "p": "tiktok",
          "e": 0.094,
          "a": "Sydney Kane",
          "t": "We all need a little pore-picking intervention sometimes 👀🫧 #BiorePart…"
        },
        {
          "x": 0.513,
          "y": -0.05,
          "z": 0.637,
          "c": 0,
          "p": "tiktok",
          "e": 0.223,
          "a": "Alfrelina DeLuna",
          "t": "gifted by Biore @Biore @Walmart #biorepartner I can’t believe this cam…"
        },
        {
          "x": 0.323,
          "y": 0.019,
          "z": 0.945,
          "c": 0,
          "p": "tiktok",
          "e": 0.047,
          "a": "Recetas y secretos de sa…",
          "t": "Cleansing Pore Strips #biore #porecleansing #usa🇺🇸 #nyc"
        },
        {
          "x": 0.481,
          "y": -0.013,
          "z": 0.803,
          "c": 0,
          "p": "tiktok",
          "e": 0.037,
          "a": "🍭 🎀 𝒜𝓈𝒽𝓁𝑒𝓎 🎀 🍭",
          "t": "@Biore A classic that will never let you down 🙌✨ Bioré The Original De…"
        },
        {
          "x": 0.607,
          "y": 0.024,
          "z": 0.726,
          "c": 0,
          "p": "tiktok",
          "e": 0.042,
          "a": "Yaksha Angcona",
          "t": "Men's biore bright oil clear #biore #bioremens #facialwash #sabuncucim…"
        },
        {
          "x": 0.585,
          "y": 0.047,
          "z": 0.94,
          "c": 0,
          "p": "tiktok",
          "e": 0.014,
          "a": "Shannon | Plants 🪴| Home",
          "t": "Clear pores with a brand we trust!! What a great bundle from @Biore ✨ …"
        },
        {
          "x": 0.643,
          "y": 0.108,
          "z": -0.665,
          "c": 6,
          "p": "tiktok",
          "e": 0.026,
          "a": "Vira Medspa",
          "t": "Why is it spicy🥵 #biorepeel #clearskin #chemicalpeel #medspa #Aestheti…"
        },
        {
          "x": 0.645,
          "y": 0.19,
          "z": 0.752,
          "c": 0,
          "p": "tiktok",
          "e": 0.038,
          "a": "Hayley | TikTok Shop Dea…",
          "t": "SPF 🤝 radiant skincare The Bioré UV Glow Enhancing Moisturizer has SPF…"
        },
        {
          "x": 0.421,
          "y": 0.161,
          "z": 0.65,
          "c": 0,
          "p": "tiktok",
          "e": 0.032,
          "a": "💜Amy-Teaching in Tennis …",
          "t": "@biore moisturizer/ spf that is not sticky or cakey #sunscreen #moistu…"
        },
        {
          "x": 0.365,
          "y": 0.071,
          "z": 0.728,
          "c": 0,
          "p": "tiktok",
          "e": 0.068,
          "a": "Bri",
          "t": "I love this spf 50 moisturizer #spf50 #sunscreen #biore #moisturizer #…"
        },
        {
          "x": 0.463,
          "y": -0.018,
          "z": 0.809,
          "c": 0,
          "p": "tiktok",
          "e": 0.012,
          "a": "Let’s Travel Somewhere",
          "t": "Bioré Uv Aqua Rich Face Moisturizer With SPF is Non-greasy Won't clog …"
        },
        {
          "x": -0.39,
          "y": -0.295,
          "z": 0.585,
          "c": 1,
          "p": "tiktok",
          "e": 0.061,
          "a": "Biore",
          "t": "Which SPF is right for you? #bioreuv #skincare #spfmoisturizer #trendi…"
        },
        {
          "x": -0.15,
          "y": 0.52,
          "z": 0.164,
          "c": 2,
          "p": "tiktok",
          "e": 1.0,
          "a": "Jazzilicious",
          "t": "AD This is perfect for my type b girlies!🧴 @BioreUK NEW UV Glowy Weigh…"
        },
        {
          "x": 0.33,
          "y": -0.097,
          "z": 0.735,
          "c": 0,
          "p": "facebook",
          "e": 0.096,
          "a": "BLOCK Beauty Corner",
          "t": "☘️𝐁𝐢𝐨𝐫𝐞’ 𝐒𝐡𝐨𝐰𝐞𝐫 𝐂𝐫𝐞𝐚𝐦 #ပစ္စည်းအသင့်ရှိ အမြှုပ်ထွက်အားကောင်းပြီးလန်းဆန်…"
        },
        {
          "x": -0.444,
          "y": -0.451,
          "z": 0.518,
          "c": 1,
          "p": "tiktok",
          "e": 0.034,
          "a": "ของมันต้องคิ้วท์ 🎀",
          "t": "ป้ายยาครีมกันแดดต้อง Biore UV /watery gel ☀️🎀 (กันน้ำ กันเหงื่อ)#biore…"
        },
        {
          "x": -0.598,
          "y": -0.341,
          "z": 0.625,
          "c": 1,
          "p": "tiktok",
          "e": 0.042,
          "a": "Lê Hiệp riviu☘️☘️",
          "t": "Gel chống nắng dưỡng ẩm bioré chống nắng hiệu quả, ko gây khô da.#gelc…"
        },
        {
          "x": 0.523,
          "y": 0.147,
          "z": 0.754,
          "c": 0,
          "p": "tiktok",
          "e": 0.138,
          "a": "Puri 📍ของดีบอกต่อ🧺💸",
          "t": "Biore UV Aqua Rich Watery Gel ปกป้องSPF50+ PA++++ ช่วยป้องกันทั้งรังสี…"
        },
        {
          "x": 0.387,
          "y": -0.025,
          "z": 0.798,
          "c": 0,
          "p": "tiktok",
          "e": 0.022,
          "a": "ธิดา(ป้ายยา)พาดูแลผิว",
          "t": "☀️ กันแดดหลักร้อยที่ใช้แล้วต้องซื้อซ้ำ! Biore UV Aqua Rich Watery Gel …"
        },
        {
          "x": 0.483,
          "y": -0.119,
          "z": 0.781,
          "c": 0,
          "p": "tiktok",
          "e": 0.012,
          "a": "phanhuy_iphone",
          "t": "kem chống nắng Biore cô Phương Hằng yêu thích #chongnangbiore #biore #…"
        },
        {
          "x": 0.489,
          "y": 0.277,
          "z": 0.978,
          "c": 0,
          "p": "tiktok",
          "e": 0.051,
          "a": "แพรพลอยรีวิวไปเรื่อย",
          "t": "กันแดดสูตรน้ำเนื้อเจล☀️✨#Biore #Bioreuv #กันแดด #ป้ายยาสกินแคร์ #รีวิว…"
        },
        {
          "x": -0.018,
          "y": 0.493,
          "z": 0.096,
          "c": 2,
          "p": "tiktok",
          "e": 0.099,
          "a": "Naomi Mizrahi",
          "t": "Gel sunscreen that’s glowy and so light weight?! Yes please @BioreUK a…"
        },
        {
          "x": -0.61,
          "y": -0.27,
          "z": 0.647,
          "c": 1,
          "p": "tiktok",
          "e": 0.051,
          "a": "Ngân Nè",
          "t": "Biore UV Aqua Rich Gel chống nắng dưỡng ẩm gốc nước #hgreview #kemchon…"
        },
        {
          "x": 0.383,
          "y": -0.072,
          "z": 0.535,
          "c": 0,
          "p": "tiktok",
          "e": 0.048,
          "a": "🌸Tiệm Nhà Hương🌸",
          "t": "Bioré Gel Chống Nắng #xuhuongtiktok #xuhuong #biore #kemchongnang #ski…"
        },
        {
          "x": 0.446,
          "y": -0.117,
          "z": 0.713,
          "c": 0,
          "p": "tiktok",
          "e": 0.06,
          "a": "🌸Tiệm Nhà Hương🌸",
          "t": "Gel Chống Nắng Biore #xuhuong #xuhuongtiktok #biore #kemchongnang #cha…"
        },
        {
          "x": -0.641,
          "y": -0.315,
          "z": 0.321,
          "c": 1,
          "p": "tiktok",
          "e": 0.066,
          "a": "ANA🌷",
          "t": "#bioreuv #กันแดดเนื้อเจล #ลดจุดด่างดํา #ความหมองคล้ํา #ผิวกระจ่างใส"
        },
        {
          "x": -0.706,
          "y": -0.071,
          "z": 0.373,
          "c": 1,
          "p": "tiktok",
          "e": 0.052,
          "a": "Shop GạoCốm",
          "t": "Biore’ gel chống nắng #bioreuv #gelchongnangbiore #chongnangbiore"
        },
        {
          "x": 0.343,
          "y": 0.202,
          "z": 1.091,
          "c": 0,
          "p": "tiktok",
          "e": 0.119,
          "a": "Nat",
          "t": "Testado e aprovado! Esse gel de limpeza previne acne e deixa sua pele …"
        },
        {
          "x": 0.335,
          "y": -0.041,
          "z": 0.809,
          "c": 0,
          "p": "tiktok",
          "e": 0.065,
          "a": "Shop ThuHương🛒",
          "t": "Bioré Gel Chống Nắng Dưỡng Ẩm #kemchongnang #biore #chongnang #xuhuong…"
        },
        {
          "x": 0.654,
          "y": -0.109,
          "z": 0.744,
          "c": 0,
          "p": "tiktok",
          "e": 0.089,
          "a": "𝘛𝘳𝘶𝘤𝘺 ᡣ𐭩",
          "t": "Kem ch.ống nắng Bioré UV nâng tone tự nhiên ✨ #kemchongnang #biore #ke…"
        },
        {
          "x": 0.549,
          "y": 0.048,
          "z": 0.73,
          "c": 0,
          "p": "tiktok",
          "e": 0.113,
          "a": "มินตามาป้ายยา🪿🫧",
          "t": "กันแดดที่ซื้อซ้ำตลอด ☀️ เนื้อดีบางเบา ไม่เหนียว ไม่ทำให้เสื้อเหลือง #b…"
        },
        {
          "x": 0.449,
          "y": -0.151,
          "z": 0.745,
          "c": 0,
          "p": "tiktok",
          "e": 0.047,
          "a": "さくらんぽ 🍒🕊️",
          "t": "日焼け止めといえば 『Biore』だよね〜 夏はこれしか勝たん！ #biore #日焼け止め #uv #遅れてごめん"
        },
        {
          "x": -0.574,
          "y": -0.279,
          "z": 0.453,
          "c": 1,
          "p": "tiktok",
          "e": 0.043,
          "a": "Biore Indonesia",
          "t": "Jam 3 sore: cek kamera depan tiap 10 menit. Biar tampilan wajah tetap …"
        },
        {
          "x": 0.515,
          "y": 0.111,
          "z": 0.788,
          "c": 0,
          "p": "tiktok",
          "e": 0.046,
          "a": "chiasianbeauty02",
          "t": "If your sunscreen ruins your makeup… that’s the wrong sunscreen 😭 The …"
        },
        {
          "x": 0.502,
          "y": 0.006,
          "z": 0.771,
          "c": 0,
          "p": "tiktok",
          "e": 0.085,
          "a": "Hana&Momo🇯🇵",
          "t": "Your summer makeup is officially sweatproof with this!!☀️💦 #jbeauty #j…"
        },
        {
          "x": 0.384,
          "y": 0.035,
          "z": 0.761,
          "c": 0,
          "p": "tiktok",
          "e": 0.036,
          "a": "Tania W",
          "t": "Bioré Uv Aqua Rich Spf helps solve issues like greasy sunscreen, heavy…"
        },
        {
          "x": -0.314,
          "y": -0.132,
          "z": 0.557,
          "c": 1,
          "p": "tiktok",
          "e": 0.055,
          "a": "Tokyo plus",
          "t": "I think I just found the best UV mist for Summer 2026. ☀️💙 Ultra-fine …"
        }
      ],
      "edges": [
        [
          1,
          31
        ],
        [
          53,
          69
        ],
        [
          5,
          65
        ],
        [
          23,
          25
        ],
        [
          7,
          65
        ],
        [
          67,
          70
        ],
        [
          81,
          87
        ],
        [
          59,
          66
        ],
        [
          73,
          83
        ],
        [
          56,
          76
        ],
        [
          33,
          56
        ],
        [
          30,
          57
        ],
        [
          23,
          27
        ],
        [
          11,
          71
        ],
        [
          3,
          33
        ],
        [
          32,
          69
        ],
        [
          60,
          85
        ],
        [
          1,
          17
        ],
        [
          66,
          89
        ],
        [
          24,
          28
        ],
        [
          21,
          75
        ],
        [
          20,
          24
        ],
        [
          38,
          39
        ],
        [
          80,
          81
        ],
        [
          14,
          90
        ],
        [
          9,
          21
        ],
        [
          13,
          21
        ],
        [
          2,
          91
        ],
        [
          18,
          53
        ],
        [
          21,
          61
        ],
        [
          45,
          55
        ],
        [
          34,
          64
        ],
        [
          10,
          42
        ],
        [
          42,
          56
        ],
        [
          12,
          70
        ],
        [
          63,
          88
        ],
        [
          20,
          28
        ],
        [
          9,
          16
        ],
        [
          35,
          62
        ],
        [
          7,
          55
        ],
        [
          18,
          73
        ],
        [
          65,
          90
        ],
        [
          63,
          72
        ],
        [
          37,
          62
        ],
        [
          22,
          73
        ],
        [
          49,
          54
        ],
        [
          80,
          87
        ],
        [
          60,
          84
        ],
        [
          75,
          82
        ],
        [
          36,
          38
        ],
        [
          2,
          70
        ],
        [
          74,
          86
        ],
        [
          25,
          26
        ],
        [
          22,
          66
        ],
        [
          56,
          68
        ],
        [
          41,
          46
        ],
        [
          31,
          78
        ],
        [
          72,
          88
        ],
        [
          52,
          64
        ],
        [
          4,
          24
        ],
        [
          47,
          86
        ],
        [
          27,
          28
        ],
        [
          2,
          8
        ],
        [
          5,
          34
        ],
        [
          34,
          52
        ],
        [
          48,
          87
        ],
        [
          15,
          29
        ],
        [
          51,
          58
        ],
        [
          14,
          73
        ],
        [
          38,
          40
        ],
        [
          58,
          82
        ],
        [
          4,
          26
        ],
        [
          50,
          78
        ],
        [
          17,
          84
        ],
        [
          19,
          26
        ],
        [
          11,
          77
        ],
        [
          0,
          22
        ],
        [
          30,
          44
        ],
        [
          48,
          80
        ],
        [
          32,
          47
        ],
        [
          35,
          43
        ],
        [
          13,
          61
        ],
        [
          17,
          86
        ],
        [
          2,
          67
        ],
        [
          2,
          12
        ],
        [
          37,
          43
        ],
        [
          68,
          76
        ],
        [
          24,
          27
        ],
        [
          15,
          88
        ],
        [
          35,
          36
        ],
        [
          10,
          46
        ],
        [
          44,
          57
        ],
        [
          30,
          85
        ],
        [
          31,
          50
        ],
        [
          9,
          29
        ],
        [
          45,
          58
        ],
        [
          71,
          77
        ],
        [
          2,
          87
        ],
        [
          35,
          38
        ],
        [
          16,
          89
        ],
        [
          30,
          60
        ],
        [
          52,
          72
        ],
        [
          67,
          91
        ],
        [
          9,
          13
        ],
        [
          0,
          74
        ],
        [
          12,
          48
        ],
        [
          79,
          86
        ],
        [
          18,
          79
        ],
        [
          10,
          41
        ],
        [
          35,
          40
        ],
        [
          41,
          56
        ],
        [
          39,
          40
        ],
        [
          17,
          74
        ],
        [
          8,
          71
        ],
        [
          59,
          89
        ],
        [
          19,
          25
        ],
        [
          30,
          89
        ],
        [
          22,
          51
        ],
        [
          32,
          83
        ],
        [
          3,
          56
        ]
      ],
      "clusters": [
        {
          "id": 0,
          "label": "Makeup Bioré · #biore",
          "ci": 0,
          "posts": 52,
          "eng": 16981
        },
        {
          "id": 1,
          "label": "Aqua Rich · #bioreuv",
          "ci": 1,
          "posts": 20,
          "eng": 2030
        },
        {
          "id": 2,
          "label": "Skin Perfect · #skincare",
          "ci": 2,
          "posts": 18,
          "eng": 28659
        },
        {
          "id": 4,
          "label": "Skin Japan · #biorejapan",
          "ci": 4,
          "posts": 11,
          "eng": 198
        },
        {
          "id": 5,
          "label": "Skin Makeup · #japaneseskinca…",
          "ci": 5,
          "posts": 11,
          "eng": 283
        },
        {
          "id": 6,
          "label": "Skin Treatment · #biorepeel",
          "ci": 6,
          "posts": 11,
          "eng": 246
        },
        {
          "id": 7,
          "label": "Moisturizer Aqua · #sunscreen",
          "ci": 7,
          "posts": 8,
          "eng": 925
        }
      ],
      "method": "hashtag clusters · 3D layout"
    },
    "figuresNote": "Real MessyNet analysis · requester Biore · 90-day window · re-pulls live on connect",
    "behaviors": {
      "loops": {
        "label": "#biore",
        "metric": "52 posts · 90 days",
        "note": "The campaign tag the conversation keeps returning to — it flares, fades and comes back for weeks."
      },
      "jumps": {
        "label": "Facebook ⇄ TikTok",
        "metric": "48 platform crossings",
        "note": "A review on Facebook becomes a duet on TikTok — the same idea, re-cut for the next platform."
      },
      "switches": {
        "label": "EN · VI · TH · BN",
        "metric": "37 posts switch language",
        "note": "English, Thai and Vietnamese in one thread — read by analysts who read all three."
      },
      "turns": {
        "label": "#skincare",
        "metric": "28,659 engagements",
        "note": "The cluster that turned loud — where a routine skincare tip became the moment everyone amplified."
      }
    },
    "amplifiers": [
      {
        "handle": "Mèo thúi🐣",
        "plat": "tiktok",
        "posts": 1,
        "eng": 6679,
        "reach": 9350,
        "sent": "neu"
      },
      {
        "handle": "Marieva Aesthetics",
        "plat": "tiktok",
        "posts": 1,
        "eng": 5529,
        "reach": 7740,
        "sent": "pos"
      },
      {
        "handle": "รีวิ๊ววว ของดีย์",
        "plat": "facebook",
        "posts": 1,
        "eng": 3845,
        "reach": 5383,
        "sent": "pos"
      },
      {
        "handle": "Asia Research Lab by Kao",
        "plat": "facebook",
        "posts": 1,
        "eng": 953,
        "reach": 1334,
        "sent": "pos"
      },
      {
        "handle": "Bri",
        "plat": "tiktok",
        "posts": 3,
        "eng": 514,
        "reach": 719,
        "sent": "pos"
      }
    ],
    "earlyWarning": {
      "score": 0.35,
      "sentimentDelta": -0.097,
      "bursts": [
        {
          "date": "2026-07-27",
          "sigma": 11.8,
          "value": 3083,
          "baseline": 296
        },
        {
          "date": "2026-07-21",
          "sigma": 7.2,
          "value": 1988,
          "baseline": 296
        },
        {
          "date": "2026-07-30",
          "sigma": 6.6,
          "value": 1856,
          "baseline": 296
        },
        {
          "date": "2026-07-24",
          "sigma": 4.1,
          "value": 1269,
          "baseline": 296
        }
      ]
    },
    "voiceGap": [
      {
        "label": "#skincare",
        "brandShare": 0.6,
        "engShare": 0.012,
        "eng": 27880
      },
      {
        "label": "#biore",
        "brandShare": 1.0,
        "engShare": 1.0,
        "eng": 16981
      },
      {
        "label": "#bioreuv",
        "brandShare": 1.0,
        "engShare": 1.0,
        "eng": 1107
      },
      {
        "label": "#biorejapan",
        "brandShare": 1.0,
        "engShare": 1.0,
        "eng": 189
      },
      {
        "label": "#biorepeel",
        "brandShare": 1.0,
        "engShare": 1.0,
        "eng": 189
      }
    ],
    "deepEngagement": [
      {
        "platform": "tiktok",
        "vanityPct": 0.84,
        "depthPct": 0.16,
        "posts": 80
      },
      {
        "platform": "facebook",
        "vanityPct": 0.73,
        "depthPct": 0.27,
        "posts": 182
      }
    ],
    "attention": {
      "postShare": 81,
      "attentionShare": 32,
      "posts": 212,
      "eng": 46217
    }
  };
  biore.platforms = P;

  window.MN_DATA = {
    default: 'biore',
    brands: { biore, gcash },
    platforms: P,
  };
})();
