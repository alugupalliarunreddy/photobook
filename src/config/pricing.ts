/**
 * Centralized selling-price configuration for Photobook & Co.
 *
 * IMPORTANT BUSINESS RULES:
 * - Customer-facing selling prices are kept strictly separate from supplier
 *   manufacturing costs. Do NOT store or assume unverified supplier costs or margins here.
 * - Maximum page count (100) is subject to supplier confirmation.
 * - No unapproved shipping charges, taxes, or customization surcharges are included.
 * - All pricing values should be updated ONLY in this file so listing, product detail,
 *   studio, cart, checkout, and order summary always stay synchronized.
 */
export const PRICING_CONFIG = {
  currency: 'INR' as const,
  basePriceInr: 999,
  includedPages: 20,
  additionalPagesChargeInr: 100,
  additionalPagesUnit: 2,
  pageIncrement: 2,
  minPages: 20,
  maxPages: 100, // Subject to supplier confirmation
  pageOptions: [20, 30, 40, 50, 60, 80, 100] as const,
  shippingFeeInr: 0, // No unapproved shipping charges added
  taxRate: 0, // No unapproved taxes added
  inrPerUsd: 84, // Display conversion rate used only if a user switches away from INR
} as const;

export type PageCountOption = (typeof PRICING_CONFIG.pageOptions)[number];

/**
 * Clamps and snaps any requested page count to the nearest valid even increment
 * within [minPages, maxPages].
 */
export function normalizePageCount(rawPages?: number): number {
  const { minPages, maxPages, pageIncrement } = PRICING_CONFIG;
  if (typeof rawPages !== 'number' || !Number.isFinite(rawPages)) {
    return minPages;
  }
  const clamped = Math.max(minPages, Math.min(maxPages, Math.round(rawPages)));
  const offset = clamped - minPages;
  const snappedOffset = Math.round(offset / pageIncrement) * pageIncrement;
  return Math.max(minPages, Math.min(maxPages, minPages + snappedOffset));
}

/**
 * Canonical selling-price formula (INR):
 *   Total Price = ₹999 + ((Selected Pages - 20) / 2 × ₹100)
 */
export function calculatePagePriceInr(rawPages?: number): number {
  const pages = normalizePageCount(rawPages);
  const extraPages = Math.max(0, pages - PRICING_CONFIG.includedPages);
  const extraSteps = extraPages / PRICING_CONFIG.additionalPagesUnit;
  return PRICING_CONFIG.basePriceInr + extraSteps * PRICING_CONFIG.additionalPagesChargeInr;
}

/**
 * High-precision USD equivalent for existing StoreContext numeric fields.
 * Round-trips cleanly to the exact integer INR via Math.round(usd * inrPerUsd).
 */
export function calculatePagePriceUsd(rawPages?: number): number {
  return calculatePagePriceInr(rawPages) / PRICING_CONFIG.inrPerUsd;
}

/** Formats an exact integer INR amount with Indian digit grouping (e.g. ₹1,499). */
export function formatInr(amountInr: number): string {
  return `₹${Math.round(amountInr).toLocaleString('en-IN')}`;
}

export interface PagePriceBreakdown {
  pages: number;
  basePriceInr: number;
  extraPages: number;
  extraChargeInr: number;
  unitPriceInr: number;
  unitPriceUsd: number;
  formattedInr: string;
}

export function getPagePriceBreakdown(rawPages?: number): PagePriceBreakdown {
  const pages = normalizePageCount(rawPages);
  const extraPages = Math.max(0, pages - PRICING_CONFIG.includedPages);
  const extraChargeInr =
    (extraPages / PRICING_CONFIG.additionalPagesUnit) * PRICING_CONFIG.additionalPagesChargeInr;
  const unitPriceInr = PRICING_CONFIG.basePriceInr + extraChargeInr;
  return {
    pages,
    basePriceInr: PRICING_CONFIG.basePriceInr,
    extraPages,
    extraChargeInr,
    unitPriceInr,
    unitPriceUsd: unitPriceInr / PRICING_CONFIG.inrPerUsd,
    formattedInr: formatInr(unitPriceInr),
  };
}

/** Returns all standard launch page-count options paired with their calculated INR prices. */
export function getPagePriceTable(): { pages: PageCountOption; priceInr: number; formatted: string }[] {
  return PRICING_CONFIG.pageOptions.map((pages) => {
    const priceInr = calculatePagePriceInr(pages);
    return {
      pages,
      priceInr,
      formatted: formatInr(priceInr),
    };
  });
}
