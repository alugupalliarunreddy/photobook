import React from 'react';

export const BrandLogo: React.FC<{ color?: string; size?: number }> = ({
  color = 'var(--ink)',
  size = 24,
}) => (
  <span
    style={{
      fontFamily: 'var(--font-display)',
      fontSize: `${size}px`,
      fontWeight: 700,
      letterSpacing: '-0.025em',
      lineHeight: 1,
      color,
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      userSelect: 'none',
      whiteSpace: 'nowrap',
    }}
  >
    <span
      aria-hidden="true"
      style={{
        display: 'inline-flex',
        width: size * 0.96,
        height: size * 0.96,
        borderRadius: 8,
        background: 'var(--dark)',
        color: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--second-font)',
        fontSize: `${Math.max(10, size * 0.42)}px`,
        fontWeight: 700,
        letterSpacing: '-0.04em',
      }}
    >
      p&amp;c
    </span>
    <span>Photobook &amp; Co.</span>
  </span>
);

export const TrustpilotStarBox: React.FC<{ size?: number; rating?: number }> = ({
  size = 16,
  rating = 5,
}) => (
  <span style={{ display: 'inline-flex', gap: 2, alignItems: 'center' }} aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }).map((_, i) => (
      <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i < Math.round(rating) ? 'var(--gold)' : '#e0d6c8'}>
        <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
      </svg>
    ))}
  </span>
);

export const TrustpilotIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 16,
  color = 'var(--gold)',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
  </svg>
);

export const GoldStars: React.FC<{ count?: number; size?: number }> = ({ count = 5, size = 14 }) => (
  <span style={{ display: 'inline-flex', gap: 2, alignItems: 'center' }} aria-label={`${count} Stars`}>
    {Array.from({ length: count }).map((_, i) => (
      <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill="var(--gold)">
        <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
      </svg>
    ))}
  </span>
);
