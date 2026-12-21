// Slides of the campaign strip: lanzamiento ... edicion (pan:1 slides). Everything local lives inside S2 (scripts share one global scope).
const S2=()=>{
 // adds a class (and style) to the first tag of an html string
 const rv=(h,cls,st='')=>h.replace(/^<(\w+)([^>]*)>/,(m,t,a)=>{a=/class="/.test(a)?a.replace('class="','class="'+cls+' '):a+` class="${cls}"`;if(st)a=/style="/.test(a)?a.replace('style="','style="'+st):a+` style="${st}"`;return `<${t}${a}>`});
 // medium title slide: same cover(), with its own entrance (title wipes in, texts rise, the full stop pops)
 const cv2=(k,name,sub,o={})=>{let n=0;return cover(k,name,sub,o)
  .replace('<div class="a fr" style="','<div class="a fr r-wipe" style="--d:.15s;--t:1s;')
  .replace(/<p style="/g,()=>{n++;return n===1?'<p class="r-rise" style="--d:.75s;':'<p class="r-fade" style="--d:.5s;'})
  .replace('<circle ','<circle class="r-drop" style="--d:1.1s" ')};
 // stage slide: name, month and the stage objective (informe 2.5, adapted). morph = the name and month are animated by the in() hook
 const stage2=(name,month,obj,wk,ink,on,taper,morph)=>{const nm=fr(name,88,330,290,ink).replace('class="a fr"','class="a fr s2-n'+(morph?'':' r-wipe')+'"').replace('style="','style="--d:.2s;--t:1.1s;'),
  mo=p(month,96,96,ink).replace('<p ','<p class="s2-m'+(morph?'':' r-rise')+'" ');
  return wall(wk).replace('class="f"','class="f s2-w"')+nm+mo+
  `<div class="a r-rise s2-ob" style="left:0;top:0;width:1920px;height:1080px;--d:${morph?1.15:.85}s">`+lab('OBJETIVO',96,650,ink,'font-size:30px;letter-spacing:.22em;opacity:.9')+p(obj,96,702,ink,'font-size:46px;line-height:1.22')+'</div>'+SH+svg(rows(on,taper))};
 // boards: a full-bleed panel that rises from the line and reaches the screen edges. The board (16:9) fills the full height above the lines; the side margins continue its own edge columns (stretched + blurred), the board edge is feathered into them.
 const brd=(img,k,bot=Y(k)-7,fill='#0b1c3a',bl=16)=>{const H=bot,Wi=Math.round(H*16/9),M=Math.round((1920-Wi)/2),src=`${A}${img}`;
  return `<div class="a clip" style="left:0;top:0;width:1920px;height:${bot}px"><div class="a s2-up" style="left:0;top:0;width:1920px;height:${bot}px;--d:.25s"><div class="a s2-bd" style="left:0;top:0;width:1920px;height:${H}px;background:${fill}">`+
   // side fill: the board mirrored at each edge and blurred, so the image seems to go on (a stretched edge column reads as smeared streaks)
   `<img class="a s2-bm" src="${src}" style="left:${M-Wi+2}px;top:0;width:${Wi}px;height:${H}px">`+
   `<img class="a s2-bm" src="${src}" style="left:${M+Wi-2}px;top:0;width:${Wi}px;height:${H}px">`+
   `<img class="a s2-bi" src="${src}" style="left:${M}px;top:0;width:${Wi}px;height:${H}px"></div></div></div>`};
 const tv=brd;
 // instagram carousel: first slide rises, the others are pulled out from behind it
 const TIW=326,TIH=408,TG=10;
 const car=(pre,x,y,d)=>[2,1,0].map(i=>{const st=`left:${x+i*(TIW+TG)}px;top:${y}px;width:${TIW}px;height:${TIH}px;z-index:${3-i};`;
  return i?`<img class="a s2-t" src="${A}${pre}${i+1}.jpg" style="${st}--bx:${-i*(TIW+TG)}px;--d:${d+.75+i*.15}s">`:`<img class="a s2-t0 r-rise" src="${A}${pre}1.jpg" style="${st}--d:${d}s">`}).join('');
 const row=(pre,x,y,d)=>car(pre,x,y,d);
 const ttl=t=>rv(fr(t,88,96,84),'r-wipe','--d:.1s;--t:1s;');
 // ruta: lamps on from the first frame. Light = soft blurred cones from the bulbs (measured on the photo at the slide's 1.18 zoom), faint in the air and stronger on the board face, plus a smooth glow. No animation.
 const LAMP=[[468,156,-4],[738,123,-3],[1043,90,-2],[1505,37,0]];
 const BQ='414,213 1832,58 1836,548 414,508';
 const cone=(x,y,r,L,hw)=>`<path d="M${x-7} ${y} L${x+7} ${y} L${x+hw} ${y+L} L${x-hw} ${y+L}Z" transform="rotate(${r} ${x} ${y})"/>`;
const FK=2,fk=(k,h)=>k===FK?`<g class="s2-flk">${h}</g>`:h; // lamp that flickers
 const beams=`<svg class="a s2-lt" viewBox="0 0 1920 1080" width="1920" height="1080"><defs>
  <linearGradient id="s2b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1CF" stop-opacity=".62"/><stop offset=".25" stop-color="#FFEBC2" stop-opacity=".34"/><stop offset=".6" stop-color="#FFE6B8" stop-opacity=".12"/><stop offset="1" stop-color="#FFE6B8" stop-opacity="0"/></linearGradient>
  <radialGradient id="s2g"><stop offset="0" stop-color="#FFF4D8" stop-opacity=".85"/><stop offset=".12" stop-color="#FFF0CC" stop-opacity=".55"/><stop offset=".3" stop-color="#FFE9BD" stop-opacity=".24"/><stop offset=".55" stop-color="#FFE3B0" stop-opacity=".07"/><stop offset="1" stop-color="#FFE3B0" stop-opacity="0"/></radialGradient>
  <filter id="s2f1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter><filter id="s2f2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="34"/></filter>
  <clipPath id="s2q"><polygon points="${BQ}"/></clipPath></defs>
  <g fill="url(#s2b)" filter="url(#s2f2)" opacity=".5">${LAMP.map(([x,y,r],k)=>fk(k,cone(x,y+4,r,640,250))).join('')}</g>
  <g fill="url(#s2b)" filter="url(#s2f1)" opacity=".34">${LAMP.map(([x,y,r],k)=>fk(k,cone(x,y+4,r,560,200))).join('')}</g>
  <g clip-path="url(#s2q)"><g fill="url(#s2b)" filter="url(#s2f1)" opacity=".8">${LAMP.map(([x,y,r],k)=>fk(k,cone(x,y+4,r,520,150))).join('')}</g></g>
  ${LAMP.map(([x,y],k)=>fk(k,`<circle cx="${x}" cy="${y+3}" r="84" fill="url(#s2g)"/><ellipse cx="${x}" cy="${y+2}" rx="16" ry="6" fill="#FFF8E4" opacity=".85" filter="url(#s2f1)" style="filter:blur(3px)"/>`)).join('')}</svg>`;
 // refugio: the bus stop and the flat artworks pulled out of it
 const RH=712,rtop=Y(3)-7-RH,mw=Math.round(RH*2/3);   // title on one line, pieces spread from margin to margin
 const flats=[['vp_delivery',2048/3360,'Carapantalla delivery'],['vp_fila',2048/3360,'Carapantalla fila']];
 const rgap=Math.floor((1728-mw-2*Math.round(RH*2048/3360))/2);let cx=rgap;const cards=flats.map(([f,r,c],i)=>{const w=Math.round(RH*r),x=cx;cx+=w+rgap;return {f,w,x,c,i}});
 const refCards=cards.map(({f,w,x,i})=>`<div class="a s2-card" style="left:${x}px;top:50px;width:${w}px;height:${RH}px;--w:${x+w}px;--d:${.5+i*.28}s"><img src="${A}${f}.jpg" width="${w}" height="${RH}"></div>`).join('');
 const refCaps='';
 const refugio=wall('wall')+SH+rv(fr('Refugio y carapantallas.',88,96,104),'r-wipe','--d:.1s;--t:1s;')+
  `<div class="a r-rise" style="left:96px;top:${rtop}px;width:${mw}px;height:${RH}px;--d:.2s"><img src="${A}refugio.jpg" style="width:100%;height:100%;display:block;border-radius:6px;box-shadow:8px 16px 34px rgba(12,20,44,.42)"></div>`+
  `<div class="a clip" style="left:${96+mw}px;top:${rtop-50}px;width:${1920-96-mw}px;height:${RH+110}px">${refCards}</div>`+refCaps+run(3,null);

 // banners + youtube: one laptop, a browser with two tabs. Step 1 = the cursor goes to the tab, clicks, the page changes.
 const arrow='<svg class="s2-cur" width="34" height="34" viewBox="0 0 24 24"><path d="M4 2l15 9.5-6.6 1.6 3.6 6.6-2.8 1.6-3.6-6.6L4 18.6z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><i class="s2-rip"></i>';
 const browser=`<div class="s2-br"><div class="s2-tabs"><b class="t1"><u></u>La Vereda</b><b class="t2"><u class="y"></u>YouTube</b><span class="url"><em class="u1">lavereda.com.ar</em><em class="u2">youtube.com</em></span></div><div class="s2-ld"></div><div class="s2-pgs"><div class="s2-p1">${paper}</div><div class="s2-p2">${yt}</div></div>${arrow}</div>`;
 const pautadas={id:'banners',t:'Banners y YouTube',pan:1,steps:1,cls:'s2-tb',shadeOp:.45,html:wall('wall')+SH+`<div class="a r-rise" style="left:0;top:0;width:1920px;height:1080px;--d:.2s;--t:1s">${laptop(browser,Y(7)-7)}</div>`+run(7,null,ON[7]),
  onStep(e,s,quiet){const v=$('video[src*="anuncio"]',e);if(v&&!quiet&&s===1){Anim.at(e,1100,()=>{v.currentTime=0;v.play().catch(()=>{})})}}};

 // lanzamiento animates out of the first panel of the previous map slide: the blue panel expands, the texts fly to their place
 const lanz={id:'lanzamiento',t:'Etapa 1: Lanzamiento',pan:1,
  html:stage2('Lanzamiento','Marzo','Dar a conocer el producto e instalar el concepto,\ncon predominancia de medios masivos.','blue',CREAM,[],undefined,1),
  in(e,prev){const ease='cubic-bezier(.65,0,.2,1)',D=1100;if(Deck.printing||Deck.dir!==1||!prev||prev.id!=='mapa')return;
   const m=Deck.els[Deck.byId('mapa')];if(!m)return;
   const L=e._s2a=e._s2a||[];L.forEach(a=>a.cancel());L.length=0;$$('.s2-g',e).forEach(x=>x.remove());
   const z=e.getBoundingClientRect().width/1920,rel=(el,root)=>{const r=el.getBoundingClientRect(),o=root.getBoundingClientRect();return {x:(r.left-o.left)/z,y:(r.top-o.top)/z,w:r.width/z}};
   const ch=[...m.children],clean=n=>{const c=n.cloneNode(true);c.className=c.className.replace(/\b[ro]-\w+/g,'');return c};
   const wl=$('.s2-w',e),nm=$('.s2-n',e),mo=$('.s2-m',e);
   [nm,mo].forEach(x=>x.classList.remove('r-wipe','r-rise'));
   const fl=(el,src)=>{const a=rel(src,m),b=rel(el,e);el.style.transformOrigin='0 0';L.push(el.animate([{transform:`translate(${a.x-b.x}px,${a.y-b.y}px) scale(${a.w/b.w})`},{transform:'none'}],{duration:D,easing:ease,fill:'backwards'}))};
   fl(nm,ch[2]);fl(mo,ch[1]);
   // the wall stays whole: the two ghost panels slide off it (a clip on the wall can lag behind the composited transform and show black)
   const g=document.createElement('div');g.className='a s2-g';g.style.cssText='left:0;top:0;width:1920px;height:1080px';ch.slice(4,12).forEach(n=>g.append(clean(n)));wl.after(g);
   L.push(g.animate([{transform:'none'},{transform:'translateX(1290px)'}],{duration:D,easing:ease,fill:'both'}));
   const ls=clean(ch[3]);ls.classList.add('s2-g');nm.before(ls);
   L.push(ls.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-in',fill:'both'}))},
  leave(e){(e._s2a||[]).forEach(a=>a.cancel());$$('.s2-g',e).forEach(x=>x.remove());['.s2-n','.s2-m'].forEach(s=>{const x=$(s,e);x.classList.add(s==='.s2-n'?'r-wipe':'r-rise')})}};

 const radioLoop=(id,t,bg,key,k,x0)=>({...radio(id,t,bg,key,k,x0),pan:1});
 const ph3=(x,i,pre,d)=>`<div class="a s2-up" style="left:0;top:0;width:1920px;height:1080px;--d:${d}s">${phone(x,156,390,pre+'1.jpg')}</div>`;
 const pg=(x,pre,d)=>{const w=390,sx=x+PH.x*w,sw=PH.w*w,sh=sw*1.25,ty=156+153,tile=(i,vis)=>`<img class="a s2-t" src="${A}${pre}${i}.jpg" style="left:${Math.round(x+w+vis-sw)}px;top:${ty}px;width:${Math.round(sw)}px;height:${Math.round(sh)}px;--bx:${-vis-20}px;--d:${d+.95+(i-2)*.2}s">`;return tile(3,190)+tile(2,110)+ph3(x,0,pre,d)};
 const night=t=>ttl(t).replace('color:#143059','color:#F3EEE4');
 const redes2=(t,a,b)=>wall('night')+'<div class="spotl"></div>'+night(t)+`<div class="a clip" style="left:0;top:0;width:1920px;height:${Y(4)-7}px">`+pg(660,a,.3)+pg(1260,b,.6)+'</div>';

 const redes3=(t,a,b)=>{const W=336,H=420,G=24,X=752,rows=[a,b].map((pre,r)=>[1,2,3].map(i=>`<div class="a s2-t po-t" style="left:${X+(i-1)*(W+G)}px;top:${80+r*460}px;width:${W}px;height:${H}px;--bx:140px;--d:${.35+r*.35+(i-1)*.14}s"><img src="${A}${pre}${i}.jpg"></div>`).join('')).join('');return wall('night')+'<div class="spotl"></div>'+night(t)+rows};
 return [
  lanz,
  {id:'p_tv',t:'Spots de TV',pan:1,html:cv2(0,'Spots de TV','En TVA y TVC.')},
  {id:'garage',t:'Spot El garage',pan:1,html:spot('garage',0,'Spot de TV: El garage').replace('class="f"','class="f r-fade"'),...spotFx},
  {id:'perro',t:'Spot El perro',pan:1,html:spot('perro',0,'Spot de TV: El perro').replace('class="f"','class="f r-fade"'),...spotFx},
  {id:'p_spotradio',t:'Spots de radio',pan:1,html:cv2(1,'Spots de radio','En AM y FM.')},
  radioLoop('aumento','Spot de radio: El aumento','radio_cocina_loop.mp4','aumento',1,510),
  radioLoop('cuenta','Spot de radio: La cuenta','radio_almacen_loop.mp4','cuenta',1,RB.almacen.x),
  radioLoop('espera','Spot de radio: En espera','radio_oficina_loop.mp4','espera',1,570),
  {id:'p_pntradio',t:'PNT de radio',pan:1,html:cv2(2,'PNT de radio','En Radio Mitre y Urbana Play.')},
  radioLoop('complicado','PNT de radio: Tránsito complicado','radio_auto_loop.mp4','complicado',2,RB.auto.x),
  radioLoop('fluido','PNT de radio: Tránsito fluido','radio_fluido_loop.mp4','fluido',2,1140),
  {id:'p_vp',t:'Vía pública',pan:1,html:cv2(3,'Vía pública','En rutas, refugios y carteles urbanos.')},
  {id:'ruta',t:'Ruta',pan:1,html:full('a_ruta.jpg','background-size:2266px 1274px;background-position:-330px -60px')+beams+dark(200,'7,13,24',.7)+run(3,CREAM)},
  {id:'medianera',t:'Medianera',pan:1,html:full('medianera.jpg','background-position:50% 35%').replace('class="f"','class="f s2-kb"')+dark(260)+run(3,CREAM)},
  {id:'refugio',t:'Refugio y carapantallas',pan:1,html:refugio},
  {id:'p_redes',t:'Redes orgánicas',pan:1,html:cv2(4,'Redes\norgánicas','Estrategia de contenidos.')},
  {id:'poleo',t:'Comunicación sobre el poleo',pan:1,html:redes3('Comunicación\nsobre el poleo.','o_po1','o_po2')+svg(rows(range(4))+line(Y(4),BIG,C[0]))},
  {id:'debate',t:'Las discusiones de siempre',pan:1,html:redes3('Las discusiones\nde siempre,\nen un carrusel.','o_dm','o_dt')+svg(rows(range(4))+line(Y(4),BIG,C[0]))},
  {id:'batallas',t:'Las batallas de cada mes',pan:1,html:wall('night')+'<div class="spotl"></div>'+ttl('Las batallas\nde cada mes.').replace('color:#143059','color:#F3EEE4')+[['o_bm','Marzo'],['o_ba','Abril'],['o_by','Mayo']].map(([pre,m],r)=>`<div class="a r-slide po-m" style="left:720px;top:${80+r*304+104}px;--d:${.35+r*.3}s">${m}<span>.</span></div>`+[1,2,3].map(k=>`<div class="a s2-t po-t" style="left:${1148+(k-1)*244}px;top:${80+r*304}px;width:224px;height:280px;--bx:140px;--d:${.35+r*.3+(k-1)*.14}s"><img src="${A}${pre}${k}.jpg"></div>`).join('')).join('')+svg(rows(range(4))+line(Y(4),BIG,C[0]))},

  {id:'conversacion',t:'Etapa 2: Conversación',pan:1,html:stage2('Conversación','Abril','Profundizar el concepto y sumar frecuencia,\ngenerando conversación en redes con\nformatos de contenido y medios digitales.','bronce',NAVY,range(5),4)},
  {id:'p_pnttv',t:'PNT de TV',pan:1,html:cv2(5,'PNT de TV','En Otro Día Perdido, con Pergolini.',{taper:-1})},
  {id:'pnttv',t:'PNT de TV en vivo',pan:1,html:wall('night')+'<div class="spotl"></div>'+tv('b_pnttv.jpg',5,Y(5)-14-16-12)+svg(rows(range(5))+`<circle class="r-scale" style="transform-box:fill-box;transform-origin:50% 50%;--d:1s" cx="110" cy="${Y(5)-14}" r="16" fill="${C[1]}"/>`)},
  {id:'p_streaming',t:'PNT Streaming',pan:1,html:cv2(6,'PNT Streaming','En Urbana Play en vivo.',{taper:-1,extra:`<svg class="ln" viewBox="0 0 ${W} ${H}"><circle class="r-scale" style="transform-box:fill-box;transform-origin:50% 50%;--d:.4s" cx="58" cy="${Y(5)}" r="11" fill="${C[1]}"/></svg>`})},
  {id:'tribunal',t:'El tribunal de las batallas',pan:1,html:wall('night')+'<div class="spotl"></div>'+tv('b_tribunal.jpg',6)+run(6,null,ON[6])},
  {id:'p_pautadas',t:'Redes pautadas',pan:1,html:cv2(7,'Redes\npautadas','En Meta, YouTube y diarios online.',{taper:6})},
  pautadas,
  {id:'stories',t:'Stories',pan:1,shadeOp:.45,html:wall('wall')+SH+['garage_story','visto_story','pulgar_story'].map((f,i)=>rv(story(f,144+i*564,Y(7)-7-877),'r-rise',`--d:${.2+i*.2}s;`)).join('')+run(7,null,ON[7])},
  {id:'p_kit',t:'Kit de tregua',pan:1,html:cv2(8,'Kit de\ntregua','Pack de stickers para WhatsApp.')},
  {id:'kit',t:'Kit de tregua: el board',pan:1,html:wall('wall')+brd('b_kit.jpg',8,undefined,'#0b1c3a')+run(8,null,ON[8])},

  {id:'conversion',t:'Etapa 3: Conversión',pan:1,html:stage2('Conversión','Mayo','Llevar el conocimiento a la participación y la compra,\ncon acciones en redes y en espacios públicos.','red',CREAM,ON[9],8)},
  {id:'p_monumento',t:'Activación y BTL',pan:1,html:cv2(9,'Activación\ny BTL','En redes y en la calle.',{taper:-1})},
  {id:'concurso',t:'Concurso',pan:1,html:wall('wall')+brd('b_concurso.jpg',9,undefined,'#12284b',36)+run(9,null,ON[9])},
  {id:'busto',t:'Los bustos en las plazas',pan:1,html:wall('wall')+brd('b_busto.jpg',9)+run(9,null,ON[9])},
  {id:'p_medalla',t:'Packaging edición limitada',pan:1,html:cv2(10,'Packaging\nedición limitada','Medallas coleccionables.',{taper:9,max:1160,extra:`<div class="a medal"><img src="${A}medal.webp"></div>`})},
  {id:'edicion',t:'Edición limitada: el board',pan:1,html:wall('wall')+brd('b_edicion.jpg',10)+run(10,null,ON[10])}
 ];
};
