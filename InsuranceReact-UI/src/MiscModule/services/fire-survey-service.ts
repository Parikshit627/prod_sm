import axios, { AxiosInstance } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { fireRoutes } from '../api-constants/routes/fireRoutes';
import type {
  FireAnswerUpsertRequest,
  FireApiResponse,
  FireCaseModel,
  FireFieldSurveyDetails,
} from '../types/fireTypes';

class FireSurveyService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async createOrGetCase(request: FireCaseModel): Promise<FireApiResponse<FireCaseModel>> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.Case), request);
    return response.data;
  }

  async getCaseByIntimation(intimationGenId: number): Promise<FireApiResponse<FireCaseModel>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.Case_By_Intimation)}/${intimationGenId}`,
    );
    return response.data;
  }

  async upsertAnswers(request: FireAnswerUpsertRequest): Promise<FireApiResponse<FireCaseModel>> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.Answers), request);
    return response.data;
  }

  async getActivityLog(caseId: number): Promise<FireApiResponse<any[]>> {
    const response = await this.api.get(`${buildMainApiUrl(fireRoutes.Activity_Log)}/${caseId}`);
    return response.data;
  }

  async saveFieldSurvey(request: {
    intimationGenId: number;
    referenceNo?: string;
    companyGenId?: string;
    applicable?: boolean;
    payload?: Record<string, any>;
    createdBy?: string;
    updatedBy?: string;
  }): Promise<FireApiResponse<FireFieldSurveyDetails>> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.Field_Survey), request);
    return response.data;
  }

  async getFieldSurvey(intimationGenId: number): Promise<FireApiResponse<FireFieldSurveyDetails>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.Field_Survey)}/${intimationGenId}`,
    );
    return response.data;
  }

  async saveAnnexure(
    intimationGenId: number,
    payload: Record<string, any>,
    actor?: string,
  ): Promise<FireApiResponse<any>> {
    const params = new URLSearchParams({ intimationGenId: String(intimationGenId) });
    if (actor) params.append('actor', actor);
    const response = await this.api.post(
      `${buildMainApiUrl(fireRoutes.Annexure)}?${params.toString()}`,
      payload,
    );
    return response.data;
  }

  async getAnnexure(intimationGenId: number): Promise<FireApiResponse<any>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.Annexure)}/${intimationGenId}`,
    );
    return response.data;
  }

  async saveFsr(
    intimationGenId: number,
    payload: Record<string, any>,
    actor?: string,
  ): Promise<FireApiResponse<any>> {
    const params = new URLSearchParams({ intimationGenId: String(intimationGenId) });
    if (actor) params.append('actor', actor);
    const response = await this.api.post(
      `${buildMainApiUrl(fireRoutes.Fsr)}?${params.toString()}`,
      payload,
    );
    return response.data;
  }

  async getFsr(intimationGenId: number): Promise<FireApiResponse<any>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.Fsr)}/${intimationGenId}`,
    );
    return response.data;
  }

  async saveConclusionUi(
    intimationGenId: number,
    payload: Record<string, any>,
    actor?: string,
  ): Promise<FireApiResponse<any>> {
    const params = new URLSearchParams({ intimationGenId: String(intimationGenId) });
    if (actor) params.append('actor', actor);
    const response = await this.api.post(
      `${buildMainApiUrl(fireRoutes.Conclusion_Ui)}?${params.toString()}`,
      payload,
    );
    return response.data;
  }

  async getConclusionUi(intimationGenId: number): Promise<FireApiResponse<any>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.Conclusion_Ui)}/${intimationGenId}`,
    );
    return response.data;
  }
}

export const fireSurveyService = new FireSurveyService();

