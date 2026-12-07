import * as THREE from './vendor/three/three.module.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { DRACOLoader } from './vendor/three/DRACOLoader.js';
import { RGBELoader } from './vendor/three/RGBELoader.js';

const ACHIEVEMENTS = [
  {
    id: 'asean-dse-2026',
    kicker: 'ASEAN DSE 2026 · MANILA REGIONAL FINAL',
    title: 'Myanmar National 1st Place & Regional Finalist',
    body: 'Won 1st Place at the ASEAN Data Science Explorers 2026 Myanmar National Final (Oct 2026) and represented Myanmar on stage at the Regional Finals in Manila.',
    tags: ['1st Place Myanmar', 'Regional Finalist', 'SAP × ASEAN Foundation'],
    image: './achievements/asean-regional-pitch.jpg?v=2',
    links: [
      { label: 'National Winner Certificate (PDF) ↗', url: './achievements/asean-dse-2026-certificate.pdf' },
    ],
  },
  {
    id: 'asean-delegation',
    kicker: 'ASEAN FOUNDATION × SAP · 2026',
    title: 'ASEAN DSE Regional Finalist Delegation',
    body: 'Joined national champions from across ASEAN member states in Manila, pitching data-driven relief and community resilience proposals.',
    tags: ['Regional Finals', 'Myanmar Team', 'Data Storytelling'],
    image: './achievements/asean-regional-team.jpg',
    links: [
      { label: 'National Winner Certificate (PDF) ↗', url: './achievements/asean-dse-2026-certificate.pdf' },
    ],
  },
  {
    id: 'nasa-space-apps-2026',
    kicker: 'NASA SPACE APPS CHALLENGE · NOV 14–15, 2026',
    title: 'Galactic Problem Solver',
    body: 'Awarded the 2026 NASA Space Apps Challenge Galactic Problem Solver certificate for collaborative engineering on Earth and space challenges.',
    tags: ['NASA Space Apps 2026', 'Galactic Problem Solver', 'Global Hackathon'],
    image: './achievements/nasa-space-apps-2026.png',
    links: [],
  },
  {
    id: 'digit7-jam-2026',
    kicker: 'DIGIT7 MYANMAR · NOV 14, 2026',
    title: 'Digit7 Jam 2026 — Game Development',
    body: 'Participated with Team Midnight Delivery (Last Commit) in Digit7 Jam 2026, shipping a complete playable game prototype under jam constraints.',
    tags: ['Digit7 Jam 2026', 'Midnight Delivery', 'ID DJ2026-PAR-0013'],
    image: './achievements/digit7-jam-2026.jpg',
    links: [],
  },
  {
    id: 'ai-ocean-2026',
    kicker: 'UXMM · OCT 17 – NOV 1, 2026',
    title: 'Into the AI Ocean Buildathon',
    body: 'Completed the Into the AI Ocean: From Idea to Product Buildathon, taking an AI product concept through prototyping and final demo.',
    tags: ['AI Buildathon', 'Idea to Product', '2026'],
    image: './achievements/ai-ocean-buildathon-2026.jpg',
    links: [],
  },
  {
    id: 'efset-c1-2026',
    kicker: 'EF SET ENGLISH CERTIFICATE · JUN 26, 2026',
    title: 'EF SET C1 Advanced (66/100)',
    body: 'Earned C1 Advanced English proficiency (Reading 56 · B2 Upper Intermediate, Listening 75 · C2 Proficient).',
    tags: ['CEFR C1 Advanced', 'Score 66/100', 'Listening C2'],
    image: './achievements/efset-c1-2026.png',
    links: [
      { label: 'Certificate PDF ↗', url: './achievements/efset-c1-certificate.pdf' },
      { label: 'Verify on EF SET ↗', url: 'https://cert.efset.org/U1Qvnp', secondary: true },
    ],
  },
];

const STACK_ITEMS = [
  { label: 'PY', name: 'Python', role: 'AI & Backend Systems', color: '#336699', project: 'LannPya AI & Conveyor Edge AI' },
  { label: 'API', name: 'FastAPI', role: 'Async Microservices', color: '#0f766e', project: 'Order parsing & distributed nodes' },
  { label: 'JS', name: 'JavaScript', role: 'Interactive WebGL & UI', color: '#b45309', project: 'Interactive web & canvas apps' },
  { label: 'WS', name: 'WebSockets', role: 'Realtime Sync Protocol', color: '#c85a32', project: 'CollabDraw live multi-user sync' },
  { label: 'RDS', name: 'Redis', role: 'Pub/Sub & State Cache', color: '#991b1b', project: 'Pub/Sub state across FastAPI nodes' },
  { label: 'DCK', name: 'Docker', role: 'Containerized Deployments', color: '#1d4ed8', project: 'Containerized multi-node deploys' },
  { label: 'CV', name: 'OpenCV', role: 'Computer Vision Pipeline', color: '#0369a1', project: 'Real-time camera frame processing' },
  { label: 'AI', name: 'YOLO', role: 'Edge Object Detection', color: '#5b21b6', project: 'Conveyor defect detection' },
  { label: 'GIT', name: 'Git / CI', role: 'Semantic Release & Actions', color: '#181920', project: 'Semantic release & GitHub Actions' },
];

/**
 * Create a rounded-bevel box geometry so edges catch realistic studio highlights.
 */
function createRoundedBoxGeo(w, h, d, r = 0.04, bevel = 0.015) {
  const s = new THREE.Shape();
  const hw = w / 2 - bevel;
  const hh = d / 2 - bevel;
  const rad = Math.min(r, hw * 0.45, hh * 0.45);
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad);
  s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  s.lineTo(-hw, -hh + rad);
  s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.01, h - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * Soft radial floor contact shadow texture.
 */
