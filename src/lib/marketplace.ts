import type {
  BrandProfile,
  CollectionDrop,
  CurrencyCode,
  PricingMode,
  StudioProject,
  WorkspaceState,
} from '../types/matif';
import { MATIF_IMAGES, createDefaultPolicies } from '../data/seedData';
import { isSupabaseConfigured, supabase } from './supabase';
import { formatMoney } from './currency';

export const MARKETPLACE_REGISTRY_KEY = 'matifhq_marketplace_registry_v1';
export const MARKETPLACE_BAG_KEY = 'matifhq_marketplace_bag_v1';

export interface MarketplaceBrandEntry {
  brand: BrandProfile;
  collections: CollectionDrop[];
  studioProjects: StudioProject[];
  updatedAt: string;
}

export interface MarketplaceItem {
  id: string;
  type: 'product' | 'service';
  title: string;
  description: string;
  category: string;
  price: number;
  pricingMode: PricingMode;
  currency: CurrencyCode;
  imageUrl: string;
  inStock: boolean;
  brand: BrandProfile;
  createdAt: string;
}

export interface MarketplaceBagEntry {
  item: MarketplaceItem;
  quantity: number;
}

const LEGACY_DEMO_IDS = new Set(['ws_matif_demo', 'ws_zuri_preview', 'ws_kolawole_preview']);
const LEGACY_DEMO_SLUGS = new Set(['zuri-atelier', 'kolawole-studio']);

