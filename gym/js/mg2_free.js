/* v2 mini-games: free-weight and floor stations (bench, squat rack, kettlebell, plank, wall ball, stretching). */
(function () {
const { S, wait, clamp, lerp, OL, sfx, drawHand } = Mini2.util;
const K = Mini2.kit, { person, prop, IC, M, legIK, armIK, register, makeSet, personIcon } = K;
const C = K.colors, SK = Mini2.stackKit;
const P = (g, o) => person(g, o);
const R2D = 180 / Math.PI, rad = d => d / R2D;
const shadow = (g, x, y, w) => S("ellipse", { cx: x, cy: y, rx: w || 46, ry: 7, fill: "rgba(0,0,0,.18)" }, g);
const { glow, shoulderOf } = SK;
const mat = (g, x1, x2, y) => S("rect", { x: x1, y: y - 6, width: x2 - x1, height: 10, rx: 5, fill: "#6fc3b2", stroke: OL, "stroke-width": 3 }, g);
const stand = (x, y, extra) => Object.assign({ x, y: y ?? 254, f: 1, ...K.POSE.stand }, extra || {});

/* ======================= DUMBBELL BENCH PRESS ======================= */
function benchRig(g) { const R = {}; prop.floor(g, 352, 400); shadow(g, 200, 352, 150);
  prop.beam(g, 130, 300, 130, 350, 12, "#566078"); prop.beam(g, 280, 300, 280, 350, 12, "#566078");
  S("rect", { x: 90, y: 280, width: 230, height: 22, rx: 10, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, g);
  R.man = P(g, {}); R.dbN = S("g", {}, g); prop.dumbbell(R.dbN, 0, 0, 1, "#7fe0b0"); R.dbB = S("g", {}, g); g.insertBefore(R.dbB, R.man.g); prop.dumbbell(R.dbB, 0, 0, .95, "#5fc090");
  const put = (d, p, rot) => d.setAttribute("transform", `translate(${p[0]} ${p[1]}) rotate(${rot || 90})`);
  /* lying: hip (250,272), torso to the left; press k 0 (at chest) .. 1 (arms up) */
  R.press = (k, extra) => { extra = extra || {}; const hip = [250, 270]; const tor = -88; const sh = shoulderOf(hip, tor);
    const h = [lerp(sh[0] + 14, sh[0] + 2, k), lerp(sh[1] - 18, sh[1] - 66, k)];
    const pose = { x: hip[0], y: hip[1], f: 1, tor, neck: 0 };
    pose.ln = legIK(hip, [306, 338], 1); pose.lb = legIK(hip, [302, 340], 1); pose.lnt = 0; pose.lbt = 0;
    pose.an = armIK(sh, h, 1, 1, 1); pose.ab = armIK(sh, [h[0] - 3, h[1] - 2], 1, 1, 1);
    Object.assign(pose, extra.pose || {}); R.man.set(pose); put(R.dbN, R.man.pts.handN); put(R.dbB, R.man.pts.handB); return h; };
  /* sit (k=0) -> lie (k=1) with the bells on the chest */
  R.rock = (k) => { const tor = lerp(0, -88, k); const hip = [lerp(240, 250, k), lerp(262, 270, k)]; const sh = shoulderOf(hip, tor);
    const kneeLift = Math.sin(k * Math.PI) * 30;
    const pose = { x: hip[0], y: hip[1], f: 1, tor, neck: lerp(10, 0, k) };
    pose.ln = legIK(hip, [306 - kneeLift * .3, 338 - kneeLift], 1); pose.lb = legIK(hip, [302 - kneeLift * .3, 340 - kneeLift], 1);
    const kn = R.man.pts.kneeN || [290, 270]; const h = [lerp(hip[0] + 46, sh[0] + 14, k), lerp(hip[1] - 14, sh[1] - 18, k)];
    pose.an = armIK(sh, h, 1, 1, 1); pose.ab = armIK(sh, [h[0] - 3, h[1] - 2], 1, 1, 1); R.man.set(pose); put(R.dbN, R.man.pts.handN); put(R.dbB, R.man.pts.handB); return h; };
  R.sit = (bells) => { const hip = [240, 262]; const pose = { x: hip[0], y: hip[1], f: 1, tor: 0, neck: 10 }; pose.ln = legIK(hip, [306, 338], 1); pose.lb = legIK(hip, [302, 340], 1);
    const sh = shoulderOf(hip, 0); const h = bells ? [hip[0] + 46, hip[1] - 14] : [hip[0] + 30, hip[1] + 4]; pose.an = armIK(sh, h, 1, 1, 1); pose.ab = armIK(sh, [h[0] - 3, h[1] - 2], 1, 1, 1);
    R.man.set(pose); if (bells) { put(R.dbN, R.man.pts.handN); put(R.dbB, R.man.pts.handB); } return pose; };
  R.press(1); return R; }
const BE = {};
BE.b1 = M.pick({ word: "Light", chip: g => IC.light(g),
  scene(ctx, g) { const R = benchRig(g); R.sit(false); R.dbN.setAttribute("opacity", 0); R.dbB.setAttribute("opacity", 0); return { R }; },
  options: [{ draw: g => IC.light(S("g", { transform: "scale(1.4)" }, g)), ok: true }, { draw: g => IC.medium(S("g", { transform: "scale(1.4)" }, g)), ok: false }, { draw: g => IC.heavy(S("g", { transform: "scale(1.4)" }, g)), ok: false }],
  onRight(ctx) { ctx.sc.R.dbN.setAttribute("opacity", 1); ctx.sc.R.dbB.setAttribute("opacity", 1); ctx.sc.R.sit(true); } });
BE.b2 = M.drag({ word: "Thighs", chip: g => { IC.light(g); },
  scene(ctx, g) { const R = benchRig(g); R.sit(false); R.dbN.setAttribute("opacity", 0); R.dbB.setAttribute("opacity", 0); ctx.kn = R.man.pts.kneeN; return { R }; },
  items: ctx => [{ draw: g => prop.dumbbell(g, 0, 0, 1.1, "#7fe0b0"), from: [80, 330], to: [ctx.sc.R.man.pts.kneeN[0] - 12, ctx.sc.R.man.pts.kneeN[1] - 14], r: 22 }],
  onSnap(ctx, o) { o.g.remove(); ctx.sc.R.dbN.setAttribute("opacity", 1); ctx.sc.R.dbB.setAttribute("opacity", 1); ctx.sc.R.sit(true); } });
BE.b3 = M.track({ word: "Lie back", chip: g => { S("path", { d: "M18 14 A22 22 0 0 0 -16 -10", stroke: OL, "stroke-width": 5, fill: "none", "stroke-linecap": "round" }, g); prop.arrow(g, -18, -12, "left"); },
  scene(ctx, g) { const R = benchRig(g); R.sit(true); return { R }; },
  path: ctx => { const R = ctx.sc.R; const pts = []; for (let i = 0; i <= 10; i++) pts.push(R.rock(i / 10)); R.sit(true); return pts.map(p => [p[0], p[1] - 24]); },
  render(ctx, k) { if (k > 0) ctx.sc.R.rock(k); } });
BE.b4 = M.spots({ word: "Set", chip: g => IC.foot(g),
  scene(ctx, g) { const R = benchRig(g); R.press(0); return { R }; }, spots(ctx) { const p = ctx.sc.R.man.pts; return [p.toeN, [p.sh[0] + 8, p.sh[1] + 14]]; } });
/* b5: top view protractor (elbows ~45° from the body), then lower */
BE.b5 = M.zone({ word: "45°", chip: g => { S("path", { d: "M-20 18 L-20 -18 M-20 18 L14 -16", stroke: OL, "stroke-width": 5, fill: "none", "stroke-linecap": "round" }, g); S("path", { d: "M-20 0 A18 18 0 0 0 -8 -6", stroke: C.GREEN, "stroke-width": 4, fill: "none" }, g); },
  control: "drag", min: 5, max: 90, start: 86, lo: 36, hi: 54, words: ["Too close…", "About 45°!", "Too wide…"],
  scene(ctx, g) { prop.wallBg(g, 400, 380);
    S("rect", { x: 60, y: 150, width: 300, height: 90, rx: 30, fill: C.PAD, stroke: OL, "stroke-width": 4 }, g); // bench from above
    const b = S("g", {}, g); S("rect", { x: 150, y: 140, width: 170, height: 110, rx: 46, fill: C.SHIRT, stroke: OL, "stroke-width": 4 }, b); S("circle", { cx: 110, cy: 195, r: 34, fill: C.SKIN, stroke: OL, "stroke-width": 4 }, b); S("path", { d: "M86 178 C96 150 130 150 140 176 C124 168 100 168 86 178 Z", fill: "#3a2a20", stroke: OL, "stroke-width": 3 }, b);
    const sh = [[170, 146], [170, 244]]; const arms = sh.map(() => ({ u: S("path", { stroke: OL, "stroke-width": 22, "stroke-linecap": "round", fill: "none" }, g), s: S("path", { stroke: C.SKIN, "stroke-width": 15, "stroke-linecap": "round", fill: "none" }, g), db: S("g", {}, g) }));
    arms.forEach(a => prop.dumbbell(a.db, 0, 0, 1, "#7fe0b0"));
    const arc = S("path", { fill: "rgba(62,201,138,.25)", stroke: C.GREEN, "stroke-width": 3 }, g);
    S("path", { d: `M170 146 L${170 + Math.cos(rad(-36)) * 0} 146`, stroke: "none" }, g);
    prop.dashLine(g, 170, 146, 330, 146, "#9aa3b5"); return { sh, arms, arc }; },
  render(ctx, v) { const { sh, arms, arc } = ctx.sc; arms.forEach((a, i) => { const s = i ? 1 : -1; const e = [sh[i][0] + Math.cos(rad(v)) * 0 - Math.sin(rad(90 - v)) * 0 + Math.cos(rad(v)) * 70 * -1 * -1 * 0 + 0, 0];
      const ang = rad(v); const el = [sh[i][0] + Math.sin(ang) * -1 * 0 + Math.cos(Math.PI / 2 - ang) * 0, 0];
      const elb = [sh[i][0] - Math.cos(ang) * 0 + Math.sin(ang) * -70 * -1 * 0, 0];
      const E2 = [sh[i][0] + Math.cos(ang) * 74 * 1, sh[i][1] + s * Math.sin(ang) * 74];
      const H2 = [E2[0] + 4, E2[1] + s * 30];
      const d = `M${sh[i][0]} ${sh[i][1]} L${E2[0]} ${E2[1]} L${H2[0]} ${H2[1]}`; a.u.setAttribute("d", d); a.s.setAttribute("d", d); a.db.setAttribute("transform", `translate(${H2[0]} ${H2[1] + s * 6})`); });
    const r = 46; arc.setAttribute("d", `M170 146 L${170 + r} 146 A${r} ${r} 0 0 0 ${170 + Math.cos(rad(v)) * r} ${146 - Math.sin(rad(v)) * r} Z`); },
  knob: (ctx, v) => [170 + Math.cos(rad(v)) * 100, 146 - Math.sin(rad(v)) * 100] });
// angle measured from the body line (pointing toward the feet, +x); the arm drawn on the head side mirrors it
BE.b6 = M.track({ word: "Push", chip: g => IC.breathOut(g),
  scene(ctx, g) { const R = benchRig(g); R.press(0); IC.breathOut(S("g", { transform: "translate(250 110) scale(1.1)" }, g)); return { R }; },
  path: ctx => { const a = ctx.sc.R.press(0), b = ctx.sc.R.press(1); ctx.sc.R.press(0); return [[a[0] + 40, a[1]], [b[0] + 40, b[1]]]; }, render(ctx, k) { ctx.sc.R.press(k); } });
const bCard = n => (g, w, h) => { const s = Math.min(w, h) / 280; const gg = S("g", { transform: `scale(${s}) translate(-200 -250)` }, g); const R = benchRig(gg);
  if (n === 0) R.press(0); else if (n === 1) { R.press(0, { pose: { ln: [150, 120], lb: [146, 116] } }); } else R.sit(true);
  glow(gg, n === 0 ? R.man.pts.handN : n === 1 ? R.man.pts.kneeN : R.man.pts.head, 22, C.GOLD); };
BE.b7 = M.order({ word: "Finish", chip: g => prop.label(g, 0, 10, "1·2·3", 22),
  scene(ctx, g) { const R = benchRig(g); R.press(1); return { R }; },
  cards: [{ draw: bCard(0), word: "Chest" }, { draw: bCard(1), word: "Knees" }, { draw: bCard(2), word: "Sit up" }],
  async onCard(ctx, n) { const R = ctx.sc.R; if (n === 1) R.press(0); else if (n === 2) R.press(0, { pose: { ln: [150, 120], lb: [146, 116] } }); else for (let i = 10; i >= 0; i--) { R.rock(i / 10); await wait(25); } } });
register("bench", BE, makeSet("bench", "R", { en: "Press up, lower slowly. 8 good reps.", zh: "往上推，再慢慢放下。做 8 下。",
  scene(ctx, g) { const R = benchRig(g); return { R }; }, rep(ctx, a) { ctx.sc.R.press(a); } }));

/* ======================= SQUAT RACK ======================= */
function rackRig(g, o) { o = o || {}; const R = { hookY: o.hookY ?? 170, safeY: o.safeY ?? 270 };
  prop.floor(g, 352, 400); shadow(g, 200, 352, 150);
  prop.beam(g, 120, 352, 120, 40, 14, "#566078"); prop.beam(g, 290, 352, 290, 40, 14, "#566078"); prop.beam(g, 120, 44, 290, 44, 12, "#566078");
  for (let y = 70; y < 340; y += 16) { S("circle", { cx: 120, cy: y, r: 2.5, fill: "#2b2f3a" }, g); S("circle", { cx: 290, cy: y, r: 2.5, fill: "#2b2f3a" }, g); }
  R.safety = prop.beam(g, 100, 0, 310, 0, 8, C.GOLD);
  R.hook = S("path", { fill: "none", stroke: OL, "stroke-width": 6, "stroke-linecap": "round" }, g);
  R.man = P(g, {});
  R.bar = S("g", {}, g); S("rect", { x: -14, y: -14, width: 28, height: 28, rx: 4, fill: "#2b2f3a", stroke: OL, "stroke-width": 3 }, R.bar); S("circle", { r: 6, fill: C.METAL, stroke: OL, "stroke-width": 2 }, R.bar);
  R.plates = S("g", { opacity: 0 }, R.bar); S("circle", { r: 34, fill: "#3a4252", stroke: OL, "stroke-width": 4 }, R.plates); S("circle", { r: 8, fill: C.METAL, stroke: OL, "stroke-width": 2 }, R.plates);
  R.setSafe = y => { R.safeY = y; R.safety.setAttribute("y1", y); R.safety.setAttribute("y2", y); R.safety.previousSibling.setAttribute("y1", y); R.safety.previousSibling.setAttribute("y2", y); };
  R.setHook = y => { R.hookY = y; R.hook.setAttribute("d", `M282 ${y - 10} L270 ${y + 6} L258 ${y + 6} L256 ${y - 4}`); };
  /* squat depth d 0..1, bar on back */
  R.squat = (d, extra) => { extra = extra || {}; const hipY = lerp(254, 312, d), hipX = lerp(204, 178, d); const tor = lerp(6, 44, d);
    const pose = { x: hipX, y: hipY, f: 1, tor, neck: -tor * .6 }; pose.ln = legIK([hipX, hipY], [214, 338], 1); pose.lb = legIK([hipX, hipY], [210, 340], 1); pose.lnt = 0; pose.lbt = 0;
    const sh = shoulderOf([hipX, hipY], tor); const bar = [sh[0] - 4, sh[1] - 4]; pose.an = armIK(sh, [bar[0] + 14, bar[1] + 4], 1, 1, 1); pose.ab = armIK(sh, [bar[0] + 10, bar[1] + 2], 1, 1, 1);
    Object.assign(pose, extra.pose || {}); R.man.set(pose); R.bar.setAttribute("transform", `translate(${bar[0]} ${bar[1]})`); return bar; };
  R.setSafe(R.safeY); R.setHook(R.hookY); R.squat(0); return R; }
const SQ = {};
SQ.sq1 = M.drag({ word: "Even", chip: g => { S("path", { d: "M-24 -10 L-12 6 L-4 6 M24 -10 L12 6 L4 6", stroke: OL, "stroke-width": 5, fill: "none" }, g); prop.dashLine(g, -28, 10, 28, 10, C.GREEN); },
  scene(ctx, g) { prop.wallBg(g, 400, 380); prop.floor(g, 352, 400);
    prop.beam(g, 70, 352, 70, 30, 16, "#566078"); prop.beam(g, 330, 352, 330, 30, 16, "#566078");
    const fg = S("g", {}, g); S("rect", { x: 150, y: 170, width: 100, height: 120, rx: 30, fill: C.SHIRT, stroke: OL, "stroke-width": 4 }, fg); S("rect", { x: 160, y: 280, width: 80, height: 40, rx: 10, fill: C.SHORTS, stroke: OL, "stroke-width": 4 }, fg);
    S("rect", { x: 168, y: 316, width: 22, height: 36, fill: C.SKIN, stroke: OL, "stroke-width": 3 }, fg); S("rect", { x: 210, y: 316, width: 22, height: 36, fill: C.SKIN, stroke: OL, "stroke-width": 3 }, fg);
    S("circle", { cx: 200, cy: 140, r: 32, fill: C.SKIN, stroke: OL, "stroke-width": 4 }, fg);
    prop.dashLine(g, 40, 176, 360, 176, C.TEAL); S("rect", { x: 46, y: 186, width: 308, height: 20, fill: "rgba(62,201,138,.18)" }, g);
    return {}; },
  items: [[-1, 120], [1, 260]].map(([s, y]) => ({ draw: g => S("path", { d: s < 0 ? "M-8 -12 L8 6 L20 6 L22 -4" : "M8 -12 L-8 6 L-20 6 L-22 -4", stroke: OL, "stroke-width": 7, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, g), from: [200 + s * 130, y], to: [200 + s * 130, 196], r: 20 })) });
SQ.sq2 = M.zone({ word: "Safety", chip: g => { S("rect", { x: -26, y: -4, width: 52, height: 8, rx: 4, fill: C.GOLD, stroke: OL, "stroke-width": 2.5 }, g); }, control: "drag", axis: "y",
  min: -340, max: -220, start: -230, lo: 0, hi: 0, words: ["Too low…", "Just right!", "Too high…"],
  scene(ctx, g) { const R = rackRig(g, { safeY: 230 }); const gh = P(S("g", { opacity: .3 }, g), { shirt: "#fff", shorts: "#fff", skin: "#fff" }); const b = R.squat(1); gh.set(R.man.pose); R.squat(0); prop.dashLine(g, 100, b[1], 310, b[1], C.TEAL); ctx.bottom = b[1]; return { R }; },
  render(ctx, v) { ctx.sc.R.setSafe(-v); }, knob: (ctx, v) => [320, -v] });
(() => { const tmp = document.createElementNS("http://www.w3.org/2000/svg", "g"); const R = rackRig(tmp); const b = R.squat(1); SQ.sq2.cfg.lo = -(b[1] + 34); SQ.sq2.cfg.hi = -(b[1] + 16); })();
SQ.sq3 = M.pick({ word: "Bar only", chip: g => { S("rect", { x: -28, y: -4, width: 56, height: 8, rx: 4, fill: C.METAL, stroke: OL, "stroke-width": 2.5 }, g); },
  options: [{ draw: g => S("rect", { x: -46, y: -5, width: 92, height: 10, rx: 5, fill: C.METAL, stroke: OL, "stroke-width": 3 }, g), ok: true },
    { draw: g => { S("rect", { x: -46, y: -5, width: 92, height: 10, rx: 5, fill: C.METAL, stroke: OL, "stroke-width": 3 }, g); [-40, -30, 30, 40].forEach(x => S("rect", { x: x - 5, y: -36, width: 10, height: 72, rx: 3, fill: "#3a4252", stroke: OL, "stroke-width": 3 }, g)); }, ok: false },
    { draw: g => { S("rect", { x: -46, y: -5, width: 92, height: 10, rx: 5, fill: C.METAL, stroke: OL, "stroke-width": 3 }, g); [-40, -28, 28, 40].forEach(x => S("rect", { x: x - 6, y: -30, width: 12, height: 60, rx: 3, fill: "#ff9a8a", stroke: OL, "stroke-width": 3 }, g)); IC.anvil(S("g", { transform: "translate(0 -22) scale(.6)" }, g)); }, ok: false }],
  scene(ctx, g) { const R = rackRig(g); R.man.set(stand(150)); R.bar.setAttribute("transform", "translate(262 170)"); return { R }; } });
SQ.sq4 = SK.gripGame({ word: "Even", wide: 92 });
const sqCard = n => (g, w, h) => { const s = Math.min(w, h) / 300; const gg = S("g", { transform: `scale(${s}) translate(-200 -200)` }, g); const R = rackRig(gg);
  if (n === 0) { R.squat(0, { pose: { y: 272, ln: [20, 40], lb: [20, 40] } }); } else if (n === 1) R.squat(0); else { R.squat(0, { pose: { x: 160 } }); R.bar.setAttribute("transform", `translate(${R.man.pts.sh[0] - 4} ${R.man.pts.sh[1] - 4})`); }
  glow(gg, n === 0 ? R.man.pts.sh : n === 1 ? R.man.pts.hip : R.man.pts.toeN, 22, C.GOLD); };
SQ.sq5 = M.order({ word: "Unrack", chip: g => prop.label(g, 0, 10, "1·2·3", 22),
  scene(ctx, g) { const R = rackRig(g); R.man.set(stand(150)); R.bar.setAttribute("transform", "translate(262 170)"); return { R }; },
  cards: [{ draw: sqCard(0), word: "On back" }, { draw: sqCard(1), word: "Stand" }, { draw: sqCard(2), word: "Step back" }],
  async onCard(ctx, n) { const R = ctx.sc.R; if (n === 1) R.squat(0, { pose: { y: 272, ln: [20, 40], lb: [20, 40] } }); else if (n === 2) R.squat(0); else { R.squat(0, { pose: { x: 160 } }); R.bar.setAttribute("transform", `translate(${R.man.pts.sh[0] - 4} ${R.man.pts.sh[1] - 4})`); } } });
SQ.sq6 = M.track({ word: "Squat", chip: g => personIcon(g, { x: 0, y: 4, tor: 40, ln: [80, 110], lb: [80, 110], an: [60, 80], ab: [60, 80] }, .28),
  scene(ctx, g) { const R = rackRig(g); return { R }; },
  path: ctx => { const R = ctx.sc.R; const a = R.squat(0), b = R.squat(1); R.squat(0); return [[a[0] - 30, a[1]], [b[0] - 30, b[1]], [a[0] - 24, a[1]]]; },
  render(ctx, k) { ctx.sc.R.squat(k < .5 ? k * 2 : 2 - k * 2); } });
const failCard = ok => (g, w, h) => { const s = Math.min(w, h) / 300; const gg = S("g", { transform: `scale(${s}) translate(-200 -200)` }, g); const R = rackRig(gg);
  if (ok) { R.squat(1); const b = R.squat(1); R.setSafe(b[1] + 22); R.bar.setAttribute("transform", `translate(${b[0]} ${b[1] + 8})`); IC.check(S("g", { transform: "translate(330 80) scale(.9)" }, gg)); }
  else { R.man.set(stand(80, 254, { an: [160, 20], ab: [150, 20] })); R.bar.setAttribute("transform", "translate(220 330)"); IC.cross(S("g", { transform: "translate(330 80) scale(.9)" }, gg)); } };
SQ.sq7 = M.pick({ word: "Safeties", big: true, chip: g => { S("rect", { x: -26, y: 4, width: 52, height: 8, rx: 4, fill: C.GOLD, stroke: OL, "stroke-width": 2.5 }, g); S("rect", { x: -8, y: -12, width: 16, height: 16, fill: "#2b2f3a" }, g); },
  options: [{ draw: failCard(true), ok: true }, { draw: failCard(false), ok: false }] });
register("squatrack", SQ, makeSet("squatrack", "R", { en: "Squat down, stand up. 8 good reps.", zh: "蹲下，站起來。做 8 下。",
  scene(ctx, g) { const R = rackRig(g); return { R }; }, rep(ctx, a) { ctx.sc.R.squat(a); } }));

/* ======================= KETTLEBELL SWING ======================= */
function kbRig(g) { const R = {}; prop.floor(g, 352, 400); shadow(g, 190, 352, 60); R.man = P(g, {}); R.bell = S("g", {}, g); prop.kettlebell(R.bell, 0, 0, 1.1, "#3a4252");
  /* swing angle a: arm angle from down (+forward). -30 = back between legs, 90 = chest height. hinge h 0..1 */
  R.swing = (a, h, extra) => { extra = extra || {}; const tor = lerp(0, 58, h); const hip = [lerp(190, 172, h), lerp(254, 268, h)];
    const pose = { x: hip[0], y: hip[1], f: 1, tor, neck: -tor * .7, lnt: 0, lbt: 0 };
    pose.ln = legIK(hip, [196, 338], 1); pose.lb = legIK(hip, [190, 340], 1);
    pose.an = [a, 4]; pose.ab = [a - 3, 4]; Object.assign(pose, extra.pose || {}); R.man.set(pose);
    const hd = R.man.pts.handN; R.bell.setAttribute("transform", `translate(${hd[0]} ${hd[1] + 20}) rotate(${-a * .3})`); return hd; };
  R.cycle = ph => { // 0..1: back (0) -> float up (.5) -> back (1)
    const a = lerp(-30, 92, (1 - Math.cos(ph * 2 * Math.PI)) / 2); const h = clamp(1 - (a + 30) / 70, 0, 1); return R.swing(a, h); };
  R.swing(0, 0); return R; }
const KB = {};
KB.kb1 = M.drag({ word: "30 cm", chip: g => { prop.kettlebell(g, 0, 6, .9, "#3a4252"); },
  scene(ctx, g) { const R = kbRig(g); R.man.set(stand(190)); R.bell.setAttribute("opacity", 0); const t = R.man.pts.toeN;
    S("line", { x1: t[0], y1: 360, x2: t[0] + 70, y2: 360, stroke: OL, "stroke-width": 3 }, g); S("line", { x1: t[0], y1: 352, x2: t[0], y2: 368, stroke: OL, "stroke-width": 3 }, g); S("line", { x1: t[0] + 70, y1: 352, x2: t[0] + 70, y2: 368, stroke: OL, "stroke-width": 3 }, g); prop.label(g, t[0] + 35, 378, "30 cm", 14);
    return { R }; },
  items: ctx => { const t = ctx.sc.R.man.pts.toeN; return [{ draw: g => prop.kettlebell(g, 0, 0, 1.1, "#3a4252"), from: [70, 320], to: [t[0] + 70, 326], r: 22 }]; } });
const flatMark = ok => (g, ctx) => { const p = ctx.sc.R.man.pts; const n = p.neck, h = p.hip; if (ok) prop.dashLine(g, h[0] - 20, h[1] - 14, n[0] - 18, n[1] - 18, C.GREEN); else S("path", { d: `M${h[0] - 20} ${h[1] - 10} Q${(h[0] + n[0]) / 2 - 50} ${(h[1] + n[1]) / 2 - 40} ${n[0] - 10} ${n[1] - 24}`, stroke: C.RED, "stroke-width": 4, "stroke-dasharray": "8 6", fill: "none" }, g); };
KB.kb2 = M.posepick({ word: "Hinge", chip: g => personIcon(g, { x: 0, y: 6, tor: 58, ln: [10, 24], lb: [10, 24], an: [0, 4], ab: [0, 4] }, .3),
  scene(ctx, g) { const R = kbRig(g); R.swing(0, 1); R.man.g.setAttribute("opacity", .2); return { R }; },
  base: { x: 172, y: 268, f: 1, lnt: 0, lbt: 0, ln: legIK([172, 268], [196, 338], 1), lb: legIK([172, 268], [190, 340], 1), an: [0, 4], ab: [-3, 4] },
  poses: [{ pose: { tor: 58, neck: -36 }, ok: true, mark: flatMark(true) }, { pose: { tor: 70, neck: 40 }, ok: false, mark: flatMark(false) }, { pose: { tor: 4, neck: 0, y: 300, ln: [80, 120], lb: [80, 120] }, ok: false }] });
KB.kb3 = M.track({ word: "Hike", chip: g => { prop.kettlebell(S("g", { transform: "translate(8 4) scale(.7)" }, g), 0, 0, 1, "#3a4252"); prop.arrow(g, -18, 0, "left", C.GOLD); },
  scene(ctx, g) { const R = kbRig(g); R.swing(20, 1); return { R }; },
  path: ctx => { const R = ctx.sc.R; const pts = []; for (let i = 0; i <= 10; i++) { const hd = R.swing(lerp(20, -32, i / 10), 1); pts.push([hd[0], hd[1] + 20]); } R.swing(20, 1); return pts; },
  render(ctx, k) { ctx.sc.R.swing(lerp(20, -32, k), 1); } });
KB.kb4 = M.wait({ word: "Snap!", chip: g => { personIcon(g, { x: 0, y: 6, ...K.POSE.stand, an: [80, 0], ab: [80, 0] }, .3); }, actDraw: g => { S("path", { d: "M-14 10 L0 -12 L14 10", stroke: "#fff", "stroke-width": 7, fill: "none", "stroke-linecap": "round" }, g); },
  scene(ctx, g) { const R = kbRig(g); ctx.ph = .5; ctx.snapped = false; return { R }; },
  run(ctx, t, dt) { if (ctx.snapped) { ctx.ph = Math.min(.5, ctx.ph + dt * .9); ctx.sc.R.cycle(ctx.ph); return false; } ctx.ph = (.5 + t * .45) % 1; ctx.sc.R.cycle(ctx.ph < .5 ? ctx.ph + .5 : ctx.ph); const p = ctx.ph; return p > .84 || p < .06; },
  onAct(ctx) { ctx.snapped = true; ctx.ph = 0; sfx("whoosh"); }, earlyWord: "Wait…" });
KB.kb5 = M.rhythm({ word: "Float", chip: g => { prop.dashLine(g, -26, 0, 26, 0, C.GREEN); prop.kettlebell(g, 0, 0, .6, "#3a4252"); }, need: 6, period: 1.5,
  scene(ctx, g) { const R = kbRig(g); S("rect", { x: 230, y: 172, width: 110, height: 44, rx: 8, fill: "rgba(62,201,138,.18)", stroke: C.GREEN, "stroke-width": 3, "stroke-dasharray": "7 6" }, g); return { R }; },
  render(ctx, ph) { ctx.sc.R.cycle(((ph || 0) + .5) % 1); } });
const hingeCard = hinge => (g, w, h) => { const s = Math.min(w, h) / 260; const gg = S("g", { transform: `scale(${s}) translate(-190 -230)` }, g); const R = kbRig(gg);
  if (hinge) R.swing(-10, 1); else { R.man.set({ x: 190, y: 304, f: 1, tor: 12, neck: -6, ln: legIK([190, 304], [196, 338], 1), lb: legIK([190, 304], [190, 340], 1), an: [0, 4], ab: [-3, 4] }); const hd = R.man.pts.handN; R.bell.setAttribute("transform", `translate(${hd[0]} ${hd[1] + 20})`); }
  (hinge ? IC.check : IC.cross)(S("g", { transform: "translate(320 90) scale(.9)" }, gg)); };
KB.kb6 = M.pick({ word: "Hips", big: true, chip: g => personIcon(g, { x: 0, y: 6, tor: 58, ln: [10, 24], lb: [10, 24], an: [0, 4], ab: [0, 4] }, .3),
  options: [{ draw: hingeCard(true), ok: true }, { draw: hingeCard(false), ok: false }] });
const kbCard = n => (g, w, h) => { const s = Math.min(w, h) / 260; const gg = S("g", { transform: `scale(${s}) translate(-190 -230)` }, g); const R = kbRig(gg);
  if (n === 0) R.swing(-30, 1); else if (n === 1) { R.swing(18, 1); R.bell.setAttribute("transform", `translate(${R.man.pts.handN[0] + 8} 330)`); } else { R.man.set(stand(180)); R.bell.setAttribute("transform", "translate(250 330)"); }
  glow(gg, n === 0 ? [R.man.pts.handN[0], R.man.pts.handN[1] + 20] : n === 1 ? [R.man.pts.handN[0] + 8, 330] : R.man.pts.head, 24, C.GOLD); };
KB.kb7 = M.order({ word: "Stop", chip: g => prop.label(g, 0, 10, "1·2·3", 22),
  scene(ctx, g) { const R = kbRig(g); R.cycle(.5); return { R }; },
  cards: [{ draw: kbCard(0), word: "Back" }, { draw: kbCard(1), word: "Set down" }, { draw: kbCard(2), word: "Stand" }],
  async onCard(ctx, n) { const R = ctx.sc.R; if (n === 1) R.swing(-30, 1); else if (n === 2) { R.swing(18, 1); R.bell.setAttribute("transform", `translate(${R.man.pts.handN[0] + 8} 330)`); } else { R.man.set(stand(180)); R.bell.setAttribute("transform", "translate(250 330)"); } } });
register("kettlebell", KB, makeSet("kettlebell", "R", { en: "Swing with your hips. 8 good swings.", zh: "用髖部擺盪。做 8 下。", period: 1.5,
  scene(ctx, g) { const R = kbRig(g); return { R }; }, rep(ctx, a) { ctx.sc.R.cycle(.5 * a + (a < 0 ? 1 : 0)); } }));

/* ======================= PLANK ======================= */
function plankRig(g) { const R = {}; prop.floor(g, 356, 400); mat(g, 60, 340, 352); R.man = P(g, {});
  /* sag: + hips drop, - hips pike; knees: knee plank */
  R.set = (sag, extra) => { extra = extra || {}; const knees = extra.knees; const sh = [262, 300]; const ank = knees ? [160, 346] : [100, 346];
    const line = [(sh[0] + ank[0]) / 2, (sh[1] + ank[1]) / 2]; const hip = knees ? [lerp(sh[0], 160, .45), lerp(sh[1], 340, .45) + sag * 34] : [line[0] + 22, line[1] - 3 + sag * 34];
    const dx = sh[0] - hip[0], dy = sh[1] - hip[1]; const tor = Math.atan2(dx, -dy) * R2D;
    const pose = { x: hip[0], y: hip[1], f: 1, tor, neck: extra.neck ?? -tor + 70, lnt: knees ? 90 : 0, lbt: knees ? 90 : 0 };
    if (knees) { const th = Math.atan2(158 - hip[0], 338 - hip[1]) * R2D; pose.ln = [th, th + 118]; pose.lb = [th - 2, th + 116]; pose.lnt = 0; pose.lbt = 0; }
    else { const a = Math.atan2(ank[0] - hip[0], ank[1] - hip[1]) * R2D; const d = Math.hypot(ank[0] - hip[0], ank[1] - hip[1]); pose.ln = d < 93 ? legIK(hip, ank, 1) : [a, 0]; pose.lb = pose.ln.slice(); pose.lnt = 60; pose.lbt = 60; }
    const s2 = shoulderOf(hip, tor); pose.an = extra.arms || [Math.atan2(0, 1) * R2D, 92]; pose.ab = extra.armsB || [4, 92];
    Object.assign(pose, extra.pose || {}); R.man.set(pose); return pose; };
  R.set(0); return R; }
const PL = {};
PL.p1 = M.drag({ word: "Elbows", chip: g => { S("path", { d: "M-10 -24 L-10 10 L22 10", stroke: C.SKIN, "stroke-width": 10, fill: "none", "stroke-linecap": "round" }, g); prop.dashLine(g, -10, -30, -10, 20, C.TEAL); },
  scene(ctx, g) { const R = plankRig(g); R.set(0, { arms: [60, 40], armsB: [58, 40] }); const sh = R.man.pts.sh; prop.dashLine(g, sh[0], sh[1] - 40, sh[0], 352, C.TEAL); ctx.R = R; return { R }; },
  items: ctx => { const sh = ctx.sc.R.man.pts.sh; return [{ draw: g => { S("path", { d: "M0 0 L34 0", stroke: OL, "stroke-width": 19, "stroke-linecap": "round" }, g); S("path", { d: "M0 0 L34 0", stroke: C.SKIN, "stroke-width": 13, "stroke-linecap": "round" }, g); S("circle", { cx: 38, cy: 0, r: 8, fill: C.SKIN, stroke: OL, "stroke-width": 3 }, g); }, from: [330, 220], to: [sh[0], 340], r: 20 }]; },
  onSnap(ctx, o) { o.g.remove(); ctx.sc.R.set(0); } });
const gaze = (ok, ang) => (g, ctx) => { const h = ctx.sc.R.man.pts.head; S("line", { x1: h[0] + 10, y1: h[1] + 6, x2: h[0] + 10 + Math.sin(rad(ang)) * 90, y2: h[1] + 6 + Math.cos(rad(ang)) * 90, stroke: ok ? C.GREEN : C.RED, "stroke-width": 4, "stroke-dasharray": "8 6" }, g); };
PL.p2 = M.posepick({ word: "Look", chip: g => IC.eye(g),
  scene(ctx, g) { const R = plankRig(g); R.man.g.setAttribute("opacity", .2); ctx.sc = { R }; return { R }; },
  base: (() => { const tmp = document.createElementNS("http://www.w3.org/2000/svg", "g"); const R = plankRig(tmp); const p = Object.assign({}, R.man.pose); delete p.neck; return p; })(),
  poses: [{ pose: { neck: -14 }, ok: true, mark: gaze(true, 40) }, { pose: { neck: -70 }, ok: false, mark: gaze(false, 110) }, { pose: { neck: 30 }, ok: false, mark: gaze(false, 0) }] });
const plankCard = knees => (g, w, h) => { const s = Math.min(w, h) / 300; const gg = S("g", { transform: `scale(${s}) translate(-200 -300)` }, g); const R = plankRig(gg); R.set(0, { knees }); };
PL.p3 = M.pick({ word: "Knees", chip: g => { IC.star(S("g", { transform: "scale(.8)" }, g)); prop.label(g, 0, 6, "1", 14); },
  options: [{ draw: plankCard(true), ok: true }, { draw: plankCard(false), ok: false }],
  scene(ctx, g) { prop.wallBg(g, 400, 380); prop.floor(g, 356, 400); mat(g, 60, 340, 352); const p = P(g, {}); p.set(stand(200, 254, { pose: {} })); const b = S("g", { transform: "translate(250 150)" }, g); S("circle", { r: 28, fill: C.GOLD, stroke: OL, "stroke-width": 4 }, b); prop.label(b, 0, 8, "1", 24); return {}; } });
PL.p4 = M.balance({ word: "Line", chip: g => { prop.dashLine(g, -28, 10, 28, -10, C.GREEN); },
  need: 3, band: .28, axis: "y",
  scene(ctx, g) { const R = plankRig(g); const sh = [262, 300]; prop.dashLine(g, 100, 340, 290, 296, C.GREEN); return { R }; },
  render(ctx, x) { ctx.sc.R.set(x); } });
PL.p5 = M.hold({ word: "Hold", chip: g => IC.clock(g), mode: "fill", rate: .22, back: .3,
  scene(ctx, g) { const R = plankRig(g); ctx.clockG = S("g", { transform: "translate(200 140) scale(1.3)" }, g); IC.clock(ctx.clockG); ctx.hand = S("path", { d: "M0 0 L0 -18", stroke: C.RED, "stroke-width": 4, "stroke-linecap": "round" }, ctx.clockG); return { R }; },
  render(ctx, k, holding, t) { ctx.hand.setAttribute("transform", `rotate(${k * 360})`); ctx.sc.R.set(holding ? Math.sin((t || 0) * 9) * .03 : .5); } });
PL.p6 = M.pick({ word: "Stop", big: true, chip: g => IC.stop(g),
  scene(ctx, g) { const R = plankRig(g); R.set(1); const b = R.man.pts.backLow; S("path", { d: `M${b[0] - 14} ${b[1] - 30} l6 10 l-10 4 l8 12`, stroke: C.RED, "stroke-width": 4, fill: "none" }, g); return { R }; },
  options: [{ draw: g => IC.stop(S("g", { transform: "scale(2)" }, g)), ok: true }, { draw: g => { S("path", { d: "M-40 0 L30 0", stroke: OL, "stroke-width": 10, "stroke-linecap": "round" }, g); prop.arrow(S("g", { transform: "scale(2)" }, g), 18, 0, "right"); }, ok: false }] });
PL.p6.cfg.big = false;
register("plank", PL, makeSet("plank", "H", { en: "Hold a straight line.", zh: "保持身體一直線。", need: 12,
  scene(ctx, g) { const R = plankRig(g); prop.dashLine(g, 100, 340, 290, 296, C.GREEN); return { R }; }, hold(ctx, x) { ctx.sc.R.set(x); } }));

/* ======================= WALL BALL ======================= */
function wbRig(g, o) { o = o || {}; const R = { x: o.x ?? 200 }; prop.floor(g, 352, 400);
  S("rect", { x: 352, y: -40, width: 60, height: 400, fill: "#e8d9c0", stroke: OL, "stroke-width": 4 }, g);
  S("circle", { cx: 352, cy: 50, r: 16, fill: "#fff", stroke: C.RED, "stroke-width": 6 }, g); S("circle", { cx: 352, cy: 50, r: 5, fill: C.RED }, g);
  R.sh = shadow(g, 200, 352, 46); R.man = P(g, {}); R.ball = S("g", {}, g); prop.ball(R.ball, 0, 0, 22, "#e0553a");
  /* squat d 0..1, ball at chest */
  R.set = (d, extra) => { extra = extra || {}; const x = R.x; const hip = [x - lerp(0, 22, d), lerp(254, 304, d)]; const tor = lerp(4, 30, d);
    const pose = { x: hip[0], y: hip[1], f: 1, tor, neck: -tor * .6 + (extra.look || 0) }; pose.ln = legIK(hip, [x + 10, 338], 1); pose.lb = legIK(hip, [x + 4, 340], 1); pose.lnt = 0; pose.lbt = 0;
    const sh = shoulderOf(hip, tor); const ball = extra.ball || [sh[0] + 30, sh[1] + 18];
    if (!extra.noBall) { pose.an = armIK(sh, [ball[0] - 6, ball[1] + 14], 1); pose.ab = armIK(sh, [ball[0] - 10, ball[1] + 12], 1); } else { pose.an = extra.arms || [10, 20]; pose.ab = [6, 20]; }
    Object.assign(pose, extra.pose || {}); R.man.set(pose); R.sh.setAttribute("cx", x); R.ball.setAttribute("transform", `translate(${ball[0]} ${ball[1]})`); return ball; };
  R.set(0); return R; }
const WB = {};
WB.wb1 = M.pick({ word: "Light", chip: g => { prop.ball(g, 0, 0, 18, "#7fe0b0"); IC.feather(S("g", { transform: "translate(14 -14) scale(.45)" }, g)); },
  options: [{ draw: g => { prop.ball(g, 0, 0, 30, "#7fe0b0"); IC.feather(S("g", { transform: "translate(26 -26) scale(.7)" }, g)); }, ok: true },
    { draw: g => { prop.ball(g, 0, 0, 36, "#ff9a8a"); IC.anvil(S("g", { transform: "translate(28 -28) scale(.7)" }, g)); }, ok: false }],
  scene(ctx, g) { const R = wbRig(g); R.set(0, { noBall: true }); R.ball.setAttribute("opacity", 0); return { R }; },
  onRight(ctx) { ctx.sc.R.ball.setAttribute("opacity", 1); ctx.sc.R.set(0); } });
WB.wb2 = M.zone({ word: "Arm", chip: g => { S("path", { d: "M-26 0 L18 0", stroke: C.SKIN, "stroke-width": 9, "stroke-linecap": "round" }, g); S("rect", { x: 20, y: -22, width: 8, height: 44, fill: "#e8d9c0", stroke: OL, "stroke-width": 2.5 }, g); },
  control: "drag", axis: "x", min: 120, max: 330, start: 140, lo: 0, hi: 0, words: ["Too far…", "Just right!", "Too close…"],
  scene(ctx, g) { const R = wbRig(g, { x: 140 }); ctx.reach = S("line", { stroke: C.TEAL, "stroke-width": 4, "stroke-dasharray": "7 6" }, g); return { R }; },
  render(ctx, v) { const R = ctx.sc.R; R.x = v; R.set(0, { noBall: true, arms: [90, 0] }); R.ball.setAttribute("opacity", 0); const h = R.man.pts.handN; ctx.reach.setAttribute("x1", h[0]); ctx.reach.setAttribute("y1", h[1]); ctx.reach.setAttribute("x2", 352); ctx.reach.setAttribute("y2", h[1]); },
  knob: (ctx, v) => [v, 330] });
(() => { const tmp = document.createElementNS("http://www.w3.org/2000/svg", "g"); const R = wbRig(tmp); let lo = 999, hi = -1; for (let v = 120; v <= 330; v++) { R.x = v; R.set(0, { noBall: true, arms: [90, 0] }); const gap = 352 - R.man.pts.handN[0]; if (gap >= -2 && gap <= 12) { lo = Math.min(lo, v); hi = Math.max(hi, v); } } WB.wb2.cfg.lo = lo; WB.wb2.cfg.hi = hi; })();
WB.wb3 = M.drag({ word: "Chest", chip: g => { prop.ball(g, 0, -4, 16, "#e0553a"); IC.hand(S("g", { transform: "translate(0 14) scale(.5)" }, g)); },
  scene(ctx, g) { const R = wbRig(g); R.set(0, { noBall: true }); R.ball.setAttribute("opacity", 0); return { R }; },
  items: ctx => { const sh = ctx.sc.R.man.pts.sh; return [{ draw: g => prop.ball(g, 0, 0, 22, "#e0553a"), from: [90, 330], to: [sh[0] + 30, sh[1] + 18], r: 24 }]; },
  onSnap(ctx, o) { o.g.remove(); ctx.sc.R.ball.setAttribute("opacity", 1); ctx.sc.R.set(0); } });
WB.wb4 = M.spots({ word: "Eyes up", chip: g => IC.eye(g),
  scene(ctx, g) { const R = wbRig(g); R.set(.4, { look: -20 }); prop.dashLine(g, R.man.pts.head[0] + 12, R.man.pts.head[1], 340, 56, C.TEAL); return { R }; },
  spots(ctx) { const p = ctx.sc.R.man.pts; return [[p.head[0] + 8, p.head[1] - 2], p.front, p.hip]; } });
WB.wb5 = M.wait({ word: "Throw", chip: g => { prop.ball(g, 6, -10, 14, "#e0553a"); prop.arrow(g, -10, 12, "up", C.GOLD); }, actDraw: g => prop.ball(g, 0, 0, 16, "#e0553a"),
  scene(ctx, g) { const R = wbRig(g); ctx.thrown = 0; return { R }; },
  run(ctx, t, dt) { if (ctx.thrown) { ctx.thrown += dt; const k = Math.min(1, ctx.thrown / .6); const b0 = [ctx.sc.R.x + 30, 190]; ctx.sc.R.set(0, { ball: [lerp(b0[0], 340, k), lerp(b0[1], 56, k) - Math.sin(k * Math.PI) * 30], pose: { an: [160, 10], ab: [156, 10] } }); return false; }
    const ph = (t * .5) % 1; const d = ph < .5 ? ph * 2 : 2 - ph * 2; ctx.sc.R.set(d); return ph > .82 || ph < .08; },
  onAct(ctx) { ctx.thrown = .001; sfx("whoosh"); }, earlyWord: "Stand up first!" });
WB.wb6 = M.rhythm({ word: "Catch", chip: g => { prop.ball(g, 0, 0, 16, "#e0553a"); IC.hand(S("g", { transform: "translate(0 18) scale(.5)" }, g)); }, need: 6, period: 1.4,
  scene(ctx, g) { const R = wbRig(g); return { R }; },
  render(ctx, ph) { ph = ph || 0; const R = ctx.sc.R; const sh = R.man.pts.sh || [210, 200]; if (ph < .5) { const k = ph / .5; const y = lerp(56, sh[1] + 18, k); R.set(0, { ball: [lerp(340, R.x + 30, k), y - Math.sin(k * Math.PI) * 20], pose: { an: [100, 30], ab: [96, 30] } }); } else { const d = Math.sin((ph - .5) / .5 * Math.PI); R.set(d); } } });
register("wallball", WB, makeSet("wallball", "R", { en: "Squat, stand, throw, catch. 8 reps.", zh: "蹲、站、丟、接。做 8 下。", period: 1.4,
  scene(ctx, g) { const R = wbRig(g); return { R }; }, rep(ctx, a) { ctx.sc.R.set(a); } }));

/* ======================= STRETCHING (pose pick, then hold calm) ======================= */
function combo(A, B, extra) {
  return { chip: extra.chip, word: extra.word, thumb: extra.chip, cfg: {},
    build(ctx) { ctx.phase = 0; const real = ctx.win; ctx.win = (w) => { if (ctx.phase === 0) { ctx.phase = .5; ctx.hideGhost(); sfx("success_ding"); ctx.coach.setPose("thumb"); setTimeout(() => { if (!ctx.live) return; ctx.root.remove(); B.build(ctx); ctx.phase = 1; ctx.coach.setPose("point"); }, 650); return; } real.call(ctx, w); }; A.build(ctx); },
    frame(ctx, dt, t) { if (ctx.phase === 1) B.frame(ctx, dt, t); else if (ctx.phase === 0 && A.frame) A.frame(ctx, dt, t); },
    hint(ctx) { if (ctx.phase === 1) B.hint(ctx); else if (ctx.phase === 0) A.hint(ctx); },
    async answer(ctx) { if (ctx.phase === 0) { const i = ctx.list.findIndex(p => p.ok); ctx.i = i; ctx.showPose(); await wait(500); } else if (ctx.phase === 1) await B.answer(ctx); },
    async bot(ctx, Bt) { await wait(1200); for (let i = 0; i < 4 && ctx.live && ctx.phase === 0; i++) { if (ctx.list[ctx.i].ok) { const q = ctx.C2S(ctx.bok.cx, ctx.bok.cy); await Bt.tap(q[0], q[1]); break; } const q = ctx.C2S(ctx.br.cx, ctx.br.cy); await Bt.tap(q[0], q[1]); await wait(500); }
      while (ctx.live && ctx.phase !== 1) await wait(100); if (ctx.live) await B.bot(ctx, Bt); } };
}
const shp = (hip, tor) => shoulderOf(hip, tor);
const mk = (hip, tor, o) => { const sh = shp(hip, tor); const pose = { x: hip[0], y: hip[1], f: 1, tor, neck: o.neck || 0, lnt: o.lnt || 0, lbt: o.lbt ?? o.lnt ?? 0 };
  pose.ln = o.ln || legIK(hip, o.ankN, 1); pose.lb = o.lb || legIK(hip, o.ankB || o.ankN, 1);
  pose.an = o.an || armIK(sh, o.handN, 1, 1, o.armSign || -1); pose.ab = o.ab || armIK(sh, o.handB || o.handN, 1, 1, o.armSign || -1); return pose; };
const STP = {
  st1: mk([182, 314], 98, { ln: [64, 149], lb: [62, 147], lnt: 95, neck: 14, handN: [334, 342], handB: [328, 340] }),
  st2: mk([180, 262], 100, { ln: [0, 90], lb: [3, 90], lnt: 90, neck: 30, an: [0, 4], handB: [140, 336], armSign: 1 }),
  st3: mk([214, 296], 0, { ankN: [262, 338], lb: [-34, 53], lnt: 0, lbt: 95, handN: [256, 292], handB: [140, 330] }),
  st4: mk([200, 334], 22, { ln: [115, 152], lb: [110, 150], lnt: -37, neck: -12, handN: [226, 336], handB: [222, 338] })
};
const WRONG = {
  st1: [mk([182, 300], 0, { ln: [64, 149], lb: [62, 147], lnt: 95, an: [10, 20], ab: [6, 20] }), mk([182, 268], 0, { ln: [0, 90], lb: [3, 90], lnt: 90, an: [175, 0], ab: [170, 0] })],
  st2: [mk([180, 262], 90, { ln: [0, 90], lb: [3, 90], lnt: 90, an: [0, 4], ab: [-4, 4] }), mk([180, 262], 76, { ln: [0, 90], lb: [3, 90], lnt: 90, neck: -40, an: [-10, 4], ab: [170, 0] })],
  st3: [mk([214, 254], 0, { ln: [0, 0], lb: [0, 0], an: [8, 12], ab: [-6, 12] }), mk([236, 300], 26, { ankN: [262, 338], lb: [-50, 40], lbt: 95, an: [40, 20], ab: [36, 20] })],
  st4: [mk([200, 334], 0, { ln: [90, 0], lb: [88, 0], an: [10, 20], ab: [6, 20] }), mk([200, 334], -40, { ln: [115, 152], lb: [110, 150], lnt: 20, an: [176, 0], ab: [170, 0] })]
};
const ST = {};
const STW = { st1: "Kneel", st2: "All fours", st3: "Lunge", st4: "Sit" };
["st1", "st2", "st3", "st4"].forEach(id => {
  const chip = g => personIcon(g, Object.assign({}, STP[id], { x: 0, y: 10 }), .26);
  const A = M.posepick({ word: "Pose", chip, scene(ctx, g) { prop.floor(g, 352, 400); mat(g, 40, 360, 350); return {}; }, base: {},
    poses: [{ pose: STP[id], ok: true }, { pose: WRONG[id][0], ok: false }, { pose: WRONG[id][1], ok: false }] });
  const B = M.hold({ word: "Hold", chip, mode: "fill", rate: .26, back: .4, btnIcon: g => IC.rest(S("g", { transform: "scale(1.1)" }, g)),
    scene(ctx, g) { prop.floor(g, 352, 400); mat(g, 40, 360, 350); const p = P(g, {}); p.set(STP[id]); const c = S("g", { transform: "translate(330 90) scale(1.2)" }, g); IC.clock(c); ctx.cl = S("path", { d: "M0 0 L0 -18", stroke: C.RED, "stroke-width": 4, "stroke-linecap": "round" }, c); ctx.man = p; return { p }; },
    render(ctx, k, holding, t) { ctx.cl.setAttribute("transform", `rotate(${k * 360})`); const br = Math.sin((t || 0) * 2) * 2; ctx.man.set(Object.assign({}, STP[id], { tor: STP[id].tor + (holding ? br : 0) })); } });
  ST[id] = combo(A, B, { chip, word: STW[id] });
});
register("stretch", ST, makeSet("stretch", "H", { en: "Breathe slowly. Hold still. No bouncing.", zh: "慢慢呼吸，保持不動，不要彈。", need: 12,
  scene(ctx, g) { prop.floor(g, 352, 400); mat(g, 40, 360, 350); const p = P(g, {}); p.set(STP.st1); return { p }; }, hold(ctx, x) { ctx.sc.p.set(Object.assign({}, STP.st1, { tor: STP.st1.tor + x * 20 })); } }));
Mini2.freeKit = { STP, WRONG, plankRig, benchRig, rackRig, kbRig, wbRig };
})();
