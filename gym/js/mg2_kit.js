/* Mini-games v2 kit: drawn side-view person, gym props, icons, and the P-mechanics (P1-P14) as configurable games.
   Machine files (mg2_cardio.js, mg2_stack.js, mg2_free.js) describe each step with a scene + one mechanic. */
(function () {
const { S, H, wait, clamp, lerp, drawHand, OL, sfx } = Mini2.util;
const rad = d => d * Math.PI / 180;
const SKIN = "#d09a74", SHIRT = "#3d7be0", SHORTS = "#263252", HAIR = "#3a2a20", SHOE = "#e9edf3";
const GREEN = "#3ec98a", RED = "#ff5a4e", GOLD = "#ffd23e", TEAL = "#3ee0c2", METAL = "#c9d1de", DARK = "#2b2f3a", PAD = "#39414f";

/* ---------------- drawn person (side view) ----------------
   pose: { x, y (hip), f (1 faces right, -1 left), tor (deg from vertical, + leans toward f), neck (deg),
           ln/lb: [thigh deg from down (+forward), knee bend], an/ab: [upper arm deg from down (+forward), elbow bend (+ forearm forward/up)] }
   n = near side (drawn in front), b = far side. */
const L = { tor: 64, th: 48, sh: 46, ft: 19, ua: 36, fa: 32, head: 17 };
function person(parent, opt) {
  opt = opt || {};
  const sc = opt.s || 1, skin = opt.skin || SKIN, shirt = opt.shirt || SHIRT, shorts = opt.shorts || SHORTS;
  const g = S("g", { class: "mg2-person" }, parent);
  const mkLimb = (w, col, far) => ({ o: S("path", { stroke: OL, "stroke-width": w + 6, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" }, g),
    s: S("path", { stroke: far ? shade(col) : col, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" }, g) });
  const armB = mkLimb(13, skin, true), legB = mkLimb(16, skin, true);
  const shoeB = S("path", { fill: shade(SHOE), stroke: OL, "stroke-width": 3, "stroke-linejoin": "round" }, g);
  const shortsB = mkLimb(22, shorts, true);
  const torso = mkLimb(38, shirt);
  const shortsTop = mkLimb(30, shorts);
  const legN = mkLimb(16, skin), shortsN = mkLimb(22, shorts);
  const shoeN = S("path", { fill: SHOE, stroke: OL, "stroke-width": 3, "stroke-linejoin": "round" }, g);
  const headG = S("g", {}, g);
  S("rect", { x: -6, y: 8, width: 12, height: 14, fill: skin, stroke: OL, "stroke-width": 3 }, headG); // neck
  S("circle", { cx: 0, cy: 0, r: L.head, fill: skin, stroke: OL, "stroke-width": 3.5 }, headG);
  S("path", { d: `M${-L.head - 1} 2 C${-L.head - 3} -14 -6 -${L.head + 6} 6 -${L.head + 2} C14 -${L.head} ${L.head + 2} -10 ${L.head + 1} -4 C8 -8 -2 -6 -6 2 Z`, fill: HAIR, stroke: OL, "stroke-width": 3, "stroke-linejoin": "round" }, headG);
  S("ellipse", { cx: -4, cy: 2, rx: 4, ry: 5.5, fill: skin, stroke: OL, "stroke-width": 2.5 }, headG); // ear
  const eye = S("ellipse", { cx: 9, cy: -1, rx: 2.4, ry: 3, fill: OL }, headG);
  const mouth = S("path", { d: "M8 9 Q12 11 15 8", stroke: OL, "stroke-width": 2.4, fill: "none", "stroke-linecap": "round" }, headG);
  const sweat = S("path", { d: "M-14 -16 Q-10 -10 -14 -7 Q-18 -10 -14 -16 Z", fill: "#8fd3ff", stroke: OL, "stroke-width": 1.5, opacity: 0 }, headG);
  const armN = mkLimb(13, skin);
  const sleeveN = mkLimb(18, shirt), sleeveB = null;
  const hands = { n: S("circle", { r: 8, fill: skin, stroke: OL, "stroke-width": 3 }, g), b: null };
  hands.b = S("circle", { r: 7.5, fill: shade(skin), stroke: OL, "stroke-width": 3 }, g); g.insertBefore(hands.b, legB.o);
  // far arm sleeve sits behind the torso
  const sleeveFar = mkLimb(18, shade(shirt), true); g.insertBefore(sleeveFar.o, shoeB); g.insertBefore(sleeveFar.s, shoeB);
  const P = { g, pts: {}, pose: null, mouthOpen: 0,
    set(p) {
      this.pose = p;
      const f = p.f || 1, x = p.x, y = p.y, sc2 = (p.s || sc);
      const V = a => [Math.sin(rad(a)) * f, Math.cos(rad(a))];
      const add = (a, v, l) => [a[0] + v[0] * l * sc2, a[1] + v[1] * l * sc2];
      const up = [Math.sin(rad(p.tor || 0)) * f, -Math.cos(rad(p.tor || 0))];
      const hip = [x, y];
      const neck = add(hip, up, L.tor), sh = add(hip, up, L.tor - 8);
      const leg = (k) => { const [th, kn] = p[k] || [0, 0]; const knee = add(hip, V(th), L.th); const sa = th - kn; const ank = add(knee, V(sa), L.sh); const toe = add(ank, V(sa + 90 - (p[k + "t"] || 0)), L.ft); return { knee, ank, toe, sa }; };
      const arm = (k) => { const [ua, el] = p[k] || [10, 20]; const elb = add(sh, V(ua), L.ua); const hand = add(elb, V(ua + el), L.fa); return { elb, hand }; };
      const ln = leg("ln"), lb = leg("lb"), an = arm("an"), ab = arm("ab");
      const d = (pts) => "M" + pts.map(q => q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" L");
      const setL = (o, pts) => { o.o.setAttribute("d", d(pts)); o.s.setAttribute("d", d(pts)); };
      setL(legB, [hip, lb.knee, lb.ank]); setL(legN, [hip, ln.knee, ln.ank]);
      const mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
      setL(shortsB, [hip, mid(hip, lb.knee, .62)]); setL(shortsN, [hip, mid(hip, ln.knee, .62)]);
      setL(torso, [mid(hip, neck, .1), mid(hip, neck, .86)]);
      setL(shortsTop, [hip, mid(hip, neck, .12)]);
      setL(armB, [sh, ab.elb, ab.hand]); setL(armN, [sh, an.elb, an.hand]);
      setL(sleeveN, [sh, mid(sh, an.elb, .45)]); setL(sleeveFar, [sh, mid(sh, ab.elb, .45)]);
      const shoe = (path, l) => { const a = l.ank, t = l.toe; const nx = t[0] - a[0], ny = t[1] - a[1]; const len = Math.hypot(nx, ny) || 1; const px = -ny / len * 7 * sc2, py = nx / len * 7 * sc2;
        path.setAttribute("d", `M${a[0] - nx * .35 - px} ${a[1] - ny * .35 - py} L${t[0] + nx * .2 - px * .6} ${t[1] + ny * .2 - py * .6} Q${t[0] + nx * .28 + px} ${t[1] + ny * .28 + py} ${t[0] - px * 0 + px} ${t[1] + py} L${a[0] - nx * .35 + px * 1.1} ${a[1] - ny * .35 + py * 1.1} Z`); };
      shoe(shoeB, lb); shoe(shoeN, ln);
      hands.n.setAttribute("cx", an.hand[0]); hands.n.setAttribute("cy", an.hand[1]);
      hands.b.setAttribute("cx", ab.hand[0]); hands.b.setAttribute("cy", ab.hand[1]);
      const ha = (p.tor || 0) + (p.neck || 0);
      const hc = add(neck, [Math.sin(rad(ha)) * f, -Math.cos(rad(ha))], L.head + 4);
      headG.setAttribute("transform", `translate(${hc[0]} ${hc[1]}) rotate(${ha * f}) scale(${f * sc2} ${sc2})`);
      mouth.setAttribute("d", this.mouthOpen > 0.1 ? `M8 8 Q12 ${10 + this.mouthOpen * 6} 15 7 Q12 9 8 8 Z` : (p.smile ? "M7 8 Q12 13 16 7" : "M8 9 Q12 11 15 8"));
      mouth.setAttribute("fill", this.mouthOpen > 0.1 ? "#7a2130" : "none");
      sweat.setAttribute("opacity", p.sweat ? 1 : 0);
      this.pts = { hip, neck, sh, head: hc, kneeN: ln.knee, kneeB: lb.knee, ankN: ln.ank, ankB: lb.ank, toeN: ln.toe, toeB: lb.toe, elbN: an.elb, elbB: ab.elb, handN: an.hand, handB: ab.hand,
        chest: mid(hip, neck, .7), belly: mid(hip, neck, .3), back: add(mid(hip, neck, .55), [-up[1] * -1 * 0 - Math.cos(rad(p.tor || 0)) * f, -Math.sin(rad(p.tor || 0))], 20 * sc2), heelN: ln.ank };
      // a point on the back surface of the torso
      const bx = -Math.cos(rad(p.tor || 0)) * f, by = -Math.sin(rad(p.tor || 0));
      this.pts.back = [this.pts.chest[0] + bx * 19 * sc2 * -1 * -1, this.pts.chest[1] + by * 19 * sc2];
      this.pts.backLow = [this.pts.belly[0] + bx * 19 * sc2, this.pts.belly[1] + by * 19 * sc2];
      this.pts.front = [this.pts.chest[0] - bx * 19 * sc2, this.pts.chest[1] - by * 19 * sc2];
      return this;
    }
  };
  if (opt.pose) P.set(opt.pose);
  return P;
}
function shade(hex) { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) * .78, gg = ((n >> 8) & 255) * .78, b = (n & 255) * .78; return `rgb(${r | 0},${gg | 0},${b | 0})`; }
/* two-bone IK in the person's angle convention (deg from straight down, + toward facing f).
   bend +1: middle joint toward +f (knee forward); -1: toward -f (elbow back). Returns [first, bend]. */
function ik(p0, p1, L1, L2, f, bendSign, s) {
  s = s || 1; L1 *= s; L2 *= s;
  const dx = (p1[0] - p0[0]) * (f || 1), dy = p1[1] - p0[1];
  const d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + .01, L1 + L2 - .01);
  const a = Math.atan2(dx, dy) * 180 / Math.PI;
  const al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)) * 180 / Math.PI;
  const first = a + (bendSign || 1) * al;
  const mx = Math.sin(rad(first)) * L1, my = Math.cos(rad(first)) * L1;
  const sa = Math.atan2(dx - mx, dy - my) * 180 / Math.PI;
  return [first, first - sa];
}
const legIK = (hip, ank, f, s) => ik(hip, ank, L.th, L.sh, f, 1, s);
const armIK = (sh, hand, f, s, sign) => { const r = ik(sh, hand, L.ua, L.fa, f, sign || -1, s); return [r[0], -r[1]]; };
/* blend two poses */
function mixPose(a, b, k) {
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[key] ?? b[key], vb = b[key] ?? a[key];
    if (Array.isArray(va)) o[key] = va.map((v, i) => lerp(v, vb[i], k));
    else if (typeof va === "number" && key !== "f") o[key] = lerp(va, vb, k);
    else o[key] = k < .5 ? va : vb;
  }
  return o;
}
const POSE = {
  stand: { tor: 0, neck: 0, ln: [0, 0], lb: [0, 0], an: [8, 12], ab: [-6, 12] },
  sit: { tor: 0, neck: 0, ln: [-90, 90], lb: [-90, 90], an: [10, 40], ab: [6, 40] },
  sitBack: { tor: -6, neck: 4, ln: [-88, 86], lb: [-88, 86], an: [10, 40], ab: [6, 40] },
};

/* ---------------- props ---------------- */
const prop = {
  floor(g, y, W) { S("rect", { x: -50, y, width: (W || 400) + 100, height: 200, fill: "#e8d3b0" }, g); S("rect", { x: -50, y, width: (W || 400) + 100, height: 6, fill: "#c9ad82" }, g); },
  wallBg(g, W, Hh, col) { S("rect", { x: -200, y: -200, width: W + 400, height: Hh + 400, fill: col || "#fff4e2" }, g); },
  stack(g, x, y, n, opts) { // weight stack, top plate at y; returns pin holes
    opts = opts || {}; const w = opts.w || 64, ph = opts.ph || 14;
    S("rect", { x: x - w / 2 - 10, y: y - 30, width: 8, height: n * ph + 60, fill: METAL, stroke: OL, "stroke-width": 3 }, g);
    S("rect", { x: x + w / 2 + 2, y: y - 30, width: 8, height: n * ph + 60, fill: METAL, stroke: OL, "stroke-width": 3 }, g);
    const plates = [], holes = [];
    for (let i = 0; i < n; i++) {
      const py = y + i * ph;
      plates.push(S("rect", { x: x - w / 2, y: py, width: w, height: ph - 2, rx: 3, fill: i < (opts.light || 3) ? "#7fe0b0" : i < (opts.mid || 6) ? "#ffd27a" : "#ff9a8a", stroke: OL, "stroke-width": 2.5 }, g));
      S("circle", { cx: x + w / 2 - 10, cy: py + ph / 2 - 1, r: 3, fill: OL }, g);
      holes.push([x + w / 2 - 10, py + ph / 2 - 1]);
    }
    return { holes, plates };
  },
  pin(g, x, y) { const p = S("g", {}, g); S("rect", { x: -2, y: -4, width: 30, height: 8, rx: 4, fill: METAL, stroke: OL, "stroke-width": 2.5 }, p); S("circle", { cx: 32, cy: 0, r: 9, fill: RED, stroke: OL, "stroke-width": 3 }, p); p.setAttribute("transform", `translate(${x} ${y})`); return p; },
  dumbbell(g, x, y, s, col) { const d = S("g", { transform: `translate(${x} ${y}) scale(${s || 1})` }, g); S("rect", { x: -22, y: -4, width: 44, height: 8, rx: 3, fill: METAL, stroke: OL, "stroke-width": 2.5 }, d);
    [-1, 1].forEach(k => S("rect", { x: k * 22 - 8, y: -13, width: 16, height: 26, rx: 5, fill: col || "#5a6478", stroke: OL, "stroke-width": 3 }, d)); return d; },
  kettlebell(g, x, y, s, col) { const d = S("g", { transform: `translate(${x} ${y}) scale(${s || 1})` }, g); S("path", { d: "M-12 -18 C-12 -34 12 -34 12 -18", fill: "none", stroke: OL, "stroke-width": 9 }, d); S("path", { d: "M-12 -18 C-12 -34 12 -34 12 -18", fill: "none", stroke: "#5a6478", "stroke-width": 4 }, d);
    S("circle", { cx: 0, cy: 0, r: 20, fill: col || "#5a6478", stroke: OL, "stroke-width": 3.5 }, d); S("path", { d: "M-9 -8 Q-4 -13 2 -12", stroke: "#fff", "stroke-width": 3, fill: "none", opacity: .5, "stroke-linecap": "round" }, d); return d; },
  ball(g, x, y, r, col) { const d = S("g", { transform: `translate(${x} ${y})` }, g); S("circle", { r: r || 20, fill: col || "#e0553a", stroke: OL, "stroke-width": 3.5 }, d); S("path", { d: `M${-(r || 20)} 0 Q0 ${(r || 20) * .5} ${(r || 20)} 0`, stroke: OL, "stroke-width": 2, fill: "none" }, d); return d; },
  arrow(g, x, y, dir, col) { const a = S("path", { d: dir === "up" ? "M-12 8 L0 -10 L12 8 Z" : dir === "down" ? "M-12 -8 L0 10 L12 -8 Z" : dir === "left" ? "M8 -12 L-10 0 L8 12 Z" : "M-8 -12 L10 0 L-8 12 Z", fill: col || GOLD, stroke: OL, "stroke-width": 3, transform: `translate(${x} ${y})` }, g); return a; },
  ring(g, x, y, r) { return S("circle", { cx: x, cy: y, r: r || 22, fill: "rgba(62,224,194,.22)", stroke: TEAL, "stroke-width": 4, "stroke-dasharray": "7 6", class: "mg2-target" }, g); },
  dashLine(g, x1, y1, x2, y2, col) { return S("line", { x1, y1, x2, y2, stroke: col || TEAL, "stroke-width": 4, "stroke-dasharray": "8 7", "stroke-linecap": "round" }, g); },
  label(g, x, y, t, size, col) { const n = S("text", { x, y, "text-anchor": "middle", "font-size": size || 16, "font-weight": 900, fill: col || OL }, g); n.textContent = t; return n; },
  pad(g, x, y, w, h, rot) { return S("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: Math.min(w, h) / 2, fill: PAD, stroke: OL, "stroke-width": 3.5, transform: rot ? `rotate(${rot} ${x} ${y})` : "" }, g); },
  beam(g, x1, y1, x2, y2, w, col) { S("line", { x1, y1, x2, y2, stroke: OL, "stroke-width": (w || 12) + 6, "stroke-linecap": "round" }, g); return S("line", { x1, y1, x2, y2, stroke: col || "#566078", "stroke-width": w || 12, "stroke-linecap": "round" }, g); },
};
/* ---------------- icons (for bubble chips, cards, listen thumbs; drawn in a -32..32 box) ---------------- */
const IC = {
  feather(g) { S("path", { d: "M-14 18 C-10 -4 4 -20 20 -22 C18 -6 6 10 -14 18 Z", fill: "#fff", stroke: OL, "stroke-width": 3 }, g); S("path", { d: "M-14 18 L10 -8", stroke: OL, "stroke-width": 2.5 }, g); },
  anvil(g) { S("path", { d: "M-22 -10 L22 -10 L16 0 L8 2 L10 14 L-10 14 L-8 2 L-20 -2 Z", fill: "#5a6478", stroke: OL, "stroke-width": 3, "stroke-linejoin": "round" }, g); },
  light(g) { prop.dumbbell(g, 0, 4, .7, "#7fe0b0"); IC.feather(S("g", { transform: "translate(14 -16) scale(.45)" }, g)); },
  heavy(g) { prop.dumbbell(g, 0, 4, 1.05, "#ff9a8a"); IC.anvil(S("g", { transform: "translate(14 -18) scale(.45)" }, g)); },
  medium(g) { prop.dumbbell(g, 0, 4, .88, "#ffd27a"); },
  pin(g) { prop.pin(g, -18, 0); },
  up(g) { S("rect", { x: -22, y: -20, width: 44, height: 40, rx: 10, fill: "#e8ecf3", stroke: OL, "stroke-width": 3.5 }, g); S("path", { d: "M-12 8 L0 -8 L12 8 Z", fill: OL }, g); },
  down(g) { S("rect", { x: -22, y: -20, width: 44, height: 40, rx: 10, fill: "#e8ecf3", stroke: OL, "stroke-width": 3.5 }, g); S("path", { d: "M-12 -8 L0 8 L12 -8 Z", fill: OL }, g); },
  check(g) { S("circle", { r: 24, fill: GREEN, stroke: OL, "stroke-width": 3.5 }, g); S("path", { d: "M-11 0 L-3 9 L12 -9", stroke: "#fff", "stroke-width": 6, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, g); },
  cross(g) { S("circle", { r: 24, fill: RED, stroke: OL, "stroke-width": 3.5 }, g); S("path", { d: "M-9 -9 L9 9 M9 -9 L-9 9", stroke: "#fff", "stroke-width": 6, "stroke-linecap": "round" }, g); },
  stop(g) { S("path", { d: "M-10 -24 L10 -24 L24 -10 L24 10 L10 24 L-10 24 L-24 10 L-24 -10 Z", fill: RED, stroke: OL, "stroke-width": 3.5 }, g); drawHand(S("g", { transform: "translate(0 14) scale(.62)" }, g), "open", 4, "#fff"); },
  eye(g) { S("path", { d: "M-24 0 Q0 -20 24 0 Q0 20 -24 0 Z", fill: "#fff", stroke: OL, "stroke-width": 3.5 }, g); S("circle", { r: 8, fill: "#3d7be0", stroke: OL, "stroke-width": 2.5 }, g); S("circle", { r: 3.5, fill: OL }, g); },
  breathOut(g) { S("circle", { cx: -10, cy: 0, r: 15, fill: SKIN, stroke: OL, "stroke-width": 3 }, g); S("path", { d: "M6 -6 Q14 -8 22 -4 M6 2 Q16 2 26 6 M6 9 Q14 12 20 16", stroke: "#8fd3ff", "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g); },
  breathIn(g) { S("circle", { cx: -10, cy: 0, r: 15, fill: SKIN, stroke: OL, "stroke-width": 3 }, g); S("path", { d: "M26 -4 L10 -2 M26 6 L10 3", stroke: "#8fd3ff", "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, g); prop.arrow(g, 10, 0, "left", "#8fd3ff"); },
  slow(g) { S("ellipse", { cx: 0, cy: 6, rx: 22, ry: 13, fill: "#8fd36b", stroke: OL, "stroke-width": 3 }, g); S("path", { d: "M-6 -4 C-6 -18 14 -18 14 -4 Z", fill: "#c98a4a", stroke: OL, "stroke-width": 3 }, g); S("circle", { cx: 22, cy: 2, r: 6, fill: "#8fd36b", stroke: OL, "stroke-width": 2.5 }, g); },
  clock(g) { S("circle", { r: 24, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, g); S("path", { d: "M0 0 L0 -15 M0 0 L10 6", stroke: OL, "stroke-width": 4, "stroke-linecap": "round" }, g); },
  hand(g) { drawHand(S("g", { transform: "translate(0 18) scale(1.15)" }, g), "open", 4); },
  foot(g) { S("path", { d: "M-18 10 C-18 -6 -8 -20 4 -20 C14 -20 18 -10 16 0 L22 8 C24 14 18 18 10 18 L-12 18 Z", fill: SHOE, stroke: OL, "stroke-width": 3 }, g); S("path", { d: "M-18 12 L20 12", stroke: RED, "stroke-width": 4 }, g); },
  seat(g) { S("rect", { x: -24, y: -6, width: 48, height: 14, rx: 7, fill: PAD, stroke: OL, "stroke-width": 3 }, g); S("rect", { x: -4, y: 8, width: 8, height: 18, fill: METAL, stroke: OL, "stroke-width": 2.5 }, g); prop.arrow(g, 0, -20, "up", GOLD); },
  ear(g) { S("circle", { r: 26, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, g); S("path", { d: "M-12 -8 L-4 -8 L6 -16 L6 16 L-4 8 L-12 8 Z", fill: OL }, g); S("path", { d: "M12 -8 Q18 0 12 8 M16 -14 Q26 0 16 14", stroke: OL, "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, g); },
  star(g) { S("path", { d: "M0 -24 L7 -8 L24 -7 L11 4 L15 21 L0 12 L-15 21 L-11 4 L-24 -7 L-7 -8 Z", fill: GOLD, stroke: OL, "stroke-width": 3.5, "stroke-linejoin": "round" }, g); },
  rest(g) { S("path", { d: "M-20 14 Q0 -2 20 14 Z", fill: "#8fd3ff", stroke: OL, "stroke-width": 3 }, g); prop.label(g, 8, -6, "z", 18); prop.label(g, 18, -16, "z", 13); },
  lock(g) { S("rect", { x: -16, y: -4, width: 32, height: 26, rx: 5, fill: GOLD, stroke: OL, "stroke-width": 3.5 }, g); S("path", { d: "M-10 -4 L-10 -12 C-10 -26 10 -26 10 -12 L10 -4", fill: "none", stroke: OL, "stroke-width": 4.5 }, g); },
  wave(g) { S("path", { d: "M-26 0 Q-19 -14 -13 0 T0 0 T13 0 T26 0", stroke: "#3d7be0", "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, g); },
  beat(g) { S("circle", { r: 22, fill: "none", stroke: GOLD, "stroke-width": 5 }, g); S("circle", { r: 9, fill: GOLD, stroke: OL, "stroke-width": 3 }, g); },
};
/* mini person thumbnail */
function personIcon(g, pose, s) { const P = person(S("g", { transform: `scale(${s || .28})` }, g), {}); P.set(Object.assign({ x: 0, y: 0, f: 1 }, pose)); return P; }

/* ---------------- stage layout ---------------- */
function layout(ctx, wW, wH) {
  // world (scene) box wW x wH; controls area under it (portrait) or right of it (landscape)
  wW = wW || 400; wH = wH || 380;
  const land = ctx.land;
  const W = land ? wW + 230 : wW, Hh = land ? Math.max(wH, 380) : wH + 150;
  const svg = ctx.svg(W, Hh);
  const bg = S("g", {}, svg);
  const world = S("g", { transform: land ? `translate(0 ${(Hh - wH) / 2})` : "" }, svg);
  const ctrl = S("g", { transform: land ? `translate(${wW} 0)` : `translate(0 ${wH})` }, svg);
  const cbox = land ? { w: 230, h: Hh } : { w: wW, h: 150 };
  const fx = S("g", { "pointer-events": "none" }, svg);
  const wo = land ? [0, (Hh - wH) / 2] : [0, 0], co = land ? [wW, 0] : [0, wH];
  ctx.L = { svg, bg, world, ctrl, cbox, fx, W, H: Hh, wW, wH, wo, co };
  ctx.wpt = e => { const p = ctx.toSvg(e); return [p.x - wo[0], p.y - wo[1]]; };
  ctx.cpt = e => { const p = ctx.toSvg(e); return [p.x - co[0], p.y - co[1]]; };
  ctx.W2S = (x, y) => [x + wo[0], y + wo[1]];     // world -> svg root
  ctx.C2S = (x, y) => [x + co[0], y + co[1]];     // ctrl -> svg root
  S("rect", { x: 0, y: 0, width: W, height: Hh, fill: "#fff4e2" }, bg);
  if (land) S("rect", { x: wW, y: 0, width: 230, height: Hh, fill: "#f6e6c8" }, bg); else S("rect", { x: 0, y: wH, width: wW, height: 150, fill: "#f6e6c8" }, bg);
  return ctx.L;
}
/* a pressable drawn button inside parent */
function button(parent, x, y, r, draw, onPress, cls) {
  const b = S("g", { class: "mg2-btn " + (cls || "") }, parent);
  S("circle", { cx: x, cy: y, r: r + 12, fill: "transparent" }, b);
  const face = S("g", { class: "face", style: `transform-origin:${x}px ${y}px` }, b);
  draw(face, x, y, r);
  b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); face.classList.remove("press"); void face.getBBox(); face.classList.add("press"); onPress && onPress(e); });
  b.cx = x; b.cy = y; return b;
}
const roundBtn = (col, icon) => (f, x, y, r) => { S("circle", { cx: x, cy: y + 4, r, fill: shade(col) }, f); S("circle", { cx: x, cy: y, r, fill: col, stroke: OL, "stroke-width": 4 }, f); icon(S("g", { transform: `translate(${x} ${y}) scale(${r / 30})` }, f)); };
const arrowIcon = dir => g => S("path", { d: dir === "up" ? "M-13 8 L0 -10 L13 8 Z" : dir === "down" ? "M-13 -8 L0 10 L13 -8 Z" : dir === "left" ? "M8 -13 L-10 0 L8 13 Z" : "M-8 -13 L10 0 L-8 13 Z", fill: OL }, g);
/* "Too low… / Just right!" title-as-feedback (Sally Set Correct Height) shown as a small tag */
function zoneTag(ctx, x, y) {
  const g = S("g", { transform: `translate(${x} ${y})`, "pointer-events": "none" }, ctx.L.fx);
  const r = S("rect", { x: -78, y: -18, width: 156, height: 36, rx: 18, fill: "#fff", stroke: OL, "stroke-width": 3 }, g);
  const t = S("text", { x: 0, y: 7, "text-anchor": "middle", "font-size": 19, "font-weight": 900, fill: OL }, g);
  return { set(word, good) { t.textContent = word; r.setAttribute("fill", good ? "#d7f7e6" : "#fff"); r.setAttribute("stroke", good ? "#1d8a5c" : OL); }, g };
}

/* ======================= mechanics ======================= */
/* Each mechanic returns a Mini2 game object {chip, build, frame, hint, answer, bot}. cfg.scene(ctx, world) draws the scene and
   returns an object of handles stored in ctx.sc; cfg.render(ctx, value) updates it. */
const M = {};
function base(cfg) { return { cfg, chip: cfg.chip || null, word: cfg.word, thumb: cfg.thumb || cfg.chip, intro: cfg.intro }; }
function scene(ctx, cfg) { layout(ctx, cfg.wW, cfg.wH); ctx.sc = cfg.scene ? (cfg.scene(ctx, ctx.L.world) || {}) : {}; return ctx.sc; }
const onUp = (ctx, mv, up) => { window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); ctx.onFrame(() => { if (!ctx.live) { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); } }); };

/* P1 drag-on: cfg.items [{draw(g), from:[x,y], to:[x,y], r}] in world coords; win when all are placed */
M.drag = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); const W = ctx.L.world;
    ctx.items = (typeof cfg.items === "function" ? cfg.items(ctx) : cfg.items).map((it, i) => {
      const ring = prop.ring(W, it.to[0], it.to[1], it.r || 24);
      const g = S("g", { class: "mg2-grab" }, W); it.draw(g, ctx); S("circle", { r: 36, fill: "transparent" }, g);
      const o = { ...it, g, ring, pos: it.from.slice(), done: false };
      const put = () => g.setAttribute("transform", `translate(${o.pos[0]} ${o.pos[1]})`); o.put = put; put();
      let drag = false, off = [0, 0];
      g.addEventListener("pointerdown", e => { if (!ctx.live || o.done) return; e.preventDefault(); drag = true; ctx.acted(); const p = ctx.wpt(e); off = [o.pos[0] - p[0], o.pos[1] - p[1]]; g.classList.add("held"); sfx("dumbbell_pickup", 1.3); });
      onUp(ctx, e => { if (!drag) return; const p = ctx.wpt(e); o.pos = [p[0] + off[0], p[1] + off[1]]; put(); if (cfg.onMove) cfg.onMove(ctx, o); },
        () => { if (!drag) return; drag = false; g.classList.remove("held");
          if (Math.hypot(o.pos[0] - o.to[0], o.pos[1] - o.to[1]) < (o.r || 24) + 22) this.snap(ctx, o);
          else { sfx("cartoon_boing"); ctx.score -= 6; const a = o.pos.slice(); let k = 0; const back = () => { k += .1; o.pos = [lerp(a[0], o.from[0], k), lerp(a[1], o.from[1], k)]; put(); if (k < 1) requestAnimationFrame(back); }; back(); } });
      return o;
    });
  },
  snap(ctx, o) {
    o.done = true; o.pos = o.to.slice(); o.put(); o.ring.remove(); sfx("stack_clink", 1.2);
    const q = ctx.W2S(...o.to); ctx.burst(q[0], q[1], 8);
    if (cfg.onSnap) cfg.onSnap(ctx, o);
    if (ctx.items.every(i => i.done)) setTimeout(() => ctx.win(), cfg.winDelay || 350);
  },
  frame(ctx, dt, t) { if (cfg.frame) cfg.frame(ctx, dt, t); },
  hint(ctx) { const o = ctx.items.find(i => !i.done); if (o) ctx.ghost("drag", [ctx.W2S(...o.pos), ctx.W2S(...o.to)], { dur: 1.1, life: 3.4 }); },
  async answer(ctx) { for (const o of ctx.items) if (!o.done) { const a = o.pos.slice(); for (let k = 0; k <= 1; k += .08) { o.pos = [lerp(a[0], o.to[0], k), lerp(a[1], o.to[1], k)]; o.put(); await wait(16); } o.ring.remove(); if (cfg.onSnap) cfg.onSnap(ctx, o, true); } await wait(400); },
  async bot(ctx, B) { await wait(1500); for (const o of ctx.items) { if (!ctx.live) break; const a = ctx.W2S(...o.pos), b = ctx.W2S(...o.to); await B.drag([a, [(a[0] + b[0]) / 2 + 15, (a[1] + b[1]) / 2 - 10], b], 900); await wait(350); } await wait(1400); B.hide(); }
});

/* P2 / P13 pick: cfg.options [{draw(g, w, h), ok, word}], cards in the control area (P2) or big in the world (cfg.big, P13) */
M.pick = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); const L = ctx.L;
    const opts = cfg.options.map((o, i) => ({ ...o, i }));
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    if (cfg.fixedOrder) opts.sort((a, b) => a.i - b.i);
    const big = cfg.big, n = opts.length;
    let area, cw, ch, gap;
    if (big) { area = { g: L.world, x: 0, y: 0, w: L.wW, h: L.wH }; }
    else area = { g: L.ctrl, x: 0, y: 0, w: L.cbox.w, h: L.cbox.h };
    const vertical = !big && ctx.land;
    gap = 12;
    if (vertical) { cw = area.w - 40; ch = Math.min(110, (area.h - 30 - gap * (n - 1)) / n); }
    else { cw = Math.min(big ? 175 : 118, (area.w - 24 - gap * (n - 1)) / n); ch = big ? Math.min(area.h - 60, 260) : 118; }
    ctx.cards = opts.map((o, k) => {
      const x = vertical ? 20 : area.w / 2 - (cw * n + gap * (n - 1)) / 2 + k * (cw + gap);
      const y = vertical ? area.h / 2 - (ch * n + gap * (n - 1)) / 2 + k * (ch + gap) : (big ? (area.h - ch) / 2 : (area.h - ch) / 2);
      const g = S("g", { class: "mg2-card", transform: `translate(${x} ${y})` }, area.g);
      S("rect", { x: 0, y: 4, width: cw, height: ch, rx: 16, fill: "#c9b48e" }, g);
      S("rect", { x: 0, y: 0, width: cw, height: ch, rx: 16, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, g);
      const inner = S("g", { transform: `translate(${cw / 2} ${ch / 2 - (o.word ? 8 : 0)})` }, g);
      o.draw(inner, cw, ch, ctx);
      if (o.word) prop.label(g, cw / 2, ch - 9, o.word, 15);
      const c = { ...o, g, x, y, cw, ch, area };
      g.addEventListener("pointerdown", e => { e.preventDefault(); if (!ctx.live || ctx.locked) return; ctx.acted(); this.choose(ctx, c); });
      return c;
    });
    ctx.wrong = 0;
  },
  center(ctx, c) { return c.area.g === ctx.L.world ? ctx.W2S(c.x + c.cw / 2, c.y + c.ch / 2) : ctx.C2S(c.x + c.cw / 2, c.y + c.ch / 2); },
  async choose(ctx, c) {
    if (c.ok) { c.g.classList.add("right"); sfx("ui_tap"); const q = this.center(ctx, c); ctx.burst(q[0], q[1], 10); if (cfg.onRight) { ctx.locked = true; await cfg.onRight(ctx, c); } ctx.win(); return; }
    c.g.classList.add("wrong"); ctx.wrong++; ctx.penalty(25, "Oops!"); if (cfg.onWrong) cfg.onWrong(ctx, c);
    setTimeout(() => c.g.classList.remove("wrong"), 700);
    if (ctx.wrong >= 2) ctx.fail("wrong");
  },
  frame(ctx, dt, t) { if (cfg.frame) cfg.frame(ctx, dt, t); },
  hint(ctx) { const c = ctx.cards.find(c => c.ok); ctx.ghost("tap", [this.center(ctx, c)], { life: 3 }); },
  async answer(ctx) { const c = ctx.cards.find(c => c.ok); c.g.classList.add("right"); if (cfg.onRight) await cfg.onRight(ctx, c); await wait(500); },
  async bot(ctx, B) { await wait(1800); const c = ctx.cards.find(c => c.ok); const q = this.center(ctx, c); await B.tap(q[0], q[1]); await wait(1800); B.hide(); }
});

/* P3 console: cfg.buttons [{id, draw(g,x,y,r), x, y, r}] in world coords; cfg.seq [ids]; wrong presses buzz */
M.console = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); ctx.k = 0; ctx.btns = {};
    cfg.buttons.forEach(b => { ctx.btns[b.id] = button(ctx.L.world, b.x, b.y, b.r || 24, b.draw, () => { if (!ctx.live) return; ctx.acted(); this.press(ctx, b.id); }); });
    if (cfg.after) cfg.after(ctx);
  },
  press(ctx, id) {
    if (id === cfg.seq[ctx.k]) { sfx("ui_tap"); ctx.k++; if (cfg.onStep) cfg.onStep(ctx, id, ctx.k); if (ctx.k >= cfg.seq.length) setTimeout(() => ctx.win(), cfg.winDelay || 500); else ctx.hideGhost(); }
    else { ctx.penalty(20, "Oops!"); if (cfg.onWrong) cfg.onWrong(ctx, id); }
  },
  frame(ctx, dt, t) { if (cfg.frame) cfg.frame(ctx, dt, t); },
  hint(ctx) { const b = ctx.btns[cfg.seq[ctx.k]]; if (b) ctx.ghost("tap", [ctx.W2S(b.cx, b.cy)], { life: 3 }); },
  async answer(ctx) { for (let i = ctx.k; i < cfg.seq.length; i++) { const b = ctx.btns[cfg.seq[i]]; b.classList.add("mg2-glowbtn"); if (cfg.onStep) cfg.onStep(ctx, cfg.seq[i], i + 1); await wait(350); } },
  async bot(ctx, B) { await wait(1700); for (const id of cfg.seq) { if (!ctx.live) break; const b = ctx.btns[id]; const q = ctx.W2S(b.cx, b.cy); await B.tap(q[0], q[1]); await wait(700); } await wait(1200); B.hide(); }
});

/* P4 set to zone: value v in [min,max]; green [lo,hi]; control: "arrows" (▲▼ in ctrl) or "drag" (knob along cfg.knob(ctx,v) -> [x,y], drag projects on cfg.axis);
   hold in green for cfg.holdT (1.0 s) to win. cfg.render(ctx, v). Words: cfg.words = ["Too low…","Just right!","Too high…"] */
M.zone = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); const L = ctx.L;
    ctx.v = typeof cfg.start === "function" ? cfg.start() : cfg.start; ctx.inT = 0; ctx.taps = [];
    const words = cfg.words || ["Too low…", "Just right!", "Too high…"];
    ctx.tag = zoneTag(ctx, ...(ctx.land ? ctx.C2S(L.cbox.w / 2, 40) : ctx.W2S(L.wW / 2, 26)));
    ctx.word = () => { const v = ctx.v; const ok = v >= cfg.lo && v <= cfg.hi; ctx.tag.set(ok ? words[1] : v < cfg.lo ? words[0] : words[2], ok); return ok; };
    const stepv = cfg.step || 1;
    const set = nv => { ctx.v = clamp(nv, cfg.min, cfg.max); cfg.render(ctx, ctx.v); ctx.word(); };
    ctx.setv = set;
    if (cfg.control !== "drag") {
      const cw = L.cbox.w, chh = L.cbox.h;
      const pos = ctx.land ? [[cw / 2, chh / 2 - 60], [cw / 2, chh / 2 + 60]] : [[cw / 2 + 60, chh / 2], [cw / 2 - 60, chh / 2]];
      const up = button(L.ctrl, pos[0][0], pos[0][1], 40, roundBtn("#e8ecf3", arrowIcon(cfg.horiz ? "right" : "up")), () => press(+1));
      const dn = button(L.ctrl, pos[1][0], pos[1][1], 40, roundBtn("#e8ecf3", arrowIcon(cfg.horiz ? "left" : "down")), () => press(-1));
      ctx.btnUp = up; ctx.btnDn = dn;
      const press = d => { if (!ctx.live) return; ctx.acted(); sfx("ui_tap", 1 + d * .1); const now = performance.now(); ctx.taps = ctx.taps.filter(x => now - x < 600); ctx.taps.push(now);
        if (cfg.mash && ctx.taps.length > 4) { ctx.taps = []; ctx.penalty(15, "Easy!"); if (cfg.onMash) cfg.onMash(ctx); return; }
        set(ctx.v + d * stepv); };
    } else {
      const kg = S("g", { class: "mg2-grab" }, L.world); (cfg.knobDraw || ((g) => { S("circle", { r: 22, fill: GOLD, stroke: OL, "stroke-width": 4 }, g); S("path", { d: cfg.axis === "x" ? "M-9 0 L-3 -6 M-9 0 L-3 6 M9 0 L3 -6 M9 0 L3 6" : "M0 -10 L-6 -4 M0 -10 L6 -4 M0 10 L-6 4 M0 10 L6 4", stroke: OL, "stroke-width": 3, "stroke-linecap": "round" }, g); }))(kg); S("circle", { r: 40, fill: "transparent" }, kg);
      ctx.knob = kg;
      const place = () => { const p = cfg.knob(ctx, ctx.v); kg.setAttribute("transform", `translate(${p[0]} ${p[1]})`); };
      ctx.onFrame(place);
      let drag = false, start = null, v0 = 0;
      kg.addEventListener("pointerdown", e => { if (!ctx.live) return; e.preventDefault(); drag = true; ctx.acted(); start = ctx.wpt(e); v0 = ctx.v; kg.classList.add("held"); sfx("ui_tap"); });
      onUp(ctx, e => { if (!drag) return; const p = ctx.wpt(e); const a = cfg.knob(ctx, cfg.min), b = cfg.knob(ctx, cfg.max); const ax = b[0] - a[0], ay = b[1] - a[1]; const len2 = ax * ax + ay * ay || 1;
        const dv = ((p[0] - start[0]) * ax + (p[1] - start[1]) * ay) / len2 * (cfg.max - cfg.min); const nv = v0 + dv; set(cfg.snap ? Math.round(nv / stepv) * stepv : nv); },
        () => { if (drag) { drag = false; kg.classList.remove("held"); if (cfg.snap) set(Math.round(ctx.v / stepv) * stepv); } });
    }
    set(ctx.v);
  },
  frame(ctx, dt, t) {
    if (cfg.frame) cfg.frame(ctx, dt, t);
    if (!ctx.live) return;
    if (ctx.word()) { ctx.inT += dt; if (ctx.inT >= (cfg.holdT || 0.9)) { if (cfg.onWin) cfg.onWin(ctx); ctx.win(); } } else ctx.inT = 0;
  },
  hint(ctx) {
    if (cfg.control === "drag") { const a = cfg.knob(ctx, ctx.v), b = cfg.knob(ctx, (cfg.lo + cfg.hi) / 2); ctx.ghost("drag", [ctx.W2S(...a), ctx.W2S(...b)], { dur: 1.1, life: 3.3 }); }
    else { const b = ctx.v < cfg.lo ? ctx.btnUp : ctx.btnDn; ctx.ghost("tap", [ctx.C2S(b.cx, b.cy)], { every: .8, life: 3 }); }
  },
  async answer(ctx) { const target = (cfg.lo + cfg.hi) / 2; for (let i = 0; i < 30; i++) { ctx.setv(lerp(ctx.v, target, .2)); await wait(16); } },
  async bot(ctx, B) {
    await wait(1500);
    const target = (cfg.lo + cfg.hi) / 2;
    if (cfg.control === "drag") { const a = ctx.W2S(...cfg.knob(ctx, ctx.v)), b = ctx.W2S(...cfg.knob(ctx, target)); await B.drag([a, b], 1100); }
    else { let guard = 0; while (ctx.live && (ctx.v < cfg.lo || ctx.v > cfg.hi) && guard++ < 30) { const b = ctx.v < cfg.lo ? ctx.btnUp : ctx.btnDn; const q = ctx.C2S(b.cx, b.cy); await B.tap(q[0], q[1]); await wait(260); } }
    await wait(1800); B.hide();
  }
});

