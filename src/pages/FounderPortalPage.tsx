import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft, Lock, ExternalLink } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { MatifLogoMark } from '../components/brand/MatifLogoMark';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { useTheme } from '../context/ThemeContext';
import { DEMO_AUDIT_LOGS, DEMO_SUPPORT_TICKETS } from '../data/seedData';
import { calculateInvoiceTotals, formatMoney } from '../lib/currency';

export function FounderPortalPage() {
  const { userRole, authUser, isSupabaseReady, workspace } = useWorkspace();
  const { theme, setTheme } = useTheme();
  const [inspectLayout, setInspectLayout] = useState(false);

  const isFounderEmail = authUser?.email?.toLowerCase() === 'matifcreativestudio@gmail.com';
  const isAuthorizedAdmin = isSupabaseReady && (userRole === 'founder_admin' || isFounderEmail);
  const showPortal = isAuthorizedAdmin || inspectLayout;

  const platformVolume = useMemo(() => {
    return workspace.invoices.reduce((sum, inv) => {
      if (inv.status === 'Cancelled' || inv.status === 'Draft') return sum;
      return sum + calculateInvoiceTotals(inv).total;
    }, 0);
  }, [workspace.invoices]);

  const brandsDirectory = useMemo(
    () => [
      {
        name: workspace.brand.brandName,
        email: workspace.brand.email,
        mode: workspace.brand.mode,
        invoices: workspace.invoices.length,
        slug: workspace.brand.slug,
        joined: '2026-10-28',
      },
      {
        name: 'Zuri Atelier',
        email: 'hello@zuriatelier.ng',
        mode: 'Product Vendor',
        invoices: 18,
        slug: 'matifcreative',
        joined: '2026-11-14',
      },
      {
        name: 'Kolawole Photography',
        email: 'book@kolawolephoto.com',
        mode: 'Service Provider',
        invoices: 27,
        slug: 'matifcreative',
        joined: '2026-11-29',
      },
    ],
    [workspace],
  );

  const modeBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      'Product Vendor': 0,
      'Service Provider': 0,
      'Hybrid Brand': 0,
    };
    brandsDirectory.forEach((b) => {
      counts[b.mode] = (counts[b.mode] || 0) + 1;
    });
    const total = Math.max(1, brandsDirectory.length);
    return Object.entries(counts).map(([mode, count]) => ({
      mode,
      count,
      pct: Math.round((count / total) * 100),
    }));
  }, [brandsDirectory]);

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="px-5 sm:px-8 h-[76px] flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <MatifLogoMark size={32} />
          <span className="text-base font-bold tracking-tight">MatifHQ · Founder HQ</span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-ink/65 hover:text-ink"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Exit</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-12">
        {!showPortal ? (
          <div className="max-w-lg mx-auto rounded-2xl bg-surface p-8 sm:p-10 space-y-5 text-center">
            <div className="w-12 h-12 rounded-xl bg-violet/18 text-accent mx-auto flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold">Founder Portal Access Required</h1>
            <p className="text-sm text-ink/68 leading-relaxed">
              This private portal stays completely independent from regular user redirects. In production, access is granted exclusively to{' '}
              <code className="font-mono text-ink/90">matifcreativestudio@gmail.com</code> with{' '}
              <code className="font-mono text-ink/90">profiles.role = 'founder_admin'</code> enforced by PostgreSQL Row Level Security.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/auth"
                className="px-5 py-2.5 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold"
              >
                Sign In with Supabase
              </Link>
              {!isSupabaseReady && (
                <button
                  type="button"
                  onClick={() => setInspectLayout(true)}
                  className="px-5 py-2.5 rounded-lg bg-elevated/75 hover:bg-elevated text-sm font-semibold"
                >
                  Open Founder Preview
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs text-accent font-medium mb-1">
                  <Shield className="w-3.5 h-3.5" />
                  <span>{isAuthorizedAdmin ? 'Authorized Founder Admin' : 'Read-Only Preview Mode'}</span>
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold">Founder Command Overview</h1>
              </div>
              {inspectLayout && !isAuthorizedAdmin && (
                <button
                  type="button"
                  onClick={() => setInspectLayout(false)}
                  className="px-4 py-2 rounded-lg bg-elevated/75 hover:bg-elevated text-xs font-semibold"
                >
                  Lock Founder Portal
                </button>
              )}
            </div>

            {/* Platform Overview Cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Registered Brands', value: String(brandsDirectory.length) },
                { label: 'Invoices Generated', value: String(workspace.invoices.length + 45) },
                {
                  label: 'Active Volume (Workspace)',
                  value: formatMoney(platformVolume, workspace.brand.settings.currency),
                },
                { label: 'Active Storefronts', value: String(brandsDirectory.length) },
              ].map((stat) => (
                <div key={stat.label} className="p-5 rounded-2xl bg-surface">
                  <p className="text-xs text-ink/52">{stat.label}</p>
                  <p className="mt-2 font-mono text-xl font-bold text-ink truncate tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Brand Breakdown & Founder Platform Theme Control */}
            <div className="grid lg:grid-cols-12 gap-6">
              <section className="lg:col-span-7 rounded-2xl bg-surface p-6 space-y-4">
                <h2 className="text-base font-bold">Business Mode Breakdown</h2>
                <div className="space-y-4">
                  {modeBreakdown.map((item) => (
                    <div key={item.mode} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-ink">{item.mode}</span>
                        <span className="font-mono text-ink/60">
                          {item.count} brand{item.count === 1 ? '' : 's'} · {item.pct}%
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-canvas overflow-hidden">
                        <div
                          className="h-full rounded-full bg-violet transition-all"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="lg:col-span-5 rounded-2xl bg-surface p-6 space-y-4">
                <div>
                  <h2 className="text-base font-bold">Platform Appearance Control</h2>
                  <p className="text-xs text-ink/58 mt-1">
                    Preview the official MatifHQ platform interface in Warm Ivory light mode or Deep Navy dark mode.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`py-3 rounded-xl text-xs font-semibold transition-colors ${
                      theme === 'light'
                        ? 'bg-violet text-on-violet'
                        : 'bg-canvas text-ink/70 hover:text-ink'
                    }`}
                  >
                    Warm Ivory (Light)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`py-3 rounded-xl text-xs font-semibold transition-colors ${
                      theme === 'dark'
                        ? 'bg-violet text-on-violet'
                        : 'bg-canvas text-ink/70 hover:text-ink'
                    }`}
                  >
                    Deep Navy (Dark)
                  </button>
                </div>
              </section>
            </div>

            {/* Registered Brands Directory Table */}
            <section className="rounded-2xl bg-surface overflow-x-auto">
              <div className="px-6 pt-6 pb-3">
                <h2 className="text-base font-bold">Registered Brands Directory</h2>
              </div>
              <table className="w-full text-left min-w-[680px] text-sm">
                <thead className="text-xs text-ink/50">
                  <tr>
                    <th className="px-6 py-3 font-medium">Brand Name</th>
                    <th className="px-6 py-3 font-medium">Owner Email</th>
                    <th className="px-6 py-3 font-medium">Business Type</th>
                    <th className="px-6 py-3 font-medium text-right">Invoices</th>
                    <th className="px-6 py-3 font-medium">Joined</th>
                    <th className="px-6 py-3 font-medium text-right">Storefront</th>
                  </tr>
                </thead>
                <tbody>
                  {brandsDirectory.map((b) => (
                    <tr key={b.name} className="hover:bg-ink/[0.02]">
                      <td className="px-6 py-3.5 font-semibold">{b.name}</td>
                      <td className="px-6 py-3.5 text-ink/65 font-mono text-xs">{b.email}</td>
                      <td className="px-6 py-3.5 text-xs text-accent font-medium">{b.mode}</td>
                      <td className="px-6 py-3.5 text-right font-mono tabular-nums">{b.invoices}</td>
                      <td className="px-6 py-3.5 text-xs font-mono text-ink/55">{b.joined}</td>
                      <td className="px-6 py-3.5 text-right">
                        <Link
                          to={`/store/${b.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-ink"
                        >
                          <span>View</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <div className="grid lg:grid-cols-2 gap-6">
              <section className="rounded-2xl bg-surface p-6 space-y-4">
                <h2 className="text-base font-bold">Support & Complaints Queue</h2>
                <div>
                  {DEMO_SUPPORT_TICKETS.map((t) => (
                    <div key={t.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-medium">{t.subject}</p>
                        <p className="text-xs text-ink/50 mt-0.5">
                          {t.brandName} · {t.createdAt}
                        </p>
                      </div>
                      <span className="text-xs font-mono text-pending">{t.status}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl bg-surface p-6 space-y-4">
                <h2 className="text-base font-bold">Security Audit Trail</h2>
                <div>
                  {DEMO_AUDIT_LOGS.map((log) => (
                    <div key={log.id} className="py-3 text-sm">
                      <p className="font-medium">{log.action}</p>
                      <p className="text-xs text-ink/50 mt-0.5">
                        {log.actor} · {log.resource} · {log.timestamp}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
