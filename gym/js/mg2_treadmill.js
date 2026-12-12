/* Treadmill v2 mini-games (showcase). Back view: console on top, runner on the belt. */
(function () {
const { S, H, wait, clamp, lerp, drawHand, OL, sfx } = Mini2.util;
const SKIN = "#d09a74", SHIRT = "#3d7be0", SHORTS = "#263252", HAIR = "#3a2a20";

/* ---------- console (native 360 x 200) ---------- */
function drawConsole(g, onPress) {
  const btn = {};
  S("rect", { x: 0, y: 0, width: 360, height: 200, rx: 24, fill: "#3a425a", stroke: OL, "stroke-width": 4 }, g);
  S("rect", { x: 8, y: 8, width: 344, height: 184, rx: 18, fill: "none", stroke: "#56607c", "stroke-width": 3 }, g);
  // display
  S("rect", { x: 98, y: 16, width: 164, height: 66, rx: 9, fill: "#0d1b15", stroke: "#6c7896", "stroke-width": 3 }, g);
  const disp = S("text", { x: 172, y: 63, "text-anchor": "middle", "font-size": 38, "font-weight": 800, fill: "#6dffa8", "font-family": "ui-monospace,Menlo,monospace" }, g);
  disp.textContent = "0.0";
  const unit = S("text", { x: 250, y: 74, "text-anchor": "end", "font-size": 11, fill: "#6dffa8", "font-family": "ui-monospace,Menlo,monospace" }, g); unit.textContent = "km/h";
  const mk = (name, x, y, w, h, draw, label) => {
    const b = S("g", { class: "mg2-btn", "data-btn": name }, g);
    S("rect", { x: x - 10, y: y - 10, width: w + 20, height: h + 20, fill: "transparent" }, b); // bigger hit area
    const face = S("g", { class: "face", style: `transform-origin:${x + w / 2}px ${y + h / 2}px` }, b);
    draw(face, x, y, w, h);
    if (label) { const t = S("text", { x: x + w / 2, y: y + h + 13, "text-anchor": "middle", "font-size": 10.5, "font-weight": 800, fill: "#cfd6e6", "letter-spacing": ".06em" }, g); t.textContent = label; }
    b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); face.classList.remove("press"); void face.getBBox(); face.classList.add("press"); setTimeout(() => face.classList.remove("press"), 160); onPress && onPress(name, e); });
    btn[name] = { g: b, face, cx: x + w / 2, cy: y + h / 2 };
    return b;
  };
  const arrowBtn = up => (f, x, y, w, h) => {
    S("rect", { x, y: y + 3, width: w, height: h, rx: 10, fill: "#9aa3b5" }, f);
    S("rect", { x, y, width: w, height: h, rx: 10, fill: "#e8ecf3", stroke: OL, "stroke-width": 3 }, f);
    const cx = x + w / 2, cy = y + h / 2;
    S("path", { d: up ? `M${cx - 12} ${cy + 7} L${cx} ${cy - 8} L${cx + 12} ${cy + 7} Z` : `M${cx - 12} ${cy - 7} L${cx} ${cy + 8} L${cx + 12} ${cy - 7} Z`, fill: "#2a3144" }, f);
  };
  mk("incUp", 20, 24, 58, 44, arrowBtn(true));
  mk("incDn", 20, 76, 58, 44, arrowBtn(false), "INCLINE");
  mk("spdUp", 282, 24, 58, 44, arrowBtn(true));
  mk("spdDn", 282, 76, 58, 44, arrowBtn(false), "SPEED");
  mk("start", 100, 118, 62, 62, (f, x, y, w) => {
    const cx = x + w / 2, cy = y + w / 2;
    S("circle", { cx, cy: cy + 4, r: 31, fill: "#178a4a" }, f);
    S("circle", { cx, cy, r: 31, fill: "#2fc26b", stroke: OL, "stroke-width": 3.5 }, f);
    S("path", { d: `M${cx - 9} ${cy - 14} L${cx + 15} ${cy} L${cx - 9} ${cy + 14} Z`, fill: "#fff" }, f);
  }, null);
  mk("stop", 204, 120, 58, 58, (f, x, y, w) => {
    const cx = x + w / 2, cy = y + w / 2;
    S("circle", { cx, cy: cy + 4, r: 29, fill: "#a82a22" }, f);
    S("circle", { cx, cy, r: 29, fill: "#ff4a3d", stroke: OL, "stroke-width": 3.5 }, f);
    S("rect", { x: cx - 11, y: cy - 11, width: 22, height: 22, rx: 3, fill: "#fff" }, f);
  }, null);
  mk("sprint", 300, 140, 40, 40, (f, x, y, w) => {
    const cx = x + w / 2, cy = y + w / 2;
    S("circle", { cx, cy, r: 19, fill: "#ffb23e", stroke: OL, "stroke-width": 3 }, f);
    S("path", { d: `M${cx + 2} ${cy - 12} L${cx - 7} ${cy + 2} L${cx} ${cy + 2} L${cx - 3} ${cy + 13} L${cx + 8} ${cy - 3} L${cx + 1} ${cy - 3} Z`, fill: "#fff", stroke: OL, "stroke-width": 1.5 }, f);
  }, null);
  // labels under start/stop
  [["START", 131, 196], ["STOP", 233, 196]].forEach(([t, x, y]) => { const n = S("text", { x, y, "text-anchor": "middle", "font-size": 10.5, "font-weight": 800, fill: "#cfd6e6", "letter-spacing": ".06em" }, g); n.textContent = t; });
  // safety key slot
  S("circle", { cx: 182, cy: 150, r: 15, fill: "#ffd23e", stroke: OL, "stroke-width": 3 }, g);
  S("circle", { cx: 182, cy: 150, r: 9.5, fill: "#e8322a", stroke: OL, "stroke-width": 2.5 }, g);
  return { btn, setDisp(t, col) { disp.textContent = t; disp.setAttribute("fill", col || "#6dffa8"); unit.setAttribute("fill", col || "#6dffa8"); }, key: [182, 159] };
}

