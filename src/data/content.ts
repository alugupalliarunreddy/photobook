import type { CoverFontId, CoverSymbolId, CurrencyCode, OccasionId } from '../types';

export const CURRENCY_CONFIG: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  INR: { symbol: '₹', rate: 84, label: 'INR ₹' },
  USD: { symbol: '$', rate: 1, label: 'USD $' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP £' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR €' },
  AUD: { symbol: 'A$', rate: 1.52, label: 'AUD $' },
};

/** Fixed ₹500 full customisation add-on (stored as INR and converted only for display). */
export const FULL_CUSTOMIZATION_FEE_INR = 500;
export const FULL_CUSTOMIZATION_FEE_USD = +(FULL_CUSTOMIZATION_FEE_INR / CURRENCY_CONFIG.INR.rate).toFixed(4);

export const PROMO_CODES: Record<string, { type: 'percent' | 'shipping'; value: number; label: string }> = {
  WEDDING15: { type: 'percent', value: 15, label: '15% off wedding & keepsake books' },
  WELCOME15: { type: 'percent', value: 15, label: '15% off your first photobook' },
  PHOTO10: { type: 'percent', value: 10, label: '10% off order subtotal' },
  FREESHIP: { type: 'shipping', value: 100, label: 'free express shipping' },
};

export interface FontOption {
  id: CoverFontId;
  name: string;
  category: 'serif' | 'sans' | 'script' | 'display';
  family: string;
  pdfFont: 'times' | 'helvetica' | 'courier';
  pdfStyle: 'normal' | 'bold' | 'italic' | 'bolditalic';
  vibe: string;
  license: string;
  weights: (400 | 500 | 600 | 700)[];
  supportsItalic: boolean;
  uppercase?: boolean;
}

/**
 * Curated Photobook & Co. typography library (16 SIL Open Font License Google Fonts).
 * Original selection inspired by editorial & keepsake book design — not claimed as
 * exact fonts from any third-party editor.
 */
