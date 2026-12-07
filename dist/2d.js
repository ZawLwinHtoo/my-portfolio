// 2D Portfolio — Vanilla ES Module with dynamic JSON hydration and inline fallbacks
// Compatible with file://, slow networks, and deployed URLs

// ============================================================================
// DATA LAYER
// ============================================================================

const FEATURED_PROJECTS = [
  {
    name: 'lannpya-ai',
    title: 'LannPya AI',
    category: 'Delivery Systems',
    desc: 'Problem: Myanmar merchants and couriers need streamlined order-to-delivery workflows. System: FastAPI backend connecting order parsing, dispatcher review, buyer confirmation, and rider queues.',
    stack: ['Python', 'FastAPI', 'SQLAlchemy'],
    tags: ['backend', 'ai-cv'],
    github: 'https://github.com/ZawLwinHtoo/lannpya-ai',
    demo: null,
    coverImage: './covers/lannpya-ai.png',
    architecture: null
  },
  {
    name: 'conveyor_edge_ai',
    title: 'Conveyor Edge AI',
    category: 'Computer Vision',
    desc: 'Problem: Manual conveyor belt inspection is slow and error-prone. System: Camera-based defect detection with YOLO, socket alerts, and a Streamlit monitoring dashboard.',
    stack: ['Python', 'YOLO', 'OpenCV', 'Streamlit'],
    tags: ['ai-cv', 'backend'],
    github: 'https://github.com/ZawLwinHtoo/conveyor_edge_ai',
    demo: null,
    coverImage: null,
    architecture: 'Camera → YOLO/OpenCV → Socket Alerts → Streamlit'
  },
  {
    name: 'colladraw',
    title: 'CollabDraw',
    category: 'Distributed Collaboration',
    desc: 'Problem: Building shared drawing experiences requires distributed state synchronization. System: WebSockets and Redis Pub/Sub coordinate two FastAPI nodes for real-time whiteboard and Draw & Guess gameplay.',
    stack: ['JavaScript', 'WebSockets', 'Redis Pub/Sub', 'FastAPI'],
    tags: ['backend'],
    github: 'https://github.com/ZawLwinHtoo/colladraw',
    demo: null,
    coverImage: null,
    architecture: 'Clients ↔ WebSockets ↔ 2× FastAPI ↔ Redis Pub/Sub'
  },
  {
    name: 'rescura-sync',
    title: 'Rescura Sync',
    category: 'Humanitarian Logistics',
    desc: 'Problem: Disaster response teams need coordinated alerts, supply estimates, and logistics planning. System: FastAPI backend with HTML/CSS/JS frontend combining disaster alerts, relief-supply estimates, logistics planning, and reports.',
    stack: ['Python', 'FastAPI', 'HTML', 'CSS', 'JavaScript'],
    tags: ['backend'],
    github: 'https://github.com/ZawLwinHtoo/rescura-sync',
    demo: 'https://rescura-sync.vercel.app',
    coverImage: null,
    architecture: 'Alerts → Estimator → Dispatch API → Logistics'
  },
  {
    name: 'sce-release-management',
    title: 'Release Management',
    category: 'Developer Tooling',
    desc: 'Problem: Manual versioning, changelog generation, and GitHub releases are tedious and error-prone. System: Automated tests, semantic versioning, changelog generation, and GitHub releases using GitHub Actions.',
    stack: ['JavaScript', 'GitHub Actions', 'semantic-release', 'Vitest'],
    tags: ['devops'],
    github: 'https://github.com/ZawLwinHtoo/sce-release-management',
    demo: null,
    coverImage: null,
    architecture: 'PR → Vitest → Actions → semantic-release'
  }
];

