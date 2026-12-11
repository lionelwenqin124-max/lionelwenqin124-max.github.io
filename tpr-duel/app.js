// TPR Duel — big screen + phone camera (PeerJS) + MediaPipe pose. No data leaves the devices except the WebRTC video between them.
import { L, vis, dist, mid, leniency as leniencyFromSens, assignPlayers, markMissing, showStepIn, noteStanding, edgeCut, edgeHintState, ruleMatch as matchRule, pushHistory, resetGates, verticalShift, lensCovered, GM_W, GM_H } from './pose_rules.js?v=8';
const $ = s => document.querySelector(s);
const VERSION = 'v7';
const PREFIX = 'yms-tprduel-v1-';
const VISION = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODELS = {
  lite: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
  full: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task'
};
const params = new URLSearchParams(location.search);

/* ---------------- actions ---------------- */
const RULES = {
  wave: 'Wave (hand up, moving)', handsup: 'Hands up (both)', pointself: 'Point to yourself (hand on chest)',
  thumbsup: 'Thumbs up (hand up in front)', rainbow: 'Rainbow (hands meet over head)', jump: 'Jump',
  touchhead: 'Touch your head', clap: 'Clap', toes: 'Touch your toes (hands below knees)', armsout: 'Arms out wide (like a T)'
};
const DEFAULT_ACTIONS = [
  { id: 'wave', rule: 'wave', icon: '👋', en: 'Wave hello!', zh: '揮揮手說 Hello', on: true },
  { id: 'handsup', rule: 'handsup', icon: '🙌', en: 'Hands up!', zh: '雙手舉高', on: true },
  { id: 'pointself', rule: 'pointself', icon: '🙋', en: 'My name is…', zh: '指著自己', on: true },
  { id: 'thumbsup', rule: 'thumbsup', icon: '👍', en: "I'm fine!", zh: '比讚：我很好', on: true },
  { id: 'rainbow', rule: 'rainbow', icon: '🌈', en: 'Make a rainbow!', zh: '單手或雙手在頭上做彩虹', on: true },
  { id: 'jump', rule: 'jump', icon: '🦘', en: 'Jump!', zh: '跳一跳', on: true },
  { id: 'touchhead', rule: 'touchhead', icon: '🙆', en: 'Touch your head!', zh: '摸摸頭', on: true },
  { id: 'clap', rule: 'clap', icon: '👏', en: 'Clap your hands!', zh: '拍拍手', on: true },
  { id: 'toes', rule: 'toes', icon: '🦶', en: 'Touch your toes!', zh: '彎腰摸腳趾', on: true },
  { id: 'armsout', rule: 'armsout', icon: '✈️', en: 'Arms out wide!', zh: '雙手張開像飛機', on: true },
];
// Real Iris clips live in window.IRIS_CLIPS (iris_clips.js, data URIs). Browser voice is only a fallback if a clip fails to load.
const IRIS_CLIPS = window.IRIS_CLIPS || {};

const DEFAULT_SETTINGS = { sens: 3, fill: 2.5, drain: true, auto: true, zh: true, mirror: true, voice: true, dots: false, model: 'full' };
const LS_S = 'tprduel_settings_v1', LS_A = 'tprduel_actions_v2', LS_CODE = 'tprduel_code_v1', LS_SCORE = 'tprduel_score_v1';
let settings = Object.assign({}, DEFAULT_SETTINGS, safeJSON(localStorage.getItem(LS_S)));
let actions = safeJSON(localStorage.getItem(LS_A)) || clone(DEFAULT_ACTIONS);
// v7: the rainbow card now says one hand or two (saved copies of the old default text are updated)
for (const a of actions) if (a && a.id === 'rainbow' && a.zh === '雙手在頭上做彩虹') a.zh = '單手或雙手在頭上做彩虹';
const LS_LOG = 'tprduel_log_v1';
function safeJSON(s) { try { return s ? JSON.parse(s) : null } catch (e) { return null } }
function clone(o) { return JSON.parse(JSON.stringify(o)) }
function saveSettings() { localStorage.setItem(LS_S, JSON.stringify(settings)) }
function saveActions() { localStorage.setItem(LS_A, JSON.stringify(actions)) }

/* ---------------- routing ---------------- */
function show(id) { for (const s of document.querySelectorAll('.screen')) s.classList.toggle('hidden', s.id !== id) }
$('#goBig').onclick = () => { history.replaceState(null, '', '?screen'); startBig() };
$('#goCam').onclick = () => { history.replaceState(null, '', '?camera'); startPhone() };

/* =====================================================================
   PHONE (camera) side
   ===================================================================== */
