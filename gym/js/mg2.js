/* Mini-games v2: picture-first, full screen, drawn coach. Treadmill is the showcase.
   Core: overlay, coach, plate clock, hearts, stamps, ghost hand, particles, bot finger. */
(function () {
const NS = "http://www.w3.org/2000/svg";
const STEP_T = 15;
const OL = "#1d2433";
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
function S(tag, a, p) { const n = document.createElementNS(NS, tag); if (a) for (const k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
function H(tag, cls, p, html) { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; if (p) p.appendChild(n); return n; }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c])); }
function sfx(n, r) { if (window.AudioBus) AudioBus.playSfx(n, r); }

/* ---------- hand drawing (coach + ghost) ---------- */
function drawThumbsUp(g, skin) {
  // fist seen from the side: curled fingers stacked on the right, thumb up on the LEFT edge (never a single centred digit)
  const sw = 3;
  S("rect", { x: -16, y: -40, width: 12, height: 26, rx: 6, fill: skin, stroke: OL, "stroke-width": sw }, g); // thumb, left edge
  S("rect", { x: -18, y: -20, width: 34, height: 30, rx: 9, fill: skin, stroke: OL, "stroke-width": sw }, g); // fist
  for (let i = 0; i < 4; i++) S("rect", { x: 2, y: -19 + i * 7.2, width: 18, height: 7.2, rx: 3.6, fill: skin, stroke: OL, "stroke-width": 2 }, g); // curled fingers
  S("path", { d: "M-13 -36 Q-10 -39 -7 -36", stroke: OL, "stroke-width": 1.5, fill: "none" }, g); // nail
}
function drawHand(g, mode, n, skin) {
  if (mode === "thumb") return drawThumbsUp(g, skin || "#c98a62");
  // origin = wrist, hand points "up" (−y). mode: open | fingers | point | thumb | fist
  skin = skin || "#c98a62";
  const sw = 3;
  const fingers = [[-10, 0], [-3.5, 0], [3.5, 0], [10, 0]]; // index..pinky x offsets
  const lens = [22, 24, 22, 18];
  fingers.forEach(([x], i) => {
    let ext = mode === "open" || (mode === "fingers" && i < n) || (mode === "point" && i === 0);
    const L = ext ? lens[i] : 7;
    S("rect", { x: x - 3.6, y: -18 - L, width: 7.2, height: L + 8, rx: 3.6, fill: skin, stroke: OL, "stroke-width": sw }, g);
  });
  S("rect", { x: -15, y: -22, width: 30, height: 24, rx: 10, fill: skin, stroke: OL, "stroke-width": sw }, g);
  // knuckle line for folded fingers
  if (mode !== "open") S("path", { d: "M-11 -16 L11 -16", stroke: OL, "stroke-width": 1.5, opacity: .5 }, g);
  // thumb
  if (mode === "thumb") S("rect", { x: -4, y: -46, width: 8, height: 26, rx: 4, fill: skin, stroke: OL, "stroke-width": sw }, g);
  else S("rect", { x: -24, y: -16, width: 14, height: 8, rx: 4, fill: skin, stroke: OL, "stroke-width": sw, transform: "rotate(-25 -17 -12)" }, g);
}

