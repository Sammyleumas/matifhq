import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Layers,
  MessageCircle,
  Package,
  Receipt,
  Store,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import {
  RevealBlock,
  RevealHeading,
  RevealImage,
  AnimatedCounter,
} from '../components/motion/Reveal';
import { SafeImage } from '../components/ui/SafeImage';
import { MATIF_IMAGES } from '../data/seedData';
import { useWorkspace } from '../context/WorkspaceContext';

type FeatureKey =
  | 'studio' | 'drops' | 'storefront' | 'invoicing' | 'receipts' | 'whatsapp';

const BUSINESS_MODES = [
  {
    id: 'Product Vendor',
    index: '01.',
    title: 'Product Vendors',
    summary: 'Group apparel, accessories, skincare, or electronics into clean Collection Drops with clear pricing, stock status, and direct WhatsApp ordering.',
    image: MATIF_IMAGES.modeProduct,
    alt: 'Curated matte packaging boxes, structured leather tote, and folded garments on slate stone',
  },
  {
    id: 'Service Provider',
    index: '02.',
    title: 'Service Providers',
    summary: 'Present photography, design, consulting, and creative work inside multi-slide Studio Series portfolios linked straight to quote and invoice creation.',
    image: MATIF_IMAGES.modeService,
    alt: 'Brand designer reviewing identity guidelines and colour swatches at a timber studio desk',
  },
  {
    id: 'Hybrid Brand',
    index: '03.',
    title: 'Hybrid Brands',
    summary: 'Run physical goods and creative services under one storefront link, one customer directory, and one unified invoice and receipt ledger.',
    image: MATIF_IMAGES.modeHybrid,
    alt: 'Contemporary boutique showroom blending retail garments, ceramics, and a studio consultation area',
  },
];

const FEATURE_TABS: {
  key: FeatureKey;
  label: string;
  title: string;
  description: string;
  points: string[];
  icon: typeof Layers;
}[] = [
  {
    key: 'studio',
    label: 'Studio Series',
    title: 'Present creative work like a flagship portfolio.',
    description: 'Upload multi-slide project decks, arrange your visual sequence, add starting prices, and share individual series directly with prospective clients.',
    points: [ 'Multi-image vertical slide viewer for mobile and desktop', 'Reorder frames and toggle storefront visibility anytime', 'Direct one-tap link from any project into a prefilled invoice',
    ],
    icon: Layers,
  },
  {
    key: 'drops',
    label: 'Collection Drops',
    title: 'Organize product releases without spreadsheet chaos.',
    description: 'Publish curated product collections with clean studio imagery, clear NGN, USD, or GBP pricing, and live stock availability across your storefront.',
    points: [ 'Structured collections with multiple product entries', 'Instant WhatsApp order handoff with prefilled product details', 'Ready for Supabase Storage uploads in production',
    ],
    icon: Package,
  },
  {
    key: 'storefront',
    label: 'Public Storefronts',
    title: 'One memorable link built for WhatsApp traffic.',
    description: 'Every brand gets a mobile-first storefront at matifhq.com/yourbrand featuring logo or initials, business mode, collections, policies, and direct contact.',
    points: [ 'Generated dynamically from live workspace records', 'Displays vendor return, delivery, and cancellation policies', 'Fast, distraction-free layout tailored to phone screens',
    ],
    icon: Store,
  },
  {
    key: 'invoicing',
    label: 'Smart Invoicing',
    title: 'Multi-line bills with direct bank transfer details.',
    description: 'Build detailed invoices with quantities, discounts, delivery fees, tax rates, due dates, notes, and your own bank account snapshot.',
    points: [ 'Full lifecycle: Draft, Issued, Outstanding, Partially Paid, Fully Paid, Cancelled', 'Partial deposit tracking with live remaining balance math', 'Non-custodial: customers transfer directly to your bank account',
    ],
    icon: FileText,
  },
  {
    key: 'receipts',
    label: 'Receipts',
    title: 'Crisp 1080px PNG receipts ready for WhatsApp.',
    description: 'Confirm incoming customer transfers and issue clean, numbered receipts stamped as vendor-confirmed records with balance remaining.',
    points: [ 'High-resolution dark-navy and warm-ivory PNG Canvas export', 'Supports full settlements and partial milestone deposits', 'Includes clear vendor-confirmed (non-bank-verified) notice',
    ],
    icon: Receipt,
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp Ordering',
    title: 'Meet customers inside the app they already trust.',
    description: 'Share storefronts, Collection Drops, Studio Series decks, invoices, and receipts via structured WhatsApp links with clear prefilled messages.',
    points: [ 'Direct order inquiries prefilled with product name and price', 'One-tap invoice delivery with total and bank details', 'Zero payment custody or hidden platform transfer fees',
    ],
    icon: MessageCircle,
  },
];

