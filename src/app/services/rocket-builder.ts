import * as THREE from 'three';

export interface RocketRig {
  group: THREE.Group;
  launchpadGroup: THREE.Group;
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  update: (params: {
    time: number;
    scroll: number;
    throttle: number;
    launchHeat: number;
    warmTint: number;
    backdropDim: number;
    pointer: THREE.Vector2;
    launchOffset: number;
  }) => void;
}

const ROCKET_BODY_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uThrottle;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vHeight;

  void main() {
    vLocalPos = position;
    vHeight = clamp((position.y + 1.55) / 3.6, 0.0, 1.0);

    // Very gentle slow breathing along hull (no high-frequency vibration)
    float breath = sin(uTime * 1.4 + position.y * 2.2) * 0.0008 * uThrottle;
    vec3 displaced = position + normal * breath;

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ROCKET_BODY_FRAG = /* glsl */ `
  uniform float uScroll;
  uniform float uThrottle;
  uniform float uLaunchHeat;
  uniform float uWarmTint;
  uniform float uBackdropDim;
  uniform vec2 uPointer;

  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vHeight;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);

    vec3 keyDir = normalize(vec3(0.68 + uPointer.x * 0.22, 0.6 + uPointer.y * 0.18, 0.85));
    vec3 fillDir = normalize(vec3(-0.72, -0.25, 0.45));
    vec3 backRim = normalize(vec3(-0.35, 0.48, -0.82));

    float keyLight = max(dot(N, keyDir), 0.0);
    float fillLight = max(dot(N, fillDir), 0.0) * 0.34;
    float spec = pow(max(dot(reflect(-keyDir, N), V), 0.0), 32.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.55);
    float rimLight = pow(max(dot(N, backRim), 0.0), 1.8) * 0.35;

    // Warm ivory ceramic upper hull, deep slate bands, muted coral accent, dark titanium nozzle
    vec3 ceramicWhite = vec3(0.86, 0.84, 0.79);
    vec3 coolSlate = vec3(0.11, 0.16, 0.26);
    vec3 darkCarbon = vec3(0.055, 0.072, 0.11);
    vec3 coralAccent = vec3(0.85, 0.43, 0.25);
    vec3 orbitalCyan = vec3(0.42, 0.84, 0.96);
    vec3 launchAmber = vec3(0.95, 0.61, 0.35);

    vec3 baseColor = ceramicWhite;

    float isNozzle = 1.0 - smoothstep(0.12, 0.15, vHeight);
    baseColor = mix(baseColor, darkCarbon, isNozzle);

    float isSkirt = smoothstep(0.14, 0.16, vHeight) * (1.0 - smoothstep(0.22, 0.24, vHeight));
    baseColor = mix(baseColor, coolSlate, isSkirt);

    float isStripe = smoothstep(0.455, 0.465, vHeight) * (1.0 - smoothstep(0.505, 0.515, vHeight));
    baseColor = mix(baseColor, coralAccent, isStripe);

    float isInterstage = smoothstep(0.70, 0.71, vHeight) * (1.0 - smoothstep(0.745, 0.755, vHeight));
    baseColor = mix(baseColor, coolSlate, isInterstage);

    float isNoseCap = smoothstep(0.915, 0.935, vHeight);
    baseColor = mix(baseColor, coralAccent * 0.92, isNoseCap * 0.85);

    // Subtle analytical panel seams (zero textures)
    float seamH = smoothstep(0.965, 0.996, abs(sin(vLocalPos.y * 10.5)));
    float seamV = smoothstep(0.978, 0.998, abs(sin(atan(vLocalPos.z, vLocalPos.x + 1e-5) * 4.0)));
    float seams = max(seamH * 0.52, seamV * 0.32) * (1.0 - isNozzle * 0.6);

    // Small forward viewport reflection
    float angleDiff = abs(atan(vLocalPos.x, vLocalPos.z + 1e-5));
    float windowMask =
      (1.0 - smoothstep(0.058, 0.082, abs(vHeight - 0.61))) *
      (1.0 - smoothstep(0.16, 0.23, angleDiff));

    vec3 lit = baseColor * (0.22 + keyLight * 0.78 + fillLight);
    lit -= seams * 0.08;
    lit += orbitalCyan * (spec * 0.24 + rimLight * 0.3);
    lit = mix(lit, orbitalCyan * 1.12, windowMask * 0.75);

    // Warm upward exhaust bounce illuminating the lower skirt and fins
    float exhaustBounce = (1.0 - smoothstep(0.0, 0.48, vHeight)) * uThrottle;
    float downFacing = clamp(-N.y * 0.55 + 0.45, 0.0, 1.0);
    lit += launchAmber * exhaustBounce * downFacing * 0.72;

    // Warm rim at launch cooling toward orbital cyan in deep space
    vec3 rimColor = mix(orbitalCyan, launchAmber, clamp(uLaunchHeat * 0.56 + uWarmTint * 0.42, 0.0, 0.92));
    lit += rimColor * fresnel * (0.4 + uScroll * 0.24);

    // Small distant ember glow when rocket settles far on the horizon at Contact
    float distantGlow = smoothstep(0.86, 1.0, uScroll);
    lit = mix(lit, launchAmber * 1.18, distantGlow * 0.55);

    float alpha = clamp((0.92 + fresnel * 0.08) * uBackdropDim, 0.0, 1.0);
    gl_FragColor = vec4(lit, alpha);
  }
`;

const EXHAUST_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uThrottle;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    // ConeGeometry rotated by PI puts wide rim (uv.y = 0) at nozzle exit and tip (uv.y = 1) at bottom
    float tipFactor = uv.y;
    float sway =
      sin(uTime * 4.2 + position.y * 3.5 + position.x * 2.2) * 0.024 +
      cos(uTime * 2.8 - position.y * 2.6 + position.z * 2.0) * 0.018;

    vec3 p = position;
    p.xz *= (1.0 + sway * tipFactor * (0.35 + uThrottle * 0.85));
    p.y *= (0.48 + uThrottle * 0.82);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const EXHAUST_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uThrottle;
  uniform float uAltitude;
  uniform float uLayerCore;
  uniform float uBackdropDim;
  varying vec2 vUv;

  void main() {
    // RotateX(PI) flips ConeGeometry UVs: along = 1.0 at nozzle exit, 0.0 at tip
    float along = 1.0 - vUv.y;
    float pulse = 0.92 + 0.08 * sin(uTime * 3.6 + along * 8.0);
    float band = 0.93 + 0.07 * sin(along * 12.0 - uTime * 5.2);

    vec3 hotCore = vec3(1.0, 0.96, 0.86);
    vec3 warmFlame = vec3(0.95, 0.56, 0.30);
    vec3 coralOuter = vec3(0.82, 0.36, 0.24);
    vec3 orbitIon = vec3(0.42, 0.84, 0.96);

    vec3 tailColor = mix(coralOuter, orbitIon, smoothstep(0.35, 0.82, uAltitude));
    vec3 midColor = mix(warmFlame, orbitIon * 1.05, smoothstep(0.45, 0.9, uAltitude));

    vec3 col = mix(tailColor, midColor, smoothstep(0.08, 0.55, along));
    col = mix(col, hotCore, smoothstep(0.62, 0.98, along) * (0.55 + uLayerCore * 0.45));

    float fadeTip = smoothstep(0.0, 0.54, along);
    float fadeNozzle = smoothstep(1.0, 0.9, along);
    float alpha = fadeTip * fadeNozzle * pulse * band * (0.14 + uThrottle * 0.74) * (0.65 + uLayerCore * 0.35);
    alpha *= uBackdropDim;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  }
`;

const PAD_GLOW_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PAD_GLOW_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uHeat;
  uniform float uBackdropDim;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - vec2(0.5);
    float dist = length(centered) * 2.0;
    float glow = exp(-dist * dist * 4.2);
    float ring = smoothstep(0.032, 0.0, abs(dist - 0.54)) * 0.4;
    float innerRing = smoothstep(0.018, 0.0, abs(dist - 0.3)) * 0.3;

    vec3 warm = vec3(0.92, 0.54, 0.30);
    vec3 slate = vec3(0.38, 0.62, 0.88);
    vec3 col = mix(slate, warm, smoothstep(0.1, 0.85, glow + uHeat * 0.38));

    float breath = 0.92 + 0.08 * sin(uTime * 1.8);
    float alpha = (glow * (0.28 + uHeat * 0.34) + ring + innerRing) * breath * uBackdropDim;
    alpha *= smoothstep(1.0, 0.72, dist);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.68));
  }
`;

export function buildProceduralRocket(isSmall: boolean): RocketRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const group = new THREE.Group();
  const radialSegs = isSmall ? 22 : 34;

  const bodyMaterial = new THREE.ShaderMaterial({
    vertexShader: ROCKET_BODY_VERT,
    fragmentShader: ROCKET_BODY_FRAG,
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uThrottle: { value: 0.42 },
      uLaunchHeat: { value: 0.9 },
      uWarmTint: { value: 0.2 },
      uBackdropDim: { value: 1 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    },
  });
  materials.push(bodyMaterial);

  // Sculpted ogive fuselage + nose cone
  const hullProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -1.06),
    new THREE.Vector2(0.28, -1.06),
    new THREE.Vector2(0.35, -0.92),
    new THREE.Vector2(0.37, -0.78),
    new THREE.Vector2(0.37, 0.36),
    new THREE.Vector2(0.365, 0.82),
    new THREE.Vector2(0.34, 1.08),
    new THREE.Vector2(0.29, 1.32),
    new THREE.Vector2(0.21, 1.56),
    new THREE.Vector2(0.11, 1.8),
    new THREE.Vector2(0.032, 1.98),
    new THREE.Vector2(0.001, 2.04),
  ];
  const hullGeo = new THREE.LatheGeometry(hullProfile, radialSegs);
  geometries.push(hullGeo);
  group.add(new THREE.Mesh(hullGeo, bodyMaterial));

  // Flared parabolic engine bell nozzle
  const bellProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.11, -1.05),
    new THREE.Vector2(0.13, -1.16),
    new THREE.Vector2(0.21, -1.34),
    new THREE.Vector2(0.26, -1.52),
    new THREE.Vector2(0.23, -1.53),
    new THREE.Vector2(0.18, -1.35),
    new THREE.Vector2(0.09, -1.16),
  ];
  const bellGeo = new THREE.LatheGeometry(bellProfile, isSmall ? 18 : 26);
  geometries.push(bellGeo);
  group.add(new THREE.Mesh(bellGeo, bodyMaterial));

  // Structural collar rings catching subtle light
  const collarGeo = new THREE.TorusGeometry(0.376, 0.015, 10, radialSegs);
  geometries.push(collarGeo);
  [-0.78, 0.14, 0.98].forEach((yPos) => {
    const ring = new THREE.Mesh(collarGeo, bodyMaterial);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = yPos;
    group.add(ring);
  });

  // Four swept delta fins with bevels
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0.05);
  finShape.quadraticCurveTo(0.24, -0.18, 0.48, -0.66);
  finShape.lineTo(0.5, -0.94);
  finShape.quadraticCurveTo(0.28, -0.82, 0, -0.68);
  finShape.closePath();

  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.044,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 8,
  });
  finGeo.translate(0, 0, -0.022);
  geometries.push(finGeo);

  for (let i = 0; i < 4; i++) {
    const finHolder = new THREE.Group();
    finHolder.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
    const fin = new THREE.Mesh(finGeo, bodyMaterial);
    fin.position.set(0.33, -0.26, 0);
    finHolder.add(fin);
    group.add(finHolder);
  }

  // Dual-layer custom GLSL exhaust plume
  const outerPlumeGeo = new THREE.ConeGeometry(0.28, 2.2, isSmall ? 18 : 24, 10, true);
  outerPlumeGeo.rotateX(Math.PI);
  outerPlumeGeo.translate(0, -1.1, 0);
  geometries.push(outerPlumeGeo);

  const exhaustOuterMat = new THREE.ShaderMaterial({
    vertexShader: EXHAUST_VERT,
    fragmentShader: EXHAUST_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uThrottle: { value: 0.42 },
      uAltitude: { value: 0 },
      uLayerCore: { value: 0.1 },
      uBackdropDim: { value: 1 },
    },
  });
  materials.push(exhaustOuterMat);
  const outerPlume = new THREE.Mesh(outerPlumeGeo, exhaustOuterMat);
  outerPlume.position.y = -1.48;
  group.add(outerPlume);

  const corePlumeGeo = new THREE.ConeGeometry(0.145, 1.4, isSmall ? 14 : 20, 8, true);
  corePlumeGeo.rotateX(Math.PI);
  corePlumeGeo.translate(0, -0.7, 0);
  geometries.push(corePlumeGeo);

  const exhaustCoreMat = new THREE.ShaderMaterial({
    vertexShader: EXHAUST_VERT,
    fragmentShader: EXHAUST_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uThrottle: { value: 0.42 },
      uAltitude: { value: 0 },
      uLayerCore: { value: 1.0 },
      uBackdropDim: { value: 1 },
    },
  });
  materials.push(exhaustCoreMat);
  const corePlume = new THREE.Mesh(corePlumeGeo, exhaustCoreMat);
  corePlume.position.y = -1.48;
  group.add(corePlume);

  // Quiet launchpad glow disc underneath grounded rocket
  const launchpadGroup = new THREE.Group();
  const padPlaneGeo = new THREE.PlaneGeometry(5.8, 5.8);
  geometries.push(padPlaneGeo);
  const launchpadMat = new THREE.ShaderMaterial({
    vertexShader: PAD_GLOW_VERT,
    fragmentShader: PAD_GLOW_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uHeat: { value: 0.85 },
      uBackdropDim: { value: 1 },
    },
  });
  materials.push(launchpadMat);
  const padGlow = new THREE.Mesh(padPlaneGeo, launchpadMat);
  padGlow.rotation.x = -Math.PI / 2;
  padGlow.position.y = -1.62;
  launchpadGroup.add(padGlow);

  return {
    group,
    launchpadGroup,
    geometries,
    materials,
    update({ time, scroll, throttle, launchHeat, warmTint, backdropDim, pointer, launchOffset }) {
      bodyMaterial.uniforms['uTime'].value = time;
      bodyMaterial.uniforms['uScroll'].value = scroll;
      bodyMaterial.uniforms['uThrottle'].value = throttle;
      bodyMaterial.uniforms['uLaunchHeat'].value = launchHeat;
      bodyMaterial.uniforms['uWarmTint'].value = warmTint;
      bodyMaterial.uniforms['uBackdropDim'].value = backdropDim;
      bodyMaterial.uniforms['uPointer'].value.copy(pointer);

      const altitude = THREE.MathUtils.clamp(scroll * 1.35, 0, 1);

      exhaustOuterMat.uniforms['uTime'].value = time;
      exhaustOuterMat.uniforms['uThrottle'].value = throttle;
      exhaustOuterMat.uniforms['uAltitude'].value = altitude;
      exhaustOuterMat.uniforms['uBackdropDim'].value = backdropDim;

      exhaustCoreMat.uniforms['uTime'].value = time;
      exhaustCoreMat.uniforms['uThrottle'].value = throttle;
      exhaustCoreMat.uniforms['uAltitude'].value = altitude;
      exhaustCoreMat.uniforms['uBackdropDim'].value = backdropDim;

      const padFade = 1.0 - THREE.MathUtils.smoothstep(scroll, 0.02, 0.16);
      launchpadMat.uniforms['uTime'].value = time;
      launchpadMat.uniforms['uHeat'].value = launchHeat * (0.65 + throttle * 0.35);
      launchpadMat.uniforms['uBackdropDim'].value = padFade * backdropDim;
      launchpadGroup.visible = padFade > 0.01;
      launchpadGroup.position.y = -launchOffset * 0.35;
    },
  };
}
