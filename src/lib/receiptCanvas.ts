import { jsPDF } from 'jspdf';
import type { BrandProfile, InvoiceRecord, ReceiptRecord } from '../types/matif';
import { calculateInvoiceTotals, formatMoney, getBrandInitials } from './currency';
import { MATIF_OFFICIAL_LOGO } from '../components/brand/MatifLogoMark';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3,
): string[] {
  const words = (text || '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        let truncated = rest;
        while (ctx.measureText(`${truncated}…`).width > maxWidth && truncated.length > 3) {
          truncated = truncated.slice(0, -1);
        }
        lines.push(truncated === rest ? rest : `${truncated}…`);
        return lines;
      }
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  if (!src) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawBrandMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  brand: BrandProfile,
  logoImg: HTMLImageElement | null,
  accent: string,
) {
  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, x, y, size, size, 18);
    ctx.clip();
    ctx.drawImage(logoImg, x, y, size, size);
    ctx.restore();
    return;
  }
  drawRoundedRect(ctx, x, y, size, size, 18);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 32px "Montserrat", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(getBrandInitials(brand.brandName), x + size / 2, y + size / 2 + 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawOfficialMatifFooterMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  matifLogoImg: HTMLImageElement | null,
) {
  drawRoundedRect(ctx, x, y, size, size, 8);
  ctx.fillStyle = '#FDF6EC';
  ctx.fill();
  if (matifLogoImg) {
    ctx.save();
    drawRoundedRect(ctx, x, y, size, size, 8);
    ctx.clip();
    // Crop the centered M emblem out of the 2048x2560 warm-ivory asset
    ctx.drawImage(matifLogoImg, 638, 905, 720, 720, x, y, size, size);
    ctx.restore();
  }
}

