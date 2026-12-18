// Sing Along Karaoke — big screen (PC) + phone microphone (PeerJS / WebRTC audio). Voice goes only between the devices.
import { SONGS, VIDEO_SONGS } from './songs.js?v=4';
import { newFx, drawFairy, feedFx, burstIfPending, rr } from './fx.js?v=4';
import { buildTimeline, buildVideoTimeline, Backing, VoiceChain, hzToMidi } from './audio.js?v=4';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const VERSION = 'v2';
const PREFIX = 'yms-karaoke-v1-';
const params = new URLSearchParams(location.search);
const LS_LY = 'karaoke_userlyrics_v1';
const LS_S = 'karaoke_settings_v1', LS_CODE = 'karaoke_code_v1', LS_CUSTOM = 'karaoke_custom_v1';
const DEFAULTS = { guide: true, music: .8, mic: 1, echo: .35, tempo: 1, lat: .15, twOpt: 'video', vsync: 0 };
let settings = Object.assign({}, DEFAULTS, safeJSON(localStorage.getItem(LS_S)));
function safeJSON(s) { try { return s ? JSON.parse(s) : null } catch (e) { return null } }
function saveSettings() { localStorage.setItem(LS_S, JSON.stringify(settings)) }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmtT = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// Opus: mono, in-band FEC, no DTX (DTX can clip soft singing), decent bitrate.
function opusTune(sdp) {
  const m = /a=rtpmap:(\d+) opus\/48000/i.exec(sdp); if (!m) return sdp;
  const pt = m[1], re = new RegExp('a=fmtp:' + pt + ' (.*)');
  const extra = 'stereo=0;sprop-stereo=0;useinbandfec=1;usedtx=0;maxaveragebitrate=64000';
  return re.test(sdp) ? sdp.replace(re, (all, p) => 'a=fmtp:' + pt + ' ' + p.split(';').filter(x => !/^(stereo|sprop-stereo|useinbandfec|usedtx|maxaveragebitrate)=/.test(x.trim())).concat(extra.split(';')).join(';'))
    : sdp.replace(m[0], m[0] + '\r\na=fmtp:' + pt + ' ' + extra);
}

/* ---------------- routing ---------------- */
function show(id) { for (const s of $$('.screen')) s.classList.toggle('hidden', s.id !== id) }
$('#goBig').onclick = () => { history.replaceState(null, '', '?screen'); startBig(true) };
$('#goMic').onclick = () => { history.replaceState(null, '', '?mic'); startPhone() };

/* =====================================================================
   PHONE = MICROPHONE
   ===================================================================== */
const P = { peer: null, call: null, conn: null, stream: null, code: '', retryT: 0, lastPong: 0, hb: 0, live: false, wake: null, muted: false,
  key: sessionStorage.getItem('kara_mic_key') || Math.random().toString(36).slice(2, 10), songs: [], state: {}, slot: -1, ctx: null, an: null };
sessionStorage.setItem('kara_mic_key', P.key);
const MIC_OPTS = Object.assign({ clean: true, aec: false, echo: .35, vol: 1 }, safeJSON(localStorage.getItem('karaoke_mic_v1')));
function saveMicOpts() { localStorage.setItem('karaoke_mic_v1', JSON.stringify(MIC_OPTS)) }
function startPhone() {
  show('phone');
  const c = (params.get('mic') || '').replace(/\D/g, '').slice(0, 4);
  if (c) $('#pCode').value = c;
  $('#pCode').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4) });
  $('#pCode').addEventListener('keydown', e => { if (e.key === 'Enter') phoneGo() });
  $('#pStart').onclick = phoneGo;
  $('#optClean').checked = MIC_OPTS.clean; $('#optAec').checked = MIC_OPTS.aec;
  $('#optClean').onchange = e => { MIC_OPTS.clean = e.target.checked; saveMicOpts(); if (P.live) phoneNewMic() };
  $('#optAec').onchange = e => { MIC_OPTS.aec = e.target.checked; saveMicOpts(); if (P.live) phoneNewMic() };
  $('#pEcho').value = MIC_OPTS.echo; $('#pVol').value = MIC_OPTS.vol;
  $('#pEcho').oninput = e => { MIC_OPTS.echo = +e.target.value; saveMicOpts(); psend({ t: 'fx', echo: MIC_OPTS.echo }) };
  $('#pVol').oninput = e => { MIC_OPTS.vol = +e.target.value; saveMicOpts(); psend({ t: 'fx', vol: MIC_OPTS.vol }) };
  $('#pMute').onclick = phoneMute;
  $('#pStop').onclick = phoneStop;
  $('#pPlay').onclick = () => psend({ t: 'cmd', c: 'toggle' });
  $('#pPrev').onclick = () => psend({ t: 'cmd', c: 'restart' });
  $('#pNext').onclick = () => psend({ t: 'cmd', c: 'next' });
  $('#pBack').onclick = () => psend({ t: 'cmd', c: 'back' });
  $('#pSing').onclick = () => { const id = $('#pSong').value; if (id) psend({ t: 'cmd', c: 'pick', id }) };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && P.live) phoneResume() });
  window.KARA_PHONE = P; P.onData = onPhoneData;
  requestAnimationFrame(phoneMeter);
}
function pStatus(txt, cls) { const el = $('#pStatus'); el.textContent = txt; el.className = 'pStatus ' + cls }
function psend(o) { try { if (P.conn && P.conn.open) P.conn.send(o) } catch (e) { } }
function micConstraints() {
  return { audio: { echoCancellation: MIC_OPTS.aec, noiseSuppression: MIC_OPTS.clean, autoGainControl: false, channelCount: 1, sampleRate: { ideal: 48000 }, latency: { ideal: 0.01 } }, video: false };
}
async function phoneGo() {
  const code = $('#pCode').value.replace(/\D/g, '');
  if (code.length !== 4) { $('#pErr').textContent = 'Please type the 4-number code.'; return }
  $('#pErr').textContent = ''; P.code = code;
  try { if (!P.ctx) P.ctx = new (window.AudioContext || window.webkitAudioContext)(); P.ctx.resume() } catch (e) { } // create inside the tap (iPhone)
  try { P.stream = await navigator.mediaDevices.getUserMedia(micConstraints()) }
  catch (e) { $('#pErr').textContent = 'Microphone not allowed. iPhone: tap “aA” → Website Settings → Microphone → Allow, then try again. (' + e.name + ')'; return }
  phoneLevel();
  $('#pJoin').classList.add('hidden'); $('#pLive').classList.remove('hidden');
  P.live = true; wakeLock(); phonePeer();
}
function phoneLevel() {
  try {
    if (!P.ctx) P.ctx = new (window.AudioContext || window.webkitAudioContext)();
    P.ctx.resume && P.ctx.resume();
    if (P.srcNode) try { P.srcNode.disconnect() } catch (e) { }
    P.srcNode = P.ctx.createMediaStreamSource(P.stream);
    P.an = P.ctx.createAnalyser(); P.an.fftSize = 1024; P.srcNode.connect(P.an); P.abuf = new Float32Array(P.an.fftSize);
  } catch (e) { P.an = null }
}
function phoneMeter() {
  requestAnimationFrame(phoneMeter);
  if (!P.an || !P.live) return;
  P.an.getFloatTimeDomainData(P.abuf); let s = 0; for (const x of P.abuf) s += x * x;
  const db = 20 * Math.log10(Math.sqrt(s / P.abuf.length) + 1e-9); const lv = P.muted ? 0 : clamp((db + 58) / 46, 0, 1);
  P.level = (P.level || 0) * .6 + lv * .4;
  $('#pMeterFill').style.height = (P.level * 100).toFixed(1) + '%';
  $('#pMeter').classList.toggle('loud', P.level > .85);
}
async function phoneNewMic() {
  try {
    const st = await navigator.mediaDevices.getUserMedia(micConstraints());
    P.stream && P.stream.getTracks().forEach(t => t.stop()); P.stream = st; phoneLevel();
    st.getAudioTracks()[0].enabled = !P.muted;
    const sender = P.call && P.call.peerConnection && P.call.peerConnection.getSenders().find(s => s.track && s.track.kind === 'audio');
    if (sender) await sender.replaceTrack(st.getAudioTracks()[0]); else phoneCall();
  } catch (e) { pStatus('Could not restart the mic', 'bad') }
}
async function wakeLock() { try { if ('wakeLock' in navigator) P.wake = await navigator.wakeLock.request('screen') } catch (e) { } }
function phonePeer() {
  if (P.peer && !P.peer.destroyed) P.peer.destroy();
  pStatus('Connecting…', 'wait');
  if (typeof Peer === 'undefined') { pStatus('Could not load the pairing tool — check the internet and reload', 'bad'); return }
  const peer = P.peer = new Peer(PREFIX + 'mic-' + P.key + '-' + Math.random().toString(36).slice(2, 6), { debug: 1 });
  peer.on('open', () => phoneCall());
  peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => { try { peer.reconnect() } catch (e) { } }, 1500) });
  peer.on('error', e => {
    if (e.type === 'peer-unavailable') pStatus('Big screen ' + P.code + ' not found — check the code', 'bad');
    else pStatus('Connection problem — retrying…', 'bad');
    phoneRetry(3000);
  });
}
function phoneCall() {
  clearTimeout(P.retryT);
  if (!P.peer || P.peer.destroyed || !P.peer.open) { phonePeer(); return }
  try { P.call && P.call.close() } catch (e) { }
  try { P.conn && P.conn.close() } catch (e) { }
  const target = PREFIX + P.code;
  pStatus('Connecting to big screen ' + P.code + '…', 'wait');
  P.callAt = Date.now(); P.lastPong = 0;
  const call = P.call = P.peer.call(target, P.stream, { metadata: { role: 'mic', key: P.key }, sdpTransform: opusTune });
  if (!call) { phoneRetry(2000); return }
  call.on('close', () => { if (P.call === call && P.live) { pStatus('Lost the big screen — reconnecting…', 'bad'); phoneRetry(1500) } });
  call.on('error', () => phoneRetry(2000));
  const pc = call.peerConnection;
  if (pc) pc.addEventListener('iceconnectionstatechange', () => {
    const s = pc.iceConnectionState;
    if ((s === 'failed' || s === 'closed') && P.call === call) phoneRetry(1000);
    if ((s === 'connected' || s === 'completed') && P.call === call) pStatus('✅ Singing into big screen ' + P.code, 'ok');
  });
  const conn = P.conn = P.peer.connect(target, { reliable: true, metadata: { role: 'mic', key: P.key } });
  conn.on('open', () => { conn.send({ t: 'hello', key: P.key, echo: MIC_OPTS.echo, vol: MIC_OPTS.vol, muted: P.muted }); P.lastPong = Date.now() });
  conn.on('data', onPhoneData);
  clearInterval(P.hb);
  P.hb = setInterval(() => {
    if (!P.live) return;
    psend({ t: 'ping', at: Date.now() });
    if (!P.lastPong && P.callAt && Date.now() - P.callAt > 15000 && !(P.conn && P.conn.open)) { P.callAt = 0; phoneRetry(0); return }
    if (P.lastPong && Date.now() - P.lastPong > 7000) { P.lastPong = 0; pStatus('Lost the big screen — reconnecting…', 'bad'); phoneRetry(500) }
  }, 2000);
}
function onPhoneData(d) {
  if (!d) return;
  P.lastPong = Date.now();
  if (d.t === 'welcome') { P.slot = d.slot; const b = $('#pBadge'); b.textContent = '🎤 ' + d.name; b.className = 'pBadge s' + d.slot; pStatus('✅ Connected to big screen ' + P.code, 'ok') }
  if (d.t === 'pong') { if (!/Singing/.test($('#pStatus').textContent)) pStatus('✅ Connected to big screen ' + P.code, 'ok') }
  if (d.t === 'full') { pStatus('Big screen already has 2 singers', 'bad') }
  if (d.t === 'songs') {
    P.songs = d.list; const sel = $('#pSong'); const cur = sel.value;
    sel.innerHTML = d.list.map(s => `<option value="${esc(s.id)}">${esc(s.emoji + ' ' + s.title)}</option>`).join('');
    if (cur && d.list.some(s => s.id === cur)) sel.value = cur;
  }
  if (d.t === 'state') {
    P.state = d;
    $('#pPlay').textContent = d.mode === 'sing' ? '⏸ Pause' : '▶ Play';
    $('#pNow').textContent = d.title ? (d.mode === 'results' ? '🏆 ' : d.mode === 'sing' ? '🎵 ' : d.mode === 'paused' ? '⏸ ' : '') + d.title : 'Pick a song 👇';
    $('#pLine').textContent = d.line || (d.mode === 'results' && d.score != null ? '⭐ Your score: ' + d.score : '');
    $('#pNextLine').textContent = d.next || '';
    if (d.song) $('#pSong').value = d.song;
  }
}
function phoneRetry(ms) {
  clearTimeout(P.retryT); if (!P.live) return;
  P.retryT = setTimeout(() => {
    if (!P.peer || P.peer.destroyed) phonePeer();
    else if (P.peer.disconnected) { try { P.peer.reconnect() } catch (e) { phonePeer() } setTimeout(phoneCall, 1500) }
    else phoneCall();
  }, ms);
}
function phoneMute() {
  P.muted = !P.muted;
  P.stream && P.stream.getAudioTracks().forEach(t => t.enabled = !P.muted);
  $('#pMute').textContent = P.muted ? '🔇 Muted — tap to sing' : '🎤 Mute';
  $('#pMute').classList.toggle('on', P.muted);
  psend({ t: 'mute', on: P.muted });
}
async function phoneResume() {
  wakeLock(); if (P.ctx && P.ctx.state !== 'running') P.ctx.resume().catch(() => { });
  const tr = P.stream && P.stream.getAudioTracks()[0];
  if (!tr || tr.readyState === 'ended') { await phoneNewMic(); phoneCall() }
  else if (!P.conn || !P.conn.open) phoneCall();
}
function phoneStop() {
  P.live = false; clearTimeout(P.retryT); clearInterval(P.hb);
  try { P.call && P.call.close() } catch (e) { }
  try { P.peer && P.peer.destroy() } catch (e) { }
  P.stream && P.stream.getTracks().forEach(t => t.stop());
  try { P.wake && P.wake.release() } catch (e) { }
  $('#pLive').classList.add('hidden'); $('#pJoin').classList.remove('hidden');
}

