/* ================= State ================= */
const D=window.DATA, $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const V=ipa=>D.vowels.find(v=>v.ipa===ipa);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS='mouthlab_v1';
let SAVE={}; try{SAVE=JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){}
const persist=()=>{try{localStorage.setItem(LS,JSON.stringify(SAVE))}catch(e){}};
const ST={tab:'vowels', b:.5,h:.6, round:false, retro:false, velum:0, pitch:SAVE.pitch||120, always:false, holding:false, roundAuto:true,
  place:'bilabial', manner:'stop', voiced:true, follow:'ɑ', labels:SAVE.labels!==false};

/* ================= Vowel geometry =================
   Normalised vowel space: h 0 (high) … 1 (low), b 0 (front) … 1 (back). */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t;
function tongueXY(b,h){return {x:145+b*(86-h*12)+h*12, y:207+h*50};}
function fromTongueXY(x,y){const h=clamp((y-207)/50,0,1); return {h, b:clamp((x-145-h*12)/(86-h*12),0,1)};}
const Q={x0:88,top:32,H:150,W:234,taper:62};
function quadXY(b,h){return {x:Q.x0+b*(Q.W-h*Q.taper), y:Q.top+h*Q.H};}
function fromQuadXY(x,y){const h=clamp((y-Q.top)/Q.H,0,1); return {h, b:clamp((x-Q.x0)/(Q.W-h*Q.taper),0,1)};}
function nearest(b,h,retro){
  const cand=D.vowels.filter(v=>retro?v.retro:!v.retro);
  let best=null,bd=9; for(const v of cand){const d=Math.hypot(v.b-b,(v.h-h)*1.1); if(d<bd){bd=d;best=v;}}
  return {v:best,d:bd};
}
function formantsAt(b,h,round,retro){
  const pts=D.vowels.filter(v=>!v.retro); let w=0,F=[0,0,0],r=0;
  for(const v of pts){const d2=(v.b-b)**2+(v.h-h)**2, k=1/(d2*d2+1e-5); w+=k; for(let i=0;i<3;i++)F[i]+=k*v.F[i]; r+=k*(v.rounded?1:0);}
  F=F.map(f=>f/w); r/=w;
  const dr=(round?1:0)-r; // rounding: lowers F2 (most for front vowels), F3 and a little F1
  F[0]*=1-.05*dr; F[1]*=1-(.12+.16*(1-b))*dr; F[2]*=1-.07*dr;
  if(retro){F[2]=lerp(F[2],1650,.9); F[1]=lerp(F[1],1350,.5);}
  return F.concat([3500]);
}
function vowelDesc(v){
  if(!v.simple) return 'low central /a/ — on-glide of /aɪ, aʊ/ only (not one of the 14)';
  return `${v.h5} ${v.adv} ${v.tense?'tense':'lax'} ${v.rounded?'rounded':'unrounded'}${v.retro?' retroflex':''} /${v.ipa}/${v.stress?` (${v.stress})`:''}`;
}
function describeVowelSpot(){
  const {v,d}=nearest(ST.b,ST.h,ST.retro);
  if(ST.retro&&d>.2) return {sym:'?',text:'r-coloured tongue here, but not a KK simple vowel. /ɝ, ɚ/ are mid central.',v:null};
  if(d>.2) return {sym:'·',text:`between vowels — closest is /${v.ipa}/`,v:null};
  const near=d>.09;
  if(v.rounded!==ST.round && !v.retro){
    const txt = v.adv==='front'?`${v.h5} front rounded — not an English vowel (like French /y/ in “tu”)`
      : v.ipa==='ɑ'?'low back rounded — like British /ɒ/ in “hot”; not in KK American'
      : `${v.h5} ${v.adv} ${ST.round?'rounded':'unrounded'} — not an English vowel; /${v.ipa}/ is ${v.rounded?'rounded':'unrounded'}`;
    return {sym:'≠',text:txt,v:null};
  }
  return {sym:v.ipa,text:(near?'close to ':'')+vowelDesc(v),v};
}

