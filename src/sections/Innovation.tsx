import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SectionHeading } from '../components/ui/SectionHeading';

const PILLARS = [
  {
    index: '01',
    name: 'Kova S1 & M1 Silicon',
    metric: '3 nm · 280 GB/s',
    summary:
      'Unified memory architecture eliminates redundant CPU-to-GPU copies, accelerating 14-bit photography and spatial audio rendering at minimal thermal draw.',
  },
  {
    index: '02',
    name: 'Tandem OLED Reference',
    metric: '1,600 nits · Delta-E < 0.6',
    summary:
      'Dual stacked organic emissive layers double display longevity while delivering reference-grade D65 color calibration straight from the factory.',
  },
  {
    index: '03',
    name: 'Planar Magnetic Acoustics',
    metric: '8 Hz – 48 kHz · < 0.08% THD',
    summary:
      'Ultra-thin 2-micron diaphragms suspended between opposing N52 magnet arrays reproduce transients cleanly without plastic cabinet resonance.',
  },
  {
    index: '04',
    name: 'Cross-Device Continuity',
    metric: 'UWB Gen 2 + Wi-Fi 7',
    summary:
      'Hand off lossless audio between Kova Studio 15 and Kova One automatically, or trigger zero-latency RAW capture from Kova Chrono.',
  },
];

export const Innovation: React.FC = () => {
  return (
    <section className="bg-[#F7F7F5] text-[#111214] py-20 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            kicker="Core Engineering"
            title="Four foundational systems shared across our lineup."
            description="Every silicon block, transducer, and optical stack is designed in-house so hardware and firmware evolve as one."
          />
          <Link
            to="/technology"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#111214] hover:text-[#D45B35] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Explore Technology</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="flex flex-col justify-between rounded-xl border border-black/10 bg-white p-7 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono-tech">
                  <span className="text-[#D45B35]">{pillar.index}</span>
                  <span className="text-[#5A5E66]">{pillar.metric}</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold text-[#111214]">{pillar.name}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5A5E66]">{pillar.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
