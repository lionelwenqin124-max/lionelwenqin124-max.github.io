// Pose player-picking and action matchers for TPR Duel.
// Shared by the game (app.js) and tools/test_rules.mjs.

export const L = { nose: 0, lsh: 11, rsh: 12, lel: 13, rel: 14, lwr: 15, rwr: 16, lhip: 23, rhip: 24, lkn: 25, rkn: 26, lan: 27, ran: 28 };

export const MISS_GRACE = 1.0;
export const MSG_GRACE = 1.15;
export const EDGE_FRAC = 0.1;
export const MIN_SIZE_RATIO = 0.30;
export const EDGE_SIZE_RATIO = 0.45;

export function vis(p, th = 0.35) { return !!(p && p.v >= th) }
export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y) }
export function mid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }
export function leniency(sens) { return [0.72, 0.86, 1, 1.2, 1.45][(sens | 0) - 1] || 1 }

/** True if a landmark is at or past the frame edge (including low-visibility off-frame tips). */
export function atEdge(p, W, H, margin = 0.05) {
  if (!p) return false;
  return p.x <= W * margin || p.x >= W * (1 - margin) || p.y <= H * margin || p.y >= H * (1 - margin) || p.x < 0 || p.x > W || p.y < 0 || p.y > H;
}

/** Use a landmark if it's visible enough, or if it's on/past the frame edge even with low visibility. */
export function usable(p, th, W, H) {
  if (!p) return false;
  if (p.v >= th) return true;
  return atEdge(p, W, H, 0.06);
}

function percentile(vals, p) {
  if (!vals.length) return null;
  const s = vals.slice().sort((a, b) => a - b);
  const i = Math.max(0, Math.min(s.length - 1, Math.floor((s.length - 1) * p)));
  return s[i];
}

/** Drop small edge bystanders; keep the two main people. */
export function pickPlayers(cands, W, H) {
  if (!cands.length) return { a: null, b: null };
  const sorted = cands.slice().sort((p, q) => q.size - p.size);
  const biggest = sorted[0].size;
  const filtered = sorted.filter(c => {
    const edge = c.cx < W * EDGE_FRAC || c.cx > W * (1 - EDGE_FRAC);
    return c.size >= biggest * (edge ? EDGE_SIZE_RATIO : MIN_SIZE_RATIO);
  });
  const keep = (filtered.length ? filtered : [sorted[0]]).slice(0, 2);
  let a = null, b = null;
  if (keep.length === 2) { keep.sort((p, q) => p.cx - q.cx); a = keep[0]; b = keep[1]; }
  else if (keep.length === 1) { if (keep[0].cx < W / 2) a = keep[0]; else b = keep[0]; }
  return { a, b };
}

