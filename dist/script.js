document.getElementById('year').textContent = new Date().getFullYear();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const progress = document.createElement('div');
progress.className = 'scroll-line';
progress.setAttribute('aria-hidden', 'true');
document.body.append(progress);
function updateProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (range > 0 ? window.scrollY / range * 100 : 0) + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.section-head,.project,.more-work,.about,.contact').forEach(el => {
    el.classList.add('reveal-ready'); observer.observe(el);
  });
}
// A locally drawn ribbon sculpture; no graphics libraries or remote assets.
const holder = document.querySelector('.sculpture');
const canvas = holder?.querySelector('canvas');
const ctx = canvas?.getContext('2d');
const pauseButton = document.querySelector('.motion-control');
if (ctx) {
  let width = 0, height = 0, time = 0, frame = 0, last = 0;
  let paused = reducedMotion.matches, onScreen = true;
  let pointerX = 0, pointerY = 0, easedX = 0, easedY = 0;
  const geometry = [];
  for (let ring = 0; ring < 74; ring++) {
    const u = ring / 74 * Math.PI * 2;
    for (let dot = 0; dot < 46; dot++) {
      const v = dot / 46 * Math.PI * 2;
      const radius = 1.27 + .38 * Math.cos(v);
      geometry.push([radius * Math.cos(u), radius * Math.sin(u), .38 * Math.sin(v) + .34 * Math.sin(3 * u), v, u]);
    }
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    const angle = time * .075 + .3 + easedX, tilt = 1.03 + easedY;
    const ca = Math.cos(angle), sa = Math.sin(angle), ct = Math.cos(tilt), st = Math.sin(tilt);
    const scale = Math.min(width * .25, height * .33);
    const projected=geometry.map(([x,y,z,v,u])=>{
      const rx=x*ca-z*sa,rz=x*sa+z*ca;
      const ry=y*ct-rz*st,depth=y*st+rz*ct;
      const perspective=4.8/(4.8+depth);
      return {x:width/2+rx*scale*perspective,y:height*.45+ry*scale*perspective,z:depth,p:perspective,v,u};
    });
    // Fine surface ribs give the point sculpture a more substantial material.
    for(let ring=0;ring<74;ring+=2){
      const strip=projected.slice(ring*46,(ring+1)*46);
      const depth=strip.reduce((sum,p)=>sum+p.z,0)/strip.length;
      const light=Math.max(0,Math.min(1,(1.9-depth)/3.8));
      ctx.strokeStyle=`hsla(${83+light*12},${25+light*15}%,${30+light*43}%,${.1+light*.25})`;
      ctx.lineWidth=.45+light*.35;ctx.beginPath();
      strip.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();
    }
    const points=projected.sort((a,b)=>b.z-a.z);
    for(const point of points){
      const light=Math.max(0,Math.min(1,(1.9-point.z)/3.8));
      const highlight=Math.pow(.5+.5*Math.cos(point.v-point.u*.4),6);
      ctx.fillStyle=`hsla(${77+light*16},${26+light*28}%,${28+light*43+highlight*18}%,${.32+light*.63})`;
      ctx.beginPath();ctx.arc(point.x,point.y,(.52+light*.72+highlight*.24)*point.p,0,Math.PI*2);ctx.fill();
    }
  }
  function stop(){cancelAnimationFrame(frame);frame=0;last=0;}
  function tick(now){
    frame=0;
    if(paused||!onScreen||document.hidden)return;
    if(last)time+=Math.min((now-last)/1000,.05);
    last=now;easedX+=(pointerX-easedX)*.04;easedY+=(pointerY-easedY)*.04;
    draw();frame=requestAnimationFrame(tick);
  }
  function run(){if(!frame&&!paused&&onScreen&&!document.hidden)frame=requestAnimationFrame(tick);}
  function resize(){
    width=holder.clientWidth;height=holder.clientHeight;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function syncButton(){pauseButton.textContent=paused?'Play motion':'Pause motion';pauseButton.setAttribute('aria-pressed',String(paused));}
  pauseButton.addEventListener('click',()=>{paused=!paused;syncButton();if(paused)stop();else run();});
  reducedMotion.addEventListener('change',event=>{paused=event.matches;syncButton();if(paused){stop();draw();}else run();});
  holder.addEventListener('pointermove',event=>{if(paused)return;const r=holder.getBoundingClientRect();pointerX=((event.clientX-r.left)/r.width-.5)*.6;pointerY=((event.clientY-r.top)/r.height-.5)*.3;});
  holder.addEventListener('pointerleave',()=>{pointerX=0;pointerY=0;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else run();});
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;if(onScreen)run();else stop();}).observe(holder);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(holder);else window.addEventListener('resize',resize);
  resize();syncButton();run();
}
