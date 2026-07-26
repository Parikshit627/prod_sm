/**
 * Share Wizard Service
 * Service layer for Share Wizard email and history-related API calls
 */

import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { buildMainApiUrl, SHARE_WIZARD_ROUTES } from '../api-constants';

/**
 * Share Wizard API Request/Response Types
 */

// ============================================
// COMMON EMAIL TEMPLATE INTERFACES
// ============================================

/**
 * Email Template Request Base Parameters
 * Common structure for all email template requests
 */
export interface EmailTemplateRequest {
  to: string;
  cc: string;
  subject: string;
  date: string;
  content: string;
  insurenceGenId: string;
  referenceNo: string;
  companyGenId: string;
  templateName: string;
  docUUIDList: string[];
}

/**
 * Email Template Response Data
 * Common structure for all email template responses
 */
export interface EmailTemplateResponseData {
  subject: string;
  body: string;
  templateName: string;
  docUUIDList?: string[]; // Optional for some templates
}

/**
 * Email Template Response
 */
export interface EmailTemplateResponse {
  httpStatus: string;
  data: EmailTemplateResponseData;
}

// ============================================
// GET EMAIL HISTORY
// ============================================

/**
 * Email History Item Structure
 */
export interface EmailHistoryItem {
  templateName: string;
  status: string;
  createdDtm: string;
  subject: string;
  emailTo: string;
  cc: string;
  body: string;
}

/**
 * Get Email History Request Parameters
 */
export interface GetEmailHistoryRequest {
  referenceNo: string;
}

/**
 * Get Email History Response
 */
export interface GetEmailHistoryResponse {
  data: EmailHistoryItem[];
}

// ============================================
// SEND DIRECT EMAIL
// ============================================

/**
 * Send Direct Email Request Parameters
 */
export interface SendDirectEmailRequest {
  templateName: string;
  to: string;
  cc: string;
  subject: string;
  body: string;
  insurenceGenId: string;
  referenceNo: string;
  companyGenId: string;
  attachment: boolean;
  docUUIDList: string[];
}

/**
 * Send Direct Email Response
 */
export interface SendDirectEmailResponse {
  httpStatus: string;
  message: string;
  data?: any; // Optional data field
}

// ============================================
// SERVICE CLASS
// ============================================

/**
 * Share Wizard Service Class
 * Handles all Share Wizard email template and history API calls
 */
class ShareWizardService {
  private axiosInstance: AxiosInstance;

