import type { AuditLogEntry, BrandProfile, SupportTicket, WorkspaceState } from '../types/matif';

export const MATIF_IMAGES = {
  heroFounder: '/src/assets/images/hero_brand_founder_1798280174174.jpg',
  modeProduct: '/src/assets/images/mode_product_vendor_1798280174312.jpg',
  modeService: '/src/assets/images/mode_service_provider_1798280174921.jpg',
  modeHybrid: '/src/assets/images/mode_hybrid_brand_1798280174088.jpg',
  studioSeries: '/src/assets/images/showcase_studio_series_1798280175575.jpg',
  collectionDrop: '/src/assets/images/showcase_collection_drop_1798280176903.jpg',
};

export function createDefaultPolicies(brandName: string): BrandProfile['policies'] {
  const safeName = brandName.trim() || 'this business';
  return {
    refundsAndReturns:
      'Physical items may be inspected on delivery. Unused items in original packaging are eligible for return within 5 business days subject to applicable consumer protection laws.',
    cancellations:
      'Service bookings may be rescheduled up to 48 hours before kickoff. Work already completed is billed proportionally.',
    deliveryAndShipping:
      'Dispatch timelines are confirmed directly with the customer once payment is recorded.',
    exchanges:
      'Size or finish exchanges are supported within 5 business days while replacement stock remains available.',
    bookingAndAppointments:
      'Bookings require a confirmed scope sheet and initial deposit paid directly to the business bank account before scheduling.',
    paymentTerms: `Customers pay ${safeName} directly via bank transfer. MatifHQ records payment confirmation manually and does not hold customer funds.`,
    warranty:
      'Applicable product or service guarantees are communicated directly on each invoice or quote.',
  };
}