export async function renderInvoiceToPng(
  invoice: InvoiceRecord,
  brand: BrandProfile,
): Promise<string> {
  const width = 1080;
  const height = 1560;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const [logoImg, matifLogoImg] = await Promise.all([
    loadImageSafe(brand.logoUrl),
    loadImageSafe(MATIF_OFFICIAL_LOGO),
  ]);
  const totals = calculateInvoiceTotals(invoice);
  const cur = invoice.currency || brand.settings.currency;
  const accent = brand.accentColor || '#6255CB';
  const isPaid = invoice.status === 'Fully Paid';
  const isPartial = invoice.status === 'Partially Paid';

  // Crisp White Print Canvas (clean for WhatsApp & PDF printing)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Vendor Accent Header Band
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, width, 286);

  // Subtle dark tint overlay on header bottom for legibility
  const grad = ctx.createLinearGradient(0, 0, width, 286);
  grad.addColorStop(0, 'rgba(21,24,39,0.22)');
  grad.addColorStop(1, 'rgba(21,24,39,0.06)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, 286);

  // Vendor Logo / Initials + Brand Info
  drawBrandMark(ctx, 72, 74, 84, brand, logoImg, '#151827');
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 42px "Montserrat", system-ui, sans-serif';
  ctx.fillText(brand.brandName.slice(0, 26), 182, 112);

  ctx.fillStyle = 'rgba(253,246,236,0.85)';
  ctx.font = '500 22px "Montserrat", system-ui, sans-serif';
  ctx.fillText(`matifhq.com/store/${brand.slug}  ·  ${brand.mode}`, 182, 148);

  // Document badge label
  const badgeLabel = isPaid
    ? 'OFFICIAL RECEIPT  ·  PAID IN FULL'
    : isPartial
      ? 'OFFICIAL RECEIPT  ·  PARTLY PAID'
      : `INVOICE  ·  ${invoice.status.toUpperCase()}`;

  drawRoundedRect(ctx, 72, 198, ctx.measureText(badgeLabel).width + 64, 48, 24);
  ctx.fillStyle = isPaid ? '#158057' : isPartial ? '#B26E06' : 'rgba(21,24,39,0.34)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText(badgeLabel, 100, 229);

  // Invoice Meta Right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText(invoice.invoiceNumber, width - 72, 112);
  ctx.fillStyle = 'rgba(253,246,236,0.85)';
  ctx.font = '500 21px "Montserrat", system-ui, sans-serif';
  ctx.fillText(`Issued ${invoice.issueDate}`, width - 72, 150);
  ctx.fillText(`Due ${invoice.dueDate}`, width - 72, 182);
  ctx.textAlign = 'left';

  // Client Block
  ctx.fillStyle = 'rgba(21,24,39,0.48)';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText('BILLED TO', 72, 362);

  ctx.fillStyle = '#151827';
  ctx.font = '700 34px "Montserrat", system-ui, sans-serif';
  ctx.fillText(invoice.customerName || 'Customer', 72, 408);

  if (invoice.customerPhone || invoice.customerEmail) {
    ctx.fillStyle = 'rgba(21,24,39,0.65)';
    ctx.font = '500 21px "Montserrat", system-ui, sans-serif';
    ctx.fillText(
      [invoice.customerPhone, invoice.customerEmail].filter(Boolean).join('  ·  '),
      72,
      444,
    );
  }

  // Verified Paid Stamp (top-right body if Paid)
  if (isPaid) {
    ctx.save();
    ctx.translate(width - 190, 396);
    ctx.rotate(-0.14);
    drawRoundedRect(ctx, -110, -34, 220, 68, 12);
    ctx.fillStyle = 'rgba(21,128,87,0.12)';
    ctx.fill();
    ctx.strokeStyle = '#158057';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#158057';
    ctx.font = '800 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAID ✓', 0, 9);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  // Table header
  const tableY = 500;
  drawRoundedRect(ctx, 72, tableY, width - 144, 58, 12);
  ctx.fillStyle = '#F8F4ED';
  ctx.fill();

  ctx.fillStyle = 'rgba(21,24,39,0.62)';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText('DESCRIPTION', 100, tableY + 36);
  ctx.textAlign = 'right';
  ctx.fillText('QTY', 680, tableY + 36);
  ctx.fillText('UNIT', 830, tableY + 36);
  ctx.fillText('AMOUNT', width - 100, tableY + 36);
  ctx.textAlign = 'left';

  // Items
  let y = tableY + 110;
  invoice.items.slice(0, 7).forEach((item) => {
    const lineTotal = Number(item.quantity || 0) * Number(item.unitPrice || 0);
    ctx.fillStyle = '#151827';
    ctx.font = '600 23px "Montserrat", system-ui, sans-serif';
    const descLines = wrapText(ctx, item.description, 460, 2);
    descLines.forEach((ln, idx) => ctx.fillText(ln, 100, y + idx * 30));

    ctx.textAlign = 'right';
    ctx.font = '500 21px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(21,24,39,0.72)';
    ctx.fillText(String(item.quantity), 680, y);
    ctx.fillText(formatMoney(item.unitPrice, cur), 830, y);
    ctx.fillStyle = '#151827';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(formatMoney(lineTotal, cur), width - 100, y);
    ctx.textAlign = 'left';

    const rowHeight = Math.max(54, descLines.length * 32 + 22);
    ctx.fillStyle = 'rgba(21,24,39,0.06)';
    ctx.fillRect(72, y + rowHeight - 20, width - 144, 1.5);
    y += rowHeight + 14;
  });

  // Totals Summary Right Aligned
  let sumY = Math.max(y + 18, 900);
  const drawSummaryRow = (label: string, val: string, highlight = false, color = '#151827') => {
    ctx.fillStyle = highlight ? '#151827' : 'rgba(21,24,39,0.62)';
    ctx.font = `${highlight ? '700 25px' : '500 21px'} "Montserrat", system-ui, sans-serif`;
    ctx.fillText(label, 520, sumY);
    ctx.textAlign = 'right';
    ctx.fillStyle = color;
    ctx.font = `${highlight ? '700 32px' : '600 22px'} "JetBrains Mono", monospace`;
    ctx.fillText(val, width - 72, sumY);
    ctx.textAlign = 'left';
    sumY += highlight ? 52 : 38;
  };

  drawSummaryRow('Subtotal', formatMoney(totals.subtotal, cur));
  if (totals.discount > 0) drawSummaryRow('Discount', `-${formatMoney(totals.discount, cur)}`);
  if (totals.taxAmount > 0)
    drawSummaryRow(`Tax (${invoice.taxRate}%)`, formatMoney(totals.taxAmount, cur));
  if (totals.deliveryFee > 0) drawSummaryRow('Delivery Fee', formatMoney(totals.deliveryFee, cur));

  ctx.fillStyle = 'rgba(21,24,39,0.12)';
  ctx.fillRect(520, sumY - 12, width - 592, 2);
  sumY += 26;

  drawSummaryRow('Total Amount', formatMoney(totals.total, cur), true, accent);

  // Deposit Breakdown if enabled
  if (invoice.depositPercent && invoice.depositPercent > 0 && invoice.depositPercent < 100 && totals.amountPaid === 0) {
    const depDue = Math.round((totals.total * invoice.depositPercent) / 100);
    const balAfter = Math.max(0, totals.total - depDue);
    drawSummaryRow(`Deposit Due Now (${invoice.depositPercent}%)`, formatMoney(depDue, cur), false, '#B26E06');
    drawSummaryRow('Balance Remaining', formatMoney(balAfter, cur), false, 'rgba(21,24,39,0.72)');
  }

  if (totals.amountPaid > 0) {
    drawSummaryRow('Vendor-Confirmed Paid', formatMoney(totals.amountPaid, cur), false, '#158057');
    drawSummaryRow('Balance Remaining', formatMoney(totals.balanceDue, cur), false, '#B26E06');
  }

  // Bank Details Panel
  const bankY = Math.max(sumY + 24, 1200);
  drawRoundedRect(ctx, 72, bankY, width - 144, 150, 18);
  ctx.fillStyle = '#F8F4ED';
  ctx.fill();

  ctx.fillStyle = accent;
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillText('DIRECT VENDOR BANK DETAILS', 104, bankY + 42);

  ctx.fillStyle = '#151827';
  ctx.font = '700 28px "Montserrat", system-ui, sans-serif';
  ctx.fillText(
    `${invoice.bankSnapshot.bankName || 'Bank'}  ·  ${invoice.bankSnapshot.accountNumber || '—'}`,
    104,
    bankY + 86,
  );
  ctx.fillStyle = 'rgba(21,24,39,0.68)';
  ctx.font = '500 21px "Montserrat", system-ui, sans-serif';
  ctx.fillText(`Account Name: ${invoice.bankSnapshot.accountName || brand.brandName}`, 104, bankY + 122);

  // Non-custodial note
  ctx.fillStyle = 'rgba(21,24,39,0.5)';
  ctx.font = '500 17px "Montserrat", system-ui, sans-serif';
  const noteLines = wrapText(
    ctx,
    invoice.notes ||
      'Clients transfer directly to the vendor bank account above. MatifHQ does not hold or process funds.',
    width - 144,
    2,
  );
  noteLines.forEach((ln, idx) => ctx.fillText(ln, 72, 1396 + idx * 24));

  // Official MatifHQ Footer Bar with "M" Logo
  ctx.fillStyle = '#151827';
  ctx.fillRect(0, 1468, width, 92);

  drawOfficialMatifFooterMark(ctx, 72, 1492, 44, matifLogoImg);
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '600 20px "Montserrat", system-ui, sans-serif';
  ctx.fillText('Powered by MatifHQ  ·  Matif Creative Studio', 130, 1521);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(253,246,236,0.72)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`matifhq.com/store/${brand.slug}`, width - 72, 1521);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

