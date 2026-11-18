import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { AiAnalysisHistoryService } from 'src/app/service/ai-analysis-history.service';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { firstValueFrom } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { API_URL } from 'src/url/api.url';

interface AiPhoto {
  documentId: number;
  docUuid: string;
  docName: string;
  docType: string;
  referenceNo: string;
  vehicleNumber: string;
  uploadType?: string;

  imageUrl?: string;
  imageLoading?: boolean;
  imageError?: boolean;
  base64Data?: string;
}

@Component({
  selector: 'app-ai-photo-analysis',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './ai-photo-analysis.component.html',
  styleUrls: ['./ai-photo-analysis.component.scss'],
})
export class AiPhotoAnalysisComponent implements OnInit, OnDestroy {
  // Values passed from the parent Photo Wizard
  @Input() vehicleNumber = '';
  @Input() insuranceGenId: number | string = '';
  @Input() companyGenId = '';
  @Input() referenceNo = '';
  @Input() initialPhotos: AiPhoto[] | null = null;
  @Input() vehicleMake = '';
  @Input() vehicleModel = '';
  @Input() vehicleSegment = '';
  @Input() paintFinish = 'metallic';

  // Emit close event to parent
  @Output() close = new EventEmitter<void>();

  private readonly baseUrl = API_URL.api;

  aiAvailablePhotos: AiPhoto[] = [];
  aiSelectedPhotos: AiPhoto[] = [];

  isLoadingAiPhotos = false;
  aiPhotoError = '';
  mockAnalysisResults: any[] = [];

  // AI analysis API
  private readonly aiApiUrl = `${API_URL.aiApi}/api/v1/workflows/damage_detection`;

  isAnalyzing = false;
  analysisError = '';
  analysisResults: any[] = [];
  analysisSessionId = '';

  // Maximum photos allowed for one AI analysis.
  // The backend may support more, but the UI requirement is maximum 4.
  readonly MAX_AI_PHOTOS = 4;

  // UI warning shown when the user tries to select more than 4 photos.
  aiSelectionWarning = '';

  // Report generation / saving state.
  isSavingReport = false;
  reportError = '';
  reportSuccess = '';

  private eventSource: EventSource | null = null;

  private objectUrls: string[] = [];

  private savedDamageHistoryKeys = new Set<string>();

  constructor(
    private http: HttpClient,
    private aiHistoryService: AiAnalysisHistoryService,
  ) {}

  ngOnInit(): void {
    // null means no photo data was provided; use the existing API flow.
    if (this.initialPhotos !== null) {
      this.aiAvailablePhotos = this.initialPhotos.map((photo) => ({
        ...photo,
        imageLoading: false,
        imageError: false,
      }));

      this.isLoadingAiPhotos = false;
      return;
    }

    this.fetchAiPhotos();
  }

  ngOnDestroy(): void {
    this.closeAnalysisStream();

    this.objectUrls.forEach((url) => URL.revokeObjectURL(url));
  }

  // ==========================================
  // FETCH PHOTO METADATA
  // ==========================================

  fetchAiPhotos(): void {
    if (!this.vehicleNumber || !this.insuranceGenId || !this.companyGenId) {
      this.aiPhotoError =
        'Vehicle number, insurance ID, or company ID is missing.';
      return;
    }

    this.isLoadingAiPhotos = true;
    this.aiPhotoError = '';
    this.aiSelectionWarning = '';
    this.reportError = '';
    this.reportSuccess = '';

    const params = new HttpParams()
      .set('vehicleNumber', String(this.vehicleNumber))
      .set('insurenceGenId', String(this.insuranceGenId))
      .set('companyGenId', this.companyGenId)
      .set('requestFor', 'images');

    this.http
      .get<any>(`${this.baseUrl}/surveyWizad/finalDocumentView`, { params })
      .subscribe({
        next: (response) => {
          const photos: AiPhoto[] = response?.data || [];

          this.aiAvailablePhotos = photos.map((photo) => ({
            ...photo,
            imageLoading: true,
            imageError: false,
          }));

          if (this.aiAvailablePhotos.length === 0) {
            this.isLoadingAiPhotos = false;
            return;
          }

          this.aiAvailablePhotos.forEach((photo) => {
            this.fetchAiPhotoImage(photo);
          });
        },

        error: (error) => {
          console.error('Photo metadata API error:', error);

          this.aiPhotoError = 'Unable to fetch photos. Please try again.';

          this.isLoadingAiPhotos = false;
        },
      });
  }

