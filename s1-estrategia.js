// Slides of the strategy half: portada ... mapa. Returns the array; helpers live in slides.js. Everything local is inside S1 (scripts share one global scope).
// adds a class and CSS variables to the first tag of an html string (keeps its own style)
if(!String.prototype.s1rv)Object.defineProperty(String.prototype,'s1rv',{value:function(cls,v=''){const m=this.match(/^<(\w+)([^>]*)>/);let a=m[2];a=/class="/.test(a)?a.replace('class="','class="'+cls+' '):' class="'+cls+'"'+a;if(v)a=a.replace('style="','style="'+v);return this.replace(m[0],'<'+m[1]+a+'>')}});
const S1=()=>{
 const RED='#C8102E',HOT='#E3182D';
 const ttl=(t,c=NAVY,x=96)=>p(t,x,96,c,'font-weight:700;letter-spacing:.01em;font-size:57px');   // small slide title, same place everywhere (+30% in round 2)
 const src=(t,c=NAVY)=>`<div class="lab s1-src" style="color:${c}">${t}</div>`;             // sources: same place on every slide, 15% smaller (25.5px)
 const grp=(h,cls='',st='')=>`<div class="a s1-z ${cls}" style="left:0;top:0;width:1920px;height:1080px;${st}">${h}</div>`;
 // number: sd = seconds when the count starts, dur = how long it counts. A bar with the same sd/dur (bx) ends on the same frame.
 const cu=(v,x,y,s,c,sd,st='',cls='',dur=1.5)=>{if(!cls)st=`--d:${Math.max(0,sd-.25).toFixed(2)}s;`+st,cls='r-rise';return `<div class="a num cu ${cls}" style="left:${x}px;top:${y}px;font-size:${s}px;color:${c};--sd:${sd}s;--st:${dur}s;${st}">${v}</div>`};
 const bx=(x,y,w,h,c,sd,dur=1.5,st='')=>`<div class="a bar-x" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c};--sd:${sd}s;--st:${dur}s;${st}"></div>`;
 const frx=(t,x,y,s,c,cls,st='')=>`<div class="a fr ${cls}" style="left:${x}px;top:${y}px;font-size:${s}px;color:${c};${st}">${t}</div>`;
 const fit=(t,fs,max)=>{const w=Math.max(...t.split('\n').map(l=>textW(l,fs)));return w>max?Math.floor(fs*max/w):fs};
 const lt=s=>s.split('').map(c=>`<span class="s1-c">${c}</span>`).join('');
 const cap=(t,d)=>`<div class="s1-cap r-rise o-fade" style="--d:${d}s">${t}</div>`;
 
 // ---- portada: NG band edge to edge + crest + hanging Serena tab (vectors, brand.js) + surnames ----
 const names='<div class="a bp-names">'+['Berazain','Filomeni','Webb'].map((n,i)=>`<span class="bp-nm" style="--d:${(2.25+i*.14).toFixed(2)}s">${n}</span>`).join('<i></i>')+'</div>';
 const portada={id:'portada',t:'Nobleza Gaucha Serena',cls:'bp bp-pt',html:wall('wall')+SHIN+Brand.cover({y:238,s:.52})+names,
  // the entrance waits for the intro (it fires 'ng:introdone'); without intro it plays at once
  in(e){let go=0;const rel=()=>{if(!go){go=1;Anim.at(e,320,()=>e.classList.remove('bp-hold'))}}; // 320 ms: let the intro's black fade first
   if(!Deck.printing&&document.body.dataset.intro==='play'){e.classList.add('bp-hold');
    const h=()=>{removeEventListener('ng:introdone',h);rel()};e._s1h=h;addEventListener('ng:introdone',h);
    const chk=()=>{if(document.body.dataset.intro!=='play')rel();else Anim.at(e,300,chk)};Anim.at(e,300,chk)}},
  leave(e){if(e._s1h)removeEventListener('ng:introdone',e._s1h);e._s1h=null;e.classList.remove('bp-hold')}};

 // ---- Problemas (two slides that read as one): 'nombre' = the list appears; 'nombre2' = the 5 grows and smashes the list ----
 const PB=['Cambió de nombre y no lo comunicó.','Su capital quedó en el nombre anterior: 1.107 opiniones.','El poleo no se comunica: 8 de 9 menciones son negativas.','La marca madre se asocia a lo fuerte y de campo.'];
 const PY=i=>250+i*118,L5=PY(4),GD=1500,GE=[.7,0,.18,1];
 const probHtml=first=>wall('night')+'<div class="spotl"></div>'+
  `<div class="a s1-all" style="left:0;top:0;width:1920px;height:1080px">`+
  `<div class="a s1-list" style="left:0;top:0;width:1920px;height:1080px"><div class="a s1-ttl s1-l" style="left:96px;top:84px;font-size:76px;font-weight:700;color:${CREAM};letter-spacing:.005em">${lt('Problemas')}</div>`+PB.map((t,i)=>`<div class="s1-pl s1-l" style="left:96px;top:${PY(i)}px">${lt(t)}</div>`).join('')+`</div>`+
  `<div class="a s1-five num cu"${first?'':' data-manual="1"'} style="left:786px;top:170px;font-size:560px;--sd:1.5s;--st:.9s">5</div>`+
  `<div class="a" style="left:0;top:770px;width:1920px;text-align:center"><span class="s1-phr">menciones de consumidores con el nombre nuevo.</span></div>`+
  `<svg class="ln s1-rsv" viewBox="0 0 1920 1080"><circle class="s1-ring" cx="0" cy="0" r="0" fill="none" stroke="${CREAM}" stroke-width="3" opacity="0"/></svg></div>`;
 // list state of the two big pieces: the 5 and its phrase sit on the last line at 58 px
 const pbState=e=>{const q=s=>e.querySelector(s),five=q('.s1-five'),phr=q('.s1-phr'),list=q('.s1-list');
  [five,phr].forEach(x=>{x.style.transform='';x.style.transition='none'});
  const s5=58/560,sp=58/(+getComputedStyle(phr).fontSize.slice(0,-2));
  const f0={l:five.offsetLeft,t:five.offsetTop,w:five.offsetWidth,h:five.offsetHeight},wr=phr.offsetParent,p0={l:phr.offsetLeft+wr.offsetLeft,t:phr.offsetTop+wr.offsetTop,w:phr.offsetWidth,h:phr.offsetHeight};
  const w5=f0.w*s5,t5=[96-f0.l,L5-f0.t],px=96+w5+16,tp=[px-p0.l,L5-p0.t];
  return {five,phr,list,s5,sp,f0,p0,t5,tp,i5:`translate(${t5[0]}px,${t5[1]}px) scale(${s5})`,ip:`translate(${tp[0]}px,${tp[1]}px) scale(${sp})`}};
 const pbReset=e=>{(e._s1a||[]).forEach(a=>a.cancel());e._s1a=[];const f=e.querySelector('.s1-five'),p=e.querySelector('.s1-phr'),l=e.querySelector('.s1-list'),al=e.querySelector('.s1-all');
  [f,p].forEach(x=>{x.style.transform=x.style.opacity=x.style.color=x.style.transition=''});l.style.visibility='';al.style.transform='';
  e.querySelectorAll('.s1-c').forEach(c=>{c.style.transform='';c.style.visibility=''});const r=e.querySelector('.s1-ring');r.setAttribute('opacity',0);r.setAttribute('r',0)};
 // the smash: the 5 (and its phrase) grow; the edges of their boxes are walls that shove every letter they touch; shoved letters knock others;
 // when the 5 lands, a shock wave clears what is left
 const smash=(e,S)=>{
  const {five,phr,list}=S,al=e.querySelector('.s1-all'),ring=e.querySelector('.s1-ring'),sr=e.getBoundingClientRect(),z=sr.width/1920,rnd=(a,b)=>a+Math.random()*(b-a),A=e._s1a;
  const bg=Anim.bag(e);
  A.push(five.animate([{color:CREAM},{color:HOT}],{duration:3000,easing:'cubic-bezier(.45,0,.9,.55)',fill:'forwards'}));
  const L=[...e.querySelectorAll('.s1-c')].filter(c=>c.textContent.trim()).map(el=>{const r=el.getBoundingClientRect();
   return {el,x:(r.left+r.width/2-sr.left)/z,y:(r.top+r.height/2-sr.top)/z,hw:r.width/z/2,hh:r.height/z*.33,ox:0,oy:0,vx:0,vy:0,r:0,w:0,go:0,gone:0}});
  const boxes=u=>{const e1=Anim.ease(u,GE),s=S.s5+(1-S.s5)*e1,s2=S.sp+(1-S.sp)*e1,tx=S.t5[0]*(1-e1),ty=S.t5[1]*(1-e1),px=S.tp[0]*(1-e1),py=S.tp[1]*(1-e1);
   five.style.transform=`translate(${tx}px,${ty}px) scale(${s})`;phr.style.transform=`translate(${px}px,${py}px) scale(${s2})`;
   const f=S.f0,p=S.p0,w=f.w*s,h=f.h*s;
   return [{l:f.l+tx+w*.07,r:f.l+tx+w*.93,t:f.t+ty+h*.17,b:f.t+ty+h*.86},{l:p.l+px,r:p.l+px+p.w*s2,t:p.t+py+p.h*s2*.18,b:p.t+py+p.h*s2*.86}]};
  const cx=S.f0.l+S.f0.w/2,cy=S.f0.t+S.f0.h*.52;let pb=boxes(0),shock=-1,shake=0,last=performance.now();const t0=last;
  const kick=(c,vx,vy)=>{c.go=1;c.vx=vx;c.vy=vy;c.w=rnd(300,1000)*(Math.random()<.5?-1:1);shake=Math.min(8,shake+.9)};
  const tick=t=>{const el=t-t0,dt=Math.max(.001,Math.min(.034,(t-last)/1000));last=t;
   const u=Math.min(1,el/GD),nb=boxes(u);
   // edge speeds (px/s): how hard each wall of each box is moving
   const ev=nb.map((b,i)=>({l:(b.l-pb[i].l)/dt,r:(b.r-pb[i].r)/dt,t:(b.t-pb[i].t)/dt,b:(b.b-pb[i].b)/dt}));pb=nb;
   if(shock<0&&u>=.97)shock=el;
   let live=0;
   for(const c of L){if(c.gone)continue;
    if(!c.go){
     for(let i=0;i<2;i++){const b=nb[i];if(c.x<b.l-c.hw||c.x>b.r+c.hw||c.y<b.t-c.hh||c.y>b.b+c.hh)continue;
      const dl=c.x-(b.l-c.hw),dr=b.r+c.hw-c.x,dtp=c.y-(b.t-c.hh),db=b.b+c.hh-c.y,m=Math.min(dl,dr,dtp,db),v=ev[i];
      let vx=0,vy=0;if(m===dl)vx=-(380+Math.max(0,-v.l)*.9);else if(m===dr)vx=380+Math.max(0,v.r)*.9;else if(m===dtp)vy=-(380+Math.max(0,-v.t)*.9);else vy=380+Math.max(0,v.b)*.9;
      kick(c,vx+rnd(-140,140)+(m===dtp||m===db?rnd(-260,260):0),vy+rnd(-140,140)+(m===dl||m===dr?rnd(-260,260)-120:0));break}
     if(!c.go&&shock>=0){const d=Math.hypot(c.x-cx,c.y-cy);if(d<=(el-shock)/1000*3000+60){const k=d||1;kick(c,(c.x-cx)/k*rnd(900,1500),(c.y-cy)/k*rnd(900,1500)-300)}}
     if(!c.go){live=1;continue}}
    c.vy+=2100*dt;c.ox+=c.vx*dt;c.oy+=c.vy*dt;c.r+=c.w*dt;
    c.el.style.transform=`translate3d(${c.ox.toFixed(1)}px,${c.oy.toFixed(1)}px,0) rotate(${c.r.toFixed(1)}deg)`;
    const X=c.x+c.ox,Y=c.y+c.oy;if(X<-300||X>2220||Y<-300||Y>1400||el>6500){c.gone=1;c.el.style.visibility='hidden'}else live=1;
    // chain reaction: a fast letter knocks the ones it runs into
    const sp2=c.vx*c.vx+c.vy*c.vy;if(sp2>420*420)for(const o of L){if(o.go||o.gone)continue;const dx=o.x-X,dy=o.y-Y;if(dx*dx+dy*dy<30*30){kick(o,c.vx*.7+rnd(-160,160),c.vy*.7+rnd(-160,160)-100);c.vx*=.82;c.vy*=.82}}}
   // shock ring + shake
   if(shock>=0){const rr=(el-shock)/1000*3000;ring.setAttribute('cx',cx);ring.setAttribute('cy',cy);ring.setAttribute('r',rr.toFixed(0));ring.setAttribute('opacity',Math.max(0,.55*(1-rr/2300)).toFixed(2))}
   shake*=.88;al.style.transform=shake>.2?`translate3d(${rnd(-shake,shake).toFixed(1)}px,${rnd(-shake,shake).toFixed(1)}px,0)`:'';
   if(u>=1){five.style.transform='none';phr.style.transform='none'}
   if(live||u<1){const id=requestAnimationFrame(tick);bg.raf.push(id)}else{list.style.visibility='hidden';al.style.transform='';ring.setAttribute('opacity',0)}};
  bg.raf.push(requestAnimationFrame(tick))};
 const probl={id:'nombre',t:'Problemas',html:probHtml(1),
  in(e){pbReset(e);const S=pbState(e),all=s=>[...e.querySelectorAll(s)];const {five,phr,list}=S;list.style.visibility='visible';five.style.transform=S.i5;phr.style.transform=S.ip;
   if(Deck.printing){five.style.opacity=phr.style.opacity=1;five.style.color=CREAM;return}
   five.style.color=CREAM;five.style.opacity=phr.style.opacity=0;
   [e.querySelector('.s1-ttl'),...all('.s1-pl')].forEach((l,i)=>e._s1a.push(l.animate([{opacity:0,transform:'translateX(-120px)'},{opacity:1,transform:'none'}],{duration:700,delay:i?300+(i-1)*280:0,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})));
   Anim.at(e,1450,()=>{five.style.transition=phr.style.transition='opacity .5s';five.style.opacity=phr.style.opacity=1})},
  leave:e=>pbReset(e)};
 const probl2={id:'nombre2',t:'Problemas: el 5',html:probHtml(0),
  in(e){pbReset(e);const S=pbState(e);
   if(Deck.printing){S.five.style.color=HOT;S.list.style.visibility='hidden';return}
   Anim.stop(e);const {five,phr,list}=S;list.style.visibility='visible';five.style.transform=S.i5;phr.style.transform=S.ip;five.style.opacity=phr.style.opacity=1;five.style.color=CREAM;
   Anim.at(e,550,()=>smash(e,S))},
  leave:e=>pbReset(e)};

 // ---- Contexto 1: mercado de la yerba. Exit: the whole slide drifts left, the mate photo leaves faster, and the navy wall of the next slide slides in from the right ----
 const yerba={id:'yerba',t:'Mercado de la yerba',html:`<div class="a s1-yg">`+wall('wall')+
  ttl('Mercado de la yerba',NAVY,908).s1rv('r-wipe')+
  cu('6,4 kg',894,160,230,NAVY,.7)+p('de yerba por habitante por año\ntomamos en Argentina.',908,420).s1rv('r-slide','--d:.6s;')+
  `<div class="a bar-x" style="left:908px;top:590px;width:916px;height:4px;background:${NAVY};--d:.9s"></div>`+
  cu('266,8',900,630,112,NAVY,1.3)+p('millones de kilos salieron de\nmolinos al mercado interno\nen 2025, un 3,1% más que\nen 2024.',908,760,NAVY,'font-size:32px').s1rv('r-rise','--d:1.2s;')+
  cu('22%',1390,630,112,NAVY,1.5)+p('del mercado son yerbas\ncompuestas. Duplicaron su\nparte en quince años.',1396,760,NAVY,'font-size:32px').s1rv('r-rise','--d:1.4s;')+
  src('INYM, 2025 · Infonegocios, 2025')+`</div>`+SH+
  `<div class="a s1-mate r-wipe" style="left:0;top:0;width:800px;height:1080px;--d:.1s;--t:1s"><div style="background:url(${A}mate_mano.jpg) 50% 45%/cover"></div></div>`+
  `<div class="a s1-sheet"></div>`,
  out:()=>900};

 // ---- Contexto 2: Nobleza Gaucha (survey, >35 subsample). Own background (navy) so the yerba -> estudio change reads ----
 const estudio={id:'estudio',t:'Nobleza Gaucha',html:wall('navy')+
  grp(ttl('Nobleza Gaucha',CREAM).s1rv('r-wipe','--d:.05s;'))+
  [['83,4%','la conoce cuando se la nombran',83.4,CREAM],['28,5%','la nombra sin ayuda',28.5,CREAM],['7,9%','la toma',7.9,HOT]].map(([v,t,n,c],i)=>{const y=190+i*262,d=.15+i*.3,sd=+(d+.3).toFixed(2);
   return grp(cu(v,88,y,190,c,sd)+p(t,668,y+122,CREAM),'r-wipe',`--d:${d}s;--t:.9s`)+bx(96,y+222,n*17.28,22,c,sd)}).join('')+
  src('Encuesta propia, 346 casos; datos de los 151 mayores de 35',CREAM)};

 // ---- Consumo de yerbas compuestas (mayores de 35) ----
 const cols=[[96,'96%','24 de 25',96,'probó alguna vez\nuna yerba compuesta',NAVY],[716,'4%','1 de 25',4,'la consume\nhabitualmente',NAVY],[1336,'0%<span style="font-size:.4em;vertical-align:top;position:relative;top:.12em;letter-spacing:0">*</span>','0 de 25',0,'la tiene como\nmarca principal',RED]];
 const mercado={id:'mercado',t:'Consumo de yerbas compuestas',html:wall('wall')+SH+
  grp(ttl('Consumo de yerbas compuestas').s1rv('r-wipe','--d:.05s;')+p('Mayores de 35 años.',96,176,NAVY,'font-size:36px').s1rv('r-fade','--d:.3s;')+
  cols.map(([x,v,n,pc,t,c],i)=>{const d=.3+i*.3,sd=+(d+.3).toFixed(2);return cu(v,x-10,290,250,c,sd,`--d:${d}s;`,'r-rise')
   +`<div class="a r-fade" style="left:${x}px;top:620px;width:488px;height:22px;border-bottom:3px solid ${c};opacity:.35;--d:${d}s"></div>`+bx(x,620,Math.max(pc*4.88,0),22,c,sd,1.4)+
   p(t,x,690,NAVY).s1rv(`r-rise`,`--d:${d+.2}s;`)+lab(n,x,840,c).replace('class="lab"','class="lab r-fade"').replace('style="',`style="--d:${d+.5}s;`)}).join('')+
  p('*Ninguno de los 25 encuestados mayores de 35 tiene una yerba compuesta como marca principal.',96,904,NAVY,'font-size:30px').s1rv('r-fade','--d:1.6s;')+
  src('Encuesta de consumo de yerba mate, mayores de 35 años, 2026'))};

 // ---- Brief: white half stays (same wall as the divider), the navy half wipes in left to right, then its content ----
 const OBJ_M='Alcanzar un 3% de participación de Nobleza Gaucha Serena en el segmento de yerbas compuestas entre los consumidores de 35 a 55 años, en los 12 meses posteriores al lanzamiento de la campaña.';
 const OBJ_C='Posicionar a Nobleza Gaucha Serena como la yerba con poleo de Nobleza Gaucha en el 10% de los consumidores de yerbas compuestas de 35 a 55 años, en un plazo de 3 meses, del 1 de marzo al 31 de mayo de 2027.';
 const objetivos={id:'objetivos',t:'Objetivos',html:wall('wall')+SH+
  grp(ttl('Objetivos').s1rv('r-fade','--d:.1s;')+
   frx('Objetivo de Marketing',88,236,fit('Objetivo de Marketing',60,800),NAVY,'r-rise','--d:.3s;')+
   cu('3%',78,330,330,NAVY,.55)+p(OBJ_M,96,700,NAVY,'width:790px;font-size:36px;line-height:1.28').s1rv('r-rise','--d:.55s;'))+
  `<div class="a r-wipe" style="left:960px;top:0;width:960px;height:1080px;background:${wbg('navy',960)};--d:1s;--t:.9s"></div>`+
  grp(frx('Objetivo de Comunicación',1048,236,fit('Objetivo de Comunicación',60,800),CREAM,'r-rise','--d:2s;')+
   cu('10%',1048,330,330,CREAM,2.2)+p(OBJ_C,1056,700,CREAM,'width:790px;font-size:36px;line-height:1.28').s1rv('r-rise','--d:2.3s;'))};

 // ---- Target: 4 characters, panels open left to right; the last one expands on exit ----
 const TG4=[['t_ferreteria',-221,0,720,'Hombres y mujeres\nde 35 a 55 años.\nConocen la marca\ndesde siempre.'],['t_oficina',-112,-226,900,'Viven en la provincia\nde Buenos Aires, CABA,\nCórdoba, Santa Fe\ny La Pampa.'],['t_cocina',-96,0,720,'Trabajan en relación\nde dependencia o tienen\nuna pyme. Con familia,\ny la casa como centro.'],['t_taller',-170,0,720,'Nivel socioeconómico\nC2 y C3. Cuidan la\nduración y el\nprecio-calidad.']];
 const panel=(f,ox,oy,w,i,extra,inner)=>`<div class="a s1-pn r-wipe ${extra}" style="${extra.includes('s1-last')||extra.includes('s1-end')?'':`left:${i*480}px;width:480px;`}--d:${.2+i*.45}s;--t:.9s"><div class="a s1-pi" style="${extra.includes('s1-last')||extra.includes('s1-end')?'':`left:${ox}px;`}top:${oy}px;width:${w}px;height:${w*1.5}px;background:url(${A}${f}.jpg) 0 0/100% 100%"></div>${inner||''}</div>`;
 const target={id:'target',t:'Target',html:wall('navy')+
  TG4.map(([f,ox,oy,w,t],i)=>panel(f,ox,oy,w,i,i===3?'s1-last':'o-fade',`<div class="a s1-dk"></div>${cap(t,.8+i*.45)}`)).join('')+
  `<div class="a s1-z o-fade" style="left:0;top:0;width:1920px;height:260px;background:linear-gradient(rgba(6,14,30,.62),rgba(6,14,30,.34) 55%,rgba(6,14,30,0))">${ttl('Target',CREAM).replace('font-weight:700','font-weight:700;text-shadow:0 2px 16px rgba(0,0,0,.7)').s1rv('r-fade','--d:.1s;')}</div>`,
  out:()=>880};

 // ==== TEXTS (one place). The board image (assets/board_campana.webp) repeats INS_TARGET and CONECTOR; label may become 'Punto de vista de marca' / 'Creencia de marca'. ====
 const INS_TARGET='A esta altura\nde su vida, entienden\nque a veces no dar\nuna pelea es mejor\nque ganarla';   // slide 'insight' (Sere, 21/12): \n = line break, no final dot (the red dot is added)
 const LABEL_POSTURA='Postura de marca';                                                                    // label above CONECTOR (slide 'insight' and notes)
 const CONECTOR='Elegir no pelear también es tener carácter.';                                                  // brand-stance line under the insight
 // ---- Insight: title / insight / brand stance. The target photo panel closes on the left, a new quadrant brings title, phrase and stance ----
 const IX=816,insFs=Math.min(112,fit(INS_TARGET,112,1040));
 const BL_T='Toman mate\ntodo el día y\nquieren poder\nbajar un cambio\nsin dejarlo',blFs=Math.min(120,fit(BL_T,120,1040));
 const blandas={id:'blandas',t:'Target: el mate',html:wall('navy')+
  `<div class="a r-wipe" style="left:720px;top:0;width:1200px;height:1080px;background:${wbg('wall',720)};--d:.2s;--t:1s"></div>`+
  p('Target',IX,96,NAVY,'font-weight:700;letter-spacing:.01em;font-size:57px').s1rv('r-fade','--d:1.2s;')+
  frx(BL_T+'<span style="color:#C8102E">.</span>',IX,230,blFs,NAVY,'r-wipe','--d:1.3s;--t:1.3s;')+SH+
  panel('t_taller',0,0,720,3,'s1-end s1-endi',''),
  in(e,prev){const n=e.querySelector('.s1-end'),c=!Deck.printing&&prev&&prev.id==='target'&&Deck.dir===1;n.classList.toggle('r-wipe',!c)},
  leave(e){e.querySelector('.s1-end').classList.add('r-wipe')}};
 const insight={id:'insight',t:'Insight',html:wall('navy')+
  `<div class="a r-wipe ins-bg" style="left:720px;top:0;width:1200px;height:1080px;background:${wbg('wall',720)};--d:.2s;--t:1s"></div>`+
  p('Insight',IX,96,NAVY,'font-weight:700;letter-spacing:.01em;font-size:57px').s1rv('r-fade','--d:1.2s;')+
  frx(INS_TARGET+'<span style="color:#C8102E">.</span>',IX,200,insFs,NAVY,'r-wipe','--d:1.3s;--t:1.3s;')+
  `<div class="a bar-x" style="left:${IX}px;top:800px;width:120px;height:10px;background:${RED};--d:3s"></div>`+
  p(CONECTOR,IX,846,NAVY,'font-weight:600;font-size:48px;white-space:nowrap').s1rv('r-wipe','--d:3.2s;--t:1s;')+SH+
  panel('t_taller',0,0,720,3,'s1-end s1-endi',''),
  in(e,prev){const c=!Deck.printing&&prev&&prev.id==='blandas'&&Deck.dir===1;e.querySelector('.s1-end').classList.toggle('r-wipe',!c);e.querySelector('.ins-bg').classList.toggle('r-wipe',!c)},
  leave(e){e.querySelector('.s1-end').classList.add('r-wipe');e.querySelector('.ins-bg').classList.add('r-wipe')}};


 // ---- Propuesta única + reason why (Sere, 21/12): same quadrant as 'insight' (the taller panel stays); the 70/30 is a bar that ends with its numbers ----
 const PUC='La yerba con poleo de\nNobleza Gaucha, para\nbajar un cambio sin\nperder el ritual del mate';
 const RW='Porque es 70% yerba mate y 30% poleo.';
 const pucFs=Math.min(88,fit(PUC,88,1040)),BW=1040,W70=Math.round(BW*.7),G=8;
 const puc={id:'puc',t:'Propuesta única y reason why',html:wall('navy')+
  `<div class="a r-wipe ins-bg" style="left:720px;top:0;width:1200px;height:1080px;background:${wbg('wall',720)};--d:.2s;--t:1s"></div>`+
  p('Propuesta única a comunicar',IX,96,NAVY,'font-weight:700;letter-spacing:.01em;font-size:57px').s1rv('r-fade','--d:.5s;')+
  frx(PUC+'<span style="color:#C8102E">.</span>',IX,192,pucFs,NAVY,'r-wipe','--d:.7s;--t:1.3s;')+
  `<div class="a bar-x" style="left:${IX}px;top:586px;width:120px;height:10px;background:${RED};--d:2.2s"></div>`+
  p('Reason why',IX,626,NAVY,'font-weight:700;letter-spacing:.01em;font-size:57px').s1rv('r-fade','--d:2.4s;')+
  p(RW,IX,708,NAVY,'font-weight:600;font-size:44px;white-space:nowrap').s1rv('r-wipe','--d:2.6s;--t:1s;')+
  cu('70%',IX,790,100,NAVY,3.2)+cu('30%',IX+W70+G,790,100,RED,3.2)+
  bx(IX,910,W70,64,NAVY,3.2)+bx(IX+W70+G,910,BW-W70-G,64,RED,3.2)+
  p('yerba mate',IX,990,NAVY,'font-size:32px').s1rv('r-rise','--d:4.4s;')+p('poleo',IX+W70+G,990,NAVY,'font-size:32px').s1rv('r-rise','--d:4.5s;')+SH+
  panel('t_taller',0,0,720,3,'s1-end s1-endi',''),
  in(e,prev){const c=!Deck.printing&&prev&&prev.id==='insight'&&Deck.dir===1;e.querySelector('.s1-end').classList.toggle('r-wipe',!c);e.querySelector('.ins-bg').classList.toggle('r-wipe',!c)},
  leave(e){e.querySelector('.s1-end').classList.add('r-wipe');e.querySelector('.ins-bg').classList.add('r-wipe')}};

 // ---- Concepto ----
 const claim={id:'claim',t:'Elegí tus batallas',html:full('c_gate.jpg')+p('Concepto',0,150,CREAM,'width:1920px;text-align:center;font-weight:700;letter-spacing:.01em;font-size:46px;text-shadow:0 2px 14px rgba(8,20,45,.45)').s1rv('r-fade','--d:.2s;')+`<div class="paint fr r-wipe" style="--d:.35s;--t:1.3s;background-image:url(${A}c_gate_cream.jpg);font-size:350px;line-height:.95;letter-spacing:-.035em;text-align:center;padding-top:215px">Elegí tus\nbatallas<span style="background:#C8102E;-webkit-background-clip:text;background-clip:text;padding-right:.08em;margin-right:-.08em">.</span></div>`};

 // ---- Mapa: three equal walls that open left to right (a cream wall underneath), each with its content AFTER its wall. Names come from M (engine.js). ----
 // keep the child order panel, month, name, list per stage: s2-campana.js (lanzamiento) clones these children
 const ST=[[0,'blue',CREAM,'Lanzamiento','Marzo',0],[640,'bronce',NAVY,'Conversación','Abril',1],[1280,'red',CREAM,'Conversión','Mayo',2]];
 const wrap=n=>n.length>16?n.replace(' ','\n'):n,STFS=Math.min(...ST.map(s=>fit(s[3],130,560)));   // one size for the three stage names
 const mapa={id:'mapa',t:'Las tres etapas',cls:'s1-mapa',shadeOp:.55,html:ST.map(([x,c,ink,n,m,s],i)=>{const d=i*.65,l=M.filter(q=>q.s===s).map(q=>wrap(q.n));
  return `<div class="a r-wipe" style="left:${x}px;top:0;width:640px;height:1080px;background:${wbg(c,x)};--d:${d}s;--t:.95s"></div>`+
   p(m,x+44,84,ink,'font-size:64px').s1rv(`r-rise`,`--d:${d+.85}s;`)+
   frx(n,x+40,176,STFS,ink,'r-rise',`--d:${d+.95}s;`)+
   `<div class="a s1-ml r-rise" style="left:${x+44}px;top:400px;color:${ink};--d:${d+1.1}s">${l.map(t=>`<div>${t}</div>`).join('')}</div>`}).join('')+SH};


 return [portada,section('contexto','Contexto'),yerba,estudio,probl,probl2,mercado,section('brief','Brief'),objetivos,target,blandas,insight,puc,claim,mapa];
};
