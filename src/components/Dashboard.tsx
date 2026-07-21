import React, { useState } from "react";
import { useStore, TimeFilter } from "@/lib/store";
import { Pos } from "@/components/Pos";
import { Payroll } from "@/components/Payroll";
import { Sales } from "@/components/Sales";
import { Expenses } from "@/components/Expenses";
import { Inventory } from "@/components/Inventory";
import { Settings } from "@/components/Settings";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Store, LayoutDashboard, ShoppingCart, Package, LogOut, Receipt, TrendingUp, Users, Settings as SettingsIcon } from "lucide-react";

export function Dashboard() {
  const { currentUser, logout, formatMoney, sales, products, expenses, settings, filterByTime } = useStore();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("day");

  const filteredSales = filterByTime(sales, timeFilter);
  const filteredExpenses = filterByTime(expenses, timeFilter);
  const todayRevenue = filteredSales.reduce((sum, s) => sum + s.total, 0);
  const todayExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  const lowStockCount = products.filter((p) => p.stock <= p.lowStockThreshold).length;

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "pos", label: "Point of Sale", icon: ShoppingCart },
    { id: "inventory", label: "Inventory", icon: Package },
    { id: "sales", label: "Sales", icon: Receipt },
    { id: "expenses", label: "Expenses", icon: TrendingUp },
    { id: "payroll", label: "Payroll", icon: Users },
    { id: "settings", label: "Settings", icon: SettingsIcon },
  ];

  const filterLabels: Record<TimeFilter, string> = {
    day: "Today",
    week: "This Week",
    month: "This Month",
    year: "This Year",
    all: "All Time",
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-lg font-bold text-stone-900 leading-none">{settings.businessName}</h1>
              <p className="text-xs text-stone-500 mt-0.5">{currentUser?.businessType || "Business"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-stone-800">{currentUser?.firstName} {currentUser?.lastName}</p>
              <p className="text-xs text-stone-400">{currentUser?.email}</p>
            </div>
            <Avatar className="w-9 h-9 border-2 border-emerald-100">
              <AvatarFallback className="bg-emerald-50 text-emerald-700 font-medium text-sm">
                {currentUser?.firstName?.charAt(0)}{currentUser?.lastName?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <Button variant="ghost" size="sm" onClick={logout} className="text-stone-500 hover:text-red-500">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto px-4 lg:px-6 flex gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === item.id
                  ? "border-emerald-600 text-emerald-700"
                  : "border-transparent text-stone-500 hover:text-stone-800"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
        {activeTab === "pos" && <Pos />}
        {activeTab === "payroll" && <Payroll />}
        {activeTab === "sales" && <Sales />}
        {activeTab === "expenses" && <Expenses />}
        {activeTab === "inventory" && <Inventory />}
        {activeTab === "settings" && <Settings />}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-stone-900">Welcome to KipStock Africa</h2>
                <p className="text-sm text-stone-500 mt-1">{currentUser?.firstName} {currentUser?.lastName} 👋</p>
              </div>
              <div className="flex gap-1 bg-white rounded-lg border border-stone-200 p-1">
                {(Object.keys(filterLabels) as TimeFilter[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setTimeFilter(f)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      timeFilter === f
                        ? "bg-emerald-600 text-white"
                        : "text-stone-500 hover:text-stone-800 hover:bg-stone-50"
                    }`}
                  >
                    {filterLabels[f]}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label={`Revenue (${filterLabels[timeFilter]})`} value={formatMoney(todayRevenue)} icon={Receipt} color="emerald" />
              <StatCard label={`Sales (${filterLabels[timeFilter]})`} value={filteredSales.length.toString()} icon={ShoppingCart} color="blue" />
              <StatCard label={`Expenses (${filterLabels[timeFilter]})`} value={formatMoney(todayExpenses)} icon={TrendingUp} color="amber" />
              <StatCard label="Low Stock Items" value={lowStockCount.toString()} icon={Package} color="rose" />
            </div>
            <div className="bg-white rounded-xl border border-stone-200 p-6">
              <h3 className="font-serif text-lg font-bold text-stone-900 mb-4">Recent Sales</h3>
              {sales.length === 0 ? (
                <p className="text-sm text-stone-400 text-center py-8">No sales yet. Make your first sale!</p>
              ) : (
                <div className="space-y-2">
                  {sales.slice(0, 5).map((s) => (
                    <div key={s.id} className="flex items-center justify-between p-3 rounded-lg bg-stone-50/50 border border-stone-100">
                      <div>
                        <p className="text-sm font-medium text-stone-800">{s.ref}</p>
                        <p className="text-xs text-stone-500">{new Date(s.createdAt).toLocaleString()} • {s.paymentMethod}</p>
                      </div>
                      <span className="font-semibold text-emerald-700">{formatMoney(s.total)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: React.ElementType; color: string }) {
  const colorMap: Record<string, string> = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    rose: "bg-rose-50 text-rose-600",
  };
  return (
    <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="text-sm text-stone-500">{label}</p>
      <p className="font-serif text-2xl font-bold text-stone-900 mt-1">{value}</p>
    </div>
  );
}