const ACHIEVEMENTS = [
  {
    id: 'asean-dse',
    title: 'ASEAN Data Science Explorers 2026',
    subtitle: 'Myanmar National 1st Place & Regional Finalist',
    desc: 'Data storytelling competition using analytics to develop proposals for real ASEAN regional challenges.',
    images: ['./achievements/asean-regional-pitch.jpg', './achievements/asean-regional-team.jpg'],
    cert: './achievements/asean-dse-2026-certificate.pdf',
    featured: true
  },
  {
    id: 'efset-c1',
    title: 'EF SET C1 Advanced',
    subtitle: '66/100 — English Certificate',
    desc: 'Standardized English proficiency test recognized globally.',
    images: ['./achievements/efset-c1-2026.png'],
    cert: './achievements/efset-c1-certificate.pdf',
    featured: false
  },
  {
    id: 'nasa-space-apps',
    title: 'NASA Space Apps Challenge 2026',
    subtitle: 'Participant',
    desc: 'Global hackathon focused on space exploration and Earth science challenges.',
    images: ['./achievements/nasa-space-apps-2026.png'],
    cert: null,
    featured: false
  },
  {
    id: 'digit7-jam',
    title: 'Digit7 Jam 2026',
    subtitle: 'Participant',
    desc: 'Regional software development and design competition.',
    images: ['./achievements/digit7-jam-2026.jpg'],
    cert: null,
    featured: false
  },
  {
    id: 'ai-ocean',
    title: 'Into the AI Ocean Buildathon 2026',
    subtitle: 'Participant',
    desc: 'AI/ML focused buildathon exploring innovative applications.',
    images: ['./achievements/ai-ocean-buildathon-2026.jpg'],
    cert: null,
    featured: false
  }
];

const EMAIL = 'zawlwinhtoo5@icloud.com';

// ============================================================================
// THEME SYSTEM
// ============================================================================

function initTheme() {
  const stored = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = stored || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);

  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }
}

// ============================================================================
// PROJECTS RENDERING
// ============================================================================

function createArchitectureSVG(archText) {
  if (!archText) return null;

  const parts = archText.split(/\s*[→↔]\s*/);
  const isDual = archText.includes('↔');
  const color = getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim();
  const bgHover = getComputedStyle(document.documentElement).getPropertyValue('--bg-hover').trim();

  const width = 600;
  const height = 100;
  const boxWidth = Math.min(120, (width - 40 * (parts.length - 1)) / parts.length);
  const gap = 40;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" style="max-width: 100%; height: auto;">`;

  // Draw boxes and labels
  parts.forEach((part, i) => {
    const x = i * (boxWidth + gap);
    const textSize = part.length > 15 ? 10 : 12;

    svg += `
      <rect x="${x}" y="30" width="${boxWidth}" height="40" rx="4" fill="${bgHover}" stroke="${color}" stroke-width="1.5"/>
      <text x="${x + boxWidth / 2}" y="55" fill="${color}" font-size="${textSize}" font-weight="500" text-anchor="middle" font-family="var(--font-mono)">${part}</text>
    `;

    // Draw connector
    if (i < parts.length - 1) {
      const x1 = x + boxWidth;
      const x2 = x + boxWidth + gap;
      const y = 50;

      svg += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${color}" stroke-width="2" marker-end="url(#arrowhead)"/>`;

      if (isDual) {
        svg += `<line x1="${x2}" y1="${y}" x2="${x1}" y2="${y}" stroke="${color}" stroke-width="2" marker-end="url(#arrowhead)"/>`;
      }
    }
  });

  svg += `
    <defs>
      <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
        <polygon points="0 0, 8 4, 0 8" fill="${color}"/>
      </marker>
    </defs>
  </svg>`;

  return svg;
}

function renderProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  grid.innerHTML = '';

  FEATURED_PROJECTS.forEach(proj => {
    const card = document.createElement('article');
    card.className = 'project-card';
    card.dataset.tags = proj.tags.join(',');

    let visualHTML = '';
    if (proj.coverImage) {
      visualHTML = `<div class="project-visual"><img src="${proj.coverImage}" alt="${proj.title}" loading="lazy" decoding="async"></div>`;
    } else if (proj.architecture) {
      const svg = createArchitectureSVG(proj.architecture);
      if (svg) {
        visualHTML = `<div class="project-visual">${svg}</div>`;
      }
    }

    card.innerHTML = `
      ${visualHTML}
      <div class="project-meta">
        <span class="project-category">${proj.category}</span>
        <div class="project-tags">
          ${proj.tags.map(t => `<span class="project-tag">${t}</span>`).join('')}
        </div>
      </div>
      <h3>${proj.title}</h3>
      <p>${proj.desc}</p>
    `;

    card.addEventListener('click', () => openProjectDrawer(proj));

    grid.appendChild(card);
  });
}

// ============================================================================
// PROJECT DRAWER (CASE STUDY)
// ============================================================================

