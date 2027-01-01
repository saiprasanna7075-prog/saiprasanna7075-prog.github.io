import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CollisionManager, ROBOT_HOME_POS } from '../../../robotics/CollisionManager';
import { RobotGaitSystem } from '../../../robotics/RobotGaitSystem';
import { ROBOT_PATROL_WAYPOINTS } from '../../../robotics/RobotNavigation';
import { simulationManager } from '../../../robotics/SimulationManager';
import { universeAudio } from '../../../utils/audio';
import { StudioTexturePack } from '../studioTextures';

interface QuadrupedRobotProps {
  textures: StudioTexturePack;
  activeStop: number;
  hoveredStop: number | null;
  keysPressed: React.MutableRefObject<Record<string, boolean>>;
  reducedMotion: boolean;
  onSelectStop: (stopIdx: number) => void;
  onHoverStop: (stopIdx: number | null) => void;
}

interface LegJointRefs {
  hipGroup: THREE.Group | null;
  thighGroup: THREE.Group | null;
  kneeGroup: THREE.Group | null;
  footGroup: THREE.Group | null;
}

const HIP_MOUNT_OFFSETS: Array<{ name: string; pos: [number, number, number]; sideSign: number }> = [
  { name: 'FL', pos: [0.132, -0.015, 0.215], sideSign: -1 },
  { name: 'FR', pos: [-0.132, -0.015, 0.215], sideSign: 1 },
  { name: 'RL', pos: [0.132, -0.015, -0.215], sideSign: -1 },
  { name: 'RR', pos: [-0.132, -0.015, -0.215], sideSign: 1 }
];

