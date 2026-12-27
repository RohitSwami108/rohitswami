import { Injectable, NgZone, inject, signal } from '@angular/core';
import * as THREE from 'three';
import { JOURNEY_CHAPTERS } from '../data/portfolio.data';
import { CoreMaterialMode, ProjectVisualPattern } from '../models/portfolio.models';
import {
  CapabilityDomain,
  CapabilityFieldInstance,
  createCapabilityField,
} from './capability-field';
import { ArtifactInstance, createProjectArtifact } from './project-artifacts';

interface RegisteredArtifactSlot {
  id: string;
  element: HTMLElement;
  pattern: ProjectVisualPattern;
  artifact: ArtifactInstance | null;
  targetHover: number;
  currentHover: number;
  targetReveal: number;
  currentReveal: number;
}

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uGather;
  uniform float uPulse;
  uniform vec2 uPointer;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vWave;

  void main() {
    vLocalPos = position;
    vec3 dir = normalize(position);

    // Low-cost multi-harmonic procedural surface variation
    float w1 = sin(dir.x * 4.2 + uTime * 0.45) * cos(dir.y * 3.8 - uTime * 0.32);
    float w2 = sin(dir.z * 5.6 - uTime * 0.28 + dir.x * 2.1);
    float wave = (w1 * 0.65 + w2 * 0.35);

    // Smoothly calm surface deformation as the core opens into clusters
    float amp = mix(0.085, 0.04, smoothstep(0.35, 0.85, uScroll));
    amp *= (0.45 + 0.55 * uGather);

    // Pointer influence creates a gentle directional swell
    float pointerInfluence = dot(dir.xy, uPointer) * 0.045;
    float radiusScale = mix(0.62, 1.0, uGather) + wave * amp + pointerInfluence + uPulse * 0.03;

    vec3 displaced = position * radiusScale;
    vWave = wave;

    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uWarmAccent;
  uniform float uSurfaceAlpha;
  uniform vec2 uPointer;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vWave;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);

    // Studio three-point lighting setup (cool key, deep fill, cyan rim)
    vec3 keyDir = normalize(vec3(0.55 + uPointer.x * 0.35, 0.72 + uPointer.y * 0.25, 0.82));
    vec3 rimDir = normalize(vec3(-0.75, 0.2, -0.5));
    vec3 fillDir = normalize(vec3(0.0, -0.8, 0.35));

    float keyLight = max(dot(N, keyDir), 0.0);
    float spec = pow(max(dot(reflect(-keyDir, N), V), 0.0), 28.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.7);
    float fill = max(dot(N, fillDir), 0.0) * 0.35;
    float rimBack = max(dot(N, rimDir), 0.0);

    // Palette
    vec3 inkNavy = vec3(0.028, 0.058, 0.135);
    vec3 studioBlue = vec3(0.105, 0.31, 0.62);
    vec3 coolCyan = vec3(0.36, 0.88, 1.0);
    vec3 warmAmber = vec3(0.957, 0.635, 0.380);

    // Subtle geometric surface bands (architectural contour lines)
    float latLine = smoothstep(0.94, 0.995, abs(sin(vLocalPos.y * 13.0 + vWave * 0.9)));
    float lonLine = smoothstep(0.95, 0.995, abs(sin(atan(vLocalPos.z, vLocalPos.x + 1e-5) * 8.0)));
    float grid = max(latLine, lonLine) * 0.28;

    vec3 color = mix(inkNavy, studioBlue, clamp(keyLight * 0.9 + fill + vWave * 0.22, 0.0, 1.0));
    color += coolCyan * (fresnel * 0.85 + spec * 0.55 + rimBack * 0.14);
    color += coolCyan * grid * (0.35 + fresnel * 0.65);

    // Subtle restrained warm amber highlight near active milestones
    float warmMask = fresnel * smoothstep(-0.2, 0.9, N.x + N.y * 0.4) * (0.28 + 0.72 * uWarmAccent);
    color = mix(color, warmAmber, clamp(warmMask * 0.58, 0.0, 0.62));

    // Gently fade core presence during the Work cluster phase so project cards stay crisp
    float alpha = mix(0.84, 0.58, smoothstep(0.35, 0.62, uScroll));
    alpha = max(alpha, fresnel * 0.92) * uSurfaceAlpha;

    gl_FragColor = vec4(color, alpha);
  }
`;

const CORE_POINTS_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uGather;
  uniform float uPixelRatio;
  uniform vec2 uPointer;

  varying float vRim;

  void main() {
    vec3 dir = normalize(position);
    float w1 = sin(dir.x * 4.2 + uTime * 0.45) * cos(dir.y * 3.8 - uTime * 0.32);
    float w2 = sin(dir.z * 5.6 - uTime * 0.28 + dir.x * 2.1);
    float wave = (w1 * 0.65 + w2 * 0.35);
    float amp = mix(0.085, 0.04, smoothstep(0.35, 0.85, uScroll));
    float radiusScale = mix(0.62, 1.0, uGather) + wave * amp + dot(dir.xy, uPointer) * 0.045;

    vec3 displaced = position * radiusScale;
    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(2.1 * uPixelRatio * (8.5 / max(-mvPosition.z, 1.5)), 1.5, 5.2);
    vRim = 0.5 + 0.5 * wave;
  }
`;

