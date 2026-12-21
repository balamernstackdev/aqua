import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Loader2,
  Save,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import { AdminAccessDenied, AdminBreadcrumb } from '@/components/admin/AdminUi';
import { ADMIN_NAV_ITEMS, type AdminCategoryRow, type AdminTab } from '@/components/admin/types';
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

const PRESET_CATEGORY_IMAGES = [
  { label: 'Domestic RO', url: '/images/cat-domestic.webp' },
  { label: 'Spares & Filters', url: '/images/cat-spares.webp' },
  { label: 'Commercial & Industrial', url: '/images/cat-industrial.webp' },
  { label: 'Industrial Spares', url: '/images/cat-industrial-spares.jpg' },
  { label: 'Water Dispensers', url: '/images/cat-dispensers.webp' },
];

interface CategoryDraft {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  displayOrder: number;
}

export function AdminCategoryEditPage() {
  const { categoryId } = useParams<{ categoryId?: string }>();
  const isEditing = Boolean(categoryId);
  const parsedId = categoryId ? Number(categoryId) : 0;

  usePageMeta(
    isEditing ? 'Edit Category — Admin' : 'Add Category — Admin',
    isEditing
      ? 'Edit category details, storefront image, and display order.'
      : 'Create a new product category for the Auro Water catalogue.',
    isEditing ? `/admin/categories/${categoryId}/edit` : '/admin/categories/new',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { categories: catalogueCategories, brands, invalidateCache } = useCatalogue();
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

  const [draft, setDraft] = useState<CategoryDraft>({
    name: '',
    slug: '',
    shortDescription: '',
    description: '',
    imageUrl: '/images/cat-domestic.webp',
    imageAlt: '',
    displayOrder: 1,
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

  const loadCategoryData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setNotFound(false);

    if (isEditing && (!Number.isInteger(parsedId) || parsedId <= 0)) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    try {
      const res = await apiFetch('/api/admin/categories', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setLoadError(data?.error || 'Could not load categories.');
        return;
      }
      const list = (Array.isArray(data?.items) ? data.items : []) as AdminCategoryRow[];

      if (!isEditing) {
        const maxOrder = list.reduce((m, c) => Math.max(m, Number(c.displayOrder || 0)), 0);
        setDraft({
          name: '',
          slug: '',
          shortDescription: '',
          description: '',
          imageUrl: '/images/cat-domestic.webp',
          imageAlt: '',
          displayOrder: maxOrder + 1,
        });
        return;
      }

      const found = list.find((c) => c.id === parsedId);
      if (!found) {
        setNotFound(true);
        return;
      }

      setOriginalSlug(found.slug);
      setProductCount(found.productCount ?? 0);
      setDraft({
        name: found.name || '',
        slug: found.slug || '',
        shortDescription: found.shortDescription || '',
        description: found.description || '',
        imageUrl: found.imageUrl || '',
        imageAlt: found.imageAlt || '',
        displayOrder: Number(found.displayOrder ?? 0),
      });
    } catch {
      setLoadError('Network error while loading category.');
    } finally {
      setLoading(false);
    }
  }, [isEditing, parsedId]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadCategoryData();
    } else if (!authLoading && !isAdmin) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadCategoryData]);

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
      setFormError('Category name must be at least 2 characters.');
      return;
    }

    const displayOrder = Number(draft.displayOrder);
    if (!Number.isInteger(displayOrder) || displayOrder < 0 || displayOrder > 10000) {
      setFormError('Display order must be a whole number between 0 and 10000.');
      return;
    }

    setSaving(true);
    const payload = {
      name: cleanName,
      slug: draft.slug.trim(),
      shortDescription: draft.shortDescription.trim() || null,
      description: draft.description.trim() || null,
      imageUrl: draft.imageUrl.trim() || null,
      imageAlt: draft.imageAlt.trim() || cleanName,
      displayOrder,
    };

    try {
      const url = isEditing ? `/api/admin/categories/${parsedId}` : '/api/admin/categories';
      const method = isEditing ? 'PATCH' : 'POST';
      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.error || 'Could not save category.';
        setFormError(msg);
        showToast({ tone: 'error', title: 'Save failed', description: msg });
        return;
      }

      invalidateCache();
      await fetchAdminTaxonomyCached({ force: true });
      showToast({
        tone: 'success',
        title: isEditing ? 'Category updated' : 'Category created',
        description: `${cleanName} has been saved.`,
      });
      navigate('/admin/categories');
    } catch {
      const msg = 'Network error while saving category.';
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
        redirectPath="/admin/categories"
        description="Please sign in with an administrator account to manage categories."
      />
    );
  }

  const previewUrl = draft.imageUrl.trim() || '/images/cat-domestic.webp';

  return (
    <div className="admin-shell flex min-h-screen bg-[#F5F8FC] text-[#0B1F33]">
      <AdminSidebar
        activeTab="categories"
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
          activeTab="categories"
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
          categories={catalogueCategories}
          brands={brands}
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
              { label: 'Categories', to: '/admin/categories' },
              { label: isEditing ? 'Edit Category' : 'Add Category' },
            ]}
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-5">
            <div className="min-w-0">
              <Link
                to="/admin/categories"
                className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0878D1] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Categories</span>
              </Link>
              <h1 className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                <Layers className="h-6 w-6 shrink-0 text-[#0878D1]" aria-hidden="true" />
                <span>{isEditing ? `Edit Category${draft.name ? `: ${draft.name}` : ''}` : 'Create Category'}</span>
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {isEditing
                  ? `Update category copy, storefront image, and sort order (${productCount} ${productCount === 1 ? 'product' : 'products'} linked).`
                  : 'Add a new product category to organize the Auro Water catalogue.'}
              </p>
            </div>

            {isEditing && originalSlug && (
              <Link
                to={`/categories/${originalSlug}`}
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
              <BrandLoader label="Loading category details..." />
            </div>
          ) : notFound ? (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
              <AlertCircle className="mx-auto h-9 w-9 text-amber-500" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold text-[#0B1F33]">Category not found</h2>
              <p className="mt-1 text-sm text-slate-600">
                This category may have been removed or the link is invalid.
              </p>
              <Link
                to="/admin/categories"
                className="admin-btn-primary mt-5 inline-flex px-4 py-2 text-xs"
              >
                Return to Categories
              </Link>
            </div>
          ) : loadError ? (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              <p className="font-semibold">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadCategoryData()}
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
                      <label htmlFor="cat-name" className="block text-xs font-semibold text-slate-700">
                        Category Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="cat-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        placeholder="e.g. Domestic RO Systems"
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="cat-slug" className="block text-xs font-semibold text-slate-700">
                        URL Slug
                      </label>
                      <input
                        id="cat-slug"
                        type="text"
                        maxLength={140}
                        value={draft.slug}
                        onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                        placeholder="Auto-generated if blank"
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 font-mono text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="cat-order" className="block text-xs font-semibold text-slate-700">
                        Display Order
                      </label>
                      <input
                        id="cat-order"
                        type="number"
                        min={0}
                        max={10000}
                        value={draft.displayOrder}
                        onChange={(e) =>
                          setDraft({ ...draft, displayOrder: Number(e.target.value) })
                        }
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="cat-short-desc" className="block text-xs font-semibold text-slate-700">
                      Short Description
                    </label>
                    <input
                      id="cat-short-desc"
                      type="text"
                      maxLength={280}
                      value={draft.shortDescription}
                      onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })}
                      placeholder="Concise summary shown on category cards and listings"
                      className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                    />
                    <p className="mt-1 text-right text-[11px] text-slate-400">
                      {draft.shortDescription.length} / 280
                    </p>
                  </div>

                  <div>
                    <label htmlFor="cat-desc" className="block text-xs font-semibold text-slate-700">
                      Full Description
                    </label>
                    <textarea
                      id="cat-desc"
                      rows={5}
                      maxLength={5000}
                      value={draft.description}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                      placeholder="Detailed overview shown on the category storefront page..."
                      className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm leading-relaxed"
                    />
                  </div>
                </section>

                <section className="admin-card space-y-4 p-5 sm:p-6">
                  <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-[#0B1F33]">
                    Storefront Image
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="cat-image-url" className="block text-xs font-semibold text-slate-700">
                        Image URL
                      </label>
                      <input
                        id="cat-image-url"
                        type="text"
                        maxLength={500}
                        value={draft.imageUrl}
                        onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                        placeholder="/images/cat-domestic.webp"
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="cat-image-alt" className="block text-xs font-semibold text-slate-700">
                        Image Alt Text
                      </label>
                      <input
                        id="cat-image-alt"
                        type="text"
                        maxLength={255}
                        value={draft.imageAlt}
                        onChange={(e) => setDraft({ ...draft, imageAlt: e.target.value })}
                        placeholder="Defaults to category name if blank"
                        className="admin-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Quick Presets
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_CATEGORY_IMAGES.map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => setDraft({ ...draft, imageUrl: preset.url })}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                            draft.imageUrl === preset.url
                              ? 'border-[#0878D1] bg-[#EBF5FF] text-[#0878D1]'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-[#0878D1]/50'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              </div>

              <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
                <section className="admin-card p-5">
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0B1F33]">
                    <ImageIcon className="h-4 w-4 text-[#0878D1]" aria-hidden="true" />
                    <span>Card Preview</span>
                  </h2>
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#F8FAFC]">
                    <img
                      src={previewUrl}
                      alt={draft.imageAlt || draft.name || 'Category preview'}
                      className="h-40 w-full object-cover"
                    />
                    <div className="p-3.5">
                      <p className="font-bold text-[#0B1F33]">
                        {draft.name || 'Category Name'}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {draft.shortDescription || 'Short description will appear here.'}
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
                        <span>{isEditing ? 'Save Changes' : 'Create Category'}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => navigate('/admin/categories')}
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
