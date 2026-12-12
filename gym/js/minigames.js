/* Step mini-games. 15s timer, score 0-100. */
const STEP_TIME = 15;

const Mini = {
  score: 0,
  running: false,
  _timer: null,
  _raf: null,

  async run(host, step, onTick) {
    this.stop();
    this.running = true;
    this.score = 0;
    host.innerHTML = "";
    const wrap = el("div", "mg");
    const bar = el("div", "mg-timer");
    const fill = el("div", "mg-timer-fill");
    bar.appendChild(fill);
    const prompt = el("div", "mg-prompt");
    prompt.innerHTML = `<strong>${esc(step.en)}</strong><small>${esc(step.zh)}</small>`;
    const stage = el("div", "mg-stage");
    wrap.append(bar, prompt, stage);
    host.appendChild(wrap);

    const kind = (step.game || "M1").split("+")[0];
    const starter = this["play" + kind] || this.playM1;
    const resultP = new Promise(resolve => { this._done = resolve; });
    starter.call(this, stage, step, step.opts || {});

    const t0 = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      const left = Math.max(0, STEP_TIME - (now - t0) / 1000);
      fill.style.width = (left / STEP_TIME * 100) + "%";
      fill.classList.toggle("warn", left <= 5);
      if (left <= 5 && left > 0) {
        const rate = 2 + (5 - left) * 0.9; // 2 Hz at 5s, ~6.5 Hz near 0
        const slot = Math.floor((5 - left) * rate);
        if (slot !== this._lastTick) {
          this._lastTick = slot;
          AudioBus.playSfx("timer_tick", 1 + (5 - left) * 0.06);
        }
      }
      if (onTick) onTick(left, this.score);
      if (left <= 0) { this.finish(false); return; }
      this._raf = requestAnimationFrame(tick);
    };
    this._lastTick = -1;
    this._raf = requestAnimationFrame(tick);
    return resultP;
  },

  finish(ok) {
    if (!this.running) return;
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
    if (this._timer) clearInterval(this._timer);
    const score = Math.max(0, Math.min(100, Math.round(this.score)));
    const passed = ok || score >= 40;
    if (passed) {
      AudioBus.playSfx(score >= 85 ? "cha_ching" : "success_ding");
      this.streak = (this.streak || 0) + 1;
      if (this.streak >= 2) AudioBus.playHuss();
    } else {
      this.streak = 0;
      AudioBus.playSfx(score <= 0 ? "sad_trombone" : "buzzer");
    }
    if (this._done) this._done({ score, ok: passed });
  },

  stop() {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
    if (this._timer) clearInterval(this._timer);
  },

  playM1(stage, step, opts) {
    const cards = opts.cards || ["A", "B", "C"];
    const correct = opts.correct ?? 0;
    const row = el("div", "mg-row");
    shuffled(cards.map((c, i) => [c, i])).forEach(([c, i]) => {
      const b = el("button", "mg-card");
      b.textContent = c;
      b.onclick = () => {
        AudioBus.playSfx("ui_tap");
        if (i === correct) { this.score = this.score >= 1 ? 60 : 100; b.classList.add("good"); this.finish(true); }
        else { this.score = 0; b.classList.add("bad"); AudioBus.playSfx("fail_boing"); }
      };
      row.appendChild(b);
    });
    const verb = el("div", "mg-verb"); verb.textContent = "PICK! 選一個！";
    stage.append(verb, row);
  },

  playM2(stage, step, opts) {
    const verb = el("div", "mg-verb"); verb.textContent = "DRAG! 拖進去！";
    const board = el("div", "mg-board");
    const zone = el("div", "mg-zone"); zone.textContent = (opts.zone || "here").toUpperCase();
    const item = el("div", "mg-item"); item.textContent = (opts.item || "item").slice(0, 10);
    board.append(zone, item);
    stage.append(verb, board);
    let drag = false, ox = 0, oy = 0;
    const start = ev => {
      drag = true;
      const p = pt(ev, board);
      const r = item.getBoundingClientRect();
      const br = board.getBoundingClientRect();
      ox = p.x - (r.left - br.left); oy = p.y - (r.top - br.top);
      ev.preventDefault();
    };
    const move = ev => {
      if (!drag) return;
      const p = pt(ev, board);
      item.style.left = (p.x - ox) + "px";
      item.style.top = (p.y - oy) + "px";
    };
    const end = ev => {
      if (!drag) return;
      drag = false;
      const a = item.getBoundingClientRect(), b = zone.getBoundingClientRect();
      const cx = a.left + a.width / 2, cy = a.top + a.height / 2;
      const inside = cx > b.left && cx < b.right && cy > b.top && cy < b.bottom;
      if (inside) {
        const dx = Math.abs(cx - (b.left + b.width / 2)) / (b.width / 2);
        this.score = Math.max(50, Math.round(100 - dx * 50));
        AudioBus.playSfx("clank");
        item.classList.add("snapped");
        this.finish(true);
      }
    };
    item.addEventListener("pointerdown", start);
    board.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end, { once: false });
    this._cleanup = () => window.removeEventListener("pointerup", end);
  },

  playM3(stage, step, opts) {
    const verb = el("div", "mg-verb"); verb.textContent = "SWIPE! 往後滑！";
    const board = el("div", "mg-board swipe");
    const ring = el("div", "mg-ring");
    board.appendChild(ring);
    stage.append(verb, board);
    let startY = null, opened = 0.4;
    const pulse = () => {
      if (!this.running) return;
      opened = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(performance.now() / 420));
      ring.style.transform = `scale(${opened})`;
      ring.style.opacity = String(1.2 - opened);
      this._raf2 = requestAnimationFrame(pulse);
    };
    pulse();
    board.addEventListener("pointerdown", e => { startY = pt(e, board).y; });
    board.addEventListener("pointerup", e => {
      if (startY == null) return;
      const dy = pt(e, board).y - startY;
      if (Math.abs(dy) > 40) {
        const timing = 1 - Math.abs(opened - 0.55);
        this.score = Math.round(Math.max(20, timing * 100));
        AudioBus.playSfx("mash_pop");
        this.finish(this.score >= 40);
      }
    });
  },

  /* M5: turn the dial to the target angle, then tap SET. */
  playM5(stage, step, opts) {
    const target = Math.max(0, Math.min(180, opts.angle ?? 90));
    const verb = el("div", "mg-verb"); verb.textContent = `TURN TO ${opts.label || target + "°"}  轉到目標`;
    const dial = el("div", "mg-dial wide");
    const mark = el("div", "mg-mark"); mark.style.transform = `rotate(${target - 90}deg)`;
    const hand = el("div", "mg-hand");
    const label = el("div", "mg-label");
    dial.append(mark, hand, label);
    const btn = el("button", "mg-big"); btn.textContent = "SET 設定";
    stage.append(verb, dial, btn);
    let ang = target < 60 ? 130 : 10;
    const setAng = a => { ang = Math.max(0, Math.min(180, a)); hand.style.transform = `rotate(${ang - 90}deg)`; label.textContent = Math.round(ang) + "°"; };
    setAng(ang);
    const mv = e => {
      if (!dial._d) return;
      const r = dial.getBoundingClientRect(), p = pt(e, dial);
      setAng(Math.atan2(p.y - r.height / 2, p.x - r.width / 2) * 180 / Math.PI + 180);
    };
    dial.addEventListener("pointerdown", e => { dial._d = true; mv(e); e.preventDefault(); });
    dial.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", () => dial._d = false);
    this._setDial = setAng; this._dialTarget = target;
    btn.onclick = () => {
      const d = Math.abs(ang - target);
      this.score = d < 8 ? 100 : d < 18 ? 75 : d < 30 ? 45 : 15;
      AudioBus.playSfx(this.score >= 40 ? "clank" : "fail_boing");
      this.finish(this.score >= 40);
    };
  },
  playM4(stage, step, opts) { this.playM6(stage, step, opts); },
  playM5M6(stage, step, opts) {
    const verb = el("div", "mg-verb"); verb.textContent = "TURN, then LOWER SLOWLY 轉到45°，再慢慢放下";
    const board = el("div", "mg-board");
    const dial = el("div", "mg-dial");
    const hand = el("div", "mg-hand");
    const label = el("div", "mg-label"); label.textContent = "0°";
    dial.append(hand, label);
    const rail = el("div", "mg-rail");
    const knob = el("div", "mg-knob");
    rail.appendChild(knob);
    stage.append(verb, dial, rail);
    let ang = 0, phase = 0, lastY = null, lastT = 0;
    const setAng = a => {
      ang = Math.max(0, Math.min(90, a));
      hand.style.transform = `rotate(${ang}deg)`;
      label.textContent = Math.round(ang) + "°";
    };
    dial.addEventListener("pointerdown", e => { dial._d = true; });
    dial.addEventListener("pointermove", e => {
      if (!dial._d) return;
      const r = dial.getBoundingClientRect();
      const p = pt(e, dial);
      const a = Math.atan2(p.y - r.height / 2, p.x - r.width / 2) * 180 / Math.PI + 90;
      setAng(a);
      if (Math.abs(ang - (opts.angle || 45)) < 6 && phase === 0) {
        phase = 1; AudioBus.playSfx("clank"); verb.textContent = "LOWER SLOWLY 慢慢放！";
      }
    });
    window.addEventListener("pointerup", () => dial._d = false);
    knob.addEventListener("pointerdown", e => { lastY = pt(e, rail).y; lastT = performance.now(); knob._d = true; e.preventDefault(); });
    rail.addEventListener("pointermove", e => {
      if (!knob._d || phase === 0) return;
      const p = pt(e, rail);
      knob.style.top = Math.max(0, Math.min(rail.clientHeight - 36, p.y - 18)) + "px";
      const dt = Math.max(16, performance.now() - lastT);
      const speed = Math.abs(p.y - lastY) / dt;
      lastY = p.y; lastT = performance.now();
      const pct = p.y / rail.clientHeight;
      if (pct > 0.82) {
        const good = speed < 0.35;
        this.score = good ? Math.round(80 + (1 - Math.abs(ang - 45) / 45) * 20) : 35;
        if (!good) AudioBus.playSfx("drop_thud");
        else AudioBus.playSfx("clank");
        this.finish(good);
      }
    });
    window.addEventListener("pointerup", () => knob._d = false);
    setAng(0);
  },

  playM6(stage, step, opts) {
    const lift = (opts.action || "lift") === "lift";
    const verb = el("div", "mg-verb"); verb.textContent = lift ? (opts.verb || "HOLD TO LIFT 按住往上！") : "LOWER SLOWLY 慢慢放！";
    const rail = el("div", "mg-rail tall");
    const knob = el("div", "mg-knob");
    const band = el("div", "mg-slowband");
    rail.append(band, knob);
    stage.append(verb, rail);
    if (lift) knob.style.top = "70%";
    let lastY = null, lastT = 0;
    knob.addEventListener("pointerdown", e => { lastY = pt(e, rail).y; lastT = performance.now(); knob._d = true; e.preventDefault(); });
    rail.addEventListener("pointermove", e => {
      if (!knob._d) return;
      const p = pt(e, rail);
      const y = Math.max(0, Math.min(rail.clientHeight - 36, p.y - 18));
      knob.style.top = y + "px";
      const dt = Math.max(16, performance.now() - lastT);
      const speed = Math.abs(p.y - (lastY || p.y)) / dt;
      lastY = p.y; lastT = performance.now();
      const pct = y / (rail.clientHeight - 36);
      if (lift && pct < 0.12) { this.score = 100; AudioBus.playSfx("clank"); this.finish(true); }
      if (!lift && pct > 0.85) {
        const good = speed < 0.35;
        this.score = good ? 100 : 30;
        AudioBus.playSfx(good ? "clank" : "drop_thud");
        this.finish(good);
      }
    });
    window.addEventListener("pointerup", () => knob._d = false);
  },

  playM7(stage, step, opts) {
    const verb = el("div", "mg-verb"); verb.textContent = "TAP THE BEAT 跟著拍！";
    const pulse = el("div", "mg-pulse");
    const hits = el("div", "mg-label");
    stage.append(verb, pulse, hits);
    let good = 0, total = 0, last = 0;
    const bpm = 80, beat = 60000 / bpm;
    const loop = () => {
      if (!this.running) return;
      pulse.classList.add("hit");
      last = performance.now();
      setTimeout(() => pulse.classList.remove("hit"), 120);
      this._timer = setTimeout(loop, beat);
    };
    loop();
    pulse.addEventListener("pointerdown", () => {
      total++;
      const err = Math.abs(performance.now() - last);
      const ok = err < 160 || err > beat - 160;
      if (ok) { good++; AudioBus.playSfx("mash_pop"); pulse.classList.add("good"); }
      else AudioBus.playSfx("ui_tap");
      hits.textContent = good + " / " + total;
      this.score = total ? Math.round(good / Math.max(4, total) * 100) : 0;
      if (good >= 6) this.finish(true);
    });
  },

  playM8(stage, step, opts) {
    const need = opts.target || 12;
    const verb = el("div", "mg-verb"); verb.textContent = opts.verb || "WIPE! 快擦！";
    const bar = el("div", "mg-bar"); const fill = el("div", "mg-bar-fill");
    bar.appendChild(fill);
    const btn = el("button", "mg-big"); btn.textContent = "SWIPE / TAP";
    stage.append(verb, bar, btn);
    let n = 0;
    const hit = () => {
      n++; AudioBus.playSfx("mash_pop", 1 + n * 0.02);
      this.score = Math.min(100, Math.round(n / need * 100));
      fill.style.width = this.score + "%";
      if (n >= need) this.finish(true);
    };
    btn.addEventListener("pointerdown", hit);
  },

  playM9(stage, step, opts) {
    const verb = el("div", "mg-verb"); verb.textContent = "TAP THE POINTS 點正確位置！";
    const body = el("div", "mg-body");
    const pts = opts.points || ["feet", "blades"];
    const spots = {
      feet: [[38, 92, "Feet 腳"], [62, 92, "Feet 腳"]],
      blades: [[50, 30, "Shoulder blades 肩胛"]],
      gaze: [[50, 6, "Look here 看這裡"]],
      chest: [[50, 34, "Chest up 挺胸"]],
      back: [[50, 46, "Back straight 背打直"]],
      hands: [[18, 50, "Hands 手"], [82, 50, "Hands 手"]],
      elbows: [[26, 40, "Elbows in 手肘夾"], [74, 40, "Elbows in 手肘夾"]],
      knees: [[40, 72, "Knees bent 膝蓋彎"], [60, 72, "Knees bent 膝蓋彎"]],
      hips: [[50, 56, "Hips back 臀部往後"]],
      heel: [[40, 94, "Heel on pedal 腳跟"]],
      legstraight: [[60, 76, "Leg long 腿伸長"]]
    };
    const needed = [];
    pts.forEach(k => (spots[k] || []).forEach(s => needed.push(s)));
    const used = new Set(needed.map(s => s[0] + "," + s[1]));
    const legend = el("div", "mg-legend"); legend.textContent = [...new Set(needed.map(s => s[2]))].join(" · ");
    let left = needed.length;
    needed.forEach(([x, y, lab]) => {
      const p = el("button", "mg-spot");
      p.style.left = x + "%"; p.style.top = y + "%"; p.title = lab; p.textContent = "•";
      p.onclick = () => {
        if (p.classList.contains("done")) return;
        p.classList.add("done"); AudioBus.playSfx("success_ding"); left--;
        this.score = Math.round((needed.length - left) / needed.length * 100);
        if (left === 0) this.finish(true);
      };
      body.appendChild(p);
    });
    // decoy
    const d = el("button", "mg-spot decoy");
    const dpos = [[84, 18], [16, 20], [86, 80], [14, 82]].find(([x, y]) => !used.has(x + "," + y));
    d.style.left = dpos[0] + "%"; d.style.top = dpos[1] + "%"; d.textContent = "•";
    d.onclick = () => { d.classList.add("bad"); AudioBus.playSfx("fail_boing"); this.score = Math.max(0, this.score - 20); };
    body.appendChild(d);
    stage.append(verb, legend, body);
  },

  playM10(stage, step, opts) {
    const verb = el("div", "mg-verb"); verb.textContent = "PUT IN ORDER 排出順序！";
    const cards = (opts.cards || ["1", "2", "3"]).map((c, i) => ({ t: c, i }));
    const shuffle = cards.slice().sort(() => Math.random() - 0.5);
    const row = el("div", "mg-row wrap");
    const chosen = [];
    shuffle.forEach(c => {
      const b = el("button", "mg-card"); b.textContent = c.t;
      b.onclick = () => {
        if (b.disabled) return;
        b.disabled = true; b.classList.add("picked");
        chosen.push(c.i);
        AudioBus.playSfx("ui_tap");
        if (chosen.length === cards.length) {
          const ok = chosen.every((v, i) => v === i);
          const swaps = chosen.reduce((n, v, i) => n + (v === i ? 0 : 1), 0);
          this.score = ok ? 100 : Math.max(0, 100 - swaps * 40);
          this.finish(ok);
        }
      };
      row.appendChild(b);
    });
    stage.append(verb, row);
  },

  playM11(stage, step, opts) {
    const verb = el("div", "mg-verb"); verb.textContent = "KEEP STEADY 保持在圈裡！";
    const board = el("div", "mg-board balance");
    const circle = el("div", "mg-circle");
    const dot = el("div", "mg-dot");
    board.append(circle, dot);
    stage.append(verb, board);
    let x = 0, y = 0, tx = 0, ty = 0, inside = 0, total = 0, holding = false;
    board.addEventListener("pointerdown", e => { holding = true; const p = pt(e, board); tx = p.x; ty = p.y; });
    board.addEventListener("pointermove", e => { if (!holding) return; const p = pt(e, board); tx = p.x; ty = p.y; });
    board.addEventListener("pointerup", () => holding = false);
    const t0 = performance.now();
    const loop = () => {
      if (!this.running) return;
      const w = board.clientWidth, h = board.clientHeight;
      const drift = Math.sin(performance.now() / 500) * 18;
      const wantX = (holding ? tx : w / 2 + drift);
      const wantY = (holding ? ty : h / 2);
      x += (wantX - 12 - x) * 0.2;
      y += (wantY - 12 - y) * 0.2;
      dot.style.left = x + "px"; dot.style.top = y + "px";
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.22;
      const dx = x + 12 - cx, dy = y + 12 - cy;
      const ok = dx * dx + dy * dy < r * r;
      circle.classList.toggle("ok", ok);
      total++; if (ok) inside++;
      this.score = Math.round(inside / Math.max(1, total) * 100);
      if (performance.now() - t0 > 5000 && this.score >= 70) this.finish(true);
      this._raf2 = requestAnimationFrame(loop);
    };
    loop();
  },

  playM12(stage, step, opts) {
    const verb = el("div", "mg-verb"); verb.textContent = (opts.label ? opts.label + " · " : "") + "STOP IN THE GREEN 停在綠色！";
    const dial = el("div", "mg-needlebox");
    const green = el("div", "mg-green");
    const needle = el("div", "mg-needle");
    dial.append(green, needle);
    const btn = el("button", "mg-big"); btn.textContent = "STOP";
    stage.append(verb, dial, btn);
    let a = 0, dir = 1, stopped = false;
    const loop = () => {
      if (!this.running || stopped) return;
      a += dir * 2.4;
      if (a > 80 || a < -80) dir *= -1;
      needle.style.transform = `rotate(${a}deg)`;
      this._raf2 = requestAnimationFrame(loop);
    };
    loop();
    btn.onclick = () => {
      stopped = true;
      const dist = Math.abs(a); // 0 is center green
      this.score = dist < 12 ? 100 : dist < 22 ? 70 : dist < 35 ? 40 : 15;
      AudioBus.playSfx(this.score >= 40 ? "success_ding" : "fail_boing");
      this.finish(this.score >= 40);
    };
  },

  playM13(stage, step, opts) {
    const verb = el("div", "mg-verb"); verb.textContent = "WHAT DO YOU DO? 你要怎麼做？";
    const cards = opts.cards || ["A", "B"];
    const correct = opts.correct ?? 0;
    const row = el("div", "mg-row");
    shuffled(cards.map((c, i) => [c, i])).forEach(([c, i]) => {
      const b = el("button", "mg-card"); b.textContent = c;
      b.onclick = () => {
        const ok = i === correct;
        this.score = ok ? 100 : 0;
        b.classList.add(ok ? "good" : "bad");
        this.finish(ok);
      };
      row.appendChild(b);
    });
    stage.append(verb, row);
  },

  playM14(stage, step, opts) {
    const need = opts.seconds || 8;
    const verb = el("div", "mg-verb"); verb.textContent = opts.verb ? opts.verb + "  HOLD 按住" : "HOLD 按住不放！";
    const ring = el("div", "mg-holdring");
    const lab = el("div", "mg-label");
    stage.append(verb, ring, lab);
    let held = 0, down = false, last = 0;
    const go = (on) => { down = on; last = performance.now(); };
    ring.addEventListener("pointerdown", e => { go(true); e.preventDefault(); });
    window.addEventListener("pointerup", () => go(false));
    const loop = () => {
      if (!this.running) return;
      if (down) held += (performance.now() - last) / 1000;
      last = performance.now();
      const pct = Math.min(1, held / need);
      ring.style.setProperty("--p", pct);
      lab.textContent = held.toFixed(1) + " / " + need + " s";
      this.score = Math.round(pct * 100);
      if (pct >= 1) this.finish(true);
      this._raf2 = requestAnimationFrame(loop);
    };
    loop();
  }
};