function openProjectDrawer(proj) {
  const drawer = document.getElementById('drawer');
  const body = document.getElementById('drawer-body');

  if (!drawer || !body) return;

  body.innerHTML = `
    <h2>${proj.title}</h2>
    <div class="drawer-section">
      <h3>Problem</h3>
      <p>${proj.desc.split('System:')[0].replace('Problem:', '').trim()}</p>
    </div>
    <div class="drawer-section">
      <h3>Architecture</h3>
      <p>${proj.desc.split('System:')[1]?.split('Stack:')[0].trim() || proj.architecture || 'See GitHub repository for detailed architecture.'}</p>
    </div>
    <div class="drawer-section">
      <h3>Stack</h3>
      <div class="drawer-tags">
        ${proj.stack.map(t => `<span class="drawer-tag">${t}</span>`).join('')}
      </div>
    </div>
    <div class="drawer-section">
      <div class="drawer-links">
        <a href="${proj.github}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">GitHub ↗</a>
        ${proj.demo ? `<a href="${proj.demo}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">Demo ↗</a>` : ''}
      </div>
    </div>
  `;

  drawer.hidden = false;
}

// ============================================================================
// PROJECT FILTERS
// ============================================================================

function initFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      buttons.forEach(b => b.classList.remove('filter-active'));
      btn.classList.add('filter-active');

      cards.forEach(card => {
        const tags = card.dataset.tags.split(',');
        if (filter === 'all' || tags.includes(filter)) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

// ============================================================================
// ACHIEVEMENTS RENDERING
// ============================================================================

function renderAchievements() {
  const grid = document.getElementById('achievements-grid');
  if (!grid) return;

  grid.innerHTML = '';

  ACHIEVEMENTS.forEach(ach => {
    const card = document.createElement('article');
    card.className = 'achievement-card';

    if (ach.featured) {
      card.classList.add('achievement-featured');
      card.innerHTML = `
        <div class="achievement-images">
          ${ach.images.map(img => `<img src="${img}" alt="${ach.title}" loading="lazy" decoding="async" data-lightbox="${img}">`).join('')}
        </div>
        <div class="achievement-info">
          <h3>${ach.title}</h3>
          <p>${ach.subtitle}</p>
          <p>${ach.desc}</p>
          ${ach.cert ? `<a href="${ach.cert}" target="_blank" rel="noopener noreferrer">Certificate (PDF) ↗</a>` : ''}
        </div>
      `;
    } else {
      card.classList.add('achievement-simple');
      card.innerHTML = `
        <img src="${ach.images[0]}" alt="${ach.title}" loading="lazy" decoding="async" data-lightbox="${ach.images[0]}">
        <div class="achievement-simple-info">
          <h3>${ach.title}</h3>
          <p>${ach.subtitle}</p>
          ${ach.cert ? `<a href="${ach.cert}" target="_blank" rel="noopener noreferrer">Certificate (PDF) ↗</a>` : ''}
        </div>
      `;
    }

    grid.appendChild(card);
  });

  // Lightbox listeners
  document.querySelectorAll('[data-lightbox]').forEach(img => {
    img.addEventListener('click', () => {
      const lightbox = document.getElementById('lightbox');
      const lightboxImg = document.getElementById('lightbox-img');
      if (lightbox && lightboxImg) {
        lightboxImg.src = img.dataset.lightbox;
        lightboxImg.alt = img.alt;
        lightbox.hidden = false;
      }
    });
  });
}

// ============================================================================
// COMMAND PALETTE
// ============================================================================

function initCommandPalette() {
  const modal = document.getElementById('cmd-modal');
  const input = modal?.querySelector('.cmd-input');
  const results = document.getElementById('cmd-results');
  const trigger = document.querySelector('.cmd-trigger');

  if (!modal || !input || !results) return;

  const commands = [
    ...FEATURED_PROJECTS.map(p => ({
      icon: '📦',
      title: p.title,
      desc: p.category,
      action: () => openProjectDrawer(p)
    })),
    ...ACHIEVEMENTS.filter(a => a.cert).map(a => ({
      icon: '🏆',
      title: a.title,
      desc: a.subtitle,
      action: () => window.open(a.cert, '_blank')
    })),
    {
      icon: '📧',
      title: 'Copy Email',
      desc: EMAIL,
      action: () => copyEmail()
    },
    {
      icon: '🌓',
      title: 'Toggle Theme',
      desc: 'Switch between light and dark',
      action: () => document.querySelector('.theme-toggle')?.click()
    },
    {
      icon: '🎨',
      title: 'Switch to 3D Studio',
      desc: 'Open 3D portfolio view',
      action: () => window.location.href = './index.html'
    }
  ];

  let focusIndex = 0;

  function openCmd() {
    modal.hidden = false;
    input.value = '';
    renderResults(commands);
    input.focus();
  }

  function closeCmd() {
    modal.hidden = true;
    focusIndex = 0;
  }

  function renderResults(items) {
    results.innerHTML = '';
    items.forEach((cmd, i) => {
      const li = document.createElement('li');
      li.className = 'cmd-result-item';
      if (i === focusIndex) li.classList.add('cmd-result-focused');
      li.innerHTML = `
        <span class="cmd-result-icon">${cmd.icon}</span>
        <div class="cmd-result-text">
          <div class="cmd-result-title">${cmd.title}</div>
          <div class="cmd-result-desc">${cmd.desc}</div>
        </div>
      `;
      li.addEventListener('click', () => {
        cmd.action();
        closeCmd();
      });
      results.appendChild(li);
    });
  }

  input.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = commands.filter(c =>
      c.title.toLowerCase().includes(query) ||
      c.desc.toLowerCase().includes(query)
    );
    focusIndex = 0;
    renderResults(filtered);
  });

  input.addEventListener('keydown', (e) => {
    const items = results.querySelectorAll('.cmd-result-item');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusIndex = Math.min(focusIndex + 1, items.length - 1);
      renderResults(commands);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusIndex = Math.max(focusIndex - 1, 0);
      renderResults(commands);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      items[focusIndex]?.click();
    }
  });

  // Triggers
  trigger?.addEventListener('click', openCmd);

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      if (modal.hidden) {
        openCmd();
      } else {
        closeCmd();
      }
    } else if (e.key === 'Escape' && !modal.hidden) {
      e.preventDefault();
      closeCmd();
    }
  });

  modal.querySelector('.cmd-backdrop')?.addEventListener('click', closeCmd);
}

