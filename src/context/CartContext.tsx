import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, StoreProduct } from '../types';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: StoreProduct, quantity?: number, selectedSize?: string, unitPrice?: number) => void;
  removeFromCart: (productId: string, selectedSize?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedSize?: string) => void;
  clearCart: () => void;
  totalCount: number;
  totalAmount: number;
}

const CartContext = createContext<CartContextType>({
  cart: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  totalCount: 0,
  totalAmount: 0,
});

function itemMatches(item: CartItem, productId: string, selectedSize?: string): boolean {
  const itemSize = item.selectedSize ?? item.product.size;
  const targetSize = selectedSize ?? item.product.size;
  return item.product.id === productId && itemSize === targetSize;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('applecare_store_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('applecare_store_cart', JSON.stringify(cart));
    } catch (_) {}
  }, [cart]);

  const addToCart = (
    product: StoreProduct,
    quantity = 1,
    selectedSize?: string,
    unitPrice?: number
  ) => {
    const resolvedSize = selectedSize ?? product.size;
    const resolvedPrice = unitPrice ?? product.price;
    setCart((prev) => {
      const existing = prev.find((item) => itemMatches(item, product.id, resolvedSize));
      if (existing) {
        return prev.map((item) =>
          itemMatches(item, product.id, resolvedSize)
            ? { ...item, unitPrice: resolvedPrice, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, selectedSize: resolvedSize, unitPrice: resolvedPrice, quantity }];
    });
  };

  const removeFromCart = (productId: string, selectedSize?: string) => {
    setCart((prev) => prev.filter((item) => !itemMatches(item, productId, selectedSize)));
  };

  const updateQuantity = (productId: string, quantity: number, selectedSize?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedSize);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        itemMatches(item, productId, selectedSize) ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + (item.unitPrice ?? item.product.price) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalCount,
        totalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
