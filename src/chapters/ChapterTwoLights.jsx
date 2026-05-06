import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { motion, AnimatePresence } from 'framer-motion';
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * ChapterTwoLights — "Through The Dark" (3D version)
 *
 * Real 3D forest: pine + birch trees with depth, volumetric fog, two point lights
 * that actually illuminate the geometry. The user's mouse drives the firefly's
 * position. The warm light has its own scripted journey: arrives from the deep
 * forest, orbits the user, drifts back into the trees, fades.
 */

const PHASES = {
  ALONE: 'alone',
  ARRIVING: 'arriving',
  TOGETHER: 'together',
  LEAVING: 'leaving',
  EMPTY: 'empty',
};

export default function ChapterTwoLights({ onComplete }) {
  const [phase, setPhase] = useState(PHASES.ALONE);
  const [hasMoved, setHasMoved] = useState(false);
  const moveCountRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 }); // -1..1 normalized

  // Track mouse globally
  useEffect(() => {
    const handleMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      moveCountRef.current++;
      if (moveCountRef.current > 3) setHasMoved(true);
    };
    const handleTouch = (e) => {
      if (e.touches[0]) {
        pointerRef.current.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
        pointerRef.current.y = -((e.touches[0].clientY / window.innerHeight) * 2 - 1);
        moveCountRef.current++;
        if (moveCountRef.current > 3) setHasMoved(true);
      }
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('touchmove', handleTouch);
    window.addEventListener('touchstart', handleTouch);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('touchmove', handleTouch);
      window.removeEventListener('touchstart', handleTouch);
    };
  }, []);

  // Phase progression
  useEffect(() => {
    if (!hasMoved) return;
    const t1 = setTimeout(() => setPhase(PHASES.ARRIVING), 7000);
    const t2 = setTimeout(() => setPhase(PHASES.TOGETHER), 17000);
    const t3 = setTimeout(() => setPhase(PHASES.LEAVING), 30000);
    const t4 = setTimeout(() => setPhase(PHASES.EMPTY), 42000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [hasMoved]);

  return (
    <div
      className="page-stage"
      style={{
        background: '#000',
        cursor: phase === PHASES.EMPTY ? 'default' : 'none',
      }}
    >
      <Canvas
        camera={{ position: [0, 1.6, 0], fov: 65, near: 0.1, far: 80 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.6,
        }}
        dpr={[1, 2]}
      >
        {/* Deep night fog — gives forest its depth-fade */}
        <fog attach="fog" args={['#02050a', 8, 35]} />
        <color attach="background" args={['#02050a']} />

        <Scene phase={phase} pointerRef={pointerRef} />
      </Canvas>

      {/* HUD: Firefly cursor (DOM) — sits over canvas */}
      <FireflyCursor pointerRef={pointerRef} dimmed={phase === PHASES.LEAVING || phase === PHASES.EMPTY} />

      {/* Initial prompt */}
      <AnimatePresence>
        {!hasMoved && phase === PHASES.ALONE && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.5, delay: 1 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
          >
            <p className="font-serif italic text-stone-400 text-lg tracking-wide text-center leading-relaxed">
              the forest is dark.
              <br />
              <span className="text-stone-500 text-sm">move.</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final line */}
      <AnimatePresence>
        {phase === PHASES.EMPTY && <FinalLine onComplete={onComplete} />}
      </AnimatePresence>
    </div>
  );
}

// ─── 3D Scene ────────────────────────────────────────────────────────
function Scene({ phase, pointerRef }) {
  const { camera } = useThree();
  const fireflyLightRef = useRef();
  const warmLightRef = useRef();
  const warmGlowRef = useRef();
  const phaseStartRef = useRef(Date.now());
  const prevPhaseRef = useRef(phase);

  // Reset phase timer when phase changes
  useEffect(() => {
    if (prevPhaseRef.current !== phase) {
      phaseStartRef.current = Date.now();
      prevPhaseRef.current = phase;
    }
  }, [phase]);

  // Trees (generated once)
  const trees = useMemo(() => generateTrees(140), []);
  // Background filler trees for far depth
  const farTrees = useMemo(() => generateFarTrees(60), []);
  // Ground rocks/moss patches
  const rocks = useMemo(() => generateRocks(30), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    // Subtle camera breathing + slight pointer-driven look-around
    const breathY = Math.sin(t * 0.4) * 0.03;
    const breathX = Math.sin(t * 0.3 + 1) * 0.02;
    camera.position.x = px * 1.8 + breathX;
    camera.position.y = 1.6 + py * 0.4 + breathY;
    camera.position.z = 0 + Math.sin(t * 0.25) * 0.1;
    // Look slightly forward and down
    camera.lookAt(px * 0.6, 1.4 + py * 0.3, -10);

    // Firefly point light — follows the camera (= the user)
    if (fireflyLightRef.current) {
      // Position the firefly light just in front of where the user looks
      fireflyLightRef.current.position.x = px * 1.8 + Math.sin(t * 1.5) * 0.04;
      fireflyLightRef.current.position.y = 1.6 + py * 0.4;
      fireflyLightRef.current.position.z = -1.2;
      // Pulse intensity
      const pulse = 0.5 + Math.sin(t * 2) * 0.08;
      const dimmed = phase === PHASES.LEAVING || phase === PHASES.EMPTY;
      fireflyLightRef.current.intensity = (dimmed ? 0.45 : 0.85) * pulse * 2;
    }

    // Warm light scripted journey
    const elapsed = (Date.now() - phaseStartRef.current) / 1000;
    if (warmLightRef.current && warmGlowRef.current) {
      let pos = { x: 0, y: 1.6, z: -50 };
      let intensity = 0;

      if (phase === PHASES.ARRIVING) {
        // Comes from deep in the forest, weaves slightly
        const progress = Math.min(elapsed / 9, 1);
        const eased = easeInOutCubic(progress);
        // Start: deep in forest, off to one side; End: ~3m from camera, slightly to the side
        const startX = -8;
        const startZ = -28;
        const endX = px * 1.8 - 2;
        const endZ = -3.5;
        // Add a serpentine path
        const sway = Math.sin(progress * Math.PI * 2.5) * 1.2 * (1 - progress);
        pos = {
          x: startX + (endX - startX) * eased + sway,
          y: 1.4 + Math.sin(progress * Math.PI) * 0.4,
          z: startZ + (endZ - startZ) * eased,
        };
        intensity = eased * 5;
      } else if (phase === PHASES.TOGETHER) {
        // Orbit the user in 3D — circle around them in horizontal plane with some vertical bob
        const orbitSpeed = 0.5;
        const r = 2.2;
        pos = {
          x: px * 1.8 + Math.cos(elapsed * orbitSpeed) * r,
          y: 1.5 + Math.sin(elapsed * orbitSpeed * 2) * 0.25,
          z: -3.2 + Math.sin(elapsed * orbitSpeed) * r * 0.6,
        };
        intensity = 5 + Math.sin(elapsed * 1.5) * 0.6;
      } else if (phase === PHASES.LEAVING) {
        // Drift away into deep forest, going further and dimmer
        const progress = Math.min(elapsed / 11, 1);
        const eased = easeInQuart(progress);
        const fromX = px * 1.8 + 2;
        const fromZ = -3.5;
        const dirSign = px > 0 ? -1 : 1;
        const toX = fromX + dirSign * 8;
        const toZ = -28;
        const wander = Math.sin(elapsed * 0.6) * 0.4;
        pos = {
          x: fromX + (toX - fromX) * eased + wander,
          y: 1.5 + Math.sin(elapsed * 0.3) * 0.15,
          z: fromZ + (toZ - fromZ) * eased,
        };
        intensity = (1 - eased * 1.1) * 5;
        if (intensity < 0) intensity = 0;
      } else {
        intensity = 0;
      }

      warmLightRef.current.position.set(pos.x, pos.y, pos.z);
      warmLightRef.current.intensity = intensity;
      warmGlowRef.current.position.set(pos.x, pos.y, pos.z);
      // Glow visibility based on intensity
      warmGlowRef.current.material.opacity = Math.min(intensity / 5, 1);
      // Make glow billboard-face camera (sprite materials handle this)
    }
  });

  return (
    <>
      {/* Very faint ambient — never let it go pure black, but barely there */}
      <ambientLight intensity={0.02} color="#3a4858" />

      {/* Hemisphere light for very subtle sky/ground gradient */}
      <hemisphereLight args={['#0a1825', '#020308', 0.05]} />

      {/* Firefly point light — moves with user */}
      <pointLight
        ref={fireflyLightRef}
        color="#a8c8ff"
        intensity={1.2}
        distance={10}
        decay={2}
      />

      {/* Warm second light */}
      <pointLight
        ref={warmLightRef}
        color="#ffb070"
        intensity={0}
        distance={28}
        decay={1.6}
      />

      {/* Warm light glow sprite — the visible orb */}
      <WarmLightOrb ref={warmGlowRef} />

      {/* Ground */}
      <Ground />

      {/* Trees */}
      <group>
        {trees.map((t, i) => (
          <Tree key={i} {...t} />
        ))}
      </group>
      <group>
        {farTrees.map((t, i) => (
          <FarTree key={`far-${i}`} {...t} />
        ))}
      </group>
      <group>
        {rocks.map((r, i) => (
          <Rock key={`rock-${i}`} {...r} />
        ))}
      </group>

      {/* Volumetric fog particles drifting */}
      <FogParticles />

      {/* Embers around warm light when active */}
      {(phase === PHASES.ARRIVING || phase === PHASES.TOGETHER || phase === PHASES.LEAVING) && (
        <Embers warmLightRef={warmLightRef} />
      )}
    </>
  );
}

