import { create } from "zustand";

export type Currency = {
  code: string;
  symbol: string;
  name: string;
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  lowStockThreshold: number;
  unit: string;
  createdAt: string;
  updatedAt: string;
};

export type SaleItem = {
  productId: string;
  name: string;
  qty: number;
  price: number;
  discountType: "percentage" | "fixed";
  discountValue: number;
};

export type Sale = {
  id: string;
  ref: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: string;
  customerName: string;
  currency: string;
  createdAt: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  country: string;
  creditLimit: number;
  balance: number;
  createdAt: string;
  updatedAt: string;
};

export type Settings = {
  businessName: string;
  address: string;
  phone: string;
  email: string;
  currency: Currency;
  taxRate: number;
};

type StoreState = {
  products: Product[];
  sales: Sale[];
  customers: Customer[];
  settings: Settings;
  formatMoney: (amount: number) => string;
  addProduct: (data: Omit<Product, "id" | "createdAt" | "updatedAt">) => void;
  addSale: (data: Omit<Sale, "id" | "ref" | "createdAt">) => Sale;
  addCustomer: (data: Omit<Customer, "id" | "createdAt" | "updatedAt" | "balance">) => Customer;
};

const defaultSettings: Settings = {
  businessName: "African SME Trading",
  address: "123 Market Street, Lagos",
  phone: "+234 803 123 4567",
  email: "contact@sme-trading.com",
  currency: { code: "NGN", symbol: "₦", name: "Nigerian Naira" },
  taxRate: 7.5,
};

const sampleProducts: Product[] = [
  { id: "p1", name: "Coca Cola 50cl", sku: "BEV-001", category: "Beverages", costPrice: 150, sellPrice: 250, stock: 120, lowStockThreshold: 24, unit: "Pieces", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: "p2", name: "Indomie Noodles", sku: "FOOD-002", category: "Food", costPrice: 100, sellPrice: 150, stock: 200, lowStockThreshold: 50, unit: "Packs", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: "p3", name: "Dettol Soap 175g", sku: "HPC-003", category: "Personal Care", costPrice: 300, sellPrice: 450, stock: 15, lowStockThreshold: 20, unit: "Pieces", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: "p4", name: "Pen Bic", sku: "STAT-004", category: "Stationery", costPrice: 50, sellPrice: 100, stock: 500, lowStockThreshold: 100, unit: "Pieces", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: "p5", name: "Exercise Book", sku: "STAT-005", category: "Stationery", costPrice: 120, sellPrice: 200, stock: 0, lowStockThreshold: 50, unit: "Pieces", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

export const useStore = create<StoreState>((set, get) => ({
  products: sampleProducts,
  sales: [],
  customers: [],
  settings: defaultSettings,
  formatMoney: (amount: number) => {
    const { settings } = get();
    return `${settings.currency.symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  },
  addProduct: (data) => {
    const newProduct: Product = {
      ...data,
      id: `p${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({ products: [...state.products, newProduct] }));
  },
  addSale: (data) => {
    const newSale: Sale = {
      ...data,
      id: `s${Date.now()}`,
      ref: `INV-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
    };
    set((state) => {
      const updatedProducts = state.products.map((p) => {
        const soldItem = data.items.find((i) => i.productId === p.id);
        return soldItem ? { ...p, stock: p.stock - soldItem.qty } : p;
      });
      return { sales: [newSale, ...state.sales], products: updatedProducts };
    });
    return newSale;
  },
  addCustomer: (data) => {
    const newCustomer: Customer = {
      ...data,
      id: `c${Date.now()}`,
      balance: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((state) => ({ customers: [...state.customers, newCustomer] }));
    return newCustomer;
  },
}));