export const FAMOUS_FONTS: FontOption[] = [
  // Elegant Serif
  {
    id: 'playfair',
    name: 'Playfair Display',
    category: 'serif',
    family: "'Playfair Display', Georgia, serif",
    pdfFont: 'times',
    pdfStyle: 'bold',
    vibe: 'Classic Editorial',
    license: 'SIL OFL 1.1',
    weights: [400, 500, 600, 700],
    supportsItalic: true,
  },
  {
    id: 'cormorant',
    name: 'Cormorant Garamond',
    category: 'serif',
    family: "'Cormorant Garamond', Georgia, serif",
    pdfFont: 'times',
    pdfStyle: 'italic',
    vibe: 'Luxury Wedding',
    license: 'SIL OFL 1.1',
    weights: [400, 500, 600, 700],
    supportsItalic: true,
  },
  {
    id: 'bodoni',
    name: 'Bodoni Moda',
    category: 'serif',
    family: "'Bodoni Moda', Georgia, serif",
    pdfFont: 'times',
    pdfStyle: 'bold',
    vibe: 'High-Fashion Serif',
    license: 'SIL OFL 1.1',
    weights: [400, 600, 700],
    supportsItalic: true,
    uppercase: true,
  },
  {
    id: 'libre-baskerville',
    name: 'Libre Baskerville',
    category: 'serif',
    family: "'Libre Baskerville', Georgia, serif",
    pdfFont: 'times',
    pdfStyle: 'normal',
    vibe: 'Timeless Literary',
    license: 'SIL OFL 1.1',
    weights: [400, 700],
    supportsItalic: true,
  },
  {
    id: 'lora',
    name: 'Lora',
    category: 'serif',
    family: "'Lora', Georgia, serif",
    pdfFont: 'times',
    pdfStyle: 'normal',
    vibe: 'Warm Storytelling',
    license: 'SIL OFL 1.1',
    weights: [400, 500, 600, 700],
    supportsItalic: true,
  },
  {
    id: 'cinzel',
    name: 'Cinzel',
    category: 'serif',
    family: "'Cinzel', Georgia, serif",
    pdfFont: 'times',
    pdfStyle: 'bold',
    vibe: 'Regal Monogram',
    license: 'SIL OFL 1.1',
    weights: [400, 500, 600, 700],
    supportsItalic: false,
    uppercase: true,
  },
  // Modern Sans-Serif
  {
    id: 'montserrat',
    name: 'Montserrat',
    category: 'sans',
    family: "'Montserrat', sans-serif",
    pdfFont: 'helvetica',
    pdfStyle: 'bold',
    vibe: 'Modern Minimal',
    license: 'SIL OFL 1.1',
    weights: [400, 500, 600, 700],
    supportsItalic: true,
    uppercase: true,
  },
  {
    id: 'poppins',
    name: 'Poppins',
    category: 'sans',
    family: "'Poppins', sans-serif",
    pdfFont: 'helvetica',
    pdfStyle: 'bold',
    vibe: 'Clean Friendly',
    license: 'SIL OFL 1.1',
    weights: [400, 500, 600, 700],
    supportsItalic: true,
  },
  {
    id: 'lato',
    name: 'Lato',
    category: 'sans',
    family: "'Lato', sans-serif",
    pdfFont: 'helvetica',
    pdfStyle: 'normal',
    vibe: 'Balanced Contemporary',
    license: 'SIL OFL 1.1',
    weights: [400, 700],
    supportsItalic: true,
  },
  {
    id: 'raleway',
    name: 'Raleway',
    category: 'sans',
    family: "'Raleway', sans-serif",
    pdfFont: 'helvetica',
    pdfStyle: 'normal',
    vibe: 'Refined Geometric',
    license: 'SIL OFL 1.1',
    weights: [400, 500, 600, 700],
    supportsItalic: true,
  },
  // Handwritten Script
  {
    id: 'caveat',
    name: 'Caveat',
    category: 'script',
    family: "'Caveat', cursive",
    pdfFont: 'times',
    pdfStyle: 'italic',
    vibe: 'Casual Handwritten',
    license: 'SIL OFL 1.1',
    weights: [500, 600, 700],
    supportsItalic: false,
  },
  {
    id: 'allura',
    name: 'Allura',
    category: 'script',
    family: "'Allura', cursive",
    pdfFont: 'times',
    pdfStyle: 'italic',
    vibe: 'Flowing Calligraphy',
    license: 'SIL OFL 1.1',
    weights: [400],
    supportsItalic: false,
  },
  {
    id: 'dancing-script',
    name: 'Dancing Script',
    category: 'script',
    family: "'Dancing Script', cursive",
    pdfFont: 'times',
    pdfStyle: 'italic',
    vibe: 'Romantic Script',
    license: 'SIL OFL 1.1',
    weights: [500, 600, 700],
    supportsItalic: false,
  },
  {
    id: 'great-vibes',
    name: 'Great Vibes',
    category: 'script',
    family: "'Great Vibes', cursive",
    pdfFont: 'times',
    pdfStyle: 'italic',
    vibe: 'Signature Invitation',
    license: 'SIL OFL 1.1',
    weights: [400],
    supportsItalic: false,
  },
  // Editorial Display (preserved)
  {
    id: 'anton',
    name: 'Anton',
    category: 'display',
    family: "'Anton', Impact, sans-serif",
    pdfFont: 'helvetica',
    pdfStyle: 'bold',
    vibe: 'Bold Travel Poster',
    license: 'SIL OFL 1.1',
    weights: [400],
    supportsItalic: false,
    uppercase: true,
  },
  {
    id: 'bebas',
    name: 'Bebas Neue',
    category: 'display',
    family: "'Bebas Neue', Impact, sans-serif",
    pdfFont: 'helvetica',
    pdfStyle: 'bold',
    vibe: 'Tall Condensed',
    license: 'SIL OFL 1.1',
    weights: [400],
    supportsItalic: false,
    uppercase: true,
  },
];

export interface CoverSymbolOption {
  id: CoverSymbolId;
  label: string;
  pdfGlyph: string;
}

