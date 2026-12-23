import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatedWaterWave } from '@/components/AnimatedWaterWave';
import { FooterBrandSection } from '@/components/footer/FooterBrandSection';
import { FooterContactInfo } from '@/components/footer/FooterContactInfo';
import { FooterCopyright } from '@/components/footer/FooterCopyright';
import { FooterEnquiryButton } from '@/components/footer/FooterEnquiryButton';
import {
  FooterNavigationColumn,
  type FooterNavLinkItem,
} from '@/components/footer/FooterNavigation';
import { useCatalogue } from '@/context/CatalogueContext';

const FALLBACK_CATEGORIES = [
  { name: 'Domestic RO Systems', slug: 'domestic-ro-systems' },
  { name: 'Commercial & Industrial RO', slug: 'commercial-industrial-ro' },
  { name: 'Water Dispensers', slug: 'water-dispensers' },
];

const CATALOGUE_LINKS: FooterNavLinkItem[] = [
  { label: 'All Products', to: '/products' },
  { label: 'Brands', to: '/brands' },
  { label: 'About Us', to: '/about-us' },
  { label: 'Help', to: '/help' },
  { label: 'Contact Us', to: '/contact' },
];

const POLICY_LINKS: FooterNavLinkItem[] = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Return & Cancellation Policy', to: '/return-policy' },
  { label: 'Shipping Policy', to: '/shipping-policy' },
];

export function Footer() {
  const { categories } = useCatalogue();
  const footerRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const categoryLinks = useMemo<FooterNavLinkItem[]>(() => {
    const base =
      categories && categories.length > 0
        ? categories.slice(0, 6).map((c) => ({
            label: c.name,
            to: `/categories/${c.slug}`,
          }))
        : FALLBACK_CATEGORIES.map((c) => ({
            label: c.name,
            to: `/categories/${c.slug}`,
          }));

    return [
      ...base,
      { label: 'All Categories', to: '/categories', highlight: true },
    ];
  }, [categories]);

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden text-[#D5E6F5]"
      style={{
        background:
          'radial-gradient(ellipse at 88% 12%, rgba(0, 140, 255, 0.22) 0%, transparent 55%), linear-gradient(155deg, #001A33 0%, #031B34 54%, #003B63 100%)',
      }}
    >
      {/* Subtle top cyan accent line */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#003B63] via-[#00D9FF] to-[#007BFF]"
      />

      {/* Main Content Area (Wave anchored cleanly at bottom-left above copyright divider) */}
      <div className="relative overflow-hidden">
        {/* Realistic HTML5 Canvas Moving Water Wave — Bottom-Left, fades cleanly toward center */}
        <AnimatedWaterWave
          interactiveContainerRef={footerRef}
          fadeRight
          speed={0.95}
          amplitude={0.92}
          bubbleCount={32}
          glowIntensity={0.95}
          className="!inset-x-auto !bottom-0 !left-0 !h-[82px] !w-full sm:!h-[96px] md:!w-[64%] lg:!h-[128px] lg:!w-[56%]"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 pt-6 pb-[96px] sm:px-6 md:pt-7 md:pb-[110px] lg:px-8 lg:pt-8 lg:pb-[116px]">
          {/* Top Section: Logo on Left + Support & Enquiry CTA on Right */}
          <div className="flex flex-col justify-between gap-4 border-b border-white/20 pb-5 sm:pb-6 lg:flex-row lg:items-center">
            <FooterBrandSection revealed={revealed} />
            <FooterEnquiryButton revealed={revealed} />
          </div>

          {/* Four-Column Desktop / Two-Column Tablet / Accordion Mobile Layout */}
          <div className="mt-5 md:mt-7 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-8 lg:grid-cols-4 lg:gap-x-8">
            <FooterNavigationColumn
              title="Product Categories"
              ariaLabel="Footer product categories navigation"
              links={categoryLinks}
              revealed={revealed}
              delayMs={90}
            />

            <FooterNavigationColumn
              title="Catalogue"
              ariaLabel="Footer catalogue navigation"
              links={CATALOGUE_LINKS}
              revealed={revealed}
              delayMs={170}
            />

            <FooterNavigationColumn
              title="Policies & Info"
              ariaLabel="Policies and information"
              links={POLICY_LINKS}
              revealed={revealed}
              delayMs={250}
            />

            <FooterContactInfo revealed={revealed} delayMs={330} />
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Back to Top Row */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <FooterCopyright />
      </div>
    </footer>
  );
}
