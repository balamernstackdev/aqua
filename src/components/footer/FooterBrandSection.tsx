import React from 'react';
import { Link } from 'react-router-dom';

interface FooterBrandSectionProps {
  revealed: boolean;
}

export function FooterBrandSection({ revealed }: FooterBrandSectionProps) {
  return (
    <div className={revealed ? 'ftr-reveal' : 'opacity-0'}>
      <Link
        to="/"
        aria-label="Ultra Groups home"
        className="group inline-flex w-fit items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#001A33]"
      >
        <img
          src="/images/ultra-groups-logo-white.webp"
          alt="Ultra Groups"
          width={300}
          height={84}
          className="h-9 w-auto max-w-[160px] object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:h-11 sm:max-w-[195px] lg:h-12 lg:max-w-[210px]"
        />
      </Link>
    </div>
  );
}
