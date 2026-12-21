import React from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { calculateBookPrice, formatPrice, getBadgeForProduct, getProductRoute } from '../utils/catalog';
import { PRICING_CONFIG } from '../config/pricing';
import { GoldStars } from './BrandMarks';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
  badgeOverride?: { label: string; variant: 'viral' | 'new' | 'demand' };
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, badgeOverride }) => {
  const { currency } = useStore();
  const route = getProductRoute(product);
  const badge = badgeOverride ?? getBadgeForProduct(product);
  const { unitPrice } = calculateBookPrice(product, { pages: PRICING_CONFIG.minPages });

  return (
    <Link to={route} className="product-card" style={{ textDecoration: 'none' }}>
      {/* Top row: Series + Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 28 }}>
        <h3
          style={{
            fontFamily: 'var(--second-font)',
            fontSize: 19,
            fontWeight: 600,
            color: 'var(--grey)',
            lineHeight: 1.15,
            textTransform: 'lowercase',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {product.series}
        </h3>
        {badge && <span className={`pix-badge ${badge.variant}`}>{badge.label}</span>}
      </div>

      {/* Dual-image hover crossfade */}
      <div className="product-card__images">
        <img
          src={product.thumbnail}
          alt={`${product.series} — ${product.title}`}
          loading="lazy"
          className="product-card__images--img1"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/slide-1.jpg';
          }}
        />
        <img
          src={product.hoverThumbnail || product.thumbnail}
          alt={`${product.series} open preview`}
          loading="lazy"
          className="product-card__images--img2"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = '/images/slide-2.jpg';
          }}
        />
      </div>

      {/* Rating row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
        <GoldStars count={5} size={13} />
        <span style={{ fontSize: 13, color: 'var(--grain)' }}>({product.reviewsCount || 72})</span>
      </div>

      {/* Details */}
      <h4
        style={{
          fontFamily: 'var(--second-font)',
          fontSize: 16,
          fontWeight: 600,
          color: 'var(--shutter)',
          textTransform: 'lowercase',
          marginBottom: 2,
        }}
      >
        {product.defaultTitle}
      </h4>
      <p style={{ fontSize: 14, color: 'var(--slate)', textTransform: 'lowercase', marginBottom: 14, flex: 1 }}>
        {product.description}
      </p>

      {/* Price */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 14 }}>
        <span style={{ fontSize: 13, color: 'var(--grain)', textTransform: 'lowercase' }}>from</span>
        <span style={{ fontFamily: 'var(--second-font)', fontSize: 18, fontWeight: 700, color: 'var(--shutter)' }}>
          {formatPrice(unitPrice, currency)}
        </span>
        <span style={{ fontSize: 12.5, color: 'var(--grain)' }}>
          ({PRICING_CONFIG.includedPages} pages)
        </span>
      </div>

      {/* Valid non-nested visual CTA inside Link */}
      <span className="custom-button grey sm full-width">
        <span className="hover-bg" aria-hidden="true" />
        <span style={{ position: 'relative', zIndex: 1 }}>start my design</span>
      </span>
    </Link>
  );
};
