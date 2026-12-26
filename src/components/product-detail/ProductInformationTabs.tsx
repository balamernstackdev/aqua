import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Award, CheckCircle2 } from 'lucide-react';
import {
  TechnicalSpecificationsTable,
  type GroupedSpecSection,
} from './TechnicalSpecificationsTable';
import { InstallationSupport } from './InstallationSupport';

type TabId = 'overview' | 'specifications' | 'support';

interface ProductInformationTabsProps {
  productName: string;
  productSlug: string;
  categoryName: string;
  brandName: string;
  shortDescription?: string | null;
  description?: string | null;
  geoSummary?: string | null;
  geoKeyFacts?: string[];
  highlights?: string[];
  useCases: string[];
  warrantyDetails?: string | null;
  serviceDetails?: string | null;
  groupedSpecs: GroupedSpecSection[];
  maintenanceSpecs: Array<{ label: string; value: string }>;
}

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'specifications', label: 'Technical Specifications' },
  { id: 'support', label: 'Installation & Support' },
];

export function ProductInformationTabs({
  productName,
  productSlug,
  categoryName,
  brandName,
  shortDescription,
  description,
  geoSummary,
  geoKeyFacts,
  highlights = [],
  useCases,
  warrantyDetails,
  serviceDetails,
  groupedSpecs,
  maintenanceSpecs,
}: ProductInformationTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const tablistRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    overview: null,
    specifications: null,
    support: null,
  });
  const [underline, setUnderline] = useState({ left: 0, width: 0 });

  const updateUnderline = useCallback(() => {
    const activeEl = tabRefs.current[activeTab];
    const listEl = tablistRef.current;
    if (!activeEl || !listEl) return;
    setUnderline({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
    });
  }, [activeTab]);

  useLayoutEffect(() => {
    updateUnderline();
  }, [updateUnderline]);

  useEffect(() => {
    window.addEventListener('resize', updateUnderline);
    return () => window.removeEventListener('resize', updateUnderline);
  }, [updateUnderline]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = TABS.findIndex((t) => t.id === activeTab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TABS[(idx + 1) % TABS.length].id;
      setActiveTab(next);
      tabRefs.current[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = TABS[(idx - 1 + TABS.length) % TABS.length].id;
      setActiveTab(prev);
      tabRefs.current[prev]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveTab(TABS[0].id);
      tabRefs.current[TABS[0].id]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      const last = TABS[TABS.length - 1].id;
      setActiveTab(last);
      tabRefs.current[last]?.focus();
    }
  };

  const paragraphs: string[] = [];
  const pushUnique = (text?: string | null) => {
    if (!text) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    if (
      paragraphs.some(
        (existing) =>
          existing.toLowerCase() === trimmed.toLowerCase() ||
          existing.toLowerCase().includes(trimmed.toLowerCase())
      )
    ) {
      return;
    }
    paragraphs.push(trimmed);
  };

  pushUnique(description);
  pushUnique(geoSummary);
  pushUnique(shortDescription);

  if (paragraphs.length === 0) {
    paragraphs.push(
      `${productName} by ${brandName} is engineered for reliable ${categoryName.toLowerCase()} performance.`
    );
  }

  return (
    <section
      aria-label="Product Information"
      className="pdp-fade-up mt-4 sm:mt-5"
      style={{ animationDelay: '100ms' }}
    >
      {/* Modern Underline-Style Navigation Tabs with animated 3px blue indicator */}
      <div className="border-b border-[#E2EFF7]">
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Product details tabs"
          onKeyDown={handleTabKeyDown}
          className="no-scrollbar relative flex items-center overflow-x-auto"
        >
          {TABS.map(({ id, label }, idx) => {
            const isActive = activeTab === id;
            return (
              <React.Fragment key={id}>
                {idx > 0 && (
                  <span
                    className="h-4 w-px shrink-0 bg-[#E2EFF7]"
                    aria-hidden="true"
                  />
                )}
                <button
                  ref={(el) => {
                    tabRefs.current[id] = el;
                  }}
                  id={`pdp-tab-${id}`}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  aria-controls={`pdp-panel-${id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex h-[48px] shrink-0 items-center whitespace-nowrap px-4 text-[14px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#007BFF] sm:h-[52px] sm:px-7 sm:text-[15px] ${
                    idx === 0 ? 'pl-1 sm:pl-2' : ''
                  } ${
                    isActive
                      ? 'font-semibold text-[#0066E6]'
                      : 'font-medium text-[#0B2038] hover:text-[#007BFF]'
                  }`}
                >
                  {label}
                </button>
              </React.Fragment>
            );
          })}

          {/* Sliding animated active underline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[3px] rounded-t-full bg-[#007BFF] transition-transform duration-300 ease-out"
            style={{
              width: `${underline.width}px`,
              transform: `translateX(${underline.left}px)`,
            }}
          />
        </div>
      </div>

      {/* Tab Content */}
      <div className="pt-5 sm:pt-6">
        {activeTab === 'overview' && (
          <div
            id="pdp-panel-overview"
            role="tabpanel"
            aria-labelledby="pdp-tab-overview"
            className="pdp-tab-enter grid gap-6 lg:grid-cols-12"
          >
            {/* Left: Overview description, Key Features & Recommended Applications */}
            <div className={highlights.length > 0 ? 'lg:col-span-7 xl:col-span-8' : 'lg:col-span-12'}>
              <h2 className="font-display text-[18px] font-bold tracking-tight text-[#0B2038] sm:text-[20px]">
                Product Overview
              </h2>

              <div className="mt-2.5 space-y-3 text-[14px] leading-[1.65] text-[#334155]">
                {paragraphs.map((para, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {para}
                  </p>
                ))}
              </div>

              {Array.isArray(geoKeyFacts) && geoKeyFacts.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#0056D6]">
                    Key Features
                  </h3>
                  <ul className="mt-2.5 grid gap-2 text-[14px] sm:grid-cols-2">
                    {geoKeyFacts.map((fact, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 font-medium text-[#0B2038]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#007BFF]"
                          aria-hidden="true"
                        />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {useCases.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#0056D6]">
                    Recommended Applications
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {useCases.map((uc) => (
                      <span
                        key={uc}
                        className="inline-flex items-center rounded-full border border-[#D6E8F5] bg-[#F5FAFF] px-3 py-1 text-[12.5px] font-semibold text-[#0B2038]"
                      >
                        {uc}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Product Highlights Card */}
            {highlights.length > 0 && (
              <div className="lg:col-span-5 xl:col-span-4">
                <div
                  className="rounded-[14px] border border-[#DCECF8] p-4 sm:p-5"
                  style={{
                    background:
                      'linear-gradient(160deg, #F7FBFF 0%, #EDF6FE 100%)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-[#007BFF]" strokeWidth={1.9} aria-hidden="true" />
                    <h3 className="font-display text-[17px] font-bold text-[#0B2038]">
                      Product Highlights
                    </h3>
                  </div>

                  <ul className="mt-3 space-y-2.5 text-[13.5px] leading-snug text-[#1E293B]">
                    {highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                          strokeWidth={2.1}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-[#0B2038]">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'specifications' && (
          <div
            id="pdp-panel-specifications"
            role="tabpanel"
            aria-labelledby="pdp-tab-specifications"
          >
            <TechnicalSpecificationsTable groups={groupedSpecs} />
          </div>
        )}

        {activeTab === 'support' && (
          <div
            id="pdp-panel-support"
            role="tabpanel"
            aria-labelledby="pdp-tab-support"
          >
            <InstallationSupport
              productName={productName}
              productSlug={productSlug}
              warrantyDetails={warrantyDetails}
              serviceDetails={serviceDetails}
              maintenanceSpecs={maintenanceSpecs}
            />
          </div>
        )}
      </div>
    </section>
  );
}
