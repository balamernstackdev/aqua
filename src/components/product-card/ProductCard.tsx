import React, { memo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ProductShowcase3D } from '@/components/ProductShowcase3D';
import { WishlistButton } from '@/components/WishlistButton';
import { getEffectivePrice } from '@/components/products/productListingUtils';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useCatalogue } from '@/context/CatalogueContext';
import { useToast } from '@/context/ToastContext';
import type { ProductCardItem } from '@/lib/types';
import { FeaturedBadge } from './FeaturedBadge';
import { ProductActions } from './ProductActions';
import { ProductInformation } from './ProductInformation';
import { ProductPrice } from './ProductPrice';

export interface UnifiedProductCardProps {
  product: ProductCardItem;
  index?: number;
  /** Show the top-left golden Featured badge when product.isFeatured is true (or forced). */
  showFeaturedBadge?: boolean;
  /** Optional legacy prop compatibility for callers passing onPrefetch. */
  onPrefetch?: (slug: string) => void;
  /** Optional legacy prop compatibility for callers passing waveIndex/variant/revealed. */
  waveIndex?: number;
  variant?: string;
  revealed?: boolean;
}

export const ProductCard = memo(function ProductCard({
  product,
  index,
  waveIndex,
  showFeaturedBadge,
  onPrefetch,
}: UnifiedProductCardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addItem, storageError } = useCart();
  const { prefetchProductDetail } = useCatalogue();
  const { showToast } = useToast();
  const [cartState, setCartState] = useState<'idle' | 'adding' | 'added'>('idle');

  const cardIndex = index ?? waveIndex ?? product.id ?? 0;
  const effectivePrice = getEffectivePrice(product);
  const isOutOfStock = product.availabilityStatus === 'out_of_stock';
  const imageUrl = product.primaryImage?.url || '/images/cat-domestic.webp';
  const imageAlt = product.primaryImage?.alt || product.name;
  const displayFeatured =
    showFeaturedBadge === true || (showFeaturedBadge !== false && Boolean(product.isFeatured));

  const handlePrefetch = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches
    ) {
      return;
    }
    if (onPrefetch) {
      onPrefetch(product.slug);
    } else {
      prefetchProductDetail(product.slug);
    }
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
      className="pc-reveal h-full"
      style={{ animationDelay: `${Math.min(cardIndex, 7) * 65}ms` }}
    >
      <article
        onClick={handleCardClick}
        onMouseEnter={handlePrefetch}
        onFocus={handlePrefetch}
        className="pc-card group flex h-full cursor-pointer touch-manipulation flex-col overflow-hidden rounded-[12px] border border-[#D6E8F5] bg-white p-[6px] shadow-[0_4px_14px_-10px_rgba(11,32,56,0.16)] transition-transform duration-200 active:scale-[0.98] min-[360px]:p-2 md:p-2.5 lg:rounded-[14px] lg:p-3 lg:shadow-[0_6px_20px_-14px_rgba(11,32,56,0.16)] lg:active:scale-100"
      >
        {/* Mobile/Tablet (< lg): Dedicated Featured + Wishlist Header Row ABOVE Image (never overlaps product) */}
        <div className="mb-1 flex min-h-[24px] items-center justify-between gap-1 lg:hidden">
          <div className="min-w-0">
            {displayFeatured && <FeaturedBadge />}
          </div>
          <WishlistButton
            variant="icon"
            className="h-7 w-7 !border-0 !bg-transparent !p-0 text-[#0B2038] !shadow-none !backdrop-blur-none hover:text-[#FF4208] [&>svg]:h-[17px] [&>svg]:w-[17px]"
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

        {/* 1. Large 3D Product Image Showcase (Top) with Desktop-Only Overlays */}
        <div className="relative">
          <Link
            to={`/products/${product.slug}`}
            className="block focus-visible:outline-none"
            aria-label={`View ${product.name}`}
          >
            <ProductShowcase3D
              src={imageUrl}
              alt={imageAlt}
              size="md"
              index={cardIndex}
            />
          </Link>

          {/* Desktop (lg+): Preserved Featured Badge overlay */}
          {displayFeatured && (
            <div className="pointer-events-none absolute left-2 top-2 z-20 hidden lg:block">
              <FeaturedBadge />
            </div>
          )}

          {/* Desktop (lg+): Preserved circular Wishlist overlay */}
          <div className="absolute right-2 top-2 z-20 hidden lg:block">
            <WishlistButton
              variant="icon"
              className="h-9 w-9 border-[#D6E8F5] bg-white text-[#0B2038] shadow-[0_4px_10px_-4px_rgba(11,32,56,0.2)] !backdrop-blur-none hover:border-[#FF4208]/40 hover:bg-white hover:text-[#FF4208] [&>svg]:h-[18px] [&>svg]:w-[18px]"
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
        </div>

        {/* Product Name + Brand (+ Model on desktop only; NO descriptions) */}
        <div className="flex flex-1 flex-col">
          <ProductInformation
            name={product.name}
            slug={product.slug}
            brand={product.brand}
            modelNumber={product.modelNumber}
          />

          {/* Price + Availability + Bottom-Aligned Action Button(s) */}
          <div className="mt-auto">
            <ProductPrice
              unitPrice={product.unitPrice}
              effectivePrice={effectivePrice}
              availabilityStatus={product.availabilityStatus}
            />

            <ProductActions
              slug={product.slug}
              productName={product.name}
              isOutOfStock={isOutOfStock}
              isSignedIn={Boolean(user)}
              cartState={cartState}
              onAddToCart={handleAddToCart}
            />
          </div>
        </div>
      </article>
    </div>
  );
});
