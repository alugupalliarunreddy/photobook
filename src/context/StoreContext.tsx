import React, { useEffect, useRef, useState, createContext, useContext } from 'react';
import type { CartItem, CurrencyCode, OrderRecord, SavedProject, UserAccount } from '../types';
import { PRICING_CONFIG } from '../config/pricing';

interface StoredAccount {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  memberSince: string;
}

interface AuthResult {
  ok: boolean;
  message?: string;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  shippingCost: number;
  cartTotal: number;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  toggleCartGiftBox: (id: string) => void;
  clearCart: () => void;
  savedProjects: SavedProject[];
  saveProject: (project: SavedProject) => boolean;
  deleteProject: (id: string) => void;
  orders: OrderRecord[];
  placeOrder: (shippingAddress: OrderRecord['shippingAddress']) => OrderRecord;
  updateOrderStatus: (orderId: string, status: OrderRecord['status']) => void;
  user: UserAccount | null;
  signIn: (email: string, password: string) => AuthResult;
  registerAccount: (name: string, email: string, password: string, phone?: string) => AuthResult;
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

/**
 * Lightweight client-side demo hash only (not a substitute for server-side bcrypt/Argon2).
 * Avoids storing raw plaintext passwords directly inside localStorage demo objects.
 */
function demoHash(value: string): string {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `demo_${(h >>> 0).toString(16)}`;
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => readLS('pbc_cart', []));
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => readLS('pbc_currency', 'INR'));
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>(() => readLS('pbc_projects', []));
  const [orders, setOrders] = useState<OrderRecord[]>(() => readLS('pbc_orders', []));
  const [accounts, setAccounts] = useState<StoredAccount[]>(() => readLS('pbc_accounts', []));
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
    try { localStorage.setItem('pbc_currency', JSON.stringify(currency)); } catch {}
  }, [currency]);
  useEffect(() => {
    try { localStorage.setItem('pbc_projects', JSON.stringify(savedProjects)); } catch {}
  }, [savedProjects]);
  useEffect(() => {
    try { localStorage.setItem('pbc_orders', JSON.stringify(orders)); } catch {}
  }, [orders]);
  useEffect(() => {
    try { localStorage.setItem('pbc_accounts', JSON.stringify(accounts)); } catch {}
  }, [accounts]);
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
  const cartSubtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingCost = PRICING_CONFIG.shippingFeeInr;
  const cartTotal = Math.max(0, cartSubtotal + shippingCost);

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
      discount: 0,
      shipping: shippingCost,
      total: cartTotal,
      currency,
      shippingAddress,
    };
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    showToast(`order ${order.id} confirmed!`);
    return order;
  };

  const updateOrderStatus = (orderId: string, status: OrderRecord['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    showToast(`order ${orderId} updated to ${status}`);
  };

  const registerAccount = (name: string, email: string, password: string, phone?: string): AuthResult => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName) return { ok: false, message: 'Please enter your full name.' };
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
      return { ok: false, message: 'Password must be at least 6 characters.' };
    }
    if (accounts.some((a) => a.email === cleanEmail)) {
      return { ok: false, message: 'An account with this email already exists. Please sign in.' };
    }

    const memberSince = new Date().getFullYear().toString();
    const newAccount: StoredAccount = {
      name: cleanName,
      email: cleanEmail,
      phone: phone?.trim() || undefined,
      passwordHash: demoHash(password),
      memberSince,
    };
    setAccounts((prev) => [newAccount, ...prev]);
    setUser({ name: cleanName, email: cleanEmail, phone: newAccount.phone, memberSince });
    showToast(`account created — welcome, ${cleanName.toLowerCase()}!`);
    return { ok: true };
  };

  const signIn = (email: string, password: string): AuthResult => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
      return { ok: false, message: 'Please enter your password (at least 6 characters).' };
    }
    const found = accounts.find((a) => a.email === cleanEmail);
    if (!found) {
      return { ok: false, message: 'No account found with that email. Switch to Create Account first.' };
    }
    if (found.passwordHash !== demoHash(password)) {
      return { ok: false, message: 'Incorrect password. Please try again.' };
    }
    setUser({ name: found.name, email: found.email, phone: found.phone, memberSince: found.memberSince });
    showToast(`welcome back, ${found.name.toLowerCase()}!`);
    return { ok: true };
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
        shippingCost,
        cartTotal,
        currency,
        setCurrency,
        addToCart,
        removeFromCart,
        updateQty,
        toggleCartGiftBox,
        clearCart,
        savedProjects,
        saveProject,
        deleteProject,
        orders,
        placeOrder,
        updateOrderStatus,
        user,
        signIn,
        registerAccount,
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
