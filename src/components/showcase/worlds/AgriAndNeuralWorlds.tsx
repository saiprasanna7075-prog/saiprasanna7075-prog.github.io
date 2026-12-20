import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HoloPanel3D } from '../HoloPanel3D';
import { PhotorealBackdrop, useStagePhotoTexture } from '../PhotorealStageLayers';

export interface WorldProps {
  reducedMotion: boolean;
}

/**
 * Generates subtle cyan GIS mapping grid texture overlaid above the real photo terrain.
 */
function createGisGridOverlay(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(0, 217, 255, 0.24)';
  ctx.lineWidth = 1.25;

  for (let i = 0; i <= 512; i += 48) {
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
  return tex;
}

/**
 * Project 01 — AgriShield AI
 * Height-displaced 3D terraced farm terrain textured with real aerial crop photography,
 * framed in a dark earth strata slab with glowing metallic gold trim, faint cyan GIS mesh,
 * detailed PBR quad-rotor drone with translucent rotor blur discs + cyan scan beam,
 * feathered golden-hour mountain horizon, and floating holographic cards.
 */
export const AgriShieldWorld: React.FC<WorldProps> = ({ reducedMotion }) => {
  const droneRef = useRef<THREE.Group | null>(null);
  const scanRingRef = useRef<THREE.Mesh | null>(null);
  const rotorsRef = useRef<Array<THREE.Mesh | null>>([]);

  const terrainPhoto = useStagePhotoTexture('/images/agrishield-terrain.jpg');
  const gisGridTex = useMemo(() => createGisGridOverlay(), []);

  // Build organic height-displaced 3D terraced agricultural topography
  const terrainGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(5.36, 4.76, 72, 56);
    const pos = geo.attributes.position as THREE.BufferAttribute;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Taper elevation smoothly to 0 along plateau borders so edges meet gold frame seamlessly
      const edgeX = Math.max(0, 1 - Math.pow(Math.abs(x) / 2.68, 3));
      const edgeY = Math.max(0, 1 - Math.pow(Math.abs(y) / 2.38, 3));
      const mask = edgeX * edgeY;

      const hills =
        Math.sin(x * 0.95 + 0.4) * 0.22 +
        Math.cos(y * 1.15 - 0.3) * 0.2 +
        Math.sin((x + y) * 1.7) * 0.08;
      // Subtle stepped crop terrace ridges
      const terraces = Math.sin(y * 7.5 + Math.sin(x * 1.2) * 1.4) * 0.035;
      pos.setZ(i, Math.max(0, (hills + 0.28 + terraces) * mask));
    }

    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      gisGridTex.dispose();
      terrainGeometry.dispose();
    };
  }, [gisGridTex, terrainGeometry]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    rotorsRef.current.forEach((rotor, idx) => {
      if (rotor) {
        rotor.rotation.y += (idx % 2 === 0 ? 1 : -1) * (reducedMotion ? 0.14 : 0.72);
      }
    });

    if (droneRef.current && !reducedMotion) {
      const dx = Math.sin(t * 0.5) * 1.68;
      const dz = Math.sin(t * 1.0) * 1.02;
      const dy = 1.98 + Math.sin(t * 1.8) * 0.07;
      droneRef.current.position.set(dx, dy, dz);
      droneRef.current.rotation.z = -Math.cos(t * 0.5) * 0.11;
      droneRef.current.rotation.x = Math.cos(t * 1.0) * 0.07;

      if (scanRingRef.current) {
        scanRingRef.current.position.set(dx, 0.34, dz);
        const s = 0.9 + Math.sin(t * 3.4) * 0.12;
        scanRingRef.current.scale.set(s, s, 1);
      }
    }
  });

  const rotorOffsets: Array<[number, number, number]> = [
    [-0.44, 0.07, -0.44],
    [0.44, 0.07, -0.44],
    [-0.44, 0.07, 0.44],
    [0.44, 0.07, 0.44]
  ];

  return (
    <group position={[0.12, -0.45, 0]}>
      {/* Warm golden sunlight from upper-right */}
      <directionalLight
        position={[7.5, 9.5, 4.5]}
        intensity={2.4}
        color="#FFCA55"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-3.2, 4, 3]} intensity={12} color="#00D9FF" distance={14} />

      {/* Feathered Photorealistic Mountain & Morning-Mist Horizon */}
      <PhotorealBackdrop
        imageUrl="/images/agrishield-terrain.jpg"
        position={[0.15, 2.05, -4.1]}
        size={[12.8, 7.2]}
        opacity={0.42}
        tint="#e8d8b8"
        reducedMotion={reducedMotion}
      />

      {/* Dark Cross-Section Soil Strata Slab */}
      <mesh position={[0, -0.24, 0]} receiveShadow>
        <boxGeometry args={[5.42, 0.48, 4.82]} />
        <meshStandardMaterial color="#18120c" roughness={0.95} metalness={0.05} />
      </mesh>

      {/* Height-Displaced Photorealistic Terraced Crop Terrain (`key` forces Three.js shader recompile once texture arrives) */}
      <mesh
        geometry={terrainGeometry}
        position={[0, 0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        castShadow
      >
        {terrainPhoto ? (
          <meshStandardMaterial
            key={terrainPhoto.uuid}
            map={terrainPhoto}
            emissiveMap={terrainPhoto}
            emissive="#ffffff"
            emissiveIntensity={0.42}
            roughness={0.72}
            metalness={0.05}
          />
        ) : (
          <meshStandardMaterial key="soil-fallback" color="#1d3822" roughness={0.85} />
        )}
      </mesh>

      {/* Elevated Subtle Cyan GIS Mapping Overlay following terrain contours */}
      <mesh
        geometry={terrainGeometry}
        position={[0, 0.035, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <meshBasicMaterial map={gisGridTex} transparent opacity={0.42} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Glowing Metallic Gold Perimeter Border */}
      {[
        { pos: [0, 0.03, 2.41] as [number, number, number], size: [5.56, 0.09, 0.08] as [number, number, number] },
        { pos: [0, 0.03, -2.41] as [number, number, number], size: [5.56, 0.09, 0.08] as [number, number, number] },
        { pos: [2.74, 0.03, 0] as [number, number, number], size: [0.08, 0.09, 4.9] as [number, number, number] },
        { pos: [-2.74, 0.03, 0] as [number, number, number], size: [0.08, 0.09, 4.9] as [number, number, number] }
      ].map((edge, idx) => (
        <mesh key={idx} position={edge.pos}>
          <boxGeometry args={edge.size} />
          <meshStandardMaterial
            color="#D4AF37"
            emissive="#FFCA55"
            emissiveIntensity={0.48}
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>
      ))}

      {/* Miniature Solar Field Weather & Soil Moisture Node */}
      <group position={[-2.2, 0.05, -1.85]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.038, 0.84, 12]} />
          <meshStandardMaterial color="#d9e2e8" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.82, 0.05]} rotation={[-0.45, 0, 0]} castShadow>
          <boxGeometry args={[0.36, 0.025, 0.24]} />
          <meshStandardMaterial color="#072838" emissive="#00D9FF" emissiveIntensity={0.28} metalness={0.88} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[0.13, 0.13, 0.13]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Ground Cyan Telemetry Scan Ripple */}
      <mesh ref={scanRingRef} position={[0, 0.34, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.56, 0.66, 36]} />
        <meshBasicMaterial color="#00D9FF" transparent opacity={0.82} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Detailed Metallic Agricultural Drone with Rotor Blur Discs + Volumetric Beam */}
      <group ref={droneRef} position={[0, 1.98, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.44, 0.13, 0.52]} />
          <meshStandardMaterial color="#0f1f29" metalness={0.88} roughness={0.2} />
        </mesh>
        {/* Tank & Gold Gimbal Camera Pod */}
        <mesh position={[0, -0.09, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.1, 0.1, 16]} />
          <meshStandardMaterial color="#D4AF37" emissive="#FFCA55" emissiveIntensity={0.38} metalness={0.92} roughness={0.16} />
        </mesh>
        {/* Carbon Landing Skids */}
        {[-0.18, 0.18].map((sx, idx) => (
          <mesh key={idx} position={[sx, -0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.48, 8]} />
            <meshStandardMaterial color="#253846" metalness={0.8} roughness={0.25} />
          </mesh>
        ))}

        {rotorOffsets.map(([rx, ry, rz], idx) => (
          <group key={idx}>
            <mesh position={[rx * 0.52, 0.02, rz * 0.52]} rotation={[0, Math.atan2(rx, rz), 0]}>
              <boxGeometry args={[0.04, 0.032, 0.62]} />
              <meshStandardMaterial color="#182c38" metalness={0.84} roughness={0.24} />
            </mesh>
            <mesh position={[rx, 0.03, rz]}>
              <cylinderGeometry args={[0.06, 0.06, 0.08, 14]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.92} roughness={0.18} />
            </mesh>
            <mesh
              ref={(el) => {
                rotorsRef.current[idx] = el;
              }}
              position={[rx, ry + 0.02, rz]}
            >
              <boxGeometry args={[0.46, 0.012, 0.045]} />
              <meshStandardMaterial color="#00D9FF" emissive="#00D9FF" emissiveIntensity={0.55} metalness={0.5} roughness={0.2} />
            </mesh>
            {/* Subtle Spinning Motion Blur Ring */}
            <mesh position={[rx, ry + 0.02, rz]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.16, 0.24, 24]} />
              <meshBasicMaterial color="#00D9FF" transparent opacity={0.18} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}

        {/* Transparent Cyan Volumetric Scanning Cone */}
        <mesh position={[0, -0.96, 0]}>
          <cylinderGeometry args={[0.08, 0.72, 1.72, 28, 1, true]} />
          <meshBasicMaterial
            color="#00D9FF"
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Unclipped Centered Holographic Telemetry Cards (placed behind drone orbit envelope so drone stays unobstructed) */}
      <HoloPanel3D
        position={[-1.55, 1.92, -1.15]}
        rotation={[0, 0.2, 0]}
        eyebrow="GEMINI 2.5 CROP DOCTOR"
        title="Pathology & Canopy Scan"
        detail="Simulated telemetry · Healthy chlorophyll row index"
        badge="SIMULATED DATA"
        width={1.62}
        height={0.72}
        phaseOffset={0.2}
        reducedMotion={reducedMotion}
      />
      <HoloPanel3D
        position={[1.55, 1.72, -1.15]}
        rotation={[0, -0.22, 0]}
        eyebrow="ROOT-ZONE GIS"
        title="Moisture & D3.js Recovery"
        detail="Evapotranspiration strata & precision NPK guidance"
        badge="VERIFIED STACK"
        width={1.62}
        height={0.72}
        phaseOffset={1.9}
        reducedMotion={reducedMotion}
      />
    </group>
  );
};

