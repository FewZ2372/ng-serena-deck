// Every slide of the deck. pan:1 = belongs to the campaign strip (camera pans along the line). extra:1 = only for the questions.
const A='assets/';
const range=n=>[...Array(n).keys()];
const svg=s=>`<svg class="ln" viewBox="0 0 ${W} ${H}">${s}</svg>`;
const full=(n,st='')=>`<div class="f" style="background-image:url(${A}${n});${st}"></div>`;
// wall = the plaster background. data-wall lets the engine keep it fixed while two slides with the same wall pan (see ANIM.md)
const wall=c=>`<div class="f" data-wall="${c}" style="background-image:url(${A}w_${c}.jpg)"></div>`;
// background crop for a panel that shows part of a wall: the wall as the full stage, shifted by -x
const wbg=(c,x=0)=>`url(${A}w_${c}.jpg) ${-x}px 0/1920px 1080px`;
const SH='<div class="shade"></div>',SHIN='<div class="shade" data-in="1"></div>';
const dark=(h,c='7,14,28',o=.86)=>`<div class="a" style="left:0;right:0;bottom:0;height:${h}px;background:linear-gradient(0deg,rgba(${c},${o}) 0,rgba(${c},${o*.82}) 45%,rgba(${c},0) 100%)"></div>`;
const fr=(t,x,y,s,c=NAVY,st='')=>`<div class="a fr" style="left:${x}px;top:${y}px;font-size:${s}px;color:${c};${st}">${t}</div>`;
const p=(t,x,y,c=NAVY,st='')=>`<p style="left:${x}px;top:${y}px;color:${c};${st}">${t}</p>`;
const lab=(t,x,y,c,st='')=>`<div class="lab" style="left:${x}px;top:${y}px;color:${c};${st}">${t}</div>`;
// thin rows of the media already on air; the one that was current on the previous slide tapers from 14 to 4 px
const rows=(list,taper)=>list.filter(k=>k!==PNTTV).map(k=>{const y=Y(k),c=C[M[k].s];
 return k===taper?`<path d="M0 ${y-7} C160 ${y-7} 260 ${y-TH/2} 420 ${y-TH/2} H${W} V${y+TH/2} H420 C260 ${y+TH/2} 160 ${y+7} 0 ${y+7}Z" fill="${c}"/>`:line(y,TH,c)}).join('');
const names=(k,c,t=M[k].n,y=Y(k))=>lab(t,96,y-50,c)+`<div class="lab" style="right:96px;top:${y-50}px;color:${c}">${M[k].d}</div>`;
const run=(k,c,list=range(k),t)=>svg(rows(list)+line(Y(k),BIG,C[M[k].s]))+(c?names(k,c,t):'');
const ON=[[],[0],[0,1],[0,1,2],[0,1,2,3],[0,1,2,3,4],[0,1,2,3,4],[0,1,2,3,4,6],[0,1,2,3,4,6,7],[0,1,2,3,4,6,7,8],[0,1,2,3,4,6,7,8,9]]; // rows on air before medium k

// cover of a medium: the full stop of the name is where its line is born
const cover=(k,name,sub,{max=1330,taper=k-1,extra='',w='wall'}={})=>{
 const ls=name.split('\n'),two=ls.length>1;let fs=two?270:300;const wide=Math.max(...ls.map(t=>textW(t,fs)));if(wide>max)fs=Math.floor(fs*max/wide);
 const top=two?190:330,x=88+textW(ls.at(-1),fs)+fs*.14,base=top+fs*.95*(ls.length-1)+fs*.775,r=fs*.098,cy=base-r,c=C[M[k].s],y=Y(k);
 const xa=Math.max(x+90,1180),xb=Math.min(xa+420,1860);
 const path=k===PNTTV?'':`<path class="draw" pathLength="1" d="M${x} ${cy} H${xa} C${(xa+xb)/2} ${cy} ${(xa+xb)/2} ${y} ${xb} ${y} H${W}" fill="none" stroke="${c}" stroke-width="${BIG}"/>`;
 return wall(w)+fr(name,88,top,fs)+p(sub,96,base+fs*.24+34)+p(M[k].d,96,96)+SH+svg(rows(ON[k],taper)+path+`<circle cx="${x}" cy="${cy}" r="${r}" fill="${c}"/>`)+extra};
