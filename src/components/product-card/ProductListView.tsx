import React, { memo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Loader2, ShoppingCart } from 'lucide-react';
import { ProductShowcase3D } from '@/components/ProductShowcase3D';
import { WishlistButton } from '@/components/WishlistButton';
import { getEffectivePrice } from '@/components/products/productListingUtils';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import { formatInr } from '@/lib/currency';
import type { ProductCardItem } from '@/lib/types';
import { FeaturedBadge } from './FeaturedBadge';
import { isHeavyEquipment } from './ProductCard';

interface ProductListViewProps {
  product: ProductCardItem;
  index?: number;
}

export const ProductListView = memo(function ProductListView({
  product,
  index = 0,
}: ProductListViewProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem, storageError } = useCart();
  const { prefetchProductDetail } = useCatalogue();
  const { showToast } = useToast();
  const [cartState, setCartState] = useState<'idle' | 'adding' | 'added'>('idle');

  const effectivePrice = getEffectivePrice(product);
  const isOutOfStock = product.availabilityStatus === 'out_of_stock';
  const imageUrl = product.primaryImage?.url || '/images/cat-domestic.webp';
  const imageAlt = product.primaryImage?.alt || product.name;
  const heavyUnit = isHeavyEquipment(product);

  const handlePrefetch = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return;
    }
    prefetchProductDetail(product.slug);
  };

  const handleCardClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('a, button, input, select, textarea')) return;
    navigate(`/products/${product.slug}`);
  };

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    if (!user) {
      const returnPath = `${location.pathname}${location.search}`;
      navigate(`/auth/signin?redirect=${encodeURIComponent(returnPath)}`);
      return;
    }

    setCartState('adding');
    const ok = addItem(
      {
        slug: product.slug,
        name: product.name,
        sku: product.sku,
        variantId: null,
        variantSku: null,
        variantLabel: null,
        categoryName: product.category.name,
        brandName: product.brand.name,
        imageUrl,
        imageAlt,
        unitPrice: effectivePrice,
      },
      1
    );

    if (ok) {
      setCartState('added');
      showToast({
        tone: 'cart',
        title: 'Added to cart',
        description: product.name,
        imageUrl,
        imageAlt,
        actionLabel: 'View Cart',
        actionTo: '/cart',
        durationMs: 3500,
      });
      window.setTimeout(() => setCartState('idle'), 1500);
    } else {
      setCartState('idle');
      showToast({
        tone: 'error',
        title: 'Unable to add to cart',
        description:
          storageError || 'Could not save this product to your cart. Please try again.',
        durationMs: 4500,
      });
    }
  };

  return (
    <div
      className="pc-reveal"
      style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}
    >
      <article
        onClick={handleCardClick}
        onMouseEnter={handlePrefetch}
        onFocus={handlePrefetch}
        className="group flex cursor-pointer flex-col gap-3 overflow-hidden rounded-[14px] border border-[#D6E8F5] bg-white p-3 shadow-[0_4px_16px_-12px_rgba(11,32,56,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:shadow-[0_12px_26px_-16px_rgba(0,86,214,0.24)] sm:flex-row sm:items-center sm:gap-4 sm:p-3.5"
      >
        {/* Left: 3D Glass Podium Showcase */}
        <Link
          to={`/products/${product.slug}`}
          className="block shrink-0 sm:w-[168px] focus-visible:outline-none"
          aria-label={`View ${product.name}`}
        >
          <ProductShowcase3D
            src={imageUrl}
            alt={imageAlt}
            size="list"
            index={index}
            isHeavyUnit={heavyUnit}
          />
        </Link>

        {/* Center: Brand, Badges, Title, Model / SKU */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {product.isFeatured && <FeaturedBadge />}
              <Link
                to={`/brands/${product.brand.slug}`}
                className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#007BFF] hover:text-[#0056D6]"
              >
                {product.brand.name}
              </Link>
              <span className="text-[#CBD5E1]" aria-hidden="true">
                •
              </span>
              <span className="text-[12px] font-medium text-[#64748B]">
                {product.category.name}
              </span>
            </div>

            <WishlistButton
              variant="icon"
              className="h-8 w-8 !border-0 !bg-transparent !p-0 text-[#0B2038] !shadow-none !backdrop-blur-none hover:text-[#EF4444] [&>svg]:h-[19px] [&>svg]:w-[19px]"
              product={{
                slug: product.slug,
                name: product.name,
                sku: product.sku,
                categoryName: product.category.name,
                brandName: product.brand.name,
                imageUrl,
                imageAlt,
                unitPrice: effectivePrice,
              }}
            />
          </div>

          <h3 className="mt-1 font-display text-[15.5px] font-semibold leading-snug text-[#0B2038] transition-colors group-hover:text-[#0056D6] sm:text-[17px]">
            <Link to={`/products/${product.slug}`}>{product.name}</Link>
          </h3>

          {(product.modelNumber || product.sku) && (
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[12px] text-[#64748B]">
              {product.modelNumber && <span>Model: {product.modelNumber}</span>}
              {product.modelNumber && product.sku && <span aria-hidden="true">|</span>}
              {product.sku && <span>SKU: {product.sku}</span>}
            </p>
          )}
        </div>

        {/* Right: Price & Actions */}
        <div className="flex shrink-0 flex-col justify-center gap-2.5 border-t border-[#E6F0F8] pt-2.5 sm:w-[196px] sm:items-end sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
          <div className="sm:text-right">
            {effectivePrice != null ? (
              <>
                <p className="font-display text-[20px] font-bold leading-tight text-[#0B2038] sm:text-[22px]">
                  {product.unitPrice != null
                    ? formatInr(product.unitPrice)
                    : `From ${formatInr(effectivePrice)}`}
                </p>
                <p className="text-[11px] text-[#64748B]">(Incl. GST)</p>
              </>
            ) : (
              <p className="text-[13px] font-semibold text-[#0056D6]">Price on Enquiry</p>
            )}
          </div>

          <div className="flex w-full items-center gap-2 sm:flex-col sm:items-stretch">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock || cartState === 'adding'}
              className={`inline-flex h-[40px] shrink-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-3 text-[13.5px] font-semibold text-white transition-all sm:w-full sm:flex-none ${
                isOutOfStock
                  ? 'cursor-not-allowed bg-slate-300 text-slate-600'
                  : cartState === 'added'
                    ? 'bg-[#16A34A]'
                    : 'bg-gradient-to-r from-[#007BFF] to-[#0056D6] shadow-[0_6px_14px_-6px_rgba(0,86,214,0.52)] hover:brightness-105'
              }`}
            >
              {cartState === 'adding' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : cartState === 'added' ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {isOutOfStock
                  ? 'Unavailable'
                  : cartState === 'adding'
                    ? 'Adding...'
                    : cartState === 'added'
                      ? 'Added!'
                      : 'Add to Cart'}
              </span>
            </button>

            <Link
              to={`/products/${product.slug}`}
              className="group/btn inline-flex h-[40px] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-[10px] border border-[#93C5FD] bg-white px-3.5 text-[13.5px] font-semibold text-[#0B2038] transition-colors hover:border-[#007BFF] hover:bg-[#F0F7FF] hover:text-[#0056D6] sm:w-full"
            >
              <span>Details</span>
              <ArrowRight
                className="h-3.5 w-3.5 text-[#007BFF] transition-transform group-hover/btn:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
});
