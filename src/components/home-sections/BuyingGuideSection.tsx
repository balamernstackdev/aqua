import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Droplets, Filter, ShieldCheck } from 'lucide-react';
import { AnimatedWaterBackground } from './AnimatedWaterBackground';
import { BuyingGuideCard, type BuyingGuideStepItem } from './BuyingGuideCard';
import { SectionHeader } from './SectionHeader';
import { StepConnector } from './StepConnector';

const BUYING_GUIDE_STEPS: BuyingGuideStepItem[] = [
  {
    stepNumber: 1,
    title: 'Check Source Water & TDS',
    description:
      'Test your source water and TDS levels to determine the appropriate purification technology.',
    icon: Filter,
    accent: 'ocean',
  },
  {
    stepNumber: 2,
    title: 'Match LPH Capacity',
    description:
      'Select the appropriate purification capacity based on daily water consumption.',
    icon: Droplets,
    accent: 'emerald',
  },
  {
    stepNumber: 3,
    title: 'Plan Pre-Treatment',
    description:
      'Choose suitable sediment, carbon, or iron-removal filters to protect your RO system.',
    icon: ShieldCheck,
    accent: 'royal',
  },
  {
    stepNumber: 4,
    title: 'Confirm Spares & Service',
    description:
      'Verify compatible consumables, replacement filters, and service availability.',
    icon: CheckCircle2,
    accent: 'green',
  },
];

export function BuyingGuideSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined' || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          el.dataset.inview = entry.isIntersecting ? 'true' : 'false';
          if (entry.isIntersecting) setRevealed(true);
        }
      },
      { threshold: 0.08, rootMargin: '60px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="buying-guide"
      data-inview="true"
      aria-labelledby="buying-guide-heading"
      className="mx-auto max-w-[1440px] px-4 pt-7 pb-4 md:px-5 sm:pt-8 lg:px-6 xl:px-8"
    >
      <div
        className="relative overflow-hidden rounded-[20px] border border-[#CBE8FA] p-4 shadow-[0_12px_32px_-20px_rgba(0,86,214,0.2)] sm:p-5 lg:p-6 xl:p-7"
        style={{
          background:
            'linear-gradient(148deg, #F4FBFF 0%, #EAF7FF 52%, #DCF3FF 100%)',
        }}
      >
        <AnimatedWaterBackground variant="buying-guide" />

        <SectionHeader
          id="buying-guide-heading"
          eyebrow="Buying Guide"
          eyebrowTone="green"
          titlePrefix="How to Choose the Right"
          titleAccent="Water Treatment System"
          showWave
        />

        {/* 4-step horizontal cards with circular arrow connectors on desktop, responsive 2-col on tablet/large mobile, 1-col on narrow */}
        <div className="relative z-10 grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2 sm:gap-3.5 lg:flex lg:items-stretch lg:gap-1.5">
          {BUYING_GUIDE_STEPS.map((step, idx) => (
            <React.Fragment key={step.stepNumber}>
              <BuyingGuideCard step={step} index={idx} revealed={revealed} />
              {idx < BUYING_GUIDE_STEPS.length - 1 && (
                <StepConnector delayIndex={idx} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
