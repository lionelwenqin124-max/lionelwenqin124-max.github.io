/* Self-contained asset loader: binary files are stored as base64 text (<file>.b64) and decoded in the browser. */
(function () {
  "use strict";
  var MANIFEST = {"models/treadmill.glb":1,"models/spin_bike.glb":1,"models/plant.glb":1,"models/plank_area.glb":1,"models/squat_rack.glb":1,"models/water_cooler.glb":1,"models/bench_dumbbells.glb":1,"models/speaker.glb":1,"models/dumbbell_rack.glb":1,"models/dumbbell.glb":1,"models/medballs.glb":1,"models/kettlebells.glb":1,"models/lockers.glb":1,"models/cable_machine.glb":1,"models/chars/couch_male.glb":1,"models/chars/weak_female.glb":1,"models/chars/weak_male.glb":1,"models/chars/noodle_female.glb":1,"models/chars/noodle_male.glb":1,"models/chars/couch_female.glb":1,"models/chars_real/couch_male.glb":1,"models/chars_real/noodle_male_after.glb":1,"models/chars_real/weak_male_after.glb":1,"models/chars_real/couch_male_after.glb":1,"models/chars_real/weak_female.glb":1,"models/chars_real/weak_female_after.glb":1,"models/chars_real/weak_male.glb":1,"models/chars_real/noodle_female.glb":1,"models/chars_real/noodle_male.glb":1,"models/chars_real/couch_female_after.glb":1,"models/chars_real/couch_female.glb":1,"models/chars_real/noodle_female_after.glb":1,"fonts/PassionOne-Bold.ttf":1,"fonts/TitanOne-Regular.ttf":1,"fonts/Chango-Regular.ttf":1,"fonts/LilitaOne-Regular.ttf":1,"fonts/Bangers-Regular.ttf":1,"fonts/Bungee-Regular.ttf":1,"fonts/LuckiestGuy-Regular.ttf":1,"fonts/Fredoka-Variable.ttf":1,"fonts/Monoton-Regular.ttf":1,"audio/sfx/drop_thud.ogg":1,"audio/sfx/cartoon_boing.mp3":1,"audio/sfx/huss_burst.mp3":1,"audio/sfx/timer_warn.ogg":1,"audio/sfx/cartoon_boing.ogg":1,"audio/sfx/count_go.ogg":1,"audio/sfx/cha_ching.mp3":1,"audio/sfx/body_bwoop.ogg":1,"audio/sfx/heartbeat.ogg":1,"audio/sfx/belt_whir.ogg":1,"audio/sfx/star_chime.ogg":1,"audio/sfx/crowd_ooh.ogg":1,"audio/sfx/unlock_fanfare.ogg":1,"audio/sfx/slide_up.ogg":1,"audio/sfx/count_beep.ogg":1,"audio/sfx/timer_tick.mp3":1,"audio/sfx/mash_pop.ogg":1,"audio/sfx/jump_boing.ogg":1,"audio/sfx/huss.mp3":1,"audio/sfx/cheer.ogg":1,"audio/sfx/whoosh.ogg":1,"audio/sfx/dumbbell_pickup.ogg":1,"audio/sfx/shoe_squeak.mp3":1,"audio/sfx/bike_tick.ogg":1,"audio/sfx/huss_lionel_single.mp3":1,"audio/sfx/shoe_squeak.ogg":1,"audio/sfx/footstep.ogg":1,"audio/sfx/huss_burst.ogg":1,"audio/sfx/fail_boing.ogg":1,"audio/sfx/airhorn.mp3":1,"audio/sfx/airhorn.ogg":1,"audio/sfx/clank.ogg":1,"audio/sfx/weight_clank.mp3":1,"audio/sfx/level_up.ogg":1,"audio/sfx/rep_tick.ogg":1,"audio/sfx/buzzer.mp3":1,"audio/sfx/buzzer.ogg":1,"audio/sfx/cheer.mp3":1,"audio/sfx/timer_tick.ogg":1,"audio/sfx/stack_clink.ogg":1,"audio/sfx/reveal_swoosh.ogg":1,"audio/sfx/effort.mp3":1,"audio/sfx/coach_whistle.ogg":1,"audio/sfx/huss_lionel_triplet_b.mp3":1,"audio/sfx/ball_thump.ogg":1,"audio/sfx/stretch_creak.ogg":1,"audio/sfx/huss_lionel_triplet.mp3":1,"audio/sfx/sad_trombone.mp3":1,"audio/sfx/huss.ogg":1,"audio/sfx/effort.ogg":1,"audio/sfx/success_ding.ogg":1,"audio/sfx/ui_tap.ogg":1,"audio/sfx/xray_scan.ogg":1,"audio/sfx/sad_trombone.ogg":1,"audio/sfx/cha_ching.ogg":1,"audio/sfx/whoosh.mp3":1,"audio/sfx/rope_whoosh.ogg":1,"audio/sfx/row_swoosh.ogg":1,"audio/sfx/weight_clank.ogg":1,"audio/sfx/slide_down.ogg":1,"audio/music/gym_loop.mp3":1,"audio/music/results_sting.ogg":1,"audio/music/minigame_hype.ogg":1,"audio/music/minigame_hype.mp3":1,"audio/music/huss_bed.mp3":1,"audio/music/gym_loop.ogg":1,"audio/music/results_sting.mp3":1,"audio/music/menu_theme.mp3":1,"audio/music/menu_theme.ogg":1,"audio/music/results_sting_low.ogg":1,"audio/music/huss_bed.ogg":1,"audio/music/results_sting_low.mp3":1,"audio/voice/jenny/rw6.mp3":1,"audio/voice/jenny/st4.mp3":1,"audio/voice/jenny/el2.mp3":1,"audio/voice/jenny/p5.mp3":1,"audio/voice/jenny/sp4.mp3":1,"audio/voice/jenny/p3.mp3":1,"audio/voice/jenny/star3.mp3":1,"audio/voice/jenny/b7.mp3":1,"audio/voice/jenny/demo_intro.mp3":1,"audio/voice/jenny/lp6.mp3":1,"audio/voice/jenny/listen_order.mp3":1,"audio/voice/jenny/p2.mp3":1,"audio/voice/jenny/sb3.mp3":1,"audio/voice/jenny/roast_spinbike.mp3":1,"audio/voice/jenny/t7.mp3":1,"audio/voice/jenny/cp5.mp3":1,"audio/voice/jenny/wb1.mp3":1,"audio/voice/jenny/kb3.mp3":1,"audio/voice/jenny/lc3.mp3":1,"audio/voice/jenny/lp5.mp3":1,"audio/voice/jenny/st2.mp3":1,"audio/voice/jenny/cr1.mp3":1,"audio/voice/jenny/b4.mp3":1,"audio/voice/jenny/cr2.mp3":1,"audio/voice/jenny/rw3.mp3":1,"audio/voice/jenny/roast_wallball.mp3":1,"audio/voice/jenny/kb7.mp3":1,"audio/voice/jenny/lp3.mp3":1,"audio/voice/jenny/sp5.mp3":1,"audio/voice/jenny/b6.mp3":1,"audio/voice/jenny/sq4.mp3":1,"audio/voice/jenny/sq7.mp3":1,"audio/voice/jenny/roast_jumprope.mp3":1,"audio/voice/jenny/le1.mp3":1,"audio/voice/jenny/sb4.mp3":1,"audio/voice/jenny/wb4.mp3":1,"audio/voice/jenny/lc1.mp3":1,"audio/voice/jenny/jr2.mp3":1,"audio/voice/jenny/fail.mp3":1,"audio/voice/jenny/st3.mp3":1,"audio/voice/jenny/roast_plank.mp3":1,"audio/voice/jenny/cr4.mp3":1,"audio/voice/jenny/pu2.mp3":1,"audio/voice/jenny/lc6.mp3":1,"audio/voice/jenny/br3.mp3":1,"audio/voice/jenny/lc2.mp3":1,"audio/voice/jenny/jr5.mp3":1,"audio/voice/jenny/ld4.mp3":1,"audio/voice/jenny/sb6.mp3":1,"audio/voice/jenny/roast_ropes.mp3":1,"audio/voice/jenny/star1.mp3":1,"audio/voice/jenny/jr3.mp3":1,"audio/voice/jenny/cp1.mp3":1,"audio/voice/jenny/sp3.mp3":1,"audio/voice/jenny/sb2.mp3":1,"audio/voice/jenny/sq6.mp3":1,"audio/voice/jenny/el3.mp3":1,"audio/voice/jenny/le5.mp3":1,"audio/voice/jenny/rw1.mp3":1,"audio/voice/jenny/kb1.mp3":1,"audio/voice/jenny/el5.mp3":1,"audio/voice/jenny/ld2.mp3":1,"audio/voice/jenny/video_intro.mp3":1,"audio/voice/jenny/el7.mp3":1,"audio/voice/jenny/roast_legpress.mp3":1,"audio/voice/jenny/roast_rower.mp3":1,"audio/voice/jenny/ld5.mp3":1,"audio/voice/jenny/pu4.mp3":1,"audio/voice/jenny/roast_kettlebell.mp3":1,"audio/voice/jenny/sp1.mp3":1,"audio/voice/jenny/p4.mp3":1,"audio/voice/jenny/t6.mp3":1,"audio/voice/jenny/roast_shoulderpress.mp3":1,"audio/voice/jenny/cp6.mp3":1,"audio/voice/jenny/le2.mp3":1,"audio/voice/jenny/b1.mp3":1,"audio/voice/jenny/cp4.mp3":1,"audio/voice/jenny/el6.mp3":1,"audio/voice/jenny/br1.mp3":1,"audio/voice/jenny/cr3.mp3":1,"audio/voice/jenny/lp7.mp3":1,"audio/voice/jenny/roast_stretch.mp3":1,"audio/voice/jenny/unlock_end.mp3":1,"audio/voice/jenny/b3.mp3":1,"audio/voice/jenny/p6.mp3":1,"audio/voice/jenny/roast_chestpress.mp3":1,"audio/voice/jenny/b2.mp3":1,"audio/voice/jenny/sq1.mp3":1,"audio/voice/jenny/lc5.mp3":1,"audio/voice/jenny/pu3.mp3":1,"audio/voice/jenny/need_more.mp3":1,"audio/voice/jenny/rw4.mp3":1,"audio/voice/jenny/not_today.mp3":1,"audio/voice/jenny/wb2.mp3":1,"audio/voice/jenny/cr5.mp3":1,"audio/voice/jenny/walk_hint.mp3":1,"audio/voice/jenny/le3.mp3":1,"audio/voice/jenny/ld1.mp3":1,"audio/voice/jenny/br2.mp3":1,"audio/voice/jenny/kb4.mp3":1,"audio/voice/jenny/roast_bench_2.mp3":1,"audio/voice/jenny/roast_legcurl.mp3":1,"audio/voice/jenny/lc4.mp3":1,"audio/voice/jenny/st1.mp3":1,"audio/voice/jenny/set_failed.mp3":1,"audio/voice/jenny/t5.mp3":1,"audio/voice/jenny/rw5.mp3":1,"audio/voice/jenny/sq2.mp3":1,"audio/voice/jenny/finish_line.mp3":1,"audio/voice/jenny/br6.mp3":1,"audio/voice/jenny/sq5.mp3":1,"audio/voice/jenny/roast_squatrack.mp3":1,"audio/voice/jenny/kb6.mp3":1,"audio/voice/jenny/star2.mp3":1,"audio/voice/jenny/sp6.mp3":1,"audio/voice/jenny/wb3.mp3":1,"audio/voice/jenny/lp2.mp3":1,"audio/voice/jenny/sb5.mp3":1,"audio/voice/jenny/rw7.mp3":1,"audio/voice/jenny/roast_elliptical.mp3":1,"audio/voice/jenny/cp3.mp3":1,"audio/voice/jenny/pu6.mp3":1,"audio/voice/jenny/jr4.mp3":1,"audio/voice/jenny/le4.mp3":1,"audio/voice/jenny/roast_tread.mp3":1,"audio/voice/jenny/t1.mp3":1,"audio/voice/jenny/p1.mp3":1,"audio/voice/jenny/ld6.mp3":1,"audio/voice/jenny/jr1.mp3":1,"audio/voice/jenny/workout_done.mp3":1,"audio/voice/jenny/wb6.mp3":1,"audio/voice/jenny/br4.mp3":1,"audio/voice/jenny/jr6.mp3":1,"audio/voice/jenny/roast_cablerow.mp3":1,"audio/voice/jenny/rw2.mp3":1,"audio/voice/jenny/t2.mp3":1,"audio/voice/jenny/sp2.mp3":1,"audio/voice/jenny/wb5.mp3":1,"audio/voice/jenny/lp1.mp3":1,"audio/voice/jenny/kb5.mp3":1,"audio/voice/jenny/ld3.mp3":1,"audio/voice/jenny/sq3.mp3":1,"audio/voice/jenny/roast_latpulldown.mp3":1,"audio/voice/jenny/el4.mp3":1,"audio/voice/jenny/cr6.mp3":1,"audio/voice/jenny/pu1.mp3":1,"audio/voice/jenny/pu5.mp3":1,"audio/voice/jenny/ld7.mp3":1,"audio/voice/jenny/lp4.mp3":1,"audio/voice/jenny/t3.mp3":1,"audio/voice/jenny/cp2.mp3":1,"audio/voice/jenny/sb1.mp3":1,"audio/voice/jenny/roast_pullup.mp3":1,"audio/voice/jenny/t4.mp3":1,"audio/voice/jenny/br5.mp3":1,"audio/voice/jenny/el1.mp3":1,"audio/voice/jenny/kb2.mp3":1,"audio/voice/jenny/pick_go.mp3":1,"audio/voice/jenny/roast_legext.mp3":1,"audio/voice/jenny/b5.mp3":1,"audio/voice/jenny/roast_bench_1.mp3":1,"audio/voice/guy/rw6.mp3":1,"audio/voice/guy/st4.mp3":1,"audio/voice/guy/el2.mp3":1,"audio/voice/guy/p5.mp3":1,"audio/voice/guy/sp4.mp3":1,"audio/voice/guy/p3.mp3":1,"audio/voice/guy/star3.mp3":1,"audio/voice/guy/b7.mp3":1,"audio/voice/guy/demo_intro.mp3":1,"audio/voice/guy/lp6.mp3":1,"audio/voice/guy/listen_order.mp3":1,"audio/voice/guy/p2.mp3":1,"audio/voice/guy/sb3.mp3":1,"audio/voice/guy/roast_spinbike.mp3":1,"audio/voice/guy/t7.mp3":1,"audio/voice/guy/cp5.mp3":1,"audio/voice/guy/wb1.mp3":1,"audio/voice/guy/kb3.mp3":1,"audio/voice/guy/lc3.mp3":1,"audio/voice/guy/lp5.mp3":1,"audio/voice/guy/st2.mp3":1,"audio/voice/guy/cr1.mp3":1,"audio/voice/guy/b4.mp3":1,"audio/voice/guy/cr2.mp3":1,"audio/voice/guy/rw3.mp3":1,"audio/voice/guy/roast_wallball.mp3":1,"audio/voice/guy/kb7.mp3":1,"audio/voice/guy/lp3.mp3":1,"audio/voice/guy/sp5.mp3":1,"audio/voice/guy/b6.mp3":1,"audio/voice/guy/sq4.mp3":1,"audio/voice/guy/sq7.mp3":1,"audio/voice/guy/roast_jumprope.mp3":1,"audio/voice/guy/le1.mp3":1,"audio/voice/guy/sb4.mp3":1,"audio/voice/guy/wb4.mp3":1,"audio/voice/guy/lc1.mp3":1,"audio/voice/guy/jr2.mp3":1,"audio/voice/guy/fail.mp3":1,"audio/voice/guy/st3.mp3":1,"audio/voice/guy/roast_plank.mp3":1,"audio/voice/guy/cr4.mp3":1,"audio/voice/guy/pu2.mp3":1,"audio/voice/guy/lc6.mp3":1,"audio/voice/guy/br3.mp3":1,"audio/voice/guy/lc2.mp3":1,"audio/voice/guy/jr5.mp3":1,"audio/voice/guy/ld4.mp3":1,"audio/voice/guy/sb6.mp3":1,"audio/voice/guy/roast_ropes.mp3":1,"audio/voice/guy/star1.mp3":1,"audio/voice/guy/jr3.mp3":1,"audio/voice/guy/cp1.mp3":1,"audio/voice/guy/sp3.mp3":1,"audio/voice/guy/sb2.mp3":1,"audio/voice/guy/sq6.mp3":1,"audio/voice/guy/el3.mp3":1,"audio/voice/guy/le5.mp3":1,"audio/voice/guy/rw1.mp3":1,"audio/voice/guy/kb1.mp3":1,"audio/voice/guy/el5.mp3":1,"audio/voice/guy/ld2.mp3":1,"audio/voice/guy/video_intro.mp3":1,"audio/voice/guy/el7.mp3":1,"audio/voice/guy/roast_legpress.mp3":1,"audio/voice/guy/roast_rower.mp3":1,"audio/voice/guy/ld5.mp3":1,"audio/voice/guy/pu4.mp3":1,"audio/voice/guy/roast_kettlebell.mp3":1,"audio/voice/guy/sp1.mp3":1,"audio/voice/guy/p4.mp3":1,"audio/voice/guy/t6.mp3":1,"audio/voice/guy/roast_shoulderpress.mp3":1,"audio/voice/guy/cp6.mp3":1,"audio/voice/guy/le2.mp3":1,"audio/voice/guy/b1.mp3":1,"audio/voice/guy/cp4.mp3":1,"audio/voice/guy/el6.mp3":1,"audio/voice/guy/br1.mp3":1,"audio/voice/guy/cr3.mp3":1,"audio/voice/guy/lp7.mp3":1,"audio/voice/guy/roast_stretch.mp3":1,"audio/voice/guy/unlock_end.mp3":1,"audio/voice/guy/b3.mp3":1,"audio/voice/guy/p6.mp3":1,"audio/voice/guy/roast_chestpress.mp3":1,"audio/voice/guy/b2.mp3":1,"audio/voice/guy/sq1.mp3":1,"audio/voice/guy/lc5.mp3":1,"audio/voice/guy/pu3.mp3":1,"audio/voice/guy/need_more.mp3":1,"audio/voice/guy/rw4.mp3":1,"audio/voice/guy/not_today.mp3":1,"audio/voice/guy/wb2.mp3":1,"audio/voice/guy/cr5.mp3":1,"audio/voice/guy/walk_hint.mp3":1,"audio/voice/guy/le3.mp3":1,"audio/voice/guy/ld1.mp3":1,"audio/voice/guy/br2.mp3":1,"audio/voice/guy/kb4.mp3":1,"audio/voice/guy/roast_bench_2.mp3":1,"audio/voice/guy/roast_legcurl.mp3":1,"audio/voice/guy/lc4.mp3":1,"audio/voice/guy/st1.mp3":1,"audio/voice/guy/set_failed.mp3":1,"audio/voice/guy/t5.mp3":1,"audio/voice/guy/rw5.mp3":1,"audio/voice/guy/sq2.mp3":1,"audio/voice/guy/finish_line.mp3":1,"audio/voice/guy/br6.mp3":1,"audio/voice/guy/sq5.mp3":1,"audio/voice/guy/roast_squatrack.mp3":1,"audio/voice/guy/kb6.mp3":1,"audio/voice/guy/star2.mp3":1,"audio/voice/guy/sp6.mp3":1,"audio/voice/guy/wb3.mp3":1,"audio/voice/guy/lp2.mp3":1,"audio/voice/guy/sb5.mp3":1,"audio/voice/guy/rw7.mp3":1,"audio/voice/guy/roast_elliptical.mp3":1,"audio/voice/guy/cp3.mp3":1,"audio/voice/guy/pu6.mp3":1,"audio/voice/guy/jr4.mp3":1,"audio/voice/guy/le4.mp3":1,"audio/voice/guy/roast_tread.mp3":1,"audio/voice/guy/t1.mp3":1,"audio/voice/guy/p1.mp3":1,"audio/voice/guy/ld6.mp3":1,"audio/voice/guy/jr1.mp3":1,"audio/voice/guy/workout_done.mp3":1,"audio/voice/guy/wb6.mp3":1,"audio/voice/guy/br4.mp3":1,"audio/voice/guy/jr6.mp3":1,"audio/voice/guy/roast_cablerow.mp3":1,"audio/voice/guy/rw2.mp3":1,"audio/voice/guy/t2.mp3":1,"audio/voice/guy/sp2.mp3":1,"audio/voice/guy/wb5.mp3":1,"audio/voice/guy/lp1.mp3":1,"audio/voice/guy/kb5.mp3":1,"audio/voice/guy/ld3.mp3":1,"audio/voice/guy/sq3.mp3":1,"audio/voice/guy/roast_latpulldown.mp3":1,"audio/voice/guy/el4.mp3":1,"audio/voice/guy/cr6.mp3":1,"audio/voice/guy/pu1.mp3":1,"audio/voice/guy/pu5.mp3":1,"audio/voice/guy/ld7.mp3":1,"audio/voice/guy/lp4.mp3":1,"audio/voice/guy/t3.mp3":1,"audio/voice/guy/cp2.mp3":1,"audio/voice/guy/sb1.mp3":1,"audio/voice/guy/roast_pullup.mp3":1,"audio/voice/guy/t4.mp3":1,"audio/voice/guy/br5.mp3":1,"audio/voice/guy/el1.mp3":1,"audio/voice/guy/kb2.mp3":1,"audio/voice/guy/pick_go.mp3":1,"audio/voice/guy/roast_legext.mp3":1,"audio/voice/guy/b5.mp3":1,"audio/voice/guy/roast_bench_1.mp3":1,"textures/poster_water.png":1,"textures/floor_rubber.png":1,"textures/poster_effort.png":1,"textures/poster_slow.png":1,"textures/poster_form.png":1,"textures/wall_paint.png":1};
  var BASE = new URL("../", document.currentScript.src).href;   // folder that holds index.html
  var MIME = { glb: "model/gltf-binary", mp3: "audio/mpeg", ogg: "audio/ogg", png: "image/png", jpg: "image/jpeg", ttf: "font/ttf", woff2: "font/woff2" };
  var origFetch = window.fetch.bind(window);
  var bytesCache = Object.create(null), urlCache = Object.create(null);

  function relOf(u) {
    try {
      var a = new URL(u, document.baseURI);
      if (a.href.indexOf(BASE) !== 0) return null;
      var rel = decodeURIComponent(a.href.slice(BASE.length).split("#")[0].split("?")[0]);
      return Object.prototype.hasOwnProperty.call(MANIFEST, rel) ? rel : null;
    } catch (e) { return null; }
  }
  function mimeOf(rel) { return MIME[rel.split(".").pop().toLowerCase()] || "application/octet-stream"; }
  function getBytes(rel) {
    if (!bytesCache[rel]) {
      bytesCache[rel] = origFetch(BASE + rel + ".b64").then(function (r) {
        if (!r.ok) throw new Error("asset " + rel + " HTTP " + r.status);
        return r.text();
      }).then(function (t) {
        var bin = atob(t.replace(/\s+/g, "")), n = bin.length, out = new Uint8Array(n);
        for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
        return out;
      });
      bytesCache[rel].catch(function () { delete bytesCache[rel]; });
    }
    return bytesCache[rel];
  }
  function getUrl(rel) {
    if (!urlCache[rel]) {
      urlCache[rel] = getBytes(rel).then(function (b) { return URL.createObjectURL(new Blob([b], { type: mimeOf(rel) })); });
      urlCache[rel].catch(function () { delete urlCache[rel]; });
    }
    return urlCache[rel];
  }

  /* fetch (GLTFLoader, decodeAudioData, ...) */
  window.fetch = function (input, init) {
    var u = typeof input === "string" ? input : (input && input.url) || String(input);
    var rel = relOf(u);
    if (!rel) return origFetch(input, init);
    return getBytes(rel).then(function (b) {
      return new Response(b.slice(), { status: 200, headers: { "Content-Type": mimeOf(rel), "Content-Length": String(b.length) } });
    });
  };

  /* XMLHttpRequest (only for managed binary files) */
  var xo = XMLHttpRequest.prototype.open, xs = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, url) {
    var rel = relOf(url);
    this.__rel = rel;
    if (rel) { arguments[1] = BASE + rel + ".b64"; }
    return xo.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    if (!this.__rel) return xs.apply(this, arguments);
    var x = this, rel = this.__rel, rt = x.responseType;
    // let the request run for plain text, then swap in decoded bytes
    x.addEventListener("readystatechange", function () {});
    var origGet = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "response");
    getBytes(rel).then(function (b) {
      var resp = rt === "arraybuffer" ? b.slice().buffer : rt === "blob" ? new Blob([b], { type: mimeOf(rel) }) : null;
      Object.defineProperty(x, "response", { configurable: true, get: function () { return resp; } });
      Object.defineProperty(x, "status", { configurable: true, get: function () { return 200; } });
      Object.defineProperty(x, "readyState", { configurable: true, get: function () { return 4; } });
      x.dispatchEvent(new Event("readystatechange")); x.dispatchEvent(new Event("load")); x.dispatchEvent(new Event("loadend"));
      if (typeof x.onload === "function") { /* dispatchEvent already called it */ }
    }, function () { x.dispatchEvent(new Event("error")); });
  };

  /* <img src> (TextureLoader) */
  var isd = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  Object.defineProperty(HTMLImageElement.prototype, "src", {
    configurable: true, enumerable: true,
    get: function () { return isd.get.call(this); },
    set: function (v) {
      var rel = relOf(v), el = this;
      if (!rel) { isd.set.call(el, v); return; }
      el.__want = rel;
      getUrl(rel).then(function (u) { if (el.__want === rel) isd.set.call(el, u); }, function () { el.dispatchEvent(new Event("error")); });
    }
  });
  var sa = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (n, v) {
    if (String(n).toLowerCase() === "src" && (this instanceof HTMLImageElement || this instanceof HTMLMediaElement) && relOf(v)) { this.src = v; return; }
    return sa.call(this, n, v);
  };

  /* <audio> / new Audio(path) */
  var msd = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  Object.defineProperty(HTMLMediaElement.prototype, "src", {
    configurable: true, enumerable: true,
    get: function () { return msd.get.call(this); },
    set: function (v) {
      var rel = relOf(v), el = this;
      if (!rel) { el.__pending = null; msd.set.call(el, v); return; }
      el.__want = rel;
      el.__pending = getUrl(rel).then(function (u) { if (el.__want === rel) msd.set.call(el, u); }, function () { el.dispatchEvent(new Event("error")); throw new Error("asset load failed"); });
      el.__pending.catch(function () {});
    }
  });
  var op = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    var el = this, p = el.__pending;
    if (!p) return op.call(el);
    return p.then(function () { return op.call(el); });
  };
  var OrigAudio = window.Audio;
  window.Audio = function (src) {
    var el = new OrigAudio();
    if (src !== undefined) el.src = src;
    return el;
  };
  window.Audio.prototype = OrigAudio.prototype;

  /* fonts */
  var FONTS = {"Lilita": "fonts/LilitaOne-Regular.ttf", "Bangers": "fonts/Bangers-Regular.ttf"};
  Object.keys(FONTS).forEach(function (fam) {
    var rel = FONTS[fam];
    getBytes(rel).then(function (b) {
      var f = new FontFace(fam, b.slice().buffer);
      return f.load().then(function () { document.fonts.add(f); });
    }).catch(function () {});
  });
})();
