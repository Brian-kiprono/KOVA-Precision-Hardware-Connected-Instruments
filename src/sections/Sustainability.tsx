import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND_MEDIA } from '../data/products';

const METRICS = [
  { label: 'Recycled Enclosures', value: '100%', detail: '6000-series aluminum across Studio 15 & Acoustic H1' },
  { label: 'Battery Longevity', value: '1,200', detail: 'Charge cycles rated to 85% original capacity' },
  { label: 'Modular Service', value: '< 15 min', detail: 'Standard Torx T5 access for battery & display swaps' },
];

export const Sustainability: React.FC = () => {
  return (
    <section className="bg-[#EFECE6] text-[#111214] py-20 sm:py-28 border-t border-black/8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-black/10 bg-[#DFDBD2] lg:col-span-6">
            <img
              src={BRAND_MEDIA.atelierLab}
              alt="KOVA industrial design workshop inspecting CNC-milled aluminum prototypes"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="h-full w-full min-h-[300px] object-cover"
            />
          </div>

          <div className="flex flex-col justify-center lg:col-span-6 lg:pl-6">
            <p className="text-xs font-mono-tech tracking-wider text-[#D45B35]">
              Responsible Engineering
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.85rem,3.2vw,2.5rem)] font-semibold leading-[1.12]">
              Longevity is the most honest form of sustainability.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5A5E66]">
              Rather than gluing components shut, we engineer every enclosure for straightforward disassembly, publish repair guides openly, and machine structural frames from closed-loop recycled aluminum and titanium alloys.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-6 border-t border-black/10 pt-6 sm:grid-cols-3">
              {METRICS.map((m) => (
                <div key={m.label}>
                  <div className="font-mono-tech text-2xl font-semibold text-[#111214] tabular-nums">
                    {m.value}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#111214]">{m.label}</div>
                  <div className="mt-1 text-xs leading-relaxed text-[#5A5E66]">{m.detail}</div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link
                to="/about#sustainability"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#111214] hover:text-[#D45B35] transition-colors"
              >
                <span>Read our engineering ethos</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
