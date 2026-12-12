import React from 'react';
import {
  Accessibility,
  Box,
  Cpu,
  FolderGit2,
  Layers,
  Mail,
  Orbit,
  Sparkles,
  User,
  Volume2,
  VolumeX
} from 'lucide-react';
import { QualityLevel, SectionId } from '../../types/portfolio';

interface NavigationHUDProps {
  section: SectionId;
  onNavigate: (section: SectionId) => void;
  quality: QualityLevel;
  onChangeQuality: (q: QualityLevel) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  is2DMode: boolean;
  onToggle2DMode: () => void;
  onOpenGitHubDrawer: () => void;
  repoCount: number;
}

const NAV_ITEMS: Array<{ id: SectionId; label: string; icon: React.ReactNode }> = [
  { id: 'welcome', label: 'Portal', icon: <Sparkles className="h-3.5 w-3.5" /> },
  { id: 'exhibition', label: 'Museum', icon: <Box className="h-3.5 w-3.5" /> },
  { id: 'about', label: 'About', icon: <User className="h-3.5 w-3.5" /> },
  { id: 'skills', label: 'Skills Galaxy', icon: <Orbit className="h-3.5 w-3.5" /> },
  { id: 'contact', label: 'Contact', icon: <Mail className="h-3.5 w-3.5" /> }
];

const QUALITY_OPTIONS: Array<{ id: QualityLevel; label: string }> = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Med' },
  { id: 'high', label: 'High' },
  { id: 'ultra', label: 'Ultra 4K' }
];

export const NavigationHUD: React.FC<NavigationHUDProps> = ({
  section,
  onNavigate,
  quality,
  onChangeQuality,
  soundEnabled,
  onToggleSound,
  reducedMotion,
  onToggleReducedMotion,
  is2DMode,
  onToggle2DMode,
  onOpenGitHubDrawer,
  repoCount
}) => {
  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 flex flex-wrap items-center justify-between gap-2 px-4 py-3 md:px-6">
      {/* Left Brand Pill */}
      <button
        type="button"
        onClick={() => onNavigate('welcome')}
        className="pointer-events-auto glass-panel flex items-center gap-2.5 rounded-full px-3.5 py-2 text-left transition hover:border-[#00E5FF]/60 cursor-pointer"
      >
        <span className="h-2 w-2 rounded-full bg-[#00E5FF] shadow-[0_0_10px_#00E5FF]" />
        <span className="font-cinzel text-xs font-bold tracking-[0.2em] text-[#F5F5F7]">
          SAI UNIVERSE
        </span>
      </button>

      {/* Center Section Navigation */}
      <nav className="pointer-events-auto glass-panel flex items-center gap-1 rounded-full p-1">
        {NAV_ITEMS.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display text-xs font-medium transition cursor-pointer ${
                active
                  ? 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/50'
                  : 'text-[#F5F5F7]/75 hover:text-[#F5F5F7] hover:bg-white/5 border border-transparent'
              }`}
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenGitHubDrawer}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-3 py-1.5 font-mono-tech text-[11px] text-[#D4AF37] transition hover:bg-[#D4AF37]/20 cursor-pointer"
          title="Live GitHub Repositories"
        >
          <FolderGit2 className="h-3.5 w-3.5" />
          <span className="hidden md:inline">GitHub</span>
          <span className="rounded-full bg-[#D4AF37]/20 px-1.5 py-0.2 text-[10px]">{repoCount}</span>
        </button>
      </nav>

      {/* Right Performance, Sound, Accessibility & 2D Controls */}
      <div className="pointer-events-auto flex items-center gap-1.5">
        {!is2DMode && (
          <div className="glass-panel hidden lg:flex items-center gap-1 rounded-full p-1">
            <Cpu className="ml-2 h-3.5 w-3.5 text-[#00E5FF]" />
            {QUALITY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeQuality(opt.id)}
                className={`rounded-full px-2.5 py-1 font-mono-tech text-[10px] transition cursor-pointer ${
                  quality === opt.id
                    ? 'bg-[#00E5FF] text-[#050508] font-bold'
                    : 'text-[#F5F5F7]/70 hover:text-[#F5F5F7]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onToggleSound}
          className="glass-panel rounded-full p-2 text-[#F5F5F7]/80 transition hover:text-[#00E5FF] cursor-pointer"
          title={soundEnabled ? 'Mute Ambient Audio' : 'Enable Ambient Audio'}
          aria-label="Toggle Ambient Sound"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4 text-[#00E5FF]" /> : <VolumeX className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onToggleReducedMotion}
          className={`glass-panel rounded-full p-2 transition cursor-pointer ${
            reducedMotion ? 'text-[#D4AF37] border-[#D4AF37]/60' : 'text-[#F5F5F7]/80 hover:text-[#00E5FF]'
          }`}
          title="Toggle Reduced Motion"
          aria-label="Toggle Reduced Motion"
        >
          <Accessibility className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggle2DMode}
          className={`glass-panel inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-mono-tech text-[11px] transition cursor-pointer ${
            is2DMode ? 'text-[#00E5FF] border-[#00E5FF]/60' : 'text-[#F5F5F7]/80 hover:text-[#00E5FF]'
          }`}
          title="Switch between 3D WebGL and Lightweight 2D View"
        >
          <Layers className="h-3.5 w-3.5" />
          <span>{is2DMode ? '3D Mode' : '2D Lite'}</span>
        </button>
      </div>
    </header>
  );
};
