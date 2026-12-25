(function(){
"use strict";
const $=s=>document.querySelector(s);
const IT=window.ITEMS, RD=window.ROUNDS;
const A=p=>(window.U6A&&window.U6A[p])||p;
const LZ={shoes:1,bottom:2,top:3,full:4,belt:5,tie:6,outer:7,glasses:8};
const LSLOT=id=>({jacket:"outer",sunglasses:"glasses"})[id]||IT[id].slot;
const DEF={top:"deftop",bottom:"defbottom",shoes:"defshoes"};
const DEFSET=new Set(["deftop","defbottom","defshoes"]);
const SPK=window.U6_SPK||{};
const STYLE={dress:.95,heels:.9,suit:.85,blouse:.85,skirt:.8,sunglasses:.9,jacket:.8,boots:.75,belt:.7,tie:.65,shirt:.65,jeans:.7,leather:.7,sweater:.6,pants:.55,tshirt:.5,tanktop:.55,shorts:.5,sandals:.55,sneakers:.6};
const COMFY={sneakers:.95,sandals:.85,tshirt:.9,shorts:.9,tanktop:.9,sweater:.8,jeans:.65,pants:.7,jacket:.75,boots:.65,blouse:.6,skirt:.6,dress:.55,shirt:.55,heels:.2,leather:.4,suit:.35,tie:.3,belt:.5,sunglasses:.7};
const CALLER={coach:{"Coach Wang":"🧢","Mr. Lee":"👔"},friend:{"Mia":"💁‍♀️"}};
const CATOF=id=>{
  const s=IT[id].slot;
  if(s==="top"||s==="full"||s==="outer") return "top";
  if(s==="bottom") return "bottom";
  if(s==="shoes") return "shoes";
  return "extra";
};
const CAM_MODES=["full","fit","upper","lower","shoes"];

/* ---------- audio ---------- */
let muted=false; const cache={};
function snd(src){ if(!cache[src]){cache[src]=new Audio(A(src)); cache[src].preload="auto";} return cache[src]; }
function play(src,vol=1){ const a=snd(src); try{a.pause();a.currentTime=0;a.volume=vol;a.play().catch(()=>{});}catch(e){} return a; }
function playFx(src,vol=.8){ const a=new Audio(A(src)); a.volume=vol; a.play().catch(()=>{}); }
let bgm={play:()=>Promise.resolve(),pause:()=>{},volume:.22};
let actx=null, bgain=null;
function initBgm(){ bgm=new Audio(A("sfx/bgm_bouncy_2.mp3")); bgm.loop=true; bgm.volume=.15; }
function webAudio(){ if(actx) { if(actx.state==="suspended") actx.resume(); return; }
  try{ const C=window.AudioContext||window.webkitAudioContext; actx=new C(); const srcN=actx.createMediaElementSource(bgm);
    bgain=actx.createGain(); bgain.gain.value=bgm.volume; srcN.connect(bgain); bgain.connect(actx.destination); bgm.volume=1; }catch(e){ actx=null; bgain=null; } }
let BGV=.15; function bgmVol(v){ if(bgain){ bgain.gain.setTargetAtTime(v,actx.currentTime,.08); } else bgm.volume=v; }
function startBgm(){ webAudio(); bgmVol(BGV); if(!muted){ bgm.play().catch(()=>{}); } }
$("#muteBtn").onclick=()=>{ muted=!muted; $("#muteBtn").textContent=muted?"🔕":"🎵";
  if(muted){ bgm.pause(); } else bgm.play().catch(()=>{}); };
let voiceA=null;
function voice(src,onend){ if(voiceA){voiceA.pause();}
  bgmVol(.008); voiceA=snd(src); voiceA.currentTime=0; voiceA.volume=1;
  voiceA.onended=()=>{ bgmVol(BGV); onend&&onend(); };
  voiceA.play().catch(()=>{ bgmVol(BGV); onend&&onend(); });
}
function word(id){ playFx("audio/w_"+id+".mp3",1); }
function fabricFx(){
  playFx("sfx/sfx_pop_1.mp3",.42);
  try{
    webAudio(); if(!actx) return;
    const t=actx.currentTime, o=actx.createOscillator(), g=actx.createGain(), f=actx.createBiquadFilter();
    o.type="triangle"; o.frequency.setValueAtTime(380,t); o.frequency.exponentialRampToValueAtTime(160,t+.14);
    f.type="lowpass"; f.frequency.value=900;
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.07,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.16);
    o.connect(f); f.connect(g); g.connect(actx.destination); o.start(t); o.stop(t+.18);
  }catch(e){}
}

/* ---------- state ---------- */
let name="", order=[], ri=0, picks=[], hinted=false, score=0, stars=0, history=[], listened=false, lastBar=[0,0,0];
let cat="all", camMode="full", cam={z:1,x:0,y:0,tz:1,tx:0,ty:0}, camRaf=0;
let floats=[], drag=null, rigReady=false, lookBound=false;

function show(id){ document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active")); $(id).classList.add("active"); }
function dressingOpen(){ return $("#sGame").classList.contains("active") && !$("#listenOv").classList.contains("show") && !$("#resultOv").classList.contains("show"); }

/* preload images */
function preload(){ const L=["img/base.webp"]; Object.keys(IT).forEach(k=>L.push("img/it_"+k+".webp","img/wear_"+k+".webp")); Object.values(DEF).forEach(k=>L.push("img/wear_"+k+".webp"));
  RD.forEach(r=>L.push("img/bg"+r.id+".webp","img/cwin"+r.id+".webp","img/cfail"+r.id+".webp")); L.push("img/wear_face_sad.webp","img/wear_face_happy.webp");
  L.forEach(s=>{const i=new Image(); i.src=A(s);}); }

/* ---------- pack loader ---------- */
const NPACK=window.U6_NPACK||0; let loaded=0;
function loadPacks(){ const btn=$("#btnPlay"); btn.disabled=true;
  if(!NPACK){ ready(); return; }
  (function next(i){ if(i>NPACK){ ready(); return; }
    const sc=document.createElement("script"); sc.src="packs/p"+i+".js?v="+(window.U6_VER||1);
    sc.onload=()=>{ loaded++; btn.textContent="Loading "+Math.round(loaded/NPACK*100)+"%"; next(i+1); };
    sc.onerror=()=>{ setTimeout(()=>{ sc.remove(); next(i); },1200); };
    document.body.appendChild(sc); })(1);
}
function toBlobs(){ const M=window.U6A||{}; Object.keys(M).forEach(k=>{ const d=M[k]; if(typeof d!=="string"||d.slice(0,5)!=="data:") return;
  try{ const c=d.indexOf(","), mime=d.slice(5,d.indexOf(";")), bin=atob(d.slice(c+1)); const u=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); M[k]=URL.createObjectURL(new Blob([u],{type:mime})); }catch(e){} }); }
async function ready(){ toBlobs(); initBgm(); preload();
  document.querySelector(".titleBg").style.backgroundImage="url("+A("img/title.webp")+")";
  await bootRig();
  const btn=$("#btnPlay"); btn.disabled=false; btn.textContent="▶ PLAY"; btn.classList.add("pulse");
}
loadPacks();

async function bootRig(){
  if(!window.U6Rig) return;
  await window.U6Rig.init($("#charCanvas"));
  rigReady=true;
  bindLook();
  renderWorn();
}

$("#btnPlay").onclick=()=>{ startBgm(); playFx("sfx/sfx_pop_1.mp3"); show("#sName"); setTimeout(()=>$("#nameInput").focus(),300); };
$("#btnStart").onclick=()=>{ name=$("#nameInput").value.trim()||"Player"; playFx("sfx/sfx_pop_1.mp3"); startGame(); };
$("#nameInput").addEventListener("keydown",e=>{ if(e.key==="Enter") $("#btnStart").click(); });

function startGame(){ webAudio(); BGV=.035; bgmVol(BGV); order=RD.slice(); ri=0; score=0; stars=0; history=[]; $("#scoreNum").textContent=0; show("#sGame"); startRound(); }

function startRound(){
  const r=order[ri]; picks=[]; hinted=false; listened=false; lastBar=[0,0,0];
  cat="all"; setCam("full",true); clearFloats();
  $("#roundTag").textContent=(ri+1)+"/"+order.length;
  $("#eventTag").textContent=r.icon+" "+r.event;
  $("#listenTitle").textContent=r.icon+" "+r.event;
  $("#listenHint").textContent="Tap 🔁 to hear the message again.";
  $("#hintBox").classList.remove("show"); $("#hintBox").textContent=r.text;
  renderGrid(r); renderWorn(); updateBars(true);
  const ic=(CALLER[r.voice]||{})[r.who]||"📱";
  $("#callerIcon").textContent=ic; $("#callerName").textContent=r.who;
  $("#evName").textContent=r.icon+" "+r.event+" · "+r.zh;
  $("#btnDress").disabled=true; $("#listenOv").classList.add("show");
  $("#listenOv .phone").classList.remove("pop"); void $("#listenOv .phone").offsetWidth; $("#listenOv .phone").classList.add("pop");
  setTimeout(listen,450);
}
function listen(){ const r=order[ri]; $("#btnListen").classList.add("playing"); $("#wave").classList.add("on"); $("#btnReplay").classList.add("playing");
  voice("audio/req"+r.id+".mp3",()=>{ $("#btnListen").classList.remove("playing"); $("#wave").classList.remove("on"); $("#btnReplay").classList.remove("playing"); listened=true; $("#btnDress").disabled=false; $("#btnDress").classList.add("pulse"); });
  setTimeout(()=>{ $("#btnDress").disabled=false; },2500);
}
$("#btnListen").onclick=listen;
$("#btnDress").onclick=()=>{ $("#btnDress").classList.remove("pulse"); playFx("sfx/sfx_pop_1.mp3"); $("#listenOv").classList.remove("show"); };
$("#btnReplay").onclick=()=>{ listen(); };
$("#btnHint").onclick=()=>{ hinted=true; $("#hintBox").classList.toggle("show"); playFx("sfx/sfx_pop_1.mp3",.6); };

function renderGrid(r){
  const g=$("#grid"); g.innerHTML="";
  shuffle(r.options.slice()).forEach(id=>{
    const c=document.createElement("button"); c.className="card"; c.dataset.id=id; c.type="button";
    c.innerHTML='<span class="spk">🔈</span><img src="'+A('img/it_'+id+'.webp')+'" alt=""><div class="lbl">'+IT[id].en+'</div>';
    bindCard(c,id); g.appendChild(c);
  });
  applyCat();
  document.querySelectorAll("#catTabs button").forEach(b=>b.classList.toggle("on",b.dataset.cat===cat));
}
function applyCat(){
  document.querySelectorAll(".card").forEach(c=>{
    const id=c.dataset.id;
    c.classList.toggle("hide", cat!=="all" && CATOF(id)!==cat);
    c.classList.toggle("on", picks.includes(id));
  });
}
$("#catTabs").onclick=e=>{
  const b=e.target.closest("button"); if(!b) return;
  cat=b.dataset.cat; applyCat(); playFx("sfx/sfx_pop_1.mp3",.35);
};

function applySlot(id){
  const s=IT[id].slot;
  picks=picks.filter(p=>{ const ps=IT[p].slot;
    if(ps===s) return false;
    if(s==="full" && (ps==="top"||ps==="bottom")) return false;
    if((s==="top"||s==="bottom") && ps==="full") return false;
    return true; });
  picks.push(id);
}
function unequip(id){
  const i=picks.indexOf(id); if(i>=0) picks.splice(i,1);
}
function syncCards(){
  document.querySelectorAll(".card").forEach(c=>c.classList.toggle("on",picks.includes(c.dataset.id)));
}
function toggle(id,card){
  word(id); fabricFx();
  if(card){ card.classList.remove("wiggle"); void card.offsetWidth; card.classList.add("wiggle"); }
  const i=picks.indexOf(id);
  if(i>=0){ picks.splice(i,1); removeFloat(id); }
  else { applySlot(id); removeFloat(id); if(window.U6Rig) window.U6Rig.react("equip"); }
  syncCards(); renderWorn(); updateBars(false);
}

function outfitLayers(){ const vis={}; picks.forEach(id=>{ vis[LSLOT(id)]=id; });
  if(!vis.full){ if(!vis.top) vis.top=DEF.top; if(!vis.bottom) vis.bottom=DEF.bottom; }
  if(!vis.shoes) vis.shoes=DEF.shoes; return vis; }

function renderWorn(){
  const vis=outfitLayers();
  const hide=drag && drag.kind==="off" ? drag.id : null;
  const layers=[{id:"base",src:A("img/base.webp"),z:0,wear:false}];
  Object.entries(vis).forEach(([s,id])=>{
    if(id===hide) return;
    layers.push({id, src:A("img/wear_"+id+".webp"), z:LZ[s]||1, wear:true, pick:!!IT[id]});
  });
  if(window.U6Rig && rigReady) window.U6Rig.setLayers(layers);
  $("#wornChips").innerHTML=picks.map(id=>"<span>"+IT[id].en+"</span>").join("");
  $("#btnGo").disabled=picks.length===0; $("#btnGo").classList.toggle("ready", order[ri] && picks.length>=order[ri].correct.length);
  if(window.innerWidth<900 && $("#sGame").classList.contains("active") && !$("#listenOv").classList.contains("show")) setCam(camMode,true);
}

function sparkleAt(id){
  const p=SPK[id]; if(!p) return;
  const wrap=$("#charWrap");
  const b=document.createElement("div"); b.className="spk";
  b.style.cssText="position:absolute;z-index:6;width:0;height:0;pointer-events:none;left:"+p[0]+"%;top:"+p[1]+"%";
  let h="<b></b>";
  for(let i=0;i<9;i++){ const a=i/9*6.283+Math.random()*.5, r=26+Math.random()*30;
    h+='<i style="--dx:'+(Math.cos(a)*r).toFixed(0)+'px;--dy:'+(Math.sin(a)*r).toFixed(0)+'px;animation-delay:'+(Math.random()*.12).toFixed(2)+'s">'+(i%3?"✦":"✧")+'</i>'; }
  b.innerHTML=h; wrap.appendChild(b); setTimeout(()=>b.remove(),700);
}

function evalPicks(){ const r=order[ri]; const ok=picks.filter(p=>r.correct.includes(p)).length; const bad=picks.length-ok;
  const right=Math.max(0,(ok-bad)/r.correct.length); return {ok,bad,right,perfect:ok===r.correct.length&&bad===0}; }
function updateBars(reset){
  const e=evalPicks(); const n=picks.length;
  const avg=(T)=>n?picks.reduce((s,p)=>s+T[p],0)/n:0;
  let st=n?Math.min(1,avg(STYLE)*.55+e.right*.45):0, cf=n?Math.min(1,avg(COMFY)*.55+e.right*.45):0, rt=e.right;
  const v=[st,cf,rt];
  ["#bar1","#bar2","#bar3"].forEach((b,i)=>{ $(b).style.width=Math.round(v[i]*100)+"%";
    if(!reset && v[i]>lastBar[i]+.01){ const bar=$(b).parentNode; bar.classList.remove("glow"); void bar.offsetWidth; bar.classList.add("glow"); } });
  if(!reset && (v[2]>lastBar[2]+.01)) playFx("sfx/sfx_sparkle_1.mp3",.5);
  lastBar=v;
  const s=Math.round(rt*3); document.querySelectorAll("#liveStars b").forEach((b,i)=>b.classList.toggle("on",i<s));
}

$("#btnGo").onclick=()=>{
  if(!picks.length) return; const r=order[ri]; const e=evalPicks();
  $("#btnGo").disabled=true; playFx("sfx/sfx_pop_1.mp3"); play("audio/her_go.mp3");
  if(window.U6Rig) window.U6Rig.react(e.perfect?"happy":"go");
  setTimeout(()=>result(r,e),950);
};
function result(r,e){
  const card=$("#resCard"); card.className="resCard"; const win=e.perfect;
  const fl=document.createElement("div"); fl.className="flash"; $("#sGame").appendChild(fl); setTimeout(()=>fl.remove(),600);
  $("#resImg").src=A("img/c"+(win?"win":"fail")+r.id+".webp"); dressResult(win);
  const missed=r.correct.filter(c=>!picks.includes(c)), wrong=picks.filter(p=>!r.correct.includes(p));
  let st=0; if(win){ st=hinted?2:3; score++; }
  stars+=st; history.push({r,picks:picks.slice(),win,missed,wrong,stars:st}); $("#scoreNum").textContent=score;
  $("#stamp").className="stamp"; $("#stamp").textContent=win?"⭐":"❌";
  if(win){
    $("#resTitle").textContent=["PERFECT OUTFIT!","SO STYLISH!","AMAZING!","GREAT CHOICE!"][ri%4];
    $("#resText").textContent=(hinted?"★★☆  ":"★★★  ")+"She is ready for the "+r.event.toLowerCase()+"!";
    $("#should").innerHTML='<div class="shouldLbl">She is wearing:</div>'+r.correct.map(id=>sItem(id,false)).join("");
    card.classList.add("win","in"); confetti();
    playFx("sfx/sfx_crowd_cheer.mp3",.7); playFx("sfx/sfx_yay_1.mp3",.9);
    setTimeout(()=>voice("audio/coach_great.mp3"),1300);
    if(window.U6Rig) window.U6Rig.react("happy");
  } else {
    $("#resTitle").textContent="OH NO!";
    $("#resText").textContent=failText(r,missed,wrong);
    $("#should").innerHTML='<div class="shouldLbl">She SHOULD wear: (tap to hear)</div>'+r.correct.map(id=>sItem(id,missed.includes(id))).join("");
    card.classList.add("fail","shake");
    playFx("sfx/sfx_fail_trombone.mp3",.75); setTimeout(()=>playFx("sfx/sfx_fail_cry_final.mp3",1),700);
    if(window.U6Rig) window.U6Rig.react("sad");
  }
  $("#transcript").innerHTML="🎧 <i>"+r.who+":</i> "+r.text;
  $("#should").querySelectorAll(".sItem").forEach(el=>el.onclick=()=>word(el.dataset.id));
  $("#resultOv").classList.add("show"); $("#stamp").classList.add("go");
  $("#btnNext").textContent=(ri+1<order.length)?"NEXT ▶":"RESULTS 🏆";
}
function dressResult(win){
  const C=$("#resChar"), vis=outfitLayers();
  let h='<img src="'+A("img/base.webp")+'" alt="" style="z-index:0">';
  h+='<img src="'+A("img/wear_face_"+(win?"happy":"sad")+".webp")+'" alt="" style="z-index:1">';
  Object.entries(vis).forEach(([s,id])=>{ h+='<img src="'+A("img/wear_"+id+".webp")+'" alt="" style="z-index:'+(LZ[s]+1)+'">'; });
  C.innerHTML=h;
  const F=$("#resFx"); let f="";
  const at=(e,cls,l,t,d,sz)=>'<span class="'+cls+'" style="left:'+l+'%;top:'+t+'%;animation-delay:'+d+'s'+(sz?';font-size:'+sz+'px':'')+'">'+e+'</span>';
  if(win){ f+=at("✨","twk",30,14,0)+at("✨","twk",64,10,.4)+at("💖","pop",62,22,.3)+at("⭐","twk",28,40,.7,30)+at("✨","twk",68,46,.9,30)+at("😍","pop",33,5,.5,34); }
  else { f+=at("💦","drop",58,9,.2,30)+at("💧","drop",61,14,.9,24)+at("😱","pop",30,4,.3,40)+at("❗","pop",22,22,.5,40)+at("💦","drop",38,13,.6,26)+at("😳","pop",68,24,.8,30); }
  F.innerHTML=f;
}
const WEAR_TXT={tshirt:"a T-shirt",suit:"a suit",dress:"a dress",jeans:"jeans",heels:"high heels",pants:"pants",leather:"leather shoes",shirt:"a shirt",belt:"a belt",tie:"a tie",jacket:"a jacket",sweater:"a sweater",boots:"boots",blouse:"a blouse",sunglasses:"sunglasses",skirt:"a skirt",tanktop:"a tank top",shorts:"shorts",sandals:"sandals",sneakers:"sneakers"};
const PLACE={1:"on a cold, windy basketball court",2:"at a hot, sunny beach",3:"on a rocky mountain trail",4:"in a hot gym",5:"in a running race",6:"at a birthday party",7:"at a wedding",8:"at a job interview",9:"at a dinner party at night",10:"on team photo day"};
const CROWD={1:"The whole team stares!",2:"The beach goes quiet!",3:"The hikers gasp!",4:"The coach drops his whistle!",5:"The runners stop and stare!",6:"The party guests gasp!",7:"The wedding guests gasp!",8:"Mr. Lee spits out his coffee!",9:"The dinner guests gasp!",10:"The whole team stares!"};
function listTxt(a){ return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1]; }
function cap(s){ return s.charAt(0).toUpperCase()+s.slice(1); }
function reason(r,wrong){
  const has=a=>wrong.find(w=>a.includes(w)); let x;
  if(r.id===3&&has(["sandals","heels"])) return "Ouch! Sharp rocks! She trips on the trail!";
  if([1,3].includes(r.id)&&(x=has(["tanktop","shorts","sandals","skirt","dress"]))) return "Brrr! "+cap(WEAR_TXT[x])+" in the cold? She is freezing!";
  if([2,4,5].includes(r.id)&&(x=has(["sweater","jacket","jeans","boots","pants","suit"]))) return "So hot! "+cap(WEAR_TXT[x])+"? She is melting!";
  if([1,3,4,5].includes(r.id)&&(x=has(["heels","leather"]))) return "She can't run or jump in "+WEAR_TXT[x]+"! Oops, she slips!";
  if(r.id===9&&has(["sunglasses"])) return "Sunglasses at night? She can't see! Oh no, the spaghetti!";
  if([6,7,8,9,10].includes(r.id)&&(x=has(["tshirt","shorts","tanktop","sneakers","sandals"]))) return cap(WEAR_TXT[x])+"? That's too sporty for this!";
  if(r.id===6&&(x=has(["suit","tie","leather"]))) return cap(WEAR_TXT[x])+" at a party? Too serious!";
  if([7,8,10].includes(r.id)&&has(["sunglasses"])) return "Sunglasses indoors? Everyone looks confused!";
  if([8].includes(r.id)&&(x=has(["jeans","boots","dress","skirt","sweater","jacket"]))) return cap(WEAR_TXT[x])+"? That's not interview clothes!";
  if(r.id===10&&wrong.length) return "Everyone else wears a shirt and a tie!";
  return "";
}
function failText(r,missed,wrong){
  const L=[]; const vis=outfitLayers();
  if(wrong.length) L.push(cap(listTxt(wrong.map(w=>WEAR_TXT[w])))+" "+PLACE[r.id]+"? "+CROWD[r.id]);
  const rs=reason(r,wrong); if(rs) L.push(rs);
  if(vis.top===DEF.top&&vis.bottom===DEF.bottom) L.push(wrong.length?"And she is still in her comfy home clothes!":"She is still in her comfy home clothes "+PLACE[r.id]+"! "+CROWD[r.id]);
  if(missed.length) L.push("She forgot "+listTxt(missed.map(m=>WEAR_TXT[m]))+".");
  return L.join("\n");
}
function sItem(id,miss){ return '<div class="sItem'+(miss?' miss':'')+'" data-id="'+id+'"><img src="'+A('img/it_'+id+'.webp')+'" alt="">'+IT[id].en+'</div>'; }
$("#btnNext").onclick=()=>{ playFx("sfx/sfx_pop_1.mp3"); if(voiceA) voiceA.pause(); bgmVol(BGV);
  $("#resultOv").classList.remove("show"); $("#confetti").innerHTML=""; ri++; if(ri<order.length) startRound(); else end(); };

