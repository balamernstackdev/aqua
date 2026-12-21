import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Image as ImageIcon,
  Loader2,
  Save,
  Upload,
} from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { clearHeroBannersCache, type HeroBannerSlide } from '@/components/HeroSlider';
import {
  MAX_HERO_BANNERS,
  PRESET_BANNER_IMAGES,
  QUICK_BANNER_ROUTES,
  compressBannerFile,
} from '@/components/admin/bannerUtils';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopBar } from '@/components/admin/AdminTopBar';
import { AdminAccessDenied, AdminBreadcrumb } from '@/components/admin/AdminUi';
import { ADMIN_NAV_ITEMS, type AdminTab } from '@/components/admin/types';
import { useAuth } from '@/context/AuthContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import {
  fetchAdminTopBarMetaCached,
  getCachedAdminTopBarMeta,
  type CachedTopBarMeta,
} from '@/lib/adminCache';
import { apiFetch } from '@/lib/api';
import { usePageMeta } from '@/lib/usePageMeta';

function createEmptyBanner(displayOrder: number): HeroBannerSlide {
  return {
    id: `banner-${Date.now()}`,
    headlineTop: '',
    headlineAccent: '',
    description: '',
    imageUrl: '',
    imageAlt: '',
    primaryCtaLabel: 'Explore Products',
    primaryCtaTo: '/products',
    secondaryCtaLabel: '',
    secondaryCtaTo: '',
    isActive: true,
    displayOrder,
  };
}

function isSafeRoute(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return (
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  );
}

function isSafeImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  );
}