/* M15: listen to the coach read 3 steps, then tap the cards in the order you heard. */
Mini.playM15 = function (stage, step, opts) {
  const lines = opts.lines || [];
  const verb = el("div", "mg-verb"); verb.textContent = "LISTEN, THEN ORDER 聽完再排順序";
  const again = el("button", "mg-mini"); again.textContent = "▶ Listen again 再聽一次";
  const row = el("div", "mg-row col");
  const chosen = [];
  const say = async () => {
    for (const l of lines) {
      if (!this.running) return;
      const r = await AudioBus.sayLine(l.id, 500);
      if (r.cancelled) return;
    }
  };
  again.onclick = () => { AudioBus.playSfx("ui_tap"); say(); };
  shuffled(lines.map((l, i) => [l, i])).forEach(([l, i]) => {
    const b = el("button", "mg-card step");
    b.innerHTML = `${esc(l.en)}<small>${esc(l.zh)}</small>`;
    b.dataset.i = i;
    b.onclick = () => {
      if (b.disabled) return;
      b.disabled = true; b.classList.add("picked");
      const n = el("span", "mg-num"); n.textContent = chosen.length + 1; b.prepend(n);
      chosen.push(i); AudioBus.playSfx("ui_tap");
      if (chosen.length === lines.length) {
        const right = chosen.filter((v, k) => v === k).length;
        this.score = Math.round(right / lines.length * 100);
        this.finish(right === lines.length);
      }
    };
    row.appendChild(b);
  });
  stage.append(verb, again, row);
  say();
};
/* test helper (only used with ?test=1): finish the current mini-game with a given score */
Mini.autoFinish = function (score = 90) { if (!this.running) return false; this.score = score; this.finish(score >= 40); return true; };
function shuffled(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } if (b.length > 1 && b.every((v, i) => v === a[i])) b.push(b.shift()); return b; }
function el(t, c) { const n = document.createElement(t); if (c) n.className = c; return n; }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c])); }
function pt(ev, node) {
  const r = node.getBoundingClientRect();
  const src = ev.touches ? ev.touches[0] || ev.changedTouches[0] : ev;
  return { x: src.clientX - r.left, y: src.clientY - r.top };
}
window.Mini = Mini;
