import React, { Suspense, lazy, useState } from 'react';
import { PRODUCTS } from '../data/products';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Loader } from '../components/ui/Loader';

const LazyProductScene = lazy(() =>
  import('../components/three/ProductScene').then((m) => ({ default: m.ProductScene }))
);

interface Subsystem {
  id: 'silicon' | 'optics' | 'display' | 'acoustics';
  code: string;
  title: string;
  headline: string;
  description: string;
  specs: { label: string; value: string }[];
}

const SUBSYSTEMS: Subsystem[] = [
  {
    id: 'silicon',
    code: '01',
    title: 'Kova Silicon Architecture',
    headline: 'Unified memory pools built for silent sustained load.',
    description:
      'Kova S1 (3nm) and Kova M1 Pro eliminate separate CPU and GPU memory buses. High-bandwidth LPDDR5X sits adjacent to the compute die, allowing neural inference, 4K120 log video grading, and real-time audio DSP to share pointers without energy-wasting copies.',
    specs: [
      { label: 'Process Node', value: '3 nm FinFET' },
      { label: 'Peak Bandwidth', value: '280 GB/s (M1 Pro)' },
      { label: 'Neural Throughput', value: '42 TOPS INT8' },
      { label: 'Idle Acoustic Floor', value: '0 dBA' },
    ],
  },
  {
    id: 'optics',
    code: '02',
    title: 'Periscope Optical Stack',
    headline: 'Folded glass prism geometry inside a 7.9mm silhouette.',
    description:
      'By reflecting incoming light 90 degrees through a multi-coated fluorite glass prism onto a floating sensor carriage, Kova One achieves true 120mm 5x optical reach without a protruding camera tower.',
    specs: [
      { label: 'Primary Sensor', value: '50 MP · 1-inch Type' },
      { label: 'Telephoto Reach', value: '120 mm · f/2.8 OIS' },
      { label: 'Lens Element Coating', value: 'Atomic ALD Anti-Reflective' },
      { label: 'RAW Pipeline', value: '14-bit Linear DNG' },
    ],
  },
  {
    id: 'display',
    code: '03',
    title: 'Tandem OLED Calibration',
    headline: 'Two organic emissive stacks driven at half current density.',
    description:
      'Splitting luminance across dual emissive layers extends pixel half-life while sustaining 1,600 nits HDR peak highlights on Kova Studio 15 and 2,200 nits on Kova One without thermal burn-in.',
    specs: [
      { label: 'Color Accuracy', value: 'Delta-E < 0.6' },
      { label: 'Gamut Coverage', value: '100% DCI-P3' },
      { label: 'Refresh Modulation', value: '1 – 120 Hz LTPO' },
      { label: 'White Point', value: 'D65 Spectroradiometer Tuned' },
    ],
  },
  {
    id: 'acoustics',
    code: '04',
    title: 'Planar Magnetic Transducers',
    headline: 'Two-micron film driven uniformly across its surface.',
    description:
      'Unlike dynamic cone speakers pushed only at their center voice coil, Kova Acoustic H1 traces copper conductors across an entire 45mm polyimide diaphragm sandwiched between balanced N52 neodymium magnets.',
    specs: [
      { label: 'Driver Diameter', value: '45 mm Planar' },
      { label: 'Frequency Span', value: '8 Hz – 48 kHz' },
      { label: 'Total Distortion', value: '< 0.08% @ 1 kHz' },
      { label: 'USB-C DAC Mode', value: '24-bit / 192 kHz' },
    ],
  },
];

