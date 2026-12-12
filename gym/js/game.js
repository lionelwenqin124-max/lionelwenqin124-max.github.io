/* Gym game: 20 stations, finish at least GOAL to unlock the end screen. Local build, not deployed. */
const GOAL = 5;
const TEST = new URLSearchParams(location.search).has("test");
const Game = {
  state: "boot",
  data: null,
  benchSteps: null,
  gender: "male",
  bodyType: "weak",
  current: null,
  stepIndex: 0,
  stepScores: [],
  machineStars: {},
  machineScore: {},   // per machine: combined score 0-100 (setup + set)
  machineAcc: {},     // per machine: setup-step accuracy 0-100
  keptGoing: false,   // chose "Keep going" after the GOAL pop-up -> red QUIT button in the gym
  done: [],
  focus: 100,
  muscle: 20,
  fat: 40,
  phaseBScore: 0,
  lastStars: 0,
  t0: 0,
  allStepScores: [],

  async start() {
    const [machines, videoSteps, lionelSteps] = await Promise.all([
      fetch("data/machines.json").then(r => r.json()),
      fetch("data/bench_steps_video.json").then(r => r.json()),
      fetch("data/bench_steps_lionel.json").then(r => r.json())
    ]);
    this.data = machines;
    const src = (window.GYM_CONFIG && window.GYM_CONFIG.benchStepsSource) || "video";
    if (src === "lionel" && lionelSteps.steps && lionelSteps.steps.length) {
      this.benchSteps = lionelSteps.steps;
    } else {
      this.benchSteps = videoSteps.steps;
    }
    this.data.bench.steps = this.benchSteps;

    await AudioBus.init();
    const canvas = document.getElementById("view");
    await GymScene.init(canvas);

    this._bindUI();
    this._loop();

    const scene = new URLSearchParams(location.search).get("scene");
    if (scene) await this._jump(scene);
    else this.show("title");
    window.GYM_READY = true;
  },

  _bindUI() {
    const $ = id => document.getElementById(id);
    $("btn-enter").onclick = async () => {
      await AudioBus.unlock();
      AudioBus.playSfx("ui_tap");
      AudioBus.playMusic("menu_theme");
      this.show("select");
    };
    document.querySelectorAll("[data-body]").forEach(b => {
      b.onclick = () => {
        AudioBus.playSfx("ui_tap");
        document.querySelectorAll("[data-body]").forEach(x => x.classList.remove("on"));
        b.classList.add("on");
        this.bodyType = b.dataset.body;
        this._previewAvatar();
      };
    });
    document.querySelectorAll("[data-gender]").forEach(b => {
      b.onclick = () => {
        AudioBus.playSfx("ui_tap");
        document.querySelectorAll("[data-gender]").forEach(x => x.classList.remove("on"));
        b.classList.add("on");
        this.gender = b.dataset.gender;
        this._previewAvatar();
      };
    });
    $("btn-go-gym").onclick = () => {
      if (!Character.isReady(`${this.bodyType}_${this.gender}`)) return;     // still loading the chosen model
      AudioBus.playSfx("ui_tap");
      AudioBus.gender = this.gender === "female" ? "jenny" : "guy";
      this._previewAvatar();
      AudioBus.playVoice("pick_go");
      AudioBus.playMusic("gym_loop");
      this.t0 = performance.now();
      this.show("gym");
      document.getElementById("walk-ui").classList.add("hidden");
      GymScene.labelsOn = false;
      GymScene.onXrayDone = () => {
        if (this.state !== "gym") return;
        GymScene.labelsOn = true;
        document.getElementById("walk-ui").classList.remove("hidden");
        AudioBus.playVoice("walk_hint");
      };
      GymScene.startXray();
    };
    $("btn-interact").onclick = () => this.tryInteract();
    $("btn-skip-intro").onclick = () => this.beginPhaseA();
    $("btn-music").onclick = () => {
      const on = !AudioBus.musicMuted;
      AudioBus.setMuted(on);
      $("btn-music").classList.toggle("muted", on);
      $("btn-music").textContent = on ? "Music off 音樂關" : "Music 音樂";
    };
    $("btn-again").onclick = () => this.backToGym();
    $("btn-finish").onclick = () => { AudioBus.playSfx("ui_tap"); this.finishWorkout(); };
    $("btn-hide-res").onclick = () => { AudioBus.playSfx("ui_tap"); this.hideResults(); };
    $("btn-show-res").onclick = () => { AudioBus.playSfx("ui_tap"); this.showResults(); };
    $("btn-workout-ok").onclick = () => { AudioBus.playSfx("ui_tap"); location.reload(); };
    $("btn-finish-hud").onclick = () => { AudioBus.playSfx("ui_tap"); this._askQuit(); };
    // finish flow: GOAL pop-up (Finish / Keep going), red QUIT button with a quick confirm
    $("btn-pop-finish").onclick = () => { AudioBus.playSfx("ui_tap"); this._hidePop(); this.finishWorkout(); };
    $("btn-pop-keep").onclick = () => { AudioBus.playSfx("ui_tap"); this._hidePop(); this.keptGoing = true; this.backToGym(); };
    $("btn-quit").onclick = () => { AudioBus.playSfx("ui_tap"); this._askQuit(); };
    $("btn-quit-yes").onclick = () => { AudioBus.playSfx("ui_tap"); $("quit-confirm").classList.add("hidden"); this.finishWorkout(); };
    $("btn-quit-no").onclick = () => { AudioBus.playSfx("ui_tap"); $("quit-confirm").classList.add("hidden"); };
    window.addEventListener("resize", () => this._placeQuit());
    $("btn-close-vid").onclick = () => { $("real-video").classList.add("hidden"); $("real-frame").src = ""; };
    $("btn-real").onclick = () => {
      const m = this.data[this.current];
      if (!m || !m.realVideo) return;
      $("real-frame").src = m.realVideoUrl;
      $("real-video").classList.remove("hidden");
    };

    // joystick
    const stick = $("stick");
    const knob = $("stick-knob");
    const set = (x, y) => {
      const max = 42;
      const l = Math.hypot(x, y) || 1;
      const s = Math.min(1, l / max);
      const nx = (x / l) * s, ny = (y / l) * s;
      knob.style.transform = `translate(${nx * max}px, ${ny * max}px)`;
      GymScene.setJoy(nx, ny);
    };
    const rel = ev => {
      const r = stick.getBoundingClientRect();
      const src = ev.touches ? ev.touches[0] : ev;
      set(src.clientX - (r.left + r.width / 2), src.clientY - (r.top + r.height / 2));
    };
    const end = () => { set(0, 0); knob.style.transform = "translate(0,0)"; };
    let joyDown = false;
    stick.addEventListener("pointerdown", e => { joyDown = true; stick.setPointerCapture(e.pointerId); rel(e); });
    stick.addEventListener("pointermove", e => { if (joyDown) rel(e); });
    stick.addEventListener("pointerup", e => { joyDown = false; end(); });
    stick.addEventListener("pointercancel", e => { joyDown = false; end(); });

    window.addEventListener("keydown", e => {
      if (e.key === "e" || e.key === "E" || e.key === "Enter") this.tryInteract();
    });
  },

  show(name) {
    this.state = name;
    this.resHidden = false; document.getElementById("btn-show-res").classList.add("hidden");
    document.getElementById("btn-hide-res").classList.toggle("hidden", name !== "result");
    document.querySelectorAll(".screen").forEach(s => s.classList.add("hidden"));
    const sc = document.getElementById("screen-" + name);
    if (sc) sc.classList.remove("hidden");
    const hud = document.getElementById("hud");
    const walk = name === "gym";
    hud.classList.toggle("hidden", !(walk || name === "intro" || name === "result"));
    document.getElementById("walk-ui").classList.toggle("hidden", !walk);
    document.getElementById("btn-real").classList.add("hidden");
    // 3D view follows the screen
    const panel = ["select", "intro", "step", "phaseb", "result", "countdown", "fix"].includes(name);
    if (window.TitleV2) { if (name === "title") TitleV2.mount(document.getElementById("screen-title")); else TitleV2.unmount(); }
    if (name === "title") GymScene.setMode("title");
    else if (name === "select") GymScene.setMode("preview", { panel: true });
    else if (name === "gym") { GymScene.labelsOn = true; if (GymScene.mode !== "xray") GymScene.setMode("walk"); }
    else if (name === "workout") GymScene.setMode("walk");
    else if (panel && this.current) { if (GymScene.mode !== "focus" || GymScene.focusId !== this.current) GymScene.snapCamera(); GymScene.setMode("focus", { focus: this.current, panel: true }); }
    this._meters();
  },

  _previewAvatar() {
    document.querySelectorAll("[data-body]").forEach(x => x.classList.toggle("on", x.dataset.body === this.bodyType));
    document.querySelectorAll("[data-gender]").forEach(x => x.classList.toggle("on", x.dataset.gender === this.gender));
    const st = Character.start(this.bodyType);
    this.muscle = st.muscle; this.fat = st.fat;
    GymScene.setAvatar(this.bodyType, this.gender);
    this._meters();
    this._gateSelect();
  },

  /* "Enter the gym" stays disabled (with a spinner) until the chosen body's real model is loaded; the blocky stand-in is never shown.
     Once it is ready: its "after" look, then the other bodies, are prefetched in the background. */
  _gateSelect() {
    const key = `${this.bodyType}_${this.gender}`, btn = document.getElementById("btn-go-gym"), ld = document.getElementById("sel-loading");
    if (!btn || !ld) return;
    const ready = Character.isReady(key) || !Character.REAL[key];
    btn.disabled = !ready; ld.classList.toggle("hidden", ready);
    ld.querySelector(".msg").innerHTML = "Loading… 載入中";
    if (ready) { Character.prefetch(key); return; }
    clearTimeout(this._gateRetry);
    Character.ensureBase(key).then(ok => {
      if (`${this.bodyType}_${this.gender}` !== key) return;           // the choice changed meanwhile; its own call handles it
      if (ok) { this._gateSelect(); return; }
      ld.querySelector(".msg").innerHTML = "Weak connection, retrying… 網路不穩，重試中";
      this._gateRetry = setTimeout(() => { if (`${this.bodyType}_${this.gender}` === key && !Character.isReady(key)) this._gateSelect(); }, 2500);
    });
  },

  backToGym() {
    const id = this.current;
    this._stopDemo();
    GymScene.useMachine(null);
    if (id && GymScene.machines[id]) GymScene.player.position.copy(GymScene.standSpot(id));
    AudioBus.playMusic("gym_loop");
    this.show("gym");
  },

  _meters() {
    const set = (id, v) => { const n = document.querySelector(id); if (n) n.style.width = Math.max(0, Math.min(100, v)) + "%"; };
    set("#m-muscle .fill", this.muscle);
    set("#m-fat .fill", this.fat);
    set("#m-focus .fill", this.focus);
    const pr = document.getElementById("progress");
    if (pr) { const n = this.done.length; pr.innerHTML = n >= GOAL ? `★ ${n} done 完成 <b>FINISH 可結束</b>` : `${n}/${GOAL} <small>machines 器材</small>`; pr.classList.toggle("goal", n >= GOAL); }
    const fb = document.getElementById("btn-finish-hud"); if (fb) fb.classList.add("hidden"); // replaced by the red QUIT button
    const q = document.getElementById("btn-quit");
    if (q) { q.classList.toggle("hidden", !(this.state === "gym" && this.done.length >= GOAL)); this._placeQuit(); }
  },

  /* red QUIT sits top-right, just under the HUD (HUD height differs in portrait / landscape / when it wraps) */
  _placeQuit() {
    const q = document.getElementById("btn-quit"), hud = document.getElementById("hud");
    if (!q || q.classList.contains("hidden")) return;
    const r = hud && !hud.classList.contains("hidden") ? hud.getBoundingClientRect() : null;
    q.style.top = Math.round((r ? r.bottom : 0) + 8) + "px";
  },
  _askQuit() {
    if (this.state !== "gym") return;
    document.getElementById("quit-confirm").classList.remove("hidden"); this._preloadEnding();
  },
  /* results screen: hide the panel to look at the character waving, then bring it back */
  hideResults() {
    if (this.state !== "result" || this.resHidden) return;
    this.resHidden = true;
    document.getElementById("screen-result").classList.add("hidden");
    document.getElementById("hud").classList.add("hidden");
    document.getElementById("btn-show-res").classList.remove("hidden"); document.getElementById("btn-hide-res").classList.add("hidden");
    GymScene.setMode("hero");
  },
  showResults() {
    if (this.state !== "result" || !this.resHidden) return;
    this.resHidden = false;
    document.getElementById("btn-show-res").classList.add("hidden"); document.getElementById("btn-hide-res").classList.remove("hidden");
    document.getElementById("screen-result").classList.remove("hidden");
    document.getElementById("hud").classList.remove("hidden");
    GymScene.useMachine(this.current, "stand"); GymScene.char.setPose("wave");
    GymScene.setMode("focus", { focus: this.current, panel: true });
    if (this._goalPending) { this._goalPending = false; this._showGoalPop(); }
  },
  _showGoalPop() {
    if (this.state !== "result") return;
    if (this.resHidden) { this._goalPending = true; return; }
    const n = this.done.length, pop = document.getElementById("goal-pop");
    document.getElementById("goal-pop-stamp").innerHTML = `${n} MACHINES!<small>完成 ${n} 台！</small>`;
    document.getElementById("goal-pop-q").innerHTML = `<b>You did ${n} machines! Finish now or keep going?</b><small>你完成 ${n} 台器材了！現在結束，還是繼續練？</small>`;
    const cb = pop.querySelector(".v2m-coach");
    if (cb && !cb.firstChild && window.Mini2 && Mini2.buildCoach) { try { this._popCoach = Mini2.buildCoach(cb); } catch (e) {} }
    if (this._popCoach) { this._popCoach.setPose("thumb"); if (this._popCoach.talk) this._popCoach.talk(2200); }
    pop.classList.remove("hidden"); this._preloadEnding();
    AudioBus.playSfx("unlock_fanfare"); AudioBus.playVoice("unlock_end");
  },
  _hidePop() { document.getElementById("goal-pop").classList.add("hidden"); },
  /* "Future you" snapshot: take it while the ending plays (the gym is covered), so the results open with the picture ready */
  /* show a snapshot on the "Future you" card (img + the figure's background, so the card is never empty) */
  _setFuture(u) {
    const img = document.getElementById("wo-img"); if (!img || !u) return;
    img.onload = () => img.classList.remove("wo-wait");
    if (img.getAttribute("src") !== u) img.src = u;
    const fig = document.getElementById("wo-future");
    if (fig) { fig.style.backgroundImage = `url("${u}")`; fig.style.backgroundSize = "calc(100% - 16px) auto"; fig.style.backgroundPosition = "center 8px"; fig.style.backgroundRepeat = "no-repeat"; }
    if (img.complete && img.naturalWidth > 1) img.classList.remove("wo-wait");
  },
  _futureSnap() {
    try {
      if (this.state !== "ending") return;
      const ch = GymScene.char; if (!ch) return;
      ch.setMeters(ch.base.muscle + 45, Math.max(0, ch.base.fat - 35)); ch.shapeNow = { m: ch.muscle, f: ch.fat }; ch._applyShape(ch.muscle, ch.fat);
      GymScene.useMachine(null); GymScene.setMode("preview", { panel: true }); GymScene.snapCamera();
      const u = GymScene.snapshot(); if (u && u.length > 2000) { this._futureUrl = u;
        // also put it on the (hidden) results card now, so the browser has decoded it before the results open
        const img = document.getElementById("wo-img"); if (img && img.getAttribute("src") !== u) { img.src = u; if (img.decode) img.decode().catch(() => {}); } }
    } catch (e) {}
  },
  _preloadEnding() { ["weak", "noodle", "couch"].forEach(b => { try { Promise.resolve(Character.ensureReal(`${b}_male`)).catch(() => {}); } catch (e) {} }); },

  /* end of the session: funny ending (skippable), then the results */
  finishWorkout() {
    if (this.state === "ending" || this.state === "workout") return;
    this._hidePop(); document.getElementById("quit-confirm").classList.add("hidden");
    this._stopDemo();
    GymScene.useMachine(null);
    AudioBus.stopMusic();
    this.show("ending");
    const sec = document.getElementById("screen-ending");
    const go = () => { if (this.state === "ending") this.showWorkout(); };
    Promise.resolve(Character.ensureReal(`${GymScene.char.bodyType}_${GymScene.char.gender}`)).catch(() => {}).then(() => {
      this._futureT = [setTimeout(() => this._futureSnap(), 600), setTimeout(() => this._futureSnap(), 1800)];
    });
    if (window.TitleV2 && TitleV2.ending) TitleV2.ending(sec, { n: this.done.length, onDone: go }).catch(go);
    else go();
  },

  tryInteract() {
    if (this.state !== "gym") return;
    const id = GymScene.nearby;
    if (!id || this.done.includes(id)) {
      AudioBus.playSfx("ui_tap");
      return;
    }
    this.openMachine(id);
  },

  openMachine(id) {
    this.current = id;
    this.stepIndex = 0;
    this.stepScores = [];
    this.focus = 100;
    AudioBus.playSfx("clank");
    AudioBus.playSfx("coach_whistle");
    AudioBus.stopMusic();
    const m = this.data[id];
    document.getElementById("intro-title").innerHTML = `${m.nameEn}<small>${m.nameZh}</small>`;
    const type = { R: "Reps 次數", C: "Cardio 有氧", H: "Hold 支撐" }[m.phaseB];
    document.getElementById("intro-type").textContent = `${type} · ${m.steps.length} steps 步驟`;
    const vid = document.getElementById("intro-video");
    if (m.realVideo) {
      document.getElementById("intro-copy").textContent = "Watch the video. Then try the steps.";
      document.getElementById("intro-copy-zh").textContent = "先看影片，再做步驟。";
      vid.classList.remove("hidden");
      document.getElementById("intro-frame").src = TEST ? "about:blank" : m.realVideoUrl;
      AudioBus.playVoice("video_intro");
    } else {
      document.getElementById("intro-copy").textContent = "Watch the coach. Then try the steps.";
      document.getElementById("intro-copy-zh").textContent = "先看教練示範，再做步驟。";
      vid.classList.add("hidden");
      document.getElementById("intro-frame").src = "about:blank";
    }
    this.show("intro");
    GymScene.useMachine(id, "demo", m.phaseB);
    document.getElementById("hud").classList.remove("hidden");
    if (window.ScreensV2) ScreensV2.intro(m);
    this._startDemo(m);
  },

  /* step cards that cycle under the demo, read by the coach (EN + 中文) */
  _startDemo(m) {
    this._stopDemo();
    const box = document.getElementById("intro-steps");
    const list = m.steps;
    const tok = this._demoTok = {};
    let i = 0;
    const next = async () => {
      if (this._demoTok !== tok || this.state !== "intro") return;
      const st = list[i % list.length];
      box.innerHTML = `<span class="n">${(i % list.length) + 1}/${list.length}</span><b>${st.en}</b><small>${st.zh}</small>`;
      box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop");
      if (window.ScreensV2) ScreensV2.introStep(m, i % list.length);
      const wait = (i === 0 && m.realVideo) ? 2600 : 0;
      await new Promise(r => setTimeout(r, wait));
      if (this._demoTok !== tok || this.state !== "intro") return;
      // the card advances only after the coach has finished the sentence (+0.5 s); skipping (Start / leaving) clears _demoTok and cancels the line
      const r = await AudioBus.sayLine(st.id, 500);
      if (this._demoTok !== tok || this.state !== "intro") return;
      this._demoLog && this._demoLog.push({ i: i % list.length, id: st.id, how: r.how, at: performance.now() });
      i++; next();
    };
    next();
  },
  _stopDemo() { this._demoTok = null; },

  async beginPhaseA() {
    this._stopDemo();
    if (window.ScreensV2) ScreensV2.introOff();
    AudioBus.stopVoice();
    document.getElementById("real-video").classList.add("hidden");
    document.getElementById("real-frame").src = "";
    document.getElementById("intro-frame").src = "about:blank";
    GymScene.useMachine(this.current, "idle", this.data[this.current].phaseB);
    AudioBus.playMusic("minigame_hype");
    if (!(window.Mini2 && Mini2.games[this.current])) await this._countdown(); // v2 counts 3-2-1 on the object
    this.runStep();
  },

  async _countdown() {
    this.show("countdown");
    const n = document.getElementById("count-num");
    await AudioBus.countdown(t => { n.textContent = t; n.classList.toggle("go", t === "GO!"); });
  },

  async runStep() {
    const m = this.data[this.current];
    let step = m.steps[this.stepIndex];
    if (!step && this.stepIndex === m.steps.length) step = this._listenStep(m);
    if (!step) { if (window.Mini2 && !Mini2.sets[this.current]) Mini2.close(); await this.beginPhaseB(); return; }
    this.show("step");
    if (window.Mini2 && Mini2.handles(this.current, step)) {
      const res2 = await Mini2.run(step, { machine: this.current, index: this.stepIndex, total: m.steps.length + 1 + (Mini2.sets[this.current] ? 1 : 0), first: this.stepIndex === 0 });
      this.stepScores.push(res2.score);
      this.allStepScores.push(res2.score);
      this.stepIndex++;
      this.runStep();
      return;
    }
    GymScene.useMachine(this.current, "idle", m.phaseB);
    const total = m.steps.length + 1;
    document.getElementById("step-n").textContent = step.game === "M15" ? `Listen 聽力 · ${total} / ${total}` : `${this.stepIndex + 1} / ${total}`;
    if (step.game === "M15") AudioBus.playVoice("listen_order"); else AudioBus.playVoice(step.id);
    if (step.game === "M15") await AudioBus.voiceDone(500);
    const host = document.getElementById("mg-host");
    const res = await Mini.run(host, step);
    this.stepScores.push(res.score);
    this.allStepScores.push(res.score);
    if (res.score < 40) {
      document.getElementById("fix-line").textContent = "Relax. Coach will fix it.  沒關係，教練幫你修。";
      document.getElementById("screen-fix").classList.remove("hidden");
      AudioBus.playVoice("fail");
      AudioBus.playSfx("slide_down");
      await new Promise(r => setTimeout(r, 1400));
      document.getElementById("screen-fix").classList.add("hidden");
    }
    this.stepIndex++;
    this.runStep();
  },

  /* Phase A finale: 3 consecutive steps, read by the coach, put back in order */
  _listenStep(m) {
    const st = m.steps.filter(x => x.id && x.en);
    if (st.length < 3) return null;
    const k = Math.floor(Math.random() * (st.length - 2));
    return { id: m.id + "_listen", en: "Listen to the coach. Tap the steps in order.", zh: "聽教練說，依順序點步驟。", game: "M15",
      opts: { lines: st.slice(k, k + 3).map(x => ({ id: x.id, en: x.en, zh: x.zh })) } };
  },

  async beginPhaseB() {
    this._forceEnd = false;
    const m = this.data[this.current];
    GymScene.useMachine(this.current, "idle", m.phaseB);
    if (window.Mini2 && Mini2.sets[this.current]) {
      this.show("step");
      AudioBus.playSfx("belt_whir");
      const r = await Mini2.run({ id: "set", game: "SET", en: Mini2.sets[this.current].en, zh: Mini2.sets[this.current].zh }, { machine: this.current, index: m.steps.length + 1, total: m.steps.length + 2, first: false });
      this.phaseBScore = r.score;
      Mini2.close();
      this.showResult();
      return;
    }
    await this._countdown();
    GymScene.act.p = 0; GymScene.act.speed = 0; GymScene.act.wobble = 0;
    GymScene.useMachine(this.current, "active", m.phaseB);
    const start = { bench: "dumbbell_pickup", treadmill: "belt_whir", spinbike: "bike_tick", rower: "row_swoosh", jumprope: "jump_boing",
      ropes: "rope_whoosh", wallball: "ball_thump", stretch: "stretch_creak", kettlebell: "dumbbell_pickup", squatrack: "clank", plank: "heartbeat" }[this.current] || "stack_clink";
    AudioBus.playSfx(start);
    if (m.phaseB === "R") await this.playReps(m);
    else if (m.phaseB === "C") await this.playCardio(m);
    else await this.playHold(m);
    this.showResult();
  },

  async playReps(m) {
    this.show("phaseb");
    const host = document.getElementById("pb-host");
    const target = m.reps || 5;
    host.innerHTML = `<div class="pb-title">REPS <small>次數</small></div>
      <div class="pb-hint">Drag up to lift. Slide down slowly to lower.<br>往上拖是舉起，慢慢往下滑是放下。</div>
      <div class="pb-stat" id="rep-stat">0 / ${target}</div>
      <div class="mg-rail tall" id="rep-rail"><div class="mg-slowband"></div><div class="mg-knob" id="rep-knob"></div></div>
      <div class="focus-lab">FOCUS</div><div class="meter" id="m-focus-b" style="max-width:200px;margin:6px auto"><div class="track"><div class="fill" id="rep-focus-fill"></div></div></div>`;
    let reps = 0, dropped = 0;
    this.focus = 100;
    const rail = document.getElementById("rep-rail");
    const knob = document.getElementById("rep-knob");
    knob.style.top = "70%";
    let lastY = 0, lastT = 0, down = false, phase = "lift";
    const finishOne = (ok) => {
      if (ok) { reps++; AudioBus.playSfx("rep_tick"); AudioBus.playSfx("effort"); AudioBus.playSfx(this.current === "bench" || this.current === "squatrack" || this.current === "legpress" ? "weight_clank" : ( { wallball: "ball_thump", kettlebell: "rope_whoosh" }[this.current] || "stack_clink")); AudioBus.playHuss(); }
      else { dropped++; AudioBus.playSfx("drop_thud"); this.focus = Math.max(0, this.focus - 25); }
      document.getElementById("rep-stat").textContent = reps + " / " + target;
      this._meters(); const rf=document.getElementById("rep-focus-fill"); if(rf) rf.style.width=this.focus+"%";
      phase = "lift"; knob.style.top = "70%"; GymScene.act.p = 0.2;
    };
    const onMove = ev => {
      if (!down) return;
      const p = pt(ev, rail);
      const y = Math.max(0, Math.min(rail.clientHeight - 36, p.y - 18));
      knob.style.top = y + "px";
      const dt = Math.max(16, performance.now() - lastT);
      const speed = Math.abs(p.y - lastY) / dt;
      lastY = p.y; lastT = performance.now();
      const pct = y / (rail.clientHeight - 36);
      GymScene.act.p = Math.max(0, Math.min(1, (0.85 - pct) / 0.73));
      this.focus = Math.max(0, this.focus - 0.08);
      this._meters();
      if (this.focus <= 0) {
        down = false;
        this.phaseBScore = Math.round(reps / target * 100);
        AudioBus.playVoice("set_failed");
        return;
      }
      if (phase === "lift" && pct < 0.12) { phase = "lower"; AudioBus.playSfx("clank"); }
      if (phase === "lower" && pct > 0.85) {
        finishOne(speed < 0.4);
        if (reps >= target) {
          down = false;
          this.phaseBScore = Math.round(reps / target * 100);
        }
      }
    };
    knob.onpointerdown = ev => { down = true; lastY = pt(ev, rail).y; lastT = performance.now(); ev.preventDefault(); };
    rail.onpointermove = onMove;
    window.onpointerup = () => down = false;
    await new Promise(res => {
      const t = setInterval(() => {
        if (this._forceEnd) { reps = target; this.phaseBScore = 85; }
        if (reps >= target || this.focus <= 0) { clearInterval(t); res(); }
      }, 120);
    });
  },

  async playCardio(m) {
    this.show("phaseb");
    const host = document.getElementById("pb-host");
    const need = m.duration || 30;
    const pass = m.passScore || 90;
    host.innerHTML = `<div class="pb-title">CARDIO RING <small>有氧環</small></div>
      <div class="pb-hint">Tap to keep the needle in the green. Need ${pass}+.<br>點擊讓指針待在綠色裡，要 ${pass} 分以上。</div>
      <div class="cardio-wrap"><canvas id="cardio" width="280" height="280"></canvas>
      <div class="pb-stat" id="car-stat">SCORE 0 / 100</div></div>
      <button class="mg-big" id="car-tap">TAP</button>`;
    const c = document.getElementById("cardio");
    const ctx = c.getContext("2d");
    let angle = 0, vel = 0, scoreAcc = 0, samples = 0, t0 = performance.now();
    let seg = 0.15, segPos = 0.2;
    document.getElementById("car-tap").onpointerdown = () => {
      vel += 0.045; AudioBus.playSfx("mash_pop", 1 + vel);
      if (Math.random() < 0.18) AudioBus.playSfx("effort");
      const x = { jumprope: "cartoon_boing", ropes: "rope_whoosh", rower: "row_swoosh" }[this.current]; if (x && Math.random() < 0.35) AudioBus.playSfx(x, 0.9 + Math.random() * 0.3);
    };
    this._carHuss = 0; this._carTick = -1;
    let lastT = performance.now();
    await new Promise(res => {
      const loop = () => {
        const now = performance.now();
        const t = (now - t0) / 1000;
        const frame = Math.max(0.2, Math.min(10, (now - lastT) / (1000 / 60))); // scale per-frame physics to 60fps (cap 10 ≈ 6fps; lower caps starved the needle vs the real-time green band)
        lastT = now;
        vel *= Math.pow(0.96, frame);
        GymScene.act.speed = Math.max(0, Math.min(1, vel * 12));
        vel -= 0.0035 * frame;
        angle = (angle + Math.max(-0.02 * frame, vel * frame) + Math.PI * 2) % (Math.PI * 2);
        segPos = (0.2 + t * 0.08) % 1;
        const nrm = angle / (Math.PI * 2);
        let d = Math.abs(nrm - segPos); if (d > 0.5) d = 1 - d;
        const inSeg = d < seg / 2;
        c.dataset.angle = String(angle); c.dataset.seg = String(segPos); c.dataset.vel = String(vel);
        samples += frame; if (inSeg) scoreAcc += frame;
        const score = Math.round(scoreAcc / Math.max(1, samples) * 100);
        document.getElementById("car-stat").textContent = `SCORE ${score} / 100`;
        if (this.current === "treadmill" || this.current === "spinbike" || this.current === "rower" || this.current === "elliptical" || this.current === "jumprope" || this.current === "ropes") {
          if (t - (this._carHuss || 0) > 2.4 && vel > 0.01) { this._carHuss = t; AudioBus.playHuss(); }
        }
        const remainC = Math.max(0, need - t);
        if (remainC <= 5 && remainC > 0) {
          const rate = 2 + (5 - remainC) * 0.9;
          const slot = Math.floor((5 - remainC) * rate);
          if (slot !== this._carTick) { this._carTick = slot; AudioBus.playSfx("timer_tick", 1 + (5 - remainC) * 0.06); }
        }
        // draw
        ctx.clearRect(0, 0, 280, 280);
        ctx.save();
        ctx.translate(140, 140);
        ctx.beginPath(); ctx.arc(0, 0, 110, 0, Math.PI * 2);
        ctx.strokeStyle = "#2a3144"; ctx.lineWidth = 22; ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 110, (segPos - seg/2) * Math.PI * 2 - Math.PI/2, (segPos + seg/2) * Math.PI * 2 - Math.PI/2);
        ctx.strokeStyle = inSeg ? "#3ee0c2" : "#7cffd4"; ctx.lineWidth = 22; ctx.stroke();
        ctx.rotate(angle);
        ctx.fillStyle = "#f5d76e";
        ctx.beginPath(); ctx.moveTo(0, -128); ctx.lineTo(8, -100); ctx.lineTo(-8, -100); ctx.fill();
        ctx.restore();
        const remain = this._forceEnd ? 0 : Math.max(0, need - t);
        if (remain <= 0) {
          if (this._forceEnd) { this.phaseBScore = 85; res(); return; }
          this.phaseBScore = score;
          if (score < pass) AudioBus.playVoice("not_today");
          res(); return;
        }
        requestAnimationFrame(loop);
      };
      loop();
    });
  },

  async playHold(m) {
    this.show("phaseb");
    const host = document.getElementById("pb-host");
    const need = m.hold || 10;
    host.innerHTML = `<div class="pb-title">HOLD <small>支撐</small></div>
      <div class="pb-hint">Hold. Keep the dot in the circle. Stop if your back hurts.<br>按住，點要留在圈裡。背痛就停。</div>
      <div class="mg-board balance" id="hold-board"><div class="mg-circle" id="h-circle"></div><div class="mg-dot" id="h-dot"></div></div>
      <div class="pb-stat" id="h-stat">0.0 / ${need} s</div>`;
    const board = document.getElementById("hold-board");
    const dot = document.getElementById("h-dot");
    const circle = document.getElementById("h-circle");
    let x = 80, y = 80, holding = false, held = 0, last = performance.now();
    let tx = 90, ty = 90;
    board.onpointerdown = e => { holding = true; const p = pt(e, board); tx = p.x; ty = p.y; };
    board.onpointermove = e => { if (!holding) return; const p = pt(e, board); tx = p.x; ty = p.y; };
    board.onpointerup = () => holding = false;
    await new Promise(res => {
      const loop = () => {
        const now = performance.now();
        const w = board.clientWidth, h = board.clientHeight;
        const driftX = Math.sin(now / 430) * 16;
        const wantX = holding ? tx : w / 2 + driftX;
        const wantY = holding ? ty : h / 2;
        x += (wantX - 12 - x) * 0.18;
        y += (wantY - 12 - y) * 0.18;
        dot.style.left = x + "px"; dot.style.top = y + "px";
        const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.22;
        const ok = (x + 12 - cx) ** 2 + (y + 12 - cy) ** 2 < r * r;
        circle.classList.toggle("ok", ok);
        GymScene.act.wobble = ok ? 0 : 1;
        if (holding && ok) { const before = Math.floor(held); held += (now - last) / 1000; if (Math.floor(held) > before) AudioBus.playSfx("heartbeat"); }
        last = now;
        document.getElementById("h-stat").textContent = held.toFixed(1) + " / " + need + " s";
        this.phaseBScore = Math.round(Math.min(1, held / need) * 100);
        if (this._forceEnd) { this.phaseBScore = 85; res(); return; }
        if (held >= need) { res(); return; }
        requestAnimationFrame(loop);
      };
      loop();
    });
  },

  showResult() {
    const m = this.data[this.current];
    const aAvg = this.stepScores.length ? this.stepScores.reduce((s, v) => s + v, 0) / this.stepScores.length : 0;
    const b = this.phaseBScore;
    const combined = Math.round((aAvg + b) / 2);
    const stars = combined >= 85 ? 3 : combined >= 60 ? 2 : 1;
    this.lastStars = stars;
    this.machineStars[this.current] = stars;
    this.machineScore[this.current] = combined; this.machineAcc[this.current] = Math.round(aAvg);
    if (!this.done.includes(this.current)) this.done.push(this.current);
    const gain = { R: [10, -2], C: [2, -9], H: [6, -3] }[m.phaseB] || [0, 0];   // a 5-machine run reaches the "after" model
    const k = stars === 3 ? 1 : stars === 2 ? 0.75 : 0.5;
    const dM = Math.round(gain[0] * k), dF = Math.round(gain[1] * k);
    this.muscle = Math.max(0, Math.min(100, this.muscle + dM));
    this.fat = Math.max(0, Math.min(100, this.fat + dF));
    this._meters();
    GymScene.useMachine(this.current, "stand");
    GymScene.char.setPose("wave");
    setTimeout(() => { GymScene.setMeters(this.muscle, this.fat); AudioBus.playSfx("body_bwoop"); }, 700);
    const sign = v => (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v);
    document.getElementById("res-body").innerHTML =
      `<span class="up">Muscle ${sign(dM)} 肌肉</span><span class="down">Fat ${sign(dF)} 脂肪</span>`;

    this.show("result");
    AudioBus.stopMusic();
    AudioBus.playMusic(stars >= 2 ? "results_sting" : "results_sting_low");
    AudioBus.playSfx("star_chime");
    if (stars === 3) { AudioBus.playSfx("level_up"); AudioBus.playSfx("airhorn"); AudioBus.playSfx("cheer"); }
    else if (stars === 1) AudioBus.playSfx("sad_trombone");
    AudioBus.playSfx("reveal_swoosh");
    const voice = stars === 3 ? "star3" : stars === 2 ? "star2" : "star1";
    AudioBus.playVoice(voice);
    document.getElementById("stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    document.getElementById("res-title").textContent = m.nameEn;
    document.getElementById("res-zh").textContent = m.nameZh;
    const lines = {
      3: ["Okay. That was clean. Don't let it go to your head.", "好，很乾淨。別太得意。"],
      2: ["Not bad. Not great. Do it again and mean it.", "不差，也不太好。再來一次，認真點。"],
      1: [m.phaseB === "R" ? "That was not a lift. That was a nap." : m.phaseB === "C" ? "That was not cardio. That was a stroll." : "That was not a hold. That was a lie-down.",
          m.phaseB === "R" ? "那不是舉重，那是午睡。" : m.phaseB === "C" ? "那不是有氧，那是散步。" : "那不是支撐，那是躺平。"]
    }[stars];
    document.getElementById("res-line").innerHTML = `${lines[0]}<small>${lines[1]}</small>`;
    document.getElementById("res-scores").innerHTML =
      `Setup ${Math.round(aAvg)} · Set ${Math.round(b)} · Total ${combined}`;
    document.getElementById("res-roast").innerHTML = m.roasts[0] ? `${m.roasts[0]}<small>${(m.roastsZh || [])[0] || ""}</small>` : "";
    const rk = { bench: "roast_bench_1", treadmill: "roast_tread", plank: "roast_plank" }[m.id] || ("roast_" + m.id);
    if (stars < 3 && m.roasts && m.roasts[0]) setTimeout(() => AudioBus.playVoice(rk), 2600);
    else if (stars === 3 && m.roasts[0]) document.getElementById("res-roast").innerHTML = "";
    const n = this.done.length;
    document.getElementById("res-progress").innerHTML = n >= GOAL ? `${n} machines done · you can finish now<small>完成 ${n} 台，可以結束了，也可以繼續練</small>`
      : `${n}/${GOAL} machines · ${GOAL - n} to go<small>還差 ${GOAL - n} 台</small>`;
    document.getElementById("btn-again").classList.remove("hidden");
    document.getElementById("btn-again").textContent = n >= GOAL ? "Keep training 繼續練" : "Back to the gym 回場地";
    document.getElementById("btn-finish").classList.toggle("hidden", n < GOAL);
    if (n === GOAL && !this.keptGoing) { const cur = this.current; clearTimeout(this._popT); this._popT = setTimeout(() => { if (this.state === "result" && this.current === cur) this._showGoalPop(); }, 2600); }
    if (window.ScreensV2) ScreensV2.result({ m, stars, dM, dF, combined, line: lines, roast: m.roasts && m.roasts[0] ? [m.roasts[0], (m.roastsZh || [])[0] || ""] : null, n, goal: GOAL });
  },

  showWorkout() {
    this._stopDemo();
    this.current = null;
    this._hidePop(); document.getElementById("quit-confirm").classList.add("hidden");
    this.show("workout");
    const secs = Math.max(0, Math.round((performance.now() - (this.t0 || performance.now())) / 1000));
    const stars = this.done.reduce((a, id) => a + (this.machineStars[id] || 0), 0);
    const total = this.done.reduce((a, id) => a + (this.machineScore[id] || 0), 0);
    const acc = this.allStepScores.length ? Math.round(this.allStepScores.reduce((a, v) => a + v, 0) / this.allStepScores.length) : 0;
    document.getElementById("wo-stats").innerHTML = [
      ["Machines", "器材", `${this.done.length}`], ["Stars", "星星", `${stars}/${this.done.length * 3} ★`], ["Total score", "總分", `${total}`],
      ["Accuracy", "正確率", `${acc}%`], ["Time", "時間", `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`]
    ].map(([e, z, v]) => `<div class="stat"><b>${v}</b><span>${e}<small>${z}</small></span></div>`).join("");
    // final "after" look: full after shape, posed in the preview spot, snapshot for the card
    const ch = GymScene.char;
    ch.setMeters(ch.base.muscle + 45, Math.max(0, ch.base.fat - 35));
    ch.shapeNow = { m: ch.muscle, f: ch.fat }; ch._applyShape(ch.muscle, ch.fat);
    this.muscle = ch.muscle; this.fat = ch.fat; this._meters();
    GymScene.useMachine(null);
    GymScene.setMode("preview", { panel: true }); GymScene.snapCamera();
    const img = document.getElementById("wo-img");
    (this._futureT || []).forEach(clearTimeout);
    if (this._futureUrl) { this._setFuture(this._futureUrl); img.classList.remove("wo-wait"); this._futureUrl = null; }
    const snap = () => { if (this.state !== "workout") return; GymScene.snapCamera(); const u = GymScene.snapshot();
      if (u) this._setFuture(u); };
    // snapshot once the realistic models are in (they load lazily), then once more after the base->after swap has settled
    Promise.resolve(Character.ensureReal(`${ch.bodyType}_${ch.gender}`)).catch(() => {}).then(() => { setTimeout(snap, 700); setTimeout(snap, 2000); });
    setTimeout(snap, 400);
    AudioBus.playMusic("results_sting");
    AudioBus.playSfx("crowd_ooh");
    AudioBus.playVoice("workout_done");
    AudioBus.playSfx("level_up");
    const row = (cls, a, b, c, d) => `<li class="${cls}"><span>${a}</span><span class="num">${b}</span><span class="num">${c}</span><b>${d}</b></li>`;
    document.getElementById("wo-list").innerHTML =
      row("wo-row wo-head", "Machine 器材", "Accuracy<small>正確率</small>", "Score<small>分數</small>", "Stars<small>星星</small>") +
      this.done.map(id => {
        const m = this.data[id], s = this.machineStars[id] || 0;
        const a = this.machineAcc[id], sc = this.machineScore[id];
        return row("wo-row", `${m.nameEn}<small>${m.nameZh}</small>`, a == null ? "–" : `${a}%`, sc == null ? "–" : sc, "★".repeat(s) + "☆".repeat(3 - s));
      }).join("") +
      row("wo-row wo-total", `Total<small>總計</small>`, `${acc}%`, `${total}`, `${stars} ★`);
  },

  _loop() {
    const locked = this.state !== "gym";
    GymScene.update(locked);
    if (this.state === "gym") {
      const tag = document.getElementById("near-tag");
      const id = GymScene.nearby;
      if (id) {
        const m = this.data[id];
        const done = this.done.includes(id);
        tag.textContent = done ? `${m.nameEn}  done 完成` : `${m.nameEn}  ${m.nameZh}  ·  PRESS`;
        tag.classList.remove("hidden");
        document.getElementById("btn-interact").classList.add("ready");
      } else {
        tag.classList.add("hidden");
        document.getElementById("btn-interact").classList.remove("ready");
      }
    }
    requestAnimationFrame(() => this._loop());
  },

  async _jump(scene) {
    // Headless screenshot helper: ?scene=...&body=weak|noodle|couch&gender=male|female&m=<station id>&p=0..1&t=0..1&k=<step>
    const q = new URLSearchParams(location.search);
    this.bodyType = q.get("body") || "weak"; this.gender = q.get("gender") || "male";
    AudioBus.gender = this.gender === "female" ? "jenny" : "guy";
    this._previewAvatar();
    if (q.get("muscle")) { this.muscle = +q.get("muscle"); this.fat = +(q.get("fat") || this.fat); GymScene.setMeters(this.muscle, this.fat); GymScene.char.shapeNow = { m: this.muscle, f: this.fat }; GymScene.char._applyShape(this.muscle, this.fat); }
    await AudioBus.unlock().catch(() => {});
    const mid = q.get("m") || { cardio: "treadmill", hold: "plank" }[scene] || "bench";
    if (scene === "title") { this.show("title"); return; }
    if (scene === "select") { AudioBus.playMusic("menu_theme"); this.show("select"); return; }
    AudioBus.playMusic(scene === "gym" || scene === "xray" || scene === "map" ? "gym_loop" : "minigame_hype");
    if (scene === "gym") {
      this.show("gym"); GymScene.labelsOn = true;
      if (q.get("at")) GymScene.player.position.copy(GymScene.standSpot(q.get("at")));
      return;
    }
    if (scene === "map") { this.show("gym"); GymScene.labelsOn = true; GymScene.mapView = true; document.getElementById("walk-ui").classList.add("hidden"); document.getElementById("hud").classList.add("hidden"); return; }
    if (scene === "xray") { this.show("gym"); document.getElementById("walk-ui").classList.add("hidden"); GymScene.labelsOn = false; GymScene.startXray(+(q.get("t") || 0.5)); return; }
    this.current = mid;
    const m = this.data[mid];
    this.stepScores = [80, 90, 70, 85, 80, 75, 90];
    this.phaseBScore = 80;
    if (scene === "intro") { this.openMachine(mid); return; }
    if (scene === "use") { this.show("step"); document.getElementById("screen-step").classList.add("hidden"); if (q.get("nopanel")) { GymScene.panelSide = false; document.getElementById("hud").classList.add("hidden"); } GymScene.useMachine(mid, q.get("kind") || "demo", m.phaseB); if (q.get("p")) { GymScene.useMachine(mid, "active", m.phaseB); GymScene.act.p = +q.get("p"); GymScene.act.speed = +q.get("p"); } return; }
    if (scene === "countdown") { this.show("countdown"); GymScene.useMachine(mid, "idle", m.phaseB); const n = document.getElementById("count-num"); n.textContent = "GO!"; n.classList.add("go"); return; }
    if (scene === "step") {
      this.show("step");
      GymScene.useMachine(mid, "idle", m.phaseB);
      const steps = m.steps;
      const k = +(q.get("k") || 0);
      let st = k >= steps.length ? this._listenStep(m) : steps[k];
      if (q.get("k") === "set" && window.Mini2 && Mini2.sets[mid]) { if (q.get("bot")) Mini2.autoPlay = true; Mini2.run({ id: "set", game: "SET", en: Mini2.sets[mid].en, zh: Mini2.sets[mid].zh }, { machine: mid, index: steps.length + 1, total: steps.length + 2, first: true }).then(r => { window.__setRes = r; }); return; }
      document.getElementById("step-n").textContent = `${Math.min(k, steps.length) + 1} / ${steps.length + 1}`;
      if (q.get("bot")) Mini2.autoPlay = true;
      if (window.Mini2 && Mini2.handles(mid, st)) { const loopIt = async () => { await Mini2.run(st, { machine: mid, index: Math.min(k, steps.length), total: steps.length + 1, first: true }); if (q.get("loop")) loopIt(); }; loopIt(); return; }
      Mini.run(document.getElementById("mg-host"), st);
      return;
    }
    const pb = m.phaseB;
    if (scene === "reps" || scene === "cardio" || scene === "hold" || scene === "set") {
      GymScene.useMachine(mid, "active", pb);
      if (pb === "R") { this.playReps(m); GymScene.act.p = +(q.get("p") || 0.6); }
      else if (pb === "C") { GymScene.act.speed = 0.7; this.playCardio(m); }
      else this.playHold(m);
      return;
    }
    if (scene === "results") { this.done = [mid]; this.showResult(); return; }
    const demoIds = (q.get("ids") || "bench,treadmill,plank,rower,wallball").split(",");
    const fillDone = ids => ids.forEach((id, i) => { if (!this.done.includes(id)) this.done.push(id); this.machineStars[id] = 3 - (i % 3); this.machineScore[id] = [92, 74, 58][i % 3]; this.machineAcc[id] = [95, 80, 62][i % 3]; });
    if (scene === "goalpop") { fillDone(demoIds.filter(id => id !== mid).slice(0, GOAL - 1)); this.allStepScores = [90, 80, 70, 100, 60]; this.showResult(); return; }
    if (scene === "quit") { fillDone(demoIds); this.keptGoing = true; this.show("gym"); GymScene.labelsOn = true; return; }
    if (scene === "ending") { fillDone(demoIds); this.allStepScores = [90, 80, 70, 100, 60]; this.t0 = performance.now() - 754000; this.show("gym"); this.finishWorkout(); return; }
    if (scene === "workout") {
      const ids = (q.get("ids") || "bench,treadmill,plank,rower,wallball").split(",");
      this.done = []; fillDone(ids);
      this.allStepScores = [90, 80, 70, 100, 60]; this.t0 = performance.now() - 754000;
      this.show("gym");
      this.showWorkout();
    }
  }
};

/* Test hooks for the automated playthrough (only with ?test=1). They never run in class. */
if (TEST) window.GymTest = {
  goto(id) { const g = window.GymScene; g.player.position.copy(g.standSpot(id)); },
  near() { return window.GymScene.nearby; },
  state() { return Game.state; },
  solveStep(score = 90) { if (window.Mini2 && Mini2.root && Mini2.autoFinish(score)) return true; return Mini.autoFinish(score); },
  endSet() { Game._forceEnd = true; },
  setAct(p, speed, wobble) { Object.assign(window.GymScene.act, { p, speed, wobble }); },
};

window.Game = Game;
