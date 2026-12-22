import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ChatWidget, CookieBanner, EarlyAccessModal, Toast } from './components/Widgets';
import { HomePage } from './pages/HomePage';
import { CollectionPage } from './pages/CollectionPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { StudioPage } from './pages/StudioPage';
import { CartPage } from './pages/CartPage';
import { GiftCardPage } from './pages/GiftCardPage';
import { AccountPage } from './pages/AccountPage';
import { AdminOrdersPage } from './pages/AdminOrdersPage';
import {
  AboutPage,
  AmbassadorPage,
  ContactPage,
  FaqPage,
  PolicyPage,
} from './pages/ContentPages';

import { ActionButton } from './components/ActionButton';

const KeyedStudioPage: React.FC = () => {
  const { productId = '162' } = useParams();
  const [searchParams] = useSearchParams();
  const project = searchParams.get('project') || 'new';
  const occasion = searchParams.get('occasion') || 'default';
  const fullCustom = searchParams.get('fullCustom') || 'false';
  return <StudioPage key={`${productId}-${project}-${occasion}-${fullCustom}`} />;
};

const NotFoundPage: React.FC = () => (
  <div className="pix-container pix-section" style={{ maxWidth: 640 }}>
    <div style={{ background: 'var(--light-grey)', borderRadius: 24, padding: '64px 32px', textAlign: 'center' }}>
      <h1 style={{ fontFamily: 'var(--second-font)', fontSize: 42, fontWeight: 700, marginBottom: 10, textTransform: 'lowercase' }}>
        page not found
      </h1>
      <p style={{ fontSize: 16, color: 'var(--slate)', marginBottom: 26 }}>
        we couldn&apos;t find that page. explore our keepsake templates or head back home.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <ActionButton to="/" variant="dark" size="sm">go home</ActionButton>
        <ActionButton to="/collections/all" variant="outlined" size="sm">shop templates</ActionButton>
      </div>
    </div>
  </div>
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const { pathname } = useLocation();
  const isStudio = pathname.startsWith('/studio');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <ScrollToTop />
      <Header />

      <div style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/collections/:slug" element={<CollectionPage />} />
          <Route path="/studio/:productId" element={<KeyedStudioPage />} />
          <Route path="/gift-card" element={<GiftCardPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/profile/information" element={<AccountPage />} />
          <Route path="/login" element={<AccountPage initialMode="signin" />} />
          <Route path="/signup" element={<AccountPage initialMode="signup" />} />
          <Route path="/admin/orders" element={<AdminOrdersPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/ambassador" element={<AmbassadorPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/help/:policy" element={<PolicyPage />} />
          <Route path="/:collection/:type/:series/:theme" element={<ProductDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>

      {!isStudio && <Footer />}
      {!isStudio && <CookieBanner />}
      <ChatWidget />
      <EarlyAccessModal />
      <Toast />
    </div>
  );
};

export const App: React.FC = () => (
  <BrowserRouter>
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  </BrowserRouter>
);

export default App;