/* P5 track drag: drag a knob along cfg.path (world pts); progress k 0..1 -> cfg.render(ctx,k).
   cfg.maxSpeed (k per second) -> too fast turns the track red, shakes and costs points (slow moves). */
M.track = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); const W = ctx.L.world;
    const pts = typeof cfg.path === "function" ? cfg.path(ctx) : cfg.path; ctx.pts = pts;
    const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
    ctx.at = k => { let d = k * tot; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const f = seg[i] ? clamp(d / seg[i], 0, 1) : 0; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } d -= seg[i]; } return pts[pts.length - 1]; };
    const dpath = "M" + pts.map(p => p.join(" ")).join(" L");
    S("path", { d: dpath, stroke: "rgba(29,36,51,.15)", "stroke-width": 26, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, W);
    ctx.trackLine = S("path", { d: dpath, stroke: TEAL, "stroke-width": 5, "stroke-dasharray": "9 8", fill: "none", "stroke-linecap": "round" }, W);
    ctx.fillLine = S("path", { d: dpath, stroke: GREEN, "stroke-width": 9, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": `0 ${tot + 10}` }, W);
    ctx.tot = tot;
    const end = pts[pts.length - 1]; ctx.endRing = prop.ring(W, end[0], end[1], 20);
    const kg = ctx.knobG = S("g", { class: "mg2-grab" }, W);
    (cfg.knobDraw || (g => { S("circle", { r: 20, fill: GOLD, stroke: OL, "stroke-width": 4 }, g); drawHand(S("g", { transform: "translate(0 10) scale(.55)" }, g), "point", 1); }))(kg);
    S("circle", { r: 40, fill: "transparent" }, kg);
    ctx.k = 0; ctx.fast = 0; ctx.hist = [];
    const set = k => { ctx.k = k; const p = ctx.at(k); kg.setAttribute("transform", `translate(${p[0]} ${p[1]})`); ctx.fillLine.setAttribute("stroke-dasharray", `${k * tot} ${tot + 10}`); cfg.render(ctx, k); };
    ctx.setk = set; set(0);
    let drag = false;
    kg.addEventListener("pointerdown", e => { if (!ctx.live) return; e.preventDefault(); drag = true; ctx.acted(); kg.classList.add("held"); sfx("ui_tap"); });
    onUp(ctx, e => { if (!drag || !ctx.live) return; const p = ctx.wpt(e);
      // nearest k ahead within a window (no jumping)
      let best = ctx.k, bd = 1e9; for (let k = Math.max(0, ctx.k - .08); k <= Math.min(1, ctx.k + .2); k += .005) { const q = ctx.at(k); const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = k; } }
      if (bd < 90 && best > ctx.k) { const now = performance.now(); ctx.hist.push([now, best]); set(best); } },
      () => { drag = false; kg.classList.remove("held"); });
  },
  frame(ctx, dt, t) {
    if (cfg.frame) cfg.frame(ctx, dt, t);
    if (!ctx.live) return;
    const now = performance.now(); ctx.hist = ctx.hist.filter(h => now - h[0] < 350);
    if (cfg.maxSpeed && ctx.hist.length > 1) {
      const sp = (ctx.hist[ctx.hist.length - 1][1] - ctx.hist[0][1]) / Math.max(.05, (ctx.hist[ctx.hist.length - 1][0] - ctx.hist[0][0]) / 1000);
      const tooFast = sp > cfg.maxSpeed;
      ctx.trackLine.setAttribute("stroke", tooFast ? RED : TEAL);
      if (tooFast) { ctx.fast += dt; if (ctx.fast > .25) { ctx.fast = -0.6; ctx.penalty(12, cfg.fastWord || "Slow!"); if (cfg.onFast) cfg.onFast(ctx); } }
    }
    if (ctx.k >= .985) { ctx.endRing.remove(); if (cfg.onWin) cfg.onWin(ctx); ctx.win(); }
  },
  hint(ctx) { const a = ctx.at(ctx.k), b = ctx.at(Math.min(1, ctx.k + .5)), c = ctx.at(1); ctx.ghost("drag", [ctx.W2S(...a), ctx.W2S(...b), ctx.W2S(...c)], { dur: cfg.maxSpeed ? 2.2 : 1.3, life: 3.6 }); },
  async answer(ctx) { for (let k = ctx.k; k <= 1; k += .03) { ctx.setk(k); await wait(20); } },
  async bot(ctx, B) { await wait(1500); const n = 12; const pts = []; for (let i = 0; i <= n; i++) pts.push(ctx.W2S(...ctx.at(i / n))); await B.drag(pts, cfg.maxSpeed ? Math.max(1800, 1000 / cfg.maxSpeed * 1.5) : 1300); await wait(1500); B.hide(); }
});

