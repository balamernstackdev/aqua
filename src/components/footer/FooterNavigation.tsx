import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { FooterAccordion } from './FooterAccordion';

export interface FooterNavLinkItem {
  label: string;
  to: string;
  highlight?: boolean;
}

interface FooterNavigationColumnProps {
  title: string;
  ariaLabel: string;
  links: FooterNavLinkItem[];
  revealed: boolean;
  delayMs: number;
}

function NavLinksList({ links }: { links: FooterNavLinkItem[] }) {
  return (
    <ul className="space-y-2.5 text-[13.5px] leading-[1.6] md:space-y-3 md:text-[14.5px]">
      {links.map((item) => (
        <li key={`${item.to}-${item.label}`}>
          {item.highlight ? (
            <Link
              to={item.to}
              className="group inline-flex items-center gap-1.5 rounded font-semibold text-[#00D9FF] transition-colors hover:text-[#A5F3FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#031B34]"
            >
              <span>{item.label}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <Link
              to={item.to}
              className="ftr-nav-link rounded text-[#D5E6F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#031B34]"
            >
              {item.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export function FooterNavigationColumn({
  title,
  ariaLabel,
  links,
  revealed,
  delayMs,
}: FooterNavigationColumnProps) {
  return (
    <>
      {/* Mobile Expandable Accordion */}
      <FooterAccordion title={title}>
        <nav aria-label={ariaLabel}>
          <NavLinksList links={links} />
        </nav>
      </FooterAccordion>

      {/* Tablet & Desktop Column */}
      <nav
        aria-label={ariaLabel}
        className={`hidden min-w-0 md:block ${revealed ? 'ftr-reveal' : 'opacity-0'}`}
        style={{ animationDelay: `${delayMs}ms` }}
      >
        <h2 className="font-display text-[17px] font-semibold tracking-tight text-white lg:text-[18px]">
          {title}
        </h2>
        <div
          aria-hidden="true"
          className={`mt-2 h-[3px] w-11 rounded-[5px] bg-gradient-to-r from-[#00D9FF] to-[#38E8FF] ${
            revealed ? 'ftr-accent-bar' : 'scale-x-0'
          }`}
          style={{ animationDelay: `${delayMs + 100}ms` }}
        />
        <div className="mt-4">
          <NavLinksList links={links} />
        </div>
      </nav>
    </>
  );
}
