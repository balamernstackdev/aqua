import React from 'react';
import { Award, CheckCircle2 } from 'lucide-react';

interface ProductHighlightsProps {
  highlights: string[];
}

export function ProductHighlights({ highlights }: ProductHighlightsProps) {
  if (!highlights || highlights.length === 0) return null;

  return (
    <section
      aria-label="Product Highlights"
      className="pdp-fade-up relative flex h-full flex-col overflow-hidden rounded-[14px] border border-[#D6E8F5] p-4 pb-12 shadow-[0_8px_24px_-18px_rgba(0,86,214,0.22)] sm:p-5 sm:pb-14"
      style={{
        background:
          'linear-gradient(180deg, #F5FBFF 0%, #EAF7FF 62%, #DCF2FF 100%)',
      }}
    >
      {/* Header (20px heading) */}
      <div className="relative z-10 flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-white text-[#007BFF] shadow-[0_2px_8px_-4px_rgba(0,123,255,0.35)] ring-1 ring-[#D6E8F5]">
          <Award className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
        </div>
        <h2 className="font-display text-[18px] font-semibold tracking-tight text-[#0B2038] sm:text-[20px]">
          Product Highlights
        </h2>
      </div>

      {/* Verified Highlights List (13-14px text, 16px check icon, 8px row gap) */}
      <ul className="pdp-body relative z-10 mt-3 space-y-2 text-[#1E293B]">
        {highlights.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span className="font-medium text-[#0B2038]">{item}</span>
          </li>
        ))}
      </ul>

      {/* Animated decorative water waves & splashes along bottom edge */}
      <svg
        aria-hidden="true"
        viewBox="0 0 420 68"
        preserveAspectRatio="none"
        fill="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full overflow-visible sm:h-14"
      >
        <path
          className="pdp-wave-back"
          d="M-30 40 C 45 18, 120 56, 210 34 C 295 14, 360 48, 450 24 L 450 68 L -30 68 Z"
          fill="#7DD3FC"
          fillOpacity="0.38"
        />
        <path
          className="pdp-wave-front"
          d="M-30 48 C 60 32, 150 62, 245 40 C 325 22, 380 50, 450 30 L 450 68 L -30 68 Z"
          fill="#00C6FF"
          fillOpacity="0.26"
        />
        <path
          className="pdp-wave-back"
          d="M270 50 C 320 30, 365 38, 415 16"
          stroke="#FFFFFF"
          strokeOpacity="0.86"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle
          className="pdp-drop-bead"
          cx="378"
          cy="18"
          r="2.8"
          fill="#0088CC"
          fillOpacity="0.45"
        />
        <circle
          className="pdp-drop-bob"
          cx="394"
          cy="10"
          r="2.2"
          fill="#00C6FF"
          fillOpacity="0.65"
        />
      </svg>
    </section>
  );
}