const P = { peer: null, call: null, conn: null, stream: null, facing: 'environment', code: '', retryT: 0, lastPong: 0, hb: 0, live: false, wake: null };
function startPhone() {
  show('phone');
  const c = (params.get('cam') || '').replace(/\D/g, '').slice(0, 4);
  if (c) $('#pCode').value = c;
  $('#pCode').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4) });
  $('#pStart').onclick = phoneGo;
  $('#pCode').addEventListener('keydown', e => { if (e.key === 'Enter') phoneGo() });
  $('#pFlip').onclick = phoneFlip;
  $('#pStop').onclick = phoneStop;
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && P.live) phoneResume() });
  window.TPR_PHONE = P;
  setInterval(() => { if (P.live && P.okSince && Date.now() - P.okSince >= 5000) $('#pLive').classList.add('calm') }, 500);
  $('#phone').addEventListener('pointerdown', e => { if (e.target.closest('.pCtrls')) return; if (P.okSince) { P.okSince = Date.now(); $('#pLive').classList.remove('calm') } });
}
function pStatus(txt, cls) {
  const el = $('#pStatus'); el.textContent = txt; el.className = 'pStatus ' + cls;
  // v7: once the picture is flowing, fade the big hint away after ~5 s so the preview is clean (tap the screen to show it again)
  if (cls === 'ok') { if (!P.okSince) P.okSince = Date.now() } else { P.okSince = 0; $('#pLive').classList.remove('calm') }
}
async function getCam(facing) {
  return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } } });
}
async function phoneGo() {
  const code = $('#pCode').value.replace(/\D/g, '');
  if (code.length !== 4) { $('#pErr').textContent = 'Please type the 4-number code.'; return }
  $('#pErr').textContent = '';
  P.code = code;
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
  });
  clearInterval(P.hb);
  P.hb = setInterval(() => {
    if (!P.live) return;
    try { if (P.conn && P.conn.open) P.conn.send({ t: 'ping', at: Date.now() }) } catch (e) { }
    if (!P.lastPong && P.callAt && Date.now() - P.callAt > 15000 && !(P.conn && P.conn.open)) { P.callAt = 0; phoneRetry(0); return } // never got through: try again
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
  try {
    P.stream && P.stream.getTracks().forEach(t => t.stop());
    P.stream = await getCam(P.facing);
  } catch (e) { pStatus('Could not switch camera', 'bad'); return }
  $('#pv').srcObject = P.stream;
  $('#pv').style.transform = P.facing === 'user' ? 'scaleX(-1)' : '';
  $('#pFlipT').textContent = P.facing === 'environment' ? 'Front camera' : 'Back camera';
  const track = P.stream.getVideoTracks()[0];
  const sender = P.call && P.call.peerConnection && P.call.peerConnection.getSenders().find(s => s.track && s.track.kind === 'video');
  if (sender) { try { await sender.replaceTrack(track) } catch (e) { phoneCall() } } else phoneCall();
  try { P.conn && P.conn.open && P.conn.send({ t: 'facing', facing: P.facing }) } catch (e) { }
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
  peer: null, code: '', call: null, conn: null, source: 'none', idTries: 0, lastPing: 0,
  video: document.createElement('video'),
  pose: null, poseReady: false, poseErr: '', delegate: '', lastVT: -1, lastDet: 0, detMs: 0, fps: 0,
  state: 'setup', round: 0, act: null, lastActId: '', phaseT: 0, winT: 0,
  score: { A: 0, B: 0 },
  pl: { A: newPlayer(), B: newPlayer() },
  vw: 0, vh: 0, lastFrameT: 0, frozenSince: 0,
  cam: 0, gm: null, gmAt: 0, covered: 0, blockedSince: 0, blockedOff: 0, blockedShow: false, goAt: 0, roundStart: 0,
};
function newPlayer() { return { present: false, lm: null, U: 0, level: 0, match: false, matchAt: 0, hist: [], foot: [], gate: {}, lastJump: -9, lastClap: -9, lastWave: -9, lastSeen: 0, milestone: 0, baseShY: null, baseNoseY: null, baseU: 0 } }
S.video.muted = true; S.video.playsInline = true; S.video.autoplay = true; S.video.setAttribute('playsinline', '');
window.TPR = S;

let bigStarted = false;
function startBig() {
  show('big');
  if (bigStarted) return; bigStarted = true;
  const sc = safeJSON(localStorage.getItem(LS_SCORE)); if (sc) S.score = sc;
  renderScores(); applyZh();
  $('#shortUrl').textContent = (location.host + location.pathname).replace(/index\.html$/, '').replace(/\/$/, '');
  $('#btnGo').onclick = () => { unlockAudio(); goButton() };
  $('#btnSnap').onclick = snap;
  $('#btnFull').onclick = toggleFull;
  $('#btnReset').onclick = () => { if (confirm('Reset the score to 0 : 0?')) { S.score = { A: 0, B: 0 }; S.round = 0; saveScore(); renderScores(); setIdle() } };
  $('#btnSettings').onclick = openSettings;
  $('#sClose').onclick = closeSettings;
  $('#useLocal').onclick = useLocalCam;
  $('#newCode').onclick = () => { S.code = rand4(); localStorage.setItem(LS_CODE, S.code); S.idTries = 0; screenPeer() };
  document.querySelectorAll('[data-adj]').forEach(b => b.onclick = () => { const [t, d] = b.dataset.adj.split(','); addScore(t, +d) });
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', sizeCanvases);
  sizeCanvases();
  S.code = localStorage.getItem(LS_CODE) || rand4();
  screenPeer();
  loadPose();
  preloadClips();
  requestAnimationFrame(loop);
  setInterval(watchdog, 1000);
  setInterval(fsHint, 800); fsHint();
}
function rand4() { return String(1000 + Math.floor(Math.random() * 9000)) }

/* ---------- connection (big screen) ---------- */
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
    if (e.type === 'unavailable-id') {
      // the same code may still be held for a few seconds after a page reload: retry it, then pick a new one
      S.idTries++;
      if (S.idTries >= 3) { S.code = rand4(); S.idTries = 0 }
      peer.destroy(); setTimeout(screenPeer, 2500); return;
    }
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
    c.on('data', d => {
      if (!d) return;
      S.lastPing = Date.now();
      if (d.t === 'ping') c.send({ t: 'pong' });
      if (d.t === 'hello') c.send({ t: 'ack' });
    });
  });
}
function drawQR() {
  const url = location.origin + location.pathname + '?cam=' + S.code;
  try { const q = qrcode(0, 'M'); q.addData(url); q.make(); $('#qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }) }
  catch (e) { $('#qr').textContent = '' }
}
function attachStream(st, src) {
  S.source = src;
  S.video.srcObject = st;
  S.video.play().catch(() => { });
  S.lastVT = -1; S.frozenSince = 0;
  $('#pair').classList.add('hidden');
  conn(src === 'phone' ? '🟢 Phone camera connected · ' + S.code : '💻 This computer’s camera', 'ok');
  if (S.state === 'setup') setIdle();
}
function phoneLost() {
  if (S.source !== 'phone') return;
  conn('🟡 Phone disconnected — waiting for it to come back · ' + S.code, 'wait');
}
async function useLocalCam() {
  try {
    const st = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    attachStream(st, 'local');
  } catch (e) { pairStat('No camera on this computer (' + e.name + '). Use the phone.') }
}
function watchdog() {
  // frozen video detection
  const v = S.video;
  if (S.source !== 'none') {
    if (v.currentTime !== S.lastWT) { S.lastWT = v.currentTime; S.frozenSince = 0 }
    else if (!S.frozenSince) S.frozenSince = Date.now();
    if (S.source === 'phone' && S.frozenSince && Date.now() - S.frozenSince > 4000) {
      conn('🟡 No picture from the phone — is the phone page still open?', 'wait');
    }
  }
}

/* ---------- pose model ---------- */
async function loadPose() {
  pairStat2('Loading the body tracker…');
  try {
    const vision = await import(VISION + '/vision_bundle.mjs');
    const files = await vision.FilesetResolver.forVisionTasks(VISION + '/wasm');
    const mk = delegate => vision.PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODELS[settings.model] || MODELS.full, delegate },
      runningMode: 'VIDEO', numPoses: 4,
      minPoseDetectionConfidence: 0.45, minPosePresenceConfidence: 0.45, minTrackingConfidence: 0.45,
    });
    if (params.has('cpu')) { S.pose = await mk('CPU'); S.delegate = 'CPU' }
    else try { S.pose = await mk('GPU'); S.delegate = 'GPU' } catch (e) { S.pose = await mk('CPU'); S.delegate = 'CPU' }
    S.poseReady = true; S.poseErr = '';
    pairStat2('');
  } catch (e) {
    S.poseErr = String(e && e.message || e);
    pairStat2('Body tracker failed to load — check the internet and press Ctrl+F5.');
    console.error(e);
  }
}
function pairStat2(t) { S.poseMsg = t }