/* =====================================================================
   BIG SCREEN
   ===================================================================== */
const COLORS = ['#FF5FA2', '#33B5FF'];
const S = {
  peer: null, code: '', idTries: 0, ctx: null, master: null, music: null, voiceBus: null, backing: null,
  singers: [newSinger(0), newSinger(1)], conns: new Set(),
  view: 'list', song: null, tl: null, playing: false, pos: 0, t0: 0, audioEl: null, ended: false, lineIdx: -1, lastSent: '',
  custom: [], lastFitKey: '', opt: {}, vopt: null, yt: null, ytOK: false, ytWant: '', ytLoaded: '', vtoken: 0, vdur: 0, lyIdx: 0, lyKey: '',
};
function newSinger(i) { return { i, name: 'Singer ' + (i + 1), color: COLORS[i], key: null, call: null, conn: null, stream: null, el: null, chain: null, live: false, muted: false, lastSeen: 0, level: 0, hz: 0, midi: null, floor: .004, trail: [], fx: newFx(), rd: null, pitched: false, loud: false, sc: null, local: false } }
window.KARA = S;

let bigStarted = false;
function startBig(fromClick) {
  show('big');
  if (bigStarted) return; bigStarted = true;
  initAudio(fromClick);
  S.custom = safeJSON(localStorage.getItem(LS_CUSTOM)) || [];
  $('#shortUrl').textContent = (location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, '');
  bindBig();
  S.code = (params.get('code') || '').replace(/\D/g, '').slice(0, 4) || localStorage.getItem(LS_CODE) || rand4();
  screenPeer();
  renderList();
  applySettingsUI();
  requestAnimationFrame(loop);
  setInterval(() => pump(performance.now()), 16); // keeps the pitch tracker fed even if a frame is dropped
  setInterval(watchdog, 1000);
  window.addEventListener('resize', () => { S.lastFitKey = ''; fitAll() });
}
function rand4() { return String(1000 + Math.floor(Math.random() * 9000)) }
function initAudio(fromClick) {
  const ctx = S.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 4; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .15;
  S.master = ctx.createGain(); S.master.connect(lim).connect(ctx.destination);
  S.music = ctx.createGain(); S.music.gain.value = settings.music; S.music.connect(S.master);
  const vlim = ctx.createDynamicsCompressor(); vlim.threshold.value = -14; vlim.ratio.value = 8; vlim.attack.value = .002; vlim.release.value = .1;
  S.voiceBus = ctx.createGain(); S.voiceBus.gain.value = 1.6; S.voiceBus.connect(vlim).connect(S.master);
  S.backing = new Backing(ctx, S.music); S.backing.guide = settings.guide;
  S.singers.forEach(s => { s.chain = new VoiceChain(ctx, S.voiceBus); s.chain.setEcho(settings.echo); s.chain.setVol(settings.mic) });
  const unlock = () => { if (ctx.state !== 'running') ctx.resume().then(updUnlock).catch(() => { }); };
  document.addEventListener('pointerdown', unlock, true); document.addEventListener('keydown', unlock, true);
  ctx.onstatechange = updUnlock; setTimeout(updUnlock, 400);
}
function updUnlock() { $('#unlock').classList.toggle('hidden', !S.ctx || S.ctx.state === 'running') }

