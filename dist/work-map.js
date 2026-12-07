import { createPureWorld } from './pure-world.js?v=83';

(() => {
  // pure-3d.css?v=20 is preloaded in <head> to prevent old-UI flash on refresh

  // Minimal professional HUD
  const ui = document.createElement('div');
  ui.className = 'pure-ui';
  ui.innerHTML =
    '<header class="pure-topbar">' +
    '<a href="#studio" class="pure-brand" data-go-zone="0" aria-label="Zaw Lwin Htoo — Studio"><span class="pure-brand-dot" aria-hidden="true"></span>ZLH</a>' +
    '<div class="pure-top-right">' +
    '<span class="pure-hint-pill">Drag to orbit · Scroll or 1–5 to navigate</span>' +
    '<button type="button" class="pure-day-pill" data-toggle-2d title="Switch to classic 2D portfolio">2D</button>' +
    '<button type="button" class="pure-day-pill" data-toggle-night aria-pressed="false" title="Switch Day / Night sky">☀ Day</button>' +
    '<button type="button" class="pure-house-pill" data-toggle-house aria-pressed="false">Architectural Overview</button>' +
    '<button type="button" class="pure-cta-pill" data-open-contact>Contact ↗</button>' +
    '</div>' +
    '</header>' +
    '<div class="pure-bottom">' +
    '<div class="pure-zone-caption" data-zone-caption><b>01</b>Studio Workspace</div>' +
    '<nav class="pure-dock" aria-label="3D Studio Navigation">' +
    '<button type="button" data-zone-step="-1" aria-label="Previous room">‹</button>' +
    '<button type="button" data-zone-btn="0" aria-current="true">01 Studio</button>' +
    '<button type="button" data-zone-btn="1" aria-current="false">02 Achievements</button>' +
    '<button type="button" data-zone-btn="2" aria-current="false">03 Projects</button>' +
    '<button type="button" data-zone-btn="3" aria-current="false">04 Stack &amp; Journey</button>' +
    '<button type="button" data-zone-btn="4" aria-current="false">05 Contact</button>' +
    '<button type="button" data-zone-step="1" aria-label="Next room">›</button>' +
    '<button type="button" class="is-house" data-toggle-house aria-pressed="false">Overview</button>' +
    '</nav>' +
    '</div>';
  document.body.append(ui);

  // Hero floating typography + Engineering Stack summary (only visible in Zone 0)
  const heroCopy = document.createElement('section');
  heroCopy.className = 'pure-hero-copy';
  heroCopy.setAttribute('aria-label', 'Introduction');
  heroCopy.innerHTML =
    '<div class="pure-hero-badge"><i aria-hidden="true"></i>SOFTWARE ENGINEER · YANGON</div>' +
    '<h1>Built with curiosity.<em>Made to matter.</em></h1>' +
    '<p>Zaw Lwin Htoo — AI-native product engineer bridging scalable backend architecture with viable business models.</p>' +
    '<div class="pure-hero-btns">' +
    '<button type="button" class="pure-btn-primary" data-go-zone="2">Explore Projects ↘</button>' +
    '<a class="pure-btn-ghost" href="https://github.com/ZawLwinHtoo" target="_blank" rel="noopener noreferrer">GitHub ↗</a>' +
    '</div>';
  document.body.append(heroCopy);

  // Explicit per-room takeaway panel (Zones 1..4; matches Zone 0 editorial hero clarity)
  const roomBrief = document.createElement('aside');
  roomBrief.className = 'pure-room-brief';
  roomBrief.hidden = true;
  roomBrief.innerHTML =
    '<div class="pure-brief-kicker" data-b-kicker></div>' +
    '<h2 data-b-title></h2>' +
    '<p data-b-body></p>' +
    '<div class="pure-brief-pts" data-b-pts></div>';
  document.body.append(roomBrief);

  const bKicker = roomBrief.querySelector('[data-b-kicker]');
  const bTitle = roomBrief.querySelector('[data-b-title]');
  const bBody = roomBrief.querySelector('[data-b-body]');
  const bPts = roomBrief.querySelector('[data-b-pts]');
  const ROOM_POS = { 1: 'bottom-strip', 2: 'bottom-strip', 3: 'bottom-left', 4: 'bottom-right' };
  const ROOM_BRIEFS = {
    1: {
      kicker: '02 · HONORS & PARTICIPATIONS',
      title: 'National Win & Hackathons',
      body: 'ASEAN DSE 2026 Myanmar National 1st Place & Manila Regional Finalist, alongside NASA Space Apps, Digit7 Jam, and AI Ocean. Click any frame to inspect.',
      pts: ['ASEAN DSE 2026', 'NASA Space Apps', 'Digit7 Jam', 'EF SET C1'],
    },
    2: {
      kicker: '03 · FEATURED SYSTEMS',
      title: 'Production & AI Engineering',
      body: 'Shipping backend APIs, real-time WebSocket engines, and YOLO edge vision pipelines. Click any 3D display to inspect.',
      pts: ['LannPya AI · FastAPI', 'Conveyor Edge AI', 'CollabDraw · Redis'],
    },
    3: {
      kicker: '04 · EDUCATION & STACK',
      title: 'Software Eng. × Business',
      body: 'B.C.Sc. in Software Engineering (UIT) paired with Business Studies (MIT). Click any tech module or the timeline monitor to inspect.',
      pts: [],
    },
    4: {
      kicker: '05 · DIRECT CONTACT',
      title: 'Let’s Build Together',
      body: 'Based in Yangon, Myanmar and open to software engineering, AI systems, and product collaborations.',
      pts: ['Yangon · GMT+6:30', 'Backend & AI Roles', 'Open to Collaborate'],
    },
  };

  // Gallery search & pagination bar (only visible in Zone 2)
  const galleryBar = document.createElement('div');
  galleryBar.className = 'pure-gallery-bar';
  galleryBar.hidden = true;
  galleryBar.innerHTML =
    '<input type="search" placeholder="Search repositories…" aria-label="Search projects" data-p-search>' +
    '<span class="pure-page-nav">' +
    '<button type="button" data-p-prev aria-label="Previous projects">←</button>' +
    '<span data-p-label>1/5</span>' +
    '<button type="button" data-p-next aria-label="Next projects">→</button>' +
    '</span>';
  document.body.append(galleryBar);

  // Contextual Inspector Drawer (Projects, Tech Stack, or Contact — shows tools/files cleanly)
  const drawer = document.createElement('aside');
  drawer.className = 'pure-drawer pure-interactive';
  drawer.hidden = true;
  drawer.setAttribute('aria-live', 'polite');
  drawer.innerHTML =
    '<div class="pure-drawer-head"><span data-d-kicker>PROJECT</span><button type="button" class="pure-drawer-close" aria-label="Close panel">×</button></div>' +
    '<img class="pure-drawer-img" data-d-img alt="" hidden>' +
    '<h3 data-d-title></h3>' +
    '<p data-d-body></p>' +
    '<div class="pure-drawer-tags" data-d-tags hidden></div>' +
    '<div class="pure-drawer-links" data-d-links></div>';
  document.body.append(drawer);

  // 3D-Projected Clean Frosted Room Labels in Architectural Overview (no floor tags)
  const villaPinsWrap = document.createElement('div');
  villaPinsWrap.className = 'pure-villa-pins';
  villaPinsWrap.hidden = true;
  const PIN_TITLES = [
    '01 Studio Desk',
    '02 Achievements',
    '03 Projects',
    '04 Stack & Journey',
    '05 About & Contact',
  ];
  const villaPinEls = PIN_TITLES.map((text, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pure-villa-pin';
    b.dataset.goZone = String(idx);
    b.innerHTML = `<i aria-hidden="true"></i><span>${text}</span>`;
    villaPinsWrap.append(b);
    return b;
  });
  document.body.append(villaPinsWrap);

  // Full-Screen Certificate / Photo Lightbox
  const lightbox = document.createElement('div');
  lightbox.className = 'pure-lightbox';
  lightbox.hidden = true;
  lightbox.innerHTML =
    '<div class="pure-lightbox-card">' +
    '<button type="button" class="pure-lightbox-close" aria-label="Close full view">×</button>' +
    '<img alt="">' +
    '<div class="pure-lightbox-caption"></div>' +
    '</div>';
  document.body.append(lightbox);
  const lbImg = lightbox.querySelector('img');
  const lbCaption = lightbox.querySelector('.pure-lightbox-caption');
  function openLightbox(src, caption) {
    if (!src) return;
    lbImg.src = src;
    lbImg.alt = caption || 'Certificate preview';
    lbCaption.textContent = caption || '';
    lightbox.hidden = false;
  }
  lightbox.querySelector('.pure-lightbox-close').addEventListener('click', () => {
    lightbox.hidden = true;
  });
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.hidden = true;
  });

  const dKicker = drawer.querySelector('[data-d-kicker]');
  const dImg = drawer.querySelector('[data-d-img]');
  const dTitle = drawer.querySelector('[data-d-title]');
  const dBody = drawer.querySelector('[data-d-body]');
  const dTags = drawer.querySelector('[data-d-tags]');
  const dLinks = drawer.querySelector('[data-d-links]');
  dImg.addEventListener('click', () => {
    if (dImg.src) openLightbox(dImg.src, dTitle.textContent);
  });
  drawer.querySelector('.pure-drawer-close').addEventListener('click', () => {
    drawer.hidden = true;
    if (currentZone >= 1 && !world?.isHouseMode()) roomBrief.hidden = false;
    world?.clearInspect?.();
  });

  function safeLink(url) {
    try {
      const u = new URL(url, location.href);
      return u.origin === location.origin || u.protocol === 'https:' || u.protocol === 'mailto:' ? u.href : null;
    } catch {
      return null;
    }
  }

  function showDrawer({ kicker, title, body, image = '', tags = [], links = [] }) {
    roomBrief.hidden = true;
    dKicker.textContent = kicker;
    if (image) {
      dImg.src = image;
      dImg.alt = title;
      dImg.title = 'Click to view full photo';
      dImg.hidden = false;
      dImg.style.display = 'block';
    } else {
      dImg.removeAttribute('src');
      dImg.alt = '';
      dImg.removeAttribute('title');
      dImg.hidden = true;
      dImg.style.display = 'none';
    }
    dTitle.textContent = title;
    dBody.textContent = body;
    dTags.replaceChildren();
    dTags.hidden = tags.length === 0;
    tags.forEach((t) => {
      const s = document.createElement('span');
      s.textContent = t;
      dTags.append(s);
    });
    dLinks.replaceChildren();
    if (image) {
      const zoomBtn = document.createElement('button');
      zoomBtn.type = 'button';
      zoomBtn.textContent = 'View Full Photo ⤢';
      zoomBtn.style.cssText =
        'border:0;border-radius:999px;padding:9px 14px;background:#17161a;color:#fff;font:600 12px/1 "Plus Jakarta Sans",sans-serif;cursor:pointer;';
      zoomBtn.addEventListener('click', () => openLightbox(image, title));
      dLinks.append(zoomBtn);
    }
    links.forEach(({ label, url, secondary }) => {
      const href = safeLink(url);
      if (!href) return;
      const a = document.createElement('a');
      a.href = href;
      if (href.startsWith('https://')) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      if (secondary) a.className = 'secondary';
      a.textContent = label;
      dLinks.append(a);
    });
    drawer.hidden = false;
  }

  // Live data state & repository curation
  const snapshotItems = (() => {
    try {
      return JSON.parse(document.getElementById('collection-snapshot').textContent).items || [];
    } catch {
      return [];
    }
  })();
  const snapshotByName = new Map(snapshotItems.map((it) => [String(it.name || '').toLowerCase(), it]));
  const EXCLUDED_REPOS = new Set(['zawlwinhtoo', 'ncc-']);
  const FEATURED_ORDER = [
    'lannpya-ai',
    'conveyor_edge_ai',
    'colladraw',
    'rescura-sync',
    'menu-maker',
    'sce-release-management',
    'nasa-space-app-challenge',
    'distributed-whiteboard',
    'parking-management-system',
  ];
  const ENRICHED_DESCRIPTIONS = {
    'nasa-space-app-challenge': 'NASA Space Apps Challenge web platform & interactive mission prototype built with TypeScript.',
    'distributed-whiteboard': 'Real-time distributed collaborative canvas supporting multi-user synchronized drawing.',
    'parking-management-system': 'Structured parking slot tracking, ticketing, and capacity management system.',
    'sem2-web-pj-': 'Interactive web application project built with HTML, CSS, and client-side JavaScript.',
    'sem7_cpp_project': 'Systems-level C++ semester engineering project focused on algorithms and data structures.',
    'backup-programs': 'Automated Python file-backup and synchronization utility scripts.',
  };

  function curateRepositories(list) {
    const curated = (list || [])
      .filter((p) => !EXCLUDED_REPOS.has(String(p.name || '').toLowerCase()))
      .map((p) => {
        const key = String(p.name || '').toLowerCase();
        const snap = snapshotByName.get(key);
        const rawDesc = String(p.description || '').trim();
        const isGeneric = !rawDesc || /^explore the source/i.test(rawDesc);
        const description = !isGeneric
          ? rawDesc
          : (snap?.description && !/^explore the source/i.test(snap.description)
              ? snap.description
              : ENRICHED_DESCRIPTIONS[key] || `${p.language || 'Software'} engineering project on GitHub.`);
        return {
          ...snap,
          ...p,
          title: snap?.title || p.title || p.name,
          description,
          image: p.image && !p.image.startsWith('http') ? p.image : snap?.image || '',
        };
      });

    curated.sort((a, b) => {
      const ia = FEATURED_ORDER.indexOf(String(a.name || '').toLowerCase());
      const ib = FEATURED_ORDER.indexOf(String(b.name || '').toLowerCase());
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return 0;
    });
    return curated;
  }

  let items = curateRepositories(window.portfolioRepositoryState?.items || snapshotItems);
  let profile = null;
  try {
    profile = JSON.parse(document.getElementById('profile-snapshot').textContent);
  } catch {}

  let area = 'all';
  let page = 0;
  const pageSize = 3;
  let shown = [];
  const patterns = {
    backend: /backend|api|server|dispatch|delivery|parking|logistics|data/,
    realtime: /real.time|websocket|whiteboard|collab|redis|shared/,
    vision: /vision|yolo|opencv|detect|camera|conveyor/,
  };

  const searchInput = galleryBar.querySelector('[data-p-search]');
  const pageLabel = galleryBar.querySelector('[data-p-label]');
  const prevBtn = galleryBar.querySelector('[data-p-prev]');
  const nextBtn = galleryBar.querySelector('[data-p-next]');

  const zoneBtns = [...ui.querySelectorAll('[data-zone-btn]')];
  const houseBtns = [...ui.querySelectorAll('[data-toggle-house]')];
  const nightBtn = ui.querySelector('[data-toggle-night]');
  nightBtn?.addEventListener('click', () => {
    if (!world) return;
    const next = !world.isNightMode();
    world.setNightMode(next);
    nightBtn.setAttribute('aria-pressed', String(next));
    nightBtn.textContent = next ? '🌙 Night' : '☀ Day';
    document.body.classList.toggle('is-night-mode', next);
  });
  const zoneCaption = ui.querySelector('[data-zone-caption]');
  const ZONE_LABELS = [
    ['01', 'Studio Workspace'],
    ['02', 'Achievements & Participations'],
    ['03', 'Project Gallery'],
    ['04', 'Stack & Journey'],
    ['05', 'About & Contact'],
  ];

  let currentZone = 0;
  let world = null;

  function inferTools(p) {
    const text = `${p.name} ${p.description} ${(p.files || []).join(' ')}`.toLowerCase();
    const tools = [p.language || 'Source'];
    if (/fastapi|uvicorn|pydantic/.test(text)) tools.push('FastAPI');
    if (/websocket|collab|whiteboard/.test(text)) tools.push('WebSockets');
    if (/redis/.test(text)) tools.push('Redis');
    if (/docker/.test(text)) tools.push('Docker');
    if (/yolo/.test(text)) tools.push('YOLO');
    if (/opencv|cv2|camera/.test(text)) tools.push('OpenCV');
    if (/streamlit/.test(text)) tools.push('Streamlit');
    if (/semantic|release|vitest|actions/.test(text)) tools.push('GitHub Actions');
    const files = (p.files || []).filter((f) => !String(f).startsWith('.')).slice(0, 2);
    return [...new Set([...tools, ...files])].slice(0, 5);
  }

  function openContactDrawer() {
    if (currentZone === 4) roomBrief.hidden = true;
    const emails = profile?.emails || ['Atsuyukitetsuo71@gmail.com', 'zawlwinhtoo5@icloud.com'];
    showDrawer({
      kicker: '05 · DIRECT CONTACT · YANGON',
      title: 'Let’s Build Together',
      body: 'Available for software engineering, backend/API, and AI systems roles or product collaborations.',
      tags: ['Open to Work', 'Backend & AI', 'Yangon · GMT+6:30'],
      links: [
        { label: 'Email Primary ↗', url: `mailto:${emails[0]}` },
        { label: 'iCloud Email ↗', url: `mailto:${emails[1] || emails[0]}`, secondary: true },
        { label: 'LinkedIn ↗', url: 'https://www.linkedin.com/in/zaw-lwin-htoo-713865250', secondary: true },
        { label: 'GitHub ↗', url: 'https://github.com/ZawLwinHtoo', secondary: true },
      ],
    });
  }

  function handleZoneChange(idx, _zone, isHouse = false) {
    currentZone = idx;
    document.body.classList.toggle('is-minimized-house', isHouse);
    zoneBtns.forEach((b, i) => {
      const active = !isHouse && i === idx;
      b.setAttribute('aria-current', String(active));
      if (active) b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
    houseBtns.forEach((b) => {
      b.setAttribute('aria-pressed', String(isHouse));
      if (b.classList.contains('pure-house-pill')) {
        b.textContent = isHouse ? 'Enter Active Room ↘' : 'Architectural Overview';
      } else {
        b.textContent = isHouse ? 'Enter Room ↘' : 'Overview';
      }
    });
    if (isHouse) {
      zoneCaption.innerHTML = '<b>360° VILLA</b>Drag to rotate · Scroll to zoom · Click a label or wing';
      heroCopy.hidden = true;
      roomBrief.hidden = true;
      galleryBar.hidden = true;
      drawer.hidden = true;
      villaPinsWrap.hidden = false;
      syncHintPill();
      return;
    }
    villaPinsWrap.hidden = true;
    const [num, name] = ZONE_LABELS[idx] || ['01', 'Studio'];
    zoneCaption.innerHTML = `<b>${num}</b>${name}`;
    heroCopy.hidden = idx !== 0;
    const brief = ROOM_BRIEFS[idx];
    if (brief) {
      roomBrief.dataset.pos = ROOM_POS[idx] || 'bottom-left';
      bKicker.textContent = brief.kicker;
      bTitle.textContent = brief.title;
      bBody.textContent = brief.body;
      if (roomBrief.dataset.pos === 'bottom-strip') {
        const headWrap = document.createElement('div');
        headWrap.style.flex = '0 0 auto';
        headWrap.append(bKicker, bTitle);
        roomBrief.replaceChildren(headWrap, bBody, bPts);
      } else {
        roomBrief.replaceChildren(bKicker, bTitle, bBody, bPts);
      }
      bPts.replaceChildren(...brief.pts.map((t) => { const s = document.createElement('span'); s.textContent = t; return s; }));
      roomBrief.hidden = false;
    } else {
      roomBrief.hidden = true;
    }
    galleryBar.hidden = idx !== 2;
    drawer.hidden = true;
    syncHintPill();
  }

  const hintPill = ui.querySelector('.pure-hint-pill');
  function syncHintPill() {
    if (!hintPill || !world) return;
    if (world.isHouseMode()) {
      hintPill.textContent = 'Drag to rotate · Scroll to zoom · Esc to exit';
    } else if (world.isInspecting?.()) {
      hintPill.textContent = 'Click links or outside · Esc to zoom out';
    } else {
      hintPill.textContent = 'Drag to orbit · Scroll or 1–5 to navigate';
    }
  }

  // Bulletproof boot failsafe: remove boot class after 2.5s OR on WebGL error
  let bootRemoved = false;
  const removeBootClass = () => {
    if (bootRemoved) return;
    bootRemoved = true;
    document.documentElement.classList.remove('pure-3d-boot');
    console.log('[3D Boot] Failsafe triggered or scene ready');
  };
  setTimeout(removeBootClass, 2500);

  try {
    world = createPureWorld({
      onZoneChange: handleZoneChange,
    onHoverRoom: (zone) => {
      if (!world?.isHouseMode()) return;
      zoneCaption.innerHTML = zone
        ? `<b>ENTER</b>${zone.name}`
        : '<b>360° VILLA</b>Drag to rotate · Scroll to zoom · Click a label or wing';
    },
    onProjectPins: (pins) => {
      pins.forEach((p, idx) => {
        const el = villaPinEls[idx];
        if (!el) return;
        el.style.opacity = p.visible ? '1' : '0';
        el.style.pointerEvents = p.visible ? 'auto' : 'none';
        el.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0) translate(-50%, -50%)`;
      });
    },
    onSelectProject: (idx) => {
      const p = shown[idx];
      if (!p) return;
      const links = [{ label: 'View repository ↗', url: p.url }];
      if (p.homepage) links.push({ label: 'Live demo ↗', url: p.homepage, secondary: true });
      showDrawer({
        kicker: `${p.language || 'CODE'} · ${p.fork ? 'FORKED REPOSITORY' : 'PUBLIC REPOSITORY'}`,
        title: p.title || p.name,
        body: p.description,
        tags: inferTools(p),
        links,
      });
    },
    onSelectAchievement: (item) => {
      showDrawer({
        kicker: item.kicker,
        title: item.title,
        body: item.body,
        image: item.image,
        tags: item.tags || [],
        links: item.links || [],
      });
    },
    onSelectStack: (item) => {
      roomBrief.hidden = true;
      showDrawer({
        kicker: `ENGINEERING TOOLING · ${item.label}`,
        title: item.name,
        body: `${item.role || 'Core Stack'} — Applied in production & university systems: ${item.project}.`,
        tags: [item.label, item.role || 'Core Stack'],
        links: [{ label: 'Browse repositories ↗', url: 'https://github.com/ZawLwinHtoo?tab=repositories' }],
      });
    },
    onSelectJourney: () => {
      roomBrief.hidden = true;
      drawer.hidden = true;
      syncHintPill();
    },
    onClearInspect: () => {
      if (currentZone >= 1 && !world?.isHouseMode()) roomBrief.hidden = false;
      syncHintPill();
    },
    onOpenContact: openContactDrawer,
  });

  function renderProjects() {
    const q = searchInput.value.trim().toLowerCase();
    const filtered = items.filter((p) => {
      const text = `${p.name} ${p.title} ${p.description} ${p.language} ${(p.files || []).join(' ')}`.toLowerCase();
      return text.includes(q);
    });
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pages - 1);
    shown = filtered.slice(page * pageSize, page * pageSize + pageSize);
    pageLabel.textContent = `${page + 1}/${pages}`;
    prevBtn.disabled = page === 0;
    nextBtn.disabled = page >= pages - 1;
    world.setProjects(shown);
  }

  searchInput.addEventListener('input', () => {
    page = 0;
    const return3dBtn = document.createElement('button');
  return3dBtn.type = 'button';
  return3dBtn.className = 'pure-3d-return-pill';
  return3dBtn.textContent = '3D View ↗';
  return3dBtn.hidden = true;
  document.body.append(return3dBtn);

  function set2DMode(enabled) {
    const is2d = Boolean(enabled);
    document.documentElement.classList.remove('pure-3d-boot');
    document.body.classList.toggle('pure-3d', !is2d);
    document.body.classList.toggle('is-2d-mode', is2d);
    ui.hidden = is2d;
    const canvasHost = document.querySelector('.pure-canvas-host');
    if (canvasHost) canvasHost.hidden = is2d;
    return3dBtn.hidden = !is2d;
    if (is2d) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  ui.querySelector('[data-toggle-2d]')?.addEventListener('click', () => {
    window.location.href = './2d.html';
  });
  return3dBtn.addEventListener('click', () => set2DMode(false));

  renderProjects();
  });
  prevBtn.addEventListener('click', () => {
    if (page > 0) {
      page--;
      const return3dBtn = document.createElement('button');
  return3dBtn.type = 'button';
  return3dBtn.className = 'pure-3d-return-pill';
  return3dBtn.textContent = '3D View ↗';
  return3dBtn.hidden = true;
  document.body.append(return3dBtn);

  function set2DMode(enabled) {
    const is2d = Boolean(enabled);
    document.documentElement.classList.remove('pure-3d-boot');
    document.body.classList.toggle('pure-3d', !is2d);
    document.body.classList.toggle('is-2d-mode', is2d);
    ui.hidden = is2d;
    const canvasHost = document.querySelector('.pure-canvas-host');
    if (canvasHost) canvasHost.hidden = is2d;
    return3dBtn.hidden = !is2d;
    if (is2d) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  ui.querySelector('[data-toggle-2d]')?.addEventListener('click', () => {
    window.location.href = './2d.html';
  });
  return3dBtn.addEventListener('click', () => set2DMode(false));

  renderProjects();
    }
  });
  nextBtn.addEventListener('click', () => {
    page++;
    const return3dBtn = document.createElement('button');
  return3dBtn.type = 'button';
  return3dBtn.className = 'pure-3d-return-pill';
  return3dBtn.textContent = '3D View ↗';
  return3dBtn.hidden = true;
  document.body.append(return3dBtn);

  function set2DMode(enabled) {
    const is2d = Boolean(enabled);
    document.documentElement.classList.remove('pure-3d-boot');
    document.body.classList.toggle('pure-3d', !is2d);
    document.body.classList.toggle('is-2d-mode', is2d);
    ui.hidden = is2d;
    const canvasHost = document.querySelector('.pure-canvas-host');
    if (canvasHost) canvasHost.hidden = is2d;
    return3dBtn.hidden = !is2d;
    if (is2d) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  ui.querySelector('[data-toggle-2d]')?.addEventListener('click', () => {
    window.location.href = './2d.html';
  });
  return3dBtn.addEventListener('click', () => set2DMode(false));

  renderProjects();
  });

  zoneBtns.forEach((b) =>
    b.addEventListener('click', () => world.goToZone(Number(b.dataset.zoneBtn)))
  );
  ui.querySelectorAll('[data-zone-step]').forEach((b) =>
    b.addEventListener('click', () => {
      const next = (currentZone + Number(b.dataset.zoneStep) + 5) % 5;
      world.goToZone(next);
    })
  );
  houseBtns.forEach((b) =>
    b.addEventListener('click', () => world.setHouseMode(!world.isHouseMode()))
  );
  document.querySelectorAll('[data-go-zone]').forEach((el) =>
    el.addEventListener('click', (e) => {
      e.preventDefault();
      world.goToZone(Number(el.dataset.goZone));
    })
  );
  ui.querySelector('[data-open-contact]').addEventListener('click', () => {
    if (currentZone !== 4 || world.isHouseMode()) world.goToZone(4);
    openContactDrawer();
  });

  let wheelLock = 0;
  let lastWheelAt = 0;
  window.addEventListener(
    'wheel',
    (e) => {
      if (world.isHouseMode()) return;
      if (!drawer.hidden) return;
      if (e.target instanceof Element && e.target.closest('.pure-drawer, .pure-room-brief, input, textarea')) return;
      const now = performance.now();
      const absY = Math.abs(e.deltaY);
      if (absY < 22) {
        if (now - lastWheelAt > 180) wheelLock = 0;
        return;
      }
      lastWheelAt = now;
      if (now - wheelLock < 920) return;
      wheelLock = now;
      if (world.isInspecting?.()) {
        if (e.deltaY < 0) world.clearInspect();
        return;
      }
      const nextZone = Math.max(0, Math.min(4, currentZone + (e.deltaY > 0 ? 1 : -1)));
      if (nextZone !== currentZone) world.goToZone(nextZone);
    },
    { passive: true }
  );

  window.addEventListener('keydown', (e) => {
    if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
    if (e.key === 'h' || e.key === 'H' || e.key === '0') {
      world.setHouseMode(!world.isHouseMode());
    } else if (/^[1-5]$/.test(e.key)) {
      world.goToZone(Number(e.key) - 1);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
      world.goToZone(Math.min(4, currentZone + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
      world.goToZone(Math.max(0, currentZone - 1));
    } else if (e.key === 'Escape') {
      if (!drawer.hidden) {
        drawer.hidden = true;
        if (currentZone >= 1 && !world?.isHouseMode() && !world?.isInspecting?.()) roomBrief.hidden = false;
      } else if (world?.isInspecting?.()) {
        world.clearInspect();
      } else if (world.isHouseMode()) {
        world.setHouseMode(false);
      }
    }
  });

  window.addEventListener('portfolio:repositories', (e) => {
    if (Array.isArray(e.detail)) {
      items = curateRepositories(e.detail);
      const return3dBtn = document.createElement('button');
  return3dBtn.type = 'button';
  return3dBtn.className = 'pure-3d-return-pill';
  return3dBtn.textContent = '3D View ↗';
  return3dBtn.hidden = true;
  document.body.append(return3dBtn);

  function set2DMode(enabled) {
    const is2d = Boolean(enabled);
    document.documentElement.classList.remove('pure-3d-boot');
    document.body.classList.toggle('pure-3d', !is2d);
    document.body.classList.toggle('is-2d-mode', is2d);
    ui.hidden = is2d;
    const canvasHost = document.querySelector('.pure-canvas-host');
    if (canvasHost) canvasHost.hidden = is2d;
    return3dBtn.hidden = !is2d;
    if (is2d) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  ui.querySelector('[data-toggle-2d]')?.addEventListener('click', () => {
    window.location.href = './2d.html';
  });
  return3dBtn.addEventListener('click', () => set2DMode(false));

  renderProjects();
    }
  });
  window.addEventListener('portfolio:profile', (e) => {
    if (e.detail) {
      profile = e.detail;
      world.updateProfileData(profile);
    }
  });

  const return3dBtn = document.createElement('button');
  return3dBtn.type = 'button';
  return3dBtn.className = 'pure-3d-return-pill';
  return3dBtn.textContent = '3D View ↗';
  return3dBtn.hidden = true;
  document.body.append(return3dBtn);

  function set2DMode(enabled) {
    const is2d = Boolean(enabled);
    document.documentElement.classList.remove('pure-3d-boot');
    document.body.classList.toggle('pure-3d', !is2d);
    document.body.classList.toggle('is-2d-mode', is2d);
    ui.hidden = is2d;
    const canvasHost = document.querySelector('.pure-canvas-host');
    if (canvasHost) canvasHost.hidden = is2d;
    return3dBtn.hidden = !is2d;
    if (is2d) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  ui.querySelector('[data-toggle-2d]')?.addEventListener('click', () => {
    window.location.href = './2d.html';
  });
  return3dBtn.addEventListener('click', () => set2DMode(false));

  renderProjects();
  if (profile) world.updateProfileData(profile);
  window.addEventListener('resize', () => {
    const activeBtn = ui.querySelector('.pure-dock [aria-current="true"]');
    activeBtn?.scrollIntoView({ inline: 'center', block: 'nearest' });
  });

  // Success: remove boot class (if not already removed by failsafe)
  removeBootClass();
  } catch (err) {
    console.error('[3D Boot] WebGL initialization failed:', err);
    removeBootClass();
    // Fallback: show 2D content gracefully
    document.body.classList.add('pure-3d-fallback');
  }
})();
