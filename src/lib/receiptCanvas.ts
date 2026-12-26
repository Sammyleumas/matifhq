import type { BrandProfile, InvoiceRecord, ReceiptRecord } from '../types/matif';
import { calculateInvoiceTotals, formatMoney, getBrandInitials } from './currency';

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
  ctx.fillStyle = '#6255CB';
  ctx.fill();
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(getBrandInitials(brand.brandName), x + size / 2, y + size / 2 + 2);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

export async function renderInvoiceToPng(
  invoice: InvoiceRecord,
  brand: BrandProfile,
): Promise<string> {
  const width = 1080;
  const height = 1520;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const logoImg = await loadImageSafe(brand.logoUrl);
  const totals = calculateInvoiceTotals(invoice);
  const cur = invoice.currency || brand.settings.currency;

  // Main Deep Navy Canvas
  ctx.fillStyle = '#151827';
  ctx.fillRect(0, 0, width, height);

  // Subtle top structural surface band
  ctx.fillStyle = '#1B1F33';
  ctx.fillRect(0, 0, width, 300);

  // Royal Violet precision hairline bar
  ctx.fillStyle = '#6255CB';
  ctx.fillRect(0, 300, width, 6);

  // Logo + Brand Info
  drawBrandMark(ctx, 72, 76, 84, brand, logoImg);
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(brand.brandName.slice(0, 26), 182, 114);

  ctx.fillStyle = 'rgba(253,246,236,0.62)';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`matifhq.com/${brand.slug}  ·  ${brand.mode}`, 182, 152);

  // Document title & status
  ctx.fillStyle = invoice.status === 'Fully Paid' ? '#2FB380' : '#9B92EB';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText(
    invoice.status === 'Fully Paid' ? 'INVOICE · FULLY PAID' : `INVOICE · ${invoice.status.toUpperCase()}`,
    72,
    244,
  );

  // Invoice Meta Right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText(invoice.invoiceNumber, width - 72, 114);
  ctx.fillStyle = 'rgba(253,246,236,0.62)';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Issued ${invoice.issueDate}`, width - 72, 154);
  ctx.fillText(`Due ${invoice.dueDate}`, width - 72, 186);
  ctx.textAlign = 'left';

  // Client Block
  ctx.fillStyle = 'rgba(253,246,236,0.48)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('BILLED TO', 72, 376);

  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 36px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(invoice.customerName || 'Customer', 72, 424);

  if (invoice.customerPhone || invoice.customerEmail) {
    ctx.fillStyle = 'rgba(253,246,236,0.64)';
    ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      [invoice.customerPhone, invoice.customerEmail].filter(Boolean).join('  ·  '),
      72,
      462,
    );
  }

  // Table header
  const tableY = 516;
  drawRoundedRect(ctx, 72, tableY, width - 144, 62, 12);
  ctx.fillStyle = '#1B1F33';
  ctx.fill();
  ctx.strokeStyle = 'rgba(253,246,236,0.1)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = 'rgba(253,246,236,0.62)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('DESCRIPTION', 100, tableY + 38);
  ctx.textAlign = 'right';
  ctx.fillText('QTY', 690, tableY + 38);
  ctx.fillText('UNIT', 835, tableY + 38);
  ctx.fillText('AMOUNT', width - 100, tableY + 38);
  ctx.textAlign = 'left';

  // Items
  let y = tableY + 114;
  invoice.items.slice(0, 7).forEach((item) => {
    const lineTotal = Number(item.quantity || 0) * Number(item.unitPrice || 0);
    ctx.fillStyle = '#FDF6EC';
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    const descLines = wrapText(ctx, item.description, 470, 2);
    descLines.forEach((ln, idx) => ctx.fillText(ln, 100, y + idx * 30));

    ctx.textAlign = 'right';
    ctx.font = '500 22px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(253,246,236,0.8)';
    ctx.fillText(String(item.quantity), 690, y);
    ctx.fillText(formatMoney(item.unitPrice, cur), 835, y);
    ctx.fillStyle = '#FDF6EC';
    ctx.font = '600 23px "JetBrains Mono", monospace';
    ctx.fillText(formatMoney(lineTotal, cur), width - 100, y);
    ctx.textAlign = 'left';

    const rowHeight = Math.max(58, descLines.length * 32 + 24);
    ctx.strokeStyle = 'rgba(253,246,236,0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, y + rowHeight - 22);
    ctx.lineTo(width - 72, y + rowHeight - 22);
    ctx.stroke();

    y += rowHeight + 16;
  });

  // Totals Summary Right Aligned
  let sumY = Math.max(y + 18, 920);
  const drawSummaryRow = (label: string, val: string, highlight = false, color = '#FDF6EC') => {
    ctx.fillStyle = highlight ? '#FDF6EC' : 'rgba(253,246,236,0.62)';
    ctx.font = `${highlight ? '700 26px' : '500 22px'} "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(label, 540, sumY);
    ctx.textAlign = 'right';
    ctx.fillStyle = color;
    ctx.font = `${highlight ? '700 34px' : '600 23px'} "JetBrains Mono", monospace`;
    ctx.fillText(val, width - 72, sumY);
    ctx.textAlign = 'left';
    sumY += highlight ? 54 : 38;
  };

  drawSummaryRow('Subtotal', formatMoney(totals.subtotal, cur));
  if (totals.discount > 0) drawSummaryRow('Discount', `-${formatMoney(totals.discount, cur)}`);
  if (totals.taxAmount > 0)
    drawSummaryRow(`Tax (${invoice.taxRate}%)`, formatMoney(totals.taxAmount, cur));
  if (totals.deliveryFee > 0) drawSummaryRow('Delivery Fee', formatMoney(totals.deliveryFee, cur));

  ctx.strokeStyle = 'rgba(253,246,236,0.16)';
  ctx.beginPath();
  ctx.moveTo(540, sumY - 12);
  ctx.lineTo(width - 72, sumY - 12);
  ctx.stroke();
  sumY += 28;

  drawSummaryRow('Total Amount', formatMoney(totals.total, cur), true, '#FDF6EC');
  if (totals.amountPaid > 0) {
    drawSummaryRow('Vendor-Confirmed Paid', formatMoney(totals.amountPaid, cur), false, '#2FB380');
    drawSummaryRow('Balance Due', formatMoney(totals.balanceDue, cur), false, '#E0A33A');
  }

  // Bank Details Panel
  const bankY = Math.max(sumY + 26, 1185);
  drawRoundedRect(ctx, 72, bankY, width - 144, 152, 18);
  ctx.fillStyle = '#1B1F33';
  ctx.fill();
  ctx.strokeStyle = 'rgba(253,246,236,0.1)';
  ctx.stroke();

  ctx.fillStyle = '#9B92EB';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('DIRECT VENDOR BANK DETAILS', 104, bankY + 42);

  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${invoice.bankSnapshot.bankName || 'Bank'}  ·  ${invoice.bankSnapshot.accountNumber || '—'}`,
    104,
    bankY + 86,
  );
  ctx.fillStyle = 'rgba(253,246,236,0.68)';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Account Name: ${invoice.bankSnapshot.accountName || brand.brandName}`, 104, bankY + 124);

  // Non-custodial legal footer
  ctx.fillStyle = 'rgba(253,246,236,0.48)';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  const noteLines = wrapText(
    ctx,
    invoice.notes ||
      'MatifHQ does not hold or process customer funds. Pay directly to the vendor bank details above.',
    width - 144,
    2,
  );
  noteLines.forEach((ln, idx) => ctx.fillText(ln, 72, 1392 + idx * 26));

  ctx.strokeStyle = 'rgba(253,246,236,0.08)';
  ctx.beginPath();
  ctx.moveTo(0, 1450);
  ctx.lineTo(width, 1450);
  ctx.stroke();

  ctx.fillStyle = 'rgba(253,246,236,0.72)';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MatifHQ  ·  A product of Matif Creative Studio', 72, 1492);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(253,246,236,0.48)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`matifhq.com/${brand.slug}`, width - 72, 1492);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

