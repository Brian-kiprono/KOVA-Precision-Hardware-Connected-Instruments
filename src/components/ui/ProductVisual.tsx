import React, { useState } from 'react';
import { Product } from '../../types/product';

interface ProductVisualProps {
  product: Product;
  finishHex?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  finishHex,
  className = '',
  imgClassName = '',
  priority = false,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!product.heroImage || hasError) {
    const accentColor = finishHex || product.finishes[0]?.hex || '#2C3037';
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-[#EAE7E0] text-[#111214] ${className}`}
        role="img"
        aria-label={`${product.name} architectural illustration`}
      >
        <svg
          viewBox="0 0 640 480"
          className="h-full w-full max-h-full select-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`chassis-${product.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.95" />
              <stop offset="100%" stopColor="#14161A" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id={`screen-${product.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#111318" />
              <stop offset="60%" stopColor="#1A1E26" />
              <stop offset="100%" stopColor="#2A1D18" />
            </linearGradient>
          </defs>

          {/* Subtle plinth shadow */}
          <ellipse cx="320" cy="390" rx="225" ry="22" fill="rgba(17,18,20,0.12)" />

          {product.category === 'laptop' ? (
            <g>
              {/* Lid shell */}
              <rect x="132" y="88" width="376" height="236" rx="12" fill={`url(#chassis-${product.id})`} />
              {/* Tandem OLED display */}
              <rect x="142" y="98" width="356" height="214" rx="6" fill={`url(#screen-${product.id})`} />
              {/* Display reference contour */}
              <ellipse cx="320" cy="205" rx="110" ry="52" fill="none" stroke="#D45B35" strokeOpacity="0.45" strokeWidth="1.5" transform="rotate(-12 320 205)" />
              <ellipse cx="320" cy="205" rx="145" ry="68" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" transform="rotate(-12 320 205)" />
              {/* Milled Base Deck */}
              <path d="M 96 330 L 544 330 L 568 368 C 570 374 565 379 558 379 L 82 379 C 75 379 70 374 72 368 Z" fill={`url(#chassis-${product.id})`} />
              {/* Trackpad recess */}
              <rect x="262" y="344" width="116" height="24" rx="4" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.12)" />
              {/* Hinge line */}
              <rect x="150" y="324" width="340" height="6" rx="2" fill="#0B0C0E" />
            </g>
          ) : (
            <g>
              <rect x="230" y="80" width="180" height="310" rx="28" fill={`url(#chassis-${product.id})`} />
              <circle cx="320" cy="158" r="42" fill="#111214" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
              <circle cx="305" cy="145" r="11" fill="#1F242D" />
              <circle cx="335" cy="145" r="11" fill="#1F242D" />
              <circle cx="320" cy="174" r="11" fill="#1F242D" />
            </g>
          )}
        </svg>
        <div className="pointer-events-none absolute bottom-3 left-4 text-[11px] font-mono-tech text-[#5A5E66]">
          {product.name} · {product.highlights[0]?.value} {product.highlights[0]?.unit}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#ECEAE4] ${className}`}>
      <img
        src={product.heroImage}
        alt={product.galleryCaption || product.name}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
};