  // ==========================================
  // FETCH ACTUAL IMAGE
  // ==========================================

  fetchAiPhotoImage(photo: AiPhoto): void {
    const params = new HttpParams()
      .set('uuid', photo.docUuid)
      .set('referenceNo', photo.referenceNo)
      .set('uploadType', 'images');

    this.http
      .get<any>(`${this.baseUrl}/restore/getFileByReferenceNoAndUid`, {
        params,
      })
      .subscribe({
        next: (response) => {
          const data = response?.data;

          if (!data?.base64Data) {
            console.error(
              'Base64 image data missing:',
              photo.docName,
              response,
            );

            photo.imageLoading = false;
            photo.imageError = true;
            this.updateLoadingState();
            return;
          }

          const base64 = data.base64Data;

          // Convert Base64 into a browser-displayable image URL
          const mimeType = data.docType?.toLowerCase().includes('png')
            ? 'image/png'
            : 'image/jpeg';

          photo.base64Data = base64;
          photo.imageUrl = base64.startsWith('data:')
            ? base64
            : `data:${mimeType};base64,${base64}`;

          photo.imageLoading = false;
          photo.imageError = false;

          this.updateLoadingState();
        },

        error: (error) => {
          console.error('Image fetch error:', photo.docName, error);

          photo.imageLoading = false;
          photo.imageError = true;

          this.updateLoadingState();
        },
      });
  }

  private updateLoadingState(): void {
    this.isLoadingAiPhotos = this.aiAvailablePhotos.some(
      (photo) => photo.imageLoading,
    );
  }

  // ==========================================
  // DRAG AND DROP
  // ==========================================

  onAiPhotoDrop(event: CdkDragDrop<AiPhoto[]>): void {
    if (event.previousContainer === event.container) {
      return;
    }

    const photo = event.previousContainer.data[event.previousIndex];

    if (!photo || !photo.imageUrl) {
      return;
    }

    const alreadySelected = this.aiSelectedPhotos.some(
      (selected) => selected.documentId === photo.documentId,
    );

    if (alreadySelected) {
      return;
    }

    if (this.aiSelectedPhotos.length >= this.MAX_AI_PHOTOS) {
      this.aiSelectionWarning = `You can select a maximum of ${this.MAX_AI_PHOTOS} photos for AI analysis.`;
      return;
    }

    this.aiSelectionWarning = '';
    this.aiSelectedPhotos = [...this.aiSelectedPhotos, photo];
  }

  // ==========================================
  // REMOVE SELECTED PHOTO
  // ==========================================

  removeAiPhoto(index: number): void {
    this.aiSelectedPhotos = this.aiSelectedPhotos.filter((_, i) => i !== index);

    if (this.aiSelectedPhotos.length < this.MAX_AI_PHOTOS) {
      this.aiSelectionWarning = '';
    }
  }

  // ==========================================
  // SELECT / DESELECT PHOTO
  // ==========================================

  isPhotoSelected(photo: AiPhoto): boolean {
    return this.aiSelectedPhotos.some(
      (selected) => selected.documentId === photo.documentId,
    );
  }

  togglePhotoSelection(photo: AiPhoto): void {
    if (this.isPhotoSelected(photo)) {
      this.aiSelectedPhotos = this.aiSelectedPhotos.filter(
        (selected) => selected.documentId !== photo.documentId,
      );

      if (this.aiSelectedPhotos.length < this.MAX_AI_PHOTOS) {
        this.aiSelectionWarning = '';
      }

      return;
    }

    if (!photo.imageUrl) {
      return;
    }

    if (this.aiSelectedPhotos.length >= this.MAX_AI_PHOTOS) {
      this.aiSelectionWarning = `You can select a maximum of ${this.MAX_AI_PHOTOS} photos for AI analysis.`;
      return;
    }

    this.aiSelectionWarning = '';
    this.aiSelectedPhotos = [...this.aiSelectedPhotos, photo];
  }

