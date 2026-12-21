import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, Star, Trash2 } from 'lucide-react';
import { AdminStatusBadge, getAvailabilityStatusBadge } from './AdminUi';
import type { EditorSection } from './types';

export interface AdminProductRowItem {
  id: number;
  productCode?: string | null;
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
  onEdit: (id: number, section: EditorSection) => void;
  onPrefetch: (id: number) => void;
  onDelete: (id: number, name: string, hard: boolean) => void;
}

export const AdminProductRow = memo(function AdminProductRow({
  product: p,
  onEdit,
  onPrefetch,
  onDelete,
}: AdminProductRowProps) {
  const avail = getAvailabilityStatusBadge(p.availabilityStatus);

  return (
    <tr
      onMouseEnter={() => onPrefetch(p.id)}
      className="transition-colors hover:bg-[#F5F8FC]/80"
    >
      <td className="whitespace-nowrap px-4 py-3.5">
        <span className="inline-flex items-center rounded-md bg-[#EBF5FF] px-2 py-0.5 font-mono text-xs font-bold text-[#0878D1] ring-1 ring-[#0878D1]/15">
          {p.productCode || `PRO-${String(p.id).padStart(2, '0')}`}
        </span>
      </td>
      <td className="px-4 py-3.5">
        <div className="flex items-center gap-3">
          <img
            src={p.primaryImageUrl || '/images/cat-domestic.webp'}
            alt={p.name}
            loading="lazy"
            decoding="async"
            className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-0.5"
          />
          <div className="min-w-0">
            <Link
              to={`/admin/products/${p.id}`}
              onFocus={() => onPrefetch(p.id)}
              className="block max-w-[260px] truncate text-left font-semibold text-[#0B1F33] hover:text-[#0878D1] hover:underline"
            >
              {p.name}
            </Link>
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
      <td className="px-4 py-3.5 text-xs text-slate-700">
        <p className="font-semibold text-[#0B1F33]">{p.category.name}</p>
        <p className="text-slate-500">{p.brand.name}</p>
      </td>
      <td className="px-4 py-3.5 text-xs">
        <p className="font-bold text-[#0B1F33]">
          {p.unitPrice != null && p.unitPrice > 0
            ? `₹${p.unitPrice.toLocaleString('en-IN')}`
            : 'On Enquiry'}
        </p>
        <div className="mt-1">
          <AdminStatusBadge label={avail.label} tone={avail.tone} />
        </div>
      </td>
      <td className="px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <AdminStatusBadge
            label={p.isActive ? 'Active' : 'Archived'}
            tone={p.isActive ? 'green' : 'slate'}
            showDot
          />
          {p.isFeatured && (
            <span
              title="Featured product"
              className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-semibold text-[#B45309]"
            >
              <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
              <span>Featured</span>
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-3.5 text-right">
        <div className="inline-flex items-center justify-end gap-1.5">
          <Link
            to={`/admin/products/${p.id}`}
            onFocus={() => onPrefetch(p.id)}
            title="View product details"
            aria-label={`View ${p.name}`}
            className="admin-btn-secondary min-h-[34px] px-2.5 py-1.5 text-xs"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View</span>
          </Link>
          <button
            type="button"
            onFocus={() => onPrefetch(p.id)}
            onClick={() => onEdit(p.id, 'basic')}
            title="Edit product"
            aria-label={`Edit ${p.name}`}
            className="admin-btn-secondary min-h-[34px] px-2.5 py-1.5 text-xs"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(p.id, p.name, true)}
            title="Delete product"
            aria-label={`Delete ${p.name}`}
            className="inline-flex min-h-[34px] items-center justify-center rounded-xl border border-slate-200 bg-white px-2 text-slate-400 transition-colors hover:border-[#DC2626] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  );
});
