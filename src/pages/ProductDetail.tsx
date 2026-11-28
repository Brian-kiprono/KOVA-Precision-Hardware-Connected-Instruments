import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { getProductById, getRelatedProducts } from '../data/products';
import { useCart } from '../hooks/useCart';
import { formatPrice } from '../utils/formatPrice';
import { Button } from '../components/ui/Button';
import { Loader } from '../components/ui/Loader';
import { ProductCard } from '../components/ui/ProductCard';
import { ProductGallery } from '../components/product/ProductGallery';

const LazyProductScene = lazy(() =>
  import('../components/three/ProductScene').then((m) => ({ default: m.ProductScene }))
);

type SpecGroup = 'all' | 'compute' | 'optics' | 'chassis';

export const ProductDetail: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const product = getProductById(productId);
  const { addToBag } = useCart();

  const [selectedFinishIdx, setSelectedFinishIdx] = useState(0);
  const [selectedConfigIdx, setSelectedConfigIdx] = useState(0);
  const [specGroup, setSpecGroup] = useState<SpecGroup>('all');

  useEffect(() => {
    setSelectedFinishIdx(0);
    setSelectedConfigIdx(0);
    setSpecGroup('all');
  }, [productId]);

  const specRows = useMemo(() => {
    if (!product) return [];
    const rows: { group: Exclude<SpecGroup, 'all'>; label: string; value: string }[] = [
      { group: 'compute', label: 'Display', value: product.specifications.display },
      { group: 'compute', label: 'Processor', value: product.specifications.processor },
      { group: 'compute', label: 'Memory', value: product.specifications.memory },
      { group: 'compute', label: 'Storage', value: product.specifications.storage },
      { group: 'optics', label: 'Camera / Optics', value: product.specifications.camera },
      ...(product.specifications.audio
        ? [{ group: 'optics' as const, label: 'Audio Architecture', value: product.specifications.audio }]
        : []),
      ...(product.specifications.sensors
        ? [{ group: 'optics' as const, label: 'Sensor Array', value: product.specifications.sensors }]
        : []),
      { group: 'chassis', label: 'Battery & Charging', value: product.specifications.battery },
      { group: 'optics', label: 'Connectivity', value: product.specifications.connectivity },
      { group: 'chassis', label: 'Materials', value: product.specifications.materials },
      { group: 'chassis', label: 'Dimensions', value: product.specifications.dimensions },
      { group: 'chassis', label: 'Weight', value: product.specifications.weight },
    ];
    return specGroup === 'all' ? rows : rows.filter((r) => r.group === specGroup);
  }, [product, specGroup]);

  if (!product) {
    return (
      <div className="bg-[#F7F7F5] text-[#111214] pt-36 pb-24 text-center px-4">
        <h1 className="font-display text-3xl font-semibold">Instrument Not Found</h1>
        <p className="mt-3 text-sm text-[#5A5E66]">
          The requested hardware page is unavailable. Browse our current lineup below.
        </p>
        <div className="mt-6">
          <Button to="/products" variant="primary">
            View All Products
          </Button>
        </div>
      </div>
    );
  }

  const activeFinish = product.finishes[selectedFinishIdx] || product.finishes[0];
  const activeConfig = product.configurations[selectedConfigIdx] || product.configurations[0];
  const configuredPrice = product.basePrice + activeConfig.priceDelta;
  const related = getRelatedProducts(product.relatedIds);

  return (
    <div className="bg-[#F7F7F5] text-[#111214] pt-24 pb-28 lg:pb-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A5E66] hover:text-[#111214] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Instruments</span>
        </Link>

        {/* Contiguous PDP Split: Interactive 3D Viewport Left + Sticky Purchase Configurator Right */}
        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Suspense fallback={<Loader label="Loading 3D studio" dark />}>
              <LazyProductScene
                product={product}
                selectedFinish={activeFinish}
                onSelectFinish={(finish) => {
                  const idx = product.finishes.findIndex((f) => f.id === finish.id);
                  if (idx >= 0) setSelectedFinishIdx(idx);
                }}
                showHotspots
              />
            </Suspense>

            {/* Key Hardware Telemetry Strip */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {product.highlights.map((h) => (
                <div key={h.label} className="rounded-xl border border-black/8 bg-white p-4">
                  <div className="text-[11px] font-mono-tech text-[#5A5E66]">{h.label}</div>
                  <div className="mt-1 font-display text-lg font-semibold tabular-nums text-[#111214]">
                    {h.value}
                  </div>
                  <div className="text-[11px] text-[#5A5E66]">{h.unit}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Contiguous Purchase Module */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 rounded-xl border border-black/10 bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2 text-xs text-[#5A5E66]">
                <span>{product.categoryLabel}</span>
                <span>{product.availability}</span>
              </div>

              <h1 className="mt-2 font-display text-[clamp(1.85rem,3vw,2.35rem)] font-semibold leading-tight text-[#111214]">
                {product.name}
              </h1>
              <p className="mt-2 text-sm font-medium text-[#111214]">{product.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#5A5E66]">{product.longDescription}</p>

              <div className="mt-6 border-t border-black/10 pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-[#5A5E66]">Configured Total</span>
                  <span className="font-mono-tech text-2xl font-semibold tabular-nums text-[#111214]">
                    {formatPrice(configuredPrice)}
                  </span>
                </div>
              </div>

              {/* Finish Selector */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#111214]">Finish</span>
                  <span className="text-[#5A5E66]">{activeFinish.name}</span>
                </div>
                <div className="mt-2.5 flex items-center gap-3">
                  {product.finishes.map((finish, idx) => {
                    const active = idx === selectedFinishIdx;
                    return (
                      <button
                        key={finish.id}
                        type="button"
                        onClick={() => setSelectedFinishIdx(idx)}
                        aria-label={`Choose ${finish.name} finish`}
                        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform cursor-pointer ${
                          active ? 'border-[#D45B35] scale-105' : 'border-black/15 hover:scale-105'
                        }`}
                        style={{ backgroundColor: finish.hex }}
                      >
                        {active && <span className="h-2 w-2 rounded-full bg-white shadow" />}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-[#5A5E66]">{activeFinish.description}</p>
              </div>

              {/* Configuration Selector */}
              <div className="mt-6">
                <span className="block text-xs font-medium text-[#111214]">
                  {product.configurationLabel}
                </span>
                <div className="mt-2.5 space-y-2">
                  {product.configurations.map((opt, idx) => {
                    const active = idx === selectedConfigIdx;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedConfigIdx(idx)}
                        className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#111214] bg-[#F7F7F5]'
                            : 'border-black/10 bg-white hover:border-black/25'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-medium text-[#111214]">{opt.label}</div>
                          <div className="text-xs text-[#5A5E66]">{opt.detail}</div>
                        </div>
                        <span className="font-mono-tech text-xs text-[#111214] tabular-nums">
                          {opt.priceDelta === 0 ? 'Included' : `+${formatPrice(opt.priceDelta)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => addToBag(product, activeFinish, activeConfig, true)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#111214] py-3.5 text-sm font-medium text-white hover:bg-[#D45B35] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Add to Bag · {formatPrice(configuredPrice)}</span>
                </button>
                <Link
                  to={`/compare?items=${product.id}`}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-black/15 py-2.5 text-xs font-medium text-[#111214] hover:border-[#D45B35] transition-colors"
                >
                  <span>Compare {product.name} Specifications</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <ul className="mt-6 space-y-2 border-t border-black/10 pt-4 text-xs text-[#5A5E66]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#1D6B42]" />
                  <span>Two-year standard KOVA hardware warranty included</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-[#1D6B42]" />
                  <span>Complimentary 30-day trial and insured return courier</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Product-Specific Storytelling Chapters */}
        <section className="mt-24 border-t border-black/10 pt-16">
          <p className="text-xs font-mono-tech tracking-wider text-[#D45B35]">Engineering Breakdown</p>
          <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.25rem)] font-semibold">
            Built from first principles for {product.name}.
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {product.storyChapters.map((chapter) => (
              <div key={chapter.index} className="flex flex-col justify-between rounded-xl border border-black/10 bg-white p-7">
                <div>
                  <span className="font-mono-tech text-xs text-[#D45B35]">{chapter.index}.</span>
                  <h3 className="mt-2 font-display text-xl font-semibold">{chapter.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#5A5E66]">{chapter.summary}</p>
                </div>
                <div className="mt-6 border-t border-black/10 pt-4 flex items-baseline justify-between">
                  <span className="text-xs text-[#5A5E66]">{chapter.metricLabel}</span>
                  <span className="font-mono-tech text-sm font-semibold tabular-nums">{chapter.metricValue}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Product Gallery & Grouped Technical Specifications Split */}
        <section className="mt-20 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ProductGallery product={product} activeFinish={activeFinish} />
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold">Technical Specifications</h2>

              <div
                className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE6] p-1"
                role="tablist"
                aria-label="Specification category filter"
              >
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'compute', label: 'Compute & Display' },
                    { id: 'optics', label: 'Optics & I/O' },
                    { id: 'chassis', label: 'Chassis & Power' },
                  ] as const
                ).map((tab) => {
                  const active = specGroup === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSpecGroup(tab.id)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-[#111214] shadow-sm'
                          : 'text-[#5A5E66] hover:text-[#111214]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <dl className="mt-5 divide-y divide-black/10 border-y border-black/10">
              {specRows.map((row) => (
                <div key={row.label} className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-medium text-[#5A5E66]">{row.label}</dt>
                  <dd className="sm:col-span-2 text-sm text-[#111214] tabular-nums">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Related Products */}
        <section className="mt-24 border-t border-black/10 pt-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono-tech tracking-wider text-[#D45B35]">Ecosystem Pairing</p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
                Designed to work beside {product.name}.
              </h2>
            </div>
            <Link to="/compare" className="text-sm font-medium hover:text-[#D45B35] whitespace-nowrap">
              Compare All →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      </div>

      {/* Compact Mobile Purchase Bar (< lg, max ~60px height) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-black/10 bg-white/96 px-4 py-2.5 lg:hidden">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-[#111214]">
              {product.name} · {activeFinish.name}
            </div>
            <div className="font-mono-tech text-xs text-[#5A5E66] tabular-nums">
              {activeConfig.label} · {formatPrice(configuredPrice)}
            </div>
          </div>
          <button
            type="button"
            onClick={() => addToBag(product, activeFinish, activeConfig, true)}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#111214] px-4 py-2 text-xs font-medium text-white hover:bg-[#D45B35] cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