// ---------------------------------------------------------------------------
// v7: player lock (hysteresis). A / B follow the BODY they started with (position + size continuity),
// so a bystander walking through the middle, someone stepping in front of the lens, or a new kid
// entering does not swap the teams or steal a slot. Slots stay locked for LOCK_HOLD s after the
// person was last seen (longer than the 1 s "present" grace shown on screen).
// ---------------------------------------------------------------------------
export const LOCK_HOLD = 3.0;          // continuity matching keeps working this long after a player was last seen
export const LOCK_WAIT = 1.2;          // ... but a slot whose player is missing longer than this may be taken by a new person
export const BLOCK_SIZE_RATIO = 1.8;   // a body this much bigger (area) than the locked players = someone at the lens
function slotPos(p) {
  if (!p || !p.lm) return null;
  const a = p.lm[L.lsh], b = p.lm[L.rsh]; if (!a || !b) return null;
  return { cx: (a.x + b.x) / 2, size: Math.max(1, p.U * p.U) };
}
export const SIDE_HYST = 0.1;          // a lone player near the middle keeps the team they had (fraction of the width)
export function assignPlayers(cands, W, H, now, pa, pb) {
  const out = { a: null, b: null, blocked: false };
  if (!cands.length) return out;
  const sorted = cands.slice().sort((p, q) => q.size - p.size);
  const biggest = sorted[0].size;
  const pool = sorted.filter(c => {
    const edge = c.cx < W * EDGE_FRAC || c.cx > W * (1 - EDGE_FRAC);
    return c.size >= biggest * (edge ? EDGE_SIZE_RATIO : MIN_SIZE_RATIO);
  }).slice(0, 4);
  if (!pool.length) pool.push(sorted[0]);
  const slots = [{ k: 'a', p: pa }, { k: 'b', p: pb }];
  const locked = slots.filter(s => s.p && now - s.p.lastSeen <= LOCK_HOLD && slotPos(s.p));
  if (!locked.length) { const r = pickPlayers(pool, W, H); out.a = r.a; out.b = r.b; return out }   // nobody to follow yet: v6 rule
  // 1) follow the bodies we already have (position + size continuity)
  const pairs = [];
  for (const s of locked) {
    const pos = slotPos(s.p), age = Math.max(0, now - s.p.lastSeen);
    for (const c of pool) {
      const d = Math.abs(c.cx - pos.cx), maxD = W * (0.2 + 0.12 * Math.min(age, 3)), ratio = c.size / pos.size;
      if (d <= maxD && ratio > 0.3 && ratio < 3.3) pairs.push({ s, c, score: d + Math.abs(Math.log(ratio)) * W * 0.05 });
    }
  }
  pairs.sort((x, y) => x.score - y.score);
  const body = {};                                      // slot key -> body that continues that player
  const used = new Set();
  for (const { s, c } of pairs) { if (body[s.k] || used.has(c)) continue; body[s.k] = c; used.add(c) }
  const sel = Object.values(body);
  // 2) fill free places with the biggest remaining bodies, but wait a moment for a player who just vanished
  const rest = pool.filter(c => !used.has(c));
  const waiting = locked.some(s => !body[s.k] && now - s.p.lastSeen <= LOCK_WAIT);
  for (const c of rest) {
    if (sel.length >= 2) break;
    if (waiting && sel.length >= 1) break;              // keep the place for the person who stepped out / was blocked
    sel.push(c); used.add(c);
  }
  // 3) teams: left = A, right = B (the screen halves), with hysteresis for order near the middle
  if (sel.length === 2) {
    const [l, r] = sel[0].cx <= sel[1].cx ? [sel[0], sel[1]] : [sel[1], sel[0]];
    out.a = l; out.b = r;
    if (body.a && body.b && body.a !== body.b && Math.abs(body.a.cx - body.b.cx) < 0.08 * W && body.a.cx > body.b.cx) { out.a = body.a; out.b = body.b }
  } else if (sel.length === 1) {
    const c = sel[0], k = body.a === c ? 'a' : body.b === c ? 'b' : null;
    const rel = (c.cx - W / 2) / W;
    if (k && Math.abs(rel) < SIDE_HYST) out[k] = c;      // near the middle: keep the team they had
    else if (rel < 0) out.a = c; else out.b = c;
  }
  const lockedSize = Math.max(...locked.map(s => slotPos(s.p).size));
  const missing = locked.some(s => !body[s.k]);
  out.blocked = missing && sorted[0].size > BLOCK_SIZE_RATIO * lockedSize;
  return out;
}

/** True when the whole picture is dark or flat (a hand / body right over the lens). Input: tiny grayscale frame. */
export function lensCovered(gray) {
  let sum = 0, sq = 0; const n = gray.length;
  for (let i = 0; i < n; i++) { const v = gray[i]; sum += v; sq += v * v }
  const mean = sum / n, sd = Math.sqrt(Math.max(0, sq / n - mean * mean));
  return mean < 22 || sd < 7;
}

/** Keep the last pose and stay present for MISS_GRACE seconds after a drop. */
export function markMissing(p, now) {
  if (now - p.lastSeen > MISS_GRACE) p.present = false;
}

export function showStepIn(p, now, state, source, poseReady) {
  if (!(state === 'play' || state === 'ready' || state === 'idle')) return false;
  if (source === 'none' || !poseReady) return false;
  if (p.lastSeen <= 0) return !p.present;
  return (now - p.lastSeen) > MSG_GRACE;
}

/** Update the upright standing baseline (shoulders / nose) when the player is not bent over. */
export function noteStanding(p, now, H) {
  const lm = p.lm, U = p.U;
  if (!lm || !U) return;
  const ls = lm[L.lsh], rs = lm[L.rsh];
  if (!vis(ls, 0.2) || !vis(rs, 0.2)) return;
  const shY = (ls.y + rs.y) / 2;
  const nose = usable(lm[L.nose], 0.25, 1e9, H) ? lm[L.nose] : null;
  const upright = !nose || (nose.y < shY - 0.08 * U);
  if (p.baseShY == null) {
    p.baseShY = shY;
    p.baseNoseY = nose ? nose.y : shY - 0.55 * U;
    p.baseU = U;
  } else if (upright) {
    p.baseShY = p.baseShY * 0.9 + shY * 0.1;
    if (nose) p.baseNoseY = p.baseNoseY * 0.9 + nose.y * 0.1;
    p.baseU = p.baseU * 0.9 + U * 0.1;
  }
  p.standH = H;
  p.curShY = shY;
  p.curNoseY = nose ? nose.y : null;
  p.curNoseVis = !!(nose);
}

/** True if a point is at/past the LEFT or RIGHT frame edge on the given side (dir -1 = left, +1 = right). */
export function atSideEdge(p, W, dir, margin = 0.07) {
  if (!p) return false;
  return dir < 0 ? p.x <= W * margin : p.x >= W * (1 - margin);
}

