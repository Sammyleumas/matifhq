import React, { useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MessageCircle, ArrowLeft, MapPin, Mail, ChevronRight } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { resolveMarketplaceBrandBySlug } from '../lib/marketplace';
import { BrandAvatar, MatifLogoMark } from '../components/brand/MatifLogoMark';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { SafeImage } from '../components/ui/SafeImage';
import { formatMoney } from '../lib/currency';
import { formatPricingDisplay } from '../lib/terminology';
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
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Resolve /store/preview to current workspace, or look up any registered marketplace brand
  const resolved =
    !slug || slug === 'preview'
      ? workspace
      : resolveMarketplaceBrandBySlug(slug, workspace);

  if (!resolved) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center px-5 text-center space-y-4">
        <MatifLogoMark size={44} />
        <h1 className="text-2xl font-bold">Storefront not found</h1>
        <p className="text-sm text-ink/62 max-w-md">
          No published brand storefront matches <span className="font-mono">/{slug}</span> in this workspace.
        </p>
        <div className="flex gap-3 pt-2">
          <Link to="/" className="px-5 py-2.5 rounded-lg bg-violet text-on-violet text-sm font-semibold">
            Return Home
          </Link>
          <Link
            to="/store/matifcreative"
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
  const accent = brand.accentColor || '#6255CB';

  const hasDrops = collections.some((c) => c.products.length > 0);
  const hasStudio = studioProjects.length > 0;

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    studioProjects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    collections.forEach((c) => {
      set.add(c.title);
    });
    return Array.from(set);
  }, [studioProjects, collections]);

  const filteredProjects = studioProjects.filter(
    (p) => selectedCategory === 'All' || p.category === selectedCategory,
  );
  const filteredCollections = collections.filter(
    (c) => selectedCategory === 'All' || c.title === selectedCategory,
  );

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
            matifhq.com/store/{brand.slug}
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
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <BrandAvatar
              name={brand.brandName}
              logoUrl={brand.logoUrl}
              accentColor={accent}
              size={34}
            />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 pt-10 space-y-10">
        {/* Brand Header tinted gently with Vendor Accent Color */}
        <section className="rounded-2xl overflow-hidden bg-surface">
          <div className="h-2.5 w-full" style={{ backgroundColor: accent }} />
          <div className="p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center gap-6">
            <BrandAvatar
              name={brand.brandName}
              logoUrl={brand.logoUrl}
              accentColor={accent}
              size={76}
            />
            <div className="flex-1 space-y-2.5">
              <p className="text-xs font-semibold" style={{ color: accent }}>
                {brand.mode}
              </p>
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
          </div>
        </section>

        {/* Section Filter Tabs & Category Filters */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All' },
              ...(hasDrops ? [{ id: 'drops', label: 'Collections' }] : []),
              ...(hasStudio ? [{ id: 'studio', label: 'Studio Series' }] : []),
              { id: 'policies', label: 'Policies' },
            ].map((tab) => {
              const active = sectionTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSectionTab(tab.id as typeof sectionTab)}
                  style={active ? { backgroundColor: accent, color: '#FDF6EC' } : undefined}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active ? '' : 'bg-surface text-ink/68 hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {sectionTab !== 'policies' && categories.length > 2 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      active ? 'bg-ink text-canvas' : 'bg-elevated/65 text-ink/65 hover:text-ink'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Collection Drops */}
        {(sectionTab === 'all' || sectionTab === 'drops') &&
          filteredCollections.map((col) => (
            <section key={col.id} className="space-y-5">
              <div>
                <h2 className="text-xl font-bold">{col.title}</h2>
                <p className="text-sm text-ink/60 mt-1">{col.description}</p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
                {col.products.map((prod) => (
                  <article
                    key={prod.id}
                    className="rounded-2xl overflow-hidden bg-surface flex flex-col"
                  >
                    <div className="w-full bg-elevated flex justify-center">
                      <SafeImage
                        src={prod.imageUrl}
                        alt={prod.title}
                        className="max-w-full h-auto block"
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
                          {formatPricingDisplay(prod.price, prod.pricingMode || 'fixed', (amt) =>
                            formatMoney(amt, currency),
                          )}
                        </span>
                        <a
                          href={buildWhatsAppUrl(
                            brand.whatsapp,
                            shareOrderMessage(brand, prod.title, prod.price),
                          )}
                          target="_blank"
                          rel="noreferrer"
                          style={{ backgroundColor: accent, color: '#FDF6EC' }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap hover:opacity-90 transition-opacity"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Order / Inquire</span>
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}

        {/* Studio Series */}
        {(sectionTab === 'all' || sectionTab === 'studio') && filteredProjects.length > 0 && (
          <section className="space-y-5">
            <div>
              <h2 className="text-xl font-bold">Studio Series</h2>
              <p className="text-sm text-ink/60 mt-1">
                Tap any project to scroll down through all images and inquire directly.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6 items-start">
              {filteredProjects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedProject(proj)}
                  className="text-left rounded-2xl overflow-hidden bg-surface transition-colors flex flex-col"
                >
                  <div className="w-full bg-elevated flex justify-center">
                    <SafeImage
                      src={proj.images[0]?.url || ''}
                      alt={proj.title}
                      className="max-w-full h-auto block"
                    />
                  </div>
                  <div className="p-5 w-full flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium" style={{ color: accent }}>
                        {proj.category} · {proj.images.length}{' '}
                        {proj.images.length === 1 ? 'image' : 'images'}
                      </p>
                      <h3 className="text-lg font-bold mt-1">{proj.title}</h3>
                      <p className="font-mono text-xs text-ink/65 mt-1 tabular-nums">
                        {formatPricingDisplay(proj.startingPrice, proj.pricingMode, (amt) =>
                          formatMoney(amt, currency),
                        )}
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

        <footer className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink/52">
          <Link to="/" className="inline-flex items-center gap-2 hover:text-ink transition-colors">
            <MatifLogoMark size={24} />
            <span>Powered by MatifHQ · A product of Matif Creative Studio</span>
          </Link>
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
