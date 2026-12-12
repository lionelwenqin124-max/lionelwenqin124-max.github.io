/* v2 how-to intro + result screens: picture-first, drawn coach, big icons, minimal text.
   Hooks: ScreensV2.intro(m) (openMachine), ScreensV2.introStep(m, i) (demo loop), ScreensV2.result(info) (showResult). */
(function () {
const NS = "http://www.w3.org/2000/svg", OL = "#1d2433";
const S = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const H = (t, c, p, html) => { const e = document.createElement(t); if (c) e.className = c; if (html != null) e.innerHTML = html; if (p) p.appendChild(e); return e; };
const esc = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const svgBox = (parent, vb, cls) => S("svg", { viewBox: vb || "-40 -40 80 80", class: cls || "" }, parent);
const typeIcon = (g, t) => {
  if (t === "R") { S("rect", { x: -26, y: -4, width: 52, height: 8, rx: 3, fill: "#c9d1de", stroke: OL, "stroke-width": 3 }, g); [-22, 22].forEach(x => S("rect", { x: x - 6, y: -16, width: 12, height: 32, rx: 4, fill: "#ff8a3d", stroke: OL, "stroke-width": 3 }, g)); }
  else if (t === "C") { S("path", { d: "M0 22 C-30 2 -26 -22 -10 -22 C-2 -22 0 -14 0 -12 C0 -14 2 -22 10 -22 C26 -22 30 2 0 22 Z", fill: "#ff5a4e", stroke: OL, "stroke-width": 3.5 }, g); S("path", { d: "M-20 -2 L-8 -2 L-3 -10 L3 6 L8 -2 L20 -2", stroke: "#fff", "stroke-width": 3.5, fill: "none", "stroke-linejoin": "round" }, g); }
  else { S("circle", { r: 24, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, g); S("path", { d: "M0 0 L0 -15 M0 0 L10 6", stroke: OL, "stroke-width": 4, "stroke-linecap": "round" }, g); }
};
const TYPE = { R: ["Reps", "次數"], C: ["Cardio", "有氧"], H: ["Hold", "支撐"] };
function coachLoop(coach) { let on = true; const f = t => { if (!on) return; coach.tick(t); requestAnimationFrame(f); }; requestAnimationFrame(f); return () => { on = false; }; }

const V = {
  _stopI: null, _stopR: null,
  /* ---------- how-to intro ---------- */
  intro(m) {
    const sec = document.getElementById("screen-intro"); sec.classList.add("v2");
    let box = sec.querySelector(".v2i"); if (box) { const keep = document.getElementById("btn-skip-intro"); if (keep && box.contains(keep)) sec.appendChild(keep); box.remove(); } // rescue the Start button before the old card goes (it lives inside the card)
    box = H("div", "v2i", sec); sec.insertBefore(box, sec.firstChild);
    const head = H("div", "v2i-head", box);
    const ti = svgBox(H("div", "v2i-type", head)); typeIcon(ti, m.phaseB);
    H("div", "v2i-name", head, `${esc(m.nameEn)}<small>${esc(m.nameZh)}</small>`);
    const tw = TYPE[m.phaseB] || ["", ""];
    H("div", "v2i-tag", head, `${tw[0]}<small>${tw[1]}</small>`);
    const row = H("div", "v2i-row", box);
    const cb = H("div", "v2i-coach", row); this.coach = Mini2.buildCoach(cb); this.coach.setPose("point");
    const bub = H("div", "v2i-bub", row);
    this.chip = H("div", "v2i-chip", bub); this.txt = H("div", "v2i-txt", bub);
    this.dots = H("div", "v2i-dots", box);
    const n = m.steps.length;
    this.dotEls = [];
    for (let i = 0; i < n + 2; i++) { const d = H("span", "d" + (i === n ? " listen" : i === n + 1 ? " set" : ""), this.dots, i === n ? "♪" : i === n + 1 ? "★" : String(i + 1)); this.dotEls.push(d); }
    const btn = document.getElementById("btn-skip-intro"); btn.classList.add("v2go"); btn.innerHTML = `<span class="tri"></span>Start<small>開始</small>`; box.appendChild(btn);
    if (this._stopI) this._stopI(); this._stopI = coachLoop(this.coach);
    this.introStep(m, 0);
  },
  introStep(m, i) {
    if (!this.chip) return; const st = m.steps[i]; if (!st) return;
    const G = window.Mini2 && Mini2.games[m.id] && Mini2.games[m.id][st.id];
    this.chip.innerHTML = ""; const sv = svgBox(this.chip);
    if (G && (G.thumb || G.chip)) (G.thumb || G.chip)(sv); else typeIcon(sv, m.phaseB);
    this.txt.innerHTML = `<b>${esc(st.en)}</b><small>${esc(st.zh)}</small>`;
    this.txt.parentNode.classList.remove("pop"); void this.txt.offsetWidth; this.txt.parentNode.classList.add("pop");
    this.dotEls.forEach((d, k) => { d.classList.toggle("on", k === i); d.classList.toggle("seen", k < i); });
    this.coach.setPose("fingers", Math.min(5, i + 1)); this.coach.talk(1600);
    setTimeout(() => this.coach && this.coach.setPose("point"), 1400);
  },
  introOff() { if (this._stopI) { this._stopI(); this._stopI = null; } },

  /* ---------- result ---------- */
  result(o) {
    this.introOff();
    const sec = document.getElementById("screen-result"); sec.classList.add("v2");
    let box = sec.querySelector(".v2r"); if (box) { const keep = box.querySelector(".btn-row"); if (keep) sec.appendChild(keep); box.remove(); } // rescue the buttons before the old card goes
    box = H("div", "v2r", sec); sec.insertBefore(box, sec.firstChild);
    H("div", "v2r-name", box, `${esc(o.m.nameEn)}<small>${esc(o.m.nameZh)}</small>`);
    // three big drawn stars, popping in one by one
    const st = svgBox(H("div", "v2r-stars", box), "0 0 300 100");
    for (let i = 0; i < 3; i++) { const on = i < o.stars; const g = S("g", { class: "v2star" + (on ? " on" : ""), style: `animation-delay:${.25 + i * .35}s` }, S("g", { transform: `translate(${50 + i * 100} ${i === 1 ? 46 : 56}) scale(${i === 1 ? 1.15 : .95})` }, st)); // CSS animates the inner g, the outer one holds the position
      S("path", { d: "M0 -38 L11 -12 L38 -11 L17 6 L24 34 L0 19 L-24 34 L-17 6 L-38 -11 L-11 -12 Z", fill: on ? "#ffd23e" : "#e8dcc4", stroke: OL, "stroke-width": 5, "stroke-linejoin": "round" }, g);
      if (on) S("path", { d: "M-8 -14 L-2 -26", stroke: "#fff7c2", "stroke-width": 5, "stroke-linecap": "round" }, g); }
    const word = o.stars === 3 ? ["CLEAN!", "很乾淨！"] : o.stars === 2 ? ["NOT BAD", "還不錯"] : ["AGAIN!", "再一次！"];
    H("div", "v2r-stamp s" + o.stars, box, `${word[0]}<small>${word[1]}</small>`);
    // muscle / fat chips with icons
    const chips = H("div", "v2r-chips", box);
    const mk = (cls, draw, v, zh) => { const c = H("div", "v2r-chip " + cls, chips); const sv = svgBox(c); draw(sv); H("b", "", c, v); H("small", "", c, zh); };
    const sign = v => (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v);
    mk("mus", g => { S("path", { d: "M-24 16 C-26 -2 -18 -14 -6 -18 L-2 -28 C6 -30 12 -24 8 -16 C20 -16 28 -4 24 10 C18 22 -8 24 -24 16 Z", fill: "#d09a74", stroke: OL, "stroke-width": 3.5, "stroke-linejoin": "round" }, g); S("path", { d: "M-6 2 C2 -6 12 -4 16 4", stroke: OL, "stroke-width": 3, fill: "none" }, g); }, sign(o.dM), "肌肉");
    mk("fat", g => { S("path", { d: "M0 -26 C10 -10 20 0 20 10 C20 22 10 28 0 28 C-10 28 -20 22 -20 10 C-20 0 -10 -10 0 -26 Z", fill: "#ffd27a", stroke: OL, "stroke-width": 3.5 }, g); }, sign(o.dF), "脂肪");
    mk("pts", g => { S("rect", { x: -20, y: -24, width: 40, height: 48, rx: 6, fill: "#fff", stroke: OL, "stroke-width": 3.5 }, g); [-10, 2, 14].forEach((y, i) => { S("path", { d: `M-12 ${y} l4 4 l7 -8`, stroke: "#3ec98a", "stroke-width": 3.5, fill: "none", "stroke-linecap": "round" }, g); S("line", { x1: 2, y1: y, x2: 14, y2: y, stroke: OL, "stroke-width": 3 }, g); }); }, String(o.combined), "分數");
    // coach + one bubble (the line or the roast)
    const row = H("div", "v2r-row", box);
    const cb = H("div", "v2i-coach", row); this.rcoach = Mini2.buildCoach(cb); this.rcoach.setPose(o.stars >= 2 ? "thumb" : "oops"); this.rcoach.talk(2400);
    const say = (o.stars < 3 && o.roast) ? o.roast : o.line;
    H("div", "v2r-bub", row, `<b>${esc(say[0])}</b><small>${esc(say[1] || "")}</small>`);
    // machine progress dots
    const pr = H("div", "v2r-prog", box);
    for (let i = 0; i < Math.max(o.goal, o.n); i++) H("span", i < o.n ? "on" : "", pr, i < o.n ? "★" : "");
    H("small", "", pr, o.n >= o.goal ? "可以結束了" : `還差 ${o.goal - o.n} 台`);
    const btns = sec.querySelector(".btn-row"); box.appendChild(btns);
    const again = document.getElementById("btn-again"), fin = document.getElementById("btn-finish");
    again.classList.add("v2btn"); fin.classList.add("v2btn", "gold");
    again.innerHTML = `<span class="ic map"></span>${o.n >= o.goal ? "Keep training" : "Back to the gym"}<small>${o.n >= o.goal ? "繼續練" : "回場地"}</small>`;
    fin.innerHTML = `<span class="ic flag"></span>Finish<small>結束訓練</small>`;
    if (this._stopR) this._stopR(); this._stopR = coachLoop(this.rcoach);
  }
};
window.ScreensV2 = V;
})();