function bindBig() {
  $('#useLocal').onclick = useLocalMic;
  $('#newCode').onclick = () => { S.code = rand4(); localStorage.setItem(LS_CODE, S.code); S.idTries = 0; screenPeer() };
  $('#btnMake').onclick = () => openMaker();
  $('#btnImport').onclick = () => $('#importFile').click();
  $('#importFile').onchange = importSong;
  $('#btnBack').onclick = backToList;
  $('#btnPlay').onclick = togglePlay;
  $('#btnRestart').onclick = () => playSong(S.song, 0);
  $('#btnNext').onclick = nextSong;
  $('#btnGuide').onclick = () => { settings.guide = !settings.guide; saveSettings(); S.backing.setGuide(settings.guide); applySettingsUI() };
  $('#btnFull').onclick = toggleFull; $('#btnFull2').onclick = toggleFull;
  $('#rMusic').oninput = e => { settings.music = +e.target.value; S.music.gain.setTargetAtTime(settings.music, S.ctx.currentTime, .03); saveSettings() };
  $('#rMic').oninput = e => { settings.mic = +e.target.value; S.singers.forEach(s => s.chain.setVol(settings.mic * (s.vol || 1))); saveSettings() };
  $('#rEcho').oninput = e => { settings.echo = +e.target.value; S.singers.forEach(s => s.chain.setEcho(settings.echo)); saveSettings() };
  $('#selTempo').onchange = e => { settings.tempo = +e.target.value; saveSettings(); renderList() };
  $('#chkGuide').onchange = e => { settings.guide = e.target.checked; saveSettings(); S.backing.setGuide(settings.guide); applySettingsUI() };
  $('#resAgain').onclick = () => playSong(S.song, 0);
  $('#resList').onclick = backToList;
  bindVideoUI();
  $('#resNext').onclick = nextSong;
  document.addEventListener('keydown', onKey);
  bindMaker();
}
function applySettingsUI() {
  $('#rMusic').value = settings.music; $('#rMic').value = settings.mic; $('#rEcho').value = settings.echo;
  $('#selTempo').value = String(settings.tempo); $('#chkGuide').checked = settings.guide;
  $('#btnGuide').classList.toggle('off', !settings.guide); $('#btnGuide').title = settings.guide ? 'Melody guide ON (G)' : 'Melody guide OFF (G)';
  $('#btnGuide .lbl').textContent = settings.guide ? 'Guide on' : 'Guide off';
}
function onKey(e) {
  if (S.view === 'make') return makerKey(e);
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (S.view === 'sing') {
    if (S.tl && S.tl.vidOnly && userLyrics(S.song).length) {
      if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); lyStep(1); return }
      if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); lyStep(-1); return }
      if (e.key === 'Home') { e.preventDefault(); lyStep(-9999); return }
    }
    if (e.key === '[' || e.key === ']') { settings.vsync = Math.round(((settings.vsync || 0) + (e.key === ']' ? .05 : -.05)) * 100) / 100; saveSettings(); $('#timeTxt').title = 'video sync ' + settings.vsync }
    if (e.code === 'Space') { e.preventDefault(); togglePlay() }
    else if (e.key === 'Escape' && !document.fullscreenElement) backToList();
    else if (e.key === 'r' || e.key === 'R') playSong(S.song, 0);
    else if (e.key === 'n' || e.key === 'N') nextSong();
    else if (e.key === 'g' || e.key === 'G') $('#btnGuide').click();
  }
  if (e.key === 'f' || e.key === 'F') toggleFull();
}
function toggleFull() { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); else document.documentElement.requestFullscreen().catch(() => { }) }

