import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  MessageCircle,
  X,
  Plus,
  Minus,
  Trash2,
  Store,
  ArrowRight,
  Copy,
  Check,
  MapPin,
} from 'lucide-react';
import { PublicNavbar } from '../components/layout/PublicNavbar';
import { PublicFooter } from '../components/layout/PublicFooter';
import { BrandAvatar } from '../components/brand/MatifLogoMark';
import { SafeImage } from '../components/ui/SafeImage';
import { useWorkspace } from '../context/WorkspaceContext';
import { formatMoney } from '../lib/currency';
import { formatPricingDisplay } from '../lib/terminology';
import { buildWhatsAppUrl } from '../lib/whatsapp';
import {
  MARKETPLACE_BAG_KEY,
  buildMarketplaceOrderMessage,
  fetchSupabaseMarketplaceBrands,
  flattenMarketplaceItems,
  getLocalMarketplaceBrands,
  type MarketplaceBagEntry,
  type MarketplaceBrandEntry,
  type MarketplaceItem,
} from '../lib/marketplace';

function loadStoredBag(): MarketplaceBagEntry[] {
  try {
    const raw = localStorage.getItem(MARKETPLACE_BAG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MarketplaceBagEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function MarketplacePage() {
  const { workspace, isSupabaseReady, notify } = useWorkspace();

  const [remoteBrands, setRemoteBrands] = useState<MarketplaceBrandEntry[]>([]);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'product' | 'service'>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sellerFilter, setSellerFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');

  // Bag & Order modal state
  const [bag, setBag] = useState<MarketplaceBagEntry[]>(loadStoredBag);
  const [bagOpen, setBagOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<MarketplaceItem | null>(null);
  const [orderQty, setOrderQty] = useState(1);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [buyerNote, setBuyerNote] = useState('');
  const [copiedBank, setCopiedBank] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(MARKETPLACE_BAG_KEY, JSON.stringify(bag));
    } catch {
      // ignore quota errors
    }
  }, [bag]);

  useEffect(() => {
    if (!isSupabaseReady) return;
    let active = true;
    fetchSupabaseMarketplaceBrands().then((rows) => {
      if (active && rows.length > 0) setRemoteBrands(rows);
    });
    return () => {
      active = false;
    };
  }, [isSupabaseReady]);

  // Merge local synced storefronts + live Supabase storefronts cleanly
  const allBrands = useMemo(() => {
    const map = new Map<string, MarketplaceBrandEntry>();
    getLocalMarketplaceBrands(workspace).forEach((entry) => {
      map.set(entry.brand.slug, entry);
    });
    remoteBrands.forEach((entry) => {
      map.set(entry.brand.slug, entry);
    });
    return Array.from(map.values());
  }, [workspace, remoteBrands]);

  const allItems = useMemo(() => flattenMarketplaceItems(allBrands), [allBrands]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    allItems.forEach((it) => {
      if (it.category) set.add(it.category);
    });
    return Array.from(set);
  }, [allItems]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allItems.filter((it) => {
      if (typeFilter !== 'all' && it.type !== typeFilter) return false;
      if (categoryFilter !== 'All' && it.category !== categoryFilter) return false;
      if (sellerFilter !== 'All' && it.brand.slug !== sellerFilter) return false;
      if (!q) return true;
      return (
        it.title.toLowerCase().includes(q) ||
        it.description.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q) ||
        it.brand.brandName.toLowerCase().includes(q) ||
        it.brand.location.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => (a.price || 9e12) - (b.price || 9e12));
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    }
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [allItems, query, typeFilter, categoryFilter, sellerFilter, sortBy]);

  const bagCount = bag.reduce((sum, entry) => sum + entry.quantity, 0);

  const groupedBag = useMemo(() => {
    const map = new Map<string, { brand: MarketplaceItem['brand']; entries: MarketplaceBagEntry[] }>();
    bag.forEach((entry) => {
      const slug = entry.item.brand.slug;
      const group = map.get(slug) || { brand: entry.item.brand, entries: [] };
      group.entries.push(entry);
      map.set(slug, group);
    });
    return Array.from(map.values());
  }, [bag]);

  const addToBag = (item: MarketplaceItem, qty = 1) => {
    setBag((prev) => {
      const existing = prev.find((e) => e.item.id === item.id);
      if (existing) {
        return prev.map((e) =>
          e.item.id === item.id ? { ...e, quantity: e.quantity + qty } : e,
        );
      }
      return [...prev, { item, quantity: qty }];
    });
    notify(`Added "${item.title}" to bag`, 'success');
  };

  const updateBagQty = (id: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((e) => (e.item.id === id ? { ...e, quantity: e.quantity + delta } : e))
        .filter((e) => e.quantity > 0),
    );
  };

  const removeFromBag = (id: string) => {
    setBag((prev) => prev.filter((e) => e.item.id !== id));
  };

  const copyAccount = async (acct: string, slug: string) => {
    if (!acct) return;
    try {
      await navigator.clipboard.writeText(acct);
    } catch {
      // ignore clipboard restrictions
    }
    setCopiedBank(slug);
    notify('Account number copied!', 'success');
    window.setTimeout(() => setCopiedBank(null), 2000);
  };

  const openOrderModal = (item: MarketplaceItem) => {
    setActiveItem(item);
    setOrderQty(1);
    setBuyerNote('');
  };

  const handleDirectWhatsAppOrder = (item: MarketplaceItem) => {
    const msg = buildMarketplaceOrderMessage(
      item.brand,
      [
        {
          title: item.title,
          quantity: orderQty,
          price: item.price,
          pricingMode: item.pricingMode,
        },
      ],
      {
        name: buyerName.trim(),
        phone: buyerPhone.trim(),
        address: buyerAddress.trim(),
        note: buyerNote.trim(),
      },
    );
    window.open(buildWhatsAppUrl(item.brand.whatsapp, msg), '_blank', 'noopener,noreferrer');
    notify(`Opening WhatsApp order with ${item.brand.brandName}`, 'success');
  };

  const sellersWithCounts = useMemo(() => {
    return allBrands
      .map((entry) => {
        const count = allItems.filter((it) => it.brand.slug === entry.brand.slug).length;
        return { brand: entry.brand, count };
      })
      .filter((s) => s.count > 0);
  }, [allBrands, allItems]);

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
        {/* Hero Header & Search */}
        <section className="rounded-3xl bg-surface p-7 sm:p-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-bold text-accent">MatifHQ Marketplace</p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.12]">
                Shop stocked products &amp; services from independent brands
              </h1>
              <p className="text-sm sm:text-base text-ink/68 leading-relaxed">
                Every brand registered on MatifHQ that stocks their storefront automatically displays here. Browse freely and order directly from sellers on WhatsApp.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/auth?mode=signup"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-elevated/80 hover:bg-elevated text-ink text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Store className="w-4 h-4 text-accent" />
                <span>Sell on MatifHQ</span>
              </Link>
              <button
                type="button"
                onClick={() => setBagOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-violet hover:bg-violet-hover text-on-violet text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Order Bag ({bagCount})</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-ink/45 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, services, categories, or brand names…"
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-canvas text-sm text-ink placeholder:text-ink/40 focus:outline-none"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort listings"
              className="px-4 py-3.5 rounded-2xl bg-canvas text-sm font-medium text-ink focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </section>

        {/* Active Registered Storefronts Strip */}
        {sellersWithCounts.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-bold">Storefronts on Marketplace</h2>
              {sellerFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSellerFilter('All')}
                  className="text-xs font-semibold text-accent hover:text-ink"
                >
                  Show all sellers
                </button>
              )}
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {sellersWithCounts.map(({ brand, count }) => {
                const selected = sellerFilter === brand.slug;
                return (
                  <button
                    key={brand.slug}
                    type="button"
                    onClick={() => setSellerFilter(selected ? 'All' : brand.slug)}
                    className={`shrink-0 rounded-2xl p-3.5 flex items-center gap-3 text-left transition-colors min-w-[230px] ${
                      selected ? 'bg-violet text-on-violet' : 'bg-surface hover:bg-elevated/80 text-ink'
                    }`}
                  >
                    <BrandAvatar
                      name={brand.brandName}
                      logoUrl={brand.logoUrl}
                      accentColor={selected ? '#151827' : brand.accentColor}
                      size={44}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{brand.brandName}</p>
                      <p
                        className={`text-xs truncate mt-0.5 ${
                          selected ? 'text-[#FDF6EC]/85' : 'text-ink/55'
                        }`}
                      >
                        {count} item{count === 1 ? '' : 's'} · {brand.mode}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Filter Controls */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'All Listings' },
                  { id: 'product', label: 'Products' },
                  { id: 'service', label: 'Services' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                    typeFilter === tab.id
                      ? 'bg-ink text-canvas'
                      : 'bg-surface text-ink/68 hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="text-xs font-mono text-ink/55">
              {filteredItems.length} listing{filteredItems.length === 1 ? '' : 's'}
            </p>
          </div>

          {categories.length > 2 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    categoryFilter === cat
                      ? 'bg-violet text-on-violet'
                      : 'bg-elevated/70 text-ink/68 hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Product & Service Grid */}
        {filteredItems.length === 0 ? (
          <div className="rounded-3xl bg-surface p-12 text-center space-y-3">
            <p className="text-lg font-bold">No matching listings found</p>
            <p className="text-sm text-ink/60 max-w-md mx-auto">
              Try clearing your search or category filter, or stock products on your own storefront to list them here automatically.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setTypeFilter('all');
                  setCategoryFilter('All');
                  setSellerFilter('All');
                }}
                className="px-5 py-2.5 rounded-xl bg-violet text-on-violet text-sm font-semibold"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <section className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 items-start">
            {filteredItems.map((item) => {
              const sellerAccent = item.brand.accentColor || '#6255CB';
              return (
                <article
                  key={item.id}
                  className="rounded-2xl overflow-hidden bg-surface flex flex-col group"
                >
                  <button
                    type="button"
                    onClick={() => openOrderModal(item)}
                    className="w-full bg-elevated overflow-hidden text-left flex justify-center relative"
                  >
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="max-w-full h-auto block group-hover:scale-[1.02] transition-transform duration-500"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <Link
                        to={`/store/${item.brand.slug}`}
                        className="inline-flex items-center gap-2 text-xs text-ink/62 hover:text-ink transition-colors max-w-full"
                      >
                        <BrandAvatar
                          name={item.brand.brandName}
                          logoUrl={item.brand.logoUrl}
                          accentColor={sellerAccent}
                          size={22}
                        />
                        <span className="truncate font-semibold">{item.brand.brandName}</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => openOrderModal(item)}
                        className="text-left block w-full"
                      >
                        <h3 className="font-bold text-base leading-snug text-ink hover:text-accent transition-colors">
                          {item.title}
                        </h3>
                      </button>

                      <p className="text-xs text-ink/60 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="space-y-3 pt-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-base font-bold tabular-nums text-ink">
                          {formatPricingDisplay(item.price, item.pricingMode, (amt) =>
                            formatMoney(amt, item.currency),
                          )}
                        </span>
                        <span className="text-[11px] font-medium text-ink/50 capitalize">
                          {item.type}
                        </span>
                      </div>

                      <div className="grid grid-cols-5 gap-2">
                        <button
                          type="button"
                          onClick={() => openOrderModal(item)}
                          style={{ backgroundColor: sellerAccent, color: '#FDF6EC' }}
                          className="col-span-3 py-2.5 px-3 rounded-xl text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap"
                        >
                          Buy / Order
                        </button>
                        <button
                          type="button"
                          onClick={() => addToBag(item, 1)}
                          className="col-span-2 py-2.5 px-2.5 rounded-xl bg-elevated/80 hover:bg-elevated text-ink text-xs font-semibold whitespace-nowrap"
                        >
                          + Bag
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Transparent non-custodial notice */}
        <section className="rounded-2xl bg-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-ink/65 leading-relaxed max-w-3xl">
            <strong className="text-ink">Direct-to-seller ordering:</strong> MatifHQ connects buyers directly with independent brand storefronts. Payments are transferred straight to the seller&apos;s listed bank account; MatifHQ does not hold funds.
            {!isSupabaseReady && ' (Currently displaying local browser storefronts and preview sellers.)'}
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-accent hover:text-ink whitespace-nowrap shrink-0"
          >
            <span>Manage your storefront</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      </main>

      <PublicFooter />

      {/* ============ ORDER / BUY MODAL ============ */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-surface rounded-3xl w-full max-w-xl max-h-[92vh] overflow-y-auto p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    to={`/store/${activeItem.brand.slug}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-accent hover:text-ink"
                  >
                    <BrandAvatar
                      name={activeItem.brand.brandName}
                      logoUrl={activeItem.brand.logoUrl}
                      accentColor={activeItem.brand.accentColor}
                      size={22}
                    />
                    <span>{activeItem.brand.brandName}</span>
                  </Link>
                  <h2 className="text-xl font-bold mt-1.5">{activeItem.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  className="p-2 rounded-full bg-canvas text-ink/65 hover:text-ink"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="w-full rounded-2xl overflow-hidden bg-elevated flex justify-center">
                <SafeImage
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  className="max-w-full h-auto block"
                />
              </div>

              <p className="text-sm text-ink/70 leading-relaxed">{activeItem.description}</p>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-canvas p-4">
                <div>
                  <p className="text-xs text-ink/55">
                    {activeItem.brand.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {activeItem.brand.location}
                      </span>
                    )}
                  </p>
                  <p className="font-mono text-2xl font-bold text-ink tabular-nums mt-0.5">
                    {activeItem.pricingMode === 'quote' || activeItem.price <= 0
                      ? 'Request a Quote'
                      : formatMoney(activeItem.price * orderQty, activeItem.currency)}
                  </p>
                </div>

                <div className="flex items-center gap-3 bg-surface rounded-xl px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => setOrderQty((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-lg bg-canvas flex items-center justify-center text-ink"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono font-bold text-sm w-6 text-center">{orderQty}</span>
                  <button
                    type="button"
                    onClick={() => setOrderQty((q) => q + 1)}
                    className="w-8 h-8 rounded-lg bg-canvas flex items-center justify-center text-ink"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Buyer Delivery Info */}
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Your full name"
                  className="px-3.5 py-2.5 rounded-xl bg-canvas text-sm text-ink placeholder:text-ink/40"
                />
                <input
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="Your WhatsApp / Phone"
                  className="px-3.5 py-2.5 rounded-xl bg-canvas text-sm font-mono text-ink placeholder:text-ink/40"
                />
                <input
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  placeholder="Delivery city / address (optional)"
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-canvas text-sm text-ink placeholder:text-ink/40"
                />
                <input
                  value={buyerNote}
                  onChange={(e) => setBuyerNote(e.target.value)}
                  placeholder="Color, size, or order note (optional)"
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-canvas text-sm text-ink placeholder:text-ink/40"
                />
              </div>

              {/* Direct Seller Bank Snapshot */}
              {activeItem.brand.settings.accountNumber && (
                <div className="rounded-2xl bg-canvas p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0 text-xs">
                    <p className="text-ink/52 font-medium">
                      Direct Seller Bank · {activeItem.brand.settings.bankName}
                    </p>
                    <p className="font-mono font-bold text-ink text-sm mt-0.5 truncate">
                      {activeItem.brand.settings.accountNumber} · {activeItem.brand.settings.accountName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyAccount(activeItem.brand.settings.accountNumber, activeItem.brand.slug)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-elevated text-xs font-semibold shrink-0"
                  >
                    {copiedBank === activeItem.brand.slug ? (
                      <Check className="w-3.5 h-3.5 text-paid" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedBank === activeItem.brand.slug ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleDirectWhatsAppOrder(activeItem)}
                  className="inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#2FB380] text-[#151827] text-sm font-bold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addToBag(activeItem, orderQty);
                    setActiveItem(null);
                    setBagOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-violet hover:bg-violet-hover text-on-violet text-sm font-bold"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Order Bag</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============ MULTI-SELLER ORDER BAG DRAWER ============ */}
      <AnimatePresence>
        {bagOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex justify-end"
            onClick={() => setBagOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-surface h-full flex flex-col p-6"
            >
              <div className="flex items-center justify-between pb-4">
                <div>
                  <h2 className="text-lg font-bold">Your Order Bag</h2>
                  <p className="text-xs text-ink/55">Grouped by seller for direct checkout</p>
                </div>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  className="p-2 rounded-full bg-canvas text-ink/65 hover:text-ink"
                  aria-label="Close bag"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-5 py-2">
                {groupedBag.length === 0 ? (
                  <div className="rounded-2xl bg-canvas p-8 text-center text-sm text-ink/58">
                    Your bag is empty. Add products or services from any brand storefront to place an order.
                  </div>
                ) : (
                  groupedBag.map(({ brand, entries }) => {
                    const currency = brand.settings.currency || 'NGN';
                    const subtotal = entries.reduce(
                      (s, e) => s + (e.item.pricingMode === 'quote' ? 0 : e.item.price * e.quantity),
                      0,
                    );
                    const checkoutMsg = buildMarketplaceOrderMessage(
                      brand,
                      entries.map((e) => ({
                        title: e.item.title,
                        quantity: e.quantity,
                        price: e.item.price,
                        pricingMode: e.item.pricingMode,
                      })),
                      {
                        name: buyerName.trim(),
                        phone: buyerPhone.trim(),
                        address: buyerAddress.trim(),
                        note: buyerNote.trim(),
                      },
                    );
                    return (
                      <div key={brand.slug} className="rounded-2xl bg-canvas p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            to={`/store/${brand.slug}`}
                            onClick={() => setBagOpen(false)}
                            className="inline-flex items-center gap-2 text-xs font-bold text-ink hover:text-accent"
                          >
                            <BrandAvatar
                              name={brand.brandName}
                              logoUrl={brand.logoUrl}
                              accentColor={brand.accentColor}
                              size={24}
                            />
                            <span>{brand.brandName}</span>
                          </Link>
                          <span className="font-mono text-xs font-bold text-ink tabular-nums">
                            {formatMoney(subtotal, currency)}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {entries.map((entry) => (
                            <div key={entry.item.id} className="flex items-center gap-3">
                              <img
                                src={entry.item.imageUrl}
                                alt={entry.item.title}
                                className="w-12 h-12 rounded-xl object-cover shrink-0 bg-elevated"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold truncate">{entry.item.title}</p>
                                <p className="font-mono text-[11px] text-ink/55 tabular-nums">
                                  {formatPricingDisplay(
                                    entry.item.price,
                                    entry.item.pricingMode,
                                    (amt) => formatMoney(amt, currency),
                                  )}
                                </p>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => updateBagQty(entry.item.id, -1)}
                                  className="w-6 h-6 rounded-md bg-surface flex items-center justify-center"
                                  aria-label="Decrease"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="font-mono text-xs w-5 text-center">
                                  {entry.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateBagQty(entry.item.id, 1)}
                                  className="w-6 h-6 rounded-md bg-surface flex items-center justify-center"
                                  aria-label="Increase"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeFromBag(entry.item.id)}
                                  className="p-1 text-ink/45 hover:text-danger ml-0.5"
                                  aria-label="Remove item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <a
                          href={buildWhatsAppUrl(brand.whatsapp, checkoutMsg)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#2FB380] text-[#151827] text-xs font-bold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Order from {brand.brandName}</span>
                        </a>
                      </div>
                    );
                  })
                )}
              </div>

              {bag.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBag([])}
                  className="mt-3 py-2.5 rounded-xl bg-canvas hover:bg-elevated text-xs font-semibold text-ink/68"
                >
                  Clear Order Bag
                </button>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
