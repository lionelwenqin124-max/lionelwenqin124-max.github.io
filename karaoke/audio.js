// Karaoke audio engine: song timeline, Web Audio backing synth, voice FX chain, pitch detection.
const NOTE_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function noteToMidi(n) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(n); if (!m) return null;
  return 12 * (+m[3] + 1) + NOTE_PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
export const midiToHz = m => 440 * Math.pow(2, (m - 69) / 12);
export const hzToMidi = f => 69 + 12 * Math.log2(f / 440);
const KEY_PC = { C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };

/* ---------- timeline ---------- */
// Builds absolute times (seconds) for every syllable, melody note and backing event. Lyrics and music come from the SAME numbers,
// so the lyric timing is exact by construction (tested in tools/timing_test.py by rendering the guide melody offline).
export function buildTimeline(song, tempo = 1) {
  const bpb = song.bpb || 4, beat = 60 / (song.bpm * tempo), introBars = song.intro || 2, gapBars = song.gap == null ? 1 : song.gap;
  const pickup = song.pickup || 0;
  let verses = song.verses; if (song.repeat) { verses = []; for (let i = 0; i < song.repeat; i++) verses.push(...song.verses) }
  const lines = [], notes = [], hits = [];
  let b = introBars * bpb - pickup;
  verses.forEach((v, vi) => {
    if (vi > 0) b = Math.ceil((b - 1e-6) / bpb) * bpb + gapBars * bpb - pickup;
    v.forEach((ls, li) => {
      const line = { syl: [], verse: vi, first: li === 0, b0: b };
      let prev = null;
      for (const tok of ls.trim().split(/\s+/)) {
        const parts = tok.split('/'); const len = +parts[parts.length - 1]; const nt = parts[parts.length - 2]; const txt = parts.slice(0, -2).join('/');
        const t0 = b * beat, t1 = (b + len) * beat;
        if (nt === 'R') { b += len; prev = null; continue }
        const midi = nt === 'X' ? null : noteToMidi(nt);
        if (txt === '~') { if (prev) { prev.t1 = t1; prev.notes.push({ t0, t1, midi }) } }
        else {
          let join = '', show = txt;
          if (txt.length > 1 && txt.endsWith('-')) { join = 'j'; show = txt.slice(0, -1) }
          else if (txt.length > 1 && txt.endsWith('=')) { join = 'h'; show = txt.slice(0, -1) + '-' }
          prev = { txt: show, join, t0, t1, midi, kind: nt === 'X' ? 'hit' : 'sing', notes: [{ t0, t1, midi }] };
          line.syl.push(prev);
        }
        if (midi != null) notes.push({ t0, t1, midi, b0: b, len });
        else hits.push({ t: t0, txt });
        b += len;
      }
      line.t0 = line.syl[0].t0; line.t1 = line.syl[line.syl.length - 1].t1; line.b1 = b;
      lines.push(line);
    });
  });
  const endBeat = Math.ceil((b - 1e-6) / bpb) * bpb; // finish the bar
  const totalBeats = endBeat + bpb; // + 1 bar of ending chord
  const chords = harmonize(song, notes, beat, totalBeats, endBeat);
  const events = backingEvents(song, chords, beat, totalBeats, endBeat, introBars * bpb, hits);
  for (const n of notes) events.push({ t: n.t0, type: 'mel', midi: n.midi, dur: n.t1 - n.t0 });
  events.sort((a, b2) => a.t - b2.t);
  // countdown: dots before the first line of each verse (and any line after a long gap)
  lines.forEach((l, i) => {
    const prevEnd = i ? lines[i - 1].t1 : 0;
    l.count = (l.first || (l.t0 - prevEnd) >= 2 * beat) ? Math.min(3, Math.floor((l.t0 - prevEnd) / beat + 1e-6)) : 0;
    l.countBeat = beat;
  });
  return { song, tempo, beat, lines, notes, events, chords, dur: totalBeats * beat, builtin: true,
    range: notes.length ? [Math.min(...notes.map(n => n.midi)), Math.max(...notes.map(n => n.midi))] : [60, 72] };
}

