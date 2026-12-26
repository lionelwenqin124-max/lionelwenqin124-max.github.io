(function () {
  "use strict";
  var DATA = window.MOCK_DATA;
  var QS = DATA.questions;
  var PASS = DATA.passages;
  var STUDENT_KEY = "startup3_listening_student_v1";
  var STATE_KEY = "startup3_mock_final_v1";
  var MUTE_KEY = "startup3_mock_final_muted_v1";
  var LIMIT_MS = 40 * 60 * 1000; /* 40-minute exam */
  var WARN10_MS = 10 * 60 * 1000;
  var WARN5_MS = 5 * 60 * 1000;
  var LETTERS = ["A", "B", "C", "D"];
  var EXAM_NAME = "StartUp 3 Mock Final Exam";
  var MAX_PLAYS = 2;
  var LOGGER_URL = "https://script.google.com/macros/s/AKfycbyMPnkqXwSVHxIAsqasNZ6ss3TacpMa1iQ3iCesIV7_Yaj_kFmFrB9vvNizbNjzGTy1/exec";
  var logState = ""; /* "" | "sent" | "failed" (display only) */

  var app = document.getElementById("app");
  var overlay = document.getElementById("overlay");

  function clean(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function loadStudent() {
    try {
      var raw = localStorage.getItem(STUDENT_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      var name = clean(o && o.name), id = clean(o && (o.studentId || o.studentNumber));
      return name && id ? { name: name, studentId: id } : null;
    } catch (e) { return null; }
  }
  function saveStudent(st) {
    try { localStorage.setItem(STUDENT_KEY, JSON.stringify({ name: st.name, studentId: st.studentId, savedAt: new Date().toISOString() })); } catch (e) {}
  }
  function freshState() {
    return { attemptStartMs: null, attemptNumber: 0, answers: new Array(30).fill(null), submitted: false, finishedAtMs: null, autoSubmitted: false, current: 0, student: null, plays: {}, logged: false, warned10: false, warned5: false, limitMs: null };
  }
  function loadState() {
    try {
      var o = JSON.parse(localStorage.getItem(STATE_KEY) || "null");
      if (!o || !Array.isArray(o.answers)) return freshState();
      var s = freshState();
      for (var k in s) if (k in o) s[k] = o[k];
      while (s.answers.length < 30) s.answers.push(null);
      s.answers = s.answers.slice(0, 30).map(function (a) { return (a === 0 || a === 1 || a === 2 || a === 3) ? a : null; });
      s.current = Math.max(0, Math.min(29, s.current | 0));
      s.plays = s.plays || {};
      s.logged = s.logged === true;
      s.warned10 = s.warned10 === true;
      s.warned5 = s.warned5 === true;
      s.limitMs = (o.limitMs === 30 * 60 * 1000 || o.limitMs === 40 * 60 * 1000) ? o.limitMs : (s.attemptStartMs ? 30 * 60 * 1000 : null);
      return s;
    } catch (e) { return freshState(); }
  }
  function saveState() { try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {} }

  var state = loadState();
  var muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === "1"; } catch (e) {}
  var view = "welcome";
  var reviewFilter = "all";
  var tickTimer = null;
  var audio = new Audio();
  audio.preload = "auto";
  var audioQ = null;
  var speed = 1.0;
  var rafId = null;

  var actx = null;
  function ac() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (actx && actx.state === "suspended") { try { actx.resume(); } catch (e) {} }
    return actx;
  }
  function tone(freq, start, dur, type, gain) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    var t0 = c.currentTime + start;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.18, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  var sfx = {
    tap: function () { if (muted) return; tone(660, 0, 0.08, "sine", 0.08); },
    select: function () { if (muted) return; tone(784, 0, 0.09, "triangle", 0.16); tone(1175, 0.07, 0.14, "triangle", 0.14); },
    start: function () { if (muted) return; [523, 659, 784].forEach(function (f, i) { tone(f, i * 0.09, 0.16, "triangle", 0.16); }); },
    warn: function () { if (muted) return; tone(392, 0, 0.14, "square", 0.08); tone(330, 0.15, 0.2, "square", 0.08); },
    fanfare: function (good) {
      if (muted) return;
      var notes = good ? [523, 659, 784, 1047, 784, 1047, 1319] : [523, 587, 659, 784];
      notes.forEach(function (f, i) { tone(f, i * 0.12, 0.22, "triangle", 0.17); });
    }
  };

  function confetti() {
    if (muted) return;
    var cv = document.getElementById("confetti");
    var ctx = cv.getContext("2d");
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    var colors = ["#c45c26", "#f0a35e", "#ffd05a", "#2e9d5b", "#1f6feb", "#e05a8d"];
    var ps = [];
    for (var i = 0; i < 120; i++) ps.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.5, r: 5 + Math.random() * 6, c: colors[i % colors.length], vy: 2 + Math.random() * 3.5, vx: -1.5 + Math.random() * 3, a: Math.random() * 6.28, va: -0.2 + Math.random() * 0.4 });
    var t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ps.forEach(function (p) { p.y += p.vy; p.x += p.vx; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6); ctx.restore(); });
      if (t - t0 < 3200) requestAnimationFrame(frame); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(t0);
  }

  function limitMs() { return state.limitMs || LIMIT_MS; }
  function limitLabel() { return fmt(limitMs()); }
  function remainingMs() {
    if (!state.attemptStartMs) return LIMIT_MS;
    var end = state.submitted && state.finishedAtMs ? state.finishedAtMs : Date.now();
    return Math.max(0, limitMs() - (end - state.attemptStartMs));
  }
  function paceClass(rem) { return rem <= WARN5_MS ? " red" : rem <= WARN10_MS ? " amber" : ""; }
  function fmt(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60); s = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function fmtUsed(ms) {
    var s = Math.max(0, Math.min(Math.round(limitMs() / 1000), Math.round(ms / 1000)));
    var m = Math.floor(s / 60); s = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
  function taipeiStamp(ms) {
    try {
      var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date(ms));
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var hh = o.hour === "24" ? "00" : o.hour;
      return o.year + "-" + o.month + "-" + o.day + " " + hh + ":" + o.minute + " (Taipei)";
    } catch (e) { return new Date(ms).toISOString(); }
  }
  function answeredCount() { return state.answers.filter(function (a) { return a !== null; }).length; }

  function startTicking() {
    stopTicking();
    tickTimer = setInterval(tick, 250);
    tick();
  }
  function stopTicking() { if (tickTimer) { clearInterval(tickTimer); tickTimer = null; } }
  function tick() {
    if (!state.attemptStartMs || state.submitted) { stopTicking(); return; }
    var rem = remainingMs();
    if (rem <= 0) { submitExam(true); return; }
    var el = document.getElementById("timer");
    if (el) {
      el.querySelector(".tval").textContent = fmt(rem);
      var pace = paceClass(rem).trim();
      el.classList.toggle("amber", pace === "amber");
      el.classList.toggle("red", pace === "red");
      var bar = document.getElementById("timebar");
      if (bar) bar.style.width = Math.max(0, Math.min(100, (rem / limitMs()) * 100)) + "%";
      var tb = document.getElementById("topbar");
      if (tb) { tb.classList.toggle("amber", pace === "amber"); tb.classList.toggle("red", pace === "red"); }
    }
    checkWarnings(rem);
  }

  var toastTimer = null;
  function showToast(kind, html, ms) {
    var box = document.getElementById("toast");
    if (!box) return;
    box.className = "toast " + kind;
    box.innerHTML = html;
    box.hidden = false;
    box.classList.remove("show");
    void box.offsetWidth;
    box.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.classList.remove("show"); setTimeout(function () { box.hidden = true; }, 350); }, ms || 6000);
  }
  function checkWarnings(rem) {
    if (view !== "exam" || state.submitted) return;
    if (rem <= WARN5_MS) {
      if (!state.warned5) {
        state.warned5 = true; state.warned10 = true; saveState();
        sfx.warn();
        showToast("urgent", "<b>⏰ 5 minutes left! · 剩下 5 分鐘！ · Còn 5 phút!</b><span>Check your answers and finish up. · 檢查答案，準備完成。 · Kiểm tra lại đáp án nhé.</span>", 7000);
      }
    } else if (rem <= WARN10_MS && !state.warned10) {
      state.warned10 = true; saveState();
      sfx.tap();
      showToast("warn", "<b>⏳ 10 minutes left · 剩下 10 分鐘 · Còn 10 phút</b><span>Keep going, you're doing great! · 繼續加油！ · Cố lên nhé!</span>", 6000);
    }
  }

  var resumeOk = false;
  var playOpen = false;
  function playsOf(n) { return Math.min(99, Math.max(0, (state.plays && state.plays[n]) | 0)); }
  function examLocked(n) { return view === "exam" && playsOf(n) >= MAX_PLAYS; }
  function stopAudio() {
    resumeOk = false;
    playOpen = false;
    try { audio.pause(); } catch (e) {}
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    updatePlayers();
  }
  function playClip(q, restart) {
    var inExam = view === "exam";
    var same = audioQ === q.n && audio.src === new URL(q.audio, location.href).href;
    var resuming = same && resumeOk && !restart && audio.paused && !audio.ended && audio.currentTime > 0;
    if (inExam && !resuming && playsOf(q.n) >= MAX_PLAYS) { updatePlayers(); return; }
    ac();
    var src = new URL(q.audio, location.href).href;
    if (audioQ !== q.n || audio.src !== src) {
      audio.src = q.audio;
      audioQ = q.n;
    } else if (restart || audio.ended) {
      try { audio.currentTime = 0; } catch (e) {}
    }
    audio.playbackRate = speed;
    resumeOk = false;
    playOpen = true;
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
    if (inExam && !resuming) { state.plays[q.n] = playsOf(q.n) + 1; saveState(); }
    updatePlayers();
    progressLoop();
  }
  function progressLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    (function loop() { updatePlayers(); if (!audio.paused && !audio.ended) rafId = requestAnimationFrame(loop); else rafId = null; })();
  }
  function updatePlayers() {
    var nodes = document.querySelectorAll("[data-player]");
    for (var i = 0; i < nodes.length; i++) {
      var box = nodes[i];
      var n = +box.getAttribute("data-player");
      var active = audioQ === n;
      var d = active && isFinite(audio.duration) ? audio.duration : 0;
      var t = active ? audio.currentTime : 0;
      var fill = box.querySelector(".fill");
      if (fill) fill.style.width = (d ? Math.min(100, (t / d) * 100) : 0) + "%";
      var cur = box.querySelector(".tcur"), dur = box.querySelector(".tdur");
      if (cur) cur.textContent = fmt(t * 1000);
      if (dur && d) dur.textContent = fmt(d * 1000);
      var playing = active && !audio.paused && !audio.ended;
      var pb = box.querySelector(".playbtn, .replaybtn");
      if (pb && pb.classList.contains("playbtn")) {
        pb.textContent = playing ? "❚❚" : "▶";
        var locked = examLocked(n) && !(active && playOpen);
        pb.disabled = locked;
        pb.classList.toggle("locked", locked);
        pb.setAttribute("aria-label", locked ? "Audio locked · 音檔已鎖定 · Đã khóa âm thanh" : playing ? "Pause audio · 暫停 · Tạm dừng" : "Play audio · 播放 · Phát");
        if (locked) pb.textContent = "🔒";
      }
      var pc = box.querySelector(".plays");
      if (pc && view === "exam") {
        var c = playsOf(n);
        pc.textContent = c >= MAX_PLAYS
          ? "Played " + MAX_PLAYS + " / " + MAX_PLAYS + " (Max) · 已達 " + MAX_PLAYS + " 次上限 · Đã hết " + MAX_PLAYS + " lượt nghe"
          : "Played " + c + " / " + MAX_PLAYS + " · 已播放 " + c + " / " + MAX_PLAYS + " 次 · Đã nghe " + c + " / " + MAX_PLAYS + " lần";
        pc.classList.toggle("maxed", c >= MAX_PLAYS);
      }
    }
  }
  audio.addEventListener("ended", function () { playOpen = false; resumeOk = false; updatePlayers(); });
  audio.addEventListener("pause", updatePlayers);
  audio.addEventListener("play", function () {
    if (view === "exam" && audioQ !== null && playsOf(audioQ) >= MAX_PLAYS && !playOpen) { try { audio.pause(); } catch (e) {} return; }
    audio.playbackRate = speed; progressLoop();
  });
  audio.addEventListener("loadedmetadata", updatePlayers);

  function playerHtml(q, mini) {
    if (mini) {
      return '<div class="mini-player" data-player="' + q.n + '"><button type="button" class="replaybtn" data-act="replay" data-q="' + q.n + '">▶ Replay · 重播 · Nghe lại</button><div class="bar"><div class="fill"></div></div></div>';
    }
    return '<div class="player" data-player="' + q.n + '"><div class="prow">' +
      '<button type="button" class="playbtn" data-act="play" data-q="' + q.n + '" aria-label="Play or replay audio">▶</button>' +
      '<div class="pmeta"><div class="plabel">🎧 Listen · 聽力音檔 · Nghe<small>Question ' + q.n + ' · Play up to 2 times · 最多播放 2 次 · Nghe tối đa 2 lần</small></div>' +
      '<div class="bar"><div class="fill"></div></div><div class="ptime"><span class="tcur">00:00</span><span class="tdur">--:--</span></div><div class="plays"></div></div>' +
      '<button type="button" class="speed" data-act="speed" aria-label="Playback speed">' + speed.toFixed(2).replace(/0$/, "") + 'x</button>' +
      '</div></div>';
  }

  function chipHtml() {
    var st = state.student || loadStudent() || { name: "—", studentId: "—" };
    return '<div class="chip"><span aria-hidden="true">🎓</span><span class="txt"><small>Student · 學生 · Sinh viên</small>' + esc(st.name) + " · " + esc(st.studentId) + '</span>' +
      '<button type="button" class="edit" data-act="edit">Change · 更改資料 · Đổi</button></div>';
  }
  function topbarHtml() {
    var rem = remainingMs();
    var pace = paceClass(rem).trim();
    return '<div class="topbar' + paceClass(rem) + '" id="topbar"><div class="toprow">' +
      '<div class="timer' + paceClass(rem) + '" id="timer" role="timer" aria-live="off" aria-label="Time Left · 剩餘時間 · Thời gian còn lại"><span class="tmain"><span aria-hidden="true">⏱</span><span class="tval">' + fmt(rem) + '</span></span></div>' +
      '<div class="count"><span id="ansCount">' + answeredCount() + ' / 30</span><small>answered · 已作答<br>đã làm</small></div>' +
      '<button type="button" class="iconbtn" data-act="mute" aria-label="Sound on or off">' + (muted ? "🔇" : "🔊") + "</button>" +
      '<button type="button" class="iconbtn map" data-act="map" aria-label="Question map">🗺️<span>1–30</span></button>' +
      "</div>" + '<div class="tlabel-row" aria-hidden="true"><span>Time Left</span><span>剩餘時間</span><span>Thời gian còn lại</span></div>' + chipHtml() + '<div class="timebar" aria-hidden="true"><div id="timebar" style="width:' + Math.max(0, Math.min(100, (rem / limitMs()) * 100)) + '%"></div></div>' + "</div>";
  }

  function render() {
    stopAudio();
    audioQ = null;
    if (state.attemptStartMs && !state.submitted && remainingMs() <= 0) { submitExam(true, true); return; }
    if (state.submitted && state.attemptStartMs) view = "results";
    else if (state.attemptStartMs && !state.submitted) view = "exam";
    else view = "welcome";
    if (view === "welcome") renderWelcome();
    else if (view === "exam") renderExam();
    else { if (!state.logged) logAttempt(); renderResults(); }
    window.scrollTo(0, 0);
  }

  function renderWelcome() {
    stopTicking();
    var saved = loadStudent();
    var nextAttempt = (state.attemptNumber || 0) + 1;
    app.innerHTML = '<div class="wrap-top"></div>' +
      '<section class="card hero" aria-labelledby="heroTitle">' +
      '<div class="emoji" aria-hidden="true">📝</div>' +
      "<h1 id=\"heroTitle\">StartUp 3<br>Mock Final Exam</h1>" +
      '<p class="zh">模擬期末考 · Bài thi thử cuối kỳ</p>' +
      '<div class="pills"><span class="pill">30 questions · 30 題</span><span class="pill">⏱ 40:00</span><span class="pill">🎧 15 Listening</span><span class="pill">📖 15 Reading &amp; Grammar</span></div>' +
      '<ul class="rules">' +
      "<li><span class=\"ricon\" aria-hidden=\"true\">🎧</span><span>Part 1 · Listening (Q1–Q15)<small>第一部分：聽力 · Phần 1: Nghe<br>Each audio can be played up to 2 times. · 每段聽力音檔最多播放 2 次。 · Mỗi đoạn nghe chỉ được phát tối đa 2 lần.</small></span></li>" +
      "<li><span class=\"ricon\" aria-hidden=\"true\">📖</span><span>Part 2 · Vocabulary, Grammar, Cloze &amp; Reading (Q16–Q30)<small>第二部分：字彙、文法、克漏字、閱讀 · Phần 2: Từ vựng, ngữ pháp, điền từ, đọc hiểu</small></span></li>" +
      "<li><span class=\"ricon\" aria-hidden=\"true\">⏱</span><span>You have 40 minutes. The test submits itself at 00:00.<small>限時 40 分鐘，時間到會自動交卷。 · Bạn có 40 phút. Hết giờ bài sẽ tự nộp.</small></span></li>" +
      "<li><span class=\"ricon\" aria-hidden=\"true\">📚</span><span>Unit 4 Lessons 1–4 · Unit 6 Lessons 1–3 &amp; 5<small>範圍：第四單元第 1–4 課、第六單元第 1–3、5 課 · Phạm vi: Unit 4 (L1–4), Unit 6 (L1–3, L5)</small></span></li>" +
      "</ul>" +
      '<div class="login-box">' +
      '<p class="login-title">🎓 Student Login · 學生登入 · Đăng nhập sinh viên</p>' +
      (saved ? '<p class="saved-note">✔ Welcome back! Please check your name and student number.<br>歡迎回來！請確認你的姓名和學號。 · Chào mừng trở lại! Hãy kiểm tra họ tên và mã số.</p>' : '<p class="note" style="margin-top:6px">Please enter your name and student number.<br>請輸入你的姓名和學號。 · Vui lòng nhập họ tên và mã số sinh viên.</p>') +
      '<div class="field"><label for="inName">Name · 姓名 · Họ tên</label><input id="inName" type="text" maxlength="60" autocomplete="name" enterkeyhint="next" placeholder="Name · 姓名 · Họ tên" value="' + esc(saved ? saved.name : "") + '"></div>' +
      '<div class="field"><label for="inId">Student Number · 學號 · Mã số sinh viên</label><input id="inId" type="text" maxlength="30" autocapitalize="characters" autocomplete="off" enterkeyhint="done" placeholder="e.g. B1234567" value="' + esc(saved ? saved.studentId : "") + '"></div>' +
      '<p class="err" id="loginErr" role="alert" aria-live="polite"></p>' +
      "</div>" +
      '<button type="button" class="btn primary mt" id="startBtn" data-act="start">Start 40-Min Mock Final · 開始 40 分鐘模擬考 · Bắt đầu thi thử 40 phút</button>' +
      '<p class="note mt">Attempt #' + nextAttempt + ' · 第 ' + nextAttempt + " 次 · Lần " + nextAttempt + "<br>The timer starts when you tap Start. · 按下開始後才開始計時。 · Đồng hồ bắt đầu khi bạn nhấn Bắt đầu.</p>" +
      "</section>" +
      '<p class="footer-note">StartUp 3 · Mock Final · Unit 4 (L1–4) &amp; Unit 6 (L1–3, L5)</p>';
    var nameEl = document.getElementById("inName"), idEl = document.getElementById("inId"), btn = document.getElementById("startBtn");
    function refresh() {
      var ok = clean(nameEl.value) && clean(idEl.value);
      btn.disabled = !ok;
    }
    nameEl.addEventListener("input", function () { nameEl.classList.remove("bad"); refresh(); });
    idEl.addEventListener("input", function () { idEl.classList.remove("bad"); refresh(); });
    refresh();
  }

  function passageHtml(q) {
    if (!q.passage) return "";
    var p = PASS[q.passage];
    var txt = esc(p.text).replace(/\((\d+)\) ______/g, function (m, n) { return '<span class="blank">(' + n + ")</span>"; });
    var blue = q.passage === "B" || q.passage === "R2";
    return '<div class="passage' + (blue ? " blue" : "") + '"><h3>' + esc(p.title) + "</h3><p>" + txt + "</p></div>";
  }

  function renderExam() {
    var q = QS[state.current];
    var sel = state.answers[state.current];
    var p1 = q.part === 1;
    var html = topbarHtml() + '<section class="card" id="qcard">';
    html += '<div class="qhead"><span class="part-tag' + (p1 ? "" : " p2") + '">' + (p1 ? "🎧 Part 1 · Listening · 聽力" : "📖 Part 2 · " + esc(q.section)) + '</span><span class="qnum">Q' + q.n + " / 30</span></div>";
    if (p1) {
      html += '<div class="qtype">' + esc(q.type) + "</div>";
      html += playerHtml(q, false);
    }
    html += passageHtml(q);
    html += '<p class="qtext">' + esc(q.q) + "</p>";
    html += '<div class="opts" role="radiogroup">';
    q.opts.forEach(function (o, i) {
      html += '<button type="button" class="opt' + (sel === i ? " sel" : "") + '" role="radio" aria-checked="' + (sel === i) + '" data-act="pick" data-i="' + i + '"><span class="ltr">' + LETTERS[i] + '</span><span class="otxt">' + esc(o) + "</span></button>";
    });
    html += "</div></section>";
    html += '<div class="nav"><button type="button" class="btn secondary" data-act="prev"' + (state.current === 0 ? " disabled" : "") + ">‹ Previous · 上一題</button>" +
      (state.current < 29 ? '<button type="button" class="btn primary" data-act="next">Next · 下一題 ›</button>' : '<button type="button" class="btn green" data-act="submit">Submit Exam · 交卷 · Nộp bài</button>') + "</div>";
    if (state.current < 29) html += '<div class="submit-row"><button type="button" class="btn secondary small" data-act="submit">Submit Exam · 交卷 · Nộp bài</button></div>';
    html += '<p class="footer-note">Your answers and timer are saved automatically. · 答案和時間會自動儲存。 · Đáp án và thời gian được lưu tự động.</p>';
    app.innerHTML = html;
    updatePlayers();
    startTicking();
  }


  /* ---------- Auto-log a submitted attempt (once per attempt) ---------- */
  function logAttempt() {
    if (!state.submitted || !state.attemptStartMs || state.logged) return;
    state.logged = true;
    saveState();
    var st = state.student || loadStudent() || { name: "", studentId: "" };
    var sc = scoreInfo();
    var totalScore = sc.total, p1Score = sc.p1, p2Score = sc.p2;
    var autoSubmitted = !!state.autoSubmitted;
    var formattedTimeUsed = fmtUsed((state.finishedAtMs || Date.now()) - state.attemptStartMs);
    var attemptNumber = state.attemptNumber;
    logState = "sent";
    try {
      fetch(LOGGER_URL, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          app: "Mock Final (30Q)",
          mode: (limitMs() / 60000) + "-Min Timed" + (autoSubmitted ? " (Auto-Submit)" : ""),
          name: st.name,
          studentId: st.studentId,
          score: totalScore,
          total: 30,
          percent: Math.round((totalScore / 30) * 100) + "%",
          part1: p1Score + "/15",
          part2: p2Score + "/15",
          timeUsed: formattedTimeUsed,
          notes: "Attempt #" + attemptNumber + (autoSubmitted ? " (Time's up)" : "")
        })
      }).then(function () { logState = "sent"; updateLogBadge(); }, function () { logState = "failed"; updateLogBadge(); });
    } catch (e) { logState = "failed"; }
  }
  function logBadgeText() {
    return logState === "failed"
      ? "⚠ Score not saved (offline) · 分數未紀錄 · Chưa lưu điểm"
      : "✓ Score recorded · 分數已自動紀錄 · Đã lưu điểm";
  }
  function updateLogBadge() {
    var b = document.getElementById("logBadge");
    if (b) b.textContent = logBadgeText();
  }

  function scoreInfo() {
    var p1 = 0, p2 = 0;
    QS.forEach(function (q, i) { if (state.answers[i] === q.ans) { if (q.part === 1) p1++; else p2++; } });
    return { p1: p1, p2: p2, total: p1 + p2 };
  }

  function renderResults() {
    stopTicking();
    var sc = scoreInfo();
    var st = state.student || loadStudent() || { name: "—", studentId: "—" };
    var used = (state.finishedAtMs || Date.now()) - state.attemptStartMs;
    var pct = Math.round((sc.total / 30) * 100);
    var msg = sc.total >= 27 ? "🌟 Excellent! 太棒了！ Tuyệt vời!" : sc.total >= 21 ? "🎉 Great job! 做得很好！ Làm tốt lắm!" : sc.total >= 15 ? "👍 Good effort! 繼續加油！ Cố lên!" : "💪 Keep practicing! 再練習一下！ Hãy luyện tập thêm!";
    var html = '<div class="wrap-top"></div>' + chipHtml();
    if (state.autoSubmitted) html += '<div class="timesup" role="status"><b>⏰ Time\'s up! · 時間到！ · Hết giờ!</b><span>Your exam was submitted automatically. · 考試已自動交卷。 · Bài thi đã được tự động nộp.</span></div>';
    html += '<section class="result-card" id="resultCard" aria-labelledby="rName">' +
      '<div class="banner">📸 Screenshot for attendance · 點名截圖用 · Chụp màn hình để điểm danh' +
      (state.logged ? '<small id="logBadge" class="logbadge">' + esc(logBadgeText()) + "</small>" : "") +
      "</div>" +
      '<div class="r-label">Name · 姓名 · Họ tên</div><div class="r-name" id="rName">' + esc(st.name) + "</div>" +
      '<div class="r-label">Student Number · 學號 · Mã số sinh viên</div><div class="r-id" id="rId">' + esc(st.studentId) + "</div>" +
      '<div class="r-exam">' + EXAM_NAME + " · 模擬期末考</div>" +
      '<div class="score"><div class="big" id="rScore">' + sc.total + " <span>/ 30</span></div><div class=\"pct\">" + pct + "% · Score · 分數 · Điểm</div></div>" +
      '<div class="brk"><div><small>🎧 Part 1 Listening<br>第一部分 聽力</small><b id="rP1">' + sc.p1 + ' / 15</b></div><div><small>📖 Part 2 Reading &amp; Vocab/Grammar<br>第二部分 閱讀・字彙・文法</small><b id="rP2">' + sc.p2 + " / 15</b></div></div>" +
      '<div class="meta">' +
      '<div><span>⏱ Time Used · 使用時間 · Thời gian</span><span id="rTime">' + fmtUsed(used) + " / " + limitLabel() + "" + (state.autoSubmitted ? '<span class="badge-auto">Time\'s up · 時間到 · Hết giờ</span>' : "") + "</span></div>" +
      '<div><span>🔁 Attempt · 次數 · Lần thi</span><span id="rAttempt">Attempt #' + state.attemptNumber + "</span></div>" +
      '<div><span>📅 Finished · 完成時間</span><span>' + esc(taipeiStamp(state.finishedAtMs || Date.now())) + "</span></div>" +
      "</div>" +
      '<p class="msg">' + msg + "</p>" +
      "</section>";
    html += '<div class="mt"><button type="button" class="btn green" data-act="retry">Try Again · 再考一次 · Thi lại</button></div>';
    html += '<div class="mt" style="text-align:center"><button type="button" class="iconbtn" data-act="mute" aria-label="Sound on or off">' + (muted ? "🔇" : "🔊") + "</button></div>";
    var wrongCount = 30 - sc.total;
    html += '<div class="review-head"><h2>📖 Review · 檢討 · Xem lại</h2></div>';
    html += '<div class="filters"><button type="button" data-act="filter" data-f="all" class="' + (reviewFilter === "all" ? "on" : "") + '">All 30 · 全部</button><button type="button" data-act="filter" data-f="wrong" class="' + (reviewFilter === "wrong" ? "on" : "") + '">Wrong Only · 只看錯題 (' + wrongCount + ")</button></div>";
    html += '<div id="reviewList">' + reviewHtml() + "</div>";
    html += '<p class="footer-note">StartUp 3 · Mock Final · Unit 4 (L1–4) &amp; Unit 6 (L1–3, L5)</p>';
    app.innerHTML = html;
    updatePlayers();
  }

  function reviewHtml() {
    var out = "";
    QS.forEach(function (q, i) {
      var a = state.answers[i];
      var ok = a === q.ans;
      if (reviewFilter === "wrong" && ok) return;
      out += '<section class="card rq" data-rq="' + q.n + '">';
      out += '<div class="qhead"><span class="part-tag' + (q.part === 1 ? "" : " p2") + '">Q' + q.n + " · " + (q.part === 1 ? "🎧 Listening" : "📖 " + esc(q.section)) + " · " + esc(q.lesson) + '</span><span class="status ' + (ok ? "ok" : "bad") + '">' + (ok ? "✔ Correct · 答對" : a === null ? "✖ No answer · 未作答" : "✖ Wrong · 答錯") + "</span></div>";
      if (q.part === 1) out += playerHtml(q, true);
      if (q.passage) out += passageHtml(q);
      out += '<p class="qtext">' + esc(q.q) + "</p>";
      out += '<div class="opts">';
      q.opts.forEach(function (o, j) {
        var cls = "";
        if (j === q.ans) cls = " correct";
        else if (j === a) cls = " wrong";
        out += '<div class="opt' + cls + '"><span class="ltr">' + LETTERS[j] + '</span><span class="otxt">' + esc(o) + (j === q.ans ? " ✔" : "") + (j === a && j !== q.ans ? " ✖" : "") + "</span></div>";
      });
      out += "</div>";
      out += '<div class="ans-line"><span>Your answer · 你的答案 · Câu trả lời của bạn: ' + (a === null ? "— (no answer · 未作答)" : LETTERS[a] + ". " + esc(q.opts[a])) + "</span><span>Correct answer · 正確答案 · Đáp án đúng: " + LETTERS[q.ans] + ". " + esc(q.opts[q.ans]) + "</span></div>";
      if (q.part === 1) {
        out += '<div class="transcript"><h4>📝 Transcript · 聽力原文 · Lời thoại</h4>' + q.transcript.split("\n").map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("") + '<div class="voices">🎙 Grok voices · 配音: ' + esc(q.voices.join(", ")) + "</div></div>";
      }
      out += '<div class="explain"><p><b class="tag">EN</b>' + esc(q.en) + "</p><p><b class=\"tag\">中文</b>" + esc(q.zh) + "</p><p><b class=\"tag\">VI</b>" + esc(q.vi) + "</p></div>";
      out += "</section>";
    });
    if (!out) out = '<p class="note">🎉 Perfect! No wrong answers. · 全部答對！ · Đúng hết!</p>';
    return out;
  }

  function closeOverlay() { overlay.hidden = true; overlay.innerHTML = ""; }
  function openOverlay(html) { overlay.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + "</div>"; overlay.hidden = false; }
  overlay.addEventListener("click", function (e) { if (e.target === overlay) closeOverlay(); });

  function showMap() {
    var h = '<h2>🗺️ Question Map</h2><p class="sub">題號表 · Bảng câu hỏi · Tap a number to jump</p>';
    [["🎧 Part 1 · Listening · 聽力 (Q1–Q15)", 0, 15], ["📖 Part 2 · Reading / Vocab / Grammar (Q16–Q30)", 15, 30]].forEach(function (g) {
      h += '<div class="mapgroup"><h3>' + g[0] + '</h3><div class="mapgrid">';
      for (var i = g[1]; i < g[2]; i++) h += '<button type="button" data-act="jump" data-i="' + i + '" class="' + (state.answers[i] !== null ? "done " : "") + (state.current === i ? "cur" : "") + '">' + (i + 1) + "</button>";
      h += "</div></div>";
    });
    h += '<div class="legend"><span><i class="done"></i>Answered · 已作答</span><span><i></i>Not yet · 未作答</span></div>';
    h += '<button type="button" class="btn secondary" data-act="close">Close · 關閉 · Đóng</button>';
    h += '<button type="button" class="btn green" data-act="submit">Submit Exam · 交卷 · Nộp bài</button>';
    openOverlay(h);
  }

  function confirmSubmit() {
    var missing = [];
    state.answers.forEach(function (a, i) { if (a === null) missing.push(i + 1); });
    var h = "<h2>Submit Exam?</h2><p class=\"sub\">確定要交卷嗎？ · Bạn chắc chắn muốn nộp bài?</p>";
    if (missing.length) {
      h += '<div class="unans-list">⚠️ ' + missing.length + " unanswered · 未作答 · chưa làm: " + missing.join(", ") + "</div>";
      h += '<p class="note">Unanswered questions will be marked wrong.<br>未作答的題目會算錯。 · Câu chưa làm sẽ bị tính sai.</p>';
    } else {
      h += '<p class="note">You answered all 30 questions! 🎉<br>30 題都作答了！</p>';
    }
    h += '<button type="button" class="btn green" data-act="confirmSubmit">Yes, Submit · 確定交卷 · Nộp bài</button>';
    h += '<button type="button" class="btn secondary" data-act="close">Keep Working · 繼續作答 · Làm tiếp</button>';
    openOverlay(h);
  }

  function editStudent() {
    var st = state.student || loadStudent() || { name: "", studentId: "" };
    var h = '<h2>Change · 更改資料 · Đổi</h2><p class="sub">Fix your name or student number.<br>修正姓名或學號。計時不會停止。 · Sửa họ tên hoặc mã số.</p>' +
      '<div class="field"><label for="edName">Name · 姓名 · Họ tên</label><input id="edName" type="text" maxlength="60" value="' + esc(st.name) + '"></div>' +
      '<div class="field"><label for="edId">Student Number · 學號 · Mã số sinh viên</label><input id="edId" type="text" maxlength="30" autocapitalize="characters" value="' + esc(st.studentId) + '"></div>' +
      '<p class="err" id="edErr" role="alert"></p>' +
      '<button type="button" class="btn primary" data-act="saveEdit">Save · 儲存 · Lưu</button>' +
      '<button type="button" class="btn secondary" data-act="close">Cancel · 取消 · Hủy</button>';
    openOverlay(h);
  }

  function startAttempt() {
    var nameEl = document.getElementById("inName"), idEl = document.getElementById("inId"), err = document.getElementById("loginErr");
    var name = clean(nameEl.value), id = clean(idEl.value);
    if (!name || !id) {
      if (!name) nameEl.classList.add("bad");
      if (!id) idEl.classList.add("bad");
      err.textContent = "Please enter both your name and student number. · 請輸入姓名和學號。 · Vui lòng nhập họ tên và mã số sinh viên.";
      sfx.warn();
      return;
    }
    var st = { name: name, studentId: id };
    saveStudent(st);
    var n = (state.attemptNumber || 0) + 1;
    state = freshState();
    state.attemptNumber = n;
    state.attemptStartMs = Date.now();
    state.limitMs = LIMIT_MS;
    state.student = st;
    saveState();
    sfx.start();
    reviewFilter = "all";
    render();
  }

  function submitExam(auto, silent) {
    if (state.submitted || !state.attemptStartMs) return;
    state.submitted = true;
    state.autoSubmitted = !!auto;
    state.finishedAtMs = auto ? state.attemptStartMs + limitMs() : Date.now();
    if (!state.student) state.student = loadStudent();
    saveState();
    stopTicking();
    closeOverlay();
    stopAudio();
    logAttempt();
    render();
    if (auto && !silent) { sfx.warn(); }
    var sc = scoreInfo();
    setTimeout(function () { sfx.fanfare(sc.total >= 18); if (sc.total >= 18) confetti(); }, auto ? 500 : 50);
  }

  function retry() {
    var n = (state.attemptNumber || 0) + 1;
    var st = loadStudent() || state.student;
    state = freshState();
    state.attemptNumber = n - 1;
    saveState();
    reviewFilter = "all";
    render();
    void st;
    sfx.tap();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act]");
    if (!t) return;
    var act = t.getAttribute("data-act");
    if (act === "start") { startAttempt(); return; }
    if (act === "pick") {
      if (state.submitted) return;
      var i = +t.getAttribute("data-i");
      state.answers[state.current] = state.answers[state.current] === i ? null : i;
      saveState();
      sfx.select();
      var opts = t.parentNode.querySelectorAll(".opt");
      for (var k = 0; k < opts.length; k++) { var on = state.answers[state.current] === k; opts[k].classList.toggle("sel", on); opts[k].setAttribute("aria-checked", on); }
      var c = document.getElementById("ansCount"); if (c) c.textContent = answeredCount() + " / 30";
      return;
    }
    if (act === "next" || act === "prev") {
      stopAudio();
      state.current = Math.max(0, Math.min(29, state.current + (act === "next" ? 1 : -1)));
      saveState(); sfx.tap(); renderExam(); window.scrollTo(0, 0); return;
    }
    if (act === "jump") { closeOverlay(); stopAudio(); state.current = +t.getAttribute("data-i"); saveState(); sfx.tap(); renderExam(); window.scrollTo(0, 0); return; }
    if (act === "map") { sfx.tap(); showMap(); return; }
    if (act === "close") { closeOverlay(); return; }
    if (act === "submit") { if (state.submitted) return; sfx.tap(); confirmSubmit(); return; }
    if (act === "confirmSubmit") { submitExam(false); return; }
    if (act === "retry") { retry(); return; }
    if (act === "mute") {
      muted = !muted; try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (e2) {}
      var btns = document.querySelectorAll('[data-act="mute"]'); for (var b = 0; b < btns.length; b++) btns[b].textContent = muted ? "🔇" : "🔊";
      if (!muted) sfx.tap();
      return;
    }
    if (act === "edit") { sfx.tap(); editStudent(); return; }
    if (act === "saveEdit") {
      var nm = clean(document.getElementById("edName").value), idv = clean(document.getElementById("edId").value);
      if (!nm || !idv) { document.getElementById("edErr").textContent = "Please fill in both fields. · 兩個欄位都要填。 · Vui lòng điền cả hai ô."; return; }
      var st = { name: nm, studentId: idv };
      saveStudent(st);
      if (state.attemptStartMs) { state.student = st; saveState(); }
      closeOverlay();
      var chips = document.querySelectorAll(".chip");
      if (view === "exam") renderExam(); else if (view === "results") renderResults();
      sfx.select();
      return;
    }
    if (act === "play") {
      var q = QS[+t.getAttribute("data-q") - 1];
      if (audioQ === q.n && !audio.paused) { audio.pause(); resumeOk = true; updatePlayers(); return; }
      if (examLocked(q.n) && !(audioQ === q.n && resumeOk && !audio.ended && audio.currentTime > 0)) { updatePlayers(); return; }
      playClip(q, audio.ended);
      return;
    }
    if (act === "replay") {
      var q2 = QS[+t.getAttribute("data-q") - 1];
      playClip(q2, true);
      return;
    }
    if (act === "speed") {
      speed = speed === 1.0 ? 0.85 : 1.0;
      audio.playbackRate = speed;
      t.textContent = speed === 1 ? "1.0x" : "0.85x";
      sfx.tap();
      return;
    }
    if (act === "filter") {
      reviewFilter = t.getAttribute("data-f");
      stopAudio();
      var fb = document.querySelectorAll('[data-act="filter"]'); for (var f = 0; f < fb.length; f++) fb[f].classList.toggle("on", fb[f] === t);
      document.getElementById("reviewList").innerHTML = reviewHtml();
      updatePlayers();
      sfx.tap();
      return;
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeOverlay();
    if (e.key === "Enter" && view === "welcome" && (e.target.id === "inName" || e.target.id === "inId")) { e.preventDefault(); startAttempt(); }
  });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
  window.addEventListener("pageshow", function () { tick(); });
  window.addEventListener("storage", function (e) { if (e.key === STATE_KEY) { state = loadState(); render(); } });

  render();
})();
