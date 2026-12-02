(()=>{
"use strict";
const GD=window.GD, $=s=>document.querySelector(s);
const A=p=>(window.SA&&window.SA[p])||p;
/* ---------- lazy asset packs ---------- */
const loaded={};
function loadKey(k){
  if(!window.PK||!PK[k]) return Promise.resolve();
  if(loaded[k]) return loaded[k];
  const one=(f,tries)=>new Promise(res=>{const s=document.createElement("script");s.src="packs/"+f+"?v="+(window.PKV||1)+(tries?"&r="+tries:"");
    s.onload=res; s.onerror=()=>{ if(tries<2) one(f,tries+1).then(res); else res(); }; document.head.appendChild(s);});
  // load pack files in order — later files may += a string started in an earlier file
  return (loaded[k]=PK[k].reduce((p,f)=>p.then(()=>one(f,0)), Promise.resolve()));
}
const IMG={};
function img(p){ if(IMG[p]) return IMG[p]; const im=new Image(); im.decoding="async";
  IMG[p]=new Promise(res=>{ im.onload=()=>res(im); im.onerror=()=>res(null); im.src=A(p); }); IMG[p].im=im; return IMG[p]; }
const charKeys=r=>[...new Set(r.slots.map(s=>s.person).filter(Boolean))];
function loadRound(i){ const r=GD.rounds[i]; if(!r) return Promise.resolve();
  const ks=charKeys(r); return Promise.all([loadKey("r"+String(i+1).padStart(2,"0")),...ks.map(loadKey)]).then(()=>Promise.all(ks.flatMap(c=>["idle","hit","run","ko"].map(k=>img(`img/${c}_${k}.webp`)))).then(()=>loadAudio(`audio/r${String(i+1).padStart(2,"0")}.mp3`))); }
/* ---------- audio: WebAudio for voice + fx, music via media element + GainNode ---------- */
let actx=null, bgain=null, fxg=null, muted=false, BGV=.05, bgm=null;
const BUF={};
function initAudio(){
  if(actx){ if(actx.state==="suspended") actx.resume(); return; }
  const C=window.AudioContext||window.webkitAudioContext; if(!C) return;
  actx=new C(); fxg=actx.createGain(); fxg.gain.value=1; fxg.connect(actx.destination);
  const b=actx.createBuffer(1,1,22050), s=actx.createBufferSource(); s.buffer=b; s.connect(actx.destination); s.start(0);
}
function initBgm(){
  if(bgm) return; bgm=new Audio(A("sfx/bgm.mp3")); bgm.loop=true; bgm.preload="auto"; bgm.setAttribute("playsinline","");
  try{ const src=actx.createMediaElementSource(bgm); bgain=actx.createGain(); bgain.gain.value=BGV; src.connect(bgain); bgain.connect(actx.destination); bgm.volume=1; }
  catch(e){ bgain=null; bgm.volume=BGV; }
}
function bgmVol(v){ if(bgain) bgain.gain.setTargetAtTime(v,actx.currentTime,.12); else if(bgm) bgm.volume=v; }
function playBgm(){ if(!bgm||muted) return; bgm.play().catch(()=>{}); }
function loadAudio(p){ if(BUF[p]) return BUF[p];
  return (BUF[p]=fetch(A(p)).then(r=>r.arrayBuffer()).then(ab=>new Promise((res)=>{ if(!actx) return res(null); actx.decodeAudioData(ab,res,()=>res(null)); })).catch(()=>null)); }
function fx(p,vol=.7){ if(!actx) return; loadAudio(p).then(b=>{ if(!b) return; const s=actx.createBufferSource(), g=actx.createGain(); g.gain.value=vol; s.buffer=b; s.connect(g); g.connect(fxg); s.start(); }); }
let vSrc=null;
function voice(p,onend){
  stopVoice(); if(!actx){ onend&&onend(0); return; }
  loadAudio(p).then(b=>{ if(!b){ onend&&onend(0); return; }
    bgmVol(.006); const s=actx.createBufferSource(); s.buffer=b; s.connect(fxg); vSrc=s;
    s.onended=()=>{ if(vSrc===s){ vSrc=null; bgmVol(BGV); radioLive(false); onend&&onend(); } };
    s.start(); voiceDur=b.duration; });
}
let voiceDur=4;
function stopVoice(){ if(vSrc){ const s=vSrc; vSrc=null; try{ s.onended=null; s.stop(); }catch(e){} bgmVol(BGV); radioLive(false);} }
$("#btnMute").onclick=()=>{ muted=!muted; $("#btnMute").textContent=muted?"🔕":"🎵"; if(muted) bgm&&bgm.pause(); else playBgm(); };
document.addEventListener("visibilitychange",()=>{ if(!bgm) return; if(document.hidden) bgm.pause(); else if(!muted && $("#sGame").classList.contains("active")) playBgm(); });
/* ---------- canvas & scene ---------- */
const cv=$("#cv"), ctx=cv.getContext("2d"), stage=$("#stage");
let W=0,H=0,DPR=1,U=100,GY=0,worldW=0,camX=0,camTarget=null,autoPan=null;
let objs=[], props=[], splats=[], shots=[], sel=null, resolved=false, R=null, ri=0, lives=3, score=0, streak=0, reps=2, history=[], marker=null;
const SLOTW={person:.66,tree:1.15,bus:1.8,bench:1.0,car:2.05,mail:.62};
function resize(){
  const r=stage.getBoundingClientRect(); DPR=Math.min(2,window.devicePixelRatio||1);
  W=r.width; H=r.height; cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR);
  ctx.setTransform(DPR,0,0,DPR,0,0); ctx.imageSmoothingQuality="high";
  if(R) layout(true);
}
window.addEventListener("resize",()=>setTimeout(resize,60));
function layout(keep){
  const ratio=worldW>W?camX/(worldW-W):0;
  U=Math.min(H*.43, W>H? H*.45 : H*.43); GY=H*.86;
  let x=U*.55; objs=[]; props=[];
  R.slots.forEach((s,i)=>{
    const w=Math.max(s.prop?SLOTW[s.prop]:0, s.person?SLOTW.person:0)*U;
    const cx=x+w/2;
    if(s.prop){ const P=GD.props[s.prop]; const ph=P.hh*U, pw=ph*P.w/P.h; props.push({k:s.prop,x:cx,w:pw,h:ph,cover:s.rel==="behind"}); }
    if(s.person){ const C=GD.chars[s.person];
      const old=keep&&objs0.find(o=>o.cid===s.person);
      const o=old||{cid:s.person,st:"idle",t0:performance.now()/1000-Math.random()*5,flip:(i%2===1)!==(s.person.charCodeAt(2)%2===0),dx:0,alpha:1};
      o.x=cx; o.sc=U*C.hf/300; o.rel=s.rel; o.C=C; objs.push(o); }
    x+=w+U*.08;
  });
  worldW=x+U*.45;
  objs0=objs;
  if(keep) camX=ratio*Math.max(0,worldW-W); else camX=0;
}
let objs0=[];
function frameOf(o,now){
  const C=o.C, clip=C[o.st], t=now-o.t0; let f;
  if(o.st==="idle") f=Math.floor(t*8)%clip.n;
  else if(o.st==="ko") f=Math.min(clip.n-1,Math.floor(t*(clip.fps||8)));
  else if(o.st==="hit") f=Math.min(clip.n-1,Math.floor(t*10));
  else { const k=Math.floor(t*11); f=k<clip.n?k:6+((k-clip.n)%(clip.n-6)); }
  return {clip,f};
}
function rectOf(o,now){
  const {clip}=frameOf(o,now), w=clip.w*o.sc, h=clip.h*o.sc;
  const ax=o.flip?1-clip.ax:clip.ax; const X=o.x+o.dx-ax*w, Y=GY-clip.ay*h; return {X,Y,w,h};
}
function drawObj(o,now){
  const {clip,f}=frameOf(o,now); const p=IMG[`img/${o.cid}_${o.st}.webp`]; const im=p&&p.im;
  const r=rectOf(o,now); const sx=(f%clip.cols)*clip.w, sy=Math.floor(f/clip.cols)*clip.h;
  ctx.save(); ctx.globalAlpha=o.alpha;
  ctx.fillStyle="rgba(0,0,0,.22)"; ctx.beginPath(); const lying=o.st==="ko"&&(now-o.t0)>1.6; ctx.ellipse(o.x+o.dx-camX,GY+U*.01,lying?U*.42:U*.17,U*.035,0,0,7); ctx.fill();
  if(im&&im.complete&&im.naturalWidth){
    if(o.flip){ ctx.translate(r.X-camX+r.w,r.Y); ctx.scale(-1,1); ctx.drawImage(im,sx,sy,clip.w,clip.h,0,0,r.w,r.h); }
    else ctx.drawImage(im,sx,sy,clip.w,clip.h,r.X-camX,r.Y,r.w,r.h);
  }
  ctx.restore();
  splats.filter(s=>s.o===o).forEach(s=>drawSplat(s,o,now));
}
function drawProp(p){ const im=IMG[`img/p_${p.k}.webp`]&&IMG[`img/p_${p.k}.webp`].im; if(!im||!im.naturalWidth) return;
  const y=GY-p.h+(p.k==="car"?U*.03:0);
  ctx.fillStyle="rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(p.x-camX,GY+U*.01,p.w*.45,U*.04,0,0,7); ctx.fill();
  ctx.drawImage(im,p.x-p.w/2-camX,y,p.w,p.h); }
function mkSplat(){ const b=[]; for(let i=0;i<9;i++){ const a=Math.random()*6.28, d=Math.random()*.9; b.push([Math.cos(a)*d,Math.sin(a)*d,.25+Math.random()*.35]); }
  for(let i=0;i<7;i++){ const a=Math.random()*6.28; b.push([Math.cos(a)*1.25,Math.sin(a)*1.25,.08+Math.random()*.1]); } return b; }
function drawSplat(s,o,now){
  const r=rectOf(o,now); const age=Math.min(1,(now-s.t)*6);
  const clip=o.C[o.st]||o.C.idle, t=Math.max(0,now-o.t0), k=o.st==="ko"?Math.min(1,t/((clip.n-1)/(clip.fps||8))):0;
  const cx=o.x+o.dx-camX+((clip.cx1||0.5)-(clip.cx0||0.5))*k*r.w, cy=r.Y+r.h*((clip.chy0||0.36)+((clip.chy1||0.7)-(clip.chy0||0.36))*k), R0=U*.11*age;
  ctx.fillStyle=s.col; ctx.beginPath(); s.b.forEach(([x,y,rr])=>{ ctx.moveTo(cx+x*R0+rr*R0,cy+y*R0); ctx.arc(cx+x*R0,cy+y*R0,rr*R0,0,7); }); ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.45)"; ctx.beginPath(); ctx.arc(cx-R0*.25,cy-R0*.25,R0*.18,0,7); ctx.fill();
}
function drawReticle(o,now){
  const r=rectOf(o,now); const cx=o.x+o.dx-camX, cy=r.Y+r.h*.36, rad=U*.16*(1+.06*Math.sin(now*8));
  ctx.save(); ctx.strokeStyle="#ff2d2d"; ctx.lineWidth=3; ctx.shadowColor="#000"; ctx.shadowBlur=4;
  ctx.beginPath(); ctx.arc(cx,cy,rad,0,7); ctx.stroke();
  ctx.beginPath(); [[-1,0],[1,0],[0,-1],[0,1]].forEach(([a,b])=>{ ctx.moveTo(cx+a*rad*.55,cy+b*rad*.55); ctx.lineTo(cx+a*rad*1.35,cy+b*rad*1.35); }); ctx.stroke();
  ctx.fillStyle="#ff2d2d"; ctx.beginPath(); ctx.arc(cx,cy,3,0,7); ctx.fill();
  // corner brackets
  const m=6, X=r.X-camX+r.w*.12, Y=r.Y-m, w=r.w*.76, h=r.h+m*2, L=Math.min(22,w*.25);
  ctx.lineWidth=3; ctx.strokeStyle="#ffcc00"; ctx.beginPath();
  [[X,Y,1,1],[X+w,Y,-1,1],[X,Y+h,1,-1],[X+w,Y+h,-1,-1]].forEach(([x,y,a,b])=>{ ctx.moveTo(x+a*L,y); ctx.lineTo(x,y); ctx.lineTo(x,y+b*L); }); ctx.stroke();
  ctx.restore();
}
function drawMarker(now){
  if(!marker) return; const o=marker.o; const r=rectOf(o,now); const cx=o.x+o.dx-camX, y=r.Y-12-6*Math.abs(Math.sin(now*5));
  ctx.save(); ctx.fillStyle="#ff2d2d"; ctx.strokeStyle="#fff"; ctx.lineWidth=3;
  ctx.font=`900 ${Math.round(Math.max(14,U*.085))}px Arial`; ctx.textAlign="center";
  const tw=ctx.measureText("SUSPECT").width+16; ctx.beginPath(); ctx.roundRect?ctx.roundRect(cx-tw/2,y-34,tw,26,8):ctx.rect(cx-tw/2,y-34,tw,26); ctx.fill(); ctx.stroke();
  ctx.fillStyle="#fff"; ctx.fillText("SUSPECT",cx,y-15);
  ctx.fillStyle="#ff2d2d"; ctx.beginPath(); ctx.moveTo(cx-9,y-8); ctx.lineTo(cx+9,y-8); ctx.lineTo(cx,y+4); ctx.fill();
  ctx.restore();
}
let last=performance.now()/1000;
function loop(){
  const now=performance.now()/1000, dt=Math.min(.05,now-last); last=now;
  if(R&&W){
    // camera
    if(autoPan){ const k=Math.min(1,(now-autoPan.t0)/autoPan.d); const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; camX=autoPan.a+(autoPan.b-autoPan.a)*e; if(k>=1) autoPan=null; }
    else if(camTarget!=null){ camX+=(camTarget-camX)*Math.min(1,dt*6); if(Math.abs(camTarget-camX)<1) camTarget=null; }
    const maxC=Math.max(0,worldW-W); camX=Math.max(0,Math.min(maxC,camX));
    const off=worldW<W?(W-worldW)/2:0; const cxs=camX; camX=cxs-off;
    // bg tiles
    const bim=IMG["img/bg.webp"]&&IMG["img/bg.webp"].im;
    if(bim&&bim.naturalWidth){ const bh=H*1.08, bw=bh*bim.naturalWidth/bim.naturalHeight; const by=GY-bh*.905;
      let start=Math.floor((camX)/bw)-1; for(let i=start;i<start+Math.ceil(W/bw)+3;i++){ const X=i*bw-camX;
        if(i%2){ ctx.save(); ctx.translate(X+bw,by); ctx.scale(-1,1); ctx.drawImage(bim,0,0,bw,bh); ctx.restore(); } else ctx.drawImage(bim,X,by,bw,bh); }
      ctx.fillStyle="#e9d4c6"; if(by+bh<H) ctx.fillRect(0,by+bh,W,H-by-bh);
    } else { ctx.fillStyle="#87b7e8"; ctx.fillRect(0,0,W,H); }
    props.filter(p=>!p.cover).forEach(drawProp);
    objs.forEach(o=>{ if(o.st==="run"){ o.dx+=(o.flip?-1:1)*U*2.4*dt; } });
    objs.forEach(o=>drawObj(o,now));
    props.filter(p=>p.cover).forEach(drawProp);
    if(sel&&!resolved) drawReticle(sel,now);
    drawMarker(now);
    // shots
    shots=shots.filter(s=>{ const k=(now-s.t)/s.d; if(k>=1){ s.done(); return false; }
      const x=s.x0+(s.x1-s.x0)*k, y=s.y0+(s.y1-s.y0)*k-Math.sin(k*Math.PI)*U*.4;
      ctx.fillStyle=s.col; ctx.beginPath(); ctx.arc(x-camX,y,U*.035*(1.4-k*.6),0,7); ctx.fill(); return true; });
    camX=cxs;
    const mw=$("#mini"); if(worldW>W){ mw.style.display="block"; const ww=$("#miniWin"); ww.style.left=(camX/worldW*100)+"%"; ww.style.width=(W/worldW*100)+"%"; } else mw.style.display="none";
  }
  requestAnimationFrame(loop);
}
/* ---------- input: drag to pan, tap to select ---------- */
let down=null;
cv.addEventListener("pointerdown",e=>{ down={x:e.clientX,y:e.clientY,c:camX,moved:false}; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove",e=>{ if(!down) return; const dx=e.clientX-down.x; if(Math.abs(dx)>8) down.moved=true;
  if(down.moved){ autoPan=null; camTarget=null; camX=down.c-dx; hideHint(); } });
