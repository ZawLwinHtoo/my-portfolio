import json,html,urllib.request
from pathlib import Path
repos=json.loads(Path('repos.json').read_text(encoding='utf-8-sig'));assets={x['name']:x for x in json.loads(Path('repository-assets.json').read_text())};old={x['name']:x for x in json.loads(Path('dist/projects.json').read_text())}
covers={'lannpya-ai':('docs/mapping-routing/screenshots/dispatcher-preview-desktop.png','Actual routing interface'),'menu-maker':('assets/sample-orange.jpg','Menu artwork from the repository'),'SEM2-Web-Pj-':('My_Otaku_Garden/project_start/main/Anime Review Pages/DVD Images/ponyo1.jpg','Artwork used in the web project')}
Path('dist/covers').mkdir(exist_ok=True)
config={};snapshot=[]
for r in repos:
 name=r['name'];m=old[name];files=assets[name]['files'];files=[x for x in files if not any(p in x for p in ['.env','uploads/','.impeccable','.claude','.idea']) and not x.endswith(('.exe','.o'))][:7]
 item={'name':name,'title':m['title'],'description':m['description'],'language':r['language'] or 'Other','fork':r['fork'],'url':r['html_url'],'homepage':r.get('homepage') or '', 'updated':r['updated_at'],'files':files,'image':'','imageLabel':''}
 if name in covers:
  path,label=covers[name];url='https://raw.githubusercontent.com/'+r['full_name']+'/'+r['default_branch']+'/'+urllib.parse.quote(path)
  dest='covers/'+name+Path(path).suffix
  try:urllib.request.urlretrieve(url,'dist/'+dest);item.update(image=dest,imageLabel=label)
  except Exception:pass
 config[name]={k:item[k] for k in ['title','description','files','image','imageLabel']}
 snapshot.append(item)
Path('dist/collection-config.json').write_text(json.dumps(config,ensure_ascii=False),encoding='utf-8')
Path('dist/repositories.json').write_text(json.dumps({'checkedAt':'2026-11-09','items':snapshot},ensure_ascii=False),encoding='utf-8')
e=html.escape
def card(x):
 visual='<img loading="lazy" src="'+e(x['image'])+'" alt="'+e(x['imageLabel'])+'"/><span class="image-caption">'+e(x['imageLabel'])+'</span>' if x['image'] else '<div class="file-preview"><span class="file-heading">'+e(x['name'])+' /</span>'+''.join('<span><i>↳</i> '+e(f)+'</span>' for f in x['files'])+'</div>'
 return '<article class="collection-card"><a class="collection-visual" href="'+e(x['url'])+'" target="_blank" rel="noopener noreferrer" aria-label="View '+e(x['title'])+' source">'+visual+'</a><div class="collection-copy"><div class="collection-meta"><span>'+e(x['language'])+'</span><span>'+('Fork' if x['fork'] else 'Original repository')+'</span></div><h3>'+e(x['title'])+'</h3><p>'+e(x['description'])+'</p><a href="'+e(x['url'])+'" target="_blank" rel="noopener noreferrer">View repository ↗</a></div></article>'
section='''<section class="collection wrap" id="work"><div id="repositories"></div><div class="collection-heading"><div><p class="eyebrow">SELECTED IDEAS. ALL THE WORK.</p><h2>Projects &amp; <em>experiments.</em></h2></div><p>Software, interfaces, and things learned along the way.</p></div><div class="collection-controls"><label>Find a project<input type="search" id="collection-search" placeholder="Search repositories or technologies"></label><label>Language<select id="collection-language"><option value="">All languages</option></select></label><button type="button" id="collection-refresh">Refresh projects ↻</button></div><div class="collection-status"><p id="collection-count" role="status">13 public repositories</p><p id="collection-sync" role="status">Saved GitHub collection</p></div><div class="collection-grid" id="collection-grid">'''+''.join(card(x) for x in snapshot)+'''</div><p id="collection-empty" hidden>No projects match. Try another search or language.</p><a class="collection-all" href="https://github.com/ZawLwinHtoo?tab=repositories" target="_blank" rel="noopener noreferrer">Visit the complete GitHub collection ↗</a></section>'''
p=Path('dist/index.html');s=p.read_text(encoding='utf-8');a=s.index('<section class="project-universe');b=s.index('<section class="about wrap"',a);s=s[:a]+section+'\n'+s[b:];s=s.replace('<link rel="stylesheet" href="universe.css">','<link rel="stylesheet" href="collection.css">');a=s.index('<script id="project-data"');b=s.index('</body>',a);s=s[:a]+'<script id="collection-snapshot" type="application/json">'+json.dumps({'checkedAt':'2026-11-09','items':snapshot},ensure_ascii=False).replace('<','\\u003c')+'</script><script src="collection.js"></script>'+s[b:];p.write_text(s,encoding='utf-8')