/* ---------- runner, seen from behind ---------- */
function buildRunner(parent) {
  const g = S("g", {}, parent);
  const shadow = S("ellipse", { cx: 0, cy: 0, rx: 46, ry: 9, fill: "rgba(0,0,0,.28)" }, g);
  const legs = {};
  ["L", "R"].forEach(k => {
    legs[k] = {
      o: S("line", { stroke: OL, "stroke-width": 21, "stroke-linecap": "round" }, g),
      s: S("line", { stroke: SKIN, "stroke-width": 15, "stroke-linecap": "round" }, g),
      sock: S("line", { stroke: "#fff", "stroke-width": 15, "stroke-linecap": "butt" }, g),
      shoe: S("g", {}, g)
    };
    S("rect", { x: -14, y: -13, width: 28, height: 17, rx: 7, fill: "#e9edf3", stroke: OL, "stroke-width": 3 }, legs[k].shoe);
    S("rect", { x: -14, y: -4, width: 28, height: 8, rx: 4, fill: "#ff5a4e", stroke: OL, "stroke-width": 2.5 }, legs[k].shoe);
  });
  const up = S("g", {}, g); // upper body (bobs)
  const arms = {};
  ["L", "R"].forEach(k => {
    arms[k] = { o: S("line", { stroke: OL, "stroke-width": 19, "stroke-linecap": "round" }, up), s: S("line", { stroke: SKIN, "stroke-width": 13, "stroke-linecap": "round" }, up) };
  });
  S("path", { d: "M-31 -116 L31 -116 L35 -76 L4 -76 L0 -84 L-4 -76 L-35 -76 Z", fill: SHORTS, stroke: OL, "stroke-width": 3.5, "stroke-linejoin": "round" }, up);
  S("path", { d: "M-38 -170 C-40 -150 -34 -128 -31 -112 L31 -112 C34 -128 40 -150 38 -170 C26 -182 -26 -182 -38 -170 Z", fill: SHIRT, stroke: OL, "stroke-width": 3.5 }, up);
  S("path", { d: "M-31 -116 L31 -116", stroke: "#1c2440", "stroke-width": 5 }, up);
  // sleeves
  S("path", { d: "M-38 -170 L-50 -146 L-36 -140 Z", fill: SHIRT, stroke: OL, "stroke-width": 3, "stroke-linejoin": "round" }, up);
  S("path", { d: "M38 -170 L50 -146 L36 -140 Z", fill: SHIRT, stroke: OL, "stroke-width": 3, "stroke-linejoin": "round" }, up);
  S("rect", { x: -9, y: -192, width: 18, height: 16, fill: SKIN, stroke: OL, "stroke-width": 3 }, up);
  S("ellipse", { cx: -22, cy: -206, rx: 5, ry: 7, fill: SKIN, stroke: OL, "stroke-width": 2.5 }, up);
  S("ellipse", { cx: 22, cy: -206, rx: 5, ry: 7, fill: SKIN, stroke: OL, "stroke-width": 2.5 }, up);
  S("circle", { cx: 0, cy: -210, r: 23, fill: HAIR, stroke: OL, "stroke-width": 3.5 }, up);
  S("path", { d: "M-12 -222 Q0 -228 12 -222", stroke: "#5a4232", "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, up);
  const sweat = S("g", { opacity: 0 }, up);
  [[-30, -214], [30, -220], [-36, -196]].forEach(([x, y]) => S("path", { d: `M${x} ${y - 7} Q${x + 5} ${y} ${x} ${y + 4} Q${x - 5} ${y} ${x} ${y - 7} Z`, fill: "#8fd3ff", stroke: OL, "stroke-width": 1.5 }, sweat));
  const R = {
    g, x: 0, z: 0, phase: 0, speed: 0, mode: "straddle", spread: 1, wob: 0, hop: 0, base: [0, 0], s: 1, beltHalf: 80, offX: 0,
    hip() { return this.toStage(26, -114); },
    toStage(lx, ly) { const sc = this.s * (1 + this.z / 420); return [this.base[0] + this.x + this.offX + lx * sc, this.base[1] + this.z - this.hop + ly * sc]; },
    update(dt) {
      const sp = this.speed;
      const moving = this.mode === "walk" && sp > 0.05;
      if (moving) this.phase += dt * Math.PI * 2 * (0.75 + sp * 0.17);
      const run = sp > 7;
      const target = this.mode === "straddle" ? 1 : 0;
      this.spread += (target - this.spread) * Math.min(1, dt * 9);
      this.wob = Math.max(0, this.wob - dt * 1.6);
      const sc = this.s * (1 + this.z / 420);
      const rot = Math.sin(performance.now() / 70) * 14 * this.wob;
      g.setAttribute("transform", `translate(${this.base[0] + this.x + this.offX} ${this.base[1] + this.z - this.hop}) scale(${sc}) rotate(${rot})`);
      const footOut = (this.beltHalf + 11) / sc;
      const lift = run ? 20 : 11;
      ["L", "R"].forEach((k, i) => {
        const sgn = i ? 1 : -1;
        const ph = this.phase + (i ? Math.PI : 0);
        const l = moving ? Math.max(0, Math.sin(ph)) * lift : 0;
        const fx = lerp(sgn * 15, sgn * footOut, this.spread);
        const fy = -l - 2;
        const hx = sgn * 14, hy = -84;
        const L = legs[k];
        [L.o, L.s].forEach(n => { n.setAttribute("x1", hx); n.setAttribute("y1", hy); n.setAttribute("x2", fx); n.setAttribute("y2", fy - 10); });
        const dx = fx - hx, dy = fy - 10 - hy, len = Math.hypot(dx, dy) || 1;
        L.sock.setAttribute("x1", fx - dx / len * 14); L.sock.setAttribute("y1", fy - 10 - dy / len * 14); L.sock.setAttribute("x2", fx); L.sock.setAttribute("y2", fy - 10);
        L.shoe.setAttribute("transform", `translate(${fx} ${fy}) scale(${1 - l / 60})`);
        const a = arms[k];
        const sw = moving ? Math.sin(ph + Math.PI) * (run ? 16 : 9) : 0;
        const hand = run ? [sgn * 50, -128 + sw] : [sgn * 46 + (this.wob ? sgn * 30 * Math.sin(performance.now() / 60 + i) * this.wob : 0), -100 + sw * 0.6 - this.wob * 40];
        [a.o, a.s].forEach(n => { n.setAttribute("x1", sgn * 40); n.setAttribute("y1", -160); n.setAttribute("x2", hand[0]); n.setAttribute("y2", hand[1]); });
      });
      const bob = moving ? Math.abs(Math.sin(this.phase)) * (run ? 6 : 3) : 0;
      up.setAttribute("transform", `translate(0 ${-bob})`);
      sweat.setAttribute("opacity", sp > 7.5 ? 0.6 + 0.4 * Math.sin(performance.now() / 120) : 0);
      shadow.setAttribute("rx", 46 + this.spread * 40);
    }
  };
  return R;
}

/* ---------- speed gauge card (native 112 x 100) ---------- */
function buildGauge(g) {
  S("rect", { x: 0, y: 0, width: 112, height: 100, rx: 14, fill: "#fff", stroke: OL, "stroke-width": 3 }, g);
  const cx = 56, cy = 72, r = 40, MAX = 12;
  const ang = v => Math.PI + (clamp(v, 0, MAX) / MAX) * Math.PI;
  const arc = (a, b, col, w) => {
    const a0 = ang(a), a1 = ang(b);
    S("path", { d: `M${cx + Math.cos(a0) * r} ${cy + Math.sin(a0) * r} A${r} ${r} 0 0 1 ${cx + Math.cos(a1) * r} ${cy + Math.sin(a1) * r}`, stroke: col, "stroke-width": w || 13, fill: "none" }, g);
  };
  arc(0, 4, "#8fd3ff"); arc(5.5, 8, "#ffb23e"); arc(8, 12, "#ff5a4e"); const green = S("g", {}, g);
  const gz = S("path", { stroke: "#2fc26b", "stroke-width": 17, fill: "none", class: "mg2-greenzone" }, green);
  const setZone = (lo, hi) => { const a0 = ang(lo), a1 = ang(hi); gz.setAttribute("d", `M${cx + Math.cos(a0) * r} ${cy + Math.sin(a0) * r} A${r} ${r} 0 0 1 ${cx + Math.cos(a1) * r} ${cy + Math.sin(a1) * r}`); walker.setAttribute("transform", `translate(${cx + Math.cos(ang((lo + hi) / 2)) * 22} ${cy + Math.sin(ang((lo + hi) / 2)) * 22 - 4}) scale(.55)`); };
  // walker icon (green zone) and runner icon (red zone)
  const walker = S("g", { transform: `translate(${cx + Math.cos(ang(4.75)) * 22} ${cy + Math.sin(ang(4.75)) * 22 - 4}) scale(.55)` }, g);
  S("circle", { cx: 0, cy: -14, r: 5, fill: "#2fc26b" }, walker); S("path", { d: "M0 -8 L0 6 M0 6 L-6 16 M0 6 L6 16 M0 -4 L-7 4 M0 -4 L7 2", stroke: "#2fc26b", "stroke-width": 3.5, "stroke-linecap": "round" }, walker);
  const runner = S("g", { transform: `translate(${cx + Math.cos(ang(10.4)) * 23} ${cy + Math.sin(ang(10.4)) * 23}) scale(.55)` }, g);
  S("circle", { cx: 3, cy: -14, r: 5, fill: "#ff5a4e" }, runner); S("path", { d: "M2 -8 L-2 5 M-2 5 L-12 12 M-2 5 L8 16 M1 -5 L10 -1 M1 -5 L-9 -6", stroke: "#ff5a4e", "stroke-width": 3.5, "stroke-linecap": "round" }, runner);
  setZone(4, 5.5);
  const needle = S("line", { x1: cx, y1: cy, x2: cx - 34, y2: cy, stroke: OL, "stroke-width": 4, "stroke-linecap": "round" }, g);
  S("circle", { cx, cy, r: 6, fill: OL }, g);
  const num = S("text", { x: cx, y: 94, "text-anchor": "middle", "font-size": 12, "font-weight": 800, fill: OL }, g);
  let shown = 0;
  return {
    set(v, dt) { shown += (v - shown) * Math.min(1, (dt || 1) * 10); const a = ang(shown); needle.setAttribute("x2", cx + Math.cos(a) * 34); needle.setAttribute("y2", cy + Math.sin(a) * 34); num.textContent = v.toFixed(1) + " km/h"; },
    green, setZone
  };
}

/* ---------- full scene ---------- */
function buildTread(ctx, o) {
  o = o || {};
  const land = ctx.land;
  const W = land ? 640 : 400, Hh = land ? 400 : 560;
  const svg = ctx.svg(W, Hh);
  const L = land
    ? { con: [14, 92, .88], belt: { cx: 480, top: 14, bot: 400, tw: 106, bw: 122 }, run: [480, 372, 1.0], gauge: [28, 284, .95], rails: [[410, 100, 404, 250], [550, 100, 556, 250]], off: [100, 340], rail: 20 }
    : { con: [10, 8, 1.055], belt: { cx: 200, top: 222, bot: 560, tw: 124, bw: 142 }, run: [200, 530, 1.22], gauge: [4, 440, 1], rails: [[50, 196, 104, 384], [350, 196, 296, 384]], off: [56, 480], rail: 22 };
  // backdrop
  const defs = S("defs", {}, svg);
  const lg = S("linearGradient", { id: "mg2wall", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  S("stop", { offset: 0, "stop-color": "#fff4e2" }, lg); S("stop", { offset: 1, "stop-color": "#ffe1b8" }, lg);
  S("rect", { x: 0, y: 0, width: W, height: Hh, fill: "url(#mg2wall)" }, svg);
  const fy = land ? 210 : 330;
  S("rect", { x: 0, y: fy, width: W, height: Hh - fy, fill: "#e8c99b" }, svg);
  for (let i = 0; i < 8; i++) S("line", { x1: 0, y1: fy + i * i * 5 + 4, x2: W, y2: fy + i * i * 5 + 4, stroke: "#d8b685", "stroke-width": 2 }, svg);
  // belt + rails
  const B = L.belt;
  const halfAt = y => lerp(B.tw, B.bw, (y - B.top) / (B.bot - B.top)) / 2;
  const rw = L.rail;
  S("path", { d: `M${B.cx - B.tw / 2 - rw} ${B.top} L${B.cx + B.tw / 2 + rw} ${B.top} L${B.cx + B.bw / 2 + rw + 4} ${B.bot} L${B.cx - B.bw / 2 - rw - 4} ${B.bot} Z`, fill: "#b9c2cf", stroke: OL, "stroke-width": 4, "stroke-linejoin": "round" }, svg);
  S("path", { d: `M${B.cx - B.tw / 2} ${B.top} L${B.cx + B.tw / 2} ${B.top} L${B.cx + B.bw / 2} ${B.bot} L${B.cx - B.bw / 2} ${B.bot} Z`, fill: "#2b2f3a", stroke: OL, "stroke-width": 3 }, svg);
  const chev = S("g", {}, svg);
  const lines = [];
  for (let i = 0; i < 10; i++) lines.push(S("path", { stroke: "#4b5263", "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, chev));
  const zoneG = S("g", {}, svg);
  // handrails
  const rails = S("g", {}, svg);
  // console
  const con = S("g", { transform: `translate(${L.con[0]} ${L.con[1]}) scale(${L.con[2]})` }, svg);
  const press = { cb: null };
  const C = drawConsole(con, (n, e) => { sfx("ui_tap", n === "spdUp" ? 1.15 : n === "spdDn" ? 0.9 : 1); ctx.acted(); press.cb && press.cb(n, e); });
  const conPt = (x, y) => [L.con[0] + x * L.con[2], L.con[1] + y * L.con[2]];
  L.rails.forEach(([x1, y1, x2, y2]) => {
    S("line", { x1, y1, x2, y2, stroke: OL, "stroke-width": 16, "stroke-linecap": "round" }, rails);
    S("line", { x1, y1, x2, y2, stroke: "#cfd6e0", "stroke-width": 10, "stroke-linecap": "round" }, rails);
  });
  // cord + runner layers
  const cordL = S("g", {}, svg);
  const runL = S("g", {}, svg);
  const R = o.noRunner ? null : buildRunner(runL);
  if (R) { R.base = [L.run[0], L.run[1]]; R.s = L.run[2]; R.beltHalf = halfAt(L.run[1]); }
  const cordO = S("path", { fill: "none", stroke: OL, "stroke-width": 7, "stroke-linecap": "round" }, cordL);
  const cordS = S("path", { fill: "none", stroke: "#e8322a", "stroke-width": 4, "stroke-linecap": "round" }, cordL);
  const clipG = S("g", {}, svg);
  const clipBody = S("g", {}, clipG);
  S("rect", { x: -11, y: -7, width: 22, height: 15, rx: 4, fill: "#c8ced8", stroke: OL, "stroke-width": 3 }, clipBody);
  S("rect", { x: -8, y: 4, width: 16, height: 10, rx: 2, fill: "#8d96a6", stroke: OL, "stroke-width": 2.5 }, clipBody);
  const keyPt = conPt(C.key[0], C.key[1]);
  const T = {
    svg, L, C, R, land, W, H: Hh, halfAt, conPt, press, belt: 0, beltOff: 0,
    clip: o.clip || "hip", clipPos: [keyPt[0] + (land ? 50 : 70), keyPt[1] + (land ? 40 : 70)], sag: 1, gauge: null, zoneG,
    btnPt(n) { const b = C.btn[n]; return conPt(b.cx, b.cy); },
    cordTo() { return this.clip === "hip" && R ? R.hip() : this.clipPos; },
    frame(dt) {
      this.beltOff = (this.beltOff + this.belt * dt * 0.09) % 1;
      lines.forEach((p, i) => {
        const u = ((i / lines.length) + this.beltOff) % 1;
        const y = B.top + u * (B.bot - B.top), h = halfAt(y) - 10;
        p.setAttribute("d", `M${B.cx - h} ${y} Q${B.cx} ${y + 6 + u * 8} ${B.cx + h} ${y}`);
        p.setAttribute("stroke-width", 3 + u * 4);
      });
      if (R) { R.speed = this.belt; R.update(dt); }
      if (this.clip === "none") { cordL.setAttribute("opacity", 0); clipG.setAttribute("opacity", 0); return; }
      const e = this.cordTo();
      const mx = (keyPt[0] + e[0]) / 2, my = (keyPt[1] + e[1]) / 2 + 46 * this.sag;
      const d = `M${keyPt[0]} ${keyPt[1]} Q${mx} ${my} ${e[0]} ${e[1]}`;
      cordO.setAttribute("d", d); cordS.setAttribute("d", d);
      clipG.setAttribute("transform", `translate(${e[0]} ${e[1]})`);
    }
  };
  if (o.gauge) {
    const gg = S("g", { transform: `translate(${L.gauge[0]} ${L.gauge[1]}) scale(${L.gauge[2]})` }, svg);
    T.gauge = buildGauge(gg);
  }
  T.clipG = clipG;
  T.frame(0);
  return T;
}

/* ---------- chips for the coach bubble ---------- */
const chip = {
  clip(s) { S("circle", { cx: -14, cy: -14, r: 14, fill: "#ffd23e", stroke: OL, "stroke-width": 3 }, s); S("circle", { cx: -14, cy: -14, r: 8, fill: "#e8322a", stroke: OL, "stroke-width": 2.5 }, s);
    S("path", { d: "M-14 -6 Q-10 22 14 14", fill: "none", stroke: "#e8322a", "stroke-width": 4 }, s); S("rect", { x: 6, y: 6, width: 22, height: 15, rx: 4, fill: "#c8ced8", stroke: OL, "stroke-width": 3 }, s); },
  start(s) { S("circle", { r: 30, fill: "#2fc26b", stroke: OL, "stroke-width": 4 }, s); S("path", { d: "M-9 -14 L15 0 L-9 14 Z", fill: "#fff" }, s); },
  stop(s) { S("circle", { r: 30, fill: "#ff4a3d", stroke: OL, "stroke-width": 4 }, s); S("rect", { x: -11, y: -11, width: 22, height: 22, rx: 3, fill: "#fff" }, s); },
  up(s) { S("rect", { x: -28, y: -22, width: 56, height: 44, rx: 10, fill: "#e8ecf3", stroke: OL, "stroke-width": 3.5 }, s); S("path", { d: "M-13 8 L0 -9 L13 8 Z", fill: "#2a3144" }, s); },
  down(s) { S("rect", { x: -28, y: -22, width: 56, height: 44, rx: 10, fill: "#e8ecf3", stroke: OL, "stroke-width": 3.5 }, s); S("path", { d: "M-13 -8 L0 9 L13 -8 Z", fill: "#2a3144" }, s); },
  middle(s) { S("rect", { x: -18, y: -32, width: 36, height: 64, rx: 6, fill: "#2b2f3a", stroke: OL, "stroke-width": 3 }, s); S("ellipse", { cx: 0, cy: 4, rx: 12, ry: 9, fill: "none", stroke: "#3ee0c2", "stroke-width": 4 }, s); S("circle", { cx: 0, cy: 4, r: 5, fill: SHIRT }, s); },
  towel(s) { S("path", { d: "M-26 -18 L22 -24 L28 18 L-20 24 Z", fill: "#fff", stroke: OL, "stroke-width": 3.5 }, s); S("path", { d: "M-22 -4 L25 -10 M-21 8 L26 2", stroke: "#3ee0c2", "stroke-width": 4 }, s); S("text", { x: 20, y: -16, "font-size": 18, fill: "#ffd23e" }, s).textContent = "✦"; },
  ear(s) { S("circle", { r: 30, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, s); S("path", { d: "M-12 -8 L-4 -8 L6 -16 L6 16 L-4 8 L-12 8 Z", fill: OL }, s); S("path", { d: "M12 -8 Q18 0 12 8 M16 -14 Q26 0 16 14", stroke: OL, "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, s); }
};

/* ---------- step games ---------- */
const G = {};

/* t1: drag the red clip onto the waistband */
G.t1 = {
  chip: chip.clip,
  build(ctx) {
    const T = ctx.T = buildTread(ctx, { clip: "free" });
    T.R.mode = "straddle"; T.sag = 1;
    const hip = T.R.hip();
    const ring = ctx.ring = S("circle", { cx: hip[0], cy: hip[1], r: 22, fill: "rgba(62,224,194,.25)", stroke: "#3ee0c2", "stroke-width": 4, "stroke-dasharray": "7 6", class: "mg2-target" }, T.svg);
    T.svg.insertBefore(ring, T.clipG);
    let drag = false, off = [0, 0];
    const hit = S("circle", { r: 34, fill: "transparent", class: "mg2-grab" }, T.clipG);
    hit.addEventListener("pointerdown", e => { if (!ctx.live) return; e.preventDefault(); drag = true; ctx.acted(); const p = ctx.toSvg(e); off = [T.clipPos[0] - p.x, T.clipPos[1] - p.y]; sfx("dumbbell_pickup", 1.4); T.clipG.classList.add("held"); });
    const mv = e => { if (!drag) return; const p = ctx.toSvg(e); T.clipPos = [p.x + off[0], p.y + off[1]]; };
    const upf = e => {
      if (!drag) return; drag = false; T.clipG.classList.remove("held");
      const hp = T.R.hip();
      if (Math.hypot(T.clipPos[0] - hp[0], T.clipPos[1] - hp[1]) < 48) this.snap(ctx);
      else { sfx("cartoon_boing"); ctx.score -= 5; const from = T.clipPos.slice(), to = ctx.home; let k = 0; const back = () => { k += 0.08; T.clipPos = [lerp(from[0], to[0], k), lerp(from[1], to[1], k)]; if (k < 1) requestAnimationFrame(back); }; back(); }
    };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", upf);
    ctx.onFrame(() => { if (!ctx.live) { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", upf); } });
    ctx.home = T.clipPos.slice();
  },
  async snap(ctx) {
    const T = ctx.T; T.clip = "hip"; ctx.ring.remove();
    sfx("stack_clink", 1.3); const hp = T.R.hip(); ctx.burst(hp[0], hp[1], 10);
    ctx.coach.setPose("thumb");
    await wait(350);
    // tug test: runner leans back, cord goes tight and holds
    const z0 = T.R.z; let k = 0;
    await new Promise(r => { const f = () => { k += 0.07; T.R.z = z0 + Math.sin(Math.min(1, k) * Math.PI) * 22; T.sag = 1 - Math.sin(Math.min(1, k) * Math.PI) * 0.95; if (k < 1) requestAnimationFrame(f); else r(); }; f(); });
    sfx("rep_tick");
    ctx.win("Nice!");
  },
  frame(ctx, dt) { ctx.T.frame(dt); if (ctx.ring) { const hp = ctx.T.R.hip(); ctx.ring.setAttribute("cx", hp[0]); ctx.ring.setAttribute("cy", hp[1]); } },
  hint(ctx) { const hp = ctx.T.R.hip(); ctx.ghost("drag", [ctx.T.clipPos, hp], { dur: 1.2, life: 3.6 }); },
  async answer(ctx) { const T = ctx.T, from = T.clipPos.slice(), to = T.R.hip(); for (let k = 0; k <= 1; k += 0.05) { T.clipPos = [lerp(from[0], to[0], k), lerp(from[1], to[1], k)]; T.frame(0.016); await wait(16); } T.clip = "hip"; T.frame(0.016); sfx("stack_clink"); await wait(500); },
  async bot(ctx, B) { await wait(1700); const hp = ctx.T.R.hip(); await B.drag([ctx.T.clipPos, [lerp(ctx.T.clipPos[0], hp[0], .5) + 20, lerp(ctx.T.clipPos[1], hp[1], .5)], hp], 1000); await wait(1800); B.hide(); }
};

/* t2: press START (not the sprint button) */
G.t2 = {
  chip: chip.start,
  build(ctx) {
    const T = ctx.T = buildTread(ctx, { clip: "hip" });
    T.R.mode = "straddle";
    T.C.btn.start.g.classList.add("mg2-glowbtn");
    let started = false, busy = false;
    T.press.cb = async n => {
      if (!ctx.live || busy) return;
      if (n === "start" && !started) {
        started = true; busy = true; T.C.btn.start.g.classList.remove("mg2-glowbtn");
        for (const c of ["3", "2", "1"]) { T.C.setDisp(c, "#ffd23e"); sfx("count_beep", 1.35); await wait(380); }
        T.C.setDisp("0.8"); sfx("belt_whir", 0.8); T.belt = 0.8;
        await wait(250); T.R.mode = "walk"; sfx("footstep");
        await wait(1300); ctx.win();
      } else if (n === "sprint") {
        busy = true; T.C.setDisp("16.0", "#ff5a4e"); T.belt = 16; sfx("belt_whir", 1.6); T.R.wob = 1.4; sfx("crowd_ooh");
        ctx.penalty(35, "Too fast!");
        await wait(1000); T.belt = 0; T.C.setDisp("0.0"); busy = false;
      } else if (!started) { ctx.penalty(10); }
    };
  },
  frame(ctx, dt) { ctx.T.frame(dt); },
  hint(ctx) { ctx.ghost("tap", [ctx.T.btnPt("start")], { life: 3 }); },
  async answer(ctx) { const T = ctx.T; T.C.btn.start.g.classList.add("mg2-glowbtn"); T.C.setDisp("0.8"); T.belt = 0.8; T.R.mode = "walk"; for (let i = 0; i < 40; i++) { T.frame(0.016); await wait(16); } },
  async bot(ctx, B) { await wait(1900); const p = ctx.T.btnPt("start"); await B.tap(p[0], p[1]); await wait(2500); B.hide(); }
};

/* t3 / t5: speed into the green walking zone with the arrows */
function speedGame(slow) {
  return {
    chip: slow ? chip.down : chip.up,
    build(ctx) {
      const T = ctx.T = buildTread(ctx, { clip: "hip", gauge: true });
      T.R.mode = "walk"; T.R.x = 0;
      ctx.spd = slow ? 11 : 0.8; T.belt = ctx.spd;
      ctx.green = 0; ctx.taps = []; ctx.warned = false;
      T.C.btn[slow ? "spdDn" : "spdUp"].g.classList.add("mg2-glowbtn");
      T.press.cb = n => {
        if (!ctx.live) return;
        if (n === "spdUp" || n === "spdDn") {
          const now = performance.now();
          ctx.taps.push(now); ctx.taps = ctx.taps.slice(-4);
          ctx.spd = clamp(ctx.spd + (n === "spdUp" ? 0.5 : -0.5), 0.5, 12);
          sfx("count_beep", 0.8 + ctx.spd / 10);
          if (!slow && n === "spdUp" && ctx.taps.length === 4 && now - ctx.taps[0] < 700) {
            ctx.spd = Math.max(0.8, ctx.spd - 1.5); T.R.wob = 1.2; ctx.taps = []; sfx("shoe_squeak"); ctx.penalty(15, "Easy!");
          }
        } else if (n === "sprint") { ctx.spd = 12; T.R.wob = 1.2; ctx.penalty(20, "Too fast!"); }
        else if (n === "stop" || n === "start") { ctx.penalty(8); }
      };
    },
    frame(ctx, dt) {
      const T = ctx.T;
      T.belt += (ctx.spd - T.belt) * Math.min(1, dt * 4);
      T.C.setDisp(ctx.spd.toFixed(1), ctx.spd > 8 ? "#ff7a6e" : ctx.spd >= 4 && ctx.spd <= 5.5 ? "#6dffa8" : "#ffd23e");
      T.gauge.set(ctx.spd, dt);
      const ok = ctx.spd >= 4 && ctx.spd <= 5.5;
      T.gauge.green.classList.toggle("on", ok);
      ctx.green = ok ? ctx.green + dt : 0;
      if (!slow && ctx.spd > 5.5 && !ctx.warned) { ctx.warned = true; ctx.stamp("Too fast!", false); sfx("crowd_ooh"); }
      T.frame(dt);
      if (ctx.green >= 1.2) ctx.win(ctx.score >= 95 ? "Just right!" : null);
    },
    hint(ctx) { ctx.ghost("tap", [ctx.T.btnPt(slow ? "spdDn" : "spdUp")], { every: 0.8, life: 3.2 }); },
    async answer(ctx) { const T = ctx.T; ctx.spd = 4.5; for (let i = 0; i < 50; i++) { T.belt += (4.5 - T.belt) * 0.1; T.gauge.set(4.5, 0.016); T.C.setDisp("4.5"); T.frame(0.016); await wait(16); } },
    async bot(ctx, B) {
      await wait(1900);
      const p = ctx.T.btnPt(slow ? "spdDn" : "spdUp");
      const n = slow ? 12 : 7;
      for (let i = 0; i < n && ctx.live; i++) { await B.tap(p[0], p[1]); await wait(slow ? 150 : 300); }
      await wait(2000); B.hide();
    }
  };
}
G.t3 = speedGame(false);
G.t5 = speedGame(true);

/* t4: keep the runner in the middle of the belt */
G.t4 = {
  chip: chip.middle,
  build(ctx) {
    const T = ctx.T = buildTread(ctx, { clip: "hip" });
    T.R.mode = "walk"; T.belt = 5; T.R.x = 24; T.R.z = 16;
    T.C.setDisp("5.0");
    const b = T.R.base;
    const zone = ctx.zone = S("ellipse", { cx: b[0], cy: b[1], rx: 40, ry: 13, fill: "rgba(62,224,194,.22)", stroke: "#3ee0c2", "stroke-width": 4, "stroke-dasharray": "8 6" }, T.zoneG);
    const pr = ctx.prog = S("ellipse", { cx: b[0], cy: b[1], rx: 52, ry: 18, fill: "none", stroke: "#ffd23e", "stroke-width": 7, pathLength: 100, "stroke-dasharray": "0 100", transform: `rotate(-90 ${b[0]} ${b[1]})` }, T.zoneG);
    pr.setAttribute("transform", "");
    ctx.vx = 0; ctx.stay = 0; ctx.drag = false; ctx.cool = 0;
    T.svg.addEventListener("pointerdown", e => { if (!ctx.live) return; e.preventDefault(); ctx.acted(); const p = ctx.toSvg(e); ctx.drag = true; ctx.grab = [T.R.x - p.x, T.R.z - p.y]; ctx.tgt = [T.R.x, T.R.z]; });
    const mv = e => { if (!ctx.drag) return; const p = ctx.toSvg(e); ctx.tgt = [p.x + ctx.grab[0], p.y + ctx.grab[1]]; };
    const upf = () => { ctx.drag = false; };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", upf);
    ctx.onFrame(() => { if (!ctx.live) { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", upf); } });
  },
  frame(ctx, dt) {
    const T = ctx.T, R = T.R;
    ctx.cool = Math.max(0, ctx.cool - dt);
    ctx.vx = clamp(ctx.vx + (Math.random() - 0.5) * 140 * dt, -34, 34);
    if (ctx.drag && ctx.tgt) { R.x += (ctx.tgt[0] - R.x) * Math.min(1, dt * 9); R.z += (ctx.tgt[1] - R.z) * Math.min(1, dt * 9); }
    else if (ctx.t > 1.2) { R.x += ctx.vx * dt; R.z += 16 * dt; }
    const lim = T.halfAt(R.base[1]) - 8;
    if ((Math.abs(R.x) > lim || R.z > 58 || R.z < -70) && ctx.cool <= 0) {
      ctx.cool = 1.2; R.wob = 1.1; sfx("shoe_squeak"); ctx.penalty(15, "Whoa!");
      ctx.drag = false; R.x = clamp(R.x, -lim + 10, lim - 10) * 0.5; R.z = clamp(R.z, -40, 40) * 0.4;
    }
    const inz = Math.abs(R.x) < 30 && Math.abs(R.z) < 22;
    if (inz) { ctx.stay += dt; ctx.hp = (ctx.hp || 0) + dt; if (ctx.hp > 0.7) { ctx.hp = 0; const h = R.toStage(0, -200); ctx.burst(h[0], h[1], 3, "heart"); } }
    ctx.zone.classList.toggle("on", inz);
    ctx.prog.setAttribute("stroke-dasharray", `${Math.min(100, ctx.stay / 3 * 100)} 100`);
    T.frame(dt);
    if (ctx.stay >= 3) ctx.win("Nice!");
  },
  hint(ctx) { const R = ctx.T.R; const p = R.toStage(0, -120); const b = R.base; ctx.ghost("drag", [p, [b[0], b[1] - 120 * R.s]], { dur: 1.1, life: 3.4 }); },
  async answer(ctx) { const R = ctx.T.R; for (let i = 0; i < 40; i++) { R.x *= 0.88; R.z *= 0.88; ctx.T.frame(0.016); await wait(16); } },
  async bot(ctx, B) {
    await wait(1000);
    const R = ctx.T.R;
    let p = R.toStage(0, -120);
    await B.move(p[0], p[1]); B.down(p[0], p[1]);
    const b0 = R.base, s = R.s;
    const t0 = performance.now();
    while (ctx.live && performance.now() - t0 < 9000) {
      const k = Math.min(1, (performance.now() - t0) / 700);
      const cur = [lerp(p[0], b0[0], k), lerp(p[1], b0[1] - 120 * s, k)];
      await B.moveHeld(cur[0] + Math.sin(performance.now() / 300) * 4, cur[1]);
      await wait(40);
    }
    B.up(b0[0], b0[1] - 120 * s); B.hide();
  }
};

/* t6: press STOP, wait for the belt to stop, then step off */
G.t6 = {
  chip: chip.stop,
  build(ctx) {
    const T = ctx.T = buildTread(ctx, { clip: "hip" });
    T.R.mode = "walk"; T.belt = 5.5; ctx.phase = "run"; ctx.spd = 5.5;
    T.C.setDisp("5.5"); T.C.btn.stop.g.classList.add("mg2-glowbtn");
    // step-off button: shoe + arrow onto the side rail
    const [ox, oy] = T.L.off;
    const g = ctx.off = S("g", { class: "mg2-btn mg2-off dim" }, T.svg);
    const face = S("g", { class: "face", style: `transform-origin:${ox}px ${oy}px` }, g);
    S("circle", { cx: ox, cy: oy + 4, r: 36, fill: "#1f8a7a" }, face);
    S("circle", { cx: ox, cy: oy, r: 36, fill: "#3ee0c2", stroke: OL, "stroke-width": 4 }, face);
    S("path", { d: `M${ox - 20} ${oy + 10} C${ox - 20} ${oy - 4} ${ox - 12} ${oy - 12} ${ox - 2} ${oy - 12} L${ox + 4} ${oy - 2} C${ox + 14} ${oy} ${ox + 20} ${oy + 4} ${ox + 20} ${oy + 10} Z`, fill: "#fff", stroke: OL, "stroke-width": 3 }, face);
    S("path", { d: `M${ox - 4} ${oy - 24} L${ox + 16} ${oy - 24} M${ox + 9} ${oy - 31} L${ox + 17} ${oy - 24} L${ox + 9} ${oy - 17}`, stroke: OL, "stroke-width": 4, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, face);
    // wait icon (hourglass) shown while the belt slows
    const hg = ctx.hg = S("g", { opacity: 0, class: "mg2-hourglass" }, T.svg);
    const hx = ox, hy = oy - 74;
    S("circle", { cx: hx, cy: hy, r: 22, fill: "#fff", stroke: OL, "stroke-width": 3 }, hg);
    S("path", { d: `M${hx - 9} ${hy - 12} L${hx + 9} ${hy - 12} L${hx} ${hy} L${hx + 9} ${hy + 12} L${hx - 9} ${hy + 12} L${hx} ${hy} Z`, fill: "#ffd23e", stroke: OL, "stroke-width": 2.5, "stroke-linejoin": "round" }, hg);
    g.addEventListener("pointerdown", e => { e.preventDefault(); if (!ctx.live) return; ctx.acted(); face.classList.remove("press"); void face.getBBox(); face.classList.add("press"); this.stepOff(ctx); });
    T.press.cb = n => {
      if (!ctx.live) return;
      if (n === "stop" && ctx.phase === "run") {
        ctx.phase = "slow"; T.C.btn.stop.g.classList.remove("mg2-glowbtn"); sfx("slide_down", 0.8);
        hg.setAttribute("opacity", 1); ctx.coach.setPose("fingers", 5);
      } else if (ctx.phase === "run") ctx.penalty(10);
    };
  },
  stepOff(ctx) {
    const T = ctx.T;
    if (ctx.phase === "run" || ctx.phase === "slow") {
      T.R.wob = 1.3; sfx("shoe_squeak"); ctx.penalty(30, "Wait!");
      return;
    }
    if (ctx.phase !== "stopped") return;
    ctx.phase = "off"; ctx.off.classList.remove("glow");
    sfx("footstep"); T.R.mode = "straddle";
    setTimeout(() => { sfx("footstep", 1.1); let k = 0; const f = () => { k += 0.05; T.R.offX = Math.min(1, k) * (T.land ? 0 : 0) + Math.min(1, k) * (T.halfAt(T.R.base[1]) + 70); T.R.hop = Math.sin(Math.min(1, k) * Math.PI) * 30; if (k < 1) requestAnimationFrame(f); else ctx.win("Safe!"); }; f(); }, 450);
  },
  frame(ctx, dt) {
    const T = ctx.T;
    if (ctx.phase === "slow") {
      ctx.spd = Math.max(0, ctx.spd - dt * 1.7);
      T.C.setDisp(ctx.spd.toFixed(1), "#ffd23e");
      if (ctx.spd <= 0) { ctx.phase = "stopped"; T.C.setDisp("0.0"); T.R.mode = "stand"; ctx.hg.setAttribute("opacity", 0); ctx.off.classList.remove("dim"); ctx.off.classList.add("glow"); sfx("reveal_swoosh"); ctx.coach.setPose("point"); }
    }
    T.belt = ctx.spd; T.frame(dt);
    if (ctx.phase === "stopped" || ctx.phase === "off") { T.R.mode = ctx.phase === "off" ? "straddle" : "stand"; }
  },
  hint(ctx) { if (ctx.phase === "run") ctx.ghost("tap", [ctx.T.btnPt("stop")]); else if (ctx.phase === "stopped") ctx.ghost("tap", [ctx.T.L.off]); },
  async answer(ctx) { const T = ctx.T; T.belt = 0; T.C.setDisp("0.0"); T.R.mode = "straddle"; for (let i = 0; i < 40; i++) { T.frame(0.016); await wait(16); } },
  async bot(ctx, B) {
    await wait(2300); const p = ctx.T.btnPt("stop"); await B.tap(p[0], p[1]);
    while (ctx.live && ctx.phase !== "stopped") await wait(80);
    await wait(500); const o = ctx.T.L.off; await B.tap(o[0], o[1]); await wait(1500); B.hide();
  }
};

/* t7: wipe the sweat drops off the console and rails */
G.t7 = {
  chip: chip.towel,
  build(ctx) {
    const T = ctx.T = buildTread(ctx, { clip: "none", noRunner: true });
    T.belt = 0;
    const P = T.land
      ? [[60, 130], [150, 118], [250, 135], [110, 200], [210, 240], [290, 190], [400, 170], [560, 150], [175, 165]]
      : [[60, 52], [150, 40], [260, 60], [345, 120], [120, 170], [235, 190], [62, 260], [338, 268], [200, 112]].map(([x, y]) => [x, y]);
    ctx.drops = P.map(([x, y], i) => {
      const g = S("g", { transform: `translate(${x} ${y})`, class: "mg2-drop" }, T.svg);
      const s = 1.15 + (i % 3) * 0.2;
      S("path", { d: `M0 ${-16 * s} Q${12 * s} 0 0 ${10 * s} Q${-12 * s} 0 0 ${-16 * s} Z`, fill: "#8fd3ff", stroke: OL, "stroke-width": 2.5, opacity: .95 }, g);
      S("ellipse", { cx: -3 * s, cy: 0, rx: 2.5 * s, ry: 4 * s, fill: "#fff", opacity: .8 }, g);
      return { x, y, g, life: 1 };
    });
    const towel = ctx.towel = S("g", { class: "mg2-towel" }, T.svg);
    S("path", { d: "M-34 -24 L30 -32 L38 24 L-26 32 Z", fill: "#fff", stroke: OL, "stroke-width": 4 }, towel);
    S("path", { d: "M-30 -6 L33 -14 M-28 10 L35 2", stroke: "#3ee0c2", "stroke-width": 6 }, towel);
    ctx.tpos = T.land ? [560, 330] : [330, 470];
    towel.setAttribute("transform", `translate(${ctx.tpos[0]} ${ctx.tpos[1]}) rotate(-8)`);
    ctx.rub = false; ctx.last = null;
    T.press.cb = null;
    T.svg.addEventListener("pointerdown", e => { if (!ctx.live) return; e.preventDefault(); e.stopPropagation(); ctx.acted(); const p = ctx.toSvg(e); ctx.rub = true; ctx.last = [p.x, p.y]; ctx.tpos = [p.x, p.y]; towel.classList.add("held"); }, true);
    const mv = e => { if (!ctx.rub || !ctx.live) return; const p = ctx.toSvg(e); const d = Math.hypot(p.x - ctx.last[0], p.y - ctx.last[1]); ctx.last = [p.x, p.y]; ctx.tpos = [p.x, p.y]; this.scrub(ctx, p.x, p.y, d); };
    const upf = () => { ctx.rub = false; towel.classList.remove("held"); };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", upf);
    ctx.onFrame(() => { if (!ctx.live) { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", upf); } });
  },
  scrub(ctx, x, y, d) {
    ctx.drops.forEach(dr => {
      if (dr.life <= 0) return;
      if (Math.hypot(dr.x - x, dr.y - y) < 40) {
        dr.life -= d * 0.012;
        dr.g.setAttribute("opacity", Math.max(0, dr.life));
        dr.g.setAttribute("transform", `translate(${dr.x} ${dr.y}) scale(${0.6 + dr.life * 0.4})`);
        if (dr.life <= 0) { sfx("mash_pop", 0.9 + Math.random() * 0.5); ctx.burst(dr.x, dr.y, 5, "heart"); dr.g.remove(); }
      }
    });
    if (ctx.drops.every(d => d.life <= 0)) { sfx("star_chime"); ctx.win("Sparkly!"); }
  },
  frame(ctx, dt) { ctx.T.frame(dt); ctx.towel.setAttribute("transform", `translate(${ctx.tpos[0]} ${ctx.tpos[1]}) rotate(${-8 + Math.sin(performance.now() / 90) * (ctx.rub ? 6 : 0)})`); },
  hint(ctx) { const d = ctx.drops.find(d => d.life > 0); if (d) ctx.ghost("drag", [[d.x - 30, d.y], [d.x + 30, d.y - 6], [d.x - 30, d.y + 6], [d.x + 30, d.y]], { dur: 1.2, life: 3.4 }); },
  async answer(ctx) { for (const d of ctx.drops) if (d.life > 0) { d.g.remove(); d.life = 0; ctx.burst(d.x, d.y, 4); await wait(70); } },
  async bot(ctx, B) {
    await wait(1300);
    for (const d of ctx.drops) {
      if (!ctx.live) break;
      if (d.life <= 0) continue;
      await B.drag([[d.x - 28, d.y - 4], [d.x + 28, d.y + 2], [d.x - 28, d.y + 8], [d.x + 28, d.y - 6], [d.x - 20, d.y]], 420);
    }
    await wait(1500); B.hide();
  }
};

/* ---------- listen and order: picture cards, coach fingers 1-2-3 ---------- */
const THUMB = {
  t1(g) { chip.clip(g); },
  t2(g) { chip.start(g); },
  t3(g) { chip.up(S("g", { transform: "translate(-10 0)" }, g)); const w = S("g", { transform: "translate(26 2) scale(.9)" }, g); S("circle", { cx: 0, cy: -14, r: 6, fill: "#2fc26b" }, w); S("path", { d: "M0 -7 L0 7 M0 7 L-7 18 M0 7 L7 18 M0 -3 L-8 5 M0 -3 L8 3", stroke: "#2fc26b", "stroke-width": 4, "stroke-linecap": "round" }, w); },
  t4(g) { chip.middle(g); },
  t5(g) { chip.down(S("g", { transform: "translate(-10 0)" }, g)); S("path", { d: "M26 -16 Q33 -4 26 4 Q19 -4 26 -16 Z", fill: "#8fd3ff", stroke: OL, "stroke-width": 2.5 }, g); },
  t6(g) { chip.stop(S("g", { transform: "translate(-14 0) scale(.8)" }, g)); S("path", { d: "M14 10 C14 0 20 -6 28 -6 L32 2 C40 4 44 6 44 10 Z", fill: "#fff", stroke: OL, "stroke-width": 3 }, g); },
  t7(g) { chip.towel(g); }
};
const WORD = { t1: "Clip", t2: "Start", t3: "Faster", t4: "Middle", t5: "Slower", t6: "Stop", t7: "Wipe" };

G.listen = {
  chip: chip.ear,
  build(ctx) {
    const land = ctx.land;
    const W = land ? 640 : 400, Hh = land ? 400 : 560;
    const svg = ctx.svg(W, Hh);
    S("rect", { x: 0, y: 0, width: W, height: Hh, fill: "#fff4e2" }, svg);
    const lines = ctx.step.opts.lines;
    ctx.lines = lines;
    // slots with finger icons
    const slotY = land ? 34 : 90, cw = land ? 150 : 112, ch = land ? 120 : 112, gap = land ? 30 : 14;
    const sx0 = W / 2 - (cw * 3 + gap * 2) / 2;
    ctx.slots = [0, 1, 2].map(i => {
      const x = sx0 + i * (cw + gap);
      const g = S("g", { class: "mg2-slot" }, svg);
      S("rect", { x, y: slotY, width: cw, height: ch, rx: 16, fill: "rgba(255,255,255,.6)", stroke: "#c9b48e", "stroke-width": 4, "stroke-dasharray": "10 7" }, g);
      const hand = S("g", { transform: `translate(${x + cw / 2} ${slotY + ch / 2 + 22}) scale(1.1)`, opacity: .55 }, g);
      drawHand(hand, "fingers", i + 1, "#e8c9a8");
      return { x, y: slotY, g, card: null };
    });
    // cards
    const cardY = land ? 196 : 300;
    const order = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    if (order.every((v, i) => v === i)) order.push(order.shift());
    ctx.cards = order.map((li, k) => {
      const x = sx0 + k * (cw + gap), y = cardY;
      const g = S("g", { class: "mg2-card" }, svg);
      S("rect", { x: 0, y: 4, width: cw, height: ch, rx: 16, fill: "#c9b48e" }, g);
      S("rect", { x: 0, y: 0, width: cw, height: ch, rx: 16, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, g);
      const th = S("g", { transform: `translate(${cw / 2} ${ch / 2 - 10}) scale(${land ? 1.1 : 1})` }, g);
      const id = lines[li].id; (THUMB[id] || THUMB.t2)(th);
      const t = S("text", { x: cw / 2, y: ch - 12, "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: OL }, g); t.textContent = WORD[id] || "";
      const c = { li, g, x, y, home: [x, y], placed: -1 };
      g.setAttribute("transform", `translate(${x} ${y})`);
      g.addEventListener("pointerdown", e => { e.preventDefault(); if (!ctx.live) return; ctx.acted(); this.pick(ctx, c); });
      return c;
    });
    // replay button
    const rb = land ? [W / 2, Hh - 40] : [W / 2, Hh - 70];
    const rg = S("g", { class: "mg2-btn" }, svg);
    const rf = S("g", { class: "face", style: `transform-origin:${rb[0]}px ${rb[1]}px` }, rg);
    S("circle", { cx: rb[0], cy: rb[1] + 4, r: 34, fill: "#c98a2a" }, rf);
    S("circle", { cx: rb[0], cy: rb[1], r: 34, fill: "#ffd23e", stroke: OL, "stroke-width": 4 }, rf);
    const sp = S("g", { transform: `translate(${rb[0]} ${rb[1]}) scale(.9)` }, rf);
    S("path", { d: "M-14 -8 L-5 -8 L6 -17 L6 17 L-5 8 L-14 8 Z", fill: OL }, sp);
    S("path", { d: "M12 -8 Q18 0 12 8 M17 -14 Q27 0 17 14", stroke: OL, "stroke-width": 3.5, fill: "none", "stroke-linecap": "round" }, sp);
    rg.addEventListener("pointerdown", e => { e.preventDefault(); if (!ctx.live || ctx.saying) return; sfx("ui_tap"); this.say(ctx); });
    ctx.filled = 0;
    ctx.mini.clock.set(1);
  },
  start(ctx) { ctx.clockPaused = true; this.say(ctx); },
  async say(ctx) {
    ctx.saying = true; ctx.clockPaused = true;
    const gen = ctx._sayGen = (ctx._sayGen || 0) + 1;
    for (let i = 0; i < ctx.lines.length; i++) {
      if (!ctx.live) return;
      ctx.coach.setPose("fingers", i + 1);
      ctx.slots[i].g.classList.add("hot");
      const r = await AudioBus.sayLine(ctx.lines[i].id, 500);      // waits for the clip's real end (+0.5 s)
      ctx.slots[i].g.classList.remove("hot");
      if (r.cancelled && ctx._sayGen !== gen) return;               // a newer "listen again" owns the state
      if (r.cancelled) break;
    }
    ctx.coach.setPose("point");
    ctx.saying = false; ctx.clockPaused = false; ctx.saidOnce = true;
  },
  pick(ctx, c) {
    if (c.placed >= 0) return;
    const i = ctx.filled++;
    c.placed = i; const s = ctx.slots[i];
    sfx("whoosh", 1.2); sfx("ui_tap");
    this.moveCard(c, s.x, s.y);
    ctx.coach.setPose("fingers", i + 1); ctx.coach.talk(250);
    if (ctx.filled === 3) setTimeout(() => this.check(ctx), 450);
  },
  moveCard(c, x, y, ms) {
    const from = [c.x, c.y]; const t0 = performance.now(); ms = ms || 260;
    const f = () => { const k = Math.min(1, (performance.now() - t0) / ms); const e = 1 - Math.pow(1 - k, 3); c.x = lerp(from[0], x, e); c.y = lerp(from[1], y, e) - Math.sin(k * Math.PI) * 18; c.g.setAttribute("transform", `translate(${c.x} ${c.y})`); if (k < 1) requestAnimationFrame(f); };
    f();
  },
  async check(ctx) {
    if (!ctx.live) return;
    const right = ctx.cards.filter(c => c.placed === c.li).length;
    ctx.cards.forEach(c => c.g.classList.add(c.placed === c.li ? "right" : "wrong"));
    ctx.score = Math.round(right / 3 * 100);
    if (right === 3) { ctx.win("Perfect!"); return; }
    sfx("buzzer"); ctx.shake();
    await wait(700);
    ctx.cards.forEach(c => { c.g.classList.remove("wrong"); c.g.classList.add("right"); this.moveCard(c, ctx.slots[c.li].x, ctx.slots[c.li].y, 420); });
    await wait(700);
    if (right >= 1) ctx.win("Good!"); else ctx.fail("wrong");
  },
  frame() {},
  hint(ctx) { if (ctx.saidOnce && ctx.filled < 3) { const c = ctx.cards.find(c => c.placed < 0 && c.li === ctx.filled) || ctx.cards.find(c => c.placed < 0); if (c) ctx.ghost("tap", [[c.x + 50, c.y + 50]], { life: 2.6 }); } },
  async answer(ctx) { ctx.cards.forEach(c => this.moveCard(c, ctx.slots[c.li].x, ctx.slots[c.li].y, 420)); await wait(500); },
  async bot(ctx, B) {
    while (ctx.live && !ctx.saidOnce) await wait(100);
    await wait(500);
    for (let i = 0; i < 3 && ctx.live; i++) { const c = ctx.cards.find(c => c.li === i); const cw = ctx.land ? 150 : 112; await B.tap(c.x + cw / 2, c.y + 50); await wait(380); }
    await wait(1500); B.hide();
  }
};

/* ---------- the set (30 s interval walk): keep the speed in the zone the coach shows ---------- */
const chipWalk = s => { S("circle", { r: 30, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, s); const w = S("g", { transform: "scale(1.6)" }, s); S("circle", { cx: 0, cy: -11, r: 4.5, fill: "#2fc26b" }, w); S("path", { d: "M0 -6 L0 5 M0 5 L-5 13 M0 5 L5 13 M0 -3 L-6 3 M0 -3 L6 1", stroke: "#2fc26b", "stroke-width": 3.2, "stroke-linecap": "round" }, w); };
const chipJog = s => { S("circle", { r: 30, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, s); const w = S("g", { transform: "scale(1.6)" }, s); S("circle", { cx: 2, cy: -11, r: 4.5, fill: "#ff8a3d" }, w); S("path", { d: "M1 -6 L-2 4 M-2 4 L-10 9 M-2 4 L6 13 M0 -3 L8 0 M0 -3 L-8 -4", stroke: "#ff8a3d", "stroke-width": 3.2, "stroke-linecap": "round" }, w); };
const PLAN = [[0, 4, 5.5, "Walk.", "走路。", chipWalk], [10, 6.5, 8, "Now jog.", "現在慢跑。", chipJog], [20, 4, 5.5, "Walk again. Cool down.", "再走路，緩和一下。", chipWalk]];
Mini2.sets.treadmill = {
  en: "Walk.", zh: "走路。", duration: 30, chip: chipWalk,
  build(ctx) {
    const T = ctx.T = buildTread(ctx, { clip: "hip", gauge: true });
    T.R.mode = "walk"; ctx.spd = 4.5; T.belt = 4.5; ctx.inz = 0; ctx.all = 0; ctx.seg = 0; ctx.grace = 0;
    T.C.btn.spdUp.g.classList.add("mg2-glowbtn"); T.C.btn.spdDn.g.classList.add("mg2-glowbtn");
    T.press.cb = n => {
      if (!ctx.live) return;
      if (n === "spdUp" || n === "spdDn") { ctx.spd = clamp(ctx.spd + (n === "spdUp" ? 0.5 : -0.5), 0.5, 12); sfx("count_beep", 0.8 + ctx.spd / 10); }
      else if (n === "sprint") { ctx.spd = 12; T.R.wob = 1.2; ctx.penalty(10, "Too fast!"); }
    };
  },
  frame(ctx, dt, el) {
    const T = ctx.T;
    const k = el >= 20 ? 2 : el >= 10 ? 1 : 0;
    const [, lo, hi, en, zh, ch] = PLAN[k];
    if (k !== ctx.seg) { ctx.seg = k; ctx.grace = 2.5; ctx.mini.setBubble(en, zh, ch); ctx.coach.setPose("point"); ctx.coach.talk(700); sfx("coach_whistle"); ctx.stamp(k === 1 ? "Jog!" : "Walk!", true); }
    T.gauge.setZone(lo, hi);
    T.belt += (ctx.spd - T.belt) * Math.min(1, dt * 4);
    const ok = ctx.spd >= lo && ctx.spd <= hi;
    T.C.setDisp(ctx.spd.toFixed(1), ok ? "#6dffa8" : "#ffd23e");
    T.gauge.set(ctx.spd, dt); T.gauge.green.classList.toggle("on", ok);
    ctx.grace = Math.max(0, ctx.grace - dt);
    if (ctx.grace <= 0) { ctx.all += dt; if (ok) ctx.inz += dt; }
    ctx.hp = (ctx.hp || 0) + dt;
    if (ok && ctx.hp > 0.9) { ctx.hp = 0; const h = T.R.toStage(0, -200); ctx.burst(h[0], h[1], 2, "heart"); }
    ctx.score = Math.round(ctx.inz / Math.max(1, ctx.all) * 100);
    T.frame(dt);
  },
  timeUp(ctx) { if (ctx.score >= 40) ctx.win(ctx.score >= 90 ? "Great set!" : "Nice set!"); else ctx.fail("time"); },
  hint(ctx) { },
  async bot(ctx, B) {
    await wait(800);
    const up = ctx.T.btnPt("spdUp"), dn = ctx.T.btnPt("spdDn");
    while (ctx.live) {
      const [, lo, hi] = PLAN[ctx.seg];
      const mid = (lo + hi) / 2;
      if (ctx.spd < mid - 0.3) await B.tap(up[0], up[1]);
      else if (ctx.spd > mid + 0.3) await B.tap(dn[0], dn[1]);
      else await wait(200);
      await wait(120);
    }
    B.hide();
  }
};

Mini2.games.treadmill = G;
})();
