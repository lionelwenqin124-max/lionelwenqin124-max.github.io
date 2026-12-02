document.addEventListener("gesturestart",function(e){e.preventDefault();},{passive:false,capture:true});
document.addEventListener("dblclick",function(e){e.preventDefault();},{passive:false,capture:true});
(function(){
"use strict";
const T=THREE, D3=window.M3, DATA=window.CAFE_DATA, $=s=>document.querySelector(s);
const SIZES=[[7,6],[8,7],[10,8],[11,9]], EXP_PRICE=[0,150,400,800];
let W=7, D=6, DOOR={x:1,z:D-1}, WALKZ=D+0.55; const GM_PER_SEC=780/205;
function setSize(l){ [W,D]=SIZES[l]; DOOR={x:1,z:D-1}; WALKZ=D+.55; }
const DAYN=["FRI","SAT","SUN","MON","TUE","WED","THU"], DAYF=["Friday","Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday"], DAYZ=["星期五","星期六","星期日","星期一","星期二","星期三","星期四"];
const MENU={}; DATA.menu.forEach(m=>MENU[m.id]=m); const GROC={}; DATA.groc.forEach(g=>GROC[g.id]=g);
const SAVEKEY="cafeRush_v2";
const rnd=Math.random, R=(a,b)=>a+rnd()*(b-a), pickA=a=>a[Math.floor(rnd()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let uid=1;
// ---------------- save ----------------
function starter(){ return [
  {t:"counter",x:3,z:0,r:0},{t:"menu",x:2,z:1,r:0},
  {t:"table",x:5,z:3,r:0},{t:"chair",x:6,z:3,r:3,c:"#CD5C5C"},{t:"chair",x:5,z:4,r:2,c:"#CD5C5C"},
  {t:"table",x:6,z:1,r:0},{t:"chair",x:5,z:1,r:1,c:"#CD5C5C"},{t:"chair",x:6,z:2,r:2,c:"#CD5C5C"},
  {t:"plant",x:0,z:0,r:0},{t:"plant",x:6,z:0,r:0}].map(o=>(o.id=uid++,o)); }
function fresh(){ return {v:1,lvl:0,day:1,money:50,layout:starter(),inv:{},used:[],usedR:[],tot:{right:0,wrong:0,earned:0},seen:{},ratings:[]}; }
let S;
try{ S=JSON.parse(localStorage.getItem(SAVEKEY)||"null"); }catch(e){ S=null; }
const hadSave=!!(S&&S.v===1&&S.layout&&S.layout.length);
if(!hadSave) S=fresh(); else { S.layout.forEach(o=>{ o.id=uid++; }); }
S.lvl=S.lvl||0; setSize(S.lvl); S.inv=S.inv||{};
function save(){ try{ let out=S; if(typeof ghost!=="undefined"&&ghost&&ghost.orig&&!S.layout.includes(ghost.orig)) out={...S,layout:S.layout.concat([ghost.orig])}; localStorage.setItem(SAVEKEY,JSON.stringify(out)); }catch(e){} }
const isWeekend=d=>{ const n=DAYN[(d-1)%7]; return n==="SAT"||n==="SUN"; };
// ---------------- audio ----------------
let actx=null, bgmG=null, voxG=null, sfxG=null, bgmSrc=null, musicOn=true, BGV=.06, voiceSrc=null, voiceCb=null;
const BUF={};
function unlockAudio(){
  if(!actx){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; actx=new AC();
    bgmG=actx.createGain(); bgmG.gain.value=0; bgmG.connect(actx.destination);
    voxG=actx.createGain(); voxG.gain.value=1; voxG.connect(actx.destination);
    sfxG=actx.createGain(); sfxG.gain.value=.45; sfxG.connect(actx.destination);
    const b=actx.createBuffer(1,1,22050), s=actx.createBufferSource(); s.buffer=b; s.connect(actx.destination); s.start(0); }
  if(actx.state==="suspended") actx.resume();
}
function b64buf(uri){ const s=atob(uri.slice(uri.indexOf(",")+1)), n=s.length, u=new Uint8Array(n); for(let i=0;i<n;i++) u[i]=s.charCodeAt(i); return u.buffer; }
function loadBuf(path){
  if(BUF[path]) return BUF[path];
  BUF[path]=new Promise((res,rej)=>{
    const go=()=>{ const uri=window.SA&&window.SA[path]; if(!uri){ setTimeout(go,150); return; } if(!actx){ setTimeout(go,150); return; }
      try{ actx.decodeAudioData(b64buf(uri),res,e=>{ console.warn("decode",path); res(null); }); }catch(e){ res(null); } };
    go(); });
  return BUF[path];
}
function bgmVol(v){ if(bgmG) bgmG.gain.setTargetAtTime(musicOn?v:0,actx.currentTime,.15); }
function setBGV(v){ BGV=v; bgmVol(voiceSrc?v*.25:v); }
async function startMusic(){ if(!actx||bgmSrc) return; const b=await loadBuf("sfx/bgm.mp3"); if(!b||bgmSrc) return; bgmSrc=actx.createBufferSource(); bgmSrc.buffer=b; bgmSrc.loop=true; bgmSrc.connect(bgmG); bgmSrc.start(0); bgmVol(BGV); }
$("#btnMusic").onclick=e=>{ e.stopPropagation(); unlockAudio(); musicOn=!musicOn; $("#btnMusic").textContent=musicOn?"🎵":"🔕"; if(musicOn) startMusic(); bgmVol(voiceSrc?BGV*.25:BGV); };
function stopVoice(){ if(voiceSrc){ const s=voiceSrc; voiceSrc=null; s.onended=null; try{s.stop();}catch(e){} bgmVol(BGV); const cb=voiceCb; voiceCb=null; cb&&cb(); } }
async function playVoice(id,cb){
  if(!actx){ cb&&cb(); return; }
  stopVoice(); const tok={}; playVoice.tok=tok;
  const b=await loadBuf("audio/"+id+".mp3"); if(playVoice.tok!==tok) return;
  if(!b){ cb&&cb(); return; }
  const s=actx.createBufferSource(); s.buffer=b; s.connect(voxG); voiceSrc=s; voiceCb=cb; bgmVol(BGV*.25);
  s.onended=()=>{ if(voiceSrc===s){ voiceSrc=null; bgmVol(BGV); const c=voiceCb; voiceCb=null; c&&c(); } };
  s.start(0);
}
function tone(f0,f1,dur,type="sine",g=.5,when=0){ if(!actx) return; const t=actx.currentTime+when, o=actx.createOscillator(), a=actx.createGain();
  o.type=type; o.frequency.setValueAtTime(f0,t); if(f1!==f0) o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  a.gain.setValueAtTime(0,t); a.gain.linearRampToValueAtTime(g,t+.008); a.gain.exponentialRampToValueAtTime(.001,t+dur); o.connect(a); a.connect(sfxG); o.start(t); o.stop(t+dur+.02); }
function noise(dur,g=.3,when=0,hp=2000){ if(!actx) return; const t=actx.currentTime+when, n=Math.floor(actx.sampleRate*dur), b=actx.createBuffer(1,n,actx.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n);
  const s=actx.createBufferSource(); s.buffer=b; const f=actx.createBiquadFilter(); f.type="highpass"; f.frequency.value=hp; const a=actx.createGain(); a.gain.value=g; s.connect(f); f.connect(a); a.connect(sfxG); s.start(t); }
const SFX={
  pop:()=>{ tone(520,1250,.09,"sine",.55); },
  tap:()=>{ tone(900,700,.05,"triangle",.25); },
  ding:()=>{ tone(1318,1318,.5,"sine",.35); tone(1760,1760,.6,"sine",.25,.09); tone(2637,2637,.3,"sine",.08,.09); },
  cash:()=>{ noise(.06,.35,0,3000); tone(2093,2093,.35,"triangle",.25,.05); tone(2637,2637,.5,"triangle",.25,.13); noise(.12,.12,.13,5000); },
  buzz:()=>{ tone(160,120,.28,"square",.18); tone(110,90,.3,"square",.12,.05); },
  ring:()=>{ for(let k=0;k<2;k++) for(let i=0;i<8;i++){ tone(i%2?1180:980,i%2?1180:980,.05,"square",.06,k*.5+i*.05); } },
  place:()=>{ tone(180,60,.14,"sine",.6); noise(.04,.15,0,800); },
  door:()=>{ tone(1046,1046,.35,"sine",.2); tone(784,784,.5,"sine",.2,.16); },
  sparkle:()=>{ [1568,2093,2637,3136].forEach((f,i)=>tone(f,f,.25,"sine",.12,i*.06)); },
  angry:()=>{ tone(300,180,.2,"sawtooth",.12); tone(280,160,.25,"sawtooth",.1,.18); },
  fanfare:()=>{ [523,659,784,1047].forEach((f,i)=>tone(f,f,i<3?.16:.6,"triangle",.3,i*.13)); },
  whistle:()=>{ tone(1480,1960,.18,"sine",.4); tone(1960,1640,.22,"sine",.35,.16); tone(1760,2300,.18,"sine",.25,.34); },
  rumble:()=>{ for(let i=0;i<8;i++) tone(70+i*8,40,.18,"sawtooth",.08,i*.05); noise(.4,.4,0,80); },
  rain:()=>{ noise(.5,.12,0,4000); },
};
const sfx=n=>{ try{ SFX[n]&&SFX[n](); }catch(e){} };
// ---------------- three setup ----------------
const cv=$("#cv"), renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene();
scene.add(new T.HemisphereLight(0xffffff,0xd9c6b2,2.1)); const sun=new T.DirectionalLight(0xffffff,1.5); sun.position.set(-4,10,6); scene.add(sun);
const cam=new T.OrthographicCamera(-5,5,5,-5,.1,200); const camHome=new T.Vector3();
let insets={top:64,bottom:60};
function fit(){
  const w=window.innerWidth, h=window.innerHeight; renderer.setSize(w,h,false);
  const CT=new T.Vector3((W-1)/2,0,(D-1)/2+.6); cam.position.copy(CT).add(new T.Vector3(.95,1.3,1.3).normalize().multiplyScalar(40)); cam.lookAt(CT);
  cam.updateMatrixWorld(); const inv=cam.matrixWorldInverse, pts=[];
  for(const x of [-.6,W-.4]) for(const z of [-.6,D+.45]) for(const y of [0,2.5]) pts.push(new T.Vector3(x,y,z).applyMatrix4(inv));
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; pts.forEach(p=>{x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);});
  const aw=w-12, ah=Math.max(120,h-insets.top-insets.bottom), sc=Math.min(aw/(x1-x0),ah/(y1-y0));
  const acx=w/2, acy=insets.top+ah/2, bx=(x0+x1)/2, by=(y0+y1)/2;
  cam.left=bx-acx/sc; cam.right=cam.left+w/sc; cam.top=by+acy/sc; cam.bottom=cam.top-h/sc; cam.updateProjectionMatrix();
  camHome.copy(cam.position);
}
window.addEventListener("resize",()=>{ setInsets(); fit(); });
// ---------------- room ----------------
const room=new T.Group(); scene.add(room);
function buildRoom(){ room.clear(); room.position.set(0,0,0); room.scale.set(1,1,1);
  const {box,cyl,canvasTex,mat}=D3;
  const ft=canvasTex(W*32,D*32,(g)=>{ for(let x=0;x<W;x++)for(let z=0;z<D;z++){ g.fillStyle=(x+z)%2?"#E2AE78":"#D49A60"; g.fillRect(x*32,z*32,32,32); g.fillStyle="rgba(0,0,0,.06)"; g.fillRect(x*32,z*32+15,32,2);} });
  ft.magFilter=T.NearestFilter; ft.minFilter=T.LinearFilter;
  const fl=new T.Mesh(new T.PlaneGeometry(W,D),new T.MeshLambertMaterial({map:ft})); fl.rotation.x=-Math.PI/2; fl.position.set((W-1)/2,0,(D-1)/2); room.add(fl); fl.name="floor";
  box(W+.3,.3,D+.15,"#8C5A33",(W-1)/2-.15,-.151,(D-1)/2-.07,room);
  // walls
  box(W+.3,2.5,.18,"#FFE0CC",(W-1)/2-.15,1.25,-.59,room); box(W+.3,.85,.22,"#F4A9A0",(W-1)/2-.15,.425,-.58,room); box(W+.3,.06,.26,"#ffffff",(W-1)/2-.15,.87,-.58,room);
  box(.18,2.5,D,"#CDEBDF",-.59,1.25,(D-1)/2,room); box(.22,.85,D,"#86C9AE",-.58,.425,(D-1)/2,room); box(.26,.06,D,"#ffffff",-.58,.87,(D-1)/2,room);
  for(const wx of (W>=10?[.8,5.7,W-1.4]:[.8,W-1.3])){ box(1.3,1.0,.06,"#ffffff",wx,1.55,-.49,room); box(1.14,.84,.07,"#9ED8F5",wx,1.55,-.48,room); box(.05,.84,.08,"#ffffff",wx,1.55,-.47,room); box(1.14,.05,.08,"#ffffff",wx,1.55,-.47,room); box(1.4,.08,.18,"#ffffff",wx,1.02,-.44,room); }
  const st=canvasTex(256,80,(g,w,h)=>{g.fillStyle="#1A2035";g.fillRect(0,0,w,h);g.font="bold 54px Fredoka,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#FFB6C1";g.fillText("CAFÉ",w/2,h/2+3);});
  const sign=new T.Mesh(new T.PlaneGeometry(1.6,.5),new T.MeshBasicMaterial({map:st})); sign.position.set(3.5,2.05,-.49); room.add(sign);
  for(let i=0;i<Math.round(W*1.75);i++){ const b=new T.Mesh(new T.BoxGeometry(.08,.1,.08),new T.MeshBasicMaterial({color:["#FFD700","#FFB6C1","#9BD35A","#7fd1ff"][i%4]})); b.position.set(-.3+i*.56,2.38-Math.abs(Math.sin(i*.9))*.12,-.46); room.add(b); }
  // wall clock (left wall)
  const ck=new T.Group(); ck.position.set(-.49,1.7,2.6); ck.rotation.y=Math.PI/2; room.add(ck);
  const face=cyl(.32,.32,.05,"#ffffff",0,0,0,ck,16); face.rotation.x=Math.PI/2; const rim=cyl(.35,.35,.04,"#1A2035",0,0,-.02,ck,16); rim.rotation.x=Math.PI/2;
  const hh=new T.Group(), mh=new T.Group(); ck.add(hh); ck.add(mh); hh.position.z=mh.position.z=.04; box(.04,.17,.02,"#1A2035",0,.08,0,hh); box(.03,.25,.02,"#CD5C5C",0,.12,0,mh); room.userData.clock=[hh,mh];
  // shelf with cups on left wall
  box(.25,.05,1.4,"#8C5A33",-.42,1.25,4.6,room); for(let i=0;i<4;i++) cyl(.07,.06,.13,["#FFD700","#FFB6C1","#ffffff","#3A5998"][i],-.4,1.34,4.1+i*.33,room,8);
  // front low wall + door
  const fz=D-.5+.08; box(1.0,.42,.16,"#B97A4A",0,.21,fz,room); box(W-2.0,.42,.16,"#B97A4A",1.5+(W-2)/2,.21,fz,room);
  box(.16,.42,D,"#B97A4A",W-.5+.08,.21,(D-1)/2,room);
  for(const px of [.5,1.5]) box(.12,2.0,.16,"#ffffff",px,1.0,fz,room);
  box(1.12,.14,.18,"#CD5C5C",1,2.0,fz,room);
  const mat2=box(.9,.02,.7,"#3A5998",1,.012,D-1.05,room);
  // awning over door
  for(let i=0;i<4;i++){ const a=box(.3,.06,.55,i%2?"#ffffff":"#CD5C5C",.55+i*.3,2.12,fz+.3,room); a.rotation.x=.35; }
}
buildRoom();
let CITY=window.buildCity?window.buildCity(scene,W,D):null;
// grid overlay (design)
const gridM=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false})); gridM.rotation.x=-Math.PI/2; gridM.visible=false; scene.add(gridM);
function buildGrid(){ const t=D3.canvasTex(W*32,D*32,(g,w,h)=>{ g.strokeStyle="rgba(255,255,255,.75)"; g.lineWidth=2; for(let x=0;x<=W;x++){g.beginPath();g.moveTo(x*32,0);g.lineTo(x*32,h);g.stroke();} for(let z=0;z<=D;z++){g.beginPath();g.moveTo(0,z*32);g.lineTo(w,z*32);g.stroke();} g.fillStyle="rgba(58,89,152,.45)"; g.fillRect(DOOR.x*32+2,DOOR.z*32+2,28,28); });
  if(gridM.material.map) gridM.material.map.dispose(); gridM.material.map=t; gridM.material.needsUpdate=true; gridM.scale.set(W,D,1); gridM.position.set((W-1)/2,.02,(D-1)/2); }
buildGrid();
// ---------------- layout / grid ----------------
const FURN=D3.FURN, furnG=new T.Group(); scene.add(furnG);
const rot=(a,b,r)=>{ for(let i=0;i<(r&3);i++){ const t=a; a=b; b=-t; } return [a,b]; };
const DIRS=[[0,1],[1,0],[0,-1],[-1,0]];
function fp(it){ const f=FURN[it.t]; return (it.r&1)?[f.d,f.w]:[f.w,f.d]; }
function center(it){ const [fw,fd]=fp(it); return [it.x+(fw-1)/2, it.z+(fd-1)/2]; }
function cells(it){ const [fw,fd]=fp(it), o=[]; for(let i=0;i<fw;i++)for(let j=0;j<fd;j++) o.push([it.x+i,it.z+j]); return o; }
function local2w(it,lx,lz){ const [cx,cz]=center(it), f=FURN[it.t]; const [a,b]=rot(lx-(f.w-1)/2,lz-(f.d-1)/2,it.r); return [cx+a,cz+b]; }
function counterOf(L){ return (L||S.layout).find(o=>o.t==="counter"); }
function serviceCell(L){ const c=counterOf(L); const [x,z]=local2w(c,0,2); return [Math.round(x),Math.round(z)]; }
function occGrid(L,skipId){ const g=[]; for(let z=0;z<D;z++){ g.push(new Array(W).fill(null)); }
  for(const it of L){ if(it.id===skipId||FURN[it.t].floor) continue; for(const [x,z] of cells(it)) if(x>=0&&x<W&&z>=0&&z<D) g[z][x]=it; } return g; }
let OCC=null;
function bfs(occ,from,to,allowTarget){
  const key=(x,z)=>z*W+x, prev=new Map(), q=[from]; prev.set(key(...from),null);
  while(q.length){ const [x,z]=q.shift(); if(x===to[0]&&z===to[1]){ const p=[]; let k=key(x,z), c=[x,z]; while(c){ p.unshift(c); c=prev.get(key(...c)); } return p; }
    for(const [dx,dz] of DIRS){ const nx=x+dx, nz=z+dz; if(nx<0||nz<0||nx>=W||nz>=D) continue; if(prev.has(key(nx,nz))) continue;
      const o=occ[nz][nx]; if(o && !(allowTarget&&nx===to[0]&&nz===to[1])) continue; prev.set(key(nx,nz),[x,z]); q.push([nx,nz]); } }
  return null;
}
function validate(L,it){ // returns null if ok, else reason
  const f=FURN[it.t];
  for(const [x,z] of cells(it)){ if(x<0||z<0||x>=W||z>=D) return "Out of the café 超出範圍"; }
  for(const o of L){ if(o.id===it.id) continue; const of=FURN[o.t]; if(!!of.floor!==!!f.floor) continue;
    const cs=cells(o); for(const [x,z] of cells(it)) if(cs.some(c=>c[0]===x&&c[1]===z)) return "Something is there 已有東西"; }
  if(f.floor) return null;
  const L2=L.filter(o=>o.id!==it.id).concat([it]);
  if(cells(it).some(([x,z])=>x===DOOR.x&&z===DOOR.z)) return "Keep the door free 門口要淨空";
  const sc=serviceCell(L2); if(sc[0]<0||sc[1]<0||sc[0]>=W||sc[1]>=D) return "Counter needs space in front 櫃台前要有空間";
  const occ=occGrid(L2); if(occ[sc[1]][sc[0]]) return "Keep the counter front free 櫃台前要淨空";
  const qp=bfs(occ,[DOOR.x,DOOR.z],sc); if(!qp) return "Customers can't reach the counter 客人走不到櫃台";
  if(qp.length<3) return "Counter too close to the door 櫃台離門太近，沒有排隊空間";
  return null;
}
let SEATS=[], QPATH=[];
function cardinal(dx,dz){ return Math.abs(dx)>=Math.abs(dz)?[Math.sign(dx)||0,0]:[0,Math.sign(dz)||0]; }
function nearestTable(cx,cz,pref){
  const dirs=[]; if(pref) dirs.push(pref); DIRS.forEach(d=>{ if(!pref||d[0]!==pref[0]||d[1]!==pref[1]) dirs.push(d); });
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(d=>dirs.push(d));
  for(const [dx,dz] of dirs){ const tx=cx+dx, tz=cz+dz; if(tx<0||tz<0||tx>=W||tz>=D) continue;
    const o=OCC[tz][tx]; if(o&&(o.t==="table"||o.t==="rtable")) return o; }
  return null; }
