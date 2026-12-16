import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-9 w-9' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Clean geometric water-drop emblem using the sampled palette */}
      <rect x="2" y="2" width="16" height="16" rx="4" fill="#0061FE" />
      <path d="M10 5.5L14.5 10L10 14.5L5.5 10L10 5.5Z" fill="#FFFFFF" />
      <rect x="22" y="2" width="16" height="16" rx="8" fill="#EEF4FF" stroke="#0061FE" strokeWidth="1.5" />
      <circle cx="27" cy="10" r="2.2" fill="#FFD101" />
      <circle cx="33" cy="10" r="2.2" fill="#009B1C" />
      <path
        d="M2 22H18V30C18 34.4183 14.4183 38 10 38C5.58172 38 2 34.4183 2 30V22Z"
        fill="#009B1C"
      />
      <path
        d="M22 22H38V26C38 32.6274 32.6274 38 26 38H22V22Z"
        fill="#0061FE"
      />
      <circle cx="30" cy="30" r="3" fill="#FF4208" />
    </svg>
  );
}
