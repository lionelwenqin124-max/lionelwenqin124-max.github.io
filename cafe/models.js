// Low-poly blocky models (characters, furniture, food, groceries)
(function(){
const T=THREE, MC={};
function mat(c){ c=String(c); if(!MC[c]) MC[c]=new T.MeshLambertMaterial({color:new T.Color(c)}); return MC[c]; }
function box(w,h,d,c,x=0,y=0,z=0,p){ const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c)); m.position.set(x,y,z); if(p)p.add(m); return m; }
function cyl(rt,rb,h,c,x=0,y=0,z=0,p,seg=10){ const m=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg),mat(c)); m.position.set(x,y,z); if(p)p.add(m); return m; }
function rbox(w,h,d,r,seg=3){ const g=new T.BoxGeometry(w,h,d,seg*2,seg*2,seg*2), p=g.attributes.position, v=new T.Vector3(), lo=new T.Vector3(-w/2+r,-h/2+r,-d/2+r), hi=new T.Vector3(w/2-r,h/2-r,d/2-r), c=new T.Vector3();
  for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); c.copy(v).clamp(lo,hi); const dl=v.sub(c); if(dl.lengthSq()>0) dl.setLength(r); c.add(dl); p.setXYZ(i,c.x,c.y,c.z); }
  g.computeVertexNormals(); return g; }