function confetti(){ const c=$("#confetti"); c.innerHTML=""; const col=["#ff5fa2","#ffd400","#3aa8ff","#5ee08a","#b56bff","#ff8a00"];
  for(let i=0;i<70;i++){ const p=document.createElement("i"); p.style.left=Math.random()*100+"%"; p.style.background=col[i%col.length];
    p.style.animationDuration=(1.6+Math.random()*1.8)+"s"; p.style.animationDelay=(Math.random()*.6)+"s";
    p.style.transform="rotate("+(Math.random()*360)+"deg)"; c.appendChild(p);} }

function end(){
  show("#sEnd"); $("#endName").textContent="🎉 "+name;
  $("#endScore").textContent=score;
  const overall=score>=9?3:score>=6?2:score>=3?1:0;
  $("#endStars").innerHTML=[0,1,2].map(i=>'<span class="'+(i<overall?'':'off')+'">★</span>').join("");
  $("#endMsg").textContent=["Keep practicing! You can do it!","Good try! Review the words below.","Great job! Almost perfect!","Fashion star! Perfect listening!"][overall];
  if(overall>=2){ playFx("sfx/sfx_crowd_cheer.mp3",.6); playFx("sfx/sfx_yay_1.mp3",.8); }
  const miss={}, wrong={};
  history.forEach(h=>{ if(!h.win){ h.missed.forEach(m=>miss[m]=1); h.wrong.forEach(w=>wrong[w]=1); } });
  Object.keys(miss).forEach(k=>delete wrong[k]);
  const rows=Object.keys(miss).map(id=>row(id,"You missed this")).concat(Object.keys(wrong).map(id=>row(id,"Wrong pick")));
  $("#reviewTitle").textContent=rows.length?"Words to review":"No mistakes! 🌟";
  $("#reviewList").innerHTML=rows.join("");
  $("#allList").innerHTML=Object.keys(IT).map(id=>'<div class="aw"><img src="'+A('img/it_'+id+'.webp')+'" alt="">'+IT[id].en+'<small>'+IT[id].zh+'</small><button data-id="'+id+'">🔊</button></div>').join("");
  document.querySelectorAll("#sEnd button[data-id]").forEach(b=>b.onclick=()=>word(b.dataset.id));
  $("#sEnd").scrollTop=0;
}
function row(id,tag){ return '<div class="rvRow"><img src="'+A('img/it_'+id+'.webp')+'" alt=""><div class="w"><b>'+IT[id].en+'</b><span>'+IT[id].zh+'</span><div class="tag">'+tag+'</div></div><button data-id="'+id+'">🔊</button></div>'; }
$("#btnAgain").onclick=()=>{ playFx("sfx/sfx_pop_1.mp3"); startGame(); };