/* ---------- pairing (big screen) ---------- */
function conn(txt, cls) { const el = $('#conn'); el.textContent = txt; el.className = 'conn ' + cls }
function pairStat(txt) { $('#pairStat').textContent = txt }
function screenPeer() {
  if (S.peer && !S.peer.destroyed) S.peer.destroy();
  $$('.codeBig').forEach(el => el.textContent = S.code);
  drawQR();
  pairStat('Connecting to the pairing server…');
  if (typeof Peer === 'undefined') { pairStat('Could not load the pairing tool — check the internet, then press Ctrl+F5.'); conn('🔴 No internet?', 'bad'); return }
  const peer = S.peer = new Peer(PREFIX + S.code, { debug: 1 });
  peer.on('open', () => { localStorage.setItem(LS_CODE, S.code); S.idTries = 0; pairStat('Ready ✔ Waiting for a phone…'); updConn() });
  peer.on('disconnected', () => { setTimeout(() => { if (!peer.destroyed && peer.disconnected) { try { peer.reconnect() } catch (e) { } } }, 1500) });
  peer.on('error', e => {
    if (e.type === 'unavailable-id') { S.idTries++; if (S.idTries >= 3) { S.code = rand4(); S.idTries = 0 } peer.destroy(); setTimeout(screenPeer, 2500); return }
    if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) {
      conn('🔴 Pairing server offline — retrying…', 'bad'); pairStat('Pairing server not reachable — retrying…');
      setTimeout(() => { if (peer.destroyed || peer.disconnected) screenPeer() }, 4000);
    }
  });
  peer.on('call', call => {
    const key = (call.metadata && call.metadata.key) || call.peer;
    const s = slotFor(key);
    S.lastCallAt = Date.now(); S.callsSeen = (S.callsSeen || 0) + 1;
    if (!s) { try { call.close() } catch (e) { } return }
    if (s.call && s.call !== call) { try { s.call.close() } catch (e) { } }
    s.key = key; s.call = call; s.local = false; s.lastSeen = Date.now();
    call.answer(undefined, { sdpTransform: opusTune });
    call.on('stream', st => { if (s.call === call) attachVoice(s, st) });
    call.on('close', () => { if (s.call === call) singerLost(s) });
    const pc = call.peerConnection;
    if (pc) pc.addEventListener('iceconnectionstatechange', () => {
      const st = pc.iceConnectionState; if (s.call !== call) return;
      if (st === 'failed' || st === 'closed') singerLost(s);
      if (st === 'connected' || st === 'completed') { lowLatency(pc); s.live = true; updConn() }
    });
    updConn();
  });
  peer.on('connection', c => {
    const key = (c.metadata && c.metadata.key) || c.peer;
    c.on('open', () => {
      const s = slotFor(key);
      if (!s) { c.send({ t: 'full' }); setTimeout(() => c.close(), 500); return }
      if (s.conn && s.conn !== c) { try { s.conn.close() } catch (e) { } }
      s.key = key; s.conn = c; s.lastSeen = Date.now(); S.conns.add(c);
      c.send({ t: 'welcome', slot: s.i, name: s.name, color: s.color });
      c.send({ t: 'songs', list: songList().map(x => ({ id: x.id, title: x.title, emoji: x.emoji })) });
      S.lastSent = ''; sendState(true); updConn();
    });
    c.on('data', d => onScreenData(key, c, d));
    c.on('close', () => S.conns.delete(c));
  });
}
function slotFor(key) {
  let s = S.singers.find(x => x.key === key); if (s) return s;
  s = S.singers.find(x => !x.key) || S.singers.find(x => !x.local && Date.now() - x.lastSeen > 12000 && !x.live);
  if (s) { s.key = key; s.sc = s.sc || null }
  return s;
}
function lowLatency(pc) {
  try { pc.getReceivers().forEach(r => { if (r.track && r.track.kind === 'audio') { if ('jitterBufferTarget' in r) r.jitterBufferTarget = 0; if ('playoutDelayHint' in r) r.playoutDelayHint = 0 } }) } catch (e) { }
}
function onScreenData(key, c, d) {
  if (!d) return;
  const s = S.singers.find(x => x.key === key); if (s) s.lastSeen = Date.now();
  if (d.t === 'ping') c.send({ t: 'pong' });
  if (d.t === 'hello' && s) { if (d.echo != null) s.chain.setEcho(d.echo); if (d.vol != null) { s.vol = d.vol; s.chain.setVol(settings.mic * d.vol) } s.muted = !!d.muted; s.chain.setMute(s.muted) }
  if (d.t === 'fx' && s) { if (d.echo != null) s.chain.setEcho(d.echo); if (d.vol != null) { s.vol = d.vol; s.chain.setVol(settings.mic * d.vol) } }
  if (d.t === 'mute' && s) { s.muted = !!d.on; s.chain.setMute(s.muted); updConn() }
  if (d.t === 'cmd') {
    if (S.ctx.state !== 'running') S.ctx.resume().catch(() => { });
    if (d.c === 'toggle') { if (S.view === 'sing') togglePlay(); else if (S.view === 'list') playSong(S.song || songList()[0], 0) }
    if (d.c === 'restart' && S.song) playSong(S.song, 0);
    if (d.c === 'next') nextSong();
    if (d.c === 'back') backToList();
    if (d.c === 'pick') { const sg = songList().find(x => x.id === d.id); if (sg) playSong(sg, 0) }
  }
}
function attachVoice(s, st) {
  s.stream = st;
  // Chrome only feeds a remote WebRTC stream into Web Audio if it is also attached to a media element (kept muted; sound goes through Web Audio).
  if (!s.el) { s.el = new Audio(); s.el.muted = true; s.el.autoplay = true; s.el.setAttribute('playsinline', '') }
  s.el.srcObject = st; s.el.play().catch(() => { });
  s.chain.attach(st); s.lastSeen = Date.now();
  const pc = s.call && s.call.peerConnection;
  if (pc && /connected|completed/.test(pc.iceConnectionState)) s.live = true; // otherwise the ICE 'connected' event sets it
  $('#pair').classList.add('small');
  updConn();
}
function singerLost(s) { if (s.local) return; s.live = false; updConn() }
async function useLocalMic() {
  let s = S.singers.find(x => x.local) || S.singers.find(x => !x.key) || S.singers.find(x => !x.live);
  if (!s) return;
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false }, video: false });
    s.key = 'local'; s.local = true; s.stream = st; s.chain.attach(st); s.live = true; s.lastSeen = Date.now();
    s.vol = 0; s.chain.setVol(0); // local mic: no speaker monitoring by default (avoids howling with the room speakers)
    s.localMonitor = false; $('#pair').classList.add('small'); updConn();
  } catch (e) { pairStat('No microphone on this computer (' + e.name + '). Use a phone.') }
}
function updConn() {
  const live = S.singers.filter(s => s.live);
  if (live.length) conn('🟢 ' + live.map(s => s.name + (s.local ? ' (PC mic)' : '') + (s.muted ? ' 🔇' : '')).join(' + ') + ' · code ' + S.code, 'ok');
  else if (S.singers.some(s => s.key && !s.local)) conn('🟡 Phone connecting… · code ' + S.code, 'wait');
  else conn('⏳ Waiting for a phone · code ' + S.code, 'wait');
  $('#pairStat').textContent = live.length ? (live.length < 2 ? 'Singer 2? Open the same page on another phone.' : 'Two singers connected! 🎤🎤') : (S.peer && S.peer.open ? 'Ready ✔ Waiting for a phone…' : $('#pairStat').textContent);
  for (const s of S.singers) {
    const chip = $('#chip' + s.i); chip.classList.toggle('on', s.live); chip.classList.toggle('muted', s.muted);
    chip.querySelector('.nm').textContent = s.name + (s.local ? ' 💻' : '');
  }
}
function drawQR() {
  const url = location.origin + location.pathname + '?mic=' + S.code;
  try { const q = qrcode(0, 'M'); q.addData(url); q.make(); $('#qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }) }
  catch (e) { $('#qr').textContent = '' }
}
function watchdog() {
  for (const s of S.singers) {
    if (s.local || !s.key) continue;
    if (s.live && s.conn && !s.conn.open && Date.now() - s.lastSeen > 9000) singerLost(s);
  }
  sendState();
}
function broadcast(o) { for (const c of S.conns) { try { if (c.open) c.send(o) } catch (e) { } } }
function sendState(force) {
  const l = S.tl && S.tl.lines[S.lineIdx], n = S.tl && S.tl.lines[S.lineIdx + 1];
  const mode = S.view === 'sing' ? (S.ended ? 'results' : S.playing ? 'sing' : 'paused') : 'list';
  const st = { t: 'state', mode, song: S.song && S.song.id, title: S.song && S.view !== 'list' ? S.song.title : '', line: mode === 'sing' || mode === 'paused' ? lineText(l) : '', next: mode === 'sing' || mode === 'paused' ? lineText(n) : '', score: S.bestScore };
  const k = JSON.stringify(st); if (!force && k === S.lastSent) return; S.lastSent = k; broadcast(st);
}

/* ---------- songs ---------- */
function songList() { const all = [...SONGS, ...VIDEO_SONGS, ...S.custom.map(c => ({ ...c, emoji: c.emoji || '🎵', custom: true }))]; return [...all.filter(s => s.group), ...all.filter(s => !s.group)] } // grouped songs (Christmas) first
function curOpt(song) {
  if (!song.options) return null;
  const id = S.opt[song.id] || (song.id === 'twinkle' ? settings.twOpt : null);
  return song.options.find(o => o.id === id) || song.options[0];
}
function timelineFor(song) {
  if (song.vidSong) return { song, lines: [], notes: [], events: [], chords: [], dur: song.endAt || S.vdur || 180, endAt: song.endAt || 0, builtin: false, vid: true, vidOnly: true, range: [55, 79] };
  const op = curOpt(song);
  if (op && op.vid) return buildVideoTimeline(song, S.vdur || song.vsync.dur);
  if (!song.custom) return buildTimeline(song, settings.tempo);
  const lines = song.lines.map((l, i) => ({ t0: l.words[0].t, t1: l.t1, first: i === 0 || l.words[0].t - song.lines[i - 1].t1 > 2.5,
    syl: l.words.map((w, j) => ({ txt: w.w, join: '', t0: w.t, t1: j + 1 < l.words.length ? l.words[j + 1].t : l.t1, midi: null, kind: 'sing', notes: [{ t0: w.t, t1: j + 1 < l.words.length ? l.words[j + 1].t : l.t1, midi: null }] })) }));
  lines.forEach((l, i) => { const gap = l.t0 - (i ? lines[i - 1].t1 : 0); l.count = l.first && gap >= 1.9 ? 3 : 0; l.countBeat = Math.min(.7, gap / 3.2) });
  return { song, lines, notes: [], events: [], dur: song.dur || (lines.length ? lines[lines.length - 1].t1 + 2 : 10), builtin: false, range: [55, 79] };
}
function renderList() {
  const list = songList();
  // order: Christmas (or any other group) section first, then everything else
  const groups = [...new Set(list.filter(s => s.group).map(s => s.group))];
  const ordered = [];
  for (const g of groups) { ordered.push({ head: g }); list.filter(s => s.group === g).forEach(s => ordered.push(s)) }
  if (groups.length) ordered.push({ head: '🎵 All songs' });
  list.filter(s => !s.group).forEach(s => ordered.push(s));
  $('#songGrid').innerHTML = ordered.map(s => {
    if (s.head) return `<div class="songHead">${s.head === 'Christmas' ? '🎄 Christmas 🎄' : esc(s.head)}</div>`;
    const tl = s.custom || s.vidSong ? null : buildTimeline(s, settings.tempo);
    const d = s.custom ? s.dur : tl && tl.dur;
    const sub = s.vidSong ? `<div class="sDur sVid">🎬 Sing along with the video</div>` : `<div class="sDur">${fmtT(d || 0)}${s.custom ? ' · my song' : ''}${s.options ? ' · 🎬 video' : ''}</div>`;
    return `<div class="songCard${s.custom ? ' custom' : ''}${s.vidSong ? ' vidCard' : ''}" data-id="${esc(s.id)}" tabindex="0">
      <div class="sEmo">${esc(s.emoji)}</div><div class="sTitle"><span>${esc(s.title)}</span></div>${s.artist ? `<div class="sArt">${esc(s.artist)}</div>` : ''}${sub}
      ${s.custom ? `<div class="sTools"><button data-act="edit" title="Edit timing">✏️</button><button data-act="export" title="Export JSON">⬇️</button><button data-act="del" title="Delete">🗑️</button></div>` : ''}</div>`;
  }).join('');
  $$('.songCard').forEach(el => {
    el.onclick = e => {
      const act = e.target.closest('[data-act]'); const s = songList().find(x => x.id === el.dataset.id);
      if (act) { e.stopPropagation(); if (act.dataset.act === 'del') deleteCustom(s); if (act.dataset.act === 'export') exportSong(s); if (act.dataset.act === 'edit') openMaker(s); return }
      playSong(s, 0);
    };
    el.onkeydown = e => { if (e.key === 'Enter') el.click() };
  });
  broadcast({ t: 'songs', list: list.map(x => ({ id: x.id, title: x.title, emoji: x.emoji })) });
  requestAnimationFrame(() => $$('.sTitle span').forEach(sp => fitText(sp, sp.parentElement, Math.min(30, sp.parentElement.clientWidth / 8), 11)));
}
function backToList() {
  stopPlayback(); S.vtoken++; S.view = 'list'; S.ended = false;
  $('#listView').classList.remove('hidden'); $('#singView').classList.add('hidden'); $('#makeView').classList.add('hidden'); $('#results').classList.add('hidden');
  confettiStop(); sendState(true);
  requestAnimationFrame(() => $$('.sTitle span').forEach(sp => fitText(sp, sp.parentElement, Math.min(30, sp.parentElement.clientWidth / 8), 11)));
}
function nextSong() {
  const list = songList(); if (!list.length) return;
  const i = S.song ? list.findIndex(x => x.id === S.song.id) : -1;
  playSong(list[(i + 1) % list.length], 0);
}

/* ---------- playback ---------- */
async function playSong(song, from = 0) {
  if (!song) return;
  if (S.ctx.state !== 'running') { try { await S.ctx.resume() } catch (e) { } }
  stopPlayback();
  S.song = song; S.tl = timelineFor(song); S.view = 'sing'; S.ended = false; S.lineIdx = -1; S.lastFitKey = ''; S.bestScore = null;
  $('#listView').classList.add('hidden'); $('#makeView').classList.add('hidden'); $('#singView').classList.remove('hidden'); $('#results').classList.add('hidden');
  confettiStop();
  S.vopt = curOpt(song); const useVid = !!(S.vopt && S.vopt.vid); S.vtoken++; S.lyIdx = 0; S.lyKey = '';
  $('#sTitleTxt').textContent = song.emoji + ' ' + song.title;
  $('#btnGuide').classList.toggle('hidden', !S.tl.builtin || useVid);
  if (!S.tl.vidOnly) { document.querySelector('.lyrics').classList.remove('hasNav'); $('#lyPrev').classList.add('hidden'); $('#lyNext').classList.add('hidden') }
  $('#singView').classList.toggle('vid', useVid); $('#singView').classList.toggle('vo', !!S.tl.vidOnly); $('#vidBox').classList.toggle('hidden', !useVid);
  if (from === 0) S.singers.forEach(s => { s.sc = newScore(); s.trail = []; s.fx = newFx() });
  if (useVid) { S.vdur = 0; renderTabs(); startVideo(S.vopt.vid) }
  else if (S.tl.builtin) { S.t0 = S.backing.start(S.tl, from) }
  else {
    const blob = await getAudio(song.audioKey);
    if (!blob) { alert('The music file for this song is not on this computer. Edit the song and choose the file again.'); backToList(); return }
    if (!S.audioEl) { S.audioEl = new Audio(); S.audioEl.preload = 'auto'; S.elSrc = S.ctx.createMediaElementSource(S.audioEl); S.elSrc.connect(S.music) }
    if (S.audioURL) URL.revokeObjectURL(S.audioURL);
    S.audioURL = URL.createObjectURL(blob); S.audioEl.src = S.audioURL; S.audioEl.currentTime = from;
    S.audioEl.onended = () => finishSong();
    try { await S.audioEl.play() } catch (e) { }
  }
  S.playing = !useVid; updPlayBtn(); fitAll(true); sendState(true);
}
function stopPlayback() {
  if (S.backing) S.backing.stop();
  if (S.yt && S.ytOK && S.vopt && S.vopt.vid) { try { S.yt.pauseVideo() } catch (e) { } }
  if (S.audioEl) { try { S.audioEl.pause() } catch (e) { } }
  S.playing = false;
}
function songTime() {
  if (!S.tl) return 0;
  if (S.tl.vid) { // YouTube's getCurrentTime() moves in coarse steps (stutter): ride a local clock that is re-aligned to it (follows the newest reading, ignores stale ones)
    try {
      if (!(S.yt && S.ytOK)) return 0;
      const raw = S.yt.getCurrentTime() + (settings.vsync || 0);
      if (!S.playing) { S.vclk = null; return raw }
      const pn = performance.now() / 1000, c = S.vclk;
      if (!c) S.vclk = { off: raw - pn, pn };
      else { const cand = raw - pn, dt = Math.min(.1, pn - c.pn), d = cand - c.off; c.pn = pn; if (Math.abs(d) > .6) c.off = cand; else if (d > 0) c.off += d * .5; else c.off += d * (1 - Math.exp(-dt / 3)) }
      return S.vclk.off + pn;
    } catch (e) { return 0 }
  }
  if (!S.playing) return S.pos;
  if (S.tl.builtin) return S.ctx.currentTime - S.t0 - (S.ctx.outputLatency || S.ctx.baseLatency || 0);
  return S.audioEl ? S.audioEl.currentTime : 0;
}
function togglePlay() {
  if (S.view !== 'sing') return;
  if (S.ended) { playSong(S.song, 0); return }
  if (S.tl.vid) { try { if (S.playing) S.yt.pauseVideo(); else S.yt.playVideo() } catch (e) { } return }
  if (S.playing) {
    S.pos = songTime(); stopPlayback();
  } else {
    if (S.ctx.state !== 'running') S.ctx.resume().catch(() => { });
    if (S.tl.builtin) S.t0 = S.backing.start(S.tl, Math.max(0, S.pos));
    else S.audioEl.play().catch(() => { });
    S.playing = true;
  }
  updPlayBtn(); sendState(true);
}
function updPlayBtn() { $('#btnPlay').innerHTML = S.playing ? '⏸<span class="lbl">Pause</span>' : '▶<span class="lbl">Play</span>' }

/* ---------- YouTube sing-along videos (standard IFrame Player API; nothing is hosted or copied here) ---------- */
let ytPromise = null;
function loadYT() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytPromise) return ytPromise;
  ytPromise = new Promise((res, rej) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { try { prev && prev() } catch (e) { } res() };
    const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
    sc.onerror = () => { ytPromise = null; rej(new Error('YouTube script blocked')) };
    document.head.appendChild(sc);
    setTimeout(() => { if (!(window.YT && window.YT.Player)) { ytPromise = null; rej(new Error('YouTube timeout')) } }, 12000);
  });
  return ytPromise;
}
function ytMsg(html) { const el = $('#ytMsg'); if (!html) { el.classList.add('hidden'); el.innerHTML = ''; return } el.innerHTML = html; el.classList.remove('hidden') }
async function startVideo(id) {
  const token = S.vtoken; S.ytWant = id; ytMsg('⏳ Loading the video…');
  try { await loadYT() } catch (e) { if (token === S.vtoken) vidFail('net'); return }
  if (token !== S.vtoken) return;
  if (S.yt && S.ytOK) {
    if (S.ytLoaded === id) { try { S.yt.seekTo(0, true); S.yt.playVideo() } catch (e) { } } else { S.ytLoaded = id; S.yt.loadVideoById(id, 0) }
    armHint(token); return;
  }
  if (S.yt) { armHint(token); return } // created, waiting for onReady (it loads S.ytWant)
  S.ytLoaded = id;
  S.yt = new window.YT.Player('ytPlayer', { videoId: id, width: '100%', height: '100%',
    playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1, hl: 'en', origin: location.origin },
    events: { onReady: e => { S.ytOK = true; if (S.ytLoaded !== S.ytWant) { S.ytLoaded = S.ytWant; e.target.loadVideoById(S.ytWant, 0) } else e.target.playVideo() }, onStateChange: onYT, onError: onYTErr } });
  armHint(token);
}
function armHint(token) { // if the browser blocks autoplay, tell the teacher to press play on the video
  setTimeout(() => { if (token === S.vtoken && S.view === 'sing' && S.tl && S.tl.vid && !S.playing && !S.ended && !$('#ytMsg').querySelector('a')) ytMsg('▶ Press play on the video to start') }, 4500);
}
function onYT(e) {
  if (!S.song || !S.vopt || !S.vopt.vid || S.view !== 'sing') return;
  const st = e.data;
  if (st === 1) {
    S.playing = true; S.ended = false; ytMsg('');
    try { const a = document.activeElement; if (a && a.tagName === 'IFRAME') { window.focus(); a.blur() } } catch (er) { }
    try { const d = S.yt.getDuration(), ex = S.song && S.song.vsync ? S.song.vsync.dur : 0; if (d > 1 && d > ex * .6) { S.vdur = d; if (S.tl && S.tl.vid && !S.tl.endAt) S.tl.dur = d } } catch (er) { } // (a short pre-roll ad reports its own tiny duration: ignore it)
    updPlayBtn(); sendState(true);
  } else if (st === 2) { S.playing = false; updPlayBtn(); sendState(true) }
  else if (st === 0) finishSong();
}
function onYTErr(e) { vidFail(e.data) }
function vidFail(code) {
  const sg = S.song; if (!sg) return;
  const synth = sg.options && sg.options.find(o => !o.vid);
  if (synth) { S.opt[sg.id] = synth.id; playSong(sg, 0); return } // fallback for this visit only
  const id = S.vopt && S.vopt.vid;
  const why = code === 'net' ? "Can't reach YouTube. Check the internet, then press ⏮ Restart." : (code === 101 || code === 150) ? "This video can't be played inside other websites." : "This video can't be played right now.";
  ytMsg(`<div>${esc(why)}</div>${id ? `<a href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">Open it on YouTube ↗</a>` : ''}`);
}
function renderTabs() {
  const sg = S.song, opts = sg.options || [], tabs = $('#vidTabs'); let h = '';
  if (opts.length > 1) h += opts.map(o => `<button class="vtab${o === S.vopt ? ' on' : ''}" data-o="${esc(o.id)}" title="${esc(o.label)}">${esc(o.short)}</button>`).join('');
  if (S.tl.vidOnly) {
    h += `<button class="vtab ly" data-act="ly" title="Paste lyrics (kept only in this browser)">📝 My lyrics</button>`;
    if (userLyrics(sg).length) h += `<button class="vtab" data-act="prev" title="Previous line (←)">◀</button><button class="vtab" data-act="next" title="Next line (→)">▶</button>`;
  }
  tabs.innerHTML = h;
}
function bindVideoUI() {
  $('#vidTabs').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; b.blur();
    if (b.dataset.o) { const sg = S.song; S.opt[sg.id] = b.dataset.o; if (sg.id === 'twinkle') { settings.twOpt = b.dataset.o; saveSettings() } playSong(sg, 0) }
    else if (b.dataset.act === 'ly') openLyDlg();
    else if (b.dataset.act === 'next') lyStep(1);
    else if (b.dataset.act === 'prev') lyStep(-1);
  };
  $('#lyPrev').onclick = () => lyStep(-1); $('#lyNext').onclick = () => lyStep(1);
  const tapStep = () => { if (S.view === 'sing' && S.tl && S.tl.vidOnly && userLyrics(S.song).length) lyStep(1) };
  $('#curBox').addEventListener('click', tapStep); $('#nextBox').addEventListener('click', tapStep); // tap the lyrics = next line
  // clicking inside the YouTube iframe steals the keyboard: take it back so ← → keep stepping the lyrics
  window.addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (a && a.tagName === 'IFRAME') { try { window.focus(); a.blur() } catch (e) { } } }, 40));
  $('#lyClose').onclick = () => $('#lyDlg').classList.add('hidden');
  $('#lySave').onclick = () => { setUserLyrics(S.song, $('#lyText').value); $('#lyDlg').classList.add('hidden'); S.lyIdx = 0; S.lyKey = ''; renderTabs() };
  $('#lyClear').onclick = () => { $('#lyText').value = ''; setUserLyrics(S.song, ''); S.lyIdx = 0; S.lyKey = ''; renderTabs() };
  $('#lyDlg').onkeydown = e => { if (e.key === 'Escape') $('#lyDlg').classList.add('hidden'); e.stopPropagation() };
}
// "My lyrics": whatever the teacher types is kept ONLY in this browser's localStorage. The site ships with none.
function lyStore() { return safeJSON(localStorage.getItem(LS_LY)) || {} }
function userLyrics(sg) { return String(lyStore()[sg.id] || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean) }
function setUserLyrics(sg, text) { const o = lyStore(); if (text.trim()) o[sg.id] = text; else delete o[sg.id]; localStorage.setItem(LS_LY, JSON.stringify(o)) }
function openLyDlg() { $('#lyText').value = lyStore()[S.song.id] || ''; $('#lyDlg').classList.remove('hidden'); setTimeout(() => $('#lyText').focus(), 50) }
function lyStep(d) { const n = userLyrics(S.song).length; S.lyIdx = clamp(S.lyIdx + d, 0, Math.max(0, n - 1)); S.lyKey = '' }
function plainHTML(t) { return t.split(/\s+/).map(w => `<span class="w pl">${esc(w)}</span>`).join(' ') }
function renderVidOnly() {
  const L = userLyrics(S.song), key = S.lyIdx + '|' + L.length + '|' + L.join('').length + '|' + innerWidth + 'x' + innerHeight;
  if (key === S.lyKey) return; S.lyKey = key;
  $('#dots').innerHTML = '';
  document.querySelector('.lyrics').classList.toggle('hasNav', L.length > 0);
  $('#lyPrev').classList.toggle('hidden', !L.length); $('#lyNext').classList.toggle('hidden', !L.length);
  $('#lyPrev').disabled = S.lyIdx <= 0; $('#lyNext').disabled = S.lyIdx >= L.length - 1;
  if (!L.length) { $('#curLine').innerHTML = plainHTML('🎤 Sing along with the video!'); $('#nextLine').innerHTML = ''; }
  else { $('#curLine').innerHTML = plainHTML(L[S.lyIdx]); $('#nextLine').innerHTML = L[S.lyIdx + 1] ? plainHTML(L[S.lyIdx + 1]) : ''; }
  S.lineIdx = -1; S.lastFitKey = ''; fitAll(true); sendState(true);
}