// shared sharp floor shadow
const SHM=new T.MeshBasicMaterial({color:0x1A2035,transparent:true,opacity:.2,depthWrite:false});
const PLG=new T.PlaneGeometry(1,1); PLG.rotateX(-Math.PI/2);
function shadow(w,d,x=0,z=0,p){ const m=new T.Mesh(PLG,SHM); m.scale.set(w,1,d); m.position.set(x+.06,.012,z+.06); m.renderOrder=-1; if(p)p.add(m); return m; }
// ---------- faces ----------
const FT={};
function faceTex(kind){
  if(FT[kind]) return FT[kind];
  const c=document.createElement("canvas"); c.width=c.height=128; const g=c.getContext("2d");
  g.fillStyle="#1A2035"; g.strokeStyle="#1A2035"; g.lineCap="round"; g.lineWidth=8;
  const eye=(x,y,r=9)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill();};
  const blush=()=>{g.fillStyle="rgba(255,120,140,.55)";g.beginPath();g.ellipse(26,76,11,7,0,0,7);g.ellipse(102,76,11,7,0,0,7);g.fill();g.fillStyle="#1A2035";};
  const grin=(open=1)=>{g.beginPath();g.moveTo(34,70);g.lineTo(94,70);g.quadraticCurveTo(94,70+40*open,64,70+40*open);g.quadraticCurveTo(34,70+40*open,34,70);g.fill();
    g.save();g.clip();g.fillStyle="#CD3B3B";g.beginPath();g.ellipse(64,70+40*open,20,14*open+2,0,0,7);g.fill();g.fillStyle="#fff";g.fillRect(36,70,56,7);g.restore();};
  if(kind==="grin"){eye(42,46);eye(86,46);grin();}
  else if(kind==="happy"){g.beginPath();g.arc(42,50,10,Math.PI*1.1,Math.PI*1.9);g.stroke();g.beginPath();g.arc(86,50,10,Math.PI*1.1,Math.PI*1.9);g.stroke();grin();blush();}
  else if(kind==="wink"){eye(42,46);g.beginPath();g.moveTo(76,46);g.lineTo(96,46);g.stroke();grin(.8);blush();}
  else if(kind==="smile"){eye(42,48);eye(86,48);g.beginPath();g.arc(64,66,24,.25*Math.PI,.75*Math.PI);g.stroke();}
  else if(kind==="angry"){eye(44,54,8);eye(84,54,8);g.beginPath();g.moveTo(28,34);g.lineTo(54,44);g.moveTo(100,34);g.lineTo(74,44);g.stroke();g.beginPath();g.arc(64,104,20,1.15*Math.PI,1.85*Math.PI);g.stroke();
    g.fillStyle="rgba(255,60,60,.35)";g.fillRect(14,60,100,14);}
  else if(kind==="wow"){eye(42,46);eye(86,46);g.beginPath();g.ellipse(64,90,12,16,0,0,7);g.fill();}
  else if(kind==="eatA"){g.beginPath();g.arc(42,50,10,Math.PI*1.1,Math.PI*1.9);g.stroke();g.beginPath();g.arc(86,50,10,Math.PI*1.1,Math.PI*1.9);g.stroke();g.beginPath();g.ellipse(64,86,14,12,0,0,7);g.fill();blush();}
  else if(kind==="eatB"){g.beginPath();g.arc(42,50,10,Math.PI*1.1,Math.PI*1.9);g.stroke();g.beginPath();g.arc(86,50,10,Math.PI*1.1,Math.PI*1.9);g.stroke();g.beginPath();g.moveTo(46,86);g.lineTo(82,86);g.stroke();blush();}
  else if(kind==="sad"){eye(42,50);eye(86,50);g.beginPath();g.arc(64,102,18,1.15*Math.PI,1.85*Math.PI);g.stroke();g.fillStyle="#7fc8ff";g.beginPath();g.ellipse(36,68,5,9,0,0,7);g.fill();}
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; FT[kind]=t; return t;
}
// ---------- characters ----------
const SKIN=["#F3B79B","#E8A783","#C98B66","#FFD3B5","#9A6646","#F6C7A6"];
const SHIRT=["#3A5998","#FFD700","#FFB6C1","#CD5C5C","#5BBE8A","#8E6CCF","#FF9F43","#48C9E0","#ffffff","#2E2E3A","#F7A6D8","#9BD35A"];
const PANTS=["#1A2035","#3A5998","#4a4a55","#7a5a3a","#2f6f5f","#d9d2c0","#6b4fa0"];
const HAIR=["#2b1d14","#5a3825","#1a1a1a","#a0602a","#e8c15a","#7a3b1f","#d97a9a"];
const HATC=["#CD5C5C","#3A5998","#FFD700","#1A2035","#5BBE8A","#FFB6C1","#FF9F43"];
const pick=(a,r)=>a[Math.floor(r()*a.length)];
function makeChar(o){
  o=o||{}; const r=o.rnd||Math.random;
  const skin=o.skin||pick(SKIN,r), shirt=o.shirt||pick(SHIRT,r), pants=o.pants||pick(PANTS,r), hairC=o.hair||pick(HAIR,r);
  const root=new T.Group(), body=new T.Group(); root.add(body);
  const TW=.42,TH=.42,TD=.22, L=.21, HH=.29;
  const hip=.42;
  const legs=[], arms=[];
  for(const s of [-1,1]){
    const p=new T.Group(); p.position.set(s*L/2,hip,0); body.add(p);
    box(L-.01,.42,TD-.01,pants,0,-.21,0,p); box(L-.01,.07,TD+.02,o.shoes||"#1A2035",0,-.385,.015,p); legs.push(p);
    const a=new T.Group(); a.position.set(s*(TW/2+L/2),hip+TH-.06,0); body.add(a);
    box(L-.01,.3,TD-.01,o.sleeve||shirt,0,-.09,0,a); box(L-.02,.14,TD-.02,skin,0,-.31,0,a); arms.push(a);
  }
  const torso=box(TW,TH,TD,shirt,0,hip+TH/2,0,body);
  if(o.apron){ box(TW*.8,TH*.85,.02,o.apron,0,hip+TH*.42,TD/2+.01,body); }
  if(o.stripe) box(TW+.004,.08,TD+.004,o.stripe,0,hip+TH*.55,0,body);
  const head=new T.Group(); head.position.set(0,hip+TH+HH/2+.01,0); body.add(head);
  const hm=new T.Mesh(rbox(HH,HH,HH,.07),mat(skin)); head.add(hm);
  const fm=new T.MeshBasicMaterial({map:faceTex(o.face||"grin"),transparent:true,depthWrite:false});
  const face=new T.Mesh(new T.PlaneGeometry(HH*.9,HH*.9),fm); face.position.z=HH/2+.003; head.add(face);
  // hair / hats
  const hs=o.hairStyle||"short", H=HH;
  if(hs==="short"){ box(H+.02,.08,H+.02,hairC,0,H/2,0,head); box(H+.02,.12,.06,hairC,0,H/2-.06,-H/2,head); }
  else if(hs==="spiky"){ for(let i=-1;i<=1;i++) box(.09,.12,H*.9,hairC,i*.09,H/2+.04,0,head).rotation.z=i*.3; box(H+.02,.05,H+.02,hairC,0,H/2,0,head); }
  else if(hs==="long"){ box(H+.03,.08,H+.03,hairC,0,H/2,0,head); box(H+.03,H+.1,.07,hairC,0,-.04,-H/2-.01,head); box(.05,H*.9,H*.7,hairC,-H/2-.01,-.03,-.03,head); box(.05,H*.9,H*.7,hairC,H/2+.01,-.03,-.03,head); }
  else if(hs==="bun"){ box(H+.02,.07,H+.02,hairC,0,H/2,0,head); box(.15,.13,.13,hairC,0,H/2+.1,-.04,head); box(H+.02,.12,.06,hairC,0,H/2-.06,-H/2,head); }
  else if(hs==="pony"){ box(H+.02,.07,H+.02,hairC,0,H/2,0,head); box(H+.02,.14,.06,hairC,0,H/2-.06,-H/2,head); box(.09,.24,.08,hairC,0,-.02,-H/2-.07,head).rotation.x=.3; }
  else if(hs==="bob"){ box(H+.04,.09,H+.04,hairC,0,H/2,0,head); box(H+.04,H*.75,.07,hairC,0,.02,-H/2-.01,head); box(.06,H*.7,H*.8,hairC,-H/2-.02,.03,-.02,head); box(.06,H*.7,H*.8,hairC,H/2+.02,.03,-.02,head); }
  const hat=o.hat;
  if(hat==="cap"){ const hc=o.hatC||pick(HATC,r); box(H+.03,.1,H+.03,hc,0,H/2+.03,0,head); box(H*.9,.03,.14,hc,0,H/2-.01,H/2+.06,head); }
  else if(hat==="beanie"){ const hc=o.hatC||pick(HATC,r); box(H+.04,.13,H+.04,hc,0,H/2+.03,0,head); box(H+.05,.05,H+.05,"#ffffff",0,H/2-.04,0,head); box(.06,.06,.06,"#ffffff",0,H/2+.13,0,head); }
  else if(hat==="beret"){ const hc=o.hatC||pick(HATC,r); const b=box(H+.08,.06,H+.08,hc,.03,H/2+.04,0,head); b.rotation.z=-.15; }
  else if(hat==="band"){ box(H+.02,.05,H+.02,o.hatC||"#CD5C5C",0,H/2-.04,0,head); }
  else if(hat==="barista"){ box(H+.03,.09,H+.03,"#1A2035",0,H/2+.03,0,head); box(H*.9,.03,.12,"#1A2035",0,H/2,H/2+.05,head); }
  if(o.glasses){ const gm="#1A2035"; box(.09,.06,.01,gm,-.07,.02,H/2+.01,head); box(.09,.06,.01,gm,.07,.02,H/2+.01,head); box(.06,.015,.01,gm,0,.04,H/2+.01,head); }
  shadow(.5,.3,0,0,root);
  const ch={root,body,head,face,fm,legs,arms,torso,expr:o.face||"grin",t:Math.random()*10,mode:"idle"};
  ch.setFace=k=>{ if(ch.expr!==k){ ch.expr=k; fm.map=faceTex(k); fm.needsUpdate=true; } };
  return ch;
}
function randomLook(g,kid,r){ r=r||Math.random;
  const o={};
  if(g==="f"){ o.hairStyle=pick(["long","bun","pony","bob","long","pony"],r); if(r()<.25)o.hat=pick(["beret","band","beanie"],r); }
  else { o.hairStyle=pick(["short","spiky","short"],r); if(r()<.45)o.hat=pick(["cap","beanie","cap"],r); }
  if(!kid && r()<.18) o.glasses=1;
  if(r()<.3) o.stripe=pick(["#ffffff","#1A2035","#FFD700"],r);
  if(r()<.25) o.sleeve=pick(SHIRT,r);
  o.shoes=pick(["#1A2035","#ffffff","#CD5C5C","#7a5a3a"],r);
  o.face=pick(["grin","smile","grin","wink"],r);
  return o;
}
// pose / animate. ch.mode: idle walk sit eat happy angry hold make
const snap=v=>Math.max(-1,Math.min(1,v*2.6));
function animChar(ch,dt){
  ch.t+=dt; const t=ch.t, L=ch.legs, A=ch.arms, b=ch.body; let by=0, rz=0;
  const hold=ch.hold;
  const set=(l0,l1,a0,a1)=>{L[0].rotation.x=l0;L[1].rotation.x=l1;A[0].rotation.x=a0;A[1].rotation.x=a1;};
  A[0].rotation.z=0;A[1].rotation.z=0;
  if(ch.mode==="walk"){ const s=snap(Math.sin(t*11)); set(s*.65,-s*.65,-s*.55,s*.55); by=Math.abs(Math.sin(t*11))*.03; }
  else if(ch.mode==="sit"||ch.mode==="eat"){ set(-Math.PI/2,-Math.PI/2,-.3,-.3); by=.15;
    if(ch.mode==="eat"){ const k=Math.floor(t*2.2)%2; A[1].rotation.x=k?-2.2:-.9; ch.setFace(k?"eatA":"eatB"); } }
  else if(ch.mode==="happy"){ const k=Math.floor(t*5)%2; set(0,0,-3.0+k*.25,-3.0+k*.25); A[0].rotation.z=-.25; A[1].rotation.z=.25; by=Math.abs(Math.sin(t*10))*.18; }
  else if(ch.mode==="angry"){ const k=Math.floor(t*8)%2; set(k?.25:0,k?0:.25,.15,.15); A[0].rotation.z=.35;A[1].rotation.z=-.35; rz=k?.06:-.06; }
  else if(ch.mode==="make"){ const k=Math.floor(t*5)%2; set(0,0,-1.3-k*.3,-1.0+k*.3); }
  else if(ch.mode==="cheer"){ const k=Math.floor(t*6)%2; set(0,0,k?-3.1:-1.6,k?-1.6:-3.1); by=k*.08; }
  else if(ch.mode==="facepalm"){ set(0,0,-2.5,0); A[0].rotation.z=.5; }
  else { const k=Math.sin(t*1.7); set(0,0,k*.05,-k*.05); by=0;
    if(ch.huss>0){ ch.huss-=dt; const kk=Math.floor(ch.huss*6)%2; A[0].rotation.x=kk?-2.9:-1.4; A[1].rotation.x=kk?-1.4:-2.9; by=kk*.05; } }
  if(hold && ch.mode!=="sit" && ch.mode!=="eat"){ A[0].rotation.x=-1.35; A[1].rotation.x=-1.35; }
  b.position.y=by; b.rotation.z=rz;
}
// ---------- furniture ----------
const WOOD="#B97A4A", WOOD2="#8C5A33", WOODL="#D9A066";
function canvasTex(w,h,draw){ const c=document.createElement("canvas"); c.width=w;c.height=h; draw(c.getContext("2d"),w,h); const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=4; return t; }
function texBox(w,h,d,tex,c){ const ms=[mat(c),mat(c),mat(c),mat(c),new T.MeshLambertMaterial({map:tex}),mat(c)]; return new T.Mesh(new T.BoxGeometry(w,h,d),ms); }
const FURN={
 counter:{w:2,d:2,price:0,dec:0,name:"Counter",zh:"櫃台",fixed:1},
 table:{w:1,d:1,price:30,dec:.5,name:"Table",zh:"方桌"},
 rtable:{w:1,d:1,price:35,dec:1,name:"Round table",zh:"圓桌"},
 chair:{w:1,d:1,price:15,dec:.3,name:"Chair",zh:"椅子",seat:1},
 stool:{w:1,d:1,price:12,dec:.3,name:"Stool",zh:"高腳椅",seat:1},
 sofa:{w:2,d:1,price:60,dec:2,name:"Sofa",zh:"沙發",seat:2,day:2},
 menu:{w:1,d:1,price:15,dec:2,name:"Menu board",zh:"菜單板"},
 plant:{w:1,d:1,price:20,dec:3,name:"Plant",zh:"盆栽"},
 bigplant:{w:1,d:1,price:35,dec:4,name:"Big plant",zh:"大盆栽"},
 lamp:{w:1,d:1,price:25,dec:3,name:"Lamp",zh:"立燈"},
 rug:{w:2,d:2,price:40,dec:4,name:"Rug",zh:"地毯",floor:1},
 shelf:{w:1,d:1,price:45,dec:4,name:"Bookshelf",zh:"書櫃",day:2},
 cakecase:{w:1,d:1,price:55,dec:5,name:"Cake case",zh:"蛋糕櫃",day:2},
 jukebox:{w:1,d:1,price:80,dec:6,name:"Music box",zh:"點唱機",day:3},
 bear:{w:1,d:1,price:50,dec:5,name:"Big teddy",zh:"大熊玩偶",day:3},
};
const menuTex=()=>canvasTex(128,160,(g,w,h)=>{g.fillStyle="#2c3a33";g.fillRect(0,0,w,h);g.fillStyle="#fff";g.font="bold 34px Fredoka,sans-serif";g.textAlign="center";g.fillText("MENU",64,40);
  g.fillStyle="#FFD700";for(let i=0;i<5;i++){g.fillRect(16,58+i*20,60,7);} g.fillStyle="#FFB6C1";for(let i=0;i<5;i++)g.fillRect(90,58+i*20,22,7);});
