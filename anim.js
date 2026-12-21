// Animation helpers. Classic script (file://). Loaded after engine.js. See ANIM.md.
// Reveal / bar classes are pure CSS (style.css) and fire when the engine adds .play to the slide.
// This file: count-up numbers (.cu), the shared "sync" easing, timers that die with the slide, a small stagger helper.
const Anim={
 // ONE easing for bars, charts and numbers that must finish together. Same curve in CSS (--ease-sync) and here.
 EASE:[.33,1,.68,1],
 ease(u,P){const [x1,y1,x2,y2]=P||this.EASE;if(u<=0)return 0;if(u>=1)return 1;
  const bx=t=>3*(1-t)*(1-t)*t*x1+3*(1-t)*t*t*x2+t*t*t,by=t=>3*(1-t)*(1-t)*t*y1+3*(1-t)*t*t*y2+t*t*t;
  let t=u;for(let i=0;i<8;i++){const d=bx(t)-u,dx=3*(1-t)*(1-t)*x1+6*(1-t)*t*(x2-x1)+3*t*t*(1-x2);if(Math.abs(d)<1e-5||Math.abs(dx)<1e-6)break;t-=d/dx}
  return by(Math.min(1,Math.max(0,t)))},
 // "1.000.000.000", "6,11 kg", "$1.000", "83,9%" -> {pre,suf,dec,grp,val}. es-AR: "." thousands, "," decimals.
 parse(t){const m=t.match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/);if(!m)return null;const r=m[0];
  return {pre:t.slice(0,m.index),suf:t.slice(m.index+r.length),dec:r.includes(',')?r.split(',')[1].length:0,grp:r.includes('.'),val:parseFloat(r.replace(/\./g,'').replace(',','.'))}},
 fmt(c,v){let s=Math.abs(v).toFixed(c.dec),[i,f]=s.split('.');if(c.grp)i=i.replace(/\B(?=(\d{3})+(?!\d))/g,'.');return i+(f?','+f:'')},
 time(v,d){if(v==null||v==='')return d;v=String(v).trim();return /ms$/.test(v)?parseFloat(v):/s$/.test(v)?parseFloat(v)*1000:isFinite(v)?+v:d},
 // wraps the number of a .cu element in <span class="cu-i">. The span is exactly as wide as the FINAL number, from the first frame to the last:
 // nothing around it (%, $, kg, "millones") ever moves. While counting, digits that would be wider are tightened (letter-spacing) to fit.
 setup(el){if(el._cu)return el._cu;
  const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,c=null;
  while((n=tw.nextNode())){c=this.parse(n.nodeValue);if(c&&!isNaN(c.val))break;c=null}
  if(!c)return el._cu={none:1};
  const sp=document.createElement('span');sp.className='cu-i';sp.textContent=this.fmt(c,c.val);
  const par=n.parentNode;par.insertBefore(document.createTextNode(c.pre),n);par.insertBefore(sp,n);par.insertBefore(document.createTextNode(c.suf),n);par.removeChild(n);
  c.sp=sp;c.final=sp.textContent;c.n=c.final.length;
  return el._cu=c},
 // (re)measure the final width; called when the slide is prepared (the slide is laid out by then)
 measure(c){const sp=c.sp;sp.style.width='';sp.style.letterSpacing='';sp.textContent=c.final;
  c.w=sp.offsetWidth;c.ls=parseFloat(getComputedStyle(sp).letterSpacing)||0;if(c.w>0)sp.style.width=c.w+'px';else c.w=1e4},
 show(c,v){const sp=c.sp;sp.textContent=this.fmt(c,v);sp.style.letterSpacing='';const sw=sp.scrollWidth;if(sw>c.w+.5)sp.style.letterSpacing=(c.ls+(c.w-sw)/c.n)+'px'},
 // slide section element -> state bag (timers/raf), so nothing leaks across slides
 bag(e){return e._an||(e._an={tm:[],raf:[]})},
 // timer that is cancelled when the slide is left: Anim.at(slideEl, ms, fn)
 at(e,ms,fn){const b=this.bag(e),t=setTimeout(()=>{b.tm=b.tm.filter(x=>x!==t);fn()},ms);b.tm.push(t);return t},
 hop(){}, // removed in round 2: numbers never hop. Kept so old calls do nothing.
 // before the slide plays: every .cu shows 0
 prep(e){this.stop(e);for(const el of e.querySelectorAll('.cu')){const c=this.setup(el);if(!c.none){this.measure(c);this.show(c,0)}}},
 // slide starts playing: launch every .cu (unless data-manual). All clocks start on the first frame after .play, the same frame where the CSS transitions of the bars start.
 start(e){if(Deck.printing)return;const b=this.bag(e),id=requestAnimationFrame(t0=>{b.raf=b.raf.filter(x=>x!==id);for(const el of e.querySelectorAll('.cu:not([data-manual])'))this.countUp(el,e,t0)});b.raf.push(id)},
 // count one element. Timing, in order of priority: --sd / --st (inherited CSS vars, the SAME ones bars use) | data-delay, data-dur (ms) | --cu-d, --cu-t | 250 ms, 1400 ms
 countUp(el,e=el.closest('.slide'),t0){const c=this.setup(el);if(c.none)return;const b=this.bag(e),cs=getComputedStyle(el);
  const sd=cs.getPropertyValue('--sd'),st=cs.getPropertyValue('--st');
  const delay=this.time(sd,this.time(el.dataset.delay,this.time(cs.getPropertyValue('--cu-d'),250))),dur=this.time(st,this.time(el.dataset.dur,this.time(cs.getPropertyValue('--cu-t'),1400)));
  this.measure(c);this.show(c,0);
  if(!c.val)return;
  let id,ref=t0;const tick=t=>{if(ref==null)ref=t;const u=(t-ref-delay)/dur;
   if(u>=1){b.raf=b.raf.filter(x=>x!==id);c.sp.style.letterSpacing='';c.sp.textContent=c.final;return}
   if(u>0)this.show(c,c.val*this.ease(u));
   b.raf=b.raf.filter(x=>x!==id);id=requestAnimationFrame(tick);b.raf.push(id)};
  id=requestAnimationFrame(tick);b.raf.push(id)},
 // leaving a slide (or restarting it): cancel timers, leave numbers at their final value
 stop(e){const b=e._an;if(b){b.tm.forEach(clearTimeout);b.raf.forEach(cancelAnimationFrame);b.tm=[];b.raf=[]}
  for(const el of e.querySelectorAll('.cu')){const c=el._cu;if(c&&!c.none){c.sp.textContent=c.final;c.sp.style.letterSpacing=''}}},
 // sets --d on the children of root matching sel: base, base+step, ...  (seconds)
 stagger(root,sel,step=.12,base=0){[...root.querySelectorAll(sel)].forEach((x,i)=>x.style.setProperty('--d',(base+i*step).toFixed(3)+'s'))}
};
