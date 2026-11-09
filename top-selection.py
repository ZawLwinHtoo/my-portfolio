from pathlib import Path
p=Path('dist/collection.js');s=p.read_text(encoding='utf-8');s=s.replace(" let selectedName='',visible=[],ringPage=0;",''' let selectedName='',visible=[],ringPage=0;
 let ringAngle=0,orbitFrame=0,rx=0,ry=0;
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 function paintRing(){const nodes=[...grid.querySelectorAll('.still-node')];nodes.forEach((node,i)=>{const angle=(-90+i*360/nodes.length+ringAngle)*Math.PI/180;node.style.transform=`translate3d(${Math.cos(angle)*rx}px,${Math.sin(angle)*ry}px,0)`;});}
 function alignSelected(animate){
  const nodes=[...grid.querySelectorAll('.still-node')],index=nodes.findIndex(n=>n.dataset.name===selectedName);
  cancelAnimationFrame(orbitFrame);orbitFrame=0;if(index<0)return;
  let target=-index*360/nodes.length;target+=Math.round((ringAngle-target)/360)*360;
  const from=ringAngle,distance=target-from;
  if(!animate||reducedMotion.matches||Math.abs(distance)<.01){ringAngle=target;paintRing();return;}
  const duration=420+Math.abs(distance)/180*220;
  let started=null;
  function tick(now){if(started===null)started=now;const t=Math.min((now-started)/duration,1);const ease=(1-Math.cos(Math.PI*t))/2;ringAngle=from+distance*ease;paintRing();if(t<1)orbitFrame=requestAnimationFrame(tick);else{orbitFrame=0;ringAngle=target;paintRing();}}
  orbitFrame=requestAnimationFrame(tick);
 }
 reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches)alignSelected(false);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)alignSelected(false);});''')
s=s.replace("  const picker=grid.querySelector('.still-picker');picker.value=name;", "  const picker=grid.querySelector('.still-picker');picker.value=name;\n  alignSelected(fade);")
a=s.index(' function placeNodes(){');b=s.index(' function render(){',a)
s=s[:a]+''' function placeNodes(){
  const mobile=window.innerWidth<=700;rx=grid.clientWidth*(mobile?.38:.43);ry=mobile?157:325;
  grid.style.setProperty('--ring-rx',rx+'px');grid.style.setProperty('--ring-ry',ry+'px');paintRing();
 }
'''+s[b:]
s=s.replace("  grid.classList.add('stationary-gallery');grid.replaceChildren();", "  cancelAnimationFrame(orbitFrame);orbitFrame=0;grid.classList.add('stationary-gallery');grid.replaceChildren();")
s=s.replace("  const center=element('div','still-center');grid.append(center);", "  const marker=element('div','ring-marker','SELECTED PROJECT');marker.setAttribute('aria-hidden','true');grid.append(marker);\n  const center=element('div','still-center');grid.append(center);")
s=s.replace("  choose(selectedName,false);placeNodes();", "  placeNodes();choose(selectedName,false);")
old="picker.addEventListener('change',()=>{const p=visible.find(p=>p.name===picker.value);ringPage=Math.floor(visible.indexOf(p)/pageSize);selectedName=p.name;render();});"
new="picker.addEventListener('change',()=>{const p=visible.find(p=>p.name===picker.value);const nextPage=Math.floor(visible.indexOf(p)/pageSize);if(nextPage===ringPage){choose(p.name);}else{ringPage=nextPage;selectedName=p.name;render();}});"
assert old in s;s=s.replace(old,new);p.write_text(s,encoding='utf-8')
p=Path('dist/still-ring.css');s=p.read_text(encoding='utf-8');s+='''
/* A selection moves to twelve o'clock, then the ring stops. */
.ring-marker{position:absolute;top:-17px;left:50%;transform:translateX(-50%);font:7px monospace;letter-spacing:1.5px;color:#d7f79d;white-space:nowrap;text-align:center}.ring-marker:after{content:'';display:block;width:5px;height:5px;border-right:1px solid #d7f79d;border-bottom:1px solid #d7f79d;transform:rotate(45deg);margin:4px auto 0}.still-node{will-change:transform}.still-node[aria-pressed=true]{z-index:4}.still-node[aria-pressed=true] .still-thumb{border:2px solid #defba9;box-shadow:0 0 0 5px #d6f89512,0 0 0 9px #d6f89506,0 0 26px #c4ee7150}.still-node[aria-pressed=true] .still-label{font-weight:700;color:#e2f9bd}.still-center{border-color:#688451;box-shadow:0 18px 65px #0005,0 0 45px #a8d66109}.stationary-gallery{margin-top:32px}.still-track{border-color:#b9d89533}@media(max-width:700px){.ring-marker{top:-20px;font-size:6px;letter-spacing:1px}.stationary-gallery{margin-top:35px}}
''';p.write_text(s,encoding='utf-8')
