import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CollisionManager } from '../../../robotics/CollisionManager';
import { simulationManager, useSimulationSnapshot } from '../../../robotics/SimulationManager';

/**
 * Educational simulated LiDAR raycast, occupancy grid, planned A* path,
 * and click-to-navigate floor target visualizer ("Explore Robotics" mode).
 */
export const RobotSensorSystem: React.FC = () => {
  const snap = useSimulationSnapshot();
  const rayGeomRef = useRef<THREE.BufferGeometry | null>(null);
  const hitPointsGeomRef = useRef<THREE.BufferGeometry | null>(null);
  const pathGroupRef = useRef<THREE.Group | null>(null);

  // Precompute walkable floor occupancy cells once from room geometry
  const blockedCells = useMemo(() => {
    const grid = simulationManager.getNavigation().getOccupancyGrid();
    const cells: Array<[number, number]> = [];
    for (const row of grid) {
      for (const cell of row) {
        if (!cell.walkable) cells.push([cell.x, cell.z]);
      }
    }
    return cells;
  }, []);

  // Reusable ray & point buffers (32 rays = 64 vertices for LineSegments, 32 points)
  const { rayPositions, hitPositions } = useMemo(
    () => ({
      rayPositions: new Float32Array(32 * 2 * 3),
      hitPositions: new Float32Array(32 * 3)
    }),
    []
  );

  useFrame(() => {
    if (!snap.exploreRobotics) return;
    const hits = simulationManager.lidarHits;
    const ox = simulationManager.robotPos.x;
    const oz = simulationManager.robotPos.z;
    const sensorY = 0.45;

    for (let i = 0; i < Math.min(32, hits.length); i++) {
      const h = hits[i];
      const base = i * 6;
      rayPositions[base] = ox;
      rayPositions[base + 1] = sensorY;
      rayPositions[base + 2] = oz;
      rayPositions[base + 3] = h.hitX;
      rayPositions[base + 4] = 0.16;
      rayPositions[base + 5] = h.hitZ;

      const pBase = i * 3;
      hitPositions[pBase] = h.hitX;
      hitPositions[pBase + 1] = 0.16;
      hitPositions[pBase + 2] = h.hitZ;
    }

    if (rayGeomRef.current) {
      rayGeomRef.current.attributes.position.needsUpdate = true;
    }
    if (hitPointsGeomRef.current) {
      hitPointsGeomRef.current.attributes.position.needsUpdate = true;
    }
  });

  const canClickFloor = snap.exploreRobotics || snap.controlMode === 'robot';

  return (
    <group name="RobotSensorVisualization">
      {/* Clickable Transparent Floor Catcher for Click-to-Navigate */}
      {canClickFloor && (
        <mesh
          position={[0, 0.008, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            const pt = e.point;
            if (CollisionManager.isFloorWalkable(pt.x, pt.z, 0.25, false)) {
              simulationManager.commandRobotWalkTo(
                Number(pt.x.toFixed(2)),
                Number(pt.z.toFixed(2)),
                `Floor (${pt.x.toFixed(1)}, ${pt.z.toFixed(1)})`
              );
            }
          }}
        >
          <planeGeometry args={[5.9, 5.9]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {snap.exploreRobotics && (
        <group>
          {/* Simulated Occupancy Grid Obstacle Footprints */}
          {blockedCells.map(([cx, cz], idx) => (
            <mesh key={idx} position={[cx, 0.015, cz]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.14, 0.14]} />
              <meshBasicMaterial color="#ef4444" transparent opacity={0.075} />
            </mesh>
          ))}

          {/* 32 Simulated LiDAR Rays */}
          <lineSegments frustumCulled={false}>
            <bufferGeometry ref={rayGeomRef}>
              <bufferAttribute
                attach="attributes-position"
                args={[rayPositions, 3]}
              />
            </bufferGeometry>
            <lineBasicMaterial color="#00e5ff" transparent opacity={0.42} />
          </lineSegments>

          {/* Obstacle Raycast Detection Points */}
          <points frustumCulled={false}>
            <bufferGeometry ref={hitPointsGeomRef}>
              <bufferAttribute
                attach="attributes-position"
                args={[hitPositions, 3]}
              />
            </bufferGeometry>
            <pointsMaterial color="#22c55e" size={0.075} sizeAttenuation transparent opacity={0.9} />
          </points>

          {/* Active Planned A* Navigation Dotted Path */}
          <group ref={pathGroupRef}>
            {simulationManager.robotPath.map((wp, wi) => (
              <mesh key={wi} position={[wp.x, 0.032, wp.z]}>
                <sphereGeometry args={[wi === simulationManager.robotPath.length - 1 ? 0.052 : 0.03, 10, 10]} />
                <meshBasicMaterial
                  color={wi === simulationManager.robotPath.length - 1 ? '#f47738' : '#00e5ff'}
                  transparent
                  opacity={0.85}
                />
              </mesh>
            ))}
          </group>
        </group>
      )}
    </group>
  );
};
