import type { BrandProfile } from '../types/matif';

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
