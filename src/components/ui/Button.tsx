import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../utils/helpers';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'accent';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

type ButtonProps = BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    to?: never;
  };

type LinkButtonProps = BaseProps & {
  to: string;
  onClick?: () => void;
  'aria-label'?: string;
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[#111214] text-[#F7F7F5] hover:bg-[#272A30] border border-transparent',
  secondary: 'bg-transparent text-current border border-current/25 hover:border-current/60',
  ghost: 'bg-transparent text-current hover:bg-black/5',
  accent: 'bg-[#D45B35] text-white hover:bg-[#BA4925] border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm',
};

export const Button: React.FC<ButtonProps | LinkButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...rest
}) => {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium tracking-tight transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );

  if ('to' in rest && typeof rest.to === 'string') {
    return (
      <Link to={rest.to} onClick={rest.onClick} aria-label={rest['aria-label']} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
};
