'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, ChromaticAberration, EffectComposer, GodRays, Noise, Vignette } from '@react-three/postprocessing';
import { getQuality, getScale } from '@/public/settings.js';

const GREEN = new THREE.Color('#00ff41');
const CYAN = new THREE.Color('#00e5ff');
const MINT = new THREE.Color('#0aff9d');

function webglAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function NeuralCore({ quality, introRef }) {
  const group = useRef(null);
  const core = useRef(null);
  const shell = useRef(null);
  const dust = useRef(null);
  const sun = useRef(null);
  const { viewport, size } = useThree();

  const drag = useRef({ active: false, x: 0, y: 0, targetX: 0.12, targetY: 0, zoom: 5.4, targetZoom: 5.4 });
  const scroll = useRef(0);
  const introScroll = useRef(0);
  const tint = useMemo(() => new THREE.Color(), []);
  const aberrationOffset = useMemo(() => new THREE.Vector2(0.0007, 0.0005), []);

  const particleCount = quality === 'high' ? 1400 : 420;

  const geometries = useMemo(() => {
    const coreGeo = new THREE.IcosahedronGeometry(1.05, 1);
    const shellGeo = new THREE.IcosahedronGeometry(1.6, 0);
    return {
      coreWire: new THREE.WireframeGeometry(coreGeo),
      coreNodes: coreGeo,
      coreSolid: new THREE.IcosahedronGeometry(0.62, 1),
      shellWire: new THREE.WireframeGeometry(shellGeo),
      sun: new THREE.SphereGeometry(0.18, 24, 24),
      particle: new THREE.OctahedronGeometry(0.014),
    };
  }, []);

  const materials = useMemo(() => ({
    wire: new THREE.LineBasicMaterial({ color: GREEN, transparent: true, opacity: 0.5 }),
    nodes: new THREE.PointsMaterial({ color: MINT, size: 0.05, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
    solid: new THREE.MeshStandardMaterial({ color: '#062b12', emissive: GREEN, emissiveIntensity: 0.4, roughness: 0.3, metalness: 0.65 }),
    shell: new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.16 }),
    sun: new THREE.MeshBasicMaterial({ color: '#66ff8c', transparent: true, opacity: 0.8 }),
    particle: new THREE.MeshBasicMaterial({ color: MINT, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }),
  }), []);

  const particleSeeds = useMemo(() => {
    const seeds = new Float32Array(particleCount * 4);
    for (let index = 0; index < particleCount; index += 1) {
      const radius = 1.9 + Math.random() * 2.3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      seeds[index * 4] = radius * Math.sin(phi) * Math.cos(theta) * 0.5 + 1.9;
      seeds[index * 4 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.72;
      seeds[index * 4 + 2] = Math.min(1.4, radius * Math.cos(phi));
      seeds[index * 4 + 3] = Math.random() * Math.PI * 2;
    }
    return seeds;
  }, [particleCount]);

  useEffect(() => {
    const mesh = dust.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    for (let index = 0; index < particleCount; index += 1) {
      matrix.makeTranslation(particleSeeds[index * 4], particleSeeds[index * 4 + 1], particleSeeds[index * 4 + 2]);
      mesh.setMatrixAt(index, matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [particleCount, particleSeeds]);

  useEffect(() => () => {
    Object.values(geometries).forEach((geometry) => geometry.dispose());
    Object.values(materials).forEach((material) => material.dispose());
  }, [geometries, materials]);

  useEffect(() => {
    const zone = document.querySelector('[data-scene-drag]');
    if (!zone) return undefined;
    const state = drag.current;
    const onDown = (event) => {
      state.active = true;
      state.x = event.clientX;
      state.y = event.clientY;
      zone.setPointerCapture?.(event.pointerId);
    };
    const onMove = (event) => {
      if (!state.active) return;
      state.targetY += (event.clientX - state.x) * 0.006;
      state.targetX = THREE.MathUtils.clamp(state.targetX + (event.clientY - state.y) * 0.004, -1.15, 1.15);
      state.x = event.clientX;
      state.y = event.clientY;
    };
    const onUp = () => { state.active = false; };
    const onWheel = (event) => {
      event.preventDefault();
      state.targetZoom = THREE.MathUtils.clamp(state.targetZoom + event.deltaY * 0.0022, 3.4, 7.6);
    };
    zone.addEventListener('pointerdown', onDown);
    zone.addEventListener('pointermove', onMove);
    zone.addEventListener('pointerup', onUp);
    zone.addEventListener('pointercancel', onUp);
    zone.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      zone.removeEventListener('pointerdown', onDown);
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerup', onUp);
      zone.removeEventListener('pointercancel', onUp);
      zone.removeEventListener('wheel', onWheel);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scroll.current = Math.min(1, window.scrollY / max);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onIntro = (event) => { introScroll.current = event.detail?.progress ?? 0; };
    window.addEventListener('mindlarp:intro', onIntro);
    return () => window.removeEventListener('mindlarp:intro', onIntro);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const d = drag.current;
    if (!d.active) d.targetY += dt * 0.14;
    d.zoom += (d.targetZoom - d.zoom) * Math.min(1, dt * 5);

    const progress = scroll.current;
    const intro = introRef.current;
    const walkthrough = introScroll.current;
    const ease = 1 - Math.pow(1 - intro, 3);
    // Core sits in the top band on the first screen, then centers for the pinned walkthrough.
    const centered = Math.min(1, walkthrough * 2.2);

    if (group.current) {
      group.current.rotation.x += (d.targetX + progress * 0.7 - group.current.rotation.x) * Math.min(1, dt * 5);
      group.current.rotation.y += (d.targetY - group.current.rotation.y) * Math.min(1, dt * 5);
      group.current.rotation.z = progress * 0.5 + walkthrough * 0.9;
      const scale = (0.24 + 0.76 * ease) * (1 - progress * 0.18);
      group.current.scale.setScalar(scale);
      group.current.position.z = -7 * (1 - ease);
      const narrow = size.width < 900;
      const topBand = narrow ? 0.55 : viewport.height * 0.22;
      group.current.position.x = 0;
      group.current.position.y = topBand * (1 - centered);
    }
    if (core.current) {
      core.current.rotation.y -= dt * 0.1;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.025;
      core.current.scale.setScalar(pulse);
      tint.copy(GREEN).lerp(MINT, Math.sin(walkthrough * Math.PI) * 0.6).lerp(CYAN, Math.min(1, progress * 1.6));
      materials.wire.color.copy(tint);
      materials.solid.emissive.copy(tint);
    }
    if (shell.current) {
      shell.current.rotation.y += dt * 0.06;
      shell.current.rotation.x -= dt * 0.04;
    }
    if (dust.current) {
      dust.current.rotation.y += dt * 0.02;
      dust.current.position.y = Math.sin(state.clock.elapsedTime * 0.24) * 0.16;
    }
    state.camera.position.z = d.zoom + progress * 1.5 - walkthrough * 0.6;
    state.camera.lookAt(group.current ? group.current.position.x * 0.55 : 0, 0, 0);
  });

  return (
    <>
      <fog attach="fog" args={['#030905', 7, 15]} />
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 4, 6]} intensity={42} color="#00ff41" />
      <pointLight position={[-6, -3, -4]} intensity={16} color="#00e5ff" />
      <group ref={group}>
        <group ref={core}>
          <lineSegments geometry={geometries.coreWire} material={materials.wire} />
          <points geometry={geometries.coreNodes} material={materials.nodes} />
          <mesh geometry={geometries.coreSolid} material={materials.solid} />
          <mesh ref={sun} geometry={geometries.sun} material={materials.sun} />
        </group>
        <lineSegments ref={shell} geometry={geometries.shellWire} material={materials.shell} />
        <instancedMesh ref={dust} args={[geometries.particle, materials.particle, particleCount]} frustumCulled={false} />
      </group>
      {quality === 'high' && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.85} luminanceThreshold={0.16} luminanceSmoothing={0.32} mipmapBlur radius={0.72} />
          <GodRays sun={sun} samples={26} density={0.62} decay={0.92} weight={0.32} exposure={0.3} clampMax={0.85} blur />
          <ChromaticAberration offset={aberrationOffset} radialModulation modulationOffset={0.35} />
          <Noise opacity={0.04} />
          <Vignette eskil={false} offset={0.18} darkness={0.82} />
        </EffectComposer>
      )}
    </>
  );
}