/* ---------- coach ---------- */
function buildCoach(parent) {
  const svg = S("svg", { viewBox: "0 0 190 160", class: "mg2-coach-svg" }, parent);
  const defs = S("defs", {}, svg);
  const cp = S("clipPath", { id: "mg2cc" }, defs); S("circle", { cx: 72, cy: 84, r: 66 }, cp);
  S("circle", { cx: 72, cy: 84, r: 68, fill: "#bfe9e1", stroke: OL, "stroke-width": 4 }, svg);
  const g = S("g", { "clip-path": "url(#mg2cc)" }, svg);
  const body = S("g", { class: "mg2-cbody" }, g);
  S("path", { d: "M14 160 C16 118 40 106 72 104 C104 106 128 118 130 160 Z", fill: "#ff8a3d", stroke: OL, "stroke-width": 3.5 }, body);
  S("path", { d: "M40 112 L32 160 M104 112 L112 160", stroke: "#fff", "stroke-width": 5 }, body);
  S("rect", { x: 62, y: 88, width: 20, height: 20, fill: "#b67550", stroke: OL, "stroke-width": 3 }, body);
  S("path", { d: "M58 106 L72 124 L86 106", fill: "#fff", stroke: OL, "stroke-width": 3 }, body);
  S("path", { d: "M60 108 Q72 136 84 108", fill: "none", stroke: "#2d6cdf", "stroke-width": 2.5 }, body);
  S("rect", { x: 64, y: 126, width: 17, height: 9, rx: 4, fill: "#d9dee7", stroke: OL, "stroke-width": 2.5 }, body);
  const head = S("g", { class: "mg2-chead" }, g);
  S("ellipse", { cx: 42, cy: 70, rx: 6.5, ry: 9, fill: "#c98a62", stroke: OL, "stroke-width": 3 }, head);
  S("ellipse", { cx: 102, cy: 70, rx: 6.5, ry: 9, fill: "#c98a62", stroke: OL, "stroke-width": 3 }, head);
  S("ellipse", { cx: 72, cy: 66, rx: 31, ry: 33, fill: "#c98a62", stroke: OL, "stroke-width": 3.5 }, head);
  S("path", { d: "M41 56 C40 26 104 26 103 56 Z", fill: "#1fb5a0", stroke: OL, "stroke-width": 3.5 }, head);
  S("path", { d: "M66 54 C84 47 114 49 122 57 C108 62 84 60 66 58 Z", fill: "#148c7b", stroke: OL, "stroke-width": 3 }, head);
  S("circle", { cx: 72, cy: 33, r: 4, fill: "#148c7b", stroke: OL, "stroke-width": 2 }, head);
  const brows = S("g", {}, head);
  const bl = S("path", { d: "M54 62 Q60 58 66 61", fill: "none", stroke: OL, "stroke-width": 3.2, "stroke-linecap": "round" }, brows);
  const br = S("path", { d: "M78 61 Q84 58 90 62", fill: "none", stroke: OL, "stroke-width": 3.2, "stroke-linecap": "round" }, brows);
  const eyes = S("g", {}, head);
  const el = S("ellipse", { cx: 60, cy: 71, rx: 3.6, ry: 4.6, fill: OL }, eyes);
  const er = S("ellipse", { cx: 84, cy: 71, rx: 3.6, ry: 4.6, fill: OL }, eyes);
  const happyEyes = S("g", { opacity: 0 }, head);
  S("path", { d: "M55 72 Q60 66 65 72 M79 72 Q84 66 89 72", fill: "none", stroke: OL, "stroke-width": 3.2, "stroke-linecap": "round" }, happyEyes);
  S("path", { d: "M70 74 Q72 81 75 78", fill: "none", stroke: "#8a5535", "stroke-width": 2.5, "stroke-linecap": "round" }, head);
  S("ellipse", { cx: 52, cy: 82, rx: 5, ry: 3, fill: "#e98a7a", opacity: .5 }, head);
  S("ellipse", { cx: 92, cy: 82, rx: 5, ry: 3, fill: "#e98a7a", opacity: .5 }, head);
  const mClosed = S("path", { d: "M62 87 Q72 93 82 87", fill: "none", stroke: OL, "stroke-width": 3, "stroke-linecap": "round" }, head);
  const mOpen = S("g", { opacity: 0 }, head);
  const mo = S("ellipse", { cx: 72, cy: 89, rx: 8, ry: 5, fill: "#7a2130", stroke: OL, "stroke-width": 2.5 }, mOpen);
  const tongue = S("ellipse", { cx: 72, cy: 92, rx: 4.5, ry: 2, fill: "#e86b7a" }, mOpen);
  // arm (outside clip so it can reach out)
  const arm = S("g", { class: "mg2-carm" }, svg);
  const c = {
    svg, pose: "idle", talkUntil: 0,
    setPose(p, n) {
      this.pose = p; arm.innerHTML = "";
      happyEyes.setAttribute("opacity", p === "thumb" ? 1 : 0);
      eyes.setAttribute("opacity", p === "thumb" ? 0 : 1);
      bl.setAttribute("d", p === "oops" ? "M54 58 Q60 62 66 64" : "M54 62 Q60 58 66 61");
      br.setAttribute("d", p === "oops" ? "M78 64 Q84 62 90 58" : "M78 61 Q84 58 90 62");
      if (p === "idle") return;
      const W = { fingers: [150, 66, 0], point: [158, 118, this.pointRot || 60], thumb: [148, 70, 0], oops: [88, 50, -30] }[p];
      if (!W) return;
      const [wx, wy, rot] = W;
      const sx = p === "oops" ? 104 : 116, sy = 140;
      S("path", { d: `M${sx} ${sy} L${wx} ${wy + 6}`, stroke: OL, "stroke-width": 20, "stroke-linecap": "round" }, arm);
      S("path", { d: `M${sx} ${sy} L${wx} ${wy + 6}`, stroke: "#ff8a3d", "stroke-width": 14, "stroke-linecap": "round" }, arm);
      const h = S("g", { transform: `translate(${wx} ${wy}) rotate(${rot}) scale(1.05)` }, arm);
      drawHand(h, p === "fingers" ? "fingers" : p === "point" ? "point" : p === "thumb" ? "thumb" : "open", p === "fingers" ? n : 1);
      arm.classList.remove("pop"); void arm.getBBox; requestAnimationFrame(() => arm.classList.add("pop"));
    },
    talk(ms) { this.talkUntil = performance.now() + (ms || 600); },
    tick(t) {
      const v = window.AudioBus && AudioBus.voiceEl;
      const talking = (v && !v.paused && !v.ended) || t < this.talkUntil;
      const open = talking ? (0.35 + 0.65 * Math.abs(Math.sin(t / 70)) * (0.6 + 0.4 * Math.sin(t / 23))) : 0;
      mOpen.setAttribute("opacity", open > 0.15 ? 1 : 0);
      mClosed.setAttribute("opacity", open > 0.15 ? 0 : 1);
      mo.setAttribute("ry", (2 + open * 6).toFixed(2)); tongue.setAttribute("cy", (88 + open * 5).toFixed(2));
      const blink = (t % 3200) < 120 ? 0.15 : 1;
      el.setAttribute("ry", 4.6 * blink); er.setAttribute("ry", 4.6 * blink);
      head.setAttribute("transform", talking ? `rotate(${Math.sin(t / 260) * 2.5} 72 90)` : "");
    }
  };
  return c;
}

