import * as THREE from '/vendor/three/three.module.js';

/**
 * 1) LOGIN PAGE: 3D Hooded Sentinel Archer Statue that tracks the mouse cursor,
 *    and turns away to the left while the operator types a password.
 */
export function createStatueScene(container) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050706, 0.08);

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(0, 0.55, 6.4);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Materials — obsidian, layered dark olive greens, matte stone grey, crisp white
  const basaltMat = new THREE.MeshStandardMaterial({
    color: 0x181d1a,
    roughness: 0.58,
    metalness: 0.22,
    flatShading: true,
  });

  const hoodClothMat = new THREE.MeshStandardMaterial({
    color: 0x26331e,
    roughness: 0.65,
    metalness: 0.18,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  const hoodInnerShadowMat = new THREE.MeshStandardMaterial({
    color: 0x070a08,
    roughness: 0.92,
    metalness: 0.05,
  });

  const darkOliveMat = new THREE.MeshStandardMaterial({
    color: 0x1b2615,
    roughness: 0.52,
    metalness: 0.3,
    flatShading: true,
  });

  const oliveBowMat = new THREE.MeshStandardMaterial({
    color: 0x4b5e36,
    roughness: 0.36,
    metalness: 0.45,
    flatShading: true,
  });

  const quiverMat = new THREE.MeshStandardMaterial({
    color: 0x2d3a22,
    roughness: 0.6,
    metalness: 0.22,
    flatShading: true,
  });

  const paleStoneMat = new THREE.MeshStandardMaterial({
    color: 0x9aa39c,
    roughness: 0.4,
    metalness: 0.14,
    flatShading: true,
  });

  const whiteGlowMat = new THREE.MeshBasicMaterial({
    color: 0xf4f7f4,
    transparent: true,
    opacity: 0.92,
  });

  const fletchMat = new THREE.MeshStandardMaterial({
    color: 0xe6ece5,
    roughness: 0.5,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });

  const wireAccentMat = new THREE.LineBasicMaterial({
    color: 0x7c945c,
    transparent: true,
    opacity: 0.3,
  });

  // Lighting
  scene.add(new THREE.AmbientLight(0x2a3328, 1.35));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(3, 4.5, 4);
  scene.add(keyLight);

  const oliveRimLight = new THREE.PointLight(0x6e8b48, 8.5, 16);
  oliveRimLight.position.set(-3.2, 2.2, -1.5);
  scene.add(oliveRimLight);

  const cursorLight = new THREE.PointLight(0xeef5ea, 5.5, 12);
  cursorLight.position.set(0, 1.2, 3.8);
  scene.add(cursorLight);

  // Root statue assembly
  const statueRoot = new THREE.Group();
  statueRoot.position.set(0, -0.35, 0);
  scene.add(statueRoot);

  // --- Stepped Classical Plinth ---
  const plinthBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.36, 0.32, 8),
    basaltMat
  );
  plinthBase.position.y = -1.65;
  statueRoot.add(plinthBase);

  const plinthMid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.04, 0.24, 8),
    darkOliveMat
  );
  plinthMid.position.y = -1.37;
  statueRoot.add(plinthMid);

  const plinthTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.78, 0.18, 8),
    basaltMat
  );
  plinthTop.position.y = -1.16;
  statueRoot.add(plinthTop);

  const plinthRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.012, 8, 48),
    whiteGlowMat
  );
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = -1.25;
  statueRoot.add(plinthRing);

  // --- Cloaked Torso & Shoulders ---
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = -0.55;
  statueRoot.add(torsoGroup);

  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.48, 1.08, 8),
    darkOliveMat
  );
  chest.scale.set(1.18, 1, 0.74);
  torsoGroup.add(chest);

  // Cloak mantle draped over shoulders
  const mantle = new THREE.Mesh(
    new THREE.ConeGeometry(1.18, 0.94, 9, 1, true),
    hoodClothMat
  );
  mantle.position.set(0, 0.16, -0.04);
  mantle.scale.set(1.08, 1, 0.8);
  torsoGroup.add(mantle);

  // Draped cowl collar around neck
  const cowlCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.14, 7, 14),
    hoodClothMat
  );
  cowlCollar.rotation.x = Math.PI / 2 + 0.18;
  cowlCollar.position.set(0, 0.56, 0.04);
  torsoGroup.add(cowlCollar);

  // Quiver strap across chest
  const strap = new THREE.Mesh(
    new THREE.TorusGeometry(0.67, 0.045, 6, 20, Math.PI * 1.15),
    paleStoneMat
  );
  strap.position.set(0.02, 0.02, 0.14);
  strap.rotation.set(0.42, 0.25, -0.78);
  torsoGroup.add(strap);

  // --- Quiver Filled with Arrows on Back (peeking over left/right shoulder) ---
  const quiverGroup = new THREE.Group();
  quiverGroup.position.set(-0.56, 0.25, -0.52);
  quiverGroup.rotation.set(0.18, 0.15, 0.46);
  torsoGroup.add(quiverGroup);

  // Quiver body
  const quiverTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.12, 1.25, 8),
    quiverMat
  );
  quiverGroup.add(quiverTube);

  // Quiver rim band
  const quiverRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.175, 0.024, 6, 12),
    basaltMat
  );
  quiverRim.rotation.x = Math.PI / 2;
  quiverRim.position.y = 0.61;
  quiverGroup.add(quiverRim);

  // 7 Arrows tucked inside the quiver with visible shafts & white fletching feathers
  const arrowOffsets = [
    [0, 0, 0],
    [0.06, 0.04, 0.05],
    [-0.06, 0.02, 0.04],
    [0.05, 0.07, -0.05],
    [-0.05, 0.06, -0.04],
    [0.0, 0.09, -0.07],
    [0.02, -0.01, 0.07],
  ];

  arrowOffsets.forEach(([ax, ay, az], idx) => {
    const arrowUnit = new THREE.Group();
    arrowUnit.position.set(ax, 0.78 + ay, az);
    arrowUnit.rotation.z = (idx - 3) * 0.045;
    arrowUnit.rotation.x = ((idx % 3) - 1) * 0.04;

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.68, 6),
      paleStoneMat
    );
    arrowUnit.add(shaft);

    // Three fletching vanes at the top of each arrow
    for (let v = 0; v < 3; v++) {
      const vane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.065, 0.18),
        fletchMat
      );
      const angle = (v * Math.PI * 2) / 3;
      vane.position.set(Math.cos(angle) * 0.032, 0.22, Math.sin(angle) * 0.032);
      vane.rotation.y = -angle;
      arrowUnit.add(vane);
    }

    quiverGroup.add(arrowUnit);
  });

  // --- 3D Recurve Bow held diagonally across the Sentinel ---
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0.84, 0.05, 0.42);
  bowGroup.rotation.set(0.08, -0.28, -0.26);
  torsoGroup.add(bowGroup);

  const bowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 1.38, -0.05),
    new THREE.Vector3(0.06, 1.12, 0.02),
    new THREE.Vector3(0.28, 0.58, 0.05),
    new THREE.Vector3(0.22, 0.0, 0.06),
    new THREE.Vector3(0.28, -0.58, 0.05),
    new THREE.Vector3(0.06, -1.12, 0.02),
    new THREE.Vector3(-0.18, -1.38, -0.05),
  ]);

  const bowLimb = new THREE.Mesh(
    new THREE.TubeGeometry(bowCurve, 36, 0.044, 7, false),
    oliveBowMat
  );
  bowGroup.add(bowLimb);

  const bowGrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.34, 8),
    basaltMat
  );
  bowGrip.position.set(0.22, 0, 0.06);
  bowGroup.add(bowGrip);

  const stringGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.18, 1.36, -0.05),
    new THREE.Vector3(-0.18, -1.36, -0.05),
  ]);
  const bowString = new THREE.Line(
    stringGeo,
    new THREE.LineBasicMaterial({ color: 0xf5f7f5, transparent: true, opacity: 0.9 })
  );
  bowGroup.add(bowString);

  const arrowShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 1.35, 6),
    paleStoneMat
  );
  arrowShaft.rotation.z = Math.PI / 2;
  arrowShaft.position.set(0.22, 0.06, 0.1);
  bowGroup.add(arrowShaft);

  const arrowHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.048, 0.16, 4),
    whiteGlowMat
  );
  arrowHead.rotation.z = -Math.PI / 2;
  arrowHead.position.set(0.93, 0.06, 0.1);
  bowGroup.add(arrowHead);

  // Neck
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 0.44, 8),
    hoodInnerShadowMat
  );
  neck.position.set(0, 0.68, 0.02);
  torsoGroup.add(neck);

  // --- Hooded Sentinel Head (tracks cursor / looks left for password) ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.04, 0.04);
  torsoGroup.add(headPivot);

  // Dark inner shadow ONLY on the upper scalp/forehead under the hood (hides bald head)
  const shadowCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hoodInnerShadowMat
  );
  shadowCrown.scale.set(0.9, 1.0, 0.92);
  shadowCrown.position.set(0, 0.24, 0.04);
  headPivot.add(shadowCrown);

  // Sculpted visible face (cheeks, brow, jaw) emerging clearly from the triangular hood
  const faceMask = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.26, 0.56, 6),
    paleStoneMat
  );
  faceMask.scale.set(0.94, 1, 0.86);
  faceMask.position.set(0, 0.1, 0.14);
  headPivot.add(faceMask);

  const jaw = new THREE.Mesh(
    new THREE.ConeGeometry(0.27, 0.34, 6),
    paleStoneMat
  );
  jaw.rotation.x = Math.PI;
  jaw.scale.set(0.94, 1, 0.82);
  jaw.position.set(0, -0.2, 0.16);
  headPivot.add(jaw);

  // Higher-placed nose bridge
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.28, 4),
    paleStoneMat
  );
  nose.rotation.x = Math.PI * 0.12;
  nose.position.set(0, 0.18, 0.44);
  headPivot.add(nose);

  // Higher-placed glowing eyes beneath the triangular hood brow
  const leftEye = new THREE.Mesh(
    new THREE.BoxGeometry(0.145, 0.034, 0.05),
    whiteGlowMat
  );
  leftEye.position.set(-0.15, 0.29, 0.42);
  leftEye.rotation.z = -0.09;
  headPivot.add(leftEye);

  const rightEye = new THREE.Mesh(
    new THREE.BoxGeometry(0.145, 0.034, 0.05),
    whiteGlowMat
  );
  rightEye.position.set(0.15, 0.29, 0.42);
  rightEye.rotation.z = 0.09;
  headPivot.add(rightEye);

  // --- Closed Top & Triangular-Front Sculpted Hood (face clearly visible) ---
  // 1) Back & side hood shell — open in the front (+Z) around phi = PI/2 so face is fully visible
  const hoodShell = new THREE.Mesh(
    new THREE.SphereGeometry(
      0.62,
      16,
      12,
      Math.PI * 0.8,
      Math.PI * 1.4,
      0,
      Math.PI * 0.86
    ),
    hoodClothMat
  );
  hoodShell.scale.set(1.02, 1.12, 1.12);
  hoodShell.position.set(0, 0.24, 0.02);
  headPivot.add(hoodShell);

  // 2) Closed top roof over the crown (seals top-front completely above the eyes)
  const hoodRoof = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
    hoodClothMat
  );
  hoodRoof.scale.set(1.02, 1.1, 1.12);
  hoodRoof.position.set(0, 0.26, 0.02);
  headPivot.add(hoodRoof);

  // 3) Swept-back pointed hood tail/peak
  const hoodBackPeak = new THREE.Mesh(
    new THREE.ConeGeometry(0.58, 1.0, 6),
    hoodClothMat
  );
  hoodBackPeak.rotation.x = -Math.PI * 0.42;
  hoodBackPeak.scale.set(1.0, 1, 0.86);
  hoodBackPeak.position.set(0, 0.52, -0.34);
  headPivot.add(hoodBackPeak);

  // 4) Sharp TRIANGULAR front cowl walls flanking the face
  const leftFrontSlope = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.92, 0.46),
    hoodClothMat
  );
  leftFrontSlope.position.set(-0.38, 0.3, 0.24);
  leftFrontSlope.rotation.z = -0.44;
  leftFrontSlope.rotation.y = 0.28;
  headPivot.add(leftFrontSlope);

  const rightFrontSlope = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.92, 0.46),
    hoodClothMat
  );
  rightFrontSlope.position.set(0.38, 0.3, 0.24);
  rightFrontSlope.rotation.z = 0.44;
  rightFrontSlope.rotation.y = -0.28;
  headPivot.add(rightFrontSlope);

  // Forward-pointing triangular hood visor/peak high over the brow
  const frontApexCap = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.56, 3),
    hoodClothMat
  );
  frontApexCap.rotation.x = Math.PI * 0.45;
  frontApexCap.rotation.y = Math.PI;
  frontApexCap.scale.set(1.2, 1, 0.48);
  frontApexCap.position.set(0, 0.64, 0.34);
  headPivot.add(frontApexCap);

  // Crisp triangular rim framing the open face
  const triRimGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.46, -0.14, 0.44),
    new THREE.Vector3(0, 0.72, 0.56),
    new THREE.Vector3(0.46, -0.14, 0.44),
  ]);
  const triRimLine = new THREE.Line(
    triRimGeo,
    new THREE.LineBasicMaterial({ color: 0xa6bc8a, transparent: true, opacity: 0.75 })
  );
  headPivot.add(triRimLine);

  // Geometric aura wireframe
  const headWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.06, 0)),
    wireAccentMat
  );
  headWire.position.set(0, 0.24, 0);
  headPivot.add(headWire);

  // --- Architectural Halo Rings Behind Statue ---
  const haloGroup = new THREE.Group();
  haloGroup.position.set(0, 0.62, -0.95);
  statueRoot.add(haloGroup);

  haloGroup.add(
    new THREE.Mesh(
      new THREE.TorusGeometry(1.82, 0.014, 8, 64),
      new THREE.MeshBasicMaterial({
        color: 0x6f874f,
        transparent: true,
        opacity: 0.52,
      })
    )
  );

  haloGroup.add(
    new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.01, 8, 64),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.32,
      })
    )
  );

  // Flanking Minimalist Classical Columns
  function makeColumn(x, z, scale) {
    const col = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.25, 3.2, 8),
      basaltMat
    );
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.16, 0.62),
      darkOliveMat
    );
    cap.position.y = 1.65;
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.2, 0.66),
      darkOliveMat
    );
    base.position.y = -1.65;
    col.add(shaft, cap, base);
    col.position.set(x, -0.25, z);
    col.scale.setScalar(scale);
    return col;
  }

  scene.add(makeColumn(-2.7, -2.1, 0.92), makeColumn(2.7, -2.1, 0.92));

  // Floating subtle motes
  const moteCount = 130;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 9;
    motePos[i * 3 + 1] = (Math.random() - 0.5) * 6;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      color: 0x8da66a,
      size: 0.032,
      transparent: true,
      opacity: 0.5,
    })
  );
  scene.add(motes);

  // Cursor tracking & password look-away state
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let lookAwayLeft = false;

  const onPointerMove = (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    pointer.tx = Math.max(-1, Math.min(1, nx));
    pointer.ty = Math.max(-1, Math.min(1, ny));
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  let rafId = null;
  let running = false;
  const clock = new THREE.Clock();

  function animate() {
    if (!running) return;
    rafId = requestAnimationFrame(animate);

    const t = clock.getElapsedTime();

    const targetX = lookAwayLeft ? -1.35 : pointer.tx;
    const targetY = lookAwayLeft ? -0.18 : pointer.ty;

    pointer.x += (targetX - pointer.x) * 0.085;
    pointer.y += (targetY - pointer.y) * 0.085;

    headPivot.rotation.y = pointer.x * 0.68;
    headPivot.rotation.x = -pointer.y * 0.32;

    torsoGroup.rotation.y = pointer.x * 0.22;
    torsoGroup.rotation.x = -pointer.y * 0.07;

    statueRoot.position.y = -0.35 + Math.sin(t * 1.1) * 0.045;
    headWire.rotation.y = t * 0.26;
    headWire.rotation.z = Math.sin(t * 0.4) * 0.14;

    haloGroup.rotation.z = t * 0.08;
    haloGroup.rotation.y = pointer.x * 0.16;
    haloGroup.rotation.x = -pointer.y * 0.1;

    cursorLight.position.x = pointer.x * 3.4;
    cursorLight.position.y = 0.8 + pointer.y * 2.2;

    camera.position.x = pointer.x * 0.32;
    camera.position.y = 0.55 + pointer.y * 0.2;
    camera.lookAt(0, 0.35, 0);

    motes.rotation.y = t * 0.025;

    renderer.render(scene, camera);
  }

  function resize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  window.addEventListener('resize', resize);

  return {
    start() {
      if (running) return;
      running = true;
      resize();
      clock.start();
      animate();
    },
    stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    },
    setLookAway(active) {
      lookAwayLeft = Boolean(active);
    },
    resize,
  };
}

