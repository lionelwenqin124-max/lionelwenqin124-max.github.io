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

/**
 * Pick an arm tip: prefer the wrist when it's visible or off-frame;
 * otherwise use the elbow (baggy sleeves, close waist-up crop).
 * v4: side-agnostic. "Outward" is judged from where this arm's shoulder sits
 * relative to the body midline (dir = -1 left of mid, +1 right of mid), not from
 * MediaPipe's left/right label. So it still works when the labels are swapped
 * (mirror setting off, rear camera quirks, kids, people turned sideways).
 * Only the LEFT/RIGHT frame edge in the outward direction counts as "wide";
 * a hand leaving the BOTTOM of the frame does not.
 * Returns { tip, kind, ang, horiz, outward, edge, ok, why } for one arm.
 */
export function armInfo(shoulder, elbow, wrist, shm, U, W, H, Lf, side, dir) {
  if (!dir) dir = side === 'L' ? -1 : 1;
  const wrOk = usable(wrist, 0.25, W, H);
  const elOk = usable(elbow, 0.22, W, H);
  let tip = null, kind = null;
  if (wrOk) { tip = wrist; kind = 'wrist'; }
  else if (elOk) { tip = elbow; kind = 'elbow'; }
  else return { tip: null, kind: null, ang: null, horiz: 0, outward: false, edge: false, ok: false, why: side + ': no wrist/elbow' };

  const dx = tip.x - shoulder.x;
  const dy = tip.y - shoulder.y;
  // 0° = horizontal, + = above shoulder, − = below
  const ang = Math.atan2(-dy, Math.abs(dx) + 1e-6) * 180 / Math.PI;
  const horiz = Math.abs(tip.x - shm.x) / Math.max(U, 1e-6);
  const outward = (tip.x - shoulder.x) * dir >= -0.05 * U;   // at or beyond its own shoulder
  const outFromMid = (tip.x - shm.x) * dir > 0;               // on its own side of the body
  const goingOut = outward && outFromMid;
  const edge = atSideEdge(tip, W, dir) && goingOut;
  // T and Y: about 35° below to 45° above horizontal (a little slack)
  const angOk = ang >= -35 && ang <= 50;
  // Forgiving spread; elbows are closer in than wrists; the outward side edge counts as wide
  const minSpread = (kind === 'wrist' ? 1.0 : 0.78) / Math.max(Lf, 0.5);
  const spreadOk = horiz >= minSpread || edge;
  const ok = goingOut && angOk && spreadOk;
  let why = side + ':' + kind;
  if (!goingOut) why += ' not-outward';
  if (!angOk) why += ' ang=' + ang.toFixed(0);
  if (!spreadOk) why += ' span=' + horiz.toFixed(2);
  if (edge) why += ' edge';
  if (ok) why += ' OK';
  return { tip, kind, ang, horiz, outward: goingOut, edge, ok, why };
}

export function diagnoseArmsout(p, opts) {
  const { W, H, sens = 3 } = opts;
  const Lf = leniency(sens);
  const lm = p.lm, U = p.U;
  const ls = lm[L.lsh], rs = lm[L.rsh], shm = mid(ls, rs);
  // Which side of the midline each shoulder is on (handles swapped L/R labels).
  const lDir = ls.x <= rs.x ? -1 : 1, rDir = -lDir;
  const left = armInfo(ls, lm[L.lel], lm[L.lwr], shm, U, W, H, Lf, 'L', lDir);
  const right = armInfo(rs, lm[L.rel], lm[L.rwr], shm, U, W, H, Lf, 'R', rDir);
  const opposite = left.tip && right.tip && ((left.tip.x - shm.x) * (right.tip.x - shm.x) < 0);
  // Shoulders must be clearly apart (not side-on to the camera).
  const facing = Math.abs(ls.x - rs.x) > 0.35 * U;
  const ok = !!(left.ok && right.ok && opposite && facing);
  const why = [left.why, right.why, opposite ? 'opposite' : 'same-side', facing ? '' : 'side-on', lDir > 0 ? 'swapped' : '', ok ? 'MATCH' : 'NO'].filter(Boolean).join(' | ');
  return { ok, why, left, right, opposite, Lf, U };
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
      if (!(lUp && rUp)) return false;
      if (lw && rw) return dist(lw, rw) < 1.25 * U * Lf;
      // elbows only: both high and clearly inward (hands meeting above the head)
      if (le && re) return dist(le, re) < 1.6 * U * Lf && Math.abs(le.x - shm.x) < 0.9 * U * Lf && Math.abs(re.x - shm.x) < 0.9 * U * Lf;
      return false;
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
