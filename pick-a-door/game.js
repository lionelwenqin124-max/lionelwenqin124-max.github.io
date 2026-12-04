import * as THREE from 'three';
import { GLTFLoader } from './GLTFLoader.js';

const A = window.ASSET || {};
const BUILD = 'v1';
const ITEMS = [
  {key:'watermelon',  word:'watermelon',   land:'Watermelon Land'},
  {key:'orange',      word:'orange',       land:'Orange Land'},
  {key:'pear',        word:'pear',         land:'Pear Land'},
  {key:'banana',      word:'banana',       land:'Banana Land'},
  {key:'red_apple',   word:'red apple',    land:'Red Apple Land'},
  {key:'grapes',      word:'grapes',       land:'Grapes Land'},
  {key:'natto',       word:'natto',        land:'Natto Land'},
  {key:'milk',        word:'milk',         land:'Milk Land'},
  {key:'pudding',     word:'pudding',      land:'Pudding Land', warn:'Be careful! Too much pudding has a lot of sugar!'},
  {key:'orange_juice',word:'orange juice', land:'Orange Juice Land', warn:'Be careful! Too much orange juice has a lot of sugar!'},
  {key:'coffee',      word:'coffee',       land:'Coffee Land', warn:'Be careful! Coffee has caffeine. Not too much!'},
  {key:'tea',         word:'tea',          land:'Tea Land', warn:'Be careful! Tea has caffeine. Not too much!'},
  {key:'soda',        word:'soda',         land:'Soda Land', warn:'Be careful! Too much soda can make you sick, like diabetes!'},
];
const N = ITEMS.length;
const $ = s => document.querySelector(s);
const stage = $('#stage');

// ---------------- stage scaling ----------------
function fitStage(){
  const s = Math.min(innerWidth/1920, innerHeight/1080);
  stage.style.transform = `translate(-50%,-50%) scale(${s})`;
}
addEventListener('resize', fitStage); fitStage();

// ---------------- audio ----------------
const AC = new (window.AudioContext||window.webkitAudioContext)();
const buffers = {};
let soundOn = true, musicOn = true;
async function loadAudio(key){
  if (buffers[key]) return buffers[key];
  const src = A['audio/'+key+'.mp3']; if(!src) return null;
  const ab = await (await fetch(src)).arrayBuffer();
  buffers[key] = await AC.decodeAudioData(ab); return buffers[key];
}
const voiceGain = AC.createGain(); voiceGain.connect(AC.destination);
const sfxGain = AC.createGain(); sfxGain.gain.value=.9; sfxGain.connect(AC.destination);
const musicGain = AC.createGain(); musicGain.gain.value=.35; musicGain.connect(AC.destination);
let voiceSrc=null;
async function say(key){
  const b = await loadAudio(key); if(!b || !soundOn) return 0;
  if (voiceSrc) try{voiceSrc.stop();}catch(e){}
  const s = AC.createBufferSource(); s.buffer=b; s.connect(voiceGain); s.start(); voiceSrc=s;
  duck(b.duration);
  return b.duration;
}
let duckT=null;
function duck(dur){
  musicGain.gain.cancelScheduledValues(AC.currentTime);
  musicGain.gain.setTargetAtTime(.10, AC.currentTime, .05);
  clearTimeout(duckT); duckT=setTimeout(()=>musicGain.gain.setTargetAtTime(musicOn?.35:0, AC.currentTime, .4), (dur+.25)*1000);
}
async function sfx(key, vol=1){
  const b = await loadAudio(key); if(!b || !soundOn) return;
  const s=AC.createBufferSource(); s.buffer=b; const g=AC.createGain(); g.gain.value=vol; s.connect(g); g.connect(sfxGain); s.start();
}
let musicSrc=null;
async function startMusic(){
  const b = await loadAudio('bgm'); if(!b) return;
  if (musicSrc) try{musicSrc.stop();}catch(e){}
  musicSrc = AC.createBufferSource(); musicSrc.buffer=b; musicSrc.loop=true; musicSrc.connect(musicGain); musicSrc.start();
}

