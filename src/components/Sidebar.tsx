import React from "react";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Package, ShoppingCart, Receipt, Wallet, Settings as SettingsIcon, Boxes } from "lucide-react";
import type { View } from "@/App";

const NAV: { id: View; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "pos", label: "Point of Sale", icon: ShoppingCart },
  { id: "inventory", label: "Inventory", icon: Package },
  { id: "sales", label: "Sales", icon: Receipt },
  { id: "expenses", label: "Expenses", icon: Wallet },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

export function Sidebar({
  view,
  onChange,
  open,
  onClose,
}: {
  view: View;
  onChange: (v: View) => void;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-emerald-900 text-emerald-50 flex flex-col transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="px-6 py-6 border-b border-emerald-800/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg">
              <Boxes className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-serif text-lg font-bold leading-tight">KipStock Africa</p>
              <p className="text-xs text-emerald-300">Business Suite</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                  active
                    ? "bg-emerald-500 text-white shadow-md"
                    : "text-emerald-100 hover:bg-emerald-800/60"
                )}
              >
                <Icon className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="px-6 py-4 border-t border-emerald-800/60 text-xs text-emerald-300">
          <p>v1.0.0 · Offline Ready</p>
        </div>
      </aside>
    </>
  );
}