// ─── Trees ──────────────────────────────────────────────────────────
function Tree({ x, z, height, type, scale, rot }) {
  const groupRef = useRef();
  // Subtle sway
  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      groupRef.current.rotation.z = Math.sin(t * 0.3 + x) * 0.012;
    }
  });

  if (type === 'pine') {
    return (
      <group ref={groupRef} position={[x, 0, z]} rotation={[0, rot, 0]} scale={scale}>
        {/* Trunk */}
        <mesh position={[0, height * 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.14, height * 0.7, 6]} />
          <meshStandardMaterial color="#1a1410" roughness={0.95} />
        </mesh>
        {/* 3 stacked cone tiers for pine */}
        <mesh position={[0, height * 0.55, 0]}>
          <coneGeometry args={[0.9 * scale, 1.6, 8]} />
          <meshStandardMaterial color="#0a1410" roughness={1} />
        </mesh>
        <mesh position={[0, height * 0.75, 0]}>
          <coneGeometry args={[0.7 * scale, 1.4, 8]} />
          <meshStandardMaterial color="#0c1612" roughness={1} />
        </mesh>
        <mesh position={[0, height * 0.92, 0]}>
          <coneGeometry args={[0.5 * scale, 1.2, 8]} />
          <meshStandardMaterial color="#0e1814" roughness={1} />
        </mesh>
      </group>
    );
  } else {
    // Birch
    return (
      <group ref={groupRef} position={[x, 0, z]} rotation={[0, rot, 0]} scale={scale}>
        {/* Trunk - paler, marked */}
        <mesh position={[0, height / 2, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.10, height, 6]} />
          <meshStandardMaterial color="#3a3530" roughness={0.85} />
        </mesh>
        {/* Sparse foliage at top */}
        <mesh position={[0, height * 0.95, 0]}>
          <sphereGeometry args={[0.55 * scale, 6, 5]} />
          <meshStandardMaterial color="#0d1410" roughness={1} />
        </mesh>
        <mesh position={[0.15, height * 0.85, -0.1]}>
          <sphereGeometry args={[0.4 * scale, 5, 4]} />
          <meshStandardMaterial color="#0a1208" roughness={1} />
        </mesh>
      </group>
    );
  }
}

