export type QualityLevel = 'low' | 'medium' | 'high' | 'ultra';

export type SectionId = 'welcome' | 'exhibition' | 'about' | 'skills' | 'contact';

export type SculptureId =
  | 'agri-landscape'
  | 'neural-brain'
  | 'fall-robot'
  | 'cnc-machine'
  | 'hostel-building'
  | 'auditor-core';

export type ApprovedRepoSlug =
  | 'agrishield-ai'
  | 'neuroml-studio'
  | 'fall-detection'
  | 'smart-predictive-maintenance-ai'
  | 'hostel-management-system'
  | 'ai-answer-auditor';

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
  /** Verified approved repository slug under saiprasanna7075-prog */
  repoSlug: ApprovedRepoSlug;
  /** Verified repository URL */
  verifiedRepoUrl: string;
  /** Verified live demo URL from repository metadata or README, or null */
  liveDemoUrl: string | null;
  description: string;
  objectives: string[];
  methodology: string[];
  technologies: string[];
  /** Verified status/notes sourced strictly from the GitHub repository & README */
  resultsNote: string;
  verificationNote?: string | null;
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
  githubUrl: string;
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
