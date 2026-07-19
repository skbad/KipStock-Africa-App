import React, { useState } from "react";
import { useStore, CURRENCIES } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Save, Store, Globe, Percent } from "lucide-react";

export function Settings() {
  const { settings, updateSettings } = useStore();
  const [form, setForm] = useState(settings);

  const handleSave = () => {
    updateSettings(form);
    toast.success("Settings saved successfully");
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="font-serif text-2xl lg:text-3xl font-bold text-stone-900">Settings</h1>
        <p className="text-sm text-stone-500 mt-1">Configure your KipStock Africa business profile and preferences</p>
      </div>

      <Card className="bg-white shadow-sm border-stone-200">
        <CardHeader>
          <CardTitle className="font-serif text-lg flex items-center gap-2">
            <Store className="w-5 h-5 text-emerald-600" />
            Business Profile
          </CardTitle>
          <CardDescription>Your business information for receipts and invoices</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="bname">Business Name</Label>
            <Input id="bname" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="addr">Address</Label>
            <Input id="addr" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white shadow-sm border-stone-200">
        <CardHeader>
          <CardTitle className="font-serif text-lg flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-600" />
            Currency & Region
          </CardTitle>
          <CardDescription>Select your country and currency. Historical transactions retain their original currency.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Country & Currency</Label>
            <Select
              value={form.currency.code}
              onValueChange={(code) => {
                const cur = CURRENCIES.find((c) => c.code === code);
                if (cur) setForm({ ...form, currency: cur });
              }}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.country} — {c.code} ({c.symbol})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Current Symbol</Label>
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
              <span className="text-2xl font-serif font-bold text-emerald-700">{form.currency.symbol}</span>
              <div className="text-sm">
                <p className="font-medium text-stone-800">{form.currency.name}</p>
                <p className="text-xs text-stone-500">{form.currency.code} · {form.currency.country}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white shadow-sm border-stone-200">
        <CardHeader>
          <CardTitle className="font-serif text-lg flex items-center gap-2">
            <Percent className="w-5 h-5 text-emerald-600" />
            Tax Configuration
          </CardTitle>
          <CardDescription>Default tax rate applied to sales</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-1.5 max-w-xs">
            <Label htmlFor="tax">Tax Rate (%)</Label>
            <Input id="tax" type="number" min={0} max={100} step="0.1" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: parseFloat(e.target.value) || 0 })} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm px-8">
          <Save className="w-4 h-4 mr-2" />
          Save Settings
        </Button>
      </div>
    </div>
  );
}