  // ==========================================
  // AI ANALYSIS PLACEHOLDER
  // ==========================================

  async analyzeAiPhotos(): Promise<void> {
    if (this.aiSelectedPhotos.length === 0 || this.isAnalyzing) {
      return;
    }

    if (this.aiSelectedPhotos.length > this.MAX_AI_PHOTOS) {
      this.aiSelectionWarning = `You can select a maximum of ${this.MAX_AI_PHOTOS} photos for AI analysis.`;
      return;
    }

    this.aiSelectionWarning = '';
    this.isAnalyzing = true;
    this.analysisError = '';
    this.analysisResults = [];
    this.analysisSessionId = '';

    // Close any previous SSE connection
    this.closeAnalysisStream();

    try {
      const formData = new FormData();
      const vehicleInfo = {
        make: this.vehicleMake,
        model: this.vehicleModel,
        segment: this.vehicleSegment,
        paint_finish: this.paintFinish || 'metallic',
        identified: true,
      };
      formData.append('vehicle', JSON.stringify(vehicleInfo));
      formData.append('vehicle_number', this.vehicleNumber || '');

      // 1. Prepare all selected images
      for (const photo of this.aiSelectedPhotos) {
        const blob = await this.getPhotoBlob(photo);

        if (!blob || blob.size === 0) {
          throw new Error(`Unable to load image: ${photo.docName}`);
        }

        const extension = this.getExtension(photo.docType);
        const fileName = `${photo.docName || 'image'}.${extension}`;

        // All images go under the same "images" field
        formData.append('images', blob, fileName);
      }

      console.log('Uploading images:', this.aiSelectedPhotos.length);

      // 2. Upload images to the AI backend
      const response = await firstValueFrom(
        this.http.post<{
          session_id: string;
          total_images: number;
        }>(this.aiApiUrl, formData),
      );

      console.log('AI upload response:', response);

      // 3. Validate session ID
      if (!response?.session_id) {
        throw new Error('Session ID was not returned by the server.');
      }

      this.analysisSessionId = response.session_id;

      console.log('AI session started:', this.analysisSessionId);

      console.log('AI COMPONENT VEHICLE INPUTS:', {
        make: this.vehicleMake,
        model: this.vehicleModel,
        segment: this.vehicleSegment,
      });

      // 4. Connect to SSE to receive results
      this.connectToAnalysisStream(this.analysisSessionId);
    } catch (error) {
      console.error('AI photo analysis error:', error);

      this.analysisError =
        'Failed to upload photos or start AI analysis. Please try again.';

      this.isAnalyzing = false;
      this.closeAnalysisStream();
    }
  }

  private connectToAnalysisStream(sessionId: string): void {
    const streamUrl = `${this.aiApiUrl}/stream/${encodeURIComponent(sessionId)}`;

    this.eventSource = new EventSource(streamUrl);

    // Standard SSE messages
    this.eventSource.onmessage = (event: MessageEvent) => {
      this.handleAnalysisEvent(event.data);
    };

    // Named result events
    this.eventSource.addEventListener('result', (event: Event) => {
      const message = event as MessageEvent;
      this.handleAnalysisEvent(message.data);
    });

    // Named completion events
    this.eventSource.addEventListener('done', (event: Event) => {
      const message = event as MessageEvent;

      if (message.data) {
        this.handleAnalysisEvent(message.data);
      }

      this.finishAnalysis();
    });

    this.eventSource.onerror = (error) => {
      console.error('SSE connection error:', error);

      if (this.eventSource?.readyState === EventSource.CLOSED) {
        this.analysisError = 'The analysis stream connection was closed.';
        this.isAnalyzing = false;
      }
    };
  }

