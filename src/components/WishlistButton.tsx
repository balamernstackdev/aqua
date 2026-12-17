import React from 'react';
import { Heart } from 'lucide-react';
import { useWishlist, type WishlistItem } from '@/context/WishlistContext';

interface WishlistButtonProps {
  product: WishlistItem;
  variant?: 'icon' | 'full';
}

export function WishlistButton({ product, variant = 'icon' }: WishlistButtonProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const saved = isWishlisted(product.slug);

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWishlist(product);
        }}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        title={saved ? 'Saved in Wishlist' : 'Save to Wishlist'}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-colors ${
          saved
            ? 'border-[#FF4208]/30 bg-white text-[#FF4208] shadow-sm'
            : 'border-slate-200/80 bg-white/90 text-slate-600 hover:border-[#FF4208]/40 hover:text-[#FF4208]'
        }`}
      >
        <Heart className={`h-4 w-4 ${saved ? 'fill-[#FF4208]' : ''}`} aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleWishlist(product)}
      aria-pressed={saved}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold transition-colors ${
        saved
          ? 'border-[#FF4208]/30 bg-orange-50 text-[#FF4208]'
          : 'border-slate-300 bg-white text-[#172338] hover:border-[#FF4208]/50 hover:text-[#FF4208]'
      }`}
    >
      <Heart className={`h-4 w-4 ${saved ? 'fill-[#FF4208]' : ''}`} aria-hidden="true" />
      <span>{saved ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
    </button>
  );
}
