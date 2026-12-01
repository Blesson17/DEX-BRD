import React from 'react';

interface ColakinLogoProps {
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: {
    icon: 26,
    title: 'text-[17px] leading-[20px]',
    subtitle: 'text-[10px]',
    gap: 'gap-2',
  },
  md: {
    icon: 32,
    title: 'text-[20px] leading-[22px]',
    subtitle: 'text-[11px]',
    gap: 'gap-2.5',
  },
  lg: {
    icon: 36,
    title: 'text-[24px] leading-[26px]',
    subtitle: 'text-[12px]',
    gap: 'gap-3',
  },
} as const;

export const ColakinLogo: React.FC<ColakinLogoProps> = ({
  size = 'md',
  subtitle,
  showWordmark = true,
  className = '',
}) => {
  const cfg = SIZE_MAP[size];

  return (
    <div className={`inline-flex items-center ${cfg.gap} select-none ${className}`}>
      {/* Colakin Connected-Node Brand Mark */}
      <svg
        width={cfg.icon}
        height={cfg.icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Connectors */}
        <line
          x1="25"
          y1="9"
          x2="40"
          y2="26"
          stroke="#FBBC12"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="4.8"
          y1="29"
          x2="13.5"
          y2="23.5"
          stroke="#FBBC12"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <line
          x1="13.5"
          y1="23.5"
          x2="24"
          y2="28.5"
          stroke="#FBBC12"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <line
          x1="24"
          y1="28.5"
          x2="40"
          y2="26"
          stroke="#FBBC12"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1="24"
          y1="28.5"
          x2="24"
          y2="41.5"
          stroke="#FBBC12"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Nodes */}
        <circle cx="25" cy="9" r="7.8" fill="#FBBC12" />
        <circle cx="40" cy="26" r="7.8" fill="#FBBC12" />
        <circle cx="13.5" cy="23.5" r="4.3" fill="#FBBC12" />
        <circle cx="4.8" cy="29" r="2.7" fill="#FBBC12" />
        <circle cx="24" cy="28.5" r="4.8" fill="#FBBC12" />
        <circle cx="24" cy="41.5" r="3.8" fill="#FBBC12" />
      </svg>

      {showWordmark && (
        <div className="flex flex-col min-w-0">
          <span
            className={`font-display font-bold tracking-[-0.025em] text-colakin-blue ${cfg.title}`}
          >
            Colakin
          </span>
          {subtitle && (
            <span
              className={`${cfg.subtitle} text-text-muted leading-tight font-medium tracking-[-0.01em] truncate`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export const DexPlatformBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-container-low border border-surface-border/70 select-none ${className}`}
    title="Colakin DeX Revenue Intelligence"
  >
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M4 5.5L20 12L4 18.5V5.5Z"
        stroke="#2047AC"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M4 5.5L13.5 12L4 18.5"
        stroke="#FBBC12"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M13.5 12H20" stroke="#2047AC" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
    <span className="font-display text-[13px] font-bold tracking-[-0.02em] text-colakin-blue">
      DeX
    </span>
    <span className="text-[11px] font-semibold text-text-muted">Sales</span>
  </div>
);
