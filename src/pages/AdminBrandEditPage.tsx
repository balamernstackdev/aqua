import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Loader2,
  Save,
  Tag,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { BrandLogo } from '@/components/BrandLogo';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import { AdminAccessDenied, AdminBreadcrumb } from '@/components/admin/AdminUi';
import { ADMIN_NAV_ITEMS, type AdminBrandRow, type AdminTab } from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import {
  fetchAdminTaxonomyCached,
  fetchAdminTopBarMetaCached,
  getCachedAdminTopBarMeta,
  type CachedTopBarMeta,
} from '@/lib/adminCache';
import { apiFetch } from '@/lib/api';
import { usePageMeta } from '@/lib/usePageMeta';

interface BrandDraft {
  name: string;
  slug: string;
  description: string;
  logoUrl: string;
  logoAlt: string;
  websiteUrl: string;
}

export function AdminBrandEditPage() {
  const { brandId } = useParams<{ brandId?: string }>();
  const isEditing = Boolean(brandId);
  const parsedId = brandId ? Number(brandId) : 0;

  usePageMeta(
    isEditing ? 'Edit Brand — Admin' : 'Add Brand — Admin',
    isEditing
      ? 'Edit manufacturer brand details, logo, and website link.'
      : 'Add a new manufacturer brand to the Auro Water catalogue.',
    isEditing ? `/admin/brands/${brandId}/edit` : '/admin/brands/new',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { categories, brands: catalogueBrands, invalidateCache } = useCatalogue();
  const { showToast } = useToast();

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

  const [draft, setDraft] = useState<BrandDraft>({
    name: '',
    slug: '',
    description: '',
    logoUrl: '',
    logoAlt: '',
    websiteUrl: '',
  });
  const [originalSlug, setOriginalSlug] = useState('');
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isAdmin) return;
    let cancelled = false;
    void fetchAdminTopBarMetaCached().then((m) => {
      if (!cancelled && m) setTopBarMeta(m);
    });
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin]);

  const loadBrandData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setNotFound(false);

    if (isEditing && (!Number.isInteger(parsedId) || parsedId <= 0)) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    if (!isEditing) {
      setDraft({
        name: '',
        slug: '',
        description: '',
        logoUrl: '',
        logoAlt: '',
        websiteUrl: '',
      });
      setLoading(false);
      return;
    }

    try {
      const res = await apiFetch('/api/admin/brands', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setLoadError(data?.error || 'Could not load brands.');
        return;
      }
      const list = (Array.isArray(data?.items) ? data.items : []) as AdminBrandRow[];
      const found = list.find((b) => b.id === parsedId);
      if (!found) {
        setNotFound(true);
        return;
      }

      setOriginalSlug(found.slug);
      setProductCount(found.productCount ?? 0);
      setDraft({
        name: found.name || '',
        slug: found.slug || '',
        description: found.description || '',
        logoUrl: found.logoUrl || '',
        logoAlt: found.logoAlt || '',
        websiteUrl: found.websiteUrl || '',
      });
    } catch {
      setLoadError('Network error while loading brand.');
    } finally {
      setLoading(false);
    }
  }, [isEditing, parsedId]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadBrandData();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadBrandData]);

  const handleSelectTab = useCallback(
    (tab: AdminTab) => {
      const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
      navigate(target ? target.path : '/admin');
    },
    [navigate]
  );

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const cleanName = draft.name.trim();
    if (cleanName.length < 2) {
      setFormError('Brand name must be at least 2 characters.');
      return;
    }

    const cleanWebsite = draft.websiteUrl.trim();
    if (cleanWebsite && !/^https?:\/\//i.test(cleanWebsite)) {
      setFormError('Website URL must start with https:// or http://.');
      return;
    }

    setSaving(true);
    const payload = {
      name: cleanName,
      slug: draft.slug.trim(),
      description: draft.description.trim() || null,
      logoUrl: draft.logoUrl.trim() || null,
      logoAlt: draft.logoAlt.trim() || cleanName,
      websiteUrl: cleanWebsite || null,
    };

    try {
      const url = isEditing ? `/api/admin/brands/${parsedId}` : '/api/admin/brands';
      const method = isEditing ? 'PATCH' : 'POST';
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error || 'Could not save brand.';
        setFormError(msg);
        showToast({ tone: 'error', title: 'Save failed', description: msg });
        return;
      }

      invalidateCache();
      await fetchAdminTaxonomyCached({ force: true });
      showToast({
        tone: 'success',
        title: isEditing ? 'Brand updated' : 'Brand created',
        description: `${cleanName} has been saved.`,
      });
      navigate('/admin/brands');
    } catch {
      const msg = 'Network error while saving brand.';
      setFormError(msg);
      showToast({ tone: 'error', title: 'Network error', description: msg });
    } finally {
      setSaving(false);
    }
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
        redirectPath="/admin/brands"
        description="Please sign in with an administrator account to manage brands."
      />
    );
  }

  const previewSlug =
    draft.slug.trim() ||
    draft.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') ||
    'brand';

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="brands"
        onSelectTab={handleSelectTab}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        badges={{
          enquiries: topBarMeta.newEnquiriesCount,
          orders: topBarMeta.pendingOrdersCount,
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopBar
          activeTab="brands"
          onSelectTab={handleSelectTab}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          onSearchProducts={(q) =>
            navigate(
              q.trim()
                ? `/admin/products?q=${encodeURIComponent(q.trim())}`
                : '/admin/products'
            )
          }
          categories={categories}
          brands={catalogueBrands}
          newEnquiriesCount={topBarMeta.newEnquiriesCount}
          pendingOrdersCount={topBarMeta.pendingOrdersCount}
          recentEnquiries={topBarMeta.recentEnquiries}
          recentOrders={topBarMeta.recentOrders}
          user={{ fullName: user.fullName || 'Admin', email: user.email || '' }}
          onSignOut={() => void signOut().then(() => navigate('/'))}
        />

        <main id="admin-main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AdminBreadcrumb
            items={[
              { label: 'Admin', to: '/admin' },
              { label: 'Brands', to: '/admin/brands' },
              { label: isEditing ? 'Edit Brand' : 'Add Brand' },
            ]}
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-5">
            <div className="min-w-0">
              <Link
                to="/admin/brands"
                className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0878D1] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Brands</span>
              </Link>
              <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                <Tag className="h-6 w-6 shrink-0 text-[#0878D1]" aria-hidden="true" />
                <span>{isEditing ? `Edit Brand${draft.name ? `: ${draft.name}` : ''}` : 'Create Brand'}</span>
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {isEditing
                  ? `Update brand description, logo, and website URL (${productCount} ${productCount === 1 ? 'product' : 'products'} linked).`
                  : 'Add a new manufacturer brand to the Auro Water catalogue.'}
              </p>
            </div>

            {isEditing && originalSlug && (
              <Link
                to={`/brands/${originalSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="admin-btn-secondary px-3.5 py-2 text-xs text-[#0878D1]"
              >
                <span>Open Storefront Page</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 shadow-xs">
              <BrandLoader label="Loading brand details..." />
            </div>
          ) : notFound ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
              <AlertCircle className="mx-auto h-9 w-9 text-amber-500" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold text-[#0B1F33]">Brand not found</h2>
              <p className="mt-1 text-sm text-slate-600">
                This brand may have been removed or the link is invalid.
              </p>
              <Link
                to="/admin/brands"
                className="admin-btn-primary mt-5 inline-flex px-4 py-2 text-xs"
              >
                Return to Brands
              </Link>
            </div>
          ) : loadError ? (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              <p className="font-semibold">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadBrandData()}
                className="admin-btn-secondary mt-3 px-3.5 py-1.5 text-xs"
              >
                Retry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSave} className="mt-6 grid items-start gap-6 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-8">
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 sm:text-sm"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}

                <section className="admin-card space-y-4 p-5 sm:p-6">
                  <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-[#0B1F33]">
                    Basic Details
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="brand-name" className="block text-xs font-semibold text-slate-700">
                        Brand Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="brand-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        placeholder="e.g. Accord"
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="brand-slug" className="block text-xs font-semibold text-slate-700">
                        URL Slug
                      </label>
                      <input
                        id="brand-slug"
                        type="text"
                        maxLength={140}
                        value={draft.slug}
                        onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                        placeholder="Auto-generated if blank"
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 font-mono text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="brand-website" className="block text-xs font-semibold text-slate-700">
                        Website URL
                      </label>
                      <div className="relative mt-1.5">
                        <Globe
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                          aria-hidden="true"
                        />
                        <input
                          id="brand-website"
                          type="url"
                          maxLength={500}
                          value={draft.websiteUrl}
                          onChange={(e) => setDraft({ ...draft, websiteUrl: e.target.value })}
                          placeholder="https://example.com"
                          className="admin-input w-full py-2.5 pl-9 pr-3.5 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="brand-desc" className="block text-xs font-semibold text-slate-700">
                      Brand Description
                    </label>
                    <textarea
                      id="brand-desc"
                      rows={5}
                      maxLength={5000}
                      value={draft.description}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                      placeholder="Brief overview shown on the brand storefront page..."
                      className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm leading-relaxed"
                    />
                  </div>
                </section>

                <section className="admin-card space-y-4 p-5 sm:p-6">
                  <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-[#0B1F33]">
                    Brand Logo
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="brand-logo-url" className="block text-xs font-semibold text-slate-700">
                        Logo URL
                      </label>
                      <input
                        id="brand-logo-url"
                        type="text"
                        maxLength={500}
                        value={draft.logoUrl}
                        onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
                        placeholder="e.g. /images/brands/misty.webp or https://..."
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="brand-logo-alt" className="block text-xs font-semibold text-slate-700">
                        Logo Alt Text
                      </label>
                      <input
                        id="brand-logo-alt"
                        type="text"
                        maxLength={255}
                        value={draft.logoAlt}
                        onChange={(e) => setDraft({ ...draft, logoAlt: e.target.value })}
                        placeholder="Defaults to brand name if blank"
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </section>
              </div>

              <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
                <section className="admin-card p-5">
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0B1F33]">
                    <ImageIcon className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                    <span>Brand Preview</span>
                  </h2>
                  <div className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                    <BrandLogo
                      slug={previewSlug}
                      name={draft.name || 'Brand'}
                      logoUrl={draft.logoUrl.trim() || null}
                      logoAlt={draft.logoAlt.trim() || draft.name || 'Brand'}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#0B1F33]">
                        {draft.name || 'Brand Name'}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                        {draft.description || 'Brand description will appear here.'}
                      </p>
                    </div>
                  </div>
                </section>

                <div className="admin-card flex flex-col gap-2.5 p-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="admin-btn-primary w-full justify-center py-2.5 text-sm disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" aria-hidden="true" />
                        <span>{isEditing ? 'Save Changes' : 'Create Brand'}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => navigate('/admin/brands')}
                    className="admin-btn-secondary w-full justify-center py-2 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </aside>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