/* ================= Sagittal diagram ================= */
const VS={px:0,py:0,jaw:0,round:0,open:.5,close:0,lab:0,tipX:97,tipY:257,uX:104,uY:266,root:236,velum:0,glottis:'rest'};
function vowelPose(b,h,round,retro){
  const p=tongueXY(b,h), jaw=2+h*10, rest={x:97,y:257+jaw*.85};
  return {px:p.x,py:p.y,jaw,round:round?1:0,open:(.35+h*.65)*(round?.45:1),close:0,lab:0,
    tipX:lerp(rest.x,124,retro?1:0), tipY:lerp(rest.y,214+jaw*.25,retro?1:0), uX:lerp(rest.x+7,136,retro?1:0), uY:lerp(rest.y+9,228,retro?1:0),
    root:232+26*b*(.3+.7*h), velum:ST.velum};
}
function consPose(c,phase){ // phase 'hold' = at the constriction
  const P=c.place[0], m=c.manner, base=vowelPose(.5,.55,false,false);
  const o=Object.assign({},base,{velum:m==='nasal'?1:0});
  if(c.bv){Object.assign(o,vowelPose(1,0,true,false),{open:.12,velum:0});o.py-=3;return o;}
  if(c.ipa==='j'){Object.assign(o,vowelPose(0,0,false,false),{velum:0});o.py-=4;o.px+=4;return o;}
  const gap=(m==='fricative'||m==='liquid')?1:0;
  switch(P){
    case 'bilabial': Object.assign(o,{close:1,open:0,jaw:4}); break;
    case 'labiodental': Object.assign(o,{lab:1,jaw:2,open:0}); break;
    case 'interdental': Object.assign(o,{jaw:5,open:.35,tipX:79,tipY:237,uX:86,uY:246,px:178,py:232}); break;
    case 'alveolar': Object.assign(o,{jaw:3,open:.3,tipX:101+gap*1,tipY:209+gap*4,uX:110,uY:222,px:182,py:228}); if(c.ipa==='s'||c.ipa==='z')o.round=0; break;
    case 'palatal':
      if(c.ipa==='r') Object.assign(o,{jaw:5,open:.35,round:.5,px:192,py:224,tipX:124,tipY:213,uX:136,uY:227});
      else Object.assign(o,{jaw:3,open:.25,round:.6,px:158,py:199+gap*4,tipX:106,tipY:218,uX:114,uY:230});
      break;
    case 'velar': Object.assign(o,{jaw:4,open:.4,px:m==='nasal'?228:224,py:m==='nasal'?212:196}); break;
    case 'glottal': Object.assign(o,{open:.5}); break;
  }
  return o;
}
function spline(pts){ // closed Catmull-Rom → cubic Bézier
  const n=pts.length; let d=`M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for(let i=0;i<n;i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
    const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6], c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];
    d+=`C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;}
  return d+'Z';
}
function tonguePath(s){
  const j=s.jaw, F1=[s.px-34,s.py+9+Math.max(0,(s.tipY-s.py)*.12)];
  const pts=[[236,328],[s.root,292],[Math.min(258,s.px+34+(s.root-232)*.35),s.py+22],[s.px,s.py],F1,
    [(F1[0]+s.tipX)/2+2,(F1[1]+s.tipY)/2-2],[s.tipX,s.tipY],[s.uX,s.uY],[Math.min(s.uX+4,104),Math.max(s.uY+10,274+j*.9)],[130,290+j*.7],[175,300+j*.5],[222,316]];
  return spline(pts);
}
function velumPath(v){
  const tip=[lerp(263,243,v),lerp(190,234,v)], c1=[lerp(244,238,v),lerp(172,194,v)], c2=[lerp(250,224,v),lerp(208,228,v)];
  return {d:`M213,181 Q${c1} ${tip} Q${c2} 213,194 Z`, tip};
}
function lipPaths(s){
  const p=-s.round*7, j=s.jaw, o=s.open, cl=s.close, lab=0;
  const ul=lerp(226-o*2,230,cl);
  let ll=lerp(231+o*6+j*1.1,230,cl);
  const lf=48+p;
  const upper=`M63,176 C57,184 54,196 ${47+p},208 C${44+p},216 ${45+p},${ul-3} ${50+p},${ul} C58,${ul+1.5} 68,${ul+1} 80,${ul-1} L84,210 C80,192 72,182 63,176Z`;
  const lower=`M${lf+1},${ll} C${lf+10},${ll-1.5} ${74+lab*4},${ll-1} ${82+lab*3},${ll+1} C85,${246+j} 85,${254+j} 82,${262+j} C78,${267+j} 72,${269+j} 66,${269+j} C${58-p*.3},${264+j} ${lf-2+lab*6},${ll+18} ${lf-3+lab*3},${ll+8} C${lf-3},${ll+4} ${lf-2},${ll+1} ${lf+1},${ll}Z`;
  const uver=`M${46+p},212 C${44+p},217 ${45+p},${ul-3} ${50+p},${ul} C58,${ul+1.5} 68,${ul+1} 80,${ul-1} C74,${ul-5} 64,${ul-7} ${54+p*.5},${ul-9} C${50+p},213 ${48+p},212 ${46+p},212Z`;
  const lver=`M${lf+1},${ll} C${lf+10},${ll-1.5} ${74+lab*4},${ll-1} ${82+lab*3},${ll+1} C${76+lab*2},${ll+6} ${64+lab*4},${ll+9} ${lf+4+lab*3},${ll+11} C${lf-1+lab*3},${ll+8} ${lf-3},${ll+4} ${lf+1},${ll}Z`;
  return {upper,lower,uver,lver};
}
function jawPath(j){return `M66,${269+j} C60,${274+j} 55,${290+j} 57,${304+j} C59,${318+j} 70,${330+j} 92,${334+j} C120,${338+j*.7} 160,${338+j*.5} 192,346 L204,392 L230,392 L222,318 L118,${294+j} L90,${268+j} Z`;}
function jawLine(j){return `M66,${269+j} C60,${274+j} 55,${290+j} 57,${304+j} C59,${318+j} 70,${330+j} 92,${334+j} C120,${338+j*.7} 160,${338+j*.5} 192,346 C198,358 202,372 204,392`;}
function tractSVG(){
  const marks=[[1,"Lips",44,214],[2,"Teeth",84,212],[3,"Alveolar ridge",101,203],[4,"Hard palate",160,186],[5,"Soft palate (velum)",236,190],
    [6,"Nasal cavity",150,148],[7,"Pharynx",262,262],[8,"Glottis (vocal folds)",262,352],[9,"Tongue",206,276]];
  return `<svg id="tract" class="tract" viewBox="22 104 322 266" role="application" aria-label="Side view of the vocal tract. Drag the tongue, or use the arrow keys, to change the vowel." tabindex="0">
  <defs>
    <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d3b8"/><stop offset=".55" stop-color="#eebc9a"/><stop offset="1" stop-color="#d99d7c"/></linearGradient>
    <radialGradient id="cav" cx=".45" cy=".4" r=".8"><stop offset="0" stop-color="#6e2433"/><stop offset="1" stop-color="#3a0f19"/></radialGradient>
    <linearGradient id="nas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d3443"/><stop offset="1" stop-color="#5b1a27"/></linearGradient>
    <linearGradient id="tng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ee8a8f"/><stop offset=".5" stop-color="#d4596a"/><stop offset="1" stop-color="#a83448"/></linearGradient>
    <linearGradient id="mus" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e79a9a"/><stop offset="1" stop-color="#c76772"/></linearGradient>
    <linearGradient id="bone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3e2"/><stop offset="1" stop-color="#e6d6b8"/></linearGradient>
    <linearGradient id="tooth" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e2d2"/></linearGradient>
    <linearGradient id="lip" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9606a"/><stop offset="1" stop-color="#e5a090"/></linearGradient>
    <filter id="soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".6"/></filter>
    <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="#000" stroke-opacity=".06" stroke-width="2"/></pattern>
  </defs>
  <path class="head" fill="url(#skin)" stroke="#8a5a44" stroke-width="1.2" d="M360,90 L112,90 C106,100 100,108 96,114 C88,128 74,142 56,152 C44,158 36,162 35,168 C34,174 40,177 48,177 C54,177 58,178 63,178 C70,186 80,196 86,212 L92,262 C98,280 104,292 112,298 L192,346 C198,358 202,372 204,392 L360,392Z"/>
  
  <!-- spine -->
  <g class="spine" fill="url(#bone)" stroke="#b9a27c" stroke-width="1">
    ${[0,1,2,3,4,5,6].map(i=>`<rect x="${294+i*1.2}" y="${150+i*34}" width="38" height="27" rx="7"/>`).join('')}
  </g>
  <path fill="#e7a9a0" stroke="#b56d6d" stroke-width=".8" d="M268,150 C276,170 276,190 274,210 C272,250 274,300 278,392 L292,392 L290,150Z"/>
  <!-- nasal cavity -->
  <path fill="url(#nas)" stroke="#5b1a27" stroke-width=".8" d="M50,175 C58,166 68,154 80,140 C96,122 122,114 154,112 C196,110 236,116 256,132 C266,142 271,156 271,176 L262,186 L213,181 C180,184 140,190 103,198 C86,192 68,182 50,175Z"/>
  <g fill="#c56b78" opacity=".85" stroke="#7a2a39" stroke-width=".6">
    <path d="M118,130 C150,122 196,122 224,132 C204,138 160,138 118,134Z"/>
    <path d="M110,150 C146,140 202,142 236,152 C212,160 156,160 110,155Z"/>
    <path d="M104,170 C140,162 196,164 240,172 C214,180 150,180 104,175Z"/>
  </g>
  <!-- oral cavity + pharynx airway -->
  <path fill="url(#cav)" d="M50,227 C64,225 78,224 84,222 C92,216 98,208 106,203 C140,188 180,184 213,190 L262,190 C268,196 270,206 270,214 C268,250 268,300 272,334 L250,336 C240,326 230,320 222,316 C200,304 160,300 118,292 C102,282 92,270 86,250 C70,240 56,234 50,227Z"/>
  <!-- hard palate bone -->
  <path fill="url(#bone)" stroke="#b9a27c" stroke-width="1" d="M92,201 C96,198 100,197 104,198 C140,190 180,183 213,181 L213,191 C180,186 140,190 106,204 C102,206 97,206 92,204Z"/>
  <path id="alv" fill="#e9a3a3" stroke="#a65a62" stroke-width=".7" d="M90,203 C96,200 104,199 110,202 C106,206 98,208 90,208Z"/>
  <!-- velum -->
  <path id="velum" fill="url(#mus)" stroke="#9c4a57" stroke-width="1"/>
  <circle id="uvula" r="4" fill="#d47a83" stroke="#9c4a57" stroke-width=".8"/>
  <!-- larynx -->
  <path fill="#d98d8d" stroke="#9c4a57" stroke-width=".8" d="M236,330 C244,334 250,338 252,346 L256,392 L240,392 L238,350 C236,342 232,336 228,332Z"/>
  <path fill="#c9737d" stroke="#9c4a57" stroke-width=".8" d="M272,334 L274,392 L268,392 L268,350Z"/>
  <path fill="#e6b2a9" stroke="#9c4a57" stroke-width=".8" d="M240,322 C246,310 252,300 258,292 C260,300 256,314 248,330Z"/>
  <g id="folds"><path fill="#f0d6cf" stroke="#9c4a57" stroke-width=".8" d="M253,350 L262,352 L253,355Z"/><path fill="#f0d6cf" stroke="#9c4a57" stroke-width=".8" d="M269,349 L263,352 L269,356Z"/></g>
  ${[0,1,2].map(i=>`<rect x="252" y="${362+i*9}" width="18" height="4" rx="2" fill="#e8c6b8" stroke="#b07f74" stroke-width=".5"/>`).join('')}
  <!-- tongue -->
  <path id="tongue" fill="url(#tng)" stroke="#8e2a3c" stroke-width="1.2"/>
  <path id="tongueSheen" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>
  <!-- jaw, teeth, lips -->
  <path id="jaw" fill="url(#skin)"/>
  <path id="utooth" fill="url(#tooth)" stroke="#a89f8a" stroke-width=".9" d="M93,200 C95,212 91,226 82,234 C79,233 78,229 80,224 C82,214 84,206 86,199Z"/>
  <path id="ltooth" fill="url(#tooth)" stroke="#a89f8a" stroke-width=".9" d="M86,237 C90,244 95,254 98,266 L91,268 C87,257 83,247 82,239Z"/>
  <path id="ulip" fill="url(#skin)" stroke="#8a5a44" stroke-width="1.1"/>
  <path id="llip" fill="url(#skin)" stroke="#8a5a44" stroke-width="1.1"/>
  <path id="uver" fill="url(#lip)" stroke="#8a3c44" stroke-width=".8"/>
  <path id="lver" fill="url(#lip)" stroke="#8a3c44" stroke-width=".8"/>
  <path id="jawline" fill="none" stroke="#8a5a44" stroke-width="1.2"/>
  <!-- airflow -->
  <path id="flowOral" class="flow" d="M262,330 C266,280 262,230 240,214 C200,212 140,214 90,228 L30,228"/>
  <path id="flowNasal" class="flow" d="M262,330 C266,260 268,200 262,180 C240,150 120,150 70,168 L28,172"/>
  <!-- glottis inset (view from above) -->
  <g transform="translate(320,124)" class="inset">
    <circle r="21" fill="#fffdf7" stroke="#161514" stroke-width="1.2"/>
    <ellipse rx="15" ry="17" fill="#e7a9a0"/>
    <g id="gl"><path id="glL" fill="#f5e6df" stroke="#9c4a57" stroke-width=".8"/><path id="glR" fill="#f5e6df" stroke="#9c4a57" stroke-width=".8"/></g>
    <text y="31" text-anchor="middle" class="svgsmall">glottis</text>
  </g>
  <!-- marks -->
  <g id="marks" class="marks">${marks.map(([n,t,x,y])=>`<g class="mk" data-n="${n}" transform="translate(${x},${y})"><title>${t}</title><circle r="6"/><text y="3" text-anchor="middle">${n}</text></g>`).join('')}</g>
  <circle id="grab" r="12" class="grab"/>
  </svg>`;
}
let anim=null;
function renderTract(){
  const s=VS, svg=$('#tract'); if(!svg)return;
  $('#tongue',svg).setAttribute('d',tonguePath(s));
  $('#tongueSheen',svg).setAttribute('d',`M${s.px+24},${s.py+10} Q${s.px},${s.py+3} ${s.px-24},${s.py+8}`);
  const vp=velumPath(s.velum); $('#velum',svg).setAttribute('d',vp.d); const u=$('#uvula',svg); u.setAttribute('cx',vp.tip[0]-1); u.setAttribute('cy',vp.tip[1]+1);
  const L=lipPaths(s); $('#ulip',svg).setAttribute('d',L.upper); $('#llip',svg).setAttribute('d',L.lower); const lt=`translate(${s.lab*5},0) rotate(${s.lab*16} 70 ${268+s.jaw})`; $('#llip',svg).setAttribute('transform',lt); $('#lver',svg).setAttribute('transform',lt); $('#uver',svg).setAttribute('d',L.uver); $('#lver',svg).setAttribute('d',L.lver);
  $('#jaw',svg).setAttribute('d',jawPath(s.jaw)); $('#jawline',svg).setAttribute('d',jawLine(s.jaw));
  $('#ltooth',svg).setAttribute('transform',`translate(${s.jaw*.15},${s.jaw})`);
  const g=$('#grab',svg); g.setAttribute('cx',s.px); g.setAttribute('cy',s.py+8);
  // glottis: open V for voiceless/rest, nearly closed for voicing
  const open=s.glottis==='voiced'?1.2:(s.glottis==='open'?8:5);
  $('#glL',svg).setAttribute('d',`M-1,-15 L${-open},14 L-12,12 L-10,-12Z`);
  $('#glR',svg).setAttribute('d',`M1,-15 L${open},14 L12,12 L10,-12Z`);
  svg.classList.toggle('voicing',s.glottis==='voiced');
}
function setVS(target,ms=180){
  const from=Object.assign({},VS), t0=performance.now();
  if(target.glottis)VS.glottis=target.glottis;
  cancelAnimationFrame(anim);
  if(ms<=0||matchMedia('(prefers-reduced-motion: reduce)').matches){Object.assign(VS,target);renderTract();return;}
  const step=t=>{const k=Math.min(1,(t-t0)/ms), e=k<.5?2*k*k:1-(-2*k+2)**2/2;
    for(const key in target) if(typeof target[key]==='number') VS[key]=lerp(from[key],target[key],e);
    renderTract(); if(k<1)anim=requestAnimationFrame(step);};
  anim=requestAnimationFrame(step);
}
function flows(oral,nasal){const s=$('#tract'); if(!s)return; s.classList.toggle('fo',!!oral); s.classList.toggle('fn',!!nasal);}
function markOn(ns){$$('#marks .mk').forEach(m=>m.classList.toggle('on',ns.includes(+m.dataset.n)));}
/* ================= AUDIO: glottal source + formant (Klatt-style cascade) synth =================
   Own code. Approach inspired by Pink Trombone (Neil Thapen, MIT) — a glottal pulse plus noise
   shaped by a vocal tract — but here the tract is a cascade of 2-pole resonators (formants). */
