import * as THREE from './vendor/three/three.module.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

/**
 * Stylized 3D Isometric Developer Workspace Scene (Hero centerpiece).
 */
export function createDeskScene(host) {
  if (!host) return null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.65;
  room.dispose();
  pmrem.dispose();

  // Warm daylight studio lighting
  scene.add(new THREE.HemisphereLight(0xfffaf0, 0xd8cbb8, 1.45));

  const sunLight = new THREE.DirectionalLight(0xfff4e2, 2.1);
  sunLight.position.set(5.5, 8.5, 6.2);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 25;
  sunLight.shadow.camera.left = -4.5;
  sunLight.shadow.camera.right = 4.5;
  sunLight.shadow.camera.top = 4.5;
  sunLight.shadow.camera.bottom = -4.5;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const deskLampLight = new THREE.PointLight(0xffb469, 4.5, 6);
  deskLampLight.position.set(-1.35, 1.35, -0.35);
  scene.add(deskLampLight);

  const world = new THREE.Group();
  world.position.y = -0.55;
  scene.add(world);

  // Materials
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf0e9de, roughness: 0.9 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xc89d72, roughness: 0.55 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.38 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x22242c, roughness: 0.35, metalness: 0.65 });
  const accentOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf05a28, roughness: 0.4 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xd46b45, roughness: 0.72 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x457d58, roughness: 0.62 });

  function makeBox(w, h, d, mat, cast = true, receive = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  }

  // --- Studio Floor & Corner Architectural Walls ---
  const baseSlab = makeBox(5.2, 0.18, 4.6, floorMat, false, true);
  baseSlab.position.y = -0.09;
  world.add(baseSlab);

  const backWall = makeBox(5.2, 3.2, 0.14, wallMat, false, true);
  backWall.position.set(0, 1.5, -2.23);
  world.add(backWall);

  const leftWall = makeBox(0.14, 3.2, 4.6, wallMat, false, true);
  leftWall.position.set(-2.53, 1.5, 0);
  world.add(leftWall);

  // Striped Woven Studio Rug
  const rugColors = [0xf05a28, 0xf7b955, 0xfaf7f2, 0xf05a28, 0xe8d9c5];
  const rugGroup = new THREE.Group();
  rugGroup.position.set(0.25, 0.015, 0.55);
  rugColors.forEach((col, i) => {
    const strip = makeBox(2.5, 0.025, 0.34, new THREE.MeshStandardMaterial({ color: col, roughness: 0.92 }), false, true);
    strip.position.z = (i - 2) * 0.34;
    rugGroup.add(strip);
  });
  world.add(rugGroup);

  // --- Desk ---
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0.1, 0, -1.05);
  world.add(deskGroup);

  const tabletop = makeBox(3.1, 0.1, 1.35, whiteMat);
  tabletop.position.y = 1.08;
  deskGroup.add(tabletop);

  for (const [lx, lz] of [[-1.38, -0.55], [1.38, -0.55], [-1.38, 0.55], [1.38, 0.55]]) {
    const leg = makeBox(0.09, 1.06, 0.09, woodMat);
    leg.position.set(lx, 0.53, lz);
    deskGroup.add(leg);
  }

  // Desk Mat, Keyboard & Mouse
  const matMesh = makeBox(1.45, 0.014, 0.62, darkMetalMat, false, true);
  matMesh.position.set(0, 1.135, 0.18);
  deskGroup.add(matMesh);

  const kbBase = makeBox(0.72, 0.032, 0.26, new THREE.MeshStandardMaterial({ color: 0xe6e0d5, roughness: 0.4 }));
  kbBase.position.set(-0.08, 1.155, 0.22);
  deskGroup.add(kbBase);

  const keyHighlight1 = makeBox(0.055, 0.02, 0.055, accentOrangeMat);
  keyHighlight1.position.set(-0.38, 1.176, 0.14);
  deskGroup.add(keyHighlight1);
  const keyHighlight2 = makeBox(0.09, 0.02, 0.055, accentOrangeMat);
  keyHighlight2.position.set(0.21, 1.176, 0.24);
  deskGroup.add(keyHighlight2);

  const mouse = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.048, 0.06, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.3 })
  );
  mouse.rotation.x = Math.PI / 2;
  mouse.scale.set(1, 1, 0.65);
  mouse.position.set(0.46, 1.158, 0.22);
  mouse.castShadow = true;
  deskGroup.add(mouse);

  // --- Procedural Screen Textures ---
  function makeCodeTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#151822';
    ctx.fillRect(0, 0, 512, 320);
    // Sidebar
    ctx.fillStyle = '#1d2230';
    ctx.fillRect(0, 0, 110, 320);
    ctx.fillStyle = '#f05a28';
    ctx.fillRect(18, 22, 12, 12);
    ctx.fillStyle = '#3b445b';
    for (let i = 0; i < 6; i++) ctx.fillRect(18, 56 + i * 26, 68 - (i % 3) * 14, 9);
    // Code lines
    const colors = ['#ff8e66', '#60a5fa', '#a7f3d0', '#e5e7eb', '#fbbf24'];
    for (let r = 0; r < 11; r++) {
      const indent = (r % 4) * 18;
      ctx.fillStyle = colors[r % colors.length];
      ctx.fillRect(138 + indent, 34 + r * 22, 90 + ((r * 37) % 160), 9);
      if (r % 2 === 0) {
        ctx.fillStyle = '#475569';
        ctx.fillRect(260 + indent, 34 + r * 22, 65, 9);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeDashboardTexture() {
    const c = document.createElement('canvas');
    c.width = 420;
    c.height = 300;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#161b26';
    ctx.fillRect(0, 0, 420, 300);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x < 420; x += 35) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 300); ctx.stroke();
    }
    // Curved analytics line
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(35, 225);
    ctx.bezierCurveTo(110, 175, 165, 210, 225, 128);
    ctx.bezierCurveTo(285, 55, 330, 110, 385, 62);
    ctx.stroke();
    // Accent nodes
    ctx.fillStyle = '#f05a28';
    [[110, 190], [225, 128], [385, 62]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // --- Dual Monitors ---
  function addMonitor(w, h, tex, px, pz, rotY) {
    const mon = new THREE.Group();
    mon.position.set(px, 1.13, pz);
    mon.rotation.y = rotY;

    const standNeck = makeBox(0.07, 0.28, 0.05, darkMetalMat);
    standNeck.position.set(0, 0.14, -0.05);
    mon.add(standNeck);
    const standFoot = makeBox(0.32, 0.022, 0.22, darkMetalMat);
    standFoot.position.set(0, 0.011, -0.02);
    mon.add(standFoot);

    const frame = makeBox(w + 0.06, h + 0.06, 0.04, darkMetalMat);
    frame.position.set(0, 0.28 + h * 0.5, 0);
    mon.add(frame);

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    screen.position.set(0, 0.28 + h * 0.5, 0.022);
    mon.add(screen);

    deskGroup.add(mon);
  }

  addMonitor(1.18, 0.72, makeCodeTexture(), -0.18, -0.34, 0.06);
  addMonitor(0.84, 0.58, makeDashboardTexture(), 0.86, -0.24, -0.36);

  // --- Articulated Studio Lamp ---
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-1.18, 1.13, -0.32);
  deskGroup.add(lampGroup);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 24), darkMetalMat);
  lampBase.position.y = 0.02;
  lampBase.castShadow = true;
  lampGroup.add(lampBase);

  const arm1 = makeBox(0.04, 0.48, 0.04, darkMetalMat);
  arm1.position.set(-0.04, 0.25, 0);
  arm1.rotation.z = 0.22;
  lampGroup.add(arm1);

  const arm2 = makeBox(0.036, 0.42, 0.036, darkMetalMat);
  arm2.position.set(0.06, 0.56, 0.05);
  arm2.rotation.z = -0.68;
  lampGroup.add(arm2);

  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.18, 24), accentOrangeMat);
  shade.position.set(0.24, 0.64, 0.1);
  shade.rotation.z = -0.5;
  shade.castShadow = true;
  lampGroup.add(shade);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffdf9e })
  );
  bulb.position.set(0.27, 0.58, 0.1);
  lampGroup.add(bulb);

  // --- Coffee Mug & Books ---
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.058, 0.14, 20), whiteMat);
  mug.position.set(-0.82, 1.2, 0.26);
  mug.castShadow = true;
  deskGroup.add(mug);
  const coffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.056, 0.01, 18),
    new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.2 })
  );
  coffee.position.set(-0.82, 1.268, 0.26);
  deskGroup.add(coffee);

  // Stack of Books on right corner
  const b1 = makeBox(0.32, 0.055, 0.24, new THREE.MeshStandardMaterial({ color: 0x264653, roughness: 0.7 }));
  b1.position.set(1.22, 1.158, 0.28);
  b1.rotation.y = 0.15;
  deskGroup.add(b1);
  const b2 = makeBox(0.28, 0.045, 0.22, accentOrangeMat);
  b2.position.set(1.21, 1.208, 0.27);
  b2.rotation.y = -0.08;
  deskGroup.add(b2);

  // --- Rolling Studio Chair ---
  const chairGroup = new THREE.Group();
  chairGroup.position.set(-0.08, 0, 0.22);
  chairGroup.rotation.y = 0.28;
  world.add(chairGroup);

  const chairSeat = makeBox(0.68, 0.11, 0.64, new THREE.MeshStandardMaterial({ color: 0x2d313d, roughness: 0.65 }));
  chairSeat.position.y = 0.62;
  chairGroup.add(chairSeat);

  const chairBack = makeBox(0.64, 0.68, 0.1, new THREE.MeshStandardMaterial({ color: 0x2d313d, roughness: 0.65 }));
  chairBack.position.set(0, 1.0, 0.29);
  chairBack.rotation.x = -0.1;
  chairGroup.add(chairBack);

  const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.45, 16), darkMetalMat);
  chairStem.position.y = 0.36;
  chairGroup.add(chairStem);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = makeBox(0.34, 0.035, 0.05, darkMetalMat);
    arm.position.set(Math.cos(a) * 0.16, 0.1, Math.sin(a) * 0.16);
    arm.rotation.y = -a;
    chairGroup.add(arm);
  }

  // --- Potted Studio Plant ---
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-1.82, 0, 0.45);
  world.add(plantGroup);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 24), terracottaMat);
  pot.position.y = 0.21;
  pot.castShadow = true;
  plantGroup.add(pot);

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), leafMat);
    leaf.scale.set(0.85, 1.65, 0.35);
    leaf.position.set(Math.cos(a) * 0.14, 0.56 + (i % 2) * 0.12, Math.sin(a) * 0.14);
    leaf.rotation.set(Math.sin(a) * 0.45, a, Math.cos(a) * 0.45);
    leaf.castShadow = true;
    plantGroup.add(leaf);
  }

  // --- Wall Shelf & Framed Artwork ---
  const shelf = makeBox(1.45, 0.05, 0.28, woodMat);
  shelf.position.set(-0.35, 2.38, -2.02);
  world.add(shelf);

  const miniCube = makeBox(0.14, 0.14, 0.14, accentOrangeMat);
  miniCube.position.set(-0.75, 2.48, -2.0);
  miniCube.rotation.y = 0.4;
  world.add(miniCube);

  const miniPlant = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.12, 16), whiteMat);
  miniPlant.position.set(0.05, 2.46, -2.0);
  world.add(miniPlant);

  const artFrame = makeBox(0.95, 0.72, 0.04, darkMetalMat);
  artFrame.position.set(1.25, 2.28, -2.14);
  world.add(artFrame);
  const artInner = makeBox(0.82, 0.58, 0.02, whiteMat);
  artInner.position.set(1.25, 2.28, -2.12);
  world.add(artInner);
  const artSun = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 24), accentOrangeMat);
  artSun.rotation.x = Math.PI / 2;
  artSun.position.set(1.25, 2.32, -2.1);
  world.add(artSun);

  // --- Camera Orbit & Preset Views ---
  const VIEWS = {
    overview: { yaw: 0.56, pitch: 0.34, dist: 7.2 },
    monitors: { yaw: 0.18, pitch: 0.22, dist: 5.1 },
    workspace: { yaw: -0.42, pitch: 0.38, dist: 6.8 },
  };
  let targetYaw = VIEWS.overview.yaw;
  let targetPitch = VIEWS.overview.pitch;
  let targetDist = VIEWS.overview.dist;
  let curYaw = targetYaw;
  let curPitch = targetPitch;
  let curDist = targetDist;

  let dragging = false;
  let lastPointer = null;
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let elapsed = 0;

  const viewButtons = [...host.querySelectorAll('[data-desk-view]')];
  function setView(name) {
    const v = VIEWS[name];
    if (!v) return;
    targetYaw = v.yaw;
    targetPitch = v.pitch;
    targetDist = v.dist;
    viewButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.deskView === name)));
    wake();
  }
  viewButtons.forEach((b) => b.addEventListener('click', () => setView(b.dataset.deskView)));

  renderer.domElement.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastPointer = { x: e.clientX, y: e.clientY };
    host.classList.add('is-dragging');
    renderer.domElement.setPointerCapture?.(e.pointerId);
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (!dragging || !lastPointer) return;
    const dx = e.clientX - lastPointer.x;
    const dy = e.clientY - lastPointer.y;
    targetYaw = THREE.MathUtils.clamp(targetYaw - dx * 0.008, -0.85, 1.15);
    targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.006, 0.14, 0.72);
    lastPointer = { x: e.clientX, y: e.clientY };
    wake();
  });

  function stopDrag() {
    dragging = false;
    lastPointer = null;
    host.classList.remove('is-dragging');
  }
  renderer.domElement.addEventListener('pointerup', stopDrag);
  renderer.domElement.addEventListener('pointercancel', stopDrag);

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  }

  function draw(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.05) || 0.016;
    last = now;
    if (!reduced.matches) elapsed += dt;

    curYaw = reduced.matches ? targetYaw : THREE.MathUtils.damp(curYaw, targetYaw, 6, dt);
    curPitch = reduced.matches ? targetPitch : THREE.MathUtils.damp(curPitch, targetPitch, 6, dt);
    curDist = reduced.matches ? targetDist : THREE.MathUtils.damp(curDist, targetDist, 6, dt);

    const idleSwivel = reduced.matches || dragging ? 0 : Math.sin(elapsed * 0.45) * 0.05;
    const yaw = curYaw + idleSwivel;
    const aspectPad = camera.aspect < 1.05 ? 1.18 : 1;
    const r = curDist * aspectPad;

    camera.position.set(
      Math.sin(yaw) * Math.cos(curPitch) * r,
      Math.sin(curPitch) * r + 0.55,
      Math.cos(yaw) * Math.cos(curPitch) * r - 0.35
    );
    camera.lookAt(-0.1, 0.45, -0.55);

    if (!reduced.matches) {
      chairGroup.rotation.y = 0.28 + Math.sin(elapsed * 0.7) * 0.05;
      deskLampLight.intensity = 4.5 + Math.sin(elapsed * 2.2) * 0.25;
    }

    renderer.render(scene, camera);
    if (!reduced.matches) raf = requestAnimationFrame(draw);
  }

  function wake() {
    if (!raf && visible && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(draw);
    }
  }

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
    { rootMargin: '120px' }
  ).observe(host);

  resize();
  setView('overview');
  return { setView };
}
