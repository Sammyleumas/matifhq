import React from 'react';
import { getBrandInitials } from '../../lib/currency';

export const MATIF_OFFICIAL_LOGO = '/assets/aistudio/IMG-20261226-WA0034_415e39f7.jpg';

/**
 * Official MatifHQ "M" logo mark rendered from the uploaded brand asset
 * (2048x2560 warm-ivory canvas). Framed and scaled inside a #FDF6EC badge
 * so the navy-to-royal-violet gradient mark stays crisp on both light and dark surfaces.
 */
export function MatifLogoMark({
  size = 34,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#FDF6EC] select-none ${className}`}
      aria-label="MatifHQ logo"
    >
      <img
        src={MATIF_OFFICIAL_LOGO}
        alt="MatifHQ"
        draggable={false}
        style={{
          position: 'absolute',
          width: '285%',
          maxWidth: 'none',
          height: 'auto',
          left: '50%',
          top: '50%',
          transform: 'translate(-48.7%, -49.5%)',
          pointerEvents: 'none',
        }}
      />
    </span>
  );
}

export function BrandLogoWithWordmark({
  size = 32,
  showSubtitle = false,
  className = '',
}: {
  size?: number;
  showSubtitle?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <MatifLogoMark size={size} />
      <span className="flex flex-col leading-tight">
        <span className="text-lg font-bold tracking-tight text-ink">MatifHQ</span>
        {showSubtitle && (
          <span className="text-[11px] font-medium text-ink/55 whitespace-nowrap">
            A product of Matif Creative Studio
          </span>
        )}
      </span>
    </span>
  );
}

export function BrandAvatar({
  name,
  logoUrl,
  accentColor,
  size = 40,
}: {
  name: string;
  logoUrl?: string;
  accentColor?: string;
  size?: number;
}) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`${name} logo`}
        referrerPolicy="no-referrer"
        style={{ width: size, height: size }}
        className="rounded-xl object-cover shrink-0 bg-elevated/75"
      />
    );
  }
  return (
    <div
      style={{
        width: size,
        height: size,
        fontSize: Math.max(12, Math.round(size * 0.34)),
        backgroundColor: accentColor || '#6255CB',
      }}
      className="rounded-xl text-[#FDF6EC] font-bold flex items-center justify-center shrink-0 select-none"
      aria-hidden="true"
    >
      {getBrandInitials(name)}
    </div>
  );
}
