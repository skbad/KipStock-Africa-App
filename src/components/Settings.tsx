import React, { useState } from "react";
import { useStore, CURRENCIES } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Save, Building2, Printer, AlertTriangle } from "lucide-react";

export function Settings() {
  const { settings, updateSettings } = useStore();
  const [businessName, setBusinessName] = useState(settings.businessName);
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [address, setAddress] = useState(settings.address);
  const [currency, setCurrency] = useState(settings.currency.code);
  const [taxRate, setTaxRate] = useState(String(settings.taxRate));
  const [receiptSize, setReceiptSize] = useState(settings.receiptSize);
  const [autoPrint, setAutoPrint] = useState(settings.autoPrint);
  const [allowNegativeStock, setAllowNegativeStock] = useState(settings.allowNegativeStock);

  const handleSave = () => {
    const selectedCurrency = CURRENCIES.find((c) => c.code === currency) || settings.currency;
    updateSettings({
      businessName,
      phone,
      email,
      address,
      currency: selectedCurrency,
      taxRate: Number(taxRate) || 0,
      receiptSize: receiptSize as "58mm" | "80mm" | "A4",
      autoPrint,
      allowNegativeStock,
    });
    toast.success("Settings saved successfully");
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-serif text-2xl font-bold text-stone-900">Business Settings</h2>
        <p className="text-sm text-stone-500 mt-1">Configure your business profile and printing options</p>
      </div>

      <Card className="bg-white border-stone-200 shadow-sm">
        <CardHeader className="flex flex-row items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="font-serif text-lg">Business Profile</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="biz-name">Business Name</Label>
            <Input id="biz-name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="biz-phone">Phone Number</Label>
              <Input id="biz-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="biz-email">Email Address</Label>
              <Input id="biz-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="biz-addr">Business Address</Label>
            <Input id="biz-addr" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="biz-currency">Currency</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger id="biz-currency"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.country} ({c.code} {c.symbol})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="biz-tax">Tax Rate (%)</Label>
              <Input id="biz-tax" type="number" step="0.1" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white border-stone-200 shadow-sm">
        <CardHeader className="flex flex-row items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="font-serif text-lg">Printing Settings</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="receipt-size">Receipt Size</Label>
            <Select value={receiptSize} onValueChange={setReceiptSize}>
              <SelectTrigger id="receipt-size"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="58mm">58mm Thermal Receipt</SelectItem>
                <SelectItem value="80mm">80mm Thermal Receipt</SelectItem>
                <SelectItem value="A4">A4 Invoice Paper</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-stone-50 border border-stone-200">
            <div>
              <Label htmlFor="auto-print" className="font-medium text-stone-800">Automatically Print After Sale</Label>
              <p className="text-xs text-stone-500 mt-0.5">Open print dialog immediately after completing a sale</p>
            </div>
            <Switch
              id="auto-print"
              checked={autoPrint}
              onCheckedChange={setAutoPrint}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white border-stone-200 shadow-sm">
        <CardHeader className="flex flex-row items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="font-serif text-lg">Inventory Settings</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg bg-stone-50 border border-stone-200">
            <div>
              <Label htmlFor="neg-stock" className="font-medium text-stone-800">Allow Negative Stock</Label>
              <p className="text-xs text-stone-500 mt-0.5">Permit selling items even when inventory is insufficient (Not Recommended)</p>
            </div>
            <Switch
              id="neg-stock"
              checked={allowNegativeStock}
              onCheckedChange={setAllowNegativeStock}
            />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700 text-white">
        <Save className="w-4 h-4 mr-2" />
        Save Settings
      </Button>
    </div>
  );
}