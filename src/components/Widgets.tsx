import React, { useEffect, useState } from 'react';
import { MessageSquare, MessageCircle, X, Send, CheckCircle2 } from 'lucide-react';
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '../data/content';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/catalog';
import { ActionButton } from './ActionButton';

export const CookieBanner: React.FC = () => {
  const { cookieChoice, setCookieChoice } = useStore();
  const [showPrefs, setShowPrefs] = useState(false);

  if (cookieChoice !== null) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      style={{
        position: 'fixed',
        left: 26,
        bottom: 20,
        zIndex: 90,
        maxWidth: 400,
        width: 'calc(100vw - 52px)',
        background: '#ffffff',
        borderRadius: 12,
        padding: '16px 18px',
        boxShadow: '0 10px 36px rgba(0, 0, 0, 0.16)',
        border: '1px solid #ededed',
      }}
    >
      <p style={{ fontSize: 13.5, color: 'var(--shutter)', lineHeight: 1.45, marginBottom: showPrefs ? 10 : 14 }}>
        hey! we use cookies to keep your projects safe, remember your cart, and improve Photobook &amp; Co. you can always change or
        withdraw your consent later.
      </p>

      {showPrefs && (
        <div style={{ background: 'var(--light-grey)', borderRadius: 8, padding: 10, marginBottom: 12, fontSize: 12.5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span>essential storage (cart &amp; projects)</span>
            <strong style={{ color: 'var(--green)' }}>always on</strong>
          </div>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
            <span>analytics &amp; personalization</span>
            <input type="checkbox" defaultChecked />
          </label>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <button
          type="button"
          onClick={() => setShowPrefs((v) => !v)}
          style={{
            fontSize: 13,
            color: 'var(--dark)',
            textDecoration: 'underline',
            textTransform: 'lowercase',
          }}
        >
          {showPrefs ? 'hide options' : 'let me choose'}
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            onClick={() => setCookieChoice('declined')}
            style={{
              padding: '7px 14px',
              borderRadius: 6,
              border: '2px solid var(--grey)',
              background: '#fff',
              color: 'var(--grey)',
              fontFamily: 'var(--second-font)',
              fontSize: 13,
              fontWeight: 500,
              textTransform: 'lowercase',
            }}
          >
            i decline
          </button>
          <button
            type="button"
            onClick={() => setCookieChoice('accepted')}
            style={{
              padding: '7px 14px',
              borderRadius: 6,
              border: '2px solid var(--grey)',
              background: 'var(--grey)',
              color: '#fff',
              fontFamily: 'var(--second-font)',
              fontSize: 13,
              fontWeight: 500,
              textTransform: 'lowercase',
            }}
          >
            that&apos;s ok
          </button>
        </div>
      </div>
    </div>
  );
};

interface ChatMessage {
  from: 'bot' | 'user';
  text: string;
}

export const ChatWidget: React.FC = () => {
  const { chatOpen, setChatOpen, currency } = useStore();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { from: 'bot', text: 'hey there! welcome to photobook & co. support. how can we help with your keepsake today?' },
  ]);

  const replyFor = (q: string): string => {
    const low = q.toLowerCase();
    if (low.includes('ship') || low.includes('deliver')) {
      return `we print locally in 2–4 business days. standard delivery is 4–7 business days and free over ${formatPrice(75, currency)}!`;
    }
    if (low.includes('code') || low.includes('promo') || low.includes('discount')) {
      return 'try WELCOME15 or WEDDING15 at checkout for 15% off, PHOTO10 for 10% off, or FREESHIP for free express shipping!';
    }
    if (low.includes('layflat') || low.includes('binding')) {
      return 'layflat binding opens a full 180° flat on ultra-thick 380gsm pages with zero center crease — perfect for travel panoramas.';
    }
    if (low.includes('guarantee') || low.includes('refund')) {
      return 'every order comes with our 30-day happiness guarantee. if anything arrives damaged or misprinted, we reprint it free!';
    }
    return 'thanks for reaching out! a member of our support team will follow up shortly. in the meantime, check our /faq page or click "start my design" on any template.';
  };

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { from: 'user', text: clean }]);
    setInput('');
    window.setTimeout(() => {
      setMessages((prev) => [...prev, { from: 'bot', text: replyFor(clean) }]);
    }, 450);
  };

  return (
    <>
      {chatOpen && (
        <div
          className="animate-up"
          style={{
            position: 'fixed',
            right: 22,
            bottom: 84,
            width: 340,
            maxWidth: 'calc(100vw - 32px)',
            height: 440,
            background: '#fff',
            borderRadius: 20,
            boxShadow: '0 20px 55px rgba(0,0,0,0.2)',
            border: '1px solid #ececec',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 95,
          }}
        >
          <div
            style={{
              background: 'var(--shutter)',
              color: '#fff',
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontFamily: 'var(--second-font)', fontSize: 16, fontWeight: 600 }}>photobook &amp; co. support</div>
              <div style={{ fontSize: 12, opacity: 0.8 }}>usually replies in a few minutes</div>
            </div>
            <button onClick={() => setChatOpen(false)} aria-label="Close chat" style={{ color: '#fff' }}>
              <X size={20} />
            </button>
          </div>

          <div style={{ flex: 1, padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.from === 'user' ? 'flex-end' : 'flex-start',
                  background: m.from === 'user' ? 'var(--dark)' : 'var(--pebble)',
                  color: m.from === 'user' ? '#fff' : 'var(--shutter)',
                  padding: '10px 14px',
                  borderRadius: 14,
                  fontSize: 13.5,
                  maxWidth: '85%',
                  lineHeight: 1.4,
                }}
              >
                {m.text}
              </div>
            ))}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {['shipping times', 'promo codes', 'layflat binding', '30-day guarantee'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  style={{
                    fontSize: 12,
                    padding: '5px 10px',
                    borderRadius: 100,
                    background: 'var(--petal)',
                    border: '1px solid var(--popsicle)',
                    color: 'var(--dark)',
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                marginTop: 6,
                padding: '8px 12px',
                borderRadius: 100,
                background: '#eaf3ed',
                border: '1px solid #b9d4c2',
                color: '#2d5c3d',
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              <MessageCircle size={14} /> WhatsApp us · {WHATSAPP_DISPLAY}
            </a>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: 12,
              borderTop: '1px solid #f0f0f0',
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="ask us anything..."
              style={{
                flex: 1,
                border: '1.5px solid #e5e5e5',
                borderRadius: 100,
                padding: '9px 14px',
                fontSize: 13.5,
                outline: 'none',
              }}
            />
            <button
              type="submit"
              aria-label="Send message"
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'var(--dark)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setChatOpen(!chatOpen)}
        aria-label="Live chat"
        style={{
          position: 'fixed',
          right: 22,
          bottom: 20,
          width: 54,
          height: 54,
          borderRadius: '50%',
          background: '#1c242d',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(0,0,0,0.22)',
          zIndex: 95,
          transition: 'transform 0.2s ease',
        }}
      >
        {chatOpen ? <X size={22} /> : <MessageSquare size={22} fill="currentColor" />}
      </button>
    </>
  );
};

export const EarlyAccessModal: React.FC = () => {
  const { earlyAccessOpen, setEarlyAccessOpen, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!earlyAccessOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEarlyAccessOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [earlyAccessOpen, setEarlyAccessOpen]);

  if (!earlyAccessOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      showToast('please enter a valid email');
      return;
    }
    setDone(true);
    showToast('you are on the early access list!');
  };

  return (
    <div
      onClick={() => setEarlyAccessOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        zIndex: 120,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Unlock early access"
        onClick={(e) => e.stopPropagation()}
        className="animate-up"
        style={{
          background: '#fff',
          borderRadius: 24,
          maxWidth: 500,
          width: '100%',
          overflow: 'hidden',
          position: 'relative',
          boxShadow: '0 28px 60px rgba(0,0,0,0.25)',
        }}
      >
        <button
          onClick={() => setEarlyAccessOpen(false)}
          aria-label="Close modal"
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
          }}
        >
          <X size={18} />
        </button>

        <img
          src="/images/magazine-early-access.jpg"
          alt="Photobook & Co. custom magazine"
          style={{ width: '100%', height: 210, objectFit: 'cover' }}
        />

        <div style={{ padding: '26px 30px 30px', textAlign: 'center' }}>
          {done ? (
            <>
              <CheckCircle2 size={44} color="var(--green)" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 24, marginBottom: 8, textTransform: 'lowercase' }}>
                you&apos;re in!
              </h3>
              <p style={{ fontSize: 15, color: 'var(--slate)', marginBottom: 20 }}>
                check your inbox for early access to new magazine covers plus code <strong>WELCOME15</strong> for 15% off.
              </p>
              <ActionButton variant="dark" size="sm" onClick={() => { setDone(false); setEarlyAccessOpen(false); }}>
                continue exploring
              </ActionButton>
            </>
          ) : (
            <>
              <span className="pix-badge viral" style={{ marginBottom: 10 }}>limited drop</span>
              <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 28, fontWeight: 600, marginBottom: 8, textTransform: 'lowercase' }}>
                unlock early access
              </h3>
              <p style={{ fontSize: 15, color: 'var(--slate)', marginBottom: 20 }}>
                get first dibs on our newest magazine edits and receive an instant 15% off welcome code.
              </p>
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <input
                  type="email"
                  className="pix-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="enter your email address"
                  required
                />
                <ActionButton type="submit" variant="dark" size="md" fullWidth>
                  join early access
                </ActionButton>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const Toast: React.FC = () => {
  const { toast } = useStore();
  if (!toast) return null;
  return (
    <div
      style={{
        position: 'fixed',
        left: '50%',
        bottom: 28,
        transform: 'translateX(-50%)',
        background: 'var(--shutter)',
        color: '#fff',
        padding: '12px 24px',
        borderRadius: 100,
        fontFamily: 'var(--second-font)',
        fontSize: 14.5,
        boxShadow: '0 10px 30px rgba(0,0,0,0.24)',
        zIndex: 140,
        animation: 'toastIn 0.25s ease',
        whiteSpace: 'nowrap',
        textTransform: 'lowercase',
      }}
    >
      {toast}
    </div>
  );
};
