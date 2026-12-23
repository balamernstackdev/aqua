import React from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getWhatsAppHref, siteConfig } from '@/lib/config';

interface FooterContactInfoProps {
  revealed: boolean;
  delayMs: number;
}

export function FooterContactInfo({ revealed, delayMs }: FooterContactInfoProps) {
  const whatsappHref = getWhatsAppHref('Hello Ultra Groups, I would like product guidance.');
  const mapsHref = `https://maps.google.com/?q=${encodeURIComponent(
    `${siteConfig.companyName}, ${siteConfig.businessAddress}`
  )}`;

  return (
    <div
      className={`min-w-0 pt-4 md:pt-0 ${revealed ? 'ftr-reveal' : 'opacity-0'}`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <h2 className="font-display text-[16px] font-semibold tracking-tight text-white md:text-[17px] lg:text-[18px]">
        Get in Touch
      </h2>
      <div
        aria-hidden="true"
        className={`mt-2 h-[3px] w-11 rounded-[5px] bg-gradient-to-r from-[#00D9FF] to-[#38E8FF] ${
          revealed ? 'ftr-accent-bar' : 'scale-x-0'
        }`}
        style={{ animationDelay: `${delayMs + 100}ms` }}
      />

      <ul className="mt-4 space-y-2.5 text-[13.5px] md:text-[14px]">
        {/* Verified Phone Numbers */}
        {siteConfig.contactPhones.map((phone) => (
          <li key={phone}>
            <a
              href={`tel:${phone.replace(/[^\d+]/g, '')}`}
              className="group inline-flex items-center gap-2.5 rounded text-[#D5E6F5] transition-colors hover:text-[#38E8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#031B34]"
            >
              <Phone
                className="h-[18px] w-[18px] shrink-0 text-[#00D9FF] transition-all duration-200 group-hover:rotate-12 group-hover:text-white"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap font-semibold text-white transition-colors group-hover:text-[#A5F3FF]">
                {phone}
              </span>
            </a>
          </li>
        ))}

        {/* Verified Email */}
        {siteConfig.contactEmail && (
          <li>
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="group inline-flex max-w-full items-center gap-2.5 rounded text-[#D5E6F5] transition-colors hover:text-[#38E8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#031B34]"
            >
              <Mail
                className="h-[18px] w-[18px] shrink-0 text-[#00D9FF] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:text-white"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <span className="min-w-0 break-all sm:break-normal">
                {siteConfig.contactEmail}
              </span>
            </a>
          </li>
        )}

        {/* Optional WhatsApp when configured */}
        {whatsappHref && (
          <li>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5 rounded text-[#D5E6F5] transition-colors hover:text-[#38E8FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
            >
              <MessageCircle
                className="h-[18px] w-[18px] shrink-0 text-[#00D9FF] transition-colors group-hover:text-white"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <span>WhatsApp Enquiry</span>
            </a>
          </li>
        )}

        {/* Clickable Registered Office Address (Google Maps) */}
        {siteConfig.businessAddress && (
          <li className="pt-1">
            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-2.5 rounded text-[13px] leading-relaxed text-[#D5E6F5] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#031B34] md:text-[13.5px]"
            >
              <MapPin
                className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#00D9FF] transition-all duration-200 group-hover:scale-110 group-hover:text-white"
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <address className="not-italic">
                <p className="font-semibold text-white">{siteConfig.companyName}</p>
                <p>{siteConfig.businessAddressLine1}</p>
                <p>{siteConfig.businessAddressLine2}</p>
              </address>
            </a>
          </li>
        )}
      </ul>
    </div>
  );
}