// ---------------- three.js ----------------
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(1920,1080,false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
// match Blender camera: (0,-1,1.75) looking at (0,30,1.9), lens 24mm on 36mm sensor -> vertical fov for 16:9
const camera = new THREE.PerspectiveCamera(53.13, 1920/1080, 0.1, 200);
camera.position.set(0, 1.75, 1.0);
camera.lookAt(0, 1.9, -30);

scene.add(new THREE.HemisphereLight(0xffffff, 0xffe0ec, 1.6));
const sun = new THREE.DirectionalLight(0xfff4e6, 2.2);
sun.position.set(-4, 8, 4); sun.target.position.set(0,0,-7);
sun.castShadow = true; sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-10; sun.shadow.camera.right=10; sun.shadow.camera.top=10; sun.shadow.camera.bottom=-4; sun.shadow.camera.near=1; sun.shadow.camera.far=30;
sun.shadow.bias=-0.0005; sun.shadow.radius=6;
scene.add(sun); scene.add(sun.target);
// shadow catcher floor (only shadows drawn)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60,120), new THREE.ShadowMaterial({opacity:0.22}));
floor.rotation.x = -Math.PI/2; floor.position.set(0,0.002,-30); floor.receiveShadow=true; scene.add(floor);

const loader = new GLTFLoader();
function loadGLB(key){
  return new Promise((res,rej)=>{
    const src = A['models/'+key+'.glb'];
    loader.load(src, g=>res(g.scene), undefined, rej);
  });
}
function tune(obj){
  obj.traverse(o=>{
    if(o.isMesh){
      o.castShadow=true; o.receiveShadow=true;
      const m=o.material;
      if(m){
        if(m.transmission>0 || m.transparent){ m.transparent=true; m.depthWrite=false; o.castShadow=false; }
      }
    }
  });
}

// ---------------- doors ----------------
const SPACING = 2.75;
const PED_H = 0.55;
const DOOR_Z = -7.0;
let order = [...Array(N).keys()];   // order[slot] = item index
let opened = new Set();             // item indices opened
let doors = [];                     // slot -> {root, pivot, item, label, slot}
let doorProto=null, itemProtos={};
let pos = 0;          // carousel position in slots (float)
let target = 0;
let busy = false;     // door open / reveal in progress
let activeDoor = null;

function wrapSlot(i){ // map to [-N/2, N/2)
  let x = i - pos;
  x = ((x % N) + N) % N;
  if (x >= N/2) x -= N;
  return x;
}

const labelsDiv = $('#labels');
async function buildDoors(){
  doorProto = await loadGLB('door');
  tune(doorProto);
  for (const it of ITEMS){ const p = await loadGLB('item_'+it.key); tune(p); itemProtos[it.key]=p; }
  for (let slot=0; slot<N; slot++){
    const root = doorProto.clone(true);
    root.position.set(0,0,DOOR_Z);
    const pivot = root.getObjectByName('leaf_pivot');
    scene.add(root);
    // item behind the door: hidden until the leaf swings open (and only created when opening)
    const label = document.createElement('div'); label.className='dlabel'; labelsDiv.appendChild(label);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.62,0.7,PED_H,48), new THREE.MeshStandardMaterial({color:0xfff1f6, roughness:0.4}));
    ped.position.set(0,PED_H/2,-1.1); ped.castShadow=true; ped.receiveShadow=true; ped.visible=false; root.add(ped);
    doors.push({root, pivot, item:null, label, slot, open:0, ped});
  }
}

function setItemBehind(d, itemIdx){
  if (d.item){ d.root.remove(d.item); d.item=null; }
  const it = ITEMS[itemIdx];
  const m = itemProtos[it.key].clone(true);
  // place just behind the door frame, scaled to fit the doorway
  const box = new THREE.Box3().setFromObject(m);
  const size = box.getSize(new THREE.Vector3());
  const s = Math.min(1.3/Math.max(size.x,0.01), 2.0/Math.max(size.y,0.01), 1.3/Math.max(size.z,0.01))*1.0;
  m.scale.setScalar(s);
  const c = box.getCenter(new THREE.Vector3());
  const ped = d.ped;
  m.position.set(-c.x*s, -box.min.y*s + PED_H, -1.1 - c.z*s);  // behind door (door front faces +Z in gltf, toward camera)
  m.visible = false;
  d.root.add(m); d.item = m;
}