// Arms out wide limits, measured in the BODY frame (relative to the shoulder line):
// 0° = straight out along the shoulder line, + = towards the head, − = towards the hips.
export const ARM_UP_MAX = 65;    // v5: 50 -> 65 (wide "V" / high Y still counts; straight-up hands are 75-90°)
export const ARM_DOWN_MAX = -40; // v5: -35 -> -40
export const SHOULDER_TILT_MAX = 80; // a banked "airplane" lean (even a big one) is fine

/**
 * One arm for Arms out wide (v5).
 * - Side-agnostic: the outward direction u is "from the other shoulder through this shoulder",
 *   so swapped MediaPipe L/R labels and the mirror setting don't matter.
 * - Body frame: the angle is measured against the shoulder line, so a kid who banks like an
 *   airplane (leans sideways, arms still in line with the shoulders) counts.
 * - Tip: wrist if usable; if the wrist fails but is unreliable (low visibility or at the frame
 *   edge - MediaPipe guesses off-frame hands badly) and the elbow passes, use the elbow.
 * - Spread is the distance from the body midline along u; a tip at a frame edge that is clearly
 *   beyond the shoulder also counts as wide.
 */
function armTip(tip, kind, shoulder, shm, u, n, U, W, H, Lf) {
  const vx = tip.x - shoulder.x, vy = tip.y - shoulder.y;
  const along = vx * u.x + vy * u.y, perp = vx * n.x + vy * n.y;
  const ang = Math.atan2(perp, along) * 180 / Math.PI;           // body-relative
  const proj = ((tip.x - shm.x) * u.x + (tip.y - shm.y) * u.y) / Math.max(U, 1e-6);
  const outward = along >= -0.05 * U && proj > 0;
  const edge = atEdge(tip, W, H, 0.07) && outward && proj >= 0.6;
  const angOk = ang >= ARM_DOWN_MAX && ang <= ARM_UP_MAX;
  const minSpread = (kind === 'wrist' ? 1.0 : 0.78) / Math.max(Lf, 0.5);
  const spreadOk = proj >= minSpread || edge;
  return { tip, kind, ang, horiz: proj, outward, edge, angOk, spreadOk, ok: outward && angOk && spreadOk };
}

export function armInfo(shoulder, elbow, wrist, shm, U, W, H, Lf, side, u, n) {
  if (!u || u.x == null) { const d = (typeof u === 'number' && u) || (side === 'L' ? -1 : 1); u = { x: d, y: 0 }; }
  if (!n) n = { x: 0, y: -1 };
  const wrOk = usable(wrist, 0.25, W, H);
  const elOk = usable(elbow, 0.22, W, H);
  let r = null;
  if (wrOk) {
    r = armTip(wrist, 'wrist', shoulder, shm, u, n, U, W, H, Lf);
    const wristShaky = wrist.v < 0.5 || wrist.x < 0 || wrist.x > W || wrist.y < 0 || wrist.y > H; // low-vis or guessed off-frame
    if (!r.ok && wristShaky && elOk) {
      const e = armTip(elbow, 'elbow', shoulder, shm, u, n, U, W, H, Lf);
      if (e.ok) { e.kind = 'elbow(wrist?)'; r = e; }
    }
  } else if (elOk) r = armTip(elbow, 'elbow', shoulder, shm, u, n, U, W, H, Lf);
  else return { tip: null, kind: null, ang: null, horiz: 0, outward: false, edge: false, ok: false, why: side + ': no wrist/elbow' };
  let why = side + ':' + r.kind;
  if (!r.outward) why += ' not-outward';
  if (!r.angOk) why += ' ang=' + r.ang.toFixed(0);
  if (!r.spreadOk) why += ' span=' + r.horiz.toFixed(2);
  if (r.edge) why += ' edge';
  if (r.ok) why += ' OK';
  return { ...r, why };
}

