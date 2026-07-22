import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export type Currency = {
  code: string;
  symbol: string;
  country: string;
  name: string;
};

export const CURRENCIES: Currency[] = [
  { code: "NGN", symbol: "₦", country: "Nigeria", name: "Naira" },
  { code: "GHS", symbol: "GH₵", country: "Ghana", name: "Cedi" },
  { code: "KES", symbol: "KSh", country: "Kenya", name: "Shilling" },
  { code: "UGX", symbol: "USh", country: "Uganda", name: "Shilling" },
  { code: "TZS", symbol: "TSh", country: "Tanzania", name: "Shilling" },
  { code: "ZAR", symbol: "R", country: "South Africa", name: "Rand" },
  { code: "ZMW", symbol: "ZK", country: "Zambia", name: "Kwacha" },
  { code: "RWF", symbol: "FRw", country: "Rwanda", name: "Franc" },
  { code: "BWP", symbol: "P", country: "Botswana", name: "Pula" },
  { code: "NAD", symbol: "$", country: "Namibia", name: "Dollar" },
];

export const BUSINESS_TYPES = [
  "Retailer", "Pharmacy", "Supermarket", "Wholesaler", "Distributor", 
  "Fashion Store", "Provision Shop", "Hardware Store", "Electronics Shop", 
  "Restaurant", "Service Business", "Small Manufacturer"
];

export const BUSINESS_CATEGORIES = [
  "Food & Beverages", "Health & Wellness", "Clothing & Apparel", "Electronics", 
  "Home & Kitchen", "Beauty & Cosmetics", "Automotive", "Industrial", 
  "Agriculture", "Office Supplies", "Toys & Games", "Sports & Fitness"
];

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  businessName: string;
  email: string;
  password: string;
  businessType: string;
  businessCategories: string[];
  createdAt: string;
};

export type UnitConversion = {
  unit: string;
  factor: number;
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  lowStockThreshold: number;
  unitConversions?: UnitConversion[];
  createdAt: string;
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
  customerPhone?: string;
  currency: string;
  amountPaid: number;
  change: number;
  cashierName: string;
  createdAt: string;
};

export type Expense = {
  id: string;
  category: string;
  amount: number;
  paymentMethod: string;
  reference: string;
  description: string;
  currency: string;
  createdAt: string;
};

export type Employee = {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  basicSalary: number;
  allowances: number;
  deductions: number;
  bankName: string;
  accountNumber: string;
  paymentMethod: string;
  createdAt: string;
};

export type PayrollRecord = {
  id: string;
  employeeId: string;
  employeeName: string;
  month: string;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netPay: number;
  status: "Paid" | "Pending";
  createdAt: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  createdAt: string;
};

export type Settings = {
  businessName: string;
  phone: string;
  email: string;
  address: string;
  currency: Currency;
  taxRate: number;
  receiptSize: "58mm" | "80mm" | "A4";
  autoPrint: boolean;
  allowNegativeStock: boolean;
};

export type TimeFilter = "day" | "week" | "month" | "year" | "all";

