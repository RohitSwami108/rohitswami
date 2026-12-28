import * as THREE from 'three';
import {
  PROJECTS_DATA,
  SKILL_GROUPS,
  SKILL_MAP_EDGES,
  SKILL_MAP_NODES,
} from '../data/portfolio.data';
import { ProjectVisualPattern, SkillGroupId } from '../models/portfolio.models';

export type OrbitSkillDomain = 'all' | Exclude<SkillGroupId, 'exploring'>;

const PULSE_LINE_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uCaseStudy;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 p = position;
    // Gentle organic harmonic drift enhanced subtly when inspecting a project chapter
    float amp = mix(0.014, 0.032, uCaseStudy);
    p.y += sin(uTime * 0.85 + uv.x * 6.2831) * amp;
    p.z += cos(uTime * 0.65 + uv.x * 5.0) * amp * 0.7;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const PULSE_LINE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uPhase;
  uniform float uAlpha;
  uniform float uCaseStudy;
  uniform vec3 uBaseColor;
  uniform vec3 uPulseColor;
  varying vec2 vUv;

  void main() {
    float flow = fract(vUv.x - uTime * uSpeed + uPhase);
    float pulse = smoothstep(0.5, 0.9, flow) * (1.0 - smoothstep(0.9, 1.0, flow));
    vec3 col = mix(uBaseColor, uPulseColor, pulse * (0.85 + uCaseStudy * 0.15));
    float ends = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
    float baseAlpha = mix(0.32, 0.46, uCaseStudy);
    gl_FragColor = vec4(col, (baseAlpha + pulse * 0.68) * ends * uAlpha);
  }
