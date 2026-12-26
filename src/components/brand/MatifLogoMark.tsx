import React from 'react';
import { getBrandInitials } from '../../lib/currency';

/**
 * Original MatifHQ emblem geometry preserved from the uploaded App.jsx,
 * adapting cleanly between Light (#151827 badge, #FDF6EC stroke) and Dark (#FDF6EC badge, #151827 stroke).
 */
export function MatifLogoMark({ size = 34 }: { size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#151827] dark:bg-[#FDF6EC] text-[#FDF6EC] dark:text-[#151827] transition-colors"
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="w-[62%] h-[62%]" fill="none">
        <path
          d="M6 26V11.5C6 9.8 7.8 8.8 9.2 9.7L18 15.5L26.8 9.7C28.2 8.8 30 9.8 30 11.5V26"
          stroke="currentColor"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="24.5" r="2.6" fill="#6255CB" />
      </svg>
    </span>
  );
}

export function BrandAvatar({
  name,
  logoUrl,
  size = 40,
}: {
  name: string;
  logoUrl?: string;
  size?: number;
}) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        referrerPolicy="no-referrer"
        style={{ width: size, height: size }}
        className="rounded-xl object-cover shrink-0 bg-elevated/75 hover:bg-elevated"
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size, fontSize: Math.max(12, Math.round(size * 0.34)) }}
      className="rounded-xl bg-violet text-on-violet font-bold flex items-center justify-center shrink-0 select-none"
      aria-hidden="true"
    >
      {getBrandInitials(name)}
    </div>
  );
}
