import React from 'react';

export type BuyingGuideAccent = 'ocean' | 'emerald' | 'royal' | 'green';

export interface BuyingGuideStepItem {
  stepNumber: number;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  accent: BuyingGuideAccent;
}

interface BuyingGuideCardProps {
  step: BuyingGuideStepItem;
  index: number;
  revealed: boolean;
}

const ACCENT_STYLES: Record<
  BuyingGuideAccent,
  {
    iconBg: string;
    iconColor: string;
    iconRing: string;
    bottomBar: string;
  }
> = {
  ocean: {
    iconBg: 'linear-gradient(145deg, #E8F8FF 0%, #CBEFFF 100%)',
    iconColor: 'text-[#007BFF]',
    iconRing: 'ring-[#BAE6FD]',
    bottomBar: 'linear-gradient(90deg, #00C6FF 0%, #007BFF 100%)',
  },
  emerald: {
    iconBg: 'linear-gradient(145deg, #ECFDF5 0%, #D1FAE5 100%)',
    iconColor: 'text-[#059669]',
    iconRing: 'ring-[#A7F3D0]',
    bottomBar: 'linear-gradient(90deg, #10B981 0%, #059669 100%)',
  },
  royal: {
    iconBg: 'linear-gradient(145deg, #EFF6FF 0%, #DBEAFE 100%)',
    iconColor: 'text-[#0056D6]',
    iconRing: 'ring-[#BFDBFE]',
    bottomBar: 'linear-gradient(90deg, #007BFF 0%, #0056D6 100%)',
  },
  green: {
    iconBg: 'linear-gradient(145deg, #F0FDF4 0%, #DCFCE7 100%)',
    iconColor: 'text-[#16A34A]',
    iconRing: 'ring-[#BBF7D0]',
    bottomBar: 'linear-gradient(90deg, #22C55E 0%, #16A34A 100%)',
  },
};

export function BuyingGuideCard({ step, index, revealed }: BuyingGuideCardProps) {
  const Icon = step.icon;
  const theme = ACCENT_STYLES[step.accent];

  return (
    <div
      className={`min-w-0 flex-1 ${revealed ? 'hsec-reveal' : 'opacity-0'}`}
      style={{ animationDelay: `${index * 85}ms` }}
    >
      <div
        className="hsec-guide-card group flex h-full min-h-[104px] items-start gap-2.5 overflow-hidden rounded-[12px] border border-[#D6E8F5] p-3 shadow-[0_8px_22px_-16px_rgba(11,32,56,0.18)] sm:min-h-[124px] sm:gap-3.5 sm:rounded-[14px] sm:p-4"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(242,250,255,0.95) 100%)',
        }}
      >
        {/* Left Icon Container */}
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] shadow-[0_6px_14px_-8px_rgba(0,86,214,0.3)] ring-1 sm:h-12 sm:w-12 sm:rounded-[12px] ${theme.iconRing} ${theme.iconColor}`}
          style={{ background: theme.iconBg }}
        >
          <Icon
            className="hsec-icon-float h-[22px] w-[22px] sm:h-6 sm:w-6"
            strokeWidth={2}
            aria-hidden="true"
          />
        </div>

        {/* Right Title & Description */}
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[13.5px] font-bold leading-snug text-[#0B2038] sm:text-[15.5px]">
            {step.stepNumber}. {step.title}
          </h3>
          <p className="mt-1 text-[12px] leading-[1.45] text-[#475569] sm:mt-1.5 sm:text-[13.5px] sm:leading-[1.5]">
            {step.description}
          </p>
        </div>

        {/* Animated bottom accent border */}
        <span
          aria-hidden="true"
          className="hsec-guide-accent pointer-events-none absolute inset-x-3 bottom-0 h-[3px] rounded-full"
          style={{ background: theme.bottomBar }}
        />
      </div>
    </div>
  );
}
