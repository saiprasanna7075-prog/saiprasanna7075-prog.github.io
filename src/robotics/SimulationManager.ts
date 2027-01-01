import { useSyncExternalStore } from 'react';
import * as THREE from 'three';
import {
  CollisionManager,
  DRONE_HOME_POS,
  LidarHit,
  ROBOT_HOME_POS
} from './CollisionManager';
import { RobotStateName } from './RobotGaitSystem';
import { RobotNavigation, ROBOT_PATROL_WAYPOINTS } from './RobotNavigation';
import { AerialWaypoint, DRONE_INSPECTION_WAYPOINTS, DroneNavigation } from './DroneNavigation';

export type ActiveControlMode = 'none' | 'robot' | 'drone';

export type RobotCameraMode = 'isometric' | 'follow' | 'fpv' | 'top';
export type DroneCameraMode = 'isometric' | 'chase' | 'fpv' | 'top' | 'inspection';

export type DroneStateName =
  | 'Powered Off'
  | 'Powering On'
  | 'Takeoff'
  | 'Hovering'
  | 'Flying'
  | 'Autonomous Flight'
  | 'Observing Robot'
  | 'Returning Home'
  | 'Landing'
  | 'Charging';

export type DemoStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface JoystickInput {
  forward: number; // -1..1
  strafe: number; // -1..1 (used by drone lateral move)
  turn: number; // -1..1 (left positive)
  ascend: number; // -1..1 (drone vertical)
}

export interface SimulationSnapshot {
  controlMode: ActiveControlMode;
  exploreRobotics: boolean;
  pipOpen: boolean;
  pipExpanded: boolean;
  // Robot telemetry
  robotState: RobotStateName;
  robotBattery: number;
  robotLowBattery: boolean;
  robotSpeed: number;
  robotHeadingDeg: number;
  robotCamera: RobotCameraMode;
  robotObstacleWarning: string | null;
  robotMinClearance: number;
  robotWaypointLabel: string | null;
  robotPatrolActive: boolean;
  // Drone telemetry
  droneState: DroneStateName;
  droneBattery: number;
  droneLowBattery: boolean;
  droneAltitude: number;
  droneSpeed: number;
  droneHeadingDeg: number;
  droneRotorRpm: number;
  droneCamera: DroneCameraMode;
  droneObstacleWarning: string | null;
  droneWaypointLabel: string | null;
  droneAutoActive: boolean;
  // Coordinated demo
  demoStatus: DemoStatus;
  demoElapsed: number;
  demoStageLabel: string;
}

const DEFAULT_SNAPSHOT: SimulationSnapshot = {
  controlMode: 'none',
  exploreRobotics: false,
  pipOpen: false,
  pipExpanded: false,
  robotState: 'Idle',
  robotBattery: 94,
  robotLowBattery: false,
  robotSpeed: 0,
  robotHeadingDeg: Math.round((ROBOT_HOME_POS.yaw * 180) / Math.PI),
  robotCamera: 'follow',
  robotObstacleWarning: null,
  robotMinClearance: 1.24,
  robotWaypointLabel: null,
  robotPatrolActive: false,
  droneState: 'Hovering',
  droneBattery: 92,
  droneLowBattery: false,
  droneAltitude: 0,
  droneSpeed: 0,
  droneHeadingDeg: Math.round((DRONE_HOME_POS.yaw * 180) / Math.PI),
  droneRotorRpm: 0,
  droneCamera: 'chase',
  droneObstacleWarning: null,
  droneWaypointLabel: null,
  droneAutoActive: false,
  demoStatus: 'idle',
  demoElapsed: 0,
  demoStageLabel: 'Ready'
};

class SimulationManagerClass {
  private snap: SimulationSnapshot = { ...DEFAULT_SNAPSHOT };
  private listeners = new Set<() => void>();
  private nav = new RobotNavigation();

  // High-frequency mutable transforms & paths (updated at 60 FPS without triggering per-frame React re-renders)
  public robotPos = new THREE.Vector3(ROBOT_HOME_POS.x, 0, ROBOT_HOME_POS.z);
  public robotYaw = ROBOT_HOME_POS.yaw;
  public robotPath: Array<{ x: number; z: number }> = [];
  public robotPatrolIdx = 0;
  public robotDesiredSit = false;
  public robotDesiredLie = false;
  public robotStartupTimer = 0;
  public robotScanTimer = 0;
  public robotTrotToggle = false;

