import React, { useState } from 'react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

export function InvoiceForm() {
  console.log('[InvoiceForm] Component rendered');
  const [invoiceData, setInvoiceData] = useState({
    invoiceNumber: 'INV-00123',
    invoiceAmount: '2000.00',
    invoiceDate: '2025-09-09',
    billReceivedOn: '2025-09-29'
  });

  const handleChange = (field: string, value: string) => {
    console.log('[InvoiceForm] handleChange', { field, value });
    setInvoiceData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="flex gap-3 mb-3 flex-wrap">
      <div className="flex-1 min-w-36 flex flex-col">
        <Label className="text-xs text-gray-600 mb-1.5 font-medium">Invoice Number</Label>
        <Input
          type="text"
          value={invoiceData.invoiceNumber}
          onChange={(e) => handleChange('invoiceNumber', e.target.value)}
          className="px-3 py-2 rounded border border-gray-300"
        />
      </div>

      <div className="flex-1 min-w-36 flex flex-col">
        <Label className="text-xs text-gray-600 mb-1.5 font-medium">Invoice Amount</Label>
        <Input
          type="text"
          value={invoiceData.invoiceAmount}
          onChange={(e) => handleChange('invoiceAmount', e.target.value)}
          className="px-3 py-2 rounded border border-gray-300"
        />
      </div>

      <div className="flex-1 min-w-36 flex flex-col">
        <Label className="text-xs text-gray-600 mb-1.5 font-medium">Invoice Date</Label>
        <Input
          type="date"
          value={invoiceData.invoiceDate}
          onChange={(e) => handleChange('invoiceDate', e.target.value)}
          className="px-3 py-2 rounded border border-gray-300"
        />
      </div>

      <div className="flex-1 min-w-36 flex flex-col">
        <Label className="text-xs text-gray-600 mb-1.5 font-medium">Bill Received On</Label>
        <Input
          type="date"
          value={invoiceData.billReceivedOn}
          onChange={(e) => handleChange('billReceivedOn', e.target.value)}
          className="px-3 py-2 rounded border border-gray-300 bg-red-50"
        />
      </div>
    </div>
  );
}