(() => {
 const gallery=document.getElementById('collection-grid');if(!gallery)return;
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)'),fine=window.matchMedia('(hover: hover) and (pointer: fine)');
 let hovered=null,frame=0,point=null;
 function reset(){if(frame)cancelAnimationFrame(frame);frame=0;point=null;if(hovered){hovered.classList.remove('is-tilting');hovered.style.removeProperty('--tilt-x');hovered.style.removeProperty('--tilt-y');hovered.style.removeProperty('--light-x');hovered.style.removeProperty('--light-y');hovered=null;}}
 function paint(){frame=0;if(!hovered||!point)return;const rect=hovered.getBoundingClientRect();if(!rect.width||!rect.height)return;const x=Math.max(0,Math.min(1,(point.x-rect.left)/rect.width)),y=Math.max(0,Math.min(1,(point.y-rect.top)/rect.height));hovered.style.setProperty('--tilt-x',`${((.5-y)*14).toFixed(2)}deg`);hovered.style.setProperty('--tilt-y',`${((x-.5)*18).toFixed(2)}deg`);hovered.style.setProperty('--light-x',`${(x*100).toFixed(1)}%`);hovered.style.setProperty('--light-y',`${(y*100).toFixed(1)}%`);hovered.classList.add('is-tilting');}
 gallery.addEventListener('pointermove',event=>{if(reduce.matches||!fine.matches||event.pointerType!=='mouse')return;const visual=event.target.closest('.still-center .collection-visual');if(!visual||!gallery.contains(visual)){reset();return;}if(hovered!==visual){reset();hovered=visual;}point={x:event.clientX,y:event.clientY};if(!frame)frame=requestAnimationFrame(paint);},{passive:true});
 gallery.addEventListener('pointerout',event=>{if(hovered&&!hovered.contains(event.relatedTarget))reset();},{passive:true});
 window.addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});reduce.addEventListener('change',()=>{if(reduce.matches)reset();});fine.addEventListener('change',()=>{if(!fine.matches)reset();});
})();
