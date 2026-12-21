// Stage, navigation, line, media and presenter. Classic script: must run from file:// without a server.
const W=1920,H=1080,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const C=['#3E8FC8','#F2BD73','#D3122F'],NAVY='#143059',CREAM='#F3EEE4';
// One row per medium, always at the same height. Order = order of appearance.
const M=[
 {n:'Spots de TV',d:'1 mar – 30 may',s:0,t:[[0,2.97]]},
 {n:'Spots de radio',d:'1 mar – 31 may',s:0,t:[[0,3]]},
 {n:'PNT de radio',d:'1 mar – 26 may',s:0,t:[[0,2.84]]},
 {n:'Vía pública',d:'1 mar – 31 may',s:0,t:[[0,3]]},
 {n:'Redes orgánicas',d:'1 mar – 31 may',s:0,t:[[0,3]]},
 {n:'PNT de TV',d:'14 abr',s:1,t:[[1.45,1.45]]},
 {n:'PNT Streaming',d:'1 abr – 31 may',s:1,t:[[1,3]]},
 {n:'Redes pautadas',d:'1 mar – 31 may',s:1,t:[[0,3]]},
 {n:'Kit de tregua',d:'Desde el 1 abr',s:1,t:[[1,3]]},
 {n:'Activación y BTL',d:'1 abr – 31 may',s:2,t:[[1,2.48],[2.56,3]]},
 {n:'Packaging edición limitada',d:'1 may – 31 may',s:2,t:[[2,3]]}];
const Y=k=>1058-k*13,TH=3,BIG=14,PNTTV=5; // secondary rows: 3 px thick, 13 px apart, hugging the bottom edge
const SVGNS='http://www.w3.org/2000/svg';
const line=(y,w,c,x0=0,x1=W,cls='')=>`<line class="${cls}" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${c}" stroke-width="${w}"/>`;
const cv=document.createElement('canvas').getContext('2d');
const textW=(t,fs)=>{cv.font=`${fs}px Fr`;cv.letterSpacing=(-.025*fs)+'px';cv.wordSpacing=(.12*fs)+'px';return cv.measureText(t).width};

