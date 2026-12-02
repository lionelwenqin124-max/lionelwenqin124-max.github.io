// Low-poly city block around the café (static parts merged by colour; cars + pedestrians animated)
(function(){
const T=THREE;
function merge(group){ // bake static Lambert meshes into one mesh per material
  group.updateMatrixWorld(true); const by=new Map(), keep=[];
  group.traverse(o=>{ if(!o.isMesh) return; if(o.userData.keep||Array.isArray(o.material)||!(o.material.isMeshLambertMaterial)) { keep.push(o); return; }
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(); g.applyMatrix4(o.matrixWorld); for(const k of Object.keys(g.attributes)) if(k!=="position"&&k!=="normal") g.deleteAttribute(k);
    if(!by.has(o.material)) by.set(o.material,[]); by.get(o.material).push(g); });
  const out=new T.Group();
  for(const [m,gs] of by){ let n=0; gs.forEach(g=>n+=g.attributes.position.count); const P=new Float32Array(n*3), N=new Float32Array(n*3); let i=0;
    gs.forEach(g=>{ P.set(g.attributes.position.array,i*3); N.set(g.attributes.normal.array,i*3); i+=g.attributes.position.count; g.dispose(); });
    const bg=new T.BufferGeometry(); bg.setAttribute("position",new T.BufferAttribute(P,3)); bg.setAttribute("normal",new T.BufferAttribute(N,3)); out.add(new T.Mesh(bg,m)); }
  keep.forEach(o=>{ const w=new T.Vector3(), q=new T.Quaternion(), s=new T.Vector3(); o.matrixWorld.decompose(w,q,s); o.position.copy(w); o.quaternion.copy(q); o.scale.copy(s); out.add(o); });
  return out;
}
function buildCity(scene,W,D){
  const {box,cyl,mat,canvasTex,shadow}=window.M3; const root=new T.Group(); scene.add(root);
  const G=new T.Group(); const front=D-.5;
  const glow=c=>new T.MeshBasicMaterial({color:new T.Color(c)});
  const lit=glow("#FFE38A"), dark=mat("#5a6c8a");
  const sign=(txt,bg,fg,w,h,x,y,z,ry=0)=>{ const t=canvasTex(256,64,(g,cw,ch)=>{g.fillStyle=bg;g.fillRect(0,0,cw,ch);g.fillStyle=fg;g.font="bold 40px Fredoka,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(txt,cw/2,ch/2+2);});
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t})); m.position.set(x,y,z); m.rotation.y=ry; m.userData.keep=1; G.add(m); };
  const win=(x,y,z,w,h,on,face="z")=>{ const m=new T.Mesh(new T.BoxGeometry(face==="z"?w:.04,h,face==="z"?.04:w),on?lit:dark); m.position.set(x,y,z); G.add(m); };
  // ground / pavements
  const gr=box(80,.1,60,"#bfe0a8",(W-1)/2,-.26,0,G);
  box(40,.12,1.9,"#c9ccd6",(W-1)/2,-.06,D+.43,G);            // café-side sidewalk (extends original)
  box(40,.1,3.2,"#4a4f60",(W-1)/2,-.12,D+2.95,G);             // road
  for(let i=-10;i<14;i++) box(.7,.02,.1,"#FFD700",i*1.6,-.06,D+2.95,G);
  box(40,.12,1.6,"#c9ccd6",(W-1)/2,-.06,D+5.35,G); box(40,.06,.12,"#a9adb8",(W-1)/2,0,D+4.6,G); // far sidewalk + curb
  box(40,.1,10,"#d6d9e2",(W-1)/2,-.2,D+11,G);
  for(let i=0;i<5;i++) box(.5,.015,1.5,"#ffffff",W+3.2+i*.8,-.06,D+2.95,G); // zebra crossing
  // ---- same side, left: bakery + bookstore ----
  const shop=(x0,x1,h,wall,roof,awn,name,nb,nf)=>{ const cx=(x0+x1)/2, w=x1-x0;
    box(w,h,front+1.5,wall,cx,h/2,(front-1.5)/2-.05,G); box(w+.12,.14,front+1.62,roof,cx,h+.07,(front-1.5)/2-.05,G);
    box(w*.62,1.1,.05,"#9ED8F5",cx-w*.12,.95,front-.02,G); box(w*.64,.08,.08,"#ffffff",cx-w*.12,1.52,front,G);
    box(.55,1.3,.05,"#8C5A33",cx+w*.33,.65,front-.02,G);
    for(let i=0;i<Math.round(w/.4);i++){ const a=box(.4,.06,.6,i%2?"#ffffff":awn,x0+.2+i*.4,1.78,front+.25,G); a.rotation.x=.35; }
    sign(name,nb,nf,Math.min(w*.8,2.4),.5,cx,h-.45,front+.01);
    if(h>3.2) for(let k=0;k<Math.floor(w/1.1);k++) win(x0+.6+k*1.1,2.55,front-.01,.5,.4,k%2===0); };
  shop(-4.4,-.75,3.0,"#F7D9A8","#CD5C5C","#CD5C5C","BAKERY","#ffffff","#CD5C5C");
  for(let i=0;i<3;i++){ cyl(.16,.16,.12,["#d9934a","#FFB6C1","#6b3a2a"][i],-3.6+i*.45,.62,front+.12,G,8); } box(1.6,.5,.35,"#ffffff",-3.15,.3,front+.1,G);
  shop(-8.6,-4.55,3.6,"#A8C8F0","#3A5998","#3A5998","BOOKS","#1A2035","#FFD700");
  for(let i=0;i<6;i++) box(.12,.32,.22,["#CD5C5C","#FFD700","#5BBE8A","#8E6CCF","#FF9F43","#48C9E0"][i],-7.6+i*.16,.6,front+.1,G);
  // ---- behind: apartment block with lit windows ----
  const apt=(x0,x1,z0,z1,h,col,trim)=>{ const cx=(x0+x1)/2, cz=(z0+z1)/2, w=x1-x0, d=z1-z0;
    box(w,h,d,col,cx,h/2,cz,G); box(w+.15,.18,d+.15,trim,cx,h+.09,cz,G);
    for(let f=0;f<Math.floor((h-.6)/.9);f++){ const y=1.0+f*.9; for(let k=0;k<Math.floor(w/.9);k++) win(x0+.5+k*.9,y,z1+.01,.42,.5,((k*7+f*3)%5)<3); for(let k=0;k<Math.floor(d/.9);k++) win(x1+.01,y,z0+.5+k*.9,.42,.5,((k*5+f)%4)<2,"x"); }
    box(.6,.4,.6,"#9aa3b5",cx-w*.25,h+.38,cz,G); };
  apt(-2.5,3.6,-6,-1.4,5.6,"#E8B4A0","#CD5C5C");
  apt(3.9,7.8,-7,-2.4,4.4,"#C8B6E2","#8E6CCF");
  apt(-7.5,-2.8,-6,-1.4,6.4,"#F2E2B6","#c9a26b");
  // ---- right side: convenience store (set back) + parking ----
  { const x0=W+.6, x1=W+4.6, z1=-1.0, h=2.2; const cx=(x0+x1)/2; box(x1-x0,h,4,"#ffffff",cx,h/2,z1-2,G); box(x1-x0+.1,.35,.1,"#5BBE8A",cx,h-.25,z1+.03,G); box(x1-x0+.1,.15,4.1,"#3d9a45",cx,h+.07,z1-2,G);
    box(2.6,1.2,.05,"#9ED8F5",cx-.4,.8,z1+.01,G); box(.7,1.4,.05,"#cfe9f7",cx+1.4,.7,z1+.01,G); sign("MART 24h","#5BBE8A","#ffffff",2.4,.42,cx,h-.25,z1+.09); }
  box(4.4,.03,4.8,"#8d93a3",W+2.9,-.18,1.6,G); for(let i=0;i<4;i++) box(.06,.02,1.6,"#ffffff",W+.9+i*1.15,-.15,2.6,G);
  box(.25,.5,4.6,"#4caf50",W+.3,.25,1.4,G); // hedge
  // ---- across the street: low shops, bus stop, trees ----
  const fz=D+6.2;
  const lowShop=(x0,x1,h,col,roof,txt,sb,sf)=>{ const cx=(x0+x1)/2; box(x1-x0,h,3,col,cx,h/2,fz+1.5,G); box(x1-x0+.1,.12,3.1,roof,cx,h+.06,fz+1.5,G);
    const bb=new T.Group(); G.add(bb); box(.06,.5,.06,"#1A2035",cx-.7,h+.3,fz+1.4,G); box(.06,.5,.06,"#1A2035",cx+.7,h+.3,fz+1.4,G); sign(txt,sb,sf,2,.5,cx,h+.75,fz+1.42); };
  lowShop(-7,-3.2,1.6,"#FFB6C1","#CD5C5C","ICE CREAM","#FFB6C1","#ffffff");
  lowShop(-2.6,1.8,1.4,"#FFE08A","#c98a00","PIZZA","#CD5C5C","#FFD700");
  lowShop(2.4,6.4,1.7,"#A8D8C8","#2f6f5f","FLOWERS","#ffffff","#2f6f5f");
  lowShop(7,11,1.5,"#C8D3F0","#3A5998","GYM","#1A2035","#7fd1ff");
  // bus stop (on the curb, clear of the café-side walking lane at z≈D+0.55)
  { const bx=W+1.2, bz=D+1.25, g=new T.Group(); G.add(g); g.userData.keepGroup=1;
    box(1.6,.05,.6,"#48C9E0",bx,1.25,bz,g); box(.06,1.25,.06,"#1A2035",bx-.75,.62,bz+.25,g); box(.06,1.25,.06,"#1A2035",bx+.75,.62,bz+.25,g);
    const gl=new T.Mesh(new T.BoxGeometry(1.5,.9,.03),new T.MeshLambertMaterial({color:0xbfe9ff,transparent:true,opacity:.5})); gl.position.set(bx,.75,bz-.27); gl.userData.keep=1; g.add(gl);
    box(1.2,.08,.3,"#8C5A33",bx,.42,bz-.08,g); box(.05,1.7,.05,"#1A2035",bx+1.05,.85,bz+.2,g); sign("BUS","#3A5998","#ffffff",.5,.32,bx+1.05,1.65,bz+.23);
    g.traverse(m=>{ if(m.isMesh) m.userData.keep=1; }); }
  // benches, streetlights, trees, hydrant, bins, planters — kept unmerged for correct depth vs people
  const obst=[]; // {x,z,rx,rz}
  function keep(o){ o.traverse(m=>{ if(m.isMesh) m.userData.keep=1; }); return o; }
  function addObs(x,z,rx,rz){ obst.push({x,z,rx:rx+.15,rz:rz+.15}); }
  const bench=(x,z,ry)=>{ const b=new T.Group(); b.position.set(x,0,z); b.rotation.y=ry; G.add(keep(b)); box(1,.07,.3,"#B97A4A",0,.4,0,b); box(1,.25,.06,"#B97A4A",0,.6,-.13,b); box(.06,.4,.3,"#1A2035",-.42,.2,0,b); box(.06,.4,.3,"#1A2035",.42,.2,0,b); addObs(x,z,.65,.35); };
  bench(-5.6,D+1.0,0); bench(4.3,D+5.0,Math.PI); bench(-1.2,D+5.0,Math.PI);
  const lamp=(x,z)=>{ const g=new T.Group(); G.add(keep(g)); cyl(.05,.07,2.4,"#1A2035",x,1.2,z,g,6); box(.5,.05,.06,"#1A2035",x+.2,2.4,z,g); const h=new T.Mesh(new T.BoxGeometry(.22,.1,.16),glow("#FFF3B0")); h.position.set(x+.42,2.36,z); g.add(h); addObs(x,z,.18,.18); };
  for(const x of [-7.2,-3.0]) lamp(x,D+1.25); lamp(W+3.0,D+1.25); for(const x of [-5,0,5,10]) lamp(x,D+4.75);
  const tree=(x,z,s=1)=>{ const g=new T.Group(); G.add(keep(g)); cyl(.07*s,.09*s,.8*s,"#7a5a3a",x,.4*s,z,g,6); const c=new T.Mesh(new T.ConeGeometry(.5*s,1*s,6),mat("#4caf50")); c.position.set(x,1.2*s,z); g.add(c); const c2=new T.Mesh(new T.ConeGeometry(.38*s,.75*s,6),mat("#5BBE8A")); c2.position.set(x,1.65*s,z); g.add(c2); addObs(x,z,.4*s,.4*s); };
  for(const x of [-9,-6.5,-2,2.2,7.2,11]) tree(x,D+4.9,.9); tree(W+4.5,D-.2,1.1); tree(-9.5,-1,1.3); tree(W+5.5,-3,1.4); tree(W+5,4,1.2);
  { const g=new T.Group(); G.add(keep(g)); cyl(.1,.12,.35,"#CD5C5C",-1.6,.18,D+1.15,g,8); addObs(-1.6,D+1.15,.22,.22); }
  { const g=new T.Group(); G.add(keep(g)); box(.3,.45,.3,"#3A5998",W+.7,.22,D-.1,g); box(.32,.06,.32,"#2b447a",W+.7,.47,D-.1,g); addObs(W+.7,D-.1,.28,.28); }
  // flower boxes in front of café (on the terrace edge, not on the walking lane)
  for(const x of [3.2,5.4]){ const g=new T.Group(); G.add(keep(g)); box(1.2,.25,.25,"#B97A4A",x,.12,D-.05,g); for(let i=0;i<5;i++){ const f=new T.Mesh(new T.IcosahedronGeometry(.08,0),mat(["#FFB6C1","#FFD700","#CD5C5C","#ffffff","#8E6CCF"][i])); f.position.set(x-.45+i*.22,.32,D-.05); g.add(f);} addObs(x,D-.05,.7,.22); }
  // bus stop already added above — register it and retag as keep
  const BUS={x:W+1.2,z:D+1.25}; addObs(BUS.x,BUS.z,1.05,.55);

  const city=merge(G); root.add(city);
  // ---- cars (locked to road lanes; parked cars stay on the curb, out of the lanes) ----
  const CARC=["#CD5C5C","#3A5998","#FFD700","#5BBE8A","#ffffff","#FF9F43","#8E6CCF"];
  const car=(col,kind)=>{ const c=new T.Group(); const L=kind==="bus"?3.2:kind==="van"?1.6:1.3, H=kind==="bus"?1.0:.38;
    box(L,H,.75,col,0,.22+H/2,0,c); if(kind!=="bus"){ box(L*.55,.32,.68,col,-.05,.22+H+.16,0,c); box(L*.5,.22,.7,"#9ED8F5",-.05,.22+H+.17,0,c); }
    else { for(let i=0;i<5;i++) box(.42,.35,.77,"#9ED8F5",-1.2+i*.55,.95,0,c); box(.05,.3,.6,"#9ED8F5",L/2,.95,0,c); }
    for(const sx of [-1,1]) for(const sz of [-1,1]){ const w=cyl(.16,.16,.12,"#1A2035",sx*L*.32,.16,sz*.36,c,8); w.rotation.x=Math.PI/2; }
    const hl=new T.Mesh(new T.BoxGeometry(.04,.08,.5),glow("#FFF3B0")); hl.position.set(L/2+.01,.4,0); c.add(hl); shadow(L+.1,.85,0,0,c); c.userData.L=L; return c; };
  const cars=[]; const lanes=[{z:D+2.4,dir:1},{z:D+3.65,dir:-1}];
  // start positions spaced so they don't overlap at t=0
  [[0,"car",-8],[0,"van",-2],[0,"car",8],[1,"car",-10],[1,"bus",-2],[1,"car",8]].forEach(([l,k,x],i)=>{ const c=car(k==="bus"?"#FFD700":CARC[i%CARC.length],k); const ln=lanes[l]; c.position.set(x,0,ln.z); c.rotation.y=ln.dir>0?0:Math.PI; root.add(c); cars.push({o:c,v0:ln.dir*(k==="bus"?1.4:2.0), v:0, L:c.userData.L, lane:l}); });
  // parked on the café-side curb (z=D+1.15), clear of the driving lane at D+2.4 and of the bus stop
  [[-5.4,"#3A5998"],[W+4.6,"#FFB6C1"]].forEach(([x,col])=>{ const c=car(col,"car"); c.position.set(x,0,D+1.15); root.add(c); addObs(x,D+1.15,.8,.45); });
  { const c=car("#CD5C5C","car"); c.position.set(W+2.2,0,1.0); c.rotation.y=Math.PI/2; root.add(c); } // lot, not on the road
  // ---- pedestrians: café-side lane in front of the terrace, far sidewalk; they steer around props ----
  // Café-side walk z sits between the planters (z≈D-0.05) and the bus stop / parked cars (z≈D+1.15)
  const LANE_C=D+0.55, LANE_F=D+5.55;
  function steerZ(x,z,laneZ){
    let zz=z;
    for(let k=0;k<3;k++){
      for(const o of obst){
        if(Math.abs(x-o.x)<o.rx+0.5 && Math.abs(zz-o.z)<o.rz+0.45){
          const up=o.z+o.rz+0.5, dn=o.z-o.rz-0.5;
          zz = (Math.abs(laneZ-up)<=Math.abs(laneZ-dn))?up:dn;
        }
      }
    }
    return zz;
  }
  const peds=[];
  for(let i=0;i<5;i++){
    const g=i%2?"f":"m"; const ch=window.M3.makeChar(window.M3.randomLook(g,false)); ch.root.scale.setScalar(1.15);
    const far=i>=2, laneZ=far?LANE_F:LANE_C, dir=i%2?1:-1;
    const x0=-10+i*4.5; ch.root.position.set(x0,0,steerZ(x0,laneZ,laneZ)); ch.root.rotation.y=dir>0?Math.PI/2:-Math.PI/2; ch.mode="walk";
    root.add(ch.root); peds.push({ch,dir,sp:.85+i*.1,laneZ,sit:0,role:(i===1?"bus":null)});
  }
  const X0=-12, X1=W+9;
  function update(dt){
    // cars: stay in lane, keep a gap from the vehicle ahead in the same lane
    for(const c of cars){
      const ahead=cars.filter(o=>o!==c&&o.lane===c.lane&&(c.v0>0? (o.o.position.x>c.o.position.x && o.o.position.x<c.o.position.x+12):(o.o.position.x<c.o.position.x && o.o.position.x>c.o.position.x-12)))
        .sort((a,b)=>c.v0>0?a.o.position.x-b.o.position.x:b.o.position.x-a.o.position.x)[0];
      let v=c.v0;
      if(ahead){ const gap=Math.abs(ahead.o.position.x-c.o.position.x)-(c.L+ahead.L)/2; if(gap<2.4) v=c.v0*Math.max(0.05,gap/2.4); }
      c.o.position.x+=v*dt; c.o.position.z=lanes[c.lane].z;
      if(c.v0>0&&c.o.position.x>X1+4) c.o.position.x=X0-4; if(c.v0<0&&c.o.position.x<X0-4) c.o.position.x=X1+4;
    }
    for(const p of peds){
      const r=p.ch.root;
      if(p.role==="bus" && p.sit<=0 && Math.abs(r.position.x-BUS.x)<0.35 && Math.abs(r.position.z-BUS.z)>0.2){
        // walk to the bench and sit a moment
        const tx=BUS.x, tz=BUS.z-.15; const dx=tx-r.position.x, dz=tz-r.position.z, d=Math.hypot(dx,dz);
        if(d>0.08){ r.position.x+=dx/d*p.sp*dt; r.position.z+=dz/d*p.sp*dt; r.rotation.y=Math.atan2(dx,dz); p.ch.mode="walk"; }
        else { p.sit=4.5; p.ch.mode="sit"; r.rotation.y=Math.PI; }
      } else if(p.sit>0){ p.sit-=dt; p.ch.mode="sit"; if(p.sit<=0){ p.ch.mode="walk"; p.role=null; } }
      else {
        r.position.x+=p.dir*p.sp*dt;
        const want=steerZ(r.position.x,p.laneZ,p.laneZ);
        r.position.z += (want-r.position.z)*Math.min(1,dt*4);
        r.rotation.y=p.dir>0?Math.PI/2:-Math.PI/2;
        p.ch.mode="walk";
        if(r.position.x>X1) r.position.x=X0; if(r.position.x<X0) r.position.x=X1;
      }
      window.M3.animChar(p.ch,dt);
    }
  }

  function dispose(){ scene.remove(root); root.traverse(o=>{ if(o.geometry&&o.parent===city) o.geometry.dispose(); }); }
  return {update,dispose,group:root};
}
window.buildCity=buildCity;
})();