const A = {c:null, ok:false, F:[500,1500,2500,3500]};
function lfPulseCoeffs(H){
  // One period of an LF-style glottal flow derivative: Rosenberg opening/closing + exponential return phase.
  const N=2048, Tp=.42, Te=.58, Ta=.018, d=new Float32Array(N);
  const flow=t=>t<Tp?.5*(1-Math.cos(Math.PI*t/Tp)):(t<Te?Math.cos(Math.PI/2*(t-Tp)/(Te-Tp)):0);
  let Ee=0;
  for(let n=0;n<N;n++){const t=n/N, t2=(n+1)/N;
    if(t<Te){d[n]=(flow(Math.min(t2,Te))-flow(t))*N; Ee=d[n];}
    else d[n]=Ee*Math.exp(-(t-Te)/Ta);}
  let m=0;for(const v of d)m+=v;m/=N;for(let n=0;n<N;n++)d[n]-=m;
  const re=new Float32Array(H+1), im=new Float32Array(H+1);
  for(let k=1;k<=H;k++){let a=0,b=0;for(let n=0;n<N;n++){const w=2*Math.PI*k*n/N;a+=d[n]*Math.cos(w);b+=d[n]*Math.sin(w);}re[k]=2*a/N;im[k]=2*b/N;}
  return [re,im];
}
function initAudio(){
  if(A.c){ if(A.c.state!=='running') A.c.resume(); return A.c; }
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null;
  try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){}
  const c=A.c=new AC();
  const g=(v)=>{const n=c.createGain();n.gain.value=v;return n;};
  const [re,im]=lfPulseCoeffs(90);
  A.osc=c.createOscillator(); A.osc.setPeriodicWave(c.createPeriodicWave(re,im)); A.osc.frequency.value=ST.pitch;
  A.vib=c.createOscillator(); A.vib.frequency.value=5.1; A.vibG=g(ST.pitch*.008); A.vib.connect(A.vibG).connect(A.osc.frequency);
  A.voice=g(0); A.osc.connect(A.voice);
  // white noise
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate), ch=nb.getChannelData(0);
  for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
  A.noise=c.createBufferSource(); A.noise.buffer=nb; A.noise.loop=true;
  // aspiration (goes through the tract)
  A.aspHP=c.createBiquadFilter(); A.aspHP.type='highpass'; A.aspHP.frequency.value=400;
  A.asp=g(0); A.noise.connect(A.aspHP).connect(A.asp);
  A.breath=g(.012); A.aspHP.connect(A.breath);            // a little constant breathiness while voicing
  A.breathGate=g(0); A.breath.connect(A.breathGate); A.voiceEnv=A.breathGate;
  A.tractIn=g(1); A.voice.connect(A.tractIn); A.asp.connect(A.tractIn); A.breathGate.connect(A.tractIn);
  // formant cascade (lowpass biquads = unity-DC-gain resonators; Q in dB per Web Audio spec)
  A.R=[0,1,2,3].map(i=>{const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=A.F[i];f.Q.value=12;return f;});
  A.tractIn.connect(A.R[0]);A.R[0].connect(A.R[1]);A.R[1].connect(A.R[2]);A.R[2].connect(A.R[3]);
  A.shelf=c.createBiquadFilter();A.shelf.type='highshelf';A.shelf.frequency.value=2500;A.shelf.gain.value=10;
  A.norm=g(.05); A.oral=g(1); A.R[3].connect(A.shelf).connect(A.norm).connect(A.oral);
  // nasal murmur branch (voice → low resonance + weak 2nd resonance)
  A.nas1=c.createBiquadFilter();A.nas1.type='lowpass';A.nas1.frequency.value=260;A.nas1.Q.value=14;
  A.nas2=c.createBiquadFilter();A.nas2.type='peaking';A.nas2.frequency.value=1100;A.nas2.Q.value=3;A.nas2.gain.value=8;
  A.nasal=g(0); A.voice.connect(A.nas1).connect(A.nas2).connect(A.nasal);
  // voice bar (voicing during a closure)
  A.barLP=c.createBiquadFilter();A.barLP.type='lowpass';A.barLP.frequency.value=220;A.barLP.Q.value=4;
  A.bar=g(0); A.osc.connect(A.barLP).connect(A.bar);
  // frication / burst branch (noise at the constriction, bypasses most of the tract)
  A.fBP=c.createBiquadFilter();A.fBP.type='bandpass';A.fBP.frequency.value=5000;A.fBP.Q.value=1;
  A.fHP=c.createBiquadFilter();A.fHP.type='highpass';A.fHP.frequency.value=1000;
  A.fric=g(0); A.noise.connect(A.fBP).connect(A.fHP).connect(A.fric);
  A.master=g(.9); A.comp=c.createDynamicsCompressor(); A.comp.threshold.value=-14; A.comp.ratio.value=6;
  [A.oral,A.nasal,A.bar,A.fric].forEach(n=>n.connect(A.master));
  A.master.connect(A.comp).connect(c.destination);
  A.osc.start(); A.vib.start(); A.noise.start();
  A.ok=true; document.documentElement.dataset.audio='on';
  updateSoundBtn();
  return c;
}
function now(){return A.c.currentTime;}
const BW=[70,95,150,220];
function normFor(F){ // keep loudness roughly even across vowels (resonance peaks stack when F1/F2 are close)
  const f=new Float32Array([F[0]]), mag=new Float32Array(1), ph=new Float32Array(1); let m=1;
  // analytic approx of cascade gain at F1: product of each resonator's response at F1
  for(let i=0;i<4;i++){const q=F[i]/BW[i], r=F[0]/F[i]; m*=1/Math.sqrt((1-r*r)**2+(r/q)**2);}
  return 2.4*Math.pow(F[0]/300,1.15)/Math.max(1,m);
}
function setFormants(F,t,tc){ // smooth move
  if(!A.ok)return; t=t??now(); tc=tc??.02;
  for(let i=0;i<4;i++){const f=Math.max(90,F[i]||3500);
    A.R[i].frequency.setTargetAtTime(f,t,tc);
    A.R[i].Q.setTargetAtTime(20*Math.log10(f/BW[i]),t,tc);}
  A.norm.gain.setTargetAtTime(normFor(F)*.9,t,tc);
}
function rampFormants(F,t){ // linear ramp to F, ending at t
  for(let i=0;i<4;i++){const f=Math.max(90,F[i]||3500);
    A.R[i].frequency.linearRampToValueAtTime(f,t);A.R[i].Q.linearRampToValueAtTime(20*Math.log10(f/BW[i]),t);}
  A.norm.gain.linearRampToValueAtTime(normFor(F)*.9,t);
}
function holdFormants(F,t){for(let i=0;i<4;i++){const f=Math.max(90,F[i]||3500);A.R[i].frequency.setValueAtTime(f,t);A.R[i].Q.setValueAtTime(20*Math.log10(f/BW[i]),t);}A.norm.gain.setValueAtTime(normFor(F)*.9,t);}
function cancelAll(t){
  [A.voice.gain,A.asp.gain,A.nasal.gain,A.bar.gain,A.fric.gain,A.oral.gain,A.breathGate.gain,A.fBP.frequency,A.fBP.Q,A.fHP.frequency,A.osc.frequency,A.norm.gain,
   ...A.R.map(r=>r.frequency),...A.R.map(r=>r.Q)].forEach(p=>{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);});
}
function setPitch(hz){ST.pitch=hz; if(A.ok){A.osc.frequency.setTargetAtTime(hz,now(),.03);A.vibG.gain.setTargetAtTime(hz*.008,now(),.05);}}
function voiceLevel(v,tc){ if(!A.ok)return; const t=now(); A.voice.gain.setTargetAtTime(v*.9,t,tc||.025); A.breathGate.gain.setTargetAtTime(v,t,tc||.025);}
function setNasal(v){ if(!A.ok)return; const t=now(); A.nasal.gain.setTargetAtTime(v*.18,t,.04); A.oral.gain.setTargetAtTime(1-v*.35,t,.04);}
/* ================= Sound recipes ================= */
const LOCUS={bilabial:[250,800,2200,3400],labiodental:[300,1100,2300,3400],interdental:[300,1400,2500,3500],
  alveolar:[260,1750,2650,3500],palatal:[280,2100,2700,3500],velar:[260,1650,2000,3300],glottal:null};
