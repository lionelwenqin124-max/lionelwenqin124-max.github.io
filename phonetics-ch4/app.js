(function(){
'use strict';
const D=window.DATA, $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const main=$('#main'), P='phon4_';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const C=ipa=>D.consonants.find(c=>c.ipa===ipa);
const figSrc=f=>(window.FIG8&&FIG8[f.id])||f.file;
const PLACES=["bilabial","labiodental","interdental","alveolar","palatal","velar","glottal"];
const PLACE_NAME={bilabial:"Bilabial",labiodental:"Labiodental",interdental:"Interdental",alveolar:"Alveolar",palatal:"Palatal",velar:"Velar",glottal:"Glottal","bilabial-velar":"Bilabial-Velar"};
const MANNER_NAME={stop:"Stops",fricative:"Fricatives",affricate:"Affricates",nasal:"Nasals",liquid:"Liquids",glide:"Glides"};
const pretty=s=>s?s.replace(/(^|[\s(-])\w/g,c=>c.toUpperCase()):'';
const descOf=c=>pretty(c.voice)+' '+pretty(c.place)+' '+(c.mannerFull||pretty(c.manner));
const chartPlace=c=>(c.alsoPlace&&c.alsoPlace[0])||c.place;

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

/* ---------- answer checking ---------- */
const norm=s=>String(s).toLowerCase().replace(/\(.*?\)/g,' ').replace(/[^a-z\u00c0-\u024f\u0250-\u02af\u1d00-\u1d7f\u1dc0-\u1dffʃʒθðŋ -]/g,' ').replace(/\b(the|a|an)\b/g,' ').replace(/\s+/g,' ').trim();
function ipaNorm(s){return String(s).normalize('NFC').replace(/[\/\[\].,;:()]/g,' ').replace(/ʧ/g,'tʃ').replace(/ʤ/g,'dʒ').replace(/š/g,'ʃ').replace(/ž/g,'ʒ').replace(/\s+/g,' ').trim()}
function okBlank(v,acc){const n=norm(v);if(!n)return false;return acc.some(a=>{const na=norm(a);return na===n||na+'s'===n||na===n+'s'||ipaNorm(v).replace(/ /g,'')===ipaNorm(a).replace(/ /g,'')})}
function okIpaTok(v,acc){const n=ipaNorm(v).replace(/ /g,'');return !!n&&acc.some(a=>ipaNorm(a).replace(/ /g,'')===n)}
function checkFill(item,vals){
  const acc=item[1], typ=item[3];
  if(typ==='sib'){
    const first=okBlank(vals[0],acc[0]);
    const pairs=[[1,2],[3,4],[5,6]];
    const used=new Set();
    const rest=pairs.map(([i,j])=>{
      const a=ipaNorm(vals[i]||'').replace(/ /g,''), b=ipaNorm(vals[j]||'').replace(/ /g,'');
      if(!a||!b)return false;
      let hit=-1;
      pairs.forEach((pj,k)=>{
        if(hit>=0||used.has(k))return;
        const A=acc[pj[0]], B=acc[pj[1]];
        if((okIpaTok(a,A)&&okIpaTok(b,B))||(okIpaTok(a,B)&&okIpaTok(b,A)))hit=k;
      });
      if(hit>=0)used.add(hit);
      return hit>=0;
    });
    return [first,...rest.flatMap((ok,k)=>[ok,ok])];
  }
  const any=typ==='any';const res=[];
  if(any){const used=new Set();vals.forEach(v=>{let hit=-1;acc.forEach((a,i)=>{if(hit<0&&!used.has(i)&&okBlank(v,a))hit=i});if(hit>=0)used.add(hit);res.push(hit>=0)})}
  else vals.forEach((v,i)=>res.push(okBlank(v,acc[i])));
  return res;
}
function fillHTML(item,idp){let i=0;return esc(item[0]).replace(/___/g,()=>`<label class="sr" for="${idp}${i}">blank ${i+1}</label><input id="${idp}${i++}" autocomplete="off" autocapitalize="off" spellcheck="false" class="ipa">`)}
const keyText=item=>{let i=0;return esc(item[0]).replace(/___/g,()=>'<u><b>'+esc(item[1][i++][0])+'</b></u>')};

function placeOk(v,c){
  const n=norm(v).replace(/[-\s]+/g,' ');
  const want=norm(c.place).replace(/[-\s]+/g,' ');
  if(n===want)return true;
  if(c.place==='bilabial-velar')return /^(bilabial velar|labial velar|bilabial-velar|labial-velar)$/.test(n);
  return false;
}
function mannerOk(v,c){
  const n=norm(v);
  const full=norm(c.mannerFull||c.manner);
  if(n===full||n===norm(c.manner))return true;
  if(c.manner==='stop')return /^(stop|plosive|stops|plosives|stop plosive)$/.test(n);
  if(c.manner==='liquid')return n.includes('liquid')||n===norm(c.liquid||'')||n==='retroflex'||n==='lateral'||n==='rhotic';
  if(c.manner==='glide')return n==='glide'||n==='semivowel'||n==='semi vowel';
  return n.includes(norm(c.manner));
}
function voiceOk(v,c){const n=norm(v);return n===c.voice||(c.voice==='voiceless'&&(n==='vl'||n==='unvoiced'))||(c.voice==='voiced'&&n==='vd')}

/* ---------- router ---------- */
const routes={'':home,learn,lab,chart:lab,challenge,figs,ex,battle,mock};
function go(){clearTimers();if(window.IRIS)IRIS.stop();else try{speechSynthesis.cancel()}catch(e){}
 const h=location.hash.replace(/^#\/?/,'').split('/');const r=routes[h[0]]?h[0]:'';
 $$('[data-nav]').forEach(a=>{const on=a.dataset.nav===r||(a.dataset.nav==='lab'&&r==='chart');if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 routes[r](h.slice(1));window.scrollTo(0,0);if(r)main.focus({preventScroll:true})}
window.addEventListener('hashchange',go);
$('#themeBtn').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;S.set('theme',t)};
const _st=S.set;S.set=(k,v)=>{if(k==='theme'){try{localStorage.setItem(P+'theme',v)}catch(e){}}else _st(k,v)};

function pct(prefix,total){const n=Object.keys(st.done).filter(k=>k.startsWith(prefix)&&st.done[k]).length;return total?Math.round(100*n/total):0}

/* ---------- HOME ---------- */
function home(){
  const tiles=[
    ['learn','Learn','Bilingual summary of Ch. 4, Tables 4–6, the Fig. 7 tree, and flip cards.',pct('t',D.terms.length)],
    ['lab','Chart','Table 7 is the centerpiece: explore the place × manner grid, then drag every symbol home.',null],
    ['challenge','Challenge','Name each consonant in the book’s order: voicing, place, manner.',null],
    ['figs','Fig. 7–8','The manner tree, plus a match-the-diagram drill from the book’s sagittal drawings.',null],
    ['ex','Exercises','Exact T/F 1–20, fill-ins 1–12, and Questions 1–6 from pp. 44–46, with a study key.',pct('e',D.tf.length+D.fill.length+1)],
    ['battle','Quiz Battle','Kahoot-style countdown on places, manners, cognates, and the K.K. quirks.',null],
    ['mock','Mock quiz','A mixed practice test: descriptions, the chart, T/F and fill-ins.',null]
  ];
  main.innerHTML=`<section class="hero"><div><p class="kicker">Phonetics · Chapter 4 · pp. 33–46</p>
    <h1>Classification of <span class="hl">consonants</span>.</h1>
    <p class="lede">Study lab for <i>American English Phonetics</i>, Chapter 4: the three features (place, manner, voicing), seven places, six manners, and Table 7 as a drag-and-drop chart. Descriptions are always in the order <b>voicing–place–manner</b>.</p>
    <div class="row"><a class="btn primary" href="#/lab">Open Table 7 →</a><a class="btn" href="#/challenge">Start the challenge</a></div></div>
    <div class="quad-card">${miniChart()}</div>
  </section>
  <div class="grid g3">${tiles.map(t=>`<a class="card tile" href="#/${t[0]}"><span class="tag">${t[1]}</span><h3>${t[1]}</h3><p>${t[2]}</p>${t[3]!=null?`<div class="bar" aria-label="${t[3]}% done"><i style="width:${t[3]}%"></i></div>`:''}</a>`).join('')}</div>
  <p class="kicker" style="margin-top:32px">Best Quiz Battle: ${Math.max(0,...st.battle)} pts · Best mock: ${st.mock.length?Math.max(...st.mock)+'%':'—'}</p>`;
}

function miniChart(){
  const cells=[['p','','','t','','k',''],['b','','','d','','g',''],['','f','θ','s','ʃ','','h']];
  return `<div style="overflow:auto"><table class="chart" style="min-width:0;font-size:.75rem"><thead><tr><th></th>${['Bi','Ld','Id','Al','Pa','Ve','Gl'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${cells.map((row,i)=>`<tr><td class="rowlab">${i===2?'Fr.':'St.'} ${i===1||i===0&&false?'':(i===1?'Vd':i===0?'Vl':'Vl')}</td>${row.map(s=>`<td class="cell ipa">${s?'/'+s+'/':''}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="chart-legend">Table 7 · drag the symbols in the Chart lab.</p>`;
}

/* ---------- LEARN ---------- */
function learn(){
  const c=D.chapter, terms=D.terms;
  const t4front=D.places.filter(p=>p.zone==='front');
  const t4back=D.places.filter(p=>p.zone==='back');
  const placeBlock=(p,i)=>`<div class="place-pill"><b>${i}. ${esc(p.name)}</b><span class="kicker">${esc(p.articulators)}</span>
    <div class="ipa">/${p.symbols.map(esc).join(', ')}/</div>
    <div>${p.words.map(w=>`<span class="ipa">/${esc(w[0])}/</span> ${esc(w[1])}`).join(' · ')}</div>
    <p style="margin:6px 0 0;font-size:.9rem;color:var(--muted)">${esc(p.note)}</p></div>`;
  main.innerHTML=`<div class="section-head"><p class="kicker">Learn · 學習</p><h1>Chapter Four: <span class="hl">${esc(c.title)}</span></h1><p>${esc(c.zh)}</p><p class="ex-note">${esc(c.book)}</p></div>
  <div class="row" style="margin-bottom:24px"><label class="row" style="gap:8px">Voice speed <input type="range" id="rate" min="0.5" max="1.2" step="0.1" value="${S.get('rate',0.9)}"></label></div>
  <section class="card"><h2>Summary · 重點摘要</h2><ol class="sum">${c.summary.map(s=>`<li>${esc(s[0])}<span class="zh" lang="zh-Hant">${esc(s[1])}</span></li>`).join('')}</ol></section>
  <div class="quirk"><h3>This book’s K.K. quirks</h3>
    <ul><li>/r/ is a <b>palatal</b> retroflex liquid (not alveolar).</li>
    <li>/ʃ, ʒ/ are <b>palatal</b> fricatives (not postalveolar / alveo-palatal).</li>
    <li>/hw, w/ are <b>bilabial-velar</b> glides — they appear in both the bilabial and velar columns of Tables 4 and 7.</li>
    <li>/h/ is a <b>glottal fricative</b>.</li>
    <li>/hw/ is a glide, but <b>not a semivowel</b>. Fig. 7 lists only /w, j/ on the semivowel branch.</li></ul></div>
  <section class="card" style="margin-top:24px"><h2>Table 4 · Places of articulation</h2>
    <p>Seven places. Front vs back, with the book’s key words.</p>
    <div class="frontback">
      <div class="fb-col"><h3>Front places of articulation</h3>${t4front.map((p,i)=>placeBlock(p,i+1)).join('')}</div>
      <div class="fb-col"><h3>Back places of articulation</h3>${t4back.map((p,i)=>placeBlock(p,i+5)).join('')}</div>
    </div>
  </section>
  <section class="card" style="margin-top:24px"><h2>Six manners of articulation</h2>
    ${D.manners.map((m,i)=>`<div class="place-pill"><b>(${i+1}) ${esc(m.name)}</b><div class="ipa">/${m.symbols.map(esc).join(', ')}/</div><p style="margin:6px 0 0;font-size:.95rem">${esc(m.note)}</p></div>`).join('')}
    <p class="ex-note">Open <a href="#/figs">Fig. 7</a> for the obstruent / sonorant tree, sibilants, and syllabic consonants.</p>
  </section>
  <section class="card" style="margin-top:24px"><h2>Table 5 · Nine cognate pairs</h2>
    <p>Each pair shares place and manner and differs only in voicing. Eight obstruent pairs, plus one sonorant pair /hw–w/.</p>
    <div style="overflow-x:auto"><table class="sym"><thead><tr><th>Descriptor</th><th>Voiceless</th><th>Voiced</th><th>Key words</th></tr></thead>
    <tbody>${D.cognates.map((r,i)=>`<tr${i===8?' class="alt"':''}><td>${esc(r[0])}${i===8?' *':''}</td><td class="ipa">/${esc(r[1])}/</td><td class="ipa">/${esc(r[2])}/</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>
    <p class="ex-note">* In some American English dialects the /hw/–/w/ contrast is not made. Thus <i>what, why, where, which</i> are all pronounced as /wat/, /waɪ/, /wɛr/, /wɪtʃ/.</p>
  </section>
  <section class="card" style="margin-top:24px"><h2>Table 6 · Description of English consonant phonemes</h2>
    <p>Always name them in this order: <b>voicing, place, manner</b>.</p>
    <div style="overflow-x:auto"><table class="sym"><thead><tr><th>Phoneme</th><th>Voicing</th><th>Place</th><th>Manner</th><th>Key word</th></tr></thead>
    <tbody>${D.table6Order.map(ipa=>{const c=C(ipa);return `<tr><td class="ipa">/${esc(c.ipa)}/</td><td>${pretty(c.voice)}</td><td>${pretty(c.place)}</td><td>${esc(c.mannerFull)}</td><td>${esc(c.word)}</td></tr>`}).join('')}</tbody></table></div>
  </section>
  <h2 style="margin-top:32px">Key terms · 關鍵詞 <span class="kicker">(${terms.length} cards — tap to flip)</span></h2>
  <div class="flips">${terms.map((t,i)=>`<div class="flip" role="button" tabindex="0" aria-pressed="false" data-i="${i}" aria-label="${esc(t[0])} flip card"><div class="in"><div class="f"><h3>${esc(t[0])}</h3><span class="zh" lang="zh-Hant">${esc(t[1])}</span></div><div class="b"><b>${esc(t[0])}</b><p>${esc(t[2])}</p><button class="say" data-say="${esc(t[3])}" aria-label="Play ${esc(t[3])}">🔊 ${esc(t[3])}</button></div></div></div>`).join('')}</div>`;
  $('#rate').oninput=e=>S.set('rate',+e.target.value);
  $$('.flip',main).forEach(f=>{const t=()=>{f.classList.toggle('on');f.setAttribute('aria-pressed',f.classList.contains('on'));if(f.classList.contains('on')){const k='t'+f.dataset.i;if(!st.done[k]){mark(k,1);addXP(2)}}};
    f.onclick=e=>{if(e.target.closest('.say')){e.stopPropagation();say(e.target.closest('.say').dataset.say);return}t()};
    f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}}});
}

/* ---------- TABLE 7 CHART ---------- */
const CHART_ROWS=[
  {manner:'stop',voice:'voiceless',lab:'Stops',vlab:'Vl',span:2},
  {manner:'stop',voice:'voiced',vlab:'Vd'},
  {manner:'fricative',voice:'voiceless',lab:'Fricatives',vlab:'Vl',span:2},
  {manner:'fricative',voice:'voiced',vlab:'Vd'},
  {manner:'affricate',voice:'voiceless',lab:'Affricates',vlab:'Vl',span:2},
  {manner:'affricate',voice:'voiced',vlab:'Vd'},
  {manner:'nasal',voice:'voiced',lab:'Nasals',vlab:'Vd',span:1},
  {manner:'liquid',voice:'voiced',lab:'Liquids',vlab:'Vd',span:1},
  {manner:'glide',voice:'voiceless',lab:'Glides',vlab:'Vl',span:2},
  {manner:'glide',voice:'voiced',vlab:'Vd'}
];
function cellKey(row,place){return row.manner+'|'+row.voice+'|'+place}
function occupants(){
  const map={};
  D.consonants.forEach(c=>{
    const places=c.alsoPlace||[c.place];
    places.forEach((pl,i)=>{
      const k=c.manner+'|'+c.voice+'|'+pl;
      (map[k]=map[k]||[]).push({ipa:c.ipa,paren:i>0});
    });
  });
  return map;
}
function chartTable(opt){
  const {mode,filled,placed,selectedCell}=opt;
  const occ=occupants();
  let html=`<div class="chart-wrap"><table class="chart" aria-label="Table 7 Classification of English consonant phonemes"><thead><tr><th class="rowlab" colspan="2">Manner · Voice</th>${PLACES.map(p=>`<th class="place">${PLACE_NAME[p].replace('Labiodental','Labio-dental').replace('Interdental','Inter-dental')}</th>`).join('')}</tr></thead><tbody>`;
  CHART_ROWS.forEach((row,ri)=>{
    html+=`<tr class="${row.voice==='voiceless'?'vl':''}">`;
    if(row.lab)html+=`<td class="rowlab" rowspan="${row.span||1}">${row.lab}</td>`;
    html+=`<td class="voice">${row.vlab}</td>`;
    PLACES.forEach(pl=>{
      const k=cellKey(row,pl);
      const bits=occ[k]||[];
      const isDrop=mode==='practice';
      let inner='';
      if(mode==='explore'||filled){
        inner=bits.map(b=>b.paren?`<span class="ghost ipa">(${esc(b.ipa)})</span>`:`<span class="ipa">/${esc(b.ipa)}/</span>`).join(' ');
      } else {
        const put=(placed||{})[k]||[];
        inner=put.map(ipa=>`<span class="symchip parked ipa" data-from="${k}" data-ipa="${esc(ipa)}">/${esc(ipa)}/</span>`).join(' ');
        // show ghost if primary of w/hw is placed
        bits.filter(b=>b.paren).forEach(b=>{
          const prim=C(b.ipa);const pk=prim.manner+'|'+prim.voice+'|'+chartPlace(prim);
          if((placed||{})[pk]&&(placed[pk]||[]).includes(b.ipa) && !(put.includes(b.ipa)))
            inner+=` <span class="ghost ipa">(${esc(b.ipa)})</span>`;
        });
      }
      const sel=selectedCell===k?' target':'';
      html+=`<td class="cell${isDrop?' dropzone':''}${sel}" data-cell="${k}" ${isDrop?'tabindex="0"':''}>${inner||'&nbsp;'}</td>`;
    });
    html+=`</tr>`;
  });
  html+=`</tbody></table></div>
  <p class="chart-legend">* Voiceless is abbreviated as Vl and voiced as Vd. Parentheses indicate that /hw/ and /w/ also have the velar place of articulation.</p>`;
  return html;
}

function lab(a){
  const mode=a[0]==='practice'?'practice':'explore';
  const placed={};
  main.innerHTML=`<div class="section-head"><p class="kicker">Table 7 · Classification of English consonant phonemes</p>
    <h1>The place × manner <span class="hl">chart</span>.</h1>
    <p>The centerpiece of Chapter 4. Explore a filled grid, or drag every symbol to its voicing–place–manner cell. /hw/ and /w/ belong in the bilabial column; the velar copies in parentheses appear when you place them correctly.</p></div>
    <div class="row" style="margin-bottom:16px">
      <div class="seg" role="group" aria-label="Mode">
        <button aria-pressed="${mode==='explore'}" data-h="#/lab">Explore</button>
        <button aria-pressed="${mode==='practice'}" data-h="#/lab/practice">Drag practice</button>
      </div>
    </div>
    <div id="chartbox">${chartTable({mode,placed})}</div>
    <div id="side"></div>`;
  $$('[data-h]',main).forEach(b=>b.onclick=()=>location.hash=b.dataset.h);
  const side=$('#side'), box=$('#chartbox');
  function redraw(){box.innerHTML=chartTable({mode,placed});bindChart()}
  function bindChart(){
    if(mode==='explore'){
      $$('.cell[data-cell]',box).forEach(td=>{
        td.style.cursor='pointer';
        td.onclick=()=>{
          const [manner,voice,place]=td.dataset.cell.split('|');
          const hits=D.consonants.filter(c=>{
            const pls=c.alsoPlace||[c.place];
            return c.manner===manner&&c.voice===voice&&pls.includes(place);
          });
          if(!hits.length){side.innerHTML=`<div class="card desc-panel"><p>Empty cell — no English consonant is a ${voice} ${PLACE_NAME[place].toLowerCase()} ${MANNER_NAME[manner].toLowerCase().replace(/s$/,'')} in Table 7.</p></div>`;return}
          side.innerHTML=`<div class="card desc-panel">${hits.map(c=>`<h3 class="ipa">/${esc(c.ipa)}/</h3>
            <p class="prompt-word" style="font-size:1.4rem">${esc(descOf(c))}</p>
            <div class="meta"><span class="pill">${pretty(c.voice)}</span><span class="pill">${pretty(c.place)}</span><span class="pill">${esc(c.mannerFull)}</span>${c.sibilant?'<span class="pill a">Sibilant</span>':''}${c.syllabic?'<span class="pill a">Can be syllabic</span>':''}${c.semivowel?'<span class="pill a">Semivowel</span>':''}${c.semivowel===false?'<span class="pill a">Not a semivowel</span>':''}</div>
            <button class="say" data-say="${esc(c.word)}">🔊 ${esc(c.word)}</button>`).join('<hr style="border:0;border-top:1px solid var(--line)">')}</div>`;
          $$('.say',side).forEach(b=>b.onclick=()=>say(b.dataset.say));
        };
      });
      return;
    }
    bindPractice();
  }
  function remaining(){
    return D.consonants.filter(c=>{
      const k=c.manner+'|'+c.voice+'|'+chartPlace(c);
      return !(placed[k]||[]).includes(c.ipa);
    });
  }
  function bindPractice(){
    const left=remaining();
    side.innerHTML=`<div class="card"><h3>Symbol bank</h3>
      <p>Drag a symbol onto its cell, or tap a symbol and then tap the cell. Think: voicing row, place column, manner block.</p>
      <div class="bank tight" id="bank">${left.map(c=>`<button class="symchip" draggable="true" data-ipa="${esc(c.ipa)}" aria-pressed="false">/${esc(c.ipa)}/</button>`).join('')||'<p><b>All 25 symbols placed.</b></p>'}</div>
      <div class="row" style="margin-top:12px"><button class="btn primary" id="chk">Check</button><button class="btn" id="reset">Reset</button><button class="btn" id="hint">Hint one</button></div>
      <div class="fb" id="cfb"></div></div>`;
    let sel=null;
    const chips=()=>$$('.symchip[data-ipa]',main);
    chips().forEach(ch=>{
      ch.onclick=()=>{chips().forEach(x=>x.setAttribute('aria-pressed','false'));sel=ch.dataset.ipa;ch.setAttribute('aria-pressed','true')};
      ch.ondragstart=e=>{sel=ch.dataset.ipa;e.dataTransfer.setData('text/plain',sel);e.dataTransfer.effectAllowed='move'};
    });
    $$('.dropzone',box).forEach(td=>{
      td.ondragover=e=>{e.preventDefault();td.classList.add('drop')};
      td.ondragleave=()=>td.classList.remove('drop');
      td.ondrop=e=>{e.preventDefault();td.classList.remove('drop');put(e.dataTransfer.getData('text/plain')||sel, td.dataset.cell)};
      td.onclick=()=>{if(sel)put(sel,td.dataset.cell)};
    });
    $$('.symchip.parked',box).forEach(ch=>ch.onclick=e=>{e.stopPropagation();unput(ch.dataset.from,ch.dataset.ipa)});
    $('#reset').onclick=()=>{Object.keys(placed).forEach(k=>delete placed[k]);redraw()};
    $('#hint').onclick=()=>{
      const left2=remaining();if(!left2.length)return;
      const c=left2[0];const k=c.manner+'|'+c.voice+'|'+chartPlace(c);
      const td=$(`[data-cell="${k}"]`,box);if(td){td.classList.add('target');setTimeout(()=>td.classList.remove('target'),1200)}
      toast('Look at the '+pretty(c.voice)+' '+MANNER_NAME[c.manner].toLowerCase()+' row, '+PLACE_NAME[chartPlace(c)]+' column.');
    };
    $('#chk').onclick=()=>{
      const left2=remaining();
      let wrong=0;
      Object.entries(placed).forEach(([k,ipas])=>{
        ipas.forEach(ipa=>{const c=C(ipa);const want=c.manner+'|'+c.voice+'|'+chartPlace(c);if(want!==k)wrong++});
      });
      const fb=$('#cfb');
      if(!left2.length&&!wrong){fb.className='fb show ok';fb.innerHTML='<b>✓ Perfect.</b> All 25 symbols are in their Table 7 cells. The parenthetical velar copies of /hw/ and /w/ should now be visible.';if(!st.done.chart){mark('chart',1);addXP(40)}live('Chart complete')}
      else{fb.className='fb show no';fb.innerHTML=`<b>${wrong?'✗ Some symbols are in the wrong cell.':'Keep going.'}</b> ${left2.length} still in the bank${wrong?'; '+wrong+' misplaced':''}. Remember: /r/ is palatal, /ʃ ʒ/ are palatal, /w hw/ start in the bilabial column, /h/ is a glottal fricative.`;live('Not complete yet')}
    };
    function put(ipa,cell){
      if(!ipa||!C(ipa))return;
      // remove from previous
      Object.keys(placed).forEach(k=>{placed[k]=(placed[k]||[]).filter(x=>x!==ipa);if(!placed[k].length)delete placed[k]});
      (placed[cell]=placed[cell]||[]).push(ipa);
      sel=null;redraw();
    }
    function unput(cell,ipa){
      placed[cell]=(placed[cell]||[]).filter(x=>x!==ipa);
      if(!placed[cell].length)delete placed[cell];
      redraw();
    }
  }
  bindChart();
}

/* ---------- CHALLENGE ---------- */
function challenge(a){
  const md=a[0]||'all';
  const pool=md==='exam'?D.q6.map(q=>{const c=C(q.ipa);return c}):D.consonants.slice();
  const VOICE=['voiceless','voiced'];
  const PLACE_OPTS=["bilabial","labiodental","interdental","alveolar","palatal","velar","glottal","bilabial-velar"];
  const MANNER_OPTS=["Stop (Plosive)","Fricative","Affricate","Nasal","Liquid (Lateral)","Liquid (Retroflex)","Glide"];
  let i=0,score=0,items=shuffle(pool);
  main.innerHTML=`<div class="section-head"><p class="kicker">Challenge · voicing–place–manner</p>
    <h1>Name the <span class="hl">consonant</span>.</h1>
    <p>Choose the three descriptors in the book’s Table 6 order. The exam set uses the ten underlined words from Question 6.</p></div>
    <div class="row" style="margin-bottom:16px"><div class="seg" role="group">${[['all','All 25 symbols'],['exam','Q6 words']].map(t=>`<button aria-pressed="${t[0]===md}" data-h="#/challenge/${t[0]}">${t[1]}</button>`).join('')}</div></div>
    <div id="chbody"></div>`;
  $$('[data-h]',main).forEach(b=>b.onclick=()=>location.hash=b.dataset.h);
  const body=$('#chbody');
  function draw(){
    if(i>=items.length){body.innerHTML=`<div class="card"><h2>Done! <span class="hl">${score}/${items.length}</span></h2><div class="row"><button class="btn primary" id="again">Again</button><a class="btn" href="#/lab">Open Table 7</a></div></div>`;$('#again').onclick=()=>{i=0;score=0;items=shuffle(pool);draw()};return}
    const c=items[i];
    const prompt=md==='exam'?D.q6.find(q=>q.ipa===c.ipa):null;
    body.innerHTML=`<div class="card"><div class="progress"><span>${i+1} / ${items.length}</span><span>Score ${score}</span></div>
      ${prompt?`<p class="prompt-word">${ulWord(prompt)}</p><p class="ex-note">Name the underlined consonant.</p>`:`<p class="prompt-ipa ipa">/${esc(c.ipa)}/</p><p class="ex-note">Key word: <b>${esc(c.word)}</b></p>`}
      <h3>1. Voicing</h3><div class="chips" data-g="voice">${VOICE.map(v=>`<button data-v="${v}">${pretty(v)}</button>`).join('')}</div>
      <h3>2. Place</h3><div class="chips" data-g="place">${PLACE_OPTS.map(v=>`<button data-v="${v}">${PLACE_NAME[v]}</button>`).join('')}</div>
      <h3>3. Manner</h3><div class="chips" data-g="manner">${MANNER_OPTS.map(v=>`<button data-v="${v}">${v}</button>`).join('')}</div>
      <div class="row"><button class="btn primary" id="chk">Check</button><button class="btn" id="hear">🔊 Hear a word</button></div>
      <div class="fb" id="fb"></div>
      <div class="row" style="margin-top:12px"><button class="btn blue" id="nextBtn" hidden>Next →</button></div>
    </div>`;
    $$('.chips button',body).forEach(b=>b.onclick=()=>{$$(`.chips[data-g="${b.parentNode.dataset.g}"] button`,body).forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')});
    $('#hear').onclick=()=>say(c.word);
    $('#chk').onclick=()=>{
      const pick=g=>{const b=$(`.chips[data-g="${g}"] button[aria-pressed="true"]`,body);return b?b.dataset.v:''};
      const pv=pick('voice'), pp=pick('place'), pm=pick('manner');
      if(!pv||!pp||!pm){toast('Pick voicing, place, and manner first.');return}
      const okV=pv===c.voice, okP=pp===c.place, okM=norm(pm)===norm(c.mannerFull);
      $$(`.chips[data-g="voice"] button`,body).forEach(b=>{if(b.dataset.v===c.voice)b.classList.add('ok');if(b.getAttribute('aria-pressed')==='true'&&!okV)b.classList.add('no')});
      $$(`.chips[data-g="place"] button`,body).forEach(b=>{if(b.dataset.v===c.place)b.classList.add('ok');if(b.getAttribute('aria-pressed')==='true'&&!okP)b.classList.add('no')});
      $$(`.chips[data-g="manner"] button`,body).forEach(b=>{if(norm(b.dataset.v)===norm(c.mannerFull))b.classList.add('ok');if(b.getAttribute('aria-pressed')==='true'&&!okM)b.classList.add('no')});
      const ok=okV&&okP&&okM;
      const fb=$('#fb');fb.className='fb show '+(ok?'ok':'no');
      fb.innerHTML=`<b>${ok?'✓ Correct':'✗ Not quite'}.</b> /${esc(c.ipa)}/ is a <i>${esc(descOf(c))}</i>.`;
      $$('.chips button, #chk',body).forEach(x=>x.disabled=true);
      $('#nextBtn').hidden=false;$('#nextBtn').focus();
      mark('ch'+c.ipa,ok);if(ok){score++;addXP(8)}live(fb.textContent);
    };
    $('#nextBtn').onclick=()=>{i++;draw()};
  }
  draw();
}
function ulWord(q){
  const w=q.word, a=q.ul[0], b=q.ul[1];
  return esc(w.slice(0,a))+'<u class="ul">'+esc(w.slice(a,b))+'</u>'+esc(w.slice(b));
}

/* ---------- FIGS ---------- */
function treeSVG(){
  return `<div class="tree-wrap"><svg class="tree-svg" viewBox="0 0 800 420" role="img" aria-label="Figure 7 Manners of articulation for English consonants">
    <text x="16" y="36" font-size="16">Fig. 7 · Manners of articulation for English consonants</text>
    <rect class="box hl" x="10" y="80" width="130" height="70" rx="6"/><text x="20" y="110">Obstruents</text><text class="note" x="20" y="132">阻音</text>
    <rect class="box hl" x="10" y="250" width="130" height="70" rx="6"/><text x="20" y="280">Sonorants</text><text class="note" x="20" y="302">響音</text>
    <path d="M140 115 H190 V70 H230"/><path d="M190 115 V200 H230"/>
    <rect class="box" x="230" y="48" width="200" height="50" rx="6"/><text x="242" y="68">Stops</text><text class="ipa" x="242" y="88">complete closure</text>
    <rect class="box" x="230" y="175" width="200" height="58" rx="6"/><text x="242" y="196">Continuants</text><text class="ipa" x="242" y="216">Fricatives</text>
    <path d="M430 73 H470 V50 H500"/><path d="M470 73 V96 H500"/>
    <rect class="box" x="500" y="28" width="280" height="40" rx="6"/><text x="512" y="44">Stops /p, b, t, d, k, g/</text>
    <rect class="box" x="500" y="76" width="280" height="40" rx="6"/><text x="512" y="92">Affricates /tʃ, dʒ/</text>
    <rect class="box" x="450" y="175" width="330" height="58" rx="6"/><text class="ipa" x="462" y="198">/f, v, θ, ð, s, z, ʃ, ʒ, h/</text><text class="note" x="462" y="218">Sibilants: /s, z, ʃ, ʒ/ + /tʃ, dʒ/</text>
    <path d="M140 285 H190 V260 H230"/><path d="M190 285 V340 H230"/>
    <rect class="box" x="230" y="236" width="230" height="48" rx="6"/><text x="242" y="256">Nasals /m, n, ŋ/</text><text class="note" x="242" y="274">can be syllabic</text>
    <rect class="box" x="230" y="316" width="200" height="48" rx="6"/><text x="242" y="336">Approximants</text><text class="note" x="242" y="354">近音 · liquids + glides</text>
    <path d="M430 340 H470 V318 H500"/><path d="M470 340 V372 H500"/>
    <rect class="box" x="500" y="300" width="280" height="40" rx="6"/><text x="512" y="316">Liquids — Lateral /l/ · Retroflex /r/</text>
    <rect class="box" x="500" y="352" width="280" height="52" rx="6"/><text x="512" y="370">Glides (Semivowels) /w, j/</text>
    <text class="note" x="512" y="388">/hw/ is not included — not a semivowel</text>
  </svg></div>`;
}

function figs(a){
  const tab=a[0]||'tree';
  main.innerHTML=`<div class="section-head"><p class="kicker">Figures 7 and 8 · pp. 37–41</p>
    <h1>${tab==='tree'?'The manner <span class="hl">tree</span>.':tab==='gallery'?'Fig. 8 <span class="hl">gallery</span>.':'Match the <span class="hl">diagram</span>.'}</h1>
    <p>${tab==='tree'?'Fig. 7 splits obstruents (stops + affricates vs continuant fricatives) from sonorants (nasals and approximants). /hw/ is a glide, but it is not a semivowel.':'Fig. 8 sagittal drawings, cropped from the book photos. First browse them with labels, then hide the labels and match each drawing.'}</p></div>
    <div class="seg" role="group" style="margin-bottom:20px">${[['tree','Fig. 7 tree'],['gallery','Fig. 8 gallery'],['match','Match the diagram']].map(t=>`<button aria-pressed="${t[0]===tab}" data-h="#/figs/${t[0]}">${t[1]}</button>`).join('')}</div>
    <div id="fbody"></div>`;
  $$('[data-h]',main).forEach(b=>b.onclick=()=>location.hash=b.dataset.h);
  const body=$('#fbody');
  if(tab==='tree'){
    body.innerHTML=`${treeSVG()}
      <div class="card" style="margin-top:16px"><h3>Sibilants and syllabic consonants</h3>
        <p>Four continuants — /s, z, ʃ, ʒ/ — are characterized by hissing sounds and are known as <b>sibilants</b>. The affricates /tʃ, dʒ/, which contain /ʃ, ʒ/, are also regarded as sibilants.</p>
        <p>Of the sonorants, the nasals /m, n, ŋ/ and the lateral /l/ have a syllabic feature like vowels and are known as <b>syllabic consonants</b> when they are preceded by a consonant of the same place in an unstressed syllable. They are marked with a dot or a short vertical line underneath, e.g. little /lɪtl̩/.</p>
        <p>/j, r, w/ after a vowel become off-glide vowels: /j/ → /ɪ/, /r/ → /ɝ/ or /ɚ/, /w/ → /ʊ/, as in joy /dʒɔɪ/, stir /stɝ/, here /hɪɚ/, cow /kaʊ/.</p>
      </div>`;
    return;
  }
  if(tab==='gallery'){
    body.innerHTML=`<div class="fig-grid">${D.figs.map(f=>`<figure class="fig-card"><img src="${figSrc(f)}" alt="${esc(f.label)}"><figcaption class="ipa">${esc(f.label)}</figcaption></figure>`).join('')}</div>
      <p class="ex-note">Cropped from the textbook photographs of Fig. 8 (pp. 39–41). Show-through from the reverse page is in the original photos.</p>`;
    return;
  }
  matchGame(body);
}
function matchGame(body){
  let i=0,score=0,items=shuffle(D.figs.slice());
  function draw(){
    if(i>=items.length){body.innerHTML=`<div class="card"><h2>Done! <span class="hl">${score}/${items.length}</span></h2><button class="btn primary" id="again">Play again</button></div>`;$('#again').onclick=()=>{i=0;score=0;items=shuffle(D.figs.slice());draw()};if(score===items.length){mark('fig8',1);addXP(20)}return}
    const cur=items[i];
    const opts=shuffle([cur,...shuffle(D.figs.filter(f=>f.id!==cur.id)).slice(0,3)]);
    body.innerHTML=`<div class="card"><div class="progress"><span>${i+1} / ${items.length}</span><span>Score ${score}</span></div>
      <div class="match-stage"><div class="match-pic"><img src="${figSrc(cur)}" alt="Sagittal section from Fig. 8, label hidden"></div>
      <div><p class="q">Which articulation is this?</p><div class="answers">${opts.map((o,j)=>`<button class="ans k${j}" data-id="${esc(o.id)}"><span class="shape">${['▲','◆','●','■'][j]}</span><span class="ipa">${esc(o.label)}</span></button>`).join('')}</div>
      <div class="fb" id="fb"></div><div class="row" style="margin-top:12px"><button class="btn blue" id="nextBtn" hidden>Next →</button></div></div></div></div>`;
    $$('.ans',body).forEach(b=>b.onclick=()=>{
      const ok=b.dataset.id===cur.id;
      $$('.ans',body).forEach(x=>{x.disabled=true;if(x.dataset.id===cur.id)x.classList.add('right');else if(x!==b)x.classList.add('dim')});
      const fb=$('#fb');fb.className='fb show '+(ok?'ok':'no');fb.innerHTML=`<b>${ok?'✓ Correct':'✗ Not quite'}.</b> ${esc(cur.label)}`;
      if(ok){score++;addXP(5)}live(fb.textContent);$('#nextBtn').hidden=false;$('#nextBtn').focus();
    });
    $('#nextBtn').onclick=()=>{i++;draw()};
  }
  draw();
}

/* ---------- EXERCISES ---------- */
function ex(a){
  const type=a[0]||'tf', md=a[1]||'practice';
  main.innerHTML=`<div class="section-head"><p class="kicker">Exercises · 課本練習 pp. 44–46</p>
    <h1>${type==='tf'?'True or <span class="hl">False</span>':type==='fill'?'Fill in the <span class="hl">blanks</span>':type==='q6'?'Question 6 · <span class="hl">underlined letters</span>':'Questions · <span class="hl">model answers</span>'}</h1>
    <p>Exact items from the textbook. The study key is taken from Chapter 4 itself (no official printed answer sheet for Ch. 4 was provided).</p>
    <p class="ex-note">Watch T/F 10, 11, 12 and 14 — they flip a detail from the chapter (upper vs lower lip, contact vs approximation, closed vs open velum).</p></div>
    <div class="row" style="margin-bottom:24px;gap:16px">
      <div class="seg" role="group" aria-label="Type">${[['tf','True/False'],['fill','Fill-in'],['q','Questions'],['q6','Q6 words']].map(t=>`<button aria-pressed="${t[0]===type}" data-h="#/ex/${t[0]}/${t[0]==='q'||t[0]==='q6'?'practice':md}">${t[1]}</button>`).join('')}</div>
      ${type==='tf'||type==='fill'?`<div class="seg" role="group" aria-label="Mode">${['practice','exam'].map(m=>`<button aria-pressed="${m===md}" data-h="#/ex/${type}/${m}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div>`:''}
    </div><div id="exbody"></div>`;
  $$('[data-h]',main).forEach(b=>b.onclick=()=>location.hash=b.dataset.h);
  const body=$('#exbody');
  if(type==='q'){
    body.innerHTML=D.questions.map((q,i)=>`<details class="card qa" style="margin-bottom:16px"><summary>${i+1}. ${esc(q[0])}</summary><div class="model"><span class="badge">Study key</span><p>${q[1]}</p>${i===5?'<p><a class="btn primary" href="#/ex/q6">Practise Q6 interactively →</a> <a class="btn" href="#/challenge/exam">Same words in Challenge mode →</a></p>':''}</div></details>`).join('');
    return;
  }
  if(type==='q6'){q6practice(body);return}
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
        $('#checkBtn').onclick=()=>{const r=checkFill(it,ins.map(x=>x.value));ins.forEach((x,j)=>x.className=r[j]?'ok':'no');const ok=r.every(Boolean);fin(ok,`<b>${ok?'✓ Correct':'✗ Check the highlighted blanks.'}</b> ${esc(it[2])}<br><span class="ipa">${keyText(it)}</span>`)};
        $('#showBtn').onclick=()=>{ins.forEach((x,j)=>{x.value=it[1][j][0];x.className='ok'});fin(false,`<b>Answer shown.</b> ${esc(it[2])}`)}}
      $('#nextBtn').onclick=()=>{i++;draw()}};
    draw();return;
  }
  /* exam mode: all at once */
  body.innerHTML=`<form class="card" id="exf">${items.map((it,i)=>type==='tf'
    ?`<div style="margin-bottom:20px"><p class="q ipa">${i+1}. ${esc(it[0])}</p><div class="tfb">${['True','False'].map((lab,j)=>`<button type="button" class="btn" data-mk="${i}" data-j="${j}">${lab}</button>`).join('')}</div><div class="fb" data-mfb="${i}"></div></div>`
    :`<div style="margin-bottom:20px"><p class="q ipa">${i+1}. ${fillHTML(it,'e'+i+'_')}</p><div class="fb" data-mfb="${i}"></div></div>`).join('')}
    <button class="btn primary" id="submitEx" type="submit">Submit</button></form><div id="eres"></div>`;
  const ans={};
  $$('[data-mk]',body).forEach(b=>b.onclick=()=>{ans[b.dataset.mk]=+b.dataset.j;$$(`[data-mk="${b.dataset.mk}"]`).forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'))});
  $('#exf').onsubmit=e=>{e.preventDefault();let n=0;const miss=[];
    items.forEach((it,k)=>{let ok,key;
      if(type==='tf'){ok=ans[k]===(it[1]?0:1);key=(it[1]?'True':'False')+' — '+esc(it[2])}
      else{const ins=$$(`input[id^="e${k}_"]`);const r=checkFill(it,ins.map(x=>x.value));ins.forEach((x,j)=>x.className=r[j]?'ok':'no');ok=r.every(Boolean);key=keyText(it)+' — '+esc(it[2])}
      if(ok)n++;else miss.push(`<li><b>Q${k+1}.</b> ${key}</li>`);
      const f=$(`[data-mfb="${k}"]`);f.className='fb show '+(ok?'ok':'no');f.innerHTML=(ok?'✓ ':'✗ ')+key;
      mark(`e${type}${k}`,ok)});
    const p=Math.round(100*n/items.length);addXP(n*3);
    $('#submitEx').disabled=true;
    $('#eres').innerHTML=`<div class="card" style="margin-top:16px"><h2>Score: <span class="hl">${n}/${items.length} · ${p}%</span></h2>${miss.length?`<h3>Review</h3><ol class="review">${miss.join('')}</ol>`:'<p>Perfect score! 🎉</p>'}</div>`;
    $('#eres').scrollIntoView();live(`Score ${p} percent`)};
}

function q6practice(body){
  body.innerHTML=`<div class="card"><p>Example from the book: <b>fa<u class="ul">th</u>er</b> — Voiced · Interdental · Fricative.</p>
    <div class="q6grid" id="q6g">${D.q6.map((q,i)=>`<div class="q6row" data-i="${i}">
      <div><b>(${String.fromCharCode(97+i)})</b> <span class="prompt-word" style="font-size:1.3rem">${ulWord(q)}</span></div>
      <label>Voiced or Voiceless<input id="v${i}" autocomplete="off" spellcheck="false"></label>
      <label>Place of Articulation<input id="p${i}" autocomplete="off" spellcheck="false"></label>
      <label>Manner of Articulation<input id="m${i}" autocomplete="off" spellcheck="false"></label>
    </div>`).join('')}</div>
    <div class="row" style="margin-top:16px"><button class="btn primary" id="chk6">Check all</button><button class="btn" id="show6">Show answers</button></div>
    <div class="fb" id="fb6"></div></div>`;
  const grade=show=>{
    let n=0;
    D.q6.forEach((q,i)=>{
      const c=C(q.ipa);
      const iv=$('#v'+i), ip=$('#p'+i), im=$('#m'+i);
      if(show){iv.value=pretty(q.voice);ip.value=pretty(q.place);im.value=q.mannerFull||pretty(q.manner)}
      const ok=voiceOk(iv.value,c)&&placeOk(ip.value,c)&&mannerOk(im.value,c);
      iv.className=voiceOk(iv.value,c)?'ok':'no';ip.className=placeOk(ip.value,c)?'ok':'no';im.className=mannerOk(im.value,c)?'ok':'no';
      if(ok)n++;
    });
    const fb=$('#fb6');fb.className='fb show '+(n===D.q6.length?'ok':'no');
    fb.innerHTML=`<b>${n}/10 rows correct.</b> Use the book’s labels: /w/ is bilabial-velar (not just bilabial); /r/ is palatal liquid (retroflex); /ʃ, ʒ, tʃ, dʒ/ are palatal.`;
    if(n===D.q6.length){mark('eq6',1);addXP(25)}live(fb.textContent);
  };
  $('#chk6').onclick=()=>grade(false);
  $('#show6').onclick=()=>grade(true);
}

/* ---------- BATTLE ---------- */
function battlePool(){
  const Q=[];
  D.consonants.forEach(c=>{
    let opts=uniqueOpts(pretty(c.place), ["Bilabial","Labiodental","Interdental","Alveolar","Palatal","Velar","Glottal","Bilabial-Velar"]);
    Q.push({q:`What is the place of /${c.ipa}/ in this book?`,opts,a:opts.indexOf(pretty(c.place)),exp:descOf(c)});
    opts=uniqueOpts(c.mannerFull,["Stop (Plosive)","Fricative","Affricate","Nasal","Liquid (Lateral)","Liquid (Retroflex)","Glide"]);
    Q.push({q:`What is the manner of /${c.ipa}/?`,opts,a:opts.indexOf(c.mannerFull),exp:descOf(c)});
    opts=c.voice==='voiced'?['Voiced','Voiceless']:['Voiceless','Voiced'];
    Q.push({q:`Is /${c.ipa}/ voiced or voiceless?`,opts,a:0,exp:descOf(c)});
  });
  D.tf.forEach(t=>Q.push({q:t[0],opts:['True','False'],a:t[1]?0:1,exp:t[2]}));
  Q.push({q:'Which of these is NOT a semivowel in Fig. 7?',opts:['/hw/','/w/','/j/','/l/'],a:0,exp:'/hw/ is a glide but is not a semivowel; Fig. 7 lists only /w, j/ on that branch.'});
  Q.push({q:'The sibilants include which set?',opts:['/s, z, ʃ, ʒ, tʃ, dʒ/','/f, v, θ, ð, s, z/','/m, n, ŋ/','/l, r, w, j/'],a:0,exp:'Hissing /s, z, ʃ, ʒ/ plus the affricates /tʃ, dʒ/.'});
  Q.push({q:'In this book, /r/ is classified as:',opts:['Palatal liquid (retroflex)','Alveolar liquid (retroflex)','Palatal glide','Alveolar stop'],a:0,exp:'A K.K. quirk of this book: /r/ is palatal.'});
  Q.push({q:'/ʃ/ and /ʒ/ are:',opts:['Palatal fricatives','Postalveolar fricatives','Alveolar fricatives','Palatal affricates'],a:0,exp:'This book treats /ʃ, ʒ/ as palatal, not postalveolar.'});
  Q.push({q:'How many cognate pairs does Table 5 list?',opts:['Nine','Eight','Seven','Six'],a:0,exp:'Eight obstruent pairs plus the sonorant pair /hw–w/.'});
  return Q;
}
function uniqueOpts(correct,pool){
  const rest=shuffle(pool.filter(x=>norm(x)!==norm(correct))).slice(0,3);
  const opts=shuffle([correct,...rest]);
  return opts;
}
function battle(){
  const pool=shuffle(battlePool());
  let i=0,score=0,streak=0,left=10;
  const N=12;
  const items=pool.slice(0,N).map(q=>{const opts=q.opts;const a=opts[q.a]?q.a:opts.findIndex(o=>o===q.opts[q.a]);return {q:q.q,opts,a:typeof q.a==='number'&&q.opts[q.a]!==undefined?q.opts.findIndex((o,idx)=>idx===q.a):0,exp:q.exp}});
  // rebuild with shuffled options
  const qs=pool.slice(0,N).map(q=>{
    const correct=q.opts[q.a];
    const opts=q.opts.slice();
    // already possibly shuffled; keep a as index of correct
    const a=opts.indexOf(correct);
    return {q:q.q,opts,a,exp:q.exp};
  });
  main.innerHTML=`<div class="section-head"><p class="kicker">Quiz Battle</p><h1>Quick-fire <span class="hl">consonants</span>.</h1></div>
    <div class="card"><div class="progress"><span id="bp">1 / ${qs.length}</span><span>Score <b id="bs">0</b> · 🔥 <b id="bst">0</b></span></div>
    <div class="count"><i id="bar" style="width:100%"></i></div>
    <p class="bt-q ipa" id="bq"></p>
    <div class="answers" id="ba"></div>
    <div class="fb" id="bfb"></div></div>`;
  function ask(){
    if(i>=qs.length){st.battle.push(score);save();const best=Math.max(...st.battle);
      main.querySelector('.card').innerHTML=`<h2>Battle over</h2><p class="score-big">${score}</p><p>Best: ${best}</p><div class="podium"><div class="p2">Luna<br>80</div><div class="p1 me">You<br>${score}</div><div class="p3">Kai<br>60</div></div><button class="btn primary" id="again">Battle again</button>`;
      $('#again').onclick=()=>battle();return}
    const q=qs[i];left=10;$('#bp').textContent=(i+1)+' / '+qs.length;$('#bq').textContent=q.q;
    $('#ba').innerHTML=q.opts.map((o,j)=>`<button class="ans k${j}" data-j="${j}"><span class="shape">${['▲','◆','●','■'][j]}</span><span>${esc(o)}</span></button>`).join('');
    $('#bfb').className='fb';clearTimers();
    const tick=()=>{left-=0.1;if(left<=0){pick(-1);return}$('#bar').style.width=(100*left/10)+'%'};
    timers.push(setInterval(tick,100));
    $$('.ans').forEach(b=>b.onclick=()=>pick(+b.dataset.j));
    function pick(j){
      clearTimers();
      const q=qs[i];const ok=j===q.a;
      $$('.ans').forEach(x=>{x.disabled=true;if(+x.dataset.j===q.a)x.classList.add('right');else x.classList.add('dim')});
      if(ok){const pts=100+streak*20+Math.round(left*8);score+=pts;streak++;addXP(5)}else streak=0;
      $('#bs').textContent=score;$('#bst').textContent=streak;
      const fb=$('#bfb');fb.className='fb show '+(ok?'ok':'no');fb.innerHTML=`<b>${ok?'✓ +points':'✗ '+(j<0?'Time’s up.':'Not quite.')}</b> ${esc(q.exp||q.opts[q.a])}`;
      live(fb.textContent);
      setTimeout(()=>{i++;ask()},ok?900:1400);
    }
  }
  ask();
}

/* ---------- MOCK ---------- */
function mock(){
  let left=8*60;
  const tfs=shuffle(D.tf).slice(0,6);
  const fills=shuffle(D.fill).slice(0,4);
  const cons=shuffle(D.consonants).slice(0,5);
  const Q=[];
  tfs.forEach(t=>Q.push({kind:'tf',t}));
  fills.forEach(f=>Q.push({kind:'fill',f}));
  cons.forEach(c=>{
    const opts=uniqueOpts(pretty(c.place),["Bilabial","Labiodental","Interdental","Alveolar","Palatal","Velar","Glottal","Bilabial-Velar"]);
    Q.push({kind:'mc',q:`Place of /${c.ipa}/?`,opts,a:opts.indexOf(pretty(c.place)),exp:descOf(c)});
    const mopts=uniqueOpts(c.mannerFull,["Stop (Plosive)","Fricative","Affricate","Nasal","Liquid (Lateral)","Liquid (Retroflex)","Glide"]);
    Q.push({kind:'mc',q:`Manner of /${c.ipa}/?`,opts:mopts,a:mopts.indexOf(c.mannerFull),exp:descOf(c)});
  });
  const mixed=shuffle(Q);
  main.innerHTML=`<div class="section-head"><p class="kicker">Mock quiz</p><h1>Mixed <span class="hl">practice test</span>.</h1>
    <p>Timer: <b id="mt">8:00</b> · ${mixed.length} items. <button class="btn" id="newMock" type="button">New set</button></p></div>
    <form id="mockf">${mixed.map((q,k)=>{
      if(q.kind==='fill')return `<div class="card" style="margin-bottom:12px"><p class="q ipa">${k+1}. ${fillHTML(q.f,'m'+k+'_')}</p><div class="fb" data-mfb="${k}"></div></div>`;
      if(q.kind==='tf')return `<div class="card" style="margin-bottom:12px"><p class="q ipa">${k+1}. ${esc(q.t[0])}</p><div class="tfb">${['True','False'].map((lab,j)=>`<button type="button" class="btn" data-mk="${k}" data-j="${j}">${lab}</button>`).join('')}</div><div class="fb" data-mfb="${k}"></div></div>`;
      return `<div class="card" style="margin-bottom:12px"><p class="q ipa">${k+1}. ${esc(q.q)}</p><div class="chips">${q.opts.map((o,j)=>`<button type="button" data-mk="${k}" data-j="${j}">${esc(o)}</button>`).join('')}</div><div class="fb" data-mfb="${k}"></div></div>`;
    }).join('')}
    <button class="btn primary" id="submitMock" type="submit">Submit test</button></form><div id="mres" aria-live="polite"></div>`;
  $('#newMock').onclick=()=>mock();
  const ans={};$$('[data-mk]').forEach(b=>b.onclick=()=>{ans[b.dataset.mk]=+b.dataset.j;$$(`[data-mk="${b.dataset.mk}"]`).forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'))});
  timers.push(setInterval(()=>{left--;if($('#mt'))$('#mt').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(left<=0)$('#submitMock').click()},1000));
  $('#mockf').onsubmit=e=>{e.preventDefault();clearTimers();let n=0;const miss=[];
    mixed.forEach((q,k)=>{let ok,key;
      if(q.kind==='fill'){const ins=$$(`input[id^="m${k}_"]`);const r=checkFill(q.f,ins.map(x=>x.value));ins.forEach((x,j)=>x.className=r[j]?'ok':'no');ok=r.every(Boolean);key=keyText(q.f)}
      else if(q.kind==='tf'){ok=ans[k]===(q.t[1]?0:1);key=(q.t[1]?'True':'False')+' — '+esc(q.t[2])}
      else{ok=ans[k]===q.a;key=esc(q.opts[q.a])+' — '+esc(q.exp)}
      if(ok)n++;else miss.push(`<li><b>Q${k+1}.</b> ${key}</li>`);
      const f=$(`[data-mfb="${k}"]`);f.className='fb show '+(ok?'ok':'no');f.innerHTML=(ok?'✓ ':'✗ ')+key});
    const p=Math.round(100*n/mixed.length);st.mock.push(p);addXP(n*3);$('#submitMock').disabled=true;
    $('#mres').innerHTML=`<div class="card" style="margin-top:16px"><h2>Score: <span class="hl">${n}/${mixed.length} · ${p}%</span></h2>${miss.length?`<h3>Review your ${miss.length} mistake${miss.length>1?'s':''}</h3><ol class="review">${miss.join('')}</ol>`:'<p>Perfect score! 🎉</p>'}<button class="btn primary" id="again2">New mock</button></div>`;
    $('#again2').onclick=()=>mock();$('#mres').scrollIntoView();live(`Score ${p} percent`)};
}

hud();go();
})();
