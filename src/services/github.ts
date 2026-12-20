import { EnrichedProject, GitHubRepo } from '../types/portfolio';
import { PROFILE_CONFIG } from '../config/profile.config';
import { APPROVED_REPO_SLUGS, PROJECTS_CONFIG } from '../config/projects.config';

const CACHE_KEY = 'sai_editorial_github_repos_v5';
const CACHE_TTL_MS = 1000 * 60 * 15;

const APPROVED_SET = new Set<string>(APPROVED_REPO_SLUGS);

export const VERIFIED_FALLBACK_REPOS: GitHubRepo[] = [
  {
    id: 1,
    name: 'agrishield-ai',
    full_name: 'saiprasanna7075-prog/agrishield-ai',
    description:
      '🌾 Autonomous AI Agronomy & Spatial 3D GIS Platform powered by Google Gemini, Three.js, React 19, and D3.js',
    html_url: 'https://github.com/saiprasanna7075-prog/agrishield-ai',
    homepage: null,
    language: 'TypeScript',
    stargazers_count: 1,
    forks_count: 0,
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 2,
    name: 'neuroml-studio',
    full_name: 'saiprasanna7075-prog/neuroml-studio',
    description: null,
    html_url: 'https://github.com/saiprasanna7075-prog/neuroml-studio',
    homepage: 'https://saiprasanna7075-prog.github.io/neuroml-studio/',
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 3,
    name: 'fall-detection',
    full_name: 'saiprasanna7075-prog/fall-detection',
    description: 'Vision-based real-time fall detection system using YOLOv8, ByteTrack, and MediaPipe Pose',
    html_url: 'https://github.com/saiprasanna7075-prog/fall-detection',
    homepage: null,
    language: 'Python',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 4,
    name: 'smart-predictive-maintenance-ai',
    full_name: 'saiprasanna7075-prog/smart-predictive-maintenance-ai',
    description:
      '⚙️ Multi-Model Machine Learning & 3D Digital Twin Workstation for Industrial Milling Machine Failure Recognition',
    html_url: 'https://github.com/saiprasanna7075-prog/smart-predictive-maintenance-ai',
    homepage: null,
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 5,
    name: 'hostel-management-system',
    full_name: 'saiprasanna7075-prog/hostel-management-system',
    description:
      '🏢 Centralized Hostel & Dormitory Management System (SRS v1.1 Compliant with Full White-Box & Black-Box Testing Suites)',
    html_url: 'https://github.com/saiprasanna7075-prog/hostel-management-system',
    homepage: 'https://hostel-management-system-eight-sigma.vercel.app',
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 6,
    name: 'ai-answer-auditor',
    full_name: 'saiprasanna7075-prog/ai-answer-auditor',
    description:
      'Real-time AI answer verification & error-diagnosis tool for ChatGPT and every AI chatbot (Chrome/Edge extension, FastAPI, Streamlit, Gemini 2.5 Flash, DuckDuckGo, and Math/Python sandbox)',
    html_url: 'https://github.com/saiprasanna7075-prog/ai-answer-auditor',
    homepage: null,
    language: 'Python',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-01-01T00:00:00Z',
    fork: false
  },
  {
    id: 7,
    name: 'carebridge-ai',
    full_name: 'saiprasanna7075-prog/carebridge-ai',
    description:
      '💚 CareBridge AI — 3D CareBuddy Welcome, 6-Language CareMate Voice AI, Smart Medicine Reminders & Emergency SOS Platform for India (Next.js 16 + React 19 + Three.js)',
    html_url: 'https://github.com/saiprasanna7075-prog/carebridge-ai',
    homepage: 'https://carebridge-ai-lime.vercel.app',
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-12-20T14:27:19Z',
    fork: false
  },
  {
    id: 8,
    name: 'mediconnect',
    full_name: 'saiprasanna7075-prog/mediconnect',
    description:
      'MediConnect 2.0 — Unified Cross-Hospital Patient Medical Identity, 4,416+ India Hospitals Directory, Real QR Cards & Neon Postgres Sync',
    html_url: 'https://github.com/saiprasanna7075-prog/mediconnect',
    homepage: 'https://mediconnect-roan-ten.vercel.app',
    language: 'TypeScript',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-12-20T15:03:26Z',
    fork: false
  }
];

export interface GitHubFetchResult {
  approvedRepos: GitHubRepo[];
  allPublicRepos: GitHubRepo[];
  source: 'live' | 'cache' | 'fallback';
}

export async function fetchGitHubRepos(username = PROFILE_CONFIG.githubUsername): Promise<GitHubFetchResult> {
  try {
    const cachedRaw = sessionStorage.getItem(CACHE_KEY);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as {
        timestamp: number;
        allPublicRepos: GitHubRepo[];
      };
      if (Date.now() - parsed.timestamp < CACHE_TTL_MS && Array.isArray(parsed.allPublicRepos)) {
        return {
          approvedRepos: parsed.allPublicRepos.filter((r) => APPROVED_SET.has(r.name.toLowerCase())),
          allPublicRepos: parsed.allPublicRepos,
          source: 'cache'
        };
      }
    }
  } catch {
    // Ignore storage access errors
  }

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
      { headers: { Accept: 'application/vnd.github+json' } }
    );
    if (!response.ok) {
      throw new Error(`GitHub API returned ${response.status}`);
    }

    const data = (await response.json()) as GitHubRepo[];
    const allPublicRepos = data.filter((r) => r.name.toLowerCase() !== username.toLowerCase());
    const approvedRepos = allPublicRepos.filter((r) => APPROVED_SET.has(r.name.toLowerCase()));

    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), allPublicRepos }));
    } catch {
      // Ignore quota errors
    }

    return { approvedRepos, allPublicRepos, source: 'live' };
  } catch {
    return {
      approvedRepos: VERIFIED_FALLBACK_REPOS,
      allPublicRepos: VERIFIED_FALLBACK_REPOS,
      source: 'fallback'
    };
  }
}

export function enrichProjectsWithGitHub(approvedRepos: GitHubRepo[]): EnrichedProject[] {
  const byName = new Map(approvedRepos.map((r) => [r.name.toLowerCase(), r]));

  return PROJECTS_CONFIG.map((proj) => {
    const matched = byName.get(proj.repoSlug.toLowerCase()) ?? null;
    const githubUrl = matched ? matched.html_url : proj.verifiedRepoUrl;
    const resolvedLiveUrl = matched?.homepage ? matched.homepage : proj.liveDemoUrl;

    return {
      ...proj,
      githubRepo: matched,
      githubUrl,
      resolvedLiveUrl
    };
  });
}
