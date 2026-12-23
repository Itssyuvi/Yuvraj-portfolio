import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface NeuralHeroSceneProps {
  theme: 'dark' | 'light';
  className?: string;
}

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();

function createBrushedMetalTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isDark ? '#1c2436' : '#cbd5e1';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i += 1) {
      const y = (i / 420) * 512;
      const alpha = 0.03 + Math.random() * 0.08;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(8,11,18,${alpha})`;
      ctx.fillRect(0, y, 512, 1.2);
    }
    // Concentric radial precision markings
    ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.22)' : 'rgba(37, 99, 235, 0.25)';
    ctx.lineWidth = 1.5;
    for (let r = 80; r <= 230; r += 36) {
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.16)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

export function NeuralHeroScene({ theme, className = '' }: NeuralHeroSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<'dark' | 'light'>(theme);
  const [contextLost, setContextLost] = useState(false);

  const sceneRefs = useRef<{
    scene?: THREE.Scene;
    fog?: THREE.FogExp2;
    hemi?: THREE.HemisphereLight;
    coreMat?: THREE.MeshPhysicalMaterial;
    ringMatA?: THREE.MeshStandardMaterial;
    ringMatB?: THREE.MeshStandardMaterial;
    wireMat?: THREE.LineBasicMaterial;
    particleMat?: THREE.PointsMaterial;
    shadowMat?: THREE.MeshBasicMaterial;
  }>({});

  // Sync theme changes live without tearing down the WebGL context
  useEffect(() => {
    themeRef.current = theme;
    const isDark = theme === 'dark';
    const bgHex = isDark ? 0x080b12 : 0xf8fafc;
    const refs = sceneRefs.current;
    if (refs.scene) refs.scene.background = new THREE.Color(bgHex);
    if (refs.fog) refs.fog.color.setHex(bgHex);
    if (refs.hemi) {
      refs.hemi.color.setHex(isDark ? 0x60a5fa : 0xdbeafe);
      refs.hemi.groundColor.setHex(isDark ? 0x0b1020 : 0x94a3b8);
      refs.hemi.intensity = isDark ? 0.95 : 1.25;
    }
    if (refs.ringMatA) {
      refs.ringMatA.color.setHex(isDark ? 0x263248 : 0x475569);
    }
    if (refs.ringMatB) {
      refs.ringMatB.color.setHex(isDark ? 0x3b3360 : 0x6366f1);
    }
    if (refs.wireMat) {
      refs.wireMat.color.setHex(isDark ? 0x38bdf8 : 0x2563eb);
      refs.wireMat.opacity = isDark ? 0.34 : 0.28;
    }
    if (refs.particleMat) {
      refs.particleMat.color.setHex(isDark ? 0x60a5fa : 0x2563eb);
      refs.particleMat.opacity = isDark ? 0.55 : 0.42;
    }
    if (refs.shadowMat) {
      refs.shadowMat.opacity = isDark ? 0.52 : 0.22;
    }
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDarkInit = themeRef.current === 'dark';

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();
    const bgHex = isDarkInit ? 0x080b12 : 0xf8fafc;
    scene.background = new THREE.Color(bgHex);
    const fog = new THREE.FogExp2(bgHex, 0.055);
    scene.fog = fog;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.45, 7.6);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Zero-dependency procedural studio environment map for PBR reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced warm/cool three-point studio lighting rig
    const hemi = new THREE.HemisphereLight(
      isDarkInit ? 0x60a5fa : 0xdbeafe,
      isDarkInit ? 0x0b1020 : 0x94a3b8,
      isDarkInit ? 0.95 : 1.25,
    );
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(5, 6, 5);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x8b5cf6, 18, 22, 2);
    rimLight.position.set(-4.5, 2.2, -3.8);
    scene.add(rimLight);

    const fillAccent = new THREE.PointLight(0x22d3ee, 14, 20, 2);
    fillAccent.position.set(3.8, -1.8, 3.2);
    scene.add(fillAccent);

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const metalTex = createBrushedMetalTexture(isDarkInit);
    metalTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textures.push(metalTex);

    const shadowTex = createContactShadowTexture();
    textures.push(shadowTex);

    // --- Composite 9-Part Procedural Neural Tensor Assembly ---
    const assembly = new THREE.Group();
    assembly.position.set(0, 0.15, 0);
    scene.add(assembly);

    // Part 1: Inner faceted energy nucleus
    const innerGeo = new THREE.OctahedronGeometry(0.68, 0);
    geometries.push(innerGeo);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.85,
    });
    materials.push(innerMat);
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    assembly.add(innerCore);

    // Part 2: Outer optical glass icosahedron shell
    const glassGeo = new THREE.IcosahedronGeometry(1.18, 1);
    geometries.push(glassGeo);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.08,
      roughness: 0.08,
      ior: 1.55,
      thickness: 1.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 1,
      attenuationColor: new THREE.Color(0x3b82f6),
      attenuationDistance: 2.2,
    });
    materials.push(coreMat);
    const glassShell = new THREE.Mesh(glassGeo, coreMat);
    glassShell.renderOrder = 2;
    assembly.add(glassShell);

    // Part 3: Precision wireframe edge lattice around optical core
    const wireGeo = new THREE.EdgesGeometry(glassGeo);
    geometries.push(wireGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: isDarkInit ? 0x38bdf8 : 0x2563eb,
      transparent: true,
      opacity: isDarkInit ? 0.34 : 0.28,
    });
    materials.push(wireMat);
    const wireLattice = new THREE.LineSegments(wireGeo, wireMat);
    wireLattice.scale.setScalar(1.03);
    assembly.add(wireLattice);

    // Part 4: Primary anodized titanium gimbal ring
    const ringGeoA = new THREE.TorusGeometry(1.88, 0.055, 24, 96);
    geometries.push(ringGeoA);
    const ringMatA = new THREE.MeshStandardMaterial({
      color: isDarkInit ? 0x263248 : 0x475569,
      metalness: 0.92,
      roughness: 0.22,
      map: metalTex,
    });
    materials.push(ringMatA);
    const gimbalA = new THREE.Mesh(ringGeoA, ringMatA);
    gimbalA.rotation.x = Math.PI * 0.36;
    gimbalA.rotation.y = Math.PI * 0.12;
    gimbalA.castShadow = !isSoftwareGl;
    assembly.add(gimbalA);

    // Part 5: Secondary counter-rotating violet-tinted gimbal ring
    const ringGeoB = new THREE.TorusGeometry(2.26, 0.032, 20, 96);
    geometries.push(ringGeoB);
    const ringMatB = new THREE.MeshStandardMaterial({
      color: isDarkInit ? 0x3b3360 : 0x6366f1,
      metalness: 0.85,
      roughness: 0.44,
    });
    materials.push(ringMatB);
    const gimbalB = new THREE.Mesh(ringGeoB, ringMatB);
    gimbalB.rotation.x = -Math.PI * 0.28;
    gimbalB.rotation.z = Math.PI * 0.22;
    assembly.add(gimbalB);

    // Part 6: Precision wafer collar plate (base stator)
    const collarGeo = new THREE.CylinderGeometry(1.52, 1.62, 0.08, 48, 1, true);
    geometries.push(collarGeo);
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.78,
      roughness: 0.48,
      side: THREE.DoubleSide,
    });
    materials.push(collarMat);
    const collarRing = new THREE.Mesh(collarGeo, collarMat);
    collarRing.rotation.z = 0.04;
    collarRing.position.y = -1.62;
    assembly.add(collarRing);

    // Part 7: 8 curved neural axon conduits linking core to orbital nodes
    const axonMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x2563eb,
      emissiveIntensity: 0.45,
      roughness: 0.26,
      metalness: 0.6,
    });
    materials.push(axonMat);
    const axonGroup = new THREE.Group();
    for (let i = 0; i < 8; i += 1) {
      const phi = (i / 8) * Math.PI * 2;
      const start = new THREE.Vector3(Math.cos(phi) * 0.55, (i % 2 === 0 ? 0.25 : -0.25), Math.sin(phi) * 0.55);
      const mid = new THREE.Vector3(Math.cos(phi + 0.35) * 1.38, Math.sin(phi * 2) * 0.55, Math.sin(phi + 0.35) * 1.38);
      const end = new THREE.Vector3(Math.cos(phi + 0.6) * 2.15, (i % 2 === 0 ? -0.42 : 0.42), Math.sin(phi + 0.6) * 2.15);
      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.014, 8, false);
      geometries.push(tubeGeo);
      axonGroup.add(new THREE.Mesh(tubeGeo, axonMat));
    }
    assembly.add(axonGroup);

    // Part 8: InstancedMesh of 72 synaptic nodes across Fibonacci shell
    const nodeCount = 72;
    const nodeGeo = new THREE.OctahedronGeometry(0.058, 1);
    geometries.push(nodeGeo);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.72,
      emissive: 0x1e40af,
      emissiveIntensity: 0.4,
    });
    materials.push(nodeMat);
    const nodesMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const baseNodePositions: THREE.Vector3[] = [];
    const nodeBaseScales: number[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const palette = [0x38bdf8, 0x3b82f6, 0x818cf8, 0xa78bfa];

    for (let i = 0; i < nodeCount; i += 1) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const r = 1.92 + (i % 3) * 0.24;
      const pos = new THREE.Vector3(Math.cos(theta) * radiusAtY * r, y * r * 0.85, Math.sin(theta) * radiusAtY * r);
      baseNodePositions.push(pos);
      const s = 0.82 + ((i * 37) % 10) * 0.036;
      nodeBaseScales.push(s);
      _scale.setScalar(s);
      _quat.identity();
      _mat4.compose(pos, _quat, _scale);
      nodesMesh.setMatrixAt(i, _mat4);
      _color.setHex(palette[i % palette.length]);
      nodesMesh.setColorAt(i, _color);
    }
    nodesMesh.instanceMatrix.needsUpdate = true;
    if (nodesMesh.instanceColor) nodesMesh.instanceColor.needsUpdate = true;
    nodesMesh.computeBoundingSphere();
    assembly.add(nodesMesh);

    // Subtle synaptic connections between nearby Fibonacci nodes
    const lineCoords: number[] = [];
    for (let i = 0; i < nodeCount; i += 1) {
      let links = 0;
      for (let j = i + 1; j < nodeCount && links < 2; j += 1) {
        if (baseNodePositions[i].distanceTo(baseNodePositions[j]) < 1.15) {
          lineCoords.push(
            baseNodePositions[i].x, baseNodePositions[i].y, baseNodePositions[i].z,
            baseNodePositions[j].x, baseNodePositions[j].y, baseNodePositions[j].z,
          );
          links += 1;
        }
      }
    }
    const synLineGeo = new THREE.BufferGeometry();
    synLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineCoords, 3));
    geometries.push(synLineGeo);
    const synLineMat = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.2,
    });
    materials.push(synLineMat);
    const synLines = new THREE.LineSegments(synLineGeo, synLineMat);
    assembly.add(synLines);

    // Part 9: Ambient neural particle field
    const particleCount = 160;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const r = 3.2 + Math.random() * 4.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      pPositions[i * 3 + 2] = r * Math.cos(phi) - 1.2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    geometries.push(pGeo);
    const particleMat = new THREE.PointsMaterial({
      color: isDarkInit ? 0x60a5fa : 0x2563eb,
      size: 0.045,
      transparent: true,
      opacity: isDarkInit ? 0.55 : 0.42,
      sizeAttenuation: true,
      depthWrite: false,
    });
    materials.push(particleMat);
    const particles = new THREE.Points(pGeo, particleMat);
    scene.add(particles);

    // Grounded soft radial contact shadow plane
    const shadowGeo = new THREE.PlaneGeometry(5.6, 5.6);
    geometries.push(shadowGeo);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: isDarkInit ? 0.52 : 0.22,
    });
    materials.push(shadowMat);
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.32;
    scene.add(shadowPlane);

    sceneRefs.current = { scene, fog, hemi, coreMat, ringMatA, ringMatB, wireMat, particleMat, shadowMat };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Mouse-responsive parallax targets
    const pointer = { x: 0, y: 0 };
    const damped = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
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

    function updateScene(dt: number) {
      const clampedDt = Math.min(dt, 0.05);
      elapsed += clampedDt;
      const k = 1 - Math.exp(-4.5 * clampedDt);
      damped.x += (pointer.x - damped.x) * k;
      damped.y += (pointer.y - damped.y) * k;

      const motionScale = prefersReducedMotion ? 0 : 1;
      assembly.rotation.y = elapsed * 0.16 * motionScale + damped.x * 0.34;
      assembly.rotation.x = damped.y * 0.18 + Math.sin(elapsed * 0.45) * 0.05 * motionScale;
      assembly.position.y = 0.15 + Math.sin(elapsed * 0.7) * 0.08 * motionScale;

      innerCore.rotation.y = -elapsed * 0.55 * motionScale;
      innerCore.rotation.x = elapsed * 0.38 * motionScale;
      glassShell.rotation.y = elapsed * 0.12 * motionScale;
      wireLattice.rotation.y = elapsed * 0.12 * motionScale;
      gimbalA.rotation.z = elapsed * 0.28 * motionScale;
      gimbalB.rotation.y = -elapsed * 0.22 * motionScale;
      axonGroup.rotation.y = -elapsed * 0.14 * motionScale;
      particles.rotation.y = elapsed * 0.03 * motionScale + damped.x * 0.08;

      if (!prefersReducedMotion) {
        for (let i = 0; i < nodeCount; i += 1) {
          const pulse = 1 + Math.sin(elapsed * 1.8 + i * 0.45) * 0.08;
          _vec3.copy(baseNodePositions[i]).multiplyScalar(1 + Math.sin(elapsed * 0.9 + i * 0.3) * 0.02);
          _scale.setScalar(nodeBaseScales[i] * pulse);
          _mat4.compose(_vec3, _quat, _scale);
          nodesMesh.setMatrixAt(i, _mat4);
        }
        nodesMesh.instanceMatrix.needsUpdate = true;
      }
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      updateScene(dt);
      renderer.render(scene, camera);
      if (prefersReducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <div ref={mountRef} className="w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#080B12] text-slate-300 text-sm p-6 text-center">
          3D neural visualization paused. Your browser released the WebGL context.
        </div>
      )}
    </div>
  );
}
