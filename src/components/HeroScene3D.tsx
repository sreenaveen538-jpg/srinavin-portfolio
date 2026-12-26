import React, { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="h-full w-full flex items-center justify-center">
          <div className="relative h-64 w-64 rounded-full bg-gradient-to-tr from-blue-600/35 via-purple-600/30 to-cyan-400/35 blur-md animate-pulse-slow" />
        </div>
      );
    }
    return this.props.children;
  }
}

function createCodeScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#07102a');
  grad.addColorStop(1, '#120d2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // subtle grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 320);
    ctx.stroke();
  }
  for (let y = 0; y < 320; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // window dots
  ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(24 + i * 16, 22, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.font = '600 18px monospace';
  const lines = [
    { t: 'class Developer:', c: '#38bdf8' },
    { t: '  name = "R. Srinavin"', c: '#e2e8f0' },
    { t: '  role = "Software Dev"', c: '#c084fc' },
    { t: '  degree = "B.Sc CS"', c: '#67e8f9' },
    { t: '  stack = ["Python",', c: '#93c5fd' },
    { t: '    "Java", "Web", "AI"]', c: '#86efac' },
    { t: '', c: '#fff' },
    { t: '  def build(idea):', c: '#f472b6' },
    { t: '    return impact(idea)', c: '#22d3ee' },
  ];
  lines.forEach((line, idx) => {
    ctx.fillStyle = line.c;
    ctx.fillText(line.t, 28, 72 + idx * 26);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const FuturisticCore: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.45 + t * 0.14,
        delta * 2.5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.28,
        delta * 2.5
      );
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x += delta * 0.32;
      ring1Ref.current.rotation.y += delta * 0.18;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * 0.38;
      ring2Ref.current.rotation.z += delta * 0.22;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z -= delta * 0.24;
      ring3Ref.current.rotation.x += delta * 0.14;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.1, 0]}>
      {/* Central Glowing Distorted Sphere */}
      <mesh>
        <sphereGeometry args={[1.15, 64, 64]} />
        <MeshDistortMaterial
          color="#1d4ed8"
          emissive="#6d28d9"
          emissiveIntensity={0.65}
          roughness={0.14}
          metalness={0.85}
          distort={0.34}
          speed={2.2}
        />
      </mesh>

      {/* Wireframe Shell */}
      <mesh scale={1.36}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.28} />
      </mesh>

      {/* Orbiting Neon Rings */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.9, 0.025, 16, 120]} />
        <meshStandardMaterial color="#38bdf8" emissive="#06b6d4" emissiveIntensity={1.6} />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[2.28, 0.02, 16, 120]} />
        <meshStandardMaterial color="#c084fc" emissive="#a855f7" emissiveIntensity={1.5} />
      </mesh>
      <mesh ref={ring3Ref}>
        <torusGeometry args={[2.62, 0.014, 16, 120]} />
        <meshStandardMaterial color="#60a5fa" emissive="#3b82f6" emissiveIntensity={1.1} />
      </mesh>
    </group>
  );
};

const FloatingLaptop: React.FC = () => {
  const screenTex = useMemo(() => createCodeScreenTexture(), []);
  return (
    <Float speed={2.2} rotationIntensity={0.35} floatIntensity={0.65}>
      <group position={[2.2, -0.7, 0.9]} rotation={[0.18, -0.65, 0.05]} scale={0.62}>
        {/* Base */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.6, 0.12, 1.75]} />
          <meshStandardMaterial color="#0f172a" metalness={0.82} roughness={0.22} />
        </mesh>
        {/* Keyboard glow strip */}
        <mesh position={[0, 0.068, 0.08]}>
          <boxGeometry args={[2.1, 0.01, 0.95]} />
          <meshStandardMaterial color="#1e293b" emissive="#2563eb" emissiveIntensity={0.35} />
        </mesh>
        {/* Hinge + Lid */}
        <group position={[0, 0.08, -0.85]} rotation={[-0.36, 0, 0]}>
          <mesh position={[0, 0.85, 0]}>
            <boxGeometry args={[2.6, 1.68, 0.08]} />
            <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Glowing Code Screen */}
          <mesh position={[0, 0.85, 0.046]}>
            <planeGeometry args={[2.38, 1.48]} />
            <meshBasicMaterial map={screenTex ?? undefined} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </Float>
  );
};

const TechSatellites: React.FC = () => {
  const nodes = [
    { pos: [-2.4, 1.15, 0.4] as [number, number, number], color: '#22d3ee', size: 0.24 },
    { pos: [-1.85, -1.25, 0.7] as [number, number, number], color: '#a855f7', size: 0.19 },
    { pos: [1.7, 1.45, -0.6] as [number, number, number], color: '#3b82f6', size: 0.22 },
    { pos: [0.3, -1.75, 1.1] as [number, number, number], color: '#67e8f9', size: 0.16 },
  ];
  return (
    <>
      {nodes.map((n, i) => (
        <Float key={i} speed={1.8 + i * 0.4} rotationIntensity={1.4} floatIntensity={0.9}>
          <mesh position={n.pos}>
            <octahedronGeometry args={[n.size, 0]} />
            <meshStandardMaterial
              color={n.color}
              emissive={n.color}
              emissiveIntensity={1.3}
              roughness={0.18}
              metalness={0.7}
            />
          </mesh>
        </Float>
      ))}
    </>
  );
};

export const HeroScene3D: React.FC = () => {
  return (
    <WebGLErrorBoundary>
      <div className="h-full w-full">
        <Canvas
          camera={{ position: [0, 0, 7.2], fov: 42 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.45} />
          <pointLight position={[6, 6, 6]} intensity={2.2} color="#38bdf8" />
          <pointLight position={[-6, -4, 4]} intensity={1.8} color="#a855f7" />
          <directionalLight position={[0, 4, 5]} intensity={1.1} color="#e0f2fe" />

          <Stars radius={45} depth={30} count={1400} factor={2.6} saturation={0.3} fade speed={0.8} />
          <Sparkles count={70} scale={[8, 6, 5]} size={2.2} speed={0.35} color="#67e8f9" />

          <FuturisticCore />
          <FloatingLaptop />
          <TechSatellites />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