export async function renderReceiptToPng(
  receipt: ReceiptRecord,
  brand: BrandProfile,
): Promise<string> {
  const width = 1080;
  const height = 1400;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const logoImg = await loadImageSafe(brand.logoUrl);

  ctx.fillStyle = '#151827';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#1B1F33';
  ctx.fillRect(0, 0, width, 300);

  ctx.fillStyle = '#2FB380';
  ctx.fillRect(0, 300, width, 6);

  drawBrandMark(ctx, 72, 76, 84, brand, logoImg);
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(brand.brandName.slice(0, 26), 182, 114);
  ctx.fillStyle = 'rgba(253,246,236,0.62)';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`matifhq.com/${brand.slug}`, 182, 152);

  ctx.fillStyle = '#2FB380';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText('OFFICIAL PAYMENT RECEIPT  ·  VENDOR CONFIRMED', 72, 244);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FDF6EC';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText(receipt.receiptNumber, width - 72, 114);
  ctx.fillStyle = 'rgba(253,246,236,0.62)';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(receipt.paymentDate, width - 72, 154);
  ctx.textAlign = 'left';

  // Highlight amount card
  drawRoundedRect(ctx, 72, 372, width - 144, 210, 22);
  ctx.fillStyle = '#1B1F33';
  ctx.fill();
  ctx.strokeStyle = 'rgba(47,179,128,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = 'rgba(253,246,236,0.6)';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillText('AMOUNT RECEIVED', 112, 434);

  ctx.fillStyle = '#2FB380';
  ctx.font = '700 72px "JetBrains Mono", monospace';
  ctx.fillText(formatMoney(receipt.amountReceived, receipt.currency), 112, 524);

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

  let y = 668;
  details.forEach(([label, value]) => {
    ctx.fillStyle = 'rgba(253,246,236,0.52)';
    ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(label, 72, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FDF6EC';
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(value, width - 72, y);
    ctx.textAlign = 'left';

    ctx.strokeStyle = 'rgba(253,246,236,0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, y + 32);
    ctx.lineTo(width - 72, y + 32);
    ctx.stroke();
    y += 88;
  });

  // Disclaimer
  ctx.fillStyle = 'rgba(253,246,236,0.5)';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  const noteLines = wrapText(
    ctx,
    'This receipt confirms that the vendor recorded receipt of payment directly outside MatifHQ. MatifHQ does not hold funds or perform automated bank verification.',
    width - 144,
    3,
  );
  noteLines.forEach((ln, idx) => ctx.fillText(ln, 72, 1228 + idx * 28));

  ctx.strokeStyle = 'rgba(253,246,236,0.08)';
  ctx.beginPath();
  ctx.moveTo(0, 1326);
  ctx.lineTo(width, 1326);
  ctx.stroke();

  ctx.fillStyle = 'rgba(253,246,236,0.72)';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MatifHQ  ·  A product of Matif Creative Studio', 72, 1370);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(253,246,236,0.48)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`matifhq.com/${brand.slug}`, width - 72, 1370);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}
