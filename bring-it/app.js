// Bring It! — big screen + phone camera (PeerJS, same pairing design as TPR Duel) + on-device MediaPipe object detection + optional Tesseract.js word-card reading.
// Camera frames are processed only in this browser. Nothing is recorded, stored or uploaded; the only video link is phone -> big screen (WebRTC).
const $ = s => document.querySelector(s);
const VERSION = 'v2';
const PREFIX = 'lionel-bringit-v1-';
const VISION = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const DET_MODELS = {
  fast: 'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite',
  accurate: 'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite2/float16/1/efficientdet_lite2.tflite'
};
const TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
const params = new URLSearchParams(location.search);
const SECTIONS = window.SECTIONS || [], WORDS = window.WORDS || {}, LINES = window.LINES || {}, PICS = window.PICS || {};
const GRACE = 1.5;
const OCR_BASE = 2.4; // seconds of word-card reading at the start of a round used to note cards that are already lying in view
function iou(a, b) { const x0 = Math.max(a.x, b.x), y0 = Math.max(a.y, b.y), x1 = Math.min(a.x + a.w, b.x + b.w), y1 = Math.min(a.y + a.h, b.y + b.h); const i = Math.max(0, x1 - x0) * Math.max(0, y1 - y0); return i / Math.max(1e-6, a.w * a.h + b.w * b.h - i) } // seconds at the start of a round before the camera may count anything (things already on the table don't count)

const DEFAULT_SETTINGS = { obj: true, ocr: true, sens: 2, voice: true, sfx: true, mirror: false, boxes: false, auto: true, model: 'accurate' };
const LS_S = 'bringit_settings_v1', LS_G = 'bringit_game_v1', LS_CODE = 'bringit_code_v1', LS_PCODE = 'bringit_pcode_v1';
function safeJSON(s) { try { return s ? JSON.parse(s) : null } catch (e) { return null } }
let settings = Object.assign({}, DEFAULT_SETTINGS, safeJSON(localStorage.getItem(LS_S)) || {});
function saveSettings() { localStorage.setItem(LS_S, JSON.stringify(settings)) }

function show(id) { for (const s of document.querySelectorAll('.screen')) s.classList.toggle('hidden', s.id !== id) }
$('#goPad').onclick = () => { history.replaceState(null, '', '?ipad'); startPad() };
$('#goBig').onclick = () => { history.replaceState(null, '', '?screen'); startBig() };
$('#goCam').onclick = () => { history.replaceState(null, '', '?camera'); startPhone() };

/* =====================================================================
   PHONE (camera) side — same design as TPR Duel, plus a tutor ✓ button
   ===================================================================== */
const P = { peer: null, call: null, conn: null, stream: null, facing: 'environment', code: '', retryT: 0, lastPong: 0, hb: 0, live: false, wake: null };
function startPhone() {
  show('phone');
  const c = (params.get('cam') || localStorage.getItem(LS_PCODE) || '').replace(/\D/g, '').slice(0, 4);
  if (c) $('#pCode').value = c;
  $('#pCode').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4) });
  $('#pStart').onclick = phoneGo;
  $('#pCode').addEventListener('keydown', e => { if (e.key === 'Enter') phoneGo() });
  $('#pFlip').onclick = phoneFlip;
  $('#pStop').onclick = phoneStop;
  $('#pGot').onclick = () => { try { P.conn && P.conn.open && P.conn.send({ t: 'got' }) } catch (e) { } $('#pGot').animate([{ transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 300) };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && P.live) phoneResume() });
  window.addEventListener('pageshow', () => { if (P.live) phoneResume() });
  window.BRING_PHONE = P;
}
function pStatus(txt, cls) { const el = $('#pStatus'); el.textContent = txt; el.className = 'pStatus ' + cls }
async function getCam(facing) {
  return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } } });
}
async function phoneGo() {
  const code = $('#pCode').value.replace(/\D/g, '');
  if (code.length !== 4) { $('#pErr').textContent = 'Please type the 4-number code.'; return }
  $('#pErr').textContent = '';
  P.code = code; localStorage.setItem(LS_PCODE, code);
  try { P.stream = await getCam(P.facing) }
  catch (e) { $('#pErr').textContent = 'Camera not allowed. In Safari: tap “aA” → Website Settings → Camera → Allow. (' + e.name + ')'; return }
  $('#pv').srcObject = P.stream; $('#pv').play().catch(() => { });
  $('#pJoin').classList.add('hidden'); $('#pLive').classList.remove('hidden');
  $('#pFlipT').textContent = P.facing === 'environment' ? 'Front camera' : 'Back camera';
  $('#pv').style.transform = P.facing === 'user' ? 'scaleX(-1)' : '';
  P.live = true; wakeLock();
  phonePeer();
}
async function wakeLock() { try { if ('wakeLock' in navigator) P.wake = await navigator.wakeLock.request('screen') } catch (e) { } }
function phonePeer() {
  if (P.peer && !P.peer.destroyed) P.peer.destroy();
  pStatus('Connecting…', 'wait');
  const id = PREFIX + 'cam-' + Math.random().toString(36).slice(2, 10);
  const peer = P.peer = new Peer(id, { debug: 1 });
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
  P.callAt = Date.now();
  const call = P.call = P.peer.call(target, P.stream);
  if (!call) { phoneRetry(2000); return }
  call.on('close', () => { if (P.call === call && P.live) { pStatus('Lost the big screen — reconnecting…', 'bad'); phoneRetry(1500) } });
  call.on('error', () => phoneRetry(2000));
  const pc = call.peerConnection;
  if (pc) pc.addEventListener('iceconnectionstatechange', () => {
    const s = pc.iceConnectionState;
    if (s === 'failed' || s === 'closed') { if (P.call === call) phoneRetry(1000) }
    if ((s === 'connected' || s === 'completed') && P.call === call) pStatus('✅ Sending video to big screen ' + P.code, 'ok');
  });
  const conn = P.conn = P.peer.connect(target, { reliable: true, metadata: { role: 'camera' } });
  conn.on('open', () => { conn.send({ t: 'hello', facing: P.facing, ua: navigator.userAgent.slice(0, 80) }); P.lastPong = Date.now() });
  conn.on('data', d => {
    if (!d) return;
    if (d.t === 'pong' || d.t === 'ack') { P.lastPong = Date.now(); pStatus('✅ Connected to big screen ' + P.code, 'ok') }
    if (d.t === 'word') $('#pWord').textContent = d.en || '';
  });
  clearInterval(P.hb);
  P.hb = setInterval(() => {
    if (!P.live) return;
    try { if (P.conn && P.conn.open) P.conn.send({ t: 'ping', at: Date.now() }) } catch (e) { }
    if (!P.lastPong && P.callAt && Date.now() - P.callAt > 15000 && !(P.conn && P.conn.open)) { P.callAt = 0; phoneRetry(0); return }
    if (P.lastPong && Date.now() - P.lastPong > 7000) { P.lastPong = 0; pStatus('Lost the big screen — reconnecting…', 'bad'); phoneRetry(500) }
  }, 2000);
}
function phoneRetry(ms) {
  clearTimeout(P.retryT);
  if (!P.live) return;
  P.retryT = setTimeout(() => {
    if (!P.peer || P.peer.destroyed) phonePeer();
    else if (P.peer.disconnected) { try { P.peer.reconnect() } catch (e) { phonePeer() } setTimeout(phoneCall, 1500) }
    else phoneCall();
  }, ms);
}
async function phoneFlip() {
  P.facing = P.facing === 'environment' ? 'user' : 'environment';
  try { P.stream && P.stream.getTracks().forEach(t => t.stop()); P.stream = await getCam(P.facing) }
  catch (e) { pStatus('Could not switch camera', 'bad'); return }
  $('#pv').srcObject = P.stream;
  $('#pv').style.transform = P.facing === 'user' ? 'scaleX(-1)' : '';
  $('#pFlipT').textContent = P.facing === 'environment' ? 'Front camera' : 'Back camera';
  const track = P.stream.getVideoTracks()[0];
  const sender = P.call && P.call.peerConnection && P.call.peerConnection.getSenders().find(s => s.track && s.track.kind === 'video');
  if (sender) { try { await sender.replaceTrack(track) } catch (e) { phoneCall() } } else phoneCall();
}
async function phoneResume() {
  wakeLock();
  const tr = P.stream && P.stream.getVideoTracks()[0];
  if (!tr || tr.readyState === 'ended') {
    try { P.stream = await getCam(P.facing); $('#pv').srcObject = P.stream } catch (e) { pStatus('Camera stopped — tap Stop and start again', 'bad'); return }
    phoneCall();
  } else if (!P.conn || !P.conn.open) phoneCall();
}
function phoneStop() {
  P.live = false; clearTimeout(P.retryT); clearInterval(P.hb);
  try { P.call && P.call.close() } catch (e) { }
  try { P.peer && P.peer.destroy() } catch (e) { }
  P.stream && P.stream.getTracks().forEach(t => t.stop());
  try { P.wake && P.wake.release() } catch (e) { }
  $('#pv').srcObject = null;
  $('#pLive').classList.add('hidden'); $('#pJoin').classList.remove('hidden');
}

