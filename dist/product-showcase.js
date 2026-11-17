(() => {
 const safeURL=value=>{if(!value)return '';try{const u=new URL(value,location.href);return u.protocol==='https:'||u.origin===location.origin?u.href:'';}catch{return '';}};
 fetch('featured-projects.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Project configuration unavailable');return r.json();}).then(projects=>{
  projects.forEach(project=>{const article=document.querySelector(`[data-featured="${CSS.escape(project.id)}"]`);if(!article)return;
   const video=article.querySelector('video'),button=article.querySelector('[data-play]'),wrap=article.querySelector('.case-video-wrap'),message=article.querySelector('.video-message');
   const videoURL=safeURL(project.video),demoURL=safeURL(project.demo);
   if(videoURL){video.src=videoURL;video.controls=true;video.removeAttribute('aria-hidden');video.setAttribute('aria-label',project.name+' product walkthrough');button.disabled=false;wrap.classList.add('is-ready');button.onclick=()=>{video.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});video.play().catch(()=>{message.textContent='Use the video controls to start the walkthrough.';});};video.addEventListener('error',()=>{message.textContent='This walkthrough is temporarily unavailable. Please try again later.';});}
   else {video.removeAttribute('controls');}
   if(demoURL){const demo=document.createElement('a');demo.className='case-primary';demo.href=demoURL;demo.target='_blank';demo.rel='noopener noreferrer';demo.textContent='Live Demo ↗';button.before(demo);if(!videoURL)button.hidden=true;}
  });
 }).catch(()=>{document.querySelectorAll('.featured-case video').forEach(v=>v.removeAttribute('controls'));});
 // Only one walkthrough plays at a time.
 document.querySelectorAll('.featured-case video').forEach(video=>video.addEventListener('play',()=>{document.querySelectorAll('.featured-case video').forEach(other=>{if(other!==video)other.pause();});}));
 document.querySelector('.repository-archive')?.addEventListener('toggle',()=>window.dispatchEvent(new Event('resize')));
})();