/* ---------- camera ---------- */
function camSafe(){
  const listen=$("#listenBar").getBoundingClientRect();
  const camBar=$("#camBar").getBoundingClientRect();
  const mobile=window.innerWidth<900;
  let bot=camBar.top-8;
  if(mobile){
    const chips=$("#wornChips").getBoundingClientRect();
    if(chips.height>2) bot=Math.min(bot, chips.top-4);
  }
  return {top:listen.bottom+8, bot:Math.max(listen.bottom+80, bot)};
}
function camNatural(){
  const r=$("#charCanvas").getBoundingClientRect();
  const z=cam.z||1;
  const natW=r.width/z, natH=r.height/z;
  const cx=r.left+r.width/2-cam.x;
  const cy=r.top+r.height/2-cam.y;
  return {left:cx-natW/2, right:cx+natW/2, top:cy-natH/2, bottom:cy+natH/2, width:natW, height:natH};
}
function camTarget(mode){
  const c=camNatural();
  const safe=camSafe();
  const charH=Math.max(1,c.height);
  const charCy=(c.top+c.bottom)/2;
  const safeH=Math.max(80, safe.bot-safe.top);
  const safeCy=(safe.top+safe.bot)/2;
  const maxZ=Math.min(1.34, (safeH-4)/charH);
  const fullZ=Math.min(1, (safeH-6)/charH) * (window.innerWidth<900 ? 0.80 : 0.90);
  const fitZ=Math.max(fullZ*1.18, maxZ);
  const place=(z, focusV, anchor)=>{
    const focusY=c.top+charH*focusV;
    const scaled=charCy+(focusY-charCy)*z;
    return {z, x:0, y:anchor-scaled};
  };
  if(mode==="fit") return place(fitZ, 0.50, safeCy);
  if(mode==="upper"){
    const z=Math.min(1.9, Math.max(fitZ*1.18, safeH/(charH*0.46)));
    return place(z, 0.16, safe.top+safeH*0.28);
  }
  if(mode==="lower"){
    const z=Math.min(1.78, Math.max(fitZ*1.16, safeH/(charH*0.50)));
    return place(z, 0.78, safe.bot-safeH*0.28);
  }
  if(mode==="shoes"){
    const z=Math.min(2.2, Math.max(fitZ*1.28, safeH/(charH*0.34)));
    return place(z, 0.945, safe.bot-safeH*0.16);
  }
  return place(fullZ, 0.50, safeCy);
}
function setCam(mode, instant){
  camMode=CAM_MODES.includes(mode)?mode:"full";
  const t=camTarget(camMode);
  cam.tz=t.z; cam.tx=t.x; cam.ty=t.y;
  document.querySelectorAll("#camBar button").forEach(b=>b.classList.toggle("on", b.dataset.cam===camMode));
  $("#sGame").classList.toggle("zoneCam", camMode==="upper"||camMode==="lower"||camMode==="shoes");
  if(instant){ cam.z=cam.tz; cam.x=cam.tx; cam.y=cam.ty; applyCam(); }
  else if(!camRaf) camTick();
}
function applyCam(){
  const wrap=$("#charWrap");
  wrap.style.transformOrigin="50% 50%";
  wrap.style.transform="translate("+cam.x+"px,"+cam.y+"px) scale("+cam.z+")";
  const stage=$("#camStage");
  stage.style.transform="";
}
function camTick(){
  cam.z+=(cam.tz-cam.z)*0.16; cam.x+=(cam.tx-cam.x)*0.16; cam.y+=(cam.ty-cam.y)*0.16;
  applyCam();
  if(Math.abs(cam.tz-cam.z)>0.002 || Math.abs(cam.tx-cam.x)>0.4 || Math.abs(cam.ty-cam.y)>0.4) camRaf=requestAnimationFrame(camTick);
  else { cam.z=cam.tz; cam.x=cam.tx; cam.y=cam.ty; applyCam(); camRaf=0; }
}
$("#camBar").onclick=e=>{ const b=e.target.closest("button"); if(!b) return; setCam(b.dataset.cam); playFx("sfx/sfx_pop_1.mp3",.3); };

