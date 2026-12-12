/* v2 mini-games: weight-stack machines (leg press, lat pulldown, chest press, shoulder press, cable row, leg curl, leg extension, assisted pull-up). */
(function () {
const { S, wait, clamp, lerp, OL, sfx, drawHand } = Mini2.util;
const K = Mini2.kit, { person, prop, IC, M, legIK, armIK, register, makeSet, personIcon } = K;
const C = K.colors;
const P = (g, o) => person(g, o);
const R2D = 180 / Math.PI, rad = d => d / R2D;
const shadow = (g, x, y, w) => S("ellipse", { cx: x, cy: y, rx: w || 46, ry: 7, fill: "rgba(0,0,0,.18)" }, g);
const shoulderOf = (hip, tor) => [hip[0] + Math.sin(rad(tor)) * 56, hip[1] - Math.cos(rad(tor)) * 56];
/* seated / posed person solved to feet and hands targets */
function solve(man, hip, tor, ankN, ankB, handN, handB, extra) {
  const pose = { x: hip[0], y: hip[1], f: 1, tor, neck: -tor * .5 };
  if (ankN) { pose.ln = legIK(hip, ankN, 1); pose.lb = legIK(hip, ankB || ankN, 1); }
  const sh = shoulderOf(hip, tor);
  if (handN) { pose.an = armIK(sh, handN, 1); pose.ab = armIK(sh, handB || [handN[0] + 3, handN[1] - 2], 1); }
  Object.assign(pose, extra || {}); man.set(pose); return pose;
}
const glow = (g, p, r, col) => S("circle", { cx: p[0], cy: p[1], r: r || 18, fill: "none", stroke: col || C.GREEN, "stroke-width": 5 }, g);
const kneeArc = (g) => { const a = S("path", { fill: "none", stroke: C.RED, "stroke-width": 6, "stroke-linecap": "round" }, g); return {
  set(man, ok) { const p = man.pts; const k = p.kneeN, h = p.hip, an = p.ankN; const a1 = Math.atan2(h[1] - k[1], h[0] - k[0]), a2 = Math.atan2(an[1] - k[1], an[0] - k[0]);
    const r = 20; let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    a.setAttribute("d", `M${k[0] + Math.cos(a1) * r} ${k[1] + Math.sin(a1) * r} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${k[0] + Math.cos(a2) * r} ${k[1] + Math.sin(a2) * r}`); a.setAttribute("stroke", ok ? C.GREEN : C.RED);
    return Math.abs(d) * R2D; } }; };
/* knee interior angle of the near leg */
const kneeDeg = man => { const p = man.pts; const v1 = [p.hip[0] - p.kneeN[0], p.hip[1] - p.kneeN[1]], v2 = [p.ankN[0] - p.kneeN[0], p.ankN[1] - p.kneeN[1]]; return Math.acos(clamp((v1[0] * v2[0] + v1[1] * v2[1]) / Math.hypot(...v1) / Math.hypot(...v2), -1, 1)) * R2D; };

/* ---- shared: pick a light weight with the pin (big zoomed stack) ---- */
function pinGame(o) {
  o = o || {};
  return M.drag({ word: "Light", chip: g => IC.light(g),
    scene(ctx, g) { prop.wallBg(g, 400, 380); const st = prop.stack(g, 170, 70, 12, { w: 130, ph: 22, light: 3, mid: 7 });
      IC.feather(S("g", { transform: "translate(90 100) scale(1.2)" }, g)); IC.anvil(S("g", { transform: "translate(90 300) scale(1.2)" }, g));
      ctx.st = st; return { st }; },
    items: ctx => [{ draw: g => prop.pin(g, -14, 0), from: [320, 330], to: ctx.sc.st.holes[1], r: 20 }],
    onSnap(ctx) { sfx("weight_clank", 1.3); ctx.sc.st.plates.slice(0, 2).forEach(p => p.classList.add("mg2-lit")); } });
}
/* ---- shared: grip width (front view) ---- */
function gripGame(o) {
  return M.drag({ word: o.word || "Grip", chip: g => { S("rect", { x: -28, y: -4, width: 56, height: 8, rx: 4, fill: C.METAL, stroke: OL, "stroke-width": 2.5 }, g); IC.hand(S("g", { transform: "translate(-16 10) scale(.4)" }, g)); IC.hand(S("g", { transform: "translate(16 10) scale(.4)" }, g)); },
    scene(ctx, g) { prop.wallBg(g, 400, 380);
      // front-view person (back of the head), shoulders and arms down
      const fg = S("g", {}, g);
      S("rect", { x: 150, y: 220, width: 100, height: 150, rx: 30, fill: C.SHIRT, stroke: OL, "stroke-width": 4 }, fg);
      S("circle", { cx: 200, cy: 190, r: 32, fill: C.SKIN, stroke: OL, "stroke-width": 4 }, fg); S("path", { d: "M168 186 C168 150 232 150 232 186 C222 176 178 176 168 186 Z", fill: "#3a2a20", stroke: OL, "stroke-width": 3 }, fg);
      // bar
      S("rect", { x: 30, y: 74, width: 340, height: 16, rx: 8, fill: C.METAL, stroke: OL, "stroke-width": 4 }, g);
      if (o.cable) S("line", { x1: 200, y1: 0, x2: 200, y2: 74, stroke: "#9aa3b5", "stroke-width": 4 }, g);
      const w = o.wide || 62; [-1, 1].forEach(s => prop.dashLine(g, 200 + s * 50, 230, 200 + s * (50 + w - 50), 98, C.TEAL));
      return { w }; },
    items: ctx => [-1, 1].map(s => ({ draw: g => drawHand(S("g", { transform: `scale(${s < 0 ? -1.2 : 1.2} 1.2) translate(0 8)` }, g), "open", 4), from: [200 + s * 140, 300], to: [200 + s * (o.wide || 62), 82], r: 22 })) });
}

/* ======================= LEG PRESS ======================= */
function lpRig(g, o) { o = o || {}; const R = { seatX: o.seatX ?? 160, plateX: o.plateX ?? 300 };
  prop.floor(g, 350, 400); shadow(g, 200, 350, 170);
  prop.beam(g, 40, 336, 360, 336, 12, "#566078"); prop.beam(g, 344, 336, 344, 150, 12, "#566078");
  const st = prop.stack(S("g", { opacity: .9 }, g), 372, 150, 8, { w: 34, ph: 14 }); R.st = st;
  R.seatG = S("g", {}, g);
  S("rect", { x: -40, y: -8, width: 70, height: 20, rx: 9, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, R.seatG);
  S("rect", { x: -62, y: -100, width: 22, height: 108, rx: 10, fill: C.PAD, stroke: OL, "stroke-width": 3.5, transform: "rotate(-28 -50 0)" }, R.seatG);
  S("rect", { x: -10, y: 12, width: 14, height: 54, fill: "#566078", stroke: OL, "stroke-width": 3 }, R.seatG);
  R.handle = S("rect", { x: 6, y: 8, width: 26, height: 9, rx: 4, fill: "#2b2f3a", stroke: OL, "stroke-width": 2 }, R.seatG);
  R.man = P(g, {});
  R.plateG = S("g", {}, g); S("rect", { x: 0, y: -70, width: 18, height: 130, rx: 6, fill: "#566078", stroke: OL, "stroke-width": 4 }, R.plateG); S("rect", { x: 14, y: -10, width: 40, height: 12, fill: "#566078", stroke: OL, "stroke-width": 3 }, R.plateG);
  R.set = (seatX, plateX, extra) => { R.seatX = seatX; R.plateX = plateX; R.seatG.setAttribute("transform", `translate(${seatX} 270)`); R.plateG.setAttribute("transform", `translate(${plateX} 240)`);
    const hip = [seatX - 6, 258]; const ank = [plateX - 14, 236]; const tor = -36;
    return solve(R.man, hip, tor, ank, [ank[0] - 2, ank[1] + 4], [seatX + 16, 272], [seatX + 20, 270], Object.assign({ lnt: -60, lbt: -60 }, extra || {})); };
  R.rep = k => R.set(R.seatX, (R.base || R.plateX) + k * 52);
  R.set(R.seatX, R.plateX); return R; }
const LP = {};
LP.lp1 = (() => { const z = M.zone({ word: "90°", chip: g => { S("path", { d: "M-16 16 L-16 -16 L16 -16", stroke: OL, "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, g); S("path", { d: "M-16 2 A14 14 0 0 0 -2 -16", stroke: C.GREEN, "stroke-width": 5, fill: "none" }, g); },
  control: "drag", axis: "x", min: 120, max: 230, start: 126, lo: 0, hi: 0, words: ["Too far…", "Just right!", "Too close…"],
  scene(ctx, g) { const R = lpRig(g, { seatX: 126 }); ctx.arc = kneeArc(g); return { R }; },
  render(ctx, v) { ctx.sc.R.set(v, 300); ctx.arc.set(ctx.sc.R.man, v >= z.cfg.lo && v <= z.cfg.hi); },
  knob: (ctx, v) => [v, 318] });
  // find seat range where the knee is 82–100°
  const tmp = document.createElementNS("http://www.w3.org/2000/svg", "g"); const R = lpRig(tmp); let lo = 999, hi = -1;
  for (let x = 120; x <= 230; x += 1) { R.set(x, 300); const d = kneeDeg(R.man); if (d >= 80 && d <= 102) { lo = Math.min(lo, x); hi = Math.max(hi, x); } }
  z.cfg.lo = lo < 999 ? lo : 180; z.cfg.hi = hi > 0 ? hi : 196; return z; })();
LP.lp2 = pinGame();
LP.lp3 = M.drag({ word: "Hip width", chip: g => { S("rect", { x: -26, y: -24, width: 52, height: 48, rx: 6, fill: "#566078", stroke: OL, "stroke-width": 3 }, g); IC.foot(S("g", { transform: "translate(-12 0) scale(.42)" }, g)); IC.foot(S("g", { transform: "translate(12 0) scale(.42)" }, g)); },
  scene(ctx, g) { prop.wallBg(g, 400, 380); S("rect", { x: 70, y: 40, width: 260, height: 300, rx: 18, fill: "#566078", stroke: OL, "stroke-width": 5 }, g);
    for (let i = 0; i < 9; i++) S("line", { x1: 90, y1: 70 + i * 30, x2: 310, y2: 70 + i * 30, stroke: "#4a5468", "stroke-width": 3 }, g);
    // hips shown as a band above with dashed drops
    S("rect", { x: 146, y: 8, width: 108, height: 22, rx: 11, fill: C.SHORTS, stroke: OL, "stroke-width": 3 }, g);
    prop.dashLine(g, 160, 30, 160, 200, C.TEAL); prop.dashLine(g, 240, 30, 240, 200, C.TEAL); return {}; },
  items: [-1, 1].map(s => ({ draw: g => { const q = S("g", { transform: `rotate(${s * 6}) scale(${s < 0 ? -1 : 1} 1)` }, g); S("path", { d: "M-16 -44 C-20 -10 -18 30 -10 44 C0 54 16 50 18 36 C22 10 22 -30 12 -44 C6 -52 -12 -52 -16 -44 Z", fill: "#e9edf3", stroke: OL, "stroke-width": 4 }, q); S("path", { d: "M-14 -20 L16 -20", stroke: OL, "stroke-width": 3 }, q); }, from: [200 + s * 150, 330 - (s > 0 ? 0 : 10)], to: [200 + s * 40, 200], r: 26 })) });
LP.lp4 = M.spots({ word: "Ready", chip: g => IC.hand(g),
  scene(ctx, g) { const R = lpRig(g, { seatX: 186 }); R.set(186, 300); return { R }; },
  spots(ctx) { const p = ctx.sc.R.man.pts; return [p.handN, p.back]; } });
LP.lp5 = M.track({ word: "Heels", chip: g => { IC.foot(g); S("circle", { cx: -12, cy: 14, r: 8, fill: "none", stroke: C.GREEN, "stroke-width": 4 }, g); },
  scene(ctx, g) { const R = lpRig(g, { seatX: 186 }); R.base = 300; ctx.heel = glow(g, [0, 0], 13); return { R }; },
  path: [[322, 300], [366, 300]], render(ctx, k) { ctx.sc.R.rep(k * .85); const a = ctx.sc.R.man.pts.ankN; ctx.heel.setAttribute("cx", a[0]); ctx.heel.setAttribute("cy", a[1] + 6); } });
LP.lp6 = M.hold({ word: "No lock", chip: g => { S("circle", { r: 22, fill: "#fff", stroke: C.RED, "stroke-width": 4 }, g); S("path", { d: "M-14 0 L14 0", stroke: OL, "stroke-width": 7, "stroke-linecap": "round" }, g); S("path", { d: "M-16 -16 L16 16", stroke: C.RED, "stroke-width": 5 }, g); },
  mode: "release", lo: .62, hi: .86, rate: .45, redWord: "Locked!",
  scene(ctx, g) { const R = lpRig(g, { seatX: 186 }); R.base = 300; ctx.arc = kneeArc(g); return { R }; },
  render(ctx, k) { ctx.sc.R.rep(k); ctx.arc.set(ctx.sc.R.man, k < .87); } });
LP.lp7 = M.track({ word: "Slow", chip: g => IC.slow(g), maxSpeed: .55,
  scene(ctx, g) { const R = lpRig(g, { seatX: 186 }); R.base = 300; R.rep(.85); return { R }; },
  path: [[366, 300], [322, 300]], render(ctx, k) { ctx.sc.R.rep(.85 * (1 - k)); }, onFast(ctx) { sfx("weight_clank", .8); ctx.shake(); } });
register("legpress", LP, makeSet("legpress", "R", { en: "Push, then come back slowly. 8 good reps.", zh: "推出去，再慢慢回來。做 8 下標準動作。",
  scene(ctx, g) { const R = lpRig(g, { seatX: 186 }); R.base = 300; return { R }; }, rep(ctx, a) { ctx.sc.R.rep(a * .8); } }));

/* ======================= LAT PULLDOWN ======================= */
function ldRig(g, o) { o = o || {}; const R = { padY: o.padY ?? 236 };
  prop.floor(g, 352, 400); shadow(g, 200, 352, 150);
  prop.beam(g, 320, 350, 320, 30, 16, "#566078"); prop.beam(g, 320, 34, 200, 34, 12, "#566078"); S("circle", { cx: 214, cy: 40, r: 10, fill: C.METAL, stroke: OL, "stroke-width": 3 }, g);
  // stack: only the top plates (on the selector rod) rise; the cable runs bar -> front pulley -> rear pulley -> rod
  const stG = S("g", {}, g), st = prop.stack(stG, 350, 220, 8, { w: 30, ph: 14 });
  R.top = S("g", {}, stG); S("rect", { x: 347, y: 186, width: 6, height: 36, rx: 2, fill: C.METAL, stroke: OL, "stroke-width": 2 }, R.top);
  st.plates.slice(0, 3).forEach(p => R.top.appendChild(p));
  S("circle", { cx: 350, cy: 40, r: 9, fill: C.METAL, stroke: OL, "stroke-width": 3 }, g); prop.beam(g, 320, 34, 352, 34, 10, "#566078");
  S("rect", { x: 140, y: 290, width: 90, height: 16, rx: 8, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, g); prop.beam(g, 186, 306, 186, 350, 12, "#566078"); prop.beam(g, 186, 340, 320, 340, 10, "#566078");
  R.cable = S("polyline", { points: "", fill: "none", stroke: "#9aa3b5", "stroke-width": 3, "stroke-linejoin": "round" }, g);
  R.bar = S("g", {}, g);
  R.man = P(g, {});
  // closed fists: fingers wrap over the bar in front of it
  R.fists = [0, 1].map(() => S("rect", { width: 15, height: 11, rx: 5, fill: C.SKIN, stroke: OL, "stroke-width": 2.5 }, g));
  R.padArm = prop.beam(g, 300, 0, 240, 0, 8, "#566078"); R.pad = S("rect", { width: 40, height: 22, rx: 11, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, g);
  S("path", { d: "M-34 -8 L34 -8", stroke: OL, "stroke-width": 11, "stroke-linecap": "round" }, R.bar); S("path", { d: "M-34 -8 L34 -8", stroke: C.METAL, "stroke-width": 6, "stroke-linecap": "round" }, R.bar);
  R.fistsAt = y => [R.man.pts.handN, R.man.pts.handB].forEach((h, i) => { R.fists[i].setAttribute("x", h[0] - 7.5); R.fists[i].setAttribute("y", y - 5.5); });
  R.padX = 196;
  R.setPad = y => { R.padY = y; R.padArm.setAttribute("y1", y + 11); R.padArm.setAttribute("y2", y + 11); R.padArm.setAttribute("x2", R.padX + 38); R.pad.setAttribute("x", R.padX); R.pad.setAttribute("y", y); };
  // pad resting on top of the thighs (shorts are 22 px thick), ~2/3 of the way to the knee
  R.thighTop = () => { const h = R.man.pts.hip, k = R.man.pts.kneeN; return [lerp(h[0], k[0], .68), lerp(h[1], k[1], .68) - 11]; };
  /* pull k 0 (arms up) .. 1 (bar at upper chest) */
  R.pull = (k, extra) => { extra = extra || {}; const hip = [172, 280]; const tor = extra.tor ?? -12; const sh = shoulderOf(hip, tor);
    const top = [sh[0] + 26, sh[1] - Math.sqrt(66 * 66 - 26 * 26)], low = [sh[0] + 26, sh[1] + 18]; const bar = [lerp(top[0], low[0], k), lerp(top[1], low[1], k)];
    const sit = extra.sit ?? 1;
    const pose = { x: hip[0], y: lerp(hip[1] - 70, hip[1], sit), f: 1, tor, neck: extra.neck ?? 10 };
    pose.ln = legIK([pose.x, pose.y], [232, 338], 1); pose.lb = legIK([pose.x, pose.y], [228, 340], 1);
    const s2 = shoulderOf([pose.x, pose.y], tor);
    pose.an = armIK(s2, [bar[0] + 8, bar[1] - 1], 1, 1, 1); pose.ab = armIK(s2, [bar[0] - 10, bar[1] - 2], 1, 1, 1);
    Object.assign(pose, extra.pose || {}); R.man.set(pose);
    R.bar.setAttribute("transform", `translate(${bar[0]} ${bar[1] + 6})`);
    const rise = Math.max(0, (bar[1] - top[1]) * .45); R.top.setAttribute("transform", `translate(0 ${-rise})`);
    R.cable.setAttribute("points", `${bar[0]},${bar[1] - 2} 214,49 214,31 350,31 350,${186 - rise}`);
    R.fistsAt(bar[1] - 2);
    if (sit >= 1 && R.autoPad !== false) { const t = R.thighTop(); R.padX = t[0] - 20; R.setPad(t[1] - 22); }
    return bar; };
  R.setPad(R.padY); R.pull(0); return R; }
const LD = {};
LD.ld1 = M.zone({ word: "Pad", chip: g => { S("rect", { x: -20, y: -10, width: 40, height: 20, rx: 10, fill: C.PAD, stroke: OL, "stroke-width": 3 }, g); prop.arrow(g, 0, 22, "down", C.GOLD); },
  control: "drag", axis: "y", min: -258, max: -150, start: -160, lo: -258, hi: -251, words: ["Too low…", "Touching!", "Lower…"],
  scene(ctx, g) { const R = ldRig(g, { padY: 160 }); R.autoPad = false; const t = R.thighTop(); R.padX = t[0] - 20; ctx.padTop = t[1] - 22; R.setPad(160);
    ctx.touch = S("ellipse", { cx: R.padX + 20, cy: 0, rx: 26, ry: 8, fill: "rgba(62,201,138,.0)" }, g); return { R }; },
  render(ctx, v) { const y = -v; ctx.sc.R.setPad(y); ctx.touch.setAttribute("cy", y + 22); ctx.touch.setAttribute("fill", y >= 251 ? "rgba(62,201,138,.6)" : "rgba(62,201,138,0)"); },
  knob: (ctx, v) => [ctx.sc.R.padX + 20, -v - 30] });
LD.ld2 = pinGame();
LD.ld3 = gripGame({ word: "Grip", wide: 70, cable: true });
const ldCard = (which) => (g, w, h) => { const s = Math.min(w, h) / 300; const gg = S("g", { transform: `scale(${s}) translate(-220 -200)` }, g); const R = ldRig(gg, { padY: 244 });
  if (which === 0) { R.man.set({ x: 150, y: 250, f: 1, ...K.POSE.stand, an: [170, 0], ab: [165, 0] }); R.bar.setAttribute("transform", "translate(170 100)"); R.fistsAt(R.man.pts.handN[1]); }
  else if (which === 1) R.pull(0, { sit: .5 }); else R.pull(0); 
  const p = which === 0 ? R.man.pts.handN : which === 1 ? R.man.pts.hip : R.man.pts.kneeN; glow(gg, p, 22, C.GOLD); };
LD.ld4 = M.order({ word: "Sit", chip: g => prop.label(g, 0, 10, "1·2·3", 22),
  scene(ctx, g) { const R = ldRig(g, { padY: 244 }); R.man.set({ x: 140, y: 252, f: 1, ...K.POSE.stand }); return { R }; },
  cards: [{ draw: ldCard(0), word: "Hold" }, { draw: ldCard(1), word: "Sit" }, { draw: ldCard(2), word: "Legs in" }],
  async onCard(ctx, n) { const R = ctx.sc.R; if (n === 1) { R.man.set({ x: 160, y: 252, f: 1, ...K.POSE.stand, an: [170, 0], ab: [165, 0] }); R.bar.setAttribute("transform", "translate(188 100)"); } else if (n === 2) { for (let i = 0; i <= 10; i++) { R.pull(0, { sit: i / 10 * .6 }); await wait(30); } } else R.pull(0); } });
LD.ld5 = M.posepick({ word: "Chest up", chip: g => personIcon(g, { x: 0, y: 14, tor: -12, ln: [-80, 90], lb: [-80, 90], an: [170, 0], ab: [165, 0] }, .26),
  scene(ctx, g) { const R = ldRig(g, { padY: 244 }); R.pull(0); R.man.g.setAttribute("opacity", .22); return { R }; },
  base: { x: 172, y: 280, f: 1, ln: legIK([172, 280], [232, 338], 1), lb: legIK([172, 280], [228, 340], 1) },
  poses: [{ pose: { tor: -12, neck: 10, an: [172, 6], ab: [168, 6] }, ok: true }, { pose: { tor: 22, neck: 30, an: [150, 10], ab: [146, 10] }, ok: false }, { pose: { tor: -40, neck: 30, an: [160, 6], ab: [156, 6] }, ok: false }] });
LD.ld6 = M.track({ word: "Pull", chip: g => { IC.down(g); },
  scene(ctx, g) { const R = ldRig(g, { padY: 244 }); const p0 = R.pull(1); const e = R.man.pts.elbN; prop.dashLine(g, e[0] + 10, e[1] - 70, e[0] - 4, e[1] + 6, C.GOLD); R.pull(0); return { R }; },
  path: ctx => { const a = ctx.sc.R.pull(0), b = ctx.sc.R.pull(1); ctx.sc.R.pull(0); return [[a[0] + 34, a[1]], [b[0] + 34, b[1]]]; },
  render(ctx, k) { ctx.sc.R.pull(k); } });
LD.ld7 = M.track({ word: "Slow", chip: g => IC.slow(g), maxSpeed: .5,
  scene(ctx, g) { const R = ldRig(g, { padY: 244 }); R.pull(1); return { R }; },
  path: ctx => { const a = ctx.sc.R.pull(1), b = ctx.sc.R.pull(0); ctx.sc.R.pull(1); return [[a[0] + 34, a[1]], [b[0] + 34, b[1]]]; },
  render(ctx, k) { ctx.sc.R.pull(1 - k); }, onFast(ctx) { sfx("weight_clank", .8); ctx.shake(); } });
register("latpulldown", LD, makeSet("latpulldown", "R", { en: "Pull down, then up slowly. 8 good reps.", zh: "往下拉，再慢慢放回去。做 8 下。",
  scene(ctx, g) { const R = ldRig(g, { padY: 244 }); return { R }; }, rep(ctx, a) { ctx.sc.R.pull(a); } }));

/* ======================= CHEST PRESS & SHOULDER PRESS (seated press rig) ======================= */
function pressRig(g, o) { o = o || {}; const R = { seatY: o.seatY ?? 290, kind: o.kind || "chest" };
  prop.floor(g, 352, 400); shadow(g, 180, 352, 150);
  prop.beam(g, 70, 350, 70, 110, 14, "#566078"); prop.stack(S("g", {}, g), 40, 150, 9, { w: 30, ph: 14 });
  R.post = prop.beam(g, 130, 350, 130, 290, 14, "#566078");
  R.seatG = S("g", {}, g); S("rect", { x: -10, y: -10, width: 90, height: 18, rx: 9, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, R.seatG); S("rect", { x: -16, y: -130, width: 22, height: 122, rx: 10, fill: C.PAD, stroke: OL, "stroke-width": 3.5, transform: "rotate(-8 -5 0)" }, R.seatG);
  R.man = P(g, {});
  R.armG = S("g", {}, g); R.arm = S("path", { fill: "none", stroke: "#566078", "stroke-width": 12, "stroke-linecap": "round", "stroke-linejoin": "round" }, R.armG); R.grip = S("rect", { width: 12, height: 30, rx: 6, fill: "#2b2f3a", stroke: OL, "stroke-width": 2.5 }, R.armG);
  R.setSeat = y => { R.seatY = y; R.seatG.setAttribute("transform", `translate(120 ${y})`); };
  /* handle path depends on kind; k 0 (at body) .. 1 (pushed) */
  R.handleAt = k => R.kind === "chest" ? [lerp(o.hx0 ?? 214, 290, k), o.hy ?? 214] : [lerp(186, 196, k), lerp(o.hy0 ?? 190, 108, k)];
  R.press = (k, extra) => { extra = extra || {}; const hip = [138, R.seatY - 12]; const tor = -6;
    const h = extra.hand || R.handleAt(k); const pose = { x: hip[0], y: hip[1], f: 1, tor, neck: 4 };
    pose.ln = legIK(hip, [hip[0] + 84, 338], 1); pose.lb = legIK(hip, [hip[0] + 80, 340], 1); pose.lnt = 0; pose.lbt = 0;
    const sh = shoulderOf(hip, tor); pose.an = armIK(sh, extra.free ? [sh[0] + 14, sh[1] + 50] : h, 1); pose.ab = armIK(sh, extra.free ? [sh[0] + 10, sh[1] + 52] : [h[0] - 4, h[1] - 2], 1);
    Object.assign(pose, extra.pose || {}); R.man.set(pose);
    const hh = R.handleAt(k); const piv = R.kind === "chest" ? [80, 150] : [96, 96];
    R.arm.setAttribute("d", `M${piv[0]} ${piv[1]} L${hh[0] - 6} ${R.kind === "chest" ? piv[1] : hh[1] - 18} L${hh[0]} ${hh[1] - 6}`);
    R.grip.setAttribute("x", hh[0] - 6); R.grip.setAttribute("y", hh[1] - 15);
    return pose; };
  R.setSeat(R.seatY); R.press(0); return R; }
const CP = {};
CP.cp1 = M.zone({ word: "Chest", chip: g => { S("rect", { x: -20, y: -24, width: 40, height: 48, rx: 14, fill: C.SHIRT, stroke: OL, "stroke-width": 3 }, g); prop.dashLine(g, -30, -2, 30, -2, C.TEAL); },
  control: "drag", axis: "y", min: -320, max: -250, start: -316, lo: -0, hi: 0, words: ["Too low…", "Just right!", "Too high…"],
  scene(ctx, g) { const R = pressRig(g, { seatY: 316, kind: "chest" }); prop.dashLine(g, 100, 214, 330, 214, C.TEAL); ctx.mark = S("circle", { r: 10, fill: "rgba(62,224,194,.5)", stroke: C.TEAL, "stroke-width": 3 }, g); return { R }; },
  render(ctx, v) { const R = ctx.sc.R; R.setSeat(-v); R.press(0, { free: true }); const c = R.man.pts.chest; ctx.mark.setAttribute("cx", c[0] + 14); ctx.mark.setAttribute("cy", c[1]); },
  knob: (ctx, v) => [150, -v + 40] });
// green when the chest point sits on the handle line (y 214): chest ≈ hip-40 -> seatY ≈ 214+40+12
(() => { const tmp = document.createElementNS("http://www.w3.org/2000/svg", "g"); const R = pressRig(tmp); let lo = 999, hi = -999; for (let y = 250; y <= 320; y++) { R.setSeat(y); R.press(0, { free: true }); if (Math.abs(R.man.pts.chest[1] - 214) < 7) { lo = Math.min(lo, -y); hi = Math.max(hi, -y); } } CP.cp1.cfg.lo = lo; CP.cp1.cfg.hi = hi; })();
CP.cp2 = pinGame();
CP.cp3 = M.spots({ word: "Sit back", chip: g => IC.seat(g),
  scene(ctx, g) { const R = pressRig(g, { seatY: 268 }); R.press(0); return { R }; }, spots(ctx) { const p = ctx.sc.R.man.pts; return [p.back, p.toeN]; } });
const wristCard = ok => (g, w, h) => { const s = Math.min(w, h) / 220; const gg = S("g", { transform: `scale(${s})` }, g);
  S("path", { d: "M-90 40 L-6 10", stroke: OL, "stroke-width": 34, "stroke-linecap": "round" }, gg); S("path", { d: "M-90 40 L-6 10", stroke: C.SKIN, "stroke-width": 26, "stroke-linecap": "round" }, gg);
  const hg = S("g", { transform: ok ? "translate(0 8) rotate(-20)" : "translate(-2 8) rotate(-75)" }, gg); S("rect", { x: -4, y: -20, width: 46, height: 40, rx: 16, fill: C.SKIN, stroke: OL, "stroke-width": 4 }, hg);
  S("rect", { x: 30, y: -40, width: 14, height: 80, rx: 7, fill: "#2b2f3a", stroke: OL, "stroke-width": 3, transform: ok ? "rotate(20 37 0)" : "rotate(75 37 0)" }, hg);
  (ok ? IC.check : IC.cross)(S("g", { transform: "translate(60 -70) scale(.7)" }, gg)); };
CP.cp4 = M.pick({ word: "Wrists", big: true, chip: g => { S("path", { d: "M-24 10 L4 0 L24 -6", stroke: C.SKIN, "stroke-width": 12, "stroke-linecap": "round", fill: "none" }, g); },
  options: [{ draw: wristCard(true), ok: true }, { draw: wristCard(false), ok: false }] });
CP.cp5 = M.track({ word: "Push", chip: g => IC.breathOut(g),
  scene(ctx, g) { const R = pressRig(g, { seatY: 268 }); ctx.br = S("g", { transform: "translate(180 120) scale(1.1)", opacity: 0 }, g); IC.breathOut(ctx.br); return { R }; },
  path: [[214, 238], [290, 238]], render(ctx, k) { ctx.sc.R.press(k); ctx.br.setAttribute("opacity", k > .05 ? 1 : 0); } });
CP.cp6 = M.track({ word: "Slow", chip: g => IC.breathIn(g), maxSpeed: .5,
  scene(ctx, g) { const R = pressRig(g, { seatY: 268 }); R.press(1); IC.breathIn(S("g", { transform: "translate(180 120) scale(1.1)" }, g)); return { R }; },
  path: [[290, 238], [214, 238]], render(ctx, k) { ctx.sc.R.press(1 - k); }, onFast(ctx) { sfx("weight_clank", .8); ctx.shake(); } });
register("chestpress", CP, makeSet("chestpress", "R", { en: "Push out, come back slowly. 8 good reps.", zh: "推出去，再慢慢回來。做 8 下。",
  scene(ctx, g) { const R = pressRig(g, { seatY: 268 }); return { R }; }, rep(ctx, a) { ctx.sc.R.press(a); } }));

const SP = {};
const spRig = (g, y) => pressRig(g, { seatY: y, kind: "shoulder", hy0: 190 });
SP.sp1 = M.zone({ word: "Shoulders", chip: g => { personIcon(g, { x: 0, y: 14, ...K.POSE.sit, an: [150, 120], ab: [150, 120] }, .3); },
  control: "drag", axis: "y", min: -330, max: -240, start: -326, lo: 0, hi: 0,
  scene(ctx, g) { const R = spRig(g, 326); prop.dashLine(g, 100, 190, 300, 190, C.TEAL); ctx.mark = S("circle", { r: 10, fill: "rgba(62,224,194,.5)", stroke: C.TEAL, "stroke-width": 3 }, g); return { R }; },
  render(ctx, v) { const R = ctx.sc.R; R.setSeat(-v); R.press(0, { free: true }); const c = R.man.pts.sh; ctx.mark.setAttribute("cx", c[0]); ctx.mark.setAttribute("cy", c[1]); },
  knob: (ctx, v) => [150, -v + 40] });
(() => { const tmp = document.createElementNS("http://www.w3.org/2000/svg", "g"); const R = spRig(tmp, 300); let lo = 999, hi = -999; for (let y = 240; y <= 330; y++) { R.setSeat(y); R.press(0, { free: true }); if (Math.abs(R.man.pts.sh[1] - 190) < 7) { lo = Math.min(lo, -y); hi = Math.max(hi, -y); } } SP.sp1.cfg.lo = lo; SP.sp1.cfg.hi = hi; })();
SP.sp2 = pinGame();
SP.sp3 = M.drag({ word: "Hold", chip: g => IC.hand(g),
  scene(ctx, g) { const R = spRig(g, 262); R.press(0, { free: true }); ctx.R = R; return { R }; },
  items: ctx => { const h = ctx.sc.R.handleAt(0); return [{ draw: g => drawHand(S("g", { transform: "scale(1.1) translate(0 8)" }, g), "open", 4), from: [320, 320], to: [h[0], h[1] - 6], r: 20 }]; },
  onSnap(ctx) { ctx.sc.R.press(0); } });
SP.sp4 = M.spots({ word: "Back", chip: g => personIcon(g, { x: 0, y: 14, ...K.POSE.sit }, .3),
  scene(ctx, g) { const R = spRig(g, 262); R.press(0); return { R }; }, spots(ctx) { const p = ctx.sc.R.man.pts; return [p.back, [p.sh[0] - 6, p.sh[1] + 4]]; } });
SP.sp5 = M.hold({ word: "No lock", chip: g => IC.up(g), mode: "release", lo: .62, hi: .86, rate: .45, redWord: "Locked!",
  scene(ctx, g) { const R = spRig(g, 262); ctx.e = glow(g, [0, 0], 14); return { R }; },
  render(ctx, k) { ctx.sc.R.press(k); const e = ctx.sc.R.man.pts.elbN; ctx.e.setAttribute("cx", e[0]); ctx.e.setAttribute("cy", e[1]); ctx.e.setAttribute("stroke", k > .88 ? C.RED : C.GREEN); } });
SP.sp6 = M.track({ word: "Slow", chip: g => IC.slow(g), maxSpeed: .5,
  scene(ctx, g) { const R = spRig(g, 262); R.press(1); return { R }; },
  path: ctx => { const a = ctx.sc.R.handleAt(1), b = ctx.sc.R.handleAt(0); return [[a[0] + 30, a[1]], [b[0] + 30, b[1]]]; }, render(ctx, k) { ctx.sc.R.press(1 - k); }, onFast(ctx) { sfx("weight_clank", .8); ctx.shake(); } });
register("shoulderpress", SP, makeSet("shoulderpress", "R", { en: "Push up, lower slowly. 8 good reps.", zh: "往上推，再慢慢放下。做 8 下。",
  scene(ctx, g) { const R = spRig(g, 262); return { R }; }, rep(ctx, a) { ctx.sc.R.press(a * .85); } }));

/* ======================= SEATED CABLE ROW ======================= */
function crRig(g) { const R = {}; prop.floor(g, 352, 400); shadow(g, 200, 352, 170);
  S("rect", { x: 40, y: 300, width: 200, height: 18, rx: 9, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, g); prop.beam(g, 60, 318, 60, 350, 10, "#566078"); prop.beam(g, 220, 318, 220, 350, 10, "#566078");
  prop.beam(g, 360, 350, 360, 120, 14, "#566078"); prop.stack(S("g", {}, g), 382, 160, 8, { w: 26, ph: 14 });
  R.plate = S("path", { d: "M288 350 L300 268 L318 272 L308 350 Z", fill: "#566078", stroke: OL, "stroke-width": 3.5 }, g);
  S("circle", { cx: 350, cy: 300, r: 9, fill: C.METAL, stroke: OL, "stroke-width": 3 }, g);
  R.cable = S("line", { x1: 350, y1: 300, x2: 300, y2: 300, stroke: "#9aa3b5", "stroke-width": 3 }, g);
  R.man = P(g, {}); R.handle = S("rect", { width: 10, height: 24, rx: 5, fill: "#2b2f3a", stroke: OL, "stroke-width": 2.5 }, g);
  R.row = (k, extra) => { extra = extra || {}; const hip = [150, 290]; const tor = extra.tor ?? 0; const ank = extra.ank || [290, 296];
    const pose = { x: hip[0], y: hip[1], f: 1, tor, neck: -tor * .4 };
    pose.ln = legIK(hip, ank, 1); pose.lb = legIK(hip, [ank[0] - 3, ank[1] + 3], 1); pose.lnt = -70; pose.lbt = -70;
    const sh = shoulderOf(hip, tor); const reach = [sh[0] + 64, sh[1] + 34], belly = [hip[0] + 32, hip[1] - 24];
    const h = [lerp(reach[0], belly[0], k), lerp(reach[1], belly[1], k)];
    pose.an = armIK(sh, h, 1); pose.ab = armIK(sh, [h[0] - 3, h[1] - 2], 1); Object.assign(pose, extra.pose || {}); R.man.set(pose);
    R.cable.setAttribute("x2", h[0] + 4); R.cable.setAttribute("y2", h[1]); R.handle.setAttribute("x", h[0] - 2); R.handle.setAttribute("y", h[1] - 12); return h; };
  R.row(0); return R; }
const CR = {};
CR.cr1 = M.drag({ word: "Feet", chip: g => IC.foot(g),
  scene(ctx, g) { const R = crRig(g); R.row(0, { ank: [222, 344] }); R.man.set(Object.assign({}, R.man.pose, { ln: legIK([150, 290], [214, 344], 1), lb: legIK([150, 290], [208, 344], 1), lnt: 0, lbt: 0 })); ctx.R = R; return { R }; },
  items: [{ draw: g => IC.foot(S("g", { transform: "rotate(-80) scale(1.1)" }, g)), from: [90, 220], to: [300, 292], r: 24 }],
  onSnap(ctx) { ctx.sc.R.row(0); const k = ctx.sc.R.man.pts.kneeN; glow(ctx.L.world, k, 14); } });
CR.cr2 = M.spots({ word: "Tall", chip: g => personIcon(g, { x: 0, y: 14, ...K.POSE.sit }, .3),
  scene(ctx, g) { const R = crRig(g); return { R }; }, spots(ctx) { const p = ctx.sc.R.man.pts; return [p.back, p.front]; } });
CR.cr3 = M.balance({ word: "Still", chip: g => { personIcon(g, { x: 0, y: 14, ...K.POSE.sit }, .3); prop.dashLine(g, -16, -30, -16, 20, C.TEAL); },
  need: 3, band: .3, axis: "x",
  scene(ctx, g) { const R = crRig(g); S("path", { d: "M128 290 L118 200 L176 200 L170 290 Z", fill: "rgba(62,201,138,.16)", stroke: C.GREEN, "stroke-width": 3, "stroke-dasharray": "7 6" }, g); return { R }; },
  render(ctx, x, t) { ctx.sc.R.row(.4 + Math.sin(t * 2) * .2, { tor: x * 34 }); } });
CR.cr4 = M.track({ word: "Pull", chip: g => IC.breathOut(g),
  scene(ctx, g) { const R = crRig(g); const s = shoulderOf([150, 290], 0); prop.dashLine(g, s[0] + 4, s[1] + 10, 120, 270, C.GOLD); return { R }; },
  path: ctx => { const a = ctx.sc.R.row(0), b = ctx.sc.R.row(1); ctx.sc.R.row(0); return [[a[0], a[1] + 30], [b[0], b[1] + 30]]; }, render(ctx, k) { ctx.sc.R.row(k); } });
CR.cr5 = M.hold({ word: "Squeeze", chip: g => IC.clock(g), mode: "fill", rate: .7, back: 1,
  scene(ctx, g) { const R = crRig(g); R.row(1); ctx.sq = S("g", { opacity: 0 }, g); const b = R.man.pts.back; S("path", { d: `M${b[0] - 22} ${b[1] - 10} L${b[0] - 8} ${b[1]} L${b[0] - 22} ${b[1] + 10}`, stroke: C.GOLD, "stroke-width": 5, fill: "none" }, ctx.sq); return { R }; },
  render(ctx, k, holding) { ctx.sq.setAttribute("opacity", holding ? 1 : 0); ctx.sc.R.row(1, { tor: holding ? -4 : 0 }); } });
CR.cr6 = M.track({ word: "Slow", chip: g => IC.breathIn(g), maxSpeed: .5,
  scene(ctx, g) { const R = crRig(g); R.row(1); return { R }; },
  path: ctx => { const a = ctx.sc.R.row(1), b = ctx.sc.R.row(0); ctx.sc.R.row(1); return [[a[0], a[1] + 30], [b[0], b[1] + 30]]; }, render(ctx, k) { ctx.sc.R.row(1 - k); }, onFast(ctx) { sfx("weight_clank", .8); ctx.shake(); } });
register("cablerow", CR, makeSet("cablerow", "R", { en: "Pull, squeeze, go back slowly. 8 reps.", zh: "拉、夾緊、慢慢回去。做 8 下。",
  scene(ctx, g) { const R = crRig(g); return { R }; }, rep(ctx, a) { ctx.sc.R.row(a); } }));

/* ======================= LYING LEG CURL ======================= */
function lcRig(g, o) { o = o || {}; const R = { padD: o.padD ?? 96, start: o.start ?? 0 };
  prop.floor(g, 352, 400); shadow(g, 200, 352, 170);
  prop.beam(g, 140, 350, 160, 272, 12, "#566078"); prop.beam(g, 320, 350, 300, 272, 12, "#566078"); prop.stack(S("g", {}, g), 370, 170, 8, { w: 26, ph: 14 });
  S("path", { d: "M120 262 L330 262 L330 280 L120 280 Z", fill: C.PAD, stroke: OL, "stroke-width": 3.5, "stroke-linejoin": "round" }, g);
  S("rect", { x: 300, y: 282, width: 22, height: 8, rx: 4, fill: "#2b2f3a" }, g);
  R.piv = [112, 272]; S("circle", { cx: R.piv[0], cy: R.piv[1], r: 9, fill: C.GOLD, stroke: OL, "stroke-width": 3 }, g);
  R.armL = S("line", { stroke: "#566078", "stroke-width": 9, "stroke-linecap": "round" }, g);
  R.man = P(g, {});
  R.roller = S("circle", { r: 12, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, g);
  /* curl k 0..1: knee bend 0 -> 110 */
  R.curl = (k, extra) => { extra = extra || {}; const hip = [176, 248]; const bend = lerp(8 + R.start * 30, 115, k);
    const pose = { x: hip[0], y: hip[1], f: 1, tor: 94, neck: -14, ln: [-88, bend], lb: [-86, bend - 4], lnt: 10, lbt: 10, an: [10, 120], ab: [16, 120] };
    Object.assign(pose, extra.pose || {}); R.man.set(pose);
    const kn = R.man.pts.kneeN, an = R.man.pts.ankN; const dir = [an[0] - kn[0], an[1] - kn[1]], dl = Math.hypot(...dir);
    const rp = [kn[0] + dir[0] / dl * R.padD * .5 - dir[1] / dl * 14, kn[1] + dir[1] / dl * R.padD * .5 + dir[0] / dl * 14]; // pad on the BACK of the lower leg (lying face down)
    R.roller.setAttribute("cx", rp[0]); R.roller.setAttribute("cy", rp[1]); R.armL.setAttribute("x1", R.piv[0]); R.armL.setAttribute("y1", R.piv[1]); R.armL.setAttribute("x2", rp[0]); R.armL.setAttribute("y2", rp[1]); return rp; };
  R.curl(0); return R; }
const LC = {};
LC.lc1 = pinGame();
LC.lc2 = M.zone({ word: "Pad", chip: g => { S("circle", { r: 14, fill: C.PAD, stroke: OL, "stroke-width": 3 }, g); prop.arrow(g, 22, 0, "right", C.GOLD); prop.arrow(g, -22, 0, "left", C.GOLD); }, control: "arrows", horiz: false, min: 50, max: 120, start: 56, lo: 82, hi: 94, step: 4,
  scene(ctx, g) { const R = lcRig(g); return { R }; }, render(ctx, v) { ctx.sc.R.padD = v; ctx.sc.R.curl(0); } });
LC.lc2.cfg.words = ["Too short…", "Just right!", "Too long…"];
LC.lc3 = M.drag({ word: "Heels", chip: g => IC.foot(g),
  scene(ctx, g) { const R = lcRig(g); R.roller.setAttribute("opacity", 0); R.armL.setAttribute("opacity", .3); R.curl(0); const a = R.man.pts.ankN; ctx.to = [a[0] + 10, a[1] + 6 + 14]; return { R }; },
  items: ctx => [{ draw: g => S("circle", { r: 14, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, g), from: [300, 120], to: (() => { const kn = ctx.sc.R.man.pts.kneeN, an = ctx.sc.R.man.pts.ankN; return [lerp(kn[0], an[0], .82), lerp(kn[1], an[1], .82) - 16]; })(), r: 18 }] }); // on the back of the legs, just above the heels
LC.lc4 = M.zone({ word: "Middle", chip: g => { S("circle", { r: 22, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, g); S("path", { d: "M0 0 L0 -16", stroke: OL, "stroke-width": 4 }, g); S("path", { d: "M-10 -18 A20 20 0 0 1 10 -18", stroke: C.GREEN, "stroke-width": 5, fill: "none" }, g); }, control: "arrows", min: 1, max: 9, start: 1, lo: 4, hi: 6, step: 1,
  scene(ctx, g) { const R = lcRig(g); const d = S("g", { transform: "translate(90 150)" }, g); S("circle", { r: 48, fill: "#fff", stroke: OL, "stroke-width": 4 }, d);
    S("path", { d: `M${-40 * Math.cos(rad(65))} ${-40 * Math.sin(rad(65))} A40 40 0 0 1 ${40 * Math.cos(rad(65))} ${-40 * Math.sin(rad(65))}`, stroke: C.GREEN, "stroke-width": 10, fill: "none" }, d);
    const nd = S("path", { d: "M0 0 L0 -36", stroke: OL, "stroke-width": 6, "stroke-linecap": "round" }, d); S("circle", { r: 7, fill: OL }, d); S("line", { x1: 120, y1: 196, x2: 112, y2: 262, stroke: OL, "stroke-width": 3, "stroke-dasharray": "5 5" }, g); return { R, nd }; },
  render(ctx, v) { ctx.sc.nd.setAttribute("transform", `rotate(${(v - 5) * 16})`); ctx.sc.R.start = (v - 1) / 8; ctx.sc.R.curl(0); } });
LC.lc5 = M.track({ word: "Curl", chip: g => { S("path", { d: "M-20 14 L0 14 A16 16 0 0 0 0 -16", stroke: OL, "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, g); },
  scene(ctx, g) { const R = lcRig(g); ctx.hipG = glow(g, [176, 240], 16); return { R }; },
  path: ctx => { const R = ctx.sc.R; const pts = []; for (let i = 0; i <= 10; i++) pts.push(R.curl(i / 10)); R.curl(0); return pts; },
  render(ctx, k) { ctx.sc.R.curl(k); } });
LC.lc6 = M.track({ word: "Slow", chip: g => IC.slow(g), maxSpeed: .5,
  scene(ctx, g) { const R = lcRig(g); R.curl(1); return { R }; },
  path: ctx => { const R = ctx.sc.R; const pts = []; for (let i = 10; i >= 0; i--) pts.push(R.curl(i / 10)); R.curl(1); return pts; },
  render(ctx, k) { ctx.sc.R.curl(1 - k); }, onFast(ctx) { sfx("weight_clank", .8); ctx.shake(); } });
register("legcurl", LC, makeSet("legcurl", "R", { en: "Curl up, lower slowly. 8 good reps.", zh: "腿往上彎，再慢慢放下。做 8 下。",
  scene(ctx, g) { const R = lcRig(g); return { R }; }, rep(ctx, a) { ctx.sc.R.curl(a); } }));

/* ======================= LEG EXTENSION ======================= */
function leRig(g, o) { o = o || {}; const R = { back: o.back ?? 130 };
  prop.floor(g, 352, 400); shadow(g, 200, 352, 150);
  prop.beam(g, 60, 350, 60, 130, 14, "#566078"); prop.stack(S("g", {}, g), 34, 170, 9, { w: 28, ph: 14 });
  S("rect", { x: 110, y: 270, width: 110, height: 18, rx: 9, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, g); prop.beam(g, 170, 288, 170, 350, 14, "#566078");
  R.backPad = S("rect", { width: 22, height: 120, rx: 10, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, g);
  R.piv = [226, 276]; S("circle", { cx: R.piv[0], cy: R.piv[1], r: 10, fill: C.GOLD, stroke: OL, "stroke-width": 3 }, g);
  S("rect", { x: 140, y: 290, width: 24, height: 8, rx: 4, fill: "#2b2f3a" }, g);
  R.man = P(g, {}); R.arm = S("line", { stroke: "#566078", "stroke-width": 9, "stroke-linecap": "round" }, g); R.shin = S("circle", { r: 13, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, g);
  R.padAt = .8;
  R.lift = (k, extra) => { extra = extra || {}; const hip = [R.back + 30, 262]; R.backPad.setAttribute("x", R.back - 4); R.backPad.setAttribute("y", 150);
    const kneeBend = lerp(86, 8, k); const pose = { x: hip[0], y: hip[1], f: 1, tor: -6, neck: 4, ln: [-88, -kneeBend], lb: [-88, -kneeBend + 4], lnt: 0, lbt: 0, an: [8, 20], ab: [4, 20] };
    // knee bend sign: shin goes down/forward from a horizontal thigh
    pose.ln = [-88 + 176, kneeBend]; pose.lb = [-88 + 176, kneeBend - 4];
    Object.assign(pose, extra.pose || {}); R.man.set(pose);
    const kn = R.man.pts.kneeN, an = R.man.pts.ankN; const sp = [lerp(kn[0], an[0], R.padAt) + 6, lerp(kn[1], an[1], R.padAt) - 0];
    R.shin.setAttribute("cx", sp[0] + 12 * Math.cos(rad(kneeBend))); R.shin.setAttribute("cy", sp[1] - 6 + 0); R.arm.setAttribute("x1", R.piv[0]); R.arm.setAttribute("y1", R.piv[1]); R.arm.setAttribute("x2", sp[0] + 12); R.arm.setAttribute("y2", sp[1]);
    return sp; };
  R.lift(0); return R; }
const LE = {};
LE.le1 = M.zone({ word: "Knee", chip: g => { S("circle", { cx: -8, r: 8, fill: C.TEAL, stroke: OL, "stroke-width": 3 }, g); S("circle", { cx: 10, r: 8, fill: C.GOLD, stroke: OL, "stroke-width": 3 }, g); },
  control: "drag", axis: "x", min: 80, max: 160, start: 84, lo: 0, hi: 0, words: ["Too far back…", "Lined up!", "Too far in…"],
  scene(ctx, g) { const R = leRig(g, { back: 84 }); ctx.kd = S("circle", { r: 8, fill: C.TEAL, stroke: OL, "stroke-width": 3 }, g); return { R }; },
  render(ctx, v) { const R = ctx.sc.R; R.back = v; R.lift(0); const k = R.man.pts.kneeN; ctx.kd.setAttribute("cx", k[0]); ctx.kd.setAttribute("cy", k[1]); },
  knob: (ctx, v) => [v + 6, 140] });
(() => { const tmp = document.createElementNS("http://www.w3.org/2000/svg", "g"); const R = leRig(tmp); let lo = 999, hi = -999; for (let v = 80; v <= 160; v++) { R.back = v; R.lift(0); if (Math.abs(R.man.pts.kneeN[0] - R.piv[0]) < 6) { lo = Math.min(lo, v); hi = Math.max(hi, v); } } LE.le1.cfg.lo = lo; LE.le1.cfg.hi = hi; })();
LE.le2 = M.drag({ word: "Ankles", chip: g => IC.foot(g),
  scene(ctx, g) { const R = leRig(g); R.shin.setAttribute("opacity", 0); R.arm.setAttribute("opacity", .3); return { R }; },
  items: ctx => { const kn = ctx.sc.R.man.pts.kneeN, an = ctx.sc.R.man.pts.ankN; return [{ draw: g => S("circle", { r: 14, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, g), from: [330, 150], to: [lerp(kn[0], an[0], .8) + 16, lerp(kn[1], an[1], .8)], r: 18 }]; },
  onSnap(ctx) { ctx.sc.R.shin.setAttribute("opacity", 1); ctx.sc.R.arm.setAttribute("opacity", 1); } });
LE.le3 = M.spots({ word: "Sit back", chip: g => IC.seat(g),
  scene(ctx, g) { const R = leRig(g); R.lift(0, { pose: { an: [10, 30], ab: [8, 30] } }); return { R }; }, spots(ctx) { const p = ctx.sc.R.man.pts; return [p.back, p.handN]; } });
LE.le4 = M.track({ word: "Lift", chip: g => IC.breathOut(g),
  scene(ctx, g) { const R = leRig(g); IC.breathOut(S("g", { transform: "translate(250 120) scale(1.1)" }, g)); return { R }; },
  path: ctx => { const R = ctx.sc.R; const pts = []; for (let i = 0; i <= 10; i++) { const p = R.lift(i / 10); pts.push([p[0] + 24, p[1]]); } R.lift(0); return pts; }, render(ctx, k) { ctx.sc.R.lift(k); } });
LE.le5 = M.track({ word: "Slow", chip: g => IC.slow(g), maxSpeed: .5,
  scene(ctx, g) { const R = leRig(g); R.lift(1); return { R }; },
  path: ctx => { const R = ctx.sc.R; const pts = []; for (let i = 10; i >= 1; i--) { const p = R.lift(i / 10); pts.push([p[0] + 24, p[1]]); } R.lift(1); return pts; }, render(ctx, k) { ctx.sc.R.lift(1 - k * .9); }, onFast(ctx) { sfx("weight_clank", .8); ctx.shake(); } });
register("legext", LE, makeSet("legext", "R", { en: "Lift, lower slowly. 8 good reps.", zh: "抬起來，再慢慢放下。做 8 下。",
  scene(ctx, g) { const R = leRig(g); return { R }; }, rep(ctx, a) { ctx.sc.R.lift(a); } }));

/* ======================= ASSISTED PULL-UP ======================= */
function puRig(g) { const R = {}; prop.floor(g, 352, 400); shadow(g, 200, 352, 140);
  prop.beam(g, 300, 350, 300, 20, 16, "#566078"); prop.beam(g, 300, 30, 170, 30, 12, "#566078"); prop.stack(S("g", {}, g), 340, 160, 9, { w: 28, ph: 14 });
  R.handle = S("rect", { x: 160, y: 30, width: 14, height: 40, rx: 6, fill: "#2b2f3a", stroke: OL, "stroke-width": 3 }, g);
  prop.beam(g, 300, 340, 220, 340, 10, "#566078"); S("rect", { x: 186, y: 300, width: 60, height: 12, rx: 4, fill: "#8e98ab", stroke: OL, "stroke-width": 3 }, g);
  R.padArm = prop.beam(g, 300, 260, 230, 260, 10, "#566078"); R.kpad = S("rect", { width: 70, height: 18, rx: 9, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, g);
  R.man = P(g, {});
  /* pull k 0 (arms straight, hanging/kneeling) .. 1 (chin over hands) */
  R.pull = (k, extra) => { extra = extra || {}; const hand = [172, 64]; const hipY = lerp(214, 130, k); const hip = [180, hipY];
    const padY = hipY + 46; R.kpad.setAttribute("x", 176); R.kpad.setAttribute("y", padY); R.padArm.setAttribute("y1", padY + 9); R.padArm.setAttribute("y2", padY + 9);
    const pose = { x: hip[0], y: hip[1], f: 1, tor: 2, neck: -10, ln: [74, 120], lb: [70, 118], lnt: 30, lbt: 30 };
    const sh = shoulderOf(hip, 2); pose.an = armIK(sh, hand, 1, 1, -1); pose.ab = armIK(sh, [hand[0] + 4, hand[1]], 1, 1, -1);
    if (extra.kneel === 0) { pose.ln = [0, 0]; pose.lb = [0, 0]; pose.y = 252; }
    Object.assign(pose, extra.pose || {}); R.man.set(pose); return [hip[0] + 20, sh[1]]; };
  R.pull(0); return R; }
const PU = {};
const assistCard = ok => (g, w, h) => { const s = Math.min(w, h) / 240; const gg = S("g", { transform: `scale(${s}) translate(-120 -140)` }, g);
  const st = prop.stack(gg, 200, 160, 8, { w: 46, ph: 14, light: ok ? 8 : 1, mid: ok ? 8 : 2 });
  const p = P(gg, { s: .7 }); p.set({ x: 80, y: 190, f: 1, ...K.POSE.stand, an: [170, 0], ab: [165, 0], s: .7 });
  if (ok) { S("line", { x1: 80, y1: 120, x2: 80, y2: 60, stroke: OL, "stroke-width": 2 }, gg); S("ellipse", { cx: 80, cy: 40, rx: 30, ry: 36, fill: "#ff8a3d", stroke: OL, "stroke-width": 3.5 }, gg); prop.arrow(gg, 120, 80, "up", C.GREEN); }
  else { S("rect", { x: 56, y: 140, width: 30, height: 40, rx: 8, fill: "#8e6a4a", stroke: OL, "stroke-width": 3.5 }, gg); prop.arrow(gg, 120, 200, "down", C.RED); prop.label(gg, 200, 300, "", 1); } };
PU.pu1 = M.pick({ word: "More help", big: true, chip: g => { S("ellipse", { cy: -6, rx: 16, ry: 19, fill: "#ff8a3d", stroke: OL, "stroke-width": 3 }, g); S("line", { x1: 0, y1: 13, x2: 0, y2: 28, stroke: OL, "stroke-width": 2 }, g); },
  options: [{ draw: assistCard(true), ok: true }, { draw: assistCard(false), ok: false }] });
PU.pu2 = gripGame({ word: "Wide", wide: 84 });
const puCard = n => (g, w, h) => { const s = Math.min(w, h) / 300; const gg = S("g", { transform: `scale(${s}) translate(-230 -200)` }, g); const R = puRig(gg); R.pull(0, n === 0 ? { pose: { ln: [74, 120], lb: [0, 0] } } : {}); glow(gg, n === 0 ? R.man.pts.kneeN : R.man.pts.kneeB, 18, C.GOLD); };
PU.pu3 = M.order({ word: "Knees", chip: g => prop.label(g, 0, 10, "1·2", 24),
  scene(ctx, g) { const R = puRig(g); R.pull(0, { pose: { ln: [0, 0], lb: [0, 0], y: 230 } }); return { R }; },
  cards: [{ draw: puCard(0), word: "One" }, { draw: puCard(1), word: "Two" }],
  onCard(ctx, n) { const R = ctx.sc.R; if (n === 1) R.pull(0, { pose: { lb: [0, 0], lbt: 0 } }); else R.pull(0); } });
PU.pu4 = M.posepick({ word: "Straight", chip: g => { S("path", { d: "M0 -26 L0 22", stroke: C.SKIN, "stroke-width": 10, "stroke-linecap": "round" }, g); IC.check(S("g", { transform: "translate(16 -14) scale(.4)" }, g)); },
  scene(ctx, g) { const R = puRig(g); R.pull(0); R.man.g.setAttribute("opacity", .22); return { R }; },
  base: { x: 180, y: 214, f: 1, tor: 2, neck: -10, ln: [74, 120], lb: [70, 118], lnt: 30, lbt: 30 },
  poses: [{ pose: { an: armIK(shoulderOf([180, 214], 2), [172, 64], 1, 1, -1), ab: armIK(shoulderOf([180, 214], 2), [176, 64], 1, 1, -1) }, ok: true },
    { pose: { y: 170, an: [150, 110], ab: [146, 110] }, ok: false }, { pose: { tor: 30, an: [120, 20], ab: [116, 20] }, ok: false }] });
PU.pu5 = M.track({ word: "Chin up", chip: g => IC.up(g),
  scene(ctx, g) { const R = puRig(g); prop.dashLine(g, 120, 64, 260, 64, C.TEAL); return { R }; },
  path: ctx => { const a = ctx.sc.R.pull(0), b = ctx.sc.R.pull(1); ctx.sc.R.pull(0); return [[a[0] + 40, a[1]], [b[0] + 40, b[1]]]; }, render(ctx, k) { ctx.sc.R.pull(k); } });
PU.pu6 = M.track({ word: "Slow", chip: g => IC.slow(g), maxSpeed: .5,
  scene(ctx, g) { const R = puRig(g); R.pull(1); return { R }; },
  path: ctx => { const a = ctx.sc.R.pull(1), b = ctx.sc.R.pull(0); ctx.sc.R.pull(1); return [[a[0] + 40, a[1]], [b[0] + 40, b[1]]]; }, render(ctx, k) { ctx.sc.R.pull(1 - k); }, onFast(ctx) { sfx("cartoon_boing", .8); ctx.shake(); } });
register("pullup", PU, makeSet("pullup", "R", { en: "Pull up, go down slowly. 8 good reps.", zh: "往上拉，再慢慢下來。做 8 下。",
  scene(ctx, g) { const R = puRig(g); return { R }; }, rep(ctx, a) { ctx.sc.R.pull(a); } }));

Mini2.stackKit = { pinGame, gripGame, solve, glow, kneeArc, shoulderOf };
})();
