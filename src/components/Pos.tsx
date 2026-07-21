import { useState } from "react";
import { useStore, Product, SaleItem } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Search, ShoppingCart, Trash2, Plus, Minus } from "lucide-react";
import { toast } from "sonner";

export function POS() {
  const { products, addSale, formatMoney } = useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [customerName, setCustomerName] = useState("");
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id && item.unit === product.unit);
      if (existing) {
        return prev.map(item => 
          item.productId === product.id && item.unit === product.unit 
            ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price }
            : item
        );
      }
      return [...prev, {
        productId: product.id,
        name: product.name,
        unit: product.unit,
        quantity: 1,
        price: product.sellPrice,
        total: product.sellPrice
      }];
    });
  };

  const updateQuantity = (index: number, delta: number) => {
    setCart(prev => prev.map((item, i) => {
      if (i === index) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) return item;
        return { ...item, quantity: newQty, total: newQty * item.price };
      }
      return item;
    }));
  };

  const removeFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.total, 0);

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    addSale({
      items: cart,
      total: cartTotal,
      paymentMethod,
      customerName
    });
    setCart([]);
    setCustomerName("");
    setIsCheckoutOpen(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-6rem)]">
      <div className="lg:col-span-2 space-y-4 overflow-hidden flex flex-col">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Point of Sale</h1>
          <p className="text-slate-500 mt-1">Select products to add to cart</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input 
            placeholder="Search products by name or SKU..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12"
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto pb-4 flex-1">
          {filteredProducts.map(product => (
            <Card 
              key={product.id} 
              className="cursor-pointer hover:shadow-md hover:border-indigo-300 transition-all border-slate-200"
              onClick={() => addToCart(product)}
            >
              <CardContent className="p-4 flex flex-col items-center text-center h-full">
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-3">
                  <Plus className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="font-medium text-slate-900 text-sm line-clamp-2">{product.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{product.stock} {product.unit} in stock</p>
                <p className="text-lg font-bold text-indigo-600 mt-2">{formatMoney(product.sellPrice)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
        <CardHeader className="border-b border-slate-200">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <ShoppingCart className="w-5 h-5 text-indigo-600" />
            Current Sale
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 flex-1 overflow-y-auto">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-400">
              <ShoppingCart className="w-12 h-12 mb-2 opacity-50" />
              <p className="text-sm">Cart is empty</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item, index) => (
                <div key={index} className="flex items-center gap-3 p-2 rounded-lg bg-slate-50">
                  <div className="flex-1">
                    <p className="font-medium text-sm text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">{formatMoney(item.price)} × {item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => updateQuantity(index, -1)}>
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => updateQuantity(index, 1)}>
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => removeFromCart(index)}>
                    <Trash2 className="w-3 h-3 text-rose-500" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <div className="p-4 border-t border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-slate-900">Total</span>
            <span className="text-2xl font-bold text-indigo-600">{formatMoney(cartTotal)}</span>
          </div>
          <Button 
            className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white text-base"
            onClick={() => setIsCheckoutOpen(true)}
            disabled={cart.length === 0}
          >
            Checkout
          </Button>
        </div>
      </div>

      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Sale</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="customer">Customer Name (Optional)</Label>
              <Input 
                id="customer" 
                value={customerName} 
                onChange={(e) => setCustomerName(e.target.value)} 
                placeholder="Walk-in Customer" 
              />
            </div>
            <div className="space-y-2">
              <Label>Payment Method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="POS">POS</SelectItem>
                  <SelectItem value="Mobile Money">Mobile Money</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="p-4 bg-indigo-50 rounded-lg flex justify-between items-center">
              <span className="font-medium text-slate-700">Total Amount</span>
              <span className="text-xl font-bold text-indigo-600">{formatMoney(cartTotal)}</span>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={handleCheckout} className="bg-indigo-600 hover:bg-indigo-700 text-white">
              Confirm Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}