  formatCostLabel(key: unknown): string {
    const normalizedKey = String(key).toLowerCase();

    if (normalizedKey === 'label') {
      return 'Cost Range';
    }

    if (normalizedKey === 'approximate' || normalizedKey === 'mid') {
      return 'Approximate Mid';
    }

    return String(key)
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  formatEstimatedCostRange(cost: any): string {
    if (!cost) {
      return 'Not available';
    }
    const low = Number(cost.low);
    const high = Number(cost.high);

    if (Number.isFinite(low) && Number.isFinite(high)) {
      return `₹${low.toLocaleString('en-IN')} - ₹${high.toLocaleString('en-IN')}`;
    }

    return 'Not available';
  }

  formatEstimatedCostMid(cost: any): string {
    if (!cost || cost.mid === null || cost.mid === undefined) {
      return 'Not available';
    }

    const mid = Number(cost.mid);

    if (!Number.isFinite(mid)) {
      return 'Not available';
    }

    return `Rs ${mid.toLocaleString('en-IN')}`;
  }

  getTotalEstimatedMid(): number {
    return this.analysisResults.reduce((total: number, result: any) => {
      const photoTotal = (result.damages || []).reduce(
        (sum: number, damage: any) => {
          const mid = Number(damage.estimated_cost?.mid);

          return sum + (Number.isFinite(mid) ? mid : 0);
        },
        0,
      );

      return total + photoTotal;
    }, 0);
  }

  isVehicleCostField(key: unknown): boolean {
    const normalizedKey = String(key).toLowerCase();

    return !['vehicle', 'low', 'high'].includes(normalizedKey);
  }

  getPhotoReference(index: number): string {
    return `P${String(index + 1).padStart(2, '0')}`;
  }

  private handleAnalysisEvent(data: string): void {
    if (!data) {
      return;
    }

    // Handle plain-text completion message
    if (data.trim().toLowerCase() === 'done') {
      this.finishAnalysis();
      return;
    }

    try {
      const event = JSON.parse(data);

      // Ignore completion events so they are not displayed as results

      if (
        event?.type === 'done' ||
        event?.status === 'done' ||
        (event?.session_id && event?.total !== undefined && !event?.result)
      ) {
        this.finishAnalysis();
        return;
      }

      // Actual AI result is nested inside event.result
      const result = event?.result ?? event;

      // Ignore events that don't contain an analysis result
      if (!result || typeof result !== 'object') {
        return;
      }
      const photoIndex = Number(event?.index ?? 0);
      const selectedPhoto = this.aiSelectedPhotos[photoIndex];

      // Do not save intermediate or empty results.
      if (
        event?.result &&
        typeof event.result === 'object' &&
        Object.keys(event.result).length > 0
      ) {
        const historyKey = `${this.analysisSessionId}:${photoIndex}`;

        if (!this.savedDamageHistoryKeys.has(historyKey)) {
          this.savedDamageHistoryKeys.add(historyKey);

          const companyGenId = String(this.companyGenId || '');
          const insuranceGenId = this.insuranceGenId;
          const referenceNo = this.referenceNo;

          if (companyGenId && insuranceGenId && referenceNo) {
            this.aiHistoryService
              .save({
                companyGenId,
                insuranceGenId,
                referenceNo,
                vehicleNo: this.vehicleNumber || null,
                aiType: 'DAMAGE',
                workflowName: 'damage_detection',
                requestSessionId: this.analysisSessionId,
                sourceFilename: selectedPhoto?.docName ?? null,
                requestPayload: {
                  session_id: this.analysisSessionId,
                  index: photoIndex,
                },
                responseJson: event,
                status: 'SUCCESS',
                createdBy: localStorage.getItem('username') || companyGenId,
              })
              .subscribe({
                error: (error) =>
                  console.error('Damage AI history save failed:', error),
              });
          }
        }
      }
      //change

      // Normalize the response for the HTML template

      const mappedResult = {
        filename:
          event?.filename ||
          selectedPhoto?.docName ||
          `Image ${photoIndex + 1}`,

        image_type: result?.image_type || 'Not specified',

        vehicle_type: result?.vehicle_type || 'Not specified',

        vehicle: result?.vehicle || null,

        image_url:
          result?.annotated_image_base64 || selectedPhoto?.imageUrl || '',

        annotated_image_base64: result?.annotated_image_base64 || null,

        damages: Array.isArray(result?.damages)
          ? result.damages.map((damage: any) => ({
              ...damage,
              bbox: damage?.bbox || damage?.bounding_box || null,
            }))
          : [],

        cost_summary: result?.cost_summary || null,

        api_usage: result?.api_usage || null,
      };

      // Avoid duplicate results for the same image index
      const existingIndex = this.analysisResults.findIndex(
        (item) => item.index === photoIndex,
      );

      const finalResult = {
        ...mappedResult,
        index: photoIndex,
      };

      if (existingIndex !== -1) {
        this.analysisResults = this.analysisResults.map((item, index) =>
          index === existingIndex ? finalResult : item,
        );
      } else {
        this.analysisResults = [...this.analysisResults, finalResult];
      }

      console.log('Mapped AI analysis result:', finalResult);
      console.log('Detected damages:', finalResult.damages);
    } catch (error) {
      console.error('Unable to parse SSE result:', data, error);
    }
  }

  private finishAnalysis(): void {
    this.isAnalyzing = false;

    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }

    console.log('AI analysis completed:', this.analysisResults);
  }

