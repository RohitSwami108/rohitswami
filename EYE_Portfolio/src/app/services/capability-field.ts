import * as THREE from 'three';
import { PROJECTS_DATA, SKILL_MAP_EDGES, SKILL_MAP_NODES } from '../data/portfolio.data';
import { SkillGroupId } from '../models/portfolio.models';

export type CapabilityDomain = 'all' | Exclude<SkillGroupId, 'exploring'>;

export interface CapabilityFieldInstance {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update: (
    time: number,
    domain: CapabilityDomain,
    pointer: THREE.Vector2,
    reveal: number,
    reduced: boolean,
    delta: number
  ) => void;
  setPixelRatio: (dpr: number) => void;
  dispose: () => void;
}

const DOMAIN_CAMERA_TARGETS: Record<CapabilityDomain, { camX: number; camY: number; camZ: number; lookX: number }> = {
  all: { camX: 0, camY: 0.15, camZ: 7.4, lookX: 0 },
  frontend: { camX: -2.15, camY: 0.25, camZ: 5.5, lookX: -1.95 },
  engineering: { camX: -0.5, camY: 0.2, camZ: 5.8, lookX: -0.45 },
  backend: { camX: 1.15, camY: 0.22, camZ: 5.5, lookX: 1.05 },
  data: { camX: 2.65, camY: -0.1, camZ: 5.3, lookX: 2.4 },
};

const FIELD_POINTS_VERT = /* glsl */ `
  attribute float aSeed;
  attribute float aMix;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  varying float vMix;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.45 + aSeed * 12.5) * 0.12 + uPointer.x * 0.16;
    p.y += cos(uTime * 0.38 + aSeed * 9.3) * 0.1 + uPointer.y * 0.1;
    p.z += sin(uTime * 0.28 + aSeed * 6.7) * 0.08;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp((1.5 + aSeed * 1.5) * uPixelRatio * (6.2 / max(-mv.z, 1.4)), 1.4, 5.2);
    vMix = aMix;
    vAlpha = 0.28 + 0.32 * sin(uTime * 1.1 + aSeed * 18.0);
  }
`;

const FIELD_POINTS_FRAG = /* glsl */ `
  uniform float uReveal;
  varying float vMix;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, d);
    vec3 cyan = vec3(0.36, 0.88, 1.0);
    vec3 blue = vec3(0.32, 0.58, 0.96);
    vec3 amber = vec3(0.957, 0.635, 0.38);
    vec3 col = mix(blue, cyan, smoothstep(0.0, 0.72, vMix));
    col = mix(col, amber, smoothstep(0.86, 1.0, vMix));
    gl_FragColor = vec4(col, soft * vAlpha * uReveal);
  }
`;

/** Map 2D skill coordinates (960x440) into a balanced 3D spatial field */
function mapNodeTo3D(id: string, x: number, y: number, primary?: boolean): THREE.Vector3 {
  const sx = ((x - 480) / 480) * 3.85;
  const sy = ((220 - y) / 220) * 1.6;
  let sz = primary ? 0.42 : -0.1;
  if (id === 'angular') sz = 0.72; // Angular sits forward as Rohit's central frontend anchor
  if (id === 'rest' || id === 'aspnet') sz = 0.38;
  if (id === 'sql' || id === 'efcore') sz = 0.25;
  return new THREE.Vector3(sx, sy, sz);
}

/**
 * Procedural 3D Capability Field rendered via the existing shared WebGLRenderer.
 * Zero imported models, zero textures, zero extra renderers or animation loops.
 */
