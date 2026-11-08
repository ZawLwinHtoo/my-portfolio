(() => {
 const data=JSON.parse(document.getElementById('project-data').textContent);
 const nodes=[...document.querySelectorAll('.orbit-node')], stage=document.querySelector('.universe'),card=document.querySelector('.planet-focus');
 const wrap=(body)=>`<svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
 const artwork={
 route:'<path d="M15 90L95 130L185 80L105 40Z" fill="currentColor" opacity=".08"/><path d="M30 85L80 110L130 85L105 70L150 45" stroke-dasharray="4 4"/><path d="M40 75V40L60 30L80 40V75L60 85Z M40 40L60 50L80 40M60 50V85"/><path d="M125 78V58L145 48L165 58V78L145 88Z M125 58L145 68L165 58M145 68V88"/><circle cx="95" cy="103" r="5" fill="currentColor"/><path d="M98 45V15M90 23L98 15L106 23"/>',
 menu:'<g transform="rotate(-12 80 70)"><rect x="40" y="15" width="85" height="110" rx="3" fill="currentColor" opacity=".08"/><rect x="40" y="15" width="85" height="110" rx="3"/><path d="M56 36H108M56 46H87M56 77H90M56 87H105M56 97H94"/><circle cx="80" cy="61" r="7"/></g><circle cx="142" cy="87" r="31"/><circle cx="142" cy="87" r="24" opacity=".4"/><path d="M180 57V115M174 57V72H186V57"/>',
 pipeline:'<path d="M30 70H170" stroke-dasharray="4 5"/><rect x="15" y="50" width="35" height="40" rx="5"/><path d="M24 70L30 76L41 63"/><rect x="82" y="50" width="35" height="40" rx="5"/><path d="M89 63L109 77M109 63L89 77"/><rect x="150" y="50" width="35" height="40" rx="5"/><path d="M159 71L168 62L177 71M168 62V81"/><path d="M100 42V22H167V42M32 98V118H100V98" opacity=".4"/>',
 vision:'<path d="M10 88L128 25L190 60L73 123Z" fill="currentColor" opacity=".08"/><path d="M10 88L128 25L190 60L73 123ZM30 89L147 36M50 100L167 47M70 111L187 58" opacity=".5"/><path d="M76 50H65V95H125V50H114M76 50H114"/><path d="M84 63L102 70L93 80L111 88"/><path d="M30 15V30M22 22H38M167 110V125M159 117H175"/>',
 board:'<rect x="15" y="22" width="170" height="98" rx="6" opacity=".5"/><path d="M15 38H185"/><circle cx="25" cy="30" r="1"/><g transform="rotate(-8 62 75)"><rect x="34" y="53" width="52" height="48" fill="currentColor" opacity=".15"/><rect x="34" y="53" width="52" height="48"/><path d="M43 66H72M43 75H65"/></g><circle cx="130" cy="70" r="18"/><path d="M88 85Q102 106 123 91M143 90L160 99L150 101L145 113Z"/>',
 network:'<path d="M100 70L38 30M100 70L162 30M100 70L38 110M100 70L162 110" stroke-dasharray="5 5"/><circle cx="100" cy="70" r="22" fill="currentColor" opacity=".15"/><circle cx="100" cy="70" r="22"/><rect x="20" y="17" width="36" height="26" rx="4"/><rect x="144" y="17" width="36" height="26" rx="4"/><rect x="20" y="97" width="36" height="26" rx="4"/><rect x="144" y="97" width="36" height="26" rx="4"/><path d="M90 70H110M100 60V80"/>',
 globe:'<circle cx="90" cy="70" r="50"/><ellipse cx="90" cy="70" rx="23" ry="50"/><path d="M40 70H140M48 45H132M48 95H132" opacity=".5"/><path d="M148 16V46M133 31H163" stroke-width="6"/><path d="M150 100H178M168 90L178 100L168 110"/><circle cx="67" cy="52" r="4" fill="currentColor"/><path d="M67 52Q112 20 124 80" stroke-dasharray="3 4"/>',
 code:'<rect x="20" y="20" width="160" height="100" rx="6"/><path d="M20 38H180"/><path d="M65 58L48 78L65 98M135 58L152 78L135 98M108 53L92 103" stroke-width="4"/><circle cx="30" cy="29" r="1"/><circle cx="38" cy="29" r="1"/>',
 web:'<rect x="20" y="20" width="160" height="100" rx="5"/><path d="M20 38H180"/><rect x="33" y="50" width="75" height="27" fill="currentColor" opacity=".15"/><path d="M33 89H109M33 98H89"/><rect x="123" y="50" width="43" height="55" rx="3"/><circle cx="144" cy="70" r="10"/><path d="M133 91H155"/>',
 parking:'<path d="M22 110V45H178V110M22 78H178M74 45V110M126 45V110" opacity=".4"/><rect x="35" y="45" width="25" height="48" rx="8"/><rect x="140" y="45" width="25" height="48" rx="8"/><path d="M39 57H56M144 57H161M39 80H56M144 80H161"/><path d="M96 92V52M88 62L96 52L104 62"/><circle cx="101" cy="22" r="17"/><path d="M97 31V14H104Q113 22 104 24H97"/>',
 academic:'<path d="M20 50L100 18L180 50L100 82ZM52 64V93Q100 122 148 93V64M180 50V98"/><path d="M74 68L100 58L126 68" opacity=".4"/><path d="M79 107L92 120L116 96" stroke-width="4"/>',
 profile:'<rect x="30" y="15" width="140" height="110" rx="7"/><circle cx="76" cy="58" r="19"/><path d="M45 103Q76 68 107 103M115 47H153M115 60H145M115 80H153M115 93H142"/>',
 files:'<path d="M35 35V20H90L103 35H165V115H35Z" opacity=".45"/><path d="M22 52V37H77L90 52H152V128H22Z" fill="currentColor" opacity=".1"/><path d="M22 52V37H77L90 52H152V128H22Z"/><path d="M65 88L83 70L101 88M83 70V111M55 111H111"/>',
 };
 nodes.forEach((node,i)=>node.querySelector('.node-art').innerHTML=wrap(artwork[data[i].art]));
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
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