function readLocalRegistry(): Record<string, MarketplaceBrandEntry> {
  try {
    const raw = localStorage.getItem(MARKETPLACE_REGISTRY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, MarketplaceBrandEntry>;
    if (!parsed || typeof parsed !== 'object') return {};

    // Purge any legacy demo/preview brands left over from earlier sessions
    let mutated = false;
    const cleaned: Record<string, MarketplaceBrandEntry> = {};
    Object.entries(parsed).forEach(([slug, entry]) => {
      if (
        !entry?.brand ||
        LEGACY_DEMO_IDS.has(entry.brand.id) ||
        LEGACY_DEMO_SLUGS.has(slug) ||
        entry.brand.ownerId === 'demo_owner' ||
        entry.brand.ownerId === 'preview_zuri' ||
        entry.brand.ownerId === 'preview_kolawole'
      ) {
        mutated = true;
        return;
      }
      cleaned[slug] = entry;
    });
    if (mutated) {
      localStorage.setItem(MARKETPLACE_REGISTRY_KEY, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch {
    return {};
  }
}

export function syncWorkspaceToMarketplace(workspace: WorkspaceState): void {
  if (!workspace?.brand?.slug) return;
  try {
    const registry = readLocalRegistry();
    if (!workspace.brand.isPublished || workspace.brand.isSuspended) {
      delete registry[workspace.brand.slug];
    } else if (workspace.brand.ownerId !== 'guest') {
      registry[workspace.brand.slug] = {
        brand: workspace.brand,
        collections: workspace.collections,
        studioProjects: workspace.studioProjects,
        updatedAt: new Date().toISOString(),
      };
    }
    localStorage.setItem(MARKETPLACE_REGISTRY_KEY, JSON.stringify(registry));
  } catch {
    // Storage quota full — ignore gracefully
  }
}

export function getLocalMarketplaceBrands(currentWorkspace?: WorkspaceState): MarketplaceBrandEntry[] {
  const map = new Map<string, MarketplaceBrandEntry>();

  // 1. Include every real registered/updated brand stored locally in this browser
  const localRegistry = readLocalRegistry();
  Object.values(localRegistry).forEach((entry) => {
    if (entry?.brand?.slug && entry.brand.isPublished && !entry.brand.isSuspended) {
      map.set(entry.brand.slug, entry);
    }
  });

  // 2. Always reflect the active authenticated user's latest workspace live
  if (
    currentWorkspace?.brand?.slug &&
    currentWorkspace.brand.ownerId !== 'guest' &&
    !LEGACY_DEMO_IDS.has(currentWorkspace.brand.id)
  ) {
    if (currentWorkspace.brand.isPublished && !currentWorkspace.brand.isSuspended) {
      map.set(currentWorkspace.brand.slug, {
        brand: currentWorkspace.brand,
        collections: currentWorkspace.collections,
        studioProjects: currentWorkspace.studioProjects,
        updatedAt: new Date().toISOString(),
      });
    } else {
      map.delete(currentWorkspace.brand.slug);
    }
  }

  return Array.from(map.values());
}

export function resolveMarketplaceBrandBySlug(
  slug: string,
  currentWorkspace?: WorkspaceState,
): MarketplaceBrandEntry | null {
  const all = getLocalMarketplaceBrands(currentWorkspace);
  return all.find((b) => b.brand.slug === slug) || null;
}

export async function fetchSupabaseMarketplaceBrands(): Promise<MarketplaceBrandEntry[]> {
  const client = supabase;
  if (!isSupabaseConfigured || !client) return [];

  try {
    const { data: brands, error } = await client
      .from('brands')
      .select('*, brand_settings(*), collections(*, products(*)), studio_projects(*, studio_project_media(*))')
      .eq('is_published', true);

    if (error || !brands) return [];

    return brands.map((b: Record<string, unknown>) => {
      const settingsRow = Array.isArray(b.brand_settings) ? b.brand_settings[0] : b.brand_settings;
      const s = (settingsRow || {}) as Record<string, unknown>;
      const brand: BrandProfile = {
        id: String(b.id || ''),
        ownerId: String(b.owner_id || ''),
        brandName: String(b.brand_name || 'MatifHQ Brand'),
        slug: String(b.slug || ''),
        tagline: String(b.tagline || ''),
        description: String(b.description || ''),
        email: String(b.email || ''),
        whatsapp: String(b.whatsapp || ''),
        location: String(b.location || ''),
        mode: (b.mode as BrandProfile['mode']) || 'Hybrid Brand',
        logoUrl: String(b.logo_url || ''),
        accentColor: String(b.accent_color || '#6255CB'),
        isPublished: Boolean(b.is_published),
        invoiceSeq: 1,
        receiptSeq: 1,
        settings: {
          currency: (s.currency as CurrencyCode) || 'NGN',
          bankName: String(s.bank_name || ''),
          accountNumber: String(s.account_number || ''),
          accountName: String(s.account_name || ''),
          paymentInstructions: String(s.payment_instructions || ''),
          defaultTaxRate: Number(s.default_tax_rate || 0),
          invoicePrefix: String(s.invoice_prefix || 'INV'),
          receiptPrefix: String(s.receipt_prefix || 'RCT'),
        },
        policies: createDefaultPolicies(String(b.brand_name || 'this business')),
      };

      const rawCols = Array.isArray(b.collections) ? b.collections : [];
      const collections: CollectionDrop[] = rawCols.map((c: Record<string, unknown>) => ({
        id: String(c.id || ''),
        title: String(c.title || ''),
        description: String(c.description || ''),
        coverImageUrl: String(c.cover_image_url || MATIF_IMAGES.collectionDrop),
        isPublished: c.is_published !== false,
        createdAt: String(c.created_at || new Date().toISOString().slice(0, 10)),
        products: (Array.isArray(c.products) ? c.products : []).map((p: Record<string, unknown>) => ({
          id: String(p.id || ''),
          title: String(p.title || ''),
          category: String(p.category || c.title || 'Products'),
          description: String(p.description || ''),
          price: Number(p.price || 0),
          pricingMode: (p.pricing_mode as PricingMode) || 'fixed',
          imageUrl: String(p.image_url || MATIF_IMAGES.collectionDrop),
          inStock: p.in_stock !== false,
        })),
      }));

      const rawProj = Array.isArray(b.studio_projects) ? b.studio_projects : [];
      const studioProjects: StudioProject[] = rawProj.map((p: Record<string, unknown>) => ({
        id: String(p.id || ''),
        title: String(p.title || ''),
        category: String(p.category || 'Services'),
        description: String(p.description || ''),
        startingPrice: Number(p.starting_price || 0),
        pricingMode: (p.pricing_mode as PricingMode) || 'starting_from',
        isPublished: p.is_published !== false,
        createdAt: String(p.created_at || new Date().toISOString().slice(0, 10)),
        images: (Array.isArray(p.studio_project_media) ? p.studio_project_media : []).map(
          (m: Record<string, unknown>, i: number) => ({
            id: String(m.id || i),
            url: String(m.url || MATIF_IMAGES.studioSeries),
            caption: String(m.caption || ''),
          }),
        ),
      }));

      return {
        brand,
        collections,
        studioProjects,
        updatedAt: String(b.updated_at || new Date().toISOString()),
      };
    });
  } catch {
    return [];
  }
}

export function flattenMarketplaceItems(brands: MarketplaceBrandEntry[]): MarketplaceItem[] {
  const items: MarketplaceItem[] = [];

  brands.forEach(({ brand, collections, studioProjects }) => {
    const currency = brand.settings.currency || 'NGN';

    collections.forEach((col) => {
      if (!col.isPublished) return;
      col.products.forEach((prod) => {
        if (!prod.inStock) return;
        items.push({
          id: `${brand.slug}__prod__${prod.id}`,
          type: 'product',
          title: prod.title,
          description: prod.description,
          category: prod.category || col.title || 'Products',
          price: Number(prod.price || 0),
          pricingMode: prod.pricingMode || 'fixed',
          currency,
          imageUrl: prod.imageUrl || col.coverImageUrl || MATIF_IMAGES.collectionDrop,
          inStock: prod.inStock,
          brand,
          createdAt: col.createdAt || new Date().toISOString().slice(0, 10),
        });
      });
    });

    studioProjects.forEach((proj) => {
      if (!proj.isPublished) return;
      items.push({
        id: `${brand.slug}__srv__${proj.id}`,
        type: 'service',
        title: proj.title,
        description: proj.description,
        category: proj.category || 'Services',
        price: Number(proj.startingPrice || 0),
        pricingMode: proj.pricingMode || (proj.startingPrice > 0 ? 'starting_from' : 'quote'),
        currency,
        imageUrl: proj.images[0]?.url || MATIF_IMAGES.studioSeries,
        inStock: true,
        brand,
        createdAt: proj.createdAt || new Date().toISOString().slice(0, 10),
      });
    });
  });

  return items;
}

export function buildMarketplaceOrderMessage(
  brand: BrandProfile,
  entries: { title: string; quantity: number; price: number; pricingMode: PricingMode }[],
  buyer?: { name?: string; phone?: string; address?: string; note?: string },
): string {
  const currency = brand.settings.currency || 'NGN';
  let total = 0;
  let hasQuote = false;
  const lines: string[] = [
    `Hello ${brand.brandName}, I would like to place an order from the MatifHQ Marketplace:`,
    ``,
  ];

  entries.forEach((e, idx) => {
    if (e.pricingMode === 'quote' || e.price <= 0) {
      hasQuote = true;
      lines.push(`${idx + 1}. ${e.title} × ${e.quantity} (Request a Quote)`);
    } else {
      const sub = e.price * e.quantity;
      total += sub;
      lines.push(`${idx + 1}. ${e.title} × ${e.quantity} — ${formatMoney(sub, currency)}`);
    }
  });

  lines.push(``);
  if (total > 0) {
    lines.push(`Estimated total: ${formatMoney(total, currency)}${hasQuote ? ' (+ quoted item)' : ''}`);
  }
  if (buyer?.name) lines.push(`Buyer: ${buyer.name}`);
  if (buyer?.phone) lines.push(`Phone: ${buyer.phone}`);
  if (buyer?.address) lines.push(`Delivery address: ${buyer.address}`);
  if (buyer?.note) lines.push(`Note: ${buyer.note}`);
  lines.push(``);
  lines.push(`Please confirm availability so I can transfer directly to your bank account.`);
  return lines.join('\n');
}
