// Intro screen. 2D in look, 3D underneath (three.js r149, vendor/three.min.js): a plain thermos pours into a mate; Enter -> the stream cuts,
// the thermos lands on the table, the mate turns so the bombilla swings toward the viewer, the camera lines up with its mouthpiece,
// dives INTO it, rides the tube until it is black, then fades to slide 1.
// Flat illustration style: no lights, no textures. Every surface is one flat colour or a 2-3 tone step (shader below), same palette as the 2D version.
// Classic script (file:// safe). World units = px of a 1920x1080 design at scale 1; the camera frames it at K (cover-fitted to the window).
// Skip: ?print, ?nointro or a hash other than #1.  Replay: reload without hash, or NGIntro.replay().  Done: body.dataset.intro='done' + window event 'ng:introdone'.
(function(){
'use strict';
var skip=/[?&](print|nointro)(&|=|$)/.test(location.search)||(location.hash.length>1&&location.hash!=='#1');
var running=false,manualClock=null,api={replay:function(){if(!running)run()},_advance:function(){},_state:function(){return null}};
window.NGIntro=api;
if(skip){document.body.dataset.intro='done';return}
run();

function run(){
var THREE=window.THREE;
if(!document.body){return}
if(!THREE){document.body.dataset.intro='done';return}
running=true;document.body.dataset.intro='play';
var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var TS=reduced?.55:1; // sequence time scale (shorten, never remove)

// ---------- DOM ----------
var root=document.createElement('div');root.id='ng-intro';
root.innerHTML='<canvas></canvas><div class="ng-hint">Presion\u00e1 <b>Enter</b></div><div class="ng-black"></div>';
document.body.appendChild(root);
var canvas=root.querySelector('canvas'),blackEl=root.querySelector('.ng-black');

// ---------- helpers ----------
var PI=Math.PI,TAU=PI*2,V3=THREE.Vector3;
var clamp01=function(x){return x<0?0:x>1?1:x};
var sstep=function(a,b,x){x=clamp01((x-a)/(b-a));return x*x*(3-2*x)};
var eio=function(t){t=clamp01(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
var lerp=function(a,b,t){return a+(b-a)*t};
var seed=7;var rnd=function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
var now=function(){return manualClock!==null?manualClock:performance.now()};
var disposables=[];var track=function(o){disposables.push(o);return o};

// ---------- palette (flat: 2-3 tones per object) ----------
var COL={table:'#0C2042',tableEdge:'#1B3C6E',shadow:'#081830',
 steel:'#B9C4D1',steelHi:'#D3DAE3',steelLo:'#8D9CB0',blue:'#3E8FC8',blueLo:'#2F74A8',
 gourd:'#8A5836',gourdLo:'#6F4328',gourdHi:'#A26C45',rim:'#C6CED8',rimLo:'#98A5B5',inside:'#2A1B12',
 y1:'#86A744',y2:'#6C8C35',y3:'#4E6B27',yHi:'#A3BF5C',foam:'#D3E3A6',stick:'#D8D09A',
 silver:'#BCC6D1',silverLo:'#8996A6',silverHi:'#E4EAF0',water:'#A6D8F2',waterHi:'#D9F0FB',cream:'#F3EEE4'};
var rgb=function(h){return new V3(parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255)};

// ---------- layout (world: x right, y up from the table, z toward the viewer) ----------
var K=.82;                                   // framing scale: the 1920x1080 window shows 1920/K x 1080/K world units
var MATE_X=350,MATE_H=304,RX=140,IRX=122;    // mate: axis x, height (rim top), rim / opening radius
var YS=MATE_H-4;                             // yerba surface
var BF={x:60,y:YS-6};                        // bombilla foot, in the mate's own frame (x toward the right before the turn)
var BL=384,LEAN0=26.3*PI/180,LEAN1=60*PI/180;// bombilla length; lean from the vertical before / after the turn
var HOLE=15,MW=18.2,OFF_EL=12*PI/180,OFF_AZ=7*PI/180;                         // mouthpiece: opening radius, outer radius
var LAND={x:MATE_X+BF.x-25,y:YS};            // the water lands right next to where the bombilla enters the yerba
var TL=820,TR=118;                           // thermos: base -> spout tip, body radius (about 2.7x the mate's height)
var POUR=108*PI/180;                         // pouring tilt: the spout points right and 18 deg DOWN, toward the mate
var V0=420,GRAV=1800;                        // water leaves the spout along its axis at V0, then gravity
var AX={x:Math.sin(POUR),y:Math.cos(POUR)};  // spout axis while pouring (y up)
var TIPY=MATE_H+236,fallH=TIPY-LAND.y,vy0=-V0*AX.y,tLand=(-vy0+Math.sqrt(vy0*vy0+2*GRAV*fallH))/GRAV;
var POUR_TIP={x:LAND.x-V0*AX.x*tLand,y:TIPY};
var POUR_BASE={x:POUR_TIP.x-AX.x*TL,y:POUR_TIP.y-AX.y*TL};
var REST={x:-300,y:0};                       // thermos standing on the table
var TABLE_BACK=-420;                         // z of the table's back edge (the "table line")
// camera: a long lens, 15.7 deg above the horizon (the mate's opening reads as a flat ellipse)
var ELEV=15.7*PI/180,CAM_D=4000/K,HOME_T=new V3(-20,392,0);
var HOME_P=new V3(HOME_T.x,HOME_T.y+CAM_D*Math.sin(ELEV),CAM_D*Math.cos(ELEV));
// sequence (seconds after Enter)
var DUR={thermos:[.28,1.8],turn:[1.5,2.95],slide:[1.85,2.45],cam1:[1.85,3.0],cam2:[3.0,5.4]};
var ZOOM1=3.9,S1=CAM_D/ZOOM1,TRAVEL=880,RING=48,FOG=360; // S1 = camera -> mouthpiece when lined up; TRAVEL = ridden inside

var st={state:'boot',time:0,last:0,seqAt:0,readyAt:.35,done:false,raf:0,finishing:false,cut:null,black:false};

// ---------- renderer ----------
var renderer;
try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true,stencil:true,powerPreference:'high-performance'})}
catch(e){console.warn('intro: no WebGL',e);cleanupAndFinish();return}
renderer.setClearColor(0x000000,0);
var scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(15,16/9,50,40000),tanH=.1;
function size(){
 var w=window.innerWidth,h=window.innerHeight,a=w/h;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(w,h,false);
 var half=Math.min(540/K,960/K/a);          // cover: the design window fills the screen
 camera.aspect=a;camera.fov=2*Math.atan(half/CAM_D)*180/PI;camera.updateProjectionMatrix();
 tanH=half/CAM_D*Math.sqrt(1+a*a);          // tan of the half diagonal
}
function onResize(){size();if(st.state!=='boot'&&!st.done&&manualClock!==null)draw()}

// ---------- materials ----------
var LIGHT=new V3(-.62,.5,.6).normalize();
var VS='uniform float uLocal;varying vec3 vN;void main(){vN=uLocal>.5?normal:mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
var FS='uniform vec3 cLo;uniform vec3 cMid;uniform vec3 cHi;uniform vec3 uL;uniform vec3 uT;varying vec3 vN;'+
 'void main(){float d=dot(normalize(vN),uL),w=fwidth(d)*.9+1e-5;vec3 c=mix(cLo,cMid,smoothstep(uT.x-w,uT.x+w,d));c=mix(c,cHi,smoothstep(uT.y-w,uT.y+w,d)*(1.-smoothstep(uT.z-w,uT.z+w,d)));gl_FragColor=vec4(c,1.);}';
// 2-3 flat tones by the angle to a fixed light: below t -> lo; between h0 and h1 -> hi (a stripe); else mid. local=1: shading rides with the object
function toon(lo,mid,hi,t,h0,h1,local){return track(new THREE.ShaderMaterial({uniforms:{cLo:{value:rgb(lo)},cMid:{value:rgb(mid)},cHi:{value:rgb(hi||mid)},uL:{value:LIGHT},uT:{value:new V3(t,h0===undefined?2:h0,h1===undefined?3:h1)},uLocal:{value:local?1:0}},vertexShader:VS,fragmentShader:FS,extensions:{derivatives:true}}))}
function flat(c,o){var m=new THREE.MeshBasicMaterial({color:c});if(o)for(var k in o)m[k]=o[k];return track(m)}
function mesh(g,m,p){var o=new THREE.Mesh(track(g),m);if(p)p.add(o);return o}
function lathe(pts,seg){return new THREE.LatheGeometry(pts.map(function(p){return new THREE.Vector2(p[0],p[1])}),seg||72)}
function bez(p0,p1,p2,p3,n,out){for(var i=1;i<=n;i++){var t=i/n,o=1-t;out.push([o*o*o*p0[0]+3*o*o*t*p1[0]+3*o*t*t*p2[0]+t*t*t*p3[0],o*o*o*p0[1]+3*o*o*t*p1[1]+3*o*t*t*p2[1]+t*t*t*p3[1]])}return out}
function disc(r,m,p,y,seg){var o=mesh(new THREE.CircleGeometry(r,seg||48),m,p);o.rotation.x=-PI/2;o.position.y=y||0;return o}

// ---------- scene ----------
var thermos,mate,bomb,tunnel,tunnelMat,portal,stream,streamHi,capA,capB,splash=[],foam=[],steam=[],shT,world=[];
function build(){
 var i,o,g,m;
 // table: one flat plane and its lighter back edge
 o=mesh(new THREE.PlaneGeometry(60000,30000),flat(COL.table),scene);o.rotation.x=-PI/2;o.position.set(0,0,TABLE_BACK+15000);world.push(o);
 o=mesh(new THREE.PlaneGeometry(60000,19),flat(COL.tableEdge),scene);o.rotation.x=-PI/2;o.position.set(0,.4,TABLE_BACK+9.5);world.push(o);
 // contact shadows
 o=disc(1,flat(COL.shadow),scene,.8,56);o.scale.set(196,96,1);o.position.x=MATE_X+16;o.position.z=6;world.push(o);
 shT=disc(1,flat(COL.shadow,{transparent:true,opacity:0}),scene,.9,56);shT.scale.set(150,74,1);world.push(shT);

 // ---- mate (turns around its own axis) ----
 mate=new THREE.Group();mate.position.set(MATE_X,0,0);scene.add(mate);world.push(mate);
 var H=MATE_H,pf=[[86,0],[92,12]];
 bez([74,0],[128,0],[186,52],[184,126],14,pf=[[0,0],[74,0]]);bez([184,126],[182,208],[120,244],[128,286],14,pf);
 mesh(lathe(pf,96),toon(COL.gourdLo,COL.gourd,COL.gourdHi,.22,.905,2),mate);
 mesh(lathe([[84,-.2],[92,13],[84,13.2]],72),flat(COL.gourdLo),mate);                      // base ring
 mesh(lathe([[RX-4,H-30],[RX,H]],96),flat(COL.rimLo),mate);                                 // metal band
 o=mesh(new THREE.RingGeometry(IRX,RX,96),flat(COL.rim),mate);o.rotation.x=-PI/2;o.position.y=H; // top of the rim
 mesh(lathe([[IRX,H],[IRX,YS-2]],96),flat(COL.inside,{side:THREE.BackSide}),mate);
 // wet yerba: bed, darker pocket where the water lands, dry mound on the far side from the bombilla
 disc(IRX+.5,flat(COL.y2),mate,YS,72);
 o=disc(1,flat(COL.y3),mate,YS+.5,48);o.scale.set(64,56,1);o.position.x=BF.x-22;
 o=mesh(new THREE.SphereGeometry(62,40,16,0,TAU,0,PI/2),toon(COL.y2,COL.y1,COL.y1,.3),mate);o.scale.set(1,.6,1.2);o.position.set(-52,YS,0);
 var boxG=track(new THREE.BoxGeometry(1,1,1)),sm=[flat(COL.stick),flat(COL.y3),flat(COL.yHi),flat(COL.y1)];
 for(i=0;i<52;i++){var a=rnd()*TAU,r=Math.sqrt(rnd())*.93,u=r*Math.cos(a),v=r*Math.sin(a),k=rnd(),h=Math.sqrt(Math.max(0,1-r*r));
  o=new THREE.Mesh(boxG,sm[k<.35?0:k<.7?1:2]);o.scale.set(6+rnd()*10,1.6,k<.35?3.4:2.6);
  o.position.set(-52+u*62,YS+h*62*.6+.9,v*62*1.2);o.rotation.set(0,rnd()*PI,0);o.rotateZ(-u*.75);mate.add(o)}
 for(i=0;i<22;i++){var a2=rnd()*TAU,r2=Math.sqrt(rnd())*(IRX-10),x2=Math.cos(a2)*r2,z2=Math.sin(a2)*r2,k2=rnd();
  if(Math.hypot(x2+52,z2/1.2)<66)continue;
  o=new THREE.Mesh(boxG,sm[k2<.3?0:3]);o.scale.set(5+rnd()*8,1.2,2.4);o.position.set(x2,YS+1.2,z2);o.rotation.y=rnd()*PI;mate.add(o)}
 // pale green foam where the water lands
 m=flat(COL.foam);
 for(i=0;i<9;i++){var fa=rnd()*TAU,fr=5+rnd()*24;o=disc(4+rnd()*6,m,mate,YS+1.4+i*.05,20);o.position.x=LAND.x-MATE_X+Math.cos(fa)*fr;o.position.z=Math.sin(fa)*fr;o.userData={r:1,p:rnd()*TAU};foam.push(o)}

 // ---- bombilla (alpaca), pivots on its foot; +y = its axis ----
 bomb=new THREE.Group();bomb.position.set(BF.x,BF.y,0);bomb.rotation.z=-LEAN0;mate.add(bomb);
 var m0=BL-118,m1=BL-46,bp=[[0,0],[8,0],[8,m0]];bez([8,m0],[8,(m0+m1)/2],[MW,(m0+m1)/2],[MW,m1],12,bp);bez([MW,m1],[MW,BL-22],[MW+.6,BL-10],[MW+3.4,BL-2.5],8,bp);bp.push([MW+3.6,BL-1],[MW+2.6,BL]);
 mesh(lathe(bp,48),toon(COL.silverLo,COL.silver,COL.silverHi,.2,.9,2),bomb);
 mesh(lathe([[8,m0-70],[13,m0-70],[13,m0-46],[8,m0-46]],40),flat(COL.silverHi),bomb);
 o=mesh(new THREE.RingGeometry(MW-.6,MW+2.6,64),flat(COL.silver),bomb);o.rotation.x=-PI/2;o.position.y=BL;
 mesh(lathe([[MW-.6,BL],[HOLE,BL-7]],64),flat(COL.silverLo,{side:THREE.DoubleSide}),bomb); // inner chamfer
 // the inside of the tube: flat rings that darken with depth. Seen only through the opening (stencil portal) until the camera is inside
 portal=mesh(new THREE.CircleGeometry(HOLE,64),flat('#000000',{colorWrite:false,depthWrite:false,transparent:true,stencilWrite:true,stencilRef:1,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp}),bomb);
 portal.rotation.x=-PI/2;portal.position.y=BL-7;portal.renderOrder=5;
 tunnelMat=track(new THREE.ShaderMaterial({uniforms:{uS:{value:CAM_D},uFog:{value:FOG},uTop:{value:BL},uRing:{value:RING}},side:THREE.BackSide,depthTest:false,depthWrite:false,transparent:true,
  vertexShader:'varying float vY;void main(){vY=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uS;uniform float uFog;uniform float uTop;uniform float uRing;varying float vY;void main(){float a=max(0.,uTop-vY),cam=max(uS,0.),dep=max(0.,a+uS-cam)+uRing*.5,fg=max(uFog,.001)*(1.+cam/40.*.12);'+
   'float k=floor(a/uRing),b=exp(-dep/fg)*(mod(k,2.)>.5?.74:1.);if(a>'+(TRAVEL+RING*61).toFixed(1)+')b=0.;gl_FragColor=vec4(vec3(19.,40.,78.)/255.*b,1.);}'}));
 tunnelMat.stencilWrite=true;tunnelMat.stencilRef=1;tunnelMat.stencilFunc=THREE.EqualStencilFunc;
 g=new THREE.CylinderGeometry(HOLE,HOLE,TRAVEL+RING*62,64,1,false);g.translate(0,BL-(TRAVEL+RING*62)/2,0);
 tunnel=mesh(g,tunnelMat,bomb);tunnel.renderOrder=6;tunnel.frustumCulled=false;

 // ---- thermos: plain steel, no label. origin = centre of its base, +y = its axis; the handle is on -x (up while pouring) ----
 thermos=new THREE.Group();scene.add(thermos);world.push(thermos);
 var R=TR,steel=toon(COL.steelLo,COL.steel,COL.steelHi,.27,.848,2,1),blue=toon(COL.blueLo,COL.blue,COL.blue,.27,2,3,1);
 mesh(lathe([[0,0],[R-12,0],[R,10],[R,60]],96),blue,thermos);
 var tp=[[R,60],[R,628]];bez([R,628],[R,672],[84,680],[82,712],12,tp);mesh(lathe(tp,96),steel,thermos);
 mesh(lathe([[82,712],[86,712],[86,762],[40,762]],96),blue,thermos);
 mesh(lathe([[37,762],[37,TL]],64),steel,thermos);
 o=mesh(new THREE.RingGeometry(27,37,48),flat(COL.steelHi),thermos);o.rotation.x=-PI/2;o.position.y=TL;
 disc(27,flat(COL.steelLo),thermos,TL-3,40);
 var hp=new THREE.CurvePath(),hx=-(R+64),y0=292,y1=560,c=26,L3=function(a,b){hp.add(new THREE.LineCurve3(a,b))},Q3=function(a,b,d){hp.add(new THREE.QuadraticBezierCurve3(a,b,d))};
 L3(new V3(-R+8,y1,0),new V3(hx+c,y1,0));Q3(new V3(hx+c,y1,0),new V3(hx,y1,0),new V3(hx,y1-c,0));L3(new V3(hx,y1-c,0),new V3(hx,y0+c,0));Q3(new V3(hx,y0+c,0),new V3(hx,y0,0),new V3(hx+c,y0,0));L3(new V3(hx+c,y0,0),new V3(-R+8,y0,0));
 mesh(new THREE.TubeGeometry(hp,60,15,12,false),flat(COL.blueLo),thermos);

 // ---- water: a flat ribbon on the parabola (z=0), round ends, a lighter line on its upper side ----
 function ribbon(n,mat){var gg=track(new THREE.BufferGeometry()),idx=[];gg.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*6),3));
  for(var q=0;q<n;q++)idx.push(q*2,q*2+1,q*2+2,q*2+1,q*2+3,q*2+2);gg.setIndex(idx);var mm=new THREE.Mesh(gg,mat);mm.frustumCulled=false;scene.add(mm);world.push(mm);return mm}
 var wm=flat(COL.water,{side:THREE.DoubleSide});
 stream=ribbon(26,wm);streamHi=ribbon(26,flat(COL.waterHi,{side:THREE.DoubleSide}));streamHi.position.z=.6;
 capA=mesh(new THREE.CircleGeometry(1,20),wm,scene);capB=mesh(new THREE.CircleGeometry(1,20),wm,scene);world.push(capA,capB);
 m=flat(COL.waterHi);for(i=0;i<7;i++){o=mesh(new THREE.CircleGeometry(1,14),m,scene);o.position.z=20;splash.push(o);world.push(o)}
 // ---- steam: soft flat wisps, from the mate and from the spout ----
 for(i=0;i<8;i++){o=ribbon(16,flat(COL.cream,{transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));o.renderOrder=2;o.userData={spout:i>=5,i:i};steam.push(o)}
}

