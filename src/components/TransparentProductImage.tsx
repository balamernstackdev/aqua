import React, { useEffect, useState } from 'react';
import {
  hasTransparentCutout as mapHasCutout,
  resolveProductImageUrl,
} from '@/lib/transparentImageMap';

/**
 * Checks whether a product image has a pre-generated transparent WebP cutout
 * in `/images/products-transparent/`.
 */
export function hasTransparentCutout(src?: string | null): boolean {
  return mapHasCutout(src);
}

/**
 * Resolves a product image URL to its pre-processed transparent WebP cutout
 * when available, keeping original assets untouched as fallback.
 */
export function resolveTransparentProductUrl(src: string): string {
  return resolveProductImageUrl(src);
}

interface TransparentProductImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  alt: string;
}

export function TransparentProductImage({
  src,
  alt,
  onError,
  ...rest
}: TransparentProductImageProps) {
  const preferredSrc = resolveProductImageUrl(src);
  const [currentSrc, setCurrentSrc] = useState(preferredSrc);

  useEffect(() => {
    setCurrentSrc(resolveProductImageUrl(src));
  }, [src]);

  return (
    <img
      {...rest}
      src={currentSrc}
      alt={alt}
      onError={(e) => {
        if (currentSrc !== src) {
          setCurrentSrc(src);
        } else {
          onError?.(e);
        }
      }}
    />
  );
}