// Lyrics + note track laid over a YouTube video (no synth backing). Two ways to place the lines:
//  - beat grid: verse k starts at vsync.starts[k]; line li starts vsync.lineBeats[li] (default li*8) beats later; beat length vsync.beat (number or per-verse array)
//  - cues: vsync.cues[k][li] = start second of each line, vsync.ends[k] = end of the verse; each line's syllables are spread over its own interval
// Verses come from song.vverses (video-only wording) or song.verses; verse k uses entry k % length.
export function buildVideoTimeline(song, dur) {
  const v = song.vsync, VV = song.vverses || song.verses;
  const nV = v.cues ? v.cues.length : v.starts.length;
  const lines = [], notes = [];
  for (let vi = 0; vi < nV; vi++) {
    const tr = (Array.isArray(v.transpose) ? v.transpose[vi] : v.transpose) || 0;
    const vs = VV[vi % VV.length], beat = Array.isArray(v.beat) ? v.beat[vi] : (v.beat || .6);
    vs.forEach((ls, li) => {
      const toks = ls.trim().split(/\s+/), nat = toks.reduce((a, tk) => a + (+tk.split('/').pop() || 0), 0);
      let T, off = 0;
      if (v.cues) { const c = v.cues[vi], t0 = c[li], t1 = li + 1 < vs.length ? c[li + 1] : v.ends[vi], sc = (t1 - t0) / nat; T = x => t0 + x * sc }
      else { off = v.lineBeats ? v.lineBeats[li] : li * 8; const base = v.starts[vi]; T = x => base + (off + x) * beat }
      let b = 0;
      const line = { syl: [], verse: vi, first: li === 0, b0: off };
      let prev = null;
      for (const tok of toks) {
        const parts = tok.split('/'); const len = +parts[parts.length - 1]; const nt = parts[parts.length - 2]; const txt = parts.slice(0, -2).join('/');
        const t0 = T(b), t1 = T(b + len);
        if (nt === 'R') { b += len; prev = null; continue }
        const midi = nt === 'X' ? null : noteToMidi(nt) + tr;
        if (txt === '~') { if (prev) { prev.t1 = t1; prev.notes.push({ t0, t1, midi }) } }
        else {
          let join = '', show = txt;
          if (txt.length > 1 && txt.endsWith('-')) { join = 'j'; show = txt.slice(0, -1) }
          else if (txt.length > 1 && txt.endsWith('=')) { join = 'h'; show = txt.slice(0, -1) + '-' }
          prev = { txt: show, join, t0, t1, midi, kind: nt === 'X' ? 'hit' : 'sing', notes: [{ t0, t1, midi }] };
          line.syl.push(prev);
        }
        if (midi != null) notes.push({ t0, t1, midi, b0: off + b, len });
        b += len;
      }
      line.t0 = line.syl[0].t0; line.t1 = line.syl[line.syl.length - 1].t1; line.b1 = off + b;
      lines.push(line);
    });
  }
  lines.forEach((l, i) => { l.count = l.first ? 3 : 0; l.countBeat = Array.isArray(v.beat) ? v.beat[l.verse] : (v.beat || .6) });
  return { song, tempo: 1, beat: Array.isArray(v.beat) ? v.beat[0] : (v.beat || .6), lines, notes, events: [], chords: [], dur: dur || v.dur, builtin: true, vid: true, timed: true,
    range: [Math.min(...notes.map(n => n.midi)), Math.max(...notes.map(n => n.midi))] };
}

