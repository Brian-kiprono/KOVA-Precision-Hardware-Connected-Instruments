import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PRIMARY_NAV_LINKS } from '../../data/navigation';
import { PRODUCTS } from '../../data/products';
import { formatPrice } from '../../utils/formatPrice';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 top-16 z-30 overflow-y-auto bg-[#F7F7F5] text-[#111214] md:hidden animate-kova-fade-in"
      role="dialog"
      aria-label="Mobile navigation"
    >
      <div className="flex flex-col px-5 py-6">
        <nav className="flex flex-col divide-y divide-black/10">
          {PRIMARY_NAV_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              className="flex min-h-[48px] items-center justify-between py-3 font-display text-lg font-medium"
            >
              <span>{item.label}</span>
              <ArrowRight className="h-4 w-4 opacity-50" />
            </Link>
          ))}
        </nav>

        <div className="mt-8">
          <p className="text-xs font-mono-tech text-[#5A5E66]">Hardware Lineup</p>
          <div className="mt-3 grid grid-cols-1 gap-2.5">
            {PRODUCTS.map((product) => (
              <Link
                key={product.id}
                to={`/products/${product.slug}`}
                onClick={onClose}
                className="flex min-h-[48px] items-center justify-between rounded-lg border border-black/10 bg-white px-4 py-3"
              >
                <div>
                  <div className="text-sm font-semibold">{product.name}</div>
                  <div className="text-xs text-[#5A5E66]">{product.categoryLabel}</div>
                </div>
                <span className="text-xs font-mono-tech tabular-nums">{formatPrice(product.basePrice)}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
