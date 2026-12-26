import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Plus,
  Trash2,
  Download,
  Share2,
  FileDown,
  Loader2,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import type {
  BrandProfile,
  CollectionDrop,
  CustomerRecord,
  InvoiceRecord,
  ReceiptRecord,
  StudioProject,
} from '../../types/matif';
import { calculateInvoiceTotals, formatMoney } from '../../lib/currency';
import {
  downloadDataUrlAsPdf,
  renderInvoiceToPng,
  renderReceiptToPng,
} from '../../lib/receiptCanvas';
import {
  buildWhatsAppUrl,
  shareInvoiceMessage,
  shareReceiptMessage,
} from '../../lib/whatsapp';
import { getBusinessTerminology } from '../../lib/terminology';

export function CreateInvoiceModal({
  brand,
  customers,
  studioProjects = [],
  collections = [],
  prefill,
  onClose,
  onCreate,
}: {
  brand: BrandProfile;
  customers: CustomerRecord[];
  studioProjects?: StudioProject[];
  collections?: CollectionDrop[];
  prefill?: { description: string; unitPrice: number };
  onClose: () => void;
  onCreate: (draft: {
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
  }) => InvoiceRecord;
}) {
  const defaultDue = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const terms = getBusinessTerminology(brand.mode);

  const catalogOptions = useMemo(() => {
    const out: { label: string; price: number }[] = [];
    studioProjects.forEach((p) => {
      out.push({ label: p.title, price: p.startingPrice || 0 });
    });
    collections.forEach((c) => {
      c.products.forEach((prod) => {
        out.push({ label: prod.title, price: prod.price || 0 });
      });
    });
    return out;
  }, [studioProjects, collections]);

  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [items, setItems] = useState([
    {
      description: prefill?.description || '',
      quantity: 1,
      unitPrice: prefill?.unitPrice ?? 0,
    },
  ]);
  const [enableDiscount, setEnableDiscount] = useState(false);
  const [discountAmount, setDiscountAmount] = useState('0');
  const [enableDelivery, setEnableDelivery] = useState(false);
  const [deliveryFee, setDeliveryFee] = useState('0');
  const [taxRate, setTaxRate] = useState(String(brand.settings.defaultTaxRate || 0));
  const [enableDeposit, setEnableDeposit] = useState(false);
  const [depositPercent, setDepositPercent] = useState('50');
  const [dueDate, setDueDate] = useState(defaultDue);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleSelectCustomer = (id: string) => {
    setCustomerId(id);
    const match = customers.find((c) => c.id === id);
    if (match) {
      setCustomerName(match.name);
      setCustomerEmail(match.email);
      setCustomerPhone(match.whatsapp || match.phone);
    }
  };

  const handleAddFromCatalog = (val: string) => {
    if (!val) return;
    const match = catalogOptions.find((o) => o.label === val);
    if (!match) return;
    setItems((prev) => {
      const onlyEmpty = prev.length === 1 && !prev[0].description.trim();
      if (onlyEmpty) return [{ description: match.label, quantity: 1, unitPrice: match.price }];
      return [...prev, { description: match.label, quantity: 1, unitPrice: match.price }];
    });
  };

  const totals = calculateInvoiceTotals({
    items: items.map((it, i) => ({ id: String(i), ...it })),
    discountAmount: enableDiscount ? Number(discountAmount) || 0 : 0,
    deliveryFee: enableDelivery ? Number(deliveryFee) || 0 : 0,
    taxRate: Number(taxRate) || 0,
    payments: [],
  });

  const activeDepositPct = enableDeposit ? Math.min(99, Math.max(1, Number(depositPercent) || 0)) : 0;
  const depositDueNow = activeDepositPct > 0 ? Math.round((totals.total * activeDepositPct) / 100) : 0;
  const balanceRemaining = Math.max(0, totals.total - depositDueNow);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError('Customer name is required.');
      return;
    }
    const cleanItems = items.filter((it) => it.description.trim());
    if (cleanItems.length === 0) {
      setError('Add at least one line item.');
      return;
    }
    onCreate({
      customerId: customerId || undefined,
      customerName,
      customerEmail,
      customerPhone,
      items: cleanItems,
      discountAmount: enableDiscount ? Number(discountAmount) || 0 : 0,
      deliveryFee: enableDelivery ? Number(deliveryFee) || 0 : 0,
      taxRate: Number(taxRate) || 0,
      depositPercent: activeDepositPct > 0 ? activeDepositPct : undefined,
      dueDate,
      notes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-surface rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 sm:p-7 space-y-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-ink">Create {terms.invoiceLabel}</h3>
            <p className="text-xs text-ink/55 mt-0.5">
              Direct bank transfer details ({brand.settings.bankName || 'configure in Settings'}).
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-ink/60 hover:text-ink" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}

        <div className="grid sm:grid-cols-2 gap-3">
          {customers.length > 0 && (
            <div>
              <label htmlFor="inv-cust-pick" className="block text-xs font-medium text-ink/65 mb-1.5">
                Pick existing customer
              </label>
              <select
                id="inv-cust-pick"
                value={customerId}
                onChange={(e) => handleSelectCustomer(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
              >
                <option value="">Manual entry</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {catalogOptions.length > 0 && (
            <div>
              <label htmlFor="inv-cat-pick" className="block text-xs font-medium text-ink/65 mb-1.5">
                Quick-add from {terms.showcaseTitle}
              </label>
              <select
                id="inv-cat-pick"
                defaultValue=""
                onChange={(e) => {
                  handleAddFromCatalog(e.target.value);
                  e.target.value = '';
                }}
                className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
              >
                <option value="">Select {terms.itemSingular.toLowerCase()}…</option>
                {catalogOptions.map((o) => (
                  <option key={o.label} value={o.label}>
                    {o.label} ({formatMoney(o.price, brand.settings.currency)})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Customer name"
            className="px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink focus:outline-none"
          />
          <input
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="WhatsApp (23480...)"
            className="px-3.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink focus:outline-none"
          />
          <input
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="Email (optional)"
            className="px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink focus:outline-none"
          />
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-ink/70">Line items</p>
            <button
              type="button"
              onClick={() => setItems((prev) => [...prev, { description: '', quantity: 1, unitPrice: 0 }])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-ink"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add custom item</span>
            </button>
          </div>

          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <input
                value={item.description}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, description: e.target.value } : row)),
                  )
                }
                placeholder="Item or service description"
                className="col-span-6 px-3 py-2.5 rounded-lg bg-canvas text-sm text-ink"
              />
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, quantity: Number(e.target.value) } : row)),
                  )
                }
                aria-label="Quantity"
                className="col-span-2 px-2.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink"
              />
              <input
                type="number"
                min="0"
                value={item.unitPrice}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, unitPrice: Number(e.target.value) } : row)),
                  )
                }
                aria-label="Unit price"
                className="col-span-3 px-2.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink"
              />
              <button
                type="button"
                disabled={items.length === 1}
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                className="col-span-1 flex justify-center text-ink/45 hover:text-danger disabled:opacity-25"
                aria-label="Remove line item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Smart Toggles */}
        <div className="flex flex-wrap gap-3 text-xs">
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-canvas cursor-pointer">
            <input
              type="checkbox"
              checked={enableDiscount}
              onChange={(e) => setEnableDiscount(e.target.checked)}
              className="accent-[#6255CB]"
            />
            <span>Add Discount</span>
          </label>
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-canvas cursor-pointer">
            <input
              type="checkbox"
              checked={enableDelivery}
              onChange={(e) => setEnableDelivery(e.target.checked)}
              className="accent-[#6255CB]"
            />
            <span>Add Delivery / Shipping Fee</span>
          </label>
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-canvas cursor-pointer">
            <input
              type="checkbox"
              checked={enableDeposit}
              onChange={(e) => setEnableDeposit(e.target.checked)}
              className="accent-[#6255CB]"
            />
            <span>Require Deposit / Part-Payment</span>
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {enableDiscount && (
            <div>
              <label className="block text-[11px] text-ink/55 mb-1">Discount ({brand.settings.currency})</label>
              <input
                type="number"
                min="0"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-canvas text-sm font-mono text-ink"
              />
            </div>
          )}
          {enableDelivery && (
            <div>
              <label className="block text-[11px] text-ink/55 mb-1">Delivery fee</label>
              <input
                type="number"
                min="0"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-canvas text-sm font-mono text-ink"
              />
            </div>
          )}
          {enableDeposit && (
            <div>
              <label className="block text-[11px] text-ink/55 mb-1">Deposit %</label>
              <select
                value={depositPercent}
                onChange={(e) => setDepositPercent(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-canvas text-sm font-mono text-ink"
              >
                <option value="30">30%</option>
                <option value="50">50%</option>
                <option value="60">60%</option>
                <option value="70">70%</option>
              </select>
            </div>
          )}
          <div>
            <label className="block text-[11px] text-ink/55 mb-1">Tax %</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-canvas text-sm font-mono text-ink"
            />
          </div>
          <div>
            <label className="block text-[11px] text-ink/55 mb-1">Due date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-canvas text-sm font-mono text-ink"
            />
          </div>
        </div>

        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional invoice notes"
          className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
        />

        <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-xs text-ink/55">Calculated total</p>
            <p className="font-mono text-2xl font-bold text-ink tabular-nums">
              {formatMoney(totals.total, brand.settings.currency)}
            </p>
            {enableDeposit && activeDepositPct > 0 && (
              <p className="text-xs font-mono text-pending">
                Deposit now: {formatMoney(depositDueNow, brand.settings.currency)} · Balance:{' '}
                {formatMoney(balanceRemaining, brand.settings.currency)}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold"
          >
            Issue {terms.invoiceShort}
          </button>
        </div>
      </form>
    </div>
  );
}

export function RecordPaymentModal({
  invoice,
  onClose,
  onRecord,
}: {
  invoice: InvoiceRecord;
  onClose: () => void;
  onRecord: (payload: {
    amount: number;
    method: string;
    reference: string;
    paymentDate: string;
    notes: string;
  }) => void;
}) {
  const { balanceDue } = calculateInvoiceTotals(invoice);
  const [amount, setAmount] = useState(String(balanceDue));
  const [method, setMethod] = useState('Bank Transfer');
  const [reference, setReference] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount || 0);
    if (numeric <= 0) return;
    onRecord({ amount: numeric, method, reference, paymentDate, notes });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-surface rounded-2xl w-full max-w-md p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-ink">Record Payment</h3>
            <p className="text-xs text-ink/55 mt-0.5">
              {invoice.invoiceNumber} · Balance due {formatMoney(balanceDue, invoice.currency)}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 text-ink/60 hover:text-ink">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-ink/62 bg-canvas rounded-lg p-3 leading-relaxed">
          Confirming this payment records that you received the funds directly. It does not perform automated bank verification via MatifHQ.
        </p>

        <div>
          <label className="block text-xs text-ink/65 mb-1">Amount received ({invoice.currency})</label>
          <input
            type="number"
            min="1"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-ink/65 mb-1">Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-canvas text-sm text-ink"
            >
              <option>Bank Transfer</option>
              <option>POS / Card (Vendor)</option>
              <option>Cash</option>
              <option>International Wire</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-ink/65 mb-1">Payment date</label>
            <input
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink"
            />
          </div>
        </div>

        <input
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="Bank transfer reference (optional)"
          className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink"
        />

        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Confirmation notes (optional)"
          className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink"
        />

        <button
          type="submit"
          className="w-full py-3 rounded-lg bg-[#2FB380] hover:bg-[#38c48d] text-[#151827] text-sm font-bold"
        >
          Confirm Payment & Issue Receipt
        </button>
      </form>
    </div>
  );
}