function harmonize(song, notes, beat, totalBeats, endBeat) {
  const kp = KEY_PC[song.key || 'C'];
  const C = [
    { r: 0, tones: [0, 4, 7], bias: .35 }, { r: 5, tones: [5, 9, 0], bias: .12 }, { r: 7, tones: [7, 11, 2, 5], bias: .18 },
    { r: 9, tones: [9, 0, 4], bias: -.25, minor: 1 }, { r: 2, tones: [2, 5, 9], bias: -.35, minor: 1 }];
  const win = (song.bpb || 4) === 3 ? 3 : 2;
  const out = []; let prev = 0;
  for (let w = 0; w < totalBeats; w += win) {
    let best = prev, bs = -1e9;
    const inWin = notes.filter(n => n.b0 < w + win && n.b0 + n.len > w);
    if (w >= endBeat || !inWin.length) { out.push({ b: w, ...C[w >= endBeat || w === 0 ? 0 : prev] }); if (w >= endBeat) prev = 0; continue }
    C.forEach((c, ci) => {
      let s = c.bias + (ci === prev ? .3 : 0);
      for (const n of inWin) {
        const ov = Math.min(n.b0 + n.len, w + win) - Math.max(n.b0, w);
        const pc = ((n.midi - kp) % 12 + 12) % 12;
        const strong = Math.abs(n.b0 - w) < 1e-6 ? 1.6 : 1;
        s += ov * strong * (c.tones.includes(pc) ? 1 : -.7);
      }
      if (s > bs) { bs = s; best = ci }
    });
    out.push({ b: w, ...C[best] }); prev = best;
  }
  // end on the tonic
  const last = out.filter(c => c.b < endBeat).pop(); if (last) Object.assign(last, C[0]);
  return out.map(c => ({ ...c, t: c.b * beat, root: kp + c.r, win, tones: c.tones.map(t => kp + t) }));
}

function backingEvents(song, chords, beat, totalBeats, endBeat, introBeats, hits) {
  const ev = [], bpb = song.bpb || 4;
  for (const c of chords) {
    const bassRoot = 36 + ((c.root % 12) + 12) % 12 + (c.root % 12 > 7 ? -12 : 0) + 12; // around C2..G3
    if (c.b >= endBeat) { // final chord
      ev.push({ t: c.t, type: 'bass', midi: bassRoot, dur: beat * bpb * .9 });
      for (const tn of c.tones.slice(0, 3)) ev.push({ t: c.t, type: 'pluck', midi: 60 + ((tn % 12) + 12) % 12, dur: beat * bpb, vel: .5 });
      ev.push({ t: c.t, type: 'kick' }); ev.push({ t: c.t, type: 'pad', tones: c.tones.slice(0, 3), dur: beat * bpb });
      break;
    }
    const tones = c.tones.slice(0, 3).map(t => 60 + ((t % 12) + 12) % 12).sort((a, b) => a - b);
    ev.push({ t: c.t, type: 'pad', tones, dur: c.win * beat });
    for (let k = 0; k < c.win; k++) {
      const bt = c.b + k, t = bt * beat, inBar = ((bt % bpb) + bpb) % bpb;
      if (bpb === 3) { // 6/8 feel (beats are quarter notes, 2 dotted beats per bar)
        if (inBar === 0) { ev.push({ t, type: 'bass', midi: bassRoot, dur: beat * 1.4 }); ev.push({ t, type: 'kick' }) }
      } else {
        if (inBar === 0 || inBar === 2) { ev.push({ t, type: 'bass', midi: inBar === 0 ? bassRoot : bassRoot + 7, dur: beat * .9 }); ev.push({ t, type: 'kick' }) }
        else ev.push({ t, type: 'snare' });
      }
      // ukulele-ish broken chord in eighths
      const arp = [tones[0], tones[2], tones[1], tones[2]];
      for (let h = 0; h < 2; h++) {
        const te = t + h * beat / 2, idx = (k * 2 + h) % 4;
        ev.push({ t: te, type: 'pluck', midi: arp[idx], dur: beat * .45, vel: h ? .32 : .42 });
        ev.push({ t: te, type: 'hat', vel: h ? .5 : .8 });
      }
    }
    if (bpb === 3) { ev.push({ t: (c.b + 1.5) * beat, type: 'bass', midi: bassRoot + 7, dur: beat * 1.4 }); ev.push({ t: (c.b + 1.5) * beat, type: 'snare' }) }
  }
  // count-in clicks during the last bar of the intro
  for (let k = 0; k < bpb; k++) { const bt = introBeats - bpb + k; if (bt >= 0) ev.push({ t: bt * beat, type: 'click', vel: k ? .6 : 1 }) }
  for (const h of hits) ev.push({ t: h.t, type: /🦶/.test(h.txt) ? 'stomp' : /👏/.test(h.txt) ? 'clap' : 'cheer' });
  return ev.filter(e => e.t >= 0);
}