export function diagnoseArmsout(p, opts) {
  const { W, H, sens = 3 } = opts;
  const Lf = leniency(sens);
  const lm = p.lm, U = p.U;
  const ls = lm[L.lsh], rs = lm[L.rsh], shm = mid(ls, rs);
  const sw = dist(ls, rs);
  // Shoulders must be clearly apart in the picture (not side-on to the camera).
  const facing = sw > 0.35 * U;
  // outward unit vectors along the shoulder line, and the "towards the head" normal
  const uL = { x: (ls.x - rs.x) / Math.max(sw, 1e-6), y: (ls.y - rs.y) / Math.max(sw, 1e-6) };
  const uR = { x: -uL.x, y: -uL.y };
  let n = { x: uL.y, y: -uL.x };
  const nose = lm[L.nose];
  const towardHead = vis(nose, 0.3) ? { x: nose.x - shm.x, y: nose.y - shm.y } : { x: 0, y: -1 };
  if (n.x * towardHead.x + n.y * towardHead.y < 0) n = { x: -n.x, y: -n.y };
  const tilt = Math.abs(Math.atan2(ls.y - rs.y, Math.abs(ls.x - rs.x) + 1e-6) * 180 / Math.PI);
  const tiltOk = tilt <= SHOULDER_TILT_MAX;
  const left = armInfo(ls, lm[L.lel], lm[L.lwr], shm, U, W, H, Lf, 'L', uL, n);
  const right = armInfo(rs, lm[L.rel], lm[L.rwr], shm, U, W, H, Lf, 'R', uR, n);
  const opposite = !!(left.tip && right.tip && left.horiz > 0 && right.horiz > 0);
  const ok = !!(left.ok && right.ok && opposite && facing && tiltOk);
  const why = [left.why, right.why, opposite ? 'opposite' : 'same-side', facing ? '' : 'side-on', tiltOk ? (tilt > 20 ? 'tilt=' + tilt.toFixed(0) : '') : 'tilt=' + tilt.toFixed(0) + ' too much', ok ? 'MATCH' : 'NO'].filter(Boolean).join(' | ');
  return { ok, why, left, right, opposite, Lf, U, tilt };
}

/**
 * v5: is this player cut off by the OUTER side edge (A = left edge, B = right edge)?
 * True when the outer shoulder is within EDGE_HINT of that edge, i.e. the arm on that side
 * is (almost) entirely out of the picture. Used for the "move to the middle" hint.
 */
export const EDGE_HINT = 0.05;
export function edgeCut(p, W, key) {
  if (!p || !p.lm || !W) return false;
  const ls = p.lm[L.lsh], rs = p.lm[L.rsh];
  if (!vis(ls, 0.3) || !vis(rs, 0.3)) return false;
  return key === 'A' ? Math.min(ls.x, rs.x) <= W * EDGE_HINT : Math.max(ls.x, rs.x) >= W * (1 - EDGE_HINT);
}

/** Debounced show/hide for the edge hint: on after 0.8 s at the edge, off after 0.6 s away. */
export function edgeHintState(p, now, cutNow) {
  if (cutNow) { p.edgeOff = null; if (p.edgeOn == null) p.edgeOn = now; }
  else { p.edgeOn = null; if (p.edgeOff == null) p.edgeOff = now; }
  if (cutNow) p.edgeShow = p.edgeShow || (now - p.edgeOn >= 0.8);
  else if (p.edgeShow && now - p.edgeOff >= 0.6) p.edgeShow = false;
  return !!p.edgeShow;
}

// ---------------------------------------------------------------------------
// v7 helpers: pose history, "deliberate entry" gate, per-frame feature access
// ---------------------------------------------------------------------------
export const HIST_SECONDS = 2.0;

/** Push one compact snapshot of a tracked player (used by wave / jump / gates). Call once per pose frame. */
export function pushHistory(p, c, now) {
  const lm = c.lm, shm = c.shm || mid(lm[L.lsh], lm[L.rsh]);
  const pt = (q, th) => (q && q.v >= th) ? { x: q.x, y: q.y } : null;
  const hipY = vis(lm[L.lhip], 0.3) && vis(lm[L.rhip], 0.3) ? (lm[L.lhip].y + lm[L.rhip].y) / 2 : null;
  const anY = vis(lm[L.lan], 0.5) && vis(lm[L.ran], 0.5) ? (lm[L.lan].y + lm[L.ran].y) / 2 : null;
  p.hist.push({ t: now, lw: pt(lm[L.lwr], 0.25), rw: pt(lm[L.rwr], 0.25), le: pt(lm[L.lel], 0.22), re: pt(lm[L.rel], 0.22), nose: pt(lm[L.nose], 0.3), shX: shm.x, shY: shm.y, hipY, anY, U: c.U, cam: c.cam || 0 });
  while (p.hist.length && now - p.hist[0].t > HIST_SECONDS) p.hist.shift();
}

// ---------------------------------------------------------------------------
// Whole-frame camera shake: vertical image shift between two tiny grayscale frames (GM_W x GM_H).
// Every column votes for its own shift (SAD search, +-maxS rows, sub-row accuracy); the median is the
// camera motion, because the kids only cover a minority of the columns. Positive = picture moved DOWN.
// ---------------------------------------------------------------------------
export const GM_W = 160, GM_H = 40;
export function verticalShift(prev, cur, w = GM_W, h = GM_H, maxS = 4) {
  const shifts = [];
  const n = h - 2 * maxS, sad = new Array(2 * maxS + 1);
  for (let x = 2; x < w - 2; x += 2) {
    let best = 1e18, bs = 0, worst = 0;
    for (let s = -maxS; s <= maxS; s++) {
      let acc = 0;
      for (let y = maxS; y < h - maxS; y++) acc += Math.abs(cur[y * w + x] - prev[(y - s) * w + x]);
      acc /= n; sad[s + maxS] = acc;
      if (acc < best) { best = acc; bs = s }
      if (acc > worst) worst = acc;
    }
    if (worst - best < 2.5) continue;                 // flat / textureless column
    let sub = bs;
    if (bs > -maxS && bs < maxS) { const a = sad[bs + maxS - 1], b = sad[bs + maxS], c = sad[bs + maxS + 1], d = a - 2 * b + c; if (d > 1e-6) sub = bs + 0.5 * (a - c) / d }
    shifts.push(sub);
  }
  if (shifts.length < 16) return null;
  shifts.sort((a, b) => a - b);
  return shifts[shifts.length >> 1];
}

