import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Upload,
  Wand2,
  Plus,
  Trash2,
  Copy,
  Save,
  FileText,
  ShoppingBag,
  ArrowLeft,
  Image as ImageIcon,
  Palette,
  LayoutGrid,
  Sparkles,
  Check,
  Lock,
  Grid,
  X,
  Type,
  Stamp,
  BookOpen,
  Ruler,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link2,
  Unlink2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Info,
  Eye,
  EyeOff,
} from 'lucide-react';
import { normalizePageCount, PRICING_CONFIG } from '../config/pricing';
import {
  calculateBookPrice,
  featuredProducts,
  findProductById,
  formatPrice,
  getLoadedCatalog,
  loadCatalog,
} from '../utils/catalog';
import {
  BOOK_DIMENSION_PRESETS,
  CATEGORIZED_COVER_COLORS,
  COVER_PALETTES,
  COVER_SYMBOLS,
  computeSpineWidthMm,
  FAMOUS_FONTS,
  FULL_CUSTOMIZATION_FEE_INR,
  getContrastingTextColor,
  OCCASIONS,
  PAGE_BLOCK_COLORS,
  SAMPLE_STUDIO_PHOTOS,
} from '../data/content';
import { useStore } from '../context/StoreContext';
import { ActionButton } from '../components/ActionButton';
import { Book3D } from '../components/Book3D';
import { CoverSymbolIcon } from '../components/CoverSymbols';
import { ProtectedPdfViewer } from '../components/ProtectedPdfViewer';
import type {
  BookConfig,
  CoverFontId,
  CoverSymbolId,
  FontWeightValue,
  HardcoverFinish,
  ImagesPerPage,
  LogoPosition,
  LogoStyle,
  OccasionId,
  PageLayout,
  PhotoFit,
  Product,
  StudioPage as StudioPageType,
  StudioPhoto,
  SymbolPosition,
  TextAlign,
  VerticalPos,
} from '../types';

type LeftTabId = 'colors' | 'photo' | 'type' | 'logo' | 'spine' | 'size' | 'pages';

const LAYOUT_SLOTS: Record<PageLayout, number> = {
  'full-bleed': 1,
  'two-up': 2,
  'three-up': 3,
  'four-up': 4,
  polaroid: 1,
  'text-story': 0,
};

function layoutForCount(count: ImagesPerPage): PageLayout {
  if (count === 1) return 'full-bleed';
  if (count === 2) return 'two-up';
  if (count === 3) return 'three-up';
  return 'four-up';
}