/* ---------- score ---------- */
function newScore() { return { frames: 0, voiced: 0, pFrames: 0, pPts: 0 } }
function scoreOf(sc, builtin) {
  if (!sc || sc.frames < 5) return null;
  const cov = clamp(sc.voiced / sc.frames, 0, 1);
  const pq = sc.pFrames ? clamp(sc.pPts / sc.pFrames, 0, 1) : 0;
  const raw = builtin ? cov * (.55 + .45 * pq) : cov;
  return raw < .03 ? 0 : Math.min(100, Math.round(30 + 70 * Math.pow(raw, .7)));
}
function starsOf(x) { return x == null ? 0 : x >= 92 ? 5 : x >= 80 ? 4 : x >= 65 ? 3 : x >= 45 ? 2 : x > 0 ? 1 : 0 }
function noteAt(t) {
  const L = S.tl.lines;
  for (const l of L) { if (t < l.t0 - .1) break; if (t > l.t1 + .15) continue; for (const sy of l.syl) for (const n of sy.notes) if (t >= n.t0 - .06 && t <= n.t1 + .12 && sy.kind === 'sing') return n }
  return null;
}
// fast pump (every frame + a 16 ms timer as a safety net for dropped frames): read mic -> pitch -> smoothed trail
let lastPump = 0;
function pump(now) {
  if (now - lastPump < 7) return;
  const dtp = Math.min(.1, (now - lastPump) / 1000); lastPump = now;
  const t = songTime(), tracking = S.view === 'sing' && S.playing && S.tl;
  for (const s of S.singers) {
    if (!s.live || !s.chain.src) { s.level *= .8; s.midi = null; s.rd = null; s.pitched = s.loud = false; continue }
    const rd = s.rd = s.chain.read(), rms = rd.rms, hz = rd.hz;
    const db = 20 * Math.log10(rms + 1e-9), ka = 1 - Math.pow(.5, dtp / .03); s.level = s.level * (1 - ka) + clamp((db + 58) / 46, 0, 1) * ka;
    s.loud = !s.muted && rms > Math.max(.012, s.floor * 2.6);
    s.pitched = s.loud && hz > 70;
    s.midi = s.pitched ? hzToMidi(hz) : null;
    if (tracking && s.sc) trailStep(s, t, now, dtp);
  }
}
function trailStep(s, t, now, dt) {
  const tl = S.tl, f = s.fx, sm = f.sm, tr = s.trail;
  if (tr.length && t < tr[tr.length - 1].t - .3) { tr.length = 0; s.fx = newFx(); return } // seek backwards: start a fresh trail
  const nd = tl.builtin ? (noteAt(t) || noteAt(t - (s.local ? .05 : settings.lat))) : null; // the bar the singer sees under the trail head
  let r;
  if (s.midi != null) {
    const m = s.midi;
    if (nd && nd.midi != null) sm.k = Math.round((nd.midi - m) / 12);       // octave-fold onto the bar (kids / low voices)
    else if (sm.k == null || sm.gap) sm.k = Math.round(((tl.range[0] + tl.range[1]) / 2 - m) / 12);
    r = sm.push(m + 12 * sm.k, now / 1000);
  } else r = sm.push(null, now / 1000);
  if (r) {
    const hit = !r.held && nd != null && nd.midi != null && Math.abs(r.v - nd.midi) <= 1.6;
    tr.push({ t, m: r.v, seg: r.seg, hit, at: now });
    feedFx(s, t, now / 1000, dt, nd, hit);
  } else feedFx(s, t, now / 1000, dt, null, false);
  if (tr.length > 260) tr.splice(0, 100);
}
// slow tick (~30 ms, same cadence as before so the score and noise floor behave exactly as they did)
function sampleSingers(t) {
  for (const s of S.singers) {
    if (!s.live || !s.chain.src || !s.rd) continue;
    const rms = s.rd.rms, pitched = s.pitched, loud = s.loud;
    // adaptive noise floor: drops fast in quiet moments; rises slowly only for sound WITHOUT a pitch (room noise, music bleed), never for singing
    if (rms < s.floor) s.floor = s.floor * .9 + rms * .1; else if (!pitched) s.floor = s.floor * .995 + rms * .005;
    s.floor = clamp(s.floor, .002, .08);
    const voiced = pitched ? 1 : loud ? .35 : 0;
    if (S.view !== 'sing' || !S.playing || !s.sc) continue;
    const ts = t - (s.local ? .05 : settings.lat);
    const n = noteAt(ts);
    if (S.tl.vidOnly) { s.sc.frames++; s.sc.voiced += voiced; continue } // sing-along videos: score = how steadily you sing (no melody is known)
    if (!n) continue;
    s.sc.frames++;
    s.sc.voiced += voiced;
    if (n.midi != null && s.midi != null) {
      const d = Math.abs(s.midi - n.midi); const dd = Math.min(d % 12, 12 - (d % 12));
      s.sc.pFrames++; s.sc.pPts += dd <= 1.5 ? 1 : dd <= 3 ? .5 : 0;
    }
  }
}

