import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Package,
  Store,
  FileText,
  Receipt,
  Users,
  Settings,
  Plus,
  Copy,
  Check,
  ExternalLink,
  LogOut,
  Trash2,
  Eye,
  Menu,
  X,
  MessageCircle,
  Search,
  Share2,
  Upload,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { BrandAvatar } from '../components/brand/MatifLogoMark';
import { SafeImage } from '../components/ui/SafeImage';
import { InvoiceStatusLabel } from '../components/ui/StatusText';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import {
  CURRENCIES,
  calculateInvoiceTotals,
  formatMoney,
  slugifyBrand,
} from '../lib/currency';
import {
  buildWhatsAppUrl,
  getPublicStorefrontUrl,
  shareStorefrontMessage,
} from '../lib/whatsapp';
import {
  VENDOR_ACCENT_PRESETS,
  compressLogoFile,
  formatPricingDisplay,
  getBusinessTerminology,
} from '../lib/terminology';
import { VENDOR_POLICY_FIELDS } from '../data/legalDocuments';
import { MATIF_IMAGES } from '../data/seedData';
import {
  NewStudioProjectModal,
  StudioSeriesViewerModal,
} from '../components/showcase/ShowcaseModals';
import {
  CreateInvoiceModal,
  DocumentExportModal,
  RecordPaymentModal,
} from '../components/billing/BillingModals';
import type {
  BusinessMode,
  CurrencyCode,
  InvoiceRecord,
  InvoiceStatus,
  ReceiptRecord,
  StudioProject,
} from '../types/matif';

type DashModule =
  | 'overview' | 'studio' | 'drops' | 'storefront' | 'invoices' | 'receipts' | 'customers' | 'settings';

const NAV_ITEMS: { id: DashModule; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'studio', label: 'Studio Series', icon: Layers },
  { id: 'drops', label: 'Collection Drops', icon: Package },
  { id: 'storefront', label: 'Storefront', icon: Store },
  { id: 'invoices', label: 'Invoices', icon: FileText },
  { id: 'receipts', label: 'Receipts', icon: Receipt },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'settings', label: 'Brand Settings', icon: Settings },
];

