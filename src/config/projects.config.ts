import { ApprovedRepoSlug, ProjectConfig } from '../types/portfolio';

/**
 * SINGLE SOURCE OF TRUTH — APPROVED GITHUB EXHIBITION PROJECTS
 * ----------------------------------------------------------------------------
 * Contains strictly the 6 verified, approved repositories from:
 * https://github.com/saiprasanna7075-prog
 *
 * Unknown, placeholder, or unapproved repositories are never auto-added to
 * the 3D museum exhibition.
 */

export const APPROVED_REPO_SLUGS: readonly ApprovedRepoSlug[] = [
  'agrishield-ai',
  'neuroml-studio',
  'fall-detection',
  'smart-predictive-maintenance-ai',
  'hostel-management-system',
  'ai-answer-auditor'
] as const;

const hexPos = (index: number, total = 6, rx = 13.5, rz = 10.5): [number, number, number] => {
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(angle) * rx, 0, Math.sin(angle) * rz];
};

export const PROJECTS_CONFIG: ProjectConfig[] = [
  {
    id: 'agrishield-ai',
    index: 1,
    title: 'AgriShield AI',
    shortTitle: 'AgriShield AI',
    category: 'Autonomous AI Agronomy & 3D GIS',
    sculptureId: 'agri-landscape',
    accentColor: '#10B981',
    secondaryColor: '#00E5FF',
    glbPath: null,
    repoSlug: 'agrishield-ai',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/agrishield-ai',
    liveDemoUrl: 'https://ais-pre-6nntawzgzljde3dfmrd3bp-95061770148.asia-east1.run.app',
    description:
      'Autonomous AI Agronomy & Spatial 3D GIS Platform combining multi-spectral satellite GIS telemetry, procedural 3D terrain environments, root-zone soil moisture strata grids, and Gemini-powered crop pathology diagnostics.',
    objectives: [
      'Deliver Spatial 3D GIS & drone-perspective terrain visualization for precision agriculture.',
      'Diagnose crop pathology and leaf health via Google Gemini AI and computer vision.',
      'Model root-zone soil moisture strata, evapotranspiration irrigation, and recovery curves.'
    ],
    methodology: [
      'Render procedural 3D atmospheric topography and field terrain using Three.js and React 19.',
      'Integrate D3.js mathematical crop recovery curves and spray/fertilizer calculators.',
      'Provide multimodal Gemini 2.5 Flash diagnostics and 4-language vernacular localization.'
    ],
    technologies: ['React 19', 'TypeScript', 'Three.js', 'Google Gemini', 'D3.js', 'Tailwind CSS', 'Vite'],
    resultsNote:
      'Verified public repository (saiprasanna7075-prog/agrishield-ai) with live demo link documented in README.',
    position: hexPos(0)
  },
  {
    id: 'neuroml-studio',
    index: 2,
    title: 'NeuroML Studio',
    shortTitle: 'NeuroML Studio',
    category: '3D Interactive Machine Learning Lab',
    sculptureId: 'neural-brain',
    accentColor: '#8B5CF6',
    secondaryColor: '#00E5FF',
    glbPath: null,
    repoSlug: 'neuroml-studio',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/neuroml-studio',
    liveDemoUrl: 'https://saiprasanna7075-prog.github.io/neuroml-studio/',
    description:
      'An interactive 3D AI and Machine Learning research platform to train models, compare algorithms, visualize predictions, and explain AI decisions with SHAP. Flagship study: Physicochemical Wine Quality Prediction using Random Forest and K-Nearest Neighbors.',
    objectives: [
      'Compare Random Forest and K-Nearest Neighbors on red, white, and combined physicochemical wine datasets.',
      'Explain individual model predictions transparently with SHAP feature attributions.',
      'Deliver both an interactive 3D web laboratory and reproducible Python/Colab workflows.'
    ],
    methodology: [
      'Inspect and deduplicate 6,497 combined wine samples across 12 physicochemical features.',
      'Train and evaluate Random Forest & KNN across 3-tier quality buckets.',
      'Publish an interactive 3D web application alongside Colab and CLI Python scripts.'
    ],
    technologies: ['TypeScript', 'Three.js', 'Python', 'Random Forest', 'KNN', 'SHAP'],
    resultsNote:
      'Verified public repository and live GitHub Pages deployment. Note: GitHub API repo description field is currently empty; details are verified directly from README.md.',
    verificationNote: 'GitHub repo metadata description is blank; verified via repository README.md.',
    position: hexPos(1)
  },
  {
    id: 'fall-detection',
    index: 3,
    title: 'Fall Detection',
    shortTitle: 'Fall Detection',
    category: 'Real-Time Computer Vision & Pose AI',
    sculptureId: 'fall-robot',
    accentColor: '#00E5FF',
    secondaryColor: '#8B5CF6',
    glbPath: null,
    repoSlug: 'fall-detection',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/fall-detection',
    liveDemoUrl: null,
    description:
      'Vision-based real-time fall detection pipeline combining YOLOv8 object detection, ByteTrack multi-person tracking, and MediaPipe Pose landmark estimation for edge devices and workstations.',
    objectives: [
      'Maintain dedicated per-person posture state machines across multi-person video streams.',
      'Detect falls biomechanically using torso tilt angle, bounding-box aspect ratio, and rotation fallback.',
      'Deliver debounced multi-channel alerts with snapshot capture, Telegram alerts, and local/GPIO alarms.'
    ],
    methodology: [
      'Detect individuals with YOLOv8 and persist identities via ByteTrack.',
      'Extract shoulder-to-hip skeletal landmarks via MediaPipe Pose.',
      'Evaluate latency, FPS, memory, and power profiling against UR Fall Detection (URFD) workflows.'
    ],
    technologies: ['Python', 'YOLOv8', 'ByteTrack', 'MediaPipe Pose', 'OpenCV', 'Matplotlib'],
    resultsNote:
      'Verified public repository (saiprasanna7075-prog/fall-detection) with benchmarking & evaluation suite.',
    position: hexPos(2)
  },
  {
    id: 'smart-predictive-maintenance-ai',
    index: 4,
    title: 'Smart Predictive Maintenance AI',
    shortTitle: 'Predictive Maint. AI',
    category: 'Industrial ML & 3D Digital Twin',
    sculptureId: 'cnc-machine',
    accentColor: '#D4AF37',
    secondaryColor: '#FB7185',
    glbPath: null,
    repoSlug: 'smart-predictive-maintenance-ai',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/smart-predictive-maintenance-ai',
    liveDemoUrl: 'https://saiprasanna7075-prog.github.io/smart-predictive-maintenance-ai/',
    description:
      'Multi-Model Machine Learning & 3D Digital Twin Workstation for Industrial Milling Machine Failure Recognition comparing XGBoost, Random Forest, SVM, and PyTorch 1D CNN on 10,000 industrial machine cycles.',
    objectives: [
      'Monitor industrial milling tool wear and spindle drive failure modes in real time.',
      'Benchmark Ensemble Learning (XGBoost, Random Forest), SVM, and Deep Learning (1D CNN).',
      'Synchronize predictive telemetry inside an interactive Three.js 3D digital twin workstation.'
    ],
    methodology: [
      'Train and compare XGBoost (98.95% test accuracy reported in repo README), Random Forest, SVM, and PyTorch Conv1D.',
      'Serve model diagnostics via FastAPI backend endpoints.',
      'Visualize milling spindle condition and failure predictions in a React + TypeScript + Three.js dashboard.'
    ],
    technologies: ['React', 'TypeScript', 'Three.js', 'PyTorch', 'XGBoost', 'FastAPI', 'Tailwind CSS'],
    resultsNote:
      'Verified public repository with live GitHub Pages dashboard; README reports 98.95% XGBoost test accuracy across 10,000 machine cycles.',
    position: hexPos(3)
  },
  {
    id: 'hostel-management-system',
    index: 5,
    title: 'Hostel Management System',
    shortTitle: 'Hostel Management',
    category: 'Enterprise Full-Stack Engineering',
    sculptureId: 'hostel-building',
    accentColor: '#3B82F6',
    secondaryColor: '#D4AF37',
    glbPath: null,
    repoSlug: 'hostel-management-system',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/hostel-management-system',
    liveDemoUrl: 'https://hostel-management-system-eight-sigma.vercel.app',
    description:
      'Centralized Hostel & Dormitory Management System built to SRS v1.1 compliance with concurrency-safe bed allocation, Ctrl+K command palette, printable fee receipts, 10 reports, and full white-box & black-box testing suites.',
    objectives: [
      'Deliver concurrency-safe bed allocation and centralized dormitory operations.',
      'Achieve complete SRS v1.1 traceability across all 20/20 functional requirements.',
      'Validate system reliability through comprehensive automated white-box and black-box Vitest suites.'
    ],
    methodology: [
      'Architect full-stack web platform with Next.js 14 App Router, TypeScript, Tailwind CSS, and Prisma ORM.',
      'Persist 3NF relational data on Neon PostgreSQL.',
      'Verify quality with 114/114 automated Vitest tests passing (84% code coverage reported in repo README).'
    ],
    technologies: ['Next.js 14', 'TypeScript', 'React', 'Prisma ORM', 'PostgreSQL', 'Tailwind CSS', 'Vitest'],
    resultsNote:
      'Verified public repository with 24/7 Vercel live demo; README documents 114/114 tests passing, 84% coverage, and 20/20 SRS v1.1 FRs verified.',
    position: hexPos(4)
  },
  {
    id: 'ai-answer-auditor',
    index: 6,
    title: 'AI Answer Auditor',
    shortTitle: 'AI Answer Auditor',
    category: 'AI Verification & Error Diagnosis',
    sculptureId: 'auditor-core',
    accentColor: '#00E5FF',
    secondaryColor: '#D4AF37',
    glbPath: null,
    repoSlug: 'ai-answer-auditor',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/ai-answer-auditor',
    liveDemoUrl: null,
    description:
      'Real-time AI answer verification & error-diagnosis tool for ChatGPT and AI chatbots combining a Chrome/Edge Manifest V3 extension, FastAPI server, Streamlit dashboard, Gemini 2.5 Flash, DuckDuckGo live web grounding, and a safe Math/Python sandbox.',
    objectives: [
      'Detect hallucinations, outdated facts, and math/code errors directly inside live AI chat interfaces.',
      'Cross-verify atomic claims against live DuckDuckGo web evidence and isolated Python/AST sandbox runs.',
      'Provide a 0–100 Accuracy Score, error category diagnosis, verified fix, and improved prompt.'
    ],
    methodology: [
      'Execute a 4-stage pipeline: atomic claim extraction, live web/sandbox grounding, Pydantic JSON cross-judge, and fix synthesis.',
      'Expose verification via a local FastAPI service and standalone Streamlit diagnostic dashboard.',
      'Inject live Verdict Pills across ChatGPT, Claude, Gemini, Perplexity, Copilot, and more via Manifest V3 extension.'
    ],
    technologies: ['Python', 'FastAPI', 'Streamlit', 'Gemini 2.5 Flash', 'Chrome/Edge Extension', 'DuckDuckGo'],
    resultsNote:
      'Verified public repository (saiprasanna7075-prog/ai-answer-auditor) featuring browser extension, FastAPI API, and Streamlit UI.',
    position: hexPos(5)
  }
];