function walkableTile(x,z,occ){ if(x<0||z<0||x>=W||z>=D) return false; return !occ[z][x]; }
function doorApproach(x,z){
  if(x===DOOR.x&&z===DOOR.z) return true;
  let idx=0,idz=0;
  if(DOOR.z>=D-1) idz=-1; else if(DOOR.z<=0) idz=1; else if(DOOR.x<=0) idx=1; else if(DOOR.x>=W-1) idx=-1; else idz=-1;
  return x===DOOR.x+idx && z===DOOR.z+idz;
}
function buildQueuePath(){
  QPATH=[];
  if(!counterOf()) return;
  const sc=serviceCell(), occ=OCC||occGrid(S.layout);
  if(!sc||sc[0]<0||sc[1]<0||sc[0]>=W||sc[1]>=D) return;
  const MAXQ=4;
  const ok=(x,z,first)=>{
    if(x<0||z<0||x>=W||z>=D) return false;
    if(doorApproach(x,z) && !(first||(x===sc[0]&&z===sc[1]))) return false;
    if(!(x===sc[0]&&z===sc[1]) && !walkableTile(x,z,occ)) return false;
    return true;
  };
  const lineIn=(dx,dz)=>{
    const line=[];
    for(let i=0;i<MAXQ;i++){
      const x=sc[0]+dx*i, z=sc[1]+dz*i;
      if(!ok(x,z,i===0)) break;
      line.push([x,z]);
    }
    return line;
  };
  const sx=Math.sign(DOOR.x-sc[0]), sz=Math.sign(DOOR.z-sc[1]);
  const scored=DIRS.map(([dx,dz])=>{
    const line=lineIn(dx,dz);
    const toward=dx*sx+dz*sz;
    const onDoor=line.some(([x,z])=>doorApproach(x,z)||(x===DOOR.x&&z===DOOR.z));
    return {line,toward,onDoor,n:line.length};
  });
  // Prefer a straight line that does not run into the door path, even if it's shorter
  const away=scored.filter(s=>s.toward<=0 && !s.onDoor && s.n>=2);
  const pool=away.length?away:scored.filter(s=>s.toward<=0 && s.n>=1);
  const use=pool.length?pool:scored;
  use.sort((a,b)=>b.n-a.n || a.toward-b.toward);
  QPATH=use[0]&&use[0].line.length?use[0].line:[[sc[0],sc[1]]];
}
function analyze(){
  OCC=occGrid(S.layout); SEATS=[]; buildQueuePath();
  for(const it of S.layout){ const f=FURN[it.t]; if(!f.seat) continue;
    const pts=f.seat===2?[local2w(it,0,0),local2w(it,1,0)]:[center(it)];
    for(const [x,z] of pts){ const cx=Math.round(x), cz=Math.round(z);
      if(!bfs(OCC,[DOOR.x,DOOR.z],[cx,cz],true)) continue;
      const tb=nearestTable(cx,cz,DIRS[it.r&3]); if(!tb) continue; // dining seats need a table beside them
      const [tcx,tcz]=center(tb); const dir=cardinal(tcx-x,tcz-z);
      SEATS.push({x,z,cx,cz,r:it.r,dir,table:tb,kind:it.t,by:null}); } }
}
function cozy(){ let s=0; for(const it of S.layout) s+=FURN[it.t].dec||0; return s; }
function cozyMax(){ return 5+(S.lvl||0); }
function cozyLvl(){ return clamp(Math.floor(cozy()/7),0,cozyMax()); }
const meshOf=new Map();
function starterCounter(){ return {t:"counter",x:3,z:0,r:0}; }
function repairLayout(){ // make sure exactly one valid counter exists
  const cs=S.layout.filter(o=>o.t==="counter"); if(cs.length>1) S.layout=S.layout.filter(o=>o.t!=="counter"||o===cs[0]);
  let c=counterOf(); if(c && !validate(S.layout,c)) return false;
  if(c) S.layout=S.layout.filter(o=>o!==c);
  const base={...starterCounter(),id:uid++};
  let spot=!validate(S.layout,base)?base:null;
  if(!spot){ for(let r=0;r<4&&!spot;r++) for(let z=0;z<D&&!spot;z++) for(let x=0;x<W&&!spot;x++){ const t={...base,x,z,r}; if(!validate(S.layout,t)) spot=t; } }
  if(!spot){ // clear furniture from the default spot into storage
    const fc=cells(base).concat([[3,2]]); S.layout=S.layout.filter(o=>{ if(FURN[o.t].floor) return true; const hit=cells(o).some(([x,z])=>fc.some(q=>q[0]===x&&q[1]===z)); if(hit) S.inv[o.t]=(S.inv[o.t]||0)+1; return !hit; });
    spot=base; if(validate(S.layout,spot)){ S.layout.forEach(o=>{ if(!FURN[o.t].fixed&&!FURN[o.t].floor) S.inv[o.t]=(S.inv[o.t]||0)+1; }); S.layout=S.layout.filter(o=>FURN[o.t].floor); } }
  S.layout.push(spot); save(); return true;
}
function resetLayout(){
  if(!confirm("Reset the layout? Extra furniture goes to storage.\n重設擺設？多出來的家具會放進倉庫。")) return;
  cancelGhost(true); const own={}; S.layout.forEach(o=>{ if(!FURN[o.t].fixed) own[o.t]=(own[o.t]||0)+1; }); for(const t in S.inv) own[t]=(own[t]||0)+S.inv[t];
  const st=starter(); const need={}; st.forEach(o=>{ if(!FURN[o.t].fixed) need[o.t]=(need[o.t]||0)+1; });
  S.inv={}; for(const t in own){ const left=own[t]-(need[t]||0); if(left>0) S.inv[t]=left; }
  S.layout=st; dsel=null; buildFurn(); save(); drawShop(); refreshGhost(); sfx("place"); toast("Layout reset","擺設已重設");
}
function cancelGhost(silent){ if(ghost&&ghost.orig&&!S.layout.includes(ghost.orig)){ S.layout.push(ghost.orig); } ghost=null; hideBuyAsk(); buildFurn(); if(!silent) sfx("tap"); }
function buildFurn(){
  furnG.clear(); meshOf.clear();
  for(const it of S.layout){ const g=D3.makeFurn(it.t,{color:it.c}); const [cx,cz]=center(it); g.position.set(cx,0,cz); g.rotation.y=(it.r&3)*Math.PI/2; g.userData.id=it.id; furnG.add(g); meshOf.set(it.id,g); }
  analyze(); placeBarista();
}
// ---------------- characters ----------------
const chars=new T.Group(); scene.add(chars);
const barista=D3.makeChar({skin:"#F3B79B",shirt:"#ffffff",pants:"#1A2035",apron:"#3A5998",hat:"barista",hairStyle:"short",hair:"#2b1d14",face:"grin"}); chars.add(barista.root); barista.root.scale.setScalar(1.2);
function placeBarista(){ const c=counterOf(); barista.root.visible=!!c&&mode!=="design"; if(!c) return; const [x,z]=local2w(c,0,0); barista.root.position.set(x,0,z); barista.root.rotation.y=(c.r&3)*Math.PI/2; }
let custs=[], queue=[];
function slotCell(k){ return (k>=0&&k<QPATH.length)?QPATH[k]:null; }
function maxQ(){ return QPATH.length; }
function sameParty(a,b){ if(!a||!b||a===b) return true; return (a.leader||a)===(b.leader||b); }
function indoorCount(){ return queue.length; }
let waitOut=[];
function waitingCount(){ return waitOut.length; }
const MIN_SEP=0.9, DOOR_R=0.85, SIDE_SP=1.05, MAX_WAIT=7, LANEZ=()=>WALKZ+1.2;
function liveAgents(){ return custs.filter(c=>!c.dead&&c.st!=="gone"&&c.st!=="eating"); }
function atSlot(c,cell){ if(!cell) return false; const p=c.ch.root.position; return Math.hypot(p.x-cell[0],p.z-cell[1])<0.22; }
function inDoor(c){ const p=c.ch.root.position; return Math.hypot(p.x-DOOR.x,p.z-DOOR.z)<DOOR_R; }
function allowPass(c){ return !!c && (c.passThru||0)>0; }
function doorBusy(self){
  for(const o of liveAgents()){
    if(self&&(o===self||sameParty(o,self))) continue;
    if(allowPass(o)) continue; // passing through, don't freeze the door
    if(inDoor(o)) return true;
  }
  return false;
}
function partyEntering(){
  return queue.some(c=>{
    if(c.st!=="enter") return false;
    const p=c.ch.root.position;
    return p.z>D-0.9 || inDoor(c);
  });
}
function slotBodies(){ return custs.filter(c=>!c.dead&&!c.kid&&c.st!=="gone"&&c.st!=="hidden"&&c.st!=="eating"&&c.st!=="seatIn"&&c.st!=="seatOut").length; }
function canAdmit(){ return indoorCount()<maxQ() && slotBodies()<maxQ(); }
function sidewalkSpot(i,side){ const s=side<0?-1:1; return {x:DOOR.x+s*(1.25+i*SIDE_SP), z:WALKZ}; }
function packSidewalk(){
  const L=waitOut.filter(c=>(c.side||1)<0), R=waitOut.filter(c=>(c.side||1)>=0);
  L.forEach((c,i)=>{ c.waitSpot=sidewalkSpot(i,-1); });
  R.forEach((c,i)=>{ c.waitSpot=sidewalkSpot(i,1); });
}
function parkOutside(c){
  if(!waitOut.includes(c)) waitOut.push(c);
  c.st="waitOut"; c.slot=-1; c.needPath=false; c.noRate=c.noRate||0;
  (c.kids||[]).forEach(k=>{ k.st="follow"; k.slot=-1; k.pts=[]; });
  packSidewalk();
}
function sendPasserby(c){
  c.noRate=1; c.st="leaving"; c.ch.mode="walk";
  const lane=LANEZ(), dest=c.side<0?-5:W+5;
  c.pts=[{x:c.ch.root.position.x,z:lane},{x:dest,z:lane,gone:1}];
  (c.kids||[]).forEach(k=>{ k.noRate=1; k.st="follow"; k.pts=[]; });
}
function admitParty(c){
  const wi=waitOut.indexOf(c); if(wi>=0) waitOut.splice(wi,1);
  if(!queue.includes(c)) queue.push(c);
  c.needPath=false; c.pts=[];
  assignSlots();
  const dest=slotCell(c.slot)||(QPATH[0]||[0,0]);
  c.ch.root.position.set(dest[0],0,dest[1]);
  c.ch.root.visible=true; c.ch.mode="idle";
  c.slideFrom=c.slideTo={x:dest[0],z:dest[1]}; c.slideT=1;
  faceCounter(c);
  c.st="fadeIn"; c.fadeT=0; c.fadeDur=0.4; c.fadeDir=1;
  setCharOpacity(c,0);
  (c.kids||[]).forEach(k=>{ k.st="hidden"; k.slot=-1; k.ch.root.visible=false; });
  sfx("door");
}
function faceCounter(c){ const cc=counterOf(); if(cc&&c.ch) c.ch.root.rotation.y=((cc.r&3)*Math.PI/2)+Math.PI; }
function tryAdmit(){
  while(waitOut.length && canAdmit()){ admitParty(waitOut[0]); }
}
function assignSlots(){
  queue.forEach((c,k)=>{
    if(c.st==="order"&&k!==0){ c.st="queue"; removeEl(c,"bub"); removeEl(c,"pat"); }
    if(c.slot!==k){
      const vis=c.ch&&c.ch.root.visible && c.st!=="hidden" && c.st!=="fadeIn";
      if(vis){
        const p=c.ch.root.position;
        c.slideFrom={x:p.x,z:p.z}; c.slideT=0;
        const dest=slotCell(k);
        c.slideTo=dest?{x:dest[0],z:dest[1]}:{x:p.x,z:p.z};
      }
      c.slot=k;
    } else c.slot=k;
    (c.kids||[]).forEach(kid=>{
      kid.slot=-1;
      if(kid.st!=="hidden"&&kid.st!=="eating"&&kid.st!=="seatIn"&&kid.st!=="seatOut"&&kid.st!=="gone"){ kid.st="hidden"; if(kid.ch) kid.ch.root.visible=false; }
    });
  });
}
function goToSlot(c){
  const dest=slotCell(c.slot); if(!dest) return;
  const p=c.ch.root.position;
  const pts=[];
  const outside=p.z>D-0.3||p.x<-0.2||p.x>W-0.2;
  if(outside){
    pts.push({x:DOOR.x,z:WALKZ});
    pts.push({x:DOOR.x,z:DOOR.z});
    for(let i=QPATH.length-1;i>=c.slot;i--) pts.push({x:QPATH[i][0],z:QPATH[i][1]});
  }else{
    let best=c.slot, bd=1e9;
    for(let i=QPATH.length-1;i>=c.slot;i--){
      const d=Math.hypot(p.x-QPATH[i][0],p.z-QPATH[i][1]);
      if(d<bd){ bd=d; best=i; }
    }
    for(let i=best;i>=c.slot;i--) pts.push({x:QPATH[i][0],z:QPATH[i][1]});
    if(!pts.length) pts.push({x:dest[0],z:dest[1]});
  }
  c.pts=pts;
}
function snapToSlot(c){ const dest=slotCell(c.slot); if(!dest) return; c.ch.root.position.x=dest[0]; c.ch.root.position.z=dest[1]; c.pts=[]; }
function nextBlocked(c){
  if(!c.pts||!c.pts.length) return false;
  const t=c.pts[0], p=c.ch.root.position;
  if((Math.hypot(t.x-DOOR.x,t.z-DOOR.z)<DOOR_R+0.15 || (Math.round(t.x)===DOOR.x&&Math.round(t.z)===DOOR.z)) && doorBusy(c)) return true;
  if(!inDoor(c) && doorBusy(c) && t.z<=DOOR.z+0.2 && Math.abs(t.x-DOOR.x)<1.1 && p.z>DOOR.z-0.2) return true;
  for(const o of liveAgents()){
    if(o===c||sameParty(o,c)) continue;
    const op=o.ch.root.position;
    if(Math.hypot(op.x-t.x,op.z-t.z)<0.88){
      if(o.slot!=null&&c.slot!=null&&o.slot>=0&&c.slot>=0&&o.slot>c.slot) continue; // someone behind us, don't wait for them
      return true;
    }
  }
  return false;
}
function sepMin(A,B){ return sameParty(A,B)?0.88:((A.kid&&B.kid)?0.82:MIN_SEP); }
function cappedStep(c,tx,tz,sp,soft){
  const p=c.ch.root.position;
  const dx=tx-p.x, dz=tz-p.z, dist=Math.hypot(dx,dz);
  if(dist<1e-5) return 0;
  const ux=dx/dist, uz=dz/dist;
  let step=Math.min(sp,dist);
  if(!soft){
    for(const o of liveAgents()){
      if(o===c||sameParty(o,c)||allowPass(o)) continue;
      const ox=o.ch.root.position.x, oz=o.ch.root.position.z;
      const sep=sepMin(c,o);
      const fx=p.x-ox, fz=p.z-oz;
      const a=1, b=2*(fx*ux+fz*uz), cc=fx*fx+fz*fz-sep*sep;
      const disc=b*b-4*a*cc;
      if(disc>=0){
        const tt=(-b-Math.sqrt(disc))/2;
        if(tt>=-0.02 && tt<step) step=Math.max(0,tt-0.012);
      }else if(Math.hypot(fx,fz)<sep){ step=0; }
    }
    // don't enter a busy door mid-step
    if(!inDoor(c)&&doorBusy(c)){
      const nx=p.x+ux*step, nz=p.z+uz*step;
      if(Math.hypot(nx-DOOR.x,nz-DOOR.z)<DOOR_R) step=0;
    }
  }
  if(step<=1e-4) return 0;
  p.x+=ux*step; p.z+=uz*step;
  return step;
}
function pickOpenSide(lp,sx,sz){
  const tryS=s=>{
    const x=lp.x+sx*s*0.9, z=lp.z+sz*s*0.9;
    if(z>=D-0.15) return 1; // street: any
    if(x<-0.15||x>W-0.15||z<-0.15) return 0;
    const cx=clamp(Math.round(x),0,W-1), cz=clamp(Math.round(z),0,D-1);
    if(OCC&&OCC[cz]&&OCC[cz][cx]) return 0;
    return 1;
  };
  if(tryS(1)&&!tryS(-1)) return 1;
  if(tryS(-1)&&!tryS(1)) return -1;
  // prefer toward cafe center
  return (lp.x<W/2)?1:-1;
}
function followPos(kid){
  const L=kid.leader, i=Math.max(0,L.kids.indexOf(kid));
  const lp=L.ch.root.position;
  const ry=L.ch.root.rotation.y;
  const fx=Math.sin(ry), fz=Math.cos(ry);
  const sx=fz, sz=-fx;
  const standing=L.st==="queue"||L.st==="order"||L.st==="asking"||L.st==="served";
  const inside=lp.z<D-0.25&&lp.x>=-0.2&&lp.x<=W-0.2;
  if(inside&&(standing||L.st==="enter")){
    const base=pickOpenSide(lp,sx,sz);
    const sign=(i%2===0)?base:-base;
    const along=Math.floor(i/2)*0.9;
    return {x:lp.x+sx*sign*0.9-fx*along, z:lp.z+sz*sign*0.9-fz*along};
  }
  const back=0.9*(i+1);
  return {x:lp.x-fx*back, z:lp.z-fz*back};
}
function updateFollow(k,dt){
  if(!k.leader||k.leader.st==="gone"||k.leader.dead){ k.st="gone"; return; }
  const t=followPos(k), p=k.ch.root.position;
  const dx=t.x-p.x, dz=t.z-p.z, d=Math.hypot(dx,dz);
  const sp=2.7*dt;
  if(d<=sp||d<0.05){ p.x=t.x; p.z=t.z; k.ch.mode=k.leader.ch.mode==="walk"?"walk":(k.leader.ch.mode==="happy"?"happy":"idle"); k.ch.root.rotation.y=k.leader.ch.root.rotation.y; }
  else { p.x+=dx/d*sp; p.z+=dz/d*sp; k.ch.mode="walk"; k.ch.root.rotation.y=Math.atan2(dx,dz); }
}
function newCust(item,kid,leader){
  const g=kid?(rnd()<.5?"f":"m"):(item.v==="iris"?"f":"m");
  const look=D3.randomLook(g,kid); const ch=D3.makeChar(look); ch.root.scale.setScalar(kid?.85:1.2);
  const side=rnd()<.5?-1:1;
  ch.root.position.set(0,-8,0); ch.root.visible=false; chars.add(ch.root);
  const c={ch,g,kid,item,leader,kids:[],st:"hidden",pts:[],needPath:false,pat:1,patMax:1,slot:-1,seat:null,tray:null,timer:0,el:{},side,face:0};
  custs.push(c); return c;
}
function curCell(c){ return [clamp(Math.round(c.ch.root.position.x),0,W-1),clamp(Math.round(c.ch.root.position.z),0,D-1)]; }
function setPath(c,cellsArr){ c.pts=cellsArr.map(([x,z])=>({x,z})); }
function familyIndex(c){ return c.leader? (c.leader.kids.indexOf(c)+1) : 0; }
function exitRoute(c){
  const p=c.ch.root.position; let path=[];
  if(p.z<D-.3){ path=bfs(OCC,curCell(c),[DOOR.x,DOOR.z],true)||[[DOOR.x,DOOR.z]]; }
  const lane=LANEZ(), dest=c.side<0?-4.2:W+3.2;
  // leave to the far lane, not through the sidewalk wait line (+x of the door)
  c.pts=path.map(([x,z])=>({x,z})).concat([
    {x:DOOR.x,z:WALKZ},
    {x:DOOR.x-1.2,z:WALKZ},
    {x:DOOR.x-1.2,z:lane},
    {x:dest,z:lane,gone:1}
  ]);
}
function moveAlong(c,dt){
  const p=c.ch.root.position; if(!c.pts||!c.pts.length) return false;
  c._moved=0;
  const t=c.pts[0], dx=t.x-p.x, dz=t.z-p.z, d=Math.hypot(dx,dz), sp=(c.kid?2.2:2.0)*dt;
  if(d>.001) c.ch.root.rotation.y=Math.atan2(dx,dz);
  if(d<=sp||d<=0.04){
    p.x=t.x; p.z=t.z; c.pts.shift(); if(t.gone) c.st="gone";
    c._moved=d>0.01?1:0;
    return !!c.pts.length;
  }
  p.x+=dx/d*sp; p.z+=dz/d*sp;
  c._moved=1;
  return true;
}