cv.addEventListener("pointerup",e=>{ if(!down) return; const d=down; down=null; if(d.moved) return; tap(e); });
function tap(e){
  if(resolved||!R) return; const b=cv.getBoundingClientRect(); const off=worldW<W?(W-worldW)/2:0;
  const wx=e.clientX-b.left+camX-off, wy=e.clientY-b.top, now=performance.now()/1000;
  let hit=null; for(let i=objs.length-1;i>=0;i--){ const o=objs[i], r=rectOf(o,now); const pad=r.w*.12;
    let Yb=r.Y+r.h; if(o.rel==="behind"){ const car=props.find(p=>p.cover); Yb=GY-car.h*.95; }
    if(wx>r.X+pad&&wx<r.X+r.w-pad&&wy>r.Y&&wy<Yb){ hit=o; break; } }
  if(!hit){ // nearest within reach
    let best=1e9; objs.forEach(o=>{ const d=Math.abs(o.x-wx); if(d<best&&d<U*.3&&wy>GY-U*1.2){ best=d; hit=o; } }); }
  if(hit){ sel=hit; fx("sfx/pop.mp3",.5); $("#btnTag").disabled=false; if(navigator.vibrate) navigator.vibrate(15); }
}
let hintT=0; function hideHint(){ $("#swipeHint").style.opacity=0; }
/* ---------- UI helpers ---------- */
function show(id){ document.querySelectorAll(".scr").forEach(s=>s.classList.remove("active")); $(id).classList.add("active"); }
function radioLive(on){ $("#radio").classList.toggle("live",!!on); }
function hud(){ $("#rNum").textContent=ri+1; $("#hearts").innerHTML="❤️".repeat(lives)+"<span style='opacity:.25'>"+"🖤".repeat(Math.max(0,3-lives))+"</span>";
  $("#stars").innerHTML=[0,1,2,3,4].map(i=>`<span class="${i<Math.min(5,streak)?"on":""}">★</span>`).join(""); }
