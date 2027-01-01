import React, { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Camera,
  CloudRain,
  Compass,
  Expand,
  Home,
  Minimize2,
  Moon,
  Pause,
  Play,
  Radar,
  RotateCcw,
  Scan,
  Sparkles,
  Square,
  Sun,
  Sunrise,
  X
} from 'lucide-react';
import { STUDIO_QUALITY_LABELS } from '../../../config/studio.config';
import { ROOM_OBSTACLES } from '../../../robotics/CollisionManager';
import {
  simulationManager,
  useSimulationSnapshot
} from '../../../robotics/SimulationManager';
import { QualityLevel, StudioEnvironment } from '../../../types/portfolio';
import { registerPipPreviewCanvas } from './CameraManager';

interface ControlPanelProps {
  envMode: StudioEnvironment;
  qualityLevel: QualityLevel;
  onCycleEnv: () => void;
  onCycleQuality: () => void;
}

const QuadrupedIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 28 20" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden="true">
    <rect x="6" y="5" width="14" height="5" rx="1.5" />
    <path d="M8 10 L6 17 M11 10 L10.5 17 M17 10 L16 17 M19.5 10 L21.5 17" strokeLinecap="round" />
    <path d="M9 5 V3 H13" strokeLinecap="round" />
  </svg>
);

const DroneQuadIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" className={className} aria-hidden="true">
    <rect x="9.5" y="9.5" width="5" height="5" rx="1.2" />
    <path d="M5 5l4.5 4.5M19 5l-4.5 4.5M5 19l4.5-4.5M19 19l-4.5-4.5" strokeLinecap="round" />
    <circle cx="5" cy="5" r="2.2" />
    <circle cx="19" cy="5" r="2.2" />
    <circle cx="5" cy="19" r="2.2" />
    <circle cx="19" cy="19" r="2.2" />
  </svg>
);

/**
 * Interactive Virtual Thumb Joystick for Mobile / Touch Flight & Robot Drive
 */
const VirtualJoystick: React.FC<{
  label: string;
  onAxis: (x: number, y: number) => void;
}> = ({ label, onAxis }) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const activePointer = useRef<number | null>(null);

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    if (knobRef.current) {
      knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
    }
    onAxis(dx / maxR, -dy / maxR);
  };

  const resetStick = () => {
    activePointer.current = null;
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate(0px, 0px)';
    }
    onAxis(0, 0);
  };

  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <div
        ref={padRef}
        onPointerDown={(e) => {
          activePointer.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointer.current === e.pointerId) updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
        className="relative flex h-20 w-20 touch-none items-center justify-center rounded-full border border-[var(--line)] bg-[var(--raise)]/85"
      >
        <div
          ref={knobRef}
          className="h-7 w-7 rounded-full border border-[var(--accent)] bg-[var(--accent)]/35 shadow-sm transition-transform duration-75"
        />
      </div>
      <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[var(--soft)]">
        {label}
      </span>
    </div>
  );
};

