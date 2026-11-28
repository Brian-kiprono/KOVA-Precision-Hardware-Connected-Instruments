import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { PRIMARY_NAV_LINKS } from '../../data/navigation';
import { useCart } from '../../hooks/useCart';
import { KovaLogo } from '../ui/KovaLogo';
import { MegaMenu } from './MegaMenu';
import { MobileMenu } from './MobileMenu';
import { SearchOverlay } from './SearchOverlay';

export const Navbar: React.FC = () => {
  const { pathname } = useLocation();
  const { totalCount, openDrawer } = useCart();

  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        onMouseLeave={() => setMegaOpen(false)}
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 border-b border-black/8 ${
          scrolled || megaOpen ? 'bg-[#F7F7F5]/98 text-[#111214] shadow-xs' : 'bg-[#F7F7F5]/95 text-[#111214]'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Emblem + Wordmark */}
          <Link to="/" className="whitespace-nowrap shrink-0" aria-label="KOVA Home">
            <KovaLogo size="sm" />
          </Link>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {PRIMARY_NAV_LINKS.map((item) => {
              const isActive =
                item.to === '/products' ? pathname.startsWith('/products') : pathname === item.to;
              return (
                <div
                  key={item.to}
                  onMouseEnter={() => setMegaOpen(Boolean(item.hasMegaMenu))}
                  className="relative flex items-center"
                >
                  <Link
                    to={item.to}
                    onFocus={() => item.hasMegaMenu && setMegaOpen(true)}
                    className={`py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                      isActive
                        ? 'border-[#D45B35] text-[#111214]'
                        : 'border-transparent text-[#5A5E66] hover:text-[#111214]'
                    }`}
                  >
                    {item.label}
                  </Link>
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Primary Actions (Search + Bag + Mobile Trigger) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search KOVA hardware and support"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#111214] hover:bg-black/5 transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open shopping bag (${totalCount} items)`}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111214] px-3.5 text-xs font-medium text-white hover:bg-[#D45B35] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="tabular-nums">Bag ({totalCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#111214] md:hidden hover:bg-black/5 cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <MegaMenu isOpen={megaOpen} onClose={() => setMegaOpen(false)} />
      </header>

      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};
