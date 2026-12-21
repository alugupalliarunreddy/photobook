import featuredRaw from '../data/featured.json';
import type { BookConfig, CurrencyCode, Product } from '../types';
import { CURRENCY_CONFIG } from '../data/content';
import {
  formatInr,
  getPagePriceBreakdown,
  PRICING_CONFIG,
} from '../config/pricing';

export const featuredProducts: Product[] = featuredRaw as Product[];

let cachedCatalog: Product[] | null = null;
let catalogPromise: Promise<Product[]> | null = null;

/** Lazy-loads the full 781-item catalog chunk on demand. */
export async function loadCatalog(): Promise<Product[]> {
  if (cachedCatalog) return cachedCatalog;
  if (!catalogPromise) {
    catalogPromise = import('../data/catalog.json').then((mod) => {
      cachedCatalog = mod.default as Product[];
      return cachedCatalog;
    });
  }
  return catalogPromise;
}

export function getLoadedCatalog(): Product[] {
  return cachedCatalog ?? featuredProducts;
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export function getProductRoute(p: Product): string {
  return `/${slugify(p.collection || 'travel')}/${slugify(p.type || 'custom-photobook')}/${slugify(p.series || 'series')}/${encodeURIComponent(p.printboxTheme || String(p.id))}`;
}

export function findProductByParams(
  _collection?: string,
  type?: string,
  series?: string,
  theme?: string,
  catalog: Product[] = getLoadedCatalog()
): Product | undefined {
  if (!theme) return undefined;
  const decoded = decodeURIComponent(theme).toLowerCase();
  const pool = [...featuredProducts, ...catalog];
  return (
    pool.find(
      (p) =>
        p.printboxTheme?.toLowerCase() === decoded &&
        (!series || slugify(p.series) === slugify(series)) &&
        (!type || slugify(p.type) === slugify(type))
    ) ||
    pool.find((p) => p.printboxTheme?.toLowerCase() === decoded) ||
    pool.find((p) => String(p.id) === decoded)
  );
}

export function findProductById(
  idOrTheme: string | number,
  catalog: Product[] = getLoadedCatalog()
): Product | undefined {
  const s = decodeURIComponent(String(idOrTheme)).toLowerCase();
  const pool = [...featuredProducts, ...catalog];
  return (
    pool.find((p) => String(p.id) === s) ||
    pool.find((p) => p.printboxTheme?.toLowerCase() === s)
  );
}

export function formatPrice(usdAmount: number, currency: CurrencyCode): string {
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.INR;
  if (currency === 'INR') {
    return formatInr(usdAmount * PRICING_CONFIG.inrPerUsd);
  }
  const val = usdAmount * cfg.rate;
  return `${cfg.symbol}${val.toFixed(2)}`;
}

/**
 * Single centralized book price calculation delegated directly to src/config/pricing.ts.
 * No unapproved size, binding, finish, gift-box, shipping, tax, or customization fees are added.
 */
export function calculateBookPrice(_product: Product, config: Partial<BookConfig>) {
  const breakdown = getPagePriceBreakdown(config.pages);
  return {
    unitPrice: breakdown.unitPriceUsd,
    unitPriceInr: breakdown.unitPriceInr,
    originalPrice: breakdown.unitPriceUsd,
    extraPages: breakdown.extraPages,
    basePages: PRICING_CONFIG.includedPages,
    pages: breakdown.pages,
    extraChargeInr: breakdown.extraChargeInr,
    fullCustomAddon: 0,
  };
}

export function getBadgeForProduct(p: Product): { label: string; variant: 'viral' | 'new' | 'demand' } | null {
  if (p.series === 'the travel series' && p.title === 'Paris 1') return { label: 'going viral', variant: 'viral' };
  if (p.series === 'the travel series' && p.title === 'London 1') return { label: 'in high demand', variant: 'demand' };
  if (p.isNew) return { label: 'new', variant: 'new' };
  return null;
}

export function getRelatedProducts(
  product: Product,
  limit = 4,
  catalog: Product[] = getLoadedCatalog()
): Product[] {
  const sameSeries = catalog.filter((p) => p.series === product.series && p.id !== product.id);
  const fallback = catalog.filter((p) => p.collection === product.collection && p.id !== product.id);
  const combined: Product[] = [];
  const seen = new Set<number>();
  for (const p of [...sameSeries, ...fallback, ...featuredProducts]) {
    if (!seen.has(p.id) && p.id !== product.id) {
      seen.add(p.id);
      combined.push(p);
    }
    if (combined.length >= limit) break;
  }
  return combined;
}
