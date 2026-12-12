/* Live start menu: "LIFT OFF · 起飛健身房" (title option 1, picked by Lionel 2026-12-07).
   Weak Sauce lifts the barbell logo in a never-ending rep; Noodle Arms and Couch Potato do the
   RED RED trend move (cross / goalpost arms) on Lionel's recorded HUSS triplets (mouths open on each HUSS).
   Real 3D gym characters on a transparent three.js layer + HTML/SVG overlays. Portrait and landscape.
   Deterministic frame(t) so demos can be captured frame by frame (TitleV2.setT). */
(function () {
const ease = { out: t => 1 - Math.pow(1 - t, 3), inOut: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function cloneSkinned(src) {
  const clone = src.clone(); const sl = new Map(), cl = new Map();
  (function par(a, b) { sl.set(b, a); cl.set(a, b); for (let i = 0; i < a.children.length; i++) par(a.children[i], b.children[i]); })(src, clone);
  clone.traverse(n => {
    if (!n.isSkinnedMesh) return;
    const sm = sl.get(n);
    n.skeleton = sm.skeleton.clone(); n.skeleton.bones = sm.skeleton.bones.map(b => cl.get(b)); n.bindMatrix.copy(sm.bindMatrix);
    if (sm.morphTargetInfluences) n.morphTargetInfluences = sm.morphTargetInfluences.slice();
  });
  clone.userData = { ...src.userData };
  return clone;
}
function addChar(stage, o) {
  const key = `${o.body}_male`;
  const orig = Character.real && Character.real[key];
  let mine = null;
  if (orig) { mine = { base: cloneSkinned(orig.base), after: orig.after ? cloneSkinned(orig.after) : null }; Character.real[key] = mine; }
  const ch = new Character(o.body, "male");
  if (orig) {
    const oa = ch._applyShape.bind(ch);
    ch._applyShape = (m, f) => { const keep = Character.real[key]; Character.real[key] = mine; try { oa(m, f); } finally { Character.real[key] = keep; } };
    Character.real[key] = orig;
  }
  ch.setMeters(ch.muscle, ch.fat);
  const holder = new THREE.Group(); holder.add(ch.root); stage.sc.add(holder);
  const h = { ch, holder, hpx: o.h, x: o.x, y: o.y, rot: o.rot || 0, lift: 0, sc: 1 };
  ch.setPose(o.pose || "idle", o.param || 0);
  if (o.after) { ch.setMeters(ch.base.muscle + 40, ch.base.fat - 30); ch.shapeNow = { m: ch.muscle, f: ch.fat }; ch._applyShape(ch.muscle, ch.fat); }
  stage.chars.push(h); place(stage, h);
  return h;
}
function place(stage, h) { const s = h.hpx / h.ch.dim.H * h.sc; h.holder.scale.setScalar(s); h.holder.position.set(h.x, stage.H - h.y + h.lift, 0); h.holder.rotation.y = h.rot; }
function makeStage(canvas, W, H) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(W, H, false); r.setClearColor(0x000000, 0);
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const sc = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromScene(new window.RoomEnvironment(r), 0.04).texture; pm.dispose();
  sc.add(new THREE.HemisphereLight(0xfff4e0, 0x6a6070, 0.9));
  const key = new THREE.DirectionalLight(0xfff6ec, 1.8); key.position.set(-300, 600, 800); sc.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.6); fill.position.set(500, 200, 600); sc.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.8); rim.position.set(0, 400, -700); sc.add(rim);
  const cam = new THREE.OrthographicCamera(0, W, H, 0, -3000, 3000); cam.position.z = 1000;
  return { r, sc, cam, W, H, chars: [] };
}

/* ---- timing: one HUSS count = 0.2 s (the spacing in Lionel's recorded "huss huss huss", extracted to
   audio/sfx/huss_burst.mp3). Two triplets ~1 s apart (counts 0-2 and 5-7) like his clip; 17 counts = one lift rep. ---- */
const BEAT = 0.2, NC = 17, REP = NC * BEAT;     // 3.4 s
const TRIP = [0, 5];                            // triplet start counts
const HUSS_AT = [0, 1, 2, 5, 6, 7];
const CHANT_LEAD = 0.05;                        // first HUSS onset sits ~0.05 s into huss_burst.mp3 (incl. mp3 padding)
const liftP = t => {                           // never stops: up, hold, down, quick re-grip dip, up...
  const u = ((t % REP) + REP) % REP;
  if (u < 1.0) return 0.3 + 0.7 * ease.out(u / 1.0);
  if (u < 1.85) return 1;
  if (u < 2.85) return 1 - 0.75 * ease.inOut((u - 1.85) / 1.0);
  return 0.25 - 0.25 * Math.sin((u - 2.85) / (REP - 2.85) * Math.PI) + 0.05 * ((u - 2.85) / (REP - 2.85)); // dip into the drive
};
const cIdx = c => ((Math.floor(c) % NC) + NC) % NC;
/* how "open" the HUSS is at time t (1 right on a count, decays over ~0.14 s) */
const hussAmt = t => { const c = t / BEAT, f = c - Math.floor(c); return HUSS_AT.includes(cIdx(c)) ? Math.max(0, 1 - f / 0.7) : 0; };

