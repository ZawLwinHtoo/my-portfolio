import * as THREE from './vendor/three/three.module.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const host = document.querySelector('[data-hero-scene]');

if (host) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.domElement.className = 'hero-canvas';
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTex = pmrem.fromScene(room, 0.04).texture;
  scene.environment = envTex;
  room.dispose();
  pmrem.dispose();

  // Studio lighting that shifts gently per engineering layer
  scene.add(new THREE.HemisphereLight(0xebe7ff, 0x0b0a18, 1.9));
  const keyLight = new THREE.PointLight(0x9e8cff, 32, 24);
  keyLight.position.set(-4.2, 4.4, 5.2);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x5cc8ff, 22, 22);
  rimLight.position.set(4.8, -1.8, -3.2);
  scene.add(rimLight);

  const bounceLight = new THREE.PointLight(0xc4b5fd, 12, 16);
  bounceLight.position.set(-2.5, -3.8, 3.2);
  scene.add(bounceLight);

  const MODES = {
    overview: {
      title: 'Systems, insight & delivery',
      detail: 'Architecture, real-time sync & applied computer vision',
      color: 0x9e8cff,
      rx: 0.22,
      ry: -0.25,
      dist: 9.4,
    },
    backend: {
      title: 'Backend & Workflows',
      detail: 'FastAPI pipelines & dispatch queues · LannPya AI',
      color: 0xa48bff,
      rx: 0.46,
      ry: 0.55,
      dist: 8.7,
    },
    realtime: {
      title: 'Real-Time Sync',
      detail: 'WebSockets & Redis Pub/Sub nodes · CollabDraw',
      color: 0x5cc8ff,
      rx: -0.32,
      ry: -0.78,
      dist: 8.9,
    },
    vision: {
      title: 'Applied Computer Vision',
      detail: 'YOLO detection & live socket alerts · Conveyor Edge AI',
      color: 0x5eead4,
      rx: 0.24,
      ry: 1.15,
      dist: 9.2,
    },
  };

  let activeMode = 'overview';
  let paused = reduced.matches;
  let visible = true;
  let lost = false;
  let raf = 0;
  let last = 0;
  let elapsed = 0;
  let pointerX = 0;
  let pointerY = 0;
  let dragYaw = 0;
  let dragPitch = 0;
  let velYaw = 0;
  let velPitch = 0;
  let dragging = false;
  let scrollMix = 0;

  const rig = new THREE.Group();
  scene.add(rig);

  // --- Central Kinetic Core ---
  const coreGroup = new THREE.Group();
  rig.add(coreGroup);

  const innerCoreMat = new THREE.MeshStandardMaterial({
    color: 0xc8beff,
    emissive: 0x8b74ff,
    emissiveIntensity: 1.45,
    metalness: 0.25,
    roughness: 0.2,
  });
  const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), innerCoreMat);
  coreGroup.add(innerCore);

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x5c50a8,
    metalness: 0.12,
    roughness: 0.12,
    transmission: 0.72,
    thickness: 0.9,
    ior: 1.48,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.25,
  });
  const crystalShellGeo = new THREE.IcosahedronGeometry(0.72, 0);
  const crystalShell = new THREE.Mesh(crystalShellGeo, shellMat);
  coreGroup.add(crystalShell);

  const crystalEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(crystalShellGeo, 1),
    new THREE.LineBasicMaterial({ color: 0xd9d2ff, transparent: true, opacity: 0.48 })
  );
  crystalShell.add(crystalEdges);

  const cageMat = new THREE.LineBasicMaterial({
    color: 0xc9c1ff,
    transparent: true,
    opacity: 0.2,
  });
  const cageGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.94, 1), 1);
  const cage = new THREE.LineSegments(cageGeo, cageMat);
  coreGroup.add(cage);

  // --- Helper to build an orbital layer ---
  const layers = {};
  const hitTargets = [];

  function createLayer({ key, radius, tube, tilt, color, speed, nodeCount, nodeKind }) {
    const group = new THREE.Group();
    group.rotation.set(tilt[0], tilt[1], tilt[2]);
    rig.add(group);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x2c2848,
      emissive: color,
      emissiveIntensity: 0.28,
      metalness: 0.82,
      roughness: 0.22,
      transparent: true,
      opacity: 0.88,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 16, 128), ringMat);
    group.add(ring);

    const arcMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.72,
    });
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(radius - 0.1, tube * 0.55, 8, 96, Math.PI * 0.75),
      arcMat
    );
    group.add(arc);

    // Spokes from center to satellites
    const spokePositions = new Float32Array(nodeCount * 6);
    const nodesGroup = new THREE.Group();
    group.add(nodesGroup);

    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xf4f2ff,
      emissive: color,
      emissiveIntensity: 0.85,
      metalness: 0.45,
      roughness: 0.18,
      transparent: true,
      opacity: 0.95,
    });
    const haloMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.42,
    });

    const nodeGeos = {
      box: new THREE.BoxGeometry(0.16, 0.16, 0.16),
      sphere: new THREE.SphereGeometry(0.095, 20, 20),
      octa: new THREE.OctahedronGeometry(0.13, 0),
    };
    const geo = nodeGeos[nodeKind] || nodeGeos.sphere;
    const nodes = [];

    for (let i = 0; i < nodeCount; i++) {
      const a = (i / nodeCount) * Math.PI * 2;
      const nx = Math.cos(a) * radius;
      const ny = Math.sin(a) * radius;

      const nodeWrap = new THREE.Group();
      nodeWrap.position.set(nx, ny, 0);

      const mesh = new THREE.Mesh(geo, nodeMat);
      mesh.userData.layerKey = key;
      nodeWrap.add(mesh);
      hitTargets.push(mesh);

      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.008, 8, 40), haloMat);
      nodeWrap.add(halo);

      if (nodeKind === 'octa') {
        const bracket = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(0.29, 0.29, 0.29)),
          new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.7 })
        );
        nodeWrap.add(bracket);
      }

      nodesGroup.add(nodeWrap);
      nodes.push(nodeWrap);

      spokePositions[i * 6] = 0;
      spokePositions[i * 6 + 1] = 0;
      spokePositions[i * 6 + 2] = 0;
      spokePositions[i * 6 + 3] = nx;
      spokePositions[i * 6 + 4] = ny;
      spokePositions[i * 6 + 5] = 0;
    }

    const spokeGeo = new THREE.BufferGeometry();
    spokeGeo.setAttribute('position', new THREE.BufferAttribute(spokePositions, 3));
    const spokeMat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.22,
    });
    const spokes = new THREE.LineSegments(spokeGeo, spokeMat);
    nodesGroup.add(spokes);

    ring.userData.layerKey = key;
    hitTargets.push(ring);

    layers[key] = {
      key,
      group,
      ring,
      ringMat,
      arc,
      arcMat,
      nodesGroup,
      nodeMat,
      haloMat,
      spokeMat,
      nodes,
      baseRadius: radius,
      speed,
      color: new THREE.Color(color),
    };
  }

  createLayer({
    key: 'backend',
    radius: 1.48,
    tube: 0.017,
    tilt: [0.95, 0.35, 0.15],
    color: 0xa48bff,
    speed: 0.28,
    nodeCount: 4,
    nodeKind: 'box',
  });

  createLayer({
    key: 'realtime',
    radius: 1.82,
    tube: 0.015,
    tilt: [-0.72, 0.55, -0.45],
    color: 0x5cc8ff,
    speed: -0.36,
    nodeCount: 3,
    nodeKind: 'sphere',
  });

  createLayer({
    key: 'vision',
    radius: 2.12,
    tube: 0.014,
    tilt: [0.32, -0.82, 0.68],
    color: 0x5eead4,
    speed: 0.21,
    nodeCount: 2,
    nodeKind: 'octa',
  });

  // --- Precision Architectural Base Horizon ---
  const baseGroup = new THREE.Group();
  baseGroup.position.y = -1.72;
  scene.add(baseGroup);

  for (const [r, op] of [[1.55, 0.14], [2.25, 0.2], [2.85, 0.1]]) {
    const track = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.007, 8, 128),
      new THREE.MeshBasicMaterial({ color: 0xb6afff, transparent: true, opacity: op })
    );
    track.rotation.x = Math.PI / 2;
    baseGroup.add(track);
  }

  const tickCount = 36;
  const tickPos = new Float32Array(tickCount * 6);
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    const rIn = i % 3 === 0 ? 2.15 : 2.21;
    const rOut = 2.29;
    tickPos[i * 6] = Math.cos(a) * rIn;
    tickPos[i * 6 + 1] = 0;
    tickPos[i * 6 + 2] = Math.sin(a) * rIn;
    tickPos[i * 6 + 3] = Math.cos(a) * rOut;
    tickPos[i * 6 + 4] = 0;
    tickPos[i * 6 + 5] = Math.sin(a) * rOut;
  }
  const tickGeo = new THREE.BufferGeometry();
  tickGeo.setAttribute('position', new THREE.BufferAttribute(tickPos, 3));
  baseGroup.add(
    new THREE.LineSegments(
      tickGeo,
      new THREE.LineBasicMaterial({ color: 0xb6afff, transparent: true, opacity: 0.24 })
    )
  );

  // --- Subtle Depth Particle Field ---
  const particleCount = 96;
  const pPos = new Float32Array(particleCount * 3);
  const pSpeed = [];
  for (let i = 0; i < particleCount; i++) {
    const r = 2.4 + Math.random() * 2.8;
    const a = Math.random() * Math.PI * 2;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 4.4;
    pPos[i * 3 + 2] = Math.sin(a) * r - 1.2;
    pSpeed.push(0.18 + Math.random() * 0.42);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xc2b8ff,
    size: 0.026,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // --- UI Sync ---
  const titleEl = host.querySelector('[data-model-title]');
  const detailEl = host.querySelector('[data-model-detail]');
  const focusButtons = [...host.querySelectorAll('[data-scene-focus]')];
  const targetColor = new THREE.Color(MODES.overview.color);

  function setMode(mode) {
    if (!MODES[mode]) return;
    activeMode = mode;
    const cfg = MODES[mode];
    targetColor.setHex(cfg.color);
    if (titleEl) titleEl.textContent = cfg.title;
    if (detailEl) detailEl.textContent = cfg.detail;
    focusButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.sceneFocus === mode));
    });
    // Reset manual spin slightly when picking a tab so the selected orbit frames cleanly
    dragYaw *= 0.25;
    dragPitch *= 0.25;
    wake();
  }

  focusButtons.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.sceneFocus));
  });

  // --- Responsive Sizing ---
  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  }

  // --- Animation Loop ---
  const targetCamPos = new THREE.Vector3(0, 0.55, 7.4);

  function draw(now) {
    raf = 0;
    if (lost || !visible || document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.05) || 0.016;
    last = now;
    if (!paused) elapsed += dt;

    const cfg = MODES[activeMode];

    // Smooth color transitions
    keyLight.color.lerp(targetColor, paused ? 1 : 0.08);
    innerCoreMat.emissive.lerp(targetColor, paused ? 1 : 0.08);
    pMat.color.lerp(targetColor, paused ? 1 : 0.06);

    // Core gentle motion + breathing
    if (!paused) {
      innerCore.rotation.y += dt * 0.55;
      innerCore.rotation.x += dt * 0.28;
      crystalShell.rotation.y -= dt * 0.22;
      crystalShell.rotation.z += dt * 0.14;
      cage.rotation.y += dt * 0.12;
      cage.rotation.x -= dt * 0.08;
    }
    const pulse = 1 + Math.sin(elapsed * 2.1) * 0.04;
    innerCore.scale.setScalar(paused ? 1 : pulse);
    innerCoreMat.emissiveIntensity = paused ? 1.1 : 1.0 + Math.sin(elapsed * 2.4) * 0.25;

    // Inertia & user orbit damping
    if (!dragging) {
      dragYaw += velYaw;
      dragPitch += velPitch;
      velYaw *= 0.92;
      velPitch *= 0.92;
      dragPitch = THREE.MathUtils.clamp(dragPitch, -0.85, 0.85);
      // Very gently ease back only if idle without drag
      if (Math.abs(velYaw) < 0.0004) {
        dragYaw = THREE.MathUtils.damp(dragYaw, 0, 0.35, dt);
        dragPitch = THREE.MathUtils.damp(dragPitch, 0, 0.35, dt);
      }
    }

    const idleYaw = paused ? 0 : Math.sin(elapsed * 0.35) * 0.16;
    const targetRx = cfg.rx + dragPitch + pointerY * 0.18;
    const targetRy = cfg.ry + dragYaw + idleYaw + pointerX * 0.26;
    rig.rotation.x = paused ? targetRx : THREE.MathUtils.damp(rig.rotation.x, targetRx, 5.5, dt);
    rig.rotation.y = paused ? targetRy : THREE.MathUtils.damp(rig.rotation.y, targetRy, 5.5, dt);

    // Orbital layers + focus highlighting + subtle scroll expansion
    Object.values(layers).forEach((layer, idx) => {
      const isFocused = activeMode === 'overview' || activeMode === layer.key;
      const isActiveOnly = activeMode === layer.key;
      if (!paused) {
        layer.nodesGroup.rotation.z += dt * layer.speed * (isActiveOnly ? 1.35 : 1);
        layer.arc.rotation.z -= dt * layer.speed * 1.45;
      }
      layer.nodes.forEach((n, ni) => {
        if (!paused) {
          n.rotation.x += dt * 0.9;
          n.rotation.y += dt * (0.7 + ni * 0.1);
        }
        const nScale = isActiveOnly ? 1.24 : isFocused ? 1 : 0.78;
        n.scale.setScalar(paused ? nScale : THREE.MathUtils.damp(n.scale.x, nScale, 7, dt));
      });

      const targetScale = (isActiveOnly ? 1.07 : isFocused ? 1 : 0.94) + scrollMix * (0.06 + idx * 0.04);
      layer.group.scale.setScalar(
        paused ? targetScale : THREE.MathUtils.damp(layer.group.scale.x, targetScale, 6, dt)
      );

      layer.ringMat.opacity = THREE.MathUtils.damp(
        layer.ringMat.opacity,
        isActiveOnly ? 1 : isFocused ? 0.85 : 0.28,
        7,
        dt
      );
      layer.ringMat.emissiveIntensity = THREE.MathUtils.damp(
        layer.ringMat.emissiveIntensity,
        isActiveOnly ? 0.65 : isFocused ? 0.26 : 0.08,
        7,
        dt
      );
      layer.arcMat.opacity = THREE.MathUtils.damp(
        layer.arcMat.opacity,
        isActiveOnly ? 0.95 : isFocused ? 0.68 : 0.18,
        7,
        dt
      );
      layer.nodeMat.opacity = THREE.MathUtils.damp(
        layer.nodeMat.opacity,
        isFocused ? 0.98 : 0.35,
        7,
        dt
      );
      layer.haloMat.opacity = THREE.MathUtils.damp(
        layer.haloMat.opacity,
        isActiveOnly ? 0.75 : isFocused ? 0.38 : 0.1,
        7,
        dt
      );
      layer.spokeMat.opacity = THREE.MathUtils.damp(
        layer.spokeMat.opacity,
        isActiveOnly ? 0.45 : isFocused ? 0.2 : 0.05,
        7,
        dt
      );
    });

    // Horizon ring & particles
    baseGroup.rotation.y = paused ? 0 : elapsed * 0.06;
    for (let i = 0; i < particleCount; i++) {
      if (!paused) {
        pPos[i * 3 + 1] += dt * pSpeed[i] * 0.22;
        if (pPos[i * 3 + 1] > 2.2) pPos[i * 3 + 1] = -2.2;
      }
    }
    pGeo.attributes.position.needsUpdate = true;
    if (!paused) particles.rotation.y += dt * 0.03;

    // Frame sculpture cleanly above the bottom HUD with breathing room on all sides
    const aspectScale = camera.aspect < 0.95 ? 1.32 : camera.aspect < 1.25 ? 1.12 : 1;
    targetCamPos.set(
      pointerX * 0.24,
      0.55 - pointerY * 0.14,
      (cfg.dist + scrollMix * 0.5) * aspectScale
    );
    camera.position.lerp(targetCamPos, paused ? 1 : 0.08);
    camera.lookAt(0, -0.58, 0);

    renderer.render(scene, camera);
    if (!paused) raf = requestAnimationFrame(draw);
  }

  function wake() {
    if (!raf && visible && !document.hidden && !lost) {
      last = performance.now();
      raf = requestAnimationFrame(draw);
    }
  }

  // --- Pointer Drag-to-Orbit & Tap-to-Focus ---
  const raycaster = new THREE.Raycaster();
  const pointerVec = new THREE.Vector2();
  let downPos = null;
  let lastPointer = null;
  let movedDist = 0;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
    lastPointer = { x: e.clientX, y: e.clientY };
    movedDist = 0;
    dragging = true;
    velYaw = 0;
    velPitch = 0;
    host.classList.add('is-dragging');
    renderer.domElement.setPointerCapture?.(e.pointerId);
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    if (e.pointerType === 'mouse') {
      pointerX = (e.clientX - r.left) / r.width - 0.5;
      pointerY = (e.clientY - r.top) / r.height - 0.5;
    }
    if (dragging && lastPointer) {
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      movedDist += Math.hypot(dx, dy);
      velYaw = dx * 0.0085;
      velPitch = dy * 0.0065;
      dragYaw += velYaw;
      dragPitch = THREE.MathUtils.clamp(dragPitch + velPitch, -0.85, 0.85);
      lastPointer = { x: e.clientX, y: e.clientY };
    }
    wake();
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    host.classList.remove('is-dragging');
    if (downPos && movedDist < 7) {
      const r = renderer.domElement.getBoundingClientRect();
      pointerVec.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1
      );
      raycaster.setFromCamera(pointerVec, camera);
      const hit = raycaster.intersectObjects(hitTargets, false)[0];
      if (hit?.object?.userData?.layerKey) {
        const clicked = hit.object.userData.layerKey;
        setMode(activeMode === clicked ? 'overview' : clicked);
      }
    }
    downPos = null;
    lastPointer = null;
  }

  renderer.domElement.addEventListener('pointerup', endDrag);
  renderer.domElement.addEventListener('pointercancel', endDrag);
  host.addEventListener('pointerleave', () => {
    pointerX = 0;
    pointerY = 0;
  });

  window.addEventListener(
    'scroll',
    () => {
      const r = host.getBoundingClientRect();
      scrollMix = Math.max(0, Math.min(1, (innerHeight * 0.7 - r.top) / (innerHeight + r.height * 0.25)));
      wake();
    },
    { passive: true }
  );

  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    { rootMargin: '140px' }
  ).observe(host);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) wake();
  });

  reduced.addEventListener('change', (e) => {
    paused = e.matches;
    if (!paused) wake();
  });

  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
  });

  camera.position.set(0, 0.55, 9.4);
  resize();
  setMode('overview');
}