/* ---------- main loop ---------- */
let lastSample = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const t = songTime();
  pump(now);
  if (now - lastSample > 30) { lastSample = now; sampleSingers(t) }
  drawChips();
  if (S.view !== 'sing' || !S.tl) return;
  if (S.playing && S.tl.builtin && !S.tl.vid && t >= S.tl.dur + .2) finishSong();
  if (S.playing && S.tl.endAt && t >= S.tl.endAt) finishSong(); // video cards: stop when the song ends (the rest of the video is not the song)
  if (S.tl.vidOnly) renderVidOnly(); else renderLyrics(t);
  drawLane(t);
  $('#progFill').style.width = (clamp(t / S.tl.dur, 0, 1) * 100).toFixed(2) + '%';
  $('#timeTxt').textContent = fmtT(t) + ' / ' + fmtT(S.tl.dur);
}
function drawChips() {
  for (const s of S.singers) {
    const chip = $('#chip' + s.i);
    chip.querySelector('.bar i').style.width = ((s.live ? s.level : 0) * 100).toFixed(1) + '%';
    const sc = S.view === 'sing' ? scoreOf(s.sc, S.tl && S.tl.builtin) : null;
    chip.querySelector('.sc').textContent = s.live && sc != null ? sc : '';
  }
}
function lineText(l) { if (!l) return ''; let s = ''; l.syl.forEach((y, i) => { s += y.txt + (y.join || i === l.syl.length - 1 ? '' : ' ') }); return s }
function lineHTML(l) {
  if (!l) return '';
  let h = '<span class="w">';
  l.syl.forEach((y, i) => {
    h += `<span class="sy${y.kind === 'hit' ? ' hit' : ''}" data-i="${i}">${esc(y.txt)}</span>`;
    if (!y.join && i < l.syl.length - 1) h += '</span> <span class="w">';
  });
  return h + '</span>';
}
function renderLyrics(t) {
  const L = S.tl.lines;
  let idx = L.findIndex((l, i) => l.t1 + .25 > t && !(L[i + 1] && t >= L[i + 1].t0 - .12)); if (idx < 0) idx = L.length;
  if (idx !== S.lineIdx) {
    S.lineIdx = idx;
    $('#curLine').innerHTML = lineHTML(L[idx]) || (idx >= L.length ? '<span class="w end">🎉 Great singing! 🎉</span>' : '');
    $('#nextLine').innerHTML = lineHTML(L[idx + 1]);
    S.curSyl = $$('#curLine .sy'); S.lastFitKey = '';
    fitAll(); sendState();
  }
  const l = L[idx];
  // syllable sweep
  if (l && S.curSyl) {
    l.syl.forEach((y, i) => {
      const el = S.curSyl[i]; if (!el) return;
      const p = clamp((t - y.t0) / Math.max(.05, y.t1 - y.t0), 0, 1);
      if (el._p !== p) { el._p = p; el.style.setProperty('--p', (p * 100).toFixed(1) + '%'); el.classList.toggle('now', p > 0 && p < 1) }
    });
  }
  // countdown dots
  let dots = 0;
  if (l && l.count && t < l.t0) { const left = (l.t0 - t) / l.countBeat; if (left <= l.count + .02) dots = Math.ceil(left - 1e-3) }
  if (dots !== S.dots) {
    S.dots = dots;
    $('#dots').innerHTML = dots > 0 ? Array.from({ length: (l && l.count) || 3 }, (_, k) => `<i class="${k < dots ? 'on' : ''}"></i>`).join('') : '';
  }
  $('#curLine').classList.toggle('waiting', !!(l && t < l.t0 - .05));
}
function fitAll(force) {
  const key = innerWidth + 'x' + innerHeight + ':' + S.lineIdx + ':' + S.view;
  if (!force && key === S.lastFitKey) return; S.lastFitKey = key;
  if (S.view === 'sing') {
    // prefer one line; wrap onto two only if one line would get too small
    const cl = $('#curLine'), cb = $('#curBox');
    cl.classList.add('one'); fitText(cl, cb, 150, 18);
    if (+cl.dataset.fs < cb.clientHeight * .3) { cl.classList.remove('one'); fitText(cl, cb, 150, 18) }
    fitText($('#nextLine'), $('#nextBox'), 70, 12);
    fitText($('#sTitleTxt'), $('#sTitleBox'), 40, 12);
  }
}
// Shrink text until it fits inside its box (width AND height). Never uses vw/vh, so it can't clip inside smaller containers.
function fitText(el, box, max, min) {
  if (!el || !box) return;
  const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
  let lo = min, hi = max, best = min;
  el.style.fontSize = max + 'px';
  if (el.scrollWidth <= W + 1 && el.scrollHeight <= H + 1) { el.dataset.fs = max; return }
  for (let k = 0; k < 9; k++) {
    const mid = (lo + hi) / 2; el.style.fontSize = mid + 'px';
    if (el.scrollWidth <= W + 1 && el.scrollHeight <= H + 1) { best = mid; lo = mid } else hi = mid;
  }
  el.style.fontSize = best + 'px'; el.dataset.fs = best.toFixed(1);
}

