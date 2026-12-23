import React from 'react';
import { Link } from 'react-router-dom';
import { ProductShowcase3D } from '@/components/ProductShowcase3D';

interface CartProductShowcaseProps {
  to: string;
  src: string;
  alt: string;
  index?: number;
}

export function CartProductShowcase({
  to,
  src,
  alt,
  index = 0,
}: CartProductShowcaseProps) {
  return (
    <Link
      to={to}
      aria-label={`View details for ${alt}`}
      className="group/img block shrink-0 rounded-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] focus-visible:ring-offset-1"
    >
      <ProductShowcase3D
        src={src}
        alt={alt}
        size="cart"
        index={index}
        imageClassName="transition-transform duration-300 ease-out group-hover/img:scale-[1.04]"
        draggable={false}
      />
    </Link>
  );
}
