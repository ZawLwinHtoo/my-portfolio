// Quick View / Cmd+K HUD overlay — minimal keyboard-accessible navigation
(()=> {
  const FEATURED_PROJECTS = [
    {
      name: 'LannPya AI',
      desc: 'Delivery middleware: order parsing, dispatcher review, buyer confirmation, rider queues',
      stack: ['Python', 'FastAPI', 'SQLAlchemy'],
      github: 'https://github.com/ZawLwinHtoo/lannpya-ai',
      demo: null
    },
    {
      name: 'Conveyor Edge AI',
      desc: 'Camera-based conveyor defect detection with YOLO, socket alerts, monitoring dashboard',
      stack: ['Python', 'YOLO', 'OpenCV', 'Streamlit'],
      github: 'https://github.com/ZawLwinHtoo/conveyor_edge_ai',
      demo: null
    },
    {
      name: 'CollabDraw',
      desc: 'Shared whiteboard and Draw & Guess game using WebSockets, Redis Pub/Sub, 2 FastAPI nodes',
      stack: ['JavaScript', 'WebSockets', 'Redis Pub/Sub', 'FastAPI'],
      github: 'https://github.com/ZawLwinHtoo/colladraw',
      demo: null
    },
    {
      name: 'Rescura Sync',
      desc: 'Disaster dispatch: alerts, relief-supply estimates, logistics planning, reports',
      stack: ['Python', 'FastAPI', 'HTML', 'CSS', 'JavaScript'],
      github: 'https://github.com/ZawLwinHtoo/rescura-sync',
      demo: 'https://rescura-sync.vercel.app'
    },
    {
      name: 'Release Management',
      desc: 'Automated tests, semantic versioning, changelog generation, GitHub releases',
      stack: ['JavaScript', 'GitHub Actions', 'semantic-release', 'Vitest'],
      github: 'https://github.com/ZawLwinHtoo/sce-release-management',
      demo: null
    }
  ];

  const ACHIEVEMENTS = [
    {
      title: 'ASEAN DSE 2026 — Myanmar National 1st Place & Regional Finalist',
      link: './achievements/asean-dse-2026-certificate.pdf'
    },
    {
      title: 'EF SET C1 Advanced English Certificate',
      link: './achievements/efset-c1-certificate.pdf'
    }
  ];

  const EMAIL = 'zawlwinhtoo5@icloud.com';

  // Create modal structure
  const modal = document.createElement('div');
  modal.className = 'quick-view-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-label', 'Quick View');
  modal.setAttribute('aria-modal', 'true');
  modal.hidden = true;

  modal.innerHTML = `
    <div class="quick-view-backdrop"></div>
    <div class="quick-view-content">
      <header class="quick-view-header">
        <h2>Quick View</h2>
        <button type="button" class="quick-view-close" aria-label="Close Quick View">
          <span aria-hidden="true">✕</span>
        </button>
      </header>

      <section class="quick-view-section">
        <h3>Featured Projects</h3>
        <div class="quick-view-projects"></div>
      </section>

      <section class="quick-view-section">
        <h3>Achievements</h3>
        <ul class="quick-view-achievements"></ul>
      </section>

      <section class="quick-view-section">
        <h3>Contact</h3>
        <div class="quick-view-contact">
          <button type="button" class="quick-view-copy-email" data-email="${EMAIL}">
            <span>📧</span>
            <span>${EMAIL}</span>
            <span class="quick-view-copy-label">Copy</span>
          </button>
          <span class="quick-view-copy-feedback" hidden>Copied!</span>
        </div>
      </section>

      <footer class="quick-view-footer">
        <kbd>Esc</kbd> to close
      </footer>
    </div>
  `;

  document.body.appendChild(modal);

  // Populate projects
  const projectsContainer = modal.querySelector('.quick-view-projects');
  FEATURED_PROJECTS.forEach(proj => {
    const card = document.createElement('article');
    card.className = 'quick-view-project';
    card.innerHTML = `
      <h4>${proj.name}</h4>
      <p>${proj.desc}</p>
      <div class="quick-view-stack">
        ${proj.stack.map(t => `<span class="quick-view-tag">${t}</span>`).join('')}
      </div>
      <div class="quick-view-links">
        <a href="${proj.github}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        ${proj.demo ? `<a href="${proj.demo}" target="_blank" rel="noopener noreferrer">Demo ↗</a>` : ''}
      </div>
    `;
    projectsContainer.appendChild(card);
  });

  // Populate achievements
  const achieveList = modal.querySelector('.quick-view-achievements');
  ACHIEVEMENTS.forEach(ach => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="${ach.link}" target="_blank" rel="noopener noreferrer">${ach.title} ↗</a>`;
    achieveList.appendChild(li);
  });

  // Add mode switcher to navbar
  const nav = document.querySelector('.nav nav');
  if (nav) {
    const modeSwitcher = document.createElement('div');
    modeSwitcher.className = 'mode-switcher-3d';
    modeSwitcher.innerHTML = `
      <button class="mode-btn-3d mode-btn-active-3d" data-mode="3d" aria-label="3D View (current)">3D</button>
      <a href="./2d.html" class="mode-btn-3d" data-mode="2d" aria-label="Switch to 2D View">2D</a>
    `;
    nav.appendChild(modeSwitcher);
  }

  // Add Quick View button to navbar
  const qvBtn = document.createElement('button');
  qvBtn.type = 'button';
  qvBtn.className = 'quick-view-btn';
  qvBtn.textContent = 'Quick View';
  qvBtn.setAttribute('aria-label', 'Open Quick View (Cmd+K)');
  qvBtn.setAttribute('title', 'Cmd+K / Ctrl+K');
  if (nav) {
    nav.insertBefore(qvBtn, nav.firstChild);
  }
  qvBtn.addEventListener('click', openModal);

  // Modal controls
  function openModal() {
    modal.hidden = false;
    document.body.classList.add('quick-view-open');
    const closeBtn = modal.querySelector('.quick-view-close');
    closeBtn?.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('quick-view-open');
  }

  // Close button
  modal.querySelector('.quick-view-close')?.addEventListener('click', closeModal);

  // Backdrop click
  modal.querySelector('.quick-view-backdrop')?.addEventListener('click', closeModal);

  // Esc key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
      e.preventDefault();
      closeModal();
    }
  });

  // Cmd+K / Ctrl+K shortcut
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      if (modal.hidden) {
        openModal();
      } else {
        closeModal();
      }
    }
  });

  // Copy email
  const copyBtn = modal.querySelector('.quick-view-copy-email');
  const copyFeedback = modal.querySelector('.quick-view-copy-feedback');
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      copyFeedback.hidden = false;
      setTimeout(() => { copyFeedback.hidden = true; }, 2000);
    } catch (err) {
      console.warn('Failed to copy email:', err);
    }
  });
})();