export const ControlPanel: React.FC<ControlPanelProps> = ({
  envMode,
  qualityLevel,
  onCycleEnv,
  onCycleQuality
}) => {
  const snap = useSimulationSnapshot();
  const pipCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    registerPipPreviewCanvas(snap.pipOpen ? pipCanvasRef.current : null);
    return () => registerPipPreviewCanvas(null);
  }, [snap.pipOpen, snap.pipExpanded]);

  const showAdvancedPanel =
    snap.controlMode !== 'none' || snap.demoStatus !== 'idle' || snap.exploreRobotics;

  return (
    <>
      {/* === IDLE BOTTOM-LEFT BAR (Matches Reference Image 2 cleanly) === */}
      {!showAdvancedPanel && (
        <>
          <div className="fixed bottom-4 left-3 z-40 flex flex-wrap items-center gap-1.5 sm:left-5 sm:gap-2">
            <button
              type="button"
              onClick={() => simulationManager.setControlMode('robot')}
              className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer sm:gap-2 sm:px-4 sm:py-2.5"
            >
              <QuadrupedIcon className="h-4 w-4 text-[var(--accent)]" />
              <span className="sm:hidden">Robot</span>
              <span className="hidden sm:inline">Drive robot</span>
            </button>

            <button
              type="button"
              onClick={() => simulationManager.setControlMode('drone')}
              className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[#00e5ff] cursor-pointer sm:gap-2 sm:px-4 sm:py-2.5"
            >
              <DroneQuadIcon className="h-4 w-4 text-[#00e5ff]" />
              <span className="sm:hidden">Drone</span>
              <span className="hidden sm:inline">Fly drone</span>
            </button>

            <button
              type="button"
              onClick={() => simulationManager.startLiveDemo()}
              className="glass hidden items-center gap-1.5 rounded-full px-3 py-2 font-mono-tech text-[11px] text-[var(--soft)] transition hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer lg:inline-flex"
            >
              <Play className="h-3 w-3 text-[var(--accent)]" />
              <span>Start Live Demo</span>
            </button>

            <button
              type="button"
              onClick={() => simulationManager.toggleExploreRobotics()}
              className="glass hidden items-center gap-1.5 rounded-full px-3 py-2 font-mono-tech text-[11px] text-[var(--soft)] transition hover:border-[#00e5ff] hover:text-[#00e5ff] cursor-pointer lg:inline-flex"
            >
              <Radar className="h-3 w-3 text-[#00e5ff]" />
              <span>Explore Robotics</span>
            </button>
          </div>

          {/* Environment & Quality Toggles cleanly docked left of Ask My Twin on Desktop */}
          <div className="fixed bottom-4 right-[10.8rem] z-40 hidden items-center gap-1.5 xl:flex">
            <button
              type="button"
              onClick={onCycleEnv}
              title="Cycle environment (Sunset / Morning / Night / Rain)"
              className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-mono-tech text-[11px] text-[var(--soft)] transition hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
            >
              {envMode === 'morning' && <Sun className="h-3 w-3 text-[#ffd488]" />}
              {envMode === 'sunset' && <Sunrise className="h-3 w-3 text-[var(--accent)]" />}
              {envMode === 'night' && <Moon className="h-3 w-3 text-[#8ba4e0]" />}
              {envMode === 'rain' && <CloudRain className="h-3 w-3 text-[#00e5ff]" />}
              <span className="capitalize">{envMode}</span>
            </button>

            <button
              type="button"
              onClick={onCycleQuality}
              title="Cycle graphics quality"
              className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-mono-tech text-[11px] text-[var(--soft)] transition hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
            >
              <Sparkles className="h-3 w-3 text-[var(--accent)]" />
              <span>{STUDIO_QUALITY_LABELS[qualityLevel]}</span>
            </button>
          </div>
        </>
      )}

      {/* === ACTIVE ROBOTICS HUD CONTROL PANEL + TELEMETRY + MINIMAP + LIVE CAMERA FEED === */}
      {showAdvancedPanel && (
        <>
          {/* Compact Live Camera PiP & Simulated Robotics Minimap */}
          <div className="fixed top-20 left-3 z-50 flex flex-col gap-2 sm:top-auto sm:bottom-28 sm:left-4">
            {snap.pipOpen && (
              <div className="glass overflow-hidden rounded-2xl border border-[var(--line)] p-2">
                <div className="mb-1.5 flex items-center justify-between gap-2 px-1">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.12em] text-[#00e5ff] uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
                    {snap.controlMode === 'drone' ? 'Drone FPV Live' : 'Robot Sensor Live'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => simulationManager.togglePipExpanded()}
                      className="rounded p-0.5 text-[var(--soft)] hover:text-[var(--ink)] cursor-pointer"
                      aria-label="Toggle camera preview size"
                    >
                      {snap.pipExpanded ? (
                        <Minimize2 className="h-3 w-3" />
                      ) : (
                        <Expand className="h-3 w-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => simulationManager.togglePipOpen()}
                      className="rounded p-0.5 text-[var(--soft)] hover:text-[var(--ink)] cursor-pointer"
                      aria-label="Close camera preview"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <canvas
                  ref={pipCanvasRef}
                  className="block rounded-xl bg-[#050608]"
                  style={{
                    width: snap.pipExpanded ? 300 : 186,
                    height: snap.pipExpanded ? 178 : 110
                  }}
                />
              </div>
            )}

            {/* Simulated Room Navigation Minimap (Visible in Explore Robotics or Demo) */}
            {snap.exploreRobotics && (
              <div className="glass w-[196px] rounded-2xl border border-[var(--line)] p-2.5">
                <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[9.5px] uppercase tracking-[0.1em] text-[var(--soft)]">
                  <span>Simulated Map</span>
                  <span className="text-[#00e5ff]">{snap.robotMinClearance.toFixed(2)}m clear</span>
                </div>
                <svg viewBox="-3.1 -3.1 6.2 6.2" className="h-32 w-full rounded-lg bg-[#090a0d] p-1">
                  {ROOM_OBSTACLES.filter((o) => o.floorBlocking).map((box) => (
                    <rect
                      key={box.id}
                      x={box.minX}
                      y={box.minZ}
                      width={box.maxX - box.minX}
                      height={box.maxZ - box.minZ}
                      fill="#f47738"
                      fillOpacity={0.22}
                      stroke="#f47738"
                      strokeWidth="0.04"
                    />
                  ))}
                  {/* A* Planned Path Dots */}
                  {simulationManager.robotPath.map((wp, wi) => (
                    <circle key={wi} cx={wp.x} cy={wp.z} r="0.08" fill="#00e5ff" />
                  ))}
                  {/* Drone Position */}
                  <circle
                    cx={simulationManager.dronePos.x}
                    cy={simulationManager.dronePos.z}
                    r="0.14"
                    fill="#00e5ff"
                  />
                  {/* Quadruped Robot Pose */}
                  <circle
                    cx={simulationManager.robotPos.x}
                    cy={simulationManager.robotPos.z}
                    r="0.17"
                    fill="#f8eed8"
                    stroke="#f47738"
                    strokeWidth="0.06"
                  />
                </svg>
                <div className="mt-1 flex items-center justify-between font-mono-tech text-[9px] text-[var(--soft)]">
                  <span>Simulation · Click floor</span>
                  <button
                    type="button"
                    onClick={() => simulationManager.setExploreRobotics(false)}
                    className="text-[var(--ink)] hover:text-[var(--accent)] cursor-pointer"
                  >
                    Hide
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Virtual Joystick Pad Overlay */}
          {(snap.controlMode === 'robot' || snap.controlMode === 'drone') && (
            <div className="fixed bottom-44 right-3 z-50 flex items-center gap-2.5 md:hidden">
              <VirtualJoystick
                label={snap.controlMode === 'drone' ? 'Fly Move' : 'Walk / Turn'}
                onAxis={(x, y) => {
                  if (snap.controlMode === 'drone') {
                    simulationManager.setVirtualInput({ forward: y, strafe: x });
                  } else {
                    simulationManager.setVirtualInput({ forward: y, turn: -x });
                  }
                }}
              />
              {snap.controlMode === 'drone' && (
                <VirtualJoystick
                  label="Alt / Yaw"
                  onAxis={(x, y) =>
                    simulationManager.setVirtualInput({ ascend: y, turn: -x })
                  }
                />
              )}
            </div>
          )}

          {/* Main Compact Bottom Robotics Control Deck */}
          <div className="fixed bottom-4 left-1/2 z-50 w-[min(96vw,68rem)] -translate-x-1/2 px-2">
            <div className="glass flex flex-col gap-2 rounded-3xl px-4 py-2.5 text-xs">
              {/* Row 1: Telemetry & Live Demo Progress */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 font-mono-tech text-[11px]">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent)]">
                    {snap.demoStatus !== 'idle'
                      ? 'LIVE DEMO'
                      : snap.controlMode === 'drone'
                      ? 'AGRI DRONE'
                      : snap.controlMode === 'robot'
                      ? 'QUADRUPED'
                      : 'ROBOTICS LAB'}
                  </span>

                  <span className="rounded-full bg-[var(--raise)] px-2.5 py-0.5 text-[var(--ink)]">
                    {snap.demoStatus !== 'idle'
                      ? snap.demoStageLabel
                      : snap.controlMode === 'drone'
                      ? snap.droneState
                      : snap.robotState}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 ${
                      (snap.controlMode === 'drone' ? snap.droneLowBattery : snap.robotLowBattery)
                        ? 'text-[#ef4444]'
                        : 'text-[#22c55e]'
                    }`}
                    title="Simulated battery readout"
                  >
                    <BatteryCharging className="h-3.5 w-3.5" />
                    <span>
                      Sim {Math.round(snap.controlMode === 'drone' ? snap.droneBattery : snap.robotBattery)}%
                    </span>
                  </span>

                  <span className="text-[var(--soft)]">
                    {snap.controlMode === 'drone'
                      ? `Alt ${snap.droneAltitude.toFixed(1)}m · ${snap.droneSpeed.toFixed(1)}m/s`
                      : `Spd ${snap.robotSpeed.toFixed(1)}m/s · ${snap.robotHeadingDeg}°`}
                  </span>

                  {(snap.robotObstacleWarning || snap.droneObstacleWarning) && (
                    <span className="inline-flex items-center gap-1 text-[#fbbf24]">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {snap.controlMode === 'drone'
                        ? snap.droneObstacleWarning
                        : snap.robotObstacleWarning}
                    </span>
                  )}
                </div>

                {/* Live Demo Timeline Playback Controls */}
                {snap.demoStatus !== 'idle' && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[var(--soft)]">{Math.round(snap.demoElapsed)}s / 55s</span>
                    <button
                      type="button"
                      onClick={() => simulationManager.pauseLiveDemo()}
                      className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      {snap.demoStatus === 'paused' ? (
                        <Play className="h-3 w-3" />
                      ) : (
                        <Pause className="h-3 w-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => simulationManager.startLiveDemo()}
                      className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      Replay
                    </button>
                    <button
                      type="button"
                      onClick={() => simulationManager.stopLiveDemo()}
                      className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 text-[var(--soft)] hover:text-[#ef4444] cursor-pointer"
                    >
                      <Square className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>

              {/* Row 2: Key Hints, Quick Actions & Global Studio Reset */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                {snap.controlMode === 'robot' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="hidden font-mono-tech text-[10px] text-[var(--soft)] xl:inline">
                      WASD move · Shift trot · Space sit · P patrol · C cam · R home
                    </span>
                    <button
                      type="button"
                      onClick={() => simulationManager.toggleRobotSit()}
                      className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-3 py-1 font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      {snap.robotState === 'Sitting Down' ? 'Stand' : 'Sit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => simulationManager.triggerRobotScan()}
                      className="inline-flex items-center gap-1 rounded-full border border-[#00e5ff]/45 bg-[#041525]/70 px-3 py-1 text-[#00e5ff] cursor-pointer"
                    >
                      <Scan className="h-3 w-3" />
                      Scan
                    </button>
                    <button
                      type="button"
                      onClick={() => simulationManager.startRobotPatrol()}
                      className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-3 py-1 text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      Patrol
                    </button>
                    <button
                      type="button"
                      onClick={() => simulationManager.setControlMode('drone')}
                      className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 text-[var(--soft)] hover:text-[#00e5ff] cursor-pointer"
                    >
                      Drone
                    </button>
                  </div>
                )}

                {snap.controlMode === 'drone' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="hidden font-mono-tech text-[10px] text-[var(--soft)] xl:inline">
                      WASD fly · Q/E alt · ←/→ yaw · Space land · P auto · C cam · X brake
                    </span>
                    <button
                      type="button"
                      onClick={() => simulationManager.toggleDroneTakeoffOrLand()}
                      className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-3 py-1 font-medium text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      {snap.droneAltitude > 0.14 ? 'Land' : 'Takeoff'}
                    </button>
                    <button
                      type="button"
                      onClick={() => simulationManager.startDroneAutonomousFlight()}
                      className="inline-flex items-center gap-1 rounded-full border border-[#00e5ff]/45 bg-[#041525]/70 px-3 py-1 text-[#00e5ff] cursor-pointer"
                    >
                      <Compass className="h-3 w-3" />
                      Auto Flight
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        simulationManager.droneScanPulse = 1;
                      }}
                      className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-3 py-1 text-[#00e5ff] cursor-pointer"
                    >
                      Scan
                    </button>
                    <button
                      type="button"
                      onClick={() => simulationManager.setControlMode('robot')}
                      className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 text-[var(--soft)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      Robot
                    </button>
                  </div>
                )}

                {snap.controlMode === 'none' && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => simulationManager.setControlMode('robot')}
                      className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-3 py-1 text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      Drive Robot
                    </button>
                    <button
                      type="button"
                      onClick={() => simulationManager.setControlMode('drone')}
                      className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-3 py-1 text-[var(--ink)] hover:border-[#00e5ff] cursor-pointer"
                    >
                      Fly Drone
                    </button>
                  </div>
                )}

                {/* Shared Camera / Explore / Home / Reset / Exit Buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => simulationManager.cycleActiveCamera()}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 font-mono-tech text-[10.5px] text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                    title="Cycle camera view (C)"
                  >
                    <Camera className="h-3 w-3 text-[#00e5ff]" />
                    <span className="capitalize">
                      {snap.controlMode === 'drone' ? snap.droneCamera : snap.robotCamera}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => simulationManager.togglePipOpen()}
                    className={`rounded-full border px-2.5 py-1 font-mono-tech text-[10.5px] cursor-pointer ${
                      snap.pipOpen
                        ? 'border-[#00e5ff] text-[#00e5ff]'
                        : 'border-[var(--line)] bg-[var(--raise)] text-[var(--soft)]'
                    }`}
                  >
                    PiP
                  </button>

                  <button
                    type="button"
                    onClick={() => simulationManager.toggleExploreRobotics()}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono-tech text-[10.5px] cursor-pointer ${
                      snap.exploreRobotics
                        ? 'border-[#22c55e] text-[#22c55e]'
                        : 'border-[var(--line)] bg-[var(--raise)] text-[var(--soft)]'
                    }`}
                  >
                    <Radar className="h-3 w-3" />
                    Sensors
                  </button>

                  <button
                    type="button"
                    onClick={() => simulationManager.returnBothHome()}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
                  >
                    <Home className="h-3 w-3" />
                    Return Home
                  </button>

                  <button
                    type="button"
                    onClick={() => simulationManager.resetRoom()}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 text-[var(--soft)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset Room
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      simulationManager.stopLiveDemo();
                      simulationManager.setExploreRobotics(false);
                      simulationManager.setControlMode('none');
                    }}
                    className="rounded-full bg-[var(--ink)] px-3.5 py-1 font-semibold text-[var(--paper)] transition hover:bg-[var(--accent)] hover:text-[var(--on-accent)] cursor-pointer"
                  >
                    Exit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};
