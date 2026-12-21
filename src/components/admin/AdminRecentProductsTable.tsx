import React, { memo } from 'react';
import { ArrowRight, Package } from 'lucide-react';
import type { RecentProductSummary } from './types';

interface AdminRecentProductsTableProps {
  products: RecentProductSummary[];
  loading?: boolean;
  onViewAllProducts: () => void;
  onEditProduct: (productId: number) => void;
}

function formatUpdatedDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const AdminRecentProductsTable = memo(function AdminRecentProductsTable({
  products,
  loading = false,
  onViewAllProducts,
  onEditProduct,
}: AdminRecentProductsTableProps) {
  return (
    <section
      aria-labelledby="recent-products-heading"
      className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <h2
          id="recent-products-heading"
          className="font-display text-base font-bold text-[#0B1F33] sm:text-lg"
        >
          Recently updated products
        </h2>
        <button
          type="button"
          onClick={onViewAllProducts}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0878D1] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
        >
          <span>View all products</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {loading ? (
        <div className="space-y-3 border-t border-slate-100 p-5">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-center gap-4 py-1.5">
              <div className="h-10 w-10 animate-pulse rounded-lg bg-slate-200" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 w-48 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="border-t border-slate-100 px-5 py-10 text-center">
          <Package className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-slate-800">No products in catalogue</p>
          <p className="mt-1 text-xs text-slate-500">
            Add products from the Products tab or import your catalogue CSV.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border-t border-slate-100">
          <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
            <thead className="bg-[#F8FAFC] text-xs font-semibold text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">Product</th>
                <th scope="col" className="px-4 py-3">Category</th>
                <th scope="col" className="px-4 py-3">Brand</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-5 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="transition-colors hover:bg-[#F5F8FC]/70"
                >
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => onEditProduct(product.id)}
                      className="group flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0878D1]"
                    >
                      <img
                        src={product.imageUrl || '/images/cat-domestic.webp'}
                        alt={product.imageAlt}
                        className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5"
                      />
                      <div className="min-w-0">
                        <p className="max-w-xs truncate font-semibold text-[#0B1F33] group-hover:text-[#0878D1]">
                          {product.name}
                        </p>
                        {product.isSample && (
                          <p className="text-[11px] font-medium text-slate-400">Sample entry</p>
                        )}
                      </div>
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                    {product.categoryName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                    {product.brandName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        product.isActive
                          ? 'bg-[#ECFDF5] text-[#047857]'
                          : 'bg-[#FEF3C7] text-[#B45309]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          product.isActive ? 'bg-[#059669]' : 'bg-[#D97706]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{product.isActive ? 'Active' : 'Draft'}</span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-500">
                    {formatUpdatedDate(product.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
});
