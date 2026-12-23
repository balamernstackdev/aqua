import React, { useState } from 'react';
import { CheckCircle2, Info, Settings, Wrench } from 'lucide-react';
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
  useCases: string[];
  warrantyDetails?: string | null;
  serviceDetails?: string | null;
  groupedSpecs: GroupedSpecSection[];
  maintenanceSpecs: Array<{ label: string; value: string }>;
}

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: Info },
  { id: 'specifications', label: 'Technical Specifications', icon: Settings },
  { id: 'support', label: 'Installation & Support', icon: Wrench },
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
  useCases,
  warrantyDetails,
  serviceDetails,
  groupedSpecs,
  maintenanceSpecs,
}: ProductInformationTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = TABS.findIndex((t) => t.id === activeTab);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveTab(TABS[(idx + 1) % TABS.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab(TABS[(idx - 1 + TABS.length) % TABS.length].id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveTab(TABS[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveTab(TABS[TABS.length - 1].id);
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
      className="pdp-fade-up flex h-full flex-col overflow-hidden rounded-[14px] border border-[#D6E8F5] bg-white shadow-[0_8px_24px_-18px_rgba(0,86,214,0.2)]"
      style={{ animationDelay: '80ms' }}
    >
      {/* Horizontally scrollable tab bar (40–42px tab height, 13–14px font, 16px icon) */}
      <div
        role="tablist"
        aria-label="Product details tabs"
        onKeyDown={handleTabKeyDown}
        className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-[#E2EFF9] bg-[#F8FBFF] px-4 py-2.5 sm:px-5"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              id={`pdp-tab-${id}`}
              role="tab"
              type="button"
              aria-selected={isActive}
              aria-controls={`pdp-panel-${id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveTab(id)}
              className={`inline-flex h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-[10px] px-3.5 text-[13px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007BFF] sm:h-[42px] sm:px-4 sm:text-[14px] ${
                isActive
                  ? 'bg-gradient-to-r from-[#007BFF] to-[#0056D6] text-white shadow-[0_6px_16px_-8px_rgba(0,86,214,0.65)]'
                  : 'border border-[#D6E8F5] bg-white text-[#0B2038] hover:border-[#7DD3FC] hover:bg-[#EAF7FF]/70 hover:text-[#0056D6]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-[#007BFF]'}`}
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels (16–20px content padding) */}
      <div className="relative flex-1">
        {activeTab === 'overview' && (
          <div
            id="pdp-panel-overview"
            role="tabpanel"
            aria-labelledby="pdp-tab-overview"
            className="pdp-tab-enter relative h-full overflow-hidden p-4 sm:p-5"
            style={{
              background:
                'linear-gradient(135deg, #FFFFFF 0%, #F7FBFF 56%, #E5F5FF 100%)',
            }}
          >
            {/* Animated water ripple, falling droplet & green leaves illustration on the right */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 right-0 z-0 h-36 w-52 opacity-60 sm:opacity-85"
            >
              <svg viewBox="0 0 280 180" fill="none" className="h-full w-full overflow-visible">
                <ellipse
                  className="pdp-ripple-ring"
                  style={{ animationDelay: '0.9s' }}
                  cx="188"
                  cy="132"
                  rx="82"
                  ry="24"
                  stroke="#7DD3FC"
                  strokeWidth="2"
                  strokeOpacity="0.7"
                />
                <ellipse
                  className="pdp-ripple-ring"
                  style={{ animationDelay: '0.45s' }}
                  cx="188"
                  cy="132"
                  rx="58"
                  ry="16"
                  stroke="#38BDF8"
                  strokeWidth="2"
                  strokeOpacity="0.78"
                />
                <ellipse
                  className="pdp-ripple-ring"
                  style={{ animationDelay: '0s' }}
                  cx="188"
                  cy="132"
                  rx="34"
                  ry="9.5"
                  stroke="#0088CC"
                  strokeWidth="2.2"
                  strokeOpacity="0.75"
                />
                <g className="pdp-drop-bob">
                  <path
                    d="M188 86 C 188 86, 178 108, 178 118 C 178 124, 182.5 128, 188 128 C 193.5 128, 198 124, 198 118 C 198 108, 188 86, 188 86 Z"
                    fill="url(#pdpDropGrad)"
                  />
                </g>
                <g className="pdp-drop-bead">
                  <circle cx="188" cy="70" r="5" fill="#00C6FF" fillOpacity="0.82" />
                  <circle cx="186.5" cy="68.5" r="1.5" fill="#FFFFFF" />
                </g>
                <path
                  className="pdp-svg-leaf-l"
                  d="M72 152 C 82 140, 102 142, 114 152 C 100 162, 82 162, 72 152 Z"
                  fill="#22C55E"
                  fillOpacity="0.9"
                />
                <path
                  className="pdp-svg-leaf-r"
                  d="M236 62 C 244 46, 260 40, 272 44 C 266 58, 250 66, 236 62 Z"
                  fill="#16A34A"
                  fillOpacity="0.9"
                />
                <defs>
                  <linearGradient id="pdpDropGrad" x1="188" y1="86" x2="188" y2="128" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#00C6FF" />
                    <stop offset="1" stopColor="#007BFF" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* Foreground text content (18px heading, 14px description, 1.6 line-height) */}
            <div className="relative z-10 max-w-2xl">
              <h2 className="pdp-subsection-heading font-display tracking-tight text-[#007BFF]">
                At a Glance
              </h2>

              <div className="pdp-body mt-2 space-y-2.5 text-[#334155]">
                {paragraphs.map((para, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {para}
                  </p>
                ))}
              </div>

              {Array.isArray(geoKeyFacts) && geoKeyFacts.length > 0 && (
                <div className="mt-4">
                  <h3 className="pdp-label font-semibold uppercase tracking-wider text-[#0056D6]">
                    Key Features
                  </h3>
                  <ul className="pdp-body mt-2 grid gap-1.5 sm:grid-cols-2">
                    {geoKeyFacts.map((fact, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 font-medium text-[#0B2038]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                          aria-hidden="true"
                        />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {useCases.length > 0 && (
                <div className="mt-4">
                  <h3 className="pdp-label font-semibold uppercase tracking-wider text-[#0056D6]">
                    Recommended Applications
                  </h3>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {useCases.map((uc) => (
                      <span
                        key={uc}
                        className="pdp-label inline-flex items-center rounded-[8px] border border-[#D6E8F5] bg-white/90 px-2.5 py-1 font-semibold text-[#0B2038]"
                      >
                        {uc}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'specifications' && (
          <div
            id="pdp-panel-specifications"
            role="tabpanel"
            aria-labelledby="pdp-tab-specifications"
            className="p-4 sm:p-5"
          >
            <TechnicalSpecificationsTable groups={groupedSpecs} />
          </div>
        )}

        {activeTab === 'support' && (
          <div
            id="pdp-panel-support"
            role="tabpanel"
            aria-labelledby="pdp-tab-support"
            className="p-4 sm:p-5"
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
