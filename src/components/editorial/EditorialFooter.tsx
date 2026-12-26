import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile.config';
import { RouteView } from '../../types/portfolio';

interface EditorialFooterProps {
  onNavigate: (route: RouteView, slug?: string, label?: string) => void;
}

export const EditorialFooter: React.FC<EditorialFooterProps> = ({ onNavigate }) => {
  return (
    <footer className="relative z-10 border-t border-hairline bg-[var(--bg)]">
      {/* Top CTA Block */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-6 py-16 md:flex-row md:items-center md:px-10"
      >
        <div>
          <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[var(--accent)] uppercase">
            GOT AN IDEA?
          </div>
          <h2 className="mt-2 font-display text-3xl md:text-5xl font-semibold tracking-tight text-[var(--ink)]">
            Let&apos;s build something <span className="italic text-[var(--accent)]">intelligent</span>.
          </h2>
        </div>

        <button
          type="button"
          data-cursor="CHAT"
          onClick={() => onNavigate('contact', undefined, 'Contact')}
          className="animate-pulse-ring flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-center font-mono-tech text-xs font-semibold text-[#101114] transition-transform hover:scale-105 cursor-pointer"
        >
          Get in touch
        </button>
      </motion.div>

      {/* Full-Width Scrolling Marquee */}
      <div className="overflow-hidden border-y border-hairline py-4">
        <div className="animate-marquee font-display text-2xl md:text-4xl text-[var(--ink)]/85">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="mx-6 whitespace-nowrap">
              {PROFILE_CONFIG.fullName} <span className="text-[var(--accent)]">✦</span> AI &amp; Data Science{' '}
              <span className="text-[var(--accent)]">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Bottom 3-Column Directory */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-3 md:px-10">
        <div>
          <div className="font-mono-tech text-[11px] tracking-[0.18em] text-[var(--ink-soft)] uppercase mb-3">
            Menu
          </div>
          <ul className="space-y-2 text-sm">
            {[
              { id: 'home' as RouteView, label: 'Home' },
              { id: 'work' as RouteView, label: 'Work' },
              { id: 'about' as RouteView, label: 'About' },
              { id: 'contact' as RouteView, label: 'Contact' }
            ].map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id, undefined, item.label)}
                  className="text-[var(--ink)]/85 hover:text-[var(--accent)] transition cursor-pointer"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="font-mono-tech text-[11px] tracking-[0.18em] text-[var(--ink-soft)] uppercase mb-3">
            Elsewhere
          </div>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                href={PROFILE_CONFIG.contact.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--ink)]/85 hover:text-[var(--accent)] transition"
              >
                GitHub <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </li>
            <li>
              <a
                href={`mailto:${PROFILE_CONFIG.contact.email}`}
                className="inline-flex items-center gap-1 text-[var(--ink)]/85 hover:text-[var(--accent)] transition"
              >
                Email <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </li>
          </ul>
        </div>

        <div className="text-xs leading-relaxed text-[var(--ink-soft)]">
          <div className="font-mono-tech text-[11px] tracking-[0.18em] uppercase mb-3">
            Studio Notes
          </div>
          <p>{PROFILE_CONFIG.institution}</p>
          <p className="mt-1">© 2026 {PROFILE_CONFIG.fullName}</p>
          <p className="mt-1">Built with React, Three.js &amp; GSAP</p>
        </div>
      </div>
    </footer>
  );
};
