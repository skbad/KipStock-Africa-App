import React, { useState, useMemo, useEffect } from "react";
import { useStore, TimeFilter, Expense } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, TrendingDown, Filter, Search, Trash2, Wallet, CreditCard, Building2 } from "lucide-react";

const EXPENSE_CATEGORIES = [
  "Salary", "Fuel", "Transport", "Rent", "Electricity", "Water", 
  "Internet", "Repairs", "Maintenance", "Marketing", "Miscellaneous"
];

const PAYMENT_METHODS = ["Cash", "Bank Transfer", "POS", "Card", "Mobile Money"];

export function Expenses() {
  const { expenses, addExpense, deleteExpense, formatMoney, filterByTime } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");

  const filtered = useMemo(() => {
    let result = filterByTime(expenses, timeFilter);
    if (search) {
      result = result.filter((e) =>
        e.category.toLowerCase().includes(search.toLowerCase()) ||
        e.description.toLowerCase().includes(search.toLowerCase()) ||
        e.reference.toLowerCase().includes(search.toLowerCase())
      );
    }
    return result;
  }, [expenses, timeFilter, search, filterByTime]);

  const totalAmount = filtered.reduce((sum, e) => sum + e.amount, 0);

  const filterLabels: Record<TimeFilter, string> = {
    day: "Today",
    week: "This Week",
    month: "This Month",
    year: "This Year",
    all: "All Time",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">Expense Management</h2>
          <p className="text-sm text-stone-500 mt-1">Record and track all business expenses</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Add Expense
        </Button>
      </div>

      <Card className="bg-white border-stone-200 shadow-sm">
        <CardContent className="p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm text-stone-500">Total Expenses ({filterLabels[timeFilter]})</p>
            <p className="font-serif text-xl font-bold text-stone-900">{formatMoney(totalAmount)}</p>
          </div>
        </CardContent>
      </Card>

      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-stone-400" />
            <div className="flex gap-1 bg-stone-50 rounded-lg p-1">
              {(Object.keys(filterLabels) as TimeFilter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setTimeFilter(f)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    timeFilter === f
                      ? "bg-white text-emerald-700 shadow-sm"
                      : "text-stone-500 hover:text-stone-800"
                  }`}
                >
                  {filterLabels[f]}
                </button>
              ))}
            </div>
          </div>
          <div className="relative sm:max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <Input
              placeholder="Search by category, description, or ref..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
        </div>
        
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Wallet className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-stone-800">No Expenses Found</h3>
            <p className="text-sm text-stone-500 mt-1">Try adjusting your filters or add a new expense</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filtered.map((e) => (
              <div key={e.id} className="p-4 hover:bg-stone-50/50 transition-colors">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                      {e.paymentMethod === "Cash" ? <Wallet className="w-5 h-5" /> : e.paymentMethod === "Bank Transfer" ? <Building2 className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-stone-900 truncate">{e.category}</p>
                      <p className="text-xs text-stone-500 truncate">
                        {new Date(e.createdAt).toLocaleString()} • {e.paymentMethod}{e.reference ? ` • Ref: ${e.reference}` : ""}
                      </p>
                      {e.description && <p className="text-xs text-stone-400 truncate mt-0.5">{e.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-semibold text-rose-600">-{formatMoney(e.amount)}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        deleteExpense(e.id);
                        toast.success("Expense deleted");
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

      <ExpenseForm
        open={showForm}
        onOpenChange={setShowForm}
        onSave={(data) => {
          addExpense(data);
          toast.success("Expense recorded");
          setShowForm(false);
        }}
      />
    </div>
  );
}

function ExpenseForm({
  open,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSave: (data: Omit<Expense, "id" | "createdAt">) => void;
}) {
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [reference, setReference] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (open) {
      setCategory(""); 
      setAmount(""); 
      setPaymentMethod("Cash"); 
      setReference(""); 
      setDescription("");
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !amount) {
      toast.error("Please fill in category and amount");
      return;
    }
    onSave({
      category,
      amount: Number(amount) || 0,
      paymentMethod,
      reference,
      description,
      currency: "NGN",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Record New Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="exp-category">Category *</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id="exp-category"><SelectValue placeholder="Select expense category" /></SelectTrigger>
              <SelectContent>
                {EXPENSE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="exp-amount">Amount *</Label>
              <Input id="exp-amount" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="exp-method">Payment Method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger id="exp-method"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="exp-ref">Reference Number (Optional)</Label>
            <Input id="exp-ref" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="e.g. CHQ-00123" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="exp-desc">Description (Optional)</Label>
            <Textarea id="exp-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add any additional notes..." rows={3} />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
              Save Expense
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}