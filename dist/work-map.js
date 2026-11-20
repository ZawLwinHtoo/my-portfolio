(() => {
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='refined-3d.css?v=41';document.head.append(sheet);
 const hero=document.querySelector('.hero');const heroIntro=hero?.querySelector('.hero-grid>div:first-of-type');const heroAside=hero?.querySelector('.hero-aside');
 if(hero&&heroIntro&&heroAside&&!hero.querySelector('[data-hero-scene]')){
  heroIntro.classList.add('hero-intro');
  const title=heroIntro.querySelector('h1');
  const statement=document.createElement('p');statement.className='hero-statement';statement.innerHTML='An AI-native product engineer bridging <b>scalable technical architecture</b> with <b>viable business models.</b>';
  title?.insertAdjacentElement('afterend',statement);
  const mainAction=heroIntro.querySelector('.hero-actions .button');if(mainAction)mainAction.innerHTML='Explore the work <span>↘</span>';
  heroAside.replaceChildren();
  const model=document.createElement('div');model.className='hero-model';model.dataset.heroScene='';model.setAttribute('aria-label','Interactive three-dimensional model representing architecture, insight, and outcome');
  const label=document.createElement('p');label.className='model-label';label.textContent='SYSTEMS / INSIGHT / DELIVERY';
  const caption=document.createElement('div');caption.className='model-caption';caption.innerHTML='<b>Ideas, made tangible.</b><span>Scroll to disassemble. Move your cursor to explore.</span>';
  const controls=document.createElement('div');controls.className='model-controls';controls.setAttribute('aria-label','Visual system controls');controls.innerHTML='<span>VISUAL SYSTEM</span><div role="group" aria-label="Accent colour"><button type="button" data-scene-accent="violet" aria-pressed="true">Violet</button><button type="button" data-scene-accent="blue" aria-pressed="false">Blue</button><button type="button" data-scene-accent="coral" aria-pressed="false">Coral</button></div><div role="group" aria-label="Surface material"><button type="button" data-scene-material="glass" aria-pressed="true">Glass</button><button type="button" data-scene-material="solid" aria-pressed="false">Solid</button></div><button type="button" class="parts-toggle" data-scene-parts="true" aria-pressed="true">Parts: on</button>';
  const note=document.createElement('p');note.textContent='Software development projects spanning Python backends, real-time systems, and applied computer vision.';
  const link=document.createElement('a');link.className='text-link';link.href='#work';link.innerHTML='Explore my projects <span>↓</span>';
  model.append(label,caption,controls);heroAside.append(model,note,link);
  import('./hero-scene.js?v=41').catch(error=>console.warn('Hero 3D unavailable.',error));
 }
})();

