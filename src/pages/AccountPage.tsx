import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Package,
  User,
  LogOut,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  ClipboardList,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/catalog';
import { ActionButton } from '../components/ActionButton';
import { BrandLogo } from '../components/BrandMarks';

interface AccountPageProps {
  initialMode?: 'signin' | 'signup';
}

export const AccountPage: React.FC<AccountPageProps> = ({ initialMode = 'signin' }) => {
  const { user, signIn, registerAccount, signOut, savedProjects, deleteProject, orders } = useStore();
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>(initialMode);
  const [tab, setTab] = useState<'projects' | 'orders' | 'profile'>('projects');

  // Auth form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const switchMode = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setAuthError('');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (authMode === 'signup') {
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
      const res = registerAccount(fullName, email, password, phone);
      if (!res.ok) setAuthError(res.message || 'Could not create account.');
    } else {
      const res = signIn(email, password);
      if (!res.ok) setAuthError(res.message || 'Could not sign in.');
    }
  };

  if (!user) {
    return (
      <div className="pix-container pix-section" style={{ maxWidth: 1020 }}>
        <div
          className="auth-split"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.05fr',
            borderRadius: 26,
            overflow: 'hidden',
            background: '#ffffff',
            boxShadow: '0 22px 60px rgba(31, 26, 23, 0.08)',
          }}
        >
          {/* Left Editorial Panel */}
          <div
            className="auth-visual"
            style={{
              position: 'relative',
              background: '#2b2420',
              color: '#faf6f0',
              padding: '44px 38px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: 540,
            }}
          >
            <img
              src="/images/slide-2.jpg"
              alt="Handcrafted Photobook & Co. keepsake"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.36,
              }}
            />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <BrandLogo color="#faf6f0" size={20} />
            </div>

            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2
                style={{
                  fontFamily: 'var(--second-font)',
                  fontSize: 'clamp(28px, 3vw, 36px)',
                  fontWeight: 700,
                  lineHeight: 1.12,
                  marginBottom: 14,
                }}
              >
                Every memory, safely saved and beautifully bound.
              </h2>
              <p style={{ fontSize: 14.5, color: 'rgba(250,246,240,0.85)', lineHeight: 1.6, marginBottom: 24 }}>
                Sign in to resume saved photobook drafts, preview proofs, and track every order in one calm place.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5, color: '#f2eae0' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <ShieldCheck size={16} /> Keep drafts saved across sessions
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={16} /> Resume your 3D cover &amp; page layouts
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <Package size={16} /> View order summaries &amp; print status
                </span>
              </div>
            </div>
          </div>

          {/* Right Form Panel */}
          <div style={{ padding: '44px 42px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {/* Mode Switcher Tabs */}
            <div
              role="tablist"
              aria-label="Account access mode"
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                background: 'var(--pebble)',
                padding: 4,
                borderRadius: 12,
                marginBottom: 26,
              }}
            >
              {([
                { id: 'signin', label: 'Sign In' },
                { id: 'signup', label: 'Create Account' },
              ] as const).map((m) => {
                const active = authMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchMode(m.id)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 9,
                      fontFamily: 'var(--second-font)',
                      fontSize: 14,
                      fontWeight: 600,
                      background: active ? '#fff' : 'transparent',
                      color: active ? 'var(--shutter)' : 'var(--slate)',
                      boxShadow: active ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <h1
              style={{
                fontFamily: 'var(--second-font)',
                fontSize: 28,
                fontWeight: 700,
                color: 'var(--shutter)',
                marginBottom: 6,
              }}
            >
              {authMode === 'signin' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p style={{ fontSize: 14, color: 'var(--slate)', marginBottom: 22 }}>
              {authMode === 'signin'
                ? 'Enter your email and password to access your Photobook & Co. account.'
                : 'Start saving custom photobook drafts and tracking your orders.'}
            </p>

            {authError && (
              <div
                role="alert"
                style={{
                  background: '#fdf0ee',
                  border: '1px solid #f0c2bc',
                  color: '#a3281d',
                  borderRadius: 10,
                  padding: '10px 13px',
                  fontSize: 13,
                  fontWeight: 500,
                  marginBottom: 16,
                }}
              >
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {authMode === 'signup' && (
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>Full name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} color="var(--grain)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      className="pix-input"
                      placeholder="e.g. Ananya Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      style={{ paddingLeft: 38 }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>Email address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} color="var(--grain)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    className="pix-input"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ paddingLeft: 38 }}
                  />
                </div>
              </div>

              {authMode === 'signup' && (
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>
                    Phone / WhatsApp <span style={{ color: 'var(--grain)', fontWeight: 400 }}>(optional)</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={16} color="var(--grain)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      className="pix-input"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      style={{ paddingLeft: 38 }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} color="var(--grain)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    className="pix-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    style={{ paddingLeft: 38, paddingRight: 42 }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--grain)',
                      display: 'flex',
                    }}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {authMode === 'signup' && (
                <div>
                  <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 5 }}>Confirm password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} color="var(--grain)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      className="pix-input"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={6}
                      style={{ paddingLeft: 38 }}
                    />
                  </div>
                </div>
              )}

              <ActionButton type="submit" variant="dark" size="md" fullWidth style={{ marginTop: 4 }}>
                {authMode === 'signin' ? 'Sign In' : 'Create Account'}
              </ActionButton>
            </form>

            <div style={{ marginTop: 18, textAlign: 'center', fontSize: 13.5, color: 'var(--slate)' }}>
              {authMode === 'signin' ? (
                <>
                  New to Photobook &amp; Co.?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    style={{ fontWeight: 700, color: 'var(--shutter)', textDecoration: 'underline' }}
                  >
                    Create an account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    style={{ fontWeight: 700, color: 'var(--shutter)', textDecoration: 'underline' }}
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>

            {(savedProjects.length > 0 || orders.length > 0) && (
              <div
                style={{
                  marginTop: 18,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--pebble)',
                  fontSize: 12.5,
                  color: 'var(--slate)',
                  textAlign: 'center',
                }}
              >
                {savedProjects.length} saved draft{savedProjects.length === 1 ? '' : 's'} &amp; {orders.length} order{orders.length === 1 ? '' : 's'} stored in this browser.
              </div>
            )}

            <p style={{ marginTop: 14, fontSize: 11.5, color: 'var(--grain)', lineHeight: 1.45, textAlign: 'center' }}>
              Demo authentication: accounts are stored locally in your browser (connect a backend auth service like Supabase or Firebase for production security).
            </p>
          </div>
        </div>

        <style>{`
          @media (max-width: 820px) {
            .auth-split { grid-template-columns: 1fr !important; }
            .auth-visual { min-height: 240px !important; padding: 28px 24px !important; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="pix-container pix-section">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 36, fontWeight: 700 }}>
            Welcome, {user.name}
          </h1>
          <p style={{ color: 'var(--slate)', fontSize: 14.5 }}>
            {user.email}{user.phone ? ` · ${user.phone}` : ''}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link
            to="/admin/orders"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              borderRadius: 100,
              border: '1.5px solid #dcdcdc',
              fontSize: 13.5,
              fontWeight: 500,
            }}
          >
            <ClipboardList size={15} /> Orders Dashboard
          </Link>
          <button
            onClick={signOut}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              borderRadius: 100,
              border: '1.5px solid #dcdcdc',
              fontSize: 13.5,
              fontWeight: 500,
            }}
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 26, flexWrap: 'wrap' }}>
        {([
          { id: 'projects', icon: <BookOpen size={16} />, label: `Saved Drafts (${savedProjects.length})` },
          { id: 'orders', icon: <Package size={16} />, label: `My Orders (${orders.length})` },
          { id: 'profile', icon: <User size={16} />, label: 'Profile' },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '10px 20px',
              borderRadius: 100,
              fontFamily: 'var(--second-font)',
              fontSize: 14,
              fontWeight: 500,
              background: tab === t.id ? 'var(--dark)' : 'var(--light-grey)',
              color: tab === t.id ? '#fff' : 'var(--shutter)',
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'projects' && (
        savedProjects.length === 0 ? (
          <div style={{ background: 'var(--light-grey)', borderRadius: 20, padding: '54px 24px', textAlign: 'center' }}>
            <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 22, marginBottom: 8 }}>No saved drafts yet</h3>
            <p style={{ color: 'var(--slate)', marginBottom: 20 }}>Open any template in the studio and click Save Draft to continue later.</p>
            <ActionButton to="/collections/all" variant="dark" size="sm">Browse Templates</ActionButton>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
            {savedProjects.map((proj) => (
              <div key={proj.id} style={{ background: 'var(--light-grey)', borderRadius: 20, padding: 18 }}>
                <img src={proj.thumbnail} alt={proj.productTitle} style={{ width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 14, marginBottom: 12 }} />
                <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 19, fontWeight: 600 }}>{proj.productTitle}</h3>
                <p style={{ fontSize: 13, color: 'var(--slate)', marginBottom: 14 }}>
                  {proj.series} · {proj.photoCount} photos · {proj.config.pages}p
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link
                    to={`/studio/${proj.productId}?project=${proj.id}`}
                    style={{
                      flex: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      background: 'var(--dark)',
                      color: '#fff',
                      padding: '9px 14px',
                      borderRadius: 100,
                      fontSize: 13.5,
                      fontFamily: 'var(--second-font)',
                    }}
                  >
                    <Edit3 size={14} /> Resume
                  </Link>
                  <button
                    onClick={() => deleteProject(proj.id)}
                    aria-label="Delete project"
                    style={{ padding: '9px 12px', borderRadius: 100, border: '1.5px solid #e0e0e0', color: 'var(--red)', background: '#fff' }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'orders' && (
        orders.length === 0 ? (
          <div style={{ background: 'var(--light-grey)', borderRadius: 20, padding: '54px 24px', textAlign: 'center' }}>
            <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 22, marginBottom: 8 }}>No orders yet</h3>
            <p style={{ color: 'var(--slate)', marginBottom: 20 }}>Once you place an order, your summary and status will appear right here.</p>
            <ActionButton to="/collections/all" variant="dark" size="sm">Start Shopping</ActionButton>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {orders.map((ord) => (
              <div key={ord.id} style={{ background: 'var(--light-grey)', borderRadius: 20, padding: 22 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 10 }}>
                  <div>
                    <strong style={{ fontFamily: 'var(--second-font)', fontSize: 18 }}>{ord.id}</strong>
                    <span style={{ fontSize: 13, color: 'var(--grain)', marginLeft: 10 }}>
                      {new Date(ord.date).toLocaleString()}
                    </span>
                  </div>
                  <span className="pix-badge green">{ord.status}</span>
                </div>
                <div style={{ fontSize: 14, color: 'var(--slate)', marginBottom: 6 }}>
                  {ord.items.map((i) => `${i.quantity}× ${i.title} (${i.subtitle})`).join(' · ')}
                </div>
                <div style={{ fontSize: 13, color: 'var(--grain)', marginBottom: 10 }}>
                  Ship to: {ord.shippingAddress.name}, {ord.shippingAddress.address}, {ord.shippingAddress.city} {ord.shippingAddress.postalCode}, {ord.shippingAddress.country}
                </div>
                <div style={{ fontFamily: 'var(--second-font)', fontSize: 17, fontWeight: 700 }}>
                  Total: {formatPrice(ord.total, ord.currency)}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'profile' && (
        <div style={{ background: 'var(--light-grey)', borderRadius: 20, padding: 28, maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div style={{ fontSize: 12.5, color: 'var(--grain)' }}>Full Name</div>
            <div style={{ fontSize: 17, fontWeight: 600 }}>{user.name}</div>
          </div>
          <div>
            <div style={{ fontSize: 12.5, color: 'var(--grain)' }}>Email</div>
            <div style={{ fontSize: 17, fontWeight: 600 }}>{user.email}</div>
          </div>
          {user.phone && (
            <div>
              <div style={{ fontSize: 12.5, color: 'var(--grain)' }}>Phone / WhatsApp</div>
              <div style={{ fontSize: 17, fontWeight: 600 }}>{user.phone}</div>
            </div>
          )}
          <div>
            <div style={{ fontSize: 12.5, color: 'var(--grain)' }}>Member Since</div>
            <div style={{ fontSize: 17, fontWeight: 600 }}>{user.memberSince}</div>
          </div>
        </div>
      )}
    </div>
  );
};
