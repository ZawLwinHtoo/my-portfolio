(() => {
 const list=document.getElementById('journey-list'),count=document.getElementById('journey-count'),more=document.getElementById('journey-more');if(!list)return;
 let profile;try{profile=JSON.parse(document.getElementById('profile-snapshot').textContent);}catch{return;}
 let projects;try{projects=JSON.parse(document.getElementById('journey-snapshot').textContent).projects;}catch{return;}
 let filter='all',showAll=false,lastProfile=JSON.stringify(profile);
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
  if(filter!=='education')for(const p of (showAll?sorted:sorted.slice(0,4))){const year=showDate(p.created_at,{year:'numeric'}),month=showDate(p.created_at,{month:'long'});if(!year)continue;out.append(row('PROJECT',year,`${month.toUpperCase()} / REPOSITORY CREATED`,p.title||p.name.replace(/[-_]+/g,' '),p.description||'',p.url,p.fork?'Forked repository':''));total++;}
  list.replaceChildren(out);count.textContent=`${total} ${total===1?'entry':'entries'} shown`;more.hidden=filter==='education'||sorted.length<=4;more.textContent=showAll?'Show fewer projects ↑':`Show all ${sorted.length} dated projects ↓`;
 }
 document.querySelectorAll('[data-journey-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.journeyFilter;document.querySelectorAll('[data-journey-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render();}));
 more.addEventListener('click',()=>{showAll=!showAll;render();});
 window.addEventListener('portfolio:repositories',event=>{if(!Array.isArray(event.detail))return;const next=event.detail.filter(p=>p.created_at&&p.url);if(next.length||event.detail.length===0){projects=next;render();}});
 window.addEventListener('portfolio:profile',event=>{const next=event.detail;if(!next||!Array.isArray(next.education))return;const key=JSON.stringify(next);if(key!==lastProfile){profile=next;lastProfile=key;render();}});
 render();
})();
