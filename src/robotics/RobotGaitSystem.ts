import * as THREE from 'three';

export type RobotStateName =
  | 'Powered Off'
  | 'Starting Up'
  | 'Standing Up'
  | 'Idle'
  | 'Walking Forward'
  | 'Walking Backward'
  | 'Turning Left'
  | 'Turning Right'
  | 'Trotting'
  | 'Sitting Down'
  | 'Lying Down'
  | 'Scanning'
  | 'Autonomous Patrol'
  | 'Returning Home'
  | 'Charging';

export interface LegPose {
  hipAbduct: number; // roll abduction around Z
  hipPitch: number; // thigh swing around X
  kneePitch: number; // knee bend around X
  footPitch: number; // ankle counter-rotation to keep rubber pad flat
}

export interface RobotKinematicFrame {
  bodyHeight: number;
  bodyPitch: number;
  bodyRoll: number;
  bodyBob: number;
  lidarYaw: number;
  sensorIntensity: number;
  legs: [LegPose, LegPose, LegPose, LegPose]; // FL, FR, RL, RR
}

const UPPER_LEN = 0.245;
const LOWER_LEN = 0.255;

/**
 * Analytical 2-DOF Inverse Kinematics for one quadruped leg in its hip-local plane (dx forward/back, dy downward height).
 */
export function solveLegIK(dx: number, dy: number): LegPose {
  const clampedDist = THREE.MathUtils.clamp(Math.hypot(dx, dy), 0.12, UPPER_LEN + LOWER_LEN - 0.012);
  const cosKnee = THREE.MathUtils.clamp(
    (UPPER_LEN * UPPER_LEN + LOWER_LEN * LOWER_LEN - clampedDist * clampedDist) /
      (2 * UPPER_LEN * LOWER_LEN),
    -0.96,
    0.96
  );
  // Spot-like backward-bending elbow/knee kinematics (apex bends backward)
  const internalKnee = Math.acos(cosKnee);
  const kneeBend = Math.PI - internalKnee;

  const alpha = Math.atan2(dx, dy);
  const cosBeta = THREE.MathUtils.clamp(
    (UPPER_LEN * UPPER_LEN + clampedDist * clampedDist - LOWER_LEN * LOWER_LEN) /
      (2 * UPPER_LEN * clampedDist),
    -0.99,
    0.99
  );
  const beta = Math.acos(cosBeta);

  // Positive hipPitch swings thigh forward-downward, negative kneePitch flexes lower shin backward
  const hipPitch = alpha + beta * 0.92;
  const kneePitch = -kneeBend * 0.92;
  const footPitch = -(hipPitch + kneePitch);

  return {
    hipAbduct: 0,
    hipPitch,
    kneePitch,
    footPitch
  };
}

export class RobotGaitSystem {
  private gaitPhase = 0;
  private prevFootAir: [boolean, boolean, boolean, boolean] = [false, false, false, false];
  private smoothedHeight = 0.39;
  private smoothedPitch = 0;
  private smoothedRoll = 0;
  private smoothedLegs: [LegPose, LegPose, LegPose, LegPose] = [
    solveLegIK(0.02, 0.39),
    solveLegIK(0.02, 0.39),
    solveLegIK(-0.02, 0.39),
    solveLegIK(-0.02, 0.39)
  ];

  public reset(): void {
    this.gaitPhase = 0;
    this.prevFootAir = [false, false, false, false];
  }

