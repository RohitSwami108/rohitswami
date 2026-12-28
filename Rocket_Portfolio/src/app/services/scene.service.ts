import { Injectable, NgZone, inject, signal } from '@angular/core';
import * as THREE from 'three';
import { JOURNEY_CHAPTERS, PROJECTS_DATA } from '../data/portfolio.data';
import {
  HorizonWaypoints,
  OrbitSkillDomain,
  OrbitalSkillConstellation,
  ProjectFormation,
  buildHorizonWaypoints,
  buildOrbitalSkills,
  buildProjectFormations,
} from './journey-formations';
import { RocketRig, buildProceduralRocket } from './rocket-builder';

const TRAIL_RIBBON_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const TRAIL_RIBBON_FRAG = /* glsl */ `
  uniform float uReveal;
  uniform float uAlpha;
  uniform float uWarmMix;
  varying vec2 vUv;

  void main() {
    float mask = 1.0 - smoothstep(max(0.0, uReveal - 0.08), uReveal + 0.015, vUv.x);
    float head = smoothstep(max(0.0, uReveal - 0.12), uReveal, vUv.x) * mask;

    vec3 ember = vec3(0.89, 0.5, 0.29);
    vec3 steel = vec3(0.28, 0.52, 0.82);
    vec3 cyan  = vec3(0.42, 0.84, 0.96);

    vec3 col = mix(ember, steel, smoothstep(0.06, 0.44, vUv.x));
    col = mix(col, cyan, smoothstep(0.4, 0.88, vUv.x));
    col = mix(col, ember, clamp(head * 0.65 + uWarmMix * 0.24, 0.0, 0.85));

    float fadeEnds = smoothstep(0.0, 0.03, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
    gl_FragColor = vec4(col, mask * fadeEnds * uAlpha);
  }
`;

/**
 * Single shared BufferGeometry particle trail driven strictly by smoothed scroll progress `uScroll`.
 * Drift stays calm and slow so nothing vibrates or jumps while scrolling.
 */
const PARTICLE_VERT = /* glsl */ `
  attribute vec3 aPadPos;
  attribute vec3 aFlightPos;
  attribute vec3 aProjectPos;
  attribute vec3 aOrbitPos;
  attribute vec3 aHorizonPos;
  attribute vec3 aSignalPos;
  attribute float aSize;
  attribute float aSeed;
  attribute float aColorMix;

  uniform float uTime;
  uniform float uLaunch;
  uniform float uScroll;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform vec3 uLaunchOrigin;
  uniform vec3 uFocusOffset;
  uniform float uCaseStudy;

  varying float vColorMix;
  varying float vAlpha;

  void main() {
    float wFlight  = smoothstep(0.08, 0.24, uScroll);
    float wProject = smoothstep(0.32, 0.46, uScroll);
    float wOrbit   = smoothstep(0.58, 0.72, uScroll);
    float wHorizon = smoothstep(0.77, 0.89, uScroll);
    float wSignal  = smoothstep(0.90, 0.98, uScroll);

    // Anchor launchpad plume smoothly beneath grounded rocket
    float padWeight = 1.0 - smoothstep(0.0, 0.18, uScroll);
    vec3 pad = aPadPos + uLaunchOrigin * padWeight;
    pad.y -= uLaunch * (0.28 + aSeed * 0.55) * padWeight;

    vec3 proj = aProjectPos + uFocusOffset;

    vec3 target = mix(pad, aFlightPos, wFlight);
    target = mix(target, proj, wProject);
    target = mix(target, aOrbitPos, wOrbit);
    target = mix(target, aHorizonPos, wHorizon);
    target = mix(target, aSignalPos, wSignal);

    // When a full-viewport case study opens, gather particles smoothly around the active project sculpture
    vec3 focusedShell = (aProjectPos * 1.18) + uFocusOffset;
    target = mix(target, focusedShell, uCaseStudy);

    // Calm slow drift (constant gentle amplitude, never spikes during scrolling)
    float flowAmp = mix(0.055, 0.025, wSignal);
    float tFlow = uTime * 0.26;
    target.x += sin(target.y * 0.75 + tFlow + aSeed * 6.2831) * flowAmp;
    target.y += cos(target.x * 0.65 - tFlow * 0.8 + aSeed * 9.4247) * flowAmp;
    target.z += sin((target.x + target.y) * 0.5 + tFlow * 0.6 + aSeed * 4.712) * flowAmp;

    // Very subtle pointer parallax stratified by particle seed
    target.x += uPointer.x * (0.04 + aSeed * 0.06);
    target.y += uPointer.y * (0.03 + aSeed * 0.045);

    vec4 mvPos = modelViewMatrix * vec4(target, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float depthScale = 14.8 / max(-mvPos.z, 1.5);
    gl_PointSize = clamp((aSize + uCaseStudy * 0.55) * uPixelRatio * depthScale, 1.2, 8.6);

    vColorMix = aColorMix;
    float twinkle = 0.86 + 0.14 * sin(uTime * 0.75 + aSeed * 21.0);
    float baseAlpha = 0.42 + 0.34 * smoothstep(0.0, 0.4, max(uLaunch, uScroll * 2.0));
    vAlpha = mix(baseAlpha, 0.88, uCaseStudy) * twinkle * smoothstep(26.0, 3.2, -mvPos.z);
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  uniform float uBackdropDim;
  uniform float uScroll;
  varying float vColorMix;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, d);

    vec3 steel = vec3(0.42, 0.66, 0.95);
    vec3 cyan  = vec3(0.42, 0.84, 0.96);
    vec3 amber = vec3(0.92, 0.58, 0.34);

    vec3 col = mix(steel, cyan, smoothstep(0.0, 0.72, vColorMix));
    float warmMask = smoothstep(0.8, 1.0, vColorMix);
    float warmWeight = mix(0.95, 0.68, smoothstep(0.35, 0.72, uScroll));
    warmWeight = mix(warmWeight, 0.92, smoothstep(0.88, 1.0, uScroll));
    col = mix(col, amber, clamp(warmMask * warmWeight, 0.0, 0.95));

    gl_FragColor = vec4(col, soft * vAlpha * uBackdropDim);
  }
`;

const STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  uniform float uPixelRatio;
  uniform float uScroll;
  uniform float uTime;
  uniform vec2 uPointer;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    p.y -= uScroll * 1.5;
    p.x += uPointer.x * 0.035;
    p.y += uPointer.y * 0.025;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(aSize * uPixelRatio, 1.0, 2.8);
    float vis = mix(0.32, 0.8, smoothstep(0.06, 0.48, uScroll));
    vAlpha = vis * (0.82 + 0.18 * sin(uTime * 0.6 + aSeed * 19.0));
  }
`;

const STAR_FRAG = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.1, d);
    gl_FragColor = vec4(0.88, 0.92, 0.98, soft * vAlpha);
  }
`;

const WORLD_UP = new THREE.Vector3(0, 1, 0);

@Injectable({ providedIn: 'root' })
export class SceneService {
  private readonly ngZone = inject(NgZone);

  readonly webglSupported = signal<boolean>(true);
  readonly isReducedMotion = signal<boolean>(false);

  private canvas: HTMLCanvasElement | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;

  private rocketGroup: THREE.Group | null = null;
  private rocketRig: RocketRig | null = null;
  private flightCurve: THREE.CatmullRomCurve3 | null = null;
  private trailRibbonMat: THREE.ShaderMaterial | null = null;
  private particleMaterial: THREE.ShaderMaterial | null = null;
  private starMaterial: THREE.ShaderMaterial | null = null;

  private careerMarkers: {
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    haloMat: THREE.MeshBasicMaterial;
    halo: THREE.Mesh;
    index: number;
  }[] = [];
  private projectFormations: ProjectFormation[] = [];
  private orbitalSkills: OrbitalSkillConstellation | null = null;
  private horizonWaypoints: HorizonWaypoints | null = null;

  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedTime = 0;

  // Single source of truth: scroll progress target -> time-damped displayed progress
  private targetScroll = 0;
  private displayScroll = 0;
  private targetLaunch = 0;
  private displayLaunch = 0;

  private activeChapterIdx = 0;
  private activeProjectIdx = 0;
  private caseStudyBlend = 0;
  private caseStudyProjectIdx = -1;
  private skillDomain: OrbitSkillDomain = 'all';

  private isDesktop = true;
  private currentCamOffsetX = 0;
  private currentRocketScale = 0.96;

  private readonly targetPointer = new THREE.Vector2(0, 0);
  private readonly displayPointer = new THREE.Vector2(0, 0);
  private readonly targetFocusOffset = new THREE.Vector3(1.85, 0.25, -0.35);
  private readonly displayFocusOffset = new THREE.Vector3(1.85, 0.25, -0.35);
  private readonly lookTarget = new THREE.Vector3(0, 0, 0);