/* ---------- main loop ---------- */
const view = $('#view'), vctx = view.getContext('2d');
const off = document.createElement('canvas'), octx = off.getContext('2d');
const fx = $('#fx'), fctx = fx.getContext('2d');
let DPR = 1, lastT = performance.now();
function sizeCanvases() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  const r = view.getBoundingClientRect();
  view.width = Math.max(1, Math.round(r.width * DPR)); view.height = Math.max(1, Math.round(r.height * DPR));
  off.width = view.width; off.height = view.height;
  fx.width = Math.round(innerWidth * DPR); fx.height = Math.round(innerHeight * DPR);
  fitOverlays();
}
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.25, (t - lastT) / 1000); lastT = t;
  const v = S.video;
  if (v.readyState >= 2 && v.videoWidth) {
    S.vw = v.videoWidth; S.vh = v.videoHeight;
    if (S.poseReady && v.currentTime !== S.lastVT && t - S.lastDet > 28) {
      S.lastVT = v.currentTime; S.lastDet = t;
      try {
        const t0 = performance.now();
        const res = S.pose.detectForVideo(v, t0);
        S.detMs = S.detMs * 0.9 + (performance.now() - t0) * 0.1;
        S.fps = S.fps * 0.9 + 0.1 * (1000 / Math.max(16, t - (S.prevDet || t - 33))); S.prevDet = t;
        sampleMotion(v);
        takePoses(res && res.landmarks || [], t / 1000);
      } catch (e) { S.poseErr = String(e.message || e) }
    }
  }
  updateGame(dt, t / 1000);
  draw(t / 1000);
  drawFx(dt);
}

/* ---------- picture motion + covered lens (v7) ---------- */
const gmc = document.createElement('canvas'); gmc.width = GM_W; gmc.height = GM_H;
const gmx = gmc.getContext('2d', { willReadFrequently: true });
function sampleMotion(v) {
  try {
    gmx.drawImage(v, 0, 0, GM_W, GM_H);
    const d = gmx.getImageData(0, 0, GM_W, GM_H).data, g = new Uint8Array(GM_W * GM_H);
    for (let i = 0; i < g.length; i++) g[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8;
    S.covered = lensCovered(g) ? S.covered + 1 : 0;
    if (S.gm) { const dy = verticalShift(S.gm, g); if (dy != null && Math.abs(dy) < 3.8) S.cam += dy * (S.vh / GM_H) }   // whole-picture shake, in video px
    S.gm = g;
  } catch (e) { }
}

/* ---------- pose → players ---------- */
function takePoses(list, now) {
  const W = S.vw, H = S.vh;
  const cands = [];
  for (const raw of list) {
    // to pixel coords in DISPLAY space (mirrored if needed)
    const lm = raw.map(p => ({ x: (settings.mirror ? 1 - p.x : p.x) * W, y: p.y * H, v: p.visibility == null ? 1 : p.visibility }));
    const sh = vis(lm[L.lsh]) && vis(lm[L.rsh]);
    if (!sh) continue;
    const sw = dist(lm[L.lsh], lm[L.rsh]);
    const shm = mid(lm[L.lsh], lm[L.rsh]);
    let torso = 0;
    if (vis(lm[L.lhip]) && vis(lm[L.rhip])) torso = dist(shm, mid(lm[L.lhip], lm[L.rhip]));
    const U = Math.max(sw, torso * 0.62, H * 0.02);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of lm) if (p.v > 0.35) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y) }
    const size = U * U; // bigger = closer to camera
    cands.push({ lm, U, shm, size, cx: shm.x, x0, x1, y0, y1 });
  }
  // keep the 2 main people (v7: follow the same bodies, so a bystander or a blocked lens does not swap A / B)
  const picked = assignPlayers(cands, W, H, now, S.pl.A, S.pl.B);
  S.blockedPose = !!picked.blocked;
  setPlayer('A', picked.a, now); setPlayer('B', picked.b, now);
}
function setPlayer(k, c, now) {
  const p = S.pl[k];
  if (!c) { markMissing(p, now); return } // keep last pose during ~1 s grace
  p.present = true; p.lastSeen = now; p.lm = c.lm; p.U = c.U; p.box = c;
  p.frameW = S.vw; p.frameH = S.vh;
  noteStanding(p, now, S.vh);
  pushHistory(p, { lm: c.lm, U: c.U, shm: c.shm, cam: S.cam }, now);
  const ok = matchRule(S.act ? S.act.rule : null, p, now, { sens: settings.sens, W: S.vw, H: S.vh });
  if (ok) p.matchAt = now;
  p.rawMatch = ok;
}
function leniency() { return leniencyFromSens(settings.sens) }