/* =====================================================================
   BIG SCREEN side
   ===================================================================== */
const S = {
  peer: null, code: '', call: null, conn: null, source: 'none', idTries: 0, lastPing: 0, camOk: false, mode: 'screen', facing: 'user', wake: null,
  video: document.createElement('video'), localStream: null,
  det: null, detReady: false, detErr: '', delegate: '', lastDet: 0, detMs: 0, dets: [], lastVT: -1,
  ocr: null, ocrReady: false, ocrBusy: false, ocrErr: '', lastOcr: 0, ocrWords: [],
  hit: { n: 0, last: 0, base: 0, baseN: 0, stale: false, objStale: false, lastSeenObj: 0, box: null, by: '' },
  vw: 0, vh: 0, lastWT: -1, frozenSince: 0, phaseT: 0, nextT: 0,
};
S.video.muted = true; S.video.playsInline = true; S.video.autoplay = true; S.video.setAttribute('playsinline', '');
// Game state (saved, so a lock / reload / accidental close resumes where it left off)
let G = Object.assign({ phase: 'setup', secs: 30, sel: ['m1-family', 'm1-school', 'm1-table'], deck: [], idx: 0, left: 30, stars: 0, round: 0, paused: false, retried: [] }, safeJSON(localStorage.getItem(LS_G)) || {});
G.sel = G.sel.filter(id => SECTIONS.some(s => s.id === id));
let lastSave = 0;
function saveG() { localStorage.setItem(LS_G, JSON.stringify(G)); lastSave = performance.now() }
window.BRING = { S, get G() { return G }, get settings() { return settings } };

let bigStarted = false;
function startPad() {
  S.mode = 'pad';
  S.facing = S.facing || 'user';
  document.body.classList.add('pad');
  startBig();
}
function onVis() {
  if (document.visibilityState === 'hidden') {
    if (inRound()) pause('hidden');
    saveG();
  } else {
    if (S.mode === 'pad') padResume();
    else if (S.source === 'local') reLocal();
  }
}
async function startPadCam() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    pairStat('This browser has no camera.'); conn('✋ No camera · tutor ✓ button', 'ok');
    S.source = 'nocam'; S.camOk = true; $('#camNeed').classList.add('hidden'); return false;
  }
  const facing = S.facing || 'user';
  try {
    S.localStream && S.localStream.getTracks().forEach(t => t.stop());
    const st = S.localStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } }
    });
    attachStream(st, 'local');
    const sv = $('#sv');
    if (sv) { sv.setAttribute('playsinline', ''); sv.setAttribute('muted', ''); sv.muted = true; sv.playsInline = true; sv.srcObject = st; sv.play().catch(() => { }); }
    $('#selfCam').classList.remove('hidden');
    $('#selfCam').classList.toggle('mirror', facing === 'user'); // preview only — detection/OCR use the raw stream
    $('#camNeed').classList.add('hidden');
    $('#btnFlipCam').textContent = facing === 'user' ? '🔄 Back camera' : '🔄 Front camera';
    conn('📷 This iPad’s ' + (facing === 'user' ? 'front' : 'back') + ' camera', 'ok');
    padWake();
    return true;
  } catch (e) {
    const msg = e.name === 'NotAllowedError'
      ? 'Camera not allowed. In Safari: tap “aA” → Website Settings → Camera → Allow, then tap ▶ Start again.'
      : 'Could not open the camera (' + e.name + '). You can still play with the ✓ button.';
    $('#camNeed').querySelector('.camNeedInner div:last-child').textContent = msg;
    $('#camNeed').classList.remove('hidden');
    conn('✋ No camera · tutor ✓ button', 'wait');
    S.source = 'nocam'; S.camOk = true;
    return false;
  }
}
async function flipPadCam() {
  if (S.mode !== 'pad') return;
  S.facing = (S.facing || 'user') === 'user' ? 'environment' : 'user';
  await startPadCam();
}
async function padWake() {
  try { if (S.wake) await S.wake.release() } catch (e) { }
  S.wake = null;
  try { if ('wakeLock' in navigator) S.wake = await navigator.wakeLock.request('screen') } catch (e) { }
}
async function padResume() {
  padWake();
  const tr = S.localStream && S.localStream.getVideoTracks()[0];
  if (!tr || tr.readyState === 'ended') {
    if (S.source === 'local' || (S.mode === 'pad' && inRound())) await startPadCam();
  } else {
    const sv = $('#sv'); if (sv && sv.paused) sv.play().catch(() => { });
    if (S.video && S.video.paused) S.video.play().catch(() => { });
  }
}
function leaveToSetup() {
  ask('Go back to the word picker?', 'Stars are kept. The game will stop.', 'Yes, go back', 'Keep playing').then(ok => { if (ok) toSetup() });
}
function ask(title, sub, yes, no) {
  return new Promise(res => {
    const box = $('#ask');
    $('#askTitle').textContent = title;
    $('#askSub').textContent = sub;
    $('#askYes').textContent = yes;
    $('#askNo').textContent = no;
    const done = v => { box.classList.add('hidden'); $('#askYes').onclick = $('#askNo').onclick = null; res(v) };
    $('#askYes').onclick = () => done(true);
    $('#askNo').onclick = () => done(false);
    box.classList.remove('hidden');
  });
}
function startBig() {
  show('big');
  if (bigStarted) return; bigStarted = true;
  $('#shortUrl').textContent = (location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, '');
  renderSetup(); renderStars(); bindSettings();
  $('#btnGo').onclick = () => { unlockAudio(); goButton() };
  $('#btnGot').onclick = () => { unlockAudio(); award('tutor') };
  $('#btnSkip').onclick = () => { unlockAudio(); next() };
  $('#btnPause').onclick = () => { if (G.paused) resume(); else pause('tutor') };
  $('#btnResume').onclick = () => { unlockAudio(); resume() };
  $('#btnPrint').onclick = printCards;
  $('#btnFull').onclick = toggleFull;
  $('#btnSettings').onclick = () => { $('#settings').classList.remove('hidden'); diag() };
  $('#sClose').onclick = () => $('#settings').classList.add('hidden');
  $('#tSay').onclick = () => { unlockAudio(); sayPrompt() };
  const sayBtn = $('#btnSay'); if (sayBtn) sayBtn.onclick = () => { unlockAudio(); sayPrompt() };
  $('#tZh').onclick = toggleZh;
  const flip = $('#btnFlipCam'); if (flip) flip.onclick = () => { unlockAudio(); flipPadCam() };
  $('#btnMenu').onclick = () => leaveToSetup();
  $('#useLocal').onclick = useLocalCam;
  $('#noCam').onclick = () => { S.source = 'nocam'; $('#pair').classList.add('hidden'); $('#noCamMsg').classList.remove('hidden'); conn('✋ No camera · tutor ✓ button', 'ok'); S.camOk = true };
  $('#newCode').onclick = () => { S.code = rand4(); localStorage.setItem(LS_CODE, S.code); S.idTries = 0; screenPeer() };
  document.querySelectorAll('.modeBtn').forEach(b => b.onclick = () => { if (G.phase !== 'setup') return; G.secs = +b.dataset.mode; saveG(); renderSetup() });
  document.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pagehide', () => saveG());
  window.addEventListener('pageshow', () => { if (S.mode === 'pad' && document.visibilityState === 'visible') padResume() });
  window.addEventListener('resize', sizeCanvases);
  sizeCanvases();
  if (S.mode === 'pad') {
    document.body.classList.add('pad');
    $('#pair').classList.add('hidden');
    $('#camNeed').classList.remove('hidden');
    conn('📷 This iPad’s camera', 'wait');
  } else {
    S.code = localStorage.getItem(LS_CODE) || rand4();
    screenPeer();
  }
  loadVoice();
  if (settings.obj) loadDetector();
  requestAnimationFrame(loop);
  setInterval(watchdog, 1000);
  // resume a game that was running before a reload / lock
  if (['play', 'win', 'timeup'].includes(G.phase) && G.deck.length) {
    if (G.phase !== 'play') { G.phase = 'play'; G.left = Math.max(G.left, 5) }
    G.paused = true; saveG();
    showRound(false);
    showPause('Welcome back! 👋', 'Tap ▶ to keep playing');
  } else { G.phase = 'setup'; G.paused = false; saveG(); setupView() }
}
function rand4() { return String(1000 + Math.floor(Math.random() * 9000)) }
function inRound() { return ['play', 'win', 'timeup'].includes(G.phase) }

