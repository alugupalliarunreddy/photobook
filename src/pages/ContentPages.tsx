import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, Minus, Search, CheckCircle2, Mail, MapPin, MessageCircle, MessageSquare, Phone } from 'lucide-react';
import { BRAND_STORY_ITEMS, CRAFT_PILLARS, FAQ_CATEGORIES, POLICY_PAGES, WHATSAPP_DISPLAY, WHATSAPP_NUMBER, WHATSAPP_URL } from '../data/content';
import { ActionButton } from '../components/ActionButton';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/catalog';

const AVG_AMBASSADOR_ORDER_USD = 48;
const AMBASSADOR_COMMISSION_RATE = 0.15;

export const AboutPage: React.FC = () => (
  <div className="pix-container pix-section">
    <div style={{ background: 'var(--pebble)', borderRadius: 24, padding: '58px 44px', textAlign: 'center', marginBottom: 32 }}>
      <p style={{ fontFamily: 'var(--second-font)', fontSize: 16, color: 'var(--grain)', marginBottom: 8, textTransform: 'lowercase' }}>
        meet the brand
      </p>
      <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 'clamp(34px, 4.4vw, 54px)', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 14 }}>
        The story behind your stories
      </h1>
      <p style={{ fontSize: 17, color: 'var(--slate)', maxWidth: 620, margin: '0 auto 28px', lineHeight: 1.55 }}>
        photobook &amp; co. exists to rescue your most cherished memories from forgotten camera rolls and turn them into heirloom
        photobooks and editorial magazines you&apos;ll love displaying forever.
      </p>
      <ActionButton to="/collections/all" variant="dark" size="md">explore templates</ActionButton>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20, marginBottom: 36 }}>
      {BRAND_STORY_ITEMS.map((item) => (
        <div key={item.id} style={{ background: 'var(--light-grey)', borderRadius: 20, padding: '28px 24px' }}>
          <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 22, fontWeight: 600, marginBottom: 10, textTransform: 'lowercase' }}>
            {item.title}
          </h3>
          <p style={{ fontSize: 15, color: 'var(--slate)', lineHeight: 1.55 }}>{item.body}</p>
        </div>
      ))}
    </div>

    {/* Impact */}
    <div
      style={{
        background: '#eef4ef',
        borderRadius: 24,
        padding: '48px 40px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 32,
        alignItems: 'center',
        marginBottom: 36,
      }}
      className="two-col"
    >
      <div>
        <span className="pix-badge green" style={{ marginBottom: 12 }}>sustainably printed</span>
        <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 44, fontWeight: 700, color: 'var(--green)', lineHeight: 1.05, marginBottom: 12 }}>
          Archival FSC-certified paper
        </h2>
        <p style={{ fontSize: 16, color: 'var(--slate)', lineHeight: 1.6, marginBottom: 20 }}>
          every keepsake we print uses FSC-certified sustainably sourced paper and local print hubs to lower transit
          emissions — crafted with care to last for generations.
        </p>
      </div>
      <img src="/images/story-img.jpg" alt="Photobook & Co. craftsmanship" style={{ width: '100%', borderRadius: 18, objectFit: 'cover', maxHeight: 360 }} />
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }} className="three-col">
      {CRAFT_PILLARS.map((p) => (
        <div key={p.id} style={{ background: 'var(--light-grey)', borderRadius: 20, overflow: 'hidden' }}>
          <img src={p.image} alt={p.title} style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }} />
          <div style={{ padding: 22 }}>
            <h4 style={{ fontFamily: 'var(--second-font)', fontSize: 20, marginBottom: 6, textTransform: 'lowercase' }}>{p.title}</h4>
            <p style={{ fontSize: 14.5, color: 'var(--slate)' }}>{p.description}</p>
          </div>
        </div>
      ))}
    </div>

    <style>{`
      @media (max-width: 860px) {
        .two-col, .three-col { grid-template-columns: 1fr !important; }
      }
    `}</style>
  </div>
);