/* ---------- pitch lane ---------- */
function drawLane(t) {
  const cv = $('#lane'), box = cv.parentElement; const dpr = Math.min(2, devicePixelRatio || 1);
  const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr) }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const past = 2, ahead = 4.5, x0 = W * past / (past + ahead), px = W / (past + ahead);
  const X = tt => x0 + (tt - t) * px;
  const [lo, hi] = S.tl.range; const mLo = lo - 3, mHi = hi + 3;
  const Y = m => H - 8 - (clamp(m, mLo, mHi) - mLo) / (mHi - mLo) * (H - 16);
  const bh = Math.max(6, (H - 16) / (mHi - mLo) * .9);
  // target notes
  for (const n of S.tl.notes) {
    if (n.t1 < t - past || n.t0 > t + ahead) continue;
    const xa = X(n.t0), xb = X(n.t1) - 2, y = Y(n.midi);
    const active = t >= n.t0 && t <= n.t1;
    g.fillStyle = active ? 'rgba(255,214,64,.95)' : 'rgba(255,255,255,.28)';
    rr(g, xa, y - bh / 2, Math.max(4, xb - xa), bh, bh / 2); g.fill();
  }
  if (!S.tl.builtin) { // custom songs: show word blocks along the middle
    for (const l of S.tl.lines) for (const y of l.syl) {
      if (y.t1 < t - past || y.t0 > t + ahead) continue;
      g.fillStyle = t >= y.t0 && t <= y.t1 ? 'rgba(255,214,64,.9)' : 'rgba(255,255,255,.22)';
      rr(g, X(y.t0), H / 2 - 6, Math.max(4, X(y.t1) - X(y.t0) - 3), 12, 6); g.fill();
    }
  }
  // now line
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, 4); g.lineTo(x0, H - 4); g.stroke();
  // singers: glowing smoothed trail + fairy dust + shimmering bars (fx.js)
  drawFairy(g, { W, H, t, now: performance.now(), X, Y, x0, px, past, singers: S.singers, notes: S.tl.builtin ? S.tl.notes : [], bh });
}

/* ---------- results ---------- */
function finishSong() {
  if (S.ended) return;
  S.ended = true; stopPlayback(); S.pos = 0; updPlayBtn();
  const rows = S.singers.filter(s => s.sc && s.sc.frames > 5 && (s.live || s.sc.voiced > 0)).map(s => ({ s, score: scoreOf(s.sc, S.tl.builtin) }));
  S.bestScore = rows.length ? Math.max(...rows.map(r => r.score || 0)) : null;
  const msg = x => x >= 92 ? 'Superstar! 🌟' : x >= 80 ? 'Amazing! 🎉' : x >= 65 ? 'Great job! 👏' : x >= 45 ? 'Nice singing! 😊' : 'Good try — sing louder next time! 💪';
  $('#resRows').innerHTML = rows.length ? rows.map(r => `<div class="resRow" style="--c:${r.s.color}">
      <div class="rName">🎤 ${esc(r.s.name)}</div>
      <div class="rScore" data-to="${r.score || 0}">0</div>
      <div class="rStars">${[1, 2, 3, 4, 5].map(k => `<span class="st${k <= starsOf(r.score) ? ' on' : ''}" style="animation-delay:${.5 + k * .22}s">★</span>`).join('')}</div>
      <div class="rMsg">${msg(r.score || 0)}</div></div>`).join('')
    : `<div class="resRow solo"><div class="rName">🎵 ${esc(S.song.title)}</div><div class="rStars">${[1, 2, 3, 4, 5].map(k => `<span class="st on" style="animation-delay:${.4 + k * .2}s">★</span>`).join('')}</div><div class="rMsg">Great singing, everyone! 🎉<br><small>Connect a phone mic to get a score.</small></div></div>`;
  $('#results').classList.remove('hidden');
  requestAnimationFrame(() => {
    fitText($('#resTitle'), $('#resTitleBox'), 90, 20);
    $$('.rScore').forEach(el => { const to = +el.dataset.to, t0 = performance.now(); const step = n => { const k = clamp((n - t0) / 1400, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step) }; requestAnimationFrame(step) });
  });
  confettiStart(); fanfare(); sendState(true);
}
function fanfare() {
  const ctx = S.ctx, t = ctx.currentTime + .05;
  [[72, 0], [76, .12], [79, .24], [84, .36], [79, .6], [84, .72]].forEach(([m, d], i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    const len = i === 5 ? .7 : .14; g.gain.setValueAtTime(0.0001, t + d); g.gain.linearRampToValueAtTime(.22, t + d + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
    o.connect(g).connect(S.music); o.start(t + d); o.stop(t + d + len + .05);
  });
}
/* confetti */
const CF = { on: false, parts: [], raf: 0 };
function confettiStart() {
  const cv = $('#confetti'); cv.classList.remove('hidden'); CF.on = true; CF.parts = []; CF.t0 = performance.now();
  const cols = ['#FF5FA2', '#33B5FF', '#FFD640', '#7CE38B', '#B98CFF', '#FF9F43'];
  const add = n => { for (let i = 0; i < n; i++) CF.parts.push({ x: Math.random(), y: -.05 - Math.random() * .3, vx: (Math.random() - .5) * .25, vy: .15 + Math.random() * .35, r: Math.random() * 6, vr: (Math.random() - .5) * 10, s: 6 + Math.random() * 10, c: cols[i % cols.length], star: Math.random() < .25 }) };
  add(220); CF.add = add;
  cancelAnimationFrame(CF.raf); let last = performance.now();
  const step = now => {
    if (!CF.on) return; CF.raf = requestAnimationFrame(step);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr) }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (now - CF.t0 < 3500 && Math.random() < .5) add(3);
    for (const p of CF.parts) {
      p.vy += .25 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      g.save(); g.translate(p.x * W, p.y * H); g.rotate(p.r); g.fillStyle = p.c;
      if (p.star) { g.font = `${p.s * 2.2}px sans-serif`; g.fillText('★', -p.s, p.s) } else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      g.restore();
    }
    CF.parts = CF.parts.filter(p => p.y < 1.1);
    if (!CF.parts.length && now - CF.t0 > 3500) confettiStop();
  };
  CF.raf = requestAnimationFrame(step);
}
function confettiStop() { CF.on = false; cancelAnimationFrame(CF.raf); const cv = $('#confetti'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); cv.classList.add('hidden') }

/* =====================================================================
   CUSTOM SONGS: upload audio + paste lyrics + tap-to-sync
   ===================================================================== */
const DB = { db: null };
function idb() {
  if (DB.db) return Promise.resolve(DB.db);
  return new Promise((res, rej) => { const r = indexedDB.open('karaoke', 1); r.onupgradeneeded = () => r.result.createObjectStore('audio'); r.onsuccess = () => res(DB.db = r.result); r.onerror = () => rej(r.error) });
}
async function putAudio(key, blob) { const db = await idb(); return new Promise((res, rej) => { const tx = db.transaction('audio', 'readwrite'); tx.objectStore('audio').put(blob, key); tx.oncomplete = res; tx.onerror = () => rej(tx.error) }) }
async function getAudio(key) { try { const db = await idb(); return await new Promise(res => { const r = db.transaction('audio').objectStore('audio').get(key); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null) }) } catch (e) { return null } }
async function delAudio(key) { try { const db = await idb(); db.transaction('audio', 'readwrite').objectStore('audio').delete(key) } catch (e) { } }
function saveCustom() { localStorage.setItem(LS_CUSTOM, JSON.stringify(S.custom)) }
function deleteCustom(s) { if (!confirm('Delete “' + s.title + '”?')) return; S.custom = S.custom.filter(x => x.id !== s.id); saveCustom(); delAudio(s.audioKey); renderList() }
async function exportSong(s) {
  const c = S.custom.find(x => x.id === s.id); if (!c) return;
  const out = { format: 'yms-karaoke-song', version: 1, title: c.title, emoji: c.emoji, dur: c.dur, lines: c.lines, audioName: c.audioName };
  const blob = await getAudio(c.audioKey);
  if (blob && blob.size < 25e6 && confirm('Include the music file inside the JSON? (OK = yes, bigger file; Cancel = timing + lyrics only)')) out.audio = await blobToDataURL(blob);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: 'application/json' }));
  a.download = (c.title || 'song').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') + '.karaoke.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const blobToDataURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b) });
