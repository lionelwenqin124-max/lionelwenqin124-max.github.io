/* Week 12 listening mock test. Content lives in items.js (window.W12_DATA). */
(function () {
  'use strict';

  var D = window.W12_DATA;
  var app = document.getElementById('app');
  var overlayEl = document.getElementById('overlay');
  var liveEl = document.getElementById('live');

  if (!D || !D.items) {
    app.innerHTML = '<div class="card"><p>items.js 沒有載入成功。items.js did not load.</p></div>';
    return;
  }

  var TOTAL = D.items.length;
  var SECTION = {};
  D.sections.forEach(function (s) { SECTION[s.id] = s; });

  var S = {
    name: '',
    sid: '',
    idx: 0,
    answers: {},
    streak: 0,
    best: 0,
    stars: 0,
    help: 0,
    hard: {},
    playTok: 0,
    revealed: false
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function bi(zh, en) {
    return '<span class="zh">' + esc(zh) + '</span><span class="en">' + esc(en) + '</span>';
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function assetUrl(path) {
    if (!path) return path;
    var A = window.W12_ASSETS;
    return (A && A[path]) || path;
  }
  function say(text) { liveEl.textContent = ''; setTimeout(function () { liveEl.textContent = text; }, 30); }
  function setScreen(html) { app.innerHTML = html; window.scrollTo(0, 0); }
  function itemByNum(n) {
    for (var i = 0; i < D.items.length; i++) if (D.items[i].number === n) return D.items[i];
    return null;
  }
  function optAlt(it, letter) {
    if (it.alt && it.alt[letter]) return it.alt[letter];
    for (var i = 0; i < it.options.length; i++) {
      if (it.options[i].letter === letter && it.options[i].label) return it.options[i].label;
    }
    return { zh: letter, en: letter };
  }

  var SILENT = (function () {
    var n = 4410, b = new Uint8Array(44 + n), v = new DataView(b.buffer), i, s = '';
    function w(o, t) { for (var k = 0; k < t.length; k++) b[o + k] = t.charCodeAt(k); }
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 22050, true); v.setUint32(28, 44100, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n, true);
    for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return 'data:audio/wav;base64,' + btoa(s);
  })();

  var Player = (function () {
    var a = new Audio();
    a.preload = 'auto';
    a.setAttribute('playsinline', '');
    var cur = null, selfPause = false, unlocked = false;
    var api = {};
    function settle(result) {
      var c = cur; cur = null;
      if (c) c.resolve(result);
    }
    a.addEventListener('ended', function () { if (cur && a.ended) settle('ended'); });
    a.addEventListener('error', function () { if (cur) settle('error'); });
    function tryPlay() {
      selfPause = false;
      var p;
      try { p = a.play(); } catch (e) { p = null; }
      if (p && p.catch) p.catch(function () { if (cur) settle('error'); });
    }
    api.unlock = function () {
      if (unlocked) return;
      unlocked = true;
      try { a.src = SILENT; a.load(); var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    };
    api.play = function (url) {
      api.stop();
      return new Promise(function (resolve) {
        cur = { resolve: resolve };
        a.src = url;
        tryPlay();
      });
    };
    api.stop = function () {
      selfPause = true;
      try { a.pause(); } catch (e) {}
      if (cur) settle('stopped');
    };
    return api;
  })();

  var sfx = {};
  ['correct', 'wrong'].forEach(function (k) {
    var a = new Audio();
    a.preload = 'auto';
    a.setAttribute('playsinline', '');
    a.src = assetUrl(D.sfx[k]);
    sfx[k] = a;
  });
  function primeSfx() {
    ['correct', 'wrong'].forEach(function (k) { try { sfx[k].load(); } catch (e) {} });
  }
  function playSfx(kind) {
    var a = sfx[kind];
    if (!a) return;
    try { a.pause(); a.currentTime = 0; } catch (e) {}
    var p = a.play();
    if (p && p.catch) p.catch(function () {});
  }

  function topbar(opts) {
    var it = opts.item;
    var sec = it ? SECTION[it.section] : null;
    var h = '<header class="topbar"><div class="row">';
    h += '<button class="icon-btn" id="back" aria-label="返回 Back">‹</button>';
    h += '<div class="where">';
    if (sec) h += '<div class="mode-label">' + esc(sec.zh) + ' <span class="en" style="display:inline">' + esc(sec.en) + '</span></div>';
    else h += '<div class="mode-label">' + esc(opts.labelZh || '') + '</div>';
    if (it) h += '<div class="count">第 ' + it.number + ' 題 <small>Question ' + it.number + ' / ' + TOTAL + '</small></div>';
    else if (opts.title) h += '<div class="count">' + opts.title + '</div>';
    h += '</div>';
    h += '<div class="hud-stars" aria-label="星星 Stars">⭐ <span class="n">' + S.stars + '</span></div>';
    h += '</div>';
    if (it) {
      h += '<div class="progress" aria-hidden="true"><i style="width:' + Math.round((it.number - 1) / TOTAL * 100) + '%"></i></div>';
      h += '<div class="steps steps-13" aria-hidden="true">';
      for (var i = 1; i <= TOTAL; i++) {
        var cls = i < it.number ? 'done' : (i === it.number ? 'now' : '');
        var gap = (i === 3 || i === 6 || i === 11) ? ' sec-gap' : '';
        h += '<i class="' + cls + gap + '"></i>';
      }
      h += '</div>';
    }
    h += '</header>';
    return h;
  }

  function optionsHtml(it, state) {
    state = state || {};
    var h = '<div class="options pics" role="group" aria-label="選項 Options">';
    it.options.forEach(function (o) {
      var chosen = state.chosen === o.letter;
      var cls = 'opt';
      if (chosen) cls += ' selected';
      if (state.reveal) {
        if (o.letter === it.answer) cls += ' correct';
        else if (chosen) cls += ' wrong';
        else cls += ' dim';
      }
      var alt = optAlt(it, o.letter);
      var imgAlt = state.reveal ? (alt.zh + ' ' + alt.en) : ('圖片 Picture ' + o.letter);
      h += '<button class="' + cls + '" data-letter="' + o.letter + '"' + (state.reveal ? ' disabled' : '') + '>';
      h += '<span class="letter">' + o.letter + '</span>';
      h += '<span class="body"><img src="' + esc(assetUrl(o.image)) + '" alt="' + esc(imgAlt) + '" width="512" height="512"></span>';
      if (o.label) h += '<span class="cap">' + esc(o.label.zh) + '<span class="en">' + esc(o.label.en) + '</span></span>';
      if (state.reveal && o.letter === it.answer) h += '<span class="mark">✓</span>';
      if (state.reveal && chosen && o.letter !== it.answer) h += '<span class="mark">✗</span>';
      h += '</button>';
    });
    h += '</div>';
    return h;
  }

  function galleryHtml() {
    var h = '<div class="gallery" aria-label="三張圖 Three pictures">';
    D.gallery.forEach(function (g) {
      h += '<div class="g"><img src="' + esc(assetUrl(g.image)) + '" alt="' + esc(g.zh + ' ' + g.en) + '" width="512" height="512"><div class="gl">' + esc(g.letter) + '</div></div>';
    });
    h += '</div>';
    h += '<p style="margin-top:8px;color:var(--muted);font-size:0.92rem">' + bi('三張圖都有 4:00。先看差異，再選答案。', 'All three pictures show 4:00. Find the differences, then choose.') + '</p>';
    return h;
  }

  function goHome() {
    Player.stop();
    setScreen(
      '<div class="hero"><div class="badge" aria-hidden="true"><svg width="44" height="44" viewBox="0 0 64 64" fill="none"><path d="M18 26v12h8l10 9V17l-10 9z" fill="#fff"/><path d="M42 24q6 8 0 16M47 19q10 13 0 26" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg></div>' +
      '<h1>' + bi(D.meta.titleZh, D.meta.titleEn) + '</h1>' +
      '<p class="sub">' + bi('先看圖，再聽短談話或短對話，點選 A、B 或 C。', 'Look at the pictures, listen, then tap A, B or C.') + '</p></div>' +
      '<div class="card form">' +
      '<label for="name">姓名 Name <span class="req">*</span></label>' +
      '<input id="name" type="text" autocomplete="name" maxlength="40" value="' + esc(S.name) + '" placeholder="請輸入姓名">' +
      '<label for="sid">學號 Student ID <span style="font-weight:500;color:var(--muted)">（可以不填 optional）</span></label>' +
      '<input id="sid" type="text" maxlength="30" value="' + esc(S.sid) + '" placeholder="學號">' +
      '</div>' +
      '<div class="btn-row"><button class="btn" id="start">' + bi('開始', 'Start') + '</button></div>'
    );
    var nameEl = $('#name');
    nameEl.focus();
    $('#start').addEventListener('click', function () {
      var n = nameEl.value.replace(/^\s+|\s+$/g, '');
      if (!n) { nameEl.focus(); say('請先填姓名 Please enter your name'); nameEl.style.borderColor = '#b91c1c'; return; }
      S.name = n;
      S.sid = $('#sid').value.replace(/^\s+|\s+$/g, '');
      Player.unlock();
      primeSfx();
      showTips();
    });
  }

  function showTips() {
    setScreen(
      topbar({ title: '作答前 Before you start', labelZh: '① 聽力語塊與策略' }) +
      '<div class="tips">' +
      '<div class="t"><b>先看三張圖，圈出差異，再聽。</b><span class="en">Look at the three pictures first. Mark the differences, then listen.</span></div>' +
      '<div class="t">抓住這些資訊：<span class="en">Listen for:</span>' +
      '<div style="margin-top:8px"><span class="chunk">First / Next / Last</span><span class="chunk">not in the gym</span><span class="chunk">Please bring…</span><span class="chunk">You do not need to bring…</span></div></div>' +
      '<div class="t">訊號字：聽到這些字，就要注意「新的」資訊。<span class="en">Signal words: when you hear these, listen for the new information.</span>' +
      '<div style="margin-top:8px"><span class="chunk">No</span><span class="chunk">Not today</span><span class="chunk">but</span><span class="chunk">moved</span></div></div>' +
      '<div class="t">共 ' + TOTAL + ' 題。每題可重播音檔，點圖片作答，答完立刻看到星星。<span class="en">' + TOTAL + ' questions. You can replay each clip. Tap a picture to answer. Stars appear right away.</span></div>' +
      '</div>' +
      '<div class="btn-row"><button class="btn" id="go">' + bi('開始作答', 'Start the questions') + '</button></div>'
    );
    $('#back').addEventListener('click', goHome);
    $('#go').addEventListener('click', function () {
      S.idx = 0; S.answers = {}; S.streak = 0; S.best = 0; S.stars = 0; S.help = 0; S.hard = {};
      Player.unlock();
      showItem();
    });
  }

  function showItem() {
    Player.stop();
    S.revealed = false;
    var it = D.items[S.idx];
    var h = topbar({ item: it });
    h += '<div class="card qhead"><div class="qnum">第 ' + it.number + ' 題<span class="en">Question ' + it.number + '</span></div>';
    if (S.streak >= 2) h += '<span class="streak-pill">🔥 ' + S.streak + '</span>';
    h += '</div>';
    if (it.showGallery) h += galleryHtml();
    h += '<div class="card" style="margin-top:12px"><p style="font-weight:800;font-size:1.15rem">' + bi(it.question.zh, it.question.en) + '</p></div>';
    if (it.audio) {
      h += '<div class="play-wrap"><button class="btn" id="play">' + bi('播放', 'Play') + '</button><div id="status" class="status" role="status"><div class="label">' + bi('請先按「播放」聽音檔。', 'Tap Play to hear the audio.') + '</div></div></div>';
    }
    h += '<div id="opts">' + optionsHtml(it, {}) + '</div><div id="fb"></div>';
    setScreen(h);
    $('#back').addEventListener('click', confirmLeave);
    if (it.audio) $('#play').addEventListener('click', function () { playItem(it); });
    bindOptions(it);
    // preload images of this and next item
    preloadAround(S.idx);
  }

  function setStatus(kind, zh, en) {
    var el = $('#status');
    if (!el) return;
    el.className = 'status' + (kind ? ' ' + kind : '');
    var extra = kind === 'listening' ? '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' : '';
    el.innerHTML = extra + '<div class="label">' + bi(zh, en) + '</div>';
  }

  function playItem(it) {
    var tok = ++S.playTok;
    setStatus('listening', '播放中…', 'Playing…');
    say('播放中 Playing');
    Player.play(assetUrl(it.audio)).then(function (res) {
      if (tok !== S.playTok) return;
      if (res === 'ended') setStatus('done', '播放完畢，請選答案。可再聽一次。', 'Finished. Choose an answer. You can play it again.');
      else if (res === 'error') setStatus('error', '音檔無法播放，請再試一次。', 'This audio could not be played. Try again.');
      else setStatus('done', '聲音停了，請再按「播放」。', 'The audio stopped. Tap Play again.');
    });
  }

  function bindOptions(it) {
    var btns = app.querySelectorAll('#opts .opt');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function (ev) {
        if (S.revealed) return;
        var letter = ev.currentTarget.getAttribute('data-letter');
        choose(it, letter);
      });
    }
  }

  function choose(it, letter) {
    if (S.revealed) return;
    S.revealed = true;
    S.playTok++;
    Player.stop();
    S.answers[it.number] = letter;
    var ok = letter === it.answer;
    if (ok) {
      S.stars += 1;
      S.streak += 1;
      if (S.streak > S.best) S.best = S.streak;
      playSfx('correct');
      say('答對了 Correct');
    } else {
      S.streak = 0;
      playSfx('wrong');
      say('答錯了 The answer is ' + it.answer);
    }
    var starsEl = $('.hud-stars .n');
    if (starsEl) starsEl.textContent = S.stars;
    $('#opts').innerHTML = optionsHtml(it, { chosen: letter, reveal: true });
    var nextLbl = (S.idx === TOTAL - 1)
      ? bi('看結果', 'See results')
      : bi('下一題', 'Next');
    var fb = '<div class="burst ' + (ok ? 'ok' : 'bad') + '">';
    if (ok) fb += bi('答對了！⭐', 'Correct! ⭐');
    else {
      var right = optAlt(it, it.answer);
      fb += bi('答錯了。正確答案是 ' + it.answer + '（' + right.zh + '）。', 'Not quite. The answer is ' + it.answer + ' (' + right.en + ').');
    }
    fb += '</div><div class="btn-row"><button class="btn" id="next">' + nextLbl + '</button></div>';
    $('#fb').innerHTML = fb;
    $('#next').focus();
    $('#next').addEventListener('click', function () {
      if (S.idx >= TOTAL - 1) showSelf();
      else { S.idx += 1; showItem(); }
    });
  }

  function confirmLeave() {
    Player.stop();
    S.playTok++;
    overlayEl.innerHTML = '<div class="box"><h2 id="overlay-title">' + bi('要離開這一題嗎？', 'Leave this question?') + '</h2>' +
      '<p>' + bi('進度會保留在這一題。', 'Your progress on this question will stay here.') + '</p>' +
      '<div class="btn-row"><button class="btn" id="stay">' + bi('繼續作答', 'Keep going') + '</button>' +
      '<button class="btn ghost" id="leave">' + bi('回首頁', 'Home') + '</button></div></div>';
    overlayEl.hidden = false;
    $('#stay', overlayEl).addEventListener('click', function () { overlayEl.hidden = true; overlayEl.innerHTML = ''; });
    $('#leave', overlayEl).addEventListener('click', function () { overlayEl.hidden = true; overlayEl.innerHTML = ''; goHome(); });
  }

  function showSelf() {
    Player.stop();
    setScreen(
      topbar({ title: '⑤ 自評 Self-check', labelZh: '作答完成 Finished' }) +
      '<div class="card self"><p style="font-weight:800">' + bi('聽到教練或隊友的英語短談話，我能抓住地點、順序或要帶的東西。', 'I can catch the place, the order, or what to bring in a short English talk.') + '</p>' +
      '<div class="scale" id="scale">' +
      [1,2,3,4,5].map(function (n) { return '<button type="button" data-n="' + n + '">' + n + '</button>'; }).join('') +
      '</div>' +
      '<p style="margin-top:8px;color:var(--muted);font-size:0.9rem">' + bi('1＝還不太行，5＝今天做得很好', '1 = still hard, 5 = went well today') + '</p></div>' +
      '<div class="card self"><p style="font-weight:800">' + bi('今天我最容易聽錯的是：', 'What was easiest to miss today?') + '</p>' +
      '<div class="checks">' +
      [['place','地點','The place'],['bring','要帶的東西','What to bring'],['order','先做什麼（First / Next / Last）','What to do first'],['not','被 not 掉的資訊','Information with not'],['time','時間／數字','Time or numbers']].map(function (r) {
        return '<label><input type="checkbox" data-k="' + r[0] + '"><span>' + esc(r[1]) + '<span class="en">' + esc(r[2]) + '</span></span></label>';
      }).join('') +
      '</div></div>' +
      '<div class="btn-row"><button class="btn" id="go-res">' + bi('看成績', 'See my score') + '</button></div>'
    );
    $('#back').addEventListener('click', function () { S.idx = TOTAL - 1; showItem(); });
    var scale = $('#scale');
    scale.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b) return;
      S.help = Number(b.getAttribute('data-n'));
      var btns = scale.querySelectorAll('button');
      for (var i = 0; i < btns.length; i++) btns[i].className = (Number(btns[i].getAttribute('data-n')) === S.help) ? 'on' : '';
    });
    $('#go-res').addEventListener('click', function () {
      var boxes = app.querySelectorAll('.checks input');
      S.hard = {};
      for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) S.hard[boxes[i].getAttribute('data-k')] = true;
      showResults();
    });
  }

  function scoreOf(sec) {
    var n = 0, ok = 0;
    D.items.forEach(function (it) {
      if (sec && it.section !== sec) return;
      n += 1;
      if (S.answers[it.number] === it.answer) ok += 1;
    });
    return { n: n, ok: ok };
  }

  function showResults() {
    Player.stop();
    var tot = scoreOf(null);
    var msgZh, msgEn;
    if (tot.ok === tot.n) { msgZh = '全對，太厲害了！'; msgEn = 'Perfect score!'; }
    else if (tot.ok >= 10) { msgZh = '表現很好，再看一下錯題。'; msgEn = 'Great work. Review the ones you missed.'; }
    else if (tot.ok >= 7) { msgZh = '有進步空間，錯題可以再聽一次。'; msgEn = 'You can go further. Replay the ones you missed.'; }
    else { msgZh = '沒關係，先重聽錯題，再試一次。'; msgEn = 'That is OK. Replay the missed items, then try again.'; }
    var h = topbar({ title: '成績 Results', labelZh: '模擬測驗 Mock test' });
    h += '<div class="card score">';
    if (S.name) h += '<p class="hello">' + esc(S.name) + (S.sid ? '　' + esc(S.sid) : '') + '</p>';
    h += '<div class="num">' + tot.ok + '<small>/' + tot.n + '</small></div>';
    h += '<p class="msg">' + bi(msgZh, msgEn) + '</p>';
    h += '<p style="margin-top:10px">⭐ ' + S.stars + '　·　' + bi('最長連對 ' + S.best + ' 題', 'Best streak: ' + S.best) + '</p>';
    if (S.help) h += '<p style="margin-top:6px;color:var(--muted)">' + bi('自評 ' + S.help + ' / 5', 'Self-rating ' + S.help + ' / 5') + '</p>';
    h += '</div><div class="parts">';
    D.sections.forEach(function (sec) {
      var sc = scoreOf(sec.id);
      var pct = sc.n ? Math.round(sc.ok / sc.n * 100) : 0;
      h += '<div class="card pb"><div class="top"><span>' + esc(sec.zh) + '<span class="en">' + esc(sec.en) + '</span></span><b>' + sc.ok + '/' + sc.n + '</b></div>' +
        '<div class="bar"><i style="width:' + pct + '%;background:' + (pct === 100 ? 'var(--ok)' : 'var(--primary)') + '"></i></div></div>';
    });
    h += '</div>';
    var wrong = D.items.filter(function (it) { return S.answers[it.number] !== it.answer; });
    h += '<div class="card"><p class="sect">' + (wrong.length ? bi('錯題回顧', 'Review of wrong answers') : bi('沒有錯題', 'No wrong answers')) + '</p>';
    if (wrong.length) {
      h += '<div class="review">';
      wrong.forEach(function (it) {
        var mine = S.answers[it.number] || '—';
        var sec = SECTION[it.section];
        h += '<div class="rv bad" data-n="' + it.number + '"><button type="button"><span class="n">' + it.number + '</span><span class="sum">' + esc(it.question.zh) +
          '<small>' + esc(sec.zh) + ' · 你的答案 ' + esc(mine) + '　正確 ' + it.answer + '</small></span><span class="tog">▾</span></button><div class="detail"></div></div>';
      });
      h += '</div>';
    }
    h += '</div><div class="btn-row"><button class="btn" id="again">' + bi('再測一次', 'Try again') + '</button>' +
      '<button class="btn ghost" id="home">' + bi('回首頁', 'Home') + '</button></div>';
    setScreen(h);
    $('#back').addEventListener('click', goHome);
    $('#home').addEventListener('click', goHome);
    $('#again').addEventListener('click', function () { Player.unlock(); S.idx = 0; S.answers = {}; S.streak = 0; S.best = 0; S.stars = 0; showTips(); });
    var rvs = app.querySelectorAll('.rv');
    for (var i = 0; i < rvs.length; i++) {
      rvs[i].querySelector('button').addEventListener('click', function (ev) {
        var rv = ev.currentTarget.parentNode;
        var open = rv.classList.contains('open');
        if (open) { rv.classList.remove('open'); Player.stop(); return; }
        rv.classList.add('open');
        var it = itemByNum(Number(rv.getAttribute('data-n')));
        var det = rv.querySelector('.detail');
        var mine = S.answers[it.number];
        det.innerHTML = (it.audio ? '<div class="btn-row" style="margin-top:8px"><button class="btn small" data-replay="' + esc(it.audio) + '">' + bi('再聽一次', 'Replay') + '</button></div>' : '') +
          optionsHtml(it, { chosen: mine, reveal: true }) +
          '<div class="tip">' + bi(it.explain.zh, it.explain.en) + '</div>';
        var rb = det.querySelector('[data-replay]');
        if (rb) rb.addEventListener('click', function () { Player.unlock(); Player.play(assetUrl(it.audio)); });
      });
    }
  }

  function preloadAround(idx) {
    function add(it) {
      if (!it) return;
      it.options.forEach(function (o) { var im = new Image(); im.src = assetUrl(o.image); });
      if (it.showGallery) D.gallery.forEach(function (g) { var im = new Image(); im.src = assetUrl(g.image); });
    }
    add(D.items[idx]);
    add(D.items[idx + 1]);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { S.playTok++; Player.stop(); }
  });

  goHome();
})();
