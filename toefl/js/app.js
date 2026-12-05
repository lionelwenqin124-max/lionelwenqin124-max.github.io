/* Computer-based practice runner for original ITP and iBT forms. */
(function () {
  "use strict";

  var SCORE = globalThis.TOEFL_SCORE;
  var DATA = globalThis.TOEFL;
  var KEY = "toefl-practice-v1";
  var LETTERS = ["A", "B", "C", "D"];
  var app = document.getElementById("app");

  var store = loadStore();
  var state = blankState();
  var speechToken = 0;
  var voices = [];
  var uiTimer = null;
  var rec = null;
  var recChunks = [];
  var recStream = null;

  function blankState() {
    return {
      view: "home",
      audioLock: false,
      speechFailed: false,
      timing: null,
      endsAt: null,
      timeUpHandled: false,
      resultsFilter: "all",
      feedback: null
    };
  }

  function freshStore() {
    return { v: 1, attempts: [], current: null, review: { skills: {} } };
  }

  function loadStore() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return freshStore();
      var data = JSON.parse(raw);
      if (!data || data.v !== 1) return freshStore();
      data.attempts = data.attempts || [];
      data.review = data.review || { skills: {} };
      data.review.skills = data.review.skills || {};
      return data;
    } catch (err) {
      return freshStore();
    }
  }

  function saveStore() {
    try {
      localStorage.setItem(KEY, JSON.stringify(store));
    } catch (err) {
      var note = document.getElementById("save-note");
      if (note) note.textContent = "This browser could not save more progress (storage is full).";
    }
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function el(tag, attrs, kids) {
    var node = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      if (k === "class") node.className = attrs[k];
      else if (attrs[k] != null) node.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (kid) {
      if (kid == null || kid === false) return;
      node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    });
    return node;
  }

  function fmtTime(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function fmtWhen(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    } catch (err) {
      return iso;
    }
  }

  function wordCount(text) {
    var parts = String(text || "").trim().match(/\S+/g);
    return parts ? parts.length : 0;
  }

  function findTest(id) {
    var i;
    for (i = 0; i < DATA.itp.length; i++) if (DATA.itp[i].id === id) return { format: "itp", test: DATA.itp[i] };
    for (i = 0; i < DATA.ibt.length; i++) if (DATA.ibt[i].id === id) return { format: "ibt", test: DATA.ibt[i] };
    return null;
  }

  function skillState(skill) {
    if (!store.review.skills[skill]) {
      store.review.skills[skill] = { misses: 0, streak: 0, retired: false, used: [] };
    }
    return store.review.skills[skill];
  }

  function scriptText(clips) {
    if (!clips) return "";
    return clips.map(function (c) {
      var name = { N: "Narrator", M: "Man", W: "Woman", M2: "Man 2", W2: "Woman 2" }[c.who] || c.who;
      return name + ": " + c.text;
    }).join("\n");
  }

  function prepITP(test) {
    var listening = [];
    var lastPart = "";
    test.listening.forEach(function (entry) {
      if (entry.questions) {
        entry.questions.forEach(function (q, i) {
          var item = {
            id: q.id, section: "listening", part: entry.part, skill: q.skill, qtype: q.skill,
            stem: q.stem, choices: q.choices, answer: q.answer, explanation: q.explanation,
            groupId: entry.id, playFirst: i === 0 ? entry.clips : null,
            clips: [{ who: "N", text: q.stem }],
            script: entry.clips
          };
          item.partStart = item.part !== lastPart;
          lastPart = item.part;
          listening.push(item);
        });
      } else {
        var itemA = {
          id: entry.id, section: "listening", part: entry.part, skill: entry.skill, qtype: entry.skill,
          stem: entry.stem, choices: entry.choices, answer: entry.answer, explanation: entry.explanation,
          clips: entry.clips, script: entry.clips, playFirst: null, groupId: null
        };
        itemA.partStart = itemA.part !== lastPart;
        lastPart = itemA.part;
        listening.push(itemA);
      }
    });
    var structure = test.structure.map(function (s) {
      return {
        id: s.id, section: "structure", kind: s.kind, skill: s.skill,
        qtype: s.kind === "error" ? "error-identification" : "sentence-completion",
        sentence: s.sentence, segments: s.segments, choices: s.choices,
        answer: s.answer, explanation: s.explanation
      };
    });
    var reading = test.reading.questions.map(function (q) {
      var passage = null;
      test.reading.passages.forEach(function (p) { if (p.id === q.passageId) passage = p; });
      return {
        id: q.id, section: "reading", skill: q.skill, qtype: q.skill,
        stem: q.stem, choices: q.choices, answer: q.answer, explanation: q.explanation,
        passage: passage
      };
    });
    return [
      { key: "listening", name: "Listening Comprehension", minutes: 35, count: 50, items: listening },
      { key: "structure", name: "Structure and Written Expression", minutes: 25, count: 40, items: structure },
      { key: "reading", name: "Reading Comprehension", minutes: 55, count: 50, items: reading }
    ];
  }

  function expandBlocks(blocks) {
    var steps = [];
    (blocks || []).forEach(function (block) {
      if (block.type === "ctw" || block.type === "choose" || block.type === "build") {
        steps.push(block);
        return;
      }
      if (!block.questions) return;
      block.questions.forEach(function (q, i) {
        steps.push({
          type: block.type === "dialog" ? "dialog-q" : block.type + "-q",
          id: q.id, parent: block, q: q, qIndex: i, first: i === 0
        });
      });
    });
    return steps;
  }

  function ctwMatch(typed, show, answer) {
    var t = String(typed || "").trim().toLowerCase();
    if (!t) return false;
    return t === String(answer).toLowerCase() || t === String(show + answer).toLowerCase();
  }

  function gradeAtom(section, skill, id, ok, prompt, your, correctText, explanation, script) {
    return {
      section: section, skill: skill, id: id, ok: ok, prompt: prompt,
      your: your, correctText: correctText, explanation: explanation, script: script || ""
    };
  }

  function gradeMCQ(section, item, answers) {
    var your = answers[item.id];
    var ok = your === item.answer;
    var yourText = your == null ? "(blank)" : (item.choices[your] || "(blank)");
    return gradeAtom(section, item.skill, item.id, ok, item.stem || item.sentence, yourText, item.choices[item.answer], item.explanation, scriptText(item.script || item.clips));
  }

  function collectITPAtoms(test, answers) {
    var atoms = [];
    prepITP(test).forEach(function (sec) {
      sec.items.forEach(function (item) {
        if (item.kind === "error") {
          var your = answers[item.id];
          var ok = your === item.answer;
          atoms.push(gradeAtom("structure", item.skill, item.id, ok, "Find the error.", your || "(blank)", item.answer, item.explanation, ""));
        } else {
          atoms.push(gradeMCQ(item.section, item, answers));
        }
      });
    });
    return atoms;
  }

  function atomsForIBTPath(test, route, answers, ratings) {
    var atoms = [];
    function take(section, blocks) {
      expandBlocks(blocks).forEach(function (step) {
        if (step.type === "ctw") {
          var bag = answers[step.id] || {};
          step.pieces.forEach(function (p) {
            if (p.type !== "gap") return;
            var ok = ctwMatch(bag[p.id], p.show, p.answer);
            atoms.push(gradeAtom(section, "vocabulary", p.id, ok, p.show + "___", bag[p.id] || "(blank)", p.answer, p.explanation, ""));
          });
        } else if (step.type === "choose") {
          atoms.push(gradeMCQ(section, {
            id: step.id, skill: step.skill, stem: "Choose the best response.",
            choices: step.choices, answer: step.answer, explanation: step.explanation,
            script: [{ who: step.who, text: step.text }]
          }, answers));
        } else if (step.type === "build") {
          var built = answers[step.id] || [];
          var okb = built.length === step.answer.length && step.answer.every(function (w, i) { return built[i] === w; });
          var full = (step.before ? step.before + " " : "") + step.answer.join(" ") + (step.after ? " " + step.after : "");
          atoms.push(gradeAtom(section, step.skill, step.id, okb, step.lead, built.join(" ") || "(blank)", full.trim(), step.explanation, ""));
        } else if (step.q) {
          var parentScript = step.parent && step.parent.clips ? step.parent.clips : null;
          atoms.push(gradeMCQ(section, {
            id: step.q.id, skill: step.q.skill, stem: step.q.stem, choices: step.q.choices,
            answer: step.q.answer, explanation: step.q.explanation, script: parentScript
          }, answers));
        }
      });
    }
    take("reading", test.reading.router);
    take("reading", test.reading[route.reading]);
    take("listening", test.listening.router);
    take("listening", test.listening[route.listening]);
    take("writing", test.writing.sentences);
    var emailScore = Number(ratings[test.writing.email.id] || 0);
    var discScore = Number(ratings[test.writing.discussion.id] || 0);
    atoms.push(gradeAtom("writing", "write-email", test.writing.email.id, true, "Write an Email", String(emailScore), "self-rated 0–5", "Self-rated. The model answer is below.", ""));
    atoms.push(gradeAtom("writing", "academic-discussion", test.writing.discussion.id, true, "Academic Discussion", String(discScore), "self-rated 0–5", "Self-rated. The model answer is below.", ""));
    test.speaking.repeat.sentences.forEach(function (s) {
      atoms.push(gradeAtom("speaking", "listen-repeat", s.id, true, s.text, String(ratings[s.id] || 0), "self-rated 0–5", "Self-rated against the sentence you repeated.", ""));
    });
    test.speaking.interview.questions.forEach(function (q) {
      atoms.push(gradeAtom("speaking", "interview", q.id, true, q.text, String(ratings[q.id] || 0), "self-rated 0–5", "Self-rated. A model answer is on the results page.", ""));
    });
    atoms._email = emailScore;
    atoms._disc = discScore;
    return atoms;
  }

  function tallyFrom(atoms, skipSkills) {
    var map = {};
    atoms.forEach(function (a) {
      if (skipSkills && skipSkills[a.skill]) return;
      var k = a.section + "|" + a.skill;
      if (!map[k]) map[k] = { section: a.section, skill: a.skill, correct: 0, total: 0 };
      map[k].total += 1;
      if (a.ok) map[k].correct += 1;
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  function noteMisses(atoms, objectiveSkillsOnly) {
    atoms.forEach(function (a) {
      if (objectiveSkillsOnly && objectiveSkillsOnly[a.skill]) return;
      if (a.ok) return;
      var st = skillState(a.skill);
      st.misses += 1;
      st.streak = 0;
      st.retired = false;
    });
  }

  function finishedAttempts(testId) {
    return store.attempts.filter(function (a) { return a.testId === testId; });
  }

  function bestITP(attempts) {
    var best = null;
    attempts.forEach(function (a) {
      if (!a.scores || a.scores.total == null) return;
      if (!best || a.scores.total > best.scores.total) best = a;
    });
    return best;
  }

  function bestIBT(attempts) {
    var best = null;
    attempts.forEach(function (a) {
      if (!a.scores || a.scores.overall == null) return;
      if (!best || a.scores.overall > best.scores.overall || (a.scores.overall === best.scores.overall && a.scores.summed30 > best.scores.summed30)) best = a;
    });
    return best;
  }

  /* ---------- speech / recorded audio ---------- */

  var recAudio = null;
  var recAudioUnlocked = false;
  var recUnlockPending = false;
  var recActive = false;
  var recBlobUrl = null;
  var SILENT_WAV = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAAGAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

  function ensureRecAudio() {
    if (!recAudio) {
      recAudio = new Audio();
      recAudio.setAttribute("playsinline", "true");
      recAudio.setAttribute("webkit-playsinline", "true");
      recAudio.preload = "auto";
    }
    return recAudio;
  }

  function onSilentSrc(a) {
    return !!a && a.getAttribute("src") === SILENT_WAV;
  }

  /* iOS needs one user-gesture play() on the shared element. This runs at most once,
     never while a recorded clip is active, and never pauses or clears a real clip. */
  function unlockAudio() {
    if (recAudioUnlocked || recUnlockPending || recActive) return;
    var a = ensureRecAudio();
    if (a.getAttribute("src") && !onSilentSrc(a)) return;
    try { if (window.speechSynthesis) speechSynthesis.resume(); } catch (err0) { /* ignore */ }
    recUnlockPending = true;
    try {
      a.muted = true;
      a.src = SILENT_WAV;
      var p = a.play();
      var settle = function (granted) {
        recUnlockPending = false;
        if (granted) recAudioUnlocked = true;
        if (onSilentSrc(a)) {
          try { a.pause(); a.removeAttribute("src"); } catch (err1) { /* ignore */ }
          a.muted = false;
        }
      };
      if (p && p.then) {
        p.then(function () { settle(true); }).catch(function (err) {
          /* AbortError means a real clip replaced the silent one, so the element is unlocked */
          settle(!!err && err.name === "AbortError");
        });
      } else settle(true);
    } catch (err2) {
      recUnlockPending = false;
      if (onSilentSrc(a)) a.muted = false;
    }
  }

  function revokeRecBlob() {
    if (!recBlobUrl) return;
    try { URL.revokeObjectURL(recBlobUrl); } catch (err) { /* ignore */ }
    recBlobUrl = null;
  }

  /* Called only by stopSpeech (new render, leaving the test, new clip). Answer taps never reach it. */
  function stopFile() {
    recActive = false;
    if (!recAudio) return;
    if (onSilentSrc(recAudio)) { revokeRecBlob(); return; }
    try {
      recAudio.onended = recAudio.onerror = recAudio.onpause = recAudio.onplaying = null;
      recAudio.pause();
      recAudio.removeAttribute("src");
      recAudio.load();
    } catch (err) { /* ignore */ }
    revokeRecBlob();
  }

  function audioUrl(testId, clipId) {
    return "audio/" + testId + "/" + clipId + ".mp3";
  }

  function b64UrlFor(mp3Url) {
    return mp3Url ? mp3Url.replace(/\.mp3(\?.*)?$/i, ".b64$1") : null;
  }

  function blobUrlFromB64(text) {
    var s = String(text || "").replace(/\s+/g, "");
    if (!s) throw new Error("empty b64");
    var bin = atob(s);
    var bytes = new Uint8Array(bin.length);
    var i;
    for (i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
  }

  /* kind: "mp3" | "b64" when a recorded file exists; null only when neither file exists */
  async function resolveSource(mp3Url, skipMp3) {
    if (!mp3Url) return null;
    if (!skipMp3) {
      try {
        var r1 = await fetch(mp3Url, { method: "GET", cache: "no-store" });
        if (r1 && r1.ok) return { url: mp3Url, kind: "mp3" };
      } catch (e1) { /* try b64 */ }
    }
    try {
      var r2 = await fetch(b64UrlFor(mp3Url), { method: "GET", cache: "no-store" });
      if (r2 && r2.ok) {
        var blobUrl = blobUrlFromB64(await r2.text());
        revokeRecBlob();
        recBlobUrl = blobUrl;
        return { url: blobUrl, kind: "b64" };
      }
    } catch (e2) { /* missing or undecodable */ }
    return null;
  }

  /* Resolves {state}: "ended" | "cancelled" | "failed" (never started) | "interrupted" (stopped after starting). */
  function playFile(url, token) {
    return new Promise(function (resolve) {
      if (token !== speechToken) return resolve({ state: "cancelled" });
      var a = ensureRecAudio();
      var done = false;
      var started = false;
      var resumed = false;
      var startWatch = null;
      function finish(state) {
        if (done) return;
        done = true;
        clearTimeout(startWatch);
        a.onended = a.onerror = a.onpause = a.onplaying = null;
        recActive = false;
        if (token !== speechToken) return resolve({ state: "cancelled" });
        resolve({ state: state });
      }
      recActive = true;
      a.muted = false;
      a.onplaying = function () { started = true; clearTimeout(startWatch); };
      a.onended = function () { finish("ended"); };
      a.onerror = function () { finish(started ? "interrupted" : "failed"); };
      a.onpause = function () {
        if (done || a.ended || token !== speechToken) return;
        if (started && !resumed) {
          resumed = true;
          var rp = a.play();
          if (rp && rp.catch) rp.catch(function () { finish("interrupted"); });
        } else if (started) finish("interrupted");
      };
      startWatch = setTimeout(function () { if (!started) finish("failed"); }, 20000);
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (err) { /* ignore */ }
      a.src = url;
      try {
        var p = a.play();
        if (p && p.catch) p.catch(function (err) {
          if (token !== speechToken) return finish("cancelled");
          if (err && err.name === "AbortError" && started) return;
          finish(started ? "interrupted" : "failed");
        });
      } catch (err2) {
        finish(started ? "interrupted" : "failed");
      }
    });
  }

  async function playFilesOrSpeak(files, token) {
    var ok = true;
    var i;
    for (i = 0; i < files.length; i++) {
      if (token !== speechToken) return false;
      var file = files[i];
      var handled = false;
      if (file.url) {
        var src = await resolveSource(file.url, false);
        if (token !== speechToken) return false;
        if (src) {
          handled = true;
          var res = await playFile(src.url, token);
          if (token !== speechToken || res.state === "cancelled") return false;
          if (res.state === "failed") {
            /* never started: retry once from the b64 blob (or re-decode it), no TTS */
            var again = await resolveSource(file.url, true);
            if (token !== speechToken) return false;
            res = again ? await playFile(again.url, token) : { state: "failed" };
            if (token !== speechToken || res.state === "cancelled") return false;
          }
          if (res.state !== "ended") ok = false;
        }
      }
      if (!handled) {
        var spoke = await speakClips(file.clips || [], token);
        if (token !== speechToken) return false;
        if (!spoke) ok = false;
      }
    }
    return ok;
  }

  function loadVoices() {
    if (!window.speechSynthesis) return;
    voices = speechSynthesis.getVoices() || [];
  }

  function pickVoice(who) {
    var gb = who === "M2" || who === "W2";
    var male = who === "M" || who === "M2";
    var pool = voices.filter(function (v) {
      var lang = (v.lang || "").toLowerCase();
      return gb ? lang.indexOf("en-gb") === 0 : lang.indexOf("en") === 0;
    });
    if (!pool.length) pool = voices.slice();
    var maleRe = /male|david|daniel|alex|fred|rishi|arthur|gordon|aaron/i;
    var femaleRe = /female|zira|samantha|victoria|karen|moira|serena|fiona|kathy|samantha/i;
    var found = pool.filter(function (v) {
      var name = v.name || "";
      if (male) return maleRe.test(name) && !/female/i.test(name);
      return femaleRe.test(name) || (!maleRe.test(name) && /en/i.test(v.lang || ""));
    });
    return (found[0] || pool[0] || null);
  }

  function voiceProfile(who) {
    var table = {
      N: { pitch: 1, rate: 0.96, lang: "en-US" },
      M: { pitch: 0.78, rate: 0.95, lang: "en-US" },
      W: { pitch: 1.22, rate: 0.97, lang: "en-US" },
      M2: { pitch: 0.7, rate: 0.92, lang: "en-GB" },
      W2: { pitch: 1.15, rate: 0.93, lang: "en-GB" }
    };
    return table[who] || table.N;
  }

  function stopSpeech() {
    speechToken += 1;
    stopFile();
    if (window.speechSynthesis) {
      try { speechSynthesis.cancel(); } catch (err) { /* ignore */ }
    }
  }

  function speakLine(who, text, token) {
    return new Promise(function (resolve) {
      if (token !== speechToken) return resolve(false);
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== "function") return resolve(false);
      var profile = voiceProfile(who);
      var u = new SpeechSynthesisUtterance(text);
      u.pitch = profile.pitch;
      u.rate = profile.rate;
      u.lang = profile.lang;
      var voice = pickVoice(who);
      if (voice) u.voice = voice;
      var done = false;
      var words = text.trim().split(/\s+/).length;
      var watchdog = setTimeout(finish, Math.max(1400, words * 460 + 700));
      function finish(ok) {
        if (done) return;
        done = true;
        clearTimeout(watchdog);
        resolve(ok !== false);
      }
      u.onend = function () { finish(true); };
      u.onerror = function () { finish(false); };
      try {
        speechSynthesis.resume();
        speechSynthesis.speak(u);
      } catch (err) {
        finish(false);
      }
    });
  }

  function splitLines(text) {
    var parts = String(text).match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);
    var bits = (parts || [text]).map(function (s) { return s.trim(); }).filter(Boolean);
    return bits.length ? bits : [text];
  }

  async function speakClips(clips, token) {
    if (token == null) token = speechToken;
    if (!clips || !clips.length) return true;
    if (!window.speechSynthesis) return false;
    var ok = true;
    for (var i = 0; i < clips.length; i++) {
      if (token !== speechToken) return false;
      var bits = splitLines(clips[i].text);
      for (var b = 0; b < bits.length; b++) {
        if (token !== speechToken) return false;
        var spoke = await speakLine(clips[i].who, bits[b], token);
        if (!spoke) ok = false;
      }
    }
    return ok;
  }

  /* ---------- recording ---------- */

  function preferredMime() {
    if (typeof MediaRecorder === "undefined") return "";
    var types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
    for (var i = 0; i < types.length; i++) {
      if (MediaRecorder.isTypeSupported(types[i])) return types[i];
    }
    return "";
  }

  function stopRecorder() {
    try {
      if (rec && rec.state === "recording") rec.stop();
    } catch (err) { /* ignore */ }
  }

  function startRecorder() {
    recChunks = [];
    var resolveBlob;
    var stopped = new Promise(function (resolve) { resolveBlob = resolve; });
    return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      recStream = stream;
      var mime = preferredMime();
      rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      rec.ondataavailable = function (e) { if (e.data && e.data.size) recChunks.push(e.data); };
      rec.onstop = function () {
        if (recStream) recStream.getTracks().forEach(function (t) { t.stop(); });
        var blob = new Blob(recChunks, { type: (rec && rec.mimeType) || mime || "audio/webm" });
        resolveBlob(blob);
      };
      rec.start();
      if (state.stopRequested) {
        try { rec.stop(); } catch (err) { resolveBlob(null); }
      }
      return stopped;
    });
  }

  function idbOpen() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) return reject(new Error("no idb"));
      var req = indexedDB.open("toefl-practice", 1);
      req.onupgradeneeded = function () { req.result.createObjectStore("audio"); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function idbPut(key, blob) {
    return idbOpen().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction("audio", "readwrite");
        tx.objectStore("audio").put(blob, key);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      });
    }).catch(function () { return false; });
  }

  function idbGet(key) {
    return idbOpen().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction("audio", "readonly");
        var req = tx.objectStore("audio").get(key);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { resolve(null); };
      });
    }).catch(function () { return null; });
  }

  /* ---------- timer ---------- */

  function startClock() {
    if (uiTimer) return;
    uiTimer = setInterval(function () {
      var node = document.getElementById("timer");
      if (!node || !state.endsAt || !state.timing) return;
      var left = state.endsAt - Date.now();
      node.textContent = fmtTime(left);
      node.className = "timer" + (left <= 60000 ? " danger" : left <= 300000 ? " warn" : "");
      if (left <= 0 && !state.timeUpHandled) {
        state.timeUpHandled = true;
        if (state.timing === "stage") onTimeUp();
        else if (state.timing === "speak") onSpeakTimeUp();
      }
    }, 250);
  }

  function setStageTimer(minutes) {
    state.timing = "stage";
    state.endsAt = Date.now() + minutes * 60 * 1000;
    state.timeUpHandled = false;
    persist();
  }

  function setSpeakTimer(seconds) {
    state.timing = "speak";
    state.endsAt = Date.now() + seconds * 1000;
    state.timeUpHandled = false;
  }

  function clearTimer() {
    state.timing = null;
    state.endsAt = null;
    state.timeUpHandled = false;
  }

  /* ---------- persistence of the live attempt ---------- */

  function pack() {
    if (!state.session) return null;
    var s = state.session;
    return {
      testId: s.testId,
      format: s.format,
      attemptId: s.attemptId,
      startedAt: s.startedAt,
      view: state.view,
      stage: s.stage,
      sectionIndex: s.sectionIndex,
      itemIndex: s.itemIndex,
      answers: s.answers,
      played: s.played,
      route: s.route,
      writing: s.writing,
      ratings: s.ratings,
      speak: s.speak,
      endsAt: state.endsAt,
      timing: state.timing,
      reviewQueue: state.reviewQueue || null,
      reviewIndex: state.reviewIndex || 0
    };
  }

  function persist() {
    if (state.view === "home" || state.view === "results" || state.view === "mistakes" || state.view === "breakdown") {
      if (state.view !== "mistakes") store.current = state.session ? pack() : store.current;
    } else if (state.session) {
      store.current = pack();
    }
    if (state.view === "mistakes" && state.reviewQueue) {
      store.reviewSession = { queue: state.reviewQueue, index: state.reviewIndex || 0 };
    }
    saveStore();
  }

  /* ---------- rendering ---------- */

  function render() {
    stopSpeech();
    var speakingNow = state.session && state.session.speak && state.session.speak.phase === "respond";
    if (!speakingNow) stopRecorder();
    app.replaceChildren();
    if (state.view === "home") renderHome();
    else if (state.view === "intro") renderIntro();
    else if (state.view === "exam") renderExam();
    else if (state.view === "grid") renderGrid();
    else if (state.view === "between") renderBetween();
    else if (state.view === "speak") renderSpeak();
    else if (state.view === "rate") renderRate();
    else if (state.view === "results") renderResults();
    else if (state.view === "mistakes") renderMistakes();
    else if (state.view === "breakdown") renderBreakdown();
    startClock();
  }

  function shell(title, sub, body, footerKids, timed) {
    var topKids = [el("h1", {}, [title, sub ? el("span", { class: "sub" }, [sub]) : null])];
    if (timed) topKids.push(el("div", { id: "timer", class: "timer" }, [state.endsAt ? fmtTime(state.endsAt - Date.now()) : "—"]));
    var root = el("div", { class: "exam", "data-view": state.view }, [
      el("div", { class: "top" }, topKids),
      el("div", { class: "progress-thin" }, [el("span", { id: "pbar", style: "width:" + progressWidth() })]),
      el("div", { class: "exam-body", id: "exam-body" }, body),
      footerKids ? el("div", { class: "footer" }, footerKids) : null
    ]);
    app.append(root);
  }

  function progressWidth() {
    var p = progressPair();
    if (!p.total) return "0%";
    return Math.round((p.index / p.total) * 100) + "%";
  }

  function progressPair() {
    if (!state.session) return { index: 0, total: 0 };
    var s = state.session;
    if (s.format === "itp" && state.view === "exam") {
      var sec = prepITP(currentTest())[s.sectionIndex];
      return { index: s.itemIndex, total: sec.items.length };
    }
    if (s.format === "ibt" && state.view === "exam") {
      var steps = currentSteps();
      return { index: s.itemIndex, total: steps.length };
    }
    return { index: 0, total: 0 };
  }

  function currentTest() {
    var found = findTest(state.session.testId);
    return found ? found.test : null;
  }

  function btn(label, act, extra) {
    var attrs = { class: "btn" + (extra && extra.secondary ? " secondary" : "") + (extra && extra.block ? " block" : ""), "data-act": act };
    if (extra && extra.id) attrs.id = extra.id;
    if (extra && extra.disabled) attrs.disabled = "disabled";
    return el("button", attrs, [label]);
  }

  function renderHome() {
    var anyFinished = store.attempts.length > 0;
    var root = el("div", { class: "shell", "data-view": "home" });
    root.append(el("div", { class: "home-head" }, [
      el("div", { class: "kicker" }, ["Independent practice"]),
      el("h2", {}, ["TOEFL Practice"]),
      el("p", {}, ["Five TOEFL ITP Level 1 forms and five TOEFL iBT forms. Every item was written for this page. Scores are estimates and stay in this browser."]),
      el("p", { class: "fine" }, ["TOEFL and TOEFL iBT are registered trademarks of ETS. This page is not affiliated with, endorsed by, or approved by ETS. Nothing here is an official test item or an official score."]),
      el("p", { id: "save-note", class: "fine" }, [""])
    ]));
    if (store.current && store.current.testId) {
      var found = findTest(store.current.testId);
      root.append(el("div", { class: "note" }, [
        "An attempt is still open" + (found ? " (" + found.test.name + ")." : "."),
        " ",
        el("button", { class: "btn", "data-act": "resume" }, ["Resume"]),
        " ",
        el("button", { class: "btn secondary", "data-act": "discard" }, ["Discard"])
      ]));
    }
    root.append(el("h3", {}, ["TOEFL ITP Level 1"]));
    root.append(el("p", { class: "muted" }, ["140 questions with four choices. About 115 minutes and no break. Listening 35 minutes (played once), Structure and Written Expression 25 minutes, Reading 55 minutes. You cannot return to a section after it ends. Scaled scores are estimated on the published 310–677 range."]));
    var grid = el("div", { class: "grid tests" });
    DATA.itp.forEach(function (test) { grid.append(testCard(test, "itp")); });
    root.append(grid);
    if (anyFinished) root.append(reviewCard());

    root.append(el("h3", {}, ["TOEFL iBT"]));
    root.append(el("p", { class: "muted" }, ["Format in use since 21 January 2026. Order: Reading, Listening, Writing, Speaking. No scheduled break. Reading and Listening are two-stage adaptive modules. Writing is Build a Sentence, Write an Email, and Write for an Academic Discussion. Speaking is Listen and Repeat and Take an Interview. Bands are 1–6, with an estimated 0–120 equivalent."]));
    var grid2 = el("div", { class: "grid tests" });
    DATA.ibt.forEach(function (test) { grid2.append(testCard(test, "ibt")); });
    root.append(grid2);
    app.append(root);
  }

  function reviewCard() {
    return el("div", { class: "card" }, [
      el("h3", {}, ["Review Mistakes"]),
      el("p", { class: "muted" }, ["New questions for skills you missed on a finished mock. A skill leaves the queue after you answer two new questions of that skill correctly in a row."]),
      btn("Review Mistakes", "mistakes", { block: true }),
      el("div", { style: "height:8px" }),
      btn("Error breakdown", "breakdown", { secondary: true, block: true })
    ]);
  }

  function testCard(test, format) {
    var attempts = finishedAttempts(test.id);
    var latest = attempts[attempts.length - 1];
    var best = format === "itp" ? bestITP(attempts) : bestIBT(attempts);
    var live = store.current && store.current.testId === test.id;
    var pill = live ? "In progress" : attempts.length ? "Completed" : "Not started";
    var cls = "status" + (live ? " live" : attempts.length ? " done" : "");
    var kids = [
      el("div", { class: cls }, [pill]),
      el("h3", { style: "margin-top:8px" }, [test.name]),
      el("p", { class: "muted" }, [test.blurb || ""])
    ];
    if (attempts.length) {
      var scoreLine = el("div", { class: "scores" });
      if (format === "itp") {
        scoreLine.append(el("span", {}, ["Best ", el("strong", {}, [String(best.scores.total)]), " estimated"]));
        scoreLine.append(el("span", {}, ["Latest ", el("strong", {}, [String(latest.scores.total)]), " estimated"]));
      } else {
        scoreLine.append(el("span", {}, ["Best band ", el("strong", {}, [String(best.scores.overall)])]));
        scoreLine.append(el("span", {}, ["Latest band ", el("strong", {}, [String(latest.scores.overall)])]));
      }
      kids.push(scoreLine);
      var list = el("ul");
      attempts.slice().reverse().forEach(function (a) {
        var label = format === "itp" ? (a.scores.total + " estimated total") : ("band " + a.scores.overall);
        var li = el("li", {}, [
          fmtWhen(a.finishedAt) + " · " + label + " ",
          el("button", { class: "btn ghost", "data-act": "view-attempt", "data-id": a.id }, ["View"])
        ]);
        list.append(li);
      });
      kids.push(el("details", { class: "history" }, [el("summary", {}, ["Attempt history (" + attempts.length + ")"]), list]));
    }
    var actions = el("div", { class: "row-actions" });
    if (live) actions.append(btn("Resume", "resume"));
    else actions.append(el("button", { class: "btn", "data-act": "start", "data-id": test.id, "data-format": format }, [attempts.length ? "Retake" : "Start"]));
    kids.push(actions);
    return el("div", { class: "card" }, kids);
  }

  function renderIntro() {
    var s = state.session;
    var test = currentTest();
    var title = s.format === "itp" ? "ITP Level 1" : "TOEFL iBT";
    var body = [el("h2", {}, [test.name])];
    if (s.format === "itp") {
      var sec = prepITP(test)[s.sectionIndex];
      body.push(el("h3", {}, [sec.name]));
      if (sec.key === "listening") {
        body.push(el("p", {}, ["You will hear short conversations, longer conversations, and talks. Each recording is played once. You cannot go back to a listening question. The clock is 35 minutes for all 50 questions."]));
        body.push(el("p", {}, ["Part A has 30 short conversations. Part B has longer conversations. Part C has talks. Answer choices are on the screen. The script stays hidden until the results page."]));
      } else if (sec.key === "structure") {
        body.push(el("p", {}, ["40 questions, 25 minutes. Questions 1–15: choose the word or phrase that completes the sentence. Questions 16–40: each sentence has four underlined parts. Choose the one that is wrong."]));
        body.push(el("p", {}, ["You may move back and forth inside this section and use Review before you submit. You cannot return after the section ends."]));
      } else {
        body.push(el("p", {}, ["50 questions, 55 minutes, five passages. You may move back and forth inside Reading and use Review before you submit. You cannot return after the section ends."]));
      }
      body.push(el("p", { class: "note" }, ["There is no break between sections. Directions are untimed. The section clock starts when you begin."]));
    } else {
      body.push(introIBT(s.stage, test));
    }
    body.push(el("div", { style: "height:8px" }));
    body.push(btn("Check audio", "audio-check", { secondary: true }));
    body.push(el("p", { id: "audio-status", class: "fine" }, ["Play a short sample and confirm that two different voices are audible. On a phone, turn off silent mode."]));
    shell(title, test.name, body, [
      btn("Back to tests", "home", { secondary: true }),
      btn(s.format === "itp" ? "Begin section" : "Continue", "begin-intro", { id: "next" })
    ], false);
  }

  function introIBT(stage, test) {
    var wrap = el("div");
    if (stage === "read-dir") {
      wrap.append(el("h3", {}, ["Reading"]));
      wrap.append(el("p", {}, ["Reading comes first and is a two-stage adaptive section. Module 1 is 20 minutes. Module 2 is 10 minutes. You cannot return to Module 1 after it ends."]));
      wrap.append(el("p", {}, ["Tasks: Complete the Words, Read in Daily Life, and Read an Academic Passage. This practice form scores 35 Reading items (20 in Module 1 and 15 in Module 2), which is the scored path. Official forms may add unscored pretest items, which is why ETS lists about 50 Reading items and about 30 minutes."]));
      wrap.append(el("p", {}, ["In this practice form, 12 or more correct items out of 20 on Module 1 selects the upper Module 2. ETS does not publish the operational routing score."]));
    } else if (stage === "read-mid" || stage === "listen-mid") {
      wrap.append(el("h3", {}, ["Next module"]));
      wrap.append(el("p", {}, ["Your first module has been submitted. The next module is ready. You cannot go back."]));
    } else if (stage === "listen-dir") {
      wrap.append(el("h3", {}, ["Listening"]));
      wrap.append(el("p", {}, ["Listening is two-stage adaptive. Module 1 is 18 minutes. The upper Module 2 is 11 minutes and the lower Module 2 is 7 minutes. Each clip is played once."]));
      wrap.append(el("p", {}, ["Tasks: Listen and Choose a Response, Listen to a Conversation, Listen to an Announcement, and Listen to an Academic Talk. This form uses the 35 scored items. Official forms may add unscored items, which is why ETS lists about 47 items and about 29 minutes."]));
      wrap.append(el("p", {}, ["The same 12-out-of-20 practice route used in Reading selects the upper listening module."]));
    } else if (stage === "write-dir") {
      wrap.append(el("h3", {}, ["Writing"]));
      wrap.append(el("p", {}, ["Writing is the same for every test taker. Build a Sentence is 10 items and 6 minutes. Write an Email is 7 minutes. Write for an Academic Discussion is 10 minutes. The section total is 23 minutes, matching the ETS base time."]));
      wrap.append(el("p", {}, ["Build a Sentence is scored automatically. You will self-rate the email and the discussion with a rubric after Speaking. Model answers appear on the results page."]));
    } else if (stage === "speak-dir") {
      wrap.append(el("h3", {}, ["Speaking"]));
      wrap.append(el("p", {}, ["Speaking has two tasks and about 8 minutes of response time. Listen and Repeat: seven sentences in one scenario, played once, then 8, 10, or 12 seconds to repeat, depending on length. Take an Interview: four questions. Each question is played once, followed by 15 seconds of preparation and 45 seconds to respond."]));
      wrap.append(el("p", {}, ["ETS describes the interview as 45 seconds to answer and does not list a separate preparation clock. The 15-second preparation timer is extra practice time. There is no integrated read-listen-speak task in this format."]));
      wrap.append(el("p", {}, ["Allow the microphone when asked. You can play back each recording before you continue. You will self-rate every response before the score is estimated."]));
    }
    return wrap;
  }

  function renderExam() {
    var s = state.session;
    if (s.format === "itp") renderITPExam();
    else renderIBTExam();
    if (state.pendingAudio) {
      var clips = state.pendingAudio;
      state.pendingAudio = null;
      playPending(clips);
    }
  }

  function renderITPExam() {
    var s = state.session;
    var test = currentTest();
    var sec = prepITP(test)[s.sectionIndex];
    var item = sec.items[s.itemIndex];
    var body = [];
    body.push(el("div", { class: "fine" }, ["Question " + (s.itemIndex + 1) + " of " + sec.items.length]));
    if (item.partStart) {
      var banner = {
        A: "Part A. Short conversations. Each conversation and question is played once.",
        B: "Part B. Longer conversations. The conversation is played once, then each question is played once.",
        C: "Part C. Talks. Each talk is played once, then each question is played once."
      }[item.part];
      if (banner) body.push(el("div", { class: "banner" }, [banner]));
    }
    if (item.section === "listening") body.push(listenBox());
    if (item.section === "reading" && item.passage) {
      var prev = s.itemIndex > 0 ? sec.items[s.itemIndex - 1] : null;
      var passageNo = 1;
      var seen = {};
      sec.items.forEach(function (it) {
        if (it.passage && !seen[it.passage.id]) {
          seen[it.passage.id] = Object.keys(seen).length + 1;
        }
      });
      passageNo = seen[item.passage.id];
      var same = prev && prev.passage && prev.passage.id === item.passage.id;
      body.push(el("div", { class: "split" }, [
        passageNode(item.passage, passageNo, same),
        el("div", { class: "qside" }, questionKids(item))
      ]));
    } else {
      questionKids(item).forEach(function (n) { body.push(n); });
    }
    if (state.speechFailed) {
      body.push(el("div", { class: "note" }, ["Audio did not play. You can reveal the script for this item and continue."]));
      body.push(btn("Show script for this item", "reveal-script", { secondary: true }));
      if (state.revealed) body.push(el("div", { class: "script" }, [state.revealed]));
    }
    var last = s.itemIndex === sec.items.length - 1;
    var footer = [];
    if (sec.key !== "listening") footer.push(btn("Review", "open-grid", { secondary: true }));
    if (sec.key !== "listening") footer.push(btn("Back", "back", { secondary: true, disabled: s.itemIndex === 0 }));
    var nextLabel = sec.key === "listening" ? (last ? "End section" : "Next") : (last ? "Review section" : "Next");
    footer.push(btn(nextLabel, "next", { id: "next", disabled: needsAudio(item) && !alreadyPlayed(item) }));
    shell(sec.name, test.name, body, footer, true);
    queueAudio(item);
  }

  function needsAudio(item) {
    return item && item.section === "listening";
  }

  function alreadyPlayed(item) {
    if (!item) return true;
    if (item.playFirst && !state.session.played[item.groupId]) return false;
    if (!state.session.played[item.id]) return false;
    return true;
  }

  function queueAudio(item) {
    if (!needsAudio(item) || alreadyPlayed(item)) {
      state.audioLock = false;
      return;
    }
    var test = currentTest();
    var testId = test && test.id;
    var files = [];
    var clips = [];
    if (item.playFirst && !state.session.played[item.groupId]) {
      files.push({ url: testId ? audioUrl(testId, item.groupId) : null, clips: item.playFirst.slice() });
      clips = clips.concat(item.playFirst);
    }
    if (!state.session.played[item.id]) {
      var clipId = item.groupId ? item.id + "-stem" : item.id;
      files.push({ url: testId ? audioUrl(testId, clipId) : null, clips: (item.clips || []).slice() });
      clips = clips.concat(item.clips || []);
    }
    state.audioLock = true;
    state.pendingAudio = { item: item, clips: clips, files: files };
  }

  async function playPending(pending) {
    var pulse = document.querySelector(".pulse");
    if (pulse) pulse.classList.add("on");
    var status = document.getElementById("listen-status");
    if (status) status.textContent = "Playing. This recording will not be repeated.";
    state.speechFailed = false;
    var token = speechToken;
    var ok;
    if (pending.files && pending.files.length) ok = await playFilesOrSpeak(pending.files, token);
    else ok = await speakClips(pending.clips || [], token);
    if (!document.body.contains(pulse)) return;
    if (pulse) pulse.classList.remove("on");
    if (!ok) {
      state.speechFailed = true;
      state.audioLock = false;
      if (pending.item.playFirst) state.session.played[pending.item.groupId] = true;
      state.session.played[pending.item.id] = true;
      persist();
      render();
      return;
    }
    if (pending.item.playFirst) state.session.played[pending.item.groupId] = true;
    state.session.played[pending.item.id] = true;
    state.audioLock = false;
    persist();
    var next = document.getElementById("next");
    if (next) next.disabled = false;
    if (status) status.textContent = "Recording finished. Choose an answer. Replay is not available.";
  }

  function listenBox() {
    return el("div", { class: "listen-panel" }, [
      el("div", { class: "pulse on" }),
      el("div", {}, [el("strong", {}, ["Listen"]), el("div", { id: "listen-status", class: "fine" }, ["The clip plays once."])])
    ]);
  }

  function passageNode(passage, number, same) {
    var node = el("div", { class: "passage", id: "passage" });
    node.append(el("div", { class: "fine" }, ["Passage " + number + " of 5"]));
    node.append(el("h3", {}, [passage.title]));
    passage.paragraphs.forEach(function (para) { node.append(el("p", {}, [para])); });
    if (same && state.passageScroll) node.scrollTop = state.passageScroll;
    return node;
  }

  function questionKids(item) {
    var kids = [];
    if (item.kind === "error") {
      kids.push(el("p", { class: "stem" }, ["Which underlined part must be changed for the sentence to be correct?"]));
      kids.push(errorSentence(item));
    } else if (item.kind === "completion" || item.sentence) {
      kids.push(el("p", { class: "stem" }, [item.sentence]));
      kids.push(choiceList(item.choices, state.session.answers[item.id]));
    } else {
      kids.push(el("p", { class: "stem" }, [item.stem]));
      kids.push(choiceList(item.choices, state.session.answers[item.id]));
    }
    return kids;
  }

  function choiceList(choices, selected) {
    var box = el("div", { class: "choices" });
    choices.forEach(function (text, i) {
      var cls = "choice" + (selected === i ? " selected" : "");
      box.append(el("button", { class: cls, "data-act": "choice", "data-choice": String(i) }, [
        el("span", { class: "letter" }, [LETTERS[i]]),
        el("span", {}, [text])
      ]));
    });
    return box;
  }

  function errorSentence(item) {
    var node = el("div", { class: "sentence" });
    var selected = state.session.answers[item.id];
    item.segments.forEach(function (seg) {
      if (!seg.mark) {
        node.append(document.createTextNode(seg.text));
        return;
      }
      var cls = "mark" + (selected === seg.mark ? " selected" : "");
      node.append(el("span", { class: cls, "data-act": "mark", "data-mark": seg.mark }, [
        el("span", { class: "tag" }, [seg.mark]),
        seg.text
      ]));
    });
    return node;
  }

  function renderGrid() {
    var s = state.session;
    var sec = prepITP(currentTest())[s.sectionIndex];
    var box = el("div", { class: "grid-q" });
    sec.items.forEach(function (item, i) {
      var answered = s.answers[item.id] != null && s.answers[item.id] !== "";
      var cls = "qbtn" + (answered ? " on" : " miss") + (i === s.itemIndex ? " cur" : "");
      box.append(el("button", { class: cls, "data-act": "jump", "data-index": String(i) }, [String(i + 1)]));
    });
    var unanswered = sec.items.filter(function (item) { return s.answers[item.id] == null || s.answers[item.id] === ""; }).length;
    shell(sec.name, "Review", [
      el("h2", {}, ["Review"]),
      el("p", {}, [unanswered ? (unanswered + " unanswered.") : "Every question has an answer."]),
      el("p", { class: "fine" }, ["Shaded numbers have an answer. Choose a number to return to that question."]),
      box
    ], [btn("Return to question", "close-grid", { secondary: true }), btn("Submit section", "submit-section")], true);
  }

  function renderBetween() {
    var s = state.session;
    var doneName = s.format === "itp" ? prepITP(currentTest())[s.sectionIndex - 1].name : "This module";
    shell("Section complete", currentTest().name, [
      el("h2", {}, [doneName + " is submitted."]),
      el("p", {}, ["There is no break. You cannot return to that section."]),
      el("p", {}, ["When you are ready, continue. The next clock starts after a short direction page."])
    ], [btn("Continue", "continue-between")], false);
  }

  function currentSteps() {
    var test = currentTest();
    var stage = state.session.stage;
    var route = state.session.route || { reading: "lower", listening: "lower" };
    if (stage === "read-router") return expandBlocks(test.reading.router);
    if (stage === "read-mod") return expandBlocks(test.reading[route.reading]);
    if (stage === "listen-router") return expandBlocks(test.listening.router);
    if (stage === "listen-mod") return expandBlocks(test.listening[route.listening]);
    if (stage === "build") return test.writing.sentences;
    return [];
  }

  function stageMeta(stage) {
    var route = (state.session && state.session.route) || { listening: "lower" };
    var table = {
      "read-router": { name: "Reading · Module 1", minutes: 20 },
      "read-mod": { name: "Reading · Module 2", minutes: 10 },
      "listen-router": { name: "Listening · Module 1", minutes: 18 },
      "listen-mod": { name: "Listening · Module 2", minutes: route.listening === "upper" ? 11 : 7 },
      "build": { name: "Writing · Build a Sentence", minutes: 6 },
      "email": { name: "Writing · Write an Email", minutes: 7 },
      "discussion": { name: "Writing · Academic Discussion", minutes: 10 }
    };
    return table[stage];
  }

  function renderIBTExam() {
    var s = state.session;
    var stage = s.stage;
    if (stage === "email" || stage === "discussion") {
      renderWritingTask(stage);
      return;
    }
    var steps = currentSteps();
    var step = steps[s.itemIndex];
    var meta = stageMeta(stage);
    var body = [el("div", { class: "fine" }, ["Task " + (s.itemIndex + 1) + " of " + steps.length])];
    if (step.type === "choose" || step.type === "dialog-q") body.push(listenBox());
    if (step.type === "ctw") body.push(renderCTW(step));
    else if (step.type === "choose") {
      body.push(el("p", { class: "stem" }, ["Choose the best response."]));
      body.push(choiceList(step.choices, s.answers[step.id]));
    } else if (step.type === "build") body.push(renderBuild(step));
    else if (step.type === "daily-q" || step.type === "academic-q") {
      body.push(el("div", { class: "split" }, [
        stimulusNode(step),
        el("div", { class: "qside" }, [
          el("p", { class: "stem" }, [step.q.stem]),
          choiceList(step.q.choices, s.answers[step.q.id])
        ])
      ]));
    } else if (step.type === "dialog-q") {
      body.push(el("p", { class: "stem" }, [step.q.stem]));
      body.push(choiceList(step.q.choices, s.answers[step.q.id]));
    }
    if (state.speechFailed) {
      body.push(el("div", { class: "note" }, ["Audio did not play."]));
      body.push(btn("Show script for this item", "reveal-script", { secondary: true }));
      if (state.revealed) body.push(el("div", { class: "script" }, [state.revealed]));
    }
    var last = s.itemIndex === steps.length - 1;
    var audio = step.type === "choose" || step.type === "dialog-q";
    var footer = [];
    if (!audio && stage !== "listen-router" && stage !== "listen-mod") {
      footer.push(btn("Back", "back", { secondary: true, disabled: s.itemIndex === 0 }));
    }
    footer.push(btn(last ? "Submit module" : "Next", "next", { id: "next", disabled: audio && !ibtPlayed(step) }));
    shell(meta.name, currentTest().name, body, footer, true);
    queueIBTAudio(step);
  }

  function ibtPlayed(step) {
    if (step.type === "choose") return !!state.session.played[step.id];
    if (step.type === "dialog-q") {
      if (step.first && !state.session.played[step.parent.id]) return false;
      return !!state.session.played[step.id];
    }
    return true;
  }

  function queueIBTAudio(step) {
    var test = currentTest();
    var testId = test && test.id;
    var files = [];
    var clips = [];
    if (step.type === "choose" && !state.session.played[step.id]) {
      var one = [{ who: step.who, text: step.text }];
      files.push({ url: testId ? audioUrl(testId, step.id) : null, clips: one });
      clips = one;
    } else if (step.type === "dialog-q") {
      if (step.first && !state.session.played[step.parent.id]) {
        files.push({ url: testId ? audioUrl(testId, step.parent.id) : null, clips: step.parent.clips.slice() });
        clips = clips.concat(step.parent.clips);
      }
      if (!state.session.played[step.id]) {
        var stem = [{ who: "N", text: step.q.stem }];
        files.push({ url: testId ? audioUrl(testId, step.id + "-stem") : null, clips: stem });
        clips = clips.concat(stem);
      }
    }
    if (!clips.length) { state.audioLock = false; return; }
    state.audioLock = true;
    state.pendingAudio = { item: { id: step.id, groupId: step.parent && step.parent.id, playFirst: step.first ? true : null }, clips: clips, files: files, ibt: step };
  }

  function renderCTW(step) {
    var bag = state.session.answers[step.id] || {};
    var node = el("div", { class: "ctw" });
    node.append(el("p", { class: "lead" }, [step.lead]));
    var line = el("p");
    step.pieces.forEach(function (p) {
      if (p.type === "text") {
        line.append(document.createTextNode(p.value));
        return;
      }
      if (p.pre) line.append(document.createTextNode(p.pre));
      line.append(document.createTextNode(p.show));
      var input = el("input", { class: "blank", "data-gap": p.id, "data-parent": step.id, maxlength: "24", autocapitalize: "off", autocomplete: "off", spellcheck: "false", "aria-label": "Missing letters" });
      input.value = bag[p.id] || "";
      line.append(input);
      if (p.post) line.append(document.createTextNode(p.post));
      line.append(document.createTextNode(" "));
    });
    node.append(line);
    node.append(el("p", { class: "fine" }, ["Type only the missing letters. The first sentence is complete. Ten words are scored."]));
    return node;
  }

  function renderBuild(step) {
    var selected = state.session.answers[step.id] || [];
    var pool = step.chunks.slice();
    selected.forEach(function (text) {
      var idx = pool.indexOf(text);
      if (idx >= 0) pool.splice(idx, 1);
    });
    var node = el("div");
    node.append(el("p", { class: "stem" }, [step.lead]));
    node.append(el("p", { class: "fine" }, ["Make a grammatical reply. Tap a phrase to add it. Tap it in the sentence to remove it. Leave out any phrase that does not fit."]));
    var answer = el("div", { class: "answer-line", id: "build-answer" });
    answer.append(el("span", { class: "frame" }, [step.before ? step.before + " " : ""]));
    selected.forEach(function (text, i) {
      answer.append(el("button", { class: "chip", "data-act": "unbuild", "data-index": String(i) }, [text]));
      answer.append(document.createTextNode(" "));
    });
    if (step.after) answer.append(el("span", { class: "frame" }, [step.after]));
    node.append(answer);
    var bank = el("div", { class: "chips", id: "build-bank" });
    pool.forEach(function (text) {
      bank.append(el("button", { class: "chip", "data-act": "build", "data-text": text }, [text]));
    });
    node.append(bank);
    return node;
  }

  function stimulusNode(step) {
    var parent = step.parent;
    if (parent.type === "academic") {
      var node = el("div", { class: "passage" });
      node.append(el("h3", {}, [parent.title]));
      parent.paragraphs.forEach(function (p) { node.append(el("p", {}, [p])); });
      return node;
    }
    var doc = parent.blocks || {};
    var box = el("div", { class: "daily-doc" });
    if (doc.kicker || parent.genre) box.append(el("div", { class: "doc-kicker" }, [doc.kicker || parent.genre]));
    box.append(el("h3", {}, [parent.title || doc.heading || ""]));
    (doc.rows || []).forEach(function (row) {
      var kv = el("div", { class: "kv" });
      kv.append(el("b", {}, [row[0]]));
      kv.append(el("span", {}, [row[1]]));
      box.append(kv);
    });
    if (doc.body) box.append(el("p", {}, [doc.body]));
    if (doc.messages) {
      var msgs = el("div", { class: "messages" });
      doc.messages.forEach(function (m) {
        msgs.append(el("div", { class: "bubble" }, [el("b", {}, [m.from]), m.text]));
      });
      box.append(msgs);
    }
    return box;
  }

  function renderWritingTask(stage) {
    var test = currentTest();
    var task = stage === "email" ? test.writing.email : test.writing.discussion;
    var key = stage === "email" ? "email" : "discussion";
    var text = state.session.writing[key] || "";
    var body = [];
    if (stage === "email") {
      body.push(el("h2", {}, ["Write an Email"]));
      body.push(el("p", {}, [task.scenario]));
      var ul = el("ul");
      task.bullets.forEach(function (b) { ul.append(el("li", {}, [b])); });
      body.push(ul);
      body.push(el("div", { class: "email" }, [
        el("div", { class: "kv" }, [el("b", {}, ["To"]), el("span", {}, [task.to])]),
        el("div", { class: "kv" }, [el("b", {}, ["Subject"]), el("span", {}, [task.subject])])
      ]));
    } else {
      body.push(el("h2", {}, ["Write for an Academic Discussion"]));
      body.push(el("p", {}, ["Course: " + task.course]));
      body.push(el("div", { class: "posts" }, [
        el("div", {}, [el("strong", {}, [task.professor]), el("p", {}, [task.prompt])]),
        task.students.map(function (st) {
          return el("div", { class: "post" }, [el("strong", {}, [st.name]), el("p", {}, [st.text])]);
        })
      ]));
      body.push(el("p", {}, ["Write a post that states and supports your view in your own words. An effective response is at least 100 words."]));
    }
    var box = el("textarea", { id: "writing-box", "data-writing": key });
    box.value = text;
    body.push(box);
    body.push(el("div", { class: "count", id: "word-count" }, [wordCount(text) + " words"]));
    body.push(el("details", {}, [
      el("summary", {}, ["Rubric checklist"]),
      rubricNode(stage === "email" ? "email" : "discussion", null, task.id)
    ]));
    shell(stageMeta(stage).name, currentTest().name, body, [btn("Submit response", "submit-writing", { id: "next" })], true);
  }

  function rubricNode(kind, selected, rateId) {
    var rows = kind === "email" ? EMAIL_RUBRIC : kind === "discussion" ? DISCUSSION_RUBRIC : kind === "repeat" ? REPEAT_RUBRIC : INTERVIEW_RUBRIC;
    var box = el("div", { class: "rubric" });
    rows.forEach(function (row) {
      var cls = selected === row.score ? " selected" : "";
      var ul = el("ul");
      row.points.forEach(function (p) { ul.append(el("li", {}, [p])); });
      var label = el("label", { class: cls }, [
        el("input", { type: "radio", name: "rubric-" + kind + "-" + (rateId || ""), "data-act": "rate", "data-score": String(row.score), "data-rate-id": rateId || "" }),
        " " + row.score + " — " + row.title,
        ul
      ]);
      if (selected === row.score) label.querySelector("input").checked = true;
      box.append(label);
    });
    return box;
  }

  var EMAIL_RUBRIC = [
    { score: 5, title: "Fully successful", points: ["Covers every requested point with enough detail", "Tone and organization fit an email", "Grammar and word choice are consistently clear", "Only minor typos"] },
    { score: 4, title: "Generally successful", points: ["Covers the points clearly", "Mostly appropriate tone", "Few errors"] },
    { score: 3, title: "Partly successful", points: ["Does the task, but a point is thin or slightly unclear", "Noticeable grammar or word-choice errors"] },
    { score: 2, title: "Mostly unsuccessful", points: ["An attempt, but limited or hard to follow", "Errors pile up"] },
    { score: 1, title: "Unsuccessful", points: ["Very little original text, or not understandable"] },
    { score: 0, title: "No usable response", points: ["Blank, off topic, or not in English"] }
  ];
  var DISCUSSION_RUBRIC = [
    { score: 5, title: "Fully successful", points: ["Clear opinion with developed reasons or examples", "Adds something of your own to the thread", "Varied sentences and precise words", "Only minor errors"] },
    { score: 4, title: "Generally successful", points: ["Relevant and developed enough to follow easily", "Some variety of sentence structure", "Few errors"] },
    { score: 3, title: "Partly successful", points: ["Mostly on topic, but an explanation or example is missing or unclear", "Noticeable errors"] },
    { score: 2, title: "Mostly unsuccessful", points: ["Ideas are thin or only partly relevant", "Limited grammar and vocabulary"] },
    { score: 1, title: "Unsuccessful", points: ["Little coherent original language"] },
    { score: 0, title: "No usable response", points: ["Blank, copied, or not in English"] }
  ];
  var REPEAT_RUBRIC = [
    { score: 5, title: "Exact and clear", points: ["The sentence matches and is easy to understand"] },
    { score: 4, title: "Meaning kept", points: ["A small change that does not change the meaning"] },
    { score: 3, title: "Most of it", points: ["Most content words are there, but the meaning shifts"] },
    { score: 2, title: "Partial", points: ["A large part is missing or hard to understand"] },
    { score: 1, title: "Very little", points: ["Only a few words, or mostly unclear"] },
    { score: 0, title: "No response", points: ["Silence, or not an attempt at the sentence"] }
  ];
  var INTERVIEW_RUBRIC = [
    { score: 5, title: "Fully successful", points: ["Answers the question and develops it", "Pace is easy to follow", "Clear pronunciation", "Grammar and vocabulary express a precise idea"] },
    { score: 4, title: "Generally successful", points: ["On topic and developed", "Mostly smooth", "Meaning is clear"] },
    { score: 3, title: "Partly successful", points: ["On topic, but short or choppy", "Limited grammar or vocabulary"] },
    { score: 2, title: "Mostly unsuccessful", points: ["Barely answers, or hard to understand"] },
    { score: 1, title: "Unsuccessful", points: ["Isolated words, or only vaguely related"] },
    { score: 0, title: "No response", points: ["Silence or off topic"] }
  ];

  function renderSpeak() {
    var s = state.session;
    var test = currentTest();
    var sp = s.speak;
    var body = [];
    if (sp.mode === "repeat") {
      var set = test.speaking.repeat;
      body.push(el("h2", {}, ["Listen and Repeat"]));
      body.push(el("p", {}, [set.scenario]));
      var map = el("div", { class: "map" });
      set.sentences.forEach(function (sent, i) {
        map.append(el("i", { class: i === sp.index ? "on" : "" }, [String(i + 1)]));
      });
      body.push(map);
      body.push(el("p", {}, ["Sentence " + (sp.index + 1) + " of 7. Repeat exactly what you hear. The sentence is hidden until you rate your response."]));
    } else {
      var interview = test.speaking.interview;
      var q = interview.questions[sp.index];
      body.push(el("h2", {}, ["Take an Interview"]));
      body.push(el("p", {}, [interview.scenario]));
      body.push(el("p", { class: "fine" }, ["Question " + (sp.index + 1) + " of 4."]));
      if (sp.phase !== "play" && sp.phase !== "playing") body.push(el("div", { class: "card" }, [el("strong", {}, ["Question"]), el("p", {}, [q.text])]));
    }
    body.push(el("div", { class: "listen-panel" }, [
      el("div", { class: "pulse" + (sp.phase === "play" || sp.phase === "playing" || sp.phase === "respond" ? " on" : "") }),
      el("div", {}, [el("strong", { id: "speak-phase" }, [speakPhaseLabel(sp)]), el("div", { id: "speak-note", class: "fine" }, [speakNote(sp)])])
    ]));
    if (sp.phase === "review" && state.clipUrl) {
      var audio = el("audio", { controls: "controls", src: state.clipUrl });
      body.push(audio);
    }
    var footer = [];
    if (sp.phase === "prep") footer.push(btn("Start response", "speak-start"));
    if (sp.phase === "respond") footer.push(btn("Done", "speak-done"));
    if (sp.phase === "review") footer.push(btn(speakIsLast() ? "Continue" : "Next", "speak-next"));
    shell(sp.mode === "repeat" ? "Speaking · Listen and Repeat" : "Speaking · Take an Interview", currentTest().name, body, footer, sp.phase === "prep" || sp.phase === "respond");
    if (sp.phase === "play") {
      sp.phase = "playing";
      beginSpeakPlay();
    }
  }

  function speakPhaseLabel(sp) {
    return { play: "Listen", playing: "Listen", prep: "Preparation", respond: "Response", review: "Playback" }[sp.phase] || "";
  }
  function speakNote(sp) {
    if (sp.phase === "play" || sp.phase === "playing") return "Played once.";
    if (sp.phase === "prep") return "You may start early.";
    if (sp.phase === "respond") return "Recording. Stop when you are finished, or wait for the clock.";
    return "Play your recording, then continue. You cannot re-record.";
  }
  function speakIsLast() {
    var sp = state.session.speak;
    var test = currentTest();
    var n = sp.mode === "repeat" ? test.speaking.repeat.sentences.length : test.speaking.interview.questions.length;
    return sp.index >= n - 1;
  }

  async function beginSpeakPlay() {
    var tokenAt = speechToken;
    var sp = state.session.speak;
    var test = currentTest();
    var text = sp.mode === "repeat" ? test.speaking.repeat.sentences[sp.index].text : test.speaking.interview.questions[sp.index].text;
    var who = sp.mode === "repeat" ? (test.speaking.repeat.voice || "W") : (test.speaking.interview.voice || "M");
    if (sp.mode === "interview" && sp.index === 0 && !state.session.played.interviewIntro) {
      await speakClips([{ who: "N", text: test.speaking.interview.scenario }]);
      state.session.played.interviewIntro = true;
    }
    if (sp.mode === "repeat" && sp.index === 0 && !state.session.played.repeatIntro) {
      await speakClips([{ who: "N", text: test.speaking.repeat.scenario }]);
      state.session.played.repeatIntro = true;
    }
    if (speechToken !== tokenAt && state.session.speak !== sp) return;
    var ok = await speakClips([{ who: who, text: text }]);
    if (!state.session || state.session.speak !== sp || (sp.phase !== "play" && sp.phase !== "playing")) return;
    if (!ok) state.speechFailed = true;
    sp.phase = "prep";
    var prep = sp.mode === "repeat" ? 3 : 15;
    setSpeakTimer(prep);
    render();
  }

  function onSpeakTimeUp() {
    var sp = state.session && state.session.speak;
    if (!sp) return;
    if (sp.phase === "prep") {
      startResponse();
    } else if (sp.phase === "respond") {
      finishResponse();
    }
  }

  function startResponse() {
    var sp = state.session.speak;
    sp.phase = "respond";
    var seconds = 45;
    if (sp.mode === "repeat") {
      var text = currentTest().speaking.repeat.sentences[sp.index].text;
      var n = text.trim().split(/\s+/).length;
      seconds = n <= 8 ? 8 : n <= 14 ? 10 : 12;
    }
    setSpeakTimer(seconds);
    state.stopRequested = false;
    state.micError = "";
    state.recReady = startRecorder().then(function (blob) { return blob; }).catch(function () {
      state.micError = "The microphone was not available. You can still continue and self-rate this response as a missed recording.";
      var note = document.getElementById("speak-note");
      if (note) note.textContent = state.micError;
      return null;
    });
    render();
  }

  function finishResponse() {
    var sp = state.session.speak;
    if (sp.phase !== "respond") return;
    state.stopRequested = true;
    stopRecorder();
    var done = function (blob) {
      if (blob) {
        var url = URL.createObjectURL(blob);
        state.clipUrl = url;
        state.session.recordings = state.session.recordings || {};
        state.session.recordings[currentSpeakId()] = url;
        idbPut(state.session.attemptId + ":" + currentSpeakId(), blob);
      }
      sp.phase = "review";
      clearTimer();
      render();
    };
    if (state.recReady && state.recReady.then) state.recReady.then(done);
    else done(null);
  }

  function currentSpeakId() {
    var sp = state.session.speak;
    var test = currentTest();
    if (sp.mode === "repeat") return test.speaking.repeat.sentences[sp.index].id;
    return test.speaking.interview.questions[sp.index].id;
  }

  function renderRate() {
    var test = currentTest();
    var blocks = [];
    blocks.push(el("h2", {}, ["Rate your responses"]));
    blocks.push(el("p", {}, ["Choose the description that fits what you wrote or said. The estimate uses these scores. Model answers appear after you continue, so rate before you read them."]));
    blocks.push(rateBlock("Email", "email", test.writing.email.id, state.session.writing.email, null));
    blocks.push(rateBlock("Academic discussion", "discussion", test.writing.discussion.id, state.session.writing.discussion, null));
    test.speaking.repeat.sentences.forEach(function (s, i) {
      blocks.push(rateBlock("Repeat " + (i + 1), "repeat", s.id, null, s.text));
    });
    test.speaking.interview.questions.forEach(function (q, i) {
      blocks.push(rateBlock("Interview " + (i + 1), "interview", q.id, null, q.text));
    });
    var missing = rateIds().filter(function (id) { return state.session.ratings[id] == null; }).length;
    shell("Self-rating", currentTest().name, blocks, [
      el("span", { class: "left fine", id: "rate-missing" }, [missing ? missing + " still unrated" : "All rated"]),
      btn("See estimated score", "finish-rate", { id: "next", disabled: missing > 0 })
    ], false);
    attachRecordingPlayback();
  }

  function rateIds() {
    var test = currentTest();
    var ids = [test.writing.email.id, test.writing.discussion.id];
    test.speaking.repeat.sentences.forEach(function (s) { ids.push(s.id); });
    test.speaking.interview.questions.forEach(function (q) { ids.push(q.id); });
    return ids;
  }

  function rateBlock(title, kind, id, text, prompt) {
    var card = el("div", { class: "card" }, [el("h3", {}, [title])]);
    if (prompt) card.append(el("p", {}, [prompt]));
    if (text != null) card.append(el("div", { class: "script" }, [text || "(blank)"]));
    if (kind === "repeat" || kind === "interview") {
      card.append(el("div", { "data-audio-for": id }, [el("span", { class: "fine" }, ["Looking up the recording…"])]));
    }
    var node = rubricNode(kind, state.session.ratings[id], id);
    card.append(node);
    return card;
  }

  function attachRecordingPlayback() {
    document.querySelectorAll("[data-audio-for]").forEach(function (holder) {
      var id = holder.getAttribute("data-audio-for");
      var mem = state.session.recordings && state.session.recordings[id];
      function place(blobOrUrl) {
        holder.replaceChildren();
        if (!blobOrUrl) {
          holder.append(el("p", { class: "fine" }, ["No recording stored for this response."]));
          return;
        }
        var url = typeof blobOrUrl === "string" ? blobOrUrl : URL.createObjectURL(blobOrUrl);
        holder.append(el("audio", { controls: "controls", src: url }));
      }
      if (mem) place(mem);
      else idbGet(state.session.attemptId + ":" + id).then(place);
    });
  }

  function renderResults() {
    var attempt = state.attempt;
    if (!attempt) { state.view = "home"; render(); return; }
    var body = el("div", { class: "shell", "data-view": "results" });
    var test = findTest(attempt.testId);
    body.append(el("button", { class: "btn secondary", "data-act": "home" }, ["Back to tests"]));
    body.append(el("h2", {}, [(test ? test.test.name : "Results")]));
    body.append(el("p", { class: "fine" }, ["Finished " + fmtWhen(attempt.finishedAt) + ". These scores are estimates for practice."]));
    if (attempt.format === "itp") body.append(itpScoreBlock(attempt));
    else body.append(ibtScoreBlock(attempt));
    var wrongs = attempt.wrongs || [];
    var filters = ["all", "listening", "structure", "reading", "writing", "speaking"].filter(function (f) {
      if (f === "all") return true;
      return wrongs.some(function (w) { return w.section === f; }) || (attempt.format === "ibt" && (f === "writing" || f === "speaking" || f === "reading" || f === "listening"));
    });
    var bar = el("div", { class: "row-actions" });
    filters.forEach(function (f) {
      bar.append(el("button", { class: "btn" + (state.resultsFilter === f ? "" : " secondary"), "data-act": "filter", "data-filter": f }, [f === "all" ? "All missed" : f[0].toUpperCase() + f.slice(1)]));
    });
    body.append(el("h3", {}, ["Missed items"]));
    body.append(el("p", { class: "muted" }, [wrongs.length ? (wrongs.length + " objective items missed.") : "No missed objective items."]));
    body.append(bar);
    var shown = wrongs.filter(function (w) { return state.resultsFilter === "all" || w.section === state.resultsFilter; });
    if (!shown.length) body.append(el("p", {}, ["Nothing in this filter."]));
    shown.forEach(function (w, i) { body.append(wrongCard(w, i, attempt)); });
    if (attempt.format === "ibt") body.append(modelBlock(attempt));
    app.append(body);
    attachRecordingPlayback();
  }

  function itpScoreBlock(attempt) {
    var sc = attempt.scores;
    var raw = attempt.raw;
    var wrap = el("div");
    wrap.append(el("div", { class: "section-scores" }, [
      scoreCard("Listening", sc.listening, "31–68", raw.listening + "/50"),
      scoreCard("Structure", sc.structure, "31–68", raw.structure + "/40"),
      scoreCard("Reading", sc.reading, "31–67", raw.reading + "/50"),
      scoreCard("Total", sc.total, "310–677", "estimated")
    ]));
    wrap.append(scaleBar(sc.total));
    wrap.append(el("p", { class: "fine" }, ["Estimated scaled scores run in a straight line from the published minimum to the published maximum. ETS does not publish the conversion table. The total is round((Listening + Structure + Reading) × 10 ÷ 3). A real concordance is not this smooth, especially away from the endpoints."]));
    return wrap;
  }

  function scoreCard(name, value, range, extra) {
    return el("div", { class: "card" }, [
      el("div", { class: "fine" }, [name]),
      el("div", { class: "big" }, [String(value)]),
      el("div", { class: "fine" }, [range + (extra ? " · " + extra : "")])
    ]);
  }

  function scaleBar(total) {
    var pct = Math.max(0, Math.min(100, ((total - 310) / (677 - 310)) * 100));
    var mark = ((580 - 310) / (677 - 310)) * 100;
    var track = el("div", { class: "scale-track" });
    track.append(el("div", { class: "scale-fill", style: "width:" + pct + "%" }));
    var you = el("div", { class: "scale-you", style: "left:" + pct + "%" });
    you.append(el("span", {}, ["Estimated total " + total]));
    var mk = el("div", { class: "scale-mark", style: "left:" + mark + "%" });
    mk.append(el("span", {}, ["PCCU scholarship threshold (if ITP accepted)"]));
    track.append(you);
    track.append(mk);
    return el("div", { class: "scale" }, [track, el("div", { class: "scale-ends" }, [el("span", {}, ["310"]), el("span", {}, ["677"])])]);
  }

  function ibtScoreBlock(attempt) {
    var sc = attempt.scores;
    var wrap = el("div");
    wrap.append(el("div", { class: "card" }, [
      el("div", { class: "fine" }, ["Overall band"]),
      el("div", { class: "big" }, [String(sc.overall)]),
      el("p", {}, ["Estimated CEFR alignment for this band: " + sc.cefr + ". The overall band is the average of the four section bands, rounded to the nearest half band."]),
      el("p", {}, ["Comparable 0–120 total: " + formatHalf(sc.comparable.midpoint) + " (midpoint of " + sc.comparable.lo + "–" + sc.comparable.hi + "). ETS reports a comparable total on the old 0–120 scale for a transition period, using the midpoint of the band’s total range."]),
      el("p", { class: "fine" }, ["Sum of the four estimated 0–30 section scores: " + sc.summed30 + ". That sum is a practice figure. It is not the reported comparable total when the two differ."])
    ]));
    if (attempt.route) {
      wrap.append(el("p", { class: "fine" }, ["Practice route: Reading module 2 was " + attempt.route.reading + ", Listening module 2 was " + attempt.route.listening + ". Upper means at least 12 of 20 Module 1 items were correct. This cut score is for practice only."]));
    }
    wrap.append(el("div", { class: "section-scores" }, [
      ibtCard("Reading", sc.reading),
      ibtCard("Listening", sc.listening),
      ibtCard("Writing", sc.writing),
      ibtCard("Speaking", sc.speaking)
    ]));
    wrap.append(el("p", { class: "fine" }, ["Each section band is looked up from an estimated 0–30 score. Objective raw scores are scaled to 0–30. Writing is Build a Sentence (up to 10) plus your email and discussion self-ratings (up to 5 each). Speaking is the sum of 11 self-ratings (up to 5 each), scaled to 0–30. The band tables are the 2026 concordance published by ETS."]));
    return wrap;
  }

  function ibtCard(name, part) {
    return el("div", { class: "card" }, [
      el("div", { class: "fine" }, [name]),
      el("div", { class: "big" }, [String(part.band)]),
      el("div", { class: "fine" }, ["estimated " + part.scaled30 + "/30 · raw " + part.raw + "/" + part.max])
    ]);
  }

  function formatHalf(n) {
    return (Math.round(n * 10) / 10).toString();
  }

  function findSourceForWrong(attempt, w) {
    if (!attempt || !w || !w.id) return null;
    var found = findTest(attempt.testId);
    if (!found) return null;
    var test = found.test;
    var hit = null;
    if (found.format === "itp") {
      prepITP(test).forEach(function (sec) {
        sec.items.forEach(function (item) {
          if (item.id === w.id) hit = item;
        });
      });
      return hit;
    }
    var route = attempt.route || { reading: "lower", listening: "lower" };
    function search(blocks) {
      expandBlocks(blocks || []).forEach(function (step) {
        if (hit) return;
        if (step.type === "ctw" && step.pieces) {
          step.pieces.forEach(function (p) {
            if (p.type === "gap" && p.id === w.id) hit = { kind: "ctw", stem: (p.show || "") + "___" };
          });
        } else if (step.id === w.id) {
          hit = step;
        } else if (step.q && step.q.id === w.id) {
          hit = {
            kind: "mcq",
            stem: step.q.stem,
            choices: step.q.choices,
            answer: step.q.answer,
            passage: step.parent && step.parent.title ? { title: step.parent.title } : null
          };
        }
      });
    }
    if (test.reading) {
      search(test.reading.router);
      if (route.reading) search(test.reading[route.reading]);
    }
    if (test.listening) {
      search(test.listening.router);
      if (route.listening) search(test.listening[route.listening]);
    }
    if (test.writing && test.writing.sentences) search(test.writing.sentences);
    return hit;
  }

  function missedChoiceList(choices, answerIndex, yourText) {
    var box = el("div", { class: "choices" });
    var yourIndex = -1;
    var yours = yourText == null ? "" : String(yourText);
    if (yours && yours !== "(blank)") {
      for (var i = 0; i < choices.length; i++) {
        if (String(choices[i]) === yours) { yourIndex = i; break; }
      }
      if (yourIndex < 0 && /^[A-D]$/i.test(yours)) yourIndex = yours.toUpperCase().charCodeAt(0) - 65;
    }
    choices.forEach(function (text, i) {
      var cls = "choice";
      if (i === answerIndex) cls += " good";
      else if (i === yourIndex && i !== answerIndex) cls += " bad";
      box.append(el("div", { class: cls }, [
        el("span", { class: "letter" }, [LETTERS[i]]),
        el("span", {}, [text])
      ]));
    });
    return box;
  }

  function missedErrorSentence(item, yourMark, correctMark) {
    var node = el("div", { class: "sentence" });
    var yours = (yourMark && yourMark !== "(blank)") ? String(yourMark) : "";
    item.segments.forEach(function (seg) {
      if (!seg.mark) {
        node.append(document.createTextNode(seg.text));
        return;
      }
      var cls = "mark";
      if (seg.mark === correctMark) cls += " good";
      else if (yours && seg.mark === yours && seg.mark !== correctMark) cls += " bad";
      node.append(el("span", { class: cls }, [
        el("span", { class: "tag" }, [seg.mark]),
        seg.text
      ]));
    });
    return node;
  }

  function wrongCard(w, i, attempt) {
    var src = findSourceForWrong(attempt, w) || {};
    var isError = src.kind === "error";
    var stemText = src.sentence || src.stem || "";
    var title = isError ? "Find the error." : (stemText || w.prompt || "Item");
    var kids = [
      el("h3", {}, [(i + 1) + ". " + title]),
      el("div", {}, [el("span", { class: "tag" }, [SCORE.skillLabel(w.skill)])])
    ];
    if (src.passage && src.passage.title) {
      kids.push(el("p", { class: "fine" }, ["From: " + src.passage.title]));
    }
    if (isError && src.segments) {
      kids.push(el("p", { class: "stem" }, ["Which underlined part must be changed for the sentence to be correct?"]));
      kids.push(missedErrorSentence(src, w.your, src.answer));
    } else if (src.choices && src.choices.length) {
      if (stemText && title !== stemText) kids.push(el("p", { class: "stem" }, [stemText]));
      kids.push(missedChoiceList(src.choices, src.answer, w.your));
    }
    if (w.your != null) kids.push(el("p", {}, ["Your answer: " + w.your]));
    if (w.correctText != null) kids.push(el("p", {}, ["Answer: " + w.correctText]));
    if (w.explanation) kids.push(el("div", { class: "explain" }, [w.explanation]));
    if (w.script) kids.push(el("div", { class: "script" }, [w.script]));
    return el("div", { class: "card" }, kids);
  }

  function modelBlock(attempt) {
    var test = findTest(attempt.testId);
    if (!test) return el("div");
    var t = test.test;
    var box = el("div");
    box.append(el("h3", {}, ["Model answers"]));
    box.append(el("div", { class: "card" }, [
      el("h3", {}, ["Email"]),
      el("p", { class: "fine" }, ["Your self-rating: " + (attempt.ratings[t.writing.email.id] || 0)]),
      el("div", { class: "script" }, [attempt.writing.email || "(blank)"]),
      el("p", {}, [el("strong", {}, ["Model"])]),
      el("div", { class: "script" }, [t.writing.email.model])
    ]));
    box.append(el("div", { class: "card" }, [
      el("h3", {}, ["Academic discussion"]),
      el("p", { class: "fine" }, ["Your self-rating: " + (attempt.ratings[t.writing.discussion.id] || 0)]),
      el("div", { class: "script" }, [attempt.writing.discussion || "(blank)"]),
      el("p", {}, [el("strong", {}, ["Model"])]),
      el("div", { class: "script" }, [t.writing.discussion.model])
    ]));
    t.speaking.repeat.sentences.forEach(function (s, i) {
      var card = el("div", { class: "card" }, [
        el("h3", {}, ["Repeat " + (i + 1)]),
        el("p", { class: "fine" }, ["Your self-rating: " + (attempt.ratings[s.id] || 0)]),
        el("p", {}, [s.text]),
        el("div", { "data-audio-for": s.id })
      ]);
      box.append(card);
    });
    t.speaking.interview.questions.forEach(function (q, i) {
      box.append(el("div", { class: "card" }, [
        el("h3", {}, ["Interview " + (i + 1)]),
        el("p", { class: "fine" }, ["Your self-rating: " + (attempt.ratings[q.id] || 0)]),
        el("p", {}, [el("strong", {}, ["Question. "]), q.text]),
        el("div", { "data-audio-for": q.id }),
        el("p", {}, [el("strong", {}, ["Model"])]),
        el("div", { class: "script" }, [q.model])
      ]));
    });
    return box;
  }

  function renderBreakdown() {
    var rows = aggregate();
    var body = el("div", { class: "shell", "data-view": "breakdown" });
    body.append(btn("Back", "home", { secondary: true }));
    body.append(el("h2", {}, ["Error breakdown"]));
    body.append(el("p", {}, ["Counts come only from finished attempts saved in this browser. The table does not describe you before those attempts."]));
    if (!rows.length) {
      body.append(el("p", {}, ["Finish a mock and this page will list section and question-type results."]));
      app.append(body);
      return;
    }
    body.append(el("h3", {}, ["By section"]));
    body.append(tallyTable(rollSections(rows), "Section"));
    body.append(el("h3", {}, ["By question type"]));
    body.append(tallyTable(rows.slice().sort(function (a, b) {
      var da = a.correct / a.total;
      var db = b.correct / b.total;
      return da - db || a.skill.localeCompare(b.skill);
    }), "Question type"));
    app.append(body);
  }

  function aggregate() {
    var map = {};
    store.attempts.forEach(function (a) {
      (a.tally || []).forEach(function (t) {
        var k = t.section + "|" + t.skill;
        if (!map[k]) map[k] = { section: t.section, skill: t.skill, correct: 0, total: 0 };
        map[k].correct += t.correct;
        map[k].total += t.total;
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  function rollSections(rows) {
    var map = {};
    rows.forEach(function (t) {
      if (!map[t.section]) map[t.section] = { section: t.section, skill: t.section, correct: 0, total: 0 };
      map[t.section].correct += t.correct;
      map[t.section].total += t.total;
    });
    return Object.keys(map).map(function (k) { return map[k]; });
  }

  function tallyTable(rows, label) {
    var table = el("table");
    table.append(el("thead", {}, [el("tr", {}, [el("th", {}, [label]), el("th", { class: "num" }, ["Correct"]), el("th", { class: "num" }, ["Missed"]), el("th", { class: "num" }, ["Accuracy"])])]));
    var tb = el("tbody");
    rows.forEach(function (r) {
      var missed = r.total - r.correct;
      var acc = r.total ? Math.round((r.correct / r.total) * 100) + "%" : "—";
      var name = r.skill === r.section ? r.section[0].toUpperCase() + r.section.slice(1) : SCORE.skillLabel(r.skill);
      tb.append(el("tr", {}, [
        el("td", {}, [name]),
        el("td", { class: "num" }, [r.correct + "/" + r.total]),
        el("td", { class: "num" }, [String(missed)]),
        el("td", { class: "num" }, [acc])
      ]));
    });
    table.append(tb);
    return el("div", { class: "card", style: "overflow:auto" }, [table]);
  }

  function activeSkills() {
    return Object.keys(store.review.skills).filter(function (skill) {
      var st = store.review.skills[skill];
      return st.misses > 0 && !st.retired && unusedBank(skill).length;
    });
  }

  function unusedBank(skill) {
    var st = skillState(skill);
    var items = DATA.bank[skill] || [];
    return items.filter(function (item) { return st.used.indexOf(item.id) === -1; });
  }

  function renderMistakes() {
    ensureReviewQueue();
    var queue = state.reviewQueue || [];
    var index = state.reviewIndex || 0;
    var retired = Object.keys(store.review.skills).filter(function (s) { return store.review.skills[s].retired; }).length;
    var body = el("div", { class: "shell", "data-view": "mistakes" });
    body.append(btn("Back", "home", { secondary: true }));
    body.append(el("h2", {}, ["Review Mistakes"]));
    body.append(el("p", { class: "muted" }, [
      "Active skills with new items: " + activeSkills().length + ". Retired: " + retired + ". ",
      queue.length ? ("Question " + Math.min(index + 1, queue.length) + " of " + queue.length + ".") : ""
    ]));
    body.append(el("p", { class: "fine" }, ["A skill is retired after two correct new items in a row. A miss resets that streak. Items come from a separate bank, not from the mock you just took."]));
    if (!queue.length || index >= queue.length) {
      body.append(el("div", { class: "card" }, [
        el("p", {}, [queue.length ? "This round is finished." : "No missed skills have unused practice items."]),
        retired ? btn("Restore retired skills", "restore-skills", { secondary: true }) : null
      ]));
      app.append(body);
      return;
    }
    var slot = queue[index];
    var item = bankItem(slot.skill, slot.itemId);
    if (!item) {
      state.reviewIndex += 1;
      persist();
      render();
      return;
    }
    body.append(el("div", { class: "tag" }, [SCORE.skillLabel(slot.skill)]));
    body.append(el("p", { class: "fine" }, ["Streak for this skill: " + (skillState(slot.skill).streak || 0) + " of 2."]));
    var card = el("div", { class: "card", id: "review-card" });
    renderBankBody(card, item);
    body.append(card);
    if (state.feedback) body.append(feedbackNode(state.feedback));
    var actions = el("div", { class: "row-actions" });
    if (!state.feedback) actions.append(btn("Check", "check-review", { id: "next", disabled: state.audioLock }));
    else actions.append(btn("Next", "next-review"));
    body.append(actions);
    app.append(body);
    if (item.kind === "listening" && !state.sessionPlayed) {
      state.audioLock = true;
      var next = document.getElementById("next");
      if (next) next.disabled = true;
      speakClips(item.clips).then(function (ok) {
        state.audioLock = false;
        state.sessionPlayed = true;
        if (!ok) state.speechFailed = true;
        var button = document.getElementById("next");
        if (button) button.disabled = false;
        var status = document.getElementById("listen-status");
        if (status) status.textContent = ok ? "Recording finished." : "Audio failed. You may still answer.";
      });
    }
  }

  function bankItem(skill, id) {
    var items = DATA.bank[skill] || [];
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }

  function renderBankBody(card, item) {
    if (item.kind === "listening") {
      card.append(listenBox());
      card.append(el("p", { class: "stem" }, [item.stem]));
      card.append(choiceListReview(item));
    } else if (item.kind === "error") {
      card.append(el("p", { class: "stem" }, ["Which underlined part must be changed?"]));
      card.append(errorSentenceReview(item));
    } else if (item.kind === "reading") {
      card.append(el("div", { class: "passage" }, item.paragraphs.map(function (p) { return el("p", {}, [p]); })));
      card.append(el("p", { class: "stem" }, [item.stem]));
      card.append(choiceListReview(item));
    } else {
      card.append(el("p", { class: "stem" }, [item.sentence]));
      card.append(choiceListReview(item));
    }
  }

  function choiceListReview(item) {
    var selected = state.reviewAnswer;
    var box = el("div", { class: "choices" });
    item.choices.forEach(function (text, i) {
      var cls = "choice";
      if (state.feedback && i === item.answer) cls += " good";
      else if (state.feedback && selected === i && i !== item.answer) cls += " bad";
      else if (selected === i) cls += " selected";
      box.append(el("button", { class: cls, "data-act": "review-choice", "data-choice": String(i) }, [
        el("span", { class: "letter" }, [LETTERS[i]]),
        el("span", {}, [text])
      ]));
    });
    return box;
  }

  function errorSentenceReview(item) {
    var node = el("div", { class: "sentence" });
    item.segments.forEach(function (seg) {
      if (!seg.mark) { node.append(document.createTextNode(seg.text)); return; }
      var cls = "mark";
      if (state.feedback && seg.mark === item.answer) cls += " good";
      else if (state.feedback && state.reviewAnswer === seg.mark && seg.mark !== item.answer) cls += " bad";
      else if (state.reviewAnswer === seg.mark) cls += " selected";
      node.append(el("span", { class: cls, "data-act": "review-mark", "data-mark": seg.mark }, [
        el("span", { class: "tag" }, [seg.mark]), seg.text
      ]));
    });
    return node;
  }

  function feedbackNode(fb) {
    return el("div", { class: fb.ok ? "card" : "note" }, [
      el("strong", {}, [fb.ok ? "Correct." : "Not this time."]),
      el("p", {}, [fb.explanation || ""]),
      fb.script ? el("div", { class: "script" }, [fb.script]) : null
    ]);
  }

  function ensureReviewQueue() {
    if (state.reviewQueue) return;
    if (store.reviewSession && store.reviewSession.queue) {
      state.reviewQueue = store.reviewSession.queue;
      state.reviewIndex = store.reviewSession.index || 0;
      return;
    }
    var queue = [];
    shuffle(activeSkills()).forEach(function (skill) {
      shuffle(unusedBank(skill)).slice(0, 2).forEach(function (item) {
        queue.push({ skill: skill, itemId: item.id });
      });
    });
    state.reviewQueue = shuffle(queue);
    state.reviewIndex = 0;
    persist();
  }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ---------- flow ---------- */

  function startFresh(testId, format) {
    state = blankState();
    state.view = "intro";
    state.session = {
      testId: testId,
      format: format,
      attemptId: uid(),
      startedAt: new Date().toISOString(),
      stage: format === "ibt" ? "read-dir" : null,
      sectionIndex: 0,
      itemIndex: 0,
      answers: {},
      played: {},
      route: { reading: null, listening: null },
      writing: { email: "", discussion: "" },
      ratings: {},
      recordings: {},
      speak: null
    };
    persist();
    render();
  }

  function restoreCurrent() {
    var cur = store.current;
    if (!cur) { state.view = "home"; render(); return; }
    state = blankState();
    state.session = {
      testId: cur.testId,
      format: cur.format,
      attemptId: cur.attemptId,
      startedAt: cur.startedAt,
      stage: cur.stage,
      sectionIndex: cur.sectionIndex || 0,
      itemIndex: cur.itemIndex || 0,
      answers: cur.answers || {},
      played: cur.played || {},
      route: cur.route || { reading: null, listening: null },
      writing: cur.writing || { email: "", discussion: "" },
      ratings: cur.ratings || {},
      recordings: {},
      speak: cur.speak || null
    };
    state.endsAt = cur.endsAt || null;
    state.timing = cur.timing || null;
    state.view = cur.view || "exam";
    if (state.session.speak && state.session.speak.phase && state.session.speak.phase !== "review") {
      state.session.speak.phase = "play";
      state.view = "speak";
    }
    if (state.timing === "speak") clearTimer();
    if (state.endsAt && state.endsAt <= Date.now() && state.timing === "stage" && state.view === "exam") {
      state.timeUpHandled = false;
      render();
      onTimeUp();
      return;
    }
    render();
  }

  function isDirection(cur) {
    return cur.format === "ibt" && /dir$|-mid$/.test(cur.stage || "");
  }

  function beginFromIntro() {
    var s = state.session;
    if (s.format === "itp") {
      var sec = prepITP(currentTest())[s.sectionIndex];
      setStageTimer(sec.minutes);
      state.view = "exam";
    } else if (s.stage === "read-dir") {
      s.stage = "read-router";
      s.itemIndex = 0;
      setStageTimer(20);
      state.view = "exam";
    } else if (s.stage === "read-mid") {
      s.stage = "read-mod";
      s.itemIndex = 0;
      setStageTimer(10);
      state.view = "exam";
    } else if (s.stage === "listen-dir") {
      s.stage = "listen-router";
      s.itemIndex = 0;
      setStageTimer(18);
      state.view = "exam";
    } else if (s.stage === "listen-mid") {
      s.stage = "listen-mod";
      s.itemIndex = 0;
      setStageTimer(s.route.listening === "upper" ? 11 : 7);
      state.view = "exam";
    } else if (s.stage === "write-dir") {
      s.stage = "build";
      s.itemIndex = 0;
      setStageTimer(6);
      state.view = "exam";
    } else if (s.stage === "speak-dir") {
      s.speak = { mode: "repeat", index: 0, phase: "play" };
      state.view = "speak";
      clearTimer();
    }
    state.speechFailed = false;
    state.revealed = "";
    persist();
    render();
  }

  function onTimeUp() {
    if (!state.session) return;
    if (state.session.format === "itp") submitITPSection(true);
    else submitIBTStage(true);
  }

  function submitITPSection(fromTimer) {
    var s = state.session;
    var sec = prepITP(currentTest())[s.sectionIndex];
    if (!fromTimer) {
      var open = sec.items.filter(function (item) { return s.answers[item.id] == null || s.answers[item.id] === ""; }).length;
      ask(open ? ("Submit " + sec.name + "? " + open + " unanswered. You cannot return.") : ("Submit " + sec.name + "? You cannot return.")).then(function (yes) {
        if (yes) finishITPSection();
      });
      return;
    }
    finishITPSection();
  }

  function finishITPSection() {
    var s = state.session;
    clearTimer();
    stopSpeech();
    s.sectionIndex += 1;
    s.itemIndex = 0;
    if (s.sectionIndex >= 3) {
      finalizeITP();
      return;
    }
    state.view = "between";
    persist();
    render();
  }

  function finalizeITP() {
    var test = currentTest();
    var atoms = collectITPAtoms(test, state.session.answers);
    var raw = { listening: 0, structure: 0, reading: 0 };
    atoms.forEach(function (a) { if (a.ok) raw[a.section] += 1; });
    var scaled = SCORE.itpSections(raw.listening, raw.structure, raw.reading);
    var wrongs = atoms.filter(function (a) { return !a.ok; });
    var attempt = {
      id: state.session.attemptId,
      testId: test.id,
      format: "itp",
      finishedAt: new Date().toISOString(),
      scores: scaled,
      raw: raw,
      wrongs: wrongs,
      tally: tallyFrom(atoms),
      ratings: {},
      writing: {}
    };
    noteMisses(atoms);
    store.attempts.push(attempt);
    store.current = null;
    store.reviewSession = null;
    state.session = null;
    state.attempt = attempt;
    state.view = "results";
    state.resultsFilter = "all";
    saveStore();
    render();
  }

  function moduleRaw(sectionName) {
    var steps = currentSteps();
    var correct = 0;
    var total = 0;
    var answers = state.session.answers;
    steps.forEach(function (step) {
      if (step.type === "ctw") {
        var bag = answers[step.id] || {};
        step.pieces.forEach(function (p) {
          if (p.type !== "gap") return;
          total += 1;
          if (ctwMatch(bag[p.id], p.show, p.answer)) correct += 1;
        });
      } else if (step.type === "choose") {
        total += 1;
        if (answers[step.id] === step.answer) correct += 1;
      } else if (step.type === "build") {
        total += 1;
        var built = answers[step.id] || [];
        if (built.length === step.answer.length && step.answer.every(function (w, i) { return built[i] === w; })) correct += 1;
      } else if (step.q) {
        total += 1;
        if (answers[step.q.id] === step.q.answer) correct += 1;
      }
    });
    return { correct: correct, total: total, sectionName: sectionName };
  }

  function submitIBTStage(fromTimer) {
    var stage = state.session.stage;
    if (!fromTimer && (stage === "email" || stage === "discussion")) {
      advanceIBT();
      return;
    }
    if (!fromTimer) {
      ask("Submit this module? You cannot return to it.").then(function (yes) {
        if (yes) advanceIBT();
      });
      return;
    }
    advanceIBT();
  }

  function advanceIBT() {
    var s = state.session;
    clearTimer();
    stopSpeech();
    if (s.stage === "read-router") {
      var raw = moduleRaw("reading");
      s.route.reading = raw.correct >= 12 ? "upper" : "lower";
      s.routerReading = raw;
      s.stage = "read-mid";
      state.view = "intro";
    } else if (s.stage === "read-mod") {
      s.moduleReading = moduleRaw("reading");
      s.stage = "listen-dir";
      state.view = "intro";
    } else if (s.stage === "listen-router") {
      var lraw = moduleRaw("listening");
      s.route.listening = lraw.correct >= 12 ? "upper" : "lower";
      s.routerListening = lraw;
      s.stage = "listen-mid";
      state.view = "intro";
    } else if (s.stage === "listen-mod") {
      s.moduleListening = moduleRaw("listening");
      s.stage = "write-dir";
      state.view = "intro";
    } else if (s.stage === "build") {
      s.stage = "email";
      setStageTimer(7);
      state.view = "exam";
    } else if (s.stage === "email") {
      s.stage = "discussion";
      setStageTimer(10);
      state.view = "exam";
    } else if (s.stage === "discussion") {
      s.stage = "speak-dir";
      state.view = "intro";
    }
    s.itemIndex = 0;
    persist();
    render();
  }

  function goNext() {
    var s = state.session;
    if (state.audioLock) return;
    if (s.format === "itp") {
      var sec = prepITP(currentTest())[s.sectionIndex];
      rememberPassage();
      if (sec.key !== "listening" && s.itemIndex === sec.items.length - 1) {
        state.view = "grid";
        render();
        return;
      }
      if (s.itemIndex === sec.items.length - 1) {
        submitITPSection(false);
        return;
      }
      s.itemIndex += 1;
      state.speechFailed = false;
      state.revealed = "";
      persist();
      render();
      return;
    }
    var steps = currentSteps();
    if (s.itemIndex >= steps.length - 1) {
      submitIBTStage(false);
      return;
    }
    s.itemIndex += 1;
    state.speechFailed = false;
    state.revealed = "";
    persist();
    render();
  }

  function goBack() {
    var s = state.session;
    if (s.itemIndex <= 0) return;
    rememberPassage();
    s.itemIndex -= 1;
    state.speechFailed = false;
    persist();
    render();
  }

  function rememberPassage() {
    var node = document.getElementById("passage");
    if (node) state.passageScroll = node.scrollTop;
  }

  function ask(message) {
    return new Promise(function (resolve) {
      var back = el("div", { class: "modal-back" });
      var box = el("div", { class: "modal" }, [
        el("p", {}, [message]),
        el("div", { class: "row-actions" }, [
          el("button", { class: "btn secondary", id: "ask-no" }, ["No"]),
          el("button", { class: "btn", id: "ask-yes" }, ["Yes"])
        ])
      ]);
      back.append(box);
      document.body.append(back);
      box.querySelector("#ask-no").onclick = function () { back.remove(); resolve(false); };
      box.querySelector("#ask-yes").onclick = function () { back.remove(); resolve(true); };
    });
  }

  function currentItemScript() {
    if (!state.session) return "";
    if (state.session.format === "itp") {
      var sec = prepITP(currentTest())[state.session.sectionIndex];
      var item = sec.items[state.session.itemIndex];
      return scriptText(item.script || item.clips);
    }
    var step = currentSteps()[state.session.itemIndex];
    if (!step) return "";
    if (step.type === "choose") return (step.who || "Speaker") + ": " + step.text;
    if (step.type === "dialog-q") return scriptText(step.parent.clips);
    return "";
  }

  function selectCurrent(value) {
    var s = state.session;
    if (!s) return;
    if (s.format === "itp") {
      var item = prepITP(currentTest())[s.sectionIndex].items[s.itemIndex];
      s.answers[item.id] = value;
    } else {
      var step = currentSteps()[s.itemIndex];
      if (!step) return;
      if (step.q) s.answers[step.q.id] = value;
      else if (step.type === "choose" || step.type === "build") s.answers[step.id] = value;
    }
    persist();
    if (state.view === "exam") {
      paintSelection();
    }
  }

  function paintSelection() {
    document.querySelectorAll(".choice").forEach(function (node) {
      node.classList.toggle("selected", Number(node.getAttribute("data-choice")) === currentSelection());
    });
    document.querySelectorAll(".mark").forEach(function (node) {
      node.classList.toggle("selected", node.getAttribute("data-mark") === currentSelection());
    });
  }

  function currentSelection() {
    var s = state.session;
    if (!s) return null;
    if (s.format === "itp") {
      var item = prepITP(currentTest())[s.sectionIndex].items[s.itemIndex];
      return s.answers[item.id];
    }
    var step = currentSteps()[s.itemIndex];
    if (!step) return null;
    if (step.q) return s.answers[step.q.id];
    return s.answers[step.id];
  }

  function checkReview() {
    var slot = state.reviewQueue[state.reviewIndex];
    var item = bankItem(slot.skill, slot.itemId);
    var answer = state.reviewAnswer;
    if (answer == null || answer === "") return;
    var ok = item.kind === "error" ? answer === item.answer : answer === item.answer;
    var st = skillState(slot.skill);
    if (st.used.indexOf(item.id) === -1) st.used.push(item.id);
    if (ok) {
      st.streak += 1;
      if (st.streak >= 2) {
        st.retired = true;
        state.reviewQueue = state.reviewQueue.filter(function (q, i) {
          return i <= state.reviewIndex || q.skill !== slot.skill;
        });
      } else {
        var later = state.reviewQueue.slice(state.reviewIndex + 1).some(function (q) { return q.skill === slot.skill; });
        if (!later) {
          var next = unusedBank(slot.skill)[0];
          if (next) state.reviewQueue.push({ skill: slot.skill, itemId: next.id });
        }
      }
    } else {
      st.streak = 0;
      var extra = unusedBank(slot.skill)[0];
      if (extra) state.reviewQueue.push({ skill: slot.skill, itemId: extra.id });
    }
    state.feedback = {
      ok: ok,
      explanation: item.explanation,
      script: item.kind === "listening" ? scriptText(item.clips) : ""
    };
    persist();
    render();
  }

  function onClick(e) {
    var t = e.target.closest("[data-act]");
    if (!t) return;
    var act = t.getAttribute("data-act");
    if (act === "start") {
      var id = t.getAttribute("data-id");
      var format = t.getAttribute("data-format");
      if (store.current && store.current.testId !== id) {
        ask("Discard the unfinished attempt and start this one?").then(function (yes) {
          if (!yes) return;
          store.current = null;
          saveStore();
          startFresh(id, format);
        });
        return;
      }
      startFresh(id, format);
    } else if (act === "resume") restoreCurrent();
    else if (act === "discard") {
      ask("Discard the unfinished attempt?").then(function (yes) {
        if (!yes) return;
        store.current = null;
        saveStore();
        state = blankState();
        render();
      });
    } else if (act === "home") {
      if (state.session && (state.view === "exam" || state.view === "speak" || state.view === "intro")) persist();
      stopSpeech();
      clearTimer();
      state.view = "home";
      state.feedback = null;
      render();
    } else if (act === "audio-check") runAudioCheck();
    else if (act === "begin-intro") beginFromIntro();
    else if (act === "next") goNext();
    else if (act === "back") goBack();
    else if (act === "choice") selectCurrent(Number(t.getAttribute("data-choice")));
    else if (act === "mark") selectCurrent(t.getAttribute("data-mark"));
    else if (act === "open-grid") { state.view = "grid"; render(); }
    else if (act === "close-grid") { state.view = "exam"; render(); }
    else if (act === "jump") {
      state.session.itemIndex = Number(t.getAttribute("data-index"));
      state.view = "exam";
      persist();
      render();
    } else if (act === "submit-section") submitITPSection(false);
    else if (act === "continue-between") {
      state.view = "intro";
      persist();
      render();
    } else if (act === "reveal-script") {
      state.revealed = currentItemScript();
      var host = document.getElementById("exam-body");
      if (host && !host.querySelector(".script")) host.append(el("div", { class: "script" }, [state.revealed]));
    } else if (act === "build") {
      var step = currentSteps()[state.session.itemIndex];
      var arr = (state.session.answers[step.id] || []).slice();
      arr.push(t.getAttribute("data-text"));
      state.session.answers[step.id] = arr;
      persist();
      render();
    } else if (act === "unbuild") {
      var step2 = currentSteps()[state.session.itemIndex];
      var arr2 = (state.session.answers[step2.id] || []).slice();
      arr2.splice(Number(t.getAttribute("data-index")), 1);
      state.session.answers[step2.id] = arr2;
      persist();
      render();
    } else if (act === "submit-writing") advanceIBT();
    else if (act === "speak-start") {
      clearTimer();
      state.timeUpHandled = true;
      startResponse();
    } else if (act === "speak-done") {
      state.timeUpHandled = true;
      clearTimer();
      finishResponse();
    } else if (act === "speak-next") {
      var sp = state.session.speak;
      if (speakIsLast()) {
        if (sp.mode === "repeat") {
          state.session.speak = { mode: "interview", index: 0, phase: "play" };
          state.clipUrl = "";
          render();
        } else {
          state.session.stage = "rate";
          state.session.speak = null;
          state.view = "rate";
          clearTimer();
          persist();
          render();
        }
      } else {
        sp.index += 1;
        sp.phase = "play";
        state.clipUrl = "";
        persist();
        render();
      }
    } else if (act === "rate") {
      var rid = t.getAttribute("data-rate-id");
      if (rid) {
        state.session.ratings[rid] = Number(t.getAttribute("data-score"));
        persist();
        var missing = rateIds().filter(function (id) { return state.session.ratings[id] == null; }).length;
        var label = document.getElementById("rate-missing");
        if (label) label.textContent = missing ? missing + " still unrated" : "All rated";
        var finish = document.getElementById("next");
        if (finish) finish.disabled = missing > 0;
        t.closest(".rubric").querySelectorAll("label").forEach(function (labelNode) {
          labelNode.classList.toggle("selected", !!labelNode.querySelector("input:checked"));
        });
      }
    } else if (act === "finish-rate") finalizeIBT();
    else if (act === "view-attempt") {
      var attempt = store.attempts.filter(function (a) { return a.id === t.getAttribute("data-id"); })[0];
      if (!attempt) return;
      state.attempt = attempt;
      state.session = { attemptId: attempt.id, recordings: {}, ratings: attempt.ratings || {}, writing: attempt.writing || {} };
      state.view = "results";
      state.resultsFilter = "all";
      render();
    } else if (act === "filter") {
      state.resultsFilter = t.getAttribute("data-filter");
      render();
    } else if (act === "mistakes") {
      state.view = "mistakes";
      state.feedback = null;
      state.reviewAnswer = null;
      state.sessionPlayed = false;
      state.reviewQueue = null;
      store.reviewSession = null;
      render();
    } else if (act === "breakdown") {
      state.view = "breakdown";
      render();
    } else if (act === "review-choice") {
      if (state.feedback) return;
      state.reviewAnswer = Number(t.getAttribute("data-choice"));
      document.querySelectorAll("#review-card .choice").forEach(function (node) {
        node.classList.toggle("selected", Number(node.getAttribute("data-choice")) === state.reviewAnswer);
      });
    } else if (act === "review-mark") {
      if (state.feedback) return;
      state.reviewAnswer = t.getAttribute("data-mark");
      document.querySelectorAll("#review-card .mark").forEach(function (node) {
        node.classList.toggle("selected", node.getAttribute("data-mark") === state.reviewAnswer);
      });
    } else if (act === "check-review") checkReview();
    else if (act === "next-review") {
      state.reviewIndex += 1;
      state.feedback = null;
      state.reviewAnswer = null;
      state.sessionPlayed = false;
      state.speechFailed = false;
      persist();
      render();
    } else if (act === "restore-skills") {
      Object.keys(store.review.skills).forEach(function (skill) {
        var st = store.review.skills[skill];
        st.retired = false;
        st.streak = 0;
        st.used = [];
      });
      store.reviewSession = null;
      state.reviewQueue = null;
      saveStore();
      render();
    }
  }

  function onInput(e) {
    if (!state.session) return;
    if (e.target.id === "writing-box") {
      var key = e.target.getAttribute("data-writing");
      state.session.writing[key] = e.target.value;
      var count = document.getElementById("word-count");
      if (count) count.textContent = wordCount(e.target.value) + " words";
      persist();
    }
    if (e.target.getAttribute("data-gap")) {
      var parent = e.target.getAttribute("data-parent");
      var gap = e.target.getAttribute("data-gap");
      var bag = state.session.answers[parent] || {};
      bag[gap] = e.target.value;
      state.session.answers[parent] = bag;
      persist();
    }
  }

  function onKey(e) {
    if (e.target && (e.target.matches("textarea") || e.target.matches("input"))) return;
    if (document.querySelector(".modal-back")) return;
    if (state.view !== "exam" && state.view !== "mistakes") return;
    if (e.key >= "1" && e.key <= "4") {
      if (state.view === "mistakes") {
        if (state.feedback) return;
        state.reviewAnswer = Number(e.key) - 1;
        document.querySelectorAll("#review-card .choice").forEach(function (node) {
          node.classList.toggle("selected", Number(node.getAttribute("data-choice")) === state.reviewAnswer);
        });
      } else selectCurrent(Number(e.key) - 1);
    }
  }

  async function runAudioCheck() {
    var status = document.getElementById("audio-status");
    if (status) status.textContent = "Playing the sample…";
    stopSpeech();
    var checkToken = speechToken;
    var ok = await playFilesOrSpeak([{
      url: "audio/common/check.mp3",
      clips: [
        { who: "N", text: "Audio check." },
        { who: "M", text: "This is the first speaker." },
        { who: "W", text: "This is the second speaker." }
      ]
    }], checkToken);
    if (checkToken !== speechToken) return;
    if (status) status.textContent = ok ? "Sample finished. If you heard the voices, continue." : "Speech synthesis did not play. Try another browser, or continue and use Show script if a clip fails.";
  }

  function finalizeIBT() {
    var test = currentTest();
    var s = state.session;
    var atoms = atomsForIBTPath(test, s.route, s.answers, s.ratings);
    var objective = atoms.filter(function (a) {
      return a.skill !== "write-email" && a.skill !== "academic-discussion" && a.skill !== "listen-repeat" && a.skill !== "interview";
    });
    function rawOf(section, skillLimit) {
      return objective.filter(function (a) { return a.section === section; }).reduce(function (n, a) { return n + (a.ok ? 1 : 0); }, 0);
    }
    var readingRaw = rawOf("reading");
    var listeningRaw = rawOf("listening");
    var buildRaw = objective.filter(function (a) { return a.section === "writing"; }).reduce(function (n, a) { return n + (a.ok ? 1 : 0); }, 0);
    var writingRaw = buildRaw + Number(s.ratings[test.writing.email.id] || 0) + Number(s.ratings[test.writing.discussion.id] || 0);
    var speakingRaw = 0;
    test.speaking.repeat.sentences.forEach(function (sent) { speakingRaw += Number(s.ratings[sent.id] || 0); });
    test.speaking.interview.questions.forEach(function (q) { speakingRaw += Number(s.ratings[q.id] || 0); });
    var scores = SCORE.ibtFromRaw(readingRaw, 35, listeningRaw, 35, writingRaw, speakingRaw);
    var wrongs = objective.filter(function (a) { return !a.ok; });
    var attempt = {
      id: s.attemptId,
      testId: test.id,
      format: "ibt",
      finishedAt: new Date().toISOString(),
      scores: scores,
      raw: { reading: readingRaw, listening: listeningRaw, writing: writingRaw, speaking: speakingRaw },
      wrongs: wrongs,
      tally: tallyFrom(objective),
      route: s.route,
      ratings: s.ratings,
      writing: s.writing
    };
    noteMisses(objective);
    store.attempts.push(attempt);
    store.current = null;
    store.reviewSession = null;
    state.session = { attemptId: attempt.id, recordings: s.recordings, ratings: s.ratings, writing: s.writing };
    state.attempt = attempt;
    state.view = "results";
    state.resultsFilter = "all";
    saveStore();
    render();
  }

  function boot() {
    if (window.speechSynthesis) {
      loadVoices();
      speechSynthesis.addEventListener("voiceschanged", loadVoices);
    }
    document.addEventListener("click", unlockAudio, true);
    document.addEventListener("touchend", unlockAudio, { capture: true, passive: true });
    document.addEventListener("click", onClick);
    document.addEventListener("input", onInput);
    document.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", function (e) {
      if (state.session && state.view !== "home" && state.view !== "results") {
        persist();
        e.preventDefault();
        e.returnValue = "";
      }
    });
    var problems = validateContent();
    render();
    if (problems.length) {
      app.prepend(el("div", { class: "note" }, ["Content check: " + problems.slice(0, 8).join(" | ")]));
    }
  }

  function validateContent() {
    var problems = [];
    var ids = {};
    function claim(id, where) {
      if (!id) problems.push(where + " missing id");
      else if (ids[id]) problems.push("duplicate id " + id);
      else ids[id] = true;
    }
    if (!DATA || DATA.itp.length !== 5) problems.push("expected 5 ITP forms");
    if (!DATA || DATA.ibt.length !== 5) problems.push("expected 5 iBT forms");
    (DATA.itp || []).forEach(function (test) {
      var secs = prepITP(test);
      if (secs[0].items.length !== 50) problems.push(test.id + " listening " + secs[0].items.length);
      if (secs[1].items.length !== 40) problems.push(test.id + " structure " + secs[1].items.length);
      if (secs[2].items.length !== 50) problems.push(test.id + " reading " + secs[2].items.length);
      var comp = secs[1].items.filter(function (it) { return it.kind === "completion"; }).length;
      var err = secs[1].items.filter(function (it) { return it.kind === "error"; }).length;
      if (comp !== 15 || err !== 25) problems.push(test.id + " structure split " + comp + "/" + err);
      secs[1].items.forEach(function (it, n) {
        if (n < 15 && it.kind !== "completion") problems.push(test.id + " item " + n + " should be completion");
        if (n >= 15 && it.kind !== "error") problems.push(test.id + " item " + n + " should be error");
      });
      ["A", "B", "C"].forEach(function (part) {
        var n = secs[0].items.filter(function (it) { return it.part === part; }).length;
        var expect = { A: 30, B: 8, C: 12 }[part];
        if (n !== expect) problems.push(test.id + " part " + part + " " + n);
      });
      if (test.reading.passages.length !== 5) problems.push(test.id + " passages");
      secs.forEach(function (sec) {
        sec.items.forEach(function (item) {
          claim(item.id, test.id);
          if (!item.skill) problems.push(item.id + " no skill");
          if (!item.explanation) problems.push(item.id + " no explanation");
          if (item.kind === "error") {
            var marks = (item.segments || []).filter(function (seg) { return seg.mark; }).map(function (seg) { return seg.mark; });
            if (marks.join("") !== "ABCD") problems.push(item.id + " marks " + marks.join(""));
            if (LETTERS.indexOf(item.answer) < 0) problems.push(item.id + " bad answer");
          } else if (!item.choices || item.choices.length !== 4 || item.answer < 0 || item.answer > 3) {
            problems.push(item.id + " choices");
          }
        });
      });
    });
    (DATA.ibt || []).forEach(function (test) {
      function count(blocks) {
        var n = 0;
        expandBlocks(blocks).forEach(function (step) {
          if (step.type === "ctw") n += step.gapCount || step.pieces.filter(function (p) { return p.type === "gap"; }).length;
          else n += 1;
        });
        return n;
      }
      [["reading", "router", 20], ["reading", "lower", 15], ["reading", "upper", 15], ["listening", "router", 20], ["listening", "lower", 15], ["listening", "upper", 15]].forEach(function (spec) {
        var got = count(test[spec[0]][spec[1]]);
        if (got !== spec[2]) problems.push(test.id + " " + spec[0] + " " + spec[1] + " " + got);
      });
      if (!test.writing || test.writing.sentences.length !== 10) problems.push(test.id + " sentences");
      if (!test.speaking || test.speaking.repeat.sentences.length !== 7) problems.push(test.id + " repeat");
      if (!test.speaking || test.speaking.interview.questions.length !== 4) problems.push(test.id + " interview");
      (test.writing.sentences || []).forEach(function (step) {
        claim(step.id, test.id);
        step.answer.forEach(function (chunk) {
          if (step.chunks.indexOf(chunk) < 0) problems.push(step.id + " missing chunk " + chunk);
        });
      });
      ["router", "lower", "upper"].forEach(function (mod) {
        (test.reading[mod] || []).forEach(function (block) {
          if (block.type === "ctw" && block.gapCount !== 10) problems.push(block.id + " gaps " + block.gapCount);
        });
      });
    });
    return problems;
  }

  boot();
})();
