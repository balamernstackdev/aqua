import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Image as ImageIcon } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminBannersPanel } from '@/components/admin/AdminBannersPanel';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import { AdminAccessDenied, AdminBreadcrumb } from '@/components/admin/AdminUi';
import { ADMIN_NAV_ITEMS, type AdminTab } from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { getCachedAdminTopBarMeta, fetchAdminTopBarMetaCached, type CachedTopBarMeta } from '@/lib/adminCache';
import { usePageMeta } from '@/lib/usePageMeta';

export function AdminBannersPage() {
  usePageMeta(
    'Banners — Admin',
    'Manage homepage hero banner slides for the Auro Water storefront.',
    '/admin/banners',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { categories, brands } = useCatalogue();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [topBarMeta, setTopBarMeta] = useState<CachedTopBarMeta>(
    () =>
      getCachedAdminTopBarMeta() || {
        newEnquiriesCount: 0,
        pendingOrdersCount: 0,
        recentEnquiries: [],
        recentOrders: [],
      }
  );

  React.useEffect(() => {
    if (!user || !isAdmin) return;
    let cancelled = false;
    void fetchAdminTopBarMetaCached().then((m) => {
      if (!cancelled && m) setTopBarMeta(m);
    });
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin]);

  function handleSelectAdminTab(tab: AdminTab) {
    const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
    navigate(target ? target.path : '/admin');
  }

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <BrandLoader label="Checking admin session..." />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <AdminAccessDenied
        redirectPath="/admin/banners"
        description="Please sign in with an administrator account to manage banners."
      />
    );
  }

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="banners"
        onSelectTab={handleSelectAdminTab}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopBar
          activeTab="banners"
          onSelectTab={handleSelectAdminTab}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          onSearchProducts={(q) =>
            navigate(q.trim() ? `/admin/products?q=${encodeURIComponent(q.trim())}` : '/admin/products')
          }
          categories={categories}
          brands={brands}
          newEnquiriesCount={topBarMeta.newEnquiriesCount}
          pendingOrdersCount={topBarMeta.pendingOrdersCount}
          recentEnquiries={topBarMeta.recentEnquiries}
          recentOrders={topBarMeta.recentOrders}
          user={{ fullName: user.fullName, email: user.email }}
          onSignOut={() => {
            void signOut().then(() => navigate('/'));
          }}
        />

        <main
          id="admin-main-content"
          className="mx-auto w-full max-w-[1360px] flex-1 px-4 pt-6 pb-12 sm:px-6 lg:px-8"
        >
          <AdminBreadcrumb items={[{ label: 'Admin', to: '/admin' }, { label: 'Banners' }]} />

          <div className="mt-2">
            <h1 className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
              <ImageIcon className="h-6 w-6 text-[#0878D1]" aria-hidden="true" />
              <span>Banners</span>
            </h1>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Add, upload, reorder, hide, or edit the slides shown in the homepage hero carousel.
            </p>
          </div>

          <div className="mt-6">
            <AdminBannersPanel />
          </div>
        </main>
      </div>
    </div>
  );
}
