import * as THREE from 'three';
import { DRONE_HOME_POS } from './CollisionManager';

export interface AerialWaypoint {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  lookTarget: [number, number, number];
}

export const DRONE_INSPECTION_WAYPOINTS: AerialWaypoint[] = [
  {
    id: 'macbook',
    label: 'MacBook Pro (Audit)',
    x: -1.18,
    y: 1.88,
    z: 0.25,
    lookTarget: [-2.18, 1.38, 0.12]
  },
  {
    id: 'monitor',
    label: 'NeuroML Studio Display',
    x: -1.25,
    y: 2.02,
    z: -0.72,
    lookTarget: [-2.35, 1.54, -0.68]
  },
  {
    id: 'window',
    label: 'Coimbatore Window',
    x: -1.55,
    y: 2.25,
    z: -0.05,
    lookTarget: [-3.05, 2.15, -0.04]
  },
  {
    id: 'cnc',
    label: 'CNC Mill Workstation',
    x: 1.48,
    y: 1.98,
    z: -1.35,
    lookTarget: [1.9, 1.15, -2.42]
  },
  {
    id: 'carebuddy',
    label: 'CareBuddy Shelf',
    x: 1.25,
    y: 2.38,
    z: -1.58,
    lookTarget: [1.62, 2.02, -2.72]
  },
  {
    id: 'campus',
    label: 'Hostel Campus Table',
    x: 1.22,
    y: 1.95,
    z: 1.48,
    lookTarget: [1.52, 0.92, 1.48]
  },
  {
    id: 'home-hover',
    label: 'Landing Pad Hover',
    x: DRONE_HOME_POS.x,
    y: 1.05,
    z: DRONE_HOME_POS.z,
    lookTarget: [DRONE_HOME_POS.x, 0.05, DRONE_HOME_POS.z]
  }
];

export class DroneNavigation {
  public static getWaypointById(id: string): AerialWaypoint | undefined {
    return DRONE_INSPECTION_WAYPOINTS.find((w) => w.id === id);
  }

  public static computeRobotObservationPoint(robotPos: THREE.Vector3): AerialWaypoint {
    return {
      id: 'observe-robot',
      label: 'Observing Quadruped Robot',
      x: THREE.MathUtils.clamp(robotPos.x + 0.55, -2.2, 2.2),
      y: 1.45,
      z: THREE.MathUtils.clamp(robotPos.z + 0.68, -2.1, 2.2),
      lookTarget: [robotPos.x, 0.36, robotPos.z]
    };
  }
}
