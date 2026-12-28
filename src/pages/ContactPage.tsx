import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.config';
import { RouteView } from '../types/portfolio';
import { EditorialFooter } from '../components/editorial/EditorialFooter';

interface ContactPageProps {
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const { githubUrl, email, closingMessage } = PROFILE_CONFIG.contact;
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] pt-28 text-[var(--ink)]">
      <section className="mx-auto max-w-6xl px-6 pb-24 md:px-10">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.16em] text-[var(--soft)] uppercase">
          <span className="animate-dot-pulse h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          CONTACT
        </div>

        <h1 className="mt-4 max-w-4xl font-display text-5xl font-normal leading-[0.95] tracking-[-0.03em] sm:text-7xl md:text-8xl">
          The door <em>is open.</em>
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--soft)]">
          {PROFILE_CONFIG.degree} at {PROFILE_CONFIG.institution}. Open to collaborations across
          applied AI, computer vision, 3D WebGL engineering, and full-stack software systems.
        </p>

        {/* Big Display Email Row + Copy Pill (Exact Sai Hardhik layout) */}
        <div className="mt-12 flex flex-wrap items-center gap-4 border-y border-[var(--line)] py-8">
          <a
            href={`mailto:${email}`}
            className="font-display text-2xl text-[var(--ink)] transition hover:text-[var(--accent)] break-all sm:text-4xl"
          >
            {email}
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono-tech text-xs text-[var(--ink)] transition hover:text-[var(--accent)] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>

        {/* Action Pill Buttons */}
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`mailto:${email}`} className="pill-btn">
            <span>Email me</span>
            <span className="disc">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </a>

          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pill-btn quiet glass"
          >
            <span>GitHub</span>
            <span className="disc">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </a>

          <button
            type="button"
            onClick={() => onNavigate('resume', undefined, 'Resume')}
            className="pill-btn quiet glass"
          >
            <span>Resume</span>
            <span className="disc">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </button>
        </div>

        <p className="mt-16 font-mono-tech text-xs tracking-[0.22em] text-[var(--accent)]">
          {closingMessage}
        </p>
      </section>

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
