import React, { createContext, useContext, useState, useEffect } from "react";
import { Product, Sale, Expense, CartItem } from "@/types";
import { toast } from "sonner";

interface Settings {
  businessName: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
}

interface StoreContextType {
  products: Product[];
  sales: Sale[];
  expenses: Expense[];
  cart: CartItem[];
  settings: Settings;
  addProduct: (p: Omit<Product, "id" | "createdAt">) => void;
  updateProduct: (id: string, p: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addToCart: (p: Product) => void;
  updateCartItem: (productId: string, updates: Partial<CartItem>) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  completeSale: (paymentMethod: string, amountPaid: number) => void;
  addExpense: (e: Omit<Expense, "id" | "createdAt">) => void;
  formatMoney: (n: number) => string;
}

const StoreContext = createContext<StoreContextType | null>(null);

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "1",
    sku: "BEV-0001",
    name: "Coca Cola 50cl",
    category: "Beverages",
    stock: 120,
    lowStockThreshold: 24,
    unit: "Pieces",
    costPrice: 150,
    sellPrice: 200,
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    sku: "BEV-0002",
    name: "Blood Tonic",
    category: "Pharmacy",
    stock: 10,
    lowStockThreshold: 5,
    unit: "Cartons",
    costPrice: 12000,
    sellPrice: 15000,
    baseUnit: "Bottles",
    unitConversions: [{ unit: "Bottles", factor: 12 }],
    createdAt: new Date().toISOString(),
  },
];

const SAMPLE_EXPENSES: Expense[] = [
  {
    id: "1",
    description: "Shop Rent",
    amount: 50000,
    category: "Rent",
    date: new Date().toISOString(),
    paymentMethod: "Bank Transfer",
  },
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>(SAMPLE_EXPENSES);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [settings, setSettings] = useState<Settings>({
    businessName: "African SME Mart",
    currency: "NGN",
    currencySymbol: "₦",
    taxRate: 7.5,
  });

  useEffect(() => {
    const saved = localStorage.getItem("sme-pos-data");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.products) setProducts(data.products);
        if (data.sales) setSales(data.sales);
        if (data.expenses) setExpenses(data.expenses);
        if (data.settings) setSettings(data.settings);
      } catch (e) {
        console.error("Failed to load saved data", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("sme-pos-data", JSON.stringify({ products, sales, expenses, settings }));
  }, [products, sales, expenses, settings]);

  const formatMoney = (n: number) => {
    return `${settings.currencySymbol}${n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  };

  const addProduct = (p: Omit<Product, "id" | "createdAt">) => {
    const newProduct: Product = {
      ...p,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [...prev, newProduct]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const addToCart = (p: Product) => {
    const existing = cart.find((i) => i.productId === p.id);
    if (existing) {
      updateCartItem(p.id, { quantity: existing.quantity + 1 });
    } else {
      setCart((prev) => [
        ...prev,
        {
          productId: p.id,
          name: p.name,
          unit: p.unit,
          quantity: 1,
          unitPrice: p.sellPrice,
          total: p.sellPrice,
        },
      ]);
    }
  };

  const updateCartItem = (productId: string, updates: Partial<CartItem>) => {
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, ...updates, total: (updates.unitPrice ?? item.unitPrice) * (updates.quantity ?? item.quantity) }
          : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => setCart([]);

  const completeSale = (paymentMethod: string, amountPaid: number) => {
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
    const taxAmount = subtotal * (settings.taxRate / 100);
    const total = subtotal + taxAmount;

    const newSale: Sale = {
      id: crypto.randomUUID(),
      items: cart.map((c) => ({ ...c })),
      subtotal,
      tax: taxAmount,
      total,
      paymentMethod,
      amountPaid,
      date: new Date().toISOString(),
    };

    setSales((prev) => [...prev, newSale]);

    // Deduct stock accurately based on unit conversions
    setProducts((prev) =>
      prev.map((p) => {
        const cartItem = cart.find((c) => c.productId === p.id);
        if (!cartItem) return p;

        let stockToDeduct = cartItem.quantity;

        if (p.unitConversions && p.unit !== p.unit) {
          const conversion = p.unitConversions.find((c) => c.unit === cartItem.unit);
          if (conversion) {
            stockToDeduct = cartItem.quantity / conversion.factor;
          }
        }

        return { ...p, stock: Math.max(0, p.stock - stockToDeduct) };
      })
    );

    clearCart();
  };

  const addExpense = (e: Omit<Expense, "id" | "createdAt">) => {
    const newExpense: Expense = {
      ...e,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [...prev, newExpense]);
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        sales,
        expenses,
        cart,
        settings,
        addProduct,
        updateProduct,
        deleteProduct,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        completeSale,
        addExpense,
        formatMoney,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}