/* ---------- synth instruments ---------- */
let NOISE = null;
function noise(ctx) {
  if (NOISE && NOISE.sampleRate === ctx.sampleRate) return NOISE;
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
  let s = 12345; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1 }
  return NOISE = b;
}
function env(g, t, a, peak, dec, end) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, end) }
export function playEvent(ctx, dest, e, t, buses) {
  const o = buses || { music: dest, mel: dest };
  switch (e.type) {
    case 'pluck': {
      const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600;
      const a = ctx.createOscillator(), b = ctx.createOscillator(); a.type = 'triangle'; b.type = 'sine';
      a.frequency.value = midiToHz(e.midi); b.frequency.value = midiToHz(e.midi + 12); a.detune.value = -4; b.detune.value = 3;
      const bg = ctx.createGain(); bg.gain.value = .35; b.connect(bg).connect(f); a.connect(f); f.connect(g).connect(o.music);
      const end = t + Math.max(.25, e.dur * 1.3); env(g, t, .004, .16 * (e.vel || .4), 0, end);
      a.start(t); b.start(t); a.stop(end + .05); b.stop(end + .05); break;
    }
    case 'pad': {
      const g = ctx.createGain(); const end = t + e.dur;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.035, t + .08); g.gain.setValueAtTime(.035, end - .08); g.gain.linearRampToValueAtTime(0.0001, end);
      for (const m of e.tones) { const x = ctx.createOscillator(); x.type = 'sine'; x.frequency.value = midiToHz(m - 12); x.connect(g); x.start(t); x.stop(end + .02) }
      g.connect(o.music); break;
    }
    case 'bass': {
      const g = ctx.createGain(), x = ctx.createOscillator(), y = ctx.createOscillator(); x.type = 'sine'; y.type = 'triangle';
      x.frequency.value = midiToHz(e.midi); y.frequency.value = midiToHz(e.midi);
      const yg = ctx.createGain(); yg.gain.value = .3; y.connect(yg).connect(g); x.connect(g); g.connect(o.music);
      const end = t + e.dur; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.38, t + .01); g.gain.exponentialRampToValueAtTime(.12, t + e.dur * .6); g.gain.exponentialRampToValueAtTime(0.0001, end);
      x.start(t); y.start(t); x.stop(end + .02); y.stop(end + .02); break;
    }
    case 'kick': {
      const g = ctx.createGain(), x = ctx.createOscillator(); x.frequency.setValueAtTime(130, t); x.frequency.exponentialRampToValueAtTime(45, t + .12);
      g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .2); x.connect(g).connect(o.music); x.start(t); x.stop(t + .22); break;
    }
    case 'stomp': {
      const g = ctx.createGain(), x = ctx.createOscillator(); x.frequency.setValueAtTime(90, t); x.frequency.exponentialRampToValueAtTime(38, t + .18);
      g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .3); x.connect(g).connect(o.mel); x.start(t); x.stop(t + .32); break;
    }
    case 'snare': case 'clap': case 'hat': case 'click': case 'cheer': {
      const s = ctx.createBufferSource(); s.buffer = noise(ctx); const f = ctx.createBiquadFilter(); const g = ctx.createGain();
      let dur = .12, peak = .1, out = o.music;
      if (e.type === 'hat') { f.type = 'highpass'; f.frequency.value = 7000; dur = .04; peak = .05 * (e.vel || 1) }
      else if (e.type === 'snare') { f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .7; dur = .12; peak = .09 }
      else if (e.type === 'clap') { f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 1.2; dur = .16; peak = .5; out = o.mel }
      else if (e.type === 'cheer') { f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .5; dur = .35; peak = .12; out = o.mel }
      else { f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 4; dur = .05; peak = .35 * (e.vel || 1) }
      g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      if (e.type === 'clap') { g.gain.setValueAtTime(peak, t); g.gain.setValueAtTime(peak * .3, t + .012); g.gain.setValueAtTime(peak, t + .02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur) }
      s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + dur + .02); break;
    }
    case 'mel': {
      const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2200;
      const a = ctx.createOscillator(), b = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      a.type = 'triangle'; b.type = 'sine'; const hz = midiToHz(e.midi); a.frequency.value = hz; b.frequency.value = hz * 2;
      lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(hz * .006, t + Math.min(.35, e.dur));
      lfo.connect(lg); lg.connect(a.frequency); lg.connect(b.frequency);
      const bg = ctx.createGain(); bg.gain.value = .18; b.connect(bg).connect(f); a.connect(f); f.connect(g).connect(o.mel);
      const end = t + Math.max(.08, e.dur - .03);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.26, t + .02); g.gain.setValueAtTime(.26, Math.max(t + .03, end - .06)); g.gain.linearRampToValueAtTime(0.0001, end);
      [a, b, lfo].forEach(x => { x.start(t); x.stop(end + .03) }); break;
    }
  }
}

