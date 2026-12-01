/* Estimated scoring for independent practice.
   ITP section ranges and the total formula are the published endpoints
   (Listening and Structure 31–68, Reading 31–67, total 310–677).
   ETS does not publish the raw-to-scaled conversion, so section scales here
   are a straight line between those endpoints. The total is
   round((L + S + R) × 10 / 3), which is the standard ITP total formula.
   iBT bands use the 2026 concordance between 0–30 section scores and 1–6
   bands (ETS score-scale update, Table 6) and the 1–6 overall average. */
(function (root) {
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  function scaleLinear(raw, maxRaw, minS, maxS) {
    const r = clamp(raw, 0, maxRaw);
    if (maxRaw <= 0) return minS;
    return minS + Math.round((r / maxRaw) * (maxS - minS));
  }

  function itpSections(listeningRaw, structureRaw, readingRaw) {
    const listening = scaleLinear(listeningRaw, 50, 31, 68);
    const structure = scaleLinear(structureRaw, 40, 31, 68);
    const reading = scaleLinear(readingRaw, 50, 31, 67);
    const total = Math.round(((listening + structure + reading) * 10) / 3);
    return { listening, structure, reading, total };
  }

  const READING_BANDS = [[6, 29, 30], [5.5, 27, 28], [5, 24, 26], [4.5, 22, 23], [4, 18, 21], [3.5, 12, 17], [3, 6, 11], [2.5, 4, 5], [2, 3, 3], [1.5, 2, 2], [1, 0, 1]];
  const LISTENING_BANDS = [[6, 28, 30], [5.5, 26, 27], [5, 22, 25], [4.5, 20, 21], [4, 17, 19], [3.5, 13, 16], [3, 9, 12], [2.5, 6, 8], [2, 4, 5], [1.5, 2, 3], [1, 0, 1]];
  const WRITING_BANDS = [[6, 29, 30], [5.5, 27, 28], [5, 24, 26], [4.5, 21, 23], [4, 17, 20], [3.5, 15, 16], [3, 13, 14], [2.5, 11, 12], [2, 7, 10], [1.5, 3, 6], [1, 0, 2]];
  const SPEAKING_BANDS = [[6, 28, 30], [5.5, 27, 27], [5, 25, 26], [4.5, 23, 24], [4, 20, 22], [3.5, 18, 19], [3, 16, 17], [2.5, 13, 15], [2, 10, 12], [1.5, 5, 9], [1, 0, 4]];

  const TOTAL_RANGES = {
    6: [114, 120], 5.5: [107, 113], 5: [95, 106], 4.5: [86, 94], 4: [72, 85],
    3.5: [58, 71], 3: [44, 57], 2.5: [34, 43], 2: [24, 33], 1.5: [12, 23], 1: [0, 11]
  };

  function bandFrom30(score, table) {
    const s = clamp(Math.round(score), 0, 30);
    for (let i = 0; i < table.length; i++) {
      if (s >= table[i][1] && s <= table[i][2]) return table[i][0];
    }
    return 1;
  }

  function rawTo30(raw, max) {
    if (max <= 0) return 0;
    return clamp(Math.round((raw / max) * 30), 0, 30);
  }

  function roundHalfBand(avg) {
    return Math.round(avg * 2) / 2;
  }

  function cefr(band) {
    if (band >= 6) return "C2";
    if (band >= 5) return "C1";
    if (band >= 4) return "B2";
    if (band >= 3) return "B1";
    if (band >= 2) return "A2";
    return "A1";
  }

  function comparable120(band) {
    const range = TOTAL_RANGES[band] || TOTAL_RANGES[1];
    return { lo: range[0], hi: range[1], midpoint: (range[0] + range[1]) / 2 };
  }

  function ibtFromRaw(readingRaw, readingMax, listeningRaw, listeningMax, writingRaw, speakingRaw) {
    const reading30 = rawTo30(readingRaw, readingMax);
    const listening30 = rawTo30(listeningRaw, listeningMax);
    const writing30 = rawTo30(writingRaw, 20);
    const speaking30 = rawTo30(speakingRaw, 55);
    const reading = bandFrom30(reading30, READING_BANDS);
    const listening = bandFrom30(listening30, LISTENING_BANDS);
    const writing = bandFrom30(writing30, WRITING_BANDS);
    const speaking = bandFrom30(speaking30, SPEAKING_BANDS);
    const overall = roundHalfBand((reading + listening + writing + speaking) / 4);
    const total120 = comparable120(overall);
    const summed = reading30 + listening30 + writing30 + speaking30;
    return {
      reading: { band: reading, scaled30: reading30, raw: readingRaw, max: readingMax },
      listening: { band: listening, scaled30: listening30, raw: listeningRaw, max: listeningMax },
      writing: { band: writing, scaled30: writing30, raw: writingRaw, max: 20 },
      speaking: { band: speaking, scaled30: speaking30, raw: speakingRaw, max: 55 },
      overall: overall,
      cefr: cefr(overall),
      comparable: total120,
      summed30: summed
    };
  }

  const SKILL_LABELS = {
    "subject-verb-agreement": "Subject-verb agreement",
    "parallelism": "Parallelism",
    "word-form": "Word form",
    "articles": "Articles",
    "verb-tense": "Verb tense",
    "reduced-clauses": "Reduced clauses",
    "inversion": "Inversion",
    "prepositions": "Prepositions",
    "vocabulary": "Vocabulary",
    "pronoun-agreement": "Pronoun agreement",
    "comparatives": "Comparatives",
    "conjunctions": "Conjunctions",
    "listening-gist": "Listening · gist",
    "listening-detail": "Listening · detail",
    "listening-inference": "Listening · inference",
    "listening-purpose": "Listening · purpose",
    "listening-idiom": "Listening · idiom or tone",
    "listening-prediction": "Listening · prediction",
    "reading-main-idea": "Reading · main idea",
    "reading-detail": "Reading · detail",
    "reading-inference": "Reading · inference",
    "reading-vocab": "Reading · vocabulary in context",
    "reading-reference": "Reading · reference",
    "sentence-structure": "Sentence structure",
    "complete-the-words": "Complete the Words",
    "daily-life": "Read in Daily Life",
    "academic-passage": "Read an Academic Passage",
    "choose-response": "Listen and Choose a Response",
    "conversation": "Listen to a Conversation",
    "announcement": "Listen to an Announcement",
    "academic-talk": "Listen to an Academic Talk",
    "build-sentence": "Build a Sentence"
  };

  function skillLabel(skill) { return SKILL_LABELS[skill] || skill; }

  root.TOEFL_SCORE = {
    scaleLinear: scaleLinear,
    itpSections: itpSections,
    ibtFromRaw: ibtFromRaw,
    bandFrom30: bandFrom30,
    rawTo30: rawTo30,
    roundHalfBand: roundHalfBand,
    cefr: cefr,
    comparable120: comparable120,
    skillLabel: skillLabel,
    SKILL_LABELS: SKILL_LABELS
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