// ribbon along pts [[x,y,halfWidth],...] in a plane z
function setRibbon(mh,pts,z){var p=mh.geometry.attributes.position,n=pts.length,i,a,b,dx,dy,l;
 for(i=0;i<n;i++){a=pts[Math.max(0,i-1)];b=pts[Math.min(n-1,i+1)];dx=b[0]-a[0];dy=b[1]-a[1];l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  p.setXYZ(i*2,pts[i][0]-dy*pts[i][2],pts[i][1]+dx*pts[i][2],z);p.setXYZ(i*2+1,pts[i][0]+dy*pts[i][2],pts[i][1]-dx*pts[i][2],z)}
 p.needsUpdate=true}
function streamAt(c,a){return{x:c.x+c.vx*a,y:c.y+c.vy*a-.5*GRAV*a*a,vx:c.vx,vy:c.vy-GRAV*a}}

// ---------- frame ----------
var tipW=new V3(),axW=new V3(),camP=new V3(),camT=new V3(),tmp=new V3(),P1=new V3(),dirW=new V3();
function update(){var t=now(),dt=Math.min(.05,Math.max(0,(t-st.last)/1000));st.last=t;st.time+=dt}
function draw(){
 var T=st.time,sq=st.state==='seq'?(now()-st.seqAt)/1000/TS:-1,i,p,sp,w;
 // ---- thermos pose ----
 var pe=sq<0?0:eio((sq-DUR.thermos[0])/(DUR.thermos[1]-DUR.thermos[0])),bob=1-sstep(0,.2,sq<0?0:sq);
 var bx=POUR_BASE.x+Math.sin(T*.8)*3*bob,by=POUR_BASE.y+Math.sin(T*1.15)*5*bob;
 var ang=POUR*(1-pe)+Math.sin(T*.9)*.006*bob;
 var tx=lerp(bx,REST.x,pe),ty=lerp(by,REST.y,pe)+Math.sin(PI*pe)*90;
 if(sq>=DUR.thermos[1]){var since=sq-DUR.thermos[1];ty+=9*Math.exp(-8*since)*Math.abs(Math.sin(17*since))}
 if(sq>DUR.slide[0]){var ks=clamp01((sq-DUR.slide[0])/(DUR.slide[1]-DUR.slide[0]));tx-=1500*ks*ks*(3-2*ks)} // leaves the frame to the left before the camera gets close (no perspective sliver)
 thermos.position.set(tx,ty,0);thermos.rotation.z=-ang;thermos.visible=!(sq>=DUR.slide[1]);
 shT.position.x=tx+12;shT.position.z=6;shT.material.opacity=sstep(.45,1,pe)*.9;
 var tipX=tx+Math.sin(ang)*TL,tipY=ty+Math.cos(ang)*TL;
 // ---- water ----
 var tNow=Math.max(0,T-st.readyAt);
 var cur={x:tipX,y:tipY,vx:Math.sin(ang)*V0,vy:Math.cos(ang)*V0};
 if(sq>=0&&!st.cut)st.cut={c:cur,head:Math.min(tNow,tLand)};   // Enter: the flow stops; what already left the spout keeps falling
 var c=st.cut?st.cut.c:cur,head=st.cut?Math.min(tLand,st.cut.head+sq):Math.min(tNow,tLand),tail=st.cut?Math.min(tLand,sq):0;
 var flow=head>=tLand-.001&&tail<tLand-.02?1:0,wet=sstep(0,2.5,tNow-tLand),on=head-tail>.004;
 stream.visible=streamHi.visible=capB.visible=on;capA.visible=on&&tail>.001;
 if(on){var A=[],B=[];
  for(i=0;i<=26;i++){p=streamAt(c,lerp(tail,head,i/26));sp=Math.hypot(p.vx,p.vy);w=7.5*Math.sqrt(V0/sp);A.push([p.x,p.y,w]);B.push([p.x-p.vy/sp*w*.42,p.y+p.vx/sp*w*.42,1.3])}
  setRibbon(stream,A,0);setRibbon(streamHi,B,0);
  capA.position.set(A[0][0],A[0][1],0);capA.scale.setScalar(A[0][2]);capB.position.set(A[26][0],A[26][1],0);capB.scale.setScalar(A[26][2])}
 for(i=0;i<7;i++){var per=.42+.05*(i%3),ph=((T+i*.137)/per)%1,ag=ph*per,dir=(i%2?1:-1)*(40+18*(i%4)),up=150+26*(i%3),r=(4.6-ph*2.6)*flow;
  var sx=LAND.x+dir*ag*1.6,sy=LAND.y+2+up*ag-.5*GRAV*.55*ag*ag;splash[i].visible=flow>0&&r>0&&sy>LAND.y-4;splash[i].position.set(sx,sy,20);splash[i].scale.setScalar(Math.max(r,.01))}
 var fk=.55+.45*wet;for(i=0;i<foam.length;i++){var jig=1+.22*Math.sin(T*7+foam[i].userData.p)*flow;foam[i].scale.setScalar(jig*fk)}
 // ---- the mate turns: the bombilla swings toward the viewer and leans to face the camera ----
 var kt=sq<0?0:eio((sq-DUR.turn[0])/(DUR.turn[1]-DUR.turn[0]));
 mate.rotation.y=-kt*PI/2;bomb.rotation.z=-lerp(LEAN0,LEAN1,kt);
 bomb.updateWorldMatrix(true,false);
 tipW.set(0,BL,0).applyMatrix4(bomb.matrixWorld);axW.set(0,1,0).transformDirection(bomb.matrixWorld);
 // ---- camera ----
 var k1=sq<0?0:clamp01((sq-DUR.cam1[0])/(DUR.cam1[1]-DUR.cam1[0])),e1=eio(k1);
 var k2=sq<0?0:clamp01((sq-DUR.cam2[0])/(DUR.cam2[1]-DUR.cam2[0]));
 var drift=1-e1,dx=Math.sin(T*.35)*9*drift,dy=Math.sin(T*.27)*5*drift,s;
 // approach direction: OFF degrees below the bombilla's axis and a little to the side, so the foreshortened shaft and the flared tip stay readable
 var off=1-sstep(.47,.665,k2),el=Math.asin(axW.y)-OFF_EL*off,az=Math.atan2(axW.x,axW.z)+OFF_AZ*off;
 dirW.set(Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az));
 if(k2<=0){
  P1.copy(tipW).addScaledVector(dirW,S1);
  var z=Math.exp(Math.log(ZOOM1)*e1),m1=1-(1-e1)/z; // same push-in as a 2D zoom toward the mouthpiece
  camP.copy(HOME_P).lerp(P1,m1);camP.x+=dx;camP.y+=dy;
  camT.copy(HOME_T).lerp(tipW,sstep(0,.85,e1));camT.x+=dx;camT.y+=dy;
  s=tmp.copy(camP).sub(tipW).dot(dirW);
 }else{
  s=S1-(S1+TRAVEL)*(.5*k2+.5*k2*k2);
  camP.copy(tipW).addScaledVector(dirW,s);if(s>1)camT.copy(tipW);else camT.copy(camP).addScaledVector(dirW,-100);
 }
 camera.position.copy(camP);camera.up.set(0,1,0);camera.lookAt(camT);
 var dist=camP.distanceTo(tipW);camera.near=k2>0&&s<60?.5:Math.max(.5,Math.min(60,dist*.25));camera.far=dist+30000;camera.updateProjectionMatrix();
 // steam fades while the camera leaves
 var vis=1-sstep(0,.5,k1);
 for(i=0;i<steam.length;i++){var o=steam[i],sp2=o.userData.spout,j=o.userData.i,n=sp2?3:5,q=sp2?j-5:j,spd=sp2?.36:.27,f=((T*spd+q/n+(sp2?.17:0))%1);
  var hgt=sp2?150:270,len=sp2?90:140,x0=sp2?tipX+Math.sin(ang)*6+(q-1)*9:MATE_X-64+q*30+Math.sin(q*2.1)*10,y0=sp2?tipY+10+f*hgt:MATE_H+60+f*hgt;
  var al=Math.sin(PI*f)*(sp2?.22:.19)*vis*(sp2?sstep(.2,1.2,tNow):1);o.visible=al>.004;if(!o.visible)continue;o.material.opacity=al;
  var pts=[];for(var u=0;u<=16;u++){var uu=u/16;pts.push([x0+Math.sin(uu*5.2+T*1.15+j*1.9)*(sp2?9:15)*(.4+uu),y0+uu*len,(sp2?4.4:5.6)*Math.sin(PI*Math.min(1,uu*1.1+.08))+.4])}
  setRibbon(o,pts,sp2?40:-30)}
 // ---- inside the tube ----
 var inside=k2>0&&s<=0; // the camera is past the lip: only the tube is left
 tunnelMat.uniforms.uS.value=s;tunnelMat.uniforms.uFog.value=FOG*(1-sstep(.78,.955,k2));
 if(inside)thermos.visible=false;
 tunnelMat.stencilWrite=!inside;portal.visible=!inside;
 for(i=0;i<world.length;i++)if(world[i]!==mate&&world[i]!==thermos)world[i].visible=inside?false:(world[i]===stream||world[i]===streamHi||world[i]===capA||world[i]===capB||splash.indexOf(world[i])>=0||steam.indexOf(world[i])>=0?world[i].visible:true);
 var black=k2>=.955;
 if(black!==st.black){st.black=black;renderer.setClearColor(0x000000,black?1:0)}
 if(black)renderer.clear();else renderer.render(scene,camera);
 return sq;
}
function frame(){
 if(st.done)return;
 update();
 var sq=draw();
 if(sq>=DUR.cam2[1]+.12&&!st.finishing){st.finishing=true;handover();return}
 if(manualClock===null)st.raf=requestAnimationFrame(frame);
}

