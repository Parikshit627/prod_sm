import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { miscJirRoutes } from '../api-constants/routes/miscJirRoutes';

export interface JirInvoiceItem {
  id?: number;
  serialNo: number;
  batchSerialNo: string;
  productName: string;
  packingType: string;
  qtyDispatch: number;
  qtyReceived: number;
  qtyShort: number;
  qtyDamaged: number;
  natureOfLoss: string;
  lossPercentageRemark: string;
}

export interface MarineJirData {
  road: boolean;
  sea: boolean;
  air: boolean;
  rail: boolean;
  multimodal: boolean;
  jirNo: string;
  consignor: string;
  consignee: string;
  logistics: string;
  voyageFrom: string;
  voyageTo: string;
  bolCnGrNo: string;
  bolDate: string;
  ewayBillNo: string;
  ewayBillValidFrom: string;
  ewayBillValidTo: string;
  carrierNo: string;
  isTransShipment: boolean;
  transShipCarrierNo: string;
  repaired: boolean;
  reProcessed: boolean;
  reConditioned: boolean;
  cannibalised: boolean;
  containerized: boolean;
  fcl: boolean;
  pdiConducted: string;
  pdiConductedRemark: string;
  actualLegOfLoss: string;
  recoveryRight: string;
  odcCargo: boolean;
  dispatchedDate: string;
  dateOfLoss: string;
  dispatchedOn: string,
  anySpot: string;
  delivered: boolean;
  arrivedAtPlace: string;
  intimatedOn: string;
  anyDelay: string;
  segregationDone: boolean;
  packingComment: string;
  invoiceNo: string;
  invoiceDate: string;
  invoiceValue: number;
  multipleInvoice: boolean;
  totalQtyDispatch: number;
  totalQtyReceived: number;
  totalQtyShort: number;
  totalQtyDamaged: number;
  overallLossPercentage: string;
  overallLossRemarks: string;
  surveyorComment: string;
  invoiceAvailable: boolean;
  packingListAvailable: boolean;
  lrCnGrAvailable: boolean;
  vehicleDocumentAvailable: boolean;
  drivingLicenseAvailable: boolean;
  firAvailable: boolean;
  billOfLadingAvailable: boolean;
  landingRemarkAvailable: boolean;
  testReportAvailable: boolean;
  forwardChargesICC12: string;
  minimizingLossICC15: string;
  minimizingLossITC9: string;
  jirApproved: boolean;
  jirDate: string;
  jirPlace: string;
  surveyorName: string;
  surveyorPhone: string;
  representativeName: string;
  representativePhone: string;
  surveyorSignature: string;
  representativeSignature: string;
  invoices: JirInvoiceItem[];
  metadata?: {
    cattleIntimationGenId: number;
    referenceNo: string;
    companyGenId: string;
    createdBy: string;
    updatedBy: string | null;
    source: string;
    formVersion: string;
  };
}

class MiscJirService {
  private apiService: AxiosInstance;

  constructor() {
    this.apiService = axios.create({
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async getMarineJirDetails(cattleIntimationGenId: number): Promise<{ httpStatus: string; data: MarineJirData; message: string }> {
    // Uses the isolated clean JIR route file
    const url = `${buildMainApiUrl(miscJirRoutes.Get_Marine_Jir_Details)}?cattleIntimationGenId=${cattleIntimationGenId}`;
    const response = await this.apiService.get(url);
    return response.data;
  }

  async saveMarineJirDetails(payload: MarineJirData): Promise<{ httpStatus: string; message: string }> {
    // Uses the isolated clean JIR route file
    const url = buildMainApiUrl(miscJirRoutes.Save_Marine_Jir_Details);
    const response = await this.apiService.post(url, payload);
    return response.data;
  }
}

export const miscJirService = new MiscJirService();