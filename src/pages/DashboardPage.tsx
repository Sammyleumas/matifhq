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
import { MatifLogoMark, BrandAvatar } from '../components/brand/MatifLogoMark';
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

export function DashboardPage() {
  const {
    workspace,
    isSupabaseReady,
    authUser,
    signOutAll,
    updateBrand,
    updateBrandSettings,
    updateBrandPolicies,
    addStudioProject,
    deleteStudioProject,
    addCollection,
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
  const [active, setActive] = useState<DashModule>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Modals state
  const [showNewStudio, setShowNewStudio] = useState(false);
  const [viewingProject, setViewingProject] = useState<StudioProject | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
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
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState('');

  // Customer inline form
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custAddress, setCustAddress] = useState('');

  const { brand } = workspace;
  const currency = brand.settings.currency;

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

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateBrand({ logoUrl: String(reader.result || '') });
      notify('Brand logo updated');
    };
    reader.readAsDataURL(file);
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
      price: Number(prodPrice || 0),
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
        <div className="h-[72px] px-6 flex items-center gap-2.5">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <MatifLogoMark size={28} />
            <span className="text-base font-bold tracking-tight">MatifHQ</span>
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
            <BrandAvatar name={brand.brandName} logoUrl={brand.logoUrl} size={34} />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ink truncate">{brand.brandName}</p>
              <p className="text-[11px] text-ink/48 truncate">{brand.mode}</p>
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
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-backdrop" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-72 max-w-[82vw] bg-sidebar flex flex-col">
            <div className="h-[68px] px-5 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-bold">
                <MatifLogoMark size={26} />
                MatifHQ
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
                {brand.brandName} · {currentNavLabel}
              </p>
              <h1 className="text-base sm:text-lg font-bold text-ink truncate">
                {currentNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <Link
              to={`/${brand.slug}`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-elevated/75 hover:bg-elevated text-xs font-semibold text-ink whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Storefront</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                setInvoicePrefill(undefined);
                setShowInvoiceModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Invoice</span>
            </button>
          </div>
        </header>

        {/* Preview Notice when Supabase is not configured */}
        {!isSupabaseReady && !authUser && (
          <div className="px-5 sm:px-8 py-2.5 bg-surface text-xs text-ink/68 flex flex-wrap items-center justify-between gap-2">
            <span>
              Interactive preview mode · changes save locally in this browser. Connect Supabase env vars for cloud sync & live Google OAuth.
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

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-8">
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
                    <p className="text-sm text-ink/55 py-6">No invoices issued yet.</p>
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
                  <p className="font-semibold">No Studio Series projects yet</p>
                  <p className="text-sm text-ink/58">Create a multi-slide showcase to share with clients.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {workspace.studioProjects.map((proj) => (
                    <article
                      key={proj.id}
                      className="rounded-2xl overflow-hidden bg-surface flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => setViewingProject(proj)}
                        className="aspect-[4/3] bg-elevated overflow-hidden text-left"
                      >
                        <SafeImage
                          src={proj.images[0]?.url || MATIF_IMAGES.studioSeries}
                          alt={proj.title}
                          className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                        />
                      </button>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <p className="text-xs text-accent">
                            {proj.category} · {proj.images.length} slides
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
                    Curated product launches ready for storefront display and WhatsApp ordering.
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
                    <input
                      type="number"
                      min="0"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      placeholder={`Price (${currency})`}
                      required
                      className="px-3 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink"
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
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {col.products.map((p) => (
                      <article
                        key={p.id}
                        className="rounded-2xl overflow-hidden bg-surface flex flex-col"
                      >
                        <div className="aspect-[4/3] bg-elevated">
                          <SafeImage src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <h4 className="font-bold text-sm">{p.title}</h4>
                            <p className="font-mono text-sm text-accent mt-1 tabular-nums">
                              {formatMoney(p.price, currency)}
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
                    to={`/${brand.slug}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-violet text-on-violet text-sm font-semibold"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Live Storefront</span>
                  </Link>
                </div>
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

                <div className="flex items-center gap-4">
                  <BrandAvatar name={brand.brandName} logoUrl={brand.logoUrl} size={58} />
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-elevated/75 hover:bg-elevated text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4 text-accent" />
                    <span>Upload logo</span>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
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
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink"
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
            </div>
          )}
        </main>
      </div>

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
        />
      )}
    </div>
  );
}
