import React, { useState } from "react";
import { useStore, BUSINESS_TYPES, BUSINESS_CATEGORIES } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Store, Mail, Lock, User as UserIcon, Building2, CheckCircle2, Briefcase } from "lucide-react";

export function Auth() {
  const { login, register } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [regFirstName, setRegFirstName] = useState("");
  const [regLastName, setRegLastName] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regBusinessName, setRegBusinessName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regBusinessType, setRegBusinessType] = useState("");
  const [regCategories, setRegCategories] = useState<string[]>([]);

  const toggleCategory = (cat: string) => {
    setRegCategories((prev) => prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const res = login(email, password);
      if (res.success) {
        toast.success("Welcome back!");
      } else {
        toast.error(res.message);
      }
      setLoading(false);
    }, 300);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (!regBusinessType) {
      toast.error("Please select your business type");
      return;
    }
    if (regCategories.length === 0) {
      toast.error("Please select at least one business category");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const res = register({
        firstName: regFirstName,
        lastName: regLastName,
        username: regUsername,
        businessName: regBusinessName,
        email: regEmail,
        password: regPassword,
        businessType: regBusinessType,
        businessCategories: regCategories,
      });
      if (res.success) {
        toast.success(`Welcome to KipStock Africa, ${regFirstName} ${regLastName}!`);
      } else {
        toast.error(res.message);
      }
      setLoading(false);
    }, 400);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-emerald-50 via-stone-50 to-emerald-100/40">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 mb-3">
            <Store className="w-7 h-7" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">KipStock Africa</h1>
          <p className="text-sm text-stone-500 mt-1">Business Management for African SMEs</p>
        </div>

        <Card className="bg-white/90 backdrop-blur shadow-xl border-stone-200/80">
          <CardHeader className="space-y-1 flex-row items-center justify-between border-b border-stone-100 pb-4">
            <div>
              <CardTitle className="font-serif text-xl">
                {mode === "login" ? "Sign In" : "Create Account"}
              </CardTitle>
              <CardDescription className="text-sm">
                {mode === "login" ? "Enter your credentials to continue" : "Register your business to get started"}
              </CardDescription>
            </div>
            <button
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 px-3 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 transition-colors whitespace-nowrap"
            >
              {mode === "login" ? "Register" : "Sign In"}
            </button>
          </CardHeader>
          <CardContent className="pt-5">
            {mode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@business.com"
                      className="pl-9 h-11"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="pl-9 h-11"
                      required
                    />
                  </div>
                </div>
                <Button type="submit" disabled={loading} className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                  {loading ? "Signing in..." : "Sign In"}
                </Button>
                <p className="text-center text-sm text-stone-500">
                  Don't have an account?{" "}
                  <button type="button" onClick={() => setMode("register")} className="text-emerald-600 font-medium hover:underline">
                    Register here
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-firstname">First Name</Label>
                    <Input
                      id="reg-firstname"
                      value={regFirstName}
                      onChange={(e) => setRegFirstName(e.target.value)}
                      placeholder="John"
                      className="h-11"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-lastname">Last Name</Label>
                    <Input
                      id="reg-lastname"
                      value={regLastName}
                      onChange={(e) => setRegLastName(e.target.value)}
                      placeholder="Doe"
                      className="h-11"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-username">Username</Label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <Input
                      id="reg-username"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      placeholder="e.g. AdebayoShop"
                      className="pl-9 h-11"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-business-name">Business Name</Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <Input
                      id="reg-business-name"
                      value={regBusinessName}
                      onChange={(e) => setRegBusinessName(e.target.value)}
                      placeholder="e.g. Adebayo Supermarket"
                      className="pl-9 h-11"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <Input
                      id="reg-email"
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="you@business.com"
                      className="pl-9 h-11"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <Input
                      id="reg-password"
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="pl-9 h-11"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Business Type</Label>
                  <Select value={regBusinessType} onValueChange={setRegBusinessType}>
                    <SelectTrigger className="h-11">
                      <Building2 className="w-4 h-4 mr-2 text-stone-400" />
                      <SelectValue placeholder="Select your business type" />
                    </SelectTrigger>
                    <SelectContent>
                      {BUSINESS_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Business Categories</Label>
                  <div className="border border-stone-200 rounded-lg p-1 bg-stone-50/50">
                    <ScrollArea className="h-32 px-2">
                      <div className="grid grid-cols-1 gap-1 py-1">
                        {BUSINESS_CATEGORIES.map((cat) => (
                          <label
                            key={cat}
                            className="flex items-center gap-2.5 p-2 rounded-md hover:bg-white cursor-pointer transition-colors"
                          >
                            <Checkbox
                              checked={regCategories.includes(cat)}
                              onCheckedChange={() => toggleCategory(cat)}
                            />
                            <span className="text-sm text-stone-700">{cat}</span>
                            {regCategories.includes(cat) && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 ml-auto" />
                            )}
                          </label>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                  {regCategories.length > 0 && (
                    <p className="text-xs text-emerald-600 mt-1.5">{regCategories.length} categor{regCategories.length === 1 ? "y" : "ies"} selected</p>
                  )}
                </div>
                <Button type="submit" disabled={loading} className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                  {loading ? "Creating account..." : "Create Account"}
                </Button>
                <p className="text-center text-sm text-stone-500">
                  Already have an account?{" "}
                  <button type="button" onClick={() => setMode("login")} className="text-emerald-600 font-medium hover:underline">
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}