// ---------------- clock / day ----------------
let mode="title", gm=8*60, simK=1, dbgK=1, accSpawn=1, phone=null, dayLog=null, modalOpen=false, closing=false, ended=false, ending=false, evUI=false, evRain=0, ev=null, evQueue=[], shake=0;
function fmtTime(m){ m=Math.min(m,21*60); let h=Math.floor(m/60), mm=Math.floor(m%60); const ap=h>=12?"PM":"AM"; h=h%12||12; return h+":"+String(mm).padStart(2,"0")+" "+ap; }
const RATE={8:1.3,9:0.7,10:0.45,11:0.6,12:1.5,13:0.9,14:0.45,15:0.55,16:0.45,17:0.7,18:1.3,19:0.65,20:0.4};
function rushName(){ const h=gm/60; if(h<9.5) return ["Morning coffee rush ☕ 早晨咖啡潮","rush"]; if(h>=12&&h<13.5) return ["LUNCH RUSH! 午餐尖峰 🍔","rush"]; if(h>=18&&h<19.25) return ["Dinner time 晚餐時段 🌙","rush"]; return null; }
function pickItem(family){
  const d=S.day, maxLv=d<=1?1:d===2?2:3; const morning=gm<9.5*60;
  let pool=DATA.orders.filter(o=> family? o.kids>0 : (o.kids===0 && o.lv<=maxLv && (o.type==="build" || o.lv<=maxLv+1)));
  if(!family){ const wantMcq=rnd()<.3; const p2=pool.filter(o=>(o.type==="mcq")===wantMcq); if(p2.length) pool=p2; }
  if(morning&&!family){ const p3=pool.filter(o=>o.o.some(l=>l.i==="coffee"||l.i==="tea")); if(p3.length&&rnd()<.75) pool=p3; }
  let fresh=pool.filter(o=>!S.used.includes(o.id)); if(!fresh.length){ S.used=S.used.filter(id=>!pool.some(o=>o.id===id)); fresh=pool; }
  const recent=custs.map(c=>c.item&&c.item.id); const f2=fresh.filter(o=>!recent.includes(o.id)); if(f2.length) fresh=f2;
  const it=pickA(fresh); S.used.push(it.id); return it;
}
function spawn(forceFam){
  if(!canAdmit()) return false; // no sidewalk waiting line — just wait until a slot is free
  const we=isWeekend(S.day), famP=we?.22:(gm>15*60?.1:.04);
  const family=(forceFam||rnd()<famP) && DATA.orders.some(o=>o.kids>0);
  const item=pickItem(family);
  const c=newCust(item,false,null); const rush=!!rushName();
  c.patMax=c.pat=rush?55:75;
  if(family){ for(let i=0;i<item.kids;i++){ const k=newCust(item,true,c); k.side=c.side; k.st="hidden"; k.ch.root.visible=false; c.kids.push(k); } }
  admitParty(c); return true;
}
function reslot(){ assignSlots(); tryAdmit(); }
function leaveQueue(c){ const i=queue.indexOf(c); if(i>=0){ queue.splice(i,1); } removeEl(c,"bub"); removeEl(c,"pat"); reslot(); }
function leaveAll(c,how){ startFadeOut(c,1.2,null,how==="angry"||how==="fail"?"angry":"happy"); }
function seatOffQueue(st){
  if(!st) return false;
  const x=st.cx!=null?st.cx:st.x, z=st.cz!=null?st.cz:st.z;
  for(const [qx,qz] of (QPATH||[])){ if(Math.hypot(x-qx,z-qz)<0.8) return false; }
  const sc=serviceCell(); if(sc&&Math.hypot(x-sc[0],z-sc[1])<1.05) return false;
  return true;
}
function setCharOpacity(c,op){
  if(!c||!c.ch||!c.ch.root) return;
  c.ch.root.traverse(o=>{
    if(!o.material) return;
    const list=Array.isArray(o.material)?o.material:[o.material];
    list.forEach((m,i)=>{
      if(!m._fadeOwn){
        const n=m.clone(); n._fadeOwn=1; n.transparent=true;
        if(Array.isArray(o.material)) o.material[i]=n; else o.material=n;
        m=n;
      }
      m.opacity=op; m.transparent=op<0.999; m.depthWrite=op>0.85;
    });
  });
}
function tickSlide(c,dt){
  const dest=slotCell(c.slot);
  if(!dest||!c.ch) return true;
  const p=c.ch.root.position;
  if(c.slideTo&&c.slideT!=null&&c.slideT<0.4){
    c.slideT+=dt;
    const u=clamp(c.slideT/0.4,0,1), s=u*u*(3-2*u);
    const a=c.slideFrom||{x:p.x,z:p.z}, b=c.slideTo;
    p.x=a.x+(b.x-a.x)*s; p.z=a.z+(b.z-a.z)*s;
    if(Math.abs(b.x-a.x)+Math.abs(b.z-a.z)>0.01) c.ch.root.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
    c.ch.mode=u<1?"walk":"idle";
    if(u>=1){ p.x=b.x; p.z=b.z; c.slideTo=null; c.ch.mode="idle"; if(c.slot===0) faceCounter(c); }
    return u>=1;
  }
  if(Math.hypot(p.x-dest[0],p.z-dest[1])>0.02){ p.x=dest[0]; p.z=dest[1]; }
  return true;
}
function tickFade(c,dt){
  if(!c||c.fadeDir==null||c.dead||c.st==="gone") return;
  c.fadeT=(c.fadeT||0)+dt;
  const dur=c.fadeDur||0.4;
  const op=c.fadeDir>0?clamp(c.fadeT/dur,0,1):clamp(1-c.fadeT/dur,0,1);
  setCharOpacity(c,op);
  if(c.ch) c.ch.root.visible=op>0.02;
  if(c.fadeT<dur) return;
  if(c.fadeDir>0){
    setCharOpacity(c,1); if(c.ch) c.ch.root.visible=true; c.fadeDir=null;
    if(c.st==="fadeIn"){ c.st=(c.slot===0)?"order":"queue"; if(c.slot===0) faceCounter(c); }
    if(c.st==="seatIn") c.st="eating";
  } else {
    const fn=c._afterFade; c._afterFade=null; c.fadeDir=null;
    setCharOpacity(c,0); if(c.ch) c.ch.root.visible=false;
    if(fn) fn(); else { c.st="gone"; (c.kids||[]).forEach(k=>{ if(k.st==="hidden"||k.st==="fadeOut") k.st="gone"; }); }
  }
}
function fadePadFor(c){
  const p=c.ch.root.position;
  const sc=serviceCell()||[p.x,p.z];
  const cc=counterOf();
  const [bx,bz]=cc?local2w(cc,0,0):[sc[0],sc[1]-1];
  const dx=bx-sc[0], dz=bz-sc[1], d=Math.hypot(dx,dz)||1;
  const ux=dx/d, uz=dz/d;
  let px=0,pz=0;
  if(QPATH[1]){ px=QPATH[1][0]-QPATH[0][0]; pz=QPATH[1][1]-QPATH[0][1]; const L=Math.hypot(px,pz)||1; px/=L; pz/=L; }
  else { px=-uz; pz=ux; }
  const pads=[
    [sc[0]+ux*0.75, sc[1]+uz*0.75],
    [sc[0]+ux*0.75+px*0.85, sc[1]+uz*0.75+pz*0.85],
    [sc[0]+ux*1.55, sc[1]+uz*1.55],
    [sc[0]+ux*0.75+px*1.7, sc[1]+uz*0.75+pz*1.7],
    [sc[0]+ux*1.55+px*0.85, sc[1]+uz*1.55+pz*0.85]
  ];
  const menus=S.layout.filter(it=>it.t==="menu").map(it=>center(it));
  const others=custs.filter(o=>o!==c && !o.dead && o.st!=="gone" && o.st!=="hidden" && o.ch && o.ch.root && o.ch.root.visible);
  for(const pad of pads){
    if(menus.some(([x,z])=>Math.hypot(pad[0]-x,pad[1]-z)<0.62)) continue;
    if(Math.hypot(pad[0]-DOOR.x,pad[1]-DOOR.z)<0.7) continue;
    if(others.every(o=>Math.hypot(o.ch.root.position.x-pad[0], o.ch.root.position.z-pad[1])>=0.65)) return pad;
  }
  const n=others.filter(o=>o.st==="fadeOut").length;
  return [sc[0]+ux*0.75+px*0.85*(n+1), sc[1]+uz*0.75+pz*0.85*(n+1)];
}
function startFadeOut(c,dur,after,kind){
  if(!c||c.dead||c.st==="gone") return;
  if(queue.includes(c)) leaveQueue(c);
  c.st="fadeOut"; c.pts=[]; c.fadeT=0; c.fadeDur=dur==null?1.2:dur; c.fadeDir=-1;
  c._afterFade=after||function(){ c.st="gone"; (c.kids||[]).forEach(k=>k.st="gone"); };
  if(c.ch){ c.ch.mode="idle"; if(c.ch.setFace) c.ch.setFace(kind==="angry"?"angry":"happy");
    if(!c.seat){
      const pad=fadePadFor(c);
      c.ch.root.position.x=pad[0]; c.ch.root.position.z=pad[1];
    }
  }
  try{ removeEl(c,"bub"); removeEl(c,"pat"); }catch(e){}
  if(c.tray&&c.tray.parent&&c.st==="fadeOut"){ /* keep tray at seat; drop if held */ if(c.ch&&c.ch.hold){ c.tray.parent.remove(c.tray); c.tray=null; c.ch.hold=false; } }
}
function startDepart(c,kind){ startFadeOut(c,1.2,null,kind); }
// ---------------- overlays ----------------
const ov=$("#ov"), V3=new T.Vector3();
function scr(x,y,z){ V3.set(x,y,z).project(cam); return [(V3.x+1)/2*window.innerWidth,(1-V3.y)/2*window.innerHeight]; }
function removeEl(c,k){ if(c.el[k]){ c.el[k].remove(); c.el[k]=null; } }
function floater(txt,x,y,z,color){ const e=document.createElement("div"); e.className="flo ol"; e.innerHTML=txt; if(color) e.style.color=color; const [sx,sy]=scr(x,y,z); e.style.left=sx+"px"; e.style.top=sy+"px"; ov.appendChild(e); setTimeout(()=>e.remove(),1700); }
let hand=null;
function updOverlays(){
  for(const c of custs){
    const p=c.ch.root.position;
    if(c.el.bub){ const [x,y]=scr(p.x,1.55,p.z); c.el.bub.style.left=x+'px'; c.el.bub.style.top=y+'px'; if(hand&&hand._for===c){ hand.style.left=x+'px'; hand.style.top=y+'px'; } }
    if(c.el.pat){ const [x,y]=scr(p.x,1.5,p.z); c.el.pat.style.left=x+'px'; c.el.pat.style.top=y+'px'; const f=c.pat/c.patMax; const i=c.el.pat.firstChild; i.style.width=(f*100)+"%"; i.style.background=f>.5?"#3c3":f>.25?"#f5b700":"#e33"; }
  }
  if(phone&&phone.el){ const w=new T.Vector3(); phone.obj.getWorldPosition(w); const [x,y]=scr(w.x,w.y+.55,w.z); phone.el.style.left=x+'px'; phone.el.style.top=y+'px'; }
}
function showHand(c){ if(S.seen.hand) return; hideHand(); hand=document.createElement("div"); hand.className="hand"; hand.textContent="👆"; hand._for=c; ov.appendChild(hand); }
function hideHand(){ if(hand){ hand.remove(); hand=null; } }
// ---------------- service update ----------------
const tmpV=new T.Vector3();
function separateAgents(){
  for(let iter=0;iter<4;iter++){
    const list=liveAgents();
    for(let i=0;i<list.length;i++) for(let j=i+1;j<list.length;j++){
      const A=list[i], B=list[j];
      const a=A.ch.root.position, b=B.ch.root.position;
      let dx=a.x-b.x, dz=a.z-b.z, d=Math.hypot(dx,dz);
      const min=sepMin(A,B);
      if(d<0.03){ dx=.4; dz=.25; d=Math.hypot(dx,dz); }
      if(allowPass(A)||allowPass(B)){
        if(d<0.22){ const push=(0.22-d)*0.3; a.x+=dx/d*push; b.x-=dx/d*push; a.z+=dz/d*push; b.z-=dz/d*push; }
        continue;
      }
      if(d>=min-0.001) continue;
      const queued=s=>s==="queue"||s==="order"||s==="enter"||s==="asking"||s==="served"||s==="waitOut";
      if(sameParty(A,B)){
        const kid=A.kid?A:B, par=kid===A?B:A;
        if(!kid.kid){ a.x+=dx/d*(min-d)*.5; b.x-=dx/d*(min-d)*.5; a.z+=dz/d*(min-d)*.5; b.z-=dz/d*(min-d)*.5; continue; }
        const kp=kid.ch.root.position, pp=par.ch.root.position;
        let kx=kp.x-pp.x, kz=kp.z-pp.z, kd=Math.hypot(kx,kz)||1;
        kp.x=pp.x+kx/kd*min; kp.z=pp.z+kz/kd*min;
        continue;
      }
      const Astand=queued(A.st)&&A.slot>=0&&atSlot(A,slotCell(A.slot));
      const Bstand=queued(B.st)&&B.slot>=0&&atSlot(B,slotCell(B.slot));
      if(Astand&&!Bstand){ b.x=a.x-(dx/d)*min; b.z=a.z-(dz/d)*min; }
      else if(Bstand&&!Astand){ a.x=b.x+(dx/d)*min; a.z=b.z+(dz/d)*min; }
      else if(queued(A.st)&&queued(B.st)&&A.slot!=null&&B.slot!=null&&A.slot!==B.slot&&A.slot>=0&&B.slot>=0){
        const rear=A.slot>B.slot?A:B, front=rear===A?B:A;
        const rp=rear.ch.root.position, fp=front.ch.root.position;
        let rx=rp.x-fp.x, rz=rp.z-fp.z, rd=Math.hypot(rx,rz)||1;
        rp.x=fp.x+rx/rd*min; rp.z=fp.z+rz/rd*min;
      } else {
        const push=(min-d)*0.5;
        a.x+=dx/d*push; b.x-=dx/d*push; a.z+=dz/d*push; b.z-=dz/d*push;
      }
    }
  }
}
const ovStat={frames:0,overlapFrames:0,maxPairs:0,minD:99,busy:0};
const stuckStat={maxStill:0,bad:[],checked:0};
function isParked(c){
  if(c.st==="hidden"||c.st==="gone") return true;
  if(c.st==="eating"||c.st==="order"||c.st==="asking"||c.st==="served"||c.st==="angry") return true;
  if(c.st==="fadeIn"||c.st==="fadeOut"||c.st==="seatIn"||c.st==="seatOut") return true;
  if(c.st==="queue" && c.slot>=0){ const dest=slotCell(c.slot); return dest && atSlot(c,dest); }
  return false;
}
function trackStill(dt){
  if(!(dt>0)) return;
  for(const c of custs){
    if(c.dead||c.st==="gone"||c.st==="hidden") continue;
    stuckStat.checked++;
    if(isParked(c)){ c._still=0; c._lp={x:c.ch.root.position.x,z:c.ch.root.position.z}; continue; }
    const p=c.ch.root.position, lp=c._lp||{x:p.x,z:p.z};
    const moved=Math.hypot(p.x-lp.x,p.z-lp.z);
    if(moved>0.045) c._still=0;
    else c._still=(c._still||0)+dt;
    c._lp={x:p.x,z:p.z};
    if(c._still>stuckStat.maxStill) stuckStat.maxStill=c._still;
    if(c._still>3 && !c._stuckLogged){ c._stuckLogged=1; stuckStat.bad.push({st:c.st,slot:c.slot,kid:!!c.kid,still:+c._still.toFixed(2),x:+p.x.toFixed(2),z:+p.z.toFixed(2)}); }
  }
}
function resetStuck(){ stuckStat.maxStill=0; stuckStat.bad=[]; stuckStat.checked=0; for(const c of custs){ c._still=0; c._stuckLogged=0; } }
function tickOverlap(){
  const list=liveAgents();
  let pairs=0, minD=Infinity;
  for(let i=0;i<list.length;i++) for(let j=i+1;j<list.length;j++){
    const a=list[i].ch.root.position, b=list[j].ch.root.position;
    const d=Math.hypot(a.x-b.x,a.z-b.z);
    if(d<minD) minD=d;
    if(d<0.7) pairs++;
  }
  ovStat.frames++;
  if(pairs>0) ovStat.overlapFrames++;
  if(pairs>ovStat.maxPairs) ovStat.maxPairs=pairs;
  if(minD<ovStat.minD) ovStat.minD=minD;
  if(list.length>ovStat.busy) ovStat.busy=list.length;
  ovStat.lastPairs=pairs; ovStat.lastMin=minD===Infinity?99:minD; ovStat.lastN=list.length;
}
function resetOverlap(){ ovStat.frames=0; ovStat.overlapFrames=0; ovStat.maxPairs=0; ovStat.minD=99; ovStat.busy=0; ovStat.lastPairs=0; ovStat.lastMin=99; ovStat.lastN=0; }
function updService(dt){
  const paused=modalOpen||(evUI&&ev&&ev.type!=="dash"&&ev.type!=="spill")||( !$("#endAsk").classList.contains("hide") );
  const k=paused?0:1;
  const sdt=paused?0:dt*dbgK; // MCQ overlay: clock and everyone pause together; dash/spill keep the café flowing
  if(mode==="service"&&!ended){
    if(!paused) gm+=sdt*GM_PER_SEC;
    // spawning
    if(!paused && gm<20.75*60 && !ending && !closing){ const h=Math.floor(gm/60); let r=(RATE[h]||1)*(1+.15*(S.lvl||0)); const we=isWeekend(S.day); if(we) r*=(h<10?.7:1.12); if(evRain>0) r*=1.35;
      accSpawn+=r/60*sdt*GM_PER_SEC; if(accSpawn>=1){ if(spawn()) accSpawn-=R(.75,1.25); else accSpawn=.9; } }
    else if(!paused && gm>=20.75*60 && !closing){ closing=true; banner("Closing time 打烊囉 🌙","calm",3500); }
    if(gm>=21.6*60){ for(const c of [...queue]) if(c.st!=="asking"){ leaveQueue(c); leaveAll(c); } for(const c of [...waitOut]){ waitOut=waitOut.filter(x=>x!==c); c.noRate=1; leaveAll(c); } }
    // phone
    if(!phone && dayLog.phoneAt.length && gm>=dayLog.phoneAt[0]){ dayLog.phoneAt.shift(); ringPhone(); }
    if(phone && !phone.open){ phone.age+=sdt*GM_PER_SEC; phone.rt-=sdt; if(phone.rt<=0){ phone.rt=3.2; sfx("ring"); }
      if(phone.age>90){ missPhone(); } }
    // end of day
    if((gm>=21*60 || ending) && !modalOpen && !phone && !evUI && !(ev&&ev.live) && custs.every(c=>c.st==="gone"||c.dead)){ endDay(); }
    if(!ending) tickEvents(dt); // real-time so skip / timeout always fire, even if the clock is paused
    if(!paused) tryAdmit();
  }
  // customers — when the clock is paused (MCQ overlay), everyone pauses together
  if(!paused) for(const c of custs){
    const ch=c.ch, p=ch.root.position;
    if(c.st==="hidden"||c.kid&&(c.st==="hidden"||c.st==="gone")){ if(c.st==="hidden") ch.root.visible=false; }
    else if(c.st==="fadeIn"||c.st==="queue"||c.st==="order"||c.st==="asking"){
      tickSlide(c,sdt);
      if(c.st==="fadeIn") tickFade(c,sdt);
      if((c.st==="queue"||c.st==="fadeIn") && c.slot===0 && c.fadeDir==null && atSlot(c,slotCell(0))){
        c.st="order"; ch.mode="idle"; faceCounter(c);
      }
      if(c.st==="order"&&!c.kid&&!c.el.bub&&!modalOpen){ const b=document.createElement("div"); b.className="bub"; b.textContent="!"; b.onpointerdown=e=>{e.stopPropagation(); openOrder(c);}; ov.appendChild(b); c.el.bub=b; sfx("pop"); showHand(c); if(!S.seen.hand) hint("Tap the ! to take the order","點擊驚嘆號接單"); if(c.grace==null) c.grace=1.25; }
      if(c.st==="order"&&c.el.bub){
        if(!c.el.pat){ const b=document.createElement("div"); b.className="pat"; b.innerHTML="<i></i>"; ov.appendChild(b); c.el.pat=b; }
        if(!(modalOpen||voiceSrc)){
          if(c.grace>0) c.grace-=dt*dbgK;
          else { c.pat-=dt*dbgK; if(c.pat<=0){
            ch.setFace("angry"); ch.mode="angry"; sfx("angry"); floater("💢 Too slow! 等太久",p.x,1.6,p.z,"#ffb3b3"); c.lost=1;
            dayLog.lost++; S.ratings.push(1); dayLog.stars.push(1); if(hand&&hand._for===c) hideHand();
            startFadeOut(c,1.2,null,"angry");
          } }
        }
      } else if(c.el.pat){ removeEl(c,"pat"); }
      if(c.st==="asking") ch.mode="idle";
    }
    else if(c.st==="eating"){ c.timer-=sdt*(ending?2.5:1); if(c.tray){ const f=clamp(c.timer/c.eatT,0,1); c.tray.children.forEach((m,i)=>{ if(m.userData.food) m.scale.setScalar(m.userData.s*(.35+.65*f)); }); }
      if(c.timer<=0){ standUp(c); } }
    else if(c.st==="seatIn"){ /* faded in the always-on fade ticker */ }
    D3.animChar(ch,dt);
  }
  if(!paused){ tickOverlap(); trackStill(sdt); }
  // fades run on real time so a served/failed customer is gone in 1–2s
  for(const c of custs){
    if(c.dead||c.st==="gone") continue;
    if(c.st==="fadeOut"||c.st==="seatOut"||c.st==="seatIn"||(c.st==="fadeIn"&&paused)) tickFade(c,dt);
  }
  // remove gone
  for(const c of custs) if(c.st==="gone"&&!c.dead){ c.dead=1; chars.remove(c.ch.root); removeEl(c,"bub"); removeEl(c,"pat"); if(c.tray&&c.tray.parent) c.tray.parent.remove(c.tray); }
  if(custs.length>40) custs=custs.filter(c=>!c.dead);
  // barista
  if(barista.busy>0){ barista.busy-=dt; if(barista.busy<=0) barista.mode="idle"; }
  else if(rnd()<dt*.08 && barista.mode==="idle") barista.huss=1.2;
  D3.animChar(barista,dt);
}
// ---------------- serving ----------------
function orderLines(item){ return item.o; }
function price(item){ let p=0; for(const l of item.o){ p+=(MENU[l.i].p+(l.s==="L"?1:0))*l.q; } return p; }
function makeTray(lines,togo){
  const g=new T.Group();
  if(togo){ D3.box(.3,.3,.2,"#c9925a",0,.15,0,g); D3.box(.3,.04,.2,"#a87440",0,.31,0,g); D3.box(.08,.08,.01,"#CD5C5C",0,.18,.1,g); return g; }
  D3.box(.5,.03,.34,"#CD5C5C",0,0,0,g); const items=[]; lines.forEach(l=>{ for(let i=0;i<l.q;i++) items.push(l); });
  const n=Math.min(items.length,4); for(let i=0;i<n;i++){ const f=D3.makeFood(items[i].i,items[i].s); const s=1.25*(items[i].s==="L"?1.25:1); f.scale.setScalar(s); f.userData.food=1; f.userData.s=s; f.position.set(n===1?0:-.15+.3*(i%2),.02,n<=2?0:(i<2?-.08:.08)); g.add(f); }
  return g;
}
function splitLines(item,n){ const items=[]; item.o.forEach(l=>{ for(let i=0;i<l.q;i++) items.push({i:l.i,s:l.s,q:1}); }); const out=[]; for(let k=0;k<n;k++) out.push([]); items.forEach((it,i)=>out[i%n].push(it)); return out; }
function serveCorrect(c,opts){
  opts=opts||{};
  const item=c.item, pay=price(item);
  let tip=Math.round(pay*(.1+.05*cozyLvl())+2*(c.pat/c.patMax));
  if(opts.smallTip) tip=pay>0?1:0;
  let bonus=0; if(c.critic){ bonus=25; S.money+=bonus; dayLog.earned+=bonus; S.ratings.push(5,5); dayLog.stars.push(5,5); toast("Great review! +$25","寫了好評！+$25","#9BFF9B"); sfx("fanfare"); evBanner("The food writer loved it!","美食評論家好評！","good",2500); }
  S.money+=pay+tip; dayLog.earned+=pay+tip; dayLog.right++; S.tot.right++; S.tot.earned+=pay+tip; updHUD();
  const p=c.ch.root.position; floater(tip?`+$${pay} <small>+$${tip} tip</small>`:`+$${pay}`,p.x,1.7,p.z,"#9BFF9B"); sfx("cash");
  c.ch.mode="happy"; c.ch.setFace("happy"); barista.mode="cheer"; barista.busy=1.0; barista.setFace("happy"); setTimeout(()=>barista.setFace("grin"),1400);
  c.kids.forEach(k=>{ k.ch.setFace("happy"); });
  c.ok=1; leaveQueue(c); finishServe(c);
  setTimeout(()=>{ if(!modalOpen&&!c.reviewed) playVoice((c.g==="f"?"thx_iris":"thx_orion")); },350);
}
function servePartial(c,grade){
  const pay=grade.pay||0;
  S.money+=pay; dayLog.earned+=pay; dayLog.almost=(dayLog.almost||0)+1; S.tot.earned+=pay; updHUD();
  const p=c.ch.root.position; floater(`+$${pay}`,p.x,1.7,p.z,"#FFD700"); sfx("cash");
  const ratio=grade.m?grade.n/grade.m:0;
  c.partStars=ratio>=.7?3:2;
  if(c.critic){ S.ratings.push(c.partStars); dayLog.stars.push(c.partStars); toast("An okay review","評論普通","#FFD700"); evBanner("The food writer was not impressed.","評論家覺得普通。","warn",2500); }
  c.ch.mode="idle"; c.ch.setFace("smile"); barista.mode="cheer"; barista.busy=.8;
  c.kids.forEach(k=>{ k.ch.setFace("smile"); });
  c.ok="almost"; leaveQueue(c); finishServe(c);
}
function serveWrong(c){
  dayLog.wrong++; S.tot.wrong++; const p=c.ch.root.position;
  if(c.critic){ S.ratings.push(1); dayLog.stars.push(1); toast("Bad review...","評論不太好…","#ffb3b3"); }
  floater("✗ Wrong order 點錯了",p.x,1.7,p.z,"#ffb3b3"); sfx("buzz");
  c.ch.mode="angry"; c.ch.setFace("angry"); barista.mode="facepalm"; barista.busy=1.2; c.kids.forEach(k=>k.ch.setFace("sad"));
  leaveQueue(c); startDepart(c,"angry"); S.ratings.push(1); dayLog.stars.push(1);
  setTimeout(()=>{ if(!modalOpen) playVoice(c.g==="f"?"bad_iris":"bad_orion"); },300);
}
function freeSeats(){ return SEATS.filter(s=>!s.by&&s.table); }
function pickSeats(group,c){
  const need=group.length, fs=freeSeats(); if(fs.length<need) return null;
  const by=new Map(); for(const s of fs){ const k=s.table.id; if(!by.has(k)) by.set(k,[]); by.get(k).push(s); }
  const fits=[...by.values()].filter(a=>a.length>=need)
    .sort((A,B)=>Math.min(...A.map(s=>dist2(s,c)))-Math.min(...B.map(s=>dist2(s,c))));
  if(!fits.length) return null;
  const arr=fits[0], chosen=[], start=arr.slice().sort((a,b)=>dist2(a,c)-dist2(b,c))[0];
  chosen.push(start);
  while(chosen.length<need){ const rest=arr.filter(s=>!chosen.includes(s));
    rest.sort((a,b)=>{ const adj=s=>chosen.some(t=>Math.abs(s.cx-t.cx)+Math.abs(s.cz-t.cz)===1)?0:1; return adj(a)-adj(b)||Math.hypot(a.x-start.x,a.z-start.z)-Math.hypot(b.x-start.x,b.z-start.z); });
    chosen.push(rest[0]); }
  return chosen; }
