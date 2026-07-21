import React, { useEffect, useRef } from "react";
import { useStore, Sale } from "@/lib/store";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer, X } from "lucide-react";

export function Receipt({
  sale,
  open,
  onOpenChange,
}: {
  sale: Sale;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { settings, formatMoney } = useStore();
  const receiptRef = useRef<HTMLDivElement>(null);
  const date = new Date(sale.createdAt);

  useEffect(() => {
    if (open && settings.autoPrint) {
      const timer = setTimeout(() => {
        handlePrint();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [open, settings.autoPrint]);

  const handlePrint = () => {
    const printContents = receiptRef.current?.innerHTML;
    if (!printContents) return;

    const printWindow = window.open("", "_blank", "width=400,height=600");
    if (!printWindow) {
      alert("Please allow popups to print receipts.");
      return;
    }

    const sizeStyle = settings.receiptSize === "58mm" 
      ? "width: 58mm; padding: 4mm;" 
      : settings.receiptSize === "A4" 
      ? "width: 210mm; padding: 20mm;" 
      : "width: 80mm; padding: 8mm;";

    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt ${sale.ref}</title>
          <style>
            body { margin: 0; font-family: 'Courier New', monospace; }
            .receipt { ${sizeStyle} margin: 0 auto; color: #000; }
            .header { text-align: center; margin-bottom: 10px; }
            .header h1 { font-size: 18px; margin: 0; font-weight: bold; }
            .header p { font-size: 12px; margin: 2px 0; }
            .divider { border-top: 1px dashed #000; margin: 10px 0; }
            .info { font-size: 12px; margin-bottom: 5px; display: flex; justify-content: space-between; }
            .info span { display: block; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th { text-align: left; border-bottom: 1px solid #000; padding: 4px 0; }
            td { padding: 4px 0; }
            .totals { margin-top: 10px; font-size: 12px; }
            .totals div { display: flex; justify-content: space-between; margin-bottom: 4px; }
            .grand-total { font-weight: bold; font-size: 14px; border-top: 1px solid #000; padding-top: 5px; }
            .footer { text-align: center; margin-top: 15px; font-size: 11px; }
          </style>
        </head>
        <body>
          <div class="receipt">${printContents}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-stone-200 bg-stone-50">
          <DialogTitle className="font-serif text-lg flex items-center justify-between">
            Print Preview
            <DialogClose asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <X className="w-4 h-4" />
              </Button>
            </DialogClose>
          </DialogTitle>
        </DialogHeader>
        
        <div className="bg-white max-h-[60vh] overflow-y-auto p-4 flex justify-center">
          <div ref={receiptRef} className="w-full max-w-[300px] font-mono text-black text-xs">
            <div className="header text-center mb-2">
              <h1 className="text-lg font-bold">{settings.businessName}</h1>
              <p>{settings.address}</p>
              <p>Tel: {settings.phone}</p>
              <p>Email: {settings.email}</p>
            </div>
            
            <div className="divider border-t border-dashed border-black my-2" />
            
            <div className="info mb-1">
              <span><strong>Invoice:</strong> {sale.ref}</span>
              <span><strong>Date:</strong> {date.toLocaleDateString()}</span>
            </div>
            <div className="info mb-1">
              <span><strong>Time:</strong> {date.toLocaleTimeString()}</span>
              <span><strong>Cashier:</strong> {sale.cashierName}</span>
            </div>
            <div className="info mb-1">
              <span><strong>Customer:</strong> {sale.customerName}</span>
              <span><strong>Payment:</strong> {sale.paymentMethod}</span>
            </div>
            
            <div className="divider border-t border-dashed border-black my-2" />
            
            <table className="w-full">
              <thead>
                <tr className="border-b border-black">
                  <th className="text-left py-1">Item</th>
                  <th className="text-right py-1">Qty</th>
                  <th className="text-right py-1">Price</th>
                  <th className="text-right py-1">Total</th>
                </tr>
              </thead>
              <tbody>
                {sale.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-dashed border-stone-300">
                    <td className="py-1">{item.name}</td>
                    <td className="text-right py-1">{item.qty}</td>
                    <td className="text-right py-1">{formatMoney(item.price)}</td>
                    <td className="text-right py-1">{formatMoney(item.price * item.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            <div className="divider border-t border-dashed border-black my-2" />
            
            <div className="totals space-y-1">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatMoney(sale.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax ({settings.taxRate}%):</span>
                <span>{formatMoney(sale.tax)}</span>
              </div>
              <div className="flex justify-between">
                <span>Discount:</span>
                <span>{formatMoney(sale.discount)}</span>
              </div>
              <div className="grand-total flex justify-between font-bold text-sm border-t border-black pt-1 mt-1">
                <span>TOTAL:</span>
                <span>{formatMoney(sale.total)}</span>
              </div>
              <div className="flex justify-between mt-2">
                <span>Amount Paid:</span>
                <span>{formatMoney(sale.amountPaid)}</span>
              </div>
              {sale.change > 0 && (
                <div className="flex justify-between">
                  <span>Change:</span>
                  <span>{formatMoney(sale.change)}</span>
                </div>
              )}
            </div>
            
            <div className="divider border-t border-dashed border-black my-2" />
            
            <div className="footer text-center text-[10px] mt-3">
              <p>Thank you for your purchase!</p>
              <p>Goods sold in good condition are not returnable.</p>
              <p className="mt-2 font-bold">Powered by KipStock Africa</p>
            </div>
          </div>
        </div>

        <DialogFooter className="p-4 border-t border-stone-200 bg-stone-50">
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
          <Button onClick={handlePrint} className="bg-emerald-600 hover:bg-emerald-700 text-white">
            <Printer className="w-4 h-4 mr-2" />
            Print Receipt
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}