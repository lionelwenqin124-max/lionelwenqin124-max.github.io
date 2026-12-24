/* StartUp 3 Listening — required student login (Name + Student Number).
   Shared key startup3_listening_student_v1 across U4 and U6 (same origin). */
(function () {
  "use strict";
  var KEY = "startup3_listening_student_v1";
  var isU6 = /u6-listening/.test(location.pathname);
  var UNIT = isU6 ? "Unit 6 Listening" : "Unit 4 Listening";

  function clean(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      var name = clean(o && o.name), id = clean(o && (o.studentId || o.studentNumber));
      return name && id ? { name: name, studentId: id } : null;
    } catch (e) { return null; }
  }
  function save(st) {
    try { localStorage.setItem(KEY, JSON.stringify({ name: st.name, studentId: st.studentId, savedAt: new Date().toISOString() })); } catch (e) {}
  }

  var student = load();
  var gateOpen = false;
  var editing = false;

  var css = [
    "#slGate{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:calc(18px + env(safe-area-inset-top,0px)) 16px calc(18px + env(safe-area-inset-bottom,0px));background:rgba(40,24,12,.45);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}",
    "#slGate[hidden]{display:none!important}",
    ".sl-card{width:min(420px,100%);margin:auto 0;border-radius:28px;padding:22px 18px 18px;box-shadow:0 20px 50px rgba(0,0,0,.25);text-align:center;animation:slPop .25s ease}",
    "@keyframes slPop{0%{transform:scale(.96);opacity:0}100%{transform:scale(1);opacity:1}}",
    ".sl-badge{width:60px;height:60px;border-radius:20px;margin:0 auto 10px;display:grid;place-items:center;font-size:1.9rem;color:#fff}",
    ".sl-card h2{margin:0;font-size:1.55rem;line-height:1.15}",
    ".sl-card .sl-sub{margin:4px 0 0;font-weight:800}",
    ".sl-card .sl-unit{display:inline-block;margin:10px 0 4px;padding:5px 12px;border-radius:999px;font-size:.8rem;font-weight:800}",
    ".sl-note{margin:6px 0 14px;font-size:.9rem;font-weight:700;line-height:1.45}",
    ".sl-field{text-align:left;margin-top:12px}",
    ".sl-field label{display:block;font-weight:800;font-size:.92rem;margin:0 0 6px 4px}",
    ".sl-field input{width:100%;min-height:54px;border-radius:16px;padding:12px 14px;font-size:17px;font-weight:700;outline:none;border:2px solid}",
    ".sl-field input.sl-bad{border-color:#d4534a!important}",
    ".sl-err{min-height:1.3em;margin:10px 0 0;font-weight:800;font-size:.9rem;color:#d4534a;line-height:1.4}",
    ".sl-go{width:100%;min-height:56px;margin-top:8px;border:0;border-radius:18px;color:#fff;font-size:1.05rem;font-weight:900;cursor:pointer}",
    ".sl-go[disabled]{opacity:.45;cursor:not-allowed}",
    ".sl-cancel{width:100%;min-height:48px;margin-top:8px;border-radius:16px;border:2px solid;background:transparent;font-weight:800;cursor:pointer}",
    ".sl-chip{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:-6px 0 14px;padding:8px 10px 8px 12px;border-radius:16px;font-weight:800;font-size:.95rem}",
    ".sl-chip .sl-chip-ico{font-size:1.1rem}",
    ".sl-chip .sl-chip-txt{flex:1 1 auto;min-width:0;overflow-wrap:anywhere;line-height:1.3}",
    ".sl-chip .sl-chip-txt small{font-weight:700;font-size:.74rem;opacity:.75;margin-right:6px}",
    ".sl-edit{flex:none;margin-left:auto;border:0;border-radius:12px;padding:6px 10px;font-weight:800;font-size:.78rem;cursor:pointer;min-height:34px}",
    ".sl-result{margin:0 0 14px;padding:12px 12px;border-radius:18px;text-align:center}",
    ".sl-result .sl-r-title{font-size:.78rem;font-weight:800;letter-spacing:.02em;opacity:.85}",
    ".sl-result .sl-r-name{font-size:1.45rem;font-weight:900;line-height:1.2;margin-top:4px;overflow-wrap:anywhere}",
    ".sl-result .sl-r-id{font-size:1.25rem;font-weight:900;line-height:1.2;margin-top:2px;letter-spacing:.04em;overflow-wrap:anywhere}",
    ".sl-result .sl-r-meta{font-size:.78rem;font-weight:700;margin-top:6px;opacity:.8}",
    /* Unit 4 warm theme */
    "body.sl-u4 #slGate{background:rgba(61,41,20,.42)}",
    "body.sl-u4 .sl-card{background:linear-gradient(170deg,#fffdf9,#ffe8d4);border:1px solid #ecd9c6;color:#3d2914;font-family:Nunito,'Noto Sans TC',sans-serif}",
    "body.sl-u4 .sl-badge{background:#c45c26;box-shadow:0 10px 22px rgba(196,92,38,.3)}",
    "body.sl-u4 .sl-sub{color:#9a4318}",
    "body.sl-u4 .sl-unit{background:#fff;border:1px solid #ecd9c6;color:#9a4318}",
    "body.sl-u4 .sl-note{color:#7a5a42}",
    "body.sl-u4 .sl-field input{background:#fff;border-color:#ecd9c6;color:#3d2914}",
    "body.sl-u4 .sl-field input:focus{border-color:#c45c26}",
    "body.sl-u4 .sl-go{background:#c45c26;box-shadow:0 10px 20px rgba(196,92,38,.28)}",
    "body.sl-u4 .sl-cancel{border-color:#ecd9c6;color:#7a5a42}",
    "body.sl-u4 .sl-chip{background:#fffdf9;border:1px solid #ecd9c6;color:#3d2914;box-shadow:0 8px 18px rgba(92,48,18,.08)}",
    "body.sl-u4 .sl-edit{background:#ffe8d4;color:#9a4318}",
    "body.sl-u4 .sl-result{background:#fff;border:2px dashed #e0a100;color:#3d2914}",
    "body.sl-u4 .sl-result .sl-r-id{color:#9a4318}",
    ".sl-result .sl-logged{margin-top:8px;display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(34,139,84,.12);color:#1d7a48;font-size:.74rem;font-weight:800;line-height:1.35}",
    /* Unit 6 blue theme */
    "body.sl-u6 #slGate{background:rgba(28,40,52,.42)}",
    "body.sl-u6 .sl-card{background:#fff;border:1px solid #dbe7fb;color:#1c2834;font-family:'Be Vietnam Pro','Noto Sans TC',sans-serif}",
    "body.sl-u6 .sl-badge{background:linear-gradient(160deg,#4c8dff,#1f6feb);box-shadow:0 10px 22px rgba(31,111,235,.3)}",
    "body.sl-u6 .sl-card h2{font-family:Fredoka,'Noto Sans TC',sans-serif}",
    "body.sl-u6 .sl-sub{color:#174ea6}",
    "body.sl-u6 .sl-unit{background:#e8f1ff;color:#174ea6}",
    "body.sl-u6 .sl-note{color:#5c6b7a}",
    "body.sl-u6 .sl-field input{background:#f7fbff;border-color:#d5e2f4;color:#1c2834}",
    "body.sl-u6 .sl-field input:focus{border-color:#1f6feb}",
    "body.sl-u6 .sl-go{background:#17325c}",
    "body.sl-u6 .sl-cancel{border-color:#d5e2f4;color:#5c6b7a}",
    "body.sl-u6 .sl-chip{background:#fff;border:1px solid #dbe7fb;color:#1c2834;box-shadow:0 8px 18px rgba(28,56,96,.08)}",
    "body.sl-u6 .sl-edit{background:#e8f1ff;color:#174ea6}",
    "body.sl-u6 .sl-result{background:#f3f8ff;border:2px dashed #1f6feb;color:#1c2834}",
    "body.sl-u6 .sl-result .sl-r-name{font-family:Fredoka,'Noto Sans TC',sans-serif}",
    "body.sl-u6 .sl-result .sl-r-id{color:#174ea6;font-family:Fredoka,'Noto Sans TC',sans-serif}"
  ].join("\n");

  function injectCss() {
    if (document.getElementById("slStyle")) return;
    var s = document.createElement("style");
    s.id = "slStyle";
    s.textContent = css;
    document.head.appendChild(s);
    document.body.classList.add(isU6 ? "sl-u6" : "sl-u4");
  }

  /* ---------- Login gate ---------- */
  var gate = null;
  function buildGate() {
    if (gate) return gate;
    gate = document.createElement("div");
    gate.id = "slGate";
    gate.hidden = true;
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-labelledby", "slTitle");
    gate.innerHTML =
      '<form class="sl-card" id="slForm" novalidate autocomplete="off">' +
      '<div class="sl-badge" aria-hidden="true">🎓</div>' +
      '<h2 id="slTitle">Student Login</h2>' +
      '<p class="sl-sub">學生登入 · Đăng nhập sinh viên</p>' +
      '<span class="sl-unit">StartUp 3 · ' + UNIT + "</span>" +
      '<p class="sl-note">Please enter your name and student number before you start.<br>開始前請先輸入姓名和學號。<br>Vui lòng nhập họ tên và mã số sinh viên trước khi bắt đầu.</p>' +
      '<div class="sl-field"><label for="slName">Name · 姓名 · Họ tên</label>' +
      '<input id="slName" name="name" type="text" maxlength="60" autocomplete="name" enterkeyhint="next" placeholder="Name · 姓名 · Họ tên"></div>' +
      '<div class="sl-field"><label for="slId">Student Number · 學號 · Mã số sinh viên</label>' +
      '<input id="slId" name="studentId" type="text" maxlength="30" autocapitalize="characters" autocomplete="off" enterkeyhint="done" placeholder="e.g. B1234567"></div>' +
      '<p class="sl-err" id="slErr" role="alert" aria-live="polite"></p>' +
      '<button class="sl-go" id="slGo" type="submit" disabled>Start · 開始 · Bắt đầu</button>' +
      '<button class="sl-cancel" id="slCancel" type="button" hidden>Cancel · 取消 · Hủy</button>' +
      "</form>";
    document.body.appendChild(gate);
    var nameEl = gate.querySelector("#slName");
    var idEl = gate.querySelector("#slId");
    var go = gate.querySelector("#slGo");
    var err = gate.querySelector("#slErr");
    var cancel = gate.querySelector("#slCancel");

    function refresh(showMsg) {
      var n = clean(nameEl.value), i = clean(idEl.value);
      go.disabled = !(n && i);
      nameEl.classList.toggle("sl-bad", showMsg && !n);
      idEl.classList.toggle("sl-bad", showMsg && !i);
      if (!showMsg) { if (n && i) err.textContent = ""; return; }
      if (!n && !i) err.textContent = "Please enter your name and student number. · 請輸入姓名和學號。 · Vui lòng nhập họ tên và mã số sinh viên.";
      else if (!n) err.textContent = "Please enter your name. · 請輸入姓名。 · Vui lòng nhập họ tên.";
      else if (!i) err.textContent = "Please enter your student number. · 請輸入學號。 · Vui lòng nhập mã số sinh viên.";
      else err.textContent = "";
    }
    nameEl.addEventListener("input", function () { refresh(false); });
    idEl.addEventListener("input", function () { refresh(false); });
    nameEl.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); idEl.focus(); } });
    gate.querySelector("#slForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var n = clean(nameEl.value), i = clean(idEl.value);
      if (!n || !i) { refresh(true); (!n ? nameEl : idEl).focus(); return; }
      student = { name: n, studentId: i };
      save(student);
      closeGate();
      schedule();
    });
    cancel.addEventListener("click", function () { if (student) closeGate(); });
    gate._refresh = refresh;
    return gate;
  }
  function openGate(isEdit) {
    buildGate();
    editing = !!isEdit && !!student;
    gateOpen = true;
    var nameEl = gate.querySelector("#slName");
    var idEl = gate.querySelector("#slId");
    nameEl.value = student ? student.name : "";
    idEl.value = student ? student.studentId : "";
    gate.querySelector("#slErr").textContent = "";
    gate.querySelector("#slCancel").hidden = !editing;
    gate.querySelector("#slTitle").textContent = editing ? "Change Info" : "Student Login";
    gate.querySelector(".sl-sub").textContent = editing ? "更改資料 · Đổi thông tin" : "學生登入 · Đăng nhập sinh viên";
    gate.querySelector("#slGo").textContent = editing ? "Save · 儲存 · Lưu" : "Start · 開始 · Bắt đầu";
    gate._refresh(false);
    gate.hidden = false;
    document.documentElement.style.overflow = "hidden";
    setTimeout(function () { try { nameEl.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function closeGate() {
    if (gate) gate.hidden = true;
    gateOpen = false;
    editing = false;
    document.documentElement.style.overflow = "";
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
    window.scrollTo(0, 0);
  }

  /* Keep other tabs/units in sync */
  window.addEventListener("storage", function (e) {
    if (e.key !== KEY) return;
    student = load();
    if (!student && !gateOpen) openGate(false);
    if (student && gateOpen && !editing) closeGate();
    schedule();
  });

  /* Block starting a mode without login (safety net if the gate is bypassed) */
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("#practiceBtn,#challengeBtn,#startChallenge,#retryBtn,#againBtn") : null;
    if (!t) return;
    student = student || load();
    if (!student) {
      e.preventDefault();
      e.stopImmediatePropagation();
      openGate(false);
    }
  }, true);


  /* ---------- Auto-log completed attempts (write-only, one row per attempt) ---------- */
  var LOGGER_URL = "https://script.google.com/macros/s/AKfycbyMPnkqXwSVHxIAsqasNZ6ss3TacpMa1iQ3iCesIV7_Yaj_kFmFrB9vvNizbNjzGTy1/exec";
  var attemptLogged = false; /* true once this results screen has been logged; reset when .result-card disappears */
  var sawNoCard = true;      /* observer saw the results screen gone at least once since last log */
  var cardGoneAt = 0;
  var logState = "";       /* "" | "sent" | "failed" */

  function parseResult(card) {
    var big = card.querySelector(".score-big");
    var m = (big ? big.textContent : "").match(/(\d+)\s*\/\s*(\d+)/);
    var score = m ? parseInt(m[1], 10) : "";
    var total = m ? parseInt(m[2], 10) : "";
    var pm = card.textContent.match(/(\d+)\s*%/);
    var percent = pm ? parseInt(pm[1], 10) : (score !== "" && total ? Math.round(score / total * 100) : "");
    var txt = card.textContent;
    var mode = /Challenge/i.test(txt) ? "Challenge" : (/Practice/i.test(txt) ? "Practice" : "Listening");
    return { score: score, total: total, percent: percent, mode: mode };
  }
  function renderLogBadge(banner) {
    if (!banner || !logState) return;
    var b = banner.querySelector(".sl-logged");
    if (!b) { b = document.createElement("div"); b.className = "sl-logged"; banner.appendChild(b); }
    var t = logState === "failed"
      ? "⚠ Score not saved (offline) · 分數未紀錄 · Chưa lưu điểm"
      : "✓ Score recorded · 分數已自動紀錄 · Đã lưu điểm";
    if (b.textContent !== t) b.textContent = t;
  }
  function logAttempt(app) {
    var card = app.querySelector(".result-card");
    if (!card) {
      if (!sawNoCard) { sawNoCard = true; cardGoneAt = Date.now(); }
      /* grace period: a same-attempt re-render (e.g. U6 review toggle) recreates the card a moment later */
      if (attemptLogged && Date.now() - cardGoneAt > 1500) { attemptLogged = false; logState = ""; }
      else if (attemptLogged) setTimeout(schedule, 1700);
      return;
    }
    var banner = card.querySelector(":scope > .sl-result");
    if (attemptLogged) { sawNoCard = false; renderLogBadge(banner); return; }
    var st = student || load();
    if (!st) return;
    attemptLogged = true;
    sawNoCard = false;
    logState = "sent";
    var r = parseResult(card);
    try {
      fetch(LOGGER_URL, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          app: UNIT, mode: r.mode, name: st.name, studentId: st.studentId,
          score: r.score, total: r.total, percent: r.percent,
          part1: r.score + "/" + r.total, part2: "", timeUsed: "", notes: "Auto-logged"
        })
      }).catch(function () { logState = "failed"; try { renderLogBadge(document.getElementById("slResultBanner")); } catch (e2) {} });
    } catch (e) { logState = "failed"; }
    renderLogBadge(banner);
  }

  /* ---------- Chip + results banner ---------- */
  function modeLabel() {
    var card = document.querySelector(".result-card");
    var txt = card ? card.textContent : "";
    if (/Challenge/i.test(txt)) return "Challenge Mode · 挑戰模式 · Thử thách";
    if (/Practice/i.test(txt)) return "Practice Mode · 練習模式 · Luyện tập";
    return "";
  }
  function sync() {
    var app = document.getElementById("app");
    if (!app) return;
    var chips = app.querySelectorAll(".sl-chip");
    var banners = app.querySelectorAll(".sl-result");
    if (!student) {
      chips.forEach(function (c) { c.remove(); });
      banners.forEach(function (c) { c.remove(); });
      return;
    }
    var sig = student.name + "\u0000" + student.studentId;
    var topbar = app.querySelector(".topbar");
    if (topbar) {
      var chip = topbar.nextElementSibling && topbar.nextElementSibling.classList.contains("sl-chip") ? topbar.nextElementSibling : null;
      if (!chip) {
        chips.forEach(function (c) { c.remove(); });
        chip = document.createElement("div");
        chip.className = "sl-chip";
        chip.id = "slChip";
        topbar.insertAdjacentElement("afterend", chip);
      }
      if (chip.dataset.sig !== sig) {
        chip.dataset.sig = sig;
        chip.innerHTML =
          
          '<span class="sl-chip-txt"><small>👤 Student · 學生</small>' + esc(student.name) + " · " + esc(student.studentId) + "</span>" +
          '<button type="button" class="sl-edit" id="slEditBtn">Change · 更改資料 · Đổi</button>';
        chip.querySelector("#slEditBtn").addEventListener("click", function () { openGate(true); });
      }
    }
    var card = app.querySelector(".result-card");
    if (card) {
      var banner = card.querySelector(":scope > .sl-result");
      var mode = modeLabel();
      var bsig = sig + "\u0000" + mode;
      if (!banner) {
        banners.forEach(function (c) { c.remove(); });
        banner = document.createElement("div");
        banner.className = "sl-result";
        banner.id = "slResultBanner";
        card.insertAdjacentElement("afterbegin", banner);
      }
      if (banner.dataset.sig !== bsig) {
        banner.dataset.sig = bsig;
        banner.innerHTML =
          '<div class="sl-r-title">📸 Screenshot for attendance · 點名截圖用 · Chụp màn hình để điểm danh</div>' +
          '<div class="sl-r-name">姓名 / Name: ' + esc(student.name) + "</div>" +
          '<div class="sl-r-id">學號 / Student ID: ' + esc(student.studentId) + "</div>" +
          (mode ? '<div class="sl-r-meta">' + esc(UNIT) + " · " + esc(mode) + "</div>" : '<div class="sl-r-meta">' + esc(UNIT) + "</div>");
      }
    }
    try { logAttempt(app); } catch (e) {}
  }
  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    (window.requestAnimationFrame || setTimeout)(function () { pending = false; try { sync(); } catch (e) {} });
  }

  function init() {
    injectCss();
    var app = document.getElementById("app") || document.body;
    new MutationObserver(schedule).observe(app, { childList: true, subtree: true });
    if (!student) openGate(false);
    schedule();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.Startup3StudentLogin = { get: function () { return student; }, key: KEY };
})();
