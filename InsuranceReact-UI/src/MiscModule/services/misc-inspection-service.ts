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
}

export const miscInspectionService = new MiscInspectionService();
