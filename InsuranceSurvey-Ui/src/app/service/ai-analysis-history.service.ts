import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_PATH } from '../../environment/api-constant';
export interface AiAnalysisHistoryPayload {
  companyGenId: string;
  insuranceGenId: number | string;
  referenceNo: string;
  vehicleNo?: string | null;
  aiType: 'RC' | 'DL' | 'POLICY' | 'DAMAGE' | 'WINDSHIELD';
  workflowName: string;
  requestSessionId?: string | null;
  sourceFilename?: string | null;
  requestPayload: unknown;
  responseJson: unknown;
  modelName?: string | null;
  modelVersion?: string | null;
  status: 'SUCCESS' | 'FAILED';
  errorMessage?: string | null;
  processingTimeMs?: number | null;
  createdBy: string;
}

@Injectable({ providedIn: 'root' })
export class AiAnalysisHistoryService {
  constructor(private http: HttpClient) {}

  save(payload: AiAnalysisHistoryPayload): Observable<unknown> {
    return this.http.post(API_PATH.Ai_Analysis_History_Save, payload);
  }
}
