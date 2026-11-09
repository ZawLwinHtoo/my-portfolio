from pathlib import Path
p=Path('dist/collection.js');s=p.read_text(encoding='utf-8');a=s.index(' function render(){');b=s.index(' async function getJson',a);old=s[a:b];card=old[old.index("   const card=element"):old.index('card.append(visual,copy);fragment.append(card);')];s=s[:a]+''' let selectedName='',visible=[],ringPage=0;
 function makeCard(p){
'''+card+'''card.append(visual,copy);return card;
 }
 function choose(name,fade=true){
  const p=visible.find(p=>p.name===name);if(!p||selectedName===name&&fade)return;
  selectedName=name;
  const center=grid.querySelector('.still-center');if(!center)return;
  center.replaceChildren(makeCard(p));
  if(fade&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&center.animate){center.getAnimations().forEach(a=>a.cancel());center.animate([{opacity:.35},{opacity:1}],{duration:180,easing:'ease-out'});}
  grid.querySelectorAll('.still-node').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.name===name)));
  const status=grid.querySelector('.still-selection');status.textContent=p.title;
  const picker=grid.querySelector('.still-picker');picker.value=name;
 }
 function placeNodes(){
  const mobile=window.innerWidth<=700,rx=grid.clientWidth*(mobile?.38:.43),ry=mobile?157:325;
  grid.style.setProperty('--ring-rx',rx+'px');grid.style.setProperty('--ring-ry',ry+'px');
  const nodes=[...grid.querySelectorAll('.still-node')];nodes.forEach((n,i)=>{const angle=(-90+i*360/nodes.length)*Math.PI/180;n.style.transform=`translate(${Math.cos(angle)*rx}px,${Math.sin(angle)*ry}px)`;});
 }
 function render(){
  const query=search.value.trim().toLowerCase(),lang=language.value;
  const values=[...new Set(projects.map(p=>p.language))].sort();language.replaceChildren(new Option('All languages',''),...values.map(v=>new Option(v,v)));language.value=values.includes(lang)?lang:'';
  visible=projects.filter(p=>(!language.value||p.language===language.value)&&`${p.title} ${p.name} ${p.description} ${p.language}`.toLowerCase().includes(query));
  // Keep a readable ring as the collection grows. Extra projects use further pages.
  const pageSize=visible.length<=16?16:12,pages=Math.max(1,Math.ceil(visible.length/pageSize));ringPage=Math.min(ringPage,pages-1);
  const pageItems=visible.slice(ringPage*pageSize,(ringPage+1)*pageSize);
  if(!pageItems.some(p=>p.name===selectedName))selectedName=pageItems[0]?.name||'';
  grid.classList.add('stationary-gallery');grid.replaceChildren();
  document.getElementById('collection-count').textContent=`${visible.length} of ${projects.length} public repositories`;document.getElementById('collection-empty').hidden=visible.length!==0;
  if(!visible.length){grid.hidden=true;return;}grid.hidden=false;
  const track=element('div','still-track');track.setAttribute('aria-hidden','true');grid.append(track);
  const center=element('div','still-center');grid.append(center);
  for(const p of pageItems){const button=element('button','still-node');button.type='button';button.dataset.name=p.name;button.setAttribute('aria-label',`Show ${p.title}`);button.setAttribute('aria-pressed','false');
   const thumb=element('span','still-thumb',p.language==='JavaScript'?'JS':p.language==='Python'?'Py':p.language==='Other'?'Git':p.language);const image=p.image&&validUrl(p.image);if(image){const img=new Image();img.alt='';img.loading='lazy';img.onerror=()=>img.remove();img.src=image;thumb.append(img);}button.append(thumb,element('span','still-label',p.title));button.addEventListener('click',()=>choose(p.name));grid.append(button);
  }
  const controls=element('div','still-controls');const previous=element('button','','←'),next=element('button','','→');previous.type=next.type='button';previous.setAttribute('aria-label','Previous project');next.setAttribute('aria-label','Next project');
  function step(offset){const idx=visible.findIndex(p=>p.name===selectedName),target=visible[(idx+offset+visible.length)%visible.length];const targetPage=Math.floor(visible.indexOf(target)/pageSize);if(targetPage!==ringPage){ringPage=targetPage;selectedName=target.name;render();}else choose(target.name);}
  previous.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));const status=element('span','still-selection');status.setAttribute('aria-live','polite');controls.append(previous,status,next);grid.append(controls);
  const label=element('label','still-jump','Jump to project');const picker=element('select','still-picker');visible.forEach(p=>picker.append(new Option(p.title,p.name)));picker.addEventListener('change',()=>{const p=visible.find(p=>p.name===picker.value);ringPage=Math.floor(visible.indexOf(p)/pageSize);selectedName=p.name;render();});label.append(picker);grid.append(label);
  if(pages>1){const pageControls=element('div','still-pages');const back=element('button','','Previous circle'),forward=element('button','','Next circle');back.type=forward.type='button';back.disabled=ringPage===0;forward.disabled=ringPage===pages-1;back.addEventListener('click',()=>{ringPage--;render();});forward.addEventListener('click',()=>{ringPage++;render();});pageControls.append(back,element('span','',`Circle ${ringPage+1} of ${pages}`),forward);grid.append(pageControls);}
  choose(selectedName,false);placeNodes();
 }
 window.addEventListener('resize',placeNodes);
'''+s[b:];p.write_text(s,encoding='utf-8')
p=Path('dist/index.html');s=p.read_text(encoding='utf-8');s=s.replace('<link rel="stylesheet" href="collection.css">','<link rel="stylesheet" href="collection.css"><link rel="stylesheet" href="still-ring.css">');s=s.replace('Software, interfaces, and things learned along the way.','Choose a project around the circle to explore its work.');p.write_text(s,encoding='utf-8')
