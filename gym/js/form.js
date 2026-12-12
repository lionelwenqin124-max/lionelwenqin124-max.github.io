/* Exercise form on the machines (Dec 2026 form fix).
   - analyze(): measures each loaded character model once (torso/thigh/shin/face depth, feet, hands) from the skinned mesh in
     its rest pose, and adds two "GripL"/"GripR" shape keys that close each hand around a bar (fingers wrap a 2.4 cm radius).
   - two-bone IK with a real hinge (elbow/knee bend only about their own axis), hand frames that sit the closed hand on a grip,
     foot frames that put the sole flat on a plate.
   - RIGS: per machine, where the body sits and where the hands/feet go, all derived from the user's own body, then the machine's
     moving parts (seat, pads, handles, bar, cable, stack) are placed from the hands so they always connect. */
(function () {
  const BONES = { pelvis: "pelvis", spine: "spine", neck: "neck", head: "head",
    shL: "shoulderL", elL: "elbowL", handL: "handL", hipL: "hipL", knL: "kneeL", anL: "ankleL",
    shR: "shoulderR", elR: "elbowR", handR: "handR", hipR: "hipR", knR: "kneeR", anR: "ankleR" };
  const NB = 44, B0 = -0.32, BS = 0.03;          // torso profile bins (m, relative to the pelvis bone height)
  const GRIP_BAR = 0.016;     // radius of every handle/bar the hands close on (model metres)
  let THREE;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const sstep = (a, b, t) => ease(clamp((t - a) / (b - a), 0, 1));

  /* ---------------- model analysis ---------------- */
  function analyze(root) {
    THREE = window.THREE;
    if (root.userData.form !== undefined) return root.userData.form;
    root.userData.form = null;
    root.updateMatrixWorld(true);
    const inv = root.matrixWorld.clone().invert();
    const meshes = [];
    root.traverse(o => { if (o.isSkinnedMesh && o.skeleton && /^Body/.test(o.name)) meshes.push(o); });
    if (!meshes.length) return null;
    const bp = {}, bq = {}, bmInv = {}, rq = new THREE.Quaternion().setFromRotationMatrix(inv);
    for (const [k, nm] of Object.entries(BONES)) {
      const b = root.getObjectByName(nm); if (!b) return null;
      bp[k] = b.getWorldPosition(V()).applyMatrix4(inv);
      bq[k] = rq.clone().multiply(b.getWorldQuaternion(new THREE.Quaternion()));
      bmInv[k] = new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld).invert();   // model-root space -> bone local
    }
    const key = {}; for (const [k, nm] of Object.entries(BONES)) key[nm] = k;
    // every body part mesh (body, head, shoes...) in model-root space; quantized meshes keep the dequantization in the
    // bone inverses, so use the rest-pose skin transform (the same for every bone at rest)
    const parts = meshes.map(mesh => {
      const sk = mesh.skeleton, Dq = new THREE.Matrix4().multiplyMatrices(sk.bones[0].matrixWorld, sk.boneInverses[0]);
      Dq.premultiply(mesh.bindMatrixInverse).multiply(mesh.bindMatrix);
      const mw = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld).multiply(Dq);
      return { mesh, mw, lin: new THREE.Matrix3().setFromMatrix4(mw), n: mesh.geometry.attributes.position.count };
    });
    let n = 0; for (const q of parts) { q.off = n; n += q.n; }
    const dom = new Array(n), wh = { L: new Float32Array(n), R: new Float32Array(n) }, P0 = new Float32Array(n * 3), t = V();
    for (const q of parts) {
      const geo = q.mesh.geometry, pa = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, names = q.mesh.skeleton.bones.map(b => b.name);
      const gi = [si.getX.bind(si), si.getY.bind(si), si.getZ.bind(si), si.getW.bind(si)], gw = [sw.getX.bind(sw), sw.getY.bind(sw), sw.getZ.bind(sw), sw.getW.bind(sw)];
      let hc = 0;
      for (let i = 0; i < q.n; i++) {
        const I = q.off + i; let best = null, bw = 0;
        for (let c = 0; c < 4; c++) {
          const w = gw[c](i); if (w <= 0) continue;
          const k = key[names[gi[c](i)]];
          if (k === "handL") { wh.L[I] += w; hc++; } else if (k === "handR") wh.R[I] += w;
          if (w > bw) { bw = w; best = k; }
        }
        dom[I] = best;
        t.fromBufferAttribute(pa, i).applyMatrix4(q.mw); P0[3 * I] = t.x; P0[3 * I + 1] = t.y; P0[3 * I + 2] = t.z;
      }
      q.hc = hc;
    }
    const variant = name => {
      const P = Float32Array.from(P0); let any = false;
      for (const q of parts) {
        const geo = q.mesh.geometry, d = q.mesh.morphTargetDictionary && q.mesh.morphTargetDictionary[name];
        const ma = d !== undefined && geo.morphAttributes.position && geo.morphAttributes.position[d];
        if (!ma || !geo.morphTargetsRelative) continue; any = true;
        for (let i = 0; i < q.n; i++) { const I = q.off + i; t.fromBufferAttribute(ma, i).applyMatrix3(q.lin); P[3 * I] += t.x; P[3 * I + 1] += t.y; P[3 * I + 2] += t.z; }
      }
      return any ? P : null;
    };
    const hp = parts.reduce((a, b) => (b.hc > a.hc ? b : a)), body = hp.mesh, geo = body.geometry, linInv = hp.lin.clone().invert();
    const st0 = stats(P0, dom, bp, n), PM = variant("Muscle"), PL = variant("Lean");
    const F = { bp, bq, bmInv, base: st0, dM: PM ? diff(stats(PM, dom, bp, n), st0) : null, dL: PL ? diff(stats(PL, dom, bp, n), st0) : null };
    F.hand = {}; F.foot = {};
    for (const s of ["L", "R"]) F.hand[s] = handInfo(s, P0, wh[s], bp, bq, hp, linInv);
    for (const s of ["L", "R"]) F.foot[s] = footInfo(s, P0, dom, bp, bq, n);
    // the grip shape keys
    if (F.hand.L && F.hand.R) {
      const ma = geo.morphAttributes; ma.position = ma.position || [];
      const N = hp.n;
      const add = (nm, arr) => {
        const idx = ma.position.length;
        ma.position.push(new THREE.Float32BufferAttribute(arr, 3));
        if (ma.normal) ma.normal.push(new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
        if (ma.color) ma.color.push(new THREE.Float32BufferAttribute(new Float32Array(N * (ma.color[0].itemSize)), ma.color[0].itemSize));
        body.morphTargetDictionary[nm] = idx;
        body.morphTargetInfluences.push(0);
      };
      if (!body.morphTargetDictionary) { body.morphTargetDictionary = {}; body.morphTargetInfluences = []; }
      if (!geo.morphTargetsRelative && ma.position.length === 0) geo.morphTargetsRelative = true;
      if (geo.morphTargetsRelative) { add("GripL", F.hand.L.delta); add("GripR", F.hand.R.delta); F.gripMesh = body; }
      delete F.hand.L.delta; delete F.hand.R.delta;
    }
    root.userData.form = F;
    return F;
  }
  function diff(a, b) {
    const o = {};
    for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => (Math.abs(v) > 5 || Math.abs(b[k][i]) > 5) ? 0 : v - b[k][i]) : a[k] - b[k];
    return o;
  }
  function stats(P, dom, bp, n) {
    const pel = bp.pelvis, front = new Array(NB).fill(-9), back = new Array(NB).fill(9), half = new Array(NB).fill(0);
    const s = { thighBack: 0, thighFront: 0, thighHalf: 0, kneeFront: 0, shinFront: 0, calfBack: 0, faceFront: 0, chin: 0, headTop: 0, headBack: 0, shOuter: 0, armR: 0, foreR: 0 };
    const hip = bp.hipL, kn = bp.knL, an = bp.anL, hd = bp.head, sh = bp.shL, el = bp.elL, hn = bp.handL;
    let chinBest = 9; const TB = [], TF = [];
    for (let i = 0; i < n; i++) {
      const d = dom[i]; if (!d) continue;
      const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2];
      if (d === "pelvis" || d === "spine" || d === "neck") {
        const b = Math.floor((y - pel.y - B0) / BS);
        if (b >= 0 && b < NB) { const zz = z - pel.z; if (zz > front[b]) front[b] = zz; if (zz < back[b]) back[b] = zz; const xx = Math.abs(x - pel.x); if (xx > half[b]) half[b] = xx; }
      }
      const side = Math.abs(x - bp.hipL.x) < Math.abs(x - bp.hipR.x) ? "L" : "R";
      if (d === "hip" + side) {
        const H = bp["hip" + side], K = bp["kn" + side], tt = (H.y - y) / (H.y - K.y);
        if (tt > 0.45 && tt < 0.85) { const lz = lerp(H.z, K.z, tt), lx = lerp(H.x, K.x, tt); TB.push(lz - z); TF.push(z - lz); s.thighHalf = Math.max(s.thighHalf, Math.abs(x - lx)); }
      }
      if ((d === "hip" + side || d === "kn" + side) && Math.abs(y - bp["kn" + side].y) < 0.05) s.kneeFront = Math.max(s.kneeFront, z - bp["kn" + side].z);
      if (d === "kn" + side) {
        const K = bp["kn" + side], A = bp["an" + side], tt = (K.y - y) / (K.y - A.y);
        if (tt > 0.2 && tt < 0.8) { const lz = lerp(K.z, A.z, tt); s.shinFront = Math.max(s.shinFront, z - lz); s.calfBack = Math.max(s.calfBack, lz - z); }
      }
      if (d === "head") {
        s.faceFront = Math.max(s.faceFront, z - hd.z); s.headTop = Math.max(s.headTop, y - hd.y); s.headBack = Math.max(s.headBack, hd.z - z);
        if (z > hd.z + 0.03 && y - hd.y < chinBest) chinBest = y - hd.y;
      }
      if (d === "sh" + side) {
        const S = bp["sh" + side], E = bp["el" + side];
        if (y > S.y - 0.12) s.shOuter = Math.max(s.shOuter, Math.abs(x - pel.x));
        const ax = V(E.x - S.x, E.y - S.y, E.z - S.z), L = ax.length(); ax.multiplyScalar(1 / L);
        const r = V(x - S.x, y - S.y, z - S.z), tt = r.dot(ax) / L;
        if (tt > 0.3 && tt < 0.8) s.armR = Math.max(s.armR, r.addScaledVector(ax, -r.dot(ax)).length());
      }
      if (d === "el" + side) {
        const E = bp["el" + side], Hh = bp["hand" + side];
        const ax = V(Hh.x - E.x, Hh.y - E.y, Hh.z - E.z), L = ax.length(); ax.multiplyScalar(1 / L);
        const r = V(x - E.x, y - E.y, z - E.z), tt = r.dot(ax) / L;
        if (tt > 0.2 && tt < 0.7) s.foreR = Math.max(s.foreR, r.addScaledVector(ax, -r.dot(ax)).length());
      }
    }
    s.chin = chinBest < 9 ? chinBest : -0.1;
    const q95 = a => { a.sort((p, q) => p - q); return a.length ? a[Math.floor(0.95 * (a.length - 1))] : 0.08; };
    s.thighBack = q95(TB); s.thighFront = q95(TF);
    // fill empty bins from neighbours
    for (const arr of [front, back]) for (let b = 0; b < NB; b++) if (Math.abs(arr[b]) > 5) { let k = 1; while (k < NB) { const c = arr[b - k] !== undefined && Math.abs(arr[b - k]) < 5 ? arr[b - k] : arr[b + k] !== undefined && Math.abs(arr[b + k]) < 5 ? arr[b + k] : null; if (c !== null) { arr[b] = c; break; } k++; } }
    s.front = front; s.back = back; s.half = half;
    return s;
  }
  function handInfo(s, P, w, bp, bq, hp, linInv) {
    const W = bp["hand" + s], E = bp["el" + s], pel = bp.pelvis, idx = [], n = hp.n, off = hp.off;
    for (let i = off; i < off + n; i++) if (w[i] > 0.5) idx.push(i);
    if (idx.length < 30) return null;
    const v = i => V(P[3 * i] - W.x, P[3 * i + 1] - W.y, P[3 * i + 2] - W.z);
    const c = V(); let cn = 0;
    for (const i of idx) { const r = v(i); if (r.length() > 0.05) { c.add(r); cn++; } }
    const a = (cn ? c.multiplyScalar(1 / cn) : V(W.x - E.x, W.y - E.y, W.z - E.z)).normalize();
    let m = V(-Math.sign(W.x - pel.x) || -1, 0, 0); m.addScaledVector(a, -m.dot(a)).normalize();
    const sa = idx.map(i => v(i).dot(a)).sort((p, q) => p - q), Lh = sa[Math.floor(sa.length * 0.98)];
    // palm side = the side the relaxed fingertips curl toward (tips vs the knuckle band)
    let tipM = 0, tn = 0, midM = 0, mn = 0;
    for (const i of idx) { const r = v(i), q = r.dot(a); if (q > 0.88 * Lh) { tipM += r.dot(m); tn++; } else if (q > 0.64 * Lh && q < 0.78 * Lh) { midM += r.dot(m); mn++; } }
    if (tn && mn && tipM / tn < midM / mn) m.negate();
    const l = V().crossVectors(a, m);
    const pr = idx.map(i => { const r = v(i); return [r.dot(a), r.dot(m), r.dot(l), i]; });
    const pct = (arr, f) => { arr.sort((p, q) => p - q); return arr.length ? arr[Math.floor(f * (arr.length - 1))] : 0; };
    const s0 = 0.58 * Lh;
    const lmid = pct(pr.filter(p => p[0] > s0).map(p => p[2]), 0.5);
    const pm = pct(pr.filter(p => p[0] > 0.48 * Lh && p[0] < s0 && Math.abs(p[2] - lmid) < 0.022).map(p => p[1]), 0.95);
    const wc = pct(pr.filter(p => p[0] > s0 + 0.01).map(p => p[1]), 0.5);
    const RB = GRIP_BAR, Cm = Math.max(pm + RB, wc + 0.008 + RB), R = Cm - wc, TH = 3.3;
    const delta = new Float32Array(n * 3), np = [0, 0];
    for (let k = 0; k < n; k++) {
      const I = off + k, ww = w[I]; if (ww < 0.05) continue;
      const r = v(I), sa_ = r.dot(a), sm = r.dot(m);
      let pa_ = sa_, pm_ = sm;
      const u = sa_ - s0;
      if (u > 0) {
        const rr = Math.max(0.3 * R, R - (sm - wc));
        let th = u / R, ext = 0; if (th > TH) { ext = (th - TH) * R; th = TH; }
        pa_ = s0 + rr * Math.sin(th) + ext * Math.cos(th); pm_ = Cm - rr * Math.cos(th) + ext * Math.sin(th);
      }
      // nothing of the hand inside the bar
      const dx = pa_ - s0, dy = pm_ - Cm, dd = Math.hypot(dx, dy), rmin = RB + 0.004;
      if (dd < rmin) { const f = dd > 1e-6 ? rmin / dd : 1; pa_ = s0 + (dd > 1e-6 ? dx * f : 0); pm_ = Cm + (dd > 1e-6 ? dy * f : -rmin); }
      const d = V().addScaledVector(a, (pa_ - sa_) * ww).addScaledVector(m, (pm_ - sm) * ww).applyMatrix3(linInv);
      delta[3 * k] = d.x; delta[3 * k + 1] = d.y; delta[3 * k + 2] = d.z;
    }
    const qi = bq["hand" + s].clone().invert();
    const C = V().addScaledVector(a, s0).addScaledVector(m, Cm);
    const dbg = window.__formDebug ? idx.map(i => { const r = v(i); return [r.dot(a), r.dot(m), r.dot(l)]; }) : null;
    return { dbg, s0, wc, pm, R, aL: a.clone().applyQuaternion(qi), mL: m.clone().applyQuaternion(qi), lL: l.clone().applyQuaternion(qi), cL: C.applyQuaternion(qi), len: Lh, delta };
  }
  function footInfo(s, P, dom, bp, bq, n) {
    const A = bp["an" + s]; let soleY = 0, heel = 0, toe = 0;
    for (let i = 0; i < n; i++) {
      if (dom[i] !== "an" + s) continue;
      const y = P[3 * i + 1] - A.y, z = P[3 * i + 2] - A.z;
      soleY = Math.min(soleY, y); heel = Math.min(heel, z); toe = Math.max(toe, z);
    }
    const qi = bq["an" + s].clone().invert();
    return { fL: V(0, 0, 1).applyQuaternion(qi), uL: V(0, 1, 0).applyQuaternion(qi), solL: V(0, soleY, (heel + toe) / 2 - 0.01).applyQuaternion(qi), h: -soleY, heel, toe };
  }

  /* blended stats for the character's current shape */
  function statsFor(c) {
    const F = c.model && analyze(c.model); if (!F) return null;
    const mesh = F.gripMesh || c.mesh, d = (mesh && mesh.morphTargetDictionary) || {}, inf = (mesh && mesh.morphTargetInfluences) || [];
    const mu = d.Muscle !== undefined ? inf[d.Muscle] : 0, le = d.Lean !== undefined ? inf[d.Lean] : 0;
    const o = {};
    for (const k in F.base) {
      const b = F.base[k];
      if (Array.isArray(b)) o[k] = b.map((v, i) => v + (F.dM ? F.dM[k][i] * mu : 0) + (F.dL ? F.dL[k][i] * le : 0));
      else o[k] = b + (F.dM ? F.dM[k] * mu : 0) + (F.dL ? F.dL[k] * le : 0);
    }
    o.F = F;
    o.prof = (side, yRel) => { const f = clamp((yRel - B0) / BS - 0.5, 0, NB - 1.001), i = Math.floor(f), t = f - i; const arr = o[side]; return lerp(arr[i], arr[i + 1], t); };
    o.maxBack = (y0, y1) => { let m = 0; for (let b = 0; b < NB; b++) { const y = B0 + (b + 0.5) * BS; if (y >= y0 && y <= y1) m = Math.max(m, -o.back[b]); } return m; };
    return o;
  }

  /* ---------------- IK ---------------- */
  const wp = b => b.getWorldPosition(V());
  const wq = b => b.getWorldQuaternion(new THREE.Quaternion());
  function setWQ(b, q) { const pq = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); b.quaternion.copy(pq.multiply(q)); b.updateMatrixWorld(true); }
  function basisQ(x, y, z) { return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }
  function frameQ(wa, wb, la, lb) {       // world rotation that takes local (la, lb) onto world (wa, wb)
    const a1 = la.clone().normalize(), b1 = lb.clone().addScaledVector(a1, -lb.dot(a1)).normalize(), c1 = V().crossVectors(a1, b1);
    const a2 = wa.clone().normalize(), b2 = wb.clone().addScaledVector(a2, -wb.dot(a2)).normalize(), c2 = V().crossVectors(a2, b2);
    return basisQ(a2, b2, c2).multiply(basisQ(a1, b1, c1).invert());
  }
  /* root -> mid -> end limb; mid is a hinge about its local x (sgn +1 knee: +x flexes; -1 elbow). pole: world direction the
     mid joint should point to. opts.minOut: {axis (world unit), min} keeps the mid joint at least `min` along axis from `org`. */
  function limb(rootB, midB, endB, T, pole, sgn, opts = {}) {
    const S = wp(rootB), Em = wp(midB), En = wp(endB);
    const a = Em.distanceTo(S), b = En.distanceTo(Em);
    const d = V().subVectors(T, S); let dist = d.length();
    dist = clamp(dist, Math.abs(a - b) + 1e-4, (a + b) * 0.9995);
    const u = d.normalize();
    const solveE = pl => {
      const pp = pl.clone().addScaledVector(u, -pl.dot(u)); if (pp.lengthSq() < 1e-8) pp.set(1, 0, 0).addScaledVector(u, -u.x);
      pp.normalize();
      const ca = clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1), sa = Math.sqrt(1 - ca * ca);
      return { E: S.clone().addScaledVector(u, a * ca).addScaledVector(pp, a * sa), pp };
    };
    let { E, pp } = solveE(pole);
    if (opts.minOut) {   // swing the elbow around the S-T axis until it clears the body
      const { axis, min, org } = opts.minOut, out = e => e.clone().sub(org).dot(axis);
      if (out(E) < min) {
        let best = null, bd = 1e9;
        const p0 = pp.clone(), q0 = V().crossVectors(u, p0);
        for (let k = 0; k < 72; k++) {
          const ang = (k < 36 ? k : -(k - 36)) * Math.PI / 36, cand = p0.clone().multiplyScalar(Math.cos(ang)).addScaledVector(q0, Math.sin(ang));
          const r = solveE(cand); if (out(r.E) >= min) { const dd = Math.abs(ang); if (dd < bd) { bd = dd; best = r; } }
        }
        if (best) { E = best.E; pp = best.pp; }
      }
    }
    const Tt = S.clone().addScaledVector(u, dist);
    const ud = V().subVectors(E, S).normalize(), fd = V().subVectors(Tt, E).normalize();
    let nrm = V().crossVectors(ud, fd);
    if (nrm.lengthSq() < 1e-6) nrm = V().crossVectors(pp, ud);   // straight limb: plane from the pole
    nrm.normalize();
    const h = nrm.clone().multiplyScalar(sgn);
    const qr = frameQ(ud, h, midB.position.clone().normalize(), V(1, 0, 0));
    setWQ(rootB, qr);
    // hinge angle about local x
    const fl = fd.clone().applyQuaternion(qr.clone().invert()), dr = endB.position.clone().normalize();
    midB.quaternion.setFromAxisAngle(V(1, 0, 0), Math.atan2(fl.z, fl.y) - Math.atan2(dr.z, dr.y)); midB.updateMatrixWorld(true);
    // tiny residual (bone offsets not perpendicular to the hinge): aim the end exactly
    const M = wp(midB), cur = V().subVectors(wp(endB), M).normalize(), des = V().subVectors(Tt, M).normalize();
    if (cur.dot(des) < 0.99999) setWQ(midB, new THREE.Quaternion().setFromUnitVectors(cur, des).multiply(wq(midB)));
  }
  /* closed hand on a grip: G centre of the grip (world), g grip axis (world), pd which way the palm should face */
  function grip(c, F, s, G, g, pd, pole, opts) {
    const j = c.j, H = F.hand[s]; if (!H) return;
    const sc = c.model.getWorldScale(V()).x;
    let Qh;
    for (let it = 0; it < 3; it++) {
      const E = wp(j["el" + s]);
      const f = V().subVectors(G, E).normalize();
      const a = f.clone().addScaledVector(g, -f.dot(g)).normalize();
      let l = g.clone(), m = V().crossVectors(l, a);
      if (m.dot(pd) < 0) { l.negate(); m.negate(); }
      Qh = frameQ(a, m, H.aL, H.mL);
      const Wt = G.clone().sub(H.cL.clone().multiplyScalar(sc).applyQuaternion(Qh));
      limb(j["sh" + s], j["el" + s], j["hand" + s], Wt, pole, -1, opts);
    }
    // share the forearm twist between elbow and wrist
    const el = j["el" + s], Qe = wq(el), loc = Qe.clone().invert().multiply(Qh), ax = j["hand" + s].position.clone().normalize();
    const p = V(loc.x, loc.y, loc.z), proj = ax.clone().multiplyScalar(p.dot(ax));
    const tw = new THREE.Quaternion(proj.x, proj.y, proj.z, loc.w).normalize();
    const ang = 2 * Math.atan2(V(tw.x, tw.y, tw.z).dot(ax), tw.w);
    const fw = V().subVectors(wp(j["hand" + s]), wp(el)).normalize();
    setWQ(el, new THREE.Quaternion().setFromAxisAngle(fw, ang * 0.45).multiply(Qe));
    setWQ(j["hand" + s], Qh);
    const got = wp(j["hand" + s]).add(H.cL.clone().multiplyScalar(sc).applyQuaternion(Qh));
    Form.err[s] = got.distanceTo(G) / sc; Form.lastGrip[s] = { G: G.clone(), g: g.clone(), sc };
  }
  /* sole flat on a plate: Pc contact point (world), n plate normal, fwd toe direction */
  function foot(c, F, s, Pc, n, fwd, pole) {
    const j = c.j, Fo = F.foot[s], sc = c.model.getWorldScale(V()).x;
    const fd = fwd.clone().addScaledVector(n, -fwd.dot(n)).normalize();
    const Qa = frameQ(fd, n, Fo.fL, Fo.uL);
    const At = Pc.clone().sub(Fo.solL.clone().multiplyScalar(sc).applyQuaternion(Qa));
    limb(j["hip" + s], j["kn" + s], j["an" + s], At, pole, 1);
    setWQ(j["an" + s], Qa);
  }
  /* a point given in the rest model's space, carried by a bone (e.g. the chest front, the kneecap) -> world */
  function carried(c, F, bone, pm) { return c.j[bone].localToWorld(pm.clone().applyMatrix4(F.bmInv[bone])); }

  /* ---------------- machine rigs ---------------- */
  function ctx(sc) {
    const c = sc.char, u = sc.using, m = sc.machines[u.id];
    let obj = m.obj; obj.updateMatrixWorld(true);
    const Sw = window.Stations && window.Stations.S || 1.45, os = obj.getWorldScale(V()).x;
    if (Math.abs(os - Sw) > 1e-3) {     // GLB stations at their own scale: work in a station-metre frame at the same spot
      const f = m._formFrame || (m._formFrame = new THREE.Object3D());
      obj.getWorldPosition(f.position); obj.getWorldQuaternion(f.quaternion); f.scale.setScalar(Sw); f.updateMatrixWorld(true); obj = f;
    }
    const oq = obj.getWorldQuaternion(new THREE.Quaternion()), oqi = oq.clone().invert();
    const X = {
      sc, c, j: c.j, m, obj, id: u.id, kind: u.kind, v: clamp(c.param || 0, 0, 1), ph: c.phase || 0,
      W: (x, y, z) => obj.localToWorld(V(x, y, z)), Lc: w => obj.worldToLocal(w.clone()),
      D: (x, y, z) => V(x, y, z).applyQuaternion(oq).normalize(), Dl: w => w.clone().applyQuaternion(oqi),
      st: statsFor(c),
    };
    X.F = X.st && X.st.F;
    X.upd = () => { sc.player.updateMatrixWorld(true); };
    X.bl = k => X.Lc(wp(c.j[k]));                // bone position, station-local
    X.sides = () => ["L", "R"].map(s => [s, Math.sign(X.bl("sh" + s).x - X.bl("pelvis").x) || (s === "L" ? -1 : 1)]);
    // move the whole character so the pelvis bone lands on a station-local point
    X.place = (x, y, z) => {
      const P = sc.player.position; c.root.position.set(0, 0, 0); X.upd();
      const pp = wp(c.j.pelvis), t = X.W(x, y, z);
      P.x += t.x - pp.x; P.z += t.z - pp.z; c.root.position.y += t.y - pp.y; X.upd();
    };
    // rest-model point (relative to the pelvis bone) carried by the torso, station-local
    X.torso = (yRel, side, extra = 0) => {
      const F = X.F, pel = F.bp.pelvis, zr = side === "front" ? X.st.prof("front", yRel) + extra : X.st.prof("back", yRel) - extra;
      const bone = pel.y + yRel > F.bp.spine.y ? "spine" : "pelvis";
      return X.Lc(carried(c, F, bone, V(pel.x, pel.y + yRel, pel.z + zr)));
    };
    X.face = (extra = 0) => { const h = X.F.bp.head; return X.Lc(carried(c, X.F, "head", V(h.x, h.y + X.st.chin * 0.5, h.z + X.st.faceFront + extra))); };
    X.chin = () => { const h = X.F.bp.head; return X.Lc(carried(c, X.F, "head", V(h.x, h.y + X.st.chin, h.z + X.st.faceFront * 0.7))); };
    X.lenArm = s => X.bl("sh" + s).distanceTo(X.bl("el" + s)) + X.bl("el" + s).distanceTo(X.bl("hand" + s)) + (X.F.hand[s] ? X.F.hand[s].cL.length() : 0.08);
    X.lenLeg = s => X.bl("hip" + s).distanceTo(X.bl("kn" + s)) + X.bl("kn" + s).distanceTo(X.bl("an" + s));
    // lowest seated contact (back of the upper thighs and the buttocks, carried by the posed bones), station-local y
    X.seatLow = () => {
      const F = X.F, pel = F.bp.pelvis; let lo = 9;
      for (const s of ["L", "R"]) {
        const H = F.bp["hip" + s];
        lo = Math.min(lo, X.Lc(carried(c, F, "hip" + s, V(H.x, H.y - 0.07, H.z - X.st.thighBack))).y);
        const yb = H.y - 0.04 - pel.y;
        lo = Math.min(lo, X.Lc(carried(c, F, "pelvis", V(H.x * 0.8, H.y - 0.04, pel.z + X.st.prof("back", yb) * 0.75))).y);
      }
      return lo;
    };
    // pelvis to (x, z), lowered/raised so the seated contact rests on the seat top
    X.resit = seatTop => { const lo = X.seatLow(), pel = X.Lc(wp(c.j.pelvis)); X.place(pel.x, pel.y + (seatTop - 0.012 - lo), pel.z); };
    X.sit = (x, seatTop, z) => { X.place(x, 1, z); const lo = X.seatLow(), pel = X.Lc(wp(c.j.pelvis)); X.place(x, pel.y + (seatTop - 0.012 - lo), z); };
    // seated on a flat seat: pelvis-bone height above the seat top (thigh underside under the hip joints)
    X.seatDrop = () => X.F.bp.pelvis.y - X.F.bp.hipL.y + X.st.thighBack;
    // seat height that leaves the thighs level with the shins vertical and the feet flat
    X.seatFor = () => {
      const F = X.F, sh = F.bp.knL.distanceTo(F.bp.anL), fo = F.foot.L ? F.foot.L.h : 0.08;
      return fo + sh - X.st.thighBack + 0.01;
    };
    X.gripG = (s, G, g, pd, pole, opts) => grip(c, X.F, s, X.W(...G), X.D(...g), X.D(...pd), X.D(...pole), opts && { minOut: { axis: X.D(...opts.axis), min: opts.min, org: X.W(...opts.org) } });
    X.footOn = (s, P, n, fwd, pole) => foot(c, X.F, s, X.W(...P), X.D(...n), X.D(...fwd), X.D(...pole));
    X.grip = (l, r) => {
      const mesh = X.F.gripMesh; if (!mesh) return;
      const d = mesh.morphTargetDictionary; mesh.morphTargetInfluences[d.GripL] = l; mesh.morphTargetInfluences[d.GripR] = r;
    };
    return X;
  }
  const arr = v => [v.x, v.y, v.z];
  // seated with the feet flat on the floor in front, thighs level
  function feetOnFloor(X, ahead = 0.06, out = 1.05) {
    for (const s of ["L", "R"]) {
      const K = X.bl("kn" + s), H = X.bl("hip" + s);
      X.footOn(s, [H.x * out, 0, K.z + ahead], [0, 1, 0], [0, 0, 1], [Math.sign(H.x) * 0.15, 0, 1]);
    }
  }
  function pickPlates(X, FP, plate) {     // the plate on each leg's side
    const a = plate(FP[0]), b = plate(FP[1]), hl = X.bl("hipL").x;
    return Math.abs(a.P.x - hl) < Math.abs(b.P.x - hl) ? { L: a, R: b } : { L: b, R: a };
  }
  const RIGS = {
    /* 1. seated shoulder press */
    shoulderpress(X) {
      const { j, st } = X;
      j.spine.rotation.x = 0; j.neck.rotation.x = 0;
      const seat = X.seatFor(), BACK = -0.265;
      X.place(0, 0, 0);
      const pz = BACK + st.maxBack(-0.12, X.F.bp.shL.y - X.F.bp.pelvis.y + 0.05) + 0.008;
      X.sit(0, seat, pz);
      feetOnFloor(X, 0.07);
      const p = ease(X.v), g = [];
      for (const [s, sx] of X.sides()) {
        const S = X.bl("sh" + s), R = X.lenArm(s);
        const x0 = sx * (Math.abs(S.x) + 0.13), z0 = S.z + 0.05;
        const x1 = sx * (Math.abs(S.x) + 0.07), dz = 0.05, y1 = S.y + Math.sqrt(Math.max(0.01, (0.93 * R) ** 2 - (x1 - S.x) ** 2 - dz * dz));
        const G = [lerp(x0, x1, p), lerp(S.y + 0.1, y1, p), z0];
        X.gripG(s, G, [0, 0, 1], [-sx, 0, 0], [sx, -0.7, -0.25]);
        g[sx < 0 ? 0 : 1] = G;
      }
      X.grip(1, 1);
      const S0 = X.bl("shL"), y0 = S0.y + 0.1;
      X.m.obj.userData.rig.set({ seat, g, rise: clamp(((g[0][1] + g[1][1]) / 2 - y0) * 0.55, 0, 0.5) });
    },
    /* seated chest press: back on the pad, feet flat, neutral handles at mid-chest pressed straight forward */
    chestpress(X) {
      const { j, st } = X;
      j.spine.rotation.x = 0; j.neck.rotation.x = 0;
      const seat = X.seatFor(), BACK = -0.265;
      X.place(0, 0, 0);
      const pz = BACK + st.maxBack(-0.12, X.F.bp.shL.y - X.F.bp.pelvis.y + 0.05) + 0.008;
      X.sit(0, seat, pz);
      feetOnFloor(X, 0.07);
      const p = ease(X.v), g = [];
      const SL = X.bl("shL"), pel = X.Lc(wp(j.pelvis));
      const chest = X.torso(SL.y - pel.y - 0.1, "front", 0);
      let z1m = 9;
      for (const [s, sx] of X.sides()) {
        const S = X.bl("sh" + s), R = X.lenArm(s);
        const x = sx * (Math.abs(S.x) + 0.05), y = S.y - 0.1;
        const z0 = chest.z + 0.11, z1 = S.z + Math.sqrt(Math.max(0.01, (0.92 * R) ** 2 - (x - S.x) ** 2 - (y - S.y) ** 2));
        z1m = Math.min(z1m, z1);
        g[sx < 0 ? 0 : 1] = [x, y, z0, z1, s, sx];
      }
      const G2 = g.map(q => { const G = [q[0], q[1], lerp(q[2], Math.max(q[2] + 0.05, z1m), p)]; X.gripG(q[4], G, [0, 1, 0], [-q[5], 0, 0], [q[5] * 0.8, -1, -0.35]); return G; });
      X.grip(1, 1);
      const z0 = (g[0][2] + g[1][2]) / 2, zc = (G2[0][2] + G2[1][2]) / 2;
      X.m.obj.userData.rig.set({ seat, g: G2, pz: z0 + (Math.max(z0 + 0.05, z1m) - z0) * 0.5 - 0.02, rise: clamp((zc - z0) * 0.6, 0, 0.5) });
    },
    /* 2. lat pulldown */
    latpulldown(X) {
      const { j, st } = X, p = ease(X.v);
      j.spine.rotation.x = -0.1 - 0.12 * p; j.neck.rotation.x = 0.08 + 0.08 * p;
      const seat = X.seatFor();
      X.sit(0, seat, -0.02);
      feetOnFloor(X, 0.05);
      // thigh roller on top of the thighs, ~2/3 of the way to the knee
      const H = X.bl("hipL"), K = X.bl("knL"), tz = lerp(H.z, K.z, 0.66), ty = lerp(H.y, K.y, 0.66) + st.thighFront + 0.065 + 0.004;
      // bar: wide grip, path in front of the face and chest
      const SL = X.bl("shL"), SR = X.bl("shR"), Sm = SL.clone().add(SR).multiplyScalar(0.5);
      const face = X.face(0.09), chest = X.torso(SL.y - X.Lc(wp(j.pelvis)).y - 0.08, "front", 0.06);
      const bz = Math.max(face.z, chest.z, Sm.z + 0.1);
      const gx = Math.abs(SL.x - SR.x) / 2 + 0.17, R = X.lenArm("L");
      const dx = gx - Math.abs(SL.x - Sm.x), dz = bz - Sm.z;
      const yTop = Sm.y + Math.sqrt(Math.max(0.01, (0.95 * R) ** 2 - dx * dx - dz * dz)), yBot = Sm.y + 0.02;
      const by = lerp(yTop, yBot, p);
      for (const [s, sx] of X.sides()) {
        const S = X.bl("sh" + s);
        X.gripG(s, [sx * gx, by, bz], [1, 0, 0], [0, 0.25, 1], [sx * 1.0, -1.0, -0.45], { axis: [sx, 0, 0], min: st.half[Math.floor((S.y - X.Lc(wp(j.pelvis)).y - 0.2 - B0) / BS)] + 0.05 || 0.2, org: [0, 0, 0] });
      }
      X.grip(1, 1);
      X.m.obj.userData.rig.set({ seat, tp: [ty, tz], bar: [by, bz], rise: clamp((yTop - by) * 0.5, 0, 0.5) });
    },
    /* 6. assisted pull-up: kneeling on the pad, grips overhead */
    pullup(X) {
      const { j, st } = X, p = ease(X.v), rig = X.m.obj.userData.rig, GY = 2.38, GX = 0.36;
      for (const [s, sx] of X.sides()) { j["hip" + s].rotation.set(-0.08, 0, s === "L" ? -0.05 : 0.05); j["kn" + s].rotation.set(1.62, 0, 0); j["an" + s].rotation.set(0.75, 0, 0); }
      j.spine.rotation.x = 0.04; j.neck.rotation.x = -0.12 * p;
      X.place(0, 1.2, 0);
      const pel = X.Lc(wp(j.pelvis)), SL = X.bl("shL"), SR = X.bl("shR"), Sm = SL.clone().add(SR).multiplyScalar(0.5), KL = X.bl("knL");
      const R = X.lenArm("L"), dx = GX - Math.abs(SL.x - Sm.x);
      const chin = X.chin().y - Sm.y;
      const D0 = Math.sqrt(Math.max(0.01, (0.965 * R) ** 2 - dx * dx)), D1 = Math.max(0.06, chin - 0.04);
      const Ds = lerp(D0, D1, p);
      // knees 0.17 m behind the pad's front edge... the pad is centred at ZP, knee joints near its front
      const kz = rig.ZP + 0.16;
      X.place(0, pel.y + (GY - Ds - Sm.y), pel.z + (kz - KL.z));
      const S2 = X.bl("shL"), gz = clamp(S2.z, -0.36, 0.1);
      for (const [s, sx] of X.sides()) X.gripG(s, [sx * GX, GY, gz], [0, 0, 1], [-sx, 0, 0], [sx * 0.8, -0.8, 0.7]);
      X.grip(1, 1);
      const kfr = carried(X.c, X.F, "knL", V(X.F.bp.knL.x, X.F.bp.knL.y, X.F.bp.knL.z + st.kneeFront));
      const K2 = X.bl("knL"), A2 = X.bl("anL"), mid = K2.clone().lerp(A2, 0.5);
      const kneeLow = X.Lc(kfr).y, shinLow = mid.y - st.shinFront;
      const pad = Math.min(kneeLow, shinLow) - 0.004;
      rig.set({ pad, rise: clamp((D0 - Ds) * 0.45, 0, 0.5) });
    },
    /* 5. rowing machine: drive = legs, body, arms; recovery = arms, body, legs */
    rower(X) {
      const { j, st } = X, rig = X.m.obj.userData.rig;
      const u = (((X.ph / (Math.PI * 2)) % 1) + 1) % 1;
      let Lg, Bd, Ar;
      if (X.kind === "idle") { Lg = 0.15; Bd = 0.3; Ar = 0; }
      else if (u < 0.4) { const d = u / 0.4; Lg = sstep(0, 0.6, d); Bd = sstep(0.3, 0.8, d); Ar = sstep(0.55, 1, d); }
      else { const r = (u - 0.4) / 0.6; Ar = 1 - sstep(0, 0.35, r); Bd = 1 - sstep(0.2, 0.6, r); Lg = 1 - sstep(0.45, 1, r); }
      const lean = lerp(0.42, -0.3, Bd);
      j.pelvis.rotation.x = lean * 0.6; j.spine.rotation.x = lean * 0.4; j.neck.rotation.x = -lean * 0.5;
      const SEAT = 0.405;
      // foot contact on the plates (world)
      const FP = X.m.obj.userData.footplates;
      const plate = (f) => { f.updateMatrixWorld(true); return { P: X.Lc(f.localToWorld(V(0, 0.016, -0.02))), n: [0, Math.cos(0.75), Math.sin(0.75)], fwd: [0, Math.sin(0.75), -Math.cos(0.75)] }; };
      const pl = pickPlates(X, FP, plate);
      X.place(0, SEAT + X.seatDrop(), 0.5);
      const pel0 = X.Lc(wp(j.pelvis)), HL = X.bl("hipL");
      const A = pl.L.P.clone().add(V(0, st.F.foot.L.h * 0.9, 0.04));
      const legLen = X.lenLeg("L"), d = lerp(0.5, 0.95, Lg) * legLen;
      const dy = HL.y - A.y, dxx = HL.x - A.x;
      const hz = A.z + Math.sqrt(Math.max(0.01, d * d - dy * dy - dxx * dxx));
      const pz = pel0.z + (hz - HL.z);
      X.sit(0, SEAT, pz);
      const feet = () => { for (const s of ["L", "R"]) X.footOn(s, arr(pl[s].P), pl[s].n, pl[s].fwd, [Math.sign(X.bl("hip" + s).x) * 0.25, 0.5, -1]); };
      feet(); X.resit(SEAT); feet();
      // handle
      const SL = X.bl("shL"), SR = X.bl("shR"), Sm = SL.clone().add(SR).multiplyScalar(0.5), R = X.lenArm("L");
      const hw = 0.155, dx = Math.abs(SL.x - Sm.x) - hw, al = 0.22;
      const reach = Math.sqrt(Math.max(0.01, (0.93 * R) ** 2 - dx * dx));
      const Hext = V(0, Sm.y - Math.sin(al) * reach, Sm.z - Math.cos(al) * reach);
      const pelY = X.Lc(wp(j.pelvis)).y, rib = X.torso(Sm.y - pelY - 0.24, "front", 0.07);
      const Hfin = V(0, rib.y, rib.z);
      const Hc = Hext.clone().lerp(Hfin, ease(Ar));
      // over the knees, never through them
      const kn = X.Lc(carried(X.c, X.F, "knL", V(X.F.bp.knL.x, X.F.bp.knL.y, X.F.bp.knL.z + st.kneeFront)));
      if (Hc.z < kn.z + 0.12) Hc.y = Math.max(Hc.y, kn.y + 0.09);
      for (const [s, sx] of X.sides()) {
        X.gripG(s, [sx * hw, Hc.y, Hc.z], [1, 0, 0], [0, -1, 0.15], [sx * 1.0, -0.35, 0.6],
          { axis: [sx, 0, 0], min: (st.half[clamp(Math.floor((SL.y - pelY - 0.22 - B0) / BS), 0, NB - 1)] || 0.18) + (st.armR || 0.05) + 0.015, org: [0, 0, 0] });
      }
      X.grip(1, 1);
      X._spin = (X.sc._rowSpin = (X.sc._rowSpin || 0) + (X.kind === "idle" ? 0 : 0.25 + 0.6 * (u < 0.4 ? 1 : 0.3)));
      rig.set({ seatZ: X.Lc(wp(j.pelvis)).z + 0.03, h: [0, Hc.y, Hc.z], spin: X._spin });
    },
    /* 7. seated cable row: hips fixed, torso tall and still, only the arms row */
    cablerow(X) {
      const { j, st } = X, p = ease(X.v), rig = X.m.obj.userData.rig;
      j.pelvis.rotation.x = 0; j.spine.rotation.x = 0.02; j.neck.rotation.x = 0;
      for (const [s] of X.sides()) { j["hip" + s].rotation.set(-1.4, 0, 0); }
      const SEAT = 0.45, FP = X.m.obj.userData.footplates;
      const plate = f => { f.updateMatrixWorld(true); return { P: X.Lc(f.localToWorld(V(0, 0.016, 0.0))), n: [0, Math.cos(1.22), Math.sin(1.22)], fwd: [0, Math.sin(1.22), -Math.cos(1.22)] }; };
      const pl = pickPlates(X, FP, plate);
      X.place(0, SEAT + X.seatDrop(), 0.6);
      const pel0 = X.Lc(wp(j.pelvis)), HL = X.bl("hipL");
      const A = pl.L.P.clone().add(V(0, 0.02, 0.06));
      const d = 0.9 * X.lenLeg("L"), dy = HL.y - A.y, dxx = HL.x - A.x;
      const hz = A.z + Math.sqrt(Math.max(0.01, d * d - dy * dy - dxx * dxx));
      const pz = pel0.z + (hz - HL.z);                       // fixed for this body: no slide, whatever p is
      X.sit(0, SEAT, pz);
      const feet = () => { for (const s of ["L", "R"]) X.footOn(s, arr(pl[s].P), pl[s].n, pl[s].fwd, [Math.sign(X.bl("hip" + s).x) * 0.2, 0.6, -1]); };
      feet(); X.resit(SEAT); feet();
      const SL = X.bl("shL"), SR = X.bl("shR"), Sm = SL.clone().add(SR).multiplyScalar(0.5), R = X.lenArm("L");
      const pelY = X.Lc(wp(j.pelvis)).y, tor = Sm.y - pelY;
      const hw = 0.065, dx = Math.abs(SL.x - Sm.x) - hw, drop = 0.17;
      const Hext = V(0, Sm.y - drop, Sm.z - Math.sqrt(Math.max(0.01, (0.92 * R) ** 2 - dx * dx - drop * drop)));
      const belly = X.torso(tor * 0.42, "front", 0.075);
      const Hfin = V(0, belly.y + 0.02, belly.z);
      const Hc = Hext.clone().lerp(Hfin, p);
      const g = [], ax = [];
      for (const [s, sx] of X.sides()) {
        const gax = V(-sx * 0.12, 1, -0.5).normalize(), G = [sx * hw, Hc.y, Hc.z];
        X.gripG(s, G, arr(gax), [-sx, 0, 0], [sx * 0.35, -1, 0.9], { axis: [sx, 0, 0], min: (st.half[clamp(Math.floor((tor - 0.25 - B0) / BS), 0, NB - 1)] || 0.18) + (st.armR || 0.05) + 0.012, org: [0, 0, 0] });
        g[sx < 0 ? 0 : 1] = G; ax[sx < 0 ? 0 : 1] = arr(gax);
      }
      X.grip(1, 1);
      rig.set({ h: arr(Hc), g, ax, rise: clamp(Hc.distanceTo(Hext) * 0.45, 0, 0.5) });
    },
  };

  /* hands-only fixes run after the scene's own grounding (the FK pose and placement are kept) */
  const AFTER = {
    /* spin bike: seat contact, hands closed on the handlebar tops */
    spinbike(X) {
      // GLB frame scaled by k: seat top 0.95k, handlebar top 1.07k + raise at z -0.215k, crank hub (0, 0.35k, -0.041k); the rider faces -z
      const m = X.m, k = m.L.scale || 1, raise = m.L.barRaise || 0, HZ = -0.041 * k, HY = 0.35 * k, CR = 0.09, a = X.ph || 0;
      X.resit(0.95 * k);
      if (!m._crank) {
        const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.5, roughness: 0.45 }), pm = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
        g.position.set(0, HY / k, HZ / k); m.obj.add(g);
        const arms = [-1, 1].map(sx => { const o = new THREE.Group(); o.position.x = sx * 0.06 / k; g.add(o);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02 / k, CR / k, 0.025 / k), mat); arm.position.y = -CR / 2 / k; o.add(arm);
          const ped = new THREE.Mesh(new THREE.BoxGeometry(0.09 / k, 0.02 / k, 0.07 / k), pm); ped.position.set(sx * 0.055 / k, -CR / k, 0); o.add(ped); return o; });
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02 / k, 0.02 / k, 0.09, 10), mat); post.position.set(0, 0.855, 0.245); m.obj.add(post);
        m._crank = arms;
      }
      for (const [s, sx] of X.sides()) {
        const th = a + (sx < 0 ? 0 : Math.PI), arm = m._crank[sx < 0 ? 0 : 1];
        arm.rotation.x = th;
        const y = HY - CR * Math.cos(th), z = HZ - CR * Math.sin(th);
        X.footOn(s, [sx * 0.115, y + 0.011, z], [0, 1, 0], [0, 0, -1], [sx * 0.15, 0.25, -1]);
      }
      const top = 1.0696 * k + raise, bz = -0.215 * k;
      for (const [s, sx] of X.sides()) X.gripG(s, [sx * 0.19 * k, top + 0.014, bz], [1, 0, 0], [0, -1, -0.1], [sx * 0.7, -1, 0.5]);
      X.grip(0.55, 0.55);
    },
    /* back squat: the bar sits on the upper back (below the neck), hands wide and closed on it, elbows down */
    squatrack(X) {
      const { j, c, sc } = X, bar = sc.props && sc.props.bar; if (!bar) return;
      X.upd();
      const SL = X.bl("shL"), SR = X.bl("shR"), pel = X.Lc(wp(j.pelvis));
      const B = X.torso((SL.y + SR.y) / 2 - pel.y + 0.02, "back", 0.035);
      B.x = (SL.x + SR.x) / 2;
      const Bw = X.W(B.x, B.y, B.z);
      if (bar.parent) { bar.parent.updateMatrixWorld(true);
        const pq = bar.parent.getWorldQuaternion(new THREE.Quaternion()), oq = X.obj.getWorldQuaternion(new THREE.Quaternion());
        bar.position.copy(bar.parent.worldToLocal(Bw.clone())); bar.quaternion.copy(pq.invert().multiply(oq));
        bar.scale.setScalar(X.obj.getWorldScale(V()).x / bar.parent.getWorldScale(V()).x);
        bar.updateMatrixWorld(true); }
      const half = Math.abs(SL.x - SR.x) / 2 + 0.2;
      for (const [s, sx] of X.sides()) X.gripG(s, [B.x + sx * half, B.y, B.z], [1, 0, 0], [0, 0.55, -1], [sx * 0.25, -1, 0.15]);
      X.grip(1, 1);
    },
    /* kettlebell swing: ONE bell, both hands closed on its handle, arms long. The bell swings on an arc about the shoulders from
       between the legs (hike) up to chest height (float), driven by the same 0..1 value as the body (hinge -> hip snap). */
    kettlebell(X) {
      const SL = X.bl("shL"), SR = X.bl("shR"), Sm = SL.clone().add(SR).multiplyScalar(0.5), R = X.lenArm("L");
      const p = clamp(X.v, 0, 1), phi = lerp(-0.45, 1.3, p);                // arm angle from straight down: behind the knees -> a bit below horizontal
      const rad = 0.9 * R, G = V(0, Sm.y - Math.cos(phi) * rad, Sm.z + Math.sin(phi) * rad);
      for (const [s, sx] of X.sides()) X.gripG(s, [sx * 0.05, G.y, G.z], [1, 0, 0], [0, -1, 0.15], [sx * 0.3, -1, 0.2]);
      X.grip(1, 1);
    },
    /* leg extension: hands closed on the side handles; the shin pad is aimed every frame at the front of the user's own shins
       (just above the ankles) and the lever pivots about the user's knee, so pad and lower legs share one arc through every step */
    legext(X) {
      for (const [s, sx] of X.sides()) X.gripG(s, [sx * 0.32, 0.79, -0.02], [0, 0, 1], [-sx * 0.35, -1, 0], [sx, 0.2, -0.6]);
      X.grip(1, 1);
      const lev = X.m.obj.userData.shin; if (!lev) return;
      const KL = X.bl("knL"), KR = X.bl("knR"), AL = X.bl("anL"), AR = X.bl("anR");
      const ky = (KL.y + KR.y) / 2, kz = (KL.z + KR.z) / 2, dy = (AL.y + AR.y) / 2 - ky, dz = (AL.z + AR.z) / 2 - kz, L = Math.hypot(dy, dz) || 1;
      const uy = dy / L, uz = dz / L, ny = uz, nz = -uy;                    // shin direction (knee -> ankle) and its front normal
      const off = (X.st.shinFront > 0.02 ? X.st.shinFront * 0.9 : 0.045) + 0.065;
      lev.aim(ky, kz, ky + uy * L * 0.8 + ny * off, kz + uz * L * 0.8 + nz * off);
    },
    /* leg curl: lying face down, hands closed on the front handles. The knees sit just off the end of the bench pad, the lever
       pivots about the knees and its ankle pad is aimed every frame at the back of the lower legs, just above the heels */
    legcurl(X) {
      const KL0 = X.bl("knL"), KR0 = X.bl("knR"), zk = (KL0.z + KR0.z) / 2;
      const dz = -0.62 - zk;
      if (Math.abs(dz) > 1e-4) { const a = X.W(0, 0, 0), b = X.W(0, 0, dz), P = X.sc.player.position; P.x += b.x - a.x; P.z += b.z - a.z; X.upd(); }
      for (const [s, sx] of X.sides()) X.gripG(s, [sx * 0.37, 0.6, 0.66], [1, 0, 0], [0, -1, 0.3], [sx, 0.7, -0.2]);
      X.grip(1, 1);
      const lev = X.m.obj.userData.curl; if (!lev) return;
      const KL = X.bl("knL"), KR = X.bl("knR"), AL = X.bl("anL"), AR = X.bl("anR");
      const ky = (KL.y + KR.y) / 2, kz = (KL.z + KR.z) / 2, dy = (AL.y + AR.y) / 2 - ky, dzz = (AL.z + AR.z) / 2 - kz, L = Math.hypot(dy, dzz) || 1;
      const uy = dy / L, uz = dzz / L, ny = -uz, nz = uy;                   // shin direction and the normal on the back of the calf
      const off = (X.st.calfBack > 0.02 ? X.st.calfBack * 0.9 : 0.05) + 0.055;
      lev.aim(ky, kz, ky + uy * L * 0.85 + ny * off, kz + uz * L * 0.85 + nz * off);
    },
  };

  const Form = {
    analyze, RIGS, AFTER, err: {}, lastGrip: {},
    after(sc) {
      THREE = window.THREE;
      const u = sc.using; if (!u || u.kind === "stand" || !AFTER[u.id]) return false;
      const c = sc.char; if (!c.model || !analyze(c.model)) return false;
      const X = ctx(sc); if (!X.st) return false;
      AFTER[u.id](X); sc.player.updateMatrixWorld(true); return true;
    },
    /* called by GymScene after the FK pose; returns true when this machine is handled here */
    ground(sc) {
      THREE = window.THREE;
      const u = sc.using; if (!u || u.kind === "stand" || !RIGS[u.id]) return false;
      const c = sc.char; if (!c.model || !analyze(c.model)) return false;
      const X = ctx(sc); if (!X.st) return false;
      c.root.rotation.set(0, 0, 0);
      RIGS[u.id](X);
      sc.player.updateMatrixWorld(true);
      return true;
    },
    /* every frame before posing: open hands unless a rig closes them */
    release(c) {
      const F = c.model && c.model.userData.form, mesh = F && F.gripMesh; if (!mesh) return;
      const d = mesh.morphTargetDictionary; mesh.morphTargetInfluences[d.GripL] = 0; mesh.morphTargetInfluences[d.GripR] = 0;
    },
    /* distance of the closed fingers from the grip axis (CPU skinning of the hand vertices), in model metres */
    _wrap(sc, s) {
      const c = sc.char, F = c.model.userData.form, body = F && F.gripMesh, lg = Form.lastGrip[s]; if (!body || !lg) return null;
      const geo = body.geometry, pa = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, names = body.skeleton.bones.map(b => b.name);
      const ma = geo.morphAttributes.position, inf = body.morphTargetInfluences, v = V(), t = V(), ds = [];
      c.root.updateMatrixWorld(true); body.skeleton.update();
      for (let i = 0; i < pa.count; i++) {
        let w = 0; const gi = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)], gw = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)];
        for (let k = 0; k < 4; k++) if (names[gi[k]] === "hand" + s) w += gw[k];
        if (w < 0.9) continue;
        v.fromBufferAttribute(pa, i);
        for (let k = 0; k < ma.length; k++) if (inf[k]) v.addScaledVector(t.fromBufferAttribute(ma[k], i), inf[k]);
        body.applyBoneTransform(i, v); v.applyMatrix4(body.matrixWorld);
        const r = v.clone().sub(lg.G), along = r.dot(lg.g); const d = r.addScaledVector(lg.g, -along).length() / lg.sc;
        if (Math.abs(along / lg.sc) < 0.06) ds.push(d);
      }
      ds.sort((a, b) => a - b); const q = f => +(ds[Math.floor(f * (ds.length - 1))] || 0).toFixed(4);
      return { n: ds.length, p05: q(0.05), p25: q(0.25), p50: q(0.5), p75: q(0.75), p95: q(0.95) };
    },
    _probe(sc) {
      // hand-to-grip error and a few body checks for the screenshot tool
      const c = sc.char; if (!sc.using) return null; const X = ctx(sc);
      return { id: sc.using.id, seatDrop: X.seatDrop(), seat: X.seatFor(), thighBack: X.st.thighBack, thighFront: X.st.thighFront, faceFront: X.st.faceFront, chin: X.st.chin, kneeFront: X.st.kneeFront, shinFront: X.st.shinFront, maxBack: X.st.maxBack(-0.12, 0.6), foot: X.F.foot.L, hand: X.F.hand.L && { len: X.F.hand.L.len, c: X.F.hand.L.cL.length() } };
    },
  };
  window.Form = Form;
  window.__formProbe = () => { try { const r = Form._probe(window.GymScene); if (r) { r.err = { L: +(Form.err.L || 0).toFixed(4), R: +(Form.err.R || 0).toFixed(4) }; r.wrapL = Form._wrap(window.GymScene, "L"); r.wrapR = Form._wrap(window.GymScene, "R"); } return r; } catch (e) { return { e: String(e) }; } };
})();
