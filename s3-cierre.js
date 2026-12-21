// Closing slides: section Medios, timeline (flow of media), pie of the investment, per-medium bands, section Recap, recap, cierre.
// Everything local lives inside S3 (scripts share one global scope). Helpers come from slides.js / engine.js.
const S3=()=>{
 const SRC=t=>`<div class="lab s3-src">${t}</div>`;                                  // sources: same place as s1-src (right 96, top 986), 25.5 px
 const ttl=(t,c=NAVY)=>p(t,96,96,c,'font-weight:700;letter-spacing:.01em;font-size:57px');            // small slide title, same place as the other files
 const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
 const f1=v=>String(v).replace('.',',');
 const STAGE=['Lanzamiento','Conversación','Conversión'];

 // ---------- timeline: a flow of media (one line per medium, finite, ending in May) ----------
 // days counted from 1 mar = 0; 1 jun = 92. Data: CONTENIDO-20-12 item 8 (flight per medium). Kit de tregua stays on air through May.
 const AX0=560,AXW=1040,DAYS=92,DX=AXW/DAYS,XD=d=>AX0+d*DX;
 const FLOW=[
  ['Spots de TV','garage',0,[[0,91]],'1 mar – 30 may'],
  ['Spots de radio','aumento',0,[[0,92]],'1 mar – 31 may'],
  ['PNT de radio','complicado',0,[[0,87]],'1 mar – 26 may'],
  ['Vía pública','ruta',0,[[0,31],[31,92]],'1 mar – 31 may'],
  ['Redes orgánicas','debate',0,[[0,92]],'1 mar – 31 may'],
  ['Redes pautadas','banners',1,[[0,31],[31,61],[61,92]],'1 mar – 31 may'],
  ['PNT Streaming','tribunal',1,[[31,92]],'1 abr – 31 may'],
  ['Kit de tregua','kit',1,[[31,92]],'1 abr – 31 may'],
  ['PNT de TV','pnttv',1,[[44,44]],'14 abr'],
  ['Activación y BTL','concurso',2,[[31,76],[78,92]],'1 abr – 31 may'],
  ['Packaging edición limitada','edicion',2,[[61,92]],'1 may – 31 may']];
 const RY=k=>262+k*66,TL=12; // every line has the same thickness
 const MON=[['Marzo',0,31],['Abril',31,61],['Mayo',61,92]];
 const timeline=()=>{
  let h=wall('wall')+SH;
  h+=MON.map(([n,a],i)=>fr(n,XD(a)+22,64,66,NAVY,`--d:${.3+i*.35}s`).s3rv('r-rise o-fade')).join('');
  h+=MON.map(([n,a],i)=>`<div class="lab s3-st r-rise o-fade" style="left:${XD(a)+24}px;top:150px;color:${i===1?'#8C6F3E':mix(C[i],'#143059',.2)};--d:${.55+i*.35}s">${STAGE[i]}</div>`).join('');
  h+=`<div class="a s3-tend r-fade o-fade" style="left:${XD(DAYS)-2}px;top:190px;--d:2.9s"></div><div class="lab s3-endl r-fade o-fade" style="left:${XD(DAYS)+14}px;top:196px;--d:2.9s">31 may</div>`;
  FLOW.forEach(([n,go,s,segs,d],k)=>{const y=RY(k),c=C[s],t0=.55+k*.17;
   h+=`<button class="lab s3-nm r-slide o-fade" data-ui data-go="${go}" style="left:96px;top:${y-17}px;--d:${(t0-.15).toFixed(2)}s">${n}</button>`;
   segs.forEach(([a,b],j)=>{const th=TL;
    if(a===b)h+=`<div class="a r-scale o-fade" style="left:${XD(a+.5)-TL}px;top:${y-TL}px;width:${TL*2}px;height:${TL*2}px;border-radius:50%;background:${c};--d:${t0.toFixed(2)}s"></div>`;
    else h+=`<div class="a bar-x o-fade" style="left:${XD(a)}px;top:${y-th/2}px;width:${XD(b)-XD(a)}px;height:${th}px;border-radius:${th/2}px;background:${c};--d:${(t0+j*.18).toFixed(2)}s;--t:${(.5+(b-a)/DAYS*1.4).toFixed(2)}s"></div>`;
     if(a!==b){const d0=t0+j*.18,d1=d0+.5+(b-a)/DAYS*1.4,cap=(x,dl)=>`<div class="a r-fade o-fade" style="left:${x-2}px;top:${y-16}px;width:4px;height:32px;border-radius:2px;background:${c};--d:${dl.toFixed(2)}s;--t:.25s"></div>`;
      const jn=(u,v)=>Math.abs(u-v)<1.5;if(!segs.some(([p,q],k)=>k!==j&&jn(q,a)))h+=cap(XD(a),d0);if(!segs.some(([p,q],k)=>k!==j&&jn(p,b)))h+=cap(XD(b),d1-.1)}});
   h+=`<div class="lab s3-dt r-fade o-fade" style="left:1648px;top:${y-12}px;--d:${(t0+1.1).toFixed(2)}s">${d}</div>`});
  h+=SRC('Plan de medios, pautas diarias.');
  return h};

 // ---------- investment by medium: pie -> bands ----------
 // Each slice = one medium. Its colour = the stage in which most of its net spend falls (monthly split, CONTENIDO item 8):
 // TV abierta 141,3 / 105,4 / 37,9; Cable 34,4 / 11,0 / 14,7; Radio 57,7 / 20,0 / 19,9; Vía pública 42,8 / 13,0 / 13,0 (all peak in march: Lanzamiento, blue);
 // Internet 29,0 / 48,0 / 27,0 and Streaming 0 / 4,5 / 1,8 (peak in april: Conversación, bronze); BTL 0 / 4,8 / 34,4 (peak in may: Conversión, red).
 const bz=C[0],br=C[1],rd=C[2];
 const SL=[ // name, % of net, stage, colour (shade of the stage), photo, photo x
  ['TV abierta',43.1,0,bz,A+'still_garage.jpg','50%'],
  ['Internet',15.7,1,br,A+'phone.webp','50%'],
  ['Radio',14.8,0,mix(bz,'#ffffff',.38),A+'radio_almacen.jpg','76%'],
  ['Vía pública',10.4,0,mix(bz,NAVY,.38),A+'refugio.jpg','50%'],
  ['TV cable',9.1,0,mix(bz,'#ffffff',.62),A+'pnt_tv.jpg','23%'],
  ['BTL',5.9,2,rd,A+'busto.jpg','50%'],
  ['Streaming',1,1,mix(br,'#ffffff',.5),A+'tribunal.jpg','50%']];
 const PCX=1330,PCY=612,PR=360,GAP=.25,K=16,BX=96,BY=330,BH=470,BW=17.28;
 let cum=0;const GEO=SL.map(([n,v],i)=>{
  const a0=(cum+GAP/2)/100*Math.PI*2-Math.PI/2,a1=(cum+v-GAP/2)/100*Math.PI*2-Math.PI/2;
  const wp=[[PCX,PCY],...range(K).map(j=>{const a=a0+(a1-a0)*j/(K-1);return [PCX+PR*Math.cos(a),PCY+PR*Math.sin(a)]})];
  const x=BX+cum*BW,w=v*BW-(i===SL.length-1?0:4),yb=BY+BH,yt=BY;
  const rp=[[x,yb],[x,(yt+yb)/2],[x,yt],...range(11).map(j=>[x+w*(j+1)/12,yt]),[x+w,yt],[x+w,(yt+yb)/2],[x+w,yb]];
  const poly=a=>'polygon('+a.map(q=>q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px').join(',')+')';
  const g={x,w,off:cum+GAP/2,len:v-GAP,wedge:poly(wp),rect:poly(rp)};cum+=v;return g});
 // one global easing for the whole pie: accelerates through the first slice, constant speed through the middle, only the last slice decelerates; each slice starts when the previous one ends
 const PS=44,PT0=.5;let pt=PT0;const PTM=SL.map(([n,v],i)=>{const k=(i===0||i===SL.length-1)?2:1,d=k*(v-GAP)/PS,o={s:pt,d,e:i===0?'cubic-bezier(.3333,0,.6667,.3333)':i===SL.length-1?'cubic-bezier(.3333,.6667,.6667,1)':'linear'};pt+=d;return o});
 const PEND=pt;
 // legend (left), grouped by stage
 let ly=336;const LEG=[];[0,1,2].forEach(s=>{LEG.push(['h',s,ly]);ly+=52;SL.forEach((m,i)=>{if(m[2]===s){LEG.push(['r',i,ly]);ly+=60}});ly+=24});
 const legend=LEG.map(([k,i,y])=>{
  if(k==='h')return `<div class="lab s3-lh r-slide o-fade" style="left:96px;top:${y}px;color:${s3ink(i)};--d:${PTM[SL.findIndex(q=>q[2]===i)].s.toFixed(2)}s">${STAGE[i]}</div>`;
  const m=SL[i],d=PTM[i].s;
  return `<div class="a r-scale o-fade" style="left:96px;top:${y+8}px;width:30px;height:30px;border-radius:7px;background:${m[3]};--d:${d.toFixed(2)}s"></div>`+
   `<div class="lab r-slide o-fade" style="left:148px;top:${y+6}px;font-size:38px;color:${NAVY};--d:${d.toFixed(2)}s">${m[0]}</div>`+
   `<div class="a num cu r-fade o-fade" data-delay="${Math.round(d*1000)}" data-dur="${Math.round((PEND-d)*1000)}" style="--d:${d.toFixed(2)}s;left:430px;width:190px;text-align:right;top:${y+3}px;font-size:40px;color:${NAVY}">${f1(m[1])}%</div>`}).join('');
 function s3ink(s){return s===1?'#8C6F3E':mix(C[s],'#143059',.2)}
 const pie=`<svg class="ln s3-pie" viewBox="0 0 ${W} ${H}">${SL.map((m,i)=>`<circle class="s3-ps" cx="${PCX}" cy="${PCY}" r="${PR/2}" stroke-width="${PR}" stroke="${m[3]}" pathLength="100" transform="rotate(-90 ${PCX} ${PCY})" style="--l:${GEO[i].len};--o:${-GEO[i].off};--d:${PTM[i].s.toFixed(3)}s;--t:${PTM[i].d.toFixed(3)}s;--e:${PTM[i].e}"/>`).join('')}</svg>`+
  SL.map((m,i)=>`<div class="a s3-sl" data-w="${GEO[i].wedge}" data-r="${GEO[i].rect}" style="left:0;top:0;width:${W}px;height:${H}px;background:${m[3]};clip-path:${GEO[i].wedge}"></div>`).join('');
 const mediosPie={id:'medios',t:'$1.000.000.000',html:wall('wall')+SH+
  `<div class="a num cu o-fade" data-delay="300" data-dur="${Math.round(PEND*1000-300)}" style="left:90px;top:70px;font-size:130px;color:${NAVY}">$1.000.000.000</div>`+
  p('División por medios',96,226,NAVY,'font-weight:600;font-size:52px').s3rv('r-rise o-fade','--d:.5s;')+
  legend+pie+SRC('Porcentajes sobre la inversión neta en medios: $660.722.500.'),
  // the pie decomposes: every wedge turns into the rectangle of its band (same polygon, same vertex count)
  in(e){e.classList.remove('s3-morph');$$('.s3-sl',e).forEach(l=>{l.style.transition='none';l.style.clipPath=l.dataset.w;l.offsetWidth;l.style.transition=''})},
  out(e){e.classList.add('s3-morph');e.offsetWidth;$$('.s3-sl',e).forEach((l,i)=>{l.style.transitionDelay=(i*.03)+'s';l.style.clipPath=l.dataset.r});return 900}};

 const bands=SL.map(([n,v,s,c,img,px],i)=>{const g=GEO[i],last=i===SL.length-1,d=(.55+i*.1).toFixed(2);
  return `<div class="a" style="left:${g.x.toFixed(1)}px;top:${BY}px;width:${g.w.toFixed(1)}px;height:${BH}px;background:${c}"></div>`+
   `<div class="a r-fade o-fade" style="left:${g.x.toFixed(1)}px;top:${BY}px;width:${g.w.toFixed(1)}px;height:${BH-20}px;background:url(${img}) ${px} 50%/cover;--d:${d}s;--t:1s"></div>`+
   (n==='Streaming'
    ?`<svg class="ln" viewBox="0 0 ${W} ${H}"><path class="r-fade o-fade" d="M${(g.x+g.w/2).toFixed(1)} 326 V250" stroke="${NAVY}" stroke-width="4" style="--d:1.2s"/></svg><div class="a lab r-fade o-fade" style="right:96px;top:196px;font-size:38px;color:${NAVY};--d:1.2s">Streaming <b class="num cu" data-delay="1300">1%</b></div>`
    :`<div class="a r-fade o-fade" style="--d:${d}s;left:${g.x.toFixed(1)}px;top:${BY+BH+22}px;color:${NAVY}"><b class="num cu" data-delay="${Math.round(+d*1000+400)}" style="font-size:${i?46:110}px">${f1(v)}%</b><br><span class="r-rise" style="display:inline-block;--d:${(+d+.3).toFixed(2)}s;font-size:${i?31:44}px;font-weight:600;white-space:nowrap">${n}</span></div>`)}).join('');
 const chips=STAGE.map((n,s)=>`<div class="a r-fade o-fade" style="left:${96+s*330}px;top:254px;--d:.9s"><i style="display:inline-block;width:26px;height:26px;border-radius:6px;background:${C[s]};vertical-align:-3px;margin-right:14px"></i><span style="font-size:34px;font-weight:600;color:${NAVY}">${n}</span></div>`).join('');
 const mediosBands={id:'medios2',t:'Inversión por medio',html:wall('wall')+SH+ttl('Inversión por medio').s3rv('r-rise o-fade','--d:.1s;')+
  p('80% en medios y 20% en producción.',96,176,NAVY,'font-size:36px').s3rv('r-rise o-fade','--d:.25s;')+chips+bands+
  SRC('Porcentajes sobre la inversión neta en medios. Cada color es la etapa en la que el medio concentra su inversión.')};

 // ---------- recap: the three walls, each as wide as its share of the investment ----------
 const INV=[['Lanzamiento','Marzo','blue',CREAM,'46,2%',887,['garage','perro','aumento','complicado','ruta','medianera','refugio','poleo','debate','batallas'],4,192],
  ['Conversación','Abril','bronce',NAVY,'31,3%',601,['pnttv','tribunal','banners','stories','kit'],2,262],
  ['Conversión','Mayo','red',CREAM,'22,5%',432,['concurso','busto','edicion'],1,262]];
 let rxx=0;
 const recapHtml=INV.map(([n,m,w,ink,pc,cw,ids,cols,tw],si)=>{const x0=rxx;rxx+=cw;const th=Math.round(tw*9/16),d0=si*.55;
  return `<div class="a r-wipe o-fade" style="left:${x0}px;top:0;width:${cw}px;height:1080px;background:${wbg(w,x0)};--d:${d0.toFixed(2)}s;--t:.8s"></div>`+
   fr(n,x0+28,70,54,ink,`--d:${(d0+.5).toFixed(2)}s`).s3rv('r-rise o-fade')+p(m,x0+30,146,ink,`font-size:36px;--d:${(d0+.6).toFixed(2)}s`).s3rv('r-rise o-fade')+
   ids.map((id,i)=>{const x=x0+28+(i%cols)*(tw+20),y=250+Math.floor(i/cols)*(th+24);
    return `<button class="a th-r r-scale o-fade" data-ui data-go="${id}" style="left:${x}px;top:${y}px;width:${tw}px;height:${th}px;background-image:url(thumbs/${id}.jpg);--d:${(d0+.75+i*.08).toFixed(2)}s" aria-label="${id}"></button>`}).join('')+
   `<div class="a num cu r-fade o-fade" data-delay="${Math.round((d0+1.1)*1000)}" data-dur="1600" style="--d:${(d0+1.1).toFixed(2)}s;left:${x0+24}px;top:820px;font-size:116px;color:${ink}">${pc}</div>`+
   p('de la inversión',x0+30,968,ink,`font-size:36px;--d:${(d0+1.3).toFixed(2)}s`).s3rv('r-rise o-fade')}).join('');

 // ---------- cierre: the cover again (no surnames); once it is in, the whole piece slides down and the concept appears on one line (CSS: === brand ===) ----------


 // ---------- objetivo de medios (informe 4.1): the objective on top (same format as 'objetivos'), three plan results below, counting together ----------
 const OBJ_MED='Alcanzar al 55% del público objetivo con una frecuencia efectiva de tres contactos durante el lanzamiento, en marzo de 2027, y sostener una cobertura mínima del 40%, con tres contactos mensuales, en abril y mayo.';
 const mcu=(v,x,y,s,c)=>`<div class="a num cu r-rise" style="left:${x}px;top:${y}px;font-size:${s}px;color:${c};--sd:1.5s;--st:1.6s;--d:1.2s">${v}</div>`;
 const MED=[[96,'3'+`<span style="font-size:.38em;letter-spacing:0"> millones</span>`,'personas en el público objetivo',NAVY],[716,'+55%','cobertura estimada todos los meses',NAVY],[1420,'23'+`<span style="font-size:.38em;letter-spacing:0"> M</span>`,'impresiones digitales','#C8102E']];
 const objMedios={id:'objmedios',t:'Objetivo de medios',html:wall('wall')+SH+
  ttl('Objetivos').s1rv('r-fade','--d:.1s;')+
  `<div class="a fr r-rise" style="left:88px;top:200px;font-size:64px;color:${NAVY};--d:.3s">Objetivo de Medios</div>`+
  p(OBJ_MED,96,310,NAVY,'width:1500px;font-size:46px;line-height:1.3').s1rv('r-rise','--d:.55s;')+
  `<div class="a bar-x" style="left:96px;top:640px;width:120px;height:10px;background:#C8102E;--d:1s"></div>`+
  MED.map(([x,v,t,c],i)=>mcu(v,x,700,220,c)+p(t,x+8,960,NAVY,'font-size:33px;width:600px;white-space:nowrap').s1rv('r-rise',`--d:${1.4+i*.1}s;`)).join('')};

 return [
  section('sec_medios','Estrategia de Medios'),
  objMedios,
  {id:'timeline',t:'Línea de tiempo',html:timeline(),out:()=>450},
  mediosPie,
  {...mediosBands,out:()=>450},
  section('sec_recap','Recap'),
  {id:'recap',t:'La campaña completa',html:wall('wall')+recapHtml,out:()=>500},
  {id:'cierre',t:'Cierre',cls:'bp bp-end',html:wall('wall')+SHIN+Brand.cover({y:238,s:.52})+
   `<div class="a fr bp-claim"><span class="r-wipe" style="--d:3.35s;--t:1.1s">Elegí tus batallas</span><span class="r-drop" style="color:#C8102E;--d:4.3s">.</span></div>`}
 ]};
// adds classes (and style variables) to the first tag of an html string, keeping what it already has
if(!String.prototype.s3rv)Object.defineProperty(String.prototype,'s3rv',{value:function(cls,v=''){const m=this.match(/^<(\w+)([^>]*)>/);let a=m[2];a=/class="/.test(a)?a.replace('class="','class="'+cls+' '):' class="'+cls+'"'+a;if(v)a=a.replace('style="','style="'+v);return this.replace(m[0],'<'+m[1]+a+'>')}});
