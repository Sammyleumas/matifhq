import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MatifLogoMark } from '../brand/MatifLogoMark';

const DURATION_MS = 10000;

const LOADING_STAGES = [
  'Initializing MatifHQ',
  'Preparing your brand workspace',
  'Syncing public storefronts',
  'Loading live marketplace',
  'Configuring invoice & receipt studio',
];

export function Preloader({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let rafId = 0;
    let finished = false;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / DURATION_MS);
      setProgress(ratio);

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else if (!finished) {
        finished = true;
        onComplete();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  const percent = Math.round(progress * 100);
  const secondsLeft = Math.max(0, Math.ceil((1 - progress) * (DURATION_MS / 1000)));
  const stageIndex = Math.min(
    LOADING_STAGES.length - 1,
    Math.floor(progress * LOADING_STAGES.length),
  );

  // SVG orbital ring math
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Loading MatifHQ"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[100] bg-canvas text-ink flex flex-col items-center justify-center px-6 overflow-hidden select-none"
    >
      {/* Ambient softly breathing radial glow */}
      <motion.div
        aria-hidden="true"
        animate={{
          scale: [1, 1.18, 1],
          opacity: [0.22, 0.38, 0.22],
        }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-[34rem] h-[34rem] rounded-full bg-violet/30 blur-[110px] pointer-events-none"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          scale: [1.15, 0.96, 1.15],
          opacity: [0.12, 0.22, 0.12],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-[24rem] h-[24rem] rounded-full bg-accent/25 blur-[90px] translate-x-24 translate-y-20 pointer-events-none"
      />

      {/* Skip control (top right) */}
      <button
        type="button"
        onClick={onComplete}
        className="absolute top-6 right-6 z-20 px-4 py-2 rounded-full bg-surface/80 hover:bg-surface text-xs font-semibold text-ink/70 hover:text-ink transition-colors"
      >
        Skip
      </button>

      {/* Center composition */}
      <div className="relative z-10 flex flex-col items-center max-w-md w-full text-center">
        {/* Logo inside orbital progress ring */}
        <div className="relative w-40 h-40 flex items-center justify-center">
          {/* Outer slow-pulsing ripple */}
          <motion.div
            aria-hidden="true"
            animate={{ scale: [0.92, 1.18, 0.92], opacity: [0.22, 0.04, 0.22] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-full bg-violet/15"
          />

          {/* Orbital SVG Progress Ring */}
          <svg
            className="absolute inset-0 w-full h-full -rotate-90"
            viewBox="0 0 148 148"
            aria-hidden="true"
          >
            <circle
              cx="74"
              cy="74"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              className="text-ink/10"
            />
            <circle
              cx="74"
              cy="74"
              r={radius}
              fill="none"
              stroke="#6255CB"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>

          {/* Gentle rotating accent orbit dot */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 10, ease: 'linear', repeat: Infinity }}
            className="absolute inset-2 pointer-events-none"
          >
            <span className="block w-2.5 h-2.5 rounded-full bg-violet mx-auto -mt-0.5 shadow-[0_0_12px_rgba(98,85,203,0.9)]" />
          </motion.div>

          {/* Floating official MatifHQ emblem */}
          <motion.div
            initial={{ scale: 0.78, opacity: 0 }}
            animate={{
              scale: [1, 1.045, 1],
              opacity: 1,
              y: [0, -4, 0],
            }}
            transition={{
              opacity: { duration: 0.8, ease: 'easeOut' },
              scale: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="relative z-10 rounded-2xl shadow-[0_18px_45px_-12px_rgba(98,85,203,0.45)]"
          >
            <MatifLogoMark size={68} className="rounded-2xl" />
          </motion.div>
        </div>

        {/* Brand wordmark */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 space-y-1.5"
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Matif<span className="text-accent">HQ</span>
          </h1>
          <p className="text-xs sm:text-sm font-medium text-ink/58 tracking-wide">
            Digital Headquarters for Independent Brands
          </p>
        </motion.div>

        {/* Smooth Horizontal Progress Bar */}
        <div className="mt-9 w-full max-w-xs space-y-3">
          <div className="h-2 w-full rounded-full bg-surface overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6255CB] via-[#8376EA] to-[#6255CB] transition-[width] duration-100 ease-linear"
              style={{ width: `${Math.max(2, percent)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-ink/60 tabular-nums">{percent}%</span>
            <span className="text-ink/45 tabular-nums">
              {secondsLeft > 0 ? `${secondsLeft}s remaining` : 'Ready'}
            </span>
          </div>

          <motion.p
            key={stageIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="text-xs font-medium text-ink/65 min-h-[1.25rem]"
          >
            {LOADING_STAGES[stageIndex]}…
          </motion.p>
        </div>
      </div>

      {/* Subtle footer credit */}
      <p className="absolute bottom-6 text-[11px] font-medium text-ink/42 tracking-wide">
        A product of Matif Creative Studio
      </p>
    </motion.div>
  );
}
