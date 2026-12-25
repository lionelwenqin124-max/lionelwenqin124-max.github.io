(function(){
"use strict";

const COLS=12, ROWS=32;
const TW=360, TH=1080;

let canvas=null, gl=null, ctx2d=null;
let prog=null, bufPos=null, bufUv=null, bufIdx=null, idxCount=0;
let aPos=0, aUv=0, uTex=null, uAlpha=null;
let layers=[];
let texCache=new Map();
let alphaCache=new Map();
let imgCache=new Map();
let running=false, raf=0;
let look={x:0,y:0,tx:0,ty:0};
let react={kind:"", t0:0};
let lastT=0;
let ready=false;
let useGL=false;
let view={w:1,h:1,dpr:1,scale:1,ox:0,oy:0};

function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
function lerp(a,b,t){ return a+(b-a)*t; }
function smoothstep(e0,e1,x){ const t=clamp((x-e0)/(e1-e0),0,1); return t*t*(3-2*t); }
function gauss(x,c,w){ const d=(x-c)/w; return Math.exp(-d*d); }

function loadImage(src){
  if(imgCache.has(src)) return imgCache.get(src);
  const p=new Promise((resolve,reject)=>{
    const im=new Image();
    im.decoding="async";
    im.onload=()=>resolve(im);
    im.onerror=()=>reject(new Error("img "+src));
    im.src=src;
  });
  imgCache.set(src,p);
  return p;
}

function makeAlpha(im){
  const c=document.createElement("canvas");
  c.width=TW; c.height=TH;
  const g=c.getContext("2d",{willReadFrequently:true});
  g.clearRect(0,0,TW,TH);
  g.drawImage(im,0,0,TW,TH);
  return g.getImageData(0,0,TW,TH);
}

function compile(type,src){
  const s=gl.createShader(type);
  gl.shaderSource(s,src); gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)||"shader");
  return s;
}

function initGL(){
  const vs=`attribute vec2 a_pos;attribute vec2 a_uv;varying vec2 v_uv;
    void main(){ v_uv=a_uv; gl_Position=vec4(a_pos,0.0,1.0); }`;
  const fs=`precision mediump float;varying vec2 v_uv;uniform sampler2D u_tex;uniform float u_alpha;
    void main(){ vec4 c=texture2D(u_tex,v_uv); gl_FragColor=vec4(c.rgb,c.a*u_alpha); }`;
  prog=gl.createProgram();
  gl.attachShader(prog,compile(gl.VERTEX_SHADER,vs));
  gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw new Error("link");
  aPos=gl.getAttribLocation(prog,"a_pos");
  aUv=gl.getAttribLocation(prog,"a_uv");
  uTex=gl.getUniformLocation(prog,"u_tex");
  uAlpha=gl.getUniformLocation(prog,"u_alpha");
  bufPos=gl.createBuffer(); bufUv=gl.createBuffer(); bufIdx=gl.createBuffer();
  const uv=new Float32Array((COLS+1)*(ROWS+1)*2);
  const idx=[];
  let k=0;
  for(let y=0;y<=ROWS;y++){
    for(let x=0;x<=COLS;x++){
      uv[k++]=x/COLS; uv[k++]=y/ROWS;
    }
  }
  for(let y=0;y<ROWS;y++){
    for(let x=0;x<COLS;x++){
      const i=y*(COLS+1)+x;
      idx.push(i,i+1,i+COLS+1, i+1,i+COLS+2,i+COLS+1);
    }
  }
  idxCount=idx.length;
  gl.bindBuffer(gl.ARRAY_BUFFER,bufUv);
  gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bufIdx);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.DEPTH_TEST);
}

function uploadTex(im){
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,0);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  return tex;
}

