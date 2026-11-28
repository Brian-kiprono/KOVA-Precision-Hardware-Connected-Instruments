import React from 'react';
import { cn } from '../../utils/helpers';

interface SectionHeadingProps {
  kicker?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  dark?: boolean;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  kicker,
  title,
  description,
  align = 'left',
  dark = false,
  className,
}) => {
  return (
    <div
      className={cn(
        align === 'center' ? 'mx-auto text-center max-w-2xl' : 'max-w-2xl',
        className
      )}
    >
      {kicker && (
        <p className={cn('text-xs font-mono-tech tracking-wider', dark ? 'text-[#D45B35]' : 'text-[#D45B35]')}>
          {kicker}
        </p>
      )}
      <h2
        className={cn(
          'mt-2.5 font-display text-[clamp(1.85rem,3.3vw,2.65rem)] font-semibold leading-[1.12] tracking-[-0.025em]',
          dark ? 'text-[#F4F4F2]' : 'text-[#111214]'
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            'mt-4 text-base leading-relaxed',
            dark ? 'text-[#9CA1AA]' : 'text-[#5A5E66]'
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
};