function poses() {
  if (Character.POSES.t2_huss) return;
  /* The RED RED trend move (see refs/REFS_NOTES.md), motion only: wide bent-knee stance, arms snap
     X-cross at the chest <-> open "goalposts" on each HUSS, a bounce + head nod on every hit; between the
     triplets one bent arm swings overhead with the other hand on the hip and a hip lean, side to side. */
  const A = {   // arm keys, LEFT arm values (right arm mirrored): [shX (fwd -), shZ (out), shY (turn in), elX (fwd bend -), elZ (frontal bend up)]
    cross: [-0.6, 0.5, 1.5, -2.0, 0], open: [-0.05, 1.15, 0, 0, 1.6], up: [-0.2, 2.55, 0, 0, 0.55],
    hip: [0.35, 0.62, 0, -1.35, 0], chest: [-0.35, 0.65, 1.1, -2.1, 0]
  };
  const L = { wide: [-0.42, -0.34, 0.85, -0.062], mid: [-0.22, -0.2, 0.45, -0.025], stand: [-0.05, -0.08, 0.12, 0] }; // hipX, hipZ, knee, pelvisY
  // per count: [left arm, right arm, legs, lean (+ toward the up arm), hit?]
  const SEQ = [
    ["cross", "cross", "wide", 0, 1], ["open", "open", "wide", 0, 1], ["cross", "cross", "wide", 0, 1],
    ["hip", "up", "mid", -1, 0], ["hip", "up", "mid", -1, 0],
    ["open", "open", "wide", 0, 1], ["cross", "cross", "wide", 0, 1], ["open", "open", "wide", 0, 1],
    ["up", "hip", "mid", 1, 0], ["up", "hip", "mid", 1, 0], ["hip", "up", "mid", -1, 0], ["hip", "up", "mid", -1, 0],
    ["up", "hip", "mid", 1, 0], ["up", "hip", "mid", 1, 0], ["open", "open", "mid", 0, 0],
    ["chest", "chest", "stand", 0, 0], ["chest", "chest", "wide", 0, 0]
  ];
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  Character.POSES.t2_huss = (j, p, ph, t, ch) => {
    const c = t / BEAT, k = cIdx(c), f = c - Math.floor(c);
    const cur = SEQ[k], prev = SEQ[(k + NC - 1) % NC];
    const snap = ease.out(clamp(f / 0.38, 0, 1));          // sharp hit on the count, then hold
    const mir = (ch && ch.t2mir) || 1;                     // couch mirrors so his overhead arm goes outward
    const side = (a, b) => mir > 0 ? [a, b] : [b, a];
    const [pl, pr] = side(prev[0], prev[1]), [cl, cr] = side(cur[0], cur[1]);
    const al = mix(A[pl], A[cl], snap), ar = mix(A[pr], A[cr], snap);
    j.shL.rotation.x = al[0]; j.shL.rotation.z = -al[1]; j.shL.rotation.y = al[2]; j.elL.rotation.x = al[3]; j.elL.rotation.z = -al[4];
    j.shR.rotation.x = ar[0]; j.shR.rotation.z = ar[1]; j.shR.rotation.y = -ar[2]; j.elR.rotation.x = ar[3]; j.elR.rotation.z = ar[4];
    const lg = mix(L[prev[2]], L[cur[2]], snap);
    const hit = cur[4], bounce = Math.sin(Math.PI * clamp(f / 0.6, 0, 1)) * (hit ? 1 : 0.55);
    const dip = 0.18 * bounce;
    j.hipL.rotation.x = j.hipR.rotation.x = lg[0] - dip * 0.5; j.hipL.rotation.z = lg[1]; j.hipR.rotation.z = -lg[1];
    j.knL.rotation.x = j.knR.rotation.x = lg[2] + dip;
    j.pelvis.position.y += lg[3] - 0.022 * bounce;
    const lean = (prev[3] + (cur[3] - prev[3]) * snap) * mir;
    j.spine.rotation.z = -0.13 * lean; j.pelvis.rotation.z = 0.06 * lean;
    j.spine.rotation.x = 0.06 + 0.05 * bounce;
    j.neck.rotation.x = 0.13 * bounce - 0.03; j.neck.rotation.z = 0.12 * lean;
  };
  /* double-biceps flex (ending): goalpost arms, fists by the ears, a pump on every count; p = 0 frozen (jaw-drop) */
  Character.POSES.t2_flex = (j, p, ph, t) => {
    const c = t / BEAT, f = c - Math.floor(c), pump = p * Math.sin(Math.PI * clamp(f / 0.5, 0, 1));
    const o = A.open;
    j.shL.rotation.x = j.shR.rotation.x = o[0]; j.shL.rotation.z = -(o[1] + 0.05 * pump); j.shR.rotation.z = o[1] + 0.05 * pump;
    j.elL.rotation.z = -(o[4] + 0.3 * pump); j.elR.rotation.z = o[4] + 0.3 * pump;
    const lg = L.wide; j.hipL.rotation.x = j.hipR.rotation.x = lg[0] * 0.7 - 0.05 * pump; j.hipL.rotation.z = lg[1]; j.hipR.rotation.z = -lg[1];
    j.knL.rotation.x = j.knR.rotation.x = lg[2] * 0.7 + 0.1 * pump; j.pelvis.position.y += lg[3] * 0.7 - 0.015 * pump;
    j.spine.rotation.x = -0.05 + 0.04 * pump; j.neck.rotation.x = -0.08 + 0.1 * pump;
  };
  Character.POSES.t2_lift = (j, p) => {
    const dip = p < 0.3 ? 0.5 + 0.45 * (p / 0.3) : 0.95 - 0.9 * ease.inOut(Math.min(1, (p - 0.3) / 0.7));
    j.shL.rotation.x = j.shR.rotation.x = -0.12 - 2.8 * p; j.shL.rotation.z = -(0.28 - 0.1 * p); j.shR.rotation.z = (0.28 - 0.1 * p);
    j.elL.rotation.x = j.elR.rotation.x = -0.35 * (1 - p) - 0.05;
    j.knL.rotation.x = j.knR.rotation.x = dip; j.hipL.rotation.x = j.hipR.rotation.x = -dip * 0.55; j.spine.rotation.x = 0.3 * (1 - p) * (0.6 + 0.4 * dip);
  };
}

