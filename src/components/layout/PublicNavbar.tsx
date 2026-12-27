import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandAvatar, BrandLogoWithWordmark } from '../brand/MatifLogoMark';
import { ThemeToggle } from '../ui/ThemeToggle';
import { useWorkspace } from '../../context/WorkspaceContext';

const NAV_LINKS = [
  { label: 'Marketplace', href: '/marketplace' },
  { label: 'Modes', href: '/#modes' },
  { label: 'Features', href: '/#features' },
  { label: 'Workflow', href: '/#how-it-works' },
];

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, workspace } = useWorkspace();
  const { brand } = workspace;

  return (
    <header className="sticky top-0 z-40 surface-glass">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[76px] flex items-center justify-between gap-8">
        {/* Zone 1: Platform brand mark */}
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="inline-flex items-center whitespace-nowrap shrink-0"
        >
          <BrandLogoWithWordmark size={34} />
        </Link>

        {/* Zone 2: Clean single-line text links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink/72">
          {NAV_LINKS.map((link) => {
            const isHash = link.href.startsWith('/#');
            if (isHash) {
              return (
                <a
                  key={link.label}
                  href={link.href}
                  className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
                >
                  {link.label}
                </a>
              );
            }
            const active = location.pathname.startsWith(link.href);
            return (
              <Link
                key={link.label}
                to={link.href}
                className={`transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-ink' : 'hover:text-ink'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle + logged-in user's own logo OR Sign In / Start Free */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle />
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 pl-2 pr-2.5 sm:pr-3.5 py-1.5 rounded-xl bg-elevated/75 hover:bg-elevated transition-colors whitespace-nowrap shrink-0"
              title={`Open ${brand.brandName} HQ`}
            >
              <span className="hidden sm:inline text-xs font-semibold text-ink max-w-[130px] truncate">
                {brand.brandName}
              </span>
              <BrandAvatar
                name={brand.brandName}
                logoUrl={brand.logoUrl}
                accentColor={brand.accentColor}
                size={32}
              />
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded-lg text-sm font-medium text-ink/78 hover:text-ink transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
              <Link
                to="/auth?mode=signup"
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Start Free
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg bg-elevated/75 hover:bg-elevated text-ink"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden bg-surface px-5 py-5 space-y-3">
          {NAV_LINKS.map((link) =>
            link.href.startsWith('/#') ? (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block py-2 text-base font-medium text-ink/80 hover:text-ink"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => setOpen(false)}
                className="block py-2 text-base font-medium text-ink/80 hover:text-ink"
              >
                {link.label}
              </Link>
            ),
          )}
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between gap-3 py-3 px-4 rounded-xl bg-elevated text-ink text-sm font-semibold"
            >
              <span className="truncate">{brand.brandName} · Open HQ</span>
              <BrandAvatar
                name={brand.brandName}
                logoUrl={brand.logoUrl}
                accentColor={brand.accentColor}
                size={30}
              />
            </Link>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Link
                to="/auth?mode=signin"
                onClick={() => setOpen(false)}
                className="block text-center py-3 rounded-lg bg-elevated text-ink text-sm font-semibold"
              >
                Sign In
              </Link>
              <Link
                to="/auth?mode=signup"
                onClick={() => setOpen(false)}
                className="block text-center py-3 rounded-lg bg-violet text-on-violet text-sm font-semibold"
              >
                Start Free
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
