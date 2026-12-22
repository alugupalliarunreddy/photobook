export interface ProductPricing {
  base: number;
  baseDiscounted: number;
  discount: number;
  currency: string;
  pages: number;
}

export interface Product {
  id: number;
  documentId?: string;
  title: string;
  defaultTitle: string;
  description: string;
  series: string;
  type: 'custom-photobook' | 'custom-magazine' | string;
  collection: string;
  rating: number;
  numberLeft: number | null;
  isNew: boolean;
  isPredesigned?: boolean;
  priority?: number;
  printboxTheme: string;
  reviewsCount: number;
  pricing: ProductPricing;
  thumbnail: string;
  hoverThumbnail: string;
  images: string[];
}

export type CoverFontId =
  | 'anton'
  | 'bebas'
  | 'bodoni'
  | 'playfair'
  | 'cormorant'
  | 'libre-baskerville'
  | 'lora'
  | 'cinzel'
  | 'montserrat'
  | 'poppins'
  | 'lato'
  | 'raleway'
  | 'caveat'
  | 'allura'
  | 'dancing-script'
  | 'great-vibes';

export type FontCategory = 'serif' | 'sans' | 'script' | 'display';

export type CoverSymbolId =
  | 'none'
  | 'heart'
  | 'rings'
  | 'compass'
  | 'plane'
  | 'sparkle'
  | 'flower'
  | 'leaf'
  | 'crown'
  | 'camera'
  | 'sun'
  | 'moon'
  | 'diamond'
  | 'arch'
  | 'monogram-crest'
  | 'burst';

export type SymbolPosition = 'top' | 'above-title' | 'below-title' | 'bottom';

export type OccasionId =
  | 'wedding'
  | 'anniversary'
  | 'travel'
  | 'baby'
  | 'birthday'
  | 'family'
  | 'graduation'
  | 'memorial';

export type ImagesPerPage = 1 | 2 | 3 | 4;

export type TextAlign = 'left' | 'center' | 'right';
export type VerticalPos = 'top' | 'center' | 'bottom';
export type LogoPosition = 'back' | 'top' | 'bottom-center' | 'bottom-right';
export type LogoStyle = 'monogram' | 'wordmark' | 'imprint' | 'emblem';
export type PhotoFit = 'cover' | 'contain';
export type HardcoverFinish = 'matte' | 'soft-touch' | 'linen';
export type FontWeightValue = 400 | 500 | 600 | 700;

export interface BookConfig {
  pages: number;
  size: 'standard' | 'large';
  binding: 'perfect' | 'layflat';
  finish: HardcoverFinish;
  giftBox: boolean;
  fullCustomization: boolean; // Exact +₹500 extra service
  occasion: OccasionId;
  coverFont: CoverFontId;
  coverSymbol: CoverSymbolId;
  imagesPerPage: ImagesPerPage;
  coverTitle: string;
  coverSubtitle: string;
  coverDate?: string;
  topLabel?: string;
  topLabelEnabled?: boolean;
  bottomText?: string;
  coverColor: string;
  textColor: string;
  coverPhotoUrl?: string;
  // Typography customization (independent per cover text role)
  coverFontWeight?: FontWeightValue;
  coverFontItalic?: boolean;
  coverFontSize?: number; // px on 340px reference cover width
  coverLetterSpacing?: number; // em
  coverTextAlign?: TextAlign;
  coverTextPosition?: VerticalPos;
  coverTextOffsetX?: number; // -90 to +90 fine horizontal offset (px)
  coverTextOffsetY?: number; // -140 to +140 fine vertical offset (px)
  // Subtitle typography
  subtitleFont?: CoverFontId;
  subtitleItalic?: boolean;
  subtitleSize?: number; // px (8 - 22)
  subtitleLetterSpacing?: number; // em
  // Date typography
  dateFont?: CoverFontId;
  dateItalic?: boolean;
  dateSize?: number; // px (8 - 22)
  dateLetterSpacing?: number; // em
  // Top small label typography
  topLabelFont?: CoverFontId;
  topLabelItalic?: boolean;
  topLabelSize?: number; // px (7 - 16)
  topLabelLetterSpacing?: number; // em
  // Decorative symbol customization
  symbolEnabled?: boolean;
  symbolColor?: string;
  symbolSize?: number; // px (14 - 84)
  symbolPosition?: SymbolPosition;
  symbolOffsetY?: number; // -30 to +30 fine offset (%)
  // Logo & decorative branding
  logoEnabled?: boolean;
  logoPosition?: LogoPosition;
  logoSize?: number; // 0.7 - 1.5 scale
  logoStyle?: LogoStyle;
  logoColor?: string;
  logoOffsetY?: number; // -20 to +20 fine offset (%)
  // Independent spine customization
  spineLinked?: boolean;
  spineColor?: string;
  spineText: string;
  spineDate?: string;
  spineFont?: CoverFontId;
  spineTextColor?: string;
  spineFontSize?: number;
  spineTextAlign?: VerticalPos;
  spineTextEnabled?: boolean;
  // Back cover
  backCoverText?: string;
  // Book physical dimensions (mm)
  bookWidth?: number; // e.g. 210
  bookHeight?: number; // e.g. 280
  bookThickness?: number; // e.g. 18-48
  pageBlockColor?: string;
  // Cover photo crop / position
  coverPhotoEnabled?: boolean;
  coverPhotoZoom?: number; // 1 - 2.4
  coverPhotoX?: number; // 0 - 100 (%)
  coverPhotoY?: number; // 0 - 100 (%)
  coverPhotoFit?: PhotoFit;
  coverPhotoRadius?: number; // px
  // 3D view state (persisted per draft)
  rotationX?: number;
  rotationY?: number;
  zoom?: number;
}

export type PageLayout = 'full-bleed' | 'two-up' | 'three-up' | 'four-up' | 'polaroid' | 'text-story';

export interface StudioPhoto {
  id: string;
  url: string;
  name: string;
  caption?: string;
}

export interface StudioPage {
  id: string;
  layout: PageLayout;
  photos: (StudioPhoto | null)[];
  heading?: string;
  body?: string;
  bgColor?: string;
}

export interface SavedProject {
  id: string;
  productId: number;
  productTitle: string;
  series: string;
  type: string;
  thumbnail: string;
  updatedAt: string;
  config: BookConfig;
  pages: StudioPage[];
  photoCount: number;
  unitPrice: number;
  productRoute: string;
}

export interface CartItem {
  id: string;
  kind: 'book' | 'gift-card';
  productId?: number;
  projectId?: string;
  title: string;
  subtitle: string;
  series?: string;
  thumbnail: string;
  unitPrice: number;
  originalPrice?: number;
  quantity: number;
  config?: Partial<BookConfig>;
  giftCard?: {
    amount: number;
    recipientName: string;
    recipientEmail: string;
    senderName: string;
    message: string;
    deliveryDate: string;
  };
  route?: string;
}

export interface OrderRecord {
  id: string;
  date: string;
  status: 'Confirmed' | 'Printing' | 'Shipped' | 'Delivered';
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  currency: CurrencyCode;
  promoCode?: string;
  shippingAddress: {
    name: string;
    email: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
}

export type CurrencyCode = 'INR' | 'USD' | 'GBP' | 'EUR' | 'AUD';

export interface UserAccount {
  name: string;
  email: string;
  phone?: string;
  memberSince: string;
}