/* ---------- game ---------- */
function enabledActs() { return actions.filter(a => a.on && RULES[a.rule]) }
function setIdle() {
  S.state = 'idle'; S.act = null;
  setCard('🤸', 'Ready to play?', '準備好了嗎？');
  setPhase('', '');
  $('#btnGo').textContent = '▶ Start';
  resetMeters();
}
function goButton() {
  if (S.state === 'setup') { pairStat('Connect the phone first (or use this computer’s camera).'); return }
  if (S.state === 'idle' || S.state === 'win') nextRound();
  else nextRound(); // skip
}
function nextRound(forceId) {
  if (S.act && (S.state === 'play' || S.state === 'ready')) logRound('skip');
  const list = enabledActs();
  if (!list.length) { setCard('⚙️', 'Turn on some actions', '請到設定打開動作'); return }
  let act;
  if (forceId) act = actions.find(a => a.id === forceId) || list[0];
  else { const pool = list.length > 1 ? list.filter(a => a.id !== S.lastActId) : list; act = pool[Math.floor(Math.random() * pool.length)] }
  S.act = act; S.lastActId = act.id;
  S.round++; $('#roundN').textContent = S.round;
  resetMeters();
  setCard(act.icon, act.en, act.zh);
  $('#banner').classList.add('hidden');
  S.state = 'ready'; S.phaseT = performance.now() / 1000; S.roundStart = S.phaseT; S.goAt = 0;
  setPhase('Ready…', 'ready');
  $('#btnGo').textContent = '⏭ Skip';
  say('act_' + act.id, act.en);
}
function resetMeters() { for (const k of ['A', 'B']) { const p = S.pl[k]; p.level = 0; p.milestone = 0; p.matchAt = -9; resetGates(p) } }
function setCard(icon, en, zh) {
  $('#actIcon').textContent = icon; $('#actWord').textContent = en; $('#actZh').textContent = zh || '';
  const c = $('#card'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  fitActTitle();
}
function setPhase(t, cls) { const el = $('#phase'); el.textContent = t; el.className = cls }
function applyZh() { $('#actZh').style.display = settings.zh ? '' : 'none' }

function updateGame(dt, now) {
  if (S.state === 'ready' && now - S.phaseT > 1.9) { S.state = 'play'; S.goAt = now; setPhase('GO!', 'go'); sfx('go') }
  const playing = S.state === 'play';
  for (const k of ['A', 'B']) {
    const p = S.pl[k];
    p.match = p.present && S.act && (now - p.matchAt) < 0.25; // short grace so flicker doesn't stop the meter
    if (playing && p.present) {
      if (p.match) p.level = Math.min(1, p.level + dt / settings.fill);
      else if (settings.drain) p.level = Math.max(0, p.level - dt * 0.12);
      const m = Math.floor(p.level * 4);
      if (m > p.milestone && m < 4) { p.milestone = m; sfx('tick', m) }
    }
    $('#fill' + k).style.height = (p.level * 100).toFixed(1) + '%';
    $('#side' + k).querySelector('.meter').classList.toggle('on', !!(playing && p.match));
    const showMsg = showStepIn(p, now, S.state, S.source, S.poseReady);
    const msgEl = $('#msg' + k);
    const wasHidden = msgEl.classList.contains('hidden');
    msgEl.classList.toggle('hidden', !showMsg);
    if (showMsg && wasHidden) fitStepIn(msgEl);
    // v5: "move to the middle" hint when the player's outer arm is out of the picture
    const live = (S.state === 'play' || S.state === 'ready' || S.state === 'idle') && p.present && !showMsg && (now - p.lastSeen) < 0.5;
    const showHint = edgeHintState(p, now, live && edgeCut(p, S.vw, k));
    const hintEl = $('#hint' + k);
    if (hintEl) {
      const hintWasHidden = hintEl.classList.contains('hidden');
      hintEl.classList.toggle('hidden', !showHint);
      if (showHint && hintWasHidden) fitStepIn(hintEl);
    }
  }
  // v7: "something is blocking the camera" (debounced)
  const blockedNow = S.source !== 'none' && S.vw > 0 && (S.testBlocked || S.covered >= 8 || (S.blockedPose && S.state !== 'setup'));
  if (blockedNow) { S.blockedOff = 0; if (!S.blockedSince) S.blockedSince = now; if (!S.blockedShow && now - S.blockedSince >= 0.8) S.blockedShow = true }
  else { S.blockedSince = 0; if (!S.blockedOff) S.blockedOff = now; if (S.blockedShow && now - S.blockedOff >= 0.6) S.blockedShow = false }
  const cw = $('#camWarn'); if (cw) { const was = cw.classList.contains('hidden'); cw.classList.toggle('hidden', !S.blockedShow); if (S.blockedShow && was) fitStepIn(cw) }
  if (playing) {
    const a = S.pl.A.level >= 1, b = S.pl.B.level >= 1;
    if (a || b) win(a && b ? 'AB' : a ? 'A' : 'B');
  }
  if (S.state === 'win' && settings.auto && now - S.winT > 4.2) nextRound();
}

function showBanner(w) {
  const bn = $('#banner');
  const label = w === 'AB' ? 'Both win!' : `${w} wins!`;
  bn.className = w; // A / B / AB — also removes .hidden
  bn.innerHTML = '<span class="bnIcon" aria-hidden="true">🎉</span><span class="bnText"></span><span class="bnIcon" aria-hidden="true">🎉</span>';
  bn.querySelector('.bnText').textContent = label;
  fitBanner();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBanner);
}
/** Shrink an element’s font so it stays on one line inside maxWidth (px). */
function fitFont(el, maxWidth, minPx = 14) {
  if (!el || maxWidth <= 8) return;
  el.style.fontSize = '';
  let size = parseFloat(getComputedStyle(el).fontSize) || 32;
  el.style.fontSize = size + 'px';
  let guard = 0;
  while (el.scrollWidth > maxWidth + 0.5 && size > minPx && guard++ < 40) {
    size = Math.max(minPx, size * (maxWidth / Math.max(el.scrollWidth, 1)) * 0.98);
    el.style.fontSize = size + 'px';
  }
}
function fitBanner() {
  const bn = $('#banner'), stage = $('#stage');
  if (!bn || !stage || bn.classList.contains('hidden') || !bn.querySelector('.bnText')) return;
  const maxW = Math.max(40, stage.clientWidth * 0.92);
  bn.style.fontSize = '';
  const cap = Math.min(stage.clientHeight * 0.22, stage.clientWidth * 0.14, 96);
  bn.style.fontSize = cap + 'px';
  fitFont(bn, maxW, 16);
}
function fitActTitle() {
  const word = $('#actWord'), zh = $('#actZh'), card = $('#card'), icon = $('#actIcon'), prompt = $('#prompt');
  if (!word || !card || !prompt) return;
  // v4: measure layout sizes, not getBoundingClientRect() (the card is mid "pop" scale
  // animation right after setCard, which made titles shrink to tiny on 1920 screens).
  const vw = window.innerWidth || document.documentElement.clientWidth || 1;
  const ps = getComputedStyle(prompt);
  const promptInner = prompt.clientWidth - (parseFloat(ps.paddingLeft) || 0) - (parseFloat(ps.paddingRight) || 0);
  const maxCard = Math.max(80, Math.min(vw * 0.78, promptInner - vw * 0.18));
  const iconW = icon ? icon.offsetWidth : 0;
  const styles = getComputedStyle(card);
  const pad = (parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
  const gap = parseFloat(styles.columnGap || styles.gap) || 0;
  const avail = Math.max(40, maxCard - iconW - pad - gap - 2);
  fitFont(word, avail, 18);
  if (zh && zh.textContent) fitFont(zh, avail, 12);
}
function fitStepIn(el) {
  const stage = $('#stage');
  if (!el || !stage || el.classList.contains('hidden')) return;
  fitFont(el, Math.max(40, stage.clientWidth * 0.44), 14);
}
function fitOverlays() {
  fitStepIn($('#camWarn'));
  fitBanner();
  fitActTitle();
  fitStepIn($('#msgA'));
  fitStepIn($('#msgB'));
  fitStepIn($('#hintA'));
  fitStepIn($('#hintB'));
}

function win(w) {
  logRound(w);
  S.state = 'win'; S.winT = performance.now() / 1000;
  if (w === 'AB') { S.score.A++; S.score.B++ } else S.score[w]++;
  saveScore(); renderScores(w);
  showBanner(w);
  setPhase('', '');
  $('#btnGo').textContent = '▶ Next';
  confetti(w); sfx('win');
  setTimeout(() => say(w === 'AB' ? 'win_both' : 'win_' + w.toLowerCase(), w === 'AB' ? 'Both teams win!' : `Team ${w} wins!`), 350);
}
function addScore(k, d) { S.score[k] = Math.max(0, S.score[k] + d); saveScore(); renderScores(d > 0 ? k : '') }
function saveScore() { localStorage.setItem(LS_SCORE, JSON.stringify(S.score)) }
function renderScores(bump) {
  for (const k of ['A', 'B']) { const el = $('#score' + k); el.textContent = S.score[k]; if (bump && bump.includes(k)) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump') } }
}
function onKey(e) {
  if (!$('#settings').classList.contains('hidden')) { if (e.key === 'Escape') closeSettings(); return }
  if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.code === 'Space') { e.preventDefault(); unlockAudio(); goButton() }
  else if (e.key === 's' || e.key === 'S') snap();
  else if (e.key === 'f' || e.key === 'F') toggleFull();
  else if (e.key === '1') addScore('A', 1);
  else if (e.key === '2') addScore('B', 1);
}
function fsHint() {
  const el = $('#fsHint'); if (!el) return;
  const full = !!document.fullscreenElement || (window.screen && window.innerHeight >= screen.height - 2 && window.innerWidth >= screen.width - 2);
  el.classList.toggle('hidden', full);
}
function toggleFull() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => { }) }