function banner(html,cls,ms){ const b=$("#banner"); b.className=cls; b.innerHTML=html; requestAnimationFrame(()=>b.classList.add("show")); if(ms) setTimeout(()=>b.classList.remove("show"),ms); }
function transcript(reveal){
  const t=$("#trans");
  if(!reveal){ t.innerHTML=`<span class="hidden">🔊 Listen to the radio…</span>`; return; }
  let h="",p=0; R.keys.forEach(([a,b])=>{ h+=esc(R.text.slice(p,a))+`<span class="k">${esc(R.text.slice(a,b))}</span>`; p=b; }); h+=esc(R.text.slice(p));
  t.innerHTML=h+`<span class="zh">${esc(R.zh)}</span>`;
}
const esc=s=>s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
/* ---------- game flow ---------- */
function playClue(){
  radioLive(true); fx("sfx/radio.mp3",.5);
  setTimeout(()=>{ voice(`audio/r${String(ri+1).padStart(2,"0")}.mp3`); radioLive(true);
    if(worldW>W && !resolved){ const d=Math.max(3.2,voiceDur||4); autoPan={t0:performance.now()/1000,d:d,a:camX,b:camX<(worldW-W)/2?worldW-W:0}; } },450);
}
function startRound(){
  R=GD.rounds[ri]; resolved=false; sel=null; splats=[]; shots=[]; marker=null; reps=2;
  $("#repLeft").textContent=reps; $("#btnReplay").disabled=false; $("#btnTag").disabled=true; $("#btnTag").classList.remove("hide"); $("#btnNext").classList.add("hide");
  $("#banner").className=""; transcript(false);
  objs0=[]; worldW=0; layout(false); hud();
  $("#swipeHint").style.opacity=(worldW>W&&ri<3)?1:0;
  const bonus=(ri===7||ri===14)&&lives<3;
  if(bonus){ lives++; hud(); banner("BACKUP ARRIVED<small>+1 ❤️</small>","ok",1600); }
  setTimeout(playClue,bonus?1500:500);
  loadRound(ri+1);
}
$("#btnReplay").onclick=()=>{ if(resolved||reps<=0) return; reps--; $("#repLeft").textContent=reps; if(reps<=0) $("#btnReplay").disabled=true; stopVoice(); playClue(); };
$("#btnTag").onclick=()=>{
  if(resolved||!sel) return; resolved=true; autoPan=null; hideHint(); $("#btnTag").disabled=true; $("#btnReplay").disabled=true; stopVoice();
  const o=sel, now=performance.now()/1000, r=rectOf(o,now);
  const col=["#ff2fa8","#2fd0ff","#ffd400","#7CFF4F"][ri%4];
  fx("sfx/shot.mp3",.6);
  shots.push({x0:camX+W/2,y0:H+20,x1:o.x+o.dx,y1:r.Y+r.h*.36,t:now,d:.32,col,done:()=>{ fx("sfx/splat.mp3",.8); splats.push({o,t:performance.now()/1000,col,b:mkSplat()}); resolve(o); }});
};
function resolve(o){
  const ok=o.cid===R.t, tgt=objs.find(x=>x.cid===R.t), now=performance.now()/1000;
  o.st=ok?"ko":"hit"; o.t0=now;
  history.push({n:ri+1,ok,text:R.text});
  if(ok){ score++; streak++; hud(); fx("sfx/caught.mp3",.6); setTimeout(()=>fx("sfx/siren.mp3",.25),300);
    banner("SUSPECT CAUGHT!","ok"); const male=GD.chars[R.t].sex==="m";
    setTimeout(()=>voice(R.v==="iris"?"audio/ok_iris.mp3":(male?"audio/ok_orion.mp3":"audio/okf_orion.mp3")),700);
    transcript(true); finish(4200); }
  else { lives--; streak=0; hud(); banner("WRONG PERSON!<small>The suspect escaped.</small>","bad");
    marker={o:tgt};
    const off=worldW<W?(W-worldW)/2:0; if(worldW>W) camTarget=Math.max(0,Math.min(worldW-W,tgt.x-W/2));
    setTimeout(()=>{ tgt.st="run"; tgt.t0=performance.now()/1000; fx("sfx/escape.mp3",.6); },1500);
    setTimeout(()=>voice(R.v==="iris"?"audio/bad_iris.mp3":"audio/bad_orion.mp3"),500);
    setTimeout(()=>{ marker=null; },3600);
    transcript(true); finish(); }
}
function finish(ms){
  setTimeout(()=>{ if(lives<=0){ $("#btnNext").textContent="RESULTS ▶"; } else $("#btnNext").textContent=ri===19?"RESULTS ▶":"NEXT ▶";
    $("#btnTag").classList.add("hide"); $("#btnNext").classList.remove("hide"); },ms==null?1200:ms);
}
$("#btnNext").onclick=()=>{ fx("sfx/pop.mp3",.5); stopVoice();
  if(lives<=0||ri===19){ endGame(); return; }
  ri++; $("#btnNext").disabled=true; $("#trans").innerHTML=`<span class="hidden">Loading…</span>`;
  loadRound(ri).then(()=>{ $("#btnNext").disabled=false; startRound(); }); };