export function createCapabilityField(isSmall: boolean, dpr: number): CapabilityFieldInstance {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);

  const camera = new THREE.PerspectiveCamera(40, 2.1, 0.1, 30);
  camera.position.set(0, 0.15, 7.4);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  // Map every skill node to 3D space
  const nodePosById = new Map<string, THREE.Vector3>();
  const nodeGroupById = new Map<string, Exclude<SkillGroupId, 'exploring'>>();

  interface NodeVisual {
    id: string;
    group: Exclude<SkillGroupId, 'exploring'>;
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    haloMat?: THREE.MeshBasicMaterial;
    basePos: THREE.Vector3;
    primary: boolean;
  }

  const nodeVisuals: NodeVisual[] = [];
  const smallGeo = new THREE.SphereGeometry(0.085, 14, 14);
  const primaryGeo = new THREE.OctahedronGeometry(0.16, 0);
  const angularGeo = new THREE.OctahedronGeometry(0.26, 1);
  const ringGeo = new THREE.TorusGeometry(0.42, 0.016, 8, 48);
  geos.push(smallGeo, primaryGeo, angularGeo, ringGeo);

  let angularRing: THREE.Mesh | null = null;
  let angularRingMat: THREE.MeshBasicMaterial | null = null;

  SKILL_MAP_NODES.forEach((n) => {
    const pos = mapNodeTo3D(n.id, n.x, n.y, n.primary);
    nodePosById.set(n.id, pos);
    nodeGroupById.set(n.id, n.group);

    const isAngular = n.id === 'angular';
    const geo = isAngular ? angularGeo : n.primary ? primaryGeo : smallGeo;
    const mat = new THREE.MeshBasicMaterial({
      color: isAngular ? 0xf4a261 : n.primary ? 0x5ce1ff : 0x78b4ff,
      transparent: true,
      opacity: isAngular ? 0.95 : n.primary ? 0.85 : 0.65,
      wireframe: isAngular,
    });
    mats.push(mat);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    root.add(mesh);

    let haloMat: THREE.MeshBasicMaterial | undefined;
    if (isAngular) {
      haloMat = new THREE.MeshBasicMaterial({
        color: 0x5ce1ff,
        transparent: true,
        opacity: 0.72,
      });
      mats.push(haloMat);
      angularRingMat = haloMat;
      angularRing = new THREE.Mesh(ringGeo, haloMat);
      angularRing.position.copy(pos);
      root.add(angularRing);
    }

    nodeVisuals.push({
      id: n.id,
      group: n.group,
      mesh,
      mat,
      haloMat,
      basePos: pos.clone(),
      primary: !!n.primary || isAngular,
    });
  });

  // Clean skill connection lines (color/opacity driven smoothly by selected domain)
  interface EdgeVisual {
    fromGroup: Exclude<SkillGroupId, 'exploring'>;
    toGroup: Exclude<SkillGroupId, 'exploring'>;
    mat: THREE.LineBasicMaterial;
  }
  const edgeVisuals: EdgeVisual[] = [];

  SKILL_MAP_EDGES.forEach((e) => {
    const a = nodePosById.get(e.from);
    const b = nodePosById.get(e.to);
    const ga = nodeGroupById.get(e.from);
    const gb = nodeGroupById.get(e.to);
    if (!a || !b || !ga || !gb) return;

    const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
    geos.push(geo);
    const mat = new THREE.LineBasicMaterial({
      color: 0x5ce1ff,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    mats.push(mat);
    root.add(new THREE.Line(geo, mat));
    edgeVisuals.push({ fromGroup: ga, toGroup: gb, mat });
  });

  // Project markers floating above/below the clusters they rely on
  const projectAnchors: { pos: THREE.Vector3; domains: Exclude<SkillGroupId, 'exploring'>[] }[] = [
    { pos: new THREE.Vector3(1.1, 1.48, 0.55), domains: PROJECTS_DATA[0]?.skillDomains ?? [] },
    { pos: new THREE.Vector3(1.9, -1.45, 0.45), domains: PROJECTS_DATA[1]?.skillDomains ?? [] },
    { pos: new THREE.Vector3(-0.7, 1.42, 0.28), domains: PROJECTS_DATA[2]?.skillDomains ?? [] },
    { pos: new THREE.Vector3(-2.3, -1.38, 0.3), domains: PROJECTS_DATA[3]?.skillDomains ?? [] },
  ];

  const markerGeo = new THREE.OctahedronGeometry(0.11, 0);
  geos.push(markerGeo);

  const markerVisuals = projectAnchors.map((pa, idx) => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf4a261,
      transparent: true,
      opacity: 0.25,
    });
    mats.push(mat);
    const mesh = new THREE.Mesh(markerGeo, mat);
    mesh.position.copy(pa.pos);
    root.add(mesh);

    // Subtle ray connecting project marker into the network plane
    const rayGeo = new THREE.BufferGeometry().setFromPoints([
      pa.pos,
      new THREE.Vector3(pa.pos.x * 0.85, pa.pos.y * 0.55, 0.2),
    ]);
    geos.push(rayGeo);
    const rayMat = new THREE.LineBasicMaterial({
      color: 0xf4a261,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    });
    mats.push(rayMat);
    root.add(new THREE.Line(rayGeo, rayMat));

    return { mesh, mat, rayMat, basePos: pa.pos.clone(), domains: pa.domains, idx };
  });

  // Subtle vector-field depth particles behind the skill network
  const pCount = isSmall ? 70 : 140;
  const pPos = new Float32Array(pCount * 3);
  const pSeed = new Float32Array(pCount);
  const pMix = new Float32Array(pCount);
  let seed = 7331;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (rand() - 0.5) * 9.2;
    pPos[i * 3 + 1] = (rand() - 0.5) * 4.2;
    pPos[i * 3 + 2] = -0.8 - rand() * 1.8;
    pSeed[i] = rand();
    pMix[i] = rand() > 0.86 ? 0.94 : rand() * 0.72;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1));
  pGeo.setAttribute('aMix', new THREE.BufferAttribute(pMix, 1));
  geos.push(pGeo);

  const pMat = new THREE.ShaderMaterial({
    vertexShader: FIELD_POINTS_VERT,
    fragmentShader: FIELD_POINTS_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uReveal: { value: 1 },
    },
  });
  mats.push(pMat);
  root.add(new THREE.Points(pGeo, pMat));

  // Smooth camera target state
  let curCamX = 0;
  let curCamY = 0.15;
  let curCamZ = 7.4;
  let curLookX = 0;
  const lookTarget = new THREE.Vector3();

  return {
    scene,
    camera,
    update(time, domain, pointer, reveal, reduced, delta) {
      const t = reduced ? 0 : time;
      const lerp = reduced || delta === 0 ? 1 : Math.min(1, delta * 4.2);

      const goal = DOMAIN_CAMERA_TARGETS[domain];
      curCamX += (goal.camX + pointer.x * 0.28 - curCamX) * lerp;
      curCamY += (goal.camY + pointer.y * 0.18 - curCamY) * lerp;
      curCamZ += (goal.camZ - curCamZ) * lerp;
      curLookX += (goal.lookX - curLookX) * lerp;

      camera.position.set(curCamX, curCamY, curCamZ);
      lookTarget.set(curLookX, 0, 0.15);
      camera.lookAt(lookTarget);

      root.rotation.y = reduced ? 0 : Math.sin(t * 0.18) * 0.05;

      // Update nodes: lift selected domain forward in Z and highlight Angular
      nodeVisuals.forEach((nv, i) => {
        const isMatch = domain === 'all' || nv.group === domain;
        const zBoost = domain !== 'all' && isMatch ? 0.35 : 0;
        const floatY = reduced ? 0 : Math.sin(t * 0.7 + i * 0.9) * 0.03;

        nv.mesh.position.set(
          nv.basePos.x,
          nv.basePos.y + floatY,
          nv.basePos.z + zBoost
        );
        if (nv.id === 'angular') {
          nv.mesh.rotation.y = t * 0.38;
          nv.mesh.rotation.x = t * 0.22;
          if (angularRing) {
            angularRing.position.copy(nv.mesh.position);
            angularRing.rotation.z = -t * 0.28;
            angularRing.rotation.x = 0.65;
          }
          if (angularRingMat) {
            angularRingMat.opacity = (isMatch ? 0.85 : 0.22) * reveal;
          }
        } else if (nv.primary) {
          nv.mesh.rotation.y = t * 0.45 + i;
        }

        const baseOp = nv.id === 'angular' ? 0.96 : nv.primary ? 0.88 : 0.68;
        const targetOp = (isMatch ? baseOp : 0.18) * reveal;
        nv.mat.opacity += (targetOp - nv.mat.opacity) * lerp;

        const targetColor =
          nv.id === 'angular'
            ? 0xf4a261
            : isMatch && domain !== 'all'
              ? 0x5ce1ff
              : nv.primary
                ? 0x5ce1ff
                : 0x78b4ff;
        nv.mat.color.setHex(targetColor);

        const targetScale = isMatch && domain !== 'all' ? 1.24 : 1.0;
        nv.mesh.scale.setScalar(nv.mesh.scale.x + (targetScale - nv.mesh.scale.x) * lerp);
      });

      // Update edges
      edgeVisuals.forEach((ev) => {
        const active =
          domain === 'all' || ev.fromGroup === domain || ev.toGroup === domain;
        const targetOp = (active ? (domain === 'all' ? 0.3 : 0.72) : 0.06) * reveal;
        ev.mat.opacity += (targetOp - ev.mat.opacity) * lerp;
      });

      // Project markers illuminate in amber when their connected domain is selected
      markerVisuals.forEach((mv) => {
        const linked = domain !== 'all' && mv.domains.includes(domain);
        const targetOp = (domain === 'all' ? 0.26 : linked ? 0.95 : 0.08) * reveal;
        const targetRayOp = (domain === 'all' ? 0.1 : linked ? 0.48 : 0.03) * reveal;
        mv.mat.opacity += (targetOp - mv.mat.opacity) * lerp;
        mv.rayMat.opacity += (targetRayOp - mv.rayMat.opacity) * lerp;
        mv.mesh.position.y = mv.basePos.y + (reduced ? 0 : Math.sin(t * 0.9 + mv.idx) * 0.04);
        mv.mesh.rotation.y = t * 0.55 + mv.idx;
        const targetScale = linked ? 1.38 : 0.9;
        mv.mesh.scale.setScalar(mv.mesh.scale.x + (targetScale - mv.mesh.scale.x) * lerp);
      });

      pMat.uniforms['uTime'].value = t;
      pMat.uniforms['uPointer'].value.copy(pointer);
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