// ---------------- carousel motion ----------------
let drag = null;
function slideBy(n){ if (busy) return; target = Math.round(target) + n; sfx('sfx_slide', .6); }
function centerSlot(){ return ((Math.round(pos) % N) + N) % N; }

const tmpV = new THREE.Vector3();
function updateLabels(){
  for (const d of doors){
    const x = wrapSlot(d.slot);
    const itemIdx = order[d.slot];
    d.label.textContent = (d.slot+1);
    d.label.classList.toggle('opened', opened.has(itemIdx));
    d.label.classList.toggle('center', Math.abs(x) < 0.5 && !busy);
    // world position above door arch
    tmpV.set(d.root.position.x, 3.35, DOOR_Z).project(camera);
    const sx = (tmpV.x*0.5+0.5)*1920, sy = (-tmpV.y*0.5+0.5)*1080;
    const dist = camera.position.distanceTo(d.root.position);
    const px = 150 * (8/dist);
    d.label.style.left = sx+'px'; d.label.style.top = sy+'px';
    d.label.style.width = px+'px'; d.label.style.height = px+'px'; d.label.style.fontSize = (px*0.62)+'px';
    const vis = Math.abs(x) < 3.6 && $('#land').classList.contains('hidden');
    d.label.style.display = vis ? 'flex' : 'none';
    d.label.style.opacity = Math.max(0, 1 - Math.max(0, Math.abs(x)-2.6)/1.0);
  }
}

// ---------------- open / reveal ----------------
const easeOut = t => 1 - Math.pow(1-t, 3);
const easeInOut = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
let anim = null; // {type, t0, dur, ...}

function openCenterDoor(){
  if (busy || drag) return;
  if (Math.abs(pos - Math.round(pos)) > 0.25) return; // still sliding fast
  pos = Math.round(pos); target = pos;   // snap exactly onto the center door
  const slot = centerSlot();
  const d = doors[slot];
  const itemIdx = order[slot];
  busy = true; activeDoor = d;
  setItemBehind(d, itemIdx);
  sfx('sfx_creak', .9);
  anim = {type:'open', t0:performance.now(), dur:1100, d, itemIdx};
}

function showReveal(itemIdx){
  const it = ITEMS[itemIdx];
  $('#landName').textContent = '✨ ' + it.land + ' ✨';
  $('#word').textContent = it.word;
  $('#reveal').classList.remove('hidden'); $('#hint').classList.add('hidden'); $('#bottombar').classList.add('hidden');
  opened.add(itemIdx); updateProgress();
  sfx('sfx_sparkle', .8);
  say('w_'+it.key);
}
function updateProgress(){ $('#openedCount').textContent = opened.size; }

function closeDoorAndResume(thenSlide){
  if (!activeDoor){ busy=false; return; }
  $('#reveal').classList.add('hidden'); $('#hint').classList.remove('hidden'); $('#bottombar').classList.remove('hidden');
  anim = {type:'close', t0:performance.now(), dur:800, d:activeDoor, thenSlide};
}
function enterLand(itemIdx){
  const it = ITEMS[itemIdx];
  const land = $('#land');
  $('#landStill').src = A['lands/'+it.key+'_land.webp'] || '';
  const v = $('#landVideo');
  v.muted = true; v.loop = true; v.playsInline = true;
  v.poster = A['lands/'+it.key+'_land.webp'] || '';
  v.onerror = ()=>{ v.classList.add('hidden'); v.removeAttribute('src'); };
  v.onplaying = ()=>{ v.classList.remove('hidden'); };
  const vsrc = A['video/'+it.key+'.mp4'] || ((window.VIDEOS||[]).includes(it.key) ? ('video/'+it.key+'.mp4?b='+(window.BUILD||'')) : null);
  v.classList.add('hidden');
  if (vsrc){ v.src=vsrc; v.play().catch(()=>{});} else { v.removeAttribute('src'); }
  $('#landTitle').textContent = it.land + '!';
  $('#landWord').textContent = it.word;
  const w = $('#landWarn');
  if (it.warn){ w.textContent = '⚠️ ' + it.warn; w.classList.remove('hidden'); } else { w.classList.add('hidden'); w.textContent=''; }
  land.classList.remove('hidden');
  land.dataset.item = itemIdx;
  labelsDiv.style.display='none';
  say('l_'+it.key).then(dur=>{ if (it.warn) setTimeout(()=>say('warn_'+it.key), (dur+0.5)*1000); });
  sfx('sfx_sparkle', .6);
}
function leaveLand(){
  const land = $('#land'); land.classList.add('hidden');
  $('#landVideo').pause();
  labelsDiv.style.display='';
  closeDoorAndResume(true);
}