/* ---------- connection (big screen) — from TPR Duel ---------- */
function conn(txt, cls) { const el = $('#conn'); el.textContent = txt; el.className = 'conn ' + cls }
function pairStat(txt) { $('#pairStat').textContent = txt }
function screenPeer() {
  if (S.peer && !S.peer.destroyed) S.peer.destroy();
  $('#codeBig').textContent = S.code;
  drawQR();
  pairStat('Connecting to the pairing server…');
  if (typeof Peer === 'undefined') { pairStat('Could not load the pairing tool — check the internet, then press Ctrl+F5.'); conn('🔴 No internet?', 'bad'); return }
  const peer = S.peer = new Peer(PREFIX + S.code, { debug: 1 });
  peer.on('open', () => {
    localStorage.setItem(LS_CODE, S.code); S.idTries = 0;
    pairStat(S.source === 'none' ? 'Ready ✔ Waiting for the phone…' : 'Ready ✔');
    if (S.source === 'none') conn('⏳ Waiting for phone · code ' + S.code, 'wait');
  });
  peer.on('disconnected', () => { setTimeout(() => { if (!peer.destroyed && peer.disconnected) { try { peer.reconnect() } catch (e) { } } }, 1500) });
  peer.on('error', e => {
    if (e.type === 'unavailable-id') { S.idTries++; if (S.idTries >= 3) { S.code = rand4(); S.idTries = 0 } peer.destroy(); setTimeout(screenPeer, 2500); return }
    if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type)) {
      if (S.source !== 'phone') conn('🔴 Pairing server offline — retrying…', 'bad');
      pairStat('Pairing server not reachable — retrying…');
      setTimeout(() => { if (peer.destroyed || peer.disconnected) screenPeer() }, 4000);
    }
  });
  peer.on('call', call => {
    if (S.call && S.call !== call) { try { S.call.close() } catch (e) { } }
    S.call = call;
    call.answer();
    call.on('stream', st => { if (S.call === call) attachStream(st, 'phone') });
    call.on('close', () => { if (S.call === call) phoneLost() });
    const pc = call.peerConnection;
    if (pc) pc.addEventListener('iceconnectionstatechange', () => {
      const s = pc.iceConnectionState;
      if (S.call !== call) return;
      if (s === 'disconnected') conn('🟡 Phone signal weak…', 'wait');
      if (s === 'failed' || s === 'closed') phoneLost();
      if (s === 'connected' || s === 'completed') conn('🟢 Phone camera connected · ' + S.code, 'ok');
    });
  });
  peer.on('connection', c => {
    S.conn = c;
    c.on('open', () => sendWord());
    c.on('data', d => {
      if (!d) return;
      S.lastPing = Date.now();
      if (d.t === 'ping') c.send({ t: 'pong' });
      if (d.t === 'hello') { c.send({ t: 'ack' }); sendWord() }
      if (d.t === 'got') { unlockAudio(); award('tutor') }
    });
  });
}
function sendWord() { try { S.conn && S.conn.open && S.conn.send({ t: 'word', en: G.phase === 'play' && curWord() ? curWord().en : '' }) } catch (e) { } }
function drawQR() {
  const url = location.origin + location.pathname + '?cam=' + S.code;
  try { const q = qrcode(0, 'M'); q.addData(url); q.make(); $('#qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }) }
  catch (e) { $('#qr').textContent = '' }
}
function attachStream(st, src) {
  S.source = src; S.camOk = true;
  S.video.srcObject = st;
  S.video.play().catch(() => { });
  S.lastVT = -1; S.frozenSince = 0;
  $('#pair').classList.add('hidden'); $('#noCamMsg').classList.add('hidden');
  if (S.mode === 'pad') { $('#camNeed').classList.add('hidden'); conn('📷 This iPad’s camera', 'ok') }
  else conn(src === 'phone' ? '🟢 Phone camera connected · ' + S.code : '💻 This computer’s camera', 'ok');
  if (G.paused && S.pauseWhy === 'camera') resume();
}
function phoneLost() {
  if (S.source !== 'phone') return;
  S.camOk = false;
  conn('🟡 Phone disconnected — waiting for it to come back · ' + S.code, 'wait');
  if (G.phase === 'play' && !G.paused) pause('camera');
}
async function useLocalCam() {
  try {
    const st = S.localStream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    attachStream(st, 'local');
  } catch (e) { pairStat('No camera on this computer (' + e.name + '). Use the phone, or “Play without a camera”.') }
}
async function reLocal() {
  const tr = S.localStream && S.localStream.getVideoTracks()[0];
  if (!tr || tr.readyState === 'ended') useLocalCam();
}
function watchdog() {
  const v = S.video;
  if (S.source === 'phone' || S.source === 'local') {
    if (v.currentTime !== S.lastWT) {
      S.lastWT = v.currentTime; S.frozenSince = 0;
      if (!S.camOk) { S.camOk = true; conn(S.mode === 'pad' ? '📷 This iPad’s camera' : S.source === 'phone' ? '🟢 Phone camera connected · ' + S.code : '💻 This computer’s camera', 'ok'); if (G.paused && S.pauseWhy === 'camera') resume() }
    }
    else if (!S.frozenSince) S.frozenSince = Date.now();
    if (S.frozenSince && Date.now() - S.frozenSince > 3000) {
      if (S.camOk) { S.camOk = false; conn(S.source === 'phone' ? '🟡 No picture from the phone — is the phone page still open?' : '🟡 Camera paused', 'wait') }
      if (G.phase === 'play' && !G.paused) pause('camera');
    }
  }
}

/* ---------- object detector (MediaPipe, COCO labels) ---------- */
async function loadDetector() {
  if (S.det || S.detLoading) return; S.detLoading = true;
  try {
    const vision = await import(VISION + '/vision_bundle.mjs');
    const files = await vision.FilesetResolver.forVisionTasks(VISION + '/wasm');
    const mk = delegate => vision.ObjectDetector.createFromOptions(files, {
      baseOptions: { modelAssetPath: DET_MODELS[settings.model] || DET_MODELS.accurate, delegate },
      runningMode: 'VIDEO', scoreThreshold: 0.2, maxResults: 10,
    });
    if (params.has('cpu')) { S.det = await mk('CPU'); S.delegate = 'CPU' }
    else try { S.det = await mk('GPU'); S.delegate = 'GPU' } catch (e) { S.det = await mk('CPU'); S.delegate = 'CPU' }
    S.detReady = true; S.detErr = '';
  } catch (e) { S.detErr = String(e && e.message || e); console.error(e) }
  S.detLoading = false;
}
function minScore() { return [0, 0.5, 0.38, 0.28][settings.sens] || 0.38 }
function needHits() { return [0, 3, 2, 1][settings.sens] || 2 }
function runDetect(t) {
  const v = S.video;
  if (!S.detReady || !settings.obj || v.readyState < 2 || !v.videoWidth) return;
  if (v.currentTime === S.lastVT || t - S.lastDet < Math.max(160, S.detMs * 1.6)) return;
  if (!(G.phase === 'play' && !G.paused) && !settings.boxes) return;
  S.lastVT = v.currentTime; S.lastDet = t;
  let res;
  try { const t0 = performance.now(); res = S.det.detectForVideo(v, t0); S.detMs = S.detMs * 0.85 + (performance.now() - t0) * 0.15 }
  catch (e) { S.detErr = String(e.message || e); return }
  const W = v.videoWidth, H = v.videoHeight;
  S.dets = (res && res.detections || []).map(d => ({ label: d.categories[0].categoryName, score: d.categories[0].score, x: d.boundingBox.originX / W, y: d.boundingBox.originY / H, w: d.boundingBox.width / W, h: d.boundingBox.height / H }))
    .filter(d => d.label !== 'person');
  judgeObjects(t / 1000);
}
function judgeObjects(now) {
  const w = curWord();
  if (!w || G.phase !== 'play' || G.paused || !(w.coco || []).length) return;
  const m = S.dets.filter(d => w.coco.includes(d.label) && d.score >= minScore());
  const area = m.reduce((a, d) => Math.max(a, d.w * d.h), 0);
  const elapsed = G.secs - G.left, H = S.hit;
  if (elapsed < GRACE) { if (m.length) { H.objStale = true; H.base = Math.max(H.base, area); H.baseN = Math.max(H.baseN, m.length) } return }
  // Something that was already in view when the word appeared counts once it leaves and comes back,
  // is brought clearly closer, or a second one shows up.
  if (!m.length) { if (H.objStale && now - (H.lastSeenObj || 0) > 0.6) H.objStale = false; H.n = 0; return }
  H.lastSeenObj = now;
  const ok = !H.objStale || area >= H.base * 1.4 || m.length > H.baseN;
  if (!ok) return;
  H.n = (now - H.last < 1.2) ? H.n + 1 : 1; H.last = now;
  H.box = m.sort((a, b) => b.w * b.h - a.w * a.h)[0];
  seen('👀 ' + w.en + '?');
  if (H.n >= needHits()) award('camera');
}

/* ---------- word-card reader (Tesseract.js, runs in a web worker on this computer) ---------- */
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s) }) }
async function loadOcr() {
  if (S.ocr || S.ocrLoading) return; S.ocrLoading = true;
  try {
    if (!window.Tesseract) await loadScript(TESS);
    const wk = await Tesseract.createWorker('eng', 1, {});
    await wk.setParameters({ tessedit_pageseg_mode: '6', tessedit_char_whitelist: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ' });
    S.ocr = wk; S.ocrReady = true; S.ocrErr = '';
  } catch (e) { S.ocrErr = String(e && e.message || e); console.error(e) }
  S.ocrLoading = false;
}
const ocrCan = document.createElement('canvas'), ocrCtx = ocrCan.getContext('2d', { willReadFrequently: true });
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c }
  return p[n];
}
function tokenIs(tok, target) {
  if (tok === target) return true;
  const tol = target.length >= 6 ? 2 : target.length >= 4 ? 1 : 0; // short words (cup, bag, bowl) must be exact or 1 off
  if (!tol || Math.abs(tok.length - target.length) > tol) return false;
  const d = lev(tok, target); if (d > tol) return false;
  for (const k of Object.keys(WORDS)) { const o = WORDS[k].en.toLowerCase().replace(/[^a-z]/g, ''); if (o !== target && lev(tok, o) <= d) return false } // grandpa vs grandma: must be closer to the target than to any other word
  return true;
}
// Find bright, card-like patches (paper cards) in a small copy of the frame, so the reader looks at the card instead of the whole room.
const fcCan = document.createElement('canvas'), fcCtx = fcCan.getContext('2d', { willReadFrequently: true });
function findCards(src, W, H) {
  const w = 160, h = Math.max(1, Math.round(160 * H / W)); fcCan.width = w; fcCan.height = h; fcCtx.drawImage(src, 0, 0, w, h);
  const d = fcCtx.getImageData(0, 0, w, h).data, N = w * h, L = new Float32Array(N);
  for (let i = 0; i < N; i++) L[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
  const srt = Array.from(L).sort((a, b) => a - b), thr = Math.max(165, srt[Math.floor(N * .5)] + 35);
  const seenPx = new Uint8Array(N), boxes = [];
  for (let i = 0; i < N; i++) {
    if (seenPx[i] || L[i] < thr) continue;
    const q = [i]; let n = 0, x0 = w, y0 = h, x1 = 0, y1 = 0; seenPx[i] = 1;
    while (q.length) {
      const j = q.pop(); n++; const px = j % w, py = (j / w) | 0;
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      for (const k of [j - 1, j + 1, j - w, j + w]) { if (k < 0 || k >= N || seenPx[k] || Math.abs((k % w) - px) > 1) continue; if (L[k] >= thr) { seenPx[k] = 1; q.push(k) } }
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    if (n > N * 0.01 && bw > 8 && bh > 4 && bw < w * 0.98) boxes.push({ x: Math.max(0, (x0 - 1) / w * W), y: Math.max(0, (y0 - 1) / h * H), w: Math.min(W, (bw + 2) / w * W), h: Math.min(H, (bh + 2) / h * H), n });
  }
  return boxes.sort((a, b) => b.n - a.n).slice(0, 2);
}
// dark ink -> black, everything else (paper, shadows, background corners) -> white
function binarize(ctx, w, h) {
  const id = ctx.getImageData(0, 0, w, h), d = id.data, n = w * h, hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) hist[(.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]) | 0]++;
  let acc = 0, lo = 0, hi = 255; for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc >= n * 0.03) { lo = i; break } }
  acc = 0; for (let i = 255; i >= 0; i--) { acc += hist[i]; if (acc >= n * 0.10) { hi = i; break } }
  const T = Math.min(140, (lo + hi) / 2);
  for (let i = 0; i < d.length; i += 4) { const o = (.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]) < T ? 0 : 255; d[i] = d[i + 1] = d[i + 2] = o }
  ctx.putImageData(id, 0, 0);
}
async function runOcr(t) {
  const v = S.video, w = curWord();
  if (!S.ocrReady || S.ocrBusy || !settings.ocr || !w || G.phase !== 'play' || G.paused || v.readyState < 2 || !v.videoWidth) return;
  if (t - S.lastOcr < 700) return;
  S.lastOcr = t; S.ocrBusy = true;
  const roundId = G.round;
  try {
    const VW = v.videoWidth, VH = v.videoHeight;
    const boxes = findCards(v, VW, VH);
    if (!boxes.length) boxes.push({ x: 0, y: 0, w: VW, h: VH });
    let words = [];
    S.ocrPass = (S.ocrPass || 0) + 1;
    const ang = [0, -6, 6][S.ocrPass % 3] * Math.PI / 180; // cards are rarely held straight: try a small tilt each pass
    for (const b of boxes) {
      const sc = Math.min(2, 420 / b.w);
      const cw = Math.max(1, Math.round(b.w * sc)), ch = Math.max(1, Math.round(b.h * sc)), pad = 24;
      ocrCan.width = cw + pad * 2; ocrCan.height = ch + pad * 2;
      ocrCtx.fillStyle = '#fff'; ocrCtx.fillRect(0, 0, ocrCan.width, ocrCan.height);
      ocrCtx.save(); ocrCtx.translate(ocrCan.width / 2, ocrCan.height / 2); ocrCtx.rotate(ang);
      ocrCtx.drawImage(v, b.x, b.y, b.w, b.h, -cw / 2, -ch / 2, cw, ch); ocrCtx.restore();
      binarize(ocrCtx, ocrCan.width, ocrCan.height);
      const r = await S.ocr.recognize(ocrCan);
      words = words.concat((r.data.words || []).map(x => ({ t: x.text.toLowerCase().replace(/[^a-z]/g, ''), c: x.confidence,
        bb: { x: b.x / VW, y: b.y / VH, w: b.w / VW, h: b.h / VH } })).filter(x => x.t.length >= 2));
    }
    S.ocrWords = words.map(x => x.t + '/' + Math.round(x.c));
    if (roundId !== G.round || G.phase !== 'play' || G.paused) return;
    const target = w.en.toLowerCase().replace(/[^a-z]/g, '');
    const hit = words.find(x => tokenIs(x.t, target) && x.c >= [0, 50, 30, 15][settings.sens]);
    const elapsed = G.secs - G.left, H = S.hit;
    H.staleBoxes = H.staleBoxes || [];
    // A card that was already showing when the word appeared does not count until it is picked up / moved.
    if (elapsed < OCR_BASE) { if (hit) H.staleBoxes.push(hit.bb); return }
    if (!hit) { if (!boxes.some(b => H.staleBoxes.some(sb => iou(sb, { x: b.x / v.videoWidth, y: b.y / v.videoHeight, w: b.w / v.videoWidth, h: b.h / v.videoHeight }) > 0.3))) H.staleMiss = (H.staleMiss || 0) + 1; if (H.staleMiss >= 2) H.staleBoxes = []; return }
    H.staleMiss = 0;
    if (H.staleBoxes.some(sb => iou(sb, hit.bb) > 0.6)) return;
    S.hit.box = hit.bb;
    award('card');
  } catch (e) { S.ocrErr = String(e && e.message || e) }
  finally { S.ocrBusy = false }
}

