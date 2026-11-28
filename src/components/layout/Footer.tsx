import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { FOOTER_COLUMNS } from '../../data/navigation';
import { isValidEmail } from '../../utils/helpers';
import { KovaLogo } from '../ui/KovaLogo';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setStatus('error');
      return;
    }
    setStatus('subscribed');
    setEmail('');
  };

  return (
    <footer className="border-t border-black/10 bg-[#F3F1EC] text-[#111214]">
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-5">
            <Link to="/" aria-label="KOVA Home" className="inline-flex">
              <KovaLogo size="md" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#5A5E66]">
              Precision consumer instruments engineered in Zurich and Munich. Designed for repairability, optical clarity, and tactile permanence.
            </p>

            <form onSubmit={handleSubscribe} className="mt-7 max-w-sm" noValidate>
              <label htmlFor="footer-newsletter" className="block text-xs font-medium text-[#111214]">
                Engineering dispatches & firmware releases
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder="name@domain.com"
                  className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111214] placeholder:text-[#5A5E66] focus:border-[#D45B35] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#111214] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#D45B35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Join</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              {status === 'error' && (
                <p className="mt-2 text-xs text-[#B33919]">Please enter a valid email address.</p>
              )}
              {status === 'subscribed' && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#1D6B42]">
                  <Check className="h-3.5 w-3.5" />
                  <span>Subscribed to KOVA quarterly notes.</span>
                </p>
              )}
            </form>
          </div>

          {/* Footer Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-mono-tech tracking-wider text-[#5A5E66]">{col.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-[#111214]/80 hover:text-[#D45B35] transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-black/10 pt-8 text-xs text-[#5A5E66] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} KOVA Instruments AG. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/support#warranty" className="hover:text-[#111214]">
              Warranty Terms
            </Link>
            <Link to="/about#sustainability" className="hover:text-[#111214]">
              Environmental Report
            </Link>
            <Link to="/support" className="hover:text-[#111214]">
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
