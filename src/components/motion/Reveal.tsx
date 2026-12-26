import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function RevealBlock({
  children,
  delay = 0,
  className = '',
  y = 18,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.55, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Progressive word-by-word heading reveal that keeps the full text intact
 * for screen readers while animating compositor-only opacity & transform.
 */
export function RevealHeading({
  text,
  accentWord,
  as: Tag = 'h2',
  className = '',
  delay = 0,
}: {
  text: string;
  accentWord?: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');

  if (prefersReduced) {
    return (
      <Tag className={className}>
        {words.map((word, idx) => {
          const isAccent =
            accentWord && word.toLowerCase().replace(/[^a-z]/g, '') === accentWord.toLowerCase();
          return (
            <span key={`${word}-${idx}`} className={isAccent ? 'text-accent' : ''}>
              {word}
              {idx < words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </Tag>
    );
  }

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, idx) => {
        const isAccent =
          accentWord && word.toLowerCase().replace(/[^a-z]/g, '') === accentWord.toLowerCase();
        return (
          <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-top mr-[0.26em] last:mr-0">
            <motion.span
              aria-hidden="true"
              className={`inline-block ${isAccent ? 'text-accent' : ''}`}
              initial={{ opacity: 0, y: '0.6em' }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.5,
                delay: delay + idx * 0.045,
                ease: EASE_OUT_EXPO,
              }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

export function RevealImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  delay = 0.08,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const [errored, setErrored] = useState(false);

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, scale: 1.03 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay, ease: EASE_OUT_EXPO }}
      className={`overflow-hidden bg-surface ${className}`}
    >
      {errored ? (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-surface to-elevated text-ink/50 text-xs p-6 text-center">
          {alt}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setErrored(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      )}
    </motion.div>
  );
}

export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  className = '',
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;
    let frame = 0;
    const duration = 680;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, prefersReduced]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {display.toLocaleString('en-US')}
      {suffix}
    </span>
  );
}
