(() => {
 const list=document.getElementById('journey-list'),count=document.getElementById('journey-count'),more=document.getElementById('journey-more');if(!list)return;
 let profile;try{profile=JSON.parse(document.getElementById('profile-snapshot').textContent);}catch{return;}
 let projects;try{projects=JSON.parse(document.getElementById('journey-snapshot').textContent).projects;}catch{return;}
 let repositorySource='snapshot';const initial=window.portfolioRepositoryState;if(initial?.items?.some(p=>p.created_at)){projects=initial.items;repositorySource=initial.source;}
 let filter='all',page=0,lastProfile=JSON.stringify(profile);
 const previous=document.createElement('button');previous.type='button';previous.className='journey-previous';previous.textContent='← Previous';more.before(previous);
 const create=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 function showDate(value,opts){const d=new Date(value);return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('en-GB',{...opts,timeZone:'UTC'}).format(d);}
 function row(type,date,label,title,description,url,detail){
  const article=create('article','journey-entry'),when=create('div','journey-when'),marker=create('div','journey-marker'),content=create('div','journey-content');
  when.append(create('span','',type),create('strong','',date));marker.setAttribute('aria-hidden','true');content.append(create('span','',label),create('h3','',title));if(description)content.append(create('p','',description));if(detail)content.append(create('small','',detail));
  if(url&&url.startsWith('https://github.com/ZawLwinHtoo/')){const a=create('a','','View repository ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';content.append(a);}
  article.append(when,marker,content);return article;
 }
 function render(){
  const out=document.createDocumentFragment();let total=0;
  if(filter!=='projects')for(const e of profile.education||[]){
   const parts=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:profile.timeZone||'Asia/Yangon'}).formatToParts(new Date()).reduce((o,p)=>(o[p.type]=p.value,o),{});const day=`${parts.year}-${parts.month}-${parts.day}`;
   const stage=(e.stages||[]).filter(s=>s.effectiveDate<=day).sort((a,b)=>b.effectiveDate.localeCompare(a.effectiveDate))[0];
   out.append(row('EDUCATION','Current',`${e.program}${e.detail?' / '+e.detail:''}`.toUpperCase(),e.institution||e.program,[stage?.label,e.institution?e.program:''].filter(Boolean).join(' · '),null,stage?`Study year confirmed ${showDate(stage.effectiveDate+'T00:00:00Z',{month:'long',year:'numeric'})}`:''));total++;
  }
  const sorted=projects.filter(p=>p.created_at&&p.url&&p.name&&p.name.toLowerCase()!=='zawlwinhtoo').sort((a,b)=>b.created_at.localeCompare(a.created_at));
  if(filter!=='education')for(const p of sorted){const year=showDate(p.created_at,{year:'numeric'}),month=showDate(p.created_at,{month:'long'});if(!year)continue;out.append(row('PROJECT',year,`${month.toUpperCase()} / REPOSITORY CREATED`,p.title||p.name.replace(/[-_]+/g,' '),p.description||'',p.url,p.fork?'Forked repository':''));total++;}
  const entries=[...out.children],pageSize=2,pages=Math.max(1,Math.ceil(entries.length/pageSize));page=Math.min(page,pages-1);list.replaceChildren(...entries.slice(page*pageSize,(page+1)*pageSize));count.textContent=(entries.length?`${page*pageSize+1}–${Math.min((page+1)*pageSize,entries.length)} of ${entries.length} entries`:'No entries')+(repositorySource==='live'?'':' · saved GitHub snapshot');previous.hidden=pages<=1;previous.disabled=page===0;more.hidden=pages<=1;more.disabled=page===pages-1;more.textContent='Next →';
 }
 document.querySelectorAll('[data-journey-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.journeyFilter;page=0;document.querySelectorAll('[data-journey-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render();}));
 more.addEventListener('click',()=>{page++;render();});previous.addEventListener('click',()=>{page=Math.max(0,page-1);render();});
 window.addEventListener('portfolio:repositories',event=>{if(!Array.isArray(event.detail))return;const next=event.detail.filter(p=>p.created_at&&p.url);if(next.length||event.detail.length===0){projects=next;repositorySource='live';render();}});
 window.addEventListener('portfolio:repository-status',()=>{repositorySource='snapshot';render();});
 window.addEventListener('portfolio:profile',event=>{const next=event.detail;if(!next||!Array.isArray(next.education))return;const key=JSON.stringify(next);if(key!==lastProfile){profile=next;lastProfile=key;render();}});
 render();
})();