/**
 * Real-world Earth continent polygon outlines (lon, lat) for accurate landmass rendering.
 */
const EARTH_POLYGONS = [
  // North America
  [
    [-168, 66], [-162, 70], [-140, 70], [-125, 70], [-110, 68], [-94, 69],
    [-80, 63], [-64, 60], [-55, 52], [-66, 44], [-71, 41], [-76, 35],
    [-81, 25], [-83, 30], [-90, 29], [-97, 26], [-97, 19], [-88, 21],
    [-84, 10], [-78, 8], [-85, 11], [-93, 15], [-105, 20], [-111, 24],
    [-117, 32], [-124, 41], [-125, 49], [-136, 58], [-150, 60], [-162, 55],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-32, 68], [-20, 76], [-26, 82], [-50, 82],
    [-68, 76], [-56, 68],
  ],
  // South America
  [
    [-78, 9], [-72, 11], [-62, 10], [-50, 1], [-35, -6], [-38, -14],
    [-41, -22], [-52, -33], [-64, -41], [-67, -54], [-74, -52], [-72, -38],
    [-71, -18], [-81, -5], [-79, 2],
  ],
  // Europe (mainland + Scandinavia)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 58],
    [5, 61], [14, 68], [28, 71], [42, 67], [60, 68], [58, 52], [44, 46],
    [30, 46], [26, 41], [20, 40], [16, 45], [12, 44], [8, 44], [3, 42],
    [-5, 36],
  ],
  // UK & Ireland
  [
    [-6, 50], [1, 51], [-2, 58], [-6, 57], [-10, 52],
  ],
  // Africa
  [
    [-17, 15], [-12, 27], [-6, 35], [10, 37], [12, 33], [25, 32], [33, 31],
    [39, 20], [43, 12], [51, 11], [41, -2], [40, -15], [33, -26], [20, -35],
    [15, -26], [12, -6], [9, 4], [1, 6], [-8, 5], [-16, 11],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -13], [48, -13], [44, -20],
  ],
  // Asia
  [
    [27, 41], [42, 42], [50, 40], [60, 52], [62, 69], [85, 73], [115, 73],
    [142, 72], [170, 66], [162, 58], [142, 54], [135, 43], [128, 35],
    [122, 39], [122, 31], [114, 22], [108, 16], [104, 10], [101, 2],
    [98, 14], [91, 22], [80, 14], [77, 8], [72, 21], [66, 25], [56, 26],
    [59, 22], [44, 13], [35, 29], [35, 36],
  ],
  // Japan
  [
    [130, 31], [136, 34], [141, 36], [144, 44], [140, 42], [135, 36],
  ],
  // Indonesia
  [
    [96, 5], [105, -6], [118, -8], [118, 4], [109, 2], [102, 1],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [150, -22],
    [153, -28], [149, -38], [138, -35], [129, -32], [115, -34], [113, -26],
  ],
  // New Zealand
  [
    [167, -46], [174, -41], [178, -37], [173, -35], [170, -43],
  ],
  // Antarctica rim
  [
    [-180, -72], [-120, -73], [-60, -65], [0, -70], [60, -68], [120, -67],
    [180, -72], [180, -89], [-180, -89],
  ],
];

