(() => {
 const owner='ZawLwinHtoo',cacheKey='zlh-public-projects-v1',ttl=6*60*60*1000;
 const snapshot=JSON.parse(document.getElementById('collection-snapshot').textContent);
 const config=new Map(snapshot.items.map(p=>[p.name,p]));
 const grid=document.getElementById('collection-grid'),search=document.getElementById('collection-search'),language=document.getElementById('collection-language'),refresh=document.getElementById('collection-refresh'),sync=document.getElementById('collection-sync');
 let projects=snapshot.items,lastSync=0,busy=false;
 function validUrl(value){try{const u=new URL(value,location.href);return u.protocol==='https:'||u.origin===location.origin?u.href:null;}catch{return null;}}
 function validRepo(p){return p&&typeof p.name==='string'&&typeof p.description==='string'&&p.url===`https://github.com/${owner}/${p.name}`&&typeof p.language==='string';}
 try{const cached=JSON.parse(localStorage.getItem(cacheKey));if(cached&&Number.isFinite(cached.time)&&Array.isArray(cached.items)&&cached.items.every(validRepo)){projects=cached.items;lastSync=cached.items.some(p=>!p.created_at)?0:cached.time;}}catch{}
 window.portfolioRepositoryState={items:projects,source:lastSync?'cached':'snapshot'};
 function element(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;}
 function link(url,label,cls){const el=element('a',cls,label);el.href=url;el.target='_blank';el.rel='noopener noreferrer';return el;}
 function sourceVisual(p){const box=element('div','file-preview');box.append(element('span','file-heading',p.name+' /'));const files=Array.isArray(p.files)&&p.files.length?p.files:[`Branch: ${p.branch||'main'}`,`Language: ${p.language}`,p.fork?'Forked repository':'Original public repository','Open GitHub to explore the source'];files.slice(0,7).forEach(file=>box.append(element('span','',String(file))));return box;}
 let selectedName='lannpya-ai',visible=[],ringPage=0,lens='all';
 function lensMatch(p){const x=`${p.name} ${p.title} ${p.description} ${(p.files||[]).join(' ')}`.toLowerCase();return lens==='all'||(lens==='backend'&&/backend|api|server|dispatch|delivery|parking|logistics|data/.test(x))||(lens==='realtime'&&/real.time|websocket|whiteboard|collab|redis|shared/.test(x))||(lens==='vision'&&/vision|yolo|opencv|detect|camera|conveyor/.test(x))||(lens==='web'&&/web|frontend|interface|menu|html|css/.test(x));}
 let ringAngle=0,orbitFrame=0,rx=0,ry=0;
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 function paintRing(){const nodes=[...grid.querySelectorAll('.still-node')];nodes.forEach((node,i)=>{const angle=(-90+i*360/nodes.length+ringAngle)*Math.PI/180;node.style.transform=`translate3d(${Math.cos(angle)*rx}px,${Math.sin(angle)*ry}px,0)`;});}
 function alignSelected(animate){
  const nodes=[...grid.querySelectorAll('.still-node')],index=nodes.findIndex(n=>n.dataset.name===selectedName);
  cancelAnimationFrame(orbitFrame);orbitFrame=0;if(index<0)return;
  let target=-index*360/nodes.length;target+=Math.round((ringAngle-target)/360)*360;
  const from=ringAngle,distance=target-from;
  if(!animate||reducedMotion.matches||Math.abs(distance)<.01){ringAngle=target;paintRing();return;}
  const duration=420+Math.abs(distance)/180*220;
  let started=null;
  function tick(now){if(started===null)started=now;const t=Math.min((now-started)/duration,1);const ease=(1-Math.cos(Math.PI*t))/2;ringAngle=from+distance*ease;paintRing();if(t<1)orbitFrame=requestAnimationFrame(tick);else{orbitFrame=0;ringAngle=target;paintRing();}}
  orbitFrame=requestAnimationFrame(tick);
 }
 reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)alignSelected(false);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)alignSelected(false);});
 function projectKind(p){const n=p.name.toLowerCase();if(n.includes('lannpya')||n.includes('parking')||n.includes('rescura'))return 'routes';if(n.includes('conveyor'))return 'vision';if(n.includes('whiteboard')||n.includes('colladraw'))return 'network';if(n.includes('menu')||n.includes('web'))return 'interface';return 'code';}
 function graphic(p,small=false){
  const kind=projectKind(p),art=element('div',`project-art art-${kind}${small?' art-small':''}`);art.setAttribute('aria-hidden','true');
  let hash=0;for(const c of p.name)hash=(hash*31+c.charCodeAt(0))>>>0;
  art.style.setProperty('--project-hue',String(225+(hash%45)));
  const top=element('div','art-top');top.append(element('span','','SOURCE / '+p.language.toUpperCase()),element('span','',p.fork?'FORK':'PUBLIC REPOSITORY'));
  const body=element('div','repo-art-body');
  const image=p.image&&validUrl(p.image);
  if(image){const img=new Image();img.className='repo-art-image';img.alt='';img.onload=()=>body.prepend(img);img.src=image;}
  const contents=element('div','repo-art-files');contents.append(element('span','repo-art-label','IN THIS REPOSITORY'));
  const files=(Array.isArray(p.files)?p.files:[]).filter(f=>!String(f).startsWith('.')).slice(0,small?2:4);
  if(files.length)files.forEach(f=>contents.append(element('span','repo-art-file','↳ '+String(f))));else contents.append(element('span','repo-art-file',p.name+'/'));
  body.append(contents);const bottom=element('div','art-bottom');bottom.append(element('span','',p.title),element('span','','↗'));art.append(top,body,bottom);return art;
 }
 function makeCard(p){
   const card=element('article','collection-card'),visual=link(p.url,'','collection-visual');visual.setAttribute('aria-label',`View ${p.title} source`);visual.append(graphic(p));
   const copy=element('div','collection-copy'),meta=element('div','collection-meta');meta.append(element('span','',p.language),element('span','',p.fork?'Fork':'Original repository'));
   copy.append(meta,element('h3','',p.title),element('p','',p.description),link(p.url,'View repository ↗'));
   const homepage=validUrl(p.homepage);if(p.homepage&&homepage)copy.append(link(homepage,'Project website ↗'));
   card.append(visual,copy);return card;
 }
 function choose(name,fade=true){
  const p=visible.find(p=>p.name===name);if(!p||selectedName===name&&fade)return;
  selectedName=name;
  const center=grid.querySelector('.still-center');if(!center)return;
  const projectCard=makeCard(p),story=grid.querySelector('.studio-story');
  const ringFeature=grid.querySelector('.ring-feature');if(ringFeature){ringFeature.replaceChildren(graphic(p,true),element('span','ring-feature-caption','SELECTED PROJECT'));}
  const copy=projectCard.querySelector('.collection-copy');
  center.replaceChildren(projectCard);
  if(story){
   const index=visible.findIndex(item=>item.name===name)+1;
   const heading=element('p','studio-eyebrow',`PROJECT ${String(index).padStart(2,'0')} / ${String(visible.length).padStart(2,'0')}`);
   const repoName=element('p','studio-repo-name',p.name);
   story.replaceChildren(heading,copy,repoName);
   if(fade&&!reducedMotion.matches&&story.animate){story.getAnimations().forEach(a=>a.cancel());story.animate([{opacity:.35},{opacity:1}],{duration:220,easing:'ease-out'});}
  }
  if(fade&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&center.animate){center.getAnimations().forEach(a=>a.cancel());center.animate([{opacity:.35},{opacity:1}],{duration:180,easing:'ease-out'});}
  grid.querySelectorAll('.still-node').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.name===name)));
  const status=grid.querySelector('.still-selection');status.textContent=p.title;
  const picker=grid.querySelector('.still-picker');picker.value=name;
  alignSelected(fade);
 }
 function placeNodes(){
  const mobile=window.innerWidth<=540;rx=grid.clientWidth*(mobile?.37:.385);ry=mobile?145:190;
  grid.style.setProperty('--ring-rx',rx+'px');grid.style.setProperty('--ring-ry',ry+'px');paintRing();
 }
 function render(){
  const query=search.value.trim().toLowerCase(),lang=language.value;
  const values=[...new Set(projects.map(p=>p.language))].sort();language.replaceChildren(new Option('All languages',''),...values.map(v=>new Option(v,v)));language.value=values.includes(lang)?lang:'';
  visible=projects.filter(p=>lensMatch(p)&&(!language.value||p.language===language.value)&&`${p.title} ${p.name} ${p.description} ${p.language}`.toLowerCase().includes(query));
  // Keep a readable ring as the collection grows. Extra projects use further pages.
  const pageSize=visible.length<=16?16:12,pages=Math.max(1,Math.ceil(visible.length/pageSize));ringPage=Math.min(ringPage,pages-1);
  const pageItems=visible.slice(ringPage*pageSize,(ringPage+1)*pageSize);
  if(!pageItems.some(p=>p.name===selectedName))selectedName=pageItems[0]?.name||'';
  cancelAnimationFrame(orbitFrame);orbitFrame=0;grid.classList.add('stationary-gallery');grid.replaceChildren();
  document.getElementById('collection-count').textContent=`${visible.length} of ${projects.length} public repositories`;document.getElementById('collection-empty').hidden=visible.length!==0;
  if(!visible.length){grid.hidden=true;return;}grid.hidden=false;
  const track=element('div','still-track');track.setAttribute('aria-hidden','true');grid.append(track);
  const feature=element('div','ring-feature');feature.setAttribute('aria-hidden','true');grid.append(feature);
  const marker=element('div','ring-marker','SELECTED PROJECT');marker.setAttribute('aria-hidden','true');grid.append(marker);
  const story=element('aside','studio-story');story.setAttribute('aria-label','Selected project details');grid.append(story);
  const center=element('div','still-center');grid.append(center);
  for(const p of pageItems){const button=element('button','still-node');button.type='button';button.dataset.name=p.name;button.dataset.order=String(pageItems.indexOf(p)+1).padStart(2,'0');button.setAttribute('aria-label',`Show ${p.title}`);button.setAttribute('aria-pressed','false');
   const thumb=element('span',`still-thumb thumb-${projectKind(p)}`);const icon=element('span','thumb-symbol',({routes:'↗',vision:'◉',network:'✣',interface:'▦',code:'⌘'})[projectKind(p)]);thumb.append(icon);button.append(thumb,element('span','still-label',p.title));button.addEventListener('click',()=>choose(p.name));grid.append(button);
  }
  const controls=element('div','still-controls');const previous=element('button','','←'),next=element('button','','→');previous.type=next.type='button';previous.setAttribute('aria-label','Previous project');next.setAttribute('aria-label','Next project');
  function step(offset){const idx=visible.findIndex(p=>p.name===selectedName),target=visible[(idx+offset+visible.length)%visible.length];const targetPage=Math.floor(visible.indexOf(target)/pageSize);if(targetPage!==ringPage){ringPage=targetPage;selectedName=target.name;render();}else choose(target.name);}
  previous.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));const status=element('span','still-selection');status.setAttribute('aria-live','polite');controls.append(previous,status,next);grid.append(controls);
  const label=element('label','still-jump','Jump to project');const picker=element('select','still-picker');visible.forEach(p=>picker.append(new Option(p.title,p.name)));picker.addEventListener('change',()=>{const p=visible.find(p=>p.name===picker.value);const nextPage=Math.floor(visible.indexOf(p)/pageSize);if(nextPage===ringPage){choose(p.name);}else{ringPage=nextPage;selectedName=p.name;render();}});label.append(picker);grid.append(label);
  if(pages>1){const pageControls=element('div','still-pages');const back=element('button','','Previous circle'),forward=element('button','','Next circle');back.type=forward.type='button';back.disabled=ringPage===0;forward.disabled=ringPage===pages-1;back.addEventListener('click',()=>{ringPage--;render();});forward.addEventListener('click',()=>{ringPage++;render();});pageControls.append(back,element('span','',`Circle ${ringPage+1} of ${pages}`),forward);grid.append(pageControls);}
  placeNodes();choose(selectedName,false);
 }
 window.addEventListener('resize',placeNodes);
 async function getJson(url){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);try{const r=await fetch(url,{signal:controller.signal,headers:{Accept:'application/vnd.github+json'}});if(!r.ok)throw new Error('GitHub unavailable');return await r.json();}finally{clearTimeout(timer);}}
 async function update(force=false){
  if(busy||(!force&&Date.now()-lastSync<ttl))return;
  busy=true;refresh.disabled=true;refresh.textContent='Refreshing…';sync.textContent='Checking public GitHub repositories…';
  try{
   let repos=[];
   for(let page=1;;page++){const batch=await getJson(`https://api.github.com/users/${owner}/repos?per_page=100&sort=updated&page=${page}`);if(!Array.isArray(batch))throw new Error('Invalid response');repos.push(...batch);if(batch.length<100)break;}
   const previous=new Map(projects.map(p=>[p.name,p]));
   const next= repos.filter(r=>!r.private&&r.owner?.login?.toLowerCase()===owner.toLowerCase()).map(r=>{
    const c=config.get(r.name)||{},prior=previous.get(r.name)||{};
    return {name:r.name,title:c.title||r.name.replace(/[-_]+/g,' '),description:c.description||r.description||'Explore the source and project files on GitHub.',language:r.language||'Other',fork:Boolean(r.fork),url:`https://github.com/${owner}/${r.name}`,homepage:r.homepage||'',branch:r.default_branch,updated:r.updated_at,created_at:r.created_at,files:c.files||prior.files||[],image:c.image||prior.image||`https://raw.githubusercontent.com/${owner}/${encodeURIComponent(r.name)}/${encodeURIComponent(r.default_branch)}/.github/portfolio.png`,imageLabel:c.imageLabel||'Project cover from the repository'};
   });
   // Enrich new projects with real source paths; failure leaves the metadata preview usable.
   const missing=next.filter(p=>!p.files.length);
   for(let i=0;i<missing.length;i+=3)await Promise.all(missing.slice(i,i+3).map(async p=>{try{const files=await getJson(`https://api.github.com/repos/${owner}/${encodeURIComponent(p.name)}/contents`);if(Array.isArray(files))p.files=files.filter(f=>!f.name.startsWith('.')).slice(0,7).map(f=>f.name+(f.type==='dir'?'/':''));}catch{}}));
   projects=next;lastSync=Date.now();try{localStorage.setItem(cacheKey,JSON.stringify({time:lastSync,items:projects}));}catch{}
   window.portfolioRepositoryState={items:projects,source:'live'};render();window.dispatchEvent(new CustomEvent('portfolio:repositories',{detail:projects}));sync.textContent='Up to date with public GitHub repositories';
  }catch{sync.textContent='Showing saved projects · GitHub is temporarily unavailable';window.dispatchEvent(new CustomEvent('portfolio:repository-status',{detail:'offline'}));}
  finally{busy=false;refresh.disabled=false;refresh.textContent='Refresh projects ↻';}
 }
 document.querySelectorAll('[data-lens]').forEach(button=>button.addEventListener('click',()=>{lens=button.dataset.lens;ringPage=0;search.value='';language.value='';document.querySelectorAll('[data-lens]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render();}));
 search.addEventListener('input',render);language.addEventListener('change',render);refresh.addEventListener('click',()=>update(true));document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
 render();if(lastSync)sync.textContent='Showing recently synced GitHub projects';update();
 setInterval(()=>{if(!document.hidden)update();},60000);
})();
