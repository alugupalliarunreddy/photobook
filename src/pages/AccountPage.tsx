import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Package, User, LogOut, Trash2, Edit3 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/catalog';
import { ActionButton } from '../components/ActionButton';

export const AccountPage: React.FC = () => {
  const { user, signIn, signOut, savedProjects, deleteProject, orders } = useStore();
  const [tab, setTab] = useState<'projects' | 'orders' | 'profile'>('projects');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  if (!user) {
    return (
      <div className="pix-container pix-section" style={{ maxWidth: 480 }}>
        <div style={{ background: 'var(--light-grey)', borderRadius: 24, padding: '44px 36px', textAlign: 'center' }}>
          <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 32, fontWeight: 700, marginBottom: 8, textTransform: 'lowercase' }}>
            welcome to photobook &amp; co.
          </h1>
          <p style={{ fontSize: 15, color: 'var(--slate)', marginBottom: 24 }}>
            sign in to access your saved photobook projects and track orders.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              signIn(name || 'Photobook Creator', email);
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'left' }}
          >
            <input
              className="pix-input"
              placeholder="your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <input
              className="pix-input"
              type="email"
              placeholder="email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <ActionButton type="submit" variant="dark" size="md" fullWidth>
              continue to account
            </ActionButton>
          </form>
        </div>

        {/* Still show any local drafts */}
        {savedProjects.length > 0 && (
          <div style={{ marginTop: 28, textAlign: 'center', fontSize: 14, color: 'var(--slate)' }}>
            you have {savedProjects.length} saved project{savedProjects.length > 1 ? 's' : ''} stored locally — sign in to manage them.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="pix-container pix-section">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 36, fontWeight: 700, textTransform: 'lowercase' }}>
            hi, {user.name.toLowerCase()}
          </h1>
          <p style={{ color: 'var(--slate)', fontSize: 15 }}>{user.email}</p>
        </div>
        <button
          onClick={signOut}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 100, border: '1.5px solid #dcdcdc', fontSize: 14 }}
        >
          <LogOut size={15} /> sign out
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 26, flexWrap: 'wrap' }}>
        {([
          { id: 'projects', icon: <BookOpen size={16} />, label: `saved projects (${savedProjects.length})` },
          { id: 'orders', icon: <Package size={16} />, label: `orders (${orders.length})` },
          { id: 'profile', icon: <User size={16} />, label: 'profile' },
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
              fontSize: 14.5,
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
            <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 22, marginBottom: 8 }}>no saved projects yet</h3>
            <p style={{ color: 'var(--slate)', marginBottom: 20 }}>open any template in the studio and click save to continue later.</p>
            <ActionButton to="/collections/all" variant="dark" size="sm">browse templates</ActionButton>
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
                    <Edit3 size={14} /> resume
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
            <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 22, marginBottom: 8 }}>no orders yet</h3>
            <p style={{ color: 'var(--slate)', marginBottom: 20 }}>once you check out, your orders will appear right here.</p>
            <ActionButton to="/collections/all" variant="dark" size="sm">start shopping</ActionButton>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {orders.map((ord) => (
              <div key={ord.id} style={{ background: 'var(--light-grey)', borderRadius: 20, padding: 22 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10 }}>
                  <div>
                    <strong style={{ fontFamily: 'var(--second-font)', fontSize: 18 }}>{ord.id}</strong>
                    <span style={{ fontSize: 13.5, color: 'var(--grain)', marginLeft: 10 }}>
                      {new Date(ord.date).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="pix-badge green">{ord.status}</span>
                </div>
                <div style={{ fontSize: 14, color: 'var(--slate)', marginBottom: 8 }}>
                  {ord.items.map((i) => `${i.quantity}× ${i.title}`).join(', ')}
                </div>
                <div style={{ fontFamily: 'var(--second-font)', fontSize: 17, fontWeight: 700 }}>
                  total: {formatPrice(ord.total, ord.currency)}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'profile' && (
        <div style={{ background: 'var(--light-grey)', borderRadius: 20, padding: 28, maxWidth: 520 }}>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12.5, color: 'var(--grain)' }}>name</div>
            <div style={{ fontSize: 17, fontWeight: 600 }}>{user.name}</div>
          </div>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 12.5, color: 'var(--grain)' }}>email</div>
            <div style={{ fontSize: 17, fontWeight: 600 }}>{user.email}</div>
          </div>
          <div>
            <div style={{ fontSize: 12.5, color: 'var(--grain)' }}>member since</div>
            <div style={{ fontSize: 17, fontWeight: 600 }}>{user.memberSince}</div>
          </div>
        </div>
      )}
    </div>
  );
};