/* ---------- drawing ---------- */
const COL = { A: '#FF5E57', B: '#2F80ED' };
function videoRect() {
  const W = view.width, H = view.height;
  if (!S.vw) return { x: 0, y: 0, w: W, h: H, s: 1 };
  const s = Math.min(W / S.vw, H / S.vh);
  const w = S.vw * s, h = S.vh * s;
  return { x: (W - w) / 2, y: (H - h) / 2, w, h, s };
}
function draw(now) {
  const W = view.width, H = view.height, c = vctx;
  c.fillStyle = '#2B2340'; c.fillRect(0, 0, W, H);
  const r = videoRect();
  const v = S.video;
  if (v.readyState >= 2 && S.vw) {
    c.save();
    if (settings.mirror) { c.translate(r.x + r.w, r.y); c.scale(-1, 1); c.drawImage(v, 0, 0, r.w, r.h) }
    else c.drawImage(v, r.x, r.y, r.w, r.h);
    c.restore();
  }
  // halves tint + divider + labels
  const mx = W / 2;
  c.fillStyle = 'rgba(255,94,87,0.14)'; c.fillRect(0, 0, mx, H);
  c.fillStyle = 'rgba(47,128,237,0.14)'; c.fillRect(mx, 0, W - mx, H);
  c.save(); c.setLineDash([H * 0.03, H * 0.022]); c.lineWidth = Math.max(4, H * 0.008); c.strokeStyle = 'rgba(255,255,255,0.9)';
  c.beginPath(); c.moveTo(mx, 0); c.lineTo(mx, H); c.stroke(); c.restore();
  const fs = Math.round(H * 0.11);
  c.font = `700 ${fs}px Fredoka, 'Arial Rounded MT Bold', sans-serif`; c.textBaseline = 'top';
  c.lineWidth = fs * 0.12; c.strokeStyle = '#fff';
  c.textAlign = 'left'; c.fillStyle = COL.A; c.strokeText('A', H * 0.03, H * 0.025); c.fillText('A', H * 0.03, H * 0.025);
  c.textAlign = 'right'; c.fillStyle = COL.B; c.strokeText('B', W - H * 0.03, H * 0.025); c.fillText('B', W - H * 0.03, H * 0.025);
  // bodies
  for (const k of ['A', 'B']) { const p = S.pl[k]; if (p.present && p.lm) drawBody(k, p, r, now) }
  if (S.source !== 'none' && !S.poseReady) {
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${Math.round(H * 0.05)}px Fredoka, sans-serif`;
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(W * 0.2, H * 0.84, W * 0.6, H * 0.1);
    c.fillStyle = '#fff'; c.fillText(S.poseMsg || 'Loading the body tracker…', W / 2, H * 0.89);
  }
}
const BONES = [[11, 13], [13, 15], [12, 14], [14, 16], [23, 25], [25, 27], [24, 26], [26, 28], [11, 23], [12, 24], [11, 12], [23, 24]];
function drawBody(k, p, r, now) {
  const o = octx, W = off.width, H = off.height;
  const P = i => ({ x: r.x + p.lm[i].x * r.s, y: r.y + p.lm[i].y * r.s, v: p.lm[i].v });
  const U = p.U * r.s;
  o.clearRect(0, 0, W, H);
  o.lineCap = 'round'; o.lineJoin = 'round'; o.strokeStyle = '#fff'; o.fillStyle = '#fff';
  let top = 1e9, bot = -1e9;
  const track = q => { top = Math.min(top, q.y); bot = Math.max(bot, q.y) };
  // torso
  const ls = P(11), rs = P(12), lh = P(23), rh = P(24);
  o.lineWidth = U * 0.46;
  if (lh.v > .35 && rh.v > .35) { o.beginPath(); o.moveTo(ls.x, ls.y); o.lineTo(rs.x, rs.y); o.lineTo(rh.x, rh.y); o.lineTo(lh.x, lh.y); o.closePath(); o.fill(); o.stroke(); track(lh); track(rh) }
  for (const [a, b] of BONES) {
    const A = P(a), B = P(b);
    if (A.v < .35 || B.v < .35) continue;
    o.lineWidth = (a >= 23 && b >= 25) ? U * 0.40 : U * 0.34;
    o.beginPath(); o.moveTo(A.x, A.y); o.lineTo(B.x, B.y); o.stroke(); track(A); track(B);
  }
  // neck + head
  const nose = p.lm[0].v > .35 ? P(0) : { x: (ls.x + rs.x) / 2, y: (ls.y + rs.y) / 2 - U * 0.6 };
  const shm = { x: (ls.x + rs.x) / 2, y: (ls.y + rs.y) / 2 };
  o.lineWidth = U * 0.34; o.beginPath(); o.moveTo(shm.x, shm.y); o.lineTo(nose.x, nose.y); o.stroke();
  const hr = U * 0.5; o.beginPath(); o.arc(nose.x, nose.y - hr * 0.25, hr, 0, Math.PI * 2); o.fill();
  top = Math.min(top, nose.y - hr * 1.25); track(ls); track(rs);
  bot += U * 0.2;
  const lvlY = bot - p.level * (bot - top);
  o.globalCompositeOperation = 'source-atop';
  o.fillStyle = 'rgba(255,255,255,1)'; o.fillRect(0, 0, W, lvlY);
  o.fillStyle = COL[k]; o.fillRect(0, lvlY, W, H - lvlY);
  o.globalCompositeOperation = 'destination-out'; // unfilled part: lighter ghost so faces stay visible
  o.fillStyle = 'rgba(0,0,0,0.5)'; o.fillRect(0, 0, W, lvlY);
  o.globalCompositeOperation = 'source-over';
  const c = vctx;
  c.save(); c.globalAlpha = p.match && S.state === 'play' ? 0.88 : 0.72; c.drawImage(off, 0, 0); c.restore();
  // level line
  if (p.level > 0.01 && p.level < 1) {
    c.save(); c.strokeStyle = COL[k]; c.lineWidth = Math.max(4, U * 0.09); c.beginPath();
    c.moveTo(shm.x - U * 1.4, lvlY); c.lineTo(shm.x + U * 1.4, lvlY); c.stroke(); c.restore();
  }
  // tick / matching badge
  if (p.match && S.state === 'play') {
    c.save(); c.font = `700 ${Math.round(U * 1.15)}px Fredoka, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'bottom';
    c.lineWidth = U * 0.16; c.strokeStyle = '#fff'; c.fillStyle = COL[k];
    c.strokeText('✓', nose.x, top - U * 0.1); c.fillText('✓', nose.x, top - U * 0.1); c.restore();
  }
  if (settings.dots) {
    c.save(); c.fillStyle = '#FFE14D';
    for (let i = 0; i < 33; i++) { const q = P(i); if (q.v > .35) { c.beginPath(); c.arc(q.x, q.y, Math.max(3, U * 0.05), 0, 7); c.fill() } }
    c.restore();
  }
}

