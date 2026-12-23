// Audio engine: YouTube instrumental Christmas BGM (loop + auto-duck), Grok Iris clips, SpeechSynthesis fallback, and WebAudio Christmas & Silly SFX.
(function () {
  const IRIS_KEYS = new Set([
    "father", "mother", "brother", "sister", "grandpa", "grandma",
    "that_s_father", "that_s_mother", "that_s_brother", "that_s_sister", "that_s_grandpa", "that_s_grandma",
    "great_job", "good_job", "yay", "wonderful", "you_did_it", "super", "hooray",
    "let_s_play", "thank_you_sweetie", "thank_you_i_love_you"
  ]);

  let ctx = null;
  let bgmEl = null;
  let currentVoiceEl = null;
  let unlocked = false;
  let musicOn = true;
  let muted = false;
  let duckCount = 0;
  const BGM_NORMAL = 0.34;
  const BGM_DUCKED = 0.10;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function ensureBgm() {
    if (!bgmEl) {
      bgmEl = new Audio(window.__BGM_DATA__ || "audio/bgm_christmas.mp3");
      bgmEl.loop = true;
      bgmEl.preload = "auto";
      bgmEl.volume = BGM_NORMAL;
    }
    return bgmEl;
  }

  function applyBgmVolume() {
    if (!bgmEl) return;
    if (muted || !musicOn) {
      bgmEl.pause();
      return;
    }
    bgmEl.volume = duckCount > 0 ? BGM_DUCKED : BGM_NORMAL;
    if (unlocked && !document.hidden && bgmEl.paused) {
      bgmEl.play().catch(() => {});
    }
  }

  function duckStart() {
    duckCount++;
    if (bgmEl && !muted && musicOn) bgmEl.volume = BGM_DUCKED;
  }

  function duckEnd() {
    duckCount = Math.max(0, duckCount - 1);
    if (bgmEl && !muted && musicOn && duckCount === 0) {
      bgmEl.volume = BGM_NORMAL;
    }
  }

  function unlock() {
    unlocked = true;
    ensureCtx();
    ensureBgm();
    applyBgmVolume();
  }

  function setMusic(on) {
    musicOn = !!on;
    applyBgmVolume();
  }

  function setMuted(isMuted) {
    muted = !!isMuted;
    if (muted) {
      stopVoice();
      if (bgmEl) bgmEl.pause();
    } else {
      applyBgmVolume();
    }
  }

  function stopVoice() {
    if (currentVoiceEl) {
      try { currentVoiceEl.pause(); currentVoiceEl.currentTime = 0; } catch {}
      currentVoiceEl = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    duckCount = 0;
    if (bgmEl && !muted && musicOn) bgmEl.volume = BGM_NORMAL;
  }

  function playIris(key) {
    return new Promise((resolve) => {
      if (muted || !IRIS_KEYS.has(key)) return resolve(false);
      stopVoice();
      const el = new Audio((window.__IRIS_PACK__ && window.__IRIS_PACK__[key]) || ("audio/iris/" + key + ".mp3"));
      currentVoiceEl = el;
      duckStart();
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        if (currentVoiceEl === el) currentVoiceEl = null;
        duckEnd();
        resolve(ok);
      };
      el.addEventListener("ended", () => finish(true), { once: true });
      el.addEventListener("error", () => finish(false), { once: true });
      el.play().catch(() => finish(false));
    });
  }

  function pickEnglishVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const en = voices.filter((v) => /^en/i.test(v.lang));
    return (
      en.find((v) => /Samantha|Karen|Moira|Tessa|Google US English/i.test(v.name)) ||
      en.find((v) => /en-US/i.test(v.lang)) ||
      en[0] ||
      null
    );
  }

  function speakTTS(text, rate = 0.92, pitch = 1.08) {
    return new Promise((resolve) => {
      if (muted || !("speechSynthesis" in window)) return resolve(false);
      try { window.speechSynthesis.cancel(); } catch {}
      const u = new SpeechSynthesisUtterance(text);
      const v = pickEnglishVoice();
      if (v) u.voice = v;
      u.lang = "en-US";
      u.rate = rate;
      u.pitch = pitch;
      duckStart();
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        duckEnd();
        resolve(true);
      };
      u.onend = finish;
      u.onerror = finish;
      window.speechSynthesis.speak(u);
      setTimeout(finish, 4500);
    });
  }

  async function speakWord(id, label) {
    if (muted) return;
    if (IRIS_KEYS.has(id)) {
      const ok = await playIris(id);
      if (ok) return;
    }
    await speakTTS(label, 0.9, 1.1);
  }

  async function speakCorrect(id, label) {
    if (muted) return;
    const praiseList = ["great_job", "good_job", "yay", "wonderful", "super", "hooray"];
    const praise = praiseList[Math.floor(Math.random() * praiseList.length)];
    const thatsKey = "that_s_" + id;
    if (IRIS_KEYS.has(thatsKey)) {
      await playIris(thatsKey);
      await playIris(praise);
    } else {
      await speakTTS("That's " + label + "! Merry Christmas!", 0.92, 1.1);
      await playIris(praise);
    }
  }

  // --- WebAudio Christmas & Silly SFX ---
  function tone(freq, start, dur, type = "sine", vol = 0.16, freqEnd = null) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + start;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function sfxPop() {
    tone(520, 0, 0.09, "triangle", 0.16, 760);
  }

  function sfxJingle() {
    if (muted) return;
    // Sparkling sleigh-bell arpeggio
    const notes = [1318.5, 1567.9, 1760, 2093, 2637];
    notes.forEach((f, i) => {
      tone(f, i * 0.055, 0.24, "sine", 0.09);
      tone(f * 2, i * 0.055, 0.12, "triangle", 0.035);
    });
  }

  function sfxGiftCorrect() {
    if (muted) return;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    chord.forEach((f, i) => {
      tone(f, i * 0.06, 0.42, "triangle", 0.14);
      tone(f * 2, i * 0.06 + 0.02, 0.25, "sine", 0.05);
    });
  }

  function sfxWrongBoing() {
    if (muted) return;
    // Silly cartoon rubber boing + playful oops bloop (never scary!)
    tone(190, 0.0, 0.24, "sawtooth", 0.12, 420);
    tone(410, 0.16, 0.28, "triangle", 0.16, 150);
    tone(260, 0.36, 0.22, "sine", 0.13, 180);
  }

  function sfxSillyGameOver() {
    if (muted) return;
    // Comic slide-whistle down -> rubber boing -> goofy tuba honk-honk!
    tone(1180, 0.0, 0.48, "sine", 0.16, 260);
    tone(220, 0.46, 0.22, "triangle", 0.18, 490);
    tone(490, 0.62, 0.22, "triangle", 0.16, 160);
    // Goofy tuba "wah-waaah"
    tone(146.8, 0.86, 0.24, "sawtooth", 0.13, 138);
    tone(130.8, 1.14, 0.48, "sawtooth", 0.14, 108);
  }

  // Pause BGM when iPad screen locks or tab is hidden
  document.addEventListener("visibilitychange", () => {
    if (!bgmEl) return;
    if (document.hidden) {
      bgmEl.pause();
    } else if (unlocked && musicOn && !muted) {
      bgmEl.play().catch(() => {});
    }
  });

  window.SFX = {
    unlock,
    setMusic,
    setMuted,
    stopVoice,
    playIris,
    speakTTS,
    speakWord,
    speakCorrect,
    sfxPop,
    sfxJingle,
    sfxGiftCorrect,
    sfxWrongBoing,
    sfxSillyGameOver,
    isIris: (k) => IRIS_KEYS.has(k),
  };
})();
