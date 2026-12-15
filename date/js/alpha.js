/* Alpha video: side-by-side colour|alpha H.264 drawn to a WebGL canvas */
(function(){
var VS="attribute vec2 p;varying vec2 u;void main(){u=vec2((p.x+1.)*.5,(1.-p.y)*.5);gl_Position=vec4(p,0.,1.);}";
var FS="precision mediump float;varying vec2 u;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(u.x*.5,u.y)).rgb;float a=texture2D(t,vec2(u.x*.5+.5,u.y)).g;c=min(c,vec3(a));gl_FragColor=vec4(c,a);}";
var all=[];
function AV(wrap,opt){
  opt=opt||{};this.wrap=wrap;this.loop=!!opt.loop;this.want=false;this.drawn=false;
  wrap.classList.add("av");
  var c=this.c=document.createElement("canvas");c.width=720;c.height=1280;wrap.appendChild(c);
  var v=this.v=document.createElement("video");v.muted=true;v.defaultMuted=true;v.setAttribute("muted","");v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");v.preload="auto";v.loop=this.loop;v.className="av-src";
  document.body.appendChild(v);
  var gl=null;try{gl=c.getContext("webgl",{premultipliedAlpha:true,alpha:true,antialias:false,preserveDrawingBuffer:false})||c.getContext("experimental-webgl",{premultipliedAlpha:true,alpha:true})}catch(e){}
  this.gl=gl;
  if(gl){
    var sh=function(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
    var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
    var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    var l=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
    var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.clearColor(0,0,0,0);
    var self=this;c.addEventListener("webglcontextlost",function(e){e.preventDefault();self.gl=null;self.wrap.classList.remove("live")});
  }
  var self=this;
  v.addEventListener("playing",function(){self.tick()});
  v.addEventListener("seeked",function(){self.draw()});
  v.addEventListener("loadeddata",function(){self.draw()});
  all.push(this);
}
AV.prototype.draw=function(){var gl=this.gl,v=this.v;if(!gl||v.readyState<2||!v.videoWidth)return;
  try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,v);}catch(e){return}
  gl.viewport(0,0,this.c.width,this.c.height);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  if(!this.drawn){this.drawn=true;this.wrap.classList.add("live")}};
AV.prototype.tick=function(){var self=this,v=this.v;if(this.ticking)return;this.ticking=true;
  var step=function(){if(v.paused||v.ended){self.ticking=false;self.draw();return}self.draw();
    if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(step);else requestAnimationFrame(step)};
  if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(step);else requestAnimationFrame(step)};
AV.prototype.set=function(src,poster){
  this.wrap.style.backgroundImage=poster?"url("+poster+")":"none";
  if(this.src===src)return false;this.src=src;this.drawn=false;this.wrap.classList.remove("live");
  if(this.gl){var gl=this.gl;gl.clear(gl.COLOR_BUFFER_BIT)}
  this.v.src=src;this.v.load();return true};
AV.prototype.play=function(){this.want=true;var self=this,p=this.v.play();if(p&&p.catch)p.catch(function(){});return p};
AV.prototype.pause=function(){this.want=false;this.v.pause()};
AV.prototype.restart=function(){try{this.v.currentTime=0}catch(e){}return this.play()};
AV.prototype.destroy=function(){this.want=false;this.v.pause();this.v.removeAttribute("src");try{this.v.load()}catch(e){}if(this.v.parentNode)this.v.parentNode.removeChild(this.v);var i=all.indexOf(this);if(i>=0)all.splice(i,1);
  if(this.gl){var x=this.gl.getExtension("WEBGL_lose_context");if(x)x.loseContext()}};
/* start-on-first-tap when autoplay is blocked (e.g. Low Power Mode) */
function kick(){all.forEach(function(a){if(a.want&&a.v.paused&&!a.v.ended&&a.wrap.offsetParent!==null){var p=a.v.play();if(p&&p.catch)p.catch(function(){})}})}
["touchend","pointerdown","click","keydown"].forEach(function(t){document.addEventListener(t,kick,{passive:true,capture:true})});
document.addEventListener("visibilitychange",function(){if(!document.hidden)kick()});
window.AlphaVideo=AV;window.AlphaVideoKick=kick;
})();
