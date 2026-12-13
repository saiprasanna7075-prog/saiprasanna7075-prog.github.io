import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { QualityProfile } from '../../utils/quality';
import { PALETTE } from '../three/Materials';

interface WelcomeSceneProps {
  quality: QualityProfile;
  portalOpening: boolean;
  reducedMotion: boolean;
}

function sampleNameParticles(maxCount: number): {
  starts: Float32Array;
  targets: Float32Array;
  colors: Float32Array;
  count: number;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 84px "Space Grotesk", Arial, sans-serif';
  ctx.fillText('SAI PRASANNA', 640, 108);
  ctx.font = '800 76px "Space Grotesk", Arial, sans-serif';
  ctx.fillText('ANJANEYULU', 640, 212);

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const pts: Array<[number, number]> = [];
  const step = 4;

  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const alpha = img[(y * canvas.width + x) * 4];
      if (alpha > 128) {
        pts.push([x, y]);
      }
    }
  }

  // Deterministic stride to fit maxCount
  const stride = Math.max(1, Math.floor(pts.length / maxCount));
  const selected: Array<[number, number]> = [];
  for (let i = 0; i < pts.length && selected.length < maxCount; i += stride) {
    selected.push(pts[i]);
  }

  const count = selected.length;
  const starts = new Float32Array(count * 3);
  const targets = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const cCyan = new THREE.Color(PALETTE.cyan);
  const cGold = new THREE.Color(PALETTE.gold);
  const cPearl = new THREE.Color(PALETTE.pearl);

  selected.forEach(([px, py], i) => {
    const tx = ((px - 640) / 1280) * 14.2;
    const ty = -((py - 160) / 320) * 3.8 + 1.35;
    const tz = Math.sin(px * 0.03) * 0.25 + 2.1;

    targets[i * 3] = tx;
    targets[i * 3 + 1] = ty;
    targets[i * 3 + 2] = tz;

    // Scattered cosmic spiral start
    const angle = i * 0.17;
    const rad = 6 + (i % 17) * 0.75;
    starts[i * 3] = Math.cos(angle) * rad;
    starts[i * 3 + 1] = Math.sin(angle * 0.7) * 6.5;
    starts[i * 3 + 2] = Math.sin(angle) * rad - 4;

    const mix = i % 10 === 0 ? cGold : i % 3 === 0 ? cCyan : cPearl;
    colors[i * 3] = mix.r;
    colors[i * 3 + 1] = mix.g;
    colors[i * 3 + 2] = mix.b;
  });

  return { starts, targets, colors, count };
}

