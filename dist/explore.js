(() => {
 const main=document.querySelector('main');
 const chapters=[['home','Start','The introduction'],['work','Projects','Explore the collection'],['engineering-notes','Briefs','Inside the engineering'],['about','About','Background & direction'],['contact','Connect','Start a conversation']];
 const sections=chapters.map(([id])=>document.getElementById(id));if(sections.some(s=>!s)||!main)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),panels=[],buttons=[];
 const create=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;};
 const backdrop=create('div','depth-backdrop');backdrop.setAttribute('aria-hidden','true');for(let i=0;i<5;i++){const frame=create('i','depth-frame');frame.style.setProperty('--level',i);backdrop.append(frame);}document.body.prepend(backdrop);
 chapters.forEach(([id,label])=>{const panel=create('div','depth-panel');panel.setAttribute('role','region');panel.setAttribute('aria-label',label);panel.dataset.chapter=id;main.append(panel);panel.append(document.getElementById(id));panels.push(panel);});
 const footer=document.querySelector('footer');if(footer)panels[4].append(footer);
 const indicator=create('div','dive-indicator');const position=create('span','dive-position'),hint=create('span','dive-hint','Scroll to explore');position.setAttribute('aria-live','polite');indicator.append(position,hint);document.body.append(indicator);
 let active=-1,transition=0,animations=[],travelling=false;
 function targetIndex(hash){const id=decodeURIComponent((hash||'#home').slice(1));const element=document.getElementById(id);return element?panels.findIndex(p=>p.contains(element)):0;}
 function cleanup(){travelling=false;transition++;animations.forEach(a=>a.cancel());animations=[];panels.forEach((panel,i)=>{panel.hidden=i!==active;panel.inert=i!==active;panel.style.opacity='';panel.style.transform='';});}
 function activate(index,{initial=false,focus=false,anchor=null}={}){
  index=Math.max(0,Math.min(chapters.length-1,index));const old=active;
  if(old===index){if(anchor)scrollToAnchor(index,anchor);return;}
  active=index;cleanup();const token=transition,enter=panels[index];enter.hidden=false;enter.inert=false;
  document.querySelectorAll('.nav nav a').forEach(a=>{if(targetIndex(a.hash)===index)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.body.dataset.depth=String(index);position.textContent=`${String(index+1).padStart(2,'0')} / 05 · ${chapters[index][1]}`;
  hint.textContent=index===chapters.length-1?'Scroll up to return':'Scroll / swipe to explore';
  if(!initial&&!reduced.matches&&enter.animate&&old>=0){
   travelling=true;
   const forward=index>old,exit=panels[old];exit.hidden=false;exit.inert=true;
   const leave=exit.animate([
    {opacity:1,transform:'translateZ(0)',filter:'blur(0px)'},
    {opacity:.45,transform:`translateZ(${forward?160:-200}px)`,filter:'blur(1px)',offset:.5},
    {opacity:0,transform:`translateZ(${forward?330:-360}px)`,filter:'blur(3px)'}
   ],{duration:480,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'});
   const arrive=enter.animate([
    {opacity:0,transform:`translateZ(${forward?-580:260}px)`,filter:'blur(3px)'},
    {opacity:.9,transform:`translateZ(${forward?-75:40}px)`,filter:'blur(0px)',offset:.72},
    {opacity:1,transform:'translateZ(0)',filter:'blur(0px)'}
   ],{duration:820,easing:'cubic-bezier(.18,.65,.25,1)'});
   const portal=backdrop.animate([{opacity:.3,transform:'scale(1)'},{opacity:.8,transform:`scale(${forward?1.1:.94})`,offset:.45},{opacity:.3,transform:'scale(1)'}],{duration:820,easing:'ease-out'});
   animations=[leave,arrive,portal];arrive.onfinish=()=>{if(token===transition){cleanup();if(anchor)scrollToAnchor(index,anchor);if(focus)focusPanel(index);}};
   leave.onfinish=()=>{if(token===transition)exit.hidden=true;};
  }else if(focus)focusPanel(index);
  requestAnimationFrame(()=>{window.dispatchEvent(new Event('resize'));if(anchor)scrollToAnchor(index,anchor);});
 }
 function focusPanel(index){const heading=panels[index].querySelector('h1,h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}}
 function scrollToAnchor(index,id){const target=document.getElementById(id);if(!target||!panels[index].contains(target))return;if(id===chapters[index][0]){panels[index].scrollTop=0;return;}const offset=target.getBoundingClientRect().top-panels[index].getBoundingClientRect().top+panels[index].scrollTop;panels[index].scrollTo({top:Math.max(0,offset-25),behavior:'instant'});}
 function navigate(index,{gesture=false,backward=false}={}){if(index<0||index>=chapters.length)return;const hash='#'+chapters[index][0];if(location.hash!==hash)history.pushState(null,'',hash);activate(index,{focus:!gesture,anchor:gesture&&backward?null:chapters[index][0]});if(gesture&&backward)panels[index].scrollTop=Math.max(0,panels[index].scrollHeight-panels[index].clientHeight);}
 document.addEventListener('click',event=>{const link=event.target.closest('a[href^="#"]');if(!link)return;const index=targetIndex(link.hash);if(index<0)return;event.preventDefault();if(location.hash!==link.hash)history.pushState(null,'',link.hash);activate(index,{focus:true,anchor:decodeURIComponent(link.hash.slice(1))});});
 const restore=()=>activate(Math.max(0,targetIndex(location.hash)),{anchor:decodeURIComponent((location.hash||'#home').slice(1))});window.addEventListener('popstate',restore);window.addEventListener('hashchange',restore);
 document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('input,select,textarea,button,a,summary,[contenteditable="true"]'))return;if(e.key==='ArrowRight'){e.preventDefault();navigate(active+1);}if(e.key==='ArrowLeft'){e.preventDefault();navigate(active-1);}});
 // One intentional wheel/trackpad gesture advances one space. Inertia cannot skip spaces.
 let wheelTime=-Infinity,wheelSum=0,wheelDirection=0,gestureLocked=false,switchTime=-Infinity,boundaryArmed=true;
 function canScroll(panel,dir,top=panel.scrollTop){return dir>0?top+panel.clientHeight<panel.scrollHeight-3:top>3;}
 function nestedScroll(target,panel,dir){let el=target;while(el&&el!==panel){if(el.scrollHeight>el.clientHeight+3&&canScroll(el,dir)&&/auto|scroll/.test(getComputedStyle(el).overflowY))return true;el=el.parentElement;}return false;}
 function dive(dir){const destination=active+dir;if(destination<0||destination>=chapters.length)return false;gestureLocked=true;switchTime=performance.now();wheelSum=0;boundaryArmed=true;navigate(destination,{gesture:true,backward:dir<0});return true;}
 main.addEventListener('wheel',e=>{
  if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
  const now=performance.now(),gap=now-wheelTime;wheelTime=now;
  if(gestureLocked){if(gap>200&&now-switchTime>850){gestureLocked=false;wheelSum=0;}else{e.preventDefault();return;}}
  if(travelling){e.preventDefault();return;}
  const panel=panels[active],dir=Math.sign(e.deltaY);
  if(e.target.closest('input,select,textarea,[contenteditable="true"]')||nestedScroll(e.target,panel,dir))return;
  if(canScroll(panel,dir)){wheelSum=0;boundaryArmed=false;return;}
  if(!boundaryArmed){if(gap>200)boundaryArmed=true;else{e.preventDefault();return;}}
  if(gap>200||dir!==wheelDirection)wheelSum=0;wheelDirection=dir;
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?panel.clientHeight:1);wheelSum+=Math.min(100,Math.abs(delta));
  e.preventDefault();if(wheelSum>=65)dive(dir);
 },{passive:false});
 let touch=null;
 main.addEventListener('touchstart',e=>{if(e.touches.length!==1){touch=null;return;}const t=e.touches[0],panel=panels[active];touch={x:t.clientX,y:t.clientY,top:panel.scrollTop,start:performance.now(),target:e.target};},{passive:true});
 main.addEventListener('touchmove',e=>{if(!touch||e.touches.length!==1)return;const t=e.touches[0],dy=touch.y-t.clientY,dir=Math.sign(dy),panel=panels[active];if(Math.abs(dy)>12&&!canScroll(panel,dir,touch.top)&&!nestedScroll(touch.target,panel,dir))e.preventDefault();},{passive:false});
 main.addEventListener('touchend',e=>{const start=touch;touch=null;if(!start||!e.changedTouches.length||travelling||performance.now()-switchTime<850)return;const end=e.changedTouches[0],dy=start.y-end.clientY,dx=start.x-end.clientX,dir=Math.sign(dy);if(Math.abs(dy)<65||Math.abs(dy)<Math.abs(dx)*1.3||performance.now()-start.start>1200||start.target.closest('input,select,textarea,button,a,summary,[contenteditable="true"]'))return;const panel=panels[active];if(!canScroll(panel,dir,start.top)&&!nestedScroll(start.target,panel,dir))dive(dir);},{passive:true});
 main.addEventListener('touchcancel',()=>touch=null,{passive:true});
 document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,select,textarea,button,a,summary,[contenteditable="true"]'))return;const dir=e.key==='PageDown'?1:e.key==='PageUp'?-1:0;if(dir&&!canScroll(panels[active],dir)){e.preventDefault();navigate(active+dir);}});

 reduced.addEventListener('change',()=>{if(reduced.matches)cleanup();});
 document.documentElement.classList.add('exploring');main.classList.add('depth-viewport');activate(Math.max(0,targetIndex(location.hash)),{initial:true,anchor:decodeURIComponent((location.hash||'#home').slice(1))});
})();