`;

export interface ProjectFormation {
  id: string;
  group: THREE.Group;
  pulseMats: THREE.ShaderMaterial[];
  basicMats: THREE.Material[];
  orbitNodes: { mesh: THREE.Mesh; radiusX: number; radiusY: number; speed: number; phase: number; tilt: number }[];
  opacity: number;
}

export interface OrbitalSkillConstellation {
  group: THREE.Group;
  nodes: {
    id: string;
    group: Exclude<SkillGroupId, 'exploring'>;
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    basePos: THREE.Vector3;
    primary: boolean;
  }[];
  edges: {
    fromGroup: Exclude<SkillGroupId, 'exploring'>;
    toGroup: Exclude<SkillGroupId, 'exploring'>;
    mat: THREE.LineBasicMaterial;
  }[];
  angularRing: THREE.Mesh | null;
  angularRingMat: THREE.MeshBasicMaterial | null;
}

export interface HorizonWaypoints {
  group: THREE.Group;
  markers: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; baseY: number; idx: number }[];
  curveMat: THREE.ShaderMaterial;
}

/**
 * Generates a data-driven procedural 3D sculpture directly inside the global
 * WebGL scene for each project in PROJECTS_DATA. Zero framed panels, zero extra renderers.
 */
export function buildProjectFormations(
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[]
): ProjectFormation[] {
  const cyan = new THREE.Color(0x67d5f0);
  const blue = new THREE.Color(0x4a82d8);
  const amber = new THREE.Color(0xe28d57);

  const makePulseMat = (base: THREE.Color, pulse: THREE.Color, speed: number, phase: number) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: PULSE_LINE_VERT,
      fragmentShader: PULSE_LINE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uSpeed: { value: speed },
        uPhase: { value: phase },
        uAlpha: { value: 0 },
        uCaseStudy: { value: 0 },
        uBaseColor: { value: base },
        uPulseColor: { value: pulse },
      },
    });
    materials.push(mat);
    return mat;
  };

  const dotGeo = new THREE.SphereGeometry(0.068, 12, 12);
  const ringNodeGeo = new THREE.OctahedronGeometry(0.14, 0);
  geometries.push(dotGeo, ringNodeGeo);

  return PROJECTS_DATA.map((project) => {
    const group = new THREE.Group();
    const pulseMats: THREE.ShaderMaterial[] = [];
    const basicMats: THREE.Material[] = [];
    const orbitNodes: ProjectFormation['orbitNodes'] = [];
    const pattern: ProjectVisualPattern = project.pattern;

    const addCurve = (pts: THREE.Vector3[], radius: number, base: THREE.Color, pulse: THREE.Color, speed: number, phase: number) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 56, radius, 6, false);
      geometries.push(geo);
      const mat = makePulseMat(base, pulse, speed, phase);
      pulseMats.push(mat);
      group.add(new THREE.Mesh(geo, mat));
    };

    const addNode = (pos: THREE.Vector3, hex: number, big = false) => {
      const mat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      materials.push(mat);
      basicMats.push(mat);
      const m = new THREE.Mesh(big ? ringNodeGeo : dotGeo, mat);
      m.position.copy(pos);
      group.add(m);
      return m;
    };

    if (pattern === 'routes') {
      // Sweeping great-circle travel route paths around a quiet wireframe meridian shell
      const globeGeo = new THREE.IcosahedronGeometry(1.15, 2);
      geometries.push(globeGeo);
      const globeMat = new THREE.MeshBasicMaterial({
        color: 0x4a82d8,
        wireframe: true,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      materials.push(globeMat);
      basicMats.push(globeMat);
      group.add(new THREE.Mesh(globeGeo, globeMat));

      addCurve(
        [new THREE.Vector3(-1.6, -0.5, 0.35), new THREE.Vector3(-0.3, 0.95, 0.9), new THREE.Vector3(1.55, 0.45, -0.25)],
        0.02,
        blue,
        amber,
        0.24,
        0.1
      );
      addCurve(
        [new THREE.Vector3(-1.25, 0.72, -0.35), new THREE.Vector3(0.25, -0.65, 1.05), new THREE.Vector3(1.48, -0.22, -0.3)],
        0.017,
        blue,
        cyan,
        0.19,
        0.55
      );
      addCurve(
        [new THREE.Vector3(-0.9, -0.95, -0.1), new THREE.Vector3(0.05, 0.12, 1.2), new THREE.Vector3(1.05, 1.12, 0.15)],
        0.015,
        cyan,
        amber,
        0.28,
        0.8
      );
      addNode(new THREE.Vector3(-1.6, -0.5, 0.35), 0x67d5f0);
      addNode(new THREE.Vector3(1.55, 0.45, -0.25), 0xe28d57, true);
      addNode(new THREE.Vector3(0.25, -0.65, 1.05), 0x67d5f0);
      addNode(new THREE.Vector3(1.05, 1.12, 0.15), 0xe28d57);
    } else if (pattern === 'orbits') {
      // Concentric tilted elliptical service orbits (seat, baggage, meals, lounge)
      addNode(new THREE.Vector3(0, 0, 0), 0xe28d57, true);

      const specs = [
        { rx: 1.05, ry: 0.56, tilt: 0.28, color: 0x67d5f0, speed: 0.52, phase: 0.2 },
        { rx: 1.55, ry: 0.78, tilt: -0.34, color: 0x4a82d8, speed: -0.36, phase: 1.8 },
        { rx: 1.92, ry: 0.96, tilt: 0.58, color: 0xe28d57, speed: 0.26, phase: 3.4 },
      ];
      specs.forEach((sp) => {
        const ringPts: THREE.Vector3[] = [];
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          const x = Math.cos(a) * sp.rx;
          const y = Math.sin(a) * sp.ry;
          const z = Math.sin(a) * 0.42;
          const v = new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(0, 0, 1), sp.tilt);
          ringPts.push(v);
        }
        const geo = new THREE.BufferGeometry().setFromPoints(ringPts);
        geometries.push(geo);
        const mat = new THREE.LineBasicMaterial({
          color: sp.color,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        materials.push(mat);
        basicMats.push(mat);
        group.add(new THREE.Line(geo, mat));

        const orbiter = addNode(new THREE.Vector3(sp.rx, 0, 0), sp.color === 0xe28d57 ? 0xe28d57 : 0x67d5f0);
        orbitNodes.push({
          mesh: orbiter,
          radiusX: sp.rx,
          radiusY: sp.ry,
          speed: sp.speed,
          phase: sp.phase,
          tilt: sp.tilt,
        });
      });
    } else if (pattern === 'grid') {
      // Structured 3D support & SAP integration node network
      const pts = [
        new THREE.Vector3(-1.35, 0.72, 0.1),
        new THREE.Vector3(-0.4, 0.95, 0.45),
        new THREE.Vector3(0.65, 0.6, -0.15),
        new THREE.Vector3(1.45, 0.85, 0.2),
        new THREE.Vector3(-1.1, -0.35, -0.2),
        new THREE.Vector3(0.0, 0.0, 0.3),
        new THREE.Vector3(1.15, -0.25, 0.25),
        new THREE.Vector3(-0.65, -1.0, 0.3),
        new THREE.Vector3(0.55, -0.95, -0.2),
      ];
      pts.forEach((p, idx) => addNode(p, idx === 5 ? 0xe28d57 : 0x67d5f0, idx === 5));
      const pairs = [
        [0, 1], [1, 2], [2, 3],
        [0, 4], [1, 5], [2, 5], [2, 6], [3, 6],
        [4, 5], [5, 6], [4, 7], [5, 7], [5, 8], [6, 8], [7, 8],
      ];
      pairs.forEach(([a, b], idx) => {
        if (idx % 3 === 0) {
          addCurve([pts[a], pts[b]], 0.013, blue, idx === 9 ? amber : cyan, 0.22, idx * 0.17);
        } else {
          const g = new THREE.BufferGeometry().setFromPoints([pts[a], pts[b]]);
          geometries.push(g);
          const m = new THREE.LineBasicMaterial({
            color: 0x67d5f0,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          });
          materials.push(m);
          basicMats.push(m);
          group.add(new THREE.Line(g, m));
        }
      });
    } else if (pattern === 'signals') {
      // Converging multi-channel campaign signal streams into a warm hub
      const hub = new THREE.Vector3(0.9, 0.05, 0.15);
      addNode(hub, 0xe28d57, true);
      const yOffsets = [-1.15, -0.58, 0.02, 0.62, 1.18];
      yOffsets.forEach((yo, idx) => {
        const start = new THREE.Vector3(-1.75, yo, (idx - 2) * 0.25);
        const mid = new THREE.Vector3(-0.45, yo * 0.45, (idx - 2) * 0.12);
        const end = hub.clone();
        addCurve(
          [start, mid, end],
          0.016,
          idx % 2 === 0 ? blue : cyan,
          idx === 1 || idx === 3 ? amber : cyan,
          0.26 + idx * 0.04,
          idx * 0.21
        );
        addNode(start, idx === 2 ? 0xe28d57 : 0x67d5f0);
      });
      // Outbound clean stream past the hub
      addCurve([hub, new THREE.Vector3(1.85, 0.05, -0.15)], 0.018, cyan, amber, 0.34, 0.4);
    } else {
      // Default constellation pattern for any newly added project
      const hub = new THREE.Vector3(0, 0, 0);
      addNode(hub, 0xe28d57, true);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = new THREE.Vector3(Math.cos(a) * 1.4, Math.sin(a) * 0.9, Math.sin(a * 2) * 0.35);
        addNode(p, 0x67d5f0);
        addCurve([hub, p], 0.012, blue, cyan, 0.2, i * 0.16);
      }
    }

    return {
      id: project.id,
      group,
      pulseMats,
      basicMats,
      orbitNodes,
      opacity: 0,
    };
  });
}

/**
 * Builds the 3D Orbital Skills Constellation directly inside the shared scene.
 */
export function buildOrbitalSkills(
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[]
): OrbitalSkillConstellation {
  const group = new THREE.Group();
  const nodePosById = new Map<string, THREE.Vector3>();
  const nodeGroupById = new Map<string, Exclude<SkillGroupId, 'exploring'>>();

  const smallGeo = new THREE.SphereGeometry(0.085, 12, 12);
  const primaryGeo = new THREE.OctahedronGeometry(0.15, 0);
  const angularGeo = new THREE.OctahedronGeometry(0.24, 1);
  const ringGeo = new THREE.TorusGeometry(0.39, 0.016, 8, 42);
  geometries.push(smallGeo, primaryGeo, angularGeo, ringGeo);

  const nodes: OrbitalSkillConstellation['nodes'] = [];
  let angularRing: THREE.Mesh | null = null;
  let angularRingMat: THREE.MeshBasicMaterial | null = null;

  SKILL_MAP_NODES.forEach((n) => {
    const sx = ((n.x - 480) / 480) * 3.85;
    const sy = ((220 - n.y) / 220) * 1.65;
    const sz = n.id === 'angular' ? 0.65 : n.primary ? 0.35 : -0.15;
    const pos = new THREE.Vector3(sx, sy, sz);
    nodePosById.set(n.id, pos);
    nodeGroupById.set(n.id, n.group);

    const isAngular = n.id === 'angular';
    const mat = new THREE.MeshBasicMaterial({
      color: isAngular ? 0xe28d57 : n.primary ? 0x67d5f0 : 0x8eb6f0,
      transparent: true,
      opacity: 0,
      wireframe: isAngular,
      depthWrite: false,
    });
    materials.push(mat);

    const mesh = new THREE.Mesh(isAngular ? angularGeo : n.primary ? primaryGeo : smallGeo, mat);
    mesh.position.copy(pos);
    group.add(mesh);

    if (isAngular) {
      angularRingMat = new THREE.MeshBasicMaterial({
        color: 0x67d5f0,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      materials.push(angularRingMat);
      angularRing = new THREE.Mesh(ringGeo, angularRingMat);
      angularRing.position.copy(pos);
      group.add(angularRing);
    }

    nodes.push({ id: n.id, group: n.group, mesh, mat, basePos: pos, primary: !!n.primary || isAngular });
  });

  const edges: OrbitalSkillConstellation['edges'] = [];
  SKILL_MAP_EDGES.forEach((e) => {
    const a = nodePosById.get(e.from);
    const b = nodePosById.get(e.to);
    const ga = nodeGroupById.get(e.from);
    const gb = nodeGroupById.get(e.to);
    if (!a || !b || !ga || !gb) return;
    const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
    geometries.push(geo);
    const mat = new THREE.LineBasicMaterial({
      color: 0x67d5f0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    materials.push(mat);
    group.add(new THREE.Line(geo, mat));
    edges.push({ fromGroup: ga, toGroup: gb, mat });
  });

  return { group, nodes, edges, angularRing, angularRingMat };
}

/**
 * Calm rising arc of 9 glowing waypoint stars representing Rohit's learning goals.
 */
export function buildHorizonWaypoints(
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[]
): HorizonWaypoints {
  const group = new THREE.Group();
  const learningSkills = SKILL_GROUPS.find((g) => g.isLearningGoal)?.skills ?? [];
  const pts: THREE.Vector3[] = [];
  const markers: HorizonWaypoints['markers'] = [];

  const starGeo = new THREE.OctahedronGeometry(0.085, 0);
  geometries.push(starGeo);

  learningSkills.forEach((_, idx) => {
    const t = learningSkills.length > 1 ? idx / (learningSkills.length - 1) : 0.5;
    const x = (t - 0.5) * 6.8;
    const y = -0.95 + Math.sin(t * Math.PI * 0.78) * 1.9;
    const z = -0.4 + Math.cos(t * Math.PI) * 0.35;
    const pos = new THREE.Vector3(x, y, z);
    pts.push(pos);

    const mat = new THREE.MeshBasicMaterial({
      color: 0xe28d57,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    materials.push(mat);
    const mesh = new THREE.Mesh(starGeo, mat);
    mesh.position.copy(pos);
    group.add(mesh);
    markers.push({ mesh, mat, baseY: y, idx });
  });

  const curve = new THREE.CatmullRomCurve3(pts);
  const curveGeo = new THREE.TubeGeometry(curve, 64, 0.012, 6, false);
  geometries.push(curveGeo);
  const curveMat = new THREE.ShaderMaterial({
    vertexShader: PULSE_LINE_VERT,
    fragmentShader: PULSE_LINE_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSpeed: { value: 0.14 },
      uPhase: { value: 0 },
      uAlpha: { value: 0 },
      uCaseStudy: { value: 0 },
      uBaseColor: { value: new THREE.Color(0x4a82d8) },
      uPulseColor: { value: new THREE.Color(0xe28d57) },
    },
  });
  materials.push(curveMat);
  group.add(new THREE.Mesh(curveGeo, curveMat));

  return { group, markers, curveMat };
}
