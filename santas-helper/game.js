// Santa's Little Elf — Christmas Family Game
(function () {
  const STORAGE_KEY = "santas_helper_v1";
  const ART = window.__ART_PACK__ || {};
  const artSrc = (p) => ART[p] || p;
  if (ART["art/workshop_bg.webp"]) {
    const bgEl = document.querySelector(".workshop-bg");
    bgEl.style.backgroundImage = "url('" + ART["art/workshop_bg.webp"] + "')";
    bgEl.style.backgroundSize = "cover";
    bgEl.style.backgroundPosition = "center center";
  }
  document.querySelectorAll("img[data-art]").forEach((im) => {
    const p = im.getAttribute("data-art");
    if (ART[p]) im.src = ART[p];
  });

  const MAX_TRIES = 3;

  const FAMILY = {
    grandpa: {
      id: "grandpa",
      en: "Grandpa",
      zh: "爺爺 / 外公",
      img: "art/grandpa.webp",
      scale: "scale-tall",
      rightGift: { emoji: "🧣", en: "Cozy Warm Scarf!", zh: "溫暖的圍巾！" },
      wrongGift: { emoji: "🍼", en: "A Baby Bottle?!", zh: "嬰兒奶瓶？！" },
    },
    grandma: {
      id: "grandma",
      en: "Grandma",
      zh: "奶奶 / 外婆",
      img: "art/grandma.webp",
      scale: "scale-normal",
      rightGift: { emoji: "🫖", en: "Sweet Teapot!", zh: "可愛茶壺！" },
      wrongGift: { emoji: "🛹", en: "A Skateboard?!", zh: "滑板？！" },
    },
    father: {
      id: "father",
      en: "Father",
      zh: "爸爸",
      img: "art/father.webp",
      scale: "scale-tall",
      rightGift: { emoji: "⌚", en: "Shiny Watch!", zh: "閃亮手錶！" },
      wrongGift: { emoji: "🧸", en: "A Giant Rattle?!", zh: "超大搖鈴？！" },
    },
    mother: {
      id: "mother",
      en: "Mother",
      zh: "媽媽",
      img: "art/mother.webp",
      scale: "scale-normal",
      rightGift: { emoji: "💐", en: "Pretty Flowers!", zh: "美麗的花束！" },
      wrongGift: { emoji: "🥸", en: "A Silly Mustache?!", zh: "搞笑假鬍子？！" },
    },
    big_sister: {
      id: "big_sister",
      en: "Big Sister",
      zh: "姊姊",
      img: "art/big_sister.webp",
      scale: "scale-tall",
      rightGift: { emoji: "🎧", en: "Cool Headphones!", zh: "超酷耳機！" },
      wrongGift: { emoji: "🩲", en: "Baby Diapers?!", zh: "寶寶尿布？！" },
    },
    little_sister: {
      id: "little_sister",
      en: "Little Sister",
      zh: "妹妹",
      img: "art/little_sister.webp",
      scale: "scale-small",
      rightGift: { emoji: "🧸", en: "Fluffy Teddy Bear!", zh: "毛茸茸泰迪熊！" },
      wrongGift: { emoji: "👔", en: "A Giant Necktie?!", zh: "超大領帶？！" },
    },
    big_brother: {
      id: "big_brother",
      en: "Big Brother",
      zh: "哥哥",
      img: "art/big_brother.webp",
      scale: "scale-tall",
      rightGift: { emoji: "🏀", en: "New Basketball!", zh: "全新籃球！" },
      wrongGift: { emoji: "🎀", en: "A Giant Pink Bow?!", zh: "超大粉紅蝴蝶結？！" },
    },
    little_brother: {
      id: "little_brother",
      en: "Little Brother",
      zh: "弟弟",
      img: "art/little_brother.webp",
      scale: "scale-small",
      rightGift: { emoji: "🚂", en: "Choo-Choo Train!", zh: "嘟嘟小火車！" },
      wrongGift: { emoji: "👓", en: "Grandpa's Glasses?!", zh: "爺爺的老花眼鏡？！" },
    },
    // Classic 6 aliases reusing the crisp art & Iris voice clips
    sister: {
      id: "sister",
      en: "Sister",
      zh: "姊姊 / 妹妹",
      img: "art/little_sister.webp",
      scale: "scale-small",
      rightGift: { emoji: "🧸", en: "Fluffy Teddy Bear!", zh: "毛茸茸泰迪熊！" },
      wrongGift: { emoji: "🥸", en: "A Silly Mustache?!", zh: "搞笑假鬍子？！" },
    },
    brother: {
      id: "brother",
      en: "Brother",
      zh: "哥哥 / 弟弟",
      img: "art/little_brother.webp",
      scale: "scale-small",
      rightGift: { emoji: "🚂", en: "Choo-Choo Train!", zh: "嘟嘟小火車！" },
      wrongGift: { emoji: "🎀", en: "A Giant Pink Bow?!", zh: "超大粉紅蝴蝶結？！" },
    },
  };

  const MODES = {
    full8: ["grandpa", "grandma", "father", "mother", "big_sister", "little_sister", "big_brother", "little_brother"],
    classic6: ["grandpa", "grandma", "father", "mother", "sister", "brother"],
  };

  // DOM refs
  const appEl = document.getElementById("app");
  const hudEl = document.getElementById("hud");
  const stageEl = document.getElementById("stage");
  const titleOverlay = document.getElementById("titleOverlay");
  const gameoverOverlay = document.getElementById("gameoverOverlay");
  const scoreVal = document.getElementById("scoreVal");
  const scorePill = document.getElementById("scorePill");
  const streakPill = document.getElementById("streakPill");
  const streakVal = document.getElementById("streakVal");
  const triesBar = document.getElementById("triesBar");
  const promptBanner = document.getElementById("promptBanner");
  const promptEn = document.getElementById("promptEn");
  const promptZh = document.getElementById("promptZh");
  const visitorWrap = document.getElementById("visitorWrap");
  const visitorImg = document.getElementById("visitorImg");
  const santaSlot = document.getElementById("santaSlot");
  const elfSlot = document.getElementById("elfSlot");
  const giftPopup = document.getElementById("giftPopup");
  const giftEmoji = document.getElementById("giftEmoji");
  const giftLabelEn = document.getElementById("giftLabelEn");
  const giftLabelZh = document.getElementById("giftLabelZh");
  const choicesGrid = document.getElementById("choicesGrid");
  const btnPlay = document.getElementById("btnPlay");
  const btnResume = document.getElementById("btnResume");
  const resumeScore = document.getElementById("resumeScore");
  const btnRetry = document.getElementById("btnRetry");
  const btnGoHome = document.getElementById("btnGoHome");
  const btnHome = document.getElementById("btnHome");
  const btnSpeakPrompt = document.getElementById("btnSpeakPrompt");
  const btnZh = document.getElementById("btnZh");
  const btnTitleZh = document.getElementById("btnTitleZh");
  const btnMusic = document.getElementById("btnMusic");
  const btnTitleMusic = document.getElementById("btnTitleMusic");
  const btnMute = document.getElementById("btnMute");
  const finalGifts = document.getElementById("finalGifts");
  const bestGifts = document.getElementById("bestGifts");

  // State
  let state = {
    mode: "full8",
    screen: "title", // title | play | gameover
    score: 0,
    best: 0,
    streak: 0,
    misses: 0,
    currentId: null,
    queue: [],
    choices: [],
    locked: false,
    showZh: false,
    musicOn: true,
    muted: false,
  };

  let nextTurnTimer = null;

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && typeof d === "object") {
        state.mode = MODES[d.mode] ? d.mode : "full8";
        state.best = Number(d.best) || 0;
        state.showZh = !!d.showZh;
        state.musicOn = d.musicOn !== false;
        state.muted = !!d.muted;
        if (d.inProgress && d.currentId && FAMILY[d.currentId] && Number(d.misses) < MAX_TRIES) {
          state.score = Number(d.score) || 0;
          state.streak = Number(d.streak) || 0;
          state.misses = Number(d.misses) || 0;
          state.currentId = d.currentId;
          state.queue = Array.isArray(d.queue) ? d.queue.filter((x) => FAMILY[x]) : [];
          btnResume.hidden = false;
          resumeScore.textContent = String(state.score);
        }
      }
    } catch {}
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          mode: state.mode,
          best: state.best,
          showZh: state.showZh,
          musicOn: state.musicOn,
          muted: state.muted,
          inProgress: state.screen === "play" && state.misses < MAX_TRIES && !!state.currentId,
          score: state.score,
          streak: state.streak,
          misses: state.misses,
          currentId: state.currentId,
          queue: state.queue,
        })
      );
    } catch {}
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function drawNextVisitorId() {
    const pool = MODES[state.mode];
    if (!state.queue.length) {
      let nextBatch = shuffle(pool);
      if (nextBatch[0] === state.currentId && nextBatch.length > 1) {
        [nextBatch[0], nextBatch[1]] = [nextBatch[1], nextBatch[0]];
      }
      state.queue = nextBatch;
    }
    return state.queue.shift();
  }

  function buildChoices(targetId) {
    const pool = MODES[state.mode];
    const others = pool.filter((id) => id !== targetId);
    // Prioritize pairing contrasting age-mates when available (e.g. big_sister vs little_sister)
    const pairMap = {
      big_sister: "little_sister",
      little_sister: "big_sister",
      big_brother: "little_brother",
      little_brother: "big_brother",
      grandpa: "father",
      father: "grandpa",
      grandma: "mother",
      mother: "grandma",
    };
    const picked = [targetId];
    const mate = pairMap[targetId];
    if (mate && others.includes(mate) && Math.random() < 0.75) {
      picked.push(mate);
    }
    for (const cand of shuffle(others)) {
      if (picked.length >= 4) break;
      if (!picked.includes(cand)) picked.push(cand);
    }
    return shuffle(picked);
  }

  function syncPrefsUI() {
    appEl.classList.toggle("show-zh", state.showZh);
    [btnZh, btnTitleZh].forEach((b) => b.setAttribute("aria-pressed", String(state.showZh)));
    [btnMusic, btnTitleMusic].forEach((b) => {
      b.setAttribute("aria-pressed", String(state.musicOn));
      b.classList.toggle("off", !state.musicOn);
      b.textContent = state.musicOn ? "🎵" : "🎵✕";
    });
    btnMute.setAttribute("aria-pressed", String(state.muted));
    btnMute.classList.toggle("off", state.muted);
    btnMute.textContent = state.muted ? "🔇" : "🔊";

    document.querySelectorAll(".mode-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === state.mode);
    });

    window.SFX.setMusic(state.musicOn);
    window.SFX.setMuted(state.muted);
  }

  function updateHud(animateScore = false, lostHeartIdx = -1) {
    scoreVal.textContent = String(state.score);
    if (animateScore) {
      scorePill.classList.remove("pop");
      void scorePill.offsetWidth;
      scorePill.classList.add("pop");
    }
    if (state.streak >= 2) {
      streakPill.hidden = false;
      streakVal.textContent = String(state.streak);
    } else {
      streakPill.hidden = true;
    }

    const hearts = triesBar.querySelectorAll(".try-heart");
    const alive = MAX_TRIES - state.misses;
    hearts.forEach((h, idx) => {
      h.classList.toggle("lost", idx >= alive);
      h.classList.remove("shake");
      if (idx === lostHeartIdx) {
        void h.offsetWidth;
        h.classList.add("shake");
      }
    });
  }

  function setPrompt(en, zh, mood = "") {
    promptBanner.classList.remove("good", "oops");
    if (mood) promptBanner.classList.add(mood);
    promptEn.textContent = en;
    promptZh.textContent = zh;
  }

  function renderTurn(speakPrompt = true) {
    clearTimeout(nextTurnTimer);
    state.locked = false;
    giftPopup.hidden = true;
    giftPopup.classList.remove("wrong");
    santaSlot.classList.remove("cheer", "oops");
    elfSlot.classList.remove("cheer");

    const person = FAMILY[state.currentId];
    visitorImg.src = artSrc(person.img);
    visitorImg.alt = person.en;
    visitorWrap.className = "visitor-wrap " + person.scale + " walk-in";

    setPrompt("Ho ho ho! Who is this?", "呵呵呵！前面這位是誰呀？");

    state.choices = buildChoices(person.id);
    choicesGrid.innerHTML = "";
    state.choices.forEach((id, idx) => {
      const item = FAMILY[id];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-card";
      btn.dataset.id = id;
      btn.dataset.idx = String(idx);
      btn.innerHTML = `
        <span class="choice-en">${item.en}</span>
        <span class="choice-zh zh-only">${item.zh}</span>
        <span class="choice-hear" role="button" tabindex="0" aria-label="Hear ${item.en}" title="Hear word">🔊</span>
      `;

      const hearBtn = btn.querySelector(".choice-hear");
      hearBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        window.SFX.unlock();
        window.SFX.speakWord(item.id, item.en);
      });

      btn.addEventListener("click", () => handleChoice(id, btn));
      choicesGrid.appendChild(btn);
    });

    updateHud();
    saveState();

    if (speakPrompt) {
      window.SFX.sfxJingle();
      setTimeout(() => {
        if (state.screen === "play" && !state.locked) {
          window.SFX.speakTTS("Ho ho ho! Who is this?", 0.9, 0.95);
        }
      }, 280);
    }
  }

  function handleChoice(chosenId, btnEl) {
    if (state.locked || state.screen !== "play") return;
    window.SFX.unlock();
    const target = FAMILY[state.currentId];
    const allBtns = Array.from(choicesGrid.querySelectorAll(".choice-card"));

    if (chosenId === target.id) {
      // CORRECT!
      state.locked = true;
      allBtns.forEach((b) => (b.disabled = true));
      btnEl.classList.add("correct");

      state.score += 1;
      state.streak += 1;
      if (state.score > state.best) state.best = state.score;

      santaSlot.classList.add("cheer");
      elfSlot.classList.add("cheer");
      visitorWrap.className = "visitor-wrap " + target.scale + " happy";

      setPrompt(
        `Oh! ${target.en}! Merry Christmas!`,
        `喔！是${target.zh}！聖誕快樂！`,
        "good"
      );

      giftEmoji.textContent = target.rightGift.emoji;
      giftLabelEn.textContent = target.rightGift.en;
      giftLabelZh.textContent = target.rightGift.zh;
      giftPopup.classList.remove("wrong");
      giftPopup.hidden = false;

      window.SFX.sfxGiftCorrect();
      spawnConfetti(58);
      window.SFX.speakCorrect(target.id, target.en);

      updateHud(true);
      saveState();

      nextTurnTimer = setTimeout(() => {
        if (state.screen !== "play") return;
        state.currentId = drawNextVisitorId();
        renderTurn(true);
      }, 2200);
    } else {
      // WRONG PRESENT!
      state.locked = true;
      allBtns.forEach((b) => (b.disabled = true));
      btnEl.classList.add("wrong");

      state.misses += 1;
      state.streak = 0;
      const lostIdx = MAX_TRIES - state.misses;

      santaSlot.classList.add("oops");
      visitorWrap.className = "visitor-wrap " + target.scale + " oops";

      const chosen = FAMILY[chosenId];
      setPrompt(
        `Oops! Not ${chosen.en} — silly present!`,
        `哎呀！不是${chosen.zh}，送成搞笑禮物啦！`,
        "oops"
      );

      giftEmoji.textContent = target.wrongGift.emoji;
      giftLabelEn.textContent = target.wrongGift.en;
      giftLabelZh.textContent = target.wrongGift.zh;
      giftPopup.classList.add("wrong");
      giftPopup.hidden = false;

      window.SFX.sfxWrongBoing();
      updateHud(false, lostIdx);
      saveState();

      if (state.misses >= MAX_TRIES) {
        // 3rd miss -> Soft, silly Game Over!
        nextTurnTimer = setTimeout(() => {
          triggerSoftGameOver();
        }, 1250);
      } else {
        window.SFX.speakTTS("Oops! Wrong present! Let's try again!", 0.94, 1.08);
        nextTurnTimer = setTimeout(() => {
          if (state.screen !== "play") return;
          giftPopup.hidden = true;
          santaSlot.classList.remove("oops");
          visitorWrap.className = "visitor-wrap " + target.scale;
          setPrompt("Ho ho ho! Try again — who is this?", "呵呵呵！再試一次，這是誰呀？");
          allBtns.forEach((b) => {
            if (!b.classList.contains("wrong")) b.disabled = false;
          });
          state.locked = false;
        }, 1650);
      }
    }
  }

  function triggerSoftGameOver() {
    state.screen = "gameover";
    state.locked = true;
    finalGifts.textContent = String(state.score);
    bestGifts.textContent = String(state.best);
    gameoverOverlay.hidden = false;
    window.SFX.stopVoice();
    window.SFX.sfxSillyGameOver();
    setTimeout(() => {
      if (state.screen === "gameover") {
        window.SFX.speakTTS("Whoopsie daisy! Santa got tangled! Want to try again?", 0.92, 1.12);
      }
    }, 1150);
    saveState();
  }

  function startNewGame() {
    clearTimeout(nextTurnTimer);
    window.SFX.unlock();
    window.SFX.sfxPop();
    state.screen = "play";
    state.score = 0;
    state.streak = 0;
    state.misses = 0;
    state.queue = [];
    state.currentId = drawNextVisitorId();

    titleOverlay.hidden = true;
    gameoverOverlay.hidden = true;
    hudEl.hidden = false;
    stageEl.hidden = false;
    btnResume.hidden = true;

    window.SFX.playIris("let_s_play");
    renderTurn(false);
    setTimeout(() => {
      if (state.screen === "play") {
        window.SFX.sfxJingle();
        window.SFX.speakTTS("Ho ho ho! Who is this?", 0.9, 0.95);
      }
    }, 900);
  }

  function resumeSavedGame() {
    clearTimeout(nextTurnTimer);
    window.SFX.unlock();
    window.SFX.sfxPop();
    state.screen = "play";
    titleOverlay.hidden = true;
    gameoverOverlay.hidden = true;
    hudEl.hidden = false;
    stageEl.hidden = false;
    renderTurn(true);
  }

  function goTitle() {
    clearTimeout(nextTurnTimer);
    window.SFX.stopVoice();
    window.SFX.sfxPop();
    const canResume = state.screen === "play" && state.misses < MAX_TRIES && !!state.currentId;
    state.screen = "title";
    hudEl.hidden = true;
    stageEl.hidden = true;
    gameoverOverlay.hidden = true;
    titleOverlay.hidden = false;
    if (canResume) {
      btnResume.hidden = false;
      resumeScore.textContent = String(state.score);
    } else {
      btnResume.hidden = true;
    }
    saveState();
  }

  // --- Fairy lights ---
  function buildFairyLights() {
    const el = document.getElementById("fairyLights");
    const colors = ["#ffd86b", "#ff5e5b", "#5ee37d", "#74d4ff", "#ffb347"];
    const count = 20;
    for (let i = 0; i < count; i++) {
      const b = document.createElement("span");
      b.className = "bulb";
      b.style.color = colors[i % colors.length];
      b.style.background = colors[i % colors.length];
      b.style.animationDelay = (i * 0.19) + "s";
      el.appendChild(b);
    }
  }

  // --- Snow & Confetti Canvases ---
  const snowCanvas = document.getElementById("snowCanvas");
  const snowCtx = snowCanvas.getContext("2d");
  const confCanvas = document.getElementById("confettiCanvas");
  const confCtx = confCanvas.getContext("2d");
  let flakes = [];
  let confetti = [];

  function resizeCanvases() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    snowCanvas.width = w;
    snowCanvas.height = h;
    confCanvas.width = w;
    confCanvas.height = h;
    if (!flakes.length) {
      flakes = Array.from({ length: 58 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.5 + Math.random() * 3.4,
        vy: 0.45 + Math.random() * 1.0,
        vx: (Math.random() - 0.5) * 0.5,
        a: 0.35 + Math.random() * 0.55,
      }));
    }
  }

  function spawnConfetti(n = 50) {
    const w = confCanvas.width;
    const h = confCanvas.height;
    const colors = ["#ffd86b", "#ff5e5b", "#2ecc71", "#5dade2", "#ff9ff3", "#ffffff"];
    for (let i = 0; i < n; i++) {
      confetti.push({
        x: w * 0.5 + (Math.random() - 0.5) * 140,
        y: h * 0.42,
        vx: (Math.random() - 0.5) * 12,
        vy: -5 - Math.random() * 9,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        life: 1.0,
      });
    }
  }

  function tickFX() {
    // Snow
    const sw = snowCanvas.width;
    const sh = snowCanvas.height;
    snowCtx.clearRect(0, 0, sw, sh);
    for (const f of flakes) {
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.y * 0.012) * 0.35;
      if (f.y > sh + 8) { f.y = -8; f.x = Math.random() * sw; }
      if (f.x < -8) f.x = sw + 8;
      if (f.x > sw + 8) f.x = -8;
      snowCtx.fillStyle = `rgba(255, 255, 255, ${f.a})`;
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fill();
    }

    // Confetti
    if (confetti.length) {
      confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.28;
        c.rot += c.vrot;
        c.life -= 0.014;
        if (c.life <= 0 || c.y > confCanvas.height + 20) {
          confetti.splice(i, 1);
          continue;
        }
        confCtx.save();
        confCtx.translate(c.x, c.y);
        confCtx.rotate(c.rot);
        confCtx.globalAlpha = Math.max(0, c.life);
        confCtx.fillStyle = c.color;
        confCtx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.65);
        confCtx.restore();
      }
    } else {
      confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
    }

    requestAnimationFrame(tickFX);
  }

  // --- Wire events ---
  document.querySelectorAll(".mode-btn").forEach((b) => {
    b.addEventListener("click", () => {
      window.SFX.unlock();
      window.SFX.sfxPop();
      state.mode = b.dataset.mode;
      syncPrefsUI();
      saveState();
    });
  });

  btnPlay.addEventListener("click", startNewGame);
  btnResume.addEventListener("click", resumeSavedGame);
  btnRetry.addEventListener("click", startNewGame);
  btnGoHome.addEventListener("click", goTitle);
  btnHome.addEventListener("click", goTitle);

  btnSpeakPrompt.addEventListener("click", () => {
    window.SFX.unlock();
    window.SFX.speakTTS("Ho ho ho! Who is this?", 0.9, 0.95);
  });

  function toggleZh() {
    window.SFX.unlock();
    state.showZh = !state.showZh;
    syncPrefsUI();
    saveState();
  }
  btnZh.addEventListener("click", toggleZh);
  btnTitleZh.addEventListener("click", toggleZh);

  function toggleMusic() {
    window.SFX.unlock();
    state.musicOn = !state.musicOn;
    syncPrefsUI();
    saveState();
  }
  btnMusic.addEventListener("click", toggleMusic);
  btnTitleMusic.addEventListener("click", toggleMusic);

  btnMute.addEventListener("click", () => {
    window.SFX.unlock();
    state.muted = !state.muted;
    syncPrefsUI();
    saveState();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "m" || e.key === "M") btnMute.click();
    if (e.key === "n" || e.key === "N") toggleMusic();
    if (e.key === "c" || e.key === "C") toggleZh();
    if (state.screen === "play" && !state.locked) {
      if (["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const card = choicesGrid.querySelectorAll(".choice-card")[idx];
        if (card && !card.disabled) card.click();
      }
      if (e.key === "r" || e.key === "R") btnSpeakPrompt.click();
    }
  });

  // Expose minimal debug hook for automated tests
  window.__SANTAS_HELPER__ = {
    getState: () => ({ ...state }),
  };

  window.addEventListener("resize", resizeCanvases);
  buildFairyLights();
  resizeCanvases();
  loadSaved();
  syncPrefsUI();
  requestAnimationFrame(tickFX);
})();
