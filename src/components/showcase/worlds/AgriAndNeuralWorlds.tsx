import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HoloPanel3D } from '../HoloPanel3D';

export interface WorldProps {
  reducedMotion: boolean;
}

function createSoilTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2b2016';
  ctx.fillRect(0, 0, 512, 512);

  // Tilled agricultural soil furrows
  for (let y = 0; y < 512; y += 32) {
    const grad = ctx.createLinearGradient(0, y, 0, y + 32);
    grad.addColorStop(0, '#1e160f');
    grad.addColorStop(0.45, '#3a2b1d');
    grad.addColorStop(0.55, '#463423');
    grad.addColorStop(1, '#1c140d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, 512, 32);
  }

  // Organic soil grain speckle
  for (let i = 0; i < 1800; i++) {
    const x = (Math.sin(i * 19.37) * 0.5 + 0.5) * 512;
    const y = (Math.cos(i * 43.17) * 0.5 + 0.5) * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(85, 64, 43, 0.28)' : 'rgba(18, 12, 8, 0.35)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle cyan GIS contour telemetry grid overlay
  ctx.strokeStyle = 'rgba(0, 217, 255, 0.22)';
  ctx.lineWidth = 1.25;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Project 01 — AgriShield AI
 * Miniature elevated agricultural world with terraced crop rows, soil strata,
 * patrol quad-rotor drone with spinning propellers + cyan volumetric scan beam,
 * misty mountain backdrop, soft atmospheric clouds, golden upper-right sunlight,
 * gold perimeter frame, and floating holographic telemetry cards.
 */
export const AgriShieldWorld: React.FC<WorldProps> = ({ reducedMotion }) => {
  const droneRef = useRef<THREE.Group | null>(null);
  const scanRingRef = useRef<THREE.Mesh | null>(null);
  const rotorsRef = useRef<Array<THREE.Mesh | null>>([]);
  const cropMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const cloudsRef = useRef<THREE.Group | null>(null);

  const soilTex = useMemo(() => createSoilTexture(), []);
  useEffect(() => () => soilTex.dispose(), [soilTex]);

  // Precompute deterministic crop grid coordinates across 11 tilled rows
  const cropPositions = useMemo(() => {
    const coords: Array<{ x: number; z: number; scale: number; phase: number }> = [];
    for (let r = -5; r <= 5; r++) {
      const z = r * 0.42;
      for (let c = -9; c <= 9; c++) {
        const x = c * 0.25 + (r % 2 === 0 ? 0.04 : -0.04);
        const h = 0.85 + Math.abs(Math.sin(r * 3.1 + c * 1.7)) * 0.42;
        coords.push({ x, z, scale: h, phase: r * 0.5 + c * 0.35 });
      }
    }
    return coords;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!cropMeshRef.current) return;
    cropPositions.forEach((p, idx) => {
      dummy.position.set(p.x, 0.22, p.z);
      dummy.scale.set(p.scale * 0.9, p.scale, p.scale * 0.9);
      dummy.rotation.set(0, p.phase, 0);
      dummy.updateMatrix();
      cropMeshRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    cropMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [cropPositions, dummy]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Continuously spinning drone propellers
    rotorsRef.current.forEach((rotor, idx) => {
      if (rotor) {
        rotor.rotation.y += (idx % 2 === 0 ? 1 : -1) * (reducedMotion ? 0.12 : 0.62);
      }
    });

    // Smooth figure-8 drone patrol above crop rows
    if (droneRef.current && !reducedMotion) {
      const dx = Math.sin(t * 0.52) * 1.75;
      const dz = Math.sin(t * 1.04) * 1.1;
      const dy = 1.92 + Math.sin(t * 1.8) * 0.08;
      droneRef.current.position.set(dx, dy, dz);
      droneRef.current.rotation.z = -Math.cos(t * 0.52) * 0.11;
      droneRef.current.rotation.x = Math.cos(t * 1.04) * 0.07;

      if (scanRingRef.current) {
        scanRingRef.current.position.set(dx, 0.16, dz);
        const s = 0.88 + Math.sin(t * 3.4) * 0.12;
        scanRingRef.current.scale.set(s, s, 1);
      }
    }

    // Gentle crop wind sway
    if (cropMeshRef.current && !reducedMotion) {
      for (let i = 0; i < cropPositions.length; i++) {
        const p = cropPositions[i];
        dummy.position.set(p.x, 0.22, p.z);
        dummy.scale.set(p.scale * 0.9, p.scale, p.scale * 0.9);
        dummy.rotation.set(Math.sin(t * 1.7 + p.phase) * 0.08, p.phase, Math.cos(t * 1.4 + p.phase) * 0.06);
        dummy.updateMatrix();
        cropMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      cropMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (cloudsRef.current && !reducedMotion) {
      cloudsRef.current.position.x = Math.sin(t * 0.14) * 0.45;
    }
  });

  const rotorOffsets: Array<[number, number, number]> = [
    [-0.42, 0.07, -0.42],
    [0.42, 0.07, -0.42],
    [-0.42, 0.07, 0.42],
    [0.42, 0.07, 0.42]
  ];

  return (
    <group position={[0.15, -0.45, 0]}>
      {/* Warm upper-right golden sunlight */}
      <directionalLight
        position={[7.5, 9.5, 4.5]}
        intensity={2.4}
        color="#FFCA55"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-3.5, 4, 3]} intensity={12} color="#00D9FF" distance={14} />

      {/* Misty Mountain Backdrop Silhouettes */}
      <group position={[0, -0.25, -4.9]}>
        {[
          { x: -3.2, s: 2.3, h: 2.5 },
          { x: -1.1, s: 2.8, h: 3.1 },
          { x: 1.4, s: 2.5, h: 2.7 },
          { x: 3.4, s: 2.1, h: 2.2 }
        ].map((m, idx) => (
          <mesh key={idx} position={[m.x, m.h * 0.42, idx % 2 === 0 ? -0.4 : 0.2]} rotation={[0, idx * 0.6, 0]}>
            <coneGeometry args={[m.s, m.h, 6]} />
            <meshStandardMaterial color="#0b1d26" roughness={0.92} metalness={0.08} />
          </mesh>
        ))}
      </group>

      {/* Soft Atmospheric Translucent Clouds */}
      <group ref={cloudsRef} position={[0, 2.75, -3.5]}>
        {[
          [-2.6, 0.1, 0, 0.65],
          [-2.0, 0.22, 0.1, 0.48],
          [2.1, 0.35, -0.4, 0.72],
          [2.75, 0.2, -0.3, 0.5]
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} scale={[1.7, 0.62, 0.9]}>
            <sphereGeometry args={[r, 14, 12]} />
            <meshStandardMaterial color="#9eb2bd" transparent opacity={0.14} roughness={1} />
          </mesh>
        ))}
      </group>

      {/* Miniature Elevated Agricultural Diorama Soil Strata */}
      <mesh position={[0, -0.26, 0]} receiveShadow>
        <boxGeometry args={[5.4, 0.52, 5.0]} />
        <meshStandardMaterial color="#18120c" roughness={0.95} metalness={0.05} />
      </mesh>

      {/* Detailed Tilled Soil Surface + Cyan GIS Grid */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.34, 4.94]} />
        <meshStandardMaterial map={soilTex} roughness={0.86} metalness={0.08} />
      </mesh>

      {/* Glowing Metallic Gold Perimeter Trim Border */}
      {[
        { pos: [0, 0.03, 2.51] as [number, number, number], size: [5.52, 0.08, 0.07] as [number, number, number] },
        { pos: [0, 0.03, -2.51] as [number, number, number], size: [5.52, 0.08, 0.07] as [number, number, number] },
        { pos: [2.72, 0.03, 0] as [number, number, number], size: [0.07, 0.08, 5.08] as [number, number, number] },
        { pos: [-2.72, 0.03, 0] as [number, number, number], size: [0.07, 0.08, 5.08] as [number, number, number] }
      ].map((edge, idx) => (
        <mesh key={idx} position={edge.pos}>
          <boxGeometry args={edge.size} />
          <meshStandardMaterial
            color="#D4AF37"
            emissive="#FFCA55"
            emissiveIntensity={0.45}
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>
      ))}

      {/* Instanced Organic Faceted Leafy Crop Foliage */}
      <instancedMesh
        ref={cropMeshRef}
        args={[undefined, undefined, cropPositions.length]}
        castShadow
        receiveShadow
      >
        <icosahedronGeometry args={[0.135, 0]} />
        <meshStandardMaterial color="#22C55E" roughness={0.68} metalness={0.04} flatShading />
      </instancedMesh>

      {/* Miniature Solar Field Weather & Soil Telemetry Station */}
      <group position={[-2.2, 0.02, -1.95]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.04, 0.84, 12]} />
          <meshStandardMaterial color="#d9e2e8" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.82, 0.05]} rotation={[-0.45, 0, 0]} castShadow>
          <boxGeometry args={[0.36, 0.025, 0.24]} />
          <meshStandardMaterial color="#072838" emissive="#00D9FF" emissiveIntensity={0.22} metalness={0.85} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[0.14, 0.14, 0.14]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.2} />
        </mesh>
      </group>

      {/* Ground Cyan Telemetry Scan Ring */}
      <mesh ref={scanRingRef} position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.56, 0.66, 36]} />
        <meshBasicMaterial color="#00D9FF" transparent opacity={0.78} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Patrol Agricultural Drone with Volumetric Cyan Scan Cone */}
      <group ref={droneRef} position={[0, 1.92, 0]}>
        {/* Carbon-Titanium Core Body */}
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.12, 0.5]} />
          <meshStandardMaterial color="#0d1b24" metalness={0.85} roughness={0.22} />
        </mesh>
        {/* Gold Sensor Core Ring */}
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.11, 0.08, 0.08, 16]} />
          <meshStandardMaterial color="#D4AF37" emissive="#FFCA55" emissiveIntensity={0.35} metalness={0.9} roughness={0.18} />
        </mesh>
        {/* 4 Carbon Rotor Arms + Spinning Cyan-Tipped Propellers */}
        {rotorOffsets.map(([rx, ry, rz], idx) => (
          <group key={idx}>
            <mesh position={[rx * 0.52, 0.02, rz * 0.52]} rotation={[0, Math.atan2(rx, rz), 0]}>
              <boxGeometry args={[0.04, 0.035, 0.6]} />
              <meshStandardMaterial color="#182c38" metalness={0.82} roughness={0.25} />
            </mesh>
            <mesh position={[rx, 0.03, rz]}>
              <cylinderGeometry args={[0.06, 0.06, 0.08, 12]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh
              ref={(el) => {
                rotorsRef.current[idx] = el;
              }}
              position={[rx, ry + 0.02, rz]}
            >
              <boxGeometry args={[0.44, 0.012, 0.045]} />
              <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={0.5} metalness={0.5} roughness={0.2} />
            </mesh>
          </group>
        ))}

        {/* Transparent Cyan Volumetric Scanning Cone */}
        <mesh position={[0, -0.95, 0]}>
          <cylinderGeometry args={[0.08, 0.68, 1.72, 24, 1, true]} />
          <meshBasicMaterial
            color="#00D9FF"
            transparent
            opacity={0.16}
            side={THREE.DoubleSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Floating Holographic Panels */}
      <HoloPanel3D
        position={[-1.18, 2.38, 0.55]}
        rotation={[0, 0.22, 0]}
        eyebrow="GEMINI 2.5 CROP DOCTOR"
        title="Pathology & Canopy Scan"
        detail="Simulated telemetry · Healthy chlorophyll row index"
        badge="SIMULATED DATA"
        width={1.65}
        height={0.75}
        phaseOffset={0.2}
        reducedMotion={reducedMotion}
      />
      <HoloPanel3D
        position={[1.38, 1.92, 0.68]}
        rotation={[0, -0.26, 0]}
        eyebrow="ROOT-ZONE GIS"
        title="Moisture & D3.js Recovery"
        detail="Evapotranspiration strata & precision NPK guidance"
        badge="VERIFIED STACK"
        width={1.65}
        height={0.75}
        phaseOffset={1.9}
        reducedMotion={reducedMotion}
      />
    </group>
  );
};

