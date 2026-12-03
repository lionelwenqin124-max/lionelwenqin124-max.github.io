(function(){
'use strict';
const D=window.DATA, $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const main=$('#main'), P='phon3_';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const H5=["high","mid-high","mid","mid-low","low"];
const H3=["high","mid","low"];
const ADV=["front","central","back"];
const h3=h=>h==="high"||h==="mid-high"?"high":h==="low"?"low":"mid";
const labH=(v,mode)=>mode==="3"?h3(v.h5):v.h5;
const pretty=s=>s.replace(/\b\w/g,c=>c.toUpperCase()).replace("Mid-High","Mid-high").replace("Mid-Low","Mid-low");
const V=id=>D.vowels.find(v=>v.ipa===id);
const simples=()=>D.vowels.filter(v=>v.simple);
const heightOpts=mode=>mode==="3"?H3:H5;

/* ---------- storage ---------- */
const S={get(k,d){try{const v=localStorage.getItem(P+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch(e){}}};
let st=S.get('state',{xp:0,streak:0,last:'',done:{},battle:[],mock:[]});
function save(){S.set('state',st);hud()}
function today(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function addXP(n){st.xp+=n;const t=today();if(st.last!==t){const y=new Date(Date.now()-864e5);const ys=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();st.streak=st.last===ys?st.streak+1:1;st.last=t}save()}
function hud(){$('#xp b').textContent=st.xp;$('#streak b').textContent=st.streak}
function mark(key,ok){st.done[key]=ok?1:0;save()}
function say(t){const rate=S.get('rate',0.9);if(window.IRIS)return IRIS.say(t,rate);try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';const v=speechSynthesis.getVoices().find(v=>/en[-_]US/i.test(v.lang));if(v)u.voice=v;u.rate=rate;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function live(m){const l=$('#live');l.textContent='';setTimeout(()=>l.textContent=m,30)}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),1400)}
let timers=[];function clearTimers(){timers.forEach(clearInterval);timers=[]}

const mode=()=>S.get('hmode','5'); // default: 5-level challenge
function setMode(m){S.set('hmode',m)}

/* ---------- answer checking ---------- */
const norm=s=>String(s).toLowerCase().replace(/\(.*?\)/g,' ').replace(/[^a-z\u00c0-\u024f\u0250-\u02af\u1d00-\u1d7f\u1dc0-\u1dff ]/g,' ').replace(/\b(the|a|an)\b/g,' ').replace(/\s+/g,' ').trim();
function ipaNorm(s){return String(s).normalize('NFD').replace(/[\/\[\].,;:()]/g,' ').replace(/\s+/g,' ').trim()}
function okBlank(v,acc){const n=norm(v);return !!n&&acc.some(a=>norm(a)===n||norm(a)+'s'===n||norm(a)===n+'s'||ipaNorm(v).replace(/ /g,'')===ipaNorm(a).replace(/ /g,''))}
function okIpaSet(v,acc){
  const toks=ipaNorm(v).split(/[\s,]+/).filter(Boolean).map(t=>t.replace(/ /g,''));
  const need=acc.map(a=>ipaNorm(Array.isArray(a)?a[0]:a).replace(/ /g,''));
  if(!toks.length)return false;
  if(toks.length!==need.length)return false;
  const used=new Set();
  return toks.every(t=>{const i=need.findIndex((n,i)=>!used.has(i)&&n===t);if(i>=0){used.add(i);return true}return false});
}
function checkFill(item,vals){
  const acc=item[1], typ=item[3];
  if(typ==='ipaset'){
    // one combined blank or several blanks
    if(vals.length===1)return [okIpaSet(vals[0],acc.map(a=>a[0]||a))];
    const used=new Set();
    return vals.map(v=>{
      const n=ipaNorm(v).replace(/ /g,'');
      let hit=-1;
      acc.forEach((a,i)=>{if(hit<0&&!used.has(i)&&a.some(x=>ipaNorm(x).replace(/ /g,'')===n))hit=i});
      if(hit>=0)used.add(hit);
      return hit>=0;
    });
  }
  if(typ==='ipa'){
    const used=new Set();
    return vals.map((v,i)=>{
      if(i<2){ // first two: ɝ and ɚ any order
        const n=ipaNorm(v).replace(/ /g,'');
        let hit=-1;
        [0,1].forEach(j=>{if(hit<0&&!used.has(j)&&item[1][j].some(x=>ipaNorm(x).replace(/ /g,'')===n))hit=j});
        if(hit>=0){used.add(hit);return true}
        return false;
      }
      return okBlank(v,item[1][i]);
    });
  }
  const any=typ==='any';const res=[];
  if(any){const used=new Set();vals.forEach(v=>{let hit=-1;acc.forEach((a,i)=>{if(hit<0&&!used.has(i)&&okBlank(v,a))hit=i});if(hit>=0)used.add(hit);res.push(hit>=0)})}
  else vals.forEach((v,i)=>res.push(okBlank(v,acc[i])));
  return res;
}
function fillHTML(item,idp){let i=0;return esc(item[0]).replace(/___/g,()=>`<label class="sr" for="${idp}${i}">blank ${i+1}</label><input id="${idp}${i++}" autocomplete="off" autocapitalize="off" spellcheck="false" class="ipa">`)}
const keyText=item=>{let i=0;return esc(item[0]).replace(/___/g,()=>'<u><b>'+esc(item[1][i++][0])+'</b></u>')};

/* ---------- router ---------- */
const routes={'':home,learn,lab,challenge,diph,ex,battle,mock};
function go(){clearTimers();if(window.IRIS)IRIS.stop();else try{speechSynthesis.cancel()}catch(e){}
 const h=location.hash.replace(/^#\/?/,'').split('/');const r=routes[h[0]]?h[0]:'';
 $$('[data-nav]').forEach(a=>{if(a.dataset.nav===r)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 routes[r](h.slice(1));window.scrollTo(0,0);if(r)main.focus({preventScroll:true})}
window.addEventListener('hashchange',go);
$('#themeBtn').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;S.set('theme',t)};
const _st=S.set;S.set=(k,v)=>{if(k==='theme'){try{localStorage.setItem(P+'theme',v)}catch(e){}}else _st(k,v)};

function pct(prefix,total){const n=Object.keys(st.done).filter(k=>k.startsWith(prefix)&&st.done[k]).length;return total?Math.round(100*n/total):0}
function modebar(extra=''){
  const m=mode();
  return `<div class="modebar">
    <div class="lead">${m==='5'?'Challenge mode · 5 height levels':'Simple mode · 3 height levels'}
      <small>${m==='5'?'High, mid-high, mid, mid-low, low — the full labels from Table 3 / p. 26.':'High / mid / low — mid-high counts as high, mid-low as mid. (What Prof. Shan accepts.)'}</small>
    </div>
    <div class="seg" role="group" aria-label="Height labels">
      <button aria-pressed="${m==='5'}" data-mode="5">Challenge · 5 levels</button>
      <button aria-pressed="${m==='3'}" data-mode="3">Simple · 3 levels</button>
    </div>${extra}
  </div>`;
}
function bindMode(redraw){
  $$('[data-mode]',main).forEach(b=>b.onclick=()=>{setMode(b.dataset.mode);redraw()});
}

function descLine(v,m){
  const h=pretty(labH(v,m));
  const rnd=v.rounded==null?'':(v.rounded?'rounded':'unrounded');
  const ten=v.tense==null?'':(v.tense?'tense':'lax');
  const ret=v.retro?'retroflex':'';
  return [h,v.adv,rnd,ten,ret].filter(Boolean).join(' ');
}

/* ---------- HOME ---------- */
function home(){
  const tiles=[
    ['learn','Learn','Bilingual summary of Ch. 3 and '+D.terms.length+' flip cards.',pct('t',D.terms.length)],
    ['lab','Quadrangle','Fig. 4 plus /a/ at low central. Tap a vowel to hear its full description.',null],
    ['challenge','Challenge','Describe vowels with 5 height levels (or switch to a simple 3-level mode). Includes the textbook III.6 words.',null],
    ['diph','Diphthongs','The three K.K. diphthongs /aɪ aʊ ɔɪ/, on-glide /a/, and glide paths from Fig. 5.',null],
    ['ex','Exercises','Exact T/F, fill-ins and questions from pp. 30–32, with a study key.',pct('e',D.tf.length+D.fill.length)],
    ['battle','Quiz Battle','Kahoot-style countdown on descriptors, /a/, and chapter facts.',null],
    ['mock','Mock quiz','A mixed practice test: descriptors, placement, T/F and fill-ins.',null]
  ];
  main.innerHTML=`<section class="hero"><div><p class="kicker">Phonetics · Chapter 3 · pp. 21–32</p>
    <h1>The vowel <span class="hl">quadrangle</span>, at five heights.</h1>
    <p class="lede">Study lab for <i>American English Phonetics</i>, Chapter 3: the 14 simple vowels, the on-glide /a/ of /aɪ, aʊ/, and the three diphthongs. The main challenge is the full five-level height labels from Table 3 — with a simple high/mid/low mode if you want it.</p>
    <div class="row"><a class="btn primary" href="#/challenge">Start the 5-level challenge →</a><a class="btn" href="#/lab">Open the quadrangle</a></div></div>
    <div class="quad-card">${quadSVG({mode:mode(),selected:null,compact:true})}</div>
  </section>
  <div class="grid g3">${tiles.map(t=>`<a class="card tile" href="#/${t[0]}"><span class="tag">${t[1]}</span><h3>${t[1]}</h3><p>${t[2]}</p>${t[3]!=null?`<div class="bar" aria-label="${t[3]}% done"><i style="width:${t[3]}%"></i></div>`:''}</a>`).join('')}</div>
  <p class="kicker" style="margin-top:32px">Best Quiz Battle: ${Math.max(0,...st.battle)} pts · Best mock: ${st.mock.length?Math.max(...st.mock)+'%':'—'}</p>`;
}


function rowHTML(v){
  const cls=v.simple?'':' class="alt"';
  return `<tr${cls}><td class="ipa">/${esc(v.ipa)}/</td><td>${esc(v.desc)}</td><td>${pretty(h3(v.h5))}</td><td>${v.words.map(w=>esc(w)).join(', ')}</td></tr>`;
}
/* ---------- LEARN ---------- */
function learn(){
  const c=D.chapter, terms=D.terms;
  main.innerHTML=`<div class="section-head"><p class="kicker">Learn · 學習</p><h1>Chapter Three: <span class="hl">${esc(c.title)}</span></h1><p>${esc(c.zh)}</p><p class="ex-note">${esc(c.book)}</p></div>
  <div class="row" style="margin-bottom:24px"><label class="row" style="gap:8px">Voice speed <input type="range" id="rate" min="0.5" max="1.2" step="0.1" value="${S.get('rate',0.9)}"></label></div>
  <section class="card"><h2>Summary · 重點摘要</h2><ol class="sum">${c.summary.map(s=>`<li>${esc(s[0])}<span class="zh" lang="zh-Hant">${esc(s[1])}</span></li>`).join('')}</ol></section>
  <section class="card" style="margin-top:24px"><h2>Table 3 · The 14 simple vowels</h2>
    <p>Plus /a/ at low central — on-glide only, not in this table.</p>
    <div style="overflow-x:auto"><table class="sym"><thead><tr><th>Symbol</th><th>5-level description (Table 3)</th><th>3-level height</th><th>Examples</th></tr></thead>
    <tbody>${D.vowels.map(v=>rowHTML(v)).join('')}</tbody></table></div>
  </section>
  <h2 style="margin-top:32px">Key terms · 關鍵詞 <span class="kicker">(${terms.length} cards — tap to flip)</span></h2>
  <div class="flips">${terms.map((t,i)=>`<div class="flip" role="button" tabindex="0" aria-pressed="false" data-i="${i}" aria-label="${esc(t[0])} flip card"><div class="in"><div class="f"><h3>${esc(t[0])}</h3><span class="zh" lang="zh-Hant">${esc(t[1])}</span></div><div class="b"><b>${esc(t[0])}</b><span class="ipa">${esc(t[2])}</span><button class="say" data-say="${esc(t[3])}" aria-label="Play ${esc(t[3])}">🔊 ${esc(t[3])}</button></div></div></div>`).join('')}</div>`;
  $('#rate').oninput=e=>S.set('rate',+e.target.value);
  $$('.flip',main).forEach(f=>{const t=()=>{f.classList.toggle('on');f.setAttribute('aria-pressed',f.classList.contains('on'));if(f.classList.contains('on')){const k='t'+f.dataset.i;if(!st.done[k]){mark(k,1);addXP(2)}}};
    f.onclick=e=>{if(e.target.closest('.say')){e.stopPropagation();say(e.target.closest('.say').dataset.say);return}t()};
    f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}}});
}

/* ---------- QUADRANGLE SVG ---------- */
/* Positions in a 640×400 viewBox. x: front=160, central=310, back=460 (low back a bit left of high back because of the taper). */
function posOf(v){
  const col={front:168,central:312,back:470};
  const y5={high:78,'mid-high':122,mid:188,'mid-low':232,low:300};
  let x=col[v.adv];
  // pair mid central ɝ ɚ and mid-low ʌ ə side by side
  if(v.ipa==='ɝ')x=282; if(v.ipa==='ɚ')x=348;
  if(v.ipa==='ʌ')x=282; if(v.ipa==='ə')x=348;
  if(v.ipa==='a')x=312;
  // taper: back column shifts left as we go down
  if(v.adv==='back')x -= (y5[v.h5]-78)*0.18;
  return {x,y:y5[v.h5]};
}
function quadSVG(opt){
  const m=opt.mode||mode(), sel=opt.selected, hide=opt.hide, compact=opt.compact, place=opt.place;
  const labels=m==='5'
    ?[{t:'High',y:78,strong:true},{t:'Mid-high',y:122},{t:'Mid',y:188,strong:true},{t:'Mid-low',y:232},{t:'Low',y:300,strong:true}]
    :[{t:'High',y:100,strong:true},{t:'Mid',y:210,strong:true},{t:'Low',y:300,strong:true}];
  const topL=130, topR=600, botL=130, botR=500, topY=44, botY=348, midY=160, lowY=260;
  const poly=`${topL},${topY} ${topR},${topY} ${botR},${botY} ${botL},${botY}`;
  // verticals: front/central at x=230, central/back at x=400 (taper the back one)
  const v1t=230,v1b=230, v2t=400, v2b=370;
  let hits=D.vowels.map(v=>{
    const p=posOf(v);
    const on=sel===v.ipa, og=!v.simple;
    const cls=['hit',on?'on':'',og?'onglide':'',hide&&!on?'dim':''].filter(Boolean).join(' ');
    const show=hide? (place||''): `/${esc(v.ipa)}/`;
    return `<g class="${cls}" data-ipa="${esc(v.ipa)}" tabindex="0" role="button" aria-label="${og?'on-glide ':''}/${esc(v.ipa)}/ ${esc(v.desc)}">
      <circle cx="${p.x}" cy="${p.y}" r="${og?16:18}"/>
      <text class="vsym${og?' small':''}" x="${p.x}" y="${p.y}">${hide&&!on?'':esc(v.ipa)}</text>
    </g>`;
  }).join('');
  return `<svg class="quad-svg" viewBox="0 0 680 400" role="img" aria-label="Vowel quadrangle, ${m==='5'?'five':'three'} height levels, with /a/ at low central">
    <polygon points="${poly}" fill="var(--paper)" class="gridline"/>
    <line x1="${v1t}" y1="${topY}" x2="${v1b}" y2="${botY}" class="gridline"/>
    <line x1="${v2t}" y1="${topY}" x2="${v2b}" y2="${botY}" class="gridline"/>
    <line x1="${topL}" y1="${midY}" x2="${topR-(midY-topY)*(topR-botR)/(botY-topY)}" y2="${midY}" class="gridline"/>
    <line x1="${botL}" y1="${lowY}" x2="${topR-(lowY-topY)*(topR-botR)/(botY-topY)}" y2="${lowY}" class="gridline"/>
    ${m==='5'?`<line x1="${topL}" y1="100" x2="${topR-(100-topY)*(topR-botR)/(botY-topY)}" y2="100" class="guide"/>
    <line x1="${topL}" y1="210" x2="${topR-(210-topY)*(topR-botR)/(botY-topY)}" y2="210" class="guide"/>`:''}
    <text class="axis" x="180" y="32" text-anchor="middle">Front</text>
    <text class="axis" x="315" y="32" text-anchor="middle">Central</text>
    <text class="axis" x="500" y="32" text-anchor="middle">Back</text>
    ${labels.map(l=>`<text class="axis${l.strong?' strong':''}" x="118" y="${l.y+4}" text-anchor="end">${l.t}</text>`).join('')}
    <text class="closedopen" x="620" y="58" text-anchor="start">Closed</text>
    <line x1="592" y1="80" x2="592" y2="310" class="gridline"/>
    <polygon points="592,68 586,82 598,82" fill="currentColor"/>
    <polygon points="592,328 586,314 598,314" fill="currentColor"/>
    <text class="closedopen" x="620" y="330" text-anchor="start">Open</text>
    ${hits}
    ${compact?'':''}
  </svg>
  <p class="legend-a">Dashed circle <span class="ipa">/a/</span> at low central = on-glide of <span class="ipa">/aɪ, aʊ/</span> only — not one of the 14 simple vowels. After Fig. 4 (p. 26) and Prof. Shan’s whiteboard.</p>`;
}

function panelFor(ipa){
  const v=V(ipa); if(!v)return `<p>Tap a vowel on the quadrangle.</p>`;
  const m=mode();
  return `<div class="desc-panel">
    <h3 class="ipa">/${esc(v.ipa)}/</h3>
    <div class="meta">
      <span class="pill${v.simple?'':' a'}">${v.simple?'One of the 14 simple vowels':'Not a simple vowel'}</span>
      <span class="pill">${pretty(labH(v,m))} · ${m==='5'?'5-level':'3-level'}</span>
      ${m==='5'&&v.h5!==h3(v.h5)?`<span class="pill">3-level: ${pretty(h3(v.h5))}</span>`:''}
    </div>
    <p><b>${esc(descLine(v,m))} vowel.</b></p>
    <p>${esc(v.desc)}</p>
    ${v.simple?'':`<div class="note-a"><p><b>/a/ is the on-glide of /aɪ/ and /aʊ/</b> (like, time, sight; house, cow, round). It is placed at low central on the quadrangle, but it is not one of the 14 simple vowels, and it seldom occurs as a simple vowel in American English (p. 27).</p></div>`}
    <p style="margin-top:12px">Examples:
      ${v.words.map(w=>`<button class="say" data-say="${esc(w.split(' (')[0])}">🔊 ${esc(w)}</button>`).join(' ')}
    </p>
  </div>`;
}

function lab(a){
  const view=a[0]||'explore';
  const draw=()=>{
    const sel=S.get('labsel',null);
    main.innerHTML=`<div class="section-head"><p class="kicker">Quadrangle · Fig. 4 + /a/</p><h1>Fourteen simple vowels, and <span class="hl">/a/</span> at low central.</h1>
      <p>This chart follows p. 26 (Fig. 4 and Table 3) and Prof. Shan’s whiteboard, which adds the diphthong on-glide /a/ in the empty low-central cell.</p></div>
      ${modebar(`<div class="seg" role="group" aria-label="Lab mode">
        <button aria-pressed="${view==='explore'}" data-h="#/lab/explore">Explore</button>
        <button aria-pressed="${view==='place'}" data-h="#/lab/place">Place the vowels</button>
      </div>`)}
      <div class="quad-wrap">
        <div class="quad-card" id="qbox">${quadSVG({mode:mode(),selected:view==='place'?null:sel})}</div>
        <div class="card" id="pinfo">${view==='place'?'':panelFor(sel)}</div>
      </div>`;
    bindMode(()=>{/* stay */location.hash=location.hash||'#/lab';draw()});
    $$('[data-h]',main).forEach(b=>b.onclick=()=>location.hash=b.dataset.h);
    if(view==='explore'){
      if(!sel)$('#pinfo').innerHTML=`<p class="kicker">Tap a symbol</p><p>Start with a front vowel, then compare it with its back partner at the same height — or tap dashed <span class="ipa">/a/</span> to see why it is on the chart at all.</p>`;
      $$('.hit',main).forEach(g=>{
        const pick=()=>{S.set('labsel',g.dataset.ipa);draw();const v=V(g.dataset.ipa);if(v&&v.words[0])say(v.words[0].split(' (')[0])};
        g.onclick=pick; g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}};
      });
      $$('.say',main).forEach(b=>b.onclick=()=>say(b.dataset.say));
    } else placeGame();
  };
  function placeGame(){
    const pool=shuffle(simples().concat(V('a')?[V('a')]:[]));
    let i=0,n=0;
    const step=()=>{
      if(i>=pool.length){
        $('#pinfo').innerHTML=`<h2>${n}/${pool.length} placed</h2><p>${n===pool.length?'Perfect — including /a/ at low central.':'Review the ones you missed on Explore mode.'}</p><button class="btn primary" id="again">Place them again</button>`;
        $('#again').onclick=()=>{i=0;n=0;step()};
        return;
      }
      const v=pool[i];
      $('#pinfo').innerHTML=`<p class="kicker">Place ${i+1} / ${pool.length}</p>
        <p class="prompt-ipa">/${esc(v.ipa)}/</p>
        <p>${v.simple?esc(v.desc):'On-glide of /aɪ, aʊ/ — not one of the 14.'}</p>
        <p>Tap its place on the quadrangle.</p>
        <div class="fb" id="fb"></div>`;
      $('#qbox').innerHTML=quadSVG({mode:mode(),selected:null,hide:true,place:true});
      $$('.hit',main).forEach(g=>g.onclick=()=>{
        const ok=g.dataset.ipa===v.ipa;
        $$('.hit',main).forEach(x=>x.style.pointerEvents='none');
        if(ok){n++;addXP(8);mark('p'+v.ipa,1);g.classList.add('on')}
        else {
          g.classList.add('dim');
          const right=$(`.hit[data-ipa="${CSS.escape(v.ipa)}"]`,main);
          if(right)right.classList.add('on');
        }
        const fb=$('#fb');fb.className='fb show '+(ok?'ok':'no');
        fb.innerHTML=`<b>${ok?'✓ Right place':'✗ That’s /'+g.dataset.ipa+'/'}</b> /${esc(v.ipa)}/ is ${esc(descLine(v,mode()))} (${v.simple?'one of the 14':'on-glide only'}).`;
        live(fb.textContent);
        setTimeout(()=>{i++;step()},900);
      });
    };
    step();
  }
  draw();
}

/* ---------- CHALLENGE ---------- */
function fieldsFor(v,m){
  const h=labH(v,m);
  return {
    height:h,
    adv:v.adv,
    rounded:v.rounded==null?null:(v.rounded?'rounded':'unrounded'),
    tense:v.tense==null?null:(v.tense?'tense':'lax'),
    retro:v.simple?(v.retro?'retroflex':'nonretroflex'):null
  };
}
function challenge(a){
  const set=a[0]||'exam'; // exam = III.6, all = all 14, mix = words+symbols
  const m=mode();
  const start=()=>{
    let items;
    if(set==='exam')items=D.examWords.map(w=>({kind:'word',word:w.word,v:V(w.ipa)}));
    else if(set==='all')items=simples().map(v=>({kind:'ipa',v}));
    else {
      items=simples().map(v=>({kind:Math.random()<.5?'word':'ipa',word:v.words[0].split(' (')[0],v}));
      items.push({kind:'special',v:V('a')});
    }
    items=shuffle(items);
    let i=0,n=0;
    const draw=()=>{
      main.innerHTML=`<div class="section-head"><p class="kicker">Challenge · 描述母音</p>
        <h1>${set==='exam'?'Textbook III.6: <span class="hl">describe the vowel.</span>':'Name every <span class="hl">descriptor.</span>'}</h1>
        <p>${set==='exam'?'The eight words from Question 7, pp. 31 — with the five-level labels the book asks for.':'Tap every label that Table 3 uses. /a/ appears in the mixed set as a special item.'}</p></div>
        ${modebar(`<div class="seg" role="group" aria-label="Item set">
          <button aria-pressed="${set==='exam'}" data-h="#/challenge/exam">Textbook III.6</button>
          <button aria-pressed="${set==='all'}" data-h="#/challenge/all">All 14 symbols</button>
          <button aria-pressed="${set==='mix'}" data-h="#/challenge/mix">Mixed + /a/</button>
        </div>`)}
        <div id="cbody"></div>`;
      bindMode(()=>challenge([set]));
      $$('[data-h]',main).forEach(b=>b.onclick=()=>location.hash=b.dataset.h);
      step();
    };
    const step=()=>{
      const body=$('#cbody');
      if(i>=items.length){
        body.innerHTML=`<div class="card"><h2>Score: <span class="hl">${n}/${items.length}</span></h2>
          <p>${m==='5'?'You used the full five height levels.':'Simple mode — try Challenge (5 levels) next, that’s the book’s wording on the midterm-style question.'}</p>
          <div class="row"><button class="btn primary" id="again">Again</button>
            ${m==='5'?'':`<a class="btn" href="#/challenge/${set}" id="to5">Switch to 5 levels</a>`}
            <a class="btn" href="#/lab">Review the quadrangle</a></div></div>`;
        $('#again').onclick=()=>challenge([set]);
        const t=$('#to5'); if(t)t.onclick=e=>{e.preventDefault();setMode('5');challenge([set])};
        return;
      }
      const it=items[i], v=it.v;
      const ans=fieldsFor(v,m);
      if(it.kind==='special'){
        body.innerHTML=`<div class="card"><div class="progress"><span>${i+1} / ${items.length}</span><span>Special</span></div>
          <p class="prompt-ipa">/a/</p>
          <p class="q">Is /a/ one of the 14 simple vowels, and where does it belong?</p>
          <p class="kicker">1. Status</p>
          <div class="chips" data-g="st">${[['no','Not one of the 14 — on-glide of /aɪ, aʊ/ only'],['yes','One of the 14 simple vowels']].map(([k,l])=>`<button type="button" data-v="${k}">${l}</button>`).join('')}</div>
          <p class="kicker">2. Place</p>
          <div class="chips" data-g="pl">${[['low central','Low central'],['low front','Low front'],['low back','Low back'],['mid central','Mid central']].map(([k,l])=>`<button type="button" data-v="${k}">${l}</button>`).join('')}</div>
          <div class="row"><button class="btn primary" id="checkBtn">Check</button></div>
          <div class="fb" id="fb"></div>
          <div class="row" style="margin-top:16px"><button class="btn blue" id="nextBtn" hidden>Next →</button></div>
        </div>`;
        $$('.chips button',body).forEach(b=>b.onclick=()=>{$$(`button`,b.parentNode).forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')});
        $('#checkBtn').onclick=()=>{
          const stv=$('[data-g="st"] [aria-pressed="true"]',body), pl=$('[data-g="pl"] [aria-pressed="true"]',body);
          const ok=stv&&stv.dataset.v==='no'&&pl&&pl.dataset.v==='low central';
          $$('.chips button',body).forEach(x=>x.disabled=true);
          if(stv)stv.classList.add(stv.dataset.v==='no'?'ok':'no');
          if(pl)pl.classList.add(pl.dataset.v==='low central'?'ok':'no');
          if(ok){n++;addXP(12);mark('ca',1)}
          const fb=$('#fb');fb.className='fb show '+(ok?'ok':'no');
          fb.innerHTML=`<b>${ok?'✓ Correct':'✗ Not quite'}</b> /a/ is <b>not</b> one of the 14 simple vowels. It sits at <b>low central</b> and is only the on-glide of /aɪ, aʊ/ (p. 27). It seldom occurs as a simple vowel in American English.`;
          live(fb.textContent);$('#checkBtn').disabled=true;$('#nextBtn').hidden=false;$('#nextBtn').focus();
        };
        $('#nextBtn').onclick=()=>{i++;step()};
        return;
      }
      const title=it.kind==='word'?it.word:`/${v.ipa}/`;
      body.innerHTML=`<div class="card"><div class="progress"><span>${i+1} / ${items.length}</span><span>${m==='5'?'5-level challenge':'3-level simple'}</span></div>
        ${it.kind==='word'?`<p class="prompt-word">${esc(it.word)}</p><p>Describe the vowel in <b>${esc(it.word)}</b>.</p>`
          :`<p class="prompt-ipa">/${esc(v.ipa)}/</p><p>Describe /${esc(v.ipa)}/.</p>`}
        ${chipGroup('height','Tongue height',heightOpts(m).map(h=>[h,pretty(h)]))}
        ${chipGroup('adv','Advancement',ADV.map(x=>[x,pretty(x)]))}
        ${chipGroup('rounded','Lip rounding',[['rounded','Rounded'],['unrounded','Unrounded']])}
        ${chipGroup('tense','Tenseness',[['tense','Tense'],['lax','Lax']])}
        ${chipGroup('retro','Retroflexion',[['retroflex','Retroflex (schwar)'],['nonretroflex','Nonretroflex']])}
        <div class="row"><button class="btn primary" id="checkBtn">Check</button><button class="btn" id="hintBtn">Hint: play a word</button></div>
        <div class="fb" id="fb"></div>
        <div class="row" style="margin-top:16px"><button class="btn blue" id="nextBtn" hidden>Next →</button></div>
      </div>`;
      $$('.chips button',body).forEach(b=>b.onclick=()=>{$$(`button`,b.parentNode).forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')});
      $('#hintBtn').onclick=()=>say((it.word||v.words[0]).split(' (')[0]);
      $('#checkBtn').onclick=()=>{
        const pick=g=>{const b=$(`[data-g="${g}"] [aria-pressed="true"]`,body);return b?b.dataset.v:null};
        const got={height:pick('height'),adv:pick('adv'),rounded:pick('rounded'),tense:pick('tense'),retro:pick('retro')};
        let ok=got.height===ans.height&&got.adv===ans.adv&&got.rounded===ans.rounded&&got.tense===ans.tense&&got.retro===ans.retro;
        ['height','adv','rounded','tense','retro'].forEach(g=>{
          $$('[data-g="'+g+'"] button',body).forEach(b=>{
            b.disabled=true;
            if(b.dataset.v===ans[g])b.classList.add('ok');
            else if(b.getAttribute('aria-pressed')==='true')b.classList.add('no');
          });
        });
        if(ok){n++;addXP(12);mark('c'+m+v.ipa+(it.word||''),1)}
        const fb=$('#fb');fb.className='fb show '+(ok?'ok':'no');
        const ipaShow=it.kind==='word'?` The vowel is <span class="ipa">/${esc(v.ipa)}/</span>.`:'';
        fb.innerHTML=`<b>${ok?'✓ Correct':'✗ Not quite'}</b>${ipaShow} Full description: <b>${esc(descLine(v,m))}</b> vowel.${v.stress?' ('+v.stress+')':''}`;
        live(fb.textContent);$('#checkBtn').disabled=true;$('#nextBtn').hidden=false;$('#nextBtn').focus();
        if(it.kind==='word'){/* reveal ipa */}
      };
      $('#nextBtn').onclick=()=>{i++;step()};
    };
    function chipGroup(g,label,opts){
      return `<p class="kicker">${esc(label)}</p><div class="chips" data-g="${g}" role="group" aria-label="${esc(label)}">${opts.map(([k,l])=>`<button type="button" data-v="${esc(k)}">${esc(l)}</button>`).join('')}</div>`;
    }
    draw();
  };
  start();
}

/* ---------- DIPHTHONGS ---------- */
function diphSVG(d){
  const a=V(d.from), b=V(d.to), pa=posOf(a), pb=posOf(b);
  const raw=quadSVG({mode:mode(),selected:null,compact:true});
  const inner=raw.replace(/<svg[^>]*>/,'').replace(/<\/svg>[\s\S]*$/,'');
  const id='ar'+d.ipa.replace(/[^a-zA-Z0-9]/g,'');
  return `<svg class="quad-svg path-svg" viewBox="0 0 680 400" aria-label="Glide path of /${d.ipa}/">
    ${inner}
    <defs><marker id="${id}" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><polygon points="0 0, 8 4, 0 8" fill="var(--blue)"/></marker></defs>
    <line x1="${pa.x}" y1="${pa.y}" x2="${pb.x}" y2="${pb.y}" stroke="var(--blue)" stroke-width="3.5" marker-end="url(#${id})"/>
    <text class="axis strong" x="${(pa.x+pb.x)/2}" y="${(pa.y+pb.y)/2-14}" text-anchor="middle" fill="var(--blue)">/${esc(d.ipa)}/</text>
  </svg>`;
}
function diph(){
  main.innerHTML=`<div class="section-head"><p class="kicker">Diphthongs · Fig. 5</p><h1>Three glides, one <span class="hl">on-glide /a/</span>.</h1>
    <p>This book (K.K.) classifies three diphthongs: /aɪ/, /aʊ/, and /ɔɪ/. The low central /a/ is only the starting segment of /aɪ, aʊ/; it is not one of the 14 simple vowels.</p></div>
    ${modebar()}
    <div class="note-a" style="margin-bottom:24px"><p><b>On-glide and off-glide.</b> The first part of the diphthong is the on-glide; the ending part is the off-glide. Together they fuse into one complex vowel. /aɪ/ = /a/ + /ɪ/; /aʊ/ = /a/ + /ʊ/; /ɔɪ/ = /ɔ/ + /ɪ/.</p></div>
    <div class="grid g2" style="grid-template-columns:1fr">${D.diphthongs.map(d=>`<section class="card" style="margin-bottom:16px">
      <h2 class="ipa">/${esc(d.ipa)}/ <button class="say" data-say="${esc(d.words[0])}">🔊 ${esc(d.words.join(', '))}</button></h2>
      ${diphSVG(d)}
      <ul>
        <li><b>Tongue:</b> ${esc(d.move.tongue)}</li>
        <li><b>Lips:</b> ${esc(d.move.lips)}</li>
        <li><b>Jaw:</b> ${esc(d.move.jaw)}</li>
      </ul>
    </section>`).join('')}</div>`;
  bindMode(()=>diph());
  $$('.say',main).forEach(b=>b.onclick=()=>say(b.dataset.say));
}

/* ---------- EXERCISES ---------- */
function ex(a){
  const type=a[0]||'tf', md=a[1]||'practice';
  main.innerHTML=`<div class="section-head"><p class="kicker">Exercises · 課本練習 pp. 30–32</p>
    <h1>${type==='tf'?'True or <span class="hl">False</span>':type==='fill'?'Fill in the <span class="hl">blanks</span>':'Questions · <span class="hl">model answers</span>'}</h1>
    <p>Exact items from the textbook. The study key is taken from Chapter 3 itself (no official printed answer sheet for Ch. 3 was provided).</p></div>
    <p class="ex-note">Watch T/F 10: the two schwars are /ɝ, ɚ/, but the sentence swaps which one is stressed.</p>
    <div class="row" style="margin-bottom:24px;gap:16px">
      <div class="seg" role="group" aria-label="Type">${[['tf','True/False'],['fill','Fill-in'],['q','Questions']].map(t=>`<button aria-pressed="${t[0]===type}" data-h="#/ex/${t[0]}/${md}">${t[1]}</button>`).join('')}</div>
      ${type!=='q'?`<div class="seg" role="group" aria-label="Mode">${['practice','exam'].map(m=>`<button aria-pressed="${m===md}" data-h="#/ex/${type}/${m}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div>`:''}
    </div><div id="exbody"></div>`;
  $$('[data-h]',main).forEach(b=>b.onclick=()=>location.hash=b.dataset.h);
  const body=$('#exbody');
  if(type==='q'){
    body.innerHTML=D.questions.map((q,i)=>`<details class="card qa" style="margin-bottom:16px"><summary>${i+1}. ${esc(q[0])}</summary><div class="model"><span class="badge">Study key</span><p>${q[1]}</p>${i===5||i===6?'<p><a class="btn" href="#/lab">Open the quadrangle →</a> <a class="btn primary" href="#/challenge/exam">Do III.6 in Challenge mode →</a></p>':''}</div></details>`).join('');
    return;
  }
  const items=type==='tf'?D.tf:D.fill;
  if(md==='practice'){let i=0;
    const draw=()=>{if(i>=items.length){const n=items.filter((_,k)=>st.done[`e${type}${k}`]).length;body.innerHTML=`<div class="card"><h2>Done! ${n}/${items.length} correct so far</h2><div class="row"><button class="btn primary" id="again">Practise again</button><a class="btn" href="#/ex/${type}/exam">Try exam mode</a></div></div>`;$('#again').onclick=()=>{i=0;draw()};return}
      const it=items[i];
      body.innerHTML=`<div class="card"><div class="progress"><span>${type==='tf'?'T/F':'Fill-in'} ${i+1} / ${items.length}</span></div>
      ${type==='tf'?`<p class="q ipa">${i+1}. ${esc(it[0])}</p><div class="tfb"><button class="btn" data-v="1">T · True</button><button class="btn" data-v="0">F · False</button></div>`
      :`<p class="q ipa">${i+1}. ${fillHTML(it,'b')}</p><div class="row"><button class="btn primary" id="checkBtn">Check</button><button class="btn" id="showBtn">Show answer</button></div>`}
      <div class="fb" id="fb" aria-live="polite"></div><div class="row" style="margin-top:16px"><button class="btn blue" id="nextBtn" hidden>Next →</button></div></div>`;
      const fb=$('#fb'),fin=(ok,msg)=>{fb.className='fb show '+(ok?'ok':'no');fb.innerHTML=msg;live((ok?'Correct. ':'Not quite. ')+fb.textContent);$('#nextBtn').hidden=false;$('#nextBtn').focus();mark(`e${type}${i}`,ok);if(ok)addXP(10)};
      if(type==='tf'){$$('[data-v]',body).forEach(b=>b.onclick=()=>{const v=b.dataset.v==='1',ok=v===it[1];$$('[data-v]',body).forEach(x=>x.disabled=true);fin(ok,`<b>${ok?'✓ Correct':'✗ Not quite'} — the answer is ${it[1]?'T (True)':'F (False)'}.</b> ${esc(it[2])}`)})}
      else{const ins=$$('input',body);ins[0].focus();ins.forEach(x=>x.onkeydown=e=>{if(e.key==='Enter')$('#checkBtn').click()});
        $('#checkBtn').onclick=()=>{const r=checkFill(it,ins.map(x=>x.value));ins.forEach((x,k)=>x.className=r[k]?'ok':'no');const ok=r.every(Boolean);$('#checkBtn').disabled=true;$('#showBtn').disabled=true;fin(ok,`<b>${ok?'✓ Correct':'✗ Not quite'}</b> Key: ${keyText(it)}${it[2]?'<br><small>'+esc(it[2])+'</small>':''}`)};
        $('#showBtn').onclick=()=>{ins.forEach((x,k)=>{x.value=it[1][k][0];x.className='no'});$('#checkBtn').disabled=true;$('#showBtn').disabled=true;fin(false,`<b>Answer</b> ${keyText(it)}`)}}
      $('#nextBtn').onclick=()=>{i++;draw()}};draw()}
  else{body.innerHTML=`<form id="exam" class="card"><p class="kicker">Exam mode — answer everything, then submit. No hints.</p>${items.map((it,k)=>`<div class="exq" style="padding:12px 0;border-bottom:1px solid var(--line)">${type==='tf'?`<p class="q ipa" style="font-size:1.1rem">${k+1}. ${esc(it[0])}</p><div class="seg" role="radiogroup" aria-label="Answer ${k+1}"><button type="button" aria-pressed="false" data-k="${k}" data-v="1">T</button><button type="button" aria-pressed="false" data-k="${k}" data-v="0">F</button></div>`:`<p class="q ipa" style="font-size:1.1rem">${k+1}. ${fillHTML(it,'x'+k+'_')}</p>`}<div class="fb" data-fb="${k}"></div></div>`).join('')}
    <div class="row" style="margin-top:16px"><button class="btn primary" id="submitBtn" type="submit">Submit</button></div><div id="res" aria-live="polite"></div></form>`;
    const ans={};$$('[data-v]',body).forEach(b=>b.onclick=()=>{ans[b.dataset.k]=b.dataset.v==='1';$$(`[data-k="${b.dataset.k}"]`,body).forEach(x=>x.setAttribute('aria-pressed',x===b))});
    $('#exam').onsubmit=e=>{e.preventDefault();let n=0;items.forEach((it,k)=>{let ok,msg;const f=$(`[data-fb="${k}"]`,body);
      if(type==='tf'){ok=ans[k]===it[1];msg=`Answer: <b>${it[1]?'T':'F'}</b> — ${esc(it[2])}`}else{const ins=$$(`input[id^="x${k}_"]`,body);const r=checkFill(it,ins.map(x=>x.value));ins.forEach((x,j)=>x.className=r[j]?'ok':'no');ok=r.every(Boolean);msg='Key: '+keyText(it)}
      if(ok)n++;mark(`e${type}${k}`,ok);f.className='fb show '+(ok?'ok':'no');f.innerHTML=(ok?'✓ ':'✗ ')+msg});
      addXP(n*5);const p=Math.round(100*n/items.length);$('#res').innerHTML=`<h2 style="margin-top:16px">Score: <span class="hl">${n}/${items.length} (${p}%)</span></h2>`;live(`Score ${n} out of ${items.length}`);$('#submitBtn').disabled=true}}
}

/* ---------- BATTLE ---------- */
function battlePool(){
  const m=mode();
  const Q=[];
  simples().forEach(v=>{
    const h=labH(v,m);
    const opts=shuffle(Array.from(new Set([h,...heightOpts(m)]))).slice(0,4);
    if(!opts.includes(h))opts[0]=h;
    Q.push({q:`What is the tongue height of /${v.ipa}/?`,opts:opts.map(pretty),a:opts.indexOf(h),exp:`/${v.ipa}/ is ${descLine(v,m)}.`});
    const ad=shuffle(Array.from(new Set([v.adv,...ADV])));
    Q.push({q:`/${v.ipa}/ is a ___ vowel (advancement).`,opts:ad.map(pretty),a:ad.indexOf(v.adv),exp:`/${v.ipa}/ is ${v.adv}.`});
    const r=v.rounded?'rounded':'unrounded';
    Q.push({q:`Are the lips rounded or unrounded for /${v.ipa}/?`,opts:['Rounded','Unrounded'],a:v.rounded?0:1,exp:`/${v.ipa}/ is ${r}.`});
    const t=v.tense?'Tense':'Lax';
    Q.push({q:`Is /${v.ipa}/ tense or lax?`,opts:['Tense','Lax'],a:v.tense?0:1,exp:`/${v.ipa}/ is ${t.toLowerCase()}.`});
  });
  D.examWords.forEach(w=>{
    const v=V(w.ipa);
    const distractors=simples().filter(x=>x.ipa!==v.ipa).slice(0,3).map(x=>'/'+x.ipa+'/');
    const opts=shuffle(['/'+v.ipa+'/',...distractors]);
    Q.push({q:'The vowel in “'+w.word+'” is:',opts,a:opts.indexOf('/'+v.ipa+'/'),exp:'“'+w.word+'” is /'+v.ipa+'/ — '+descLine(v,m)+'.'});
  });
  Q.push({q:'Is /a/ one of the 14 simple vowels?',opts:['Yes','No — it is only the on-glide of /aɪ, aʊ/'],a:1,exp:'/a/ sits at low central but is not one of the 14 simple vowels.'});
  Q.push({q:'Where is /a/ placed on the quadrangle?',opts:['Low front','Low central','Low back','Mid central'],a:1,exp:'Low central — on-glide of /aɪ, aʊ/ only.'});
  Q.push({q:'The three K.K. diphthongs in this book are:',opts:['/aɪ, aʊ, ɔɪ/','/eɪ, oʊ, ɔɪ/','/aɪ, oʊ, ju/','/ɪə, eə, ʊə/'],a:0,exp:'This book classifies three diphthongs: /aɪ, aʊ, ɔɪ/.'});
  D.tf.forEach(t=>Q.push({q:t[0],opts:['True','False'],a:t[1]?0:1,exp:t[2]}));
  return shuffle(Q);
}
function battle(){
  const Q=battlePool().slice(0,12);
  let i=0,score=0,streak=0;
  const draw=()=>{
    if(i>=Q.length){
      st.battle.push(score);save();
      main.innerHTML=`<div class="section-head"><p class="kicker">Quiz Battle</p><h1>Score: <span class="hl">${score}</span> pts</h1></div>
        <div class="card"><p>Best so far: ${Math.max(...st.battle)} pts. Height mode was ${mode()==='5'?'5-level challenge':'3-level simple'}.</p>
        <div class="row"><button class="btn primary" id="again">Battle again</button><a class="btn" href="#/challenge/exam">III.6 challenge</a></div></div>`;
      $('#again').onclick=()=>battle();
      return;
    }
    const q=Q[i];
    // resolve opts/a if needed
    let opts=q.opts, a=typeof q.a==='function'?q.a:q.a;
    main.innerHTML=`<div class="section-head"><p class="kicker">Quiz Battle · ${i+1}/${Q.length}</p>
      <h1>Point <span class="hl">speed</span> and streaks.</h1></div>
      ${modebar()}
      <div class="card" style="text-align:center">
        <div class="progress"><span>${i+1} / ${Q.length}</span><span class="timer" id="bt">8.0</span></div>
        <div class="count"><i id="bar" style="width:100%"></i></div>
        <p class="q ipa" style="margin-top:16px">${esc(q.q)}</p>
        <div class="answers">${opts.map((o,j)=>`<button class="ans k${j%4}" data-j="${j}"><span class="shape">${'▲◆●■'[j%4]}</span> <span class="ipa">${esc(o)}</span></button>`).join('')}</div>
        <div class="fb" id="fb"></div>
      </div>`;
    bindMode(()=>battle());
    let left=80, locked=false;
    const t=setInterval(()=>{left--;const s=(left/10).toFixed(1);if($('#bt'))$('#bt').textContent=s;if($('#bar'))$('#bar').style.width=(left/80*100)+'%';if(left<=0)pick(-1)},100);
    timers.push(t);
    function pick(j){
      if(locked)return;locked=true;clearInterval(t);
      const ok=j===a;
      if(ok){streak++;const pts=10+Math.round(left/8)+Math.min(streak*2,10);score+=pts;addXP(5)}
      else streak=0;
      $$('.ans',main).forEach((b,k)=>{b.disabled=true;if(k===a)b.classList.add('right');if(k===j&&!ok)b.classList.add('dim')});
      const fb=$('#fb');fb.className='fb show '+(ok?'ok':'no');
      fb.innerHTML=`<b>${ok?'✓ +points':'✗'}</b> ${esc(q.exp)} · Score ${score} · streak ${streak}`;
      live(fb.textContent);
      setTimeout(()=>{i++;draw()},1200);
    }
    $$('.ans',main).forEach(b=>b.onclick=()=>pick(+b.dataset.j));
  };
  draw();
}

/* ---------- MOCK ---------- */
function mock(){
  const m=mode();
  const tf=shuffle(D.tf).slice(0,6);
  const fill=shuffle(D.fill).slice(0,4);
  const words=shuffle(D.examWords);
  const special={q:'Is /a/ one of the 14 simple vowels, and where is it on the quadrangle?',opts:['Yes — low back','Yes — low central','No — low central, on-glide of /aɪ, aʊ/ only','No — mid central schwa'],a:2,exp:'/a/ is not one of the 14. It is low central and only the on-glide of /aɪ, aʊ/.'};
  const desc=words.map(w=>{
    const v=V(w.ipa);const line=descLine(v,m)+' vowel';
    const others=shuffle(simples().filter(x=>x.ipa!==v.ipa)).slice(0,3).map(x=>descLine(x,m)+' vowel');
    const opts=shuffle([line,...others]);
    return {kind:'desc',word:w.word,ipa:v.ipa,opts,a:opts.indexOf(line),exp:`“${w.word}” is /${v.ipa}/ — ${line}.`};
  });
  const Q=[...tf.map(t=>({kind:'tf',t})),...fill.map(f=>({kind:'fill',f})),...desc.map(d=>({kind:'desc',...d})),{kind:'mc',...special}];
  let left=20*60;
  main.innerHTML=`<div class="section-head"><p class="kicker">Mock quiz</p><h1>A mixed <span class="hl">${Q.length}-item</span> check.</h1>
    <p>6 True/False · 4 fill-ins · 8 textbook-word descriptions (${m==='5'?'5-level':'3-level'}) · 1 item on /a/. Suggested time 20 minutes.</p></div>
    ${modebar(`<span class="timer" id="mt">20:00</span><button class="btn" id="newMock">New test</button>`)}
    <form id="mockf">${Q.map((q,k)=>{
      if(q.kind==='tf')return `<div class="card" style="margin-bottom:12px"><p class="kicker">${k+1} · True/False</p><p class="q ipa">${esc(q.t[0])}</p><div class="seg" role="radiogroup">${['True','False'].map((o,j)=>`<button type="button" aria-pressed="false" data-mk="${k}" data-j="${j}">${o}</button>`).join('')}</div><div class="fb" data-mfb="${k}"></div></div>`;
      if(q.kind==='fill')return `<div class="card" style="margin-bottom:12px"><p class="kicker">${k+1} · Fill in</p><p class="q ipa">${fillHTML(q.f,'m'+k+'_')}</p><div class="fb" data-mfb="${k}"></div></div>`;
      return `<div class="card" style="margin-bottom:12px"><p class="kicker">${k+1} · ${q.kind==='desc'?'Describe “'+esc(q.word)+'”':'/a/'}</p><p class="q">${q.kind==='desc'?`The vowel in “${esc(q.word)}” is:`:esc(q.q)}</p><div class="seg" role="radiogroup">${q.opts.map((o,j)=>`<button type="button" aria-pressed="false" data-mk="${k}" data-j="${j}" class="ipa">${esc(o)}</button>`).join('')}</div><div class="fb" data-mfb="${k}"></div></div>`;
    }).join('')}
    <button class="btn primary" id="submitMock" type="submit">Submit test</button></form><div id="mres" aria-live="polite"></div>`;
  bindMode(()=>mock());
  const ans={};$$('[data-mk]').forEach(b=>b.onclick=()=>{ans[b.dataset.mk]=+b.dataset.j;$$(`[data-mk="${b.dataset.mk}"]`).forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('#newMock').onclick=()=>mock();
  timers.push(setInterval(()=>{left--;if($('#mt'))$('#mt').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(left<=0)$('#submitMock').click()},1000));
  $('#mockf').onsubmit=e=>{e.preventDefault();clearTimers();let n=0;const miss=[];
    Q.forEach((q,k)=>{let ok,key;
      if(q.kind==='fill'){const ins=$$(`input[id^="m${k}_"]`);const r=checkFill(q.f,ins.map(x=>x.value));ins.forEach((x,j)=>x.className=r[j]?'ok':'no');ok=r.every(Boolean);key=keyText(q.f)}
      else if(q.kind==='tf'){ok=ans[k]===(q.t[1]?0:1);key=(q.t[1]?'True':'False')+' — '+esc(q.t[2])}
      else{ok=ans[k]===q.a;key=esc(q.opts[q.a])+' — '+esc(q.exp)}
      if(ok)n++;else miss.push(`<li><b>Q${k+1}.</b> ${key}</li>`);
      const f=$(`[data-mfb="${k}"]`);f.className='fb show '+(ok?'ok':'no');f.innerHTML=(ok?'✓ ':'✗ ')+key});
    const p=Math.round(100*n/Q.length);st.mock.push(p);addXP(n*3);$('#submitMock').disabled=true;
    $('#mres').innerHTML=`<div class="card" style="margin-top:16px"><h2>Score: <span class="hl">${n}/${Q.length} · ${p}%</span></h2>${miss.length?`<h3>Review your ${miss.length} mistake${miss.length>1?'s':''}</h3><ol class="review">${miss.join('')}</ol>`:'<p>Perfect score! 🎉</p>'}<button class="btn primary" id="again2">New mock</button></div>`;
    $('#again2').onclick=()=>mock();$('#mres').scrollIntoView();live(`Score ${p} percent`)}
}

hud();go();
})();
