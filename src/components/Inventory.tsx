import React, { useState, useMemo } from "react";
import { useStore, Product } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Package, Plus, Edit2, Archive, Search, Boxes, AlertTriangle, Trash2, X } from "lucide-react";

const DEFAULT_CATEGORIES = ["Beverages", "Food", "Electronics", "Fashion", "Hardware", "Pharmacy", "Groceries", "Other"];
const DEFAULT_UNITS = ["Pieces", "Packs", "Boxes", "Cartons", "Bottles", "Litres", "Kilograms", "Metres"];

export function Inventory() {
  const { products, addProduct, updateProduct, deleteProduct, formatMoney } = useStore();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [units, setUnits] = useState<string[]>(DEFAULT_UNITS);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);

  const filteredProducts = useMemo(() => {
    return products.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  const totalStockValue = useMemo(() => 
    products.reduce((sum, p) => sum + p.costPrice * p.stock, 0), 
  [products]);

  const lowStockCount = useMemo(() => 
    products.filter((p) => p.stock <= p.lowStockThreshold).length, 
  [products]);

  const handleEdit = (product: Product) => {
    setEditing(product);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    deleteProduct(id);
    toast.success("Product deleted");
  };

  const handleAddUnit = (unit: string) => {
    if (!units.includes(unit)) {
      setUnits([...units, unit]);
      toast.success(`Unit "${unit}" added`);
    } else {
      toast.error("Unit already exists");
    }
  };

  const handleRemoveUnit = (unit: string) => {
    if (products.some((p) => p.unit === unit || p.unitConversions?.some(uc => uc.unit === unit))) {
      toast.error(`Cannot remove "${unit}". It is currently used by products.`);
      return;
    }
    setUnits(units.filter((u) => u !== unit));
    toast.success(`Unit "${unit}" removed`);
  };

  const handleAddCategory = (category: string) => {
    if (!categories.includes(category)) {
      setCategories([...categories, category]);
      toast.success(`Category "${category}" added`);
    } else {
      toast.error("Category already exists");
    }
  };

  const handleEditCategory = (oldName: string, newName: string) => {
    if (!newName.trim()) return;
    setCategories(categories.map((c) => (c === oldName ? newName : c)));
    toast.success(`Category updated to "${newName}"`);
  };

  const handleRemoveCategory = (category: string) => {
    if (products.some((p) => p.category === category)) {
      toast.error(`Cannot remove "${category}". It is currently used by products.`);
      return;
    }
    setCategories(categories.filter((c) => c !== category));
    toast.success(`Category "${category}" removed`);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-stone-500">Total Products</CardTitle>
            <Package className="w-4 h-4 text-stone-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-serif font-bold text-stone-900">{products.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-stone-500">Stock Value</CardTitle>
            <Boxes className="w-4 h-4 text-stone-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-serif font-bold text-stone-900">{formatMoney(totalStockValue)}</p>
          </CardContent>
        </Card>
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-stone-500">Low Stock Items</CardTitle>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-serif font-bold text-stone-900">{lowStockCount}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <Input
            placeholder="Search by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-white border-stone-200"
          />
        </div>
        <Button 
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr className="text-left text-stone-500">
                <th className="p-4 font-medium">SKU</th>
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Stock</th>
                <th className="p-4 font-medium">Cost Price</th>
                <th className="p-4 font-medium">Sell Price</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-stone-400">
                    No products found. Click "Add Product" to create one.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr key={p.id} className="border-b border-stone-100 hover:bg-stone-50/50">
                    <td className="p-4 font-mono text-xs text-stone-500">{p.sku}</td>
                    <td className="p-4 font-medium text-stone-900">{p.name}</td>
                    <td className="p-4 text-stone-600">{p.category}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        p.stock <= 0 ? "bg-rose-50 text-rose-600" : 
                        p.stock <= p.lowStockThreshold ? "bg-amber-50 text-amber-600" : 
                        "bg-emerald-50 text-emerald-600"
                      }`}>
                        {p.stock} {p.unit}
                      </span>
                    </td>
                    <td className="p-4 text-stone-600">{formatMoney(p.costPrice)}</td>
                    <td className="p-4 font-medium text-stone-900">{formatMoney(p.sellPrice)}</td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => handleEdit(p)}>
                          <Edit2 className="w-4 h-4 text-stone-500" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:bg-red-50" onClick={() => handleDelete(p.id)}>
                          <Archive className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <ProductForm
          open={showForm}
          onOpenChange={setShowForm}
          editing={editing}
          units={units}
          categories={categories}
          onAddUnit={handleAddUnit}
          onRemoveUnit={handleRemoveUnit}
          onAddCategory={handleAddCategory}
          onEditCategory={handleEditCategory}
          onRemoveCategory={handleRemoveCategory}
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
      )}
    </div>
  );
}

function ProductForm({
  open,
  onOpenChange,
  editing,
  units,
  categories,
  onAddUnit,
  onRemoveUnit,
  onAddCategory,
  onEditCategory,
  onRemoveCategory,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing: Product | null;
  units: string[];
  categories: string[];
  onAddUnit: (unit: string) => void;
  onRemoveUnit: (unit: string) => void;
  onAddCategory: (category: string) => void;
  onEditCategory: (oldName: string, newName: string) => void;
  onRemoveCategory: (category: string) => void;
  onSave: (data: Omit<Product, "id" | "createdAt">) => void;
}) {
  const { products } = useStore();
  
  const [name, setName] = useState(editing?.name || "");
  const [category, setCategory] = useState(editing?.category || categories[0]);
  const [stock, setStock] = useState(String(editing?.stock ?? ""));
  const [lowStockThreshold, setLowStockThreshold] = useState(String(editing?.lowStockThreshold ?? "5"));
  const [unit, setUnit] = useState(editing?.unit || units[0]);
  const [costPrice, setCostPrice] = useState(String(editing?.costPrice ?? ""));
  const [sellPrice, setSellPrice] = useState(String(editing?.sellPrice ?? ""));
  const [priceMode, setPriceMode] = useState<"fixed" | "percentage">("fixed");
  const [markupPercentage, setMarkupPercentage] = useState("20");
  const [showUnitForm, setShowUnitForm] = useState(false);
  const [newUnit, setNewUnit] = useState("");
  const [showCatForm, setShowCatForm] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [editingCat, setEditingCat] = useState<string | null>(null);
  
  const [conversions, setConversions] = useState<{ unit: string; factor: number }[]>(editing?.unitConversions || []);
  const [convUnit, setConvUnit] = useState("");
  const [convFactor, setConvFactor] = useState("");

  React.useEffect(() => {
    if (priceMode === "percentage" && costPrice) {
      const cost = Number(costPrice) || 0;
      const markup = Number(markupPercentage) || 0;
      const calculated = cost + (cost * markup / 100);
      setSellPrice(calculated.toFixed(2));
    }
  }, [priceMode, costPrice, markupPercentage]);

  const generateSku = () => {
    const prefix = category.substring(0, 3).toUpperCase();
    const count = products.filter(p => p.category === category).length + 1;
    return `${prefix}-${String(count).padStart(4, "0")}`;
  };

  const handleAddConversion = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!convUnit || !convFactor || Number(convFactor) <= 0) {
      toast.error("Select a unit and enter a valid quantity");
      return;
    }
    if (conversions.some(c => c.unit === convUnit)) {
      toast.error("Conversion for this unit already exists");
      return;
    }
    setConversions([...conversions, { unit: convUnit, factor: Number(convFactor) }]);
    setConvUnit("");
    setConvFactor("");
  };

  const handleRemoveConversion = (unitToRemove: string) => {
    setConversions(conversions.filter(c => c.unit !== unitToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !costPrice || !sellPrice) {
      toast.error("Name, Cost Price, and Sell Price are required");
      return;
    }
    onSave({
      sku: editing?.sku || generateSku(),
      name,
      category,
      stock: Number(stock) || 0,
      lowStockThreshold: Number(lowStockThreshold) || 5,
      unit,
      costPrice: Number(costPrice) || 0,
      sellPrice: Number(sellPrice) || 0,
      unitConversions: conversions.length > 0 ? conversions : undefined,
    });
  };

  const handleAddNewUnit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!newUnit.trim()) {
      toast.error("Unit name cannot be empty");
      return;
    }
    onAddUnit(newUnit.trim());
    setUnit(newUnit.trim());
    setNewUnit("");
    setShowUnitForm(false);
  };

  const handleAddNewCategory = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!newCategory.trim()) {
      toast.error("Category name cannot be empty");
      return;
    }
    onAddCategory(newCategory.trim());
    setCategory(newCategory.trim());
    setNewCategory("");
    setShowCatForm(false);
  };

  const handleEditCategorySubmit = (e: React.MouseEvent, oldName: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!editingCat || !editingCat.trim()) return;
    onEditCategory(oldName, editingCat.trim());
    if (category === oldName) {
      setCategory(editingCat.trim());
    }
    setEditingCat(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {editing ? "Edit Product" : "Add New Product"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="prod-name">Product Name *</Label>
            <Input id="prod-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Coca Cola 50cl" required />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prod-cat">Category</Label>
              <div className="flex gap-2">
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="prod-cat" className="bg-white flex-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button 
                  type="button" 
                  variant="outline" 
                  className="px-3" 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowCatForm(!showCatForm);
                  }}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {showCatForm && (
                <div className="space-y-2 mt-2 p-3 rounded-lg bg-stone-50 border border-stone-200">
                  <div className="flex gap-2">
                    <Input
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Enter new category"
                      className="h-8 text-sm bg-white"
                    />
                    <Button 
                      type="button" 
                      size="sm" 
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={handleAddNewCategory}
                    >
                      Add
                    </Button>
                  </div>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {categories.map((c) => (
                      <div key={c} className="flex items-center justify-between bg-white rounded-md px-2 py-1 border border-stone-200 text-sm">
                        {editingCat === c ? (
                          <div className="flex flex-1 gap-1">
                            <Input
                              value={editingCat}
                              onChange={(e) => setEditingCat(e.target.value)}
                              className="h-6 text-xs py-0"
                              autoFocus
                            />
                            <Button 
                              type="button" 
                              size="sm" 
                              className="h-6 px-2 py-0 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                              onClick={(e) => handleEditCategorySubmit(e, c)}
                            >
                              Save
                            </Button>
                            <Button 
                              type="button" 
                              size="sm" 
                              variant="ghost" 
                              className="h-6 px-2 py-0 text-xs" 
                              onClick={() => setEditingCat(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <>
                            <span className="text-stone-700">{c}</span>
                            <div className="flex gap-1">
                              <button type="button" onClick={() => setEditingCat(c)} className="text-stone-400 hover:text-stone-700">
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button type="button" onClick={() => onRemoveCategory(c)} className="text-stone-400 hover:text-red-500">
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-unit">Unit of Measure</Label>
              <div className="flex gap-2">
                <Select value={unit} onValueChange={setUnit}>
                  <SelectTrigger id="prod-unit" className="bg-white flex-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {units.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button 
                  type="button" 
                  variant="outline" 
                  className="px-3" 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowUnitForm(!showUnitForm);
                  }}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {showUnitForm && (
                <div className="space-y-2 mt-2 p-3 rounded-lg bg-stone-50 border border-stone-200">
                  <div className="flex gap-2">
                    <Input
                      value={newUnit}
                      onChange={(e) => setNewUnit(e.target.value)}
                      placeholder="Enter new unit"
                      className="h-8 text-sm bg-white"
                    />
                    <Button 
                      type="button" 
                      size="sm" 
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={handleAddNewUnit}
                    >
                      Add
                    </Button>
                  </div>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {units.map((u) => (
                      <div key={u} className="flex items-center justify-between bg-white rounded-md px-2 py-1 border border-stone-200 text-sm">
                        <span className="text-stone-700">{u}</span>
                        <button type="button" onClick={() => onRemoveUnit(u)} className="text-stone-400 hover:text-red-500">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prod-stock">Opening Stock</Label>
              <Input id="prod-stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="0" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-low">Low Stock Alert At</Label>
              <Input id="prod-low" type="number" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.target.value)} placeholder="5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prod-cost">Cost Price *</Label>
            <Input id="prod-cost" type="number" step="0.01" value={costPrice} onChange={(e) => setCostPrice(e.target.value)} placeholder="0.00" required />
          </div>

          <div className="space-y-2">
            <Label>Selling Price *</Label>
            <div className="flex items-center gap-2 p-1 rounded-lg bg-stone-50 border border-stone-200">
              <button
                type="button"
                onClick={() => setPriceMode("fixed")}
                className={`flex-1 text-sm py-1.5 rounded-md transition-colors ${
                  priceMode === "fixed" ? "bg-white shadow-sm font-medium text-stone-900" : "text-stone-500"
                }`}
              >
                Fixed Price
              </button>
              <button
                type="button"
                onClick={() => setPriceMode("percentage")}
                className={`flex-1 text-sm py-1.5 rounded-md transition-colors ${
                  priceMode === "percentage" ? "bg-white shadow-sm font-medium text-stone-900" : "text-stone-500"
                }`}
              >
                By Percentage
              </button>
            </div>
            {priceMode === "fixed" ? (
              <Input
                type="number"
                step="0.01"
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                placeholder="0.00"
                required
              />
            ) : (
              <div className="flex gap-2">
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor="prod-markup" className="text-xs text-stone-500">Markup %</Label>
                  <Input
                    id="prod-markup"
                    type="number"
                    value={markupPercentage}
                    onChange={(e) => setMarkupPercentage(e.target.value)}
                    placeholder="20"
                  />
                </div>
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor="prod-sell" className="text-xs text-stone-500">Calculated Price</Label>
                  <Input
                    id="prod-sell"
                    type="number"
                    step="0.01"
                    value={sellPrice}
                    onChange={(e) => setSellPrice(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-stone-200">
            <Label className="text-sm font-medium text-stone-700">Unit Conversions (Optional)</Label>
            <p className="text-xs text-stone-500">Define how many base units make up larger units (e.g., 12 Pieces in 1 Carton).</p>
            
            <div className="flex gap-2 items-end">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="conv-factor" className="text-xs text-stone-500">Quantity</Label>
                <Input id="conv-factor" type="number" value={convFactor} onChange={(e) => setConvFactor(e.target.value)} placeholder="e.g. 12" />
              </div>
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="conv-unit" className="text-xs text-stone-500">Larger Unit</Label>
                <Select value={convUnit} onValueChange={setConvUnit}>
                  <SelectTrigger id="conv-unit" className="bg-white"><SelectValue placeholder="Select unit" /></SelectTrigger>
                  <SelectContent>
                    {units.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                type="button" 
                onClick={handleAddConversion} 
                className="bg-stone-800 hover:bg-stone-900 text-white mb-0.5"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {conversions.length > 0 && (
              <div className="space-y-1 mt-2">
                {conversions.map((c) => (
                  <div key={c.unit} className="flex items-center justify-between bg-stone-50 rounded-md px-3 py-2 border border-stone-200 text-sm">
                    <span className="text-stone-700">
                      <span className="font-medium">{c.factor}</span> {unit} = 1 {c.unit}
                    </span>
                    <button type="button" onClick={() => handleRemoveConversion(c.unit)} className="text-stone-400 hover:text-red-500">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {editing ? "Update Product" : "Add Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}