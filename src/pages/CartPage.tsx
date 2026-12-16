import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Banknote, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { usePageMeta } from '@/lib/usePageMeta';

export function CartPage() {
  usePageMeta('Your Cart', 'Review selected Auro Water products and proceed to Cash on Delivery checkout.', '/cart');
  const { items, totalItems, updateQuantity, removeItem, clearCart } = useCart();

  const allPriced = items.length > 0 && items.every((i) => i.unitPrice != null);
  const subtotal = allPriced
    ? items.reduce((sum, i) => sum + (i.unitPrice || 0) * i.quantity, 0)
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-3 text-xs text-slate-500">
        <Link to="/" className="hover:text-[#0061FE]">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-900">Cart</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950">Your Cart</h1>
          <p className="mt-1 text-sm text-slate-600">
            {totalItems} {totalItems === 1 ? 'item' : 'items'} selected for checkout.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-slate-500 hover:text-[#FF4208]"
          >
            Clear cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#0061FE]">
            <ShoppingCart className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">Your cart is empty</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Browse domestic RO units, industrial plants, or filtration spares to add items.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/products"
              className="rounded-lg bg-[#0061FE] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004AC4]"
            >
              Browse Products
            </Link>
            {/* B2B temporarily disabled
            <Link
              to="/b2b"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-[#0061FE]"
            >
              Explore B2B Services
            </Link>
            */}
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.slug}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <Link
                  to={`/products/${item.slug}`}
                  className="h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-slate-50"
                >
                  <img src={item.imageUrl} alt={item.imageAlt} className="h-full w-full object-cover" />
                </Link>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#0061FE]">{item.categoryName}</p>
                  <Link
                    to={`/products/${item.slug}`}
                    className="mt-0.5 block font-display text-base font-bold text-slate-900 hover:text-[#0061FE]"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-[#8B8B8B]">
                    Brand: {item.brandName}
                    {item.sku ? ` • SKU: ${item.sku}` : ''}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-slate-700">
                    {item.unitPrice != null
                      ? `INR ${(item.unitPrice * item.quantity).toLocaleString('en-IN')}`
                      : 'Price confirmed on order confirmation'}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.slug, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="px-2.5 py-2 text-slate-600 hover:bg-slate-50"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2rem] text-center text-sm font-semibold text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.slug, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="px-2.5 py-2 text-slate-600 hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.slug)}
                    aria-label={`Remove ${item.name}`}
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-orange-50 hover:text-[#FF4208]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="font-display text-lg font-bold text-slate-900">Order Summary</h2>
              <dl className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600">Total Items</dt>
                  <dd className="font-semibold text-slate-900">{totalItems}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Estimated Subtotal</dt>
                  <dd className="font-semibold text-slate-900">
                    {subtotal != null
                      ? `INR ${subtotal.toLocaleString('en-IN')}`
                      : 'Confirmed on call / invoice'}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#009B1C]/20 bg-[#ECFDF0] p-3 text-xs text-[#007B16]">
                <Banknote className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong>Cash on Delivery (COD)</strong> is available at checkout.
                </span>
              </div>

              <Link
                to="/checkout"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0061FE] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#004AC4]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
