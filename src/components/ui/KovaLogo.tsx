import React from 'react';
import { cn } from '../../utils/helpers';

interface KovaLogoProps {
  size?: 'sm' | 'md';
  showWordmark?: boolean;
  className?: string;
}

export const KovaLogo: React.FC<KovaLogoProps> = ({
  size = 'md',
  showWordmark = true,
  className,
}) => {
  const iconDim = size === 'sm' ? 'h-6 w-6' : 'h-7 w-7';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={cn(iconDim, 'shrink-0')}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#111214" />
        <path d="M20 17V47" stroke="#F7F7F5" strokeWidth="5.5" strokeLinecap="round" />
        <path
          d="M43 17L24.5 32L43 47"
          stroke="#F7F7F5"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="45.5" cy="18.5" r="4" fill="#D45B35" />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            'font-display font-bold tracking-[0.18em] text-[#111214]',
            size === 'sm' ? 'text-base' : 'text-lg'
          )}
        >
          KOVA
        </span>
      )}
    </span>
  );
};
