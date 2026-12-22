import React, { useMemo, useState } from 'react';
import {
  Package,
  Search,
  Download,
  MessageCircle,
  Info,
  MapPin,
  Mail,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/catalog';
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from '../data/content';
import { ActionButton } from '../components/ActionButton';
import type { OrderRecord } from '../types';

const STATUS_OPTIONS: OrderRecord['status'][] = ['Confirmed', 'Printing', 'Shipped', 'Delivered'];

export const AdminOrdersPage: React.FC = () => {
  const { orders, updateOrderStatus, currency } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderRecord['status']>('All');

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        o.id.toLowerCase().includes(q) ||
        o.shippingAddress.name.toLowerCase().includes(q) ||
        o.shippingAddress.email.toLowerCase().includes(q) ||
        o.shippingAddress.city.toLowerCase().includes(q) ||
        o.items.some((i) => i.title.toLowerCase().includes(q))
      );
    });
  }, [orders, search, statusFilter]);

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const confirmedCount = orders.filter((o) => o.status === 'Confirmed').length;
  const activeCount = orders.filter((o) => o.status === 'Printing' || o.status === 'Shipped').length;

  const exportCsv = () => {
    const header = ['Order ID', 'Date', 'Status', 'Customer', 'Email', 'Address', 'City', 'Postal Code', 'Country', 'Items', 'Total (INR)'];
    const rows = orders.map((o) => [
      o.id,
      new Date(o.date).toISOString(),
      o.status,
      o.shippingAddress.name,
      o.shippingAddress.email,
      o.shippingAddress.address,
      o.shippingAddress.city,
      o.shippingAddress.postalCode,
      o.shippingAddress.country,
      o.items.map((i) => `${i.quantity}x ${i.title} (${i.subtitle})`).join('; '),
      formatPrice(o.total, 'INR').replace(/[^0-9]/g, ''),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `photobook-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="pix-container pix-section">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 24 }}>
        <div>
          <div className="eyebrow">store owner view · /admin/orders</div>
          <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 'clamp(30px, 3.6vw, 42px)', fontWeight: 700, color: 'var(--shutter)' }}>
            Orders Dashboard
          </h1>
          <p style={{ fontSize: 15, color: 'var(--slate)' }}>
            Track customer orders, update print statuses, and export order details.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={orders.length === 0}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '10px 18px',
            borderRadius: 100,
            background: orders.length === 0 ? '#e5e5e5' : 'var(--dark)',
            color: orders.length === 0 ? '#888' : '#fff',
            fontSize: 13.5,
            fontWeight: 600,
            cursor: orders.length === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Important Architecture Note */}
      <div
        style={{
          display: 'flex',
          gap: 12,
          padding: '14px 18px',
          borderRadius: 16,
          background: 'var(--sunbeam)',
          border: '1px solid #ece3cb',
          color: '#5a5040',
          fontSize: 13.5,
          lineHeight: 1.55,
          marginBottom: 24,
        }}
      >
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>How to receive every customer&apos;s order:</strong> Right now this website runs without a backend database, so orders saved here only appear for orders placed in <strong>this browser</strong> (`localStorage`). When customers check out on their own phones, they get a <strong>Send Order to Studio on WhatsApp ({WHATSAPP_DISPLAY})</strong> button to send you the full order summary instantly. For an automatic central dashboard across all devices, connect a database such as <strong>Supabase</strong> or <strong>Firebase</strong>.
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Orders', value: String(orders.length) },
          { label: 'Order Value', value: formatPrice(totalRevenue, currency) },
          { label: 'Confirmed (New)', value: String(confirmedCount) },
          { label: 'Printing / Shipped', value: String(activeCount) },
        ].map((k) => (
          <div key={k.label} style={{ background: 'var(--light-grey)', borderRadius: 18, padding: '20px 22px' }}>
            <div style={{ fontSize: 12.5, color: 'var(--grain)', marginBottom: 6 }}>{k.label}</div>
            <div style={{ fontFamily: 'var(--second-font)', fontSize: 28, fontWeight: 700, color: 'var(--shutter)' }}>
              {k.value}
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filter */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 420 }}>
          <Search size={16} color="var(--grain)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            className="pix-input"
            placeholder="Search order ID, customer, email, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 40 }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(['All', ...STATUS_OPTIONS] as const).map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                style={{
                  padding: '8px 15px',
                  borderRadius: 100,
                  fontSize: 13,
                  fontWeight: 600,
                  background: active ? 'var(--dark)' : 'var(--light-grey)',
                  color: active ? '#fff' : 'var(--shutter)',
                }}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div style={{ background: 'var(--light-grey)', borderRadius: 22, padding: '58px 24px', textAlign: 'center' }}>
          <Package size={38} color="var(--grain)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontFamily: 'var(--second-font)', fontSize: 22, marginBottom: 8 }}>
            {orders.length === 0 ? 'No orders placed in this browser yet' : 'No matching orders found'}
          </h3>
          <p style={{ color: 'var(--slate)', marginBottom: 22, maxWidth: 460, margin: '0 auto 22px' }}>
            {orders.length === 0
              ? 'Place a test order from the cart or book studio to see it appear here instantly.'
              : 'Try clearing your search or selecting another status filter.'}
          </p>
          <ActionButton to="/collections/all" variant="dark" size="sm">Browse Templates</ActionButton>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map((ord) => {
            const waMsg = encodeURIComponent(
              `Hi ${ord.shippingAddress.name}, regarding your Photobook & Co. order ${ord.id} (status: ${ord.status}).`
            );
            return (
              <div
                key={ord.id}
                style={{
                  background: 'var(--light-grey)',
                  borderRadius: 20,
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <strong style={{ fontFamily: 'var(--second-font)', fontSize: 19 }}>{ord.id}</strong>
                    <span style={{ fontSize: 13, color: 'var(--grain)', marginLeft: 10 }}>
                      {new Date(ord.date).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <select
                      aria-label={`Order status for ${ord.id}`}
                      className="pix-input"
                      value={ord.status}
                      onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderRecord['status'])}
                      style={{ width: 'auto', padding: '7px 12px', fontSize: 13, fontWeight: 600 }}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <strong style={{ fontFamily: 'var(--second-font)', fontSize: 20 }}>
                      {formatPrice(ord.total, ord.currency)}
                    </strong>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 18 }} className="order-row-grid">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {ord.items.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          gap: 12,
                          alignItems: 'center',
                          background: '#fff',
                          borderRadius: 12,
                          padding: 10,
                        }}
                      >
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          style={{ width: 52, height: 52, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>
                            {item.quantity}× {item.title}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--slate)' }}>{item.subtitle}</div>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 13.5, flexShrink: 0 }}>
                          {formatPrice(item.unitPrice * item.quantity, ord.currency)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ background: '#fff', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{ord.shippingAddress.name}</div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--slate)' }}>
                      <Mail size={13} /> {ord.shippingAddress.email}
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 6, color: 'var(--slate)' }}>
                      <MapPin size={13} style={{ marginTop: 2, flexShrink: 0 }} />
                      <span>
                        {ord.shippingAddress.address}, {ord.shippingAddress.city} {ord.shippingAddress.postalCode}, {ord.shippingAddress.country}
                      </span>
                    </div>
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        marginTop: 6,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 12.5,
                        fontWeight: 600,
                        color: '#2d5c3d',
                        textDecoration: 'underline',
                      }}
                    >
                      <MessageCircle size={13} /> Open WhatsApp Summary
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .kpi-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .order-row-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 480px) {
          .kpi-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
