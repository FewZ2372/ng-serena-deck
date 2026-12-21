// Leaf shadow: ONE fixed overlay for the whole deck (it does not pan with the slides). Classic script, runs from file://.
// Visual base = the round-1 photo (assets/shade.webp), embedded half-size in shade-data.js (R = soft copy of the alpha, G = blurrier copy) so WebGL can read it from file://.
// Motion = what real foliage shadow does, and never a stretch: (a) the whole canopy sways a few px / a fraction of a degree around an off-screen pivot (period ~8 s),
// (b) a gust every 8-20 s raises every amplitude smoothly, (c) low-frequency NON-directional shimmer displacement (2-4 canvas px = 4-8 px on stage) plus a soft
// brightness flicker in the light gaps, (d) two copies (sharp-ish and blurry) with different phase are blended for depth.
// ?print / reduced motion -> one frozen frame. No WebGL -> the same photo, 2D, canvas sway only.
// Slides with <div class="shade" data-in="1"> (portada, cierre) get the shadow BEHIND their content: a canvas inside the slide, right where the marker is
// (wall < shadow < band/tab/text). Every other slide uses the fixed overlay above the strip (the print sits in front of the light, so the shadow also falls on it only there).
const Shade={
 cv:null,gl:null,on:0,op:1,run:0,off:0,t:0,ph:0,g:0,last:0,ins:{},cur:-1,K:.9,
 gust(t){const r=Math.sin(t*.131)+.7*Math.sin(t*.317+1.3)+.8*Math.sin(t*.071+4.1)+.35*Math.sin(t*.53+.6);const x=(r+.5)/2.4;return Math.min(1,Math.max(0,x*x*(3-2*x)))},
 init(host){
  const cv=this.cv=document.createElement('canvas');cv.id='shade';cv.width=1056;cv.height=594;host.append(cv);
  this.frozen=Deck.printing||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
  const img=new Image();img.onload=()=>{this.img=img;this.setup();this.sync()};img.src=SHADE_IMG},
 setup(){
  const cv=this.cv;let gl=null;try{gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false})}catch(e){}
  if(gl){
   const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);return s};
   const pr=gl.createProgram();
   gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(.5+.5*p.x,.5-.5*p.y);gl_Position=vec4(p,0.,1.);}'));
   gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 u;uniform sampler2D T;uniform float t,g,k;uniform vec3 sa,sb;