/**
 * Project 02 — NeuroML Studio
 * Floating multi-layer 3D neural network with glowing gold & glass neurons,
 * synaptic pathways, instanced flowing data packets, and wine-cluster scatter cube.
 */
export const NeuroMLWorld: React.FC<WorldProps> = ({ reducedMotion }) => {
  const networkRef = useRef<THREE.Group | null>(null);
  const packetMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const cubeRef = useRef<THREE.Group | null>(null);

  const layers = useMemo(() => {
    const counts = [5, 7, 5, 3];
    const xs = [-2.1, -0.7, 0.7, 2.1];
    const nodes: Array<{ pos: [number, number, number]; layer: number }> = [];
    counts.forEach((count, li) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + li * 0.4;
        const rad = count > 5 ? 1.15 : count === 5 ? 0.85 : 0.55;
        const y = 1.05 + Math.sin(angle) * rad * 0.85;
        const z = Math.cos(angle) * rad * 0.85;
        nodes.push({ pos: [xs[li], y, z], layer: li });
      }
    });
    return { counts, nodes };
  }, []);

  const edges = useMemo(() => {
    const pairs: Array<{ a: THREE.Vector3; b: THREE.Vector3 }> = [];
    for (let i = 0; i < layers.nodes.length; i++) {
      for (let j = i + 1; j < layers.nodes.length; j++) {
        if (layers.nodes[j].layer === layers.nodes[i].layer + 1 && (i + j) % 2 === 0) {
          pairs.push({
            a: new THREE.Vector3(...layers.nodes[i].pos),
            b: new THREE.Vector3(...layers.nodes[j].pos)
          });
        }
      }
    }
    return pairs;
  }, [layers]);

  const edgeGeometry = useMemo(() => {
    const pts: number[] = [];
    edges.forEach(({ a, b }) => {
      pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, [edges]);

  useEffect(() => () => edgeGeometry.dispose(), [edgeGeometry]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const packetCount = Math.min(48, Math.max(12, edges.length));

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (networkRef.current && !reducedMotion) {
      networkRef.current.rotation.y = Math.sin(t * 0.28) * 0.26;
    }
    if (cubeRef.current && !reducedMotion) {
      cubeRef.current.rotation.y = t * 0.42;
    }
    if (packetMeshRef.current && edges.length > 0 && !reducedMotion) {
      for (let i = 0; i < packetCount; i++) {
        const edge = edges[i % edges.length];
        const progress = (t * 0.55 + i * 0.13) % 1;
        dummy.position.lerpVectors(edge.a, edge.b, progress);
        const s = 0.75 + Math.sin(progress * Math.PI) * 0.55;
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        packetMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      packetMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  // Scatter points inside feature cube (representing wine quality tiers)
  const scatterDots = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; color: string }> = [];
    const palette = ['#00D9FF', '#FFCA55', '#22C55E'];
    for (let i = 0; i < 36; i++) {
      const c = i % 3;
      const ox = (c - 1) * 0.26 + Math.sin(i * 4.7) * 0.14;
      const oy = Math.cos(i * 3.1) * 0.28;
      const oz = Math.sin(i * 6.3) * 0.26;
      items.push({ pos: [ox, oy, oz], color: palette[c] });
    }
    return items;
  }, []);

  return (
    <group position={[0.2, -0.35, 0]}>
      <pointLight position={[2.5, 4, 3]} intensity={20} color="#FFCA55" distance={15} />
      <pointLight position={[-2.5, 2, 2]} intensity={16} color="#00D9FF" distance={12} />

      {/* Ground AI Lab Matrix Grid */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.1, 2.2, 64]} />
        <meshBasicMaterial color="#D4AF37" transparent opacity={0.35} />
      </mesh>

      {/* Neural Network Topology */}
      <group ref={networkRef}>
        <lineSegments geometry={edgeGeometry}>
          <lineBasicMaterial color="#00D9FF" transparent opacity={0.32} />
        </lineSegments>

        {layers.nodes.map((node, idx) => (
          <mesh key={idx} position={node.pos} castShadow>
            <sphereGeometry args={[node.layer === 1 ? 0.13 : 0.11, 18, 18]} />
            <meshStandardMaterial
              color={node.layer === 3 ? '#FFCA55' : '#0b2230'}
              emissive={node.layer === 3 ? '#D4AF37' : '#00D9FF'}
              emissiveIntensity={node.layer === 3 ? 0.55 : 0.4}
              metalness={0.82}
              roughness={0.18}
            />
          </mesh>
        ))}

        {/* Instanced Streaming Neural Packets */}
        <instancedMesh ref={packetMeshRef} args={[undefined, undefined, packetCount]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshBasicMaterial color="#FFCA55" toneMapped={false} />
        </instancedMesh>
      </group>

      {/* Orbiting 3D Feature & Wine Cluster Visualization Cube */}
      <group ref={cubeRef} position={[-2.15, 2.35, 1.05]}>
        <mesh>
          <boxGeometry args={[1.05, 1.05, 1.05]} />
          <meshStandardMaterial color="#00D9FF" wireframe transparent opacity={0.35} />
        </mesh>
        {scatterDots.map((dot, idx) => (
          <mesh key={idx} position={dot.pos}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshBasicMaterial color={dot.color} toneMapped={false} />
          </mesh>
        ))}
      </group>

      <HoloPanel3D
        position={[2.05, 2.45, 0.35]}
        rotation={[0, -0.32, 0]}
        eyebrow="EXPLAINABLE ML LAB"
        title="Random Forest vs KNN"
        detail="6,497 wine samples across 12 physicochemical features"
        badge="SHAP ATTRIBUTION"
        phaseOffset={0.6}
        reducedMotion={reducedMotion}
      />
      <HoloPanel3D
        position={[-1.95, 0.25, 1.35]}
        rotation={[0, 0.36, 0]}
        eyebrow="REPRODUCIBLE PIPELINE"
        title="Interactive 3D Lab + Colab"
        detail="Hosted on GitHub Pages with real-time prediction planes"
        badge="LIVE 3D LAB"
        phaseOffset={2.2}
        reducedMotion={reducedMotion}
      />
    </group>
  );
};
