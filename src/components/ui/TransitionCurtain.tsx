import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TransitionCurtainProps {
  visible: boolean;
  label: string;
}

export const TransitionCurtain: React.FC<TransitionCurtainProps> = ({ visible, label }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[var(--bg)]"
        >
          <motion.div
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            className="text-center"
          >
            <div className="font-mono-tech text-[10px] tracking-[0.28em] text-[var(--accent)] uppercase mb-2">
              NAVIGATING
            </div>
            <div className="font-display italic text-4xl md:text-6xl text-[var(--ink)]">
              {label}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