const CORE_POINTS_FRAGMENT_SHADER = /* glsl */ `
  uniform float uPointsAlpha;
  uniform float uWarmAccent;
  varying float vRim;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, dist);
    vec3 cyan = vec3(0.36, 0.88, 1.0);
    vec3 amber = vec3(0.957, 0.635, 0.380);
    vec3 col = mix(cyan, amber, clamp(uWarmAccent * 0.55 + vRim * 0.18, 0.0, 0.72));
    gl_FragColor = vec4(col, soft * uPointsAlpha);
  }
`;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aStartPos;
  attribute vec3 aJourneyPos;
  attribute vec3 aClusterPos;
  attribute vec3 aSkillPos;
  attribute float aSize;
  attribute float aSeed;
  attribute float aColorMix;

  uniform float uTime;
  uniform float uGather;
  uniform float uScroll;
  uniform float uPixelRatio;
  uniform vec2 uPointer;

  varying float vColorMix;
  varying float vAlpha;

  void main() {
    // Stage 0: gather from wide initial cloud into compact hero core orbit
    vec3 heroPos = mix(aStartPos, position, uGather);

    // Smooth morph targets along native scroll progress (0 -> 1)
    float tJourney = smoothstep(0.08, 0.28, uScroll);
    float tCluster = smoothstep(0.32, 0.54, uScroll);
    float tSkill   = smoothstep(0.60, 0.82, uScroll);

    vec3 target = mix(heroPos, aJourneyPos, tJourney);
    target = mix(target, aClusterPos, tCluster);
    target = mix(target, aSkillPos, tSkill);

    // Calm ambient breathing drift
    float drift = 0.055;
    target.x += sin(uTime * 0.42 + aSeed * 6.2831) * drift;
    target.y += cos(uTime * 0.36 + aSeed * 9.13) * drift;
    target.z += sin(uTime * 0.28 + aSeed * 4.51) * drift * 0.7;

    // Gentle pointer parallax response
    target.x += uPointer.x * (0.12 + aSeed * 0.16);
    target.y += uPointer.y * (0.09 + aSeed * 0.12);

    vec4 mvPosition = modelViewMatrix * vec4(target, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = 15.0 / max(-mvPosition.z, 1.5);
    gl_PointSize = clamp(aSize * uPixelRatio * depthScale, 1.2, 8.5);

    vColorMix = aColorMix;
    float twinkle = 0.72 + 0.28 * sin(uTime * 1.15 + aSeed * 25.0);
    vAlpha = (0.35 + 0.55 * uGather) * twinkle * smoothstep(22.0, 4.5, -mvPosition.z);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying float vColorMix;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float core = smoothstep(0.5, 0.08, dist);
    vec3 coolCyan = vec3(0.36, 0.88, 1.0);
    vec3 softBlue = vec3(0.45, 0.68, 0.98);
    vec3 warmAmber = vec3(0.957, 0.635, 0.380);

    vec3 base = mix(softBlue, coolCyan, smoothstep(0.0, 0.75, vColorMix));
    vec3 col = mix(base, warmAmber, smoothstep(0.84, 1.0, vColorMix));

    gl_FragColor = vec4(col, core * vAlpha);
  }
`;

const NUCLEUS_FRAGMENT_SHADER = /* glsl */ `
  uniform float uWarmAccent;
  varying vec3 vNormal;

  void main() {
    float center = pow(max(vNormal.z, 0.0), 1.6);
    vec3 cyan = vec3(0.45, 0.92, 1.0);
    vec3 amber = vec3(0.957, 0.635, 0.38);
    vec3 color = mix(cyan, amber, 0.16 + uWarmAccent * 0.48);
    gl_FragColor = vec4(color * (0.6 + center * 0.85), 0.35 + center * 0.55);
  }
`;

@Injectable({ providedIn: 'root' })
export class SceneService {
  private readonly ngZone = inject(NgZone);

  readonly webglSupported = signal<boolean>(true);
  readonly isReducedMotion = signal<boolean>(false);
  readonly materialMode = signal<CoreMaterialMode>('surface');
  readonly warmStudioTint = signal<boolean>(false);

  private canvas: HTMLCanvasElement | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;

  private rootGroup: THREE.Group | null = null;
  private coreGroup: THREE.Group | null = null;
  private ringsGroup: THREE.Group | null = null;
  private tickRing: THREE.LineSegments | null = null;
  private milestoneGroup: THREE.Group | null = null;
  private milestoneMeshes: THREE.Mesh[] = [];
  private milestoneMaterials: THREE.MeshBasicMaterial[] = [];
  private milestoneLineMat: THREE.LineBasicMaterial | null = null;
  private orbitalLines: THREE.Line[] = [];

  private coreMaterial: THREE.ShaderMaterial | null = null;
  private coreWireMaterial: THREE.MeshBasicMaterial | null = null;
  private corePointsMaterial: THREE.ShaderMaterial | null = null;
  private particleMaterial: THREE.ShaderMaterial | null = null;
  private nucleusMaterial: THREE.ShaderMaterial | null = null;

  private currentSurfaceAlpha = 1;
  private currentWireOpacity = 0.085;
  private currentPointsAlpha = 0;

  // Shared-renderer project artifact scissor slots (zero extra renderers/loops)
  private artifactCamera: THREE.PerspectiveCamera | null = null;
  private readonly artifactSlots = new Map<string, RegisteredArtifactSlot>();

  // Shared-renderer 3D Capability Field slot (Skills section)
  private capabilityField: CapabilityFieldInstance | null = null;
  private capabilityElement: HTMLElement | null = null;
  private capabilityDomain: CapabilityDomain = 'all';
  private targetCapabilityReveal = 1;
  private currentCapabilityReveal = 1;

  // Section-driven backdrop dim so text-heavy sections stay calm & high-contrast
  private targetBackdropDim = 1;
  private currentBackdropDim = 1;
  private lastDelta = 0.016;

  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedTime = 0;

  // Target vs smoothed state (reused primitives, zero per-frame allocations)
  private targetScroll = 0;
  private currentScroll = 0;
  private targetGather = 0;
  private currentGather = 0;
  private targetWarmAccent = 0;
  private currentWarmAccent = 0;
  private activeChapterIdx = 2; // Quadlabs / current by default

  private readonly targetPointer = new THREE.Vector2(0, 0);
  private readonly currentPointer = new THREE.Vector2(0, 0);
  private readonly tempVec = new THREE.Vector3();

  private isTabHidden = false;
  private isOffscreen = false;
  private resizeHandler: (() => void) | null = null;
  private pointerMoveHandler: ((e: PointerEvent) => void) | null = null;
  private visibilityHandler: (() => void) | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private motionMediaQuery: MediaQueryList | null = null;
  private motionMediaHandler: ((e: MediaQueryListEvent) => void) | null = null;

  private initialized = false;
  private isSmallDevice = false;

  init(canvas: HTMLCanvasElement): void {
    if (this.initialized) return;
    this.canvas = canvas;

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

      // Render first frame immediately
      this.updateSceneTransforms(0.016);
      this.renderOnce();

      if (!this.isReducedMotion()) {
        this.startLoop();
      }
    } catch {
      this.webglSupported.set(false);
      this.dispose();
    }
  }

  setScrollProgress(progress: number): void {
    this.targetScroll = Math.max(0, Math.min(1, progress));
    if (this.isReducedMotion()) {
      this.currentScroll = this.targetScroll;
      this.currentGather = 1;
      this.updateSceneTransforms(0);
      this.renderOnce();
    }
  }

  setGatherProgress(value: number): void {
    this.targetGather = Math.max(0, Math.min(1, value));
    if (this.isReducedMotion()) {
      this.currentGather = 1;
      this.updateSceneTransforms(0);
      this.renderOnce();
    }
  }

  setActiveChapter(index: number): void {
    this.activeChapterIdx = Math.max(0, Math.min(JOURNEY_CHAPTERS.length - 1, index));
    this.targetWarmAccent = 0.85;
    if (this.isReducedMotion()) {
      this.currentWarmAccent = this.targetWarmAccent;
      this.updateSceneTransforms(0);
      this.renderOnce();
    }
  }

  setWarmAccent(value: number): void {
    this.targetWarmAccent = Math.max(0, Math.min(1, value));
  }

  setMaterialMode(mode: CoreMaterialMode): void {
    this.materialMode.set(mode);
    if (this.isReducedMotion()) {
      this.updateSceneTransforms(0);
      this.renderOnce();
    }
  }

  setWarmStudioTint(enabled: boolean): void {
    this.warmStudioTint.set(enabled);
    if (this.isReducedMotion()) {
      this.updateSceneTransforms(0);
      this.renderOnce();
    }
  }

  resetLab(): void {
    this.materialMode.set('surface');
    this.warmStudioTint.set(false);
    if (this.isReducedMotion()) {
      this.updateSceneTransforms(0);
      this.renderOnce();
    }
  }

  /**
   * Register a DOM element whose bounding box receives a live procedural 3D
   * project artifact rendered through the single shared WebGLRenderer via scissor/viewport.
   */
  registerProjectArtifact(id: string, element: HTMLElement, pattern: ProjectVisualPattern): void {
    const existing = this.artifactSlots.get(id);
    if (existing) {
      existing.element = element;
      return;
    }

    const slot: RegisteredArtifactSlot = {
      id,
      element,
      pattern,
      artifact: null,
      targetHover: 0,
      currentHover: 0,
      targetReveal: this.isReducedMotion() ? 1 : 0.35,
      currentReveal: this.isReducedMotion() ? 1 : 0.35,
    };

    if (this.initialized && this.webglSupported()) {
      const dpr = this.renderer?.getPixelRatio() ?? 1;
      slot.artifact = createProjectArtifact(pattern, this.isSmallDevice, dpr);
    }

    this.artifactSlots.set(id, slot);
    if (this.isReducedMotion() && this.initialized) {
      this.renderOnce();
    }
  }

  unregisterProjectArtifact(id: string): void {
    const slot = this.artifactSlots.get(id);
    if (!slot) return;
    slot.artifact?.dispose();
    this.artifactSlots.delete(id);
  }

  setProjectArtifactHover(id: string, hovered: boolean): void {
    const slot = this.artifactSlots.get(id);
    if (!slot) return;
    slot.targetHover = hovered ? 1 : 0;
    if (this.isReducedMotion() && this.initialized) {
      slot.currentHover = slot.targetHover;
      this.renderOnce();
    }
  }

  setProjectArtifactReveal(id: string, reveal: number): void {
    const slot = this.artifactSlots.get(id);
    if (!slot) return;
    slot.targetReveal = Math.max(0, Math.min(1, reveal));
    if (this.isReducedMotion() && this.initialized) {
      slot.currentReveal = slot.targetReveal;
      this.renderOnce();
    }
  }

  /** Drive the background core intensity directly from the active DOM section */
  setBackdropIntensity(intensity: number): void {
    this.targetBackdropDim = Math.max(0, Math.min(1, intensity));
    if (this.isReducedMotion() && this.initialized) {
      this.currentBackdropDim = this.targetBackdropDim;
      this.updateSceneTransforms(0);
      this.renderOnce();
    }
  }

  registerCapabilityField(element: HTMLElement): void {
    this.capabilityElement = element;
    if (this.initialized && this.webglSupported() && !this.capabilityField) {
      const dpr = this.renderer?.getPixelRatio() ?? 1;
      this.capabilityField = createCapabilityField(this.isSmallDevice, dpr);
    }
    if (this.isReducedMotion() && this.initialized) {
      this.renderOnce();
    }
  }

  unregisterCapabilityField(): void {
    this.capabilityField?.dispose();
    this.capabilityField = null;
    this.capabilityElement = null;
  }

  setCapabilityDomain(domain: CapabilityDomain): void {
    this.capabilityDomain = domain;
    if (this.isReducedMotion() && this.initialized) {
      this.renderOnce();
    }
  }

  setCapabilityReveal(reveal: number): void {
    this.targetCapabilityReveal = Math.max(0, Math.min(1, reveal));
    if (this.isReducedMotion() && this.initialized) {
      this.currentCapabilityReveal = this.targetCapabilityReveal;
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

  private setupScene(): void {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      60
    );
    this.camera.position.set(0, 0.1, 7.6);

    // Lightweight reusable camera for scissor-rendered project artifact slots
    this.artifactCamera = new THREE.PerspectiveCamera(38, 1.2, 0.1, 30);
    this.artifactCamera.position.set(0, 0.15, 5.15);
    this.artifactCamera.lookAt(0, 0, 0);

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.buildCore();
    this.buildOrbitalRings();
    this.buildParticleField();
    this.buildJourneyConstellation();

    // Instantiate artifacts for any slots registered before WebGL init finished
    const dpr = this.renderer?.getPixelRatio() ?? 1;
    this.artifactSlots.forEach((slot) => {
      if (!slot.artifact) {
        slot.artifact = createProjectArtifact(slot.pattern, this.isSmallDevice, dpr);
      }
    });
    if (this.capabilityElement && !this.capabilityField) {
      this.capabilityField = createCapabilityField(this.isSmallDevice, dpr);
    }
  }

  private buildCore(): void {
    this.coreGroup = new THREE.Group();
    this.rootGroup!.add(this.coreGroup);

    // Outer procedural shader shell
    const detail = this.isSmallDevice ? 3 : 4;
    const coreGeo = new THREE.IcosahedronGeometry(1.18, detail);
    this.geometries.push(coreGeo);

    this.coreMaterial = new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uGather: { value: this.isReducedMotion() ? 1 : 0 },
        uPulse: { value: 0 },
        uWarmAccent: { value: 0 },
        uSurfaceAlpha: { value: 1 },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
    });
    this.materials.push(this.coreMaterial);

    const coreMesh = new THREE.Mesh(coreGeo, this.coreMaterial);
    this.coreGroup.add(coreMesh);

    // Subtle architectural wireframe meridian overlay (promoted in Wireframe lab mode)
    const wireGeo = new THREE.IcosahedronGeometry(1.26, 2);
    this.geometries.push(wireGeo);
    this.coreWireMaterial = new THREE.MeshBasicMaterial({
      color: 0x5ce1ff,
      wireframe: true,
      transparent: true,
      opacity: 0.085,
      depthWrite: false,
    });
    this.materials.push(this.coreWireMaterial);
    const wireMesh = new THREE.Mesh(wireGeo, this.coreWireMaterial);
    this.coreGroup.add(wireMesh);

    // Vertex point layer reusing the EXACT same coreGeo BufferGeometry (promoted in Points lab mode)
    const dpr = this.renderer?.getPixelRatio() ?? 1;
    this.corePointsMaterial = new THREE.ShaderMaterial({
      vertexShader: CORE_POINTS_VERTEX_SHADER,
      fragmentShader: CORE_POINTS_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uGather: { value: this.isReducedMotion() ? 1 : 0 },
        uPixelRatio: { value: dpr },
        uPointsAlpha: { value: 0 },
        uWarmAccent: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
    });
    this.materials.push(this.corePointsMaterial);
    const corePoints = new THREE.Points(coreGeo, this.corePointsMaterial);
    this.coreGroup.add(corePoints);

    // Subtle inner iris/aperture ring + nucleus detail (clean precision geometry)
    const irisGeo = new THREE.RingGeometry(0.42, 0.455, 64);
    this.geometries.push(irisGeo);
    const irisMat = new THREE.MeshBasicMaterial({
      color: 0x5ce1ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.materials.push(irisMat);
    const irisRing = new THREE.Mesh(irisGeo, irisMat);
    irisRing.position.z = 0.08;
    this.coreGroup.add(irisRing);

    const nucleusGeo = new THREE.SphereGeometry(0.22, 24, 24);
    this.geometries.push(nucleusGeo);
    this.nucleusMaterial = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: NUCLEUS_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uWarmAccent: { value: 0 },
      },
    });
    this.materials.push(this.nucleusMaterial);
    const nucleus = new THREE.Mesh(nucleusGeo, this.nucleusMaterial);
    this.coreGroup.add(nucleus);

    // Precision radial tick marks around the aperture plane
    const tickCount = 48;
    const tickPositions = new Float32Array(tickCount * 2 * 3);
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      const major = i % 6 === 0;
      const rInner = major ? 1.46 : 1.50;
      const rOuter = major ? 1.62 : 1.56;
      const idx = i * 6;
      tickPositions[idx] = Math.cos(angle) * rInner;
      tickPositions[idx + 1] = Math.sin(angle) * rInner;
      tickPositions[idx + 2] = 0;
      tickPositions[idx + 3] = Math.cos(angle) * rOuter;
      tickPositions[idx + 4] = Math.sin(angle) * rOuter;
      tickPositions[idx + 5] = 0;
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute('position', new THREE.BufferAttribute(tickPositions, 3));
    this.geometries.push(tickGeo);

    const tickMat = new THREE.LineBasicMaterial({
      color: 0x78b4ff,
      transparent: true,
      opacity: 0.24,
    });
    this.materials.push(tickMat);
    this.tickRing = new THREE.LineSegments(tickGeo, tickMat);
    this.tickRing.rotation.x = 0.28;
    this.coreGroup.add(this.tickRing);
  }

  private buildOrbitalRings(): void {
    this.ringsGroup = new THREE.Group();
    this.rootGroup!.add(this.ringsGroup);

    const specs = [
      { rx: 1.95, ry: 1.48, rotX: 0.92, rotY: 0.28, color: 0x5ce1ff, opacity: 0.28, arc: Math.PI * 2 },
      { rx: 2.38, ry: 1.82, rotX: 1.24, rotY: -0.58, color: 0x3b82f6, opacity: 0.22, arc: Math.PI * 2 },
      { rx: 2.75, ry: 2.15, rotX: 0.56, rotY: 0.72, color: 0x78b4ff, opacity: 0.14, arc: Math.PI * 2 },
      // Restrained warm amber milestone arc
      { rx: 2.16, ry: 1.66, rotX: 0.98, rotY: -0.22, color: 0xf4a261, opacity: 0.42, arc: Math.PI * 0.62 },
    ];

    const segments = 120;
    for (const s of specs) {
      const pts: number[] = [];
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * s.arc;
        pts.push(Math.cos(theta) * s.rx, Math.sin(theta) * s.ry, 0);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      this.geometries.push(geo);

      const mat = new THREE.LineBasicMaterial({
        color: s.color,
        transparent: true,
        opacity: s.opacity,
        depthWrite: false,
      });
      this.materials.push(mat);

      const line = new THREE.Line(geo, mat);
      line.rotation.set(s.rotX, s.rotY, 0);
      this.ringsGroup.add(line);
      this.orbitalLines.push(line);
    }
  }

  private buildParticleField(): void {
    const count = this.isSmallDevice ? 460 : 920;

    const corePositions = new Float32Array(count * 3);
    const startPositions = new Float32Array(count * 3);
    const journeyPositions = new Float32Array(count * 3);
    const clusterPositions = new Float32Array(count * 3);
    const skillPositions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    const colorMix = new Float32Array(count);

    // 4 organized cluster centers matching Selected Work projects
    const clusterCenters = [
      new THREE.Vector3(-2.85, 1.1, -0.4),
      new THREE.Vector3(2.8, 0.95, -0.2),
      new THREE.Vector3(-2.45, -1.35, 0.35),
      new THREE.Vector3(2.65, -1.25, 0.15),
    ];

    // Deterministic pseudo-random helper so layout feels intentional every load
    let seedState = 133742;
    const rand = (): number => {
      seedState = (seedState * 16807) % 2147483647;
      return (seedState - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const u = rand();
      const v = rand();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);

      // 1. Compact hero orbital shell
      const rCore = 1.65 + Math.pow(rand(), 0.7) * 2.1;
      corePositions[i3] = rCore * Math.sin(phi) * Math.cos(theta);
      corePositions[i3 + 1] = rCore * Math.sin(phi) * Math.sin(theta) * 0.78;
      corePositions[i3 + 2] = rCore * Math.cos(phi) * 0.85;

      // 2. Initial dispersed field (before gather)
      const rStart = 4.6 + rand() * 5.2;
      startPositions[i3] = rStart * Math.sin(phi) * Math.cos(theta) * 1.25;
      startPositions[i3 + 1] = rStart * Math.sin(phi) * Math.sin(theta) * 0.85;
      startPositions[i3 + 2] = (rand() - 0.5) * 6.0;

      // 3. Journey constellation field (spread along horizontal progression ribbon)
      const ribbonX = (rand() - 0.5) * 8.4;
      const ribbonY = Math.sin(ribbonX * 0.72) * 0.85 + (rand() - 0.5) * 2.1;
      const ribbonZ = (rand() - 0.5) * 2.6;
      journeyPositions[i3] = ribbonX;
      journeyPositions[i3 + 1] = ribbonY;
      journeyPositions[i3 + 2] = ribbonZ;

      // 4. Work section: 4 organized project clusters
      const cIdx = i % clusterCenters.length;
      const center = clusterCenters[cIdx];
      const cr = 0.25 + Math.pow(rand(), 0.65) * 0.92;
      clusterPositions[i3] = center.x + cr * Math.sin(phi) * Math.cos(theta);
      clusterPositions[i3 + 1] = center.y + cr * Math.sin(phi) * Math.sin(theta);
      clusterPositions[i3 + 2] = center.z + cr * Math.cos(phi) * 0.7;

      // 5. Skills & ending: structured concentric lattice rings
      const layer = i % 3;
      const ringRadius = layer === 0 ? 2.1 : layer === 1 ? 3.25 : 4.4;
      const ringAngle = (i / count) * Math.PI * 2 * (layer + 3) + rand() * 0.14;
      skillPositions[i3] = Math.cos(ringAngle) * ringRadius;
      skillPositions[i3 + 1] = Math.sin(ringAngle) * ringRadius * 0.42 + (layer - 1) * 0.78;
      skillPositions[i3 + 2] = Math.sin(ringAngle * 2.0) * 0.55 - 0.6;

      // Occasional larger warm milestone points
      const isMilestone = rand() > 0.91;
      sizes[i] = isMilestone ? 2.4 + rand() * 1.4 : 0.9 + rand() * 1.5;
      seeds[i] = rand();
      colorMix[i] = isMilestone ? 0.88 + rand() * 0.12 : rand() * 0.72;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(corePositions, 3));
    particleGeo.setAttribute('aStartPos', new THREE.BufferAttribute(startPositions, 3));
    particleGeo.setAttribute('aJourneyPos', new THREE.BufferAttribute(journeyPositions, 3));
    particleGeo.setAttribute('aClusterPos', new THREE.BufferAttribute(clusterPositions, 3));
    particleGeo.setAttribute('aSkillPos', new THREE.BufferAttribute(skillPositions, 3));
    particleGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    particleGeo.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));
    this.geometries.push(particleGeo);

    const dpr = this.renderer?.getPixelRatio() ?? 1;
    this.particleMaterial = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uGather: { value: this.isReducedMotion() ? 1 : 0 },
        uScroll: { value: 0 },
        uPixelRatio: { value: dpr },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
    });
    this.materials.push(this.particleMaterial);

    const points = new THREE.Points(particleGeo, this.particleMaterial);
    this.rootGroup!.add(points);
  }

  private buildJourneyConstellation(): void {
    this.milestoneGroup = new THREE.Group();
    this.rootGroup!.add(this.milestoneGroup);

    const nodeGeo = new THREE.OctahedronGeometry(0.11, 0);
    this.geometries.push(nodeGeo);

    const linePts: number[] = [];

    JOURNEY_CHAPTERS.forEach((chapter, idx) => {
      const a = chapter.constellationAnchor;
      const mat = new THREE.MeshBasicMaterial({
        color: idx === this.activeChapterIdx ? 0xf4a261 : 0x5ce1ff,
        transparent: true,
        opacity: 0.0,
      });
      this.materials.push(mat);
      this.milestoneMaterials.push(mat);

      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.position.set(a.x, a.y, a.z);
      this.milestoneGroup!.add(mesh);
      this.milestoneMeshes.push(mesh);

      if (idx > 0) {
        const prev = JOURNEY_CHAPTERS[idx - 1].constellationAnchor;
        linePts.push(prev.x, prev.y, prev.z, a.x, a.y, a.z);
      }
      // Connect anchor subtly to core
      linePts.push(0, 0, 0, a.x, a.y, a.z);
    });

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
    this.geometries.push(lineGeo);

    this.milestoneLineMat = new THREE.LineBasicMaterial({
      color: 0x5ce1ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.materials.push(this.milestoneLineMat);

    const lines = new THREE.LineSegments(lineGeo, this.milestoneLineMat);
    this.milestoneGroup.add(lines);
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
        const entry = entries[0];
        this.isOffscreen = !entry?.isIntersecting;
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
          this.currentGather = 1;
          this.currentScroll = this.targetScroll;
          this.currentPointer.set(0, 0);
          this.updateSceneTransforms(0);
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

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);

    if (this.particleMaterial) {
      this.particleMaterial.uniforms['uPixelRatio'].value = dpr;
    }
    if (this.corePointsMaterial) {
      this.corePointsMaterial.uniforms['uPixelRatio'].value = dpr;
    }
    this.artifactSlots.forEach((slot) => slot.artifact?.setPixelRatio(dpr));
    this.capabilityField?.setPixelRatio(dpr);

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
        const delta = this.lastTimestamp ? Math.min((timestamp - this.lastTimestamp) / 1000, 0.05) : 0.016;
        this.lastTimestamp = timestamp;
        this.elapsedTime += delta;

        this.updateSceneTransforms(delta);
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

  private updateSceneTransforms(delta: number): void {
    if (!this.rootGroup || !this.coreGroup || !this.ringsGroup || !this.camera) return;
    this.lastDelta = delta;

    const lerpRate = delta === 0 ? 1 : Math.min(1, delta * 5.2);
    this.currentScroll += (this.targetScroll - this.currentScroll) * lerpRate;
    this.currentGather += (this.targetGather - this.currentGather) * (delta === 0 ? 1 : Math.min(1, delta * 3.0));
    this.currentWarmAccent += (this.targetWarmAccent - this.currentWarmAccent) * lerpRate;
    this.currentPointer.x += (this.targetPointer.x - this.currentPointer.x) * (delta === 0 ? 1 : Math.min(1, delta * 4.0));
    this.currentPointer.y += (this.targetPointer.y - this.currentPointer.y) * (delta === 0 ? 1 : Math.min(1, delta * 4.0));

    const s = this.currentScroll;
    const isDesktop = window.innerWidth >= 960;

    // Smoothly blend Material lab presentation reusing the single existing geometry & loop
    const mode = this.materialMode();
    const targetSurface = mode === 'surface' ? 1.0 : mode === 'wireframe' ? 0.14 : 0.05;
    const targetWire = mode === 'wireframe' ? 0.68 : mode === 'points' ? 0.06 : 0.085;
    const targetPoints = mode === 'points' ? 0.92 : mode === 'wireframe' ? 0.18 : 0.0;
    const warmFinal = this.warmStudioTint() ? 0.96 : this.currentWarmAccent;

    this.currentSurfaceAlpha += (targetSurface - this.currentSurfaceAlpha) * lerpRate;
    this.currentWireOpacity += (targetWire - this.currentWireOpacity) * lerpRate;
    this.currentPointsAlpha += (targetPoints - this.currentPointsAlpha) * lerpRate;

    // Frame core slightly clearer on the right during the compact Material lab band
    let desiredX = isDesktop ? 1.55 : 0.0;
    let desiredY = isDesktop ? 0.08 : 0.95;
    let desiredScale = isDesktop ? 1.0 : 0.68;

    if (s < 0.34) {
      const k = Math.min(1, Math.max(0, (s - 0.08) / 0.22));
      desiredX = THREE.MathUtils.lerp(isDesktop ? 1.55 : 0, isDesktop ? 0.35 : 0, k);
      desiredY = THREE.MathUtils.lerp(isDesktop ? 0.08 : 0.95, 0.25, k);
      desiredScale = THREE.MathUtils.lerp(isDesktop ? 1.0 : 0.68, isDesktop ? 0.88 : 0.62, k);
    } else if (s < 0.62) {
      const k = Math.min(1, Math.max(0, (s - 0.34) / 0.16));
      desiredX = THREE.MathUtils.lerp(isDesktop ? 0.35 : 0, 0, k);
      desiredY = THREE.MathUtils.lerp(0.25, 0.05, k);
      desiredScale = THREE.MathUtils.lerp(isDesktop ? 0.88 : 0.62, isDesktop ? 0.78 : 0.56, k);
    } else if (s < 0.8) {
      const k = Math.min(1, Math.max(0, (s - 0.62) / 0.1));
      desiredX = THREE.MathUtils.lerp(0, isDesktop ? 1.65 : 0, k);
      desiredY = THREE.MathUtils.lerp(0.05, 0.02, k);
      desiredScale = THREE.MathUtils.lerp(isDesktop ? 0.78 : 0.56, isDesktop ? 1.06 : 0.68, k);
    } else {
      const k = Math.min(1, Math.max(0, (s - 0.8) / 0.14));
      desiredX = THREE.MathUtils.lerp(isDesktop ? 1.65 : 0, isDesktop ? -0.45 : 0, k);
      desiredY = THREE.MathUtils.lerp(0.02, -0.08, k);
      desiredScale = THREE.MathUtils.lerp(isDesktop ? 1.06 : 0.68, isDesktop ? 0.84 : 0.58, k);
    }

    this.rootGroup.position.set(
      desiredX + this.currentPointer.x * 0.14,
      desiredY + this.currentPointer.y * 0.1,
      0
    );
    this.rootGroup.scale.setScalar(desiredScale);

    // Subtle camera parallax and dolly depth
    this.camera.position.x = this.currentPointer.x * 0.34;
    this.camera.position.y = 0.08 + this.currentPointer.y * 0.22;
    this.camera.position.z = 7.6 + Math.sin(s * Math.PI) * 1.15;
    this.tempVec.set(0, 0, 0);
    this.camera.lookAt(this.tempVec);

    // Core & rings calm rotation
    const calmTime = this.isReducedMotion() ? 0 : this.elapsedTime;
    this.coreGroup.rotation.y = calmTime * 0.14 + s * 2.2;
    this.coreGroup.rotation.x = Math.sin(calmTime * 0.18) * 0.08 + s * 0.45;

    if (this.tickRing) {
      this.tickRing.rotation.z = -calmTime * 0.09 - s * 1.1;
    }

    this.orbitalLines.forEach((line, idx) => {
      const dir = idx % 2 === 0 ? 1 : -1;
      line.rotation.z = calmTime * (0.06 + idx * 0.018) * dir + s * 0.85 * dir;
      const expand = 1 + THREE.MathUtils.smoothstep(s, 0.18, 0.78) * (0.28 + idx * 0.08);
      line.scale.setScalar(expand * (0.76 + 0.24 * this.currentGather));
    });

    // Journey constellation anchor visibility & active warm amber highlight
    const journeyVisibility =
      THREE.MathUtils.smoothstep(s, 0.1, 0.2) * (1 - THREE.MathUtils.smoothstep(s, 0.34, 0.46));

    if (this.milestoneLineMat) {
      this.milestoneLineMat.opacity = journeyVisibility * 0.36;
    }

    this.milestoneMeshes.forEach((mesh, idx) => {
      const isActive = idx === this.activeChapterIdx;
      const mat = this.milestoneMaterials[idx];
      if (mat) {
        mat.color.setHex(isActive ? 0xf4a261 : 0x5ce1ff);
        mat.opacity = journeyVisibility * (isActive ? 0.95 : 0.48);
      }
      mesh.scale.setScalar(isActive ? 1.55 + Math.sin(calmTime * 2.2) * 0.12 : 0.95);
      mesh.rotation.y = calmTime * 0.65 + idx;
    });

    // Smooth section-driven backdrop dimming (keeps Work, Skills & About crisp and high-contrast)
    this.currentBackdropDim += (this.targetBackdropDim - this.currentBackdropDim) * lerpRate;
    const isDesktopLab = window.innerWidth >= 920;
    const effectiveDim =
      !isDesktopLab && this.targetBackdropDim > 0.85 && s > 0.6
        ? Math.min(this.currentBackdropDim, 0.36)
        : this.currentBackdropDim;

    // Shader uniforms
    if (this.coreMaterial) {
      this.coreMaterial.uniforms['uTime'].value = calmTime;
      this.coreMaterial.uniforms['uScroll'].value = s;
      this.coreMaterial.uniforms['uGather'].value = this.currentGather;
      this.coreMaterial.uniforms['uWarmAccent'].value = warmFinal;
      this.coreMaterial.uniforms['uSurfaceAlpha'].value = this.currentSurfaceAlpha * effectiveDim;
      this.coreMaterial.uniforms['uPointer'].value.copy(this.currentPointer);
    }

    if (this.coreWireMaterial) {
      this.coreWireMaterial.opacity = this.currentWireOpacity * effectiveDim;
      this.coreWireMaterial.color.setHex(this.warmStudioTint() ? 0xf4a261 : 0x5ce1ff);
    }

    if (this.corePointsMaterial) {
      this.corePointsMaterial.uniforms['uTime'].value = calmTime;
      this.corePointsMaterial.uniforms['uScroll'].value = s;
      this.corePointsMaterial.uniforms['uGather'].value = this.currentGather;
      this.corePointsMaterial.uniforms['uPointsAlpha'].value = this.currentPointsAlpha * effectiveDim;
      this.corePointsMaterial.uniforms['uWarmAccent'].value = warmFinal;
      this.corePointsMaterial.uniforms['uPointer'].value.copy(this.currentPointer);
    }

    if (this.particleMaterial) {
      this.particleMaterial.uniforms['uTime'].value = calmTime;
      this.particleMaterial.uniforms['uGather'].value = this.currentGather;
      this.particleMaterial.uniforms['uScroll'].value = s;
      this.particleMaterial.uniforms['uPointer'].value.copy(this.currentPointer);
    }

    if (this.nucleusMaterial) {
      this.nucleusMaterial.uniforms['uWarmAccent'].value = warmFinal;
    }

    this.currentCapabilityReveal += (this.targetCapabilityReveal - this.currentCapabilityReveal) * lerpRate;

    // Smooth hover/reveal interpolation for registered project artifacts
    this.artifactSlots.forEach((slot) => {
      slot.currentHover += (slot.targetHover - slot.currentHover) * lerpRate;
      slot.currentReveal += (slot.targetReveal - slot.currentReveal) * lerpRate;
    });
  }

  private renderOnce(): void {
    if (!this.renderer || !this.scene || !this.camera) return;

    const vw = window.innerWidth;
    const vh = Math.max(window.innerHeight, 1);

    this.renderer.autoClear = false;
    this.renderer.setScissorTest(false);
    this.renderer.setViewport(0, 0, vw, vh);
    this.renderer.clear();

    // Pass 1: Persistent full-screen hero / constellation / material-lab backdrop
    this.renderer.render(this.scene, this.camera);

    // Pass 2: On-screen procedural 3D Project Artifacts via shared-renderer scissor/viewport
    if (this.artifactCamera && this.artifactSlots.size > 0) {
      const reduced = this.isReducedMotion();
      const calmTime = reduced ? 0 : this.elapsedTime;

      this.artifactSlots.forEach((slot) => {
        if (!slot.artifact) return;
        const rect = slot.element.getBoundingClientRect();

        // Skip rendering completely when offscreen or collapsed
        if (rect.width < 10 || rect.height < 10 || rect.bottom <= 0 || rect.top >= vh) {
          return;
        }

        const x = rect.left;
        const y = vh - rect.bottom;
        const w = rect.width;
        const h = rect.height;

        this.artifactCamera!.aspect = w / h;
        this.artifactCamera!.updateProjectionMatrix();

        slot.artifact.update(
          calmTime,
          slot.currentHover,
          this.currentPointer,
          slot.currentReveal,
          reduced
        );

        this.renderer!.setScissorTest(true);
        this.renderer!.setScissor(x, y, w, h);
        this.renderer!.setViewport(x, y, w, h);
        this.renderer!.render(slot.artifact.scene, this.artifactCamera!);
      });
    }

    // Pass 3: On-screen 3D Capability Field (Skills section) via same shared renderer
    if (this.capabilityField && this.capabilityElement) {
      const rect = this.capabilityElement.getBoundingClientRect();
      if (rect.width >= 20 && rect.height >= 20 && rect.bottom > 0 && rect.top < vh) {
        const reduced = this.isReducedMotion();
        const calmTime = reduced ? 0 : this.elapsedTime;
        this.capabilityField.camera.aspect = rect.width / rect.height;
        this.capabilityField.camera.updateProjectionMatrix();
        this.capabilityField.update(
          calmTime,
          this.capabilityDomain,
          this.currentPointer,
          this.currentCapabilityReveal,
          reduced,
          this.lastDelta
        );

        this.renderer.setScissorTest(true);
        this.renderer.setScissor(rect.left, vh - rect.bottom, rect.width, rect.height);
        this.renderer.setViewport(rect.left, vh - rect.bottom, rect.width, rect.height);
        this.renderer.render(this.capabilityField.scene, this.capabilityField.camera);
      }
    }

    this.renderer.setScissorTest(false);
    this.renderer.setViewport(0, 0, vw, vh);
  }

  dispose(): void {
    this.stopLoop();

    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
    if (this.pointerMoveHandler) {
      window.removeEventListener('pointermove', this.pointerMoveHandler);
    }
    if (this.visibilityHandler) {
      document.removeEventListener('visibilitychange', this.visibilityHandler);
    }
    this.intersectionObserver?.disconnect();
    if (this.motionMediaQuery && this.motionMediaHandler) {
      this.motionMediaQuery.removeEventListener('change', this.motionMediaHandler);
    }

    this.artifactSlots.forEach((slot) => slot.artifact?.dispose());
    this.artifactSlots.clear();
    this.capabilityField?.dispose();
    this.capabilityField = null;
    this.capabilityElement = null;

    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.geometries = [];
    this.materials = [];

    this.renderer?.dispose();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.artifactCamera = null;
    this.canvas = null;
    this.initialized = false;
  }
}
