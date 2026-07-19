import React, { useState } from "react";
import { useStore, Employee } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { UserPlus, Users, Wallet, Banknote, Pencil, Trash2, Play, CheckCircle2, Clock } from "lucide-react";

const PAYMENT_METHODS = ["Bank Transfer", "Cash", "Mobile Money", "Cheque"];
const ROLES = ["Manager", "Cashier", "Sales Rep", "Accountant", "Cleaner", "Security", "Driver", "Other"];

export function Payroll() {
  const { employees, payroll, addEmployee, updateEmployee, deleteEmployee, runPayroll, formatMoney } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toLocaleString("default", { month: "long", year: "numeric" }));

  const totalNetPay = payroll
    .filter((p) => p.month === selectedMonth)
    .reduce((sum, p) => sum + p.netPay, 0);
  const paidCount = payroll.filter((p) => p.month === selectedMonth && p.status === "Paid").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">Payroll Management</h2>
          <p className="text-sm text-stone-500 mt-1">Manage employees and process salary payments</p>
        </div>
        <Button onClick={() => { setEditing(null); setShowForm(true); }} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <UserPlus className="w-4 h-4 mr-2" />
          Add Employee
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-stone-500">Total Employees</p>
              <p className="font-serif text-xl font-bold text-stone-900">{employees.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-stone-500">Paid This Month</p>
              <p className="font-serif text-xl font-bold text-stone-900">{paidCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-stone-200 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-stone-500">Total Net Pay ({selectedMonth})</p>
              <p className="font-serif text-xl font-bold text-stone-900">{formatMoney(totalNetPay)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-stone-900">Employee Directory</h3>
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-48 h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 6 }).map((_, i) => {
                const d = new Date();
                d.setMonth(d.getMonth() - i);
                const m = d.toLocaleString("default", { month: "long", year: "numeric" });
                return <SelectItem key={m} value={m}>{m}</SelectItem>;
              })}
            </SelectContent>
          </Select>
        </div>
        
        {employees.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-10 h-10 text-stone-300 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-stone-800">No Employees Yet</h3>
            <p className="text-sm text-stone-500 mt-1">Add your first employee to start managing payroll</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {employees.map((emp) => {
              const isPaid = payroll.some((p) => p.employeeId === emp.id && p.month === selectedMonth);
              const netPay = emp.basicSalary + emp.allowances - emp.deductions;
              return (
                <div key={emp.id} className="p-4 hover:bg-stone-50/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-11 h-11 border border-stone-200">
                      <AvatarFallback className="bg-stone-100 text-stone-700 font-medium">
                        {emp.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-stone-900 truncate">{emp.name}</p>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">{emp.role}</span>
                      </div>
                      <p className="text-sm text-stone-500 truncate">{emp.phone || emp.email || "No contact"}</p>
                    </div>
                    <div className="text-right hidden sm:block">
                      <p className="text-xs text-stone-400">Net Pay</p>
                      <p className="font-semibold text-stone-900">{formatMoney(netPay)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {isPaid ? (
                        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-md">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Paid
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => {
                            runPayroll(emp.id, selectedMonth);
                            toast.success(`${emp.name} has been paid for ${selectedMonth}`);
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white h-8"
                        >
                          <Play className="w-3 h-3 mr-1" />
                          Pay
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => { setEditing(emp); setShowForm(true); }}
                        className="text-stone-400 hover:text-stone-700 h-8 w-8 p-0"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          deleteEmployee(emp.id);
                          toast.success("Employee removed");
                        }}
                        className="text-stone-400 hover:text-red-500 h-8 w-8 p-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {payroll.length > 0 && (
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-stone-100">
            <h3 className="font-serif text-lg font-bold text-stone-900">Payment History - {selectedMonth}</h3>
          </div>
          <div className="divide-y divide-stone-100">
            {payroll.filter((p) => p.month === selectedMonth).map((p) => (
              <div key={p.id} className="p-4 flex items-center justify-between hover:bg-stone-50/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Banknote className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-medium text-stone-800 text-sm">{p.employeeName}</p>
                    <p className="text-xs text-stone-500">{new Date(p.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-stone-900">{formatMoney(p.netPay)}</p>
                  <span className="text-xs text-emerald-600 flex items-center gap-1 justify-end">
                    <CheckCircle2 className="w-3 h-3" />
                    {p.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <EmployeeForm
        open={showForm}
        onOpenChange={setShowForm}
        employee={editing}
        onSave={(data) => {
          if (editing) {
            updateEmployee(editing.id, data);
            toast.success("Employee updated");
          } else {
            addEmployee(data);
            toast.success("Employee added");
          }
          setShowForm(false);
        }}
      />
    </div>
  );
}

function EmployeeForm({
  open,
  onOpenChange,
  employee,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  employee: Employee | null;
  onSave: (data: Omit<Employee, "id" | "createdAt">) => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [basicSalary, setBasicSalary] = useState("");
  const [allowances, setAllowances] = useState("");
  const [deductions, setDeductions] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  React.useEffect(() => {
    if (employee) {
      setName(employee.name);
      setRole(employee.role);
      setPhone(employee.phone);
      setEmail(employee.email);
      setBasicSalary(String(employee.basicSalary));
      setAllowances(String(employee.allowances));
      setDeductions(String(employee.deductions));
      setBankName(employee.bankName);
      setAccountNumber(employee.accountNumber);
      setPaymentMethod(employee.paymentMethod);
    } else {
      setName(""); setRole(""); setPhone(""); setEmail("");
      setBasicSalary(""); setAllowances(""); setDeductions("");
      setBankName(""); setAccountNumber(""); setPaymentMethod("");
    }
  }, [employee, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !role || !basicSalary) {
      toast.error("Please fill in name, role, and basic salary");
      return;
    }
    onSave({
      name,
      role,
      phone,
      email,
      basicSalary: Number(basicSalary) || 0,
      allowances: Number(allowances) || 0,
      deductions: Number(deductions) || 0,
      bankName,
      accountNumber,
      paymentMethod: paymentMethod || "Bank Transfer",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {employee ? "Edit Employee" : "Add New Employee"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="emp-name">Full Name *</Label>
              <Input id="emp-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emp-role">Role *</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger id="emp-role"><SelectValue placeholder="Select role" /></SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="emp-phone">Phone</Label>
              <Input id="emp-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234..." />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emp-email">Email</Label>
              <Input id="emp-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@biz.com" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="emp-salary">Basic Salary *</Label>
              <Input id="emp-salary" type="number" value={basicSalary} onChange={(e) => setBasicSalary(e.target.value)} placeholder="0" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emp-allow">Allowances</Label>
              <Input id="emp-allow" type="number" value={allowances} onChange={(e) => setAllowances(e.target.value)} placeholder="0" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emp-deduct">Deductions</Label>
              <Input id="emp-deduct" type="number" value={deductions} onChange={(e) => setDeductions(e.target.value)} placeholder="0" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="emp-bank">Bank Name</Label>
              <Input id="emp-bank" value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="Access Bank" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emp-acct">Account Number</Label>
              <Input id="emp-acct" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} placeholder="0123456789" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="emp-pay">Payment Method</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger id="emp-pay"><SelectValue placeholder="Select method" /></SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {employee ? "Update" : "Add"} Employee
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}