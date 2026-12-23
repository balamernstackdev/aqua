import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist, type WishlistItem } from '@/context/WishlistContext';

interface WishlistButtonProps {
  product: WishlistItem;
  variant?: 'icon' | 'full';
  className?: string;
}

export function WishlistButton({
  product,
  variant = 'icon',
  className = '',
}: WishlistButtonProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const saved = isWishlisted(product.slug);
  const [popping, setPopping] = useState(false);

  function handleToggle(e: React.MouseEvent<HTMLButtonElement>) {
    if (variant === 'icon') {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!user) {
      const returnPath = `${location.pathname}${location.search}`;
      navigate(`/auth/signin?redirect=${encodeURIComponent(returnPath)}`);
      return;
    }
    const wasSaved = saved;
    const ok = toggleWishlist(product);
    if (ok) {
      if (!wasSaved) {
        setPopping(true);
        window.setTimeout(() => setPopping(false), 380);
      }
      showToast({
        tone: wasSaved ? 'info' : 'wishlist',
        title: wasSaved ? 'Removed from wishlist' : 'Added to wishlist',
        description: product.name,
        imageUrl: product.imageUrl,
        imageAlt: product.imageAlt,
        actionLabel: wasSaved ? undefined : 'Wishlist',
        actionTo: wasSaved ? undefined : '/wishlist',
      });
    }
  }

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={saved}
        aria-label={
          !user
            ? `Sign in to save ${product.name} to wishlist`
            : saved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
        }
        title={
          !user
            ? 'Sign in to add to wishlist'
            : saved
              ? 'Saved in Wishlist'
              : 'Save to Wishlist'
        }
        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-colors ${
          saved
            ? 'border-[#FF4208]/30 bg-white text-[#FF4208] shadow-sm'
            : 'border-slate-200/80 bg-white/90 text-slate-600 hover:border-[#FF4208]/40 hover:text-[#FF4208]'
        } ${className}`}
      >
        <Heart
          className={`h-4 w-4 transition-transform duration-200 ${saved ? 'fill-[#FF4208]' : ''} ${
            popping ? 'popular-heart-pop' : ''
          }`}
          aria-hidden="true"
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={saved}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold transition-colors ${
        saved
          ? 'border-[#FF4208]/30 bg-orange-50 text-[#FF4208]'
          : 'border-slate-300 bg-white text-[#172338] hover:border-[#FF4208]/50 hover:text-[#FF4208]'
      }`}
    >
      <Heart className={`h-4 w-4 ${saved ? 'fill-[#FF4208]' : ''}`} aria-hidden="true" />
      <span>{!user ? 'Sign In to Add to Wishlist' : saved ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
    </button>
  );
}
