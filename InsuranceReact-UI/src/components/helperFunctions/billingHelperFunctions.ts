import { ItemRow, billingConfig } from '../DummyData/BillingDummyData';

// ============================================
// NUMBER FORMATTING & PARSING UTILITIES
// ============================================

/**
 * Formats a number to Indian locale with 2 decimal places
 * @param v - Number to format
 * @returns Formatted string (e.g., "1,23,456.78")
 */
export const formatVal = (v: number): string => {
  return Number(v).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

/**
 * Parses a string or number to float, removing commas
 * @param v - String or number to parse
 * @returns Parsed number or 0 if invalid
 */
export const parseVal = (v: string | number): number => {
  const str = String(v).trim();
  if (str === '') return 0;
  return parseFloat(str.replace(/,/g, '')) || 0;
};

// ============================================
// INVOICE CALCULATION UTILITIES
// ============================================

/**
 * Calculates invoice totals with proper GST based on state codes
 * @param items - Array of invoice items
 * @param taxEnabled - Whether tax is enabled
 * @param consignerStateCode - Consigner's state code
 * @param billToStateCode - Bill-to address state code
 * @returns Object with subtotal, sgst, cgst, igst, and grand total
 */
export const calculateInvoiceTotals = (
  items: ItemRow[],
  taxEnabled: boolean,
  consignerStateCode: string,
  billToStateCode: string
) => {
  console.log('[calculateInvoiceTotals] ========== GST CALCULATION START ==========');
  console.log('[calculateInvoiceTotals] Tax Enabled:', taxEnabled);
  console.log('[calculateInvoiceTotals] Consigner State Code:', consignerStateCode);
  console.log('[calculateInvoiceTotals] Bill To State Code:', billToStateCode);
  
  let subtotal = 0;

  items.forEach(item => {
    const taxable = item.qty * item.price;
    subtotal += taxable;
  });
  
  console.log('[calculateInvoiceTotals] Subtotal (before tax):', subtotal);

  let igst = 0, cgst = 0, sgst = 0;
  
  if (taxEnabled) {
    // Check if state codes match
    const isSameState = consignerStateCode === billToStateCode;
    console.log('[calculateInvoiceTotals] Same State?', isSameState);
    
    if (isSameState) {
      // Intra-state transaction - use CGST 9% + SGST 9%
      cgst = subtotal * 0.09; // 9%
      sgst = subtotal * 0.09; // 9%
      igst = 0;
      console.log('[calculateInvoiceTotals] Intra-State: CGST @ 9%:', cgst);
      console.log('[calculateInvoiceTotals] Intra-State: SGST @ 9%:', sgst);
      console.log('[calculateInvoiceTotals] Intra-State: IGST @ 0%:', igst);
    } else {
      // Inter-state transaction - use IGST 18%
      igst = subtotal * 0.18; // 18%
      cgst = 0;
      sgst = 0;
      console.log('[calculateInvoiceTotals] Inter-State: IGST @ 18%:', igst);
      console.log('[calculateInvoiceTotals] Inter-State: CGST @ 0%:', cgst);
      console.log('[calculateInvoiceTotals] Inter-State: SGST @ 0%:', sgst);
    }
  } else {
    console.log('[calculateInvoiceTotals] Tax disabled - all GST values are 0');
  }

  const grand = subtotal + igst + cgst + sgst;
  
  console.log('[calculateInvoiceTotals] Grand Total:', grand);
  console.log('[calculateInvoiceTotals] ========== GST CALCULATION END ==========');

  return { subtotal, sgst, cgst, igst, grand };
};

/**
 * Recalculates a single item's taxable amount and total
 * @param item - Item to recalculate
 * @param taxEnabled - Whether tax is enabled
 * @returns Updated item with recalculated values
 */
export const recalculateItemTotals = (
  item: ItemRow,
  taxEnabled: boolean
): ItemRow => {
  const qty = parseVal(item.qty);
  const price = parseVal(item.price);
  const taxable = qty * price;
  const taxRate = taxEnabled ? billingConfig.taxRate : 0;
  const taxAmt = taxable * taxRate / 100;
  const lineTotal = taxable + taxAmt;

  return {
    ...item,
    taxable,
    gst: taxEnabled ? `${billingConfig.taxRate}%` : '0%',
    amount: lineTotal
  };
};

// ============================================
// NUMBER TO WORDS CONVERSION (INDIAN FORMAT)
// ============================================

/**
 * Converts a number to words in Indian numbering system
 * @param num - Number to convert (will be floored)
 * @returns String representation (e.g., "Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six")
 */
export const toWordsIndian = (num: number): string => {
  num = Math.floor(num); // Work with whole numbers only

  if (num === 0) return 'Rupees Zero';

  const a = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'
  ];

  const b = [
    '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
  ];

  const twoDigit = (n: number): string => {
    if (n < 20) return a[n];
    return b[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
  };

  const threeDigit = (n: number): string => {
    let str = '';
    if (n > 99) {
      str += a[Math.floor(n / 100)] + ' Hundred';
      if (n % 100) str += ' ';
    }
    if (n % 100) str += twoDigit(n % 100);
    return str;
  };

  let words = '';

  // Crore (10,000,000)
  const crore = Math.floor(num / 10000000);
  num = num % 10000000;
  if (crore) words += threeDigit(crore) + ' Crore ';

  // Lakh (100,000)
  const lakh = Math.floor(num / 100000);
  num = num % 100000;
  if (lakh) words += threeDigit(lakh) + ' Lakh ';

  // Thousand (1,000)
  const thousand = Math.floor(num / 1000);
  num = num % 1000;
  if (thousand) words += threeDigit(thousand) + ' Thousand ';

  // Remaining (0-999)
  if (num) words += threeDigit(num);

  return 'Rupees ' + words.trim();
};

// ============================================
// ITEM MANAGEMENT UTILITIES
// ============================================

/**
 * Creates a new empty invoice item row
 * @param taxEnabled - Whether tax is enabled
 * @returns New ItemRow object
 */
export const createNewItemRow = (taxEnabled: boolean): ItemRow => {
  return {
    description: '',
    sac: '9971',
    qty: 1,
    price: 0,
    taxable: 0,
    gst: taxEnabled ? `${billingConfig.taxRate}%` : '0%',
    amount: 0
  };
};

/**
 * Updates all items with new tax settings
 * @param items - Array of items to update
 * @param taxEnabled - New tax enabled state
 * @returns Updated items array
 */
export const recalculateAllItems = (
  items: ItemRow[],
  taxEnabled: boolean
): ItemRow[] => {
  return items.map(item => recalculateItemTotals(item, taxEnabled));
};

// ============================================
// HTML/CSV EXPORT UTILITIES
// ============================================

/**
 * Generates CSV content from invoice items
 * @param items - Array of invoice items
 * @returns CSV string content
 */
export const generateInvoiceCSV = (items: ItemRow[]): string => {
  const csvRows = [
    ['#', 'Description', 'SAC', 'Qty', 'Price', 'Taxable', 'GST', 'Amount']
  ];

  items.forEach((item, idx) => {
    csvRows.push([
      (idx + 1).toString(),
      `"${item.description}"`,
      item.sac,
      item.qty.toString(),
      item.price.toString(),
      item.taxable.toString(),
      item.gst,
      item.amount.toString()
    ]);
  });

  return csvRows.map(row => row.join(',')).join('\n');
};

/**
 * Creates and downloads a blob as a file
 * @param content - File content
 * @param filename - Name of the file to download
 * @param mimeType - MIME type of the file
 */
export const downloadFile = (
  content: string,
  filename: string,
  mimeType: string
): void => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Generates complete HTML document from invoice container
 * @param containerElement - The invoice container DOM element
 * @param styleElement - The style element containing CSS
 * @param invoiceNumber - Invoice number for title and filename
 * @returns Complete HTML string
 */
export const generateInvoiceHTML = (
  containerElement: HTMLElement,
  styleElement: HTMLStyleElement,
  invoiceNumber: string
): string => {
  // Clone the invoice container
  const clonedContainer = containerElement.cloneNode(true) as HTMLElement;

  // Remove all no-print elements from cloned content
  const noPrintElements = clonedContainer.querySelectorAll('.no-print');
  noPrintElements.forEach(el => el.remove());

  // Convert input values to text content for static HTML
  const inputs = clonedContainer.querySelectorAll('input');
  inputs.forEach(input => {
    const span = document.createElement('span');
    span.textContent = input.value;
    span.className = input.className;
    input.parentNode?.replaceChild(span, input);
  });

  // Get styles from the style tag
  const styleContent = styleElement.textContent || '';

  // Build complete HTML document
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${invoiceNumber}</title>
  <style>
    ${styleContent}
  </style>
</head>
<body>
  ${clonedContainer.outerHTML}
</body>
</html>`;
};

// ============================================
// DATE FORMATTING UTILITIES
// ============================================

/**
 * Formats date to DD/MM/YYYY format (Indian standard)
 * @param date - Date object to format
 * @returns Formatted date string
 */
export const formatDateIndian = (date: Date | string | number | undefined | null): string => {
  if (!date) return '';
  const d = new Date(date);
  
  // Check if date is valid
  if (isNaN(d.getTime())) return String(date); // Return original string if invalid date
  
  return d.toLocaleDateString('en-GB');
};

/**
 * Gets current date and time formatted for invoice
 * @returns Formatted date/time string
 */
export const getCurrentDateTime = (): string => {
  const now = new Date();
  return now.toLocaleString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

// ============================================
// VALIDATION UTILITIES
// ============================================

/**
 * Validates if an invoice has at least one item with description
 * @param items - Array of invoice items
 * @returns True if valid, false otherwise
 */
export const validateInvoiceItems = (items: ItemRow[]): boolean => {
  return items.length > 0 && items.some(item => item.description.trim() !== '');
};

/**
 * Validates if invoice total is greater than zero
 * @param grandTotal - Grand total amount
 * @returns True if valid, false otherwise
 */
export const validateInvoiceTotal = (grandTotal: number): boolean => {
  return grandTotal > 0;
};

/**
 * Sanitizes filename by removing invalid characters
 * @param filename - Original filename
 * @returns Sanitized filename
 */
export const sanitizeFilename = (filename: string): string => {
  return filename.replace(/[/\\:*?"<>|]/g, '-');
};