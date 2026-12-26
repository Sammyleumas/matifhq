import type { BusinessMode, PricingMode } from '../types/matif';

export interface BusinessTerminology {
  showcaseTitle: string;
  itemsLabel: string;
  itemSingular: string;
  invoiceLabel: string;
  invoiceShort: string;
  mobileShowcaseLabel: string;
  emptyShowcasePrompt: string;
}

export function getBusinessTerminology(mode: BusinessMode): BusinessTerminology {
  if (mode === 'Product Vendor') {
    return {
      showcaseTitle: 'Product Catalog',
      itemsLabel: 'Products',
      itemSingular: 'Product',
      invoiceLabel: 'Order Invoice',
      invoiceShort: 'Order Invoice',
      mobileShowcaseLabel: 'Catalog',
      emptyShowcasePrompt:
        'Your product catalog is empty. Add your first product so clients can see what you offer.',
    };
  }
  if (mode === 'Service Provider') {
    return {
      showcaseTitle: 'Portfolio',
      itemsLabel: 'Services & Packages',
      itemSingular: 'Service',
      invoiceLabel: 'Service Quote / Invoice',
      invoiceShort: 'Service Quote',
      mobileShowcaseLabel: 'Portfolio',
      emptyShowcasePrompt:
        'Your portfolio is empty. Add your first service or project so clients can see what you offer.',
    };
  }
  return {
    showcaseTitle: 'Showcase & Catalog',
    itemsLabel: 'Items & Services',
    itemSingular: 'Item',
    invoiceLabel: 'Invoice',
    invoiceShort: 'Invoice',
    mobileShowcaseLabel: 'Showcase',
    emptyShowcasePrompt:
      'Your showcase is empty. Add your first product or service so clients can see what you offer.',
  };
}

export const VENDOR_ACCENT_PRESETS: { name: string; hex: string }[] = [
  { name: 'Royal Violet', hex: '#6255CB' },
  { name: 'Deep Emerald', hex: '#158057' },
  { name: 'Obsidian Gold', hex: '#B26E06' },
  { name: 'Slate Teal', hex: '#0F766E' },
  { name: 'Terracotta', hex: '#B84A39' },
  { name: 'Matif Navy', hex: '#1E2A4A' },
];

export function formatPricingDisplay(
  price: number,
  pricingMode: PricingMode | undefined,
  formatFn: (amount: number) => string,
): string {
  if (pricingMode === 'quote' || (pricingMode !== 'fixed' && price <= 0)) {
    return 'Request a Quote';
  }
  if (pricingMode === 'starting_from') {
    return `From ${formatFn(price)}`;
  }
  return formatFn(price);
}

/**
 * Resize and compress an uploaded vendor logo image to max 300x300px
 * so it stores smoothly in localStorage and renders crisply on canvas invoices.
 */
export async function compressLogoFile(file: File, maxSize = 300): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const src = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png', 0.9));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
