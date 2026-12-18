import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Boxes,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ExternalLink,
  Eye,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminVariantRow } from './types';

interface ProductSelectOption {
  id: number;
  name: string;
}

export interface VariantSavePayload {
  id?: number;
  productId: number;
  sku: string | null;
  variantName: string | null;
  attributes: Record<string, string>;
  unitPrice: number | null;
  availabilityStatus: 'in_stock' | 'made_to_order' | 'enquire' | 'out_of_stock';
  stockQuantity: number | null;
  isDefault: boolean;
  isActive: boolean;
  displayOrder: number;
}

interface AdminVariantsPanelProps {
  variants: AdminVariantRow[];
  loading: boolean;
  search: string;
  onSearchChange: (q: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  productFilter: number;
  onProductFilterChange: (productId: number) => void;
  productOptions: ProductSelectOption[];
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
  onToggleActive: (variant: AdminVariantRow) => Promise<void>;
  onSaveVariant: (payload: VariantSavePayload) => Promise<boolean>;
  onDeleteVariant: (variant: AdminVariantRow) => Promise<void>;
  onOpenProductEditor: (productId: number) => void;
}

interface VariantModalForm {
  id?: number;
  productId: number;
  productName?: string;
  sku: string;
  variantName: string;
  unitPrice: string;
  availabilityStatus: 'in_stock' | 'made_to_order' | 'enquire' | 'out_of_stock';
  stockQuantity: string;
  isDefault: boolean;
  isActive: boolean;
  displayOrder: number;
  attrRows: Array<{ key: string; value: string }>;
}

export function AdminVariantsPanel({
  variants,
  loading,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  productFilter,
  onProductFilterChange,
  productOptions,
  page,
  totalPages,
  total,
  onPageChange,
  onToggleActive,
  onSaveVariant,
  onDeleteVariant,
  onOpenProductEditor,
}: AdminVariantsPanelProps) {
  const [selectedVariant, setSelectedVariant] = useState<AdminVariantRow | null>(null);
  const [modalForm, setModalForm] = useState<VariantModalForm | null>(null);
  const [saving, setSaving] = useState(false);

  function openCreateModal() {
    setModalForm({
      productId: productFilter > 0 ? productFilter : productOptions[0]?.id || 0,
      sku: '',
      variantName: '',
      unitPrice: '',
      availabilityStatus: 'in_stock',
      stockQuantity: '',
      isDefault: false,
      isActive: true,
      displayOrder: 0,
      attrRows: [{ key: 'Variant', value: '' }],
    });
  }

  function openEditModal(v: AdminVariantRow) {
    const entries = Object.entries(v.attributes || {}).map(([key, value]) => ({ key, value }));
    setModalForm({
      id: v.id,
      productId: v.productId,
      productName: v.productName,
      sku: v.sku || '',
      variantName: v.variantName || '',
      unitPrice: v.unitPrice != null ? String(v.unitPrice) : '',
      availabilityStatus:
        (v.availabilityStatus as VariantModalForm['availabilityStatus']) || 'in_stock',
      stockQuantity: v.stockQuantity != null ? String(v.stockQuantity) : '',
      isDefault: v.isDefault,
      isActive: v.isActive,
      displayOrder: v.displayOrder ?? 0,
      attrRows: entries.length > 0 ? entries : [{ key: 'Variant', value: '' }],
    });
  }

  async function handleModalSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!modalForm || !modalForm.productId) return;
    setSaving(true);
    try {
      const attributes: Record<string, string> = {};
      for (const row of modalForm.attrRows) {
        if (row.key.trim() && row.value.trim()) {
          attributes[row.key.trim()] = row.value.trim();
        }
      }
      const ok = await onSaveVariant({
        id: modalForm.id,
        productId: modalForm.productId,
        sku: modalForm.sku.trim() || null,
        variantName: modalForm.variantName.trim() || null,
        attributes,
        unitPrice: modalForm.unitPrice.trim() !== '' ? Number(modalForm.unitPrice) : null,
        availabilityStatus: modalForm.availabilityStatus,
        stockQuantity: modalForm.stockQuantity.trim() !== '' ? Number(modalForm.stockQuantity) : null,
        isDefault: modalForm.isDefault,
        isActive: modalForm.isActive,
        displayOrder: modalForm.displayOrder,
      });
      if (ok) {
        setModalForm(null);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-6 space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search variant name, SKU, attributes, or product..."
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#172338] focus:border-[#0369A1] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={productFilter}
            onChange={(e) => onProductFilterChange(Number(e.target.value))}
            aria-label="Filter variants by product"
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-slate-700 focus:border-[#0369A1] focus:bg-white focus:outline-none sm:w-64"
          >
            <option value={0}>All Products</option>
            {productOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#075985]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Variant</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'All Variants'],
                ['active', 'Active'],
                ['inactive', 'Archived'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => onStatusFilterChange(val)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  statusFilter === val
                    ? 'bg-[#0369A1] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <span className="text-xs font-semibold text-slate-500">
            {total} {total === 1 ? 'variant' : 'variants'}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-[#F8FAFC] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Variant / Attributes</th>
                <th className="px-4 py-3.5">SKU</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Availability / Stock</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-500">
                    Loading variants...
                  </td>
                </tr>
              ) : variants.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <Boxes className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-slate-800">No matching variants found</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try clearing filters or click &ldquo;Add Variant&rdquo; to create one.
                    </p>
                  </td>
                </tr>
              ) : (
                variants.map((v) => {
                  const attrEntries = Object.entries(v.attributes || {});
                  return (
                    <tr key={v.id} className="transition-colors hover:bg-[#F7FAFF]/70">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onOpenProductEditor(v.productId)}
                          className="text-left font-semibold text-[#0369A1] hover:underline"
                        >
                          {v.productName}
                        </button>
                        <p className="text-xs text-slate-500">
                          {v.categoryName} • {v.brandName}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-slate-900">
                            {v.variantName ||
                              (attrEntries.length > 0
                                ? attrEntries.map(([k, val]) => `${k}: ${val}`).join(' / ')
                                : 'Standard Variant')}
                          </span>
                          {v.isDefault && (
                            <span className="rounded bg-[#E0F2FE] px-1.5 py-0.5 text-[10px] font-bold text-[#0369A1]">
                              Default
                            </span>
                          )}
                        </div>
                        {attrEntries.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {attrEntries.map(([k, val]) => (
                              <span
                                key={k}
                                className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] text-slate-600"
                              >
                                {k}: <strong className="text-slate-800">{val}</strong>
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {v.sku || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-[#172338]">
                        {v.unitPrice != null && v.unitPrice > 0
                          ? `₹${v.unitPrice.toLocaleString('en-IN')}`
                          : 'On Enquiry'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        <span className="capitalize">{v.availabilityStatus.replace(/_/g, ' ')}</span>
                        {v.stockQuantity != null && (
                          <p className="text-[11px] text-slate-500">Stock: {v.stockQuantity}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => void onToggleActive(v)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            v.isActive
                              ? 'bg-[#ECFDF0] text-[#007B16]'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              v.isActive ? 'bg-[#009B1C]' : 'bg-slate-500'
                            }`}
                            aria-hidden="true"
                          />
                          {v.isActive ? 'Active' : 'Archived'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedVariant(v)}
                            title="View variant details"
                            aria-label={`View variant ${v.variantName || v.sku || v.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(v)}
                            title="Edit variant"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0369A1] hover:text-[#0369A1]"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteVariant(v)}
                            title="Delete variant"
                            className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-[#FF4208] hover:text-[#FF4208]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} total)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-40"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* VIEW VARIANT MODAL */}
      {selectedVariant && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Variant details for ${selectedVariant.productName}`}
          onClick={() => setSelectedVariant(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-6 py-4">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0369A1]">
                  Variant Details
                </p>
                <h2 className="mt-0.5 truncate font-display text-lg font-bold text-slate-950">
                  {selectedVariant.productName}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedVariant.categoryName} • {selectedVariant.brandName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVariant(null)}
                aria-label="Close variant details"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">
                    {selectedVariant.variantName || 'Standard Variant'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {selectedVariant.isDefault && (
                      <span className="rounded bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-bold text-[#0369A1]">
                        Default
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        selectedVariant.isActive
                          ? 'bg-[#ECFDF0] text-[#007B16]'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {selectedVariant.isActive ? 'Active' : 'Archived'}
                    </span>
                  </div>
                </div>

                {Object.keys(selectedVariant.attributes || {}).length > 0 && (
                  <dl className="mt-3 grid gap-2 border-t border-slate-200/80 pt-3 sm:grid-cols-2">
                    {Object.entries(selectedVariant.attributes).map(([k, val]) => (
                      <div key={k} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                        <dt className="font-semibold uppercase tracking-wider text-slate-500">{k}</dt>
                        <dd className="mt-0.5 font-semibold text-slate-900">{val}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200 p-3">
                  <dt className="text-slate-500">SKU</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                    {selectedVariant.sku || '—'}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <dt className="text-slate-500">Unit Price</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {selectedVariant.unitPrice != null && selectedVariant.unitPrice > 0
                      ? `₹${selectedVariant.unitPrice.toLocaleString('en-IN')}`
                      : 'On Enquiry'}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <dt className="text-slate-500">Availability</dt>
                  <dd className="mt-0.5 font-semibold capitalize text-slate-900">
                    {selectedVariant.availabilityStatus.replace(/_/g, ' ')}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <dt className="text-slate-500">Stock Quantity</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {selectedVariant.stockQuantity != null ? selectedVariant.stockQuantity : 'Not set'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4">
              <Link
                to={`/products/${selectedVariant.productSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0369A1] hover:border-[#0369A1]"
              >
                <span>Open Product Page</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const current = selectedVariant;
                    setSelectedVariant(null);
                    openEditModal(current);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985]"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit Variant</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedVariant(null)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT VARIANT MODAL */}
      {modalForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modalForm.id ? 'Edit Variant' : 'Add Variant'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
        >
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950">
                  {modalForm.id ? 'Edit Variant' : 'Add New Variant'}
                </h2>
                {modalForm.productName && (
                  <p className="text-xs text-slate-500">{modalForm.productName}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setModalForm(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="flex-1 space-y-4 overflow-y-auto p-6 text-xs">
              {!modalForm.id && (
                <div>
                  <label className="block font-semibold text-slate-700">Product *</label>
                  <select
                    required
                    value={modalForm.productId}
                    onChange={(e) =>
                      setModalForm({ ...modalForm, productId: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value={0} disabled>
                      Select a product...
                    </option>
                    {productOptions.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-semibold text-slate-700">Display Label</label>
                  <input
                    type="text"
                    placeholder="e.g. PUMP: BRIZO / MEMBRANE: CSM"
                    value={modalForm.variantName}
                    onChange={(e) =>
                      setModalForm({ ...modalForm, variantName: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Variant SKU</label>
                  <input
                    type="text"
                    placeholder="e.g. 1710BRCM"
                    value={modalForm.sku}
                    onChange={(e) => setModalForm({ ...modalForm, sku: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Unit Price (INR)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Leave blank for On Enquiry"
                    value={modalForm.unitPrice}
                    onChange={(e) => setModalForm({ ...modalForm, unitPrice: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Availability</label>
                  <select
                    value={modalForm.availabilityStatus}
                    onChange={(e) =>
                      setModalForm({
                        ...modalForm,
                        availabilityStatus: e.target.value as VariantModalForm['availabilityStatus'],
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="made_to_order">Made to Order</option>
                    <option value="enquire">On Enquiry</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Optional"
                    value={modalForm.stockQuantity}
                    onChange={(e) =>
                      setModalForm({ ...modalForm, stockQuantity: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700">Display Order</label>
                  <input
                    type="number"
                    min="0"
                    value={modalForm.displayOrder}
                    onChange={(e) =>
                      setModalForm({ ...modalForm, displayOrder: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold uppercase tracking-wider text-slate-600">
                    Attributes (Key / Value)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setModalForm({
                        ...modalForm,
                        attrRows: [...modalForm.attrRows, { key: '', value: '' }],
                      })
                    }
                    className="font-semibold text-[#0369A1] hover:underline"
                  >
                    + Add Attribute
                  </button>
                </div>
                {modalForm.attrRows.map((ar, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Key (e.g. PUMP)"
                      value={ar.key}
                      onChange={(e) => {
                        const next = [...modalForm.attrRows];
                        next[idx] = { ...ar, key: e.target.value };
                        setModalForm({ ...modalForm, attrRows: next });
                      }}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                    />
                    <input
                      type="text"
                      placeholder="Value (e.g. BRIZO - 75 GPD)"
                      value={ar.value}
                      onChange={(e) => {
                        const next = [...modalForm.attrRows];
                        next[idx] = { ...ar, value: e.target.value };
                        setModalForm({ ...modalForm, attrRows: next });
                      }}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setModalForm({
                          ...modalForm,
                          attrRows: modalForm.attrRows.filter((_, i) => i !== idx),
                        })
                      }
                      className="px-2 text-slate-400 hover:text-[#FF4208]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-sm font-semibold text-slate-800">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={modalForm.isDefault}
                    onChange={(e) => setModalForm({ ...modalForm, isDefault: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-[#0369A1]"
                  />
                  Default Variant
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={modalForm.isActive}
                    onChange={(e) => setModalForm({ ...modalForm, isActive: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-[#0369A1]"
                  />
                  Active
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalForm(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075985] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : modalForm.id ? 'Save Changes' : 'Create Variant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
