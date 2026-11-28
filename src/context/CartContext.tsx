import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { CartItem, DemoOrderReceipt, Product, ProductFinish, ProductOption } from '../types/product';
import { generateDemoOrderNumber } from '../utils/helpers';

const STORAGE_KEY = 'kova_shopping_bag_v1';

interface CartContextValue {
  items: CartItem[];
  isDrawerOpen: boolean;
  totalCount: number;
  subtotal: number;
  lastOrder: DemoOrderReceipt | null;
  toastMessage: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToBag: (product: Product, finish: ProductFinish, config: ProductOption, openOnAdd?: boolean) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearBag: () => void;
  placeDemoOrder: (details: { name: string; email: string; city: string }) => DemoOrderReceipt;
  clearLastOrder: () => void;
  dismissToast: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

function loadInitialItems(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item && typeof item.key === 'string' && typeof item.productId === 'string' && typeof item.quantity === 'number')
    );
  } catch {
    return [];
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(loadInitialItems);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<DemoOrderReceipt | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [items]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const openDrawer = useCallback(() => {
    setLastOrder(null);
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const addToBag = useCallback(
    (product: Product, finish: ProductFinish, config: ProductOption, openOnAdd = true) => {
      const key = `${product.id}__${finish.id}__${config.id}`;
      const unitPrice = product.basePrice + config.priceDelta;

      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(i.quantity + 1, 10) } : i));
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            categoryLabel: product.categoryLabel,
            finishId: finish.id,
            finishName: finish.name,
            finishHex: finish.hex,
            configId: config.id,
            configLabel: config.label,
            unitPrice,
            quantity: 1,
            heroImage: product.heroImage,
          },
        ];
      });

      setLastOrder(null);
      setToastMessage(`Added ${product.name} (${finish.name}) to bag`);
      if (openOnAdd) {
        setIsDrawerOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    const clamped = Math.min(Math.max(1, quantity), 10);
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, quantity: clamped } : item)));
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearBag = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0), [items]);

  const placeDemoOrder = useCallback(
    (details: { name: string; email: string; city: string }): DemoOrderReceipt => {
      const receipt: DemoOrderReceipt = {
        orderNumber: generateDemoOrderNumber(),
        placedAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        customerName: details.name.trim(),
        customerEmail: details.email.trim(),
        shippingCity: details.city.trim(),
        items: [...items],
        subtotal,
      };
      setLastOrder(receipt);
      setItems([]);
      return receipt;
    },
    [items, subtotal]
  );

  const clearLastOrder = useCallback(() => setLastOrder(null), []);
  const dismissToast = useCallback(() => setToastMessage(null), []);

  const value = useMemo(
    () => ({
      items,
      isDrawerOpen,
      totalCount,
      subtotal,
      lastOrder,
      toastMessage,
      openDrawer,
      closeDrawer,
      addToBag,
      updateQuantity,
      removeItem,
      clearBag,
      placeDemoOrder,
      clearLastOrder,
      dismissToast,
    }),
    [
      items,
      isDrawerOpen,
      totalCount,
      subtotal,
      lastOrder,
      toastMessage,
      openDrawer,
      closeDrawer,
      addToBag,
      updateQuantity,
      removeItem,
      clearBag,
      placeDemoOrder,
      clearLastOrder,
      dismissToast,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
