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
  const above = (w, k) => w && (shY - w.y) > k * U;

  switch (rule) {
    case 'handsup': {
      const lUp = above(lw, 0.7 / Lf) || above(le, 0.4 / Lf);
      const rUp = above(rw, 0.7 / Lf) || above(re, 0.4 / Lf);
      return !!(lUp && rUp);
    }
    case 'rainbow': {
      const lUp = above(lw, 0.55 / Lf) || above(le, 0.35 / Lf);
      const rUp = above(rw, 0.55 / Lf) || above(re, 0.35 / Lf);
      if (lUp && rUp) {
        if (lw && rw) { if (dist(lw, rw) < 1.25 * U * Lf) return true; }
        // elbows only: both high and clearly inward (hands meeting above the head)
        else if (le && re && dist(le, re) < 1.6 * U * Lf && Math.abs(le.x - shm.x) < 0.9 * U * Lf && Math.abs(re.x - shm.x) < 0.9 * U * Lf) return true;
      }
      // v6: one arm arched up/over the head (sideways bend) also counts
      return oneArmRainbow(lm, U, shY, shm);
    }
    case 'wave': {
      for (const side of ['lw', 'rw']) {
        const w = side === 'lw' ? lw : rw;
        if (!above(w, 0.05 / Lf)) continue;
        const xs = [];
        for (const h of p.hist) { const q = h[side]; if (!q || now - h.t > 1.5 || (shY - q.y) < -0.15 * U) continue; xs.push(q.x) }
        if (xs.length < 3) continue;
        const thr = 0.2 * U / Lf;
        let dir = 0, swings = 0, anchor = xs[0];
        for (const x of xs) {
          const d = x - anchor;
          if (Math.abs(d) > thr) { const nd = Math.sign(d); if (dir && nd !== dir) swings++; dir = nd; anchor = x }
          else if (dir && Math.sign(d) === dir) anchor = x;
        }
        if (swings >= 1) return true;
      }
      return false;
    }
    case 'pointself': {
      // Wrist (or a low-vis wrist) anywhere in the chest / sternum box:
      // between the shoulders (with a little margin) and above the hips.
      const hipY = vis(lm[L.lhip], 0.2) && vis(lm[L.rhip], 0.2) ? (lm[L.lhip].y + lm[L.rhip].y) / 2 : shY + 1.7 * U;
      const xPad = 0.45 * U * Lf;
      const x0 = Math.min(ls.x, rs.x) - xPad, x1 = Math.max(ls.x, rs.x) + xPad;
      // Stop at mid-torso so hands hanging by the hips don't count.
      const y0 = shY - 0.15 * U, y1 = Math.min(hipY - 0.45 * U, shY + 1.2 * U);
      const inChest = w => w && w.x >= x0 && w.x <= x1 && w.y >= y0 && w.y <= y1 && w.y > nose.y - 0.15 * U;
      // Accept either hand; crossed arms (both hands on the chest) also count.
      return !!(inChest(lw) || inChest(rw));
    }
    case 'thumbsup': {
      // A hand raised in front of the chest or a bit above it. No finger / elbow geometry.
      const up = w => w && w.y > nose.y - 0.45 * U && w.y < shY + 0.85 * U * Lf && Math.abs(w.x - shm.x) < 1.7 * U * Lf;
      return !!(up(lw) || up(rw));
    }
    case 'touchhead': {
      const head = { x: nose.x, y: nose.y - 0.4 * U };
      const near = w => w && dist(w, head) < 1.05 * U * Lf && w.y < shY + 0.15 * U;
      return !!(near(lw) || near(rw));
    }
    case 'clap': {
      if (lw && rw && dist(lw, rw) < 0.65 * U * Lf && lw.y > nose.y - 0.5 * U && lw.y < shY + 2.2 * U) p.lastClap = now;
      return now - p.lastClap < 0.55;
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
      if (p.foot.length < 6) return false;
      const ys = p.foot.map(f => f.y).sort((a, b) => a - b);
      const base = ys[Math.floor(ys.length * 0.8)];
      const cur = p.foot[p.foot.length - 1].y;
      if (base - cur > 0.3 * U / Lf) p.lastJump = now;
      return now - p.lastJump < 0.6;
    }
  }
  return false;
}
