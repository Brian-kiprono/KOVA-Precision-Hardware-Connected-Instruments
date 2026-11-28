import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../animations/gsap';
import { Button } from '../components/ui/Button';
import { Loader } from '../components/ui/Loader';

const LazyScrollStage = lazy(() =>
  import('../components/three/ScrollProductStage').then((m) => ({ default: m.ScrollProductStage }))
);

interface StoryChapter {
  index: string;
  stageTag: string;
  title: string;
  description: string;
  metric: string;
  conceptualNote?: string;
}

const CHAPTERS: StoryChapter[] = [
  {
    index: '01',
    stageTag: 'Device Introduction',
    title: 'Precision Sculpted Silhouette',
    description:
      'Machined from solid Grade-5 titanium and matte zirconia ceramic, Kova One enters as a single calm volume free of visual clutter.',
    metric: '159.4 × 74.8 × 7.9 mm',
  },
  {
    index: '02',
    stageTag: 'Front Display Presentation',
    title: 'Reference Micro-OLED Plane',
    description:
      'A 6.7-inch flat micro-lens OLED panel sits flush inside a uniform 1.15 mm titanium bezel, factory calibrated to Delta-E < 0.8.',
    metric: '1–120 Hz LTPO · 2,200 nits',
  },
  {
    index: '03',
    stageTag: 'Side-Profile Reveal',
    title: 'Chamfered Ti-6Al-4V Frame',
    description:
      'Micro-chamfered perimeter rails house discrete antenna inlays, tactile CNC rockers, a 10 Gbps USB-C port, and an eight-aperture acoustic grille.',
    metric: 'Grade-5 Ti · 198 g',
  },
  {
    index: '04',
    stageTag: 'Rear Ceramic Design',
    title: 'Micro-Blasted Zirconia Backplate',
    description:
      'Sintered zirconia ceramic diffuses thermal load silently while resisting micro-abrasion and concealing a flush copper Qi2 magnetic induction coil.',
    metric: '25W Qi2 · Matte Ceramic',
  },
  {
    index: '05',
    stageTag: 'Camera System',
    title: 'Sapphire Periscope Optics',
    description:
      'An AR-coated sapphire ring shields a 1-inch 50MP main sensor, 48MP ultrawide optic, and folded 120mm 5x telephoto prism on five-axis OIS.',
    metric: '50MP + 48MP + 50MP 5×',
  },
  {
    index: '06',
    stageTag: 'Internal Engineering Reveal',
    title: '10-Layer Stacked Architecture',
    description:
      'Separating display glass, titanium mid-frame, acoustic chamber, battery pack, dual-layer logic board, and camera array reveals a balanced internal layout.',
    metric: '10 Modular Sub-Assemblies',
    conceptualNote: 'Conceptual internal layout',
  },
  {
    index: '07',
    stageTag: 'Materials & Construction',
    title: 'Kova S1 Silicon & Copper Vapor Sink',
    description:
      'Sustained 42 TOPS neural inference is cooled across a copper-graphene vapor plate bonded adjacent to the 5,100 mAh silicon-anode battery cell.',
    metric: '3 nm S1 · 42 TOPS',
    conceptualNote: 'Conceptual thermal diagram',
  },
  {
    index: '08',
    stageTag: 'Complete Instrument',
    title: 'Reassembled for Years of Service',
    description:
      'Standardized Torx fasteners and modular internal cells keep Kova One serviceable without adhesives locking out long-term battery replacement.',
    metric: '1,200 Charge Cycles',
  },
];

export const CinematicStorytelling: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef(0);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top 18%',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const nextIdx = Math.min(
            CHAPTERS.length - 1,
            Math.floor(self.progress * CHAPTERS.length)
          );
          setActiveChapter((prev) => (prev === nextIdx ? prev : nextIdx));
        },
      });
      return () => trigger.kill();
    });

    mm.add('(max-width: 1023px)', () => {
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top center',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          progressRef.current = self.progress;
          const nextIdx = Math.min(
            CHAPTERS.length - 1,
            Math.floor(self.progress * CHAPTERS.length)
          );
          setActiveChapter((prev) => (prev === nextIdx ? prev : nextIdx));
        },
      });
      return () => trigger.kill();
    });

    return () => mm.revert();
  }, []);

  const handleSelectChapter = (idx: number) => {
    setActiveChapter(idx);
    progressRef.current = idx / (CHAPTERS.length - 1);
  };

  const current = CHAPTERS[activeChapter] || CHAPTERS[0];

  return (
    <section ref={sectionRef} className="bg-[#F7F7F5] text-[#111214] py-20 sm:py-28 border-b border-black/8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Sticky Light 3D Stage */}
          <div className="lg:col-span-6">
            <div className="lg:sticky lg:top-24 rounded-xl border border-black/10 bg-white p-4 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between gap-4 text-xs font-mono-tech text-[#5A5E66]">
                <span className="truncate">KOVA ONE · {current.stageTag.toUpperCase()}</span>
                <span className="shrink-0 text-[#D45B35]">
                  {current.index} / 0{CHAPTERS.length}
                </span>
              </div>

              <div className="mt-3 h-[370px] sm:h-[460px] w-full overflow-hidden rounded-lg bg-[#F3F1EC]">
                <Suspense fallback={<Loader label="Preparing 3D anatomy" />}>
                  <LazyScrollStage progressRef={progressRef} />
                </Suspense>
              </div>

              {/* 8-Stage Progress Stepper */}
              <div className="mt-3 grid grid-cols-8 gap-1.5" aria-label="Storytelling stage progress">
                {CHAPTERS.map((chap, idx) => (
                  <button
                    key={chap.index}
                    type="button"
                    onClick={() => handleSelectChapter(idx)}
                    aria-label={`Jump to stage ${chap.index}: ${chap.title}`}
                    className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                      idx === activeChapter
                        ? 'bg-[#D45B35]'
                        : idx < activeChapter
                          ? 'bg-[#111214]/45'
                          : 'bg-black/12 hover:bg-black/25'
                    }`}
                  />
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-black/8 pt-3 text-xs text-[#5A5E66]">
                <span>
                  {current.conceptualNote
                    ? current.conceptualNote
                    : 'Scroll or select any stage to inspect'}
                </span>
                <span className="font-mono-tech text-[#111214] font-medium">{current.metric}</span>
              </div>
            </div>
          </div>

          {/* 8 Editorial Scroll Chapters */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-mono-tech tracking-wider text-[#D45B35]">
                8-Stage Architectural Anatomy
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.6rem)] font-semibold leading-[1.12] text-[#111214]">
                Every millimeter engineered for thermal balance and optical clarity.
              </h2>
            </div>

            <div className="mt-10 space-y-3.5">
              {CHAPTERS.map((chapter, idx) => {
                const active = idx === activeChapter;
                return (
                  <button
                    key={chapter.index}
                    type="button"
                    onClick={() => handleSelectChapter(idx)}
                    className={`w-full text-left rounded-xl border p-5 sm:p-6 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#D45B35] bg-white shadow-xs'
                        : 'border-black/8 bg-[#EFECE6]/55 hover:border-black/25 hover:bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tech text-xs text-[#D45B35]">
                        Stage {chapter.index} · {chapter.stageTag}
                      </span>
                      <span className="font-mono-tech text-xs text-[#5A5E66]">{chapter.metric}</span>
                    </div>
                    <h3 className="mt-2 font-display text-lg sm:text-xl font-semibold text-[#111214]">
                      {chapter.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5A5E66]">
                      {chapter.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-8">
              <Button to="/products/kova-one" variant="accent" size="lg">
                <span>Open Full 10-Layer 3D Configurator</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
