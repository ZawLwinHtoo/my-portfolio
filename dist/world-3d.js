import * as THREE from './vendor/three/three.module.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

/**
 * Unified full-viewport 3D architectural world spanning 5 camera-flight stations:
 * 0: Hero Kinetic Core
 * 1: ASEAN DSE 2026 Trophy Obelisk
 * 2: Interactive 3D Project Exhibition Arena
 * 3: Engineering Stack & Dual-University Journey Nexus
 * 4: About & Spatial Signal Beacon
 */
export function createWorld3D({ onSelectProject, onSelectHeroMode, onStationChange } = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const host = document.createElement('div');
  host.className = 'world-canvas-host';
  host.setAttribute('aria-hidden', 'true');
  document.body.prepend(host);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  renderer.setClearColor(0x090811, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.domElement.className = 'world-canvas';
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090811);
  scene.fog = new THREE.FogExp2(0x090811, 0.022);

  const camera = new THREE.PerspectiveCamera(40, innerWidth / Math.max(innerHeight, 1), 0.1, 160);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();

  // Global atmospheric lighting
  scene.add(new THREE.HemisphereLight(0xeae6ff, 0x090814, 1.35));
  const dirLight = new THREE.DirectionalLight(0xcbc2ff, 1.35);
  dirLight.position.set(-8, 16, 10);
  scene.add(dirLight);

  // Architectural infinite horizon floor + subtle grid
  const floorGroup = new THREE.Group();
  floorGroup.position.y = -2.35;
  scene.add(floorGroup);

  const floorPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180),
    new THREE.MeshStandardMaterial({
      color: 0x0b0a14,
      metalness: 0.72,
      roughness: 0.42,
    })
  );
  floorPlane.rotation.x = -Math.PI / 2;
  floorGroup.add(floorPlane);

  const grid = new THREE.GridHelper(160, 80, 0x4b437a, 0x1d1a30);
  grid.position.y = 0.01;
  grid.position.z = -30;
  grid.material.transparent = true;
  grid.material.opacity = 0.42;
  floorGroup.add(grid);

  // Camera flight spline connecting the 5 stations
  // Offset look.x slightly left of each monument so the 3D centerpiece frames cleanly on the right!
  const STATIONS = [
    {
      id: 'home',
      cam: new THREE.Vector3(-0.2, 0.72, 10.1),
      look: new THREE.Vector3(0.55, -0.52, 0),
      mobileCam: new THREE.Vector3(2.3, 1.5, 12.2),
      mobileLook: new THREE.Vector3(2.4, -1.05, 0),
    },
    {
      id: 'achievement',
      cam: new THREE.Vector3(7.4, 1.55, -6.4),
      look: new THREE.Vector3(8.35, 0.45, -15.5),
      mobileCam: new THREE.Vector3(10.3, 1.8, -5.8),
      mobileLook: new THREE.Vector3(10.4, 0.35, -15.5),
    },
    {
      id: 'work',
      cam: new THREE.Vector3(-4.2, 2.25, -20.2),
      look: new THREE.Vector3(-4.2, 0.35, -31.5),
      mobileCam: new THREE.Vector3(-4.2, 2.55, -19.2),
      mobileLook: new THREE.Vector3(-4.2, 0.3, -31.5),
    },
    {
      id: 'journey',
      cam: new THREE.Vector3(6.8, 2.25, -37.4),
      look: new THREE.Vector3(7.7, 0.95, -47.0),
      mobileCam: new THREE.Vector3(9.7, 2.45, -36.5),
      mobileLook: new THREE.Vector3(9.8, 0.85, -47.0),
    },
    {
      id: 'contact',
      cam: new THREE.Vector3(0.85, 2.7, -53.8),
      look: new THREE.Vector3(1.75, 1.4, -64.0),
      mobileCam: new THREE.Vector3(3.7, 2.9, -52.5),
      mobileLook: new THREE.Vector3(3.8, 1.3, -64.0),
    },
  ];

  const camCurve = new THREE.CatmullRomCurve3(STATIONS.map((s) => s.cam), false, 'catmullrom', 0.45);
  const lookCurve = new THREE.CatmullRomCurve3(STATIONS.map((s) => s.look), false, 'catmullrom', 0.45);
  const mobileCamCurve = new THREE.CatmullRomCurve3(STATIONS.map((s) => s.mobileCam), false, 'catmullrom', 0.45);
  const mobileLookCurve = new THREE.CatmullRomCurve3(STATIONS.map((s) => s.mobileLook), false, 'catmullrom', 0.45);

  // Glowing architectural energy rail linking all 5 stations near ground level
  const railPoints = [
    new THREE.Vector3(2.45, -2.05, 0),
    new THREE.Vector3(10.4, -2.05, -15.5),
    new THREE.Vector3(-4.2, -2.05, -31.5),
    new THREE.Vector3(9.8, -2.05, -47.0),
    new THREE.Vector3(3.8, -2.05, -64.0),
  ];
  const railCurve = new THREE.CatmullRomCurve3(railPoints, false, 'catmullrom', 0.5);
  const railTube = new THREE.Mesh(
    new THREE.TubeGeometry(railCurve, 140, 0.035, 8, false),
    new THREE.MeshBasicMaterial({ color: 0x7e6eff, transparent: true, opacity: 0.42 })
  );
  scene.add(railTube);

  const railPulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x8be9ff })
  );
  scene.add(railPulse);

  // =========================================================================
  // STATION 0: HERO KINETIC SYSTEM CORE (2.45, 0.35, 0)
  // =========================================================================
  const heroPos = new THREE.Vector3(2.45, 0.35, 0);
  const heroGroup = new THREE.Group();
  heroGroup.position.copy(heroPos);
  scene.add(heroGroup);

  const heroKeyLight = new THREE.PointLight(0x9e8cff, 26, 18);
  heroKeyLight.position.set(-3.2, 3.6, 3.8);
  heroGroup.add(heroKeyLight);

  const heroRimLight = new THREE.PointLight(0x5cc8ff, 18, 16);
  heroRimLight.position.set(3.8, -1.2, -2.6);
  heroGroup.add(heroRimLight);

  const coreGroup = new THREE.Group();
  heroGroup.add(coreGroup);

  const innerCoreMat = new THREE.MeshStandardMaterial({
    color: 0xc8beff,
    emissive: 0x8b74ff,
    emissiveIntensity: 1.45,
    metalness: 0.25,
    roughness: 0.2,
  });
  const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), innerCoreMat);
  coreGroup.add(innerCore);

  const crystalShellGeo = new THREE.IcosahedronGeometry(0.72, 0);
  const crystalShell = new THREE.Mesh(
    crystalShellGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0x5c50a8,
      metalness: 0.12,
      roughness: 0.12,
      transmission: 0.72,
      thickness: 0.9,
      ior: 1.48,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.25,
    })
  );
  crystalShell.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(crystalShellGeo, 1),
      new THREE.LineBasicMaterial({ color: 0xd9d2ff, transparent: true, opacity: 0.48 })
    )
  );
  coreGroup.add(crystalShell);

  const cage = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.95, 1), 1),
    new THREE.LineBasicMaterial({ color: 0xc9c1ff, transparent: true, opacity: 0.2 })
  );
  coreGroup.add(cage);

  const HERO_MODES = {
    overview: { color: 0x9e8cff, rx: 0.16, ry: -0.25 },
    backend: { color: 0xa48bff, rx: 0.44, ry: 0.55 },
    realtime: { color: 0x5cc8ff, rx: -0.32, ry: -0.78 },
    vision: { color: 0x5eead4, rx: 0.24, ry: 1.15 },
  };
  let heroMode = 'overview';
  const heroTargetColor = new THREE.Color(HERO_MODES.overview.color);
  const heroLayers = {};
  const heroHitTargets = [];

  function addHeroLayer({ key, radius, tube, tilt, color, speed, nodeCount, kind }) {
    const group = new THREE.Group();
    group.rotation.set(tilt[0], tilt[1], tilt[2]);
    heroGroup.add(group);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x2c2848,
      emissive: color,
      emissiveIntensity: 0.3,
      metalness: 0.82,
      roughness: 0.22,
      transparent: true,
      opacity: 0.88,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 14, 110), ringMat);
    ring.userData.heroLayer = key;
    group.add(ring);
    heroHitTargets.push(ring);

    const arcMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.72 });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.09, tube * 0.55, 8, 84, Math.PI * 0.72), arcMat);
    group.add(arc);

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
    const haloMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.42 });
    const geoMap = {
      box: new THREE.BoxGeometry(0.15, 0.15, 0.15),
      sphere: new THREE.SphereGeometry(0.09, 18, 18),
      octa: new THREE.OctahedronGeometry(0.125, 0),
    };
    const geo = geoMap[kind];
    const nodes = [];
    const spokePositions = new Float32Array(nodeCount * 6);

    for (let i = 0; i < nodeCount; i++) {
      const a = (i / nodeCount) * Math.PI * 2;
      const nx = Math.cos(a) * radius;
      const ny = Math.sin(a) * radius;
      const wrap = new THREE.Group();
      wrap.position.set(nx, ny, 0);
      const mesh = new THREE.Mesh(geo, nodeMat);
      mesh.userData.heroLayer = key;
      wrap.add(mesh);
      heroHitTargets.push(mesh);
      wrap.add(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 8, 32), haloMat));
      if (kind === 'octa') {
        wrap.add(
          new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(0.27, 0.27, 0.27)),
            new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.7 })
          )
        );
      }
      nodesGroup.add(wrap);
      nodes.push(wrap);
      spokePositions[i * 6 + 3] = nx;
      spokePositions[i * 6 + 4] = ny;
    }

    const spokeGeo = new THREE.BufferGeometry();
    spokeGeo.setAttribute('position', new THREE.BufferAttribute(spokePositions, 3));
    const spokeMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.22 });
    nodesGroup.add(new THREE.LineSegments(spokeGeo, spokeMat));

    heroLayers[key] = { key, group, ringMat, arc, arcMat, nodesGroup, nodeMat, haloMat, spokeMat, nodes, speed };
  }

  addHeroLayer({ key: 'backend', radius: 1.46, tube: 0.017, tilt: [0.95, 0.35, 0.15], color: 0xa48bff, speed: 0.28, nodeCount: 4, kind: 'box' });
  addHeroLayer({ key: 'realtime', radius: 1.8, tube: 0.015, tilt: [-0.72, 0.55, -0.45], color: 0x5cc8ff, speed: -0.36, nodeCount: 3, kind: 'sphere' });
  addHeroLayer({ key: 'vision', radius: 2.1, tube: 0.014, tilt: [0.32, -0.82, 0.68], color: 0x5eead4, speed: 0.21, nodeCount: 2, kind: 'octa' });

  function addPedestal(parent, radius = 2.4) {
    const ped = new THREE.Group();
    ped.position.y = -2.28;
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.06, 0.1, 64),
      new THREE.MeshStandardMaterial({ color: 0x141226, metalness: 0.78, roughness: 0.3 })
    );
    ped.add(disc);
    for (const [r, c, op] of [[radius * 0.72, 0x9b8cff, 0.35], [radius * 1.02, 0x5cc8ff, 0.25]]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.01, 8, 96),
        new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.06;
      ped.add(ring);
    }
    parent.add(ped);
    return ped;
  }
  addPedestal(heroGroup, 2.3);

  // =========================================================================
  // STATION 1: ASEAN DSE 2026 TROPHY OBELISK (10.4, 0.25, -15.5)
  // =========================================================================
  const trophyGroup = new THREE.Group();
  trophyGroup.position.set(10.4, 0.25, -15.5);
  scene.add(trophyGroup);

  const trophyLight = new THREE.PointLight(0xf6cf74, 28, 18);
  trophyLight.position.set(-2.5, 4.2, 3.2);
  trophyGroup.add(trophyLight);

  addPedestal(trophyGroup, 2.45);

  const obeliskMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4cf76,
    emissive: 0x6b4b12,
    emissiveIntensity: 0.45,
    metalness: 0.25,
    roughness: 0.1,
    transmission: 0.62,
    thickness: 0.85,
    ior: 1.54,
    clearcoat: 1,
  });
  const obelisk = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), obeliskMat);
  obelisk.scale.set(0.75, 1.85, 0.75);
  obelisk.position.y = 0.9;
  obelisk.add(
    new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.96, 0), 1),
      new THREE.LineBasicMaterial({ color: 0xffe8a3, transparent: true, opacity: 0.7 })
    )
  );
  trophyGroup.add(obelisk);

  const trophyHalo = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.02, 12, 96),
    new THREE.MeshStandardMaterial({ color: 0xf7d784, emissive: 0xd99b26, emissiveIntensity: 0.65, metalness: 0.85, roughness: 0.2 })
  );
  trophyHalo.position.y = 0.9;
  trophyHalo.rotation.set(1.15, 0.3, 0);
  trophyGroup.add(trophyHalo);

  // Orbiting analytics bars around the trophy obelisk
  const dataBarsGroup = new THREE.Group();
  dataBarsGroup.position.y = -0.3;
  trophyGroup.add(dataBarsGroup);
  const barHeights = [0.65, 1.05, 1.45, 0.9, 1.25, 1.7];
  barHeights.forEach((h, i) => {
    const a = (i / barHeights.length) * Math.PI * 2;
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, h, 0.18),
      new THREE.MeshStandardMaterial({
        color: i === 5 ? 0xf7d784 : 0x9b8cff,
        emissive: i === 5 ? 0xe0a42b : 0x5c4cd6,
        emissiveIntensity: 0.55,
        metalness: 0.65,
        roughness: 0.25,
      })
    );
    bar.position.set(Math.cos(a) * 1.9, h * 0.5 - 1.35, Math.sin(a) * 1.9);
    dataBarsGroup.add(bar);
  });

  // =========================================================================
  // STATION 2: 3D PROJECT EXHIBITION ARENA (-4.2, 0, -31.5)
  // =========================================================================
  const arenaGroup = new THREE.Group();
  arenaGroup.position.set(-4.2, 0, -31.5);
  scene.add(arenaGroup);

  const arenaLight = new THREE.PointLight(0xa69aff, 34, 24);
  arenaLight.position.set(0, 4.8, 5.5);
  arenaGroup.add(arenaLight);

  addPedestal(arenaGroup, 4.3);

  const carouselGroup = new THREE.Group();
  arenaGroup.add(carouselGroup);

  const cardShape = new THREE.Shape();
  const cw = 0.95;
  const ch = 1.25;
  const cr = 0.12;
  cardShape.moveTo(-cw + cr, -ch);
  cardShape.lineTo(cw - cr, -ch);
  cardShape.quadraticCurveTo(cw, -ch, cw, -ch + cr);
  cardShape.lineTo(cw, ch - cr);
  cardShape.quadraticCurveTo(cw, ch, cw - cr, ch);
  cardShape.lineTo(-cw + cr, ch);
  cardShape.quadraticCurveTo(-cw, ch, -cw, ch - cr);
  cardShape.lineTo(-cw, -ch + cr);
  cardShape.quadraticCurveTo(-cw, -ch, -cw + cr, -ch);
  const slabGeo = new THREE.ExtrudeGeometry(cardShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    curveSegments: 8,
  });
  slabGeo.translate(0, 0, -0.06);
  const faceGeo = new THREE.PlaneGeometry(1.72, 2.24);

  let projectCards = [];
  let selectedProjectIndex = 0;
  let carouselAngle = 0;
  let carouselTargetAngle = 0;

  function makeProjectTexture(p, index) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 640;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 512, 640);
    g.addColorStop(0, '#343055');
    g.addColorStop(1, '#121224');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 640);

    ctx.strokeStyle = 'rgba(178, 170, 245, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 640);
      ctx.stroke();
    }
    for (let y = 0; y < 640; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#bfb9f2';
    ctx.font = '18px monospace';
    ctx.fillText(String(index + 1).padStart(2, '0') + ' / ' + (p.language || 'SOURCE').toUpperCase(), 32, 48);

    const title = p.title || p.name;
    ctx.font = 'bold 34px sans-serif';
    ctx.fillStyle = '#f5f2ff';
    let line = '';
    let y = 108;
    for (const word of title.split(/[ _-]/)) {
      if (ctx.measureText(line + word).width > 440) {
        ctx.fillText(line.trim(), 32, y);
        y += 42;
        line = '';
      }
      line += word + ' ';
    }
    ctx.fillText(line.trim(), 32, y);

    const kind = (p.name + ' ' + p.description).toLowerCase();
    ctx.strokeStyle = '#9e8cff';
    ctx.fillStyle = '#7c6de0';
    ctx.lineWidth = 3;
    if (/vision|conveyor|detect|yolo/.test(kind)) {
      ctx.strokeRect(96, 268, 320, 200);
      for (const [bx, by, bw, bh] of [[126, 296, 95, 115], [272, 326, 110, 96]]) {
        ctx.strokeRect(bx, by, bw, bh);
        ctx.fillRect(bx, by - 12, 38, 6);
      }
      ctx.beginPath();
      ctx.moveTo(80, 380);
      ctx.lineTo(432, 380);
      ctx.stroke();
    } else if (/web|menu|interface|css/.test(kind)) {
      ctx.strokeRect(72, 262, 368, 222);
      ctx.fillRect(92, 282, 328, 14);
      for (let i = 0; i < 3; i++) {
        ctx.strokeRect(92 + i * 112, 324, 96, 96);
        ctx.fillRect(92 + i * 112, 436, 68, 6);
      }
    } else {
      const pts = [[115, 292], [395, 292], [256, 370], [115, 450], [395, 450]];
      for (const [px, py] of pts) {
        ctx.beginPath();
        ctx.moveTo(256, 370);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.fillStyle = '#242240';
        ctx.fillRect(px - 22, py - 22, 44, 44);
        ctx.strokeRect(px - 22, py - 22, 44, 44);
        ctx.fillStyle = '#c8bfff';
        ctx.fillRect(px - 6, py - 6, 12, 12);
      }
    }

    ctx.fillStyle = '#a5a0c8';
    ctx.font = '14px monospace';
    ctx.fillText(p.fork ? 'FORKED REPOSITORY' : 'PUBLIC REPOSITORY', 32, 545);
    ctx.fillStyle = '#dcd7f8';
    ctx.font = '17px monospace';
    const file = (p.files || []).find((f) => !String(f).startsWith('.')) || p.name + '/';
    ctx.fillText(String(file).slice(0, 36), 32, 586);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    return tex;
  }

  function clearProjectCards() {
    projectCards.forEach((c) => {
      carouselGroup.remove(c.group);
      c.tex.dispose();
      c.glass.material.dispose();
      c.face.material.dispose();
      c.back.material.dispose();
      c.edge.geometry.dispose();
      c.edge.material.dispose();
    });
    projectCards = [];
  }

  function setProjects(projects) {
    clearProjectCards();
    carouselAngle = carouselTargetAngle = 0;
    selectedProjectIndex = 0;
    const count = Math.max(projects.length, 1);
    const radius = count <= 3 ? 3.1 : 3.55;
    projects.forEach((p, i) => {
      const group = new THREE.Group();
      const a = (i * Math.PI * 2) / count;
      group.position.set(Math.sin(a) * radius, 0.25, Math.cos(a) * radius);
      group.rotation.y = a;

      const glass = new THREE.Mesh(
        slabGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xc2b8ff,
          roughness: 0.14,
          metalness: 0.1,
          transmission: 0.56,
          thickness: 0.3,
          ior: 1.45,
          clearcoat: 1,
          envMapIntensity: 1.4,
        })
      );
      glass.userData.projectIndex = i;
      group.add(glass);

      const tex = makeProjectTexture(p, i);
      const face = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 1 }));
      face.position.z = 0.105;
      face.userData.projectIndex = i;
      group.add(face);

      const back = new THREE.Mesh(
        faceGeo,
        new THREE.MeshStandardMaterial({ map: tex, color: 0x9b94be, metalness: 0.2, roughness: 0.4, transparent: true, opacity: 0.3 })
      );
      back.rotation.y = Math.PI;
      back.position.z = -0.105;
      group.add(back);

      const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(slabGeo, 25),
        new THREE.LineBasicMaterial({ color: 0xb9a7ff, transparent: true, opacity: 0.55 })
      );
      group.add(edge);

      carouselGroup.add(group);
      projectCards.push({ group, glass, face, back, edge, tex });
    });
  }

  function selectProject(index) {
    if (!projectCards.length) return;
    selectedProjectIndex = Math.max(0, Math.min(index, projectCards.length - 1));
    const raw = (-selectedProjectIndex * Math.PI * 2) / projectCards.length;
    carouselTargetAngle = raw + Math.round((carouselAngle - raw) / (Math.PI * 2)) * Math.PI * 2;
    if (reduced.matches) carouselAngle = carouselTargetAngle;
  }

  // =========================================================================
  // STATION 3: JOURNEY & DUAL-UNIVERSITY NEXUS (9.8, 0.3, -47.0)
  // =========================================================================
  const journeyGroup = new THREE.Group();
  journeyGroup.position.set(9.8, 0.3, -47.0);
  scene.add(journeyGroup);

  const journeyLight = new THREE.PointLight(0x5eead4, 24, 20);
  journeyLight.position.set(-2.5, 4.5, 4.0);
  journeyGroup.add(journeyLight);

  addPedestal(journeyGroup, 3.1);

  // Two interlocking architectural monoliths (UIT Software Engineering & MIT Business)
  const towerGeo1 = new THREE.BoxGeometry(0.88, 3.4, 0.88);
  const tower1 = new THREE.Mesh(
    towerGeo1,
    new THREE.MeshPhysicalMaterial({
      color: 0x7b6ef6,
      metalness: 0.15,
      roughness: 0.16,
      transmission: 0.64,
      thickness: 0.8,
      clearcoat: 1,
    })
  );
  tower1.position.set(-0.95, -0.45, -0.3);
  tower1.add(new THREE.LineSegments(new THREE.EdgesGeometry(towerGeo1), new THREE.LineBasicMaterial({ color: 0xc8bfff, transparent: true, opacity: 0.65 })));
  journeyGroup.add(tower1);

  const towerGeo2 = new THREE.BoxGeometry(0.88, 2.75, 0.88);
  const tower2 = new THREE.Mesh(
    towerGeo2,
    new THREE.MeshPhysicalMaterial({
      color: 0x5cc8ff,
      metalness: 0.15,
      roughness: 0.16,
      transmission: 0.64,
      thickness: 0.8,
      clearcoat: 1,
    })
  );
  tower2.position.set(0.95, -0.78, 0.35);
  tower2.add(new THREE.LineSegments(new THREE.EdgesGeometry(towerGeo2), new THREE.LineBasicMaterial({ color: 0xa4e6ff, transparent: true, opacity: 0.65 })));
  journeyGroup.add(tower2);

  // Floating skill constellation cubes orbiting the twin spires
  const skillOrbitGroup = new THREE.Group();
  skillOrbitGroup.position.y = 1.65;
  journeyGroup.add(skillOrbitGroup);
  const skillColors = [0xa48bff, 0x5cc8ff, 0x7b6ef6, 0x5eead4, 0xf6cf74];
  const skillCubes = skillColors.map((col, idx) => {
    const a = (idx / skillColors.length) * Math.PI * 2;
    const cube = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.26, 0),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.22 })
    );
    cube.position.set(Math.cos(a) * 2.1, Math.sin(a * 2) * 0.35, Math.sin(a) * 2.1);
    skillOrbitGroup.add(cube);
    return cube;
  });

  // =========================================================================
  // STATION 4: ABOUT & CONTACT SIGNAL BEACON (3.8, 0.35, -64.0)
  // =========================================================================
  const contactGroup = new THREE.Group();
  contactGroup.position.set(3.8, 0.35, -64.0);
  scene.add(contactGroup);

  const contactLight = new THREE.PointLight(0x9e8cff, 28, 22);
  contactLight.position.set(0, 5.2, 3.5);
  contactGroup.add(contactLight);

  addPedestal(contactGroup, 3.0);

  const beaconCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.65, 0),
    new THREE.MeshStandardMaterial({
      color: 0xd6ceff,
      emissive: 0x8d7bff,
      emissiveIntensity: 1.25,
      metalness: 0.35,
      roughness: 0.18,
    })
  );
  beaconCore.position.y = 1.55;
  contactGroup.add(beaconCore);

  const beaconSpire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.22, 4.4, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x9b8cff, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  beaconSpire.position.y = 1.4;
  contactGroup.add(beaconSpire);

  const beaconRings = [1.2, 1.85, 2.5].map((r, i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.015, 10, 96),
      new THREE.MeshBasicMaterial({ color: i === 1 ? 0x5cc8ff : 0xa48bff, transparent: true, opacity: 0.6 })
    );
    ring.position.y = 1.55;
    ring.rotation.x = Math.PI / 2 + (i - 1) * 0.35;
    contactGroup.add(ring);
    return ring;
  });

  // =========================================================================
  // AMBIENT VOLUMETRIC STARFIELD ALONG THE CORRIDOR
  // =========================================================================
  const starCount = 460;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 44;
    starPos[i * 3 + 1] = Math.random() * 14 - 2.0;
    starPos[i * 3 + 2] = 14 - Math.random() * 92;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      color: 0xcbc2ff,
      size: 0.07,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(stars);

  // =========================================================================
  // CAMERA FLIGHT, INTERACTION & RENDER LOOP
  // =========================================================================
  let scrollTarget = 0;
  let scrollCurrent = 0;
  let activeStation = 0;
  let pointerX = 0;
  let pointerY = 0;
  let lookYaw = 0;
  let lookPitch = 0;
  let velYaw = 0;
  let velPitch = 0;
  let dragging = false;
  let downPos = null;
  let lastPos = null;
  let movedDist = 0;
  let lost = false;
  let raf = 0;
  let last = performance.now();
  let elapsed = 0;

  const camPos = new THREE.Vector3();
  const lookPos = new THREE.Vector3();
  const offsetVec = new THREE.Vector3();

  function setHeroMode(mode) {
    if (!HERO_MODES[mode]) return;
    heroMode = mode;
    heroTargetColor.setHex(HERO_MODES[mode].color);
    onSelectHeroMode?.(mode);
  }

  function setScrollProgress(p) {
    scrollTarget = THREE.MathUtils.clamp(p, 0, 1);
    const stationIdx = Math.min(STATIONS.length - 1, Math.round(scrollTarget * (STATIONS.length - 1)));
    if (stationIdx !== activeStation) {
      activeStation = stationIdx;
      onStationChange?.(stationIdx, STATIONS[stationIdx].id);
    }
  }

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / Math.max(innerHeight, 1);
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);

  // Drag anywhere on the 3D background (or canvas) to orbit/look around; click 3D objects to interact
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  window.addEventListener('pointerdown', (e) => {
    // Ignore drags starting on interactive UI controls/links/buttons/inputs
    if (e.target.closest('a,button,input,select,summary,.glass-interactive')) return;
    dragging = true;
    downPos = { x: e.clientX, y: e.clientY };
    lastPos = { x: e.clientX, y: e.clientY };
    movedDist = 0;
    velYaw = 0;
    velPitch = 0;
    document.body.classList.add('world-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      pointerX = e.clientX / Math.max(innerWidth, 1) - 0.5;
      pointerY = e.clientY / Math.max(innerHeight, 1) - 0.5;
    }
    if (dragging && lastPos) {
      const dx = e.clientX - lastPos.x;
      const dy = e.clientY - lastPos.y;
      movedDist += Math.hypot(dx, dy);
      velYaw = dx * 0.0055;
      velPitch = dy * 0.004;
      lookYaw = THREE.MathUtils.clamp(lookYaw + velYaw, -1.25, 1.25);
      lookPitch = THREE.MathUtils.clamp(lookPitch + velPitch, -0.55, 0.55);
      lastPos = { x: e.clientX, y: e.clientY };
    }
  });

  function finishPointer(e) {
    if (!dragging) return;
    dragging = false;
    document.body.classList.remove('world-dragging');
    if (downPos && movedDist < 7 && !e.target.closest('a,button,input,select,summary,.glass-interactive')) {
      ndc.set((e.clientX / Math.max(innerWidth, 1)) * 2 - 1, -(e.clientY / Math.max(innerHeight, 1)) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const projectMeshes = projectCards.flatMap((c) => [c.glass, c.face]);
      const pHit = raycaster.intersectObjects(projectMeshes, false)[0];
      if (pHit && Number.isInteger(pHit.object.userData.projectIndex)) {
        const idx = pHit.object.userData.projectIndex;
        selectProject(idx);
        onSelectProject?.(idx);
      } else {
        const hHit = raycaster.intersectObjects(heroHitTargets, false)[0];
        if (hHit?.object?.userData?.heroLayer) {
          const layer = hHit.object.userData.heroLayer;
          setHeroMode(heroMode === layer ? 'overview' : layer);
        }
      }
    }
    downPos = null;
    lastPos = null;
  }

  window.addEventListener('pointerup', finishPointer);
  window.addEventListener('pointercancel', finishPointer);

  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    host.hidden = true;
    document.body.classList.remove('world-active');
  });

  function draw(now) {
    if (lost) return;
    raf = requestAnimationFrame(draw);
    if (document.hidden) {
      last = now;
      return;
    }
    const dt = Math.min((now - last) / 1000, 0.05) || 0.016;
    last = now;
    const isReduced = reduced.matches;
    if (!isReduced) elapsed += dt;

    // Smooth camera scroll flight with safe finite [0, 0.9999] clamping
    if (!Number.isFinite(scrollCurrent)) scrollCurrent = 0;
    const safeTarget = Number.isFinite(scrollTarget) ? scrollTarget : 0;
    scrollCurrent = isReduced ? safeTarget : THREE.MathUtils.damp(scrollCurrent, safeTarget, 6.2, dt);
    const curveU = Math.max(0, Math.min(0.9999, Number.isFinite(scrollCurrent) ? scrollCurrent : 0));
    const isMobile = innerWidth < 900;
    const activeCamCurve = isMobile ? mobileCamCurve : camCurve;
    const activeLookCurve = isMobile ? mobileLookCurve : lookCurve;
    activeCamCurve.getPointAt(curveU, camPos);
    activeLookCurve.getPointAt(curveU, lookPos);

    if (!dragging) {
      lookYaw += velYaw;
      lookPitch += velPitch;
      velYaw *= 0.91;
      velPitch *= 0.91;
      lookYaw = THREE.MathUtils.damp(lookYaw, 0, 1.3, dt);
      lookPitch = THREE.MathUtils.damp(lookPitch, 0, 1.3, dt);
    }

    // Apply subtle parallax + user drag look offset around current station target
    offsetVec.copy(camPos).sub(lookPos);
    const yawAngle = lookYaw + (isReduced ? 0 : -pointerX * 0.24);
    const cosY = Math.cos(yawAngle);
    const sinY = Math.sin(yawAngle);
    const rx = offsetVec.x * cosY - offsetVec.z * sinY;
    const rz = offsetVec.x * sinY + offsetVec.z * cosY;
    offsetVec.x = rx;
    offsetVec.z = rz;
    offsetVec.y += lookPitch * 1.9 + (isReduced ? 0 : pointerY * 0.45);
    camera.position.copy(lookPos).add(offsetVec);
    camera.lookAt(lookPos);

    // Rail pulse animation (clamped strictly inside [0, 0.9999])
    const pulseT = Math.max(0, Math.min(0.9999, ((elapsed * 0.14) % 1 + 1) % 1));
    railCurve.getPointAt(pulseT, railPulse.position);

    // Station 0: Hero Kinetic Core
    const modeCfg = HERO_MODES[heroMode];
    heroKeyLight.color.lerp(heroTargetColor, isReduced ? 1 : 0.08);
    innerCoreMat.emissive.lerp(heroTargetColor, isReduced ? 1 : 0.08);
    if (!isReduced) {
      innerCore.rotation.y += dt * 0.55;
      innerCore.rotation.x += dt * 0.26;
      crystalShell.rotation.y -= dt * 0.22;
      cage.rotation.y += dt * 0.12;
      coreGroup.position.y = Math.sin(elapsed * 1.4) * 0.06;
    }
    const targetHeroRx = modeCfg.rx + (isReduced ? 0 : pointerY * 0.14);
    const targetHeroRy = modeCfg.ry + (isReduced ? 0 : Math.sin(elapsed * 0.35) * 0.14 + pointerX * 0.2);
    heroGroup.rotation.x = isReduced ? targetHeroRx : THREE.MathUtils.damp(heroGroup.rotation.x, targetHeroRx, 4.5, dt);
    heroGroup.rotation.y = isReduced ? targetHeroRy : THREE.MathUtils.damp(heroGroup.rotation.y, targetHeroRy, 4.5, dt);

    Object.values(heroLayers).forEach((l) => {
      const isFocused = heroMode === 'overview' || heroMode === l.key;
      const isOnly = heroMode === l.key;
      if (!isReduced) {
        l.nodesGroup.rotation.z += dt * l.speed * (isOnly ? 1.35 : 1);
        l.arc.rotation.z -= dt * l.speed * 1.45;
      }
      l.nodes.forEach((n) => {
        if (!isReduced) {
          n.rotation.x += dt * 0.85;
          n.rotation.y += dt * 0.7;
        }
        const ns = isOnly ? 1.24 : isFocused ? 1 : 0.78;
        n.scale.setScalar(isReduced ? ns : THREE.MathUtils.damp(n.scale.x, ns, 7, dt));
      });
      l.ringMat.opacity = THREE.MathUtils.damp(l.ringMat.opacity, isOnly ? 1 : isFocused ? 0.85 : 0.28, 7, dt);
      l.arcMat.opacity = THREE.MathUtils.damp(l.arcMat.opacity, isOnly ? 0.95 : isFocused ? 0.68 : 0.18, 7, dt);
      l.nodeMat.opacity = THREE.MathUtils.damp(l.nodeMat.opacity, isFocused ? 0.98 : 0.35, 7, dt);
      l.haloMat.opacity = THREE.MathUtils.damp(l.haloMat.opacity, isOnly ? 0.75 : isFocused ? 0.38 : 0.1, 7, dt);
      l.spokeMat.opacity = THREE.MathUtils.damp(l.spokeMat.opacity, isOnly ? 0.45 : isFocused ? 0.2 : 0.05, 7, dt);
    });

    // Station 1: ASEAN Trophy Obelisk
    if (!isReduced) {
      obelisk.rotation.y += dt * 0.45;
      obelisk.position.y = 0.9 + Math.sin(elapsed * 1.5) * 0.1;
      trophyHalo.rotation.z += dt * 0.35;
      dataBarsGroup.rotation.y -= dt * 0.22;
    }

    // Station 2: Project Exhibition Arena
    carouselAngle = isReduced ? carouselTargetAngle : THREE.MathUtils.damp(carouselAngle, carouselTargetAngle, 5.2, dt);
    carouselGroup.rotation.y = carouselAngle;
    projectCards.forEach((c, i) => {
      const active = i === selectedProjectIndex;
      const scale = active ? 1.15 : 0.82;
      c.group.scale.setScalar(isReduced ? scale : THREE.MathUtils.damp(c.group.scale.x, scale, 7, dt));
      c.group.position.y = THREE.MathUtils.damp(c.group.position.y, active ? 0.55 : 0.15, 7, dt);
      c.edge.material.opacity = active ? 0.95 : 0.2;
      c.face.material.opacity = active ? 1 : 0.42;
      c.glass.material.emissive.setHex(active ? 0x261d45 : 0x000000);
    });

    // Station 3: Journey Towers & Skill Constellation
    if (!isReduced) {
      skillOrbitGroup.rotation.y += dt * 0.32;
      skillCubes.forEach((c, idx) => {
        c.rotation.x += dt * 0.7;
        c.rotation.y += dt * (0.6 + idx * 0.1);
      });
    }

    // Station 4: Contact Signal Beacon
    if (!isReduced) {
      beaconCore.rotation.y += dt * 0.65;
      beaconCore.position.y = 1.55 + Math.sin(elapsed * 1.6) * 0.1;
      beaconRings.forEach((r, idx) => {
        r.rotation.z += dt * (0.28 + idx * 0.14) * (idx % 2 === 0 ? 1 : -1);
      });
    }

    renderer.render(scene, camera);
  }

  resize();
  document.body.classList.add('world-active');
  raf = requestAnimationFrame(draw);

  return {
    STATIONS,
    setScrollProgress,
    setHeroMode,
    setProjects,
    selectProject,
  };
}
