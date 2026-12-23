import React from 'react';

interface SectionHeaderProps {
  id: string;
  eyebrow: string;
  eyebrowTone?: 'blue' | 'green';
  titlePrefix: string;
  titleAccent: string;
  showWave?: boolean;
  rightSlot?: React.ReactNode;
}

export function SectionHeader({
  id,
  eyebrow,
  eyebrowTone = 'blue',
  titlePrefix,
  titleAccent,
  showWave = true,
  rightSlot,
}: SectionHeaderProps) {
  return (
    <div className="relative z-10 mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <p
          className={`text-[12px] font-bold uppercase tracking-[0.08em] sm:text-[12.5px] ${
            eyebrowTone === 'green' ? 'text-[#059669]' : 'text-[#007BFF]'
          }`}
        >
          {eyebrow}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-2.5">
          <h2
            id={id}
            className="font-display text-[20px] font-bold leading-snug tracking-tight text-[#0B2038] sm:text-[24px] lg:text-[26px]"
          >
            {titlePrefix}{' '}
            <span className="bg-gradient-to-r from-[#0056D6] via-[#007BFF] to-[#00C6FF] bg-clip-text text-transparent">
              {titleAccent}
            </span>
          </h2>

          {showWave && (
            <span aria-hidden="true" className="hidden w-16 overflow-hidden sm:inline-flex">
              <svg viewBox="0 0 88 12" fill="none" className="hsec-wave h-3 w-16 shrink-0">
                <defs>
                  <linearGradient id={`sh-wave-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#007BFF" />
                    <stop offset="100%" stopColor="#00C6FF" />
                  </linearGradient>
                </defs>
                <path
                  d="M2 6 C 8 2, 14 2, 20 6 C 26 10, 32 10, 38 6 C 44 2, 50 2, 56 6 C 62 10, 68 10, 74 6 C 80 2, 84 2, 86 6"
                  stroke={`url(#sh-wave-${id})`}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          )}
        </div>
      </div>

      {rightSlot && <div className="flex shrink-0 items-center gap-2">{rightSlot}</div>}
    </div>
  );
}
