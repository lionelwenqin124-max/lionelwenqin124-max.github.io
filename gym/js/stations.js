/* 20 gym stations: layout, lightweight procedural models (meters, scaled by S like the GLBs), and how the
   character uses each one. Character faces +z at rotation 0 (toward the camera). */
(function () {
  const S = 1.45;
  // columns / rows (world units). Aisles >= 2.4 m between footprints; front strip z > 9 is the entrance.
  const CX = [-12.5, -6.25, 0, 6.25, 12.5], RZ = [-10.2, -4.4, 1.4, 7.2];
  /* face: player rotation.y while using. at: player offset from station centre (world). stand: where you stand at the intro.
     ground: "feet" (lowest ankle on floorY) | "seat" (pelvis at seatY, pelvis z at seatZ) | special. */
  const LAYOUT = {
    treadmill:   { c: 0, r: 0, model: "treadmill", ry: 0, face: Math.PI, ground: "special", stand: [1.7, 0.6] },
    elliptical:  { c: 1, r: 0, model: "k:elliptical", face: Math.PI, ground: "feet", floorY: 0.36, at: [0, 0.05], stand: [1.5, 0.8] },
    // spin bike sized to the game characters' leg length (their hip is ~0.5 m up): seat height = hip height,
    // so with the heel on the bottom pedal the leg is straight and pedalling on the ball of the foot keeps a ~30° knee bend
    spinbike:    { c: 2, r: 0, model: "spin_bike", ry: Math.PI, face: 0, ground: "seat", seatY: 0.53, seatZ: 0.15, scale: 0.56, barRaise: 0.15, stand: [1.4, 0.6] },
    rower:       { c: 3, r: 0, dz: -0.7, model: "k:rower", face: Math.PI, ground: "seat", seatY: 0.36, seatZ: 0.35, stand: [1.4, 0.8] },
    jumprope:    { c: 4, r: 0, model: "k:jumprope", walk: true, face: 0, ground: "feet", floorY: 0.02, stand: [1.4, 0.6] },
    bench:       { c: 0, r: 1, model: "bench_dumbbells", face: 0, ground: "special", stand: [1.45, 0.9] },
    chestpress:  { c: 1, r: 1, model: "k:chestpress", face: 0, ground: "seat", seatY: 0.52, seatZ: -0.05, stand: [1.45, 0.9] },
    shoulderpress:{ c: 2, r: 1, model: "k:shoulderpress", face: 0, ground: "seat", seatY: 0.52, seatZ: -0.05, stand: [1.45, 0.9] },
    latpulldown: { c: 3, r: 1, model: "k:latpulldown", face: 0, ground: "seat", seatY: 0.52, seatZ: 0.0, stand: [1.45, 0.9] },
    pullup:      { c: 4, r: 1, model: "k:pullup", face: 0, ground: "knee", padY: 1.0, stand: [-1.45, 0.9] },
    squatrack:   { c: 0, r: 2, model: "squat_rack", face: 0, ground: "feet", floorY: 0.06, at: [0, 0.1], stand: [1.9, 1.0] },
    legpress:    { c: 1, r: 2, model: "k:legpress", face: Math.PI, ground: "seat", seatY: 0.5, seatZ: 0.55, stand: [1.45, 0.9] },
    legext:      { c: 2, r: 2, model: "k:legext", face: 0, ground: "seat", seatY: 0.55, seatZ: -0.12, stand: [1.45, 0.9] },
    legcurl:     { c: 3, r: 2, model: "k:legcurl", face: 0, ground: "prone", padY: 0.72, stand: [1.45, 0.9] },
    cablerow:    { c: 4, r: 2, model: "k:cablerow", face: Math.PI, ground: "seat", seatY: 0.45, seatZ: 0.75, stand: [-1.5, 0.9] },
    plank:       { c: 0, r: 3, model: "plank_area", walk: true, face: 0, ground: "special", stand: [-1.45, 0.9] },
    kettlebell:  { c: 1, r: 3, model: "k:kettlebell", walk: true, face: 0, ground: "feet", floorY: 0.02, stand: [1.4, 0.7] },
    stretch:     { c: 2, r: 3, model: "k:stretch", walk: true, face: 0, ground: "stretch", stand: [1.5, 0.7] },
    ropes:       { c: 3, r: 3, model: "k:ropes", face: Math.PI / 2, ground: "feet", floorY: 0.02, at: [-1.4, 0], stand: [-1.4, 1.1] },
    wallball:    { c: 4, r: 3, model: "k:wallball", face: Math.PI / 2, ground: "feet", floorY: 0.02, at: [0.6, 0], stand: [-0.4, 1.2] },
  };
  for (const [id, L] of Object.entries(LAYOUT)) { L.id = id; L.x = CX[L.c]; L.z = RZ[L.r] + (L.dz || 0); }

  /* ---------- procedural kit ---------- */
  const T = () => window.THREE;
  let MAT = null;
  function mats() {
    if (MAT) return MAT;
    const THREE = T();
    MAT = {
      frame: new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.7, roughness: 0.35 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.95, roughness: 0.18 }),
      pad: new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.6 }),
      stack: new THREE.MeshStandardMaterial({ color: 0x3b3f47, metalness: 0.5, roughness: 0.4 }),
      rubber: new THREE.MeshStandardMaterial({ color: 0x24272c, roughness: 0.95 }),
      rope: new THREE.MeshStandardMaterial({ color: 0x2c3e66, roughness: 0.85 }),
      mat: new THREE.MeshStandardMaterial({ color: 0x3a4a5a, roughness: 0.95 }),
      screen: new THREE.MeshStandardMaterial({ color: 0x0c1a22, emissive: 0x3ee0c2, emissiveIntensity: 0.6, roughness: 0.3 }),
      white: new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.5 }),
      cable: new THREE.MeshStandardMaterial({ color: 0x15171b, metalness: 0.6, roughness: 0.45 }),
      grip: new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 }),
    };
    return MAT;
  }
  const accentCache = {};
  function accent(hex) {
    const THREE = T();
    return accentCache[hex] || (accentCache[hex] = new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.45, metalness: 0.2 }));
  }
  function box(g, w, h, d, x, y, z, m, rx = 0, ry = 0, rz = 0) {
    const THREE = T();
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o;
  }
  function cyl(g, r, h, x, y, z, m, axis = "y", seg = 14) {
    const THREE = T();
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
    o.position.set(x, y, z);
    if (axis === "x") o.rotation.z = Math.PI / 2; if (axis === "z") o.rotation.x = Math.PI / 2;
    o.castShadow = o.receiveShadow = true; g.add(o); return o;
  }
  /* lever arm that swings about a pivot and is re-aimed every frame from the user's real shin (js/form.js AFTER.legext / legcurl):
     two side beams + a cross pad of length r (pivot -> pad centre) hanging along local -y; posts carry the pivot from the floor */
  function lever(g, o) {
    const THREE = T(), M = mats();
    const arm = new THREE.Group(); g.add(arm);
    const beams = [-1, 1].map(s => box(arm, 0.045, 1, 0.045, s * o.bx, -0.5, 0, M.frame));
    const pad = cyl(arm, o.padR, o.padLen, 0, -1, 0, M.pad, "x");
    const ties = [-1, 1].map(s => cyl(arm, 0.02, o.bx - o.padLen / 2 + 0.03, s * (o.padLen / 2 + o.bx) / 2, -1, 0, M.chrome, "x"));
    const axles = [-1, 1].map(s => cyl(arm, 0.035, 0.07, s * o.bx, 0, 0, M.chrome, "x"));
    const posts = [-1, 1].map(s => box(g, 0.05, 1, 0.05, s * o.bx, 0.5, 0, M.frame));
    const L = {
      arm, pad, r: 0.4,
      setLen(r) { L.r = r; beams.forEach(b => { b.scale.y = r; b.position.y = -r / 2; }); pad.position.y = -r; ties.forEach(t => { t.position.y = -r; }); },
      place(y, z) { arm.position.set(0, y, z); posts.forEach((q, i) => { q.scale.y = y; q.position.set((i ? 1 : -1) * o.bx, y / 2, z); }); },
      aim(py, pz, ty, tz) { const dy = ty - py, dz = tz - pz; L.place(py, pz); L.setLen(Math.hypot(dy, dz)); arm.rotation.x = Math.atan2(-dz, -dy); },
      dflt(py, pz, r, rot) { L.place(py, pz); L.setLen(r); arm.rotation.x = rot; },
    };
    return L;
  }
  function stackTower(g, x, z, h = 1.9, acc) {
    const M = mats();
    box(g, 0.08, h, 0.08, x - 0.2, h / 2, z, M.frame); box(g, 0.08, h, 0.08, x + 0.2, h / 2, z, M.frame);
    box(g, 0.5, 0.08, 0.3, x, h, z, M.frame); box(g, 0.5, 0.06, 0.34, x, 0.03, z, M.frame);
    const st = new (T().Group)(); g.add(st);
    for (let i = 0; i < 10; i++) box(st, 0.32, 0.045, 0.2, x, 0.1 + i * 0.05, z, i === 9 ? acc : M.stack);
    const top = new (T().Group)(); g.add(top);
    for (let i = 0; i < 3; i++) box(top, 0.32, 0.045, 0.2, x, 0.6 + i * 0.05, z, M.stack);
    const rod = Math.min(0.55, h - 1.25);
    cyl(top, 0.012, rod, x, 0.72 + rod / 2, z, M.chrome);
    // top pulley of the tower (the cable runs over it and down to the selector rod)
    cyl(g, 0.05, 0.03, x, h + 0.09, z, M.chrome, "x", 16); box(g, 0.05, 0.12, 0.05, x, h + 0.05, z, M.frame);
    g.userData.stackTop = top; g.userData.stack = { x, z, h, rodTop: 0.72 + rod };
    // side shroud in the accent colour
    box(g, 0.04, h * 0.7, 0.32, x - 0.26, h * 0.45, z, acc); box(g, 0.04, h * 0.7, 0.32, x + 0.26, h * 0.45, z, acc);
    return top;
  }
  /* steel cable drawn as a polyline of thin cylinders through local points [[x,y,z], ...] */
  function cableLine(g, n = 7) {
    const THREE = T(), M = mats();
    const geo = new THREE.CylinderGeometry(0.0065, 0.0065, 1, 6); geo.translate(0, 0.5, 0);
    const segs = [], up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), d = new THREE.Vector3();
    for (let i = 0; i < n; i++) { const o = new THREE.Mesh(geo, M.cable); o.visible = false; o.castShadow = true; g.add(o); segs.push(o); }
    return {
      set(pts) {
        for (let i = 0; i < n; i++) {
          const o = segs[i];
          if (i >= pts.length - 1) { o.visible = false; continue; }
          a.set(pts[i][0], pts[i][1], pts[i][2]); d.set(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]).sub(a);
          const L = d.length(); if (L < 1e-4) { o.visible = false; continue; }
          o.visible = true; o.position.copy(a); o.quaternion.setFromUnitVectors(up, d.multiplyScalar(1 / L)); o.scale.set(1, L, 1);
        }
      },
    };
  }
  function pulley(g, x, y, z, axis = "x", r = 0.05) {
    const M = mats(); const o = new (T().Group)(); o.position.set(x, y, z); g.add(o);
    cyl(o, r, 0.03, 0, 0, 0, M.chrome, axis, 18); cyl(o, r * 0.45, 0.045, 0, 0, 0, M.frame, axis, 10);
    return o;
  }
  const rodTop = (g, rise) => { const s = g.userData.stack; return [s.x, s.rodTop + rise, s.z]; };
  /* a straight bar / beam between two local points (unit box scaled), used for levers and cables that follow the user */
  function beam(g, m, t = 0.05) { const o = new (T().Mesh)(new (T().BoxGeometry)(1, 1, 1), m); o.castShadow = o.receiveShadow = true; g.add(o); o.userData.t = t; return o; }
  const _ua = () => new (T().Vector3)();
  function span(o, a, b, t = o.userData.t) {
    const A = _ua().set(a[0], a[1], a[2]), d = _ua().set(b[0], b[1], b[2]).sub(A), L = d.length();
    o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(_ua().set(0, 1, 0), d.multiplyScalar(1 / Math.max(L, 1e-5)));
    o.scale.set(t, Math.max(L, 1e-4), t);
  }
  function tube(g, m, r = 0.017) { const o = new (T().Mesh)(new (T().CylinderGeometry)(1, 1, 1, 14), m); o.castShadow = true; g.add(o); o.userData.t = r * 2; return o; }
  function spanTube(o, a, b) { span(o, a, b, 1); const r = o.userData.t / 2; o.scale.x = o.scale.z = r; }
  function seatWithBack(g, y, z, acc, backTilt = 0.12) {
    const M = mats();
    box(g, 0.08, y - 0.05, 0.08, 0, (y - 0.05) / 2, z, M.frame);
    box(g, 0.5, 0.09, 0.42, 0, y, z, M.pad);
    box(g, 0.46, 0.72, 0.09, 0, y + 0.42, z - 0.26, M.pad, -backTilt);
    box(g, 0.6, 0.05, 0.7, 0, 0.025, z - 0.05, M.frame);
    box(g, 0.48, 0.02, 0.4, 0, y + 0.055, z, acc);
  }
  const BUILD = {
    elliptical(g, acc) {
      const M = mats();
      box(g, 0.7, 0.12, 1.8, 0, 0.06, 0, M.frame);
      box(g, 0.18, 0.06, 0.55, -0.2, 0.32, 0.1, acc); box(g, 0.18, 0.06, 0.55, 0.2, 0.32, -0.05, acc);
      box(g, 0.1, 0.5, 0.1, 0, 0.3, -0.75, M.frame);
      cyl(g, 0.24, 0.2, 0, 0.42, -0.72, M.rubber, "x", 20);
      for (const s of [-1, 1]) { const a = box(g, 0.05, 1.5, 0.05, s * 0.28, 0.95, -0.45, M.chrome, 0.28); a.userData.arm = s; }
      box(g, 0.1, 1.3, 0.1, 0, 0.7, -0.78, M.frame, 0.12);
      box(g, 0.5, 0.3, 0.06, 0, 1.45, -0.86, M.screen, -0.4);
    },
    /* rowing machine (form fix): seat rolls on the rail, angled foot stretchers with heel cups and straps, handle on a chain
       that runs over the guide pulley into the flywheel housing (the resistance unit); the flywheel spins with the pull. */
    rower(g, acc) {
      const M = mats(), THREE = T();
      box(g, 0.16, 0.06, 2.3, 0, 0.30, 0.25, M.chrome);
      box(g, 0.5, 0.3, 0.12, 0, 0.15, 1.38, M.frame); box(g, 0.5, 0.25, 0.12, 0, 0.13, -0.95, M.frame);
      cyl(g, 0.36, 0.22, 0, 0.45, -1.22, acc, "x", 28);
      const fw = new THREE.Group(); fw.position.set(0, 0.45, -1.22); g.add(fw);
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const b = box(fw, 0.012, 0.6, 0.05, s * 0.115, 0, 0, M.frame); b.rotation.x = k * Math.PI / 3; }
      cyl(fw, 0.06, 0.25, 0, 0, 0, M.chrome, "x", 16);
      box(g, 0.08, 0.7, 0.06, 0, 0.78, -1.03, M.frame); box(g, 0.32, 0.2, 0.05, 0, 1.12, -1.0, M.screen, -0.3);
      box(g, 0.3, 0.32, 0.06, 0, 0.2, -0.66, M.frame);
      const FP = [];
      for (const s of [-1, 1]) {
        const f = new THREE.Group(); f.position.set(s * 0.11, 0.4, -0.55); f.rotation.x = 0.75; g.add(f);
        box(f, 0.14, 0.03, 0.32, 0, 0, 0, M.rubber); box(f, 0.14, 0.07, 0.03, 0, 0.035, 0.16, M.frame);
        box(f, 0.15, 0.02, 0.07, 0, 0.075, -0.03, acc);
        FP.push(f);
      }
      g.userData.footplates = FP;
      const seat = new THREE.Group(); g.add(seat);
      box(seat, 0.34, 0.07, 0.34, 0, 0.37, 0, M.pad); box(seat, 0.345, 0.025, 0.345, 0, 0.345, 0, acc);
      for (const z of [-0.1, 0.1]) cyl(seat, 0.025, 0.22, 0, 0.345, z, M.chrome, "x");
      pulley(g, 0, 0.52, -0.92, "x", 0.04);
      const h = new THREE.Group(); g.add(h);
      cyl(h, 0.014, 0.3, 0, 0, 0, M.chrome, "x");
      for (const s of [-1, 1]) cyl(h, 0.016, 0.13, s * 0.155, 0, 0, M.grip, "x");
      const ch = cableLine(g, 2);
      g.userData.handle = h; g.userData.seat = seat;
      const rig = {
        set(o) {
          seat.position.z = o.seatZ; h.position.set(o.h[0], o.h[1], o.h[2]);
          ch.set([[o.h[0], o.h[1], o.h[2] - 0.01], [0, 0.56, -0.92], [0, 0.45, -1.22]]);
          fw.rotation.x = o.spin || 0;
        },
        idle() { rig.set({ seatZ: 0.45, h: [0, 0.6, -0.86] }); },
      };
      g.userData.rig = rig; rig.idle();
    },
    jumprope(g, acc) {
      const M = mats();
      box(g, 1.7, 0.03, 1.7, 0, 0.015, 0, M.mat);
      box(g, 1.6, 0.032, 0.05, 0, 0.016, 0.5, acc); box(g, 1.6, 0.032, 0.05, 0, 0.016, -0.5, acc);
      const THREE = T();
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.012, 6, 40, Math.PI * 1.3), M.rope);
      ring.visible = false; g.add(ring); g.userData.rope = ring;
      // a hook with spare ropes
      box(g, 0.06, 1.3, 0.06, 0.78, 0.65, -0.78, M.frame);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 6, 20), M.rope); coil.position.set(0.78, 1.1, -0.72); g.add(coil);
    },
    /* seated chest press (form fix): adjustable seat, fixed back pad, two swing levers hanging from pivots on the frame with
       neutral handles at mid-chest height; a cam bar between the pivots is cabled over two pulleys to the stack. */
    chestpress(g, acc) {
      const M = mats(), THREE = T();
      box(g, 0.72, 0.05, 0.9, 0, 0.025, -0.4, M.frame);
      box(g, 0.14, 0.3, 0.14, 0, 0.2, -0.02, M.frame);
      const seat = new THREE.Group(); g.add(seat);
      box(seat, 0.08, 0.6, 0.08, 0, -0.35, -0.02, M.chrome);
      box(seat, 0.5, 0.09, 0.42, 0, -0.045, -0.02, M.pad); box(seat, 0.505, 0.03, 0.425, 0, -0.075, -0.02, acc);
      box(g, 0.46, 0.8, 0.09, 0, 1.0, -0.31, M.pad); box(g, 0.465, 0.8, 0.025, 0, 1.0, -0.348, acc);
      box(g, 0.08, 1.2, 0.08, 0, 0.6, -0.395, M.frame);
      for (const s of [-1, 1]) box(g, 0.07, 2.0, 0.07, s * 0.6, 1.0, -0.5, M.frame);
      box(g, 1.27, 0.07, 0.07, 0, 2.0, -0.5, M.frame); box(g, 1.3, 0.05, 0.2, 0, 0.025, -0.5, M.frame);
      pulley(g, 0, 2.08, -0.5); pulley(g, 0, 2.08, -0.85);
      stackTower(g, 0, -0.85, 2.0, acc);
      const parts = [-1, 1].map(() => ({ h: tube(g, M.grip, 0.016), x: beam(g, M.frame, 0.04), l: beam(g, M.frame, 0.055), a: beam(g, M.frame, 0.06), p: tube(g, M.chrome, 0.03) }));
      const cam = beam(g, M.frame, 0.05), camArm = beam(g, M.frame, 0.04);
      const cab = cableLine(g, 5);
      const rig = {
        set(o) {
          seat.position.y = o.seat;
          let xm = 0.42; for (const q of o.g) xm = Math.max(xm, Math.abs(q[0]) + 0.085);
          const py = Math.max(o.g[0][1], o.g[1][1]) + 0.62, pz = o.pz;
          [-1, 1].forEach((s, i) => {
            const q = o.g[i], P = parts[i], xl = s * xm;
            spanTube(P.h, [q[0], q[1] - 0.075, q[2]], [q[0], q[1] + 0.075, q[2]]);
            span(P.x, [q[0], q[1] - 0.06, q[2]], [xl, q[1] - 0.06, q[2]]);
            span(P.l, [xl, q[1] - 0.06, q[2]], [xl, py, pz]);
            span(P.a, [xl, py, pz], [s * 0.6, py, -0.5]);
            spanTube(P.p, [s * (xm - 0.03), py, pz], [s * (xm + 0.03), py, pz]);
          });
          span(cam, [-xm, py, pz], [xm, py, pz]);
          const ang = Math.atan2(((o.g[0][2] + o.g[1][2]) / 2) - pz, py - (o.g[0][1] + o.g[1][1]) / 2), cy = py + 0.16 * Math.cos(ang), cz = pz - 0.16 * Math.sin(ang);
          span(camArm, [0, py, pz], [0, cy, cz]);
          cab.set([[0, cy, cz], [0, 2.03, -0.5], [0, 2.03, -0.85], rodTop(g, o.rise)]);
          g.userData.stackTop.position.y = o.rise;
        },
        idle() { rig.set({ seat: 0.55, g: [[-0.3, 1.05, 0.12], [0.3, 1.05, 0.12]], pz: -0.05, rise: 0 }); },
      };
      g.userData.rig = rig; rig.idle();
    },
    /* seated shoulder press (Dec 2026 form fix): seat height adjusts to the user so the thighs are level and the feet flat,
       back pad fixed, neutral-grip handles on levers that ride a carriage up two guide rods behind the pad; the carriage
       is cabled over two pulleys to the stack, so only the top plates rise as the handles are pressed. */
    shoulderpress(g, acc) {
      const M = mats(), THREE = T();
      box(g, 0.72, 0.05, 0.72, 0, 0.025, -0.34, M.frame);
      box(g, 0.14, 0.3, 0.14, 0, 0.2, -0.02, M.frame);
      const seat = new THREE.Group(); g.add(seat);
      box(seat, 0.08, 0.6, 0.08, 0, -0.35, -0.02, M.chrome);
      box(seat, 0.5, 0.09, 0.42, 0, -0.045, -0.02, M.pad); box(seat, 0.505, 0.03, 0.425, 0, -0.075, -0.02, acc);
      box(g, 0.46, 0.8, 0.09, 0, 1.0, -0.31, M.pad); box(g, 0.465, 0.8, 0.025, 0, 1.0, -0.348, acc);
      box(g, 0.08, 1.2, 0.08, 0, 0.6, -0.395, M.frame);
      for (const s of [-1, 1]) {
        cyl(g, 0.016, 1.62, s * 0.47, 1.33, -0.52, M.chrome);
        box(g, 0.07, 2.2, 0.07, s * 0.57, 1.1, -0.52, M.frame);
      }
      box(g, 1.21, 0.07, 0.07, 0, 2.17, -0.52, M.frame); box(g, 1.25, 0.05, 0.2, 0, 0.025, -0.52, M.frame);
      box(g, 0.07, 0.07, 0.3, 0, 2.17, -0.66, M.frame);
      pulley(g, 0, 2.25, -0.52); pulley(g, 0, 2.25, -0.8);
      stackTower(g, 0, -0.8, 2.0, acc);
      const car = new THREE.Group(); g.add(car);
      box(car, 0.94, 0.06, 0.06, 0, 0, -0.52, M.frame);
      for (const s of [-1, 1]) box(car, 0.07, 0.14, 0.08, s * 0.47, 0, -0.52, M.chrome);
      const parts = [-1, 1].map(() => ({ h: tube(g, M.grip, 0.016), x: beam(g, M.frame, 0.045), l: beam(g, M.frame, 0.055) }));
      const cab = cableLine(g, 4);
      const rig = {
        set(o) {
          seat.position.y = o.seat;
          const gy = (o.g[0][1] + o.g[1][1]) / 2; car.position.y = gy;
          let xm = 0.47; for (const q of o.g) xm = Math.max(xm, Math.abs(q[0]) + 0.085);
          car.scale.x = xm / 0.47;
          [-1, 1].forEach((s, i) => {
            const q = o.g[i], P = parts[i], zf = q[2] + 0.095, xl = s * xm;
            spanTube(P.h, [q[0], q[1], q[2] - 0.075], [q[0], q[1], zf]);
            span(P.x, [q[0], q[1], zf], [xl, q[1], zf]);
            span(P.l, [xl, gy, zf], [xl, gy, -0.52]);
          });
          cab.set([[0, gy + 0.03, -0.52], [0, 2.2, -0.52], [0, 2.2, -0.8], rodTop(g, o.rise)]);
          g.userData.stackTop.position.y = o.rise;
        },
        idle() { rig.set({ seat: 0.55, g: [[-0.36, 1.42, -0.02], [0.36, 1.42, -0.02]], rise: 0 }); },
      };
      g.userData.rig = rig; rig.idle();
    },
    /* lat pulldown (form fix): seat and thigh roller adjust to the user; long bar with angled ends hangs from a cable that
       runs over a front pulley, along the top beam and down to the selector rod, so only the top plates rise as the bar comes down */
    latpulldown(g, acc) {
      const M = mats(), THREE = T();
      box(g, 0.7, 0.05, 1.05, 0, 0.025, -0.225, M.frame);
      box(g, 0.14, 0.3, 0.14, 0, 0.2, 0.0, M.frame);
      const seat = new THREE.Group(); g.add(seat);
      box(seat, 0.08, 0.6, 0.08, 0, -0.35, 0, M.chrome);
      box(seat, 0.5, 0.09, 0.42, 0, -0.045, 0.0, M.pad); box(seat, 0.505, 0.03, 0.425, 0, -0.075, 0.0, acc);
      const tpb = new THREE.Group(); g.add(tpb);
      for (const s of [-1, 1]) box(tpb, 0.06, 0.55, 0.06, s * 0.33, 0.3, 0, M.frame);
      box(tpb, 0.72, 0.05, 0.08, 0, 0.05, 0, M.frame);
      const tp = new THREE.Group(); g.add(tp);
      cyl(tp, 0.065, 0.56, 0, 0, 0, M.pad, "x", 18); cyl(tp, 0.067, 0.04, 0, 0, 0, acc, "x", 18);
      for (const s of [-1, 1]) { box(tp, 0.05, 0.05, 0.05, s * 0.31, 0, 0, M.frame); box(tp, 0.04, 0.5, 0.04, s * 0.33, -0.25, 0, M.chrome); }
      stackTower(g, 0, -0.62, 2.3, acc);
      box(g, 0.08, 2.4, 0.08, 0, 1.2, -0.43, M.frame);
      box(g, 0.08, 0.08, 1.0, 0, 2.35, -0.17, M.frame);
      const fp = pulley(g, 0, 2.26, 0.12);
      const fpb = box(g, 0.03, 0.08, 0.03, 0, 2.3, 0.12, M.frame);
      const bar = new THREE.Group(); g.add(bar);
      cyl(bar, 0.014, 0.9, 0, 0, 0, M.chrome, "x");
      for (const s of [-1, 1]) {
        const e = beam(bar, M.chrome, 0.03); span(e, [s * 0.45, 0, 0], [s * 0.62, -0.07, 0]);
        cyl(bar, 0.016, 0.17, s * 0.36, 0, 0, M.grip, "x");
      }
      box(bar, 0.04, 0.07, 0.03, 0, 0.035, 0, M.frame);
      const cab = cableLine(g, 4);
      const rig = {
        set(o) {
          seat.position.y = o.seat;
          tp.position.set(0, o.tp[0], o.tp[1]); tpb.position.z = o.tp[1];
          bar.position.set(0, o.bar[0], o.bar[1]);
          fp.position.z = fpb.position.z = o.bar[1];
          cab.set([[0, o.bar[0] + 0.07, o.bar[1]], [0, 2.21, o.bar[1]], [0, 2.21, -0.62], rodTop(g, o.rise)]);
          g.userData.stackTop.position.y = o.rise;
        },
        idle() { rig.set({ seat: 0.55, tp: [0.78, 0.24], bar: [1.95, 0.12], rise: 0 }); },
      };
      g.userData.rig = rig; rig.idle();
    },
    /* assisted pull-up (form fix): high neutral grips a bit wider than the shoulders, knee pad on a telescoping carriage
       that rises with the user (the assist), cabled under the floor pulleys to the stack. */
    pullup(g, acc) {
      const M = mats(), THREE = T(), ZP = -0.27;
      for (const s of [-1, 1]) box(g, 0.1, 2.6, 0.1, s * 0.55, 1.3, -0.42, M.frame);
      box(g, 1.3, 0.1, 0.1, 0, 2.6, -0.42, M.frame);
      for (const s of [-1, 1]) {
        box(g, 0.05, 0.05, 0.62, s * 0.36, 2.555, -0.13, M.frame);
        box(g, 0.05, 0.16, 0.05, s * 0.36, 2.47, -0.4, M.frame); box(g, 0.05, 0.16, 0.05, s * 0.36, 2.47, 0.15, M.frame);
        cyl(g, 0.016, 0.6, s * 0.36, 2.38, -0.125, M.grip, "z");
        box(g, 0.3, 0.08, 0.3, s * 0.42, 0.35, 0.3, M.rubber); box(g, 0.05, 0.33, 0.05, s * 0.42, 0.16, 0.3, M.frame);
        box(g, 0.07, 0.75, 0.07, s * 0.17, 0.375, ZP, M.frame);
      }
      box(g, 1.4, 0.05, 1.55, 0, 0.025, -0.3, M.frame);
      const pad = new THREE.Group(); g.add(pad);
      box(pad, 0.46, 0.1, 0.46, 0, -0.05, ZP, M.pad); box(pad, 0.465, 0.03, 0.465, 0, -0.085, ZP, acc);
      box(pad, 0.42, 0.05, 0.08, 0, -0.12, ZP, M.frame);
      for (const s of [-1, 1]) box(pad, 0.045, 0.62, 0.045, s * 0.17, -0.41, ZP, M.chrome);
      pulley(g, 0, 0.1, ZP); pulley(g, 0, 0.1, -0.86);
      stackTower(g, 0, -1.0, 2.2, acc);
      pulley(g, 0, 2.34, -0.86);
      const cab = cableLine(g, 6);
      const rig = {
        ZP,
        set(o) {
          pad.position.y = o.pad;
          cab.set([[0, o.pad - 0.145, ZP], [0, 0.15, ZP], [0, 0.05, ZP - 0.05], [0, 0.05, -0.86], [0, 2.39, -0.86], [0, 2.39, -1.0], rodTop(g, o.rise)].filter((p, i) => i !== 2));
          g.userData.stackTop.position.y = o.rise;
        },
        idle() { rig.set({ pad: 0.78, rise: 0 }); },
      };
      g.userData.rig = rig; rig.idle();
    },
    legpress(g, acc) {
      const M = mats();
      box(g, 0.9, 0.14, 2.3, 0, 0.07, 0, M.frame);
      box(g, 0.08, 0.4, 0.08, 0, 0.3, 0.5, M.frame);
      box(g, 0.55, 0.09, 0.5, 0, 0.5, 0.55, M.pad);
      box(g, 0.52, 0.85, 0.09, 0, 0.88, 0.95, M.pad, -0.45);
      box(g, 0.5, 0.02, 0.46, 0, 0.555, 0.55, acc);
      const plate = new (T().Group)(); plate.position.set(0, 0.8, -0.55); g.add(plate);
      box(plate, 0.75, 0.6, 0.06, 0, 0, 0, M.chrome, 0.35); box(plate, 0.7, 0.5, 0.02, 0, 0, 0.035, acc, 0.35);
      for (const s of [-1, 1]) box(g, 0.07, 0.07, 1.2, s * 0.35, 0.55, -0.35, M.chrome, 0.2);
      g.userData.plate = plate;
      stackTower(g, 0.75, -0.6, 1.5, acc);
    },
    legext(g, acc) {
      const M = mats();
      seatWithBack(g, 0.55, -0.12, acc, 0.05);
      stackTower(g, 0, -0.85, 1.7, acc);
      for (const s of [-1, 1]) { cyl(g, 0.016, 0.26, s * 0.32, 0.79, -0.03, M.grip, "z"); box(g, 0.035, 0.3, 0.035, s * 0.32, 0.65, -0.15, M.frame); }
      g.userData.shin = lever(g, { bx: 0.38, padR: 0.065, padLen: 0.5 });
    },
    legcurl(g, acc) {
      const M = mats();
      box(g, 0.08, 0.62, 0.08, 0, 0.31, 0.5, M.frame); box(g, 0.08, 0.62, 0.08, 0, 0.31, -0.5, M.frame);
      box(g, 0.5, 0.1, 1.5, 0, 0.67, 0.1, M.pad, 0.05); box(g, 0.48, 0.02, 1.4, 0, 0.73, 0.1, acc, 0.05);
      box(g, 0.6, 0.05, 1.9, 0, 0.025, 0, M.frame);
      for (const s of [-1, 1]) { box(g, 0.04, 0.12, 0.04, s * 0.27, 0.6, 0.66, M.frame); cyl(g, 0.016, 0.16, s * 0.37, 0.6, 0.66, M.grip, "x"); }
      g.userData.curl = lever(g, { bx: 0.34, padR: 0.055, padLen: 0.46 });
      stackTower(g, 0.65, -0.6, 1.4, acc);
    },
    /* seated cable row (form fix): long seat on a rail, angled footplates, V-handle on a cable to the low pulley, under the
       floor pulleys and up the back of the tower to the selector rod; hips stay put, only the arms row. */
    cablerow(g, acc) {
      const M = mats(), THREE = T();
      box(g, 0.22, 0.31, 1.95, 0, 0.155, 0.25, M.frame);
      box(g, 0.4, 0.08, 0.8, 0, 0.41, 0.62, M.pad); box(g, 0.405, 0.03, 0.805, 0, 0.385, 0.62, acc);
      const FP = [];
      for (const s of [-1, 1]) {
        const f = new THREE.Group(); f.position.set(s * 0.12, 0.27, -0.3); f.rotation.x = 1.22; g.add(f);
        box(f, 0.15, 0.03, 0.3, 0, 0, 0, M.rubber); box(f, 0.15, 0.06, 0.03, 0, 0.03, 0.15, M.frame);
        FP.push(f);
        box(g, 0.05, 0.22, 0.05, s * 0.12, 0.11, -0.36, M.frame);
      }
      g.userData.footplates = FP;
      box(g, 0.06, 0.32, 0.06, 0, 0.16, -0.52, M.frame);
      pulley(g, 0, 0.34, -0.48); pulley(g, 0, 0.07, -0.56); pulley(g, 0, 0.07, -1.08); pulley(g, 0, 2.14, -1.08);
      box(g, 0.06, 2.1, 0.06, 0, 1.05, -1.12, M.frame); box(g, 0.06, 0.06, 0.3, 0, 2.2, -0.96, M.frame);
      stackTower(g, 0, -0.85, 2.0, acc);
      const P = { g: [-1, 1].map(() => tube(g, M.grip, 0.016)), r: [-1, 1].map(() => [beam(g, M.chrome, 0.022), beam(g, M.chrome, 0.022)]), apex: box(g, 0.04, 0.04, 0.04, 0, 0, 0, M.chrome) };
      const cab = cableLine(g, 7);
      const rig = {
        set(o) {
          const H = o.h, ap = [H[0], H[1] - 0.03, H[2] - 0.13];
          o.g.forEach((q, i) => {
            const a = o.ax[i], e = 0.065;
            const p0 = [q[0] - a[0] * e, q[1] - a[1] * e, q[2] - a[2] * e], p1 = [q[0] + a[0] * e, q[1] + a[1] * e, q[2] + a[2] * e];
            spanTube(P.g[i], p0, p1); span(P.r[i][0], p1, ap); span(P.r[i][1], p0, ap);
          });
          P.apex.position.set(ap[0], ap[1], ap[2]);
          cab.set([ap, [0, 0.38, -0.48], [0, 0.07, -0.51], [0, 0.02, -0.56], [0, 0.02, -1.08], [0, 2.19, -1.08], [0, 2.19, -0.85], rodTop(g, o.rise)].filter((p, i) => i !== 3));
          g.userData.stackTop.position.y = o.rise;
        },
        idle() { const H = [0, 0.4, -0.42]; rig.set({ h: H, g: [[-0.065, 0.42, -0.36], [0.065, 0.42, -0.36]], ax: [[0.25, 0.95, -0.2], [-0.25, 0.95, -0.2]], rise: 0 }); },
      };
      g.userData.rig = rig; rig.idle();
    },
    kettlebell(g, acc) {
      const M = mats();
      box(g, 1.6, 0.02, 1.4, 0, 0.01, 0, M.mat); box(g, 1.5, 0.022, 0.05, 0, 0.012, -0.55, acc);
      g.userData.bell = makeBell(acc);
    },
    stretch(g, acc) {
      const M = mats();
      box(g, 0.9, 0.03, 1.9, -0.55, 0.015, 0, M.mat); box(g, 0.9, 0.03, 1.9, 0.55, 0.015, 0, accent("#5f8f6a"));
      cyl(g, 0.08, 0.6, 1.25, 0.08, -0.6, accent("#f0a35e"), "x"); cyl(g, 0.08, 0.6, 1.25, 0.08, -0.35, accent("#7aa2ff"), "x");
    },
    ropes(g, acc) {
      const M = mats();
      box(g, 0.35, 0.5, 0.35, 1.9, 0.25, 0, M.frame); cyl(g, 0.06, 0.2, 1.9, 0.55, 0, M.chrome);
      box(g, 3.6, 0.02, 1.2, 0.1, 0.01, 0, M.mat);
      const segs = [];
      for (const s of [-1, 1]) for (let i = 0; i < 18; i++) {
        const o = box(g, 0.19, 0.07, 0.07, 1.8 - i * 0.18, 0.05, s * (0.08 + i * 0.012), M.rope); o.userData = { i, s }; segs.push(o);
      }
      g.userData.segs = segs;
    },
    wallball(g, acc) {
      const M = mats();
      box(g, 2.0, 0.02, 1.6, 1.4, 0.01, 0, M.mat);
      const THREE = T();
      const tgt = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.3, 28), accent("#ff4d4d")); tgt.position.set(2.39, 2.7, 0); tgt.rotation.y = -Math.PI / 2; g.add(tgt);
      const ctr = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), M.white); ctr.position.set(2.385, 2.7, 0); ctr.rotation.y = -Math.PI / 2; g.add(ctr);
      box(g, 0.02, 0.06, 1.2, 2.39, 2.7, 0, accent("#ffd23f"));
      g.userData.ball = makeBall(acc);
    },
  };
  function makeBell(acc) {
    const THREE = T(), M = mats(), g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), M.frame); b.position.y = -0.12; g.add(b);
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 16, Math.PI), M.frame); g.add(h);
    return g;
  }
  function makeBall(acc) {
    const THREE = T(), g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 14), new THREE.MeshStandardMaterial({ color: 0x2d2f35, roughness: 0.8 }));
    const s = new THREE.Mesh(new THREE.TorusGeometry(0.151, 0.012, 6, 30), accent("#8ac926"));
    g.add(b, s); return g;
  }
  function build(kind, color) {
    const THREE = T(); const g = new THREE.Group(); g.name = "St_" + kind;
    BUILD[kind](g, accent(color));
    return g;
  }

  /* per-frame station animation. kind: idle | demo | active; c = Character; v = 0..1 drive value */
  function animate(st, dt, kind, v, t) {
    const u = st.obj.userData;
    if (u.rig) { if (kind === "idle") u.rig.idle(); return; }   // posed by Form (js/form.js) from the user's hands while in use
    if (u.stackTop) u.stackTop.position.y = kind === "idle" ? 0 : v * 0.32;
    if (u.arms) for (const a of u.arms) { if (u.armsUp) a.position.y = 1.25 + v * 0.45; else a.position.z = -0.35 + v * 0.35; }
    if (u.bar) u.bar.position.y = 1.95 - v * 0.75;
    if (u.plate) u.plate.position.z = -0.55 - v * 0.25;
    if (u.shin) u.shin.dflt(0.62, 0.12, 0.42, -v * 1.2);      // resting pose when nobody is on it; in use, Form.after re-aims it at the shins
    if (u.curl) u.curl.dflt(0.76, -0.66, 0.42, Math.PI / 2 + v * 1.4);
    if (u.pad) u.pad.position.y = v * 0.35;
    if (u.seat) u.seat.position.z = 0.35 + v * 0.45;
    if (u.handle && st.id === "rower") { u.handle.position.z = -0.7 + v * 1.0; u.handle.position.y = 0.55 + v * 0.25; }
    if (u.handle && st.id === "cablerow") u.handle.position.z = -0.05 + v * 0.45;
    if (u.rope) { u.rope.visible = kind !== "idle"; }
    if (u.segs) for (const o of u.segs) {
      const { i, s } = o.userData;
      const amp = kind === "idle" ? 0 : (0.05 + 0.18 * v) * (i / 17);
      o.position.y = 0.05 + Math.max(0, amp * (1 + Math.sin(t * 10 - i * 0.7 + (s > 0 ? Math.PI : 0))));
    }
  }
  window.Stations = { S, LAYOUT, build, animate, makeBell, makeBall, CX, RZ, cableLine, pulley, span };
})();