export const DEMO_WORKSPACE: WorkspaceState = {
  brand: {
    id: 'ws_matif_demo',
    ownerId: 'demo_owner',
    brandName: 'Matif Creative Studio',
    slug: 'matifcreative',
    tagline: 'Brand identity, digital direction, and curated goods for modern businesses.',
    description:
      'Independent creative headquarters helping founders launch sharp visual identities, organized product collections, and structured customer billing across Nigeria and abroad.',
    email: 'hello@matifhq.com',
    whatsapp: '2348000000000',
    location: 'Lagos & Ibadan, Nigeria',
    mode: 'Hybrid Brand',
    logoUrl: '',
    accentColor: '#6255CB',
    isPublished: true,
    invoiceSeq: 45,
    receiptSeq: 19,
    settings: {
      currency: 'NGN',
      bankName: 'GTBank',
      accountNumber: '0123456789',
      accountName: 'Matif Creative Studio',
      paymentInstructions:
        'Please transfer directly to the account above using the invoice number as reference, then share confirmation via WhatsApp so we can record your payment and issue a receipt.',
      defaultTaxRate: 0,
      invoicePrefix: 'INV',
      receiptPrefix: 'RCT',
    },
    policies: {
      refundsAndReturns:
        'Physical items may be inspected on delivery. Unused items in original packaging are eligible for return within 5 business days subject to applicable Nigerian consumer protection laws.',
      cancellations:
        'Service bookings may be rescheduled up to 48 hours before kickoff. Work already completed is billed proportionally.',
      deliveryAndShipping:
        'Same-day dispatch inside Lagos for orders confirmed before 12pm WAT. Nationwide courier delivery takes 2 to 5 business days.',
      exchanges:
        'Size or finish exchanges are supported within 5 business days while replacement stock remains available.',
      bookingAndAppointments:
        'Brand identity projects require a confirmed scope sheet and initial deposit paid directly to the studio bank account before scheduling.',
      paymentTerms:
        'Customers pay Matif Creative Studio directly via bank transfer. MatifHQ records payment confirmation manually and does not hold customer funds.',
      warranty:
        'Studio hardware and leather accessories include a 6-month craftsmanship inspection guarantee.',
    },
  },
  studioProjects: [
    {
      id: 'proj_1',
      title: 'Kúsi Fintech Visual Identity',
      category: 'Brand Design',
      description:
        'End-to-end visual identity suite including logo geometry, warm ivory & deep navy colour architecture, stationery blanks, embossed packaging sleeve, and launch kit.',
      startingPrice: 380000,
      isPublished: true,
      createdAt: '2026-12-18',
      images: [
        {
          id: 'img_1',
          url: MATIF_IMAGES.studioSeries,
          caption: 'Stationery, cotton business cards, and embossed packaging sleeve.',
        },
        {
          id: 'img_2',
          url: MATIF_IMAGES.modeService,
          caption: 'Identity guidelines and colour swatch review in studio.',
        },
        {
          id: 'img_3',
          url: MATIF_IMAGES.heroFounder,
          caption: 'Final art direction handoff session.',
        },
      ],
    },
    {
      id: 'proj_2',
      title: 'Oluwa Showroom Direction',
      category: 'Spatial & Retail',
      description:
        'Retail environment direction combining architectural steel garment rails, matte ceramics, consultation tables, and framed brand artwork.',
      startingPrice: 520000,
      isPublished: true,
      createdAt: '2026-12-09',
      images: [
        {
          id: 'img_4',
          url: MATIF_IMAGES.modeHybrid,
          caption: 'Full retail floor and studio consultation suite.',
        },
        {
          id: 'img_5',
          url: MATIF_IMAGES.modeProduct,
          caption: 'Packaging hierarchy and tactile retail materials.',
        },
      ],
    },
  ],
  collections: [
    {
      id: 'col_1',
      title: 'December Studio Drop',
      description: 'Limited-run timepieces, structured leather goods, and matte packaging editions.',
      coverImageUrl: MATIF_IMAGES.collectionDrop,
      isPublished: true,
      createdAt: '2026-12-20',
      products: [
        {
          id: 'prod_1',
          title: 'Minimalist Steel Wristwatch',
          description: 'Brushed steel case with dark leather strap and matte presentation box.',
          price: 85000,
          imageUrl: MATIF_IMAGES.collectionDrop,
          inStock: true,
        },
        {
          id: 'prod_2',
          title: 'Structured Noir Leather Tote',
          description: 'Full-grain matte black tote tailored for studio days and travel.',
          price: 120000,
          imageUrl: MATIF_IMAGES.modeProduct,
          inStock: true,
        },
        {
          id: 'prod_3',
          title: 'Monogram Packaging Set',
          description: 'Drawer-style warm ivory and charcoal gift boxes for boutique orders.',
          price: 28000,
          imageUrl: MATIF_IMAGES.studioSeries,
          inStock: true,
        },
      ],
    },
  ],
  customers: [
    {
      id: 'cust_1',
      name: 'Amina Bello Ventures',
      email: 'amina@belloventures.ng',
      phone: '2348012345678',
      whatsapp: '2348012345678',
      address: 'Victoria Island, Lagos',
      notes: 'Retainer brand identity client.',
      createdAt: '2026-11-12',
    },
    {
      id: 'cust_2',
      name: 'Tunde Apparel Lagos',
      email: 'orders@tundeapparel.ng',
      phone: '2348098765432',
      whatsapp: '2348098765432',
      address: 'Lekki Phase 1, Lagos',
      notes: 'Prefers WhatsApp invoice links.',
      createdAt: '2026-12-03',
    },
    {
      id: 'cust_3',
      name: 'Chidi Interiors',
      email: 'chidi@chidiinteriors.com',
      phone: '2348033344455',
      whatsapp: '2348033344455',
      address: 'Bodija, Ibadan',
      notes: 'Requested partial payment milestone billing.',
      createdAt: '2026-12-15',
    },
  ],
  invoices: [
    {
      id: 'inv_42',
      invoiceNumber: 'INV-0042',
      customerId: 'cust_1',
      customerName: 'Amina Bello Ventures',
      customerEmail: 'amina@belloventures.ng',
      customerPhone: '2348012345678',
      currency: 'NGN',
      items: [
        {
          id: 'li_1',
          description: 'Kúsi Fintech Visual Identity Suite',
          quantity: 1,
          unitPrice: 380000,
        },
      ],
      discountAmount: 0,
      deliveryFee: 0,
      taxRate: 0,
      issueDate: '2026-12-19',
      dueDate: '2026-12-26',
      status: 'Fully Paid',
      paymentInstructions:
        'Pay directly to the studio bank account. Share your confirmation via WhatsApp.',
      notes: 'Thank you for choosing Matif Creative Studio.',
      bankSnapshot: {
        bankName: 'GTBank',
        accountNumber: '0123456789',
        accountName: 'Matif Creative Studio',
      },
      payments: [
        {
          id: 'pay_1',
          invoiceId: 'inv_42',
          amount: 380000,
          method: 'Bank Transfer',
          reference: 'GTB-88412093',
          paymentDate: '2026-12-20',
          notes: 'Full balance received directly in GTBank account.',
          vendorConfirmed: true,
          createdAt: '2026-12-20T10:15:00Z',
        },
      ],
      createdAt: '2026-12-19T09:00:00Z',
    },
    {
      id: 'inv_43',
      invoiceNumber: 'INV-0043',
      customerId: 'cust_3',
      customerName: 'Chidi Interiors',
      customerEmail: 'chidi@chidiinteriors.com',
      customerPhone: '2348033344455',
      currency: 'NGN',
      items: [
        {
          id: 'li_2',
          description: 'Oluwa Showroom Direction & Guidelines',
          quantity: 1,
          unitPrice: 520000,
        },
      ],
      discountAmount: 20000,
      deliveryFee: 0,
      taxRate: 0,
      issueDate: '2026-12-21',
      dueDate: '2027-01-04',
      status: 'Partially Paid',
      paymentInstructions: '50% kickoff deposit recorded; remaining balance due upon delivery.',
      notes: 'Milestone billing agreed on kickoff call.',
      bankSnapshot: {
        bankName: 'GTBank',
        accountNumber: '0123456789',
        accountName: 'Matif Creative Studio',
      },
      payments: [
        {
          id: 'pay_2',
          invoiceId: 'inv_43',
          amount: 250000,
          method: 'Bank Transfer',
          reference: 'ZEN-22914011',
          paymentDate: '2026-12-22',
          notes: 'Initial 50% project deposit confirmed.',
          vendorConfirmed: true,
          createdAt: '2026-12-22T14:20:00Z',
        },
      ],
      createdAt: '2026-12-21T11:30:00Z',
    },
    {
      id: 'inv_44',
      invoiceNumber: 'INV-0044',
      customerId: 'cust_2',
      customerName: 'Tunde Apparel Lagos',
      customerEmail: 'orders@tundeapparel.ng',
      customerPhone: '2348098765432',
      currency: 'NGN',
      items: [
        {
          id: 'li_3',
          description: 'Minimalist Steel Wristwatch',
          quantity: 1,
          unitPrice: 85000,
        },
        {
          id: 'li_4',
          description: 'Monogram Packaging Set',
          quantity: 2,
          unitPrice: 28000,
        },
      ],
      discountAmount: 0,
      deliveryFee: 5000,
      taxRate: 0,
      issueDate: '2026-12-24',
      dueDate: '2026-12-30',
      status: 'Outstanding',
      paymentInstructions: 'Direct transfer before same-day Lagos dispatch.',
      notes: 'Includes gift wrap sleeves.',
      bankSnapshot: {
        bankName: 'GTBank',
        accountNumber: '0123456789',
        accountName: 'Matif Creative Studio',
      },
      payments: [],
      createdAt: '2026-12-24T15:40:00Z',
    },
  ],
  receipts: [
    {
      id: 'rct_17',
      receiptNumber: 'RCT-0017',
      invoiceId: 'inv_42',
      invoiceNumber: 'INV-0042',
      paymentId: 'pay_1',
      customerName: 'Amina Bello Ventures',
      customerPhone: '2348012345678',
      currency: 'NGN',
      amountReceived: 380000,
      balanceRemaining: 0,
      paymentDate: '2026-12-20',
      method: 'Bank Transfer',
      reference: 'GTB-88412093',
      statusLabel: 'Vendor Confirmed · Full Settlement',
      createdAt: '2026-12-20T10:16:00Z',
    },
    {
      id: 'rct_18',
      receiptNumber: 'RCT-0018',
      invoiceId: 'inv_43',
      invoiceNumber: 'INV-0043',
      paymentId: 'pay_2',
      customerName: 'Chidi Interiors',
      customerPhone: '2348033344455',
      currency: 'NGN',
      amountReceived: 250000,
      balanceRemaining: 250000,
      paymentDate: '2026-12-22',
      method: 'Bank Transfer',
      reference: 'ZEN-22914011',
      statusLabel: 'Vendor Confirmed · Partial Deposit',
      createdAt: '2026-12-22T14:22:00Z',
    },
  ],
  activities: [
    {
      id: 'act_1',
      label: 'Issued invoice INV-0044',
      detail: 'Tunde Apparel Lagos · ₦146,000',
      timestamp: '2026-12-24',
    },
    {
      id: 'act_2',
      label: 'Recorded deposit on INV-0043',
      detail: 'Chidi Interiors · RCT-0018 issued',
      timestamp: '2026-12-22',
    },
    {
      id: 'act_3',
      label: 'Published December Studio Drop',
      detail: '3 products visible on public storefront',
      timestamp: '2026-12-20',
    },
    {
      id: 'act_4',
      label: 'Marked INV-0042 fully paid',
      detail: 'Amina Bello Ventures · ₦380,000 confirmed',
      timestamp: '2026-12-20',
    },
  ],
};

export const DEMO_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'tkt_101',
    brandName: 'Zuri Atelier',
    subject: 'Custom slug availability review',
    status: 'open',
    createdAt: '2026-12-25',
  },
  {
    id: 'tkt_102',
    brandName: 'Kolawole Photography',
    subject: 'WhatsApp receipt link formatting question',
    status: 'in_progress',
    createdAt: '2026-12-23',
  },
];

export const DEMO_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log_1',
    actor: 'System Policy Engine',
    action: 'Legal draft initialized (v1.0)',
    resource: 'legal_documents',
    timestamp: '2026-12-20 09:00 WAT',
  },
  {
    id: 'log_2',
    actor: 'RBAC Guard',
    action: 'Removed legacy client-side PIN gate',
    resource: 'founder_portal',
    timestamp: '2026-12-26 02:15 WAT',
  },
];
