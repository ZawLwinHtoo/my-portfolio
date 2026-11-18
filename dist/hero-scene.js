import * as THREE from './vendor/three/three.module.js';

const host=document.querySelector('[data-hero-scene]');
if(host){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setClearColor(0x000000,0); host.prepend(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,100);
  camera.position.set(0,.6,10);
  scene.add(new THREE.HemisphereLight(0xf7f3ff,0x11101f,2.4));
  const key=new THREE.PointLight(0x9b8cff,24,24);key.position.set(-4,5,5);scene.add(key);
  const fill=new THREE.PointLight(0x61d6ff,12,18);fill.position.set(5,-1,3);scene.add(fill);
  const rig=new THREE.Group();scene.add(rig);
  const panelMat=new THREE.MeshPhysicalMaterial({color:0x24213d,metalness:.22,roughness:.18,transmission:.1,clearcoat:1,clearcoatRoughness:.12});
  const edgeMat=new THREE.LineBasicMaterial({color:0xc7bcff,transparent:true,opacity:.72});
  const cardGeometry=new THREE.BoxGeometry(2.35,3.05,.13);
  const cards=[];
  [[-2.15,.12,-.62,-.06], [0,.48,.2,0], [2.15,.04,-.56,.06]].forEach(([x,y,z,tilt],i)=>{
    const card=new THREE.Group(); card.position.set(x,y,z); card.rotation.set(tilt,tilt*.45,tilt*.16);
    const surface=new THREE.Mesh(cardGeometry,panelMat.clone()); card.add(surface);
    const edges=new THREE.LineSegments(new THREE.EdgesGeometry(cardGeometry),edgeMat.clone()); card.add(edges);
    const canvas=document.createElement('canvas');canvas.width=360;canvas.height=470;const c=canvas.getContext('2d');
    const gradients=['#9e8cff','#64b7ff','#b391ff']; const g=c.createLinearGradient(0,0,360,470);g.addColorStop(0,'#363052');g.addColorStop(1,'#151326');c.fillStyle=g;c.fillRect(0,0,360,470);
    c.strokeStyle='rgba(223,217,255,.12)';c.lineWidth=1;for(let n=0;n<13;n++){c.beginPath();c.moveTo(n*32,0);c.lineTo(n*32,470);c.stroke();c.beginPath();c.moveTo(0,n*32);c.lineTo(360,n*32);c.stroke();}
    c.fillStyle='rgba(241,238,255,.72)';c.font='12px monospace';c.fillText(`0${i+1} / ${['ARCHITECTURE','INSIGHT','OUTCOME'][i]}`,28,38);
    c.fillStyle=gradients[i];c.fillRect(28,78,84,3);
    c.strokeStyle=gradients[i];c.lineWidth=3;
    if(i===0){[[80,150],[250,150],[165,270],[80,350],[250,350]].forEach(([px,py])=>{c.beginPath();c.arc(px,py,16,0,Math.PI*2);c.stroke();});[[80,150,165,270],[250,150,165,270],[165,270,80,350],[165,270,250,350]].forEach(([a,b,d,e])=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();});}
    if(i===1){c.beginPath();c.moveTo(56,340);c.bezierCurveTo(110,250,140,360,188,210);c.bezierCurveTo(230,85,264,226,310,118);c.stroke();[[56,340],[188,210],[310,118]].forEach(([px,py])=>{c.fillStyle=gradients[i];c.beginPath();c.arc(px,py,7,0,Math.PI*2);c.fill();});}
    if(i===2){[[55,165,95,118],[170,130,95,153],[285,210,45,73],[55,315,210,36]].forEach(([px,py,w,h])=>{c.strokeRect(px,py,w,h);});}
    c.fillStyle='#f3efff';c.font='600 22px sans-serif';c.fillText(['Build','Interpret','Ship'][i],28,420);
    const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
    const face=new THREE.Mesh(new THREE.PlaneGeometry(2.16,2.82),new THREE.MeshBasicMaterial({map:texture}));face.position.z=.071;card.add(face);
    rig.add(card);cards.push({card,texture,baseY:y,tilt});
  });
  const halo=new THREE.Mesh(new THREE.TorusGeometry(3.55,.015,8,120),new THREE.MeshBasicMaterial({color:0x8a7cf0,transparent:true,opacity:.45}));halo.rotation.x=Math.PI/2.25;halo.position.y=-1.55;rig.add(halo);
  let raf=0,last=0,visible=true,paused=reduced.matches,mouseX=0,mouseY=0;
  function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  function frame(t){raf=0;if(!visible||document.hidden)return;const dt=Math.min((t-last)/1000,.05)||.016;last=t; if(!paused){rig.rotation.y+=dt*.14;rig.rotation.x+=(mouseY*.09-rig.rotation.x)*.045;rig.rotation.z+=(mouseX*.045-rig.rotation.z)*.045;cards.forEach((item,i)=>{item.card.position.y=item.baseY+Math.sin(t*.0014+i*.9)*.055;});}renderer.render(scene,camera);if(!paused)raf=requestAnimationFrame(frame);}
  function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
  new ResizeObserver(resize).observe(host);new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();},{rootMargin:'160px'}).observe(host);
  host.addEventListener('pointermove',e=>{if(paused||e.pointerType!=='mouse')return;const r=host.getBoundingClientRect();mouseX=(e.clientX-r.left)/r.width-.5;mouseY=(e.clientY-r.top)/r.height-.5;wake();});host.addEventListener('pointerleave',()=>{mouseX=mouseY=0;});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake();});reduced.addEventListener('change',e=>{paused=e.matches;if(!paused)wake();});resize();wake();
}