/* ---------- look / cue ---------- */
function bindLook(){
  if(lookBound) return; lookBound=true;
  const stage=$("#stage");
  stage.addEventListener("pointermove",e=>{
    if(!window.U6Rig) return;
    const r=$("#charWrap").getBoundingClientRect();
    const nx=((e.clientX-(r.left+r.width/2))/(r.width*0.9));
    const ny=((e.clientY-(r.top+r.height*0.18))/(r.height*0.7));
    window.U6Rig.setLook(nx, ny);
    if(!drag) hoverCue(e);
  });
}
function cue(text,x,y){
  const el=$("#cueBadge");
  if(!text){ el.hidden=true; return; }
  el.hidden=false; el.textContent=text;
  const st=$("#stage").getBoundingClientRect();
  el.style.left=(x-st.left+14)+"px"; el.style.top=(y-st.top+16)+"px";
}
function wornAt(x,y){
  if(!window.U6Rig) return null;
  const hit=window.U6Rig.hitTest(x,y,L=>L.pick);
  if(hit) return hit.id;
  const body=window.U6Rig.hitTest(x,y);
  if(!body) return null;
  const r=$("#charCanvas").getBoundingClientRect();
  const v=(y-r.top)/Math.max(1,r.height);
  const has=id=>picks.includes(id);
  if(v<0.18 && has("sunglasses")) return "sunglasses";
  if(v<0.50){
    return picks.find(id=>["jacket","tie","shirt","blouse","sweater","tshirt","tanktop","dress","suit"].includes(id)) || null;
  }
  if(v<0.88){
    return picks.find(id=>["belt","jeans","pants","shorts","skirt","dress","suit"].includes(id)) || null;
  }
  return picks.find(id=>IT[id].slot==="shoes") || null;
}
function hoverCue(e){
  if(!dressingOpen()){ cue(); return; }
  if(wornAt(e.clientX,e.clientY)) cue("DRAG", e.clientX, e.clientY);
  else cue();
}

