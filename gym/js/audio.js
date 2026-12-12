/* Original audio bus. Music mute affects music only. */
const AudioBus = {
  musicMuted: false,
  _ducked: false,
  unlocked: false,
  musicNodes: {},
  current: null,
  sfxBuf: {},
  ctx: null,
  musicGain: null,
  sfxGain: null,
  voiceEl: null,
  gender: "guy",

  async init() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.musicGain.connect(this.ctx.destination);
    this.sfxGain.connect(this.ctx.destination);
    this.musicMeter = this.ctx.createAnalyser(); this.sfxMeter = this.ctx.createAnalyser();
    this.musicGain.connect(this.musicMeter); this.sfxGain.connect(this.sfxMeter);
    this.musicGain.gain.value = this.musicMuted ? 0 : 0.42;
    this.sfxGain.gain.value = 0.7;
    this._hookInterruptions();
    const mus = ["menu_theme", "gym_loop", "minigame_hype", "results_sting", "results_sting_low", "huss_bed"];
    const sfx = ["footstep","clank","rep_tick","mash_pop","star_chime","fail_boing","level_up",
      "reveal_swoosh","count_beep","count_go","ui_tap","success_ding","drop_thud","timer_warn",
      "xray_scan","body_bwoop","dumbbell_pickup","coach_whistle","slide_up","slide_down","belt_whir","crowd_ooh","heartbeat",
      "rope_whoosh","ball_thump","jump_boing","row_swoosh","stretch_creak","stack_clink","unlock_fanfare","bike_tick","huss","huss_burst","cartoon_boing","effort","weight_clank","whoosh","buzzer","cha_ching","cheer","airhorn","shoe_squeak","timer_tick","sad_trombone"];
    await Promise.all([
      ...mus.map(async n => { this.musicNodes[n] = await this._buf(`audio/music/${n}.ogg`); }),
      ...sfx.map(async n => { this.sfxBuf[n] = await this._buf(`audio/sfx/${n}.ogg`); })
    ]);
  },

  async _buf(url) {
    const r = await fetch(url);
    const a = await r.arrayBuffer();
    return this.ctx.decodeAudioData(a);
  },

  async unlock() {
    if (this.ctx && this.ctx.state !== "running") { try { await this.ctx.resume(); } catch (e) {} }
    this.unlocked = true;
  },

  /* iOS suspends/"interrupts" the AudioContext and pauses the media element when a notification, call or app switch happens, and never resumes
     them by itself. ensureRunning() is awaited before every voice line; _recover() runs on every signal that the interruption may be over. */
  async ensureRunning() {
    if (!this.ctx || this.ctx.state === "running") return;
    try { await Promise.race([this.ctx.resume(), new Promise(r => setTimeout(r, 700))]); } catch (e) {}
  },
  _hookInterruptions() {
    if (this._hooked) return; this._hooked = true;
    const rec = why => { this._recover(why); };
    this.ctx.onstatechange = () => {
      const st = this.ctx.state;
      if (st === "running") rec("ctx-running");
      else { const v = this._v; if (v && !v.done) { v.interrupted = true; this._holdFallback(v); } }
    };
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") rec("visible"); });
    window.addEventListener("pageshow", () => rec("pageshow"));
    window.addEventListener("focus", () => rec("focus"));
    // one tap anywhere resumes a context / line that iOS refused to resume without a gesture
    ["pointerdown", "touchend", "click"].forEach(ev => document.addEventListener(ev, () => { if (this._needTap) rec("tap"); }, true));
  },
  /* resume the context, and if the current line was cut off (element paused/not playing) replay it from its start */
  async _recover(why) {
    if (!this.ctx) return;
    this._recoveries = (this._recoveries || 0) + 1;
    if (this.ctx.state !== "running") { try { await Promise.race([this.ctx.resume(), new Promise(r => setTimeout(r, 700))]); } catch (e) {} }
    const v = this._v;
    if (!v || v.done || v.stopped) { this._needTap = this.ctx.state !== "running"; return; }
    const el = v.el;
    if (this.ctx.state !== "running" && !v.blocked) { this._needTap = true; return; }
    if (el.paused && !el.ended) {
      try { el.currentTime = 0; } catch (e) {}
      v.replays++; this.lastReplay = { key: v.key, why, at: performance.now() };
      try { await el.play(); v.blocked = false; this._needTap = false; this._armFallback(v); }
      catch (e) { v.blocked = true; this._needTap = true; }
    } else this._needTap = this.ctx.state !== "running";
  },
  _scheduleRecover(v) {                       // element paused by the OS: try again right away, then back off while it stays paused
    [150, 600, 1500, 3500].forEach(ms => setTimeout(() => { if (this._v === v && !v.done && !v.stopped && v.el.paused && !v.el.ended) this._recover("pause-retry"); }, ms));
  },
  /* fallback: only if the audio never ends. Based on the clip's own duration + 1 s (re-armed on every play/timeupdate), never a short fixed time. */
  _armFallback(v) {
    clearTimeout(v.fb);
    const d = v.el.duration, known = isFinite(d) && d > 0;
    const left = known ? Math.max(0, d - (v.el.currentTime || 0)) * 1000 + 1000 : 20000;
    v.fb = setTimeout(() => this._voiceFinish(v, "timeout"), left);
  },
  _holdFallback(v) { clearTimeout(v.fb); v.fb = setTimeout(() => this._voiceFinish(v, "timeout"), 30000); },
  _voiceFinish(v, how) {
    if (v.done) return; v.done = true; clearTimeout(v.fb); clearTimeout(v.errT);
    if (this._v === v) { this._v = null; this.voiceEl = null; if (v.duckIt) this.duck(false); }
    v.res({ how, cancelled: how === "cancel" });
  },

  setMuted(on) {
    this.musicMuted = !!on;
    this._applyMusicGain();
    if (window.GYM_CONFIG) window.GYM_CONFIG.musicMuted = on;
  },
  _musicTarget() { return this.musicMuted ? 0 : (this._ducked ? 0.08 : 0.42); },
  _applyMusicGain(ramp = 0.12) {
    if (!this.musicGain || !this.ctx) return;
    const g = this.musicGain.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(this._musicTarget(), t + ramp);
  },
  duck(on) {
    this._ducked = !!on;
    this._applyMusicGain(on ? 0.1 : 0.25);
  },

  /* Music plays from decoded buffers: sample-accurate, gapless loops
     (media elements misread some Ogg durations and cut loops early). */
  playMusic(name) {
    const buf = this.musicNodes[name];
    if (!this.ctx || !buf) return;
    if (this.current && this.current.name === name) return;
    this.stopMusic();
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = !name.startsWith("results");
    src.connect(this.musicGain);
    src.start();
    const cur = { name, src };
    if (!src.loop) src.onended = () => { if (this.current === cur) this.current = null; };
    this.current = cur;
  },

  stopMusic() {
    if (this.current) { try { this.current.src.stop(); } catch (e) {} this.current.src.disconnect(); }
    this.current = null;
  },

  playSfx(name, rate) {
    if (!this.ctx || !this.sfxBuf[name]) return;
    if (this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    const src = this.ctx.createBufferSource();
    src.buffer = this.sfxBuf[name];
    src.playbackRate.value = rate || 1;
    src.connect(this.sfxGain);
    src.start();
  },

  playVoice(key) {
    if (this._v) { this._v.stopped = true; try { this._v.el.pause(); } catch (e) {} this._voiceFinish(this._v, "cancel"); }
    if (this.ctx && this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    const path = `audio/voice/${this.gender}/${key}.mp3`;
    const el = new Audio(path);
    el.volume = 1; el.preload = "auto";
    const v = { el, key, done: false, stopped: false, interrupted: false, blocked: false, replays: 0, t0: performance.now(), duckIt: key === "listen_order" || key === "video_intro" || /^[a-z]{1,3}\d+$/i.test(key) };
    v.promise = new Promise(res => { v.res = res; });
    this._v = v; this.voiceEl = el;
    if (v.duckIt) this.duck(true);
    this._armFallback(v);
    el.addEventListener("ended", () => this._voiceFinish(v, "ended"));
    el.addEventListener("error", () => { clearTimeout(v.fb); v.errT = setTimeout(() => this._voiceFinish(v, "error"), 2500); });   // clip failed to load: short reading pause
    el.addEventListener("loadedmetadata", () => this._armFallback(v));
    el.addEventListener("timeupdate", () => { if (!el.paused) this._armFallback(v); });
    el.addEventListener("waiting", () => { clearTimeout(v.fb); v.fb = setTimeout(() => this._voiceFinish(v, "timeout"), 20000); });
    el.addEventListener("playing", () => { v.interrupted = false; this._armFallback(v); });
    el.addEventListener("pause", () => { if (!v.done && !v.stopped && !el.ended) { this._holdFallback(v); this._scheduleRecover(v); } });
    const p = el.play();
    if (p && p.catch) p.catch(() => { v.blocked = true; this._needTap = true; this._holdFallback(v); this._armFallback(v); });
    return el;
  },

  stopVoice() {
    if (this._v) { this._v.stopped = true; try { this._v.el.pause(); } catch (e) {} this._voiceFinish(this._v, "cancel"); }
    this.voiceEl = null;
    this.duck(false);
  },

  /* play one coach line and resolve {cancelled} only after it has really ended (+ gap ms). Cancelled when skipped/replaced. */
  async sayLine(key, gap = 500) {
    await this.ensureRunning();
    this.playVoice(key);
    const v = this._v, r = await v.promise;
    if (r.cancelled) return { cancelled: true, how: r.how };
    await new Promise(res => setTimeout(res, gap));
    return { cancelled: false, how: r.how };
  },
  /* resolve once the line that is playing now has ended (+ gap ms); resolves at once when nothing is playing */
  async voiceDone(gap = 500) {
    const v = this._v; if (!v || v.done) return { cancelled: false, how: "none" };
    const r = await v.promise;
    if (r.cancelled) return { cancelled: true, how: r.how };
    await new Promise(res => setTimeout(res, gap));
    return { cancelled: false, how: r.how };
  },

  /* Huss chant is SFX (music mute leaves it on). The calm 8-bit bed rides the music bus. */
  playHuss(kind) {
    const now = (this.ctx && this.ctx.currentTime) || 0;
    if (this._hussAt && now - this._hussAt < 1.15) return; // don't stack bursts
    this._hussAt = now;
    this.playSfx(kind === "single" ? "huss" : "huss_burst");
    this._hussBed();
    this._hussPop();
  },
  _hussBed() {
    if (this.musicMuted || !this.ctx || !this.musicNodes.huss_bed) return;
    const now = this.ctx.currentTime;
    if (this._bedAt && now - this._bedAt < 3.5) return;
    try { if (this._bedSrc) this._bedSrc.stop(); } catch (e) {}
    const src = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    g.gain.value = 0.45;
    src.buffer = this.musicNodes.huss_bed;
    src.connect(g); g.connect(this.musicGain);
    src.start();
    this._bedSrc = src; this._bedAt = now;
  },
  _hussPop() {
    const root = document.getElementById("huss-pops");
    if (!root) return;
    const n = document.createElement("div");
    n.className = "huss-pop";
    n.textContent = "HUSS!";
    n.style.left = (28 + Math.random() * 44) + "%";
    n.style.top = (22 + Math.random() * 36) + "%";
    n.style.setProperty("--rot", ((Math.random() * 16) - 8) + "deg");
    root.appendChild(n);
    setTimeout(() => n.remove(), 800);
  },

  /* RMS level after each bus gain (used by the headless audio check) */
  level(which) {
    const a = which === "music" ? this.musicMeter : this.sfxMeter;
    const buf = new Float32Array(a.fftSize); a.getFloatTimeDomainData(buf);
    let s = 0; for (const v of buf) s += v * v; return Math.sqrt(s / buf.length);
  },
  report() {
    const music = Object.fromEntries(Object.entries(this.musicNodes).map(([k, b]) => [k, b ? +b.duration.toFixed(2) : null]));
    const sfx = Object.fromEntries(Object.entries(this.sfxBuf).map(([k, b]) => [k, b ? +b.duration.toFixed(2) : null]));
    return { music, sfx, ctx: this.ctx.state };
  },

  /* 3 short mid beeps, then a higher brighter GO. Original cue. */
  async countdown(onTick) {
    const gap = 520;
    for (let i = 3; i >= 1; i--) {
      if (onTick) onTick(String(i));
      this.playSfx("count_beep");
      await new Promise(r => setTimeout(r, gap));
    }
    if (onTick) onTick("GO!");
    this.playSfx("count_go");
    await new Promise(r => setTimeout(r, 420));
  }
};
window.AudioBus = AudioBus;
