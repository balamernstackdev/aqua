import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Providers } from './components/Providers';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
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
import { AdminPage } from './pages/AdminPage';
import { AdminProductDetailPage } from './pages/AdminProductDetailPage';
import { AdminProductEditPage } from './pages/AdminProductEditPage';
import { AdminAnalyticsPage } from './pages/AdminAnalyticsPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';
import { AdminBannersPage } from './pages/AdminBannersPage';
import { AdminBannerEditPage } from './pages/AdminBannerEditPage';
import { AdminCategoryEditPage } from './pages/AdminCategoryEditPage';
import { AdminBrandEditPage } from './pages/AdminBrandEditPage';
import { AdminAddVariantPage } from './pages/AdminAddVariantPage';
import { AdminEnquiryDetailPage } from './pages/AdminEnquiryDetailPage';
import { AdminOrderDetailPage } from './pages/AdminOrderDetailPage';
import { AdminCustomerDetailPage } from './pages/AdminCustomerDetailPage';
// import { B2BPage } from './pages/B2BPage'; // B2B temporarily disabled
import { EnquiryPage } from './pages/EnquiryPage';
import { AboutPage, HelpPage, PolicyPage } from './pages/InfoPolicyPages';
import { ContactPage } from './pages/ContactPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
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
          {/* <Route path="/b2b" element={<B2BPage />} /> */}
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
