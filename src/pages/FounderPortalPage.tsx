import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft, Lock } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { MatifLogoMark } from '../components/brand/MatifLogoMark';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { DEMO_AUDIT_LOGS, DEMO_SUPPORT_TICKETS } from '../data/seedData';
import { LEGAL_DOCUMENTS } from '../data/legalDocuments';

export function FounderPortalPage() {
  const { userRole, isSupabaseReady, workspace } = useWorkspace();
  const [inspectLayout, setInspectLayout] = useState(false);

  const isAuthorizedAdmin = isSupabaseReady && userRole === 'founder_admin';
  const showPortal = isAuthorizedAdmin || inspectLayout;

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="px-5 sm:px-8 h-[72px] flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <MatifLogoMark size={30} />
          <span className="text-base font-bold tracking-tight">MatifHQ · Founder Portal</span>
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
            <h1 className="text-2xl font-bold">Role-Based Access Required</h1>
            <p className="text-sm text-ink/68 leading-relaxed">
              The legacy hardcoded PIN gate (<code className="font-mono">2026</code>) has been removed. In production, the Founder Portal requires an authenticated Supabase account with{' '}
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
                  Inspect Read-Only Preview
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
                  <span>{isAuthorizedAdmin ? 'Authorized Founder Admin' : 'Read-Only Design Preview'}</span>
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold">Founder Command Overview</h1>
              </div>
              {inspectLayout && !isAuthorizedAdmin && (
                <button
                  type="button"
                  onClick={() => setInspectLayout(false)}
                  className="px-4 py-2 rounded-lg bg-elevated/75 hover:bg-elevated text-xs font-semibold"
                >
                  Lock Preview
                </button>
              )}
            </div>

            <div className="grid sm:grid-cols-4 gap-4">
              {[
                { label: 'Active preview brand', value: workspace.brand.brandName },
                { label: 'Studio Series projects', value: String(workspace.studioProjects.length) },
                { label: 'Legal drafts', value: String(LEGAL_DOCUMENTS.length) },
                { label: 'Open support tickets', value: String(DEMO_SUPPORT_TICKETS.length) },
              ].map((stat) => (
                <div key={stat.label} className="p-5 rounded-2xl bg-surface">
                  <p className="text-xs text-ink/52">{stat.label}</p>
                  <p className="mt-2 font-mono text-lg font-bold text-ink truncate">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <section className="rounded-2xl bg-surface p-6 space-y-4">
                <h2 className="text-base font-bold">Support & Complaints Queue</h2>
                <div className="">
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
                <div className="">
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