export const COVER_SYMBOLS: CoverSymbolOption[] = [
  { id: 'none', label: 'None', pdfGlyph: '' },
  { id: 'sparkle', label: 'Star', pdfGlyph: '✦' },
  { id: 'flower', label: 'Flower', pdfGlyph: '✿' },
  { id: 'heart', label: 'Heart', pdfGlyph: '♥' },
  { id: 'rings', label: 'Rings', pdfGlyph: '∞' },
  { id: 'compass', label: 'Compass', pdfGlyph: '✧' },
  { id: 'camera', label: 'Camera', pdfGlyph: '◉' },
  { id: 'diamond', label: 'Diamond', pdfGlyph: '◆' },
  { id: 'leaf', label: 'Botanical', pdfGlyph: '❦' },
  { id: 'moon', label: 'Moon', pdfGlyph: '☾' },
  { id: 'sun', label: 'Sun', pdfGlyph: '☀' },
  { id: 'plane', label: 'Journey', pdfGlyph: '✈' },
  { id: 'crown', label: 'Crown', pdfGlyph: '♛' },
  { id: 'arch', label: 'Arch', pdfGlyph: '∩' },
  { id: 'monogram-crest', label: 'Crest', pdfGlyph: '◎' },
  { id: 'burst', label: 'Burst', pdfGlyph: '✳' },
];

export interface ColorSwatch {
  name: string;
  bg: string;
  text: string;
  verifiedSiteToken?: boolean;
}

export interface ColorCategory {
  id: string;
  label: string;
  swatches: ColorSwatch[];
}

/**
 * Original curated Photobook & Co. hardcover swatch library (54 shades across 9 families)
 * inspired by modern minimalist cloth & matte photobook aesthetics.
 * These are original Photobook & Co. colour values and are not claimed as exact matches
 * to any third-party editor's private swatch catalogue.
 */
export const CATEGORIZED_COVER_COLORS: ColorCategory[] = [
  {
    id: 'burgundy',
    label: 'Burgundy & Wine',
    swatches: [
      { name: 'Velvet Burgundy', bg: '#5d2129', text: '#f8e9dc' },
      { name: 'Vintage Merlot', bg: '#732937', text: '#fceee8' },
      { name: 'Dark Claret', bg: '#4a1c24', text: '#f5e4e2' },
      { name: 'Plum Wine', bg: '#5c2c40', text: '#f7ebf0' },
      { name: 'Oxblood', bg: '#3f181f', text: '#f5e5dc' },
      { name: 'Mulberry', bg: '#7b3f52', text: '#fbf2f5' },
    ],
  },
  {
    id: 'rose',
    label: 'Rose, Blush & Pink',
    swatches: [
      { name: 'Pastel Blush', bg: '#f8bed1', text: '#ffffff' },
      { name: 'Soft Petal', bg: '#f5dfe2', text: '#423234' },
      { name: 'Dusty Rose', bg: '#e2bfc0', text: '#3a2626' },
      { name: 'Peony Pink', bg: '#eaaec0', text: '#3e232c' },
      { name: 'Antique Mauve', bg: '#b98288', text: '#ffffff' },
      { name: 'Rose Quartz', bg: '#d8a7a7', text: '#3a2727' },
    ],
  },
  {
    id: 'champagne',
    label: 'Champagne, Cream & Ivory',
    swatches: [
      { name: 'Alabaster Ivory', bg: '#f8f4ec', text: '#2b241d' },
      { name: 'Ivory Linen', bg: '#f4efe6', text: '#241e1a' },
      { name: 'Warm Champagne', bg: '#e8dcc6', text: '#2b241c' },
      { name: 'Sunbeam Cream', bg: '#fffbf0', text: '#3d372e' },
      { name: 'Parchment', bg: '#ece3d1', text: '#2c251d' },
      { name: 'Pearl White', bg: '#faf8f5', text: '#33302c' },
    ],
  },
  {
    id: 'beige',
    label: 'Beige, Sand & Mocha',
    swatches: [
      { name: 'Warm Sand', bg: '#d8c3a5', text: '#2b2219' },
      { name: 'Driftwood Beige', bg: '#cbb89f', text: '#2a2219' },
      { name: 'Oat Taupe', bg: '#b8a99a', text: '#ffffff' },
      { name: 'Desert Latte', bg: '#a88e76', text: '#fffbf6' },
      { name: 'Soft Mocha', bg: '#7c6352', text: '#f9f3ee' },
      { name: 'Deep Espresso', bg: '#3b2c24', text: '#f6efe4' },
    ],
  },
  {
    id: 'green',
    label: 'Forest Green & Sage',
    swatches: [
      { name: 'Deep Forest', bg: '#263c32', text: '#f2f0e8' },
      { name: 'Pine Evergreen', bg: '#364d42', text: '#f4f1ea' },
      { name: 'Sage Forest', bg: '#455c4b', text: '#f4f0e8' },
      { name: 'Olive Grove', bg: '#5e6243', text: '#f7f3ea' },
      { name: 'Eucalyptus', bg: '#b9cabd', text: '#213026' },
      { name: 'Misty Sage', bg: '#d2ded5', text: '#233128' },
    ],
  },
  {
    id: 'navy',
    label: 'Navy & Slate Blue',
    swatches: [
      { name: 'Midnight Navy', bg: '#1c2b42', text: '#f5efe6' },
      { name: 'Deep Ink', bg: '#23344e', text: '#f3f0e9' },
      { name: 'Storm Slate', bg: '#45596c', text: '#f6f5f0' },
      { name: 'Horizon Blue', bg: '#51697c', text: '#f7f5f0' },
      { name: 'Dusty Sky', bg: '#9cb7cc', text: '#1d2d3b' },
      { name: 'Powder Blue', bg: '#b9d4e7', text: '#1d3242' },
    ],
  },
  {
    id: 'charcoal',
    label: 'Black & Charcoal',
    swatches: [
      { name: 'Obsidian Black', bg: '#181818', text: '#e8d7b3' },
      { name: 'Jet Noir', bg: '#242424', text: '#f2ede4' },
      { name: 'Graphite', bg: '#353535', text: '#ffffff' },
      { name: 'Dark Charcoal', bg: '#474747', text: '#ffffff' },
      { name: 'Smoked Ash', bg: '#5e5e5e', text: '#ffffff' },
      { name: 'Warm Iron', bg: '#6e6a66', text: '#ffffff' },
    ],
  },
  {
    id: 'silver',
    label: 'Silver & Grey',
    swatches: [
      { name: 'Pewter Grey', bg: '#7a7a7a', text: '#ffffff' },
      { name: 'Cool Concrete', bg: '#8e8e8e', text: '#ffffff' },
      { name: 'Warm Stone', bg: '#a9a49c', text: '#23211e' },
      { name: 'Silver Mist', bg: '#c6c6c6', text: '#242424' },
      { name: 'Dove Grey', bg: '#d9d9d9', text: '#262626' },
      { name: 'Cloud Grey', bg: '#ececec', text: '#2b2b2b' },
    ],
  },
  {
    id: 'terracotta',
    label: 'Terracotta & Earthy Tones',
    swatches: [
      { name: 'Sunbaked Terracotta', bg: '#b85a3a', text: '#fdf8f2' },
      { name: 'Burnt Sienna', bg: '#9e4a32', text: '#fdf4ef' },
      { name: 'Clay Rust', bg: '#a95d46', text: '#fdf6f1' },
      { name: 'Amber Ochre', bg: '#b97f4c', text: '#fffaf3' },
      { name: 'Caramel Earth', bg: '#a46c4c', text: '#fffaf4' },
      { name: 'Warm Umber', bg: '#6e4434', text: '#f8efe8' },
    ],
  },
];