export type CartItem = {
  productId: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

type Store = {
  currentUser: User | null;
  users: User[];
  products: Product[];
  sales: Sale[];
  expenses: Expense[];
  employees: Employee[];
  payroll: PayrollRecord[];
  customers: Customer[];
  cart: CartItem[];
  settings: Settings;
  register: (u: Omit<User, "id" | "createdAt">) => { success: boolean; message: string };
  login: (email: string, password: string) => { success: boolean; message: string };
  logout: () => void;
  addProduct: (p: Omit<Product, "id" | "createdAt">) => void;
  updateProduct: (id: string, p: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addSale: (s: Omit<Sale, "id" | "createdAt" | "ref">) => Sale;
  addExpense: (e: Omit<Expense, "id" | "createdAt">) => void;
  deleteExpense: (id: string) => void;
  addEmployee: (e: Omit<Employee, "id" | "createdAt">) => void;
  updateEmployee: (id: string, e: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  runPayroll: (employeeId: string, month: string) => void;
  addCustomer: (c: Omit<Customer, "id" | "createdAt">) => Customer;
  updateCustomer: (id: string, c: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  addToCart: (p: Product) => void;
  updateCartItem: (productId: string, updates: Partial<CartItem>) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  completeSale: (paymentMethod: string, amountPaid: number) => Sale | null;
  formatMoney: (amount: number, currencyCode?: string) => string;
  filterByTime: <T extends { createdAt: string }>(items: T[], filter: TimeFilter) => T[];
  validateCartStock: () => { isValid: boolean; errors: string[] };
  validateItemStock: (item: CartItem) => { isValid: boolean; error: string };
  getAvailableUnits: (product: Product) => { unit: string; factor: number }[];
  getStockInUnit: (product: Product, unit: string) => number;
};

const StoreContext = createContext<Store | null>(null);

const DEFAULT_SETTINGS: Settings = {
  businessName: "KipStock Africa",
  phone: "+234 800 000 0000",
  email: "info@kipstock.africa",
  address: "Lagos, Nigeria",
  currency: CURRENCIES[0],
  taxRate: 7.5,
  receiptSize: "80mm",
  autoPrint: true,
  allowNegativeStock: false,
};

const SEED_PRODUCTS: Omit<Product, "id" | "createdAt">[] = [
  { name: "Indomie Noodles (Carton)", sku: "IND-CTN-001", category: "Food", unit: "Pieces", costPrice: 55, sellPrice: 68, stock: 100, lowStockThreshold: 10, unitConversions: [{ unit: "Carton", factor: 40 }] },
  { name: "Coca-Cola 50cl (Pack)", sku: "COK-PCK-050", category: "Drinks", unit: "Pieces", costPrice: 100, sellPrice: 150, stock: 240, lowStockThreshold: 12, unitConversions: [{ unit: "Pack", factor: 12 }] },
  { name: "Dangote Sugar 1kg", sku: "DNG-SGR-1KG", category: "Groceries", unit: "Pieces", costPrice: 1200, sellPrice: 1600, stock: 65, lowStockThreshold: 15 },
  { name: "Peak Powdered Milk 400g", sku: "PK-MLK-400", category: "Groceries", unit: "Pieces", costPrice: 2800, sellPrice: 3500, stock: 3, lowStockThreshold: 8 },
  { name: "Power Oil 5L", sku: "PWR-OIL-5L", category: "Groceries", unit: "Pieces", costPrice: 6200, sellPrice: 7800, stock: 20, lowStockThreshold: 5 },
  { name: "Mamador Vegetable Oil 3.5L", sku: "MMD-OIL-35", category: "Groceries", unit: "Pieces", costPrice: 4800, sellPrice: 5900, stock: 0, lowStockThreshold: 6 },
];

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>(() => load<User[]>("kipstock_users", []));
  const [currentUser, setCurrentUser] = useState<User | null>(() => load<User | null>("kipstock_current_user", null));
  const [products, setProducts] = useState<Product[]>(() => {
    const existing = load<Product[]>("kipstock_products", []);
    if (existing.length > 0) return existing;
    return SEED_PRODUCTS.map((p) => ({ ...p, id: uid(), createdAt: new Date().toISOString() }));
  });
  const [sales, setSales] = useState<Sale[]>(() => load<Sale[]>("kipstock_sales", []));
  const [expenses, setExpenses] = useState<Expense[]>(() => load<Expense[]>("kipstock_expenses", []));
  const [employees, setEmployees] = useState<Employee[]>(() => load<Employee[]>("kipstock_employees", []));
  const [payroll, setPayroll] = useState<PayrollRecord[]>(() => load<PayrollRecord[]>("kipstock_payroll", []));
  const [customers, setCustomers] = useState<Customer[]>(() => load<Customer[]>("kipstock_customers", []));
  const [cart, setCart] = useState<CartItem[]>(() => load<CartItem[]>("kipstock_cart", []));
  const [settings, setSettings] = useState<Settings>(() => load<Settings>("kipstock_settings", DEFAULT_SETTINGS));

  useEffect(() => { localStorage.setItem("kipstock_users", JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem("kipstock_current_user", JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem("kipstock_products", JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem("kipstock_sales", JSON.stringify(sales)); }, [sales]);
  useEffect(() => { localStorage.setItem("kipstock_expenses", JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem("kipstock_employees", JSON.stringify(employees)); }, [employees]);
  useEffect(() => { localStorage.setItem("kipstock_payroll", JSON.stringify(payroll)); }, [payroll]);
  useEffect(() => { localStorage.setItem("kipstock_customers", JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem("kipstock_cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("kipstock_settings", JSON.stringify(settings)); }, [settings]);

  const register = useCallback((u: Omit<User, "id" | "createdAt">) => {
    if (users.some((x) => x.email === u.email)) {
      return { success: false, message: "Email already registered" };
    }
    if (users.some((x) => x.username === u.username)) {
      return { success: false, message: "Username already taken" };
    }
    const newUser: User = { ...u, id: uid(), createdAt: new Date().toISOString() };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    setSettings((prev) => ({ ...prev, businessName: u.businessName }));
    return { success: true, message: "Registration successful" };
  }, [users]);

  const login = useCallback((email: string, password: string) => {
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) {
      return { success: false, message: "Invalid email or password" };
    }
    setCurrentUser(user);
    setSettings((prev) => ({ ...prev, businessName: user.businessName }));
    return { success: true, message: "Login successful" };
  }, [users]);

  const logout = useCallback(() => {
    setCurrentUser(null);
  }, []);

  const addProduct = useCallback((p: Omit<Product, "id" | "createdAt">) => {
    setProducts((prev) => [{ ...p, id: uid(), createdAt: new Date().toISOString() }, ...prev]);
  }, []);

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const addSale = useCallback((s: Omit<Sale, "id" | "createdAt" | "ref">): Sale => {
    const sale: Sale = {
      ...s,
      id: uid(),
      ref: "INV-" + Date.now().toString().slice(-8),
      createdAt: new Date().toISOString(),
    };
    setSales((prev) => [sale, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const item = s.items.find((i) => i.productId === p.id);
        return item ? { ...p, stock: Math.max(0, p.stock - item.qty) } : p;
      })
    );
    return sale;
  }, []);

  const addExpense = useCallback((e: Omit<Expense, "id" | "createdAt">) => {
    setExpenses((prev) => [{ ...e, id: uid(), createdAt: new Date().toISOString() }, ...prev]);
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const addEmployee = useCallback((e: Omit<Employee, "id" | "createdAt">) => {
    setEmployees((prev) => [{ ...e, id: uid(), createdAt: new Date().toISOString() }, ...prev]);
  }, []);

  const updateEmployee = useCallback((id: string, patch: Partial<Employee>) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }, []);

  const deleteEmployee = useCallback((id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const runPayroll = useCallback((employeeId: string, month: string) => {
    const emp = employees.find((e) => e.id === employeeId);
    if (!emp) return;
    const exists = payroll.some((p) => p.employeeId === employeeId && p.month === month);
    if (exists) return;
    const netPay = emp.basicSalary + emp.allowances - emp.deductions;
    const record: PayrollRecord = {
      id: uid(),
      employeeId,
      employeeName: emp.name,
      month,
      basicSalary: emp.basicSalary,
      allowances: emp.allowances,
      deductions: emp.deductions,
      netPay,
      status: "Paid",
      createdAt: new Date().toISOString(),
    };
    setPayroll((prev) => [record, ...prev]);
  }, [employees, payroll]);

  const addCustomer = useCallback((c: Omit<Customer, "id" | "createdAt">): Customer => {
    const newCustomer: Customer = { ...c, id: uid(), createdAt: new Date().toISOString() };
    setCustomers((prev) => [newCustomer, ...prev]);
    return newCustomer;
  }, []);

  const updateCustomer = useCallback((id: string, patch: Partial<Customer>) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const deleteCustomer = useCallback((id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const updateSettings = useCallback((s: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...s }));
  }, []);

  const getAvailableUnits = useCallback((product: Product) => {
    return product.unitConversions 
      ? [{ unit: product.unit, factor: 1 }, ...product.unitConversions]
      : [{ unit: product.unit, factor: 1 }];
  }, []);

  const getStockInUnit = useCallback((product: Product, unit: string) => {
    const unitData = getAvailableUnits(product).find(u => u.unit === unit);
    if (!unitData) return 0;
    return Math.floor(product.stock * unitData.factor);
  }, [getAvailableUnits]);

  const addToCart = useCallback((p: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === p.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === p.id
            ? { ...item, quantity: item.quantity + 1, total: item.unitPrice * (item.quantity + 1) }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: p.id,
          name: p.name,
          unit: p.unit,
          quantity: 1,
          unitPrice: p.sellPrice,
          total: p.sellPrice,
        },
      ];
    });
  }, []);

  const updateCartItem = useCallback((productId: string, updates: Partial<CartItem>) => {
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, ...updates, total: (updates.unitPrice ?? item.unitPrice) * (updates.quantity ?? item.quantity) }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const validateItemStock = useCallback((item: CartItem): { isValid: boolean; error: string } => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return { isValid: false, error: "Product not found." };

    const unitData = getAvailableUnits(product).find(u => u.unit === item.unit);
    if (!unitData) return { isValid: false, error: `Unit ${item.unit} not valid for ${product.name}.` };

    const requestedBaseQty = item.quantity * unitData.factor;
    const availableBaseQty = product.stock;

    if (requestedBaseQty > availableBaseQty && !settings.allowNegativeStock) {
      const availableInSelectedUnit = Math.floor(availableBaseQty / unitData.factor);
      const remainder = availableBaseQty % unitData.factor;
      
      let availableStr = `${availableInSelectedUnit} ${item.unit}`;
      if (remainder > 0 && unitData.factor > 1) {
        availableStr += ` + ${remainder} ${product.unit}`;
      }
      availableStr += ` (${availableBaseQty} ${product.unit})`;

      return { 
        isValid: false, 
        error: `Insufficient stock. Available: ${availableStr}. Requested: ${item.quantity} ${item.unit}.` 
      };
    }

    if (requestedBaseQty > availableBaseQty && settings.allowNegativeStock) {
      return { 
        isValid: true, 
        error: `Warning: This sale will result in negative inventory for ${product.name}.` 
      };
    }

    return { isValid: true, error: "" };
  }, [products, settings.allowNegativeStock, getAvailableUnits]);

  const validateCartStock = useCallback(() => {
    const errors: string[] = [];
    let isValid = true;

    const combinedQuantities: Record<string, { baseQty: number; unit: string; qty: number }> = {};
    
    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;

      const unitData = getAvailableUnits(product).find(u => u.unit === item.unit);
      if (!unitData) continue;

      const requestedBaseQty = item.quantity * unitData.factor;
      
      if (!combinedQuantities[item.productId]) {
        combinedQuantities[item.productId] = { baseQty: 0, unit: item.unit, qty: 0 };
      }
      combinedQuantities[item.productId].baseQty += requestedBaseQty;
      combinedQuantities[item.productId].qty += item.quantity;
    }

    for (const productId in combinedQuantities) {
      const product = products.find((p) => p.id === productId);
      if (!product) continue;

      const combined = combinedQuantities[productId];
      if (combined.baseQty > product.stock && !settings.allowNegativeStock) {
        isValid = false;
        errors.push(`Insufficient stock for ${product.name}. Available: ${product.stock} ${product.unit}. Requested: ${combined.baseQty} ${product.unit}.`);
      }
    }

    return { isValid, errors };
  }, [cart, products, settings.allowNegativeStock, getAvailableUnits]);

  const completeSale = useCallback((paymentMethod: string, amountPaid: number): Sale | null => {
    const { isValid } = validateCartStock();
    if (!isValid) return null;

    let completedSale: Sale | null = null;

    setCart((currentCart) => {
      if (currentCart.length === 0) return currentCart;

      const subtotal = currentCart.reduce((sum, item) => sum + item.total, 0);
      const taxAmount = subtotal * (settings.taxRate / 100);
      const total = subtotal + taxAmount;
      const change = Math.max(0, amountPaid - total);

      const newSale: Sale = {
        id: uid(),
        ref: "INV-" + Date.now().toString().slice(-8),
        items: currentCart.map((c) => ({
          productId: c.productId,
          name: c.name,
          qty: c.quantity,
          price: c.unitPrice,
          discountType: "fixed" as const,
          discountValue: 0,
        })),
        subtotal,
        discount: 0,
        tax: taxAmount,
        total,
        paymentMethod,
        customerName: "Walk-in Customer",
        currency: settings.currency.code,
        amountPaid,
        change,
        cashierName: currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Cashier",
        createdAt: new Date().toISOString(),
      };

      completedSale = newSale;

      setSales((prev) => [newSale, ...prev]);

      setProducts((prev) =>
        prev.map((p) => {
          const cartItem = currentCart.find((c) => c.productId === p.id);
          if (!cartItem) return p;

          let stockToDeduct = cartItem.quantity;

          if (p.unitConversions && p.unit !== cartItem.unit) {
            const conversion = p.unitConversions.find((c) => c.unit === cartItem.unit);
            if (conversion) {
              stockToDeduct = cartItem.quantity * conversion.factor;
            }
          }

          return { ...p, stock: p.stock - stockToDeduct };
        })
      );

      return [];
    });

    return completedSale;
  }, [settings.taxRate, settings.currency, currentUser, validateCartStock]);

  const formatMoney = useCallback((amount: number, currencyCode?: string) => {
    const code = currencyCode || settings.currency.code;
    const cur = CURRENCIES.find((c) => c.code === code) || settings.currency;
    return `${cur.symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  }, [settings.currency]);

  const filterByTime = useCallback(<T extends { createdAt: string }>(items: T[], filter: TimeFilter): T[] => {
    if (filter === "all") return items;
    const now = new Date();
    return items.filter((item) => {
      const date = new Date(item.createdAt);
      if (filter === "day") {
        return date.toDateString() === now.toDateString();
      }
      if (filter === "week") {
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        return date >= startOfWeek;
      }
      if (filter === "month") {
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      }
      if (filter === "year") {
        return date.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, []);

  const value: Store = {
    currentUser, users, products, sales, expenses, employees, payroll, customers, cart, settings,
    register, login, logout,
    addProduct, updateProduct, deleteProduct,
    addSale, addExpense, deleteExpense,
    addEmployee, updateEmployee, deleteEmployee,
    runPayroll,
    addCustomer, updateCustomer, deleteCustomer,
    updateSettings, formatMoney, filterByTime,
    addToCart, updateCartItem, removeFromCart, clearCart, completeSale,
    validateCartStock, validateItemStock, getAvailableUnits, getStockInUnit,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within DataProvider");
  return ctx;
}