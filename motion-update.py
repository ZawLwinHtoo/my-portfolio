from pathlib import Path
p=Path('dist/universe.js');s=p.read_text(encoding='utf-8');a=s.index(' let selected=0, rotation=0;');s=s[:a]+''' const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const content=document.createElement('div');content.className='focus-content';
 [...card.children].forEach(child=>content.append(child));card.append(content);
 let selected=0,rotation=0,target=0,velocity=0,frame=0,last=0,rx=0,ry=0,initialized=false;
 let ghost=null,transitions=[];
 function stopTransitions(){transitions.forEach(a=>a.cancel());transitions=[];ghost?.remove();ghost=null;}
 function measure(){const mobile=window.innerWidth<=700;rx=mobile?Math.min(stage.clientWidth*.38,195):stage.clientWidth*.415;ry=mobile?158:stage.clientHeight*.405;stage.style.setProperty('--rx',rx+'px');stage.style.setProperty('--ry',ry+'px');paint();}
 function paint(){nodes.forEach((node,i)=>{const angle=(i*360/data.length+rotation+90)*Math.PI/180;node.style.transform=`translate3d(${Math.cos(angle)*rx}px,${Math.sin(angle)*ry}px,0)`;});}
 function finishOrbit(){cancelAnimationFrame(frame);frame=0;last=0;velocity=0;rotation=target;paint();stage.classList.remove('orbit-moving');}
 function tick(now){
   frame=0;
   const dt=last?Math.min((now-last)/1000,.05):1/60;last=now;
   // Critically damped angular spring: icons follow the ellipse at every frame.
   const steps=Math.ceil(dt/(1/120)),h=dt/steps;
   for(let i=0;i<steps;i++){velocity+=(100*(target-rotation)-20*velocity)*h;rotation+=velocity*h;}
   paint();
   if(Math.abs(target-rotation)<.015&&Math.abs(velocity)<.08){finishOrbit();return;}
   frame=requestAnimationFrame(tick);
 }
 function moveOrbit(){if(motion.matches||document.hidden){finishOrbit();return;}stage.classList.add('orbit-moving');if(!frame){last=0;frame=requestAnimationFrame(tick);}}
 function updateContent(p){
   card.style.setProperty('--planet-color',p.color);stage.style.setProperty('--active-color',p.color);
   document.getElementById('planet-category').textContent=p.category.toUpperCase();
   document.getElementById('planet-number').textContent=String(selected+1).padStart(2,'0')+' / '+data.length;
   document.getElementById('planet-visual').innerHTML=wrap(artwork[p.art]);
   document.getElementById('planet-title').textContent=p.title;
   document.getElementById('planet-description').textContent=p.description;
   document.getElementById('planet-language').textContent=p.language+(p.fork?' · Fork':'');
   document.getElementById('planet-source').href=p.url;
   document.getElementById('planet-note').textContent=p.note;
 }
 function select(index){
   const next=(index+data.length)%data.length;
   if(initialized&&next===selected)return;
   let delta=next-selected;if(delta>data.length/2)delta-=data.length;if(delta<-data.length/2)delta+=data.length;
   const direction=delta<0?-1:1;
   // Retarget from the current angle, avoiding extra revolutions after quick clicks.
   let desired=-next*360/data.length;
   desired+=Math.round((rotation-desired)/360)*360;
   target=desired;selected=next;
   stopTransitions();
   const animate=initialized&&!motion.matches&&typeof content.animate==='function';
   if(animate){
     ghost=content.cloneNode(true);ghost.classList.add('focus-ghost');ghost.setAttribute('aria-hidden','true');ghost.inert=true;
     ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));card.append(ghost);
   }
   updateContent(data[selected]);
   nodes.forEach((node,i)=>node.setAttribute('aria-pressed',String(i===selected)));
   document.getElementById('orbit-status').textContent=String(selected+1).padStart(2,'0')+' / '+data.length+' · '+data[selected].title;
   document.getElementById('orbit-select').value=String(selected);
   if(animate){
     const leaving=ghost;
     const exit=leaving.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:`translateY(${-direction*12}px)`}],{duration:190,easing:'ease-out',fill:'forwards'});
     const enter=content.animate([{opacity:0,transform:`translateY(${direction*16}px)`},{opacity:1,transform:'translateY(0)'}],{duration:350,easing:'cubic-bezier(.16,1,.3,1)'});
     transitions=[exit,enter];exit.onfinish=()=>{leaving.remove();if(ghost===leaving)ghost=null;};
     const art=document.querySelector('#planet-visual svg');
     if(art)transitions.push(art.animate([{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:500,easing:'cubic-bezier(.16,1,.3,1)'}));
   }
   if(!initialized){rotation=target;paint();initialized=true;}else moveOrbit();
 }
 nodes.forEach((node,i)=>node.addEventListener('click',()=>select(i)));
 document.getElementById('orbit-prev').addEventListener('click',()=>select(selected-1));
 document.getElementById('orbit-next').addEventListener('click',()=>select(selected+1));
 document.getElementById('orbit-select').addEventListener('change',e=>select(Number(e.target.value)));
 stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(selected+(e.key==='ArrowRight'?1:-1));nodes[selected].focus({preventScroll:true});}});
 motion.addEventListener('change',()=>{if(motion.matches){stopTransitions();finishOrbit();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopTransitions();finishOrbit();}});
 window.addEventListener('resize',measure);measure();select(0);
})();
''';p.write_text(s,encoding='utf-8')
p=Path('dist/universe.css');s=p.read_text(encoding='utf-8');s=s.replace('transition:transform .9s cubic-bezier(.22,.8,.24,1)','transition:none');s=s.replace('.planet-focus.switching .planet-visual svg{animation:planet-in .5s ease both}','');s+='''
/* Orbit motion is integrated in angle space, keeping every node on the ring. */
.orbit-moving .orbit-node{will-change:transform}.orbit-node .node-art{transition:box-shadow .35s,border-color .35s,transform .35s}.orbit-node[aria-pressed=true] .node-art{transform:scale(1.08)}.focus-content{position:relative;z-index:1;min-height:410px}.focus-ghost{position:absolute;inset:0;pointer-events:none;z-index:2}.focus-content .focus-copy h3{min-height:76px;display:flex;align-items:center;margin-top:0;margin-bottom:4px}.focus-content .focus-copy>p{min-height:87px}.planet-focus{transition:border-color .5s,box-shadow .5s;box-shadow:0 30px 90px #0008,0 0 65px color-mix(in srgb,var(--planet-color) 7%,transparent)}.orbit-lines{transition:border-color .5s;border-color:color-mix(in srgb,var(--active-color,#d4f595) 24%,transparent)}
@media(max-width:1050px){.focus-content{min-height:395px}.focus-content .focus-copy h3{min-height:68px}.focus-content .focus-copy>p{min-height:80px}}
@media(max-width:700px){.universe{height:800px}.focus-content{min-height:325px}.focus-content .focus-copy h3{min-height:61px}.focus-content .focus-copy>p{min-height:75px}}
@media(prefers-reduced-motion:reduce){.orbit-node .node-art,.orbit-lines,.planet-focus{transition:none}}
''';p.write_text(s,encoding='utf-8')