/**
 * Project 02 — NeuroML Studio
 * Feathered dark ML research lab backdrop paired with a floating 3D neural network,
 * streaming instanced data packets, and wine-cluster scatter prism cube.
 */
export const NeuroMLWorld: React.FC<WorldProps> = ({ reducedMotion }) => {
  const networkRef = useRef<THREE.Group | null>(null);
  const packetMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const cubeRef = useRef<THREE.Group | null>(null);

  const layers = useMemo(() => {
    const counts = [5, 7, 5, 3];
    const xs = [-2.0, -0.65, 0.7, 2.0];
    const nodes: Array<{ pos: [number, number, number]; layer: number }> = [];
    counts.forEach((count, li) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + li * 0.4;
        const rad = count > 5 ? 1.12 : count === 5 ? 0.85 : 0.55;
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
      networkRef.current.rotation.y = Math.sin(t * 0.28) * 0.24;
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

  const scatterDots = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; color: string }> = [];
    const palette = ['#00D9FF', '#FFCA55', '#22C55E'];
    for (let i = 0; i < 36; i++) {
      const c = i % 3;
      const ox = (c - 1) * 0.24 + Math.sin(i * 4.7) * 0.14;
      const oy = Math.cos(i * 3.1) * 0.26;
      const oz = Math.sin(i * 6.3) * 0.24;
      items.push({ pos: [ox, oy, oz], color: palette[c] });
    }
    return items;
  }, []);

  return (
    <group position={[0.15, -0.35, 0]}>
      <pointLight position={[2.5, 4, 3]} intensity={20} color="#FFCA55" distance={15} />
      <pointLight position={[-2.5, 2, 2]} intensity={16} color="#00D9FF" distance={12} />

      <PhotorealBackdrop
        imageUrl="/images/neuroml-studio.jpg"
        position={[0.15, 1.4, -3.7]}
        size={[11.2, 6.3]}
        opacity={0.44}
        tint="#bfd5e2"
        reducedMotion={reducedMotion}
      />

      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.1, 2.2, 64]} />
        <meshBasicMaterial color="#D4AF37" transparent opacity={0.35} />
      </mesh>

      <group ref={networkRef}>
        <lineSegments geometry={edgeGeometry}>
          <lineBasicMaterial color="#00D9FF" transparent opacity={0.35} />
        </lineSegments>

        {layers.nodes.map((node, idx) => (
          <mesh key={idx} position={node.pos} castShadow>
            <sphereGeometry args={[node.layer === 1 ? 0.13 : 0.11, 20, 20]} />
            <meshStandardMaterial
              color={node.layer === 3 ? '#FFCA55' : '#0b2230'}
              emissive={node.layer === 3 ? '#D4AF37' : '#00D9FF'}
              emissiveIntensity={node.layer === 3 ? 0.55 : 0.42}
              metalness={0.85}
              roughness={0.16}
            />
          </mesh>
        ))}

        <instancedMesh ref={packetMeshRef} args={[undefined, undefined, packetCount]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshBasicMaterial color="#FFCA55" toneMapped={false} />
        </instancedMesh>
      </group>

      <group ref={cubeRef} position={[-1.8, 2.2, 0.85]}>
        <mesh>
          <boxGeometry args={[0.96, 0.96, 0.96]} />
          <meshStandardMaterial color="#00D9FF" wireframe transparent opacity={0.38} />
        </mesh>
        {scatterDots.map((dot, idx) => (
          <mesh key={idx} position={dot.pos}>
            <sphereGeometry args={[0.038, 8, 8]} />
            <meshBasicMaterial color={dot.color} toneMapped={false} />
          </mesh>
        ))}
      </group>

      <HoloPanel3D
        position={[1.45, 2.38, 0.45]}
        rotation={[0, -0.25, 0]}
        eyebrow="EXPLAINABLE ML LAB"
        title="Random Forest vs KNN"
        detail="6,497 wine samples across 12 physicochemical features"
        badge="SHAP ATTRIBUTION"
        width={1.64}
        height={0.74}
        phaseOffset={0.6}
        reducedMotion={reducedMotion}
      />
      <HoloPanel3D
        position={[-1.35, 0.3, 1.15]}
        rotation={[0, 0.28, 0]}
        eyebrow="REPRODUCIBLE PIPELINE"
        title="Interactive 3D Lab + Colab"
        detail="Hosted on GitHub Pages with real-time prediction planes"
        badge="LIVE 3D LAB"
        width={1.64}
        height={0.74}
        phaseOffset={2.2}
        reducedMotion={reducedMotion}
      />
    </group>
  );
};