function resize(){
  if(!canvas) return;
  // Use layout size, not the transformed bounding box. Camera zoom scales
  // #charWrap, and getBoundingClientRect() would reallocate the canvas every frame.
  const dpr=Math.min(2, window.devicePixelRatio||1);
  const cssW=Math.max(2, canvas.clientWidth||canvas.offsetWidth||1);
  const cssH=Math.max(2, canvas.clientHeight||canvas.offsetHeight||1);
  const w=Math.max(2, Math.round(cssW*dpr));
  const h=Math.max(2, Math.round(cssH*dpr));
  if(canvas.width!==w || canvas.height!==h){ canvas.width=w; canvas.height=h; }
  view.w=w; view.h=h; view.dpr=dpr;
  const pad=h*0.03;
  view.scale=Math.min((w*0.92)/TW, (h-pad*2)/TH);
  view.ox=(w-TW*view.scale)/2;
  view.oy=h-TH*view.scale-pad*0.35;
  if(useGL) gl.viewport(0,0,w,h);
}

function deform(u,v,t){
  const breath=Math.sin(t*1.55);
  const breath2=Math.sin(t*1.55+0.7);
  const chestAmp=6.4;
  const sway=Math.sin(t*0.92);
  const sway2=Math.sin(t*1.18+1.3);
  let x=u*TW, y=v*TH;

  const chest=gauss(v,0.33,0.09)*gauss(u,0.50,0.22);
  y-=breath*chestAmp*chest;
  x+=(u-0.5)*breath*8.6*chest;

  const shoulder=gauss(v,0.24,0.05)*(gauss(u,0.28,0.10)+gauss(u,0.72,0.10));
  y-=breath*2.4*shoulder;
  x+=(u<0.5?-1:1)*breath*2.2*shoulder;

  const arm= (v>0.27 && v<0.56) ? (gauss(u,0.18,0.08)+gauss(u,0.82,0.08)) : 0;
  x+=(u<0.5?-1:1)*breath2*1.8*arm;
  y+=breath*1.1*arm;

  const hairSide=(u<0.28||u>0.72)?1:0.25;
  const hair=smoothstep(0.34,0.08,v)*hairSide*smoothstep(0.02,0.10,v);
  x+=sway*4.6*hair + sway2*1.6*hair*(u-0.5);
  y+=Math.sin(t*1.05+u*6)*1.4*hair;

  const hem=smoothstep(0.48,0.62,v)*smoothstep(0.92,0.70,v)*gauss(u,0.5,0.28);
  x+=sway*2.2*hem;

  const head=smoothstep(0.26,0.10,v);
  const body=smoothstep(0.70,0.28,v);
  x+=look.x*(10.5*head + 3.4*body);
  y+=look.y*(5.2*head + 1.4*body);
  x+=(u-0.5)*look.x*3.2*head;

  const rt=react.kind? (t-react.t0) : 99;
  if(react.kind==="equip" && rt<0.55){
    const p=rt/0.55;
    const bounce=Math.sin(p*Math.PI)* (1-p);
    y-=bounce*10;
    x+=(u-0.5)*bounce*8;
  } else if(react.kind==="happy" && rt<0.9){
    const p=rt/0.9;
    y-=Math.abs(Math.sin(p*Math.PI*3))*(1-p)*12;
  } else if(react.kind==="sad" && rt<0.8){
    const p=rt/0.8;
    x+=Math.sin(p*Math.PI*8)*(1-p)*7;
  } else if(react.kind==="go" && rt<0.7){
    const p=rt/0.7;
    y-=Math.sin(p*Math.PI)*14;
  }
  if(react.kind && rt>1.1) react.kind="";

  y+=Math.sin(t*1.55)*1.15;
  return [x,y];
}

function buildPositions(t){
  const pos=new Float32Array((COLS+1)*(ROWS+1)*2);
  let k=0;
  for(let y=0;y<=ROWS;y++){
    for(let x=0;x<=COLS;x++){
      const [px,py]=deform(x/COLS,y/ROWS,t);
      const cx=view.ox+px*view.scale;
      const cy=view.oy+py*view.scale;
      pos[k++]=(cx/view.w)*2-1;
      pos[k++]=1-(cy/view.h)*2;
    }
  }
  return pos;
}

function drawGL(t){
  gl.viewport(0,0,view.w,view.h);
  gl.clearColor(0,0,0,0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  if(!layers.length) return;
  const pos=buildPositions(t);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER,bufPos);
  gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,bufUv);
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bufIdx);
  gl.uniform1i(uTex,0);
  gl.uniform1f(uAlpha,1);
  layers.forEach(L=>{
    const tex=texCache.get(L.src);
    if(!tex) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.drawElements(gl.TRIANGLES,idxCount,gl.UNSIGNED_SHORT,0);
  });
}

