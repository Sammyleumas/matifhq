import type { LegalDocument } from '../types/matif';

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: 'terms-of-service',
    title: 'Terms of Service',
    summary: 'Governs use of MatifHQ, a product of Matif Creative Studio, including accounts, storefronts, and non-custodial invoicing.',
    version: '1.0 Draft',
    effectiveDate: '2026-12-26',
    status: 'draft',
    sections: [
      {
        heading: '1. Platform Operator',
        body: 'MatifHQ is operated by Matif Creative Studio. These Terms outline the rules for using MatifHQ to showcase products or services, publish public storefronts, and generate invoices and receipts.',
      },
      {
        heading: '2. Non-Custodial Payment Structure',
        body: 'MatifHQ is not a payment gateway, bank, escrow provider, or financial custodian at launch. Customers pay vendors directly using the vendor’s listed bank details. When a vendor records a payment or issues a receipt, that represents the vendor’s confirmation rather than automated bank verification by MatifHQ.',
      },
      {
        heading: '3. Vendor Responsibilities',
        body: 'Vendors remain responsible for accurate pricing, lawful goods and services, honoring mandatory consumer protection duties under applicable laws such as the Federal Competition and Consumer Protection Act 2018 (FCCPA), and maintaining clear return, delivery, and cancellation policies.',
      },
    ],
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    summary: 'Explains how personal data is collected, used, secured, and managed in alignment with the Nigeria Data Protection Act 2023 (NDPA).',
    version: '1.0 Draft',
    effectiveDate: '2026-12-26',
    status: 'draft',
    sections: [
      {
        heading: '1. Data We Process',
        body: 'When you create an account or operate a storefront on MatifHQ, we may process account identity details (such as name and email via Google OAuth), business profile fields, uploaded media, customer contact records entered by the vendor, and invoice/payment records.',
      },
      {
        heading: '2. Regulatory Context',
        body: 'MatifHQ is initially designed for Nigeria and structured to support compliance principles under the Nigeria Data Protection Act 2023 (NDPA) and Nigeria Data Protection Commission (NDPC) guidance, including purpose limitation, data minimization, and security safeguards. Specific registration or filing duties should be verified with qualified legal counsel.',
      },
      {
        heading: '3. Your Data Rights',
        body: 'Users may request access, correction, portability, restriction, or erasure of their personal data via the Privacy Request workflow or by contacting hello@matifhq.com.',
      },
    ],
  },
  {
    slug: 'cookie-policy',
    title: 'Cookie Policy',
    summary: 'Covers essential browser storage and cookies used for session continuity and preferences.',
    version: '1.0 Draft',
    effectiveDate: '2026-12-26',
    status: 'draft',
    sections: [
      {
        heading: '1. Essential Storage',
        body: 'MatifHQ uses essential cookies and local browser storage strictly to maintain authentication sessions, workspace preferences, and preview state.',
      },
      {
        heading: '2. Managing Preferences',
        body: 'You may clear or block cookies in your browser settings. Blocking essential authentication storage may prevent sign-in sessions from persisting.',
      },
    ],
  },
  {
    slug: 'acceptable-use-policy',
    title: 'Acceptable Use Policy',
    summary: 'Defines prohibited content, fraudulent billing, and abusive behavior on MatifHQ storefronts.',
    version: '1.0 Draft',
    effectiveDate: '2026-12-26',
    status: 'draft',
    sections: [
      {
        heading: '1. Prohibited Conduct',
        body: 'Users may not publish unlawful goods, deceptive invoices, fabricated payment receipts, impersonate another business or bank, distribute malware, or use MatifHQ to harass or defraud customers.',
      },
    ],
  },
  {
    slug: 'data-protection-policy',
    title: 'Data Protection Policy',
    summary: 'Technical and organizational measures protecting vendor workspaces and customer records.',
    version: '1.0 Draft',
    effectiveDate: '2026-12-26',
    status: 'draft',
    sections: [
      {
        heading: '1. Access Control & Isolation',
        body: 'MatifHQ enforces role-based access control and PostgreSQL Row Level Security (RLS) so each vendor can only read and modify records belonging to their authorized brand workspace.',
      },
      {
        heading: '2. Security Hygiene',
        body: 'Privileged service-role credentials are never exposed to client browsers. Administrative views require verified server-enforced roles rather than client-side passcodes.',
      },
    ],
  },
  {
    slug: 'intellectual-property-policy',
    title: 'Intellectual Property Policy',
    summary: 'Clarifies ownership of MatifHQ platform assets and vendor-uploaded Studio Series and product imagery.',
    version: '1.0 Draft',
    effectiveDate: '2026-12-26',
    status: 'draft',
    sections: [
      {
        heading: '1. Vendor Content Ownership',
        body: 'You retain ownership of the brand logos, portfolio photography, product images, and copy you upload. You grant MatifHQ a limited license to host and display that content as needed to operate your storefront and invoices.',
      },
      {
        heading: '2. MatifHQ Assets',
        body: 'The MatifHQ name, interface system, and original Matif Creative Studio branding remain the intellectual property of Matif Creative Studio.',
      },
    ],
  },
  {
    slug: 'account-suspension-policy',
    title: 'Account Suspension and Termination Policy',
    summary: 'Circumstances under which accounts or public storefronts may be suspended or closed.',
    version: '1.0 Draft',
    effectiveDate: '2026-12-26',
    status: 'draft',
    sections: [
      {
        heading: '1. Grounds for Review',
        body: 'Matif Creative Studio may temporarily suspend a storefront or account if credible reports indicate fraud, impersonation, illegal listings, repeated policy violations, or security compromise.',
      },
    ],
  },
  {
    slug: 'copyright-takedown-policy',
    title: 'Copyright and Takedown Policy',
    summary: 'Process for reporting unauthorized use of copyrighted works on a MatifHQ storefront.',
    version: '1.0 Draft',
    effectiveDate: '2026-12-26',
    status: 'draft',
    sections: [
      {
        heading: '1. Submitting a Notice',
        body: 'Rights holders may submit written takedown requests identifying the work, the storefront URL, and proof of ownership or authorization to hello@matifhq.com.',
      },
    ],
  },
  {
    slug: 'service-availability-policy',
    title: 'Service Availability Policy',
    summary: 'Sets expectations around uptime, maintenance windows, and third-party infrastructure.',
    version: '1.0 Draft',
    effectiveDate: '2026-12-26',
    status: 'draft',
    sections: [
      {
        heading: '1. Availability & Backups',
        body: 'MatifHQ aims for reliable access across mobile and desktop devices. Scheduled updates and external hosting or Supabase maintenance may occasionally affect availability.',
      },
    ],
  },
  {
    slug: 'support-and-complaints-policy',
    title: 'Support and Complaints Policy',
    summary: 'Explains how to contact Matif Creative Studio regarding technical issues or disputes.',
    version: '1.0 Draft',
    effectiveDate: '2026-12-26',
    status: 'draft',
    sections: [
      {
        heading: '1. Contact Channels',
        body: 'Support requests and platform complaints can be directed to hello@matifhq.com (Monday to Saturday, 9am to 6pm WAT). Product delivery or refund disputes between customers and vendors should first be raised directly with the vendor.',
      },
    ],
  },
];

export const VENDOR_POLICY_FIELDS = [
  { key: 'refundsAndReturns', label: 'Refunds and Returns' },
  { key: 'cancellations', label: 'Cancellations' },
  { key: 'deliveryAndShipping', label: 'Delivery and Shipping' },
  { key: 'exchanges', label: 'Exchanges' },
  { key: 'bookingAndAppointments', label: 'Service Booking and Appointments' },
  { key: 'paymentTerms', label: 'Payment Terms' },
  { key: 'warranty', label: 'Warranty' },
] as const;