/* P6 tap the spots: cfg.spots(ctx) -> [[x,y], ...] world; counter "n left" */
M.spots = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); const W = ctx.L.world;
    const tag = zoneTag(ctx, ...(ctx.land ? ctx.C2S(ctx.L.cbox.w / 2, 60) : ctx.C2S(ctx.L.cbox.w / 2, 60)));
    ctx.spots = cfg.spots(ctx).map(([x, y, icon]) => {
      const g = S("g", { class: "mg2-btn" }, W);
      const r1 = S("circle", { cx: x, cy: y, r: 22, fill: "rgba(255,210,62,.35)", stroke: GOLD, "stroke-width": 4, class: "mg2-target" }, g);
      S("circle", { cx: x, cy: y, r: 6, fill: GOLD, stroke: OL, "stroke-width": 2 }, g);
            const o = { x, y, g, done: false };
      o.hit = e => { if (!ctx.live || o.done) return; ctx.acted(); o.done = true; g.innerHTML = ""; IC.check(S("g", { transform: `translate(${x} ${y}) scale(.55)` }, W)); sfx("rep_tick", 1 + ctx.spots.filter(s => s.done).length * .12); const q = ctx.W2S(x, y); ctx.burst(q[0], q[1], 6);
        if (cfg.onTap) cfg.onTap(ctx, o); upd(); };
      return o;
    });
    ctx.L.svg.addEventListener("pointerdown", e => { if (!ctx.live) return; const p = ctx.wpt(e); let best = null, bd = 44; ctx.spots.forEach(o => { if (o.done) return; const d = Math.hypot(o.x - p[0], o.y - p[1]); if (d < bd) { bd = d; best = o; } }); if (best) { e.preventDefault(); best.hit(e); } });
    const upd = () => { const n = ctx.spots.filter(s => !s.done).length; tag.set(n ? `${n} left` : "All done!", !n); if (!n) setTimeout(() => ctx.win(), 350); };
    ctx.spotTag = tag; upd();
  },
  frame(ctx, dt, t) { if (cfg.frame) cfg.frame(ctx, dt, t); },
  hint(ctx) { const s = ctx.spots.filter(s => !s.done); if (s.length) ctx.ghost("tap", s.map(o => ctx.W2S(o.x, o.y)), { life: 3.4 }); },
  async answer(ctx) { for (const s of ctx.spots) if (!s.done) { s.done = true; s.g.innerHTML = ""; IC.check(S("g", { transform: `translate(${s.x} ${s.y}) scale(.55)` }, ctx.L.world)); await wait(120); } },
  async bot(ctx, B) { await wait(1500); for (const s of ctx.spots) { if (!ctx.live) break; const q = ctx.W2S(s.x, s.y); await B.tap(q[0], q[1]); await wait(320); } await wait(1300); B.hide(); }
});

