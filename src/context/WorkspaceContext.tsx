import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type {
  BrandProfile,
  CollectionDrop,
  CollectionProduct,
  CustomerRecord,
  InvoiceRecord,
  InvoiceStatus,
  PaymentRecord,
  ReceiptRecord,
  StudioProject,
  UserRole,
  WorkspaceState,
} from '../types/matif';
import { createDefaultPolicies } from '../data/seedData';
import { calculateInvoiceTotals, formatMoney, slugifyBrand } from '../lib/currency';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { syncWorkspaceToMarketplace } from '../lib/marketplace';

const STORAGE_KEY = 'matifhq_workspace_v2';
const USER_STORAGE_PREFIX = 'matifhq_workspace_user_';
const PENDING_SIGNUP_KEY = 'matifhq_pending_signup_v1';
const LOCAL_ACCOUNTS_KEY = 'matifhq_local_accounts_v1';
const ACTIVE_LOCAL_USER_KEY = 'matifhq_active_local_user_v1';
const WORKSPACE_READY_PREFIX = 'matifhq_has_workspace_';

export interface SignupDraft {
  fullName?: string;
  email?: string;
  mode?: BrandProfile['mode'];
}

interface LocalAccountRecord {
  id: string;
  email: string;
  fullName: string;
  mode: BrandProfile['mode'];
  salt: string;
  passwordHash: string;
  hasWorkspace: boolean;
  createdAt: string;
}

interface ActiveLocalUser {
  id: string;
  email: string;
  fullName: string;
  mode: BrandProfile['mode'];
}

interface ToastState {
  id: number;
  message: string;
  tone: 'neutral' | 'success' | 'warning';
}

