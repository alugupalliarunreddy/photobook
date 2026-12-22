import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Check, Instagram, Facebook, Youtube, Linkedin, MessageCircle, Sparkles } from 'lucide-react';
import { CURRENCY_CONFIG, OCCASIONS, SOCIAL_LINKS, WHATSAPP_DISPLAY } from '../data/content';
import { useStore } from '../context/StoreContext';
import type { CurrencyCode } from '../types';
import { BrandLogo } from './BrandMarks';

const socialIcon = (name: string) => {
  switch (name) {
    case 'instagram': return <Instagram size={15} />;
    case 'youtube': return <Youtube size={15} />;
    case 'linkedin': return <Linkedin size={15} />;
    case 'facebook': return <Facebook size={15} />;
    case 'whatsapp': return <MessageCircle size={15} />;
    default: return <Sparkles size={15} />;
  }
};

export const Footer: React.FC = () => {
  const { currency, setCurrency, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      showToast('please enter a valid email address');
      return;
    }
    setJoined(true);
    setEmail('');
    showToast('subscribed to photobook & co. notes!');
  };

  return (
    <footer style={{ background: 'var(--shutter)', color: '#ffffff', marginTop: 64 }}>
      <div className="pix-container" style={{ paddingTop: 58, paddingBottom: 34 }}>
        <div
          className="atelier-footer-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(260px, 1.4fr) repeat(3, minmax(140px, 1fr))',
            gap: 40,
          }}
        >
          <div>
            <div style={{ marginBottom: 14 }}>
              <BrandLogo color="#f8f3ec" size={22} />
            </div>
            <p style={{ fontSize: 14.5, color: '#c4b8aa', maxWidth: 320, lineHeight: 1.6, marginBottom: 18 }}>
              Handcrafted wedding, travel, baby &amp; family photobooks designed in minutes with instant view-only PDF proofs.
            </p>
            <form
              onSubmit={handleJoin}
              style={{
                display: 'flex',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.16)',
                borderRadius: 999,
                padding: '4px 4px 4px 16px',
                maxWidth: 350,
              }}
            >
              <input
                type="email"
                placeholder="email for seasonal offers"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  fontSize: 13.5,
                  minWidth: 0,
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '9px 18px',
                  borderRadius: 999,
                  background: joined ? 'var(--sage)' : 'var(--terracotta)',
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                {joined ? <><Check size={14} /> Joined</> : 'Join'}
              </button>
            </form>
          </div>

          <div>
            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 17, marginBottom: 14, color: '#fff' }}>Occasions</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: '#c4b8aa' }}>
              {OCCASIONS.slice(0, 6).map((occ) => (
                <li key={occ.id}>
                  <Link to={`/studio/162?occasion=${occ.id}`} className="link-hover">{occ.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 17, marginBottom: 14, color: '#fff' }}>Studio &amp; Help</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: '#c4b8aa' }}>
              <li><Link to="/studio/162" className="link-hover">Create Book</Link></li>
              <li><Link to="/collections/all" className="link-hover">All Templates</Link></li>
              <li><Link to="/gift-card" className="link-hover">Gift Cards</Link></li>
              <li><Link to="/about" className="link-hover">Our Craft</Link></li>
              <li><Link to="/faq" className="link-hover">FAQ</Link></li>
              <li><Link to="/help/orders" className="link-hover">Shipping &amp; Orders</Link></li>
              <li><Link to="/help/refund-policy" className="link-hover">Returns &amp; Guarantee</Link></li>
              <li><Link to="/admin/orders" className="link-hover">Orders Dashboard</Link></li>
              <li><Link to="/contact" className="link-hover">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 17, marginBottom: 14, color: '#fff' }}>Connect</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9, fontSize: 14, color: '#c4b8aa' }}>
              {SOCIAL_LINKS.map((s) => (
                <li key={s.name}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-hover" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, textTransform: 'capitalize' }}>
                    {socialIcon(s.name)} {s.name === 'whatsapp' ? `WhatsApp (${WHATSAPP_DISPLAY})` : s.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.12)',
            marginTop: 40,
            paddingTop: 22,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 14,
            fontSize: 13,
            color: '#a89c8e',
          }}
        >
          <span>© 2026 Photobook &amp; Co. All rights reserved.</span>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Globe size={15} />
            <select
              aria-label="Select currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              style={{
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 999,
                padding: '6px 14px',
                fontSize: 13,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {Object.entries(CURRENCY_CONFIG).map(([code, cfg]) => (
                <option key={code} value={code} style={{ color: '#1f1a17' }}>
                  {cfg.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) { .atelier-footer-grid { grid-template-columns: 1fr 1fr !important; } }
        @media (max-width: 560px) { .atelier-footer-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </footer>
  );
};
