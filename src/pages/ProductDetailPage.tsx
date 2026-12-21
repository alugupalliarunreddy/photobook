import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Gift, ShieldCheck, Truck, Sparkles, ShoppingBag, Check } from 'lucide-react';
import {
  calculateBookPrice,
  featuredProducts,
  findProductByParams,
  formatPrice,
  getLoadedCatalog,
  getProductRoute,
  getRelatedProducts,
  loadCatalog,
} from '../utils/catalog';
import {
  formatInr,
  getPagePriceTable,
  normalizePageCount,
  PRICING_CONFIG,
} from '../config/pricing';
import { GoldStars, TrustpilotStarBox } from '../components/BrandMarks';
import { ActionButton } from '../components/ActionButton';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import type { BookConfig, Product } from '../types';

export const ProductDetailPage: React.FC = () => {
  const { collection, type, series, theme } = useParams();
  const navigate = useNavigate();
  const { currency, addToCart } = useStore();

  const [catalog, setCatalog] = useState<Product[]>(() => getLoadedCatalog());

  useEffect(() => {
    let active = true;
    loadCatalog().then((items) => {
      if (active) setCatalog(items);
    });
    return () => { active = false; };
  }, []);

  const product = useMemo(
    () => findProductByParams(collection, type, series, theme, catalog) || featuredProducts[0],
    [collection, type, series, theme, catalog]
  );

  const gallery = useMemo(() => {
    const imgs = [product.thumbnail, ...(product.images || []), product.hoverThumbnail].filter(Boolean);
    return [...new Set(imgs)];
  }, [product]);

  const [activeImg, setActiveImg] = useState(0);
  const pageOptions = useMemo(() => getPagePriceTable(), []);

  const [config, setConfig] = useState<BookConfig>({
    pages: PRICING_CONFIG.minPages,
    size: 'standard',
    binding: 'layflat',
    finish: 'linen',
    giftBox: false,
    fullCustomization: false,
    occasion: 'wedding',
    coverFont: 'playfair',
    coverSymbol: 'heart',
    imagesPerPage: 2,
    coverTitle: product.title,
    coverSubtitle: product.series,
    spineText: `${product.title} — photobook & co.`,
    coverColor: '#f4efe6',
    textColor: '#241e1a',
  });

  useEffect(() => {
    setActiveImg(0);
    setConfig({
      pages: PRICING_CONFIG.minPages,
      size: 'standard',
      binding: 'layflat',
      finish: 'linen',
      giftBox: false,
      fullCustomization: false,
      occasion: 'wedding',
      coverFont: 'playfair',
      coverSymbol: 'heart',
      imagesPerPage: 2,
      coverTitle: product.title,
      coverSubtitle: product.series,
      spineText: `${product.title} — photobook & co.`,
      coverColor: '#f4efe6',
      textColor: '#241e1a',
    });
  }, [product]);

  const { unitPrice, originalPrice, unitPriceInr, pages: selectedPages } = calculateBookPrice(product, config);
  const related = useMemo(() => getRelatedProducts(product, 4, catalog), [product, catalog]);

  const handleQuickAdd = () => {
    addToCart({
      id: `book-${product.id}-${selectedPages}`,
      kind: 'book',
      productId: product.id,
      title: `${config.coverTitle || product.title}`,
      subtitle: `${product.defaultTitle} · ${selectedPages} pages · ${config.binding} · ${config.finish}`,
      series: product.series,
      thumbnail: product.thumbnail,
      unitPrice,
      originalPrice,
      quantity: 1,
      config: { ...config, pages: selectedPages },
      route: getProductRoute(product),
    });
  };

  const handleLaunchStudio = () => {
    const params = new URLSearchParams({
      pages: String(config.pages),
      size: config.size,
      binding: config.binding,
      finish: config.finish,
      giftBox: String(config.giftBox),
      fullCustom: String(config.fullCustomization),
      title: config.coverTitle,
    });
    navigate(`/studio/${product.id}?${params.toString()}`);
  };

  return (
    <div className="pix-container pix-section">
      {/* Breadcrumb */}
      <div style={{ fontSize: 13.5, color: 'var(--grain)', marginBottom: 20, textTransform: 'lowercase' }}>
        <Link to="/" className="link-hover">home</Link> /{' '}
        <Link to={`/collections/${product.collection}`} className="link-hover">{product.collection}</Link> /{' '}
        <span>{product.series}</span> / <strong style={{ color: 'var(--shutter)' }}>{product.title}</strong>
      </div>

      {/* Main Split */}
      <div
        className="pdp-grid"
        style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: 44, alignItems: 'start' }}
      >
        {/* Gallery */}
        <div>
          <div
            style={{
              background: 'var(--light-grey)',
              borderRadius: 24,
              overflow: 'hidden',
              aspectRatio: '1 / 1',
              marginBottom: 14,
              position: 'relative',
            }}
          >
            <img
              src={gallery[activeImg] || product.thumbnail}
              alt={product.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = product.thumbnail.startsWith('/') ? product.thumbnail : '/images/slide-1.jpg';
              }}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <span
              className="pix-badge sale"
              style={{ position: 'absolute', top: 18, left: 18, fontSize: 14, fontWeight: 700 }}
            >
              from {formatInr(PRICING_CONFIG.basePriceInr)}
            </span>
          </div>

          <div className="no-scrollbar" style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 6 }}>
            {gallery.map((img, i) => (
              <button
                key={img}
                type="button"
                onClick={() => setActiveImg(i)}
                style={{
                  width: 78,
                  height: 78,
                  flexShrink: 0,
                  borderRadius: 12,
                  overflow: 'hidden',
                  border: activeImg === i ? '2.5px solid var(--dark)' : '2px solid transparent',
                  padding: 0,
                }}
              >
                <img
                  src={img}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = product.thumbnail.startsWith('/') ? product.thumbnail : '/images/slide-1.jpg';
                  }}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Configurator */}
        <div
          style={{
            background: 'var(--light-grey)',
            borderRadius: 24,
            padding: '32px 30px',
            position: 'sticky',
            top: 90,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontFamily: 'var(--second-font)', fontSize: 16, color: 'var(--grain)', textTransform: 'lowercase' }}>
              {product.series}
            </span>
            {product.isNew && <span className="pix-badge new">new</span>}
          </div>

          <h1
            style={{
              fontFamily: 'var(--second-font)',
              fontSize: 34,
              fontWeight: 700,
              lineHeight: 1.1,
              color: 'var(--shutter)',
              marginBottom: 6,
            }}
          >
            {product.title}
          </h1>
          <p style={{ fontSize: 15, color: 'var(--slate)', marginBottom: 12, textTransform: 'lowercase' }}>
            {product.defaultTitle} — {product.description}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
            <GoldStars count={5} size={15} />
            <span style={{ fontSize: 13.5, color: 'var(--slate)' }}>4.8/5 ({product.reviewsCount || 72} verified reviews)</span>
          </div>

          {/* Live Price */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 22, paddingBottom: 18, borderBottom: '1px solid #e7e7e7' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontFamily: 'var(--second-font)', fontSize: 34, fontWeight: 700, color: 'var(--shutter)' }}>
                {currency === 'INR' ? formatInr(unitPriceInr) : formatPrice(unitPrice, currency)}
              </span>
              <span style={{ fontSize: 14, color: 'var(--slate)', fontWeight: 600 }}>
                {selectedPages} pages
              </span>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--grain)' }}>
              Launch base {formatInr(PRICING_CONFIG.basePriceInr)} for {PRICING_CONFIG.includedPages} pages · +{formatInr(PRICING_CONFIG.additionalPagesChargeInr)} per {PRICING_CONFIG.additionalPagesUnit} extra pages
            </div>
          </div>

          {/* Custom Title */}
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontFamily: 'var(--second-font)', fontSize: 14, fontWeight: 600, marginBottom: 6, textTransform: 'lowercase' }}>
              cover title
            </label>
            <input
              type="text"
              className="pix-input"
              value={config.coverTitle}
              onChange={(e) => setConfig({ ...config, coverTitle: e.target.value })}
              placeholder="e.g. our summer in paris"
            />
          </div>

          {/* Size */}
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontFamily: 'var(--second-font)', fontSize: 14, fontWeight: 600, marginBottom: 6, textTransform: 'lowercase' }}>
              size
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { id: 'standard', label: 'standard', sub: '8 × 10 in' },
                { id: 'large', label: 'large', sub: '10 × 12 in' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setConfig({ ...config, size: opt.id as BookConfig['size'] })}
                  style={{
                    padding: '11px 14px',
                    borderRadius: 12,
                    border: config.size === opt.id ? '2px solid var(--dark)' : '1.5px solid #e0e0e0',
                    background: '#fff',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ fontFamily: 'var(--second-font)', fontSize: 14.5, fontWeight: 600 }}>{opt.label}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--grain)' }}>{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Binding */}
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontFamily: 'var(--second-font)', fontSize: 14, fontWeight: 600, marginBottom: 6, textTransform: 'lowercase' }}>
              binding
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { id: 'perfect', label: 'perfect bound', sub: '170gsm silk pages' },
                { id: 'layflat', label: 'layflat', sub: '380gsm 180° flat' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setConfig({ ...config, binding: opt.id as BookConfig['binding'] })}
                  style={{
                    padding: '11px 14px',
                    borderRadius: 12,
                    border: config.binding === opt.id ? '2px solid var(--dark)' : '1.5px solid #e0e0e0',
                    background: '#fff',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ fontFamily: 'var(--second-font)', fontSize: 14.5, fontWeight: 600 }}>{opt.label}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--grain)' }}>{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Finish */}
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontFamily: 'var(--second-font)', fontSize: 14, fontWeight: 600, marginBottom: 6, textTransform: 'lowercase' }}>
              cover finish
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {[
                { id: 'matte', label: 'matte', sub: 'standard' },
                { id: 'soft-touch', label: 'soft touch', sub: 'velvet' },
                { id: 'linen', label: 'linen', sub: 'woven cloth' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setConfig({ ...config, finish: opt.id as BookConfig['finish'] })}
                  style={{
                    padding: '10px 8px',
                    borderRadius: 12,
                    border: config.finish === opt.id ? '2px solid var(--dark)' : '1.5px solid #e0e0e0',
                    background: '#fff',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontFamily: 'var(--second-font)', fontSize: 13.5, fontWeight: 600 }}>{opt.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--grain)' }}>{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Page Count Options & Slider */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label style={{ fontFamily: 'var(--second-font)', fontSize: 14, fontWeight: 600, textTransform: 'lowercase' }}>
                page count
              </label>
              <span style={{ fontFamily: 'var(--second-font)', fontSize: 14, fontWeight: 700 }}>
                {selectedPages} pages · {currency === 'INR' ? formatInr(unitPriceInr) : formatPrice(unitPrice, currency)}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 12 }}>
              {pageOptions.map((opt) => {
                const active = selectedPages === opt.pages;
                return (
                  <button
                    key={opt.pages}
                    type="button"
                    onClick={() => setConfig({ ...config, pages: opt.pages })}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '9px 12px',
                      borderRadius: 10,
                      border: active ? '2px solid var(--dark)' : '1.5px solid #e0e0e0',
                      background: active ? 'var(--pebble)' : '#fff',
                      fontSize: 13.5,
                    }}
                  >
                    <span style={{ fontWeight: active ? 700 : 500 }}>{opt.pages} pages</span>
                    <strong style={{ color: 'var(--shutter)' }}>{opt.formatted}</strong>
                  </button>
                );
              })}
            </div>

            <input
              type="range"
              aria-label="Select custom page count"
              className="pix-range"
              min={PRICING_CONFIG.minPages}
              max={PRICING_CONFIG.maxPages}
              step={PRICING_CONFIG.pageIncrement}
              value={selectedPages}
              onChange={(e) => setConfig({ ...config, pages: normalizePageCount(Number(e.target.value)) })}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--grain)', marginTop: 4 }}>
              <span>{PRICING_CONFIG.minPages} pages ({formatInr(PRICING_CONFIG.basePriceInr)})</span>
              <span>{PRICING_CONFIG.maxPages} pages max (supplier confirmation)</span>
            </div>
          </div>

          {/* Optional Gift Box note (no unapproved fee added) */}
          <button
            type="button"
            onClick={() => setConfig({ ...config, giftBox: !config.giftBox })}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: 12,
              background: config.giftBox ? 'var(--petal)' : '#fff',
              border: config.giftBox ? '2px solid var(--popsicle)' : '1.5px solid #e0e0e0',
              marginBottom: 22,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
              <Gift size={18} color="var(--dark)" />
              request keepsake gift box
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 12.5, color: 'var(--slate)' }}>
              {config.giftBox ? <>Requested <Check size={16} color="var(--green)" /></> : 'TBD'}
            </span>
          </button>

          {/* CTAs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <ActionButton variant="dark" size="lg" fullWidth onClick={handleLaunchStudio}>
              <Sparkles size={18} /> start designing in studio
            </ActionButton>
            <ActionButton variant="outlined" size="md" fullWidth onClick={handleQuickAdd}>
              <ShoppingBag size={17} /> quick add to cart
            </ActionButton>
          </div>

          {/* Reassurance */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 20, fontSize: 12.5, color: 'var(--slate)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Truck size={15} /> printed in 2–4 days
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={15} /> 30-day guarantee
            </div>
          </div>
          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--grain)' }}>
            <TrustpilotStarBox size={14} rating={4.8} />
            <span>4.8 / 5 average customer rating</span>
          </div>
        </div>
      </div>

      {/* Related Templates */}
      <section style={{ marginTop: 64 }}>
        <h2
          style={{
            fontFamily: 'var(--second-font)',
            fontSize: 30,
            fontWeight: 600,
            color: 'var(--shutter)',
            marginBottom: 22,
            textTransform: 'lowercase',
          }}
        >
          you may also love
        </h2>
        <div
          className="related-grid"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 20 }}
        >
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <style>{`
        @media (max-width: 960px) {
          .pdp-grid { grid-template-columns: 1fr !important; }
          .related-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        }
        @media (max-width: 560px) {
          .related-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
