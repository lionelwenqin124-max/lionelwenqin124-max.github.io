(function(){
"use strict";
var G=window.GAME, C=G.content, CAST=G.cast, API=G.api;
var $=function(id){return document.getElementById(id)};
var CH=C.chapters, TOTALQ=CH.reduce(function(a,c){return a+c.qs.length},0);
var MAP=[["Gym","🏋️"],["?","a"],["Chinese Diner","🥟"],["Bank","🏦"],["?","b"],["?","c"],["Park","🌳"],["?","d"],["MRT Station","🚇"],["Hospital","🏥"],["Police Station","🚓"],["?","e"],["Bookstore","📚"],["?","f"],["Movie Theater","🎬"]];
var SETDIR={transport:"i",places:"i",menu:"i",clothes:"i"};
var me={sid:"",name:""}, P=null, saveT=null;
var cur={ch:0,qi:0,correct:0,missed:[],answered:false,replays:2,sel:[]};
var aV=$("aVoice"), aB=$("aBgm"), sfx={};
var VOICE_RATE=0.8; function slowVoice(){aV.defaultPlaybackRate=VOICE_RATE;aV.playbackRate=VOICE_RATE;aV.preservesPitch=true;aV.webkitPreservesPitch=true;aV.mozPreservesPitch=true}
slowVoice();aV.addEventListener("loadstart",slowVoice);aV.addEventListener("play",slowVoice);aV.addEventListener("playing",slowVoice);
["tap","correct","wrong","heart","whoosh"].forEach(function(n){var a=new Audio("audio/sfx/"+n+".mp3");a.preload="auto";sfx[n]=a});
function play(n){var a=sfx[n];if(!a)return;try{a.currentTime=0;a.play().catch(function(){})}catch(e){}}
var unlocked=false;
function unlock(){if(unlocked)return;unlocked=true;Object.keys(sfx).forEach(function(k){var a=sfx[k];a.muted=true;a.play().then(function(){a.pause();a.muted=false;a.currentTime=0}).catch(function(){a.muted=false})});aV.muted=true;aV.src="audio/sfx/tap.mp3";aV.play().then(function(){aV.pause();aV.muted=false}).catch(function(){aV.muted=false});}
function show(id){Array.prototype.forEach.call(document.querySelectorAll(".screen"),function(s){s.classList.toggle("on",s.id===id)})}
function partner(){return CAST.filter(function(c){return c.id===P.partner})[0]}
function voiceName(){return partner().gender==="girl"?"iris":"orion"}
function say(id,cb){aV.onended=null;aV.src="audio/voice/"+voiceName()+"_"+id+".mp3";slowVoice();aV.currentTime=0;var p=aV.play();slowVoice();if(p&&p.then)p.then(slowVoice).catch(function(){});else if(p)p.catch(function(){});aV.onended=function(){aV.onended=null;cb&&cb()};}
/* music */
var musicOn=localStorage.getItem("ld_music")!=="0";
function setMusic(){aB.volume=0.32;aB.muted=!musicOn;$("btnMusic").classList.toggle("off",!musicOn);if(musicOn&&aB.paused){var p=aB.play();if(p)p.catch(function(){})}}
$("btnMusic").onclick=function(){musicOn=!musicOn;localStorage.setItem("ld_music",musicOn?"1":"0");setMusic();play("tap")};
/* save */
function blank(){return {v:1,gender:"girl",partner:"g1",style:"casual",done:{},hearts:50,missed:{},updated:0}}
function lkey(){return "ld_prog_"+me.sid}
function saveNow(){P.updated=Date.now();localStorage.setItem(lkey(),JSON.stringify(P));localStorage.setItem("ld_last",JSON.stringify(me));clearTimeout(saveT);saveT=setTimeout(function(){fetch(API+"/api/save",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sid:me.sid,name:me.name,data:P})}).catch(function(){})},300)}
function cleanSid(s){return String(s||"").trim().toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,20)}
function load(cb){var local=null;try{local=JSON.parse(localStorage.getItem(lkey())||"null")}catch(e){}
 var done=false,fin=function(srv){if(done)return;done=true;var p=local;if(srv&&(!p||(srv.updated||0)>(p.updated||0)))p=srv;P=p||blank();cb(!!(srv||local))};
 var ctl=window.AbortController?new AbortController():null;setTimeout(function(){if(ctl)ctl.abort();fin(null)},5000);
 fetch(API+"/api/load?sid="+encodeURIComponent(me.sid),ctl?{signal:ctl.signal}:{}).then(function(r){return r.json()}).then(function(j){fin(j&&j.found?j.data:null)}).catch(function(){fin(null)});}