// ---------------- loop ----------------
let lastNow = performance.now();
function tick(now){
  requestAnimationFrame(tick);
  // slide easing (time-based, independent of frame rate)
  const dt = Math.min(0.1, (now - lastNow)/1000); lastNow = now;
  if (!drag){
    const diff = target - pos;
    if (Math.abs(diff) > 0.0008){ pos += diff * (1 - Math.exp(-dt*9)); } else pos = target;
  }
  for (const d of doors){
    const x = wrapSlot(d.slot);
    d.root.position.x = x * SPACING;
    d.root.visible = Math.abs(x) < 4.2;
  }
  if (anim){
    const t = Math.min(1, (now-anim.t0)/anim.dur);
    const d = anim.d;
    if (anim.type==='open'){
      const e = easeInOut(t);
      d.pivot.rotation.y = -e * Math.PI*0.62;   // swing inward/outward
      if (t > 0.18 && d.item){ d.item.visible = true; d.ped.visible = true; }   // reveal only once the leaf has started to swing
      if (d.item && d.item.visible){ d.item.rotation.y += 0.012; }
      if (t>=1){ const idx=anim.itemIdx; anim=null; showReveal(idx); }
    } else if (anim.type==='close'){
      const e = easeInOut(t);
      d.pivot.rotation.y = -Math.PI*0.62 * (1-e);
      if (t > 0.75 && d.item){ d.item.visible = false; d.ped.visible = false; }   // hide item before the door is fully shut
      if (t>=1){
        d.pivot.rotation.y = 0; if (d.item){ d.root.remove(d.item); d.item=null; }
        const ts = anim.thenSlide; anim=null; activeDoor=null; busy=false;
        if (ts) slideBy(1); // next door comes from the right -> doors slide right-to-left
      }
    }
  } else {
    // idle: gently spin revealed item
    if (activeDoor && activeDoor.item && activeDoor.item.visible) activeDoor.item.rotation.y += 0.01;
  }
  updateLabels();
  renderer.render(scene, camera);
}

// ---------------- pointer: drag / swipe / tap ----------------
function stageX(e){ const r = stage.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 1920; }
function stageY(e){ const r = stage.getBoundingClientRect(); return (e.clientY - r.top) / r.height * 1080; }
canvas.addEventListener('pointerdown', e=>{
  if (busy || !$('#start').classList.contains('hidden')) return;
  canvas.setPointerCapture(e.pointerId);
  drag = {x0:stageX(e), pos0:pos, moved:false, t0:performance.now(), vx:0, lastX:stageX(e), lastT:performance.now()};
});
canvas.addEventListener('pointermove', e=>{
  if (!drag) return;
  const x = stageX(e); const dx = x - drag.x0;
  if (Math.abs(dx) > 12) drag.moved = true;
  // pixels -> slots: door spacing in px at door depth
  pos = drag.pos0 - dx / slotPx();
  const now=performance.now(); drag.vx = (x - drag.lastX)/Math.max(1,now-drag.lastT); drag.lastX=x; drag.lastT=now;
});
function slotPx(){
  // project two points one spacing apart at door plane
  const a = new THREE.Vector3(0,1.5,DOOR_Z).project(camera);
  const b = new THREE.Vector3(SPACING,1.5,DOOR_Z).project(camera);
  return Math.abs(b.x-a.x)*0.5*1920;
}
canvas.addEventListener('pointerup', e=>{
  if (!drag) return;
  const wasDrag = drag.moved; const vx = drag.vx; drag=null; window.PAD.lastTap={wasDrag, x:stageX(e), y:stageY(e), pos};
  if (wasDrag){
    // fling
    let t = Math.round(pos - vx*6);
    target = t; sfx('sfx_slide', .5);
  } else {
    // tap: which door?
    const x = stageX(e), y = stageY(e);
    let hit=null, best=1e9;
    for (const d of doors){
      tmpV.set(d.root.position.x, 1.5, DOOR_Z).project(camera);
      const sx=(tmpV.x*0.5+0.5)*1920, sy=(-tmpV.y*0.5+0.5)*1080;
      const halfW = slotPx()*0.42;
      if (Math.abs(x-sx) < halfW && y > sy-330 && y < sy+330){ const dd=Math.abs(x-sx); if (dd<best){best=dd; hit=d;} }
    }
    if (hit){
      const rel = wrapSlot(hit.slot);
      if (Math.abs(rel) < 0.5){ target = Math.round(pos); openCenterDoor(); }
      else { target = Math.round(pos) + Math.round(rel); sfx('sfx_slide', .6); }
    } else { target = Math.round(pos); }
  }
});
canvas.addEventListener('pointercancel', ()=>{ if(drag){drag=null; target=Math.round(pos);} });

