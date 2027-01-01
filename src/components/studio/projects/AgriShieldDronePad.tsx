import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CollisionManager, DRONE_HOME_POS } from '../../../robotics/CollisionManager';
import { DRONE_INSPECTION_WAYPOINTS, DroneNavigation } from '../../../robotics/DroneNavigation';
import { simulationManager } from '../../../robotics/SimulationManager';
import { universeAudio } from '../../../utils/audio';
import { StudioTexturePack } from '../studioTextures';

interface AgriShieldDronePadProps {
  textures: StudioTexturePack;
  activeStop: number;
  hoveredStop: number | null;
  keysPressed: React.MutableRefObject<Record<string, boolean>>;
  reducedMotion: boolean;
  onSelectStop: (stopIdx: number) => void;
  onHoverStop: (stopIdx: number | null) => void;
}

const PAD_X = DRONE_HOME_POS.x;
const PAD_Z = DRONE_HOME_POS.z;
const LANDED_Y = DRONE_HOME_POS.y;

export const AgriShieldDronePad: React.FC<AgriShieldDronePadProps> = ({
  textures,
  activeStop,
  hoveredStop,
  keysPressed,
  reducedMotion,
  onSelectStop,
  onHoverStop
}) => {
  const droneRef = useRef<THREE.Group | null>(null);
  const gimbalRef = useRef<THREE.Group | null>(null);
  const scanMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const groundRingRef = useRef<THREE.Group | null>(null);
  const rotorRefs = useRef<Array<THREE.Mesh | null>>([]);
  const rotorDiscRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const navLedRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const kinRef = useRef({
    vx: 0,
    vy: 0,
    vz: 0,
    pitch: 0,
    roll: 0,
    rotorRpm: 0,
    autoHoldTimer: 0
  });

  const isSelected = activeStop === 1;
  const isHovered = hoveredStop === 1;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const kState = kinRef.current;
    const snap = simulationManager.getSnapshot();
    const isManual = snap.controlMode === 'drone';

    let nextState = snap.droneState;
    let nextBattery = snap.droneBattery;
    let nextLowBattery = snap.droneLowBattery;
    let obstacleWarning: string | null = null;
    let waypointLabel = snap.droneWaypointLabel;
    let autoActive = snap.droneAutoActive;

    // 1. Simulated battery drain & low-battery safeguard
    const isAirborne = simulationManager.dronePos.y > LANDED_Y + 0.09;
    const drainRate =
      nextState === 'Charging'
        ? -8.5
        : nextState === 'Powered Off'
        ? 0
        : !isAirborne
        ? 0.08
        : kState.rotorRpm > 28 && Math.hypot(kState.vx, kState.vz) > 0.35
        ? 1.7
        : 0.95;

    if (nextState === 'Charging') {
      nextBattery = Math.min(100, nextBattery - drainRate * dt);
      if (nextBattery >= 99.5) {
        nextBattery = 100;
        nextLowBattery = false;
        nextState = 'Powered Off';
      }
    } else if (isManual || isAirborne || snap.demoStatus === 'running') {
      nextBattery = Math.max(0, nextBattery - drainRate * dt);
      if (nextBattery <= 15 && !nextLowBattery && nextState !== 'Returning Home' && nextState !== 'Landing') {
        nextLowBattery = true;
        simulationManager.droneLand();
        nextState = 'Returning Home';
        autoActive = false;
        waypointLabel = 'Low Battery — Returning';
      }
    }

    // 2. Compute desired velocity & target RPM by mode
    let targetVx = 0;
    let targetVy = 0;
    let targetVz = 0;
    let targetYawRate = 0;
    let targetRpm = 0;

    if (isManual) {
      const k = keysPressed.current;
      const vj = simulationManager.virtualInput;
      // W/S = Forward/Back, A/D = Lateral Strafe, Q/E = Descend/Ascend, ArrowLeft/Right = Yaw Rotate
      const fwdIn = (k['w'] || k['arrowup'] ? 1 : 0) - (k['s'] || k['arrowdown'] ? 1 : 0) + vj.forward;
      const strafeIn = (k['d'] ? 1 : 0) - (k['a'] ? 1 : 0) + vj.strafe;
      const rotIn = (k['arrowleft'] ? 1 : 0) - (k['arrowright'] ? 1 : 0) + vj.turn;
      const ascIn = (k['e'] ? 1 : 0) - (k['q'] ? 1 : 0) + vj.ascend;

      const hasManualAxis =
        Math.abs(fwdIn) > 0.05 ||
        Math.abs(strafeIn) > 0.05 ||
        Math.abs(rotIn) > 0.05 ||
        Math.abs(ascIn) > 0.05;

      if (hasManualAxis) {
        autoActive = false;
        if (nextState === 'Powered Off' || nextState === 'Landing' || nextState === 'Charging') {
          nextState = 'Takeoff';
        }
      }

      if (nextState === 'Returning Home') {
        // Let autonomous return-home block handle alignment
      } else if (nextState === 'Landing') {
        targetRpm = 14;
      } else if (nextState !== 'Powered Off' && nextState !== 'Charging') {
        targetRpm = 34;
        const speed = 2.45;
        const sinY = Math.sin(simulationManager.droneYaw);
        const cosY = Math.cos(simulationManager.droneYaw);
        targetVx = (sinY * fwdIn + cosY * strafeIn) * speed;
        targetVz = (cosY * fwdIn - sinY * strafeIn) * speed;
        targetVy = ascIn * 1.75;
        targetYawRate = rotIn * 2.25;

        if (nextState === 'Takeoff' && simulationManager.dronePos.y < 0.78 && Math.abs(ascIn) < 0.1) {
          targetVy = 1.25;
        } else if (simulationManager.dronePos.y >= 0.78 || Math.abs(ascIn) > 0.1) {
          nextState = Math.hypot(targetVx, targetVz) > 0.2 ? 'Flying' : 'Hovering';
        }
      }
    }

    // 3. Autonomous flight / Observation / Return-Home / Portfolio Stop 01 showcase hover
    if (
      nextState === 'Takeoff' &&
      !isManual &&
      simulationManager.dronePos.y < 0.94
    ) {
      targetRpm = 33;
      targetVy = 1.15;
      if (simulationManager.dronePos.y >= 0.88) {
        nextState = 'Hovering';
      }
    } else if (
      nextState === 'Autonomous Flight' ||
      nextState === 'Observing Robot'
    ) {
      targetRpm = 33;
      if (nextState === 'Observing Robot') {
        const obs = DroneNavigation.computeRobotObservationPoint(simulationManager.robotPos);
        simulationManager.droneTargetPos.set(obs.x, obs.y, obs.z);
        simulationManager.droneLookTarget.set(...obs.lookTarget);
      }

      const tx = simulationManager.droneTargetPos.x;
      const ty = simulationManager.droneTargetPos.y;
      const tz = simulationManager.droneTargetPos.z;
      const dx = tx - simulationManager.dronePos.x;
      const dy = ty - simulationManager.dronePos.y;
      const dz = tz - simulationManager.dronePos.z;
      const dist = Math.hypot(dx, dy, dz);

      if (dist < 0.2) {
        if (nextState === 'Autonomous Flight' && autoActive) {
          kState.autoHoldTimer += dt;
          simulationManager.droneScanPulse = Math.max(simulationManager.droneScanPulse, 0.75);
          if (kState.autoHoldTimer > 1.65) {
            kState.autoHoldTimer = 0;
            simulationManager.droneAutoIdx =
              (simulationManager.droneAutoIdx + 1) % DRONE_INSPECTION_WAYPOINTS.length;
            const wp = DRONE_INSPECTION_WAYPOINTS[simulationManager.droneAutoIdx];
            simulationManager.droneTargetPos.set(wp.x, wp.y, wp.z);
            simulationManager.droneLookTarget.set(...wp.lookTarget);
            waypointLabel = wp.label;
          }
        }
      } else {
        targetVx = THREE.MathUtils.clamp(dx * 1.4, -1.7, 1.7);
        targetVy = THREE.MathUtils.clamp(dy * 1.35, -1.1, 1.1);
        targetVz = THREE.MathUtils.clamp(dz * 1.4, -1.7, 1.7);
      }

      const desiredHeading = Math.atan2(
        simulationManager.droneLookTarget.x - simulationManager.dronePos.x,
        simulationManager.droneLookTarget.z - simulationManager.dronePos.z
      );
      const yDiff = Math.atan2(
        Math.sin(desiredHeading - simulationManager.droneYaw),
        Math.cos(desiredHeading - simulationManager.droneYaw)
      );
      targetYawRate = THREE.MathUtils.clamp(yDiff * 2.2, -1.8, 1.8);
    } else if (nextState === 'Returning Home') {
      targetRpm = 31;
      const dx = PAD_X - simulationManager.dronePos.x;
      const dz = PAD_Z - simulationManager.dronePos.z;
      const distXZ = Math.hypot(dx, dz);
      // Maintain safe height until horizontally aligned above landing pad
      const targetY = distXZ > 0.28 ? Math.max(1.05, simulationManager.dronePos.y) : 0.65;
      targetVx = THREE.MathUtils.clamp(dx * 1.65, -1.85, 1.85);
      targetVz = THREE.MathUtils.clamp(dz * 1.65, -1.85, 1.85);
      targetVy = THREE.MathUtils.clamp((targetY - simulationManager.dronePos.y) * 1.6, -1.1, 1.1);

      if (distXZ < 0.14 && simulationManager.dronePos.y <= 0.72) {
        nextState = 'Landing';
        waypointLabel = 'Descending onto pad';
      }
    } else if (nextState === 'Landing') {
      const dx = PAD_X - simulationManager.dronePos.x;
      const dz = PAD_Z - simulationManager.dronePos.z;
      targetVx = dx * 2.0;
      targetVz = dz * 2.0;
      targetVy = -0.68;
      targetRpm = 14;
      if (simulationManager.dronePos.y <= LANDED_Y + 0.025) {
        simulationManager.dronePos.set(PAD_X, LANDED_Y, PAD_Z);
        kState.vx = 0;
        kState.vy = 0;
        kState.vz = 0;
        nextState = nextLowBattery ? 'Charging' : 'Powered Off';
        waypointLabel = nextLowBattery ? 'Charging on Pad' : null;
        universeAudio.playCue('drone');
      }
    } else if (!isManual && snap.demoStatus !== 'running') {
      if (isSelected) {
        // Gentle Stop 01 showcase hover above orange-H pad
        targetRpm = 28;
        const dx = PAD_X - simulationManager.dronePos.x;
        const dz = PAD_Z - simulationManager.dronePos.z;
        const hoverY = 0.94 + (reducedMotion ? 0 : Math.sin(t * 2.1) * 0.045);
        targetVx = dx * 2.2;
        targetVz = dz * 2.2;
        targetVy = (hoverY - simulationManager.dronePos.y) * 2.5;
        nextState = 'Hovering';
      } else {
        // Default Hero Reference Image 2 idle hover cleanly above orange-H pad (or gentle hover spin)
        const heroHoverY = LANDED_Y + 0.24 + (reducedMotion ? 0 : Math.sin(t * 1.9) * 0.025);
        const dx = PAD_X - simulationManager.dronePos.x;
        const dz = PAD_Z - simulationManager.dronePos.z;
        targetVx = dx * 2.4;
        targetVz = dz * 2.4;
        targetVy = (heroHoverY - simulationManager.dronePos.y) * 2.6;
        targetRpm = isHovered ? 29 : 19;
        nextState = 'Hovering';
      }
    }

    // Smooth acceleration, deceleration, yaw & banking pitch/roll
    const velLerp = Math.min(1, dt * 6.5);
    kState.vx = THREE.MathUtils.lerp(kState.vx, targetVx, velLerp);
    kState.vy = THREE.MathUtils.lerp(kState.vy, targetVy, velLerp);
    kState.vz = THREE.MathUtils.lerp(kState.vz, targetVz, velLerp);
    simulationManager.droneYaw += targetYawRate * dt;

    const candX = simulationManager.dronePos.x + kState.vx * dt;
    const candY = simulationManager.dronePos.y + kState.vy * dt;
    const candZ = simulationManager.dronePos.z + kState.vz * dt;

    const resolved = CollisionManager.resolveFlightPosition(
      simulationManager.dronePos.x,
      simulationManager.dronePos.y,
      simulationManager.dronePos.z,
      candX,
      candY,
      candZ,
      simulationManager.robotPos,
      LANDED_Y
    );
    simulationManager.dronePos.set(resolved.x, resolved.y, resolved.z);
    if (resolved.collided && resolved.warning) {
      obstacleWarning = `Clearance: ${resolved.warning}`;
    }

    // Subtle hover drift when airborne & motionless
    const hoverBob =
      isAirborne && !reducedMotion && Math.hypot(kState.vx, kState.vz) < 0.1
        ? Math.sin(t * 2.4) * 0.015
        : 0;

    // Local forward & lateral speed for realistic pitch/roll banking
    const sinY = Math.sin(simulationManager.droneYaw);
    const cosY = Math.cos(simulationManager.droneYaw);
    const localFwdSpeed = kState.vx * sinY + kState.vz * cosY;
    const localRightSpeed = kState.vx * cosY - kState.vz * sinY;

    kState.pitch = THREE.MathUtils.lerp(kState.pitch, THREE.MathUtils.clamp(localFwdSpeed * 0.085, -0.22, 0.22), dt * 7);
    kState.roll = THREE.MathUtils.lerp(kState.roll, THREE.MathUtils.clamp(-localRightSpeed * 0.095, -0.24, 0.24), dt * 7);
    kState.rotorRpm = THREE.MathUtils.lerp(kState.rotorRpm, targetRpm, dt * 3.8);

    if (simulationManager.droneScanPulse > 0) {
      simulationManager.droneScanPulse = Math.max(0, simulationManager.droneScanPulse - dt * 0.8);
    }

    if (droneRef.current) {
      droneRef.current.position.set(
        simulationManager.dronePos.x,
        simulationManager.dronePos.y + hoverBob,
        simulationManager.dronePos.z
      );
      droneRef.current.rotation.set(kState.pitch, simulationManager.droneYaw, kState.roll);
    }

    // Spin 4 independent rotors + rotor motion blur discs
    if (!reducedMotion) {
      rotorRefs.current.forEach((r, idx) => {
        if (r && kState.rotorRpm > 0.08) {
          const dir = idx % 2 === 0 ? 1 : -1;
          r.rotation.y += dt * kState.rotorRpm * dir;
        }
      });
      const discOpacity = THREE.MathUtils.clamp((kState.rotorRpm - 10) / 36, 0, 0.28);
      rotorDiscRefs.current.forEach((mat) => {
        if (mat) mat.opacity = discOpacity;
      });
      if (gimbalRef.current) {
        gimbalRef.current.rotation.x = THREE.MathUtils.lerp(gimbalRef.current.rotation.x, -kState.pitch * 0.65, dt * 8);
        gimbalRef.current.rotation.z = THREE.MathUtils.lerp(gimbalRef.current.rotation.z, -kState.roll * 0.65, dt * 8);
        gimbalRef.current.rotation.y = isHovered ? 0.35 : Math.sin(t * 0.65) * 0.16;
      }
      if (navLedRef.current) {
        navLedRef.current.emissiveIntensity =
          nextState === 'Powered Off' ? 0.2 : 0.9 + Math.max(0, Math.sin(t * 4.2)) * 0.9;
      }
    }

    // Spatial sound modulated by RPM & camera distance
    const camDist = state.camera.position.distanceTo(simulationManager.dronePos);
    universeAudio.setDroneAudio(kState.rotorRpm / 34, camDist);

    if (groundRingRef.current) {
      groundRingRef.current.position.set(simulationManager.dronePos.x, 0.032, simulationManager.dronePos.z);
      const visible = simulationManager.dronePos.y > LANDED_Y + 0.06 || simulationManager.droneScanPulse > 0.05;
      groundRingRef.current.visible = visible;
      const sc = 1 + simulationManager.droneScanPulse * 0.55;
      groundRingRef.current.scale.set(sc, 1, sc);
    }

    if (scanMatRef.current) {
      scanMatRef.current.opacity =
        simulationManager.dronePos.y > LANDED_Y + 0.32 ? 0.12 + simulationManager.droneScanPulse * 0.28 : 0;
    }

    const totalSpeed = Math.hypot(kState.vx, kState.vy, kState.vz);
    const headingDeg = ((Math.round((simulationManager.droneYaw * 180) / Math.PI) % 360) + 360) % 360;
    simulationManager.patchSnapshot({
      droneState: nextState,
      droneBattery: Number(nextBattery.toFixed(1)),
      droneLowBattery: nextLowBattery,
      droneAltitude: Number(Math.max(0, simulationManager.dronePos.y - LANDED_Y).toFixed(2)),
      droneSpeed: Number(totalSpeed.toFixed(2)),
      droneHeadingDeg: headingDeg,
      droneRotorRpm: Math.round(kState.rotorRpm * 180),
      droneObstacleWarning: obstacleWarning,
      droneWaypointLabel: waypointLabel,
      droneAutoActive: autoActive
    });
  });

  return (
    <group name="Project01_AgriShieldAI">
      {/* Dark Landing Pad with Orange Telemetry Markings */}
      <group
        position={[PAD_X, 0.018, PAD_Z]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(1);
        }}
        onPointerOver={() => onHoverStop(1)}
        onPointerOut={() => onHoverStop(null)}
      >
        <mesh receiveShadow castShadow>
          <boxGeometry args={[1.38, 0.036, 1.38]} />
          <meshStandardMaterial color="#18191e" roughness={0.65} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.32, 1.32]} />
          <meshStandardMaterial
            map={textures.dronePad}
            emissive="#f47738"
            emissiveIntensity={isHovered || isSelected ? 0.35 : 0.12}
            roughness={0.55}
          />
        </mesh>
      </group>

      {/* Dynamic Floor Scan Halo while Airborne */}
      <group ref={groundRingRef} position={[PAD_X, 0.032, PAD_Z]} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.26, 0.31, 28]} />
          <meshBasicMaterial color="#00e5ff" transparent opacity={0.48} />
        </mesh>
      </group>

      {/* Photorealistic Glossy Obsidian-Black Professional Quadcopter */}
      <group
        ref={droneRef}
        position={[PAD_X, LANDED_Y + 0.18, PAD_Z]}
        rotation={[0, DRONE_HOME_POS.yaw, 0]}
        scale={1.06}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStop(1);
        }}
        onPointerOver={() => onHoverStop(1)}
        onPointerOut={() => onHoverStop(null)}
      >
        {/* Sculpted Glossy Black Airframe & Side Cowling */}
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.082, 0.44]} />
          <meshPhysicalMaterial
            color="#0e1015"
            metalness={0.78}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.07}
          />
        </mesh>
        <mesh position={[0, 0.052, -0.04]} castShadow>
          <boxGeometry args={[0.18, 0.042, 0.25]} />
          <meshPhysicalMaterial
            color="#12151c"
            metalness={0.82}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.06}
          />
        </mesh>

        {/* Top Smart Battery Status Bar */}
        <mesh position={[0, 0.076, -0.04]}>
          <boxGeometry args={[0.095, 0.008, 0.022]} />
          <meshStandardMaterial
            ref={navLedRef}
            color="#00e5ff"
            emissive="#00e5ff"
            emissiveIntensity={1.1}
          />
        </mesh>

        {/* 3-Axis Stabilized Optical Gimbal Camera */}
        <group ref={gimbalRef} position={[0, -0.056, 0.16]}>
          <mesh castShadow>
            <sphereGeometry args={[0.046, 16, 16]} />
            <meshStandardMaterial color="#18191e" metalness={0.78} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.028, 0.024, 16]} />
            <meshPhysicalMaterial color="#0e2236" metalness={0.9} roughness={0.06} clearcoat={1} />
          </mesh>
        </group>

        {/* Forward Optical Collision Avoidance Sensors */}
        {[-0.045, 0.045].map((fx, fi) => (
          <mesh key={fi} position={[fx, 0.008, 0.222]}>
            <sphereGeometry args={[0.014, 10, 10]} />
            <meshStandardMaterial color="#091522" emissive="#00e5ff" emissiveIntensity={0.65} />
          </mesh>
        ))}

        {/* Landing Gear Skids */}
        {[-0.145, 0.145].map((sx, si) => (
          <group key={si} position={[sx, -0.095, 0]}>
            <mesh position={[0, 0.04, 0.1]} rotation={[0, 0, si === 0 ? 0.25 : -0.25]}>
              <cylinderGeometry args={[0.008, 0.008, 0.11, 8]} />
              <meshStandardMaterial color="#24262e" metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.04, -0.1]} rotation={[0, 0, si === 0 ? 0.25 : -0.25]}>
              <cylinderGeometry args={[0.008, 0.008, 0.11, 8]} />
              <meshStandardMaterial color="#24262e" metalness={0.6} />
            </mesh>
            <mesh position={[0, -0.015, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.009, 0.009, 0.36, 8]} />
              <meshStandardMaterial color="#24262e" metalness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Four Folding Carbon Arms, Brushless Motors, Red/Green Wingtip Nav Lights & Rotors */}
        {[
          { arm: [-0.21, 0.012, -0.21], rotY: Math.PI / 4, motor: [-0.33, 0.036, -0.33], led: '#ef4444' },
          { arm: [0.21, 0.012, -0.21], rotY: -Math.PI / 4, motor: [0.33, 0.036, -0.33], led: '#22c55e' },
          { arm: [-0.21, 0.012, 0.21], rotY: -Math.PI / 4, motor: [-0.33, 0.036, 0.33], led: '#ef4444' },
          { arm: [0.21, 0.012, 0.21], rotY: Math.PI / 4, motor: [0.33, 0.036, 0.33], led: '#22c55e' }
        ].map((cfg, idx) => (
          <group key={idx}>
            <mesh
              position={cfg.arm as [number, number, number]}
              rotation={[0, cfg.rotY, 0]}
              castShadow
            >
              <boxGeometry args={[0.032, 0.022, 0.37]} />
              <meshPhysicalMaterial
                color="#0f1117"
                metalness={0.78}
                roughness={0.14}
                clearcoat={1}
                clearcoatRoughness={0.07}
              />
            </mesh>
            <group position={cfg.motor as [number, number, number]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.04, 0.044, 0.044, 16]} />
                <meshStandardMaterial color="#4a515d" metalness={0.88} roughness={0.18} />
              </mesh>
              {/* Aviation Port (Red) / Starboard (Green) Wingtip Navigation LED */}
              <mesh position={[0, -0.025, 0]}>
                <sphereGeometry args={[0.013, 10, 10]} />
                <meshStandardMaterial color={cfg.led} emissive={cfg.led} emissiveIntensity={1.65} />
              </mesh>
              {/* Physical Propeller Blades — Glossy Obsidian Black */}
              <mesh
                ref={(el) => {
                  rotorRefs.current[idx] = el;
                }}
                position={[0, 0.032, 0]}
              >
                <boxGeometry args={[0.33, 0.007, 0.028]} />
                <meshPhysicalMaterial
                  color="#101218"
                  metalness={0.76}
                  roughness={0.15}
                  clearcoat={1}
                  clearcoatRoughness={0.08}
                />
              </mesh>
              {/* Translucent Spinning Propeller Motion Blur Disc */}
              <mesh position={[0, 0.031, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.168, 22]} />
                <meshBasicMaterial
                  ref={(el) => {
                    rotorDiscRefs.current[idx] = el;
                  }}
                  color="#cbd5e1"
                  transparent
                  opacity={0}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            </group>
          </group>
        ))}

        {/* Airborne Crop GIS Scanning Cone */}
        <mesh position={[0, -0.44, 0]}>
          <coneGeometry args={[0.38, 0.74, 24, 1, true]} />
          <meshBasicMaterial
            ref={scanMatRef}
            color="#00e5ff"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
};
