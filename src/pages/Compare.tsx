import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { ProductId } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ProductVisual } from '../components/ui/ProductVisual';

const SPEC_ROWS: { key: string; label: string; getValue: (p: (typeof PRODUCTS)[number]) => string }[] = [
  { key: 'price', label: 'Starting Price', getValue: (p) => formatPrice(p.basePrice) },
  { key: 'category', label: 'Instrument Class', getValue: (p) => p.categoryLabel },
  { key: 'display', label: 'Display', getValue: (p) => p.specifications.display },
  { key: 'dimensions', label: 'Dimensions', getValue: (p) => p.specifications.dimensions },
  { key: 'weight', label: 'Weight', getValue: (p) => p.specifications.weight },
  { key: 'processor', label: 'Processor / Silicon', getValue: (p) => p.specifications.processor },
  { key: 'memory', label: 'Memory', getValue: (p) => p.specifications.memory },
  { key: 'storage', label: 'Storage', getValue: (p) => p.specifications.storage },
  { key: 'camera', label: 'Camera / Optics', getValue: (p) => p.specifications.camera },
  { key: 'battery', label: 'Battery & Power', getValue: (p) => p.specifications.battery },
  { key: 'connectivity', label: 'Connectivity', getValue: (p) => p.specifications.connectivity },
  { key: 'materials', label: 'Chassis & Materials', getValue: (p) => p.specifications.materials },
];

const DEFAULT_COMPARE_IDS: ProductId[] = ['kova-one', 'kova-studio-15', 'kova-chrono'];

