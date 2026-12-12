import { SkillPlanetConfig } from '../types/portfolio';

export const PROFILE_CONFIG = {
  brandName: 'SAI — THE DIGITAL UNIVERSE',
  fullName: 'SAI PRASANNA ANJANEYULU',
  shortName: 'Sai Prasanna',
  tagline: "I Don't Just Write Code. I Create Worlds.",
  identity: 'AI Developer | 3D Artist | Creative Technologist',
  githubUsername: 'saiprasanna7075-prog',
  githubUrl: 'https://github.com/saiprasanna7075-prog',
  education: {
    degree: 'B.Tech in Computer Science — Artificial Intelligence and Data Science',
    institution: 'Amrita Vishwa Vidyapeetham',
    focus: 'Intelligent systems, signal processing, computer vision, predictive modeling, and interactive 3D graphics.'
  },
  aboutHighlights: [
    {
      label: 'Academic Foundation',
      title: 'Amrita Vishwa Vidyapeetham',
      detail: 'Pursuing B.Tech Computer Science specializing in Artificial Intelligence & Data Science.'
    },
    {
      label: 'Engineering Craft',
      title: 'Applied AI & Full-Stack Systems',
      detail: 'Building end-to-end ML pipelines, computer vision trackers, signal processors, and interactive web platforms.'
    },
    {
      label: 'Creative Technology',
      title: '3D Worlds & Digital Twins',
      detail: 'Combining Three.js, WebGL, Blender modeling, and PBR shaders to turn complex algorithms into visual experiences.'
    },
    {
      label: 'Career Objective',
      title: 'Impactful AI & Interactive Engineering',
      detail: 'Designing human-centric intelligent software across healthcare, sustainability, education, and real-time 3D visualization.'
    }
  ],
  contact: {
    githubUrl: 'https://github.com/saiprasanna7075-prog',
    linkedinUrl: '', // Add your LinkedIn profile URL here when ready
    email: 'saiprasanna7075-prog@users.noreply.github.com', // Replace with your preferred public contact email
    resumeUrl: '', // Add a link to your hosted PDF resume when ready
    closingMessage: 'THE FUTURE IS NOT FOUND. IT IS CREATED.'
  }
};

export const SKILLS_GALAXY: SkillPlanetConfig[] = [
  {
    id: 'python',
    name: 'Python',
    category: 'Core Language',
    color: '#38BDF8',
    accent: '#D4AF37',
    radius: 0.56,
    orbitRadius: 4.8,
    orbitSpeed: 0.42,
    inclination: 0.08,
    summary: 'Used in computer vision, machine learning pipelines, FastAPI backends, and data science workflows.'
  },
  {
    id: 'java',
    name: 'Java',
    category: 'Core Language',
    color: '#F59E0B',
    accent: '#00E5FF',
    radius: 0.48,
    orbitRadius: 6.1,
    orbitSpeed: 0.34,
    inclination: -0.1,
    summary: 'Object-oriented systems programming and algorithmic problem solving.'
  },
  {
    id: 'matlab',
    name: 'MATLAB',
    category: 'Scientific Computing',
    color: '#FB7185',
    accent: '#D4AF37',
    radius: 0.46,
    orbitRadius: 7.3,
    orbitSpeed: 0.29,
    inclination: 0.14,
    summary: 'Signal processing, SVD decomposition, numerical modeling, and engineering simulations.'
  },
  {
    id: 'ai',
    name: 'Artificial Intelligence',
    category: 'Intelligence',
    color: '#00E5FF',
    accent: '#8B5CF6',
    radius: 0.68,
    orbitRadius: 8.8,
    orbitSpeed: 0.24,
    inclination: -0.07,
    hasRing: true,
    summary: 'Autonomous reasoning workflows, LLM verification, and intelligent decision-support architectures.'
  },
  {
    id: 'ml',
    name: 'Machine Learning',
    category: 'Modeling',
    color: '#8B5CF6',
    accent: '#00E5FF',
    radius: 0.64,
    orbitRadius: 10.3,
    orbitSpeed: 0.2,
    inclination: 0.12,
    hasRing: true,
    summary: 'Supervised learning, ensemble methods (Random Forest, XGBoost), KNN, and explainable AI (SHAP).'
  },
  {
    id: 'cv',
    name: 'Computer Vision',
    category: 'Perception',
    color: '#22D3EE',
    accent: '#F5F5F7',
    radius: 0.55,
    orbitRadius: 11.7,
    orbitSpeed: 0.17,
    inclination: -0.14,
    summary: 'Real-time pose estimation, object detection, and motion tracking with YOLOv8, ByteTrack, and MediaPipe.'
  },
  {
    id: 'ds',
    name: 'Data Science',
    category: 'Analytics',
    color: '#10B981',
    accent: '#D4AF37',
    radius: 0.54,
    orbitRadius: 13.1,
    orbitSpeed: 0.14,
    inclination: 0.09,
    summary: 'Exploratory analysis, feature engineering, signal filtering, and visual data storytelling.'
  },
  {
    id: 'blender',
    name: 'Blender',
    category: '3D Art & Modeling',
    color: '#D4AF37',
    accent: '#F97316',
    radius: 0.58,
    orbitRadius: 14.5,
    orbitSpeed: 0.12,
    inclination: -0.09,
    hasRing: true,
    summary: '3D hard-surface & organic modeling, lighting, materials, and GLB/GLTF asset authoring.'
  },
  {
    id: 'threejs',
    name: 'Three.js',
    category: 'Real-Time WebGL',
    color: '#F5F5F7',
    accent: '#00E5FF',
    radius: 0.62,
    orbitRadius: 16.0,
    orbitSpeed: 0.1,
    inclination: 0.15,
    hasRing: true,
    summary: 'Interactive WebGL scenes, PBR lighting, spatial 3D digital twins, and custom shaders.'
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'Engineering Workflow',
    color: '#A78BFA',
    accent: '#F5F5F7',
    radius: 0.5,
    orbitRadius: 17.4,
    orbitSpeed: 0.085,
    inclination: -0.11,
    summary: 'Version control, open-source project hosting, automated CI/CD workflows, and GitHub Pages.'
  }
];