const FRIC={ // centre, Q, gain, highpass
  s:[6200,1.6,.3,3500], z:[6200,1.6,.18,3500], 'ʃ':[3000,2.2,.34,1800], 'ʒ':[3000,2.2,.2,1800],
  f:[5000,.35,.1,1200], v:[5000,.35,.06,1200], 'θ':[5500,.35,.08,1500], 'ð':[5500,.35,.05,1500]};
const BURST={bilabial:[900,.8,.35,200],alveolar:[4200,1.2,.5,1500],velar:[2100,2.5,.55,700],palatal:[3000,2,.5,1500]};
function vowelF(ipa){return V(ipa).F.concat([3500]);}
function envNow(){if(!A.ok)return; const t=now()+.005; cancelAll(t); return t;}
/* Play a steady vowel (or the current free-play shape) for dur seconds */
function playVowel(F,dur,opts={}){
  if(!A.ok)return 0; const t=envNow(); const p0=ST.pitch;
  holdFormants(F,t); A.oral.gain.setValueAtTime(1-(ST.velum*.35),t); A.nasal.gain.setValueAtTime(ST.velum*.18,t);
  A.osc.frequency.setValueAtTime(p0*1.04,t); A.osc.frequency.linearRampToValueAtTime(p0*.92,t+dur);
  A.voice.gain.setValueAtTime(0,t); A.voice.gain.linearRampToValueAtTime(.9,t+.03);
  A.breathGate.gain.setValueAtTime(0,t); A.breathGate.gain.linearRampToValueAtTime(1,t+.03);
  A.voice.gain.setValueAtTime(.9,t+dur-.06); A.voice.gain.linearRampToValueAtTime(0,t+dur);
  A.breathGate.gain.setValueAtTime(1,t+dur-.06); A.breathGate.gain.linearRampToValueAtTime(0,t+dur);
  A.osc.frequency.setValueAtTime(p0,t+dur+.01);
  if(opts.to){ // diphthong glide
    holdFormants(F,t+opts.hold); rampFormants(opts.to,t+dur-.08);
  }
  return dur;
}
/* Consonant + vowel. Returns a timeline {release, vowelStart, total} (seconds) for the diagram animation. */
function playCV(c,vow){
  if(!A.ok)return null;
  const t=envNow(), Vf=vowelF(vow), p=ST.pitch, P=c.place[0], vd=c.voice==='voiced';
  const L=LOCUS[P]||Vf, vowDur=.38, tl={};
  const on=(param,v,at)=>param.setValueAtTime(v,t+at), lin=(param,v,at)=>param.linearRampToValueAtTime(v,t+at);
  const voiceOn=(at,a=.9,r=.025)=>{on(A.voice.gain,0,at);lin(A.voice.gain,a,at+r);on(A.breathGate.gain,0,at);lin(A.breathGate.gain,1,at+r);};
  const fricSet=(spec,at)=>{on(A.fBP.frequency,spec[0],at);on(A.fBP.Q,spec[1],at);on(A.fHP.frequency,spec[3],at);};
  const vowelPart=(at)=>{ // vowel after the consonant, with formant transition from the locus
    rampFormants(Vf,t+at+.07);
    on(A.osc.frequency,p*1.05,at); lin(A.osc.frequency,p*.92,at+vowDur);
    on(A.voice.gain,.9,at+vowDur-.07); lin(A.voice.gain,0,at+vowDur);
    on(A.breathGate.gain,1,at+vowDur-.07); lin(A.breathGate.gain,0,at+vowDur); return at+vowDur;};
  [A.voice.gain,A.asp.gain,A.nasal.gain,A.bar.gain,A.fric.gain,A.breathGate.gain].forEach(g=>on(g,0,0));
  on(A.oral.gain,1,0); holdFormants(L,t);
  let end=0;
  switch(c.manner){
  case 'stop':{
    const clo=.09, b=BURST[P]; tl.release=clo;
    if(vd){on(A.bar.gain,.5,0); on(A.osc.frequency,p*.95,0); on(A.bar.gain,.5,clo); lin(A.bar.gain,0,clo+.01);}
    fricSet(b,clo); on(A.fric.gain,0,clo); lin(A.fric.gain,b[2]*(vd?.6:1),clo+.002); lin(A.fric.gain,0,clo+(vd?.01:.018));
    if(vd){voiceOn(clo+.004,.9,.015); rampFormants(L,t+clo); end=vowelPart(clo+.004);}
    else{ const vot=.065; holdFormants(L,t+clo); on(A.asp.gain,0,clo+.008); lin(A.asp.gain,.5,clo+.015); on(A.asp.gain,.5,clo+vot-.01); lin(A.asp.gain,0,clo+vot+.01);
      rampFormants(Vf,t+clo+vot); voiceOn(clo+vot,.9,.02); end=vowelPart(clo+vot);}
    tl.vowelStart=clo+.02; break;}
  case 'fricative':{
    const dur=.2;
    if(P==='glottal'){ holdFormants(Vf,t); on(A.asp.gain,0,0); lin(A.asp.gain,.55,.04); on(A.asp.gain,.55,dur-.02); lin(A.asp.gain,0,dur+.02);
      voiceOn(dur-.02); tl.release=dur*.6; tl.vowelStart=dur; end=vowelPart(dur); break;}
    const f=FRIC[c.ipa]; fricSet(f,0); on(A.fric.gain,0,0); lin(A.fric.gain,f[2],.05); on(A.fric.gain,f[2],dur-.02); lin(A.fric.gain,0,dur+.015);
    if(vd){ voiceOn(0,.35,.04); on(A.bar.gain,0,0); lin(A.bar.gain,.35,.04); on(A.bar.gain,.35,dur-.01); lin(A.bar.gain,0,dur+.02);
      on(A.voice.gain,.35,dur-.02); lin(A.voice.gain,.9,dur+.03); on(A.breathGate.gain,1,dur);}
    else voiceOn(dur-.01);
    tl.release=dur; tl.vowelStart=dur; end=vowelPart(dur); break;}
  case 'affricate':{
    const clo=.08, fd=.11, f=FRIC[c.ipa==='tʃ'?'ʃ':'ʒ'], b=BURST.palatal; tl.release=clo;
    if(vd){on(A.bar.gain,.45,0); on(A.bar.gain,.45,clo); lin(A.bar.gain,.3,clo+.01);on(A.bar.gain,.3,clo+fd);lin(A.bar.gain,0,clo+fd+.02);}
    fricSet(f,clo); on(A.fric.gain,0,clo); lin(A.fric.gain,f[2]*1.3,clo+.006); lin(A.fric.gain,f[2]*(vd?.7:1),clo+.03); on(A.fric.gain,f[2]*(vd?.7:1),clo+fd-.02); lin(A.fric.gain,0,clo+fd+.01);
    if(vd){voiceOn(clo,.35,.02); on(A.voice.gain,.35,clo+fd-.02); lin(A.voice.gain,.9,clo+fd+.02);} else voiceOn(clo+fd-.01);
    tl.vowelStart=clo+fd; end=vowelPart(clo+fd); break;}
  case 'nasal':{
    if(c.final){ // /ŋ/ never starts an English word: play vowel + ŋ + vowel (like "singing")
      holdFormants(Vf,t); voiceOn(0); on(A.oral.gain,1,.22); lin(A.oral.gain,0,.25); on(A.nasal.gain,0,.21); lin(A.nasal.gain,.28,.25);
      rampFormants(L,t+.25); on(A.nasal.gain,.28,.4); lin(A.nasal.gain,0,.43); on(A.oral.gain,0,.4); lin(A.oral.gain,1,.43);
      tl.closeAt=.22; tl.release=.42; tl.vowelStart=.42; end=vowelPart(.42); break;}
    voiceOn(0); on(A.oral.gain,0,0); on(A.nasal.gain,0,0); lin(A.nasal.gain,.28,.03); on(A.nasal.gain,.28,.13); lin(A.nasal.gain,0,.16);
    on(A.oral.gain,0,.13); lin(A.oral.gain,1,.16); tl.release=.13; tl.vowelStart=.14; end=vowelPart(.14); break;}
  case 'liquid':{
    const LF=c.ipa==='l'?[360,1050,2750,3500]:[320,1060,1550,3200];
    holdFormants(LF,t); voiceOn(0); on(A.oral.gain,.6,0); on(A.oral.gain,.6,.1); lin(A.oral.gain,1,.15);
    holdFormants(LF,t+.1); tl.release=.1; tl.vowelStart=.12; end=vowelPart(.1); break;}
  case 'glide':{
    const GF=c.ipa==='j'?[260,2250,3000,3600]:[290,650,2200,3300];
    holdFormants(GF,t);
    if(c.ipa==='hw'){on(A.asp.gain,0,0);lin(A.asp.gain,.45,.03);on(A.asp.gain,.45,.1);lin(A.asp.gain,0,.13);voiceOn(.1);holdFormants(GF,t+.12);end=vowelPart(.12);tl.release=.12;}
    else{voiceOn(0); holdFormants(GF,t+.05); end=vowelPart(.05); tl.release=.06;}
    tl.vowelStart=tl.release+.05; break;}
  }
  on(A.osc.frequency,p,end+.02);
  tl.total=end; return tl;
}
/* ================= Readout & sound-follow ================= */
function readout(sym,text,extra){
  $('#roSym').textContent=sym; $('#roTxt').innerHTML=text; $('#roExtra').innerHTML=extra||'';
  clearTimeout(readout.t); readout.t=setTimeout(()=>{$('#live').textContent=text.replace(/<[^>]+>/g,'');},400);
}
function sounding(){return ST.holding||ST.always;}
function followSound(){ if(!A.ok)return;
  if(sounding()){ setFormants(formantsAt(ST.b,ST.h,ST.round,ST.retro)); voiceLevel(1); VS.glottis='voiced'; flows(1,ST.velum>.5);}
  else { voiceLevel(0,.04); VS.glottis='rest'; flows(0,0);} renderTract(); }
