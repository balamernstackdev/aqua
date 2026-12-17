import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { getWhatsAppHref, siteConfig } from '@/lib/config';

interface FooterLinkItem {
  label: string;
  to: string;
  anchorId?: string;
  external?: boolean;
}

const CATALOGUE_LINKS: FooterLinkItem[] = [
  { label: 'All Products', to: '/products' },
  { label: 'Product Categories', to: '/categories' },
  { label: 'Brands', to: '/brands' },
  { label: 'Cart & COD Checkout', to: '/cart' },
  { label: 'Sign In / Sign Up', to: '/auth/signin' },
  { label: 'Buying Guidance', to: '/#buying-guide', anchorId: 'buying-guide' },
  { label: 'Frequently Asked Questions', to: '/#faq', anchorId: 'faq' },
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

  const whatsappHref = getWhatsAppHref('Hello Auro Water, I would like product guidance.');
  const hasDirectContact = Boolean(
    siteConfig.contactPhone || siteConfig.contactEmail || whatsappHref || siteConfig.businessAddress
  );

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
      {/* Top blue-to-green brand accent line */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-[#0061FE] via-[#0099FF] to-[#009B1C]"
      />

      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#DDE8FA]">
          {/* Column 1: Auro Water Brand & Description */}
          <div className="space-y-4 lg:pr-8">
            <Link
              to="/"
              className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
            >
              <BrandMark className="h-10 w-10 shrink-0" />
              <span className="font-display text-xl font-bold tracking-tight text-[#172338]">
                Auro Water
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-600">
              Structured product catalogue for domestic RO systems, water purifiers, commercial and
              industrial RO plants, filtration spares, water softeners, and dispensers.
            </p>
          </div>

          {/* Column 2: Catalogue */}
          <nav aria-label="Footer catalogue navigation" className="lg:px-8">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#172338]">
              Catalogue
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-10 rounded-full bg-[#0061FE]" />
            <ul className="mt-5 space-y-2.5 text-sm">
              {CATALOGUE_LINKS.map((item) => (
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

          {/* Column 3: Contact */}
          <div className="lg:px-8">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#172338]">
              Contact
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-10 rounded-full bg-[#0061FE]" />

            {hasDirectContact ? (
              <ul className="mt-5 space-y-3 text-sm">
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
              <p className="mt-5 text-sm leading-relaxed text-slate-600">
                Direct phone, email, and WhatsApp links can be enabled via environment variables.
              </p>
            )}

            <div className="mt-5">
              <Link
                to="/enquiry"
                className="inline-flex items-center justify-center rounded-xl border-[1.5px] border-[#0061FE] bg-white px-4 py-2.5 text-sm font-semibold text-[#0061FE] transition-colors hover:bg-[#0061FE] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0061FE] focus-visible:ring-offset-2"
              >
                Submit an online enquiry &rarr;
              </Link>
            </div>
          </div>

          {/* Column 4: Policies & Info */}
          <nav aria-label="Policies and information" className="lg:pl-8">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#172338]">
              Policies &amp; Info
            </h2>
            <div aria-hidden="true" className="mt-2 h-[3px] w-10 rounded-full bg-[#0061FE]" />
            <ul className="mt-5 space-y-2.5 text-sm">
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

        {/* Bottom Copyright Row */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#DDE8FA] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Auro Water. All rights reserved.</p>
          <p>Product specifications and availability are confirmed upon enquiry.</p>
        </div>
      </div>
    </footer>
  );
}
