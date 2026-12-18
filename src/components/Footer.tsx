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
  { name: 'Domestic Spares & Filters', slug: 'domestic-spares-filters', productCount: 0 },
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

      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        {/* Top Footer Brand & Enquiry Row */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 border-b border-[#DDE8FA] pb-6 sm:flex-row sm:items-center">
          <Link
            to="/"
            aria-label="Ultra Groups home"
            className="inline-flex w-fit items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
          >
            <img
              src="/images/ultra-groups-logo.webp"
              alt="Ultra Groups"
              className="h-11 w-auto max-w-[185px] object-contain sm:h-12 sm:max-w-[220px] lg:h-14 lg:max-w-[250px]"
            />
          </Link>

          <Link
            to="/enquiry"
            className="inline-flex items-center justify-center rounded-xl border-[1.5px] border-[#0369A1] bg-white px-4 py-2 text-xs font-semibold text-[#0369A1] transition-colors hover:bg-[#0369A1] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:ring-offset-2"
          >
            Submit an online enquiry &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#DDE8FA]">
          {/* Column 1: Policies & Info */}
          <nav aria-label="Policies and information" className="lg:pr-8">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#172338]">
              Policies &amp; Info
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-10 rounded-full bg-[#0369A1]" />
            <ul className="mt-5 space-y-2.5 text-sm">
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
          <nav aria-label="Footer product categories navigation" className="lg:px-8">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#172338]">
              Product Categories
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-10 rounded-full bg-[#0369A1]" />

            <ul className="mt-5 space-y-2.5 text-sm">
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
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#0369A1] hover:underline"
                >
                  All categories &rarr;
                </Link>
              </li>
            </ul>
          </nav>

          {/* Column 3: Catalogue */}
          <nav aria-label="Footer catalogue navigation" className="lg:px-8">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#172338]">
              Catalogue
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-10 rounded-full bg-[#0369A1]" />
            <ul className="mt-5 space-y-2.5 text-sm">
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
          <div className="lg:pl-8">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#172338]">
              Contact
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-10 rounded-full bg-[#0369A1]" />

            {hasDirectContact ? (
              <ul className="mt-5 space-y-2.5 text-sm">
                {siteConfig.contactPhones.map((phone) => (
                  <li key={phone}>
                    <a
                      href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                      className="inline-flex items-center gap-2 rounded text-slate-700 transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-[#009B1C]" aria-hidden="true" />
                      <span className="font-semibold">{phone}</span>
                    </a>
                  </li>
                ))}
                {siteConfig.contactEmail && (
                  <li>
                    <a
                      href={`mailto:${siteConfig.contactEmail}`}
                      className="inline-flex items-center gap-2 rounded text-slate-700 transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#0369A1]" aria-hidden="true" />
                      <span>{siteConfig.contactEmail}</span>
                    </a>
                  </li>
                )}
                {whatsappHref && (
                  <li>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded text-slate-700 transition-colors hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1]"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0 text-[#009B1C]" aria-hidden="true" />
                      <span>WhatsApp Enquiry</span>
                    </a>
                  </li>
                )}
                {siteConfig.businessAddress && (
                  <li className="flex items-start gap-2 text-slate-600">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <div className="leading-relaxed">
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
              <p className="mt-5 text-xs leading-relaxed text-slate-600">
                Direct phone, email, and WhatsApp links can be enabled via environment variables.
              </p>
            )}
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#DDE8FA] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Auro Water. All rights reserved.</p>
          <p>Product specifications and availability are confirmed upon enquiry.</p>
        </div>
      </div>
    </footer>
  );
}
