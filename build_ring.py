import json,html
from pathlib import Path
repos=json.loads(Path('repos.json').read_text(encoding='utf-8-sig'))
# Descriptions beyond repository metadata are grounded in the reviewed READMEs.
meta={
'lannpya-ai':('LannPya AI','Delivery systems','Delivery middleware for Myanmar merchants and couriers: order parsing, dispatcher review, buyer confirmation, and rider queues.','Local integration project; AI enrichment is currently mocked.','route','#d4f595'),
'menu-maker':('Menu Maker','Food & interfaces','A menu creation and management application.','Explore the repository for its current implementation.','menu','#f7bf8a'),
'sce-release-management':('Release Management','Developer tooling','Automated tests, semantic versioning, changelog generation, and GitHub releases.','Built with GitHub Actions, semantic-release, and Vitest.','pipeline','#a7d5ff'),
'conveyor_edge_ai':('Conveyor Edge AI','Computer vision','Camera-based conveyor defect detection with YOLO, socket alerts, and a Streamlit monitoring dashboard.','Python, OpenCV, and logged detection records.','vision','#94e0cf'),
'colladraw':('CollabDraw','Distributed collaboration','A shared whiteboard and Draw & Guess game using WebSockets, Redis Pub/Sub, and two FastAPI nodes.','University team project in distributed programming.','board','#c9b2ef'),
'distributed-whiteboard':('Distributed Whiteboard','JavaScript repository','Explore the source and project files in the distributed-whiteboard repository.','Public repository on GitHub.','network','#baa6ee'),
'rescura-sync':('Rescura Sync','Humanitarian logistics','A disaster dispatch project combining disaster alerts, relief-supply estimates, logistics planning, and reports.','FastAPI backend with an HTML, CSS, and JavaScript frontend.','globe','#f0ac9a'),
'Sem7_CPP_Project':('Semester 7 / C++','C++ repository','Explore the source and project files in the Sem7_CPP_Project repository.','Public repository on GitHub.','code','#a6c5ed'),
'SEM2-Web-Pj-':('Semester 2 / Web','Web repository','Explore the source and project files in the SEM2-Web-Pj- repository.','Public repository on GitHub.','web','#dcb5d8'),
'parking-management-system':('Parking Management','JavaScript repository','Explore the source and project files in the parking-management-system repository.','Public repository on GitHub.','parking','#c6dc93'),
'swot':('SWOT','Open-source fork','Identifies academic email addresses and domains to help verify eligibility for academic discounts.','Forked repository; presented separately from original work.','academic','#ead49f'),
'NCC-':('NCC','Profile & code','Config files for my GitHub profile.','Public repository with C++ listed as its primary language.','profile','#a6d9d7'),
'Backup-Programs':('Backup Programs','C repository','Explore the source and project files in the Backup-Programs repository.','Public repository on GitHub.','files','#d4c4af')}
data=[]
for r in repos:
 title,category,desc,note,art,color=meta[r['name']]
 data.append(dict(name=r['name'],title=title,category=category,description=desc,note=note,art=art,color=color,language=r['language'] or 'Other',fork=r['fork'],url=r['html_url']))
Path('dist/projects.json').write_text(json.dumps(data,ensure_ascii=False),encoding='utf-8')
buttons=''.join(f'<button class="orbit-node" type="button" data-index="{i}" aria-pressed="{str(i==0).lower()}" aria-label="Show {html.escape(d["title"])}" style="--node-color:{d["color"]}"><span class="node-art" data-art="{d["art"]}" aria-hidden="true"></span><span class="node-label">{html.escape(d["title"])}</span><span class="node-number">{i+1:02}</span></button>' for i,d in enumerate(data))
options=''.join(f'<option value="{i}">{i+1:02} / {html.escape(d["title"])}</option>' for i,d in enumerate(data))
section='''<section class="project-universe wrap" id="work"><div class="universe-heading"><div><p class="eyebrow">01 / THE PROJECT UNIVERSE</p><h2>Different worlds.<br><em>One curious mind.</em></h2></div><p>13 repositories. A connected body of work.<br>Choose a world. Take a closer look.</p></div>
<div class="universe" id="repositories" aria-label="Circular project gallery"><div class="orbit-lines" aria-hidden="true"><i></i><i></i><i></i></div><div class="orbit-axis axis-x" aria-hidden="true"></div><div class="orbit-axis axis-y" aria-hidden="true"></div><span class="coordinate coordinate-n" aria-hidden="true">EXPLORE / 360°</span><span class="coordinate coordinate-s" aria-hidden="true">IDEAS IN ORBIT</span><div class="orbit-nodes">'''+buttons+'''</div><article class="planet-focus" style="--planet-color:#d4f595"><div class="focus-top"><span id="planet-category">DELIVERY SYSTEMS</span><span id="planet-number">01 / 13</span></div><div class="planet-visual" aria-hidden="true" id="planet-visual"></div><div class="focus-copy"><h3 id="planet-title">LannPya AI</h3><p id="planet-description">Delivery middleware for Myanmar merchants and couriers: order parsing, dispatcher review, buyer confirmation, and rider queues.</p><div class="focus-bottom"><span id="planet-language">Python</span><a id="planet-source" href="https://github.com/ZawLwinHtoo/lannpya-ai" target="_blank" rel="noopener noreferrer">Explore repository ↗</a></div></div></article></div>
<div class="universe-controls"><div class="orbit-arrows"><button type="button" id="orbit-prev" aria-label="Previous repository">←</button><button type="button" id="orbit-next" aria-label="Next repository">→</button><span id="orbit-status" aria-live="polite">01 / 13 · LannPya AI</span></div><label class="orbit-picker">JUMP TO A PROJECT<select id="orbit-select">'''+options+'''</select></label></div><div class="universe-note"><p id="planet-note">Local integration project; AI enrichment is currently mocked.</p><span>Custom concept visuals · 12 original repositories / 1 fork</span></div><a class="universe-github" href="https://github.com/ZawLwinHtoo?tab=repositories" target="_blank" rel="noopener noreferrer">Explore the complete collection on GitHub ↗</a></section>'''
p=Path('dist/index.html');s=p.read_text(encoding='utf-8');start=s.index('<section class="gallery');end=s.index('<section class="about wrap"',start);s=s[:start]+section+'\n'+s[end:]
s=s.replace('<link rel="stylesheet" href="showcase.css"><link rel="stylesheet" href="archive.css">','<link rel="stylesheet" href="universe.css">')
s=s.replace('<script src="showcase.js"></script>','').replace('<script src="archive.js"></script>','')
# Embed public metadata for reliable file previews and no runtime network dependency.
s=s.replace('</body>','<script id="project-data" type="application/json">'+json.dumps(data,ensure_ascii=False).replace('<','\\u003c')+'</script><script src="universe.js"></script></body>')
p.write_text(s,encoding='utf-8')
