import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { FAQ_ITEMS } from '../../data/faq';
import { formatPrice } from '../../utils/formatPrice';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const normalized = query.trim().toLowerCase();

  const matchingProducts = useMemo(() => {
    if (!normalized) return PRODUCTS;
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(normalized) ||
        p.categoryLabel.toLowerCase().includes(normalized) ||
        p.shortDescription.toLowerCase().includes(normalized) ||
        p.specifications.processor.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  const matchingFaqs = useMemo(() => {
    if (!normalized) return FAQ_ITEMS.slice(0, 3);
    return FAQ_ITEMS.filter(
      (f) => f.question.toLowerCase().includes(normalized) || f.answer.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-20 animate-kova-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Search KOVA"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-black/10 bg-[#F7F7F5] text-[#111214] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-black/10 bg-white px-4 py-3.5">
          <Search className="h-4 w-4 text-[#5A5E66]" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Kova One, Tandem OLED, planar drivers, warranty..."
            className="w-full bg-transparent text-sm text-[#111214] placeholder:text-[#5A5E66] focus:outline-none"
            aria-label="Search hardware and support"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#5A5E66] hover:bg-black/5 hover:text-[#111214] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-5 space-y-6">
          <div>
            <p className="text-xs font-mono-tech text-[#5A5E66]">Products ({matchingProducts.length})</p>
            {matchingProducts.length === 0 ? (
              <p className="mt-2 text-sm text-[#5A5E66]">No devices match "{query}".</p>
            ) : (
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matchingProducts.map((p) => (
                  <Link
                    key={p.id}
                    to={`/products/${p.slug}`}
                    onClick={onClose}
                    className="flex items-center justify-between rounded-lg border border-black/8 bg-white px-4 py-3 hover:border-[#D45B35] transition-colors"
                  >
                    <div>
                      <div className="text-sm font-semibold">{p.name}</div>
                      <div className="text-xs text-[#5A5E66]">{p.categoryLabel}</div>
                    </div>
                    <span className="text-xs font-mono-tech tabular-nums">{formatPrice(p.basePrice)}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-mono-tech text-[#5A5E66]">Support & Guides ({matchingFaqs.length})</p>
            {matchingFaqs.length === 0 ? (
              <p className="mt-2 text-sm text-[#5A5E66]">No support topics match "{query}".</p>
            ) : (
              <div className="mt-2.5 space-y-2">
                {matchingFaqs.map((faq) => (
                  <Link
                    key={faq.id}
                    to="/support"
                    onClick={onClose}
                    className="flex items-center justify-between rounded-lg border border-black/8 bg-white px-4 py-3 hover:border-[#D45B35] transition-colors"
                  >
                    <span className="text-sm text-[#111214] pr-4">{faq.question}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#5A5E66]" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
