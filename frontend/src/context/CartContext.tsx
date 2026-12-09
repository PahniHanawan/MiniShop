import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from '../types';

const CART_STORAGE_KEY = 'minishop_cart_v1';

function loadCartSafely(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.product_id === 'number' &&
        typeof item.name === 'string' &&
        typeof item.price === 'number' &&
        typeof item.stock === 'number' &&
        typeof item.quantity === 'number' &&
        item.quantity >= 1,
    );
  } catch {
    localStorage.removeItem(CART_STORAGE_KEY);
    return [];
  }
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  addItem: (product: Product, quantity?: number) => { ok: boolean; reason?: string };
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  applyServerStockSnapshot: (productId: number, availableStock: number) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => loadCartSafely());

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write failure
    }
  }, [items]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    if (product.stock <= 0) {
      return { ok: false, reason: 'Stok produk sedang habis.' };
    }

    let exceeded = false;
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === product.id);
      if (existing) {
        const nextQty = existing.quantity + quantity;
        if (nextQty > product.stock) {
          exceeded = true;
          return prev.map((i) =>
            i.product_id === product.id
              ? { ...i, stock: product.stock, price: product.price, name: product.name, image_url: product.image_url, quantity: product.stock }
              : i,
          );
        }
        return prev.map((i) =>
          i.product_id === product.id
            ? { ...i, stock: product.stock, price: product.price, name: product.name, image_url: product.image_url, quantity: nextQty }
            : i,
        );
      }

      const clampedQty = Math.min(quantity, product.stock);
      if (quantity > product.stock) {
        exceeded = true;
      }

      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          price: product.price,
          stock: product.stock,
          image_url: product.image_url,
          category_name: product.category?.name,
          quantity: clampedQty,
        },
      ];
    });

    if (exceeded) {
      return { ok: true, reason: `Jumlah disesuaikan ke batas stok (${product.stock}).` };
    }
    return { ok: true };
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.product_id !== productId) return item;
        const maxStock = Math.max(1, item.stock);
        const clamped = Math.max(1, Math.min(quantity, maxStock));
        return { ...item, quantity: clamped };
      }),
    );
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems((prev) => prev.filter((item) => item.product_id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const applyServerStockSnapshot = useCallback((productId: number, availableStock: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.product_id !== productId) return item;
        return {
          ...item,
          stock: availableStock,
          quantity: availableStock > 0 ? Math.min(item.quantity, availableStock) : item.quantity,
        };
      }),
    );
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const totalAmount = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalAmount,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        applyServerStockSnapshot,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
