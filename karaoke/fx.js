/* Fairy-dust pitch trail (v3). No lyrics, no song data: only draws the singer's live pitch. */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---- pitch smoother: median-of-3 (kills octave blips) + time-based exponential smoothing that snaps fast on real note changes ---- */
export class PitchSmoother {
  constructor() { this.reset() }
  reset() { this.h = []; this.v = null; this.lastVoiced = -9; this.lastT = 0; this.seg = (this.seg || 0) + 1; this.k = null; this.gap = true }
  // m = raw midi (float) or null, now = seconds. -> {v, held, seg} or null when the voice has been gone for a while
  push(m, now) {
    if (m != null) {
      const h = this.h; h.push(m); if (h.length > 3) h.shift();
      // median-of-3 only as an outlier guard: small moves are taken immediately (no extra delay), big jumps need confirmation
      const med = (this.v == null || Math.abs(m - this.v) < 4 || h.length < 3) ? m : h.slice().sort((a, b) => a - b)[1];
      if (this.v == null || now - this.lastVoiced > .14) { this.v = med; if (this.gap) { this.seg++; this.gap = false } }
      else {
        const dt = clamp(now - this.lastT, .001, .1), d = Math.abs(med - this.v);
        const tau = d > 1.2 ? .018 : d > .5 ? .035 : .06;
        this.v += (med - this.v) * (1 - Math.exp(-dt / tau));
      }
      this.lastVoiced = now; this.lastT = now;
      return { v: this.v, held: false, seg: this.seg };
    }
    if (this.v != null && now - this.lastVoiced <= .14) { this.lastT = now; return { v: this.v, held: true, seg: this.seg } } // bridge tiny gaps so the trail doesn't stutter
    this.h.length = 0; this.v = null; this.gap = true; return null;
  }
}

/* ---- sprites ---- */
let SPR = null;
function sprites() {
  if (SPR) return SPR;
  const mk = (draw, n = 64) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); return c };
  const glow = (c0, c1) => mk((g, n) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, c0); r.addColorStop(.35, c1); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n) });
  const star = (core, halo) => mk((g, n) => {
    const h = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); h.addColorStop(0, halo); h.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = h; g.fillRect(0, 0, n, n);
    g.fillStyle = core; g.beginPath(); const c = n / 2, R = n * .46, r = n * .07;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rad = i % 2 ? r : R; g.lineTo(c + Math.cos(a) * rad, c + Math.sin(a) * rad) } g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(c, c, n * .06, 0, 7); g.fill();
  });
  return SPR = {
    dotGold: glow('rgba(255,244,190,1)', 'rgba(255,204,60,.55)'), dotWhite: glow('rgba(255,255,255,1)', 'rgba(255,255,255,.5)'),
    starGold: star('#FFE066', 'rgba(255,200,40,.5)'), starWhite: star('#FFFFFF', 'rgba(255,255,255,.45)'), starPink: star('#FFD3EA', 'rgba(255,120,190,.45)'), starBlue: star('#D6F0FF', 'rgba(90,190,255,.45)'),
  };
}

/* ---- particle pool ---- */
const CAP = 420;
const P = []; for (let i = 0; i < CAP; i++) P.push({ a: false, t: 0, x: 0, y: 0, vx: 0, vy: 0, life: 0, age: 0, sz: 0, ph: 0, sp: 0, k: 0, star: false, tw: 0 });
let pi = 0, live = 0;
function spawn() { // reuse a dead slot, or overwrite the oldest one (ring) so the cap is hard
  for (let i = 0; i < 24; i++) { const p = P[(pi + i) % CAP]; if (!p.a) { pi = (pi + i + 1) % CAP; return p } }
  const p = P[pi]; pi = (pi + 1) % CAP; return p;
}
export function emit(t, y, o) { // t = lane time of the head, y = px; o: n, spread, up, big, tint
  const sp = sprites();
  for (let i = 0; i < o.n; i++) {
    const p = spawn(); p.a = true; p.t = t - (o.burst ? 0 : Math.random() * .12); p.x = (Math.random() - .5) * (o.spread || 6); p.y = y + (Math.random() - .5) * (o.spread || 6);
    const ang = Math.random() * 6.283, v = (o.burst ? 40 + Math.random() * 140 : 14 + Math.random() * 44) * (o.scale || 1);
    p.vx = Math.cos(ang) * v - (o.burst ? 0 : 14 * (o.scale || 1)); p.vy = Math.sin(ang) * v - (o.burst ? 40 : 4) * (o.scale || 1);
    p.life = (o.burst ? .7 : .5) + Math.random() * .8; p.age = 0; p.sz = (o.sz || 12) * (.45 + Math.random() * .9) * (Math.random() < .12 ? 1.6 : 1);
    p.ph = Math.random() * 6.283; p.sp = 9 + Math.random() * 12; p.star = Math.random() < (o.burst ? .7 : .55); if (!p.star) p.sz *= .5;
    const r = Math.random();
    p.k = r < .5 ? (p.star ? 'starGold' : 'dotGold') : r < .85 ? (p.star ? 'starWhite' : 'dotWhite') : (p.star ? o.tintStar : 'dotGold');
  }
}
function upd(dt) {
  live = 0;
  for (const p of P) {
    if (!p.a) continue;
    p.age += dt; if (p.age >= p.life) { p.a = false; continue }
    p.vy += 46 * dt; p.vx *= Math.pow(.25, dt); p.vy *= Math.pow(.4, dt); // fairy dust: puff out, slow down, then sink gently
    p.x += p.vx * dt; p.y += p.vy * dt; live++;
  }
}
function drawParticles(g, X, scale) {
  const sp = sprites(); g.globalCompositeOperation = 'lighter';
  for (const p of P) {
    if (!p.a) continue;
    const u = p.age / p.life, fade = u < .12 ? u / .12 : 1 - (u - .12) / .88;
    const tw = .55 + .45 * Math.sin(p.ph + p.age * p.sp); // twinkle
    const s = p.sz * scale * (p.star ? (.6 + .5 * tw) : (1 - .5 * u));
    g.globalAlpha = clamp(fade * (p.star ? .5 + tw * .5 : .55), 0, 1);
    g.drawImage(sp[p.k], X(p.t) + p.x - s / 2, p.y - s / 2, s, s);
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

/* ---- one trail per singer ---- */
export function newFx() { return { sm: new PitchSmoother(), acc: 0, hitRun: 0, missRun: 9, note: null, great: -9, pops: [], head: null } }
function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] }

