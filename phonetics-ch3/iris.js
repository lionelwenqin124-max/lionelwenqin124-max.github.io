/* Iris clip map + playback for Phonetics Ch.3 / Ch.4.
   say() in app.js calls IRIS.say(text, rate). Clips are data URIs in
   window.IRIS_DATA (iris-clips.js). Missing or failed clips fall back
   to speechSynthesis. Audio is created lazily on a user tap (iOS-safe). */
window.IRIS_CLIPS = {
  "above": "above.mp3",
  "bed": "bed.mp3",
  "bird": "bird.mp3",
  "boat": "boat.mp3",
  "bought": "bought.mp3",
  "calm": "calm.mp3",
  "come": "come.mp3",
  "cook": "cook.mp3",
  "cup": "cup.mp3",
  "day": "day.mp3",
  "dip": "dip.mp3",
  "draw": "draw.mp3",
  "father": "father.mp3",
  "food": "food.mp3",
  "foot": "foot.mp3",
  "fur": "fur.mp3",
  "further": "further.mp3",
  "god": "god.mp3",
  "got": "got.mp3",
  "house": "house.mp3",
  "lawn": "lawn.mp3",
  "like": "like.mp3",
  "mat": "mat.mp3",
  "mate": "mate.mp3",
  "meet": "meet.mp3",
  "met": "met.mp3",
  "mit": "mit.mp3",
  "sad": "sad.mp3",
  "said": "said.mp3",
  "say": "say.mp3",
  "sea": "sea.mp3",
  "seal": "seal.mp3",
  "seat": "seat.mp3",
  "sir": "sir.mp3",
  "sit": "sit.mp3",
  "soak": "soak.mp3",
  "sofa": "sofa.mp3",
  "swan": "swan.mp3",
  "system": "system.mp3",
  "taught": "taught.mp3",
  "teacher": "teacher.mp3",
  "time": "time.mp3",
  "toast": "toast.mp3",
  "toaster": "toaster.mp3",
  "too": "too.mp3",
  "took": "took.mp3",
  "toy": "toy.mp3",
  "track": "track.mp3",
  "troop": "troop.mp3",
  "two": "two.mp3",
  "word": "word.mp3"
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
