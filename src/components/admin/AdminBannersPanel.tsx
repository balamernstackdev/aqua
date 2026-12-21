import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { clearHeroBannersCache, type HeroBannerSlide } from '@/components/HeroSlider';
import { AdminSummaryCard } from '@/components/admin/AdminUi';
import { useToast } from '@/context/ToastContext';
import { apiFetch } from '@/lib/api';
import { MAX_HERO_BANNERS } from './bannerUtils';

export function AdminBannersPanel() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [savedBanners, setSavedBanners] = useState<HeroBannerSlide[]>([]);
  const [banners, setBanners] = useState<HeroBannerSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const loadBanners = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/api/admin/banners', { cache: 'no-store' });
      const data = await res.json().catch(() => null);
      if (!res.ok || !Array.isArray(data?.items)) {
        setError(data?.error || 'Could not load homepage banners.');
        return;
      }
      setSavedBanners(data.items);
      setBanners(data.items);
    } catch {
      setError('Network error while loading homepage banners.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBanners();
  }, [loadBanners]);

  const isDirty = JSON.stringify(savedBanners) !== JSON.stringify(banners);
  const activeCount = banners.filter((b) => b.isActive !== false).length;

  function confirmLeaveIfDirty(): boolean {
    if (!isDirty) return true;
    return window.confirm(
      'You have unsaved banner order/visibility changes. Leave without saving?'
    );
  }

  function updateBanner(id: string, patch: Partial<HeroBannerSlide>) {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    setFeedback(null);
  }

  function handleNavigateToCreate() {
    if (banners.length >= MAX_HERO_BANNERS) {
      showToast({
        tone: 'error',
        title: 'Banner limit reached',
        description: `You can have up to ${MAX_HERO_BANNERS} homepage banners.`,
      });
      return;
    }
    if (!confirmLeaveIfDirty()) return;
    navigate('/admin/banners/new');
  }

  function handleNavigateToEdit(id: string) {
    if (!confirmLeaveIfDirty()) return;
    navigate(`/admin/banners/${encodeURIComponent(id)}/edit`);
  }

  function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= banners.length) return;
    setBanners((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy.map((item, idx) => ({ ...item, displayOrder: idx }));
    });
    setFeedback(null);
  }

  function handleDelete(id: string) {
    if (banners.length <= 1) {
      showToast({
        tone: 'error',
        title: 'Cannot remove last banner',
        description: 'Keep at least one banner in the homepage slider.',
      });
      return;
    }
    const next = banners
      .filter((b) => b.id !== id)
      .map((item, idx) => ({ ...item, displayOrder: idx }));
    setBanners(next);
    setFeedback(null);
  }

  async function handleSaveAll() {
    if (saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await apiFetch('/api/admin/banners', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          banners: banners.map((b, idx) => ({
            ...b,
            isActive: b.isActive ?? true,
            displayOrder: idx,
          })),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !Array.isArray(data?.items)) {
        const msg = data?.error || 'Could not save homepage banners.';
        setFeedback({ ok: false, text: msg });
        showToast({ tone: 'error', title: 'Save failed', description: msg });
        return;
      }
      setSavedBanners(data.items);
      setBanners(data.items);
      clearHeroBannersCache();
      setFeedback({ ok: true, text: 'Homepage banners saved and published.' });
      showToast({
        tone: 'success',
        title: 'Homepage banners saved',
        description: `${data.items.filter((b: HeroBannerSlide) => b.isActive).length} active slides live on the storefront.`,
      });
    } catch {
      const msg = 'Network error while saving homepage banners.';
      setFeedback({ ok: false, text: msg });
      showToast({ tone: 'error', title: 'Network error', description: msg });
    } finally {
      setSaving(false);
    }
  }

  function handleDiscard() {
    setBanners(savedBanners);
    setFeedback(null);
  }

  if (loading) {
    return (
      <div className="admin-card flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin text-[#0878D1]" aria-hidden="true" />
        <span>Loading homepage banners...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-card p-6 text-center text-sm text-red-700">
        <p>{error}</p>
        <button
          type="button"
          onClick={() => void loadBanners()}
          className="admin-btn-primary mt-3 px-4 py-2 text-xs"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Compact Summary Cards */}
      <section aria-label="Banners summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminSummaryCard
          label="Total Banners"
          value={banners.length}
          icon={ImageIcon}
          accent="blue"
        />
        <AdminSummaryCard
          label="Active"
          value={activeCount}
          icon={Eye}
          accent="teal"
        />
        <AdminSummaryCard
          label="Hidden"
          value={banners.length - activeCount}
          icon={EyeOff}
          accent="amber"
        />
        <AdminSummaryCard
          label="Slots Left"
          value={Math.max(0, MAX_HERO_BANNERS - banners.length)}
          icon={Plus}
          accent="slate"
        />
      </section>

      {/* Header Bar */}
      <div className="admin-card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="font-display text-base font-bold text-[#0B1F33]">
            Homepage Hero Banner Management
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {banners.length} banner{banners.length === 1 ? '' : 's'} total &middot; {activeCount}{' '}
            active on homepage. Click Add Banner or Edit to open the full banner form.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleNavigateToCreate}
            className="admin-btn-primary px-3.5 py-2 text-xs"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Banner</span>
          </button>

          {isDirty && (
            <>
              <button
                type="button"
                onClick={handleDiscard}
                disabled={saving}
                className="admin-btn-secondary px-3.5 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Discard Changes</span>
              </button>

              <button
                type="button"
                onClick={() => void handleSaveAll()}
                disabled={saving}
                className="admin-btn-primary px-4 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{saving ? 'Saving...' : 'Save Order & Status'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {isDirty && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>You have unsaved order, visibility, or delete changes. Click Save Order &amp; Status to publish.</span>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Banner List & Reordering */}
      {banners.length === 0 ? (
        <div className="admin-card p-10 text-center">
          <ImageIcon className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-[#0B1F33]">No banners yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Create your first homepage hero banner slide.
          </p>
          <Link
            to="/admin/banners/new"
            className="admin-btn-primary mt-4 inline-flex px-4 py-2 text-xs"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Banner</span>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {banners.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => handleNavigateToEdit(item.id)}
              className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition-all hover:border-[#0878D1]/60 hover:shadow-sm"
            >
              <div className="flex aspect-[3/1] w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-[#F5F8FC] p-1">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt || item.headlineTop}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ImageIcon className="h-6 w-6 text-slate-400" aria-hidden="true" />
                )}
              </div>

              <div className="mt-3.5 flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-400">#{idx + 1}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.isActive !== false
                          ? 'bg-[#ECFDF5] text-[#047857]'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {item.isActive !== false ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm font-bold text-[#0B1F33]">
                    {item.headlineTop} {item.headlineAccent}
                  </p>
                  {item.description && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                      {item.description}
                    </p>
                  )}
                  <p className="mt-1 truncate text-[11px] text-slate-400">
                    {item.primaryCtaLabel} &rarr; {item.primaryCtaTo}
                  </p>
                </div>
              </div>

              <div
                className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => handleNavigateToEdit(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1F33] transition-colors hover:border-[#0878D1] hover:text-[#0878D1]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label="Move banner up"
                    title="Move earlier"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#0878D1] hover:text-[#0878D1] disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === banners.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label="Move banner down"
                    title="Move later"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#0878D1] hover:text-[#0878D1] disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateBanner(item.id, { isActive: !(item.isActive !== false) })
                    }
                    aria-label={item.isActive !== false ? 'Hide banner' : 'Show banner'}
                    title={item.isActive !== false ? 'Hide banner' : 'Show banner'}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-[#0878D1] hover:text-[#0878D1]"
                  >
                    {item.isActive !== false ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label="Delete banner"
                    title="Delete banner"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
