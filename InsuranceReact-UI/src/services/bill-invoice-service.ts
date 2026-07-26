import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../api-constants';
import { billInvoiceRoutes } from '../api-constants/routes/billInvoiceRoutes';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

export interface SearchReportParams {
  referenceNumber?: string;
  subjectMatter?: string;
  companyRegGenId: string;
}

export interface SearchReportResponse {
  httpStatus: string;
  data: {
    referenceNo: string;
    insurerName: string;
    [key: string]: any;
  };
}

export interface AccountDashboardParams {
  referenceNumber?: string;
  subjectMatter?: string;
  companyGenId: string;
}

export interface InvoiceItem {
  description: string;
  qty: number;
  price: number;
  gst: number;
  total: number;
  [key: string]: any;
}

export interface InvoiceData {
  invoiceNo: string;
  date: string;
  items: InvoiceItem[];
  [key: string]: any;
}

export interface AccountDashboardResponse {
  httpStatus: string;
  data: InvoiceData[];
}

export interface SaveInvoicePayload {
  userId: string;
  companyGenId: string;
  invoiceNo: string;
  referenceNumber: string;
  items: InvoiceItem[];
  subtotal: number;
  sgst: number;
  cgst: number;
  igst: number;
  totalValue: number;
  [key: string]: any;
}

export interface SaveInvoiceResponse {
  httpStatus: string;
  [key: string]: any;
}

export interface DeleteItemParams {
  referenceId: string;
  companyGenId: string;
  sNo: number;
}

export interface DeleteItemResponse {
  httpStatus: string;
  [key: string]: any;
}

// ============================================================================
// Bill Invoice Service
// ============================================================================

class BillInvoiceService {
  private apiService: AxiosInstance;

  constructor() {
    console.log('[BillInvoiceService] Initializing bill invoice service');
    this.apiService = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    console.log('[BillInvoiceService] Bill invoice service initialized');
  }

  /**
   * Search Report by Reference/Subject Matter
   * Fetches basic report details (insured name, policy no, etc.) based on reference number or subject matter
   */
  async searchReportByReference(params: SearchReportParams): Promise<SearchReportResponse> {
    console.log('[BillInvoiceService] Searching report by reference/subject matter:', params);
    
    const queryParams = new URLSearchParams();
    
    if (params.referenceNumber) {
      queryParams.append('referenceNumber', params.referenceNumber);
    }
    if (params.subjectMatter) {
      queryParams.append('subjectMatter', params.subjectMatter);
    }
    queryParams.append('companyRegGenId', params.companyRegGenId);
    
    const route = billInvoiceRoutes.SEARCH_REPORT_BY_REFERENCE;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[BillInvoiceService] Full URL:', fullUrl);
    
    const response: AxiosResponse<SearchReportResponse> = await this.apiService.get(fullUrl);
    console.log('[BillInvoiceService] Search report response:', response.data);
    return response.data;
  }

  /**
   * Get Account Dashboard Details (View Invoice)
   * Fetches existing invoice/bill details if they have been previously saved
   */
  async getAccountDashboardDetails(params: AccountDashboardParams): Promise<AccountDashboardResponse> {
    console.log('[BillInvoiceService] Getting account dashboard details:', params);
    
    const queryParams = new URLSearchParams();
    
    if (params.referenceNumber) {
      queryParams.append('referenceNumber', params.referenceNumber);
    }
    if (params.subjectMatter) {
      queryParams.append('subjectMatter', params.subjectMatter);
    }
    queryParams.append('companyGenId', params.companyGenId);
    
    const route = billInvoiceRoutes.ACCOUNT_DASHBOARD_DETAILS;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[BillInvoiceService] Full URL:', fullUrl);
    
    const response: AxiosResponse<AccountDashboardResponse> = await this.apiService.get(fullUrl);
    console.log('[BillInvoiceService] Account dashboard response:', response.data);
    return response.data;
  }

  /**
   * Save Bill Format (Save Invoice)
   * Saves the generated bill/invoice data to the backend
   */
  async saveInvoice(payload: SaveInvoicePayload): Promise<SaveInvoiceResponse> {
    console.log('[BillInvoiceService] Saving invoice:', payload);
    
    const route = billInvoiceRoutes.SAVE_INVOICE;
    const url = buildMainApiUrl(route);
    
    console.log('[BillInvoiceService] Full URL:', url);
    
    const response: AxiosResponse<SaveInvoiceResponse> = await this.apiService.post(url, payload);
    
    console.log('[BillInvoiceService] Save invoice response:', response.data);
    return response.data;
  }

  /**
   * Delete Bill Item
   * Deletes a specific item row from a saved bill/invoice
   */
  async deleteItemByReference(params: DeleteItemParams): Promise<DeleteItemResponse> {
    console.log('[BillInvoiceService] Deleting item by reference:', params);
    
    const queryParams = new URLSearchParams();
    queryParams.append('referenceId', params.referenceId);
    queryParams.append('companyGenId', params.companyGenId);
    queryParams.append('sNo', params.sNo.toString());
    
    const route = billInvoiceRoutes.DELETE_ITEM_BY_REFERENCE;
    const baseUrl = buildMainApiUrl(route);
    const fullUrl = `${baseUrl}?${queryParams.toString()}`;
    
    console.log('[BillInvoiceService] Full URL:', fullUrl);
    
    const response: AxiosResponse<DeleteItemResponse> = await this.apiService.get(fullUrl);
    console.log('[BillInvoiceService] Delete item response:', response.data);
    return response.data;
  }
}

export const billInvoiceService = new BillInvoiceService();