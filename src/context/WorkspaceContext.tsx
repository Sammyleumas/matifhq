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
import { DEMO_WORKSPACE } from '../data/seedData';
import { calculateInvoiceTotals, formatMoney, slugifyBrand } from '../lib/currency';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { syncWorkspaceToMarketplace } from '../lib/marketplace';

const STORAGE_KEY = 'matifhq_workspace_v2';

interface ToastState {
  id: number;
  message: string;
  tone: 'neutral' | 'success' | 'warning';
}

interface WorkspaceContextValue {
  // Auth & environment state
  isSupabaseReady: boolean;
  session: Session | null;
  authUser: User | null;
  userRole: UserRole;
  isPreviewSession: boolean;
  authLoading: boolean;
  startPreviewSession: (fresh?: boolean) => void;
  signOutAll: () => Promise<void>;

  // Workspace data
  workspace: WorkspaceState;
  resetDemoWorkspace: () => void;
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

function loadStoredWorkspace(): WorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEMO_WORKSPACE;
    const parsed = JSON.parse(raw) as WorkspaceState;
    if (!parsed?.brand?.brandName) return DEMO_WORKSPACE;
    return parsed;
  } catch {
    return DEMO_WORKSPACE;
  }
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function plusDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [workspace, setWorkspace] = useState<WorkspaceState>(loadStoredWorkspace);
  const [session, setSession] = useState<Session | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<UserRole>('user');
  const [isPreviewSession, setIsPreviewSession] = useState<boolean>(() => {
    try {
      return localStorage.getItem('matifhq_preview_active') === '1';
    } catch {
      return false;
    }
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

  // Sync Supabase auth session when configured
  useEffect(() => {
    const client = supabase;
    if (!client) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    client.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      setAuthUser(data.session?.user ?? null);
      if (data.session?.user) {
        const { data: profile } = await client
          .from('profiles')
          .select('role')
          .eq('id', data.session.user.id)
          .maybeSingle();
        if (active && profile?.role) setUserRole(profile.role as UserRole);
      }
      setAuthLoading(false);
    });

    const { data: listener } = client.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);
      setAuthUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        const { data: profile } = await client
          .from('profiles')
          .select('role')
          .eq('id', nextSession.user.id)
          .maybeSingle();
        setUserRole((profile?.role as UserRole) || 'user');
      } else {
        setUserRole('user');
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Persist workspace safely & keep public Marketplace registry synchronized
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
      syncWorkspaceToMarketplace(workspace);
    } catch {
      // Storage quota exceeded — do not crash UI
    }
  }, [workspace]);

  const appendActivity = (label: string, detail: string) => ({
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    label,
    detail,
    timestamp: todayIso(),
  });

  const startPreviewSession = useCallback(
    (fresh = false) => {
      try {
        localStorage.setItem('matifhq_preview_active', '1');
      } catch {
        // ignore
      }
      setIsPreviewSession(true);
      if (!fresh) {
        setWorkspace((prev) => (prev.brand?.brandName ? prev : DEMO_WORKSPACE));
        notify('Entered interactive demo workspace');
      }
    },
    [notify],
  );

  const resetDemoWorkspace = useCallback(() => {
    setWorkspace(DEMO_WORKSPACE);
    notify('Demo workspace restored');
  }, [notify]);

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
    notify('Workspace reset to fresh empty state', 'neutral');
  }, [notify]);

  const signOutAll = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    try {
      localStorage.removeItem('matifhq_preview_active');
    } catch {
      // ignore
    }
    setIsPreviewSession(false);
    setSession(null);
    setAuthUser(null);
    setUserRole('user');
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
    }) => {
      const name = payload.brandName.trim() || 'New Brand Studio';
      const slug = slugifyBrand(payload.slug?.trim() || name);
      setWorkspace({
        brand: {
          id: `ws_${Date.now()}`,
          ownerId: authUser?.id || 'preview_owner',
          brandName: name,
          slug,
          tagline: payload.description.trim() || 'Official digital headquarters on MatifHQ.',
          description: payload.description.trim() || 'Explore our latest work, collections, and direct ordering details.',
          email: authUser?.email || `hello@${slug}.com`,
          whatsapp: payload.whatsapp.trim() || '2348000000000',
          location: 'Lagos, Nigeria',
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
            paymentInstructions: 'Transfer directly to the bank details listed above and share your transfer reference so your receipt can be issued.',
            defaultTaxRate: 0,
            invoicePrefix: 'INV',
            receiptPrefix: 'RCT',
          },
          policies: DEMO_WORKSPACE.brand.policies,
        },
        studioProjects: [],
        collections: [],
        customers: [],
        invoices: [],
        receipts: [],
        activities: [appendActivity('Workspace created', `${name} · ${payload.mode}`)],
      });
      try {
        localStorage.setItem('matifhq_preview_active', '1');
      } catch {
        // ignore
      }
      setIsPreviewSession(true);
      notify(`${name} HQ is ready`);
    },
    [authUser, notify],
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

  return (
    <WorkspaceContext.Provider
      value={{
        isSupabaseReady: isSupabaseConfigured,
        session,
        authUser,
        userRole,
        isPreviewSession,
        authLoading,
        startPreviewSession,
        signOutAll,
        workspace,
        resetDemoWorkspace,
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
