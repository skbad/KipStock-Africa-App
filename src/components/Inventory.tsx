import React, { useState, useMemo } from "react";
import { useStore, Product } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Plus, Search, Package, Pencil, Trash2, AlertTriangle, Boxes, Tag, TrendingUp } from "lucide-react";

const UNITS = ["Pieces", "Packs", "Boxes", "Cartons", "Bottles", "Litres", "Kilograms", "Metres"];
const CATEGORIES = ["Food", "Drinks", "Groceries", "Toiletries", "Electronics", "Clothing", "Hardware", "Other"];

export function Inventory() {
  const { products, addProduct, updateProduct, deleteProduct, formatMoney } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
      const matchCat = filterCat === "all" || p.category === filterCat;
      return matchSearch && matchCat;
    });
  }, [products, search, filterCat]);

  const totalStockValue = products.reduce((sum, p) => sum + p.costPrice * p.stock, 0);
  const lowStock = products.filter((p) => p.stock <= p.lowStockThreshold).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">Inventory Management</h2>
          <p className="text-sm text-stone-500 mt-1">Track products, stock levels, and valuation</p>
        </div>
        <Button onClick={() => { setEditing(null); setShowForm(true); }} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-stone-500">Stock Value (Cost)</p>
              <p className="font-serif text-xl font-bold text-stone-900">{formatMoney(totalStockValue)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-stone-500">Low Stock Items</p>
              <p className="font-serif text-xl font-bold text-stone-900">{lowStock}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-stone-500">Out of Stock</p>
              <p className="font-serif text-xl font-bold text-stone-900">{outOfStock}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="flex gap-2 items-center">
            <Select value={filterCat} onValueChange={setFilterCat}>
              <SelectTrigger className="w-40 h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="relative sm:max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <Input
              placeholder="Search by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
        </div>
        
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-stone-800">No Products Found</h3>
            <p className="text-sm text-stone-500 mt-1">Add your first product to get started</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filtered.map((p) => (
              <div key={p.id} className="p-4 hover:bg-stone-50/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 ${
                    p.stock === 0 ? "bg-rose-50 text-rose-600" : p.stock <= p.lowStockThreshold ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"
                  }`}>
                    <Package className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-stone-900 truncate">{p.name}</p>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">{p.category}</span>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                      SKU: {p.sku} • Unit: {p.unit} • Cost: {formatMoney(p.costPrice)} • Price: {formatMoney(p.sellPrice)}
                    </p>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-stone-400">In Stock</p>
                    <p className={`font-bold ${p.stock === 0 ? "text-rose-600" : p.stock <= p.lowStockThreshold ? "text-amber-600" : "text-stone-900"}`}>
                      {p.stock}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => { setEditing(p); setShowForm(true); }}
                      className="text-stone-400 hover:text-stone-700 h-8 w-8 p-0"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        deleteProduct(p.id);
                        toast.success("Product deleted");
                      }}
                      className="text-stone-400 hover:text-red-500 h-8 w-8 p-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ProductForm
        open={showForm}
        onOpenChange={setShowForm}
        product={editing}
        onSave={(data) => {
          if (editing) {
            updateProduct(editing.id, data);
            toast.success("Product updated");
          } else {
            addProduct(data);
            toast.success("Product added");
          }
          setShowForm(false);
        }}
      />
    </div>
  );
}

function ProductForm({
  open,
  onOpenChange,
  product,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  product: Product | null;
  onSave: (data: Omit<Product, "id" | "createdAt">) => void;
}) {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("");
  const [unit, setUnit] = useState("Pieces");
  const [costPrice, setCostPrice] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const [stock, setStock] = useState("");
  const [lowStockThreshold, setLowStockThreshold] = useState("");

  React.useEffect(() => {
    if (product) {
      setName(product.name);
      setSku(product.sku);
      setCategory(product.category);
      setUnit(product.unit);
      setCostPrice(String(product.costPrice));
      setSellPrice(String(product.sellPrice));
      setStock(String(product.stock));
      setLowStockThreshold(String(product.lowStockThreshold));
    } else {
      setName(""); setSku(""); setCategory(""); setUnit("Pieces");
      setCostPrice(""); setSellPrice(""); setStock(""); setLowStockThreshold("");
    }
  }, [product, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !sku || !category || !costPrice || !sellPrice) {
      toast.error("Please fill in all required fields");
      return;
    }
    onSave({
      name,
      sku,
      category,
      unit,
      costPrice: Number(costPrice) || 0,
      sellPrice: Number(sellPrice) || 0,
      stock: Number(stock) || 0,
      lowStockThreshold: Number(lowStockThreshold) || 0,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {product ? "Edit Product" : "Add New Product"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="prod-name">Product Name *</Label>
            <Input id="prod-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Indomie Noodles" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prod-sku">SKU / Barcode *</Label>
              <Input id="prod-sku" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="IND-CTN-001" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-cat">Category *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="prod-cat"><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prod-unit">Unit of Measure</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger id="prod-unit"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-stock">Opening Stock</Label>
              <Input id="prod-stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="0" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prod-cost">Cost Price *</Label>
              <Input id="prod-cost" type="number" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} placeholder="0.00" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-sell">Selling Price *</Label>
              <Input id="prod-sell" type="number" value={sellPrice} onChange={(e) => setSellPrice(e.target.value)} placeholder="0.00" required />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prod-low">Low Stock Alert Threshold</Label>
            <Input id="prod-low" type="number" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.target.value)} placeholder="e.g. 10" />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {product ? "Update" : "Add"} Product
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}