/* ---------- confetti ---------- */
const parts = [];
function confetti(w) {
  const sides = w === 'AB' ? ['A', 'B'] : [w];
  const sr = $('#stage').getBoundingClientRect();
  for (const s of sides) {
    const x0 = (s === 'A' ? sr.left + sr.width * 0.25 : sr.left + sr.width * 0.75) * DPR, y0 = (sr.top + sr.height * 0.45) * DPR;
    for (let i = 0; i < 160; i++) {
      const a = Math.random() * Math.PI * 2, sp = (4 + Math.random() * 12) * DPR;
      parts.push({ x: x0, y: y0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 8 * DPR, r: (5 + Math.random() * 7) * DPR, rot: Math.random() * 6, vr: Math.random() * .4 - .2,
        c: [COL[s], '#FFC53D', '#21A366', '#FF8FD8', '#fff', '#8C5CFF'][i % 6], life: 2.6 + Math.random() });
    }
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

/* ---------- sound + voice ---------- */
let AC = null;
function unlockAudio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume() } catch (e) { } }
function tone(f, t0, d, type = 'sine', g = 0.18) {
  if (!AC) return; const o = AC.createOscillator(), a = AC.createGain();
  o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, AC.currentTime + t0);
  a.gain.linearRampToValueAtTime(g, AC.currentTime + t0 + 0.01); a.gain.exponentialRampToValueAtTime(0.0008, AC.currentTime + t0 + d);
  o.connect(a).connect(AC.destination); o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + d + 0.05);
}
function sfx(k, n) {
  if (!AC) return;
  if (k === 'go') { tone(880, 0, .18, 'square', .1); tone(1320, .12, .25, 'square', .1) }
  if (k === 'tick') tone(500 + n * 160, 0, .12, 'triangle', .14);
  if (k === 'win') [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .09, .35, 'triangle', .16));
  if (k === 'snap') { tone(1800, 0, .05, 'square', .08); tone(900, .05, .08, 'square', .06) }
}
let voices = [];
function loadVoices() { try { voices = speechSynthesis.getVoices() } catch (e) { } }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices }
function pickVoice() {
  const en = voices.filter(v => /^en(-|_)?/i.test(v.lang));
  const pref = [/Aria/i, /Jenny/i, /Google US English/i, /Samantha/i, /Zira/i, /female/i];
  for (const r of pref) { const v = en.find(v => r.test(v.name)); if (v) return v }
  return en.find(v => /en-US/i.test(v.lang)) || en[0] || null;
}
const clipCache = {};
function preloadClips() {
  for (const [k, url] of Object.entries(IRIS_CLIPS)) {
    if (clipCache[k]) continue;
    const a = new Audio(); a.preload = 'auto'; a.src = url; clipCache[k] = a;
  }
}
function say(key, text) {
  if (!settings.voice) return;
  const url = IRIS_CLIPS[key];
  if (!url) { speak(text); return } // fallback only if this clip is missing
  const a = clipCache[key] || (clipCache[key] = new Audio(url));
  const fail = () => speak(text);
  if (a.error) { fail(); return }
  const play = () => { try { a.pause(); a.currentTime = 0 } catch (e) {} a.play().catch(fail) };
  if (a.readyState >= 2) { play(); return }
  const onErr = () => { a.removeEventListener('canplaythrough', onOk); fail() };
  const onOk = () => { a.removeEventListener('error', onErr); play() };
  a.addEventListener('canplaythrough', onOk, { once: true });
  a.addEventListener('error', onErr, { once: true });
  try { a.load() } catch (e) { fail() }
}
function speak(text) {
  if (!('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace('…', '...'));
    const v = pickVoice(); if (v) u.voice = v;
    u.lang = 'en-US'; u.rate = 0.88; u.pitch = 1.1;
    speechSynthesis.speak(u);
  } catch (e) { }
}

/* ---------- per-round log (v7): kept on this computer, exported from Settings ---------- */
function readLog() { return safeJSON(localStorage.getItem(LS_LOG)) || [] }
function logRound(result) {
  if (!S.act) return;
  try {
    const now = performance.now() / 1000, d = new Date(), pad = n => String(n).padStart(2, '0');
    const e = {
      time: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,
      round: S.round, action: S.act.id, text: S.act.en, rule: S.act.rule, result, // A / B / AB / skip
      time_to_win_s: result === 'skip' ? null : +(now - (S.goAt || S.roundStart)).toFixed(2),
      seconds_in_round: +(now - S.roundStart).toFixed(2),
      sensitivity: settings.sens, fill_s: settings.fill, levelA: +S.pl.A.level.toFixed(2), levelB: +S.pl.B.level.toFixed(2),
      presentA: S.pl.A.present, presentB: S.pl.B.present, scoreA: S.score.A, scoreB: S.score.B, version: VERSION,
    };
    const log = readLog(); log.push(e); while (log.length > 3000) log.shift();
    localStorage.setItem(LS_LOG, JSON.stringify(log)); updateLogInfo();
  } catch (err) { }
}
function updateLogInfo() { const el = $('#logInfo'); if (el) el.textContent = readLog().length + ' rounds saved on this computer' }
function downloadText(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function logStamp() { const d = new Date(), pad = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}` }
function exportLog(kind) {
  const log = readLog();
  if (!log.length) { alert('No rounds saved yet.'); return }
  if (kind === 'json') { downloadText(`tpr-duel-log-${logStamp()}.json`, JSON.stringify(log, null, 1), 'application/json'); return }
  const cols = Object.keys(log[0]), q = v => v == null ? '' : /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
  downloadText(`tpr-duel-log-${logStamp()}.csv`, '\ufeff' + cols.join(',') + '\n' + log.map(r => cols.map(c => q(r[c])).join(',')).join('\n'), 'text/csv');
}

/* ---------- snap ---------- */
function snap() {
  if (!S.vw) { return }
  sfx('snap');
  const f = $('#flash'); f.classList.remove('hidden'); f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; setTimeout(() => f.classList.add('hidden'), 520);
  const r = videoRect();
  const Wv = Math.round(r.w), Hv = Math.round(r.h);
  const m = Math.round(Hv * 0.14), top = Math.round(Hv * 0.16);
  const cv = document.createElement('canvas'); cv.width = Wv + m * 2; cv.height = Hv + top + Math.round(Hv * 0.04);
  const c = cv.getContext('2d');
  c.fillStyle = '#FFF4DE'; c.fillRect(0, 0, cv.width, cv.height);
  c.drawImage(view, r.x, r.y, r.w, r.h, m, top, Wv, Hv);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2B2340';
  c.font = `700 ${Math.round(top * 0.55)}px Fredoka, sans-serif`;
  const act = S.act ? `${S.act.icon} ${S.act.en}` : 'TPR Duel';
  c.fillText(act, cv.width / 2, top * 0.52);
  for (const k of ['A', 'B']) {
    const x = k === 'A' ? m * 0.5 : cv.width - m * 0.5, mw = m * 0.42, y0 = top + Hv * 0.22, mh = Hv * 0.72;
    c.fillStyle = COL[k]; c.font = `700 ${Math.round(m * 0.5)}px Fredoka, sans-serif`; c.fillText(k + ' ' + S.score[k], x, top + Hv * 0.1);
    c.fillStyle = '#fff'; c.fillRect(x - mw / 2, y0, mw, mh);
    c.fillStyle = COL[k]; const h = mh * S.pl[k].level; c.fillRect(x - mw / 2, y0 + mh - h, mw, h);
    c.strokeStyle = '#2B2340'; c.lineWidth = Math.max(3, m * 0.04); c.strokeRect(x - mw / 2, y0, mw, mh);
  }
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  c.font = `500 ${Math.round(top * 0.2)}px Fredoka, sans-serif`; c.textAlign = 'right'; c.fillStyle = 'rgba(43,35,64,.6)';
  c.fillText(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, cv.width - m * 0.2, top * 0.2);
  cv.toBlob(b => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(b);
    a.download = `tpr-duel-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, 'image/png');
}

