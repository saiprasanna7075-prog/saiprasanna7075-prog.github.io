import * as THREE from 'three';

export interface ObstacleBox {
  id: string;
  label: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  floorBlocking: boolean;
}

export interface LidarHit {
  angle: number;
  distance: number;
  hitX: number;
  hitZ: number;
  obstacleId: string | null;
}

// Exact room boundaries & furniture footprint coordinates inside Sai's Invention Studio
export const ROOM_FLOOR_MIN = -2.92;
export const ROOM_FLOOR_MAX = 2.92;
export const ROOM_CEILING_MAX = 3.05;

export const ROBOT_HOME_POS = { x: -0.05, z: 1.96, yaw: -1.12 };
export const DRONE_HOME_POS = { x: -1.45, y: 0.19, z: 1.85, yaw: 0.42 };

export const ROOM_OBSTACLES: ObstacleBox[] = [
  {
    id: 'left-workstation',
    label: 'Workstation & Chair',
    minX: -3.05,
    maxX: -1.18,
    minY: 0,
    maxY: 1.65,
    minZ: -1.35,
    maxZ: 1.25,
    floorBlocking: true
  },
  {
    id: 'corner-floor-lamp',
    label: 'Corner Floor Lamp',
    minX: -2.85,
    maxX: -2.08,
    minY: 0,
    maxY: 2.35,
    minZ: -2.85,
    maxZ: -2.05,
    floorBlocking: true
  },
  {
    id: 'window-planter-sw',
    label: 'Fiddle Fig Planter',
    minX: -3.02,
    maxX: -2.35,
    minY: 0,
    maxY: 1.2,
    minZ: 1.32,
    maxZ: 1.98,
    floorBlocking: true
  },
  {
    id: 'lamp-planter-ne',
    label: 'Monstera Planter',
    minX: -1.95,
    maxX: -1.28,
    minY: 0,
    maxY: 1.15,
    minZ: -2.98,
    maxZ: -2.28,
    floorBlocking: true
  },
  {
    id: 'right-workbench-cnc',
    label: 'CNC & Tool Bench',
    minX: -0.45,
    maxX: 2.95,
    minY: 0,
    maxY: 1.78,
    minZ: -3.05,
    maxZ: -1.78,
    floorBlocking: true
  },
  {
    id: 'right-shelves',
    label: 'Right Wall Shelves',
    minX: 0.2,
    maxX: 2.95,
    minY: 1.82,
    maxY: 2.85,
    minZ: -3.05,
    maxZ: -2.32,
    floorBlocking: false
  },
  {
    id: 'hostel-campus-table',
    label: 'Hostel Campus Table',
    minX: 0.52,
    maxX: 2.52,
    minY: 0,
    maxY: 1.22,
    minZ: 0.65,
    maxZ: 2.32,
    floorBlocking: true
  },
  {
    id: 'drone-pad-perimeter',
    label: 'Drone Landing Pad',
    minX: -2.18,
    maxX: -0.72,
    minY: 0,
    maxY: 0.08,
    minZ: 1.12,
    maxZ: 2.58,
    floorBlocking: false
  }
];

export class CollisionManager {
  /**
   * Returns true if 2D floor circle at (x, z) with given radius is inside walls and clear of furniture.
   */
  public static isFloorWalkable(
    x: number,
    z: number,
    radius = 0.28,
    avoidDronePad = false
  ): boolean {
    if (
      x < ROOM_FLOOR_MIN + radius ||
      x > ROOM_FLOOR_MAX - radius ||
      z < ROOM_FLOOR_MIN + radius ||
      z > ROOM_FLOOR_MAX - radius
    ) {
      return false;
    }

    for (const box of ROOM_OBSTACLES) {
      if (!box.floorBlocking && !(avoidDronePad && box.id === 'drone-pad-perimeter')) continue;
      if (
        x >= box.minX - radius &&
        x <= box.maxX + radius &&
        z >= box.minZ - radius &&
        z <= box.maxZ + radius
      ) {
        return false;
      }
    }
    return true;
  }

  /**
   * Resolves desired robot (nx, nz) from previous valid (px, pz), preventing wall/furniture penetration
   * and maintaining safe separation from low-flying drone.
   */
  public static resolveRobotMove(
    px: number,
    pz: number,
    nx: number,
    nz: number,
    dronePos?: THREE.Vector3,
    radius = 0.27
  ): { x: number; z: number; collided: boolean; nearestObstacle: string | null } {
    let rx = THREE.MathUtils.clamp(nx, ROOM_FLOOR_MIN + radius, ROOM_FLOOR_MAX - radius);
    let rz = THREE.MathUtils.clamp(nz, ROOM_FLOOR_MIN + radius, ROOM_FLOOR_MAX - radius);
    let collided = rx !== nx || rz !== nz;
    let nearestObstacle: string | null = collided ? 'Room Wall' : null;

    if (!this.isFloorWalkable(rx, rz, radius, false)) {
      collided = true;
      // Find blocking obstacle label
      for (const box of ROOM_OBSTACLES) {
        if (!box.floorBlocking) continue;
        if (
          rx >= box.minX - radius &&
          rx <= box.maxX + radius &&
          rz >= box.minZ - radius &&
          rz <= box.maxZ + radius
        ) {
          nearestObstacle = box.label;
          break;
        }
      }
      // Slide cleanly along X or Z when only one axis is unobstructed
      if (this.isFloorWalkable(rx, pz, radius, false)) {
        rz = pz;
      } else if (this.isFloorWalkable(px, rz, radius, false)) {
        rx = px;
      } else {
        rx = px;
        rz = pz;
      }
    }

    // Dynamic drone separation when drone is hovering low (< 0.65m)
    if (dronePos && dronePos.y < 0.68) {
      const dx = rx - dronePos.x;
      const dz = rz - dronePos.z;
      const dist = Math.hypot(dx, dz);
      const minSep = 0.62;
      if (dist < minSep && dist > 0.001) {
        const push = (minSep - dist) / dist;
        const candX = rx + dx * push;
        const candZ = rz + dz * push;
        if (this.isFloorWalkable(candX, candZ, radius, false)) {
          rx = candX;
          rz = candZ;
        }
        collided = true;
        nearestObstacle = 'AgriShield Drone';
      }
    }

    return { x: rx, z: rz, collided, nearestObstacle };
  }

