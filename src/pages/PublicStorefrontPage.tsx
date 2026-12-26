import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MessageCircle, ArrowLeft, MapPin, Mail, ChevronRight } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { DEMO_WORKSPACE } from '../data/seedData';
import { BrandAvatar, MatifLogoMark } from '../components/brand/MatifLogoMark';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { SafeImage } from '../components/ui/SafeImage';
import { formatMoney } from '../lib/currency';
import {
  buildWhatsAppUrl,
  shareOrderMessage,
  shareStorefrontMessage,
} from '../lib/whatsapp';
import { VENDOR_POLICY_FIELDS } from '../data/legalDocuments';
import { StudioSeriesViewerModal } from '../components/showcase/ShowcaseModals';
import type { StudioProject } from '../types/matif';

export function PublicStorefrontPage() {
  const { slug } = useParams<{ slug: string }>();
  const { workspace } = useWorkspace();
  const [selectedProject, setSelectedProject] = useState<StudioProject | null>(null);
  const [sectionTab, setSectionTab] = useState<'all' | 'drops' | 'studio' | 'policies'>('all');

  // Resolve active brand or demo showcase when browsing /matifcreative
  const resolved =
    workspace.brand.slug === slug
      ? workspace
      : slug === DEMO_WORKSPACE.brand.slug
        ? DEMO_WORKSPACE
        : null;

  if (!resolved) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center px-5 text-center space-y-4">
        <MatifLogoMark size={40} />
        <h1 className="text-2xl font-bold">Storefront not found</h1>
        <p className="text-sm text-ink/62 max-w-md">
          No published brand storefront matches <span className="font-mono">/{slug}</span> in this workspace.
        </p>
        <div className="flex gap-3 pt-2">
          <Link to="/" className="px-5 py-2.5 rounded-lg bg-violet text-on-violet text-sm font-semibold">
            Return Home
          </Link>
          <Link
            to="/matifcreative"
            className="px-5 py-2.5 rounded-lg bg-elevated/75 hover:bg-elevated text-sm font-semibold"
          >
            View Demo Storefront
          </Link>
        </div>
      </div>
    );
  }

  const { brand, studioProjects, collections } = resolved;
  const currency = brand.settings.currency;

  const hasDrops = collections.some((c) => c.products.length > 0);
  const hasStudio = studioProjects.length > 0;

  return (
    <div className="min-h-screen bg-canvas text-ink pb-20">
      {/* Compact Storefront Top Bar */}
      <header className="sticky top-0 z-30 surface-glass">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs text-ink/65 hover:text-ink whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>MatifHQ</span>
          </Link>
          <span className="font-mono text-xs text-ink/50 truncate">
            matifhq.com/{brand.slug}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <a
              href={buildWhatsAppUrl(brand.whatsapp, shareStorefrontMessage(brand))}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2FB380] text-[#151827] text-xs font-bold whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 pt-10 space-y-10">
        {/* Brand Header */}
        <section className="rounded-2xl bg-surface p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center gap-6">
          <BrandAvatar name={brand.brandName} logoUrl={brand.logoUrl} size={76} />
          <div className="flex-1 space-y-2.5">
            <p className="text-xs text-accent font-medium">{brand.mode}</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{brand.brandName}</h1>
            <p className="text-sm text-ink/70 leading-relaxed max-w-2xl">
              {brand.description || brand.tagline}
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-ink/55">
              {brand.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {brand.location}
                </span>
              )}
              {brand.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  {brand.email}
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Section Filter Tabs */}
        <div className="flex flex-wrap gap-2 pb-4">
          {[
            { id: 'all', label: 'All' },
            ...(hasDrops ? [{ id: 'drops', label: 'Collections' }] : []),
            ...(hasStudio ? [{ id: 'studio', label: 'Studio Series' }] : []),
            { id: 'policies', label: 'Policies' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionTab(tab.id as typeof sectionTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
 sectionTab === tab.id
 ? 'bg-violet text-on-violet' : 'bg-surface text-ink/68 hover:text-ink'
}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Collection Drops */}
        {(sectionTab === 'all' || sectionTab === 'drops') &&
          collections.map((col) => (
            <section key={col.id} className="space-y-5">
              <div>
                <h2 className="text-xl font-bold">{col.title}</h2>
                <p className="text-sm text-ink/60 mt-1">{col.description}</p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {col.products.map((prod) => (
                  <article
                    key={prod.id}
                    className="rounded-2xl overflow-hidden bg-surface flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-elevated">
                      <SafeImage
                        src={prod.imageUrl}
                        alt={prod.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-xs text-ink/50">
                          {prod.inStock ? 'Available to order' : 'Out of stock'}
                        </p>
                        <h3 className="font-bold text-base mt-1">{prod.title}</h3>
                        <p className="text-xs text-ink/65 mt-1.5 leading-relaxed">
                          {prod.description}
                        </p>
                      </div>
                      <div className="pt-3 flex items-center justify-between gap-3">
                        <span className="font-mono text-base font-bold tabular-nums">
                          {formatMoney(prod.price, currency)}
                        </span>
                        <a
                          href={buildWhatsAppUrl(
                            brand.whatsapp,
                            shareOrderMessage(brand, prod.title, prod.price),
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-xs font-semibold whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Order</span>
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}

        {/* Studio Series */}
        {(sectionTab === 'all' || sectionTab === 'studio') && hasStudio && (
          <section className="space-y-5">
            <div>
              <h2 className="text-xl font-bold">Studio Series</h2>
              <p className="text-sm text-ink/60 mt-1">
                Tap any project to browse slides and inquire directly.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6">
              {studioProjects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedProject(proj)}
                  className="text-left rounded-2xl overflow-hidden bg-surface transition-colors flex flex-col"
                >
                  <div className="aspect-[16/10] bg-elevated">
                    <SafeImage
                      src={proj.images[0]?.url || ''}
                      alt={proj.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-accent">
                        {proj.category} · {proj.images.length} slides
                      </p>
                      <h3 className="text-lg font-bold mt-1">{proj.title}</h3>
                      <p className="font-mono text-xs text-ink/65 mt-1 tabular-nums">
                        {proj.startingPrice > 0
                          ? `From ${formatMoney(proj.startingPrice, currency)}`
                          : 'Custom quote'}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-ink/45 shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Vendor Policies */}
        {(sectionTab === 'all' || sectionTab === 'policies') && (
          <section className="rounded-2xl bg-surface p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-xl font-bold">Business Policies</h2>
              <p className="text-xs text-ink/55 mt-1">
                Direct payments are settled with {brand.brandName}. MatifHQ does not hold or verify customer funds.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6">
              {VENDOR_POLICY_FIELDS.map((field) => {
                const value = brand.policies[field.key];
                if (!value) return null;
                return (
                  <div key={field.key} className="space-y-1.5">
                    <h3 className="text-sm font-semibold text-ink">{field.label}</h3>
                    <p className="text-xs text-ink/62 leading-relaxed">{value}</p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <footer className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink/48">
          <span>Powered by MatifHQ · A product of Matif Creative Studio</span>
          <Link to="/legal" className="hover:text-ink">
            Legal & Compliance Centre
          </Link>
        </footer>
      </main>

      {selectedProject && (
        <StudioSeriesViewerModal
          project={selectedProject}
          brand={brand}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </div>
  );
}
