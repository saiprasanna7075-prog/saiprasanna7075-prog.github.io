import React from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.config';
import { RouteView } from '../types/portfolio';
import { EditorialFooter } from '../components/editorial/EditorialFooter';

interface ContactPageProps {
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const { githubUrl, email, linkedinUrl, resumeUrl, closingMessage } = PROFILE_CONFIG.contact;

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-28 text-[var(--ink)]">
      <section className="mx-auto max-w-6xl px-6 pb-24 md:px-10">
        <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent)] uppercase">
          CONTACT · COMMUNICATION TERMINAL
        </div>

        <h1 className="mt-4 max-w-4xl font-display text-5xl sm:text-7xl md:text-8xl font-semibold leading-[0.94] tracking-[-0.03em]">
          Let&apos;s build something <span className="italic text-[var(--accent)]">together</span>.
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--ink-soft)]">
          {PROFILE_CONFIG.degree} at {PROFILE_CONFIG.institution}. Open to collaborations across
          applied AI, computer vision, 3D WebGL engineering, and full-stack software systems.
        </p>

        <div className="mt-14 divide-y divide-[var(--surface-border)] border-y border-hairline">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="OPEN"
            className="group flex items-center justify-between py-6 transition hover:pl-3"
          >
            <div>
              <div className="font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent)]">
                GITHUB
              </div>
              <div className="mt-1 font-display text-2xl sm:text-3xl font-semibold">
                github.com/{PROFILE_CONFIG.githubUsername}
              </div>
            </div>
            <ArrowUpRight className="h-6 w-6 text-[var(--ink-soft)] transition group-hover:text-[var(--accent)]" />
          </a>

          <a
            href={`mailto:${email}`}
            data-cursor="MAIL"
            className="group flex items-center justify-between py-6 transition hover:pl-3"
          >
            <div>
              <div className="font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent)]">
                EMAIL
              </div>
              <div className="mt-1 font-display text-xl sm:text-3xl font-semibold break-all">
                {email}
              </div>
            </div>
            <Mail className="h-6 w-6 text-[var(--ink-soft)] transition group-hover:text-[var(--accent)]" />
          </a>

          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between py-6 transition hover:pl-3"
            >
              <div>
                <div className="font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent)]">
                  LINKEDIN
                </div>
                <div className="mt-1 font-display text-2xl sm:text-3xl font-semibold">
                  Connect on LinkedIn
                </div>
              </div>
              <ArrowUpRight className="h-6 w-6 text-[var(--ink-soft)] transition group-hover:text-[var(--accent)]" />
            </a>
          )}

          {resumeUrl && (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between py-6 transition hover:pl-3"
            >
              <div>
                <div className="font-mono-tech text-[11px] tracking-[0.18em] text-[var(--accent)]">
                  RESUME
                </div>
                <div className="mt-1 font-display text-2xl sm:text-3xl font-semibold">
                  Download Curriculum Vitae
                </div>
              </div>
              <ArrowUpRight className="h-6 w-6 text-[var(--ink-soft)] transition group-hover:text-[var(--accent)]" />
            </a>
          )}
        </div>

        <p className="mt-16 text-center font-mono-tech text-xs tracking-[0.26em] text-[var(--accent)]">
          {closingMessage}
        </p>
      </section>

      <EditorialFooter onNavigate={onNavigate} />
    </div>
  );
};