/* ---------- plate clock ---------- */
function buildClock(parent) {
  const svg = S("svg", { viewBox: "0 0 64 64", class: "mg2-clock" }, parent);
  S("circle", { cx: 32, cy: 33, r: 29, fill: "#d9dee7", stroke: OL, "stroke-width": 3 }, svg);
  S("circle", { cx: 32, cy: 32, r: 25, fill: "#fff", stroke: OL, "stroke-width": 2 }, svg);
  const wedge = S("path", { fill: "#3ec98a" }, svg);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; S("circle", { cx: 32 + Math.sin(a) * 21, cy: 32 - Math.cos(a) * 21, r: 1.4, fill: OL }, svg); }
  const hand = S("path", { d: "M32 32 L32 12", stroke: OL, "stroke-width": 3, "stroke-linecap": "round" }, svg);
  S("circle", { cx: 32, cy: 32, r: 3, fill: OL }, svg);
  return {
    svg,
    set(f) { // f = fraction left
      const a = (1 - f) * Math.PI * 2, e = Math.PI * 2;
      if (f <= 0.001) { wedge.setAttribute("d", ""); }
      else {
        const x0 = 32 + Math.sin(a) * 20, y0 = 32 - Math.cos(a) * 20;
        const large = f > 0.5 ? 1 : 0;
        wedge.setAttribute("d", `M32 32 L${x0} ${y0} A20 20 0 ${large} 1 32 12 Z`);
      }
      wedge.setAttribute("fill", f < 0.2 ? "#ff5a4e" : f < 0.4 ? "#ffb23e" : "#3ec98a");
      hand.setAttribute("transform", `rotate(${(1 - f) * 360} 32 32)`);
      svg.classList.toggle("warn", f < 0.2);
    }
  };
}