/** Flat 12 core swatches preserved for quick selectors. */
export const COVER_PALETTES = [
  { name: 'Ivory Linen', bg: '#f4efe6', text: '#241e1a' },
  { name: 'Espresso', bg: '#261e1a', text: '#f6efe4' },
  { name: 'Royal Burgundy', bg: '#5d2129', text: '#f8e9dc' },
  { name: 'Terracotta', bg: '#b85a3a', text: '#fdf8f2' },
  { name: 'Sage Forest', bg: '#455c4b', text: '#f4f0e8' },
  { name: 'Midnight Navy', bg: '#1c2b42', text: '#f5efe6' },
  { name: 'Dusty Rose', bg: '#e8cbc6', text: '#3a2626' },
  { name: 'Champagne', bg: '#dfd1b6', text: '#2b241c' },
  { name: 'Obsidian', bg: '#181818', text: '#e8d7b3' },
  { name: 'Slate Blue', bg: '#51697c', text: '#f7f5f0' },
  { name: 'Olive Grove', bg: '#5e6243', text: '#f7f3ea' },
  { name: 'Deep Plum', bg: '#43283d', text: '#f5e7ee' },
];

export const PAGE_BLOCK_COLORS = [
  { name: 'Archival Cream', value: '#f6f1e6' },
  { name: 'Pure Bright White', value: '#fbfbfb' },
  { name: 'Warm Ivory', value: '#efe7d6' },
  { name: 'Soft Dove', value: '#e8e6e2' },
];