/* ---------- main loop ---------- */
const view = $('#view'), vctx = view.getContext('2d');
const fx = $('#fx'), fctx = fx.getContext('2d');
let DPR = 1, lastT = performance.now();
function sizeCanvases() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  const r = view.getBoundingClientRect();
  view.width = Math.max(1, Math.round(r.width * DPR)); view.height = Math.max(1, Math.round(r.height * DPR));
  fx.width = Math.round(innerWidth * DPR); fx.height = Math.round(innerHeight * DPR);
  fitAll();
}
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.25, (t - lastT) / 1000); lastT = t;
  runDetect(t); runOcr(t);
  updateGame(dt, t / 1000);
  draw(t / 1000);
  drawFx(dt);
}
function updateGame(dt, now) {
  if (G.paused) return;
  if (G.phase === 'play') {
    if (!S.camOk && S.source !== 'nocam' && S.source !== 'none') return; // camera hiccup: freeze the clock
    G.left = Math.max(0, G.left - dt);
    renderTimer();
    if (G.left <= 0) timeUp();
    if (performance.now() - lastSave > 500) saveG();
  } else if ((G.phase === 'win' || G.phase === 'timeup') && settings.auto && S.nextT && now >= S.nextT) { S.nextT = 0; next() }
}

/* ---------- game flow ---------- */
function curWord() { const k = G.deck[G.idx]; return k ? Object.assign({ key: k }, WORDS[k]) : null }
function selectedWords() { const out = []; for (const s of SECTIONS) if (G.sel.includes(s.id)) for (const w of s.words) if (WORDS[w] && !out.includes(w)) out.push(w); return out }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }
function goButton() {
  if (G.phase === 'setup' || G.phase === 'done') return startGame();
  if (G.paused) return resume();
  if (G.phase === 'win' || G.phase === 'timeup') return next();
}
async function startGame() {
  const words = selectedWords();
  if (!words.length) { $('#pickInfo').textContent = '👆 Tick at least one group of words first.'; return }
  if (S.mode === 'pad') {
    if (S.source !== 'local') await startPadCam();
  } else if (S.source === 'none') { S.source = 'nocam'; $('#pair').classList.add('hidden'); $('#noCamMsg').classList.remove('hidden'); conn('✋ No camera · tutor ✓ button (pair a phone any time: ☰ Words)', 'ok'); S.camOk = true }
  if (settings.ocr) loadOcr();
  if (settings.obj) loadDetector();
  G.deck = shuffle(words); G.idx = 0; G.retried = []; G.round = 0; G.paused = false;
  sfx('go'); say(['let_s_play']);
  setTimeout(() => beginRound(), 900);
}
function beginRound() {
  G.phase = 'play'; G.left = G.secs; G.round++; G.paused = false;
  S.hit = { n: 0, last: 0, base: 0, baseN: 0, stale: false, objStale: false, lastSeenObj: 0, box: null, by: '' };
  S.lastOcr = 0; S.ocrPass = 2;
  saveG(); showRound(true); sayPrompt(); sendWord();
}
function showRound(anim) {
  const w = curWord(); if (!w) return;
  $('#setup').classList.add('hidden'); $('#target').classList.remove('hidden');
  $('#tRound').textContent = 'Word ' + (G.idx + 1) + ' of ' + G.deck.length;
  const pic = PICS[w.key];
  $('#tPic').innerHTML = pic ? '<img alt="" src="' + pic + '">' : '<span class="emo">' + (w.emoji || '❓') + '</span>';
  $('#tWord').textContent = w.en;
  $('#tLine').textContent = 'Bring it! 🏃‍♂️';
  $('#tZhText').textContent = w.zh || ''; $('#tZhText').classList.add('hidden'); $('#tZh').textContent = '中文 🙈';
  const auto = [];
  if (settings.obj && (w.coco || []).length) auto.push('📷 real ' + w.en);
  if (settings.ocr) auto.push('🔤 word card');
  $('#tHow').textContent = (auto.length ? 'Camera checks: ' + auto.join(' · ') + ' · ' : '') + 'pictures: tutor ✓';
  if (anim) { const t = $('#target'); t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop') }
  $('#banner').classList.add('hidden'); $('#timer').classList.remove('hidden'); seen('');
  barFor('play'); renderTimer(); fitAll();
}
function sayPrompt() { const w = curWord(); if (w && inRound()) say([w.say || w.key]) }
function award(by) {
  if (G.paused && G.phase === 'play') { G.paused = false; hidePause() }
  if (G.phase !== 'play' && G.phase !== 'timeup') return; // ✓ also works just after "time's up" — late is fine!
  const w = curWord(); if (!w) return;
  G.phase = 'win'; G.stars++; S.hit.by = by; S.winT = performance.now() / 1000;
  saveG(); renderStars(true);
  const praise = ['great_job', 'yay', 'wonderful', 'you_did_it', 'super', 'good_job', 'hooray'];
  banner('win', '🎉', w.en + '!', '⭐');
  confetti(); sfx('win');
  say([w.yes || w.key, praise[Math.floor(Math.random() * praise.length)]]);
  seen(by === 'camera' ? '📷 The camera saw it!' : by === 'card' ? '🔤 The camera read the card!' : '');
  S.nextT = performance.now() / 1000 + 4.2;
  barFor('after'); sendWord();
}
function timeUp() {
  if (G.phase !== 'play') return;
  const w = curWord();
  G.phase = 'timeup'; G.left = 0; renderTimer();
  // gently try this word again later in the game (once)
  if (w && !G.retried.includes(w.key)) { G.retried.push(w.key); G.deck.push(w.key) }
  saveG();
  banner('soft', '🌈', "Time's up! Let's try another!", '');
  sfx('soft'); say(['timeup']);
  S.nextT = performance.now() / 1000 + 4;
  barFor('after'); sendWord();
}
function next() {
  if (!inRound()) return;
  G.idx++;
  if (G.idx >= G.deck.length) return allDone();
  beginRound();
}
function allDone() {
  G.phase = 'done'; G.paused = false; saveG();
  $('#timer').classList.add('hidden');
  banner('done', '🏆', 'All done! ⭐ ' + G.stars, '🎉');
  confetti(); setTimeout(confetti, 600); sfx('win'); say(['great_job_you_are_a_star']);
  $('#tRound').textContent = ''; $('#tLine').textContent = 'You are a star! 🌟';
  barFor('done'); sendWord();
}
function toSetup() { G.phase = 'setup'; G.paused = false; saveG(); hidePause(); setupView(); sendWord(); if (S.mode === 'pad' && S.source !== 'local') { $('#camNeed').classList.remove('hidden') } }
function setupView() {
  if (S.source === 'nocam') { S.source = 'none'; S.camOk = false; $('#noCamMsg').classList.add('hidden'); $('#pair').classList.remove('hidden'); conn('⏳ Waiting for phone · code ' + S.code, 'wait') }
  $('#target').classList.add('hidden'); $('#setup').classList.remove('hidden');
  $('#timer').classList.add('hidden'); $('#banner').classList.add('hidden'); seen('');
  renderSetup(); barFor('setup');
}
function pause(why) {
  if (!inRound() || G.paused) return;
  if (G.phase !== 'play') return; // between words there is no clock to stop
  G.paused = true; S.pauseWhy = why; saveG();
  try { speechSynthesis.cancel() } catch (e) { }
  if (why === 'camera') showPause('Waiting for the camera… 📷', 'The game goes on by itself when the camera is back (or tap ▶).');
  else showPause('Paused', 'Tap ▶ to keep playing');
  barFor('play');
}
function resume() {
  if (!G.paused) return;
  G.paused = false; S.pauseWhy = ''; hidePause(); saveG();
  if (S.mode === 'pad') padResume();
  if (G.phase === 'play') { G.left = Math.max(G.left, 3); S.hit.n = 0; sayPrompt() }
  barFor(G.phase === 'play' ? 'play' : 'after');
}
function showPause(title, sub) { $('#pauseTitle').textContent = title; $('#pauseSub').textContent = sub; $('#pauseOv').classList.remove('hidden'); $('#btnPause').textContent = '▶' }
function hidePause() { $('#pauseOv').classList.add('hidden'); $('#btnPause').textContent = '⏸' }
function barFor(mode) {
  const vis = { btnGo: mode !== 'play', btnGot: mode === 'play' || mode === 'after', btnSkip: mode === 'play' || mode === 'after', btnPause: mode === 'play', btnSay: mode === 'play' || mode === 'after', btnMenu: mode !== 'setup' };
  for (const [id, on] of Object.entries(vis)) $('#' + id).classList.toggle('hidden', !on);
  $('#btnGo').textContent = mode === 'setup' ? '▶ Start' : mode === 'done' ? '🔁 Play again' : '▶ Next';
  $('#btnGo').classList.toggle('main', true);
  if (mode === 'after' && settings.auto) $('#btnGo').classList.add('hidden');
  $('#modeBadge').textContent = (G.secs === 15 ? '🐆 Challenge · 15 s' : '🐢 Easy · 30 s');
}
function renderTimer() {
  const f = Math.max(0, Math.min(1, G.left / G.secs));
  $('#tArc').style.strokeDashoffset = String(326.7 * (1 - f));
  $('#tNum').textContent = String(Math.ceil(G.left));
  const el = $('#timer'); el.classList.toggle('mid', f <= 0.5 && f > 0.2); el.classList.toggle('low', f <= 0.2);
}
function renderStars(bump) { $('#starN').textContent = G.stars; if (bump) { const e = $('#stars'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump') } }
function banner(cls, i1, text, i2) {
  const b = $('#banner');
  b.className = 'banner ' + cls;
  b.innerHTML = '<span class="bnIcon">' + i1 + '</span><span class="bnText"></span>' + (i2 ? '<span class="bnIcon">' + i2 + '</span>' : '');
  b.querySelector('.bnText').textContent = text;
  fitBanner();
}
function seen(t) { const e = $('#seen'); e.textContent = t; e.classList.toggle('hidden', !t) }
function toggleZh() { const z = $('#tZhText'); const on = z.classList.toggle('hidden'); $('#tZh').textContent = on ? '中文 🙈' : '中文 🐵' }

/* ---------- setup picker ---------- */
function renderSetup() {
  const box = $('#sections'); box.innerHTML = '';
  const months = [...new Set(SECTIONS.map(s => s.month))];
  for (const m of months) {
    const secs = SECTIONS.filter(s => s.month === m);
    const all = secs.every(s => G.sel.includes(s.id));
    const div = document.createElement('div'); div.className = 'month';
    div.innerHTML = '<div class="mHead"><span>' + esc(m) + '</span><button class="mini ghost">' + (all ? 'Clear' : 'Pick all') + '</button></div><div class="secs"></div>';
    div.querySelector('.mHead button').onclick = () => { if (all) G.sel = G.sel.filter(id => !secs.some(s => s.id === id)); else for (const s of secs) if (!G.sel.includes(s.id)) G.sel.push(s.id); saveG(); renderSetup() };
    for (const s of secs) {
      const b = document.createElement('button'); b.className = 'sec' + (G.sel.includes(s.id) ? ' on' : ''); b.dataset.id = s.id;
      b.innerHTML = '<span class="ck"></span><span class="si">' + s.icon + '</span><span>' + esc(s.title) + ' <span class="sn">' + esc(s.words.map(w => (WORDS[w] || {}).en || w).join(', ')) + (s.note ? ' · ' + esc(s.note) : '') + '</span></span>';
      b.onclick = () => { if (G.phase !== 'setup' && G.phase !== 'done') return; G.sel = G.sel.includes(s.id) ? G.sel.filter(x => x !== s.id) : G.sel.concat(s.id); saveG(); renderSetup() };
      div.querySelector('.secs').appendChild(b);
    }
    box.appendChild(div);
  }
  document.querySelectorAll('.modeBtn').forEach(b => b.classList.toggle('on', +b.dataset.mode === G.secs));
  const n = selectedWords().length;
  $('#pickInfo').textContent = n ? n + ' words · ' + (G.secs === 15 ? '15' : '30') + ' seconds each' : '👆 Tick at least one group of words.';
  $('#modeBadge').textContent = (G.secs === 15 ? '🐆 Challenge · 15 s' : '🐢 Easy · 30 s');
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])) }

/* ---------- keys ---------- */
function onKey(e) {
  if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (!$('#settings').classList.contains('hidden')) { if (e.key === 'Escape') $('#settings').classList.add('hidden'); return }
  const k = e.key.toLowerCase();
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); unlockAudio(); if (G.paused) resume(); else if (G.phase === 'play' || G.phase === 'timeup') award('tutor'); else goButton() }
  else if (k === 'n') { unlockAudio(); next() }
  else if (k === 'p') { if (G.paused) { unlockAudio(); resume() } else pause('tutor') }
  else if (k === 'r') { unlockAudio(); sayPrompt() }
  else if (k === 'f') toggleFull();
}
function toggleFull() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => { }) }

