import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, SlidersHorizontal } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { ProductCategory } from '../types/product';
import { ProductCard } from '../components/ui/ProductCard';
import { SectionHeading } from '../components/ui/SectionHeading';

const CATEGORIES: { id: 'all' | ProductCategory; label: string }[] = [
  { id: 'all', label: 'All Instruments' },
  { id: 'smartphone', label: 'Smartphone' },
  { id: 'laptop', label: 'Workstation' },
  { id: 'wearable', label: 'Wearable' },
  { id: 'audio', label: 'Audio' },
];

export const Products: React.FC = () => {
  const [category, setCategory] = useState<'all' | ProductCategory>('all');
  const [sortOrder, setSortOrder] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const filteredProducts = useMemo(() => {
    const base = category === 'all' ? [...PRODUCTS] : PRODUCTS.filter((p) => p.category === category);
    if (sortOrder === 'price-asc') {
      base.sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortOrder === 'price-desc') {
      base.sort((a, b) => b.basePrice - a.basePrice);
    }
    return base;
  }, [category, sortOrder]);

  return (
    <div className="bg-[#F7F7F5] text-[#111214] pt-28 pb-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-black/10 pb-10">
          <SectionHeading
            kicker="Product Showroom"
            title="Precision hardware built to operate as a single system."
            description="Filter by device category, preview available material finishes, or open any instrument in interactive 3D."
          />
          <Link
            to="/compare"
            className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-white px-4 py-2.5 text-xs font-medium text-[#111214] hover:border-[#D45B35] transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Compare Specifications</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Filter & Sort Controls */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE6] p-1"
            role="tablist"
            aria-label="Filter hardware by category"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'bg-white text-[#111214] shadow-sm' : 'text-[#5A5E66] hover:text-[#111214]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="sort-products" className="text-xs text-[#5A5E66] whitespace-nowrap">
              Sort by
            </label>
            <select
              id="sort-products"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              className="rounded-lg border border-black/15 bg-white px-3 py-2 text-xs font-medium text-[#111214] focus:border-[#D45B35] focus:outline-none"
            >
              <option value="featured">Featured Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Products;
