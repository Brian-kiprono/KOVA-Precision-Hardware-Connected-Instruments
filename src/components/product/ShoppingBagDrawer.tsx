import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { formatPrice } from '../../utils/formatPrice';
import { isValidEmail } from '../../utils/helpers';

export const ShoppingBagDrawer: React.FC = () => {
  const {
    items,
    isDrawerOpen,
    totalCount,
    subtotal,
    lastOrder,
    closeDrawer,
    updateQuantity,
    removeItem,
    placeDemoOrder,
    clearLastOrder,
  } = useCart();

  const [checkoutMode, setCheckoutMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isDrawerOpen) {
      setCheckoutMode(false);
      setFormError(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (city.trim().length < 2) {
      setFormError('Please enter your shipping city.');
      return;
    }
    setFormError(null);
    placeDemoOrder({ name, email, city });
    setCheckoutMode(false);
    setName('');
    setEmail('');
    setCity('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 animate-kova-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={closeDrawer}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-[#F7F7F5] text-[#111214] shadow-2xl animate-kova-slide-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-5 bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#111214]" />
            <h2 className="font-display text-base font-semibold">
              Shopping Bag <span className="font-mono-tech text-xs text-[#5A5E66]">({totalCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-black/5 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {lastOrder ? (
            <div className="rounded-xl border border-black/10 bg-white p-6">
              <div className="flex items-center gap-2.5 text-[#1D6B42]">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-semibold">Demonstration Order Recorded</span>
              </div>
              <p className="mt-2 text-xs text-[#5A5E66]">
                No real payment was charged. This is a preview confirmation for your hardware configuration.
              </p>

              <div className="mt-5 space-y-2 border-t border-black/10 pt-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5A5E66]">Reference</span>
                  <span className="font-mono-tech font-medium">{lastOrder.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A5E66]">Recipient</span>
                  <span>{lastOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5A5E66]">Destination</span>
                  <span>{lastOrder.shippingCity}</span>
                </div>
                <div className="flex justify-between font-medium pt-2 border-t border-black/10">
                  <span>Configured Total</span>
                  <span className="font-mono-tech tabular-nums">{formatPrice(lastOrder.subtotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  clearLastOrder();
                  closeDrawer();
                }}
                className="mt-6 w-full rounded-lg bg-[#111214] py-2.5 text-xs font-medium text-white hover:bg-[#D45B35] transition-colors cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-10 w-10 text-[#5A5E66]/45" />
              <p className="mt-4 font-display text-base font-semibold">Your bag is empty</p>
              <p className="mt-1.5 max-w-xs text-sm text-[#5A5E66]">
                Explore the KOVA ecosystem to configure finishes and specifications.
              </p>
              <Link
                to="/products"
                onClick={closeDrawer}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#111214] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#D45B35] transition-colors"
              >
                <span>Browse Hardware</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : checkoutMode ? (
            <form onSubmit={handleCheckoutSubmit} className="space-y-4" noValidate>
              <div className="rounded-lg border border-black/10 bg-[#EFECE6] p-3.5 text-xs text-[#5A5E66]">
                Demonstration Checkout: validates contact details and generates a local order summary without collecting payment card numbers.
              </div>

              <div>
                <label htmlFor="checkout-name" className="block text-xs font-medium text-[#111214]">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Lindqvist"
                  className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#D45B35] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-xs font-medium text-[#111214]">
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@studio.ch"
                  className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#D45B35] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="checkout-city" className="block text-xs font-medium text-[#111214]">
                  Shipping City & Country
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Zurich, Switzerland"
                  className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm focus:border-[#D45B35] focus:outline-none"
                />
              </div>

              {formError && <p className="text-xs text-[#B33919]">{formError}</p>}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCheckoutMode(false)}
                  className="flex-1 rounded-lg border border-black/15 py-2.5 text-xs font-medium hover:bg-black/5 cursor-pointer"
                >
                  Back to Bag
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-[#D45B35] py-2.5 text-xs font-medium text-white hover:bg-[#BA4925] cursor-pointer"
                >
                  Confirm Demo Order
                </button>
              </div>
            </form>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-4 rounded-xl border border-black/8 bg-white p-4"
                >
                  <Link
                    to={`/products/${item.productId}`}
                    onClick={closeDrawer}
                    className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-[#ECEAE4]"
                    aria-label={`View ${item.name}`}
                  >
                    {item.heroImage ? (
                      <img
                        src={item.heroImage}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <svg viewBox="0 0 64 48" className="h-12 w-12" aria-hidden="true">
                        <rect x="12" y="8" width="40" height="26" rx="2.5" fill={item.finishHex} />
                        <rect x="15" y="11" width="34" height="20" rx="1" fill="#14161A" />
                        <rect x="7" y="36" width="50" height="4" rx="1.5" fill={item.finishHex} />
                      </svg>
                    )}
                    <span
                      className="absolute bottom-1 right-1 h-3 w-3 rounded-full border border-white shadow-sm"
                      style={{ backgroundColor: item.finishHex }}
                      title={item.finishName}
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/products/${item.productId}`}
                          onClick={closeDrawer}
                          className="text-sm font-semibold hover:text-[#D45B35] transition-colors"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#5A5E66]">
                          {item.finishName} · {item.configLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#5A5E66] hover:text-[#B33919] p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-black/12">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center hover:bg-black/5 cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-mono-tech tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center hover:bg-black/5 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-mono-tech font-medium tabular-nums">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && !checkoutMode && !lastOrder && (
          <div className="border-t border-black/10 bg-white px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5A5E66]">Subtotal</span>
              <span className="font-mono-tech text-base font-semibold tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-[#5A5E66]">Complimentary insured courier delivery included.</p>

            <button
              type="button"
              onClick={() => setCheckoutMode(true)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#111214] py-3 text-sm font-medium text-white hover:bg-[#D45B35] transition-colors cursor-pointer"
            >
              <span>Proceed to Demo Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
