import * as THREE from 'three';
import { ProjectVisualPattern } from '../models/portfolio.models';

export interface ArtifactInstance {
  scene: THREE.Scene;
  group: THREE.Group;
  pattern: ProjectVisualPattern;
  update: (time: number, hover: number, pointer: THREE.Vector2, reveal: number, reduced: boolean) => void;
  setPixelRatio: (dpr: number) => void;
  dispose: () => void;
}

const FRESNEL_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uAmp;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying vec3 vLocal;
  varying float vWave;

  void main() {
    vLocal = position;
    vec3 dir = normalize(position + 1e-5);
    float w = sin(dir.x * 4.5 + uTime * 0.65) * cos(dir.y * 4.2 - uTime * 0.45);
    vec3 displaced = position + normal * w * uAmp * (0.45 + 0.55 * uHover);
    vWave = w;
    vec4 wp = modelMatrix * vec4(displaced, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRESNEL_FRAG = /* glsl */ `
  uniform float uHover;
  uniform float uReveal;
  uniform float uAmberMix;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  varying vec3 vLocal;
  varying float vWave;

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(vec3(0.6, 0.75, 0.85));

    float diff = max(dot(N, L), 0.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);
    float spec = pow(max(dot(reflect(-L, N), V), 0.0), 24.0);

    vec3 navy = vec3(0.032, 0.068, 0.16);
    vec3 blue = vec3(0.11, 0.36, 0.74);
    vec3 cyan = vec3(0.36, 0.88, 1.0);
    vec3 amber = vec3(0.957, 0.635, 0.38);

    float band = smoothstep(0.93, 0.995, abs(sin(vLocal.y * 14.0 + vWave * 0.6)));
    vec3 col = mix(navy, blue, clamp(diff * 0.85 + 0.15, 0.0, 1.0));
    col += cyan * (fresnel * (0.85 + uHover * 0.45) + spec * 0.65 + band * 0.25);
    col = mix(col, amber, clamp(fresnel * uAmberMix * (0.45 + 0.55 * uHover), 0.0, 0.68));

    float alpha = clamp((0.72 + fresnel * 0.28) * uReveal, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

const PULSE_TUBE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PULSE_TUBE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uPhase;
  uniform float uHover;
  uniform float uReveal;
  uniform vec3 uBaseColor;
  uniform vec3 uPulseColor;
  varying vec2 vUv;

  void main() {
    float flow = fract(vUv.x - uTime * uSpeed + uPhase);
    float head = smoothstep(0.55, 0.92, flow) * (1.0 - smoothstep(0.92, 1.0, flow));
    float base = 0.24 + uHover * 0.16;
    vec3 col = mix(uBaseColor, uPulseColor, head * 0.9);
    float alpha = (base + head * 0.72) * uReveal;
    gl_FragColor = vec4(col, alpha);
  }
`;

const NODE_POINTS_FRAG = /* glsl */ `
  uniform float uReveal;
  varying float vMix;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.06, d);
    vec3 cyan = vec3(0.36, 0.88, 1.0);
    vec3 blue = vec3(0.38, 0.64, 1.0);
    vec3 amber = vec3(0.957, 0.635, 0.38);
    vec3 col = mix(blue, cyan, smoothstep(0.0, 0.7, vMix));
    col = mix(col, amber, smoothstep(0.84, 1.0, vMix));
    gl_FragColor = vec4(col, glow * vAlpha * uReveal);
  }
`;

function createRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * 1. AL NABOODAH — Dimensional route network around a central sculptural hub
 */
function buildRoutesArtifact(isSmall: boolean, dpr: number): ArtifactInstance {
  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const pulseMats: THREE.ShaderMaterial[] = [];

  // Central faceted globe hub
  const hubGeo = new THREE.IcosahedronGeometry(0.95, isSmall ? 2 : 3);
  geos.push(hubGeo);
  const hubMat = new THREE.ShaderMaterial({
    vertexShader: FRESNEL_VERT,
    fragmentShader: FRESNEL_FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uAmp: { value: 0.045 },
      uReveal: { value: 1 },
      uAmberMix: { value: 0.45 },
    },
  });
  mats.push(hubMat);
  group.add(new THREE.Mesh(hubGeo, hubMat));

  // Faint wireframe meridian shell
  const wireGeo = new THREE.IcosahedronGeometry(1.03, 2);
  geos.push(wireGeo);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x5ce1ff,
    wireframe: true,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  mats.push(wireMat);
  group.add(new THREE.Mesh(wireGeo, wireMat));

  // Destination anchors on/outside globe
  const anchors = [
    new THREE.Vector3(-1.35, 0.55, 0.7),
    new THREE.Vector3(1.42, 0.42, 0.65),
    new THREE.Vector3(0.45, -1.05, 0.92),
    new THREE.Vector3(-0.75, -0.82, -0.95),
    new THREE.Vector3(0.95, 0.92, -0.78),
    new THREE.Vector3(-0.18, 1.38, 0.35),
  ];

  const routePairs: [number, number][] = [
    [0, 1],
    [0, 5],
    [1, 2],
    [2, 3],
    [4, 1],
    [3, 0],
    [5, 4],
  ];

  const nodeGeo = new THREE.OctahedronGeometry(0.085, 0);
  geos.push(nodeGeo);

  const nodeMats: THREE.MeshBasicMaterial[] = [];
  anchors.forEach((pt, idx) => {
    const isHub = idx === 1 || idx === 5;
    const mat = new THREE.MeshBasicMaterial({
      color: isHub ? 0xf4a261 : 0x5ce1ff,
      transparent: true,
      opacity: 0.92,
    });
    mats.push(mat);
    nodeMats.push(mat);
    const mesh = new THREE.Mesh(nodeGeo, mat);
    mesh.position.copy(pt);
    group.add(mesh);
  });

  // Curved 3D Bezier tubes with travelling GLSL pulse
  const cyanColor = new THREE.Color(0x5ce1ff);
  const blueColor = new THREE.Color(0x3b82f6);
  const amberColor = new THREE.Color(0xf4a261);

  routePairs.forEach(([aIdx, bIdx], i) => {
    const a = anchors[aIdx];
    const b = anchors[bIdx];
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.normalize().multiplyScalar(1.65 + (i % 2) * 0.32);

    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.015, 6, false);
    geos.push(tubeGeo);

    const pMat = new THREE.ShaderMaterial({
      vertexShader: PULSE_TUBE_VERT,
      fragmentShader: PULSE_TUBE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: 0.28 + (i % 3) * 0.07 },
        uPhase: { value: i * 0.31 },
        uHover: { value: 0 },
        uReveal: { value: 1 },
        uBaseColor: { value: i % 2 === 0 ? blueColor : cyanColor },
        uPulseColor: { value: i % 3 === 0 ? amberColor : cyanColor },
      },
    });
    mats.push(pMat);
    pulseMats.push(pMat);
    group.add(new THREE.Mesh(tubeGeo, pMat));
  });

  // Orbiting ambient route dust
  const rng = createRng(101);
  const pCount = isSmall ? 85 : 160;
  const pPos = new Float32Array(pCount * 3);
  const pSeed = new Float32Array(pCount);
  const pMix = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    const r = 1.25 + rng() * 0.95;
    const th = rng() * Math.PI * 2;
    const ph = Math.acos(2 * rng() - 1);
    pPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pPos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.85;
    pPos[i * 3 + 2] = r * Math.cos(ph);
    pSeed[i] = rng();
    pMix[i] = rng() > 0.88 ? 0.95 : rng() * 0.72;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1));
  pGeo.setAttribute('aMix', new THREE.BufferAttribute(pMix, 1));
  geos.push(pGeo);

  const pMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute float aSeed;
      attribute float aMix;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uHover;
      varying float vMix;
      varying float vAlpha;
      void main() {
        float ang = uTime * (0.09 + aSeed * 0.08);
        vec3 p = position;
        float c = cos(ang); float s = sin(ang);
        p.xz = mat2(c, -s, s, c) * p.xz;
        p.y += sin(uTime * 0.8 + aSeed * 12.0) * (0.04 + 0.04 * uHover);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((1.6 + aSeed * 1.4) * uPixelRatio * (5.2 / max(-mv.z, 1.2)), 1.5, 5.5);
        vMix = aMix;
        vAlpha = 0.42 + 0.4 * sin(uTime * 1.5 + aSeed * 20.0);
      }
    `,
    fragmentShader: NODE_POINTS_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uHover: { value: 0 },
      uReveal: { value: 1 },
    },
  });
  mats.push(pMat);
  group.add(new THREE.Points(pGeo, pMat));

  return {
    scene,
    group,
    pattern: 'routes',
    update(time, hover, pointer, reveal, reduced) {
      const t = reduced ? 0 : time;
      group.rotation.y = t * 0.22 + pointer.x * 0.35;
      group.rotation.x = 0.24 + Math.sin(t * 0.3) * 0.06 - pointer.y * 0.22;
      group.scale.setScalar(0.92 + 0.08 * reveal + hover * 0.04);

      hubMat.uniforms['uTime'].value = t;
      hubMat.uniforms['uHover'].value = hover;
      hubMat.uniforms['uReveal'].value = reveal;
      wireMat.opacity = (0.14 + hover * 0.14) * reveal;

      nodeMats.forEach((m) => (m.opacity = 0.92 * reveal));
      pulseMats.forEach((pm) => {
        pm.uniforms['uTime'].value = t;
        pm.uniforms['uHover'].value = hover;
        pm.uniforms['uReveal'].value = reveal;
      });
      pMat.uniforms['uTime'].value = t;
      pMat.uniforms['uHover'].value = hover;
      pMat.uniforms['uReveal'].value = reveal;
    },
    setPixelRatio(nextDpr) {
      pMat.uniforms['uPixelRatio'].value = nextDpr;
    },
    dispose() {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * 2. SAUDIA Traveler — Layered inclined orbital rings + service nodes
 */
function buildOrbitsArtifact(isSmall: boolean, dpr: number): ArtifactInstance {
  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const ringMeshes: THREE.Mesh[] = [];

  // Translucent sculpted inner core
  const coreGeo = new THREE.SphereGeometry(0.62, isSmall ? 24 : 32, isSmall ? 24 : 32);
  geos.push(coreGeo);
  const coreMat = new THREE.ShaderMaterial({
    vertexShader: FRESNEL_VERT,
    fragmentShader: FRESNEL_FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uAmp: { value: 0.032 },
      uReveal: { value: 1 },
      uAmberMix: { value: 0.55 },
    },
  });
  mats.push(coreMat);
  group.add(new THREE.Mesh(coreGeo, coreMat));

  // 4 layered precision torus rings representing traveler services
  const ringSpecs = [
    { r: 1.05, t: 0.018, rx: 1.12, ry: 0.3, color: 0x5ce1ff, op: 0.65 },
    { r: 1.38, t: 0.014, rx: 0.68, ry: -0.58, color: 0x3b82f6, op: 0.52 },
    { r: 1.68, t: 0.012, rx: 1.42, ry: -0.18, color: 0xf4a261, op: 0.58 },
    { r: 1.92, t: 0.008, rx: 0.34, ry: 0.85, color: 0x78b4ff, op: 0.32 },
  ];

  const ringMats: THREE.MeshBasicMaterial[] = [];
  ringSpecs.forEach((s) => {
    const geo = new THREE.TorusGeometry(s.r, s.t, 10, 96);
    geos.push(geo);
    const mat = new THREE.MeshBasicMaterial({
      color: s.color,
      transparent: true,
      opacity: s.op,
      depthWrite: false,
    });
    mats.push(mat);
    ringMats.push(mat);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.set(s.rx, s.ry, 0);
    group.add(mesh);
    ringMeshes.push(mesh);
  });

  // Service beacon markers anchored to the inclined rings
  const beaconGeo = new THREE.SphereGeometry(0.068, 12, 12);
  geos.push(beaconGeo);
  const beaconMats: THREE.MeshBasicMaterial[] = [];
  ringMeshes.forEach((ring, i) => {
    const mat = new THREE.MeshBasicMaterial({
      color: i === 2 ? 0xf4a261 : 0x5ce1ff,
      transparent: true,
      opacity: 0.95,
    });
    mats.push(mat);
    beaconMats.push(mat);
    const beacon = new THREE.Mesh(beaconGeo, mat);
    const r = ringSpecs[i].r;
    beacon.position.set(Math.cos(i * 1.6) * r, Math.sin(i * 1.6) * r, 0);
    ring.add(beacon);
  });

  // Orbital stream of points
  const rng = createRng(202);
  const pCount = isSmall ? 95 : 185;
  const pAngles = new Float32Array(pCount);
  const pRadii = new Float32Array(pCount);
  const pTilt = new Float32Array(pCount);
  const pMix = new Float32Array(pCount);
  const dummyPos = new Float32Array(pCount * 3);

  for (let i = 0; i < pCount; i++) {
    pAngles[i] = rng() * Math.PI * 2;
    pRadii[i] = 0.92 + rng() * 1.15;
    pTilt[i] = (rng() - 0.5) * 1.6;
    pMix[i] = rng() > 0.86 ? 0.96 : rng() * 0.68;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(dummyPos, 3));
  pGeo.setAttribute('aAngle', new THREE.BufferAttribute(pAngles, 1));
  pGeo.setAttribute('aRadius', new THREE.BufferAttribute(pRadii, 1));
  pGeo.setAttribute('aTilt', new THREE.BufferAttribute(pTilt, 1));
  pGeo.setAttribute('aMix', new THREE.BufferAttribute(pMix, 1));
  geos.push(pGeo);

  const pMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute float aAngle;
      attribute float aRadius;
      attribute float aTilt;
      attribute float aMix;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uHover;
      varying float vMix;
      varying float vAlpha;
      void main() {
        float spd = (0.18 + fract(aRadius * 3.1) * 0.16) * (1.0 + uHover * 0.35);
        float a = aAngle + uTime * spd;
        vec3 p = vec3(cos(a) * aRadius, sin(a) * aRadius * 0.35, sin(a) * aRadius * 0.82);
        float ct = cos(aTilt); float st = sin(aTilt);
        p.yz = mat2(ct, -st, st, ct) * p.yz;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((1.5 + fract(aRadius * 5.7) * 1.6) * uPixelRatio * (5.2 / max(-mv.z, 1.2)), 1.5, 5.4);
        vMix = aMix;
        vAlpha = 0.4 + 0.45 * sin(uTime * 1.4 + aAngle * 2.0);
      }
    `,
    fragmentShader: NODE_POINTS_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uHover: { value: 0 },
      uReveal: { value: 1 },
    },
  });
  mats.push(pMat);
  group.add(new THREE.Points(pGeo, pMat));

  return {
    scene,
    group,
    pattern: 'orbits',
    update(time, hover, pointer, reveal, reduced) {
      const t = reduced ? 0 : time;
      group.rotation.y = t * 0.16 + pointer.x * 0.32;
      group.rotation.x = 0.18 - pointer.y * 0.2;
      group.scale.setScalar(0.92 + 0.08 * reveal + hover * 0.04);

      coreMat.uniforms['uTime'].value = t;
      coreMat.uniforms['uHover'].value = hover;
      coreMat.uniforms['uReveal'].value = reveal;

      ringMeshes.forEach((ring, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        ring.rotation.z = t * (0.24 + i * 0.06) * dir * (1 + hover * 0.25);
        ringMats[i].opacity = (ringSpecs[i].op + hover * 0.16) * reveal;
        beaconMats[i].opacity = 0.95 * reveal;
      });
      pMat.uniforms['uTime'].value = t;
      pMat.uniforms['uHover'].value = hover;
      pMat.uniforms['uReveal'].value = reveal;
    },
    setPixelRatio(nextDpr) {
      pMat.uniforms['uPixelRatio'].value = nextDpr;
    },
    dispose() {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * 3. ANG India — Structured vector-field grid lifting into connected support nodes
 */
function buildGridArtifact(isSmall: boolean, dpr: number): ArtifactInstance {
  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const gridN = isSmall ? 11 : 15;
  const span = 3.1;
  const count = gridN * gridN;
  const positions = new Float32Array(count * 3);
  const mixes = new Float32Array(count);

  let idx = 0;
  for (let ix = 0; ix < gridN; ix++) {
    for (let iz = 0; iz < gridN; iz++) {
      const x = (ix / (gridN - 1) - 0.5) * span;
      const z = (iz / (gridN - 1) - 0.5) * span;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = -0.35;
      positions[idx * 3 + 2] = z;
      mixes[idx] = (ix + iz) % 7 === 0 ? 0.92 : (ix / gridN) * 0.68;
      idx++;
    }
  }

  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  gridGeo.setAttribute('aMix', new THREE.BufferAttribute(mixes, 1));
  geos.push(gridGeo);

  const gridMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute float aMix;
      uniform float uTime;
      uniform float uHover;
      uniform float uPixelRatio;
      uniform vec2 uPointer;
      varying float vMix;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        float wave = sin(p.x * 1.9 + uTime * 0.85) * cos(p.z * 1.9 - uTime * 0.7);
        float ridge = exp(-length(p.xz - uPointer * 0.9) * 0.9) * (0.38 + uHover * 0.35);
        p.y += wave * (0.18 + uHover * 0.1) + ridge;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((2.1 + ridge * 2.2) * uPixelRatio * (5.4 / max(-mv.z, 1.2)), 1.6, 6.2);
        vMix = clamp(aMix + ridge * 0.5, 0.0, 1.0);
        vAlpha = 0.55 + ridge * 0.4;
      }
    `,
    fragmentShader: NODE_POINTS_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uPixelRatio: { value: dpr },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uReveal: { value: 1 },
    },
  });
  mats.push(gridMat);
  group.add(new THREE.Points(gridGeo, gridMat));

  // Subtle horizontal wireframe plane lines
  const linePts: number[] = [];
  const half = span * 0.5;
  const lineSteps = 6;
  for (let i = 0; i <= lineSteps; i++) {
    const o = (i / lineSteps - 0.5) * span;
    linePts.push(-half, -0.35, o, half, -0.35, o);
    linePts.push(o, -0.35, -half, o, -0.35, half);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
  geos.push(lineGeo);
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  mats.push(lineMat);
  group.add(new THREE.LineSegments(lineGeo, lineMat));

  // Elevated support/ticket node anchors + vertical connectors
  const pillars = [
    new THREE.Vector3(-0.95, 0.58, -0.55),
    new THREE.Vector3(0.05, 0.92, 0.1),
    new THREE.Vector3(0.98, 0.62, -0.3),
    new THREE.Vector3(-0.48, 0.42, 0.85),
    new THREE.Vector3(0.62, 0.48, 0.82),
  ];

  const connPts: number[] = [];
  pillars.forEach((p, i) => {
    connPts.push(p.x, -0.35, p.z, p.x, p.y, p.z);
    if (i > 0) {
      const prev = pillars[i - 1];
      connPts.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
    }
  });
  connPts.push(pillars[0].x, pillars[0].y, pillars[0].z, pillars[2].x, pillars[2].y, pillars[2].z);

  const connGeo = new THREE.BufferGeometry();
  connGeo.setAttribute('position', new THREE.Float32BufferAttribute(connPts, 3));
  geos.push(connGeo);
  const connMat = new THREE.LineBasicMaterial({
    color: 0x5ce1ff,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  mats.push(connMat);
  group.add(new THREE.LineSegments(connGeo, connMat));

  const boxGeo = new THREE.BoxGeometry(0.18, 0.11, 0.18);
  geos.push(boxGeo);
  const boxMats: THREE.MeshBasicMaterial[] = [];
  const boxMeshes: THREE.Mesh[] = [];
  pillars.forEach((p, i) => {
    const mat = new THREE.MeshBasicMaterial({
      color: i === 1 ? 0xf4a261 : 0x5ce1ff,
      wireframe: i !== 1,
      transparent: true,
      opacity: i === 1 ? 0.9 : 0.78,
    });
    mats.push(mat);
    boxMats.push(mat);
    const mesh = new THREE.Mesh(boxGeo, mat);
    mesh.position.copy(p);
    group.add(mesh);
    boxMeshes.push(mesh);
  });

  return {
    scene,
    group,
    pattern: 'grid',
    update(time, hover, pointer, reveal, reduced) {
      const t = reduced ? 0 : time;
      group.rotation.y = -0.35 + Math.sin(t * 0.25) * 0.18 + pointer.x * 0.3;
      group.rotation.x = 0.44 - pointer.y * 0.18;
      group.scale.setScalar(0.92 + 0.08 * reveal + hover * 0.04);

      gridMat.uniforms['uTime'].value = t;
      gridMat.uniforms['uHover'].value = hover;
      gridMat.uniforms['uPointer'].value.copy(pointer);
      gridMat.uniforms['uReveal'].value = reveal;

      lineMat.opacity = (0.2 + hover * 0.14) * reveal;
      connMat.opacity = (0.42 + hover * 0.25) * reveal;

      boxMeshes.forEach((m, i) => {
        m.position.y = pillars[i].y + Math.sin(t * 1.1 + i * 1.3) * 0.055;
        m.rotation.y = t * 0.35 + i;
        boxMats[i].opacity = (i === 1 ? 0.92 : 0.78) * reveal;
      });
    },
    setPixelRatio(nextDpr) {
      gridMat.uniforms['uPixelRatio'].value = nextDpr;
    },
    dispose() {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * 4. Social Marketing Ads Campaign Platform — Converging signal bands & particle streams
 */
function buildSignalsArtifact(isSmall: boolean, dpr: number): ArtifactInstance {
  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const streamMats: THREE.ShaderMaterial[] = [];

  // Central campaign hub ring
  const hubRingGeo = new THREE.TorusGeometry(0.46, 0.028, 12, 64);
  geos.push(hubRingGeo);
  const hubRingMat = new THREE.MeshBasicMaterial({
    color: 0xf4a261,
    transparent: true,
    opacity: 0.85,
  });
  mats.push(hubRingMat);
  const hubRing = new THREE.Mesh(hubRingGeo, hubRingMat);
  hubRing.position.set(0.68, 0, 0);
  hubRing.rotation.y = Math.PI * 0.44;
  group.add(hubRing);

  const hubCoreGeo = new THREE.SphereGeometry(0.18, 20, 20);
  geos.push(hubCoreGeo);
  const hubCoreMat = new THREE.MeshBasicMaterial({
    color: 0x5ce1ff,
    transparent: true,
    opacity: 0.82,
  });
  mats.push(hubCoreMat);
  const hubCore = new THREE.Mesh(hubCoreGeo, hubCoreMat);
  hubCore.position.set(0.68, 0, 0);
  group.add(hubCore);

  // 6 converging channel signal curves (Meta, LinkedIn, Snapchat, Instagram, Indeed, Google Ads metaphor)
  const starts = [
    new THREE.Vector3(-1.75, 1.05, -0.35),
    new THREE.Vector3(-1.82, 0.62, 0.42),
    new THREE.Vector3(-1.88, 0.18, -0.22),
    new THREE.Vector3(-1.84, -0.26, 0.36),
    new THREE.Vector3(-1.78, -0.68, -0.3),
    new THREE.Vector3(-1.68, -1.06, 0.25),
  ];

  const cyanColor = new THREE.Color(0x5ce1ff);
  const blueColor = new THREE.Color(0x3b82f6);
  const amberColor = new THREE.Color(0xf4a261);

  const sourceDotGeo = new THREE.SphereGeometry(0.055, 10, 10);
  geos.push(sourceDotGeo);
  const dotMats: THREE.MeshBasicMaterial[] = [];

  starts.forEach((st, i) => {
    const end = new THREE.Vector3(0.68, 0, 0);
    const out = new THREE.Vector3(1.85, (i - 2.5) * 0.14, (i % 2 === 0 ? 1 : -1) * 0.12);
    const c1 = new THREE.Vector3(-0.75, st.y * 0.85, st.z * 0.7);
    const c2 = new THREE.Vector3(0.05, st.y * 0.18, 0);

    const curve = new THREE.CubicBezierCurve3(st, c1, c2, end);
    const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.017, 6, false);
    geos.push(tubeGeo);

    const sMat = new THREE.ShaderMaterial({
      vertexShader: PULSE_TUBE_VERT,
      fragmentShader: PULSE_TUBE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: 0.36 + (i % 3) * 0.09 },
        uPhase: { value: i * 0.2 },
        uHover: { value: 0 },
        uReveal: { value: 1 },
        uBaseColor: { value: i % 2 === 0 ? cyanColor : blueColor },
        uPulseColor: { value: i === 2 || i === 4 ? amberColor : cyanColor },
      },
    });
    mats.push(sMat);
    streamMats.push(sMat);
    group.add(new THREE.Mesh(tubeGeo, sMat));

    // Faint outgoing continuation line
    const outGeo = new THREE.BufferGeometry().setFromPoints([end, out]);
    geos.push(outGeo);
    const outMat = new THREE.LineBasicMaterial({
      color: i % 2 === 0 ? 0x5ce1ff : 0xf4a261,
      transparent: true,
      opacity: 0.28,
    });
    mats.push(outMat);
    group.add(new THREE.Line(outGeo, outMat));

    const dMat = new THREE.MeshBasicMaterial({
      color: i === 2 || i === 4 ? 0xf4a261 : 0x5ce1ff,
      transparent: true,
      opacity: 0.9,
    });
    mats.push(dMat);
    dotMats.push(dMat);
    const dot = new THREE.Mesh(sourceDotGeo, dMat);
    dot.position.copy(st);
    group.add(dot);
  });

  // Streaming converging particles
  const rng = createRng(404);
  const pCount = isSmall ? 110 : 210;
  const pPos = new Float32Array(pCount * 3);
  const pLane = new Float32Array(pCount);
  const pSeed = new Float32Array(pCount);
  const pMix = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    pLane[i] = (i % 6) / 5 - 0.5;
    pSeed[i] = rng();
    pMix[i] = rng() > 0.85 ? 0.94 : rng() * 0.7;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aLane', new THREE.BufferAttribute(pLane, 1));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1));
  pGeo.setAttribute('aMix', new THREE.BufferAttribute(pMix, 1));
  geos.push(pGeo);

  const pMat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute float aLane;
      attribute float aSeed;
      attribute float aMix;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uHover;
      varying float vMix;
      varying float vAlpha;
      void main() {
        float t = fract(aSeed + uTime * (0.24 + uHover * 0.14));
        float x = mix(-1.85, 1.82, t);
        float funnel = smoothstep(0.0, 0.7, t) * (1.0 - smoothstep(0.7, 1.0, t) * 0.65);
        float y = aLane * 2.1 * (1.0 - funnel * 0.88) + sin(t * 7.0 + aSeed * 10.0) * 0.06;
        float z = cos(t * 5.0 + aLane * 8.0) * 0.34 * (1.0 - funnel * 0.65);
        vec4 mv = modelViewMatrix * vec4(x, y, z, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((1.6 + aSeed * 1.6) * uPixelRatio * (5.2 / max(-mv.z, 1.2)), 1.5, 5.5);
        vMix = aMix;
        vAlpha = smoothstep(0.0, 0.15, t) * smoothstep(1.0, 0.82, t) * 0.85;
      }
    `,
    fragmentShader: NODE_POINTS_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uHover: { value: 0 },
      uReveal: { value: 1 },
    },
  });
  mats.push(pMat);
  group.add(new THREE.Points(pGeo, pMat));

  return {
    scene,
    group,
    pattern: 'signals',
    update(time, hover, pointer, reveal, reduced) {
      const t = reduced ? 0 : time;
      group.rotation.y = Math.sin(t * 0.22) * 0.2 + pointer.x * 0.34;
      group.rotation.x = 0.08 - pointer.y * 0.2;
      group.scale.setScalar(0.92 + 0.08 * reveal + hover * 0.04);

      hubRing.rotation.z = t * 0.65;
      hubRingMat.opacity = (0.85 + hover * 0.15) * reveal;
      hubCoreMat.opacity = 0.82 * reveal;
      dotMats.forEach((m) => (m.opacity = 0.9 * reveal));

      streamMats.forEach((sm) => {
        sm.uniforms['uTime'].value = t;
        sm.uniforms['uHover'].value = hover;
        sm.uniforms['uReveal'].value = reveal;
      });
      pMat.uniforms['uTime'].value = t;
      pMat.uniforms['uHover'].value = hover;
      pMat.uniforms['uReveal'].value = reveal;
    },
    setPixelRatio(nextDpr) {
      pMat.uniforms['uPixelRatio'].value = nextDpr;
    },
    dispose() {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Fallback procedural artifact for future projects added to PROJECTS_DATA
 */
function buildConstellationArtifact(isSmall: boolean): ArtifactInstance {
  const scene = new THREE.Scene();
  const group = new THREE.Group();
  scene.add(group);

  const geo = new THREE.IcosahedronGeometry(1.15, isSmall ? 1 : 2);
  const mat = new THREE.ShaderMaterial({
    vertexShader: FRESNEL_VERT,
    fragmentShader: FRESNEL_FRAG,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uAmp: { value: 0.05 },
      uReveal: { value: 1 },
      uAmberMix: { value: 0.42 },
    },
  });
  group.add(new THREE.Mesh(geo, mat));

  const wireGeo = new THREE.IcosahedronGeometry(1.38, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x5ce1ff,
    wireframe: true,
    transparent: true,
    opacity: 0.24,
  });
  group.add(new THREE.Mesh(wireGeo, wireMat));

  return {
    scene,
    group,
    pattern: 'constellation',
    update(time, hover, pointer, reveal, reduced) {
      const t = reduced ? 0 : time;
      group.rotation.y = t * 0.22 + pointer.x * 0.35;
      group.rotation.x = 0.2 - pointer.y * 0.2;
      group.scale.setScalar(0.92 + 0.08 * reveal + hover * 0.04);
      mat.uniforms['uTime'].value = t;
      mat.uniforms['uHover'].value = hover;
      mat.uniforms['uReveal'].value = reveal;
      wireMat.opacity = (0.24 + hover * 0.16) * reveal;
    },
    setPixelRatio() {
      // no point sprites in fallback
    },
    dispose() {
      geo.dispose();
      mat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
    },
  };
}

export function createProjectArtifact(
  pattern: ProjectVisualPattern,
  isSmall: boolean,
  dpr: number
): ArtifactInstance {
  switch (pattern) {
    case 'routes':
      return buildRoutesArtifact(isSmall, dpr);
    case 'orbits':
      return buildOrbitsArtifact(isSmall, dpr);
    case 'grid':
      return buildGridArtifact(isSmall, dpr);
    case 'signals':
      return buildSignalsArtifact(isSmall, dpr);
    default:
      return buildConstellationArtifact(isSmall);
  }
}