export const WelcomeScene: React.FC<WelcomeSceneProps> = ({
  quality,
  portalOpening,
  reducedMotion
}) => {
  const particleRef = useRef<THREE.Points | null>(null);
  const brainRef = useRef<THREE.Group | null>(null);
  const portalRef = useRef<THREE.Group | null>(null);
  const streamRef = useRef<THREE.Group | null>(null);
  const assemblyProgress = useRef(reducedMotion ? 1 : 0);

  const particleData = useMemo(
    () => sampleNameParticles(quality.welcomeParticles),
    [quality.welcomeParticles]
  );

  const currentPositions = useMemo(
    () => new Float32Array(particleData.starts),
    [particleData]
  );

  // Digital brain neural nodes & filament lines
  const brainNodes = useMemo(() => {
    const nodes: THREE.Vector3[] = [];
    const segs: number[] = [];
    for (let i = 0; i < 42; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const phi = Math.acos(1 - (2 * ((i % 21) + 0.5)) / 21);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const x = side * (0.45 + Math.abs(Math.sin(phi) * Math.cos(theta)) * 1.45);
      const y = Math.cos(phi) * 1.65;
      const z = Math.sin(phi) * Math.sin(theta) * 1.9;
      nodes.push(new THREE.Vector3(x, y, z));
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 1.55) {
          segs.push(
            nodes[i].x, nodes[i].y, nodes[i].z,
            nodes[j].x, nodes[j].y, nodes[j].z
          );
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
    return { nodes, lineGeo: geo };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    // Particle assembly into "SAI PRASANNA ANJANEYULU"
    if (particleRef.current) {
      if (reducedMotion) {
        assemblyProgress.current = 1;
      } else if (assemblyProgress.current < 1) {
        assemblyProgress.current = Math.min(1, assemblyProgress.current + dt * 0.42);
      }
      const ease = 1 - Math.pow(1 - assemblyProgress.current, 3);
      const posAttr = particleRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const { starts, targets, count } = particleData;

      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        const floatY = reducedMotion ? 0 : Math.sin(t * 1.8 + i * 0.05) * 0.025 * ease;
        arr[ix] = THREE.MathUtils.lerp(starts[ix], targets[ix], ease);
        arr[ix + 1] = THREE.MathUtils.lerp(starts[ix + 1], targets[ix + 1], ease) + floatY;
        arr[ix + 2] = THREE.MathUtils.lerp(starts[ix + 2], targets[ix + 2], ease);
      }
      posAttr.needsUpdate = true;
    }

    // Rotating Digital Brain + Mechanical Gyroscope behind name — reacts smoothly to cursor movement
    if (brainRef.current && !reducedMotion) {
      const targetRotX = -state.pointer.y * 0.38;
      const targetRotY = t * 0.25 + state.pointer.x * 0.65;
      brainRef.current.rotation.x = THREE.MathUtils.lerp(brainRef.current.rotation.x, targetRotX, 0.06);
      brainRef.current.rotation.y = THREE.MathUtils.lerp(brainRef.current.rotation.y, targetRotY, 0.06);
      brainRef.current.rotation.z = Math.sin(t * 0.35) * 0.08 - state.pointer.x * 0.12;
    }

    if (streamRef.current && !reducedMotion) {
      streamRef.current.rotation.z = t * 0.14;
    }

    if (portalRef.current) {
      const targetScale = portalOpening ? 3.2 : 1;
      portalRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);
      if (!reducedMotion) {
        portalRef.current.rotation.z += dt * (portalOpening ? 1.8 : 0.28);
      }
    }
  });

  return (
    <group>
      {/* Metallic Particle Sculpture: SAI PRASANNA ANJANEYULU */}
      <points ref={particleRef}>
        <bufferGeometry key={particleData.count}>
          <bufferAttribute
            attach="attributes-position"
            args={[currentPositions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[particleData.colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={quality.level === 'ultra' ? 0.065 : 0.075}
          vertexColors
          transparent
          opacity={0.95}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Rotating Digital Brain + Neural Network + Mechanical Gyroscope behind typography */}
      <group ref={brainRef} position={[0, 1.1, -3.8]}>
        {/* Left & Right Metallic Cyber-Brain Hemispheres */}
        <mesh position={[-1.05, 0.1, 0]} scale={[0.92, 1.15, 1.35]}>
          <icosahedronGeometry args={[1.55, 2]} />
          <meshStandardMaterial
            color="#15192b"
            metalness={0.88}
            roughness={0.2}
            wireframe
            emissive={PALETTE.cyan}
            emissiveIntensity={0.35}
          />
        </mesh>
        <mesh position={[1.05, 0.1, 0]} scale={[0.92, 1.15, 1.35]}>
          <icosahedronGeometry args={[1.55, 2]} />
          <meshStandardMaterial
            color="#1b152d"
            metalness={0.88}
            roughness={0.2}
            wireframe
            emissive={PALETTE.purple}
            emissiveIntensity={0.4}
          />
        </mesh>

        {/* Inner Translucent Neural Core */}
        <mesh>
          <octahedronGeometry args={[1.1, 1]} />
          <meshPhysicalMaterial
            color={PALETTE.cyan}
            emissive={PALETTE.purple}
            emissiveIntensity={0.6}
            metalness={0.3}
            roughness={0.15}
            transparent
            opacity={0.55}
          />
        </mesh>

        {/* Interconnected Neural Network Nodes & Synapses */}
        <lineSegments geometry={brainNodes.lineGeo}>
          <lineBasicMaterial color={PALETTE.cyan} transparent opacity={0.45} />
        </lineSegments>
        {brainNodes.nodes.map((pos, idx) => (
          <mesh key={idx} position={[pos.x, pos.y, pos.z]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshBasicMaterial color={idx % 3 === 0 ? PALETTE.gold : PALETTE.cyan} />
          </mesh>
        ))}

        {/* Futuristic Mechanical Gyroscope Rings */}
        <mesh rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[3.6, 0.08, 16, 96]} />
          <meshStandardMaterial color={PALETTE.gold} metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh rotation={[-Math.PI / 3, -0.3, 0]}>
          <torusGeometry args={[4.2, 0.055, 16, 96]} />
          <meshStandardMaterial
            color="#20253a"
            metalness={0.85}
            roughness={0.22}
            emissive={PALETTE.cyan}
            emissiveIntensity={0.45}
          />
        </mesh>
      </group>

      {/* Energy Portal Iris */}
      <group ref={portalRef} position={[0, 1.0, -5.2]}>
        <mesh>
          <torusGeometry args={[5.4, 0.09, 16, 120]} />
          <meshStandardMaterial
            color={PALETTE.cyan}
            emissive={PALETTE.cyan}
            emissiveIntensity={portalOpening ? 2.4 : 0.9}
            metalness={0.7}
            roughness={0.2}
          />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[5.9, 0.05, 12, 100]} />
          <meshStandardMaterial
            color={PALETTE.purple}
            emissive={PALETTE.purple}
            emissiveIntensity={portalOpening ? 2.2 : 0.7}
          />
        </mesh>
      </group>

      {/* Glowing Cosmic Energy Streams */}
      <group ref={streamRef} position={[0, 0.5, -8]}>
        {[0, 1, 2].map((idx) => (
          <mesh key={idx} rotation={[0.4 * idx, 0.6 * idx, idx]}>
            <torusGeometry args={[10 + idx * 2.2, 0.02, 8, 120]} />
            <meshBasicMaterial
              color={idx === 1 ? PALETTE.gold : idx === 2 ? PALETTE.purple : PALETTE.cyan}
              transparent
              opacity={0.22}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};
