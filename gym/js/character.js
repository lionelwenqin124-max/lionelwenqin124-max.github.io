/* Player character: Blender-built GLB per body type + gender (models/chars/*.glb, from art/charsheets/).
   Skinned mesh, bones named like the joints below (rest rotation = identity), shape keys:
   Muscle (trained), Lean (fat down), Glow (confident face). Muscle/fat meters drive the keys live.
   Poses: idle, wave, walk, run, bench (press 0..1), plank. */
(function () {
  const START = { noodle: { muscle: 10, fat: 12 }, weak: { muscle: 14, fat: 34 }, couch: { muscle: 18, fat: 78 } };
  const HEIGHT = { noodle: [1.74, 1.64], weak: [1.69, 1.60], couch: [1.71, 1.62] };
  const BACK = { noodle: 0.10, weak: 0.125, couch: 0.17 };
  const SLOUCH = { noodle: 0.10, weak: 0.20, couch: 0.10 };
  const BONES = { pelvis: "pelvis", spine: "spine", neck: "neck", head: "head",
    shL: "shoulderL", elL: "elbowL", handL: "handL", hipL: "hipL", knL: "kneeL", anL: "ankleL",
    shR: "shoulderR", elR: "elbowR", handR: "handR", hipR: "hipR", knR: "kneeR", anR: "ankleR" };

  class Character {
    static async loadAll() {
      const loader = new window.GLTFLoader();
      Character.templates = {};
      await Promise.all(["noodle", "weak", "couch"].flatMap(b => ["male", "female"].map(async g => {
        const gl = await loader.loadAsync(`models/chars/${b}_${g}.glb`);
        gl.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
        Character.templates[`${b}_${g}`] = gl.scene;
      })));
    }
    /* Eye glass: the cornea dome (material "cornea_v2") adds ONLY its specular on top of the iris (black base, One/One blending), so room-environment
       reflections and the key light give small, clean catchlights while the iris stays fully visible. Other models are untouched. */
    static tuneEyes(root) {
      root.traverse(o => {
        if (o.isMesh && o.material && /^eye[01]$/.test(o.material.name) && !o.material.isMeshPhysicalMaterial) {   // the globe sits behind the glass: weak own specular (the cornea carries the gloss), keeps the room's diffuse light
          const a = o.material, b = new THREE.MeshPhysicalMaterial({ name: a.name, color: a.color.clone(), map: a.map, normalMap: a.normalMap, roughness: 0.55, metalness: 0, envMapIntensity: 1, specularIntensity: 0.12 });
          if (a.normalScale) b.normalScale.copy(a.normalScale); o.material = b; return;
        }
        if (!o.isMesh || !o.material || o.material.name !== "cornea_v2") return;
        const m = o.material;
        m.color.setRGB(0, 0, 0); m.opacity = 1; m.transparent = true; m.depthWrite = false;
        m.blending = THREE.CustomBlending; m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneFactor;
        m.roughness = 0.03; m.metalness = 0; m.envMapIntensity = 0.09; m.needsUpdate = true;
      });
    }
    static start(bodyType) { return { ...START[bodyType] }; }

    /* Realistic image-to-3D models (art/charsheets_real -> tools/pipeline) are loaded lazily: only the chosen avatar's base + after GLBs.
       Anything missing keeps the lightweight blocky model above as its fallback. */
    static REAL = Object.fromEntries(["noodle", "weak", "couch"].flatMap(b => ["male", "female"].map(g =>
      [`${b}_${g}`, { base: `models/chars_real/${b}_${g}.glb`, after: `models/chars_real/${b}_${g}_after.glb` }])));
    /* The realistic models are meshopt-compressed (models/chars_real/*.glb, ~1.8 MB each). Loading is split in two memoised steps:
       base (needed to show the character at all) and after (the "trained" look, only needed later). The blocky model is never shown:
       while the base is missing the avatar stays hidden and the UI shows a loading indicator. */
    static _gltf(url) {
      const l = new window.GLTFLoader(); if (window.MeshoptDecoder) l.setMeshoptDecoder(window.MeshoptDecoder);
      return l.loadAsync(url).then(gl => {
        gl.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
        gl.scene.userData.real = true; Character.tuneEyes(gl.scene);
        if (window.Form) { try { window.Form.analyze(gl.scene); } catch (e) { console.warn("form analysis failed", e); } }
        return gl.scene;
      });
    }
    static isReady(key) { return !!(Character.real && Character.real[key]); }
    /* resolves true once the base model of `key` is usable (retried on the next call after a failure) */
    static ensureBase(key) {
      const r = Character.REAL[key];
      if (!r || !Character.templates) return Promise.resolve(false);
      Character.realState = Character.realState || {};
      if (Character.isReady(key)) return Promise.resolve(true);
      if (Character.realState[key]) return Character.realState[key];
      Character.realState[key] = Character._gltf(r.base).then(base => {
        Character.real = Character.real || {}; Character.real[key] = { base, after: null }; return true;
      }).catch(e => { console.warn("real model not available:", key, e.message || e); delete Character.realState[key]; return false; });
      return Character.realState[key];
    }
    static ensureAfter(key) {
      const r = Character.REAL[key];
      Character.afterState = Character.afterState || {};
      if (!r) return Promise.resolve(false);
      if (Character.afterState[key]) return Character.afterState[key];
      Character.afterState[key] = Character.ensureBase(key).then(ok => {
        if (!ok) { delete Character.afterState[key]; return false; }
        const real = Character.real[key]; if (real.after) return true;
        return Character._gltf(r.after).then(a => { real.after = a; return true; }).catch(() => { Character.afterState[key] = Promise.resolve(false); return false; });
      });
      return Character.afterState[key];
    }
    /* base + after (title lifter, ending) */
    static async ensureReal(key) { const ok = await Character.ensureBase(key); if (ok) await Character.ensureAfter(key); return ok; }
    /* background prefetch after the chosen avatar is ready: its "after", then the other bodies (same gender first), then their "after" */
    static prefetch(selKey) {
      Character._pfSel = selKey;
      if (Character._pf || !Character.templates) return;
      const started = k => !!(Character.afterState && Character.afterState[k]);
      const step = async () => {
        const sel = Character._pfSel, [, sg] = sel.split("_"), gens = [sg, sg === "male" ? "female" : "male"];
        const order = [sel]; gens.forEach(g => ["weak", "noodle", "couch"].forEach(b => { const k = `${b}_${g}`; if (!order.includes(k)) order.push(k); }));
        let p;
        const nb = order.find(k => !Character.isReady(k)), na = order.find(k => !started(k));
        if (!started(sel)) p = Character.ensureAfter(sel);
        else if (nb) p = Character.ensureBase(nb);
        else if (na) p = Character.ensureAfter(na);
        else return false;
        return (await p) ? step() : false;
      };
      Character._pf = true; step().catch(() => {}).then(() => { Character._pf = false; });
    }

    constructor(bodyType = "weak", gender = "male") {
      this.root = new THREE.Group(); this.root.name = "Player";
      this.t = 0; this.pose = "idle"; this.param = 0; this.speed = 0; this.wobble = 0;
      this.held = { L: null, R: null };
      this.setAvatar(bodyType, gender, true);
    }

    setAvatar(bodyType, gender, resetMeters = true) {
      const holding = this.held.L && this.held.L.userData.src;
      this.hold(null);
      this.bodyType = bodyType; this.gender = gender;
      const key = `${bodyType}_${gender}`;
      const real = Character.real && Character.real[key];
      this.useAfter = false;
      this._useModel(real ? real.base : Character.templates[key]);
      const pending = !real && !!Character.REAL[key];
      this.pending = pending; this.model.visible = !pending;      // never show the blocky stand-in: hidden until the real model has arrived
      if (pending) {
        Character.ensureBase(key).then(ok => {
          if (ok && this.bodyType === bodyType && this.gender === gender) this.setAvatar(bodyType, gender, false);
        });
      }
      // world-ish dims (meters, model space)
      this.model.updateMatrixWorld(true);
      const H = HEIGHT[bodyType][gender === "female" ? 1 : 0];
      const pelY = this._modelY(this.j.pelvis);
      this.dim = { H, legLen: pelY - 0.02, back: BACK[bodyType] };
      this.base = START[bodyType];
      if (resetMeters || this.muscle === undefined) { this.muscle = this.base.muscle; this.fat = this.base.fat; }
      this.shapeNow = { m: this.muscle, f: this.fat };
      this._applyShape(this.muscle, this.fat);
      if (holding) this.hold(holding);
    }
    _useModel(m) {
      if (this.model === m) return;
      const holding = this.held && this.held.L && this.held.L.userData.src;
      if (holding) this.hold(null);
      if (this.model) this.root.remove(this.model);
      this.model = m; this.root.add(m);
      // body mesh first ("Body"), plus every other part with morphs (hair, eyes, ears, brows... share the Muscle/Lean keys)
      this.mesh = null; this.morphMeshes = [];
      m.traverse(o => { if (o.isSkinnedMesh || (o.isMesh && o.morphTargetInfluences)) { this.morphMeshes.push(o); if (o.name === "Body" || o.name.startsWith("Body_")) this.mesh = this.mesh || o; } });
      if (!this.mesh) this.mesh = this.morphMeshes[0] || null;
      // transparent head parts: hair shell, then strand cards on top of it (three.js sorts transparent objects per mesh only)
      m.traverse(o => { if (!o.isMesh) return; const ro = { Brows: 1, Hair: 2, HairCards: 3, Lashes: 4, Cornea: 5 }[o.name]; if (ro) o.renderOrder = ro; });
      this.j = {}; this.rest = {};
      for (const [k, n] of Object.entries(BONES)) { const b = m.getObjectByName(n); this.j[k] = b; this.rest[k] = b.position.clone(); }
      if (holding) this.hold(holding);
      if (this.prop) { const o = this.prop, b = this.propBone, q = this.propPos; this.prop = null; this.attach(o, b, q); }
    }
    _modelY(bone) { const v = new THREE.Vector3(); bone.getWorldPosition(v); this.model.worldToLocal(v); return v.y; }

    setMeters(muscle, fat) { this.muscle = muscle; this.fat = fat; }

    /* influences 0..1. One full 3-star run (3 machines) gets most of the way to the "after" sheet. */
    influences(muscle = this.shapeNow.m, fat = this.shapeNow.f) {
      const mu = Math.max(0, Math.min(1, (muscle - this.base.muscle) / 40));
      const le = Math.max(0, Math.min(1, (this.base.fat - fat) / 30));
      return { Muscle: mu, Lean: le, Glow: Math.min(1, Math.max(mu, le) * 1.1) };
    }
    _applyShape(muscle, fat) {
      if (!this.mesh) return;
      let inf = this.influences(muscle, fat);
      // realistic models: base mesh morphs part-way, then hands over to the separately built "after" model
      const real = Character.real && Character.real[`${this.bodyType}_${this.gender}`];
      if (real && real.after) {
        const p = Math.max(inf.Muscle, inf.Lean), wantAfter = p >= 0.6;
        if (wantAfter !== this.useAfter) { this.useAfter = wantAfter; this._useModel(wantAfter ? real.after : real.base); }
        if (wantAfter) inf = { Muscle: 0, Lean: 0, Glow: 0 };
        else inf = { Muscle: inf.Muscle * 0.8, Lean: inf.Lean * 0.8, Glow: 0 };
      }
      for (const mm of (this.morphMeshes && this.morphMeshes.length ? this.morphMeshes : [this.mesh])) {
        const dict = mm.morphTargetDictionary || {};
        if (!mm.morphTargetInfluences) continue;
        for (const k of Object.keys(inf)) if (dict[k] !== undefined) mm.morphTargetInfluences[dict[k]] = inf[k];
      }
      this.slouch = SLOUCH[this.bodyType] * (1 - inf.Muscle * 0.8);
    }

    hold(template) {
      for (const s of ["L", "R"]) {
        if (this.held[s]) { this.held[s].parent && this.held[s].parent.remove(this.held[s]); this.held[s] = null; }
        if (template) {
          const c = template.clone(true); c.userData.src = template;
          c.position.set(0, -0.05, 0);
          this.j["hand" + s].add(c); this.held[s] = c;
        }
      }
    }
    setPose(name, param = 0) { if (name !== this.pose) this._poseT = this.t; this.pose = name; this.param = param; }
    /* attach a prop to a bone (one copy, unlike hold() which puts one in each hand) */
    attach(obj, bone = "handR", pos = [0, 0, 0]) {
      this.detach();
      if (!obj) return;
      obj.position.set(...pos); this.j[bone].add(obj); this.prop = obj; this.propBone = bone; this.propPos = pos;
    }
    detach() { if (this.prop && this.prop.parent) this.prop.parent.remove(this.prop); this.prop = null; }

    update(dt) {
      this.t += dt;
      const sn = this.shapeNow, dm = this.muscle - sn.m, df = this.fat - sn.f;
      if (Math.abs(dm) > 0.05 || Math.abs(df) > 0.05) {
        sn.m += dm * Math.min(1, dt * 2.2); sn.f += df * Math.min(1, dt * 2.2);
        this._applyShape(sn.m, sn.f);
      }
      const j = this.j, t = this.t;
      for (const k in j) { j[k].rotation.set(0, 0, 0); j[k].position.copy(this.rest[k]); }
      if (window.Form) window.Form.release(this);
      const breathe = Math.sin(t * 2.2) * 0.02;
      j.spine.rotation.x = this.slouch + breathe * 0.5;
      j.neck.rotation.x = -this.slouch * 0.6;
      const arms = (l, r, el = 0.15, out = 0.12) => {
        j.shL.rotation.x = l; j.shR.rotation.x = r;
        j.shL.rotation.z = -out; j.shR.rotation.z = out;
        j.elL.rotation.x = -el; j.elR.rotation.x = -el;
      };
      if (this.pose === "idle" || this.pose === "wave") {
        arms(0.05 + breathe, 0.05 - breathe);
        if (this.pose === "wave") { Character.wave(this, j, t); j.spine.rotation.x = this.slouch * 0.5; }
      } else if (this.pose === "walk" || this.pose === "run") {
        const run = this.pose === "run";
        const ph = t * (run ? 9 + this.speed * 6 : 9), amp = run ? 0.75 : 0.55, sw = Math.sin(ph);
        j.hipL.rotation.x = sw * amp; j.hipR.rotation.x = -sw * amp;
        j.knL.rotation.x = Math.max(0, -Math.cos(ph)) * (run ? 1.4 : 0.7);
        j.knR.rotation.x = Math.max(0, Math.cos(ph)) * (run ? 1.4 : 0.7);
        arms(-sw * amp * 0.9, sw * amp * 0.9, run ? 1.5 : 0.3, 0.1);
        j.spine.rotation.x = this.slouch * 0.6 + (run ? 0.12 : 0.03);
        j.pelvis.position.y = this.rest.pelvis.y + Math.abs(Math.cos(ph)) * (run ? 0.05 : 0.02);
      } else if (this.pose === "bench") {
        const p = this.param;
        j.spine.rotation.x = 0; j.neck.rotation.x = 0;
        for (const [s, sx] of [["L", -1], ["R", 1]]) {
          j["sh" + s].rotation.x = -Math.PI / 2 + (1 - p) * 0.15;
          j["sh" + s].rotation.z = sx * (1 - p) * 1.05;
          j["el" + s].rotation.z = -sx * (1 - p) * 1.45;
          j["hip" + s].rotation.x = 0.43;
          j["hip" + s].rotation.z = sx * 0.3;
          j["kn" + s].rotation.x = 1.14;
        }
      } else if (Character.POSES[this.pose]) {
        j.spine.rotation.x = 0; j.neck.rotation.x = 0;
        arms(0.05, 0.05);
        Character.POSES[this.pose](j, Math.max(0, Math.min(1, this.param)), this.phase || 0, t, this);
      } else if (this.pose === "plank") {
        const w = this.wobble * Math.sin(t * 28) * 0.03;
        j.spine.rotation.x = 0; j.neck.rotation.x = 0.35;
        for (const s of ["L", "R"]) { j["sh" + s].rotation.x = -Math.PI / 2 + w; j["el" + s].rotation.x = -Math.PI / 2; }
        j.shL.rotation.z = -0.05; j.shR.rotation.z = 0.05;
        j.hipL.rotation.z = -0.05; j.hipR.rotation.z = 0.05;
      }
    }
  }
  /* Extra machine poses. Signs (bone local x): hip flex < 0, knee flex > 0, elbow flex < 0, shoulder raise-forward < 0,
     spine lean-forward > 0; shoulder abduction: L z < 0, R z > 0. p = rep position 0..1, ph = cardio phase (rad). */
  /* Hailing wave (right arm). Rest pose is an A-pose with the arm ~23 deg out. The whole arm is lifted: the upper arm goes to
     ~160 deg from hanging (nearly vertical, a little forward of the body and slightly out), the elbow sits beside the head
     and is only slightly bent (~10-25 deg) so the open hand is well above the head. The forearm and upper arm share the roll
     that turns the palm to the viewer (fingers up). The wave is a gentle side-to-side sway driven mostly by the forearm and
     the wrist (frontal plane) with a small upper-arm sway. Eased in over 0.6 s, sway fades in after the arm is up.
     Signs: R shoulder z>0 abducts, x<0 raises forward; R elbow z>0 folds the forearm up/inward; roll about local y. */
  const Q = new window.THREE.Quaternion(), QA = new window.THREE.Quaternion(), AX = { x: new window.THREE.Vector3(1, 0, 0), y: new window.THREE.Vector3(0, 1, 0), z: new window.THREE.Vector3(0, 0, 1) };
  const qrot = (q, ax, a) => q.multiply(QA.setFromAxisAngle(AX[ax], a));
  const eo = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  Character.WAVE = { hz: 1.9, abduct: 2.5, fwd: 0.30, elbow: 0.55, sway: 0.17, upSway: 0.07, wrist: 0.40, roll: 1.6 };
  Character.wave = (ch, j, t) => {
    const W = Character.WAVE, e = eo((t - (ch._poseT || 0)) / 0.6), sw = eo((t - (ch._poseT || 0) - 0.35) / 0.5);
    const w = 2 * Math.PI * W.hz * t, s0 = Math.sin(w), s1 = Math.sin(w - 0.55), s2 = Math.sin(w - 1.1);
    // upper arm: raise sideways, roll (half of the forearm turn), tiny sway
    Q.identity(); qrot(Q, "x", e * W.fwd); qrot(Q, "z", e * W.abduct + sw * W.upSway * s1); qrot(Q, "y", e * W.roll * 0.5);
    j.shR.quaternion.copy(Q);
    // forearm: fold up (30-60 deg), the rest of the roll, sway side to side about the elbow
    Q.identity(); qrot(Q, "z", e * W.elbow + sw * W.sway * s0); qrot(Q, "y", e * W.roll * 0.5);
    j.elR.quaternion.copy(Q);
    // wrist follow-through, open flat hand
    Q.identity(); qrot(Q, "z", sw * W.wrist * s2); j.handR.quaternion.copy(Q);
  };
  const both = (j, k, x, z = 0, side = 1) => { j[k + "L"].rotation.x = x; j[k + "R"].rotation.x = x; if (z) { j[k + "L"].rotation.z = -z * side; j[k + "R"].rotation.z = z * side; } };
  const sit = (j, hip = -1.57, knee = 1.57) => { both(j, "hip", hip, 0.08); both(j, "kn", knee); };
  Character.POSES = {
    // chest press: start with hands beside the chest (upper arms out ~65°, elbows a bit below the shoulders, forearms
    // forward on the handles), press to straight arms in front at chest height
    seatpress(j, p) { sit(j); both(j, "sh", -0.25 - 1.15 * p, 1.15 - 1.0 * p); both(j, "el", -1.55 * (1 - p)); },
    overhead(j, p) { sit(j); both(j, "sh", -1.7 - 1.25 * p, 0.25); both(j, "el", -1.7 * (1 - p)); },
    pulldown(j, p) { sit(j); j.spine.rotation.x = -0.12; both(j, "sh", -2.85 + 1.75 * p, 0.32); both(j, "el", -2.0 * p); },
    seatrow(j, p) { sit(j, -1.45, 0.35); j.spine.rotation.x = 0.05; both(j, "sh", -1.35 + 1.75 * p, 0.12); both(j, "el", -2.0 * p); },
    row(j, p, ph) {
      const v = 0.5 - 0.5 * Math.cos(ph), a = Math.max(0, (v - 0.55) / 0.45);
      sit(j, -2.1 + 0.75 * v, 2.3 * (1 - v)); j.spine.rotation.x = 0.35 - 0.6 * v;
      both(j, "sh", -1.4 + 1.6 * a, 0.12); both(j, "el", -1.9 * a);
    },
    /* spin bike: two-link leg IK onto the pedal circle (crank 0.125 m ahead of / 0.375 m below the hip joint, 0.085 m
       crank, bike sized to the character): ball of the foot on the pedal, knee ~30° bent at the bottom, never locked;
       sitting tall with a slight forward lean, hands on the (raised) handlebars. */
    cycle(j, p, ph, t, ch) {
      const cl = (v, a, b) => Math.max(a, Math.min(b, v));
      j.spine.rotation.x = 0.5; j.neck.rotation.x = -0.25;
      const Lt = ch ? ch.rest.knL.length() : 0.257, Ls = ch ? ch.rest.anL.length() : 0.191;
      const leg = (s, a) => {
        const px = 0.125 + 0.085 * Math.sin(a) - 0.04, py = -0.375 - 0.085 * Math.cos(a) + 0.05; // ankle target (fwd, up) from the hip
        const d = Math.min(Math.hypot(px, py), (Lt + Ls) * 0.995);
        const phi = Math.atan2(px, -py), beta = Math.acos(cl((Lt * Lt + d * d - Ls * Ls) / (2 * Lt * d), -1, 1)), th = Math.acos(cl((Lt * Lt + Ls * Ls - d * d) / (2 * Lt * Ls), -1, 1));
        j["hip" + s].rotation.x = -(phi + beta); j["kn" + s].rotation.x = Math.PI - th; j["an" + s].rotation.x = -0.25 + 0.2 * Math.cos(a);
      };
      leg("L", ph); leg("R", ph + Math.PI);
      both(j, "sh", -0.42, 0.12); both(j, "el", -0.35);
    },
    elliptical(j, p, ph) {
      j.hipL.rotation.x = -0.25 + 0.3 * Math.sin(ph); j.hipR.rotation.x = -0.25 - 0.3 * Math.sin(ph);
      j.knL.rotation.x = 0.35 + 0.25 * Math.cos(ph); j.knR.rotation.x = 0.35 - 0.25 * Math.cos(ph);
      j.shL.rotation.x = -0.75 - 0.25 * Math.sin(ph); j.shR.rotation.x = -0.75 + 0.25 * Math.sin(ph); both(j, "el", -0.9);
    },
    legpress(j, p) { j.spine.rotation.x = -0.6; j.neck.rotation.x = 0.35; both(j, "hip", -1.95 + 0.6 * p, 0.12); both(j, "kn", 2.0 - 1.75 * p); both(j, "sh", 0.4, 0.38); both(j, "el", -0.45); }, // hands on the side handles
    legext(j, p) { sit(j, -1.57, 1.5 - 1.35 * p); both(j, "sh", -0.15, 0.32); both(j, "el", -0.5); },
    legcurl(j, p) { both(j, "hip", 0, 0); both(j, "kn", 1.45 * p); both(j, "sh", -2.75, 0.25); both(j, "el", -0.3); j.neck.rotation.x = -0.4; },
    pullup(j, p) { both(j, "hip", -0.05, 0.1); both(j, "kn", 1.57); both(j, "sh", -2.95 + 1.05 * p, 0.35); both(j, "el", -2.0 * p); },
    squat(j, p) { both(j, "hip", -1.45 * p, 0.18); both(j, "kn", 2.0 * p); j.spine.rotation.x = 0.4 * p; both(j, "sh", 0.35, 1.25); both(j, "el", -1.75); },
    swing(j, p) {
      j.spine.rotation.x = 0.95 * (1 - p); both(j, "hip", -0.35 * (1 - p), 0.12); both(j, "kn", 0.45 * (1 - p));
      both(j, "sh", 0.25 - 1.6 * p, 0.08); both(j, "el", -0.05);
    },
    jump(j, p, ph) { both(j, "hip", -0.12, 0.05); both(j, "kn", 0.25 + 0.15 * Math.abs(Math.sin(ph))); both(j, "sh", -0.15, 0.22); both(j, "el", -1.15); },
    ropes(j, p, ph) {
      both(j, "hip", -0.75, 0.18); both(j, "kn", 0.95); j.spine.rotation.x = 0.3;
      j.shL.rotation.x = -0.85 + 0.45 * Math.sin(ph); j.shR.rotation.x = -0.85 + 0.45 * Math.sin(ph + (p > 0.5 ? Math.PI : 0)); both(j, "el", -0.35);
    },
    wallball(j, p) {
      both(j, "hip", -1.4 * (1 - p), 0.15); both(j, "kn", 1.9 * (1 - p)); j.spine.rotation.x = 0.3 * (1 - p);
      both(j, "sh", -1.0 - 1.75 * p, 0.12); both(j, "el", -1.9 * (1 - p) - 0.2);
    },
    // child's pose (st1): knees down, hips back toward the heels, chest folded onto the thighs, arms long on the floor
    stretch(j, p, ph, t) {
      const k = 0.5 + 0.5 * Math.sin(t * 0.8);
      both(j, "hip", -1.1, 0.14); both(j, "kn", 2.65); j.spine.rotation.x = 1.3 + 0.06 * k; j.neck.rotation.x = 0.2;
      both(j, "sh", -2.65 - 0.08 * k, 0.15); both(j, "el", -0.1);
    },
  };
  window.Character = Character;
})();