/* ---------- drawing ---------- */
function videoRect() {
  const W = view.width, H = view.height, vw = S.video.videoWidth || 16, vh = S.video.videoHeight || 9;
  const s = Math.min(W / vw, H / vh); return { x: (W - vw * s) / 2, y: (H - vh * s) / 2, w: vw * s, h: vh * s };
}
function draw(now) {
  const c = vctx, W = view.width, H = view.height;
  c.fillStyle = '#2B2340'; c.fillRect(0, 0, W, H);
  if ((S.source === 'phone' || S.source === 'local') && S.video.readyState >= 2 && S.video.videoWidth && S.mode !== 'pad') {
    const r = videoRect();
    c.save();
    // never mirror the frame used for boxes here in a way that would affect OCR — OCR reads S.video directly
    if (settings.mirror) { c.translate(W, 0); c.scale(-1, 1) }
    c.drawImage(S.video, settings.mirror ? W - r.x - r.w : r.x, r.y, r.w, r.h);
    c.restore();
    const box = (b, col, lw, label) => {
      let x = r.x + b.x * r.w; const y = r.y + b.y * r.h, w = b.w * r.w, h = b.h * r.h;
      if (settings.mirror) x = W - x - w;
      c.strokeStyle = col; c.lineWidth = lw * DPR; c.strokeRect(x, y, w, h);
      if (label) { c.font = (16 * DPR) + 'px Fredoka, sans-serif'; c.fillStyle = col; const tw = c.measureText(label).width; c.fillRect(x, y - 22 * DPR, tw + 10 * DPR, 22 * DPR); c.fillStyle = '#2B2340'; c.fillText(label, x + 5 * DPR, y - 6 * DPR) }
    };
    if (settings.boxes) for (const d of S.dets) box(d, '#9EE6FF', 2, d.label + ' ' + Math.round(d.score * 100) + '%');
    if (G.phase === 'win' && S.hit.box && (S.hit.by === 'camera' || S.hit.by === 'card') && now - (S.winT || 0) < 4) box(S.hit.box, '#FFC53D', 6, '');
  }
}
function fitFont(el, maxWidth, minPx = 14) {
  if (!el || maxWidth <= 8) return;
  let size = parseFloat(getComputedStyle(el).fontSize) || 32;
  let guard = 0;
  while (el.scrollWidth > maxWidth + 0.5 && size > minPx && guard++ < 40) { size = Math.max(minPx, size * (maxWidth / Math.max(el.scrollWidth, 1)) * 0.98); el.style.fontSize = size + 'px' }
}
function fitBanner() {
  const bn = $('#banner'), stage = $('#stage');
  if (bn.classList.contains('hidden')) return;
  bn.style.fontSize = Math.min(stage.clientHeight * 0.2, stage.clientWidth * 0.12, 110) + 'px';
  fitFont(bn, stage.clientWidth * 0.92, 14);
}
function fitAll() {
  const w = $('#tWord'); if (w) { w.style.fontSize = ''; fitFont(w, $('#left').clientWidth * 0.92, 18) }
  fitBanner();
}

