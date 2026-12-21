import axios, { AxiosInstance } from "axios";
import { buildMainApiUrl } from "../../api-constants";
import { miscInspectionRoutes } from "../api-constants/routes/miscInspectionRoutes";

export interface InspectionField {
  inspFieldGenId: number | null;
  fieldName: string;
  fieldValue: string;
  statusClass: string;
  isActive: boolean;
}

export interface InspectionCard {
  inspCardGenId: number | null;
  cardName: string;
  colorCode: string | null;
  fields: InspectionField[];
}

export interface InspectionFullSheetData {
  inspectionGenId: number;
  cardType: string;
  updatedBy: string | null;
  createdBy: string | null;
  cards: InspectionCard[];
}
export interface PhotoResponse {
  docName: string;
  docType: string;
  base64Data: string;
  fileBytes?: string;
  uploadType: string;
}
//kishore change 03-12-2026
export interface ExpressInspectionField {
  fieldGenId: number | null;
  fieldName: string;
  fieldValue: string;
  displayOrder: number | null;
  isActive: boolean;
}

export interface ExpressInspectionCard {
  cardGenId: number | null;
  inspectionGenId?: number;
  companyGenId: string;
  cardName: string;
  cardType: string;
  isActive: boolean;
  fields: ExpressInspectionField[];
}

export interface ExpressInspectionSheetData {
  inspectionGenId: number;
  companyGenId: string;
  cardType: string;
  createdBy: string | null;
  updatedBy: string | null;
  note?: string;
  recommendedForInsurance?: string;
  cards: ExpressInspectionCard[];
}
//kishore end
class MiscInspectionService {
  private apiService: AxiosInstance;

  constructor() {
    this.apiService = axios.create({
      timeout: 30000,
      headers: { "Content-Type": "application/json" },
    });
  }

  async getInspectionSheet(
    inspectionGenId: number,
    cardType: string,
  ): Promise<{
    httpStatus: string;
    message: string;
    data: InspectionFullSheetData;
  }> {
    // Dynamically constructed using your core routing helpers
    const url = `${buildMainApiUrl(miscInspectionRoutes.Get_Inspection_Sheet)}?inspectionGenId=${inspectionGenId}&cardType=${cardType}`;
    const response = await this.apiService.get(url);
    return response.data;
  }

  async saveInspectionSheet(payload: InspectionFullSheetData) {
    const url = buildMainApiUrl(miscInspectionRoutes.Save_Inspection_Sheet);
    const response = await this.apiService.post(url, payload);
    return response.data;
  }

  async getInspectionDetails(inspectionGenId: number) {
    const url = `${buildMainApiUrl(miscInspectionRoutes.Get_Inspection_Details)}?InspectionGenId=${inspectionGenId}&referenceNo=`;
    const response = await this.apiService.get(url);
    return response.data;
  }

  async fetchPhotos(referenceNo: string) {
    const url = `${buildMainApiUrl(miscInspectionRoutes.Fetch_Photos)}
        ?referenceNo=${encodeURIComponent(referenceNo)}
        &type=images
        &page=0
        &size=10000`.replace(/\s+/g, "");

    console.log("Photo URL :", url);

    const response = await this.apiService.get(url);

    return response.data;
  }