/** Forget "already holding the pose" state (called when a new round starts). */
export function resetGates(p) { p.gate = {}; p.lastClap = -9; p.lastJump = -9; p.lastWave = -9 }

export const ARM_WINDOW = 2.5;   // the limb must have been clearly OUT of the pose this recently for an entry to count
export const GATE_GAP = 0.5;     // the pose may flicker (low-visibility wrist) for this long without losing the hold
export const OUT_MARGIN = 0.3;   // "clearly out" = this many U outside the pose zone
/**
 * Deliberate-entry gate. A pose only counts when the limb moved INTO the zone (it was clearly outside
 * within the last ARM_WINDOW s) and then stayed there for `hold` seconds. A kid who just stands with
 * hands near the chest / chin / face never "enters", so nobody gets a free win while standing and talking.
 * depth > 0 = inside the zone, depth < -OUT_MARGIN = clearly outside (in U).
 */
export function gate(p, key, depth, now, hold, hiddenOk = false) {
  const gs = p.gate || (p.gate = {});
  const g = gs[key] || (gs[key] = { since: null, lastOut: -9, lastIn: -9, armed: false });
  const inside = depth != null && depth >= 0;
  if (depth != null && depth < -OUT_MARGIN) g.lastOut = now;   // unseen wrist (null) is neutral: hands pressed on the chest are often hidden
  if (inside) {
    if (g.since == null) { g.since = now; g.armed = (now - g.lastOut) < ARM_WINDOW }
    g.lastIn = now;
  } else if (now - g.lastIn > GATE_GAP) { g.since = null; g.armed = false }
  // a hand that vanishes (hidden against the chest) right after being inside keeps counting for a moment
  const hidden = hiddenOk && depth == null && g.since != null && now - g.lastIn <= GATE_GAP;
  return !!((inside || hidden) && g.armed && now - g.since >= hold);
}
/** Signed depth of a point inside a box (U units): >0 inside, <0 outside by that distance. */
export function boxDepth(x, y, x0, x1, y0, y1) { return Math.min(x - x0, x1 - x, y - y0, y1 - y) }

/**
 * v6: one-arm rainbow. One wrist is clearly above head level AND over the head
 * (within RB1_OVER_X shoulder-widths of the nose, horizontally in the picture),
 * while the other wrist is not above head level (then it is a two-arm pose:
 * "Hands up" or the two-arm rainbow above). A plain one-arm "hands up" keeps the
 * hand on its own side of the head, so it does not count.
 * Image axes are used on purpose: measured against the tilted shoulder line, a
 * straight arm raised from the high shoulder of a side bend looks like an arc.
 */
export const RB1_ABOVE_HEAD = 0.3;
export const RB1_OVER_X = 0.35;
export function oneArmRainbow(lm, U, shY, shm) {
  const nose = vis(lm[L.nose], 0.3) ? lm[L.nose] : { x: shm.x, y: shY - 0.6 * U };
  const headUp = Math.max(0.25, Math.min(0.9, (shY - nose.y) / U));
  const info = i => { const w = lm[i]; return { v: w ? w.v : 0, up: (shY - w.y) / U, dx: Math.abs(w.x - nose.x) / U }; };
  const l = info(L.lwr), r = info(L.rwr);
  const arc = a => a.v >= 0.5 && a.up > headUp + RB1_ABOVE_HEAD && a.dx < RB1_OVER_X;
  const aboveHead = a => a.v >= 0.5 && a.up > headUp;
  return !!((arc(l) && !aboveHead(r)) || (arc(r) && !aboveHead(l)));
}

