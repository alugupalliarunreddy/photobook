import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, X, ChevronDown, User } from 'lucide-react';
import { BrandLogo } from './BrandMarks';
import { useStore } from '../context/StoreContext';
import { OCCASIONS } from '../data/content';

export const Header: React.FC = () => {
  const { cartCount, user } = useStore();
  const location = useLocation();
  const [occOpen, setOccOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOccOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) setOccOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOccOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  return (
    <header
      ref={dropRef}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 60,
        background: 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #ececec',
      }}
    >
      {/* Top thin announcement ribbon */}
      <div
        style={{
          background: 'var(--pebble)',
          color: 'var(--shutter)',
          fontSize: 13,
          fontFamily: 'var(--second-font)',
          textAlign: 'center',
          padding: '8px 16px',
          letterSpacing: '-0.01em',
          borderBottom: '1px solid #eaeaea',
        }}
      >
        Handcrafted in India · Instant View-Only PDF Proof · Optional <strong>Full Customisation (+₹500)</strong> · Free shipping over ₹6,300
      </div>

      <div
        className="pix-container"
        style={{
          height: 68,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button
            className={`burger-button ${mobileOpen ? 'opened' : ''} mobile-only`}
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
            style={{ display: 'none' }}
          >
            <span />
            <span />
            <span />
          </button>
          <Link to="/" aria-label="Photobook & Co. Home">
            <BrandLogo size={21} />
          </Link>
        </div>

        {/* Center nav */}
        <nav className="desktop-nav" aria-label="Main navigation" style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Link
            to="/studio/162"
            className={`link-hover ${location.pathname.startsWith('/studio') ? 'active' : ''}`}
            style={{ fontSize: 14.5, fontWeight: 600, color: 'var(--terracotta)' }}
          >
            Create Book
          </Link>

          <div style={{ position: 'relative' }}>
            <button
              type="button"
              aria-expanded={occOpen}
              aria-haspopup="true"
              onClick={() => setOccOpen((v) => !v)}
              className="link-hover"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 14.5, fontWeight: 500 }}
            >
              Occasions <ChevronDown size={15} style={{ transform: occOpen ? 'rotate(180deg)' : undefined, transition: 'transform 0.2s' }} />
            </button>

            {occOpen && (
              <div
                className="animate-fade"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 18px)',
                  left: -140,
                  width: 580,
                  background: '#fff',
                  border: '1px solid var(--border)',
                  borderRadius: 16,
                  boxShadow: '0 22px 50px rgba(31,26,23,0.12)',
                  padding: 18,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                }}
              >
                {OCCASIONS.map((occ) => (
                  <Link
                    key={occ.id}
                    to={`/studio/162?occasion=${occ.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 9,
                      borderRadius: 10,
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    <span
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 8,
                        overflow: 'hidden',
                        flexShrink: 0,
                        background: occ.coverColor,
                        border: '1px solid var(--border)',
                      }}
                    >
                      <img src={occ.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </span>
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 14.5, fontWeight: 600, color: 'var(--ink)' }}>
                        {occ.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{occ.shortTitle} preset</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link to="/collections/all" className={`link-hover ${location.pathname.startsWith('/collections') ? 'active' : ''}`} style={{ fontSize: 14.5, fontWeight: 500 }}>
            Templates
          </Link>
          <Link to="/gift-card" className={`link-hover ${location.pathname === '/gift-card' ? 'active' : ''}`} style={{ fontSize: 14.5, fontWeight: 500 }}>
            Gift Cards
          </Link>
          <Link to="/about" className={`link-hover ${location.pathname === '/about' ? 'active' : ''}`} style={{ fontSize: 14.5, fontWeight: 500 }}>
            Our Craft
          </Link>
          <Link to="/faq" className={`link-hover ${location.pathname === '/faq' ? 'active' : ''}`} style={{ fontSize: 14.5, fontWeight: 500 }}>
            FAQ
          </Link>
        </nav>

        {/* Right utility */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Link
            to="/login"
            aria-label={user ? 'Account' : 'Sign In'}
            className="desktop-nav"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 500, color: 'var(--ink-soft)' }}
          >
            <User size={18} strokeWidth={1.8} />
            {user ? user.name.split(' ')[0] : 'Sign In'}
          </Link>
          <Link
            to="/cart"
            aria-label={`Cart (${cartCount} items)`}
            style={{
              position: 'relative',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '8px 15px',
              borderRadius: 999,
              background: 'var(--ink)',
              color: '#fff',
              fontSize: 13.5,
              fontWeight: 600,
            }}
          >
            <ShoppingBag size={16} strokeWidth={1.9} />
            <span>Cart</span>
            {cartCount > 0 && (
              <span
                style={{
                  minWidth: 20,
                  height: 20,
                  borderRadius: 999,
                  background: 'var(--terracotta)',
                  color: '#fff',
                  fontSize: 11,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 5px',
                }}
              >
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 100 }}
          onClick={() => setMobileOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '84%',
              maxWidth: 320,
              height: '100%',
              background: 'var(--bg)',
              padding: 22,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              animation: 'slideInRight 0.25s ease',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
              <BrandLogo size={18} />
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X size={22} />
              </button>
            </div>
            {[
              { label: 'Home', to: '/' },
              { label: 'Create Your Book', to: '/studio/162' },
              { label: 'Wedding & Marriage', to: '/studio/162?occasion=wedding' },
              { label: 'Anniversary', to: '/studio/162?occasion=anniversary' },
              { label: 'Travel & Honeymoon', to: '/studio/162?occasion=travel' },
              { label: 'Baby & First Year', to: '/studio/162?occasion=baby' },
              { label: 'All Templates', to: '/collections/all' },
              { label: 'Gift Cards', to: '/gift-card' },
              { label: 'Our Craft', to: '/about' },
              { label: 'FAQ', to: '/faq' },
              { label: 'Account & Drafts', to: '/profile/information' },
              { label: 'Contact', to: '/contact' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                style={{ fontSize: 16, fontWeight: 500, padding: '6px 0', borderBottom: '1px solid var(--border)' }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 960px) {
          .desktop-nav { display: none !important; }
          .mobile-only { display: inline-flex !important; }
        }
      `}</style>
    </header>
  );
};
