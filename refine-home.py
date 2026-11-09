from pathlib import Path
p=Path('dist/index.html');s=p.read_text(encoding='utf-8');s=s.replace('<link rel="stylesheet" href="profile.css">','<link rel="stylesheet" href="profile.css"><link rel="stylesheet" href="home.css">')
s=s.replace('</a></div></div><aside class="hero-aside">','</a></div><p class="hero-context"><span>Software Engineering</span><i aria-hidden="true"></i><span>Business studies</span><i aria-hidden="true"></i><span>Yangon, Myanmar</span></p></div><aside class="hero-aside">',1)
s=s.replace('FORM / FUNCTION / POSSIBILITY','CURIOSITY, IN MOTION')
a=s.index('<div class="hero-foot">');b=s.index('</section>',a)
s=s[:a]+'''<div class="hero-foot"><ul class="home-discipline" aria-label="Project focus"><li>BACKEND SYSTEMS</li><li>REAL-TIME APPLICATIONS</li><li>COMPUTER VISION</li></ul><a class="home-scroll" href="#work">EXPLORE THE WORK <span aria-hidden="true">&#8595;</span></a></div>'''+s[b:]
p.write_text(s,encoding='utf-8')
p=Path('dist/script.js');s=p.read_text(encoding='utf-8');s=s.replace('time * .13 + .3','time * .075 + .3').replace('Math.min(width * .24, height * .34)','Math.min(width * .25, height * .33)')
a=s.index('    const points = geometry.map');b=s.index('  function stop()',a)
s=s[:a]+'''    const projected=geometry.map(([x,y,z,v,u])=>{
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
'''+s[b:]
p.write_text(s,encoding='utf-8')
