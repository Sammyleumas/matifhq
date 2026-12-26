export type BusinessMode = 'Product Vendor' | 'Service Provider' | 'Hybrid Brand';

export type CurrencyCode = 'NGN' | 'USD' | 'GBP';

export type PricingMode = 'fixed' | 'starting_from' | 'quote';

export type InvoiceStatus =
  | 'Draft'
  | 'Issued'
  | 'Outstanding'
  | 'Partially Paid'
  | 'Fully Paid'
  | 'Cancelled';

export type UserRole = 'user' | 'support' | 'founder_admin';

export interface BrandSettings {
  currency: CurrencyCode;
  bankName: string;
  accountNumber: string;
  accountName: string;
  paymentInstructions: string;
  defaultTaxRate: number;
  invoicePrefix: string;
  receiptPrefix: string;
}

export interface VendorPolicies {
  refundsAndReturns: string;
  cancellations: string;
  deliveryAndShipping: string;
  exchanges: string;
  bookingAndAppointments: string;
  paymentTerms: string;
  warranty: string;
}

export interface BrandProfile {
  id: string;
  ownerId: string;
  brandName: string;
  slug: string;
  tagline: string;
  description: string;
  email: string;
  whatsapp: string;
  location: string;
  mode: BusinessMode;
  logoUrl: string;
  accentColor?: string;
  isPublished: boolean;
  isSuspended?: boolean;
  invoiceSeq: number;
  receiptSeq: number;
  settings: BrandSettings;
  policies: VendorPolicies;
}

export interface StudioProject {
  id: string;
  title: string;
  category: string;
  description: string;
  startingPrice: number;
  pricingMode?: PricingMode;
  images: { id: string; url: string; caption?: string }[];
  isPublished: boolean;
  createdAt: string;
}

export interface CollectionProduct {
  id: string;
  title: string;
  category?: string;
  description: string;
  price: number;
  pricingMode?: PricingMode;
  imageUrl: string;
  inStock: boolean;
}

export interface CollectionDrop {
  id: string;
  title: string;
  description: string;
  coverImageUrl: string;
  isPublished: boolean;
  products: CollectionProduct[];
  createdAt: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  notes: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  amount: number;
  method: string;
  reference: string;
  paymentDate: string;
  notes: string;
  vendorConfirmed: boolean;
  createdAt: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  customerId?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  currency: CurrencyCode;
  items: InvoiceItem[];
  discountAmount: number;
  deliveryFee: number;
  taxRate: number;
  depositPercent?: number;
  depositAmount?: number;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  paymentInstructions: string;
  notes: string;
  bankSnapshot: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
  payments: PaymentRecord[];
  createdAt: string;
}

export interface ReceiptRecord {
  id: string;
  receiptNumber: string;
  invoiceId: string;
  invoiceNumber: string;
  paymentId: string;
  customerName: string;
  customerPhone: string;
  currency: CurrencyCode;
  amountReceived: number;
  balanceRemaining: number;
  paymentDate: string;
  method: string;
  reference: string;
  statusLabel: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  label: string;
  detail: string;
  timestamp: string;
}

export interface LegalDocument {
  slug: string;
  title: string;
  summary: string;
  version: string;
  effectiveDate: string;
  status: 'draft' | 'published';
  sections: { heading: string; body: string }[];
}

export interface SupportTicket {
  id: string;
  brandName: string;
  subject: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  resource: string;
  timestamp: string;
}

export interface WorkspaceState {
  brand: BrandProfile;
  studioProjects: StudioProject[];
  collections: CollectionDrop[];
  customers: CustomerRecord[];
  invoices: InvoiceRecord[];
  receipts: ReceiptRecord[];
  activities: ActivityItem[];
}