function afterServe(c){ finishServe(c); }
function pickReview(c){
  const all=DATA.reviews||[];
  if(!all.length) return null;
  const voice=c.g==="f"?"iris":"orion";
  const byV=all.filter(r=>r.v===voice);
  const pool=byV.length?byV:all;
  const s=c.stars||5;
  const mood=s>=4?"pos":s<=2?"neg":"mix";
  const fit=pool.filter(r=>r.mood===mood);
  return pickA(fit.length?fit:pool);
}
function showReview(c,r){
  if(!c||!c.ch||!r) return;
  const p=c.ch.root.position;
  const e=document.createElement("div");
  e.className="flo rev ol";
  e.innerHTML="<b>"+esc(r.t)+"</b>"+(r.zh?"<small>"+esc(r.zh)+"</small>":"");
  const [sx,sy]=scr(p.x,1.95,p.z);
  e.style.left=sx+"px"; e.style.top=sy+"px";
  ov.appendChild(e);
  setTimeout(()=>e.remove(),4200);
}
function giveReview(c){
  if(!c||c.kid||c.reviewed||c.critic||!c.ok) return;
  const r=pickReview(c);
  if(!r) return;
  c.reviewed=1; c.review=r;
  if(r.bonus&&r.mood==="pos") c.stars=Math.min(5,(c.stars||5)+1);
  showReview(c,r);
  setTimeout(()=>{ if(!ended&&!modalOpen) playVoice(r.id); },450);
}
function finishServe(c){
  if(!c||c.dead||c.st==="gone"||c.st==="fadeOut") return;
  const item=c.item, group=[c,...(c.kids||[])], togo=!item||item.pl==="togo";
  c.stars=5-(c.pat/c.patMax<.35?1:0);
  if(c.partStars!=null) c.stars=Math.min(c.stars,c.partStars);
  if(!c.kid&&!c.critic) giveReview(c);
  const seats=(!togo)?pickSeats(group,c):null;
  const canSit=seats&&seats.every(seatOffQueue);
  if(canSit){
    c._seatPack={seats,parts:splitLines(item,group.length)};
    startFadeOut(c,1.2,()=>teleportToSeats(c),"happy");
    return;
  }
  if(!togo && !seats){ c.stars-=2; const p=c.ch.root.position; floater("No table! 沒位子 🪑",p.x,1.9,p.z,"#ffd27f"); }
  if(!c.rated){ c.rated=1; rate(c); }
  startFadeOut(c,1.2,null,"happy");
}
function teleportToSeats(c){
  const pack=c._seatPack; c._seatPack=null;
  if(!pack){ c.st="gone"; return; }
  const group=[c,...(c.kids||[])];
  group.forEach((m,i)=>{
    const st=pack.seats[i];
    if(!st){ m.st="gone"; return; }
    st.by=m; m.seat=st;
    m.tray=makeTray(pack.parts[i]&&pack.parts[i].length?pack.parts[i]:[],false);
    if(m.tray){ m.tray.position.set(0,.66,.3); if(m.kid) m.tray.scale.setScalar(1.2); m.ch.body.add(m.tray); m.ch.hold=true; }
    m.ch.root.visible=true;
    sitDown(m);
    m.st="seatIn"; m.fadeT=0; m.fadeDur=0.4; m.fadeDir=1;
    setCharOpacity(m,0);
  });
}
const dist2=(s,c)=>{ const p=c.ch.root.position; return (s.x-p.x)**2+(s.z-p.z)**2; };
function sitDown(m){
  const st=m.seat; const p=m.ch.root.position; const [dx,dz]=st.dir;
  p.x=st.x-dx*.08; p.z=st.z-dz*.08; p.y=st.kind==="sofa"?0.04:(m.kid?.12:0);
  m.ch.root.rotation.y=Math.atan2(dx,dz);
  m.ch.mode="eat"; m.ch.hold=false; m.st="eating"; m.eatT=m.timer=R(14,18);
  if(m.tray){ if(m.tray.parent) m.tray.parent.remove(m.tray); m.tray.scale.setScalar(1);
    if(st.table){ const [tx,tz]=center(st.table); const ox=st.x-tx, oz=st.z-tz, L=Math.hypot(ox,oz)||1;
      const top=st.table.t==="rtable"?.78:.78;
      m.tray.position.set(tx+ox/L*.22,top,tz+oz/L*.22); m.tray.rotation.y=Math.atan2(dx,dz); scene.add(m.tray); }
    else { m.tray=null; startFadeOut(m,1.2,null,"happy"); return; } }
  if(rnd()<.35 && !modalOpen && !voiceSrc && !m.kid && !m.reviewed) setTimeout(()=>{ if(!modalOpen&&!voiceSrc&&!m.reviewed) playVoice(m.g==="f"?"yum_iris":"yum_orion"); },1500);
}
function standUp(m){
  if(m.tray&&m.tray.parent) m.tray.parent.remove(m.tray); m.tray=null; m.ch.setFace("smile"); m.ch.root.position.y=0;
  if(!m.kid && !m.rated){ m.rated=1; rate(m); }
  const st=m.seat;
  startFadeOut(m,1.5,()=>{ if(st){ st.by=null; } m.seat=null; m.st="gone"; },"happy");
  m.st="seatOut";
}
function rate(c){ const s=clamp(c.stars||5,1,5); S.ratings.push(s); dayLog.stars.push(s); const p=c.ch.root.position; floater("★".repeat(s)+"<span style='opacity:.35'>"+"★".repeat(5-s)+"</span>",p.x,1.75,p.z,"#FFD700"); updHUD(); if(s>=5) sfx("sparkle"); }
// ---------------- phone / restock ----------------
function ringPhone(){
  const c=meshOf.get(counterOf().id); const obj=c.userData.phone; const pool=DATA.restock.filter(r=>!S.usedR.includes(r.id)); const list=pool.length?pool:DATA.restock; if(!pool.length) S.usedR=[];
  const item=pickA(list); S.usedR.push(item.id);
  const el=document.createElement("div"); el.className="bub phone"; el.textContent="📞"; ov.appendChild(el);
  phone={item,obj,el,age:0,rt:0,open:false}; el.onpointerdown=e=>{ e.stopPropagation(); openRestock(); };
  banner("📞 The manager is calling! 店長來電","calm",3000);
}
function missPhone(){ if(!phone) return; phone.el.remove(); S.money=Math.max(0,S.money-5); dayLog.earned-=5; dayLog.phoneMiss++; toast("Missed call -$5","沒接到電話"); phone=null; updHUD(); }
// ---------------- UI helpers ----------------
let TH={};
function canEndEarly(){ return mode==="service"&&!ended&&!ending&&gm>=13.5*60; }
function updEndBtn(){ const on=canEndEarly(); $("#btnEnd").classList.toggle("hide",!on); document.body.classList.toggle("has-end",on); }
function updHUD(){ $("#hDay").textContent=DAYN[(S.day-1)%7]; $("#hTime").textContent=mode==="design"?"Prepare 準備中":(gm>=21*60?"CLOSED":fmtTime(gm)); $("#hMoney").textContent="$"+S.money;
  updEndBtn();
  const st=dayLog&&dayLog.stars.length?dayLog.stars:S.ratings.slice(-20); $("#hStars").textContent="★ "+(st.length?(st.reduce((a,b)=>a+b,0)/st.length).toFixed(1):"–"); }
let toastT=0; function toast(en,zh,col,ms){ const t=$("#toast"); t.innerHTML=`<span class="ol" style="${col?"color:"+col:""}">${en}</span>`+(zh?`<small class="ol">${zh}</small>`:""); t.classList.add("on"); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove("on"),ms||2200); }
function needMore(price,el){ const d=Math.max(1,price-S.money); const en="Need $"+d+" more", zh="還差 $"+d; toast(en,zh,"#CD5C5C",3200);
  const tip=$("#needTip"); if(tip&&el&&el.getBoundingClientRect){ const r=el.getBoundingClientRect(); tip.innerHTML=esc(en)+"<small>"+esc(zh)+"</small>"; tip.style.left=(r.left+r.width/2)+"px"; tip.style.top=Math.max(12,r.top-6)+"px"; tip.classList.remove("hide"); tip.classList.add("on"); clearTimeout(needMore.t); needMore.t=setTimeout(()=>{ tip.classList.remove("on"); },3200); } }
let banT=0, banCur=""; function banner(txt,cls,ms){ const b=$("#banner"); b.textContent=txt; b.className=cls||""; clearTimeout(banT); if(ms) banT=setTimeout(()=>{ b.classList.add("hide"); banCur=""; },ms); }
function hint(en,zh){ const h=$("#hint"); h.innerHTML=en+(zh?`<small>${zh}</small>`:""); h.classList.remove("hide"); }
function setInsets(){ document.body.className="m-"+mode; const land=window.innerWidth>window.innerHeight; insets=mode==="design"?{top:land?60:100,bottom:land?150:165}:{top:mode==="title"?20:64,bottom:mode==="title"?20:56}; }
function img(src,cls){ return `<img src="${src}" alt="" draggable="false" ${cls?`class="${cls}"`:""}>`; }
// ---------------- modal: orders ----------------
const mbox=$("#mbox");
let cur=null; // {c,item,kind,sel,pl,replays}
function openModal(html){ mbox.innerHTML=html; $("#modal").classList.remove("hide"); modalOpen=true; mbox.scrollTop=0; }
function closeModal(){ $("#modal").classList.add("hide"); modalOpen=false; cur=null; }
function faceURL(c){ return TH["face_"+c.g]||""; }
function replayBtn(){ return `<button class="replay" id="mRep">🔊 Replay <b id="mRepN">${cur.replays}</b></button>`; }
function bindReplay(){ const b=$("#mRep"); const play=()=>{ b.classList.add("playing"); playVoice(cur.item.id,()=>{ const bb=$("#mRep"); bb&&bb.classList.remove("playing"); }); };
  b.onclick=()=>{ unlockAudio(); if(cur.replays<=0) return; cur.replays--; $("#mRepN").textContent=cur.replays; if(cur.replays<=0) b.disabled=true; sfx("tap"); play(); };
  play(); }
