import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Send, User, X } from 'lucide-react';
import { SAIBOT_QA } from '../../config/profile.config';
import { simulationManager } from '../../robotics/SimulationManager';

interface ChatMsg {
  from: 'bot' | 'user';
  text: string;
  confidence?: string;
}

interface SaiBotWidgetProps {
  hidden?: boolean;
  onFocusRoomStop?: (stopIdx: number) => void;
}

export const SaiBotWidget: React.FC<SaiBotWidgetProps> = ({ hidden = false, onFocusRoomStop }) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      from: 'bot',
      text: "I'm Sai Prasanna's twin. Ask about any of the 8 inventions in this room, try \"Take me to the drone\" or \"Open your MacBook\", or ask about skills and Amrita.",
      confidence: 'VERIFIED KNOWLEDGE · 100%'
    }
  ]);

  const answerQuery = (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    const low = trimmed.toLowerCase();

    let reply =
      'Not sure about that detail outside my verified repository records — ask about AgriShield AI, NeuroML Studio, Fall Detection, Predictive Maintenance AI, Hostel Management, AI Answer Auditor, CareBridge AI, or MediConnect 2.0.';
    let confidence = 'DEFERRAL GATE · ASK ABOUT REPOS';
    let focusStop: number | null = null;

    if (low.includes('demonstration') || low.includes('live demo') || low.includes('coordinated')) {
      reply = 'Starting the 55-second coordinated Robotics & Drone Live Demonstration inside the studio.';
      confidence = 'ACTION · START LIVE DEMO';
      simulationManager.startLiveDemo();
    } else if (low.includes('return both') || low.includes('both devices home')) {
      reply = 'Returning both the quadruped robot and the AgriShield drone back to their home docking stations.';
      confidence = 'ACTION · RETURN BOTH HOME';
      simulationManager.returnBothHome();
    } else if (low.includes('obstacle') || low.includes('lidar') || low.includes('explore robotics')) {
      reply = 'Activating Explore Robotics mode: rendering real-time 32-ray simulated LiDAR obstacles, A* occupancy map, and minimap.';
      confidence = 'ACTION · EXPLORE ROBOTICS';
      simulationManager.setExploreRobotics(true);
    } else if (low.includes('explain how the robot') || low.includes('how the robot works')) {
      reply =
        'The quadruped uses an analytical 2-DOF Inverse Kinematics gait generator (4-beat crawl & diagonal trot), a 32x32 A* occupancy grid around studio furniture, and simulated 32-ray LiDAR obstacle detection.';
      confidence = 'VERIFIED · ROBOTICS ARCHITECTURE';
    } else if (low.includes('activate the robot') || low.includes('wake the robot')) {
      reply = 'Initializing quadruped servos, LiDAR turret, and optical sensors into standing Idle readiness.';
      confidence = 'ACTION · ROBOT STARTUP';
      simulationManager.activateRobot();
    } else if (low.includes('patrol')) {
      reply = 'Starting autonomous A* quadruped patrol across the studio workstation, CNC bench, and Hostel Campus.';
      confidence = 'ACTION · AUTONOMOUS PATROL';
      simulationManager.startRobotPatrol();
    } else if (low.includes('sit')) {
      reply = 'Commanding the quadruped robot to fold its rear legs into seated rest posture.';
      confidence = 'ACTION · ROBOT SIT / STAND';
      simulationManager.toggleRobotSit();
    } else if (low.includes('make the robot walk') || low.includes('drive robot')) {
      reply = 'Engaging manual quadruped walk control. Use W/A/S/D to walk, Shift to trot, or click any open floor tile.';
      confidence = 'ACTION · DRIVE ROBOT';
      simulationManager.setControlMode('robot');
    } else if (low.includes('drone camera') || low.includes('fpv')) {
      reply = 'Switching to the stabilized AgriShield drone optical FPV camera and opening the live PiP preview.';
      confidence = 'ACTION · DRONE FPV';
      simulationManager.setControlMode('drone');
      simulationManager.patchSnapshot({ droneCamera: 'fpv', pipOpen: true }, true);
    } else if (low.includes('fly the drone')) {
      reply = 'Spooling quadcopter motors and lifting off from the orange-H pad. Use W/A/S/D + Q/E to fly.';
      confidence = 'ACTION · FLY DRONE';
      simulationManager.setControlMode('drone');
    } else if (low.includes('drone') || low.includes('agri')) {
      reply = 'Focusing on Project 01 — AgriShield AI: carbon-fiber surveillance drone on its front-left landing pad.';
      confidence = 'CAMERA FOCUS · STOP 01';
      focusStop = 1;
    } else if (low.includes('monitor') || low.includes('neuroml') || low.includes('wine')) {
      reply = 'Focusing on Project 02 — NeuroML Studio: 27" external Studio Display running RF vs KNN Wine Quality curves & SHAP.';
      confidence = 'CAMERA FOCUS · STOP 02';
      focusStop = 2;
    } else if (low.includes('fall') || low.includes('pose') || low.includes('camera')) {
      reply = 'Focusing on Project 03 — Fall Detection: corner AI surveillance camera & Pose Tracking display (YOLOv8 + ByteTrack + MediaPipe Pose).';
      confidence = 'CAMERA FOCUS · STOP 03';
      focusStop = 3;
    } else if (low.includes('cnc') || low.includes('predictive') || low.includes('maintenance')) {
      reply = 'Focusing on Project 04 — Smart Predictive Maintenance AI: enclosed CNC milling machine benchmarking XGBoost, RF, SVM & 1D CNN.';
      confidence = 'CAMERA FOCUS · STOP 04';
      focusStop = 4;
    } else if (low.includes('hostel') || low.includes('campus')) {
      reply = 'Focusing on Project 05 — Hostel Management System: front-right illuminated architectural campus model.';
      confidence = 'CAMERA FOCUS · STOP 05';
      focusStop = 5;
    } else if (low.includes('macbook') || low.includes('laptop') || low.includes('audit')) {
      reply = 'Focusing on Project 06 — AI Answer Auditor: 16" Space Black MacBook Pro demonstrating live answer & code verification.';
      confidence = 'CAMERA FOCUS · STOP 06';
      focusStop = 6;
    } else if (low.includes('care') || low.includes('carebuddy') || low.includes('healthcare')) {
      reply = 'Focusing on Project 07 — CareBridge AI (CareBuddy robot on the bookshelf) & Project 08 MediConnect 2.0 on the phone stand.';
      confidence = 'CAMERA FOCUS · STOP 07';
      focusStop = 7;
    } else if (low.includes('phone') || low.includes('mediconnect') || low.includes('qr')) {
      reply = 'Focusing on Project 08 — MediConnect 2.0: smartphone charging stand showing the MC-ID & QR Health Passport.';
      confidence = 'CAMERA FOCUS · STOP 08';
      focusStop = 8;
    } else if (low.includes('best') || low.includes('project') || low.includes('work') || low.includes('ai')) {
      reply = SAIBOT_QA[0].reply;
      confidence = 'VERIFIED · GITHUB REPOS';
    } else if (low.includes('3d') || low.includes('ml') || low.includes('robot') || low.includes('vision')) {
      reply = SAIBOT_QA[1].reply;
      confidence = 'VERIFIED · CV & 3D';
    } else if (low.includes('skill') || low.includes('stack') || low.includes('tech')) {
      reply = SAIBOT_QA[2].reply;
      confidence = 'VERIFIED · TOOLKIT';
      focusStop = 9;
    } else if (low.includes('contact') || low.includes('touch') || low.includes('email')) {
      reply = SAIBOT_QA[3].reply;
      confidence = 'VERIFIED · CONTACT';
    } else if (low.includes('amrita') || low.includes('college') || low.includes('degree') || low.includes('study')) {
      reply =
        'Sai Prasanna Anjaneyulu is pursuing B.Tech Computer Science (Artificial Intelligence & Data Science) at Amrita Vishwa Vidyapeetham.';
      confidence = 'VERIFIED · PROFILE';
    }

    if (focusStop !== null) {
      onFocusRoomStop?.(focusStop);
    }

    setMessages((prev) => [
      ...prev,
      { from: 'user', text: trimmed },
      { from: 'bot', text: reply, confidence }
    ]);
    setInput('');
  };

  if (hidden) return null;

  return (
    <div className="no-print fixed bottom-4 right-5 z-40">
      <AnimatePresence mode="wait">
        {open ? (
          <motion.div
            key="twin-open"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="glass flex w-[min(24.5rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
              <div className="flex items-center gap-2.5 font-mono-tech text-xs">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]">
                  <User className="h-3.5 w-3.5" />
                </span>
                <span className="font-semibold text-[var(--ink)]">Ask my twin</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1 text-[var(--soft)] hover:text-[var(--ink)] cursor-pointer"
                aria-label="Close twin chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="custom-scroll max-h-60 space-y-2.5 overflow-y-auto p-3.5 text-xs">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.from === 'bot'
                      ? 'bg-[var(--raise)] text-[var(--ink)] border border-[var(--line)]'
                      : 'ml-7 bg-[var(--accent)] text-[var(--on-accent)] font-medium'
                  }`}
                >
                  <div>{m.text}</div>
                  {m.confidence && (
                    <div className="mt-1.5 font-mono-tech text-[9px] tracking-[0.14em] text-[var(--accent)]">
                      {m.confidence}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-[var(--line)] px-3 py-2">
              {SAIBOT_QA.map((item) => (
                <button
                  key={item.chip}
                  type="button"
                  onClick={() => answerQuery(item.chip)}
                  className="rounded-full border border-[var(--line)] bg-[var(--raise)] px-2.5 py-1 font-mono-tech text-[10px] text-[var(--soft)] hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
                >
                  {item.chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                answerQuery(input);
              }}
              className="flex items-center gap-2 border-t border-[var(--line)] p-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, stack, Amrita..."
                className="flex-1 bg-transparent px-2.5 py-1.5 text-xs text-[var(--ink)] placeholder:text-[var(--soft)] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)] transition hover:opacity-90 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.button
            key="twin-pill"
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2.5 rounded-full bg-[var(--ink)] py-1.5 pl-2 pr-4 text-[13px] font-medium text-[var(--paper)] shadow-xl transition hover:scale-[1.03] cursor-pointer"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]">
              <User className="h-3.5 w-3.5" />
            </span>
            <span>Ask my twin</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