function draw2d(t){
  ctx2d.setTransform(1,0,0,1,0,0);
  ctx2d.clearRect(0,0,view.w,view.h);
  layers.forEach(L=>{
    const im=L.image; if(!im) return;
    ctx2d.save();
    const [hx,hy]=deform(0.5,0.12,t);
    const dx=(hx-0.5*TW)*view.scale, dy=(hy-0.12*TH)*view.scale;
    ctx2d.translate(view.ox+dx, view.oy+dy);
    ctx2d.drawImage(im,0,0,TW*view.scale,TH*view.scale);
    ctx2d.restore();
  });
}

function frame(now){
  if(!running) return;
  const t=now/1000;
  lastT=t;
  look.x=lerp(look.x,look.tx,0.08);
  look.y=lerp(look.y,look.ty,0.08);
  resize();
  if(useGL) drawGL(t); else draw2d(t);
  raf=requestAnimationFrame(frame);
}

async function ensureLayer(L){
  const im=await loadImage(L.src);
  L.image=im;
  if(!alphaCache.has(L.src)) alphaCache.set(L.src, makeAlpha(im));
  if(useGL && !texCache.has(L.src)) texCache.set(L.src, uploadTex(im));
}

const Rig={
  async init(el){
    canvas=el;
    try{
      gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true})
        || canvas.getContext("experimental-webgl",{alpha:true,antialias:true,preserveDrawingBuffer:true});
      if(gl){ initGL(); useGL=true; }
    }catch(e){ gl=null; useGL=false; }
    if(!useGL) ctx2d=canvas.getContext("2d");
    ready=true;
    resize();
    this.start();
    return useGL;
  },
  start(){ if(running) return; running=true; raf=requestAnimationFrame(frame); },
  stop(){ running=false; if(raf) cancelAnimationFrame(raf); raf=0; },
  async setLayers(next){
    layers=(next||[]).slice().sort((a,b)=>a.z-b.z);
    await Promise.all(layers.map(ensureLayer));
  },
  setLook(nx,ny){ look.tx=clamp(nx,-1,1); look.ty=clamp(ny,-1,1); },
  react(kind){ react.kind=kind||"equip"; react.t0=performance.now()/1000; },
  hitTest(clientX,clientY,filter){
    if(!canvas) return null;
    const r=canvas.getBoundingClientRect();
    if(r.width<2||r.height<2) return null;
    const cssScaleX=r.width/view.w, cssScaleY=r.height/view.h;
    const sx=(clientX-r.left)/cssScaleX;
    const sy=(clientY-r.top)/cssScaleY;
    const u=(sx-view.ox)/(TW*view.scale);
    const v=(sy-view.oy)/(TH*view.scale);
    if(u<0||u>1||v<0||v>1) return null;
    const x=clamp(Math.round(u*(TW-1)),0,TW-1);
    const y=clamp(Math.round(v*(TH-1)),0,TH-1);
    const probe=(px,py)=>{
      for(let i=layers.length-1;i>=0;i--){
        const L=layers[i];
        if(filter && !filter(L)) continue;
        const data=alphaCache.get(L.src);
        if(!data) continue;
        const a=data.data[(py*TW+px)*4+3];
        if(a>24) return L;
      }
      return null;
    };
    const direct=probe(x,y);
    if(direct) return direct;
    for(let rad=2; rad<=8; rad+=2){
      for(let oy=-rad; oy<=rad; oy+=rad){
        for(let ox=-rad; ox<=rad; ox+=rad){
          if(!ox && !oy) continue;
          const hit=probe(clamp(x+ox,0,TW-1), clamp(y+oy,0,TH-1));
          if(hit) return hit;
        }
      }
    }
    return null;
  },
  canvasPoint(clientX,clientY){
    const r=canvas.getBoundingClientRect();
    return {x:clientX-r.left,y:clientY-r.top,w:r.width,h:r.height};
  },
  isReady(){ return ready; },
  usingGL(){ return useGL; }
};

window.U6Rig=Rig;
})();