// tunables (U = shoulder width; "up" = above the shoulder line, "dx" = from the body midline)
const T = {
  HANDSUP_ABOVE_HEAD: 0.25,   // straight-up arm: wrist this far above nose level
  HANDSUP_MIN_UP: 0.8,        // ... and at least this far above the shoulders
  V_WRIST_UP: 0.4, V_FOREARM_UP: 0.3, V_SPREAD: 0.75,  // wide-V arm: wrist above shoulder, forearm pointing up, hand out to the side
  EDGE_ELBOW_UP: 0.65,        // wrists cut off by the top edge: elbow clearly above the shoulder
  RB_ABOVE_NOSE: 0.28,        // rainbow: both wrists above the nose by this much
  RB_GAP: 1.25, RB_WIDE_GAP: 2.5, RB_ELBOW_UP: 0.15, // joined hands / wide arc (elbows out and up)
  HEAD_BELOW: 0.15, HEAD_ABOVE: 0.95, HEAD_DX: 0.7,   // touch head zone (relative to nose level)
  PS_X: 0.6, PS_TOP: 0.05, PS_BOT: -0.95,             // point-to-self chest box
  TU_X: 1.0, TU_BOT: -0.1, TU_FOREARM: 0.3,           // thumbs-up: raised forearm in front of the chest..chin
  CLAP_APART: 0.9, CLAP_CLOSE: 0.4, CLAP_WINDOW: 0.8, CLAP_HOLD: 0.7,
  WAVE_SWING: 0.15, WAVE_REV: 1, WAVE_WINDOW: 1.3, WAVE_MIN_UP: -0.2, WAVE_HOLD: 0.45,
  JUMP_SH: 0.28, JUMP_HIP: 0.16, JUMP_ANK: 0.14, JUMP_MAX: 1.0, JUMP_FROM_STAND: 0.35, JUMP_TORSO: 0.25, JUMP_SCALE: 0.2, JUMP_HOLD: 0.7,
  HOLD_POINT: 0.1, HOLD_THUMB: 0.5, HOLD_HEAD: 0.4,
};
export const TUNING = T;

