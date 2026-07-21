import React, { useState, useMemo } from "react";
import { useStore, TimeFilter, Sale } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Receipt, TrendingUp, ShoppingCart, Filter, Printer } from "lucide-react";
import { Receipt as ReceiptModal } from "@/components/Receipt";

export function Sales() {
  const { sales, formatMoney, filterByTime } = useStore();
  const [search, setSearch] = useState("");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [reprintSale, setReprintSale] = useState<Sale | null>(null);

  const filtered = useMemo(() => {
    let result = filterByTime(sales, timeFilter);
    if (search) {
      result = result.filter((s) =>
        s.ref.toLowerCase().includes(search.toLowerCase()) ||
        s.customerName.toLowerCase().includes(search.toLowerCase()) ||
        s.paymentMethod.toLowerCase().includes(search.toLowerCase())
      );
    }
    return result;
  }, [sales, timeFilter, search, filterByTime]);

  const totalRevenue = filtered.reduce((sum, s) => sum + s.total, 0);
  const totalTax = filtered.reduce((sum, s) => sum + s.tax, 0);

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
          <h2 className="font-serif text-2xl font-bold text-stone-900">Sales History</h2>
          <p className="text-sm text-stone-500 mt-1">Track, filter, and reprint all your business sales</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-stone-500">Total Revenue</p>
              <p className="font-serif text-xl font-bold text-stone-900">{formatMoney(totalRevenue)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-stone-500">Total Sales</p>
              <p className="font-serif text-xl font-bold text-stone-900">{filtered.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-stone-500">Total Tax Collected</p>
              <p className="font-serif text-xl font-bold text-stone-900">{formatMoney(totalTax)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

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
              placeholder="Search by ref, customer, or payment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
        </div>
        
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Receipt className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-stone-800">No Sales Found</h3>
            <p className="text-sm text-stone-500 mt-1">Try adjusting your filters or make a new sale</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {filtered.map((s) => (
              <div key={s.id} className="p-4 hover:bg-stone-50/50 transition-colors">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <Receipt className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-stone-900 truncate">{s.ref}</p>
                      <p className="text-xs text-stone-500 truncate">
                        {new Date(s.createdAt).toLocaleString()} • {s.customerName} • {s.paymentMethod}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="font-semibold text-emerald-700">{formatMoney(s.total)}</p>
                      <p className="text-xs text-stone-400">{s.items.length} item{s.items.length > 1 ? "s" : ""}</p>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-8 w-8 p-0"
                      onClick={() => setReprintSale(s)}
                    >
                      <Printer className="w-3.5 h-3.5 text-stone-500" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {reprintSale && (
        <ReceiptModal
          sale={reprintSale}
          open={!!reprintSale}
          onOpenChange={(open) => {
            if (!open) setReprintSale(null);
          }}
        />
      )}
    </div>
  );
}