import React from 'react';
import { BRAND_MEDIA } from '../data/products';
import { Button } from '../components/ui/Button';
import { SectionHeading } from '../components/ui/SectionHeading';

const PRINCIPLES = [
  {
    index: '01',
    title: 'Subtraction Over Ornament',
    body: 'Every chamfer, button, and lens ring exists for mechanical rigidity or tactile orientation. If a surface does not improve function or longevity, it is removed.',
  },
  {
    index: '02',
    title: 'Calibrated Calm',
    body: 'Computers should respect human attention. Our interfaces avoid artificial urgency, preserving quiet typography and reference color fidelity.',
  },
  {
    index: '03',
    title: 'Industrial Transparency',
    body: 'We publish full teardown tolerances, torque fastener specifications, and component replacement procedures for every shipped product.',
  },
];

export const About: React.FC = () => {
  return (
    <div className="bg-[#F7F7F5] text-[#111214] pt-28 pb-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Our Story"
          title="Founded by industrial metallurgists, optical physicists, and systems engineers."
          description="Operating between Zurich and Munich, KOVA builds a focused catalog of four hardware instruments engineered to endure years of creative and technical work."
        />

        <div className="mt-12 overflow-hidden rounded-xl border border-black/10 bg-[#DFDBD2]">
          <img
            src={BRAND_MEDIA.atelierLab}
            alt="KOVA engineering studio in Munich with CNC aluminum prototypes on oak bench"
            referrerPolicy="no-referrer"
            className="h-[340px] sm:h-[460px] w-full object-cover"
          />
        </div>

        {/* Mission & Vision */}
        <div className="mt-16 grid grid-cols-1 gap-10 border-b border-black/10 pb-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-mono-tech tracking-wider text-[#D45B35]">Company Mission</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
              Replacing rapid hardware obsolescence with quiet, serviceable permanence.
            </h2>
          </div>
          <div className="space-y-4 text-base leading-relaxed text-[#5A5E66] lg:col-span-7">
            <p>
              The consumer electronics industry spent a decade optimizing for annual cosmetic refreshes and sealed, unrepairable enclosures. KOVA began in 2021 with a narrower ambition: release fewer products, machine them from proven structural metals, and support each platform with five years of silicon-level firmware updates and modular spare parts.
            </p>
            <p>
              Whether measuring light through a sapphire periscope element or suspending a two-micron planar diaphragm inside anodized aluminum, we treat every detail with the discipline of an optical instrument workshop.
            </p>
          </div>
        </div>

        {/* Design Principles */}
        <section id="principles" className="mt-16 border-b border-black/10 pb-16">
          <p className="text-xs font-mono-tech tracking-wider text-[#D45B35]">Design Principles</p>
          <h2 className="mt-2 font-display text-3xl font-semibold">How every instrument is evaluated.</h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <div key={p.index} className="rounded-xl border border-black/10 bg-white p-7">
                <span className="font-mono-tech text-xs text-[#D45B35]">{p.index}.</span>
                <h3 className="mt-2 font-display text-xl font-semibold">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5A5E66]">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Materials & Sustainability */}
        <section id="sustainability" className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5" id="materials">
            <p className="text-xs font-mono-tech tracking-wider text-[#D45B35]">
              Materials & Repairability
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold">
              Closed-loop alloys and standardized fasteners.
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-6">
            <p className="text-base leading-relaxed text-[#5A5E66]">
              Kova Studio 15 and Kova Acoustic H1 enclosures are CNC-milled from 100% recycled 6000-series aluminum billets, with machining swarf reclaimed directly back into foundry melt streams. Kova One and Kova Chrono employ Grade-5 Ti-6Al-4V titanium frames paired with replaceable lithium-ion cells rated to retain 85% capacity after 1,200 full charge cycles.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Button to="/products" variant="primary">
                Explore the Lineup
              </Button>
              <Button to="/support" variant="secondary">
                Warranty & Repair Center
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;
