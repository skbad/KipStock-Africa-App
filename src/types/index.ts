export interface UnitConversion {
  unit: string;
  factor: number;
  price: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  stock: number;
  lowStockThreshold: number;
  unit: string;
  costPrice: number;
  sellPrice: number;
  baseUnit?: string;
  unitConversions?: UnitConversion[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Sale {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: string;
  amountPaid: number;
  date: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  paymentMethod: string;
}