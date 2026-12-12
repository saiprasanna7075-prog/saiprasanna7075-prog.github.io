import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Mail, Terminal } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import { PROFILE_CONFIG } from '../../config/profile.config';

export const ContactOverlay: React.FC = () => {
  const { githubUrl, linkedinUrl, email, resumeUrl, closingMessage } = PROFILE_CONFIG.contact;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="pointer-events-none fixed inset-x-0 bottom-6 top-20 z-20 flex flex-col items-center justify-end px-4 pb-4"
    >
      <div className="glass-panel pointer-events-auto w-full max-w-2xl rounded-3xl p-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3.5 py-1 font-mono-tech text-[11px] tracking-widest text-[#00E5FF]">
          <Terminal className="h-3.5 w-3.5" />
          COMMUNICATION TERMINAL
        </div>

        <h2 className="mt-3 font-display text-xl md:text-2xl font-bold text-[#F5F5F7]">
          Connect with {PROFILE_CONFIG.shortName}
        </h2>
        <p className="mt-1 text-xs text-[#F5F5F7]/75">
          {PROFILE_CONFIG.education.degree} · {PROFILE_CONFIG.education.institution}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 py-2.5 font-display text-xs font-semibold text-[#00E5FF] transition hover:bg-[#00E5FF]/20"
          >
            <GitHubIcon className="h-4 w-4" />
            GitHub
          </a>

          {linkedinUrl ? (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 px-3 py-2.5 font-display text-xs font-semibold text-[#c4b5fd] transition hover:bg-[#8B5CF6]/20"
            >
              <LinkedInIcon className="h-4 w-4" />
              LinkedIn
            </a>
          ) : (
            <div
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 font-mono-tech text-[11px] text-[#F5F5F7]/45"
              title="Set linkedinUrl in src/config/profile.config.ts"
            >
              <LinkedInIcon className="h-4 w-4" />
              LinkedIn (Config)
            </div>
          )}

          <a
            href={`mailto:${email}`}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-2.5 font-display text-xs font-semibold text-[#D4AF37] transition hover:bg-[#D4AF37]/20"
          >
            <Mail className="h-4 w-4" />
            Email
          </a>

          {resumeUrl ? (
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3 py-2.5 font-display text-xs font-semibold text-[#F5F5F7] transition hover:border-[#00E5FF]"
            >
              <FileText className="h-4 w-4" />
              Resume
            </a>
          ) : (
            <div
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 font-mono-tech text-[11px] text-[#F5F5F7]/45"
              title="Set resumeUrl in src/config/profile.config.ts"
            >
              <FileText className="h-4 w-4" />
              Resume (Config)
            </div>
          )}
        </div>

        <motion.p
          initial={{ opacity: 0.5 }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="mt-6 font-cinzel text-sm md:text-base font-bold tracking-[0.26em] text-[#D4AF37]"
        >
          {closingMessage}
        </motion.p>
      </div>
    </motion.div>
  );
};
