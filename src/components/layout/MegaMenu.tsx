import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { formatPrice } from '../../utils/formatPrice';
import { ProductVisual } from '../ui/ProductVisual';

interface MegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MegaMenu: React.FC<MegaMenuProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="hidden md:block border-t border-black/10 bg-[#F7F7F5] text-[#111214] shadow-xl animate-kova-fade-in"
      role="region"
      aria-label="Products menu"
    >
      <div className="mx-auto max-w-[1280px] px-6 py-8 lg:px-8">
        <div className="grid grid-cols-4 gap-6">
          {PRODUCTS.map((product) => (
            <Link
              key={product.id}
              to={`/products/${product.slug}`}
              onClick={onClose}
              className="group flex flex-col rounded-lg border border-black/8 bg-white p-3.5 transition-colors hover:border-[#D45B35]"
            >
              <div className="aspect-[4/3] overflow-hidden rounded-md bg-[#ECEAE4]">
                <ProductVisual
                  product={product}
                  className="h-full w-full"
                  imgClassName="transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="font-display text-sm font-semibold text-[#111214] group-hover:text-[#D45B35]">
                  {product.name}
                </span>
                <span className="text-xs font-mono-tech text-[#5A5E66] tabular-nums">
                  {formatPrice(product.basePrice)}
                </span>
              </div>
              <span className="mt-0.5 text-xs text-[#5A5E66]">{product.categoryLabel}</span>
            </Link>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-black/8 pt-4 text-xs text-[#5A5E66]">
          <Link to="/products" onClick={onClose} className="inline-flex items-center gap-1.5 font-medium text-[#111214] hover:text-[#D45B35]">
            <span>View complete hardware catalog</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link to="/compare" onClick={onClose} className="inline-flex items-center gap-1.5 font-medium text-[#111214] hover:text-[#D45B35]">
            <span>Side-by-side specification comparison</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
