import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { RouteView } from '../types/portfolio';
import { EditorialFooter } from '../components/editorial/EditorialFooter';

interface NotesPageProps {
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
}

interface EngineeringNote {
  id: string;
  index: string;
  title: string;
  readTime: string;
  projectSlug: string;
  projectLabel: string;
  summary: string;
  points: string[];
}

const NOTES: EngineeringNote[] = [
  {
    id: 'fall-state-machine',
    index: '01',
    title: 'Debouncing posture collapse cleanly with YOLOv8, ByteTrack, and MediaPipe',
    readTime: '3 min',
    projectSlug: 'fall-detection',
    projectLabel: 'Fall Detection',
    summary:
      'Single-frame bounding-box aspect ratio heuristics trigger false alarms whenever someone bends down. Tracking persistent IDs and torso-angle velocity stabilizes predictions across real video.',
    points: [
      'Assign persistent track IDs via ByteTrack before computing per-person keypoint angles.',
      'Combine torso tilt angle with rotation-invariant bounding-box fallbacks for side/occluded frames.',
      'Use finite-state latch debouncing so transient drops never fire spurious Telegram or GPIO alarms.'
    ]
  },
  {
    id: 'auditor-sandbox',
    index: '02',
    title: 'Catching LLM hallucinations using 4-stage atomic verification and Python -I sandboxing',
    readTime: '4 min',
    projectSlug: 'ai-answer-auditor',
    projectLabel: 'AI Answer Auditor',
    summary:
      'Instead of trusting another LLM to self-critique free-form text, decomposing answers into atomic claims lets web grounding and deterministic AST evaluation verify facts separately.',
    points: [
      'Extract numerical, factual, and code claims via Gemini 2.5 Flash structured schemas.',
      'Verify arithmetic deterministically via Python AST evaluation and execute code snippets inside isolated `python -I`.',
      'Surface a unified 0–100 Accuracy Score directly inside ChatGPT, Claude, and Gemini UIs via a Manifest V3 extension.'
    ]
  },
  {
    id: 'prisma-3nf-safety',
    index: '03',
    title: 'Concurrency-safe hostel bed allocation backed by 114 automated Vitest checks',
    readTime: '3 min',
    projectSlug: 'hostel-management-system',
    projectLabel: 'Hostel Management',
    summary:
      'Double-booking beds under concurrent student requests breaks administrative ledgers. Enforcing 3NF relational constraints in Prisma + Neon Postgres removes race conditions.',
    points: [
      'Wrap bed occupancy mutations in atomic Prisma database transactions keyed on unique bed constraints.',
      'Trace all 20 SRS v1.1 functional requirements with automated white-box and black-box Vitest tests (114/114 passing).'
    ]
  },
  {
    id: 'shap-neuroml',
    index: '04',
    title: 'Explaining Random Forest vs KNN decisions across 6,497 physicochemical samples',
    readTime: '3 min',
    projectSlug: 'neuroml-studio',
    projectLabel: 'NeuroML Studio',
    summary:
      'Accuracy numbers hide why a classifier prefers one sample over another. Pairing SHAP feature attribution with interactive 3D visualization exposes decision boundaries clearly.',
    points: [
      'Normalize and clean duplicates across red, white, and combined 6,497-sample wine benchmarks.',
      'Inspect per-feature SHAP contributions (alcohol, volatile acidity, sulphates) directly in the browser lab.'
    ]
  }
];

export const NotesPage: React.FC<NotesPageProps> = ({ onNavigate }) => {
  const [openId, setOpenId] = useState<string | null>(NOTES[0].id);

  return (
    <div className="min-h-screen bg-[var(--paper)] pt-28 text-[var(--ink)]">
      <section className="mx-auto max-w-6xl px-6 pb-20 md:px-10">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.16em] text-[var(--soft)] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          NOTES
        </div>

        <h1 className="mt-4 max-w-4xl font-display text-5xl font-normal leading-[0.98] tracking-[-0.03em] sm:text-7xl">
          Short write-ups from <em>building</em> the systems.
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--soft)] sm:text-base">
          Engineering notes extracted directly from the design decisions and trade-offs across my
          verified repositories.
        </p>

        <div className="mt-12 divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {NOTES.map((note) => {
            const expanded = openId === note.id;
            return (
              <div key={note.id} className="py-6">
                <button
                  type="button"
                  onClick={() => setOpenId(expanded ? null : note.id)}
                  className="group flex w-full flex-col gap-3 text-left md:flex-row md:items-baseline md:justify-between cursor-pointer"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-mono-tech text-xs text-[var(--accent)]">{note.index}</span>
                    <span className="font-display text-xl sm:text-2xl text-[var(--ink)] transition group-hover:italic group-hover:text-[var(--accent)]">
                      {note.title}
                    </span>
                  </div>
                  <span className="shrink-0 pl-9 font-mono-tech text-xs text-[var(--soft)] md:pl-0">
                    {note.readTime}
                  </span>
                </button>

                <AnimatePresence>
                  {expanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden pl-9 md:pl-11"
                    >
                      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[var(--soft)]">
                        {note.summary}
                      </p>
                      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-[var(--ink)]/90">
                        {note.points.map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('case-study', note.projectSlug, note.projectLabel)
                        }
                        className="mt-4 inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        Read {note.projectLabel} case study <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
