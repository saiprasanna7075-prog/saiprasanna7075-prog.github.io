import { ApprovedRepoSlug, ProjectConfig } from '../types/portfolio';

/**
 * SINGLE SOURCE OF TRUTH — 8 VERIFIED GITHUB REPOSITORIES
 * Every project below corresponds directly to an existing public repository under
 * https://github.com/saiprasanna7075-prog
 */

export const APPROVED_REPO_SLUGS: readonly ApprovedRepoSlug[] = [
  'agrishield-ai',
  'neuroml-studio',
  'fall-detection',
  'smart-predictive-maintenance-ai',
  'hostel-management-system',
  'ai-answer-auditor',
  'carebridge-ai',
  'mediconnect'
] as const;

export const PROJECTS_CONFIG: ProjectConfig[] = [
  {
    id: 'agrishield-ai',
    index: 1,
    title: 'AgriShield AI',
    shortTitle: 'AgriShield AI',
    domain: 'SPATIAL 3D GIS · GEMINI AI',
    statusLabel: 'LIVE DEMO',
    roomObject: 'The Field Drone',
    categories: ['AI & ML', '3D & Digital Twin'],
    sculptureId: 'agri-landscape',
    accentColor: '#10B981',
    repoSlug: 'agrishield-ai',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/agrishield-ai',
    liveDemoUrl: 'https://ais-pre-6nntawzgzljde3dfmrd3bp-95061770148.asia-east1.run.app',
    previewImage: '/images/agrishield-ai.jpg',
    description:
      'Autonomous AI Agronomy & Spatial 3D GIS Platform combining multi-spectral satellite GIS telemetry, procedural 3D terrain environments, root-zone soil moisture strata grids, and Gemini-powered crop pathology diagnostics.',
    roomSummary:
      'Procedural Three.js field topography with drone-perspective GIS telemetry, soil moisture strata, and Gemini crop pathology.',
    objectives: [
      'Render procedural 3D agricultural terrain and drone-perspective spatial GIS layers.',
      'Diagnose leaf pathology and crop stress using Google Gemini 2.5 Flash.',
      'Calculate irrigation schedules and recovery curves with D3.js mathematical visualizations.'
    ],
    builtItems: [
      'Procedural 3D atmospheric topography and terraced crop environments in Three.js + React 19.',
      'Interactive root-zone soil moisture strata grid and evapotranspiration irrigation planner.',
      'AI Crop Doctor diagnostics paired with a precision spray & fertilizer recipe calculator.',
      'D3.js crop recovery curve plotting and 4-language vernacular localization.'
    ],
    technologies: ['React 19', 'TypeScript', 'Three.js', 'Google Gemini', 'D3.js', 'Tailwind CSS', 'Vite'],
    kpis: [
      { value: '3D GIS', label: 'Three.js terrain' },
      { value: 'Gemini 2.5', label: 'Crop pathology' },
      { value: '4 Languages', label: 'Vernacular UI' },
      { value: 'D3.js v7', label: 'Recovery curves' }
    ],
    resultsNote:
      'Verified public repository (saiprasanna7075-prog/agrishield-ai) with live demo URL documented in README.',
    roomTarget: [-5.6, 1.55, 1.2],
    roomCamera: [-3.5, 2.3, 4.8]
  },
  {
    id: 'neuroml-studio',
    index: 2,
    title: 'NeuroML Studio',
    shortTitle: 'NeuroML Studio',
    domain: '3D ML LAB · EXPLAINABLE AI',
    statusLabel: 'LIVE 3D LAB',
    roomObject: 'The Neural Brain',
    categories: ['AI & ML', '3D & Digital Twin'],
    sculptureId: 'neural-brain',
    accentColor: '#8B5CF6',
    repoSlug: 'neuroml-studio',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/neuroml-studio',
    liveDemoUrl: 'https://saiprasanna7075-prog.github.io/neuroml-studio/',
    previewImage: '/images/neuroml-studio.jpg',
    description:
      'An interactive 3D AI and Machine Learning research platform to train models, compare algorithms, visualize predictions, and explain AI decisions with SHAP. Flagship pipeline: Physicochemical Wine Quality Prediction using Random Forest and K-Nearest Neighbors.',
    roomSummary:
      'Interactive 3D machine learning lab comparing Random Forest and KNN across 6,497 wine samples with SHAP explainability.',
    objectives: [
      'Compare Random Forest and K-Nearest Neighbors behavior across red, white, and combined datasets.',
      'Expose transparent feature attributions via SHAP explainability.',
      'Provide both an interactive 3D web lab and reproducible Google Colab / Python CLI pipelines.'
    ],
    builtItems: [
      'Data preprocessing, duplicate removal, and 3-tier quality bucketing across 6,497 wine samples.',
      'Random Forest and K-Nearest Neighbors training workflows in Python & Colab.',
      'Interactive Three.js 3D visualization frontend hosted on GitHub Pages.',
      'SHAP feature-importance exploration across 12 physicochemical features.'
    ],
    technologies: ['TypeScript', 'Three.js', 'Python', 'Random Forest', 'KNN', 'SHAP'],
    kpis: [
      { value: '6,497', label: 'Combined samples' },
      { value: '12', label: 'Physicochemical features' },
      { value: 'RF vs KNN', label: 'Model comparison' },
      { value: 'SHAP', label: 'Explainable AI' }
    ],
    resultsNote:
      'Verified public repository and live GitHub Pages deployment (repo API description is empty; verified from README.md).',
    roomTarget: [-3.35, 1.65, -0.55],
    roomCamera: [-1.9, 2.3, 3.3]
  },
  {
    id: 'fall-detection',
    index: 3,
    title: 'Fall Detection',
    shortTitle: 'Fall Detection',
    domain: 'COMPUTER VISION · EDGE AI',
    statusLabel: 'OPEN SOURCE',
    roomObject: 'The Pose Robot',
    categories: ['AI & ML', 'Computer Vision'],
    sculptureId: 'fall-robot',
    accentColor: '#00E5FF',
    repoSlug: 'fall-detection',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/fall-detection',
    liveDemoUrl: null,
    previewImage: '/images/fall-detection.jpg',
    description:
      'Real-time vision-based fall detection pipeline combining YOLOv8 object detection, ByteTrack multi-person tracking, and MediaPipe Pose landmark estimation with biomechanical posture state machines and multi-channel alerting.',
    roomSummary:
      'Real-time YOLOv8 + ByteTrack + MediaPipe Pose pipeline detecting biomechanical falls with debounced multi-channel alerts.',
    objectives: [
      'Track multiple individuals persistently across frames using YOLOv8 and ByteTrack.',
      'Compute torso tilt angles and bounding-box aspect ratios with rotation fallback for lying postures.',
      'Deliver debounced alerts (snapshots, Telegram notifications, local & Raspberry Pi GPIO alarms).'
    ],
    builtItems: [
      'Core Python falldet package combining YOLOv8 detection, ByteTrack IDs, and MediaPipe Pose.',
      'Per-person finite state machine with persistence & latch debouncing to cut false positives.',
      'Multi-channel alert manager with snapshot capture, Telegram bot, and buzzer support.',
      'Benchmarking & evaluation suite profiling latency, FPS, memory, and URFD accuracy plots.'
    ],
    technologies: ['Python', 'YOLOv8', 'ByteTrack', 'MediaPipe Pose', 'OpenCV', 'Matplotlib'],
    kpis: [
      { value: 'YOLOv8', label: 'Object detection' },
      { value: 'ByteTrack', label: 'Multi-person IDs' },
      { value: 'MediaPipe', label: 'Pose landmarks' },
      { value: 'Edge Ready', label: 'Benchmarked suite' }
    ],
    resultsNote:
      'Verified public repository (saiprasanna7075-prog/fall-detection) including URFD evaluation and hardware benchmark scripts.',
    roomTarget: [-1.2, 1.55, -1.65],
    roomCamera: [-0.6, 2.2, 2.2]
  },
  {
    id: 'smart-predictive-maintenance-ai',
    index: 4,
    title: 'Smart Predictive Maintenance AI',
    shortTitle: 'Predictive Maint. AI',
    domain: 'INDUSTRIAL ML · 3D TWIN',
    statusLabel: '3D DIGITAL TWIN',
    roomObject: 'The CNC Workstation',
    categories: ['AI & ML', '3D & Digital Twin'],
    sculptureId: 'cnc-machine',
    accentColor: '#d39b5f',
    repoSlug: 'smart-predictive-maintenance-ai',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/smart-predictive-maintenance-ai',
    liveDemoUrl: 'https://saiprasanna7075-prog.github.io/smart-predictive-maintenance-ai/',
    previewImage: '/images/smart-predictive-maintenance-ai.jpg',
    description:
      'An intelligent condition-monitoring and failure diagnosis workstation comparing Ensemble Learning (XGBoost, Random Forest), Maximum-Margin Classification (SVM), and Deep Learning (PyTorch 1D CNN) across 10,000 industrial machine cycles.',
    roomSummary:
      'Industrial CNC 3D digital twin benchmarking XGBoost, Random Forest, SVM, and PyTorch 1D CNN over 10,000 cycles.',
    objectives: [
      'Detect industrial milling spindle failures and tool wear before unplanned downtime.',
      'Compare XGBoost, Random Forest, SVM, and PyTorch Conv1D models rigorously.',
      'Visualize live condition-monitoring telemetry inside a React + Three.js 3D CNC digital twin.'
    ],
    builtItems: [
      'Multi-model ML comparison pipeline (XGBoost, Random Forest, SVM, PyTorch Conv1D).',
      'FastAPI backend serving machine cycle inference and failure diagnostics.',
      'Interactive Three.js 3D CNC milling digital twin workstation in React & TypeScript.',
      'Live GitHub Pages condition-monitoring dashboard.'
    ],
    technologies: ['React', 'TypeScript', 'Three.js', 'PyTorch', 'XGBoost', 'FastAPI', 'Tailwind CSS'],
    kpis: [
      { value: '10,000', label: 'Machine cycles' },
      { value: '98.95%', label: 'XGBoost test acc (README)' },
      { value: '4 Models', label: 'XGB · RF · SVM · 1D CNN' },
      { value: '3D Twin', label: 'Three.js + FastAPI' }
    ],
    resultsNote:
      'Verified public repository with live GitHub Pages dashboard; 98.95% XGBoost test accuracy badge is documented in the repository README.',
    roomTarget: [1.2, 1.55, -1.65],
    roomCamera: [0.6, 2.2, 2.2]
  },
  {
    id: 'hostel-management-system',
    index: 5,
    title: 'Hostel Management System',
    shortTitle: 'Hostel Management',
    domain: 'FULL-STACK · ENTERPRISE SRS',
    statusLabel: '24/7 LIVE',
    roomObject: 'The Campus Model',
    categories: ['Full-Stack'],
    sculptureId: 'hostel-building',
    accentColor: '#3B82F6',
    repoSlug: 'hostel-management-system',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/hostel-management-system',
    liveDemoUrl: 'https://hostel-management-system-eight-sigma.vercel.app',
    previewImage: '/images/hostel-management-system.jpg',
    description:
      'Enterprise-grade Centralized Hostel & Dormitory Management System built to SRS v1.1 compliance with concurrency-safe bed allocation, Ctrl+K command palette, interactive SVG charts, printable fee receipts, 10 reports, and automated test suites.',
    roomSummary:
      'SRS v1.1 compliant Next.js 14 + Prisma + Neon Postgres dormitory platform with 114/114 passing Vitest tests.',
    objectives: [
      'Provide concurrency-safe room & bed allocation and centralized hostel operations.',
      'Achieve full SRS v1.1 compliance across all 20/20 functional requirements.',
      'Back every core module with white-box and black-box automated Vitest suites.'
    ],
    builtItems: [
      'Next.js 14 App Router + TypeScript + Tailwind CSS full-stack platform.',
      '3NF relational schema modeled with Prisma ORM on Neon PostgreSQL.',
      'Ctrl+K command palette, interactive SVG charts, printable fee receipts, and 10 reports.',
      'Automated testing matrix documenting 114/114 passing tests and 84% code coverage.'
    ],
    technologies: ['Next.js 14', 'TypeScript', 'React', 'Prisma ORM', 'Neon PostgreSQL', 'Vitest'],
    kpis: [
      { value: '114/114', label: 'Vitest tests passed' },
      { value: '84%', label: 'Code coverage (README)' },
      { value: '20/20', label: 'SRS v1.1 FRs verified' },
      { value: '10', label: 'Analytical reports' }
    ],
    resultsNote:
      'Verified public repository with 24/7 Vercel deployment; test and SRS counts sourced directly from README.md.',
    roomTarget: [3.35, 1.65, -0.55],
    roomCamera: [1.9, 2.3, 3.3]
  },
  {
    id: 'ai-answer-auditor',
    index: 6,
    title: 'AI Answer Auditor',
    shortTitle: 'AI Answer Auditor',
    domain: 'LLM VERIFICATION · EXTENSION',
    statusLabel: 'EXTENSION + API',
    roomObject: 'The Audit Prism',
    categories: ['AI & ML', 'Full-Stack'],
    sculptureId: 'auditor-core',
    accentColor: '#00E5FF',
    repoSlug: 'ai-answer-auditor',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/ai-answer-auditor',
    liveDemoUrl: null,
    previewImage: '/images/ai-answer-auditor.jpg',
    description:
      'Real-time AI answer verification & error-diagnosis tool for ChatGPT and every AI chatbot—combining a Chrome/Edge Manifest V3 extension, FastAPI backend, Streamlit dashboard, Gemini 2.5 Flash, DuckDuckGo web grounding, and an isolated Math/Python sandbox.',
    roomSummary:
      '4-stage LLM fact-checker & code/math sandbox delivering live Verdict Pills inside ChatGPT, Claude, Gemini & more.',
    objectives: [
      'Catch factual hallucinations, outdated claims, and math/code errors directly inside live AI chats.',
      'Ground atomic claims via live DuckDuckGo search and isolated AST/Python sandbox execution.',
      'Output a 0–100 Accuracy Score, error explanation, verified fix, and improved prompt.'
    ],
    builtItems: [
      'Chrome & Edge Manifest V3 browser extension injecting live Verdict Pills across major AI chats.',
      '4-stage verification pipeline: claim extraction, web/sandbox grounding, Pydantic judge, and fix synthesis.',
      'Local FastAPI verification server (:8765) paired with a Streamlit diagnostic dashboard (:8501).',
      'Deterministic AST math checking and isolated `python -I` code verification.'
    ],
    technologies: ['Python', 'FastAPI', 'Streamlit', 'Gemini 2.5 Flash', 'Chrome/Edge Extension', 'DuckDuckGo'],
    kpis: [
      { value: '4-Stage', label: 'Audit pipeline' },
      { value: 'Manifest V3', label: 'Chrome & Edge ext' },
      { value: 'FastAPI', label: 'Verification API' },
      { value: 'Python -I', label: 'Isolated sandbox' }
    ],
    resultsNote:
      'Verified public repository (saiprasanna7075-prog/ai-answer-auditor) housing the extension, FastAPI API, and Streamlit app.',
    roomTarget: [5.6, 1.55, 1.2],
    roomCamera: [3.5, 2.3, 4.8]
  },
  {
    id: 'carebridge-ai',
    index: 7,
    title: 'CareBridge AI',
    shortTitle: 'CareBridge AI',
    domain: 'ELDERCARE AI · 3D CAREBUDDY',
    statusLabel: 'LIVE PWA',
    roomObject: 'The CareBuddy Capsule',
    categories: ['AI & ML', '3D & Digital Twin', 'Full-Stack'],
    sculptureId: 'carebridge-capsule',
    accentColor: '#10B981',
    repoSlug: 'carebridge-ai',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/carebridge-ai',
    liveDemoUrl: 'https://carebridge-ai-lime.vercel.app',
    previewImage: '/images/carebridge-ai.jpg',
    description:
      '3D CareBuddy Welcome, 6-Language CareMate Voice AI, Smart Medicine Reminders & Emergency SOS Platform for Indian families—combining deterministic Asia/Kolkata medicine schedules, consent-gated family links, encrypted document storage, and WebGL onboarding in Next.js 16 + React 19 + Three.js.',
    roomSummary:
      'Interactive 3D CareBuddy welcome & 6-language eldercare PWA with deterministic IST medicine reminders, CareMate voice AI, and 112 Emergency SOS.',
    objectives: [
      'Connect elderly parents and families with DPDP-aligned explicit consent and revocable 48-hour invite links.',
      'Deliver deterministic Asia/Kolkata medicine schedules, refill alerts, and calm browser voice guidance across 6 Indian languages.',
      'Provide one-tap Emergency SOS with optional location clarity, family escalation, offline persistence, and direct 112 dialing.'
    ],
    builtItems: [
      'Interactive WebGL 3D CareBuddy welcome mascot on /welcome with reduced-motion and sound toggles.',
      '6-language UI & CareMate companion supporting English, Telugu, Tamil, Hindi, Malayalam, and Kannada with non-diagnostic guardrails.',
      'Smart medicine reminder scheduling, daily well-being check-ins, and OCR-assisted Medical Document Locker.',
      'WCAG 2.2 AA elder-friendly flows with Phone/Email 6-digit OTP sign-in and ₹0 free-access architecture.'
    ],
    technologies: ['Next.js 16', 'React 19', 'Three.js', 'TypeScript', 'Tailwind CSS', 'PWA'],
    kpis: [
      { value: '6 Languages', label: 'Multilingual AI UI' },
      { value: '3D CareBuddy', label: 'Three.js welcome' },
      { value: 'IST + 112', label: 'Deterministic SOS' },
      { value: 'WCAG 2.2 AA', label: 'Consent & DPDP' }
    ],
    resultsNote:
      'Verified public GitHub repository (saiprasanna7075-prog/carebridge-ai) paired with live Vercel deployment at carebridge-ai-lime.vercel.app.',
    roomTarget: [0, 1.65, -3.2],
    roomCamera: [0, 2.3, 4.8]
  },
  {
    id: 'mediconnect',
    index: 8,
    title: 'MediConnect 2.0',
    shortTitle: 'MediConnect 2.0',
    domain: 'HEALTHCARE SYSTEMS · QR PASSPORT',
    statusLabel: 'LIVE CLOUD APP',
    roomObject: 'The Health Passport',
    categories: ['Full-Stack'],
    sculptureId: 'mediconnect-passport',
    accentColor: '#0EA5E9',
    repoSlug: 'mediconnect',
    verifiedRepoUrl: 'https://github.com/saiprasanna7075-prog/mediconnect',
    liveDemoUrl: 'https://mediconnect-roan-ten.vercel.app',
    previewImage: '/images/mediconnect.jpg',
    description:
      'Unified Cross-Hospital Patient Medical Identity (MC-YYYY-XXXXX), scannable QR Health Passport, 4,416+ India Hospitals Directory across 26 States & UTs, and zero-trust consent workflow synced across devices via Neon Serverless Postgres.',
    roomSummary:
      'Cross-hospital Digital Medical ID & QR Health Passport with 4,416+ Indian hospitals, zero-trust consent, and Neon Postgres sync.',
    objectives: [
      'Unify fragmented paper hospital folders into one patient-owned MC-YYYY-XXXXX Digital Medical ID and printable QR passport.',
      'Enforce zero-trust clinical file sharing with 6-second consent polling, 30-day or permanent approvals, and audited Break-Glass emergency overrides.',
      'Provide instant hospital discovery across 4,416+ Indian hospitals plus live OpenStreetMap Nominatim lookup and Google Maps routing.'
    ],
    builtItems: [
      'Vercel Functions (/api/auth & /api/sync) with scrypt salted password hashing on Neon Serverless Postgres and Upstash Redis fallback.',
      'QR Health Passport export (qrcode), in-browser QR camera/PNG scanner (jsQR), and clinical Rx PDF export (jsPDF) with allergy warnings.',
      'PAN-India directory indexing 4,416+ hospitals (MC-HOSP-1001 to MC-HOSP-5416) across 26 Indian States & UTs.',
      'Interactive React 19.3 + TypeScript + Tailwind CSS v4 patient, doctor, and hospital governance portals with an instant sandbox demo.'
    ],
    technologies: ['React 19', 'TypeScript', 'Tailwind CSS v4', 'Neon Postgres', 'Vercel Functions', 'jsQR'],
    kpis: [
      { value: '4,416+', label: 'India hospitals' },
      { value: '26 States/UTs', label: 'PAN-India directory' },
      { value: 'MC-ID + QR', label: 'Cross-device sync' },
      { value: 'Zero-Trust', label: 'Consent & Break-Glass' }
    ],
    resultsNote:
      'Verified public GitHub repository (saiprasanna7075-prog/mediconnect) with live Vercel deployment at mediconnect-roan-ten.vercel.app; hospital counts & architecture verified from README.md.',
    roomTarget: [0, 1.65, -3.2],
    roomCamera: [0, 2.3, 4.8]
  }
];