const LOGO_SVG = `<svg viewBox="0 0 390 120" preserveAspectRatio="none"><g stroke="#1d2433" stroke-width="5" stroke-linejoin="round">
  <rect x="10" y="52" width="370" height="16" rx="8" fill="#c9d1de"/><rect x="10" y="54" width="370" height="5" rx="2.5" fill="#fff" stroke="none" opacity=".8"/>
  <rect x="2" y="8" width="26" height="104" rx="9" fill="#ff5a4e"/><rect x="28" y="20" width="20" height="80" rx="8" fill="#2f8cff"/><rect x="48" y="32" width="14" height="56" rx="6" fill="#ffd23e"/>
  <rect x="362" y="8" width="26" height="104" rx="9" fill="#ff5a4e"/><rect x="342" y="20" width="20" height="80" rx="8" fill="#2f8cff"/><rect x="328" y="32" width="14" height="56" rx="6" fill="#ffd23e"/>
  <rect x="62" y="46" width="12" height="28" rx="4" fill="#9aa3b5"/><rect x="316" y="46" width="12" height="28" rx="4" fill="#9aa3b5"/></g></svg>`;

/* closed overhand fist around the bar, palm toward the viewer: four curled fingers wrap over the bar, thumb
   locks underneath. Drawn in the same outlined style as the bar; centre (50,50) = bar centre line. */