const POPS = ['Great!', 'Wow!', 'Super!', 'Yay!', 'Perfect!'];
let popI = 0, lastNow = 0, shown = 0;

/* called every frame from drawLane. ctx g already scaled to css px. singers: [{color, trail, fx, live}] */
export function drawFairy(g, o) {
  const { W, H, t, now, X, Y, x0, px, past, singers, notes, bh } = o;
  const dt = clamp(now - lastNow, 0, .1); lastNow = now;
  const sc = clamp(H / 110, .8, 1.9); // everything scales with the lane height
  upd(dt);
  /* bars: shimmer + lit part */
  for (const n of notes) {
    if (n.t1 < t - past || n.t0 > t + 5) continue;
    const gl = n.glow || 0;
    if (gl > .01) n.glow = gl * Math.exp(-dt * 3.2);
    if (gl < .02 && !n.lit1) continue;
    const xa = X(n.t0), xb = X(n.t1) - 2, y = Y(n.midi), w = Math.max(4, xb - xa);
    if (n.lit1 > n.lit0) { // part of the bar that has been sung: stays lit (leaves a mark behind)
      const la = clamp(X(n.lit0), xa, xb), lb = clamp(X(n.lit1), xa, xb);
      g.fillStyle = 'rgba(255,246,200,.9)'; rr(g, la, y - bh / 2, Math.max(bh * .6, lb - la), bh, bh / 2); g.fill();
    }
    if (gl > .02) {
      g.save(); rr(g, xa, y - bh / 2, w, bh, bh / 2); g.clip();
      const ph = ((now * .0011 + n.t0 * .37) % 1.4) - .2, cx = xa + w * ph, sw = Math.max(26, w * .35);
      const gr = g.createLinearGradient(cx - sw, 0, cx + sw, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,' + (.85 * gl).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = 'rgba(255,236,150,' + (.35 * gl).toFixed(3) + ')'; g.fillRect(xa, y - bh / 2, w, bh); g.fillStyle = gr; g.fillRect(xa, y - bh / 2, w, bh); g.restore();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 * gl; g.fillStyle = '#ffd95a'; rr(g, xa - 3, y - bh / 2 - 3, w + 6, bh + 6, bh / 2 + 3); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
  }
  /* trails */
  for (const s of singers) {
    if (!s.live) continue;
    const pts = s.trail, f = s.fx; if (!pts.length) continue;
    const col = rgb(s.color), TW = 1.35; // trail length in seconds
    const head = pts[pts.length - 1], liveHead = now - head.at < 140;
    // build path points (time -> x, midi -> y); the head is extended to "now" so it always sits on the now line while the voice is live
    const segs = []; let cur = null;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]; if (p.t < t - TW) continue;
      if (!cur || p.seg !== cur.seg) { cur = { seg: p.seg, a: [] }; segs.push(cur) }
      cur.a.push(X(p.t), Y(p.m));
    }
    const live = liveHead, last = segs[segs.length - 1];
    if (live && last && last.seg === head.seg) { last.a.push(X(t), Y(head.m)) }
    const lw = clamp(H * .045, 4, 9);
    const gx0 = X(t - TW), gx1 = x0;
    const grad = (a0, a1) => { const gr = g.createLinearGradient(gx0, 0, gx1, 0); gr.addColorStop(0, 'rgba(' + col + ',0)'); gr.addColorStop(.55, 'rgba(' + col + ',' + a0 + ')'); gr.addColorStop(1, 'rgba(' + col + ',' + a1 + ')'); return gr };
    const gw = g.createLinearGradient(gx0, 0, gx1, 0); gw.addColorStop(0, 'rgba(255,255,255,0)'); gw.addColorStop(.6, 'rgba(255,240,250,.55)'); gw.addColorStop(1, 'rgba(255,255,255,1)');
    g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
    for (const sg of segs) {
      const a = sg.a, n = a.length / 2; if (n < 2) continue;
      const path = () => { g.beginPath(); g.moveTo(a[0], a[1]); for (let i = 1; i < n - 1; i++) { const mx = (a[2 * i] + a[2 * i + 2]) / 2, my = (a[2 * i + 1] + a[2 * i + 3]) / 2; g.quadraticCurveTo(a[2 * i], a[2 * i + 1], mx, my) } g.lineTo(a[2 * n - 2], a[2 * n - 1]) };
      g.strokeStyle = grad(.16, .32); g.lineWidth = lw * 4.2; path(); g.stroke();   // wide soft halo
      g.strokeStyle = grad(.35, .65); g.lineWidth = lw * 2.1; path(); g.stroke();   // glow
      g.strokeStyle = gw; g.lineWidth = lw * .8; path(); g.stroke();                // bright core
    }
    g.globalCompositeOperation = 'source-over';
    // head: a glowing star "wand tip"
    if (live) {
      const hy = Y(head.m), sp = sprites(), pulse = 1 + .18 * Math.sin(now * .022);
      g.globalCompositeOperation = 'lighter'; const hs = lw * 3.6 * pulse;
      g.globalAlpha = .55; g.drawImage(sp.dotWhite, x0 - hs / 2, hy - hs / 2, hs, hs);
      const ss = lw * 4.4 * pulse; g.save(); g.translate(x0, hy); g.rotate(now * .0016); g.drawImage(sp.starWhite, -ss / 2, -ss / 2, ss, ss); g.restore();
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // dust shed along the trail (rate by time, so dropped frames don't thin it out); more when the voice is on a bar
      burstIfPending(s, t, hy, H);
      f.acc += dt * (head.hit ? 170 : 80);
      const n = Math.min(8, Math.floor(f.acc)); f.acc -= n;
      if (n > 0) emit(t, hy, { n, spread: lw * 2.6, sz: 22 * sc, tintStar: s.i ? 'starBlue' : 'starPink', scale: sc });
      if (head.hit && f.note && Math.random() < dt * 14) { // twinkles popping off the lit bar
        const nn = f.note, xx = X(nn.t0 + Math.random() * (nn.t1 - nn.t0)); emit(t + (xx - x0) / px, Y(nn.midi) - bh * .4, { n: 1, spread: 4, sz: 22 * sc, tintStar: 'starGold', scale: sc });
      }
    }
    // pop-ups
    for (let i = f.pops.length - 1; i >= 0; i--) {
      const p = f.pops[i], u = (now - p.at) / 1000; if (u > 1.1) { f.pops.splice(i, 1); continue }
      const e = 1 - Math.pow(1 - clamp(u / .22, 0, 1), 3), a = u > .7 ? 1 - (u - .7) / .4 : 1;
      g.save(); g.globalAlpha = a; g.translate(x0 + 18 * sc, Math.max(34 * sc, p.y - 14 * sc - u * 14 * sc)); const k = (.6 + .5 * e) * sc; g.scale(k, k);
      g.font = '700 ' + 26 + 'px Fredoka,"Segoe UI Rounded",system-ui,sans-serif'; g.textAlign = 'left'; g.lineWidth = 6; g.strokeStyle = 'rgba(120,40,110,.85)'; g.lineJoin = 'round'; g.strokeText(p.txt, 0, 0); g.fillStyle = '#FFE680'; g.fillText(p.txt, 0, 0); g.restore();
    }
  }
  drawParticles(g, X, sc);
}
export function feedFx(s, t, now, dt, note, hitNow) { // from the sampler: decides bursts + pop-ups
  const f = s.fx;
  if (hitNow && note) {
    f.hitRun += dt; f.missRun = 0;
    note.glow = 1; note.lit0 = note.lit0 == null ? t : Math.min(note.lit0, t); note.lit1 = Math.max(note.lit1 || 0, t);
    if (f.note !== note) { f.note = note; f.burstPending = true }
  } else { f.missRun += dt; if (f.missRun > .18) { f.hitRun = 0; f.note = null } }
}
export function burstIfPending(s, t, y, H) {
  const f = s.fx, sc = clamp(H / 110, .8, 1.9);
  if (f.burstPending) { f.burstPending = false; emit(t, y, { n: 20, burst: true, spread: 14, sz: 20 * sc, tintStar: s.i ? 'starBlue' : 'starPink', scale: sc }) }
  if (f.hitRun > .45 && f.great !== f.note && f.note && !f.pops.length) { f.great = f.note; f.pops.push({ at: performance.now(), y, txt: POPS[popI++ % POPS.length] }); emit(t, y, { n: 20, burst: true, spread: 10, sz: 28 * sc, tintStar: 'starGold', scale: sc }) }
}
export function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
export const fairyStats = () => ({ live, cap: CAP });