// ---------------- UI ----------------
$('#arrowL').onclick = ()=>{ slideBy(-1); };  // doors move to the right (previous door comes back)
$('#arrowR').onclick = ()=>{ slideBy(1); };   // doors slide right-to-left (next door comes from the right)
addEventListener('keydown', e=>{
  if (e.key==='ArrowLeft') slideBy(-1);
  if (e.key==='ArrowRight') slideBy(1);
  if (e.key==='Enter' || e.key===' ') { if ($('#land').classList.contains('hidden') && $('#reveal').classList.contains('hidden')) openCenterDoor(); }
  if (e.key==='m' || e.key==='M') toggleSound();
  if (e.key==='n' || e.key==='N') toggleMusic();
});
function shuffle(){
  if (busy) return;
  for (let i=order.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [order[i],order[j]]=[order[j],order[i]]; }
  opened.clear(); updateProgress(); sfx('sfx_sparkle',.6);
}
function resetRound(){
  if (busy) return;
  opened.clear(); updateProgress(); target=Math.round(pos);
}
$('#btnShuffle').onclick = shuffle;
$('#btnReset').onclick = resetRound;
function toggleMusic(){ musicOn=!musicOn; musicGain.gain.setTargetAtTime(musicOn?.35:0, AC.currentTime,.1); $('#btnMusic').classList.toggle('off',!musicOn); }
function toggleSound(){ soundOn=!soundOn; sfxGain.gain.value=soundOn?.9:0; voiceGain.gain.value=soundOn?1:0; $('#btnSound').classList.toggle('off',!soundOn); if(!soundOn && voiceSrc) try{voiceSrc.stop();}catch(e){} }
$('#btnMusic').onclick = toggleMusic;
$('#btnSound').onclick = toggleSound;
$('#btnFull').onclick = ()=>{ if(!document.fullscreenElement) document.documentElement.requestFullscreen?.(); else document.exitFullscreen?.(); };
document.querySelectorAll('.plus').forEach(b=>b.onclick=()=>{ const el=$('#score'+b.dataset.team); el.textContent=(+el.textContent)+1; sfx('sfx_sparkle',.5); });
$('#btnAgain').onclick = ()=>{ if(activeDoor) say('w_'+ITEMS[order[activeDoor.slot]].key); };
$('#btnLand').onclick = ()=>{ if(activeDoor){ $('#reveal').classList.add('hidden'); enterLand(order[activeDoor.slot]); } };
$('#btnLandAgain').onclick = ()=>{ const i=+$('#land').dataset.item; say('l_'+ITEMS[i].key); };
$('#btnBack').onclick = leaveLand;
$('#btnStart').onclick = ()=>{ AC.resume(); $('#start').classList.add('hidden'); startMusic(); say('n_pick'); };

// ---------------- boot ----------------
$('#bg').src = A['img/hall_bg.webp'];
buildDoors().then(()=>{ $('#start').dataset.ready='1'; requestAnimationFrame(tick); window.GAME_READY=true; });
window.PAD = { get pos(){return pos;}, get target(){return target;}, get busy(){return busy;}, doors, order, opened, ITEMS, scene, camera, centerSlot, openCenterDoor, slideBy };
