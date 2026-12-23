import React, { useRef } from 'react';
import { Edit3, Mail, Phone } from 'lucide-react';
import { AnimatedWaterWave } from './AnimatedWaterWave';

interface AccountProfileBannerProps {
  fullName: string;
  email: string;
  mobileNumber: string;
  initials: string;
  onEditProfile: () => void;
}

export function AccountProfileBanner({
  fullName,
  email,
  mobileNumber,
  initials,
  onEditProfile,
}: AccountProfileBannerProps) {
  const bannerRef = useRef<HTMLElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const rippleRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const lastRippleRef = useRef(0);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    const el = bannerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
      active: true,
    };

    const now = performance.now();
    if (now - lastRippleRef.current > 420 && nx > 0.05) {
      lastRippleRef.current = now;
      rippleRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
        t: now,
      };
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0, active: false };
  };

  return (
    <section
      ref={bannerRef}
      aria-label="Customer profile summary"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="acct-fade-up relative overflow-hidden rounded-[16px] border border-[#0B3D6B] p-4 shadow-[0_16px_38px_-18px_rgba(3,27,52,0.58)] sm:min-h-[152px] sm:rounded-[18px] sm:p-6"
      style={{
        background:
          'linear-gradient(112deg, #031B34 0%, #062D54 44%, #084880 78%, #0A63A6 100%)',
      }}
    >
      {/* Continuous HTML5 Canvas liquid water wave + bubbles + sparkles (z-1) */}
      <AnimatedWaterWave pointerRef={pointerRef} rippleRef={rippleRef} />

      {/* Protective dark left readability scrim so customer info is always sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-[72%] bg-gradient-to-r from-[#031B34]/80 via-[#042342]/45 to-transparent sm:w-[62%]"
      />

      {/* Foreground Content (z-10, stationary & crisp) */}
      <div className="relative z-10 flex flex-col justify-between gap-4 sm:min-h-[104px] sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-5">
          {/* Glowing Circular Avatar */}
          <div className="group/av relative shrink-0">
            <div
              aria-hidden="true"
              className="acct-avatar-ring absolute -inset-[3px] rounded-full bg-gradient-to-tr from-[#00D9FF] via-[#A5F3FF] to-[#007BFF] opacity-85 blur-[1px]"
            />
            <div
              aria-hidden="true"
              className="relative flex h-[54px] w-[54px] items-center justify-center rounded-full border-2 border-white/85 bg-gradient-to-br from-[#007BFF] via-[#0056D6] to-[#031B34] font-display text-[19px] font-bold tracking-tight text-white shadow-[0_6px_18px_rgba(0,217,255,0.35)] transition-transform duration-300 ease-out group-hover/av:scale-[1.04] sm:h-[76px] sm:w-[76px] sm:text-[26px]"
            >
              {initials}
            </div>
          </div>

          {/* Name + Contact Info */}
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-[18px] font-bold leading-snug tracking-tight text-white sm:text-[22px]">
              {fullName}
            </h2>
            <div className="mt-1 flex flex-col gap-1 text-[12px] text-[#D8EEFF] sm:mt-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-1 sm:text-[13.5px]">
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#7DD3FC]" aria-hidden="true" />
                <span className="min-w-0 break-words [overflow-wrap:anywhere]">{email}</span>
              </span>
              {mobileNumber && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#7DD3FC]" aria-hidden="true" />
                  <span>{mobileNumber}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* White Edit Profile CTA */}
        <button
          type="button"
          onClick={onEditProfile}
          className="group/edit inline-flex h-[40px] w-full shrink-0 items-center justify-center gap-2 rounded-[10px] border border-white/90 bg-white px-4 text-[13px] font-semibold text-[#0B2038] shadow-[0_8px_20px_-8px_rgba(3,27,52,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EAF7FF] hover:text-[#0056D6] hover:shadow-[0_12px_24px_-8px_rgba(0,217,255,0.45)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#031B34] sm:h-[42px] sm:w-auto sm:text-[13.5px]"
        >
          <Edit3
            className="h-3.5 w-3.5 text-[#007BFF] transition-transform duration-200 group-hover/edit:-rotate-12 group-hover/edit:scale-110"
            aria-hidden="true"
          />
          <span>Edit Profile</span>
        </button>
      </div>
    </section>
  );
}