export function DocumentExportModal({
  brand,
  invoice,
  receipt,
  onClose,
  onNotify,
}: {
  brand: BrandProfile;
  invoice?: InvoiceRecord | null;
  receipt?: ReceiptRecord | null;
  onClose: () => void;
  onNotify?: (msg: string, tone?: 'neutral' | 'success' | 'warning') => void;
}) {
  const [pngUrl, setPngUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<'png' | 'pdf' | 'whatsapp' | null>(null);
  const [copiedAcct, setCopiedAcct] = useState(false);
  const [statusBanner, setStatusBanner] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const run = async () => {
      const url = receipt
        ? await renderReceiptToPng(receipt, brand)
        : invoice
          ? await renderInvoiceToPng(invoice, brand)
          : '';
      if (active) {
        setPngUrl(url);
        setLoading(false);
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [brand, invoice, receipt]);

  const docType = receipt ? 'Receipt' : 'Invoice';
  const docNum = (receipt?.receiptNumber || invoice?.invoiceNumber || '0000').replace(
    /[^a-zA-Z0-9-_]/g,
    '_',
  );
  const title = `${docType} ${receipt?.receiptNumber || invoice?.invoiceNumber || ''}`;
  const pngName = `MatifHQ-${docType}-${docNum}.png`;
  const pdfName = `MatifHQ-${docType}-${docNum}.pdf`;

  const triggerPngDownload = () => {
    if (!pngUrl) return;
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = pngName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDownloadPng = async () => {
    if (!pngUrl) return;
    setBusyAction('png');
    setStatusBanner('Preparing your branded image... Downloading started.');
    await new Promise((r) => setTimeout(r, 150));
    triggerPngDownload();
    setStatusBanner(
      'File generated! Tap Save or long-press the image above on mobile to save to your Phone Gallery.',
    );
    onNotify?.('Downloaded PNG successfully! Check your Downloads/Gallery.', 'success');
    setBusyAction(null);
  };

  const handleDownloadPdf = async () => {
    if (!pngUrl) return;
    setBusyAction('pdf');
    setStatusBanner('Generating A4 PDF document...');
    await new Promise((r) => setTimeout(r, 150));
    try {
      downloadDataUrlAsPdf(pngUrl, pdfName);
      setStatusBanner('PDF downloaded successfully! Check your Downloads folder.');
      onNotify?.('PDF downloaded successfully!', 'success');
    } catch {
      setStatusBanner('Could not export PDF in this browser. Try Download PNG instead.');
      onNotify?.('PDF export failed; try Download PNG.', 'warning');
    }
    setBusyAction(null);
  };

  const handleWhatsAppShare = async () => {
    const phone = receipt?.customerPhone || invoice?.customerPhone || '';
    const msg = receipt
      ? shareReceiptMessage(brand, receipt)
      : invoice
        ? shareInvoiceMessage(brand, invoice)
        : '';

    setBusyAction('whatsapp');
    setStatusBanner('Preparing image for WhatsApp...');
    try {
      if (pngUrl) {
        const res = await fetch(pngUrl);
        const blob = await res.blob();
        const file = new File([blob], pngName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `${docType} from ${brand.brandName}`,
            text: msg,
          });
          setBusyAction(null);
          return;
        }
      }
    } catch {
      // Fallback below
    }
    triggerPngDownload();
    setStatusBanner('Invoice image saved to your device! Attach it directly in WhatsApp chat.');
    onNotify?.('Image saved! Attach it in WhatsApp.', 'success');
    setBusyAction(null);
  };

  const handleCopyAccount = async () => {
    const acct = invoice?.bankSnapshot.accountNumber || brand.settings.accountNumber;
    if (!acct) return;
    try {
      await navigator.clipboard.writeText(acct);
    } catch {
      // ignore clipboard restrictions
    }
    setCopiedAcct(true);
    onNotify?.('Account number copied!', 'success');
    window.setTimeout(() => setCopiedAcct(false), 2000);
  };

  const waUrl = buildWhatsAppUrl(
    receipt?.customerPhone || invoice?.customerPhone || '',
    receipt
      ? shareReceiptMessage(brand, receipt)
      : invoice
        ? shareInvoiceMessage(brand, invoice)
        : '',
  );

  return (
    <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface rounded-2xl w-full max-w-md max-h-[92vh] overflow-y-auto p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-ink">{title}</h3>
          <button type="button" onClick={onClose} className="p-2 text-ink/60 hover:text-ink" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl overflow-hidden bg-canvas min-h-[280px] flex items-center justify-center">
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-ink/55 py-12">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Rendering crisp 1080px document…</span>
            </div>
          ) : (
            <img src={pngUrl} alt={title} className="w-full h-auto block" />
          )}
        </div>

        {statusBanner && (
          <p className="text-xs text-paid bg-paid/10 rounded-lg px-3 py-2 leading-relaxed">
            {statusBanner}
          </p>
        )}

        {invoice && (invoice.bankSnapshot.accountNumber || brand.settings.accountNumber) && (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-canvas px-3.5 py-2.5">
            <div className="min-w-0 text-xs">
              <p className="text-ink/50">{invoice.bankSnapshot.bankName || brand.settings.bankName}</p>
              <p className="font-mono font-bold text-ink truncate">
                {invoice.bankSnapshot.accountNumber || brand.settings.accountNumber}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyAccount}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-elevated text-xs font-semibold text-ink shrink-0"
            >
              {copiedAcct ? <Check className="w-3.5 h-3.5 text-paid" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAcct ? 'Copied' : 'Copy Account Number'}</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={loading || busyAction !== null}
            onClick={handleDownloadPng}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-violet hover:bg-violet-hover text-on-violet font-semibold text-xs disabled:opacity-50"
          >
            {busyAction === 'png' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{busyAction === 'png' ? 'Generating…' : 'Download PNG'}</span>
          </button>

          <button
            type="button"
            disabled={loading || busyAction !== null}
            onClick={handleDownloadPdf}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-elevated hover:bg-elevated/80 text-ink font-semibold text-xs disabled:opacity-50"
          >
            {busyAction === 'pdf' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileDown className="w-3.5 h-3.5" />
            )}
            <span>{busyAction === 'pdf' ? 'Generating…' : 'Download PDF'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={loading || busyAction !== null}
            onClick={handleWhatsAppShare}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#2FB380] text-[#151827] font-bold text-xs disabled:opacity-50"
          >
            {busyAction === 'whatsapp' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Share2 className="w-3.5 h-3.5" />
            )}
            <span>{busyAction === 'whatsapp' ? 'Preparing…' : 'Share on WhatsApp'}</span>
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-canvas hover:bg-elevated text-ink font-semibold text-xs"
          >
            <MessageCircle className="w-3.5 h-3.5 text-paid" />
            <span>Open WhatsApp Chat</span>
          </a>
        </div>
      </div>
    </div>
  );
}
