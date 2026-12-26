import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { LEGAL_DOCUMENTS } from '../data/legalDocuments';
import { useWorkspace } from '../context/WorkspaceContext';

export function LegalCentrePage() {
  const { slug } = useParams<{ slug?: string }>();
  const { notify } = useWorkspace();

  const activeDoc =
    LEGAL_DOCUMENTS.find((d) => d.slug === slug) || LEGAL_DOCUMENTS[0];

  const [reqEmail, setReqEmail] = useState('');
  const [reqType, setReqType] = useState('access');
  const [reqDetails, setReqDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handlePrivacySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqEmail.trim()) return;
    setSubmitted(true);
    setReqEmail('');
    setReqDetails('');
    notify('Privacy request recorded for review');
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-14 space-y-10">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-medium text-accent">
            Legal Operator · Matif Creative Studio
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Legal & Compliance Centre
          </h1>
          <p className="text-sm sm:text-base text-ink/68 leading-relaxed">
            Platform policies for MatifHQ, a product of Matif Creative Studio. Prepared initially for Nigeria with awareness of the Nigeria Data Protection Act 2023 (NDPA), NDPC guidance, and the Federal Competition and Consumer Protection Act 2018 (FCCPA).
          </p>
          <p className="text-xs text-pending bg-surface rounded-xl px-4 py-3 leading-relaxed">
            Notice: These policy documents are configurable draft frameworks and do not constitute formal legal advice. Have qualified Nigerian legal counsel review and approve final documents before commercial launch or international expansion.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Policy Directory */}
          <nav
            aria-label="Platform legal policies"
            className="lg:col-span-4 rounded-2xl bg-surface p-3 space-y-1"
          >
            {LEGAL_DOCUMENTS.map((doc) => {
              const selected = doc.slug === activeDoc.slug;
              return (
                <Link
                  key={doc.slug}
                  to={`/legal/${doc.slug}`}
                  className={`block px-3.5 py-2.5 rounded-lg text-sm transition-colors ${
 selected
 ? 'bg-violet text-on-violet font-semibold' : 'text-ink/70 hover:text-ink hover:bg-ink/5'
}`}
                >
                  {doc.title}
                </Link>
              );
            })}
          </nav>

          {/* Document Body + Privacy Request Form */}
          <div className="lg:col-span-8 space-y-8">
            <article className="rounded-2xl bg-surface p-7 sm:p-10 space-y-6">
              <div className="pb-5">
                <p className="font-mono text-xs text-ink/50">
                  {activeDoc.version} · Effective {activeDoc.effectiveDate} · Status: {activeDoc.status}
                </p>
                <h2 className="text-2xl font-bold mt-2">{activeDoc.title}</h2>
                <p className="text-sm text-ink/68 mt-2 leading-relaxed">
                  {activeDoc.summary}
                </p>
              </div>

              <div className="space-y-6">
                {activeDoc.sections.map((section) => (
                  <section key={section.heading} className="space-y-2">
                    <h3 className="text-base font-bold text-ink">{section.heading}</h3>
                    <p className="text-sm text-ink/72 leading-relaxed">{section.body}</p>
                  </section>
                ))}
              </div>
            </article>

            {/* NDPA Privacy Request Form */}
            <section className="rounded-2xl bg-surface p-7 sm:p-8 space-y-4">
              <div>
                <h3 className="text-lg font-bold">Submit a Privacy Request</h3>
                <p className="text-xs text-ink/60 mt-1">
                  Request access, correction, portability, or deletion of personal data processed by Matif Creative Studio.
                </p>
              </div>

              {submitted ? (
                <div className="rounded-xl bg-paid/10 p-4 text-sm text-ink">
                  Your privacy request draft has been logged locally in this preview. In production, it writes directly to the <code className="font-mono">privacy_requests</code> table protected by RLS.
                </div>
              ) : (
                <form onSubmit={handlePrivacySubmit} className="grid sm:grid-cols-2 gap-3.5">
                  <input
                    type="email"
                    required
                    value={reqEmail}
                    onChange={(e) => setReqEmail(e.target.value)}
                    placeholder="Your email address"
                    className="px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                  />
                  <select
                    value={reqType}
                    onChange={(e) => setReqType(e.target.value)}
                    className="px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                  >
                    <option value="access">Data access request</option>
                    <option value="rectification">Correction / rectification</option>
                    <option value="erasure">Erasure / deletion</option>
                    <option value="portability">Data portability</option>
                    <option value="objection">Objection to processing</option>
                  </select>
                  <textarea
                    rows={2}
                    value={reqDetails}
                    onChange={(e) => setReqDetails(e.target.value)}
                    placeholder="Additional details (optional)"
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                  />
                  <button
                    type="submit"
                    className="sm:w-fit px-5 py-2.5 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold"
                  >
                    Submit Request
                  </button>
                </form>
              )}
            </section>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