/* ---------- floating items ---------- */
function clearFloats(){ floats.forEach(f=>f.el.remove()); floats=[]; }
function removeFloat(id){ const i=floats.findIndex(f=>f.id===id); if(i>=0){ floats[i].el.remove(); floats.splice(i,1); } }
function spawnFloat(id,x,y){
  removeFloat(id);
  const st=$("#stage").getBoundingClientRect();
  const el=document.createElement("div"); el.className="floatItem"; el.dataset.id=id;
  el.innerHTML='<img src="'+A("img/it_"+id+".webp")+'" alt="'+IT[id].en+'">';
  const lx=Math.max(50, Math.min(st.width-50, x-st.left));
  const ly=Math.max(80, Math.min(st.height-70, y-st.top));
  el.style.left=lx+"px"; el.style.top=ly+"px";
  $("#floatLayer").appendChild(el);
  const rec={id, el, x:lx, y:ly};
  floats.push(rec);
  bindFloat(rec);
  return rec;
}
function bindFloat(rec){
  rec.el.addEventListener("pointerdown",e=>{
    if(!dressingOpen()) return;
    e.preventDefault(); e.stopPropagation();
    startDrag({kind:"float", id:rec.id, x:e.clientX, y:e.clientY, pid:e.pointerId, moved:false, rec});
  });
}

