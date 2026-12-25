/* Final Exam 期末考 — Chapters 7–11 (Grammaire progressive du français). Modular: chapters come from FE712_DATA.chapters.
   Modes: lessons per chapter, examen blanc (midterm-style weighted sections), Kahoot, écoute, dictée, boss battle, matching, mes erreurs, cheat-sheet, teacher's questions hook.
   Old "Final test Part 1" (-er verbs) lives on at #/final/p1 (window.FINAL_P1). */
(()=>{
const K='lfr_fe_';const st={get(k,d){try{const v=localStorage.getItem(K+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(K+k,JSON.stringify(v))}catch(e){}}};
const D=window.FE712_DATA,CHS=D.chapters,NUMS=CHS.map(c=>c.n),ALL=D.items,LIS=D.listen;
const RANGE='Ch. '+NUMS[0]+'–'+NUMS[NUMS.length-1];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>String(s).toLowerCase().replace(/[’`´]/g,"'").replace(/\s*'\s*/g,"'").replace(/[«»"]/g,'').replace(/…/g,' ').replace(/\s*,\s*/g,' ').replace(/\s+/g,' ').replace(/\s*([?!.;:])/g,'$1').replace(/[.!?;:]+$/,'').trim();
const strip=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const H=()=>window.LFR||{};const $=s=>document.querySelector(s);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const chOf=n=>CHS.find(c=>c.n===+n);const byC=(arr,c)=>c?arr.filter(x=>x.c===+c):arr;
const teacher=()=>ALL.filter(x=>x.src==='teacher');
const MUSTS=D.mustSections||[];const must=()=>ALL.filter(x=>x.src==='must');const bikao=()=>must().concat(teacher());
const mustBadge=x=>x.src==='must'?`<span class="badge" style="background:#e0a100;color:#fff">⭐ 必考 ${esc((MUSTS.find(S=>S.id===x.sec)||{}).rom||'')}</span> `+chBadge(x.c):chBadge(x.c);
const tri=t=>`<p>🇫🇷 ${esc(t[0])}</p><p>🇹🇼 ${esc(t[1])}</p><p>🇬🇧 ${esc(t[2])}</p>`;
/* ---------- AUDIO: real French clips (gTTS, fr), files in audio712/, fallback = device voice ---------- */
let audLoad=null,audDone=false;function loadAudio(){if(audLoad)return audLoad;const V=window.ASSET_V||'1';audLoad=Promise.all(['fe712-audio-1a.js','fe712-audio-1b.js','fe712-audio-2.js'].map(f=>new Promise(r=>{const s=document.createElement('script');s.src=f+'?v='+V;s.onload=s.onerror=r;document.head.appendChild(s)}))).then(()=>{audDone=true});return audLoad}
let cur=null,slow=st.get('slow',false);
function clip(t){const k=D.ak[t];const A=window.FE712_AUD||{};return k&&A[k]?'data:audio/mpeg;base64,'+A[k]:null}
function play(t,o={}){o=Object.assign({twice:false},o);if(!clip(t)){if(!audDone&&D.ak[t]){loadAudio().then(()=>{if(clip(t))play(t,o);else{H().speak&&H().speak(t)}});return}H().speak&&H().speak(t);return}if(cur){cur.pause();cur=null}try{speechSynthesis.cancel()}catch(e){}
 const src=clip(t);if(!src){H().speak&&H().speak(t);return}
 const a=new Audio(src);a.preload='auto';a.playbackRate=slow?0.72:1;try{a.preservesPitch=true}catch(e){}cur=a;let n=o.twice?2:1;
 a.onended=()=>{if(--n>0&&cur===a)setTimeout(()=>{if(cur===a){a.currentTime=0;a.play().catch(()=>{})}},650)};
 a.play().catch(()=>{H().speak&&H().speak(t)})}
let sfxOn=st.get('sfx',true);function sfx(ok){if(!sfxOn)return;try{const b=(window.FE712_AUD||{})['sfx_'+(ok?'correct':'wrong')];if(!b)return;const a=new Audio('data:audio/mpeg;base64,'+b);a.volume=.5;a.play().catch(()=>{})}catch(e){}}
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('[data-fesay]');if(s){e.preventDefault();play(s.dataset.fesay,{twice:s.dataset.twice==='1'})}
 const sl=e.target.closest&&e.target.closest('[data-feslow]');if(sl){slow=!slow;st.set('slow',slow);document.querySelectorAll('[data-feslow]').forEach(b=>b.classList.toggle('on',slow))}});
const sayBtn=(t,tw)=>`<button type="button" class="say say-inline" data-fesay="${esc(t)}"${tw?' data-twice="1"':''} aria-label="Listen">🔊</button>`;
const slowBtn=()=>`<button type="button" class="btn btn-ghost fn-slow${slow?' on':''}" data-feslow="1" title="Slow audio">🐢 Lent</button>`;
/* ---------- accent bar ---------- */
const ACC=['é','è','ê','à','â','ç','î','ï','ô','û','ù','œ',"'"];
const accBar=()=>`<div class="mt-acc" aria-label="Accents">${ACC.map(a=>`<button type="button" data-feacc="${a}">${a}</button>`).join('')}</div>`;
let lastInput=null;document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('.fe input[type=text]'))lastInput=e.target});
document.addEventListener('mousedown',e=>{if(e.target.matches&&e.target.matches('[data-feacc]'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-feacc]');if(b&&lastInput){const i=lastInput,p=i.selectionStart??i.value.length;i.value=i.value.slice(0,p)+b.dataset.feacc+i.value.slice(i.selectionEnd??p);i.focus();i.setSelectionRange(p+1,p+1)}});
const inp=(id,ph,cls)=>`<input type="text" id="${id}" class="mt-in ${cls||'lg'}" placeholder="${esc(ph||'')}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Answer">`;
/* ---------- GRADING: r=2 perfect, 1 accent slip, 0 wrong ---------- */
function grade(x,v){const n=norm(v);if(!n)return{r:0};const A=x.a.map(norm);
 if(A.includes(n))return{r:2};
 const sA=A.map(strip),sn=strip(n);if(sA.includes(sn))return{r:1,msg:'Presque ! Attention aux accents → '+x.a[0]};
 return{r:0}}
const expl=x=>`<div class="mt-ex">${x.full?`<p>🇫🇷 <b>${esc(x.full)}</b> ${sayBtn(x.full)}</p>`:''}<p>🇹🇼 ${esc(x.zh)}</p><p>🇬🇧 ${esc(x.en)}</p></div>`;
const chBadge=c=>{const C=chOf(c);return C?`<span class="badge" style="background:${C.color};color:#fff">${C.emo} Ch. ${C.n}</span>`:(c?'':`<span class="badge">📝 Prof</span>`)};
/* ---------- PROGRESS ---------- */
let M=st.get('box',{});const box=id=>M[id]||0;const saveM=()=>st.set('box',M);
let ERR=st.get('err',{});const saveE=()=>st.set('err',ERR);
function mark(id,ok){const b=box(id);M[id]=ok?Math.min(4,b+1):0;saveM();if(!ok){ERR[id]=(ERR[id]||0)+1}else if(ERR[id]&&box(id)>=2){delete ERR[id]}saveE()}
const mastery=c=>{const it=ALL.filter(x=>x.c===c);return it.length?Math.round(it.reduce((a,x)=>a+Math.min(box(x.id),3),0)/(it.length*3)*100):0};
const totalM=()=>Math.round(NUMS.reduce((a,c)=>a+mastery(c),0)/NUMS.length);
const xp=n=>H().addXP&&H().addXP(n);
/* ---------- CSS ---------- */
if(!document.getElementById('feCss')){const c=document.createElement('style');c.id='feCss';c.textContent=`
.fe .k-wrap{max-width:760px;margin:0 auto}.fe .k-top{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:8px;gap:8px}
.fe .k-q{background:var(--surface);border-radius:16px;padding:18px;text-align:center;box-shadow:var(--sh);margin-bottom:12px}.fe .k-q h2{font-size:1.3rem;margin:.3em 0;line-height:1.35}
.fe .k-time{height:10px;border-radius:6px;background:var(--surface2);overflow:hidden;margin-bottom:12px}.fe .k-time i{display:block;height:100%;background:linear-gradient(90deg,#46178f,#1368ce);transition:width .1s linear}
.fe .k-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.fe .k-t{border:none;border-radius:12px;min-height:80px;padding:12px 12px 12px 44px;color:#fff;font:inherit;font-weight:700;font-size:1.02rem;text-align:left;position:relative;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.fe .k-t:active{transform:translateY(2px)}.fe .k-t::before{position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:1.3rem}
.fe .k-t.c0{background:#e21b3c}.fe .k-t.c0::before{content:"▲"}.fe .k-t.c1{background:#1368ce}.fe .k-t.c1::before{content:"◆"}.fe .k-t.c2{background:#d89e00}.fe .k-t.c2::before{content:"●"}.fe .k-t.c3{background:#26890c}.fe .k-t.c3::before{content:"■"}
.fe .k-t.dim{opacity:.35}.fe .k-t.right{outline:4px solid #fff;box-shadow:0 0 0 7px #26890c}.fe .k-fb{margin-top:12px}
.fe .k-pop{font-size:1.3rem;font-weight:900;text-align:center;padding:10px;border-radius:12px;color:#fff}.fe .k-pop.ok{background:#26890c}.fe .k-pop.bad{background:#e21b3c}
.fe .k-grid.one{grid-template-columns:1fr}@media(max-width:520px){.fe .k-grid{grid-template-columns:1fr}.fe .k-t{min-height:58px}}
.fe .fn-listen{font-size:2.4rem;width:96px;height:96px;border-radius:50%;border:none;background:var(--primary);color:#fff;cursor:pointer;box-shadow:var(--sh)}
.fe .fn-slow.on{background:var(--primary);color:#fff}
.fe .fe-chs{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.fe .fe-ch{border-left:6px solid var(--c);display:flex;flex-direction:column;gap:6px}.fe .fe-ch h3{margin:0;font-size:1.05rem;line-height:1.3}
.fe .fe-ch .acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto}.fe .fe-ch .acts .btn{padding:6px 10px;font-size:.9rem}
.fe .fe-tbl{width:100%;border-collapse:collapse;margin:8px 0;font-size:.95rem;display:block;overflow-x:auto}.fe .fe-tbl td,.fe .fe-tbl th{border:1px solid var(--line);padding:6px 8px;text-align:left}
.fe .fe-rule{border-left:4px solid var(--c,#46178f);padding:6px 10px;margin:10px 0;background:var(--surface2);border-radius:8px}.fe .fe-rule p,.fe .fe-trap p{margin:3px 0}
.fe .fe-trap{border-left:4px solid #ef4135;padding:6px 10px;margin:10px 0;background:var(--badbg,#fff1f1);border-radius:8px}
.fe .fe-sec{margin:14px 0}.fe .fe-q{margin:10px 0;line-height:2}.fe .fe-q .mt-in{width:min(260px,70vw)}.fe .fe-q .mt-in.wide{width:100%}
.fe .fe-m{display:grid;grid-template-columns:1fr 1fr;gap:8px}.fe .fe-m button{border:2px solid var(--line);background:var(--surface);color:var(--text);border-radius:10px;padding:10px;font:inherit;cursor:pointer;min-height:48px;display:block;width:100%;margin:6px 0}
.fe .fe-m button.sel{border-color:var(--primary);background:var(--surface2)}.fe .fe-m button.ok{border-color:#10b981;opacity:.45}.fe .fe-m button.bad{border-color:#ef4135}
.fe .fe-soon{border:2px dashed var(--line)}
.fe .mt-ex p{margin:3px 0}
.fe .fe-bikao{border:3px solid #e0a100;background:linear-gradient(135deg,rgba(224,161,0,.12),transparent)}
.fe .fe-bk-list{display:grid;gap:4px;margin-top:8px}.fe .fe-bk-list a{display:block;padding:6px 10px;border-radius:8px;background:var(--surface2);color:var(--text);text-decoration:none;font-size:.92rem}
.fe .fe-msec{margin:10px 0}.fe .fe-msec summary{cursor:pointer;font-size:1.02rem;line-height:1.4}
.fe .fe-ans{display:grid;gap:6px;margin-top:8px}.fe .fe-ans-row{display:grid;grid-template-columns:1fr;gap:0 8px;padding:6px 8px;border-radius:8px;background:var(--surface2)}.fe .fe-ans-a b{color:#0a7d43}@media(min-width:640px){.fe .fe-ans-row{grid-template-columns:1.3fr 1fr}.fe .fe-ans-row small{grid-column:1/3}}

`;document.head.appendChild(c)}
/* ---------- shared ---------- */
const toTop=el=>{if(!el)return;const y=el.getBoundingClientRect().top+window.scrollY-80;if(Math.abs(window.scrollY-y)>40)window.scrollTo({top:Math.max(0,y)})};
const crumbs=t=>`<div class="crumbs"><a href="#/">Accueil</a> › <a href="#/final">Final ${RANGE}</a>${t?' › '+t:''}</div>`;
const MODES=[['exam','📝','Examen blanc','Midterm-style weighted sections, score /100 · 模擬考（期中考格式）'],['kahoot','🎮','Kahoot !','20 s per question, speed points · 限時搶答'],
['listen','🎧','Écoute','Hear it, pick it · 聽力辨音'],['dictee','✏️','Dictée','Hear twice, type it · 聽寫'],
['boss','🐉','Boss battle','Spaced repetition, 3 ❤️ · 錯題重複'],['match','🔗','Matching','Match pairs · 配對'],
['errors','🩹','Mes erreurs','Redo only your mistakes · 只練錯題'],['rules','📌','Cheat-sheet','All rules FR/繁中/EN · 規則整理'],['teacher','🧑‍🏫','Questions du prof','Teacher\'s exam questions · 老師的考題']];
const chTabs=(mode,cur)=>`<div class="tabs mt-tabs"><a class="tab${!cur?' on':''}" href="#/final/${mode}">🌐 All ${RANGE}</a>${CHS.map(c=>`<a class="tab${+cur===c.n?' on':''}" href="#/final/${mode}/${c.n}">${c.emo} ${c.n}</a>`).join('')}</div>`;
const parseC=a=>NUMS.includes(+a)?+a:0;
/* ---------- HOME ---------- */
function home(){const t=totalM(),eb=st.get('examBest',null),kb=st.get('kBest',0),ne=Object.keys(ERR).filter(id=>ALL.some(x=>x.id===id)).length;const nt=teacher().length;const last=NUMS[NUMS.length-1];
 return `${crumbs()}<div class="lesson-head mt-head" style="--c:#46178f"><span class="eyebrow">Grammaire · 期末考 Final Exam · ${RANGE}</span><h1>Examen final 🏁 <small style="font-size:.6em">${RANGE}</small></h1>
<p>Final exam scope: <b>chapters ${NUMS.join(', ')}</b> of <i>Grammaire progressive du français</i> — -er verbs (present, spelling changes), reflexive verbs, nouns &amp; articles (gender, plural). 期末考範圍：第 ${NUMS[0]}–${last} 章。</p>
<div class="mt-ring" style="--p:${t}"><b>${t}%</b><span>maîtrisé</span></div></div>
${bikao().length?`<div class="card fe-bikao" style="margin:12px 0"><div style="display:flex;gap:12px;align-items:center"><div class="emo" style="font-size:2.2rem">⭐</div><div style="flex:1"><span class="badge" style="background:#e0a100;color:#fff">必考 · Must-test</span><h2 style="margin:.2em 0">⭐ 必考 Must-Test — ${MUSTS.length} sections · ${bikao().length} questions</h2><p class="mt-small">The 6 sections your teacher marked as must-test, with answers, traps and drills. 老師標出的 6 個必考題型：解答、陷阱提醒與練習。</p></div></div>
<div class="fe-bk-list">${MUSTS.map(S=>`<a href="#/final/teacher/${S.id}">${S.emo} <b>${S.rom}.</b> ${esc(S.src)} — ${esc(S.title)}</a>`).join('')}</div>
<div class="acts" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"><a class="btn btn-primary" href="#/final/teacher">⭐ Ouvrir · 進入必考</a><a class="btn btn-ghost" href="#/final/exam/bikao">📝 必考模擬考 /100</a><a class="btn btn-ghost" href="#/final/teacher/kahoot">🎮 Kahoot</a><a class="btn btn-ghost" href="#/final/teacher/practice">✍️ Pratiquer</a></div></div>`:`<a class="card fe-soon" href="#/final/teacher" style="display:flex;gap:12px;align-items:center;margin:12px 0"><div class="emo" style="font-size:2rem">🧑‍🏫</div><div style="flex:1"><b>Questions du prof — ${nt?nt+' questions':'Coming soon · 即將加入'}</b><p class="mt-small">Teacher's final exam questions &amp; class notes will be added here. 老師發的期末考題與課堂筆記會加在這裡。</p></div></a>`}
<div class="grid g3" style="margin:12px 0"><div class="card"><b>📝 ${eb==null?'—':eb+'/100'}</b><p class="mt-small">Best mock exam · 模擬考最高分</p></div><div class="card"><b>🎮 ${kb}</b><p class="mt-small">Kahoot record · 最高分</p></div><div class="card"><b>🩹 ${ne}</b><p class="mt-small">Mistakes to fix · 待複習錯題</p></div></div>

<div class="section-title"><div><h2>Les chapitres ${NUMS[0]}–${last}</h2><p>Lesson + practice per chapter · 各章課程與練習</p></div></div>
<div class="fe-chs">${CHS.map(c=>{const m=mastery(c.n),n=ALL.filter(x=>x.c===c.n).length;return `<div class="card fe-ch" style="--c:${c.color}"><div><span class="badge" style="background:${c.color};color:#fff">${c.emo} Chapitre ${c.n}</span> <small>${esc(c.pages)}</small></div>
<h3>${esc(c.fr)} ${sayBtn(c.fr)}</h3><p class="mt-small"><i>${esc(c.sub)}</i><br>🇹🇼 ${esc(c.zh)}<br>🇬🇧 ${esc(c.en)}</p>
<div class="bar"><i style="width:${m}%;background:${c.color}"></i></div><small>${m}% · ${n} questions${m===100?' 🏆':''}</small>
<div class="acts"><a class="btn btn-primary" href="#/final/ch/${c.n}">📖 Leçon</a><a class="btn btn-ghost" href="#/final/boss/${c.n}">🐉 Boss</a><a class="btn btn-ghost" href="#/final/kahoot/${c.n}">🎮 Kahoot</a><a class="btn btn-ghost" href="#/final/practice/${c.n}">✍️ Pratiquer</a></div></div>`}).join('')}</div>
<div class="section-title"><div><h2>Modes de jeu</h2><p>Choose how to practise · 選擇練習模式</p></div></div>
<div class="grid g4 mt-modes">${MODES.map(([k,e,f,d])=>`<a class="card" href="#/final/${k}"><div class="emo">${e}</div><h3>${f}</h3><p>${d}</p></a>`).join('')}</div>
<div class="card" style="margin-top:14px;display:flex;gap:12px;align-items:center"><div class="emo" style="font-size:1.8rem">📚</div><div style="flex:1"><b>Final test Part 1 — les verbes en -er (unités 6–8)</b><p class="mt-small">The earlier Part 1 practice is still available. 先前的第一部分練習仍保留。</p></div><a class="btn btn-ghost" href="#/final/p1">▶ Ouvrir</a></div>
<p style="text-align:center;margin-top:12px"><label class="mt-small"><input type="checkbox" id="feSfx" ${sfxOn?'checked':''}> 🔔 Sound effects</label> &nbsp; <button class="btn btn-ghost" id="feReset">↺ Reset progress</button></p>`}
function bindHome(){$('#feSfx').onchange=e=>{sfxOn=e.target.checked;st.set('sfx',sfxOn)};$('#feReset').onclick=()=>{if(confirm('Reset Final Exam progress? 重設期末考進度？')){['box','err','examBest','examHist','kBest'].forEach(k=>localStorage.removeItem(K+k));location.reload()}}}
/* ---------- LESSON ---------- */
function block(b,c){
 if(b.k==='table')return `<div class="fe-sec"><b>${esc(b.title)}</b><table class="fe-tbl">${b.head.some(h=>h)?'<tr>'+b.head.map(h=>`<th>${esc(h)}</th>`).join('')+'</tr>':''}${b.rows.map(r=>'<tr>'+r.map(x=>`<td>${esc(x)}</td>`).join('')+'</tr>').join('')}</table>${b.note?`<p class="mt-small">${esc(b.note)}</p>`:''}</div>`;
 const cls=b.k==='trap'?'fe-trap':'fe-rule';
 return `<div class="${cls}">${b.k==='trap'?'⚠️ ':''}<p>🇫🇷 ${esc(b.fr)}</p><p>🇹🇼 ${esc(b.zh)}</p><p>🇬🇧 ${esc(b.en)}</p>${(b.ex||[]).map(e=>`<p style="margin-left:8px">▸ <b>${esc(e[0])}</b> ${sayBtn(e[0])}<br><small>🇹🇼 ${esc(e[1])} · 🇬🇧 ${esc(e[2])}</small></p>`).join('')}</div>`}
function lesson(n){const c=chOf(n);if(!c)return home();const L=D.lessons[String(n)]||[];const notes=(D.teacherNotes||[]).filter(t=>+t.c===n||!t.c);
 const i=NUMS.indexOf(n),prev=NUMS[i-1],next=NUMS[i+1];
 return `${crumbs('Chapitre '+n)}<div class="lesson-head mt-head" style="--c:${c.color}"><span class="eyebrow">Chapitre ${n} · ${esc(c.pages)}</span><h1>${c.emo} ${esc(c.fr)} ${sayBtn(c.fr)}</h1><p><i>${esc(c.sub)}</i><br>🇹🇼 ${esc(c.zh)}<br>🇬🇧 ${esc(c.en)}</p></div>
 <div class="card" style="--c:${c.color}">${L.map(b=>block(b,n)).join('')}</div>
 ${notes.map(t=>`<div class="card" style="margin-top:10px"><h3>🧑‍🏫 ${esc(t.title)}</h3>${t.html}</div>`).join('')}
 <div class="actions" style="justify-content:center;flex-wrap:wrap;margin-top:12px"><a class="btn btn-primary" href="#/final/practice/${n}">✍️ Pratiquer · 練習</a><a class="btn btn-ghost" href="#/final/boss/${n}">🐉 Boss</a><a class="btn btn-ghost" href="#/final/kahoot/${n}">🎮 Kahoot</a></div>
 <div class="actions" style="justify-content:space-between;margin-top:10px">${prev?`<a class="btn btn-ghost" href="#/final/ch/${prev}">◀ Ch. ${prev}</a>`:'<span></span>'}<a class="btn btn-ghost" href="#/final">🏠 Final</a>${next?`<a class="btn btn-ghost" href="#/final/ch/${next}">Ch. ${next} ▶</a>`:'<span></span>'}</div>`}
/* ---------- PRACTICE (typed, one by one, filter by chapter) ---------- */
function practice(c){return `${crumbs('Pratiquer')}${chTabs('practice',c)}<div class="k-wrap" id="pA"></div>`}
function bindPractice(c){runTyped($('#pA'),shuffle(byC(ALL,c)),'practice')}
function runTyped(el,pool,kind){let i=0,right=0;
 const q=()=>{if(i>=pool.length){xp(right);el.innerHTML=`<div class="card done-screen"><div class="big">${right>=pool.length*.8?'🎉':'💪'}</div><h2>${right}/${pool.length}</h2><div class="actions" style="justify-content:center"><button class="btn btn-primary" id="tAg">↻ Encore</button><a class="btn btn-ghost" href="#/final">🏠 Final</a></div></div>`;$('#tAg').onclick=()=>{runTyped(el,shuffle(pool),kind)};return}
  const x=pool[i];const wide=x.multi||x.a[0].length>22;
  el.innerHTML=`<div class="card qcard"><div class="k-top"><span>${i+1}/${pool.length}</span><span>✅ ${right}</span><span>${mustBadge(x)}</span></div>
  ${kind==='dictee'?`<p style="text-align:center"><button class="fn-listen" data-fesay="${esc(x.full)}" data-twice="1">🔊</button></p><p class="mt-small" style="text-align:center">Écoutez et écrivez la phrase · 聽兩次，寫出整句 ${slowBtn()}</p>`:`<h2 style="font-size:1.2rem">${esc(x.q)}</h2>`}
  <form id="tF" autocomplete="off">${inp('tI',kind==='dictee'?'Votre phrase…':'Votre réponse…',wide?'lg wide':'lg')}${accBar()}<div class="actions"><button class="btn btn-primary" type="submit">Vérifier ✓</button>${kind!=='dictee'&&x.full?`<button class="btn btn-ghost" type="button" data-fesay="${esc(x.full)}">🔊</button>`:''}</div></form><div id="tR"></div></div>`;
  toTop(el);if(kind==='dictee')setTimeout(()=>play(x.full,{twice:true}),300);$('#tI').focus();
  let answered=false;
  $('#tF').onsubmit=e=>{e.preventDefault();if(answered){i++;q();return}const v=$('#tI').value;const g=kind==='dictee'?grade({a:[x.full]},v):grade(x,v);answered=true;const ok=g.r===2;if(ok)right++;mark(x.id,ok);sfx(ok);$('#tI').disabled=true;
   $('#tR').innerHTML=`<div class="k-pop ${ok?'ok':'bad'}" ${g.r===1?'style="background:#d89e00"':''}>${ok?'✅ Bravo !':g.r===1?'🟡 '+esc(g.msg):'❌ Réponse : '+esc(kind==='dictee'?x.full:x.a[0])}</div>${expl(x)}<div class="actions"><button class="btn btn-primary" id="tN">${i+1<pool.length?'Suivant ▶':'Résultats 🏁'}</button></div>`;
   if(kind!=='dictee')play(x.full);$('#tN').onclick=()=>{i++;q()};$('#tN').focus()}};
 q()}
/* ---------- DICTÉE ---------- */
function dictee(c){return `${crumbs('Dictée')}${chTabs('dictee',c)}<div class="k-wrap"><div class="card"><h2>✏️ Dictée</h2><p>Listen (twice), then type the whole sentence. 聽兩次，寫出整句。 ${slowBtn()}</p></div><div id="dA"></div></div>`}
function bindDictee(c){const pool=shuffle(byC(ALL,c).filter(x=>x.full&&x.full.split(' ').length>=2&&D.ak[x.full])).slice(0,10);runTyped($('#dA'),pool,'dictee')}
/* ---------- EXAMEN BLANC (midterm-style weighted sections) ---------- */
let EX=null;
let EXMODE='full';
function exam(mode){EXMODE=mode==='bikao'&&must().length?'bikao':'full';return `${crumbs('Examen blanc')}<div class="tabs mt-tabs"><a class="tab ${EXMODE==='full'?'on':''}" href="#/final/exam">📝 ${RANGE}</a>${must().length?`<a class="tab ${EXMODE==='bikao'?'on':''}" href="#/final/exam/bikao">⭐ 必考模擬考 (6 必考題型)</a>`:''}</div><div class="k-wrap" id="eA"></div>`}
function buildMustExam(){const secs=MUSTS.map(S=>Object.assign({},S,{items:must().filter(x=>x.sec===S.id)}));const T=teacher();if(T.length)secs.push({c:0,rom:'＋',pts:0,title:'Questions du professeur',zh:'老師的其他考題',en:"Other teacher questions",items:T.slice()});return{secs,t0:Date.now(),done:0,must:1}}
function buildExam(){if(EXMODE==='bikao')return buildMustExam();const T=teacher();const hasT=T.length>0;
 const secs=D.exam.map(S=>Object.assign({},S,{items:shuffle(ALL.filter(x=>x.c===S.c&&x.src!=='teacher')).slice(0,S.n)}));
 if(hasT){secs.forEach(s=>s.pts=Math.round(s.pts*0.8));const used=secs.reduce((a,s)=>a+s.pts,0);secs.push({c:0,rom:'VI',pts:100-used,title:'Questions du professeur',zh:'老師的期末考題',en:"Teacher's exam questions",items:shuffle(T).slice(0,10)})}
 return{secs,t0:Date.now(),done:0}}
function bindExam(){if(EXMODE==='bikao')return bindMustExam();const el=$('#eA');const best=st.get('examBest',null),hist=st.get('examHist',[]);const hasT=teacher().length>0;
 el.innerHTML=`<div class="card done-screen"><div class="big">📝</div><h2>Examen blanc — ${RANGE}</h2><p>Same style as your midterm: numbered sections (I, II, III…) with % weights, fill-in-the-blanks, transformations and short answers. 和期中考相同格式：分大題、百分比配分、填空、改寫。</p>
 <table class="tbl">${D.exam.map(s=>`<tr><td><b>${s.rom}.</b> ${esc(s.title)}</td><td class="mt-small">${esc(s.zh)}</td><td><b>${hasT?Math.round(s.pts*.8):s.pts}%</b></td></tr>`).join('')}${hasT?`<tr><td><b>VI.</b> Questions du professeur</td><td class="mt-small">老師的期末考題</td><td><b>20%</b></td></tr>`:''}</table>
 <p class="mt-small">Questions change every time · 每次題目隨機。Best · 最高分：<b>${best==null?'—':best+'/100'}</b>${hist.length?' · '+hist.map(h=>h.s).join(' · '):''}</p><button class="btn btn-primary" id="eGo">▶ Commencer</button></div>`;
 $('#eGo').onclick=()=>{EX=buildExam();renderExam()}}
function bindMustExam(){const el=$('#eA');const best=st.get('mustBest',null);
 el.innerHTML=`<div class="card done-screen"><div class="big">⭐</div><h2>必考模擬考 — 6 sections 必考</h2><p>The exact 6 必考 sections, all blanks, under exam conditions, scored /100. 老師給的 6 個必考題型，全部空格，模擬考試，滿分 100。</p>
 <table class="tbl">${MUSTS.map(S=>`<tr><td><b>${S.rom}.</b> ${esc(S.src)} — ${esc(S.title)}</td><td class="mt-small">${must().filter(x=>x.sec===S.id).length} ☐</td><td><b>${S.pts}%</b></td></tr>`).join('')}</table>
 <p class="mt-small">Best · 最高分：<b>${best==null?'—':best+'/100'}</b></p><button class="btn btn-primary" id="eGo">▶ Commencer</button></div>`;
 $('#eGo').onclick=()=>{EX=buildMustExam();renderExam()}}
function renderExam(){const el=$('#eA');
 el.innerHTML=`<div class="card"><h2>${EX.must?'⭐ 必考模擬考 — 6 sections 必考':'📝 Examen blanc — '+RANGE}</h2><p class="mt-small">Nom : ____________ · Écrivez vos réponses. Accents : utilisez la barre. 寫下你的答案，重音可用下方按鈕輸入。 ${slowBtn()}</p></div>`+EX.secs.map((S,si)=>`<div class="card fe-sec"><h3>${S.rom}. ${S.src?`<small>${esc(S.src)}</small> `:''}${esc(S.title)} <span class="badge">${S.pts}%</span></h3>${S.model?`<p class="mt-small"><i>${esc(S.model)}</i></p>`:''}<p class="mt-small">🇹🇼 ${esc(S.zh)} · 🇬🇧 ${esc(S.en)}</p>
 ${S.items.map((x,j)=>{const id=`e_${si}_${j}`;return `<div class="fe-q"><b>${j+1}.</b> ${esc(x.q)} ${inp(id,'',x.multi||x.a[0].length>22?'wide':'')}<span class="fe-mark" id="m${id}"></span><div id="x${id}"></div></div>`}).join('')}</div>`).join('')
 +`<div class="card">${accBar()}<div class="actions" style="justify-content:center"><button class="btn btn-primary" id="eSub">✅ Rendre la copie · 交卷</button></div></div><div id="eRes"></div>`;
 $('#eSub').onclick=submitExam}
function submitExam(){if(!EX||EX.done)return;EX.done=1;let total=0;const rows=[],wrong=[];
 EX.secs.forEach((S,si)=>{let got=0;S.items.forEach((x,j)=>{const id=`e_${si}_${j}`;const inpEl=$('#'+id);const v=inpEl.value;const g=grade(x,v);inpEl.disabled=true;
  $('#m'+id).innerHTML=g.r===2?'✅':g.r===1?'🟡 '+esc(x.a[0]):'❌ '+esc(x.a[0]);if(g.r<2)$('#x'+id).innerHTML=expl(x);
  const sc=g.r===2?1:g.r===1?.5:0;got+=sc;mark(x.id,g.r===2);if(sc<1)wrong.push(x)});
  const pts=Math.round(got/S.items.length*S.pts*10)/10;total+=pts;rows.push([S,got,pts])});
 total=Math.round(total);const secs=(Date.now()-EX.t0)/1000|0;const BK=!!EX.must;const best=st.get(BK?'mustBest':'examBest',null);if(best==null||total>best)st.set(BK?'mustBest':'examBest',total);
 const hist=BK?[]:st.get('examHist',[]);if(!BK){hist.unshift({d:new Date().toLocaleDateString('zh-TW'),s:total});st.set('examHist',hist.slice(0,8));}xp(Math.round(total/5));sfx(total>=60);if(total>=80)H().confetti&&H().confetti();
 $('#eSub').disabled=true;
 $('#eRes').innerHTML=`<div class="card mt-result" style="text-align:center"><div class="big" style="font-size:2.5rem">${total>=90?'🏆':total>=70?'🎉':total>=60?'🙂':'💪'}</div><h2>${total} / 100</h2><p>⏱️ ${secs/60|0} min ${secs%60} s · ${best!=null&&total>best?'Nouveau record ! ':''}Best: ${Math.max(total,best||0)}</p>
 <table class="tbl">${rows.map(([S,g,p])=>`<tr><td>${S.rom}. ${esc(S.title)}</td><td>${g}/${S.items.length}</td><td><b>${p}</b> / ${S.pts}</td></tr>`).join('')}</table>
 <p class="mt-small">🟡 accent slip = half points · 重音錯誤給一半分數。Corrections are shown under each missed question. 錯題下方有詳解。</p>
 <div class="actions" style="justify-content:center"><button class="btn btn-primary" id="eAg">↻ Nouvel examen</button>${wrong.length?`<a class="btn btn-ghost" href="#/final/errors">🩹 Mes erreurs</a>`:''}<a class="btn btn-ghost" href="#/final">🏠 Final</a></div></div>`;
 toTop($('#eRes'));$('#eAg').onclick=()=>{EX=BK?buildMustExam():buildExam();renderExam();window.scrollTo({top:0})}}
/* ---------- KAHOOT ---------- */
function choices(x){if(x.ch&&x.ch.length>=2)return x.ch.slice(0,4);
 const ok=y=>y.id!==x.id&&!y.multi&&norm(y.a[0])!==norm(x.a[0])&&(x.a[0].length>6||y.a[0].length<=8);
 const same=(x.sec?ALL.filter(y=>y.sec===x.sec&&ok(y)):[]).map(y=>y.a[0]).concat(ALL.filter(y=>y.c===x.c&&ok(y)&&y.sec!==x.sec).map(y=>y.a[0]).filter(a=>!x.sec||true));
 if(x.sec){const ss=ALL.filter(y=>y.sec===x.sec&&ok(y)).map(y=>y.a[0]);if(ss.length>=3){same.length=0;same.push(...ss)}}
 const o=[x.a[0]];for(const s of shuffle(same)){if(o.length>=4)break;if(!o.some(z=>norm(z)===norm(s)))o.push(s)}
 const generic=['un','une','des'].includes(norm(x.a[0]))?['un','une','des']:['e','es','ons','ez','ent','me','te','se'];for(const s of generic){if(o.length>=4)break;if(!o.some(z=>norm(z)===norm(s)))o.push(s)}
 return o}
function kahoot(c){return `${crumbs('Kahoot')}${chTabs('kahoot',c)}<div id="kA" class="k-wrap"></div>`}
function bindKahoot(c,poolOverride){const el=$('#kA');const N=15;
 const start=()=>{el.innerHTML=`<div class="card done-screen"><div class="big">🎮</div><h2>Kahoot ! ${poolOverride?'⭐ 必考 Must-Test':c?'Chapitre '+c:RANGE}</h2><p>${N} questions · 20 s each · faster = more points · 🔥 streak bonus<br>每題 20 秒，越快分數越高。</p><p class="mt-small">Record : <b>${st.get('kBest',0)}</b></p><button class="btn btn-primary" id="kGo">▶ Jouer</button></div>`;$('#kGo').onclick=run};
 const run=()=>{const tb=document.querySelector('.fe .mt-tabs');if(tb)tb.style.display='none';let pool=shuffle(poolOverride||byC(ALL,c)).filter(x=>!x.multi);
  if(!c&&!poolOverride){const per={};pool=pool.filter(x=>(per[x.c]=(per[x.c]||0)+1)<=4)}pool=pool.slice(0,N);
  let i=0,score=0,streak=0,right=0,miss=[];const T=20;
  const q=()=>{if(i>=pool.length)return end();const x=pool[i];const opts=shuffle(choices(x));const t0=Date.now();let done=false,tick;
   el.innerHTML=`<div class="k-top"><span>${i+1}/${pool.length}</span><span>⭐ ${score}</span><span>🔥 ${streak}</span></div><div class="k-time"><i id="kT" style="width:100%"></i></div>
   <div class="k-q">${mustBadge(x)}<h2>${esc(x.q)}</h2></div>
   <div class="k-grid${opts.some(o=>o.length>22)?' one':''}">${opts.map((o,j)=>`<button class="k-t c${j}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="k-fb" id="kF"></div>`;
   toTop(el);
   tick=setInterval(()=>{const left=Math.max(0,T-(Date.now()-t0)/1000);const b=$('#kT');if(!b||!document.body.contains(el)){clearInterval(tick);return}b.style.width=(left/T*100)+'%';if(left<=0){clearInterval(tick);ans(null)}},100);
   const ans=v=>{if(done)return;done=true;clearInterval(tick);const ok=v!=null&&norm(v)===norm(x.a[0]);const dt=(Date.now()-t0)/1000;
    let pts=0;if(ok){streak++;right++;pts=Math.round(1000*(1-dt/T/2))+(streak>=3?100*Math.min(streak-2,5):0);score+=pts}else{streak=0;miss.push({x,v})}
    mark(x.id,ok);sfx(ok);
    el.querySelectorAll('.k-t').forEach(b=>{b.disabled=true;if(norm(b.dataset.o)===norm(x.a[0]))b.classList.add('right');else b.classList.add('dim')});
    $('#kF').innerHTML=`<div class="k-pop ${ok?'ok':'bad'}">${ok?'✅ +'+pts+(streak>=3?' 🔥×'+streak:''):(v==null?'⏰ Temps écoulé !':'❌ Raté !')}</div>${expl(x)}<div class="actions"><button class="btn btn-primary" id="kN">${i+1<pool.length?'Suivant ▶':'Résultats 🏁'}</button></div>`;
    play(x.full);$('#kN').onclick=()=>{i++;q()};$('#kN').focus()};
   el.querySelectorAll('.k-t').forEach(b=>b.onclick=()=>ans(b.dataset.o))};
  const end=()=>{const tb=document.querySelector('.fe .mt-tabs');if(tb)tb.style.display='';const best=st.get('kBest',0),nb=score>best;if(nb){st.set('kBest',score);H().confetti&&H().confetti()}xp(Math.round(score/200));
   el.innerHTML=`<div class="card done-screen"><div class="big">${nb?'🏆':right>=pool.length*.8?'🎉':'💪'}</div><h2>${score} points</h2><p>${right}/${pool.length} correct · ${nb?'Nouveau record ! New best!':'Record : '+best}</p>
   ${miss.length?`<div style="text-align:left"><h3>🩹 Révision des erreurs · 錯題</h3>${miss.map(m=>`<div class="card" style="margin:8px 0"><p><b>${esc(m.x.q)}</b><br>❌ ${esc(m.v||'—')}  ✅ <b>${esc(m.x.a[0])}</b></p>${expl(m.x)}</div>`).join('')}</div>`:''}
   <div class="actions" style="justify-content:center"><button class="btn btn-primary" id="kAg">↻ Rejouer</button><a class="btn btn-ghost" href="#/final">🏠 Final</a></div></div>`;$('#kAg').onclick=run};
  q()};start()}
/* ---------- ÉCOUTE ---------- */
function listenPool(c){const L=byC(LIS,c);const src=byC(ALL,c).filter(x=>x.full&&D.ak[x.full]&&x.full.split(' ').length>=2);
 const extra=shuffle(src).slice(0,8).map(x=>{const others=shuffle(src.filter(y=>y.full!==x.full)).slice(0,3).map(y=>y.full);return{id:x.id,c:x.c,full:x.full,a:[x.full],ch:[x.full].concat(others),zh:x.zh,en:x.en,item:1}}).filter(x=>x.ch.length>=2);
 return shuffle(L.concat(extra))}
function listen(c){return `${crumbs('Écoute')}${chTabs('listen',c)}<div class="k-wrap"><div class="card"><h2>🎧 Écoute — qu'avez-vous entendu ?</h2><p>Each clip plays <b>twice</b>. Listen for endings, liaison [z], me/te/se, un/une, singular/plural. 每段播兩次。 ${slowBtn()}</p></div><div id="lA"></div></div>`}
function bindListen(c){const pool=listenPool(c).slice(0,14);let i=0,right=0;const el=$('#lA');
 const q=()=>{if(i>=pool.length){xp(right);el.innerHTML=`<div class="card done-screen"><div class="big">🎧</div><h2>${right}/${pool.length}</h2><button class="btn btn-primary" id="lAg">↻ Encore</button></div>`;$('#lAg').onclick=()=>bindListen(c);return}
  const x=pool[i],o=shuffle(x.ch);el.innerHTML=`<div class="k-q"><div class="k-top"><span>${i+1}/${pool.length}</span><span>✅ ${right}</span><span>${chBadge(x.c)}</span></div><p><button class="fn-listen" data-fesay="${esc(x.full)}" data-twice="1" aria-label="Play">🔊</button></p><p class="mt-small">Tap to replay · 點擊重播</p></div>
  <div class="k-grid${o.some(s=>s.length>24)?' one':''}">${o.map((s,j)=>`<button class="k-t c${j}" data-o="${esc(s)}">${esc(s)}</button>`).join('')}</div><div id="lF" class="k-fb"></div>`;
  toTop(el);setTimeout(()=>play(x.full,{twice:true}),250);
  let done=false;el.querySelectorAll('.k-t').forEach(b=>b.onclick=()=>{if(done)return;done=true;const ok=norm(b.dataset.o)===norm(x.a[0]);if(ok)right++;if(x.item)mark(x.id,ok);sfx(ok);
   el.querySelectorAll('.k-t').forEach(c2=>{c2.disabled=true;c2.classList.add(norm(c2.dataset.o)===norm(x.a[0])?'right':'dim')});
   $('#lF').innerHTML=`<div class="k-pop ${ok?'ok':'bad'}">${ok?'✅ Bravo !':'❌ '+esc(x.a[0])}</div>${expl(x)}<div class="actions"><button class="btn btn-primary" id="lN">Suivant ▶</button></div>`;$('#lN').onclick=()=>{i++;q()}})};q()}
/* ---------- BOSS ---------- */
function boss(c){return `${crumbs('Boss')}${chTabs('boss',c)}<div class="k-wrap" id="bA"></div>`}
function bindBoss(c,poolOverride){const el=$('#bA');const src=poolOverride||byC(ALL,c);let lives=3,score=0;
 let queue=shuffle(src).sort((a,b)=>box(a.id)-box(b.id)).slice(0,20);let i=0;
 const q=()=>{if(lives<=0||i>=queue.length){xp(score);if(lives>0)H().confetti&&H().confetti();el.innerHTML=`<div class="card done-screen"><div class="big">${lives>0?'🏆':'💀'}</div><h2>${lives>0?'Boss vaincu ! Boss defeated!':'Game over'}</h2><p>⭐ ${score}</p><button class="btn btn-primary" id="bAg">↻ Encore</button></div>`;$('#bAg').onclick=()=>bindBoss(c);return}
  const x=queue[i];const wide=x.multi||x.a[0].length>22;
  el.innerHTML=`<div class="card qcard"><div class="k-top"><span>${'❤️'.repeat(lives)}${'🖤'.repeat(3-lives)}</span><span>⭐ ${score}</span><span>${mustBadge(x)}</span></div><div class="bar"><i style="width:${i/queue.length*100}%"></i></div>
  <h2 style="font-size:1.2rem;margin-top:8px">🐉 ${esc(x.q)}</h2><form id="bF" autocomplete="off">${inp('bI','Votre réponse…',wide?'wide':'')}${accBar()}<div class="actions"><button class="btn btn-primary" type="submit">Attaquer ⚔️</button></div></form><div id="bR"></div></div>`;
  toTop(el);$('#bI').focus();let answered=false;
  $('#bF').onsubmit=e=>{e.preventDefault();if(answered){i++;q();return}answered=true;const v=$('#bI').value;const g=grade(x,v);const ok=g.r>=1;mark(x.id,g.r===2);sfx(ok);$('#bI').disabled=true;
   if(ok)score+=g.r===2?10:5;else{lives--;queue.push(x)}
   $('#bR').innerHTML=`<div class="k-pop ${ok?'ok':'bad'}">${g.r===2?'⚔️ Coup réussi !':g.r===1?'🟡 '+esc(g.msg):'💥 Raté ! −1 ❤️'}</div>${expl(x)}<div class="actions"><button class="btn btn-primary" id="bN">Suivant ▶</button></div>`;play(x.full);$('#bN').onclick=()=>{i++;q()};$('#bN').focus()}};
 q()}
/* ---------- MATCHING ---------- */
function match(c){return `${crumbs('Matching')}${chTabs('match',c)}<div class="k-wrap" id="mA"></div>`}
function bindMatch(c){const el=$('#mA');let pairs=[];if(c)pairs=(D.match[String(c)]||[]).slice();else NUMS.forEach(n=>pairs=pairs.concat(shuffle(D.match[String(n)]||[]).slice(0,2)));
 pairs=shuffle(pairs).slice(0,6);let sel=null,done=0,miss=0,t0=Date.now();const key=p=>p.l+'|'+p.r;
 el.innerHTML=`<div class="card"><h2>🔗 Matching ${c?'— Chapitre '+c:'— '+RANGE}</h2><p class="mt-small">Tap left, then its partner on the right · 先點左邊，再點右邊對應的。</p><div class="k-top"><span id="mD">0/${pairs.length}</span><span id="mM">❌ 0</span></div>
 <div class="fe-m"><div>${shuffle(pairs).map(p=>`<button data-side="l" data-k="${esc(key(p))}">${esc(p.l)}</button>`).join('')}</div><div>${shuffle(pairs).map(p=>`<button data-side="r" data-k="${esc(key(p))}">${esc(p.r)}</button>`).join('')}</div></div><div id="mF"></div></div>`;
 el.querySelectorAll('.fe-m button').forEach(b=>b.onclick=()=>{if(b.classList.contains('ok'))return;
  if(b.dataset.side==='l'){el.querySelectorAll('[data-side=l]').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=b;return}
  if(!sel)return;const ok=sel.dataset.k===b.dataset.k;const p=pairs.find(p=>esc(key(p))===sel.dataset.k);
  if(ok){done++;sfx(true);sel.classList.add('ok');b.classList.add('ok');sel.classList.remove('sel');$('#mF').innerHTML=`<div class="mt-ex"><p>🇫🇷 <b>${esc(p.l)} → ${esc(p.r)}</b> ${sayBtn(p.r)}</p><p>🇹🇼 ${esc(p.zh)} · 🇬🇧 ${esc(p.en)}</p></div>`;play(p.r);sel=null}
  else{miss++;sfx(false);b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),500)}
  $('#mD').textContent=done+'/'+pairs.length;$('#mM').textContent='❌ '+miss;
  if(done===pairs.length){xp(Math.max(1,pairs.length-miss));H().confetti&&H().confetti();$('#mF').innerHTML+=`<div class="done-screen"><h2>🎉 Terminé !</h2><p>${miss} erreurs · ${((Date.now()-t0)/1000)|0} s</p><button class="btn btn-primary" id="mAg">↻ Encore</button></div>`;$('#mAg').onclick=()=>bindMatch(c)}})}
/* ---------- ERRORS ---------- */
function errors(){const ids=Object.keys(ERR);const pool=ALL.filter(x=>ids.includes(x.id));
 return `${crumbs('Mes erreurs')}<div class="k-wrap">${pool.length?'<div id="rA"></div>':`<div class="card done-screen"><div class="big">🩹</div><h2>Aucune erreur ! No mistakes 🎉</h2><p class="mt-small">Mistakes from all modes appear here until you answer them right twice. 各模式的錯題會出現在這裡，答對兩次後移除。</p><a class="btn btn-primary" href="#/final">🏠 Final</a></div>`}</div>`}
function bindErrors(){const el=$('#rA');if(!el)return;const ids=Object.keys(ERR);runTyped(el,shuffle(ALL.filter(x=>ids.includes(x.id))),'practice')}
/* ---------- CHEAT SHEET ---------- */
function rules(){return `${crumbs('Cheat-sheet')}<div class="lesson-head mt-head" style="--c:#46178f"><h1>📌 Cheat-sheet ${RANGE}</h1><p>All rules in French, 繁體中文 and English · 全部規則三語整理</p></div>
 ${CHS.map(c=>`<div class="card" style="--c:${c.color};margin:12px 0;border-left:6px solid ${c.color}"><h2>${c.emo} Chapitre ${c.n} — ${esc(c.fr)} ${sayBtn(c.fr)}</h2><p class="mt-small">🇹🇼 ${esc(c.zh)}<br>🇬🇧 ${esc(c.en)}</p>${(D.lessons[String(c.n)]||[]).map(b=>block(b,c.n)).join('')}<a class="btn btn-ghost" href="#/final/practice/${c.n}">✍️ Pratiquer Ch. ${c.n}</a></div>`).join('')}`}
/* ---------- TEACHER ---------- */
function mustSection(S,open){const its=must().filter(x=>x.sec===S.id);
 return `<details class="card fe-msec" ${open?'open':''} id="ms-${S.id}"><summary><span class="badge" style="background:#e0a100;color:#fff">⭐ ${S.rom}</span> <b>${S.emo} ${esc(S.src)}</b> — ${esc(S.title)} <span class="badge">${its.length} ☐</span></summary>
 <p class="mt-small">🇹🇼 ${esc(S.zh)}<br>🇬🇧 ${esc(S.en)}</p>${S.model?`<p class="mt-small"><i>${esc(S.model)}</i></p>`:''}
 ${(S.tips||[]).map(t=>`<div class="fe-rule">${tri(t)}</div>`).join('')}${(S.traps||[]).map(t=>`<div class="fe-trap">⚠️ ${tri(t)}</div>`).join('')}
 <div class="fe-ans">${its.map((x,k)=>`<div class="fe-ans-row"><span class="fe-ans-q">${k+1}. ${esc(x.q)}</span><span class="fe-ans-a">→ <b>${esc(x.a[0])}</b> ${sayBtn(x.full)}</span><small>🇹🇼 ${esc(x.zh)} · 🇬🇧 ${esc(x.en)}</small></div>`).join('')}</div>
 <div class="acts" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"><a class="btn btn-ghost" href="#/final/teacher/practice/${S.id}">✍️ Pratiquer</a><a class="btn btn-ghost" href="#/final/teacher/kahoot/${S.id}">🎮 Kahoot</a><a class="btn btn-ghost" href="#/final/teacher/boss/${S.id}">🐉 Boss</a><a class="btn btn-ghost" href="#/final/teacher/dictee/${S.id}">✏️ Dictée</a></div></details>`}
function teacherPage(sec){const T=teacher(),N=D.teacherNotes||[];const M=must();
 if(!M.length&&!T.length&&!N.length)return `${crumbs('必考')}<div class="card fe-soon done-screen"><div class="big">🧑‍🏫</div><h2>Coming soon · 即將加入</h2><a class="btn btn-primary" href="#/final">🏠 Final</a></div>`;
 const only=MUSTS.find(S=>S.id===sec);
 return `${crumbs('⭐ 必考 Must-Test')}<div class="lesson-head mt-head" style="--c:#e0a100"><span class="eyebrow">⭐ 必考 · Must-test · Professeur</span><h1>⭐ 必考 Must-Test</h1><p>The ${MUSTS.length} must-test sections from your teacher, with answers, trilingual notes and trap alerts. 老師給的 ${MUSTS.length} 個必考題型：解答、三語筆記與陷阱提醒。</p></div>
 <div class="card" style="margin:10px 0"><b>Drills — all 必考 questions · 全部必考題練習</b><div class="acts" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"><a class="btn btn-primary" href="#/final/exam/bikao">📝 必考模擬考 /100</a><a class="btn btn-ghost" href="#/final/teacher/practice">✍️ Pratiquer</a><a class="btn btn-ghost" href="#/final/teacher/kahoot">🎮 Kahoot</a><a class="btn btn-ghost" href="#/final/teacher/boss">🐉 Boss</a><a class="btn btn-ghost" href="#/final/teacher/dictee">✏️ Dictée</a></div></div>
 ${(only?[only]:MUSTS).map(S=>mustSection(S,!!only||MUSTS.indexOf(S)===0)).join('')}
 ${N.map(t=>`<div class="card" style="margin:10px 0"><h3>🧑‍🏫 ${esc(t.title)}</h3>${t.html}</div>`).join('')}
 ${T.length?`<div class="card"><h3>🧑‍🏫 ${T.length} autres questions du professeur</h3></div>`:''}
 <div class="k-wrap" id="tpA"></div>`}
function teacherDrill(mode,sec){const S=MUSTS.find(x=>x.id===sec);const pool=bikao().filter(x=>!S||x.sec===S.id);
 return{pool,head:`${crumbs('⭐ 必考 · '+mode)}${S?`<p class="mt-small">⭐ ${esc(S.src)} — ${esc(S.title)}</p>`:''}`}}
/* ---------- ROUTER ---------- */
const NEW={route(h){loadAudio();const m=h[1]||'',a=h[2],b=h[3];let html,after;const c=parseC(a);
 if(m==='ch'){html=lesson(+a)}
 else if(m==='practice'){html=practice(c);after=()=>bindPractice(c)}
 else if(m==='exam'){html=exam(a);after=bindExam}
 else if(m==='kahoot'){html=kahoot(c);after=()=>bindKahoot(c)}
 else if(m==='listen'){html=listen(c);after=()=>bindListen(c)}
 else if(m==='dictee'){html=dictee(c);after=()=>bindDictee(c)}
 else if(m==='boss'){html=boss(c);after=()=>bindBoss(c)}
 else if(m==='match'){html=match(c);after=()=>bindMatch(c)}
 else if(m==='errors'){html=errors();after=bindErrors}
 else if(m==='rules'){html=rules()}
 else if(m==='teacher'){const drill=['practice','kahoot','boss','dictee'].includes(a);html=teacherPage(drill?b:a);
   if(drill){after=()=>{const {pool}=teacherDrill(a,b);const p=$('#tpA');if(!pool.length||!p)return;document.querySelectorAll('.fe .fe-msec, .fe .lesson-head').forEach(e=>e.style.display='none');
    if(a==='kahoot'){p.id='kA';bindKahoot(0,pool)}else if(a==='boss'){p.id='bA';bindBoss(0,pool)}else if(a==='dictee'){runTyped(p,shuffle(pool.filter(x=>x.full&&D.ak[x.full])),'dictee')}else runTyped(p,shuffle(pool),'practice');toTop(p)}}}
 else if(m==='conj'){location.replace('#/final/p1/conj'+(a?'/'+a:''));html=''}
 else {html=home();after=bindHome}
 return{html:`<div class="mt fe">${html}</div>`,after}},mastery:totalM,ALL,grade};
const P1=window.FINAL;window.FINAL_P1=P1;
window.FINAL={route(h){if(h[1]==='p1'&&P1){return P1.route(['final'].concat(h.slice(2)))}return NEW.route(h)},mastery:totalM};
})();
