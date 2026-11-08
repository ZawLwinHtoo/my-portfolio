const fs=require('fs'),vm=require('vm'),assert=require('assert');
const data=JSON.parse(fs.readFileSync('dist/projects.json','utf8'));
function run(reduced){
 let queue=new Map(),serial=0,now=0;
 function el(){return {children:[],attrs:{},handlers:{},clientWidth:1100,clientHeight:780,style:{setProperty(k,v){this[k]=v}},classList:{add(){},remove(){}},append(...xs){this.children.push(...xs)},querySelector(){return el()},querySelectorAll(){return []},removeAttribute(){},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.handlers[k]=f},cloneNode(){return el()},remove(){},focus(){},animate(){return {cancel(){},onfinish:null}}};}
 const nodes=data.map(el),stage=el(),card=el(),ids={};card.children=[el(),el(),el()];
 for(const id of ['project-data','planet-category','planet-number','planet-visual','planet-title','planet-description','planet-language','planet-source','planet-note','orbit-status','orbit-select','orbit-prev','orbit-next'])ids[id]=el();ids['project-data'].textContent=JSON.stringify(data);
 const document={hidden:false,getElementById(id){return ids[id]},createElement:el,querySelectorAll(){return nodes},querySelector(s){if(s==='.universe')return stage;if(s==='.planet-focus')return card;return el()},addEventListener(){}};
 const window={innerWidth:1300,addEventListener(){},matchMedia(){return {matches:reduced,addEventListener(){}}}};
 vm.runInNewContext(fs.readFileSync('dist/universe.js','utf8'),{document,window,requestAnimationFrame(fn){queue.set(++serial,fn);return serial},cancelAnimationFrame(id){queue.delete(id)}});
 function step(){now+=1000/60;const tasks=[...queue.values()];queue.clear();tasks.forEach(fn=>fn(now));for(const node of nodes){const [x,y]=node.style.transform.match(/translate3d\(([^p]+)px,([^p]+)px/).slice(1).map(Number);assert(Math.abs((x/456.5)**2+(y/315.9)**2-1)<1e-9,'Node left the ellipse');}assert(queue.size<=1,'Duplicate animation loops');}
 nodes[6].handlers.click();for(let i=0;i<8;i++)step();nodes[1].handlers.click();step();nodes[12].handlers.click();for(let i=0;i<240;i++)step();
 assert.equal(queue.size,0,'Spring did not settle');assert.equal(ids['planet-title'].textContent,data[12].title);assert.equal(ids['planet-source'].href,data[12].url);assert.equal(nodes.filter(n=>n.attrs['aria-pressed']==='true').length,1);
 ids['orbit-next'].handlers.click();for(let i=0;i<240;i++)step();assert.equal(ids['planet-title'].textContent,data[0].title);
 const first=nodes[0].style.transform.match(/translate3d\(([^p]+)px,([^p]+)px/).slice(1).map(Number);assert(Math.abs(first[0])<.001&&Math.abs(first[1]-315.9)<.001);
 nodes[0].handlers.click();assert.equal(queue.size,0,'Same project should not animate');
 if(reduced)assert.equal(queue.size,0);
}
run(false);run(true);console.log('Passed: curved trajectories, rapid retargeting, single animation loop, settling, wraparound, same-selection no-op, and reduced motion.');
