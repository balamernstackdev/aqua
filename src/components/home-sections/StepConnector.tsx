import React from 'react';
import { ArrowRight } from 'lucide-react';

interface StepConnectorProps {
  delayIndex?: number;
}

export function StepConnector({ delayIndex = 0 }: StepConnectorProps) {
  return (
    <div
      aria-hidden="true"
      className="hidden shrink-0 items-center justify-center self-center px-1 lg:flex"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#CBE8FA] bg-white text-[#007BFF] shadow-[0_4px_12px_-4px_rgba(0,123,255,0.32)]">
        <ArrowRight
          className="hsec-arrow-nudge h-3.5 w-3.5"
          style={{ animationDelay: `${delayIndex * 0.35}s` }}
          strokeWidth={2.3}
        />
      </span>
    </div>
  );
}
