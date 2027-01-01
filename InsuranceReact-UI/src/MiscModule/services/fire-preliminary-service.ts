import axios, { AxiosInstance } from 'axios';
import { buildMainApiUrl } from '../../api-constants';
import { fireRoutes } from '../api-constants/routes/fireRoutes';
import type { FireApiResponse } from '../types/fireTypes';

class FirePreliminaryService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async saveAboutClaim(payload: any): Promise<FireApiResponse<any>> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.About_Claim), payload);
    return response.data;
  }

  async getAboutClaim(intimationGenId: number): Promise<FireApiResponse<any>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.About_Claim)}/${intimationGenId}`,
    );
    return response.data;
  }

  async saveAboutPolicy(payload: any): Promise<FireApiResponse<any>> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.About_Policy), payload);
    return response.data;
  }

  async getAboutPolicy(intimationGenId: number): Promise<FireApiResponse<any>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.About_Policy)}/${intimationGenId}`,
    );
    return response.data;
  }

  async getPolicyTemplate(): Promise<FireApiResponse<any>> {
    const response = await this.api.get(buildMainApiUrl(fireRoutes.About_Policy_Template));
    return response.data;
  }

  async saveAboutLoss(payload: any): Promise<FireApiResponse<any>> {
    const response = await this.api.post(buildMainApiUrl(fireRoutes.About_Loss), payload);
    return response.data;
  }

  async getAboutLoss(intimationGenId: number): Promise<FireApiResponse<any>> {
    const response = await this.api.get(
      `${buildMainApiUrl(fireRoutes.About_Loss)}/${intimationGenId}`,
    );
    return response.data;
  }

  async getAboutLossTemplate(): Promise<FireApiResponse<any>> {
    const response = await this.api.get(buildMainApiUrl(fireRoutes.About_Loss_Template));
    return response.data;
  }
}

export const firePreliminaryService = new FirePreliminaryService();

