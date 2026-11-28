import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { gsap, revealBatch } from '../animations/gsap';
import { ProductCard } from '../components/ui/ProductCard';
import { SectionHeading } from '../components/ui/SectionHeading';

export const ProductEcosystem: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      revealBatch(el.querySelectorAll('.ecosystem-card'), el);
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const [flagship, ...restProducts] = PRODUCTS;

  return (
    <section ref={sectionRef} className="bg-[#EFECE6] text-[#111214] py-20 sm:py-28 border-y border-black/8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            kicker="Hardware Ecosystem"
            title="Four instruments. One unified architecture."
            description="Select any finish to preview its tone, add directly to your shopping bag, or open the interactive 3D studio."
          />
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#111214] hover:text-[#D45B35] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Asymmetric Editorial Grid: Flagship spans wide, 3 remaining devices form balanced triad */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="ecosystem-card md:col-span-2 lg:col-span-3">
            <ProductCard product={flagship} featured />
          </div>
          {restProducts.map((product) => (
            <div key={product.id} className="ecosystem-card">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