  public update(
    dt: number,
    elapsed: number,
    state: RobotStateName,
    forwardVel: number,
    turnVel: number,
    poseProgress: number,
    reducedMotion: boolean,
    onFootImpact?: () => void
  ): RobotKinematicFrame {
    const moveMag = Math.min(1.8, Math.abs(forwardVel) + Math.abs(turnVel) * 0.45);
    const isTrotting = state === 'Trotting';
    const isWalking =
      moveMag > 0.04 ||
      state === 'Walking Forward' ||
      state === 'Walking Backward' ||
      state === 'Turning Left' ||
      state === 'Turning Right' ||
      state === 'Autonomous Patrol' ||
      state === 'Returning Home';

    // Frame-rate independent phase advance synchronized to ground velocity
    if (isWalking || isTrotting) {
      const cycleRate = isTrotting ? 2.55 : Math.max(1.1, 1.55 * moveMag);
      this.gaitPhase = (this.gaitPhase + dt * cycleRate) % 1;
    }

    // Target body posture height & tilt
    let targetHeight = 0.39;
    let targetPitch = 0;
    let targetRoll = 0;
    let lidarYaw = Math.sin(elapsed * 0.7) * 0.14;
    let sensorIntensity = 1.0;

    if (state === 'Powered Off') {
      targetHeight = 0.15;
      targetPitch = 0.02;
      lidarYaw = 0;
      sensorIntensity = 0.05;
    } else if (state === 'Lying Down' || state === 'Charging') {
      targetHeight = 0.165;
      targetPitch = 0;
      lidarYaw = 0;
      sensorIntensity = state === 'Charging' ? 0.45 + Math.sin(elapsed * 3.2) * 0.25 : 0.15;
    } else if (state === 'Sitting Down') {
      targetHeight = 0.27;
      targetPitch = -0.22; // Front upright, rear tucked lower
      lidarYaw = Math.sin(elapsed * 0.5) * 0.1;
      sensorIntensity = 0.85;
    } else if (state === 'Starting Up' || state === 'Standing Up') {
      targetHeight = THREE.MathUtils.lerp(0.16, 0.39, poseProgress);
      targetPitch = Math.sin(poseProgress * Math.PI) * -0.05;
      lidarYaw = Math.sin(elapsed * 4.5) * 0.45;
      sensorIntensity = 0.4 + poseProgress * 0.8;
    } else if (state === 'Scanning') {
      targetHeight = 0.395;
      targetPitch = Math.sin(elapsed * 1.4) * 0.03;
      lidarYaw = Math.sin(elapsed * 2.2) * 0.78;
      sensorIntensity = 1.55;
    }

    // Four-beat walk offsets [FL, FR, RL, RR] vs Diagonal trot offsets
    const phaseOffsets = isTrotting ? [0, 0.5, 0.5, 0] : [0, 0.5, 0.25, 0.75];
    const dirSign = forwardVel < -0.02 || state === 'Walking Backward' ? -1 : 1;
    const stepStride =
      isTrotting ? 0.115 : isWalking ? Math.max(0.055, Math.min(0.095, moveMag * 0.085)) : 0;
    const liftHeight = isTrotting ? 0.085 : isWalking ? 0.062 : 0;

    let bobSum = 0;
    const nextLegs: LegPose[] = [];

    for (let i = 0; i < 4; i++) {
      const isLeft = i === 0 || i === 2;
      const isFront = i === 0 || i === 1;

      // Custom base foot stance per posture
      let baseDx = isFront ? 0.03 : -0.03;
      let baseDy = targetHeight;

      if (state === 'Sitting Down') {
        baseDy = isFront ? 0.34 : 0.19;
        baseDx = isFront ? 0.055 : -0.09;
      } else if (state === 'Lying Down' || state === 'Powered Off' || state === 'Charging') {
        baseDy = 0.16;
        baseDx = isFront ? 0.11 : -0.11;
      }

      let swingDx = baseDx;
      let swingDy = baseDy;
      let abduct = isLeft ? 0.035 : -0.035;

      if ((isWalking || isTrotting) && !reducedMotion) {
        const phi = (this.gaitPhase + phaseOffsets[i]) % 1;
        // 0..0.38 swing phase (foot lifts forward), 0.38..1.0 stance phase (foot anchors floor and drives backward)
        const swingFrac = isTrotting ? 0.45 : 0.36;
        const inAir = phi < swingFrac;

        if (inAir) {
          const u = phi / swingFrac; // 0 -> 1
          const swingSin = Math.sin(u * Math.PI);
          swingDx = baseDx + dirSign * (-stepStride * 0.5 + u * stepStride);
          swingDy = baseDy - liftHeight * swingSin;
          // Turning step sideways abduction
          const turnSwing = (isFront ? 1 : -1) * turnVel * 0.065 * swingSin;
          abduct += turnSwing;
        } else {
          const u = (phi - swingFrac) / (1 - swingFrac); // 0 -> 1 stance push
          swingDx = baseDx + dirSign * (stepStride * 0.5 - u * stepStride);
          swingDy = baseDy;
        }

        if (this.prevFootAir[i] && !inAir) {
          onFootImpact?.();
        }
        this.prevFootAir[i] = inAir;
        bobSum += inAir ? 0.008 : -0.004;
      } else {
        // Subtle idle weight-shift micro adjustment
        if (!reducedMotion && state === 'Idle') {
          const sway = Math.sin(elapsed * 1.45) * 0.012;
          abduct += sway * (isLeft ? 1 : -1);
          swingDy += Math.sin(elapsed * 2.1 + i * 0.6) * 0.003;
        }
        this.prevFootAir[i] = false;
      }

      const ik = solveLegIK(swingDx, swingDy);
      ik.hipAbduct = abduct;
      nextLegs.push(ik);
    }

    const subtleBob =
      state === 'Powered Off' || state === 'Lying Down' || state === 'Charging'
        ? 0
        : isWalking || isTrotting
        ? bobSum * 0.55 + Math.sin(this.gaitPhase * Math.PI * 4) * (isTrotting ? 0.016 : 0.007)
        : !reducedMotion
        ? Math.sin(elapsed * 2.2) * 0.004
        : 0;

    if (isWalking || isTrotting) {
      targetRoll = THREE.MathUtils.clamp(turnVel * -0.045, -0.07, 0.07);
      targetPitch += forwardVel * -0.025;
    }

    const damp = reducedMotion ? 1 : Math.min(1, dt * 13);
    this.smoothedHeight = THREE.MathUtils.lerp(this.smoothedHeight, targetHeight, damp);
    this.smoothedPitch = THREE.MathUtils.lerp(this.smoothedPitch, targetPitch, damp);
    this.smoothedRoll = THREE.MathUtils.lerp(this.smoothedRoll, targetRoll, damp);

    for (let i = 0; i < 4; i++) {
      this.smoothedLegs[i].hipAbduct = THREE.MathUtils.lerp(
        this.smoothedLegs[i].hipAbduct,
        nextLegs[i].hipAbduct,
        damp
      );
      this.smoothedLegs[i].hipPitch = THREE.MathUtils.lerp(
        this.smoothedLegs[i].hipPitch,
        nextLegs[i].hipPitch,
        damp
      );
      this.smoothedLegs[i].kneePitch = THREE.MathUtils.lerp(
        this.smoothedLegs[i].kneePitch,
        nextLegs[i].kneePitch,
        damp
      );
      this.smoothedLegs[i].footPitch = THREE.MathUtils.lerp(
        this.smoothedLegs[i].footPitch,
        nextLegs[i].footPitch,
        damp
      );
    }

    return {
      bodyHeight: this.smoothedHeight,
      bodyPitch: this.smoothedPitch,
      bodyRoll: this.smoothedRoll,
      bodyBob: subtleBob,
      lidarYaw,
      sensorIntensity,
      legs: [
        { ...this.smoothedLegs[0] },
        { ...this.smoothedLegs[1] },
        { ...this.smoothedLegs[2] },
        { ...this.smoothedLegs[3] }
      ]
    };
  }
}