// Lighter, simpler distant trees
function FarTree({ x, z, height }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, height * 0.5, 0]}>
        <coneGeometry args={[0.6, height, 5]} />
        <meshBasicMaterial color="#060a0c" />
      </mesh>
    </group>
  );
}

function Rock({ x, z, scale, rot }) {
  return (
    <mesh position={[x, 0.05, z]} rotation={[0, rot, 0]} scale={scale}>
      <dodecahedronGeometry args={[0.3, 0]} />
      <meshStandardMaterial color="#0a0d0a" roughness={1} />
    </mesh>
  );
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow>
      <planeGeometry args={[100, 100, 1, 1]} />
      <meshStandardMaterial color="#040806" roughness={1} />
    </mesh>
  );
}

// ─── Warm light orb (sprite-like glow) ──────────────────────────────

const WarmLightOrb = forwardRef((props, ref) => {
  const texture = useMemo(() => createGlowTexture('#ffd49a'), []);
  return (
    <sprite ref={ref} scale={[3, 3, 3]} {...props}>
      <spriteMaterial
        map={texture}
        color="#ffd49a"
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0}
      />
    </sprite>
  );
});

// ─── Fog particles ──────────────────────────────────────────────────
function FogParticles() {
  const ref = useRef();
  const count = 200;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 40;
      arr[i * 3 + 1] = Math.random() * 2.5; // low ground fog
      arr[i * 3 + 2] = -Math.random() * 30 - 1;
    }
    return arr;
  }, []);

  const fogTexture = useMemo(() => createGlowTexture('#a8b8c4'), []);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    const positionsArr = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      // Drift each particle slowly, looping in X
      positionsArr[i * 3] += Math.sin(t * 0.1 + i) * 0.002;
      positionsArr[i * 3 + 1] += Math.cos(t * 0.08 + i * 0.3) * 0.001;
      // Wrap if drifted off
      if (positionsArr[i * 3] > 20) positionsArr[i * 3] = -20;
      if (positionsArr[i * 3] < -20) positionsArr[i * 3] = 20;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={1.8}
        map={fogTexture}
        color="#586878"
        transparent
        opacity={0.35}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// ─── Embers around warm light ──────────────────────────────────────