export function HeroScene() {
  const [supported] = useState(() => webglAvailable());
  const [quality, setQuality] = useState(() => getQuality());
  const [dpr, setDpr] = useState(() => Math.min(2, (window.devicePixelRatio || 1) * (getScale() / 100)));
  const introRef = useRef(0);

  useEffect(() => {
    if (!supported) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      introRef.current = 1;
      return undefined;
    }
    let frame = 0;
    let start = 0;
    const animate = (now) => {
      if (!start) start = now;
      introRef.current = Math.min(1, (now - start) / 1300);
      if (introRef.current < 1) frame = requestAnimationFrame(animate);
    };
    const begin = () => {
      cancelAnimationFrame(frame);
      start = 0;
      frame = requestAnimationFrame(animate);
    };
    let booted = false;
    try {
      booted = window.sessionStorage.getItem('mindlarp:booted') === '1';
    } catch {
      booted = true;
    }
    if (booted) begin();
    else window.addEventListener('mindlarp:boot-done', begin, { once: true });

    const onScale = (event) => setDpr(Math.min(2, (window.devicePixelRatio || 1) * event.detail.factor));
    const onQuality = (event) => setQuality(event.detail.quality);
    window.addEventListener('mindlarp:scale', onScale);
    window.addEventListener('mindlarp:quality', onQuality);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('mindlarp:boot-done', begin);
      window.removeEventListener('mindlarp:scale', onScale);
      window.removeEventListener('mindlarp:quality', onQuality);
    };
  }, [supported]);

  if (!supported) return null;

  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: 42, position: [0, 0, 5.4], near: 0.1, far: 40 }}
      onCreated={() => {
        requestAnimationFrame(() => {
          document.querySelectorAll('[data-scene-fallback]').forEach((node) => { node.style.display = 'none'; });
        });
      }}
    >
      <PerformanceMonitor onDecline={() => setQuality('low')} />
      <NeuralCore quality={quality} introRef={introRef} />
    </Canvas>
  );
}