export const BOOK_DIMENSION_PRESETS = [
  { id: 'portrait-a4', label: 'Portrait A4', width: 210, height: 280, desc: 'Classic travel & wedding' },
  { id: 'standard', label: 'Standard 8×10″', width: 200, height: 250, desc: 'Compact shelf keepsake' },
  { id: 'square', label: 'Square 8.5×8.5″', width: 220, height: 220, desc: 'Instagram & baby albums' },
  { id: 'coffee-table', label: 'Coffee Table L', width: 260, height: 330, desc: 'Statement hardcover edition' },
] as const;

export function getContrastingTextColor(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#241e1a';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? '#241e1a' : '#f7f3ec';
}

export function computeSpineWidthMm(pages: number, binding: 'perfect' | 'layflat'): number {
  const perLeaf = binding === 'layflat' ? 0.62 : 0.16;
  const boards = 6;
  return Math.max(12, Math.min(48, Math.round(boards + (pages / 2) * perLeaf)));
}

export interface OccasionMeta {
  id: OccasionId;
  title: string;
  shortTitle: string;
  subtitle: string;
  defaultTitle: string;
  defaultSubtitle: string;
  coverColor: string;
  textColor: string;
  font: CoverFontId;
  symbol: CoverSymbolId;
  image: string;
  route: string;
}

export const OCCASIONS: OccasionMeta[] = [
  {
    id: 'wedding',
    title: 'Marriage & Wedding',
    shortTitle: 'Wedding',
    subtitle: 'Timeless heirloom albums for vows, pheras, receptions & portraits',
    defaultTitle: 'Aarav & Meera',
    defaultSubtitle: 'THE WEDDING · 2026',
    coverColor: '#f4efe6',
    textColor: '#241e1a',
    font: 'cormorant',
    symbol: 'rings',
    image: '/images/wedding-cover.jpg',
    route: '/collections/romance',
  },
  {
    id: 'anniversary',
    title: 'Anniversary & Love',
    shortTitle: 'Anniversary',
    subtitle: 'Celebrate every chapter, milestone date & quiet memory together',
    defaultTitle: 'Our Story',
    defaultSubtitle: 'FIVE YEARS TOGETHER',
    coverColor: '#5d2129',
    textColor: '#f8e9dc',
    font: 'playfair',
    symbol: 'heart',
    image: '/images/featured/thumb-308.jpg',
    route: '/collections/romance',
  },
  {
    id: 'travel',
    title: 'Travel & Honeymoon',
    shortTitle: 'Travel',
    subtitle: 'From coastal escapes to mountain road trips, beautifully bound',
    defaultTitle: 'Europe Escape',
    defaultSubtitle: 'SUMMER JOURNAL · 2026',
    coverColor: '#1c2b42',
    textColor: '#f5efe6',
    font: 'montserrat',
    symbol: 'compass',
    image: '/images/featured/thumb-162.jpg',
    route: '/collections/travel',
  },
  {
    id: 'baby',
    title: 'Baby & First Year',
    shortTitle: 'Baby',
    subtitle: 'Soft keepsakes for first steps, birthdays & newborn portraits',
    defaultTitle: 'Little Kabir',
    defaultSubtitle: 'CHAPTER ONE',
    coverColor: '#e8cbc6',
    textColor: '#3a2626',
    font: 'caveat',
    symbol: 'sparkle',
    image: '/images/ig-3.jpg',
    route: '/collections/baby',
  },
  {
    id: 'birthday',
    title: 'Birthdays & Milestones',
    shortTitle: 'Birthday',
    subtitle: 'Gift-ready tributes for 18th, 25th, 30th & golden celebrations',
    defaultTitle: 'Thirty & Golden',
    defaultSubtitle: 'BIRTHDAY EDITION',
    coverColor: '#181818',
    textColor: '#e8d7b3',
    font: 'cinzel',
    symbol: 'crown',
    image: '/images/featured/thumb-582.jpg',
    route: '/collections/moments',
  },
  {
    id: 'family',
    title: 'Family & Reunion',
    shortTitle: 'Family',
    subtitle: 'Festivals, Diwali nights, Sunday lunches & generations together',
    defaultTitle: 'Home & Family',
    defaultSubtitle: 'ANNUAL KEEPSAKE',
    coverColor: '#455c4b',
    textColor: '#f4f0e8',
    font: 'lora',
    symbol: 'leaf',
    image: '/images/story-img.jpg',
    route: '/collections/moments',
  },
  {
    id: 'graduation',
    title: 'Graduation & Yearbooks',
    shortTitle: 'Graduation',
    subtitle: 'Preserve campus memories, friends & achievements forever',
    defaultTitle: 'Class of 2026',
    defaultSubtitle: 'FOREVER CHAPTER',
    coverColor: '#51697c',
    textColor: '#f7f5f0',
    font: 'poppins',
    symbol: 'diamond',
    image: '/images/featured/thumb-729.jpg',
    route: '/collections/yearbooks',
  },
  {
    id: 'memorial',
    title: 'Memorial & Tribute',
    shortTitle: 'Memorial',
    subtitle: 'Graceful, archival tribute books honoring cherished lives',
    defaultTitle: 'In Loving Memory',
    defaultSubtitle: 'FOREVER IN OUR HEARTS',
    coverColor: '#261e1a',
    textColor: '#f6efe4',
    font: 'cormorant',
    symbol: 'moon',
    image: '/images/slide-2.jpg',
    route: '/collections/all',
  },
];

