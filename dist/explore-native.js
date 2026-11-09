(() => {
 const main=document.querySelector('main');
 const chapters=[['home','Home'],['work','Projects'],['engineering-notes','Project briefs'],['about','About'],['contact','Contact']];
 const sections=chapters.map(([id])=>document.getElementById(id));if(!main||sections.some(s=>!s))return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),panels=[];
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;};
 chapters.forEach(([id,label],i)=>{const panel=make('div','depth-panel');panel.setAttribute('role','region');panel.setAttribute('aria-label',label);panel.dataset.chapter=id;main.append(panel);panel.append(sections[i]);if(i){const marker=make('div','chapter-marker');marker.setAttribute('aria-hidden','true');marker.append(make('span','',String(i+1).padStart(2,'0')),make('span','',label));panel.prepend(marker);}panels.push(panel);});
 const footer=document.querySelector('footer');if(footer)panels[4].append(footer);
 const backdrop=make('div','depth-backdrop');backdrop.setAttribute('aria-hidden','true');for(let i=0;i<5;i++){const frame=make('i','depth-frame');frame.style.setProperty('--level',i);backdrop.append(frame);}document.body.prepend(backdrop);
 const indicator=make('div','dive-indicator'),position=make('span','dive-position'),hint=make('span','dive-hint','Explore at your pace');position.setAttribute('aria-live','polite');indicator.append(position,hint);document.body.append(indicator);
 let active=-1,frame=0,settleTimer=0;
 function decode(hash){try{return decodeURIComponent((hash||'#home').slice(1));}catch{return 'home';}}
 function indexFor(hash){const target=document.getElementById(decode(hash));return target?panels.findIndex(p=>p.contains(target)):-1;}
 function topFor(target){return target.getBoundingClientRect().top-main.getBoundingClientRect().top+main.scrollTop;}
 function sync(){
  frame=0;const scroll=main.scrollTop,threshold=scroll+Math.min(main.clientHeight*.3,220);let next=0;
  panels.forEach((p,i)=>{if(topFor(p)<=threshold)next=i;});
  if(next!==active){active=next;position.textContent=`${String(active+1).padStart(2,'0')} / 05 · ${chapters[active][1]}`;document.body.dataset.depth=String(active);document.querySelectorAll('.nav nav a').forEach(a=>{if(indexFor(a.hash)===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});}
  const range=Math.max(1,main.scrollHeight-main.clientHeight),progress=Math.min(1,Math.max(0,scroll/range));
  main.style.setProperty('--reading-progress',progress);backdrop.style.setProperty('--journey-progress',reduced.matches?0:progress);
 }
 function queueSync(){if(!frame)frame=requestAnimationFrame(sync);clearTimeout(settleTimer);settleTimer=setTimeout(()=>{sync();if(indexFor(location.hash)!==active)history.replaceState(null,'','#'+chapters[active][0]);},240);}
 function go(hash,{smooth=true,focus=false,push=false}={}){
  const id=decode(hash),target=document.getElementById(id);if(!target||indexFor(hash)<0)return false;
  if(push&&location.hash!==hash)history.pushState(null,'',hash);
  main.scrollTo({top:Math.max(0,topFor(target)-18),behavior:smooth&&!reduced.matches?'smooth':'instant'});
  if(focus){const heading=target.matches?.('h1,h2,h3')?target:target.querySelector('h1,h2,h3');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}}
  queueSync();return true;
 }
 main.addEventListener('scroll',queueSync,{passive:true});
 document.addEventListener('click',event=>{if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;const link=event.target.closest('a[href^="#"]');if(!link||indexFor(link.hash)<0)return;event.preventDefault();go(link.hash,{focus:true,push:true});});
 const restore=()=>go(location.hash||'#home',{smooth:false});window.addEventListener('popstate',restore);window.addEventListener('hashchange',restore);window.addEventListener('resize',queueSync);reduced.addEventListener('change',queueSync);
 document.documentElement.classList.add('exploring','native-exploration');main.classList.add('depth-viewport');main.tabIndex=-1;
 requestAnimationFrame(()=>{restore();sync();window.dispatchEvent(new Event('resize'));});
})();
