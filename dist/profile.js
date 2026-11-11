(() => {
 let profile;try{profile=JSON.parse(document.getElementById('profile-snapshot').textContent);}catch{return;}
 function dateParts(now,zone){return new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).reduce((o,p)=>(o[p.type]=p.value,o),{});}
 function today(now,zone){const p=dateParts(now,zone);return `${p.year}-${p.month}-${p.day}`;}
 function ageOn(birth,now,zone){const p=dateParts(now,zone),[y,m,d]=birth.split('-').map(Number);return Number(p.year)-y-(Number(p.month)<m||Number(p.month)===m&&Number(p.day)<d?1:0);}
 function element(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;}
 function render(){
  const now=new Date(),zone=profile.timeZone||'Asia/Yangon',day=today(now,zone);
  for(const field of ['biography','focus','availability','location','workPreference'])document.querySelectorAll(`[data-profile="${field}"]`).forEach(el=>el.textContent=profile[field]||'');
  document.querySelectorAll('[data-profile="languages"]').forEach(el=>el.textContent=(profile.languages||[]).join(' · '));
  const education=document.getElementById('profile-education');education.replaceChildren();
  for(const item of profile.education||[]){const stage=(item.stages||[]).filter(s=>s.effectiveDate<=day).sort((a,b)=>b.effectiveDate.localeCompare(a.effectiveDate))[0];const row=element('article','education-entry');if(stage)row.append(element('span','education-stage',stage.label));row.append(element('h4','',item.program));if(item.institution)row.append(element('p','',item.institution));if(item.detail)row.append(element('p','',item.detail));if(stage)row.append(element('small','',`Year of study confirmed ${new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(stage.effectiveDate+'T00:00:00Z'))}`));education.append(row);}
  const experience=document.getElementById('profile-experience');experience.replaceChildren();
  for(const item of profile.projectExperience||[]){const row=element('article');row.append(element('h4','',item.title),element('p','',item.description));if(typeof item.url==='string'&&item.url.startsWith('https://github.com/ZawLwinHtoo/')){const a=element('a','','Review project ↗');a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';row.append(a);}experience.append(row);}
  const emails=document.getElementById('profile-emails');emails.replaceChildren();for(const email of profile.emails||[]){if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))continue;const a=element('a','',email);a.href='mailto:'+email;emails.append(a);}
  if(/^\d{4}-\d{2}-\d{2}$/.test(profile.birthDate||'')){const b=document.getElementById('profile-birthday');b.dateTime=profile.birthDate;b.textContent=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(profile.birthDate+'T00:00:00Z'));document.getElementById('profile-age').textContent=` · ${ageOn(profile.birthDate,now,zone)} years old`;}
  window.dispatchEvent(new CustomEvent('portfolio:profile',{detail:profile}));
  document.getElementById('profile-clock').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',timeZoneName:'short'}).format(now);
 }
 function valid(p){return p&&typeof p.name==='string'&&Array.isArray(p.education)&&Array.isArray(p.emails)&&Array.isArray(p.projectExperience);}
 async function refresh(){try{const r=await fetch('profile.json',{cache:'no-store'});if(!r.ok)return;const next=await r.json();if(valid(next)){profile=next;render();}}catch{}}
 render();refresh();setInterval(render,60000);setInterval(refresh,5*60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();refresh();}});
})();
