import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { featuredProducts, getLoadedCatalog, loadCatalog, slugify } from '../utils/catalog';
import type { Product } from '../types';
import { SERIES_ORDER } from '../data/content';
import { ProductCard } from '../components/ProductCard';
import { ActionButton } from '../components/ActionButton';

const COLLECTION_META: Record<string, { title: string; subtitle: string }> = {
  all: {
    title: 'all keepsake templates',
    subtitle: 'explore all 781 custom photobooks and editorial magazines — up to 50% off with instant PDF proof.',
  },
  gifting: {
    title: 'gifting collection',
    subtitle: 'thoughtful, ready-to-customize keepsakes guaranteed to make someone smile.',
  },
  photobooks: {
    title: 'custom photobooks',
    subtitle: 'thick archival pages, premium hardcovers, and effortless drag-and-drop layouts.',
  },
  magazines: {
    title: 'custom magazines',
    subtitle: 'your travels & moments, front-page featured in sleek editorial spreads.',
  },
  travel: {
    title: 'travel photobooks',
    subtitle: 'your journeys, perfectly told — from Paris and Tokyo to hidden coastal escapes.',
  },
  'national-parks': {
    title: 'national parks series',
    subtitle: 'your adventures, forever treasured in nature-inspired keepsake covers.',
  },
  moments: {
    title: 'moments series',
    subtitle: 'everyday milestones, seasons, and spontaneous memories held between pages.',
  },
  romance: {
    title: 'romance & honeymoon',
    subtitle: 'your love story, artfully printed for anniversaries, weddings, and honeymoons.',
  },
  'summer-edit': {
    title: 'summer edit',
    subtitle: 'sun-kissed memories captured in our bestselling magazine templates.',
  },
  yearbooks: {
    title: 'yearbook series',
    subtitle: 'wrap up your entire year in one iconic coffee-table volume.',
  },
  baby: {
    title: 'baby series',
    subtitle: 'gentle pastel templates designed for first smiles, milestones, and family stories.',
  },
};