export function ruleMatch(rule, p, now, opts = {}) {
  if (!rule || !p || !p.lm) return false;
  const lm = p.lm, U = p.U, Lf = leniency(opts.sens == null ? 3 : opts.sens);
  const W = opts.W || p.frameW || 1, H = opts.H || p.frameH || p.standH || 1;
  const ls = lm[L.lsh], rs = lm[L.rsh], shY = (ls.y + rs.y) / 2, shm = mid(ls, rs);
  const nose = vis(lm[L.nose], 0.25) ? lm[L.nose] : { x: shm.x, y: shY - 0.6 * U };
  // Slightly lower default visibility so baggy sleeves still count
  const lw = usable(lm[L.lwr], 0.25, W, H) ? lm[L.lwr] : (vis(lm[L.lwr], 0.25) ? lm[L.lwr] : null);
  const rw = usable(lm[L.rwr], 0.25, W, H) ? lm[L.rwr] : (vis(lm[L.rwr], 0.25) ? lm[L.rwr] : null);
  const le = usable(lm[L.lel], 0.22, W, H) ? lm[L.lel] : (vis(lm[L.lel], 0.22) ? lm[L.lel] : null);
  const re = usable(lm[L.rel], 0.22, W, H) ? lm[L.rel] : (vis(lm[L.rel], 0.22) ? lm[L.rel] : null);
  const up = q => (shY - q.y) / U;                 // height above the shoulder line, in U
  const dx = q => (q.x - shm.x) / U;               // distance from the body midline, in U
  const headUp = vis(lm[L.nose], 0.25) ? Math.max(0.25, Math.min(0.95, up(nose))) : 0.6;
  const arms = [{ w: lw, e: le, k: 'L' }, { w: rw, e: re, k: 'R' }];
  const topEdge = q => q && (q.y <= H * 0.04 || q.y < 0);

  switch (rule) {
    case 'handsup': {
      // One arm is "up" if it is (a) straight up with the hand clearly above head level, or
      // (b) a wide V / Y: hand well above the shoulder, forearm pointing up, hand out to the side.
      // Hands resting ON the head do not count (that is "Touch your head").
      const armUp = ({ w, e }) => {
        if (w && !topEdge(w)) {
          const wu = up(w);
          if (wu >= Math.max(T.HANDSUP_MIN_UP, headUp + T.HANDSUP_ABOVE_HEAD) / Lf && (!e || up(e) >= 0.15 / Lf)) return true;
          if (wu >= T.V_WRIST_UP / Lf && Math.abs(dx(w)) >= T.V_SPREAD / Lf && (!e || (wu - up(e) >= T.V_FOREARM_UP / Lf && up(e) >= -0.25))) return true;
          return false;
        }
        // wrist cut off by the top edge (or not seen): trust a clearly raised elbow
        if (e && (!w || topEdge(w))) return up(e) >= T.EDGE_ELBOW_UP / Lf;
        return false;
      };
      return armUp(arms[0]) && armUp(arms[1]);
    }
    case 'rainbow': {
      const wUp = w => w && !topEdge(w) && up(w) >= headUp + T.RB_ABOVE_NOSE / Lf;
      if (wUp(lw) && wUp(rw)) {
        const gap = dist(lw, rw) / U;
        if (gap < T.RB_GAP * Lf) return true;                      // hands joined / close over the head
        // wide arc: elbows out and up, hands curve in over the head (also a wide Y/V as seen on 12/11)
        const eOk = e => !e || up(e) >= T.RB_ELBOW_UP;
        if (gap < T.RB_WIDE_GAP * Lf && eOk(le) && eOk(re)) return true;
      } else if ((lw && rw) || (!lw && !rw)) {
        // elbows only (wrists cut off at the top edge): both high and clearly inward (hands meeting above the head)
        const lc = !lw || topEdge(lw), rc = !rw || topEdge(rw);
        if (le && re && lc && rc && up(le) >= 0.35 / Lf && up(re) >= 0.35 / Lf && dist(le, re) < 1.9 * U * Lf && Math.abs(le.x - shm.x) < 1.0 * U * Lf && Math.abs(re.x - shm.x) < 1.0 * U * Lf) return true;
      } else {
        // one wrist cut off at the top edge, the other above the nose: use the elbows
        const cutSide = !lw || topEdge(lw) ? 'L' : (!rw || topEdge(rw)) ? 'R' : null;
        const okW = cutSide === 'L' ? wUp(rw) : cutSide === 'R' ? wUp(lw) : false;
        if (okW && le && re && up(le) >= 0.35 / Lf && up(re) >= 0.35 / Lf && dist(le, re) < 1.9 * U * Lf) return true;
      }
      // v6: one arm arched up/over the head (sideways bend) also counts
      return oneArmRainbow(lm, U, shY, shm);
    }
    case 'wave': {
      // A raised hand that clearly swings back and forth (any direction, relative to the shoulders so body sway,
      // walking and camera shake do not count). One reversal of >= 0.15 U is enough; a hand that just rests
      // by the chin or chest does not move that much.
      const thr = T.WAVE_SWING * U / Lf;
      for (const side of ['lw', 'rw']) {
        const w = side === 'lw' ? lw : rw, other = side === 'lw' ? rw : lw;
        if (!w || up(w) < T.WAVE_MIN_UP) continue;
        if (other && up(other) >= T.WAVE_MIN_UP) continue; // both arms raised = hands up / T-pose / hands on head, not a wave
        const pts = [];
        for (const h of p.hist) {
          const q = h[side];
          if (!q || now - h.t > T.WAVE_WINDOW) continue;
          if ((h.shY - q.y) / U < T.WAVE_MIN_UP - 0.1) continue;
          pts.push({ x: q.x - h.shX, y: q.y - h.shY });
        }
        if (pts.length < 3) continue;
        let anchor = pts[0], dir = null, swings = 0;
        for (const q of pts) {
          const ddx = q.x - anchor.x, ddy = q.y - anchor.y, m = Math.hypot(ddx, ddy);
          if (m > thr) {
            const nd = { x: ddx / m, y: ddy / m };
            if (dir && nd.x * dir.x + nd.y * dir.y < -0.2) swings++;
            dir = nd; anchor = q;
          }
        }
        if (swings >= T.WAVE_REV) p.lastWave = now;
      }
      return now - (p.lastWave == null ? -9 : p.lastWave) < T.WAVE_HOLD;
    }
    case 'pointself': {
      // Hand moves ONTO the chest (sternum box between the shoulders) and stays for ~0.35 s.
      // Hands that were already resting in front of the body do not count; clasped hands at the belly are below the box.
      let ok = false;
      for (const { w, k } of arms) {
        const d = w ? boxDepth(dx(w), up(w), -T.PS_X * Lf, T.PS_X * Lf, T.PS_BOT / Lf, T.PS_TOP + 0.1 * (Lf - 1)) : null;
        if (gate(p, 'ps' + k, d, now, T.HOLD_POINT, true)) ok = true;
      }
      return ok;
    }
    case 'thumbsup': {
      // A forearm raised in front of the chest / chin (hand above the elbow, below the face, near the body).
      let ok = false;
      for (const { w, e, k } of arms) {
        let d = null;
        if (w) {
          const x = Math.abs(dx(w));
          d = boxDepth(x, up(w), -9, T.TU_X * Lf, T.TU_BOT / Lf, headUp - 0.1);
          if (e && up(w) - up(e) < T.TU_FOREARM / Lf) d = Math.min(d, -0.5 + (up(w) - up(e) - T.TU_FOREARM / Lf)); // forearm not raised: outside
        }
        if (gate(p, 'tu' + k, d, now, T.HOLD_THUMB)) ok = true;
      }
      return ok;
    }
    case 'touchhead': {
      // Wrist right at the head (hair level), not straight-up arms and not an idle hand near the face.
      let ok = false;
      for (const { w, k } of arms) {
        const d = w ? boxDepth(Math.abs(w.x - nose.x) / U, up(w), -9, T.HEAD_DX * Lf, headUp - T.HEAD_BELOW / Lf, headUp + T.HEAD_ABOVE * Lf) : null;
        if (gate(p, 'th' + k, d, now, T.HOLD_HEAD)) ok = true;
      }
      return ok;
    }
    case 'clap': {
      // Two wrists that were clearly apart come together (an actual clap). Hands resting together do not count.
      if (lw && rw) {
        const gapNow = dist(lw, rw) / U;
        let maxGap = 0;
        for (const h of p.hist) {
          if (now - h.t > T.CLAP_WINDOW || !h.lw || !h.rw) continue;
          maxGap = Math.max(maxGap, Math.hypot(h.lw.x - h.rw.x, h.lw.y - h.rw.y) / U);
        }
        const ly = up(lw), ry = up(rw);
        if (gapNow <= T.CLAP_CLOSE * Lf && maxGap >= T.CLAP_APART && ly > -1.4 && ry > -1.4 && ly < 1.2 && ry < 1.2) p.lastClap = now;
      }
      return now - (p.lastClap == null ? -9 : p.lastClap) < T.CLAP_HOLD;
    }
    case 'toes': {
      // Preferred: head / shoulders drop well below the standing baseline
      // (desk hides the legs in a close waist-up shot).
      const baseU = p.baseU || U;
      const dropSh = p.baseShY != null ? (shY - p.baseShY) / baseU : 0;
      const dropNose = (p.baseNoseY != null && vis(lm[L.nose], 0.2)) ? (lm[L.nose].y - p.baseNoseY) / baseU : 0;
      const noseGone = !vis(lm[L.nose], 0.2) && dropSh > 0.35;
      const noseOffBottom = vis(lm[L.nose], 0.15) && lm[L.nose].y > H * 0.88;
      if (dropSh > 0.7 / Lf || dropNose > 0.85 / Lf || noseGone || noseOffBottom) return true;
      // Fallback when the lower body is visible: both hands at/below the knees.
      if (lw && rw) {
        const lk = vis(lm[L.lkn], .3) ? lm[L.lkn] : null, rk = vis(lm[L.rkn], .3) ? lm[L.rkn] : null;
        const hipY = vis(lm[L.lhip], 0.2) && vis(lm[L.rhip], 0.2) ? (lm[L.lhip].y + lm[L.rhip].y) / 2 : shY + 1.6 * U;
        const kneeY = lk && rk ? (lk.y + rk.y) / 2 : lk ? lk.y : rk ? rk.y : hipY + 1.3 * U;
        const lim = kneeY - 0.2 * U * Lf;
        if (lw.y > lim && rw.y > lim) return true;
      }
      return false;
    }
    case 'armsout': {
      return diagnoseArmsout(p, { W, H, sens: opts.sens == null ? 3 : opts.sens }).ok;
    }
    case 'jump': {
      // Shoulders, hips and (if seen) ankles must rise TOGETHER, with the body the same size and shape
      // (a lean towards the camera, a bend, a walk or a wobble of the phone does not look like that).
      const hs = p.hist;
      if (hs.length >= 4) {
        const cur = hs[hs.length - 1];
        let bh = null;
        for (const h of hs) { if (now - h.t <= 1.0 && now - h.t >= 0.12 && (!bh || h.shY > bh.shY)) bh = h }
        if (bh && bh !== cur) {
          const u = cur.U;
          const cm = cur.cam - bh.cam;                       // camera moved (picture shifted down) by cm px: remove it
          const rise = (bh.shY - cur.shY + cm) / u;
          let ok = rise >= T.JUMP_SH / Lf && rise <= T.JUMP_MAX && Math.abs(cur.U / bh.U - 1) < T.JUMP_SCALE;
          // a jump starts from standing: not from a crouch / bend / chair (that is standing up, not jumping)
          if (ok && p.baseShY != null && p.baseU) ok = Math.abs(bh.shY - p.baseShY) / p.baseU < T.JUMP_FROM_STAND;
          if (ok && cur.nose && bh.nose) ok = (bh.nose.y - cur.nose.y + cm) / u >= rise * 0.5;
          if (ok && cur.hipY != null && bh.hipY != null) {
            ok = (bh.hipY - cur.hipY + cm) / u >= T.JUMP_HIP / Lf && Math.abs((cur.hipY - cur.shY) - (bh.hipY - bh.shY)) / u < T.JUMP_TORSO;
          }
          if (ok && cur.anY != null && bh.anY != null) ok = (bh.anY - cur.anY + cm) / u >= T.JUMP_ANK / Lf;
          if (ok) p.lastJump = now;
        }
      }
      return now - (p.lastJump == null ? -9 : p.lastJump) < T.JUMP_HOLD;
    }
  }
  return false;
}
