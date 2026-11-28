import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { CartProvider } from './context/CartContext';
import { useCart } from './hooks/useCart';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ShoppingBagDrawer } from './components/product/ShoppingBagDrawer';
import { Loader } from './components/ui/Loader';

const HomePage = lazy(() => import('./pages/Home'));
const ProductsPage = lazy(() => import('./pages/Products'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetail'));
const ComparePage = lazy(() => import('./pages/Compare'));
const TechnologyPage = lazy(() => import('./pages/Technology'));
const AboutPage = lazy(() => import('./pages/About'));
const SupportPage = lazy(() => import('./pages/Support'));

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
};

const ToastNotification: React.FC = () => {
  const { toastMessage, dismissToast } = useCart();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-lg bg-white px-4 py-3 text-xs font-medium text-[#111214] shadow-xl border border-black/12 animate-kova-fade-up"
    >
      <Check className="h-3.5 w-3.5 text-[#D45B35]" />
      <span>{toastMessage}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="ml-1 text-[#5A5E66] hover:text-[#111214] cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <ScrollToTop />

        <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#111214]">
          <Navbar />

          <main className="flex-1">
            <Suspense fallback={<Loader label="Loading page" />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/products/:productId" element={<ProductDetailPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/technology" element={<TechnologyPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/support" element={<SupportPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </Suspense>
          </main>

          <Footer />
        </div>

        <ShoppingBagDrawer />
        <ToastNotification />
      </BrowserRouter>
    </CartProvider>
  );
}
