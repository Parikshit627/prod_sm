import axios, { AxiosInstance } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { fireRoutes } from '../api-constants/routes/fireRoutes';
import type {
  FireApiResponse,
  FireAssessmentModel,
  FireConclusionModel,
} from '../types/fireTypes';

class FireAssessmentService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async saveAssessment(payload: FireAssessmentModel): Promise<FireApiResponse<FireAssessmentModel>> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.Assessment), payload);
    return response.data;
  }

  async getAssessment(intimationGenId: number): Promise<FireApiResponse<FireAssessmentModel>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.Assessment)}/${intimationGenId}`,
    );
    return response.data;
  }

  async saveAssessmentSheet(payload: FireAssessmentModel): Promise<FireApiResponse<FireAssessmentModel>> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.Assessment_Sheet), payload);
    return response.data;
  }

  async getAssessmentSheet(intimationGenId: number): Promise<FireApiResponse<FireAssessmentModel>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.Assessment_Sheet)}/${intimationGenId}`,
    );
    return response.data;
  }

  async saveConclusion(payload: FireConclusionModel): Promise<FireApiResponse<FireConclusionModel>> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.Conclusion), payload);
    return response.data;
  }

  async getConclusion(intimationGenId: number): Promise<FireApiResponse<FireConclusionModel>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.Conclusion)}/${intimationGenId}`,
    );
    return response.data;
  }
}

export const fireAssessmentService = new FireAssessmentService();