/* P7 balance: a value x drifts (cfg.drift(t)); drag anywhere (horizontal or vertical per cfg.axis) to push it back; keep |x|<band for cfg.need s */
M.balance = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); const L = ctx.L;
    ctx.x = cfg.x0 ?? .6; ctx.vel = 0; ctx.inT = 0; ctx.push = 0;
    const cx = L.cbox.w / 2, cy = L.cbox.h / 2;
    // meter in the control area
    const mw = ctx.land ? 40 : L.cbox.w - 80, mh = ctx.land ? L.cbox.h - 120 : 34;
    const mg = S("g", { transform: `translate(${cx} ${cy})` }, L.ctrl);
    S("rect", { x: -mw / 2, y: -mh / 2, width: mw, height: mh, rx: 17, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, mg);
    const band = cfg.band || .25;
    if (ctx.land) S("rect", { x: -mw / 2 + 4, y: -mh / 2 * band, width: mw - 8, height: mh * band, rx: 10, fill: "#bff0d6" }, mg);
    else S("rect", { x: -mw / 2 * band, y: -mh / 2 + 4, width: mw * band, height: mh - 8, rx: 10, fill: "#bff0d6" }, mg);
    ctx.dot = S("circle", { r: 15, fill: GOLD, stroke: OL, "stroke-width": 3.5 }, mg);
    const ringBg = S("circle", { cx: ctx.land ? 0 : -mw / 2 - 22, cy: ctx.land ? mh / 2 + 34 : 0, r: 16, fill: "none", stroke: "#e3d3b8", "stroke-width": 6 }, mg);
    ctx.ring = S("circle", { cx: ctx.land ? 0 : -mw / 2 - 22, cy: ctx.land ? mh / 2 + 34 : 0, r: 16, fill: "none", stroke: GREEN, "stroke-width": 6, "stroke-dasharray": `0 101`, transform: `rotate(-90 ${ctx.land ? 0 : -mw / 2 - 22} ${ctx.land ? mh / 2 + 34 : 0})` }, mg);
    ctx.meter = { mw, mh, land: ctx.land };
    // drag on the whole stage
    let drag = false, last = null;
    const st = ctx.L.svg;
    st.addEventListener("pointerdown", e => { if (!ctx.live) return; drag = true; ctx.acted(); last = ctx.toSvg(e); });
    onUp(ctx, e => { if (!drag) return; const p = ctx.toSvg(e); const d = cfg.axis === "y" ? (p.y - last.y) : (p.x - last.x); ctx.x += d / (cfg.scale || 160) * (cfg.invert ? -1 : 1); ctx.x = clamp(ctx.x, -1, 1); last = p; }, () => { drag = false; });
    cfg.render(ctx, ctx.x, 0);
  },
  frame(ctx, dt, t) {
    if (!ctx.live) return;
    const f = cfg.drift ? cfg.drift(t) : Math.sin(t * 1.3) * .55 + Math.sin(t * 3.1) * .25;
    ctx.x = clamp(ctx.x + f * dt * (cfg.force || .55), -1, 1);
    const m = ctx.meter; const band = cfg.band || .25;
    if (m.land) ctx.dot.setAttribute("cy", ctx.x * (m.mh / 2 - 16)); else ctx.dot.setAttribute("cx", ctx.x * (m.mw / 2 - 16));
    const ok = Math.abs(ctx.x) < band;
    ctx.dot.setAttribute("fill", ok ? GREEN : GOLD);
    if (ok) ctx.inT += dt;
    ctx.ring.setAttribute("stroke-dasharray", `${clamp(ctx.inT / (cfg.need || 3), 0, 1) * 100.5} 101`);
    cfg.render(ctx, ctx.x, t);
    if (ctx.inT >= (cfg.need || 3)) ctx.win();
  },
  hint(ctx) { const m = ctx.meter; const c = ctx.C2S(ctx.L.cbox.w / 2, ctx.L.cbox.h / 2); const dir = ctx.x > 0 ? -1 : 1; const a = cfg.axis === "y" ? [c[0], c[1] - dir * 30 * (cfg.invert ? -1 : 1)] : [c[0] - dir * 40 * (cfg.invert ? -1 : 1), c[1]]; const b = cfg.axis === "y" ? [c[0], c[1] + dir * 30 * (cfg.invert ? -1 : 1)] : [c[0] + dir * 40 * (cfg.invert ? -1 : 1), c[1]];
    const w = ctx.W2S(ctx.L.wW / 2, ctx.L.wH * .6); ctx.ghost("drag", [[w[0] + (a[0] - c[0]), w[1] + (a[1] - c[1])], [w[0] + (b[0] - c[0]), w[1] + (b[1] - c[1])]], { dur: .9, life: 3 }); },
  async answer(ctx) { for (let i = 0; i < 30; i++) { ctx.x *= .85; cfg.render(ctx, ctx.x, 0); await wait(16); } },
  async bot(ctx, B) {
    await wait(900); const c = ctx.W2S(ctx.L.wW / 2, ctx.L.wH * .55); B.down(c[0], c[1]); let px = c[0], py = c[1];
    while (ctx.live) { const d = -ctx.x * (cfg.scale || 160) * .35 * (cfg.invert ? -1 : 1); if (cfg.axis === "y") py += d; else px += d; px = clamp(px, c[0] - 140, c[0] + 140); py = clamp(py, c[1] - 140, c[1] + 140); await B.moveHeld(px, py); await wait(40); }
    B.up(px, py); B.hide();
  }
});

