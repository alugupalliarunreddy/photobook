import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Check,
  Lock,
  ArrowRight,
  Palette,
  Type,
  Grid,
  ShieldCheck,
  Truck,
  BookOpen,
  FileText,
} from 'lucide-react';
import {
  CRAFT_PILLARS,
  FAMOUS_FONTS,
  FULL_CUSTOMIZATION_FEE_INR,
  INSTAGRAM_POSTS,
  OCCASIONS,
  TRUSTPILOT_REVIEWS,
} from '../data/content';
import { CoverSymbolIcon } from '../components/CoverSymbols';
import { ActionButton } from '../components/ActionButton';
import { GoldStars } from '../components/BrandMarks';
import type { OccasionId } from '../types';

export const HomePage: React.FC = () => {
  const [selectedOcc, setSelectedOcc] = useState<OccasionId>('wedding');

  const activeOcc = useMemo(
    () => OCCASIONS.find((o) => o.id === selectedOcc) || OCCASIONS[0],
    [selectedOcc]
  );

  const activeFont = useMemo(
    () => FAMOUS_FONTS.find((f) => f.id === activeOcc.font) || FAMOUS_FONTS[0],
    [activeOcc.font]
  );

  const coverImg =
    selectedOcc === 'wedding' ? '/images/wedding-cover.jpg' : activeOcc.image;

  return (
    <div>
      {/* 1. CLEAN SPLIT HERO — seamless open surface, no grid/border lines */}
      <section style={{ background: 'linear-gradient(180deg, #faf9f7 0%, #f3f1ed 100%)' }}>
        <div
          className="pix-container hero-split"
          style={{
            display: 'grid',
            gridTemplateColumns: '1.08fr 0.92fr',
            gap: 52,
            alignItems: 'center',
            paddingTop: 58,
            paddingBottom: 68,
          }}
        >
          <div className="animate-up">
            <div className="eyebrow">handcrafted keepsake books · made in india</div>
            <h1
              style={{
                fontFamily: 'var(--second-font)',
                fontSize: 'clamp(36px, 4.6vw, 60px)',
                fontWeight: 700,
                lineHeight: 1.06,
                letterSpacing: '-0.025em',
                color: 'var(--shutter)',
                marginBottom: 18,
              }}
            >
              Heirloom books for every story worth holding.
            </h1>
            <p style={{ fontSize: 17, color: 'var(--slate)', maxWidth: 510, lineHeight: 1.6, marginBottom: 24 }}>
              Design custom wedding, anniversary, travel, baby, and family photobooks in our calm studio. Choose your
              cover color, famous font, symbol, and 1–4 images per page — then inspect an instant{' '}
              <strong>view-only PDF proof</strong> before printing.
            </p>

            {/* Quick occasion switcher pills for live hero book preview */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
              {OCCASIONS.slice(0, 6).map((occ) => {
                const active = selectedOcc === occ.id;
                return (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => setSelectedOcc(occ.id)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 100,
                      fontFamily: 'var(--second-font)',
                      fontSize: 13.5,
                      fontWeight: 500,
                      border: active ? '1.5px solid var(--dark)' : '1.5px solid #dedede',
                      background: active ? 'var(--dark)' : '#fff',
                      color: active ? '#fff' : 'var(--dark)',
                      transition: 'all 0.2s',
                    }}
                  >
                    {occ.shortTitle}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 26 }}>
              <ActionButton to={`/studio/162?occasion=${activeOcc.id}`} variant="dark" size="lg" withShadow>
                <BookOpen size={18} /> Create Your Book
              </ActionButton>
              <ActionButton to="/collections/all" variant="outlined" size="lg">
                Explore Templates
              </ActionButton>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, fontSize: 13.5, color: 'var(--slate)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Lock size={15} color="var(--dark)" /> View-only PDF proof
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={15} color="var(--dark)" /> Full Customisation +₹{FULL_CUSTOMIZATION_FEE_INR}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Truck size={15} color="var(--green)" /> Free shipping over ₹6,300
              </span>
            </div>
          </div>

          {/* Live 3D Hardcover Mockup */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Link
              to={`/studio/162?occasion=${activeOcc.id}`}
              style={{
                width: '100%',
                maxWidth: 365,
                aspectRatio: '3 / 4',
                borderRadius: '3px 10px 10px 3px',
                background: activeOcc.coverColor,
                color: activeOcc.textColor,
                boxShadow: '0 24px 55px rgba(31,26,23,0.2), -6px 12px 24px rgba(31,26,23,0.1)',
                padding: '44px 32px 36px 38px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 24,
                position: 'relative',
                overflow: 'hidden',
                transition: 'background 0.35s ease, color 0.35s ease, transform 0.28s ease',
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 14,
                  background: 'linear-gradient(90deg, rgba(0,0,0,0.12) 0%, rgba(255,255,255,0.22) 32%, rgba(0,0,0,0.06) 54%, rgba(0,0,0,0) 100%)',
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  fontFamily: activeFont.family,
                  fontSize: activeFont.uppercase ? 34 : 42,
                  fontWeight: activeOcc.font === 'cormorant' ? 600 : 700,
                  textTransform: activeFont.uppercase ? 'uppercase' : 'none',
                  lineHeight: 1.04,
                  textAlign: 'center',
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                {activeOcc.defaultTitle}
              </div>

              <div
                style={{
                  width: '100%',
                  flex: 1,
                  borderRadius: 6,
                  overflow: 'hidden',
                  position: 'relative',
                  zIndex: 1,
                }}
              >
                <img
                  src={coverImg}
                  alt={activeOcc.title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = activeOcc.image;
                  }}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            </Link>
            <div style={{ marginTop: 14, fontSize: 12.5, color: 'var(--grain)' }}>
              {activeOcc.title} · {activeFont.name} · click cover to customize
            </div>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY OCCASION */}
      <section className="pix-container pix-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
          <div>
            <div className="eyebrow">every milestone, thoughtfully bound</div>
            <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 'clamp(28px, 3.4vw, 42px)', fontWeight: 700, color: 'var(--shutter)' }}>
              Shop by occasion
            </h2>
          </div>
          <Link to="/collections/all" className="link-hover" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, color: 'var(--dark)', fontSize: 14.5 }}>
            Browse all templates <ArrowRight size={16} />
          </Link>
        </div>

        <div className="occasions-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
          {OCCASIONS.map((occ) => (
            <Link
              key={occ.id}
              to={`/studio/162?occasion=${occ.id}`}
              className="product-card"
              style={{ padding: 0, overflow: 'hidden' }}
            >
              <div style={{ position: 'relative', width: '100%', aspectRatio: '4 / 3', overflow: 'hidden', background: occ.coverColor }}>
                <img
                  src={occ.id === 'wedding' ? '/images/wedding-cover.jpg' : occ.image}
                  alt={occ.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = occ.image;
                  }}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: 10,
                    left: 10,
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    background: occ.coverColor,
                    color: occ.textColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  }}
                >
                  <CoverSymbolIcon symbol={occ.symbol} size={15} color={occ.textColor} />
                </span>
              </div>
              <div style={{ padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 19, fontWeight: 600, marginBottom: 4, color: 'var(--shutter)' }}>
                  {occ.title}
                </h3>
                <p style={{ fontSize: 13.5, color: 'var(--slate)', lineHeight: 1.45, marginBottom: 12, flex: 1 }}>
                  {occ.subtitle}
                </p>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--dark)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  Start designing <ArrowRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. STUDIO CAPABILITIES OVERVIEW — soft borderless tonal surface */}
      <section className="pix-container pix-section">
        <div
          style={{
            background: '#f5f4f1',
            borderRadius: 26,
            padding: '50px 44px',
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 32px' }}>
            <div className="eyebrow">inside our studio</div>
            <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 'clamp(28px, 3.2vw, 40px)', fontWeight: 700, color: 'var(--shutter)', marginBottom: 10 }}>
              Every detail, effortlessly yours
            </h2>
            <p style={{ fontSize: 15.5, color: 'var(--slate)' }}>
              Open the studio when you&apos;re ready to upload photos, personalise covers, and generate your instant PDF proof.
            </p>
          </div>

          <div className="four-col-band" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18, marginBottom: 30 }}>
            {[
              { icon: <Palette size={22} />, title: '54 Cover Colors', desc: '9 curated hardcover families from burgundy & blush to sage, navy & mocha — plus custom hex.' },
              { icon: <Type size={22} />, title: '16 Famous Fonts', desc: 'Serif, sans-serif, script & display SIL-OFL fonts — selectable independently for title, subtitle, date & top label.' },
              { icon: <Grid size={22} />, title: '1–4 Photos / Page', desc: 'Switch between 1, 2, 3, or 4 images per page and watch your book reflow.' },
              { icon: <FileText size={22} />, title: 'View-Only PDF Proof', desc: 'Instant flat print-layout PDF preview — add text to every page or edit live.' },
            ].map((feat) => (
              <div key={feat.title} style={{ background: '#ffffff', borderRadius: 18, padding: 24, boxShadow: '0 4px 18px rgba(31,26,23,0.04)' }}>
                <div style={{ color: 'var(--dark)', marginBottom: 12 }}>{feat.icon}</div>
                <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 18, fontWeight: 600, marginBottom: 6 }}>{feat.title}</h3>
                <p style={{ fontSize: 13.5, color: 'var(--slate)', lineHeight: 1.5 }}>{feat.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <ActionButton to="/studio/162" variant="dark" size="md">
              Open Book Studio <ArrowRight size={16} />
            </ActionButton>
          </div>
        </div>
      </section>

      {/* 4. FULL CUSTOMISATION +₹500 FEATURE BANNER */}
      <section className="pix-container pix-section">
        <div
          className="two-col-band"
          style={{
            background: 'var(--shutter)',
            color: '#ffffff',
            borderRadius: 22,
            padding: '50px 52px',
            display: 'grid',
            gridTemplateColumns: '1.15fr 0.85fr',
            gap: 40,
            alignItems: 'center',
          }}
        >
          <div>
            <span className="pix-badge demand" style={{ marginBottom: 14 }}>
              optional concierge upgrade · +₹{FULL_CUSTOMIZATION_FEE_INR}
            </span>
            <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 'clamp(28px, 3.2vw, 42px)', fontWeight: 700, lineHeight: 1.12, marginBottom: 14 }}>
              Want a designer to craft every single page?
            </h2>
            <p style={{ fontSize: 15.5, color: '#dcdcdc', lineHeight: 1.65, maxWidth: 540, marginBottom: 22 }}>
              Add <strong>Full Customisation for just ₹{FULL_CUSTOMIZATION_FEE_INR} extra</strong> on any wedding, anniversary, or family book. Our team balances pacing, retouches photos, refines typography, and sends digital proofs with unlimited tweaks before printing.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 26, fontSize: 13.5, color: '#f0f0f0' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Check size={15} color="#a6d6b5" /> Dedicated designer</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Check size={15} color="#a6d6b5" /> Color &amp; crop retouching</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Check size={15} color="#a6d6b5" /> Unlimited proof edits</span>
            </div>
            <ActionButton to={`/studio/162?occasion=${activeOcc.id}&fullCustom=true`} variant="white" size="md">
              Start with Full Customisation (+₹{FULL_CUSTOMIZATION_FEE_INR})
            </ActionButton>
          </div>
          <div style={{ borderRadius: 16, overflow: 'hidden' }}>
            <img src="/images/slide-2.jpg" alt="Custom layflat book design" style={{ width: '100%', height: 300, objectFit: 'cover' }} />
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section className="pix-container pix-section">
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <div className="eyebrow">simple 3-step process</div>
          <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 'clamp(28px, 3.2vw, 40px)', fontWeight: 700, color: 'var(--shutter)' }}>
            From camera roll to coffee table
          </h2>
        </div>
        <div className="three-col-band" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {[
            { num: '01', icon: <Sparkles size={21} />, title: 'Pick an occasion', desc: 'Select Wedding, Anniversary, Travel, Baby, Birthday, or Family — each pre-styled with a cover palette, font, and symbol.' },
            { num: '02', icon: <FileText size={21} />, title: 'Upload & preview PDF', desc: 'In the studio, upload photos, pick 1–4 images per page, write text on any page, and review your protected PDF proof.' },
            { num: '03', icon: <ShieldCheck size={21} />, title: 'Printed & shipped', desc: 'Printed on archival FSC paper in 2–4 business days and delivered safely across India.' },
          ].map((s) => (
            <div key={s.num} style={{ background: 'var(--light-grey)', borderRadius: 18, padding: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, color: 'var(--dark)' }}>
                {s.icon}
                <span style={{ fontFamily: 'var(--second-font)', fontSize: 28, color: 'var(--grey)', fontWeight: 700 }}>{s.num}</span>
              </div>
              <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 20, fontWeight: 600, marginBottom: 8 }}>{s.title}</h3>
              <p style={{ fontSize: 14.5, color: 'var(--slate)', lineHeight: 1.55 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. CRAFTSMANSHIP PILLARS */}
      <section className="pix-container pix-section">
        <div className="three-col-band" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {CRAFT_PILLARS.map((pillar) => (
            <div key={pillar.id} style={{ background: 'var(--light-grey)', borderRadius: 18, overflow: 'hidden' }}>
              <img src={pillar.image} alt={pillar.title} loading="lazy" style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }} />
              <div style={{ padding: '20px 22px 24px' }}>
                <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 20, fontWeight: 600, marginBottom: 6 }}>{pillar.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--slate)', lineHeight: 1.55 }}>{pillar.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6B. INDIA EDITION COVERS */}
      <section className="pix-container pix-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
          <div>
            <div className="eyebrow">iconic destinations · pastel editions</div>
            <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 'clamp(28px, 3.4vw, 40px)', fontWeight: 700, color: 'var(--shutter)' }}>
              Inspired by India
            </h2>
          </div>
          <Link to="/studio/162?occasion=travel" className="link-hover" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, color: 'var(--dark)', fontSize: 14.5 }}>
            Customize a travel cover <ArrowRight size={16} />
          </Link>
        </div>
        <div className="occasions-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
          {INSTAGRAM_POSTS.map((post) => {
            const title = post.caption.split(' ')[0];
            return (
              <Link
                key={post.id}
                to={`/studio/162?occasion=travel&title=${encodeURIComponent(title.toUpperCase())}`}
                className="product-card"
                style={{ padding: 0, overflow: 'hidden' }}
              >
                <div style={{ width: '100%', aspectRatio: '1 / 1', overflow: 'hidden', background: 'var(--pebble)' }}>
                  <img
                    src={post.src}
                    alt={post.caption}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.35s ease' }}
                  />
                </div>
                <div style={{ padding: '14px 16px 16px' }}>
                  <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 17, fontWeight: 600, color: 'var(--shutter)', marginBottom: 2 }}>
                    {title}
                  </h3>
                  <p style={{ fontSize: 13, color: 'var(--slate)', lineHeight: 1.4 }}>{post.caption}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7. CUSTOMER STORIES */}
      <section className="pix-container pix-section">
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <div className="eyebrow">loved across india</div>
          <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 'clamp(28px, 3.2vw, 40px)', fontWeight: 700, color: 'var(--shutter)' }}>
            Stories from our customers
          </h2>
        </div>
        <div className="three-col-band" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {TRUSTPILOT_REVIEWS.map((rev) => (
            <div key={rev.id} style={{ background: 'var(--light-grey)', borderRadius: 18, padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <GoldStars count={5} size={14} />
                <span className="pix-badge new">{rev.occasion}</span>
              </div>
              <h4 style={{ fontFamily: 'var(--second-font)', fontSize: 17.5, fontWeight: 600 }}>{rev.title}</h4>
              <p style={{ fontSize: 14, color: 'var(--slate)', lineHeight: 1.6, flex: 1 }}>{rev.body}</p>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--dark)' }}>{rev.author}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. GIFT CARD STRIP */}
      <section className="pix-container pix-section">
        <div
          className="two-col-band"
          style={{
            background: 'var(--petal)',
            borderRadius: 26,
            padding: '48px 50px',
            display: 'grid',
            gridTemplateColumns: '1fr 0.9fr',
            gap: 36,
            alignItems: 'center',
          }}
        >
          <div>
            <div className="eyebrow">thoughtful gifting</div>
            <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 'clamp(28px, 3.2vw, 40px)', fontWeight: 700, marginBottom: 12, color: 'var(--shutter)' }}>
              Photobook &amp; Co. Gift Card
            </h2>
            <p style={{ fontSize: 15.5, color: 'var(--slate)', lineHeight: 1.6, maxWidth: 460, marginBottom: 24 }}>
              Perfect for newlyweds, parents, or travellers. Let them pick their own cover color, font, photos, and layouts — delivered straight to their inbox.
            </p>
            <ActionButton to="/gift-card" variant="dark" size="md">
              Send a Gift Card
            </ActionButton>
          </div>
          <div style={{ textAlign: 'center' }}>
            <img
              src="/images/gift-card-bow.jpg"
              alt="Photobook & Co. gift card tied with a pink ribbon"
              style={{ width: '100%', maxWidth: 380, margin: '0 auto', mixBlendMode: 'multiply', borderRadius: 14 }}
            />
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 960px) {
          .hero-split, .two-col-band { grid-template-columns: 1fr !important; padding: 32px 22px !important; }
          .occasions-grid, .four-col-band { grid-template-columns: repeat(2, 1fr) !important; }
          .three-col-band { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 560px) {
          .occasions-grid, .four-col-band { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
