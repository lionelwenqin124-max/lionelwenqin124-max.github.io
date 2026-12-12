/* v2 mini-games: cardio machines (spin bike, rower, elliptical, jump rope, battle ropes). Side views, picture-first. */
(function () {
const { S, wait, clamp, lerp, OL, sfx, drawHand } = Mini2.util;
const K = Mini2.kit, { person, prop, IC, M, legIK, armIK, register, makeSet, mixPose, personIcon } = K;
const C = K.colors;
const P = (g, o) => person(g, o);
const shadow = (g, x, y, w) => S("ellipse", { cx: x, cy: y, rx: w || 46, ry: 7, fill: "rgba(0,0,0,.18)" }, g);

/* ======================= SPIN BIKE ======================= */
/* bike (faces right): crank at (215,300), flywheel (300,292), seat post x=196, handle post x=282 */
function bike(g, o) {
  o = o || {};
  const B = { crank: [214, 300], seatY: o.seatY ?? 228, barY: o.barY ?? 214 };
  prop.floor(g, 352, 400);
  shadow(g, 240, 352, 110);
  prop.beam(g, 150, 348, 330, 348, 12, "#566078");
  prop.beam(g, 196, 348, 214, 300, 13, "#566078"); prop.beam(g, 214, 300, 300, 292, 13, "#566078");
  B.fly = S("g", { transform: "translate(300 292)" }, g); S("circle", { r: 46, fill: "#d9dee7", stroke: OL, "stroke-width": 4 }, B.fly); S("circle", { r: 30, fill: "none", stroke: "#9aa3b5", "stroke-width": 3, "stroke-dasharray": "8 6" }, B.fly); S("circle", { r: 7, fill: OL }, B.fly);
  S("path", { d: "M254 300 Q258 250 300 246 Q342 250 346 292", fill: "none", stroke: "#ff8a3d", "stroke-width": 10, "stroke-linecap": "round" }, g);
  // seat post (sleeve fixed, inner post moves)
  B.seatPost = S("g", {}, g);
  prop.beam(g, 196, 300, 196, 262, 16, "#566078");
  B.seatInner = S("line", { x1: 196, y1: 262, x2: 196, y2: B.seatY + 8, stroke: C.METAL, "stroke-width": 10 }, B.seatPost);
  B.seat = S("g", {}, g); S("path", { d: "M-30 0 C-30 -12 26 -12 34 -2 L30 6 L-26 6 Z", fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, B.seat);
  B.pinG = S("g", { transform: "translate(186 272)" }, g); S("circle", { r: 10, fill: C.GOLD, stroke: OL, "stroke-width": 3 }, B.pinG); B.pinMark = S("line", { x1: 0, y1: 0, x2: 0, y2: -8, stroke: OL, "stroke-width": 3 }, B.pinG);
  // handlebar post
  prop.beam(g, 282, 300, 272, 252, 14, "#566078");
  B.barInner = S("line", { x1: 272, y1: 252, x2: 268, y2: B.barY + 6, stroke: C.METAL, "stroke-width": 10 }, g);
  B.bar = S("g", {}, g); S("path", { d: "M-6 0 L24 -6 L34 4", fill: "none", stroke: OL, "stroke-width": 11, "stroke-linecap": "round", "stroke-linejoin": "round" }, B.bar); S("path", { d: "M-6 0 L24 -6 L34 4", fill: "none", stroke: "#2b2f3a", "stroke-width": 6, "stroke-linecap": "round" }, B.bar);
  B.knob = S("g", { transform: "translate(262 262)" }, g); S("circle", { r: 9, fill: C.RED, stroke: OL, "stroke-width": 3 }, B.knob);
  B.crankG = S("g", {}, g);
  B.armB = S("line", { stroke: "#9aa3b5", "stroke-width": 8, "stroke-linecap": "round" }, B.crankG);
  B.pedB = S("rect", { width: 24, height: 7, rx: 3, fill: "#9aa3b5", stroke: OL, "stroke-width": 2 }, B.crankG);
  B.front = S("g", {}, g);
  B.armN = S("line", { stroke: OL, "stroke-width": 9, "stroke-linecap": "round" }, B.front);
  B.pedN = S("rect", { width: 26, height: 8, rx: 3, fill: "#2b2f3a", stroke: OL, "stroke-width": 2 }, B.front);
  S("circle", { cx: 214, cy: 300, r: 12, fill: "#566078", stroke: OL, "stroke-width": 3 }, B.front);
  B.set = (seatY, barY) => { B.seatY = seatY; B.barY = barY; B.seatInner.setAttribute("y2", seatY + 8); B.seat.setAttribute("transform", `translate(196 ${seatY})`); B.barInner.setAttribute("y2", barY + 6); B.bar.setAttribute("transform", `translate(262 ${barY})`); };
  B.pedal = a => { const r = 30; const n = [214 + Math.cos(a) * r, 300 + Math.sin(a) * r], b = [214 - Math.cos(a) * r, 300 - Math.sin(a) * r];
    B.armN.setAttribute("x1", 214); B.armN.setAttribute("y1", 300); B.armN.setAttribute("x2", n[0]); B.armN.setAttribute("y2", n[1]);
    B.armB.setAttribute("x1", 214); B.armB.setAttribute("y1", 300); B.armB.setAttribute("x2", b[0]); B.armB.setAttribute("y2", b[1]);
    B.pedN.setAttribute("x", n[0] - 13); B.pedN.setAttribute("y", n[1] - 4); B.pedB.setAttribute("x", b[0] - 12); B.pedB.setAttribute("y", b[1] - 3); return { n, b }; };
  B.set(B.seatY, B.barY); B.pedal(Math.PI / 2);
  return B;
}
/* rider on the bike; pedal angle a; knee pose follows IK, so a low seat bends the knee a lot */
function rider(parentBehind, parentFront, B, o) {
  o = o || {};
  const R = P(parentBehind, {});
  parentFront.appendChild(B.front); // pedal + crank drawn in front of the far leg but behind near leg? keep simple
  R.ride = (a, extra) => {
    const ped = B.pedal(a);
    const hip = [190, B.seatY - 10];
    const tor = 28 + (extra && extra.tor || 0);
    const pose = { x: hip[0], y: hip[1], f: 1, tor, neck: -12 };
    const toe = p => [p[0] - 8, p[1] - 6];
    pose.ln = legIK(hip, toe(ped.n), 1); pose.lb = legIK(hip, toe(ped.b), 1);
    pose.lnt = -10; pose.lbt = -10;
    const shp = [hip[0] + Math.sin(tor * Math.PI / 180) * 56, hip[1] - Math.cos(tor * Math.PI / 180) * 56];
    const hand = [B.barY ? 280 : 280, B.barY + 1];
    pose.an = armIK(shp, hand, 1, 1, 1); pose.ab = armIK(shp, [hand[0] - 4, hand[1] - 2], 1, 1, 1);
    Object.assign(pose, extra || {}); pose.tor = tor;
    R.set(pose); return pose;
  };
  return R;
}
const chipSeatHip = g => { IC.seat(S("g", { transform: "translate(-8 4) scale(.8)" }, g)); S("circle", { cx: 18, cy: -14, r: 8, fill: "rgba(62,224,194,.4)", stroke: C.TEAL, "stroke-width": 3 }, g); };
const SB = {};
/* zone expects lo<=v<=hi with v increasing = "higher"; use negative seat y as the value */
SB.sb1 = M.zone({ word: "Seat", chip: chipSeatHip, control: "drag", axis: "y", min: -300, max: -196, start: -292, lo: -252, hi: -240,
  scene(ctx, g) { const B = bike(g, { seatY: 292 }); const R = P(g, {}); const hipY = 246; R.set({ x: 122, y: hipY, f: 1, ...K.POSE.stand, an: [6, 14], ab: [-4, 14] });
    prop.dashLine(g, 110, hipY, 232, hipY, C.TEAL); S("circle", { cx: 122, cy: hipY, r: 12, fill: "rgba(62,224,194,.35)", stroke: C.TEAL, "stroke-width": 4, class: "mg2-target" }, g);
    return { B, hipY }; },
  render(ctx, v) { ctx.sc.B.set(-v, 214); },
  knob: (ctx, v) => [196, -v - 4] });

SB.sb2 = M.track({ word: "Lock", chip: g => IC.lock(g), wH: 380,
  scene(ctx, g) { const B = bike(g, { seatY: 246 }); // zoomed callout of the pop pin
    const call = S("g", { transform: "translate(110 150)" }, g); S("circle", { r: 82, fill: "#fff", stroke: OL, "stroke-width": 4 }, call);
    S("line", { x1: 60, y1: 60, x2: 76, y2: 122, stroke: OL, "stroke-width": 3, "stroke-dasharray": "5 5" }, g);
    S("rect", { x: -60, y: -18, width: 120, height: 36, rx: 8, fill: "#566078", stroke: OL, "stroke-width": 3.5 }, call);
    const knobG = S("g", {}, call); S("circle", { r: 34, fill: C.GOLD, stroke: OL, "stroke-width": 4 }, knobG); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; S("circle", { cx: Math.cos(a) * 28, cy: Math.sin(a) * 28, r: 5, fill: "#e0b02a" }, knobG); }
    S("line", { x1: 0, y1: 0, x2: 0, y2: -24, stroke: OL, "stroke-width": 5, "stroke-linecap": "round" }, knobG);
    const lock = S("g", { transform: "translate(52 -60) scale(.7)", opacity: 0 }, call); IC.lock(lock);
    return { B, knobG, lock, call }; },
  path: () => { const pts = []; for (let i = 0; i <= 18; i++) { const a = -Math.PI / 2 + i / 18 * Math.PI * 1.5; pts.push([110 + Math.cos(a) * 58, 150 + Math.sin(a) * 58]); } return pts; },
  render(ctx, k) { ctx.sc.knobG.setAttribute("transform", `rotate(${k * 270})`); ctx.sc.B.pinG.setAttribute("transform", `translate(186 272) rotate(${k * 270})`); },
  onWin(ctx) { ctx.sc.lock.setAttribute("opacity", 1); sfx("weight_clank", 1.4); }
});
SB.sb3 = M.zone({ word: "Bar", chip: g => { S("path", { d: "M-22 6 L14 -4 L24 8", fill: "none", stroke: OL, "stroke-width": 8, "stroke-linecap": "round" }, g); prop.arrow(g, 0, -18, "up"); }, control: "drag", axis: "y", min: -300, max: -170, start: -278, lo: -232, hi: -196,
  scene(ctx, g) { const B = bike(g, { seatY: 232, barY: 278 }); prop.dashLine(g, 150, 232, 360, 232, C.TEAL); S("rect", { x: 236, y: 196, width: 90, height: 36, fill: "rgba(62,201,138,.18)", stroke: C.GREEN, "stroke-width": 2, "stroke-dasharray": "6 5" }, g); return { B }; },
  render(ctx, v) { ctx.sc.B.set(232, -v); }, knob: (ctx, v) => [286, -v - 2] });
/* sb4: heel on the bottom pedal -> the leg is straight (right seat height) vs very bent (seat too low) */
const bikeCard = (seatY, extraLabel) => (g, w, h) => { const s = Math.min(w / 300, h / 330) * .98; const gg = S("g", { transform: `scale(${s}) translate(-230 -230)` }, g); const B = bike(gg, { seatY, barY: seatY - 14 }); const R = rider(gg, gg, B); R.ride(Math.PI / 2);
  // knee angle arc
  const k = R.pts.kneeN; S("circle", { cx: k[0], cy: k[1], r: 13, fill: "none", stroke: extraLabel ? C.GREEN : C.RED, "stroke-width": 5 }, gg); };
SB.sb4 = M.pick({ word: "Leg", big: true, chip: g => { const p = personIcon(g, { x: -4, y: -14, tor: 20, ln: [-40, 10], lb: [-60, 30], an: [40, 10], ab: [40, 10] }, .3); },
  options: [{ draw: bikeCard(224, true), ok: true }, { draw: bikeCard(272), ok: false }] }); // heel-on-pedal check: leg straight (sb4)
SB.sb5 = M.pick({ word: "Raise", chip: g => { const p = personIcon(g, { x: 0, y: -10, tor: 24, ln: [-75, 110], lb: [-60, 95], an: [40, 10], ab: [40, 10] }, .3); },
  scene(ctx, g) { const B = bike(g, { seatY: 274, barY: 262 }); const R = rider(g, g, B); R.ride(Math.PI / 2); const k = R.pts.kneeN; S("circle", { cx: k[0], cy: k[1], r: 15, fill: "none", stroke: C.RED, "stroke-width": 5 }, g); ctx.R = R; ctx.B = B; return { B, R }; },
  options: [{ draw: g => IC.seat(S("g", { transform: "scale(1.2)" }, g)), ok: true },
    { draw: g => { const s = S("g", { transform: "scale(1.2)" }, g); S("rect", { x: -24, y: -6, width: 48, height: 14, rx: 7, fill: C.PAD, stroke: OL, "stroke-width": 3 }, s); S("rect", { x: -4, y: 8, width: 8, height: 18, fill: C.METAL, stroke: OL, "stroke-width": 2.5 }, s); prop.arrow(s, 0, -20, "down", C.GOLD); }, ok: false },
    { draw: g => { IC.foot(S("g", { transform: "scale(1.1)" }, g)); S("path", { d: "M-34 -18 L-22 -18 M-38 -6 L-24 -6 M-34 6 L-22 6", stroke: OL, "stroke-width": 4, "stroke-linecap": "round" }, g); }, ok: false }],
  async onRight(ctx) { for (let i = 0; i <= 20; i++) { ctx.sc.B.set(lerp(274, 240, i / 20), 230); ctx.sc.R.ride(Math.PI / 2); await wait(20); } } });
SB.sb6 = M.rhythm({ word: "Pedal", chip: g => { S("circle", { r: 22, fill: "none", stroke: OL, "stroke-width": 4 }, g); S("path", { d: "M0 0 L16 -10", stroke: OL, "stroke-width": 5, "stroke-linecap": "round" }, g); IC.foot(S("g", { transform: "translate(18 -12) scale(.45)" }, g)); }, lr: true, need: 8, period: .62,
  scene(ctx, g) { const B = bike(g, { seatY: 236, barY: 222 }); const R = rider(g, g, B); ctx.a = Math.PI / 2; return { B, R }; },
  render(ctx, ph, hits, n) { const a = ((n || 0) + (ph || 0)) * Math.PI + Math.PI / 2; ctx.sc.R.ride(a); ctx.sc.B.fly.setAttribute("transform", `translate(300 292) rotate(${a * 57})`); } });
register("spinbike", SB, makeSet("spinbike", "C", { en: "Pedal at a steady pace.", zh: "用穩定的速度踩。",
  scene(ctx, g) { const B = bike(g, { seatY: 236, barY: 222 }); const R = rider(g, g, B); R.ride(Math.PI / 2); return { B, R }; },
  cycle(ctx, ph, pace) { const a = ph * Math.PI * 2; ctx.sc.R.ride(a, { sweat: pace > .7 }); ctx.sc.B.fly.setAttribute("transform", `translate(300 292) rotate(${a * 57})`); } }));


/* ======================= ROWER ======================= */
/* side view, rower faces right; flywheel housing on the right; seat slides on the rail */
function rowerRig(g, o) {
  o = o || {};
  const R = {};
  prop.floor(g, 350, 400); shadow(g, 200, 350, 170);
  prop.beam(g, 40, 330, 300, 316, 12, "#566078"); S("rect", { x: 30, y: 326, width: 22, height: 24, rx: 4, fill: "#566078", stroke: OL, "stroke-width": 3 }, g);
  const hous = S("g", { transform: "translate(322 300)" }, g); S("circle", { r: 48, fill: "#3a4252", stroke: OL, "stroke-width": 4 }, hous); S("circle", { r: 34, fill: "none", stroke: "#6f7a90", "stroke-width": 3, "stroke-dasharray": "6 5" }, hous);
  R.fan = S("g", {}, hous); for (let i = 0; i < 6; i++) S("path", { d: "M0 0 L28 -6 L28 6 Z", fill: "#8e98ab", transform: `rotate(${i * 60})` }, R.fan);
  S("rect", { x: 310, y: 346, width: 40, height: 6, fill: OL }, g);
  R.lever = S("line", { x1: 300, y1: 300, x2: 286, y2: 272, stroke: C.GOLD, "stroke-width": 7, "stroke-linecap": "round" }, g);
  // monitor arm
  prop.beam(g, 312, 262, 290, 190, 8, "#566078"); S("rect", { x: 268, y: 160, width: 46, height: 40, rx: 6, fill: "#2b2f3a", stroke: OL, "stroke-width": 3 }, g); S("rect", { x: 274, y: 166, width: 34, height: 22, rx: 3, fill: "#9be7c9" }, g);
  // foot plate
  S("path", { d: "M244 326 L262 284 L276 290 L258 330 Z", fill: "#566078", stroke: OL, "stroke-width": 3.5, "stroke-linejoin": "round" }, g);
  R.seat = S("g", {}, g); S("rect", { x: -26, y: -10, width: 52, height: 14, rx: 7, fill: C.PAD, stroke: OL, "stroke-width": 3.5 }, R.seat); S("circle", { cx: -14, cy: 8, r: 5, fill: "#9aa3b5", stroke: OL, "stroke-width": 2 }, R.seat); S("circle", { cx: 14, cy: 8, r: 5, fill: "#9aa3b5", stroke: OL, "stroke-width": 2 }, R.seat);
  R.chainG = S("g", {}, g);
  R.chain = S("line", { x1: 314, y1: 282, x2: 300, y2: 282, stroke: "#9aa3b5", "stroke-width": 3, "stroke-dasharray": "3 2" }, R.chainG);
  R.man = P(g, {});
  R.handle = S("rect", { width: 8, height: 26, rx: 4, fill: OL }, g);
  /* k: drive amounts {lg, bd, ar} 0..1 each */
  R.pose = (lg, bd, ar, extra) => {
    const seatX = lerp(196, 116, lg), seatY = 318 - 5 - 4;
    R.seat.setAttribute("transform", `translate(${seatX} ${seatY + 4})`);
    const hip = [seatX + 4, seatY - 10];
    const ank = [254, 302];
    const tor = lerp(24, -20, bd);
    const pose = { x: hip[0], y: hip[1], f: 1, tor, neck: -tor * .6 };
    pose.ln = legIK(hip, ank, 1); pose.lb = legIK(hip, [ank[0] - 4, ank[1] + 2], 1); pose.lnt = -40; pose.lbt = -40;
    const sh = [hip[0] + Math.sin(tor * Math.PI / 180) * 56, hip[1] - Math.cos(tor * Math.PI / 180) * 56];
    const reach = [sh[0] + 64, sh[1] + 30];
    const ribs = [hip[0] + 20 + Math.sin(tor * Math.PI / 180) * 30, hip[1] - 26];
    const hand = [lerp(reach[0], ribs[0], ar), lerp(reach[1], ribs[1], ar)];
    pose.an = armIK(sh, hand, 1); pose.ab = armIK(sh, [hand[0], hand[1] + 2], 1);
    Object.assign(pose, extra || {}); R.man.set(pose);
    R.chain.setAttribute("x2", hand[0] + 4); R.chain.setAttribute("y2", hand[1]);
    R.handle.setAttribute("x", hand[0] - 4); R.handle.setAttribute("y", hand[1] - 13);
    return hip;
  };
  /* stroke cycle ph 0..1: drive (0..0.4) legs->body->arms; recovery (0.4..1) arms->body->legs */
  R.stroke = ph => { let lg, bd, ar; if (ph < .4) { const k = ph / .4; lg = clamp(k / .5, 0, 1); bd = clamp((k - .4) / .35, 0, 1); ar = clamp((k - .65) / .35, 0, 1); }
    else { const k = (ph - .4) / .6; ar = 1 - clamp(k / .3, 0, 1); bd = 1 - clamp((k - .25) / .3, 0, 1); lg = 1 - clamp((k - .5) / .5, 0, 1); }
    R.fan.setAttribute("transform", `rotate(${ph * 360 * 2})`); return R.pose(lg, bd, ar); };
  R.pose(0, 0, 0);
  return R;
}
const RW = {};
RW.rw1 = M.zone({ word: "3–5", chip: g => { S("circle", { r: 24, fill: "#3a4252", stroke: OL, "stroke-width": 3 }, g); prop.label(g, 0, 7, "3-5", 18, "#fff"); }, control: "drag", min: 1, max: 10, start: 9, lo: 3, hi: 5,
  words: ["Too low…", "Just right!", "Too high…"],
  scene(ctx, g) { const R = rowerRig(g); const c = S("g", { transform: "translate(150 150)" }, g); S("circle", { r: 104, fill: "#fff", stroke: OL, "stroke-width": 4 }, c); S("line", { x1: 74, y1: 74, x2: 150, y2: 118, stroke: OL, "stroke-width": 3, "stroke-dasharray": "5 5" }, g);
    S("circle", { r: 78, fill: "#3a4252", stroke: OL, "stroke-width": 4 }, c);
    const A = v => (200 + (v - 1) / 9 * 140) * Math.PI / 180; // arc from 200° to 340°
    S("path", { d: `M${Math.cos(A(3)) * 62} ${Math.sin(A(3)) * 62} A62 62 0 0 1 ${Math.cos(A(5)) * 62} ${Math.sin(A(5)) * 62}`, stroke: C.GREEN, "stroke-width": 14, fill: "none" }, c);
    for (let v = 1; v <= 10; v++) { const a = A(v); S("line", { x1: Math.cos(a) * 54, y1: Math.sin(a) * 54, x2: Math.cos(a) * 70, y2: Math.sin(a) * 70, stroke: "#fff", "stroke-width": 3 }, c); if (v % 2 || v === 10) prop.label(c, Math.cos(a) * 40, Math.sin(a) * 40 + 6, String(v), 15, "#fff"); }
    const lev = S("line", { x1: 0, y1: 0, x2: 0, y2: 0, stroke: C.GOLD, "stroke-width": 9, "stroke-linecap": "round" }, c); S("circle", { r: 10, fill: "#8e98ab", stroke: OL, "stroke-width": 3 }, c);
    return { R, A, lev }; },
  render(ctx, v) { const a = ctx.sc.A(v); ctx.sc.lev.setAttribute("x2", Math.cos(a) * 66); ctx.sc.lev.setAttribute("y2", Math.sin(a) * 66); ctx.sc.R.lever.setAttribute("x2", 300 + Math.cos(a) * 30); ctx.sc.R.lever.setAttribute("y2", 300 + Math.sin(a) * 30); },
  knob: (ctx, v) => { const a = ctx.sc.A(v); return [150 + Math.cos(a) * 84, 150 + Math.sin(a) * 84]; } });
RW.rw2 = M.drag({ word: "Strap", chip: g => IC.foot(g),
  scene(ctx, g) { prop.wallBg(g, 400, 380); const c = S("g", {}, g);
    S("path", { d: "M150 330 L240 120 L300 146 L214 352 Z", fill: "#566078", stroke: OL, "stroke-width": 5, "stroke-linejoin": "round" }, c);
    // big shoe on the plate
    S("path", { d: "M196 300 C176 250 200 190 236 170 C258 160 276 176 268 200 L236 300 C230 318 204 320 196 300 Z", fill: C.SHOE || "#e9edf3", stroke: OL, "stroke-width": 5 }, c);
    S("path", { d: "M90 330 C120 320 160 318 200 310", stroke: C.SKIN || "#d09a74", "stroke-width": 40, "stroke-linecap": "round", fill: "none" }, c);
    S("circle", { cx: 236, cy: 214, r: 9, fill: C.TEAL, opacity: .6 }, c); return {}; },
  items: [{ draw: g => { S("rect", { x: -48, y: -12, width: 96, height: 24, rx: 6, fill: "#2b2f3a", stroke: OL, "stroke-width": 3, transform: "rotate(-66)" }, g); S("rect", { x: -10, y: -16, width: 20, height: 32, rx: 4, fill: "#9aa3b5", stroke: OL, "stroke-width": 3, transform: "rotate(-66)" }, g); }, from: [80, 120], to: [236, 214], r: 30 }] });
const rowMon = (g) => { const m = S("g", { transform: "translate(200 180)" }, g); S("rect", { x: -130, y: -130, width: 260, height: 250, rx: 26, fill: "#2b2f3a", stroke: OL, "stroke-width": 5 }, m); S("rect", { x: -108, y: -110, width: 216, height: 140, rx: 10, fill: "#9be7c9", stroke: OL, "stroke-width": 3 }, m); return m; };
RW.rw3 = M.console({ word: "Menu", chip: g => { S("rect", { x: -26, y: -20, width: 52, height: 40, rx: 8, fill: "#2b2f3a", stroke: OL, "stroke-width": 3 }, g); S("rect", { x: -18, y: -13, width: 36, height: 18, fill: "#9be7c9" }, g); },
  scene(ctx, g) { prop.wallBg(g, 400, 380); const m = rowMon(g); const scr = S("g", {}, m);
    const opt = S("g", { opacity: .25 }, scr); S("rect", { x: -90, y: -84, width: 180, height: 44, rx: 10, fill: "#fff", stroke: OL, "stroke-width": 3 }, opt); prop.label(opt, 0, -55, "JUST ROW", 22);
    S("rect", { x: -90, y: -30, width: 180, height: 44, rx: 10, fill: "#d7f0e6", stroke: OL, "stroke-width": 2, opacity: .5 }, scr);
    return { m, opt }; },
  buttons: [{ id: "just", x: 200, y: 118, r: 0.1, draw: () => {} }, { id: "menu", x: 200, y: 262, r: 30, draw: (f, x, y, r) => { S("rect", { x: x - 54, y: y - 22, width: 108, height: 44, rx: 12, fill: "#e8ecf3", stroke: OL, "stroke-width": 4 }, f); prop.label(f, x, y + 7, "MENU", 20); } }],
  after(ctx) { const b = ctx.btns.just; b.innerHTML = ""; const f = S("g", {}, b); S("rect", { x: 110, y: 96, width: 180, height: 44, rx: 10, fill: "transparent" }, f); b.cx = 200; b.cy = 118; b.style.pointerEvents = "none"; },
  onStep(ctx, id) { if (id === "menu") { ctx.sc.opt.setAttribute("opacity", 1); ctx.sc.opt.classList.add("mg2-target"); ctx.btns.just.style.pointerEvents = "auto"; } else sfx("success_ding"); },
  seq: ["menu", "just"] });
RW.rw4 = M.spots({ word: "Ready", chip: g => personIcon(g, { x: 0, y: 8, tor: 20, ln: [-80, 120], lb: [-80, 120], an: [70, 0], ab: [70, 0] }, .28),
  scene(ctx, g) { const R = rowerRig(g); return { R }; },
  spots(ctx) { const p = ctx.sc.R.man.pts; return [p.handN, p.chest, p.back]; } });
const partCard = (lg, bd, ar, hl) => (g, w, h) => { const s = Math.min(w, h) / 270; const gg = S("g", { transform: `scale(${s}) translate(-190 -270)` }, g); const R = rowerRig(gg); R.pose(lg, bd, ar);
  const p = R.man.pts; const at = hl === "legs" ? p.kneeN : hl === "body" ? p.chest : p.elbN; S("circle", { cx: at[0], cy: at[1], r: 22, fill: "rgba(255,210,62,.4)", stroke: C.GOLD, "stroke-width": 6 }, gg); };
RW.rw5 = M.order({ word: "Drive", chip: g => { prop.label(g, 0, 10, "1·2·3", 22); },
  scene(ctx, g) { const R = rowerRig(g); return { R }; },
  cards: [{ draw: partCard(1, 0, 0, "legs"), word: "Legs" }, { draw: partCard(1, 1, 0, "body"), word: "Body" }, { draw: partCard(1, 1, 1, "arms"), word: "Arms" }],
  async onCard(ctx, n) { const R = ctx.sc.R; const tgt = [[1, 0, 0], [1, 1, 0], [1, 1, 1]][n - 1], from = [[0, 0, 0], [1, 0, 0], [1, 1, 0]][n - 1]; for (let i = 0; i <= 12; i++) { const k = i / 12; R.pose(lerp(from[0], tgt[0], k), lerp(from[1], tgt[1], k), lerp(from[2], tgt[2], k)); await wait(18); } } });
RW.rw6 = M.order({ word: "Back", chip: g => { prop.label(g, 0, 10, "3·2·1", 22); },
  scene(ctx, g) { const R = rowerRig(g); R.pose(1, 1, 1); return { R }; },
  cards: [{ draw: partCard(1, 1, 0, "arms"), word: "Arms" }, { draw: partCard(1, 0, 0, "body"), word: "Body" }, { draw: partCard(0, 0, 0, "legs"), word: "Legs" }],
  async onCard(ctx, n) { const R = ctx.sc.R; const tgt = [[1, 1, 0], [1, 0, 0], [0, 0, 0]][n - 1], from = [[1, 1, 1], [1, 1, 0], [1, 0, 0]][n - 1]; for (let i = 0; i <= 12; i++) { const k = i / 12; R.pose(lerp(from[0], tgt[0], k), lerp(from[1], tgt[1], k), lerp(from[2], tgt[2], k)); await wait(18); } } });
RW.rw7 = M.rhythm({ word: "Row", chip: g => IC.beat(g), need: 6, period: 1.6,
  scene(ctx, g) { const R = rowerRig(g); return { R }; },
  render(ctx, ph, hits, n) { ctx.sc.R.stroke(((ph || 0) + .62) % 1); } });
register("rower", RW, makeSet("rower", "C", { en: "Row at a smooth, steady pace.", zh: "用平順穩定的速度划。",
  scene(ctx, g) { const R = rowerRig(g); return { R }; }, cycle(ctx, ph, pace) { ctx.sc.R.stroke(ph % 1); } }));

/* ======================= ELLIPTICAL ======================= */
function ellRig(g) {
  const E = {}; prop.floor(g, 352, 400); shadow(g, 210, 352, 160);
  prop.beam(g, 60, 344, 340, 344, 12, "#566078"); prop.beam(g, 312, 344, 296, 140, 16, "#566078");
  S("rect", { x: 262, y: 104, width: 76, height: 48, rx: 10, fill: "#2b2f3a", stroke: OL, "stroke-width": 4 }, g); S("rect", { x: 270, y: 112, width: 60, height: 22, rx: 4, fill: "#9be7c9" }, g);
  E.rail = prop.beam(g, 296, 168, 250, 176, 9, C.METAL);
  S("ellipse", { cx: 180, cy: 318, rx: 58, ry: 18, fill: "none", stroke: "rgba(29,36,51,.2)", "stroke-width": 4, "stroke-dasharray": "6 6" }, g);
  const mk = far => { const o = {}; o.arm = S("line", { stroke: far ? "#8e98ab" : C.METAL, "stroke-width": 9, "stroke-linecap": "round" }, g); o.link = S("line", { stroke: far ? "#6f7a90" : "#566078", "stroke-width": 10, "stroke-linecap": "round" }, g); o.ped = S("rect", { width: 52, height: 10, rx: 4, fill: far ? "#6f7a90" : "#2b2f3a", stroke: OL, "stroke-width": 3 }, g); return o; };
  E.far = mk(true); E.man = P(g, {}); E.near = mk(false);
  E.pedAt = a => [180 + Math.cos(a) * 58, 318 + Math.sin(a) * 18];
  E.place = (o, a) => { const p = E.pedAt(a); o.ped.setAttribute("x", p[0] - 26); o.ped.setAttribute("y", p[1] - 8); o.link.setAttribute("x1", p[0] + 20); o.link.setAttribute("y1", p[1] - 4); const top = [300, 214]; const hx = 272 + Math.cos(a) * 14; o.link.setAttribute("x2", 300); o.link.setAttribute("y2", 292); o.arm.setAttribute("x1", 300); o.arm.setAttribute("y1", 300); o.arm.setAttribute("x2", hx); o.arm.setAttribute("y2", 150); o.hand = [hx + 2, 160]; return p; };
  E.ride = (a, extra) => { const pn = E.place(E.near, a), pb = E.place(E.far, a + Math.PI); extra = extra || {};
    const hip = [176 + Math.cos(a) * 4, 214 + (extra.dy || 0)]; const pose = { x: hip[0], y: hip[1], f: 1, tor: 4, neck: 0 };
    pose.ln = legIK(hip, [pn[0] - 6, pn[1] - 12], 1); pose.lb = legIK(hip, [pb[0] - 6, pb[1] - 12], 1); pose.lnt = extra.heel || 0; pose.lbt = extra.heel || 0;
    const sh = [hip[0] + 4, hip[1] - 64]; const hn = extra.handN || E.near.hand, hb = extra.handB || E.far.hand;
    pose.an = armIK(sh, hn, 1); pose.ab = armIK(sh, hb, 1); Object.assign(pose, extra.pose || {}); E.man.set(pose); return pose; };
  E.ride(0.3);
  return E;
}
const EL = {};
EL.el1 = M.track({ word: "Down", chip: g => { S("rect", { x: -22, y: -6, width: 44, height: 12, rx: 4, fill: "#2b2f3a", stroke: OL, "stroke-width": 3 }, g); prop.arrow(g, 0, 20, "down", C.GOLD); },
  scene(ctx, g) { const E = ellRig(g); E.man.g.setAttribute("opacity", 0); ctx.a0 = -Math.PI / 2; return { E }; },
  path: ctx => { const pts = []; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + i / 20 * Math.PI; pts.push(ctx.sc.E.pedAt(a)); } return pts; },
  render(ctx, k) { const a = -Math.PI / 2 + k * Math.PI; ctx.sc.E.place(ctx.sc.E.near, a); ctx.sc.E.place(ctx.sc.E.far, a + Math.PI); } });
const ellCard = (which) => (g, w, h) => { const s = Math.min(w, h) / 280; const gg = S("g", { transform: `scale(${s}) translate(-200 -240)` }, g); const E = ellRig(gg);
  if (which === "hold") { E.man.set({ x: 120, y: 260, f: 1, ...K.POSE.stand, an: armIK([120, 196], [250, 176], 1), ab: [20, 30] }); S("circle", { cx: 250, cy: 176, r: 20, fill: "rgba(255,210,62,.4)", stroke: C.GOLD, "stroke-width": 6 }, gg); }
  else { E.ride(Math.PI / 2, { handN: [250, 176], handB: [256, 178] }); const p = E.man.pts.ankN; S("circle", { cx: p[0], cy: p[1], r: 22, fill: "rgba(255,210,62,.4)", stroke: C.GOLD, "stroke-width": 6 }, gg); } };
EL.el2 = M.order({ word: "On", chip: g => IC.hand(g),
  scene(ctx, g) { const E = ellRig(g); E.man.set({ x: 110, y: 258, f: 1, ...K.POSE.stand }); return { E }; },
  cards: [{ draw: ellCard("hold"), word: "Hold" }, { draw: ellCard("step"), word: "Step on" }],
  async onCard(ctx, n) { const E = ctx.sc.E; if (n === 1) E.man.set({ x: 120, y: 258, f: 1, ...K.POSE.stand, an: armIK([120, 194], [250, 176], 1), ab: [20, 30] }); else E.ride(Math.PI / 2, { handN: [250, 176], handB: [256, 178] }); } });
const consoleBig = (g) => { const m = S("g", {}, g); S("rect", { x: 40, y: 40, width: 320, height: 260, rx: 26, fill: "#2b2f3a", stroke: OL, "stroke-width": 5 }, m); S("rect", { x: 64, y: 62, width: 272, height: 86, rx: 10, fill: "#9be7c9", stroke: OL, "stroke-width": 3 }, m); return m; };
EL.el3 = M.console({ word: "Start", chip: g => roundIcon(g, C.GREEN, "play"),
  scene(ctx, g) { prop.wallBg(g, 400, 380); const m = consoleBig(g); ctx.disp = prop.label(m, 200, 118, "0:00", 40); return { m }; },
  buttons: [{ id: "qs", x: 130, y: 220, r: 40, draw: (f, x, y, r) => { S("circle", { cx: x, cy: y, r, fill: C.GREEN, stroke: OL, "stroke-width": 4 }, f); S("path", { d: `M${x - 10} ${y - 16} L${x + 16} ${y} L${x - 10} ${y + 16} Z`, fill: "#fff" }, f); } },
    { id: "stop", x: 222, y: 220, r: 30, draw: (f, x, y, r) => { S("circle", { cx: x, cy: y, r, fill: C.RED, stroke: OL, "stroke-width": 4 }, f); S("rect", { x: x - 11, y: y - 11, width: 22, height: 22, fill: "#fff" }, f); } },
    { id: "up", x: 300, y: 190, r: 24, draw: (f, x, y, r) => { S("circle", { cx: x, cy: y, r, fill: "#e8ecf3", stroke: OL, "stroke-width": 4 }, f); S("path", { d: `M${x - 10} ${y + 6} L${x} ${y - 8} L${x + 10} ${y + 6} Z`, fill: OL }, f); } },
    { id: "dn", x: 300, y: 252, r: 24, draw: (f, x, y, r) => { S("circle", { cx: x, cy: y, r, fill: "#e8ecf3", stroke: OL, "stroke-width": 4 }, f); S("path", { d: `M${x - 10} ${y - 6} L${x} ${y + 8} L${x + 10} ${y - 6} Z`, fill: OL }, f); } }],
  seq: ["qs"], onStep(ctx) { ctx.disp.textContent = "GO!"; sfx("success_ding"); } });
/* Stand tall: the candidates share the real rider's legs (feet on the pedals) and only differ in the arms / back, so the one to pick
   is the one with the hands on the handles at shoulder height. A dashed shoulder line is drawn so "at or below your shoulders" is visible. */
const EL4 = { word: "Tall", chip: g => personIcon(g, { x: 0, y: 6, ...K.POSE.stand, an: [40, 60], ab: [40, 60] }, .3), maxWrong: 3,
  scene(ctx, g) { const E = ellRig(g); const pz = E.ride(0.4); E.man.g.setAttribute("opacity", 0); ctx.E = E;
    S("line", { x1: 120, y1: 150, x2: 316, y2: 150, stroke: C.GOLD, "stroke-width": 3, "stroke-dasharray": "8 7", "stroke-linecap": "round", opacity: .9 }, g);
    EL4.base = Object.assign({}, pz); EL4.okArms = { an: pz.an, ab: pz.ab }; EL4.poses[0].pose = EL4.okArms; return { E }; },
  base: {},
  poses: [{ pose: {}, ok: true },
    { pose: { an: [175, 10], ab: [170, 10], neck: -10 }, ok: false }, { pose: { tor: 40, an: [60, 10], ab: [60, 10], neck: -30 }, ok: false }] };
EL.el4 = M.posepick(EL4);
EL.el5 = M.balance({ word: "Flat", chip: g => IC.foot(g), need: 3, band: .3,
  scene(ctx, g) { const E = ellRig(g); return { E }; },
  render(ctx, x, t) { ctx.sc.E.ride(t * 3, { heel: clamp(Math.abs(x), 0, 1) * -50 }); } });
EL.el6 = M.zone({ word: "Level", chip: g => IC.up(g), control: "arrows", mash: true, min: 1, max: 16, start: 1, lo: 4, hi: 6, step: 1,
  scene(ctx, g) { prop.wallBg(g, 400, 380); const m = consoleBig(g); ctx.disp = prop.label(m, 200, 122, "1", 52);
    const bars = []; for (let i = 0; i < 16; i++) bars.push(S("rect", { x: 70 + i * 16.5, y: 250 - i * 5, width: 12, height: 30 + i * 5, rx: 2, fill: "#566078" }, m));
    for (let i = 3; i < 6; i++) S("rect", { x: 68 + i * 16.5, y: 290, width: 16, height: 6, fill: C.GREEN }, m); return { bars }; },
  render(ctx, v) { ctx.disp.textContent = String(Math.round(v)); ctx.sc.bars.forEach((b, i) => b.setAttribute("fill", i < v ? (v > 6 ? C.RED : C.GOLD) : "#566078")); } });
EL.el7 = M.wait({ word: "Stop", chip: g => IC.stop(g), actDraw: g => IC.foot(g),
  scene(ctx, g) { const E = ellRig(g); ctx.spd = 1; ctx.a = 0; return { E }; },
  run(ctx, t, dt) { ctx.spd = Math.max(0, ctx.spd - dt * .28); ctx.a += dt * ctx.spd * 5; ctx.sc.E.ride(ctx.a); return ctx.spd <= 0; },
  onAct(ctx) { ctx.sc.E.man.set({ x: 100, y: 258, f: 1, ...K.POSE.stand }); } });
register("elliptical", EL, makeSet("elliptical", "C", { en: "Keep a smooth, steady pace.", zh: "保持順暢穩定的速度。",
  scene(ctx, g) { const E = ellRig(g); return { E }; }, cycle(ctx, ph) { ctx.sc.E.ride(ph * Math.PI * 2); } }));

/* ======================= JUMP ROPE ======================= */
function jumper(g, o) { o = o || {}; const J = {}; prop.floor(g, 352, 400); J.sh = shadow(g, 200, 352, 40);
  J.ropeB = S("path", { fill: "none", stroke: "#e0553a", "stroke-width": 5, "stroke-linecap": "round" }, g);
  J.man = P(g, {}); J.ropeN = S("path", { fill: "none", stroke: "#ff6a4e", "stroke-width": 5, "stroke-linejoin": "round", "stroke-linecap": "round" }, g);

  /* a: rope angle (0 = rope at feet, front view as side ellipse), jump h */
  J.set = (a, h, extra) => { extra = extra || {}; const hip = [200, 252 - h];
    const pose = { x: hip[0], y: hip[1], f: 1, tor: 0, neck: extra.neck || 0, ln: [h > 2 ? 6 : 0, h > 2 ? 14 : 4], lb: [h > 2 ? -2 : 0, h > 2 ? 14 : 4], lnt: h > 2 ? 30 : 0, lbt: h > 2 ? 30 : 0, an: extra.an || [16, 70], ab: extra.ab || [12, 70] };
    J.man.set(pose); const hn = J.man.pts.handN;
    const hb = J.man.pts.handB; const cx = 202, cy = hip[1] - 30;
    const E = t => [cx + Math.sin(t) * 64, cy + Math.cos(t) * 122];
    let d = `M${hn[0]} ${hn[1]}`; for (let i = 0; i <= 10; i++) { const q = E(a - .75 + i * .15); d += ` L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; } d += ` L${hb[0]} ${hb[1]}`;
    if (!J.trail) { J.trail = S("ellipse", { rx: 64, ry: 122, fill: "none", stroke: "rgba(255,106,78,.25)", "stroke-width": 3, "stroke-dasharray": "6 8" }, g); g.insertBefore(J.trail, J.ropeB); }
    J.trail.setAttribute("cx", cx); J.trail.setAttribute("cy", cy);
    const front = Math.sin(a) > 0;
    J.ropeN.setAttribute("d", front ? d : ""); J.ropeB.setAttribute("d", front ? "" : d);
    J.sh.setAttribute("rx", 40 - h * .4); return pose; };
  J.set(Math.PI, 0); return J; }
const JR = {};
const ropeCard = (len) => (g, w, h) => { const s = Math.min(w, h) / 230; const gg = S("g", { transform: `scale(${s}) translate(-200 -250)` }, g); const p = P(gg, {}); p.set({ x: 200, y: 270, f: 1, ...K.POSE.stand, an: [10, 160 - len * 1.1], ab: [6, 160 - len * 1.1] });
  const hy = 340 - len * 1.6; S("path", { d: `M210 360 Q250 ${hy + 40} 232 ${hy}`, stroke: "#ff6a4e", "stroke-width": 5, fill: "none" }, gg); S("rect", { x: 228, y: hy - 22, width: 8, height: 24, rx: 4, fill: "#2b2f3a" }, gg);
  prop.dashLine(gg, 150, 222, 260, 222, C.TEAL); };
JR.jr1 = M.pick({ word: "Length", chip: g => { prop.dashLine(g, -24, -10, 24, -10, C.TEAL); S("path", { d: "M-6 20 Q10 0 4 -14", stroke: "#ff6a4e", "stroke-width": 4, fill: "none" }, g); },
  scene(ctx, g) { prop.wallBg(g, 400, 380); const p = P(g, {}); p.set({ x: 200, y: 250, f: 1, ...K.POSE.stand }); prop.dashLine(g, 120, 202, 290, 202, C.TEAL); S("circle", { cx: 200, cy: 202, r: 12, fill: "rgba(62,224,194,.35)", stroke: C.TEAL, "stroke-width": 4, class: "mg2-target" }, g); return {}; },
  options: [{ draw: ropeCard(74), ok: true }, { draw: ropeCard(30), ok: false }, { draw: ropeCard(118), ok: false }] });
JR.jr2 = M.drag({ word: "Behind", chip: g => IC.foot(g),
  scene(ctx, g) { const J = jumper(g); J.ropeN.setAttribute("d", ""); J.ropeB.setAttribute("d", ""); return { J }; },
  items: [{ draw: g => S("path", { d: "M-6 -90 Q-40 -10 0 10 Q10 12 14 6", stroke: "#ff6a4e", "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, g), from: [90, 300], to: [172, 340], r: 26 }],
  onSnap(ctx) { ctx.sc.J.set(Math.PI * .9, 0); } });
JR.jr3 = M.spots({ word: "Elbows", chip: g => IC.hand(g),
  scene(ctx, g) { const J = jumper(g); J.set(Math.PI, 0); return { J }; },
  spots(ctx) { const p = ctx.sc.J.man.pts; return [p.elbN, p.handN]; } });
const circleCard = (big) => (g, w, h) => { const s = Math.min(w, h) / 240; const gg = S("g", { transform: `scale(${s}) translate(-200 -240)` }, g); const p = P(gg, {}); p.set({ x: 200, y: 270, f: 1, ...K.POSE.stand, an: big ? [100, 10] : [16, 70], ab: big ? [60, 10] : [12, 70] });
  const c = big ? p.pts.sh : p.pts.handN, r = big ? 62 : 16; S("circle", { cx: c[0], cy: c[1], r, fill: "none", stroke: big ? C.RED : C.GREEN, "stroke-width": 5, "stroke-dasharray": "10 6" }, gg); prop.arrow(gg, c[0] + r, c[1], "down", big ? C.RED : C.GREEN); };
JR.jr4 = M.pick({ word: "Wrists", big: true, chip: g => { S("circle", { r: 14, fill: "none", stroke: C.GREEN, "stroke-width": 4, "stroke-dasharray": "6 4" }, g); IC.hand(S("g", { transform: "scale(.6)" }, g)); },
  options: [{ draw: circleCard(false), ok: true }, { draw: circleCard(true), ok: false }] });
JR.jr5 = M.rhythm({ word: "Jump", chip: g => IC.foot(g), need: 8, period: .7,
  scene(ctx, g) { const J = jumper(g); S("rect", { x: 150, y: 312, width: 100, height: 26, fill: "rgba(62,201,138,.18)", stroke: C.GREEN, "stroke-width": 2, "stroke-dasharray": "5 4" }, g); return { J }; },
  render(ctx, ph) { ph = ph || 0; const a = ph * Math.PI * 2 + Math.PI; const h = Math.max(0, Math.sin((ph - .85) * Math.PI * 3.3)) * 18 * (ph > .82 || ph < .12 ? 1 : 0); ctx.sc.J.set(a, h); } });
JR.jr6 = M.posepick({ word: "Look", chip: g => IC.eye(g),
  scene(ctx, g) { const J = jumper(g); J.set(Math.PI, 0); J.man.g.setAttribute("opacity", .25); return { J }; },
  base: { x: 200, y: 252, f: 1, tor: 0, ln: [0, 4], lb: [0, 4], an: [16, 70], ab: [12, 70] },
  poses: [{ pose: { neck: 0 }, ok: true, mark: g => prop.dashLine(g, 214, 140, 330, 140, C.GREEN) }, { pose: { neck: 40 }, ok: false, mark: g => prop.dashLine(g, 214, 150, 270, 340, C.RED) }, { pose: { neck: -35 }, ok: false, mark: g => prop.dashLine(g, 214, 130, 310, 40, C.RED) }] });
register("jumprope", JR, makeSet("jumprope", "C", { en: "Jump at a steady pace.", zh: "用穩定的節奏跳。",
  scene(ctx, g) { const J = jumper(g); return { J }; }, cycle(ctx, ph) { const p = ph % 1; ctx.sc.J.set(p * Math.PI * 2 + Math.PI, p > .85 || p < .1 ? 14 : 0); } }));

/* ======================= BATTLE ROPES ======================= */
function ropesRig(g, o) { o = o || {}; const R = {}; prop.floor(g, 352, 400); shadow(g, 140, 352, 40);
  S("rect", { x: 352, y: 300, width: 26, height: 54, rx: 6, fill: "#566078", stroke: OL, "stroke-width": 4 }, g); S("circle", { cx: 365, cy: 330, r: 9, fill: C.GOLD, stroke: OL, "stroke-width": 3 }, g);
  R.rB = S("path", { fill: "none", stroke: "#2b2f3a", "stroke-width": 9, "stroke-linecap": "round" }, g);
  R.man = P(g, {}); R.rN = S("path", { fill: "none", stroke: "#3a4252", "stroke-width": 10, "stroke-linecap": "round" }, g);
  R.x = o.x ?? 110;
  R.wave = (amp, ph, slack, which) => { const hn = R.man.pts.handN, hb = R.man.pts.handB; const end = [362, 330];
    const mk = (h, a, p) => { let d = `M${h[0]} ${h[1]}`; for (let i = 1; i <= 24; i++) { const k = i / 24; const x = lerp(h[0], end[0], k), y = lerp(h[1], end[1], k) + Math.sin(k * Math.PI) * slack + Math.sin(k * 14 - p) * a * (1 - k * .7); d += ` L${x} ${y}`; } return d; };
    R.rN.setAttribute("d", mk(hn, amp[0], ph)); R.rB.setAttribute("d", mk(hb, amp[1], ph + (which || 0))); };
  R.stance = (x, armN, armB, extra) => { R.x = x; const pose = Object.assign({ x, y: 266, f: 1, tor: 24, neck: -18, ln: [42, 72], lb: [28, 60], lnt: 0, lbt: 0, an: [56 + armN, 40], ab: [56 + armB, 40] }, extra || {}); R.man.set(pose); return pose; };
  R.stance(R.x, 0, 0); R.wave([0, 0], 0, 10); return R; }
const BR = {};
BR.br1 = M.zone({ word: "Slack", chip: g => S("path", { d: "M-26 -6 Q0 16 26 -6", stroke: OL, "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, g),
  control: "drag", axis: "x", min: 40, max: 200, start: 190, lo: 72, hi: 92, words: ["Too far…", "Just right!", "Too close…"],
  scene(ctx, g) { const R = ropesRig(g, { x: 190 }); return { R }; },
  render(ctx, v) { const R = ctx.sc.R; R.stance(v, 0, 0, { tor: 4, neck: 0, ln: [0, 4], lb: [0, 4], y: 252, an: [40, 30], ab: [36, 30] }); const dist = 362 - (v + 40); const slack = clamp((262 - dist) * .55, -2, 60); R.wave([0, 0], 0, slack); },
  knob: (ctx, v) => [v, 380 - 30] });
BR.br2 = M.spots({ word: "Ready", chip: g => personIcon(g, { x: 0, y: 6, tor: 24, ln: [42, 72], lb: [28, 60], an: [56, 40], ab: [56, 40] }, .3),
  scene(ctx, g) { const R = ropesRig(g); R.wave([0, 0], 0, 14); return { R }; },
  spots(ctx) { const p = ctx.sc.R.man.pts; return [p.toeN, p.kneeN, p.backLow]; } });
BR.br3 = M.hold({ word: "Grip", chip: g => IC.hand(g), mode: "fill", rate: .5, back: .6,
  scene(ctx, g) { const R = ropesRig(g); R.wave([0, 0], 0, 14); ctx.glow = S("circle", { cx: R.man.pts.handN[0], cy: R.man.pts.handN[1], r: 18, fill: "none", stroke: C.GOLD, "stroke-width": 0 }, g); return { R }; },
  render(ctx, k, holding) { ctx.glow.setAttribute("stroke-width", holding ? 3 + k * 6 : 0); } });
BR.br4 = M.rhythm({ word: "Waves", chip: g => IC.wave(g), lr: true, need: 10, period: .6,
  scene(ctx, g) { const R = ropesRig(g); ctx.amp = [0, 0]; ctx.ph = 0; return { R }; },
  render(ctx, ph, hits, n) { const R = ctx.sc.R; const side = (n || 0) % 2; ctx.ph = (ctx.ph || 0) + .25; const up = Math.sin((ph || 0) * Math.PI); R.stance(R.x, side ? 30 * up : -10 * up, side ? -10 * up : 30 * up); R.wave([10 + Math.min(14, hits) , 10 + Math.min(14, hits)], ctx.ph, 14, Math.PI); } });
BR.br5 = M.rhythm({ word: "Both", chip: g => { IC.wave(S("g", { transform: "translate(0 -8)" }, g)); IC.wave(S("g", { transform: "translate(0 10)" }, g)); }, need: 8, period: .6,
  scene(ctx, g) { const R = ropesRig(g); ctx.ph = 0; return { R }; },
  render(ctx, ph, hits) { const R = ctx.sc.R; ctx.ph = (ctx.ph || 0) + .25; const up = Math.sin((ph || 0) * Math.PI); R.stance(R.x, 30 * up, 30 * up); R.wave([12 + Math.min(14, hits || 0), 12 + Math.min(14, hits || 0)], ctx.ph, 14, 0); } });
BR.br6 = M.pick({ word: "Rest", chip: g => { IC.wave(S("g", { transform: "translate(-10 0) scale(.6)" }, g)); IC.rest(S("g", { transform: "translate(14 0) scale(.6)" }, g)); },
  options: [{ draw: g => { IC.wave(S("g", { transform: "translate(-22 -6) scale(.8)" }, g)); prop.label(g, -22, 30, "×10", 18); IC.rest(S("g", { transform: "translate(26 0) scale(.9)" }, g)); }, ok: true },
    { draw: g => { const p = personIcon(g, { x: 0, y: 10, tor: 70, neck: 30, ln: [-60, 100], lb: [-40, 90], an: [80, 10], ab: [60, 10], sweat: true }, .3); prop.label(g, 30, -20, "∞", 30); }, ok: false }] });
register("ropes", BR, makeSet("ropes", "C", { en: "Make steady waves.", zh: "做出穩定的波浪。",
  scene(ctx, g) { const R = ropesRig(g); return { R }; }, cycle(ctx, ph, pace) { const R = ctx.sc.R; const up = Math.sin(ph * Math.PI * 2); R.stance(R.x, 30 * up, -30 * up); R.wave([6 + pace * 18, 6 + pace * 18], ph * 8, 14, Math.PI); } }));

function roundIcon(g, col, kind) { S("circle", { r: 24, fill: col, stroke: OL, "stroke-width": 3.5 }, g); if (kind === "play") S("path", { d: "M-8 -12 L12 0 L-8 12 Z", fill: "#fff" }, g); }

Mini2.cardioKit = { bike, rider, rowerRig, ellRig, jumper, ropesRig, roundIcon };
})();
