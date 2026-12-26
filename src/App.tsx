import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Providers } from './components/Providers';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { BrandLoader } from './components/BrandLoader';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CategoriesPage, CategoryDetailPage } from './pages/CategoriesPage';
import { BrandsPage, BrandDetailPage } from './pages/BrandsPage';
import { CartPage } from './pages/CartPage';
import { WishlistPage } from './pages/WishlistPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { AccountPage, SignInPage, SignUpPage } from './pages/AuthPages';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { EnquiryPage } from './pages/EnquiryPage';
import { AboutPage, HelpPage, PolicyPage } from './pages/InfoPolicyPages';
import { ContactPage } from './pages/ContactPage';

// Admin routes (loaded on demand only when visiting /admin/*)
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const AdminProductDetailPage = lazy(() =>
  import('./pages/AdminProductDetailPage').then((m) => ({ default: m.AdminProductDetailPage }))
);
const AdminProductEditPage = lazy(() =>
  import('./pages/AdminProductEditPage').then((m) => ({ default: m.AdminProductEditPage }))
);
const AdminAnalyticsPage = lazy(() =>
  import('./pages/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminBannersPage = lazy(() =>
  import('./pages/AdminBannersPage').then((m) => ({ default: m.AdminBannersPage }))
);
const AdminBannerEditPage = lazy(() =>
  import('./pages/AdminBannerEditPage').then((m) => ({ default: m.AdminBannerEditPage }))
);
const AdminCategoryEditPage = lazy(() =>
  import('./pages/AdminCategoryEditPage').then((m) => ({ default: m.AdminCategoryEditPage }))
);
const AdminBrandEditPage = lazy(() =>
  import('./pages/AdminBrandEditPage').then((m) => ({ default: m.AdminBrandEditPage }))
);
const AdminCouponEditPage = lazy(() =>
  import('./pages/AdminCouponEditPage').then((m) => ({ default: m.AdminCouponEditPage }))
);
const AdminAddVariantPage = lazy(() =>
  import('./pages/AdminAddVariantPage').then((m) => ({ default: m.AdminAddVariantPage }))
);
const AdminEnquiryDetailPage = lazy(() =>
  import('./pages/AdminEnquiryDetailPage').then((m) => ({ default: m.AdminEnquiryDetailPage }))
);
const AdminOrderDetailPage = lazy(() =>
  import('./pages/AdminOrderDetailPage').then((m) => ({ default: m.AdminOrderDetailPage }))
);
const AdminCustomerDetailPage = lazy(() =>
  import('./pages/AdminCustomerDetailPage').then((m) => ({ default: m.AdminCustomerDetailPage }))
);

function forceScrollToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

function RouteProgressBar() {
  const { pathname, search } = useLocation();
  const barRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  // Start thin cyan progress bar immediately on any internal link click (zero React re-renders)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = (e.target as HTMLElement | null)?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const href = anchor.getAttribute('href') || '';
      if (!href.startsWith('/') || href === `${window.location.pathname}${window.location.search}`) {
        return;
      }
      const bar = barRef.current;
      if (!bar) return;
      if (timerRef.current) window.clearTimeout(timerRef.current);
      bar.style.transition = 'none';
      bar.style.opacity = '1';
      bar.style.transform = 'scaleX(0.18)';
      void bar.offsetWidth;
      bar.style.transition = 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease';
      bar.style.transform = 'scaleX(0.78)';
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // Complete and fade out immediately once React paints the new route
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    if (bar.style.opacity === '1') {
      bar.style.transition = 'transform 160ms ease-out, opacity 220ms ease 140ms';
      bar.style.transform = 'scaleX(1)';
      bar.style.opacity = '0';
      timerRef.current = window.setTimeout(() => {
        if (barRef.current) {
          barRef.current.style.transition = 'none';
          barRef.current.style.transform = 'scaleX(0)';
        }
      }, 380);
    }
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [pathname, search]);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      style={{ transform: 'scaleX(0)', opacity: 0, transformOrigin: 'left center' }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[120] h-[3px] bg-gradient-to-r from-[#007BFF] via-[#00C6FF] to-[#38E8FF] shadow-[0_0_10px_rgba(0,198,255,0.75)]"
    />
  );
}

function ScrollToTop() {
  const { pathname, search, key } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useEffect(() => {
    forceScrollToTop();
    const raf = window.requestAnimationFrame(() => forceScrollToTop());
    return () => window.cancelAnimationFrame(raf);
  }, [pathname, search, key]);

  return null;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; isChunkError: boolean }
> {
  state = { hasError: false, isChunkError: false };

  static getDerivedStateFromError(error: Error) {
    const msg = error?.message || '';
    const isChunkError =
      /Failed to fetch dynamically imported module|Loading chunk|Importing a module script failed/i.test(
        msg
      );
    return { hasError: true, isChunkError };
  }

  componentDidCatch(error: Error) {
    const msg = error?.message || '';
    const isChunkError =
      /Failed to fetch dynamically imported module|Loading chunk|Importing a module script failed/i.test(
        msg
      );
    if (isChunkError) {
      try {
        const key = 'aqua_chunk_reload_at';
        const last = Number(window.sessionStorage.getItem(key) || '0');
        if (Date.now() - last > 15_000) {
          window.sessionStorage.setItem(key, String(Date.now()));
          window.location.reload();
        }
      } catch {
        // fallback UI will let user reload manually
      }
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F5FAFE] px-4 py-16">
        <div className="max-w-md rounded-[16px] border border-[#D6E8F5] bg-white p-7 text-center shadow-[0_10px_28px_-16px_rgba(0,86,214,0.2)]">
          <h1 className="font-display text-xl font-bold text-[#0B2038]">
            {this.state.isChunkError ? 'New Version Available' : 'Something Went Wrong'}
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            {this.state.isChunkError
              ? 'A newer version of the site was just deployed. Reload this page to continue.'
              : 'An unexpected error occurred while loading this page.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex h-[42px] items-center justify-center rounded-[10px] bg-gradient-to-r from-[#007BFF] to-[#0056D6] px-6 text-sm font-semibold text-white shadow-sm hover:brightness-105"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}

function RouteFallback() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center bg-[#F5F9FC] px-4 py-16">
      <BrandLoader label="Loading page..." bordered={false} className="bg-transparent" />
    </div>
  );
}

function AppLayout() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  return (
    <div
      className={`flex min-h-screen flex-col overflow-x-clip bg-white font-sans text-slate-900 ${
        !isAdminRoute ? 'pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-0' : ''
      }`}
    >
      {!isAdminRoute && <Header />}
      <main id="main-content" className="flex-1">
        <AppErrorBoundary key={pathname}>
          <Suspense key={pathname} fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:slug" element={<ProductDetailPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/categories/:slug" element={<CategoryDetailPage />} />
            <Route path="/brands" element={<BrandsPage />} />
            <Route path="/brands/:slug" element={<BrandDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/success" element={<OrderSuccessPage />} />
            <Route path="/enquiry" element={<EnquiryPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/contact-us" element={<ContactPage />} />
            <Route path="/auth/signin" element={<SignInPage />} />
            <Route path="/auth/signup" element={<SignUpPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/account/orders/:orderNumber" element={<OrderDetailPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
            <Route path="/admin/reports" element={<Navigate to="/admin/analytics" replace />} />
            <Route path="/admin/inventory" element={<Navigate to="/admin/analytics" replace />} />
            <Route path="/admin/banners" element={<AdminBannersPage />} />
            <Route path="/admin/banners/new" element={<AdminBannerEditPage />} />
            <Route path="/admin/banners/:bannerId/edit" element={<AdminBannerEditPage />} />
            <Route path="/admin/categories/new" element={<AdminCategoryEditPage />} />
            <Route path="/admin/categories/:categoryId/edit" element={<AdminCategoryEditPage />} />
            <Route path="/admin/brands/new" element={<AdminBrandEditPage />} />
            <Route path="/admin/brands/:brandId/edit" element={<AdminBrandEditPage />} />
            <Route path="/admin/coupons/new" element={<AdminCouponEditPage />} />
            <Route path="/admin/coupons/:couponId/edit" element={<AdminCouponEditPage />} />
            <Route path="/admin/variants/new" element={<AdminAddVariantPage />} />
            <Route path="/admin/variants/:variantId/edit" element={<AdminAddVariantPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="/admin/products/new" element={<AdminProductEditPage />} />
            <Route path="/admin/products/:productId/edit" element={<AdminProductEditPage />} />
            <Route path="/admin/products/:productId" element={<AdminProductDetailPage />} />
            <Route path="/admin/enquiries/:enquiryId" element={<AdminEnquiryDetailPage />} />
            <Route path="/admin/orders/:orderId" element={<AdminOrderDetailPage />} />
            <Route path="/admin/customers/:customerId" element={<AdminCustomerDetailPage />} />
            <Route path="/admin/:section" element={<AdminPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/about-us" element={<AboutPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/privacy-policy" element={<PolicyPage type="privacy" />} />
            <Route path="/terms" element={<PolicyPage type="terms" />} />
            <Route path="/terms-and-conditions" element={<PolicyPage type="terms" />} />
            <Route path="/return-policy" element={<PolicyPage type="return" />} />
            <Route path="/return-and-cancellation-policy" element={<PolicyPage type="return" />} />
            <Route path="/shipping-policy" element={<PolicyPage type="shipping" />} />
            <Route path="/catalogue-notice" element={<PolicyPage type="notice" />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
          </Suspense>
        </AppErrorBoundary>
      </main>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <MobileBottomNav />}
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Providers>
        <RouteProgressBar />
        <ScrollToTop />
        <AppLayout />
      </Providers>
    </BrowserRouter>
  );
}
export default App;
