import { TimelineMilestone, ToolkitColumn } from '../types/portfolio';

export const PROFILE_CONFIG = {
  monogram: 'sp.',
  brandWordmark: 'Sai Prasanna.',
  fullName: 'Sai Prasanna Anjaneyulu',
  shortName: 'Sai Prasanna',
  roleEyebrow: 'AI & DATA SCIENCE · AMRITA VISHWA VIDYAPEETHAM',
  tagline: 'Turning imagination into intelligent systems and code into experiences.',
  identity: 'Architect of Digital Worlds | AI Developer × 3D Artist',
  avatarImage: '/images/github-avatar.png',
  studioImage: '/images/about-studio.jpg',
  githubUsername: 'saiprasanna7075-prog',
  githubUrl: 'https://github.com/saiprasanna7075-prog',
  location: 'India',
  institution: 'Amrita Vishwa Vidyapeetham',
  degree: 'B.Tech Computer Science — Artificial Intelligence & Data Science',
  aboutHeadlineLead: 'Curious about how machines',
  aboutHeadlineAccent: 'learn',
  aboutHeadlineTail: '— and how they hold up in the real world.',
  aboutBio: [
    'I am pursuing my B.Tech in Computer Science (Artificial Intelligence & Data Science) at Amrita Vishwa Vidyapeetham, building at the intersection of applied machine learning, computer vision, full-stack software engineering, and interactive 3D graphics.',
    'From real-time pose-based fall detection with YOLOv8 and MediaPipe to 3D agricultural GIS telemetry, explainable ML laboratories, and concurrency-safe web platforms, every project in this studio corresponds to a verified repository on my GitHub.'
  ],
  aboutMetadata: [
    { label: 'DEGREE', value: 'B.Tech CSE — Artificial Intelligence & Data Science' },
    { label: 'INSTITUTION', value: 'Amrita Vishwa Vidyapeetham' },
    { label: 'FOCUS', value: 'Applied AI · Computer Vision · 3D Digital Twins · Full-Stack' },
    { label: 'GITHUB', value: 'github.com/saiprasanna7075-prog' }
  ],
  toolkit: [
    {
      title: 'AI & Computer Vision',
      items: [
        { name: 'Python & PyTorch', detail: '1D CNN failure modeling, data pipelines, and ML experimentation' },
        { name: 'YOLOv8 · ByteTrack · MediaPipe', detail: 'Multi-person tracking and biomechanical pose estimation' },
        { name: 'XGBoost · Random Forest · SHAP', detail: 'Ensemble benchmarks and explainable feature attribution' },
        { name: 'Google Gemini & Verifiers', detail: 'Claim extraction, multimodal crop diagnostics, and grounding' }
      ]
    },
    {
      title: 'Full-Stack & Systems',
      items: [
        { name: 'TypeScript · React 19 · Next.js 16', detail: 'Responsive interactive interfaces and App Router platforms' },
        { name: 'FastAPI & Streamlit', detail: 'Low-latency inference APIs and diagnostic dashboards' },
        { name: 'Prisma ORM & PostgreSQL', detail: '3NF relational schemas and concurrency-safe transactions' },
        { name: 'Vitest & SRS Verification', detail: 'White-box / black-box automated test suites and traceability' }
      ]
    },
    {
      title: '3D, Visualization & Tooling',
      items: [
        { name: 'Three.js & WebGL', detail: 'Interactive 3D digital twins, GIS terrain, and spatial rooms' },
        { name: 'Blender & GLB Workflows', detail: '3D asset modeling, materials, and studio lighting' },
        { name: 'MATLAB & D3.js', detail: 'Scientific computing and mathematical recovery curves' },
        { name: 'Git & GitHub Pages', detail: 'Version control, open-source documentation, and deployments' }
      ]
    }
  ] as ToolkitColumn[],
  timeline: [
    {
      index: '01',
      year: 'ACADEMICS',
      title: 'Amrita Vishwa Vidyapeetham',
      detail: 'Pursuing B.Tech Computer Science specializing in Artificial Intelligence & Data Science.'
    },
    {
      index: '02',
      year: 'COMPUTER VISION',
      title: 'Fall Detection Pipeline',
      detail: 'Engineered real-time YOLOv8 + ByteTrack + MediaPipe Pose fall alerting with URFD evaluation.'
    },
    {
      index: '03',
      year: 'EXPLAINABLE ML',
      title: 'NeuroML Studio',
      detail: 'Built a 3D interactive ML lab comparing Random Forest & KNN with SHAP explanations.'
    },
    {
      index: '04',
      year: '3D DIGITAL TWIN',
      title: 'Predictive Maintenance AI',
      detail: 'Combined XGBoost, SVM, PyTorch 1D CNN, FastAPI & Three.js for CNC failure diagnosis.'
    },
    {
      index: '05',
      year: 'SPATIAL 3D GIS',
      title: 'AgriShield AI',
      detail: 'Created an autonomous agronomy platform blending 3D topography, D3.js & Gemini.'
    },
    {
      index: '06',
      year: 'SOFTWARE & AI',
      title: 'Hostel Mgmt & Answer Auditor',
      detail: 'Shipped SRS-compliant Next.js/Prisma systems and a live Chrome/Edge AI verification suite.'
    },
    {
      index: '07',
      year: 'ELDERCARE AI · 3D',
      title: 'CareBridge AI',
      detail: 'Launched 3D CareBuddy WebGL welcome, 6-language CareMate voice AI, IST medicine reminders & Emergency SOS.'
    },
    {
      index: '08',
      year: 'HEALTHCARE CLOUD',
      title: 'MediConnect 2.0',
      detail: 'Built cross-hospital MC-ID & QR Health Passports synced with Neon Postgres across 4,416+ Indian hospitals.'
    }
  ] as TimelineMilestone[],
  contact: {
    githubUrl: 'https://github.com/saiprasanna7075-prog',
    email: 'saiprasanna7075-prog@users.noreply.github.com',
    linkedinUrl: '',
    resumeUrl: '',
    closingMessage: 'THE FUTURE IS NOT FOUND. IT IS CREATED.'
  }
};

