import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Gift, Trash2, Plus, Minus, Tag, CheckCircle2, Lock, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../utils/catalog';
import { ActionButton } from '../components/ActionButton';
import type { OrderRecord } from '../types';

export const CartPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    promoCode,
    promoDiscount,
    shippingCost,
    cartTotal,
    currency,
    updateQty,
    removeFromCart,
    toggleCartGiftBox,
    applyPromo,
    clearPromo,
    placeOrder,
    user,
  } = useStore();

  const [codeInput, setCodeInput] = useState('');
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [step, setStep] = useState<'cart' | 'checkout' | 'done'>('cart');
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);
  const [address, setAddress] = useState({
    name: user?.name || '',
    email: user?.email || '',
    address: '',
    city: '',
    postalCode: '',
    country: 'India',
  });

  const physicalSubtotal = +cart
    .filter((i) => i.kind !== 'gift-card')
    .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    .toFixed(2);
  const freeShipRemaining = Math.max(0, 75 - physicalSubtotal);

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromo(codeInput);
    setPromoMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCodeInput('');
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const order = placeOrder(address);
    setPlacedOrder(order);
    setStep('done');
  };

  if (step === 'done' && placedOrder) {
    return (
      <div className="pix-container pix-section" style={{ maxWidth: 680 }}>
        <div
          className="animate-up"
          style={{
            background: 'var(--light-grey)',
            borderRadius: 24,
            padding: '54px 36px',
            textAlign: 'center',
          }}
        >
          <CheckCircle2 size={58} color="var(--green)" style={{ margin: '0 auto 16px' }} />
          <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 36, fontWeight: 700, marginBottom: 8, textTransform: 'lowercase' }}>
            thank you! order confirmed
          </h1>
          <p style={{ fontSize: 16, color: 'var(--slate)', marginBottom: 24 }}>
            order <strong>{placedOrder.id}</strong> has been saved to your account history. we&apos;ll begin preparing your
            keepsake right away.
          </p>
          <div style={{ background: '#fff', borderRadius: 16, padding: 20, textAlign: 'left', marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14.5 }}>
              <span style={{ color: 'var(--slate)' }}>ship to</span>
              <strong>{placedOrder.shippingAddress.name}, {placedOrder.shippingAddress.city}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14.5 }}>
              <span style={{ color: 'var(--slate)' }}>items</span>
              <strong>{placedOrder.items.reduce((s, i) => s + i.quantity, 0)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 700, paddingTop: 10, borderTop: '1px solid #f0f0f0' }}>
              <span>total paid</span>
              <span>{formatPrice(placedOrder.total, placedOrder.currency)}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <ActionButton to="/profile/information" variant="dark" size="sm">view my orders</ActionButton>
            <ActionButton to="/collections/all" variant="outlined" size="sm">keep shopping</ActionButton>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="pix-container pix-section" style={{ maxWidth: 680 }}>
        <div
          style={{
            background: 'var(--light-grey)',
            borderRadius: 24,
            padding: '64px 32px',
            textAlign: 'center',
          }}
        >
          <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 34, fontWeight: 700, marginBottom: 10, textTransform: 'lowercase' }}>
            your cart is empty
          </h1>
          <p style={{ fontSize: 16, color: 'var(--slate)', marginBottom: 28 }}>
            turn your favorite smartphone memories into a timeless hardcover photobook or magazine.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <ActionButton to="/collections/all" variant="dark" size="md">explore templates</ActionButton>
            <ActionButton to="/gift-card" variant="outlined" size="md">shop gift card</ActionButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pix-container pix-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 38, fontWeight: 700, textTransform: 'lowercase' }}>
          {step === 'cart' ? 'your cart' : 'checkout'}
        </h1>
        {step === 'checkout' && (
          <button onClick={() => setStep('cart')} style={{ textDecoration: 'underline', color: 'var(--slate)' }}>
            ← back to cart
          </button>
        )}
      </div>

      {/* Free shipping bar (only shown when a shipping fee is configured) */}
      {shippingCost > 0 && physicalSubtotal > 0 && (
        <div style={{ background: 'var(--pebble)', borderRadius: 14, padding: '12px 18px', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, marginBottom: 8 }}>
            <Truck size={16} color="var(--green)" />
            {freeShipRemaining === 0 ? (
              <strong>you unlocked free tracked shipping!</strong>
            ) : (
              <span>add <strong>{formatPrice(freeShipRemaining, currency)}</strong> more in books for free shipping</span>
            )}
          </div>
          <div
            role="progressbar"
            aria-label="Free shipping progress"
            aria-valuemin={0}
            aria-valuemax={75}
            aria-valuenow={Math.min(75, Math.round(physicalSubtotal))}
            style={{ height: 6, background: '#e2e2e2', borderRadius: 100, overflow: 'hidden' }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.min(100, (physicalSubtotal / 75) * 100)}%`,
                background: 'var(--green)',
                transition: 'width 0.35s ease',
              }}
            />
          </div>
        </div>
      )}

      <div className="cart-grid" style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: 28, alignItems: 'start' }}>
        {step === 'cart' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {cart.map((item) => (
              <div
                key={item.id}
                style={{
                  background: 'var(--light-grey)',
                  borderRadius: 20,
                  padding: 18,
                  display: 'grid',
                  gridTemplateColumns: '104px 1fr auto',
                  gap: 18,
                  alignItems: 'center',
                }}
              >
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  style={{ width: 104, height: 104, objectFit: 'cover', borderRadius: 12 }}
                />
                <div>
                  <div style={{ fontSize: 12.5, color: 'var(--grain)', textTransform: 'lowercase' }}>
                    {item.series || item.kind}
                  </div>
                  <Link
                    to={item.route || '/collections/all'}
                    style={{ fontFamily: 'var(--second-font)', fontSize: 19, fontWeight: 600, color: 'var(--shutter)' }}
                  >
                    {item.title}
                  </Link>
                  <div style={{ fontSize: 13.5, color: 'var(--slate)', marginTop: 2 }}>{item.subtitle}</div>

                  {item.kind === 'book' && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      <button
                        type="button"
                        onClick={() => toggleCartGiftBox(item.id)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          fontSize: 12.5,
                          padding: '4px 10px',
                          borderRadius: 100,
                          background: item.config?.giftBox ? 'var(--petal)' : '#fff',
                          border: item.config?.giftBox ? '1px solid var(--popsicle)' : '1px solid var(--border)',
                        }}
                      >
                        <Gift size={13} />
                        {item.config?.giftBox ? 'gift box requested (remove)' : 'request gift box'}
                      </button>
                      {item.config?.fullCustomization && (
                        <span className="pix-badge demand">Full Customisation (+₹500)</span>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 12 }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', border: '1.5px solid #e0e0e0', borderRadius: 100, background: '#fff' }}>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        style={{ padding: '5px 10px' }}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span style={{ fontSize: 14, fontWeight: 600, minWidth: 22, textAlign: 'center' }}>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        style={{ padding: '5px 10px' }}
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      style={{ color: 'var(--grain)', padding: 6 }}
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--second-font)', fontSize: 19, fontWeight: 700 }}>
                    {formatPrice(item.unitPrice * item.quantity, currency)}
                  </div>
                  {item.originalPrice && item.originalPrice > item.unitPrice && (
                    <div style={{ fontSize: 13, color: 'var(--grey)', textDecoration: 'line-through' }}>
                      {formatPrice(item.originalPrice * item.quantity, currency)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <form
            id="checkout-form"
            onSubmit={handlePlaceOrder}
            style={{ background: 'var(--light-grey)', borderRadius: 24, padding: '28px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 22, fontWeight: 600, textTransform: 'lowercase' }}>
              shipping details
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <input
                required
                className="pix-input"
                placeholder="full name"
                value={address.name}
                onChange={(e) => setAddress({ ...address, name: e.target.value })}
              />
              <input
                required
                type="email"
                className="pix-input"
                placeholder="email address"
                value={address.email}
                onChange={(e) => setAddress({ ...address, email: e.target.value })}
              />
            </div>
            <input
              required
              className="pix-input"
              placeholder="street address"
              value={address.address}
              onChange={(e) => setAddress({ ...address, address: e.target.value })}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <input
                required
                className="pix-input"
                placeholder="city"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
              />
              <input
                required
                className="pix-input"
                placeholder="postal code"
                value={address.postalCode}
                onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
              />
              <select
                className="pix-input"
                value={address.country}
                onChange={(e) => setAddress({ ...address, country: e.target.value })}
              >
                <option>India</option>
                <option>United States</option>
                <option>United Kingdom</option>
                <option>Canada</option>
                <option>Australia</option>
                <option>Germany</option>
                <option>France</option>
              </select>
            </div>

            <div style={{ borderTop: '1px solid #e5e5e5', paddingTop: 18, marginTop: 4 }}>
              <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 22, fontWeight: 600, marginBottom: 10, textTransform: 'lowercase' }}>
                payment (demo checkout)
              </h2>
              <p style={{ fontSize: 13.5, color: 'var(--slate)', marginBottom: 12 }}>
                no real card is charged in this local storefront — submit to save your order in account history.
              </p>
              <ActionButton type="submit" variant="dark" size="lg" fullWidth>
                <Lock size={16} /> place order · {formatPrice(cartTotal, currency)}
              </ActionButton>
            </div>
          </form>
        )}

        {/* Summary */}
        <div style={{ background: 'var(--light-grey)', borderRadius: 24, padding: '26px 24px', position: 'sticky', top: 90 }}>
          <h2 style={{ fontFamily: 'var(--second-font)', fontSize: 22, fontWeight: 600, marginBottom: 16, textTransform: 'lowercase' }}>
            order summary
          </h2>

          <form onSubmit={handlePromo} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input
              className="pix-input"
              placeholder="promo code (e.g. WELCOME15)"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
            />
            <button
              type="submit"
              style={{
                padding: '0 16px',
                borderRadius: 12,
                background: 'var(--dark)',
                color: '#fff',
                fontFamily: 'var(--second-font)',
                fontSize: 14,
              }}
            >
              apply
            </button>
          </form>
          {promoMsg && (
            <div style={{ fontSize: 12.5, color: promoMsg.ok ? 'var(--green)' : 'var(--red)', marginBottom: 12 }}>
              {promoMsg.text}
            </div>
          )}
          {promoCode && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#e9f3ec', color: 'var(--green)', padding: '7px 12px', borderRadius: 10, fontSize: 13, marginBottom: 14 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Tag size={14} /> {promoCode}
              </span>
              <button type="button" onClick={clearPromo} style={{ textDecoration: 'underline', fontSize: 12 }}>remove</button>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15, padding: '14px 0', borderTop: '1px solid #e6e6e6', borderBottom: '1px solid #e6e6e6' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--slate)' }}>subtotal</span>
              <span>{formatPrice(cartSubtotal, currency)}</span>
            </div>
            {promoDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--green)' }}>
                <span>discount</span>
                <span>-{formatPrice(promoDiscount, currency)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--slate)' }}>shipping</span>
              <span>{shippingCost === 0 ? 'not included' : formatPrice(shippingCost, currency)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--second-font)', fontSize: 22, fontWeight: 700, margin: '18px 0 20px' }}>
            <span>total</span>
            <span>{formatPrice(cartTotal, currency)}</span>
          </div>

          {step === 'cart' && (
            <ActionButton variant="dark" size="lg" fullWidth onClick={() => setStep('checkout')}>
              proceed to checkout
            </ActionButton>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .cart-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
