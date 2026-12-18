import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, ExternalLink, Layers, Plus, Search, Tag, Trash2, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import type { AdminBrandRow, AdminCategoryRow } from './types';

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
  catForm: CategoryFormDraft | null;
  setCatForm: React.Dispatch<React.SetStateAction<CategoryFormDraft | null>>;
  onSaveCategory: (e: React.FormEvent) => Promise<void>;
  onDeleteCategory: (id: number, name: string) => Promise<void>;
}

export function AdminCategoriesPanel({
  categories,
  catForm,
  setCatForm,
  onSaveCategory,
  onDeleteCategory,
}: AdminCategoriesPanelProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) =>
      `${c.name} ${c.slug} ${c.shortDescription || ''}`.toLowerCase().includes(q)
    );
  }, [categories, search]);

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#172338] focus:border-[#0369A1] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-500">{filtered.length} categories</span>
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#075985]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {catForm && (
        <form
          onSubmit={onSaveCategory}
          className="space-y-4 rounded-2xl border border-[#0369A1]/30 bg-[#F7FAFF] p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#172338]">
              {catForm.id ? `Edit Category: ${catForm.name}` : 'New Category'}
            </h3>
            <button
              type="button"
              onClick={() => setCatForm(null)}
              className="rounded-lg p-1 text-slate-500 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Category Name"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Slug (auto if blank)"
              value={catForm.slug}
              onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Display Order"
              value={catForm.displayOrder}
              onChange={(e) => setCatForm({ ...catForm, displayOrder: Number(e.target.value) })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="Image URL (e.g. /images/cat-domestic.webp)"
            value={catForm.imageUrl}
            onChange={(e) => setCatForm({ ...catForm, imageUrl: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Short description"
            value={catForm.shortDescription}
            onChange={(e) => setCatForm({ ...catForm, shortDescription: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Full description"
            value={catForm.description}
            onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCatForm(null)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
            >
              Save Category
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Products</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-12 text-center">
                    <Layers className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-slate-800">No categories found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-[#F7FAFF]/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={c.imageUrl || '/images/cat-domestic.webp'}
                          alt={c.name}
                          className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#172338]">{c.name}</p>
                          {c.shortDescription && (
                            <p className="line-clamp-1 max-w-md text-xs text-slate-500">
                              {c.shortDescription}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-bold text-[#0369A1]">
                        {c.productCount} products
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/categories/${c.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View</span>
                        </Link>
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
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteCategory(c.id, c.name)}
                          title="Delete category"
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-[#FF4208] hover:text-[#FF4208]"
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
    </div>
  );
}

interface AdminBrandsPanelProps {
  brands: AdminBrandRow[];
  brandForm: BrandFormDraft | null;
  setBrandForm: React.Dispatch<React.SetStateAction<BrandFormDraft | null>>;
  onSaveBrand: (e: React.FormEvent) => Promise<void>;
  onDeleteBrand: (id: number, name: string) => Promise<void>;
}

export function AdminBrandsPanel({
  brands,
  brandForm,
  setBrandForm,
  onSaveBrand,
  onDeleteBrand,
}: AdminBrandsPanelProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter((b) =>
      `${b.name} ${b.slug} ${b.description || ''}`.toLowerCase().includes(q)
    );
  }, [brands, search]);

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brands..."
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#172338] focus:border-[#0369A1] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-500">{filtered.length} brands</span>
          <button
            type="button"
            onClick={() =>
              setBrandForm({ name: '', slug: '', description: '', logoUrl: '', websiteUrl: '' })
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#075985]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Brand</span>
          </button>
        </div>
      </div>

      {brandForm && (
        <form
          onSubmit={onSaveBrand}
          className="space-y-4 rounded-2xl border border-[#0369A1]/30 bg-[#F7FAFF] p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#172338]">
              {brandForm.id ? `Edit Brand: ${brandForm.name}` : 'New Brand'}
            </h3>
            <button
              type="button"
              onClick={() => setBrandForm(null)}
              className="rounded-lg p-1 text-slate-500 hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Brand Name"
              value={brandForm.name}
              onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Slug (auto if blank)"
              value={brandForm.slug}
              onChange={(e) => setBrandForm({ ...brandForm, slug: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Logo URL (e.g. /images/brands/misty.webp)"
              value={brandForm.logoUrl}
              onChange={(e) => setBrandForm({ ...brandForm, logoUrl: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Website URL (optional)"
              value={brandForm.websiteUrl}
              onChange={(e) => setBrandForm({ ...brandForm, websiteUrl: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Brand description"
            value={brandForm.description}
            onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBrandForm(null)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
            >
              Save Brand
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Brand</th>
                <th className="px-4 py-3.5">Products</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-12 text-center">
                    <Tag className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-slate-800">No brands found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id} className="transition-colors hover:bg-[#F7FAFF]/70">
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
                          <p className="font-semibold text-[#172338]">{b.name}</p>
                          {b.description && (
                            <p className="line-clamp-1 max-w-md text-xs text-slate-500">
                              {b.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-bold text-[#0369A1]">
                        {b.productCount} products
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/brands/${b.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View</span>
                        </Link>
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
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteBrand(b.id, b.name)}
                          title="Delete brand"
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-[#FF4208] hover:text-[#FF4208]"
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
    </div>
  );
}