  async uploadPhoto(file: File, referenceNo: string) {
    const formData = new FormData();

    formData.append("file", file);

    formData.append("referenceNo", referenceNo);

    formData.append("uploadType", "images");

    const url = buildMainApiUrl(miscInspectionRoutes.Upload_Photo);

    const response = await this.apiService.post(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  }

  async uploadDocument(file: File, referenceNo: string) {
    const formData = new FormData();

    formData.append("file", file);

    formData.append("referenceNo", referenceNo);

    formData.append("uploadType", "document");

    const url = buildMainApiUrl(miscInspectionRoutes.Upload_Document);

    const response = await this.apiService.post(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  }

  async finalDocumentSubmission(
    inspectionGenId: number,
    referenceNo: string,
    vehicleNumber: string,
    image: any,
  ) {
    const url = buildMainApiUrl(miscInspectionRoutes.Final_Document_Submission);

    const payload = {
      vehicleNumber: vehicleNumber,
      insurenceGenId: inspectionGenId,
      referenceNo: referenceNo,
      applicationType: "cattle",
      companyGenId: localStorage.getItem("companyGenId"),

      images: [
        {
          imgUuid: image.uuid,
          imgName: image.fileName,
          imgType: image.fileName.split(".").pop(),
          imgUploadTime: new Date().toISOString(),
          imgTime: new Date().toISOString(),
        },
      ],

      video: [],
      documents: [],
      action: "submit",
    };

    console.log("Final Submission Payload :", payload);

    const response = await this.apiService.post(url, payload);

    return response.data;
  }

  async finalInspectionReportSubmission(
    inspectionGenId: number,
    referenceNo: string,
    vehicleNumber: string,
    document: any,
  ) {
    const url = buildMainApiUrl(miscInspectionRoutes.Final_Document_Submission);

    const payload = {
      vehicleNumber,
      insurenceGenId: inspectionGenId,
      referenceNo,
      applicationType: "cattle",
      companyGenId: localStorage.getItem("companyGenId"),

      images: [],
      video: [],

      documents: [
        {
          docUuid: document.uuid,
          docName: document.fileName,
          docType: document.fileName.split(".").pop(),
          docUploadTime: new Date().toISOString(),
          docTime: new Date().toISOString(),
        },
      ],

      action: "submit",
    };

    console.log("Final Inspection Report Payload:", payload);

    const response = await this.apiService.post(url, payload);

    return response.data;
  }

  //kishoore start 03-12-2026
  async getExpressInspectionSheet(
    inspectionGenId: number,
    cardType: string,
    companyGenId: string,
  ): Promise<{
    httpStatus: string;
    message: string;
    data: ExpressInspectionSheetData;
  }> {
    const params = new URLSearchParams({
      inspectionGenId: String(inspectionGenId),
      cardType,
      companyGenId,
    });

    const url =
      `${buildMainApiUrl(miscInspectionRoutes.Get_Express_Inspection_Sheet)}` +
      `?${params.toString()}`;

    const response = await this.apiService.get(url);
    return response.data;
  }

  async saveExpressInspectionSheet(payload: ExpressInspectionSheetData) {
    const url = buildMainApiUrl(
      miscInspectionRoutes.Save_Express_Inspection_Sheet,
    );

    const response = await this.apiService.post(url, payload);
    return response.data;
  }

  //kishore start 09-12-2026
  async getInspectionDashboardData(params: {
    companyRegGenId: string;
    page?: number;
    size?: number;
  }) {
    const query = new URLSearchParams({
      companyRegGenId: params.companyRegGenId,
      page: String(params.page ?? 0),
      size: String(params.size ?? 100),
    });
    const url = `${buildMainApiUrl("/inspection/getInspectionDashboardData")}?${query.toString()}`;
    const response = await this.apiService.get(url);
    return response.data;
  }

  async updateInspectionStatus(params: {
    inspectionGenId?: number;
    referenceNo?: string;
    status?: number;
    updatedBy?: string;
  }) {
    const query = new URLSearchParams();
    if (params.inspectionGenId)
      query.append("inspectionGenId", String(params.inspectionGenId));
    if (params.referenceNo) query.append("referenceNo", params.referenceNo);
    query.append("status", String(params.status ?? 26));
    if (params.updatedBy) query.append("updatedBy", params.updatedBy);

    const url = `${buildMainApiUrl("/inspection/updateInspectionStatus")}?${query.toString()}`;
    const response = await this.apiService.post(url);
    return response.data;
  }

  async saveInspectionReport(params: {
    file: Blob;
    inspectionGenId: number;
    docName: string;
  }) {
    const formData = new FormData();
    formData.append('file', params.file, `${params.docName}.html`);
    formData.append('inspectionGenId', String(params.inspectionGenId));
    formData.append('docName', params.docName);

    const url = buildMainApiUrl('/inspection/saveInspectionReport');
    const response = await this.apiService.post(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }
}

export const miscInspectionService = new MiscInspectionService();
