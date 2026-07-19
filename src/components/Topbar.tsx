import React from "react";
import { Menu, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { Input } from "@/components/ui/input";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { settings } = useStore();
  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-stone-200 px-4 py-3 flex items-center gap-3">
      <button
        onClick={onMenu}
        className="lg:hidden p-2 rounded-lg hover:bg-stone-100 text-stone-700"
      >
        <Menu className="w-5 h-5" />
      </button>
      <div className="hidden sm:flex items-center gap-2 text-sm text-stone-500">
        <span className="font-serif font-semibold text-stone-800">{settings.businessName}</span>
        <span className="text-stone-300">·</span>
        <span>{settings.currency.country}</span>
      </div>
      <div className="flex-1 max-w-md ml-auto relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
        <Input
          placeholder="Search products, sales, customers..."
          className="pl-9 bg-stone-50 border-stone-200"
        />
      </div>
      <div className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center text-sm font-bold shadow-sm">
          {settings.businessName.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}