/* ---------- confetti ---------- */
const parts = [];
function confetti() {
  const sr = $('#stage').getBoundingClientRect();
  const x0 = (sr.left + sr.width / 2) * DPR, y0 = (sr.top + sr.height * 0.45) * DPR;
  for (let i = 0; i < 180; i++) {
    const a = Math.random() * Math.PI * 2, sp = (4 + Math.random() * 12) * DPR;
    parts.push({ x: x0, y: y0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 8 * DPR, r: (5 + Math.random() * 7) * DPR, rot: Math.random() * 6, vr: Math.random() * .4 - .2,
      c: ['#FF5E57', '#FFC53D', '#21A366', '#FF8FD8', '#2F80ED', '#8C5CFF'][i % 6], life: 2.4 + Math.random() });
  }
}
function drawFx(dt) {
  fctx.clearRect(0, 0, fx.width, fx.height);
  for (let i = parts.length - 1; i >= 0; i--) {
    const q = parts[i];
    q.vy += 0.45 * DPR; q.vx *= 0.99; q.x += q.vx; q.y += q.vy; q.rot += q.vr; q.life -= dt;
    if (q.life <= 0 || q.y > fx.height + 40) { parts.splice(i, 1); continue }
    fctx.save(); fctx.translate(q.x, q.y); fctx.rotate(q.rot); fctx.fillStyle = q.c; fctx.globalAlpha = Math.min(1, q.life);
    fctx.fillRect(-q.r / 2, -q.r / 4, q.r, q.r / 2); fctx.restore();
  }
}

