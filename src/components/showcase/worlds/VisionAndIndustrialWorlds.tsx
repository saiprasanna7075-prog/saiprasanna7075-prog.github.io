import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HoloPanel3D } from '../HoloPanel3D';
import { PhotorealBackdrop } from '../PhotorealStageLayers';
import { WorldProps } from './AgriAndNeuralWorlds';

/**
 * Project 03 — Fall Detection
 * Articulated humanoid pose-estimation rig cycling cleanly from normal upright
 * tracking (Emerald Green #22C55E) through a biomechanical fall posture alert
 * (Alert Red #FF334F) inside a YOLOv8 + ByteTrack bounding box.
 */
export const FallDetectionWorld: React.FC<WorldProps> = ({ reducedMotion }) => {
  const figRef = useRef<THREE.Group | null>(null);
  const boxRef = useRef<THREE.Mesh | null>(null);
  const ringRef = useRef<THREE.Mesh | null>(null);
  const leftArmRef = useRef<THREE.Group | null>(null);
  const rightArmRef = useRef<THREE.Group | null>(null);
  const [alertState, setAlertState] = useState(false);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // 8-second cycle: 0..4.8s upright green -> 4.8..6.8s fall alert red -> smooth recovery
    const cycle = (t * 0.75) % 8;
    const isFalling = !reducedMotion && cycle > 4.6 && cycle < 7.1;

    if (isFalling !== alertState) {
      setAlertState(isFalling);
    }

    if (figRef.current && !reducedMotion) {
      const targetTilt = isFalling ? 1.18 : 0.04 * Math.sin(t * 2.2);
      const targetY = isFalling ? 0.42 : 0.86 + Math.abs(Math.sin(t * 3.1)) * 0.04;
      figRef.current.rotation.z = THREE.MathUtils.lerp(figRef.current.rotation.z, targetTilt, 0.08);
      figRef.current.position.y = THREE.MathUtils.lerp(figRef.current.position.y, targetY, 0.08);
      figRef.current.rotation.y = Math.sin(t * 0.45) * 0.28;
    }

    if (leftArmRef.current && rightArmRef.current && !reducedMotion) {
      const armSwing = isFalling ? -0.95 : Math.sin(t * 3.1) * 0.35;
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, armSwing, 0.1);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -armSwing, 0.1);
    }

    if (boxRef.current) {
      const targetScaleX = isFalling ? 1.9 : 1.05;
      const targetScaleY = isFalling ? 0.65 : 1.3;
      boxRef.current.scale.x = THREE.MathUtils.lerp(boxRef.current.scale.x, targetScaleX, 0.08);
      boxRef.current.scale.y = THREE.MathUtils.lerp(boxRef.current.scale.y, targetScaleY, 0.08);
      boxRef.current.position.y = THREE.MathUtils.lerp(
        boxRef.current.position.y,
        isFalling ? 0.58 : 1.15,
        0.08
      );
    }

    if (ringRef.current && !reducedMotion) {
      const pulse = 1 + Math.sin(t * (isFalling ? 7 : 2.2)) * 0.1;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const statusColor = alertState ? '#FF334F' : '#22C55E';

  return (
    <group position={[0.15, -0.55, 0]}>
      <pointLight position={[2, 4, 3]} intensity={18} color="#00D9FF" distance={14} />
      <pointLight position={[0, 1.4, 2.2]} intensity={10} color={statusColor} distance={9} />

      <PhotorealBackdrop
        imageUrl="/images/fall-detection.jpg"
        position={[0.1, 1.55, -3.7]}
        size={[11.4, 6.4]}
        opacity={0.44}
        tint="#bfd0da"
        reducedMotion={reducedMotion}
      />

      {/* Floor Detection Sensor Radar Ring */}
      <mesh ref={ringRef} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.4, 1.56, 48]} />
        <meshBasicMaterial color={statusColor} transparent opacity={0.78} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.25, 2.28, 64]} />
        <meshBasicMaterial color="#00D9FF" transparent opacity={0.28} />
      </mesh>

      {/* YOLOv8 + ByteTrack Bounding Cage */}
      <mesh ref={boxRef} position={[0, 1.15, 0]}>
        <boxGeometry args={[1.15, 1.78, 0.95]} />
        <meshBasicMaterial color={statusColor} wireframe transparent opacity={0.58} toneMapped={false} />
      </mesh>

      {/* Articulated Humanoid Rig + MediaPipe Pose Landmarks */}
      <group ref={figRef} position={[0, 0.86, 0]}>
        {/* Head + Vision Visor */}
        <mesh position={[0, 0.88, 0]} castShadow>
          <sphereGeometry args={[0.18, 20, 20]} />
          <meshStandardMaterial color="#0d1e28" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.9, 0.14]}>
          <boxGeometry args={[0.2, 0.06, 0.08]} />
          <meshBasicMaterial color="#00D9FF" toneMapped={false} />
        </mesh>

        {/* Torso Shell */}
        <mesh position={[0, 0.38, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.16, 0.68, 16]} />
          <meshStandardMaterial color="#102533" metalness={0.8} roughness={0.24} />
        </mesh>

        {/* Skeletal Landmark Joints */}
        {[
          [0, 0.72, 0],
          [-0.26, 0.62, 0],
          [0.26, 0.62, 0],
          [-0.14, -0.02, 0],
          [0.14, -0.02, 0]
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <sphereGeometry args={[0.065, 12, 12]} />
            <meshBasicMaterial color={statusColor} toneMapped={false} />
          </mesh>
        ))}

        {/* Arms */}
        <group ref={leftArmRef} position={[-0.26, 0.6, 0]}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.035, 0.5, 10]} />
            <meshStandardMaterial color="#1d3545" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.5, 0]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshBasicMaterial color="#00D9FF" toneMapped={false} />
          </mesh>
        </group>

        <group ref={rightArmRef} position={[0.26, 0.6, 0]}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.035, 0.5, 10]} />
            <meshStandardMaterial color="#1d3545" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.5, 0]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshBasicMaterial color="#00D9FF" toneMapped={false} />
          </mesh>
        </group>

        {/* Legs */}
        {[-0.14, 0.14].map((lx, idx) => (
          <group key={idx} position={[lx, -0.05, 0]}>
            <mesh position={[0, -0.35, 0]} castShadow>
              <cylinderGeometry args={[0.055, 0.045, 0.72, 10]} />
              <meshStandardMaterial color="#152b38" metalness={0.75} roughness={0.25} />
            </mesh>
            <mesh position={[0, -0.72, 0]}>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshBasicMaterial color={statusColor} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      <HoloPanel3D
        position={[-1.42, 2.22, 0.55]}
        rotation={[0, 0.25, 0]}
        eyebrow="BIOMECHANICAL FSM"
        title={alertState ? 'Posture Drop Triggered' : 'Normal Upright Tracking'}
        detail="Simulated cycle · Torso angle & aspect ratio latch"
        badge={alertState ? 'SIMULATED ALERT' : 'GREEN STATUS'}
        accent={statusColor}
        width={1.64}
        height={0.74}
        phaseOffset={0.4}
        reducedMotion={reducedMotion}
      />
      <HoloPanel3D
        position={[1.52, 1.45, 0.6]}
        rotation={[0, -0.25, 0]}
        eyebrow="EDGE VISION PIPELINE"
        title="YOLOv8 + ByteTrack + Pose"
        detail="URFD evaluation suite with Telegram & GPIO buzzer alerts"
        badge="OPEN SOURCE"
        width={1.64}
        height={0.74}
        phaseOffset={1.6}
        reducedMotion={reducedMotion}
      />
    </group>
  );
};

/**
 * Project 04 — Smart Predictive Maintenance AI
 * PBR 5-Axis CNC Milling Machine Digital Twin with moving X/Z spindle gantry,
 * spinning cutting tool, alloy workpiece, cyan vibration telemetry ring, and sparks.
 */
export const PredictiveMaintWorld: React.FC<WorldProps> = ({ reducedMotion }) => {
  const gantryRef = useRef<THREE.Group | null>(null);
  const spindleRef = useRef<THREE.Mesh | null>(null);
  const sparkMeshRef = useRef<THREE.InstancedMesh | null>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const sparkSeeds = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        angle: (i / 28) * Math.PI * 2,
        speed: 0.7 + (i % 5) * 0.25,
        offset: i * 0.23
      })),
    []
  );

  useEffect(() => {
    if (!sparkMeshRef.current) return;
    sparkSeeds.forEach((s, i) => {
      dummy.position.set(Math.cos(s.angle) * 0.2, 0.85, Math.sin(s.angle) * 0.2);
      dummy.updateMatrix();
      sparkMeshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    sparkMeshRef.current.instanceMatrix.needsUpdate = true;
  }, [sparkSeeds, dummy]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (gantryRef.current && !reducedMotion) {
      gantryRef.current.position.x = Math.sin(t * 1.1) * 0.72;
      gantryRef.current.position.z = Math.cos(t * 0.65) * 0.28;
    }
    if (spindleRef.current && !reducedMotion) {
      spindleRef.current.rotation.y += 0.48;
    }
    if (sparkMeshRef.current && gantryRef.current && !reducedMotion) {
      const gx = gantryRef.current.position.x;
      const gz = gantryRef.current.position.z;
      sparkSeeds.forEach((s, i) => {
        const life = (t * s.speed + s.offset) % 1;
        const rad = 0.08 + life * 0.55;
        const y = 0.88 + Math.sin(life * Math.PI) * 0.36;
        dummy.position.set(gx + Math.cos(s.angle) * rad, y, gz + Math.sin(s.angle) * rad);
        const scale = (1 - life) * 1.2;
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        sparkMeshRef.current!.setMatrixAt(i, dummy.matrix);
      });
      sparkMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0.15, -0.55, 0]}>
      <directionalLight position={[6, 9, 5]} intensity={2.2} color="#FFCA55" castShadow />
      <pointLight position={[0, 2.2, 2.5]} intensity={16} color="#00D9FF" distance={13} />

      <PhotorealBackdrop
        imageUrl="/images/smart-predictive-maintenance-ai.jpg"
        position={[0.1, 1.6, -3.7]}
        size={[11.4, 6.4]}
        opacity={0.46}
        tint="#d8cab2"
        reducedMotion={reducedMotion}
      />

      {/* Heavy Cast CNC Bed Base */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.56, 2.3]} />
        <meshStandardMaterial color="#0b1a23" metalness={0.85} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0.58, 0]} receiveShadow>
        <boxGeometry args={[3.5, 0.06, 2.4]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Machined Alloy Workpiece on Bed */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.28, 1.15]} />
        <meshStandardMaterial color="#2b4252" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Fixed Twin Side Columns & Overhead Bridge */}
      {[-1.52, 1.52].map((px, idx) => (
        <mesh key={idx} position={[px, 1.45, -0.25]} castShadow>
          <boxGeometry args={[0.28, 1.8, 0.44]} />
          <meshStandardMaterial color="#122735" metalness={0.82} roughness={0.25} />
        </mesh>
      ))}
      <mesh position={[0, 2.28, -0.25]} castShadow>
        <boxGeometry args={[3.38, 0.24, 0.42]} />
        <meshStandardMaterial color="#122735" metalness={0.84} roughness={0.22} />
      </mesh>

      {/* Gold Ball-Screw Linear Axis */}
      <mesh position={[0, 2.15, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, 3.05, 16]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.92} roughness={0.16} />
      </mesh>

      {/* Moving Spindle Carriage & High-Speed Milling Head */}
      <group ref={gantryRef} position={[0, 0, 0]}>
        <mesh position={[0, 1.98, 0]} castShadow>
          <boxGeometry args={[0.54, 0.56, 0.48]} />
          <meshStandardMaterial color="#193345" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh ref={spindleRef} position={[0, 1.42, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.07, 0.68, 12]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.94} roughness={0.16} />
        </mesh>
        {/* Milling Bit Tip */}
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.032, 0.014, 0.26, 8]} />
          <meshBasicMaterial color="#00D9FF" toneMapped={false} />
        </mesh>
        {/* Telemetry Diagnostic Scan Halo */}
        <mesh position={[0, 0.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.24, 0.3, 28]} />
          <meshBasicMaterial color="#00D9FF" transparent opacity={0.75} toneMapped={false} />
        </mesh>
      </group>

      {/* Instanced Milling Telemetry Sparks */}
      <instancedMesh ref={sparkMeshRef} args={[undefined, undefined, sparkSeeds.length]}>
        <sphereGeometry args={[0.025, 6, 6]} />
        <meshBasicMaterial color="#FFCA55" toneMapped={false} />
      </instancedMesh>

      <HoloPanel3D
        position={[-1.42, 2.3, 0.6]}
        rotation={[0, 0.24, 0]}
        eyebrow="README BENCHMARK"
        title="98.95% XGBoost Accuracy"
        detail="Benchmarked vs Random Forest, SVM & PyTorch 1D CNN"
        badge="10,000 CYCLES"
        width={1.64}
        height={0.74}
        phaseOffset={0.5}
        reducedMotion={reducedMotion}
      />
      <HoloPanel3D
        position={[1.52, 1.5, 0.65]}
        rotation={[0, -0.24, 0]}
        eyebrow="FASTAPI + 3D DIGITAL TWIN"
        title="Tool-Wear & Spindle Faults"
        detail="Real-time cycle inference hosted on GitHub Pages"
        badge="3D DIGITAL TWIN"
        width={1.64}
        height={0.74}
        phaseOffset={1.8}
        reducedMotion={reducedMotion}
      />
    </group>
  );
};