  private closeAnalysisStream(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }

  private async getPhotoBlob(photo: AiPhoto): Promise<Blob> {
    // Use the base64 data already returned by the image API
    if (photo.base64Data) {
      const byteCharacters = atob(photo.base64Data);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);

      return new Blob([byteArray], {
        type: this.getMimeType(photo.docType),
      });
    }

    // Fallback: fetch the existing object URL
    if (photo.imageUrl) {
      const response = await fetch(photo.imageUrl);
      return await response.blob();
    }

    throw new Error(`No image data found for ${photo.docName}`);
  }

  private getMimeType(docType: string): string {
    const extension = docType.toLowerCase().replace('.', '');

    switch (extension) {
      case 'jpg':
      case 'jpeg':
        return 'image/jpeg';
      case 'png':
        return 'image/png';
      case 'webp':
        return 'image/webp';
      default:
        return 'application/octet-stream';
    }
  }

  private getExtension(docType: string): string {
    return docType.toLowerCase().replace('.', '') || 'jpg';
  }

  // Consolidated report information
  reportGeneratedAt = new Date();

  get totalDamageCount(): number {
    return this.analysisResults.reduce(
      (total, result) => total + (result.damages?.length || 0),
      0,
    );
  }

  get totalPhotoCount(): number {
    return this.analysisResults.length;
  }

  get totalAffectedParts(): number {
    const parts = new Set<string>();

    this.analysisResults.forEach((result) => {
      (result.damages || []).forEach((damage: any) => {
        if (damage.vehicle_part_id || damage.vehicle_part) {
          parts.add(damage.vehicle_part_id || damage.vehicle_part);
        }
      });
    });

    return parts.size;
  }
  get consolidatedCostSummary(): any {
    const summaries = this.analysisResults
      .map((result) => result.cost_summary)
      .filter((summary) => summary && typeof summary === 'object');

    if (!summaries.length) {
      return null;
    }

    return {
      low: summaries.reduce(
        (total, summary) => total + Number(summary.low || 0),
        0,
      ),
      high: summaries.reduce(
        (total, summary) => total + Number(summary.high || 0),
        0,
      ),
      mid: summaries.reduce(
        (total, summary) => total + Number(summary.mid || 0),
        0,
      ),
      currency: summaries[0].currency || 'INR',
    };
  }

  formatCurrency(value: number | null | undefined): string {
    if (
      value === null ||
      value === undefined ||
      !Number.isFinite(Number(value))
    ) {
      return 'N/A';
    }

    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(value));
  }

  formatDamageName(value: string): string {
    if (!value) return 'Unknown';

    return value
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  formatCostValue(value: any): string {
    if (value === null || value === undefined) {
      return 'N/A';
    }

    if (typeof value === 'object') {
      return JSON.stringify(value);
    }

    return String(value);
  }

  // ==========================================
  // PRINT + SAVE AI DAMAGE REPORT
  // ==========================================

  /**
   * Creates one PDF containing:
   * - Vehicle / reference details
   * - Every selected image
   * - AI image type
   * - All detected damage details returned by the AI
   *
   * The generated PDF is:
   * 1. uploaded through /restore/uploadFile
   * 2. submitted through /surveyWizad/finalDocumentSubmission
   * 3. opened for printing in a new browser window
   */
  async printAndSaveReport(): Promise<void> {
    if (this.isSavingReport) {
      return;
    }

    if (this.aiSelectedPhotos.length === 0) {
      this.reportError = 'Please select at least one photo before printing.';
      return;
    }

    if (this.aiSelectedPhotos.length > this.MAX_AI_PHOTOS) {
      this.aiSelectionWarning = `You can select a maximum of ${this.MAX_AI_PHOTOS} photos for AI analysis.`;
      return;
    }

    if (!this.referenceNo) {
      this.reportError = 'Reference number is missing. Report cannot be saved.';
      return;
    }

    this.isSavingReport = true;
    this.reportError = '';
    this.reportSuccess = '';

    // Open the print window immediately from the button click.
    // This avoids the browser blocking the popup after async API calls.
    let printWindow: Window | null = null;

    try {
      printWindow = window.open('', '_blank');

      const pdfBlob = await this.generateDamageReportPdf();

      const safeReference = this.referenceNo.replace(/[^a-zA-Z0-9_-]/g, '_');
      const reportFileName = `AI-Damage-Report-${safeReference}.pdf`;

      // 1. Upload the generated PDF.
      const uploadFormData = new FormData();
      uploadFormData.append('file', pdfBlob, reportFileName);
      uploadFormData.append('uploadType', 'document');
      uploadFormData.append('referenceNo', this.referenceNo);

      const uploadResponse = await firstValueFrom(
        this.http.post<any>(
          `${this.baseUrl}/restore/uploadFile`,
          uploadFormData,
        ),
      );

      console.log('AI damage report upload response:', uploadResponse);
      const uploadedDocument = uploadResponse?.data?.uuid
        ? uploadResponse.data
        : uploadResponse;

      if (!uploadedDocument?.uuid) {
        console.error(
          'Unexpected /restore/uploadFile response:',
          uploadResponse,
        );

        throw new Error('Report upload did not return a document UUID.');
      }

      console.log('Uploaded report document:', uploadedDocument);

      // 2. Save the uploaded document against the Survey Wizard.
      const documentName =
        uploadedDocument.fileName || reportFileName.replace(/\.pdf$/i, '');

      const submissionBody = {
        vehicleNumber: this.vehicleNumber,
        companyGenId: this.companyGenId,
        referenceNo: this.referenceNo,
        insurenceGenId: this.insuranceGenId,
        images: [],
        video: [],
        documents: [
          {
            docUuid: uploadedDocument.uuid,
            docName: documentName,
            docType: 'pdf',
            docUploadTime: new Date().toISOString(),
          },
        ],
        action: 'submit',
      };

      const submissionResponse = await firstValueFrom(
        this.http.post<any>(
          `${this.baseUrl}/surveyWizad/finalDocumentSubmission`,
          submissionBody,
        ),
      );

      console.log(
        'AI damage report final document submission response:',
        submissionResponse,
      );

      this.reportSuccess = 'AI damage report saved successfully.';

      // 3. Put the generated PDF into the already-open print window.
      if (printWindow) {
        const pdfUrl = URL.createObjectURL(pdfBlob);

        printWindow.document.open();
        printWindow.document.write(`
          <!doctype html>
          <html>
            <head>
              <title>AI Damage Report</title>
              <style>
                html, body {
                  margin: 0;
                  padding: 0;
                  width: 100%;
                  height: 100%;
                  overflow: hidden;
                  background: #ffffff;
                }

                iframe {
                  border: 0;
                  width: 100%;
                  height: 100%;
                }
              </style>
            </head>
            <body>
              <iframe id="pdfFrame" src="${pdfUrl}"></iframe>
            </body>
          </html>
        `);
        printWindow.document.close();

        const pdfFrame = printWindow.document.getElementById(
          'pdfFrame',
        ) as HTMLIFrameElement | null;

        if (pdfFrame) {
          pdfFrame.onload = () => {
            setTimeout(() => {
              try {
                pdfFrame.contentWindow?.focus();
                pdfFrame.contentWindow?.print();
              } catch (printError) {
                console.error(
                  'Unable to open browser print dialog:',
                  printError,
                );
              }
            }, 500);
          };
        }
      }
    } catch (error) {
      console.error('AI damage report generation/save error:', error);

      this.reportError =
        'Unable to generate or save the AI damage report. Please try again.';

      // Do not leave a blank popup open when saving fails.
      if (printWindow && !printWindow.closed) {
        printWindow.close();
      }
    } finally {
      this.isSavingReport = false;
    }
  }

  getDamageSerialNumber(photoIndex: number, damageIndex: number): number {
    const previousDamageCount = this.analysisResults
      .slice(0, photoIndex)
      .reduce((total, result) => total + (result.damages?.length || 0), 0);

    return previousDamageCount + damageIndex + 1;
  }
  /**
   * Generates the PDF locally from the selected AI results.
   * No backend API is called from this method.
   */

  private async generateDamageReportPdf(): Promise<Blob> {
    const reportElement = document.getElementById('ai-damage-report');

    if (!reportElement) {
      throw new Error('AI damage report HTML element was not found.');
    }

    // Wait for all report images.
    const images = Array.from(reportElement.querySelectorAll('img'));

    await Promise.all(
      images.map(async (img) => {
        if (!img.complete) {
          await new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          });
        }

        if (img.complete && img.naturalWidth > 0 && img.decode) {
          await img.decode().catch(() => undefined);
        }
      }),
    );

    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 8;

    const contentWidth = pageWidth - margin * 2;
    const contentHeight = pageHeight - margin * 2;

    const reportSections = Array.from(
      reportElement.querySelectorAll('.pdf-page'),
    ) as HTMLElement[];

    if (reportSections.length === 0) {
      throw new Error('No report sections were found.');
    }

    let pageCount = 0;

    for (const section of reportSections) {
      const canvas = await html2canvas(section, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        scrollX: 0,
        scrollY: 0,
        windowWidth: Math.max(
          document.documentElement.clientWidth,
          section.scrollWidth,
        ),
      });

      if (!canvas.width || !canvas.height) {
        continue;
      }

      // Scale the COMPLETE report section to fit one A4 page.
      const scale = Math.min(
        contentWidth / canvas.width,
        contentHeight / canvas.height,
      );

      const imageWidth = canvas.width * scale;
      const imageHeight = canvas.height * scale;

      // Center the report on the page.
      const x = (pageWidth - imageWidth) / 2;
      const y = (pageHeight - imageHeight) / 2;

      if (pageCount > 0) {
        pdf.addPage();
      }

      const imageData = canvas.toDataURL('image/jpeg', 0.95);

      pdf.addImage(
        imageData,
        'JPEG',
        x,
        y,
        imageWidth,
        imageHeight,
        undefined,
        'FAST',
      );

      pageCount++;
    }

    if (pageCount === 0) {
      throw new Error('Unable to generate report pages.');
    }

    // Add page numbers.
    for (let page = 1; page <= pageCount; page++) {
      pdf.setPage(page);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(100, 100, 100);

      pdf.text(
        `SURVEYMASTER AI | Page ${page} of ${pageCount}`,
        pageWidth / 2,
        pageHeight - 4,
        { align: 'center' },
      );
    }

    return pdf.output('blob');
  }

  /**
   * Normalizes an AI image/base64 string into a data URL that jsPDF can use.
   */
  private async normalizeImageForPdf(
    imageData: string,
    docType: string,
  ): Promise<string> {
    if (!imageData) {
      return '';
    }

    if (imageData.startsWith('data:image/')) {
      return imageData;
    }

    const extension = this.getExtension(docType);

    let mimeType = 'image/jpeg';

    if (extension === 'png') {
      mimeType = 'image/png';
    } else if (extension === 'webp') {
      mimeType = 'image/webp';
    }

    return `data:${mimeType};base64,${imageData}`;
  }

  /**
   * Gets the natural image dimensions before putting it into the PDF.
   */
  private getImageDimensions(
    imageData: string,
  ): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const image = new Image();

      image.onload = () => {
        resolve({
          width: image.naturalWidth || image.width,
          height: image.naturalHeight || image.height,
        });
      };

      image.onerror = () => {
        reject(new Error('Unable to read report image.'));
      };

      image.src = imageData;
    });
  }

  private getPdfImageFormat(imageData: string): 'PNG' | 'JPEG' {
    return imageData.startsWith('data:image/png') ? 'PNG' : 'JPEG';
  }

  // ==========================================
  // CLOSE PAGE
  // ==========================================

  closePage(): void {
    this.close.emit();
  }

  retryFetch(): void {
    this.fetchAiPhotos();
  }
}
