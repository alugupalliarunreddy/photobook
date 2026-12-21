import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { CartItem, CurrencyCode, OrderRecord, SavedProject, UserAccount } from '../types';
import { PROMO_CODES } from '../data/content';
import { PRICING_CONFIG } from '../config/pricing';

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  promoCode: string;
  promoDiscount: number;
  shippingCost: number;
  cartTotal: number;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  toggleCartGiftBox: (id: string) => void;
  applyPromo: (code: string) => { ok: boolean; message: string };
  clearPromo: () => void;
  clearCart: () => void;
  savedProjects: SavedProject[];
  saveProject: (project: SavedProject) => boolean;
  deleteProject: (id: string) => void;
  orders: OrderRecord[];
  placeOrder: (shippingAddress: OrderRecord['shippingAddress']) => OrderRecord;
  user: UserAccount | null;
  signIn: (name: string, email: string) => void;
  signOut: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
  earlyAccessOpen: boolean;
  setEarlyAccessOpen: (open: boolean) => void;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  cookieChoice: 'accepted' | 'declined' | null;
  setCookieChoice: (choice: 'accepted' | 'declined') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const readLS = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => readLS('pbc_cart', []));
  const [promoCode, setPromoCode] = useState<string>(() => readLS('pbc_promo', ''));
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => readLS('pbc_currency', 'INR'));
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>(() => readLS('pbc_projects', []));
  const [orders, setOrders] = useState<OrderRecord[]>(() => readLS('pbc_orders', []));
  const [user, setUser] = useState<UserAccount | null>(() => readLS('pbc_user', null));
  const [cookieChoice, setCookieChoiceState] = useState<'accepted' | 'declined' | null>(() =>
    readLS('pbc_cookie_consent', null)
  );
  const [toast, setToast] = useState<string | null>(null);
  const [earlyAccessOpen, setEarlyAccessOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    try { localStorage.setItem('pbc_cart', JSON.stringify(cart)); } catch {}
  }, [cart]);
  useEffect(() => {
    try { localStorage.setItem('pbc_promo', JSON.stringify(promoCode)); } catch {}
  }, [promoCode]);
  useEffect(() => {
    try { localStorage.setItem('pbc_currency', JSON.stringify(currency)); } catch {}
  }, [currency]);
  useEffect(() => {
    try { localStorage.setItem('pbc_projects', JSON.stringify(savedProjects)); } catch {
      // Storage quota errors are surfaced synchronously by saveProject().
    }
  }, [savedProjects]);
  useEffect(() => {
    try { localStorage.setItem('pbc_orders', JSON.stringify(orders)); } catch {}
  }, [orders]);
  useEffect(() => {
    try { localStorage.setItem('pbc_user', JSON.stringify(user)); } catch {}
  }, [user]);
  useEffect(() => {
    try { localStorage.setItem('pbc_cookie_consent', JSON.stringify(cookieChoice)); } catch {}
  }, [cookieChoice]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3200);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = +cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2);
  const activePromo = promoCode ? PROMO_CODES[promoCode.toUpperCase()] : undefined;
  const promoDiscount =
    activePromo && activePromo.type === 'percent'
      ? +((cartSubtotal * activePromo.value) / 100).toFixed(2)
      : 0;

  const shippingCost = PRICING_CONFIG.shippingFeeInr;

  const cartTotal = +Math.max(0, cartSubtotal - promoDiscount + shippingCost).toFixed(2);

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i));
      }
      return [...prev, item];
    });
    showToast(`added "${item.title.toLowerCase()}" to cart`);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
    showToast('item removed from cart');
  };

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: Math.min(20, qty) } : i)));
  };

  const toggleCartGiftBox = (id: string) => {
    setCart((prev) =>
      prev.map((i) => {
        if (i.id !== id || i.kind !== 'book') return i;
        const had = Boolean(i.config?.giftBox);
        return {
          ...i,
          config: { ...i.config, giftBox: !had },
        };
      })
    );
  };

  const applyPromo = (code: string) => {
    const clean = code.trim().toUpperCase();
    const found = PROMO_CODES[clean];
    if (!found) {
      return { ok: false, message: 'invalid code — try WEDDING15, WELCOME15, PHOTO10, or FREESHIP' };
    }
    setPromoCode(clean);
    showToast(`applied ${clean}: ${found.label}`);
    return { ok: true, message: found.label };
  };

  const clearPromo = () => setPromoCode('');
  const clearCart = () => setCart([]);

  const saveProject = (project: SavedProject): boolean => {
    const idx = savedProjects.findIndex((p) => p.id === project.id);
    const next = idx >= 0
      ? savedProjects.map((p, i) => (i === idx ? project : p))
      : [project, ...savedProjects];
    try {
      localStorage.setItem('pbc_projects', JSON.stringify(next));
      setSavedProjects(next);
      showToast('project saved to your account');
      return true;
    } catch {
      showToast('storage limit reached — try fewer or smaller photos');
      return false;
    }
  };

  const deleteProject = (id: string) => {
    setSavedProjects((prev) => prev.filter((p) => p.id !== id));
    showToast('project deleted');
  };

  const placeOrder = (shippingAddress: OrderRecord['shippingAddress']) => {
    if (cart.length === 0) {
      throw new Error('Cannot place an order with an empty cart');
    }
    const rawId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().slice(0, 8).toUpperCase()
        : `${Date.now().toString(36).toUpperCase()}`;
    const order: OrderRecord = {
      id: `PBC-${rawId}`,
      date: new Date().toISOString(),
      status: 'Confirmed',
      items: cart,
      subtotal: cartSubtotal,
      discount: promoDiscount,
      shipping: shippingCost,
      total: cartTotal,
      currency,
      promoCode: promoCode || undefined,
      shippingAddress,
    };
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setPromoCode('');
    showToast(`order ${order.id} confirmed!`);
    return order;
  };

  const signIn = (name: string, email: string) => {
    setUser({ name: name.trim() || 'Photobook Creator', email: email.trim(), memberSince: new Date().getFullYear().toString() });
    showToast(`welcome back, ${name.trim().toLowerCase() || 'friend'}`);
  };

  const signOut = () => {
    setUser(null);
    showToast('signed out');
  };

  const setCurrency = (c: CurrencyCode) => {
    setCurrencyState(c);
    showToast(`currency updated to ${c}`);
  };

  const setCookieChoice = (choice: 'accepted' | 'declined') => {
    setCookieChoiceState(choice);
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        promoCode,
        promoDiscount,
        shippingCost,
        cartTotal,
        currency,
        setCurrency,
        addToCart,
        removeFromCart,
        updateQty,
        toggleCartGiftBox,
        applyPromo,
        clearPromo,
        clearCart,
        savedProjects,
        saveProject,
        deleteProject,
        orders,
        placeOrder,
        user,
        signIn,
        signOut,
        toast,
        showToast,
        earlyAccessOpen,
        setEarlyAccessOpen,
        chatOpen,
        setChatOpen,
        cookieChoice,
        setCookieChoice,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
