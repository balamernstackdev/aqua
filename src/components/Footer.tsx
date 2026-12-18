import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getWhatsAppHref, siteConfig } from '@/lib/config';
import { useCatalogue } from '@/context/CatalogueContext';
import { useAuth } from '@/context/AuthContext';

interface FooterLinkItem {
  label: string;
  to: string;
  anchorId?: string;
  external?: boolean;
}

const FALLBACK_CATEGORIES = [
  { name: 'Domestic RO Systems', slug: 'domestic-ro-systems', productCount: 0 },
  { name: 'Domestic Spares & Filters', slug: 'domestic-spares-filters', productCount: 0 },
  { name: 'Water Dispensers', slug: 'water-dispensers', productCount: 0 },
];

const POLICY_LINKS: FooterLinkItem[] = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms of Use', to: '/terms' },
  { label: 'Catalogue & Sample Data Notice', to: '/catalogue-notice' },
  { label: 'XML Sitemap', to: '/sitemap.xml', external: true },
];

export function Footer() {
  const location = useLocation();
  const navigate = useNavigate();
  const { categories } = useCatalogue();
  const { user, isAdmin } = useAuth();

  const whatsappHref = getWhatsAppHref('Hello Auro Water, I would like product guidance.');
  const hasDirectContact = Boolean(
    siteConfig.contactPhone || siteConfig.contactEmail || whatsappHref || siteConfig.businessAddress
  );

  const displayCategories = React.useMemo(() => {
    if (!categories || categories.length === 0) return FALLBACK_CATEGORIES;
    return categories;
  }, [categories]);

  const useTwoColCategories = displayCategories.length > 5;

  const catalogueLinks: FooterLinkItem[] = [
    { label: 'All Products', to: '/products' },
    { label: 'Brands', to: '/brands' },
    { label: 'Cart & COD Checkout', to: '/cart' },
    { label: user ? 'My Account' : 'Sign In / Sign Up', to: user ? '/account' : '/auth/signin' },
    ...(isAdmin ? [{ label: 'Admin Console', to: '/admin' }] : []),
    { label: 'Buying Guidance', to: '/#buying-guide', anchorId: 'buying-guide' },
    { label: 'Frequently Asked Questions', to: '/#faq', anchorId: 'faq' },
  ];

  function handleAnchorClick(e: React.MouseEvent<HTMLAnchorElement>, anchorId: string) {
    e.preventDefault();
    if (location.pathname === '/') {
      document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate('/');
    setTimeout(() => {
      document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  }

  return (
    <footer className="bg-white text-slate-600">
      {/* Top blue-to-green brand accent line aligned inside container */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="h-1 w-full rounded-full bg-gradient-to-r from-[#0061FE] via-[#0099FF] to-[#009B1C]"
        />
      </div>

      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-0 lg:divide-x lg:divide-[#DDE8FA]">
          {/* Column 1: Auro Water Brand & Description */}
          <div className="space-y-4 lg:col-span-3 lg:pr-8">
            <Link
              to="/"
              aria-label="Ultra Groups home"
              className="inline-flex items-center rounded-lg py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
            >
              <img
                src="/images/ultra-groups-logo.png"
                alt="Ultra Groups"
                className="h-9 w-auto max-w-[180px] object-contain sm:h-10"
              />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-600">
              Structured product catalogue for domestic RO systems, water purifiers, commercial and
              industrial RO plants, filtration spares, water softeners, and dispensers.
            </p>
            <div className="pt-1">
              <Link
                to="/enquiry"
                className="inline-flex items-center justify-center rounded-xl border-[1.5px] border-[#0061FE] bg-white px-4 py-2 text-xs font-semibold text-[#0061FE] transition-colors hover:bg-[#0061FE] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
              >
                Submit an online enquiry &rarr;
              </Link>
            </div>
          </div>

          {/* Column 2: Product Categories Aligned Product-Wise */}
          <nav
            aria-label="Footer product categories navigation"
            className={`${useTwoColCategories ? 'lg:col-span-4' : 'lg:col-span-3'} lg:px-8`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#172338]">
                Product Categories
              </h2>
              <Link
                to="/categories"
                className="text-xs font-semibold text-[#0061FE] hover:underline"
              >
                All &rarr;
              </Link>
            </div>
            <div aria-hidden="true" className="mt-2 h-[3px] w-10 rounded-full bg-[#0061FE]" />

            <ul
              className={`mt-5 gap-x-5 gap-y-2.5 text-sm ${
                useTwoColCategories ? 'grid grid-cols-1 sm:grid-cols-2' : 'space-y-2.5'
              }`}
            >
              {displayCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/categories/${cat.slug}`}
                    className="flex items-center justify-between gap-2 rounded text-slate-600 transition-colors hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
                  >
                    <span>{cat.name}</span>
                    {cat.productCount > 0 && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {cat.productCount}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
              <li className={useTwoColCategories ? 'sm:col-span-2 pt-1' : 'pt-1'}>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0061FE] hover:underline"
                >
                  Browse all products &rarr;
                </Link>
              </li>
            </ul>
          </nav>

          {/* Column 3: Catalogue & Account */}
          <nav
            aria-label="Footer catalogue navigation"
            className={`${useTwoColCategories ? 'lg:col-span-2' : 'lg:col-span-3'} lg:px-8`}
          >
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#172338]">
              Catalogue
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-10 rounded-full bg-[#0061FE]" />
            <ul className="mt-5 space-y-2.5 text-sm">
              {catalogueLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={
                      item.anchorId
                        ? (e) => handleAnchorClick(e, item.anchorId!)
                        : undefined
                    }
                    className="inline-block rounded text-slate-600 transition-colors hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 4: Contact & Policies */}
          <div className="space-y-6 lg:col-span-3 lg:pl-8">
            <div>
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#172338]">
                Contact
              </h2>
              <div aria-hidden="true" className="mt-2 h-[3px] w-10 rounded-full bg-[#0061FE]" />

              {hasDirectContact ? (
                <ul className="mt-4 space-y-2.5 text-sm">
                  {siteConfig.contactPhone && (
                    <li>
                      <a
                        href={`tel:${siteConfig.contactPhone.replace(/[^\d+]/g, '')}`}
                        className="inline-flex items-center gap-2 rounded text-slate-700 transition-colors hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE]"
                      >
                        <Phone className="h-4 w-4 text-[#009B1C]" aria-hidden="true" />
                        <span>{siteConfig.contactPhone}</span>
                      </a>
                    </li>
                  )}
                  {siteConfig.contactEmail && (
                    <li>
                      <a
                        href={`mailto:${siteConfig.contactEmail}`}
                        className="inline-flex items-center gap-2 rounded text-slate-700 transition-colors hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE]"
                      >
                        <Mail className="h-4 w-4 text-[#0061FE]" aria-hidden="true" />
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
                        className="inline-flex items-center gap-2 rounded text-slate-700 transition-colors hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE]"
                      >
                        <MessageCircle className="h-4 w-4 text-[#009B1C]" aria-hidden="true" />
                        <span>WhatsApp Enquiry</span>
                      </a>
                    </li>
                  )}
                  {siteConfig.businessAddress && (
                    <li className="flex items-start gap-2 text-slate-600">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      <span>{siteConfig.businessAddress}</span>
                    </li>
                  )}
                </ul>
              ) : (
                <p className="mt-4 text-xs leading-relaxed text-slate-600">
                  Direct phone, email, and WhatsApp links can be enabled via environment variables.
                </p>
              )}
            </div>

            <nav aria-label="Policies and information" className="border-t border-[#DDE8FA] pt-4">
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#172338]">
                Policies &amp; Info
              </h2>
              <ul className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                {POLICY_LINKS.map((item) => (
                  <li key={item.label}>
                    {item.external ? (
                      <a
                        href={item.to}
                        className="inline-block rounded text-slate-600 transition-colors hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        to={item.to}
                        className="inline-block rounded text-slate-600 transition-colors hover:text-[#0061FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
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
