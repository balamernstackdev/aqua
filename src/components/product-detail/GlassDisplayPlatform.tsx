import React from 'react';

interface GlassDisplayPlatformProps {
  className?: string;
}

/**
 * Realistic 3D cylindrical glass podium positioned cleanly beneath the product.
 * Renders separate ambient shadow, curved transparent glass side wall,
 * elliptical glossy top surface, and subtle cyan LED edge highlight.
 */
export function GlassDisplayPlatform({ className = '' }: GlassDisplayPlatformProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-[6%] mx-auto w-[84%] max-w-[460px] select-none ${className}`}
    >
      {/* Ambient soft shadow underneath podium on the reflective floor */}
      <div
        className="mx-auto h-[16px] w-[96%] rounded-[50%]"
        style={{
          transform: 'translateY(34px)',
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(0, 86, 214, 0.24) 0%, rgba(0, 136, 204, 0.12) 48%, rgba(0, 136, 204, 0) 76%)',
        }}
      />

      {/* Curved cylindrical glass podium assembly */}
      <div className="relative h-[44px] w-full sm:h-[50px]">
        {/* Front curved glass cylinder wall (thickness: 18–22px visible height) */}
        <div
          className="absolute inset-x-0 bottom-0 h-[34px] overflow-hidden rounded-b-[50%] sm:h-[38px]"
          style={{
            borderBottom: '1.5px solid rgba(0, 180, 238, 0.65)',
            borderLeft: '1px solid rgba(255, 255, 255, 0.65)',
            borderRight: '1px solid rgba(255, 255, 255, 0.65)',
            background:
              'linear-gradient(90deg, rgba(163, 224, 249, 0.72) 0%, rgba(232, 248, 255, 0.88) 18%, rgba(186, 234, 255, 0.68) 48%, rgba(226, 247, 255, 0.9) 76%, rgba(135, 208, 244, 0.78) 100%)',
            boxShadow:
              'inset 0 -4px 10px rgba(0, 142, 214, 0.35), inset 0 2px 6px rgba(255, 255, 255, 0.9), 0 8px 18px -10px rgba(0, 86, 214, 0.42)',
          }}
        >
          {/* Subtle vertical glass refraction streaks */}
          <div
            className="absolute inset-y-0 left-[14%] w-[10%] opacity-65"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.85) 50%, transparent 100%)',
            }}
          />
          <div
            className="absolute inset-y-0 right-[18%] w-[6%] opacity-50"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.8) 50%, transparent 100%)',
            }}
          />
          {/* Bottom cyan LED rim glow */}
          <div
            className="pdp-platform-glow absolute inset-x-[4%] bottom-[1px] h-[2.5px] rounded-full"
            style={{
              background:
                'linear-gradient(90deg, rgba(0, 198, 255, 0.1) 0%, rgba(0, 217, 255, 0.9) 35%, rgba(255, 255, 255, 0.95) 50%, rgba(0, 217, 255, 0.9) 65%, rgba(0, 198, 255, 0.1) 100%)',
            }}
          />
        </div>

        {/* Elliptical glossy top surface */}
        <div
          className="absolute inset-x-0 top-0 h-[28px] rounded-[50%] sm:h-[32px]"
          style={{
            border: '1.5px solid rgba(255, 255, 255, 0.95)',
            background:
              'radial-gradient(ellipse at 50% 42%, #FFFFFF 0%, #EFFAFF 48%, #CBEFFF 82%, #A6E0FA 100%)',
            boxShadow:
              'inset 0 -3px 8px rgba(0, 146, 214, 0.22), 0 1px 0 rgba(125, 211, 252, 0.7)',
          }}
        >
          {/* Specular ring highlight inside top ellipse */}
          <div
            className="absolute inset-[3px] rounded-[50%]"
            style={{
              border: '1px solid rgba(255, 255, 255, 0.7)',
              background:
                'linear-gradient(115deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 45%, rgba(125,211,252,0.18) 100%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
