(() => {
 const main=document.querySelector('main');
 const chapters=[['home','Start','The introduction'],['work','Projects','Explore the collection'],['engineering-notes','Briefs','Inside the engineering'],['about','About','Background & direction'],['contact','Connect','Start a conversation']];
 const sections=chapters.map(([id])=>document.getElementById(id));if(sections.some(s=>!s)||!main)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),panels=[],buttons=[];
 const create=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;};
 const backdrop=create('div','depth-backdrop');backdrop.setAttribute('aria-hidden','true');for(let i=0;i<5;i++){const frame=create('i','depth-frame');frame.style.setProperty('--level',i);backdrop.append(frame);}document.body.prepend(backdrop);
 const dock=create('nav','depth-dock');dock.setAttribute('aria-label','Explore portfolio chapters');
 chapters.forEach(([id,label],i)=>{const button=create('button','depth-stop');button.type='button';button.append(create('span','depth-number',String(i+1).padStart(2,'0')),create('span','',label));button.addEventListener('click',()=>navigate(i));dock.append(button);buttons.push(button);const panel=create('div','depth-panel');panel.setAttribute('role','region');panel.setAttribute('aria-label',label);panel.dataset.chapter=id;main.append(panel);panel.append(sections[i]);panels.push(panel);});
 const footer=document.querySelector('footer');if(footer)panels[4].append(footer);
 const controls=create('div','depth-controls'),previous=create('button','depth-previous','← Previous'),next=create('button','depth-next','Explore projects →'),position=create('p','depth-position');previous.type=next.type='button';position.setAttribute('aria-live','polite');controls.append(previous,position,next);document.body.append(dock,controls);
 const mapHint=create('span','depth-map-caption','CHOOSE A CHAPTER / GO DEEPER');dock.prepend(mapHint);
 let active=-1,transition=0,animations=[];
 function targetIndex(hash){const id=decodeURIComponent((hash||'#home').slice(1));const element=document.getElementById(id);return element?panels.findIndex(p=>p.contains(element)):0;}
 function cleanup(){transition++;animations.forEach(a=>a.cancel());animations=[];panels.forEach((panel,i)=>{panel.hidden=i!==active;panel.inert=i!==active;panel.style.opacity='';panel.style.transform='';});}
 function activate(index,{initial=false,focus=false,anchor=null}={}){
  index=Math.max(0,Math.min(chapters.length-1,index));const old=active;
  if(old===index){if(anchor)scrollToAnchor(index,anchor);return;}
  active=index;cleanup();const token=transition,enter=panels[index];enter.hidden=false;enter.inert=false;
  buttons.forEach((b,i)=>{if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  document.querySelectorAll('.nav nav a').forEach(a=>{if(targetIndex(a.hash)===index)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.body.dataset.depth=String(index);previous.disabled=index===0;next.disabled=index===chapters.length-1;next.textContent=index<chapters.length-1?chapters[index+1][1]+' →':'End of portfolio';position.textContent=`${String(index+1).padStart(2,'0')} / 05 · ${chapters[index][2]}`;
  if(!initial&&!reduced.matches&&enter.animate&&old>=0){
   const forward=index>old,exit=panels[old];exit.hidden=false;exit.inert=true;
   const leave=exit.animate([{opacity:1,transform:'translateZ(0)'},{opacity:0,transform:`translateZ(${forward?180:-180}px)`}],{duration:300,easing:'ease-in',fill:'forwards'});
   const arrive=enter.animate([{opacity:0,transform:`translateZ(${forward?-360:180}px)`},{opacity:1,transform:'translateZ(0)'}],{duration:560,easing:'cubic-bezier(.2,.75,.25,1)'});
   animations=[leave,arrive];arrive.onfinish=()=>{if(token===transition){cleanup();if(anchor)scrollToAnchor(index,anchor);if(focus)focusPanel(index);}};
   leave.onfinish=()=>{if(token===transition)exit.hidden=true;};
  }else if(focus)focusPanel(index);
  requestAnimationFrame(()=>{window.dispatchEvent(new Event('resize'));if(anchor)scrollToAnchor(index,anchor);});
 }
 function focusPanel(index){const heading=panels[index].querySelector('h1,h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}}
 function scrollToAnchor(index,id){const target=document.getElementById(id);if(!target||!panels[index].contains(target))return;if(id===chapters[index][0]){panels[index].scrollTop=0;return;}const offset=target.getBoundingClientRect().top-panels[index].getBoundingClientRect().top+panels[index].scrollTop;panels[index].scrollTo({top:Math.max(0,offset-25),behavior:'instant'});}
 function navigate(index){if(index<0||index>=chapters.length)return;const hash='#'+chapters[index][0];if(location.hash!==hash)history.pushState(null,'',hash);activate(index,{focus:true,anchor:chapters[index][0]});}
 previous.addEventListener('click',()=>navigate(active-1));next.addEventListener('click',()=>navigate(active+1));
 document.addEventListener('click',event=>{const link=event.target.closest('a[href^="#"]');if(!link)return;const index=targetIndex(link.hash);if(index<0)return;event.preventDefault();if(location.hash!==link.hash)history.pushState(null,'',link.hash);activate(index,{focus:true,anchor:decodeURIComponent(link.hash.slice(1))});});
 const restore=()=>activate(Math.max(0,targetIndex(location.hash)),{anchor:decodeURIComponent((location.hash||'#home').slice(1))});window.addEventListener('popstate',restore);window.addEventListener('hashchange',restore);
 document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('input,select,textarea,button,a,summary,[contenteditable="true"]'))return;if(e.key==='ArrowRight'){e.preventDefault();navigate(active+1);}if(e.key==='ArrowLeft'){e.preventDefault();navigate(active-1);}});
 reduced.addEventListener('change',()=>{if(reduced.matches)cleanup();});
 document.documentElement.classList.add('exploring');main.classList.add('depth-viewport');activate(Math.max(0,targetIndex(location.hash)),{initial:true,anchor:decodeURIComponent((location.hash||'#home').slice(1))});
})();
