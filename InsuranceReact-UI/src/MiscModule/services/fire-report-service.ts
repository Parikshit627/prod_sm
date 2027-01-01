import axios, { AxiosInstance } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { fireRoutes } from '../api-constants/routes/fireRoutes';
import type {
  FireApiResponse,
  FireReadinessModel,
  FireReportLatest,
  FireReportRequest,
  FireReportResponse,
} from '../types/fireTypes';

class FireReportService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      timeout: 180000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async getReadiness(intimationGenId: number): Promise<FireApiResponse<FireReadinessModel>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.Report_Readiness)}/${intimationGenId}`,
    );
    return response.data;
  }

  async generate(request: FireReportRequest): Promise<FireApiResponse<FireReportResponse>> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.Report_Generate), request);
    return response.data;
  }

  async generateSection(
    intimationGenId: number,
    section: string,
    options?: Partial<FireReportRequest>,
  ): Promise<FireApiResponse<FireReportResponse>> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.Report_Section), {
      intimationGenId,
      section,
      mode: 'final',
      includePhotos: true,
      includeDocuments: true,
      ...options,
    });
    return response.data;
  }

  async htmlToPdfBase64(html: string): Promise<string> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.Html_To_Pdf), {
      html,
    });
    if (response.data?.httpStatus === 'OK' && response.data?.data) {
      return String(response.data.data);
    }
    throw new Error(response.data?.message || 'HTML to PDF conversion failed');
  }

  async htmlToPdfBatch(
    pages: Array<{ html: string; filename?: string; landscape?: boolean }>,
  ): Promise<string[]> {
    const response = await this.api.post(
      buildMainApiUrl(fireRoutes.Html_To_Pdf_Batch),
      { pages },
    );
    if (response.data?.httpStatus === 'OK' && Array.isArray(response.data?.data)) {
      return response.data.data.map(String);
    }
    throw new Error(response.data?.message || 'HTML to PDF batch conversion failed');
  }

  async getSectionReports(intimationGenId: number): Promise<FireApiResponse<any[]>> {
    const response = await this.api.get(
      buildMainApiUrl(`${fireRoutes.Report_Sections}/${intimationGenId}`),
    );
    return response.data;
  }

  async finalizeCase(
    intimationGenId: number,
    actor?: string,
  ): Promise<FireApiResponse<FireReadinessModel>> {
    const params = new URLSearchParams();
    if (actor) params.append('actor', actor);
    const query = params.toString();
    const response = await this.api.post(
      `${buildMainApiUrl(fireRoutes.Report_Finalize)}/${intimationGenId}${query ? `?${query}` : ''}`,
    );
    return response.data;
  }

  async getLatest(intimationGenId: number): Promise<FireApiResponse<FireReportLatest>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.Report_Latest)}/${intimationGenId}`,
    );
    return response.data;
  }

  async downloadLatest(intimationGenId: number): Promise<FireApiResponse<FireReportLatest>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.Report_Download)}/${intimationGenId}`,
    );
    return response.data;
  }

  async openReport(intimationGenId: number): Promise<void> {
    const response = await this.downloadLatest(intimationGenId);
    const base64 = response?.data?.base64Data;
    if (!base64) {
      throw new Error('Report is not available for download yet.');
    }
    const clean = base64.includes(',') ? base64.split(',')[1] : base64;
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const opened = window.open(url, '_blank');
    if (!opened) {
      throw new Error('Unable to open the report. Please allow pop-ups.');
    }
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
}

export const fireReportService = new FireReportService();