/* ---------- settings ---------- */
function openSettings() {
  $('#settings').classList.remove('hidden');
  const s = settings;
  $('#sSens').value = s.sens; $('#sFill').value = s.fill; $('#sDrain').checked = s.drain; $('#sAuto').checked = s.auto; $('#sZh').checked = s.zh;
  $('#sMirror').checked = s.mirror; $('#sVoice').checked = s.voice; $('#sDots').checked = s.dots; $('#sModel').value = s.model;
  labels(); renderActs(); updateLogInfo();
  $('#diag').textContent = `Tracker: ${S.poseReady ? S.delegate + ' · ' + S.detMs.toFixed(0) + ' ms' : (S.poseErr || 'loading')} · Camera: ${S.source} ${S.vw ? S.vw + '×' + S.vh : ''} · Code ${S.code} · ${VERSION}`;
}
function labels() { $('#sSensV').textContent = ['very strict', 'strict', 'normal', 'easy', 'very easy'][settings.sens - 1]; $('#sFillV').textContent = settings.fill + ' s' }
function bindSettings() {
  $('#sSens').oninput = e => { settings.sens = +e.target.value; labels(); saveSettings() };
  $('#sFill').oninput = e => { settings.fill = +e.target.value; labels(); saveSettings() };
  for (const [id, key] of [['sDrain', 'drain'], ['sAuto', 'auto'], ['sZh', 'zh'], ['sMirror', 'mirror'], ['sVoice', 'voice'], ['sDots', 'dots']])
    $('#' + id).onchange = e => { settings[key] = e.target.checked; saveSettings(); applyZh() };
  $('#sModel').onchange = e => { settings.model = e.target.value; saveSettings(); S.poseReady = false; try { S.pose && S.pose.close() } catch (x) { } loadPose() };
  $('#addAct').onclick = () => { actions.push({ id: 'c' + Date.now().toString(36), rule: 'handsup', icon: '⭐', en: 'New action!', zh: '', on: true, custom: true }); saveActions(); renderActs() };
  $('#logJson').onclick = () => exportLog('json'); $('#logCsv').onclick = () => exportLog('csv');
  $('#logClear').onclick = () => { if (confirm('Delete the saved round log?')) { localStorage.removeItem(LS_LOG); updateLogInfo() } };
  $('#resetActs').onclick = () => { if (confirm('Restore the 10 default actions?')) { actions = clone(DEFAULT_ACTIONS); saveActions(); renderActs() } };
}
bindSettings();
function closeSettings() { $('#settings').classList.add('hidden') }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])) }
function renderActs() {
  const box = $('#actList');
  let h = `<div class="actRow actHead"><span>On</span><span>Icon</span><span>English</span><span>中文</span><span>Body check</span><span>🔊</span><span></span></div>`;
  actions.forEach((a, i) => {
    h += `<div class="actRow" data-i="${i}"><input type="checkbox" data-f="on" ${a.on ? 'checked' : ''}>
      <input type="text" class="ic" data-f="icon" value="${esc(a.icon)}"><input type="text" data-f="en" value="${esc(a.en)}"><input type="text" data-f="zh" value="${esc(a.zh)}">
      <select data-f="rule">${Object.entries(RULES).map(([k, v]) => `<option value="${k}" ${a.rule === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>
      <button data-say title="Say it">🔊</button><button data-try title="Play this one now">▶</button></div>`;
  });
  box.innerHTML = h;
  box.querySelectorAll('.actRow[data-i]').forEach(row => {
    const a = actions[+row.dataset.i];
    row.querySelectorAll('[data-f]').forEach(inp => inp.addEventListener(inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input', () => {
      a[inp.dataset.f] = inp.type === 'checkbox' ? inp.checked : inp.value; saveActions();
    }));
    row.querySelector('[data-say]').onclick = () => { unlockAudio(); say('act_' + a.id, a.en) };
    row.querySelector('[data-try]').onclick = () => { unlockAudio(); closeSettings(); if (S.source !== 'none') nextRound(a.id) };
  });
}

// test hooks
window.TPR_API = { exportLog, readLog, logRound, nextRound, setIdle, win, snap, say, clips: () => Object.keys(IRIS_CLIPS), settings: () => settings, actions: () => actions, play: id => { nextRound(id); S.phaseT = -99 } };

/* ---------- start ---------- */
if (params.has('cam') || params.has('camera')) startPhone();
else if (params.has('screen')) startBig();
else show('home');
