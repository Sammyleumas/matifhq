import type { CurrencyCode, InvoiceRecord } from '../types/matif';

export const CURRENCIES: Record<
  CurrencyCode,
  { code: CurrencyCode; symbol: string; label: string; locale: string }
> = {
  NGN: { code: 'NGN', symbol: '₦', label: 'Nigerian Naira (₦)', locale: 'en-NG' },
  USD: { code: 'USD', symbol: '$', label: 'US Dollar ($)', locale: 'en-US' },
  GBP: { code: 'GBP', symbol: '£', label: 'British Pound (£)', locale: 'en-GB' },
};

export function formatMoney(amount: number, currencyCode: CurrencyCode = 'NGN'): string {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.NGN;
  const num = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return `${cur.symbol}${num.toLocaleString('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function calculateInvoiceTotals(inv: Pick<
  InvoiceRecord,
  'items' | 'discountAmount' | 'deliveryFee' | 'taxRate' | 'payments'
>) {
  const subtotal = (inv.items || []).reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0,
  );
  const discount = Math.max(0, Math.min(subtotal, Number(inv.discountAmount || 0)));
  const taxableBase = Math.max(0, subtotal - discount);
  const taxRate = Math.max(0, Number(inv.taxRate || 0));
  const taxAmount = (taxableBase * taxRate) / 100;
  const deliveryFee = Math.max(0, Number(inv.deliveryFee || 0));
  const total = taxableBase + taxAmount + deliveryFee;
  const amountPaid = (inv.payments || []).reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const balanceDue = Math.max(0, total - amountPaid);

  return { subtotal, discount, taxAmount, deliveryFee, total, amountPaid, balanceDue };
}

export function slugifyBrand(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'my-brand'
  );
}

export function getBrandInitials(name: string): string {
  const parts = (name || 'MatifHQ').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
