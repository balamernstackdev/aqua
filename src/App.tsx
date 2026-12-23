import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Providers } from './components/Providers';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { BrandLoader } from './components/BrandLoader';
import { HomePage } from './pages/HomePage';

// Route-level code splitting keeps storefront loads fast and avoids eagerly
// loading all 14+ Admin pages and secondary routes on initial page load.
const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CategoriesPage = lazy(() =>
  import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage }))
);
const CategoryDetailPage = lazy(() =>
  import('./pages/CategoriesPage').then((m) => ({ default: m.CategoryDetailPage }))
);
const BrandsPage = lazy(() =>
  import('./pages/BrandsPage').then((m) => ({ default: m.BrandsPage }))
);
const BrandDetailPage = lazy(() =>
  import('./pages/BrandsPage').then((m) => ({ default: m.BrandDetailPage }))
);
const CartPage = lazy(() =>
  import('./pages/CartPage').then((m) => ({ default: m.CartPage }))
);
const WishlistPage = lazy(() =>
  import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrderSuccessPage = lazy(() =>
  import('./pages/OrderSuccessPage').then((m) => ({ default: m.OrderSuccessPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.AccountPage }))
);
const SignInPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.SignInPage }))
);
const SignUpPage = lazy(() =>
  import('./pages/AuthPages').then((m) => ({ default: m.SignUpPage }))
);
const OrderDetailPage = lazy(() =>
  import('./pages/OrderDetailPage').then((m) => ({ default: m.OrderDetailPage }))
);
const EnquiryPage = lazy(() =>
  import('./pages/EnquiryPage').then((m) => ({ default: m.EnquiryPage }))
);
const AboutPage = lazy(() =>
  import('./pages/InfoPolicyPages').then((m) => ({ default: m.AboutPage }))
);
const HelpPage = lazy(() =>
  import('./pages/InfoPolicyPages').then((m) => ({ default: m.HelpPage }))
);
const PolicyPage = lazy(() =>
  import('./pages/InfoPolicyPages').then((m) => ({ default: m.PolicyPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);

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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center bg-white px-4 py-12">
      <BrandLoader label="Loading page..." />
    </div>
  );
}

function AppLayout() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isProductDetailRoute =
    pathname.startsWith('/products/') && pathname.length > '/products/'.length;

  return (
    <div
      className={`flex min-h-screen flex-col overflow-x-clip bg-white font-sans text-slate-900 ${
        !isAdminRoute
          ? isProductDetailRoute
            ? 'pb-[calc(8.75rem+env(safe-area-inset-bottom))] lg:pb-0'
            : 'pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-0'
          : ''
      }`}
    >
      {!isAdminRoute && <Header />}
      <main id="main-content" className="flex-1">
        <Suspense fallback={<RouteFallback />}>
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
        <ScrollToTop />
        <AppLayout />
      </Providers>
    </BrowserRouter>
  );
}
export default App;