/* P8 pose pick: ◀ ▶ cycle candidates drawn over the player's silhouette; ✓ to choose. cfg.poses [{pose, ok, mark}] */
M.posepick = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); const L = ctx.L;
    const list = cfg.poses.slice(); for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    if (list[0].ok) list.push(list.shift());
    ctx.list = list; ctx.i = 0;
    const holder = S("g", {}, L.world);
    ctx.showPose = () => { holder.innerHTML = ""; const it = list[ctx.i]; (it.draw || ((g) => { const P = person(g, { shirt: "#fff", skin: "#ffffff", shorts: "#ffffff" }); P.set(Object.assign({}, cfg.base || {}, it.pose)); g.setAttribute("opacity", .92); g.setAttribute("filter", "drop-shadow(0 0 6px #fff36b)"); }))(S("g", {}, holder), ctx); if (it.mark) it.mark(holder, ctx); };
    const cw = L.cbox.w, chh = L.cbox.h;
    const pos = ctx.land ? [[cw / 2, chh / 2 - 95], [cw / 2, chh / 2 + 95], [cw / 2, chh / 2]] : [[cw / 2 - 110, chh / 2], [cw / 2 + 110, chh / 2], [cw / 2, chh / 2]];
    ctx.bl = button(L.ctrl, pos[0][0], pos[0][1], 32, roundBtn("#e8ecf3", arrowIcon(ctx.land ? "up" : "left")), () => { if (!ctx.live) return; ctx.acted(); sfx("whoosh", 1.3); ctx.i = (ctx.i + list.length - 1) % list.length; ctx.showPose(); });
    ctx.br = button(L.ctrl, pos[1][0], pos[1][1], 32, roundBtn("#e8ecf3", arrowIcon(ctx.land ? "down" : "right")), () => { if (!ctx.live) return; ctx.acted(); sfx("whoosh", 1.3); ctx.i = (ctx.i + 1) % list.length; ctx.showPose(); });
    ctx.bok = button(L.ctrl, pos[2][0], pos[2][1], 42, roundBtn(GREEN, g => S("path", { d: "M-12 0 L-3 10 L13 -10", stroke: "#fff", "stroke-width": 7, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, g)), () => { if (!ctx.live) return; ctx.acted(); this.choose(ctx); });
    ctx.wrong = 0; ctx.showPose();
  },
  choose(ctx) { const it = ctx.list[ctx.i]; if (it.ok) { sfx("ui_tap"); if (cfg.onRight) cfg.onRight(ctx); ctx.win("Nice pose!"); } else { ctx.wrong++; ctx.penalty(25, "Oops!"); if (ctx.wrong >= (cfg.maxWrong || 2)) ctx.fail("wrong"); } },
  hint(ctx) { const ok = ctx.list[ctx.i].ok, n = ctx.list.length, fw = (ctx.list.findIndex(x => x.ok) - ctx.i + n) % n; const b = ok ? ctx.bok : (fw <= n / 2 ? ctx.br : ctx.bl); ctx.ghost("tap", [ctx.C2S(b.cx, b.cy)], { life: 3 }); },
  async answer(ctx) { ctx.i = ctx.list.findIndex(x => x.ok); ctx.showPose(); await wait(400); },
  async bot(ctx, B) { await wait(1600); while (ctx.live && !ctx.list[ctx.i].ok) { const q = ctx.C2S(ctx.br.cx, ctx.br.cy); await B.tap(q[0], q[1]); await wait(650); } const q = ctx.C2S(ctx.bok.cx, ctx.bok.cy); await B.tap(q[0], q[1]); await wait(1500); B.hide(); }
});