const createBlankPage = (layout: PageLayout = 'two-up', index = 1): StudioPageType => ({
  id: `pg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  layout,
  photos: Array(LAYOUT_SLOTS[layout]).fill(null),
  heading: layout === 'text-story' ? `Chapter ${index}` : '',
  body:
    layout === 'text-story'
      ? 'Write a note about this moment, a vow, a date, or a memory you never want to forget.'
      : '',
  bgColor: '#ffffff',
});

async function compressImage(file: File, maxDim = 1200, quality = 0.82): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => (typeof r.result === 'string' ? resolve(r.result) : reject(new Error('Invalid')));
    r.onerror = () => reject(new Error('Read error'));
    r.readAsDataURL(file);
  });
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Decode error'));
      el.src = raw;
    });
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.width * scale));
    c.height = Math.max(1, Math.round(img.height * scale));
    const ctx = c.getContext('2d');
    if (!ctx) return raw;
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', quality);
  } catch {
    return raw;
  }
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11.5,
  fontWeight: 700,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
  color: 'var(--ink-soft)',
  marginBottom: 6,
};

const cardStyle: React.CSSProperties = {
  background: '#fafafa',
  border: '1px solid #ececec',
  borderRadius: 12,
  padding: 12,
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};

const segBtn = (active: boolean): React.CSSProperties => ({
  padding: '7px 8px',
  borderRadius: 8,
  border: active ? '1.5px solid var(--dark)' : '1px solid #e2e2e2',
  background: active ? 'var(--dark)' : '#fff',
  color: active ? '#fff' : 'var(--ink)',
  fontSize: 12,
  fontWeight: 600,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  transition: 'all 0.15s ease',
});

function isValidHex(val: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(val.trim());
}

export const StudioPage: React.FC = () => {
  const { productId = '162' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currency, addToCart, saveProject, savedProjects, showToast } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverFileInputRef = useRef<HTMLInputElement>(null);

  const resumeId = searchParams.get('project');
  const existingProject = useMemo(
    () => (resumeId ? savedProjects.find((p) => p.id === resumeId) : undefined),
    [resumeId, savedProjects]
  );

  const occParam = searchParams.get('occasion') as OccasionId | null;
  const occasionMeta = OCCASIONS.find((o) => o.id === occParam) || OCCASIONS[0];

  const [catalog, setCatalog] = useState<Product[]>(() => getLoadedCatalog());
  useEffect(() => {
    let active = true;
    loadCatalog().then((items) => {
      if (active) setCatalog(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const product = useMemo(
    () => findProductById(existingProject?.productId || productId, catalog) || featuredProducts[0],
    [existingProject, productId, catalog]
  );

  const [projectId] = useState(() => existingProject?.id || `proj-${Date.now()}`);

  const [config, setConfig] = useState<BookConfig>(() => {
    const initialPages = normalizePageCount(Number(searchParams.get('pages')) || PRICING_CONFIG.minPages);
    const initialBinding = (searchParams.get('binding') as BookConfig['binding']) || 'layflat';
    const isParisDefault = !occParam && product.title.toLowerCase().includes('paris');
    const isSampleMockup = product.thumbnail.includes('/images/featured/thumb-');
    const defaultTitle =
      searchParams.get('title') || (occParam ? occasionMeta.defaultTitle : isParisDefault ? 'PARIS' : product.title);
    const defaultColor = isParisDefault ? '#f8bed1' : occasionMeta.coverColor;
    const defaultText = isParisDefault ? '#ffffff' : occasionMeta.textColor;
    const defaultFont: CoverFontId = isParisDefault ? 'anton' : occasionMeta.font;
    const defaultSymbol: CoverSymbolId = isParisDefault ? 'arch' : occasionMeta.symbol;

    const base: BookConfig = {
      pages: initialPages,
      size: (searchParams.get('size') as BookConfig['size']) || 'standard',
      binding: initialBinding,
      finish: (searchParams.get('finish') as HardcoverFinish) || (isParisDefault ? 'matte' : 'linen'),
      giftBox: searchParams.get('giftBox') === 'true',
      fullCustomization: searchParams.get('fullCustom') === 'true',
      occasion: occParam || (isParisDefault ? 'travel' : occasionMeta.id),
      coverFont: defaultFont,
      coverSymbol: defaultSymbol,
      imagesPerPage: 2,
      coverTitle: defaultTitle,
      coverSubtitle: '',
      coverDate: '',
      topLabel: isParisDefault ? 'THE TRAVEL EDITION' : 'HANDCRAFTED EDITION',
      topLabelEnabled: false,
      bottomText: '',
      coverColor: defaultColor,
      textColor: defaultText,
      coverPhotoUrl: isSampleMockup ? SAMPLE_STUDIO_PHOTOS[0].url : product.thumbnail,
      coverFontWeight: isParisDefault ? 400 : 700,
      coverFontItalic: false,
      coverFontSize: isParisDefault ? 74 : 44,
      coverLetterSpacing: isParisDefault ? 0.025 : 0.01,
      coverTextAlign: 'center',
      coverTextPosition: 'center',
      coverTextOffsetX: 0,
      coverTextOffsetY: 0,
      subtitleFont: 'montserrat',
      subtitleItalic: false,
      subtitleSize: 10,
      subtitleLetterSpacing: 0.18,
      dateFont: 'montserrat',
      dateItalic: false,
      dateSize: 11,
      dateLetterSpacing: 0.2,
      topLabelFont: 'montserrat',
      topLabelItalic: false,
      topLabelSize: 8.5,
      topLabelLetterSpacing: 0.24,
      symbolEnabled: false,
      symbolColor: defaultText,
      symbolSize: isParisDefault ? 68 : 44,
      symbolPosition: 'below-title',
      symbolOffsetY: 0,
      logoEnabled: true,
      logoPosition: 'back',
      logoSize: 1,
      logoStyle: 'wordmark',
      logoColor: defaultText,
      logoOffsetY: 0,
      spineLinked: true,
      spineColor: defaultColor,
      spineText: defaultTitle,
      spineDate: '2026',
      spineFont: defaultFont,
      spineTextColor: defaultText,
      spineFontSize: 13,
      spineTextAlign: 'center',
      spineTextEnabled: true,
      backCoverText: 'Printed with archival care by Photobook & Co.',
      bookWidth: 210,
      bookHeight: 280,
      bookThickness: computeSpineWidthMm(initialPages, initialBinding),
      pageBlockColor: '#f6f1e6',
      coverPhotoEnabled: false,
      coverPhotoZoom: 1,
      coverPhotoX: 50,
      coverPhotoY: 50,
      coverPhotoFit: 'cover',
      coverPhotoRadius: 6,
      rotationX: -8,
      rotationY: 26,
      zoom: 1,
    };

    if (!existingProject?.config) return base;
    return {
      ...base,
      ...existingProject.config,
      spineLinked: existingProject.config.spineLinked ?? true,
      spineColor: existingProject.config.spineColor || existingProject.config.coverColor || base.coverColor,
      spineTextColor: existingProject.config.spineTextColor || existingProject.config.textColor || base.textColor,
      spineTextEnabled: existingProject.config.spineTextEnabled ?? true,
      coverPhotoEnabled: existingProject.config.coverPhotoEnabled ?? false,
      coverPhotoZoom: existingProject.config.coverPhotoZoom ?? 1,
      coverPhotoX: existingProject.config.coverPhotoX ?? 50,
      coverPhotoY: existingProject.config.coverPhotoY ?? 50,
      coverPhotoFit: existingProject.config.coverPhotoFit ?? 'cover',
      coverPhotoRadius: existingProject.config.coverPhotoRadius ?? 6,
      coverTextOffsetX: existingProject.config.coverTextOffsetX ?? 0,
      coverTextOffsetY: existingProject.config.coverTextOffsetY ?? 0,
      coverTextPosition: existingProject.config.coverTextPosition ?? 'center',
      symbolEnabled: existingProject.config.symbolEnabled ?? false,
      symbolSize: existingProject.config.symbolSize ?? 44,
      symbolPosition: existingProject.config.symbolPosition ?? 'below-title',
      symbolOffsetY: existingProject.config.symbolOffsetY ?? 0,
      logoEnabled: existingProject.config.logoEnabled ?? true,
      logoPosition: existingProject.config.logoPosition ?? 'back',
      logoSize: existingProject.config.logoSize ?? 1,
      logoStyle: existingProject.config.logoStyle ?? 'wordmark',
      logoOffsetY: existingProject.config.logoOffsetY ?? 0,
      topLabelEnabled: existingProject.config.topLabelEnabled ?? false,
      bookWidth: existingProject.config.bookWidth ?? 210,
      bookHeight: existingProject.config.bookHeight ?? 280,
      bookThickness:
        existingProject.config.bookThickness ??
        computeSpineWidthMm(existingProject.config.pages || initialPages, existingProject.config.binding || initialBinding),
      pageBlockColor: existingProject.config.pageBlockColor || '#f6f1e6',
      rotationX: existingProject.config.rotationX ?? -8,
      rotationY: existingProject.config.rotationY ?? 26,
      zoom: existingProject.config.zoom ?? 1,
    };
  });

  const [trayPhotos, setTrayPhotos] = useState<StudioPhoto[]>(SAMPLE_STUDIO_PHOTOS);
  const [pages, setPages] = useState<StudioPageType[]>(() =>
    existingProject?.pages?.length
      ? existingProject.pages
      : [
          createBlankPage('full-bleed', 1),
          createBlankPage('two-up', 2),
          createBlankPage('three-up', 3),
          createBlankPage('four-up', 4),
          createBlankPage('text-story', 5),
        ]
  );

  const [activePageIdx, setActivePageIdx] = useState<number>(-1);
  const [leftTab, setLeftTab] = useState<LeftTabId>('colors');
  const [activeColorCategory, setActiveColorCategory] = useState<string>('all');
  const [typeTarget, setTypeTarget] = useState<'title' | 'subtitle' | 'date' | 'topLabel'>('title');
  const [fontCategory, setFontCategory] = useState<'all' | 'serif' | 'sans' | 'script' | 'display'>('all');
  const [customHexInput, setCustomHexInput] = useState(config.coverColor);
  const [spineHexInput, setSpineHexInput] = useState(config.spineColor || config.coverColor);
  const [hoveredSwatch, setHoveredSwatch] = useState<{ name: string; bg: string; verified?: boolean } | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<{ pageIdx: number; slotIdx: number } | null>(null);
  const [pdfOpen, setPdfOpen] = useState(false);
  const [mobileControlsOpen, setMobileControlsOpen] = useState(true);

  useEffect(() => {
    setCustomHexInput(config.coverColor);
  }, [config.coverColor]);

  useEffect(() => {
    setSpineHexInput(config.spineColor || config.coverColor);
  }, [config.spineColor, config.coverColor]);

  const activeFont = useMemo(
    () => FAMOUS_FONTS.find((f) => f.id === config.coverFont) || FAMOUS_FONTS[0],
    [config.coverFont]
  );

  const effectivePages = normalizePageCount(config.pages);
  const spineMm = config.bookThickness ?? computeSpineWidthMm(effectivePages, config.binding);
  const widthMm = config.bookWidth ?? 210;
  const heightMm = config.bookHeight ?? 280;

  const { unitPrice, originalPrice } = calculateBookPrice(product, {
    ...config,
    pages: effectivePages,
  });

  const usedPhotosCount = pages.reduce((sum, pg) => sum + pg.photos.filter(Boolean).length, 0);
  const activeSwatchName = useMemo(() => {
    for (const cat of CATEGORIZED_COVER_COLORS) {
      const hit = cat.swatches.find((s) => s.bg.toLowerCase() === config.coverColor.toLowerCase());
      if (hit) return hit;
    }
    return null;
  }, [config.coverColor]);

  const patchConfig = (patch: Partial<BookConfig>, focusCover = false) => {
    setConfig((prev) => ({ ...prev, ...patch }));
    if (focusCover) setActivePageIdx(-1);
  };

  const applyCoverColor = (bg: string, text?: string) => {
    const resolvedText = text || getContrastingTextColor(bg);
    setConfig((prev) => ({
      ...prev,
      coverColor: bg,
      textColor: resolvedText,
      logoColor: resolvedText,
      symbolColor: resolvedText,
      spineLinked: true,
      spineColor: bg,
      spineTextColor: resolvedText,
    }));
    setActivePageIdx(-1);
  };

  const ingestFiles = (files: FileList | null, setAsCover = false) => {
    if (!files || files.length === 0) return;
    const imgs = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (imgs.length === 0) {
      showToast('please select JPG, PNG, or WebP images');
      return;
    }
    void Promise.all(
      imgs.map(async (file) => ({
        id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        url: await compressImage(file),
        name: file.name,
        caption: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
      }))
    ).then((added) => {
      setTrayPhotos((prev) => [...added, ...prev]);
      if (setAsCover && added[0]) {
        patchConfig(
          {
            coverPhotoUrl: added[0].url,
            coverPhotoEnabled: true,
            coverPhotoZoom: 1,
            coverPhotoX: 50,
            coverPhotoY: 50,
          },
          true
        );
        showToast(`updated cover photo to ${added[0].name}`);
      } else {
        showToast(`added ${added.length} photo${added.length > 1 ? 's' : ''} to tray`);
      }
    });
  };

  const assignPhoto = (photo: StudioPhoto) => {
    if (activePageIdx < 0) {
      patchConfig(
        {
          coverPhotoUrl: photo.url,
          coverPhotoEnabled: true,
          coverPhotoZoom: 1,
          coverPhotoX: 50,
          coverPhotoY: 50,
        },
        true
      );
      showToast(`set ${photo.name} as cover photo`);
      return;
    }
    setPages((prev) =>
      prev.map((pg, i) => {
        if (i !== activePageIdx) return pg;
        const photosCopy = [...pg.photos];
        if (photosCopy.length === 0) {
          return { ...pg, layout: 'full-bleed', photos: [photo] };
        }
        let target =
          selectedSlot && selectedSlot.pageIdx === i
            ? selectedSlot.slotIdx
            : photosCopy.findIndex((p) => !p);
        if (target < 0 || target >= photosCopy.length) target = 0;
        photosCopy[target] = photo;
        return { ...pg, photos: photosCopy };
      })
    );
    setSelectedSlot(null);
  };

  const reflowAllPages = (perPage: ImagesPerPage) => {
    const existingPhotos = pages.flatMap((p) => p.photos.filter(Boolean) as StudioPhoto[]);
    const pool = existingPhotos.length > 0 ? existingPhotos : trayPhotos;
    const newPages: StudioPageType[] = [];
    for (let i = 0; i < pool.length; i += perPage) {
      const idx = Math.floor(i / perPage);
      const slice = pool.slice(i, i + perPage);
      const padded: (StudioPhoto | null)[] = [...slice];
      while (padded.length < perPage) padded.push(null);
      newPages.push({
        id: `rf-${Date.now()}-${idx}`,
        layout: layoutForCount(perPage),
        photos: padded,
        heading: pages[idx]?.heading || '',
        body: pages[idx]?.body || '',
        bgColor: '#ffffff',
      });
    }
    setConfig((prev) => ({ ...prev, imagesPerPage: perPage }));
    setPages(newPages.length > 0 ? newPages : [createBlankPage(layoutForCount(perPage), 1)]);
    showToast(`reflowed book to ${perPage} photo${perPage > 1 ? 's' : ''} per page`);
  };

  const autoFillBook = () => {
    let cursor = 0;
    setPages((prev) =>
      prev.map((pg) => {
        if (pg.layout === 'text-story') return pg;
        return {
          ...pg,
          photos: pg.photos.map(() => {
            const ph = trayPhotos[cursor % trayPhotos.length];
            cursor += 1;
            return ph;
          }),
        };
      })
    );
    showToast('auto-filled all pages with your photos!');
  };

  const changePageLayout = (layout: PageLayout) => {
    if (activePageIdx < 0) return;
    setPages((prev) =>
      prev.map((old, i) => {
        if (i !== activePageIdx) return old;
        const kept = old.photos.filter(Boolean) as StudioPhoto[];
        const count = LAYOUT_SLOTS[layout];
        return {
          ...old,
          layout,
          photos: Array.from({ length: count }, (_, idx) => kept[idx] || null),
        };
      })
    );
  };

  const updatePageText = (pageIdx: number, field: 'heading' | 'body', value: string) => {
    setPages((prev) => prev.map((p, i) => (i === pageIdx ? { ...p, [field]: value } : p)));
  };

  const applyOccasion = (id: OccasionId) => {
    const occ = OCCASIONS.find((o) => o.id === id);
    if (!occ) return;
    setConfig((prev) => ({
      ...prev,
      occasion: occ.id,
      coverColor: occ.coverColor,
      textColor: occ.textColor,
      coverFont: occ.font,
      coverSymbol: occ.symbol,
      coverTitle: occ.defaultTitle,
      coverSubtitle: occ.defaultSubtitle,
      spineText: occ.defaultTitle,
      spineFont: occ.font,
      logoColor: occ.textColor,
      symbolColor: occ.textColor,
      ...(prev.spineLinked !== false ? { spineColor: occ.coverColor, spineTextColor: occ.textColor } : {}),
    }));
    setActivePageIdx(-1);
  };

  const handleSave = () =>
    saveProject({
      id: projectId,
      productId: product.id,
      productTitle: config.coverTitle || product.title,
      series: config.occasion,
      type: product.defaultTitle,
      thumbnail: config.coverPhotoUrl || product.thumbnail,
      updatedAt: new Date().toISOString(),
      config: { ...config, pages: effectivePages },
      pages,
      photoCount: usedPhotosCount,
      unitPrice,
      productRoute: `/studio/${product.id}?project=${projectId}`,
    });

  const handleAddToCart = () => {
    handleSave();
    addToCart({
      id: `studio-${projectId}`,
      kind: 'book',
      productId: product.id,
      projectId,
      title: config.coverTitle || product.title,
      subtitle: `${config.occasion} · ${effectivePages}p · ${widthMm}×${heightMm}mm · ${spineMm}mm spine · ${activeFont.name}${config.fullCustomization ? ' · + Full Customisation' : ''}${config.giftBox ? ' · + Gift Box' : ''}`,
      series: `${config.occasion} collection`,
      thumbnail: config.coverPhotoUrl || product.thumbnail,
      unitPrice,
      originalPrice,
      quantity: 1,
      config: { ...config, pages: effectivePages },
      route: `/studio/${product.id}?project=${projectId}`,
    });
    setPdfOpen(false);
    navigate('/cart');
  };

  const activePage = activePageIdx >= 0 ? pages[activePageIdx] : null;
  const coverImg = config.coverPhotoUrl || product.thumbnail;
  const effectiveSpineColor = config.spineLinked === false && config.spineColor ? config.spineColor : config.coverColor;

  const visibleCategories =
    activeColorCategory === 'all'
      ? CATEGORIZED_COVER_COLORS
      : CATEGORIZED_COVER_COLORS.filter((c) => c.id === activeColorCategory);

  const LEFT_TABS: { id: LeftTabId; icon: React.ReactNode; label: string }[] = [
    { id: 'colors', icon: <Palette size={15} />, label: 'Colors' },
    { id: 'photo', icon: <ImageIcon size={15} />, label: 'Photo' },
    { id: 'type', icon: <Type size={15} />, label: 'Type' },
    { id: 'logo', icon: <Stamp size={15} />, label: 'Logo' },
    { id: 'spine', icon: <BookOpen size={15} />, label: 'Spine' },
    { id: 'size', icon: <Ruler size={15} />, label: 'Size' },
    { id: 'pages', icon: <LayoutGrid size={15} />, label: 'Pages' },
  ];

  return (
    <div style={{ minHeight: 'calc(100vh - 104px)', display: 'flex', flexDirection: 'column', background: '#f4f4f4' }}>
      {/* Top Studio Toolbar */}
      <div
        className="studio-topbar"
        style={{
          background: '#fff',
          borderBottom: '1px solid var(--border)',
          padding: '10px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 13,
              padding: '6px 12px',
              borderRadius: 999,
              background: 'var(--pebble)',
              border: '1px solid var(--border)',
              flexShrink: 0,
            }}
          >
            <ArrowLeft size={14} /> Home
          </Link>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 17,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {config.coverTitle || 'Untitled Book'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              {config.occasion} · {widthMm}×{heightMm}mm · {spineMm}mm spine · {pages.length} spreads · {usedPhotosCount} photos
              {config.fullCustomization ? ' · Full Custom (+₹500)' : ''}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={autoFillBook}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 999,
              background: 'var(--gold-soft)',
              border: '1px solid #e4cfa3',
              fontSize: 12.5,
              fontWeight: 600,
              color: '#5a4518',
            }}
          >
            <Wand2 size={14} /> Auto-fill
          </button>
          <button
            type="button"
            onClick={handleSave}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '8px 14px',
              borderRadius: 999,
              border: '1px solid var(--border)',
              background: '#fff',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            <Save size={14} /> Save Draft
          </button>
          <ActionButton variant="accent" size="xsm" onClick={() => setPdfOpen(true)}>
            <FileText size={14} /> PDF Proof
          </ActionButton>
          <ActionButton variant="dark" size="xsm" onClick={handleAddToCart}>
            <ShoppingBag size={14} /> Order · {formatPrice(unitPrice, currency)}
          </ActionButton>
        </div>
      </div>

      {/* Main 3-Column Responsive Workspace */}
      <div className="studio-workspace">
        {/* LEFT PANEL: Customization Controls */}
        <aside className="studio-left-panel">
          {/* Mobile collapse header */}
          <button
            type="button"
            className="studio-mobile-toggle"
            onClick={() => setMobileControlsOpen((v) => !v)}
          >
            <span style={{ fontWeight: 700, fontSize: 13.5 }}>
              Customize Book ({LEFT_TABS.find((t) => t.id === leftTab)?.label})
            </span>
            {mobileControlsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          <div className={`studio-left-body ${mobileControlsOpen ? 'open' : 'collapsed'}`}>
            {/* 7-tab selector */}
            <div
              role="tablist"
              aria-label="Photobook customization sections"
              className="no-scrollbar"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, minmax(46px, 1fr))',
                borderBottom: '1px solid var(--border)',
                overflowX: 'auto',
                background: '#fff',
                flexShrink: 0,
              }}
            >
              {LEFT_TABS.map((t) => {
                const active = leftTab === t.id;
                return (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => {
                      setLeftTab(t.id);
                      if (t.id === 'spine') {
                        setActivePageIdx(-1);
                      } else if (t.id === 'colors' || t.id === 'type' || t.id === 'logo' || t.id === 'size') {
                        setActivePageIdx(-1);
                      }
                    }}
                    style={{
                      padding: '10px 2px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 3,
                      fontSize: 10.5,
                      fontWeight: active ? 700 : 500,
                      color: active ? 'var(--shutter)' : 'var(--muted)',
                      borderBottom: active ? '2.5px solid var(--shutter)' : '2.5px solid transparent',
                      background: active ? '#fafafa' : '#fff',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t.icon}
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="studio-left-scroll">
              {/* 1. COLORS TAB */}
              {leftTab === 'colors' && (
                <>
                  <div>
                    <label style={labelStyle}>Occasion Preset</label>
                    <select
                      className="pix-input"
                      value={config.occasion}
                      onChange={(e) => applyOccasion(e.target.value as OccasionId)}
                    >
                      {OCCASIONS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Active swatch readout */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid #e6e6e6',
                      background: '#fafafa',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 7,
                          background: hoveredSwatch?.bg || config.coverColor,
                          border: '1px solid rgba(0,0,0,0.16)',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {hoveredSwatch?.name || activeSwatchName?.name || 'Custom Color'}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'monospace' }}>
                          {(hoveredSwatch?.bg || config.coverColor).toUpperCase()}
                          {(hoveredSwatch?.verified ?? activeSwatchName?.verifiedSiteToken) ? ' · Verified site token' : ''}
                        </div>
                      </div>
                    </div>
                    <input
                      type="color"
                      aria-label="Pick custom cover color"
                      value={isValidHex(config.coverColor) ? config.coverColor : '#f4efe6'}
                      onChange={(e) => applyCoverColor(e.target.value)}
                      style={{ width: 28, height: 28, border: 'none', background: 'none', cursor: 'pointer', flexShrink: 0 }}
                    />
                  </div>

                  {/* Custom HEX input */}
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      className="pix-input"
                      aria-label="Custom cover HEX value"
                      value={customHexInput}
                      placeholder="#f4efe6"
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomHexInput(val);
                        if (isValidHex(val)) applyCoverColor(val);
                      }}
                      style={{ fontFamily: 'monospace', fontSize: 12.5, padding: '8px 10px' }}
                    />
                    <button
                      type="button"
                      onClick={() => applyCoverColor(config.coverColor, getContrastingTextColor(config.coverColor))}
                      style={{
                        ...segBtn(false),
                        padding: '8px 10px',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      Auto Ink
                    </button>
                  </div>

                  {/* Category filter chips */}
                  <div>
                    <label style={labelStyle}>Color Category</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      <button
                        type="button"
                        onClick={() => setActiveColorCategory('all')}
                        style={{ ...segBtn(activeColorCategory === 'all'), padding: '4px 9px', fontSize: 11, borderRadius: 999 }}
                      >
                        All ({CATEGORIZED_COVER_COLORS.reduce((s, c) => s + c.swatches.length, 0)})
                      </button>
                      {CATEGORIZED_COVER_COLORS.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setActiveColorCategory(cat.id)}
                          style={{ ...segBtn(activeColorCategory === cat.id), padding: '4px 9px', fontSize: 11, borderRadius: 999 }}
                        >
                          {cat.label.split(' & ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Categorized realistic hardcover swatch cards */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {visibleCategories.map((cat) => (
                      <div key={cat.id}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: 7,
                            paddingBottom: 4,
                            borderBottom: '1px solid #efefef',
                          }}
                        >
                          <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--shutter)' }}>
                            {cat.label}
                          </span>
                          <span style={{ fontSize: 10, color: 'var(--muted)' }}>
                            {cat.swatches.length} shades
                          </span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
                          {cat.swatches.map((sw) => {
                            const selected = config.coverColor.toLowerCase() === sw.bg.toLowerCase();
                            return (
                              <button
                                key={`${cat.id}-${sw.name}-${sw.bg}`}
                                type="button"
                                title={`${sw.name} (${sw.bg.toUpperCase()})`}
                                aria-label={`${sw.name} ${sw.bg}`}
                                aria-pressed={selected}
                                onMouseEnter={() =>
                                  setHoveredSwatch({ name: sw.name, bg: sw.bg, verified: sw.verifiedSiteToken })
                                }
                                onMouseLeave={() => setHoveredSwatch(null)}
                                onClick={() => applyCoverColor(sw.bg, sw.text)}
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 5,
                                  padding: 5,
                                  borderRadius: 10,
                                  background: selected ? '#f6f4f0' : '#fff',
                                  border: selected ? '1.5px solid var(--shutter)' : '1px solid #e7e5e2',
                                  boxShadow: selected ? '0 3px 10px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.03)',
                                  textAlign: 'left',
                                  transition: 'all 0.16s ease',
                                }}
                              >
                                {/* Realistic mini hardcover cloth swatch with subtle spine crease */}
                                <span
                                  style={{
                                    width: '100%',
                                    height: 36,
                                    borderRadius: '3px 6px 6px 3px',
                                    backgroundColor: sw.bg,
                                    backgroundImage:
                                      'linear-gradient(90deg, rgba(0,0,0,0.14) 0px, rgba(255,255,255,0.22) 7px, rgba(0,0,0,0.06) 11px, rgba(0,0,0,0) 16px), linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 50%, rgba(0,0,0,0.06) 100%)',
                                    border: '1px solid rgba(0,0,0,0.09)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'flex-end',
                                    paddingRight: 7,
                                    position: 'relative',
                                  }}
                                >
                                  {selected && (
                                    <span
                                      style={{
                                        width: 18,
                                        height: 18,
                                        borderRadius: '50%',
                                        background: 'rgba(255,255,255,0.9)',
                                        color: '#241e1a',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                                      }}
                                    >
                                      <Check size={11} strokeWidth={3} />
                                    </span>
                                  )}
                                </span>
                                <span style={{ padding: '0 2px 1px', minWidth: 0 }}>
                                  <span
                                    style={{
                                      display: 'block',
                                      fontSize: 11,
                                      fontWeight: 600,
                                      color: 'var(--shutter)',
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      lineHeight: 1.25,
                                    }}
                                  >
                                    {sw.name}
                                  </span>
                                  <span
                                    style={{
                                      display: 'block',
                                      fontSize: 9.5,
                                      fontFamily: 'monospace',
                                      color: 'var(--muted)',
                                      letterSpacing: '0.02em',
                                    }}
                                  >
                                    {sw.bg.toUpperCase()}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Transparent sourcing note */}
                  <div
                    style={{
                      display: 'flex',
                      gap: 7,
                      padding: '9px 10px',
                      borderRadius: 9,
                      background: 'var(--sunbeam)',
                      border: '1px solid #ece3cb',
                      fontSize: 11,
                      color: '#5a5040',
                      lineHeight: 1.4,
                    }}
                  >
                    <Info size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>
                      Original curated Photobook &amp; Co. hardcover colour values inspired by modern minimalist bookbinding aesthetics. Spine automatically matches your chosen cover colour.
                    </span>
                  </div>
                </>
              )}

              {/* 2. PHOTO COVER TAB */}
              {leftTab === 'photo' && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ ...labelStyle, marginBottom: 0 }}>Cover Photograph</span>
                    <button
                      type="button"
                      onClick={() => patchConfig({ coverPhotoEnabled: !(config.coverPhotoEnabled ?? true) }, true)}
                      style={segBtn(config.coverPhotoEnabled ?? true)}
                    >
                      {(config.coverPhotoEnabled ?? true) ? <Eye size={13} /> : <EyeOff size={13} />}
                      {(config.coverPhotoEnabled ?? true) ? 'Shown' : 'Hidden'}
                    </button>
                  </div>

                  <div
                    onClick={() => coverFileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      ingestFiles(e.dataTransfer.files, true);
                    }}
                    style={{
                      border: '1.5px dashed #c8c8c8',
                      background: '#fafafa',
                      borderRadius: 12,
                      padding: 14,
                      textAlign: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <Upload size={20} color="var(--dark)" style={{ margin: '0 auto 5px' }} />
                    <div style={{ fontWeight: 700, fontSize: 13 }}>Upload / Replace Cover Photo</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>JPG, PNG or WebP · keeps aspect ratio</div>
                    <input
                      ref={coverFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      hidden
                      onChange={(e) => ingestFiles(e.target.files, true)}
                    />
                  </div>

                  <div style={cardStyle}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => patchConfig({ coverPhotoFit: 'cover' as PhotoFit }, true)}
                        style={{ ...segBtn((config.coverPhotoFit ?? 'cover') === 'cover'), flex: 1 }}
                      >
                        Fill (Cover)
                      </button>
                      <button
                        type="button"
                        onClick={() => patchConfig({ coverPhotoFit: 'contain' as PhotoFit }, true)}
                        style={{ ...segBtn(config.coverPhotoFit === 'contain'), flex: 1 }}
                      >
                        Fit (Whole)
                      </button>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Crop Zoom</span>
                        <strong>{Math.round((config.coverPhotoZoom ?? 1) * 100)}%</strong>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={2.4}
                        step={0.05}
                        value={config.coverPhotoZoom ?? 1}
                        onChange={(e) => patchConfig({ coverPhotoZoom: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 3 }}>
                          <span>Pan X</span>
                          <span>{config.coverPhotoX ?? 50}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={config.coverPhotoX ?? 50}
                          onChange={(e) => patchConfig({ coverPhotoX: Number(e.target.value) }, true)}
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 3 }}>
                          <span>Pan Y</span>
                          <span>{config.coverPhotoY ?? 50}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={config.coverPhotoY ?? 50}
                          onChange={(e) => patchConfig({ coverPhotoY: Number(e.target.value) }, true)}
                          style={{ width: '100%' }}
                        />
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Corner Radius</span>
                        <strong>{config.coverPhotoRadius ?? 6}px</strong>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={24}
                        value={config.coverPhotoRadius ?? 6}
                        onChange={(e) => patchConfig({ coverPhotoRadius: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        onClick={() =>
                          patchConfig(
                            { coverPhotoZoom: 1, coverPhotoX: 50, coverPhotoY: 50, coverPhotoRadius: 6, coverPhotoFit: 'cover' },
                            true
                          )
                        }
                        style={{ ...segBtn(false), flex: 1 }}
                      >
                        <RotateCcw size={12} /> Reset Crop
                      </button>
                      <button
                        type="button"
                        onClick={() => patchConfig({ coverPhotoEnabled: false }, true)}
                        style={{ ...segBtn(false), flex: 1, color: 'var(--danger)' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Shared Photo Tray */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ ...labelStyle, marginBottom: 0 }}>Photo Tray</span>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        style={{ fontSize: 11.5, fontWeight: 700, textDecoration: 'underline' }}
                      >
                        + Add batch
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        hidden
                        onChange={(e) => ingestFiles(e.target.files, false)}
                      />
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 8 }}>
                      Click any photo to place on <strong>{activePageIdx < 0 ? 'Front Cover' : `Page ${activePageIdx + 1}`}</strong>:
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                      {trayPhotos.map((ph) => (
                        <button
                          key={ph.id}
                          type="button"
                          onClick={() => assignPhoto(ph)}
                          style={{
                            aspectRatio: '1 / 1',
                            borderRadius: 8,
                            overflow: 'hidden',
                            border: '1px solid var(--border)',
                            padding: 0,
                          }}
                        >
                          <img src={ph.url} alt={ph.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* 3. TYPOGRAPHY TAB */}
              {leftTab === 'type' && (
                <>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ ...labelStyle, marginBottom: 0 }}>Top Subtle Label</span>
                      <button
                        type="button"
                        onClick={() => patchConfig({ topLabelEnabled: !(config.topLabelEnabled ?? true) }, true)}
                        style={{ ...segBtn(config.topLabelEnabled ?? true), padding: '3px 8px', fontSize: 11 }}
                      >
                        {(config.topLabelEnabled ?? true) ? 'Shown' : 'Hidden'}
                      </button>
                    </div>
                    <input
                      className="pix-input"
                      placeholder="e.g. THE TRAVEL EDITION"
                      value={config.topLabel ?? ''}
                      onChange={(e) => patchConfig({ topLabel: e.target.value }, true)}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Main Book Title</label>
                    <input
                      className="pix-input"
                      value={config.coverTitle}
                      onChange={(e) => patchConfig({ coverTitle: e.target.value }, true)}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Subtitle (optional)</label>
                    <input
                      className="pix-input"
                      value={config.coverSubtitle}
                      onChange={(e) => patchConfig({ coverSubtitle: e.target.value }, true)}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Cover Date (optional)</label>
                    <input
                      className="pix-input"
                      placeholder="e.g. OCTOBER 2026"
                      value={config.coverDate || ''}
                      onChange={(e) => patchConfig({ coverDate: e.target.value }, true)}
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Bottom Text (optional)</label>
                    <input
                      className="pix-input"
                      placeholder="e.g. VOL. 01"
                      value={config.bottomText || ''}
                      onChange={(e) => patchConfig({ bottomText: e.target.value }, true)}
                    />
                  </div>

                  {/* FRONT COVER FONT POSITION — always visible near top of Type tab */}
                  <div style={cardStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ ...labelStyle, marginBottom: 0 }}>Front Cover Text Position</span>
                      <button
                        type="button"
                        onClick={() =>
                          patchConfig(
                            { coverTextPosition: 'center', coverTextAlign: 'center', coverTextOffsetX: 0, coverTextOffsetY: 0 },
                            true
                          )
                        }
                        style={{ ...segBtn(false), padding: '3px 8px', fontSize: 10.5 }}
                      >
                        <RotateCcw size={11} /> Reset
                      </button>
                    </div>

                    {/* 3×3 quick anchor grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                      {([
                        { v: 'top', h: 'left', label: 'Top L' },
                        { v: 'top', h: 'center', label: 'Top C' },
                        { v: 'top', h: 'right', label: 'Top R' },
                        { v: 'center', h: 'left', label: 'Mid L' },
                        { v: 'center', h: 'center', label: 'Center' },
                        { v: 'center', h: 'right', label: 'Mid R' },
                        { v: 'bottom', h: 'left', label: 'Bot L' },
                        { v: 'bottom', h: 'center', label: 'Bot C' },
                        { v: 'bottom', h: 'right', label: 'Bot R' },
                      ] as { v: VerticalPos; h: TextAlign; label: string }[]).map((cell) => {
                        const isActive =
                          (config.coverTextPosition ?? 'center') === cell.v &&
                          (config.coverTextAlign ?? 'center') === cell.h;
                        return (
                          <button
                            key={cell.label}
                            type="button"
                            onClick={() =>
                              patchConfig(
                                { coverTextPosition: cell.v, coverTextAlign: cell.h, coverTextOffsetX: 0, coverTextOffsetY: 0 },
                                true
                              )
                            }
                            style={{ ...segBtn(isActive), padding: '6px 4px', fontSize: 11 }}
                          >
                            {cell.label}
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Move Up / Down (Y)</span>
                        <strong>{config.coverTextOffsetY ?? 0}px</strong>
                      </div>
                      <input
                        type="range"
                        aria-label="Move cover text vertically"
                        min={-140}
                        max={140}
                        value={config.coverTextOffsetY ?? 0}
                        onChange={(e) => patchConfig({ coverTextOffsetY: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Move Left / Right (X)</span>
                        <strong>{config.coverTextOffsetX ?? 0}px</strong>
                      </div>
                      <input
                        type="range"
                        aria-label="Move cover text horizontally"
                        min={-90}
                        max={90}
                        value={config.coverTextOffsetX ?? 0}
                        onChange={(e) => patchConfig({ coverTextOffsetX: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  {/* Independent Typography Role Selector */}
                  <div style={cardStyle}>
                    <label style={{ ...labelStyle, marginBottom: 0 }}>Style Text Layer Independently</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>
                      {([
                        { id: 'title', label: 'Title' },
                        { id: 'subtitle', label: 'Subtitle' },
                        { id: 'date', label: 'Date' },
                        { id: 'topLabel', label: 'Top Text' },
                      ] as const).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setTypeTarget(r.id)}
                          style={{ ...segBtn(typeTarget === r.id), padding: '6px 4px', fontSize: 11 }}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>

                    {/* Category Filter Chips */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {([
                        { id: 'all', label: `All (${FAMOUS_FONTS.length})` },
                        { id: 'serif', label: 'Serif (6)' },
                        { id: 'sans', label: 'Sans (4)' },
                        { id: 'script', label: 'Script (4)' },
                        { id: 'display', label: 'Display (2)' },
                      ] as const).map((fc) => (
                        <button
                          key={fc.id}
                          type="button"
                          onClick={() => setFontCategory(fc.id)}
                          style={{ ...segBtn(fontCategory === fc.id), padding: '4px 8px', fontSize: 10.5, borderRadius: 999 }}
                        >
                          {fc.label}
                        </button>
                      ))}
                    </div>

                    {/* Live Preview Font Library */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 270, overflowY: 'auto', paddingRight: 2 }}>
                      {FAMOUS_FONTS.filter((f) => fontCategory === 'all' || f.category === fontCategory).map((f) => {
                        const selectedFontId: CoverFontId =
                          typeTarget === 'title'
                            ? config.coverFont
                            : typeTarget === 'subtitle'
                            ? config.subtitleFont || 'montserrat'
                            : typeTarget === 'date'
                            ? config.dateFont || 'montserrat'
                            : config.topLabelFont || 'montserrat';
                        const active = selectedFontId === f.id;
                        const sampleText =
                          typeTarget === 'title'
                            ? config.coverTitle || 'PARIS'
                            : typeTarget === 'subtitle'
                            ? config.coverSubtitle || 'Our Memories'
                            : typeTarget === 'date'
                            ? config.coverDate || '2026'
                            : config.topLabel || 'HANDCRAFTED EDITION';
                        const onPick = () => {
                          if (typeTarget === 'title') {
                            patchConfig(
                              {
                                coverFont: f.id,
                                coverFontWeight: f.weights.includes(config.coverFontWeight ?? 700)
                                  ? config.coverFontWeight
                                  : f.weights[f.weights.length - 1],
                                coverFontItalic: f.supportsItalic ? config.coverFontItalic : false,
                              },
                              true
                            );
                          } else if (typeTarget === 'subtitle') {
                            patchConfig({ subtitleFont: f.id, subtitleItalic: f.supportsItalic ? config.subtitleItalic : false }, true);
                          } else if (typeTarget === 'date') {
                            patchConfig({ dateFont: f.id, dateItalic: f.supportsItalic ? config.dateItalic : false }, true);
                          } else {
                            patchConfig({ topLabelFont: f.id, topLabelItalic: f.supportsItalic ? config.topLabelItalic : false }, true);
                          }
                        };
                        return (
                          <button
                            key={`${typeTarget}-${f.id}`}
                            type="button"
                            onClick={onPick}
                            style={{
                              padding: '9px 11px',
                              borderRadius: 10,
                              border: active ? '1.8px solid var(--shutter)' : '1px solid #e6e4e0',
                              background: active ? '#f6f3ee' : '#fff',
                              textAlign: 'left',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 2,
                            }}
                          >
                            <span
                              style={{
                                fontFamily: f.family,
                                fontSize: f.category === 'script' ? 22 : f.category === 'display' ? 21 : 17,
                                fontWeight: f.weights[f.weights.length - 1],
                                textTransform: f.uppercase ? 'uppercase' : 'none',
                                lineHeight: 1.15,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                color: 'var(--shutter)',
                              }}
                            >
                              {sampleText}
                            </span>
                            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10, color: 'var(--muted)' }}>
                              <span>
                                <strong>{f.name}</strong> · {f.vibe}
                              </span>
                              <span>{f.supportsItalic ? 'Italic · ' : ''}{f.license}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Weight & Italic for active text role */}
                    {(() => {
                      const activeId: CoverFontId =
                        typeTarget === 'title'
                          ? config.coverFont
                          : typeTarget === 'subtitle'
                          ? config.subtitleFont || 'montserrat'
                          : typeTarget === 'date'
                          ? config.dateFont || 'montserrat'
                          : config.topLabelFont || 'montserrat';
                      const meta = FAMOUS_FONTS.find((x) => x.id === activeId) || FAMOUS_FONTS[0];
                      const isItalic =
                        typeTarget === 'title'
                          ? Boolean(config.coverFontItalic)
                          : typeTarget === 'subtitle'
                          ? Boolean(config.subtitleItalic)
                          : typeTarget === 'date'
                          ? Boolean(config.dateItalic)
                          : Boolean(config.topLabelItalic);
                      const sizeVal =
                        typeTarget === 'title'
                          ? config.coverFontSize ?? 32
                          : typeTarget === 'subtitle'
                          ? config.subtitleSize ?? 10
                          : typeTarget === 'date'
                          ? config.dateSize ?? 11
                          : config.topLabelSize ?? 8.5;
                      const lsVal =
                        typeTarget === 'title'
                          ? config.coverLetterSpacing ?? 0.01
                          : typeTarget === 'subtitle'
                          ? config.subtitleLetterSpacing ?? 0.18
                          : typeTarget === 'date'
                          ? config.dateLetterSpacing ?? 0.2
                          : config.topLabelLetterSpacing ?? 0.24;

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, paddingTop: 6, borderTop: '1px solid #e8e8e8' }}>
                          {typeTarget === 'title' && (
                            <div>
                              <label style={labelStyle}>Title Weight</label>
                              <div style={{ display: 'flex', gap: 5 }}>
                                {meta.weights.map((w) => (
                                  <button
                                    key={w}
                                    type="button"
                                    onClick={() => patchConfig({ coverFontWeight: w as FontWeightValue }, true)}
                                    style={{ ...segBtn((config.coverFontWeight ?? meta.weights[meta.weights.length - 1]) === w), flex: 1 }}
                                  >
                                    {w}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <button
                              type="button"
                              disabled={!meta.supportsItalic}
                              onClick={() => {
                                if (typeTarget === 'title') patchConfig({ coverFontItalic: !isItalic }, true);
                                else if (typeTarget === 'subtitle') patchConfig({ subtitleItalic: !isItalic }, true);
                                else if (typeTarget === 'date') patchConfig({ dateItalic: !isItalic }, true);
                                else patchConfig({ topLabelItalic: !isItalic }, true);
                              }}
                              style={{
                                ...segBtn(isItalic && meta.supportsItalic),
                                flex: 1,
                                fontStyle: 'italic',
                                opacity: meta.supportsItalic ? 1 : 0.45,
                                cursor: meta.supportsItalic ? 'pointer' : 'not-allowed',
                              }}
                            >
                              {meta.supportsItalic ? (isItalic ? 'Italic: On' : 'Italic: Off') : 'No Italic Style'}
                            </button>
                          </div>

                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                              <span style={{ textTransform: 'capitalize' }}>
                                {typeTarget === 'topLabel' ? 'Top Text' : typeTarget} Size
                              </span>
                              <strong>{sizeVal}px</strong>
                            </div>
                            <input
                              type="range"
                              min={typeTarget === 'title' ? 16 : 7}
                              max={typeTarget === 'title' ? 76 : typeTarget === 'topLabel' ? 16 : 24}
                              step={typeTarget === 'title' ? 1 : 0.5}
                              value={sizeVal}
                              onChange={(e) => {
                                const n = Number(e.target.value);
                                if (typeTarget === 'title') patchConfig({ coverFontSize: n }, true);
                                else if (typeTarget === 'subtitle') patchConfig({ subtitleSize: n }, true);
                                else if (typeTarget === 'date') patchConfig({ dateSize: n }, true);
                                else patchConfig({ topLabelSize: n }, true);
                              }}
                              style={{ width: '100%' }}
                            />
                          </div>

                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                              <span>Letter Spacing</span>
                              <strong>{lsVal.toFixed(2)}em</strong>
                            </div>
                            <input
                              type="range"
                              min={-0.04}
                              max={0.4}
                              step={0.01}
                              value={lsVal}
                              onChange={(e) => {
                                const n = Number(e.target.value);
                                if (typeTarget === 'title') patchConfig({ coverLetterSpacing: n }, true);
                                else if (typeTarget === 'subtitle') patchConfig({ subtitleLetterSpacing: n }, true);
                                else if (typeTarget === 'date') patchConfig({ dateLetterSpacing: n }, true);
                                else patchConfig({ topLabelLetterSpacing: n }, true);
                              }}
                              style={{ width: '100%' }}
                            />
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div style={cardStyle}>
                    <div>
                      <label style={labelStyle}>Alignment</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                        {([
                          { id: 'left', icon: <AlignLeft size={14} />, label: 'Left' },
                          { id: 'center', icon: <AlignCenter size={14} />, label: 'Center' },
                          { id: 'right', icon: <AlignRight size={14} />, label: 'Right' },
                        ] as { id: TextAlign; icon: React.ReactNode; label: string }[]).map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => patchConfig({ coverTextAlign: a.id }, true)}
                            style={segBtn((config.coverTextAlign ?? 'center') === a.id)}
                          >
                            {a.icon} {a.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label style={labelStyle}>Vertical Position</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                        {(['top', 'center', 'bottom'] as VerticalPos[]).map((pos) => (
                          <button
                            key={pos}
                            type="button"
                            onClick={() => patchConfig({ coverTextPosition: pos }, true)}
                            style={{ ...segBtn((config.coverTextPosition ?? 'center') === pos), textTransform: 'capitalize' }}
                          >
                            {pos}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                        <span style={{ ...labelStyle, marginBottom: 0 }}>Ink Color</span>
                        <input
                          type="color"
                          aria-label="Custom cover text color"
                          value={isValidHex(config.textColor) ? config.textColor : '#241e1a'}
                          onChange={(e) => patchConfig({ textColor: e.target.value }, true)}
                          style={{ width: 24, height: 24, border: 'none', background: 'none' }}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {['#241e1a', '#353535', '#5d2129', '#1c2b42', '#e8d7b3', '#f7f3ec', '#ffffff'].map((ink) => (
                          <button
                            key={ink}
                            type="button"
                            aria-label={`Set text color ${ink}`}
                            onClick={() => patchConfig({ textColor: ink }, true)}
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: '50%',
                              background: ink,
                              border: config.textColor.toLowerCase() === ink ? '2.5px solid var(--shutter)' : '1px solid #d2d2d2',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label style={labelStyle}>Back Cover Dedication</label>
                    <textarea
                      className="pix-input"
                      rows={3}
                      placeholder="Optional dedication, vow, or quote on the back cover..."
                      value={config.backCoverText || ''}
                      onChange={(e) => patchConfig({ backCoverText: e.target.value }, true)}
                    />
                  </div>
                </>
              )}

              {/* 4. LOGO & SYMBOLS TAB */}
              {leftTab === 'logo' && (
                <>
                  <div style={cardStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ ...labelStyle, marginBottom: 0 }}>Photobook &amp; Co. Brand Mark</span>
                      <button
                        type="button"
                        onClick={() => patchConfig({ logoEnabled: !(config.logoEnabled ?? true) }, true)}
                        style={segBtn(config.logoEnabled ?? true)}
                      >
                        {(config.logoEnabled ?? true) ? 'Visible' : 'Hidden'}
                      </button>
                    </div>

                    <div>
                      <label style={labelStyle}>Logo Style</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 5 }}>
                        {([
                          { id: 'wordmark', label: 'Wordmark' },
                          { id: 'monogram', label: 'p&c Circle' },
                          { id: 'emblem', label: 'Star + P&C' },
                          { id: 'imprint', label: 'Deboss P&C' },
                        ] as { id: LogoStyle; label: string }[]).map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => patchConfig({ logoStyle: st.id }, true)}
                            style={segBtn((config.logoStyle ?? 'wordmark') === st.id)}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label style={labelStyle}>Logo Position</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 5 }}>
                        {([
                          { id: 'back', label: 'Back Cover' },
                          { id: 'top', label: 'Front Top' },
                          { id: 'bottom-center', label: 'Front Bottom' },
                          { id: 'bottom-right', label: 'Bottom Right' },
                        ] as { id: LogoPosition; label: string }[]).map((lp) => (
                          <button
                            key={lp.id}
                            type="button"
                            onClick={() => patchConfig({ logoPosition: lp.id }, true)}
                            style={segBtn((config.logoPosition ?? 'back') === lp.id)}
                          >
                            {lp.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11.5, fontWeight: 600 }}>Logo Color</span>
                      <input
                        type="color"
                        aria-label="Logo color"
                        value={isValidHex(config.logoColor || config.textColor) ? config.logoColor || config.textColor : '#ffffff'}
                        onChange={(e) => patchConfig({ logoColor: e.target.value }, true)}
                        style={{ width: 24, height: 24, border: 'none', background: 'none' }}
                      />
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Logo Size</span>
                        <strong>{Math.round((config.logoSize ?? 1) * 100)}%</strong>
                      </div>
                      <input
                        type="range"
                        min={0.7}
                        max={1.4}
                        step={0.05}
                        value={config.logoSize ?? 1}
                        onChange={(e) => patchConfig({ logoSize: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Logo Vertical Shift</span>
                        <strong>{config.logoOffsetY ?? 0}px</strong>
                      </div>
                      <input
                        type="range"
                        min={-24}
                        max={24}
                        value={config.logoOffsetY ?? 0}
                        onChange={(e) => patchConfig({ logoOffsetY: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div style={cardStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ ...labelStyle, marginBottom: 0 }}>Decorative Symbol</span>
                      <button
                        type="button"
                        onClick={() => patchConfig({ symbolEnabled: !(config.symbolEnabled ?? true) }, true)}
                        style={segBtn(config.symbolEnabled ?? true)}
                      >
                        {(config.symbolEnabled ?? true) ? 'Shown' : 'Hidden'}
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                      {COVER_SYMBOLS.map((sym) => {
                        const active = config.coverSymbol === sym.id;
                        return (
                          <button
                            key={sym.id}
                            type="button"
                            onClick={() => patchConfig({ coverSymbol: sym.id as CoverSymbolId, symbolEnabled: sym.id !== 'none' }, true)}
                            style={{
                              padding: '8px 3px',
                              borderRadius: 9,
                              border: active ? '2px solid var(--shutter)' : '1px solid var(--border)',
                              background: active ? 'var(--bikini)' : '#fff',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 3,
                              fontSize: 10,
                            }}
                          >
                            {sym.id === 'none' ? '—' : <CoverSymbolIcon symbol={sym.id} size={17} strokeWidth={1.6} />}
                            <span>{sym.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div>
                      <label style={labelStyle}>Symbol Position</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 5 }}>
                        {([
                          { id: 'top', label: 'Top' },
                          { id: 'above-title', label: 'Above Title' },
                          { id: 'below-title', label: 'Below Title' },
                          { id: 'bottom', label: 'Bottom' },
                        ] as { id: SymbolPosition; label: string }[]).map((sp) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => patchConfig({ symbolPosition: sp.id }, true)}
                            style={segBtn((config.symbolPosition ?? 'below-title') === sp.id)}
                          >
                            {sp.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11.5, fontWeight: 600 }}>Symbol Color</span>
                      <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                        {['#ffffff', '#e8d7b3', '#c8a96e', '#241e1a', '#5d2129'].map((sc) => (
                          <button
                            key={sc}
                            type="button"
                            aria-label={`Symbol color ${sc}`}
                            onClick={() => patchConfig({ symbolColor: sc }, true)}
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: '50%',
                              background: sc,
                              border: (config.symbolColor || config.textColor).toLowerCase() === sc ? '2px solid var(--shutter)' : '1px solid #ccc',
                            }}
                          />
                        ))}
                        <input
                          type="color"
                          aria-label="Custom symbol color"
                          value={isValidHex(config.symbolColor || config.textColor) ? config.symbolColor || config.textColor : '#ffffff'}
                          onChange={(e) => patchConfig({ symbolColor: e.target.value }, true)}
                          style={{ width: 22, height: 22, border: 'none', background: 'none' }}
                        />
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Symbol Size</span>
                        <strong>{config.symbolSize ?? 44}px</strong>
                      </div>
                      <input
                        type="range"
                        min={16}
                        max={88}
                        value={config.symbolSize ?? 44}
                        onChange={(e) => patchConfig({ symbolSize: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Symbol Vertical Shift</span>
                        <strong>{config.symbolOffsetY ?? 0}px</strong>
                      </div>
                      <input
                        type="range"
                        min={-60}
                        max={60}
                        value={config.symbolOffsetY ?? 0}
                        onChange={(e) => patchConfig({ symbolOffsetY: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* 5. INDEPENDENT SPINE TAB */}
              {leftTab === 'spine' && (
                <>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      onClick={() =>
                        patchConfig(
                          {
                            spineLinked: !(config.spineLinked ?? true),
                            spineColor: config.spineColor || config.coverColor,
                            spineTextColor: config.spineTextColor || config.textColor,
                          },
                          true
                        )
                      }
                      style={{ ...segBtn(config.spineLinked ?? true), flex: 1 }}
                    >
                      {(config.spineLinked ?? true) ? <Link2 size={13} /> : <Unlink2 size={13} />}
                      {(config.spineLinked ?? true) ? 'Linked to Cover' : 'Custom Spine Color'}
                    </button>
                    <button
                      type="button"
                      onClick={() => patchConfig({ rotationX: 0, rotationY: 78 }, true)}
                      style={segBtn(false)}
                    >
                      View Spine
                    </button>
                  </div>

                  {config.spineLinked === false && (
                    <div style={cardStyle}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ ...labelStyle, marginBottom: 0 }}>Spine Color</span>
                        <input
                          type="color"
                          aria-label="Custom spine color"
                          value={isValidHex(effectiveSpineColor) ? effectiveSpineColor : '#261e1a'}
                          onChange={(e) =>
                            patchConfig({
                              spineColor: e.target.value,
                              spineTextColor: getContrastingTextColor(e.target.value),
                            })
                          }
                          style={{ width: 24, height: 24, border: 'none', background: 'none' }}
                        />
                      </div>
                      <input
                        className="pix-input"
                        value={spineHexInput}
                        placeholder="#261e1a"
                        onChange={(e) => {
                          const val = e.target.value;
                          setSpineHexInput(val);
                          if (isValidHex(val)) {
                            patchConfig({ spineColor: val, spineTextColor: getContrastingTextColor(val) });
                          }
                        }}
                        style={{ fontFamily: 'monospace', fontSize: 12.5, padding: '7px 10px' }}
                      />
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 5 }}>
                        {COVER_PALETTES.map((pal) => (
                          <button
                            key={`sp-${pal.name}`}
                            type="button"
                            title={pal.name}
                            onClick={() => patchConfig({ spineColor: pal.bg, spineTextColor: pal.text })}
                            style={{
                              height: 26,
                              borderRadius: 6,
                              background: pal.bg,
                              border:
                                effectiveSpineColor.toLowerCase() === pal.bg.toLowerCase()
                                  ? '2px solid var(--shutter)'
                                  : '1px solid rgba(0,0,0,0.16)',
                            }}
                          />
                        ))}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 11.5, fontWeight: 600 }}>Spine Ink Color</span>
                        <input
                          type="color"
                          aria-label="Spine text color"
                          value={
                            isValidHex(config.spineTextColor || config.textColor)
                              ? config.spineTextColor || config.textColor
                              : '#f7f3ec'
                          }
                          onChange={(e) => patchConfig({ spineTextColor: e.target.value })}
                          style={{ width: 24, height: 24, border: 'none', background: 'none' }}
                        />
                      </div>
                    </div>
                  )}

                  <div style={cardStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ ...labelStyle, marginBottom: 0 }}>Spine Text</span>
                      <button
                        type="button"
                        onClick={() => patchConfig({ spineTextEnabled: !(config.spineTextEnabled ?? true) }, true)}
                        style={segBtn(config.spineTextEnabled ?? true)}
                      >
                        {(config.spineTextEnabled ?? true) ? 'Shown' : 'Hidden'}
                      </button>
                    </div>
                    <input
                      className="pix-input"
                      placeholder="Spine title"
                      value={config.spineText}
                      onChange={(e) => patchConfig({ spineText: e.target.value }, true)}
                    />
                    <input
                      className="pix-input"
                      placeholder="Spine date (optional)"
                      value={config.spineDate || ''}
                      onChange={(e) => patchConfig({ spineDate: e.target.value }, true)}
                    />
                    <div>
                      <label style={labelStyle}>Spine Font</label>
                      <select
                        className="pix-input"
                        value={config.spineFont || config.coverFont}
                        onChange={(e) => patchConfig({ spineFont: e.target.value as CoverFontId }, true)}
                      >
                        {FAMOUS_FONTS.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Spine Font Size</span>
                        <strong>{config.spineFontSize ?? 11}px</strong>
                      </div>
                      <input
                        type="range"
                        min={8}
                        max={18}
                        value={config.spineFontSize ?? 11}
                        onChange={(e) => patchConfig({ spineFontSize: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={labelStyle}>Vertical Alignment</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                        {(['top', 'center', 'bottom'] as VerticalPos[]).map((pos) => (
                          <button
                            key={pos}
                            type="button"
                            onClick={() => patchConfig({ spineTextAlign: pos }, true)}
                            style={{ ...segBtn((config.spineTextAlign ?? 'center') === pos), textTransform: 'capitalize' }}
                          >
                            {pos}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* 6. SIZE & PHYSICAL SPECS TAB */}
              {leftTab === 'size' && (
                <>
                  <div>
                    <label style={labelStyle}>Format Presets</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      {BOOK_DIMENSION_PRESETS.map((preset) => {
                        const active = widthMm === preset.width && heightMm === preset.height;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              patchConfig(
                                {
                                  bookWidth: preset.width,
                                  bookHeight: preset.height,
                                  size: preset.width >= 240 ? 'large' : 'standard',
                                },
                                true
                              )
                            }
                            style={{
                              padding: '8px 9px',
                              borderRadius: 9,
                              border: active ? '2px solid var(--shutter)' : '1px solid var(--border)',
                              background: active ? 'var(--bikini)' : '#fff',
                              textAlign: 'left',
                            }}
                          >
                            <div style={{ fontSize: 12, fontWeight: 700 }}>{preset.label}</div>
                            <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                              {preset.width}×{preset.height}mm
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={cardStyle}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Book Width</span>
                        <strong>{widthMm} mm</strong>
                      </div>
                      <input
                        type="range"
                        min={160}
                        max={300}
                        step={5}
                        value={widthMm}
                        onChange={(e) => patchConfig({ bookWidth: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Book Height</span>
                        <strong>{heightMm} mm</strong>
                      </div>
                      <input
                        type="range"
                        min={180}
                        max={340}
                        step={5}
                        value={heightMm}
                        onChange={(e) => patchConfig({ bookHeight: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Spine Thickness</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <strong>{spineMm} mm</strong>
                          <button
                            type="button"
                            onClick={() =>
                              patchConfig({ bookThickness: computeSpineWidthMm(effectivePages, config.binding) }, true)
                            }
                            style={{ fontSize: 10.5, textDecoration: 'underline', color: 'var(--muted)' }}
                          >
                            Auto
                          </button>
                        </span>
                      </div>
                      <input
                        type="range"
                        min={12}
                        max={48}
                        value={spineMm}
                        onChange={(e) => patchConfig({ bookThickness: Number(e.target.value) }, true)}
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span>Page Count</span>
                        <strong>{config.pages} pages</strong>
                      </div>
                      <input
                        type="range"
                        min={PRICING_CONFIG.minPages}
                        max={PRICING_CONFIG.maxPages}
                        step={PRICING_CONFIG.pageIncrement}
                        value={normalizePageCount(config.pages)}
                        onChange={(e) => {
                          const p = normalizePageCount(Number(e.target.value));
                          patchConfig(
                            { pages: p, bookThickness: computeSpineWidthMm(p, config.binding) },
                            true
                          );
                        }}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={labelStyle}>Binding</label>
                    <select
                      className="pix-input"
                      value={config.binding}
                      onChange={(e) => {
                        const b = e.target.value as BookConfig['binding'];
                        patchConfig({ binding: b, bookThickness: computeSpineWidthMm(config.pages, b) }, true);
                      }}
                    >
                      <option value="perfect">Perfect Bound (170gsm silk)</option>
                      <option value="layflat">Layflat (380gsm 180° flat)</option>
                    </select>
                  </div>

                  <div>
                    <label style={labelStyle}>Hardcover Finish</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                      {([
                        { id: 'linen', label: 'Linen' },
                        { id: 'soft-touch', label: 'Soft Touch' },
                        { id: 'matte', label: 'Matte' },
                      ] as { id: HardcoverFinish; label: string }[]).map((fn) => (
                        <button
                          key={fn.id}
                          type="button"
                          onClick={() => patchConfig({ finish: fn.id }, true)}
                          style={segBtn(config.finish === fn.id)}
                        >
                          {fn.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={labelStyle}>Page Block Paper Color</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
                      {PAGE_BLOCK_COLORS.map((pb) => {
                        const active = (config.pageBlockColor || '#f6f1e6') === pb.value;
                        return (
                          <button
                            key={pb.value}
                            type="button"
                            onClick={() => patchConfig({ pageBlockColor: pb.value }, true)}
                            style={{
                              padding: '7px 8px',
                              borderRadius: 8,
                              border: active ? '2px solid var(--shutter)' : '1px solid #e0e0e0',
                              background: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 7,
                              fontSize: 11.5,
                              fontWeight: 600,
                            }}
                          >
                            <span
                              style={{
                                width: 16,
                                height: 16,
                                borderRadius: 4,
                                background: pb.value,
                                border: '1px solid rgba(0,0,0,0.18)',
                                flexShrink: 0,
                              }}
                            />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {pb.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 9,
                      fontSize: 13,
                      cursor: 'pointer',
                      padding: '10px 12px',
                      background: 'var(--bikini)',
                      borderRadius: 10,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={config.giftBox}
                      onChange={(e) => patchConfig({ giftBox: e.target.checked })}
                    />
                    <span>Request Keepsake Gift Box (price TBD)</span>
                  </label>
                </>
              )}

              {/* 7. INTERIOR PAGES TAB */}
              {leftTab === 'pages' && (
                <>
                  <div>
                    <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Grid size={13} /> Reflow Entire Book (Images/Page)
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                      {([1, 2, 3, 4] as ImagesPerPage[]).map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => reflowAllPages(n)}
                          style={{
                            padding: '10px 4px',
                            borderRadius: 9,
                            border: config.imagesPerPage === n ? '2px solid var(--shutter)' : '1px solid var(--border)',
                            background: config.imagesPerPage === n ? 'var(--bikini)' : '#fff',
                            fontWeight: 700,
                          }}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  {activePageIdx >= 0 ? (
                    <div>
                      <label style={labelStyle}>Current Page Layout (Page {activePageIdx + 1})</label>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {([
                          { id: 'full-bleed', label: '1 Photo (Full)' },
                          { id: 'two-up', label: '2 Photos' },
                          { id: 'three-up', label: '3 Photos' },
                          { id: 'four-up', label: '4 Photos' },
                          { id: 'text-story', label: 'Text Story Page' },
                        ] as { id: PageLayout; label: string }[]).map((l) => (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => changePageLayout(l.id)}
                            style={{
                              padding: '9px 12px',
                              borderRadius: 9,
                              border: activePage?.layout === l.id ? '2px solid var(--shutter)' : '1px solid var(--border)',
                              background: '#fff',
                              textAlign: 'left',
                              fontWeight: 600,
                              fontSize: 13,
                            }}
                          >
                            {l.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: 12.5, color: 'var(--muted)', padding: '10px 12px', borderRadius: 10, background: '#fafafa', border: '1px solid #ececec' }}>
                      Select a page thumbnail below the preview to edit its individual layout, photos, and text.
                    </div>
                  )}

                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    Click a photo below to insert into <strong>{activePageIdx < 0 ? 'Front Cover' : `Page ${activePageIdx + 1}`}</strong>:
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {trayPhotos.map((ph) => (
                      <button
                        key={`pg-${ph.id}`}
                        type="button"
                        onClick={() => assignPhoto(ph)}
                        style={{ aspectRatio: '1 / 1', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)', padding: 0 }}
                      >
                        <img src={ph.url} alt={ph.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </aside>

        {/* CENTER STAGE: 3D Photobook Preview / Interior Page Editor */}
        <main className="studio-center-stage">
          <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 0 }}>
            {activePageIdx < 0 ? (
              <div style={{ width: '100%', maxWidth: 680 }}>
                <Book3D
                  config={config}
                  coverFallback={coverImg}
                  onChangeView={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
                />
              </div>
            ) : activePage ? (
              <div style={{ width: '100%', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink-soft)' }}>
                    Page {activePageIdx + 1} of {pages.length} · {activePage.layout}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => setActivePageIdx(-1)}
                      style={{
                        padding: '6px 11px',
                        borderRadius: 999,
                        background: '#fff',
                        border: '1px solid var(--border)',
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      Back to 3D Cover
                    </button>
                    <button
                      type="button"
                      title="Duplicate page"
                      onClick={() => {
                        setPages((prev) => {
                          const n = [...prev];
                          n.splice(activePageIdx + 1, 0, {
                            ...activePage,
                            id: `pg-${Date.now()}`,
                            photos: [...activePage.photos],
                          });
                          return n;
                        });
                        setActivePageIdx(activePageIdx + 1);
                      }}
                      style={{ padding: 7, borderRadius: 8, background: '#fff', border: '1px solid var(--border)' }}
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      title="Delete page"
                      onClick={() => {
                        if (pages.length <= 1) return;
                        setPages((prev) => prev.filter((_, i) => i !== activePageIdx));
                        setActivePageIdx(Math.max(-1, activePageIdx - 1));
                      }}
                      style={{
                        padding: 7,
                        borderRadius: 8,
                        background: '#fff',
                        border: '1px solid var(--border)',
                        color: 'var(--danger)',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Interior page preview & slot editor */}
                <div
                  style={{
                    background: '#fff',
                    borderRadius: 12,
                    padding: 20,
                    boxShadow: 'var(--shadow-md)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <input
                    className="pix-input"
                    placeholder="Add page heading (optional)..."
                    value={activePage.heading || ''}
                    onChange={(e) => updatePageText(activePageIdx, 'heading', e.target.value)}
                    style={{ textAlign: 'center', fontFamily: activeFont.family, fontSize: 18 }}
                  />

                  {activePage.layout !== 'text-story' && (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: activePage.photos.length === 1 ? '1fr' : '1fr 1fr',
                        gap: 10,
                        minHeight: 280,
                      }}
                    >
                      {activePage.photos.map((ph, sIdx) => {
                        const isThreeTop = activePage.photos.length === 3 && sIdx === 0;
                        const isSel = selectedSlot?.pageIdx === activePageIdx && selectedSlot?.slotIdx === sIdx;
                        return (
                          <div
                            key={sIdx}
                            onClick={() => {
                              setSelectedSlot({ pageIdx: activePageIdx, slotIdx: sIdx });
                              setLeftTab('photo');
                            }}
                            style={{
                              gridColumn: isThreeTop ? '1 / span 2' : undefined,
                              position: 'relative',
                              borderRadius: 8,
                              overflow: 'hidden',
                              minHeight: 130,
                              background: 'var(--pebble)',
                              border: isSel ? '2.5px solid var(--shutter)' : ph ? 'none' : '2px dashed #c8c8c8',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            {ph ? (
                              <>
                                <img
                                  src={ph.url}
                                  alt=""
                                  style={{ width: '100%', height: '100%', maxHeight: 270, objectFit: 'cover' }}
                                />
                                <button
                                  type="button"
                                  aria-label="Clear photo"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPages((prev) =>
                                      prev.map((p, i) =>
                                        i === activePageIdx
                                          ? { ...p, photos: p.photos.map((x, j) => (j === sIdx ? null : x)) }
                                          : p
                                      )
                                    );
                                  }}
                                  style={{
                                    position: 'absolute',
                                    top: 6,
                                    right: 6,
                                    width: 24,
                                    height: 24,
                                    borderRadius: '50%',
                                    background: 'rgba(31,26,23,0.72)',
                                    color: '#fff',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  <X size={13} />
                                </button>
                              </>
                            ) : (
                              <span style={{ fontSize: 12, color: 'var(--muted)' }}>Click &amp; pick photo from tray</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <textarea
                    className="pix-input"
                    rows={activePage.layout === 'text-story' ? 6 : 2}
                    placeholder="Add custom text, caption, date, or quote for this page..."
                    value={activePage.body || ''}
                    onChange={(e) => updatePageText(activePageIdx, 'body', e.target.value)}
                    style={{ textAlign: 'center', fontSize: 14 }}
                  />
                </div>
              </div>
            ) : null}
          </div>

          {/* Bottom Thumbnail Strip */}
          <div
            className="no-scrollbar"
            style={{
              width: '100%',
              background: '#fff',
              borderRadius: 14,
              padding: 10,
              display: 'flex',
              gap: 10,
              overflowX: 'auto',
              border: '1px solid var(--border)',
            }}
          >
            <button
              type="button"
              onClick={() => setActivePageIdx(-1)}
              style={{
                width: 68,
                height: 64,
                flexShrink: 0,
                borderRadius: 9,
                background: config.coverColor,
                border: activePageIdx === -1 ? '2.5px solid var(--shutter)' : '1px solid var(--border)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {(config.coverPhotoEnabled ?? true) && coverImg ? (
                <img src={coverImg} alt="3D Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: config.textColor, fontSize: 10, fontWeight: 700 }}>
                  {config.coverTitle.slice(0, 6)}
                </div>
              )}
              <span
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: 'rgba(31,26,23,0.72)',
                  color: '#fff',
                  fontSize: 9.5,
                  fontWeight: 600,
                }}
              >
                3D Cover
              </span>
            </button>

            {pages.map((pg, idx) => {
              const first = pg.photos.find(Boolean);
              return (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => setActivePageIdx(idx)}
                  style={{
                    width: 64,
                    height: 64,
                    flexShrink: 0,
                    borderRadius: 9,
                    background: 'var(--pebble)',
                    border: activePageIdx === idx ? '2.5px solid var(--shutter)' : '1px solid var(--border)',
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {first ? (
                    <img src={first.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: 11, color: 'var(--muted)' }}>Text</span>
                  )}
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      background: 'rgba(31,26,23,0.65)',
                      color: '#fff',
                      fontSize: 9.5,
                    }}
                  >
                    P.{idx + 1}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setPages((prev) => [...prev, createBlankPage(layoutForCount(config.imagesPerPage), prev.length + 1)]);
                setActivePageIdx(pages.length);
              }}
              style={{
                width: 64,
                height: 64,
                flexShrink: 0,
                borderRadius: 9,
                border: '2px dashed #c8c8c8',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 10,
                color: 'var(--muted)',
              }}
            >
              <Plus size={16} /> Add
            </button>
          </div>
        </main>

        {/* RIGHT INSPECTOR PANEL */}
        <aside className="studio-right-panel">
          <div style={{ padding: '16px 16px 84px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 4 }}>
                Book Specification
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700 }}>
                {config.coverTitle || 'Untitled Book'}
              </div>
            </div>

            <div style={cardStyle}>
              {[
                { k: 'Occasion', v: config.occasion, cap: true },
                { k: 'Dimensions', v: `${widthMm} × ${heightMm} mm`, cap: false },
                { k: 'Spine Width', v: `${spineMm} mm`, cap: false },
                { k: 'Pages', v: `${effectivePages} pages`, cap: false },
                { k: 'Binding', v: config.binding === 'layflat' ? 'Layflat 380gsm' : 'Perfect Bound', cap: false },
                { k: 'Finish', v: config.finish, cap: true },
                { k: 'Font', v: activeFont.name, cap: false },
                { k: 'Photos Placed', v: `${usedPhotosCount}`, cap: false },
              ].map((row) => (
                <div
                  key={row.k}
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, alignItems: 'center' }}
                >
                  <span style={{ color: 'var(--muted)' }}>{row.k}</span>
                  <span style={{ fontWeight: 600, textTransform: row.cap ? 'capitalize' : 'none' }}>{row.v}</span>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, alignItems: 'center', paddingTop: 6, borderTop: '1px solid #eaeaea' }}>
                <span style={{ color: 'var(--muted)' }}>Cover Color</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'monospace', fontSize: 11.5 }}>
                  <span style={{ width: 13, height: 13, borderRadius: 4, background: config.coverColor, border: '1px solid rgba(0,0,0,0.2)' }} />
                  {config.coverColor.toUpperCase()}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, alignItems: 'center' }}>
                <span style={{ color: 'var(--muted)' }}>Spine Color</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'monospace', fontSize: 11.5 }}>
                  <span style={{ width: 13, height: 13, borderRadius: 4, background: effectiveSpineColor, border: '1px solid rgba(0,0,0,0.2)' }} />
                  {effectiveSpineColor.toUpperCase()}
                </span>
              </div>
            </div>

            {/* 3D Camera Angles Readout */}
            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ ...labelStyle, marginBottom: 0 }}>3D Stage View</span>
                <span style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--muted)' }}>
                  {config.rotationY ?? 26}° / {config.rotationX ?? -8}° · {Math.round((config.zoom ?? 1) * 100)}%
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 5 }}>
                {[
                  { label: '3/4', rx: -8, ry: 26 },
                  { label: 'Front', rx: 0, ry: 0 },
                  { label: 'Spine', rx: 0, ry: 78 },
                  { label: 'Back', rx: -4, ry: 176 },
                ].map((cam) => (
                  <button
                    key={cam.label}
                    type="button"
                    onClick={() => patchConfig({ rotationX: cam.rx, rotationY: cam.ry }, true)}
                    style={{
                      ...segBtn(
                        Math.abs((config.rotationX ?? -8) - cam.rx) < 4 &&
                          Math.abs((config.rotationY ?? 26) - cam.ry) < 5
                      ),
                      padding: '6px 4px',
                      fontSize: 11,
                    }}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Full customisation +₹500 card */}
            <button
              type="button"
              onClick={() => patchConfig({ fullCustomization: !config.fullCustomization })}
              style={{
                textAlign: 'left',
                padding: 13,
                borderRadius: 12,
                border: config.fullCustomization ? '2px solid var(--shutter)' : '1.5px solid #e2e2e2',
                background: config.fullCustomization ? 'var(--sunshine)' : '#fff',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 13, marginBottom: 4 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Sparkles size={13} /> Full Customisation
                </span>
                <span>+₹{FULL_CUSTOMIZATION_FEE_INR}</span>
              </div>
              <p style={{ fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.4 }}>
                Dedicated designer polish, layout review &amp; unlimited proof edits before print.
              </p>
              {config.fullCustomization && (
                <div style={{ marginTop: 6, fontSize: 11.5, color: 'var(--green)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Check size={13} /> Added to book
                </div>
              )}
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '4px 2px' }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Estimated Total</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>
                {formatPrice(unitPrice, currency)}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <ActionButton variant="accent" size="sm" fullWidth onClick={() => setPdfOpen(true)}>
                <FileText size={14} /> Generate PDF Proof
              </ActionButton>
              <ActionButton variant="dark" size="sm" fullWidth onClick={handleAddToCart}>
                <ShoppingBag size={14} /> Add to Cart
              </ActionButton>
            </div>

            <div style={{ fontSize: 11, color: 'var(--muted)', display: 'flex', gap: 6, lineHeight: 1.4 }}>
              <Lock size={12} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                PDF proof renders flat print layouts (Cover Spread, Front, Back &amp; Interior Pages) directly from editable design data. Downloads disabled.
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Non-Downloadable Protected PDF Proof Viewer */}
      <ProtectedPdfViewer
        open={pdfOpen}
        onClose={() => setPdfOpen(false)}
        config={config}
        pages={pages}
        coverFallback={coverImg}
        onUpdateConfig={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
        onReflowImagesPerPage={reflowAllPages}
        onUpdatePageText={updatePageText}
        onProceedToCart={handleAddToCart}
        unitPriceLabel={formatPrice(unitPrice, currency)}
      />

      <style>{`
        .studio-workspace {
          flex: 1;
          display: grid;
          grid-template-columns: 344px minmax(0, 1fr) 272px;
          min-height: 620px;
        }
        .studio-left-panel {
          background: #fff;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          min-height: 0;
        }
        .studio-left-body {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-height: 0;
        }
        .studio-left-scroll {
          padding: 16px;
          overflow-y: auto;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 15px;
          max-height: calc(100vh - 200px);
        }
        .studio-center-stage {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 24px 20px 18px;
          gap: 16px;
          background: radial-gradient(circle at 50% 42%, #ffffff 0%, #f1f0ee 60%, #e7e5e2 100%);
          min-width: 0;
        }
        .studio-right-panel {
          background: #fff;
          border-left: 1px solid var(--border);
          overflow-y: auto;
          max-height: calc(100vh - 140px);
        }
        .studio-mobile-toggle {
          display: none;
          width: 100%;
          padding: 12px 16px;
          border-bottom: 1px solid var(--border);
          align-items: center;
          justify-content: space-between;
          background: #fff;
        }

        @media (max-width: 1180px) {
          .studio-workspace {
            grid-template-columns: 300px minmax(0, 1fr);
          }
          .studio-right-panel {
            grid-column: 1 / -1;
            border-left: none;
            border-top: 1px solid var(--border);
            max-height: none;
          }
        }

        @media (max-width: 899px) {
          .studio-workspace {
            grid-template-columns: 1fr;
            overflow-x: hidden;
          }
          .studio-center-stage {
            order: 1;
            padding: 16px 12px 14px;
            overflow-x: hidden;
          }
          .studio-left-panel {
            order: 2;
            border-right: none;
            border-top: 1px solid var(--border);
          }
          .studio-right-panel {
            order: 3;
          }
          .studio-mobile-toggle {
            display: flex;
          }
          .studio-left-body.collapsed {
            display: none;
          }
          .studio-left-scroll {
            max-height: 460px;
          }
        }
        @media (max-width: 480px) {
          .book3d-stage-wrap {
            transform: scale(0.84);
            transform-origin: center center;
            margin: -24px 0;
          }
        }
      `}</style>
    </div>
  );
};