/* ---------- the overlay ---------- */
const Mini2 = {
  hearts: 3, streak: 0, running: false, autoPlay: false, games: {},
  sets: {},
  handles(machine, step) { return !!(this.games[machine] && step && (this.games[machine][step.id] || (step.game === "M15" && this.games[machine].listen))); },

  _ensure() {
    if (this.root && document.body.contains(this.root)) return;
    const r = this.root = H("div", "mg2", document.body);
    r.id = "mg2";
    const top = this.top = H("div", "mg2-top", r);
    const coachBox = H("div", "mg2-coach", top);
    this.coach = buildCoach(coachBox);
    const bub = this.bubble = H("div", "mg2-bubble", top);
    this.bChip = H("div", "mg2-chip", bub);
    this.bText = H("div", "mg2-btext", bub);
    const hud = H("div", "mg2-hud", r);
    this.dots = H("div", "mg2-dots", hud);
    this.heartBox = H("div", "mg2-hearts", hud);
    this.clock = buildClock(hud);
    this.stageBox = H("div", "mg2-stage", r);
    this.fx = H("div", "mg2-fx", r);
    const loop = t => { if (!this.root) return; this.coach.tick(t); this._raf = requestAnimationFrame(loop); };
    this._raf = requestAnimationFrame(loop);
    this._onResize = () => { if (this._resizeCb) this._resizeCb(); };
    window.addEventListener("resize", this._onResize);
  },
  close() {
    if (!this.root) return;
    this.running = false;
    window.removeEventListener("resize", this._onResize);
    cancelAnimationFrame(this._raf);
    this.root.remove(); this.root = null;
  },
  _hearts() {
    this.heartBox.innerHTML = "";
    for (let i = 0; i < 3; i++) {
      const s = S("svg", { viewBox: "0 0 32 30", class: "mg2-heart" + (i < this.hearts ? "" : " lost") }, this.heartBox);
      S("path", { d: "M16 28 C6 20 2 14 2 9 C2 4.5 5.5 2 9 2 C12 2 14.5 4 16 7 C17.5 4 20 2 23 2 C26.5 2 30 4.5 30 9 C30 14 26 20 16 28 Z", fill: "#ff4f6a", stroke: OL, "stroke-width": 2.5 }, s);
      S("path", { d: "M8 8 C8 6 10 5 11 5", stroke: "#fff", "stroke-width": 2.5, fill: "none", "stroke-linecap": "round" }, s);
    }
  },
  _dots(idx, total) {
    this.dots.innerHTML = "";
    for (let i = 0; i < total; i++) H("span", i < idx ? "done" : i === idx ? "now" : "", this.dots);
  },
  setBubble(en, zh, chip) {
    this.bText.innerHTML = `<b>${esc(en)}</b><small>${esc(zh || "")}</small>`;
    this.bubble.classList.toggle("long", (en || "").length > 70);
    this.bChip.innerHTML = ""; this.bChip.classList.toggle("hidden", !chip);
    if (chip) { const s = S("svg", { viewBox: "-40 -40 80 80" }, this.bChip); chip(s); }
    this.bubble.classList.remove("pop"); void this.bubble.offsetWidth; this.bubble.classList.add("pop");
  },
  land() { const r = this.stageBox.getBoundingClientRect(); return r.width > r.height * 1.05; },

  /* stamp in the middle of the stage */
  stamp(word, good, big) {
    const s = H("div", "mg2-stamp " + (good ? "good" : "bad") + (big ? " big" : ""), this.fx, `<span>${esc(word)}</span>`);
    setTimeout(() => s.remove(), 1100);
  },
  burst(cx, cy, n, kind) {
    const r = this.fx.getBoundingClientRect();
    for (let i = 0; i < (n || 14); i++) {
      const p = H("span", "mg2-p " + (kind || "star"), this.fx, kind === "heart" ? "♥" : (i % 3 ? "★" : "✦"));
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 90;
      p.style.left = (cx - r.left) + "px"; p.style.top = (cy - r.top) + "px";
      p.style.setProperty("--dx", Math.cos(a) * d + "px"); p.style.setProperty("--dy", Math.sin(a) * d - 30 + "px");
      p.style.setProperty("--c", kind === "heart" ? ["#ff4f6a", "#ff8fb0"][i % 2] : ["#ffd23e", "#3ee0c2", "#ff7a59", "#8fd3ff", "#fff"][i % 5]);
      setTimeout(() => p.remove(), 900);
    }
  },

  async run(step, info) {
    this._ensure();
    const machine = info.machine;
    if (info.first) { this.hearts = 3; }
    this._hearts();
    this._dots(info.index, info.total);
    this.stageBox.innerHTML = "";
    this.fx.innerHTML = "";
    this.coach.setPose("idle");
    const isListen = step.game === "M15";
    const G = step.game === "SET" ? this.sets[machine] : isListen ? this.games[machine].listen : this.games[machine][step.id];
    const DUR = G.duration || STEP_T;
    this.running = true;
    this.score = 100;
    const ctx = this._ctx(step, G); this._cur = ctx;
    this.setBubble(isListen ? "Listen. Put the pictures in order." : step.en, isListen ? "聽教練說，把圖片排好。" : step.zh, G.chip || null);
    // build scene
    G.build(ctx);
    // voice + 3-2-1 on the object
    if (!isListen && step.game !== "SET") AudioBus.playVoice(step.id);
    this.coach.pointRot = this.land() ? 100 : 150;
    this.coach.setPose("point");
    this.clock.set(1);
    await this._count321(ctx);
    if (isListen) { /* listen game drives its own voice */ }
    const res = await new Promise(resolve => {
      ctx._resolve = resolve;
      let t0 = performance.now();
      let lastTick = -1, last = t0;
      const tick = now => {
        if (!ctx.live) return;
        const dt = Math.min(0.25, (now - last) / 1000);
        if (ctx.clockPaused) t0 += now - last;
        last = now;
        const el = (now - t0) / 1000, left = Math.max(0, DUR - el);
        this.clock.set(left / DUR);
        if (left <= 5 && left > 0) {
          const slot = Math.floor((5 - left) * (2 + (5 - left) * 0.9));
          if (slot !== lastTick) { lastTick = slot; sfx("timer_tick", 1 + (5 - left) * 0.06); }
        }
        if (now >= ctx.frozenUntil && G.frame) G.frame(ctx, dt, el);
        ctx._frames.forEach(f => f(dt, el));
        if (left <= 0) { if (G.timeUp) G.timeUp(ctx); else ctx.fail("time"); return; }
        ctx.t = el;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      if (G.start) G.start(ctx);
      this._idleHint(ctx, G);
      if (this.autoPlay && G.bot) G.bot(ctx, this._bot(ctx)).catch(e => console.warn("bot", e));
    });
    // never move on while the coach is still reading this step's line: wait for its real end (+0.5 s)
    if (!isListen && step.game !== "SET") await AudioBus.voiceDone(500);
    return res;
  },

  async _count321(ctx) {
    const box = H("div", "mg2-count", this.fx);
    for (const n of ["3", "2", "1"]) {
      box.innerHTML = `<span>${n}</span>`; sfx("count_beep");
      await wait(330);
    }
    box.innerHTML = `<span class="go">Go!</span>`; sfx("count_go");
    setTimeout(() => box.remove(), 380);
    await wait(150);
  },

  _idleHint(ctx, G) {
    if (!G.hint) return;
    let lastAct = performance.now();
    ctx.acted = () => { lastAct = performance.now(); ctx.hideGhost(); };
    setTimeout(() => { if (ctx.live && !this.autoPlay) G.hint(ctx); }, 700);
    const iv = setInterval(() => {
      if (!ctx.live) return clearInterval(iv);
      if (!this.autoPlay && performance.now() - lastAct > 4200 && !ctx.ghostOn) { lastAct = performance.now(); G.hint(ctx); }
    }, 500);
  },

  _ctx(step, G) {
    const self = this;
    const ctx = {
      step, live: true, frozenUntil: 0, _frames: [], t: 0, acted() {},
      get score() { return self.score; }, set score(v) { self.score = clamp(v, 0, 100); },
      coach: this.coach, mini: this,
      onFrame(f) { this._frames.push(f); },
      svg(w, h) { // stage svg with viewBox
        const s = S("svg", { viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: "xMidYMid meet", class: "mg2-svg" }, self.stageBox);
        this.root = s; this.W = w; this.H = h;
        this.ghostLayer = null;
        return s;
      },
      land: this.land(),
      toSvg(ev) {
        const p = this.root.createSVGPoint(); const src = ev.touches ? (ev.touches[0] || ev.changedTouches[0]) : ev;
        p.x = src.clientX; p.y = src.clientY; return p.matrixTransform(this.root.getScreenCTM().inverse());
      },
      toScreen(x, y) {
        const p = this.root.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(this.root.getScreenCTM()); return { x: q.x, y: q.y };
      },
      burst(x, y, n, kind) { const q = this.toScreen(x, y); self.burst(q.x, q.y, n, kind); },
      stamp: (w, g, b) => self.stamp(w, g, b),
      hitstop(ms) { this.frozenUntil = performance.now() + (ms || 120); self.stageBox.classList.remove("hit"); void self.stageBox.offsetWidth; self.stageBox.classList.add("hit"); },
      shake() { self.stageBox.classList.remove("shake"); void self.stageBox.offsetWidth; self.stageBox.classList.add("shake"); },
      penalty(n, word) {
        this.score = this.score - n; sfx("buzzer"); this.shake();
        self.coach.setPose("oops"); setTimeout(() => { if (this.live) self.coach.setPose("point"); }, 900);
        if (word) self.stamp(word, false);
      },
      /* ghost hand */
      ghost(kind, pts, opt) {
        this.hideGhost();
        if (!this.root) return;
        const gl = this.ghostLayer = S("g", { class: "mg2-ghost", "pointer-events": "none" }, this.root);
        const hand = S("g", {}, gl);
        const s = (opt && opt.scale) || 1.25;
        drawHand(hand, "point", 1, "#ffffff");
        this.ghostOn = true;
        const t0 = performance.now(); const tok = this._gtok = {};
        const step = () => {
          if (this._gtok !== tok || !this.live) return;
          const t = (performance.now() - t0) / 1000;
          let x, y, sc = s, op = 1;
          if (kind === "tap") {
            const per = (opt && opt.every) || 0.9; const k = (t % per) / per; const p = pts[Math.floor(t / per) % pts.length];
            x = p[0]; y = p[1] + 8; sc = s * (k < 0.25 ? 1 - k * 0.6 : k < 0.5 ? 0.85 + (k - 0.25) * 0.6 : 1);
            if (k > 0.25 && k < 0.45) { /* ring */ }
          } else { // drag along pts
            const dur = (opt && opt.dur) || 1.3; const k = (t % (dur + 0.6)) / dur;
            const u = clamp(k, 0, 1); const seg = u * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(seg)); const f = seg - i;
            x = lerp(pts[i][0], pts[i + 1][0], f); y = lerp(pts[i][1], pts[i + 1][1], f) + 8; op = k > 1 ? 0 : (k < 0.08 ? k / 0.08 : 1);
          }
          hand.setAttribute("transform", `translate(${x + 23 * sc} ${y - 8 + 34 * sc}) rotate(-20) scale(${sc})`);
          hand.setAttribute("opacity", op * 0.92);
          if (t > ((opt && opt.life) || 3.2)) { this.hideGhost(); return; }
          requestAnimationFrame(step);
        };
        step();
      },
      hideGhost() { this._gtok = null; this.ghostOn = false; if (this.ghostLayer) { this.ghostLayer.remove(); this.ghostLayer = null; } },
      win(word) {
        if (!this.live) return;
        this.live = false; this.hideGhost();
        const sc = Math.round(self.score);
        self.streak++;
        this.hitstop(140);
        sfx(sc >= 85 ? "cha_ching" : "success_ding");
        sfx("star_chime");
        if (self.streak >= 2) AudioBus.playHuss();
        self.coach.setPose("thumb"); self.coach.talk(500);
        self.stamp(word || (sc >= 95 ? "Perfect!" : sc >= 80 ? "Nice!" : "Good!"), true, true);
        const r = self.stageBox.getBoundingClientRect(); self.burst(r.left + r.width / 2, r.top + r.height * 0.45, 22);
        self.clock.svg.classList.remove("warn");
        setTimeout(() => this._resolve({ score: sc, ok: true }), 1250);
      },
      async fail(why) {
        if (!this.live) return;
        this.live = false; this.hideGhost();
        self.streak = 0;
        const sc = Math.min(35, Math.round(self.score * 0.35));
        sfx(why === "time" ? "sad_trombone" : "buzzer");
        self.coach.setPose("oops");
        self.stamp(why === "time" ? "Time!" : "Oops!", false, true);
        self.hearts = Math.max(0, self.hearts - 1);
        const hs = self.heartBox.querySelectorAll(".mg2-heart"); const h = hs[self.hearts]; if (h) h.classList.add("lost", "break");
        self.clock.svg.classList.remove("warn");
        await wait(800);
        if (G.answer) { try { await G.answer(this); } catch (e) {} }
        await wait(600);
        this._resolve({ score: sc, ok: false });
      }
    };
    this._resizeCb = () => { /* svg viewBox scales itself */ };
    return ctx;
  },

  /* visible bot finger for demos: moves, taps, drags through real handlers */
  _bot(ctx) {
    const self = this;
    const finger = H("div", "mg2-botfinger", this.fx);
    const fs = S("svg", { viewBox: "-40 -70 80 100" }, finger); drawHand(S("g", { transform: "rotate(-20)" }, fs), "point", 1, "#ffe0c8");
    const rootR = () => self.fx.getBoundingClientRect();
    let cur = null;
    finger.style.visibility = "hidden";
    const place = (sx, sy) => { finger.style.visibility = "visible"; const r = rootR(); finger.style.left = (sx - r.left) + "px"; finger.style.top = (sy - r.top) + "px"; cur = { x: sx, y: sy }; };
    const B = {
      alive: () => ctx.live,
      wait,
      async move(x, y, ms) { const q = ctx.toScreen(x, y); if (!cur) { place(q.x + 60, q.y + 160); } const a = { ...cur }; const t0 = performance.now(); ms = ms || Math.min(420, 90 + Math.hypot(q.x - a.x, q.y - a.y) * 1.3);
        while (true) { const k = Math.min(1, (performance.now() - t0) / ms); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; place(lerp(a.x, q.x, e), lerp(a.y, q.y, e)); if (k >= 1) break; await new Promise(r => requestAnimationFrame(r)); } },
      ev(type, x, y) { const q = ctx.toScreen(x, y); const target = document.elementFromPoint(q.x, q.y); const e = new PointerEvent(type, { clientX: q.x, clientY: q.y, bubbles: true, pointerId: 7, isPrimary: true, pointerType: "touch" }); (type === "pointerdown" ? (target || ctx.root) : (B._down || target || ctx.root)).dispatchEvent(e); return target; },
      async tap(x, y) { if (!ctx.live) return; await B.move(x, y); finger.classList.add("press"); B._down = B.ev("pointerdown", x, y); await wait(90); B.ev("pointerup", x, y); B._down = null; finger.classList.remove("press"); await wait(60); },
      async drag(pts, ms) { if (!ctx.live) return; await B.move(pts[0][0], pts[0][1]); finger.classList.add("press"); B._down = B.ev("pointerdown", pts[0][0], pts[0][1]);
        const n = Math.max(8, Math.round((ms || 900) / 30));
        for (let i = 1; i <= n; i++) { const u = i / n; const seg = u * (pts.length - 1); const k = Math.min(pts.length - 2, Math.floor(seg)); const f = seg - k; const x = lerp(pts[k][0], pts[k + 1][0], f), y = lerp(pts[k][1], pts[k + 1][1], f); const q = ctx.toScreen(x, y); place(q.x, q.y); B.ev("pointermove", x, y); await wait(30); }
        const L = pts[pts.length - 1]; B.ev("pointerup", L[0], L[1]); B._down = null; finger.classList.remove("press"); },
      down(x, y) { finger.classList.add("press"); B._down = B.ev("pointerdown", x, y); },
      async moveHeld(x, y) { const q = ctx.toScreen(x, y); place(q.x, q.y); B.ev("pointermove", x, y); },
      up(x, y) { B.ev("pointerup", x, y); B._down = null; finger.classList.remove("press"); },
      hide() { finger.remove(); }
    };
    return B;
  }
};

Mini2.autoFinish = function (score) { const c = this._cur; if (!c || !c.live) return false; this.score = score; if (score >= 40) c.win(); else c.fail("time"); return true; };
Mini2.util = { S, H, wait, clamp, lerp, drawHand, OL, sfx, esc };
Mini2.buildCoach = buildCoach;
window.Mini2 = Mini2;
})();
