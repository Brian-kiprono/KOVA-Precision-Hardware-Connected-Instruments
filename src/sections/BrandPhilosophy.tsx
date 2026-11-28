import React, { useEffect, useRef } from 'react';
import { gsap, revealBatch } from '../animations/gsap';

const PRINCIPLES = [
  {
    index: '01',
    title: 'Honest Structural Materials',
    body: 'We mill housings from Grade-5 titanium, recycled 6000-series aluminum, and sintered zirconia ceramic—never painted plastics masquerading as metal.',
  },
  {
    index: '02',
    title: 'Calibrated Restraint',
    body: 'Software and hardware remain silent until needed. Displays match studio reference targets, and haptic detents replace intrusive notification noise.',
  },
  {
    index: '03',
    title: 'Serviceable Longevity',
    body: 'Standardized Torx fasteners, accessible battery cells, and magnetic acoustic cushions extend practical device lifespans well past five years.',
  },
];

export const BrandPhilosophy: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      revealBatch(el.querySelectorAll('.philosophy-reveal'), el);
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="bg-[#F7F7F5] text-[#111214] py-20 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="philosophy-reveal lg:col-span-5">
            <p className="text-xs font-mono-tech tracking-wider text-[#D45B35]">Design Philosophy</p>
            <h2 className="mt-3 font-display text-[clamp(1.85rem,3.2vw,2.5rem)] font-semibold leading-[1.12]">
              Technology should feel built like an instrument, not a disposable appliance.
            </h2>
          </div>

          <div className="philosophy-reveal lg:col-span-7 lg:pl-8">
            <p className="text-base sm:text-lg leading-relaxed text-[#5A5E66]">
              Every KOVA device begins as a physical tolerance study. By uniting industrial metallurgy, custom silicon architecture, and calm operating interfaces under one roof, we eliminate unnecessary visual clutter and deliver tools that reward daily tactile use.
            </p>

            <div className="mt-10 grid grid-cols-1 gap-8 border-t border-black/10 pt-8 sm:grid-cols-3">
              {PRINCIPLES.map((item) => (
                <div key={item.index} className="philosophy-reveal">
                  <span className="font-mono-tech text-xs text-[#D45B35]">{item.index}.</span>
                  <h3 className="mt-2 font-display text-base font-semibold text-[#111214]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A5E66]">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