// ============================================================================
// MODALS & UTILITIES
// ============================================================================

function initModals() {
  // QR Modal
  const qrTrigger = document.getElementById('qr-trigger');
  const qrModal = document.getElementById('qr-modal');
  const qrClose = qrModal?.querySelector('.qr-close');
  const qrBackdrop = qrModal?.querySelector('.qr-backdrop');

  qrTrigger?.addEventListener('click', () => {
    if (qrModal) qrModal.hidden = false;
  });

  qrClose?.addEventListener('click', () => {
    if (qrModal) qrModal.hidden = true;
  });

  qrBackdrop?.addEventListener('click', () => {
    if (qrModal) qrModal.hidden = true;
  });

  // Drawer
  const drawer = document.getElementById('drawer');
  const drawerClose = drawer?.querySelector('.drawer-close');
  const drawerBackdrop = drawer?.querySelector('.drawer-backdrop');

  drawerClose?.addEventListener('click', () => {
    if (drawer) drawer.hidden = true;
  });

  drawerBackdrop?.addEventListener('click', () => {
    if (drawer) drawer.hidden = true;
  });

  // Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxClose = lightbox?.querySelector('.lightbox-close');
  const lightboxBackdrop = lightbox?.querySelector('.lightbox-backdrop');

  lightboxClose?.addEventListener('click', () => {
    if (lightbox) lightbox.hidden = true;
  });

  lightboxBackdrop?.addEventListener('click', () => {
    if (lightbox) lightbox.hidden = true;
  });

  // Esc key for all modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (qrModal && !qrModal.hidden) qrModal.hidden = true;
      if (drawer && !drawer.hidden) drawer.hidden = true;
      if (lightbox && !lightbox.hidden) lightbox.hidden = true;
    }
  });
}

function copyEmail() {
  navigator.clipboard.writeText(EMAIL).then(() => {
    showToast('Email copied to clipboard!');
  }).catch(() => {
    showToast('Failed to copy email');
  });
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;

  setTimeout(() => {
    toast.hidden = true;
  }, 2500);
}

function initCopyEmailButtons() {
  document.getElementById('copy-email-hero')?.addEventListener('click', copyEmail);
  document.getElementById('copy-email-contact')?.addEventListener('click', copyEmail);
}

// ============================================================================
// INIT
// ============================================================================

function init() {
  initTheme();
  renderProjects();
  renderAchievements();
  initFilters();
  initCommandPalette();
  initModals();
  initCopyEmailButtons();
}

// Run on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}