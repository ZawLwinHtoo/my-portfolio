(() => {
 const canvas=document.getElementById('demo-board'),ctx=canvas.getContext('2d');if(!ctx)return;
 const studio=document.getElementById('drawing-studio'),status=document.getElementById('draw-status'),hint=document.getElementById('canvas-invitation');
 const undo=document.getElementById('draw-undo'),redo=document.getElementById('draw-redo');
 const key='zlh-collabdraw-sketch-v1',limit=100;
 let scene=[],past=[],future=[],active=null,pointer=null,color='#243728',tool='pen',weight=6,width=1,height=1,frame=0;
 function valid(item){return item&&['pen','rect','ellipse','note'].includes(item.type)&&/^#[0-9a-f]{6}$/i.test(item.color)&&Number.isFinite(item.width)&&item.width>0&&item.width<=11&&Array.isArray(item.points)&&item.points.length<=1500&&item.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1))&&item.points.length>0&&(item.type!=='note'||typeof item.text==='string'&&item.text.length<=80);}
 try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved)&&saved.length<=limit&&saved.every(valid))scene=saved;}catch{}
 function announce(text){status.textContent=text;}
 function controls(){undo.disabled=!past.length;redo.disabled=!future.length;hint.hidden=scene.length>0||Boolean(active);}
 function save(){try{localStorage.setItem(key,JSON.stringify(scene));announce('Sketch saved in this browser. It is not shared with other visitors.');}catch{announce('Sketch ready. Browser saving is unavailable; use Save PNG to keep it.');}}
 function history(){past.push(scene.slice());if(past.length>25)past.shift();future=[];}
 function commit(item){if(scene.length>=limit){announce('Canvas is full. Undo or clear some work to continue.');return;}history();scene=[...scene,item];controls();paint();save();}
 function draw(item){
  const points=item.points.map(p=>[p[0]*width,p[1]*height]);ctx.strokeStyle=item.color;ctx.fillStyle=item.color;ctx.lineWidth=item.width*width/1000;ctx.lineCap='round';ctx.lineJoin='round';
  if(item.type==='pen'){ctx.beginPath();if(points.length===1){ctx.arc(points[0][0],points[0][1],ctx.lineWidth/2,0,Math.PI*2);ctx.fill();}else{ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.stroke();}}
  else if(item.type==='note'){const [x,y]=points[0],w=width*.34,h=height*.33;ctx.fillStyle='#f0e8b5';ctx.fillRect(x,y,w,h);ctx.fillStyle=item.color;ctx.font=`${Math.max(11,width*.017)}px sans-serif`;let line='',row=0;for(const char of item.text){if(ctx.measureText(line+char).width>w-width*.03&&line){ctx.fillText(line,x+width*.014,y+height*.055+row*height*.045);row++;line=char;}else line+=char;}ctx.fillText(line,x+width*.014,y+height*.055+row*height*.045);}
  else{const a=points[0],b=points[points.length-1];ctx.beginPath();if(item.type==='rect')ctx.rect(a[0],a[1],b[0]-a[0],b[1]-a[1]);else ctx.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(a[0]-b[0])/2,Math.abs(a[1]-b[1])/2,0,0,Math.PI*2);ctx.stroke();}
 }
 function paint(){frame=0;ctx.clearRect(0,0,width,height);ctx.fillStyle='#faf9f1';ctx.fillRect(0,0,width,height);ctx.fillStyle='#b4bea644';for(let x=16;x<width;x+=22)for(let y=16;y<height;y+=22){ctx.beginPath();ctx.arc(x,y,.65,0,Math.PI*2);ctx.fill();}scene.forEach(draw);if(active)draw(active);controls();}
 function requestPaint(){if(!frame)frame=requestAnimationFrame(paint);}
 function resize(){width=canvas.clientWidth;height=canvas.clientHeight;const ratio=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);paint();}
 function point(event){const r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(1,(event.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(event.clientY-r.top)/r.height))];}
 function cancel(){active=null;pointer=null;requestPaint();}
 canvas.addEventListener('pointerdown',e=>{if(pointer!==null||e.button!==0)return;if(scene.length>=limit){announce('Canvas is full. Clear or undo to continue.');return;}pointer=e.pointerId;canvas.setPointerCapture(pointer);active={type:tool,color,width:weight,points:[point(e)]};requestPaint();});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||!active)return;const p=point(e);if(tool==='pen'){if(active.points.length<1500)active.points.push(p);}else active.points=[active.points[0],p];requestPaint();});
 canvas.addEventListener('pointerup',e=>{if(e.pointerId!==pointer||!active)return;const item=active;active=null;pointer=null;if(item.type!=='pen'&&item.points.length===1)item.points.push(point(e));commit(item);});
 canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('lostpointercapture',()=>{if(active)cancel();});
 studio.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.tool;studio.querySelectorAll('[data-tool]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));
 studio.querySelectorAll('[data-color]').forEach(b=>b.addEventListener('click',()=>{color=b.dataset.color;studio.querySelectorAll('[data-color]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));
 document.getElementById('draw-weight').addEventListener('change',e=>weight=Number(e.target.value));
 undo.addEventListener('click',()=>{if(!past.length)return;cancel();future.push(scene);scene=past.pop();controls();paint();save();});
 redo.addEventListener('click',()=>{if(!future.length)return;cancel();past.push(scene);scene=future.pop();controls();paint();save();});
 document.getElementById('draw-clear').addEventListener('click',()=>{if(!scene.length)return;cancel();history();scene=[];controls();paint();save();announce('Canvas cleared. Undo brings your work back.');});
 document.getElementById('draw-stamp').addEventListener('click',()=>{const shift=(scene.length%5)*.04;commit({type:tool==='ellipse'?'ellipse':'rect',color,width:weight,points:[[.24+shift,.24+shift],[.46+shift,.49+shift]]});});
 document.getElementById('draw-note-form').addEventListener('submit',e=>{e.preventDefault();const input=document.getElementById('draw-note'),text=input.value.trim();if(!text){announce('Write a short thought before adding a note.');input.focus();return;}const shift=(scene.length%4)*.06;commit({type:'note',color,width:weight,points:[[.18+shift,.18+shift]],text});input.value='';});
 document.getElementById('draw-export').addEventListener('click',()=>{canvas.toBlob(blob=>{if(!blob){announce('PNG export is unavailable in this browser.');return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='collabdraw-my-sketch.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);announce('PNG prepared. Your sketch is ready to save.');},'image/png');});
 if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener('resize',resize);resize();if(scene.length)announce('Your previous sketch is restored in this browser.');
})();