/* ---------- drag / tap ---------- */
function bindCard(card,id){
  card.addEventListener("pointerdown",e=>{
    if(!dressingOpen()) return;
    if(e.button && e.button!==0) return;
    startDrag({kind:"card", id, card, x:e.clientX, y:e.clientY, pid:e.pointerId, moved:false});
  });
}
$("#charCanvas").addEventListener("pointerdown",e=>{
  if(!dressingOpen() || !window.U6Rig) return;
  const id=wornAt(e.clientX,e.clientY);
  if(!id) return;
  e.preventDefault();
  startDrag({kind:"off", id, x:e.clientX, y:e.clientY, pid:e.pointerId, moved:false});
});

function startDrag(d){
  drag=d;
  document.body.classList.add("draggingBody");
  window.addEventListener("pointermove",onDragMove);
  window.addEventListener("pointerup",onDragUp);
  window.addEventListener("pointercancel",onDragUp);
}
function onDragMove(e){
  if(!drag || (drag.pid!=null && e.pointerId!==drag.pid)) return;
  const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  if(!drag.moved && Math.hypot(dx,dy)>8){
    drag.moved=true;
    if(drag.kind==="off"){
      unequip(drag.id); syncCards(); renderWorn(); updateBars(false);
      drag.rec=spawnFloat(drag.id, e.clientX, e.clientY);
      drag.kind="float";
    }
    if(drag.kind==="card" || drag.kind==="float"){
      if(drag.kind==="card"){ drag.rec=spawnFloat(drag.id, e.clientX, e.clientY); }
      drag.rec.el.classList.add("drag");
      $("#dropGlow").classList.add("on");
    }
  }
  if(drag.moved && drag.rec){
    const st=$("#stage").getBoundingClientRect();
    drag.rec.el.style.left=(e.clientX-st.left)+"px";
    drag.rec.el.style.top=(e.clientY-st.top)+"px";
    cue("DRAG", e.clientX, e.clientY);
    const over=overCharacter(e.clientX,e.clientY);
    $("#dropGlow").classList.toggle("on", over);
  }
}
function onDragUp(e){
  if(!drag) return;
  window.removeEventListener("pointermove",onDragMove);
  window.removeEventListener("pointerup",onDragUp);
  window.removeEventListener("pointercancel",onDragUp);
  document.body.classList.remove("draggingBody");
  $("#dropGlow").classList.remove("on");
  const d=drag; drag=null;
  const x=e.clientX, y=e.clientY;
  if(!d.moved){
    cue();
    if(d.kind==="card") toggle(d.id, d.card);
    else if(d.kind==="off"){ word(d.id); unequip(d.id); syncCards(); renderWorn(); updateBars(false); fabricFx(); }
    else if(d.kind==="float"){ snapOn(d.id, d.rec); }
    return;
  }
  cue("RELEASE", x, y);
  setTimeout(()=>cue(), 420);
  if(d.rec) d.rec.el.classList.remove("drag");
  if(overCharacter(x,y)) snapOn(d.id, d.rec);
  else {
    // dropped away: leave floating nearby, stay unequipped
    if(d.kind==="card" && picks.includes(d.id)){ /* already worn via earlier tap? no */ }
    if(picks.includes(d.id)){ unequip(d.id); syncCards(); renderWorn(); updateBars(false); }
    if(!d.rec) spawnFloat(d.id, x, y);
    fabricFx();
  }
}
function overCharacter(x,y){
  if(window.U6Rig && window.U6Rig.hitTest(x,y)) return true;
  const r=$("#charCanvas").getBoundingClientRect();
  const nx=(x-r.left)/Math.max(1,r.width), ny=(y-r.top)/Math.max(1,r.height);
  return nx>0.22 && nx<0.78 && ny>0.04 && ny<0.98;
}
function snapOn(id, rec){
  word(id); fabricFx();
  applySlot(id); removeFloat(id);
  syncCards(); renderWorn(); updateBars(false);
  if(window.U6Rig) window.U6Rig.react("equip");
  sparkleAt(id);
  if(rec && rec.el && rec.el.parentNode){ rec.el.classList.add("snap"); setTimeout(()=>rec.el.remove(),420); }
}

window.__wear=function(a){ picks=a.slice(); floats.forEach(f=>f.el.remove()); floats=[]; syncCards(); renderWorn(); updateBars(false); };
window.__cam=setCam;
window.__picks=()=>picks.slice();
window.__dressReady=()=>dressingOpen() && rigReady;
function shuffle(a){ for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
document.addEventListener("visibilitychange",()=>{ if(document.hidden) bgm.pause(); else if(!muted && !$("#sTitle").classList.contains("active")) bgm.play().catch(()=>{}); });
window.addEventListener("resize",()=>{ if($("#sGame").classList.contains("active")) setCam(camMode,true); else applyCam(); });
})();