/* P9 rhythm: a beat ring closes every cfg.period s; tap (big pad, or L/R pads if cfg.lr) when it closes; cfg.need good hits.
   cfg.render(ctx, phase 0..1 of the current beat, hits) animates the scene. */
M.rhythm = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); const L = ctx.L;
    ctx.hits = 0; ctx.miss = 0; ctx.lastBeat = -1; ctx.tapped = -1; ctx.beatT = 0;
    const cw = L.cbox.w, chh = L.cbox.h;
    const rc = ctx.land ? [cw / 2, 70] : [cw / 2, chh / 2];
    const rg = S("g", { transform: `translate(${rc[0]} ${rc[1]})` }, L.ctrl);
    S("circle", { r: 30, fill: "#fff", stroke: OL, "stroke-width": 4 }, rg);
    ctx.ringO = S("circle", { r: 60, fill: "none", stroke: GOLD, "stroke-width": 6 }, rg);
    ctx.ringC = S("circle", { r: 14, fill: GOLD, stroke: OL, "stroke-width": 3 }, rg);
    const tap = side => { if (!ctx.live) return; ctx.acted(); this.tap(ctx, side); };
    const icon = cfg.padIcon || (s => g => { if (cfg.lr) IC.foot(S("g", { transform: `scale(${s === "L" ? -1 : 1} 1)` }, g)); else IC.beat(g); });
    if (cfg.lr) {
      const pp = ctx.land ? [[cw / 2 - 52, chh - 90], [cw / 2 + 52, chh - 90]] : [[rc[0] - 120, rc[1]], [rc[0] + 120, rc[1]]];
      ctx.pads = ["L", "R"].map((s, i) => button(L.ctrl, pp[i][0], pp[i][1], 40, roundBtn(i ? "#ffd27a" : "#8fd3ff", icon(s)), () => tap(s)));
    } else {
      const pp = ctx.land ? [cw / 2, chh - 100] : [rc[0] + 120, rc[1]];
      ctx.pads = [button(L.ctrl, pp[0], pp[1], 44, roundBtn(GOLD, icon("C")), () => tap("C"))];
      if (!ctx.land) { /* the ring itself is tappable too */ }
    }
    ctx.counter = zoneTag(ctx, ...(ctx.land ? ctx.C2S(cw / 2, chh / 2 + 20) : ctx.W2S(L.wW / 2, 24)));
    ctx.counter.set(`0 / ${cfg.need || 6}`, false);
    cfg.render(ctx, 0, 0);
  },
  side(ctx, n) { return cfg.lr ? (n % 2 ? "R" : "L") : "C"; },
  tap(ctx, side) {
    const per = cfg.period || .8, ph = (ctx.beatT % per) / per, n = Math.floor(ctx.beatT / per);
    const near = ph > .78 ? n + 1 : ph < .22 ? n : -1;
    if (near >= 0 && near !== ctx.tapped && (!cfg.lr || this.side(ctx, near) === side)) {
      ctx.tapped = near; ctx.hits++; sfx(cfg.sfx || "rep_tick", 1 + (ctx.hits % 4) * .06); ctx.counter.set(`${ctx.hits} / ${cfg.need || 6}`, true);
      const q = ctx.C2S(...(ctx.land ? [ctx.L.cbox.w / 2, 70] : [ctx.L.cbox.w / 2, ctx.L.cbox.h / 2])); ctx.burst(q[0], q[1], 6);
      if (ctx.hits >= 3 && ctx.hits % 3 === 0) AudioBus.playHuss("single");
      if (cfg.onHit) cfg.onHit(ctx);
      if (ctx.hits >= (cfg.need || 6)) setTimeout(() => ctx.win(), 300);
    } else { ctx.miss++; ctx.score -= 6; sfx("cartoon_boing", 1.2); if (cfg.onMiss) cfg.onMiss(ctx); }
  },
  frame(ctx, dt, t) {
    if (!ctx.live) return;
    ctx.beatT += dt;
    const per = cfg.period || .8, ph = (ctx.beatT % per) / per, n = Math.floor(ctx.beatT / per);
    ctx.ringO.setAttribute("r", 14 + (1 - ph) * 48);
    const hot = ph > .78 || ph < .22;
    ctx.ringO.setAttribute("stroke", hot ? GREEN : GOLD);
    if (cfg.lr) ctx.pads.forEach((p, i) => p.classList.toggle("mg2-glowbtn", ["L", "R"][i] === this.side(ctx, ph > .5 ? n + 1 : n)));
    if (n !== ctx.lastBeat) { ctx.lastBeat = n; sfx("timer_tick", 1.6); if (n - 1 > ctx.tapped && n > 1) { /* missed beat */ } }
    cfg.render(ctx, ph, ctx.hits, n);
  },
  hint(ctx) { const p = ctx.pads[0]; ctx.ghost("tap", [ctx.C2S(p.cx, p.cy)], { every: cfg.period || .8, life: 3.2 }); },
  async answer(ctx) { await wait(300); },
  async bot(ctx, B) {
    await wait(600); const per = cfg.period || .8;
    let pre = -1;
    while (ctx.live) { const ph = (ctx.beatT % per) / per; const n = Math.floor(ctx.beatT / per); const s = this.side(ctx, n + 1); const p = cfg.lr ? ctx.pads[s === "L" ? 0 : 1] : ctx.pads[0]; const q = ctx.C2S(p.cx, p.cy);
      if (ph > .25 && ph < .7 && pre !== n) { pre = n; await B.move(q[0], q[1]); continue; }
      if (ph > .84 && ctx.tapped < n + 1) { B.tap(q[0], q[1]); await wait(per * 1000 * .5); } await wait(15); }
    B.hide();
  }
});

/* P10 hold: press and hold the big button; meter fills; cfg.mode "release" = let go inside green [lo,hi] (before red); "fill" = keep holding cfg.need s.
   cfg.render(ctx, k 0..1, holding) */
