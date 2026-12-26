import type { BrandProfile, InvoiceRecord, ReceiptRecord } from '../types/matif';
import { calculateInvoiceTotals, formatMoney } from './currency';

function cleanPhone(raw: string): string {
  return (raw || '').replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = cleanPhone(phone);
  const encoded = encodeURIComponent(message);
  return digits ? `https://wa.me/${digits}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function getPublicStorefrontUrl(slug: string): string {
  if (typeof window === 'undefined') return `https://matifhq.com/${slug}`;
  return `${window.location.origin}/${slug}`;
}

export function shareStorefrontMessage(brand: BrandProfile): string {
  return `Hello, explore ${brand.brandName}'s official storefront on MatifHQ: ${getPublicStorefrontUrl(brand.slug)}`;
}

export function shareOrderMessage(
  brand: BrandProfile,
  itemTitle: string,
  price?: number,
): string {
  const priceLine =
    typeof price === 'number' && price > 0
      ? ` (listed at ${formatMoney(price, brand.settings.currency)})`
      : '';
  return `Hello ${brand.brandName}, I viewed "${itemTitle}"${priceLine} on your MatifHQ storefront and would like to order or confirm availability.`;
}

export function shareInvoiceMessage(brand: BrandProfile, invoice: InvoiceRecord): string {
  const { total, amountPaid, balanceDue } = calculateInvoiceTotals(invoice);
  const cur = invoice.currency || brand.settings.currency;
  const lines = [
    `Hello ${invoice.customerName},`,
    ``,
    `Here is your invoice ${invoice.invoiceNumber} from ${brand.brandName}.`,
    `Total: ${formatMoney(total, cur)}`,
  ];
  if (amountPaid > 0) {
    lines.push(`Recorded paid: ${formatMoney(amountPaid, cur)}`);
    lines.push(`Balance due: ${formatMoney(balanceDue, cur)}`);
  }
  lines.push(`Due date: ${invoice.dueDate}`);
  lines.push(``);
  lines.push(
    `Direct payment details: ${invoice.bankSnapshot.bankName} · ${invoice.bankSnapshot.accountNumber} (${invoice.bankSnapshot.accountName})`,
  );
  lines.push(``);
  lines.push(`Please pay directly to the vendor account above and share confirmation so a receipt can be issued.`);
  return lines.join('\n');
}

export function shareReceiptMessage(brand: BrandProfile, receipt: ReceiptRecord): string {
  const lines = [
    `Hello ${receipt.customerName},`,
    ``,
    `Thank you for your payment to ${brand.brandName}. Here is your receipt (${receipt.receiptNumber}) referencing invoice ${receipt.invoiceNumber}.`,
    `Amount received: ${formatMoney(receipt.amountReceived, receipt.currency)}`,
  ];
  if (receipt.balanceRemaining > 0) {
    lines.push(`Remaining balance: ${formatMoney(receipt.balanceRemaining, receipt.currency)}`);
  }
  lines.push(`Payment date: ${receipt.paymentDate}`);
  lines.push(`Confirmation: Vendor recorded`);
  return lines.join('\n');
}