export async function renderReceiptToPng(
  receipt: ReceiptRecord,
  brand: BrandProfile,
): Promise<string> {
  const width = 1080;
  const height = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const [logoImg, matifLogoImg] = await Promise.all([
    loadImageSafe(brand.logoUrl),
    loadImageSafe(MATIF_OFFICIAL_LOGO),
  ]);
  const accent = brand.accentColor || '#6255CB';

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, width, 286);

  const grad = ctx.createLinearGradient(0, 0, width, 286);
  grad.addColorStop(0, 'rgba(21,24,39,0.22)');
  grad.addColorStop(1, 'rgba(21,24,39,0.06)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, 286);

  drawBrandMark(ctx, 72, 74, 84, brand, logoImg, '#151827');
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 42px "Montserrat", system-ui, sans-serif';
  ctx.fillText(brand.brandName.slice(0, 26), 182, 112);
  ctx.fillStyle = 'rgba(253,246,236,0.85)';
  ctx.font = '500 22px "Montserrat", system-ui, sans-serif';
  ctx.fillText(`matifhq.com/store/${brand.slug}`, 182, 148);

  const badge = 'OFFICIAL PAYMENT RECEIPT  ·  VENDOR CONFIRMED';
  drawRoundedRect(ctx, 72, 198, ctx.measureText(badge).width + 64, 48, 24);
  ctx.fillStyle = '#158057';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillText(badge, 100, 229);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText(receipt.receiptNumber, width - 72, 112);
  ctx.fillStyle = 'rgba(253,246,236,0.85)';
  ctx.font = '500 21px "Montserrat", system-ui, sans-serif';
  ctx.fillText(receipt.paymentDate, width - 72, 150);
  ctx.textAlign = 'left';

  // Highlight amount box
  drawRoundedRect(ctx, 72, 358, width - 144, 210, 22);
  ctx.fillStyle = 'rgba(21,128,87,0.08)';
  ctx.fill();

  ctx.fillStyle = '#158057';
  ctx.font = '700 19px "JetBrains Mono", monospace';
  ctx.fillText('AMOUNT RECEIVED', 112, 420);

  ctx.fillStyle = '#158057';
  ctx.font = '700 72px "JetBrains Mono", monospace';
  ctx.fillText(formatMoney(receipt.amountReceived, receipt.currency), 112, 512);

  // Detail rows
  const details: [string, string][] = [
    ['Received From', receipt.customerName],
    ['Invoice Reference', receipt.invoiceNumber],
    ['Payment Method', receipt.method],
    ['Payment Reference', receipt.reference || 'Direct transfer recorded'],
    [
      'Remaining Balance',
      receipt.balanceRemaining > 0
        ? formatMoney(receipt.balanceRemaining, receipt.currency)
        : 'Settled in full',
    ],
    ['Confirmation Status', 'Vendor Confirmed (Manual Entry)'],
  ];

  let y = 660;
  details.forEach(([label, value]) => {
    ctx.fillStyle = 'rgba(21,24,39,0.55)';
    ctx.font = '500 23px "Montserrat", system-ui, sans-serif';
    ctx.fillText(label, 72, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#151827';
    ctx.font = '700 23px "Montserrat", system-ui, sans-serif';
    ctx.fillText(value, width - 72, y);
    ctx.textAlign = 'left';

    ctx.fillStyle = 'rgba(21,24,39,0.07)';
    ctx.fillRect(72, y + 30, width - 144, 1.5);
    y += 88;
  });

  // Disclaimer
  ctx.fillStyle = 'rgba(21,24,39,0.52)';
  ctx.font = '500 18px "Montserrat", system-ui, sans-serif';
  const noteLines = wrapText(
    ctx,
    'This receipt confirms that the vendor recorded receipt of payment directly outside MatifHQ. MatifHQ does not hold funds or perform automated bank verification.',
    width - 144,
    3,
  );
  noteLines.forEach((ln, idx) => ctx.fillText(ln, 72, 1236 + idx * 26));

  // Official MatifHQ Footer Bar with "M" Logo
  ctx.fillStyle = '#151827';
  ctx.fillRect(0, 1348, width, 92);

  drawOfficialMatifFooterMark(ctx, 72, 1372, 44, matifLogoImg);
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '600 20px "Montserrat", system-ui, sans-serif';
  ctx.fillText('Powered by MatifHQ  ·  Matif Creative Studio', 130, 1401);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(253,246,236,0.72)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`matifhq.com/store/${brand.slug}`, width - 72, 1401);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

export function downloadDataUrlAsPdf(dataUrl: string, fileName: string) {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  pdf.addImage(dataUrl, 'PNG', 0, 0, 210, 297);
  pdf.save(fileName);
}