/* ---------- sound + voice (Iris clips from AjieLand, device voice for the rest) ---------- */
let AC = null;
let ttsUnlocked = false;
function unlockAudio() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume() } catch (e) { }
  decodeAll();
  if (!ttsUnlocked && 'speechSynthesis' in window) {
    ttsUnlocked = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.rate = 1; speechSynthesis.speak(u) } catch (e) { }
  }
}
function tone(f, t0, d, type = 'sine', g = 0.16) {
  if (!AC || !settings.sfx) return; const o = AC.createOscillator(), a = AC.createGain();
  o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, AC.currentTime + t0);
  a.gain.linearRampToValueAtTime(g, AC.currentTime + t0 + 0.01); a.gain.exponentialRampToValueAtTime(0.0008, AC.currentTime + t0 + d);
  o.connect(a).connect(AC.destination); o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + d + 0.05);
}
function sfx(k) {
  if (!AC) return;
  if (k === 'go') { tone(660, 0, .16, 'triangle', .12); tone(880, .12, .16, 'triangle', .12); tone(1175, .24, .3, 'triangle', .12) }
  if (k === 'win') [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .08, .38, 'triangle', .15));
  if (k === 'soft') [392, 494, 587, 784].forEach((f, i) => tone(f, i * .14, .5, 'sine', .1)); // gentle "bloop-bloop" up — not a fail sound
}
const RAW = {}, BUF = {};
let voiceLoaded = false;
async function loadVoice() {
  try { const r = await fetch('voice.json?v=2'); Object.assign(RAW, await r.json()); voiceLoaded = true; if (AC) decodeAll() } catch (e) { console.warn('voice pack', e) }
}
function b64ToBuf(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer }
function decodeAll() {
  if (!AC || !voiceLoaded) return;
  for (const k of Object.keys(RAW)) if (!BUF[k]) BUF[k] = AC.decodeAudioData(b64ToBuf(RAW[k])).catch(() => null);
}
let sayId = 0, curSrc = null;
async function say(keys) {
  if (!settings.voice) return;
  const id = ++sayId;
  try { curSrc && curSrc.stop() } catch (e) { } try { speechSynthesis.cancel() } catch (e) { }
  for (const k of keys) {
    if (id !== sayId) return;
    if (RAW[k] && AC) {
      if (!BUF[k]) decodeAll();
      const buf = await BUF[k];
      if (id !== sayId) return;
      if (buf) { await new Promise(res => { const s = AC.createBufferSource(); s.buffer = buf; s.connect(AC.destination); s.onended = res; curSrc = s; s.start(); setTimeout(res, buf.duration * 1000 + 300) }); continue }
    }
    await speak(LINES[k] || k);
  }
}
let voices = [];
function loadVoices() { try { voices = speechSynthesis.getVoices() } catch (e) { } }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices }
function pickVoice() {
  const en = voices.filter(v => /^en(-|_)?/i.test(v.lang));
  for (const r of [/Aria/i, /Jenny/i, /Samantha/i, /Google US English/i, /Zira/i, /female/i]) { const v = en.find(v => r.test(v.name)); if (v) return v }
  return en.find(v => /en-US/i.test(v.lang)) || en[0] || null;
}
function speak(text) {
  return new Promise(res => {
    if (!('speechSynthesis' in window)) return res();
    try {
      const u = new SpeechSynthesisUtterance(text);
      const v = pickVoice(); if (v) u.voice = v;
      u.lang = 'en-US'; u.rate = 0.88; u.pitch = 1.1; u.onend = res; u.onerror = res;
      speechSynthesis.speak(u); setTimeout(res, 4000);
    } catch (e) { res() }
  });
}

