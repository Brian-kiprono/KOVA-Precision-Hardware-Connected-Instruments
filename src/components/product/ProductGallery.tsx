import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { BRAND_MEDIA } from '../../data/products';
import { Product, ProductFinish } from '../../types/product';
import { ProductVisual } from '../ui/ProductVisual';

interface ProductGalleryProps {
  product: Product;
  activeFinish: ProductFinish;
}

interface GallerySlide {
  id: string;
  label: string;
  caption: string;
  kind: 'studio' | 'blueprint' | 'finish' | 'atelier';
}

export const ProductGallery: React.FC<ProductGalleryProps> = ({ product, activeFinish }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
  }, [product.id]);

  const slides: GallerySlide[] = useMemo(
    () => [
      {
        id: 'studio',
        label: 'Studio Angle',
        caption: product.galleryCaption,
        kind: 'studio',
      },
      {
        id: 'blueprint',
        label: 'CAD Dimensions',
        caption: `${product.name} orthographic dimensions (${product.specifications.dimensions}) · ${product.specifications.weight}.`,
        kind: 'blueprint',
      },
      {
        id: 'finish',
        label: 'Surface Metallurgy',
        caption: `${activeFinish.name} — ${activeFinish.description}`,
        kind: 'finish',
      },
      {
        id: 'atelier',
        label: 'Atelier Prototype',
        caption: 'Machined chassis tolerance verification inside the Munich industrial workshop.',
        kind: 'atelier',
      },
    ],
    [product, activeFinish]
  );

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, goPrev, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 42) {
      if (delta > 0) goPrev();
      else goNext();
    }
  };

  const currentSlide = slides[activeIndex] || slides[0];

  const renderSlideVisual = (slide: GallerySlide, enlarged = false) => {
    if (slide.kind === 'studio') {
      return (
        <ProductVisual
          product={product}
          finishHex={activeFinish.hex}
          className={enlarged ? 'h-full w-full' : 'aspect-[4/3] w-full'}
          imgClassName="object-cover"
        />
      );
    }

    if (slide.kind === 'atelier') {
      return (
        <div className={`relative overflow-hidden bg-[#ECEAE4] ${enlarged ? 'h-full w-full' : 'aspect-[4/3] w-full'}`}>
          <img
            src={BRAND_MEDIA.atelierLab}
            alt="KOVA industrial workshop CNC aluminum prototypes"
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      );
    }

    if (slide.kind === 'finish') {
      return (
        <div
          className={`relative flex flex-col justify-between overflow-hidden bg-[#F4F3EE] p-6 sm:p-8 text-[#111214] ${
            enlarged ? 'h-full w-full min-h-[340px]' : 'aspect-[4/3] w-full'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-mono-tech text-[#5A5E66]">
            <span>SURFACE FINISH SPECIMEN</span>
            <span>{activeFinish.hex.toUpperCase()}</span>
          </div>

          <div className="my-auto flex items-center justify-center">
            <div className="relative flex items-center gap-5">
              <div
                className="h-28 w-28 sm:h-36 sm:w-36 rounded-2xl border border-black/15 shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${activeFinish.hex} 0%, ${activeFinish.secondaryHex} 100%)`,
                }}
              />
              <div className="space-y-2 text-left">
                <div className="font-display text-xl sm:text-2xl font-semibold text-[#111214]">
                  {activeFinish.name}
                </div>
                <div className="font-mono-tech text-xs text-[#5A5E66]">
                  Metalness {(activeFinish.metalness * 100).toFixed(0)}% · Roughness{' '}
                  {(activeFinish.roughness * 100).toFixed(0)}%
                </div>
                <div className="font-mono-tech text-xs text-[#D45B35]">
                  Clearcoat {(activeFinish.clearcoat * 100).toFixed(0)}%
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#5A5E66] max-w-md">{activeFinish.description}</p>
        </div>
      );
    }

    // Light Drafting CAD Blueprint Schematic
    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden bg-[#F4F3EE] p-5 sm:p-6 text-[#111214] ${
          enlarged ? 'h-full w-full min-h-[340px]' : 'aspect-[4/3] w-full'
        }`}
      >
        <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#5A5E66]">
          <span>ORTHOGRAPHIC SPECIFICATION</span>
          <span className="text-[#D45B35]">{product.specifications.weight}</span>
        </div>

        <svg
          viewBox="0 0 640 340"
          className="my-auto w-full h-auto max-h-[260px]"
          aria-label={`${product.name} dimensional CAD diagram`}
        >
          <defs>
            <pattern id={`grid-${product.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(17,18,20,0.06)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="640" height="340" fill={`url(#grid-${product.id})`} />

          {product.category === 'smartphone' && (
            <g>
              <rect x="220" y="34" width="144" height="272" rx="22" fill="none" stroke="#111214" strokeWidth="1.5" />
              <rect x="230" y="44" width="124" height="252" rx="15" fill="none" stroke="#D45B35" strokeOpacity="0.85" strokeWidth="1" strokeDasharray="4 3" />
              <circle cx="292" cy="94" r="24" fill="none" stroke="rgba(17,18,20,0.45)" strokeWidth="1.2" />
              <rect x="430" y="34" width="16" height="272" rx="4" fill="none" stroke="#111214" strokeWidth="1.5" />
              <line x1="220" y1="322" x2="364" y2="322" stroke="#D45B35" strokeWidth="1" />
              <text x="292" y="335" fill="#5A5E66" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">
                74.8 mm
              </text>
              <line x1="198" y1="34" x2="198" y2="306" stroke="#D45B35" strokeWidth="1" />
              <text x="184" y="175" fill="#5A5E66" fontSize="11" textAnchor="middle" transform="rotate(-90 184 175)" fontFamily="IBM Plex Mono">
                159.4 mm
              </text>
              <text x="438" y="328" fill="#D45B35" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">
                7.9 mm
              </text>
            </g>
          )}

          {product.category === 'laptop' && (
            <g>
              <rect x="120" y="42" width="400" height="218" rx="10" fill="none" stroke="#111214" strokeWidth="1.5" />
              <rect x="132" y="54" width="376" height="194" rx="4" fill="none" stroke="#D45B35" strokeOpacity="0.85" strokeWidth="1" />
              <rect x="92" y="272" width="456" height="18" rx="4" fill="none" stroke="#111214" strokeWidth="1.5" />
              <text x="320" y="314" fill="#5A5E66" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">
                {product.specifications.dimensions}
              </text>
            </g>
          )}

          {product.category === 'wearable' && (
            <g>
              <rect x="276" y="26" width="88" height="288" rx="14" fill="none" stroke="rgba(17,18,20,0.35)" strokeWidth="1.2" strokeDasharray="4 4" />
              <circle cx="320" cy="170" r="78" fill="none" stroke="#111214" strokeWidth="1.6" />
              <circle cx="320" cy="170" r="62" fill="none" stroke="#D45B35" strokeOpacity="0.85" strokeWidth="1.2" />
              <rect x="398" y="154" width="14" height="32" rx="3" fill="none" stroke="#D45B35" strokeWidth="1.4" />
              <text x="320" y="328" fill="#5A5E66" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">
                {product.specifications.dimensions}
              </text>
            </g>
          )}

          {product.category === 'audio' && (
            <g>
              <path d="M 190 190 C 190 70, 450 70, 450 190" fill="none" stroke="#111214" strokeWidth="3" />
              <rect x="155" y="160" width="66" height="106" rx="30" fill="none" stroke="#D45B35" strokeWidth="1.6" />
              <rect x="419" y="160" width="66" height="106" rx="30" fill="none" stroke="#D45B35" strokeWidth="1.6" />
              <circle cx="188" cy="213" r="22" fill="none" stroke="rgba(17,18,20,0.45)" strokeWidth="1.2" />
              <circle cx="452" cy="213" r="22" fill="none" stroke="rgba(17,18,20,0.45)" strokeWidth="1.2" />
              <text x="320" y="314" fill="#5A5E66" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">
                45mm Planar Magnetic · {product.specifications.dimensions}
              </text>
            </g>
          )}
        </svg>

        <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#5A5E66]">
          <span>{product.specifications.dimensions}</span>
          <span>{product.highlights[0]?.value}</span>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Main Interactive Slide Frame */}
      <div
        className="group relative overflow-hidden rounded-xl border border-black/10 bg-white"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {renderSlideVisual(currentSlide)}

        {/* Prev / Next + Expand Controls */}
        <div className="pointer-events-none absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous product gallery view"
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/95 border border-black/15 text-[#111214] hover:bg-[#D45B35] hover:text-white hover:border-[#D45B35] transition-colors cursor-pointer shadow-xs"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next product gallery view"
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/95 border border-black/15 text-[#111214] hover:bg-[#D45B35] hover:text-white hover:border-[#D45B35] transition-colors cursor-pointer shadow-xs"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open fullscreen product gallery"
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 border border-black/15 text-[#111214] hover:bg-[#D45B35] hover:text-white hover:border-[#D45B35] transition-colors cursor-pointer shadow-xs"
        >
          <Maximize2 className="h-4 w-4" />
        </button>

        <div className="border-t border-black/8 px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-xs text-[#5A5E66]">{currentSlide.caption}</p>
          <span className="shrink-0 font-mono-tech text-[11px] text-[#5A5E66]">
            0{activeIndex + 1} / 0{slides.length}
          </span>
        </div>
      </div>

      {/* Thumbnail Navigation Strip */}
      <div className="mt-3 grid grid-cols-4 gap-2" role="tablist" aria-label="Product gallery views">
        {slides.map((slide, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveIndex(idx)}
              className={`rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#111214] bg-[#111214] text-white'
                  : 'border-black/10 bg-white text-[#5A5E66] hover:border-black/30 hover:text-[#111214]'
              }`}
            >
              <div className="font-mono-tech text-[10px] text-[#D45B35]">0{idx + 1}</div>
              <div className="truncate text-[11px] font-medium">{slide.label}</div>
            </button>
          );
        })}
      </div>

      {/* Light Fullscreen Gallery Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} fullscreen gallery`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-black/10 bg-white text-[#111214] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/10 px-5 py-3.5 bg-[#F7F7F5]">
              <span className="font-mono-tech text-xs text-[#5A5E66]">
                {product.name} · {currentSlide.label} (0{activeIndex + 1}/0{slides.length})
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen gallery"
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-black/5 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative h-[55vh] sm:h-[65vh] w-full bg-[#F4F3EE]">
              {renderSlideVisual(currentSlide, true)}
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 border border-black/15 text-[#111214] hover:bg-[#D45B35] hover:text-white cursor-pointer shadow-sm"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 border border-black/15 text-[#111214] hover:bg-[#D45B35] hover:text-white cursor-pointer shadow-sm"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="border-t border-black/10 px-5 py-3 text-xs text-[#5A5E66] flex items-center justify-between gap-4 bg-white">
              <span>{currentSlide.caption}</span>
              <span className="hidden sm:inline font-mono-tech text-[11px] text-[#5A5E66]">
                Use ← / → keys · Esc to close
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