function Embers({ warmLightRef }) {
  const ref = useRef();
  const count = 40;
  const positions = useMemo(() => new Float32Array(count * 3), []);
  const offsets = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        radius: 0.4 + Math.random() * 1.5,
        angle: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.6,
        yOff: Math.random() * 1.5,
        ySpeed: 0.1 + Math.random() * 0.3,
      });
    }
    return arr;
  }, []);

  const emberTexture = useMemo(() => createGlowTexture('#ffaa66'), []);

  useFrame((state) => {
    if (!ref.current || !warmLightRef.current) return;
    const t = state.clock.getElapsedTime();
    const wp = warmLightRef.current.position;
    const pos = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const o = offsets[i];
      const angle = o.angle + t * o.speed;
      pos[i * 3] = wp.x + Math.cos(angle) * o.radius;
      pos[i * 3 + 1] = wp.y + (((t * o.ySpeed + o.yOff) % 2) - 0.5);
      pos[i * 3 + 2] = wp.z + Math.sin(angle) * o.radius;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;

    // Hide embers when warm light is gone
    const intensity = warmLightRef.current.intensity;
    ref.current.material.opacity = Math.min(intensity / 5, 1) * 0.9;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.18}
        map={emberTexture}
        color="#ffcc88"
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// ─── Helpers ────────────────────────────────────────────────────────

function generateTrees(count) {
  const trees = [];
  for (let i = 0; i < count; i++) {
    // Place trees around the camera (camera at 0,1.6,0 looking toward -Z)
    // We want trees in a wide swath in front and to sides
    let x, z;
    let attempts = 0;
    do {
      x = (Math.random() - 0.5) * 30;
      z = -Math.random() * 28 - 1.5;
      attempts++;
    } while (Math.abs(x) < 1.5 && z > -3 && attempts < 10);
    trees.push({
      x,
      z,
      height: 4 + Math.random() * 5,
      type: Math.random() > 0.35 ? 'pine' : 'birch',
      scale: 0.85 + Math.random() * 0.5,
      rot: Math.random() * Math.PI * 2,
    });
  }
  return trees;
}

function generateFarTrees(count) {
  const trees = [];
  for (let i = 0; i < count; i++) {
    trees.push({
      x: (Math.random() - 0.5) * 60,
      z: -28 - Math.random() * 15,
      height: 3 + Math.random() * 4,
    });
  }
  return trees;
}

function generateRocks(count) {
  const rocks = [];
  for (let i = 0; i < count; i++) {
    rocks.push({
      x: (Math.random() - 0.5) * 25,
      z: -Math.random() * 20 - 1,
      scale: 0.4 + Math.random() * 0.8,
      rot: Math.random() * Math.PI * 2,
    });
  }
  return rocks;
}

function createGlowTexture(color) {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.4, color.replace(')', ', 0.5)').replace('rgb', 'rgba'));
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  // Simpler approach: white center fading to transparent
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.3, 'rgba(255,255,255,0.6)');
  grad.addColorStop(0.7, 'rgba(255,255,255,0.15)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function easeInQuart(t) {
  return t * t * t * t;
}

