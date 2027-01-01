import { DRONE_INSPECTION_WAYPOINTS } from './DroneNavigation';
import { ROBOT_PATROL_WAYPOINTS } from './RobotNavigation';
import { simulationManager } from './SimulationManager';

/**
 * Coordinates the 55-second synchronized Robot Dog + Flying Drone showcase inside the room.
 * Triggers high-level waypoint/mode changes cleanly so actual IK walking and flight controllers drive kinematics.
 */
export class LiveDemoController {
  private lastStageTriggered = -1;

  public reset(): void {
    this.lastStageTriggered = -1;
  }

  public update(dt: number): void {
    const snap = simulationManager.getSnapshot();
    if (snap.demoStatus !== 'running') {
      if (snap.demoStatus === 'idle') this.lastStageTriggered = -1;
      return;
    }

    const nextElapsed = snap.demoElapsed + dt;
    let stage = 0;
    let label = snap.demoStageLabel;

    if (nextElapsed < 4) {
      stage = 1;
      label = '00–04s · Robot powers on & stands';
      if (this.lastStageTriggered < 1) {
        this.lastStageTriggered = 1;
        simulationManager.activateRobot();
      }
    } else if (nextElapsed < 8) {
      stage = 2;
      label = '04–08s · LiDAR room obstacle scan';
      if (this.lastStageTriggered < 2) {
        this.lastStageTriggered = 2;
        simulationManager.triggerRobotScan();
      }
    } else if (nextElapsed < 14) {
      stage = 3;
      label = '08–14s · Robot navigates to workstation';
      if (this.lastStageTriggered < 3) {
        this.lastStageTriggered = 3;
        const ws = ROBOT_PATROL_WAYPOINTS[0];
        simulationManager.commandRobotWalkTo(ws.x, ws.z, ws.label);
      }
    } else if (nextElapsed < 19) {
      stage = 4;
      label = '14–19s · Drone motors arm & lift off';
      if (this.lastStageTriggered < 4) {
        this.lastStageTriggered = 4;
        simulationManager.droneTakeoff();
      }
    } else if (nextElapsed < 27) {
      stage = 5;
      label = '19–27s · Aerial inspection flight';
      if (this.lastStageTriggered < 5) {
        this.lastStageTriggered = 5;
        const wp = DRONE_INSPECTION_WAYPOINTS[0];
        simulationManager.droneTargetPos.set(wp.x, wp.y, wp.z);
        simulationManager.droneLookTarget.set(...wp.lookTarget);
        simulationManager.patchSnapshot(
          { droneState: 'Autonomous Flight', droneAutoActive: true, droneWaypointLabel: wp.label },
          true
        );
      }
    } else if (nextElapsed < 34) {
      stage = 6;
      label = '27–34s · Robot navigates toward campus';
      if (this.lastStageTriggered < 6) {
        this.lastStageTriggered = 6;
        const campusWp = ROBOT_PATROL_WAYPOINTS[3];
        simulationManager.commandRobotWalkTo(campusWp.x, campusWp.z, campusWp.label);
      }
    } else if (nextElapsed < 41) {
      stage = 7;
      label = '34–41s · Drone observes robot from above';
      if (this.lastStageTriggered < 7) {
        this.lastStageTriggered = 7;
        simulationManager.observeRobotFromDrone();
      }
    } else if (nextElapsed < 48) {
      stage = 8;
      label = '41–48s · Drone returns & lands on pad';
      if (this.lastStageTriggered < 8) {
        this.lastStageTriggered = 8;
        simulationManager.droneLand();
      }
    } else if (nextElapsed < 55) {
      stage = 9;
      label = '48–55s · Robot returns home & sits';
      if (this.lastStageTriggered < 9) {
        this.lastStageTriggered = 9;
        simulationManager.returnRobotHome(true);
      }
    } else {
      simulationManager.patchSnapshot(
        {
          demoStatus: 'completed',
          demoElapsed: 55,
          demoStageLabel: '55s · Live demonstration completed'
        },
        true
      );
      return;
    }

    simulationManager.patchSnapshot({
      demoElapsed: nextElapsed,
      demoStageLabel: label
    });
    void stage;
  }
}

export const liveDemoController = new LiveDemoController();
