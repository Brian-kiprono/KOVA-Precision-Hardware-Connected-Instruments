import React from 'react';

interface LoaderProps {
  label?: string;
  dark?: boolean;
}

export const Loader: React.FC<LoaderProps> = ({ label = 'Preparing view' }) => {
  return (
    <div
      className="flex min-h-[260px] w-full flex-col items-center justify-center gap-3 bg-[#F4F3EE] text-[#111214]"
      role="status"
      aria-live="polite"
    >
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-black/15 border-t-[#111214]" />
      <span className="text-xs font-mono-tech tracking-wider text-[#5A5E66]">{label}</span>
    </div>
  );
};