  // Reusable math temporaries (zero per-frame allocations)
  private readonly tempPos = new THREE.Vector3();
  private readonly tempTangent = new THREE.Vector3();
  private readonly uprightQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.1));
  private readonly tangentQuat = new THREE.Quaternion();
  private readonly targetQuat = new THREE.Quaternion();
  private readonly currentQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.1));
  private readonly tempAxis = new THREE.Vector3(0, 0, 1);

  private isTabHidden = false;
  private isOffscreen = false;
  private resizeHandler: (() => void) | null = null;
  private pointerMoveHandler: ((e: PointerEvent) => void) | null = null;
  private pointerLeaveHandler: (() => void) | null = null;
  private visibilityHandler: (() => void) | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private motionMediaQuery: MediaQueryList | null = null;
  private motionMediaHandler: ((e: MediaQueryListEvent) => void) | null = null;

  private initialized = false;
  private isSmallDevice = false;

  init(canvas: HTMLCanvasElement): void {
    if (this.initialized) return;
    this.canvas = canvas;

    this.isDesktop = window.innerWidth >= 960;
    this.isSmallDevice = window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 4) <= 4;
    this.motionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.isReducedMotion.set(this.motionMediaQuery.matches);

    if (!this.canCreateWebGL()) {
      this.webglSupported.set(false);
      return;
    }

    try {
      this.setupRenderer(canvas);
      this.setupScene();
      this.bindEvents();
      this.initialized = true;

      // Snap initial pose once before starting loop
      this.applySceneState(0, true);
      this.renderOnce();

      if (!this.isReducedMotion()) {
        this.startLoop();
      }
    } catch {
      this.webglSupported.set(false);
      this.dispose();
    }
  }

  /** Called only by the single master ScrollTrigger timeline */
  setScrollProgress(progress: number): void {
    this.targetScroll = THREE.MathUtils.clamp(progress, 0, 1);
    if (this.isReducedMotion() && this.initialized) {
      this.displayScroll = this.targetScroll;
      this.displayLaunch = 1;
      this.applySceneState(0, true);
      this.renderOnce();
    }
  }

  /** Optional subtle ignition burst on the Launchpad button */
  setLaunchProgress(value: number): void {
    this.targetLaunch = THREE.MathUtils.clamp(value, 0, 1);
    if (this.isReducedMotion() && this.initialized) {
      this.displayLaunch = 1;
      this.applySceneState(0, true);
      this.renderOnce();
    }
  }

  setActiveChapter(index: number): void {
    this.activeChapterIdx = Math.max(0, Math.min(JOURNEY_CHAPTERS.length - 1, index));
    if (this.isReducedMotion() && this.initialized) {
      this.applySceneState(0, true);
      this.renderOnce();
    }
  }

  setActiveProjectIndex(index: number): void {
    this.activeProjectIdx = Math.max(0, Math.min(PROJECTS_DATA.length - 1, index));
    if (this.isReducedMotion() && this.initialized) {
      this.applySceneState(0, true);
      this.renderOnce();
    }
  }

  setSkillDomain(domain: OrbitSkillDomain): void {
    this.skillDomain = domain;
    if (this.isReducedMotion() && this.initialized) {
      this.applySceneState(0, true);
      this.renderOnce();
    }
  }

  /** Smoothly transitions the shared particle trail & 3D scene into a full-viewport case study */
  setCaseStudyBlend(blend: number, projectIndex = this.caseStudyProjectIdx): void {
    this.caseStudyBlend = THREE.MathUtils.clamp(blend, 0, 1);
    if (projectIndex >= 0 && projectIndex < PROJECTS_DATA.length) {
      this.caseStudyProjectIdx = projectIndex;
    }
    if (this.isReducedMotion() && this.initialized) {
      this.applySceneState(0, true);
      this.renderOnce();
    }
  }

  private canCreateWebGL(): boolean {
    try {
      const testCanvas = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
      );
    } catch {
      return false;
    }
  }

  private setupRenderer(canvas: HTMLCanvasElement): void {
    const dprCap = this.isSmallDevice ? 1.25 : 1.75;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.isSmallDevice,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.setClearColor(0x000000, 0);
  }

  /**
   * Builds ONE continuous arc-length parameterized CatmullRomCurve3 connecting:
   * Launchpad -> Career Flight Path -> Project Constellation Sweep -> Smooth Orbit Arc -> Horizon -> Distant Contact Light
   */
  private buildFlightCurve(isDesktop: boolean): THREE.CatmullRomCurve3 {
    const sx = isDesktop ? 1.0 : 0.44;
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(2.15 * sx, -0.35, 0.0),    // 0.00 Launchpad
        new THREE.Vector3(2.05 * sx, 0.35, 0.05),    // 0.14 Lift-off
        new THREE.Vector3(2.45 * sx, 1.35, -0.35),   // 0.28 Career climb
        new THREE.Vector3(1.85 * sx, 2.15, -1.0),    // 0.44 Project sweep entry
        new THREE.Vector3(-1.45 * sx, 2.25, -1.65),  // 0.60 Upper constellation arc
        new THREE.Vector3(-3.05 * sx, 1.15, -1.85),  // 0.72 Orbit left curve
        new THREE.Vector3(-0.65 * sx, 1.85, -2.6),   // 0.84 Further horizon sweep
        new THREE.Vector3(2.45 * sx, 1.55, -5.0),    // 1.00 Quiet distant ember at Contact
      ],
      false,
      'centripetal',
      0.5
    );
  }

  private setupScene(): void {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      40,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      60
    );
    this.camera.position.set(0, 0.15, 8.2);

    const dpr = this.renderer?.getPixelRatio() ?? 1;

    this.flightCurve = this.buildFlightCurve(this.isDesktop);

    // 1. Procedural rocket + exhaust + grounded launchpad glow
    this.rocketGroup = new THREE.Group();
    this.scene.add(this.rocketGroup);
    this.rocketRig = buildProceduralRocket(this.isSmallDevice);
    this.rocketGroup.add(this.rocketRig.group);
    this.rocketGroup.add(this.rocketRig.launchpadGroup);

    // 2. Ribbon geometry sharing the EXACT SAME continuous flight curve
    const ribbonGeo = new THREE.TubeGeometry(this.flightCurve, 128, 0.017, 8, false);
    this.geometries.push(ribbonGeo);

    this.trailRibbonMat = new THREE.ShaderMaterial({
      vertexShader: TRAIL_RIBBON_VERT,
      fragmentShader: TRAIL_RIBBON_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uReveal: { value: this.isReducedMotion() ? 1 : 0.08 },
        uAlpha: { value: 0.62 },
        uWarmMix: { value: 0.28 },
      },
    });
    this.materials.push(this.trailRibbonMat);
    this.scene.add(new THREE.Mesh(ribbonGeo, this.trailRibbonMat));

    // Career milestones sampled cleanly right off the same curve
    const markerGeo = new THREE.OctahedronGeometry(0.14, 0);
    const haloGeo = new THREE.TorusGeometry(0.28, 0.014, 8, 32);
    this.geometries.push(markerGeo, haloGeo);

    const chapterTs = [0.11, 0.2, 0.29];
    chapterTs.forEach((t, index) => {
      const pos = this.flightCurve!.getPointAt(t);
      const mat = new THREE.MeshBasicMaterial({
        color: index === 0 ? 0xe28d57 : 0x67d5f0,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xe28d57,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      this.materials.push(mat, haloMat);

      const mesh = new THREE.Mesh(markerGeo, mat);
      mesh.position.copy(pos);
      this.scene!.add(mesh);

      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.copy(pos);
      this.scene!.add(halo);

      this.careerMarkers.push({ mesh, mat, haloMat, halo, index });
    });

    // 3. Shared vector-field particle trail
    this.buildParticleTrail(dpr);

    // 4. Native 3D project destination sculptures in open space
    this.projectFormations = buildProjectFormations(this.geometries, this.materials);
    this.projectFormations.forEach((pf) => {
      pf.group.visible = false;
      this.scene!.add(pf.group);
    });

    // 5. Native 3D orbital skills constellation
    this.orbitalSkills = buildOrbitalSkills(this.geometries, this.materials);
    this.orbitalSkills.group.visible = false;
    this.scene.add(this.orbitalSkills.group);

    // 6. Calm horizon learning waypoints
    this.horizonWaypoints = buildHorizonWaypoints(this.geometries, this.materials);
    this.horizonWaypoints.group.visible = false;
    this.scene.add(this.horizonWaypoints.group);

    // 7. Sparse deep-space stars
    this.buildStarfield(dpr);
  }

  private buildParticleTrail(dpr: number): void {
    const count = this.isSmallDevice ? 180 : 340;

    const padPos = new Float32Array(count * 3);
    const flightPos = new Float32Array(count * 3);
    const projectPos = new Float32Array(count * 3);
    const orbitPos = new Float32Array(count * 3);
    const horizonPos = new Float32Array(count * 3);
    const signalPos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    const colorMix = new Float32Array(count);

    let seedState = 202612;
    const rand = (): number => {
      seedState = (seedState * 16807) % 2147483647;
      return (seedState - 1) / 2147483646;
    };

    const samplePt = new THREE.Vector3();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const t = i / count;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      // 1. Launchpad plume
      if (rand() < 0.6) {
        const drop = rand() * 2.4;
        const spread = (0.12 + drop * 0.34) * (0.45 + rand() * 0.65);
        padPos[i3] = Math.cos(theta) * spread;
        padPos[i3 + 1] = -1.35 - drop;
        padPos[i3 + 2] = Math.sin(theta) * spread * 0.85;
      } else {
        const r = 2.0 + rand() * 3.8;
        padPos[i3] = Math.cos(theta) * r;
        padPos[i3 + 1] = (rand() - 0.3) * 4.4;
        padPos[i3 + 2] = -0.5 - rand() * 3.5;
      }

      // 2. Career flight trail distributed right along the actual continuous rocket curve
      const ct = THREE.MathUtils.clamp(t * 0.38, 0, 1);
      this.flightCurve!.getPointAt(ct, samplePt);
      flightPos[i3] = samplePt.x + (rand() - 0.5) * 0.58;
      flightPos[i3 + 1] = samplePt.y + (rand() - 0.5) * 0.42;
      flightPos[i3 + 2] = samplePt.z + (rand() - 0.5) * 0.68;

      // 3. Project destination halo (shifted smoothly with uFocusOffset)
      const pr = 0.55 + Math.pow(rand(), 0.7) * 1.85;
      projectPos[i3] = Math.sin(phi) * Math.cos(theta) * pr;
      projectPos[i3 + 1] = Math.sin(phi) * Math.sin(theta) * pr * 0.76;
      projectPos[i3 + 2] = Math.cos(phi) * pr * 0.65;

      // 4. Orbital Skills rings
      const layer = i % 3;
      const ringR = layer === 0 ? 2.5 : layer === 1 ? 3.55 : 4.5;
      const ang = t * Math.PI * 2 * (layer + 2.5) + rand() * 0.15;
      orbitPos[i3] = Math.cos(ang) * ringR;
      orbitPos[i3 + 1] = Math.sin(ang) * ringR * 0.38 + (layer - 1) * 0.55;
      orbitPos[i3 + 2] = Math.sin(ang * 2.0) * 0.45 - 0.8;

      // 5. Further horizon arc
      const hx = (t - 0.5) * 8.4;
      const hy = -1.0 + Math.sin(t * Math.PI * 0.78) * 2.0 + (rand() - 0.5) * 0.62;
      horizonPos[i3] = hx;
      horizonPos[i3 + 1] = hy;
      horizonPos[i3 + 2] = -0.6 - rand() * 1.8;

      // 6. Quiet closing signal arc
      const sx = (t - 0.5) * 10.5;
      const sy = -1.5 + Math.sin(t * Math.PI) * 1.45 + (rand() - 0.5) * 0.48;
      signalPos[i3] = sx;
      signalPos[i3 + 1] = sy;
      signalPos[i3 + 2] = -1.2 - rand() * 2.2;

      const isMilestone = rand() > 0.82;
      sizes[i] = isMilestone ? 2.4 + rand() * 1.3 : 0.9 + rand() * 1.3;
      seeds[i] = rand();
      colorMix[i] = isMilestone ? 0.82 + rand() * 0.18 : rand() * 0.74;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(padPos, 3));
    pGeo.setAttribute('aPadPos', new THREE.BufferAttribute(padPos, 3));
    pGeo.setAttribute('aFlightPos', new THREE.BufferAttribute(flightPos, 3));
    pGeo.setAttribute('aProjectPos', new THREE.BufferAttribute(projectPos, 3));
    pGeo.setAttribute('aOrbitPos', new THREE.BufferAttribute(orbitPos, 3));
    pGeo.setAttribute('aHorizonPos', new THREE.BufferAttribute(horizonPos, 3));
    pGeo.setAttribute('aSignalPos', new THREE.BufferAttribute(signalPos, 3));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    pGeo.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));
    this.geometries.push(pGeo);

    const launchOrigin = this.flightCurve!.getPointAt(0);
    this.particleMaterial = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uLaunch: { value: this.isReducedMotion() ? 1 : 0 },
        uScroll: { value: 0 },
        uPixelRatio: { value: dpr },
        uBackdropDim: { value: 1 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uLaunchOrigin: { value: launchOrigin.clone() },
        uFocusOffset: { value: this.displayFocusOffset.clone() },
        uCaseStudy: { value: 0 },
      },
    });
    this.materials.push(this.particleMaterial);
    this.scene!.add(new THREE.Points(pGeo, this.particleMaterial));
  }

  private buildStarfield(dpr: number): void {
    const count = this.isSmallDevice ? 65 : 140;
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    let s = 4401;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 20;
      pos[i * 3 + 1] = (rand() - 0.35) * 14;
      pos[i * 3 + 2] = -6 - rand() * 8;
      sizes[i] = 0.85 + rand() * 1.45;
      seeds[i] = rand();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    this.geometries.push(geo);

    this.starMaterial = new THREE.ShaderMaterial({
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPixelRatio: { value: dpr },
        uScroll: { value: 0 },
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
    });
    this.materials.push(this.starMaterial);
    this.scene!.add(new THREE.Points(geo, this.starMaterial));
  }

  private bindEvents(): void {
    this.resizeHandler = () => this.onResize();
    window.addEventListener('resize', this.resizeHandler, { passive: true });

    this.pointerMoveHandler = (e: PointerEvent) => {
      if (this.isReducedMotion()) return;
      this.targetPointer.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      this.targetPointer.y = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
    };
    window.addEventListener('pointermove', this.pointerMoveHandler, { passive: true });

    this.pointerLeaveHandler = () => {
      this.targetPointer.set(0, 0);
    };
    document.addEventListener('pointerleave', this.pointerLeaveHandler);

    this.visibilityHandler = () => {
      this.isTabHidden = document.hidden;
      if (this.isTabHidden) {
        this.stopLoop();
      } else if (!this.isReducedMotion() && !this.isOffscreen) {
        this.lastTimestamp = 0;
        this.startLoop();
      }
    };
    document.addEventListener('visibilitychange', this.visibilityHandler);

    if (this.canvas && 'IntersectionObserver' in window) {
      this.intersectionObserver = new IntersectionObserver((entries) => {
        this.isOffscreen = !entries[0]?.isIntersecting;
        if (this.isOffscreen) {
          this.stopLoop();
        } else if (!this.isReducedMotion() && !this.isTabHidden) {
          this.lastTimestamp = 0;
          this.startLoop();
        }
      });
      this.intersectionObserver.observe(this.canvas);
    }

    if (this.motionMediaQuery) {
      this.motionMediaHandler = (e: MediaQueryListEvent) => {
        this.isReducedMotion.set(e.matches);
        if (e.matches) {
          this.stopLoop();
          this.displayLaunch = 1;
          this.displayScroll = this.targetScroll;
          this.targetPointer.set(0, 0);
          this.displayPointer.set(0, 0);
          this.applySceneState(0, true);
          this.renderOnce();
        } else if (!this.isTabHidden && !this.isOffscreen) {
          this.lastTimestamp = 0;
          this.startLoop();
        }
      };
      this.motionMediaQuery.addEventListener('change', this.motionMediaHandler);
    }
  }

  private onResize(): void {
    if (!this.renderer || !this.camera) return;
    const width = window.innerWidth;
    const height = Math.max(window.innerHeight, 1);
    const dprCap = width < 768 ? 1.25 : 1.75;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    this.isDesktop = width >= 960;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    if (this.particleMaterial) this.particleMaterial.uniforms['uPixelRatio'].value = dpr;
    if (this.starMaterial) this.starMaterial.uniforms['uPixelRatio'].value = dpr;

    if (this.isReducedMotion()) {
      this.renderOnce();
    }
  }

  private startLoop(): void {
    if (this.rafId !== null || this.isReducedMotion()) return;
    this.ngZone.runOutsideAngular(() => {
      const tick = (timestamp: number) => {
        if (this.isTabHidden || this.isOffscreen || this.isReducedMotion()) {
          this.rafId = null;
          return;
        }
        // Clamp delta strictly to prevent jumps after stalls or tab switches
        const rawDelta = this.lastTimestamp ? (timestamp - this.lastTimestamp) / 1000 : 0.016;
        const dt = Math.min(Math.max(rawDelta, 0.001), 0.05);
        this.lastTimestamp = timestamp;
        this.elapsedTime += dt;

        this.applySceneState(dt, false);
        this.renderOnce();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    });
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private applySceneState(dt: number, snap: boolean): void {
    if (!this.rocketGroup || !this.rocketRig || !this.camera || !this.flightCurve) return;

    // Frame-rate independent exponential damping driven by ONE shared scroll progress value
    const scrollDamp = snap ? 1 : 1 - Math.exp(-7.5 * dt);
    const softDamp = snap ? 1 : 1 - Math.exp(-4.5 * dt);
    const rotDamp = snap ? 1 : 1 - Math.exp(-6.0 * dt);

    this.displayScroll = snap
      ? this.targetScroll
      : THREE.MathUtils.damp(this.displayScroll, this.targetScroll, 7.5, dt);
    this.displayLaunch = snap
      ? this.targetLaunch
      : THREE.MathUtils.damp(this.displayLaunch, this.targetLaunch, 4.2, dt);
    this.displayPointer.x = snap
      ? this.targetPointer.x
      : THREE.MathUtils.damp(this.displayPointer.x, this.targetPointer.x, 4.0, dt);
    this.displayPointer.y = snap
      ? this.targetPointer.y
      : THREE.MathUtils.damp(this.displayPointer.y, this.targetPointer.y, 4.0, dt);

    const s = this.displayScroll;
    const cs = this.caseStudyBlend;
    const nonCs = 1.0 - cs;
    const isDesktop = this.isDesktop;
    const calmTime = this.isReducedMotion() ? 0 : this.elapsedTime;

    // Smooth continuous backdrop brightness derived purely from `s`, brightened gently inside a case study
    const backdropDim = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(1.0, 0.78, THREE.MathUtils.smoothstep(s, 0.25, 0.92)),
      1.0,
      cs
    );

    // Sample rocket position directly from ONE continuous CatmullRomCurve3 (zero section teleporting!)
    this.flightCurve.getPointAt(s, this.tempPos);
    this.flightCurve.getTangentAt(s, this.tempTangent).normalize();

    // Gentle non-fighting launch lift only while resting on the launchpad
    const padBlend = (1.0 - THREE.MathUtils.smoothstep(s, 0.0, 0.14)) * nonCs;
    const launchLift = this.isReducedMotion() ? 0 : this.displayLaunch * 0.42 * padBlend;
    this.rocketGroup.position.set(this.tempPos.x, this.tempPos.y + launchLift, this.tempPos.z);

    // Smooth scale arc from grounded Hero -> sleek traveler -> distant Contact ember (recedes quietly in case study)
    const targetScale =
      (isDesktop ? 0.96 : 0.58) *
      THREE.MathUtils.lerp(1.0, 0.42, THREE.MathUtils.smoothstep(s, 0.05, 0.55)) *
      THREE.MathUtils.lerp(1.0, 0.45, THREE.MathUtils.smoothstep(s, 0.72, 1.0)) *
      THREE.MathUtils.lerp(1.0, 0.52, cs);
    this.currentRocketScale = snap
      ? targetScale
      : THREE.MathUtils.damp(this.currentRocketScale, targetScale, 5.5, dt);
    this.rocketGroup.scale.setScalar(this.currentRocketScale);

    // Orient rocket smoothly along path tangent using quaternion slerp (zero abrupt lookAt snaps!)
    this.tangentQuat.setFromUnitVectors(WORLD_UP, this.tempTangent);
    this.targetQuat.copy(this.uprightQuat).slerp(this.tangentQuat, THREE.MathUtils.smoothstep(s, 0.03, 0.22));
    if (snap) {
      this.currentQuat.copy(this.targetQuat);
    } else {
      this.currentQuat.slerp(this.targetQuat, rotDamp);
    }
    this.rocketGroup.quaternion.copy(this.currentQuat);

    // Very calm axial roll in space (no pointer fighting rocket position!)
    this.rocketRig.group.rotation.y = calmTime * 0.12 + s * 1.4;

    // Smooth exhaust throttle based purely on scroll phase & launch button (no scrollEnergy jitter!)
    const launchBloom = Math.sin(Math.min(1, this.displayLaunch) * Math.PI) * 0.35 * padBlend;
    const baseThrottle = THREE.MathUtils.lerp(0.36, 0.14, THREE.MathUtils.smoothstep(s, 0.18, 0.78));
    const throttle = this.isReducedMotion() ? 0.16 : THREE.MathUtils.clamp(baseThrottle + launchBloom, 0.12, 0.82);
    const launchHeat = 1.0 - THREE.MathUtils.smoothstep(s, 0.06, 0.42);

    this.rocketRig.update({
      time: calmTime,
      scroll: s,
      throttle,
      launchHeat,
      warmTint: launchHeat * 0.55 + THREE.MathUtils.smoothstep(s, 0.86, 1.0) * 0.65,
      backdropDim,
      pointer: this.displayPointer,
      launchOffset: launchLift,
    });

    // Smoothly damped camera orbit focus X (zero abrupt jumps at section boundaries!)
    const orbitWeight = THREE.MathUtils.smoothstep(s, 0.58, 0.68) * (1.0 - THREE.MathUtils.smoothstep(s, 0.76, 0.86));
    const rawDomainX =
      this.skillDomain === 'frontend' ? -0.7 :
      this.skillDomain === 'backend' ? 0.4 :
      this.skillDomain === 'data' ? 0.85 :
      0;
    const targetCamOffsetX = rawDomainX * orbitWeight * (isDesktop ? 0.65 : 0.25);
    this.currentCamOffsetX = snap
      ? targetCamOffsetX
      : THREE.MathUtils.damp(this.currentCamOffsetX, targetCamOffsetX, 4.2, dt);

    // Subtle pointer camera parallax only (small, calm, settles cleanly when idle)
    this.camera.position.x = this.currentCamOffsetX + this.displayPointer.x * 0.16;
    this.camera.position.y = 0.15 + s * 0.62 + this.displayPointer.y * 0.11;
    this.camera.position.z = 8.2 + Math.sin(s * Math.PI) * 0.95;
    this.lookTarget.set(this.currentCamOffsetX * 0.75, s * 0.48, 0);
    this.camera.lookAt(this.lookTarget);

    // Smoothly dimmed ribbon during case study so the selected project formation takes center stage
    if (this.trailRibbonMat) {
      this.trailRibbonMat.uniforms['uReveal'].value = Math.max(0.06, s);
      const ribbonFade = (1.0 - THREE.MathUtils.smoothstep(s, 0.62, 0.86)) * THREE.MathUtils.lerp(1.0, 0.18, cs);
      this.trailRibbonMat.uniforms['uAlpha'].value = 0.62 * Math.max(0.14, ribbonFade) * backdropDim;
      this.trailRibbonMat.uniforms['uWarmMix'].value = launchHeat;
    }

    // Career markers along the curve
    const careerVis =
      THREE.MathUtils.smoothstep(s, 0.07, 0.17) *
      (1.0 - THREE.MathUtils.smoothstep(s, 0.34, 0.44)) *
      nonCs;
    this.careerMarkers.forEach((cm) => {
      const active = cm.index === this.activeChapterIdx;
      cm.mesh.visible = careerVis > 0.01;
      cm.halo.visible = careerVis > 0.01;
      cm.mat.color.setHex(active ? 0xe28d57 : 0x67d5f0);
      cm.mat.opacity = careerVis * (active ? 0.94 : 0.45);
      cm.haloMat.opacity = careerVis * (active ? 0.72 : 0.14);
      const nextScale = active ? 1.28 : 0.88;
      cm.mesh.scale.setScalar(snap ? nextScale : cm.mesh.scale.x + (nextScale - cm.mesh.scale.x) * softDamp);
      const nextHalo = active ? 1.48 : 0.92;
      cm.halo.scale.setScalar(snap ? nextHalo : cm.halo.scale.x + (nextHalo - cm.halo.scale.x) * softDamp);
      cm.mesh.rotation.y = calmTime * 0.4 + cm.index;
      cm.halo.rotation.x = 0.55 + calmTime * 0.2;
    });

    // Smoothly cross-faded 3D project formations — expanded & prominently framed in full-viewport case study
    const scrollProjectBand = THREE.MathUtils.smoothstep(s, 0.32, 0.42) * (1.0 - THREE.MathUtils.smoothstep(s, 0.58, 0.68));
    const projectBand = Math.max(scrollProjectBand, cs);
    const displayIdx = cs > 0.01 && this.caseStudyProjectIdx >= 0 ? this.caseStudyProjectIdx : this.activeProjectIdx;
    const altSide = displayIdx % 2 === 0 ? 1 : -1;

    // In case study mode, always frame the large visual cleanly on the open right side (upper calm backdrop on mobile)
    const normalX = isDesktop ? altSide * 1.85 : 0.0;
    const normalY = 0.22 + s * 0.38;
    const normalZ = -0.4;
    const csX = isDesktop ? 2.0 : 0.0;
    const csY = isDesktop ? 0.15 + s * 0.6 : 0.85 + s * 0.55;
    const csZ = isDesktop ? 0.35 : -0.6;

    this.targetFocusOffset.set(
      THREE.MathUtils.lerp(normalX, csX, cs),
      THREE.MathUtils.lerp(normalY, csY, cs),
      THREE.MathUtils.lerp(normalZ, csZ, cs)
    );
    if (snap) {
      this.displayFocusOffset.copy(this.targetFocusOffset);
    } else {
      this.displayFocusOffset.x = THREE.MathUtils.damp(this.displayFocusOffset.x, this.targetFocusOffset.x, 4.4, dt);
      this.displayFocusOffset.y = THREE.MathUtils.damp(this.displayFocusOffset.y, this.targetFocusOffset.y, 4.4, dt);
      this.displayFocusOffset.z = THREE.MathUtils.damp(this.displayFocusOffset.z, this.targetFocusOffset.z, 4.4, dt);
    }

    const baseProjScale = THREE.MathUtils.lerp(isDesktop ? 1.1 : 0.72, isDesktop ? 1.48 : 0.88, cs);

    this.projectFormations.forEach((pf, idx) => {
      const targetOp = projectBand * (idx === displayIdx ? 0.96 : 0.0);
      pf.opacity = snap ? targetOp : THREE.MathUtils.damp(pf.opacity, targetOp, 5.6, dt);
      pf.group.visible = pf.opacity > 0.015;
      if (!pf.group.visible) return;

      pf.group.position.copy(this.displayFocusOffset);
      pf.group.scale.setScalar(baseProjScale * (0.9 + pf.opacity * 0.1));
      pf.group.rotation.y = calmTime * 0.14 + this.displayPointer.x * 0.14 * cs;
      pf.group.rotation.x = 0.08 + this.displayPointer.y * 0.08 * cs;

      pf.pulseMats.forEach((m) => {
        m.uniforms['uTime'].value = calmTime;
        m.uniforms['uAlpha'].value = pf.opacity;
        m.uniforms['uCaseStudy'].value = cs;
      });
      pf.basicMats.forEach((m) => {
        if ('opacity' in m) {
          (m as THREE.Material & { opacity: number }).opacity =
            pf.opacity * (m instanceof THREE.LineBasicMaterial ? 0.56 : 0.88);
        }
      });
      pf.orbitNodes.forEach((on) => {
        const a = calmTime * on.speed * 0.75 + on.phase;
        on.mesh.position.set(Math.cos(a) * on.radiusX, Math.sin(a) * on.radiusY, Math.sin(a) * 0.42);
        on.mesh.position.applyAxisAngle(this.tempAxis, on.tilt);
      });
    });

    // Orbital Skills Constellation (hidden during case study)
    if (this.orbitalSkills) {
      const effectiveOrbit = orbitWeight * nonCs;
      this.orbitalSkills.group.visible = effectiveOrbit > 0.01;
      if (this.orbitalSkills.group.visible) {
        this.orbitalSkills.group.position.set(0, 0.3 + s * 0.42, -0.5);
        this.orbitalSkills.group.scale.setScalar(isDesktop ? 1.0 : 0.62);
        this.orbitalSkills.group.rotation.y = this.isReducedMotion() ? 0 : Math.sin(calmTime * 0.14) * 0.04;

        this.orbitalSkills.nodes.forEach((nv, i) => {
          const isMatch = this.skillDomain === 'all' || nv.group === this.skillDomain;
          const op = effectiveOrbit * (isMatch ? (nv.primary ? 0.92 : 0.66) : 0.14);
          nv.mat.opacity = snap ? op : nv.mat.opacity + (op - nv.mat.opacity) * scrollDamp;
          nv.mesh.position.z = nv.basePos.z + (this.skillDomain !== 'all' && isMatch ? 0.34 : 0);
          nv.mesh.position.y = nv.basePos.y + (this.isReducedMotion() ? 0 : Math.sin(calmTime * 0.5 + i) * 0.02);
          if (nv.id === 'angular') {
            nv.mesh.rotation.y = calmTime * 0.28;
            if (this.orbitalSkills?.angularRing && this.orbitalSkills.angularRingMat) {
              this.orbitalSkills.angularRing.position.copy(nv.mesh.position);
              this.orbitalSkills.angularRing.rotation.z = -calmTime * 0.22;
              this.orbitalSkills.angularRing.rotation.x = 0.65;
              this.orbitalSkills.angularRingMat.opacity = op * 0.85;
            }
          }
        });
        this.orbitalSkills.edges.forEach((ev) => {
          const active =
            this.skillDomain === 'all' ||
            ev.fromGroup === this.skillDomain ||
            ev.toGroup === this.skillDomain;
          const targetOp = effectiveOrbit * (active ? (this.skillDomain === 'all' ? 0.28 : 0.62) : 0.05);
          ev.mat.opacity = snap ? targetOp : ev.mat.opacity + (targetOp - ev.mat.opacity) * scrollDamp;
        });
      }
    }

    // Further Horizon learning waypoints (hidden during case study)
    if (this.horizonWaypoints) {
      const hVis = THREE.MathUtils.smoothstep(s, 0.76, 0.84) * (1.0 - THREE.MathUtils.smoothstep(s, 0.91, 0.98)) * nonCs;
      this.horizonWaypoints.group.visible = hVis > 0.01;
      if (this.horizonWaypoints.group.visible) {
        this.horizonWaypoints.group.position.set(0, 0.45 + s * 0.35, -0.8);
        this.horizonWaypoints.group.scale.setScalar(isDesktop ? 1.0 : 0.58);
        this.horizonWaypoints.curveMat.uniforms['uTime'].value = calmTime;
        this.horizonWaypoints.curveMat.uniforms['uAlpha'].value = hVis * 0.72;
        this.horizonWaypoints.markers.forEach((mk) => {
          mk.mat.opacity = hVis * 0.86;
          mk.mesh.position.y = mk.baseY + (this.isReducedMotion() ? 0 : Math.sin(calmTime * 0.55 + mk.idx) * 0.03);
          mk.mesh.rotation.y = calmTime * 0.35 + mk.idx;
        });
      }
    }

    // Shared particle trail uniforms driven strictly by smoothed `s` and `cs`
    if (this.particleMaterial) {
      this.particleMaterial.uniforms['uTime'].value = calmTime;
      this.particleMaterial.uniforms['uLaunch'].value = this.displayLaunch;
      this.particleMaterial.uniforms['uScroll'].value = s;
      this.particleMaterial.uniforms['uBackdropDim'].value = backdropDim;
      this.particleMaterial.uniforms['uPointer'].value.copy(this.displayPointer);
      this.particleMaterial.uniforms['uFocusOffset'].value.copy(this.displayFocusOffset);
      this.particleMaterial.uniforms['uCaseStudy'].value = cs;
    }

    if (this.starMaterial) {
      this.starMaterial.uniforms['uScroll'].value = s;
      this.starMaterial.uniforms['uTime'].value = calmTime;
      this.starMaterial.uniforms['uPointer'].value.copy(this.displayPointer);
    }
  }

  private renderOnce(): void {
    if (!this.renderer || !this.scene || !this.camera) return;
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.stopLoop();
    if (this.resizeHandler) window.removeEventListener('resize', this.resizeHandler);
    if (this.pointerMoveHandler) window.removeEventListener('pointermove', this.pointerMoveHandler);
    if (this.pointerLeaveHandler) document.removeEventListener('pointerleave', this.pointerLeaveHandler);
    if (this.visibilityHandler) document.removeEventListener('visibilitychange', this.visibilityHandler);
    this.intersectionObserver?.disconnect();
    if (this.motionMediaQuery && this.motionMediaHandler) {
      this.motionMediaQuery.removeEventListener('change', this.motionMediaHandler);
    }

    this.rocketRig?.geometries.forEach((g) => g.dispose());
    this.rocketRig?.materials.forEach((m) => m.dispose());
    this.rocketRig = null;

    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.geometries = [];
    this.materials = [];
    this.careerMarkers = [];
    this.projectFormations = [];
    this.orbitalSkills = null;
    this.horizonWaypoints = null;
    this.flightCurve = null;

    this.renderer?.dispose();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.canvas = null;
    this.initialized = false;
  }
}
