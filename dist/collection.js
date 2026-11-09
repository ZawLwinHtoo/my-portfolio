(() => {
 const owner='ZawLwinHtoo',cacheKey='zlh-public-projects-v1',ttl=6*60*60*1000;
 const snapshot=JSON.parse(document.getElementById('collection-snapshot').textContent);
 const config=new Map(snapshot.items.map(p=>[p.name,p]));
 const grid=document.getElementById('collection-grid'),search=document.getElementById('collection-search'),language=document.getElementById('collection-language'),refresh=document.getElementById('collection-refresh'),sync=document.getElementById('collection-sync');
 let projects=snapshot.items,lastSync=0,busy=false;
 function validUrl(value){try{const u=new URL(value,location.href);return u.protocol==='https:'||u.origin===location.origin?u.href:null;}catch{return null;}}
 function validRepo(p){return p&&typeof p.name==='string'&&typeof p.description==='string'&&p.url===`https://github.com/${owner}/${p.name}`&&typeof p.language==='string';}
 try{const cached=JSON.parse(localStorage.getItem(cacheKey));if(cached&&Number.isFinite(cached.time)&&Array.isArray(cached.items)&&cached.items.every(validRepo)){projects=cached.items;lastSync=cached.time;}}catch{}
 function element(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;}
 function link(url,label,cls){const el=element('a',cls,label);el.href=url;el.target='_blank';el.rel='noopener noreferrer';return el;}
 function sourceVisual(p){const box=element('div','file-preview');box.append(element('span','file-heading',p.name+' /'));const files=Array.isArray(p.files)&&p.files.length?p.files:[`Branch: ${p.branch||'main'}`,`Language: ${p.language}`,p.fork?'Forked repository':'Original public repository','Open GitHub to explore the source'];files.slice(0,7).forEach(file=>box.append(element('span','',String(file))));return box;}
 function render(){
  const query=search.value.trim().toLowerCase(),lang=language.value;
  const values=[...new Set(projects.map(p=>p.language))].sort();language.replaceChildren(new Option('All languages',''),...values.map(v=>new Option(v,v)));language.value=values.includes(lang)?lang:'';
  const shown=projects.filter(p=>(!language.value||p.language===language.value)&&`${p.title} ${p.name} ${p.description} ${p.language}`.toLowerCase().includes(query));
  const fragment=document.createDocumentFragment();
  for(const p of shown){
   const card=element('article','collection-card'),visual=link(p.url,'','collection-visual');visual.setAttribute('aria-label',`View ${p.title} source`);
   const fallback=sourceVisual(p);visual.append(fallback);
   const image=p.image&&validUrl(p.image);
   if(image){const img=new Image();img.loading='lazy';img.style.opacity='0';img.alt=p.imageLabel||`${p.title} project cover`;img.onload=()=>{fallback.hidden=true;img.style.opacity='1';};img.onerror=()=>{img.remove();visual.querySelector('.image-caption')?.remove();fallback.hidden=false;};img.src=image;visual.append(img);visual.append(element('span','image-caption',p.imageLabel||'Project cover from the repository'));}
   const copy=element('div','collection-copy'),meta=element('div','collection-meta');meta.append(element('span','',p.language),element('span','',p.fork?'Fork':'Original repository'));
   copy.append(meta,element('h3','',p.title),element('p','',p.description),link(p.url,'View repository ↗'));
   const homepage=validUrl(p.homepage);if(p.homepage&&homepage)copy.append(link(homepage,'Project website ↗'));
   card.append(visual,copy);fragment.append(card);
  }
  grid.replaceChildren(fragment);document.getElementById('collection-count').textContent=`${shown.length} of ${projects.length} public repositories`;document.getElementById('collection-empty').hidden=shown.length!==0;
 }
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
    return {name:r.name,title:c.title||r.name.replace(/[-_]+/g,' '),description:c.description||r.description||'Explore the source and project files on GitHub.',language:r.language||'Other',fork:Boolean(r.fork),url:`https://github.com/${owner}/${r.name}`,homepage:r.homepage||'',branch:r.default_branch,updated:r.updated_at,files:c.files||prior.files||[],image:c.image||prior.image||`https://raw.githubusercontent.com/${owner}/${encodeURIComponent(r.name)}/${encodeURIComponent(r.default_branch)}/.github/portfolio.png`,imageLabel:c.imageLabel||'Project cover from the repository'};
   });
   // Enrich new projects with real source paths; failure leaves the metadata preview usable.
   const missing=next.filter(p=>!p.files.length);
   for(let i=0;i<missing.length;i+=3)await Promise.all(missing.slice(i,i+3).map(async p=>{try{const files=await getJson(`https://api.github.com/repos/${owner}/${encodeURIComponent(p.name)}/contents`);if(Array.isArray(files))p.files=files.filter(f=>!f.name.startsWith('.')).slice(0,7).map(f=>f.name+(f.type==='dir'?'/':''));}catch{}}));
   projects=next;lastSync=Date.now();try{localStorage.setItem(cacheKey,JSON.stringify({time:lastSync,items:projects}));}catch{}
   render();sync.textContent='Up to date with public GitHub repositories';
  }catch{sync.textContent='Showing saved projects · GitHub is temporarily unavailable';}
  finally{busy=false;refresh.disabled=false;refresh.textContent='Refresh projects ↻';}
 }
 search.addEventListener('input',render);language.addEventListener('change',render);refresh.addEventListener('click',()=>update(true));document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
 render();if(lastSync)sync.textContent='Showing recently synced GitHub projects';update();
 setInterval(()=>{if(!document.hidden)update();},60000);
})();
