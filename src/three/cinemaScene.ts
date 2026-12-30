import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type CinemaSceneMode = 'intro' | 'ambient';

export interface CinemaSceneOptions {
  container: HTMLElement;
  mode: CinemaSceneMode;
  onProgress?: (seconds: number) => void;
  onContextLost?: () => void;
}

export interface CinemaSceneController {
  setTime: (seconds: number) => void;
  setPlaying: (playing: boolean) => void;
  setPointer: (x: number, y: number) => void;
  dispose: () => void;
  isSoftwareGl: boolean;
}

export const INTRO_DURATION = 8.0;

// Pre-allocated math helpers for zero GC inside render loop
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _targetCam = new THREE.Vector3();
const _lookAt = new THREE.Vector3(0, 0, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createCinemaVfxScene({
  container,
  mode,
  onProgress,
  onContextLost,
}: CinemaSceneOptions): CinemaSceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x050811, 1);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050811);
  scene.fog = new THREE.FogExp2(0x050811, mode === 'intro' ? 0.042 : 0.048);

  const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120);
  camera.position.set(0, 0.4, mode === 'intro' ? 14 : 9.2);

  // Studio environment reflection for brushed metals and optical prism plates
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  pmremGenerator.dispose();

  // Warm / Cool cinematic 3-point lighting rig
  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffdfb0, 2.2);
  keyLight.position.set(6, 7, 8);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.4);
  rimLight.position.set(-7, 2, -6);
  scene.add(rimLight);

  const accentPoint = new THREE.PointLight(0x2563eb, 18, 26, 2);
  accentPoint.position.set(0, 0, 2.2);
  scene.add(accentPoint);

  const goldPoint = new THREE.PointLight(0xf59e0b, 11, 20, 2);
  goldPoint.position.set(3.8, -1.6, 3.0);
  scene.add(goldPoint);

  // Resource tracker for clean disposal
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
    geometries.push(geo);
    return geo;
  };
  const trackMat = <T extends THREE.Material>(mat: T): T => {
    materials.push(mat);
    return mat;
  };

  // --- Multi-Part Hero 3D Cinema Reel & Optical VFX Core ---
  const heroGroup = new THREE.Group();
  scene.add(heroGroup);

  const brushedTitanium = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xb8c4d9,
      metalness: 0.92,
      roughness: 0.24,
      clearcoat: 0.4,
      anisotropy: 0.7,
    })
  );

  const darkAnodized = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1a2234,
      metalness: 0.8,
      roughness: 0.48,
    })
  );

  const brushedGold = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6a642,
      metalness: 0.95,
      roughness: 0.2,
      anisotropy: 0.8,
      clearcoat: 0.6,
    })
  );

  const cobaltGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x2563eb,
      emissiveIntensity: 1.8,
      metalness: 0.2,
      roughness: 0.25,
    })
  );

  const prismGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.35,
      metalness: 0.1,
      roughness: 0.12,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );

  // Reel Assembly (10+ distinct machined parts)
  const reelGroup = new THREE.Group();
  heroGroup.add(reelGroup);

  // 1 & 2. Outer beveled film flange rings (front & back)
  const outerRingGeo = trackGeo(new THREE.TorusGeometry(2.05, 0.11, 24, 96));
  const frontFlange = new THREE.Mesh(outerRingGeo, brushedTitanium);
  frontFlange.position.z = 0.28;
  reelGroup.add(frontFlange);

  const backFlange = new THREE.Mesh(outerRingGeo, brushedTitanium);
  backFlange.position.z = -0.28;
  reelGroup.add(backFlange);

  // 3. Inner recessed dark sprocket drum
  const drumGeo = trackGeo(new THREE.CylinderGeometry(1.92, 1.92, 0.48, 48, 1, true));
  drumGeo.rotateX(Math.PI / 2);
  const drum = new THREE.Mesh(drumGeo, darkAnodized);
  reelGroup.add(drum);

  // 4. Precision lathe-profiled brushed gold central cinema hub
  const lathePoints = [
    new THREE.Vector2(0.01, -0.45),
    new THREE.Vector2(0.68, -0.45),
    new THREE.Vector2(0.76, -0.32),
    new THREE.Vector2(0.62, -0.18),
    new THREE.Vector2(0.62, 0.18),
    new THREE.Vector2(0.76, 0.32),
    new THREE.Vector2(0.68, 0.45),
    new THREE.Vector2(0.01, 0.45),
  ];
  const hubGeo = trackGeo(new THREE.LatheGeometry(lathePoints, 48));
  hubGeo.rotateX(Math.PI / 2);
  const hub = new THREE.Mesh(hubGeo, brushedGold);
  reelGroup.add(hub);

  // 5. Six radial spokes with machined collars
  const spokeGeo = trackGeo(new THREE.BoxGeometry(0.16, 1.28, 0.08));
  const collarGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.62, 16));
  collarGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const spokeGroup = new THREE.Group();
    spokeGroup.rotation.z = angle;

    const spokeFront = new THREE.Mesh(spokeGeo, darkAnodized);
    spokeFront.position.set(0, 1.32, 0.28);
    spokeGroup.add(spokeFront);

    const spokeBack = new THREE.Mesh(spokeGeo, darkAnodized);
    spokeBack.position.set(0, 1.32, -0.28);
    spokeGroup.add(spokeBack);

    const pin = new THREE.Mesh(collarGeo, brushedGold);
    pin.position.set(0, 1.98, 0);
    spokeGroup.add(pin);

    reelGroup.add(spokeGroup);
  }

  // 6. Optical Fresnel VFX Core Shader Sphere
  const vfxCoreUniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 1.0 },
  };
  const vfxCoreMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: vfxCoreUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vLocalPos;
        uniform float uTime;

        void main() {
          vLocalPos = position;
          float pulse = sin(position.x * 5.0 + uTime * 2.2) * cos(position.y * 5.0 - uTime * 1.9) * 0.045;
          vec3 displaced = position + normal * pulse;
          vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPos = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vLocalPos;
        uniform float uTime;
        uniform float uIntensity;

        void main() {
          vec3 viewDir = normalize(vViewPos);
          float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 2.3);
          float scan = 0.5 + 0.5 * sin(vLocalPos.y * 12.0 - uTime * 3.4);
          vec3 cobalt = vec3(0.18, 0.52, 1.0);
          vec3 cyan = vec3(0.28, 0.88, 1.0);
          vec3 amber = vec3(1.0, 0.68, 0.22);
          vec3 color = mix(cobalt, cyan, scan);
          color = mix(color, amber, fresnel * 0.55);
          float alpha = clamp((0.28 + fresnel * 0.92) * uIntensity, 0.0, 1.0);
          gl_FragColor = vec4(color * (1.2 + fresnel * 1.1), alpha);
        }
      `,
    })
  );
  const coreGeo = trackGeo(new THREE.IcosahedronGeometry(0.95, 4));
  const coreSphere = new THREE.Mesh(coreGeo, vfxCoreMat);
  coreSphere.renderOrder = 3;
  heroGroup.add(coreSphere);

  // Inner faceted wireframe energy lattice
  const latticeGeo = trackGeo(new THREE.IcosahedronGeometry(1.18, 1));
  const latticeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
    })
  );
  const lattice = new THREE.Mesh(latticeGeo, latticeMat);
  heroGroup.add(lattice);

  // 7, 8, 9. Three counter-rotating precision gimbal orbital rings
  const gimbalA = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.85, 0.028, 16, 128)),
    cobaltGlowMat
  );
  gimbalA.rotation.set(Math.PI * 0.36, 0.2, 0);
  heroGroup.add(gimbalA);

  const gimbalB = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.4, 0.022, 16, 128)),
    brushedGold
  );
  gimbalB.rotation.set(-Math.PI * 0.28, Math.PI * 0.18, 0.3);
  heroGroup.add(gimbalB);

  const gimbalC = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(4.05, 0.016, 12, 128)),
    brushedTitanium
  );
  gimbalC.rotation.set(Math.PI * 0.45, -0.35, 0);
  heroGroup.add(gimbalC);

  // 10. Orbiting Cinema Aspect-Frame Prism Plates (8 sculpted floating frames)
  const prismRingGroup = new THREE.Group();
  heroGroup.add(prismRingGroup);

  const framePlateGeo = trackGeo(new THREE.BoxGeometry(1.32, 0.78, 0.024));
  const frameEdgeGeo = trackGeo(new THREE.EdgesGeometry(framePlateGeo));
  const frameEdgeMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.85,
    })
  );
  const frameStripGeo = trackGeo(new THREE.BoxGeometry(1.32, 0.04, 0.03));

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const radius = 4.65;
    const plateGroup = new THREE.Group();
    plateGroup.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle * 2) * 0.55,
      Math.sin(angle) * radius
    );
    plateGroup.lookAt(0, 0, 0);

    const plate = new THREE.Mesh(framePlateGeo, prismGlassMat);
    plate.renderOrder = 2;
    plateGroup.add(plate);

    const edges = new THREE.LineSegments(frameEdgeGeo, frameEdgeMat);
    plateGroup.add(edges);

    const topTrim = new THREE.Mesh(frameStripGeo, i % 2 === 0 ? cobaltGlowMat : brushedGold);
    topTrim.position.y = 0.41;
    plateGroup.add(topTrim);

    prismRingGroup.add(plateGroup);
  }

  // --- Custom GLSL VFX Horizon Energy Wave Field ---
  const waveUniforms = {
    uTime: { value: 0 },
  };
  const waveMat = trackMat(
    new THREE.ShaderMaterial({
      uniforms: waveUniforms,
      transparent: true,
      depthWrite: false,
      wireframe: true,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        uniform float uTime;
        varying float vHeight;
        varying float vDist;

        void main() {
          vec3 pos = position;
          float d = length(pos.xy);
          float ripple = sin(d * 0.65 - uTime * 2.1) * 0.55 + cos(pos.x * 0.32 + uTime) * 0.32;
          pos.z += ripple * smoothstep(26.0, 2.0, d);
          vHeight = ripple;
          vDist = d;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying float vHeight;
        varying float vDist;

        void main() {
          float fade = smoothstep(24.0, 4.0, vDist);
          vec3 low = vec3(0.08, 0.24, 0.68);
          vec3 high = vec3(0.32, 0.72, 1.0);
          vec3 accent = vec3(0.96, 0.65, 0.18);
          vec3 col = mix(low, high, clamp(vHeight * 0.6 + 0.5, 0.0, 1.0));
          col = mix(col, accent, smoothstep(0.65, 0.95, vHeight) * 0.45);
          gl_FragColor = vec4(col, fade * 0.42);
        }
      `,
    })
  );
  const waveGeo = trackGeo(new THREE.PlaneGeometry(52, 52, 48, 48));
  waveGeo.rotateX(-Math.PI / 2);
  const wavePlane = new THREE.Mesh(waveGeo, waveMat);
  wavePlane.position.y = -4.2;
  scene.add(wavePlane);

  // --- Instanced 3D VFX Sparks / Warp Light Streaks ---
  const PARTICLE_COUNT = 260;
  const sparkGeo = trackGeo(new THREE.OctahedronGeometry(0.045, 0));
  const sparkMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const sparks = new THREE.InstancedMesh(sparkGeo, sparkMat, PARTICLE_COUNT);
  sparks.frustumCulled = false;

  const sparkSeeds: {
    angle: number;
    radius: number;
    zOffset: number;
    speed: number;
    scale: number;
  }[] = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const angle = (i * 2.39996) % (Math.PI * 2);
    const radius = 2.6 + ((i * 73) % 100) / 100 * 14.0;
    const zOffset = (((i * 37) % 100) / 100) * 44 - 22;
    const speed = 0.6 + ((i * 19) % 100) / 100 * 1.4;
    const scale = 0.6 + ((i * 53) % 100) / 100 * 1.5;
    sparkSeeds.push({ angle, radius, zOffset, speed, scale });

    if (i % 5 === 0) _color.setHex(0xfbbf24);
    else if (i % 3 === 0) _color.setHex(0x38bdf8);
    else _color.setHex(0x60a5fa);
    sparks.setColorAt(i, _color);
  }
  if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true;
  sparks.computeBoundingSphere();
  scene.add(sparks);

  // Offset hero slightly right in ambient hero mode so left headline sits cleanly
  if (mode === 'ambient') {
    heroGroup.position.set(2.3, 0.1, 0);
    heroGroup.scale.setScalar(0.84);
  }

  // State
  let playing = true;
  let elapsed = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let lastTimestamp = performance.now();
  let frameId = 0;
  let disposed = false;

  function updateScene(t: number, dt: number) {
    smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerX, 3.5, dt);
    smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerY, 3.5, dt);

    vfxCoreUniforms.uTime.value = t;
    waveUniforms.uTime.value = t;

    // Continuous mechanical choreography
    reelGroup.rotation.z = -t * 0.42;
    reelGroup.rotation.y = Math.sin(t * 0.35) * 0.25 + smoothPointerX * 0.28;
    reelGroup.rotation.x = Math.cos(t * 0.28) * 0.12 - smoothPointerY * 0.18;

    coreSphere.rotation.y = t * 0.6;
    coreSphere.rotation.x = t * 0.28;
    lattice.rotation.y = -t * 0.48;
    lattice.rotation.z = t * 0.3;

    gimbalA.rotation.z = t * 0.55;
    gimbalB.rotation.x = -Math.PI * 0.28 + t * 0.4;
    gimbalB.rotation.y = Math.PI * 0.18 - t * 0.26;
    gimbalC.rotation.y = -0.35 + t * 0.18;

    prismRingGroup.rotation.y = t * 0.22;
    prismRingGroup.rotation.z = Math.sin(t * 0.2) * 0.08;

    // Update orbiting sparks / intro warp streaks
    const warpFactor = mode === 'intro' ? Math.max(0, 1 - t / 2.2) : 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const s = sparkSeeds[i];
      const swirl = s.angle + t * 0.08 * s.speed;
      const zTravel = ((s.zOffset + t * (mode === 'intro' ? 3.5 + warpFactor * 14 : 0.85) * s.speed + 22) % 44) - 22;
      _dummy.position.set(
        Math.cos(swirl) * s.radius,
        Math.sin(swirl) * s.radius * 0.65,
        zTravel
      );
      const streak = s.scale * (1 + warpFactor * 5.2);
      _dummy.scale.set(s.scale, s.scale, streak);
      _dummy.updateMatrix();
      sparks.setMatrixAt(i, _dummy.matrix);
    }
    sparks.instanceMatrix.needsUpdate = true;

    // Camera choreography
    if (mode === 'intro') {
      const clampedT = Math.min(t, INTRO_DURATION);
      if (clampedT < 1.9) {
        // Shot 1: Warp fly-in toward the core
        const p = clampedT / 1.9;
        const ease = 1 - Math.pow(1 - p, 3);
        _targetCam.set(
          Math.sin(p * 1.4) * 1.2,
          THREE.MathUtils.lerp(1.4, 0.35, ease),
          THREE.MathUtils.lerp(18.5, 6.9, ease)
        );
        camera.fov = THREE.MathUtils.lerp(66, 48, ease);
        vfxCoreUniforms.uIntensity.value = 1.25;
      } else if (clampedT < 4.0) {
        // Shot 2: Sweeping low-angle orbit around reel and prism frames
        const p = (clampedT - 1.9) / 2.1;
        const angle = THREE.MathUtils.lerp(-0.9, 1.05, p);
        _targetCam.set(
          Math.sin(angle) * 7.8,
          THREE.MathUtils.lerp(-0.9, 1.25, p),
          Math.cos(angle) * 7.8
        );
        camera.fov = 45;
        vfxCoreUniforms.uIntensity.value = 1.08;
      } else if (clampedT < 6.2) {
        // Shot 3: Hero NIMALANE title pull-back & flare lock
        const p = (clampedT - 4.0) / 2.2;
        const ease = 1 - Math.pow(1 - p, 3);
        _targetCam.set(
          THREE.MathUtils.lerp(Math.sin(1.05) * 7.8, 0, ease),
          THREE.MathUtils.lerp(1.25, 0.25, ease),
          THREE.MathUtils.lerp(Math.cos(1.05) * 7.8, 10.6, ease)
        );
        camera.fov = THREE.MathUtils.lerp(45, 42, ease);
        vfxCoreUniforms.uIntensity.value = 1.0 + Math.sin(p * Math.PI) * 0.45;
      } else {
        // Shot 4: Calm cinematic settle
        const p = (clampedT - 6.2) / 1.8;
        _targetCam.set(Math.sin(p * 0.9) * 0.45, 0.25, 10.6 + p * 0.65);
        camera.fov = 42;
        vfxCoreUniforms.uIntensity.value = 0.95;
      }
      camera.position.copy(_targetCam);
      camera.updateProjectionMatrix();
      _lookAt.set(0, 0, 0);
      camera.lookAt(_lookAt);
    } else {
      // Ambient interactive hero background
      const bobX = Math.sin(t * 0.24) * 0.45 + smoothPointerX * 0.85;
      const bobY = Math.cos(t * 0.2) * 0.28 + smoothPointerY * 0.55;
      camera.position.set(bobX, 0.35 + bobY, 9.2);
      _lookAt.set(1.1, 0, 0);
      camera.lookAt(_lookAt);
      vfxCoreUniforms.uIntensity.value = 0.95;
    }

    // Pulse lighting accents subtly
    accentPoint.intensity = 16 + Math.sin(t * 2.1) * 4;
    goldPoint.intensity = 10 + Math.cos(t * 1.6) * 2.5;
  }

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
    lastTimestamp = now;

    if (playing) {
      elapsed += dt;
      if (mode === 'intro') {
        if (elapsed > INTRO_DURATION) {
          elapsed = INTRO_DURATION;
        }
        onProgress?.(elapsed);
      }
    }

    updateScene(elapsed, dt);
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  const handleResize = () => {
    if (disposed) return;
    const nextW = Math.max(container.clientWidth, 1);
    const nextH = Math.max(container.clientHeight, 1);
    camera.aspect = nextW / nextH;
    camera.updateProjectionMatrix();
    renderer.setSize(nextW, nextH);
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    onContextLost?.();
  };

  window.addEventListener('resize', handleResize);
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

  // Pre-warm shaders on real GPUs
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  updateScene(0, 0.016);
  renderer.render(scene, camera);
  tick();

  return {
    setTime(seconds: number) {
      elapsed = Math.max(0, Math.min(seconds, mode === 'intro' ? INTRO_DURATION : seconds));
      lastTimestamp = performance.now();
      updateScene(elapsed, 0.016);
      renderer.render(scene, camera);
      onProgress?.(elapsed);
    },
    setPlaying(nextPlaying: boolean) {
      playing = nextPlaying;
      lastTimestamp = performance.now();
    },
    setPointer(x: number, y: number) {
      pointerX = x;
      pointerY = y;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
    isSoftwareGl,
  };
}