export const FaqPage: React.FC = () => {
  const { setChatOpen } = useStore();
  const [query, setQuery] = useState('');
  const [openKey, setOpenKey] = useState<string>('0-0');

  const filtered = FAQ_CATEGORIES.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (i) =>
        !query.trim() ||
        i.q.toLowerCase().includes(query.toLowerCase()) ||
        i.a.toLowerCase().includes(query.toLowerCase())
    ),
  })).filter((cat) => cat.items.length > 0);

  return (
    <div className="pix-container pix-section" style={{ maxWidth: 880 }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 'clamp(34px, 4vw, 48px)', fontWeight: 700, marginBottom: 10, textTransform: 'lowercase' }}>
          frequently asked questions
        </h1>
        <p style={{ fontSize: 16, color: 'var(--slate)', marginBottom: 22 }}>
          quick answers on shipping, binding, designing, and our 30-day guarantee.
        </p>
        <div style={{ position: 'relative', maxWidth: 480, margin: '0 auto' }}>
          <Search size={17} color="var(--grain)" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            className="pix-input"
            placeholder="search answers..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: 44, borderRadius: 100 }}
          />
        </div>
      </div>

      {filtered.map((cat, ci) => (
        <div key={cat.category} style={{ marginBottom: 28 }}>
          <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 22, color: 'var(--grain)', marginBottom: 12, textTransform: 'lowercase' }}>
            {cat.category}
          </h2>
          <div style={{ background: 'var(--light-grey)', borderRadius: 20, padding: '4px 24px' }}>
            {cat.items.map((item, ii) => {
              const key = `${ci}-${ii}`;
              const isOpen = openKey === key;
              return (
                <div key={key} style={{ borderBottom: ii < cat.items.length - 1 ? '1px solid #e7e7e7' : 'none' }}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenKey(isOpen ? '' : key)}
                    style={{
                      width: '100%',
                      padding: '18px 0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      textAlign: 'left',
                      gap: 16,
                    }}
                  >
                    <span style={{ fontFamily: 'var(--second-font)', fontSize: 17.5, fontWeight: 600, textTransform: 'lowercase' }}>
                      {item.q}
                    </span>
                    {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                  </button>
                  {isOpen && (
                    <p style={{ fontSize: 15, color: 'var(--slate)', lineHeight: 1.6, paddingBottom: 18 }}>
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div style={{ background: 'var(--petal)', borderRadius: 20, padding: '32px 24px', textAlign: 'center', marginTop: 32 }}>
        <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 24, marginBottom: 8 }}>still need help?</h3>
        <p style={{ color: 'var(--slate)', marginBottom: 18 }}>chat live with our support team or drop us a message.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <ActionButton variant="dark" size="sm" onClick={() => setChatOpen(true)}>start live chat</ActionButton>
          <ActionButton to="/contact" variant="outlined" size="sm">contact page</ActionButton>
        </div>
      </div>
    </div>
  );
};

export const AmbassadorPage: React.FC = () => {
  const { showToast, currency } = useStore();
  const [salesPerMonth, setSalesPerMonth] = useState(25);
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="pix-container pix-section">
      <div
        className="two-col"
        style={{
          background: 'var(--sunbeam)',
          borderRadius: 24,
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          alignItems: 'center',
          marginBottom: 32,
        }}
      >
        <div style={{ padding: '48px 42px' }}>
          <span className="pix-badge demand" style={{ marginBottom: 12 }}>photobook &amp; co. creators</span>
          <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 'clamp(32px, 3.8vw, 48px)', fontWeight: 700, lineHeight: 1.08, marginBottom: 12, textTransform: 'lowercase' }}>
            become a photobook &amp; co. ambassador
          </h1>
          <p style={{ fontSize: 16, color: 'var(--slate)', lineHeight: 1.55, marginBottom: 24 }}>
            earn up to 20% commission sharing your travel albums on Instagram, TikTok, or YouTube, plus complimentary
            keepsakes for top creators.
          </p>
          <div style={{ background: '#fff', borderRadius: 16, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 6 }}>
              <span>estimated monthly referrals</span>
              <strong>{salesPerMonth} books</strong>
            </div>
            <input
              type="range"
              className="pix-range"
              min={5}
              max={150}
              value={salesPerMonth}
              onChange={(e) => setSalesPerMonth(Number(e.target.value))}
            />
            <div style={{ marginTop: 12, fontFamily: 'var(--second-font)', fontSize: 24, fontWeight: 700, color: 'var(--green)' }}>
              est. {formatPrice(salesPerMonth * AVG_AMBASSADOR_ORDER_USD * AMBASSADOR_COMMISSION_RATE, currency)} / month
            </div>
          </div>
        </div>
        <img src="/images/slide-3.jpg" alt="Photobook & Co. ambassador" style={{ width: '100%', height: '100%', minHeight: 380, objectFit: 'cover' }} />
      </div>

      <div style={{ maxWidth: 560, margin: '0 auto', background: 'var(--light-grey)', borderRadius: 24, padding: '36px 32px' }}>
        {submitted ? (
          <div style={{ textAlign: 'center' }}>
            <CheckCircle2 size={46} color="var(--green)" style={{ margin: '0 auto 12px' }} />
            <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 26, marginBottom: 8 }}>application received!</h2>
            <p style={{ color: 'var(--slate)' }}>our creator team reviews applications within 2 business days.</p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
              showToast('ambassador application submitted!');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 26, textAlign: 'center', marginBottom: 6, textTransform: 'lowercase' }}>
              apply in 60 seconds
            </h2>
            <input required className="pix-input" placeholder="full name" />
            <input required type="email" className="pix-input" placeholder="email address" />
            <input required className="pix-input" placeholder="primary handle (@instagram / @tiktok)" />
            <textarea className="pix-input" rows={3} placeholder="tell us about your travel or lifestyle content..." />
            <ActionButton type="submit" variant="dark" size="md" fullWidth>submit application</ActionButton>
          </form>
        )}
      </div>

      <style>{`@media (max-width: 860px) { .two-col { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { showToast, setChatOpen } = useStore();
  const [sent, setSent] = useState(false);

  return (
    <div className="pix-container pix-section" style={{ maxWidth: 920 }}>
      <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 40, fontWeight: 700, textAlign: 'center', marginBottom: 10, textTransform: 'lowercase' }}>
        contact us
      </h1>
      <p style={{ textAlign: 'center', color: 'var(--slate)', marginBottom: 32 }}>
        questions about an order, custom event bulk printing, or collaborations? we&apos;d love to hear from you.
      </p>

      <div className="two-col" style={{ display: 'grid', gridTemplateColumns: '0.85fr 1.15fr', gap: 28 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ background: 'var(--sage-soft)', borderRadius: 18, padding: 22 }}>
            <MessageCircle size={20} color="var(--green)" style={{ marginBottom: 8 }} />
            <div style={{ fontFamily: 'var(--second-font)', fontWeight: 600 }}>whatsapp &amp; phone</div>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'block', fontSize: 14.5, fontWeight: 600, color: 'var(--green)', textDecoration: 'underline', marginTop: 2 }}
            >
              Chat on WhatsApp · {WHATSAPP_DISPLAY}
            </a>
            <a
              href={`tel:+${WHATSAPP_NUMBER}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--slate)', marginTop: 6 }}
            >
              <Phone size={13} /> Call {WHATSAPP_DISPLAY}
            </a>
          </div>
          <div style={{ background: 'var(--light-grey)', borderRadius: 18, padding: 22 }}>
            <Mail size={20} style={{ marginBottom: 8 }} />
            <div style={{ fontFamily: 'var(--second-font)', fontWeight: 600 }}>email support</div>
            <div style={{ fontSize: 14, color: 'var(--slate)' }}>hello@photobookandco.com</div>
          </div>
          <div style={{ background: 'var(--petal)', borderRadius: 18, padding: 22 }}>
            <MessageSquare size={20} style={{ marginBottom: 8 }} />
            <div style={{ fontFamily: 'var(--second-font)', fontWeight: 600 }}>live chat</div>
            <button onClick={() => setChatOpen(true)} style={{ fontSize: 14, textDecoration: 'underline', color: 'var(--dark)' }}>
              open support chat
            </button>
          </div>
          <div style={{ background: 'var(--pebble)', borderRadius: 18, padding: 22 }}>
            <MapPin size={20} style={{ marginBottom: 8 }} />
            <div style={{ fontFamily: 'var(--second-font)', fontWeight: 600 }}>global print hubs</div>
            <div style={{ fontSize: 14, color: 'var(--slate)' }}>US · UK · EU · Australia</div>
          </div>
        </div>

        <div style={{ background: 'var(--light-grey)', borderRadius: 24, padding: 30 }}>
          {sent ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <CheckCircle2 size={46} color="var(--green)" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 24, marginBottom: 8 }}>message sent!</h3>
              <p style={{ color: 'var(--slate)' }}>our team will get back to you within 24 hours.</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
                showToast('message sent to support!');
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <input required className="pix-input" placeholder="your name" />
              <input required type="email" className="pix-input" placeholder="email address" />
              <input className="pix-input" placeholder="order number (optional)" />
              <textarea required className="pix-input" rows={4} placeholder="how can we help?" />
              <ActionButton type="submit" variant="dark" size="md" fullWidth>send message</ActionButton>
            </form>
          )}
        </div>
      </div>

      <style>{`@media (max-width: 820px) { .two-col { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
};

export const PolicyPage: React.FC = () => {
  const { policy = 'orders' } = useParams();
  const data = POLICY_PAGES[policy];

  if (!data) {
    return (
      <div className="pix-container pix-section" style={{ maxWidth: 640 }}>
        <div style={{ background: 'var(--light-grey)', borderRadius: 24, padding: '56px 32px', textAlign: 'center' }}>
          <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 34, fontWeight: 700, marginBottom: 10, textTransform: 'lowercase' }}>
            policy not found
          </h1>
          <p style={{ fontSize: 15.5, color: 'var(--slate)', marginBottom: 24 }}>
            we couldn&apos;t find a help page for &ldquo;{policy}&rdquo;.
          </p>
          <ActionButton to="/help/orders" variant="dark" size="sm">view orders &amp; shipping</ActionButton>
        </div>
      </div>
    );
  }

  return (
    <div className="pix-container pix-section" style={{ maxWidth: 820 }}>
      <div style={{ fontSize: 13.5, color: 'var(--grain)', marginBottom: 14 }}>
        <Link to="/" className="link-hover">home</Link> / help / {data.title}
      </div>
      <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 40, fontWeight: 700, marginBottom: 10, textTransform: 'lowercase' }}>
        {data.title}
      </h1>
      <p style={{ fontSize: 16.5, color: 'var(--slate)', marginBottom: 30 }}>{data.subtitle}</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {data.sections.map((s) => (
          <div key={s.heading} style={{ background: 'var(--light-grey)', borderRadius: 18, padding: '24px 26px' }}>
            <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 21, fontWeight: 600, marginBottom: 8, textTransform: 'lowercase' }}>
              {s.heading}
            </h2>
            <p style={{ fontSize: 15, color: 'var(--slate)', lineHeight: 1.6 }}>{s.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
