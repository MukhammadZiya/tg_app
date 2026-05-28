"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { type Product, products } from "@/data/products";

export type CartItem = {
  product: Product;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  total: number;
  getQuantity: (productId: string) => number;
  addItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "vegukgangs-cart";

type StoredCart = Record<string, number>;

function normalizeCart(raw: StoredCart): StoredCart {
  return Object.fromEntries(
    Object.entries(raw)
      .filter(([productId, quantity]) => products.some((product) => product.id === productId) && quantity > 0)
      .map(([productId, quantity]) => [productId, Math.min(quantity, 99)])
  );
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<StoredCart>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setCart(normalizeCart(JSON.parse(stored) as StoredCart));
      }
    } catch {
      setCart({});
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);

  const getQuantity = useCallback((productId: string) => cart[productId] ?? 0, [cart]);

  const addItem = useCallback((productId: string) => {
    setCart((current) => {
      if (!products.some((product) => product.id === productId)) {
        return current;
      }

      return {
        ...current,
        [productId]: Math.min((current[productId] ?? 0) + 1, 99)
      };
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setCart((current) => {
      const nextQuantity = (current[productId] ?? 0) - 1;
      const next = { ...current };

      if (nextQuantity <= 0) {
        delete next[productId];
      } else {
        next[productId] = nextQuantity;
      }

      return next;
    });
  }, []);

  const clearCart = useCallback(() => setCart({}), []);

  const items = useMemo<CartItem[]>(
    () =>
      products
        .map((product) => ({
          product,
          quantity: cart[product.id] ?? 0
        }))
        .filter((item) => item.quantity > 0),
    [cart]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({ items, itemCount, total, getQuantity, addItem, removeItem, clearCart }),
    [addItem, clearCart, getQuantity, itemCount, items, removeItem, total]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