// ---------- input ----------
function start(){
 if(st.state!=='idle')return;
 st.state='seq';st.seqAt=now();root.classList.add('play');
}
function onKey(e){
 e.stopImmediatePropagation();
 var k=e.key;
 if(k==='Enter'||k===' '||k==='ArrowRight'||k==='Spacebar'){if(!e.repeat)start()}
 if(k==='Enter'||k===' '||k.indexOf('Arrow')===0||k==='PageDown'||k==='PageUp')e.preventDefault();
}
function onClick(e){e.stopPropagation();start()}
root.addEventListener('click',onClick);

// ---------- finish ----------
function teardownGL(){
 st.done=true;cancelAnimationFrame(st.raf);
 disposables.forEach(function(o){try{o.dispose&&o.dispose()}catch(e){}});
 try{renderer.dispose();renderer.forceContextLoss()}catch(e){}
}
function handover(){
 // the canvas is pure black here: swap it for the black layer, drop WebGL, then fade from black to the slide
 blackEl.style.opacity=1;
 window.removeEventListener('keydown',onKey,true);window.removeEventListener('resize',onResize);
 teardownGL();
 var kids=root.children;for(var i=0;i<kids.length;i++){if(kids[i]!==blackEl)kids[i].style.display='none'}
 root.style.background='transparent';
 document.body.dataset.intro='done';
 setTimeout(function(){
  root.classList.add('fadeout');blackEl.style.opacity=0;
  window.dispatchEvent(new Event('ng:introdone'));
  setTimeout(function(){if(root.parentNode)root.parentNode.removeChild(root);running=false},600);
 },120);
}
function cleanupAndFinish(){
 window.removeEventListener('keydown',onKey,true);window.removeEventListener('resize',onResize);
 st.done=true;cancelAnimationFrame(st.raf);
 if(root.parentNode)root.parentNode.removeChild(root);
 document.body.dataset.intro='done';running=false;
 window.dispatchEvent(new Event('ng:introdone'));
}

// ---------- boot ----------
window.addEventListener('keydown',onKey,true);
window.addEventListener('resize',onResize);
try{
 size();build();
 st.state='idle';st.time=0;st.last=now();
 draw();
}catch(e){console.error('intro build failed',e);try{teardownGL()}catch(_){}cleanupAndFinish();return}
api._advance=function(ms,step){step=step||33;var n=Math.max(1,Math.round(ms/step));if(manualClock===null)manualClock=now();cancelAnimationFrame(st.raf);for(var i=0;i<n&&!st.done;i++){manualClock+=step;frame()}};
api._state=function(){return{state:st.state,seq:st.state==='seq'?(now()-st.seqAt)/1000/TS:-1}};
// one painted frame before showing, so the canvas never flashes empty
requestAnimationFrame(function(){if(st.done)return;frame();root.classList.add('ready')});
}
})();
