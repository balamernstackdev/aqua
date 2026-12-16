import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { getWhatsAppHref, siteConfig } from '@/lib/config';

export function Footer() {
  const whatsappHref = getWhatsAppHref('Hello Auro Water, I would like product guidance.');
  const hasDirectContact = Boolean(
    siteConfig.contactPhone || siteConfig.contactEmail || whatsappHref
  );

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Identity */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <BrandMark className="h-9 w-9" />
              <span className="font-display text-lg font-bold text-white">Auro Water</span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Structured product catalogue for domestic RO systems, water purifiers, commercial and
              industrial RO plants, filtration spares, water softeners, and dispensers.
            </p>
          </div>

          {/* Column 2: Catalogue */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">Catalogue</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/products" className="transition-colors hover:text-white">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/categories" className="transition-colors hover:text-white">
                  Product Categories
                </Link>
              </li>
              <li>
                <Link to="/brands" className="transition-colors hover:text-white">
                  Brands
                </Link>
              </li>
              {/* B2B temporarily disabled
              <li>
                <Link to="/b2b" className="transition-colors hover:text-white">
                  B2B Services
                </Link>
              </li>
              */}
              <li>
                <Link to="/cart" className="transition-colors hover:text-white">
                  Cart &amp; COD Checkout
                </Link>
              </li>
              <li>
                <Link to="/auth/signin" className="transition-colors hover:text-white">
                  Sign In / Sign Up
                </Link>
              </li>
              <li>
                <Link to="/#buying-guide" className="transition-colors hover:text-white">
                  Buying Guidance
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="transition-colors hover:text-white">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Direct Contact (Strictly Configurable) */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">Contact</h2>
            {hasDirectContact ? (
              <ul className="mt-4 space-y-3 text-sm">
                {siteConfig.contactPhone && (
                  <li>
                    <a
                      href={`tel:${siteConfig.contactPhone.replace(/[^\d+]/g, '')}`}
                      className="inline-flex items-center gap-2 transition-colors hover:text-white"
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
                      className="inline-flex items-center gap-2 transition-colors hover:text-white"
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
                      className="inline-flex items-center gap-2 transition-colors hover:text-white"
                    >
                      <MessageCircle className="h-4 w-4 text-[#009B1C]" aria-hidden="true" />
                      <span>WhatsApp Enquiry</span>
                    </a>
                  </li>
                )}
                {siteConfig.businessAddress && (
                  <li className="flex items-start gap-2 text-slate-400">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8B8B8B]" aria-hidden="true" />
                    <span>{siteConfig.businessAddress}</span>
                  </li>
                )}
              </ul>
            ) : (
              <div className="mt-4 space-y-3 text-sm text-slate-400">
                <p>
                  Direct phone, email, and WhatsApp links can be enabled via environment variables.
                </p>
                <Link
                  to="/enquiry"
                  className="inline-flex items-center font-medium text-[#66A0FF] hover:text-white"
                >
                  Submit an online enquiry &rarr;
                </Link>
              </div>
            )}
          </div>

          {/* Column 4: Policies & Transparency */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
              Policies &amp; Info
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/privacy-policy" className="transition-colors hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-white">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link to="/catalogue-notice" className="transition-colors hover:text-white">
                  Catalogue &amp; Sample Data Notice
                </Link>
              </li>
              <li>
                <Link to="/sitemap.xml" className="transition-colors hover:text-white">
                  XML Sitemap
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Auro Water. All rights reserved.</p>
          <p>
            Product specifications and availability are confirmed upon enquiry.
          </p>
        </div>
      </div>
    </footer>
  );
}
