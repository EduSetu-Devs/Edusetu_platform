import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function KnowledgeCore() {
  const groupRef = useRef(null);
  const coreRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const ring3Ref = useRef(null);

  useFrame((state, delta) => {
    if (prefersReducedMotion) return;

    // Smooth cursor-reactive parallax without React re-renders
    if (groupRef.current) {
      const targetX = state.pointer.y * 0.18;
      const targetY = state.pointer.x * 0.24;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.06);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, 0.06);
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.3;
      coreRef.current.rotation.x += delta * 0.12;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z += delta * 0.22;
    if (ring2Ref.current) ring2Ref.current.rotation.z -= delta * 0.16;
    if (ring3Ref.current) ring3Ref.current.rotation.y += delta * 0.14;
  });

  return (
    <Float speed={prefersReducedMotion ? 0 : 1.4} rotationIntensity={0.15} floatIntensity={0.35}>
      <group ref={groupRef}>
        {/* Central Faceted Core */}
        <mesh ref={coreRef} scale={0.92}>
          <icosahedronGeometry args={[0.95, 1]} />
          <meshStandardMaterial
            color="#FF5A36"
            emissive="#9A3412"
            emissiveIntensity={0.22}
            roughness={0.22}
            metalness={0.65}
            flatShading
          />
        </mesh>

        {/* Orbital Ring 1: Slate Ink */}
        <mesh ref={ring1Ref} rotation={[Math.PI / 2.6, 0.25, 0]}>
          <torusGeometry args={[1.65, 0.024, 16, 100]} />
          <meshStandardMaterial color="#0F172A" roughness={0.25} metalness={0.85} />
        </mesh>

        {/* Orbital Ring 2: Register Blue */}
        <mesh ref={ring2Ref} rotation={[-Math.PI / 3.1, -0.35, 0.4]}>
          <torusGeometry args={[2.0, 0.018, 16, 100]} />
          <meshStandardMaterial color="#3239AE" roughness={0.25} metalness={0.8} />
        </mesh>

        {/* Orbital Ring 3: Subtle Outer Frame */}
        <mesh ref={ring3Ref} rotation={[0.45, Math.PI / 4, -0.2]}>
          <torusGeometry args={[2.32, 0.012, 16, 100]} />
          <meshStandardMaterial color="#64748B" roughness={0.3} metalness={0.75} />
        </mesh>
      </group>
    </Float>
  );
}

export default function Hero3DScene() {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);
  const cameraConfig = useMemo(() => ({ position: [0, 0, 5.8], fov: 40 }), []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const frameloop = prefersReducedMotion || !isVisible ? 'demand' : 'always';

  return (
    <div ref={containerRef} className="w-full h-full min-h-[380px] relative pointer-events-none select-none" aria-hidden="true">
      <Canvas
        frameloop={frameloop}
        camera={cameraConfig}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[6, 8, 5]} intensity={1.5} color="#ffffff" />
        <pointLight position={[-5, -4, 3]} intensity={0.9} color="#FF5A36" />
        <pointLight position={[4, -3, -4]} intensity={0.7} color="#3239AE" />
        <KnowledgeCore />
      </Canvas>
    </div>
  );
}