export const BRAND_STORY_ITEMS = [
  {
    id: 'craft',
    title: 'Heirloom linen & matte finishes',
    body: 'Every Photobook & Co. keepsake is bound with archival FSC-certified paper and rigid hardcover boards built to stay flat and luminous for decades.',
  },
  {
    id: 'pdf',
    title: 'Instant watermarked PDF proof',
    body: 'Upload your photos, pick 1, 2, 3 or 4 photos per page, and immediately inspect a protected page-by-page PDF preview before placing your order.',
  },
  {
    id: 'text',
    title: 'Your story on every single page',
    body: 'Add dates, vows, travel notes, or handwritten-style captions on every spread — and change fonts, symbols, or cover colors anytime.',
  },
  {
    id: 'concierge',
    title: 'Optional ₹500 full customisation',
    body: 'Prefer a dedicated designer? Add our ₹500 full customisation service for bespoke page layouts, color retouching, and unlimited proof revisions.',
  },
];

export const CRAFT_PILLARS = [
  {
    id: 'printed',
    image: '/images/slide-1.jpg',
    title: 'Museum-grade archival print',
    description: 'True skin tones, rich blacks, and crisp highlights on thick 170gsm silk or 380gsm layflat spreads.',
  },
  {
    id: 'crafted',
    image: '/images/slide-2.jpg',
    title: 'Made for weddings & milestones',
    description: 'Hand-cased hardcovers in curated linen, soft-touch, and matte palettes with foil-inspired symbols.',
  },
  {
    id: 'luxury',
    image: '/images/slide-3.jpg',
    title: 'Unwrap-ready keepsake box',
    description: 'Optional protective gift packaging crafted to turn weddings, anniversaries, and birthdays into heirlooms.',
  },
];

export const TRUSTPILOT_REVIEWS = [
  {
    id: 'r1',
    author: 'Ananya & Rohan K.',
    title: 'Our wedding album feels like art!',
    body: 'We chose Ivory Linen with Cormorant Garamond and the rings motif. Being able to preview the PDF right away and add vows on every spread made it effortless.',
    url: '#',
    rating: 5,
    occasion: 'Wedding Album',
  },
  {
    id: 'r2',
    author: 'Vikram Deshmukh',
    title: 'Worth every rupee for the ₹500 custom service',
    body: 'I opted for full customisation for my parents’ 25th anniversary book. The designer balanced our old scanned family photos with newer phone pictures flawlessly.',
    url: '#',
    rating: 5,
    occasion: 'Anniversary',
  },
  {
    id: 'r3',
    author: 'Sneha Nair',
    title: 'Instant reflow between 2 and 4 photos per page',
    body: 'Uploaded 60 pictures from our Kerala & Europe trip and switched layouts with one click. Printed colours matched my screen and arrived in Bengaluru in 5 days.',
    url: '#',
    rating: 5,
    occasion: 'Travel Journal',
  },
  {
    id: 'r4',
    author: 'Megha & Siddharth',
    title: 'Beautiful baby first-year keepsake',
    body: 'The dusty rose cover with Caveat font and star symbol turned out adorable. Writing little milestone notes under each photo made grandparents emotional!',
    url: '#',
    rating: 5,
    occasion: 'Baby Book',
  },
  {
    id: 'r5',
    author: 'Karthik Iyer',
    title: 'Sharp, sturdy, layflat perfection',
    body: 'The 380gsm layflat pages open completely flat for our panoramic Ladakh landscapes. No crease right down the middle like other printing sites.',
    url: '#',
    rating: 5,
    occasion: 'Travel',
  },
  {
    id: 'r6',
    author: 'Priya Menon',
    title: 'So refreshing compared to clunky editors',
    body: 'Everything feels calm, clean, and modern. Changing cover color, fonts, and captions on every page took less than 20 minutes.',
    url: '#',
    rating: 5,
    occasion: 'Family Keepsake',
  },
];

