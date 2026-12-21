import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Boxes,
  Edit3,
  ExternalLink,
  Eye,
  Globe,
  Image as ImageIcon,
  Layers,
  Package,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { AdminPagination, AdminSummaryCard, AdminTableLoadingRow } from './AdminUi';
import type { AdminBrandRow, AdminCategoryRow } from './types';

const TAXONOMY_PAGE_SIZE = 15;

export interface CategoryFormDraft {
  id?: number;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
}

export interface BrandFormDraft {
  id?: number;
  name: string;
  slug: string;
  description: string;
  logoUrl: string;
  websiteUrl: string;
}

interface AdminCategoriesPanelProps {
  categories: AdminCategoryRow[];
  loading?: boolean;
  catForm: CategoryFormDraft | null;
  setCatForm: React.Dispatch<React.SetStateAction<CategoryFormDraft | null>>;
  onSaveCategory: (e: React.FormEvent) => Promise<void>;
  onDeleteCategory: (id: number, name: string) => Promise<void>;
}

export function AdminCategoriesPanel({
  categories,
  loading = false,
  catForm,
  setCatForm,
  onSaveCategory,
  onDeleteCategory,
}: AdminCategoriesPanelProps) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewedCategory, setViewedCategory] = useState<AdminCategoryRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) =>
      `${c.name} ${c.slug} ${c.shortDescription || ''}`.toLowerCase().includes(q)
    );
  }, [categories, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / TAXONOMY_PAGE_SIZE));
  useEffect(() => {
    setPage(1);
  }, [search]);
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedCategories = useMemo(() => {
    const start = (page - 1) * TAXONOMY_PAGE_SIZE;
    return filtered.slice(start, start + TAXONOMY_PAGE_SIZE);
  }, [filtered, page]);

  const withProducts = categories.filter((c) => (c.productCount ?? 0) > 0).length;
  const emptyCount = categories.length - withProducts;
  const linkedProducts = categories.reduce((sum, c) => sum + (c.productCount ?? 0), 0);

  const catStatsLoading = loading && categories.length === 0;

  return (
    <div className="mt-5 space-y-5">
      <section aria-label="Categories summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminSummaryCard
          label="Total Categories"
          value={categories.length}
          loading={catStatsLoading}
          icon={Layers}
          accent="blue"
        />
        <AdminSummaryCard
          label="With Products"
          value={withProducts}
          loading={catStatsLoading}
          icon={Package}
          accent="teal"
        />
        <AdminSummaryCard
          label="Empty"
          value={emptyCount}
          loading={catStatsLoading}
          icon={AlertTriangle}
          accent="amber"
        />
        <AdminSummaryCard
          label="Linked Products"
          value={linkedProducts}
          loading={catStatsLoading}
          icon={Boxes}
          accent="slate"
        />
      </section>

      <div className="admin-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search categories"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="admin-input w-full py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-500">
            {catStatsLoading ? 'Loading...' : `${filtered.length} categories`}
          </span>
          <button
            type="button"
            onClick={() =>
              setCatForm({
                name: '',
                slug: '',
                shortDescription: '',
                description: '',
                imageUrl: '/images/cat-domestic.webp',
                displayOrder: categories.length + 1,
              })
            }
            className="admin-btn-primary min-h-[38px] px-4 py-2 text-xs sm:text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {catForm && (
        <form
          onSubmit={onSaveCategory}
          className="admin-card space-y-4 border-[#0878D1]/30 bg-[#F5F8FC] p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0B1F33]">
              {catForm.id ? `Edit Category: ${catForm.name}` : 'New Category'}
            </h3>
            <button
              type="button"
              onClick={() => setCatForm(null)}
              aria-label="Close category form"
              className="rounded-lg p-1 text-slate-500 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              aria-label="Category Name"
              placeholder="Category Name"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="admin-input px-3 py-2 text-sm"
            />
            <input
              type="text"
              aria-label="Category Slug"
              placeholder="Slug (auto if blank)"
              value={catForm.slug}
              onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
              className="admin-input px-3 py-2 text-sm"
            />
            <input
              type="number"
              aria-label="Display Order"
              placeholder="Display Order"
              value={catForm.displayOrder}
              onChange={(e) => setCatForm({ ...catForm, displayOrder: Number(e.target.value) })}
              className="admin-input px-3 py-2 text-sm"
            />
          </div>
          <input
            type="text"
            aria-label="Image URL"
            placeholder="Image URL (e.g. /images/cat-domestic.webp)"
            value={catForm.imageUrl}
            onChange={(e) => setCatForm({ ...catForm, imageUrl: e.target.value })}
            className="admin-input w-full px-3 py-2 text-sm"
          />
          <input
            type="text"
            aria-label="Short description"
            placeholder="Short description"
            value={catForm.shortDescription}
            onChange={(e) => setCatForm({ ...catForm, shortDescription: e.target.value })}
            className="admin-input w-full px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            aria-label="Full description"
            placeholder="Full description"
            value={catForm.description}
            onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
            className="admin-input w-full px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCatForm(null)}
              className="admin-btn-secondary px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="admin-btn-primary px-4 py-2 text-xs">
              Save Category
            </button>
          </div>
        </form>
      )}

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3.5">Category</th>
                <th scope="col" className="px-4 py-3.5">Products</th>
                <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {catStatsLoading ? (
                <AdminTableLoadingRow colSpan={3} label="Loading categories..." />
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-12 text-center">
                    <Layers className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-[#0B1F33]">No categories found</p>
                  </td>
                </tr>
              ) : (
                paginatedCategories.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-[#F5F8FC]/80">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={c.imageUrl || '/images/cat-domestic.webp'}
                          alt={c.name}
                          className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setViewedCategory(c)}
                            className="text-left font-semibold text-[#0B1F33] hover:text-[#0878D1] hover:underline"
                          >
                            {c.name}
                          </button>
                          {c.shortDescription && (
                            <p className="line-clamp-1 max-w-md text-xs text-slate-500">
                              {c.shortDescription}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-[#EBF5FF] px-2.5 py-0.5 text-xs font-bold text-[#0878D1]">
                        {c.productCount} {c.productCount === 1 ? 'product' : 'products'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewedCategory(c)}
                          className="admin-btn-secondary min-h-[34px] px-2.5 py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCatForm({
                              id: c.id,
                              name: c.name,
                              slug: c.slug,
                              shortDescription: c.shortDescription || '',
                              description: c.description || '',
                              imageUrl: c.imageUrl || '',
                              displayOrder: c.displayOrder,
                            })
                          }
                          className="admin-btn-secondary min-h-[34px] px-2.5 py-1.5 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteCategory(c.id, c.name)}
                          title="Delete category"
                          aria-label={`Delete ${c.name}`}
                          className="inline-flex min-h-[34px] items-center justify-center rounded-xl border border-slate-200 bg-white px-2 text-slate-400 transition-colors hover:border-[#DC2626] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminPagination
        page={page}
        totalPages={totalPages}
        total={filtered.length}
        itemLabel="categories"
        onPageChange={setPage}
      />

      {/* Category Details Modal */}
      {viewedCategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Category details for ${viewedCategory.name}`}
          onClick={() => setViewedCategory(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-3">
                <img
                  src={viewedCategory.imageUrl || '/images/cat-domestic.webp'}
                  alt={viewedCategory.name}
                  className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0878D1]">
                    Category Details
                  </p>
                  <h3 className="text-lg font-bold text-[#0B1F33]">{viewedCategory.name}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewedCategory(null)}
                aria-label="Close category details"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-xs">
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-3">
                  <dt className="text-slate-500">Slug</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-[#0B1F33]">
                    {viewedCategory.slug}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <dt className="text-slate-500">Products / Order</dt>
                  <dd className="mt-0.5 font-semibold text-[#0B1F33]">
                    {viewedCategory.productCount}{' '}
                    {viewedCategory.productCount === 1 ? 'product' : 'products'} • Order #
                    {viewedCategory.displayOrder}
                  </dd>
                </div>
              </dl>

              {viewedCategory.shortDescription && (
                <div className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-3.5">
                  <p className="font-bold uppercase tracking-wider text-slate-500">
                    Short Description
                  </p>
                  <p className="mt-1 text-sm text-[#0B1F33]">{viewedCategory.shortDescription}</p>
                </div>
              )}

              {viewedCategory.description && (
                <div className="rounded-xl border border-slate-200 p-3.5">
                  <p className="font-bold uppercase tracking-wider text-slate-500">
                    Full Description
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm text-slate-700">
                    {viewedCategory.description}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-[#F8FAFC] px-6 py-4">
              <Link
                to={`/categories/${viewedCategory.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="admin-btn-secondary px-3.5 py-2 text-xs text-[#0878D1]"
              >
                <span>Open Storefront Page</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const c = viewedCategory;
                    setViewedCategory(null);
                    setCatForm({
                      id: c.id,
                      name: c.name,
                      slug: c.slug,
                      shortDescription: c.shortDescription || '',
                      description: c.description || '',
                      imageUrl: c.imageUrl || '',
                      displayOrder: c.displayOrder,
                    });
                  }}
                  className="admin-btn-primary px-4 py-2 text-xs"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit Category</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewedCategory(null)}
                  className="admin-btn-secondary px-4 py-2 text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface AdminBrandsPanelProps {
  brands: AdminBrandRow[];
  loading?: boolean;
  brandForm: BrandFormDraft | null;
  setBrandForm: React.Dispatch<React.SetStateAction<BrandFormDraft | null>>;
  onSaveBrand: (e: React.FormEvent) => Promise<void>;
  onDeleteBrand: (id: number, name: string) => Promise<void>;
}

export function AdminBrandsPanel({
  brands,
  loading = false,
  brandForm,
  setBrandForm,
  onSaveBrand,
  onDeleteBrand,
}: AdminBrandsPanelProps) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [viewedBrand, setViewedBrand] = useState<AdminBrandRow | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter((b) =>
      `${b.name} ${b.slug} ${b.description || ''}`.toLowerCase().includes(q)
    );
  }, [brands, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / TAXONOMY_PAGE_SIZE));
  useEffect(() => {
    setPage(1);
  }, [search]);
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginatedBrands = useMemo(() => {
    const start = (page - 1) * TAXONOMY_PAGE_SIZE;
    return filtered.slice(start, start + TAXONOMY_PAGE_SIZE);
  }, [filtered, page]);

  const withProducts = brands.filter((b) => (b.productCount ?? 0) > 0).length;
  const emptyCount = brands.length - withProducts;
  const withLogo = brands.filter((b) => Boolean(b.logoUrl)).length;

  const brandStatsLoading = loading && brands.length === 0;

  return (
    <div className="mt-5 space-y-5">
      <section aria-label="Brands summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminSummaryCard
          label="Total Brands"
          value={brands.length}
          loading={brandStatsLoading}
          icon={Tag}
          accent="blue"
        />
        <AdminSummaryCard
          label="With Products"
          value={withProducts}
          loading={brandStatsLoading}
          icon={Package}
          accent="teal"
        />
        <AdminSummaryCard
          label="Empty"
          value={emptyCount}
          loading={brandStatsLoading}
          icon={AlertTriangle}
          accent="amber"
        />
        <AdminSummaryCard
          label="With Logo"
          value={withLogo}
          loading={brandStatsLoading}
          icon={ImageIcon}
          accent="slate"
        />
      </section>

      <div className="admin-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search brands"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brands..."
            className="admin-input w-full py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-500">
            {brandStatsLoading ? 'Loading...' : `${filtered.length} brands`}
          </span>
          <button
            type="button"
            onClick={() =>
              setBrandForm({ name: '', slug: '', description: '', logoUrl: '', websiteUrl: '' })
            }
            className="admin-btn-primary min-h-[38px] px-4 py-2 text-xs sm:text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Brand</span>
          </button>
        </div>
      </div>

      {brandForm && (
        <form
          onSubmit={onSaveBrand}
          className="admin-card space-y-4 border-[#0878D1]/30 bg-[#F5F8FC] p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0B1F33]">
              {brandForm.id ? `Edit Brand: ${brandForm.name}` : 'New Brand'}
            </h3>
            <button
              type="button"
              onClick={() => setBrandForm(null)}
              aria-label="Close brand form"
              className="rounded-lg p-1 text-slate-500 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              aria-label="Brand Name"
              placeholder="Brand Name"
              value={brandForm.name}
              onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
              className="admin-input px-3 py-2 text-sm"
            />
            <input
              type="text"
              aria-label="Brand Slug"
              placeholder="Slug (auto if blank)"
              value={brandForm.slug}
              onChange={(e) => setBrandForm({ ...brandForm, slug: e.target.value })}
              className="admin-input px-3 py-2 text-sm"
            />
            <input
              type="text"
              aria-label="Logo URL"
              placeholder="Logo URL (e.g. /images/brands/misty.webp)"
              value={brandForm.logoUrl}
              onChange={(e) => setBrandForm({ ...brandForm, logoUrl: e.target.value })}
              className="admin-input px-3 py-2 text-sm"
            />
            <input
              type="text"
              aria-label="Website URL"
              placeholder="Website URL (optional)"
              value={brandForm.websiteUrl}
              onChange={(e) => setBrandForm({ ...brandForm, websiteUrl: e.target.value })}
              className="admin-input px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={2}
            aria-label="Brand description"
            placeholder="Brand description"
            value={brandForm.description}
            onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })}
            className="admin-input w-full px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBrandForm(null)}
              className="admin-btn-secondary px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="admin-btn-primary px-4 py-2 text-xs">
              Save Brand
            </button>
          </div>
        </form>
      )}

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3.5">Brand</th>
                <th scope="col" className="px-4 py-3.5">Products</th>
                <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {brandStatsLoading ? (
                <AdminTableLoadingRow colSpan={3} label="Loading brands..." />
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-12 text-center">
                    <Tag className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-[#0B1F33]">No brands found</p>
                  </td>
                </tr>
              ) : (
                paginatedBrands.map((b) => (
                  <tr key={b.id} className="transition-colors hover:bg-[#F5F8FC]/80">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <BrandLogo
                          slug={b.slug}
                          name={b.name}
                          logoUrl={b.logoUrl}
                          logoAlt={b.logoAlt || b.name}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setViewedBrand(b)}
                            className="text-left font-semibold text-[#0B1F33] hover:text-[#0878D1] hover:underline"
                          >
                            {b.name}
                          </button>
                          {b.description && (
                            <p className="line-clamp-1 max-w-md text-xs text-slate-500">
                              {b.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-[#EBF5FF] px-2.5 py-0.5 text-xs font-bold text-[#0878D1]">
                        {b.productCount} {b.productCount === 1 ? 'product' : 'products'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewedBrand(b)}
                          className="admin-btn-secondary min-h-[34px] px-2.5 py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setBrandForm({
                              id: b.id,
                              name: b.name,
                              slug: b.slug,
                              description: b.description || '',
                              logoUrl: b.logoUrl || '',
                              websiteUrl: b.websiteUrl || '',
                            })
                          }
                          className="admin-btn-secondary min-h-[34px] px-2.5 py-1.5 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteBrand(b.id, b.name)}
                          title="Delete brand"
                          aria-label={`Delete ${b.name}`}
                          className="inline-flex min-h-[34px] items-center justify-center rounded-xl border border-slate-200 bg-white px-2 text-slate-400 transition-colors hover:border-[#DC2626] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminPagination
        page={page}
        totalPages={totalPages}
        total={filtered.length}
        itemLabel="brands"
        onPageChange={setPage}
      />

      {/* Brand Details Modal */}
      {viewedBrand && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Brand details for ${viewedBrand.name}`}
          onClick={() => setViewedBrand(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-3">
                <BrandLogo
                  slug={viewedBrand.slug}
                  name={viewedBrand.name}
                  logoUrl={viewedBrand.logoUrl}
                  logoAlt={viewedBrand.logoAlt || viewedBrand.name}
                  size="sm"
                />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0878D1]">
                    Brand Details
                  </p>
                  <h3 className="text-lg font-bold text-[#0B1F33]">{viewedBrand.name}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewedBrand(null)}
                aria-label="Close brand details"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-xs">
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-3">
                  <dt className="text-slate-500">Slug</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-[#0B1F33]">
                    {viewedBrand.slug}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <dt className="text-slate-500">Catalogue Products</dt>
                  <dd className="mt-0.5 font-semibold text-[#0B1F33]">
                    {viewedBrand.productCount}{' '}
                    {viewedBrand.productCount === 1 ? 'product' : 'products'}
                  </dd>
                </div>
              </dl>

              {viewedBrand.websiteUrl && (
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-slate-500">Website</p>
                  <a
                    href={viewedBrand.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#0878D1] hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{viewedBrand.websiteUrl}</span>
                  </a>
                </div>
              )}

              {viewedBrand.description && (
                <div className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-3.5">
                  <p className="font-bold uppercase tracking-wider text-slate-500">
                    Description
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm text-slate-700">
                    {viewedBrand.description}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-[#F8FAFC] px-6 py-4">
              <Link
                to={`/brands/${viewedBrand.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="admin-btn-secondary px-3.5 py-2 text-xs text-[#0878D1]"
              >
                <span>Open Storefront Page</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const b = viewedBrand;
                    setViewedBrand(null);
                    setBrandForm({
                      id: b.id,
                      name: b.name,
                      slug: b.slug,
                      description: b.description || '',
                      logoUrl: b.logoUrl || '',
                      websiteUrl: b.websiteUrl || '',
                    });
                  }}
                  className="admin-btn-primary px-4 py-2 text-xs"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit Brand</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewedBrand(null)}
                  className="admin-btn-secondary px-4 py-2 text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