interface WorkspaceContextValue {
  // Auth & environment state
  isSupabaseReady: boolean;
  isAuthenticated: boolean;
  hasWorkspace: boolean;
  session: Session | null;
  authUser: User | null;
  userRole: UserRole;
  isPreviewSession: boolean;
  authLoading: boolean;
  pendingSignup: SignupDraft | null;
  accountEmail: string;
  accountName: string;
  startPreviewSession: (fresh?: boolean, userDraft?: SignupDraft) => void;
  registerLocalAccount: (payload: {
    fullName: string;
    email: string;
    password: string;
    mode: BrandProfile['mode'];
  }) => Promise<{ ok: boolean; error?: string }>;
  signInLocalAccount: (payload: {
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; hasWorkspace?: boolean; error?: string }>;
  signOutAll: () => Promise<void>;

  // Workspace data
  workspace: WorkspaceState;
  clearWorkspace: () => void;

  // Brand actions
  completeOnboarding: (payload: {
    brandName: string;
    slug?: string;
    description: string;
    logoUrl: string;
    accentColor?: string;
    mode: BrandProfile['mode'];
    currency: BrandProfile['settings']['currency'];
    bankName: string;
    accountNumber: string;
    accountName: string;
    whatsapp: string;
    email?: string;
    location?: string;
  }) => void;
  updateBrand: (patch: Partial<BrandProfile>) => void;
  updateBrandSettings: (patch: Partial<BrandProfile['settings']>) => void;
  updateBrandPolicies: (patch: Partial<BrandProfile['policies']>) => void;

  // Studio Series
  addStudioProject: (project: Omit<StudioProject, 'id' | 'createdAt'>) => void;
  updateStudioProject: (id: string, patch: Partial<StudioProject>) => void;
  deleteStudioProject: (id: string) => void;

  // Collection Drops
  addCollection: (collection: Omit<CollectionDrop, 'id' | 'createdAt'>) => void;
  updateCollection: (id: string, patch: Partial<CollectionDrop>) => void;
  deleteCollection: (id: string) => void;
  addProductToCollection: (collectionId: string, product: Omit<CollectionProduct, 'id'>) => void;
  deleteProductFromCollection: (collectionId: string, productId: string) => void;

  // Customers
  addCustomer: (customer: Omit<CustomerRecord, 'id' | 'createdAt'>) => CustomerRecord;
  deleteCustomer: (id: string) => void;

  // Invoices & Payments & Receipts
  createInvoice: (draft: {
    customerId?: string;
    customerName: string;
    customerEmail?: string;
    customerPhone: string;
    items: { description: string; quantity: number; unitPrice: number }[];
    discountAmount: number;
    deliveryFee: number;
    taxRate: number;
    depositPercent?: number;
    dueDate: string;
    notes: string;
    status?: InvoiceStatus;
  }) => InvoiceRecord;
  updateInvoiceStatus: (invoiceId: string, status: InvoiceStatus) => void;
  deleteInvoice: (invoiceId: string) => void;
  recordPayment: (
    invoiceId: string,
    payload: {
      amount: number;
      method: string;
      reference: string;
      paymentDate: string;
      notes: string;
    },
  ) => ReceiptRecord | null;

  // Toast
  toast: ToastState | null;
  notify: (message: string, tone?: ToastState['tone']) => void;
  dismissToast: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function plusDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function humanizeEmailPrefix(email?: string): string {
  if (!email) return 'My Brand';
  const raw = email.split('@')[0] || 'My Brand';
  return raw
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function createFreshWorkspace(seed: {
  ownerId: string;
  brandName?: string;
  email?: string;
  mode?: BrandProfile['mode'];
  logoUrl?: string;
  currency?: BrandProfile['settings']['currency'];
}): WorkspaceState {
  const name = seed.brandName?.trim() || humanizeEmailPrefix(seed.email);
  const slug = slugifyBrand(name || 'my-brand');
  return {
    brand: {
      id: `ws_${seed.ownerId}_${Date.now()}`,
      ownerId: seed.ownerId,
      brandName: name,
      slug,
      tagline: '',
      description: '',
      email: seed.email?.trim() || '',
      whatsapp: '',
      location: '',
      mode: seed.mode || 'Hybrid Brand',
      logoUrl: seed.logoUrl || '',
      accentColor: '#6255CB',
      isPublished: true,
      invoiceSeq: 1,
      receiptSeq: 1,
      settings: {
        currency: seed.currency || 'NGN',
        bankName: '',
        accountNumber: '',
        accountName: '',
        paymentInstructions:
          'Transfer directly to the bank details listed above and share your transfer reference so your receipt can be issued.',
        defaultTaxRate: 0,
        invoicePrefix: 'INV',
        receiptPrefix: 'RCT',
      },
      policies: createDefaultPolicies(name),
    },
    studioProjects: [],
    collections: [],
    customers: [],
    invoices: [],
    receipts: [],
    activities: [
      {
        id: `act_init_${Date.now()}`,
        label: 'Account created',
        detail: `${name} · Ready to customize`,
        timestamp: todayIso(),
      },
    ],
  };
}

function workspaceStorageKey(userId?: string | null): string {
  return userId ? `${USER_STORAGE_PREFIX}${userId}` : STORAGE_KEY;
}

function readStoredWorkspaceForKey(key: string): WorkspaceState | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorkspaceState;
    if (!parsed?.brand?.brandName) return null;
    return parsed;
  } catch {
    return null;
  }
}

function readLocalAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LocalAccountRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalAccounts(accounts: LocalAccountRecord[]): void {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

function readActiveLocalUser(): ActiveLocalUser | null {
  try {
    const raw = localStorage.getItem(ACTIVE_LOCAL_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveLocalUser;
    return parsed?.id && parsed?.email ? parsed : null;
  } catch {
    return null;
  }
}

function readWorkspaceReadyFlag(ownerId?: string | null): boolean {
  if (!ownerId) return false;
  try {
    return localStorage.getItem(`${WORKSPACE_READY_PREFIX}${ownerId}`) === '1';
  } catch {
    return false;
  }
}

function setWorkspaceReadyFlag(ownerId: string, ready: boolean): void {
  try {
    if (ready) {
      localStorage.setItem(`${WORKSPACE_READY_PREFIX}${ownerId}`, '1');
    } else {
      localStorage.removeItem(`${WORKSPACE_READY_PREFIX}${ownerId}`);
    }
  } catch {
    // ignore
  }
}

function randomSaltHex(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPasswordWithSalt(password: string, salt: string): Promise<string> {
  const input = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', input);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Minimal deterministic fallback if SubtleCrypto is unavailable
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input[i];
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function loadInitialWorkspace(): WorkspaceState {
  try {
    localStorage.removeItem('matifhq_demo_session');
    const localUser = readActiveLocalUser();
    if (localUser) {
      const stored = readStoredWorkspaceForKey(workspaceStorageKey(localUser.id));
      if (stored && stored.brand.id !== 'ws_matif_demo' && stored.brand.ownerId !== 'demo_owner') {
        return stored;
      }
      return createFreshWorkspace({
        ownerId: localUser.id,
        brandName: localUser.fullName,
        email: localUser.email,
        mode: localUser.mode,
      });
    }
    return createFreshWorkspace({ ownerId: 'guest', brandName: 'My Brand' });
  } catch {
    return createFreshWorkspace({ ownerId: 'guest', brandName: 'My Brand' });
  }
}

function readPendingSignup(): SignupDraft | null {
  try {
    const raw = localStorage.getItem(PENDING_SIGNUP_KEY);
    return raw ? (JSON.parse(raw) as SignupDraft) : null;
  } catch {
    return null;
  }
}

function buildUserWorkspaceFromSupabaseUser(user: User): WorkspaceState {
  const meta = (user.user_metadata || {}) as Record<string, unknown>;
  const fullName =
    String(meta.full_name || meta.name || '').trim() || humanizeEmailPrefix(user.email);
  const avatar = String(meta.avatar_url || meta.picture || '').trim();
  const modeRaw = String(meta.business_mode || 'Hybrid Brand');
  const mode: BrandProfile['mode'] =
    modeRaw === 'Product Vendor' || modeRaw === 'Service Provider' || modeRaw === 'Hybrid Brand'
      ? modeRaw
      : 'Hybrid Brand';
  return createFreshWorkspace({
    ownerId: user.id,
    brandName: fullName,
    email: user.email || '',
    mode,
    logoUrl: avatar,
  });
}

async function fetchUserWorkspaceFromSupabase(user: User): Promise<WorkspaceState | null> {
  const client = supabase;
  if (!client) return null;
  try {
    const { data: brandRow } = await client
      .from('brands')
      .select('*, brand_settings(*), collections(*, products(*)), studio_projects(*, studio_project_media(*))')
      .eq('owner_id', user.id)
      .maybeSingle();

    if (!brandRow) return null;

    const b = brandRow as Record<string, unknown>;
    const settingsRow = Array.isArray(b.brand_settings) ? b.brand_settings[0] : b.brand_settings;
    const s = (settingsRow || {}) as Record<string, unknown>;
    const brandName = String(b.brand_name || humanizeEmailPrefix(user.email));
    const meta = (user.user_metadata || {}) as Record<string, unknown>;
    const fallbackAvatar = String(meta.avatar_url || meta.picture || '').trim();

    const brand: BrandProfile = {
      id: String(b.id || `ws_${user.id}`),
      ownerId: user.id,
      brandName,
      slug: String(b.slug || slugifyBrand(brandName)),
      tagline: String(b.tagline || ''),
      description: String(b.description || ''),
      email: String(b.email || user.email || ''),
      whatsapp: String(b.whatsapp || ''),
      location: String(b.location || ''),
      mode: (b.mode as BrandProfile['mode']) || 'Hybrid Brand',
      logoUrl: String(b.logo_url || fallbackAvatar || ''),
      accentColor: String(b.accent_color || '#6255CB'),
      isPublished: b.is_published !== false,
      invoiceSeq: Number(b.invoice_seq || 1),
      receiptSeq: Number(b.receipt_seq || 1),
      settings: {
        currency: (s.currency as BrandProfile['settings']['currency']) || 'NGN',
        bankName: String(s.bank_name || ''),
        accountNumber: String(s.account_number || ''),
        accountName: String(s.account_name || ''),
        paymentInstructions: String(
          s.payment_instructions ||
            'Transfer directly to the bank details listed above and share your transfer reference so your receipt can be issued.',
        ),
        defaultTaxRate: Number(s.default_tax_rate || 0),
        invoicePrefix: String(s.invoice_prefix || 'INV'),
        receiptPrefix: String(s.receipt_prefix || 'RCT'),
      },
      policies: createDefaultPolicies(brandName),
    };

    const rawCols = Array.isArray(b.collections) ? b.collections : [];
    const collections: CollectionDrop[] = rawCols.map((c: Record<string, unknown>) => ({
      id: String(c.id || ''),
      title: String(c.title || ''),
      description: String(c.description || ''),
      coverImageUrl: String(c.cover_image_url || ''),
      isPublished: c.is_published !== false,
      createdAt: String(c.created_at || todayIso()),
      products: (Array.isArray(c.products) ? c.products : []).map((p: Record<string, unknown>) => ({
        id: String(p.id || ''),
        title: String(p.title || ''),
        category: String(p.category || c.title || 'Products'),
        description: String(p.description || ''),
        price: Number(p.price || 0),
        pricingMode: (p.pricing_mode as CollectionProduct['pricingMode']) || 'fixed',
        imageUrl: String(p.image_url || ''),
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
      pricingMode: (p.pricing_mode as StudioProject['pricingMode']) || 'starting_from',
      isPublished: p.is_published !== false,
      createdAt: String(p.created_at || todayIso()),
      images: (Array.isArray(p.studio_project_media) ? p.studio_project_media : []).map(
        (m: Record<string, unknown>, i: number) => ({
          id: String(m.id || i),
          url: String(m.url || ''),
          caption: String(m.caption || ''),
        }),
      ),
    }));

    return {
      brand,
      collections,
      studioProjects,
      customers: [],
      invoices: [],
      receipts: [],
      activities: [
        {
          id: `act_sync_${Date.now()}`,
          label: 'Loaded your brand workspace',
          detail: `${brandName}`,
          timestamp: todayIso(),
        },
      ],
    };
  } catch {
    return null;
  }
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [workspace, setWorkspace] = useState<WorkspaceState>(loadInitialWorkspace);
  const [session, setSession] = useState<Session | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<UserRole>('user');
  const [localUser, setLocalUser] = useState<ActiveLocalUser | null>(readActiveLocalUser);
  const [pendingSignup, setPendingSignup] = useState<SignupDraft | null>(readPendingSignup);
  const [isPreviewSession, setIsPreviewSession] = useState<boolean>(() => Boolean(readActiveLocalUser()));
  const [hasWorkspace, setHasWorkspace] = useState<boolean>(() => {
    const activeLocal = readActiveLocalUser();
    if (activeLocal) {
      const accounts = readLocalAccounts();
      const match = accounts.find((a) => a.id === activeLocal.id);
      return Boolean(match?.hasWorkspace || readWorkspaceReadyFlag(activeLocal.id));
    }
    return false;
  });
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [toast, setToast] = useState<ToastState | null>(null);

  const notify = useCallback((message: string, tone: ToastState['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const hydrateForSupabaseUser = useCallback(async (user: User, isActive: () => boolean) => {
    // 1. Check user-specific local cache first for instant load
    const cached = readStoredWorkspaceForKey(workspaceStorageKey(user.id));
    const localReady = readWorkspaceReadyFlag(user.id);
    if (cached && isActive() && cached.brand.ownerId !== 'demo_owner') {
      setWorkspace(cached);
      if (localReady) setHasWorkspace(true);
    }

    // 2. Try cloud brand row owned strictly by this user
    const cloud = await fetchUserWorkspaceFromSupabase(user);
    if (!isActive()) return;
    if (cloud) {
      setWorkspace(cloud);
      setHasWorkspace(true);
      setWorkspaceReadyFlag(user.id, true);
    } else if (!cached || cached.brand.ownerId === 'demo_owner') {
      // Brand new user — must complete onboarding to create workspace
      setWorkspace(buildUserWorkspaceFromSupabaseUser(user));
      setHasWorkspace(false);
    } else {
      setHasWorkspace(localReady);
    }
  }, []);

  // Sync Supabase auth session when configured
  useEffect(() => {
    const client = supabase;
    if (!client) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    const isActive = () => active;

    client.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      const user = data.session?.user ?? null;
      setAuthUser(user);
      if (user) {
        const [{ data: profile }] = await Promise.all([
          client.from('profiles').select('role').eq('id', user.id).maybeSingle(),
          hydrateForSupabaseUser(user, isActive),
        ]);
        if (active && profile?.role) setUserRole(profile.role as UserRole);
      } else if (!readActiveLocalUser()) {
        setHasWorkspace(false);
      }
      if (active) setAuthLoading(false);
    });

    const { data: listener } = client.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);
      const user = nextSession?.user ?? null;
      setAuthUser(user);
      if (user) {
        const [{ data: profile }] = await Promise.all([
          client.from('profiles').select('role').eq('id', user.id).maybeSingle(),
          hydrateForSupabaseUser(user, isActive),
        ]);
        if (active) setUserRole((profile?.role as UserRole) || 'user');
      } else {
        setUserRole('user');
        if (!readActiveLocalUser()) setHasWorkspace(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [hydrateForSupabaseUser]);

  // Persist workspace safely scoped to active user & sync Marketplace only once workspace is created
  useEffect(() => {
    const ownerId = authUser?.id || localUser?.id;
    if (!ownerId || !hasWorkspace) return;
    try {
      localStorage.setItem(workspaceStorageKey(ownerId), JSON.stringify(workspace));
      syncWorkspaceToMarketplace(workspace);
    } catch {
      // Storage quota exceeded — do not crash UI
    }
  }, [workspace, authUser, localUser, hasWorkspace]);

  const appendActivity = (label: string, detail: string) => ({
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    label,
    detail,
    timestamp: todayIso(),
  });

  const registerLocalAccount = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      password: string;
      mode: BrandProfile['mode'];
    }): Promise<{ ok: boolean; error?: string }> => {
      const normalizedEmail = payload.email.trim().toLowerCase();
      const safeName = payload.fullName.trim() || humanizeEmailPrefix(normalizedEmail);
      const accounts = readLocalAccounts();
      if (accounts.some((a) => a.email === normalizedEmail)) {
        return {
          ok: false,
          error: 'An account with this email already exists. Switch to Log in instead.',
        };
      }

      const id = `acct_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const salt = randomSaltHex();
      const passwordHash = await hashPasswordWithSalt(payload.password, salt);

      const newRecord: LocalAccountRecord = {
        id,
        email: normalizedEmail,
        fullName: safeName,
        mode: payload.mode,
        salt,
        passwordHash,
        hasWorkspace: false,
        createdAt: todayIso(),
      };
      writeLocalAccounts([...accounts, newRecord]);

      const activeUser: ActiveLocalUser = {
        id,
        email: normalizedEmail,
        fullName: safeName,
        mode: payload.mode,
      };
      try {
        localStorage.setItem(ACTIVE_LOCAL_USER_KEY, JSON.stringify(activeUser));
        localStorage.setItem('matifhq_preview_active', '1');
        localStorage.removeItem('matifhq_demo_session');
        localStorage.setItem(
          PENDING_SIGNUP_KEY,
          JSON.stringify({ fullName: safeName, email: normalizedEmail, mode: payload.mode }),
        );
      } catch {
        // ignore
      }

      setLocalUser(activeUser);
      setIsPreviewSession(true);
      setHasWorkspace(false);
      setPendingSignup({ fullName: safeName, email: normalizedEmail, mode: payload.mode });
      setWorkspace(
        createFreshWorkspace({
          ownerId: id,
          brandName: safeName,
          email: normalizedEmail,
          mode: payload.mode,
        }),
      );
      return { ok: true };
    },
    [],
  );

  const signInLocalAccount = useCallback(
    async (payload: {
      email: string;
      password: string;
    }): Promise<{ ok: boolean; hasWorkspace?: boolean; error?: string }> => {
      const normalizedEmail = payload.email.trim().toLowerCase();
      const accounts = readLocalAccounts();
      const found = accounts.find((a) => a.email === normalizedEmail);
      if (!found) {
        return {
          ok: false,
          error: 'No account found for this email. Switch to Create account to get started.',
        };
      }

      const candidateHash = await hashPasswordWithSalt(payload.password, found.salt);
      if (candidateHash !== found.passwordHash) {
        return { ok: false, error: 'Incorrect passcode. Please try again.' };
      }

      const activeUser: ActiveLocalUser = {
        id: found.id,
        email: found.email,
        fullName: found.fullName,
        mode: found.mode,
      };
      const ready = Boolean(found.hasWorkspace || readWorkspaceReadyFlag(found.id));
      try {
        localStorage.setItem(ACTIVE_LOCAL_USER_KEY, JSON.stringify(activeUser));
        localStorage.setItem('matifhq_preview_active', '1');
        localStorage.removeItem('matifhq_demo_session');
        if (!ready) {
          localStorage.setItem(
            PENDING_SIGNUP_KEY,
            JSON.stringify({
              fullName: found.fullName,
              email: found.email,
              mode: found.mode,
            }),
          );
        } else {
          localStorage.removeItem(PENDING_SIGNUP_KEY);
        }
      } catch {
        // ignore
      }

      const storedWs = readStoredWorkspaceForKey(workspaceStorageKey(found.id));
      setLocalUser(activeUser);
      setIsPreviewSession(true);
      setHasWorkspace(ready);
      setPendingSignup(
        ready ? null : { fullName: found.fullName, email: found.email, mode: found.mode },
      );
      setWorkspace(
        storedWs ||
          createFreshWorkspace({
            ownerId: found.id,
            brandName: found.fullName,
            email: found.email,
            mode: found.mode,
          }),
      );
      return { ok: true, hasWorkspace: ready };
    },
    [],
  );

  const startPreviewSession = useCallback(
    (_fresh = true, userDraft?: SignupDraft) => {
      if (!userDraft?.email) return;
      const email = userDraft.email.trim().toLowerCase();
      const safeName = userDraft.fullName?.trim() || humanizeEmailPrefix(email);
      const mode = userDraft.mode || 'Hybrid Brand';
      const id = `acct_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const activeUser: ActiveLocalUser = { id, email, fullName: safeName, mode };
      try {
        localStorage.setItem(ACTIVE_LOCAL_USER_KEY, JSON.stringify(activeUser));
        localStorage.setItem('matifhq_preview_active', '1');
        localStorage.setItem(PENDING_SIGNUP_KEY, JSON.stringify({ fullName: safeName, email, mode }));
      } catch {
        // ignore
      }
      setLocalUser(activeUser);
      setIsPreviewSession(true);
      setHasWorkspace(false);
      setPendingSignup({ fullName: safeName, email, mode });
      setWorkspace(createFreshWorkspace({ ownerId: id, brandName: safeName, email, mode }));
    },
    [],
  );

  const clearWorkspace = useCallback(() => {
    setWorkspace((prev) => ({
      ...prev,
      brand: {
        ...prev.brand,
        invoiceSeq: 1,
        receiptSeq: 1,
      },
      studioProjects: [],
      collections: [],
      customers: [],
      invoices: [],
      receipts: [],
      activities: [appendActivity('Workspace cleared', 'Reset to fresh empty state')],
    }));
    notify('Workspace cleared', 'neutral');
  }, [notify]);

  const signOutAll = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    try {
      localStorage.removeItem(ACTIVE_LOCAL_USER_KEY);
      localStorage.removeItem('matifhq_preview_active');
      localStorage.removeItem('matifhq_demo_session');
      localStorage.removeItem(PENDING_SIGNUP_KEY);
    } catch {
      // ignore
    }
    setLocalUser(null);
    setIsPreviewSession(false);
    setHasWorkspace(false);
    setPendingSignup(null);
    setSession(null);
    setAuthUser(null);
    setUserRole('user');
    setWorkspace(createFreshWorkspace({ ownerId: 'guest', brandName: 'My Brand' }));
    notify('Signed out', 'neutral');
  }, [notify]);

  const completeOnboarding = useCallback(
    (payload: {
      brandName: string;
      slug?: string;
      description: string;
      logoUrl: string;
      accentColor?: string;
      mode: BrandProfile['mode'];
      currency: BrandProfile['settings']['currency'];
      bankName: string;
      accountNumber: string;
      accountName: string;
      whatsapp: string;
      email?: string;
      location?: string;
    }) => {
      const ownerId = authUser?.id || localUser?.id;
      if (!ownerId) {
        notify('Please create an account before creating a workspace.', 'warning');
        return;
      }

      const name = payload.brandName.trim() || 'My Brand HQ';
      const slug = slugifyBrand(payload.slug?.trim() || name);
      const userEmail =
        payload.email?.trim() ||
        authUser?.email ||
        localUser?.email ||
        pendingSignup?.email ||
        workspace.brand.email ||
        '';

      const createdWorkspace: WorkspaceState = {
        brand: {
          id: `ws_${ownerId}_${Date.now()}`,
          ownerId,
          brandName: name,
          slug,
          tagline: payload.description.trim() || '',
          description: payload.description.trim() || '',
          email: userEmail,
          whatsapp: payload.whatsapp.trim(),
          location: payload.location?.trim() || '',
          mode: payload.mode,
          logoUrl: payload.logoUrl,
          accentColor: payload.accentColor || '#6255CB',
          isPublished: true,
          invoiceSeq: 1,
          receiptSeq: 1,
          settings: {
            currency: payload.currency,
            bankName: payload.bankName.trim(),
            accountNumber: payload.accountNumber.trim(),
            accountName: payload.accountName.trim() || name,
            paymentInstructions:
              'Transfer directly to the bank details listed above and share your transfer reference so your receipt can be issued.',
            defaultTaxRate: 0,
            invoicePrefix: 'INV',
            receiptPrefix: 'RCT',
          },
          policies: createDefaultPolicies(name),
        },
        studioProjects: [],
        collections: [],
        customers: [],
        invoices: [],
        receipts: [],
        activities: [appendActivity('Workspace created', `${name} · ${payload.mode}`)],
      };

      setWorkspace(createdWorkspace);
      setHasWorkspace(true);
      setWorkspaceReadyFlag(ownerId, true);

      if (localUser) {
        const accounts = readLocalAccounts();
        writeLocalAccounts(
          accounts.map((a) => (a.id === localUser.id ? { ...a, hasWorkspace: true } : a)),
        );
      }

      try {
        localStorage.setItem(workspaceStorageKey(ownerId), JSON.stringify(createdWorkspace));
        localStorage.removeItem(PENDING_SIGNUP_KEY);
      } catch {
        // ignore
      }
      syncWorkspaceToMarketplace(createdWorkspace);
      setPendingSignup(null);
      notify(`${name} HQ is ready`);
    },
    [authUser, localUser, pendingSignup, workspace.brand.email, notify],
  );

  const updateBrand = useCallback((patch: Partial<BrandProfile>) => {
    setWorkspace((prev) => ({
      ...prev,
      brand: { ...prev.brand, ...patch },
    }));
  }, []);

  const updateBrandSettings = useCallback((patch: Partial<BrandProfile['settings']>) => {
    setWorkspace((prev) => ({
      ...prev,
      brand: {
        ...prev.brand,
        settings: { ...prev.brand.settings, ...patch },
      },
    }));
  }, []);

  const updateBrandPolicies = useCallback((patch: Partial<BrandProfile['policies']>) => {
    setWorkspace((prev) => ({
      ...prev,
      brand: {
        ...prev.brand,
        policies: { ...prev.brand.policies, ...patch },
      },
    }));
  }, []);

  const addStudioProject = useCallback(
    (project: Omit<StudioProject, 'id' | 'createdAt'>) => {
      const next: StudioProject = {
        ...project,
        id: `proj_${Date.now()}`,
        createdAt: todayIso(),
      };
      setWorkspace((prev) => ({
        ...prev,
        studioProjects: [next, ...prev.studioProjects],
        activities: [
          appendActivity('Published Studio Series', `${next.title} · ${next.images.length} slides`),
          ...prev.activities,
        ],
      }));
      notify('Studio Series project saved');
    },
    [notify],
  );

  const updateStudioProject = useCallback((id: string, patch: Partial<StudioProject>) => {
    setWorkspace((prev) => ({
      ...prev,
      studioProjects: prev.studioProjects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteStudioProject = useCallback(
    (id: string) => {
      setWorkspace((prev) => ({
        ...prev,
        studioProjects: prev.studioProjects.filter((p) => p.id !== id),
      }));
      notify('Studio Series project removed', 'neutral');
    },
    [notify],
  );

  const addCollection = useCallback(
    (collection: Omit<CollectionDrop, 'id' | 'createdAt'>) => {
      const next: CollectionDrop = {
        ...collection,
        id: `col_${Date.now()}`,
        createdAt: todayIso(),
      };
      setWorkspace((prev) => ({
        ...prev,
        collections: [next, ...prev.collections],
        activities: [
          appendActivity('Created Collection Drop', `${next.title} · ${next.products.length} items`),
          ...prev.activities,
        ],
      }));
      notify('Collection Drop published');
    },
    [notify],
  );

  const updateCollection = useCallback((id: string, patch: Partial<CollectionDrop>) => {
    setWorkspace((prev) => ({
      ...prev,
      collections: prev.collections.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteCollection = useCallback(
    (id: string) => {
      setWorkspace((prev) => ({
        ...prev,
        collections: prev.collections.filter((c) => c.id !== id),
      }));
      notify('Collection removed', 'neutral');
    },
    [notify],
  );

  const addProductToCollection = useCallback(
    (collectionId: string, product: Omit<CollectionProduct, 'id'>) => {
      const next: CollectionProduct = {
        ...product,
        id: `prod_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      };
      setWorkspace((prev) => ({
        ...prev,
        collections: prev.collections.map((c) =>
          c.id === collectionId ? { ...c, products: [next, ...c.products] } : c,
        ),
      }));
      notify('Product added to collection');
    },
    [notify],
  );

  const deleteProductFromCollection = useCallback(
    (collectionId: string, productId: string) => {
      setWorkspace((prev) => ({
        ...prev,
        collections: prev.collections.map((c) =>
          c.id === collectionId
            ? { ...c, products: c.products.filter((p) => p.id !== productId) }
            : c,
        ),
      }));
      notify('Product removed', 'neutral');
    },
    [notify],
  );

  const addCustomer = useCallback(
    (customer: Omit<CustomerRecord, 'id' | 'createdAt'>): CustomerRecord => {
      const record: CustomerRecord = {
        ...customer,
        id: `cust_${Date.now()}`,
        createdAt: todayIso(),
      };
      setWorkspace((prev) => ({
        ...prev,
        customers: [record, ...prev.customers],
        activities: [appendActivity('Added customer', record.name), ...prev.activities],
      }));
      notify(`Saved ${record.name}`);
      return record;
    },
    [notify],
  );

  const deleteCustomer = useCallback(
    (id: string) => {
      setWorkspace((prev) => ({
        ...prev,
        customers: prev.customers.filter((c) => c.id !== id),
      }));
      notify('Customer removed', 'neutral');
    },
    [notify],
  );

  const createInvoice = useCallback(
    (draft: {
      customerId?: string;
      customerName: string;
      customerEmail?: string;
      customerPhone: string;
      items: { description: string; quantity: number; unitPrice: number }[];
      discountAmount: number;
      deliveryFee: number;
      taxRate: number;
      depositPercent?: number;
      dueDate: string;
      notes: string;
      status?: InvoiceStatus;
    }): InvoiceRecord => {
      let created!: InvoiceRecord;
      setWorkspace((prev) => {
        const seq = prev.brand.invoiceSeq || prev.invoices.length + 1;
        const prefix = prev.brand.settings.invoicePrefix || 'INV';
        const invoiceNumber = `${prefix}-${String(seq).padStart(4, '0')}`;
        created = {
          id: `inv_${Date.now()}`,
          invoiceNumber,
          customerId: draft.customerId,
          customerName: draft.customerName.trim(),
          customerEmail: draft.customerEmail?.trim() || '',
          customerPhone: draft.customerPhone.trim(),
          currency: prev.brand.settings.currency,
          items: draft.items.map((it, idx) => ({
            id: `li_${Date.now()}_${idx}`,
            description: it.description.trim(),
            quantity: Number(it.quantity) || 1,
            unitPrice: Number(it.unitPrice) || 0,
          })),
          discountAmount: Number(draft.discountAmount) || 0,
          deliveryFee: Number(draft.deliveryFee) || 0,
          taxRate: Number(draft.taxRate) || 0,
          depositPercent: draft.depositPercent,
          issueDate: todayIso(),
          dueDate: draft.dueDate || plusDaysIso(7),
          status: draft.status || 'Issued',
          paymentInstructions: prev.brand.settings.paymentInstructions,
          notes: draft.notes.trim(),
          bankSnapshot: {
            bankName: prev.brand.settings.bankName,
            accountNumber: prev.brand.settings.accountNumber,
            accountName: prev.brand.settings.accountName || prev.brand.brandName,
          },
          payments: [],
          createdAt: new Date().toISOString(),
        };
        const { total } = calculateInvoiceTotals(created);
        return {
          ...prev,
          brand: { ...prev.brand, invoiceSeq: seq + 1 },
          invoices: [created, ...prev.invoices],
          activities: [
            appendActivity(
              `Created ${invoiceNumber}`,
              `${created.customerName} · ${formatMoney(total, created.currency)}`,
            ),
            ...prev.activities,
          ],
        };
      });
      notify('Invoice created');
      return created;
    },
    [notify],
  );

  const updateInvoiceStatus = useCallback(
    (invoiceId: string, status: InvoiceStatus) => {
      setWorkspace((prev) => ({
        ...prev,
        invoices: prev.invoices.map((inv) => (inv.id === invoiceId ? { ...inv, status } : inv)),
      }));
      notify(`Invoice marked ${status}`, 'neutral');
    },
    [notify],
  );

  const deleteInvoice = useCallback(
    (invoiceId: string) => {
      setWorkspace((prev) => ({
        ...prev,
        invoices: prev.invoices.filter((inv) => inv.id !== invoiceId),
        receipts: prev.receipts.filter((r) => r.invoiceId !== invoiceId),
      }));
      notify('Invoice deleted', 'neutral');
    },
    [notify],
  );

  const recordPayment = useCallback(
    (
      invoiceId: string,
      payload: {
        amount: number;
        method: string;
        reference: string;
        paymentDate: string;
        notes: string;
      },
    ): ReceiptRecord | null => {
      let issuedReceipt: ReceiptRecord | null = null;
      setWorkspace((prev) => {
        const target = prev.invoices.find((inv) => inv.id === invoiceId);
        if (!target) return prev;
        const paymentAmount = Math.max(0, Number(payload.amount || 0));
        if (paymentAmount <= 0) return prev;

        const payment: PaymentRecord = {
          id: `pay_${Date.now()}`,
          invoiceId: target.id,
          amount: paymentAmount,
          method: payload.method || 'Bank Transfer',
          reference: payload.reference.trim(),
          paymentDate: payload.paymentDate || todayIso(),
          notes: payload.notes.trim(),
          vendorConfirmed: true,
          createdAt: new Date().toISOString(),
        };

        const updatedPayments = [...target.payments, payment];
        const totals = calculateInvoiceTotals({ ...target, payments: updatedPayments });
        const nextStatus: InvoiceStatus =
          totals.balanceDue <= 0.01 ? 'Fully Paid' : 'Partially Paid';

        const rSeq = prev.brand.receiptSeq || prev.receipts.length + 1;
        const rPrefix = prev.brand.settings.receiptPrefix || 'RCT';
        const receiptNumber = `${rPrefix}-${String(rSeq).padStart(4, '0')}`;

        issuedReceipt = {
          id: `rct_${Date.now()}`,
          receiptNumber,
          invoiceId: target.id,
          invoiceNumber: target.invoiceNumber,
          paymentId: payment.id,
          customerName: target.customerName,
          customerPhone: target.customerPhone,
          currency: target.currency,
          amountReceived: paymentAmount,
          balanceRemaining: totals.balanceDue,
          paymentDate: payment.paymentDate,
          method: payment.method,
          reference: payment.reference,
          statusLabel:
            totals.balanceDue <= 0.01
              ? 'Vendor Confirmed · Full Settlement' : 'Vendor Confirmed · Partial Payment',
          createdAt: new Date().toISOString(),
        };

        return {
          ...prev,
          brand: { ...prev.brand, receiptSeq: rSeq + 1 },
          invoices: prev.invoices.map((inv) =>
            inv.id === target.id
              ? { ...inv, payments: updatedPayments, status: nextStatus }
              : inv,
          ),
          receipts: [issuedReceipt, ...prev.receipts],
          activities: [
            appendActivity(
              `Issued receipt ${receiptNumber}`,
              `${target.customerName} · ${formatMoney(paymentAmount, target.currency)}`,
            ),
            ...prev.activities,
          ],
        };
      });

      if (issuedReceipt) {
        notify('Payment recorded and receipt issued');
      }
      return issuedReceipt;
    },
    [notify],
  );

  const isAuthenticated = Boolean(authUser || localUser || isPreviewSession);
  const accountEmail =
    authUser?.email || localUser?.email || pendingSignup?.email || workspace.brand.email || '';
  const accountName =
    String(authUser?.user_metadata?.full_name || authUser?.user_metadata?.name || '').trim() ||
    localUser?.fullName ||
    pendingSignup?.fullName?.trim() ||
    workspace.brand.brandName;

  return (
    <WorkspaceContext.Provider
      value={{
        isSupabaseReady: isSupabaseConfigured,
        isAuthenticated,
        hasWorkspace,
        session,
        authUser,
        userRole,
        isPreviewSession,
        authLoading,
        pendingSignup,
        accountEmail,
        accountName,
        startPreviewSession,
        registerLocalAccount,
        signInLocalAccount,
        signOutAll,
        workspace,
        clearWorkspace,
        completeOnboarding,
        updateBrand,
        updateBrandSettings,
        updateBrandPolicies,
        addStudioProject,
        updateStudioProject,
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
        toast,
        notify,
        dismissToast,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
