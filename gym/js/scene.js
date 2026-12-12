/* Top-down 3D gym. Blender GLB models, dressed room, live character. No brand names. */
const S = 1.45; // world scale applied to real-size (meter) models and the character

const GymScene = {
  renderer: null, scene: null, camera: null, clock: null,
  ready: false,
  player: null, char: null, machines: {}, colliders: [], envMeshes: [],
  keys: {}, joy: { x: 0, y: 0 }, nearby: null, footAcc: 0,
  mode: "title", focusId: null, panelSide: false,
  act: { p: 0, speed: 0, wobble: 0 },
  xray: null, labelsOn: false,
  models: {},

  async init(canvas) {
    const THREE = window.THREE;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    r.setClearColor(0x14161e, 1);
    // AgX keeps skin tones and dark hair from clipping/hue-shifting like ACES did; slightly brighter exposure to match
    r.toneMapping = THREE.AgXToneMapping !== undefined ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = THREE.AgXToneMapping !== undefined ? 1.25 : 1.05;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x14161e, 30, 55);
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new window.RoomEnvironment(r), 0.04).texture;
    this.camera = new THREE.PerspectiveCamera(46, 1, 0.1, 90);
    this.clock = new THREE.Clock();
    this._resize();
    window.addEventListener("resize", () => this._resize());

    this.env = new THREE.Group(); this.scene.add(this.env);
    this._lights();
    this._room();
    await Promise.all([this._loadModels(), window.Character.loadAll()]);
    this._placeAll();

    this.player = new THREE.Group();
    this.scene.add(this.player);
    this.char = new window.Character("weak", "male");
    this.char.root.scale.setScalar(S);
    this.player.add(this.char.root);
    this.player.position.set(0, 0, 11.6);
    this.player.rotation.y = Math.PI;

    this.camera.position.set(0, 14, 12);
    this.camera.lookAt(0, 0, 0);
    window.addEventListener("keydown", e => { this.keys[e.key.toLowerCase()] = true; if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(e.key.toLowerCase())) e.preventDefault(); });
    window.addEventListener("keyup", e => { this.keys[e.key.toLowerCase()] = false; });
    this.ready = true;
  },

  _lights() {
    const THREE = window.THREE, sc = this.scene;
    sc.add(new THREE.HemisphereLight(0xfff4e0, 0x3a3440, 0.7));
    const sun = new THREE.DirectionalLight(0xfff6ec, 1.6);   // warm key
    sun.position.set(5, 14, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 16, bottom: -16, near: 1, far: 50 });
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
    sc.add(sun);
    // cool fill from the opposite side and a soft rim from behind: gives faces/ears shape without a hard black side
    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.45); fill.position.set(-7, 6, 5); sc.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 0.55); rim.position.set(-2, 8, -9); sc.add(rim);
    for (const [x, z, c] of [[-8, -6, 0xffe2b8], [8, -6, 0xffe2b8], [-8, 5, 0xfff0d8], [8, 5, 0xfff0d8]]) {
      const p = new THREE.PointLight(c, 20, 17, 1.6); p.position.set(x, 3.6, z); sc.add(p);
    }
    const teal = new THREE.PointLight(0x3ee0c2, 10, 12, 1.8); teal.position.set(0, 2.6, -11.5); sc.add(teal);
  },

  _tex(url, rx, ry) {
    const THREE = window.THREE;
    const t = new THREE.TextureLoader().load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    return t;
  },

  _room() {
    const THREE = window.THREE, env = this.env;
    const W = 32, D = 28;
    this.bounds = { x: W / 2 - 0.5, z0: -D / 2 + 0.5, z1: D / 2 - 0.6 };
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D),
      new THREE.MeshStandardMaterial({ map: this._tex("textures/floor_rubber.png", W / 4, D / 4), roughness: 0.92 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.userData.isFloor = true; env.add(floor);
    // walkway stripe
    // walkway stripes along the aisles between the station rows, plus the entrance line
    const laneMat = new THREE.MeshStandardMaterial({ color: 0xf2c335, roughness: 0.6 });
    for (const z of [-7.3, -1.5, 4.3, 10.0]) {
      const lane = new THREE.Mesh(new THREE.PlaneGeometry(W - 2, 0.1), laneMat);
      lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.004, z); env.add(lane);
    }
    const wallMat = new THREE.MeshStandardMaterial({ map: this._tex("textures/wall_paint.png", 4, 1), roughness: 0.85 });
    const sideMat = new THREE.MeshStandardMaterial({ map: this._tex("textures/wall_paint.png", 3, 1), roughness: 0.85 });
    const wall = (w, h, x, z, ry, m) => {
      const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), m);
      g.position.set(x, h / 2, z); g.rotation.y = ry; g.receiveShadow = true; env.add(g); return g;
    };
    wall(W + 0.6, 3.4, 0, -D / 2 - 0.15, 0, wallMat);
    wall(D, 3.4, -W / 2 - 0.15, 0, Math.PI / 2, sideMat);
    wall(D, 3.4, W / 2 + 0.15, 0, Math.PI / 2, sideMat);
    const low = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.45, 0.25), new THREE.MeshStandardMaterial({ color: 0x343a48, roughness: 0.7 }));
    low.position.set(0, 0.225, D / 2 + 0.12); env.add(low);
    // light strips along the top of the back wall
    const strip = new THREE.Mesh(new THREE.BoxGeometry(W - 1, 0.08, 0.06), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3dc, emissiveIntensity: 2.2 }));
    strip.position.set(0, 3.15, -D / 2 + 0.05); env.add(strip);
    // mirror wall (real reflection) with frame
    const mw = 14, mh = 2.2;
    const mirror = new window.Reflector(new THREE.PlaneGeometry(mw, mh), {
      textureWidth: 768, textureHeight: 128, color: 0xb9c4c8, clipBias: 0.003
    });
    mirror.position.set(0, 0.45 + mh / 2, -D / 2 + 0.03);
    env.add(mirror); this.mirror = mirror;
    const fm = new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.8, roughness: 0.3 });
    for (const [w, h, x, y] of [[mw + 0.16, 0.08, 0, 0.45], [mw + 0.16, 0.08, 0, 0.45 + mh], [0.08, mh, -mw / 2, 0.45 + mh / 2], [0.08, mh, mw / 2, 0.45 + mh / 2]]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), fm); f.position.set(x, y, -D / 2 + 0.05); env.add(f);
    }
    // posters
    const poster = (file, x, y, z, ry) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.26),
        new THREE.MeshStandardMaterial({ map: this._tex("textures/" + file, 1, 1), roughness: 0.7 }));
      p.position.set(x, y, z); p.rotation.y = ry; env.add(p);
    };
    poster("poster_slow.png", -10.5, 2.05, -D / 2 + 0.02, 0);
    poster("poster_form.png", 10.5, 2.05, -D / 2 + 0.02, 0);
    poster("poster_water.png", -W / 2 + 0.02, 1.9, 4.3, Math.PI / 2);
    poster("poster_effort.png", W / 2 - 0.02, 1.9, -7.3, -Math.PI / 2);
  },

  async _loadModels() {
    const loader = new window.GLTFLoader();
    const names = ["bench_dumbbells", "dumbbell", "treadmill", "plank_area", "dumbbell_rack", "squat_rack",
      "spin_bike", "water_cooler", "plant", "lockers", "kettlebells", "medballs", "speaker"];
    await Promise.all(names.map(async n => {
      const g = await loader.loadAsync(`models/${n}.glb`);
      g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      this.models[n] = g.scene;
    }));
  },

  _put(name, x, z, ry = 0, collide = true, scale = S) {
    const THREE = window.THREE;
    const o = this.models[name].clone(true);
    o.scale.setScalar(scale); o.position.set(x, 0, z); o.rotation.y = ry;
    this.env.add(o);
    o.updateMatrixWorld(true);
    if (collide) {
      const b = new THREE.Box3().setFromObject(o);
      this.colliders.push(b);
    }
    return o;
  },

  /* spin bike: handlebars set "same height as the seat, or higher" (step sb3): lift the bar and fill the post gap */
  _raiseBars(o, L) {
    const THREE = window.THREE, bar = o.getObjectByName("Cube_4"); if (!bar) return;
    const k = L.scale || 1, dy = L.barRaise / k; // model units (the GLB is in metres, scaled by S*k)
    bar.position.y += dy;
    const box = new THREE.Box3(); bar.geometry.computeBoundingBox(); box.copy(bar.geometry.boundingBox);
    const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2, y0 = box.min.y + bar.position.y - dy;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, dy + 0.04, 10), new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.4, roughness: 0.5 }));
    post.position.set(cx + bar.position.x, y0 + (dy + 0.04) / 2 - 0.02, cz + bar.position.z);
    (bar.parent || o).add(post); o.updateMatrixWorld(true);
  },

  _placeAll() {
    const THREE = window.THREE, ST = window.Stations, W2 = 16;
    const data = (window.Game && window.Game.data) || {};
    for (const L of Object.values(ST.LAYOUT)) {
      const color = (data[L.id] && data[L.id].color) || "#888888";
      const n0 = this.colliders.length;
      let o;
      if (L.model.startsWith("k:")) {
        o = ST.build(L.model.slice(2), color); o.scale.setScalar(S); o.position.set(L.x, 0, L.z); o.rotation.y = L.ry || 0;
        this.env.add(o); o.updateMatrixWorld(true);
        this.colliders.push(new THREE.Box3().setFromObject(o));
      } else o = this._put(L.model, L.x, L.z, L.ry || 0, true, L.scale ? S * L.scale : S);
      if (L.barRaise) this._raiseBars(o, L);
      if (L.id === "kettlebell") this._put("kettlebells", L.x + 2.25, L.z - 0.2, Math.PI / 2, false);
      // one box per station for "near" checks (union of everything we just placed)
      const box = new THREE.Box3(); for (let i = n0; i < this.colliders.length; i++) box.union(this.colliders[i]);
      if (L.walk) this.colliders.length = n0;   // mats you can walk onto
      const size = new THREE.Vector3(); box.getSize(size);
      const ctr = new THREE.Vector3(); box.getCenter(ctr);
      const rw = size.x / 2 + 0.4, rd = size.z / 2 + 0.4;
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.0, 4, 1, Math.PI / 4),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.scale.set(rw * Math.SQRT2, rd * Math.SQRT2, 1); ring.userData.s0 = ring.scale.clone(); ring.position.set(ctr.x, 0.02, ctr.z); this.env.add(ring);
      this.machines[L.id] = { id: L.id, L, obj: o, box, ring, color, pos: new THREE.Vector3(L.x, 0, L.z), labelPos: new THREE.Vector3(ctr.x, 0, ctr.z) };
    }
    // treadmill belt (scrolling stripes)
    const c = document.createElement("canvas"); c.width = 64; c.height = 256;
    const g = c.getContext("2d"); g.fillStyle = "#24262b"; g.fillRect(0, 0, 64, 256);
    g.fillStyle = "#3a3d44"; for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 64, 6);
    const bt = new THREE.CanvasTexture(c); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(1, 4); bt.colorSpace = THREE.SRGBColorSpace;
    this.beltTex = bt;
    const tm = this.machines.treadmill;
    const oldBelt = tm.obj.getObjectByName("Belt"); if (oldBelt) oldBelt.visible = false;
    const belt = new THREE.Mesh(new THREE.PlaneGeometry(0.56 * S, 1.7 * S), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.95 }));
    belt.rotation.x = -Math.PI / 2; belt.position.set(tm.pos.x, 0.234 * S, tm.pos.z + 0.04 * S); belt.receiveShadow = true;
    this.env.add(belt);
    this.benchDBs = ["DB_L", "DB_R"].map(n => this.machines.bench.obj.getObjectByName(n)).filter(Boolean);
    this.props = { bell: ST.makeBell("#9b5de5"), ball: ST.makeBall("#8ac926"),
      bar: (() => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.5, 10), new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.95, roughness: 0.2 })); b.rotation.z = Math.PI / 2; const gg = new THREE.Group(); gg.add(b); return gg; })() };

    // dressing along the walls (kept out of the aisles)
    this._put("dumbbell_rack", -W2 + 0.55, -1.5, Math.PI / 2);
    this._put("lockers", 12.6, 13.0, Math.PI);
    this._put("water_cooler", -W2 + 0.35, 4.3, Math.PI / 2);
    this._put("medballs", W2 - 0.4, 4.3, -Math.PI / 2);
    for (const [x, z] of [[-W2 + 0.5, -13.2], [W2 - 0.5, -13.2], [-W2 + 0.5, 12.9], [W2 - 0.5, 10.6]]) this._put("plant", x, z, Math.random() * 3);
    for (const [x, z, ry] of [[-W2 + 0.4, -7.3, Math.PI / 2], [W2 - 0.4, -7.3, -Math.PI / 2]]) {
      const sp = this._put("speaker", x, z, ry, false); sp.position.y = 2.5;
    }
    this.ghosts = [];
    // collect env meshes for the x-ray reveal
    this.env.updateMatrixWorld(true);
    this.env.traverse(o => {
      if (o.isMesh && o !== this.mirror) {
        const b = new THREE.Box3().setFromObject(o); const cz = (b.min.z + b.max.z) / 2;
        o.userData.mat0 = o.material; o.userData.cz = isFinite(cz) ? cz : 0;
        this.envMeshes.push(o);
      }
    });
  },

  /* where you stand next to a station (intro, and when you come back to the gym) */
  standSpot(id) {
    const m = this.machines[id]; const st = m.L.stand || [1.5, 0.9];
    return new window.THREE.Vector3(m.pos.x + st[0], 0, m.pos.z + st[1]);
  },

  /* ---------------- avatar ---------------- */
  setAvatar(bodyType, gender) { this.char.setAvatar(bodyType, gender, true); },
  setMeters(muscle, fat) { this.char.setMeters(muscle, fat); },
  setJoy(x, y) { this.joy.x = x; this.joy.y = y; },

  /* mode: title | preview | xray | walk | focus */
  setMode(mode, opts = {}) {
    this.mode = mode;
    if (opts.focus !== undefined) this.focusId = opts.focus;
    this.panelSide = !!opts.panel;
    if (mode === "walk" || mode === "preview" || mode === "title" || mode === "xray") {
      this.useMachine(null);
    }
    if (mode === "preview") { this.player.position.set(0, 0, 11.6); this.player.rotation.set(0, 0, 0); this.char.setPose("wave"); }
    if (mode === "walk") this.char.setPose("idle");
    if (mode === "hero") {   // results hidden: camera on the character waving, from the open side of the room
      const a = this._heroAngle(); this.heroDir = [Math.sin(a), Math.cos(a)];
      this.player.rotation.set(0, a, 0); this.char.setPose("wave");
    }
  },

  /* pick a camera direction around the player with a clear view (no machine or wall between), preferring the room centre */
  _heroAngle() {
    const THREE = window.THREE, p = this.player.position, por = this._portrait(), h = this.char.dim.H * S, d = (por ? 5.6 : 4.4) * 1.03;
    const ray = new THREE.Raycaster(), objs = [];
    this.scene.traverse(o => { if (o.isMesh && o.visible && !o.userData.isFloor) { let q = o, mine = false; while (q) { if (q === this.player) { mine = true; break; } q = q.parent; } if (!mine) objs.push(o); } });
    const pref = Math.atan2(-p.x, -p.z * 0.6 + 4), best = { a: pref, score: -1e9 };
    for (let i = 0; i < 24; i++) {
      const a = pref + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 12;
      const ux = Math.sin(a), uz = Math.cos(a), cam = new THREE.Vector3(p.x + (ux + uz * 0.25) * d, h * 0.62, p.z + (uz - ux * 0.25) * d);
      let blocked = 0;
      for (const fy of [0.15, 0.5, 0.85]) {
        const from = new THREE.Vector3(p.x, h * fy, p.z), dir = cam.clone().sub(from), len = dir.length();
        ray.set(from, dir.normalize()); ray.far = len;
        if (ray.intersectObjects(objs, false).length) blocked++;
      }
      const score = -blocked * 10 - Math.ceil(i / 2) * 0.5;
      if (score > best.score) { best.a = a; best.score = score; }
      if (!blocked) break;
    }
    return best.a;
  },

  /* put the character on a machine (pose) or back on the floor. kind: stand | idle | demo | active */
  useMachine(id, kind = "idle", pb = null) {
    const THREE = window.THREE, p = this.player, c = this.char;
    this.using = id ? { id, kind, pb: pb || (this.using && this.using.id === id ? this.using.pb : null) } : null;
    c.root.rotation.set(0, 0, 0); c.root.position.set(0, 0, 0);
    this.benchDBs && this.benchDBs.forEach(d => d.visible = true);
    c.hold(null); c.detach();
    if (this._two) { this._two.obj.parent && this._two.obj.parent.remove(this._two.obj); this._two = null; }
    if (this._jrope) this._jrope.visible = false;
    if (this._brope) this._brope.forEach(t => t.visible = false);
    if (this.machines.ropes) (this.machines.ropes.obj.userData.segs || []).forEach(o => o.visible = true);
    for (const m of Object.values(this.machines)) window.Stations.animate(m, 0, "idle", 0, 0);
    if (!id) return;
    const m = this.machines[id], L = m.L;
    p.rotation.set(0, 0, 0);
    if (kind === "stand") {
      p.position.copy(this.standSpot(id));
      c.setPose("idle");
      return;
    }
    p.position.copy(m.pos);
    if (L.at) { p.position.x += L.at[0]; p.position.z += L.at[1]; }
    p.rotation.y = L.face || 0;
    if (id === "bench") {
      c.root.rotation.set(-Math.PI / 2, 0, 0);
      c.setPose("bench", 0);
      this.benchDBs.forEach(d => d.visible = false);
      c.hold(this.models.dumbbell);
    } else if (id === "treadmill") {
      p.rotation.y = Math.PI;
      c.setPose(kind === "active" || kind === "demo" ? "run" : "walk");
    } else if (id === "plank") {
      c.setPose("plank");
    } else {
      const pose = { spinbike: "cycle", rower: "row", jumprope: "jump", chestpress: "seatpress", shoulderpress: "overhead", latpulldown: "pulldown",
        pullup: "pullup", squatrack: "squat", legpress: "legpress", legext: "legext", legcurl: "legcurl", cablerow: "seatrow",
        kettlebell: "swing", stretch: "stretch", ropes: "ropes", wallball: "wallball", elliptical: "elliptical" }[id] || "idle";
      c.setPose(pose, 0);
      // kettlebell swing and wall ball are two-handed: the prop is placed between both hands every frame (_twoHandProp)
      if (id === "kettlebell") this._two = { obj: this.props.bell, kind: "bell" };
      if (id === "wallball") this._two = { obj: this.props.ball, kind: "ball" };
      if (id === "squatrack") c.attach(this.props.bar, "neck", [0, -0.02, -0.09]);
    }
  },

  _groundOnMachine() {
    if (!this.using || this.using.kind === "stand") return;
    if (window.Form && window.Form.ground(this)) return;   // machines with full hand/foot contact (js/form.js)
    const THREE = window.THREE, c = this.char, j = c.j, id = this.using.id, L = this.machines[id].L, P = this.player.position;
    const wp = b => { c.root.updateMatrixWorld(true); return b.getWorldPosition(new THREE.Vector3()); };
    const m = this.machines[id];
    // station-local (meters) -> world
    const local = (x, z) => { const ry = L.ry || 0, cs = Math.cos(ry), sn = Math.sin(ry); return new THREE.Vector3(m.pos.x + (x * cs + z * sn) * S, 0, m.pos.z + (-x * sn + z * cs) * S); };
    if (id === "bench") {
      c.root.position.set(0, 0, 0);
      const pp = wp(j.pelvis);
      // pelvis toward the foot end, back flat on the pad (pad top 0.475 m)
      c.root.position.z += 0.36 * S - (pp.z - this.player.position.z);
      c.root.position.y += (0.475 + c.dim.back) * S - pp.y;
    } else if (id === "treadmill") {
      c.root.position.set(0, 0.235 * S, 0);
      this.player.position.z = this.machines.treadmill.pos.z - 0.05 * S;
    } else if (id === "plank") {
      // forearms flat on the mat, toes on the mat: tilt until elbow and ankle heights match
      let tilt = 0.2;
      for (let i = 0; i < 5; i++) {
        c.root.rotation.set(Math.PI / 2 - tilt, Math.PI, 0, "YXZ"); c.root.position.set(0, 0, 0);
        const e = wp(j.elL).y - 0.05 * S, a = wp(j.anL).y - 0.08 * S;
        const len = c.dim.H * S * 0.72;
        tilt += Math.asin(Math.max(-0.4, Math.min(0.4, (a - e) / len)));
      }
      c.root.rotation.set(Math.PI / 2 - tilt, Math.PI, 0, "YXZ"); c.root.position.set(0, 0, 0);
      const pp = wp(j.pelvis);
      c.root.position.z += 0.25 * S - (pp.z - this.player.position.z);
      const e = wp(j.elL).y;
      c.root.position.y += (0.03 + 0.05) * S - e;
    } else if (L.ground === "seat") {
      c.root.position.set(0, 0, 0);
      const slide = id === "rower" ? (0.5 - 0.5 * Math.cos(c.phase || 0)) * 0.45 : 0;
      const tgt = local(0, (L.seatZ || 0) + slide);
      const pp = wp(j.pelvis);
      P.x += tgt.x - pp.x; P.z += tgt.z - pp.z;
      c.root.position.y += (L.seatY + 0.09) * S - pp.y;
    } else if (L.ground === "feet") {
      c.root.position.set(0, 0, 0);
      const a = Math.min(wp(j.anL).y, wp(j.anR).y);
      const hop = id === "jumprope" && this.using.kind !== "idle" ? Math.abs(Math.sin(c.phase || 0)) * 0.1 * S : 0;
      c.root.position.y += (L.floorY + 0.075) * S + hop - a;
    } else if (L.ground === "knee") {
      c.root.position.set(0, 0, 0);
      const k = Math.min(wp(j.knL).y, wp(j.knR).y), v = Math.max(0, Math.min(1, c.param));
      c.root.position.y += (L.padY + 0.1 + 0.35 * v) * S - k;
    } else if (L.ground === "prone") {
      c.root.rotation.set(Math.PI / 2, 0, 0, "YXZ"); c.root.position.set(0, 0, 0);
      const pp = wp(j.pelvis), tgt = local(0, -0.32);
      P.x += tgt.x - pp.x; P.z += tgt.z - pp.z;
      c.root.position.y += (L.padY + 0.13) * S - pp.y;
    } else if (L.ground === "stretch") {
      c.root.position.set(0, 0, 0);
      const k = Math.min(wp(j.knL).y, wp(j.knR).y, wp(j.anL).y);
      c.root.position.y += 0.07 * S - k;
    }
  },

  /* props that follow both hands (form audit, Dec 2026): two-handed kettlebell / wall ball, a jump rope that runs
     from hand to hand around the body, battle-rope ends held in the hands */
  _propsFollow() {
    const THREE = window.THREE, c = this.char, j = c.j, u = this.using; if (!u) return;
    c.root.updateMatrixWorld(true);
    const W = b => b.getWorldPosition(new THREE.Vector3());
    const hL = W(j.handL), hR = W(j.handR), mid = hL.clone().add(hR).multiplyScalar(0.5);
    const yaw = this.player.rotation.y, fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), up = new THREE.Vector3(0, 1, 0);
    if (this._two) {
      const o = this._two.obj; if (o.parent !== this.env) { this.env.add(o); o.scale.setScalar(S); }
      // palms on the sides of the ball / both hands on the bell handle; the bell hangs on from the straight arms
      const sh = W(j.shL).add(W(j.shR)).multiplyScalar(0.5), dir = mid.clone().sub(sh).normalize();
      o.position.copy(mid);
      if (this._two.kind === "bell") { o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); o.position.addScaledVector(dir, 0.075 * S); }
      else { o.quaternion.identity(); o.position.addScaledVector(fwd, 0.06 * S); }
    }
    if (u.id === "jumprope" && u.kind !== "idle") {
      const m = this.machines.jumprope; if (m.obj.userData.rope) m.obj.userData.rope.visible = false;
      const top = W(j.head).y + 0.2 * S, floor = 0.03 * S, psi = 2 * (c.phase || 0);   // one turn per jump; the rope is under the feet at the top of the hop
      const d = up.clone().multiplyScalar(Math.cos(psi)).addScaledVector(fwd, Math.sin(psi));
      const rUp = top - mid.y, rDn = mid.y - floor, rSide = 0.55 * S, cy = Math.cos(psi);
      const R = cy >= 0 ? rSide + (rUp - rSide) * cy : rSide + (rDn - rSide) * -cy;
      const lat = hR.clone().sub(hL), pts = [];
      for (let i = 0; i <= 16; i++) { const t = i / 16, b = Math.pow(Math.sin(Math.PI * t), 0.55);
        pts.push(hL.clone().addScaledVector(lat, t).addScaledVector(lat.clone().normalize(), (t - 0.5) * 0.12 * S * b).addScaledVector(d, R * b)); }
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.011 * S, 5, false);
      if (!this._jrope) { this._jrope = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x2c3e66, roughness: 0.85 })); this.env.add(this._jrope); }
      else { this._jrope.geometry.dispose(); this._jrope.geometry = g; }
      this._jrope.visible = true;
    }
    if (u.id === "ropes") {
      const m = this.machines.ropes, segs = m.obj.userData.segs || []; m.obj.updateMatrixWorld(true);
      if (!this._brope) this._brope = [0, 1].map(() => { const t = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0x2c3e66, roughness: 0.85 })); this.env.add(t); return t; });
      [-1, 1].forEach((sd, k) => {
        segs.forEach(o => { if (o.userData.s === sd) o.visible = o.userData.i <= 12; });
        const end = segs.find(o => o.userData.s === sd && o.userData.i === 12); if (!end) return;
        const e = W(end), h = e.distanceTo(hL) < e.distanceTo(hR) ? hL : hR, a = h.clone().addScaledVector(fwd, 0.05 * S);
        // rope end in the fist, then a smooth curve forward and down to where the rope meets the floor
        const c1 = a.clone().addScaledVector(fwd, 0.22 * S); c1.y = a.y - 0.08 * S;
        const c2 = e.clone().addScaledVector(fwd, -0.12 * S); c2.y = e.y + 0.12 * S;
        const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, c1, c2, e]), 16, 0.035 * S, 6, false);
        this._brope[k].geometry.dispose(); this._brope[k].geometry = g; this._brope[k].visible = true;
      });
    }
  },

  /* ---------------- x-ray reveal ---------------- */
  startXray(freezeAt = null) {
    const THREE = window.THREE;
    this.xray = { t: 0, dur: 2.8, freeze: freezeAt, popped: false };
    if (!this.xrayMat) {
      this.xrayMat = new THREE.MeshBasicMaterial({ color: 0x3ee0c2, wireframe: true, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
      this.xrayFloor = new THREE.MeshBasicMaterial({ color: 0x0b2a2a, transparent: true, opacity: 0.9 });
      const g = new THREE.Mesh(new THREE.BoxGeometry(33, 3.6, 0.08), new THREE.MeshBasicMaterial({ color: 0x7cffe6, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
      const edge = new THREE.Mesh(new THREE.BoxGeometry(33, 0.05, 0.2), new THREE.MeshBasicMaterial({ color: 0xd8fff7 }));
      edge.position.y = -1.78; g.add(edge);
      g.position.y = 1.8; this.scanBar = g;
    }
    this.scene.add(this.scanBar);
    this.envMeshes.forEach(o => { o.material = o.userData.isFloor ? this.xrayFloor : this.xrayMat; });
    this.mirror.visible = false;
    this.player.visible = false;
    this.mode = "xray";
    AudioBus.playSfx("xray_scan");
  },
  _xrayStep(dt) {
    const x = this.xray; if (!x) return;
    if (x.freeze === null) x.t += dt; else x.t = x.freeze * x.dur;
    const p = Math.min(1, x.t / x.dur);
    const scanP = Math.max(0, (p - 0.15) / 0.75);
    const scanZ = -14 + 28.5 * (1 - Math.pow(1 - Math.min(1, scanP), 2));
    this.scanBar.position.z = scanZ;
    this.envMeshes.forEach(o => { if (o.userData.cz < scanZ) o.material = o.userData.mat0; });
    this.mirror.visible = scanZ > -12.8;
    const e = 1 - Math.pow(1 - p, 3);
    const tgt = this._walkCam();
    this.camera.position.set(tgt.pos.x * e, 34 + (tgt.pos.y - 34) * e, 20 + (tgt.pos.z - 20) * e);
    this.camera.lookAt(tgt.look);
    if (p > 0.82 && !x.popped) { x.popped = true; this.player.visible = true; AudioBus.playSfx("body_bwoop"); AudioBus.playSfx("reveal_swoosh"); }
    if (p >= 1 && x.freeze === null) this.endXray();
  },
  endXray() {
    if (!this.xray) return;
    this.envMeshes.forEach(o => o.material = o.userData.mat0);
    this.scene.remove(this.scanBar);
    this.mirror.visible = true; this.player.visible = true;
    this.xray = null;
    this.mode = "walk";
    if (this.onXrayDone) { const f = this.onXrayDone; this.onXrayDone = null; f(); }
  },

  /* ---------------- camera ---------------- */
  _portrait() { const c = this.renderer.domElement; return c.clientHeight > c.clientWidth; },
  _walkCam() {
    const THREE = window.THREE, p = this.player.position, por = this._portrait();
    return { pos: new THREE.Vector3(p.x, por ? 15.0 : 12.5, p.z + (por ? 2.6 : 7.0)), look: new THREE.Vector3(p.x, 0.2, p.z - 1.1) };
  },
  _camTarget() {
    const THREE = window.THREE, por = this._portrait();
    if (this.mode === "walk" && this.mapView) {
      const por = this._portrait();
      const a = this.camera.aspect || 1, th = Math.tan(23 * Math.PI / 180);
      const d = Math.max(15.5 / th, 17.5 / (th * a)) * 1.02;
      return { pos: new THREE.Vector3(0, d, 0.9), look: new THREE.Vector3(0, 0, 0.6), snap: true };
    }
    if (this.mode === "walk") return this._walkCam();
    if (this.mode === "title") {
      const a = performance.now() / 9000;
      return { pos: new THREE.Vector3(Math.sin(a) * 12, 16, 14 + Math.cos(a) * 3), look: new THREE.Vector3(0, 0, -2), snap: true };
    }
    if (this.mode === "preview") {
      const p = this.player.position, h = this.char.dim.H * S;
      return por
        ? { pos: new THREE.Vector3(p.x + 1.8, h * 0.66, p.z + 6.6), look: new THREE.Vector3(p.x, h * 0.5, p.z) }
        : { pos: new THREE.Vector3(p.x + 1.5, h * 0.62, p.z + 5.4), look: new THREE.Vector3(p.x, h * 0.48, p.z) };
    }
    if (this.mode === "hero") {
      const p = this.player.position, h = this.char.dim.H * S, d = por ? 5.6 : 4.4, [ux, uz] = this.heroDir || [0, 1];
      const side = [uz * 0.25, -ux * 0.25];
      return { pos: new THREE.Vector3(p.x + (ux + side[0]) * d, h * (por ? 0.62 : 0.6), p.z + (uz + side[1]) * d), look: new THREE.Vector3(p.x, h * (por ? 0.5 : 0.48), p.z) };
    }
    if (this.mode === "focus" && this.focusId) {
      const mm = this.machines[this.focusId], free = mm.L.walk || mm.L.id === "ropes" || mm.L.id === "wallball";
      const m = free && this.using ? mm.labelPos.clone().lerp(this.player.position, 0.9) : mm.labelPos;
      let ly = free ? 1.15 : 0.7;
      if (this.using) { this.char.root.updateMatrixWorld(true); const py = this.char.j.pelvis.getWorldPosition(new THREE.Vector3()).y; ly = Math.max(ly, Math.min(2.3, py * 0.95)); }
      const look = new THREE.Vector3(m.x, ly, m.z + 0.3);
      return por
        ? { pos: new THREE.Vector3(look.x, 6.4, look.z + 4.6), look }
        : { pos: new THREE.Vector3(look.x, 4.6, look.z + 5.0), look };
    }
    return this._walkCam();
  },
  _applyViewOffset() {
    const c = this.renderer.domElement, w = c.clientWidth, h = c.clientHeight;
    if (this.panelSide && (this.mode === "focus" || this.mode === "preview")) {
      if (h > w) this.camera.setViewOffset(w, h, 0, h * 0.27, w, h);
      else this.camera.setViewOffset(w, h, w * 0.25, 0, w, h);
    } else this.camera.clearViewOffset();
  },

  _resize() {
    if (!this.renderer) return;
    const c = this.renderer.domElement;
    const w = c.clientWidth, h = c.clientHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
  },

  _labels() {
    const THREE = window.THREE;
    const root = document.getElementById("machine-labels");
    if (!root || !this.renderer) return;
    const show = this.labelsOn && this.mode === "walk";
    root.style.display = show ? "block" : "none";
    if (!show) return;
    const w = this.renderer.domElement.clientWidth, h = this.renderer.domElement.clientHeight;
    const G = window.Game, data = (G && G.data) || {};
    const map = !!this.mapView; root.classList.toggle("map", map);
    const items = Object.values(this.machines).map((m, i) => {
      const d = data[m.id] || {};
      const text = map ? `${i + 1}. ${d.nameEn || m.id}\n${d.nameZh || ""}` : (d.short || m.id);
      const pos = map ? new THREE.Vector3(m.labelPos.x, 0, (m.box ? m.box.max.z : m.labelPos.z) + 0.15) : m.labelPos;
      return { key: m.id, text, pos, near: this.nearby === m.id, done: G && G.done.includes(m.id), y: map ? 0 : 2.2 };
    });
    for (const it of items) {
      let node = root.querySelector(`[data-id="${it.key}"]`);
      if (!node) { node = document.createElement("div"); node.dataset.id = it.key; root.appendChild(node); }
      const txt = it.done ? "✓ " + it.text : it.text;
      if (node.textContent !== txt) node.textContent = txt;
      node.classList.toggle("done", !!it.done);
      const v = it.pos.clone(); v.y = it.y; v.project(this.camera);
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
      const on = v.z < 1 && (map ? (x > 0 && x < w && y > 0 && y < h) : (x > 30 && x < w - 30 && y > 70 && y < h - 10));
      node.style.display = on ? "block" : "none";
      node.style.left = x + "px"; node.style.top = y + "px";
      node.classList.toggle("near", !!it.near);
    }
  },

  _collide(pos) {
    const r = 0.32;
    for (const b of this.colliders) {
      const cx = Math.max(b.min.x, Math.min(pos.x, b.max.x));
      const cz = Math.max(b.min.z, Math.min(pos.z, b.max.z));
      const dx = pos.x - cx, dz = pos.z - cz, d = Math.hypot(dx, dz);
      if (d < r) {
        if (d > 1e-4) { pos.x = cx + dx / d * r; pos.z = cz + dz / d * r; }
        else { // inside: push out along the shortest axis
          const opts = [[b.min.x - r - pos.x, 0], [b.max.x + r - pos.x, 0], [0, b.min.z - r - pos.z], [0, b.max.z + r - pos.z]];
          opts.sort((a, c) => Math.hypot(...a) - Math.hypot(...c)); pos.x += opts[0][0]; pos.z += opts[0][1];
        }
      }
    }
  },

  update(locked) {
    if (!this.ready) return;
    const THREE = window.THREE;
    const dt = Math.min(0.05, this.clock.getDelta());
    const p = this.player.position;
    if (this.mode === "walk" && !this.using) {
      let ix = this.joy.x, iy = this.joy.y;
      if (this.keys["w"] || this.keys["arrowup"]) iy -= 1;
      if (this.keys["s"] || this.keys["arrowdown"]) iy += 1;
      if (this.keys["a"] || this.keys["arrowleft"]) ix -= 1;
      if (this.keys["d"] || this.keys["arrowright"]) ix += 1;
      if (locked) { ix = 0; iy = 0; }
      const mag = Math.min(1, Math.hypot(ix, iy));
      const len = Math.hypot(ix, iy) || 1;
      const sp = 4.6 * mag;
      const vx = (ix / len) * sp * dt, vz = (iy / len) * sp * dt;
      p.x = Math.max(-this.bounds.x, Math.min(this.bounds.x, p.x + vx));
      p.z = Math.max(this.bounds.z0, Math.min(this.bounds.z1, p.z + vz));
      this._collide(p);
      if (Math.hypot(vx, vz) > 0.0005) {
        const want = Math.atan2(vx, vz);
        let d = want - this.player.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
        this.player.rotation.y += d * Math.min(1, dt * 14);
        this.char.setPose("walk");
        this.footAcc += dt;
        if (this.footAcc > 0.3) { this.footAcc = 0; this._stepN = (this._stepN || 0) + 1; AudioBus.playSfx(this._stepN % 2 ? "footstep" : "shoe_squeak", 0.9 + Math.random() * 0.2); }
      } else this.char.setPose("idle");
    }
    if (this.mode === "preview") this.player.rotation.y = Math.sin(performance.now() / 1400) * 0.5;
    // activity params
    if (this.using && this.using.kind !== "stand") {
      const c = this.char, u = this.using, k = u.kind, now = performance.now() / 1000;
      const pb = u.pb || "R";
      if (k === "demo") { c.param = 0.5 - 0.5 * Math.cos(now * 2.0); c.speed = 0.55; c.wobble = 0; }
      else if (k === "active") { c.param = pb === "R" ? this.act.p : pb === "H" ? 0.6 : c.param; c.speed = pb === "C" ? this.act.speed : 0; c.wobble = this.act.wobble; }
      else { c.param = u.id === "kettlebell" ? 0.5 - 0.5 * Math.cos(now * 2.4) : 0.12 + 0.08 * Math.sin(now * 1.7); c.speed = 0; c.wobble = 0; }   // kettlebell: swing a gentle loop while the steps are read
      // cardio cadence: phase advances with speed; reps stations show the rep position
      this._cyc = (this._cyc || 0) + dt * (k === "idle" ? 0 : 3 + (c.speed || 0) * 9);
      c.phase = this._cyc;
      if (u.id === "treadmill") this.beltTex.offset.y += dt * (0.6 + (k === "idle" ? 0 : c.speed) * 2.2);
      const m = this.machines[u.id];
      const v = pb === "C" ? 0.5 - 0.5 * Math.cos(c.phase) : c.param;
      window.Stations.animate(m, dt, k, pb === "C" && u.id === "ropes" ? Math.max(0.2, c.speed) : v, now);
      if (u.id === "jumprope" && m.obj.userData.rope) { const r = m.obj.userData.rope; r.position.set(0, 0.95, 0); r.rotation.set(c.phase, Math.PI / 2, 0); }
    }
    this.char.update(dt);
    this._groundOnMachine();
    if (window.Form && window.Form.after) window.Form.after(this);
    if (this.using && this.using.kind !== "stand") this._propsFollow();

    // nearest machine
    this.nearby = null;
    if (this.mode === "walk") {
      let best = 1.15;
      for (const m of Object.values(this.machines)) {
        const b = m.box;
        const cx = Math.max(b.min.x, Math.min(p.x, b.max.x)), cz = Math.max(b.min.z, Math.min(p.z, b.max.z));
        const d = Math.hypot(p.x - cx, p.z - cz);
        const near = d < best;
        m.ring.material.opacity = d < 1.15 ? 0.95 : 0.45;
        m.ring.scale.copy(m.ring.userData.s0).multiplyScalar(d < 1.15 ? 1.04 + Math.sin(performance.now() / 200) * 0.02 : 1);
        if (near) { best = d; this.nearby = m.id; }
      }
    }

    if (this.mode === "xray") this._xrayStep(dt);
    else {
      const t = this._camTarget();
      const k = t.snap ? 1 : (this._camSnap ? 1 : 0.1);
      this._camSnap = false;
      this.camera.position.lerp(t.pos, k);
      if (!this._look) this._look = t.look.clone();
      this._look.lerp(t.look, k);
      this.camera.lookAt(this._look);
    }
    this._applyViewOffset();
    this._labels();
    if (window.TitleV2 && TitleV2.ready) return; // full-screen start menu covers the 3D view
    if (window.Mini2 && Mini2.root) return; // full-screen v2 mini-game covers the 3D view: skip the GPU work
    this.renderer.render(this.scene, this.camera);
  },
  snapCamera() { this._camSnap = true; },
  /* still of the character (end screen card): render now, crop around the avatar */
  snapshot() {
    const THREE = window.THREE, cv = this.renderer.domElement;
    this.renderer.render(this.scene, this.camera);
    const box = new THREE.Box3().setFromObject(this.char.root);
    const pts = [];
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) pts.push(new THREE.Vector3(x, y, z).project(this.camera));
    const W = cv.width, H = cv.height;
    let x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x)), y0 = Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y));
    let px0 = (x0 * 0.5 + 0.5) * W, px1 = (x1 * 0.5 + 0.5) * W, py0 = (0.5 - y1 * 0.5) * H, py1 = (0.5 - y0 * 0.5) * H;
    const h = (py1 - py0) * 1.12, w = Math.max(px1 - px0, h * 0.62), cx = (px0 + px1) / 2, cy = (py0 + py1) / 2;
    const out = document.createElement("canvas"); out.width = 360; out.height = Math.round(360 * h / w);
    try { out.getContext("2d").drawImage(cv, cx - w / 2, cy - h / 2, w, h, 0, 0, out.width, out.height); return out.toDataURL("image/jpeg", 0.88); }
    catch (e) { return null; }
  }
};
window.GymScene = GymScene;