/* home */
try{var last=JSON.parse(localStorage.getItem("ld_last")||"null");if(last){$("inName").value=last.name||"";$("inSid").value=last.sid||""}}catch(e){}
$("btnStart").onclick=function(){unlock();var n=$("inName").value.trim(),s=cleanSid($("inSid").value);
 if(!n){$("homeMsg").textContent="Please type your name.";return}if(s.length<3){$("homeMsg").textContent="Please type your student number.";return}
 me={sid:s,name:n};$("homeMsg").textContent="Loading…";$("btnStart").disabled=true;play("tap");setMusic();
 load(function(found){$("btnStart").disabled=false;$("homeMsg").textContent="";if(found&&P.partner&&Object.keys(P.done).length){saveNow();openChapters()}else{openCreator()}})};
/* creator */
function openCreator(){show("creator");renderCreator()}
function renderCreator(){var g=P.gender;Array.prototype.forEach.call($("genderSeg").children,function(b){b.classList.toggle("on",b.dataset.g===g)});
 Array.prototype.forEach.call($("styleSeg").children,function(b){b.classList.toggle("on",b.dataset.s===P.style)});
 var list=CAST.filter(function(c){return c.gender===g});if(!list.some(function(c){return c.id===P.partner}))P.partner=list[0].id;
 $("crCards").innerHTML=list.map(function(c){return '<button class="card'+(c.id===P.partner?' on':'')+'" data-id="'+c.id+'" style="background-image:url(media/t/'+c.id+'_'+P.style+'.webp)"><span>'+c.name+'</span></button>'}).join("");
 var c=partner();$("crName").textContent=c.name;$("crProf").innerHTML="<b>"+c.name+", "+c.age+"</b> · "+c.personality+"<br>Likes: "+c.likes;
 var k=c.id+"_"+P.style,a=window._crAV||(window._crAV=new AlphaVideo($("crPrev"),{loop:true}));a.set("media/a/idle_"+k+".mp4","media/c/"+k+".webp");a.play()}
$("genderSeg").onclick=function(e){var b=e.target.closest("button");if(!b)return;P.gender=b.dataset.g;play("tap");renderCreator()};
$("styleSeg").onclick=function(e){var b=e.target.closest("button");if(!b)return;P.style=b.dataset.s;play("tap");renderCreator()};
$("crCards").onclick=function(e){var b=e.target.closest(".card");if(!b)return;P.partner=b.dataset.id;play("tap");renderCreator()};
$("btnDate").onclick=function(){play("heart");if(window._crAV)window._crAV.pause();saveNow();openChapters()};
/* chapters */
function openChapters(){show("chapters");var c=partner();$("chAvatar").style.backgroundImage="url(media/t/"+c.id+"_"+P.style+".webp)";
 $("chTitle").textContent="Christmas week with "+c.name;var tot=0;CH.forEach(function(ch){var d=P.done[ch.id];if(d)tot+=d.c});
 $("chSub").textContent=me.name+" · "+me.sid+" · ♥ "+Math.round(P.hearts)+"%";
 var unlockedUpTo=0;CH.forEach(function(ch,i){if(P.done[ch.id])unlockedUpTo=Math.max(unlockedUpTo,i+1)});
 $("chList").innerHTML=CH.map(function(ch,i){var d=P.done[ch.id],lock=i>unlockedUpTo;return '<button class="ch'+(lock?' locked':'')+'" data-i="'+i+'"'+(lock?' disabled':'')+'><div class="thumb" style="background-image:url(media/bg/'+ch.bg+'.webp)"></div><div><div class="u">'+(i===CH.length-1?'Finale':'Chapter '+(i+1))+' · '+ch.unit+'</div><div class="t">'+ch.title+'</div><div class="s">'+ch.sub+'</div></div><div class="st">'+(d?('★ '+d.c+'/'+d.t):(lock?'🔒':'▶'))+'</div></button>'}).join("");
 $("btnReview").style.display=Object.keys(P.missed).length?"":"none";setMusic()}
