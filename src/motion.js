'use strict';
(()=>{
 const art=$('.art'),pilot=$('#pilot'),bot=$('#bot'),particle=$('.particle');
 const flight=document.createElement('div');
 flight.className='flight';
 document.body.append(flight);
 flight.append(pilot);
 const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(v,h));
 const mix=(a,b,t)=>a+(b-a)*t;
 function ease(u){const x=clamp(u);return x*x*(3-2*x)}
 let paintBot,poster,posterFrame=-1;
 function init(){
   try{paintBot=makeRobot(bot)}catch{paintBot=null}
   if(!paintBot){
     const atlas=new Image();
     atlas.onload=()=>{poster=atlas;wake()};
     atlas.src='assets/motion.webp';
   }
 }
 bot.addEventListener('webglcontextlost',e=>{e.preventDefault();paintBot=null;pilot.classList.remove('rendered');init()});
 bot.addEventListener('webglcontextrestored',()=>{init();wake()});
 let aim=-.43,pitch=.15,gaze=aim,nod=pitch,elapsed=0,sweep=-10;
 document.addEventListener('pointermove',ev=>{
   if(paused||ev.pointerType==='touch'||!pilot.classList.contains('home'))return;
   const r=art.getBoundingClientRect();
   aim=clamp((ev.clientX-r.left-r.width*.62)/r.width,-.72,.52);
   pitch=clamp((ev.clientY-r.top-r.height*.27)/r.height,-.22,.46);
 },{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{aim=-.43;pitch=.15});
 bot.addEventListener('click',()=>{sweep=elapsed;aim=-.12;pitch=.14;wake()});
 bot.addEventListener('keydown',e=>{
   const vector={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.14],ArrowDown:[0,.14]}[e.key];
   if(vector){
     e.preventDefault();aim=clamp(aim+vector[0],-.72,.52);pitch=clamp(pitch+vector[1],-.32,.52);
     if(paused){gaze=aim;nod=pitch;wake()}
   }else if(e.key===' '||e.key==='Enter'){e.preventDefault();bot.click()}
 });
 all('[data-mode]').forEach(button=>button.onclick=()=>{
   art.dataset.scene=button.dataset.mode;
   particle.hidden=button.dataset.mode==='robot';
   all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   if(!particle.hidden)paint();
   resume();refresh();
 });

 // A moving activation front traces the paths between layers as the page scrolls.
 const net=$('.network');
 const layers=[2,4,6,5,3,6,4,2].map((n,i)=>Array.from({length:n},(_,k)=>[24+i*160,82+(k-(n-1)/2)*27]));
 let edges='',nodes='';
 layers.forEach((column,i)=>column.forEach(([x,y],j)=>{
   nodes+='<circle cx="'+x+'" cy="'+y+'" r="4.25"/>';
   if(!i)return;
   layers[i-1].forEach(([a,b],k)=>{
     if(Math.abs(b-y)>82)return;
     edges+='M'+a+' '+b+'C'+(a+67)+' '+b+' '+(x-67)+' '+y+' '+x+' '+y;
   });
 }));
 net.innerHTML=`<svg viewBox="0 0 1168 164" aria-hidden="true">
 <defs>
 <linearGradient id="ray" gradientUnits="userSpaceOnUse" x1="-235" x2="235">
 <stop stop-color="#6dc6dd" stop-opacity="0"/><stop offset=".43" stop-color="#83c4db"/><stop offset=".5" stop-color="#dfffff"/><stop offset=".63" stop-color="#65d3ee"/><stop offset="1" stop-color="#71d3e2" stop-opacity="0"/>
 </linearGradient></defs>
 <path d="${edges}" stroke="#669db1" stroke-opacity=".23" fill="none"/>
 <g fill="#487180">${nodes}</g>
 <path d="${edges}" stroke="url(#ray)" stroke-width="2.3" fill="none"/>
 <g fill="url(#ray)">${nodes}</g></svg>`;
 const ray=$('#ray'),progress=$('.travel'),portrait=$('.portrait');

 // Measure waypoints in document space so the return trip follows the same path.
 let route=[],small=false,list=false,sections=[],dirty=true,raf=0,prev=0;
 let current=null,activation=0,focused=null,lastScroll=-1;
 function measure(){
   dirty=false;
   const h=innerHeight,top=scrollY,r=art.getBoundingClientRect();
   small=innerWidth<=720;
   list=$('#cards').classList.contains('list');
   const home={x:r.left+r.width*.5,y:top+r.top+r.height*(small?.44:.46),
     size:Math.min(r.width*(small?1:1.04),r.height*1.03,655),bottom:top+r.bottom};
   home.at=Math.max(0,home.y-h*(small?.5:.48));
   home.hold=small?25:55;
   route=[home];
   all('.card').forEach(el=>{
     const well=el.querySelector('.visual'),diagram=el.querySelector('.diagram'),beam=el.querySelector('.beam');
     const b=well.getBoundingClientRect(),d=diagram.getBoundingClientRect(),c=el.getBoundingClientRect();
     const k=Math.min(d.width/560,d.height/220),x=b.left+b.width/2,y=top+b.top+1+(b.height-2)*.23;
     const at=Math.max(route.at(-1).at+155,y-h*(small?.30:.35));
     route.push({el,x,y,at,top:top+c.top,bottom:top+c.bottom,edge:top+b.bottom,
       size:Math.min(b.height*.52,b.width*.61),hold:Math.min(116,(c.height+30)*.24),
       ox:b.width/2-1,oy:y-top-b.top-1,dx:d.left-b.left+d.width/2-1,dy:d.top-b.top+d.height/2-1,k,
       cone:beam.children[0],line:beam.children[1],dot:beam.children[2],boxes:[...diagram.querySelectorAll(':scope > g[transform]')]});
   });
   const b=net.getBoundingClientRect(),y=top+b.top+b.height/2;
   route.push({x:b.left+b.width/2,y,top:top+b.top,size:clamp(b.height*1.28,100,190),at:Math.max(route.at(-1).at+150,y-h*.39),hold:45});
   sections=all('.card,.story,.cert,.contact').map(node=>({node,y:node.getBoundingClientRect().top+top}));
 }
 function position(){
   const s=paused?0:Math.max(0,scrollY);
   let i=0;
   while(i<route.length-1&&s>=route[i+1].at)i++;
   const a=route[i],b=route[i+1]||a,gap=b.at-a.at;
   const t=gap?clamp((s-a.at-Math.min(a.hold,gap*.25))/(gap-Math.min(a.hold,gap*.25)-Math.min(b.hold,gap*.25))):0;
   const u=ease(t),arc=Math.sin(Math.PI*u),dir=Math.sign(b.x-a.x);
   const p={x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),size:mix(a.size,b.size,u),tilt:-dir*arc*.21,
     drift:i?1:u,stop:t<.045?a:t>.955?b:null};
   if(!i){
     // Leave the hero through the gap between the heading and view controls.
     const via=small?document.documentElement.clientWidth-25:a.x-Math.min(183,innerWidth*.178);
     const lane=small?document.documentElement.clientWidth*.65:(list?innerWidth*.54:b.x);
     p.x=t<.40?mix(a.x,via,ease(t/.40)):t<.55?via:t<.74?mix(via,lane,ease((t-.55)/.19)):mix(lane,b.x,ease((t-.74)/.26));
     p.size=t<.42?mix(a.size,small?43:78,ease(t/.42)):mix(small?43:78,b.size,ease((t-.72)/.28));
   }else if(gap){
     if(small){
       const rail=document.documentElement.clientWidth-12;
       const wayX=t<.5?a.x:b.x;
       const edge=ease(Math.min(t,1-t)/.28);
       p.x=mix(wayX,rail,edge);
       p.size=mix(t<.5?a.size:b.size,27,edge);
       p.y=t<.28?mix(a.y,a.edge,edge):t>.72?mix(b.y,b.top,edge):mix(a.edge,b.top,(t-.28)/.44);
     }else{
       const g=(a.bottom+b.top)/2;
       p.x=mix(a.x,b.x,ease((t-.30)/.44));
       p.y=t<.5?mix(a.y,g,ease(t*2)):mix(g,b.y,ease(t*2-1));
       p.size=mix(p.size,list?72:87,ease(Math.min(t,1-t)/.35));
     }
   }
   return p;
 }
 // Each animation uses the same SVG coordinates as its process diagram.
 function task(id,time){
   if(id==='agents'){
     const n=Math.floor(time/.93)%6;
     return [n<3?90:470,27+n%3*65,n];
   }
   if(id==='work'){
     const f=time%4;
     if(f<1.6)return [46+220*ease(f/1.6),110+72*Math.cos(f*8)*(1-f/1.6),4];
     const n=Math.min(3,Math.floor((f-1.6)/.60));
     return [440,41+46*n,n];
   }
   if(id==='price'){
     const n=Math.floor(time/1.6)%3,u=ease((time%1.6-.42)/.55);
     return [mix(141,410,u),mix(97+n*20,58+n*52,u),u>.5?n+1:0];
   }
   const f=time%3,u=ease((f-.65)/.58);
   return [mix(146,412,u),mix(78+f*97,108+44*clamp((f-1.15)/1.44),u),u>.5?1:0];
 }
 function interact(job){
   const [x,y,index]=task(job.el.id,elapsed-activation);
   const ex=job.dx+(x-280)*job.k,ey=job.dy+(y-110)*job.k;
   const tx=job.ox+job.size*(.01+.235*gaze),ty=job.oy+job.size*.14;
   job.cone.setAttribute('d',`M${tx} ${ty}L${ex-19*job.k} ${ey}h${38*job.k}Z`);
   for(const [key,value] of Object.entries({x1:tx,y1:ty,x2:ex,y2:ey}))job.line.setAttribute(key,value);
   job.dot.setAttribute('cx',ex);job.dot.setAttribute('cy',ey);
   if(focused!==job.boxes[index]){
     focused?.classList.remove('lit');
     focused=job.boxes[index];focused?.classList.add('lit');
   }
   return clamp((x-280)*.00155,-.36,.36);
 }
 function pose(p,dt){
   const job=p.stop?.el?p.stop:null;
   if(current!==job){
     current?.el.classList.remove('active');
     focused?.classList.remove('lit');focused=null;
     current=job;activation=elapsed;
     current?.el.classList.add('active');
   }
   const burst=paused?0:clamp(1-(elapsed-sweep)/1.75);
   const target=job?interact(job):mix(aim,-p.tilt*2.2,p.drift);
   const smooth=paused?1:1-Math.exp(-dt*11);
   gaze+=(target-gaze)*smooth;
   nod+=(mix(pitch,job?.55:.23,p.drift)-nod)*smooth;
   const wave=paused?0:Math.sin(elapsed*1.45);
   const yaw=gaze+wave*.055+.46*Math.sin((elapsed-sweep)*8)*burst;
   const roll=yaw*.15+p.tilt+wave*.027;
   const lift=paused?0:.078*Math.sin(elapsed*1.85);
   const scan=job?1:burst;
   if(paintBot){
     paintBot({yaw,pitch:nod,lift,roll,scan,spin:elapsed*.31+scan*elapsed*.28,turret:wave*.035});
     pilot.classList.add('rendered');
   }else if(poster){
     const idx=job?13+Math.round(clamp((yaw+.36)/.065,0,11)):Math.round(clamp((yaw+.72)/.103,0,12));
     if(idx!==posterFrame){
       bot.style.backgroundImage='url("'+poster.src+'")';
       bot.style.backgroundPosition=(idx%5)*25+'% '+Math.floor(idx/5)*25+'%';posterFrame=idx;
     }
     bot.style.transform='translateY('+(-lift*18)+'%) rotate('+(p.tilt+wave*.03)+'rad)';
     pilot.classList.add('rendered');
   }
 }
 function update(now){
   raf=0;
   if(document.hidden||modal.open)return;
   const dt=Math.min(.09,(now-prev)/1000);
   const changed=dirty||lastScroll!==scrollY;lastScroll=scrollY;
   if(dirty)measure();
   const h=innerHeight,s=scrollY,p=position(),knot=!particle.hidden;
   const visible=p.y+p.size*.5>s&&p.y-p.size*.5<s+h;
   pilot.hidden=knot&&p.drift===0;
   pilot.style.opacity=knot?ease(p.drift*2):1;
   if(changed){
     pilot.classList.toggle('home',!p.drift&&!knot);
     bot.tabIndex=p.drift||knot?-1:0;
     pilot.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) translate(-50%,-50%) scale('+p.size/600+')';
     art.style.setProperty('--drift',p.drift);
     progress.style.transform='scaleX('+clamp(s/Math.max(1,document.documentElement.scrollHeight-h))+')';
     const phase=paused?.5:clamp((s+h-route.at(-1).y)/h);
     ray.setAttribute('gradientTransform','translate('+(-112+phase*1392)+' 0)');
     portrait.style.setProperty('--photo',paused?0:clamp((portrait.getBoundingClientRect().top-h*.44)/h,-.5,.5));
     for(const {node,y} of sections){
       const v=paused?1:clamp((s+h-y)/Math.min(h*.26,185));
       node.style.setProperty('--appear',(1-(1-v)**3).toFixed(3));
     }
   }
   if(!visible||pilot.hidden){
     current?.el.classList.remove('active');focused?.classList.remove('lit');current=focused=null;return;
   }
   if(dt>=.029||paused||!prev||current!==(p.stop?.el?p.stop:null)){
     prev=now;if(!paused)elapsed+=dt;
     pose(p,dt);
   }
   if(!paused)wake();
 }
 function wake(){if(!raf)raf=requestAnimationFrame(update)}
 function refresh(){dirty=true;wake()}
 document.addEventListener('visibilitychange',wake);
 new MutationObserver(refresh).observe(modal,{attributes:true,attributeFilter:['open']});
 window.addEventListener('scroll',wake,{passive:true});
 window.addEventListener('resize',refresh);
 document.addEventListener('motionmode',refresh);
 document.addEventListener('cardsready',refresh);
 $('#view').addEventListener('click',refresh);
 new ResizeObserver(refresh).observe(document.body);
 document.fonts.ready.then(refresh);
 $('.introText').addEventListener('animationend',e=>{if(e.target.matches('.actions'))e.currentTarget.classList.add('started')});
 document.addEventListener('motionmode',()=>{if(paused)$('.introText').classList.add('started')});
 init();refresh();document.documentElement.classList.add('enhanced');
})();