  public dronePos = new THREE.Vector3(DRONE_HOME_POS.x, DRONE_HOME_POS.y, DRONE_HOME_POS.z);
  public droneYaw = DRONE_HOME_POS.yaw;
  public droneTargetPos = new THREE.Vector3(DRONE_HOME_POS.x, DRONE_HOME_POS.y, DRONE_HOME_POS.z);
  public droneLookTarget = new THREE.Vector3(DRONE_HOME_POS.x, 0.22, DRONE_HOME_POS.z);
  public droneAutoIdx = 0;
  public droneHoverRequested = false;
  public droneBrakeTriggered = false;
  public droneScanPulse = 0;

  public lidarHits: LidarHit[] = [];
  public virtualInput: JoystickInput = { forward: 0, strafe: 0, turn: 0, ascend: 0 };

  private lastEmitTime = 0;

  public subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  public getSnapshot = (): SimulationSnapshot => this.snap;

  private emit(force = false): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!force && now - this.lastEmitTime < 90) return;
    this.lastEmitTime = now;
    this.snap = { ...this.snap };
    this.listeners.forEach((fn) => fn());
  }

  public patchSnapshot(partial: Partial<SimulationSnapshot>, force = false): void {
    this.snap = { ...this.snap, ...partial };
    this.emit(force);
  }

  public getNavigation(): RobotNavigation {
    return this.nav;
  }

  public setVirtualInput(partial: Partial<JoystickInput>): void {
    this.virtualInput = { ...this.virtualInput, ...partial };
  }

  public clearVirtualInput(): void {
    this.virtualInput = { forward: 0, strafe: 0, turn: 0, ascend: 0 };
  }

  public setControlMode(mode: ActiveControlMode): void {
    this.clearVirtualInput();
    if (mode !== 'none' && this.snap.demoStatus === 'running') {
      this.stopLiveDemo();
    }
    const nextPip = mode !== 'none' ? true : false;
    this.patchSnapshot(
      {
        controlMode: mode,
        pipOpen: nextPip,
        pipExpanded: false,
        robotCamera: mode === 'robot' ? 'follow' : this.snap.robotCamera,
        droneCamera: mode === 'drone' ? 'chase' : this.snap.droneCamera
      },
      true
    );
    if (mode === 'robot' && (this.snap.robotState === 'Powered Off' || this.snap.robotState === 'Charging')) {
      this.activateRobot();
    }
    if (mode === 'drone' && this.snap.droneState === 'Powered Off') {
      this.droneTakeoff();
    }
  }

  public setExploreRobotics(enabled: boolean): void {
    this.patchSnapshot({ exploreRobotics: enabled }, true);
  }

  public toggleExploreRobotics(): void {
    this.setExploreRobotics(!this.snap.exploreRobotics);
  }

  public togglePipOpen(): void {
    this.patchSnapshot({ pipOpen: !this.snap.pipOpen }, true);
  }

  public togglePipExpanded(): void {
    this.patchSnapshot({ pipExpanded: !this.snap.pipExpanded }, true);
  }

  public cycleRobotCamera(): void {
    const order: RobotCameraMode[] = ['follow', 'fpv', 'top', 'isometric'];
    const next = order[(order.indexOf(this.snap.robotCamera) + 1) % order.length];
    this.patchSnapshot({ robotCamera: next }, true);
  }

  public cycleDroneCamera(): void {
    const order: DroneCameraMode[] = ['chase', 'fpv', 'top', 'inspection', 'isometric'];
    const next = order[(order.indexOf(this.snap.droneCamera) + 1) % order.length];
    this.patchSnapshot({ droneCamera: next }, true);
  }

  public cycleActiveCamera(): void {
    if (this.snap.controlMode === 'drone') this.cycleDroneCamera();
    else this.cycleRobotCamera();
  }

  public activateRobot(): void {
    this.robotDesiredSit = false;
    this.robotDesiredLie = false;
    this.robotStartupTimer = 1.6;
    this.patchSnapshot({ robotState: 'Starting Up', robotPatrolActive: false }, true);
  }

  public triggerRobotScan(): void {
    this.robotDesiredSit = false;
    this.robotDesiredLie = false;
    this.robotPath = [];
    this.robotScanTimer = 3.2;
    this.patchSnapshot({ robotState: 'Scanning', robotPatrolActive: false }, true);
  }

  public toggleRobotSit(): void {
    this.robotPath = [];
    if (this.snap.robotState === 'Sitting Down' || this.snap.robotState === 'Lying Down') {
      this.robotDesiredSit = false;
      this.robotDesiredLie = false;
      this.robotStartupTimer = 0.8;
      this.patchSnapshot({ robotState: 'Standing Up', robotPatrolActive: false }, true);
    } else {
      this.robotDesiredSit = true;
      this.robotDesiredLie = false;
      this.patchSnapshot({ robotState: 'Sitting Down', robotPatrolActive: false }, true);
    }
  }

  public commandRobotWalkTo(x: number, z: number, label = 'Floor Target'): void {
    if (!CollisionManager.isFloorWalkable(x, z, 0.24, false)) {
      this.patchSnapshot({ robotObstacleWarning: 'Target blocked by furniture' }, true);
      return;
    }
    this.robotDesiredSit = false;
    this.robotDesiredLie = false;
    this.robotPath = this.nav.findPath(this.robotPos.x, this.robotPos.z, x, z);
    this.patchSnapshot(
      {
        robotState: 'Autonomous Patrol',
        robotWaypointLabel: label,
        robotObstacleWarning: null
      },
      true
    );
  }

  public startRobotPatrol(): void {
    this.robotDesiredSit = false;
    this.robotDesiredLie = false;
    this.robotPatrolIdx = 0;
    const wp = ROBOT_PATROL_WAYPOINTS[0];
    this.robotPath = this.nav.findPath(this.robotPos.x, this.robotPos.z, wp.x, wp.z);
    this.patchSnapshot(
      {
        robotState: 'Autonomous Patrol',
        robotPatrolActive: true,
        robotWaypointLabel: wp.label
      },
      true
    );
  }

  public stopRobotMovement(): void {
    this.clearVirtualInput();
    this.robotPath = [];
    this.robotScanTimer = 0;
    this.patchSnapshot(
      {
        robotState: 'Idle',
        robotPatrolActive: false,
        robotWaypointLabel: null,
        robotSpeed: 0
      },
      true
    );
  }

  public returnRobotHome(sitAfter = false): void {
    this.robotDesiredSit = sitAfter;
    this.robotDesiredLie = false;
    this.robotPath = this.nav.findPath(this.robotPos.x, this.robotPos.z, ROBOT_HOME_POS.x, ROBOT_HOME_POS.z);
    this.patchSnapshot(
      {
        robotState: 'Returning Home',
        robotPatrolActive: false,
        robotWaypointLabel: 'Resting Home'
      },
      true
    );
  }

  public rechargeRobotBattery(): void {
    this.patchSnapshot(
      {
        robotBattery: 100,
        robotLowBattery: false,
        robotObstacleWarning: null,
        robotState: 'Idle'
      },
      true
    );
  }

  public droneTakeoff(): void {
    this.droneHoverRequested = true;
    this.droneTargetPos.set(this.dronePos.x, 0.96, this.dronePos.z);
    this.patchSnapshot(
      {
        droneState: 'Takeoff',
        droneAutoActive: false,
        droneWaypointLabel: 'Hovering above pad'
      },
      true
    );
  }

  public droneLand(): void {
    this.droneHoverRequested = false;
    this.droneTargetPos.set(DRONE_HOME_POS.x, DRONE_HOME_POS.y, DRONE_HOME_POS.z);
    this.patchSnapshot(
      {
        droneState: 'Returning Home',
        droneAutoActive: false,
        droneWaypointLabel: 'Landing Pad'
      },
      true
    );
  }

  public toggleDroneTakeoffOrLand(): void {
    if (this.dronePos.y <= DRONE_HOME_POS.y + 0.14 && this.snap.droneState !== 'Takeoff') {
      this.droneTakeoff();
    } else {
      this.droneLand();
    }
  }

  public startDroneAutonomousFlight(): void {
    this.droneAutoIdx = 0;
    const wp = DRONE_INSPECTION_WAYPOINTS[0];
    this.droneTargetPos.set(wp.x, wp.y, wp.z);
    this.droneLookTarget.set(...wp.lookTarget);
    this.patchSnapshot(
      {
        droneState: 'Autonomous Flight',
        droneAutoActive: true,
        droneWaypointLabel: wp.label
      },
      true
    );
  }

  public observeRobotFromDrone(): void {
    const wp: AerialWaypoint = DroneNavigation.computeRobotObservationPoint(this.robotPos);
    this.droneTargetPos.set(wp.x, wp.y, wp.z);
    this.droneLookTarget.set(...wp.lookTarget);
    this.patchSnapshot(
      {
        droneState: 'Observing Robot',
        droneAutoActive: false,
        droneWaypointLabel: wp.label
      },
      true
    );
  }

  public brakeAndHoverDrone(): void {
    this.clearVirtualInput();
    this.droneBrakeTriggered = true;
    this.droneTargetPos.copy(this.dronePos);
    this.patchSnapshot(
      {
        droneState: this.dronePos.y > DRONE_HOME_POS.y + 0.15 ? 'Hovering' : 'Powered Off',
        droneAutoActive: false,
        droneSpeed: 0
      },
      true
    );
  }

  public rechargeDroneBattery(): void {
    this.patchSnapshot(
      {
        droneBattery: 100,
        droneLowBattery: false,
        droneObstacleWarning: null
      },
      true
    );
  }

  public returnBothHome(): void {
    this.stopLiveDemo();
    this.returnRobotHome(false);
    this.droneLand();
  }

  public startLiveDemo(): void {
    this.clearVirtualInput();
    this.rechargeRobotBattery();
    this.rechargeDroneBattery();
    this.robotPos.set(ROBOT_HOME_POS.x, 0, ROBOT_HOME_POS.z);
    this.robotYaw = ROBOT_HOME_POS.yaw;
    this.robotPath = [];
    this.dronePos.set(DRONE_HOME_POS.x, DRONE_HOME_POS.y, DRONE_HOME_POS.z);
    this.droneYaw = DRONE_HOME_POS.yaw;
    this.droneScanPulse = 0;

    this.patchSnapshot(
      {
        controlMode: 'none',
        exploreRobotics: true,
        pipOpen: true,
        demoStatus: 'running',
        demoElapsed: 0,
        demoStageLabel: '00–04s · Robot initializing & standing',
        robotState: 'Starting Up',
        droneState: 'Powered Off'
      },
      true
    );
  }

  public pauseLiveDemo(): void {
    if (this.snap.demoStatus === 'running') {
      this.patchSnapshot({ demoStatus: 'paused' }, true);
    } else if (this.snap.demoStatus === 'paused') {
      this.patchSnapshot({ demoStatus: 'running' }, true);
    }
  }

  public stopLiveDemo(): void {
    if (this.snap.demoStatus !== 'idle') {
      this.patchSnapshot(
        {
          demoStatus: 'idle',
          demoStageLabel: 'Stopped'
        },
        true
      );
    }
  }

  public resetRoom(): void {
    this.clearVirtualInput();
    this.stopLiveDemo();
    this.robotPos.set(ROBOT_HOME_POS.x, 0, ROBOT_HOME_POS.z);
    this.robotYaw = ROBOT_HOME_POS.yaw;
    this.robotPath = [];
    this.robotDesiredSit = false;
    this.robotDesiredLie = false;
    this.robotStartupTimer = 0;
    this.robotScanTimer = 0;

    this.dronePos.set(DRONE_HOME_POS.x, DRONE_HOME_POS.y, DRONE_HOME_POS.z);
    this.droneYaw = DRONE_HOME_POS.yaw;
    this.droneTargetPos.set(DRONE_HOME_POS.x, DRONE_HOME_POS.y, DRONE_HOME_POS.z);
    this.droneHoverRequested = false;

    this.patchSnapshot(
      {
        ...DEFAULT_SNAPSHOT,
        exploreRobotics: false,
        pipOpen: false,
        pipExpanded: false
      },
      true
    );
  }
}

export const simulationManager = new SimulationManagerClass();

export function useSimulationSnapshot(): SimulationSnapshot {
  return useSyncExternalStore(
    simulationManager.subscribe,
    simulationManager.getSnapshot,
    simulationManager.getSnapshot
  );
}