function endGame(){
  const win=lives>0; show("#sEnd"); bgmVol(BGV);
  $("#endBadge").textContent=win?"MISSION COMPLETE":"MISSION FAILED";
  $("#endTitle").textContent=win?(score>=17?"Top officer!":score>=12?"Great work!":"Good job!"):"Try again!";
  $("#endScore").textContent=`${score} / 20`;
  const st=score>=18?5:score>=15?4:score>=11?3:score>=7?2:1; $("#endStars").textContent="★".repeat(st)+"☆".repeat(5-st);
  $("#review").innerHTML=history.map(h=>`<div>${h.ok?"✅":"❌"} ${h.n}. ${esc(h.text)}</div>`).join("");
  fx(win?"sfx/cheer.mp3":"sfx/escape.mp3",.6); setTimeout(()=>voice(win?"audio/win_iris.mp3":"audio/over_orion.mp3"),600);
}
function startGame(){ ri=0; lives=3; score=0; streak=0; history=[]; show("#sGame"); resize(); startRound(); }
$("#btnStart").onclick=()=>{
  initAudio(); initBgm(); const b=$("#btnStart"); b.disabled=true; $("#loadMsg").textContent="Loading the city…";
  loadKey("common").then(()=>Promise.all(["bg","p_tree","p_bus","p_bench","p_car","p_mail"].map(n=>img(`img/${n}.webp`)))).then(()=>loadRound(0)).then(()=>{
    if(bgm.src!==A("sfx/bgm.mp3")) bgm.src=A("sfx/bgm.mp3");
    playBgm(); fx("sfx/siren.mp3",.3); b.disabled=false; $("#loadMsg").textContent=""; startGame(); });
};
$("#btnAgain").onclick=()=>{ fx("sfx/pop.mp3",.5); startGame(); };
// title backdrop
loadKey("common").then(()=>{ document.querySelector(".tbg").style.backgroundImage=`url(${A("img/bg.webp")})`; });
resize(); requestAnimationFrame(loop);
window.__dbg={ri:()=>ri,lives:()=>lives,score:()=>score,target:()=>R&&R.t,cids:()=>objs.map(o=>o.cid),
  focus:c=>{ const o=objs.find(x=>x.cid===c); autoPan=null; camTarget=null; camX=Math.max(0,Math.min(Math.max(0,worldW-W),o.x-W/2)); },
  pos:c=>{ const o=objs.find(x=>x.cid===c), r=rectOf(o,performance.now()/1000), b=cv.getBoundingClientRect(), off=worldW<W?(W-worldW)/2:0;
    return {x:b.left+o.x+o.dx-camX+off,y:b.top+r.Y+r.h*.4}; }};
})();