M.hold = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); const L = ctx.L;
    ctx.k = 0; ctx.holding = false;
    const cw = L.cbox.w, chh = L.cbox.h;
    const bp = ctx.land ? [cw / 2, chh - 90] : [cw - 80, chh / 2];
    ctx.hb = button(L.ctrl, bp[0], bp[1], 46, roundBtn(cfg.btnCol || "#ff8a3d", cfg.btnIcon || (g => drawHand(S("g", { transform: "translate(0 16) scale(.9)" }, g), "open", 4, "#fff"))), () => { if (!ctx.live) return; ctx.acted(); ctx.holding = true; sfx("effort"); });
    onUp(ctx, () => {}, () => { if (ctx.holding) { ctx.holding = false; this.release(ctx); } });
    // meter
    const mw = ctx.land ? 44 : cw - 190, mh = ctx.land ? chh - 230 : 36;
    const mg = S("g", { transform: ctx.land ? `translate(${cw / 2 - mw / 2} 40)` : `translate(24 ${chh / 2 - mh / 2})` }, L.ctrl);
    S("rect", { x: 0, y: 0, width: mw, height: mh, rx: 14, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, mg);
    const lo = cfg.lo ?? .7, hi = cfg.hi ?? .88;
    if (cfg.mode === "release") {
      if (ctx.land) { S("rect", { x: 4, y: mh * (1 - hi), width: mw - 8, height: mh * (hi - lo), fill: "#bff0d6" }, mg); S("rect", { x: 4, y: 4, width: mw - 8, height: mh * (1 - hi) - 4, rx: 8, fill: "#ffc2bb" }, mg); }
      else { S("rect", { x: mw * lo, y: 4, width: mw * (hi - lo), height: mh - 8, fill: "#bff0d6" }, mg); S("rect", { x: mw * hi, y: 4, width: mw * (1 - hi) - 4, height: mh - 8, rx: 8, fill: "#ffc2bb" }, mg); }
    }
    ctx.mfill = S("rect", { x: 4, y: 4, width: 0, height: 0, rx: 9, fill: GOLD }, mg);
    ctx.mdim = { mw, mh };
    cfg.render(ctx, 0, false);
  },
  release(ctx) {
    if (!ctx.live) return;
    if (cfg.mode === "release") { const lo = cfg.lo ?? .7, hi = cfg.hi ?? .88; if (ctx.k >= lo && ctx.k <= hi) { if (cfg.onWin) cfg.onWin(ctx); ctx.win(); } else if (ctx.k < lo) { sfx("cartoon_boing"); ctx.score -= 8; } }
    else if (ctx.k < 1) { sfx("cartoon_boing"); ctx.score -= 8; }
  },
  frame(ctx, dt, t) {
    if (!ctx.live) return;
    const rate = cfg.rate || .55, back = cfg.back ?? 1.2;
    ctx.k = clamp(ctx.k + (ctx.holding ? rate : -back) * dt, 0, 1);
    const m = ctx.mdim; if (ctx.land) { ctx.mfill.setAttribute("y", 4 + (m.mh - 8) * (1 - ctx.k)); ctx.mfill.setAttribute("height", (m.mh - 8) * ctx.k); ctx.mfill.setAttribute("width", m.mw - 8); } else { ctx.mfill.setAttribute("width", (m.mw - 8) * ctx.k); ctx.mfill.setAttribute("height", m.mh - 8); }
    const hi = cfg.hi ?? .88;
    ctx.mfill.setAttribute("fill", cfg.mode === "release" && ctx.k > hi ? RED : ctx.k > (cfg.lo ?? .7) ? GREEN : GOLD);
    cfg.render(ctx, ctx.k, ctx.holding, t);
    if (cfg.mode === "release" && ctx.k >= 1 && ctx.holding) { ctx.holding = false; ctx.k = .4; ctx.penalty(25, cfg.redWord || "Locked!"); if (cfg.onRed) cfg.onRed(ctx); }
    if (cfg.mode !== "release" && ctx.k >= 1) { if (cfg.onWin) cfg.onWin(ctx); ctx.win(); }
  },
  hint(ctx) { ctx.ghost("tap", [ctx.C2S(ctx.hb.cx, ctx.hb.cy)], { every: 1.6, life: 3.4 }); },
  async answer(ctx) { const target = cfg.mode === "release" ? ((cfg.lo ?? .7) + (cfg.hi ?? .88)) / 2 : 1; for (let i = 0; i < 30; i++) { ctx.k = lerp(ctx.k, target, .15); cfg.render(ctx, ctx.k, true); await wait(16); } },
  async bot(ctx, B) {
    await wait(1400); const q = ctx.C2S(ctx.hb.cx, ctx.hb.cy); await B.move(q[0], q[1]); B.down(q[0], q[1]);
    const target = cfg.mode === "release" ? ((cfg.lo ?? .7) + (cfg.hi ?? .88)) / 2 : 1.01;
    while (ctx.live && ctx.k < target) await wait(16);
    B.up(q[0], q[1]); await wait(1500); B.hide();
  }
});

/* P12 wait for it: cfg.run(ctx, t) drives an event and returns true when the cue is on; tapping the action before the cue = early fail-flash.
   cfg.actDraw draws the action button icon. */
M.wait = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); const L = ctx.L;
    ctx.cue = false; ctx.early = 0; ctx.t0 = 0;
    const cw = L.cbox.w, chh = L.cbox.h;
    const bp = ctx.land ? [cw / 2, chh / 2 + 40] : [cw / 2, chh / 2];
    ctx.act = button(L.ctrl, bp[0], bp[1], 46, roundBtn(cfg.btnCol || GREEN, cfg.actDraw || (g => S("path", { d: "M-10 -14 L14 0 L-10 14 Z", fill: "#fff" }, g))), () => { if (!ctx.live) return; ctx.acted(); this.act(ctx); }, "mg2-off dim");
    if (cfg.after) cfg.after(ctx);
  },
  act(ctx) {
    if (!ctx.cue) { ctx.early++; ctx.penalty(20, cfg.earlyWord || "Wait!"); if (cfg.onEarly) cfg.onEarly(ctx); if (ctx.early >= 3) ctx.fail("wrong"); return; }
    sfx("success_ding"); if (cfg.onAct) cfg.onAct(ctx); setTimeout(() => ctx.win(), cfg.winDelay || 400);
  },
  frame(ctx, dt, t) {
    if (!ctx.live) return;
    ctx.cue = !!cfg.run(ctx, t, dt);
    ctx.act.classList.toggle("dim", !ctx.cue); ctx.act.classList.toggle("glow", ctx.cue);
  },
  hint(ctx) { if (ctx.cue) ctx.ghost("tap", [ctx.C2S(ctx.act.cx, ctx.act.cy)], { life: 2.6 }); },
  async answer(ctx) { if (cfg.onAct) cfg.onAct(ctx); await wait(500); },
  async bot(ctx, B) { await wait(400); const q = ctx.C2S(ctx.act.cx, ctx.act.cy); await B.move(q[0] + 40, q[1] - 40); while (ctx.live && !ctx.cue) await wait(30); await wait(100); await B.tap(q[0], q[1]); await wait(1300); B.hide(); }
});