/* ---------- backing player (lookahead scheduler) ---------- */
export class Backing {
  constructor(ctx, out) { this.ctx = ctx; this.out = out; this.bus = null; this.timer = 0; this.guide = true; this.melGain = null }
  start(tl, from = 0) {
    this.stop(true);
    const ctx = this.ctx; const bus = this.bus = ctx.createGain(); bus.gain.value = 1; bus.connect(this.out);
    const mel = this.melGain = ctx.createGain(); mel.gain.value = this.guide ? 1 : 0; mel.connect(bus);
    this.buses = { music: bus, mel };
    this.tl = tl; this.t0 = ctx.currentTime + .12 - from; // song time 0 in context time
    let i = tl.events.findIndex(e => e.t >= from - 1e-6); if (i < 0) i = tl.events.length;
    const tick = () => {
      const horizon = ctx.currentTime + .3;
      while (i < tl.events.length && this.t0 + tl.events[i].t < horizon) {
        const e = tl.events[i++]; const at = this.t0 + e.t;
        if (at >= ctx.currentTime - .01) playEvent(ctx, bus, e, Math.max(at, ctx.currentTime), this.buses);
      }
    };
    tick(); this.timer = setInterval(tick, 25);
    return this.t0;
  }
  setGuide(on) { this.guide = on; if (this.melGain) this.melGain.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, .03) }
  stop(now) {
    clearInterval(this.timer); this.timer = 0;
    const b = this.bus; if (!b) return; this.bus = null;
    const t = this.ctx.currentTime; b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + (now ? .03 : .15));
    setTimeout(() => { try { b.disconnect() } catch (e) { } }, 3500);
  }
}

