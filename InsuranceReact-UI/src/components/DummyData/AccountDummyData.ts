/**
 * SURVEYMASTER - Account Dashboard Dummy Data
 * 
 * This file contains sample invoice data for the Account Dashboard.
 * Used for testing and development purposes.
 */

export interface InvoiceData {
  sr: number;
  invoiceNo: string;
  invoiceDate: string;
  type: string;
  reportRef: string;
  companyName: string;
  companyCode: string;
  officeName: string;
  gstnNo: string;
  claimNumber: string;
  policyNumber: string;
  code: number;
  state: string;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  finalAmount: number;
  tds: number;
  toReceive: number;
  received: string;
  dated: string;
  loss: string;
  expenses: number;
  surveyor: string;
  // Additional fields for routing
  referenceNumber?: string;
  subjectMatter?: string;
  cattleIntimationGenId?: number;
}

export const invoiceRowData: InvoiceData[] = [
  { 
    sr: 1, 
    invoiceNo: 'ATS1/25-26/00001', 
    invoiceDate: '04/08/2025', 
    type: 'B2B', 
    reportRef: 'SM0022/ATS1/2025-26/23', 
    companyName: 'UNITED INDIA INSURANCE COMPANY LTD.', 
    companyCode: '220095', 
    officeName: 'Policy Bazar CL', 
    gstnNo: '06AAACU5552C1ZN', 
    code: 6, 
    state: 'Haryana', 
    taxableAmount: 700, 
    cgst: 0, 
    sgst: 0, 
    igst: 126, 
    finalAmount: 826, 
    tds: 82.6, 
    toReceive: 743.4, 
    received: 'N/A', 
    dated: '', 
    loss: 'N/A', 
    expenses: 0, 
    surveyor: 'Arun Dev Singh', 
    claimNumber: 'CLM001', 
    policyNumber: 'POL001' 
  },
  { 
    sr: 2, 
    invoiceNo: 'ATS1/25-26/00002', 
    invoiceDate: '04/08/2025', 
    type: 'B2B', 
    reportRef: 'SM0022/ATS1/2025-26/20', 
    companyName: 'UNITED INDIA INSURANCE COMPANY LTD.', 
    companyCode: '220091', 
    officeName: 'OD Hub ROD2', 
    gstnNo: '07AAACU5552C1ZL', 
    code: 7, 
    state: 'Delhi', 
    taxableAmount: 700, 
    cgst: 63, 
    sgst: 63, 
    igst: 0, 
    finalAmount: 826, 
    tds: 82.6, 
    toReceive: 743.4, 
    received: 'N/A', 
    dated: '', 
    loss: 'N/A', 
    expenses: 0, 
    surveyor: 'Rajneesh Kumar', 
  },
  { 
    sr: 3, 
    invoiceNo: 'ATS1/25-26/00003', 
    invoiceDate: '04/08/2025', 
    type: 'B2B', 
    reportRef: 'SM0022/ATS1/2025-26/32', 
    companyName: 'UNITED INDIA INSURANCE COMPANY LTD.', 
    companyCode: '220095', 
    officeName: 'Policy Bazar CL', 
    gstnNo: '06AAACU5552C1ZN', 
    code: 6, 
    state: 'Haryana', 
    taxableAmount: 700, 
    cgst: 0, 
    sgst: 0, 
    igst: 126, 
    finalAmount: 826, 
    tds: 82.6, 
    toReceive: 743.4, 
    received: 'N/A', 
    dated: '', 
    loss: 'N/A', 
    expenses: 0, 
    surveyor: 'Rajneesh Kumar' 
  },
  { 
    sr: 4, 
    invoiceNo: 'ATS1/25-26/00004', 
    invoiceDate: '04/08/2025', 
    type: 'B2B', 
    reportRef: 'SM0022/ATS1/2025-26/36', 
    companyName: 'UNITED INDIA INSURANCE COMPANY LTD.', 
    companyCode: '220095', 
    officeName: 'Policy Bazar CL', 
    gstnNo: '06AAACU5552C1ZN', 
    code: 6, 
    state: 'Haryana', 
    taxableAmount: 700, 
    cgst: 0, 
    sgst: 0, 
    igst: 126, 
    finalAmount: 826, 
    tds: 82.6, 
    toReceive: 743.4, 
    received: 'N/A', 
    dated: '', 
    loss: 'N/A', 
    expenses: 0, 
    surveyor: 'N/A' 
  },
  { 
    sr: 5, 
    invoiceNo: 'ATS1/25-26/00005', 
    invoiceDate: '04/08/2025', 
    type: 'B2B', 
    reportRef: 'SM0022/ATS1/2025-26/17', 
    companyName: 'UNITED INDIA INSURANCE COMPANY LTD.', 
    companyCode: '040093', 
    officeName: 'DRO-1 Barakhamba', 
    gstnNo: '07AAACU5552C1ZL', 
    code: 7, 
    state: 'Delhi', 
    taxableAmount: 500, 
    cgst: 45, 
    sgst: 45, 
    igst: 0, 
    finalAmount: 590, 
    tds: 59, 
    toReceive: 531, 
    received: 'N/A', 
    dated: '', 
    loss: 'N/A', 
    expenses: 0, 
    surveyor: 'Rajneesh Kumar' 
  },
  { 
    sr: 6, 
    invoiceNo: 'ATS1/25-26/00006', 
    invoiceDate: '05/08/2025', 
    type: 'B2B', 
    reportRef: 'SM0022/ATS1/2025-26/53', 
    companyName: 'UNITED INDIA INSURANCE COMPANY LTD.', 
    companyCode: '220095', 
    officeName: 'Policy Bazar CL', 
    gstnNo: '06AAACU5552C1ZN', 
    code: 6, 
    state: 'Haryana', 
    taxableAmount: 700, 
    cgst: 63, 
    sgst: 63, 
    igst: 0, 
    finalAmount: 826, 
    tds: 82.6, 
    toReceive: 743.4, 
    received: 'N/A', 
    dated: '', 
    loss: 'N/A', 
    expenses: 0, 
    surveyor: 'N/A' 
  }
];