/* P14-mini order: 3 picture cards; tap them in order; coach holds up 1-2-3 fingers. cfg.cards [{draw, word}] in correct order */
let orderClipN = 0;
M.order = cfg => Object.assign(base(cfg), {
  build(ctx) {
    scene(ctx, cfg); const L = ctx.L;
    const n = cfg.cards.length;
    const order = cfg.cards.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    if (order.every((v, i) => v === i)) order.push(order.shift());
    const area = cfg.inWorld ? { g: L.world, w: L.wW, h: L.wH } : { g: L.ctrl, w: L.cbox.w, h: L.cbox.h };
    const vertical = !cfg.inWorld && ctx.land;
    const gap = 12, cw = vertical ? area.w - 50 : Math.min(118, (area.w - 30 - gap * (n - 1)) / n), ch = vertical ? Math.min(104, (area.h - 30 - gap * (n - 1)) / n) : (cfg.inWorld ? 130 : 118);
    ctx.next = 0;
    ctx.cards = order.map((ci, k) => {
      const x = vertical ? 25 : area.w / 2 - (cw * n + gap * (n - 1)) / 2 + k * (cw + gap);
      const y = vertical ? area.h / 2 - (ch * n + gap * (n - 1)) / 2 + k * (ch + gap) : (cfg.inWorld ? area.h - ch - 16 : (area.h - ch) / 2);
      const g = S("g", { class: "mg2-card", transform: `translate(${x} ${y})` }, area.g);
      S("rect", { x: 0, y: 4, width: cw, height: ch, rx: 16, fill: "#c9b48e" }, g);
      S("rect", { x: 0, y: 0, width: cw, height: ch, rx: 16, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, g);
      // picture clipped to its own area above a clear label strip, so a drawing can never cover the step word
      const word = cfg.cards[ci].word, LH = word ? 28 : 0, cid = "mg2oc" + (++orderClipN);
      const cp = S("clipPath", { id: cid }, g); S("rect", { x: 3, y: 3, width: cw - 6, height: ch - LH - 4, rx: 13 }, cp);
      const pic = S("g", { "clip-path": `url(#${cid})` }, g);
      cfg.cards[ci].draw(S("g", { transform: `translate(${cw / 2} ${(ch - LH) / 2})` }, pic), cw, ch - LH);
      if (word) {
        S("path", { d: `M2 ${ch - LH} H${cw - 2} V${ch - 16} Q${cw - 2} ${ch - 2} ${cw - 16} ${ch - 2} H16 Q2 ${ch - 2} 2 ${ch - 16} Z`, fill: "#fff4e2" }, g);
        S("line", { x1: 2, y1: ch - LH, x2: cw - 2, y2: ch - LH, stroke: OL, "stroke-width": 2, opacity: .35 }, g);
        S("rect", { x: 0, y: 0, width: cw, height: ch, rx: 16, fill: "none", stroke: OL, "stroke-width": 3.5 }, g);
        prop.label(g, cw / 2, ch - LH / 2 + 5, word, 15);
      }
      const badge = S("g", { opacity: 0, transform: `translate(${cw - 14} 14)` }, g); S("circle", { r: 15, fill: GREEN, stroke: OL, "stroke-width": 3 }, badge); const bt = prop.label(badge, 0, 6, "", 17, "#fff");
      const c = { ci, g, x, y, cw, ch, badge, bt, area, done: false };
      g.addEventListener("pointerdown", e => { e.preventDefault(); if (!ctx.live || c.done) return; ctx.acted(); this.tapCard(ctx, c); });
      return c;
    });
  },
  center(ctx, c) { return c.area.g === ctx.L.world ? ctx.W2S(c.x + c.cw / 2, c.y + c.ch / 2) : ctx.C2S(c.x + c.cw / 2, c.y + c.ch / 2); },
  tapCard(ctx, c) {
    if (c.ci === ctx.next) {
      c.done = true; ctx.next++; c.badge.setAttribute("opacity", 1); c.bt.textContent = String(ctx.next); c.g.classList.add("right");
      ctx.coach.setPose("fingers", ctx.next); ctx.coach.talk(250); sfx("ui_tap"); sfx("whoosh", 1.2);
      if (cfg.onCard) cfg.onCard(ctx, ctx.next);
      if (ctx.next >= cfg.cards.length) setTimeout(() => ctx.win(), 450);
    } else { c.g.classList.add("wrong"); setTimeout(() => c.g.classList.remove("wrong"), 600); ctx.penalty(15, "Oops!"); }
  },
  frame(ctx, dt, t) { if (cfg.frame) cfg.frame(ctx, dt, t); },
  hint(ctx) { const c = ctx.cards.find(c => c.ci === ctx.next); if (c) ctx.ghost("tap", [this.center(ctx, c)], { life: 2.8 }); },
  async answer(ctx) { for (const ci of cfg.cards.map((_, i) => i)) { const c = ctx.cards.find(c => c.ci === ci); if (!c.done) { c.done = true; c.badge.setAttribute("opacity", 1); c.bt.textContent = String(ci + 1); c.g.classList.add("right"); if (cfg.onCard) cfg.onCard(ctx, ci + 1); await wait(250); } } },
  async bot(ctx, B) { await wait(1600); for (let i = 0; i < cfg.cards.length && ctx.live; i++) { const c = ctx.cards.find(c => c.ci === i); const q = this.center(ctx, c); await B.tap(q[0], q[1]); await wait(550); } await wait(1300); B.hide(); }
});

/* ---------------- listen (generic, per machine): picture cards for 3 consecutive steps ---------------- */
function listenGame(machine) {
  const T = Mini2.games[machine];
  const thumb = id => (T[id] && (T[id].thumb || T[id].chip)) || IC.star;
  const word = id => (T[id] && T[id].word) || "";
  return {
    chip: IC.ear,
    build(ctx) {
      const land = ctx.land; const W = land ? 640 : 400, Hh = land ? 400 : 560; const svg = ctx.svg(W, Hh);
      S("rect", { x: 0, y: 0, width: W, height: Hh, fill: "#fff4e2" }, svg);
      const lines = ctx.lines = ctx.step.opts.lines;
      const slotY = land ? 34 : 90, cw = land ? 150 : 112, ch = land ? 120 : 112, gap = land ? 30 : 14;
      const sx0 = W / 2 - (cw * 3 + gap * 2) / 2;
      ctx.cwid = cw;
      ctx.slots = [0, 1, 2].map(i => { const x = sx0 + i * (cw + gap); const g = S("g", { class: "mg2-slot" }, svg);
        S("rect", { x, y: slotY, width: cw, height: ch, rx: 16, fill: "rgba(255,255,255,.6)", stroke: "#c9b48e", "stroke-width": 4, "stroke-dasharray": "10 7" }, g);
        drawHand(S("g", { transform: `translate(${x + cw / 2} ${slotY + ch / 2 + 22}) scale(1.1)`, opacity: .55 }, g), "fingers", i + 1, "#e8c9a8"); return { x, y: slotY, g }; });
      const cardY = land ? 196 : 300;
      const order = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      if (order.every((v, i) => v === i)) order.push(order.shift());
      ctx.cards = order.map((li, k) => { const x = sx0 + k * (cw + gap), y = cardY; const g = S("g", { class: "mg2-card" }, svg);
        S("rect", { x: 0, y: 4, width: cw, height: ch, rx: 16, fill: "#c9b48e" }, g); S("rect", { x: 0, y: 0, width: cw, height: ch, rx: 16, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, g);
        thumb(lines[li].id)(S("g", { transform: `translate(${cw / 2} ${ch / 2 - 10}) scale(${land ? 1.15 : 1.05})` }, g));
        prop.label(g, cw / 2, ch - 10, word(lines[li].id), 16);
        const c = { li, g, x, y, placed: -1 }; g.setAttribute("transform", `translate(${x} ${y})`);
        g.addEventListener("pointerdown", e => { e.preventDefault(); if (!ctx.live) return; ctx.acted(); this.pick(ctx, c); }); return c; });
      const rb = land ? [W / 2, Hh - 40] : [W / 2, Hh - 70];
      button(svg, rb[0], rb[1], 34, roundBtn(GOLD, g => { S("path", { d: "M-14 -8 L-5 -8 L6 -17 L6 17 L-5 8 L-14 8 Z", fill: OL }, g); S("path", { d: "M12 -8 Q18 0 12 8 M17 -14 Q27 0 17 14", stroke: OL, "stroke-width": 3.5, fill: "none", "stroke-linecap": "round" }, g); }), () => { if (!ctx.live || ctx.saying) return; sfx("ui_tap"); this.say(ctx); });
      ctx.filled = 0;
    },
    start(ctx) { ctx.clockPaused = true; this.say(ctx); },
    async say(ctx) {
      ctx.saying = true; ctx.clockPaused = true;
      const gen = ctx._sayGen = (ctx._sayGen || 0) + 1;
      for (let i = 0; i < ctx.lines.length; i++) { if (!ctx.live) return; ctx.coach.setPose("fingers", i + 1); ctx.slots[i].g.classList.add("hot");
        const r = await AudioBus.sayLine(ctx.lines[i].id, 500);      // waits for the clip's real end (+0.5 s)
        ctx.slots[i].g.classList.remove("hot");
        if (r.cancelled && ctx._sayGen !== gen) return;               // a newer "listen again" owns the state
        if (r.cancelled) break; }
      ctx.coach.setPose("point"); ctx.saying = false; ctx.clockPaused = false; ctx.saidOnce = true;
    },
    pick(ctx, c) { if (c.placed >= 0) return; const i = ctx.filled++; c.placed = i; const s = ctx.slots[i]; sfx("whoosh", 1.2); sfx("ui_tap"); this.move(c, s.x, s.y); ctx.coach.setPose("fingers", i + 1); if (ctx.filled === 3) setTimeout(() => this.check(ctx), 450); },
    move(c, x, y, ms) { const from = [c.x, c.y]; const t0 = performance.now(); ms = ms || 260; const f = () => { const k = Math.min(1, (performance.now() - t0) / ms); const e = 1 - Math.pow(1 - k, 3); c.x = lerp(from[0], x, e); c.y = lerp(from[1], y, e) - Math.sin(k * Math.PI) * 18; c.g.setAttribute("transform", `translate(${c.x} ${c.y})`); if (k < 1) requestAnimationFrame(f); }; f(); },
    async check(ctx) {
      if (!ctx.live) return; const right = ctx.cards.filter(c => c.placed === c.li).length; ctx.cards.forEach(c => c.g.classList.add(c.placed === c.li ? "right" : "wrong"));
      ctx.score = Math.round(right / 3 * 100); if (right === 3) { ctx.win("Perfect!"); return; }
      sfx("buzzer"); ctx.shake(); await wait(700);
      ctx.cards.forEach(c => { c.g.classList.remove("wrong"); c.g.classList.add("right"); this.move(c, ctx.slots[c.li].x, ctx.slots[c.li].y, 420); });
      await wait(700); if (right >= 1) ctx.win("Good!"); else ctx.fail("wrong");
    },
    frame() {},
    hint(ctx) { if (ctx.saidOnce && ctx.filled < 3) { const c = ctx.cards.find(c => c.placed < 0 && c.li === ctx.filled) || ctx.cards.find(c => c.placed < 0); if (c) ctx.ghost("tap", [[c.x + 50, c.y + 50]], { life: 2.6 }); } },
    async answer(ctx) { ctx.cards.forEach(c => this.move(c, ctx.slots[c.li].x, ctx.slots[c.li].y, 420)); await wait(500); },
    async bot(ctx, B) { while (ctx.live && !ctx.saidOnce) await wait(100); await wait(500); for (let i = 0; i < 3 && ctx.live; i++) { const c = ctx.cards.find(c => c.li === i); await B.tap(c.x + ctx.cwid / 2, c.y + 50); await wait(380); } await wait(1500); B.hide(); }
  };
}

/* ---------------- generic sets (phase B) by type, using a machine's rep animation ----------------
   R reps: tap on the beat ring for each rep (8 good reps); C cardio: tap steadily to keep the pace needle in the green zone;
   H hold: keep the body line steady (balance) while the hold timer runs. */
function makeSet(machine, type, o) {
  o = o || {};
  const chipR = g => IC.beat(g), chipC = g => { S("circle", { r: 26, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, g); S("path", { d: "M-16 8 A18 18 0 0 1 16 8", fill: "none", stroke: GREEN, "stroke-width": 7 }, g); S("path", { d: "M0 8 L10 -10", stroke: OL, "stroke-width": 4, "stroke-linecap": "round" }, g); }, chipH = g => IC.clock(g);
  if (type === "R") {
    const g = M.rhythm({ chip: chipR, need: o.need || 8, period: o.period || 1.1, wW: o.wW, wH: o.wH, scene: o.scene, sfx: "rep_tick",
      render: (ctx, ph, hits, n) => o.rep(ctx, Math.sin(clamp(ph, 0, 1) * Math.PI), hits) });
    g.en = o.en || "Do 8 good reps. Tap on the beat."; g.zh = o.zh || "跟著節拍點，做 8 下標準動作。"; g.duration = 22;
    g.timeUp = ctx => { const sc = Math.round(Math.min(1, ctx.hits / (o.need || 8)) * 100); ctx.score = sc; if (sc >= 40) ctx.win(); else ctx.fail("time"); };
    return g;
  }
  if (type === "C") {
    return { chip: chipC, en: o.en || "Keep a steady pace.", zh: o.zh || "保持穩定的速度。", duration: 24,
      build(ctx) {
        layout(ctx, o.wW, o.wH); ctx.sc = o.scene(ctx, ctx.L.world) || {}; const L = ctx.L;
        ctx.pace = 0; ctx.inT = 0; ctx.ph = 0;
        const cw = L.cbox.w, chh = L.cbox.h;
        const gc = ctx.land ? [cw / 2, 120] : [cw / 2 - 70, chh / 2 + 34];
        const gg = S("g", { transform: `translate(${gc[0]} ${gc[1]})` }, L.ctrl);
        S("path", { d: "M-60 0 A60 60 0 0 1 60 0", fill: "none", stroke: "#e3d3b8", "stroke-width": 16 }, gg);
        S("path", { d: `M${-60 * Math.cos(Math.PI * .4)} ${-60 * Math.sin(Math.PI * .4)} A60 60 0 0 1 ${60 * Math.cos(Math.PI * .4)} ${-60 * Math.sin(Math.PI * .4)}`, fill: "none", stroke: GREEN, "stroke-width": 16 }, gg);
        ctx.needle = S("path", { d: "M0 0 L0 -54", stroke: OL, "stroke-width": 5, "stroke-linecap": "round" }, gg); S("circle", { r: 7, fill: OL }, gg);
        const bp = ctx.land ? [cw / 2, chh - 100] : [cw - 80, chh / 2];
        ctx.pad = button(L.ctrl, bp[0], bp[1], 46, roundBtn(GOLD, g => IC.foot(g)), () => { if (!ctx.live) return; ctx.acted(); ctx.pace = Math.min(1, ctx.pace + .13); sfx("ui_tap", 1.1); });
        ctx.timer = zoneTag(ctx, ...(ctx.land ? ctx.C2S(cw / 2, 30) : ctx.W2S(L.wW / 2, 24)));
      },
      frame(ctx, dt, t) {
        if (!ctx.live) return;
        ctx.pace = Math.max(0, ctx.pace - dt * .32);
        const a = (ctx.pace - .5) * Math.PI; ctx.needle.setAttribute("transform", `rotate(${a * 180 / Math.PI})`);
        const ok = ctx.pace > .3 && ctx.pace < .7; if (ok) ctx.inT += dt;
        ctx.ph += dt * (.4 + ctx.pace * 2.2);
        o.cycle(ctx, ctx.ph, ctx.pace);
        ctx.timer.set(ok ? "Steady!" : ctx.pace < .3 ? "Faster…" : "Too fast…", ok);
        ctx.score = Math.round(Math.min(1, ctx.inT / (t + .01) * 1.15) * 100);
      },
      timeUp(ctx) { const sc = Math.round(Math.min(1, ctx.inT / 15) * 100); ctx.score = sc; if (sc >= 40) ctx.win(); else ctx.fail("time"); },
      hint() {},
      async bot(ctx, B) { await wait(500); const q = ctx.C2S(ctx.pad.cx, ctx.pad.cy); while (ctx.live) { if (ctx.pace < .55) await B.tap(q[0], q[1]); await wait(30); } B.hide(); }
    };
  }
  // H hold
  const g = M.balance({ chip: chipH, need: o.need || 12, band: .3, scene: o.scene, wW: o.wW, wH: o.wH, render: o.hold, force: .6 });
  g.en = o.en || "Hold steady. Keep the line straight."; g.zh = o.zh || "穩住，保持一直線。"; g.duration = 20;
  g.timeUp = ctx => { const sc = Math.round(Math.min(1, ctx.inT / (o.need || 12)) * 100); ctx.score = sc; if (sc >= 40) ctx.win(); else ctx.fail("time"); };
  return g;
}

/* register one machine: steps {id: gameObject}; listen generated */
function register(machine, steps, set) {
  Mini2.games[machine] = steps;
  steps.listen = listenGame(machine);
  if (set) Mini2.sets[machine] = set;
}
Mini2.kit = { ik, legIK, armIK, LEN: L, person, mixPose, POSE, prop, IC, M, layout, button, roundBtn, arrowIcon, zoneTag, register, makeSet, personIcon, shade, colors: { SKIN, SHIRT, SHORTS, HAIR, GREEN, RED, GOLD, TEAL, METAL, DARK, PAD } };
})();