const vec2 R=vec2(1056.,594.);const vec2 C=vec2(-320.,-280.);
vec2 mv(vec2 p,vec3 s){vec2 d=p-C;float c=cos(s.z),n=sin(s.z);return C+vec2(d.x*c-d.y*n,d.x*n+d.y*c)+s.xy;}
vec2 wp(vec2 p,float ph,float a){return p+a*vec2(sin(p.y*.011+t*.55+ph)+.6*sin(p.x*.017-t*.8+ph*2.),sin(p.x*.012-t*.5+ph*1.3)+.6*sin(p.y*.019+t*.75+ph));}
void main(){
 vec2 p=u*R;float a=1.1+1.7*g;
 float ca=texture2D(T,wp(mv(p,sa),0.,a)/R).r;
 float cb=texture2D(T,wp(mv(p,sb),2.4,a*1.15)/R).g;
 float fl=1.+.09*sin(p.x*.021+t*1.1)*sin(p.y*.018-t*.9)+.06*g*sin(p.x*.047+p.y*.031+t*2.3);
 float al=(ca*.62+cb*.5)*.263*k*fl;
 gl_FragColor=vec4(vec3(16.,34.,66.)/255.*al,al);}`));
   gl.linkProgram(pr);
   if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){gl=null}else{
    gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
    const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.img);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    this.U={t:gl.getUniformLocation(pr,'t'),g:gl.getUniformLocation(pr,'g'),k:gl.getUniformLocation(pr,'k'),sa:gl.getUniformLocation(pr,'sa'),sb:gl.getUniformLocation(pr,'sb')};
    gl.viewport(0,0,1056,594);gl.clearColor(0,0,0,0)}}
  this.gl=gl;
  if(!gl){ // 2D fallback: navy tint with the photo's alpha, canvas sway only
   const c=document.createElement('canvas');c.width=1056;c.height=594;const x=c.getContext('2d');x.drawImage(this.img,0,0);const d=x.getImageData(0,0,1056,594),q=d.data;
   for(let i=0;i<q.length;i+=4){const a=q[i]*.263*this.K;q[i]=16;q[i+1]=34;q[i+2]=66;q[i+3]=a}x.putImageData(d,0,0);this.alpha=c;this.c2=this.cv.getContext('2d')}
  if(this.frozen||this.pend){this.t=33.5;this.ph=33.5;this.g=this.gust(this.t+31);this.draw()}
 },
 draw(){
  if(!this.img||!(this.gl||this.c2))return;const g=this.g,ph=this.ph,k=1+1.2*g;
  const sa=[2.2*Math.sin(ph*.78)*k+1.2*Math.sin(ph*.41+1),1.6*Math.sin(ph*.66+.8)*k+.9*Math.sin(ph*.35),.0028*Math.sin(ph*.62+.5)*k];
  const sb=[2.9*Math.sin(ph*.7+2.1)*k+1.4*Math.sin(ph*.37+3),2.1*Math.sin(ph*.59+2.6)*k+1.1*Math.sin(ph*.31+2),.0036*Math.sin(ph*.55+2.2)*k];
  if(this.gl){const gl=this.gl,U=this.U;gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.t,ph);gl.uniform1f(U.g,g);gl.uniform1f(U.k,this.K);gl.uniform3f(U.sa,sa[0],sa[1],sa[2]);gl.uniform3f(U.sb,sb[0],sb[1],sb[2]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  else{const x=this.c2;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,1056,594);x.drawImage(this.alpha,sa[0],sa[1]);x.globalAlpha=.8;x.drawImage(this.alpha,sb[0],sb[1]);x.globalAlpha=1}
  for(const k in this.ins){const c=this.ins[k];if(c.on)c.x.clearRect(0,0,1056,594),c.x.drawImage(this.cv,0,0)}
 },
 // in-slide canvas for a slide whose marker has data-in="1"
 attach(el,i){const m=el.querySelector('.shade[data-in]');if(!m)return;const c=document.createElement('canvas');c.className='shade-in';c.width=1056;c.height=594;m.replaceWith(c);this.ins[i]={c,x:c.getContext('2d'),on:0}},
 snap(c,o){c.style.transition='none';c.style.opacity=o;c.offsetWidth;c.style.transition=''},
 put(c,o,snap){snap?this.snap(c,o):c.style.opacity=o},
 // idx = index of the target slide if it has its own in-slide shadow, else -1. fix = pan between slides that share the wall (shadow and wall stay put).
 set(v,op,idx,fix){
  clearTimeout(this.tsw);this.op=op==null?1:op;const snap=!!(fix||Deck.printing),inn=this.ins[idx];
  for(const k in this.ins){const o=this.ins[k];if(o!==inn){o.on=0;this.put(o.c,0,snap)}}
  if(inn){
   const show=()=>{inn.on=1;this.put(inn.c,this.op,snap||this.sw);this.sw=0};
   if(fix){this.on=1;this.put(this.cv,this.op,1);this.sw=1;this.tsw=setTimeout(()=>{this.put(this.cv,0,1);show()},960)}
   else{this.on=1;this.put(this.cv,0,0);show()}
  }else{this.on=v?1:0;this.put(this.cv,this.on?this.op:0,snap)}
  this.sync()},
 sync(){if(!this.cv||!this.img)return;
  if(this.frozen){this.draw();return}
  if(this.on&&!this.run){this.run=1;this.last=performance.now();requestAnimationFrame(t=>this.loop(t))}else if(this.frozen!==undefined&&Deck.printing)this.draw()},
 loop(now){
  if(!this.on&&this.off&&now-this.off>900){this.run=0;this.off=0;return}
  if(!this.on&&!this.off)this.off=now;if(this.on)this.off=0;
  const dt=Math.min(.1,(now-this.last)/1000);
  if(dt>=.032){this.last=now;this.t+=dt;const g=this.gust(this.t+31);this.g+=(g-this.g)*Math.min(1,dt*2.2);this.ph+=dt*(.8+.9*this.g);this.draw()}
  requestAnimationFrame(t=>this.loop(t))}
};