function vowelReadout(){
  const r=describeVowelSpot(); let extra='';
  const nr=nearest(ST.b,ST.h,false);
  if(!ST.retro && nr.v && nr.v.adv==='central' && Math.abs(nr.v.h-.5)<.3) extra='Tip: curl the tongue tip back (Retroflex) for <span class="ipa">/ɝ, ɚ/</span> — mid central, rounded, r-coloured.';
  if(ST.retro) extra='Retroflex: tongue tip curled back. <span class="ipa">/ɝ/</span> is stressed (fur), <span class="ipa">/ɚ/</span> unstressed (teacher).';
  if(r.v&&r.v.words) extra=(extra?extra+'<br>':'')+`as in <b>${r.v.words.join(', ')}</b>`;
  readout(r.sym,esc(r.text),extra);
  const tip=$('#retroTip'); if(tip) tip.hidden=!( nr.v && nr.v.adv==='central' && !ST.retro);
}
function autoRound(){ if(ST.roundAuto&&!ST.retro){const n=nearest(ST.b,ST.h,false); if(n.v)ST.round=n.v.rounded;} }
function applyVowel(ms){
  autoRound();
  setVS(vowelPose(ST.b,ST.h,ST.round,ST.retro),ms??0);
  const q=quadXY(ST.b,ST.h); $$('.qdot').forEach(d=>{d.setAttribute('cx',q.x);d.setAttribute('cy',q.y);});
  vowelReadout(); followSound(); syncToggles();
}
function tapVowel(ipa,silent){
  const v=V(ipa); ST.b=v.b; ST.h=v.h; ST.round=v.rounded; ST.retro=v.retro; ST.roundAuto=true;
  $$('.vn').forEach(n=>n.classList.toggle('on',n.dataset.ipa===ipa));
  applyVowel(220); if(silent)return;
  initAudio(); if(!A.ok)return;
  const dur=v.tense===false?.4:.6; VS.glottis='voiced'; flows(1,ST.velum>.5); renderTract();
  if(!sounding()){ playVowel(formantsAt(v.b,v.h,v.rounded,v.retro),dur); setTimeout(()=>{if(!sounding()){VS.glottis='rest';flows(0,0);renderTract();}},dur*1000+60);}
}
function playDiph(d){
  initAudio(); const a=V(d.from), b=V(d.to);
  ST.b=a.b;ST.h=a.h;ST.round=a.rounded;ST.retro=false; applyVowel(120);
  $$('.dpath').forEach(p=>p.classList.toggle('on',p.dataset.d===d.ipa));
  readout(d.ipa,`diphthong /${d.ipa}/ — ${esc(d.note)}`,`as in <b>${d.word}</b>`);
  if(A.ok){ VS.glottis='voiced'; flows(1,0); playVowel(formantsAt(a.b,a.h,a.rounded,false),.62,{hold:.13,to:formantsAt(b.b,b.h,b.rounded,false)}); }
  setTimeout(()=>{ST.b=b.b;ST.h=b.h;ST.round=b.rounded; setVS(vowelPose(b.b,b.h,b.rounded,false),380);
    const q=quadXY(b.b,b.h); $$('.qdot').forEach(x=>{x.setAttribute('cx',q.x);x.setAttribute('cy',q.y);}); syncToggles();},140);
  setTimeout(()=>{if(!sounding()){VS.glottis='rest';flows(0,0);renderTract();} readout(d.ipa,`diphthong /${d.ipa}/ — ${esc(d.note)}`,`as in <b>${d.word}</b>`);},760);
}

