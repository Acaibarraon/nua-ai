import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { OrderItem } from "@workspace/api-client-react";

export type CartItem = {
  id: string; // unique local id (could be timestamp) for cart items
  productId: number;
  productName: string;
  sizeLabel: string;
  quantity: number;
  unitPrice: number; // base size price
  total: number; // unitPrice * qty + toppings price * qty
  toppings: {
    toppingId: number;
    name: string;
    price: number;
  }[];
  imageUrl?: string | null;
  notes?: string | null;
};

interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, "id">) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem("acai-cart");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("acai-cart", JSON.stringify(items));
  }, [items]);

  const addToCart = (newItem: Omit<CartItem, "id">) => {
    const id = Date.now().toString();
    setItems((prev) => [...prev, { ...newItem, id }]);
  };

  const removeFromCart = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, item.quantity + delta);
          // Recalculate total: (unitPrice + toppings) * newQty
          const toppingTotal = item.toppings.reduce((acc, t) => acc + t.price, 0);
          const newTotal = (item.unitPrice + toppingTotal) * newQty;
          return { ...item, quantity: newQty, total: newTotal };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.total, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        itemCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
