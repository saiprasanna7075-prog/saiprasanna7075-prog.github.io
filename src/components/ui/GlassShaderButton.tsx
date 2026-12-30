import React, { useEffect, useRef } from 'react';
import { GlassAiButton } from '@designcodeio/threeui';

interface GlassShaderButtonProps {
  label: string;
  mobileLabel?: string;
  icon?: React.ReactNode;
  onActivate: () => void;
  size?: 'hero' | 'card' | 'dock';
  className?: string;
}

const SIZE_CLASSES: Record<'hero' | 'card' | 'dock', string> = {
  hero: 'h-[58px] w-[166px] sm:h-[74px] sm:w-[222px]',
  card: 'h-[58px] w-[176px] sm:h-[68px] sm:w-[212px]',
  dock: 'h-[38px] w-[104px] sm:h-[52px] sm:w-[152px]'
};

export const GlassShaderButton: React.FC<GlassShaderButtonProps> = ({
  label,
  mobileLabel,
  icon,
  onActivate,
  size = 'hero',
  className = ''
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const hoveredRef = useRef(false);
  const cooldownRef = useRef(0);

  useEffect(() => {
    const onWindowBlur = () => {
      if (!hoveredRef.current) return;
      const iframe = hostRef.current?.querySelector('iframe');
      if (!iframe || document.activeElement !== iframe) return;
      const now = performance.now();
      if (now - cooldownRef.current < 360) return;
      cooldownRef.current = now;

      // Let the 3D glass press & particle burst play briefly before activating navigation/drawer
      window.setTimeout(() => {
        onActivate();
        window.focus();
      }, 240);
    };

    window.addEventListener('blur', onWindowBlur);
    return () => window.removeEventListener('blur', onWindowBlur);
  }, [onActivate]);

  return (
    <div
      ref={hostRef}
      onPointerEnter={() => {
        hoveredRef.current = true;
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
      }}
      className={`inline-flex flex-col items-center gap-1.5 ${className}`}
    >
      <div className={`shader-frame ${SIZE_CLASSES[size]}`}>
        <GlassAiButton />
      </div>

      <button
        type="button"
        onClick={onActivate}
        aria-label={label}
        className="glass inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono-tech text-[10px] font-medium tracking-[0.04em] text-[var(--ink)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] sm:px-3 sm:text-[11px] cursor-pointer"
      >
        {icon}
        {mobileLabel ? (
          <>
            <span className="sm:hidden">{mobileLabel}</span>
            <span className="hidden sm:inline">{label}</span>
          </>
        ) : (
          <span>{label}</span>
        )}
      </button>
    </div>
  );
};