function makeFurn(type,opt){
  const g=new T.Group(); opt=opt||{};
  if(type==="counter"){
    // front row local z=+.5, back row z=-.5
    box(2,.86,.8,"#FFB6C1",0,.43,.45,g); box(2.1,.1,.95,WOODL,0,.9,.45,g); box(2.02,.18,.82,"#ffffff",0,.25,.46,g);
    for(let i=-3;i<=3;i++) box(.06,.5,.02,"#f08aa0",i*.28,.5,.86,g);
    box(.34,.22,.28,"#1A2035",-.6,1.06,.4,g); box(.26,.14,.02,"#7CFC9A",-.6,1.12,.25,g).rotation.x=-.3; // register
    const ph=new T.Group(); ph.position.set(.65,.95,.55); g.add(ph); box(.2,.06,.14,"#3A5998",0,0,0,ph); box(.22,.05,.06,"#1A2035",0,.07,0,ph); g.userData.phone=ph;
    cyl(.17,.17,.02,"#ffffff",.15,.96,.45,g,12); cyl(.12,.12,.12,"#6b3a2a",.15,1.03,.45,g,10); cyl(.12,.12,.03,"#FFB6C1",.15,1.1,.45,g,10);
    box(1.0,.95,.7,"#9aa3b5",.48,.475,-.55,g); box(.5,.42,.35,"#CD5C5C",.48,1.16,-.55,g); box(.12,.08,.1,"#1A2035",.48,1.0,-.33,g); cyl(.06,.05,.1,"#ffffff",.38,1.0,-.3,g,8);cyl(.06,.05,.1,"#ffffff",.6,1.0,-.3,g,8);
    shadow(2.1,.95,0,.45,g); shadow(1,.7,.48,-.55,g);
  } else if(type==="table"||type==="rtable"){
    const top=opt.color||(type==="table"?WOODL:"#ffffff");
    if(type==="table"){ box(.86,.07,.86,top,0,.72,0,g); box(.1,.68,.1,WOOD2,0,.36,0,g); box(.4,.04,.4,WOOD2,0,.02,0,g); shadow(.86,.86,0,0,g); }
    else { cyl(.45,.45,.07,top,0,.72,0,g,12); cyl(.05,.05,.68,"#1A2035",0,.36,0,g,6); cyl(.22,.22,.04,"#1A2035",0,.02,0,g,8); shadow(.8,.8,0,0,g); }
    g.userData.topY=.76;
  } else if(type==="chair"){
    const c=opt.color||"#CD5C5C";
    box(.5,.08,.5,c,0,.42,0,g); for(const sx of[-1,1])for(const sz of[-1,1]) box(.06,.42,.06,WOOD2,sx*.2,.21,sz*.2,g);
    box(.5,.5,.07,c,0,.7,-.23,g); shadow(.55,.55,0,0,g);
  } else if(type==="stool"){
    cyl(.24,.24,.08,opt.color||"#FFD700",0,.42,0,g,10); cyl(.05,.05,.42,"#1A2035",0,.21,0,g,6); cyl(.18,.18,.03,"#1A2035",0,.02,0,g,8); shadow(.45,.45,0,0,g);
  } else if(type==="sofa"){
    const c=opt.color||"#8E6CCF";
    box(1.9,.3,.75,c,0,.3,0,g); box(1.9,.55,.2,c,0,.6,-.3,g); box(.18,.45,.75,c,-.95,.42,0,g); box(.18,.45,.75,c,.95,.42,0,g);
    box(.85,.1,.6,"#b59ae8",-.45,.48,.05,g); box(.85,.1,.6,"#b59ae8",.45,.48,.05,g); shadow(2,.8,0,0,g);
  } else if(type==="menu"){
    const tx=menuTex(); const b1=texBox(.7,.9,.06,tx,WOOD); b1.position.set(0,.55,.08); b1.rotation.x=-.18; g.add(b1);
    const b2=box(.7,.9,.06,WOOD,0,.55,-.08,g); b2.rotation.x=.18; shadow(.7,.4,0,0,g);
  } else if(type==="plant"){
    cyl(.22,.17,.36,"#d9774a",0,.18,0,g,8); cyl(.23,.23,.05,"#c0603a",0,.36,0,g,8);
    for(let i=0;i<6;i++){ const l=box(.12,.34,.04,i%2?"#4caf50":"#3d9a45",0,.55,0,g); l.rotation.set(Math.cos(i)*.5,i*1.05,Math.sin(i)*.5); l.position.set(Math.cos(i*1.05)*.08,.55,Math.sin(i*1.05)*.08); }
    shadow(.45,.45,0,0,g);
  } else if(type==="bigplant"){
    box(.4,.4,.4,"#ffffff",0,.2,0,g); box(.36,.04,.36,"#6b4a2a",0,.41,0,g); cyl(.035,.035,.5,"#6b4a2a",0,.65,0,g,6);
    const c1=new T.Mesh(new T.ConeGeometry(.38,.6,6),mat("#3d9a45")); c1.position.y=1.05; g.add(c1); const c2=new T.Mesh(new T.ConeGeometry(.3,.5,6),mat("#4caf50")); c2.position.y=1.38; g.add(c2);
    shadow(.6,.6,0,0,g);
  } else if(type==="lamp"){
    cyl(.18,.2,.05,"#1A2035",0,.03,0,g,8); cyl(.025,.025,1.3,"#1A2035",0,.68,0,g,6);
    const sh=new T.Mesh(new T.CylinderGeometry(.16,.3,.32,8,1,true),new T.MeshBasicMaterial({color:0xFFE38A,side:T.DoubleSide})); sh.position.y=1.38; g.add(sh); shadow(.4,.4,0,0,g);
  } else if(type==="rug"){
    const tx=canvasTex(128,128,(c,w,h)=>{c.fillStyle="#FFB6C1";c.fillRect(0,0,w,h);c.fillStyle="#ffffff";for(let i=0;i<8;i++)c.fillRect(0,i*16+6,w,4);c.strokeStyle="#CD5C5C";c.lineWidth=8;c.strokeRect(6,6,w-12,h-12);});
    const m=new T.Mesh(new T.BoxGeometry(1.9,.02,1.9),[mat("#CD5C5C"),mat("#CD5C5C"),new T.MeshLambertMaterial({map:tx}),mat("#CD5C5C"),mat("#CD5C5C"),mat("#CD5C5C")]); m.position.y=.012; g.add(m);
  } else if(type==="shelf"){
    box(.8,1.5,.36,WOOD,0,.75,-.25,g); for(let k=0;k<3;k++){ box(.72,.04,.32,WOOD2,0,.3+k*.45,-.23,g); for(let j=0;j<5;j++) box(.1,.28-(j%2)*.05,.25,pick(SHIRT,Math.random),-.28+j*.13,.47+k*.45-(j%2)*.025,-.2,g);} shadow(.85,.45,0,-.2,g);
  } else if(type==="cakecase"){
    box(.8,.6,.6,"#ffffff",0,.3,0,g); const gl=new T.Mesh(new T.BoxGeometry(.78,.45,.58),new T.MeshLambertMaterial({color:0xbfe9ff,transparent:true,opacity:.45})); gl.position.y=.83; g.add(gl);
    box(.8,.04,.6,"#FFB6C1",0,1.07,0,g);
    [["#6b3a2a",-.2],["#FFB6C1",.05],["#FFD700",.25]].forEach(([c,x])=>{cyl(.09,.09,.12,c,x,.67,0,g,8); box(.04,.04,.04,"#CD5C5C",x,.75,0,g);}); shadow(.85,.65,0,0,g);
  } else if(type==="jukebox"){
    box(.7,1.0,.5,"#CD5C5C",0,.5,0,g); const a=cyl(.35,.35,.5,"#FFD700",0,1.0,0,g,12); a.rotation.x=Math.PI/2;
    box(.5,.3,.02,"#48C9E0",0,.62,.26,g); for(let i=0;i<4;i++) box(.08,.08,.02,["#FFB6C1","#9BD35A","#FFD700","#fff"][i],-.18+i*.12,.3,.26,g); shadow(.75,.55,0,0,g);
  } else if(type==="bear"){
    box(.55,.5,.4,"#b07a4a",0,.3,0,g); const h=new T.Mesh(rbox(.42,.38,.36,.08),mat("#b07a4a")); h.position.y=.72; g.add(h);
    box(.12,.12,.06,"#b07a4a",-.16,.94,0,g); box(.12,.12,.06,"#b07a4a",.16,.94,0,g); box(.14,.1,.04,"#e6c39a",0,.68,.19,g);
    box(.05,.05,.02,"#1A2035",-.08,.77,.18,g); box(.05,.05,.02,"#1A2035",.08,.77,.18,g); box(.06,.04,.02,"#1A2035",0,.71,.215,g);
    box(.14,.14,.3,"#b07a4a",-.18,.08,.2,g); box(.14,.14,.3,"#b07a4a",.18,.08,.2,g); box(.55,.06,.42,"#CD5C5C",0,.5,0,g); shadow(.6,.5,0,0,g);
  }
  return g;
}
// ---------- food ----------
function makeFood(id,size){
  const g=new T.Group(); const s=size==="L"?1.25:1;
  if(id==="burger"||id==="beef"){ cyl(.12,.11,.05,"#e0a050",0,.025,0,g,10); cyl(.13,.13,.04,id==="beef"?"#5a3220":"#d8a060",0,.065,0,g,10); cyl(.135,.135,.02,"#5BBE8A",0,.095,0,g,10); if(id==="beef")cyl(.13,.13,.015,"#FFD700",0,.11,0,g,4);
    const t=new T.Mesh(new T.SphereGeometry(.12,8,5,0,Math.PI*2,0,Math.PI/2),mat("#e0a050")); t.position.y=.11; t.scale.y=.8; g.add(t); box(.02,.01,.02,"#fff",.04,.2,.03,g); box(.02,.01,.02,"#fff",-.04,.19,-.02,g); }
  else if(id==="fries"){ box(.16,.16,.1,"#CD5C5C",0,.08,0,g); for(let i=0;i<7;i++) box(.025,.14,.025,"#FFD700",-.06+i*.02,.18+(i%3)*.02,(i%2?.02:-.02),g); }
  else if(id==="sand"){ const sh=new T.Shape(); sh.moveTo(-.12,0); sh.lineTo(.12,0); sh.lineTo(-.12,.2); sh.lineTo(-.12,0);
    const mk=(c,y,h)=>{const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false}),mat(c)); m.rotation.x=-Math.PI/2; m.position.set(0,y,.08); g.add(m);};
    mk("#f3d9a4",0,.04); mk("#5BBE8A",.04,.015); mk("#f5f0e0",.055,.02); mk("#CD5C5C",.075,.015); mk("#f3d9a4",.09,.04); }
  else if(id==="pasta"){ cyl(.17,.13,.03,"#ffffff",0,.015,0,g,12); cyl(.12,.12,.05,"#F6D776",0,.05,0,g,10); for(let i=0;i<4;i++) box(.04,.03,.04,i%2?"#5BBE8A":"#CD5C5C",Math.cos(i*1.6)*.06,.085,Math.sin(i*1.6)*.06,g); }
  else if(id==="salad"){ cyl(.15,.1,.08,"#ffffff",0,.04,0,g,10); cyl(.13,.13,.03,"#4caf50",0,.09,0,g,10); for(let i=0;i<6;i++) box(.04,.04,.04,i%2?"#ffffff":"#CD5C5C",Math.cos(i)*.07,.115,Math.sin(i)*.07,g); box(.035,.035,.035,"#3b2a3a",0,.12,0,g); }
  else if(id==="pizza"){ const sh=new T.Shape(); sh.moveTo(0,0); sh.lineTo(-.1,.24); sh.lineTo(.1,.24); sh.lineTo(0,0);
    const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false}),mat("#FFD24D")); m.rotation.x=-Math.PI/2; m.position.set(0,0,.12); g.add(m); box(.22,.04,.05,"#d9934a",0,.02,-.12,g);
    for(const [x,z] of [[0,.02],[-.04,-.06],[.04,-.07]]) cyl(.025,.025,.012,"#CD5C5C",x,.036,z,g,8); }
  else if(id==="cake"){ const sh=new T.Shape(); sh.moveTo(0,0); sh.lineTo(-.11,.2); sh.lineTo(.11,.2); sh.lineTo(0,0);
    const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:false}),mat("#6b3a2a")); m.rotation.x=-Math.PI/2; m.position.set(0,0,.1); g.add(m);
    const m2=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false}),mat("#FFB6C1")); m2.rotation.x=-Math.PI/2; m2.position.set(0,.14,.1); g.add(m2); cyl(.025,.025,.04,"#CD5C5C",0,.19,-.04,g,6); }
  else if(id==="ice"){ const c=new T.Mesh(new T.ConeGeometry(.06,.18,6),mat("#d9934a")); c.rotation.x=Math.PI; c.position.y=.09; g.add(c);
    const s1=new T.Mesh(new T.IcosahedronGeometry(.075,0),mat("#FFB6C1")); s1.position.y=.21; g.add(s1); const s2=new T.Mesh(new T.IcosahedronGeometry(.065,0),mat("#ffffff")); s2.position.y=.3; g.add(s2); }
  else if(id==="coffee"||id==="tea"){ cyl(.07,.055,.14,"#ffffff",0,.07,0,g,10); cyl(.068,.068,.01,id==="coffee"?"#3b2416":"#b5651d",0,.14,0,g,10); const h=new T.Mesh(new T.TorusGeometry(.035,.012,4,8),mat("#ffffff")); h.position.set(.075,.08,0); g.add(h);
    if(id==="tea"){ box(.002,.06,.002,"#ffffff",-.03,.17,0,g); box(.03,.03,.005,"#FFD700",-.03,.13,.07,g);} cyl(.1,.1,.012,"#ffffff",0,.006,0,g,10); }
  else if(id==="juice"){ const gl=new T.Mesh(new T.CylinderGeometry(.06,.05,.2,10),new T.MeshLambertMaterial({color:0xFF9F43})); gl.position.y=.1; g.add(gl); box(.012,.12,.012,"#CD5C5C",.02,.23,0,g).rotation.z=-.2; const o=cyl(.04,.04,.01,"#FFD700",-.06,.2,0,g,8); o.rotation.z=1.3; }
  g.scale.setScalar(s); return g;
}
// ---------- groceries (Unit 5) ----------
function labelTex(txt,bg,fg){ return canvasTex(128,64,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font="bold 28px Fredoka,sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(txt,w/2,h/2+2);}); }
function makeGroc(id){
  const g=new T.Group();
  if(id==="milk"){ const b=texBox(.16,.24,.16,labelTex("MILK","#ffffff","#3A5998"),"#ffffff"); b.position.y=.12; g.add(b); const r=box(.16,.08,.11,"#3A5998",0,.27,0,g); r.rotation.x=.6; }
  else if(id==="bread"){ box(.3,.14,.16,"#d9934a",0,.07,0,g); cyl(.08,.08,.3,"#e8a860",0,.14,0,g,8).rotation.z=Math.PI/2; for(let i=0;i<3;i++) box(.02,.02,.17,"#f6d9a8",-.08+i*.08,.215,0,g); }
  else if(id==="beans"||id==="sugar"||id==="potato"){ const c={beans:["#6b3a2a","BEANS","#fff"],sugar:["#ffffff","SUGAR","#CD5C5C"],potato:["#c9a26b","POTATO","#5a3825"]}[id];
    const b=texBox(.22,.28,.12,labelTex(c[1],c[0],c[2]),c[0]); b.position.y=.14; g.add(b); box(.18,.06,.1,c[0],0,.3,0,g); if(id==="potato") for(let i=0;i<3;i++){const p=new T.Mesh(new T.IcosahedronGeometry(.05,0),mat("#b5885a")); p.position.set(-.06+i*.06,.33,0); g.add(p);} }
  else if(id==="teabag"){ const b=texBox(.26,.14,.16,labelTex("TEA","#5BBE8A","#fff"),"#5BBE8A"); b.position.y=.07; g.add(b); }
  else if(id==="ojuice"){ cyl(.07,.07,.24,"#FF9F43",0,.12,0,g,10); cyl(.03,.06,.06,"#FF9F43",0,.27,0,g,10); cyl(.032,.032,.04,"#5BBE8A",0,.32,0,g,8); box(.14,.08,.005,"#ffffff",0,.12,.07,g); }
  else if(id==="eggs"){ box(.34,.07,.2,"#d8c8a8",0,.035,0,g); for(let i=0;i<6;i++)for(let j=0;j<2;j++){ const e=new T.Mesh(new T.SphereGeometry(.03,6,4),mat("#fff3e0")); e.scale.y=1.25; e.position.set(-.13+i*.052,.09,-.045+j*.09); g.add(e);} }
  else if(id==="cheese"){ const sh=new T.Shape(); sh.moveTo(-.14,0); sh.lineTo(.14,0); sh.lineTo(.14,.18); sh.lineTo(-.14,0); const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.14,bevelEnabled:false}),mat("#FFD700")); m.position.z=-.07; g.add(m); for(const [x,y] of [[.05,.05],[.1,.11]]) cyl(.018,.018,.005,"#e0b000",x,y,.072,g,6).rotation.x=Math.PI/2; }
  else if(id==="tomato"){ const b=texBox(.16,.2,.16,labelTex("TOMATO","#CD5C5C","#fff"),"#CD5C5C"); b.position.y=.1; g.add(b); cyl(.085,.085,.02,"#c0c0c8",0,.21,0,g,10); }
  return g;
}
// ---------- thumbnails ----------
function thumbs(list){
  const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); R.setSize(160,140); R.setPixelRatio(1); R.outputColorSpace=T.SRGBColorSpace;
  const sc=new T.Scene(); sc.add(new T.HemisphereLight(0xffffff,0xc8b8a8,2.2)); const dl=new T.DirectionalLight(0xffffff,1.6); dl.position.set(-2,5,3); sc.add(dl);
  const cam=new T.OrthographicCamera(-1,1,1,-1,.01,100); const out={};
  for(const [key,obj] of list){
    sc.add(obj); obj.traverse(o=>{ if(o.material===SHM) o.visible=false; });
    const bb=new T.Box3().setFromObject(obj), c=bb.getCenter(new T.Vector3()), sz=bb.getSize(new T.Vector3()).length();
    if(key.startsWith('face_')) cam.position.set(c.x+sz*.35,c.y+sz*.3,c.z+sz*2); else cam.position.set(c.x+sz*1.2,c.y+sz*1.0,c.z+sz*1.6); cam.lookAt(c); const k=sz*.52; cam.left=-k*1.14;cam.right=k*1.14;cam.top=k;cam.bottom=-k; cam.updateProjectionMatrix();
    R.render(sc,cam); out[key]=R.domElement.toDataURL("image/png"); sc.remove(obj);
  }
  R.dispose(); try{R.forceContextLoss();}catch(e){}
  return out;
}
window.M3={mat,box,cyl,rbox,shadow,faceTex,makeChar,randomLook,animChar,makeFurn,makeFood,makeGroc,thumbs,FURN,SHM,canvasTex,SHIRT,PANTS};
})();
