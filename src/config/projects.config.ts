import { ProjectConfig } from '../types/portfolio';

/**
 * Editable Project Museum Configuration
 * ----------------------------------------------------------------------------
 * - Set `repoSlug` to the exact repository name under `saiprasanna7075-prog`
 *   to bind live GitHub stars, forks, language, and repository links.
 * - Set `glbPath` (e.g., '/models/heart.glb') if you export custom Blender
 *   GLB models into `public/models/` to replace the procedural 3D sculpture.
 * - `repoSlug: null` ensures unverified or unpublished projects never display
 *   fabricated URLs or fabricated benchmark results.
 */

const ringPos = (index: number, total: number, rx = 18, rz = 13): [number, number, number] => {
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(angle) * rx, 0, Math.sin(angle) * rz];
};

export const PROJECTS_CONFIG: ProjectConfig[] = [
  {
    id: 'ecg-svd',
    index: 1,
    title: 'ECG Noise Classification Using SVD',
    shortTitle: 'ECG Noise SVD',
    category: 'Biomedical Signal Processing',
    sculptureId: 'ecg-heart',
    accentColor: '#00E5FF',
    secondaryColor: '#FB7185',
    glbPath: null,
    repoSlug: null,
    liveDemoUrl: null,
    description:
      'Signal processing and machine learning framework analyzing electrocardiogram (ECG) recordings using Singular Value Decomposition (SVD) to isolate physiological heart signals from baseline wander, powerline interference, and motion artifacts.',
    objectives: [
      'Decompose noisy ECG waveforms into orthogonal singular subspaces.',
      'Separate diagnostic QRS morphology from high-frequency and baseline noise components.',
      'Classify noise regimes to improve downstream cardiac signal reliability.'
    ],
    methodology: [
      'Construct Hankel / trajectory matrices from segmented ECG time-series signals.',
      'Apply Singular Value Decomposition (SVD) to inspect singular-value energy decay.',
      'Extract spectral and subspace features to classify noise types and reconstruct clean ECG signals.'
    ],
    technologies: ['MATLAB', 'Python', 'Singular Value Decomposition', 'Digital Signal Processing'],
    resultsNote:
      'Local/academic engineering project — repository link and benchmark metrics are not published on GitHub yet.',
    position: ringPos(0, 11)
  },
  {
    id: 'elder-fall-detection',
    index: 2,
    title: 'Elder Fall Detection',
    shortTitle: 'Elder Fall Detection',
    category: 'Computer Vision & Healthcare Safety',
    sculptureId: 'fall-robot',
    accentColor: '#00E5FF',
    secondaryColor: '#8B5CF6',
    glbPath: null,
    repoSlug: 'fall-detection',
    liveDemoUrl: null,
    description:
      'Vision-based real-time fall detection system engineered with YOLOv8, ByteTrack multi-object tracking, and MediaPipe Pose estimation to monitor human posture and detect sudden fall events.',
    objectives: [
      'Track human subjects reliably across video frames without wearable sensors.',
      'Extract anatomical keypoints to distinguish normal sitting/bending from falls.',
      'Provide real-time spatial posture monitoring for elderly care environments.'
    ],
    methodology: [
      'Detect subjects using YOLOv8 and maintain persistent tracking IDs via ByteTrack.',
      'Estimate skeletal pose landmarks through MediaPipe Pose.',
      'Analyze vertical velocity, torso angle, and bounding-box aspect shifts over time.'
    ],
    technologies: ['Python', 'YOLOv8', 'ByteTrack', 'MediaPipe Pose', 'OpenCV'],
    resultsNote:
      'Public repository available on GitHub; quantitative accuracy benchmarks can be documented in the repo README.',
    position: ringPos(1, 11)
  },
  {
    id: 'wine-quality-prediction',
    index: 3,
    title: 'Wine Quality Prediction',
    shortTitle: 'Wine Quality ML',
    category: 'Explainable Machine Learning (NeuroML Studio)',
    sculptureId: 'wine-ml',
    accentColor: '#8B5CF6',
    secondaryColor: '#D4AF37',
    glbPath: null,
    repoSlug: 'neuroml-studio',
    liveDemoUrl: 'https://saiprasanna7075-prog.github.io/neuroml-studio/',
    description:
      'Flagship ML pipeline inside NeuroML Studio exploring physicochemical wine quality prediction using Random Forest and K-Nearest Neighbors with interactive 3D visualization and SHAP feature-importance explanations.',
    objectives: [
      'Predict wine quality scores from physicochemical measurements (acidity, alcohol, sulphates, pH).',
      'Compare Random Forest and K-Nearest Neighbors behavior across red, white, and combined datasets.',
      'Explain individual predictions transparently using SHAP feature attribution.'
    ],
    methodology: [
      'Preprocess and scale red/white physicochemical datasets in Python & Jupyter/Colab.',
      'Train and compare Random Forest and K-Nearest Neighbors classifiers/regressors.',
      'Surface decision behavior and feature importance in an interactive 3D web laboratory.'
    ],
    technologies: ['TypeScript', 'Python', 'Random Forest', 'KNN', 'SHAP', 'Three.js'],
    resultsNote:
      'Live interactive 3D web application and Colab notebook are published in the neuroml-studio repository.',
    position: ringPos(2, 11)
  },
  {
    id: 'carebridge-ai',
    index: 4,
    title: 'CareBridge AI',
    shortTitle: 'CareBridge AI',
    category: 'Intelligent Healthcare Interoperability',
    sculptureId: 'carebridge-capsule',
    accentColor: '#FB7185',
    secondaryColor: '#00E5FF',
    glbPath: null,
    repoSlug: 'mediconnect',
    liveDemoUrl: 'https://mediconnect-roan-ten.vercel.app',
    description:
      'Digital healthcare bridge and unified cross-hospital patient medical identity concept (connected with MediConnect) featuring scannable QR medical cards and doctor-patient interoperability across 4,416+ PAN-India hospitals.',
    objectives: [
      'Unify fragmented patient medical records under an accessible digital health identity.',
      'Enable rapid emergency scan-and-verify access via QR patient identity cards.',
      'Streamline doctor-patient interoperability across hospital networks.'
    ],
    methodology: [
      'Architect responsive clinical and patient portals with React 19, TypeScript, and Vite.',
      'Model cross-hospital identity schemas and scannable QR patient card workflows.',
      'Deploy live web interface on Vercel for instant clinical accessibility testing.'
    ],
    technologies: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'QR Identity'],
    resultsNote:
      'Mapped to public repository mediconnect (live demo hosted on Vercel). Update repoSlug in projects.config.ts if CareBridge AI moves to a separate repo.',
    position: ringPos(3, 11)
  },
  {
    id: 'resiliencenet-ai',
    index: 5,
    title: 'ResilienceNet AI',
    shortTitle: 'ResilienceNet AI',
    category: 'Disaster Response & Geo-Intelligence',
    sculptureId: 'resilience-earth',
    accentColor: '#00E5FF',
    secondaryColor: '#D4AF37',
    glbPath: null,
    repoSlug: null,
    liveDemoUrl: null,
    description:
      'AI-assisted disaster resilience and emergency coordination architecture designed to integrate geospatial weather telemetry, satellite communication concepts, and autonomous rescue routing.',
    objectives: [
      'Visualize multi-region disaster risk and weather anomalies on a global spatial canvas.',
      'Coordinate emergency signal routing and rescue drone dispatch concepts.',
      'Support rapid situational awareness during critical response windows.'
    ],
    methodology: [
      'Combine geospatial telemetry layers with predictive risk-scoring modules.',
      'Model autonomous rescue routing nodes and satellite relay topologies.',
      'Present situational intelligence in a real-time 3D globe interface.'
    ],
    technologies: ['Python', 'Artificial Intelligence', 'Geospatial Modeling', 'Three.js'],
    resultsNote:
      'Concept & engineering project — repository URL and field metrics are not yet published on GitHub.',
    position: ringPos(4, 11)
  },
  {
    id: 'rainwater-micro-power',
    index: 6,
    title: 'Rainwater Micro Power Generator',
    shortTitle: 'Rainwater Micro Power',
    category: 'Renewable Micro-Hydro Engineering',
    sculptureId: 'rain-turbine',
    accentColor: '#00E5FF',
    secondaryColor: '#8B5CF6',
    glbPath: null,
    repoSlug: null,
    liveDemoUrl: null,
    description:
      'Sustainable micro-hydro energy harvesting design converting rooftop rainwater runoff into clean electrical power via a compact transparent turbine assembly and micro-generator stage.',
    objectives: [
      'Capture gravitational potential energy from residential and campus rainwater downspouts.',
      'Maximize low-head rotor efficiency using curved turbine blade geometry.',
      'Condition harvested micro-power for low-wattage sensors and emergency lighting.'
    ],
    methodology: [
      'Design fluid-channeling housing and curved Pelton/impeller-inspired rotor blades.',
      'Analyze flow rate vs. rotational torque and generator output characteristics.',
      'Prototype modular filtration and energy storage integration.'
    ],
    technologies: ['Micro-Hydro Mechanics', 'CAD / 3D Modeling', 'Power Electronics', 'MATLAB'],
    resultsNote:
      'Hardware & sustainability engineering project — measured watt-hour yields depend on physical rainfall head and are not fabricated here.',
    position: ringPos(5, 11)
  },
  {
    id: 'polymer-property-prediction',
    index: 7,
    title: 'Polymer Property Prediction',
    shortTitle: 'Polymer Property AI',
    category: 'Materials Informatics & ML',
    sculptureId: 'polymer-chain',
    accentColor: '#8B5CF6',
    secondaryColor: '#00E5FF',
    glbPath: null,
    repoSlug: null,
    liveDemoUrl: null,
    description:
      'Machine learning materials-informatics workflow predicting key physicochemical and thermal properties of polymers directly from monomer molecular representations and chain descriptors.',
    objectives: [
      'Map SMILES / monomer structural features to macroscopic polymer properties.',
      'Accelerate material screening prior to costly laboratory synthesis.',
      'Interpret molecular descriptors driving thermal and mechanical stability.'
    ],
    methodology: [
      'Featurize polymer repeat units using chemical descriptors and molecular fingerprints.',
      'Train regression models with cross-validation to predict target polymer properties.',
      'Evaluate feature contributions across chain composition and functional groups.'
    ],
    technologies: ['Python', 'Machine Learning', 'Data Science', 'Materials Informatics'],
    resultsNote:
      'Research & modeling project — repository URL and dataset validation scores can be linked once published.',
    position: ringPos(6, 11)
  },
  {
    id: 'farmers-advisory',
    index: 8,
    title: 'Farmers Advisory',
    shortTitle: 'Farmers Advisory',
    category: 'Precision Agriculture & Spatial AI',
    sculptureId: 'farmers-plant',
    accentColor: '#10B981',
    secondaryColor: '#00E5FF',
    glbPath: null,
    repoSlug: 'agrishield-ai',
    liveDemoUrl: null,
    description:
      'Autonomous AI Agronomy & Spatial 3D GIS Platform (AgriShield AI) powered by Google Gemini, Three.js, React 19, and D3.js for crop health inspection, NDVI spatial analysis, and pest advisory.',
    objectives: [
      'Deliver actionable crop health and pest advisory to farmers through intuitive visuals.',
      'Combine spatial 3D GIS terrain mapping with NDVI vegetation insights.',
      'Leverage multimodal AI for leaf inspection and localized agronomic guidance.'
    ],
    methodology: [
      'Build interactive 3D spatial GIS field views using Three.js, React 19, and D3.js.',
      'Integrate Google Gemini for intelligent agronomic reasoning and pest diagnosis.',
      'Structure modular NDVI and crop advisory dashboards in TypeScript.'
    ],
    technologies: ['TypeScript', 'React 19', 'Google Gemini', 'Three.js', 'D3.js', 'GIS'],
    resultsNote:
      'Publicly hosted under the agrishield-ai repository on GitHub.',
    position: ringPos(7, 11)
  },
  {
    id: 'career-assistance-platform',
    index: 9,
    title: 'Career Assistance Platform',
    shortTitle: 'Career Assistance AI',
    category: 'AI Career Intelligence',
    sculptureId: 'career-briefcase',
    accentColor: '#D4AF37',
    secondaryColor: '#00E5FF',
    glbPath: null,
    repoSlug: null,
    liveDemoUrl: null,
    description:
      'Intelligent career guidance and resume-matching platform connecting student skill graphs, AI-generated career pathway recommendations, and role readiness insights.',
    objectives: [
      'Analyze resumes against industry role competencies to surface actionable skill gaps.',
      'Generate personalized learning roadmaps and career path recommendations.',
      'Connect candidate profiles with relevant technical domains and organizations.'
    ],
    methodology: [
      'Parse structured resume skills and project portfolios using NLP embeddings.',
      'Score alignment against target engineering roles and recommend growth milestones.',
      'Present recommendations inside an interactive career matching dashboard.'
    ],
    technologies: ['Python', 'NLP', 'Artificial Intelligence', 'Full-Stack Web'],
    resultsNote:
      'Platform architecture project — repository URL can be attached in projects.config.ts when published.',
    position: ringPos(8, 11)
  },
  {
    id: 'protein-protein-interaction',
    index: 10,
    title: 'Protein-Protein Interaction Network',
    shortTitle: 'PPI Network AI',
    category: 'Bioinformatics & Graph Intelligence',
    sculptureId: 'protein-network',
    accentColor: '#00E5FF',
    secondaryColor: '#D4AF37',
    glbPath: null,
    repoSlug: null,
    liveDemoUrl: null,
    description:
      'Computational biology and graph-analysis project modeling Protein-Protein Interaction (PPI) networks to identify hub proteins, functional modules, and biological pathway interactions.',
    objectives: [
      'Construct topological interaction graphs from biological protein association data.',
      'Identify critical hub proteins and densely connected functional complexes.',
      'Visualize multi-protein biological pathways in interactive 3D graph space.'
    ],
    methodology: [
      'Model protein pairs as weighted biological graphs and compute centrality metrics.',
      'Apply clustering and machine learning link-prediction techniques on network embeddings.',
      'Inspect structural connectivity across cellular interaction pathways.'
    ],
    technologies: ['Python', 'Bioinformatics', 'Graph Analytics', 'Machine Learning'],
    resultsNote:
      'Computational biology research project — repository and graph evaluation metrics are not yet published.',
    position: ringPos(9, 11)
  },
  {
    id: 'academic-exam-result-management',
    index: 11,
    title: 'Academic Exam Result Management',
    shortTitle: 'Exam Result System',
    category: 'Academic Software Engineering',
    sculptureId: 'academic-cap',
    accentColor: '#D4AF37',
    secondaryColor: '#8B5CF6',
    glbPath: null,
    repoSlug: null,
    liveDemoUrl: null,
    description:
      'Structured academic examination and grade-management system designed for secure score entry, GPA/CGPA computation, student transcript generation, and faculty administration.',
    objectives: [
      'Automate grade calculation, credit weighting, and semester transcript generation.',
      'Enforce role-based separation between faculty grading and student result lookup.',
      'Maintain auditable, accurate academic records across cohorts.'
    ],
    methodology: [
      'Design normalized relational schemas for courses, enrollments, assessments, and grades.',
      'Implement deterministic GPA calculation and transcript validation workflows.',
      'Build clean administrative and student portals.'
    ],
    technologies: ['Java', 'Python', 'Relational Databases', 'Software Engineering'],
    resultsNote:
      'Academic software project — link the GitHub repository in projects.config.ts if published later.',
    position: ringPos(10, 11)
  }
];
