(() => {
 const owner='ZawLwinHtoo',cacheKey='zlh-public-projects-v1',ttl=6*60*60*1000;
 const snapshot=JSON.parse(document.getElementById('collection-snapshot').textContent);
 const config=new Map(snapshot.items.map(p=>[p.name,p]));
 const refresh=document.getElementById('collection-refresh'),sync=document.getElementById('collection-sync');
 let projects=snapshot.items,lastSync=0,busy=false;
 function validUrl(value){try{const u=new URL(value,location.href);return u.protocol==='https:'||u.origin===location.origin?u.href:null;}catch{return null;}}
 function validRepo(p){return p&&typeof p.name==='string'&&typeof p.description==='string'&&p.url===`https://github.com/${owner}/${p.name}`&&typeof p.language==='string';}
 try{const cached=JSON.parse(localStorage.getItem(cacheKey));if(cached&&Number.isFinite(cached.time)&&Array.isArray(cached.items)&&cached.items.every(validRepo)){projects=cached.items;lastSync=cached.items.some(p=>!p.created_at)?0:cached.time;}}catch{}
 window.portfolioRepositoryState={items:projects,source:lastSync?'cached':'snapshot'};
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
   window.portfolioRepositoryState={items:projects,source:'live'};window.dispatchEvent(new CustomEvent('portfolio:repositories',{detail:projects}));sync.textContent='Up to date with public GitHub repositories';
  }catch{sync.textContent='Showing saved projects · GitHub is temporarily unavailable';window.dispatchEvent(new CustomEvent('portfolio:repository-status',{detail:'offline'}));}
  finally{busy=false;refresh.disabled=false;refresh.textContent='Refresh projects ↻';}
 }
refresh.addEventListener('click',()=>update(true));document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});if(lastSync)sync.textContent='Showing recently synced GitHub projects';update();setInterval(()=>{if(!document.hidden)update();},60000);
})();