function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  g.addColorStop(0, 'rgba(28, 22, 16, 0.24)');
  g.addColorStop(0.55, 'rgba(28, 22, 16, 0.09)');
  g.addColorStop(1, 'rgba(28, 22, 16, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export function createPureWorld({ onZoneChange, onSelectProject, onSelectAchievement, onSelectStack, onSelectJourney, onClearInspect, onOpenContact, onClickCharacter, onHoverRoom, onProjectPins } = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const host = document.createElement('div');
  host.className = 'pure-canvas-host';
  document.body.prepend(host);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth > 1440 ? 1.6 : 2));
  renderer.domElement.style.touchAction = 'none';
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  renderer.setClearColor(0xdde6ec, 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdbeaf6);
  scene.fog = new THREE.Fog(0xdbeaf6, 115, 290);

  const camera = new THREE.PerspectiveCamera(42, innerWidth / Math.max(innerHeight, 1), 0.35, 220);

  function syncCameraFov() {
    const aspect = innerWidth / Math.max(innerHeight, 1);
    camera.aspect = aspect;
    camera.fov = aspect < 1.18 ? 42 + THREE.MathUtils.clamp((1.18 - aspect) * 26, 0, 22) : 42;
    camera.updateProjectionMatrix();
  }
  syncCameraFov();

  // Golden-Hour Sunset Sky Dome (soft late-afternoon blue zenith melting into warm amber-peach horizon)
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 16;
  skyCanvas.height = 256;
  const sCtx = skyCanvas.getContext('2d');
  const sGrad = sCtx.createLinearGradient(0, 0, 0, 256);
  sGrad.addColorStop(0.0, '#5f8cb8');
  sGrad.addColorStop(0.35, '#9ec0db');
  sGrad.addColorStop(0.47, '#e6c9aa');
  sGrad.addColorStop(0.56, '#f3d3a2');
  sGrad.addColorStop(1.0, '#dec9b0');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 16, 256);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, transparent: true, opacity: 1, depthWrite: false });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(148, 32, 20), skyMat);
  skyDome.renderOrder = -10;
  scene.add(skyDome);

  // Night Sky Dome, Sun, Moon & Twinkling Starfield (Day <-> Night toggle)
  const nightCanvas = document.createElement('canvas');
  nightCanvas.width = 16;
  nightCanvas.height = 256;
  const nCtx = nightCanvas.getContext('2d');
  const nGrad = nCtx.createLinearGradient(0, 0, 0, 256);
  nGrad.addColorStop(0.0, '#070b18');
  nGrad.addColorStop(0.42, '#111d3a');
  nGrad.addColorStop(0.58, '#1d2d4e');
  nGrad.addColorStop(1.0, '#131926');
  nCtx.fillStyle = nGrad;
  nCtx.fillRect(0, 0, 16, 256);
  const nightTex = new THREE.CanvasTexture(nightCanvas);
  nightTex.colorSpace = THREE.SRGBColorSpace;
  const nightSkyMat = new THREE.MeshBasicMaterial({ map: nightTex, side: THREE.BackSide, fog: false, transparent: true, opacity: 0, depthWrite: false });
  const nightSkyDome = new THREE.Mesh(new THREE.SphereGeometry(146, 32, 20), nightSkyMat);
  nightSkyDome.visible = false;
  nightSkyDome.renderOrder = -9;
  scene.add(nightSkyDome);

  function makeOrbGlowTex(innerCol, midCol) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, innerCol);
    g.addColorStop(0.42, midCol);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }

  const sunOrbMat = new THREE.SpriteMaterial({
    map: makeOrbGlowTex('rgba(255,250,210,1)', 'rgba(255,204,88,0.88)'),
    fog: false,
    transparent: true,
    opacity: 1,
    depthWrite: false,
  });
  const sunHaloMat = new THREE.SpriteMaterial({
    map: makeOrbGlowTex('rgba(255,208,104,0.78)', 'rgba(255,168,68,0.26)'),
    fog: false,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sunBloomMat = new THREE.SpriteMaterial({
    map: makeOrbGlowTex('rgba(255,182,88,0.42)', 'rgba(255,148,62,0.08)'),
    fog: false,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sunGroup = new THREE.Group();
  // Positioned far behind all skyscrapers (distance ~140, inside 148-radius skyDome) in open upper-left sky
  sunGroup.position.set(-102, 37, -88);
  const sunCore = new THREE.Sprite(sunOrbMat);
  sunCore.scale.set(16, 16, 1);
  sunCore.renderOrder = -5;
  sunGroup.add(sunCore);
  const sunHalo = new THREE.Sprite(sunHaloMat);
  sunHalo.scale.set(36, 36, 1);
  sunHalo.renderOrder = -4;
  sunGroup.add(sunHalo);
  const sunBloom = new THREE.Sprite(sunBloomMat);
  sunBloom.scale.set(76, 76, 1);
  sunBloom.renderOrder = -3;
  sunGroup.add(sunBloom);
  scene.add(sunGroup);

  const moonOrbMat = new THREE.MeshBasicMaterial({ color: 0xeaf2ff, fog: false, transparent: true, opacity: 0 });
  const moonHaloMat = new THREE.SpriteMaterial({ map: makeOrbGlowTex('rgba(215,232,255,0.75)', 'rgba(130,170,240,0.2)'), fog: false, transparent: true, opacity: 0, depthWrite: false });
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-38, 35, -72);
  moonGroup.add(new THREE.Mesh(new THREE.SphereGeometry(3.0, 20, 16), moonOrbMat));
  const moonHalo = new THREE.Sprite(moonHaloMat);
  moonHalo.scale.set(17, 17, 1);
  moonGroup.add(moonHalo);
  moonGroup.visible = false;
  scene.add(moonGroup);

  const starCount = 300;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 2.39996) % (Math.PI * 2));
    const phi = 0.12 + ((i * 73) % 100) / 100 * 1.15;
    const rad = 128;
    starPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = rad * Math.cos(phi) + 8;
    starPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xe6efff, size: 0.85, fog: false, transparent: true, opacity: 0, depthWrite: false });
  const starField = new THREE.Points(starGeo, starMat);
  starField.visible = false;
  scene.add(starField);

  // Subtle Realistic Daytime Cirrus Cloud Wisps (soft-edged sprites, fade out at night)
  const cloudTex = makeOrbGlowTex('rgba(255,255,255,0.44)', 'rgba(240,247,255,0.12)');
  const cloudMat = new THREE.SpriteMaterial({
    map: cloudTex,
    fog: false,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const skyClouds = [
    [-46, 36, -68, 28, 7.5, 0.35],
    [-12, 41, -74, 34, 8.5, 0.28],
    [28, 38, -70, 30, 7.8, 0.32],
    [52, 34, -60, 26, 7.0, 0.25],
    [-28, 39, 68, 32, 8.0, 0.24],
  ].map(([cx, cy, cz, sx, sy, spd]) => {
    const sp = new THREE.Sprite(cloudMat);
    sp.position.set(cx, cy, cz);
    sp.scale.set(sx, sy, 1);
    scene.add(sp);
    return { sp, baseX: cx, spd };
  });

  // Build Realistic Architectural Sky-and-Sun Reflection Environment Map for Glass, Water & Paint
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(
    new THREE.SphereGeometry(40, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
  ));
  const envGround = new THREE.Mesh(
    new THREE.CircleGeometry(38, 24),
    new THREE.MeshBasicMaterial({ color: 0x3b4534 })
  );
  envGround.rotation.x = -Math.PI / 2;
  envGround.position.y = -2;
  envScene.add(envGround);
  const envSunDisk = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 12, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 3.8, 3.1) })
  );
  envSunDisk.position.set(22, 18, 20);
  envScene.add(envSunDisk);
  scene.environment = pmrem.fromScene(envScene, 0.02).texture;
  scene.environmentIntensity = 1.15;
  pmrem.dispose();

  // Upgrade Scene IBL with Real CC0 1K Daylight HDRI Reflection Map
  new RGBELoader().load(
    './models/clarens_midday_1k.hdr',
    (hdrTex) => {
      const hdrPmrem = new THREE.PMREMGenerator(renderer);
      hdrPmrem.compileEquirectangularShader();
      const envRT = hdrPmrem.fromEquirectangular(hdrTex);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 1.12;
      hdrTex.dispose();
      hdrPmrem.dispose();
    },
    undefined,
    () => {}
  );

  // Local Draco-Enabled GLTF Model Loader + Caching Helper
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('./vendor/three/draco/gltf/');
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);

  const modelCache = new Map();
  const estateExtraMats = [];

  function loadModelProto(url) {
    if (!modelCache.has(url)) {
      modelCache.set(
        url,
        new Promise((resolve, reject) => {
          gltfLoader.load(url, (gltf) => resolve(gltf.scene), undefined, reject);
        })
      );
    }
    return modelCache.get(url);
  }

  function mountModel(url, parent, {
    pos = [0, 0, 0],
    rotY = 0,
    targetSize = 1,
    axis = 'y',
    castShadow = true,
    receiveShadow = true,
    estateFade = false,
    onLoad = null,
    fallback = null,
  } = {}) {
    const holder = new THREE.Group();
    holder.position.set(pos[0], pos[1], pos[2]);
    holder.rotation.y = rotY;
    parent.add(holder);

    loadModelProto(url)
      .then((proto) => {
        const clone = proto.clone(true);
        clone.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(clone);
        const size = new THREE.Vector3();
        box.getSize(size);
        const refLen =
          axis === 'x' ? size.x : axis === 'z' ? size.z : axis === 'max' ? Math.max(size.x, size.y, size.z) : size.y;
        const sc = targetSize / Math.max(0.001, refLen);
        clone.scale.setScalar(sc);
        clone.updateMatrixWorld(true);
        const box2 = new THREE.Box3().setFromObject(clone);
        const center = new THREE.Vector3();
        box2.getCenter(center);
        clone.position.set(-center.x, -box2.min.y, -center.z);

        const matRemap = new Map();
        clone.traverse((child) => {
          if (!child.isMesh) return;
          child.castShadow = castShadow;
          child.receiveShadow = receiveShadow;
          if (estateFade) {
            const swapMat = (m) => {
              if (!m) return m;
              if (!matRemap.has(m)) {
                const cm = m.clone();
                cm.userData.baseOp = cm.opacity ?? 1;
                cm.userData.origTrans = !!cm.transparent;
                cm.opacity = cm.userData.baseOp;
                estateExtraMats.push(cm);
                matRemap.set(m, cm);
              }
              return matRemap.get(m);
            };
            child.material = Array.isArray(child.material) ? child.material.map(swapMat) : swapMat(child.material);
          }
        });

        holder.add(clone);
        if (fallback) fallback.visible = false;
        renderer.shadowMap.needsUpdate = true;
        if (onLoad) onLoad(clone, holder);
      })
      .catch((err) => {
        console.warn('Model load skipped:', url, err);
      });

    return holder;
  }

  // Golden-Hour Architectural Lighting (higher contrast shadows for realistic arch-viz depth)
  const hemi = new THREE.HemisphereLight(0xdce8f4, 0x52564a, 0.78);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffcf78, 3.25);
  sun.position.set(24, 19, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 110;
  sun.shadow.camera.left = -42;
  sun.shadow.camera.right = 42;
  sun.shadow.camera.top = 42;
  sun.shadow.camera.bottom = -42;
  sun.shadow.bias = -0.0003;
  scene.add(sun);

  // Secondary warm golden-sunset key coming from the sun's direction (-76, 36, -108)
  const sunRim = new THREE.DirectionalLight(0xffb454, 1.75);
  sunRim.position.set(-45, 22, -38);
  scene.add(sunRim);

  // Volumetric golden-sunset sunlight shafts streaming through the Room 1 panoramic window
  const beamCanvas = document.createElement('canvas');
  beamCanvas.width = 128;
  beamCanvas.height = 256;
  const bCtx = beamCanvas.getContext('2d');
  const bGrad = bCtx.createLinearGradient(0, 0, 0, 256);
  bGrad.addColorStop(0, 'rgba(255, 212, 118, 0.45)');
  bGrad.addColorStop(0.55, 'rgba(255, 178, 72, 0.16)');
  bGrad.addColorStop(1, 'rgba(255, 178, 72, 0)');
  bCtx.fillStyle = bGrad;
  bCtx.fillRect(0, 0, 128, 256);
  const bSide = bCtx.createLinearGradient(0, 0, 128, 0);
  bSide.addColorStop(0, 'rgba(0,0,0,0)');
  bSide.addColorStop(0.5, 'rgba(255,255,255,1)');
  bSide.addColorStop(1, 'rgba(0,0,0,0)');
  bCtx.globalCompositeOperation = 'destination-in';
  bCtx.fillStyle = bSide;
  bCtx.fillRect(0, 0, 128, 256);
  const beamTex = new THREE.CanvasTexture(beamCanvas);
  beamTex.colorSpace = THREE.SRGBColorSpace;
  const sunBeamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const sunBeams = new THREE.Group();
  for (const [bx, bz, bw] of [[-8.4, 2.8, 3.2], [-7.2, 1.4, 3.0], [-6.0, 0.0, 2.6]]) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(bw, 7.4), sunBeamMat);
    beam.position.set(bx, 2.15, bz);
    beam.rotation.set(0.14, 0.72, -0.78);
    sunBeams.add(beam);
  }
  const sunFloorPatchMat = new THREE.MeshBasicMaterial({
    map: makeOrbGlowTex('rgba(255, 206, 112, 0.48)', 'rgba(255, 174, 78, 0.16)'),
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sunFloorPatch = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.6), sunFloorPatchMat);
  sunFloorPatch.rotation.set(-Math.PI / 2, 0, -0.35);
  sunFloorPatch.position.set(-5.8, 0.025, 1.6);
  sunBeams.add(sunFloorPatch);
  scene.add(sunBeams);

  // Extended Estate Ground Plane
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.94 });
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 260),
    floorMat
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const shadowTex = makeShadowTexture();
  function addContactShadow(parent, w, d, y = 0.01) {
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    s.rotation.x = -Math.PI / 2;
    s.position.y = y;
    parent.add(s);
    return s;
  }

  // Procedural Arch-Viz PBR Textures (Oak Planks, Board Concrete, Turf Grass, Pavers, Ripple Water)
  function makeOakPlankTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#aa7e56';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      const tone = ((y / 64) % 3) * 8 - 8;
      ctx.fillStyle = `rgb(${168 + tone}, ${124 + tone}, ${84 + tone})`;
      ctx.fillRect(0, y, 512, 62);
      ctx.fillStyle = 'rgba(72, 46, 26, 0.14)';
      for (let g = 0; g < 18; g++) {
        ctx.fillRect(0, y + (g * 3.4), 512, 1);
      }
      ctx.fillStyle = 'rgba(54, 34, 18, 0.45)';
      ctx.fillRect(0, y + 62, 512, 2);
      const sx = ((y / 64) % 2 === 0 ? 170 : 360);
      ctx.fillRect(sx, y, 2, 64);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeConcreteTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f3f0ea';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const v = 232 + (i * 19) % 20;
      ctx.fillStyle = `rgb(${v}, ${v - 3}, ${v - 7})`;
      ctx.fillRect((i * 73) % 256, (i * 137) % 256, 2, 2);
    }
    ctx.fillStyle = 'rgba(180, 172, 160, 0.25)';
    ctx.fillRect(0, 127, 256, 1);
    ctx.fillRect(127, 0, 1, 256);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 4); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeGrassTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#4e5f41';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4800; i++) {
      const shade = ((i * 37) % 28) - 14;
      ctx.fillStyle = `rgb(${76 + shade}, ${96 + shade}, ${62 + shade})`;
      ctx.fillRect((i * 97) % 256, (i * 53) % 256, 2, 4);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(26, 26); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeFoliageSpriteTex() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    // Woody center twigs
    ctx.strokeStyle = '#3d3328';
    ctx.lineWidth = 4;
    for (let b = 0; b < 5; b++) {
      const ang = -Math.PI / 2 + (b - 2) * 0.45;
      ctx.beginPath();
      ctx.moveTo(256, 420);
      ctx.lineTo(256 + Math.cos(ang) * 185, 290 + Math.sin(ang) * 145);
      ctx.stroke();
    }
    // 190 organic tapered olive/botanical leaves with shadow depth
    const leafColors = ['#3c4e31', '#4a5f3c', '#576f46', '#657c52', '#2f3e26'];
    for (let i = 0; i < 190; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 28 + Math.sqrt(i / 190) * 178;
      const lx = 256 + Math.cos(a) * r * 0.96;
      const ly = 250 + Math.sin(a) * r * 0.84;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(a + (i % 5) * 0.35);
      ctx.fillStyle = leafColors[i % leafColors.length];
      ctx.beginPath();
      ctx.ellipse(0, 0, 19 + (i % 7), 8 + (i % 4), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }

  function makePaverTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8a8e96';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 64) {
        const off = (y / 32) % 2 === 0 ? 0 : 32;
        const s = 128 + (((x + y) * 13) % 16);
        ctx.fillStyle = `rgb(${s}, ${s + 3}, ${s + 8})`;
        ctx.fillRect((x + off) % 256 + 1, y + 1, 62, 30);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 7); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeWaterNormalTex() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(256, 256);
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const u = (x / 256) * Math.PI * 6;
        const v = (y / 256) * Math.PI * 6;
        const nx = Math.cos(u + Math.sin(v) * 0.7) * 0.28 + Math.cos(u * 2.1 - v) * 0.14;
        const ny = Math.sin(v * 1.4 + Math.cos(u)) * 0.28 + Math.sin(v * 2.3 + u) * 0.14;
        const i = (y * 256 + x) * 4;
        img.data[i] = Math.round((nx * 0.5 + 0.5) * 255);
        img.data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        img.data[i + 2] = 240;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2);
    return t;
  }

  const oakTex = makeOakPlankTex();
  const concreteTex = makeConcreteTex();
  const grassTex = makeGrassTex();
  const paverTex = makePaverTex();
  const waterNormalTex = makeWaterNormalTex();
  const foliageSpriteTex = makeFoliageSpriteTex();

  // Shared Architectural PBR Materials
  const slabMat = new THREE.MeshStandardMaterial({ map: concreteTex, color: 0xeae3d7, roughness: 0.82 });
  const woodMat = new THREE.MeshStandardMaterial({ map: oakTex, bumpMap: oakTex, bumpScale: 0.015, color: 0xd8be9e, roughness: 0.56 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ map: oakTex, color: 0x735236, roughness: 0.68 });
  const creamMat = new THREE.MeshStandardMaterial({ map: concreteTex, color: 0xfbf8f3, roughness: 0.44 });
  const titaniumMat = new THREE.MeshStandardMaterial({ color: 0x1e2128, roughness: 0.26, metalness: 0.72 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8dce4, roughness: 0.14, metalness: 0.92 });
  const fabricMat = new THREE.MeshStandardMaterial({ color: 0x2c303b, roughness: 0.84 });
  const sweaterMat = new THREE.MeshStandardMaterial({ color: 0x262d3d, roughness: 0.78 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xc85a32, roughness: 0.42 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd6a03b, metalness: 0.82, roughness: 0.18 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3d5133, roughness: 0.74 });
  const foliageSpriteMat = new THREE.MeshStandardMaterial({
    map: foliageSpriteTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.78,
  });
  const terraMat = new THREE.MeshStandardMaterial({ color: 0xa9593e, roughness: 0.7 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe9f4,
    roughness: 0.05,
    metalness: 0.14,
    clearcoat: 1,
    envMapIntensity: 1.7,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });

  function rBox(w, h, d, r, mat, cast = true, receive = true) {
    const m = new THREE.Mesh(createRoundedBoxGeo(w, h, d, r, Math.min(0.018, r * 0.4)), mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  }

  // =========================================================================
  // ZONE 0: 1F STUDIO WORKSPACE (-4.0, 0.48, 2.2) inside 3-Story Villa
  // =========================================================================
  const heroZone = new THREE.Group();
  heroZone.position.set(-4.0, 0.48, 2.2);
  heroZone.rotation.y = 0.08;
  heroZone.scale.setScalar(0.92);
  scene.add(heroZone);

  addContactShadow(heroZone, 5.8, 4.8, 0.006);

  // Architectural Studio Bay: Flush Continuous Plaster Wall + Slatted Oak Feature Wall + Custom Millwork Cabinet
  const studioBayMat = new THREE.MeshStandardMaterial({ map: concreteTex, color: 0xeae2d5, roughness: 0.88 });
  const backFeatureWall = rBox(8.6, 3.66, 0.14, 0.04, studioBayMat, true, true);
  backFeatureWall.position.set(-0.45, 1.83, -2.06);
  heroZone.add(backFeatureWall);
  const studioBaseboard = rBox(8.6, 0.09, 0.04, 0.008, titaniumMat, false, true);
  studioBaseboard.position.set(-0.45, 0.045, -1.97);
  heroZone.add(studioBaseboard);

  // Seamless Full-Bay Oak Parquet Floor meeting West & Back Villa Walls cleanly
  const studioFloorInlay = rBox(12.2, 0.018, 8.2, 0.04, new THREE.MeshStandardMaterial({ map: oakTex, color: 0xdfd4c2, roughness: 0.74 }), false, true);
  studioFloorInlay.position.set(-2.15, 0.012, 0.15);
  heroZone.add(studioFloorInlay);

  // Subtle Vertical Warm Architectural Wall Wash Sconce flanking Left of Oak Acoustic Panel
  const nicheSconce = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.85, 0.03), new THREE.MeshBasicMaterial({ color: 0xffd7a3 }));
  nicheSconce.position.set(-2.02, 1.72, -1.94);
  heroZone.add(nicheSconce);

  // Center Architectural Slatted Oak Acoustic Panel
  const backdropBase = rBox(3.95, 3.18, 0.12, 0.08, new THREE.MeshStandardMaterial({ color: 0xf2ebe0, roughness: 0.8 }), true, true);
  backdropBase.position.set(0.0, 1.72, -1.92);
  heroZone.add(backdropBase);

  for (let i = -9; i <= 9; i++) {
    const slat = rBox(0.075, 2.92, 0.06, 0.015, woodMat, true, true);
    slat.position.set(i * 0.19, 1.72, -1.84);
    heroZone.add(slat);
  }

  // Warm ambient backlit glow strip on the oak backdrop
  const wallLightStrip = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.04, 0.04),
    new THREE.MeshBasicMaterial({ color: 0xffb37a })
  );
  wallLightStrip.position.set(0.05, 1.32, -1.78);
  heroZone.add(wallLightStrip);
  const heroWarmGlow = new THREE.PointLight(0xffa463, 6.5, 6);
  heroWarmGlow.position.set(0.1, 1.45, -1.45);
  heroZone.add(heroWarmGlow);

  // Right Wing Custom Walnut, Steel & Brass Studio Bookcase + Fluted Credenza Unit
  const studioBookcase = new THREE.Group();
  studioBookcase.position.set(2.82, 0, -1.68);
  heroZone.add(studioBookcase);
  const credToeKick = rBox(1.48, 0.09, 0.48, 0.01, titaniumMat, false, true);
  credToeKick.position.set(0, 0.045, 0);
  studioBookcase.add(credToeKick);
  const credBody = rBox(1.56, 0.63, 0.56, 0.025, titaniumMat, true, true);
  credBody.position.set(0, 0.405, 0);
  studioBookcase.add(credBody);
  for (const dx of [-0.38, 0.38]) {
    const door = rBox(0.72, 0.56, 0.03, 0.015, darkWoodMat, true, true);
    door.position.set(dx, 0.41, 0.275);
    studioBookcase.add(door);
    const pull = rBox(0.022, 0.16, 0.02, 0.005, goldMat);
    pull.position.set(dx + (dx < 0 ? 0.26 : -0.26), 0.44, 0.295);
    studioBookcase.add(pull);
  }
  const credTop = rBox(1.62, 0.05, 0.6, 0.02, woodMat, true, true);
  credTop.position.set(0, 0.74, 0);
  studioBookcase.add(credTop);
  const shelfBackPanel = rBox(1.5, 2.48, 0.03, 0.01, new THREE.MeshStandardMaterial({ color: 0x2c303a, roughness: 0.78 }), false, true);
  shelfBackPanel.position.set(0, 2.04, -0.22);
  studioBookcase.add(shelfBackPanel);
  for (const ux of [-0.74, 0.74]) {
    for (const uz of [-0.22, 0.22]) {
      const post = rBox(0.036, 2.65, 0.036, 0.008, titaniumMat);
      post.position.set(ux, 2.06, uz);
      studioBookcase.add(post);
    }
  }
  for (const sy of [1.46, 2.18, 2.9]) {
    const sPlank = rBox(1.52, 0.045, 0.44, 0.012, woodMat, true, true);
    sPlank.position.set(0, sy, 0);
    studioBookcase.add(sPlank);
    const sLed = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 0.012, 0.02),
      new THREE.MeshBasicMaterial({ color: 0xffcf99 })
    );
    sLed.position.set(0, sy - 0.025, 0.15);
    studioBookcase.add(sLed);
  }
  // Curated Library & Tactile Studio Decor across all 3 Shelves
  const spineColors = [0x1e2128, 0xc85a32, 0x334155, 0x8d6e53, 0x262d3d, 0x475569, 0x7c2d12];
  const bookSlots = [
    // Shelf 1 upright row (left)
    [-0.58, 1.48, 0.04, 0.26, 0.055],
    [-0.51, 1.48, 0.04, 0.22, 0.048],
    [-0.45, 1.48, 0.04, 0.25, 0.05],
    [-0.39, 1.48, 0.04, 0.2, 0.045],
    // Shelf 2 upright row (right)
    [0.2, 2.2, 0.04, 0.25, 0.05],
    [0.26, 2.2, 0.04, 0.22, 0.048],
    [0.32, 2.2, 0.04, 0.24, 0.052],
    [0.38, 2.2, 0.04, 0.2, 0.046],
    // Shelf 3 upright row (left)
    [-0.56, 2.92, 0.04, 0.24, 0.052],
    [-0.49, 2.92, 0.04, 0.2, 0.048],
    [-0.43, 2.92, 0.04, 0.23, 0.046],
  ];
  bookSlots.forEach(([bx, by, bz, bh, bw], idx) => {
    const bk = rBox(bw, bh, 0.19, 0.008, new THREE.MeshStandardMaterial({ color: spineColors[idx % spineColors.length], roughness: 0.65 }));
    bk.position.set(bx, by + bh * 0.5 + 0.02, bz);
    studioBookcase.add(bk);
    const pages = rBox(bw * 0.68, bh - 0.016, 0.17, 0.004, creamMat);
    pages.position.set(bx, by + bh * 0.5 + 0.02, bz + 0.006);
    studioBookcase.add(pages);
  });

  // Horizontal Coffee-Table Book Stacks
  function addFlatBookStack(x, y, z, colors) {
    colors.forEach((col, i) => {
      const w = 0.26 - i * 0.025;
      const d = 0.2 - i * 0.015;
      const b = rBox(w, 0.036, d, 0.006, new THREE.MeshStandardMaterial({ color: col, roughness: 0.64 }));
      b.position.set(x, y + 0.022 + i * 0.038, z);
      b.rotation.y = i * 0.12 - 0.06;
      studioBookcase.add(b);
    });
  }
  addFlatBookStack(-0.04, 1.48, 0.03, [0x262d3d, 0xd8be9e, 0xc85a32]);
  addFlatBookStack(-0.06, 2.92, 0.04, [0x1e2128, 0xeae3d7]);

  // Classic 3x3 Rubik's Cubes (6-face sticker-grid CubeTexture for crisp colorful tiles)
  function makeRubikFaceMat(colors) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#14151a';
    ctx.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 3; col++) {
        ctx.fillStyle = colors[(r * 3 + col) % colors.length];
        ctx.fillRect(8 + col * 39, 8 + r * 39, 34, 34);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 });
  }
  const rubikMats = [
    makeRubikFaceMat(['#ef4444', '#f97316', '#facc15', '#ffffff', '#22c55e', '#2563eb']),
    makeRubikFaceMat(['#f97316', '#2563eb', '#ffffff', '#ef4444', '#facc15', '#22c55e']),
    makeRubikFaceMat(['#ffffff', '#facc15', '#22c55e', '#f97316', '#2563eb', '#ef4444']),
    makeRubikFaceMat(['#facc15', '#22c55e', '#ef4444', '#2563eb', '#ffffff', '#f97316']),
    makeRubikFaceMat(['#2563eb', '#ffffff', '#ef4444', '#22c55e', '#f97316', '#facc15']),
    makeRubikFaceMat(['#22c55e', '#ef4444', '#2563eb', '#facc15', '#ffffff', '#f97316']),
  ];
  function addRubiksCube(x, y, z, rotY = 0.4, sz = 0.125) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(sz, sz, sz), rubikMats);
    cube.position.set(x, y + sz * 0.5, z);
    cube.rotation.y = rotY;
    cube.castShadow = true;
    studioBookcase.add(cube);
  }
  addRubiksCube(-0.04, 1.595, 0.04, 0.52, 0.12); // Perched atop Shelf 1 book stack
  addRubiksCube(-0.04, 2.2, 0.04, -0.45, 0.13); // Centerpiece on Shelf 2

  // Ceramic studio vase & leaning mini print (Shelf 1 right)
  const vaseBase = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.065, 0.18, 22), terraMat);
  vaseBase.position.set(0.42, 1.58, 0.04);
  vaseBase.castShadow = true;
  studioBookcase.add(vaseBase);
  const vaseNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.068, 0.1, 20), terraMat);
  vaseNeck.position.set(0.42, 1.71, 0.04);
  studioBookcase.add(vaseNeck);
  const miniPrintFrame = rBox(0.22, 0.28, 0.022, 0.008, darkWoodMat);
  miniPrintFrame.position.set(0.24, 1.62, -0.1);
  miniPrintFrame.rotation.set(-0.14, -0.2, 0);
  studioBookcase.add(miniPrintFrame);
  const miniPrintArt = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.22), creamMat);
  miniPrintArt.position.set(0.24, 1.62, -0.086);
  miniPrintArt.rotation.set(-0.14, -0.2, 0);
  studioBookcase.add(miniPrintArt);

  // Brushed brass ring sculpture + scented ceramic candle jar (Shelf 2)
  const ringPlinth = rBox(0.18, 0.04, 0.14, 0.01, titaniumMat);
  ringPlinth.position.set(-0.42, 2.22, 0.03);
  studioBookcase.add(ringPlinth);
  const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.016, 12, 28), goldMat);
  brassRing.position.set(-0.42, 2.34, 0.03);
  studioBookcase.add(brassRing);
  const candleJar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.11, 18), creamMat);
  candleJar.position.set(0.54, 2.255, 0.04);
  studioBookcase.add(candleJar);
  const candleLid = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.02, 18), goldMat);
  candleLid.position.set(0.54, 2.315, 0.04);
  studioBookcase.add(candleLid);

  // Sculpted brass hourglass + glowing frosted-amber orb lamp (Shelf 3)
  const hgBottom = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.085, 16), goldMat);
  hgBottom.position.set(-0.06, 3.04, 0.04);
  studioBookcase.add(hgBottom);
  const hgTop = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.085, 16), goldMat);
  hgTop.rotation.x = Math.PI;
  hgTop.position.set(-0.06, 3.12, 0.04);
  studioBookcase.add(hgTop);
  const orbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.035, 18), titaniumMat);
  orbBase.position.set(0.4, 2.94, 0.03);
  studioBookcase.add(orbBase);
  const orbLamp = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffe4b8 }));
  orbLamp.position.set(0.4, 3.04, 0.03);
  studioBookcase.add(orbLamp);

  // Real CC0 trailing fern atop right studio credenza
  mountModel('./models/fern_02/fern_02_1k.gltf', heroZone, {
    pos: [2.46, 0.76, -1.64],
    rotY: 0.45,
    targetSize: 0.66,
    axis: 'y',
  });
  const vinylStand = rBox(0.32, 0.045, 0.28, 0.012, darkWoodMat);
  vinylStand.position.set(0.36, 0.785, 0.02);
  vinylStand.rotation.y = 0.18;
  studioBookcase.add(vinylStand);
  const vinylSleeve = rBox(0.28, 0.26, 0.022, 0.008, orangeMat);
  vinylSleeve.position.set(0.36, 0.93, -0.02);
  vinylSleeve.rotation.set(-0.18, 0.18, 0);
  studioBookcase.add(vinylSleeve);

  // Full-Span Studio Architectural Ceiling & Track Spotlights (eliminates exposed dark brown underside slab)
  const studioSoffit = rBox(10.8, 0.18, 4.2, 0.04, creamMat, false, true);
  studioSoffit.position.set(-1.55, 3.68, -0.45);
  heroZone.add(studioSoffit);
  const studioCoveLight = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.025, 0.04), new THREE.MeshBasicMaterial({ color: 0xffdca8 }));
  studioCoveLight.position.set(0.42, 3.58, -1.96);
  heroZone.add(studioCoveLight);
  const studioTrack = rBox(4.6, 0.045, 0.06, 0.01, titaniumMat);
  studioTrack.position.set(0.25, 3.55, -0.82);
  heroZone.add(studioTrack);
  for (const sx of [-1.45, 0.25, 2.05]) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.18, 14), titaniumMat);
    can.rotation.x = 0.42;
    can.position.set(sx, 3.44, -0.78);
    heroZone.add(can);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.055, 14), new THREE.MeshBasicMaterial({ color: 0xffe2ad }));
    lens.rotation.x = Math.PI / 2 + 0.42;
    lens.position.set(sx, 3.37, -0.74);
    heroZone.add(lens);
  }

  // Tactile Woven Boucle Studio Rug (charcoal border + procedural oatmeal textile weave)
  const rugWeaveCanvas = document.createElement('canvas');
  rugWeaveCanvas.width = 256;
  rugWeaveCanvas.height = 256;
  const rCtx = rugWeaveCanvas.getContext('2d');
  rCtx.fillStyle = '#e8e0d2';
  rCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    rCtx.fillStyle = y % 8 === 0 ? 'rgba(180,168,148,0.22)' : 'rgba(255,252,245,0.25)';
    rCtx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 6) {
    rCtx.fillStyle = x % 12 === 0 ? 'rgba(165,152,134,0.18)' : 'rgba(255,255,255,0.12)';
    rCtx.fillRect(x, 0, 2, 256);
  }
  const rugWeaveTex = new THREE.CanvasTexture(rugWeaveCanvas);
  rugWeaveTex.wrapS = THREE.RepeatWrapping;
  rugWeaveTex.wrapT = THREE.RepeatWrapping;
  rugWeaveTex.repeat.set(6, 4);
  rugWeaveTex.colorSpace = THREE.SRGBColorSpace;
  const rugBase = rBox(2.72, 0.018, 1.76, 0.04, new THREE.MeshStandardMaterial({ color: 0x353944, roughness: 0.92 }), false, true);
  rugBase.position.set(0.15, 0.028, 0.48);
  heroZone.add(rugBase);
  const rugInner = rBox(2.44, 0.018, 1.48, 0.03, new THREE.MeshStandardMaterial({ map: rugWeaveTex, roughness: 0.96 }), false, true);
  rugInner.position.set(0.15, 0.048, 0.48);
  heroZone.add(rugInner);

  // Sculpted Oak & Cream Studio Desk
  const desk = new THREE.Group();
  desk.position.set(0.1, 0, -0.92);
  heroZone.add(desk);

  const tabletop = rBox(3.15, 0.09, 1.32, 0.09, creamMat);
  tabletop.position.y = 1.08;
  desk.add(tabletop);
  const deskTray = rBox(2.7, 0.05, 0.9, 0.05, woodMat);
  deskTray.position.set(0, 1.02, 0);
  desk.add(deskTray);

  // Tapered oak legs + crossbars
  for (const [lx, lz] of [[-1.36, -0.5], [1.36, -0.5], [-1.36, 0.5], [1.36, 0.5]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 1.04, 16), woodMat);
    leg.position.set(lx, 0.52, lz);
    leg.castShadow = true;
    desk.add(leg);
  }

  // Felt Desk Mat, Mechanical Keyboard (keycap rows!), Mouse & Notebook
  const deskMat = rBox(1.5, 0.014, 0.62, 0.04, fabricMat, false, true);
  deskMat.position.set(-0.05, 1.132, 0.18);
  desk.add(deskMat);

  const kbCase = rBox(0.74, 0.036, 0.27, 0.03, new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.42 }));
  kbCase.position.set(-0.14, 1.155, 0.22);
  desk.add(kbCase);
  for (let r = 0; r < 3; r++) {
    const rowMat = r === 0 ? titaniumMat : creamMat;
    const keyRow = rBox(0.64, 0.016, 0.052, 0.01, rowMat);
    keyRow.position.set(-0.14, 1.178, 0.14 + r * 0.072);
    desk.add(keyRow);
  }
  const escKey = rBox(0.052, 0.02, 0.052, 0.01, orangeMat);
  escKey.position.set(-0.43, 1.182, 0.14);
  desk.add(escKey);

  const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.06, 8, 16), creamMat);
  mouse.rotation.x = Math.PI / 2;
  mouse.scale.set(1, 1, 0.62);
  mouse.position.set(0.42, 1.158, 0.22);
  mouse.castShadow = true;
  desk.add(mouse);

  // Studio Monitor Speakers (Left & Right with copper driver cones)
  for (const sx of [-0.98, 1.24]) {
    const spk = new THREE.Group();
    spk.position.set(sx, 1.13, -0.36);
    spk.rotation.y = sx < 0 ? 0.22 : -0.22;
    const cab = rBox(0.22, 0.34, 0.24, 0.04, titaniumMat);
    cab.position.y = 0.17;
    spk.add(cab);
    const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.02, 20), orangeMat);
    woofer.rotation.x = Math.PI / 2;
    woofer.position.set(0, 0.12, 0.118);
    spk.add(woofer);
    const tweeter = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.02, 16), chromeMat);
    tweeter.rotation.x = Math.PI / 2;
    tweeter.position.set(0, 0.25, 0.118);
    spk.add(tweeter);
    desk.add(spk);
  }

  // Animated Live Code & Analytics Monitor Textures
  const codeCanvas = document.createElement('canvas');
  codeCanvas.width = 512;
  codeCanvas.height = 320;
  const codeTex = new THREE.CanvasTexture(codeCanvas);
  codeTex.colorSpace = THREE.SRGBColorSpace;

  function drawCodeScreen(t) {
    const ctx = codeCanvas.getContext('2d');
    ctx.fillStyle = '#12151f';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#1a1f2d';
    ctx.fillRect(0, 0, 108, 320);
    ctx.fillStyle = '#f05a28';
    ctx.beginPath(); ctx.arc(26, 28, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(46, 28, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(66, 28, 6, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i === 1 ? '#f05a28' : '#364156';
      ctx.fillRect(18, 62 + i * 28, 66 - (i % 3) * 14, 8);
    }
    const cols = ['#ff8e66', '#60a5fa', '#6ee7b7', '#e5e7eb', '#fbbf24'];
    for (let r = 0; r < 10; r++) {
      const pulse = Math.sin(t * 2 + r * 0.7) * 10;
      ctx.fillStyle = cols[r % cols.length];
      ctx.fillRect(136 + (r % 3) * 20, 38 + r * 24, Math.max(40, 110 + ((r * 41) % 140) + pulse), 9);
    }
    // Live cursor blink
    if (Math.floor(t * 2.5) % 2 === 0) {
      ctx.fillStyle = '#f05a28';
      ctx.fillRect(136, 278, 10, 16);
    }
    codeTex.needsUpdate = true;
  }
  drawCodeScreen(0);

  function makeChartTex() {
    const c = document.createElement('canvas');
    c.width = 420;
    c.height = 300;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#141925';
    ctx.fillRect(0, 0, 420, 300);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x < 420; x += 35) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 300); ctx.stroke();
    }
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(35, 225);
    ctx.bezierCurveTo(110, 175, 165, 210, 225, 128);
    ctx.bezierCurveTo(285, 55, 330, 110, 385, 62);
    ctx.stroke();
    ctx.fillStyle = '#f05a28';
    [[110, 190], [225, 128], [385, 62]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }

  const hoverables = [];
  function addMonitor(w, h, tex, px, pz, rotY) {
    const m = new THREE.Group();
    m.position.set(px, 1.13, pz);
    m.rotation.y = rotY;
    const neck = rBox(0.08, 0.28, 0.05, 0.015, chromeMat);
    neck.position.set(0, 0.14, -0.05);
    m.add(neck);
    const foot = rBox(0.32, 0.02, 0.22, 0.03, titaniumMat);
    foot.position.set(0, 0.01, -0.02);
    m.add(foot);
    const frame = rBox(w + 0.06, h + 0.06, 0.045, 0.03, titaniumMat);
    frame.position.set(0, 0.28 + h * 0.5, 0);
    frame.userData.jumpZone = 2;
    frame.userData.hoverGroup = m;
    m.add(frame);
    hoverables.push(frame);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    screen.position.set(0, 0.28 + h * 0.5, 0.024);
    screen.userData.jumpZone = 2;
    screen.userData.hoverGroup = m;
    m.add(screen);
    hoverables.push(screen);
    desk.add(m);
  }
  addMonitor(1.18, 0.72, codeTex, -0.2, -0.34, 0.05);
  addMonitor(0.76, 0.58, makeChartTex(), 0.78, -0.22, -0.36);

  // Articulated Studio Task Lamp (CC0 Poly Haven desk_lamp_arm_01)
  const lamp = new THREE.Group();
  lamp.position.set(-1.32, 1.13, 0.08);
  desk.add(lamp);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.035, 24), titaniumMat);
  lBase.position.y = 0.018;
  lamp.add(lBase);
  mountModel('./models/desk_lamp_arm_01/desk_lamp_arm_01_1k.gltf', desk, {
    pos: [-1.32, 1.13, 0.08],
    rotY: 0.62,
    targetSize: 0.6,
    axis: 'y',
    fallback: lamp,
  });

  const mug = new THREE.Group();
  mug.position.set(-0.76, 1.13, 0.26);
  const mugCup = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.13, 24), creamMat);
  mugCup.position.y = 0.065;
  mugCup.castShadow = true;
  mug.add(mugCup);
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 10, 20, Math.PI), creamMat);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.055, 0.068, 0);
  mug.add(mugHandle);
  desk.add(mug);

  const bk1 = rBox(0.32, 0.055, 0.23, 0.015, new THREE.MeshStandardMaterial({ color: 0x264653, roughness: 0.65 }));
  bk1.position.set(1.12, 1.155, 0.26);
  bk1.rotation.y = 0.14;
  desk.add(bk1);
  const bk2 = rBox(0.28, 0.045, 0.21, 0.015, orangeMat);
  bk2.position.set(1.11, 1.205, 0.25);
  bk2.rotation.y = -0.09;
  desk.add(bk2);

  // Sculpted Ergonomic Studio Chair (rounded cushion, curved backrest, armrests, 5 wheels)
  const chair = new THREE.Group();
  chair.position.set(-0.1, 0, 0.28);
  chair.rotation.y = 0.3;
  heroZone.add(chair);

  const cSeat = rBox(0.68, 0.11, 0.62, 0.12, fabricMat);
  cSeat.position.y = 0.62;
  cSeat.userData.waveChar = true;
  chair.add(cSeat);
  const cBack = rBox(0.58, 0.42, 0.08, 0.12, fabricMat);
  cBack.position.set(0, 0.87, 0.27);
  cBack.rotation.x = -0.12;
  cBack.userData.waveChar = true;
  chair.add(cBack);
  for (const ax of [-0.36, 0.36]) {
    const armSupport = rBox(0.04, 0.22, 0.05, 0.015, titaniumMat);
    armSupport.position.set(ax, 0.72, 0.05);
    chair.add(armSupport);
    const armPad = rBox(0.07, 0.035, 0.3, 0.02, titaniumMat);
    armPad.position.set(ax, 0.84, 0.04);
    chair.add(armPad);
  }
  const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.45, 16), chromeMat);
  cStem.position.y = 0.36;
  chair.add(cStem);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = rBox(0.34, 0.032, 0.05, 0.015, titaniumMat);
    leg.position.set(Math.cos(a) * 0.16, 0.11, Math.sin(a) * 0.16);
    leg.rotation.y = -a;
    chair.add(leg);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 14), titaniumMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.cos(a) * 0.31, 0.04, Math.sin(a) * 0.31);
    chair.add(wheel);
  }

  // Stylized 3D Developer Character seated on the studio chair
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b996, roughness: 0.62 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1b22, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x252936, roughness: 0.8 });
  const bomberBodyMat = new THREE.MeshStandardMaterial({ color: 0x1b1e27, roughness: 0.58, metalness: 0.08 });
  const bomberSleeveMat = new THREE.MeshStandardMaterial({ color: 0xe8dfd1, roughness: 0.72 });
  const teeMat = new THREE.MeshStandardMaterial({ color: 0xf1ece3, roughness: 0.74 });
  const character = new THREE.Group();
  character.position.set(0, 0.66, 0.02);
  chair.add(character);

  // Seated thighs (with cargo pockets), calves & retro streetwear sneakers (keep right foot ref for idle beat tap!)
  let rightFootGroup = null;
  for (const sx of [-0.12, 0.12]) {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.24, 6, 12), pantsMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(sx, 0.06, -0.16);
    thigh.castShadow = true;
    character.add(thigh);

    const cargoPocket = rBox(0.025, 0.075, 0.11, 0.008, new THREE.MeshStandardMaterial({ color: 0x1e222d, roughness: 0.8 }));
    cargoPocket.position.set(sx + (sx < 0 ? -0.066 : 0.066), 0.055, -0.17);
    character.add(cargoPocket);

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 6, 12), pantsMat);
    calf.position.set(sx, -0.18, -0.32);
    calf.castShadow = true;
    character.add(calf);

    const footPivot = new THREE.Group();
    footPivot.position.set(sx, -0.36, -0.32);
    const shoe = rBox(0.122, 0.078, 0.205, 0.028, bomberSleeveMat);
    shoe.position.set(0, 0.005, -0.05);
    footPivot.add(shoe);
    const shoeStripe = rBox(0.126, 0.022, 0.12, 0.006, orangeMat);
    shoeStripe.position.set(0, 0.008, -0.035);
    footPivot.add(shoeStripe);
    const sole = rBox(0.126, 0.026, 0.212, 0.01, bomberBodyMat);
    sole.position.set(0, -0.038, -0.05);
    footPivot.add(sole);
    character.add(footPivot);
    if (sx > 0) rightFootGroup = footPivot;
  }

  // Torso (Obsidian & Bone-Cream Varsity Bomber Jacket over Ivory Tee)
  const torsoGroup = new THREE.Group();
  torsoGroup.rotation.x = -0.12;
  character.add(torsoGroup);

  const hoodie = new THREE.Mesh(new THREE.CapsuleGeometry(0.184, 0.26, 8, 16), bomberBodyMat);
  hoodie.scale.set(1.08, 1, 0.78);
  hoodie.position.y = 0.28;
  hoodie.castShadow = true;
  hoodie.userData.waveChar = true;
  torsoGroup.add(hoodie);

  // Ribbed Bomber Hem & Collar + Brushed-Silver Center Zipper
  const hemBand = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.148, 0.055, 20), orangeMat);
  hemBand.scale.set(1.12, 1, 0.8);
  hemBand.position.set(0, 0.11, 0);
  torsoGroup.add(hemBand);
  const zipLine = rBox(0.018, 0.34, 0.025, 0.004, titaniumMat);
  zipLine.position.set(0, 0.29, -0.142);
  torsoGroup.add(zipLine);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.03, 10, 24), teeMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.48, 0.01);
  torsoGroup.add(collar);
  // Minimalist Terracotta & Gold Varsity Chest Emblem
  const chestBadge = rBox(0.052, 0.052, 0.02, 0.008, orangeMat);
  chestBadge.position.set(-0.095, 0.35, -0.138);
  torsoGroup.add(chestBadge);
  const chestDot = rBox(0.024, 0.024, 0.022, 0.004, goldMat);
  chestDot.position.set(-0.095, 0.35, -0.14);
  torsoGroup.add(chestDot);

  // Typing / Waving Arms (Contrast Bone-Cream Bomber Sleeves + Dark Ribbed Cuffs + Wristwatch)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.22, 0.42, -0.02);
  torsoGroup.add(leftArm);
  const lUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.22, 6, 12), bomberSleeveMat);
  lUpper.rotation.x = 0.95;
  lUpper.position.set(0, -0.09, -0.1);
  lUpper.castShadow = true;
  leftArm.add(lUpper);
  const lCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.036, 16), bomberBodyMat);
  lCuff.rotation.x = 0.95;
  lCuff.position.set(0.022, -0.135, -0.19);
  leftArm.add(lCuff);
  const lWatch = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.022, 16), goldMat);
  lWatch.rotation.x = 0.95;
  lWatch.position.set(0.03, -0.148, -0.22);
  leftArm.add(lWatch);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), skinMat);
  lHand.position.set(0.04, -0.16, -0.26);
  leftArm.add(lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.22, 0.42, -0.02);
  torsoGroup.add(rightArm);
  const rUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.22, 6, 12), bomberSleeveMat);
  rUpper.rotation.x = 0.95;
  rUpper.position.set(0, -0.09, -0.1);
  rUpper.castShadow = true;
  rightArm.add(rUpper);
  const rCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.036, 16), bomberBodyMat);
  rCuff.rotation.x = 0.95;
  rCuff.position.set(-0.022, -0.135, -0.19);
  rightArm.add(rCuff);
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), skinMat);
  rHand.position.set(-0.04, -0.16, -0.26);
  rightArm.add(rHand);

  // Held coffee mug (shown when character does 'sip' action)
  const handMug = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.11, 18), creamMat);
  handMug.position.set(-0.04, -0.11, -0.32);
  handMug.visible = false;
  rightArm.add(handMug);

  // Head, Hair, Glasses & Over-Ear Studio Headphones
  const charHead = new THREE.Group();
  charHead.position.set(0, 0.68, -0.02);
  torsoGroup.add(charHead);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.185, 24, 20), skinMat);
  headMesh.castShadow = true;
  headMesh.userData.waveChar = true;
  charHead.add(headMesh);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.195, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.rotation.x = 0.22;
  hairCap.position.y = 0.02;
  charHead.add(hairCap);
  const hairFringe = rBox(0.24, 0.07, 0.08, 0.03, hairMat);
  hairFringe.position.set(0, 0.12, -0.14);
  hairFringe.rotation.x = -0.25;
  charHead.add(hairFringe);

  // Glasses (facing -z toward monitors)
  for (const gx of [-0.065, 0.065]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 8, 20), titaniumMat);
    rim.position.set(gx, 0.01, -0.175);
    charHead.add(rim);
  }
  const bridge = rBox(0.04, 0.009, 0.009, 0.002, titaniumMat);
  bridge.position.set(0, 0.015, -0.178);
  charHead.add(bridge);

  // Over-ear studio headphones
  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.016, 10, 28, Math.PI), titaniumMat);
  headband.position.y = 0.03;
  charHead.add(headband);
  for (const hx of [-0.195, 0.195]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 18), titaniumMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(hx, 0.01, 0);
    charHead.add(cup);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.009, 8, 18), orangeMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(hx + (hx > 0 ? 0.026 : -0.026), 0.01, 0);
    charHead.add(ring);
  }
  hoverables.push(hoodie, headMesh, cSeat, cBack, hairCap, lUpper, rUpper);

  // Real Botanical Indoor Plant flanking Studio Window (CC0 Poly Haven potted_plant_01)
  const studioPlantFallback = new THREE.Group();
  studioPlantFallback.position.set(-2.22, 0, -0.52);
  heroZone.add(studioPlantFallback);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.19, 0.44, 28), terraMat);
  pot.position.y = 0.22;
  pot.castShadow = true;
  studioPlantFallback.add(pot);
  mountModel('./models/potted_plant_01/potted_plant_01_1k.gltf', heroZone, {
    pos: [-2.22, 0, -0.52],
    rotY: 0.35,
    targetSize: 1.5,
    axis: 'y',
    fallback: studioPlantFallback,
  });

  // Floating Wall Shelf (Camera, Monochrome Monograph, Espresso Vessel) & Bauhaus Gallery Print
  const shelf = rBox(1.5, 0.055, 0.26, 0.02, darkWoodMat);
  shelf.position.set(-0.65, 2.48, -1.72);
  heroZone.add(shelf);
  // Matte-black & silver rangefinder camera
  const camBody = rBox(0.22, 0.13, 0.08, 0.015, titaniumMat);
  camBody.position.set(-1.08, 2.575, -1.7);
  camBody.rotation.y = 0.32;
  heroZone.add(camBody);
  const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.06, 18), chromeMat);
  camLens.rotation.x = Math.PI / 2;
  camLens.position.set(-1.06, 2.57, -1.64);
  heroZone.add(camLens);
  const miniBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.045, 0.09, 18), terraMat);
  miniBowl.position.set(-0.34, 2.55, -1.7);
  heroZone.add(miniBowl);
  const leanFolio = rBox(0.26, 0.32, 0.03, 0.01, titaniumMat);
  leanFolio.position.set(-0.68, 2.67, -1.76);
  leanFolio.rotation.x = -0.12;
  heroZone.add(leanFolio);

  // Framed Personal Studio Portrait (upper crop with museum passe-partout mat)
  const portraitTex = new THREE.TextureLoader().load('./achievements/studio-portrait.jpg');
  portraitTex.colorSpace = THREE.SRGBColorSpace;
  const artFrame = rBox(1.12, 0.86, 0.05, 0.025, darkWoodMat);
  artFrame.position.set(1.12, 2.38, -1.8);
  heroZone.add(artFrame);
  const artMat = rBox(1.0, 0.74, 0.02, 0.01, creamMat, false, true);
  artMat.position.set(1.12, 2.38, -1.78);
  heroZone.add(artMat);
  const artPrint = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.62), new THREE.MeshBasicMaterial({ map: portraitTex }));
  artPrint.position.set(1.12, 2.38, -1.765);
  heroZone.add(artPrint);

  // =========================================================================
  // ZONE 1: 02 ACHIEVEMENTS & PARTICIPATIONS GALLERY (5.4, 0.48, 1.4)
  // =========================================================================
  const awardZone = new THREE.Group();
  awardZone.position.set(5.4, 0.48, 1.4);
  awardZone.rotation.y = -0.18;
  awardZone.scale.setScalar(0.88);
  scene.add(awardZone);
  addContactShadow(awardZone, 8.2, 5.6, 0.006);

  // Seamless Architectural Oak Gallery Floor + Charcoal Runner Rug + Ceiling Soffit & Track Lights
  const awardFloorInlay = rBox(9.6, 0.018, 6.8, 0.04, new THREE.MeshStandardMaterial({ map: oakTex, color: 0xdfd4c2, roughness: 0.74 }), false, true);
  awardFloorInlay.position.set(0.35, 0.012, 0.45);
  awardZone.add(awardFloorInlay);
  const awardRug = rBox(7.2, 0.018, 4.1, 0.04, new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.94 }), false, true);
  awardRug.position.set(0.35, 0.028, 0.25);
  awardZone.add(awardRug);

  const awardWall = rBox(8.2, 3.55, 0.14, 0.04, new THREE.MeshStandardMaterial({ color: 0x222630, roughness: 0.74 }), true, true);
  awardWall.position.set(0.35, 1.78, -1.68);
  awardZone.add(awardWall);
  const awardBaseboard = rBox(8.2, 0.09, 0.04, 0.008, titaniumMat, false, true);
  awardBaseboard.position.set(0.35, 0.045, -1.59);
  awardZone.add(awardBaseboard);
  for (let i = -16; i <= 16; i++) {
    if (i > -6 && i < 8) continue; // clean recessed bay behind monolith
    const slat = rBox(0.08, 3.22, 0.06, 0.012, woodMat, true, true);
    slat.position.set(0.35 + i * 0.23, 1.78, -1.58);
    awardZone.add(slat);
  }
  const awardCove = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0xffd7a3 }));
  awardCove.position.set(0.35, 3.52, -1.58);
  awardZone.add(awardCove);

  // Full-Span White Gallery Ceiling Soffit & Track Spotlights
  const awardSoffit = rBox(9.4, 0.18, 3.8, 0.04, creamMat, false, true);
  awardSoffit.position.set(0.35, 3.68, -0.35);
  awardZone.add(awardSoffit);
  const awardTrack = rBox(6.2, 0.045, 0.06, 0.01, titaniumMat);
  awardTrack.position.set(0.35, 3.55, -0.78);
  awardZone.add(awardTrack);
  for (const sx of [-2.25, -0.55, 1.25, 3.05]) {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.18, 14), titaniumMat);
    can.rotation.x = 0.44;
    can.position.set(sx, 3.44, -0.74);
    awardZone.add(can);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.055, 14), new THREE.MeshBasicMaterial({ color: 0xffe2ad }));
    lens.rotation.x = Math.PI / 2 + 0.44;
    lens.position.set(sx, 3.37, -0.7);
    awardZone.add(lens);
  }

  // Real Botanical Indoor Planter (CC0 Poly Haven potted_plant_01) flanking left wing
  const aPotFallback = new THREE.Group();
  awardZone.add(aPotFallback);
  const aPot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.48, 18), creamMat);
  aPot.position.set(-3.45, 0.24, -0.78);
  aPot.castShadow = true;
  aPotFallback.add(aPot);
  mountModel('./models/potted_plant_01/potted_plant_01_1k.gltf', awardZone, {
    pos: [-3.45, 0.02, -0.78],
    rotY: 0.45,
    targetSize: 1.48,
    axis: 'y',
    fallback: aPotFallback,
  });

  // Refined Upholstered Charcoal & Walnut Museum Viewing Bench
  const galleryBench = rBox(1.85, 0.1, 0.52, 0.03, fabricMat);
  galleryBench.position.set(0.45, 0.42, 2.15);
  awardZone.add(galleryBench);
  const benchRail = rBox(1.82, 0.05, 0.46, 0.02, darkWoodMat);
  benchRail.position.set(0.45, 0.35, 2.15);
  awardZone.add(benchRail);
  for (const bx of [-0.32, 1.22]) {
    const bLeg = rBox(0.07, 0.34, 0.42, 0.01, titaniumMat);
    bLeg.position.set(bx, 0.17, 2.15);
    awardZone.add(bLeg);
  }

  // Sculpted Brushed-Brass Championship Cup on Sleek Square Museum Plinth (no distracting ring/bars)
  const podium = rBox(0.58, 0.92, 0.58, 0.02, titaniumMat, true, true);
  podium.position.set(-2.25, 0.48, 0.52);
  awardZone.add(podium);
  const podiumCollar = rBox(0.62, 0.04, 0.62, 0.01, goldMat, false, true);
  podiumCollar.position.set(-2.25, 0.94, 0.52);
  awardZone.add(podiumCollar);

  const trophy = new THREE.Group();
  trophy.position.set(-2.25, 0.98, 0.52);
  awardZone.add(trophy);
  trophy.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 28), goldMat));
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.075, 0.28, 20), goldMat);
  stem.position.y = 0.18;
  trophy.add(stem);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.1, 0.36, 32), goldMat);
  bowl.position.y = 0.46;
  bowl.castShadow = true;
  trophy.add(bowl);
  const trophyRim = new THREE.Mesh(new THREE.TorusGeometry(0.238, 0.014, 10, 32), goldMat);
  trophyRim.rotation.x = Math.PI / 2;
  trophyRim.position.y = 0.64;
  trophy.add(trophyRim);
  for (const side of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 10, 20, Math.PI), goldMat);
    handle.position.set(side * 0.19, 0.48, 0);
    handle.rotation.z = side * -Math.PI * 0.5;
    trophy.add(handle);
  }

  function makeAwardBoardTex() {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 1280;
    const ctx = c.getContext('2d');
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.fillStyle = '#151822';
    ctx.fillRect(0, 0, 1024, 640);
    ctx.strokeStyle = 'rgba(240, 90, 40, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 976, 592);

    ctx.fillStyle = '#f05a28';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('ASEAN DATA SCIENCE EXPLORERS · 2026', 64, 96);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 62px sans-serif';
    ctx.fillText('Myanmar National Final', 64, 192);
    ctx.fillStyle = '#e4ab3e';
    ctx.font = 'italic 58px Georgia, serif';
    ctx.fillText('1st Place — Regional Finalist', 64, 268);

    ctx.fillStyle = '#c4cada';
    ctx.font = '26px sans-serif';
    ctx.fillText('Selected to represent Myanmar at the ASEAN DSE Regional Final.', 64, 345);
    ctx.fillText('Data storytelling & analytics proposals for regional impact.', 64, 386);

    const heights = [55, 85, 70, 108, 136];
    heights.forEach((h, i) => {
      ctx.fillStyle = i === 4 ? '#f05a28' : '#334155';
      ctx.fillRect(64 + i * 74, 580 - h, 48, h);
    });

    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(540, 520, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('MYANMAR WINNER · REGIONAL FINALIST', 566, 528);

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearMipmapNearestFilter;
    t.anisotropy = maxAniso;
    return t;
  }

  // Recessed Wall-Mounted ASEAN DSE 2026 Centerpiece Screen + Walnut Credenza Base
  const awardMonolith = rBox(2.96, 1.92, 0.14, 0.06, titaniumMat);
  awardMonolith.position.set(0.45, 1.84, -1.5);
  awardMonolith.userData.achievementItem = ACHIEVEMENTS[0];
  awardZone.add(awardMonolith);
  const awardScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.74, 1.66),
    new THREE.MeshBasicMaterial({ map: makeAwardBoardTex() })
  );
  awardScreen.position.set(0.45, 1.84, -1.42);
  awardScreen.userData.achievementItem = ACHIEVEMENTS[0];
  awardZone.add(awardScreen);
  const awardBase = rBox(3.18, 0.44, 0.42, 0.04, darkWoodMat);
  awardBase.position.set(0.45, 0.24, -1.42);
  awardZone.add(awardBase);
  hoverables.push(awardMonolith, awardScreen);

  // Real Photo & Certificate Achievement Gallery (Wall Frames + Brass Picture Lights + Slim Museum Pedestals)
  const texLoader = new THREE.TextureLoader();
  const awardFrames = [];
  function addAchievementFrame(item, { pos, rotY = 0, w = 1.15, h = 0.82, pedestal = false }) {
    const g = new THREE.Group();
    g.position.set(pos[0], pos[1], pos[2]);
    g.rotation.y = rotY;
    awardZone.add(g);

    const backing = rBox(w + 0.1, h + 0.1, 0.055, 0.02, titaniumMat, true, true);
    backing.userData.achievementItem = item;
    g.add(backing);
    const matBorder = rBox(w + 0.04, h + 0.04, 0.02, 0.012, creamMat, false, true);
    matBorder.position.z = 0.025;
    matBorder.userData.achievementItem = item;
    g.add(matBorder);

    const tex = texLoader.load(item.image);
    tex.colorSpace = THREE.SRGBColorSpace;
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.02, h - 0.02),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    photo.position.z = 0.039;
    photo.userData.achievementItem = item;
    g.add(photo);

    if (!pedestal) {
      const picLight = rBox(w * 0.48, 0.03, 0.09, 0.01, goldMat, false, false);
      picLight.position.set(0, h * 0.5 + 0.14, 0.08);
      g.add(picLight);
    } else {
      const post = rBox(0.06, Math.max(0.2, pos[1] - h * 0.5), 0.06, 0.012, titaniumMat, true, true);
      post.position.set(0, -(pos[1] * 0.5) - h * 0.25, -0.04);
      g.add(post);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.07, 24), titaniumMat);
      foot.position.set(0, -pos[1] + 0.06, -0.04);
      foot.castShadow = true;
      g.add(foot);
    }

    awardFrames.push(backing, photo);
    hoverables.push(backing, photo);
  }

  // Wall-mounted competition photos flanking the main ASEAN DSE monolith
  addAchievementFrame(ACHIEVEMENTS[1], { pos: [-2.28, 2.34, -1.53], w: 1.52, h: 1.02 });
  addAchievementFrame(ACHIEVEMENTS[0], { pos: [3.12, 2.34, -1.53], rotY: -0.06, w: 1.52, h: 1.02 });

  // Balanced 4-Pedestal Museum Arc (unobstructed below the wall monolith)
  addAchievementFrame(ACHIEVEMENTS[2], { pos: [-0.95, 0.9, 1.02], rotY: 0.16, w: 0.88, h: 0.65, pedestal: true });
  addAchievementFrame(ACHIEVEMENTS[3], { pos: [0.42, 0.9, 1.12], rotY: 0.0, w: 0.88, h: 0.65, pedestal: true });
  addAchievementFrame(ACHIEVEMENTS[4], { pos: [1.78, 0.9, 1.02], rotY: -0.16, w: 0.88, h: 0.65, pedestal: true });
  addAchievementFrame(ACHIEVEMENTS[5], { pos: [3.08, 0.92, 0.68], rotY: -0.32, w: 0.88, h: 0.65, pedestal: true });

  // =========================================================================
  // ZONE 2: 2F PROJECT EXHIBITION GALLERY (4.2, 4.69, -1.8)
  // =========================================================================
  const galleryZone = new THREE.Group();
  galleryZone.position.set(4.2, 4.69, -1.8);
  galleryZone.scale.setScalar(0.68);
  scene.add(galleryZone);
  addContactShadow(galleryZone, 14.8, 10.6, 0.006);

  // Continuous Architectural Oak Floor + Charcoal Gallery Runner + Baseboard + Ceiling Soffit
  const galFloorInlay = rBox(16.0, 0.02, 10.2, 0.05, new THREE.MeshStandardMaterial({ map: oakTex, color: 0xdfd4c2, roughness: 0.74 }), false, true);
  galFloorInlay.position.set(0, 0.012, 0.45);
  galleryZone.add(galFloorInlay);
  const galRug = rBox(12.8, 0.02, 6.2, 0.06, new THREE.MeshStandardMaterial({ color: 0x262b36, roughness: 0.94 }), false, true);
  galRug.position.set(0, 0.028, 0.65);
  galleryZone.add(galRug);

  const galBackWall = rBox(12.6, 4.18, 0.18, 0.06, new THREE.MeshStandardMaterial({ color: 0x222630, roughness: 0.74 }), true, true);
  galBackWall.position.set(0, 2.1, -3.95);
  galleryZone.add(galBackWall);
  const galBaseboard = rBox(12.6, 0.12, 0.05, 0.01, titaniumMat, false, true);
  galBaseboard.position.set(0, 0.06, -3.84);
  galleryZone.add(galBaseboard);
  for (let i = -19; i <= 19; i++) {
    const slat = rBox(0.11, 3.78, 0.08, 0.015, i % 6 === 0 ? titaniumMat : woodMat, true, true);
    slat.position.set(i * 0.31, 2.1, -3.82);
    galleryZone.add(slat);
  }
  const galCove = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: 0xffd7a3 }));
  galCove.position.set(0, 4.05, -3.82);
  galleryZone.add(galCove);

  // Overhead Architectural Gallery Ceiling Soffit & Track Lighting Rig
  const galSoffit = rBox(14.8, 0.22, 5.4, 0.04, creamMat, false, true);
  galSoffit.position.set(0, 4.34, -1.65);
  galleryZone.add(galSoffit);
  const trackRail = rBox(10.8, 0.1, 0.14, 0.02, titaniumMat);
  trackRail.position.set(0, 4.16, -1.6);
  galleryZone.add(trackRail);
  for (const sx of [-3.6, 0, 3.6]) {
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.28, 14), titaniumMat);
    spot.rotation.x = 0.45;
    spot.position.set(sx, 3.96, -1.48);
    galleryZone.add(spot);
    const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14), new THREE.MeshBasicMaterial({ color: 0xffdf99 }));
    bulb.rotation.x = Math.PI / 2 + 0.45;
    bulb.position.set(sx, 3.84, -1.41);
    galleryZone.add(bulb);
  }

  // Real CC0 Botanical Plants & Sleek Gallery Lounge Bench + Kinetic Brass Sculpture
  for (const px of [-5.85, 5.85]) {
    const gp = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.62, 18), titaniumMat);
    gp.position.set(px, 0.32, -2.5);
    gp.castShadow = true;
    galleryZone.add(gp);
    mountModel('./models/fern_02/fern_02_1k.gltf', galleryZone, {
      pos: [px, 0.58, -2.5],
      rotY: px < 0 ? 0.5 : -0.6,
      targetSize: 0.78,
      axis: 'y',
    });
  }
  mountModel('./models/potted_plant_01/potted_plant_01_1k.gltf', galleryZone, {
    pos: [-6.65, 0.02, -0.45],
    rotY: 0.6,
    targetSize: 2.15,
    axis: 'y',
  });
  // Architectural Warm Brass Wall Sconces flanking the slatted exhibition wall
  const galSconceGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffedd5,
    emissive: 0xffc88a,
    emissiveIntensity: 0.72,
    roughness: 0.3,
  });
  for (const sx of [-5.55, 5.55]) {
    const sconceBack = rBox(0.14, 1.35, 0.08, 0.02, goldMat);
    sconceBack.position.set(sx, 2.45, -3.74);
    galleryZone.add(sconceBack);
    const sconceBar = rBox(0.06, 1.18, 0.05, 0.015, galSconceGlowMat);
    sconceBar.position.set(sx, 2.45, -3.69);
    galleryZone.add(sconceBar);
  }

  // Minimalist Warm Floor Lamp on Left Gallery Lounge Edge
  const galLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.04, 24), goldMat);
  galLampBase.position.set(-4.45, 0.03, 2.25);
  galleryZone.add(galLampBase);
  const galLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.05, 12), titaniumMat);
  galLampStem.position.set(-4.45, 1.06, 2.25);
  galleryZone.add(galLampStem);
  const galLampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.32, 0.38, 24, 1, false),
    galSconceGlowMat
  );
  galLampShade.position.set(-4.45, 2.18, 2.25);
  galleryZone.add(galLampShade);

  // Right-wing kinetic brushed-brass architectural ring sculpture on tall museum plinth
  const galPlinth = rBox(0.76, 1.28, 0.76, 0.02, titaniumMat, true, true);
  galPlinth.position.set(5.25, 0.66, 1.45);
  galleryZone.add(galPlinth);
  const galPlinthCap = rBox(0.8, 0.05, 0.8, 0.01, goldMat);
  galPlinthCap.position.set(5.25, 1.31, 1.45);
  galleryZone.add(galPlinthCap);
  const galRingOuter = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.026, 14, 36), goldMat);
  galRingOuter.position.set(5.25, 1.74, 1.45);
  galRingOuter.rotation.y = -0.35;
  galleryZone.add(galRingOuter);
  const galRingInner = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 12, 28), orangeMat);
  galRingInner.position.set(5.25, 1.74, 1.45);
  galRingInner.rotation.set(0.55, 0.45, 0);
  galleryZone.add(galRingInner);

  // Foreground Charcoal & Walnut Gallery Bench + Low Oak Table with Art Books & Mug
  const galBench = rBox(2.9, 0.14, 0.74, 0.04, fabricMat);
  galBench.position.set(0, 0.54, 3.65);
  galleryZone.add(galBench);
  const galBenchBase = rBox(2.86, 0.06, 0.68, 0.02, darkWoodMat);
  galBenchBase.position.set(0, 0.45, 3.65);
  galleryZone.add(galBenchBase);
  for (const bx of [-1.15, 1.15]) {
    const leg = rBox(0.09, 0.44, 0.62, 0.01, titaniumMat);
    leg.position.set(bx, 0.22, 3.65);
    galleryZone.add(leg);
    const ferrule = rBox(0.1, 0.06, 0.63, 0.01, goldMat);
    ferrule.position.set(bx, 0.04, 3.65);
    galleryZone.add(ferrule);
  }
  const galTable = rBox(1.25, 0.06, 0.68, 0.02, woodMat, true, true);
  galTable.position.set(2.45, 0.48, 3.35);
  galTable.rotation.y = -0.22;
  galleryZone.add(galTable);
  const galTableBase = rBox(0.75, 0.45, 0.4, 0.02, titaniumMat);
  galTableBase.position.set(2.45, 0.23, 3.35);
  galTableBase.rotation.y = -0.22;
  galleryZone.add(galTableBase);
  const galBook1 = rBox(0.42, 0.045, 0.3, 0.01, fabricMat);
  galBook1.position.set(2.2, 0.535, 3.36);
  galBook1.rotation.y = -0.22;
  galleryZone.add(galBook1);
  const galBook2 = rBox(0.36, 0.038, 0.26, 0.01, creamMat);
  galBook2.position.set(2.21, 0.576, 3.35);
  galBook2.rotation.y = -0.14;
  galleryZone.add(galBook2);
  const galMug = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.14, 16), orangeMat);
  galMug.position.set(2.72, 0.58, 3.28);
  galleryZone.add(galMug);

  let galleryDisplays = [];
  let selectedProjIdx = 0;
  let hoveredKiosk = null;
  let hoveredStackItem = null;

  function makeProjectBoardTex(p, idx) {
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 1600;
    const ctx = c.getContext('2d');
    ctx.setTransform(2, 0, 0, 2, 0, 0);

    // Sleek dark-graphite architectural showcase card
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 800);
    bgGrad.addColorStop(0, '#131823');
    bgGrad.addColorStop(1, '#0d1119');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 640, 800);

    // Subtle outer hairline accent
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 620, 780);

    // Top preview window (24..408)
    const grad = ctx.createLinearGradient(24, 24, 616, 408);
    grad.addColorStop(0, '#0a0f1a');
    grad.addColorStop(1, '#1a2438');
    ctx.fillStyle = grad;
    ctx.fillRect(24, 24, 592, 384);

    // Subtle architectural grid inside preview window
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
    ctx.lineWidth = 1.5;
    for (let gx = 64; gx < 608; gx += 48) {
      ctx.beginPath(); ctx.moveTo(gx, 24); ctx.lineTo(gx, 408); ctx.stroke();
    }
    for (let gy = 64; gy < 408; gy += 48) {
      ctx.beginPath(); ctx.moveTo(24, gy); ctx.lineTo(616, gy); ctx.stroke();
    }

    const kind = (p.name + ' ' + p.description).toLowerCase();
    let category = 'SYSTEMS';
    if (/vision|yolo|conveyor|detect/.test(kind)) {
      category = 'AI · VISION';
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.fillRect(68, 110, 504, 252);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      ctx.strokeRect(104, 152, 180, 174);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(104, 128, 126, 24);
      ctx.fillStyle = '#071412';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('OK · 0.98', 114, 145);
      ctx.strokeStyle = '#f97316';
      ctx.strokeRect(326, 174, 200, 142);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(326, 150, 146, 24);
      ctx.fillStyle = '#fff';
      ctx.fillText('DEFECT · 0.94', 336, 167);
    } else if (/collab|whiteboard|real.time|websocket/.test(kind)) {
      category = 'REAL-TIME';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(92, 296);
      ctx.bezierCurveTo(185, 146, 292, 326, 396, 178);
      ctx.bezierCurveTo(458, 112, 514, 232, 550, 162);
      ctx.stroke();
      ctx.strokeStyle = '#f05a28';
      ctx.lineWidth = 4;
      ctx.strokeRect(138, 144, 164, 128);
      ctx.fillStyle = '#f05a28';
      ctx.fillRect(390, 268, 150, 32);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('REDIS SYNC 12ms', 402, 289);
    } else if (/nasa|space|app|chall/.test(kind)) {
      category = 'SPACE · WEB';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
      ctx.lineWidth = 2;
      [60, 106, 152].forEach((rad) => {
        ctx.beginPath(); ctx.arc(320, 236, rad, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.fillStyle = '#f05a28';
      ctx.beginPath(); ctx.arc(320, 236, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      [[238, 178], [416, 196], [272, 318], [398, 298]].forEach(([px, py]) => {
        ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
      });
    } else {
      category = /dispatch|delivery|rescura|lannpya|api/.test(kind) ? 'BACKEND' : 'WEB · UI';
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(64, 114, 512, 248);
      [66, 110, 92, 148, 124, 174, 158].forEach((bh, bi) => {
        ctx.fillStyle = bi >= 5 ? '#f05a28' : '#38bdf8';
        ctx.fillRect(98 + bi * 65, 334 - bh, 40, bh);
      });
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(448, 134, 108, 28);
      ctx.fillStyle = '#071412';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('LIVE · READY', 459, 153);
    }

    // Top-left index/language badge & top-right category pill
    ctx.fillStyle = 'rgba(13, 17, 25, 0.9)';
    ctx.fillRect(40, 40, 214, 38);
    ctx.fillStyle = '#fb923c';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(String(idx + 1).padStart(2, '0') + ' / ' + (p.language || 'CODE').toUpperCase(), 54, 65);

    ctx.fillStyle = 'rgba(240, 90, 40, 0.18)';
    ctx.fillRect(448, 40, 150, 38);
    ctx.fillStyle = '#fdba74';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(category, 464, 65);

    // Crisp bright title on dark slate card
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 40px sans-serif';
    const title = p.title || p.name;
    let line = '';
    let ty = 468;
    for (const w of title.split(/[ _-]+/)) {
      if (ctx.measureText(line + w).width > 565) {
        ctx.fillText(line.trim(), 32, ty);
        ty += 46;
        line = '';
      }
      line += w + ' ';
    }
    ctx.fillText(line.trim(), 32, ty);

    // Clean light-slate description (max 3 lines)
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '23px sans-serif';
    let dLine = '';
    let dy = ty + 46;
    for (const w of (p.description || '').split(' ')) {
      if (dy > 668) break;
      if (ctx.measureText(dLine + w).width > 565) {
        ctx.fillText(dLine.trim(), 32, dy);
        dy += 33;
        dLine = '';
      }
      dLine += w + ' ';
    }
    if (dy <= 668) ctx.fillText(dLine.trim(), 32, dy);

    // Bottom divider & tech pills + inspect CTA
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(32, 704);
    ctx.lineTo(608, 704);
    ctx.stroke();

    const langPill = (p.language || 'GitHub').toUpperCase();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(32, 724, Math.min(200, langPill.length * 14 + 34), 38);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(langPill, 48, 749);

    ctx.fillStyle = '#fb923c';
    ctx.font = 'bold 19px monospace';
    ctx.fillText('INSPECT PROJECT ↗', 392, 749);

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearMipmapNearestFilter;
    t.anisotropy = maxAniso;
    return t;
  }

  function clearGallery() {
    galleryDisplays.forEach((d) => {
      galleryZone.remove(d.group);
      d.tex.dispose();
      d.frameMat.dispose();
      d.faceMat.dispose();
    });
    galleryDisplays = [];
  }

  function setProjects(projects) {
    clearGallery();
    selectedProjIdx = 0;
    const count = projects.length;
    if (!count) return;
    const span = Math.min(Math.PI * 0.56, (count - 1) * 0.52);
    projects.forEach((p, i) => {
      const a = count === 1 ? 0 : -span / 2 + (i / (count - 1)) * span;
      const r = 6.2;
      const g = new THREE.Group();
      const basePos = new THREE.Vector3(Math.sin(a) * r, 0, -Math.cos(a) * r + 4.4);
      g.position.copy(basePos);
      g.rotation.y = -a;

      // Sculpted Titanium Kiosk Base + Glowing Accent Floor Ring
      const kioskPad = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.18, 32), titaniumMat);
      kioskPad.position.y = 0.27;
      kioskPad.castShadow = true;
      g.add(kioskPad);

      const kioskHalo = new THREE.Mesh(
        new THREE.RingGeometry(1.06, 1.13, 36),
        new THREE.MeshBasicMaterial({ color: 0xf05a28, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
      );
      kioskHalo.rotation.x = -Math.PI / 2;
      kioskHalo.position.y = 0.185;
      g.add(kioskHalo);

      const pedestal = rBox(0.75, 0.34, 0.36, 0.08, woodMat);
      pedestal.position.y = 0.52;
      g.add(pedestal);

      const frameMat = new THREE.MeshStandardMaterial({ color: 0x20232b, roughness: 0.32, metalness: 0.55 });
      const frame = rBox(1.92, 2.38, 0.14, 0.1, frameMat);
      frame.position.y = 1.92;
      frame.userData.projectIndex = i;
      frame.userData.hoverKiosk = g;
      g.add(frame);

      const tex = makeProjectBoardTex(p, i);
      const faceMat = new THREE.MeshBasicMaterial({ map: tex });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 2.18), faceMat);
      face.position.set(0, 1.92, 0.075);
      face.userData.projectIndex = i;
      face.userData.hoverKiosk = g;
      g.add(face);

      galleryZone.add(g);
      galleryDisplays.push({ group: g, frame, face, frameMat, faceMat, tex, basePos });
    });
    selectProject(0);
  }

  function selectProject(index) {
    if (!galleryDisplays.length) return;
    selectedProjIdx = Math.max(0, Math.min(index, galleryDisplays.length - 1));
    galleryDisplays.forEach((d, i) => {
      const active = i === selectedProjIdx;
      d.frameMat.color.setHex(active ? 0xf05a28 : 0x20232b);
    });
  }

  // =========================================================================
  // ZONE 3: 2F WEST LOFT STACK & JOURNEY (-5.6, 4.69, -2.2)
  // =========================================================================
  const stackZone = new THREE.Group();
  stackZone.position.set(-5.6, 4.69, -2.2);
  stackZone.rotation.y = 0.22;
  stackZone.scale.setScalar(0.72);
  scene.add(stackZone);
  addContactShadow(stackZone, 8.8, 6.2, 0.006);

  // Architectural Loft Rug, Panelled Walnut Wall & Acoustic Studio Monoliths
  const stackRug = rBox(8.2, 0.025, 5.6, 0.08, new THREE.MeshStandardMaterial({ color: 0xe3dcd0, roughness: 0.94 }), false, true);
  stackRug.position.set(0, 0.015, 0.45);
  stackZone.add(stackRug);

  const stackWall = rBox(7.8, 4.2, 0.16, 0.06, new THREE.MeshStandardMaterial({ color: 0x242832, roughness: 0.7 }), true, true);
  stackWall.position.set(0, 2.1, -1.95);
  stackZone.add(stackWall);
  for (let sx of [-3.4, -3.1, 3.1, 3.4]) {
    const slat = rBox(0.12, 3.9, 0.08, 0.015, woodMat);
    slat.position.set(sx, 2.1, -1.84);
    stackZone.add(slat);
  }
  const stackGlow = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: 0xffc67a }));
  stackGlow.position.set(0, 1.52, -1.82);
  stackZone.add(stackGlow);
  for (const sx of [-2.95, 2.95]) {
    const sBack = rBox(0.12, 1.15, 0.07, 0.02, goldMat);
    sBack.position.set(sx, 2.75, -1.84);
    stackZone.add(sBack);
    const sBar = rBox(0.05, 0.98, 0.04, 0.015, new THREE.MeshBasicMaterial({ color: 0xffe4b5 }));
    sBar.position.set(sx, 2.75, -1.8);
    stackZone.add(sBar);
  }

  // Bespoke Walnut & Titanium Studio Monitor Towers flanking the back wall (clear of stairs)
  const speakerConeMat = new THREE.MeshStandardMaterial({ color: 0x11141b, roughness: 0.55, metalness: 0.25 });
  const speakerLedMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
  for (const cx of [-3.65, 3.65]) {
    const spPlinth = rBox(0.58, 0.08, 0.58, 0.02, goldMat);
    spPlinth.position.set(cx, 0.04, -1.25);
    stackZone.add(spPlinth);

    const col = rBox(0.46, 2.28, 0.48, 0.04, titaniumMat);
    col.position.set(cx, 1.22, -1.25);
    col.castShadow = true;
    stackZone.add(col);

    for (const side of [-0.245, 0.245]) {
      const cheek = rBox(0.05, 2.22, 0.44, 0.015, woodMat);
      cheek.position.set(cx + side, 1.22, -1.25);
      stackZone.add(cheek);
    }

    // Recessed main woofer + brushed brass waveguide ring
    const wooferRim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.018, 12, 28), goldMat);
    wooferRim.position.set(cx, 1.48, -1.0);
    stackZone.add(wooferRim);
    const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.11, 0.04, 24), speakerConeMat);
    woofer.rotation.x = Math.PI / 2;
    woofer.position.set(cx, 1.48, -1.01);
    stackZone.add(woofer);

    // Upper silk-dome tweeter + orange acoustic ring
    const tweeterRim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 10, 24), orangeMat);
    tweeterRim.position.set(cx, 1.94, -1.0);
    stackZone.add(tweeterRim);
    const tweeter = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 20), speakerConeMat);
    tweeter.rotation.x = Math.PI / 2;
    tweeter.position.set(cx, 1.94, -1.005);
    stackZone.add(tweeter);

    // Subtle status LED dot
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), speakerLedMat);
    led.position.set(cx, 0.32, -1.0);
    stackZone.add(led);
  }
  const dishHalo = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.028, 12, 64), orangeMat);
  dishHalo.rotation.x = Math.PI / 2;
  dishHalo.position.set(0, 0.09, 1.35);
  stackZone.add(dishHalo);

  // Open airy ceramic ring dish under wide sphere constellation (no cramped slab)
  const sphereDish = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.08, 56), titaniumMat);
  sphereDish.position.set(0, 0.04, 1.35);
  stackZone.add(sphereDish);

  const journeyCanvas = document.createElement('canvas');
  journeyCanvas.width = 2240;
  journeyCanvas.height = 1120;
  const journeyTex = new THREE.CanvasTexture(journeyCanvas);
  journeyTex.colorSpace = THREE.SRGBColorSpace;
  journeyTex.minFilter = THREE.LinearMipmapNearestFilter;
  journeyTex.anisotropy = maxAniso;

  let lastJourneyProfile = null;
  let journeyHoverId = null;
  let journeyActiveId = null;
  let journeyHitBoxes = [];
  let inspectFocus = null;

  function drawJourneyRoundedBox(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  }

  function updateJourneyBoard(profileData) {
    if (profileData !== undefined) lastJourneyProfile = profileData;
    const pData = lastJourneyProfile;
    const ctx = journeyCanvas.getContext('2d');
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    const bgGrad = ctx.createLinearGradient(0, 0, 1120, 560);
    bgGrad.addColorStop(0, '#111622');
    bgGrad.addColorStop(1, '#192133');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1120, 560);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1.5;
    for (let gx = 48; gx < 1100; gx += 56) {
      ctx.beginPath(); ctx.moveTo(gx, 16); ctx.lineTo(gx, 544); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 16, 1088, 528);

    ctx.fillStyle = 'rgba(240, 90, 40, 0.18)';
    ctx.fillRect(54, 40, 290, 34);
    ctx.fillStyle = '#fb923c';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('04 · EDUCATION & JOURNEY', 68, 63);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('Learning. Building. Shipping.', 54, 122);

    const eduList = (pData?.education && pData.education.length
      ? pData.education
      : [
          {
            institution: 'University of Information Technology, Myanmar',
            program: 'Software Engineering',
            stages: [{ label: 'Fifth year' }],
          },
          {
            institution: 'Myanmar Institute of Theology, Myanmar',
            program: 'Business · Liberal Arts Program (LAP)',
            stages: [{ label: 'Fourth year' }],
          },
        ]);

    journeyHitBoxes = [];
    eduList.slice(0, 2).forEach((e, i) => {
      const id = `edu-${i}`;
      const bx = 54;
      const by = 152 + i * 104;
      const bw = 1012;
      const bh = 88;
      const isHot = journeyHoverId === id || journeyActiveId === id;
      journeyHitBoxes.push({ id, x: bx, y: by, w: bw, h: bh });

      ctx.fillStyle = isHot ? 'rgba(240, 90, 40, 0.16)' : 'rgba(255, 255, 255, 0.04)';
      drawJourneyRoundedBox(ctx, bx, by, bw, bh, 14);
      ctx.fill();
      ctx.strokeStyle = isHot ? '#fb923c' : 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = isHot ? 3 : 1.5;
      drawJourneyRoundedBox(ctx, bx, by, bw, bh, 14);
      ctx.stroke();

      ctx.fillStyle = isHot ? '#fb923c' : '#f05a28';
      ctx.beginPath(); ctx.arc(bx + 32, by + 44, isHot ? 10 : 7, 0, Math.PI * 2); ctx.fill();

      const stage = e.stages?.[0]?.label ? ` · ${e.stages[0].label}` : '';
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 25px sans-serif';
      ctx.fillText(e.institution || e.program, bx + 60, by + 37);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '20px sans-serif';
      ctx.fillText(`${e.program}${e.detail ? ' · ' + e.detail : ''}${stage}`, bx + 60, by + 67);
    });

    // Highlightable education & core engineering focus chips (no redundant Room 3 project names)
    const chips = [
      'UIT · Software Eng.',
      'MIT · Business (LAP)',
      'Backend & APIs',
      'Real-Time Systems',
      'Computer Vision',
    ];
    let cx = 54;
    const cy = 376;
    ctx.font = 'bold 16px monospace';
    chips.forEach((label, idx) => {
      const id = `chip-${idx}`;
      const cw = ctx.measureText(label).width + 30;
      const ch = 42;
      const isHot = journeyHoverId === id || journeyActiveId === id;
      journeyHitBoxes.push({ id, x: cx, y: cy, w: cw, h: ch });

      ctx.fillStyle = isHot ? 'rgba(240, 90, 40, 0.28)' : 'rgba(255, 255, 255, 0.06)';
      drawJourneyRoundedBox(ctx, cx, cy, cw, ch, 21);
      ctx.fill();
      ctx.strokeStyle = isHot ? '#fb923c' : 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = isHot ? 2.5 : 1.5;
      drawJourneyRoundedBox(ctx, cx, cy, cw, ch, 21);
      ctx.stroke();

      ctx.fillStyle = isHot ? '#ffffff' : '#e2e8f0';
      ctx.fillText(label, cx + 15, cy + 27);
      cx += cw + 10;
    });

    // Bottom interactive buttons: Back to Room (when zoomed) + GitHub Profile
    if (inspectFocus) {
      const backHot = journeyHoverId === 'back';
      journeyHitBoxes.push({ id: 'back', x: 54, y: 458, w: 220, h: 46 });
      ctx.fillStyle = backHot ? 'rgba(240, 90, 40, 0.25)' : 'rgba(255, 255, 255, 0.08)';
      drawJourneyRoundedBox(ctx, 54, 458, 220, 46, 23);
      ctx.fill();
      ctx.strokeStyle = backHot ? '#fb923c' : 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2;
      drawJourneyRoundedBox(ctx, 54, 458, 220, 46, 23);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 17px monospace';
      ctx.fillText('← BACK TO ROOM', 82, 487);
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 17px monospace';
      ctx.fillText('HOVER OR CLICK ANY ITEM TO ZOOM & HIGHLIGHT ↗', 54, 487);
    }

    const ghHot = journeyHoverId === 'github';
    journeyHitBoxes.push({ id: 'github', x: 826, y: 458, w: 240, h: 46 });
    ctx.fillStyle = ghHot ? '#fb923c' : '#f05a28';
    drawJourneyRoundedBox(ctx, 826, 458, 240, 46, 23);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('GITHUB PROFILE ↗', 856, 487);

    journeyTex.needsUpdate = true;
  }
  updateJourneyBoard(null);

  const journeyFrame = rBox(5.95, 2.52, 0.16, 0.1, titaniumMat);
  journeyFrame.position.set(0, 2.75, -1.55);
  journeyFrame.userData.openJourney = true;
  stackZone.add(journeyFrame);
  const journeyScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(5.68, 2.28),
    new THREE.MeshBasicMaterial({ map: journeyTex })
  );
  journeyScreen.position.set(0, 2.75, -1.46);
  journeyScreen.userData.openJourney = true;
  stackZone.add(journeyScreen);
  hoverables.push(journeyFrame, journeyScreen);
  for (const px of [-2.15, 2.15]) {
    const post = rBox(0.14, 1.55, 0.14, 0.03, woodMat);
    post.position.set(px, 0.85, -1.55);
    stackZone.add(post);
  }

  // Unified Modular Dark-Titanium Tech Stack Console (replaces trophy stands)
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(0, 0.08, 1.35);
  stackZone.add(consoleGroup);

  // Two sleek brushed-titanium A-frame console legs + walnut crossbar
  for (const lx of [-2.25, 2.25]) {
    const leg = rBox(0.14, 0.68, 1.35, 0.03, titaniumMat, true, true);
    leg.position.set(lx, 0.34, 0);
    consoleGroup.add(leg);
  }
  const consoleBeam = rBox(4.75, 0.12, 0.35, 0.02, woodMat);
  consoleBeam.position.set(0, 0.24, 0);
  consoleGroup.add(consoleBeam);

  // Sloped matte-titanium control deck with walnut side rails
  const deckGroup = new THREE.Group();
  deckGroup.position.set(0, 0.68, 0);
  deckGroup.rotation.x = 0.28;
  consoleGroup.add(deckGroup);

  const deckBody = rBox(5.5, 0.12, 1.72, 0.03, titaniumMat, true, true);
  deckGroup.add(deckBody);
  for (const rx of [-2.78, 2.78]) {
    const rail = rBox(0.08, 0.15, 1.76, 0.02, woodMat);
    rail.position.set(rx, 0.01, 0);
    deckGroup.add(rail);
  }
  const deckLed = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.025, 0.025),
    new THREE.MeshBasicMaterial({ color: 0xfb923c })
  );
  deckLed.position.set(0, 0.04, 0.86);
  deckGroup.add(deckLed);

  function makeStackPlaqueTex(item) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 280;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0f1420';
    ctx.fillRect(0, 0, 512, 280);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 264);

    // Top color accent bar
    ctx.fillStyle = item.color || '#f05a28';
    ctx.fillRect(24, 24, 108, 10);

    ctx.fillStyle = '#fb923c';
    ctx.font = '700 22px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(item.label, 24, 72);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 44px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.fillText(item.name, 24, 144);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 21px "Plus Jakarta Sans", Inter, sans-serif';
    ctx.fillText((item.role || 'Core Stack').toUpperCase(), 24, 200);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 17px monospace';
    ctx.fillText('CLICK TO ZOOM ↗', 24, 244);

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }

  const stackPlinths = STACK_ITEMS.map((item, idx) => {
    const row = idx < 5 ? 0 : 1;
    const col = row === 0 ? idx : idx - 5;
    const colsInRow = row === 0 ? 5 : 4;
    const hx = (col - (colsInRow - 1) / 2) * 1.02;
    const hz = row === 0 ? -0.38 : 0.38;

    const modGroup = new THREE.Group();
    modGroup.position.set(hx, 0.085, hz);

    const pFrame = rBox(0.92, 0.04, 0.54, 0.015, new THREE.MeshStandardMaterial({ color: 0x1b202b, roughness: 0.35, metalness: 0.6 }));
    pFrame.userData.stackItem = item;
    modGroup.add(pFrame);

    const pMat = new THREE.MeshBasicMaterial({ map: makeStackPlaqueTex(item) });
    const pFace = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.48), pMat);
    pFace.rotation.x = -Math.PI / 2;
    pFace.position.y = 0.023;
    pFace.userData.stackItem = item;
    modGroup.add(pFace);

    deckGroup.add(modGroup);
    hoverables.push(pFrame, pFace);
    return { item, group: modGroup, frame: pFrame, face: pFace };
  });

  // =========================================================================
  // ZONE 4: 3F PENTHOUSE ABOUT & CONTACT (1.6, 9.09, -2.6)
  // =========================================================================
  const contactZone = new THREE.Group();
  contactZone.position.set(1.6, 9.09, -2.6);
  contactZone.rotation.y = -0.14;
  contactZone.scale.setScalar(0.78);
  scene.add(contactZone);
  addContactShadow(contactZone, 6.4, 5.2, 0.006);

  // Seamless Architectural Oak Parquet Floor across 3F Penthouse Bay + Layered Rug
  const contactFloorInlay = rBox(14.6, 0.018, 9.6, 0.04, new THREE.MeshStandardMaterial({ map: oakTex, color: 0xdfd4c2, roughness: 0.74 }), false, true);
  contactFloorInlay.position.set(-0.55, 0.01, 0.55);
  contactZone.add(contactFloorInlay);

  const contactRugBase = rBox(6.9, 0.022, 4.7, 0.08, new THREE.MeshStandardMaterial({ color: 0x22262f, roughness: 0.94 }), false, true);
  contactRugBase.position.set(0, 0.022, 0.4);
  contactZone.add(contactRugBase);
  const contactRug = rBox(6.3, 0.026, 4.1, 0.06, new THREE.MeshStandardMaterial({ color: 0x4e4843, roughness: 0.95 }), false, true);
  contactRug.position.set(0, 0.025, 0.4);
  contactZone.add(contactRug);

  const studyWall = rBox(7.2, 3.6, 0.16, 0.05, new THREE.MeshStandardMaterial({ color: 0x232730, roughness: 0.76 }), true, true);
  studyWall.position.set(0, 1.82, -1.55);
  contactZone.add(studyWall);
  const contactBaseboard = rBox(11.4, 0.14, 0.08, 0.01, titaniumMat, false, true);
  contactBaseboard.position.set(-0.6, 0.08, -1.52);
  contactZone.add(contactBaseboard);
  // Vertical Oak Acoustic Slats flanking the Penthouse Study Wall
  for (let i = -18; i <= 18; i++) {
    if (Math.abs(i) < 12) continue;
    const wSlat = rBox(0.08, 3.32, 0.06, 0.012, woodMat, true, true);
    wSlat.position.set(i * 0.24, 1.8, -1.52);
    contactZone.add(wSlat);
  }
  for (const sx of [-1.72, 1.72]) {
    const cSconce = rBox(0.1, 1.05, 0.06, 0.015, goldMat);
    cSconce.position.set(sx, 2.15, -1.44);
    contactZone.add(cSconce);
    const cSconceBar = rBox(0.045, 0.9, 0.035, 0.01, new THREE.MeshBasicMaterial({ color: 0xffe4b5 }));
    cSconceBar.position.set(sx, 2.15, -1.41);
    contactZone.add(cSconceBar);
  }

  // Full Penthouse Interior Ceiling + Overhead Soffit, Linear Cove & Matte-Black Track Spotlights
  const warmPlasterMat = new THREE.MeshStandardMaterial({ color: 0xc8bca8, roughness: 0.86 });
  const cCeiling = rBox(14.2, 0.18, 10.4, 0.04, warmPlasterMat, false, true);
  cCeiling.position.set(-1.4, 3.76, 1.2);
  contactZone.add(cCeiling);
  const cBackHeader = rBox(11.6, 3.85, 0.16, 0.04, new THREE.MeshStandardMaterial({ color: 0x232730, roughness: 0.78 }), false, true);
  cBackHeader.position.set(-0.6, 1.92, -1.68);
  contactZone.add(cBackHeader);
  const cSoffit = rBox(7.4, 0.14, 2.2, 0.04, warmPlasterMat, false, true);
  cSoffit.position.set(0, 3.62, -0.65);
  contactZone.add(cSoffit);
  const cSoffitCove = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.03, 0.06), new THREE.MeshBasicMaterial({ color: 0xffd79b }));
  cSoffitCove.position.set(0, 3.55, 0.42);
  contactZone.add(cSoffitCove);
  const cTrack = rBox(4.8, 0.05, 0.06, 0.01, titaniumMat);
  cTrack.position.set(0, 3.58, -0.15);
  contactZone.add(cTrack);
  for (const lx of [-1.6, 0, 1.6]) {
    const cSpot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.16, 14), titaniumMat);
    cSpot.position.set(lx, 3.48, -0.15);
    cSpot.rotation.x = 0.48;
    contactZone.add(cSpot);
  }
  // Minimalist Architectural Brass-Ring Chandelier over Lounge Center
  const cPendRod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 10), titaniumMat);
  cPendRod.position.set(0, 3.44, 0.85);
  contactZone.add(cPendRod);
  const cPendRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.022, 12, 36), goldMat);
  cPendRing.rotation.x = Math.PI / 2;
  cPendRing.position.set(0, 3.16, 0.85);
  contactZone.add(cPendRing);
  const cPendGlow = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.012, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffe2b0 }));
  cPendGlow.rotation.x = Math.PI / 2;
  cPendGlow.position.set(0, 3.145, 0.85);
  contactZone.add(cPendGlow);

  // Flanking Built-In Illuminated Oak Bookcases with Curated Books, Orb Lamp & Brass Sculptures
  const cOrbMat = new THREE.MeshStandardMaterial({ color: 0xfff3dc, emissive: 0xffd296, emissiveIntensity: 0.72, roughness: 0.25 });
  for (const bx of [-2.55, 2.55]) {
    const caseFrame = rBox(1.38, 2.95, 0.22, 0.04, new THREE.MeshStandardMaterial({ color: 0x1b1e25, roughness: 0.8 }), true, true);
    caseFrame.position.set(bx, 1.48, -1.36);
    contactZone.add(caseFrame);
    for (let s = 0; s < 4; s++) {
      const sy = 0.55 + s * 0.68;
      const shelf = rBox(1.26, 0.055, 0.34, 0.01, woodMat);
      shelf.position.set(bx, sy, -1.18);
      contactZone.add(shelf);
      const shelfLed = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.025, 0.035), new THREE.MeshBasicMaterial({ color: 0xffc878 }));
      shelfLed.position.set(bx, sy + 0.032, -1.26);
      contactZone.add(shelfLed);

      // Varied slim book cluster on left/right alternating shelves
      const bookX = s % 2 === 0 ? bx - 0.32 : bx + 0.24;
      [titaniumMat, orangeMat, creamMat].forEach((bm, bi) => {
        const bh = 0.24 + ((bi + s) % 3) * 0.045;
        const bk = rBox(0.055, bh, 0.18, 0.008, bm);
        bk.position.set(bookX + bi * 0.075, sy + bh / 2 + 0.028, -1.12);
        contactZone.add(bk);
      });

      // Curated decor object opposite the books
      const decX = s % 2 === 0 ? bx + 0.28 : bx - 0.28;
      if (s === 2 && bx < 0) {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), cOrbMat);
        orb.position.set(decX, sy + 0.14, -1.12);
        contactZone.add(orb);
      } else if (s === 2 && bx > 0) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 12, 24), goldMat);
        ring.position.set(decX, sy + 0.15, -1.12);
        contactZone.add(ring);
      } else if (s === 1) {
        const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.22, 16), s === 1 && bx > 0 ? orangeMat : creamMat);
        vase.position.set(decX, sy + 0.138, -1.12);
        contactZone.add(vase);
      }
    }
  }

  // Round Oak Penthouse Coffee Table (CC0 Poly Haven coffee_table_round_01) + Coffee Mug
  const coffeeFallback = new THREE.Group();
  contactZone.add(coffeeFallback);
  const coffeeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 28), woodMat);
  coffeeTop.position.set(-0.95, 0.46, 0.95);
  coffeeTop.castShadow = true;
  coffeeFallback.add(coffeeTop);
  mountModel('./models/coffee_table_round_01/coffee_table_round_01_1k.gltf', contactZone, {
    pos: [-0.95, 0.02, 0.95],
    rotY: 0.25,
    targetSize: 0.46,
    axis: 'y',
    fallback: coffeeFallback,
  });
  const cMug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 14), orangeMat);
  cMug.position.set(-0.85, 0.54, 0.92);
  contactZone.add(cMug);
  const cCoaster = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.012, 16), goldMat);
  cCoaster.position.set(-0.85, 0.485, 0.92);
  contactZone.add(cCoaster);
  const cTableBook = rBox(0.32, 0.032, 0.24, 0.008, new THREE.MeshStandardMaterial({ color: 0x3a3f4a, roughness: 0.72 }));
  cTableBook.position.set(-1.12, 0.495, 1.04);
  cTableBook.rotation.y = 0.28;
  contactZone.add(cTableBook);
  const cTableTray = rBox(0.22, 0.016, 0.12, 0.006, titaniumMat);
  cTableTray.position.set(-0.92, 0.488, 1.16);
  cTableTray.rotation.y = -0.18;
  contactZone.add(cTableTray);

  // Brass & Warm Linen Floor Lamp beside Lounge Armchair
  const fLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.05, 20), titaniumMat);
  fLampBase.position.set(-2.75, 0.025, 0.25);
  contactZone.add(fLampBase);
  const fLampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.95, 10), goldMat);
  fLampPole.position.set(-2.75, 1.0, 0.25);
  contactZone.add(fLampPole);
  const fLampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.36, 24), new THREE.MeshStandardMaterial({ color: 0xcbb99f, roughness: 0.78 }));
  fLampShade.position.set(-2.58, 1.98, 0.32);
  contactZone.add(fLampShade);
  const fLampGlow = new THREE.PointLight(0xffcf88, 5, 6);
  fLampGlow.position.set(-2.58, 1.85, 0.32);
  contactZone.add(fLampGlow);

  // Penthouse Botanical Indoor Plant on Right Wing (CC0 Poly Haven potted_plant_01)
  const pentFallback = new THREE.Group();
  contactZone.add(pentFallback);
  const pentPot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.52, 18), creamMat);
  pentPot.position.set(3.25, 0.26, 0.95);
  pentFallback.add(pentPot);
  mountModel('./models/potted_plant_01/potted_plant_01_1k.gltf', contactZone, {
    pos: [3.25, 0.02, 0.95],
    rotY: 0.85,
    targetSize: 1.56,
    axis: 'y',
    fallback: pentFallback,
  });

  const credenza = rBox(3.1, 0.78, 0.92, 0.09, woodMat);
  credenza.position.set(0, 0.39, -0.75);
  contactZone.add(credenza);
  for (const lx of [-1.25, 1.25]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.24, 14), titaniumMat);
    leg.position.set(lx, 0.12, -0.75);
    contactZone.add(leg);
  }
  // Credenza accents: stacked art books on left + brushed-brass desk lamp & nameplate
  const credBook1 = rBox(0.38, 0.045, 0.26, 0.01, titaniumMat);
  credBook1.position.set(-1.05, 0.805, -0.62);
  credBook1.rotation.y = 0.15;
  contactZone.add(credBook1);
  const credBook2 = rBox(0.32, 0.038, 0.22, 0.01, creamMat);
  credBook2.position.set(-1.04, 0.846, -0.62);
  credBook2.rotation.y = 0.06;
  contactZone.add(credBook2);
  const credNameplate = rBox(0.76, 0.12, 0.14, 0.02, goldMat);
  credNameplate.position.set(0, 0.84, -0.58);
  credNameplate.rotation.x = -0.25;
  contactZone.add(credNameplate);
  const credSculpt = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 12, 24), goldMat);
  credSculpt.position.set(1.08, 0.91, -0.62);
  credSculpt.rotation.y = -0.3;
  contactZone.add(credSculpt);
  // Warm Brass Dome Desk Lamp on Credenza Right-Center
  const credLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.03, 18), titaniumMat);
  credLampBase.position.set(0.72, 0.795, -0.66);
  contactZone.add(credLampBase);
  const credLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 10), goldMat);
  credLampStem.position.set(0.72, 0.94, -0.66);
  contactZone.add(credLampStem);
  const credLampDome = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.12, 20), goldMat);
  credLampDome.position.set(0.72, 1.09, -0.66);
  contactZone.add(credLampDome);
  const credLampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffdfaa }));
  credLampBulb.position.set(0.72, 1.03, -0.66);
  contactZone.add(credLampBulb);
  // Small Ceramic Vessel on Credenza Left-Center
  const credVase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 0.18, 16), creamMat);
  credVase.position.set(-0.68, 0.87, -0.64);
  contactZone.add(credVase);

  // Lounge Armchair (CC0 Poly Haven ArmChair_01) & Warm Floor Lamp
  const loungeChair = new THREE.Group();
  loungeChair.position.set(-2.05, 0, 0.65);
  loungeChair.rotation.y = 0.55;
  contactZone.add(loungeChair);
  const lcSeat = rBox(0.78, 0.24, 0.74, 0.1, creamMat);
  lcSeat.position.y = 0.28;
  loungeChair.add(lcSeat);
  mountModel('./models/ArmChair_01/ArmChair_01_1k.gltf', contactZone, {
    pos: [-2.05, 0.02, 0.65],
    rotY: 0.55,
    targetSize: 0.96,
    axis: 'y',
    fallback: loungeChair,
  });

  // Right-Wing Penthouse Lounge Sofa (CC0 Poly Haven Sofa_01) + Travertine Side Table
  const sofaFallback = new THREE.Group();
  sofaFallback.position.set(1.75, 0, 1.15);
  sofaFallback.rotation.y = -0.58;
  contactZone.add(sofaFallback);
  const sfBase = rBox(1.85, 0.28, 0.84, 0.08, creamMat);
  sfBase.position.y = 0.22;
  sofaFallback.add(sfBase);
  mountModel('./models/Sofa_01/Sofa_01_1k.gltf', contactZone, {
    pos: [1.75, 0.02, 1.15],
    rotY: -0.58,
    targetSize: 1.95,
    axis: 'x',
    fallback: sofaFallback,
  });
  const rSideTableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 22), woodMat);
  rSideTableTop.position.set(0.62, 0.48, 1.55);
  rSideTableTop.castShadow = true;
  contactZone.add(rSideTableTop);
  const rSideTablePed = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.46, 18), titaniumMat);
  rSideTablePed.position.set(0.62, 0.24, 1.55);
  contactZone.add(rSideTablePed);
  const rSideSculpt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.16, 14), orangeMat);
  rSideSculpt.position.set(0.62, 0.58, 1.55);
  contactZone.add(rSideSculpt);

  const contactCanvas = document.createElement('canvas');
  contactCanvas.width = 1920;
  contactCanvas.height = 1080;
  const contactTex = new THREE.CanvasTexture(contactCanvas);
  contactTex.colorSpace = THREE.SRGBColorSpace;
  contactTex.minFilter = THREE.LinearMipmapNearestFilter;
  contactTex.anisotropy = maxAniso;
  let lastProfileRef = null;
  let contactHoverId = null;
  let contactHitBoxes = [];

  function updateContactBoard(profileData) {
    if (profileData !== undefined) lastProfileRef = profileData;
    const pData = lastProfileRef;
    const ctx = contactCanvas.getContext('2d');
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    // Warm architectural ivory/parchment gallery plaque (distinct from Room 4's dark TV)
    const bgGrad = ctx.createLinearGradient(0, 0, 960, 540);
    bgGrad.addColorStop(0, '#faf6ee');
    bgGrad.addColorStop(1, '#f2eadc');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 960, 540);

    ctx.strokeStyle = 'rgba(23, 22, 26, 0.06)';
    ctx.lineWidth = 1.5;
    for (let gx = 48; gx < 940; gx += 56) {
      ctx.beginPath(); ctx.moveTo(gx, 16); ctx.lineTo(gx, 524); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(214, 160, 59, 0.48)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 924, 504);

    ctx.fillStyle = 'rgba(240, 90, 40, 0.12)';
    drawJourneyRoundedBox(ctx, 54, 42, 430, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#d94818';
    ctx.font = 'bold 17px monospace';
    const timeStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: pData?.timeZone || 'Asia/Yangon',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(new Date());
    ctx.fillText(`05 · DIRECT CONTACT · YANGON (${timeStr})`, 70, 65);

    ctx.fillStyle = 'rgba(22, 163, 74, 0.14)';
    drawJourneyRoundedBox(ctx, 718, 42, 188, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#15803d';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('● OPEN TO WORK', 736, 65);

    ctx.fillStyle = '#151822';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('Good work starts with a conversation.', 54, 126);

    ctx.fillStyle = '#474c59';
    ctx.font = '20px sans-serif';
    const bio = pData?.focus || 'Available for software engineering, backend/API, and AI systems collaborations.';
    let bLine = '';
    let by = 172;
    for (const w of bio.split(' ')) {
      if (ctx.measureText(bLine + w).width > 840) {
        ctx.fillText(bLine.trim(), 54, by);
        by += 28;
        bLine = '';
      }
      bLine += w + ' ';
    }
    if (bLine.trim()) ctx.fillText(bLine.trim(), 54, by);

    contactHitBoxes = [];
    const emails = pData?.emails || ['Atsuyukitetsuo71@gmail.com', 'zawlwinhtoo5@icloud.com'];
    emails.slice(0, 2).forEach((em, i) => {
      const id = `email-${i}`;
      const bx = 54 + i * 432;
      const byCard = 248;
      const bw = 416;
      const bh = 66;
      const isHot = contactHoverId === id;
      contactHitBoxes.push({ id, url: `mailto:${em}`, x: bx, y: byCard, w: bw, h: bh });
      ctx.fillStyle = isHot ? 'rgba(240, 90, 40, 0.12)' : 'rgba(255, 255, 255, 0.72)';
      drawJourneyRoundedBox(ctx, bx, byCard, bw, bh, 14);
      ctx.fill();
      ctx.strokeStyle = isHot ? '#f05a28' : 'rgba(23, 22, 26, 0.14)';
      ctx.lineWidth = isHot ? 2.5 : 1.5;
      drawJourneyRoundedBox(ctx, bx, byCard, bw, bh, 14);
      ctx.stroke();
      ctx.fillStyle = '#d94818';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(i === 0 ? 'PRIMARY EMAIL ↗' : 'ICLOUD EMAIL ↗', bx + 20, byCard + 24);
      ctx.fillStyle = '#151822';
      ctx.font = 'bold 19px monospace';
      ctx.fillText(em, bx + 20, byCard + 50);
    });

    // Interactive social link pills
    const socials = [
      { id: 'soc-li', label: 'LinkedIn ↗', url: 'https://www.linkedin.com/in/zaw-lwin-htoo-713865250' },
      { id: 'soc-gh', label: 'GitHub ↗', url: 'https://github.com/ZawLwinHtoo' },
      { id: 'soc-ig', label: 'Instagram ↗', url: 'https://www.instagram.com/zl_shit_h/' },
      { id: 'soc-fb', label: 'Facebook ↗', url: 'https://www.facebook.com/share/1FaQ9L2ULC/?mibextid=wwXIfr' },
    ];
    let sx = 54;
    const sy = 346;
    ctx.font = 'bold 17px monospace';
    socials.forEach((s) => {
      const sw = ctx.measureText(s.label).width + 36;
      const sh = 44;
      const isHot = contactHoverId === s.id;
      contactHitBoxes.push({ id: s.id, url: s.url, x: sx, y: sy, w: sw, h: sh });
      ctx.fillStyle = isHot ? '#f05a28' : 'rgba(255, 255, 255, 0.8)';
      drawJourneyRoundedBox(ctx, sx, sy, sw, sh, 22);
      ctx.fill();
      ctx.strokeStyle = isHot ? '#f05a28' : 'rgba(23, 22, 26, 0.18)';
      ctx.lineWidth = isHot ? 2.5 : 1.5;
      drawJourneyRoundedBox(ctx, sx, sy, sw, sh, 22);
      ctx.stroke();
      ctx.fillStyle = isHot ? '#ffffff' : '#151822';
      ctx.fillText(s.label, sx + 18, sy + 28);
      sx += sw + 14;
    });

    if (inspectFocus) {
      const backHot = contactHoverId === 'back';
      contactHitBoxes.push({ id: 'back', x: 54, y: 444, w: 220, h: 44 });
      ctx.fillStyle = backHot ? '#151822' : 'rgba(23, 22, 26, 0.08)';
      drawJourneyRoundedBox(ctx, 54, 444, 220, 44, 22);
      ctx.fill();
      ctx.strokeStyle = backHot ? '#151822' : 'rgba(23, 22, 26, 0.25)';
      ctx.lineWidth = 2;
      drawJourneyRoundedBox(ctx, 54, 444, 220, 44, 22);
      ctx.stroke();
      ctx.fillStyle = backHot ? '#ffffff' : '#151822';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('← BACK TO ROOM', 82, 472);
    } else {
      ctx.fillStyle = '#d94818';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('CLICK WALL PLAQUE TO ZOOM IN & MESSAGE ↗', 54, 472);
    }
    contactTex.needsUpdate = true;
  }
  updateContactBoard(null);
  setInterval(() => updateContactBoard(lastProfileRef), 30000);

  // Wall-mounted Brushed-Brass Architectural Gallery Plaque (replaces TV stand)
  const cFrame = rBox(3.32, 1.9, 0.1, 0.04, goldMat);
  cFrame.position.set(0, 2.22, -1.42);
  cFrame.userData.openContact = true;
  contactZone.add(cFrame);
  const cScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.16, 1.76), new THREE.MeshBasicMaterial({ map: contactTex }));
  cScreen.position.set(0, 2.22, -1.36);
  cScreen.userData.openContact = true;
  contactZone.add(cScreen);
  hoverables.push(cFrame, cScreen);

  // =========================================================================
  // PERMANENT UNIFIED 3-STORY CANTILEVERED MODERN ARCHITECTURAL VILLA
  // =========================================================================
  const houseGroup = new THREE.Group();
  houseGroup.position.set(0, 0, 0);
  scene.add(houseGroup);

  function makeSlateTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#383d47';
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 16) {
      const shade = 48 + ((y * 7) % 18);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 12})`;
      ctx.fillRect(0, y, 512, 13);
      ctx.fillStyle = 'rgba(18, 20, 26, 0.55)';
      ctx.fillRect(0, y + 13, 512, 3);
      ctx.fillStyle = 'rgba(18, 20, 26, 0.32)';
      const offset = (y / 16) % 2 === 0 ? 80 : 210;
      for (let x = offset; x < 512; x += 256) ctx.fillRect(x, y, 3, 14);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 3);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const slateTex = makeSlateTex();
  const roofSlateMat = new THREE.MeshStandardMaterial({ map: slateTex, roughness: 0.72, transparent: true, opacity: 0 });
  const solidSlateMat = new THREE.MeshStandardMaterial({ map: slateTex, roughness: 0.74 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xf4f1eb, roughness: 0.76, transparent: true, opacity: 0 });
  const roofTrimMat = new THREE.MeshStandardMaterial({ color: 0x9c724b, roughness: 0.54, transparent: true, opacity: 0 });
  const roofPlasterMat = new THREE.MeshStandardMaterial({ color: 0xf4f1eb, roughness: 0.78, transparent: true, opacity: 0 });
  const roofDarkMat = new THREE.MeshStandardMaterial({ color: 0x1b1d23, roughness: 0.3, metalness: 0.65, transparent: true, opacity: 0 });
  const roofGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6eff6,
    roughness: 0.04,
    metalness: 0.24,
    clearcoat: 1,
    envMapIntensity: 1.85,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const roofGlowMat = new THREE.MeshBasicMaterial({ color: 0xffcd78, transparent: true, opacity: 0 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xf5f2ec, roughness: 0.78 });
  const terraceStepMat = new THREE.MeshStandardMaterial({ color: 0xded8ce, roughness: 0.84 });
  const deepFoliageMat = new THREE.MeshStandardMaterial({ color: 0x2f4933, roughness: 0.72 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.32, metalness: 0.68 });
  const balGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe9f4,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });

  // Ground Architectural Plinth, Cascading Front Stairs & Raised Planters
  const lawnPlinth = rBox(32.0, 0.16, 26.0, 0.5, new THREE.MeshStandardMaterial({ color: 0xe6e4de, roughness: 0.94 }), false, true);
  lawnPlinth.position.set(0, 0.08, 0.5);
  houseGroup.add(lawnPlinth);

  const terracePlinth = rBox(25.2, 0.22, 19.6, 0.12, terraceStepMat, true, true);
  terracePlinth.position.set(0.2, 0.22, 0.2);
  houseGroup.add(terracePlinth);

  // Cascading wide crisp white architectural terrace steps with crisp tread contrast
  for (let s = 0; s < 4; s++) {
    const stair = rBox(8.8, 0.12, 0.84, 0.03, s % 2 === 0 ? concreteMat : terraceStepMat, true, true);
    stair.position.set(1.6, 0.42 - s * 0.085, 7.5 + s * 0.76);
    houseGroup.add(stair);
  }

  // Raised White Architectural Concrete Planter Troughs + Feathered Alpha Botanical Foliage
  const gardenGroups = [];
  function addPlanterBed(px, py, pz, pw, pd, bushCount = 18, hideInRoom = false) {
    const bed = new THREE.Group();
    const wallH = 0.44;
    const trough = rBox(pw, wallH, pd, 0.04, concreteMat, true, true);
    trough.position.set(px, py + wallH * 0.5, pz);
    bed.add(trough);
    const soil = rBox(pw - 0.35, 0.08, pd - 0.35, 0.02, darkWoodMat, false, true);
    soil.position.set(px, py + wallH + 0.01, pz);
    bed.add(soil);
    const shrubSlots = Math.max(3, Math.round(Math.max(pw, pd) / 1.9));
    for (let i = 0; i < shrubSlots; i++) {
      const frac = shrubSlots === 1 ? 0 : i / (shrubSlots - 1) - 0.5;
      const sx = px + (pw >= pd ? frac * (pw - 1.35) : ((i % 2) - 0.5) * 0.28);
      const sz = pz + (pd > pw ? frac * (pd - 1.35) : ((i % 2) - 0.5) * 0.28);
      const useFern = i % 2 === 1;
      mountModel(useFern ? './models/fern_02/fern_02_1k.gltf' : './models/shrub_02/shrub_02_1k.gltf', bed, {
        pos: [sx, py + wallH + 0.03, sz],
        rotY: i * 1.35,
        targetSize: useFern ? 0.64 : 0.88 + (i % 2) * 0.14,
        axis: 'y',
      });
    }
    houseGroup.add(bed);
    if (hideInRoom) gardenGroups.push(bed);
  }
  addPlanterBed(-7.6, 0.24, 8.3, 7.6, 2.3, 18, true);
  addPlanterBed(9.5, 0.24, 8.0, 5.8, 2.9, 16, false);
  addPlanterBed(-12.05, 0.24, 2.6, 1.9, 9.0, 16, true);

  // Realistic Multi-Branch Architectural Olive / Cypress Tree Builder (Twisted Limbs + Layered Alpha Leaf Sprays)
  const treeSprigGeo = new THREE.PlaneGeometry(2.1, 1.85);
  function addNaturalTree(parent, x, y, z, sc, trunkM, spriteM) {
    const tg = new THREE.Group();
    tg.position.set(x, y, z);
    const rootBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * sc, 0.22 * sc, 1.65 * sc, 10), trunkM);
    rootBase.position.y = 0.82 * sc;
    rootBase.castShadow = true;
    tg.add(rootBase);
    const boughs = [[0.2, 0.36, 1.25], [2.3, 0.42, 1.2], [4.4, 0.34, 1.15]];
    for (const [ang, tilt, bLen] of boughs) {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * sc, 0.085 * sc, bLen * sc, 8), trunkM);
      br.position.set(Math.cos(ang) * 0.24 * sc, 1.78 * sc, Math.sin(ang) * 0.24 * sc);
      br.rotation.set(Math.sin(ang) * tilt, 0, -Math.cos(ang) * tilt);
      br.castShadow = true;
      tg.add(br);
    }
    const clusters = [
      [0, 2.85, 0, 1.15], [0.65, 2.48, 0.32, 0.88], [-0.62, 2.55, -0.34, 0.9],
      [0.24, 3.2, -0.5, 0.85], [-0.38, 3.05, 0.48, 0.85], [0.75, 2.85, -0.22, 0.78],
      [-0.75, 2.75, 0.14, 0.8], [0.04, 3.55, 0.06, 0.88],
    ];
    clusters.forEach(([cx, cy, cz, s], idx) => {
      for (const a of [idx * 0.8, idx * 0.8 + Math.PI * 0.5]) {
        const sp = new THREE.Mesh(treeSprigGeo, spriteM);
        sp.scale.setScalar(s * sc);
        sp.rotation.set(((idx % 3) - 1) * 0.22, a, ((idx % 2) - 0.5) * 0.15);
        sp.position.set(cx * sc, cy * sc, cz * sc);
        sp.castShadow = true;
        tg.add(sp);
      }
    });
    parent.add(tg);
    return tg;
  }

  // Natural Courtyard Trees flanking Left Wing & Back Right
  for (const [tx, tz, sc, hideInRoom] of [[-12.8, 2.8, 1.18, true], [13.2, -3.5, 1.15, false], [-13.0, -6.5, 1.1, true]]) {
    const tg = addNaturalTree(houseGroup, tx, 0.16, tz, sc, darkWoodMat, foliageSpriteMat);
    if (hideInRoom) gardenGroups.push(tg);
  }

  // Architectural structural slabs (bright white in Villa Overview, smoothly tinted to room floor in indoor rooms)
  const villaSlabMat = new THREE.MeshStandardMaterial({ map: concreteTex, color: 0xf5f2ec, roughness: 0.82 });

  // === FLOOR 1 SLAB & BACK WALL (y = 0.48) ===
  const floor1Slab = rBox(22.2, 0.26, 14.8, 0.08, villaSlabMat, true, true);
  floor1Slab.position.set(0.2, 0.35, -0.2);
  houseGroup.add(floor1Slab);

  const floor1Back = rBox(21.8, 4.0, 0.38, 0.04, concreteMat, true, true);
  floor1Back.position.set(0.2, 2.48, -7.4);
  houseGroup.add(floor1Back);

  // Permanent West Structural Slate Wing Pier + Architectural Oak Paneling & Baseboard + Concrete Sill
  const leftSlateRear = rBox(0.45, 9.1, 6.4, 0.04, solidSlateMat, true, true);
  leftSlateRear.position.set(-10.55, 4.9, -4.3);
  houseGroup.add(leftSlateRear);
  const westWallSkirting = rBox(0.06, 0.1, 6.4, 0.01, darkMetalMat, false, true);
  westWallSkirting.position.set(-10.31, 0.54, -4.3);
  houseGroup.add(westWallSkirting);
  for (let ws = 0; ws < 5; ws++) {
    const oakFin = rBox(0.05, 3.25, 0.1, 0.01, woodMat, false, true);
    oakFin.position.set(-10.3, 2.45, -3.5 + ws * 0.34);
    houseGroup.add(oakFin);
  }
  const westSconce = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.8, 0.04), new THREE.MeshBasicMaterial({ color: 0xffd7a3 }));
  westSconce.position.set(-10.3, 2.45, -1.9);
  houseGroup.add(westSconce);
  const westWindowSill1 = rBox(0.42, 0.88, 8.2, 0.02, concreteMat, true, true);
  westWindowSill1.position.set(-10.55, 0.92, 2.95);
  houseGroup.add(westWindowSill1);
  const westSillCap = rBox(0.48, 0.05, 8.2, 0.01, woodMat, false, true);
  westSillCap.position.set(-10.52, 1.38, 2.95);
  houseGroup.add(westSillCap);
  const westFrontCornerPier = rBox(0.62, 4.05, 0.85, 0.03, concreteMat, true, true);
  westFrontCornerPier.position.set(-10.55, 2.5, 6.72);
  houseGroup.add(westFrontCornerPier);
  const eastFrontPier1 = rBox(0.55, 4.05, 0.55, 0.03, concreteMat, true, true);
  eastFrontPier1.position.set(10.4, 2.5, 5.15);
  houseGroup.add(eastFrontPier1);
  const eastFrontPier2 = rBox(0.55, 4.18, 0.55, 0.03, concreteMat, true, true);
  eastFrontPier2.position.set(10.7, 6.76, 3.35);
  houseGroup.add(eastFrontPier2);
  const eastFrontPier3 = rBox(0.5, 3.55, 0.5, 0.03, concreteMat, true, true);
  eastFrontPier3.position.set(8.7, 10.82, 2.45);
  houseGroup.add(eastFrontPier3);

  // === FLOOR 2 CANTILEVERED ARCHITECTURAL SLAB & GLASS BALCONY TERRACE (y = 4.69) ===
  const floor2Slab = rBox(22.8, 0.46, 14.8, 0.08, villaSlabMat, true, true);
  floor2Slab.position.set(0.4, 4.46, -0.4);
  houseGroup.add(floor2Slab);

  const floor2Back = rBox(22.2, 4.18, 0.38, 0.04, concreteMat, true, true);
  floor2Back.position.set(0.3, 6.76, -7.4);
  houseGroup.add(floor2Back);

  // 2F Front-Right Open Cantilever Balcony Frameless Glass Guardrail + Lounge Chairs
  const balRailGlass = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.92, 0.05), balGlassMat);
  balRailGlass.position.set(4.3, 5.15, 6.85);
  houseGroup.add(balRailGlass);
  const balSideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.92, 3.2), balGlassMat);
  balSideGlass.position.set(11.68, 5.15, 5.25);
  houseGroup.add(balSideGlass);
  const balCap = rBox(14.9, 0.045, 0.08, 0.01, darkMetalMat);
  balCap.position.set(4.3, 5.63, 6.85);
  houseGroup.add(balCap);
  const balSideCap = rBox(0.08, 0.045, 3.25, 0.01, darkMetalMat);
  balSideCap.position.set(11.68, 5.63, 5.25);
  houseGroup.add(balSideCap);
  for (const bx of [-2.8, 0.1, 3.0, 5.9, 8.8, 11.65]) {
    const bPost = rBox(0.05, 0.96, 0.05, 0.01, darkMetalMat);
    bPost.position.set(bx, 5.17, 6.85);
    houseGroup.add(bPost);
  }

  // Balcony Outdoor Sofa (CC0 Poly Haven Sofa_01) & Round Oak Coffee Table
  mountModel('./models/Sofa_01/Sofa_01_1k.gltf', houseGroup, {
    pos: [6.4, 4.69, 5.1],
    rotY: 0.06,
    targetSize: 2.45,
    axis: 'x',
  });
  mountModel('./models/coffee_table_round_01/coffee_table_round_01_1k.gltf', houseGroup, {
    pos: [6.4, 4.69, 6.08],
    rotY: 0.4,
    targetSize: 0.42,
    axis: 'y',
  });

  // === FLOOR 3 CANTILEVERED PENTHOUSE SLAB & ROOF DECK (y = 9.09) ===
  const floor3Slab = rBox(20.4, 0.48, 12.6, 0.08, villaSlabMat, true, true);
  floor3Slab.position.set(1.2, 8.85, -1.2);
  houseGroup.add(floor3Slab);

  const floor3Back = rBox(18.6, 3.6, 0.36, 0.04, concreteMat, true, true);
  floor3Back.position.set(0.9, 10.85, -7.2);
  houseGroup.add(floor3Back);

  const p3BalGlass = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.82, 0.05), balGlassMat);
  p3BalGlass.position.set(4.5, 9.5, 4.95);
  houseGroup.add(p3BalGlass);
  const p3BalCap = rBox(13.7, 0.04, 0.08, 0.01, darkMetalMat);
  p3BalCap.position.set(4.5, 9.93, 4.95);
  houseGroup.add(p3BalCap);

  // =========================================================================
  // SMOOTH-DISSOLVING FRONT FACADE ENVELOPE (Solid in Overview; dissolves in rooms while side/back/divider walls stay)
  // =========================================================================
  const shellParts = [];
  const addShell = (mesh) => {
    houseGroup.add(mesh);
    shellParts.push(mesh);
    return mesh;
  };

  // Signature Front Textured Charcoal Slate Double-Height Feature Tower (from ref image!)
  const frontSlateTower = rBox(4.3, 9.15, 0.85, 0.04, roofSlateMat);
  frontSlateTower.position.set(-5.3, 4.92, 4.75);
  addShell(frontSlateTower);
  const towerRoofCap = rBox(4.6, 0.42, 7.6, 0.04, roofPlasterMat);
  towerRoofCap.position.set(-5.3, 9.5, 1.35);
  addShell(towerRoofCap);

  // Double-Height Left Atrium Tall Window Frame + Black Mullions (x: -10.3 .. -7.5)
  const atriumFrame = rBox(2.85, 8.8, 0.14, 0.02, roofGlassMat);
  atriumFrame.position.set(-8.9, 4.7, 4.55);
  addShell(atriumFrame);
  for (const ax of [-10.3, -8.9, -7.5]) {
    const am = rBox(0.11, 8.85, 0.22, 0.01, roofDarkMat);
    am.position.set(ax, 4.7, 4.55);
    addShell(am);
  }
  const atriumMidBar = rBox(2.9, 0.16, 0.24, 0.01, roofDarkMat);
  atriumMidBar.position.set(-8.9, 4.55, 4.55);
  addShell(atriumMidBar);

  // Helper to build Slim Thermally-Broken Steel & Reflective Glass Curtain Wall (Arch-Viz scale)
  function addCurtainWall(cx, cy, cz, w, h, panels, alongZ = false, permanent = false) {
    const addTarget = (m) => (permanent ? houseGroup.add(m) : addShell(m));
    const pane = new THREE.Mesh(
      alongZ ? new THREE.BoxGeometry(0.05, h, w) : new THREE.BoxGeometry(w, h, 0.05),
      permanent ? balGlassMat : roofGlassMat
    );
    pane.position.set(cx, cy, cz);
    addTarget(pane);
    const frameMat = permanent ? darkMetalMat : roofDarkMat;
    for (let i = 0; i <= panels; i++) {
      const t = (i / panels - 0.5) * w;
      const mul = rBox(
        alongZ ? 0.1 : 0.055,
        h + 0.04,
        alongZ ? 0.055 : 0.1,
        0.008,
        frameMat
      );
      mul.position.set(alongZ ? cx : cx + t, cy, alongZ ? cz + t : cz);
      addTarget(mul);
    }
    const header = rBox(alongZ ? 0.12 : w + 0.06, 0.08, alongZ ? w + 0.06 : 0.12, 0.008, frameMat);
    header.position.set(cx, cy + h * 0.5, cz);
    addTarget(header);
    const transom = rBox(alongZ ? 0.09 : w + 0.02, 0.045, alongZ ? w + 0.02 : 0.09, 0.005, frameMat);
    transom.position.set(cx, cy + h * 0.18, cz);
    addTarget(transom);
  }

  // Permanent West Wing Floor-to-Ceiling Panoramic Mullion Windows (encloses 01 Studio all the way to front pier & 04 Stack)
  addCurtainWall(-10.55, 2.8, 2.65, 7.6, 2.95, 4, true, true);
  addCurtainWall(-10.55, 6.72, 1.75, 5.7, 3.92, 3, true, true);

  // 1F Front (dissolving) & Right (permanent) Panoramic Black-Framed Glass Curtain Walls
  addCurtainWall(3.6, 2.38, 5.15, 13.6, 3.82, 6, false, false);
  addCurtainWall(10.4, 2.38, 0.4, 9.6, 3.82, 4, true, true);

  // 2F Cantilevered Gallery Front (dissolving) & Right (permanent) Curtain Glass
  addCurtainWall(3.8, 6.66, 3.35, 13.8, 3.92, 6, false, false);
  addCurtainWall(10.7, 6.66, -1.6, 9.8, 3.92, 4, true, true);

  // 3F Executive Penthouse Box Walls, Front (dissolving) & Right (permanent) Curtain Glass + Crown Roof
  addCurtainWall(2.6, 10.75, 2.45, 12.2, 3.35, 5, false, false);
  addCurtainWall(8.7, 10.75, -2.1, 9.1, 3.35, 4, true, true);

  const p3LeftWall = rBox(0.45, 3.45, 9.6, 0.04, concreteMat, true, true);
  p3LeftWall.position.set(-3.4, 10.78, -2.35);
  houseGroup.add(p3LeftWall);
  // 3F Penthouse Left Wall Charcoal Slate Panel, Timber Slat Cladding, Baseboard & Framed Diptych Art
  const p3LeftSlate = rBox(0.03, 3.36, 9.48, 0.01, new THREE.MeshStandardMaterial({ color: 0x262b35, roughness: 0.78 }), false, true);
  p3LeftSlate.position.set(-3.17, 10.76, -2.35);
  houseGroup.add(p3LeftSlate);
  const p3LeftBaseboard = rBox(0.06, 0.14, 9.4, 0.01, darkMetalMat, false, true);
  p3LeftBaseboard.position.set(-3.14, 9.16, -2.35);
  houseGroup.add(p3LeftBaseboard);
  for (let lz = -5.4; lz <= 1.2; lz += 0.34) {
    if (lz > -3.4 && lz < -0.6) continue;
    const lSlat = rBox(0.05, 3.18, 0.09, 0.01, woodMat, true, true);
    lSlat.position.set(-3.13, 10.76, lz);
    houseGroup.add(lSlat);
  }
  const p3ArtMat = new THREE.MeshStandardMaterial({ color: 0xcbbfa8, roughness: 0.82 });
  for (const az of [-2.6, -1.35]) {
    const artFrame = rBox(0.05, 1.38, 0.96, 0.015, darkMetalMat, true, true);
    artFrame.position.set(-3.13, 11.02, az);
    houseGroup.add(artFrame);
    const artMat = rBox(0.03, 1.22, 0.8, 0.01, p3ArtMat);
    artMat.position.set(-3.11, 11.02, az);
    houseGroup.add(artMat);
    const artAccent = rBox(0.02, 0.62, 0.44, 0.01, az < -2 ? orangeMat : titaniumMat);
    artAccent.position.set(-3.095, 11.06, az);
    houseGroup.add(artAccent);
    const picLight = rBox(0.14, 0.035, 0.46, 0.01, goldMat);
    picLight.position.set(-3.06, 11.78, az);
    houseGroup.add(picLight);
  }

  const crownRoofSlab = rBox(14.8, 0.48, 11.4, 0.06, roofPlasterMat);
  crownRoofSlab.position.set(2.4, 12.66, -2.1);
  addShell(crownRoofSlab);

  // Upper Modern Concrete Overhang Band capping Floor 2 right side (from ref image!)
  const f2RoofRim = rBox(14.8, 0.52, 8.8, 0.05, roofPlasterMat);
  f2RoofRim.position.set(4.5, 8.88, 1.4);
  addShell(f2RoofRim);

  // Modern Architectural Fascia Caps, Cedar Timber Soffits, Linear LED Overhangs & 3F Brise-Soleil Pergola
  const f2Fascia = rBox(22.95, 0.14, 14.95, 0.02, roofDarkMat);
  f2Fascia.position.set(0.4, 4.65, -0.4);
  addShell(f2Fascia);
  const f2Soffit = rBox(22.5, 0.06, 14.5, 0.02, roofTrimMat);
  f2Soffit.position.set(0.4, 4.21, -0.4);
  addShell(f2Soffit);
  const f2Led = new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.04, 0.08), roofGlowMat);
  f2Led.position.set(0.4, 4.19, 6.75);
  addShell(f2Led);

  const f3Fascia = rBox(20.55, 0.14, 12.75, 0.02, roofDarkMat);
  f3Fascia.position.set(1.2, 9.05, -1.2);
  addShell(f3Fascia);
  const f3Soffit = rBox(20.1, 0.06, 12.3, 0.02, roofTrimMat);
  f3Soffit.position.set(1.2, 8.6, -1.2);
  addShell(f3Soffit);
  const f3Led = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.04, 0.08), roofGlowMat);
  f3Led.position.set(1.2, 8.58, 4.88);
  addShell(f3Led);

  const crownFascia = rBox(14.95, 0.14, 11.55, 0.02, roofDarkMat);
  crownFascia.position.set(2.4, 12.86, -2.1);
  addShell(crownFascia);
  const crownSoffit = rBox(14.5, 0.06, 11.1, 0.02, roofTrimMat);
  crownSoffit.position.set(2.4, 12.4, -2.1);
  addShell(crownSoffit);

  // 3F Cantilevered Architectural Rooftop Brise-Soleil Pergola (extends over right penthouse terrace)
  const p3Beam = rBox(6.2, 0.14, 0.16, 0.02, roofDarkMat);
  p3Beam.position.set(6.8, 12.66, 4.85);
  addShell(p3Beam);
  for (let rx = 4.0; rx <= 9.6; rx += 0.7) {
    const rSlat = rBox(0.1, 0.12, 2.55, 0.015, roofTrimMat);
    rSlat.position.set(rx, 12.74, 3.65);
    addShell(rSlat);
  }

  // 1F Cantilevered Charcoal & Timber Entrance Canopy over Front Steps
  const entryCanopy = rBox(6.4, 0.18, 2.2, 0.03, roofDarkMat);
  entryCanopy.position.set(1.6, 4.18, 6.25);
  addShell(entryCanopy);
  const entryCanopyTimber = rBox(6.1, 0.05, 1.95, 0.01, roofTrimMat);
  entryCanopyTimber.position.set(1.6, 4.07, 6.25);
  addShell(entryCanopyTimber);
  const entryLed = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.04, 0.08), roofGlowMat);
  entryLed.position.set(1.6, 4.05, 7.15);
  addShell(entryLed);

  // Vertical Architectural Timber Brise-Soleil Louvers on East & Rear Facades
  for (let lz = -6.2; lz <= -2.2; lz += 0.55) {
    const eastFin = rBox(0.18, 3.9, 0.08, 0.015, woodMat);
    eastFin.position.set(11.65, 6.65, lz);
    houseGroup.add(eastFin);
  }
  for (let lx = 5.4; lx <= 10.4; lx += 0.62) {
    const rearFin = rBox(0.1, 3.9, 0.22, 0.015, woodMat);
    rearFin.position.set(lx, 6.65, -7.68);
    houseGroup.add(rearFin);
  }

  // 1F Architectural Pivot Entry Door (Oak + Matte-Charcoal Frame + Brushed-Brass Pull Bar)
  const entryDoorFrame = rBox(1.52, 3.35, 0.16, 0.02, roofDarkMat);
  entryDoorFrame.position.set(1.6, 2.1, 5.18);
  addShell(entryDoorFrame);
  const entryDoorLeaf = rBox(1.32, 3.2, 0.08, 0.015, roofTrimMat);
  entryDoorLeaf.position.set(1.6, 2.08, 5.2);
  addShell(entryDoorLeaf);
  const entryDoorPull = rBox(0.04, 1.35, 0.06, 0.01, goldMat);
  entryDoorPull.position.set(2.08, 1.95, 5.26);
  addShell(entryDoorPull);

  // Double-Height Left Atrium Minimalist Architectural Pendant Light
  const atriumRod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.35, 10), roofDarkMat);
  atriumRod.position.set(-8.9, 7.35, 3.4);
  addShell(atriumRod);
  const atriumRing = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.035, 12, 32), roofDarkMat);
  atriumRing.rotation.x = Math.PI / 2;
  atriumRing.position.set(-8.9, 6.18, 3.4);
  addShell(atriumRing);
  const atriumGlow = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.018, 8, 28), roofGlowMat);
  atriumGlow.rotation.x = Math.PI / 2;
  atriumGlow.position.set(-8.9, 6.16, 3.4);
  addShell(atriumGlow);

  // 2F Balcony Slim Architectural Planter & 3F Rooftop Terrace Lounge (under Brise-Soleil Pergola)
  addPlanterBed(-0.2, 4.69, 6.32, 4.2, 0.72, 6, true);
  for (const cx of [6.4, 8.6]) {
    const tSeat = rBox(0.82, 0.16, 0.86, 0.03, roofTrimMat, true, true);
    tSeat.position.set(cx, 9.42, 3.75);
    addShell(tSeat);
    const tBack = rBox(0.82, 0.56, 0.12, 0.03, roofDarkMat, true, true);
    tBack.position.set(cx, 9.72, 3.36);
    tBack.rotation.x = -0.18;
    addShell(tBack);
    const tPad = rBox(0.74, 0.08, 0.76, 0.02, roofPlasterMat);
    tPad.position.set(cx, 9.54, 3.78);
    addShell(tPad);
  }
  const tSideTable = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.42, 20), roofPlasterMat);
  tSideTable.position.set(7.5, 9.3, 3.85);
  addShell(tSideTable);

  // 360° Exterior Architectural Wall-Wash Sconces on Rear & Side Piers
  for (const [sx, sy, sz, rotY] of [
    [-10.5, 2.4, -7.58, 0],
    [10.5, 2.4, -7.58, 0],
    [-11.88, 2.4, -1.5, Math.PI / 2],
    [11.88, 2.4, 2.5, Math.PI / 2],
  ]) {
    const sBody = rBox(0.16, 0.44, 0.12, 0.02, darkMetalMat);
    sBody.position.set(sx, sy, sz);
    sBody.rotation.y = rotY;
    houseGroup.add(sBody);
    const sLens = rBox(0.12, 0.05, 0.1, 0.01, roofGlowMat);
    sLens.position.set(sx, sy - 0.22, sz);
    sLens.rotation.y = rotY;
    houseGroup.add(sLens);
  }

  // Warm Golden Sunset Interior Linear Soffit Strips + Interior Amber Wash Panes & Lights!
  const warmWashMat = new THREE.MeshBasicMaterial({ color: 0xffc66e, transparent: true, opacity: 0, side: THREE.DoubleSide });
  for (const [gx, gy, gz, gw, gd] of [
    [1.8, 4.18, 2.2, 13.0, 5.2],
    [-8.9, 8.48, 2.2, 2.5, 4.2],
    [3.8, 8.56, 0.2, 13.0, 5.4],
    [2.6, 12.36, -0.8, 11.4, 4.8],
  ]) {
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(gw, gd), warmWashMat);
    wash.rotation.x = Math.PI / 2;
    wash.position.set(gx, gy, gz);
    addShell(wash);
    const cove = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.06, 0.5), roofGlowMat);
    cove.position.set(gx, gy - 0.02, gz + 0.6);
    addShell(cove);
  }

  const villaGlow1 = new THREE.PointLight(0xffb558, 0, 22);
  villaGlow1.position.set(1.2, 3.4, 2.2);
  houseGroup.add(villaGlow1);
  const villaGlow2 = new THREE.PointLight(0xffba63, 0, 22);
  villaGlow2.position.set(2.8, 7.6, 0.5);
  houseGroup.add(villaGlow2);
  const villaGlow3 = new THREE.PointLight(0xffbe68, 0, 18);
  villaGlow3.position.set(2.2, 11.4, -1.2);
  houseGroup.add(villaGlow3);

  // Permanent Rear architectural black-framed glazing (encloses all 3 floors cleanly)
  addCurtainWall(2.8, 2.38, -7.65, 13.4, 3.7, 5, false, true);
  addCurtainWall(3.2, 6.66, -7.65, 13.6, 3.85, 5, false, true);
  addCurtainWall(2.2, 10.75, -7.45, 11.2, 3.25, 4, false, true);

  // Architectural Interior Partitions, Oak Slat Screens & Staircases separating Villa Rooms
  // 1) Ground Floor Divider (x = 0.55) between Studio & ASEAN Win (rear solid; front portal dissolves)
  const f1PartWall = rBox(0.32, 3.92, 5.4, 0.03, concreteMat, true, true);
  f1PartWall.position.set(0.55, 2.44, -4.4);
  houseGroup.add(f1PartWall);
  for (let s = 0; s < 6; s++) {
    const slat = rBox(0.1, 3.92, 0.22, 0.01, woodMat, true, true);
    slat.position.set(0.55, 2.44, -1.35 + s * 0.42);
    houseGroup.add(slat);
  }
  const f1DoorHeader = rBox(0.32, 1.05, 3.8, 0.02, roofPlasterMat);
  f1DoorHeader.position.set(0.55, 3.88, 2.9);
  addShell(f1DoorHeader);
  const f1PortalFrame = rBox(0.38, 2.85, 0.14, 0.01, darkMetalMat);
  f1PortalFrame.position.set(0.55, 1.9, 1.15);
  houseGroup.add(f1PortalFrame);
  // 1F -> 2F Floating Oak Staircase & Glass Balustrade
  for (let st = 0; st < 10; st++) {
    const tread = rBox(1.55, 0.12, 0.44, 0.02, woodMat, true, true);
    tread.position.set(-0.75, 0.72 + st * 0.39, -1.6 - st * 0.44);
    houseGroup.add(tread);
  }
  const stair1Rail = rBox(0.06, 1.15, 4.6, 0.01, balGlassMat);
  stair1Rail.position.set(0.05, 2.9, -3.6);
  stair1Rail.rotation.x = 0.72;
  houseGroup.add(stair1Rail);

  // 2) Second Floor Divider & Floating Staircase (x = -1.15) between Stack Loft & Projects Gallery
  const f2PartBack = rBox(0.32, 4.12, 3.8, 0.03, concreteMat, true, true);
  f2PartBack.position.set(-1.15, 6.75, -5.2);
  houseGroup.add(f2PartBack);
  const f2PartFront = rBox(0.32, 4.12, 2.8, 0.03, roofPlasterMat);
  f2PartFront.position.set(-1.15, 6.75, 1.75);
  addShell(f2PartFront);
  const f2ArchHeader = rBox(0.32, 1.12, 3.6, 0.02, concreteMat, true, true);
  f2ArchHeader.position.set(-1.15, 8.24, -1.45);
  houseGroup.add(f2ArchHeader);
  for (let sh = 0; sh < 3; sh++) {
    const shelf = rBox(0.55, 0.08, 2.5, 0.01, roofTrimMat);
    shelf.position.set(-1.15, 5.55 + sh * 0.9, 1.75);
    addShell(shelf);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 2.2), roofGlowMat);
    led.position.set(-1.15, 5.49 + sh * 0.9, 1.75);
    addShell(led);
  }
  // 2F -> 3F Floating Oak Staircase rising into Penthouse
  for (let st = 0; st < 10; st++) {
    const tread = rBox(1.45, 0.12, 0.42, 0.02, woodMat, true, true);
    tread.position.set(-2.35, 4.92 + st * 0.41, -2.2 - st * 0.42);
    houseGroup.add(tread);
  }

  // 3) Third Floor Executive Penthouse Divider & Credenza Bar (x = 5.05) + Stair Parapet
  const f3Divider = rBox(0.28, 3.32, 4.6, 0.03, concreteMat, true, true);
  f3Divider.position.set(5.05, 10.76, -4.6);
  houseGroup.add(f3Divider);
  for (let s = 0; s < 5; s++) {
    const fin = rBox(0.08, 3.32, 0.22, 0.01, woodMat, true, true);
    fin.position.set(5.05, 10.76, -2.0 + s * 0.44);
    houseGroup.add(fin);
  }
  const f3Bar = rBox(1.8, 0.88, 0.72, 0.04, woodMat, true, true);
  f3Bar.position.set(6.7, 9.54, -4.2);
  houseGroup.add(f3Bar);
  const f3StairRail = rBox(0.06, 0.92, 4.4, 0.01, balGlassMat);
  f3StairRail.position.set(-1.5, 9.56, -4.2);
  houseGroup.add(f3StairRail);

  // =========================================================================
  // 360° SURROUNDING ESTATE ENVIRONMENT (Pool, Driveway, EV Coupe, Hills & Hedges)
  // Smoothly fades into view around the Villa so spinning 360° reveals a full world!
  // =========================================================================
  const estateGroup = new THREE.Group();
  scene.add(estateGroup);

  const estGrassMat = new THREE.MeshStandardMaterial({ map: grassTex, color: 0xd8e4cc, roughness: 0.94, transparent: true, opacity: 0 });
  const estHillMat = new THREE.MeshStandardMaterial({ map: grassTex, color: 0xb7c9a8, roughness: 0.96, transparent: true, opacity: 0 });
  const estHillFarMat = new THREE.MeshStandardMaterial({ color: 0xb4c2ab, roughness: 0.98, transparent: true, opacity: 0 });
  const estDriveMat = new THREE.MeshStandardMaterial({ map: paverTex, color: 0xc2c5cc, roughness: 0.84, transparent: true, opacity: 0 });
  const estCopingMat = new THREE.MeshStandardMaterial({ color: 0x32363f, roughness: 0.56, transparent: true, opacity: 0 });
  const estPoolMat = new THREE.MeshPhysicalMaterial({
    color: 0x268ca6,
    roughness: 0.05,
    metalness: 0.18,
    clearcoat: 1,
    normalMap: waterNormalTex,
    normalScale: new THREE.Vector2(0.32, 0.32),
    transparent: true,
    opacity: 0,
  });
  const estHedgeMat = new THREE.MeshStandardMaterial({ color: 0x345238, roughness: 0.82, transparent: true, opacity: 0 });
  const estDeckMat = new THREE.MeshStandardMaterial({ map: oakTex, color: 0xc29870, roughness: 0.58, transparent: true, opacity: 0 });
  const estUmbrellaMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.65, transparent: true, opacity: 0 });
  const estCarMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c2028,
    roughness: 0.14,
    metalness: 0.78,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0,
  });
  const estCarGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0e131b,
    roughness: 0.04,
    metalness: 0.3,
    clearcoat: 1,
    transparent: true,
    opacity: 0,
  });
  const estLeafSpriteMat = new THREE.MeshStandardMaterial({
    map: foliageSpriteTex,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.78,
    transparent: true,
    opacity: 0,
  });
  const estCarTailMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0 });
  const estCarAlloyMat = new THREE.MeshStandardMaterial({ color: 0xc8cdd6, roughness: 0.18, metalness: 0.9, transparent: true, opacity: 0 });
  const estBollardGlow = new THREE.MeshBasicMaterial({ color: 0xffe299, transparent: true, opacity: 0 });
  const estPoolGlow = new THREE.MeshBasicMaterial({ color: 0x7ae5f5, transparent: true, opacity: 0 });

  const estateFadeMats = [
    [estGrassMat, 1],
    [estHillMat, 1],
    [estHillFarMat, 1],
    [estDriveMat, 1],
    [estCopingMat, 1],
    [estPoolMat, 0.9],
    [estHedgeMat, 1],
    [estDeckMat, 1],
    [estUmbrellaMat, 1],
    [estCarMat, 1],
    [estCarGlassMat, 0.94],
    [estLeafSpriteMat, 1],
    [estCarTailMat, 1],
    [estCarAlloyMat, 1],
    [estBollardGlow, 0.95],
    [estPoolGlow, 0.72],
  ];
  estateFadeMats.forEach(([mat, maxOp]) => {
    mat.opacity = maxOp;
    if (maxOp >= 0.99) {
      mat.transparent = false;
      mat.depthWrite = true;
    }
  });

  // Smooth vertex-displaced undulating botanical meadow & rolling distant ridges (flat inside 30m yard)
  // Distant Surrounding City Skyline (rear & flank arc at radius 52..88m — frames villa without blocking it)
  function makeCityFacadeTex() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#535d6e';
    ctx.fillRect(0, 0, 256, 512);
    for (let y = 10; y < 500; y += 16) {
      for (let x = 8; x < 246; x += 20) {
        const seed = (x * 19 + y * 37) % 11;
        ctx.fillStyle = seed < 2 ? '#ffe5a3' : seed < 4 ? '#9ec5f8' : '#323a48';
        ctx.fillRect(x, y, 12, 9);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  const cityFacadeTex = makeCityFacadeTex();
  const cityMat = new THREE.MeshStandardMaterial({
    map: cityFacadeTex,
    emissiveMap: cityFacadeTex,
    emissive: new THREE.Color(0xffdf9e),
    emissiveIntensity: 0.08,
    color: 0xb7c2d0,
    roughness: 0.72,
    metalness: 0.18,
  });
  const cityBeaconMat = new THREE.MeshBasicMaterial({ color: 0xff5a4a });
  const cityGroup = new THREE.Group();
  estateGroup.add(cityGroup);

  const cityRings = [
    // Back skyline arc (behind rolling hills, visible through villa windows and in Overview)
    [-58, -56, 9.5, 28, 9.5], [-42, -62, 11, 36, 10], [-25, -66, 8.5, 24, 8.5],
    [-10, -70, 12, 42, 11], [8, -68, 10, 33, 9.5], [24, -64, 11.5, 39, 10],
    [41, -60, 9.5, 29, 9], [58, -54, 10, 34, 10],
    // Secondary rear-flank towers (wide left/right horizon, clear of front z > 0 sightline)
    [-72, -34, 9, 25, 9], [-66, -14, 8.5, 21, 8.5], [-68, 8, 8, 17, 8],
    [70, -32, 9.5, 26, 9], [68, -12, 8.5, 20, 8.5], [70, 8, 8, 16, 8],
    [-48, -78, 10, 31, 10], [-20, -82, 11, 38, 11], [16, -80, 12, 44, 11], [48, -76, 10, 30, 10],
    // Front-horizon skyline across the boulevard (z > 64, clear of camera orbit)
    [-52, 66, 9.5, 28, 9.5], [-28, 72, 11, 34, 10], [0, 78, 11.5, 32, 10.5],
    [28, 70, 10.5, 35, 10], [52, 64, 9.5, 27, 9],
  ];
  cityRings.forEach(([cx, cz, cw, ch, cd], idx) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cd), cityMat);
    tower.position.set(cx, ch * 0.5 - 0.5, cz);
    cityGroup.add(tower);
    if (ch >= 28) {
      const crown = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.65, 3.2, cd * 0.65), cityMat);
      crown.position.set(cx, ch + 1.1, cz);
      cityGroup.add(crown);
      if (idx % 2 === 0) {
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), cityBeaconMat);
        beacon.position.set(cx, ch + 3.0, cz);
        cityGroup.add(beacon);
      }
    }
  });

  // Neighborhood boulevard road connecting driveway to the surrounding city
  const boulevard = rBox(160, 0.08, 6.4, 0.02, estDriveMat, false, true);
  boulevard.position.set(0, 0.04, 27.5);
  estateGroup.add(boulevard);
  for (let rx = -56; rx <= 56; rx += 7.5) {
    const dash = rBox(3.4, 0.02, 0.22, 0.01, estUmbrellaMat, false, false);
    dash.position.set(rx, 0.09, 27.5);
    estateGroup.add(dash);
  }
  for (let bx = -36; bx <= 36; bx += 14.4) {
    addNaturalTree(estateGroup, bx, 0.08, 32.6, 1.32, estCopingMat, estLeafSpriteMat);
    const sPole = rBox(0.14, 3.6, 0.14, 0.02, estCopingMat, true, false);
    sPole.position.set(bx + 5.5, 1.8, 23.6);
    estateGroup.add(sPole);
    const sArm = rBox(0.12, 0.1, 0.85, 0.02, estCopingMat, false, false);
    sArm.position.set(bx + 5.5, 3.55, 24.0);
    estateGroup.add(sArm);
    const sLamp = rBox(0.28, 0.12, 0.36, 0.02, estBollardGlow, false, false);
    sLamp.position.set(bx + 5.5, 3.48, 24.35);
    estateGroup.add(sLamp);
  }

  const terrainGeo = new THREE.PlaneGeometry(250, 250, 72, 72);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    const r = Math.hypot(vx, vz);
    if (r > 32) {
      const blend = Math.min(1, (r - 32) / 36);
      const ridge =
        (Math.sin(vx * 0.045 + 0.6) * Math.cos(vz * 0.042) * 0.5 + 0.5) * 6.8 +
        Math.sin(vx * 0.09 - vz * 0.07) * 1.4;
      posAttr.setY(i, Math.max(0.04, ridge * blend * blend));
    } else {
      posAttr.setY(i, 0.04);
    }
  }
  terrainGeo.computeVertexNormals();
  const meadow = new THREE.Mesh(terrainGeo, estGrassMat);
  meadow.receiveShadow = true;
  estateGroup.add(meadow);

  // Front-Right Infinity Reflecting Pool + Underwater Light + Sun Lounger Deck & Umbrella
  const poolFrame = rBox(10.6, 0.26, 5.4, 0.04, estCopingMat, true, true);
  poolFrame.position.set(8.8, 0.2, 13.4);
  estateGroup.add(poolFrame);

  const poolWater = rBox(9.8, 0.06, 4.6, 0.02, estPoolMat, false, true);
  poolWater.position.set(8.8, 0.34, 13.4);
  estateGroup.add(poolWater);

  const poolCove = rBox(9.4, 0.04, 0.18, 0.01, estPoolGlow, false, false);
  poolCove.position.set(8.8, 0.31, 11.2);
  estateGroup.add(poolCove);

  // Poolside timber sun deck with 2 loungers & Architectural Slatted Timber Pergola
  const poolDeck = rBox(7.2, 0.18, 8.8, 0.06, estDeckMat, true, true);
  poolDeck.position.set(17.8, 0.18, 10.6);
  estateGroup.add(poolDeck);

  for (const lx of [16.6, 18.8]) {
    const lFrame = rBox(0.9, 0.16, 2.25, 0.04, estDeckMat, true, true);
    lFrame.position.set(lx, 0.36, 10.8);
    estateGroup.add(lFrame);
    const lPad = rBox(0.78, 0.08, 2.1, 0.03, estUmbrellaMat, true, true);
    lPad.position.set(lx, 0.46, 10.8);
    estateGroup.add(lPad);
    const lHead = rBox(0.76, 0.08, 0.62, 0.03, estUmbrellaMat, true, true);
    lHead.position.set(lx, 0.64, 9.95);
    lHead.rotation.x = 0.46;
    estateGroup.add(lHead);
  }
  for (const [px, pz] of [[15.0, 8.2], [20.6, 8.2], [15.0, 12.6], [20.6, 12.6]]) {
    const pPost = rBox(0.14, 2.7, 0.14, 0.02, estCopingMat, true, false);
    pPost.position.set(px, 1.54, pz);
    estateGroup.add(pPost);
  }
  for (const pz of [8.2, 12.6]) {
    const beam = rBox(5.8, 0.16, 0.14, 0.01, estCopingMat, true, false);
    beam.position.set(17.8, 2.92, pz);
    estateGroup.add(beam);
  }
  for (let r = 0; r < 9; r++) {
    const rafter = rBox(0.08, 0.14, 4.6, 0.01, estDeckMat, true, false);
    rafter.position.set(15.2 + r * 0.65, 3.04, 10.4);
    estateGroup.add(rafter);
  }

  // Front-Left Architectural Driveway Apron & Sculpted Matte-Graphite EV Coupe
  const driveApron = rBox(10.8, 0.12, 24.0, 0.08, estDriveMat, false, true);
  driveApron.position.set(-13.8, 0.09, 17.5);
  estateGroup.add(driveApron);
  const entryCourt = rBox(22.0, 0.12, 6.2, 0.08, estDriveMat, false, true);
  entryCourt.position.set(-5.2, 0.09, 12.8);
  estateGroup.add(entryCourt);

  // Real Ferrari 458 Italia (Three.js official MIT glTF asset) parked cleanly on Driveway Apron
  mountModel('./models/ferrari.glb', estateGroup, {
    pos: [-13.2, 0.15, 15.2],
    rotY: 0.24,
    targetSize: 4.85,
    axis: 'z',
    estateFade: true,
    onLoad: (car) => {
      car.traverse((c) => {
        if (c.isMesh && c.material && /body/i.test(c.material.name || '')) {
          c.material.color.setHex(0xb84624);
          c.material.metalness = 0.75;
          c.material.roughness = 0.2;
          c.material.clearcoat = 1.0;
        }
      });
    },
  });

  // Glowing Architectural Garden Path Bollard Lights
  for (const [bx, bz] of [[-1.2, 11.4], [4.4, 11.4], [-8.8, 12.2], [-8.8, 16.5], [14.2, 13.8]]) {
    const post = rBox(0.14, 0.65, 0.14, 0.02, estCopingMat, true, false);
    post.position.set(bx, 0.44, bz);
    estateGroup.add(post);
    const bulb = rBox(0.15, 0.12, 0.15, 0.01, estBollardGlow, false, false);
    bulb.position.set(bx, 0.68, bz);
    estateGroup.add(bulb);
  }

  // Architectural Stone-Curbed Botanical Hedgerows + Layered Foliage + Rear Flagstone Terrace
  const hedgeSprigGeo = new THREE.PlaneGeometry(1.5, 1.15);
  for (const [hx, hz, hw, hd, alongZ] of [
    [-21.2, 0, 0.72, 30.0, true],
    [22.4, 0, 0.72, 30.0, true],
    [0.6, -15.4, 44.0, 0.72, false],
  ]) {
    const curb = rBox(hw, 0.32, hd, 0.04, estCopingMat, true, true);
    curb.position.set(hx, 0.2, hz);
    estateGroup.add(curb);
    const core = rBox(hw * 0.75, 0.85, hd * 0.96, 0.08, estHedgeMat, true, true);
    core.position.set(hx, 0.72, hz);
    estateGroup.add(core);
    const count = Math.round((alongZ ? hd : hw) / 2.2);
    for (let i = 0; i < count; i++) {
      const t = (i / Math.max(1, count - 1) - 0.5) * ((alongZ ? hd : hw) - 1.4);
      const sp = new THREE.Mesh(hedgeSprigGeo, estLeafSpriteMat);
      sp.position.set(alongZ ? hx : hx + t, 0.92, alongZ ? hz + t : hz);
      sp.rotation.y = alongZ ? 0.35 + (i % 3) * 0.3 : Math.PI / 2 + 0.35;
      estateGroup.add(sp);
    }
  }
  const backPatio = rBox(18.0, 0.14, 5.2, 0.08, estDriveMat, false, true);
  backPatio.position.set(1.2, 0.16, -10.8);
  estateGroup.add(backPatio);

  // Rear Courtyard Outdoor Lounge (Table, Chairs, Warm Lantern & Planters)
  const rearTable = rBox(2.6, 0.08, 1.2, 0.02, estDeckMat, true, true);
  rearTable.position.set(1.2, 0.86, -10.8);
  estateGroup.add(rearTable);
  for (const lx of [0.1, 2.3]) {
    const rLeg = rBox(0.1, 0.68, 0.9, 0.02, estCopingMat);
    rLeg.position.set(lx, 0.5, -10.8);
    estateGroup.add(rLeg);
  }
  const rearLantern = rBox(0.22, 0.28, 0.22, 0.02, estBollardGlow, false, false);
  rearLantern.position.set(1.2, 1.04, -10.8);
  estateGroup.add(rearLantern);
  for (const [cx, cz] of [[0.4, -9.8], [2.0, -9.8], [0.4, -11.8], [2.0, -11.8]]) {
    const ch = rBox(0.56, 0.46, 0.52, 0.03, estUmbrellaMat, true, true);
    ch.position.set(cx, 0.45, cz);
    estateGroup.add(ch);
  }

  // Front Yard Approach: Architectural Reflection Basin, Stepping Stones & Garden Benches
  const frontBasin = rBox(4.2, 0.34, 2.4, 0.04, estCopingMat, true, true);
  frontBasin.position.set(-1.8, 0.24, 14.4);
  estateGroup.add(frontBasin);
  const frontWater = rBox(3.7, 0.06, 1.9, 0.02, estPoolMat, false, true);
  frontWater.position.set(-1.8, 0.42, 14.4);
  estateGroup.add(frontWater);
  for (let sz = 16.4; sz <= 18.8; sz += 0.8) {
    const stone = rBox(1.5, 0.08, 0.56, 0.02, estCopingMat, false, true);
    stone.position.set(-1.8, 0.12, sz);
    estateGroup.add(stone);
  }
  for (const bx of [-5.2, 1.6]) {
    const gBench = rBox(1.8, 0.12, 0.62, 0.03, estDeckMat, true, true);
    gBench.position.set(bx, 0.52, 14.2);
    estateGroup.add(gBench);
    for (const blx of [-0.7, 0.7]) {
      const gLeg = rBox(0.12, 0.4, 0.54, 0.02, estCopingMat);
      gLeg.position.set(bx + blx, 0.28, 14.2);
      estateGroup.add(gLeg);
    }
  }

  // Modern Architectural Perimeter Fence & Illuminated Entrance Gate (all 4 sides)
  function addFenceSpan(x1, z1, x2, z2) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.4) return;
    const angle = Math.atan2(dx, dz);
    const spanGroup = new THREE.Group();
    spanGroup.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    spanGroup.rotation.y = angle;
    estateGroup.add(spanGroup);

    // Dwarf concrete curb + timber top rail
    const wall = rBox(0.26, 0.46, len, 0.02, estCopingMat, true, true);
    wall.position.y = 0.25;
    spanGroup.add(wall);
    const rail = rBox(0.16, 0.08, len, 0.015, estDeckMat, true, false);
    rail.position.y = 1.68;
    spanGroup.add(rail);
    const midRail = rBox(0.1, 0.06, len, 0.01, estCopingMat);
    midRail.position.y = 1.05;
    spanGroup.add(midRail);

    // Architectural pillars + lanterns + vertical pickets
    const postStep = 4.6;
    const posts = Math.max(2, Math.round(len / postStep) + 1);
    for (let i = 0; i < posts; i++) {
      const pz = (i / (posts - 1) - 0.5) * len;
      const pillar = rBox(0.42, 1.82, 0.42, 0.03, estCopingMat, true, true);
      pillar.position.set(0, 0.92, pz);
      spanGroup.add(pillar);
      const cap = rBox(0.32, 0.12, 0.32, 0.02, estBollardGlow, false, false);
      cap.position.set(0, 1.88, pz);
      spanGroup.add(cap);
    }
    const picketCount = Math.floor(len / 0.55);
    for (let k = 0; k < picketCount; k++) {
      const pz = (k / Math.max(1, picketCount - 1) - 0.5) * (len - 0.8);
      const picket = rBox(0.06, 1.2, 0.08, 0.01, estCopingMat);
      picket.position.set(0, 1.06, pz);
      spanGroup.add(picket);
    }
  }

  // Back, Left, Right, and Front fence spans (leaving clean driveway gate opening x = -18.2..-9.2)
  addFenceSpan(-22.2, -16.4, 23.2, -16.4); // Back
  addFenceSpan(-22.2, -16.4, -22.2, 19.2); // Left
  addFenceSpan(23.2, -16.4, 23.2, 19.2);   // Right
  addFenceSpan(-22.2, 19.2, -18.2, 19.2);  // Front-left wing
  addFenceSpan(-9.2, 19.2, 23.2, 19.2);    // Front-right wing

  // Grand Driveway Entrance Piers + Open Modern Slatted Gate Leaves
  for (const gx of [-18.2, -9.2]) {
    const gPier = rBox(0.68, 2.35, 0.68, 0.04, estCopingMat, true, true);
    gPier.position.set(gx, 1.18, 19.2);
    estateGroup.add(gPier);
    const gLantern = rBox(0.46, 0.18, 0.46, 0.02, estBollardGlow, false, false);
    gLantern.position.set(gx, 2.44, 19.2);
    estateGroup.add(gLantern);
    const gateLeaf = rBox(0.1, 1.55, 2.2, 0.02, estDeckMat, true, false);
    gateLeaf.position.set(gx, 0.95, 17.95);
    estateGroup.add(gateLeaf);
  }

  // Perimeter Natural Olive/Cypress Trees (layered alpha-sprig canopies) + Low-Profile Night Uplights
  for (const [tx, tz, sc] of [[-17.8, -11.5, 1.35], [17.8, -11.2, 1.3], [20.5, 2.5, 1.2], [4.2, -13.6, 1.25], [-6.5, -13.2, 1.18]]) {
    addNaturalTree(estateGroup, tx, 0.08, tz, sc, estCopingMat, estLeafSpriteMat);
    const upRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.42, 18), estBollardGlow);
    upRing.rotation.x = -Math.PI / 2;
    upRing.position.set(tx, 0.1, tz);
    estateGroup.add(upRing);
  }

  // Clickable 3D floor pads across all 3 Villa floors
  const ROOM_PADS = [
    [-4.0, 0.52, 2.2, 9.6, 8.8],   // 01 Studio
    [5.4, 0.52, 1.4, 9.6, 8.8],    // 02 ASEAN Win
    [4.2, 4.74, -1.2, 11.6, 9.8],  // 03 Projects
    [-5.6, 4.74, -2.0, 8.8, 9.8],  // 04 Stack & Journey
    [1.6, 9.14, -2.2, 12.4, 9.6],  // 05 Contact
  ];

  const roomPads = ROOM_PADS.map((rp, idx) => {
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(rp[3], rp[4]),
      new THREE.MeshBasicMaterial({ color: 0xf05a28, transparent: true, opacity: 0.015, depthWrite: false })
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(rp[0], rp[1], rp[2]);
    pad.userData.houseRoom = idx;
    houseGroup.add(pad);
    return pad;
  });

  // Clean 3D anchor coordinates for frosted overview labels (no floor numbers)
  const VILLA_PINS = [
    { zone: 0, label: '01 Studio Desk', world: new THREE.Vector3(-4.2, 2.2, 5.2) },
    { zone: 1, label: '02 Achievements', world: new THREE.Vector3(6.2, 2.2, 5.2) },
    { zone: 2, label: '03 Projects', world: new THREE.Vector3(6.4, 6.7, 3.6) },
    { zone: 3, label: '04 Stack & Journey', world: new THREE.Vector3(-8.8, 6.9, 4.6) },
    { zone: 4, label: '05 About & Contact', world: new THREE.Vector3(2.8, 10.9, 2.6) },
  ];

  // =========================================================================
  // 5 ZONE CAMERA POSITIONS, SEAMLESS BEZIER FLIGHT & 360° VILLA ORBIT
  // =========================================================================
  const ZONES = [
    {
      id: 'studio',
      name: '01 Studio Desk',
      cam: new THREE.Vector3(0.6, 2.85, 7.6),
      look: new THREE.Vector3(-5.6, 1.35, 2.0),
      mCam: new THREE.Vector3(0.4, 3.15, 9.5),
      mLook: new THREE.Vector3(-3.2, 0.85, 1.8),
    },
    {
      id: 'award',
      name: '02 Achievements',
      cam: new THREE.Vector3(6.15, 2.85, 8.25),
      look: new THREE.Vector3(4.95, 1.5, 1.05),
      mCam: new THREE.Vector3(8.0, 3.1, 9.2),
      mLook: new THREE.Vector3(5.4, 1.55, 1.4),
    },
    {
      id: 'projects',
      name: '03 Project Gallery',
      cam: new THREE.Vector3(3.2, 6.85, 6.6),
      look: new THREE.Vector3(2.6, 5.75, -2.0),
      mCam: new THREE.Vector3(4.2, 7.2, 7.6),
      mLook: new THREE.Vector3(4.2, 5.7, -2.2),
    },
    {
      id: 'stack',
      name: '04 Stack & Journey',
      cam: new THREE.Vector3(-3.0, 6.85, 5.4),
      look: new THREE.Vector3(-7.0, 5.95, -2.0),
      mCam: new THREE.Vector3(-1.0, 7.2, 6.6),
      mLook: new THREE.Vector3(-5.6, 6.0, -2.2),
    },
    {
      id: 'contact',
      name: '05 About & Contact',
      cam: new THREE.Vector3(2.9, 11.05, 4.4),
      look: new THREE.Vector3(0.2, 10.05, -2.4),
      mCam: new THREE.Vector3(4.1, 11.0, 4.0),
      mLook: new THREE.Vector3(1.5, 10.1, -2.5),
    },
  ];

  const HOUSE_VIEW = {
    cam: new THREE.Vector3(21.5, 10.8, 25.0),
    look: new THREE.Vector3(0.5, 4.2, 1.2),
    mCam: new THREE.Vector3(24.0, 12.2, 29.5),
    mLook: new THREE.Vector3(0.5, 3.8, 1.2),
  };

  let activeZone = 0;
  let houseMode = false;
  let nightMode = false;
  let nightBlend = 0;
  let charAction = 'wave';
  let charTimer = 4.2; // Greets viewer on load by turning around and waving hello!
  let nextAutoAt = 9.0;
  let autoCycleIdx = 0;
  const AUTO_CYCLE = ['sip', 'wave', 'stretch', 'spin'];
  let chairSpin = 0;
  let pointerNdcX = 0;
  let pointerNdcY = 0;
  let hoveredRoom = null;
  let orbitYaw = 0;
  let orbitPitch = 0;
  let targetOrbitYaw = 0;
  let targetOrbitPitch = 0;
  let houseZoom = 1;
  let targetHouseZoom = 1;
  let velYaw = 0;
  let velPitch = 0;
  let dragging = false;
  let downPos = null;
  let lastPos = null;
  let movedDist = 0;

  function clampOrbitTargets() {
    if (houseMode) {
      targetOrbitPitch = THREE.MathUtils.clamp(targetOrbitPitch, -0.28, 0.68);
      return;
    }
    const maxYaw = activeZone === 0 ? 0.32 : 0.42;
    const minYaw = activeZone === 0 ? -0.26 : -0.42;
    const minPitch = activeZone === 0 ? -0.08 : -0.12;
    const maxPitch = activeZone === 0 ? 0.16 : 0.2;
    targetOrbitYaw = THREE.MathUtils.clamp(targetOrbitYaw, minYaw, maxYaw);
    targetOrbitPitch = THREE.MathUtils.clamp(targetOrbitPitch, minPitch, maxPitch);
  }

  // Seamless exterior-clearing Bezier flight state (zero snapping!)
  const curCam = ZONES[0].cam.clone();
  const curLook = ZONES[0].look.clone();
  const flyStartCam = curCam.clone();
  const flyCtrlCam = curCam.clone();
  const flyStartLook = curLook.clone();
  const tmpAB = new THREE.Vector3();
  const tmpBC = new THREE.Vector3();
  let flyProgress = 1;
  let flyDuration = 1.28;
  const offsetVec = new THREE.Vector3();

  function focusMesh(mesh, dist, upOffset = 0.04, center = false, rotY = 0.22) {
    mesh.updateWorldMatrix(true, false);
    const look = new THREE.Vector3();
    mesh.getWorldPosition(look);
    const aspect = innerWidth / Math.max(innerHeight, 1);
    const adjDist = aspect < 0.85 ? dist * Math.min(1.65, 1.05 / Math.max(aspect, 0.45)) : dist;
    const fwd = new THREE.Vector3(Math.sin(rotY), 0, Math.cos(rotY));
    const right = new THREE.Vector3(Math.cos(rotY), 0, -Math.sin(rotY));
    // Shift look slightly right so the zoomed-in 3D object frames cleanly beside the right drawer
    if (!center && innerWidth >= 900) look.addScaledVector(right, adjDist * 0.18);
    const cam = look.clone().addScaledVector(fwd, adjDist);
    cam.y += upOffset;
    inspectFocus = { cam, look };
    startFlight(cam, false);
    updateJourneyBoard(lastJourneyProfile);
    updateContactBoard(lastProfileRef);
  }

  function clearInspect() {
    if (!inspectFocus) return;
    inspectFocus = null;
    journeyActiveId = null;
    const z = ZONES[activeZone];
    startFlight(innerWidth < 900 ? z.mCam : z.cam, false);
    updateJourneyBoard(lastJourneyProfile);
    updateContactBoard(lastProfileRef);
    onClearInspect?.();
  }

  function setCharacterAction(action) {
    charAction = action;
    if (action === 'wave') charTimer = 3.8;
    else if (action === 'spin') {
      charTimer = 1.6;
      chairSpin += Math.PI * 2;
    } else if (action === 'sip') charTimer = 3.0;
    else if (action === 'stretch') charTimer = 2.4;
    else charTimer = 0;
  }

  function startFlight(targetCam, isHouseTransition) {
    // Capture exact live camera & look targets before resetting orbit angles so frame 1 is continuous
    curCam.copy(camera.position);
    flyStartCam.copy(curCam);
    flyStartLook.copy(curLook);
    flyCtrlCam.copy(flyStartCam).lerp(targetCam, 0.5);
    if (isHouseTransition) {
      // Smooth curved arc between exterior overview and room without backwards pullback
      flyCtrlCam.z = flyStartCam.z * 0.42 + targetCam.z * 0.58 + 1.8;
      flyCtrlCam.y += 1.1;
    } else {
      const floorDelta = Math.abs(targetCam.y - flyStartCam.y);
      const roomDist = flyStartCam.distanceTo(targetCam);
      if (roomDist > 1.0) {
        flyCtrlCam.z = Math.max(flyStartCam.z, targetCam.z) + (floorDelta > 1.5 ? 3.2 : 1.75);
        flyCtrlCam.y += floorDelta > 1.5 ? 0.45 : 0.12;
      }
    }
    orbitYaw = 0;
    orbitPitch = 0;
    targetOrbitYaw = 0;
    targetOrbitPitch = 0;
    velYaw = 0;
    velPitch = 0;
    flyProgress = 0;
    flyDuration = isHouseTransition ? 1.08 : 0.86;
  }

  function goToZone(idx) {
    inspectFocus = null;
    const wasHouse = houseMode;
    houseMode = false;
    houseZoom = 1;
    targetHouseZoom = 1;
    activeZone = Math.max(0, Math.min(idx, ZONES.length - 1));
    const z = ZONES[activeZone];
    const tCam = innerWidth < 900 ? z.mCam : z.cam;
    startFlight(tCam, wasHouse);
    if (activeZone === 0) setCharacterAction('wave');
    onZoneChange?.(activeZone, ZONES[activeZone], false);
  }

  function setHouseMode(enabled) {
    inspectFocus = null;
    const next = Boolean(enabled);
    if (next === houseMode) return;
    houseMode = next;
    nightDirty = true;
    houseZoom = 1;
    targetHouseZoom = 1;
    const z = houseMode ? HOUSE_VIEW : ZONES[activeZone];
    const tCam = innerWidth < 900 ? z.mCam : z.cam;
    startFlight(tCam, true);
    onZoneChange?.(activeZone, ZONES[activeZone], houseMode);
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  renderer.domElement.addEventListener(
    'wheel',
    (e) => {
      if (!houseMode) return;
      targetHouseZoom = THREE.MathUtils.clamp(targetHouseZoom + e.deltaY * 0.0008, 0.52, 1.55);
    },
    { passive: true }
  );

  const activePointers = new Map();
  let lastPinchDist = 0;
  let lastHoverRayAt = 0;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      dragging = false;
      return;
    }
    dragging = true;
    downPos = { x: e.clientX, y: e.clientY };
    lastPos = { x: e.clientX, y: e.clientY };
    movedDist = 0;
    velYaw = 0;
    velPitch = 0;
    host.classList.add('is-dragging');
    renderer.domElement.setPointerCapture?.(e.pointerId);
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (activePointers.size === 2 && houseMode) {
      const pts = [...activePointers.values()];
      const pinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (lastPinchDist > 0) {
        const delta = lastPinchDist - pinchDist;
        targetHouseZoom = THREE.MathUtils.clamp(targetHouseZoom + delta * 0.0032, 0.52, 1.55);
      }
      lastPinchDist = pinchDist;
      return;
    }
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    pointerNdcX = ndc.x;
    pointerNdcY = ndc.y;
    if (dragging && lastPos) {
      const dx = e.clientX - lastPos.x;
      const dy = e.clientY - lastPos.y;
      movedDist += Math.hypot(dx, dy);
      const yawStep = -dx * (houseMode ? 0.0068 : activeZone === 0 ? 0.0036 : 0.0046);
      const pitchStep = dy * (houseMode ? 0.0048 : 0.0028);
      velYaw = yawStep;
      velPitch = pitchStep;
      targetOrbitYaw += yawStep;
      targetOrbitPitch += pitchStep;
      clampOrbitTargets();
      lastPos = { x: e.clientX, y: e.clientY };
    } else if (e.pointerType === 'mouse') {
      const now = performance.now();
      if (now - lastHoverRayAt < 45) return;
      lastHoverRayAt = now;
      raycaster.setFromCamera(ndc, camera);
      const targets = houseMode
        ? roomPads
        : [...hoverables, ...galleryDisplays.flatMap((d) => [d.frame, d.face])];
      const hit = raycaster.intersectObjects(targets, false)[0];
      host.classList.toggle('is-hovering', Boolean(hit));
      hoveredKiosk = !houseMode ? hit?.object?.userData?.hoverKiosk || null : null;
      hoveredStackItem = !houseMode ? hit?.object?.userData?.stackItem || null : null;
      if (!houseMode) {
        let nextHoverId = null;
        if (hit?.object === journeyScreen && hit.uv) {
          const cx = hit.uv.x * 1120;
          const cy = (1 - hit.uv.y) * 560;
          const box = journeyHitBoxes.find((b) => cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h);
          if (box) nextHoverId = box.id;
        }
        if (nextHoverId !== journeyHoverId) {
          journeyHoverId = nextHoverId;
          updateJourneyBoard(lastJourneyProfile);
        }
        let nextContactHover = null;
        if (hit?.object === cScreen && hit.uv) {
          const cx = hit.uv.x * 960;
          const cy = (1 - hit.uv.y) * 540;
          const box = contactHitBoxes.find((b) => cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h);
          if (box) nextContactHover = box.id;
        }
        if (nextContactHover !== contactHoverId) {
          contactHoverId = nextContactHover;
          updateContactBoard(lastProfileRef);
        }
      }
      if (houseMode) {
        const nextRoom = hit && Number.isInteger(hit.object.userData.houseRoom) ? hit.object.userData.houseRoom : null;
        if (nextRoom !== hoveredRoom) {
          hoveredRoom = nextRoom;
          roomPads.forEach((p, idx) => {
            p.material.opacity = idx === hoveredRoom ? 0.24 : 0.05;
          });
          onHoverRoom?.(hoveredRoom !== null ? ZONES[hoveredRoom] : null);
        }
      }
    }
  });

  function finishPointer(e) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = 0;
    if (!dragging) return;
    dragging = false;
    host.classList.remove('is-dragging');
    if (downPos && movedDist < 7) {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);

      if (houseMode) {
        const rHit = raycaster.intersectObjects(roomPads, false)[0];
        if (rHit && Number.isInteger(rHit.object.userData.houseRoom)) {
          goToZone(rHit.object.userData.houseRoom);
        }
      } else {
        const gTargets = galleryDisplays.flatMap((d) => [d.frame, d.face]);
        const gHit = raycaster.intersectObjects(gTargets, false)[0];
        if (gHit && Number.isInteger(gHit.object.userData.projectIndex)) {
          if (activeZone !== 2) goToZone(2);
          const idx = gHit.object.userData.projectIndex;
          selectProject(idx);
          onSelectProject?.(idx);
        } else {
          const aHit = raycaster.intersectObjects([awardMonolith, awardScreen, ...awardFrames], false)[0];
          if (aHit?.object?.userData?.achievementItem) {
            if (activeZone !== 1) goToZone(1);
            onSelectAchievement?.(aHit.object.userData.achievementItem);
          } else {
            const sHit = raycaster.intersectObjects(stackPlinths.flatMap((s) => [s.frame, s.face]), false)[0];
            if (sHit?.object?.userData?.stackItem) {
              if (activeZone !== 3) goToZone(3);
              focusMesh(sHit.object, 1.35, 0.85);
              onSelectStack?.(sHit.object.userData.stackItem);
            } else {
              const jHit = raycaster.intersectObjects([journeyFrame, journeyScreen], false)[0];
              if (jHit) {
                if (activeZone !== 3) goToZone(3);
                let clickedId = null;
                if (jHit.object === journeyScreen && jHit.uv) {
                  const cx = jHit.uv.x * 1120;
                  const cy = (1 - jHit.uv.y) * 560;
                  const box = journeyHitBoxes.find((b) => cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h);
                  if (box) clickedId = box.id;
                }
                if (clickedId === 'back') {
                  clearInspect();
                } else if (clickedId === 'github') {
                  window.open('https://github.com/ZawLwinHtoo', '_blank', 'noopener,noreferrer');
                } else {
                  if (clickedId) journeyActiveId = journeyActiveId === clickedId ? null : clickedId;
                  focusMesh(journeyScreen, 3.65, 0.04, true);
                  onSelectJourney?.();
                }
              } else {
                const cHit = raycaster.intersectObjects([cFrame, cScreen], false)[0];
                if (cHit) {
                  if (activeZone !== 4) goToZone(4);
                  let cClick = null;
                  if (cHit.object === cScreen && cHit.uv) {
                    const cx = cHit.uv.x * 960;
                    const cy = (1 - cHit.uv.y) * 540;
                    cClick = contactHitBoxes.find((b) => cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) || null;
                  }
                  if (cClick?.id === 'back') {
                    clearInspect();
                  } else if (cClick?.url) {
                    window.open(cClick.url, cClick.url.startsWith('mailto:') ? '_self' : '_blank', 'noopener,noreferrer');
                  } else {
                    focusMesh(cScreen, 2.75, 0.02, true, -0.14);
                    onSelectJourney?.();
                  }
                } else {
                  const hHit = raycaster.intersectObjects(hoverables, false)[0];
                  if (hHit?.object?.userData?.waveChar) {
                    setCharacterAction(charAction === 'wave' ? 'spin' : 'wave');
                  } else if (hHit?.object?.userData?.jumpZone !== undefined) {
                    goToZone(hHit.object.userData.jumpZone);
                  } else if (inspectFocus) {
                    clearInspect();
                  }
                }
              }
            }
          }
        }
      }
    }
    downPos = null;
    lastPos = null;
  }

  renderer.domElement.addEventListener('pointerup', finishPointer);
  renderer.domElement.addEventListener('pointercancel', finishPointer);

  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth > 1440 ? 1.6 : 2));
    renderer.setSize(innerWidth, innerHeight, false);
    syncCameraFov();
  }
  addEventListener('resize', resize);

  let raf = 0;
  let last = performance.now();
  let elapsed = 0;
  let screenTick = 0;
  let estateFadeDone = false;
  let prevShowShell = null;
  let nightDirty = true;
  const tmpPinVec = new THREE.Vector3();

  function draw(now) {
    raf = requestAnimationFrame(draw);
    if (document.hidden) {
      last = now;
      return;
    }
    const dt = Math.min((now - last) / 1000, 0.05) || 0.016;
    last = now;
    const isReduced = reduced.matches;
    if (!isReduced) elapsed += dt;

    // Gentle animated code screen pulse every ~350ms when Studio is visible
    if (!isReduced && (activeZone === 0 || houseMode) && elapsed - screenTick > 0.35) {
      screenTick = elapsed;
      drawCodeScreen(elapsed);
    }

    if (!isReduced && (activeZone === 2 || houseMode)) {
      galRingOuter.rotation.y = elapsed * 0.45;
      galRingInner.rotation.x = 0.55 + elapsed * 0.65;
      galRingInner.rotation.y = -elapsed * 0.52;
    }

    const z = houseMode ? HOUSE_VIEW : ZONES[activeZone];
    const isMobile = innerWidth < 900;
    const targetCam = inspectFocus ? inspectFocus.cam : (isMobile ? z.mCam : z.cam);
    const targetLook = inspectFocus ? inspectFocus.look : (isMobile ? z.mLook : z.look);

    // Seamless exterior-clearing Quadratic Bezier flight with quintic smootherstep (zero slab clipping!)
    if (flyProgress < 1) {
      flyProgress = isReduced ? 1 : Math.min(1, flyProgress + dt / flyDuration);
      const t = flyProgress;
      const ease = t * t * t * (t * (t * 6 - 15) + 10);
      tmpAB.lerpVectors(flyStartCam, flyCtrlCam, ease);
      tmpBC.lerpVectors(flyCtrlCam, targetCam, ease);
      curCam.lerpVectors(tmpAB, tmpBC, ease);
      curLook.lerpVectors(flyStartLook, targetLook, ease);
    } else {
      const settle = isReduced ? 1 : 1 - Math.exp(-8.5 * dt);
      curCam.lerp(targetCam, settle);
      curLook.lerp(targetLook, settle);
    }

    if (!dragging) {
      targetOrbitYaw += velYaw;
      targetOrbitPitch += velPitch;
      clampOrbitTargets();
      const dampFriction = Math.exp(-7.5 * dt);
      velYaw *= dampFriction;
      velPitch *= dampFriction;
    }

    orbitYaw = THREE.MathUtils.damp(orbitYaw, targetOrbitYaw, isReduced ? 60 : 12, dt);
    orbitPitch = THREE.MathUtils.damp(orbitPitch, targetOrbitPitch, isReduced ? 60 : 12, dt);
    houseZoom = THREE.MathUtils.damp(houseZoom, houseMode ? targetHouseZoom : 1, isReduced ? 60 : 8.5, dt);

    // True spherical orbit preserving smooth damped radius & elevation around look target
    offsetVec.copy(curCam).sub(curLook);
    const radius = offsetVec.length() * houseZoom;
    const baseHoriz = Math.hypot(offsetVec.x, offsetVec.z);
    const baseYaw = Math.atan2(offsetVec.x, offsetVec.z);
    const baseElev = Math.atan2(offsetVec.y, Math.max(0.001, baseHoriz));
    const yaw = baseYaw - orbitYaw;
    const elev = THREE.MathUtils.clamp(baseElev + orbitPitch, houseMode ? 0.09 : 0.08, houseMode ? 1.15 : 0.56);
    offsetVec.set(
      radius * Math.cos(elev) * Math.sin(yaw),
      radius * Math.sin(elev),
      radius * Math.cos(elev) * Math.cos(yaw)
    );

    camera.position.copy(curLook).add(offsetVec);
    camera.lookAt(curLook);

    if (!isReduced) {
      if (charTimer > 0) {
        charTimer = Math.max(0, charTimer - dt);
        if (charTimer === 0) {
          charAction = 'focus';
          nextAutoAt = elapsed + 7.5 + (autoCycleIdx % 3) * 1.5;
        }
      } else if (activeZone === 0 && !houseMode && elapsed >= nextAutoAt) {
        const nextAct = AUTO_CYCLE[autoCycleIdx % AUTO_CYCLE.length];
        autoCycleIdx++;
        setCharacterAction(nextAct);
      }

      const targetChairRot =
        charAction === 'wave' ? -2.44 : charAction === 'sip' ? -1.05 : 0.3 + Math.sin(elapsed * 0.85) * 0.08;
      chair.rotation.y = THREE.MathUtils.damp(chair.rotation.y, targetChairRot + chairSpin, 6.5, dt);

      // Smoothly dissolve villa shell & reveal full 360° outdoor estate environment
      const targetShellOp = houseMode ? 1 : 0;
      [roofMat, roofTrimMat, roofPlasterMat, roofDarkMat, roofSlateMat].forEach((m) => {
        m.opacity = THREE.MathUtils.damp(m.opacity, targetShellOp, 5.5, dt);
      });
      roofGlassMat.opacity = THREE.MathUtils.damp(roofGlassMat.opacity, houseMode ? 0.42 : 0, 5.5, dt);
      roofGlowMat.opacity = THREE.MathUtils.damp(roofGlowMat.opacity, houseMode ? 0.92 : 0, 5.5, dt);
      warmWashMat.opacity = THREE.MathUtils.damp(warmWashMat.opacity, houseMode ? 0.62 : 0, 5.5, dt);
      skyMat.opacity = THREE.MathUtils.damp(skyMat.opacity, 1, 4.5, dt);
      skyDome.visible = true;

      if (!estateFadeDone) {
        let allSettled = true;
        estateFadeMats.forEach(([mat, maxOp]) => {
          mat.opacity = THREE.MathUtils.damp(mat.opacity, maxOp, 5.0, dt);
          if (Math.abs(mat.opacity - maxOp) > 0.004) allSettled = false;
          if (maxOp >= 0.99 && mat.opacity > 0.985) {
            mat.transparent = false;
            mat.depthWrite = true;
          }
        });
        estateExtraMats.forEach((mat) => {
          const target = mat.userData.baseOp;
          mat.opacity = THREE.MathUtils.damp(mat.opacity, target, 5.0, dt);
          if (Math.abs(mat.opacity - target) > 0.004) allSettled = false;
          if (!mat.userData.origTrans) {
            mat.transparent = mat.opacity < 0.985;
            mat.depthWrite = mat.opacity > 0.75;
          }
        });
        if (allSettled) estateFadeDone = true;
      }
      estateGroup.visible = true;
      poolWater.position.y = 0.34 + Math.sin(elapsed * 2.1) * 0.012;
      waterNormalTex.offset.x += dt * 0.06;
      waterNormalTex.offset.y += dt * 0.04;

      const showShell = roofDarkMat.opacity > 0.02;
      if (showShell !== prevShowShell) {
        prevShowShell = showShell;
        shellParts.forEach((p) => {
          p.visible = showShell;
        });
      }
      heroWarmGlow.visible = activeZone === 0 || houseMode;
      fLampGlow.visible = activeZone === 4 || houseMode;
      const targetGlow = houseMode ? (nightMode ? 72 : 48) : (nightMode ? 18 : 8);
      villaGlow1.intensity = THREE.MathUtils.damp(villaGlow1.intensity, targetGlow, 5, dt);
      villaGlow2.intensity = THREE.MathUtils.damp(villaGlow2.intensity, targetGlow, 5, dt);
      villaGlow3.intensity = THREE.MathUtils.damp(villaGlow3.intensity, targetGlow * 0.85, 5, dt);

      // Smooth Day <-> Night Sky, Sun, Moon, Stars & City Window Lighting
      const nightTarget = nightMode ? 1 : 0;
      if (nightDirty || Math.abs(nightBlend - nightTarget) > 0.0008) {
        nightBlend = THREE.MathUtils.damp(nightBlend, nightTarget, isReduced ? 60 : 3.8, dt);
        if (Math.abs(nightBlend - nightTarget) <= 0.0008) {
          nightBlend = nightTarget;
          nightDirty = false;
        }
        nightSkyMat.opacity = nightBlend;
        nightSkyDome.visible = nightBlend > 0.01;
        sunOrbMat.opacity = Math.max(0, 1 - nightBlend * 1.4);
        sunHaloMat.opacity = sunOrbMat.opacity * 0.95;
        sunBloomMat.opacity = sunOrbMat.opacity * 0.9;
        sunGroup.visible = sunOrbMat.opacity > 0.02;
        sunGroup.position.set(-102, 37 - nightBlend * 32, -88);
        sunRim.intensity = Math.max(0, 1.75 * (1 - nightBlend * 1.25));
        sunRim.visible = sunRim.intensity > 0.01;
        sunBeamMat.opacity = Math.max(0, 0.38 * (1 - nightBlend * 1.35)) * (houseMode ? 0.25 : 1);
        sunFloorPatchMat.opacity = Math.max(0, 0.58 * (1 - nightBlend * 1.35)) * (houseMode ? 0.2 : 1);
        sunBeams.visible = sunBeamMat.opacity > 0.01;

        const moonVis = Math.max(0, (nightBlend - 0.15) / 0.85);
        moonOrbMat.opacity = moonVis;
        moonHaloMat.opacity = moonVis * 0.85;
        moonGroup.visible = moonVis > 0.02;
        moonGroup.position.y = 14 + moonVis * 21;
        starMat.opacity = moonVis * 0.85;
        starField.visible = moonVis > 0.02;
        cloudMat.opacity = Math.max(0, 1 - nightBlend * 1.35) * 0.42;

        cityMat.emissiveIntensity = 0.08 + nightBlend * 1.35;
        scene.environmentIntensity = 1.12 - nightBlend * 0.76;
        hemi.intensity = 0.78 - nightBlend * 0.34;
        sun.intensity = 3.25 - nightBlend * 2.1;
        const sunC = (draw._sunC || (draw._sunC = new THREE.Color())).setHex(0xffcf78);
        const moonC = (draw._moonC || (draw._moonC = new THREE.Color())).setHex(0x7aa2e3);
        sun.color.copy(sunC).lerp(moonC, nightBlend);
        const fogDay = (draw._fogD || (draw._fogD = new THREE.Color())).setHex(0xe8d9c6);
        const fogNight = (draw._fogN || (draw._fogN = new THREE.Color())).setHex(0x10182b);
        scene.fog.color.copy(fogDay).lerp(fogNight, nightBlend);
        scene.fog.near = 115 - nightBlend * 48;
        scene.fog.far = 290 - nightBlend * 110;
        scene.background.copy(scene.fog.color);
      }
      if (cloudMat.opacity > 0.02) {
        skyClouds.forEach((c) => {
          c.sp.visible = true;
          if (!isReduced) c.sp.position.x = c.baseX + Math.sin(elapsed * 0.045 * c.spd + c.baseX) * 6.5;
        });
      } else {
        skyClouds.forEach((c) => {
          c.sp.visible = false;
        });
      }

      // Constant unified architectural daylight & warm limestone/slate palette across Overview + Rooms 01–05
      const slTarget = (draw._c3 || (draw._c3 = new THREE.Color())).setHex(houseMode ? 0xf5f2ec : 0xebe4d9);
      villaSlabMat.color.lerp(slTarget, Math.min(1, dt * 5));

      // Lively torso groove, breathing & stretch tilt
      const isSip = charAction === 'sip';
      const isWave = charAction === 'wave';
      const isStretch = charAction === 'stretch';
      const isSpin = charAction === 'spin';

      torsoGroup.rotation.x = THREE.MathUtils.damp(
        torsoGroup.rotation.x,
        isStretch ? 0.16 : isWave ? 0.08 : -0.14 + Math.sin(elapsed * 2.2) * 0.05,
        6,
        dt
      );
      torsoGroup.rotation.z = Math.sin(elapsed * 2.8) * 0.045;
      character.position.y = 0.66 + (isWave ? Math.abs(Math.sin(elapsed * 8)) * 0.03 : Math.sin(elapsed * 4.4) * 0.012);

      // Right sneaker tapping to headphone music beat!
      if (rightFootGroup) {
        rightFootGroup.rotation.x = isWave || isSpin ? 0 : Math.max(0, Math.sin(elapsed * 5.6)) * 0.22;
      }

      // Character head smoothly tracks cursor + glances between monitors
      const monitorGlance = Math.sin(elapsed * 0.65) > 0.65 ? -0.28 : 0.08;
      const lookYaw = activeZone === 0 && !houseMode ? pointerNdcX * 0.42 : 0;
      const lookPitch = activeZone === 0 && !houseMode ? pointerNdcY * 0.2 : 0;
      charHead.rotation.y = THREE.MathUtils.damp(
        charHead.rotation.y,
        (isWave ? 0 : monitorGlance) + lookYaw,
        5.5,
        dt
      );
      charHead.rotation.x = THREE.MathUtils.damp(
        charHead.rotation.x,
        (isSip ? 0.22 : isStretch ? 0.18 : Math.sin(elapsed * 3.1) * 0.06) + lookPitch,
        5.5,
        dt
      );

      // Expressive arm choreography
      mug.visible = !isSip;
      handMug.visible = isSip;

      if (isStretch || isSpin) {
        leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 2.35, 7, dt);
        leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.25, 7, dt);
        rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, -2.35, 7, dt);
        rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.25, 7, dt);
      } else if (isWave) {
        leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 0.15, 7, dt);
        leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, 0.35, 7, dt);
        rightArm.rotation.z = -2.25 + Math.sin(elapsed * 11) * 0.42;
        rightArm.rotation.x = -0.35;
      } else if (isSip) {
        leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, 0, 7, dt);
        leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, 0.2, 7, dt);
        rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.12, 7, dt);
        rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -1.28 + Math.sin(elapsed * 3.5) * 0.1, 7, dt);
      } else {
        // Active rhythmic typing motion
        leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, Math.sin(elapsed * 5) * 0.06, 8, dt);
        leftArm.rotation.x = Math.sin(elapsed * 11.5) * 0.12;
        rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, Math.cos(elapsed * 5) * 0.06, 8, dt);
        rightArm.rotation.x = Math.cos(elapsed * 12.2) * 0.12;
      }

      trophy.rotation.y = Math.sin(elapsed * 0.6) * 0.28;
      credSculpt.rotation.y = -0.3 + Math.sin(elapsed * 0.55) * 0.18;

      stackPlinths.forEach((s) => {
        const targetY = s.item === hoveredStackItem ? 0.108 : 0.085;
        s.group.position.y = THREE.MathUtils.damp(s.group.position.y, targetY, 9, dt);
      });

      galleryDisplays.forEach((d, i) => {
        const active = i === selectedProjIdx && activeZone === 2;
        const hovered = d.group === hoveredKiosk;
        const targetY = active ? 0.22 : hovered ? 0.12 : 0;
        d.group.position.y = THREE.MathUtils.damp(d.group.position.y, targetY, 7, dt);
      });
    }

    renderer.render(scene, camera);

    if (onProjectPins && houseMode) {
      const projected = VILLA_PINS.map((pin) => {
        tmpPinVec.copy(pin.world).project(camera);
        return {
          zone: pin.zone,
          label: pin.label,
          x: (tmpPinVec.x * 0.5 + 0.5) * innerWidth,
          y: (-tmpPinVec.y * 0.5 + 0.5) * innerHeight,
          visible: tmpPinVec.z < 1 && roofDarkMat.opacity > 0.35,
        };
      });
      onProjectPins(projected);
    }
  }

  resize();
  document.body.classList.add('pure-3d');
  // Note: boot class removal now handled by work-map.js failsafe
  // This allows work-map to coordinate timing and fallback behavior
  if (document.documentElement.classList.contains('pure-3d-boot')) {
    document.documentElement.classList.remove('pure-3d-boot');
  }
  raf = requestAnimationFrame(draw);

  return {
    ZONES,
    goToZone,
    setHouseMode,
    isHouseMode: () => houseMode,
    setNightMode(enabled) {
      nightMode = Boolean(enabled);
      nightDirty = true;
    },
    isNightMode: () => nightMode,
    setCharacterAction,
    setProjects,
    selectProject,
    clearInspect,
    isInspecting: () => Boolean(inspectFocus),
    updateProfileData(profile) {
      updateJourneyBoard(profile);
      updateContactBoard(profile);
    },
  };
}
