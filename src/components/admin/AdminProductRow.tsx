import React, { memo } from 'react';
import { Edit3, Eye, Star, Trash2 } from 'lucide-react';
import type { EditorSection } from './types';

export interface AdminProductRowItem {
  id: number;
  name: string;
  slug: string;
  sku: string | null;
  modelNumber: string | null;
  unitPrice: number | null;
  availabilityStatus: string;
  isFeatured: boolean;
  isActive: boolean;
  isSample: boolean;
  category: { id: number; name: string };
  brand: { id: number; name: string };
  primaryImageUrl: string | null;
  variantCount: number;
  specCount: number;
}

interface AdminProductRowProps {
  product: AdminProductRowItem;
  onView: (id: number) => void;
  onEdit: (id: number, section: EditorSection) => void;
  onPrefetch: (id: number) => void;
  onQuickPatch: (id: number, patch: Record<string, unknown>) => void;
  onDelete: (id: number, name: string, hard: boolean) => void;
}

const AVAILABILITY_META: Record<string, { label: string; className: string }> = {
  in_stock: { label: 'In Stock', className: 'bg-[#ECFDF0] text-[#007B16]' },
  made_to_order: { label: 'Made to Order', className: 'bg-[#E0F2FE] text-[#0369A1]' },
  enquire: { label: 'On Enquiry', className: 'bg-amber-50 text-amber-800' },
  out_of_stock: { label: 'Out of Stock', className: 'bg-slate-100 text-slate-600' },
};

export const AdminProductRow = memo(function AdminProductRow({
  product: p,
  onView,
  onEdit,
  onPrefetch,
  onQuickPatch,
  onDelete,
}: AdminProductRowProps) {
  const avail = AVAILABILITY_META[p.availabilityStatus] || {
    label: p.availabilityStatus.replace(/_/g, ' '),
    className: 'bg-slate-100 text-slate-600',
  };

  return (
    <tr
      onMouseEnter={() => onPrefetch(p.id)}
      className="transition-colors hover:bg-[#F7FAFF]/70"
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src={p.primaryImageUrl || '/images/cat-domestic.webp'}
            alt={p.name}
            loading="lazy"
            decoding="async"
            className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-0.5"
          />
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onView(p.id)}
              className="max-w-[260px] truncate text-left font-semibold text-[#172338] hover:text-[#0369A1]"
            >
              {p.name}
            </button>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
              <span>{p.sku ? `SKU: ${p.sku}` : p.slug}</span>
              {p.modelNumber && (
                <>
                  <span>•</span>
                  <span>Model: {p.modelNumber}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-xs text-slate-700">
        <p className="font-semibold text-slate-900">{p.category.name}</p>
        <p className="text-slate-500">{p.brand.name}</p>
      </td>
      <td className="px-4 py-3 text-xs">
        <p className="font-bold text-[#172338]">
          {p.unitPrice != null && p.unitPrice > 0
            ? `₹${p.unitPrice.toLocaleString('en-IN')}`
            : 'On Enquiry'}
        </p>
        <span className={`mt-1 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${avail.className}`}>
          {avail.label}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onQuickPatch(p.id, { isActive: !p.isActive })}
            title="Toggle Active / Archived"
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
              p.isActive ? 'bg-[#ECFDF0] text-[#007B16]' : 'bg-slate-200 text-slate-700'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                p.isActive ? 'bg-[#009B1C]' : 'bg-slate-500'
              }`}
              aria-hidden="true"
            />
            {p.isActive ? 'Active' : 'Archived'}
          </button>
          <button
            type="button"
            onClick={() => onQuickPatch(p.id, { isFeatured: !p.isFeatured })}
            title={p.isFeatured ? 'Remove from Featured' : 'Mark as Featured'}
            aria-label={p.isFeatured ? 'Remove from Featured' : 'Mark as Featured'}
            className={`rounded-full p-1 transition-colors ${
              p.isFeatured ? 'bg-amber-100 text-amber-600' : 'text-slate-300 hover:text-amber-500'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${p.isFeatured ? 'fill-amber-500' : ''}`} />
          </button>
        </div>
      </td>
      <td className="px-4 py-3 text-right">
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onFocus={() => onPrefetch(p.id)}
            onClick={() => onView(p.id)}
            title="View product details"
            aria-label={`View ${p.name}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0369A1] hover:text-[#0369A1]"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View</span>
          </button>
          <button
            type="button"
            onFocus={() => onPrefetch(p.id)}
            onClick={() => onEdit(p.id, 'basic')}
            title="Edit product"
            aria-label={`Edit ${p.name}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0369A1] hover:text-[#0369A1]"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(p.id, p.name, true)}
            title="Delete product"
            aria-label={`Delete ${p.name}`}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 transition-colors hover:border-[#FF4208] hover:text-[#FF4208]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  );
});