function pointInPolygon(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isEarthLand(lat, lon) {
  for (const poly of EARTH_POLYGONS) {
    if (pointInPolygon(lon, lat, poly)) return true;
  }
  return false;
}

const MAX_WHITE_DOTS = 250;

// Seeded major real-world cities first, then deterministically filled to 250 real-world land points
const SEED_CITIES = [
  [40.7, -74.0], [51.5, -0.1], [35.7, 139.7], [1.3, 103.8], [48.9, 2.3],
  [25.2, 55.3], [-33.9, 151.2], [52.5, 13.4], [37.8, -122.4], [19.1, 72.9],
  [-23.5, -46.6], [37.6, 127.0], [22.3, 114.2], [43.7, -79.4], [30.0, 31.2],
  [55.8, 37.6], [41.0, 29.0], [31.2, 121.5], [28.6, 77.2], [34.1, -118.2],
  [19.4, -99.1], [-34.6, -58.4], [-26.2, 28.0], [6.5, 3.4], [13.8, 100.5],
  [-6.2, 106.8], [39.9, 116.4], [24.9, 67.0], [24.7, 46.7], [-1.3, 36.8],
  [40.4, -3.7], [41.9, 12.5], [52.4, 4.9], [59.3, 18.1], [41.9, -87.6],
  [25.8, -80.2], [47.6, -122.3], [-12.0, -77.0], [4.7, -74.1], [-33.4, -70.7],
  [33.6, -7.6], [38.7, -9.1], [47.4, 8.5], [50.1, 14.4], [37.9, 23.7],
  [14.6, 121.0], [-37.8, 145.0], [-36.8, 174.8],
];

/**
 * 2) DASHBOARD: Real-world 3D Earth Globe that can be dragged & zoomed.
 *    Smaller crisp dots; lights turn on inside up to 250 white dots, then stop adding dots while keeping pulse waves.
 */
export function createGlobeScene(container) {
  const scene = new THREE.Scene();

  const width = container.clientWidth || 420;
  const height = container.clientHeight || 360;

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  let cameraDistance = 4.25;
  camera.position.set(0, 0.2, cameraDistance);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Lighting
  scene.add(new THREE.AmbientLight(0x303b2c, 1.35));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.9);
  dirLight.position.set(4, 3, 5);
  scene.add(dirLight);
  const rimLight = new THREE.PointLight(0x6e8b48, 5, 12);
  rimLight.position.set(-4, -2, -3);
  scene.add(rimLight);

  const globeGroup = new THREE.Group();
  globeGroup.rotation.y = -0.5;
  globeGroup.rotation.x = 0.22;
  scene.add(globeGroup);

  const RADIUS = 1.4;

  // Inner glowing core — brightens as codes are generated
  const innerCoreMat = new THREE.MeshBasicMaterial({
    color: 0x7d995c,
    transparent: true,
    opacity: 0.03,
  });
  const innerCore = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS * 0.72, 32, 32),
    innerCoreMat
  );
  globeGroup.add(innerCore);

  const internalLight = new THREE.PointLight(0xa6bc8a, 0, 5);
  globeGroup.add(internalLight);

  // Semi-translucent dark obsidian ocean shell
  const coreMesh = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS, 48, 48),
    new THREE.MeshStandardMaterial({
      color: 0x090d0a,
      roughness: 0.68,
      metalness: 0.24,
      transparent: true,
      opacity: 0.88,
    })
  );
  globeGroup.add(coreMesh);

  // Subtle dark-olive graticule
  const graticule = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS + 0.005, 24, 14),
    new THREE.MeshBasicMaterial({
      color: 0x2f3e24,
      wireframe: true,
      transparent: true,
      opacity: 0.26,
    })
  );
  globeGroup.add(graticule);

  function latLonToVec3(lat, lon, r = RADIUS + 0.016) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    return new THREE.Vector3(
      -r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  }

  // Real-world continent dot-matrix with SMALLER crisp dots
  const totalSamples = 7200;
  const landPositions = [];
  const landColors = [];
  const landCoords = [];
  const landShades = [
    new THREE.Color(0x3a4a2b),
    new THREE.Color(0x4c6037),
    new THREE.Color(0x637a47),
  ];

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < totalSamples; i++) {
    const y = 1 - (i / (totalSamples - 1)) * 2;
    const radiusAtY = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    const lat = Math.asin(y) * (180 / Math.PI);
    const lon = Math.atan2(z, -x) * (180 / Math.PI) - 180;
    const normLon = ((lon + 540) % 360) - 180;

    if (isEarthLand(lat, normLon)) {
      const p = new THREE.Vector3(x, y, z).multiplyScalar(RADIUS + 0.012);
      landPositions.push(p.x, p.y, p.z);
      const c = landShades[i % landShades.length];
      landColors.push(c.r, c.g, c.b);
      if (lat > -60) landCoords.push([lat, normLon]);
    }
  }

  const landGeo = new THREE.BufferGeometry();
  landGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(landPositions, 3)
  );
  landGeo.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(landColors, 3)
  );
  const landDots = new THREE.Points(
    landGeo,
    new THREE.PointsMaterial({
      size: 0.014,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
    })
  );
  globeGroup.add(landDots);

  // Build exactly 250 real-world white light positions (seed cities + evenly spaced land coords)
  const whiteDotCoords = [...SEED_CITIES];
  if (landCoords.length > 0) {
    const needed = MAX_WHITE_DOTS - whiteDotCoords.length;
    // Pseudo-scrambled deterministic stride so new dots pop up across all continents
    for (let i = 0; i < needed; i++) {
      const idx = (i * 137 + 19) % landCoords.length;
      whiteDotCoords.push(landCoords[idx]);
    }
  }

  const whiteDotPositions = new Float32Array(MAX_WHITE_DOTS * 3);
  const whiteDotVecs = [];
  for (let i = 0; i < MAX_WHITE_DOTS; i++) {
    const [lat, lon] = whiteDotCoords[i];
    const v = latLonToVec3(lat, lon, RADIUS + 0.02);
    whiteDotVecs.push(v);
    whiteDotPositions[i * 3] = v.x;
    whiteDotPositions[i * 3 + 1] = v.y;
    whiteDotPositions[i * 3 + 2] = v.z;
  }

  // White dots Points mesh capped strictly at 250 via drawRange!
  const whiteDotsGeo = new THREE.BufferGeometry();
  whiteDotsGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(whiteDotPositions, 3)
  );
  whiteDotsGeo.setDrawRange(0, 0);

  const whiteDots = new THREE.Points(
    whiteDotsGeo,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.026,
      transparent: true,
      opacity: 0.95,
    })
  );
  globeGroup.add(whiteDots);

  // Internal light beams from core to first 48 hub cities
  const internalBeams = whiteDotVecs.slice(0, 48).map((outerPos) => {
    const innerPos = outerPos.clone().normalize().multiplyScalar(RADIUS * 0.82);
    const beamMat = new THREE.LineBasicMaterial({
      color: 0xa6bc8a,
      transparent: true,
      opacity: 0,
    });
    const beam = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([innerPos, outerPos]),
      beamMat
    );
    globeGroup.add(beam);
    return beamMat;
  });

  // Dynamic connecting arcs between active cities
  const arcPairs = [];
  for (let i = 0; i < 20; i++) {
    const start = whiteDotVecs[i];
    const end = whiteDotVecs[(i + 3) % 48];
    const mid = start
      .clone()
      .add(end)
      .multiplyScalar(0.5)
      .normalize()
      .multiplyScalar(RADIUS + 0.3 + (i % 3) * 0.07);

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const arcMat = new THREE.LineBasicMaterial({
      color: i % 2 === 0 ? 0x8da66a : 0xe5ebe4,
      transparent: true,
      opacity: 0,
    });
    globeGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(36)),
        arcMat
      )
    );

    const pulseMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
    });
    const pulseMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.015, 8, 8),
      pulseMat
    );
    globeGroup.add(pulseMesh);

    arcPairs.push({
      curve,
      arcMat,
      pulseMesh,
      pulseMat,
      offset: i * 0.13,
      threshold: i + 2,
    });
  }

  // Subtle orbital ring
  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(RADIUS + 0.3, 0.004, 8, 96),
    new THREE.MeshBasicMaterial({
      color: 0x586f3f,
      transparent: true,
      opacity: 0.4,
    })
  );
  orbitRing.rotation.set(Math.PI * 0.44, 0.22, 0);
  globeGroup.add(orbitRing);

  // Pulse wave shockwave ring (always triggers on generation, even past 250 dots)
  const pulseWaveMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
  });
  const pulseWave = new THREE.Mesh(
    new THREE.TorusGeometry(RADIUS + 0.06, 0.015, 8, 64),
    pulseWaveMat
  );
  globeGroup.add(pulseWave);
  let waveProgress = 1;

  let activeCodeCount = 0;

  function applyLitState(count) {
    activeCodeCount = Math.max(0, Number(count) || 0);
    // Stop adding white dots after 250
    const visibleWhiteDots = Math.min(MAX_WHITE_DOTS, activeCodeCount);
    whiteDotsGeo.setDrawRange(0, visibleWhiteDots);

    const intensityRatio = Math.min(1, visibleWhiteDots / 40);
    innerCoreMat.opacity = 0.03 + intensityRatio * 0.55;
    internalLight.intensity = intensityRatio * 7.5;

    internalBeams.forEach((mat, idx) => {
      mat.opacity = idx < visibleWhiteDots ? 0.52 : 0;
    });

    arcPairs.forEach((a) => {
      const on = activeCodeCount >= a.threshold;
      a.arcMat.opacity = on ? 0.4 : 0;
      a.pulseMat.opacity = on ? 0.92 : 0;
    });
  }

  // Interactive drag-to-rotate + momentum + scroll zoom
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let velX = 0.0024;
  let velY = 0;

  const canvas = renderer.domElement;
  canvas.style.cursor = 'grab';
  canvas.style.touchAction = 'none';

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
    canvas.style.cursor = 'grabbing';
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;

    velX = dx * 0.0065;
    velY = dy * 0.0065;
    globeGroup.rotation.y += velX;
    globeGroup.rotation.x = Math.max(
      -1.15,
      Math.min(1.15, globeGroup.rotation.x + velY)
    );
  });

  const endDrag = () => {
    isDragging = false;
    canvas.style.cursor = 'grab';
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      cameraDistance = Math.max(
        2.7,
        Math.min(6.2, cameraDistance + e.deltaY * 0.0025)
      );
    },
    { passive: false }
  );

  let rafId = null;
  let running = false;
  const clock = new THREE.Clock();

  function animate() {
    if (!running) return;
    rafId = requestAnimationFrame(animate);

    const t = clock.getElapsedTime();

    if (!isDragging) {
      velX = velX * 0.94 + 0.0022 * 0.06;
      velY *= 0.92;
      globeGroup.rotation.y += velX;
      globeGroup.rotation.x = Math.max(
        -1.15,
        Math.min(1.15, globeGroup.rotation.x + velY)
      );
    }

    camera.position.z += (cameraDistance - camera.position.z) * 0.1;
    camera.lookAt(0, 0, 0);

    orbitRing.rotation.z = t * 0.1;

    if (activeCodeCount > 0) {
      const pulse = 1 + Math.sin(t * 2.4) * 0.035;
      innerCore.scale.setScalar(pulse);
    }

    for (const a of arcPairs) {
      if (activeCodeCount >= a.threshold) {
        const u = (t * 0.28 + a.offset) % 1;
        a.pulseMesh.position.copy(a.curve.getPoint(u));
      }
    }

    if (waveProgress < 1) {
      waveProgress = Math.min(1, waveProgress + 0.024);
      const s = 1 + waveProgress * 0.68;
      pulseWave.scale.setScalar(s);
      pulseWaveMat.opacity = (1 - waveProgress) * 0.9;
    }

    renderer.render(scene, camera);
  }

  function resize() {
    const w = container.clientWidth || 420;
    const h = container.clientHeight || 360;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  window.addEventListener('resize', resize);

  return {
    start() {
      if (running) return;
      running = true;
      resize();
      clock.start();
      animate();
    },
    stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    },
    setActiveCount(count) {
      applyLitState(count);
    },
    pulse() {
      waveProgress = 0;
      pulseWave.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        0
      );
    },
    resize,
  };
}