export function AdminBannerEditPage() {
  const { bannerId } = useParams<{ bannerId?: string }>();
  const isEditing = Boolean(bannerId);
  const decodedBannerId = bannerId ? decodeURIComponent(bannerId) : '';

  usePageMeta(
    isEditing ? 'Edit Banner — Admin' : 'Add Banner — Admin',
    isEditing
      ? 'Edit a homepage hero banner slide for the Auro Water storefront.'
      : 'Create a new homepage hero banner slide for the Auro Water storefront.',
    isEditing ? `/admin/banners/${bannerId}/edit` : '/admin/banners/new',
    { noIndex: true }
  );

  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const { categories, brands } = useCatalogue();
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

  const [allBanners, setAllBanners] = useState<HeroBannerSlide[]>([]);
  const [draft, setDraft] = useState<HeroBannerSlide | null>(null);
  const [initialJson, setInitialJson] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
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

  const loadBanners = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setNotFound(false);
    setFormError(null);
    try {
      const res = await apiFetch('/api/admin/banners', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok || !Array.isArray(data?.items)) {
        setLoadError(data?.error || 'Could not load homepage banners.');
        return;
      }
      const items: HeroBannerSlide[] = data.items;
      setAllBanners(items);

      if (isEditing) {
        const existing = items.find((b) => b.id === decodedBannerId);
        if (!existing) {
          setNotFound(true);
          setDraft(null);
          return;
        }
        setDraft({ ...existing });
        setInitialJson(JSON.stringify(existing));
      } else {
        const empty = createEmptyBanner(items.length);
        setDraft(empty);
        setInitialJson(JSON.stringify(empty));
      }
    } catch {
      setLoadError('Network error while loading homepage banners.');
    } finally {
      setLoading(false);
    }
  }, [isEditing, decodedBannerId]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    void loadBanners();
  }, [user, isAdmin, loadBanners]);

  const isDirty = draft !== null && JSON.stringify(draft) !== initialJson;
  const atLimit = !isEditing && allBanners.length >= MAX_HERO_BANNERS;

  function updateField<K extends keyof HeroBannerSlide>(key: K, value: HeroBannerSlide[K]) {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
    setFormError(null);
  }

  function confirmLeaveIfDirty(): boolean {
    if (!isDirty) return true;
    return window.confirm('You have unsaved changes to this banner. Leave without saving?');
  }

  function handleSelectAdminTab(tab: AdminTab) {
    if (!confirmLeaveIfDirty()) return;
    const target = ADMIN_NAV_ITEMS.find((item) => item.id === tab);
    navigate(target ? target.path : '/admin');
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !draft) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a PNG, JPG, or WebP image file.');
      return;
    }
    setUploading(true);
    setFormError(null);
    try {
      const dataUrl = await compressBannerFile(file);
      updateField('imageUrl', dataUrl);
      showToast({
        tone: 'success',
        title: 'Banner image ready',
        description: isEditing
          ? 'Click Save Changes to publish this image.'
          : 'Click Create Banner to publish this slide.',
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to process image.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft || saving || atLimit) return;

    const normalized: HeroBannerSlide = {
      ...draft,
      headlineTop: draft.headlineTop.trim(),
      headlineAccent: draft.headlineAccent.trim(),
      description: draft.description.trim(),
      imageUrl: draft.imageUrl.trim(),
      imageAlt: draft.imageAlt.trim() || 'Auro Water banner',
      primaryCtaLabel: draft.primaryCtaLabel.trim(),
      primaryCtaTo: draft.primaryCtaTo.trim(),
      secondaryCtaLabel: draft.secondaryCtaLabel.trim(),
      secondaryCtaTo: draft.secondaryCtaTo.trim(),
      isActive: draft.isActive !== false,
    };

    if (!normalized.imageUrl) {
      setFormError('Please upload a banner image, choose a preset, or enter an image URL.');
      return;
    }
    if (!isSafeImageUrl(normalized.imageUrl)) {
      setFormError(
        'Image must be a relative path (/images/...), http(s) URL, or uploaded image.'
      );
      return;
    }
    if (!normalized.headlineTop) {
      setFormError('Headline Line 1 is required.');
      return;
    }
    if (!normalized.primaryCtaLabel) {
      setFormError('Primary button label is required.');
      return;
    }
    if (!normalized.primaryCtaTo) {
      setFormError('Primary button link is required.');
      return;
    }
    if (!isSafeRoute(normalized.primaryCtaTo) || !isSafeRoute(normalized.secondaryCtaTo)) {
      setFormError('Links must start with / or https://');
      return;
    }

    const nextBanners = isEditing
      ? allBanners.map((b, idx) =>
          b.id === decodedBannerId ? { ...normalized, displayOrder: idx } : { ...b, displayOrder: idx }
        )
      : [...allBanners, { ...normalized, displayOrder: allBanners.length }].map((b, idx) => ({
          ...b,
          displayOrder: idx,
        }));

    setSaving(true);
    setFormError(null);
    try {
      const res = await apiFetch('/api/admin/banners', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ banners: nextBanners }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !Array.isArray(data?.items)) {
        const msg = data?.error || 'Could not save homepage banner.';
        setFormError(msg);
        showToast({ tone: 'error', title: 'Save failed', description: msg });
        return;
      }

      clearHeroBannersCache();
      showToast({
        tone: 'success',
        title: isEditing ? 'Banner updated' : 'Banner created',
        description: normalized.isActive
          ? 'The banner is now live on the homepage carousel.'
          : 'The banner was saved as hidden.',
      });
      navigate('/admin/banners');
    } catch {
      const msg = 'Network error while saving homepage banner.';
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
        redirectPath={isEditing ? `/admin/banners/${bannerId}/edit` : '/admin/banners/new'}
        description="Please sign in with an administrator account to manage banners."
      />
    );
  }

  const pageTitle = isEditing ? 'Edit Banner' : 'Add Banner';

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
          onSearchProducts={(q) => {
            if (!confirmLeaveIfDirty()) return;
            navigate(
              q.trim() ? `/admin/products?q=${encodeURIComponent(q.trim())}` : '/admin/products'
            );
          }}
          categories={categories}
          brands={brands}
          newEnquiriesCount={topBarMeta.newEnquiriesCount}
          pendingOrdersCount={topBarMeta.pendingOrdersCount}
          recentEnquiries={topBarMeta.recentEnquiries}
          recentOrders={topBarMeta.recentOrders}
          user={{ fullName: user.fullName, email: user.email }}
          onSignOut={() => {
            if (!confirmLeaveIfDirty()) return;
            void signOut().then(() => navigate('/'));
          }}
        />

        <main
          id="admin-main-content"
          className="w-full flex-1 px-4 pt-6 pb-16 sm:px-6"
        >
          <AdminBreadcrumb
            items={[
              { label: 'Admin', to: '/admin' },
              { label: 'Banners', to: '/admin/banners' },
              { label: pageTitle },
            ]}
          />

          <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <h1 className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-[#0B1F33] sm:text-3xl">
                <ImageIcon className="h-6 w-6 text-[#0878D1]" aria-hidden="true" />
                <span>{pageTitle}</span>
              </h1>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                {isEditing
                  ? 'Update the image, headline, links, and visibility for this homepage hero slide.'
                  : 'Create a new slide for the homepage hero carousel. Wide 3:1 banners render without edge cropping.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!confirmLeaveIfDirty()) return;
                navigate('/admin/banners');
              }}
              className="admin-btn-secondary shrink-0 px-3.5 py-2 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Banners</span>
            </button>
          </div>

          {loading ? (
            <div className="admin-card mt-6 p-10">
              <BrandLoader label="Loading banner form..." />
            </div>
          ) : loadError ? (
            <div role="alert" className="admin-card mt-6 p-8 text-center text-sm text-red-700">
              <AlertCircle className="mx-auto h-9 w-9 text-red-500" aria-hidden="true" />
              <p className="mt-3">{loadError}</p>
              <button
                type="button"
                onClick={() => void loadBanners()}
                className="admin-btn-primary mt-4 px-4 py-2 text-xs"
              >
                Retry
              </button>
            </div>
          ) : notFound || !draft ? (
            <div className="admin-card mt-6 p-10 text-center">
              <ImageIcon className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg font-bold text-[#0B1F33]">
                Banner not found
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                This banner may have been deleted or the URL is invalid.
              </p>
              <Link
                to="/admin/banners"
                className="admin-btn-primary mt-5 inline-flex px-4 py-2 text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Banners</span>
              </Link>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-6">
              {atLimit && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>
                    Maximum limit of {MAX_HERO_BANNERS} homepage banners reached. Delete an
                    existing banner before adding a new one.
                  </span>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="admin-card space-y-6 p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <h2 className="font-display text-base font-bold text-[#0B1F33]">
                    Banner Slide Details
                  </h2>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0B1F33]">
                    <input
                      type="checkbox"
                      checked={draft.isActive !== false}
                      onChange={(e) => updateField('isActive', e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#0878D1]"
                    />
                    <span>Visible on Homepage</span>
                  </label>
                </div>

                {/* Live 3:1 Preview */}
                <div>
                  <p className="mb-1.5 text-xs font-bold text-[#0B1F33]">
                    Banner Image Preview (Full Width, No Cropping)
                  </p>
                  <div className="flex aspect-[3/1] w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-[#F5F8FC]">
                    {draft.imageUrl ? (
                      <img
                        src={draft.imageUrl}
                        alt={draft.imageAlt || draft.headlineTop || 'Banner preview'}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-slate-400">
                        Upload an image, choose a preset, or paste an image URL below
                      </span>
                    )}
                  </div>
                </div>

                {/* Image Upload & URL */}
                <div className="grid gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <label htmlFor="bn-img-url" className="block text-xs font-bold text-[#0B1F33]">
                      Banner Image URL <span className="text-[#FF4208]">*</span>
                    </label>
                    <input
                      id="bn-img-url"
                      type="text"
                      value={draft.imageUrl}
                      onChange={(e) => updateField('imageUrl', e.target.value)}
                      placeholder="/images/hero-banner-1.webp or https://..."
                      className="admin-input mt-1.5 w-full px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="flex items-end sm:col-span-4">
                    <label className="admin-btn-secondary w-full cursor-pointer px-3 py-2 text-xs">
                      {uploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{uploading ? 'Processing...' : 'Upload Image'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => void handleFileUpload(e)}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {/* Quick Existing Image Presets */}
                <div>
                  <label htmlFor="bn-preset" className="block text-xs font-bold text-[#0B1F33]">
                    Or Pick an Existing Banner Image
                  </label>
                  <select
                    id="bn-preset"
                    value={
                      PRESET_BANNER_IMAGES.some((p) => p.url === draft.imageUrl)
                        ? draft.imageUrl
                        : ''
                    }
                    onChange={(e) => {
                      if (e.target.value) updateField('imageUrl', e.target.value);
                    }}
                    className="admin-input mt-1.5 w-full px-3 py-2 text-xs"
                  >
                    <option value="">— Choose a built-in banner —</option>
                    {PRESET_BANNER_IMAGES.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Headlines & Copy */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bn-head-top" className="block text-xs font-bold text-[#0B1F33]">
                      Headline Line 1 <span className="text-[#FF4208]">*</span>
                    </label>
                    <input
                      id="bn-head-top"
                      type="text"
                      required
                      maxLength={100}
                      value={draft.headlineTop}
                      onChange={(e) => updateField('headlineTop', e.target.value)}
                      placeholder="e.g. Better Water,"
                      className="admin-input mt-1.5 w-full px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="bn-head-accent"
                      className="block text-xs font-bold text-[#0B1F33]"
                    >
                      Headline Line 2 (Underlined Accent)
                    </label>
                    <input
                      id="bn-head-accent"
                      type="text"
                      maxLength={100}
                      value={draft.headlineAccent}
                      onChange={(e) => updateField('headlineAccent', e.target.value)}
                      placeholder="e.g. Made Simple"
                      className="admin-input mt-1.5 w-full px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bn-desc" className="block text-xs font-bold text-[#0B1F33]">
                    Supporting Text
                  </label>
                  <textarea
                    id="bn-desc"
                    rows={3}
                    maxLength={320}
                    value={draft.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Short description shown under the headline."
                    className="admin-input mt-1.5 w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="bn-alt" className="block text-xs font-bold text-[#0B1F33]">
                    Image Alt Text (SEO &amp; Accessibility)
                  </label>
                  <input
                    id="bn-alt"
                    type="text"
                    maxLength={220}
                    value={draft.imageAlt}
                    onChange={(e) => updateField('imageAlt', e.target.value)}
                    placeholder="Describe the banner image for screen readers and SEO."
                    className="admin-input mt-1.5 w-full px-3 py-2 text-sm"
                  />
                </div>

                {/* CTAs */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bn-cta1-lbl" className="block text-xs font-bold text-[#0B1F33]">
                      Primary Button Label <span className="text-[#FF4208]">*</span>
                    </label>
                    <input
                      id="bn-cta1-lbl"
                      type="text"
                      required
                      maxLength={60}
                      value={draft.primaryCtaLabel}
                      onChange={(e) => updateField('primaryCtaLabel', e.target.value)}
                      className="admin-input mt-1.5 w-full px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="bn-cta1-to" className="block text-xs font-bold text-[#0B1F33]">
                      Primary Button Link <span className="text-[#FF4208]">*</span>
                    </label>
                    <input
                      id="bn-cta1-to"
                      list="auro-banner-routes"
                      type="text"
                      required
                      maxLength={300}
                      value={draft.primaryCtaTo}
                      onChange={(e) => updateField('primaryCtaTo', e.target.value)}
                      placeholder="/products"
                      className="admin-input mt-1.5 w-full px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="bn-cta2-lbl" className="block text-xs font-bold text-[#0B1F33]">
                      Secondary Button Label (Optional)
                    </label>
                    <input
                      id="bn-cta2-lbl"
                      type="text"
                      maxLength={60}
                      value={draft.secondaryCtaLabel}
                      onChange={(e) => updateField('secondaryCtaLabel', e.target.value)}
                      className="admin-input mt-1.5 w-full px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="bn-cta2-to" className="block text-xs font-bold text-[#0B1F33]">
                      Secondary Button Link
                    </label>
                    <input
                      id="bn-cta2-to"
                      list="auro-banner-routes"
                      type="text"
                      maxLength={300}
                      value={draft.secondaryCtaTo}
                      onChange={(e) => updateField('secondaryCtaTo', e.target.value)}
                      placeholder="/enquiry"
                      className="admin-input mt-1.5 w-full px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <datalist id="auro-banner-routes">
                  {QUICK_BANNER_ROUTES.map((r) => (
                    <option key={r.to} value={r.to}>
                      {r.label}
                    </option>
                  ))}
                </datalist>

                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      if (!confirmLeaveIfDirty()) return;
                      navigate('/admin/banners');
                    }}
                    className="admin-btn-secondary px-4 py-2 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploading || atLimit}
                    className="admin-btn-primary px-5 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {saving
                        ? 'Saving...'
                        : isEditing
                          ? 'Save Changes'
                          : 'Create Banner'}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