/* ---------- printable word cards (big letters the camera can read) ---------- */
function printCards() {
  const words = selectedWords(); if (!words.length) { alert('Tick some words first.'); return }
  const cards = words.map(k => { const w = WORDS[k], p = PICS[k]; return '<div class="c"><div class="p">' + (p ? '<img src="' + p + '">' : '<span>' + (w.emoji || '') + '</span>') + '</div><div class="w">' + esc(w.en) + '</div></div>' }).join('');
  const win = window.open('', '_blank'); if (!win) return;
  win.document.write('<!doctype html><title>Bring It! word cards</title><style>@page{size:A4 landscape;margin:10mm}body{margin:0;font-family:Arial,Helvetica,sans-serif}.c{height:180mm;display:flex;flex-direction:column;align-items:center;justify-content:center;page-break-after:always;border:2px dashed #ccc}.p img{height:95mm}.p span{font-size:80mm;line-height:1}.w{font-size:62mm;font-weight:900;letter-spacing:.04em;line-height:1.05}.tip{font-size:14pt;padding:6mm}@media print{.tip{display:none}}</style><div class="tip">Tip: print, then fold or cut each card. Fold the picture behind if you want a word-only card (the camera reads thick, dark letters best).</div>' + cards);
  win.document.close(); setTimeout(() => { try { win.print() } catch (e) { } }, 600);
}

/* ---------- settings ---------- */
function bindSettings() {
  const map = { sObj: 'obj', sOcr: 'ocr', sVoice: 'voice', sSfx: 'sfx', sMirror: 'mirror', sBoxes: 'boxes', sAuto: 'auto' };
  for (const [id, k] of Object.entries(map)) {
    $('#' + id).checked = !!settings[k];
    $('#' + id).onchange = e => { settings[k] = e.target.checked; saveSettings(); if (k === 'obj' && settings.obj) loadDetector(); if (k === 'ocr' && settings.ocr && inRound()) loadOcr(); if (k === 'auto') barFor(G.phase === 'play' ? 'play' : G.phase === 'setup' ? 'setup' : G.phase === 'done' ? 'done' : 'after') };
  }
  $('#sModel').value = settings.model;
  $('#sModel').onchange = e => { settings.model = e.target.value; saveSettings(); try { S.det && S.det.close() } catch (er) { } S.det = null; S.detReady = false; if (settings.obj) loadDetector() };
  $('#sSens').value = String(settings.sens);
  $('#sSens').onchange = e => { settings.sens = +e.target.value; saveSettings() };
  $('#sReset').onclick = () => { if (confirm('Set the stars back to 0?')) { G.stars = 0; saveG(); renderStars() } };
}
function diag() {
  $('#diag').textContent = 'Version ' + VERSION + ' · object model: ' + (S.detReady ? 'ready (' + S.delegate + ', ' + Math.round(S.detMs) + ' ms)' : S.detErr ? 'error: ' + S.detErr : settings.obj ? 'loading…' : 'off') +
    ' · word reader: ' + (S.ocrReady ? 'ready' : S.ocrErr ? 'error: ' + S.ocrErr : settings.ocr ? 'loads when the game starts' : 'off') + ' · Iris clips: ' + Object.keys(RAW).length;
}

/* ---------- test hooks ---------- */
window.BRING_API = { findCards, award, timeUp, next, pause, resume, startGame, beginRound, toSetup, curWord, setLeft: s => { G.left = s }, selectedWords, tokenIs, startPadCam, flipPadCam, leaveToSetup, ask };

/* ---------- route ---------- */
if (params.has('cam')) startPhone();
else if (params.has('ipad') || params.has('pad')) startPad();
else if (params.has('screen')) startBig();
else if (params.has('camera')) startPhone();
