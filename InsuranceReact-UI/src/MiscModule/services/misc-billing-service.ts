import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscBillingRoutes } from '../api-constants/routes/miscBillingRoutes';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Consigner Information
 */
export interface ConsignerInfo {
  name: string;
  address: string;
  email: string;
  contact: string;
  phone: number;
  gstin: string;
  state: string;
  stateCode: string;
}

/**
 * Receiver/Consignee Office Information
 */
export interface OfficeInfo {
  insurerName: string;
  officeCode: string;
  officeName: string;
  address: string;
  gstn: string;
  state: string;
  stateCode: string;
  pan?: string;
  gst?: string;
  city: string;
  pincode: number;
}

/**
 * Insurance Information
 */
export interface InsuranceInfo {
  reportRefNumber: string;
  insuredName: string;
  policyNumber: string;
  policyStartDate: string;
  claimNumber: string;
  dateOfLoss: string;
  surveyor: string;
  asset: string;
}

/**
 * Invoice Item
 */
export interface InvoiceItem {
  id?: number;
  description: string;
  hsn: string;
  qty: number;
  price: number;
  taxable: number;
  gst: string;
  total: number;
}

/**
 * Save Invoice Request
 */
export interface SaveInvoiceRequest {
  userId: string;
  companyGenId: string;
  invoiceNo: string;
  date: string;
  referenceNumber: string;
  subjectMatter: string;
  billToOption: string;
  shippedToOption: string;
  consigner: ConsignerInfo;
  receiver: OfficeInfo;
  consignee: OfficeInfo;
  insuranceInfo: InsuranceInfo;
  estimate: number;
  assessment: number;
  items: InvoiceItem[];
  subtotal: number;
  sgst: number;
  cgst: number;
  igst: number;
  totalValue: number;
  roundoff: number;
  totalValueWords: string;
  paymentInfo: string;
  fileData: any | null;
  letterType: string;
}

/**
 * Save Invoice Response
 */
export interface SaveInvoiceResponse {
  message: string;
  data: {
    userId: string;
    companyGenId: string;
    invoiceNo: string;
    date: string;
    referenceNumber: string;
    billToOption: string;
    shippedToOption: string;
    subjectMatter: string | null;
    consigner: any | null;
    receiver: any | null;
    consignee: any | null;
    insuranceInfo: any | null;
    estimate: number | null;
    assessment: number | null;
    items: any[] | null;
    subtotal: number | null;
    sgst: number | null;
    cgst: number | null;
    igst: number | null;
    totalValue: number | null;
    roundoff: number | null;
    totalValueWords: string | null;
    paymentInfo: string | null;
  };
  httpStatus: string;
  name: string | null;
}

/**
 * Invoice Data (for Get All Invoices response)
 */
export interface InvoiceData {
  id: number;
  userId: string;
  companyGenId: string;
  invoiceNo: string;
  date: string;
  referenceNumber: string;
  billToOption: string;
  shippedToOption: string;
  subjectMatter: string;
  estimate: number;
  assessment: number;
  subtotal: number;
  sgst: number;
  cgst: number;
  igst: number;
  totalValue: number;
  roundoff: number;
  totalValueWords: string;
  invoiceType: string;
  paymentInfo: string;
  cattleIntimationGenId?: number; // Optional field for cattle invoices
  consigner: {
    id: number;
    name: string;
    address: string;
    email: string;
    contact: string;
    phone: string;
    gstin: string;
    state: string;
    stateCode: string;
  };
  receiver: {
    id: number;
    insurerName: string;
    officeName: string;
    officeCode: string;
    address: string;
    gstn: string;
    stateCode: number;
    state: string;
    pan: string;
    gst: string;
  };
  consignee: {
    id: number;
    insurerName: string;
    officeName: string;
    officeCode: string;
    address: string;
    gstn: string;
    state: string;
    stateCode: number;
  };
  insuranceInfo: {
    id: number;
    reportRefNumber: string;
    insuredName: string;
    policyNumber: string;
    policyStartDate: string;
    claimNumber: string;
    dateOfLoss: string;
  };
  items: any[] | null;
}

/**
 * Get All Invoices Response
 */
export interface GetAllInvoicesResponse {
  message: string;
  data: {
    invoices: InvoiceData[];
    totalPages: number;
    currentPage: number;
    totalElements: number;
  };
  httpStatus: string;
  name: string | null;
}

/**
 * Get Invoice By Reference Number Request Parameters
 */
export interface GetInvoiceByReferenceParams {
  companyGenId: string;
  referenceNumber?: string;
  subjectMatter?: string;
}

/**
 * Get Invoice By Reference Number Response
 */
export interface GetInvoiceByReferenceResponse {
  message: string;

  data: {
    invoices: InvoiceData[];
    totalPages: number;
    currentPage: number;
    totalElements: number;
  };

  httpStatus: string;
  name: string | null;
}