/* ---------- voice chain (one per singer) ---------- */
let IR = null;
function impulse(ctx) {
  if (IR && IR.sampleRate === ctx.sampleRate) return IR;
  const len = Math.floor(ctx.sampleRate * 1.6), b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) * (i < 200 ? i / 200 : 1) }
  return IR = b;
}
export class VoiceChain {
  constructor(ctx, out) {
    this.ctx = ctx;
    const hp = this.hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 110;
    const pres = ctx.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3000; pres.gain.value = 3; pres.Q.value = .8;
    this.vol = ctx.createGain(); this.vol.gain.value = 1;
    this.analyser = ctx.createAnalyser(); this.analyser.fftSize = 2048; this.analyser.smoothingTimeConstant = 0;
    this.dry = ctx.createGain();
    this.echoSend = ctx.createGain(); this.revSend = ctx.createGain();
    const d = this.delay = ctx.createDelay(1); d.delayTime.value = .23; const fb = this.fb = ctx.createGain(); fb.gain.value = .3;
    const dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 2800;
    this.echoSend.connect(d); d.connect(dl).connect(fb).connect(d);
    const conv = ctx.createConvolver(); conv.buffer = impulse(ctx); this.revSend.connect(conv);
    this.out = ctx.createGain(); this.dry.connect(this.out); dl.connect(this.out); conv.connect(this.out); this.out.connect(out);
    hp.connect(pres).connect(this.vol);
    this.vol.connect(this.dry); this.vol.connect(this.echoSend); this.vol.connect(this.revSend);
    hp.connect(this.analyser); // pitch/level before volume so the score doesn't depend on the speaker volume
    this.buf = new Float32Array(this.analyser.fftSize); this.src = null; this.muted = false;
    this.setEcho(.35); this.setVol(1);
  }
  attach(stream) {
    this.detach();
    this.src = this.ctx.createMediaStreamSource(stream); this.src.connect(this.hp);
  }
  detach() { if (this.src) { try { this.src.disconnect() } catch (e) { } this.src = null } }
  setVol(v) { this.volV = v; this.vol.gain.setTargetAtTime(this.muted ? 0 : v, this.ctx.currentTime, .02) }
  setMute(m) { this.muted = m; this.setVol(this.volV) }
  setEcho(e) {
    this.echoV = e; const t = this.ctx.currentTime;
    this.echoSend.gain.setTargetAtTime(e * .45, t, .03); this.revSend.gain.setTargetAtTime(e * .55, t, .03); this.fb.gain.setTargetAtTime(.12 + e * .3, t, .03);
  }
  read() { // -> {rms, hz}
    this.analyser.getFloatTimeDomainData(this.buf);
    let s = 0; for (let i = 0; i < this.buf.length; i++) s += this.buf[i] * this.buf[i];
    const rms = Math.sqrt(s / this.buf.length);
    const hz = rms > .006 ? yin(this.buf, this.ctx.sampleRate) : 0;
    return { rms, hz };
  }
}

/* ---------- pitch (YIN) ---------- */
const YB = { d: null };
export function yin(buf, sr, fmin = 75, fmax = 1100, Wmax = 768) {
  const W = Math.min(Wmax, buf.length >> 1), minT = Math.floor(sr / fmax), maxT = Math.min(Math.floor(sr / fmin), buf.length - W - 1), o = buf.length - W - maxT - 1; // analyse the NEWEST samples (less delay)
  if (!YB.d || YB.d.length < maxT + 2) YB.d = new Float32Array(maxT + 2);
  const d = YB.d; d[0] = 1; let run = 0;
  for (let t = 1; t <= maxT; t++) {
    let s = 0; for (let i = o; i < o + W; i++) { const x = buf[i] - buf[i + t]; s += x * x }
    run += s; d[t] = run ? s * t / run : 1;
  }
  let tau = -1;
  for (let t = minT; t <= maxT; t++) { if (d[t] < .15) { while (t + 1 <= maxT && d[t + 1] < d[t]) t++; tau = t; break } }
  if (tau < 0) { // fall back to the global minimum if it is clear enough
    let bi = minT; for (let t = minT; t <= maxT; t++) if (d[t] < d[bi]) bi = t;
    if (d[bi] < .3) tau = bi; else return 0;
  }
  const a = d[tau - 1] || d[tau], b = d[tau], c = d[tau + 1] || d[tau];
  const den = a - 2 * b + c; const shift = den ? (a - c) / (2 * den) : 0;
  return sr / (tau + shift);
}