function openOrder(c){
  if(modalOpen||c.st!=="order") return; unlockAudio(); hideHand(); S.seen.hand=1; removeEl(c,"bub");
  $("#hint").classList.add("hide"); c.st="asking"; c.ch.setFace("wink"); setTimeout(()=>c.ch.setFace("grin"),600); sfx("pop");
  cur={c,item:c.item,sel:{},pl:null,replays:3}; const it=c.item;
  if(it.type==="mcq") return openMcq();
  const cards=DATA.menu.map(m=>m.dr?
    `<div class="mi dr" data-i="${m.id}">${img(TH["f_"+m.id])}<div class="lb">${m.en}<small class="zh">${m.zh}</small></div><div class="gq"><button data-i="${m.id}" data-s="S">S</button><button data-i="${m.id}" data-s="L">L</button></div><span class="n hide"></span></div>`:
    `<button class="mi" data-i="${m.id}">${img(TH["f_"+m.id])}<div class="lb">${m.en}<small class="zh">${m.zh}</small></div><span class="n hide"></span></button>`).join("");
  openModal(`<div class="mh"><div class="face" style="background-image:url(${faceURL(c)})"></div><div class="tt">Listen &amp; make the order<small>聽客人點餐，選出餐點</small></div>${replayBtn()}</div>
    <div class="tray" id="mTray"></div>
    <div class="grid" id="mGrid">${cards}</div>
    <div class="row"><button class="tog" data-pl="here">🍽️ For here<small>內用</small></button><button class="tog" data-pl="togo">🛍️ To go<small>外帶</small></button></div>
    <button class="big serve" id="mServe" disabled>Serve ✓ <small>出餐</small></button>`);
  bindReplay(); drawTray();
  $("#mGrid").onclick=e=>{ const b=e.target.closest("[data-i]"); if(!b) return; const m=MENU[b.dataset.i];
    if(m.dr && !b.dataset.s){ b.classList.add("pulse"); toast("Choose S or L","選小杯或大杯"); return; }
    const key=m.id+"|"+(m.dr?b.dataset.s:""); cur.sel[key]=(cur.sel[key]||0)+1; sfx("tap"); drawTray(); };
  mbox.querySelectorAll("[data-pl]").forEach(b=>b.onclick=()=>{ cur.pl=b.dataset.pl; sfx("tap"); mbox.querySelectorAll("[data-pl]").forEach(x=>x.classList.toggle("on",x===b)); drawTray(); });
  $("#mServe").onclick=()=>submitBuild();
}
function lineName(i,s,q){ const m=MENU[i]; const sz=s==="S"?"small ":s==="L"?"large ":""; return (q>1?q+"× ":"")+sz+m.en; }
function lineZh(i,s){ return (s==="S"?"小杯":s==="L"?"大杯":"")+MENU[i].zh; }
function drawTray(){
  const t=$("#mTray"); const keys=Object.keys(cur.sel).filter(k=>cur.sel[k]>0);
  t.innerHTML=keys.length?keys.map(k=>{ const [i,s]=k.split("|"); return `<button class="chip" data-k="${k}">${img(TH["f_"+i])}<span class="cl">${esc(lineName(i,s,cur.sel[k]))}<small>${esc(lineZh(i,s))}</small></span><b>✕</b></button>`; }).join(""):`<span class="empty">Your tray is empty · 點下方餐點放上托盤</span>`;
  t.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{ const k=b.dataset.k; cur.sel[k]--; if(cur.sel[k]<=0) delete cur.sel[k]; sfx("tap"); drawTray(); });
  mbox.querySelectorAll(".mi").forEach(el=>{ const i=el.dataset.i; let n=0; for(const k in cur.sel) if(k.split("|")[0]===i) n+=cur.sel[k]; const b=el.querySelector(".n"); b.textContent=n; b.classList.toggle("hide",!n); });
  $("#mServe").disabled=!(keys.length&&cur.pl);
}
function answerOf(item){ const m={}; item.o.forEach(l=>{ m[l.i+"|"+l.s]=(m[l.i+"|"+l.s]||0)+l.q; }); return m; }
function giveFreeReplay(){ cur.replays=(cur.replays||0)+1; const b=$("#mRep"), n=$("#mRepN"); if(n) n.textContent=cur.replays; if(b) b.disabled=false; }
function showTryAgain(en,zh){
  let el=$("#tryAgain");
  if(!el){ el=document.createElement("div"); el.id="tryAgain"; const mh=mbox.querySelector(".mh"); if(mh&&mh.nextSibling) mbox.insertBefore(el,mh.nextSibling); else mbox.prepend(el); }
  el.innerHTML=`<b>Try again! 再試一次</b><small>${esc(en||"")}${zh?" · "+esc(zh):""}</small>`;
}
function gradeBuild(item,got,pl){
  const pool={}; for(const k of Object.keys(got||{})) if(got[k]>0) pool[k]=got[k];
  const parts=[];
  for(const line of item.o){
    const exactKey=line.i+"|"+line.s, anyKeys=Object.keys(pool).filter(k=>k.split("|")[0]===line.i&&pool[k]>0);
    const exact=pool[exactKey]||0, hasItem=anyKeys.length>0;
    parts.push({kind:"item",id:line.i,ok:hasItem});
    if(line.s) parts.push({kind:"size",id:line.i,ok:exact>0,want:line.s});
    parts.push({kind:"qty",id:line.i,ok:exact===line.q,want:line.q,got:exact});
    if(exact>=line.q){ pool[exactKey]=exact-line.q; }
    else if(exact>0){ pool[exactKey]=0; }
    else if(hasItem){ let need=line.q; for(const k of anyKeys){ const take=Math.min(need,pool[k]); pool[k]-=take; need-=take; } }
  }
  for(const k of Object.keys(pool)){ if(pool[k]>0){ const [i,s]=k.split("|"); parts.push({kind:"extra",ok:false,key:k,q:pool[k],label:lineName(i,s,pool[k])}); } }
  parts.push({kind:"place",ok:pl===item.pl,want:item.pl,got:pl});
  const n=parts.filter(p=>p.ok).length, m=parts.length, full=price(item);
  let pay=0; if(n===m&&m>0) pay=full; else if(n>=1) pay=Math.max(Math.ceil(full*.5), Math.round(full*n/m));
  return {n,m,parts,pay,perfect:n===m&&m>0,any:n>=1};
}
function retryHint(grade){
  const w=grade.parts.filter(p=>!p.ok);
  const items=w.filter(p=>p.kind==="item"||p.kind==="extra").length;
  const sizes=w.some(p=>p.kind==="size"), qtys=w.some(p=>p.kind==="qty"), place=w.some(p=>p.kind==="place");
  if(items===1) return ["1 item is wrong","有 1 項餐點不對"];
  if(items>1) return [items+" items are wrong","有 "+items+" 項餐點不對"];
  if(sizes) return ["Check the size (S or L)","請檢查是小杯還是大杯"];
  if(qtys) return ["Check the quantity","請檢查數量"];
  if(place) return ["Check for here or to go","請檢查內用或外帶"];
  return ["Something is not quite right","有地方不太對"];
}
function shakeWrong(item,got,pl){
  const want=answerOf(item);
  const tray=$("#mTray"); if(tray) tray.querySelectorAll(".chip").forEach(ch=>{ const k=ch.dataset.k; ch.classList.toggle("ok",(want[k]||0)===(got[k]||0)&&(got[k]||0)>0); ch.classList.toggle("bad",(want[k]||0)!==(got[k]||0)); ch.classList.toggle("shake",(want[k]||0)!==(got[k]||0)); });
  if(pl!==item.pl) mbox.querySelectorAll("[data-pl]").forEach(b=>b.classList.add("shake"));
}
function gradeFeedbackHTML(item,got,pl,grade){
  const want=answerOf(item);
  const keys=[...new Set([...Object.keys(want),...Object.keys(got||{})])].filter(k=>(want[k]||0)>0||(got[k]||0)>0);
  let h=`<div class="sec"><span class="lab">Your order 你的餐點 · ${grade.n}/${grade.m} correct</span>`;
  for(const k of keys){
    const [i,sz]=k.split("|"), g=got[k]||0, w=want[k]||0, ok=g===w&&g>0;
    if(ok) h+=`<span class="chip ok">${img(TH["f_"+i])}<span class="cl">${esc(lineName(i,sz,g))}<small>${esc(lineZh(i,sz))}</small></span></span>`;
    else if(g>0) h+=`<span class="chip bad">${img(TH["f_"+i])}<span class="cl">${esc(lineName(i,sz,g))}<small>${esc(lineZh(i,sz))}${w? " · 正確："+esc(lineName(i,sz,w)): " · extra 多點了"}</small></span></span>`;
    else h+=`<span class="chip bad">${img(TH["f_"+i])}<span class="cl">Missing 漏掉了<small>正確：${esc(lineName(i,sz,w))} ${esc(lineZh(i,sz))}</small></span></span>`;
  }
  const plOk=pl===item.pl, plLab=p=>p==="here"?"🍽️ For here 內用":p==="togo"?"🛍️ To go 外帶":"—";
  h+=`<span class="chip ${plOk?"ok":"bad"}">${plLab(pl)}${plOk?"":" <small>正確："+plLab(item.pl)+"</small>"}</span></div>`;
  return h;
}
function submitBuild(){
  const got={...cur.sel}, grade=gradeBuild(cur.item,got,cur.pl);
  if(grade.perfect){ finish(true,()=>chipsHTML(got)+placeHTML(cur.pl),grade); return; }
  if(!cur.tried){ cur.tried=1; giveFreeReplay(); shakeWrong(cur.item,got,cur.pl); const [en,zh]=retryHint(grade); showTryAgain(en,zh); sfx("buzz"); return; }
  finish(false,()=>gradeFeedbackHTML(cur.item,got,cur.pl,grade),grade);
}
function chipsHTML(m){ return Object.keys(m).filter(k=>m[k]>0).map(k=>{ const [i,s]=k.split("|"); return `<span class="chip">${img(TH["f_"+i])}<span class="cl">${esc(lineName(i,s,m[k]))}<small>${esc(lineZh(i,s))}</small></span></span>`; }).join(" ")||"—"; }
function placeHTML(pl){ return pl?` <span class="chip">${pl==="here"?"🍽️ For here 內用":"🛍️ To go 外帶"}</span>`:""; }
function openMcq(){
  const c=cur.c, it=cur.item; const order=[0,1,2].sort(()=>rnd()-.5); cur.order=order;
  openModal(`<div class="mh"><div class="face" style="background-image:url(${faceURL(c)})"></div><div class="tt">Listen to the customer<small>仔細聽客人說什麼</small></div>${replayBtn()}</div>
   <div class="q">${esc(it.q)}<small>${esc(it.qzh)}</small></div>
   ${order.map(i=>`<button class="opt" data-o="${i}">${esc(it.opts[i])}</button>`).join("")}`);
  bindReplay();
  mbox.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ const i=+b.dataset.o; if(i===it.ans){ cur.picked=i; finish(true,()=>esc(it.opts[i])); return; } if(!cur.tried){ cur.tried=1; b.disabled=true; b.classList.add("used"); giveFreeReplay(); showTryAgain("Pick another answer","再選一次"); sfx("buzz"); return; } cur.picked=i; finish(false,()=>esc(it.opts[i])); });
}
function markKW(text,kw){ let h=esc(text); const list=kw.map(k=>k[0]).sort((a,b)=>b.length-a.length);
  for(const k of list){ const re=new RegExp("(?![^<]*>)("+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","i"); h=h.replace(re,"<mark>$1</mark>"); } return h; }
function finish(ok, yourHTML, grade){
  const c=cur.c, it=cur.item, retried=!!cur.tried; stopVoice();
  if(ok){ dayLog.items.push({id:it.id,ok:1,retry:retried}); closeModal();
    if(retried){ toast("Got it!","這次對了 ✓","#9BFF9B"); sfx("ding"); serveCorrect(c,{smallTip:true}); }
    else { toast(pickA(["Perfect!","Great job!","Awesome!","Nice!"]),"完全正確 ✓","#9BFF9B"); sfx("ding"); serveCorrect(c); }
    return; }
  dayLog.items.push({id:it.id,ok:0,almost:!!(grade&&grade.any),n:grade&&grade.n,m:grade&&grade.m});
  it.kw.forEach(([en,zh])=>{ if(!dayLog.missed.some(w=>w[0]===en)) dayLog.missed.push([en,zh]); });
  sfx("buzz"); $("#toast").classList.remove("on");
  const almost=grade&&grade.any;
  const title=almost?`Almost! 差一點！ +$${grade.pay} <small>(${grade.n}/${grade.m} correct)</small>`:`Oops! 不對喔`;
  const body=almost? yourHTML() : `<div class="sec"><span class="lab">Correct answer 正確答案</span>${it.type==="mcq"?esc(it.opts[it.ans]):chipsHTML(answerOf(it))+placeHTML(it.pl)}</div>
    <div class="sec bad"><span class="lab">Your answer 你的答案</span>${yourHTML()}</div>`;
  openModal(`<div class="fb"><h2 class="ol" style="color:${almost?"#c98900":"#ffb3b3"}">${title}</h2>
    ${body}
    <div class="sec"><span class="lab">What the customer said 客人說的話</span>“${markKW(it.t,it.kw)}”<div class="zh">${esc(it.zh)}</div></div>
    <div class="btns"><button class="big" id="fbL" style="background:#7fd1ff">🔊 Listen<small>再聽一次</small></button><button class="big" id="fbOK">OK<small>了解</small></button></div></div>`);
  $("#fbL").onclick=()=>playVoice(it.id); $("#fbOK").onclick=()=>{ stopVoice(); closeModal(); if(almost) servePartial(c,grade); else serveWrong(c); };
  modalOpen=true; cur={c,item:it,fb:1};
}
// ---------------- modal: restock ----------------
function openRestock(){
  if(modalOpen||!phone) return; unlockAudio(); phone.open=true; phone.el.remove(); sfx("pop");
  cur={item:phone.item,sel:{},replays:3,restock:1};
  const cards=DATA.groc.map(g=>`<div class="mi" data-g="${g.id}">${img(TH["g_"+g.id])}<div class="lb">${g.en}<small class="zh">${g.zh}</small></div><div class="gq"><button data-g="${g.id}" data-d="-1">−</button><b id="gq_${g.id}">0</b><button data-g="${g.id}" data-d="1">+</button></div></div>`).join("");
  openModal(`<div class="mh"><div class="face" style="background:#7fd1ff;display:flex;align-items:center;justify-content:center;font-size:28px">📞</div><div class="tt">Manager's call: order groceries<small>店長來電：聽清楚要訂什麼、訂多少</small></div>${replayBtn()}</div>
    <div class="grid" id="gGrid">${cards}</div><button class="big serve" id="gGo" disabled>Order ✓ <small>送出訂單</small></button>`);
  bindReplay();
  $("#gGrid").onclick=e=>{ const b=e.target.closest("button[data-g]"); if(!b) return; const id=b.dataset.g; cur.sel[id]=clamp((cur.sel[id]||0)+(+b.dataset.d),0,5); $("#gq_"+id).textContent=cur.sel[id]; b.closest(".mi").classList.toggle("has",cur.sel[id]>0); sfx("tap"); $("#gGo").disabled=!Object.values(cur.sel).some(v=>v>0); };
  $("#gGo").onclick=()=>{ const want=cur.item.g; let ok=true; for(const g of DATA.groc){ if((want[g.id]||0)!==(cur.sel[g.id]||0)) ok=false; }
    if(ok){ finishRestock(true); return; }
    if(!cur.tried){ cur.tried=1; giveFreeReplay();
      for(const g of DATA.groc){ const el=mbox.querySelector(`.mi[data-g="${g.id}"]`); if(el&&(want[g.id]||0)!==(cur.sel[g.id]||0)) el.classList.add("shake","bad"); }
      showTryAgain("Check the items and amounts","請檢查品項和數量"); sfx("buzz"); return; }
    finishRestock(false); };
}
function grocList(m){ return Object.keys(m).filter(k=>m[k]>0).map(k=>`<span class="chip">${img(TH["g_"+k])}<span class="cl">${m[k]}× ${esc(GROC[k].en)}<small>${esc(GROC[k].zh)}</small></span></span>`).join(" ")||"—"; }
function finishRestock(ok){
  const it=cur.item, sel=cur.sel; stopVoice(); dayLog.items.push({id:it.id,ok}); phone=null;
  if(ok){ dayLog.restockOK++; S.money+=10; dayLog.earned+=10; updHUD(); closeModal(); toast("Restocked! +$10","進貨完成 ✓","#9BFF9B"); sfx("cash"); barista.mode="cheer"; barista.busy=1; return; }
  dayLog.restockBad++; S.money=Math.max(0,S.money-10); dayLog.earned-=10; updHUD(); sfx("buzz");
  it.kw.forEach(([en,zh])=>{ if(!dayLog.missed.some(w=>w[0]===en)) dayLog.missed.push([en,zh]); });
  openModal(`<div class="fb"><h2 class="ol" style="color:#ffb3b3">Wrong delivery! -$10<br><small style="font-size:16px">送錯貨了</small></h2>
    <div class="sec"><span class="lab">Correct order 正確訂單</span>${grocList(it.g)}</div>
    <div class="sec bad"><span class="lab">Your order 你的訂單</span>${grocList(sel)}</div>
    <div class="sec"><span class="lab">What the manager said 店長說的話</span>“${markKW(it.t,it.kw)}”<div class="zh">${esc(it.zh)}</div></div>
    <div class="btns"><button class="big" id="fbL" style="background:#7fd1ff">🔊 Listen<small>再聽一次</small></button><button class="big" id="fbOK">OK<small>了解</small></button></div></div>`);
  cur={item:it,fb:1}; $("#fbL").onclick=()=>playVoice(it.id); $("#fbOK").onclick=()=>{ stopVoice(); closeModal(); };
}
// ---------------- day flow ----------------
function newDayLog(){ const we=isWeekend(S.day); return {earned:0,right:0,wrong:0,almost:0,lost:0,stars:[],missed:[],items:[],restockOK:0,restockBad:0,phoneMiss:0,evOk:0,evBad:0,phoneAt:we?[10*60+15,16*60]:[10*60+40,15*60+30]}; }
function clearCusts(){ for(const c of custs){ chars.remove(c.ch.root); removeEl(c,"bub"); removeEl(c,"pat"); if(c.tray&&c.tray.parent) c.tray.parent.remove(c.tray); } custs=[]; queue=[]; SEATS.forEach(s=>s.by=null); if(phone){ phone.el.remove(); phone=null; } hideHand(); }
function enterDesign(){ if(typeof ghost!=="undefined"&&ghost) cancelGhost(true); if(!counterOf()) repairLayout();
  mode="design"; clearCusts(); gm=8*60; dayLog=newDayLog(); closeModal(); setInsets(); fit();
  $("#hud").classList.remove("hide"); $("#btnMusic").classList.remove("hide"); $("#btnEnd").classList.add("hide"); document.body.classList.remove("has-end"); $("#designBar").classList.remove("hide"); $("#hint").classList.add("hide");
  gridM.visible=true; barista.root.visible=false; setBGV(.07); dsel=null; ghost=null; drawShop(); refreshGhost(); updHUD();
  const we=isWeekend(S.day);
  banner(`Day ${S.day} · ${DAYF[(S.day-1)%7]} ${DAYZ[(S.day-1)%7]}${we?" · Weekend 週末 (busy!)":""}`,we?"":"calm",3500);
  hint("Drag furniture to a new tile, or tap it for options.","拖曳家具到新位置，或點一下打開選單");
  setTimeout(()=>{ if(mode==="design") $("#hint").classList.add("hide"); },5000);
}
function openCafe(){
  if(ghost){ cancelGhost(true); dsel=null; refreshGhost(); }
  const c=counterOf(); if(!c){ repairLayout(); buildFurn(); toast("The counter was restored","櫃台已放回，請再按一次開店"); return; }
  const bad=validate(S.layout,c); if(bad){ toast("Can't open: "+bad.split(" ").slice(0,6).join(" "),"無法開店："+(bad.match(/[\u4e00-\u9fff].*$/)||[""])[0]); sfx("buzz"); return; }
  mode="service"; gridM.visible=false; dsel=null; ghost=null; clearHL(); $("#designBar").classList.add("hide"); setInsets(); fit(); analyze(); placeBarista(); barista.mode="idle"; barista.busy=0;
  gm=8*60; accSpawn=1; waitOut=[]; resetOverlap(); closing=false; ended=false; ending=false; dayLog=newDayLog(); planEvents(); clearEvent(true); $("#btnEnd").classList.add("hide"); document.body.classList.remove("has-end"); setBGV(.05); save(); updHUD();
  sfx("door"); hint("Customers are coming!","客人來了！點擊 ！ 接單"); setTimeout(()=>{ if(mode==="service"&&S.seen.hand) $("#hint").classList.add("hide"); },4000);
}
function politeLeave(c){
  if(!c||c.dead||c.st==="gone"||c.st==="eating"||c.st==="seatIn"||c.st==="seatOut") return;
  if(c.st==="fadeOut") return;
  startFadeOut(c,1.2,null,"happy");
}
function startEarlyClose(){
  if(ended||ending||mode!=="service") return;
  ending=true; closing=true; $("#endAsk").classList.add("hide"); $("#btnEnd").classList.add("hide"); document.body.classList.remove("has-end");
  if(typeof clearEvent==="function") clearEvent(true);
  banner("Closing early 提早打烊 🌙","calm",3500); sfx("door");
  if(phone){ if(phone.el) phone.el.remove(); phone=null; }
  if(cur&&cur.c){ stopVoice(); closeModal(); politeLeave(cur.c); }
  for(const c of [...custs]) politeLeave(c);
  // eaters keep their food and rating; wrap up sooner
  for(const c of custs){ if(c.st==="eating"&&c.timer>5) c.timer=5; }
  gm=Math.max(gm,21*60); updHUD();
  setTimeout(()=>{ if(ended) return; for(const c of [...custs]){ if(c.st==="eating") standUp(c); else if(c.st==="seatIn"||c.st==="served"||c.st==="fadeIn"||c.st==="queue"||c.st==="order"){ if(c.tray&&c.tray.parent) c.tray.parent.remove(c.tray); if(!c.kid&&!c.rated&&c.ok){ c.rated=1; rate(c); } startFadeOut(c,1.2,null,"happy"); } } },2000);
}
function endDay(){
  if(ended) return; ended=true; mode="summary"; const early=!!ending; ending=false; S.day++; save(); sfx("fanfare"); $("#hint").classList.add("hide"); banner("","",1); $("#btnEnd").classList.add("hide"); document.body.classList.remove("has-end");
  const L=dayLog, st=L.stars.length?(L.stars.reduce((a,b)=>a+b,0)/L.stars.length):0;
  const words=L.missed.map(([en,zh])=>`<div><span>${esc(en)}</span><span>${esc(zh)}</span></div>`).join("")||"<div><span>No missed words! 全對 🎉</span></div>";
  const evLine=(L.evOk||L.evBad)?`<div class="stat">${L.evOk||0}/${(L.evOk||0)+(L.evBad||0)}<small>Events 事件</small></div>`:"";
  openModal(`<div class="sum"><h2 class="ol">${DAYF[(S.day-2)%7]} is over!<small>今天營業結束${early?" · Closed early 提早打烊":""}</small></h2>
    <div class="stats"><div class="stat">$${L.earned}<small>Earned today 今日收入</small></div><div class="stat">$${S.money}<small>Total money 總金額</small></div>
    <div class="stat" style="color:#1f8a3a">✓ ${L.right}<small>Right orders 正確</small></div><div class="stat" style="color:#CD5C5C">✗ ${L.wrong}<small>Wrong orders 錯誤</small></div>${L.almost?`<div class="stat" style="color:#c98900">~ ${L.almost}<small>Almost 差一點</small></div>`:""}
    <div class="stat">${st?"★ "+st.toFixed(1):"–"}<small>Rating 評價</small></div><div class="stat">${L.lost}<small>Left angry 等太久離開</small></div>
    <div class="stat">📦 ${L.restockOK}/${L.restockOK+L.restockBad}<small>Restock right 進貨正確</small></div><div class="stat">${cozyLvl()}/${cozyMax()}<small>Cozy level 舒適度</small></div>${evLine}</div>
    <div class="words"><b>Words to review 複習單字</b>${words}</div>
    <div class="btns"><button class="big" id="sNext">Next day ▶<small>下一天：${DAYF[(S.day-1)%7]}</small></button></div></div>`);
  $("#sNext").onclick=()=>{ sfx("pop"); enterDesign(); };
}
// ---------------- design mode ----------------
let dsel=null, ghost=null; const hlM=new T.MeshBasicMaterial({color:0x5BBE8A,transparent:true,opacity:.55,depthWrite:false}); const hl=new T.Group(); scene.add(hl);
function clearHL(){ hl.clear(); }
function showHL(it,okc){ hl.clear(); hlM.color.set(okc==="bad"?0xff5050:okc==="sel"?0xFFD700:0x5BBE8A); for(const [x,z] of cells(it)){ const m=new T.Mesh(new T.PlaneGeometry(.94,.94),hlM); m.rotation.x=-Math.PI/2; m.position.set(x,.03,z); hl.add(m); } }

const PAL={
  chair:["#CD5C5C","#3A5998","#FFD700","#5BBE8A"],
  stool:["#CD5C5C","#3A5998","#FFD700","#FFB6C1"],
  sofa:["#8E6CCF","#3A5998","#CD5C5C","#5BBE8A"],
  table:["#C48A4A","#ffffff","#FFB6C1","#3A5998"],
  rtable:["#ffffff","#C48A4A","#FFB6C1","#5BBE8A"]
};
function defColor(t){ return (PAL[t]||[])[0]; }
function cycleColor(it){ const p=PAL[it.t]; if(!p||!p.length) return; const cur=(it.c||defColor(it.t)||"").toLowerCase(); const i=p.findIndex(x=>x.toLowerCase()===cur); it.c=p[(i<0?0:i+1)%p.length]; }
function drawShop(){
  const order=["chair","table","stool","rtable","plant","menu","lamp","rug","bigplant","sofa","shelf","cakecase","bear","jukebox"];
  const lv=S.lvl||0, mx=lv>=SIZES.length-1, np=EXP_PRICE[lv+1];
  const exp=`<button class="card exp ${!mx&&S.money<np?"poor":""}" id="cExp"><span class="ico">🏗️</span>Expand café<br><small>擴建店面</small><span class="lv">Lv ${lv+1}/${SIZES.length} · ${W}×${D}</span><span class="pr">${mx?"MAX 已最大":"→ "+SIZES[lv+1].join("×")+" · $"+np}</span></button>`;
  $("#shop").innerHTML=exp+order.map(t=>{ const f=FURN[t], own=S.inv[t]||0, lock=f.day&&S.day<f.day;
    return `<button class="card ${lock?"lock":""} ${!own&&!lock&&S.money<f.price?"poor":""}" data-t="${t}">${img(TH["u_"+t])}${f.name}<br><small>${f.zh}</small><span class="pr ${own?"own":""}">${lock?"🔒 Day "+f.day:own?"Stored ×"+own:"$"+f.price}</span></button>`; }).join("");
  $("#shop").querySelectorAll("img,.card").forEach(el=>{ el.draggable=false; el.setAttribute("draggable","false"); });
  $("#shop").querySelectorAll(".card[data-t]").forEach(b=>b.onclick=()=>{ if(shopDragged||shopTapped) return; shopTap(b.dataset.t,b); });
  const ex=$("#cExp"); if(ex) ex.onclick=()=>{ if(shopDragged||shopTapped) return; expandCafe(); };
  updShopScroll();
}
let shopDragged=false, shopTapped=false;
function beginShopDrag(t,e,card){
  if(ghost){ toast("Place or cancel first","先放好或取消"); return false; }
  const f=FURN[t]; if(!f) return false;
  if(f.day&&S.day<f.day){ toast("Unlocks on Day "+f.day,"第 "+f.day+" 天解鎖"); sfx("buzz"); return false; }
  const own=S.inv[t]||0; if(!own&&S.money<f.price){ needMore(f.price, card||document.querySelector('#shop .card[data-t="'+t+'"]')); sfx("buzz"); return false; }
  const it={id:uid++,t,x:0,z:0,r:t==="chair"?2:0,c:defColor(t)};
  ghost={it,isNew:true,fromInv:own>0,shopDrag:true}; dsel=null;
  const cell=e&&cellAt(e);
  if(cell) moveGhostTo(cell);
  else { const sp=findSpot(it); if(sp) ghost.it=sp; }
  sfx("pop"); refreshGhost();
  return true;
}

function updShopScroll(){
  const w=$("#shopWrap"), s=$("#shop"); if(!w||!s) return;
  const max=s.scrollWidth-s.clientWidth-1;
  w.classList.toggle("showL", s.scrollLeft>4);
  w.classList.toggle("showR", s.scrollLeft<max-4);
  const L=$("#shopL"), R=$("#shopR");
  if(L) L.disabled=s.scrollLeft<=4; if(R) R.disabled=s.scrollLeft>=max-4;
}
(function bindShopScroll(){
  const s=$("#shop"); if(!s||s._bound) return; s._bound=1;
  const killDrag=ev=>{ ev.preventDefault(); ev.stopPropagation(); };
  document.addEventListener("dragstart",killDrag,true);
  document.addEventListener("drag",killDrag,true);
  s.addEventListener("dragstart",killDrag,true);
  cv.addEventListener("dragstart",killDrag,true);
  cv.setAttribute("draggable","false"); cv.draggable=false;

  s.addEventListener("scroll",updShopScroll,{passive:true});
  s.addEventListener("wheel",e=>{ e.preventDefault(); e.stopPropagation(); s.scrollLeft+=e.deltaY+e.deltaX; },{passive:false});
  $("#shopL").onclick=e=>{ e.stopPropagation(); s.scrollBy({left:-200,behavior:"smooth"}); };
  $("#shopR").onclick=e=>{ e.stopPropagation(); s.scrollBy({left:200,behavior:"smooth"}); };
  let shopPtr=null;
  s.addEventListener("pointerdown",e=>{
    if(e.target.closest(".shopArr")) return;
    e.stopPropagation();
    const card=e.target.closest(".card[data-t],#cExp");
    shopPtr={x:e.clientX,y:e.clientY,sl:s.scrollLeft,drag:false,pick:false,id:e.pointerId,card,t:card&&card.dataset.t};
    shopDragged=false;
    if(e.pointerType==="mouse") e.preventDefault(); // stop Chrome's native image-drag
    try{ s.setPointerCapture(e.pointerId); }catch(err){}
  });
  s.addEventListener("pointermove",e=>{
    if(!shopPtr||e.pointerId!==shopPtr.id||shopPtr.pick) return;
    const dx=e.clientX-shopPtr.x, dy=e.clientY-shopPtr.y;
    if(!shopPtr.drag && Math.hypot(dx,dy)<16) return;
    // upward / more vertical → pick the card up onto the floor
    if(shopPtr.t && dy<-16 && Math.abs(dy)>Math.abs(dx)){
      shopPtr.pick=true; shopDragged=true; s.classList.remove("grabbing");
      try{ s.releasePointerCapture(e.pointerId); }catch(err){}
      if(!beginShopDrag(shopPtr.t,e,shopPtr.card)){ shopPtr=null; return; }
      attachShopPick(e.pointerId);
      e.preventDefault(); e.stopPropagation();
      return;
    }
    // sideways (more horizontal than vertical) → scroll the bar, don't start a buy
    if(Math.abs(dx)>=Math.abs(dy)){
      if(!shopPtr.drag){ shopPtr.drag=true; shopDragged=true; s.classList.add("grabbing"); }
      s.scrollLeft=shopPtr.sl-dx; e.preventDefault(); e.stopPropagation();
    }
  });
  const up=e=>{ if(!shopPtr||(e.pointerId&&e.pointerId!==shopPtr.id)) return;
    const ptr=shopPtr; shopPtr=null; s.classList.remove("grabbing");
    if(ptr.pick) return;
    if(ptr.drag){ shopDragged=true; setTimeout(()=>{ shopDragged=false; },80); return; }
    // A real tap (including the first tap after a scroll). Do not rely on click —
    // pointer capture on #shop and post-scroll click suppression were eating buys.
    shopDragged=false; shopTapped=true; setTimeout(()=>{ shopTapped=false; },120);
    const card=ptr.card;
    if(card&&card.id==="cExp") expandCafe();
    else if(card&&card.dataset.t) shopTap(card.dataset.t, card);
  };
  s.addEventListener("pointerup",up);
  s.addEventListener("pointercancel",e=>{
    if(!shopPtr||(e.pointerId&&e.pointerId!==shopPtr.id)) return;
    const ptr=shopPtr; shopPtr=null; s.classList.remove("grabbing");
    if(ptr.drag||ptr.pick){ shopDragged=true; setTimeout(()=>{ shopDragged=false; },80); }
  });
})();
function attachShopPick(id){
  const move=e=>{ if(e.pointerId!==id) return; if(ghost) moveGhostTo(cellAt(e)); e.preventDefault(); e.stopPropagation(); };
  const up=e=>{ if(e.pointerId!==id) return;
    document.removeEventListener("pointermove",move,true);
    document.removeEventListener("pointerup",up,true);
    document.removeEventListener("pointercancel",up,true);
    e.stopPropagation();
    shopDragged=true; setTimeout(()=>{ shopDragged=false; },80);
    endShopPick(e, e.type==="pointercancel");
  };
  document.addEventListener("pointermove",move,true);
  document.addEventListener("pointerup",up,true);
  document.addEventListener("pointercancel",up,true);
}
function endShopPick(e,cancel){
  if(!ghost||!ghost.shopDrag) return;
  const cell=e&&cellAt(e);
  const err=cancel||!cell||!!validate(S.layout,ghost.it);
  if(err){ const why=(!cell||!ghost)?"No space 沒有空位":(validate(S.layout,ghost.it)||"No space 沒有空位"); hideBuyAsk(); cancelGhost(); dsel=null; refreshGhost(); if(!cancel){ sfx("buzz"); toast("No space 沒有空位", (why&&why.match(/[\u4e00-\u9fff].*$/)||["沒有空位"])[0], null, 2800); } return; }
  hideBuyAsk(); refreshGhost(); // Buy/No live in the bottom bar only
}
function hideBuyAsk(){ const el=$("#buyAsk"); if(el){ el.classList.add("hide"); el.innerHTML=""; } }
function showBuyAsk(){ hideBuyAsk(); if(ghost) refreshGhost(); }

let grow=null;
function expandCafe(){
  if(mode!=="design") return; if(ghost){ toast("Place or cancel first","先放好或取消"); return; }
  const lv=S.lvl||0; if(lv>=SIZES.length-1){ toast("Max size!","店面已經最大了"); return; }
  const price=EXP_PRICE[lv+1]; if(S.money<price){ needMore(price,$("#cExp")); sfx("buzz"); return; }
  const ow=W, od=D; S.money-=price; S.lvl=lv+1; setSize(S.lvl); dsel=null;
  buildRoom(); buildGrid(); if(CITY){ CITY.dispose(); CITY=window.buildCity(scene,W,D); } buildFurn(); fit(); save();
  grow={t:0,sx:ow/W,sz:od/D}; applyGrow(0); gridM.visible=false;
  sfx("place"); setTimeout(()=>sfx("place"),250); setTimeout(()=>{ sfx("fanfare"); sfx("sparkle"); },700);
  toast("Café expanded! "+W+"×"+D,"店面擴建完成！更多座位、更多客人","#9BFF9B");
  drawShop(); updHUD(); refreshGhost();
}
function applyGrow(k){ const e=k<1?1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2):1; const sx=grow.sx+(1-grow.sx)*e, sz=grow.sz+(1-grow.sz)*e;
  room.scale.set(sx,1,sz); room.position.set(-.5*(1-sx),0,-.5*(1-sz)); }
function drawAct(){
  hideBuyAsk();
  const a=$("#actBar"); const show=(id,v)=>{ const el=$(id); if(el) el.classList.toggle("hide",!v); };
  const typ=ghost?ghost.it.t:(dsel&&dsel.t);
  const canCol=!!(typ&&PAL[typ]);
  const pending=!!(ghost&&ghost.isNew&&!ghost.fromInv);
  const stored=!!(ghost&&ghost.isNew&&ghost.fromInv);
  show("#aRot",!!(ghost||dsel));
  show("#aColor",!!(ghost||dsel)&&canCol);
  show("#aMove",!!dsel&&!ghost);
  show("#aStore",!!dsel&&!ghost&&!FURN[dsel.t].fixed);
  show("#aPlace",!!ghost);
  show("#aCancel",!!(ghost||dsel));
  const pl=$("#aPlace"), ca=$("#aCancel");
  if(!pl||!ca) return;
  pl.classList.toggle("ok",!!ghost);
  ca.classList.toggle("no",!!ghost);
  if(pending){
    pl.innerHTML=`✔<small>Buy 購買 $${FURN[ghost.it.t].price}</small>`;
    ca.innerHTML=`✖<small>No 取消</small>`;
    pl.disabled=!!validate(S.layout,ghost.it);
  }else if(stored){
    pl.innerHTML=`✔<small>Place 擺放</small>`;
    ca.innerHTML=`✖<small>Cancel 取消</small>`;
    pl.disabled=!!validate(S.layout,ghost.it);
  }else if(ghost){
    pl.innerHTML=`✔<small>Done 完成</small>`;
    ca.innerHTML=`✖<small>Cancel 取消</small>`;
    pl.disabled=!!validate(S.layout,ghost.it);
  }else{
    pl.innerHTML=`✔<small>Place 放置</small>`;
    ca.innerHTML=`✖<small>Cancel 取消</small>`;
    pl.disabled=false;
  }
}
function findSpot(it){ for(let r=0;r<4;r++) for(let z=D-1;z>=0;z--) for(let x=W-1;x>=0;x--){ const t={...it,x,z,r:(it.r+r)&3}; if(!validate(S.layout,t)) return t; } return null; }
function shopTap(t,card){
  if(ghost){ toast("Place or cancel first","先放好或取消"); return; }
  const f=FURN[t]; if(f.day&&S.day<f.day){ toast("Unlocks on Day "+f.day,"第 "+f.day+" 天解鎖"); sfx("buzz"); return; }
  const own=S.inv[t]||0; if(!own&&S.money<f.price){ needMore(f.price, card||document.querySelector('#shop .card[data-t="'+t+'"]')); sfx("buzz"); return; }
  let it={id:uid++,t,x:0,z:0,r:t==="chair"?2:0,c:defColor(t)}; const sp=findSpot(it);
  if(!sp){ toast("No space 沒有空位","這件家具現在放不下，先收起或移動其他家具",null,2800); sfx("buzz"); return; }
  try{ ghost={it:sp,isNew:true,fromInv:own>0}; dsel=null; sfx("pop"); refreshGhost(); }
  catch(err){ console.error(err); ghost=null; hideBuyAsk(); toast("Can't place that","這件放不下去",null,2800); sfx("buzz"); }
}
let ghostMesh=null;
function refreshGhost(){
  if(ghostMesh){ scene.remove(ghostMesh); ghostMesh=null; }
  if(ghost){ ghostMesh=D3.makeFurn(ghost.it.t,{color:ghost.it.c}); const [cx,cz]=center(ghost.it); ghostMesh.position.set(cx,.12,cz); ghostMesh.rotation.y=(ghost.it.r&3)*Math.PI/2; scene.add(ghostMesh);
    showHL(ghost.it,validate(S.layout,ghost.it)?"bad":"ok"); }
  else if(dsel){ showHL(dsel,"sel"); } else clearHL();
  drawAct();
}
$("#aRot").onclick=()=>{ sfx("tap");
  if(ghost){ ghost.it={...ghost.it,r:(ghost.it.r+1)&3}; refreshGhost(); return; }
  if(dsel){ const t={...dsel,r:(dsel.r+1)&3}; const e=validate(S.layout,t); if(e){ toast("No space to turn","沒有空間轉向"); sfx("buzz"); return; } Object.assign(dsel,t); buildFurn(); save(); sfx("place"); refreshGhost(); } };
$("#aColor").onclick=()=>{ const it=ghost?ghost.it:dsel; if(!it||!PAL[it.t]) return; cycleColor(it); sfx("tap"); if(ghost) refreshGhost(); else { buildFurn(); save(); refreshGhost(); } };
function beginMove(it){ if(!it||ghost) return false; ghost={it:{...it},orig:it}; S.layout=S.layout.filter(o=>o!==it); dsel=null; try{ buildFurn(); }catch(e){ console.error(e); cancelGhost(true); return false; } sfx("pop"); refreshGhost(); return true; }
function commitGhost(){ if(!ghost) return false; const e=validate(S.layout,ghost.it); if(e){ toast(e); sfx("buzz"); return false; } hideBuyAsk();
  if(ghost.isNew){ if(ghost.fromInv) S.inv[ghost.it.t]--; else S.money-=FURN[ghost.it.t].price; }
  S.layout.push(ghost.it); const p=ghost.it; ghost=null; buildFurn(); save(); drawShop(); updHUD(); sfx("place"); sfx("sparkle"); const [cx,cz]=center(p); floater("✨",cx,1,cz); refreshGhost(); return true; }
$("#aMove").onclick=()=>{ if(!dsel||ghost) return; beginMove(dsel); };
$("#aStore").onclick=()=>{ if(!dsel||FURN[dsel.t].fixed) return; S.inv[dsel.t]=(S.inv[dsel.t]||0)+1; S.layout=S.layout.filter(o=>o!==dsel); dsel=null; buildFurn(); save(); drawShop(); sfx("place"); refreshGhost(); };
$("#aPlace").onclick=()=>{ commitGhost(); };
$("#aCancel").onclick=()=>{ cancelGhost(); dsel=null; refreshGhost(); };
$("#btnOpen").onclick=()=>{ unlockAudio(); openCafe(); };
$("#btnEnd").onclick=e=>{ e.stopPropagation(); if(!canEndEarly()) return; unlockAudio(); sfx("pop"); $("#endAsk").classList.remove("hide"); };
$("#endNo").onclick=()=>{ $("#endAsk").classList.add("hide"); sfx("tap"); };
$("#endYes").onclick=()=>{ sfx("place"); startEarlyClose(); };
$("#btnResetL").onclick=()=>{ unlockAudio(); resetLayout(); };
// pointer → cell
const ray=new T.Raycaster(), NDC=new T.Vector2(), PLANE=new T.Plane(new T.Vector3(0,1,0),0);
function cellAt(ev){ NDC.set(ev.clientX/window.innerWidth*2-1,-(ev.clientY/window.innerHeight)*2+1); ray.setFromCamera(NDC,cam); const p=new T.Vector3(); if(!ray.ray.intersectPlane(PLANE,p)) return null; return [Math.round(p.x),Math.round(p.z)]; }
function furnAt(ev){ NDC.set(ev.clientX/window.innerWidth*2-1,-(ev.clientY/window.innerHeight)*2+1); ray.setFromCamera(NDC,cam); const hits=ray.intersectObjects(furnG.children,true); for(const h of hits){ let o=h.object; while(o&&o.parent!==furnG) o=o.parent; if(o) return S.layout.find(it=>it.id===o.userData.id); } return null; }
let down=null;
function moveGhostTo(cell){ if(!ghost||!cell) return; const [fw,fd]=fp(ghost.it); const nx=clamp(cell[0]-Math.floor((fw-1)/2),0,W-fw), nz=clamp(cell[1]-Math.floor((fd-1)/2),0,D-fd); if(nx!==ghost.it.x||nz!==ghost.it.z){ ghost.it={...ghost.it,x:nx,z:nz}; refreshGhost(); } }
cv.addEventListener("pointerdown",e=>{ unlockAudio(); down={x:e.clientX,y:e.clientY,drag:false,item:null,auto:false};
  if(mode!=="design") return;
  try{ cv.setPointerCapture(e.pointerId); }catch(err){}
  e.preventDefault();
  if(ghost){ const c=cellAt(e); if(c&&cells(ghost.it).some(q=>q[0]===c[0]&&q[1]===c[1])) down.drag=true; return; }
  down.item=furnAt(e);
});
cv.addEventListener("pointermove",e=>{ if(!down||mode!=="design") return; e.preventDefault();
  const dist=Math.hypot(e.clientX-down.x,e.clientY-down.y);
  if(ghost){ if(down.drag||dist>8){ down.drag=true; if(ghost.isNew||ghost.shopDrag) hideBuyAsk(); moveGhostTo(cellAt(e)); } return; }
  if(down.item && dist>12){ if(beginMove(down.item)){ down.auto=true; down.drag=true; moveGhostTo(cellAt(e)); } down.item=null; }
});
function endDesignPointer(e,cancel){
  const d=down; down=null; try{ if(e&&e.pointerId!=null) cv.releasePointerCapture(e.pointerId); }catch(err){}
  if(mode!=="design"||!d) return;
  if(ghost && d.auto){ if(cancel||!commitGhost()){ cancelGhost(); dsel=null; refreshGhost(); if(!cancel) sfx("buzz"); } return; }
  if(ghost && d.drag && (ghost.isNew||ghost.shopDrag)){
    const cell=e&&cellAt(e); const err=cancel||!cell||!!validate(S.layout,ghost.it);
    if(err){ hideBuyAsk(); cancelGhost(); dsel=null; refreshGhost(); if(!cancel) sfx("buzz"); } else { hideBuyAsk(); refreshGhost(); }
    return;
  }
  if(ghost){ if(!d.drag && e) moveGhostTo(cellAt(e)); return; }
  if(cancel) return;
  const it=furnAt(e); if(it){ dsel=it; sfx("tap"); refreshGhost(); const g=meshOf.get(it.id); if(g){ g.position.y=.25; setTimeout(()=>g.position.y=0,140); } } else { dsel=null; refreshGhost(); }
}
cv.addEventListener("pointerup",e=>endDesignPointer(e,false));
cv.addEventListener("pointercancel",e=>endDesignPointer(e,true));
// ---------------- loop ----------------
let last=performance.now();
function frame(now){
  requestAnimationFrame(frame); let dt=Math.min(.05,(now-last)/1000); last=now;
  if(ev&&ev.live) try{ evTickTimers(dt); }catch(e){}
  if(document.hidden) return;
  if(mode==="service"||mode==="summary"){ try{ updService(dt); }catch(e){ if(!frame.err){ frame.err=1; console.error(e); } } } else { D3.animChar(barista,dt); if(rnd()<dt*.15&&barista.mode==="idle") barista.huss=1.2; }
  if(ev&&ev.type==="dash") try{ updateDash(dt); }catch(e){}
  if(CITY) CITY.update(dt);
  if(grow){ grow.t+=dt/1.3; applyGrow(Math.min(1,grow.t)); if(grow.t>=1){ grow=null; room.scale.set(1,1,1); room.position.set(0,0,0); if(mode==="design") gridM.visible=true; for(const [x,z] of [[-.5,-.5],[W-.5,-.5],[-.5,D-.5],[W-.5,D-.5]]) floater("✨",x,1.2,z); } }
  if(ghostMesh){ ghostMesh.position.y=.12+Math.abs(Math.sin(now/180))*.08; }
  if(mode==="service"){ const r=rushName(); const key=r?r[0]:""; if(key!==banCur&&gm<21*60){ banCur=key; if(r) banner(r[0],r[1]); else $("#banner").classList.add("hide"); } if(Math.floor(now/250)!==frame.lt){ frame.lt=Math.floor(now/250); updHUD(); } }
  const [hh,mh]=room.userData.clock; const tm=mode==="service"?gm:8*60; mh.rotation.z=-(tm%60)/60*Math.PI*2; hh.rotation.z=-((tm/60)%12)/12*Math.PI*2;
  updOverlays();
  if(shake>0){ shake=Math.max(0,shake-dt); const a=Math.min(.4,shake*.22); cam.position.copy(camHome); cam.position.x+=R(-a,a); cam.position.y+=R(-a,a*.4); cam.position.z+=R(-a,a); } else { cam.position.copy(camHome); }
  renderer.render(scene,cam);
}
// ---------------- boot ----------------
function loadPacks(group,onp){ const list=(window.PK&&window.PK[group])||[]; let i=0;
  return new Promise(res=>{ const next=()=>{ if(i>=list.length){ res(); return; } const s=document.createElement("script"); s.src="packs/"+list[i]+"?v="+(window.PKV||1); s.onload=s.onerror=()=>{ i++; onp&&onp(i/list.length); next(); }; document.head.appendChild(s); }; next(); }); }
function makeThumbs(){
  const list=[]; DATA.menu.forEach(m=>list.push(["f_"+m.id,D3.makeFood(m.id,"S")])); DATA.groc.forEach(g=>list.push(["g_"+g.id,D3.makeGroc(g.id)]));
  Object.keys(FURN).forEach(t=>list.push(["u_"+t,D3.makeFurn(t,{color:defColor(t)})]));
  for(const g of ["f","m"]){ const c=D3.makeChar({...D3.randomLook(g,false),face:"grin",skin:"#F3B79B"}); const h=c.head; h.position.set(0,0,0); list.push(["face_"+g,h]); }
  TH=D3.thumbs(list);
}
/* events */

// ---------------- events ----------------
const EV_IMG={quake:"img/events/quake.webp",dash:"img/events/dash.webp",dispute:"img/events/dispute.webp",difficult:"img/events/difficult.webp",power:"img/events/power.webp",critic:"img/events/critic.webp",rain:"img/events/rain.webp",spill:"img/events/spill.webp"};
function evArtSrc(type){ return (window.EVART&&window.EVART[type])||EV_IMG[type]||""; }
function evArtHTML(type){ const src=evArtSrc(type); return src?`<div class="evArt"><img src="${src}" alt="" draggable="false"></div>`:""; }
function preloadEvArt(){ Object.keys(EV_IMG).forEach(k=>{ const i=new Image(); i.decoding="async"; i.src=evArtSrc(k); }); }
function evFlashArt(type,ms){
  const el=$("#evPeek"); if(!el) return;
  const html=evArtHTML(type);
  if(!html){ el.classList.add("hide"); el.innerHTML=""; return; }
  el.innerHTML=html; el.classList.remove("hide");
  clearTimeout(evFlashArt.t);
  evFlashArt.t=setTimeout(()=>{ el.classList.add("hide"); }, ms||4000);
}
function evHideArt(){ const el=$("#evPeek"); if(el){ el.classList.add("hide"); el.innerHTML=""; } clearTimeout(evFlashArt.t); }
const EV_KINDS=["quake","dash","dispute","difficult","power","critic","rain","spill"];
const DASH=[
  {id:"ev_dash1",v:"orion",t:"Stop! He's wearing a red cap and a yellow shirt. He's running to the door!",zh:"停下！他戴紅色帽子、穿黃色上衣，正向門口跑！",kw:[["red cap","紅色帽子"],["yellow shirt","黃色上衣"],["to the door","向門口"]],
   who:[{ok:1,g:"m",hat:"cap",hatC:"#CD5C5C",shirt:"#FFD700",pants:"#1A2035",hairStyle:"short"},{ok:0,g:"m",hat:"cap",hatC:"#3A5998",shirt:"#CD5C5C",pants:"#3A5998",hairStyle:"short"},{ok:0,g:"m",hat:"beanie",hatC:"#CD5C5C",shirt:"#3A5998",pants:"#1A2035",hairStyle:"spiky"}]},
  {id:"ev_dash2",v:"iris",t:"Stop! She's wearing a blue jacket and a pink hat. She's next to the bus stop!",zh:"停下！她穿藍色外套、戴粉紅帽子，在公車站旁邊！",kw:[["blue jacket","藍色外套"],["pink hat","粉紅帽子"],["next to the bus stop","在公車站旁邊"]],
   who:[{ok:1,g:"f",hat:"beanie",hatC:"#FFB6C1",shirt:"#3A5998",pants:"#1A2035",hairStyle:"pony"},{ok:0,g:"f",hat:"beanie",hatC:"#3A5998",shirt:"#FFB6C1",pants:"#1A2035",hairStyle:"long"},{ok:0,g:"f",hat:"beret",hatC:"#FFB6C1",shirt:"#CD5C5C",pants:"#3A5998",hairStyle:"bob"}]},
  {id:"ev_dash3",v:"orion",t:"Stop! He's wearing a green hoodie and black glasses. He's near the tree!",zh:"停下！他穿綠色帽T、戴黑色眼鏡，在樹附近！",kw:[["green hoodie","綠色帽T"],["black glasses","黑色眼鏡"],["near the tree","在樹附近"]],
   who:[{ok:1,g:"m",hat:"",shirt:"#5BBE8A",pants:"#1A2035",hairStyle:"short",glasses:1},{ok:0,g:"m",hat:"",shirt:"#5BBE8A",pants:"#3A5998",hairStyle:"spiky",glasses:0},{ok:0,g:"m",hat:"cap",hatC:"#1A2035",shirt:"#CD5C5C",pants:"#1A2035",hairStyle:"short",glasses:1}]}
];
const DIFF=[
  {id:"ev_diff1",v:"orion",t:"This isn't what I ordered! I asked for a Greek salad, not a burger!",zh:"這不是我點的！我要的是希臘沙拉，不是漢堡！",kw:[["isn't what I ordered","不是我點的"],["Greek salad","希臘沙拉"]],q:"What should you do?",qzh:"你該怎麼做？",opts:["Remake it: bring a Greek salad.","Tell him to leave.","Give him a burger anyway."],ans:0,ok:"Remake 重做"},
  {id:"ev_diff2",v:"iris",t:"Excuse me, my coffee is cold. Can you help me?",zh:"不好意思，我的咖啡是冷的。可以幫我嗎？",kw:[["coffee is cold","咖啡是冷的"]],q:"What should you do?",qzh:"你該怎麼做？",opts:["Remake the coffee, hot.","Tell her to wait outside.","Ask her to pay again."],ans:0,ok:"Remake 重做"},
  {id:"ev_diff3",v:"orion",t:"There's no sugar in my tea, and I asked for a large one!",zh:"我的茶沒有糖，而且我要的是大杯！",kw:[["no sugar","沒有糖"],["large","大杯"]],q:"What should you do?",qzh:"你該怎麼做？",opts:["Make a large tea with sugar.","Give him a small coffee.","Ignore him."],ans:0,ok:"Remake 重做"}
];
function evBanner(en,zh,cls,ms){ const b=$("#evBan"); if(!en){ b.classList.add("hide"); return; } $("#banner").classList.add("hide"); b.innerHTML=esc(en)+"<small>"+esc(zh)+"</small>"; b.className=cls||""; b.classList.remove("hide"); clearTimeout(evBanner.t); if(ms) evBanner.t=setTimeout(()=>b.classList.add("hide"),ms); }
function evOpenBox(html){ $("#evInner").innerHTML=html; $("#evBox").classList.remove("hide"); evUI=true; evArmEscape(); }
function evCloseBox(){ $("#evBox").classList.add("hide"); evUI=false; }
function evClearTO(){
  if(!ev) return;
  if(ev._to){ clearTimeout(ev._to); ev._to=null; }
  if(ev._sk){ clearTimeout(ev._sk); ev._sk=null; }
}
function evArmEscape(){
  if(!ev) return;
  ev.live=1;
  if(ev.t0==null) ev.t0=performance.now();
  ev.age=(performance.now()-ev.t0)/1000;
  ev.skipAt=ev.skipAt||8;
  if(!ev.ttl) ev.ttl=20;
  evClearTO();
  const leftSkip=Math.max(0,(ev.skipAt||8)*1000-(performance.now()-ev.t0));
  const leftEnd=Math.max(0,(ev.ttl||20)*1000-(performance.now()-ev.t0));
  ev._sk=setTimeout(()=>{ if(ev&&ev.live) evShowSkip(); }, leftSkip);
  ev._to=setTimeout(()=>{ if(ev&&ev.live) evSkip(); }, leftEnd);
}
function evShowSkip(){
  if(!ev||ev.skipShown) return;
  ev.skipShown=1;
  const dashSkip=$("#evDashSkip");
  if(dashSkip && ev.type==="dash") dashSkip.classList.remove("hide");
  if(evUI && $("#evInner") && !$("#evSkip")){
    const b=document.createElement("button"); b.id="evSkip"; b.type="button"; b.textContent="Skip 略過";
    b.onclick=()=>{ unlockAudio(); evSkip(); };
    $("#evInner").appendChild(b);
  }
  if(ev.type==="spill"){
    const wrap=$("#evMopWrap")||document.body;
    if(!$("#evSkip")){
      const b=document.createElement("button"); b.id="evSkip"; b.type="button"; b.textContent="Skip 略過";
      b.onclick=()=>{ unlockAudio(); evSkip(); };
      wrap.appendChild(b);
    }
  }
}
function hideDashUI(){
  const a=$("#evDashArt"); if(a) a.classList.add("hide");
  const d=$("#evDash"); if(d) d.classList.add("hide");
  const s=$("#evDashSkip"); if(s) s.classList.add("hide");
  const h=$("#dashHits"); if(h) h.innerHTML="";
}
function evSkip(){
  if(!ev||!ev.live) return;
  ev.live=0; ev.pending=null;
  try{ stopVoice(); }catch(e){}
  toast("Skipped 略過","這題先跳過");
  clearEvent(true);
}
function evTickTimers(dt){
  if(!ev||!ev.live) return;
  if(ev.t0==null) ev.t0=performance.now();
  ev.age=(performance.now()-ev.t0)/1000;
  if(ev.age>=(ev.skipAt||8)) evShowSkip();
  if(ev.ttl && ev.age>=ev.ttl) evSkip();
}
function showDashBar(d){
  const el=$("#evDash"), tx=$("#evDashTx");
  if(!el||!tx) return;
  tx.innerHTML="Who ran away? Tap the person.<small>"+esc(d.zh||"聽描述，點選對的人")+"</small>";
  const art=$("#evDashArt"), img=art&&art.querySelector("img"), src=evArtSrc("dash");
  if(art&&img&&src){ img.src=src; art.classList.remove("hide"); } else if(art) art.classList.add("hide");
  el.classList.remove("hide");
  const sk=$("#evDashSkip"); if(sk){ sk.classList.add("hide"); sk.onclick=()=>{ unlockAudio(); evSkip(); }; }
  const rp=$("#evDashRep"); if(rp) rp.onclick=()=>{ unlockAudio(); playVoice(d.id); };
  buildDashHits();
}
function buildDashHits(){
  const h=$("#dashHits"); if(!h||!ev||!ev.chars) return;
  h.innerHTML="";
  ev.chars.forEach((ch,i)=>{
    const b=document.createElement("button");
    b.type="button"; b.className="dashHit"; b.dataset.i=String(i); b.setAttribute("aria-label","Suspect "+(i+1));
    b.onclick=e=>{ e.stopPropagation(); if(ev&&ev.live) evPickDash(ch); };
    h.appendChild(b); ch._btn=b;
  });
}
function updateDash(dt){
  if(!ev||ev.type!=="dash"||!ev.chars) return;
  ev.chars.forEach(ch=>{
    const p=ch.root.position;
    if(ev.live){
      p.x+=(ch._dir||1)*(ch._spd||0.4)*dt;
      if(p.x>=(ch._xMax||W+0.6)){ p.x=ch._xMax; ch._dir=-1; }
      if(p.x<=(ch._xMin|| -0.8)){ p.x=ch._xMin; ch._dir=1; }
      ch.root.rotation.y=Math.atan2(ch._dir,0);
      p.z=(ch._z0!=null?ch._z0:WALKZ+0.85);
      ch.mode="walk";
      if(ch._ring&&ch._ring.material) ch._ring.material.opacity=0.65+0.35*Math.abs(Math.sin((performance.now()/280)+ch._i));
    }
    try{ D3.animChar(ch,dt); }catch(e){}
    if(ch._btn){
      let [sx,sy]=scr(p.x,0.95,p.z);
      const bar=$("#evDash");
      const topPad=(bar&&!bar.classList.contains("hide")?bar.getBoundingClientRect().bottom:8)+48;
      sx=clamp(sx,46,window.innerWidth-46);
      sy=clamp(sy,topPad,window.innerHeight-70);
      ch._btn.style.left=sx+"px"; ch._btn.style.top=sy+"px";
    }
  });
}
function evMcq(audioId, title, titleZh, q, qzh, opts, ans, kw, text, zh, ondone){
  const order=[0,1,2].sort(()=>rnd()-.5);
  ev.pending=ondone;
  ev.age=0; ev.t0=performance.now(); ev.skipShown=0; ev.ttl=20; ev.skipAt=8;
  evOpenBox(`${evArtHTML(ev&&ev.type)}<div class="mh"><div class="tt">${esc(title)}<small>${esc(titleZh)}</small></div><button class="replay" id="evRep">🔊 Replay</button></div>
    <div class="q">${esc(q)}<small>${esc(qzh)}</small></div>
    ${order.map(i=>`<button class="opt" data-o="${i}">${esc(opts[i])}</button>`).join("")}`);
  const play=()=>{ const b=$("#evRep"); if(b) b.classList.add("playing"); playVoice(audioId,()=>{ const x=$("#evRep"); x&&x.classList.remove("playing"); }); };
  $("#evRep").onclick=()=>{ unlockAudio(); play(); }; play();
  $("#evInner").querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
    const ok=+b.dataset.o===ans; stopVoice(); evCloseBox(); ev.pending=null;
    if(!ok){
      ev.pending=()=>ondone(false);
      ev.age=0; ev.t0=performance.now(); ev.skipShown=0; ev.ttl=20; ev.skipAt=8;
      evOpenBox(`<div class="fb"><h2 class="ol" style="color:#ffb3b3">Not quite 不太對</h2>
        <div class="sec"><span class="lab">Correct 正確</span>${esc(opts[ans])}</div>
        <div class="sec"><span class="lab">What they said 他們說的話</span>“${markKW(text,kw||[])}”<div class="zh">${esc(zh||"")}</div></div>
        <button class="big" id="evOK">OK<small>了解</small></button></div>`);
      evUI=true; $("#evOK").onclick=()=>{ ev.pending=null; evCloseBox(); ondone(false); };
    } else ondone(true);
  });
}
function evPay(ok, money, en, zh){
  if(money){ S.money=Math.max(0,S.money+money); if(dayLog) dayLog.earned+=money; }
  if(dayLog){ if(ok) dayLog.evOk=(dayLog.evOk||0)+1; else dayLog.evBad=(dayLog.evBad||0)+1; }
  if(ok){ sfx("ding"); toast(en,zh,"#9BFF9B"); playVoice(rnd()<.5?"ev_ok_iris":"ev_ok_orion"); }
  else { sfx("buzz"); toast(en,zh,"#ffb3b3"); }
  updHUD();
}
function planEvents(){
  evQueue=[]; const kinds=EV_KINDS.slice().sort(()=>rnd()-.5);
  const n=1+Math.floor(rnd()*3), start=(S.day===1)?9*60+10:8.5*60, endT=19.2*60;
  const times=[]; let tries=0;
  while(times.length<n && tries++<50){ const t=start+rnd()*(endT-start); if(times.every(u=>Math.abs(u-t)>100)) times.push(t); }
  times.sort((a,b)=>a-b);
  evQueue=times.map((t,i)=>({t,type:kinds[i%kinds.length]}));
}
function tickEvents(dt){
  if(evRain>0) evRain-=dt*GM_PER_SEC;
  evTickTimers(dt);
  if(ev||evUI||modalOpen||phone||ending) return;
  if(S.day===1 && (gm<9*60 || !S.seen.hand)) return;
  const n=evQueue.find(e=>gm>=e.t);
  if(n){ evQueue=evQueue.filter(e=>e!==n); startEvent(n.type); }
}
function clearEvent(silent){
  evClearTO();
  evCloseBox(); evBanner("","","",1); $("#evBan").classList.add("hide"); evHideArt();
  $("#shade").classList.add("hide"); $("#rainFX").classList.add("hide");
  hideDashUI();
  const mop=$("#evMop"); if(mop) mop.remove();
  const wrap=$("#evMopWrap"); if(wrap) wrap.remove();
  const sk=$("#evSkip"); if(sk) sk.remove();
  if(ev&&ev.chars) ev.chars.forEach(ch=>{ try{ chars.remove(ch.root);}catch(e){} });
  if(ev&&ev.mesh&&ev.mesh.parent) ev.mesh.parent.remove(ev.mesh);
  ev=null; evUI=false; if(!silent){}
}
function startEvent(type){
  if(ending||ended||mode!=="service") return;
  clearEvent(true); ev={type,ttl:0,live:1};
  unlockAudio();
  const go={
    quake(){ evBanner("Earthquake!","地震！","warn",4000); shake=2.6; sfx("rumble");
      evMcq("ev_quake","Earthquake 地震","聽一聽，選正確的安全做法","What should you do?","你該怎麼做？",
        ["Get under a table.","Run outside now.","Stand by the window."],0,
        [["earthquake","地震"],["under a table","桌子下面"]],
        "It's an earthquake! Everyone, get under a table!","地震了！大家都躲到桌子下面！",
        ok=>{ evPay(ok,ok?15:-5, ok?"Safe! +$15":"Be careful next time −$5", ok?"安全！+$15":"下次要小心 −$5"); ev=null; }); },
    dash(){ const d=pickA(DASH); evBanner("Dine-and-dash!","有人吃霸王餐！","warn",3500); ev.dash=d; ev.chars=[]; evUI=false;
      ev.ttl=20; ev.skipAt=8; ev.age=0; ev.t0=performance.now(); ev.skipShown=0; ev.live=1;
      const looks=d.who.slice();
      if(looks.length<4){ const b=looks[looks.length-1]||{g:"m"}; looks.push({ok:0,g:b.g||"m",hat:b.hat==="cap"?"beanie":"cap",hatC:"#FFD700",shirt:"#FFF4C2",pants:"#5BBE8A",hairStyle:(b.g==="f"?"bob":"spiky"),glasses:0}); }
      const z0=WALKZ+0.85, n=looks.length;
      looks.forEach((w,i)=>{
        const look={g:w.g,hat:w.hat||undefined,hatC:w.hatC,shirt:w.shirt,pants:w.pants,hairStyle:w.hairStyle,glasses:w.glasses,face:"wow"};
        const ch=D3.makeChar(look); ch.root.scale.setScalar(1.2);
        const x0=0.15+i*((W-0.3)/Math.max(1,n-1));
        ch.root.position.set(x0,0,z0); ch.mode="walk"; ch.t=i; chars.add(ch.root); ev.chars.push(ch);
        ch._ok=!!w.ok; ch._i=i; ch._dir=(i%2)?1:-1; ch._spd=0.32+i*0.05; ch._xMin=-0.15; ch._xMax=W+0.15; ch._z0=z0;
        const ring=new T.Mesh(new T.TorusGeometry(0.58,0.06,8,24), new T.MeshBasicMaterial({color:0xFFD700,transparent:true,opacity:0.95,depthWrite:false}));
        ring.rotation.x=-Math.PI/2; ring.position.y=0.05; ch.root.add(ring); ch._ring=ring;
        const hit=new T.Mesh(new T.CylinderGeometry(0.75,0.75,2.0,12), new T.MeshBasicMaterial({visible:false,transparent:true,opacity:0}));
        hit.position.y=1.0; hit.userData.dashHit=1; ch.root.add(hit); ch._hit=hit;
      });
      showDashBar(d); evArmEscape(); playVoice(d.id); },
    dispute(){ evBanner("A dispute!","客人在吵架！","warn",3500);
      evMcq("ev_disp","Dispute 客人吵架","兩位客人在搶位子","What is the polite reply?","哪個回答比較有禮貌？",
        ["I'm sorry. Let me find another table for you.","Go away. You are wrong.","I don't care."],0,
        [["table by the window","靠窗的位子"],["I was here first","我先到的"]],
        "That's my table by the window! I was here first!","那是我靠窗的位子！我先到的！",
        ok=>{ evPay(ok,ok?10:-6, ok?"Nice and polite +$10":"They left unhappy −$6", ok?"很有禮貌 +$10":"客人不開心離開了 −$6"); ev=null; }); },
    difficult(){ const d=pickA(DIFF); evBanner("Difficult customer","奧客！","warn",3500);
      evMcq(d.id,"Difficult customer 奧客","聽投訴，選正確的處理方式",d.q,d.qzh,d.opts,d.ans,d.kw,d.t,d.zh,
        ok=>{ evPay(ok,ok?12:-8, ok?"Problem solved +$12":"The customer is still upset −$8", ok?"問題解決了 +$12":"客人還是不滿意 −$8"); ev=null; }); },
    power(){ evBanner("Power cut!","停電了！","warn",3500); $("#shade").classList.remove("hide"); sfx("buzz");
      evMcq("ev_power","Power cut 停電","聽一聽，選正確的做法","What should you tell the customers?","你該跟客人說什麼？",
        ["Please stay in your seats.","Run to the street.","Open the fridge."],0,
        [["lights are out","燈滅了"],["stay in your seats","留在座位上"]],
        "The lights are out! Please stay in your seats.","燈滅了！請留在座位上。",
        ok=>{ evPay(ok,ok?8:0, ok?"Calm and safe +$8":"The lights come back on", ok?"冷靜安全 +$8":"燈又亮了"); $("#shade").classList.add("hide"); ev=null; }); },
    critic(){ evBanner("A food writer is here!","美食評論家來了！","good",4000);
      const item={id:"ev_critic",v:"iris",lv:2,kids:0,t:"Hello. I'm a food writer. I'd like a vegetable pasta and a small tea, for here.",zh:"你好，我是美食專欄作家。我要一份蔬菜義大利麵和一杯小杯紅茶，內用。",o:[{i:"pasta",s:"",q:1},{i:"tea",s:"S",q:1}],pl:"here",kw:[["food writer","美食專欄作家"],["vegetable pasta","蔬菜義大利麵"],["small tea","小杯紅茶"]],type:"build"};
      try{
        if(queue.length>=maxQ() && queue.length){ const last=queue.pop(); last.noRate=1; last.st="gone"; if(last.ch) last.ch.root.visible=false; }
        const c=newCust(item,false,null); c.critic=1; c.patMax=c.pat=90;
        if(!queue.includes(c)) queue.unshift(c);
        admitParty(c);
        c.ch.setFace("smile"); c.ch.root.scale.setScalar(1.25);
      }catch(e){ console.error(e); }
      evFlashArt("critic",4000); ev=null; /* event is the customer herself — never a lock */ if(dayLog) dayLog.evOk=(dayLog.evOk||0); },
    rain(){ evBanner("A rain shower!","下雨了！","rain",3500); $("#rainFX").classList.remove("hide"); sfx("rain"); evRain=2.2*60;
      evMcq("ev_rain","Rain shower 下雨","客人想進來避雨","What should you say?","你該說什麼？",
        ["Yes, please come in and sit down.","Sorry, we are closed.","Wait outside in the rain."],0,
        [["raining","下雨"],["sit inside","坐裡面"]],
        "It's raining outside! Can we sit inside, please?","外面在下雨！我們可以進來坐嗎？",
        ok=>{ evPay(ok,ok?8:0, ok?"More customers! +$8":"They stand in the rain", ok?"更多客人進來了！+$8":"他們還在雨裡");
          if(!ok) evRain=0.8*60; setTimeout(()=>$("#rainFX").classList.add("hide"), 12000); ev=null; }); },
    spill(){ evBanner("A spill!","打翻了！","warn",3000); sfx("pop");
      playVoice("ev_spill"); evUI=false; ev.ttl=20; ev.skipAt=8; ev.age=0; ev.t0=performance.now(); ev.skipShown=0; ev.live=1;
      const sc=serviceCell(), x=(sc[0]+2)%W, z=Math.min(D-2,sc[1]+1);
      const g=new T.Group(); const pud=new T.Mesh(new T.CircleGeometry(.45,16), new T.MeshBasicMaterial({color:0xFF9F43,transparent:true,opacity:.75,depthWrite:false}));
      pud.rotation.x=-Math.PI/2; pud.position.set(x,.03,z); g.add(pud); scene.add(g); ev.mesh=g;
      const wrap=document.createElement("div"); wrap.id="evMopWrap";
      wrap.innerHTML=evArtHTML("spill");
      const btn=document.createElement("button"); btn.id="evMop"; btn.innerHTML="Mop it up<small style='display:block;font-size:12px'>擦掉</small>";
      btn.onclick=()=>{ if(!ev||ev.type!=="spill"||!ev.live) return; unlockAudio(); ev.live=0; evPay(true,6,"All clean! +$6","擦乾淨了！+$6"); clearEvent(true); };
      wrap.appendChild(btn); document.body.appendChild(wrap); evArmEscape();
    }
  };
  (go[type]||go.spill)();
}
function evFailSpill(){ evSkip(); }
function evPickDash(ch){
  if(!ev||ev.type!=="dash"||!ev.live) return;
  ev.live=0; ev.ttl=0; const ok=!!ch._ok; stopVoice(); hideDashUI(); evCloseBox(); sfx("whistle");
  ev.chars.forEach(c=>{ c.mode=c===ch?(ok?"happy":"angry"):"idle"; if(c===ch&&c.setFace) c.setFace(ok?"sad":"angry"); });
  if(ok){ evPay(true,12,"Got them! They paid +$12","抓到了！補付+$12"); evBanner("They came back and paid.","他們回來付錢了。","good",2500); }
  else { evPay(false,-10,"Wrong person. They got away −$10","認錯人，跑掉了 −$10"); evBanner("They got away.","人跑掉了。","warn",2500); }
  const keep=ev;
  setTimeout(()=>{ if(ev===keep) clearEvent(true); }, 1400);
}
// click dash characters
cv.addEventListener("pointerdown",e=>{
  if(!ev||ev.type!=="dash"||!ev.live||!ev.chars) return;
  NDC.set(e.clientX/window.innerWidth*2-1,-(e.clientY/window.innerHeight)*2+1); ray.setFromCamera(NDC,cam);
  const hits=ray.intersectObjects(ev.chars.map(c=>c.root),true);
  if(hits.length){ let o=hits[0].object; while(o&&!ev.chars.some(c=>c.root===o)) o=o.parent; const ch=ev.chars.find(c=>c.root===o); if(ch) evPickDash(ch); }
},true);

