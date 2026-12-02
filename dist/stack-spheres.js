import * as THREE from './vendor/three/three.module.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const STACK_ITEMS = [
  { label: 'PY', name: 'Python', color: '#3776ab', project: 'LannPya AI & Conveyor Edge AI' },
  { label: 'API', name: 'FastAPI', color: '#059669', project: 'Order parsing & distributed nodes' },
  { label: 'JS', name: 'JavaScript', color: '#eab308', project: 'Interactive web & canvas apps' },
  { label: 'WS', name: 'WebSockets', color: '#f05a28', project: 'CollabDraw live multi-user sync' },
  { label: 'RDS', name: 'Redis', color: '#dc2626', project: 'Pub/Sub state across FastAPI nodes' },
  { label: 'DCK', name: 'Docker', color: '#2563eb', project: 'Containerized multi-node deploys' },
  { label: 'CV', name: 'OpenCV', color: '#0284c7', project: 'Real-time camera frame processing' },
  { label: 'AI', name: 'YOLO', color: '#7c3aed', project: 'Conveyor defect detection' },
  { label: 'GIT', name: 'Git / CI', color: '#18181b', project: 'Semantic release & GitHub Actions' },
];

export function createStackSpheres(host, legendEl) {
  if (!host) return null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  host.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  camera.position.set(0, 0, 11.5);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.9;
  room.dispose();
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.3));
  const key = new THREE.DirectionalLight(0xfff1e6, 1.8);
  key.position.set(4, 6, 7);
  scene.add(key);
  const rim = new THREE.PointLight(0xf05a28, 14, 18);
  rim.position.set(-5, -3, 4);
  scene.add(rim);

  function makeBadgeTexture(item) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8f6f2';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle band
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.arc(256, 128, 72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.label, 256, 126);

    ctx.fillStyle = '#17161a';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(item.name.toUpperCase(), 256, 224);

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const sphereGeo = new THREE.SphereGeometry(0.68, 36, 28);
  const bodies = STACK_ITEMS.map((item, idx) => {
    const tex = makeBadgeTexture(item);
    const mat = new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.2,
      metalness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    });
    const mesh = new THREE.Mesh(sphereGeo, mat);
    mesh.userData.stackItem = item;
    // Rotate UV seam to back so badge faces camera cleanly
    mesh.rotation.y = -Math.PI / 2;

    const cols = 5;
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const homeX = (col - (row === 0 ? 2 : 1.5)) * 1.85;
    const homeY = (0.5 - row) * 1.75;
    const homeZ = ((idx % 3) - 1) * 0.45;
    mesh.position.set(homeX, homeY, homeZ);
    scene.add(mesh);

    return {
      item,
      mesh,
      home: new THREE.Vector3(homeX, homeY, homeZ),
      vel: new THREE.Vector3(),
      phase: idx * 0.85,
    };
  });

  const pointerWorld = new THREE.Vector3(999, 999, 0);
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let elapsed = 0;

  function updateLegend(item) {
    if (!legendEl || !item) return;
    legendEl.textContent = `${item.name} — ${item.project}`;
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    pointerWorld.set(ndc.x * 5.2, ndc.y * 2.5, 0);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(bodies.map((b) => b.mesh), false)[0];
    if (hit?.object?.userData?.stackItem) updateLegend(hit.object.userData.stackItem);
    wake();
  });

  renderer.domElement.addEventListener('pointerleave', () => {
    pointerWorld.set(999, 999, 0);
  });

  renderer.domElement.addEventListener('click', (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(bodies.map((b) => b.mesh), false)[0];
    if (hit) {
      const b = bodies.find((x) => x.mesh === hit.object);
      if (b) {
        b.vel.z += 0.14;
        b.vel.y += 0.1;
        updateLegend(b.item);
        wake();
      }
    }
  });

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = camera.aspect < 1.3 ? 15.8 : 11.5;
    camera.updateProjectionMatrix();
    wake();
  }

  function draw(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.05) || 0.016;
    last = now;
    if (!reduced.matches) elapsed += dt;

    bodies.forEach((b, i) => {
      if (!reduced.matches) {
        // Gentle float + spring return toward home + cursor repulsion
        const floatX = Math.sin(elapsed * 0.9 + b.phase) * 0.14;
        const floatY = Math.cos(elapsed * 1.1 + b.phase) * 0.16;
        const tx = b.home.x + floatX;
        const ty = b.home.y + floatY;
        const tz = b.home.z;

        b.vel.x += (tx - b.mesh.position.x) * 3.8 * dt;
        b.vel.y += (ty - b.mesh.position.y) * 3.8 * dt;
        b.vel.z += (tz - b.mesh.position.z) * 3.8 * dt;

        const dx = b.mesh.position.x - pointerWorld.x;
        const dy = b.mesh.position.y - pointerWorld.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 2.2 && dist > 0.001) {
          const push = (2.2 - dist) * 0.45;
          b.vel.x += (dx / dist) * push * dt * 16;
          b.vel.y += (dy / dist) * push * dt * 16;
        }

        // Soft sphere-to-sphere separation
        for (let j = i + 1; j < bodies.length; j++) {
          const o = bodies[j];
          const sx = b.mesh.position.x - o.mesh.position.x;
          const sy = b.mesh.position.y - o.mesh.position.y;
          const sd = Math.hypot(sx, sy);
          if (sd < 1.48 && sd > 0.001) {
            const rep = (1.48 - sd) * 2.5 * dt;
            b.vel.x += (sx / sd) * rep;
            b.vel.y += (sy / sd) * rep;
            o.vel.x -= (sx / sd) * rep;
            o.vel.y -= (sy / sd) * rep;
          }
        }

        b.vel.multiplyScalar(0.9);
        b.mesh.position.add(b.vel);

        // Keep badge mostly facing viewer with playful gentle wobble
        b.mesh.rotation.y = -Math.PI / 2 + Math.sin(elapsed * 0.8 + b.phase) * 0.22 + b.vel.x * 1.6;
        b.mesh.rotation.x = Math.cos(elapsed * 0.7 + b.phase) * 0.12 - b.vel.y * 1.4;
      }
    });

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
  updateLegend(STACK_ITEMS[0]);
  return { bodies };
}
