import * as THREE from './vendor/three/three.module.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

// Three.js 0.187.0 is pinned and served locally; see vendor/three/LICENSE.
export function createProjectScene(stage, onSelect) {
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 renderer.transmissionResolutionScale=.5;
 const canvas=renderer.domElement;canvas.className='project-scene';canvas.setAttribute('aria-hidden','true');stage.prepend(canvas);
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(38,1,.1,60);
 const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
 const environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;room.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight(0xd9d7ff,0x101024,3));
 const light=new THREE.PointLight(0xa69aff,35);light.position.set(-4,4,5);scene.add(light);
 const rim=new THREE.PointLight(0x91b9ff,30);rim.position.set(5,2,-3);scene.add(rim);
 const carousel=new THREE.Group();scene.add(carousel);
 const plate=new THREE.Mesh(new THREE.CylinderGeometry(4.5,4.7,.12,96),new THREE.MeshStandardMaterial({color:0x151429,metalness:.75,roughness:.3}));plate.position.y=-1.65;scene.add(plate);
 for(const radius of [3.7,4.45]){const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.018,8,128),new THREE.MeshBasicMaterial({color:radius===3.7?0x8172e0:0x45446d}));ring.rotation.x=Math.PI/2;ring.position.y=-1.57;scene.add(ring);}
 const core=new THREE.Mesh(new THREE.CylinderGeometry(.65,.8,.16,6),new THREE.MeshPhysicalMaterial({color:0x9890db,metalness:.55,roughness:.17,clearcoat:1}));core.position.y=-1.48;scene.add(core);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let lost=false,paused=false,visible=true,raf=0,last=0,angle=0,target=0,selected=0,cards=[],width=1,height=1,pointerX=0;
 const cameraTarget=new THREE.Vector3();
 const round=new THREE.Shape();const w=.98,h=1.25,r=.13;
 round.moveTo(-w+r,-h);round.lineTo(w-r,-h);round.quadraticCurveTo(w,-h,w,-h+r);round.lineTo(w,h-r);round.quadraticCurveTo(w,h,w-r,h);round.lineTo(-w+r,h);round.quadraticCurveTo(-w,h,-w,h-r);round.lineTo(-w,-h+r);round.quadraticCurveTo(-w,-h,-w+r,-h);
 const geometry=new THREE.ExtrudeGeometry(round,{depth:.13,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.04,bevelThickness:.04,curveSegments:8});geometry.translate(0,0,-.065);
 function texture(p,index){
  const c=document.createElement('canvas');c.width=512;c.height=640;const ctx=c.getContext('2d');
  const g=ctx.createLinearGradient(0,0,512,640);g.addColorStop(0,'#363653');g.addColorStop(1,'#111423');ctx.fillStyle=g;ctx.fillRect(0,0,512,640);
  ctx.strokeStyle='#a9a2ee22';ctx.lineWidth=1;for(let x=0;x<512;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,640);ctx.stroke();}for(let y=0;y<640;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y);ctx.stroke();}
  ctx.fillStyle='#bab6e8';ctx.font='18px monospace';ctx.fillText(String(index+1).padStart(2,'0')+' / '+(p.language||'SOURCE').toUpperCase(),32,46);
  const title=p.title||p.name;ctx.font='bold 34px sans-serif';ctx.fillStyle='#f4f1ff';let line='',y=105;for(const word of title.split(/[ _-]/)){if(ctx.measureText(line+word).width>440){ctx.fillText(line,32,y);y+=42;line='';}line+=word+' ';}ctx.fillText(line,32,y);
  // A diagram represents the project's domain; the caption makes its illustrative nature explicit.
  const kind=(p.name+' '+p.description).toLowerCase();ctx.strokeStyle='#b7aaff';ctx.fillStyle='#9183d8';ctx.lineWidth=3;
  if(/vision|conveyor|detect/.test(kind)){
   ctx.strokeRect(96,260,320,210);for(const [x,y,w,h] of [[125,290,95,120],[270,330,112,98]]){ctx.strokeRect(x,y,w,h);ctx.fillRect(x,y-12,36,5);}ctx.beginPath();ctx.moveTo(80,380);ctx.lineTo(432,380);ctx.stroke();
  }else if(/web|menu|interface/.test(kind)){
   ctx.strokeRect(72,250,368,235);ctx.fillRect(90,271,332,14);for(let i=0;i<3;i++){ctx.strokeRect(90+i*112,315,96,100);ctx.fillRect(90+i*112,432,70,6);}
  }else{
   const pts=[[110,290],[390,290],[256,365],[110,445],[390,445]];
   for(const [x,y] of pts){ctx.beginPath();ctx.moveTo(256,365);ctx.lineTo(x,y);ctx.stroke();ctx.fillStyle='#25253e';ctx.fillRect(x-23,y-23,46,46);ctx.strokeRect(x-23,y-23,46,46);ctx.fillStyle='#c7beff';ctx.fillRect(x-6,y-6,12,12);}
  }
  ctx.fillStyle='#a5a1c1';ctx.font='14px monospace';ctx.fillText('PROJECT CONCEPT / '+(p.fork?'FORK':'PUBLIC SOURCE'),32,545);
  ctx.fillStyle='#d5d0ed';ctx.font='17px monospace';const file=(p.files||[]).find(f=>!String(f).startsWith('.'))||p.name+'/';ctx.fillText(String(file).slice(0,36),32,587);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);return tex;
 }
 function clearCards(){cards.forEach(c=>{carousel.remove(c.group);c.texture.dispose();c.glass.material.dispose();c.back.material.dispose();c.face.material.dispose();c.edge.geometry.dispose();c.edge.material.dispose();});cards=[];}
 const faceGeometry=new THREE.PlaneGeometry(1.78,2.28);
 function setProjects(projects){clearCards();angle=target=0;selected=0;projects.forEach((p,i)=>{
  const group=new THREE.Group(),a=i*Math.PI*2/projects.length;group.position.set(Math.sin(a)*3.55,0,Math.cos(a)*3.55);group.rotation.y=a;
  const glass=new THREE.Mesh(geometry,new THREE.MeshPhysicalMaterial({color:0xc4baff,roughness:.13,metalness:.1,transmission:.55,thickness:.3,ior:1.45,clearcoat:1,envMapIntensity:1.5}));group.add(glass);
  const tex=texture(p,i),face=new THREE.Mesh(faceGeometry,new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:1}));face.position.z=.115;group.add(face);
  const back=new THREE.Mesh(faceGeometry,new THREE.MeshStandardMaterial({map:tex,color:0xaaa3c9,metalness:.2,roughness:.4,transparent:true,opacity:.35}));back.rotation.y=Math.PI;back.position.z=-.12;group.add(back);
  // Keep the back material with the glass for explicit disposal on category changes.
  back.userData.disposable=true;
  const edge=new THREE.LineSegments(new THREE.EdgesGeometry(geometry,25),new THREE.LineBasicMaterial({color:0xb9a7ff,transparent:true,opacity:.45}));group.add(edge);carousel.add(group);cards.push({group,glass,face,edge,texture:tex,back});
 });wake();}
 function select(index){selected=index;const raw=-index*Math.PI*2/Math.max(cards.length,1);target=raw+Math.round((angle-raw)/(Math.PI*2))*Math.PI*2;if(reduced.matches||paused)angle=target;wake();}
 function resize(){width=stage.clientWidth;height=innerWidth<601?330:440;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();wake();}
 const observer=new ResizeObserver(resize);observer.observe(stage);
 const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();else{cancelAnimationFrame(raf);raf=0;}},{rootMargin:'100px'});visibility.observe(stage);
 function draw(now){raf=0;if(lost||!visible||document.hidden)return;const dt=Math.min((now-last)/1000,.05)||.016;last=now;const moving=Math.abs(target-angle)>.0005;angle=reduced.matches||paused?target:THREE.MathUtils.damp(angle,target,5,dt);carousel.rotation.y=angle;
  cards.forEach((c,i)=>{const active=i===selected;const scale=active?1.17:.78;c.group.scale.setScalar(reduced.matches||paused?scale:THREE.MathUtils.damp(c.group.scale.x,scale,7,dt));c.group.position.y=THREE.MathUtils.damp(c.group.position.y,active?.35:0,7,dt);c.edge.material.opacity=active?.98:.14;c.face.material.opacity=active?1:.26;c.back.material.opacity=active?.42:.07;c.glass.material.opacity=active?1:.3;c.glass.material.transparent=!active;c.glass.material.emissive.setHex(active?0x292041:0x000000);});
  const distance=camera.aspect<1?19:camera.aspect<1.6?16:13.7;cameraTarget.set(reduced.matches||paused?0:pointerX*.45,5.7,distance);camera.position.lerp(cameraTarget,reduced.matches||paused?1:.12);camera.lookAt(0,-.2,0);renderer.render(scene,camera);
  if(moving||camera.position.distanceTo(cameraTarget)>.002||cards.some((c,i)=>Math.abs(c.group.scale.x-(i===selected?1.08:1))>.001))raf=requestAnimationFrame(draw);
 }
 function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw);}
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let down;
 canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};});
 canvas.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)return;const b=canvas.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(cards.map(c=>c.glass))[0];if(hit)onSelect(cards.findIndex(c=>c.glass===hit.object));down=null;});
 canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=canvas.getBoundingClientRect();pointerX=(e.clientX-b.left)/b.width-.5;wake();});canvas.addEventListener('pointerleave',()=>{pointerX=0;wake();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else wake();});reduced.addEventListener('change',()=>{if(reduced.matches)angle=target;wake();});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;stage.querySelector('.scene-toolbar')?.remove();stage.classList.remove('scene-ready');cancelAnimationFrame(raf);raf=0;canvas.hidden=true;});
 camera.position.set(0,5.7,16);resize();
 return {setProjects,select,setPaused(value){paused=value;if(value)angle=target;wake();}};
}
