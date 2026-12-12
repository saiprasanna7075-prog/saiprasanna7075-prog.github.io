export type QualityLevel = 'low' | 'medium' | 'high' | 'ultra';

export type SectionId = 'welcome' | 'exhibition' | 'about' | 'skills' | 'contact';

export type SculptureId =
  | 'ecg-heart'
  | 'fall-robot'
  | 'wine-ml'
  | 'carebridge-capsule'
  | 'resilience-earth'
  | 'rain-turbine'
  | 'polymer-chain'
  | 'farmers-plant'
  | 'career-briefcase'
  | 'protein-network'
  | 'academic-cap';

export interface ProjectConfig {
  id: string;
  index: number;
  title: string;
  shortTitle: string;
  category: string;
  sculptureId: SculptureId;
  accentColor: string;
  secondaryColor: string;
  /** Optional path under public/models/*.glb for Blender-exported GLTF/GLB overrides */
  glbPath?: string | null;
  /** Exact GitHub repository name under the configured owner, or null if not yet published */
  repoSlug: string | null;
  /** Optional verified live demo URL, or null */
  liveDemoUrl: string | null;
  description: string;
  objectives: string[];
  methodology: string[];
  technologies: string[];
  /** Verified results or honest status note when benchmarks/results are not published */
  resultsNote: string;
  screenshots?: string[];
  position: [number, number, number];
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
  githubUrl: string | null;
  resolvedLiveUrl: string | null;
}

export interface SkillPlanetConfig {
  id: string;
  name: string;
  category: string;
  color: string;
  accent: string;
  radius: number;
  orbitRadius: number;
  orbitSpeed: number;
  inclination: number;
  hasRing?: boolean;
  summary: string;
}