// ─── Firefly DOM cursor ─────────────────────────────────────────────
function FireflyCursor({ pointerRef, dimmed }) {
  const elRef = useRef();
  const haloRef = useRef();
  const innerRef = useRef();

  useEffect(() => {
    let raf;
    const tick = () => {
      const el = elRef.current;
      const halo = haloRef.current;
      const inner = innerRef.current;
      if (el && halo && inner) {
        // Convert -1..1 range back to pixel coords
        const x = ((pointerRef.current.x + 1) / 2) * window.innerWidth;
        const y = ((-pointerRef.current.y + 1) / 2) * window.innerHeight;
        const t = Date.now() / 1000;
        const pulse = (Math.sin(t * 1.8) + 1) / 2;
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        halo.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${1 + pulse * 0.2})`;
        inner.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${1 + pulse * 0.15})`;
        const baseOp = dimmed ? 0.45 : 0.85;
        el.style.opacity = baseOp + pulse * 0.15;
        halo.style.opacity = (baseOp - 0.2) + pulse * 0.15;
        inner.style.opacity = (baseOp - 0.1) + pulse * 0.15;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pointerRef, dimmed]);

  return (
    <>
      <div
        ref={haloRef}
        className="fixed pointer-events-none"
        style={{
          zIndex: 50,
          left: 0,
          top: 0,
          width: '120px',
          height: '120px',
          background: 'radial-gradient(circle, rgba(180,220,255,0.18) 0%, rgba(140,180,220,0.08) 30%, transparent 60%)',
          mixBlendMode: 'screen',
          filter: 'blur(4px)',
          willChange: 'transform, opacity',
        }}
      />
      <div
        ref={innerRef}
        className="fixed pointer-events-none"
        style={{
          zIndex: 51,
          left: 0,
          top: 0,
          width: '40px',
          height: '40px',
          background: 'radial-gradient(circle, rgba(220,235,255,0.5) 0%, rgba(180,210,250,0.25) 40%, transparent 70%)',
          mixBlendMode: 'screen',
          filter: 'blur(2px)',
          willChange: 'transform, opacity',
        }}
      />
      <div
        ref={elRef}
        className="fixed pointer-events-none"
        style={{
          zIndex: 52,
          left: 0,
          top: 0,
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, #ffffff 0%, #e0eaff 50%, #b0c8ff 100%)',
          boxShadow: '0 0 12px 3px rgba(200,220,255,0.8), 0 0 36px 10px rgba(160,200,255,0.4)',
          willChange: 'transform, opacity',
        }}
      />
    </>
  );
}

// ─── Final line ─────────────────────────────────────────────────────
function FinalLine({ onComplete }) {
  const [showButton, setShowButton] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShowButton(true), 6500);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 3 }}
      className="absolute inset-0 flex flex-col items-center justify-center z-40 pointer-events-none px-6"
    >
      <motion.p
        initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 4.5, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="font-serif italic text-stone-200 text-2xl md:text-4xl text-center max-w-2xl leading-relaxed"
        style={{
          textShadow: '0 0 24px rgba(0,0,0,0.95), 0 0 48px rgba(180,200,220,0.18)',
        }}
      >
        thank you for the time
        <br />
        the forest was bright.
      </motion.p>

      <AnimatePresence>
        {showButton && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            onClick={onComplete}
            className="mt-24 font-mono text-[11px] tracking-[0.4em] text-stone-400 hover:text-stone-100 transition-colors pointer-events-auto"
          >
            CONTINUE →
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
