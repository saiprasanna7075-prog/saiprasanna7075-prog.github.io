import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ExternalLink, GitFork, RefreshCw, Search, Star, X } from 'lucide-react';
import { GitHubIcon } from './BrandIcons';
import { GitHubRepo } from '../../types/portfolio';
import { PROFILE_CONFIG } from '../../config/profile.config';
import { APPROVED_REPO_SLUGS } from '../../config/projects.config';

interface GitHubDrawerProps {
  open: boolean;
  onClose: () => void;
  repos: GitHubRepo[];
  source: 'live' | 'cache' | 'fallback';
  loading: boolean;
  onRefresh: () => void;
}

const APPROVED_SET = new Set<string>(APPROVED_REPO_SLUGS);

export const GitHubDrawer: React.FC<GitHubDrawerProps> = ({
  open,
  onClose,
  repos,
  source,
  loading,
  onRefresh
}) => {
  const [query, setQuery] = useState('');

  const filteredRepos = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? repos.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            (r.description ?? '').toLowerCase().includes(q) ||
            (r.language ?? '').toLowerCase().includes(q)
        )
      : repos;
    // Put the 6 exhibition-approved repositories first
    return [...list].sort(
      (a, b) =>
        Number(APPROVED_SET.has(b.name.toLowerCase())) -
        Number(APPROVED_SET.has(a.name.toLowerCase()))
    );
  }, [repos, query]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel flex h-full w-full max-w-lg flex-col p-6"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2 font-mono-tech text-xs text-[#00E5FF]">
                  <GitHubIcon className="h-4 w-4" />
                  <span>@{PROFILE_CONFIG.githubUsername}</span>
                  <span className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] uppercase text-[#D4AF37]">
                    {source}
                  </span>
                </div>
                <h2 className="mt-1 font-display text-lg font-bold text-[#F5F5F7]">
                  Public GitHub Repositories ({repos.length})
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onRefresh}
                  className="rounded-full border border-white/15 p-2 text-[#F5F5F7]/75 hover:border-[#00E5FF] hover:text-[#00E5FF] cursor-pointer"
                  title="Refresh from GitHub REST API"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-white/15 p-2 text-[#F5F5F7]/75 hover:border-white/40 cursor-pointer"
                  aria-label="Close GitHub Drawer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#00E5FF]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search verified GitHub repositories..."
                className="w-full rounded-xl border border-white/15 bg-white/5 py-2 pl-9 pr-3 font-mono-tech text-xs text-[#F5F5F7] placeholder:text-[#F5F5F7]/40 focus:border-[#00E5FF] focus:outline-none"
              />
            </div>

            <div className="custom-scroll mt-3 flex-1 space-y-3 overflow-y-auto pr-1">
              {filteredRepos.map((repo) => {
                const isApproved = APPROVED_SET.has(repo.name.toLowerCase());
                return (
                  <div
                    key={repo.id}
                    className={`rounded-2xl border p-4 transition ${
                      isApproved
                        ? 'border-[#00E5FF]/30 bg-[#00E5FF]/[0.04] hover:border-[#00E5FF]/60'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-display text-sm font-bold text-[#00E5FF] hover:underline"
                        >
                          {repo.name}
                        </a>
                        {isApproved && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#10b981]/40 bg-[#10b981]/15 px-2 py-0.5 font-mono-tech text-[10px] text-[#6ee7b7]">
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            3D Exhibit
                          </span>
                        )}
                      </div>
                    <div className="flex items-center gap-3 font-mono-tech text-xs text-[#F5F5F7]/75">
                      {repo.language && (
                        <span className="rounded bg-white/10 px-2 py-0.5 text-[10px]">
                          {repo.language}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-[#D4AF37]" />
                        {repo.stargazers_count}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="h-3.5 w-3.5 text-[#00E5FF]" />
                        {repo.forks_count}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F5F5F7]/75">
                    {repo.description || 'No description provided in repository metadata.'}
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#F5F5F7]/85 hover:text-[#00E5FF]"
                    >
                      <GitHubIcon className="h-3 w-3" /> Repository
                    </a>
                    {repo.homepage && (
                      <a
                        href={repo.homepage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#D4AF37] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" /> Live Demo
                      </a>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