$("chList").onclick=function(e){var b=e.target.closest(".ch");if(!b||b.disabled)return;play("tap");startChapter(+b.dataset.i)};
$("btnChange").onclick=function(){play("tap");openCreator()};
$("btnReview").onclick=function(){play("tap");showReview()};
/* play */
var vI=new AlphaVideo($("pIdle"),{loop:true}),R={ok:new AlphaVideo($("pR1")),no:new AlphaVideo($("pR3"))};
var POSES={ok:["happy","impressed","r1","r2","r3","r4","r5","r6"],no:["sad","w1","w2","w3","w4","w5","w6"]},lastPose={},nextPose={};
function prepPose(t){var c=partner(),k=c.id+"_"+P.style,a=POSES[t].filter(function(x){return x!==lastPose[t]}),n=a[Math.floor(Math.random()*a.length)];nextPose[t]=n;var v=R[t];v.set("media/a/"+n+"_"+k+".mp4",null);v.pause();v.wrap.classList.remove("show")}
function setPartnerMedia(){var c=partner(),k=c.id+"_"+P.style;vI.set("media/a/idle_"+k+".mp4","media/c/"+k+".webp");vI.wrap.classList.remove("hid");vI.play();
 lastPose={};prepPose("ok");prepPose("no")}
function react(n){var v=R[n];if(!v)return;Object.keys(R).forEach(function(m){if(m!==n){R[m].pause();R[m].wrap.classList.remove("show")}});lastPose[n]=nextPose[n];var done=function(){v.v.onended=null;v.wrap.classList.remove("show");vI.wrap.classList.remove("hid");setTimeout(function(){if(!v.wrap.classList.contains("show"))prepPose(n)},350)};v.v.onended=done;v.drawn=false;var p=v.restart();if(p&&p.then)p.then(function(){var w=function(){if(v.drawn){v.wrap.classList.add("show");vI.wrap.classList.add("hid")}else if(!v.v.paused&&!v.v.ended)requestAnimationFrame(w)};w()}).catch(done)}
function resVid(kind,k){if(window._resAV)window._resAV.destroy();var a=window._resAV=new AlphaVideo($("resAv"));a.set("media/a/"+kind+"_"+k+".mp4","media/c/"+k+".webp");a.v.onended=function(){a.v.onended=null;a.v.loop=true;a.set("media/a/idle_"+k+".mp4","media/c/"+k+".webp");a.play()};a.play()}
function hearts(){$("meterFill").style.width=Math.max(4,Math.min(100,P.hearts))+"%"}
function floatHearts(n){var f=$("floaters");for(var i=0;i<n;i++){(function(i){setTimeout(function(){var d=document.createElement("div");d.className="fl";d.textContent=n>2?"♥":"💔";if(n<=2)d.textContent="💔";if(n>2)d.textContent="♥";d.style.left=(30+Math.random()*40)+"%";d.style.top=(30+Math.random()*20)+"%";f.appendChild(d);setTimeout(function(){d.remove()},1500)},i*120)})(i)}}
function startChapter(i){cur={ch:i,qi:-1,correct:0,missed:[],answered:false,replays:2,sel:[]};var ch=CH[i];show("play");$("playBg").style.backgroundImage="url(media/bg/"+ch.bg+".webp)";setPartnerMedia();hearts();setMusic();
 $("hudTitle").textContent=(i===CH.length-1?"Finale":"Ch."+(i+1))+" · "+ch.title;$("hudQ").textContent="0/"+ch.qs.length;
 $("who").textContent=partner().name+":";$("caption").textContent=ch.intro;$("caption").className="";$("task").innerHTML="";$("fb").textContent="";$("btnReplay").style.visibility="hidden";
 $("btnNext").textContent="Let's go ▶";$("btnNext").classList.add("show");play("whoosh");setTimeout(function(){say("intro_"+ch.id)},350)}
function nextQ(){var ch=CH[cur.ch];cur.qi++;if(cur.qi>=ch.qs.length)return endChapter();var q=ch.qs[cur.qi];cur.answered=false;cur.replays=2;cur.sel=[];
 $("hudQ").textContent=(cur.qi+1)+"/"+ch.qs.length;$("caption").textContent="🎧 Listen carefully…";$("caption").className="hidden";$("fb").textContent="";$("fb").className="fb";
 $("btnNext").classList.remove("show");$("btnNext").textContent="Next ▶";$("btnReplay").style.visibility="visible";$("repLeft").textContent="×"+cur.replays;$("btnReplay").disabled=false;
 renderTask(q);say(q.id)}
