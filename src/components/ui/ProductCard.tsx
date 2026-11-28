import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { Product } from '../../types/product';
import { formatPrice } from '../../utils/formatPrice';
import { useCart } from '../../hooks/useCart';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  featured?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, featured = false }) => {
  const [selectedFinishIdx, setSelectedFinishIdx] = useState(0);
  const { addToBag } = useCart();

  const activeFinish = product.finishes[selectedFinishIdx] || product.finishes[0];
  const defaultConfig = product.configurations[0];

  return (
    <article
      className={`group flex flex-col justify-between overflow-hidden rounded-xl border border-black/8 bg-white transition-transform duration-200 hover:-translate-y-0.5 ${
        featured ? 'md:col-span-2 lg:grid lg:grid-cols-12' : ''
      }`}
    >
      <Link
        to={`/products/${product.slug}`}
        className={`block overflow-hidden ${featured ? 'lg:col-span-7 lg:h-full' : 'aspect-[4/3]'}`}
      >
        <ProductVisual
          product={product}
          finishHex={activeFinish.hex}
          className="h-full w-full"
          imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className={`flex flex-1 flex-col justify-between p-6 ${featured ? 'lg:col-span-5 lg:p-8' : ''}`}>
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#5A5E66]">
            <span>{product.categoryLabel}</span>
            <span className="font-mono-tech tabular-nums">{formatPrice(product.basePrice)}</span>
          </div>

          <Link to={`/products/${product.slug}`} className="mt-2 block">
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#111214] group-hover:text-[#D45B35] transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="mt-2.5 text-sm leading-relaxed text-[#5A5E66]">{product.shortDescription}</p>

          {/* Finish Swatches */}
          <div className="mt-5 flex items-center gap-2.5">
            {product.finishes.map((finish, idx) => (
              <button
                key={finish.id}
                type="button"
                onClick={() => setSelectedFinishIdx(idx)}
                aria-label={`${product.name} finish ${finish.name}`}
                title={finish.name}
                className={`h-5 w-5 rounded-full border transition-transform ${
                  selectedFinishIdx === idx
                    ? 'border-[#111214] scale-110 ring-2 ring-[#D45B35]/35'
                    : 'border-black/20 hover:scale-105'
                }`}
                style={{ backgroundColor: finish.hex }}
              />
            ))}
            <span className="ml-1 text-xs text-[#5A5E66]">{activeFinish.name}</span>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 pt-4 border-t border-black/8">
          <Link
            to={`/products/${product.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111214] hover:text-[#D45B35] transition-colors whitespace-nowrap"
          >
            <span>Explore</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => addToBag(product, activeFinish, defaultConfig, true)}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#111214] px-4 py-2 text-xs font-medium text-white hover:bg-[#D45B35] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add to Bag</span>
          </button>
        </div>
      </div>
    </article>
  );
};