export const QuadrupedRobot: React.FC<QuadrupedRobotProps> = ({
  hoveredStop,
  keysPressed,
  reducedMotion,
  onSelectStop,
  onHoverStop
}) => {
  const rootRef = useRef<THREE.Group | null>(null);
  const bodyRef = useRef<THREE.Group | null>(null);
  const lidarHeadRef = useRef<THREE.Group | null>(null);
  const scanFanMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const ledStripRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const frontOpticalRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const legRefs = useRef<[LegJointRefs, LegJointRefs, LegJointRefs, LegJointRefs]>([
    { hipGroup: null, thighGroup: null, kneeGroup: null, footGroup: null },
    { hipGroup: null, thighGroup: null, kneeGroup: null, footGroup: null },
    { hipGroup: null, thighGroup: null, kneeGroup: null, footGroup: null },
    { hipGroup: null, thighGroup: null, kneeGroup: null, footGroup: null }
  ]);

  const gaitRef = useRef(new RobotGaitSystem());
  const velRef = useRef({ fwd: 0, turn: 0 });
  const navStopPauseRef = useRef(0);
  const scanAccumRef = useRef(0);

  // Coiled umbilical power & telemetry cable geometry matching Reference Image 1
  const { powerCableGeo, dataCableGeo } = useMemo(() => {
    const pCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.03, 0.13, -0.02),
      new THREE.Vector3(0.06, 0.16, 0.06),
      new THREE.Vector3(0.035, 0.14, 0.14),
      new THREE.Vector3(0.02, 0.13, 0.2)
    ]);
    const dCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.15, -0.04),
      new THREE.Vector3(-0.045, 0.205, 0.07),
      new THREE.Vector3(-0.015, 0.195, 0.18),
      new THREE.Vector3(0.0, 0.17, 0.23)
    ]);
    return {
      powerCableGeo: new THREE.TubeGeometry(pCurve, 22, 0.0065, 8, false),
      dataCableGeo: new THREE.TubeGeometry(dCurve, 22, 0.004, 8, false)
    };
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.getElapsedTime();
    const snap = simulationManager.getSnapshot();
    const isManual = snap.controlMode === 'robot';

    let desiredFwd = 0;
    let desiredTurn = 0;
    let nextState = snap.robotState;
    let nextBattery = snap.robotBattery;
    let nextLowBattery = snap.robotLowBattery;
    let obstacleWarning: string | null = null;
    let waypointLabel = snap.robotWaypointLabel;
    let patrolActive = snap.robotPatrolActive;

    // 1. Battery simulation & low-battery safeguard
    const powerRate =
      nextState === 'Charging'
        ? -7.5
        : nextState === 'Powered Off'
        ? 0
        : nextState === 'Trotting'
        ? 1.55
        : nextState === 'Walking Forward' ||
          nextState === 'Walking Backward' ||
          nextState === 'Autonomous Patrol' ||
          nextState === 'Returning Home'
        ? 0.88
        : 0.18;

    if (nextState === 'Charging') {
      nextBattery = Math.min(100, nextBattery - powerRate * dt);
      if (nextBattery >= 99.5) {
        nextBattery = 100;
        nextLowBattery = false;
        nextState = 'Idle';
      }
    } else if (snap.controlMode === 'robot' || snap.demoStatus === 'running' || patrolActive) {
      nextBattery = Math.max(0, nextBattery - powerRate * dt);
      if (nextBattery <= 15 && !nextLowBattery && nextState !== 'Returning Home') {
        nextLowBattery = true;
        simulationManager.returnRobotHome(false);
        nextState = 'Returning Home';
        patrolActive = false;
        waypointLabel = 'Low Battery — Returning';
      }
    }

    // 2. State progression (Startup / Standing / Scanning)
    let poseProgress = 1;
    if (nextState === 'Starting Up' || nextState === 'Standing Up') {
      simulationManager.robotStartupTimer = Math.max(0, simulationManager.robotStartupTimer - dt);
      poseProgress = 1 - simulationManager.robotStartupTimer / (nextState === 'Starting Up' ? 1.6 : 0.8);
      if (simulationManager.robotStartupTimer <= 0) {
        nextState = 'Idle';
        universeAudio.playCue('robot');
      }
    } else if (nextState === 'Scanning') {
      simulationManager.robotScanTimer = Math.max(0, simulationManager.robotScanTimer - dt);
      if (simulationManager.robotScanTimer <= 0) {
        nextState = 'Idle';
      }
    }

    // 3. Movement command resolution (Manual vs Autonomous Patrol / Return Home)
    if (
      isManual &&
      nextState !== 'Powered Off' &&
      nextState !== 'Starting Up' &&
      nextState !== 'Standing Up' &&
      nextState !== 'Charging'
    ) {
      const k = keysPressed.current;
      const vj = simulationManager.virtualInput;
      const fwdIn =
        (k['w'] || k['arrowup'] ? 1 : 0) - (k['s'] || k['arrowdown'] ? 1 : 0) + vj.forward;
      const turnIn =
        (k['a'] || k['arrowleft'] ? 1 : 0) - (k['d'] || k['arrowright'] ? 1 : 0) + vj.turn;
      const isShift = Boolean(k['shift']) || simulationManager.robotTrotToggle;

      if (Math.abs(fwdIn) > 0.05 || Math.abs(turnIn) > 0.05) {
        // Auto-stand if user moves while sitting/lying
        if (simulationManager.robotDesiredSit || simulationManager.robotDesiredLie) {
          simulationManager.robotDesiredSit = false;
          simulationManager.robotDesiredLie = false;
        }
        simulationManager.robotPath = [];
        patrolActive = false;
        waypointLabel = null;

        const maxWalk = isShift ? 1.55 : 0.92;
        desiredFwd = THREE.MathUtils.clamp(fwdIn, -1, 1) * maxWalk;
        desiredTurn = THREE.MathUtils.clamp(turnIn, -1, 1) * (isShift ? 2.4 : 1.9);

        if (isShift && Math.abs(desiredFwd) > 0.2) nextState = 'Trotting';
        else if (desiredFwd > 0.05) nextState = 'Walking Forward';
        else if (desiredFwd < -0.05) nextState = 'Walking Backward';
        else if (desiredTurn > 0.05) nextState = 'Turning Left';
        else if (desiredTurn < -0.05) nextState = 'Turning Right';
      } else if (
        nextState === 'Walking Forward' ||
        nextState === 'Walking Backward' ||
        nextState === 'Turning Left' ||
        nextState === 'Turning Right' ||
        nextState === 'Trotting'
      ) {
        nextState = simulationManager.robotDesiredSit
          ? 'Sitting Down'
          : simulationManager.robotDesiredLie
          ? 'Lying Down'
          : 'Idle';
      }
    } else if (simulationManager.robotPath.length > 0 && nextState !== 'Scanning') {
      // Autonomous A* waypoint navigation
      if (navStopPauseRef.current > 0) {
        navStopPauseRef.current -= dt;
      } else {
        const target = simulationManager.robotPath[0];
        const dx = target.x - simulationManager.robotPos.x;
        const dz = target.z - simulationManager.robotPos.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.14) {
          simulationManager.robotPath.shift();
          if (simulationManager.robotPath.length === 0) {
            if (nextState === 'Returning Home') {
              if (nextLowBattery || nextBattery <= 18) {
                nextState = 'Charging';
                waypointLabel = 'Charging Dock';
                universeAudio.playChime(660);
              } else if (simulationManager.robotDesiredSit) {
                nextState = 'Sitting Down';
                waypointLabel = null;
              } else {
                nextState = 'Idle';
                waypointLabel = null;
              }
            } else if (patrolActive) {
              // Brief pause & room scan at reached waypoint before moving to next
              simulationManager.robotScanTimer = 1.6;
              simulationManager.robotPatrolIdx =
                (simulationManager.robotPatrolIdx + 1) % ROBOT_PATROL_WAYPOINTS.length;
              const nextWp = ROBOT_PATROL_WAYPOINTS[simulationManager.robotPatrolIdx];
              simulationManager.robotPath = simulationManager
                .getNavigation()
                .findPath(simulationManager.robotPos.x, simulationManager.robotPos.z, nextWp.x, nextWp.z);
              waypointLabel = nextWp.label;
              navStopPauseRef.current = 1.1;
            } else {
              nextState = 'Idle';
              waypointLabel = null;
            }
          }
        } else {
          const desiredHeading = Math.atan2(dx, dz);
          const yawDiff = Math.atan2(
            Math.sin(desiredHeading - simulationManager.robotYaw),
            Math.cos(desiredHeading - simulationManager.robotYaw)
          );
          desiredTurn = THREE.MathUtils.clamp(yawDiff * 2.5, -1.85, 1.85);
          desiredFwd = Math.abs(yawDiff) > 0.75 ? 0.25 : Math.min(0.86, dist * 1.45 + 0.35);
        }
      }
    } else if (
      nextState === 'Returning Home' &&
      Math.hypot(
        simulationManager.robotPos.x - ROBOT_HOME_POS.x,
        simulationManager.robotPos.z - ROBOT_HOME_POS.z
      ) < 0.25
    ) {
      nextState = nextLowBattery
        ? 'Charging'
        : simulationManager.robotDesiredSit
        ? 'Sitting Down'
        : 'Idle';
      waypointLabel = nextLowBattery ? 'Charging Dock' : null;
    }

    // Smooth acceleration & natural deceleration
    const accelLerp = Math.min(1, dt * 7.5);
    velRef.current.fwd = THREE.MathUtils.lerp(velRef.current.fwd, desiredFwd, accelLerp);
    velRef.current.turn = THREE.MathUtils.lerp(velRef.current.turn, desiredTurn, accelLerp);

    // Apply yaw and collision-checked floor translation
    simulationManager.robotYaw += velRef.current.turn * dt;
    const stepX = simulationManager.robotPos.x + Math.sin(simulationManager.robotYaw) * velRef.current.fwd * dt;
    const stepZ = simulationManager.robotPos.z + Math.cos(simulationManager.robotYaw) * velRef.current.fwd * dt;

    const resolved = CollisionManager.resolveRobotMove(
      simulationManager.robotPos.x,
      simulationManager.robotPos.z,
      stepX,
      stepZ,
      simulationManager.dronePos
    );
    simulationManager.robotPos.set(resolved.x, 0, resolved.z);
    if (resolved.collided && resolved.nearestObstacle) {
      obstacleWarning = `${resolved.nearestObstacle} nearby`;
    }

    // Real-time LiDAR raycast scan (~20Hz throttle when exploring or moving)
    scanAccumRef.current += dt;
    let minClearance = snap.robotMinClearance;
    if (snap.exploreRobotics || isManual || scanAccumRef.current > 0.09) {
      scanAccumRef.current = 0;
      const lidar = CollisionManager.castLidarRays(
        simulationManager.robotPos.x,
        simulationManager.robotPos.z,
        simulationManager.robotYaw,
        32,
        4.4
      );
      simulationManager.lidarHits = lidar.hits;
      minClearance = Number(lidar.minDistance.toFixed(2));
      if (!obstacleWarning && lidar.minDistance < 0.44 && lidar.closestLabel) {
        obstacleWarning = `${lidar.closestLabel} (${minClearance.toFixed(2)}m)`;
      }
    }

    // 4. Inverse Kinematics gait solve & procedural joint updates
    const frame = gaitRef.current.update(
      dt,
      elapsed,
      nextState,
      velRef.current.fwd,
      velRef.current.turn,
      poseProgress,
      reducedMotion,
      () => universeAudio.playFootstep(nextState === 'Trotting')
    );

    if (rootRef.current) {
      rootRef.current.position.copy(simulationManager.robotPos);
      rootRef.current.rotation.y = simulationManager.robotYaw;
    }

    if (bodyRef.current) {
      bodyRef.current.position.y = frame.bodyHeight + frame.bodyBob;
      bodyRef.current.rotation.set(frame.bodyPitch, 0, frame.bodyRoll);
    }

    if (lidarHeadRef.current) {
      lidarHeadRef.current.rotation.y = frame.lidarYaw;
    }

    if (scanFanMatRef.current) {
      scanFanMatRef.current.opacity =
        nextState === 'Scanning' ? 0.1 + Math.sin(elapsed * 5) * 0.03 : snap.exploreRobotics ? 0.05 : 0;
    }

    if (ledStripRef.current) {
      const col = nextLowBattery
        ? '#ef4444'
        : nextState === 'Charging'
        ? '#22c55e'
        : nextState === 'Scanning' || patrolActive
        ? '#00e5ff'
        : '#22c55e';
      ledStripRef.current.color.set(col);
      ledStripRef.current.emissive.set(col);
      ledStripRef.current.emissiveIntensity = frame.sensorIntensity;
    }

    if (frontOpticalRef.current) {
      frontOpticalRef.current.emissiveIntensity =
        nextState === 'Powered Off' ? 0.05 : 0.75 * frame.sensorIntensity;
    }

    // Apply exact hip abduction, thigh pitch, knee bend & rubber ankle alignment to each leg
    for (let i = 0; i < 4; i++) {
      const lj = legRefs.current[i];
      const pose = frame.legs[i];
      if (lj.hipGroup) lj.hipGroup.rotation.z = pose.hipAbduct;
      if (lj.thighGroup) lj.thighGroup.rotation.x = pose.hipPitch;
      if (lj.kneeGroup) lj.kneeGroup.rotation.x = pose.kneePitch;
      if (lj.footGroup) lj.footGroup.rotation.x = pose.footPitch;
    }

    const headingDeg = ((Math.round((simulationManager.robotYaw * 180) / Math.PI) % 360) + 360) % 360;
    simulationManager.patchSnapshot({
      robotState: nextState,
      robotBattery: Number(nextBattery.toFixed(1)),
      robotLowBattery: nextLowBattery,
      robotSpeed: Number(Math.abs(velRef.current.fwd).toFixed(2)),
      robotHeadingDeg: headingDeg,
      robotObstacleWarning: obstacleWarning,
      robotMinClearance: minClearance,
      robotWaypointLabel: waypointLabel,
      robotPatrolActive: patrolActive
    });
  });

  const isSelected = hoveredStop === 7;

  return (
    <group
      ref={rootRef}
      name="QuadrupedRobot"
      position={[ROBOT_HOME_POS.x, 0, ROBOT_HOME_POS.z]}
      rotation={[0, ROBOT_HOME_POS.yaw, 0]}
      scale={0.72}
      onClick={(e) => {
        e.stopPropagation();
        if (simulationManager.getSnapshot().controlMode === 'none') {
          simulationManager.setControlMode('robot');
        }
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverStop(7);
      }}
      onPointerOut={() => onHoverStop(null)}
    >
      {/* Articulated Torso Chassis */}
      <group ref={bodyRef} position={[0, 0.39, 0]}>
        {/* Main Chamfered Rectangular Shell — Glossy Obsidian Black Metallic Finish */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.145, 0.56]} />
          <meshPhysicalMaterial
            color="#0e1015"
            metalness={0.78}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.07}
          />
        </mesh>

        {/* Subtle Dorsal Top Plate Spine */}
        <mesh position={[0, 0.078, 0.01]} castShadow>
          <boxGeometry args={[0.175, 0.016, 0.48]} />
          <meshPhysicalMaterial
            color="#12151c"
            metalness={0.82}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.06}
          />
        </mesh>

        {/* Left & Right Gunmetal Chrome Battery Side Panels + Latch Pockets */}
        {[-0.123, 0.123].map((sx, idx) => (
          <group key={idx} position={[sx, -0.005, 0]}>
            <mesh>
              <boxGeometry args={[0.01, 0.105, 0.21]} />
              <meshStandardMaterial color="#3c434f" metalness={0.82} roughness={0.22} />
            </mesh>
            {[-0.048, 0.048].map((lz, li) => (
              <mesh key={li} position={[idx === 0 ? -0.006 : 0.006, 0, lz]}>
                <boxGeometry args={[0.004, 0.042, 0.046]} />
                <meshStandardMaterial color="#232831" metalness={0.75} roughness={0.28} />
              </mesh>
            ))}
            {/* Vertical Battery / State LED Status Column */}
            <mesh position={[idx === 0 ? -0.007 : 0.007, 0.002, 0]}>
              <boxGeometry args={[0.004, 0.062, 0.01]} />
              <meshStandardMaterial
                ref={idx === 1 ? ledStripRef : undefined}
                color="#22c55e"
                emissive="#22c55e"
                emissiveIntensity={1.1}
              />
            </mesh>
          </group>
        ))}

        {/* Front Recessed Stereo Camera Bumper & Lower Metallic Protection Skid */}
        <group position={[0, -0.015, 0.285]}>
          <mesh castShadow>
            <boxGeometry args={[0.205, 0.11, 0.042]} />
            <meshPhysicalMaterial
              color="#0e1015"
              metalness={0.78}
              roughness={0.14}
              clearcoat={1}
              clearcoatRoughness={0.07}
            />
          </mesh>
          <mesh position={[0, -0.072, -0.01]} castShadow>
            <boxGeometry args={[0.175, 0.055, 0.072]} />
            <meshStandardMaterial color="#18191d" metalness={0.52} roughness={0.45} />
          </mesh>
          {/* Dual Stereo Depth Sensors */}
          {[-0.044, 0.044].map((ex, ei) => (
            <mesh key={ei} position={[ex, 0.008, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.015, 0.016, 0.01, 14]} />
              <meshStandardMaterial
                ref={ei === 0 ? frontOpticalRef : undefined}
                color="#091521"
                emissive="#00e5ff"
                emissiveIntensity={0.85}
                metalness={0.9}
                roughness={0.12}
              />
            </mesh>
          ))}
        </group>

        {/* Belly Underbody Skid Frame */}
        <mesh position={[0, -0.082, 0]}>
          <boxGeometry args={[0.18, 0.022, 0.44]} />
          <meshStandardMaterial color="#1c1e24" metalness={0.65} roughness={0.38} />
        </mesh>

        {/* Top Payload Module 1: Rear Battery & Compute Pack matching Reference Image 1 */}
        <group position={[0, 0.114, -0.065]}>
          <mesh castShadow>
            <boxGeometry args={[0.145, 0.058, 0.195]} />
            <meshStandardMaterial color="#1c1e23" metalness={0.38} roughness={0.44} />
          </mesh>
          <mesh position={[0, 0.038, 0.01]} castShadow>
            <boxGeometry args={[0.115, 0.026, 0.125]} />
            <meshStandardMaterial color="#252830" roughness={0.52} metalness={0.25} />
          </mesh>
          <mesh position={[0.068, 0.012, 0.02]}>
            <boxGeometry args={[0.012, 0.014, 0.06]} />
            <meshStandardMaterial color="#38bdf8" emissive="#00e5ff" emissiveIntensity={0.6} />
          </mesh>
        </group>

        {/* Top Payload Module 2: Front-Top Articulated LiDAR + Gimbal Camera Head */}
        <group ref={lidarHeadRef} position={[0, 0.112, 0.195]}>
          <mesh castShadow>
            <boxGeometry args={[0.11, 0.035, 0.11]} />
            <meshStandardMaterial color="#1a1c21" metalness={0.65} roughness={0.32} />
          </mesh>
          {/* Rotating Pan Turret & Camera Module */}
          <mesh position={[0, 0.048, -0.01]} castShadow>
            <cylinderGeometry args={[0.032, 0.036, 0.056, 18]} />
            <meshStandardMaterial color="#14151a" metalness={0.78} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.06, 0.034]} castShadow>
            <boxGeometry args={[0.054, 0.038, 0.05]} />
            <meshStandardMaterial color="#22252c" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.06, 0.062]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.016, 0.008, 14]} />
            <meshPhysicalMaterial color="#0b1f2e" metalness={0.9} roughness={0.08} clearcoat={1} />
          </mesh>
          {/* Top Articulated Antenna / Optical Arm */}
          <mesh position={[0, 0.105, -0.012]} rotation={[-0.38, 0, 0]} castShadow>
            <boxGeometry args={[0.018, 0.082, 0.022]} />
            <meshStandardMaterial color="#1b1d22" metalness={0.55} roughness={0.4} />
          </mesh>
          {/* LiDAR Forward Scanning Fan (subtle during Scan / Explore Robotics) */}
          <mesh position={[0, 0.045, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.38, 0.9, 18, 1, true]} />
            <meshBasicMaterial
              ref={scanFanMatRef}
              color="#00e5ff"
              transparent
              opacity={0}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Flexible Connecting Telemetry & Power Cables */}
        <mesh geometry={powerCableGeo} castShadow>
          <meshStandardMaterial color="#141519" roughness={0.75} />
        </mesh>
        <mesh geometry={dataCableGeo}>
          <meshStandardMaterial color="#38bdf8" roughness={0.45} metalness={0.2} />
        </mesh>

        {/* === FOUR INDEPENDENTLY ARTICULATED ROBOTIC LEGS (Metallic Grey Shoulder -> Spotted Thigh -> Grey Knee -> Spotted Shin -> Rubber Footpad) === */}
        {HIP_MOUNT_OFFSETS.map((hip, idx) => (
          <group
            key={hip.name}
            ref={(el) => {
              legRefs.current[idx].hipGroup = el;
            }}
            position={hip.pos}
          >
            {/* Rounded Dark Chrome Shoulder Actuator Drum */}
            <mesh position={[hip.sideSign * -0.015, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.068, 0.068, 0.072, 20]} />
              <meshStandardMaterial color="#4a515d" metalness={0.86} roughness={0.2} />
            </mesh>
            <mesh position={[hip.sideSign * -0.03, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.042, 0.042, 0.085, 16]} />
              <meshStandardMaterial color="#2f3540" metalness={0.88} roughness={0.18} />
            </mesh>

            {/* Upper Thigh Pivot */}
            <group
              ref={(el) => {
                legRefs.current[idx].thighGroup = el;
              }}
              position={[hip.sideSign * -0.036, 0, 0]}
            >
              {/* Glossy Black Upper Leg Limb (length 0.245m downward) */}
              <mesh position={[0, -0.122, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.038, 0.028, 0.245, 14]} />
                <meshPhysicalMaterial
                  color="#0f1117"
                  metalness={0.78}
                  roughness={0.14}
                  clearcoat={1}
                  clearcoatRoughness={0.07}
                />
              </mesh>

              {/* Articulated Knee Joint at y = -0.245m */}
              <group
                ref={(el) => {
                  legRefs.current[idx].kneeGroup = el;
                }}
                position={[0, -0.245, 0]}
              >
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.03, 0.03, 0.048, 16]} />
                  <meshStandardMaterial color="#4a515d" metalness={0.86} roughness={0.2} />
                </mesh>

                {/* Glossy Black Lower Calf / Shin Strut (length 0.255m downward) */}
                <mesh position={[0, -0.127, 0]} castShadow receiveShadow>
                  <cylinderGeometry args={[0.026, 0.017, 0.255, 14]} />
                  <meshPhysicalMaterial
                    color="#0f1117"
                    metalness={0.78}
                    roughness={0.14}
                    clearcoat={1}
                    clearcoatRoughness={0.07}
                  />
                </mesh>

                {/* Ankle + Black Rubber Spherical-Bottom Footpad at y = -0.255m */}
                <group
                  ref={(el) => {
                    legRefs.current[idx].footGroup = el;
                  }}
                  position={[0, -0.255, 0]}
                >
                  <mesh position={[0, 0.01, 0]} castShadow>
                    <cylinderGeometry args={[0.022, 0.028, 0.028, 14]} />
                    <meshStandardMaterial color="#18191d" roughness={0.88} metalness={0.08} />
                  </mesh>
                  <mesh position={[0, -0.004, 0]}>
                    <sphereGeometry args={[0.024, 12, 10]} />
                    <meshStandardMaterial color="#15161a" roughness={0.92} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>
        ))}
      </group>

      {/* Subtle Hover Highlight Ring on Hardwood Floor */}
      {isSelected && (
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.36, 0.41, 32]} />
          <meshBasicMaterial color="#f47738" transparent opacity={0.65} />
        </mesh>
      )}
    </group>
  );
};