function bootTestPanel(){
  if(!/[?&]test=1(?:&|$)/.test(location.search)) return;
  const el=$("#evTest"); el.classList.remove("hide");
  el.innerHTML=EV_KINDS.map(k=>`<button data-e="${k}">${k}</button>`).join("")+`<button data-e="time">1:30</button>`;
  el.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; unlockAudio();
    if(b.dataset.e==="time"){ if(mode!=="service"){ /* ignore */ } gm=13.5*60; updHUD(); return; }
    if(mode!=="service"){ toast("Open the café first","請先開門營業"); return; }
    startEvent(b.dataset.e); };
}


async function boot(){
  bootTestPanel();
  preloadEvArt();
  if(!counterOf()||validate(S.layout,counterOf())) repairLayout(); buildFurn(); setInsets(); fit(); requestAnimationFrame(frame);
  // idle crowd for the title
  const fill=$("#loadfill");
  await (document.fonts&&document.fonts.load?document.fonts.load("700 20px Fredoka").catch(()=>{}):0);
  makeThumbs(); fill.style.width="30%";
  await loadPacks("common",p=>fill.style.width=(30+p*70)+"%");
  $("#loadbar").classList.add("hide"); $("#tBtns").classList.remove("hide");
  if(hadSave){ $("#btnStart").innerHTML=`Continue · Day ${S.day}<small style="display:block;font-size:14px">繼續</small>`; $("#btnReset").classList.remove("hide"); } else $("#btnReset").classList.add("hide");
  loadPacks("voice");
}
$("#btnStart").onclick=()=>{ unlockAudio(); startMusic(); sfx("pop"); $("#title").classList.add("hide"); enterDesign(); };
$("#btnReset").onclick=()=>{ if(!confirm("Start a new café? Your money and furniture will reset.\n重新開始？金錢與家具會重設。")) return; S=fresh(); save(); setSize(0); buildRoom(); buildGrid(); if(CITY){ CITY.dispose(); CITY=window.buildCity(scene,W,D); } fit(); buildFurn(); $("#btnReset").classList.add("hide"); $("#btnStart").textContent="Start 開始"; };
document.addEventListener("visibilitychange",()=>{ if(!actx) return; if(document.hidden) actx.suspend(); else actx.resume(); });
// test hooks
window.__dbg={ ghost:()=>ghost&&{t:ghost.it.t,c:ghost.it.c,x:ghost.it.x,z:ghost.it.z,r:ghost.it.r,isNew:!!ghost.isNew,fromInv:!!ghost.fromInv,shopDrag:!!ghost.shopDrag,ok:!validate(S.layout,ghost.it)}, act:()=>[...document.querySelectorAll("#actBar .act")].filter(b=>!b.classList.contains("hide")).map(b=>({id:b.id,text:b.innerText.replace(/\s+/g," ").trim(),disabled:!!b.disabled})), buyAsk:()=>{const e=document.getElementById("buyAsk"); if(!e) return false; const s=getComputedStyle(e); return s.display!=="none"&&s.visibility!=="hidden"&&!!e.innerHTML&&!e.classList.contains("hide");},  st:()=>({mode,gm,day:S.day,money:S.money,q:queue.length,custs:custs.filter(c=>!c.dead).length,modal:modalOpen,cur:cur&&cur.item?{id:cur.item.id,type:cur.item.type,restock:!!cur.restock,fb:!!cur.fb}:null,phone:!!phone,front:queue[0]&&queue[0].st,seats:SEATS.length,free:freeSeats().length,log:dayLog&&{right:dayLog.right,wrong:dayLog.wrong,almost:dayLog.almost,lost:dayLog.lost,restockOK:dayLog.restockOK,restockBad:dayLog.restockBad}}),
  speed:k=>{ dbgK=k; }, setTime:m=>{ gm=m; updHUD(); }, ending:()=>ending, event:startEvent, ev:()=>ev&&ev.type, evData:()=>ev, pickDash:i=>{ if(ev&&ev.chars) evPickDash(ev.chars[i]||ev.chars.find(c=>c._ok)||ev.chars[0]); }, item:()=>cur&&cur.item, fillOrder:mode=>{ if(!cur||!cur.item||cur.item.type==='mcq') return null; const want=answerOf(cur.item); if(mode==='right'){ cur.sel={...want}; cur.pl=cur.item.pl; } else if(mode==='almost'){ cur.sel={...want}; const k=Object.keys(cur.sel)[0]; if(k&&k.endsWith('|S')){ cur.sel[k.replace('|S','|L')]=cur.sel[k]; delete cur.sel[k]; } else if(k&&k.endsWith('|L')){ cur.sel[k.replace('|L','|S')]=cur.sel[k]; delete cur.sel[k]; } cur.pl=cur.item.pl==='here'?'togo':'here'; } else { cur.sel={...want}; cur.pl=cur.item.pl==='here'?'togo':'here'; } if(typeof drawTray==='function' && $('#mTray')) drawTray(); if(mbox) mbox.querySelectorAll('[data-pl]').forEach(x=>x.classList.toggle('on',x.dataset.pl===cur.pl)); return {sel:cur.sel,pl:cur.pl,want,plWant:cur.item.pl,id:cur.item.id,type:cur.item.type,tried:!!cur.tried}; }, ring:()=>{ if(!phone) ringPhone(); }, openFront:()=>{ const c=queue[0]; if(c&&c.st==="order") openOrder(c); }, scrOf:id=>{ const it=S.layout.find(o=>o.id===id); const [x,z]=center(it); const [sx,sy]=scr(x,.4,z); return {x:sx,y:sy}; }, scrCell:(x,z)=>{ const [sx,sy]=scr(x,0,z); return {x:sx,y:sy}; }, calls:()=>renderer.info.render.calls, cash:n=>{ S.money=n; updHUD(); if(mode==="design") drawShop(); }, day:n=>{ if(n!=null){ S.day=n; if(mode==="design") drawShop(); } return S.day; }, size:()=>[W,D,S.lvl], barista:()=>({vis:barista.root.visible,x:barista.root.position.x,z:barista.root.position.z,ry:barista.root.rotation.y}), svc:()=>serviceCell(), qpath:()=>QPATH, fam:()=>spawn(true), layout:()=>S.layout, seats:()=>SEATS.map(s=>({cx:s.cx,cz:s.cz,kind:s.kind,tid:s.table&&s.table.id,tt:s.table&&s.table.t,dir:s.dir,by:!!s.by})), pats:()=>custs.filter(c=>!c.dead&&!c.kid).map(c=>({st:c.st,slot:c.slot,pat:Math.round((c.pat||0)*10)/10,grace:c.grace,hasBar:!!c.el.pat,hasBub:!!c.el.bub,eat:c.st==='eating',table:c.seat&&c.seat.table&&c.seat.table.t})), qpos:()=>custs.filter(c=>!c.dead&&c.st!=="gone").map(c=>({st:c.st,slot:c.slot,kid:!!c.kid,x:+c.ch.root.position.x.toFixed(2),z:+c.ch.root.position.z.toFixed(2),cell:[Math.round(c.ch.root.position.x),Math.round(c.ch.root.position.z)]})), maxQ:()=>maxQ(), wait:()=>waitOut.length, ov:()=>({...ovStat,minD:ovStat.minD===99?99:+ovStat.minD.toFixed(3),lastMin:+(ovStat.lastMin||99).toFixed(3)}), resetOv:()=>{resetOverlap();}, stuck:()=>({maxStill:+(stuckStat.maxStill||0).toFixed(2),bad:stuckStat.bad.slice(),checked:stuckStat.checked}), resetStuck:()=>{resetStuck();}, noEv:()=>{evQueue=[]; if(ev&&ev.live) evSkip();}, clearPhones:()=>{ if(phone&&phone.el) try{phone.el.remove();}catch(e){} phone=null; if(dayLog) dayLog.phoneAt=[]; }, resetCrowd:()=>{ for(const c of custs){ try{ chars.remove(c.ch.root);}catch(e){} try{removeEl(c,'bub');removeEl(c,'pat');}catch(e){} if(c.tray&&c.tray.parent) c.tray.parent.remove(c.tray); if(c.seat) c.seat.by=null; } custs=[]; queue=[]; waitOut=[]; cur=null; accSpawn=.3; resetStuck(); resetOverlap(); }, evLog:()=>({evOk:dayLog&&dayLog.evOk||0,evBad:dayLog&&dayLog.evBad||0,phoneMiss:dayLog&&dayLog.phoneMiss||0,earned:dayLog&&dayLog.earned}), evSkip:()=>{if(typeof evSkip==='function') evSkip();}, evUI:()=>!!evUI, evAge:()=>ev&&+(ev.age||0).toFixed(2), evLive:()=>!!(ev&&ev.live), evChars:()=>ev&&ev.chars&&ev.chars.map(c=>({ok:!!c._ok,x:+c.root.position.x.toFixed(2),z:+c.root.position.z.toFixed(2)})), forceLeaveFront:()=>{ const c=queue[0]; if(!c) return false; startFadeOut(c,1.2,null,"happy"); return true; }, cafeCheck:()=>{ const vis=custs.filter(c=>!c.dead&&c.st!=="gone"&&c.st!=="hidden"&&c.ch&&c.ch.root.visible); const seated=vis.filter(c=>c.st==="eating"||c.st==="seatIn"||c.st==="seatOut"); const lined=vis.filter(c=>!(c.st==="eating"||c.st==="seatIn"||c.st==="seatOut")); let minD=99, close=0; for(let i=0;i<vis.length;i++) for(let j=i+1;j<vis.length;j++){ const A=vis[i],B=vis[j]; const same=A.seat&&B.seat&&A.seat.table&&B.seat.table&&A.seat.table.id===B.seat.table.id; const d=Math.hypot(A.ch.root.position.x-B.ch.root.position.x,A.ch.root.position.z-B.ch.root.position.z); if(d<minD) minD=d; if(d<0.6&&!same) close++; } const menus=S.layout.filter(it=>it.t==="menu").map(it=>center(it));
    const zone=[];
    for(const c of vis){
      const seated=c.st==="eating"||c.st==="seatIn"||c.st==="seatOut";
      if(seated) continue;
      const p=c.ch.root.position;
      const onSlot=(QPATH||[]).some(([x,z])=>Math.hypot(p.x-x,p.z-z)<0.4);
      const nearDoor=Math.hypot(p.x-DOOR.x,p.z-DOOR.z)<0.7;
      const nearMenu=menus.some(([x,z])=>Math.hypot(p.x-x,p.z-z)<0.55);
      if((nearDoor||nearMenu)&&!onSlot) zone.push({st:c.st,slot:c.slot,x:+p.x.toFixed(2),z:+p.z.toFixed(2),door:nearDoor,menu:nearMenu});
    }
    return {n:vis.length,lined:lined.length,seated:seated.length,maxQ:maxQ(),minD:minD===99?99:+minD.toFixed(3),close,zone,door:DOOR,slots:QPATH,qpos:lined.map(c=>({st:c.st,slot:c.slot,x:+c.ch.root.position.x.toFixed(2),z:+c.ch.root.position.z.toFixed(2)}))}; }, serveFront:()=>{ const c=queue[0]; if(!c||c.kid) return false; if(c.st!=="order"&&c.st!=="asking") return false; if(cur&&cur.c===c){ try{stopVoice();}catch(e){} closeModal(); } serveCorrect(c); return true; }, departs:()=>custs.filter(c=>!c.dead&&c.st!=="gone").map(c=>({st:c.st,depart:!!c.depart,fade:+(c.fadeT||0).toFixed(2),slot:c.slot,kid:!!c.kid,x:+c.ch.root.position.x.toFixed(2),z:+c.ch.root.position.z.toFixed(2)})), setLay:arr=>{ S.layout=arr.map(o=>(o.id=o.id||uid++,o)); buildFurn(); save(); }, occ:()=>OCC.map(r=>r.map(o=>o?o.t[0]:".").join("")) };
boot();
})();
