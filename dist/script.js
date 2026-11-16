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
// A calm glass sphere with a slowly shifting wireframe.
const holder = document.querySelector('.sculpture');
const canvas = holder?.querySelector('canvas');
const ctx = canvas?.getContext('2d');
const pauseButton = document.querySelector('.motion-control');
if (ctx) {
 let width=0,height=0,time=0,frame=0,last=0;
 let paused=reducedMotion.matches,onScreen=true,pointerX=0,pointerY=0,easedX=0,easedY=0;
 function draw(){
  ctx.clearRect(0,0,width,height);
  const radius=Math.min(width*.33,height*.38),cx=width*.5,cy=height*.44;
  if(radius<=0)return;
  const glow=ctx.createRadialGradient(cx,cy,radius*.35,cx,cy,radius*1.6);
  glow.addColorStop(0,'rgba(174,172,224,.12)');glow.addColorStop(1,'rgba(140,134,185,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
  // Two quiet orbital lines sit behind the glass surface.
  ctx.strokeStyle='rgba(198,197,238,.18)';ctx.lineWidth=.8;
  for(const angle of [-.54,.5]){ctx.beginPath();ctx.ellipse(cx,cy,radius*1.23,radius*.33,angle,0,Math.PI*2);ctx.stroke();}
  const glass=ctx.createRadialGradient(cx-radius*.36,cy-radius*.42,radius*.03,cx+radius*.15,cy+radius*.19,radius*1.22);
  glass.addColorStop(0,'rgba(225,224,248,.34)');glass.addColorStop(.21,'rgba(146,142,181,.22)');glass.addColorStop(.62,'rgba(40,36,67,.63)');glass.addColorStop(1,'rgba(13,11,25,.92)');
  ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.fillStyle=glass;ctx.fill();
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,radius-.5,0,Math.PI*2);ctx.clip();
  const spin=time*.035+.55+easedX,tilt=.24+easedY,ca=Math.cos(spin),sa=Math.sin(spin),ct=Math.cos(tilt),st=Math.sin(tilt);
  function project(lat,lon){const x=Math.cos(lat)*Math.cos(lon),y=Math.sin(lat),z=Math.cos(lat)*Math.sin(lon);const xr=x*ca+z*sa,zr=-x*sa+z*ca;return {x:cx+xr*radius,y:cy+(y*ct-zr*st)*radius,z:y*st+zr*ct};}
  function line(points,front){let drawing=false;ctx.beginPath();for(const p of points){const visible=front?p.z>=0:p.z<0;if(visible){if(!drawing){ctx.moveTo(p.x,p.y);drawing=true;}else ctx.lineTo(p.x,p.y);}else drawing=false;}ctx.stroke();}
  function mesh(front){ctx.strokeStyle=front?'rgba(209,208,245,.31)':'rgba(190,187,223,.08)';ctx.lineWidth=front?.8:.55;for(let n=-5;n<=5;n++){const lat=n*Math.PI/12,points=[];for(let j=0;j<=80;j++)points.push(project(lat,j*Math.PI*2/80));line(points,front);}for(let n=0;n<18;n++){const lon=n*Math.PI*2/18,points=[];for(let j=0;j<=70;j++)points.push(project(-Math.PI/2+j*Math.PI/70,lon));line(points,front);}}
  mesh(false);mesh(true);
  const shine=ctx.createRadialGradient(cx-radius*.38,cy-radius*.48,0,cx-radius*.38,cy-radius*.48,radius*.64);shine.addColorStop(0,'rgba(247,247,253,.26)');shine.addColorStop(.42,'rgba(227,226,249,.07)');shine.addColorStop(1,'rgba(227,226,249,0)');ctx.fillStyle=shine;ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);ctx.restore();
  ctx.beginPath();ctx.arc(cx,cy,radius,0,Math.PI*2);ctx.strokeStyle='rgba(214,213,246,.53)';ctx.lineWidth=1;ctx.stroke();
  ctx.beginPath();ctx.ellipse(cx-radius*.18,cy-radius*.27,radius*.63,radius*.39,-.6,3.5,5.3);ctx.strokeStyle='rgba(240,239,252,.42)';ctx.lineWidth=1.3;ctx.stroke();
  ctx.beginPath();ctx.ellipse(cx,cy,radius*1.23,radius*.33,-.54,.1,2.25);ctx.strokeStyle='rgba(208,207,245,.4)';ctx.lineWidth=1;ctx.stroke();
 }
 function stop(){cancelAnimationFrame(frame);frame=0;last=0;}
 function tick(now){frame=0;if(paused||!onScreen||document.hidden)return;if(last)time+=Math.min((now-last)/1000,.05);last=now;easedX+=(pointerX-easedX)*.035;easedY+=(pointerY-easedY)*.035;draw();frame=requestAnimationFrame(tick);}
 function run(){if(!frame&&!paused&&onScreen&&!document.hidden)frame=requestAnimationFrame(tick);}
 function resize(){width=holder.clientWidth;height=holder.clientHeight;const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
 function syncButton(){pauseButton.textContent=paused?'Play motion':'Pause motion';pauseButton.setAttribute('aria-pressed',String(paused));}
 pauseButton.addEventListener('click',()=>{paused=!paused;syncButton();if(paused)stop();else run();});
 reducedMotion.addEventListener('change',e=>{paused=e.matches;syncButton();if(paused){stop();draw();}else run();});
 holder.addEventListener('pointermove',e=>{if(paused||e.pointerType!=='mouse')return;const r=holder.getBoundingClientRect();pointerX=((e.clientX-r.left)/r.width-.5)*.25;pointerY=((e.clientY-r.top)/r.height-.5)*.18;});
 holder.addEventListener('pointerleave',()=>{pointerX=0;pointerY=0;});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else run();});
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;if(onScreen)run();else stop();}).observe(holder);
 if('ResizeObserver' in window)new ResizeObserver(resize).observe(holder);else window.addEventListener('resize',resize);
 resize();syncButton();run();
}
