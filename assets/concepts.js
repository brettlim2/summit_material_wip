/* ============================================================================
   MessyNet — the four summit concepts, each an INDEPENDENT story.
   A concept = one QR code = one bespoke narrative tuned to one audience.
   Each `story` is an ordered list of beats the engine renders in sequence;
   every beat carries its own copy, so the same real data (Bioré) can be
   framed a different way for a different buyer. Insight builds as you scroll.
   ========================================================================== */
(function () {
  const C = {

    /* ───────────────────────── THE SPECIMEN ─────────────────────────────
       Audience: the executive skimmer on a crowded table. Fast, bold, type-led.
       Argument: you're not in the room → tools count, we read → the one line. */
    specimen: {
      index: 1, name: 'The Specimen', series: 'A — stand out on the table',
      audience: 'The executive skimmer',
      kicker: 'Specimen Nº 01 · take one',
      brand: 'biore',
      hook: 'specimen',
      hookHead: ['WE', 'READ', 'THE', 'NOISE'],
      hookSub: 'Consumer-behaviour intelligence, across APAC.',
      cta: 'Book a demo',
      story: [
        { t: 'hook' },
        { t: 'statement', surface: 'night', kicker: 'The premise', size: 'xl',
          head: 'You are not\nin the room.',
          body: 'Right now — across TikTok and Facebook, in four languages — people are deciding what your brand means. The meeting is happening without you.' },
        { t: 'noise', surface: 'deep', kicker: 'Exhibit A · the noise',
          head: 'This is the room.',
          body: 'Ninety days of it, raw and unedited. Every line is someone making up their mind about you.' },
        { t: 'statement', surface: 'day', kicker: 'The difference', size: 'xl',
          head: 'Most tools count this.\nWe read it.',
          body: 'A dashboard turns the room into a number that goes up. A number can’t tell you what people mean. We can — machines at scale, humans on what matters.' },
        { t: 'graph3d', surface: 'deep', kicker: 'Exhibit B · the read',
          head: 'Here’s the whole\nroom, mapped.',
          body: 'Every post we read, placed by what it means — posts that talk alike sit together. One picture you can hold. Drag to turn it, tap a point to read it.' },
        { t: 'amplifiers', surface: 'night', kicker: 'The loudest voices',
          head: 'And a handful\nof accounts\ndrive it',
          body: 'Not a faceless crowd. Five voices carried most of the reach — here’s who, and how far each one travels.' },
        { t: 'attentionShare', surface: 'day', kicker: 'Exhibit C · the gap',
          head: 'You’re everywhere.\nThat isn’t the\nsame as heard',
          body: 'You’re mentioned in most of the posts — and hold barely a third of the attention. Presence isn’t pull.' },
        { t: 'signal', surface: 'night', kicker: 'Exhibit D · the signal',
          head: 'The one line\nthat matters.',
          foot: 'Everything above, resolved into the single thing worth your attention.' },
        { t: 'statement', surface: 'day', kicker: 'Specimen Nº 01', size: 'xl',
          head: 'Type is the image.\nThe signal is\nthe point.',
          body: 'No shoots. No stock. No dashboard to learn. Just the read — and the one thing to do about it.' },
        { t: 'form', surface: 'day', payoff: 'In one call: your whole brand conversation, read — and the one line to act on. No dashboard to learn.' },
      ],
    },

    /* ───────────────────────── THE SPLIT ────────────────────────────────
       Audience: the comms / PR / risk lead who fears the off-hours blow-up.
       Argument: 24/7 → you can't watch it all → set the line → one thing wakes you. */
    split: {
      index: 2, name: 'The Split — Night / Day', series: 'A — stand out on the table',
      audience: 'The comms & risk lead',
      kicker: 'Always on · take one',
      brand: 'biore',
      hook: 'split',
      hookHead: ['While you slept,', 'we kept reading'],
      hookSub: 'The internet doesn’t sleep. Neither does the coverage.',
      cta: 'Set up your watch',
      story: [
        { t: 'hook' },
        { t: 'statement', surface: 'deep', kicker: '02:14', size: 'xl',
          head: 'The internet\ndoesn’t keep\noffice hours.',
          body: 'Your team logged off at six. The conversation about you didn’t even slow down.' },
        { t: 'noise', surface: 'deep', kicker: 'While you slept',
          head: 'This happened\nwithout you.',
          body: 'Overnight, in your markets — reviews, videos, posts — all moving while the office was dark.' },
        { t: 'timeline', surface: 'night', kicker: 'The pattern',
          head: 'It doesn’t spike\nat nine a.m.',
          body: 'Ninety days of Bioré. The bursts land whenever they land — a creator posts at 2am, a thread catches overnight. The volt mark is the biggest of them. Your watch can’t keep office hours either.' },
        { t: 'earlyWarning', surface: 'night', kicker: 'The catch',
          head: 'We saw these\nbuilding early',
          body: 'Four bursts, each a multiple of a normal day. The biggest hit nearly 12× baseline — flagged as it formed, not after it trended.' },
        { t: 'statement', surface: 'night', kicker: 'The trap',
          head: 'You can’t watch\nall of it.\nAnd you shouldn’t.',
          body: 'Watching everything is how a team burns out and still misses the one that matters. Vigilance isn’t volume — it’s knowing what to ignore.' },
        { t: 'splitToggle', surface: 'deep', kicker: 'The arrangement',
          head: 'So we draw\na line.',
          body: 'You set the guardrails — what counts, for whom, how fast. Slide from the noise you slept through to the one thing that crossed it.' },
        { t: 'signal', surface: 'night', kicker: '07:30',
          head: 'One thing earned\nyour morning.',
          foot: 'It reached your phone at the right time, and nothing else did.' },
        { t: 'statement', surface: 'day', kicker: 'The promise', size: 'xl',
          head: 'Vigilance.\nNot a stopwatch.',
          body: 'Coverage that never clocks out, and triggers that only reach you when they’ve earned it. If it wakes you, it mattered.' },
        { t: 'form', surface: 'day', payoff: 'In one call: an always-on watch tuned to your thresholds — so only what earns your attention ever reaches you.' },
      ],
    },

    /* ───────────────────────── THE TANGLE ───────────────────────────────
       Audience: the insights / strategy lead who wants depth, not alerts.
       Argument: a conversation isn't a feed → 4 behaviours → volume flattens →
       we keep the shape → read it in 3D → we sell understanding. */
    tangle: {
      index: 3, name: 'The Tangle', series: 'A — stand out on the table',
      audience: 'The insights & strategy lead',
      kicker: 'Field recording MN-03',
      brand: 'biore',
      hook: 'tangle',
      hookHead: ['The conversation'],
      hookSub: 'It loops, jumps, switches, turns. We read it whole.',
      cta: 'Book a demo',
      story: [
        { t: 'hook' },
        { t: 'statement', surface: 'deep', kicker: 'Field recording MN-03', size: 'xl',
          head: 'A conversation\nis not a feed.',
          body: 'Feeds are tidy: linear, reverse-chronological, one platform at a time. Real talk is none of those things.' },
        { t: 'behaviors', surface: 'night', kicker: 'What talk actually does',
          head: 'It loops. It jumps.\nIt switches. It turns.',
          body: 'Four things a timeline can’t show you — each one already happening to Bioré right now.',
          foot: 'Hold onto these four. You’ll meet them again — live, in the graph.' },
        { t: 'timeline', surface: 'night', kicker: 'The flatten',
          head: 'A volume chart says\nit got loud.',
          body: 'It won’t say why, or what changed. Here’s ninety days of Bioré the way most tools hand it over — a shape with the meaning squeezed out.' },
        { t: 'narratives', surface: 'night', kicker: 'The un-flatten',
          head: 'The same noise,\nresolved.',
          body: 'Read by people who read the language, the spikes become clusters — what the conversation is actually about.' },
        { t: 'voiceGap', surface: 'night', kicker: 'The gap',
          head: 'Where you talk\nisn’t where\nthey listen',
          body: 'On #skincare, Bioré posts most of the content — and earns almost none of the engagement. The audience is having that conversation without the brand.' },
        { t: 'graph3d', surface: 'deep', kicker: 'Read it whole', modes: true,
          head: 'So we don’t\nflatten it.',
          body: 'Every post, placed by meaning — the same four behaviours from a moment ago. Tap one and watch it light up across the whole conversation.' },
        { t: 'signal', surface: 'night', kicker: 'What reaches you',
          head: 'The story so far —\nand where it’s heading.',
          foot: 'Not fifty alerts. One read: what it means, and what it’s about to do.' },
        { t: 'statement', surface: 'day', kicker: 'The positioning', size: 'xl',
          head: 'Everyone here sells\nsignal delivery.\nWe sell\nunderstanding.',
          body: 'Anyone can push you alerts. We tell you what the conversation means — and where it’s going next.' },
        { t: 'form', surface: 'day', payoff: 'In one call: not another alert feed — a read of what your market means, and where it’s heading next.' },
      ],
    },

    /* ───────────────────────── THE LAST MILE ────────────────────────────
       Audience: the Meltwater user / coverage-gap buyer.
       Argument: your tools cover the highways → your market lives off them →
       we build the last-mile streets → one feed home. */
    lastmile: {
      index: 4, name: 'The Last Mile', series: 'C — the last mile',
      audience: 'The Meltwater user / coverage buyer',
      kicker: 'Route map MN-06 · take one',
      brand: 'biore',
      hook: 'lastmile',
      hookHead: ['The last mile', 'is where it', 'gets messy'],
      hookSub: 'Big network to the depot. Local streets to your door.',
      cta: 'Map your last mile',
      story: [
        { t: 'hook' },
        { t: 'statement', surface: 'deep', kicker: 'Route map MN-06',
          head: 'Your tools cover\nthe highways.',
          body: 'Global media intelligence — news, big social, the mainstream feeds. Meltwater runs the largest network there is. That’s the trunk road, and it’s a good one.' },
        { t: 'statement', surface: 'night', kicker: 'The gap', size: 'xl',
          head: 'Your market doesn’t\nlive on the highway.',
          body: 'It lives in group chats, regional platforms and dialects — the streets off the end of the network, where the big trucks can’t drive.' },
        { t: 'platformBars', surface: 'night', kicker: 'Where it actually happens',
          head: 'Follow the talk\noff the main road.',
          body: 'For Bioré, it runs on TikTok and Facebook — then deeper, into vernacular forums and closed groups your scanners never index.' },
        { t: 'graph3d', surface: 'deep', colorBy: 'platform', kicker: 'The map you can see',
          head: 'Two platforms\nhold almost\nall of it',
          body: 'Here’s the whole Bioré conversation in space, coloured by platform — it clusters into Facebook and TikTok, the roads your tools already drive. The last mile is everything that isn’t on this map.' },
        { t: 'deepEngagement', surface: 'night', kicker: 'Reach isn’t engagement',
          head: 'A like is not\na conversation',
          body: 'Most of the reach on the highway is a like-and-scroll. The depth — comments, saves, replies — is where people actually talk. That is the last mile.' },
        { t: 'lastmileMap', surface: 'deep', kicker: 'The last mile',
          head: 'We build\nthe streets.',
          body: 'Closed groups, super-app reviews, local forums, dialects and slang. Tap a street — every one drives back to the same depot.' },
        { t: 'statement', surface: 'night', kicker: 'The handoff',
          head: 'One feed home.',
          body: 'Everything we collect on the last mile flows back through the stack you already run — Meltwater, your BI, your channels. One feed, no forks.' },
        { t: 'signal', surface: 'night', kicker: 'Read in-market',
          head: 'The read\nfrom the street.',
          foot: 'The part of the story your highway coverage never reaches.' },
        { t: 'statement', surface: 'day', kicker: 'The partnership', size: 'xl',
          head: 'Big network.\nLocal streets.',
          body: 'Global coverage gets the story to the depot. The last mile gets it to your door — and the last mile is where your market actually talks.' },
        { t: 'form', surface: 'day', payoff: 'In one call: the platforms your tools can’t reach, flowing back into the stack you already run.' },
      ],
    },
  };

  C._order = ['specimen', 'split', 'tangle', 'lastmile'];
  C._blurb = {
    specimen: 'Type is the image. For the exec who needs the big idea, fast.',
    split: 'Always-on vigilance. For the comms & risk lead who fears the 3am blow-up.',
    tangle: 'The nonlinear conversation, read whole in 3D. For the insights team.',
    lastmile: 'Meltwater’s highways, MessyNet’s last-mile streets. For coverage buyers.',
  };

  window.MN = window.MN || {};
  window.MN.concepts = C;
})();