  constructor() {
    console.log('[ShareWizardService] Initializing ShareWizardService');
    this.axiosInstance = axios.create({
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Get Intimation Submit Template
   * Fetches and sends intimation email template
   * 
   * @param request - Email template request payload
   * @returns Promise<EmailTemplateResponse>
   */
  async getIntimationSubmitTemplate(
    request: EmailTemplateRequest
  ): Promise<EmailTemplateResponse> {
    console.log('[ShareWizardService] getIntimationSubmitTemplate called');
    console.log('[ShareWizardService] Request payload:', {
      to: request.to,
      cc: request.cc,
      subject: request.subject,
      referenceNo: request.referenceNo,
      templateName: request.templateName,
      docUUIDList: request.docUUIDList,
    });

    const route = SHARE_WIZARD_ROUTES.Get_Intimation_Submit_template;
    const url = buildMainApiUrl(route);

    console.log('[ShareWizardService] Full URL:', url);
    console.log('[ShareWizardService] Full request body:', request);

    try {
      const response: AxiosResponse<EmailTemplateResponse> = await this.axiosInstance.post(url, request);
      console.log('[ShareWizardService] ✅ getIntimationSubmitTemplate response:', response.data);
      console.log('[ShareWizardService] Template Name:', response.data.data?.templateName);
      console.log('[ShareWizardService] Subject:', response.data.data?.subject);
      return response.data;
    } catch (error) {
      console.error('[ShareWizardService] ❌ getIntimationSubmitTemplate error:', error);
      throw error;
    }
  }

  /**
   * Get Document Template
   * Fetches and sends document requirement email template
   * 
   * @param request - Email template request payload
   * @returns Promise<EmailTemplateResponse>
   */
  async getDocumentTemplate(
    request: EmailTemplateRequest
  ): Promise<EmailTemplateResponse> {
    console.log('[ShareWizardService] getDocumentTemplate called');
    console.log('[ShareWizardService] Request payload:', {
      to: request.to,
      cc: request.cc,
      subject: request.subject,
      referenceNo: request.referenceNo,
      templateName: request.templateName,
      docUUIDList: request.docUUIDList,
    });

    const route = SHARE_WIZARD_ROUTES.Get_Docunment_template;
    const url = buildMainApiUrl(route);

    console.log('[ShareWizardService] Full URL:', url);
    console.log('[ShareWizardService] Full request body:', request);

    try {
      const response: AxiosResponse<EmailTemplateResponse> = await this.axiosInstance.post(url, request);
      console.log('[ShareWizardService] ✅ getDocumentTemplate response:', response.data);
      console.log('[ShareWizardService] Template Name:', response.data.data?.templateName);
      console.log('[ShareWizardService] Subject:', response.data.data?.subject);
      return response.data;
    } catch (error) {
      console.error('[ShareWizardService] ❌ getDocumentTemplate error:', error);
      throw error;
    }
  }

  /**
   * Get Final Submit Template
   * Fetches and sends final submission survey wizard email template
   * 
   * @param request - Email template request payload
   * @returns Promise<EmailTemplateResponse>
   */
  async getFinalSubmitTemplate(
    request: EmailTemplateRequest
  ): Promise<EmailTemplateResponse> {
    console.log('[ShareWizardService] getFinalSubmitTemplate called');
    console.log('[ShareWizardService] Request payload:', {
      to: request.to,
      cc: request.cc,
      subject: request.subject,
      referenceNo: request.referenceNo,
      templateName: request.templateName,
      docUUIDList: request.docUUIDList,
    });

    const route = SHARE_WIZARD_ROUTES.Get_Final_Submit_template;
    const url = buildMainApiUrl(route);

    console.log('[ShareWizardService] Full URL:', url);
    console.log('[ShareWizardService] Full request body:', request);

    try {
      const response: AxiosResponse<EmailTemplateResponse> = await this.axiosInstance.post(url, request);
      console.log('[ShareWizardService] ✅ getFinalSubmitTemplate response:', response.data);
      console.log('[ShareWizardService] Template Name:', response.data.data?.templateName);
      console.log('[ShareWizardService] Subject:', response.data.data?.subject);
      console.log('[ShareWizardService] Doc UUID List:', response.data.data?.docUUIDList);
      return response.data;
    } catch (error) {
      console.error('[ShareWizardService] ❌ getFinalSubmitTemplate error:', error);
      throw error;
    }
  }

  /**
   * Get Assessment Submit Template
   * Fetches and sends assessment email template
   * 
   * @param request - Email template request payload
   * @returns Promise<EmailTemplateResponse>
   */
  async getAssessmentSubmitTemplate(
    request: EmailTemplateRequest
  ): Promise<EmailTemplateResponse> {
    console.log('[ShareWizardService] getAssessmentSubmitTemplate called');
    console.log('[ShareWizardService] Request payload:', {
      to: request.to,
      cc: request.cc,
      subject: request.subject,
      referenceNo: request.referenceNo,
      templateName: request.templateName,
      docUUIDList: request.docUUIDList,
    });

    const route = SHARE_WIZARD_ROUTES.Get_Assessment_Submit_template;
    const url = buildMainApiUrl(route);

    console.log('[ShareWizardService] Full URL:', url);
    console.log('[ShareWizardService] Full request body:', request);

    try {
      const response: AxiosResponse<EmailTemplateResponse> = await this.axiosInstance.post(url, request);
      console.log('[ShareWizardService] ✅ getAssessmentSubmitTemplate response:', response.data);
      console.log('[ShareWizardService] Template Name:', response.data.data?.templateName);
      console.log('[ShareWizardService] Subject:', response.data.data?.subject);
      console.log('[ShareWizardService] Doc UUID List:', response.data.data?.docUUIDList);
      return response.data;
    } catch (error) {
      console.error('[ShareWizardService] ❌ getAssessmentSubmitTemplate error:', error);
      throw error;
    }
  }

  /**
   * Get Email History
   * Fetches email history by reference number
   * 
   * @param request - Request parameters (referenceNo)
   * @returns Promise<GetEmailHistoryResponse>
   */
  async getEmailHistory(
    request: GetEmailHistoryRequest
  ): Promise<GetEmailHistoryResponse> {
    console.log('[ShareWizardService] getEmailHistory called with:', request);

    const route = SHARE_WIZARD_ROUTES.Get_Email_History;
    const url = buildMainApiUrl(route);
    const fullUrl = `${url}?referenceNo=${encodeURIComponent(request.referenceNo)}`;

    console.log('[ShareWizardService] Full URL:', fullUrl);

    try {
      const response: AxiosResponse<GetEmailHistoryResponse> = await this.axiosInstance.get(fullUrl);
      console.log('[ShareWizardService] ✅ getEmailHistory response:', response.data);
      console.log('[ShareWizardService] Email count:', response.data.data?.length || 0);
      console.log('[ShareWizardService] Email history items:', response.data.data?.map(item => ({
        templateName: item.templateName,
        status: item.status,
        createdDtm: item.createdDtm,
        emailTo: item.emailTo,
      })));
      return response.data;
    } catch (error) {
      console.error('[ShareWizardService] ❌ getEmailHistory error:', error);
      throw error;
    }
  }

  /**
   * Send Direct Email
   * Sends a direct email using the provided template and parameters
   * 
   * @param request - Direct email request payload
   * @returns Promise<SendDirectEmailResponse>
   */
  async sendDirectEmail(
    request: SendDirectEmailRequest
  ): Promise<SendDirectEmailResponse> {
    console.log('[ShareWizardService] sendDirectEmail called');
    console.log('[ShareWizardService] Request payload:', {
      templateName: request.templateName,
      to: request.to,
      cc: request.cc,
      subject: request.subject,
      body: request.body,
      referenceNo: request.referenceNo,
      attachment: request.attachment,
      docUUIDList: request.docUUIDList,
    });

    const route = SHARE_WIZARD_ROUTES.send_Dirtect_Email;
    const url = buildMainApiUrl(route);

    console.log('[ShareWizardService] Full URL:', url);
    console.log('[ShareWizardService] Full request body:', request);

    try {
      const response: AxiosResponse<SendDirectEmailResponse> = await this.axiosInstance.post(url, request);
      console.log('[ShareWizardService] ✅ sendDirectEmail response:', response.data);
      console.log('[ShareWizardService] HTTP Status:', response.data.httpStatus);
      console.log('[ShareWizardService] Message:', response.data.message);
      return response.data;
    } catch (error) {
      console.error('[ShareWizardService] ❌ sendDirectEmail error:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const shareWizardService = new ShareWizardService();

console.log('[ShareWizardService] ShareWizardService initialized and exported');