export function DashboardPage({
  initialTab = 'overview',
  openNewInvoice = false,
}: {
  initialTab?: DashModule;
  openNewInvoice?: boolean;
}) {
  const {
    workspace,
    isSupabaseReady,
    isDemoSession,
    authUser,
    accountEmail,
    signOutAll,
    clearWorkspace,
    resetDemoWorkspace,
    updateBrand,
    updateBrandSettings,
    updateBrandPolicies,
    addStudioProject,
    deleteStudioProject,
    addCollection,
    updateCollection,
    deleteCollection,
    addProductToCollection,
    deleteProductFromCollection,
    addCustomer,
    deleteCustomer,
    createInvoice,
    updateInvoiceStatus,
    deleteInvoice,
    recordPayment,
    notify,
  } = useWorkspace();

  const navigate = useNavigate();
  const [active, setActive] = useState<DashModule>(initialTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Modals state
  const [showNewStudio, setShowNewStudio] = useState(false);
  const [viewingProject, setViewingProject] = useState<StudioProject | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(openNewInvoice);
  const [invoicePrefill, setInvoicePrefill] = useState<{ description: string; unitPrice: number } | undefined>();
  const [recordingInvoice, setRecordingInvoice] = useState<InvoiceRecord | null>(null);
  const [exportTarget, setExportTarget] = useState<{
    invoice?: InvoiceRecord | null;
    receipt?: ReceiptRecord | null;
  } | null>(null);

  // Invoice filters
  const [invoiceQuery, setInvoiceQuery] = useState('');
  const [invoiceFilter, setInvoiceFilter] = useState<'All' | InvoiceStatus>('All');

  // Collection Drop inline form
  const [showNewCollection, setShowNewCollection] = useState(false);
  const [colTitle, setColTitle] = useState('');
  const [colDesc, setColDesc] = useState('');
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(
    workspace.collections[0]?.id || null,
  );
  const [prodTitle, setProdTitle] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodPricingMode, setProdPricingMode] = useState<'fixed' | 'starting_from' | 'quote'>('fixed');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState('');

  // Customer inline form
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custAddress, setCustAddress] = useState('');

  const { brand } = workspace;
  const currency = brand.settings.currency;
  const terms = getBusinessTerminology(brand.mode);

  // Real calculated KPIs
  const metrics = useMemo(() => {
    let totalBilled = 0;
    let collected = 0;
    let pending = 0;
    workspace.invoices.forEach((inv) => {
      if (inv.status === 'Cancelled' || inv.status === 'Draft') return;
      const t = calculateInvoiceTotals(inv);
      totalBilled += t.total;
      collected += t.amountPaid;
      pending += t.balanceDue;
    });
    return { totalBilled, collected, pending };
  }, [workspace.invoices]);

  const filteredInvoices = useMemo(() => {
    return workspace.invoices.filter((inv) => {
      const matchesStatus = invoiceFilter === 'All' || inv.status === invoiceFilter;
      const q = invoiceQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [workspace.invoices, invoiceFilter, invoiceQuery]);

  const copyStorefrontLink = async () => {
    const url = getPublicStorefrontUrl(brand.slug);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore clipboard restrictions
    }
    setCopiedLink(true);
    notify('Storefront link copied');
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleProductFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setProdImage(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressLogoFile(file, 300);
      updateBrand({ logoUrl: compressed });
      notify('Brand logo updated & optimized');
    } catch {
      notify('Could not process that image file', 'warning');
    }
  };

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!colTitle.trim()) return;
    addCollection({
      title: colTitle.trim(),
      description: colDesc.trim() || 'Curated collection available on our storefront.',
      coverImageUrl: MATIF_IMAGES.collectionDrop,
      isPublished: true,
      products: [],
    });
    setColTitle('');
    setColDesc('');
    setShowNewCollection(false);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCol = activeCollectionId || workspace.collections[0]?.id;
    if (!targetCol || !prodTitle.trim()) return;
    addProductToCollection(targetCol, {
      title: prodTitle.trim(),
      description: prodDesc.trim() || 'Available for direct WhatsApp ordering.',
      price: prodPricingMode === 'quote' ? 0 : Number(prodPrice || 0),
      pricingMode: prodPricingMode,
      imageUrl: prodImage || MATIF_IMAGES.collectionDrop,
      inStock: true,
    });
    setProdTitle('');
    setProdPrice('');
    setProdDesc('');
    setProdImage('');
  };

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim()) return;
    addCustomer({
      name: custName.trim(),
      email: custEmail.trim(),
      phone: custPhone.trim(),
      whatsapp: custPhone.trim(),
      address: custAddress.trim(),
      notes: '',
    });
    setCustName('');
    setCustPhone('');
    setCustEmail('');
    setCustAddress('');
  };

  const openPrefilledInvoice = (description: string, unitPrice: number) => {
    setInvoicePrefill({ description, unitPrice });
    setShowInvoiceModal(true);
  };

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === active)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-sidebar sticky top-0 h-screen">
        <div className="h-[72px] px-5 flex items-center gap-2.5">
          <Link to={`/store/${brand.slug}`} className="inline-flex items-center gap-2.5 min-w-0">
            <BrandAvatar
              name={brand.brandName}
              logoUrl={brand.logoUrl}
              accentColor={brand.accentColor}
              size={32}
            />
            <span className="text-sm font-bold tracking-tight truncate">{brand.brandName}</span>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
 isActive
 ? 'bg-violet text-on-violet' : 'text-ink/68 hover:text-ink hover:bg-ink/5'
}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <BrandAvatar
              name={brand.brandName}
              logoUrl={brand.logoUrl}
              accentColor={brand.accentColor}
              size={34}
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ink truncate">{brand.brandName}</p>
              <p className="text-[11px] text-ink/48 truncate">
                {accountEmail || brand.email || brand.mode}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              await signOutAll();
              navigate('/');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-ink/62 hover:text-ink hover:bg-ink/5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
          <p className="px-3 text-[10px] text-ink/38">Powered by MatifHQ</p>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-backdrop" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-72 max-w-[82vw] bg-sidebar flex flex-col">
            <div className="h-[68px] px-5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-bold min-w-0">
                <BrandAvatar
                  name={brand.brandName}
                  logoUrl={brand.logoUrl}
                  accentColor={brand.accentColor}
                  size={28}
                />
                <span className="truncate">{brand.brandName}</span>
              </span>
              <button type="button" onClick={() => setSidebarOpen(false)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActive(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
 active === item.id
 ? 'bg-violet text-on-violet' : 'text-ink/72 hover:bg-ink/5'
}`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-[72px] px-5 sm:px-8 surface-glass flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-elevated/75 hover:bg-elevated text-ink"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-ink/50 truncate">
                {brand.brandName}
              </p>
              <h1 className="text-base sm:text-lg font-bold text-ink truncate">
                {currentNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <Link
              to={`/store/${brand.slug}`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-elevated/75 hover:bg-elevated text-xs font-semibold text-ink whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setInvoicePrefill(undefined);
                setShowInvoiceModal(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New {terms.invoiceShort}</span>
            </button>

            {/* Logged-in user's own brand logo at top right corner */}
            <div className="relative pl-1">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                aria-label={`${brand.brandName} account menu`}
                title={brand.brandName}
                className="inline-flex items-center justify-center rounded-xl transition-transform hover:scale-105 focus:outline-none"
              >
                <BrandAvatar
                  name={brand.brandName}
                  logoUrl={brand.logoUrl}
                  accentColor={brand.accentColor}
                  size={38}
                />
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-surface shadow-[0_18px_50px_-14px_rgba(21,24,39,0.28)] dark:shadow-[0_18px_50px_-14px_rgba(0,0,0,0.7)] p-4 z-50 space-y-3">
                    <div className="flex items-center gap-3">
                      <BrandAvatar
                        name={brand.brandName}
                        logoUrl={brand.logoUrl}
                        accentColor={brand.accentColor}
                        size={42}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-ink truncate">{brand.brandName}</p>
                        <p className="text-[11px] text-ink/55 truncate">
                          {accountEmail || brand.email || 'Add email in settings'}
                        </p>
                        <p className="text-[10px] font-semibold text-accent mt-0.5">{brand.mode}</p>
                      </div>
                    </div>

                    <div className="space-y-1 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          setActive('settings');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-ink/80 hover:text-ink hover:bg-canvas transition-colors"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>Brand Settings &amp; Logo</span>
                      </button>
                      <Link
                        to={`/store/${brand.slug}`}
                        onClick={() => setUserMenuOpen(false)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-ink/80 hover:text-ink hover:bg-canvas transition-colors"
                      >
                        <Store className="w-3.5 h-3.5" />
                        <span>View My Storefront</span>
                      </Link>
                      <Link
                        to="/marketplace"
                        onClick={() => setUserMenuOpen(false)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-ink/80 hover:text-ink hover:bg-canvas transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Browse Marketplace</span>
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          setUserMenuOpen(false);
                          await signOutAll();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-danger hover:bg-danger/10 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Demo / Preview Notice */}
        {(isDemoSession || (!isSupabaseReady && !authUser)) && (
          <div className="px-5 sm:px-8 py-2.5 bg-surface text-xs text-ink/68 flex flex-wrap items-center justify-between gap-2">
            <span>
              {isDemoSession
                ? 'Viewing sample demo workspace · edit in Brand Settings or reset to your own brand anytime.'
                : 'Your workspace saves locally in this browser. Connect Supabase env vars for cloud sync & live Google OAuth.'}
            </span>
            <button
              type="button"
              onClick={() => setActive('settings')}
              className="text-accent hover:text-ink font-medium whitespace-nowrap"
            >
              Brand settings
            </button>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 pb-24 lg:pb-8 max-w-6xl w-full mx-auto space-y-8">
          {/* ============== 1. OVERVIEW ============== */}
          {active === 'overview' && (
            <div className="space-y-8">
              <div className="grid sm:grid-cols-3 gap-5">
                <div className="p-6 rounded-2xl bg-surface">
                  <p className="text-xs text-ink/55">Total billed</p>
                  <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                    {formatMoney(metrics.totalBilled, currency)}
                  </p>
                </div>
                <div className="p-6 rounded-2xl bg-surface">
                  <p className="text-xs text-ink/55">Collected revenue (vendor confirmed)</p>
                  <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-paid tabular-nums">
                    {formatMoney(metrics.collected, currency)}
                  </p>
                </div>
                <div className="p-6 rounded-2xl bg-surface">
                  <p className="text-xs text-ink/55">Pending balance</p>
                  <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-pending tabular-nums">
                    {formatMoney(metrics.pending, currency)}
                  </p>
                </div>
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                {/* Recent Invoices */}
                <div className="lg:col-span-7 rounded-2xl bg-surface p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold">Recent Invoices</h2>
                    <button
                      type="button"
                      onClick={() => setActive('invoices')}
                      className="text-xs text-accent hover:text-ink font-medium"
                    >
                      View all
                    </button>
                  </div>
                  {workspace.invoices.length === 0 ? (
                    <div className="rounded-xl bg-canvas p-8 text-center space-y-3">
                      <p className="text-sm font-medium text-ink">No invoices yet.</p>
                      <p className="text-xs text-ink/55">
                        Tap &ldquo;+ New {terms.invoiceShort}&rdquo; to bill your first client.
                      </p>
                    </div>
                  ) : (
                    <div className="">
                      {workspace.invoices.slice(0, 5).map((inv) => {
                        const t = calculateInvoiceTotals(inv);
                        return (
                          <div key={inv.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-ink">
                                {inv.customerName}
                              </p>
                              <p className="font-mono text-xs text-ink/50 mt-0.5">
                                {inv.invoiceNumber} · Due {inv.dueDate}
                              </p>
                            </div>
                            <div className="flex items-center gap-4">
                              <InvoiceStatusLabel status={inv.status} />
                              <span className="font-mono text-sm font-semibold tabular-nums text-ink">
                                {formatMoney(t.total, inv.currency)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Recent Activities & Overviews */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="rounded-2xl bg-surface p-6 space-y-3">
                    <h2 className="text-base font-bold">Storefront & Showcase</h2>
                    <div className="grid grid-cols-2 gap-4 pt-1 text-sm">
                      <div>
                        <p className="font-mono text-2xl font-bold tabular-nums">
                          {workspace.studioProjects.length}
                        </p>
                        <p className="text-xs text-ink/55">Studio Series</p>
                      </div>
                      <div>
                        <p className="font-mono text-2xl font-bold tabular-nums">
                          {workspace.collections.reduce((s, c) => s + c.products.length, 0)}
                        </p>
                        <p className="text-xs text-ink/55">Listed products</p>
                      </div>
                    </div>
                    <div className="pt-3 flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-ink/62 truncate">
                        matifhq.com/{brand.slug}
                      </span>
                      <button
                        type="button"
                        onClick={copyStorefrontLink}
                        className="inline-flex items-center gap-1 text-accent hover:text-ink font-medium shrink-0"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-surface p-6 space-y-3">
                    <h2 className="text-base font-bold">Recent Activity</h2>
                    <ul className="space-y-3">
                      {workspace.activities.slice(0, 4).map((act) => (
                        <li key={act.id} className="text-xs">
                          <p className="text-ink font-medium">{act.label}</p>
                          <p className="text-ink/50 mt-0.5">
                            {act.detail} · {act.timestamp}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============== 2. STUDIO SERIES ============== */}
          {active === 'studio' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">Studio Series</h2>
                  <p className="text-sm text-ink/60 mt-1">
                    Multi-slide portfolios and creative project presentations.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewStudio(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Project</span>
                </button>
              </div>

              {workspace.studioProjects.length === 0 ? (
                <div className="rounded-2xl bg-surface p-12 text-center space-y-3">
                  <p className="font-semibold">Your {terms.showcaseTitle.toLowerCase()} is empty</p>
                  <p className="text-sm text-ink/58">{terms.emptyShowcasePrompt}</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
                  {workspace.studioProjects.map((proj) => (
                    <article
                      key={proj.id}
                      className="rounded-2xl overflow-hidden bg-surface flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => setViewingProject(proj)}
                        className="w-full bg-elevated overflow-hidden text-left flex justify-center"
                      >
                        <SafeImage
                          src={proj.images[0]?.url || MATIF_IMAGES.studioSeries}
                          alt={proj.title}
                          className="max-w-full h-auto block hover:scale-[1.02] transition-transform duration-500"
                        />
                      </button>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <p className="text-xs text-accent">
                            {proj.category} · {proj.images.length}{' '}
                            {proj.images.length === 1 ? 'image' : 'images'}
                          </p>
                          <h3 className="text-base font-bold mt-1">{proj.title}</h3>
                          <p className="font-mono text-sm text-ink/75 mt-1 tabular-nums">
                            {proj.startingPrice > 0
                              ? `From ${formatMoney(proj.startingPrice, currency)}`
                              : 'Custom quote'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 pt-3">
                          <button
                            type="button"
                            onClick={() => setViewingProject(proj)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-elevated/75 hover:bg-elevated text-xs font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openPrefilledInvoice(proj.title, proj.startingPrice)}
                            className="flex-1 py-2 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-xs font-semibold"
                          >
                            Bill This
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteStudioProject(proj.id)}
                            className="p-2 rounded-lg text-ink/45 hover:text-danger"
                            aria-label={`Delete ${proj.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============== 3. COLLECTION DROPS ============== */}
          {active === 'drops' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">Collection Drops</h2>
                  <p className="text-sm text-ink/60 mt-1">
                    Curated product launches shown on your storefront and automatically listed on the{' '}
                    <Link to="/marketplace" className="text-accent hover:text-ink font-semibold">
                      MatifHQ Marketplace
                    </Link>
                    .
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewCollection((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Collection</span>
                </button>
              </div>

              {showNewCollection && (
                <form
                  onSubmit={handleCreateCollection}
                  className="rounded-2xl bg-surface p-5 grid sm:grid-cols-3 gap-3 items-end"
                >
                  <div>
                    <label className="block text-xs text-ink/65 mb-1">Collection title</label>
                    <input
                      value={colTitle}
                      onChange={(e) => setColTitle(e.target.value)}
                      placeholder="e.g. January Capsule"
                      required
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-ink/65 mb-1">Description</label>
                    <input
                      value={colDesc}
                      onChange={(e) => setColDesc(e.target.value)}
                      placeholder="Short collection summary"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-2.5 rounded-lg bg-violet text-on-violet text-sm font-semibold"
                  >
                    Save Collection
                  </button>
                </form>
              )}

              {/* Add Product Form */}
              {workspace.collections.length > 0 && (
                <form
                  onSubmit={handleAddProduct}
                  className="rounded-2xl bg-surface p-5 space-y-3"
                >
                  <p className="text-sm font-semibold">Add product to collection</p>
                  <div className="grid sm:grid-cols-4 gap-3">
                    <select
                      value={activeCollectionId || workspace.collections[0]?.id}
                      onChange={(e) => setActiveCollectionId(e.target.value)}
                      className="px-3 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    >
                      {workspace.collections.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                    <input
                      value={prodTitle}
                      onChange={(e) => setProdTitle(e.target.value)}
                      placeholder="Product name"
                      required
                      className="px-3 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    />
                    <select
                      value={prodPricingMode}
                      onChange={(e) => setProdPricingMode(e.target.value as 'fixed' | 'starting_from' | 'quote')}
                      className="px-3 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    >
                      <option value="fixed">Fixed Price</option>
                      <option value="starting_from">Starting From</option>
                      <option value="quote">Request a Quote</option>
                    </select>
                    <input
                      type="number"
                      min="0"
                      disabled={prodPricingMode === 'quote'}
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      placeholder={prodPricingMode === 'quote' ? 'Custom quote' : `Price (${currency})`}
                      required={prodPricingMode !== 'quote'}
                      className="px-3 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink disabled:opacity-50"
                    />
                    <label className="px-3 py-2.5 rounded-lg text-xs text-ink/78 flex items-center justify-center gap-1.5 cursor-pointer bg-elevated/75">
                      <Upload className="w-3.5 h-3.5 text-accent" />
                      <span>{prodImage ? 'Photo attached' : 'Upload photo'}</span>
                      <input type="file" accept="image/*" onChange={handleProductFile} className="hidden" />
                    </label>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      placeholder="Short product description"
                      className="flex-1 px-3 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-ink text-canvas text-sm font-semibold whitespace-nowrap"
                    >
                      Add Product
                    </button>
                  </div>
                </form>
              )}

              {/* Collections List */}
              {workspace.collections.map((col) => (
                <section key={col.id} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
                    <div>
                      <h3 className="text-lg font-bold">{col.title}</h3>
                      <p className="text-xs text-ink/58">{col.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCollection(col.id)}
                      className="text-xs text-ink/50 hover:text-danger"
                    >
                      Delete collection
                    </button>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
                    {col.products.map((p) => (
                      <article
                        key={p.id}
                        className="rounded-2xl overflow-hidden bg-surface flex flex-col"
                      >
                        <div className="w-full bg-elevated flex justify-center">
                          <SafeImage src={p.imageUrl} alt={p.title} className="max-w-full h-auto block" />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <h4 className="font-bold text-sm truncate">{p.title}</h4>
                              <button
                                type="button"
                                onClick={() => {
                                  const nextProducts = col.products.map((item) =>
                                    item.id === p.id ? { ...item, inStock: !item.inStock } : item,
                                  );
                                  updateCollection(col.id, { products: nextProducts });
                                  notify(
                                    !p.inStock
                                      ? `${p.title} restocked & live on Marketplace`
                                      : `${p.title} marked out of stock`,
                                    'neutral',
                                  );
                                }}
                                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 transition-colors ${
                                  p.inStock
                                    ? 'bg-paid/15 text-paid'
                                    : 'bg-canvas text-ink/50'
                                }`}
                              >
                                {p.inStock ? 'In stock' : 'Out of stock'}
                              </button>
                            </div>
                            <p className="font-mono text-sm text-accent mt-1 tabular-nums">
                              {formatPricingDisplay(p.price, p.pricingMode || 'fixed', (amt) =>
                                formatMoney(amt, currency),
                              )}
                            </p>
                            <p className="text-xs text-ink/60 mt-1.5">{p.description}</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => openPrefilledInvoice(p.title, p.price)}
                              className="flex-1 py-2 rounded-lg bg-violet text-on-violet text-xs font-semibold"
                            >
                              Bill This
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteProductFromCollection(col.id, p.id)}
                              className="p-2 rounded-lg text-ink/45 hover:text-danger"
                              aria-label={`Delete ${p.title}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* ============== 4. STOREFRONT ============== */}
          {active === 'storefront' && (
            <div className="space-y-6 max-w-3xl">
              <div className="rounded-2xl bg-surface p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold">Public Storefront</h2>
                    <p className="text-sm text-ink/60 mt-1">
                      Mobile-first link optimized for WhatsApp sharing.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={brand.isPublished}
                      onChange={(e) => {
                        updateBrand({ isPublished: e.target.checked });
                        notify(e.target.checked ? 'Storefront published' : 'Storefront hidden');
                      }}
                      className="accent-[#6255CB]"
                    />
                    <span>{brand.isPublished ? 'Published' : 'Unpublished'}</span>
                  </label>
                </div>

                <div>
                  <label htmlFor="sf-slug" className="block text-xs text-ink/65 mb-1.5">
                    Storefront URL slug
                  </label>
                  <div className="flex items-center rounded-lg bg-canvas overflow-hidden">
                    <span className="px-3.5 text-xs font-mono text-ink/48">
                      matifhq.com/
                    </span>
                    <input
                      id="sf-slug"
                      value={brand.slug}
                      onChange={(e) => updateBrand({ slug: slugifyBrand(e.target.value) })}
                      className="flex-1 px-3.5 py-2.5 bg-transparent text-sm font-mono text-ink focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={copyStorefrontLink}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-elevated/75 hover:bg-elevated text-sm font-semibold"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-paid" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                  </button>
                  <a
                    href={buildWhatsAppUrl('', shareStorefrontMessage(brand))}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2FB380] text-[#151827] text-sm font-bold"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Share on WhatsApp</span>
                  </a>
                  <Link
                    to={`/store/${brand.slug}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-violet text-on-violet text-sm font-semibold"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Live Storefront</span>
                  </Link>
                  <Link
                    to="/marketplace"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-elevated/75 hover:bg-elevated text-ink text-sm font-semibold"
                  >
                    <Store className="w-4 h-4 text-accent" />
                    <span>View Marketplace</span>
                  </Link>
                </div>
                <p className="text-xs text-ink/55">
                  When published, all in-stock items from your storefront automatically appear in the public MatifHQ Marketplace for buyers to discover and order.
                </p>
              </div>
            </div>
          )}

          {/* ============== 5. INVOICES ============== */}
          {active === 'invoices' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">Invoices</h2>
                  <p className="text-sm text-ink/60 mt-1">
                    Customers pay directly into your bank account. Record payments manually to issue receipts.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setInvoicePrefill(undefined);
                    setShowInvoiceModal(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-violet text-on-violet text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Invoice</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-between">
                <div className="relative max-w-xs w-full">
                  <Search className="w-4 h-4 text-ink/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={invoiceQuery}
                    onChange={(e) => setInvoiceQuery(e.target.value)}
                    placeholder="Search invoice or client"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface text-sm text-ink"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'Issued', 'Outstanding', 'Partially Paid', 'Fully Paid', 'Draft', 'Cancelled'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setInvoiceFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
 invoiceFilter === st
 ? 'bg-violet text-on-violet' : 'bg-surface text-ink/65 hover:text-ink'
}`}
                      >
                        {st}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-surface overflow-x-auto">
                <table className="w-full text-left min-w-[740px]">
                  <thead className="text-xs text-ink/50">
                    <tr>
                      <th className="px-5 py-3.5 font-medium">Invoice</th>
                      <th className="px-5 py-3.5 font-medium">Customer</th>
                      <th className="px-5 py-3.5 font-medium">Status</th>
                      <th className="px-5 py-3.5 font-medium text-right">Total</th>
                      <th className="px-5 py-3.5 font-medium text-right">Balance</th>
                      <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {filteredInvoices.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-ink/50">
                          No matching invoices found.
                        </td>
                      </tr>
                    ) : (
                      filteredInvoices.map((inv) => {
                        const t = calculateInvoiceTotals(inv);
                        return (
                          <tr key={inv.id} className="hover:bg-ink/[0.02]">
                            <td className="px-5 py-4 font-mono text-xs text-ink">
                              {inv.invoiceNumber}
                              <div className="text-ink/45 mt-0.5">Due {inv.dueDate}</div>
                            </td>
                            <td className="px-5 py-4 font-medium">{inv.customerName}</td>
                            <td className="px-5 py-4">
                              <InvoiceStatusLabel status={inv.status} />
                            </td>
                            <td className="px-5 py-4 font-mono text-right tabular-nums">
                              {formatMoney(t.total, inv.currency)}
                            </td>
                            <td className="px-5 py-4 font-mono text-right tabular-nums text-pending">
                              {t.balanceDue > 0 ? formatMoney(t.balanceDue, inv.currency) : '—'}
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-2">
                                {t.balanceDue > 0 && inv.status !== 'Cancelled' && (
                                  <button
                                    type="button"
                                    onClick={() => setRecordingInvoice(inv)}
                                    className="px-2.5 py-1.5 rounded-md bg-paid/15 text-paid hover:bg-paid/25 text-xs font-semibold whitespace-nowrap"
                                  >
                                    Record Pay
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setExportTarget({ invoice: inv })}
                                  className="px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap bg-elevated/75"
                                >
                                  PNG
                                </button>
                                {inv.status !== 'Cancelled' && (
                                  <button
                                    type="button"
                                    onClick={() => updateInvoiceStatus(inv.id, 'Cancelled')}
                                    className="text-xs text-ink/45 hover:text-danger px-1"
                                  >
                                    Cancel
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => deleteInvoice(inv.id)}
                                  className="p-1 text-ink/40 hover:text-danger"
                                  aria-label={`Delete ${inv.invoiceNumber}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============== 6. RECEIPTS ============== */}
          {active === 'receipts' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold">Receipts</h2>
                <p className="text-sm text-ink/60 mt-1">
                  Vendor-confirmed payment receipts ready to download or share on WhatsApp.
                </p>
              </div>
              {workspace.receipts.length === 0 ? (
                <div className="rounded-2xl bg-surface p-12 text-center text-sm text-ink/55">
                  Record a full or partial payment on any invoice to generate a receipt.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {workspace.receipts.map((rct) => (
                    <article
                      key={rct.id}
                      className="rounded-2xl bg-surface p-6 space-y-4"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-paid font-semibold">
                          {rct.receiptNumber}
                        </span>
                        <span className="font-mono text-ink/50">{rct.invoiceNumber}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{rct.customerName}</p>
                        <p className="font-mono text-2xl font-bold text-ink mt-1 tabular-nums">
                          {formatMoney(rct.amountReceived, rct.currency)}
                        </p>
                        <p className="text-xs text-ink/52 mt-1">
                          {rct.paymentDate} · {rct.method}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExportTarget({ receipt: rct })}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-xs font-semibold"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Export & Share PNG</span>
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============== 7. CUSTOMERS ============== */}
          {active === 'customers' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">Customers</h2>
                <p className="text-sm text-ink/60 mt-1">
                  Store repeat buyer contact details for quick invoice prefill.
                </p>
              </div>

              <form
                onSubmit={handleAddCustomer}
                className="rounded-2xl bg-surface p-5 grid sm:grid-cols-5 gap-3"
              >
                <input
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="Customer name"
                  required
                  className="px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                />
                <input
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  placeholder="WhatsApp number"
                  className="px-3.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink"
                />
                <input
                  type="email"
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  placeholder="Email"
                  className="px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                />
                <input
                  value={custAddress}
                  onChange={(e) => setCustAddress(e.target.value)}
                  placeholder="City / address"
                  className="px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                />
                <button
                  type="submit"
                  className="py-2.5 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold"
                >
                  Add Customer
                </button>
              </form>

              <div className="rounded-2xl bg-surface">
                {workspace.customers.length === 0 ? (
                  <p className="p-8 text-center text-sm text-ink/50">No customers saved yet.</p>
                ) : (
                  workspace.customers.map((c) => (
                    <div key={c.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-sm">{c.name}</p>
                        <p className="text-xs text-ink/55 mt-0.5">
                          {[c.whatsapp || c.phone, c.email, c.address].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteCustomer(c.id)}
                        className="p-2 text-ink/45 hover:text-danger"
                        aria-label={`Remove ${c.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ============== 8. BRAND SETTINGS & VENDOR POLICIES ============== */}
          {active === 'settings' && (
            <div className="space-y-8 max-w-3xl">
              <div className="rounded-2xl bg-surface p-6 sm:p-8 space-y-5">
                <h2 className="text-xl font-bold">Brand Identity & Bank Details</h2>

                <div className="flex flex-wrap items-center gap-4">
                  <BrandAvatar
                    name={brand.brandName}
                    logoUrl={brand.logoUrl}
                    accentColor={brand.accentColor}
                    size={58}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-elevated/75 hover:bg-elevated text-xs font-semibold cursor-pointer">
                      <Upload className="w-4 h-4 text-accent" />
                      <span>{brand.logoUrl ? 'Replace logo' : 'Upload logo'}</span>
                      <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                    </label>
                    {brand.logoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          updateBrand({ logoUrl: '' });
                          notify('Logo removed (using initials)', 'neutral');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-canvas text-xs text-ink/70 hover:text-danger"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Remove Logo (Use Initials)</span>
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-ink/65 mb-2">
                    Brand Accent Color (Public Storefront &amp; Invoices only)
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {VENDOR_ACCENT_PRESETS.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => updateBrand({ accentColor: preset.hex })}
                        aria-label={preset.name}
                        title={preset.name}
                        className={`w-8 h-8 rounded-full transition-transform ${
                          (brand.accentColor || '#6255CB').toLowerCase() === preset.hex.toLowerCase()
                            ? 'scale-110 ring-2 ring-offset-2 ring-offset-surface ring-ink/50'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      />
                    ))}
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-canvas text-xs font-mono text-ink/75 cursor-pointer">
                      <span>Custom</span>
                      <input
                        type="color"
                        value={brand.accentColor || '#6255CB'}
                        onChange={(e) => updateBrand({ accentColor: e.target.value })}
                        className="w-5 h-5 rounded cursor-pointer bg-transparent"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-canvas p-3.5">
                  <span className="font-mono text-xs text-ink/68 truncate">
                    matifhq.com/store/{brand.slug}
                  </span>
                  <button
                    type="button"
                    onClick={copyStorefrontLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-elevated text-xs font-semibold text-ink shrink-0"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-paid" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Copied' : 'Copy My Storefront Link'}</span>
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-ink/65 mb-1">Brand name</label>
                    <input
                      value={brand.brandName}
                      onChange={(e) => updateBrand({ brandName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-ink/65 mb-1">Business mode</label>
                    <select
                      value={brand.mode}
                      onChange={(e) => updateBrand({ mode: e.target.value as BusinessMode })}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    >
                      <option>Product Vendor</option>
                      <option>Service Provider</option>
                      <option>Hybrid Brand</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-ink/65 mb-1">Default currency</label>
                    <select
                      value={brand.settings.currency}
                      onChange={(e) =>
                        updateBrandSettings({ currency: e.target.value as CurrencyCode })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    >
                      {Object.values(CURRENCIES).map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-ink/65 mb-1">WhatsApp number</label>
                    <input
                      value={brand.whatsapp}
                      onChange={(e) => updateBrand({ whatsapp: e.target.value })}
                      placeholder="2348012345678"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-ink/65 mb-1">Business email</label>
                    <input
                      type="email"
                      value={brand.email}
                      onChange={(e) => updateBrand({ email: e.target.value })}
                      placeholder="hello@yourbrand.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-ink/65 mb-1">City / Location</label>
                    <input
                      value={brand.location}
                      onChange={(e) => updateBrand({ location: e.target.value })}
                      placeholder="e.g. Lagos, Nigeria"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-ink/65 mb-1">Brand description</label>
                  <textarea
                    rows={3}
                    value={brand.description}
                    onChange={(e) => updateBrand({ description: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                  />
                </div>

                <div className="grid sm:grid-cols-3 gap-4 pt-3">
                  <div>
                    <label className="block text-xs text-ink/65 mb-1">Bank name</label>
                    <input
                      value={brand.settings.bankName}
                      onChange={(e) => updateBrandSettings({ bankName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-ink/65 mb-1">Account number</label>
                    <input
                      value={brand.settings.accountNumber}
                      onChange={(e) => updateBrandSettings({ accountNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-ink/65 mb-1">Account name</label>
                    <input
                      value={brand.settings.accountName}
                      onChange={(e) => updateBrandSettings({ accountName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                    />
                  </div>
                </div>
              </div>

              {/* Vendor Policies */}
              <div className="rounded-2xl bg-surface p-6 sm:p-8 space-y-5">
                <div>
                  <h2 className="text-xl font-bold">Storefront Policies</h2>
                  <p className="text-xs text-ink/58 mt-1">
                    Displayed on your public storefront. Vendor policies must not override mandatory consumer rights under applicable law (including FCCPA 2018 in Nigeria).
                  </p>
                </div>
                <div className="space-y-4">
                  {VENDOR_POLICY_FIELDS.map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs text-ink/70 mb-1.5">{field.label}</label>
                      <textarea
                        rows={2}
                        value={brand.policies[field.key]}
                        onChange={(e) => updateBrandPolicies({ [field.key]: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => notify('Brand settings & policies saved')}
                  className="px-6 py-2.5 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold"
                >
                  Save Settings
                </button>
              </div>

              {/* Account Actions */}
              <div className="rounded-2xl bg-surface p-6 sm:p-8 space-y-4">
                <div>
                  <h2 className="text-lg font-bold">Account Actions</h2>
                  <p className="text-xs text-ink/58 mt-1">
                    Reset your local workspace to fresh empty state or restore sample demo data anytime.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={clearWorkspace}
                    className="px-4 py-2.5 rounded-lg bg-elevated hover:bg-elevated/80 text-ink text-xs font-semibold"
                  >
                    Clear Demo Data / Reset Workspace
                  </button>
                  <button
                    type="button"
                    onClick={resetDemoWorkspace}
                    className="px-4 py-2.5 rounded-lg bg-canvas hover:bg-elevated text-ink/80 text-xs font-semibold"
                  >
                    Load Demo Data
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await signOutAll();
                      navigate('/auth');
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-danger/15 hover:bg-danger/25 text-danger text-xs font-semibold"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 surface-glass grid grid-cols-5 items-center px-1"
      >
        <button
          type="button"
          onClick={() => setActive('overview')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-medium ${
            active === 'overview' ? 'text-accent' : 'text-ink/58'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={() => setActive('studio')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-medium ${
            active === 'studio' || active === 'drops' ? 'text-accent' : 'text-ink/58'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{terms.mobileShowcaseLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setInvoicePrefill(undefined);
            setShowInvoiceModal(true);
          }}
          className="flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold text-on-violet"
        >
          <span className="w-9 h-9 rounded-full bg-violet flex items-center justify-center -mt-4 shadow-sm">
            <Plus className="w-4 h-4" />
          </span>
          <span className="text-ink/75">+ Invoice</span>
        </button>
        <Link
          to={`/store/${brand.slug}`}
          className="flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-medium text-ink/58"
        >
          <Store className="w-4 h-4" />
          <span>Storefront</span>
        </Link>
        <button
          type="button"
          onClick={() => setActive('settings')}
          className={`flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-medium ${
            active === 'settings' ? 'text-accent' : 'text-ink/58'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
      </nav>

      {/* Modals */}
      {showNewStudio && (
        <NewStudioProjectModal
          onClose={() => setShowNewStudio(false)}
          onSave={addStudioProject}
        />
      )}
      {viewingProject && (
        <StudioSeriesViewerModal
          project={viewingProject}
          brand={brand}
          onClose={() => setViewingProject(null)}
          onBill={(p) => openPrefilledInvoice(p.title, p.startingPrice)}
        />
      )}
      {showInvoiceModal && (
        <CreateInvoiceModal
          brand={brand}
          customers={workspace.customers}
          studioProjects={workspace.studioProjects}
          collections={workspace.collections}
          prefill={invoicePrefill}
          onClose={() => setShowInvoiceModal(false)}
          onCreate={(draft) => {
            const created = createInvoice(draft);
            setActive('invoices');
            setExportTarget({ invoice: created });
            return created;
          }}
        />
      )}
      {recordingInvoice && (
        <RecordPaymentModal
          invoice={recordingInvoice}
          onClose={() => setRecordingInvoice(null)}
          onRecord={(payload) => {
            const rct = recordPayment(recordingInvoice.id, payload);
            if (rct) setExportTarget({ receipt: rct });
          }}
        />
      )}
      {exportTarget && (
        <DocumentExportModal
          brand={brand}
          invoice={exportTarget.invoice}
          receipt={exportTarget.receipt}
          onClose={() => setExportTarget(null)}
          onNotify={notify}
        />
      )}
    </div>
  );
}