export interface SearchInvoiceResponse {
  message: string;
  data: InvoiceData[];
  httpStatus: string;
  name: string | null;
}
// ============================================================================
// Misc Billing Service
// ============================================================================

class MiscBillingService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[MiscBillingService] Initializing misc billing service');
    this.apiService = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[MiscBillingService] Misc billing service initialized');
  }

  /**
   * Save Invoice
   * Saves or updates an invoice to the database
   */
  async saveInvoice(request: SaveInvoiceRequest): Promise<SaveInvoiceResponse> {
    console.log('[MiscBillingService] Saving invoice:', request);
    
    const route = miscBillingRoutes.Save_Invoice;
    const url = buildMainApiUrl(route);
    
    console.log('[MiscBillingService] POST URL:', url);
    console.log('[MiscBillingService] Request payload:', JSON.stringify(request, null, 2));
    
    const response: AxiosResponse<SaveInvoiceResponse> = await this.apiService.post(url, request);
    console.log('[MiscBillingService] Save invoice response:', response.data);
    return response.data;
  }

  /**
   * Get All Invoices by Company GenId and Invoice Type
   * Retrieves all invoices for a specific company filtered by invoice type
   * @param companyGenId - Company Generation ID (e.g., 'admin@allied.co.in')
   * @param invoiceType - Type of invoice (e.g., 'cattle')
   */
  async getAllInvoicesByCompany(companyGenId: string, invoiceType: string, currentPage: number, pageSize: number): Promise<GetAllInvoicesResponse> {
    console.log('[MiscBillingService] Getting all invoices by company');
    console.log('[MiscBillingService] Company GenId:', companyGenId);
    console.log('[MiscBillingService] Invoice Type:', invoiceType);
    console.log('[MiscBillingService] Current Page:', currentPage);
    console.log('[MiscBillingService] Page Size:', pageSize);
    
    const route = miscBillingRoutes.Get_All_Invoices_By_Company;
    const baseUrl = buildMainApiUrl(route);
    const url = `${baseUrl}?companyGenId=${encodeURIComponent(companyGenId)}&invoiceType=${encodeURIComponent(invoiceType)}&page=${currentPage}&size=${pageSize }`;
    
    console.log('[MiscBillingService] GET URL:', url);
    
    const response: AxiosResponse<GetAllInvoicesResponse> = await this.apiService.get(url);
    console.log('[MiscBillingService] Get all invoices response:', response.data);
   console.log(
  '[MiscBillingService] Total invoices found:',
  response.data.data.invoices?.length || 0
);
    return response.data;
  }

  /**
   * Get Invoice By Reference Number
   * Retrieves invoices for a specific company filtered by reference number and subject matter
   * @param params - Parameters for the request
   */
  async getInvoiceByReference(params: GetInvoiceByReferenceParams): Promise<GetInvoiceByReferenceResponse> {
    console.log('[MiscBillingService] Getting invoice by reference number');
    console.log('[MiscBillingService] Company GenId:', params.companyGenId);
    console.log('[MiscBillingService] Reference Number:', params.referenceNumber);
    console.log('[MiscBillingService] Subject Matter:', params.subjectMatter);
    
    const route = miscBillingRoutes.Get_Invoice_By_Reference;
    const baseUrl = buildMainApiUrl(route);
    const url = `${baseUrl}?companyGenId=${encodeURIComponent(params.companyGenId)}&referenceNumber=${encodeURIComponent(params.referenceNumber || '')}&subjectMatter=${encodeURIComponent(params.subjectMatter || '')}`;
    
    console.log('[MiscBillingService] GET URL:', url);
    
    const response: AxiosResponse<GetInvoiceByReferenceResponse> = await this.apiService.get(url);
    console.log('[MiscBillingService] Get invoice by reference response:', response.data);
    console.log('[MiscBillingService] Total invoices found:', response.data.data?.invoices?.length || 0);
    return response.data;
  }



 /** by aayush
 * Search Invoices
 * Searches invoices by Invoice Number, Reference Number,
 * Policy Number, Claim Number and Asset Details
 * @param companyGenId - Company Generation ID
 * @param searchText - Search text entered by user
 */
async searchInvoices(
  companyGenId: string,
  searchText: string
): Promise<SearchInvoiceResponse> {

  console.log('[MiscBillingService] Searching invoices');
  console.log('[MiscBillingService] Company GenId:', companyGenId);
  console.log('[MiscBillingService] Search Text:', searchText);

  const route = miscBillingRoutes.Search_Invoice;
  const baseUrl = buildMainApiUrl(route);

  const url =
    `${baseUrl}?companyGenId=${encodeURIComponent(companyGenId)}` +
    `&searchText=${encodeURIComponent(searchText)}`;

  console.log('[MiscBillingService] GET URL:', url);

  const response: AxiosResponse<SearchInvoiceResponse> =
    await this.apiService.get(url);

  console.log(
    '[MiscBillingService] Search invoice response:',
    response.data
  );

  return response.data;
}
}

export const miscBillingService = new MiscBillingService();