$("btnNext").onclick=function(){play("tap");nextQ()};
$("btnReplay").onclick=function(){if(cur.replays<=0)return;var q=CH[cur.ch].qs[cur.qi];cur.replays--;$("repLeft").textContent="×"+cur.replays;if(cur.replays<=0){$("btnReplay").disabled=true;if(!cur.answered){$("caption").textContent=q.say;$("caption").className=""}}say(q.id)};
$("btnBack").onclick=function(){play("tap");aV.pause();openChapters()};
function img(set,id){return "media/i/"+id+".webp"}
function renderTask(q){var t=$("task");
 if(q.t==="pick"){var need=q.n||1;var opts=q.opts.slice();shuffle(opts);
  t.innerHTML=(need>1?'<div class="hint">Choose '+need+'</div>':'')+'<div class="opts'+(opts.length>6?' four':'')+'">'+opts.map(function(o){return '<button class="opt" data-o="'+o+'"><img src="'+img(q.set,o)+'" alt=""><span>'+C.labels[o]+'</span></button>'}).join("")+'</div>'+(need>1?'<button class="btn confirm" id="btnConfirm" disabled>Confirm</button>':'');
  t.querySelector(".opts").onclick=function(e){var b=e.target.closest(".opt");if(!b||cur.answered)return;play("tap");var o=b.dataset.o;
   if(need===1){cur.sel=[o];return answer(q)}
   var k=cur.sel.indexOf(o);if(k>=0){cur.sel.splice(k,1);b.classList.remove("sel")}else if(cur.sel.length<need){cur.sel.push(o);b.classList.add("sel")}
   $("btnConfirm").disabled=cur.sel.length!==need};
  if(need>1)$("btnConfirm").onclick=function(){if(cur.sel.length===need)answer(q)}}
 else if(q.t==="reply"){var idx=q.opts.map(function(_,i){return i});shuffle(idx);
  t.innerHTML='<div class="replies">'+idx.map(function(i){return '<button class="reply" data-i="'+i+'">'+q.opts[i]+'</button>'}).join("")+'</div>';
  t.querySelector(".replies").onclick=function(e){var b=e.target.closest(".reply");if(!b||cur.answered)return;play("tap");cur.sel=[+b.dataset.i];answer(q)}}
 else if(q.t==="map"){var h='<div class="map">';MAP.forEach(function(m,i){if(i===5||i===10)h+='<div class="road"><span>'+(i===5?'GREEN ROAD':'MAIN STREET')+'</span></div>';h+=m[0]==="?"?'<button class="bld q" data-b="'+m[1]+'">?</button>':'<div class="bld"><i>'+m[1]+'</i>'+m[0]+'</div>'});h+='</div>';t.innerHTML=h;
  t.querySelector(".map").onclick=function(e){var b=e.target.closest(".bld.q");if(!b||cur.answered)return;play("tap");cur.sel=[b.dataset.b];answer(q)}}}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=a[i];a[i]=a[j];a[j]=x}return a}
function answer(q){cur.answered=true;var ok;
 if(q.t==="pick"){ok=cur.sel.every(function(s){return q.a.indexOf(s)>=0})&&cur.sel.length===(q.n||1);
  Array.prototype.forEach.call($("task").querySelectorAll(".opt"),function(b){var o=b.dataset.o;if(q.a.indexOf(o)>=0&&(ok?cur.sel.indexOf(o)>=0:true))b.classList.add("right");else if(cur.sel.indexOf(o)>=0)b.classList.add("wrong")});var bc=$("btnConfirm");if(bc)bc.style.display="none"}
 else if(q.t==="reply"){ok=cur.sel[0]===q.a;Array.prototype.forEach.call($("task").querySelectorAll(".reply"),function(b){var i=+b.dataset.i;if(i===q.a)b.classList.add("right");else if(i===cur.sel[0])b.classList.add("wrong")})}
 else{ok=cur.sel[0]===q.a;Array.prototype.forEach.call($("task").querySelectorAll(".bld.q"),function(b){if(b.dataset.b===q.a){b.classList.add("right");b.textContent="✓"}else if(b.dataset.b===cur.sel[0]){b.classList.add("wrong");b.textContent="✗"}})}
 $("caption").textContent=q.say;$("caption").className="";
 if(ok){cur.correct++;P.hearts=Math.min(100,P.hearts+5);play("correct");setTimeout(function(){play("heart")},250);floatHearts(5);$("fb").textContent="♥ +5";$("fb").className="fb ok";react("ok");delete P.missed[q.id];}
 else{P.hearts=Math.max(0,P.hearts-4);play("wrong");floatHearts(1);$("fb").textContent="♥ −4";$("fb").className="fb no";react("no");cur.missed.push(q.id);P.missed[q.id]=1}
 hearts();aV.pause();setTimeout(function(){say(ok?["yes1","yes2","yes3"][Math.floor(Math.random()*3)]:["no1","no2","no3"][Math.floor(Math.random()*3)])},500);
 $("btnNext").classList.add("show");saveNow()}