  /**
   * Resolves 3D drone coordinates against walls, ceiling, furniture, shelves, and robot dog.
   */
  public static resolveFlightPosition(
    px: number,
    py: number,
    pz: number,
    nx: number,
    ny: number,
    nz: number,
    robotPos?: THREE.Vector3,
    minGroundY = 0.22
  ): { x: number; y: number; z: number; collided: boolean; warning: string | null } {
    const r = 0.34;
    let fx = THREE.MathUtils.clamp(nx, -2.72, 2.72);
    let fy = THREE.MathUtils.clamp(ny, minGroundY, ROOM_CEILING_MAX);
    let fz = THREE.MathUtils.clamp(nz, -2.72, 2.72);
    let collided = fx !== nx || fy !== ny || fz !== nz;
    let warning: string | null = collided ? 'Room Boundary' : null;

    for (const box of ROOM_OBSTACLES) {
      if (box.id === 'drone-pad-perimeter') continue;
      if (
        fx >= box.minX - r &&
        fx <= box.maxX + r &&
        fz >= box.minZ - r &&
        fz <= box.maxZ + r &&
        fy >= box.minY - 0.14 &&
        fy <= box.maxY + 0.22
      ) {
        collided = true;
        warning = box.label;
        // Prefer pushing upward above furniture if close to top surface
        if (py >= box.maxY + 0.18) {
          fy = Math.max(fy, box.maxY + 0.24);
        } else {
          fx = px;
          fz = pz;
        }
      }
    }

    // Dynamic vertical & lateral clearance around quadruped robot dog
    if (robotPos) {
      const dx = fx - robotPos.x;
      const dz = fz - robotPos.z;
      const distXZ = Math.hypot(dx, dz);
      if (distXZ < 0.68 && fy < 0.88) {
        collided = true;
        warning = 'Quadruped Robot';
        fy = Math.max(fy, 0.9);
      }
    }

    return { x: fx, y: fy, z: fz, collided, warning };
  }

  /**
   * Casts planar 2D LiDAR rays from robot sensor mast against actual room walls and furniture AABBs.
   */
  public static castLidarRays(
    originX: number,
    originZ: number,
    robotYaw: number,
    rayCount = 32,
    maxRange = 4.6
  ): { hits: LidarHit[]; minDistance: number; closestLabel: string | null } {
    const hits: LidarHit[] = [];
    let minDistance = maxRange;
    let closestLabel: string | null = null;

    for (let i = 0; i < rayCount; i++) {
      const relAngle = (i / rayCount) * Math.PI * 2;
      const worldAngle = robotYaw + relAngle;
      const dx = Math.sin(worldAngle);
      const dz = Math.cos(worldAngle);

      let bestT = maxRange;
      let hitLabel: string | null = null;

      // Intersect outer walls [-3.05, 3.05]
      const wallMin = -3.05;
      const wallMax = 3.05;
      if (Math.abs(dx) > 1e-5) {
        const tx = (dx > 0 ? wallMax - originX : wallMin - originX) / dx;
        if (tx > 0.05 && tx < bestT) {
          bestT = tx;
          hitLabel = 'Wall';
        }
      }
      if (Math.abs(dz) > 1e-5) {
        const tz = (dz > 0 ? wallMax - originZ : wallMin - originZ) / dz;
        if (tz > 0.05 && tz < bestT) {
          bestT = tz;
          hitLabel = 'Wall';
        }
      }

      // Slab test against each furniture obstacle at sensor height (~0.45m)
      for (const box of ROOM_OBSTACLES) {
        if (!box.floorBlocking) continue;
        const tHit = this.rayAABB2D(originX, originZ, dx, dz, box.minX, box.maxX, box.minZ, box.maxZ);
        if (tHit !== null && tHit > 0.05 && tHit < bestT) {
          bestT = tHit;
          hitLabel = box.label;
        }
      }

      if (bestT < minDistance) {
        minDistance = bestT;
        closestLabel = hitLabel;
      }

      hits.push({
        angle: worldAngle,
        distance: bestT,
        hitX: originX + dx * bestT,
        hitZ: originZ + dz * bestT,
        obstacleId: hitLabel
      });
    }

    return { hits, minDistance, closestLabel };
  }

  private static rayAABB2D(
    ox: number,
    oz: number,
    dx: number,
    dz: number,
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number
  ): number | null {
    let tmin = 0;
    let tmax = 100;

    if (Math.abs(dx) < 1e-6) {
      if (ox < minX || ox > maxX) return null;
    } else {
      const invD = 1 / dx;
      let t1 = (minX - ox) * invD;
      let t2 = (maxX - ox) * invD;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }

    if (Math.abs(dz) < 1e-6) {
      if (oz < minZ || oz > maxZ) return null;
    } else {
      const invD = 1 / dz;
      let t1 = (minZ - oz) * invD;
      let t2 = (maxZ - oz) * invD;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }

    return tmin;
  }
}