// stage cover: media that ended close with a round cap
const stage=(name,month,sub,w,ink,on,taper,ended=[])=>wall(w)+fr(name,88,330,290,ink)+p(sub,96,690,ink)+p(month,96,96,ink)+SH+
 svg(rows(on,taper)+ended.map((k,j)=>`<path d="M0 ${Y(k)} H${380-j*120}" stroke="${C[1]}" stroke-width="${k===taper?BIG:TH}" stroke-linecap="round"/>`).join(''));

const PH={x:.0272,y:.1818,w:.9456,h:.5440}; // area of the post inside phone.webp
const phone=(x,y,w,src)=>{const h=w*1800/832;return `<div class="a dev" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><img src="${A}phone.webp" style="width:100%;display:block">${src?`<img class="a" src="${A}${src}" style="left:${PH.x*100}%;top:${PH.y*100}%;width:${PH.w*100}%;height:${PH.h*100}%">`:''}<i class="grain"></i></div>`};
// carousel slides pulled out of the phone, at the same height as the post
const pulled=(x,y,w,imgs,cls='')=>{const iw=Math.round(w*PH.w),ih=Math.round(w*1800/832*PH.h),px=Math.round(x+w*(1-PH.x)),py=Math.round(y+w*1800/832*PH.y);
 return `<div class="a clip" style="left:${px}px;top:${py-30}px;width:${iw*imgs.length+60}px;height:${ih+90}px"><div class="a pull ${cls}" style="left:0;top:30px;width:${iw*imgs.length}px;height:${ih}px;--w:${iw*imgs.length}px">${imgs.map((s,i)=>`<img class="a" src="${A}${s}" style="left:${i*iw}px;top:0;width:${iw+1}px;height:${ih}px">`).join('')}</div></div>`};
const spot=(f,k,t)=>`<video class="f" id="v_${f}" src="video/${f}.mp4" data-auto data-sound></video><div class="over">${dark(230)}${run(k,CREAM,range(k),t)}</div>`;
const spotFx={enter(e){const o=$('.over',e),v=$('video',e);clearTimeout(e._t);o.classList.remove('off');if(!Deck.printing)e._t=setTimeout(()=>o.classList.add('off'),1300);v.onended=()=>o.classList.remove('off')}};
const laptop=(inner,y)=>`<div class="a lap" style="top:${y-880}px"><div class="lid"><i class="cam"></i><div class="scr">${inner}</div></div><div class="base"></div></div>`;
const bars=(n,last=60)=>range(n).map(i=>`<i style="width:${i===n-1?last:100}%"></i>`).join('');
const paper=`<div class="paper"><div class="bar"><b></b><b></b><b></b><span></span></div><div class="pg"><h1>La Vereda</h1><nav>Política<s></s>Economía<s></s>Sociedad<s></s>Deportes<s></s>Espectáculos</nav><video class="lb" src="video/garage_970x250.mp4" data-auto muted loop></video><div class="cols"><main><h2>Llega el primer fin de semana fresco y vuelven las tardes de mate</h2><div class="t">${bars(3)}</div><div class="two"><div><div class="ph"></div><h3>Qué plazas reabren esta semana</h3><div class="t">${bars(3)}</div></div><div><div class="ph b"></div><h3>Cómo queda el tránsito en el centro</h3><div class="t">${bars(3)}</div></div></div><div class="two"><div class="ph b"></div><div class="ph"></div></div></main><aside><video src="video/visto_300x600.mp4" data-auto muted loop></video></aside></div></div></div>`;
const yt=`<div class="yt"><header><svg width="44" height="31" viewBox="0 0 44 31"><rect width="44" height="31" rx="8" fill="#f03"/><path d="M17 8v15l13-7.5z" fill="#fff"/></svg><b>YouTube</b><div class="se"></div></header><div class="pl"><video src="video/anuncio_bumper.mp4" data-auto muted></video></div><div class="ti"></div><div class="mt"><u></u><i></i></div><div class="cm">${range(3).map(()=>'<div><u></u><span><i></i><i class="s"></i></span></div>').join('')}</div><div class="list">${range(8).map(i=>`<div class="v"><div class="th c${i%6}"></div><div class="l"><i></i><i class="s"></i><i class="s"></i></div></div>`).join('')}</div></div>`;
const story=(f,x,y)=>`<div class="a st-phone" style="left:${x}px;top:${y}px"><video src="video/${f}.mp4" data-auto muted loop></video></div>`;