export const CollectionPage: React.FC = () => {
  const { slug = 'all' } = useParams();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'custom-photobook' | 'custom-magazine'>('all');
  const [seriesFilter, setSeriesFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');
  const [visibleCount, setVisibleCount] = useState(24);
  const [catalog, setCatalog] = useState<Product[]>(() => getLoadedCatalog());
  const [loadingCatalog, setLoadingCatalog] = useState(catalog.length <= featuredProducts.length);

  useEffect(() => {
    let active = true;
    loadCatalog().then((items) => {
      if (active) {
        setCatalog(items);
        setLoadingCatalog(false);
      }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setSearch('');
    setTypeFilter('all');
    setSeriesFilter('all');
    setVisibleCount(24);
  }, [slug]);

  const meta = COLLECTION_META[slug] || {
    title: slug.replace(/-/g, ' '),
    subtitle: 'discover customizable templates designed to bring your memories to life.',
  };

  const availableSeries = useMemo(() => {
    const present = new Set(catalog.map((p) => p.series));
    return SERIES_ORDER.filter((s) => present.has(s));
  }, [catalog]);

  const filtered = useMemo(() => {
    let list = [...catalog];

    // Collection route filter
    if (slug === 'photobooks') list = list.filter((p) => p.type === 'custom-photobook');
    else if (slug === 'magazines') list = list.filter((p) => p.type === 'custom-magazine');
    else if (slug === 'gifting')
      list = list.filter((p) =>
        ['gifting series', 'romance series', 'moments series', 'honeymoon series', 'the travel series'].includes(p.series)
      );
    else if (slug === 'national-parks') list = list.filter((p) => p.series === 'national parks series');
    else if (slug === 'summer-edit') list = list.filter((p) => p.series === 'summer edit');
    else if (slug !== 'all') {
      list = list.filter(
        (p) => slugify(p.collection) === slugify(slug) || slugify(p.series) === slugify(slug)
      );
    }

    if (typeFilter !== 'all') list = list.filter((p) => p.type === typeFilter);
    if (seriesFilter !== 'all') list = list.filter((p) => p.series === seriesFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.series.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.collection.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') list.sort((a, b) => (a.pricing?.baseDiscounted || 0) - (b.pricing?.baseDiscounted || 0));
    else if (sortBy === 'price-desc') list.sort((a, b) => (b.pricing?.baseDiscounted || 0) - (a.pricing?.baseDiscounted || 0));
    else if (sortBy === 'newest') list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id);
    else {
      const featIds = new Map(featuredProducts.map((fp, i) => [fp.id, i]));
      list.sort((a, b) => {
        const fa = featIds.has(a.id) ? featIds.get(a.id)! : 1000;
        const fb = featIds.has(b.id) ? featIds.get(b.id)! : 1000;
        if (fa !== fb) return fa - fb;
        return (a.priority ?? 999) - (b.priority ?? 999);
      });
    }

    return list;
  }, [catalog, slug, typeFilter, seriesFilter, search, sortBy]);

  return (
    <div className="pix-container pix-section">
      {/* Banner */}
      <div
        style={{
          background: slug === 'gifting' ? 'var(--petal)' : 'var(--pebble)',
          borderRadius: 24,
          padding: '44px 40px',
          marginBottom: 28,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20,
        }}
      >
        <div>
          <div style={{ fontSize: 13, color: 'var(--grain)', marginBottom: 8, textTransform: 'lowercase' }}>
            <Link to="/" className="link-hover">home</Link> / {meta.title}
          </div>
          <h1
            style={{
              fontFamily: 'var(--second-font)',
              fontSize: 'clamp(30px, 4vw, 48px)',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: 'var(--shutter)',
              textTransform: 'lowercase',
              marginBottom: 8,
            }}
          >
            {meta.title}
          </h1>
          <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 580, textTransform: 'lowercase' }}>
            {meta.subtitle}
          </p>
        </div>

        <ActionButton to="/studio/232" variant="dark" size="sm">
          <Sparkles size={16} /> start from scratch
        </ActionButton>
      </div>

      {/* Category Pills */}
      <div className="no-scrollbar" style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 14, marginBottom: 14 }}>
        {[
          { label: 'all', to: '/collections/all' },
          { label: 'gifting', to: '/collections/gifting' },
          { label: 'photobooks', to: '/collections/photobooks' },
          { label: 'magazines', to: '/collections/magazines' },
          { label: 'travel', to: '/collections/travel' },
          { label: 'national parks', to: '/collections/national-parks' },
          { label: 'moments', to: '/collections/moments' },
          { label: 'romance', to: '/collections/romance' },
          { label: 'summer edit', to: '/collections/summer-edit' },
          { label: 'yearbooks', to: '/collections/yearbooks' },
          { label: 'baby', to: '/collections/baby' },
        ].map((chip) => {
          const active = slug === chip.to.split('/').pop();
          return (
            <Link
              key={chip.to}
              to={chip.to}
              onClick={() => { setSeriesFilter('all'); setVisibleCount(24); }}
              style={{
                padding: '9px 18px',
                borderRadius: 100,
                fontFamily: 'var(--second-font)',
                fontSize: 14.5,
                whiteSpace: 'nowrap',
                background: active ? 'var(--dark)' : 'var(--light-grey)',
                color: active ? '#fff' : 'var(--dark)',
                border: active ? '1.5px solid var(--dark)' : '1.5px solid #e7e7e7',
                transition: 'all 0.2s ease',
                textTransform: 'lowercase',
              }}
            >
              {chip.label}
            </Link>
          );
        })}
      </div>

      {/* Search & Filters */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(220px, 1.6fr) repeat(3, minmax(150px, 1fr))',
          gap: 12,
          marginBottom: 24,
        }}
        className="filter-bar"
      >
        <div style={{ position: 'relative' }}>
          <Search size={17} color="var(--grain)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="pix-input"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setVisibleCount(24); }}
            placeholder="search city, theme, or series (e.g. paris, japan, ski)..."
            style={{ paddingLeft: 40 }}
          />
        </div>

        <select
          aria-label="Filter by product type"
          className="pix-input"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as any)}
        >
          <option value="all">all formats</option>
          <option value="custom-photobook">custom photobooks</option>
          <option value="custom-magazine">custom magazines</option>
        </select>

        <select
          aria-label="Filter by series"
          className="pix-input"
          value={seriesFilter}
          onChange={(e) => { setSeriesFilter(e.target.value); setVisibleCount(24); }}
        >
          <option value="all">all series ({availableSeries.length})</option>
          {availableSeries.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          aria-label="Sort products"
          className="pix-input"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
        >
          <option value="featured">sort: featured</option>
          <option value="newest">sort: newest first</option>
          <option value="price-asc">price: low to high</option>
          <option value="price-desc">price: high to low</option>
        </select>
      </div>

      {/* Count */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, fontSize: 14, color: 'var(--slate)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <SlidersHorizontal size={15} />{' '}
          {loadingCatalog
            ? 'loading full template catalog...'
            : `showing ${Math.min(visibleCount, filtered.length)} of ${filtered.length} templates`}
        </span>
        {(search || seriesFilter !== 'all' || typeFilter !== 'all') && (
          <button
            type="button"
            onClick={() => { setSearch(''); setSeriesFilter('all'); setTypeFilter('all'); }}
            style={{ textDecoration: 'underline', color: 'var(--dark)' }}
          >
            clear filters
          </button>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div
          style={{
            background: 'var(--light-grey)',
            borderRadius: 20,
            padding: '64px 24px',
            textAlign: 'center',
          }}
        >
          <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 24, marginBottom: 8 }}>no templates matched</h3>
          <p style={{ color: 'var(--slate)', marginBottom: 20 }}>try another city name or start a completely blank book.</p>
          <ActionButton to="/studio/232" variant="dark" size="sm">start from scratch</ActionButton>
        </div>
      ) : (
        <>
          <div
            className="catalog-grid"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 20 }}
          >
            {filtered.slice(0, visibleCount).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {visibleCount < filtered.length && (
            <div style={{ textAlign: 'center', marginTop: 38 }}>
              <ActionButton
                variant="outlined"
                size="md"
                onClick={() => setVisibleCount((c) => c + 24)}
              >
                load more ({filtered.length - visibleCount} remaining)
              </ActionButton>
            </div>
          )}
        </>
      )}

      <style>{`
        @media (max-width: 1120px) {
          .catalog-grid { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
        }
        @media (max-width: 900px) {
          .filter-bar { grid-template-columns: 1fr 1fr !important; }
          .catalog-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        }
        @media (max-width: 560px) {
          .filter-bar { grid-template-columns: 1fr !important; }
          .catalog-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
