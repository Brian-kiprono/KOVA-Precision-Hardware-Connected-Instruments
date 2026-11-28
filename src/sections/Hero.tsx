import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowRight, Box } from 'lucide-react';
import { BRAND_MEDIA, PRODUCTS } from '../data/products';
import { gsap, prefersReducedMotion } from '../animations/gsap';
import { Button } from '../components/ui/Button';
import { Loader } from '../components/ui/Loader';

const LazyProductScene = lazy(() =>
  import('../components/three/ProductScene').then((m) => ({ default: m.ProductScene }))
);

export const Hero: React.FC = () => {
  const containerRef = useRef<HTMLElement | null>(null);
  const [viewMode, setViewMode] = useState<'studio' | '3d'>('studio');
  const flagship = PRODUCTS[0];
  const [selectedFinish, setSelectedFinish] = useState(flagship.finishes[0]);

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-stagger',
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.07, ease: 'power3.out', clearProps: 'transform' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative bg-[#F7F7F5] text-[#111214] pt-24 pb-16 sm:pt-28 sm:pb-24 overflow-hidden border-b border-black/8"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Lead Copy */}
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="hero-stagger text-xs font-mono-tech tracking-wider text-[#D45B35]">
              KOVA ONE · GRADE-5 TITANIUM
            </p>

            <h1 className="hero-stagger mt-4 font-display text-[clamp(2.35rem,4.3vw,3.85rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#111214]">
              Precision instruments for connected thought.
            </h1>

            <p className="hero-stagger mt-5 max-w-md text-base leading-relaxed text-[#5A5E66]">
              Machined titanium, micro-blasted ceramic, and custom 3nm neural silicon. Four hardware instruments engineered to work quietly together for years.
            </p>

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
              <Button to="/products/kova-one" variant="accent" size="lg">
                <span>Explore Kova One</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/compare" variant="secondary" size="lg">
                Compare Lineup
              </Button>
            </div>

            <div className="hero-stagger mt-10 grid grid-cols-3 gap-4 border-t border-black/10 pt-6">
              <div>
                <div className="font-mono-tech text-lg font-medium text-[#111214] tabular-nums">Ti-6Al-4V</div>
                <div className="mt-0.5 text-xs text-[#5A5E66]">Aerospace Chassis</div>
              </div>
              <div>
                <div className="font-mono-tech text-lg font-medium text-[#111214] tabular-nums">5.0×</div>
                <div className="mt-0.5 text-xs text-[#5A5E66]">Periscope Optics</div>
              </div>
              <div>
                <div className="font-mono-tech text-lg font-medium text-[#111214] tabular-nums">$1,199</div>
                <div className="mt-0.5 text-xs text-[#5A5E66]">Starting Price</div>
              </div>
            </div>
          </div>

          {/* Dominant Visual Stage */}
          <div className="hero-stagger flex flex-col lg:col-span-7">
            <div className="relative flex-1 min-h-[380px] sm:min-h-[480px] lg:min-h-[540px] overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm">
              {viewMode === 'studio' ? (
                <div className="relative h-full w-full">
                  <img
                    src={BRAND_MEDIA.heroFlagship}
                    alt="Kova One brushed titanium smartphone resting on honed stone"
                    referrerPolicy="no-referrer"
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono-tech text-white/80">Studio Edition</p>
                      <p className="mt-0.5 text-sm font-medium text-white">
                        Kova One in Brushed Raw Titanium
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setViewMode('3d')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 border border-black/10 px-3.5 py-2 text-xs font-medium text-[#111214] hover:bg-[#D45B35] hover:text-white hover:border-[#D45B35] transition-colors whitespace-nowrap cursor-pointer shadow-sm"
                    >
                      <Box className="h-3.5 w-3.5" />
                      <span>Inspect in 3D</span>
                    </button>
                  </div>
                </div>
              ) : (
                <Suspense fallback={<Loader label="Loading 3D studio" />}>
                  <LazyProductScene
                    product={flagship}
                    selectedFinish={selectedFinish}
                    onSelectFinish={setSelectedFinish}
                    onClose3D={() => setViewMode('studio')}
                    compact
                    className="!h-full !rounded-none"
                  />
                </Suspense>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