export const SAIBOT_QA: Array<{ chip: string; reply: string }> = [
  {
    chip: 'Best projects?',
    reply:
      'All 8 featured works correspond to verified public repos: AgriShield AI (3D GIS + Gemini), Smart Predictive Maintenance AI (3D CNC digital twin + XGBoost/PyTorch), NeuroML Studio (3D ML + SHAP), Fall Detection (YOLOv8 + MediaPipe), Hostel Management System (Next.js + 114 Vitest tests), AI Answer Auditor (FastAPI + Chrome/Edge extension), CareBridge AI (3D CareBuddy + 6-language eldercare PWA), and MediConnect 2.0 (QR Health Passport + 4,416+ India hospitals).'
  },
  {
    chip: '3D & ML work?',
    reply:
      'Four flagship builds combine Three.js 3D experiences with AI: AgriShield AI (3D field topography), Smart Predictive Maintenance AI (3D milling workstation), NeuroML Studio (interactive 3D ML laboratory), and CareBridge AI (3D CareBuddy welcome + CareMate voice AI).'
  },
  {
    chip: 'Which skills?',
    reply:
      'Core stack across verified repos: Python, TypeScript, React 19, Next.js 16, Three.js, PyTorch, XGBoost, YOLOv8, MediaPipe, FastAPI, Prisma/PostgreSQL, MATLAB, D3.js, and Blender.'
  },
  {
    chip: 'How to get in touch?',
    reply:
      'Head to Contact or click "Let\'s talk" in the header to reach Sai via GitHub (github.com/saiprasanna7075-prog) or email.'
  }
];