export const Compare: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialParam = searchParams.get('items');

  const [selectedIds, setSelectedIds] = useState<ProductId[]>(() => {
    if (initialParam && PRODUCTS.some((p) => p.id === initialParam)) {
      const second = initialParam === 'kova-one' ? 'kova-studio-15' : 'kova-one';
      return [initialParam as ProductId, second];
    }
    return DEFAULT_COMPARE_IDS;
  });

  const [highlightDiffs, setHighlightDiffs] = useState(false);

  const selectedProducts = useMemo(
    () =>
      selectedIds
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p)),
    [selectedIds]
  );

  const handleSlotChange = (slotIdx: number, nextId: ProductId) => {
    setSelectedIds((prev) => {
      const next = [...prev];
      next[slotIdx] = nextId;
      return next;
    });
  };

  const handleToggleThird = () => {
    setSelectedIds((prev) => {
      if (prev.length >= 3) return prev.slice(0, 2);
      const unused = PRODUCTS.find((p) => !prev.includes(p.id))?.id || 'kova-acoustic-h1';
      return [...prev, unused];
    });
  };

  const handleReset = () => {
    setSelectedIds(DEFAULT_COMPARE_IDS);
    setHighlightDiffs(false);
  };

  return (
    <div className="bg-[#F7F7F5] text-[#111214] pt-28 pb-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-black/10 pb-10">
          <SectionHeading
            kicker="Specification Matrix"
            title="Compare KOVA instruments side by side."
            description="All comparison values are synchronized directly with our central engineering database."
          />

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <label className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-white px-3.5 py-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={highlightDiffs}
                onChange={(e) => setHighlightDiffs(e.target.checked)}
                className="accent-[#D45B35]"
              />
              <span>Highlight Differences</span>
            </label>

            <button
              type="button"
              onClick={handleToggleThird}
              className="rounded-lg border border-black/15 bg-white px-3.5 py-2 text-xs font-medium hover:border-[#D45B35] cursor-pointer"
            >
              {selectedIds.length >= 3 ? 'Compare 2 Devices' : 'Add 3rd Device'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 bg-white px-3.5 py-2 text-xs font-medium hover:border-[#D45B35] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Mobile Stacked Comparison Cards (< md) */}
        <div className="mt-8 space-y-6 md:hidden">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {selectedProducts.map((product, slotIdx) => (
              <div
                key={`mobile-header-${slotIdx}-${product.id}`}
                className="rounded-xl border border-black/10 bg-white p-4"
              >
                <div className="mb-2 text-[11px] font-mono-tech text-[#5A5E66]">
                  Device 0{slotIdx + 1}
                </div>
                <select
                  aria-label={`Select comparison device ${slotIdx + 1}`}
                  value={product.id}
                  onChange={(e) => handleSlotChange(slotIdx, e.target.value as ProductId)}
                  className="w-full rounded-lg border border-black/15 bg-[#F7F7F5] px-3 py-2 text-sm font-semibold text-[#111214] focus:border-[#D45B35] focus:outline-none"
                >
                  {PRODUCTS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name}
                    </option>
                  ))}
                </select>

                <Link to={`/products/${product.slug}`} className="mt-3 block overflow-hidden rounded-lg">
                  <ProductVisual product={product} className="aspect-[4/3]" />
                </Link>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="font-mono-tech font-medium tabular-nums">
                    {formatPrice(product.basePrice)}
                  </span>
                  <Link
                    to={`/products/${product.slug}`}
                    className="font-medium text-[#D45B35] hover:underline"
                  >
                    Configure →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            {SPEC_ROWS.map((row) => {
              const values = selectedProducts.map((p) => row.getValue(p));
              const hasVariation = new Set(values).size > 1;
              return (
                <div
                  key={`mobile-spec-${row.key}`}
                  className={`rounded-xl border border-black/10 p-4 ${
                    highlightDiffs && hasVariation ? 'bg-[#D45B35]/[0.06]' : 'bg-white'
                  }`}
                >
                  <div className="text-xs font-mono-tech text-[#D45B35]">{row.label}</div>
                  <div className="mt-2.5 space-y-2.5 divide-y divide-black/8">
                    {selectedProducts.map((product, idx) => (
                      <div key={`${row.key}-${idx}`} className="pt-2 first:pt-0">
                        <div className="text-[11px] font-medium text-[#5A5E66]">{product.name}</div>
                        <div className="mt-0.5 text-sm text-[#111214] tabular-nums leading-snug">
                          {values[idx]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Desktop Side-by-Side Comparison Matrix (>= md) */}
        <div className="mt-10 hidden md:block overflow-x-auto">
          <div className="min-w-[680px]">
            <div
              className={`grid gap-6 ${
                selectedProducts.length === 3 ? 'grid-cols-4' : 'grid-cols-3'
              }`}
            >
              <div className="flex flex-col justify-end pb-4">
                <span className="text-xs font-mono-tech text-[#5A5E66]">Select Models</span>
              </div>

              {selectedProducts.map((product, slotIdx) => (
                <div key={`${slotIdx}-${product.id}`} className="rounded-xl border border-black/10 bg-white p-4">
                  <select
                    aria-label={`Select comparison device ${slotIdx + 1}`}
                    value={product.id}
                    onChange={(e) => handleSlotChange(slotIdx, e.target.value as ProductId)}
                    className="w-full rounded-lg border border-black/15 bg-[#F7F7F5] px-3 py-2 text-sm font-semibold text-[#111214] focus:border-[#D45B35] focus:outline-none"
                  >
                    {PRODUCTS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.name}
                      </option>
                    ))}
                  </select>

                  <Link to={`/products/${product.slug}`} className="mt-3 block overflow-hidden rounded-lg">
                    <ProductVisual product={product} className="aspect-[4/3]" />
                  </Link>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-mono-tech font-medium tabular-nums">
                      {formatPrice(product.basePrice)}
                    </span>
                    <Link
                      to={`/products/${product.slug}`}
                      className="font-medium text-[#D45B35] hover:underline"
                    >
                      Configure →
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Matrix Rows */}
            <div className="mt-8 divide-y divide-black/10 bg-white rounded-xl overflow-hidden border border-black/10">
              {SPEC_ROWS.map((row) => {
                const values = selectedProducts.map((p) => row.getValue(p));
                const hasVariation = new Set(values).size > 1;
                return (
                  <div
                    key={row.key}
                    className={`grid gap-6 px-5 py-4 transition-colors ${
                      selectedProducts.length === 3 ? 'grid-cols-4' : 'grid-cols-3'
                    } ${highlightDiffs && hasVariation ? 'bg-[#D45B35]/[0.05]' : ''}`}
                  >
                    <div className="text-xs font-medium text-[#5A5E66]">{row.label}</div>
                    {values.map((val, idx) => (
                      <div key={idx} className="text-sm text-[#111214] tabular-nums leading-relaxed">
                        {val}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Compare;