/* ================= Vowel quadrangle ================= */
function quadSVG(o={}){
  const lv=[['High',0,1],['Mid-high',.25,0],['Mid',.5,1],['Mid-low',.75,0],['Low',1,1]];
  const edge=h=>[quadXY(0,h),quadXY(1,h)];
  const [tl,tr]=edge(0),[bl,br]=edge(1), c0=quadXY(.5,0), c1=quadXY(.5,1);
  const nodes=D.vowels.map(v=>{const p=quadXY(v.b,v.h), og=!v.simple;
    const cls=['vn',og?'og':'',v.tense?'tense':'lax'].join(' ');
    return `<g class="${cls}" data-ipa="${v.ipa}" role="button" tabindex="0" aria-label="${og?'on-glide ':''}/${v.ipa}/: ${esc(vowelDesc(v))}"><circle cx="${p.x}" cy="${p.y}" r="${og?12:14}"/><text x="${p.x}" y="${p.y+5}" text-anchor="middle" class="ipa">${o.hide?'':v.ipa}</text></g>`;}).join('');
  const dp=D.diphthongs.map(d=>{const a=quadXY(V(d.from).b,V(d.from).h), b=quadXY(V(d.to).b,V(d.to).h);
    return `<path class="dpath" data-d="${d.ipa}" d="M${a.x},${a.y} Q${(a.x+b.x)/2+(d.ipa==='aʊ'?18:-6)},${(a.y+b.y)/2+8} ${b.x},${b.y}" marker-end="url(#arr)"/>`;}).join('');
  return `<svg class="quad" id="${o.id||'quad'}" viewBox="0 0 340 204" role="group" aria-label="Vowel quadrangle with five heights, front, central and back">
  <defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10z" fill="currentColor"/></marker></defs>
  <polygon points="${tl.x},${tl.y} ${tr.x},${tr.y} ${br.x},${br.y} ${bl.x},${bl.y}" class="qbg"/>
  ${lv.map(([t,h,strong])=>{const [a,b]=edge(h);return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${strong?'ql':'ql dash'}"/><text x="${a.x-18}" y="${a.y+4}" text-anchor="end" class="qlab${strong?' strong':''}">${t}</text>`}).join('')}
  <line x1="${c0.x}" y1="${c0.y}" x2="${c1.x}" y2="${c1.y}" class="ql dash"/>
  <text x="${tl.x}" y="16" text-anchor="middle" class="qlab strong">Front</text><text x="${c0.x}" y="16" text-anchor="middle" class="qlab strong">Central</text><text x="${tr.x-6}" y="16" text-anchor="middle" class="qlab strong">Back</text>
  ${o.hide?'':dp}
  ${nodes}
  <circle class="qdot" r="18" cx="0" cy="0"/>
  </svg>`;
}
function attachDrag(el,fn){
  const pt=e=>{const m=el.getScreenCTM().inverse(); const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m); return p;};
  let st=null;
  el.addEventListener('pointerdown',e=>{ if(e.button>0)return; initAudio(); st={x:e.clientX,y:e.clientY,moved:false,target:e.target}; el.setPointerCapture(e.pointerId); fn(pt(e),'down',e,st); e.preventDefault();});
  el.addEventListener('pointermove',e=>{ if(!st)return; if(Math.hypot(e.clientX-st.x,e.clientY-st.y)>6)st.moved=true; fn(pt(e),'move',e,st); e.preventDefault();});
  const up=e=>{ if(!st)return; fn(pt(e),'up',e,st); st=null;};
  el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up);
}
function bindQuad(svg,onTap){
  attachDrag(svg,(p,ph,e,st)=>{
    const node=st.target.closest&&st.target.closest('.vn');
    if(onTap){ if(ph==='up') onTap(fromQuadXY(p.x,p.y),node); return; }
    if(ph==='down'){ if(!node){ST.holding=true; const r=fromQuadXY(p.x,p.y); ST.b=r.b;ST.h=r.h; applyVowel(0);} }
    if(ph==='move'&&(st.moved||!node)){ if(!ST.holding){ST.holding=true;} const r=fromQuadXY(p.x,p.y); ST.b=r.b;ST.h=r.h; applyVowel(0);}
    if(ph==='up'){ const was=ST.holding; ST.holding=false; if(node&&!st.moved){ if(was)followSound(); tapVowel(node.dataset.ipa);} else followSound(); }
  });
  svg.addEventListener('keydown',e=>{const n=e.target.closest('.vn'); if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();initAudio(); onTap?onTap({b:V(n.dataset.ipa).b,h:V(n.dataset.ipa).h},n):tapVowel(n.dataset.ipa);}});
}
function bindTract(){
  const svg=$('#tract');
  attachDrag(svg,(p,ph,e,st)=>{
    if(ST.tab==='cons'){ if(ph==='up'&&!st.moved) playCurrentCons(); return; }
    if(ST.tab==='chal') return;
    if(ph==='down'){ST.holding=true;}
    if(ph==='down'||ph==='move'){ const r=fromTongueXY(clamp(p.x,138,240),clamp(p.y-8,200,262)); ST.b=r.b;ST.h=r.h; applyVowel(ph==='down'?90:0);}
    if(ph==='up'){ST.holding=false; followSound();}
  });
  svg.addEventListener('keydown',e=>{ if(ST.tab==='cons'||ST.tab==='chal')return; const k={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,-.05],ArrowDown:[0,.05]}[e.key];
    if(k){e.preventDefault(); ST.b=clamp(ST.b+k[0],0,1); ST.h=clamp(ST.h+k[1],0,1); applyVowel(60);} 
    if(e.key===' '||e.key==='Enter'){e.preventDefault(); initAudio(); const F=formantsAt(ST.b,ST.h,ST.round,ST.retro); playVowel(F,.5);} });
}

/* ================= Consonants ================= */
const PLACE_MARK={bilabial:[1],labiodental:[1,2],interdental:[2,9],alveolar:[3,9],palatal:[4,9],velar:[5,9],glottal:[8]};
function lookupCons(place,manner,voiced){
  const all=D.consonants.filter(c=>c.place.includes(place)&&c.manner===manner);
  const hit=all.find(c=>(c.voice==='voiced')===voiced);
  return {hit,other:all.find(c=>c!==hit)};
}
function consDesc(c){const pl=c.bv?'bilabial-velar':c.place[0]; return `${c.voice} ${pl} ${c.mannerFull} /${c.ipa}/`;}
function playCons(c,vow,opts={}){
  initAudio();
  const hold=consPose(c), vp=V(vow), after=vowelPose(vp.b,vp.h,vp.rounded,false); after.velum=0;
  markOn(PLACE_MARK[c.place[0]].concat(c.manner==='nasal'?[5,6]:[]).concat(c.bv?[1,5]:[]));
  const vd=c.voice==='voiced';
  if(c.final){ setVS(Object.assign({},after,{glottis:'voiced'}),120); }
  else setVS(Object.assign({},hold,{glottis:vd?'voiced':'open'}),140);
  flows(c.manner!=='stop'&&!(c.manner==='affricate')&&c.manner!=='nasal', c.manner==='nasal');
  const tl=A.ok?playCV(c,vow):{release:.15,vowelStart:.2,total:.6};
  const ms=x=>Math.round(x*1000);
  if(c.final){ setTimeout(()=>{setVS(Object.assign({},hold,{glottis:'voiced'}),90);flows(0,1);},ms(tl.closeAt||.22)); }
  setTimeout(()=>{ setVS(Object.assign({},after,{glottis:'voiced'}),c.manner==='glide'?220:150); flows(1,0);},ms(tl.release));
  setTimeout(()=>{ VS.glottis='rest'; flows(0,0); renderTract(); if(opts.done)opts.done();},ms(tl.total)+80);
}
function playCurrentCons(){
  const {hit,other}=lookupCons(ST.place,ST.manner,ST.voiced);
  const pName=D.places.find(p=>p.id===ST.place).name.toLowerCase(), mName=ST.manner;
  const vName=ST.voiced?'voiced':'voiceless';
  $$('.pc').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===ST.place));
  $$('.mc').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===ST.manner));
  if(!hit){
    markOn(PLACE_MARK[ST.place]);
    let why='No English sound here.';
    if(other) why=`No English sound here. English has only the ${other.voice} one: <span class="ipa">/${other.ipa}/</span> (${other.word}).${other.manner==='nasal'?' Nasals are always voiced.':''}`;
    else if(ST.place==='glottal') why='No English sound here. The only glottal phoneme in Ch. 4 is the voiceless fricative <span class="ipa">/h/</span>.';
    readout('∅',`${vName} ${pName} ${mName}`,why); $('#consCard').classList.add('none'); return;
  }
  $('#consCard').classList.remove('none');
  const word=hit.word, ex=hit.final?`<span class="ipa">/ɑ${hit.ipa}ɑ/</span> — /ŋ/ never starts an English word, so it is played between vowels`:`played as <span class="ipa">/${hit.ipa}${ST.follow}/</span>`;
  readout(hit.ipa,esc(consDesc(hit)),`as in <b>${word}</b> · ${ex}${hit.bv?'<br>/w, hw/ use both lips and the velum (bilabial-velar).':''}`);
  playCons(hit,ST.follow);
}

/* ================= Panels ================= */
function tog(id,label,on,sub){return `<button class="tg" id="${id}" aria-pressed="${!!on}"><span class="sw" aria-hidden="true"></span><span><b>${label}</b>${sub?`<small>${sub}</small>`:''}</span></button>`;}
function syncToggles(){
  const m={tRound:ST.round,tRetro:ST.retro,tAlways:ST.always,tVelum:ST.velum>.5,fRound:ST.round,fRetro:ST.retro};
  for(const k in m){const b=document.getElementById(k); if(b)b.setAttribute('aria-pressed',!!m[k]);}
}
const PANELS={
 vowels(){return `<div class="pcard">
   <div class="phead"><h2>Vowels <span class="kicker">Ch. 3</span></h2><p>Tap a vowel, or drag the dot or the tongue. Filled = tense, outline = lax.</p></div>
   ${quadSVG({id:'quad'})}
   <p class="legend-a"><span class="ipa">/a/</span> (dashed) = low central on-glide of <span class="ipa">/aɪ, aʊ/</span> only, not one of the 14 simple vowels.</p>
   <div class="tgrid">${tog('tRound','Round lips',ST.round,'auto until you switch it')}${tog('tRetro','Retroflex',ST.retro,'tip curled: /ɝ ɚ/')}</div>
   <p class="hint" id="retroTip" hidden>Near the centre: turn on <b>Retroflex</b> to hear <span class="ipa">/ɝ, ɚ/</span>.</p>
   <h3 class="sub">Diphthongs</h3>
   <div class="row dip">${D.diphthongs.map(d=>`<button class="btn dbtn" data-d="${d.ipa}"><span class="ipa big">${d.ipa}</span><small>${d.word}</small></button>`).join('')}</div>
   <button class="btn primary hold" id="holdBtn">Hold to say it <span aria-hidden="true">●</span></button>
 </div>`;},
 cons(){return `<div class="pcard">
   <div class="phead"><h2>Consonants <span class="kicker">Ch. 4</span></h2><p>Pick voicing, place and manner. Named in the order <b>voicing – place – manner</b>.</p></div>
   <div class="seg vseg" role="group" aria-label="Voicing"><button data-v="0" aria-pressed="${!ST.voiced}">Voiceless</button><button data-v="1" aria-pressed="${ST.voiced}">Voiced</button></div>
   <h3 class="sub">Place</h3>
   <div class="chips3">${D.places.map(p=>`<button class="chip pc" data-p="${p.id}" aria-pressed="${p.id===ST.place}"><b>${p.name}</b><small>${p.hint}</small></button>`).join('')}</div>
   <h3 class="sub">Manner</h3>
   <div class="chips3">${D.manners.map(m=>`<button class="chip mc" data-m="${m.id}" aria-pressed="${m.id===ST.manner}"><b>${m.name}</b><small>${m.hint}</small></button>`).join('')}</div>
   <div class="row fol"><span class="kicker">Then the vowel</span><div class="seg fseg" role="group" aria-label="Following vowel">${D.followVowels.map(v=>`<button data-f="${v}" aria-pressed="${v===ST.follow}" class="ipa">${v}</button>`).join('')}</div>
   <button class="btn blue" id="replayC">▶ Play</button></div>
   <div id="consCard"></div>
   <h3 class="sub">All 25 consonants</h3>
   <div class="symbank">${D.consonants.map(c=>`<button class="sym ipa" data-c="${c.ipa}" aria-label="/${c.ipa}/ ${esc(consDesc(c))}">${c.ipa}</button>`).join('')}</div>
 </div>`;},
 free(){return `<div class="pcard">
   <div class="phead"><h2>Free play</h2><p>Drag the tongue in the mouth. Hold to make a sound, or switch on “Always voice”.</p></div>
   <label class="slider"><span><b>Pitch</b> <output id="pv">${ST.pitch} Hz</output></span><input type="range" id="pitch" min="70" max="300" step="1" value="${ST.pitch}" aria-label="Pitch in hertz"></label>
   <div class="tgrid">${tog('tAlways','Always voice',ST.always,'vocal folds keep vibrating')}${tog('tVelum','Velum open',ST.velum>.5,'air through the nose')}${tog('fRound','Round lips',ST.round)}${tog('fRetro','Retroflex',ST.retro)}</div>
   <p class="hint">Open the velum while voicing to hear a <b>nasalised</b> vowel — the velum is lowered for /m, n, ŋ/.</p>
   <div class="quadmini">${quadSVG({id:'quadF'})}</div>
 </div>`;},
 chal(){const c=SAVE.ch||{s:0,n:0,best:0,streak:0};return `<div class="pcard">
   <div class="phead"><h2>Challenge</h2><p>Listen, then answer. <span class="score">Score <b id="cs">${c.s}/${c.n}</b> · streak <b id="cst">${c.streak||0}</b> · best <b>${c.best||0}</b></span></p></div>
   <div class="seg cseg" role="group" aria-label="Challenge type"><button data-k="v" aria-pressed="${(SAVE.ck||'v')==='v'}">Vowels</button><button data-k="c" aria-pressed="${SAVE.ck==='c'}">Consonants</button></div>
   <div id="chBody"></div>
 </div>`;}
};
function renderPanel(){
  const p=$('#panel'); p.innerHTML=PANELS[ST.tab]();
  $$('[data-tab]').forEach(a=>a.setAttribute('aria-current',a.dataset.tab===ST.tab?'page':'false'));
  document.body.dataset.tab=ST.tab;
  if(ST.tab==='vowels'||ST.tab==='free'){ const q=$('.quad',p); bindQuad(q); applyVowel(160); markOn([9]); }
  if(ST.tab==='vowels'){
    $('#tRound').onclick=()=>{ST.round=!ST.round;ST.roundAuto=false;applyVowel(160);}; $('#tRetro').onclick=()=>{ST.retro=!ST.retro;applyVowel(160);};
    $$('.dbtn').forEach(b=>b.onclick=()=>playDiph(D.diphthongs.find(d=>d.ipa===b.dataset.d)));
    const hb=$('#holdBtn');
    hb.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();ST.holding=true;hb.classList.add('on');followSound();});
    const rel=()=>{ST.holding=false;hb.classList.remove('on');followSound();}; hb.addEventListener('pointerup',rel); hb.addEventListener('pointercancel',rel); hb.addEventListener('pointerleave',rel);
    hb.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();initAudio();playVowel(formantsAt(ST.b,ST.h,ST.round,ST.retro),.6);}});
  }
  if(ST.tab==='free'){
    const r=$('#pitch'); r.oninput=()=>{setPitch(+r.value);$('#pv').textContent=r.value+' Hz';SAVE.pitch=+r.value;persist();};
    $('#tAlways').onclick=()=>{initAudio();ST.always=!ST.always;followSound();syncToggles();};
    $('#tVelum').onclick=()=>{initAudio();ST.velum=ST.velum>.5?0:1;setNasal(ST.velum);applyVowel(220);markOn(ST.velum?[5,6]:[9]);};
    $('#fRound').onclick=()=>{ST.round=!ST.round;ST.roundAuto=false;applyVowel(160);}; $('#fRetro').onclick=()=>{ST.retro=!ST.retro;applyVowel(160);};
  }
  if(ST.tab==='cons'){
    ST.always=false; ST.holding=false; followSound();
    $$('.vseg button').forEach(b=>b.onclick=()=>{ST.voiced=b.dataset.v==='1';$$('.vseg button').forEach(x=>x.setAttribute('aria-pressed',x===b));playCurrentCons();});
    $$('.pc').forEach(b=>b.onclick=()=>{ST.place=b.dataset.p;playCurrentCons();});
    $$('.mc').forEach(b=>b.onclick=()=>{ST.manner=b.dataset.m;playCurrentCons();});
    $$('.fseg button').forEach(b=>b.onclick=()=>{ST.follow=b.dataset.f;$$('.fseg button').forEach(x=>x.setAttribute('aria-pressed',x===b));playCurrentCons();});
    $('#replayC').onclick=playCurrentCons;
    $$('.sym').forEach(b=>b.onclick=()=>{const c=D.consonants.find(x=>x.ipa===b.dataset.c); ST.place=c.place[0];ST.manner=c.manner;ST.voiced=c.voice==='voiced';
      $$('.vseg button').forEach(x=>x.setAttribute('aria-pressed',(x.dataset.v==='1')===ST.voiced)); playCurrentCons();});
    // show without sound first
    const {hit}=lookupCons(ST.place,ST.manner,ST.voiced);
    if(hit){ setVS(Object.assign(consPose(hit),{glottis:'rest'}),160); readout(hit.ipa,esc(consDesc(hit)),`as in <b>${hit.word}</b> · tap a button or the mouth to hear it`); markOn(PLACE_MARK[hit.place[0]]);}
  }
  if(ST.tab==='chal'){ ST.always=false; ST.holding=false; followSound();
    $$('.cseg button').forEach(b=>b.onclick=()=>{SAVE.ck=b.dataset.k;persist();$$('.cseg button').forEach(x=>x.setAttribute('aria-pressed',x===b));newQ();});
    newQ(); }
}
/* ================= Challenge ================= */
let CQ=null;
function newQ(){
  const k=SAVE.ck||'v', body=$('#chBody');
  setVS(Object.assign(vowelPose(.5,.6,false,false),{glottis:'rest'}),200); markOn([]);
  readout('?','Listen, then answer.','The mouth stays neutral so it doesn’t give the answer away.');
  if(k==='v'){
    const pool=D.vowels.filter(v=>v.simple); const v=pool[Math.floor(Math.random()*pool.length)];
    CQ={k,v,done:false};
    body.innerHTML=`<div class="row"><button class="btn blue big" id="chPlay">▶ Play the vowel</button><button class="btn" id="chNext">Skip</button></div>
      <p class="hint">Tap where it sits on the quadrangle.</p>${quadSVG({id:'quadC',hide:true})}<div class="fb" id="chFb" role="status"></div>`;
    bindQuad($('#quadC'),(r,node)=>answerV(node?V(node.dataset.ipa):null,r));
  } else {
    const c=D.consonants[Math.floor(Math.random()*D.consonants.length)];
    CQ={k,c,done:false,p:null,m:null};
    body.innerHTML=`<div class="row"><button class="btn blue big" id="chPlay">▶ Play the sound</button><button class="btn" id="chNext">Skip</button></div>
      <h3 class="sub">Place</h3><div class="chips3">${D.places.map(p=>`<button class="chip qp" data-p="${p.id}" aria-pressed="false"><b>${p.name}</b></button>`).join('')}</div>
      <h3 class="sub">Manner</h3><div class="chips3">${D.manners.map(m=>`<button class="chip qm" data-m="${m.id}" aria-pressed="false"><b>${m.name}</b></button>`).join('')}</div>
      <button class="btn primary" id="chCheck" disabled>Check</button><div class="fb" id="chFb" role="status"></div>`;
    $$('.qp').forEach(b=>b.onclick=()=>{CQ.p=b.dataset.p;$$('.qp').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#chCheck').disabled=!(CQ.p&&CQ.m);});
    $$('.qm').forEach(b=>b.onclick=()=>{CQ.m=b.dataset.m;$$('.qm').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#chCheck').disabled=!(CQ.p&&CQ.m);});
    $('#chCheck').onclick=answerC;
  }
  $('#chPlay').onclick=playQ; $('#chNext').onclick=newQ;
}
function playQ(){ initAudio(); if(!A.ok)return;
  if(CQ.k==='v'){const v=CQ.v; playVowel(formantsAt(v.b,v.h,v.rounded,v.retro),v.tense===false?.4:.6);}
  else { playCV(CQ.c,'ɑ'); }
}
function score(ok){const c=SAVE.ch||(SAVE.ch={s:0,n:0,best:0,streak:0}); c.n++; if(ok){c.s++;c.streak=(c.streak||0)+1;c.best=Math.max(c.best||0,c.streak);} else c.streak=0; persist();
  $('#cs').textContent=`${c.s}/${c.n}`; $('#cst').textContent=c.streak;}
const PAIR={'ɝ':'ɚ','ɚ':'ɝ','ʌ':'ə','ə':'ʌ'};
function answerV(picked,r){
  if(!CQ||CQ.done)return; if(!picked){ const n=nearest(r.b,r.h,false), n2=nearest(r.b,r.h,true); picked=(n2.d<n.d?n2:n).v; }
  const v=CQ.v, ok=picked.ipa===v.ipa||PAIR[v.ipa]===picked.ipa; CQ.done=true; score(ok);
  $$('#quadC .vn').forEach(n=>{n.querySelector('text').textContent=n.dataset.ipa; n.classList.toggle('right',n.dataset.ipa===v.ipa); n.classList.toggle('wrong',!ok&&n.dataset.ipa===picked.ipa);});
  const fb=$('#chFb'); fb.className='fb show '+(ok?'ok':'no');
  fb.innerHTML=`<b>${ok?'Correct!':'Not quite.'}</b> It was <span class="ipa">/${v.ipa}/</span> — ${esc(vowelDesc(v))}, as in ${v.words[0]}.${PAIR[v.ipa]?` <span class="ipa">/${v.ipa}/</span> and <span class="ipa">/${PAIR[v.ipa]}/</span> sound alike here; they differ by stress.`:''}${!ok?` You picked <span class="ipa">/${picked.ipa}/</span>.`:''} <button class="btn small" id="chNext2">Next →</button>`;
  $('#chNext2').onclick=newQ; ST.b=v.b;ST.h=v.h;ST.round=v.rounded;ST.retro=v.retro; setVS(vowelPose(v.b,v.h,v.rounded,v.retro),240); readout(v.ipa,esc(vowelDesc(v)),'');
}
function answerC(){
  if(!CQ||CQ.done)return; const c=CQ.c; CQ.done=true;
  const okP=c.place.includes(CQ.p), okM=c.manner===CQ.m, ok=okP&&okM; score(ok);
  $$('.qp').forEach(b=>b.classList.toggle('right',c.place.includes(b.dataset.p))); $$('.qm').forEach(b=>b.classList.toggle('right',b.dataset.m===c.manner));
  const fb=$('#chFb'); fb.className='fb show '+(ok?'ok':'no');
  fb.innerHTML=`<b>${ok?'Correct!':'Not quite.'}</b> It was <span class="ipa">/${c.ipa}/</span> — ${esc(consDesc(c))}, as in ${c.word}.${!okP?' Place was wrong.':''}${!okM?' Manner was wrong.':''} <button class="btn small" id="chNext2">Next →</button>`;
  $('#chNext2').onclick=newQ; readout(c.ipa,esc(consDesc(c)),''); playCons(c,'ɑ');
}

/* ================= Boot ================= */
function updateSoundBtn(){const b=$('#soundBtn'); if(!b)return; const on=A.ok&&A.c.state==='running'; b.setAttribute('aria-pressed',on); b.querySelector('span').textContent=on?'Sound on':'Tap for sound'; b.firstChild.textContent=on?'🔊 ':'🔈 ';}
function route(){const t=(location.hash.replace('#/','')||'vowels'); ST.tab=PANELS[t]?t:'vowels'; renderPanel();}
function boot(){
  $('#stage').innerHTML=tractSVG(); Object.assign(VS,vowelPose(ST.b,ST.h,false,false)); renderTract(); bindTract();
  document.body.classList.toggle('nolabels',!ST.labels);
  $('#lblBtn').setAttribute('aria-pressed',ST.labels);
  $('#lblBtn').onclick=()=>{ST.labels=!ST.labels;SAVE.labels=ST.labels;persist();document.body.classList.toggle('nolabels',!ST.labels);$('#lblBtn').setAttribute('aria-pressed',ST.labels);};
  $('#soundBtn').onclick=()=>{ if(A.ok&&A.c.state==='running'){A.c.suspend().then(updateSoundBtn);} else {initAudio(); A.c&&A.c.resume().then(updateSoundBtn); setTimeout(updateSoundBtn,300);} };
  // first touch anywhere unlocks audio (iOS Safari needs a user gesture)
  const unlock=()=>{initAudio(); if(A.c){A.c.resume().then(updateSoundBtn);} };
  window.addEventListener('pointerdown',unlock,{once:true,capture:true}); window.addEventListener('keydown',unlock,{once:true,capture:true});
  $('#themeBtn').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('phon3_theme',t)}catch(e){}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){ST.always=false;ST.holding=false;followSound();syncToggles();}});
  window.addEventListener('hashchange',route); route();
  window.__mouthlab={A,ST,VS,initAudio,playCV,playVowel,formantsAt,lookupCons,describeVowelSpot,tapVowel};
}
document.addEventListener('DOMContentLoaded',boot);
