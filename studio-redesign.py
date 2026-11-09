from pathlib import Path
p=Path('dist/collection.js');s=p.read_text(encoding='utf-8')
s=s.replace("  center.replaceChildren(makeCard(p));",'''  const projectCard=makeCard(p),story=grid.querySelector('.studio-story');
  const copy=projectCard.querySelector('.collection-copy');
  center.replaceChildren(projectCard);
  if(story){
   const index=visible.findIndex(item=>item.name===name)+1;
   const heading=element('p','studio-eyebrow',`PROJECT ${String(index).padStart(2,'0')} / ${String(visible.length).padStart(2,'0')}`);
   const repoName=element('p','studio-repo-name',p.name);
   story.replaceChildren(heading,copy,repoName);
   if(fade&&!reducedMotion.matches&&story.animate){story.getAnimations().forEach(a=>a.cancel());story.animate([{opacity:.35},{opacity:1}],{duration:220,easing:'ease-out'});}
  }''')
s=s.replace("const mobile=window.innerWidth<=700;rx=grid.clientWidth*(mobile?.38:.43);ry=mobile?157:325;", "const mobile=window.innerWidth<=900;rx=grid.clientWidth*(mobile?.38:.245);ry=mobile?157:245;")
s=s.replace("  const center=element('div','still-center');grid.append(center);", "  const story=element('aside','studio-story');story.setAttribute('aria-label','Selected project details');grid.append(story);\n  const center=element('div','still-center');grid.append(center);")
s=s.replace("button.dataset.name=p.name;", "button.dataset.name=p.name;button.dataset.order=String(pageItems.indexOf(p)+1).padStart(2,'0');")
p.write_text(s,encoding='utf-8')
p=Path('dist/index.html');s=p.read_text(encoding='utf-8');s=s.replace('<link rel="stylesheet" href="still-ring.css">','<link rel="stylesheet" href="still-ring.css"><link rel="stylesheet" href="studio.css">');s=s.replace('SELECTED IDEAS. ALL THE WORK.','THE WORK / AN ONGOING COLLECTION');s=s.replace('Projects &amp; <em>experiments.</em>','Built with purpose.<br><em>Always in progress.</em>');s=s.replace('Choose a project around the circle to explore its work.','A collection of systems, interfaces, and experiments. Pick a project and explore the thinking behind it.');p.write_text(s,encoding='utf-8')