const WORKFLOW_STEPS = [
  { num: '01.', title: 'Create your account', detail: 'Sign in with Google via Supabase Auth or explore the interactive workspace preview.' },
  { num: '02.', title: 'Set up your brand', detail: 'Add your identity, optional logo or automatic initials, business mode, currency, and bank details.' },
  { num: '03.', title: 'Showcase your work or products', detail: 'Publish multi-slide Studio Series projects or organize product Collection Drops.' },
  { num: '04.', title: 'Share your storefront', detail: 'Send your mobile-first matifhq.com/yourbrand link across WhatsApp and social bios.' },
  { num: '05.', title: 'Generate invoices', detail: 'Create multi-line invoices with discounts, delivery fees, tax fields, and direct bank details.' },
  { num: '06.', title: 'Manage your business transactions', detail: 'Record vendor-confirmed full or partial payments and export crisp PNG receipts.' },
];

export function LandingPage() {
  const [activeFeature, setActiveFeature] = useState<FeatureKey>('studio');
  const prefersReduced = useReducedMotion();
  const navigate = useNavigate();
  const { startPreviewSession } = useWorkspace();

  const currentTab = FEATURE_TABS.find((t) => t.key === activeFeature) || FEATURE_TABS[0];

  const handleExploreDemo = () => {
    startPreviewSession(false);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicNavbar />

      <main>
        {/* ============ HERO SECTION ============ */}
        <section className="relative pt-14 pb-20 lg:pt-20 lg:pb-28">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Editorial Copy */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <RevealBlock delay={0}>
                  <p className="text-xs font-medium tracking-wide text-ink/60 mb-5">
                    MatifHQ · A product of Matif Creative Studio
                  </p>
                </RevealBlock>

                <RevealHeading
                  as="h1"
                  text="Your business operating system for modern brands"
                  accentWord="operating"
                  className="text-[clamp(2.35rem,4.4vw,3.9rem)] font-bold leading-[1.08] tracking-tight text-ink"
                  delay={0.05}
                />

                <RevealBlock delay={0.18}>
                  <p className="mt-6 text-base sm:text-lg text-ink/72 leading-relaxed max-w-xl">
                    Showcase products and creative projects, publish a mobile-first storefront, issue multi-line invoices, and export crisp receipts — with customers paying directly into your own bank account.
                  </p>
                </RevealBlock>

                <RevealBlock delay={0.28}>
                  <div className="mt-9 flex flex-wrap items-center gap-3.5">
                    <Link
                      to="/auth"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Get Started</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={handleExploreDemo}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-elevated/75 hover:bg-elevated text-ink text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      Explore MatifHQ
                    </button>
                  </div>
                </RevealBlock>

                <RevealBlock delay={0.36}>
                  <div className="mt-10 pt-7 grid grid-cols-3 gap-6 max-w-lg">
                    <div>
                      <p className="font-mono text-2xl font-bold text-ink tabular-nums">
                        <AnimatedCounter value={3} />
                      </p>
                      <p className="mt-1 text-xs text-ink/58">Business modes</p>
                    </div>
                    <div>
                      <p className="font-mono text-2xl font-bold text-ink tabular-nums">
                        <AnimatedCounter value={3} />
                      </p>
                      <p className="mt-1 text-xs text-ink/58">Currencies · NGN, USD, GBP</p>
                    </div>
                    <div>
                      <p className="font-mono text-2xl font-bold text-ink tabular-nums">
                        <AnimatedCounter value={0} suffix="%" />
                      </p>
                      <p className="mt-1 text-xs text-ink/58">Payment custody</p>
                    </div>
                  </div>
                </RevealBlock>
              </div>

              {/* Right Visual + Anchored Product Preview */}
              <div className="lg:col-span-6 relative min-h-[380px] sm:min-h-[460px] flex flex-col">
                <RevealImage
                  src={MATIF_IMAGES.heroFounder}
                  alt="Independent Nigerian brand founder reviewing digital identity work in a dark architectural studio"
                  className="rounded-2xl flex-1 aspect-[16/11] lg:aspect-auto"
                  delay={0.12}
                />

                {/* Clean Product Preview Panel anchored cleanly inside bottom */}
                <RevealBlock
                  delay={0.3}
                  className="mt-4 sm:mt-0 sm:absolute sm:bottom-5 sm:left-5 sm:right-5 rounded-xl bg-surface/95 backdrop-blur-md p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                    <div>
                      <p className="text-xs font-medium text-ink/55">
                        Live preview · Matif Creative Studio
                      </p>
                      <p className="text-sm font-semibold text-ink mt-0.5">
                        INV-0043 · Oluwa Showroom Direction
                      </p>
                    </div>
                    <span className="font-mono text-xs text-accent font-medium">
                      Partially Paid
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-ink/50">Invoice Total</p>
                      <p className="font-mono font-semibold text-ink mt-0.5 tabular-nums">
                        ₦500,000
                      </p>
                    </div>
                    <div>
                      <p className="text-ink/50">Confirmed Paid</p>
                      <p className="font-mono font-semibold text-paid mt-0.5 tabular-nums">
                        ₦250,000
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-ink/50">Balance Due</p>
                      <p className="font-mono font-semibold text-pending mt-0.5 tabular-nums">
                        ₦250,000
                      </p>
                    </div>
                  </div>
                </RevealBlock>
              </div>
            </div>
          </div>
        </section>

        {/* ============ THREE BUSINESS MODES ============ */}
        <section id="modes" className="py-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-14">
              <RevealBlock>
                <p className="text-xs font-medium text-accent mb-3">
                  Three business categories
                </p>
              </RevealBlock>
              <RevealHeading
                text="Built for the way independent businesses actually sell"
                accentWord="actually"
                className="text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-[1.15] tracking-tight text-ink"
              />
              <RevealBlock delay={0.12}>
                <p className="mt-4 text-base text-ink/68 leading-relaxed">
                  Select a focused workspace mode during onboarding and switch seamlessly as your business expands.
                </p>
              </RevealBlock>
            </div>

            <div className="grid md:grid-cols-3 gap-7 lg:gap-8">
              {BUSINESS_MODES.map((mode, idx) => (
                <RevealBlock key={mode.id} delay={idx * 0.08} className="flex flex-col h-full">
                  <article className="group flex flex-col h-full rounded-2xl overflow-hidden bg-surface transition-colors">
                    <div className="aspect-[4/3] overflow-hidden bg-elevated">
                      <SafeImage
                        src={mode.image}
                        alt={mode.alt}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1 justify-between">
                      <div>
                        <p className="font-mono text-xs text-accent mb-2">{mode.index}</p>
                        <h3 className="text-xl font-bold text-ink">{mode.title}</h3>
                        <p className="mt-3 text-sm text-ink/68 leading-relaxed">
                          {mode.summary}
                        </p>
                      </div>
                      <Link
                        to="/auth"
                        className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-accent transition-colors w-fit"
                      >
                        <span>Start as {mode.title}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </article>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>

        {/* ============ INTERACTIVE FEATURE SHOWCASE ============ */}
        <section id="features" className="py-24 bg-sidebar">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
              <div className="max-w-2xl">
                <RevealBlock>
                  <p className="text-xs font-medium text-accent mb-3">
                    Platform capabilities
                  </p>
                </RevealBlock>
                <RevealHeading
                  text="Every showcase, invoice, and receipt inside one connected workspace"
                  accentWord="connected"
                  className="text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-[1.15] tracking-tight text-ink"
                />
              </div>
              <RevealBlock delay={0.1}>
                <Link
                  to="/store/matifcreative"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Inspect live storefront</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </RevealBlock>
            </div>

            {/* Interactive Segmented Control */}
            <div
              role="tablist"
              aria-label="MatifHQ platform features"
              className="flex flex-wrap gap-2 pb-8"
            >
              {FEATURE_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = tab.key === activeFeature;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFeature(tab.key)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
 active
 ? 'bg-violet text-on-violet' : 'bg-surface text-ink/70 hover:text-ink'
}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Feature Stage */}
            <div className="pt-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentTab.key}
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="grid lg:grid-cols-12 gap-10 items-center"
                >
                  <div className="lg:col-span-5 space-y-6">
                    <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink leading-snug">
                      {currentTab.title}
                    </h3>
                    <p className="text-base text-ink/70 leading-relaxed">
                      {currentTab.description}
                    </p>
                    <ul className="space-y-3 pt-2">
                      {currentTab.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-3 text-sm text-ink/85">
                          <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleExploreDemo}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-ink text-canvas hover:bg-ink/90 text-sm font-semibold transition-colors whitespace-nowrap"
                      >
                        <span>Open in workspace preview</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Realistic Interface Preview per Tab */}
                  <div className="lg:col-span-7">
                    <FeaturePreviewPanel feature={currentTab.key} />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ============ HOW MATIFHQ WORKS ============ */}
        <section id="how-it-works" className="py-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-14">
              <RevealBlock>
                <p className="text-xs font-medium text-accent mb-3">
                  How MatifHQ works
                </p>
              </RevealBlock>
              <RevealHeading
                text="Six straightforward steps from setup to receipt"
                accentWord="straightforward"
                className="text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-[1.15] tracking-tight text-ink"
              />
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
              {WORKFLOW_STEPS.map((step, idx) => (
                <RevealBlock
                  key={step.num}
                  delay={idx * 0.06}
                  className="pt-6"
                >
                  <p className="font-mono text-sm text-accent mb-3">{step.num}</p>
                  <h3 className="text-lg font-bold text-ink">{step.title}</h3>
                  <p className="mt-2.5 text-sm text-ink/68 leading-relaxed">
                    {step.detail}
                  </p>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>

        {/* ============ FINAL CTA ============ */}
        <section className="py-24">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <RevealBlock className="rounded-3xl bg-surface p-10 sm:p-16 text-center">
              <p className="text-xs font-medium text-accent mb-4">
                Built for Nigerian & international independent brands
              </p>
              <h2 className="text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-tight text-ink leading-[1.12] max-w-2xl mx-auto">
                Ready to give your brand a proper headquarters?
              </h2>
              <p className="mt-5 text-base text-ink/68 max-w-xl mx-auto leading-relaxed">
                Launch your storefront, organize your work, and manage direct bank-transfer invoices and receipts from one focused operating system.
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/auth?mode=signup"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Create Your Account</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/store/matifcreative"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-elevated/75 hover:bg-elevated text-ink text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>View Sample Storefront</span>
                </Link>
              </div>
            </RevealBlock>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

function FeaturePreviewPanel({ feature }: { feature: FeatureKey }) {
  if (feature === 'studio') {
    return (
      <div className="rounded-2xl overflow-hidden bg-surface">
        <div className="aspect-[16/10] overflow-hidden">
          <SafeImage
            src={MATIF_IMAGES.studioSeries}
            alt="Minimalist dark stationery, warm ivory cotton cards, and embossed packaging sleeve"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-ink/55">Studio Series · Brand Design · 3 Slides</p>
            <p className="text-base font-bold text-ink mt-1">Kúsi Fintech Visual Identity</p>
          </div>
          <p className="font-mono text-sm font-semibold text-ink tabular-nums">
            From ₦380,000
          </p>
        </div>
      </div>
    );
  }

  if (feature === 'drops') {
    return (
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl overflow-hidden bg-surface">
          <div className="aspect-[4/3] overflow-hidden">
            <SafeImage
              src={MATIF_IMAGES.collectionDrop}
              alt="Minimalist brushed steel wristwatch with dark leather strap"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-5">
            <p className="text-xs text-ink/55">December Studio Drop · In stock</p>
            <p className="text-sm font-bold text-ink mt-1">Minimalist Steel Wristwatch</p>
            <p className="font-mono text-sm text-accent mt-1 tabular-nums">₦85,000</p>
          </div>
        </div>
        <div className="rounded-2xl overflow-hidden bg-surface">
          <div className="aspect-[4/3] overflow-hidden">
            <SafeImage
              src={MATIF_IMAGES.modeProduct}
              alt="Structured matte black leather tote and warm ivory packaging boxes"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-5">
            <p className="text-xs text-ink/55">December Studio Drop · In stock</p>
            <p className="text-sm font-bold text-ink mt-1">Structured Noir Leather Tote</p>
            <p className="font-mono text-sm text-accent mt-1 tabular-nums">₦120,000</p>
          </div>
        </div>
      </div>
    );
  }

  if (feature === 'storefront') {
    return (
      <div className="rounded-2xl bg-surface p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-violet text-on-violet font-bold flex items-center justify-center text-sm">
              MC
            </div>
            <div>
              <p className="text-sm font-bold text-ink">Matif Creative Studio</p>
              <p className="font-mono text-xs text-ink/50">matifhq.com/store/matifcreative</p>
            </div>
          </div>
          <span className="text-xs text-ink/60">Hybrid Brand</span>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-elevated">
            <SafeImage
              src={MATIF_IMAGES.modeHybrid}
              alt="Boutique studio storefront showroom"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between gap-4">
            <p className="text-sm text-ink/72 leading-relaxed">
              Customers browse collections, inspect Studio Series case studies, read your refund & delivery policies, and message you directly on WhatsApp.
            </p>
            <div className="text-xs text-ink/55 space-y-1.5 pt-3">
              <p>Delivery: Same-day Lagos dispatch before 12pm</p>
              <p>Payments: Direct vendor bank transfer</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (feature === 'invoicing') {
    return (
      <div className="rounded-2xl bg-surface p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div>
            <p className="font-mono text-xs text-accent">INV-0044 · Outstanding</p>
            <p className="text-lg font-bold text-ink mt-0.5">Tunde Apparel Lagos</p>
          </div>
          <p className="font-mono text-2xl font-bold text-ink tabular-nums">₦146,000</p>
        </div>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-ink/78">Minimalist Steel Wristwatch × 1</span>
            <span className="font-mono tabular-nums text-ink">₦85,000</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-ink/78">Monogram Packaging Set × 2</span>
            <span className="font-mono tabular-nums text-ink">₦56,000</span>
          </div>
          <div className="flex items-center justify-between text-ink/60">
            <span>Delivery Fee</span>
            <span className="font-mono tabular-nums">₦5,000</span>
          </div>
        </div>
        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-ink/58">GTBank · 0123456789 · Matif Creative Studio</span>
          <span className="text-accent font-medium">Direct vendor payment</span>
        </div>
      </div>
    );
  }

  if (feature === 'receipts') {
    return (
      <div className="rounded-2xl bg-surface p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4">
          <div>
            <p className="font-mono text-xs text-paid">RCT-0018 · Vendor Confirmed</p>
            <p className="text-lg font-bold text-ink mt-0.5">Chidi Interiors</p>
          </div>
          <p className="font-mono text-xs text-ink/55">Ref INV-0043</p>
        </div>
        <div>
          <p className="text-xs text-ink/55">Amount Received</p>
          <p className="font-mono text-4xl font-bold text-paid mt-1 tabular-nums">₦250,000</p>
          <p className="text-xs text-ink/60 mt-2">
            Remaining balance: <span className="font-mono tabular-nums text-pending">₦250,000</span>
          </p>
        </div>
        <p className="text-xs text-ink/52 pt-4 leading-relaxed">
          Exported as a crisp 1080px PNG via Canvas. Confirmation reflects the vendor’s record of direct payment, not automated bank verification.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-surface p-6 sm:p-8 space-y-5">
      <div className="flex items-center justify-between pb-4">
        <p className="text-sm font-semibold text-ink">Prefilled WhatsApp Order Message</p>
        <span className="text-xs text-paid">Ready to send</span>
      </div>
      <div className="rounded-xl bg-canvas p-5 text-sm text-ink/85 leading-relaxed space-y-2">
        <p>Hello Matif Creative Studio,</p>
        <p>
          I viewed “Minimalist Steel Wristwatch” (listed at ₦85,000) on your MatifHQ storefront and would like to order or confirm availability.
        </p>
      </div>
      <p className="text-xs text-ink/55">
        WhatsApp links open direct customer-to-vendor conversations. MatifHQ does not process WhatsApp payments.
      </p>
    </div>
  );
}