export const INSTAGRAM_POSTS = [
  { id: 'ig1', src: '/images/ig-1.jpg', caption: 'Jaipur pastel blush edition — Pink City memories', handle: '@photobookandco', likes: '4.2k' },
  { id: 'ig2', src: '/images/ig-2.jpg', caption: 'Udaipur powder blue edition — Lake Palace keepsake', handle: '@photobookandco', likes: '6.8k' },
  { id: 'ig3', src: '/images/ig-3.jpg', caption: 'Goa warm cream edition — coastal weekend journal', handle: '@photobookandco', likes: '3.9k' },
  { id: 'ig4', src: '/images/ig-4.jpg', caption: 'Kerala soft sage edition — backwaters hardcover', handle: '@photobookandco', likes: '5.1k' },
];

export const WHATSAPP_NUMBER = '916301618473';
export const WHATSAPP_DISPLAY = '+91 63016 18473';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Hi Photobook & Co., I would like help with my photobook.'
)}`;

export const SOCIAL_LINKS = [
  { name: 'instagram', url: 'https://instagram.com/photobookandco' },
  { name: 'facebook', url: 'https://facebook.com/photobookandco' },
  { name: 'youtube', url: 'https://youtube.com/@photobookandco' },
  { name: 'pinterest', url: 'https://pinterest.com/photobookandco' },
  { name: 'linkedin', url: 'https://linkedin.com/company/photobookandco' },
  { name: 'whatsapp', url: WHATSAPP_URL },
];

export const FAQ_CATEGORIES = [
  {
    category: 'pdf preview & editing',
    items: [
      {
        q: 'can i download the preview pdf?',
        a: 'No — the instant PDF preview is watermarked and view-only to protect print-ready designs prior to ordering. Once you place your order, your high-resolution master goes straight to our print press.',
      },
      {
        q: 'what if i want to change something after generating the pdf?',
        a: 'You can edit right inside the preview! Change cover color, font, symbol, switch between 1, 2, 3, or 4 images per page, upload more photos, or edit text on any individual page and your PDF proof updates immediately.',
      },
      {
        q: 'what does the ₹500 full customisation option include?',
        a: 'For a flat ₹500 extra per book, our design team crafts bespoke page layouts, pairs custom typography for your occasion, performs color/light balancing on every photo, and shares digital proofs with unlimited tweaks before printing.',
      },
    ],
  },
  {
    category: 'occasions, covers & fonts',
    items: [
      {
        q: 'which occasions do you offer presets for?',
        a: 'We include curated cover presets for Marriage & Wedding, Anniversary, Travel & Honeymoon, Baby & First Year, Birthdays, Family & Reunion, Graduation, and Memorial Tributes.',
      },
      {
        q: 'which fonts are available for book covers?',
        a: 'We offer 16 SIL Open Font License Google Fonts across Serif (Playfair Display, Cormorant Garamond, Bodoni Moda, Libre Baskerville, Lora, Cinzel), Sans-Serif (Montserrat, Poppins, Lato, Raleway), Handwritten (Caveat, Allura, Dancing Script, Great Vibes), and Display (Anton, Bebas Neue) — selectable independently for title, subtitle, date, and top label.',
      },
    ],
  },
  {
    category: 'printing & shipping',
    items: [
      {
        q: 'how long does delivery take across india?',
        a: 'Production takes 2–4 business days. Standard tracked shipping arrives in 4–7 business days (free above ₹6,300). Express air delivery takes 2–3 business days after printing.',
      },
      {
        q: 'what is the difference between perfect bound and layflat?',
        a: 'Perfect bound features a classic bookstore spine on thick 170gsm silk pages. Layflat opens a full 180° flat on ultra-thick 380gsm boards with zero center gutter loss.',
      },
    ],
  },
];

export const POLICY_PAGES: Record<string, { title: string; subtitle: string; sections: { heading: string; text: string }[] }> = {
  orders: {
    title: 'orders & shipping',
    subtitle: 'printing times, tracking, and reliable delivery across India and worldwide.',
    sections: [
      { heading: 'printing & dispatch', text: 'every photobook is custom printed to order in 2–4 business days with quality checks on binding, color accuracy, and cover foil/ink.' },
      { heading: 'estimated delivery times', text: 'standard tracked shipping: 4–7 business days across India. express priority shipping: 2–3 business days. free shipping automatically applies to book orders over ₹6,300.' },
      { heading: 'full customisation timeline', text: 'orders with the ₹500 Full Customisation Service receive a digital proof within 24–48 hours and go to press only after your approval.' },
    ],
  },
  'refund-policy': {
    title: 'refund & reprint policy',
    subtitle: 'backed by our 30-day print quality guarantee.',
    sections: [
      { heading: 'damaged or misprinted books', text: 'if your keepsake arrives damaged or with a printing defect, share a quick photo within 30 days and we will reprint and ship a replacement free.' },
      { heading: 'personalized items', text: 'custom-printed orders cannot be returned for change of mind once sent to press, though our preview system lets you inspect every page before checkout.' },
    ],
  },
  'terms-and-conditions': {
    title: 'terms & conditions',
    subtitle: 'clear, transparent terms for using Photobook & Co.',
    sections: [
      { heading: 'your photos & privacy', text: 'you retain 100% ownership and copyright of every photograph you upload. Preview PDFs are watermarked and non-downloadable.' },
      { heading: 'pricing & full customisation', text: 'the ₹500 Full Customisation Service is a flat add-on per customized book and includes dedicated designer review before print.' },
    ],
  },
  'privacy-policy': {
    title: 'privacy policy',
    subtitle: 'how we handle your photos, drafts, and account preferences.',
    sections: [
      { heading: 'local storage', text: 'in this browser studio, your cart, saved photobook drafts, orders, and preferences are stored locally in your browser.' },
      { heading: 'photo security', text: 'uploaded photos are resized directly inside your browser for smooth, private editing and instant preview generation.' },
    ],
  },
  'cookies-policy': {
    title: 'cookies policy',
    subtitle: 'we use essential storage to keep your drafts and cart safe.',
    sections: [
      { heading: 'essential storage', text: 'required for shopping cart items, saved book projects, selected currency, and account preferences.' },
      { heading: 'your consent', text: 'you may decline optional analytics storage at any time via the consent banner.' },
    ],
  },
};

export const SAMPLE_STUDIO_PHOTOS = [
  { id: 'sp1', url: '/images/wedding-cover.jpg', name: 'wedding-portrait.jpg', caption: 'Our wedding day forever kept' },
  { id: 'sp2', url: '/images/ig-2.jpg', name: 'udaipur-edition.jpg', caption: 'Udaipur Lake Palace keepsake' },
  { id: 'sp3', url: '/images/ig-3.jpg', name: 'goa-edition.jpg', caption: 'Goa coastal weekend memories' },
  { id: 'sp4', url: '/images/ig-4.jpg', name: 'kerala-edition.jpg', caption: 'Kerala backwaters journal' },
  { id: 'sp5', url: '/images/slide-1.jpg', name: 'archival-print.jpg', caption: 'Rich color on silk archival paper' },
  { id: 'sp6', url: '/images/slide-2.jpg', name: 'layflat-pages.jpg', caption: 'Seamless 180° layflat spread' },
  { id: 'sp7', url: '/images/slide-3.jpg', name: 'gift-edition.jpg', caption: 'Unwrapping day memories' },
  { id: 'sp8', url: '/images/story-img.jpg', name: 'travel-trio.jpg', caption: 'Every journey deserves a shelf' },
];

export const SERIES_ORDER = [
  'the travel series',
  'national parks series',
  'stamped series',
  'the travel edit',
  'moments series',
  'romance series',
  'postcard from summer series',
  'summer series',
  'summer edit',
  'honeymoon series',
  'city break series',
  'yearbook series',
  'baby series',
  'gifting series',
  'spring bloom series',
  'autumn series',
  'winter snow series',
  'start from scratch',
];