const radioHtml=(bg,key,k,x0,y0,t)=>(bg.endsWith('.mp4')?`<video class="f bg" src="video/${bg}" muted loop></video>`:full(bg))+dark(420)+svg(rows(range(k))+`<path class="wave" d="${flat(k,y0)}H${W}" fill="none" stroke="${C[0]}" stroke-width="8" stroke-linejoin="round"/>`)+lab(t,96,Y(k)-50,CREAM)+`<audio src="audio/${key}.mp3" preload="auto"></audio>`;
const radio=(id,t,bg,key,k,x0,y0=868)=>({id,t,html:radioHtml(bg,key,k,x0,y0,t),...Radio.wire(key,k,x0,y0)});
const num=(v,x,y,s,c=NAVY,st='')=>`<div class="a num cu" style="left:${x}px;top:${y}px;font-size:${s}px;color:${c};${st}">${v}</div>`;
const strip=(v,y,c)=>`<div class="a" style="left:96px;top:${y}px;width:${v*17.28}px;height:22px;background:${c}"></div>`;
// Section divider (Contexto, Brief...): white wall + leaf shadow, big navy title, red full stop, a rule. Entrance: title wipes in, the stop drops, the rule grows. Exit: title and rule leave to the left, out of the frame.
const section=(id,title,t=title.replace('\n',' '))=>{const ls=title.split('\n');let fs=340;const wide=Math.max(...ls.map(x=>textW(x,fs)));if(wide>1640)fs=Math.floor(fs*1640/wide);
 const h=fs*.95*ls.length,top=Math.round(540-h/2-30);
 return {id,t,html:wall('wall')+SH+`<div class="a fr o-slide" style="left:88px;top:${top}px;font-size:${fs}px;color:${NAVY}"><span class="r-wipe" style="display:inline-block;--d:.15s;--t:1s">${title}</span><span class="r-drop" style="display:inline-block;color:#C8102E;--d:1.05s">.</span></div><div class="a sec-rule bar-x o-slide" style="left:96px;top:${Math.round(top+h+44)}px;width:260px;height:14px;--d:1.4s;--od:.05s"></div>`,out:()=>650}};


const EXTRAS=()=>[
 {id:'x_marzo',t:'Batallas de marzo',extra:1,html:xCar('o_bm')},{id:'x_abril',t:'Batallas de abril',extra:1,html:xCar('o_ba')},{id:'x_mayo',t:'Batallas de mayo',extra:1,html:xCar('o_by')},
 {id:'x_sb1',t:'Storyboard de El garage',extra:1,html:`<div class="f" style="background:#0d1d3c url(${A}sb_garage.jpg) 50% 50%/contain no-repeat"></div>`},{id:'x_sb2',t:'Storyboard de El perro',extra:1,html:`<div class="f" style="background:#0d1d3c url(${A}sb_perro.jpg) 50% 50%/contain no-repeat"></div>`}
];
// Order of the deck: S1, S2, S3 (own files), then the extras for the questions.
const buildSlides=()=>[...S1(),...S2(),...S3(),...EXTRAS()];
function xCar(n){return wall('night')+'<div class="spotl"></div>'+pulled(272,20,480,[n+'2.jpg',n+'3.jpg'])+phone(272,20,480,n+'1.jpg')}
