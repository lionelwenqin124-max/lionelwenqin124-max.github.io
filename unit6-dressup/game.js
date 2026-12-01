(function(){
"use strict";
const $=s=>document.querySelector(s);
const IT=window.ITEMS, RD=window.ROUNDS;
const A=p=>(window.U6A&&window.U6A[p])||p;
const LZ={shoes:1,bottom:2,top:3,full:4,belt:5,tie:6,outer:7,glasses:8}; // paint order
const LSLOT=id=>({jacket:"outer",sunglasses:"glasses"})[id]||IT[id].slot;
const DEF={top:"deftop",bottom:"defbottom",shoes:"defshoes"};
const SPK=window.U6_SPK||{};
const STYLE={dress:.95,heels:.9,suit:.85,blouse:.85,skirt:.8,sunglasses:.9,jacket:.8,boots:.75,belt:.7,tie:.65,shirt:.65,jeans:.7,leather:.7,sweater:.6,pants:.55,tshirt:.5,tanktop:.55,shorts:.5,sandals:.55,sneakers:.6};
const COMFY={sneakers:.95,sandals:.85,tshirt:.9,shorts:.9,tanktop:.9,sweater:.8,jeans:.65,pants:.7,jacket:.75,boots:.65,blouse:.6,skirt:.6,dress:.55,shirt:.55,heels:.2,leather:.4,suit:.35,tie:.3,belt:.5,sunglasses:.7};
const CALLER={coach:{"Coach Wang":"🧢","Mr. Lee":"👔"},friend:{"Mia":"💁‍♀️"}};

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

/* ---------- state ---------- */
let name="", order=[], ri=0, picks=[], hinted=false, score=0, stars=0, history=[], listened=false, lastBar=[0,0,0];

function show(id){ document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active")); $(id).classList.add("active"); }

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
function ready(){ toBlobs(); initBgm(); preload();
  document.querySelector(".baseImg").src=A("img/base.webp");
  document.querySelector(".titleBg").style.backgroundImage="url("+A("img/title.webp")+")";
  const btn=$("#btnPlay"); btn.disabled=false; btn.textContent="▶ PLAY"; btn.classList.add("pulse"); }
loadPacks();

$("#btnPlay").onclick=()=>{ startBgm(); playFx("sfx/sfx_pop_1.mp3"); show("#sName"); setTimeout(()=>$("#nameInput").focus(),300); };
$("#btnStart").onclick=()=>{ name=$("#nameInput").value.trim()||"Player"; playFx("sfx/sfx_pop_1.mp3"); startGame(); };
$("#nameInput").addEventListener("keydown",e=>{ if(e.key==="Enter") $("#btnStart").click(); });

function startGame(){ webAudio(); BGV=.035; bgmVol(BGV); order=RD.slice(); ri=0; score=0; stars=0; history=[]; $("#scoreNum").textContent=0; show("#sGame"); startRound(); }

function startRound(){
  const r=order[ri]; picks=[]; hinted=false; listened=false; lastBar=[0,0,0];
  $("#stageBg").style.backgroundImage="url("+A("img/bg"+r.id+".webp")+")";
  $("#roundTag").textContent=(ri+1)+"/"+order.length;
  $("#eventTag").textContent=r.icon+" "+r.event;
  $("#hintBox").classList.remove("show"); $("#hintBox").textContent=r.text;
  renderGrid(r); renderWorn(); updateBars(true);
  // listen overlay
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
    const c=document.createElement("button"); c.className="card"; c.dataset.id=id;
    c.innerHTML='<span class="spk">🔈</span><img src="'+A('img/it_'+id+'.webp')+'" alt=""><div class="lbl">'+IT[id].en+'</div>';
    c.onclick=()=>toggle(id,c); g.appendChild(c);
  });
}
function toggle(id,card){
  word(id); playFx("sfx/sfx_pop_1.mp3",.55);
  card.classList.remove("wiggle"); void card.offsetWidth; card.classList.add("wiggle");
  const i=picks.indexOf(id);
  if(i>=0){ picks.splice(i,1); }
  else {
    const s=IT[id].slot;
    picks=picks.filter(p=>{ const ps=IT[p].slot;
      if(ps===s) return false;
      if(s==="full" && (ps==="top"||ps==="bottom")) return false;
      if((s==="top"||s==="bottom") && ps==="full") return false;
      return true; });
    picks.push(id);
    const ch=$("#char"); ch.classList.remove("bounce"); void ch.offsetWidth; ch.classList.add("bounce");
  }
  document.querySelectorAll(".card").forEach(c=>c.classList.toggle("on",picks.includes(c.dataset.id)));
  renderWorn(); updateBars(false);
}
function renderWorn(){
  const L=$("#wornLayer"); const vis={};
  picks.forEach(id=>{ vis[LSLOT(id)]=id; });
  if(!vis.full){ if(!vis.top) vis.top=DEF.top; if(!vis.bottom) vis.bottom=DEF.bottom; }
  if(!vis.shoes) vis.shoes=DEF.shoes;
  const want=new Set(Object.values(vis));
  L.querySelectorAll(".wl").forEach(w=>{ if(!want.has(w.dataset.id)) w.remove(); });
  Object.entries(vis).forEach(([s,id])=>{ if(L.querySelector('.wl[data-id="'+id+'"]')) return;
    const im=document.createElement("img"); im.className="wl"; im.dataset.id=id; im.alt="";
    im.style.zIndex=LZ[s]; im.src=A("img/wear_"+id+".webp"); L.appendChild(im);
    if(IT[id]) sparkle(id); });
  $("#wornChips").innerHTML=picks.map(id=>"<span>"+IT[id].en+"</span>").join("");
  $("#btnGo").disabled=picks.length===0; $("#btnGo").classList.toggle("ready",picks.length>=order[ri].correct.length);
}
function sparkle(id){ const p=SPK[id]; if(!p) return; const L=$("#wornLayer");
  const b=document.createElement("div"); b.className="spk"; b.style.left=p[0]+"%"; b.style.top=p[1]+"%";
  let h=""; for(let i=0;i<9;i++){ const a=i/9*6.283+Math.random()*.5, r=26+Math.random()*30;
    h+='<i style="--dx:'+(Math.cos(a)*r).toFixed(0)+'px;--dy:'+(Math.sin(a)*r).toFixed(0)+'px;animation-delay:'+(Math.random()*.12).toFixed(2)+'s">'+(i%3?"✦":"✧")+'</i>'; }
  b.innerHTML='<b></b>'+h; L.appendChild(b); setTimeout(()=>b.remove(),900); }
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
  const ch=$("#char"); ch.classList.remove("spin"); void ch.offsetWidth; ch.classList.add("spin");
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
  } else {
    $("#resTitle").textContent="OH NO!";
    $("#resText").textContent=failText(r,missed,wrong);
    $("#should").innerHTML='<div class="shouldLbl">She SHOULD wear: (tap to hear)</div>'+r.correct.map(id=>sItem(id,missed.includes(id))).join("");
    card.classList.add("fail","shake");
    playFx("sfx/sfx_fail_trombone.mp3",.75); setTimeout(()=>playFx("sfx/sfx_fail_cry_final.mp3",1),700);
    setTimeout(()=>{ const s=$("#sGame"); s.classList.remove("shakeAll"); },800);
  }
  $("#transcript").innerHTML="🎧 <i>"+r.who+":</i> "+r.text;
  $("#should").querySelectorAll(".sItem").forEach(el=>el.onclick=()=>word(el.dataset.id));
  $("#resultOv").classList.add("show"); $("#stamp").classList.add("go");
  $("#btnNext").textContent=(ri+1<order.length)?"NEXT ▶":"RESULTS 🏆";
}
/* ---------- outcome picture: her, wearing exactly the picks ---------- */
function outfitLayers(){ const vis={}; picks.forEach(id=>{ vis[LSLOT(id)]=id; });
  if(!vis.full){ if(!vis.top) vis.top=DEF.top; if(!vis.bottom) vis.bottom=DEF.bottom; }
  if(!vis.shoes) vis.shoes=DEF.shoes; return vis; }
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

window.__wear=function(a){picks=a.slice();renderWorn();};
function shuffle(a){ for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
document.addEventListener("visibilitychange",()=>{ if(document.hidden) bgm.pause(); else if(!muted && !$("#sTitle").classList.contains("active")) bgm.play().catch(()=>{}); });
})();
