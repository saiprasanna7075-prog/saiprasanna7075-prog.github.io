import { EnrichedProject, GitHubRepo } from '../types/portfolio';
import { PROFILE_CONFIG } from '../config/profile.config';
import { PROJECTS_CONFIG } from '../config/projects.config';

const CACHE_KEY = 'sai_universe_github_repos_v1';
const CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes

/**
 * Verified fallback snapshot of public repositories from github.com/saiprasanna7075-prog
 * used only when the GitHub REST API is offline or rate-limited.
 */
export const FALLBACK_REPOS: GitHubRepo[] = [
  {
    id: 1,
    name: 'agrishield-ai',
    full_name: 'saiprasanna7075-prog/agrishield-ai',
    description:
      'Autonomous AI Agronomy & Spatial 3D GIS Platform powered by Google Gemini, Three.js, React 19, and D3.js',
    html_url: 'https://github.com/saiprasanna7075-prog/agrishield-ai',
    homepage: null,
    language: 'TypeScript',
    stargazers_count: 1,
    forks_count: 0,
    topics: ['agritech', 'gemini-ai', 'gis', 'ndvi', 'react19', 'threejs', 'typescript'],
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 2,
    name: 'smart-predictive-maintenance-ai',
    full_name: 'saiprasanna7075-prog/smart-predictive-maintenance-ai',
    description:
      'Multi-Model Machine Learning & 3D Digital Twin Workstation for Industrial Milling Machine Failure Recognition',
    html_url: 'https://github.com/saiprasanna7075-prog/smart-predictive-maintenance-ai',
    homepage: null,
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    topics: ['digital-twin', 'machine-learning', 'pytorch', 'threejs', 'xgboost'],
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 3,
    name: 'neuroml-studio',
    full_name: 'saiprasanna7075-prog/neuroml-studio',
    description:
      'The 3D Interactive Machine Learning Laboratory — Flagship: Wine Quality Prediction with Random Forest & KNN',
    html_url: 'https://github.com/saiprasanna7075-prog/neuroml-studio',
    homepage: 'https://saiprasanna7075-prog.github.io/neuroml-studio/',
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    topics: ['machine-learning', 'shap', 'threejs', 'typescript'],
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 4,
    name: 'ai-answer-auditor',
    full_name: 'saiprasanna7075-prog/ai-answer-auditor',
    description:
      'Real-time AI answer verification & error-diagnosis tool for ChatGPT and AI chatbots (FastAPI, Gemini 2.5 Flash)',
    html_url: 'https://github.com/saiprasanna7075-prog/ai-answer-auditor',
    homepage: null,
    language: 'Python',
    stargazers_count: 0,
    forks_count: 0,
    topics: ['fastapi', 'gemini', 'python'],
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 5,
    name: 'mediconnect',
    full_name: 'saiprasanna7075-prog/mediconnect',
    description:
      'Unified Cross-Hospital Patient Medical Identity, 4,416+ PAN-India Hospitals, Scannable QR Cards & Doctor-Patient Interoperability',
    html_url: 'https://github.com/saiprasanna7075-prog/mediconnect',
    homepage: 'https://mediconnect-roan-ten.vercel.app',
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    topics: ['healthcare', 'medical-records', 'qr-code', 'react', 'typescript'],
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 6,
    name: 'fall-detection',
    full_name: 'saiprasanna7075-prog/fall-detection',
    description: 'Vision-based real-time fall detection system using YOLOv8, ByteTrack, and MediaPipe Pose',
    html_url: 'https://github.com/saiprasanna7075-prog/fall-detection',
    homepage: null,
    language: 'Python',
    stargazers_count: 0,
    forks_count: 0,
    topics: ['yolov8', 'bytetrack', 'mediapipe', 'python'],
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 7,
    name: 'hostel-management-system',
    full_name: 'saiprasanna7075-prog/hostel-management-system',
    description:
      'Centralized Hostel & Dormitory Management System (SRS v1.1 Compliant with Full White-Box & Black-Box Testing Suites)',
    html_url: 'https://github.com/saiprasanna7075-prog/hostel-management-system',
    homepage: 'https://hostel-management-system-eight-sigma.vercel.app',
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    topics: ['nextjs', 'prisma', 'sqlite', 'typescript', 'vitest'],
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  }
];

export interface GitHubFetchResult {
  repos: GitHubRepo[];
  source: 'live' | 'cache' | 'fallback';
}

export async function fetchGitHubRepos(username = PROFILE_CONFIG.githubUsername): Promise<GitHubFetchResult> {
  try {
    const cachedRaw = sessionStorage.getItem(CACHE_KEY);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as { timestamp: number; repos: GitHubRepo[] };
      if (Date.now() - parsed.timestamp < CACHE_TTL_MS && Array.isArray(parsed.repos)) {
        return { repos: parsed.repos, source: 'cache' };
      }
    }
  } catch {
    // Ignore storage access errors in private browsing
  }

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
      {
        headers: {
          Accept: 'application/vnd.github+json'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub API returned ${response.status}`);
    }

    const data = (await response.json()) as GitHubRepo[];
    const cleaned = data.filter((r) => r.name.toLowerCase() !== username.toLowerCase());

    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), repos: cleaned }));
    } catch {
      // Ignore storage quota errors
    }

    return { repos: cleaned, source: 'live' };
  } catch {
    return { repos: FALLBACK_REPOS, source: 'fallback' };
  }
}

export function enrichProjectsWithGitHub(repos: GitHubRepo[]): EnrichedProject[] {
  const byName = new Map(repos.map((r) => [r.name.toLowerCase(), r]));

  return PROJECTS_CONFIG.map((proj) => {
    const matched = proj.repoSlug ? byName.get(proj.repoSlug.toLowerCase()) ?? null : null;
    const githubUrl = matched
      ? matched.html_url
      : proj.repoSlug
        ? `${PROFILE_CONFIG.githubUrl}/${proj.repoSlug}`
        : null;
    const resolvedLiveUrl = proj.liveDemoUrl || (matched?.homepage ? matched.homepage : null);

    return {
      ...proj,
      githubRepo: matched,
      githubUrl,
      resolvedLiveUrl
    };
  });
}