async function importSong(e) {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const j = JSON.parse(await f.text());
    if (j.format !== 'yms-karaoke-song' || !Array.isArray(j.lines)) throw new Error('not a karaoke song file');
    const id = 'c' + Date.now().toString(36), audioKey = 'a-' + id;
    if (j.audio) { const blob = await (await fetch(j.audio)).blob(); await putAudio(audioKey, blob) }
    S.custom.push({ id, title: j.title || 'My song', emoji: j.emoji || '🎵', dur: j.dur, lines: j.lines, audioKey, audioName: j.audioName || '' });
    saveCustom(); renderList();
    if (!j.audio) alert('Imported “' + (j.title || 'My song') + '”. This file has no music inside — click ✏️ on the song and choose the music file.');
  } catch (err) { alert('Could not import: ' + err.message) }
}

const M = { song: null, blob: null, audio: new Audio(), lines: [], mode: 'line', taps: [], ends: {}, idx: 0, w: 0, syncing: false, url: '' };
function bindMaker() {
  $('#mFile').onchange = e => { const f = e.target.files[0]; if (f) { M.blob = f; M.audioName = f.name; $('#mFileName').textContent = '🎵 ' + f.name; setAudio(f) } };
  $('#mStart').onclick = startSync;
  $('#mCancel').onclick = backToList;
  $('#mTap').onclick = () => syncTap();
  $('#mEnd').onclick = () => syncEnd();
  $('#mUndo').onclick = () => syncUndo();
  $('#mRestart').onclick = () => startSync();
  $('#mFinish').onclick = () => finishSync();
  $('#mSave').onclick = () => saveMade(false);
  $('#mPreview').onclick = () => saveMade(true);
  $('#mBackEdit').onclick = () => mStep(1);
  M.audio.onended = () => { if (M.syncing) finishSync() };
}
function setAudio(blob) { if (M.url) URL.revokeObjectURL(M.url); M.url = URL.createObjectURL(blob); M.audio.src = M.url }
async function openMaker(song) {
  stopPlayback(); S.view = 'make';
  $('#listView').classList.add('hidden'); $('#singView').classList.add('hidden'); $('#makeView').classList.remove('hidden'); $('#results').classList.add('hidden');
  M.song = song || null; M.blob = null; M.audioName = '';
  $('#mTitle').value = song ? song.title : ''; $('#mLyrics').value = song ? song.lines.map(l => l.words.map(w => w.w).join(' ')).join('\n') : '';
  $('#mFileName').textContent = song ? (song.audioName ? '🎵 ' + song.audioName + ' (saved)' : '🎵 saved music') : 'No music chosen yet';
  $('#mFile').value = '';
  if (song) { const b = await getAudio(song.audioKey); if (b) { M.blob = b; setAudio(b) } else $('#mFileName').textContent = '⚠️ Music file missing — please choose it again' }
  mStep(1); sendState(true);
}
function mStep(n) { $$('.mStep').forEach(el => el.classList.toggle('hidden', +el.dataset.step !== n)); M.step = n; if (n !== 2) { M.syncing = false; M.audio.pause() } }
function startSync() {
  const lines = $('#mLyrics').value.split('\n').map(x => x.trim()).filter(Boolean);
  if (!M.blob) { alert('Please choose a music file (mp3 / m4a) first.'); return }
  if (!lines.length) { alert('Please paste the lyrics — one line per row.'); return }
  M.mode = $('input[name=mMode]:checked').value;
  M.lines = lines.map(l => l.split(/\s+/));
  M.taps = []; // list of {li, wi, t}
  M.ends = {}; M.idx = 0; M.syncing = true;
  mStep(2); M.audio.currentTime = 0; M.audio.playbackRate = +$('#mRate').value || 1; M.audio.play().catch(() => { });
  renderSync();
}
function units() { const u = []; M.lines.forEach((ws, li) => { if (M.mode === 'word') ws.forEach((w, wi) => u.push({ li, wi })); else u.push({ li, wi: 0 }) }); return u }
function syncTap() {
  if (!M.syncing) return; const u = units(); if (M.idx >= u.length) return;
  M.taps.push({ ...u[M.idx], t: M.audio.currentTime }); M.idx++; renderSync();
}
function syncEnd() { if (!M.syncing || !M.taps.length) return; const last = M.taps[M.taps.length - 1]; M.ends[last.li] = M.audio.currentTime; renderSync() }
function syncUndo() {
  if (!M.taps.length) return; const last = M.taps.pop(); delete M.ends[last.li]; M.idx--;
  M.audio.currentTime = Math.max(0, last.t - 3); if (M.audio.paused) M.audio.play().catch(() => { }); renderSync();
}
function makerKey(e) {
  if (M.step !== 2) return;
  if (e.code === 'Space') { e.preventDefault(); syncTap() }
  else if (e.key === 'Enter') { e.preventDefault(); syncEnd() }
  else if (e.key === 'Backspace') { e.preventDefault(); syncUndo() }
}
function renderSync() {
  const u = units(), next = u[M.idx];
  $('#mList').innerHTML = M.lines.map((ws, li) => `<div class="mLine${next && next.li === li ? ' cur' : ''}${M.taps.some(t => t.li === li) && !(next && next.li === li) ? ' done' : ''}">${ws.map((w, wi) => `<span class="${M.taps.some(t => t.li === li && t.wi === wi && M.mode === 'word') ? 'tw' : ''}${next && next.li === li && next.wi === wi && M.mode === 'word' ? ' nw' : ''}">${esc(w)}</span>`).join(' ')}${M.ends[li] != null ? ' <b class="endMark">⏹</b>' : ''}</div>`).join('');
  const cur = $('#mList .cur'); if (cur) cur.scrollIntoView({ block: 'center', behavior: 'smooth' });
  $('#mProg').textContent = `${M.idx} / ${u.length} ${M.mode === 'word' ? 'words' : 'lines'} tapped`;
  $('#mTap').textContent = M.idx >= u.length ? '✅ All tapped — press Finish' : (M.mode === 'word' ? '👆 TAP: “' + M.lines[next.li][next.wi] + '”' : '👆 TAP: line ' + (next.li + 1));
}
function finishSync() {
  M.syncing = false; M.audio.pause();
  const dur = isFinite(M.audio.duration) ? M.audio.duration : (M.taps.length ? M.taps[M.taps.length - 1].t + 5 : 10);
  const lines = [];
  M.lines.forEach((ws, li) => {
    const lt = M.taps.filter(t => t.li === li); if (!lt.length) return;
    lines.push({ li, ws, lt });
  });
  if (!lines.length) { alert('Nothing was tapped yet.'); mStep(1); return }
  const out = lines.map((L, k) => {
    const start = L.lt[0].t, nextStart = k + 1 < lines.length ? lines[k + 1].lt[0].t : Math.min(dur, start + 6);
    let end = M.ends[L.li] != null ? M.ends[L.li] : nextStart - .05;
    if (M.mode === 'word') { const lastTap = L.lt[L.lt.length - 1].t; if (M.ends[L.li] == null) end = Math.min(end, lastTap + Math.max(.6, (lastTap - start) / Math.max(1, L.lt.length - 1) * 1.6)) }
    end = Math.max(end, start + .3);
    let words;
    if (M.mode === 'word' && L.lt.length === L.ws.length) words = L.ws.map((w, i) => ({ w, t: +L.lt[i].t.toFixed(3) }));
    else { // spread words by length across the line
      const tot = L.ws.reduce((a, w) => a + w.length + 1, 0); let acc = 0; words = L.ws.map(w => { const t = start + (end - start) * acc / tot; acc += w.length + 1; return { w, t: +t.toFixed(3) } });
      if (M.mode === 'word') L.lt.forEach(tp => { if (words[tp.wi]) words[tp.wi].t = +tp.t.toFixed(3) });
    }
    return { words, t1: +end.toFixed(3) };
  });
  M.result = { lines: out, dur: +dur.toFixed(2) };
  $('#mSummary').textContent = `${out.length} lines timed · song length ${fmtT(dur)}`;
  mStep(3);
}
async function saveMade(preview) {
  const title = $('#mTitle').value.trim() || 'My song';
  let rec = M.song && S.custom.find(x => x.id === M.song.id);
  if (!rec) { const id = 'c' + Date.now().toString(36); rec = { id, audioKey: 'a-' + id, emoji: '🎵' }; S.custom.push(rec) }
  rec.title = title; rec.lines = M.result.lines; rec.dur = M.result.dur; if (M.audioName) rec.audioName = M.audioName;
  try { if (M.blob) await putAudio(rec.audioKey, M.blob) } catch (e) { alert('Could not store the music file in this browser: ' + e.message) }
  saveCustom(); renderList();
  if (preview) playSong(songList().find(x => x.id === rec.id), 0); else backToList();
}

/* ---------------- test hooks ---------------- */
window.KARA_API = {
  play: id => playSong(songList().find(x => x.id === id), 0),
  seek: tt => { if (S.tl && S.tl.vid) { try { S.yt.seekTo(tt, true) } catch (e) { } } else if (S.tl && S.tl.builtin) { S.pos = tt; if (S.playing) { S.t0 = S.backing.start(S.tl, tt) } } else if (S.audioEl) S.audioEl.currentTime = tt },
  pauseAt: tt => { S.pos = tt; stopPlayback(); updPlayBtn() },
  finish: () => finishSong(), useLocalMic, timelineFor, songList, scoreOf, back: backToList, openMaker,
  fakeScore: (i, v, p) => { const s = S.singers[i]; s.live = true; s.sc = { frames: 1000, voiced: v * 1000, pFrames: v * 1000, pPts: p * v * 1000 }; updConn() },
};

/* ---------------- boot ---------------- */
if (params.has('screen') || params.has('code')) startBig(false);
else if (params.has('mic')) startPhone();
else show('home');
