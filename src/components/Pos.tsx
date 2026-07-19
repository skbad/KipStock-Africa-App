import React, { useState, useMemo } from "react";
import { useStore, SaleItem, Sale, Customer } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Search, ShoppingCart, Plus, Minus, X, CheckCircle2, Tag, UserPlus, UserX } from "lucide-react";

const PAYMENT_METHODS = ["Cash", "Bank Transfer", "POS", "Card", "Mobile Money"];

export function Pos() {
  const { products, addSale, settings, formatMoney, addCustomer } = useStore();
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [search, setSearch] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [discountValue, setDiscountValue] = useState("0");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [applyTax, setApplyTax] = useState(false);
  const [customTaxRate, setCustomTaxRate] = useState(settings.taxRate);
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [discountingItem, setDiscountingItem] = useState<SaleItem | null>(null);

  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  const itemDiscountAmount = (item: SaleItem) => {
    if (item.discountType === "percentage") {
      return (item.price * item.qty * item.discountValue) / 100;
    }
    return item.discountValue * item.qty;
  };

  const subtotal = useMemo(() => cart.reduce((sum, i) => sum + i.price * i.qty, 0), [cart]);
  const totalItemDiscounts = useMemo(() => cart.reduce((sum, i) => sum + itemDiscountAmount(i), 0), [cart]);
  
  const cartDiscountAmount = useMemo(() => {
    const val = Number(discountValue) || 0;
    return discountType === "percentage" ? (subtotal * val) / 100 : val;
  }, [discountValue, discountType, subtotal]);
  
  const totalDiscount = totalItemDiscounts + cartDiscountAmount;
  const taxableBase = Math.max(0, subtotal - totalDiscount);
  const taxAmount = useMemo(() => {
    return applyTax ? (taxableBase * customTaxRate) / 100 : 0;
  }, [applyTax, taxableBase, customTaxRate]);
  
  const total = Math.max(0, taxableBase + taxAmount);

  const addToCart = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    if (product.stock <= 0) {
      toast.error(`${product.name} is out of stock`);
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        if (existing.qty >= product.stock) {
          toast.error("Cannot add more than available stock");
          return prev;
        }
        return prev.map((i) => i.productId === productId ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...cart, { productId, name: product.name, qty: 1, price: product.sellPrice, discountType: "percentage", discountValue: 0 }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev.map((i) => {
        if (i.productId === productId) {
          const product = products.find((p) => p.id === productId);
          const newQty = i.qty + delta;
          if (newQty <= 0) return i;
          if (product && newQty > product.stock) {
            toast.error("Cannot exceed available stock");
            return i;
          }
          return { ...i, qty: newQty };
        }
        return i;
      }).filter((i) => i.qty > 0);
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const applyItemDiscount = (productId: string, type: "percentage" | "fixed", value: number) => {
    setCart((prev) => prev.map((i) => i.productId === productId ? { ...i, discountType: type, discountValue: value } : i));
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    const sale = addSale({
      items: cart,
      subtotal,
      discount: totalDiscount,
      tax: taxAmount,
      total,
      paymentMethod,
      customerName: customer ? customer.name : "Walk-in Customer",
      customerPhone: customer?.phone,
      currency: settings.currency.code,
    });
    setLastSale(sale);
    setCart([]);
    setDiscountValue("0");
    setApplyTax(false);
    setCustomTaxRate(settings.taxRate);
    setCustomer(null);
    toast.success("Sale completed successfully!");
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-white rounded-xl border border-stone-200 shadow-sm">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-stone-500">Customer</Label>
          <div className="flex gap-2">
            <div className="flex-1 px-3 py-2 rounded-lg bg-stone-50 border border-stone-200 text-sm text-stone-700 truncate">
              {customer ? `${customer.name} (${customer.phone})` : "Walk-in Customer"}
            </div>
            <Button size="sm" variant="outline" className="h-9 w-9 p-0" onClick={() => setShowCustomerForm(true)}>
              <UserPlus className="w-4 h-4" />
            </Button>
            {customer && (
              <Button size="sm" variant="outline" className="h-9 w-9 p-0 hover:bg-red-50 hover:text-red-500 hover:border-red-200" onClick={() => setCustomer(null)}>
                <UserX className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="disc-val" className="text-xs font-medium text-stone-500">Cart Discount</Label>
          <Input id="disc-val" type="number" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} className="h-9 text-sm" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-stone-500">Discount Type</Label>
          <Select value={discountType} onValueChange={(v: "percentage" | "fixed") => setDiscountType(v)}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="percentage">Percentage (%)</SelectItem>
              <SelectItem value="fixed">Fixed Amount</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-stone-500">Payment Method</Label>
          <Select value={paymentMethod} onValueChange={setPaymentMethod}>
            <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <Input
              placeholder="Search products by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-11 bg-white border-stone-200"
            />
          </div>
          <ScrollArea className="h-[calc(100vh-340px)] pr-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pb-4">
              {filteredProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p.id)}
                  disabled={p.stock <= 0}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    p.stock <= 0
                      ? "bg-stone-50 border-stone-200 opacity-50 cursor-not-allowed"
                      : "bg-white border-stone-200 hover:border-emerald-400 hover:shadow-md"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <ShoppingCart className="w-4 h-4" />
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      p.stock <= 0 ? "bg-rose-50 text-rose-600" : p.stock <= p.lowStockThreshold ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"
                    }`}>
                      {p.stock} left
                    </span>
                  </div>
                  <p className="font-medium text-stone-900 text-sm line-clamp-2 mb-1">{p.name}</p>
                  <p className="text-xs text-stone-400 mb-2">{p.sku}</p>
                  <p className="font-serif font-bold text-emerald-700">{formatMoney(p.sellPrice)}</p>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 shadow-sm flex flex-col h-[calc(100vh-340px)]">
          <div className="p-4 border-b border-stone-100">
            <h3 className="font-serif text-lg font-bold text-stone-900">Current Sale</h3>
            <p className="text-xs text-stone-500 mt-0.5">{cart.length} item(s) in cart</p>
          </div>
          
          <ScrollArea className="flex-1 px-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8">
                <ShoppingCart className="w-10 h-10 text-stone-300 mb-3" />
                <p className="text-sm text-stone-400">Cart is empty</p>
                <p className="text-xs text-stone-400 mt-1">Click products to add them</p>
              </div>
            ) : (
              <div className="space-y-2 py-4">
                {cart.map((item) => (
                  <div key={item.productId} className="p-2 rounded-lg bg-stone-50/50 border border-stone-100">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-stone-800 truncate">{item.name}</p>
                        <p className="text-xs text-stone-500">{formatMoney(item.price)} each</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={() => updateQty(item.productId, -1)}>
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-6 text-center text-sm font-medium">{item.qty}</span>
                        <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={() => updateQty(item.productId, 1)}>
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-stone-400 hover:text-red-500" onClick={() => removeFromCart(item.productId)}>
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-dashed border-stone-200">
                      <span className="text-xs text-stone-500">
                        Total: <span className="font-medium text-stone-700">{formatMoney(item.price * item.qty - itemDiscountAmount(item))}</span>
                      </span>
                      <button
                        onClick={() => setDiscountingItem(item)}
                        className={`flex items-center gap-1 text-xs px-2 py-1 rounded-md transition-colors ${
                          item.discountValue > 0
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "text-stone-500 hover:bg-stone-100"
                        }`}
                      >
                        <Tag className="w-3 h-3" />
                        {item.discountValue > 0 ? "Discount Applied" : "Add Discount"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <div className="p-4 border-t border-stone-100 space-y-3">
            <div className="flex items-center justify-between p-2 rounded-lg bg-stone-50 border border-stone-100">
              <div className="flex items-center gap-2">
                <Switch
                  checked={applyTax}
                  onCheckedChange={setApplyTax}
                  id="tax-switch"
                />
                <Label htmlFor="tax-switch" className="text-sm text-stone-600 cursor-pointer">
                  Apply Tax
                </Label>
              </div>
              <Input
                type="number"
                value={customTaxRate}
                onChange={(e) => setCustomTaxRate(Number(e.target.value) || 0)}
                disabled={!applyTax}
                className="w-16 h-7 text-sm text-right"
              />
              <span className="text-sm text-stone-600 font-medium">%</span>
            </div>

            <div className="space-y-1 pt-2 border-t border-stone-100">
              <div className="flex justify-between text-sm text-stone-500">
                <span>Subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              {totalDiscount > 0 && (
                <div className="flex justify-between text-sm text-rose-500">
                  <span>Total Discount</span>
                  <span>-{formatMoney(totalDiscount)}</span>
                </div>
              )}
              {applyTax && taxAmount > 0 && (
                <div className="flex justify-between text-sm text-stone-500">
                  <span>Tax ({customTaxRate}%)</span>
                  <span>{formatMoney(taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-serif text-lg font-bold text-stone-900 pt-1">
                <span>Total</span>
                <span className="text-emerald-700">{formatMoney(total)}</span>
              </div>
            </div>

            <Button 
              onClick={handleCheckout} 
              disabled={cart.length === 0}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-11 font-medium"
            >
              Complete Sale
            </Button>
          </div>
        </div>
      </div>

      {lastSale && (
        <ReceiptModal sale={lastSale} onClose={() => setLastSale(null)} />
      )}

      {showCustomerForm && (
        <CustomerForm
          open={showCustomerForm}
          onOpenChange={setShowCustomerForm}
          onSave={(c) => {
            const newCustomer = addCustomer(c);
            setCustomer(newCustomer);
            toast.success("Customer added and selected");
            setShowCustomerForm(false);
          }}
        />
      )}

      {discountingItem && (
        <ItemDiscountModal
          item={discountingItem}
          onClose={() => setDiscountingItem(null)}
          onApply={(type, value) => {
            applyItemDiscount(discountingItem.productId, type, value);
            setDiscountingItem(null);
            toast.success("Item discount applied");
          }}
          onRemove={() => {
            applyItemDiscount(discountingItem.productId, "percentage", 0);
            setDiscountingItem(null);
            toast.success("Item discount removed");
          }}
        />
      )}
    </div>
  );
}

function ItemDiscountModal({
  item,
  onClose,
  onApply,
  onRemove,
}: {
  item: SaleItem;
  onClose: () => void;
  onApply: (type: "percentage" | "fixed", value: number) => void;
  onRemove: () => void;
}) {
  const [type, setType] = useState<"percentage" | "fixed">(item.discountType);
  const [value, setValue] = useState(String(item.discountValue || ""));

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg">Item Discount</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-stone-500">{item.name}</p>
          <div className="space-y-1.5">
            <Label>Discount Type</Label>
            <Select value={type} onValueChange={(v: "percentage" | "fixed") => setType(v)}>
              <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="percentage">Percentage (%)</SelectItem>
                <SelectItem value="fixed">Fixed Amount</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="item-disc-val">Discount Value</Label>
            <Input id="item-disc-val" type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="0" />
          </div>
        </div>
        <DialogFooter className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onRemove}>
            Remove
          </Button>
          <Button
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={() => onApply(type, Number(value) || 0)}
          >
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CustomerForm({
  open,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSave: (c: Omit<Customer, "id" | "createdAt">) => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      toast.error("Name and Phone are required");
      return;
    }
    onSave({ name, phone, email, address });
    setName(""); setPhone(""); setEmail(""); setAddress("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Add New Customer</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cust-name">Name *</Label>
            <Input id="cust-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cust-phone">Phone *</Label>
            <Input id="cust-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234..." required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cust-email">Email</Label>
            <Input id="cust-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cust-addr">Address</Label>
            <Input id="cust-addr" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St" />
          </div>
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">Save Customer</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ReceiptModal({ sale, onClose }: { sale: Sale; onClose: () => void }) {
  const { settings, formatMoney } = useStore();
  
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-sm w-full max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 border-b border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h3 className="font-serif text-lg font-bold text-stone-900">Sale Completed</h3>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose} className="h-8 w-8 p-0">
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="p-5 font-mono text-sm text-stone-700">
          <div className="text-center mb-4">
            <p className="font-bold text-base">{settings.businessName}</p>
            <p className="text-xs text-stone-500">{settings.address}</p>
            <p className="text-xs text-stone-500">{settings.phone}</p>
          </div>
          <div className="border-t border-b border-dashed border-stone-200 py-2 mb-2 text-xs">
            <div className="flex justify-between">
              <span>Ref:</span>
              <span>{sale.ref}</span>
            </div>
            <div className="flex justify-between">
              <span>Date:</span>
              <span>{new Date(sale.createdAt).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Customer:</span>
              <span>{sale.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment:</span>
              <span>{sale.paymentMethod}</span>
            </div>
          </div>
          <div className="space-y-1 mb-2">
            {sale.items.map((i) => (
              <div key={i.productId} className="flex justify-between text-xs">
                <span>{i.name} x{i.qty}</span>
                <span>{formatMoney(i.price * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-dashed border-stone-200 pt-2 space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatMoney(sale.subtotal)}</span>
            </div>
            {sale.discount > 0 && (
              <div className="flex justify-between">
                <span>Discount:</span>
                <span>-{formatMoney(sale.discount)}</span>
              </div>
            )}
            {sale.tax > 0 && (
              <div className="flex justify-between">
                <span>Tax:</span>
                <span>{formatMoney(sale.tax)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-sm pt-1">
              <span>TOTAL:</span>
              <span>{formatMoney(sale.total)}</span>
            </div>
          </div>
          <div className="text-center text-xs text-stone-400 mt-4 pt-2 border-t border-dashed border-stone-200">
            <p>Thank you for your business!</p>
          </div>
        </div>
        <div className="p-4 border-t border-stone-100 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => window.print()}>
            Print Receipt
          </Button>
          <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={onClose}>
            New Sale
          </Button>
        </div>
      </div>
    </div>
  );
}