(() => {
 const host=document.querySelector('.project-lens');if(!host)return;
 host.classList.add('work-map','unified-explorer');
 const intro=host.querySelector('.lens-copy');intro.querySelector('strong').textContent='Explore my work.';intro.querySelector('p').textContent='Find a project. Select a panel. Explore the source.';
 const search=document.getElementById('collection-search'),language=document.getElementById('collection-language'),count=document.getElementById('collection-count');
 const controls=document.querySelector('.collection-controls'),status=document.querySelector('.collection-status');host.append(controls,status);
 const stage=document.createElement('div');stage.className='map-stage';stage.setAttribute('aria-label','Project explorer');
 const nodes=document.createElement('div');nodes.className='map-nodes';nodes.setAttribute('role','group');nodes.setAttribute('aria-label','Select a project');stage.append(nodes);
 const empty=document.createElement('p');empty.className='map-empty';empty.textContent='No projects match these filters. Try another search, language, or category.';empty.hidden=true;empty.setAttribute('role','status');
 const pager=document.createElement('div');pager.className='map-pagination';const prev=document.createElement('button'),next=document.createElement('button'),pageLabel=document.createElement('span');prev.type=next.type='button';prev.textContent='← Previous';next.textContent='Next →';prev.setAttribute('aria-label','Previous project page');next.setAttribute('aria-label','Next project page');pageLabel.setAttribute('aria-live','polite');pager.append(prev,pageLabel,next);
 const detail=document.createElement('div');detail.className='map-detail';detail.setAttribute('aria-live','polite');detail.setAttribute('aria-label','Selected project details');host.append(stage,empty,pager,detail);
 const pageSize=3;let items=window.portfolioRepositoryState?.items||JSON.parse(document.getElementById('collection-snapshot').textContent).items,area='all',page=0,scene=null,shown=[],selectedName='lannpya-ai';
 const patterns={backend:/backend|api|server|dispatch|delivery|parking|logistics|data/,realtime:/real.time|websocket|whiteboard|collab|redis|shared/,vision:/vision|yolo|opencv|detect|camera|conveyor/,web:/web|frontend|interface|menu|html|css/};
 function matches(p){const text=`${p.name} ${p.title} ${p.description} ${p.language} ${(p.files||[]).join(' ')}`.toLowerCase();return (area==='all'||patterns[area]?.test(text))&&(!language.value||p.language===language.value)&&text.includes(search.value.trim().toLowerCase());}
 function fillLanguages(){const value=language.value;language.replaceChildren(new Option('All languages',''));[...new Set(items.map(p=>p.language||'Other'))].sort().forEach(x=>language.append(new Option(x,x)));if([...language.options].some(o=>o.value===value))language.value=value;}
 function safeLink(url){try{const u=new URL(url,location.href);return u.protocol==='https:'?u.href:null;}catch{return null;}}
 function select(p,index){selectedName=p.name;[...nodes.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));scene?.select(index);detail.replaceChildren();
  const meta=document.createElement('small');meta.textContent=`${p.language||'Other'} / ${p.fork?'FORKED REPOSITORY':'PUBLIC REPOSITORY'}`;
  const heading=document.createElement('h3');heading.textContent=p.title||p.name;
  const text=document.createElement('p');text.textContent=p.description;
  const links=document.createElement('div');links.className='map-links';
  for(const [url,label] of [[p.url,'View repository ↗'],[p.homepage,'Project website ↗']]){const href=url&&safeLink(url);if(!href)continue;const a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;links.append(a);}
  detail.append(meta,heading,text,links);
 }
 function render(){const filtered=items.filter(matches),pages=Math.max(1,Math.ceil(filtered.length/pageSize));page=Math.min(page,pages-1);shown=filtered.slice(page*pageSize,page*pageSize+pageSize);nodes.replaceChildren();
  shown.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.textContent=p.title||p.name;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>select(p,i));nodes.append(b);});
  scene?.setProjects(shown);count.textContent=`${filtered.length} of ${items.length} public repositories`;prev.disabled=page===0;next.disabled=page===pages-1;pageLabel.textContent=`${filtered.length?page*pageSize+1:0}–${Math.min((page+1)*pageSize,filtered.length)} of ${filtered.length} · Page ${page+1}/${pages}`;pager.hidden=filtered.length<=pageSize;empty.hidden=filtered.length!==0;stage.hidden=detail.hidden=filtered.length===0;
  if(shown.length){const index=Math.max(0,shown.findIndex(p=>p.name===selectedName));select(shown[index],index);}else detail.replaceChildren();
 }
 prev.addEventListener('click',()=>{if(page>0){page--;render();}});next.addEventListener('click',()=>{page++;render();});
 host.querySelectorAll('[data-lens]').forEach(b=>b.addEventListener('click',()=>{area=b.dataset.lens;page=0;host.querySelectorAll('[data-lens]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();}));
 search.addEventListener('input',()=>{page=0;render();});language.addEventListener('change',()=>{page=0;render();});window.addEventListener('portfolio:repositories',e=>{items=e.detail;fillLanguages();render();});fillLanguages();render();
 const observer=new IntersectionObserver(async entries=>{if(!entries[0].isIntersecting)return;observer.disconnect();try{const {createProjectScene}=await import('./project-scene.js?v=39');scene=createProjectScene(stage,i=>nodes.children[i]?.click());scene.setProjects(shown);scene.select(Math.max(0,shown.findIndex(p=>p.name===selectedName)));stage.classList.add('scene-ready');
 const toolbar=document.createElement('div');toolbar.className='scene-toolbar';const hint=document.createElement('span');hint.textContent='Select a panel to bring it forward';const pause=document.createElement('button');pause.type='button';pause.textContent='Reduce motion';pause.setAttribute('aria-pressed','false');pause.onclick=()=>{const value=pause.getAttribute('aria-pressed')!=='true';pause.setAttribute('aria-pressed',String(value));pause.textContent=value?'Enable motion':'Reduce motion';scene.setPaused(value);};toolbar.append(hint,pause);stage.prepend(toolbar);
 }catch(error){console.warn('3D unavailable; project buttons remain accessible.',error);stage.querySelector('canvas')?.remove();}},{rootMargin:'350px'});observer.observe(stage);
})();
