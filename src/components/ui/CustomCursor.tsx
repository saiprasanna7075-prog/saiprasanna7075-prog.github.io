import React, { useEffect, useState } from 'react';

export const CustomCursor: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [label, setLabel] = useState<string>('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest('[data-cursor]') as HTMLElement | null;
      setLabel(cursorEl?.dataset.cursor || '');
    };
    const onLeave = () => setVisible(false);
    const onResetLabel = () => setLabel('');

    window.addEventListener('mousemove', onMove);
    window.addEventListener('hashchange', onResetLabel);
    window.addEventListener('click', onResetLabel);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('hashchange', onResetLabel);
      window.removeEventListener('click', onResetLabel);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  if (!visible || reducedMotion) return null;

  return (
    <div
      className="pointer-events-none fixed left-0 top-0 z-[70] hidden md:flex items-center justify-center rounded-full border border-[var(--accent)] bg-[var(--bg)]/85 text-[var(--ink)] transition-transform duration-150 ease-out"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
        width: label ? '64px' : '16px',
        height: label ? '64px' : '16px'
      }}
    >
      {label ? (
        <span className="font-mono-tech text-[10px] font-semibold tracking-widest text-[var(--accent)] uppercase">
          {label}
        </span>
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
      )}
    </div>
  );
};