function endChapter(){var ch=CH[cur.ch],t=ch.qs.length,prev=P.done[ch.id];P.done[ch.id]={c:cur.correct,t:t,best:Math.max(cur.correct,prev?prev.best||prev.c:0),at:Date.now()};saveNow();
 if(cur.ch===CH.length-1)return showEnding();
 show("result");var c=partner(),k=c.id+"_"+P.style,good=cur.correct/t>=.7;
 $("resCard").innerHTML='<div class="res-av" id="resAv"></div><h2>'+ch.title+'</h2><div class="big">'+cur.correct+' / '+t+'</div><p>♥ '+Math.round(P.hearts)+'% · '+(good?c.name+' is having a great time!':c.name+' wants you to listen more carefully.')+'</p>'+missList(cur.missed)+'<div class="res-btns"><button class="btn ghost" id="rRetry">Try again</button><button class="btn" id="rNext">Next chapter ▶</button></div><div class="res-btns"><button class="btn ghost small" id="rMenu">Chapters</button></div>';
 resVid(good?"happy":"sad",k);bindMiss();$("rRetry").onclick=function(){play("tap");startChapter(cur.ch)};$("rNext").onclick=function(){play("tap");startChapter(cur.ch+1)};$("rMenu").onclick=function(){play("tap");openChapters()};
 setTimeout(function(){say(good?"yes2":"no2")},400)}
function qById(id){for(var i=0;i<CH.length;i++)for(var j=0;j<CH[i].qs.length;j++)if(CH[i].qs[j].id===id)return CH[i].qs[j]}
function missList(ids){if(!ids.length)return '<p>No missed words. Perfect listening! ✨</p>';return '<h3>Words to review</h3><div class="miss">'+ids.map(function(id){var q=qById(id);return '<div><button data-q="'+id+'">🔊</button><span><b>'+q.key+'</b><br>'+q.say+'</span></div>'}).join("")+'</div>'}
function bindMiss(){Array.prototype.forEach.call(document.querySelectorAll(".miss button"),function(b){b.onclick=function(){say(b.dataset.q)}})}
function showEnding(){var tot=0;CH.forEach(function(ch){var d=P.done[ch.id];if(d)tot+=d.c});var pct=tot/TOTALQ,good=pct>=.7&&P.hearts>=60,c=partner(),k=c.id+"_"+P.style;
 show("result");var missed=Object.keys(P.missed).sort();
 $("resCard").innerHTML='<div class="res-av" id="resAv"></div><h2>'+(good?'A perfect date ♥':'A so-so date…')+'</h2><div class="big">'+tot+' / '+TOTALQ+'</div><p>♥ '+Math.round(P.hearts)+'% · '+CH.map(function(ch,i){var d=P.done[ch.id];return (i===CH.length-1?'Finale':'Ch.'+(i+1))+' '+(d?d.c+'/'+d.t:'–')}).join(' · ')+'</p>'+missList(missed)+'<div class="res-btns"><button class="btn ghost" id="rMenu">Chapters</button><button class="btn" id="rAgain">Play again ♥</button></div>';
 resVid(good?"happy":"sad",k);
 bindMiss();$("rMenu").onclick=function(){play("tap");openChapters()};$("rAgain").onclick=function(){play("tap");startChapter(0)};setTimeout(function(){say(good?"end_good":"end_ok")},500)}
function showReview(){if(window._resAV){window._resAV.destroy();window._resAV=null}show("result");var missed=Object.keys(P.missed).sort();$("resCard").innerHTML='<h2>Review</h2>'+missList(missed)+'<div class="res-btns"><button class="btn" id="rMenu">Back</button></div>';bindMiss();$("rMenu").onclick=function(){play("tap");openChapters()}}
document.addEventListener("visibilitychange",function(){if(document.hidden){aB.pause()}else if(musicOn&&P){var p=aB.play();if(p)p.catch(function(){})}});
window.__dbg={get P(){return P},get me(){return me},cur:function(){return cur}};
})();