const Deck={slides:[],els:[],i:-1,step:0,back:[],lock:-1e9,tok:0,busy:0,carry:{},printing:/[?&]print/.test(location.search),
 init(slides){
  this.slides=slides;this.strip=$('#strip');
  // fixed layers: the wall shared by two consecutive slides (under the strip) and the leaf shadow (over it). Neither pans.
  this.wallfx=document.createElement('div');this.wallfx.id='wallfx';this.strip.before(this.wallfx);
  slides.forEach(s=>{s.shade=/class="shade"/.test(s.html);if(s.shadeOp==null){const w=(s.html.match(/data-wall="(\w+)"/)||[])[1];s.shadeOp=/^(blue|red|bronce|navy|night)$/.test(w)?.6:1}});
  slides.forEach((s,i)=>{const e=document.createElement('section');e.className='slide '+(s.cls||'');e.style.left=i*W+'px';e.innerHTML=s.html;e.dataset.i=i;this.strip.append(e);this.els.push(e)});
  if(typeof Shade!=='undefined'){slides.forEach((s,k)=>{s.shadeIn=/class="shade" data-in/.test(s.html);s.shadeIn&&Shade.attach(this.els[k],k)});Shade.init($('#stage'))}
  $$('video',this.strip).forEach(v=>{v.preload='auto';v.playsInline=true});
  this.fit();addEventListener('resize',()=>this.fit());
  addEventListener('keydown',e=>this.key(e));
  $('#stage').addEventListener('click',e=>{if(e.target.closest('[data-go]')){this.jump(this.byId(e.target.closest('[data-go]').dataset.go))}else if(!e.target.closest('[data-ui]'))this.next()});
  addEventListener('message',e=>{const d=e.data||{};if(d.ng==='cmd')this[d.f]&&this[d.f](d.a);if(d.ng==='hi')this.tell()});
  addEventListener('hashchange',()=>{const n=this.fromHash();if(n!=null&&n!==this.i)this.go(n,{cut:true})});
  this.go(this.fromHash()??0,{cut:true});
  const st=+(new URLSearchParams(location.search).get('step')||0);for(let k=0;k<st;k++)this.advance(true);
 },
 fromHash(){const h=decodeURIComponent(location.hash.slice(1));if(!h)return null;const n=+h;return n?Math.min(this.slides.length,Math.max(1,n))-1:this.byId(h)},
 byId(id){const n=this.slides.findIndex(s=>s.id===id);return n<0?null:n},
 fit(){const z=Math.min(innerWidth/W,innerHeight/H);$('#stage').style.transform=`translate(${(innerWidth-W*z)/2}px,${(innerHeight-H*z)/2}px) scale(${z})`},
 key(e){
  if(e.ctrlKey||e.altKey||e.metaKey)return;const k=e.key;
  const f={ArrowRight:'next',ArrowDown:'next',PageDown:'next',' ':'next',Enter:'next',ArrowLeft:'prev',ArrowUp:'prev',PageUp:'prev',Home:'first',End:'last',f:'full',F:'full',g:'grid',G:'grid',t:'timeline',T:'timeline',p:'presenter',P:'presenter',Backspace:'goBack',Escape:'closeGrid',b:'black',B:'black','.':'black'}[k];
  if(f){e.preventDefault();this[f]()}
 },
 next(){if(this.gridOpen())return this.closeGrid();const t=performance.now();if(t-this.lock<400||this.busy)return;this.lock=t;const s=this.slides[this.i];if(this.step<(s.steps||0))return this.advance();if(s.extra)return this.goBack();const n=this.i+1;if(n<this.main())this.exit(n)},
 // exit hook: slide.out(el,nextSlide,dir) -> ms | Promise, runs before the cut/pan to the next slide (next() only, max 900 ms)
 exit(n){const s=this.slides[this.i],e=this.els[this.i];if(!s.out||this.printing)return this.go(n);
  const tok=this.tok;let r;e.classList.add('leaving');try{r=s.out(e,this.slides[n],1)}catch(x){console.error(x)}
  const ms=typeof r==='number'?Promise.resolve(r):r&&r.then?Promise.race([r,new Promise(f=>setTimeout(f,900))]):Promise.resolve(0);
  this.busy=1;ms.catch(()=>0).then(m=>new Promise(f=>setTimeout(f,Math.min(900,Math.max(0,+m||0))))).then(()=>{if(this.tok===tok){this.busy=0;this.go(n)}})},
 prev(){if(this.gridOpen())return this.closeGrid();const t=performance.now();if(t-this.lock<150)return;this.lock=t;if(this.slides[this.i].extra)return this.goBack();if(this.step)return this.go(this.i,{cut:true});if(this.i>0)this.go(this.i-1,{cut:true})},
 main(){const n=this.slides.findIndex(s=>s.extra);return n<0?this.slides.length:n},
 first(){this.go(0,{cut:true})},last(){this.go(this.main()-1,{cut:true})},
 jump(n){if(n==null)return;this.back.push(this.i);this.closeGrid();this.go(n,{cut:true})},
 goBack(){if(this.back.length)this.go(this.back.pop(),{cut:true})},
 timeline(){const n=this.byId('timeline');if(this.i!==n)this.jump(n)},
 black(){$('#black').classList.toggle('on')},
 full(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()},
 advance(quiet){this.step++;const e=this.els[this.i],s=this.slides[this.i];e.dataset.step=this.step;s.onStep&&s.onStep(e,this.step,quiet);this.tell()},
 // strategy = hard cut; campaign = the camera pans along the line
 go(n,o={}){
  if(n<0||n>=this.slides.length)return;const a=this.i,b=n,S=this.slides,from=S[a],to=S[b];
  this.tok++;this.busy=0;if(a>=0)this.leave(a);
  this.i=b;this.step=0;history.replaceState(null,'',location.pathname+location.search+'#'+(b+1));
  const pan=!o.cut&&!this.printing&&a>=0&&b===a+1&&from.pan&&to.pan&&!to.hard;
  // same wall on both sides of the pan: the wall stays put (fixed layer), only the rest moves
  const wk=i=>{const w=i>=0&&this.els[i].querySelector('[data-wall]');return w?w.dataset.wall:null},ka=wk(a),kb=wk(b);
  clearTimeout(this.tw);this.strip.classList.remove('fixwall');this.wallfx.style.visibility='';
  if(pan&&ka&&ka===kb){this.wallfx.style.backgroundImage=`url(assets/w_${kb}.jpg)`;this.strip.classList.add('fixwall');this.wallfx.style.visibility='visible';this.tw=setTimeout(()=>{this.strip.classList.remove('fixwall');this.wallfx.style.visibility=''},960)}
  typeof Shade!=='undefined'&&Shade.set(to.shade,to.shadeOp,to.shadeIn?b:-1,pan&&ka&&ka===kb);
  this.els.forEach((e,k)=>e.classList.toggle('near',Math.abs(k-b)<2||k===a));
  const el=this.els[b];delete el.dataset.step;el.classList.remove('live','play','leaving');this.from=a>=0?from:null;this.dir=a<0?0:b>a?1:-1;if(!this.printing)Anim.prep(el);
  this.strip.style.transition='none';
  if(pan){this.strip.style.transform=`translate3d(${-a*W}px,0,0)`;this.strip.offsetWidth;this.strip.style.transition='transform .85s cubic-bezier(.6,.02,.16,1)'}
  this.strip.style.transform=`translate3d(${-b*W}px,0,0)`;
  el.offsetWidth;el.classList.add('live');
  clearTimeout(this.tm);const start=()=>{el.classList.add('play');Anim.start(el);to.in&&to.in(el,this.from,pan);this.enter(b,pan)};
  pan?this.tm=setTimeout(start,to.early?80:620):start();
  if(pan)setTimeout(()=>{if(this.i===b)this.els[a].classList.remove('near')},950);
  this.tell()},
 enter(i,pan){const s=this.slides[i],e=this.els[i];s.enter&&s.enter(e,pan);
  $$('video[data-auto]',e).forEach(v=>{v.currentTime=0;v.muted=!v.hasAttribute('data-sound');v.play().catch(()=>{})})},
 leave(i){const s=this.slides[i],e=this.els[i];Anim.stop(e);s.leave&&s.leave(e);$$('video,audio',e).forEach(v=>v.pause())},
 // grid of every slide, for the questions
 gridOpen(){return $('#grid').classList.contains('on')},
 closeGrid(){$('#grid').classList.remove('on')},
 grid(){const g=$('#grid');if(g.classList.toggle('on')&&!g.dataset.ok){g.dataset.ok=1;
   const cell=(s,i)=>`<button data-ui data-n="${i}"><img loading="lazy" src="thumbs/${s.id}.jpg" alt=""><span>${s.extra?'':i+1+'. '}${s.t}</span></button>`;
   const m=this.main();g.innerHTML=`<div class="gr">${this.slides.slice(0,m).map(cell).join('')}</div><h2>Para las preguntas</h2><div class="gr">${this.slides.slice(m).map((s,i)=>cell(s,i+m)).join('')}</div>`;
   g.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');b?this.jump(+b.dataset.n):this.closeGrid()})}
  $$('#grid button').forEach(b=>b.classList.toggle('cur',+b.dataset.n===this.i))},
 // presenter window: postMessage works between file:// windows
 presenter(){this.pw=open('presentador.html','ng-presenter','width=1200,height=760');setTimeout(()=>this.tell(),600)},
 tell(){if(this.pw&&!this.pw.closed)this.pw.postMessage({ng:'state',i:this.i,step:this.step,total:this.main(),steps:this.slides[this.i].steps||0,list:this.slides.map(s=>({id:s.id,t:s.t,extra:!!s.extra}))},'*')},
};

// Radio: the medium's line becomes the sound wave while the piece plays; the sound travels from the LEFT edge to the right, one way only, until it leaves the frame.
// file:// blocks WebAudio analysis, so the envelope (100 Hz) is precomputed in env.js and the audio clock drives it.
const RX=900,RS=620,RV=420; // RS..RX = where the line rises; RV = speed of the sound front (px/s)
const flat=(k,y0,back)=>`M0 ${Y(k)} H${RS} C760 ${Y(k)} 760 ${y0} ${RX} ${y0} `+(back?`H1500 C1700 ${y0} 1700 ${Y(k)} ${W} ${Y(k)}`:'');
const ss=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
const Radio={
 wire(key,k,x0,y0){return {
  enter(e){const a=$('audio',e),p=$('.wave',e),env=ENV[key],v=$('video.bg',e),still=Deck.printing;
   if(v){v.currentTime=0;v.play().catch(()=>{})}
   a.currentTime=0;a.volume=.07;if(!still)a.play().catch(()=>{});
   const draw=()=>{const now=still?9:a.currentTime;a.volume=Math.min(1,.07+.93*ss((now-1)/1.6));
    const gate=still?1:a.ended?0:a.volume,y1=Y(k);let d=`M0 ${y1}`;
    for(let x=0;x<=W;x+=3){const r=ss((x-RS)/(RX-RS)),yb=y1+(y0-y1)*r,s=(now-x/RV)*100,i=Math.floor(s),f=s-i,E=i<0||i>=env.length-1?0:(env[i]+(env[i+1]-env[i])*f)/100;
     d+=`L${x} ${(yb+E*gate*96*r*Math.sin(x/26*6.2832-now*72.5)).toFixed(1)}`}
    p.setAttribute('d',d);if(!still)e._raf=requestAnimationFrame(draw)};
   cancelAnimationFrame(e._raf);draw()},
  leave(e){cancelAnimationFrame(e._raf);$('.wave',e).setAttribute('d',flat(k,y0,1))}}}};