const FIST_SVG = `<svg viewBox="0 0 100 100"><defs><linearGradient id="t2fg" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#a56a48"/><stop offset=".55" stop-color="#7d4b31"/><stop offset="1" stop-color="#5a321f"/></linearGradient></defs>
  <g stroke="#1d2433" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M30 88 L30 70 L70 70 L70 88 Z" fill="#6a3c26"/>
  <path d="M14 34 Q14 20 26 20 Q31 15 38 20 Q44 14 51 20 Q57 14 64 20 Q71 15 76 21 Q87 22 86 36 L86 66 Q86 76 74 76 L26 76 Q14 76 14 64 Z" fill="url(#t2fg)"/>
  <path d="M38 24 L38 52 M51 24 L51 54 M64 24 L64 52" fill="none" stroke-width="3.5" opacity=".8"/>
  <path class="th" d="M20 62 Q34 52 60 60 Q68 63 64 70 Q60 74 50 72 Q34 70 22 74 Z" fill="#8f5a3c"/></g>
  <path d="M24 30 Q30 26 34 30" stroke="#d9a07a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;

/* mouth anchor in head-bone space (found by measuring the real models; see notes-3d-status.md) */
const MOUTH = { noodle: [0, -0.002, 0.095], couch: [0, -0.002, 0.105] };

const TitleV2 = {
  active: false, still: false, dbg: /t2dbg=1/.test(location.search),
  async mount(section) {
    if (this.active) return;
    this.active = true; this.section = section; section.classList.add("t2");
    const tok = this._tok = {};
    const root = this.root = document.createElement("div"); root.id = "t2";
    section.insertBefore(root, section.firstChild);
    const W = section.clientWidth || innerWidth, H = section.clientHeight || innerHeight, land = W > H * 1.05;
    const P = (a, b) => land ? b : a;
    root.classList.toggle("land", land);
    const mk = (html, parent) => { const d = document.createElement("div"); d.innerHTML = html.trim(); const e = d.firstElementChild; (parent || root).appendChild(e); return e; };
    ["sky", "rays", "sun", "city", "floor", "mat"].forEach(c => mk(`<div class="${c}"></div>`));
    // layers: logo letters (behind the lifter) -> 3D characters -> barbell (in his hands, in front)
    const rigS = mk(`<div class="rig"><div class="sign"><b class="ext l1">LIFT</b><b class="ext l2">OFF!</b></div></div>`);
    const cv = document.createElement("canvas"); cv.className = "c3d"; root.appendChild(cv);
    const rig = mk(`<div class="rig">${LOGO_SVG}</div>`);
    mk(`<div class="zhpill">起飛健身房</div>`);
    const barSvg = rig.querySelector("svg"); barSvg.style.height = P(120, 100) + "px"; barSvg.style.top = -P(120, 100) / 2 + "px"; // bar centre line (y=60 of 120) sits exactly on the rig origin
    const rigW = P(W, W * 0.56); [rig, rigS].forEach(r => { r.style.width = rigW + "px"; r.style.left = P(0, W * 0.28 - rigW / 2) + "px"; });
    const btn = document.getElementById("btn-enter");
    btn.innerHTML = `Tap to start<small>點一下開始</small>`; btn.className = "t2tap"; root.appendChild(btn);
    const mus = mk(`<button type="button" class="t2mus" aria-label="Music">♪</button>`);
    mus.classList.toggle("off", !!AudioBus.musicMuted);
    mus.addEventListener("pointerdown", e => e.stopPropagation());
    mus.addEventListener("click", async e => { e.stopPropagation(); await AudioBus.unlock(); this.sound = true; AudioBus.setMuted(!AudioBus.musicMuted); mus.classList.toggle("off", AudioBus.musicMuted); if (!AudioBus.musicMuted) AudioBus.playMusic("menu_theme"); });
    // sound starts on the first touch anywhere (browsers block audio before a gesture)
    root.addEventListener("pointerdown", async () => { await AudioBus.unlock(); this.sound = true; AudioBus.playMusic("menu_theme"); });
    if (AudioBus.unlocked) { this.sound = true; AudioBus.playMusic("menu_theme"); }

    poses();
    const st = this.stage = makeStage(cv, W, H);
    await Promise.all(["weak", "noodle", "couch"].map(b => Promise.resolve(b === "weak" ? Character.ensureReal(`${b}_male`) : Character.ensureBase(`${b}_male`)).catch(() => {})));
    if (this._tok !== tok) return;
    const lifter = addChar(st, { body: "weak", x: P(W / 2, W * 0.28), y: P(H * 0.82, H * 0.93), h: P(H * 0.40, H * 0.5), pose: "t2_lift", after: true });
    /* GRIP: the bar is solved every frame from the two palms (no separate tween). Each hand bone gets a palm
       anchor (0.44 of a forearm from the wrist toward the fingertips, i.e. mid-hand, along the forearm axis) and an elbow-side
       reference; the bar centre line is put on the mean palm height, and a closed overhand fist is drawn
       around the bar at each palm, on top of it. The bar only moves vertically, so it is always level. */
    const LJ = lifter.ch.j, grip = ["handL", "handR"].map(k => {
      const r = lifter.ch.rest[k].clone(), a = new THREE.Object3D(), tip = new THREE.Object3D();
      a.position.copy(r).multiplyScalar(0.44); tip.position.copy(r).multiplyScalar(0.8); LJ[k].add(a); LJ[k].add(tip);
      const fist = mk(`<div class="t2fist ${k === "handL" ? "l" : "r"}">${FIST_SVG}</div>`);
      return { k, a, tip, fist };
    });
    this._lifter = lifter; this._grip = grip;
    const sideH = P(H * 0.27, H * 0.5);
    const dancers = [
      addChar(st, { body: "noodle", x: P(W * 0.2, W * 0.66), y: P(H * 0.9, H * 0.97), h: sideH, pose: "t2_huss", rot: 0.45 }),
      addChar(st, { body: "couch", x: P(W * 0.8, W * 0.88), y: P(H * 0.9, H * 0.97), h: sideH * 1.02, pose: "t2_huss", rot: -0.45 })
    ];
    dancers.forEach((d, i) => {
      d.ch.phase = 0; d.ch.t2mir = i ? -1 : 1;
      const a = new THREE.Object3D(); a.position.set(...MOUTH[i ? "couch" : "noodle"]); d.ch.j.head.add(a); d.mouthAnchor = a;
      const top = new THREE.Object3D(); top.position.set(0, 0.22, 0.02); d.ch.j.head.add(top); d.topAnchor = top;
      d.mouth = mk(`<div class="t2mouth"><i></i></div>`);
      d.pops = [0, 1, 2].map(() => mk(`<div class="t2pop">HUSS!</div>`));
      d.puffs = [0, 1].map(() => mk(`<div class="t2puff"></div>`));
    });
    if (this.dbg) dancers.forEach(d => { d.dbg = mk(`<div style="width:6px;height:6px;background:#0f0;border-radius:50%;z-index:9"></div>`); });
    cv.classList.add("in");
    const v = new THREE.Vector3(), w = new THREE.Vector3(), m = new THREE.Vector3(), q = new THREE.Vector3();
    let lastC = -1;
    this.frame = t => {
      const p = liftP(t);
      lifter.ch.param = p; lifter.ch.t = t; lifter.ch.update(0); place(st, lifter);
      dancers.forEach((d, i) => { d.ch.t = t; d.ch.update(0); place(st, d); });
      st.r.render(st.sc, st.cam);
      // logo rides the bar in the lifter's hands
      lifter.holder.updateMatrixWorld(true);
      let gy = 0; const gp = grip.map(g => { g.a.getWorldPosition(v); LJ[g.k].getWorldPosition(w); const pt = { x: v.x, y: H - v.y, wx: w.x, wy: H - w.y }; gy += pt.y / 2; return pt; });
      const barY = gy;
      rig.style.transform = rigS.style.transform = `translateY(${barY}px)`;
      const fw = lifter.hpx * 0.1; // fist box covers the whole hand (wrist to fingertips); fixed to body size so it never shrinks with foreshortening
      grip.forEach((g, i) => { const f = g.fist.style, q = gp[i]; f.width = f.height = fw + "px"; f.left = q.x + "px"; f.top = barY + "px";
        f.transform = `translate(-50%,-50%) rotate(${Math.atan2(-(q.wx - q.x), q.wy - q.y)}rad)`; }); // wrist side of the fist points down the forearm (straight wrist)
      this._probe = { barY, barX: (gp[0].x + gp[1].x) / 2, palmL: gp[0], palmR: gp[1], tilt: gp[0].y - gp[1].y, fist: fw, p };
      // mouths, HUSS pops and breath puffs on every HUSS count
      const amt = hussAmt(t), c = Math.floor(t / BEAT), f = t / BEAT - c, idx = cIdx(c);
      dancers.forEach((d, i) => {
        d.holder.updateMatrixWorld(true);
        d.mouthAnchor.getWorldPosition(m); d.topAnchor.getWorldPosition(q);
        const mx = m.x, my = H - m.y, headPx = d.hpx * 0.13;
        const open = amt;
        d.mouth.style.left = mx + "px"; d.mouth.style.top = my + "px";
        d.mouth.style.width = (headPx * (0.2 + 0.04 * open)) + "px"; d.mouth.style.height = (headPx * (0.04 + 0.11 * open)) + "px";
        d.mouth.style.opacity = open > 0.08 ? 1 : 0;
        if (d.dbg) { d.dbg.style.left = (mx - 3) + "px"; d.dbg.style.top = (my - 3) + "px"; }
        const triplet = HUSS_AT.includes(idx) ? HUSS_AT.indexOf(idx) % 3 : -1;
        d.pops.forEach((el, k) => {
          // pop k belongs to count k of the current triplet; it stays up until the triplet ends
          const startIdx = idx < TRIP[1] ? TRIP[0] : TRIP[1]; const age = (t / BEAT) - (Math.floor(c / NC) * NC + startIdx + k);
          const vis = age >= 0 && age < 3 - k + 0.6 && idx < startIdx + 4;
          const sgn = i ? -1 : 1;
          const bx = q.x + sgn * P(18, 30) + sgn * k * P(14, 22), by = H - q.y - P(30, 34) - k * P(30, 34);
          const pop = clamp(age / 0.12, 0, 1);
          el.style.opacity = vis ? (age > 2.6 - k ? clamp(1 - (age - (2.6 - k)) / 0.6, 0, 1) : 1) : 0;
          el.style.left = bx + "px"; el.style.top = by + "px";
          el.style.transform = `translate(-50%,-50%) scale(${(0.35 + ease.back(pop) * 0.75) * P(1, 1.1)}) rotate(${sgn * (-8 + k * 6)}deg)`;
        });
        d.puffs.forEach((el, k) => {
          const a = triplet >= 0 ? f : 1; const kk = clamp(a / 0.6, 0, 1);
          const sgn = i ? -1 : 1;
          el.style.opacity = triplet >= 0 && k === triplet % 2 ? 0.75 * (1 - kk) : 0;
          el.style.left = (mx + sgn * (6 + kk * 22)) + "px"; el.style.top = (my - kk * 10) + "px";
          el.style.transform = `translate(-50%,-50%) scale(${0.5 + kk * 1.2})`;
        });
      });
      // chant: start Lionel's huss_burst just before each triplet (its first onset sits CHANT_LEAD in)
      if (this.sound && !this.still) {
        const cn = Math.floor((t + CHANT_LEAD) / BEAT), ix = cIdx(cn);
        if (cn !== lastC && TRIP.includes(ix) && lastC >= 0) AudioBus.playSfx("huss_burst");
        lastC = cn;
      }
    };
    this.frame(0.4);
    if (!this.still) { const t0 = performance.now(); const loop = now => { if (this._tok !== tok) return; this.frame((now - t0) / 1000); this._raf = requestAnimationFrame(loop); }; this._raf = requestAnimationFrame(loop); }
    this.ready = true;
    if (!this._rs) { this._rs = () => { clearTimeout(this._rt); this._rt = setTimeout(() => { if (this.active && this.mode !== "ending") { const s = this.section; this.unmount(); this.mount(s); } }, 220); }; window.addEventListener("resize", this._rs); }
  },
  /* ENDING (after the last machine): same stage, same three characters, same humour as the title.
     0-2.7 s  Weak Sauce (still skinny) strains at the barbell logo, sweating, "NNNGH...!"; Noodle Arms and
              Couch Potato cheer him on with the RED RED / HUSS moves (Lionel's chant).
     2.7 s    POOF: a cartoon cloud on all three; it clears and all three are buff ("after" models).
     3.3 s    one easy press... the bar keeps going: the barbell + LIFT OFF letters launch into the sky.
     3.6-4.4  the dancers freeze, jaws dropped; Weak Sauce: "!?"; a star twinkles where the bar vanished.
     4.4 s+   everyone flexes / HUSSes, confetti, banner, "See my results". Skip is there the whole time. */
  async ending(section, o = {}) {
    if (this.active) this.unmount();
    this.active = true; this.mode = "ending"; this.still = false; this.section = section;
    const tok = this._tok = {};
    let finished = false;
    const finish = () => { if (finished) return; finished = true; AudioBus.playSfx("ui_tap"); if (o.onDone) o.onDone(); };
    const root = this.root = document.createElement("div"); root.id = "t2"; section.appendChild(root);
    const W = section.clientWidth || innerWidth, H = section.clientHeight || innerHeight, land = W > H * 1.05;
    const P = (a, b) => land ? b : a;
    root.classList.toggle("land", land);
    const mk = (html, parent) => { const d = document.createElement("div"); d.innerHTML = html.trim(); const e = d.firstElementChild; (parent || root).appendChild(e); return e; };
    ["sky", "rays", "sun", "city", "floor", "mat"].forEach(c => mk(`<div class="${c}"></div>`));
    const trail = Array.from({ length: 10 }, () => mk(`<div class="e2trail"></div>`));
    const rigS = mk(`<div class="rig"><div class="sign"><b class="ext l1">LIFT</b><b class="ext l2">OFF!</b></div></div>`);
    const cv = document.createElement("canvas"); cv.className = "c3d"; root.appendChild(cv);
    const rig = mk(`<div class="rig">${LOGO_SVG}</div>`);
    const barSvg = rig.querySelector("svg"); barSvg.style.height = P(120, 100) + "px"; barSvg.style.top = -P(120, 100) / 2 + "px";
    const rigW = P(W, W * 0.56); [rig, rigS].forEach(r => { r.style.width = rigW + "px"; r.style.left = P(0, W * 0.28 - rigW / 2) + "px"; });
    const n = o.n || 5;
    const banner = mk(`<div class="e2banner"><b class="ext">WORKOUT DONE!</b><small>訓練完成！${n} 台器材</small></div>`);
    const big = mk(`<div class="e2big">TOO STRONG!<small>太強了！</small></div>`);
    const say = mk(`<div class="e2say">NNNGH…!</div>`);
    const sweat = [0, 1, 2, 3].map(() => mk(`<div class="e2sweat"></div>`));
    const clouds = [0, 1, 2].map(() => mk(`<div class="e2cloud">${[[-38, -10, 46], [-8, -34, 56], [26, -14, 50], [-22, 16, 44], [16, 18, 48], [44, 8, 36], [-50, 12, 34]].map(([x, y, r]) => `<i style="left:${x - r / 2}px;top:${y - r / 2}px;width:${r}px;height:${r}px"></i>`).join("")}</div>`));
    const flash = mk(`<div class="e2flash"></div>`);
    const CONF = ["#ff5a4e", "#ffd23e", "#2f8cff", "#3ee0c2", "#ff9ad5", "#fff"];
    const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    const conf = Array.from({ length: 34 }, (_, i) => { const e = mk(`<div class="e2conf"></div>`); e.style.background = CONF[i % CONF.length]; return e; });
    const star = mk(`<div class="e2star"><svg viewBox="-50 -50 100 100" width="100%" height="100%"><path d="M0 -46 L12 -12 L46 0 L12 12 L0 46 L-12 12 L-46 0 L-12 -12 Z" fill="#fff6c8" stroke="#1d2433" stroke-width="6" stroke-linejoin="round"/></svg></div>`);
    const skip = mk(`<button type="button" class="e2skip">Skip<small>跳過 ▶▶</small></button>`);
    const go = mk(`<button type="button" class="t2tap e2go">See my results<small>看成績</small></button>`);
    const mus = mk(`<button type="button" class="t2mus e2" aria-label="Music">♪</button>`);
    mus.classList.toggle("off", !!AudioBus.musicMuted);
    [skip, go, mus].forEach(b => b.addEventListener("pointerdown", e => e.stopPropagation()));
    skip.addEventListener("click", e => { e.stopPropagation(); finish(); });
    go.addEventListener("click", e => { e.stopPropagation(); finish(); });
    mus.addEventListener("click", e => { e.stopPropagation(); AudioBus.setMuted(!AudioBus.musicMuted); mus.classList.toggle("off", AudioBus.musicMuted); if (!AudioBus.musicMuted) AudioBus.playMusic("menu_theme"); const hb = document.getElementById("btn-music"); if (hb) { hb.classList.toggle("muted", AudioBus.musicMuted); hb.textContent = AudioBus.musicMuted ? "Music off 音樂關" : "Music 音樂"; } });
    this.sound = !!AudioBus.unlocked;
    AudioBus.playMusic("menu_theme");

    poses();
    const st = this.stage = makeStage(cv, W, H);
    await Promise.all(["weak", "noodle", "couch"].map(b => Promise.resolve(Character.ensureBase(`${b}_male`)).catch(() => {})));
    if (this._tok !== tok) return;
    const lifter = addChar(st, { body: "weak", x: P(W / 2, W * 0.28), y: P(H * 0.82, H * 0.93), h: P(H * 0.40, H * 0.5), pose: "t2_lift" });
    const sideH = P(H * 0.27, H * 0.5);
    const dancers = [
      addChar(st, { body: "noodle", x: P(W * 0.2, W * 0.66), y: P(H * 0.9, H * 0.97), h: sideH, pose: "t2_huss", rot: 0.45 }),
      addChar(st, { body: "couch", x: P(W * 0.8, W * 0.88), y: P(H * 0.9, H * 0.97), h: sideH * 1.02, pose: "t2_huss", rot: -0.45 })
    ];
    const all = [lifter, ...dancers];
    this._end = { lifter, dancers };
    const buff = (d, on) => { if (d.buff === on) return; d.buff = on; const ch = d.ch; ch.setMeters(on ? ch.base.muscle + 40 : ch.base.muscle, on ? ch.base.fat - 30 : ch.base.fat); ch.shapeNow = { m: ch.muscle, f: ch.fat }; ch._applyShape(ch.muscle, ch.fat); };
    all.forEach(d => { d.buff = false; });
    // anchors live on the bones, so they are (re)made whenever a character swaps base <-> after model
    const fists = ["handL", "handR"].map(k => mk(`<div class="t2fist ${k === "handL" ? "l" : "r"}">${FIST_SVG}</div>`));
    const bindLifter = () => { const LJ = lifter.ch.j; lifter.grip = ["handL", "handR"].map((k, i) => { const r = lifter.ch.rest[k].clone(), a = new THREE.Object3D(); a.position.copy(r).multiplyScalar(0.44); LJ[k].add(a); return { k, a, fist: fists[i] }; });
      const hd = new THREE.Object3D(); hd.position.set(0, 0.24, 0.02); LJ.head.add(hd); lifter.topAnchor = hd; lifter.bound = lifter.ch.model; };
    dancers.forEach((d, i) => {
      d.ch.phase = 0; d.ch.t2mir = i ? -1 : 1;
      d.mouth = mk(`<div class="t2mouth"><i></i></div>`);
      d.pops = [0, 1, 2].map(() => mk(`<div class="t2pop">HUSS!</div>`));
      d.puffs = [0, 1].map(() => mk(`<div class="t2puff"></div>`));
    });
    const bindDancer = (d, i) => { const a = new THREE.Object3D(); a.position.set(...MOUTH[i ? "couch" : "noodle"]); d.ch.j.head.add(a); d.mouthAnchor = a;
      const top = new THREE.Object3D(); top.position.set(0, 0.22, 0.02); d.ch.j.head.add(top); d.topAnchor = top; d.bound = d.ch.model; };
    // warm-up: draw the buff "after" models once (hidden) so their first frame doesn't stall the gag mid-POOF
    try { all.forEach(d => { buff(d, true); d.ch.update(0); place(st, d); }); st.r.render(st.sc, st.cam); all.forEach(d => { buff(d, false); d.ch.update(0); place(st, d); }); } catch (e) {}
    bindLifter(); dancers.forEach(bindDancer);
    cv.classList.add("in");
    // timeline (s)
    const T = { poof: 2.7, swap: 2.95, clear: 3.3, press: 3.35, launch: 3.67, flexL: 4.35, banner: 4.55, conf: 4.5, go: 5.1 };
    const v = new THREE.Vector3(), m = new THREE.Vector3(), q = new THREE.Vector3(), w = new THREE.Vector3();
    let lastC = -1, lastT = -1, launchY = null;
    const cues = [[0.35, "effort"], [1.45, "effort"], [T.poof, "body_bwoop"], [T.poof + 0.05, "cartoon_boing"], [T.press, "weight_clank"], [T.launch, "whoosh"], [T.launch + 0.02, "airhorn"],
      [T.launch + 0.35, "crowd_ooh"], [T.launch + 0.75, "star_chime"], [T.banner, "level_up"], [T.banner + 0.05, "cheer"]];
    const strainP = t => { const u = (t % 1.1) / 1.1; const up = u < 0.7 ? 0.3 + 0.17 * ease.out(u / 0.7) : 0.47 - 0.19 * ease.out((u - 0.7) / 0.3); return up + 0.012 * Math.sin(t * 57); };
    const barFly = dt => dt <= 0 ? 0 : H * (0.9 * dt + 2.4 * dt * dt);
    this.frame = t => {
      const swapped = t >= T.swap; all.forEach(d => buff(d, swapped));
      // size jump: once buff, pop bigger (overshoot then settle) so the change reads even at small sizes
      all.forEach(d => { const a = t - T.swap; d.sc = !swapped ? 1 : 1 + 0.16 * ease.out(clamp(a / 0.18, 0, 1)) + 0.06 * Math.sin(Math.PI * clamp(a / 0.45, 0, 1)); });
      { const a = t - T.swap; flash.style.opacity = a < 0 ? 0 : a < 0.06 ? a / 0.06 * 0.95 : 0.95 * clamp(1 - (a - 0.06) / 0.4, 0, 1); }
      if (lifter.ch.model !== lifter.bound) bindLifter();
      dancers.forEach((d, i) => { if (d.ch.model !== d.bound) bindDancer(d, i); });
      // poses
      let p;
      if (t < T.poof) p = strainP(t); else if (t < T.press) p = 0.3; else p = 0.3 + 0.7 * ease.out(clamp((t - T.press) / (T.launch - T.press), 0, 1));
      const flexing = t >= T.flexL;
      lifter.ch.setPose(flexing ? "t2_flex" : "t2_lift", flexing ? 1 : p); lifter.ch.param = flexing ? 1 : p; lifter.ch.t = t;
      lifter.x = P(W / 2, W * 0.28) + (t < T.poof ? Math.sin(t * 61) * 1.6 : 0);
      lifter.ch.update(0);
      if (!flexing && t >= T.launch + 0.15) lifter.ch.j.neck.rotation.x = -0.45 * clamp((t - T.launch - 0.15) / 0.3, 0, 1); // looks up after the bar
      place(st, lifter);
      const jaw = t >= T.launch && t < T.flexL + 0.05;
      dancers.forEach(d => { d.ch.setPose(jaw ? "t2_flex" : "t2_huss", 0); d.ch.t = t; d.ch.update(0); place(st, d); });
      st.r.render(st.sc, st.cam);
      // bar: solved from the palms until it launches, then it flies on its own (level, straight up)
      lifter.holder.updateMatrixWorld(true);
      let gy = 0; const gp = lifter.grip.map(g => { g.a.getWorldPosition(v); const pt = { x: v.x, y: H - v.y }; gy += pt.y / 2; return pt; });
      if (t < T.launch) launchY = gy; else if (launchY === null) launchY = gy;
      const fly = t >= T.launch ? barFly(t - T.launch) : 0;
      const barY = (t >= T.launch ? launchY : gy) - fly;
      rig.style.transform = rigS.style.transform = `translateY(${barY}px)`;
      const fw = lifter.hpx * 0.1;
      lifter.grip.forEach((g, i) => { const f = g.fist.style, pt = gp[i]; f.width = f.height = fw + "px";
        if (flexing) { lifter.ch.j[g.k].getWorldPosition(w); const wx = w.x, wy = H - w.y; f.left = pt.x + "px"; f.top = pt.y + "px"; f.opacity = 1;
          f.transform = `translate(-50%,-50%) rotate(${Math.atan2(-(wx - pt.x), wy - pt.y)}rad)`; return; } // flex: closed fists by the ears
        f.left = pt.x + "px"; f.top = barY + "px"; f.opacity = t >= T.launch + 0.04 ? 0 : 1; f.transform = "translate(-50%,-50%)"; });
      // rocket trail under the bar
      const bx0 = P(0, W * 0.28 - rigW / 2);
      trail.forEach((e, k) => { const tk = T.launch + 0.04 * k, age = t - tk; const s = e.style;
        if (age < 0 || age > 0.9) { s.opacity = 0; return; }
        const y = (launchY - barFly(tk - T.launch)) + 40, x = bx0 + rigW * (k % 2 ? 0.3 : 0.7) + (rnd(k, 1) - 0.5) * 30;
        s.left = x + "px"; s.top = y + "px"; s.opacity = 0.95 * (1 - age / 0.9); s.transform = `translate(-50%,-50%) scale(${0.6 + age * 2.4})`; });
      // LIFT OFF! pop, then the banner
      const bigA = t - T.launch - 0.4; big.style.opacity = bigA < 0 ? 0 : t > T.banner + 0.3 ? clamp(1 - (t - T.banner - 0.3) / 0.3, 0, 1) : 1;
      big.style.transform = `translate(-50%,-50%) scale(${bigA < 0 ? 0 : ease.back(clamp(bigA / 0.3, 0, 1))}) rotate(-6deg)`;
      banner.classList.toggle("on", t >= T.banner); go.classList.toggle("on", t >= T.go);
      // twinkle where the bar left the screen
      const sa = t - (T.launch + 0.75); star.style.left = (bx0 + rigW / 2) + "px"; star.style.top = P(H * 0.07, H * 0.08) + "px";
      star.style.opacity = sa < 0 || sa > 1.2 ? 0 : 1 - clamp((sa - 0.8) / 0.4, 0, 1); star.style.transform = `translate(-50%,-50%) scale(${sa < 0 ? 0 : 0.4 + 0.8 * ease.back(clamp(sa / 0.25, 0, 1))}) rotate(${sa * 90}deg)`;
      // lifter: strain bubble + sweat, then "!?"
      lifter.topAnchor.getWorldPosition(q); const hx = q.x, hy = H - q.y;
      const strain = t > 0.25 && t < T.poof - 0.1, huh = t > T.launch + 0.3 && t < T.flexL;
      say.textContent = huh ? "!?" : "NNNGH…!";
      say.style.opacity = strain || huh ? 1 : 0;
      say.style.left = (hx + lifter.hpx * 0.1 + (huh ? 0 : Math.sin(t * 45) * 2)) + "px"; say.style.top = (hy - lifter.hpx * 0.03) + "px";
      say.style.transform = `translate(-50%,-100%) scale(${huh ? 1.2 : 1 + 0.04 * Math.sin(t * 20)})`;
      sweat.forEach((e, k) => { const per = 0.8, tk = 0.3 + k * 0.2, age = ((t - tk) % per + per) % per, on = t > tk && t < T.poof; const s = e.style;
        s.opacity = on ? 1 - age / per : 0; const side = k % 2 ? 1 : -1;
        s.left = (hx + side * (lifter.hpx * 0.07 + age * 26)) + "px"; s.top = (hy + lifter.hpx * 0.06 + age * age * 160) + "px"; });
      // POOF clouds hide the swap
      all.forEach((d, k) => { const s = clouds[k].style, a = t - T.poof - k * 0.04;
        const base = (d.hpx / 110) * 1.7; // bigger smoke
        const sc = a < 0 ? 0 : a < 0.25 ? ease.back(a / 0.25) * base : base * (1 + 0.35 * clamp((a - 0.25) / 0.6, 0, 1));
        s.opacity = a < 0 ? 0 : a < 0.3 ? 1 : clamp(1 - (a - 0.3) / 0.3, 0, 1);
        s.left = d.x + "px"; s.top = (d.y - d.hpx * 0.5) + "px"; s.transform = `translate(-50%,-50%) scale(${sc})`; });
      // confetti
      conf.forEach((e, i) => { const a = t - T.conf - rnd(i, 2) * 0.5, s = e.style; if (a < 0) { s.opacity = 0; return; }
        const x = W * rnd(i, 3) + Math.sin(a * 3 + i) * 24, y = -20 + a * H * (0.22 + 0.18 * rnd(i, 4));
        s.opacity = y > H ? 0 : 1; s.left = x + "px"; s.top = y + "px"; s.transform = `rotate(${a * 360 * (rnd(i, 5) - 0.5) * 2 + i * 40}deg) scaleY(${0.5 + 0.5 * Math.abs(Math.sin(a * 6 + i))})`; });
      // dancers: mouths + HUSS pops on the counts (jaws hang open while the bar flies)
      const amt = hussAmt(t), c = Math.floor(t / BEAT), idx = cIdx(c), f = t / BEAT - c;
      dancers.forEach((d, i) => {
        d.holder.updateMatrixWorld(true); d.mouthAnchor.getWorldPosition(m); d.topAnchor.getWorldPosition(q);
        const mx = m.x, my = H - m.y, headPx = d.hpx * 0.13, open = jaw ? 1.25 : (t > T.poof - 0.1 && t < T.clear ? 0 : amt);
        d.mouth.style.left = mx + "px"; d.mouth.style.top = my + "px";
        d.mouth.style.width = (headPx * (0.2 + 0.04 * open)) + "px"; d.mouth.style.height = (headPx * (0.04 + 0.11 * open)) + "px"; d.mouth.style.opacity = open > 0.08 ? 1 : 0;
        const noPops = t >= T.press - 0.1 && t < T.flexL + 0.05; // no HUSS pops from the launch (press) through the jaw-drop
        const triplet = HUSS_AT.includes(idx) && !noPops ? HUSS_AT.indexOf(idx) % 3 : -1;
        d.pops.forEach((el, k) => {
          const startIdx = idx < TRIP[1] ? TRIP[0] : TRIP[1]; const age = (t / BEAT) - (Math.floor(c / NC) * NC + startIdx + k);
          const vis = !noPops && !(t > T.poof - 0.1 && t < T.clear) && age >= 0 && age < 3 - k + 0.6 && idx < startIdx + 4;
          const sgn = i ? -1 : 1, bx = q.x + sgn * P(18, 30) + sgn * k * P(14, 22), by = H - q.y - P(30, 34) - k * P(30, 34);
          el.style.opacity = vis ? (age > 2.6 - k ? clamp(1 - (age - (2.6 - k)) / 0.6, 0, 1) : 1) : 0;
          el.style.left = bx + "px"; el.style.top = by + "px";
          el.style.transform = `translate(-50%,-50%) scale(${(0.35 + ease.back(clamp(age / 0.12, 0, 1)) * 0.75) * P(1, 1.1)}) rotate(${sgn * (-8 + k * 6)}deg)`;
        });
        d.puffs.forEach((el, k) => { const a = triplet >= 0 ? f : 1, kk = clamp(a / 0.6, 0, 1), sgn = i ? -1 : 1;
          el.style.opacity = triplet >= 0 && k === triplet % 2 ? 0.75 * (1 - kk) : 0;
          el.style.left = (mx + sgn * (6 + kk * 22)) + "px"; el.style.top = (my - kk * 10) + "px"; el.style.transform = `translate(-50%,-50%) scale(${0.5 + kk * 1.2})`; });
      });
      // sound: HUSS chant on the triplets (not during the poof / jaw-drop), plus the one-shot cues
      if (this.sound && !this.still) {
        const cn = Math.floor((t + CHANT_LEAD) / BEAT), ix = cIdx(cn), quiet = (t > T.poof - 0.3 && t < T.clear) || (t >= T.launch - 0.2 && t < T.flexL);
        if (cn !== lastC && TRIP.includes(ix) && lastC >= 0 && !quiet) AudioBus.playSfx("huss_burst");
        lastC = cn;
        cues.forEach(([tc, name]) => { if (lastT < tc && t >= tc) AudioBus.playSfx(name); });
      }
      lastT = t;
    };
    this.frame(0);
    if (!this.still) { let tl = 0, prev = performance.now(); const loop = now => { if (this._tok !== tok) return; const dt = Math.max(0, (now - prev) / 1000); tl += dt > 1.0 ? 0.1 : dt; prev = now; this.frame(tl); this._raf = requestAnimationFrame(loop);  /* only a freeze longer than 1 s is capped (to 0.1 s); normal slow frames run in real time, so it never skips the gag */ }; this._raf = requestAnimationFrame(loop); }
    this.ready = true;
  },
  /* demo capture: freeze CSS animations and draw time t */
  probe() { return this._probe || null; },
  setT(t) { this.still = true; if (this.root) this.root.querySelectorAll("canvas").forEach(c => { c.style.transition = "none"; }); cancelAnimationFrame(this._raf); this._raf = 0; if (this.root) this.root.getAnimations({ subtree: true }).filter(a => !(window.CSSTransition && a instanceof CSSTransition)).forEach(a => { a.pause(); a.currentTime = t * 1000; }); if (this.frame) this.frame(t); },
  unmount() {
    if (!this.active) return;
    this.active = false; this.ready = false; this._tok = null; cancelAnimationFrame(this._raf); this.frame = null;
    const btn = document.getElementById("btn-enter"); if (btn && this.section && this.mode !== "ending") this.section.appendChild(btn);
    this.mode = null;
    if (this.stage) { try { this.stage.r.dispose(); this.stage.r.forceContextLoss(); } catch (e) {} this.stage = null; }
    if (this.root) this.root.remove(); this.root = null;
    if (this.section) this.section.classList.remove("t2");
    if (this._endT) { clearTimeout(this._endT); this._endT = 0; }
  }
};
TitleV2.liftP = liftP; TitleV2.BEAT = BEAT;
window.TitleV2 = TitleV2;
})();
