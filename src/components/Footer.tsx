import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getWhatsAppHref, siteConfig } from '@/lib/config';
import { useCatalogue } from '@/context/CatalogueContext';

interface FooterLinkItem {
  label: string;
  to: string;
  external?: boolean;
}

const FALLBACK_CATEGORIES = [
  { name: 'Domestic RO Systems', slug: 'domestic-ro-systems', productCount: 0 },
  { name: 'Commercial & Industrial RO', slug: 'commercial-industrial-ro', productCount: 0 },
  { name: 'Water Dispensers', slug: 'water-dispensers', productCount: 0 },
];

const POLICY_LINKS: FooterLinkItem[] = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Return & Cancellation Policy', to: '/return-policy' },
  { label: 'Shipping Policy', to: '/shipping-policy' },
];

export function Footer() {
  const { categories } = useCatalogue();

  const whatsappHref = getWhatsAppHref('Hello Auro Water, I would like product guidance.');
  const hasDirectContact = Boolean(
    siteConfig.contactPhone || siteConfig.contactEmail || whatsappHref || siteConfig.businessAddress
  );

  const displayCategories = React.useMemo(() => {
    if (!categories || categories.length === 0) return FALLBACK_CATEGORIES;
    return categories;
  }, [categories]);

  const catalogueLinks: FooterLinkItem[] = [
    { label: 'All Products', to: '/products' },
    { label: 'Brands', to: '/brands' },
    { label: 'About Us', to: '/about-us' },
    { label: 'Help', to: '/help' },
    { label: 'Contact Us', to: '/contact' },
  ];

  return (
    <footer className="bg-white text-slate-600">
      {/* Top blue-to-green brand accent line aligned inside container */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="h-1 w-full rounded-full bg-gradient-to-r from-[#0F2942] via-[#0369A1] to-[#009B1C]"
        />
      </div>

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {/* Top Footer Brand & Enquiry Row */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#DDE8FA] pb-5 sm:mb-8 sm:gap-4 sm:pb-6">
          <Link
            to="/"
            aria-label="Ultra Groups home"
            className="inline-flex w-fit items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
          >
            <img
              src="/images/ultra-groups-logo.webp"
              alt="Ultra Groups"
              className="h-9 w-auto max-w-[145px] object-contain sm:h-12 sm:max-w-[220px] lg:h-14 lg:max-w-[250px]"
            />
          </Link>

          <Link
            to="/enquiry"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-xl border-[1.5px] border-[#0369A1] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0369A1] transition-colors hover:bg-[#0369A1] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2 sm:px-4 sm:py-2 sm:text-xs"
          >
            Submit an online enquiry &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-7 sm:gap-x-8 sm:gap-y-10 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#DDE8FA]">
          {/* Column 1: Policies & Info */}
          <nav aria-label="Policies and information" className="min-w-0 lg:pr-8">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#172338] sm:text-sm">
              Policies &amp; Info
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-8 rounded-full bg-[#0369A1] sm:w-10" />
            <ul className="mt-4 space-y-2 text-[13px] leading-snug sm:mt-5 sm:space-y-2.5 sm:text-sm">
              {POLICY_LINKS.map((item) => (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.to}
                      className="inline-block rounded text-slate-600 transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      to={item.to}
                      className="inline-block rounded text-slate-600 transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 2: Product Categories */}
          <nav aria-label="Footer product categories navigation" className="min-w-0 lg:px-8">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#172338] sm:text-sm">
              Product Categories
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-8 rounded-full bg-[#0369A1] sm:w-10" />

            <ul className="mt-4 space-y-2 text-[13px] leading-snug sm:mt-5 sm:space-y-2.5 sm:text-sm">
              {displayCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/categories/${cat.slug}`}
                    className="inline-block rounded text-slate-600 transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0369A1] hover:underline sm:text-sm"
                >
                  All categories &rarr;
                </Link>
              </li>
            </ul>
          </nav>

          {/* Column 3: Catalogue */}
          <nav
            aria-label="Footer catalogue navigation"
            className="min-w-0 border-t border-[#DDE8FA]/70 pt-6 sm:pt-7 lg:border-t-0 lg:px-8 lg:pt-0"
          >
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#172338] sm:text-sm">
              Catalogue
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-8 rounded-full bg-[#0369A1] sm:w-10" />
            <ul className="mt-4 space-y-2 text-[13px] leading-snug sm:mt-5 sm:space-y-2.5 sm:text-sm">
              {catalogueLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="inline-block rounded text-slate-600 transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 4: Contact */}
          <div className="min-w-0 border-t border-[#DDE8FA]/70 pt-6 sm:pt-7 lg:border-t-0 lg:pl-8 lg:pt-0">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#172338] sm:text-sm">
              Contact
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-8 rounded-full bg-[#0369A1] sm:w-10" />

            {hasDirectContact ? (
              <ul className="mt-4 space-y-2 text-xs sm:mt-5 sm:space-y-2.5 sm:text-sm">
                {siteConfig.contactPhones.map((phone) => (
                  <li key={phone}>
                    <a
                      href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                      className="inline-flex items-center gap-1.5 rounded text-slate-700 transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:gap-2"
                    >
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#009B1C] sm:h-4 sm:w-4" aria-hidden="true" />
                      <span className="whitespace-nowrap font-semibold">{phone}</span>
                    </a>
                  </li>
                ))}
                {siteConfig.contactEmail && (
                  <li>
                    <a
                      href={`mailto:${siteConfig.contactEmail}`}
                      className="inline-flex max-w-full items-center gap-1.5 rounded text-slate-700 transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:gap-2"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#0369A1] sm:h-4 sm:w-4" aria-hidden="true" />
                      <span className="min-w-0 break-all sm:break-normal">{siteConfig.contactEmail}</span>
                    </a>
                  </li>
                )}
                {whatsappHref && (
                  <li>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded text-slate-700 transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] sm:gap-2"
                    >
                      <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#009B1C] sm:h-4 sm:w-4" aria-hidden="true" />
                      <span>WhatsApp Enquiry</span>
                    </a>
                  </li>
                )}
                {siteConfig.businessAddress && (
                  <li className="flex items-start gap-1.5 text-slate-600 sm:gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 sm:h-4 sm:w-4" aria-hidden="true" />
                    <div className="min-w-0 leading-relaxed">
                      {siteConfig.companyName && (
                        <p className="font-semibold text-[#172338]">{siteConfig.companyName}</p>
                      )}
                      <p>{siteConfig.businessAddressLine1}</p>
                      <p>{siteConfig.businessAddressLine2}</p>
                    </div>
                  </li>
                )}
              </ul>
            ) : (
              <p className="mt-4 text-xs leading-relaxed text-slate-600 sm:mt-5">
                Direct phone, email, and WhatsApp links can be enabled via environment variables.
              </p>
            )}
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-[#DDE8FA] pt-5 text-xs text-slate-500 sm:mt-10 sm:flex-row sm:items-center sm:gap-3 sm:pt-6">
          <p>&copy; {new Date().getFullYear()} Auro Water. All rights reserved.</p>
          <p>Product specifications and availability are confirmed upon enquiry.</p>
        </div>
      </div>
    </footer>
  );
}
