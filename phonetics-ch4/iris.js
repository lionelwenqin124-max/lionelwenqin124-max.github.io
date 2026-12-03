/* Iris clip map + playback for Phonetics Ch.3 / Ch.4.
   say() in app.js calls IRIS.say(text, rate). Clips are data URIs in
   window.IRIS_DATA (iris-clips.js). Missing or failed clips fall back
   to speechSynthesis. Audio is created lazily on a user tap (iOS-safe). */
window.IRIS_CLIPS = {
  "affricates": "affricates.mp3",
  "approximants": "approximants.mp3",
  "back consonants": "back-consonants.mp3",
  "bin": "bin.mp3",
  "chin": "chin.mp3",
  "cognates": "cognates.mp3",
  "continuants": "continuants.mp3",
  "do": "do.mp3",
  "fine": "fine.mp3",
  "fricatives": "fricatives.mp3",
  "front consonants": "front-consonants.mp3",
  "give": "give.mp3",
  "glides": "glides.mp3",
  "horse": "horse.mp3",
  "jean": "jean.mp3",
  "kid": "kid.mp3",
  "lice": "lice.mp3",
  "liquids": "liquids.mp3",
  "manner of articulation": "manner-of-articulation.mp3",
  "mint": "mint.mp3",
  "nasals": "nasals.mp3",
  "nice": "nice.mp3",
  "obstruents": "obstruents.mp3",
  "pin": "pin.mp3",
  "place of articulation": "place-of-articulation.mp3",
  "race": "race.mp3",
  "rouge": "rouge.mp3",
  "semivowels": "semivowels.mp3",
  "ship": "ship.mp3",
  "sibilants": "sibilants.mp3",
  "sing": "sing.mp3",
  "sonorants": "sonorants.mp3",
  "stops or plosives": "stops-or-plosives.mp3",
  "Sue": "sue.mp3",
  "sue": "sue.mp3",
  "syllabic consonants": "syllabic-consonants.mp3",
  "they": "they.mp3",
  "think": "think.mp3",
  "two": "two.mp3",
  "vine": "vine.mp3",
  "voicing": "voicing.mp3",
  "why": "why.mp3",
  "wind": "wind.mp3",
  "yes": "yes.mp3",
  "zoo": "zoo.mp3"
};

window.IRIS = (function () {
  const cache = {};
  let current = null;

  function stop() {
    if (current) {
      try { current.pause(); current.currentTime = 0; } catch (e) {}
    }
    current = null;
    try { speechSynthesis.cancel(); } catch (e) {}
  }

  function slugFor(t) {
    const map = window.IRIS_CLIPS || {};
    const raw = String(t == null ? '' : t);
    if (map[raw]) return map[raw];
    const trimmed = raw.trim();
    if (map[trimmed]) return map[trimmed];
    const lo = trimmed.toLowerCase();
    if (map[lo]) return map[lo];
    const stem = trimmed.split(' (')[0];
    if (stem !== trimmed) {
      if (map[stem]) return map[stem];
      if (map[stem.toLowerCase()]) return map[stem.toLowerCase()];
    }
    return null;
  }

  function dataFor(slug) {
    const data = window.IRIS_DATA || {};
    if (!slug) return null;
    if (data[slug]) return data[slug];
    const bare = String(slug).replace(/\.mp3$/i, '');
    if (data[bare]) return data[bare];
    return null;
  }

  function fallback(t, rate) {
    try {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'en-US';
      const v = speechSynthesis.getVoices().find(v => /en[-_]US/i.test(v.lang));
      if (v) u.voice = v;
      u.rate = rate;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  function say(t, rate) {
    if (rate == null) rate = 0.9;
    stop();
    const slug = slugFor(t);
    const src = dataFor(slug);
    if (!slug || !src) { fallback(t, rate); return; }
    let a = cache[slug];
    if (!a) {
      a = new Audio(src);
      cache[slug] = a;
    }
    try { a.pause(); a.currentTime = 0; } catch (e) {}
    try { a.playbackRate = rate; } catch (e) {}
    current = a;
    const fail = function () {
      if (current === a) current = null;
      fallback(t, rate);
    };
    a.onerror = fail;
    a.onended = function () { if (current === a) current = null; };
    const p = a.play();
    if (p && p.catch) p.catch(fail);
  }

  return { say: say, stop: stop, slugFor: slugFor };
})();
