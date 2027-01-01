export type ThemeMode = 'dark' | 'light';

export type StudioEnvironment = 'morning' | 'sunset' | 'night' | 'rain';

export type QualityLevel = 'low' | 'medium' | 'high' | 'ultra';

export type RouteView = 'home' | 'work' | 'about' | 'notes' | 'contact' | 'case-study' | 'resume';

export type ProjectCategory =
  | 'AI & ML'
  | '3D & Digital Twin'
  | 'Computer Vision'
  | 'Full-Stack';

export type SculptureId =
  | 'agri-landscape'
  | 'neural-brain'
  | 'fall-robot'
  | 'cnc-machine'
  | 'hostel-building'
  | 'auditor-core'
  | 'carebridge-capsule'
  | 'mediconnect-passport';

export type ApprovedRepoSlug =
  | 'agrishield-ai'
  | 'neuroml-studio'
  | 'fall-detection'
  | 'smart-predictive-maintenance-ai'
  | 'hostel-management-system'
  | 'ai-answer-auditor'
  | 'carebridge-ai'
  | 'mediconnect';

export interface ProjectKPI {
  value: string;
  label: string;
}

export interface ProjectConfig {
  id: string;
  index: number;
  title: string;
  shortTitle: string;
  domain: string;
  statusLabel: string;
  roomObject: string;
  categories: ProjectCategory[];
  sculptureId: SculptureId;
  accentColor: string;
  repoSlug: ApprovedRepoSlug;
  verifiedRepoUrl: string;
  liveDemoUrl: string | null;
  previewImage: string;
  description: string;
  roomSummary: string;
  objectives: string[];
  builtItems: string[];
  technologies: string[];
  kpis: ProjectKPI[];
  resultsNote: string;
  roomTarget: [number, number, number];
  roomCamera: [number, number, number];
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  updated_at: string;
  fork: boolean;
}

export interface EnrichedProject extends ProjectConfig {
  githubRepo: GitHubRepo | null;
  githubUrl: string;
  resolvedLiveUrl: string | null;
}

export interface TimelineMilestone {
  index: string;
  year: string;
  title: string;
  detail: string;
}

export interface ToolkitColumn {
  title: string;
  items: Array<{ name: string; detail: string }>;
}
