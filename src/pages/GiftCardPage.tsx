import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Gift, Calendar, Mail, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/catalog';
import { ActionButton } from '../components/ActionButton';

const AMOUNTS = [35, 50, 75, 100, 150, 250];

export const GiftCardPage: React.FC = () => {
  const { currency, addToCart } = useStore();
  const [amount, setAmount] = useState(75);
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [senderName, setSenderName] = useState('');
  const [message, setMessage] = useState('hope you love turning your favorite trip into a keepsake!');
  const [deliveryDate, setDeliveryDate] = useState(new Date().toISOString().slice(0, 10));
  const [added, setAdded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addToCart({
      id: `gc-${Date.now()}`,
      kind: 'gift-card',
      title: `photobook & co. gift card (${formatPrice(amount, currency)})`,
      subtitle: `for ${recipientName || 'someone special'} · delivery ${deliveryDate}`,
      thumbnail: '/images/gift-card-bow.jpg',
      unitPrice: amount,
      quantity: 1,
      giftCard: { amount, recipientName, recipientEmail, senderName, message, deliveryDate },
      route: '/gift-card',
    });
    setAdded(true);
  };

  return (
    <div className="pix-container pix-section">
      <div
        className="gc-grid"
        style={{
          background: 'var(--petal)',
          borderRadius: 24,
          padding: '48px 44px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 44,
          alignItems: 'center',
        }}
      >
        {/* Live Preview */}
        <div style={{ textAlign: 'center' }}>
          <img
            src="/images/gift-card-bow.jpg"
            alt="photobook & co. gift card tied with a pink ribbon"
            style={{ width: '100%', maxWidth: 360, margin: '0 auto 22px', mixBlendMode: 'multiply', borderRadius: 16 }}
          />
          <div
            style={{
              background: '#fff',
              borderRadius: 18,
              padding: '22px 24px',
              maxWidth: 400,
              margin: '0 auto',
              textAlign: 'left',
              boxShadow: '0 8px 26px rgba(0,0,0,0.06)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontFamily: 'var(--second-font)', fontWeight: 700, fontSize: 18 }}>photobook &amp; co.</span>
              <span style={{ fontFamily: 'var(--second-font)', fontWeight: 700, fontSize: 22, color: 'var(--dark)' }}>
                {formatPrice(amount, currency)}
              </span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--grain)', marginBottom: 6 }}>
              to: <strong style={{ color: 'var(--shutter)' }}>{recipientName || 'your favorite traveler'}</strong>
            </div>
            <p style={{ fontSize: 14, color: 'var(--slate)', fontStyle: 'italic', marginBottom: 10 }}>
              “{message || 'enjoy creating your keepsake'}”
            </p>
            <div style={{ fontSize: 12.5, color: 'var(--grain)', display: 'flex', justifyContent: 'space-between' }}>
              <span>from: {senderName || 'you'}</span>
              <span>sends {deliveryDate}</span>
            </div>
          </div>
        </div>

        {/* Builder Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <span className="pix-badge viral" style={{ alignSelf: 'flex-start' }}>instant email delivery</span>
          <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 40, fontWeight: 700, lineHeight: 1.05, textTransform: 'lowercase' }}>
            photobook &amp; co. gift card
          </h1>
          <p style={{ fontSize: 15.5, color: 'var(--slate)' }}>
            give the gift of memories. choose an amount, add a personal note, and pick the exact delivery date.
          </p>

          <div>
            <label style={{ display: 'block', fontSize: 13.5, fontWeight: 600, marginBottom: 8 }}>select amount</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  style={{
                    padding: '12px 0',
                    borderRadius: 12,
                    fontFamily: 'var(--second-font)',
                    fontSize: 17,
                    fontWeight: 600,
                    background: amount === val ? 'var(--dark)' : '#fff',
                    color: amount === val ? '#fff' : 'var(--shutter)',
                    border: amount === val ? '2px solid var(--dark)' : '1.5px solid #e5d8d5',
                  }}
                >
                  {formatPrice(val, currency)}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <input
              required
              className="pix-input"
              placeholder="recipient name"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
            />
            <input
              required
              type="email"
              className="pix-input"
              placeholder="recipient email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <input
              required
              className="pix-input"
              placeholder="your name"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
            />
            <input
              required
              type="date"
              className="pix-input"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
            />
          </div>

          <textarea
            className="pix-input"
            rows={3}
            placeholder="write a little message from you to them..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <ActionButton type="submit" variant="dark" size="lg" fullWidth>
            <Gift size={18} /> add gift card · {formatPrice(amount, currency)}
          </ActionButton>

          {added && (
            <Link
              to="/cart"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                fontFamily: 'var(--second-font)',
                fontSize: 15,
                color: 'var(--green)',
                textDecoration: 'underline',
              }}
            >
              gift card added — go to cart <ArrowRight size={15} />
            </Link>
          )}

          <div style={{ display: 'flex', gap: 18, fontSize: 12.5, color: 'var(--slate)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Mail size={14} /> never expires</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Calendar size={14} /> schedule any date</span>
          </div>
        </form>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .gc-grid { grid-template-columns: 1fr !important; padding: 28px 20px !important; }
        }
      `}</style>
    </div>
  );
};