export const Technology: React.FC = () => {
  const [activeId, setActiveId] = useState<Subsystem['id']>('silicon');
  const [inspectIdx, setInspectIdx] = useState(0);

  const active = SUBSYSTEMS.find((s) => s.id === activeId) || SUBSYSTEMS[0];
  const inspectedProduct = PRODUCTS[inspectIdx] || PRODUCTS[0];
  const [finish, setFinish] = useState(inspectedProduct.finishes[0]);

  const handleSelectProduct = (idx: number) => {
    setInspectIdx(idx);
    setFinish(PRODUCTS[idx].finishes[0]);
  };

  return (
    <div className="bg-[#F7F7F5] text-[#111214] pt-28 pb-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Engineering & Architecture"
          title="First-principles systems behind the KOVA ecosystem."
          description="Explore the custom silicon, folded optics, dual-stack displays, and planar acoustics shared across our devices."
        />

        {/* Interactive Subsystem Explorer */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            {SUBSYSTEMS.map((sub) => {
              const isSelected = sub.id === activeId;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setActiveId(sub.id)}
                  className={`w-full text-left rounded-xl border p-5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#111214] bg-[#111214] text-white'
                      : 'border-black/10 bg-white text-[#111214] hover:border-black/30'
                  }`}
                >
                  <div className="font-mono-tech text-xs text-[#D45B35]">{sub.code}.</div>
                  <div className="mt-1 font-display text-base font-semibold">{sub.title}</div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-black/10 bg-white p-7 sm:p-10 lg:col-span-8">
            <div className="flex items-center justify-between border-b border-black/10 pb-4">
              <span className="font-mono-tech text-xs text-[#D45B35]">
                Subsystem {active.code} · {active.title}
              </span>
            </div>

            <h2 className="mt-5 font-display text-2xl sm:text-3xl font-semibold leading-tight">
              {active.headline}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5A5E66]">{active.description}</p>

            {/* Technical Diagram Schematic (Light Drafting Architecture Illustration) */}
            <div className="mt-8 rounded-xl border border-black/10 bg-[#F4F3EE] p-6 text-[#111214]">
              <svg viewBox="0 0 720 180" className="w-full h-auto" aria-label={`${active.title} architecture schematic`}>
                <rect x="10" y="10" width="700" height="160" rx="10" fill="none" stroke="rgba(17,18,20,0.12)" />
                {active.id === 'silicon' && (
                  <g>
                    <rect x="60" y="45" width="170" height="90" rx="6" fill="#FFFFFF" stroke="#D45B35" strokeWidth="1.5" />
                    <text x="145" y="86" fill="#111214" fontSize="13" textAnchor="middle" fontFamily="IBM Plex Mono">UNIFIED LPDDR5X</text>
                    <text x="145" y="106" fill="#5A5E66" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">280 GB/s Fabric</text>
                    <line x1="230" y1="90" x2="290" y2="90" stroke="#D45B35" strokeWidth="2" strokeDasharray="4 4" />
                    <rect x="290" y="36" width="190" height="108" rx="6" fill="#FFFFFF" stroke="rgba(17,18,20,0.35)" />
                    <text x="385" y="80" fill="#111214" fontSize="13" textAnchor="middle" fontFamily="IBM Plex Mono">KOVA S1 / M1 DIE</text>
                    <text x="385" y="102" fill="#D45B35" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">CPU + GPU + 42 TOPS</text>
                    <line x1="480" y1="90" x2="535" y2="90" stroke="rgba(17,18,20,0.45)" strokeWidth="2" />
                    <rect x="535" y="52" width="125" height="76" rx="6" fill="#FFFFFF" stroke="rgba(17,18,20,0.25)" />
                    <text x="597" y="94" fill="#111214" fontSize="12" textAnchor="middle" fontFamily="IBM Plex Mono">VAPOR SINK</text>
                  </g>
                )}
                {active.id === 'optics' && (
                  <g>
                    <circle cx="110" cy="90" r="46" fill="#FFFFFF" stroke="rgba(17,18,20,0.28)" strokeWidth="2" />
                    <circle cx="110" cy="90" r="24" fill="#F4F3EE" stroke="#D45B35" strokeWidth="1.5" />
                    <line x1="156" y1="90" x2="310" y2="90" stroke="#D45B35" strokeWidth="2" />
                    <polygon points="310,55 370,90 310,125" fill="#FFFFFF" stroke="#111214" strokeWidth="1.5" />
                    <line x1="340" y1="90" x2="540" y2="90" stroke="rgba(17,18,20,0.5)" strokeWidth="2" strokeDasharray="5 3" />
                    <rect x="540" y="52" width="110" height="76" rx="4" fill="#FFFFFF" stroke="#D45B35" strokeWidth="1.5" />
                    <text x="595" y="94" fill="#111214" fontSize="12" textAnchor="middle" fontFamily="IBM Plex Mono">120mm OIS</text>
                  </g>
                )}
                {active.id === 'display' && (
                  <g>
                    <rect x="80" y="42" width="560" height="22" rx="4" fill="#FFFFFF" stroke="rgba(17,18,20,0.3)" />
                    <text x="360" y="57" fill="#111214" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">SAPPHIRE / ANTI-REFLECTIVE GLASS</text>
                    <rect x="80" y="74" width="560" height="26" rx="4" fill="#D45B35" fillOpacity="0.14" stroke="#D45B35" />
                    <text x="360" y="91" fill="#111214" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">EMITTER STACK A (PRIMARY LUMINANCE)</text>
                    <rect x="80" y="110" width="560" height="26" rx="4" fill="#FFFFFF" stroke="rgba(17,18,20,0.35)" />
                    <text x="360" y="127" fill="#111214" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">EMITTER STACK B + LTPO BACKPLANE (1–120 Hz)</text>
                  </g>
                )}
                {active.id === 'acoustics' && (
                  <g>
                    <rect x="90" y="44" width="60" height="92" rx="4" fill="#FFFFFF" stroke="rgba(17,18,20,0.3)" />
                    <text x="120" y="94" fill="#5A5E66" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">N52</text>
                    <line x1="210" y1="36" x2="210" y2="144" stroke="#D45B35" strokeWidth="3" />
                    <text x="210" y="162" fill="#D45B35" fontSize="10" textAnchor="middle" fontFamily="IBM Plex Mono">2µm PLANAR FILM</text>
                    <rect x="270" y="44" width="60" height="92" rx="4" fill="#FFFFFF" stroke="rgba(17,18,20,0.3)" />
                    <text x="300" y="94" fill="#5A5E66" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">N52</text>
                    <path d="M 380 90 Q 430 45 480 90 T 580 90 T 650 90" fill="none" stroke="#111214" strokeWidth="2" />
                    <text x="515" y="142" fill="#5A5E66" fontSize="11" textAnchor="middle" fontFamily="IBM Plex Mono">8 Hz – 48 kHz WAVEFRONT</text>
                  </g>
                )}
              </svg>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {active.specs.map((spec) => (
                <div key={spec.label} className="border-t border-black/10 pt-3">
                  <div className="text-xs text-[#5A5E66]">{spec.label}</div>
                  <div className="mt-1 font-mono-tech text-sm font-medium text-[#111214] tabular-nums">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive 3D Hardware Inspector */}
        <section className="mt-24 border-t border-black/10 pt-16">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              kicker="Interactive Hardware Laboratory"
              title="Inspect every assembly in real-time 3D."
              description="Switch between all four KOVA instruments, inspect all 10 exploded Kova One sub-assemblies, or test material finishes in real time."
            />
            <div className="inline-flex flex-wrap gap-1.5 rounded-lg bg-[#EFECE6] p-1">
              {PRODUCTS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectProduct(idx)}
                  className={`rounded-md px-3 py-2 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    inspectIdx === idx ? 'bg-white text-[#111214] shadow-sm' : 'text-[#5A5E66] hover:text-[#111214]'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <Suspense fallback={<Loader label="Loading 3D laboratory" dark />}>
              <LazyProductScene
                product={inspectedProduct}
                selectedFinish={finish}
                onSelectFinish={setFinish}
                showHotspots
              />
            </Suspense>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Technology;
