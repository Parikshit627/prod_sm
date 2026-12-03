import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  OnDestroy,
} from '@angular/core';
import {
  DocumentAiService,
  ExtractedField,
} from 'src/app/service/document-ai.service';
import { AiAnalysisHistoryService } from 'src/app/service/ai-analysis-history.service';
import { Subscription } from 'rxjs';
@Component({
  selector: 'app-document-ai-extract',
  standalone: false,
  templateUrl: './document-ai-extract.component.html',
  styleUrls: ['./document-ai-extract.component.scss'],
})
export class DocumentAiExtractComponent implements OnChanges, OnDestroy {
  @Input() file: File | null = null;
  @Input() category = ''; // 'policy' | 'vehicle' | 'driver'
  @Input() buttonLabel = 'Extract AI';

  @Output() autoSetDetails = new EventEmitter<ExtractedField[]>();

  loading = false;
  showPopup = false;
  errorMessage = '';
  extractedFields: ExtractedField[] = [];
  private extractionSubscription?: Subscription;

  constructor(
    private documentAiService: DocumentAiService,
    private aiHistoryService: AiAnalysisHistoryService,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['file'] && this.file) {
      console.log('📄 Received file in AI Extract component:', this.file);
    }
  }
  ngOnDestroy(): void {
    this.extractionSubscription?.unsubscribe();
  }

  onMainButtonClick(): void {
    this.showPopup = true;
    this.errorMessage = '';
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.file = input.files[0];
      this.extractedFields = []; // Reset previous extraction on new file selection
      this.errorMessage = '';
      // NOTE: We DO NOT call extractAI() here automatically so the user can review before running!
    }
  }

  clearSelectedFile(event: Event): void {
    event.stopPropagation();
    this.file = null;
    this.extractedFields = [];
    this.errorMessage = '';
  }

  extractAI(): void {
    if (!this.file) {
      this.errorMessage = 'Please select a document first.';
      return;
    }

    if (!this.category) {
      this.errorMessage = 'Document category is missing.';
      return;
    }

    // Prevent duplicate requests.
    if (this.loading) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.extractedFields = [];

    this.extractionSubscription = this.documentAiService
      .extractDocument(this.file, this.category)
      .subscribe({
        next: (event) => {
          if (event.result?.fields) {
            this.extractedFields = event.result.fields;

            // Save only successful extraction results.
            this.saveAiHistory(event);
          }
        },

        error: (error) => {
          console.error('Document AI Error:', error);

          this.errorMessage =
            error?.error?.detail ||
            error?.message ||
            'Document extraction failed. Please try again.';

          this.loading = false;
          this.extractionSubscription = undefined;
        },

        complete: () => {
          this.loading = false;
          this.extractionSubscription = undefined;

          if (this.extractedFields.length === 0 && !this.errorMessage) {
            this.errorMessage = 'No fields were extracted from this document.';
          }
        },
      });
  }

  private saveAiHistory(event: any): void {
    const result = event?.result;

    // Do not save an empty or unsuccessful AI response.
    if (
      !result ||
      typeof result !== 'object' ||
      !result.fields ||
      Object.keys(result.fields).length === 0
    ) {
      return;
    }

    const aiTypeMap: Record<string, 'RC' | 'DL' | 'POLICY'> = {
      vehicle: 'RC',
      driver: 'DL',
      policy: 'POLICY',
    };

    const aiType = aiTypeMap[this.category.toLowerCase()];

    if (!aiType) {
      return;
    }

    const companyGenId = localStorage.getItem('companyGenId');
    const insuranceGenId = localStorage.getItem('insurenceGenId');
    const referenceNo = localStorage.getItem('referenceNo');

    if (!companyGenId || !insuranceGenId || !referenceNo) {
      console.warn('AI history not saved: survey metadata is missing.');
      return;
    }

    this.aiHistoryService
      .save({
        companyGenId,
        insuranceGenId,
        referenceNo,
        vehicleNo: localStorage.getItem('asset'),
        aiType,
        workflowName: 'document_ocr',
        requestSessionId: event.session_id ?? null,
        sourceFilename: event.filename ?? this.file?.name ?? null,
        requestPayload: {
          session_id: event.session_id ?? null,
          index: event.index ?? null,
          total: event.total ?? null,
        },
        responseJson: event, // Preserve the original complete AI event.
        modelName: result.model_name ?? result.model ?? null,
        modelVersion: result.model_version ?? null,
        status: 'SUCCESS',
        errorMessage: null,
        processingTimeMs: null,
        createdBy: localStorage.getItem('username') || companyGenId,
      })
      .subscribe({
        next: (response) => console.log('AI history saved:', aiType, response),
        error: (error) => console.error('AI history save failed:', error),
      });
  }

  resetExtraction(): void {
    if (this.loading) return;

    this.file = null;
    this.extractedFields = [];
    this.errorMessage = '';
    this.showPopup = true;
  }

  closePopup(): void {
    // Cancel ongoing AI extraction request.
    if (this.extractionSubscription) {
      this.extractionSubscription.unsubscribe();
      this.extractionSubscription = undefined;
    }

    // Reset loading state.
    this.loading = false;

    // Close the modal.
    this.showPopup = false;

    console.log('AI extraction cancelled and modal closed.');
  }

  applyDetails(): void {
    this.autoSetDetails.emit(this.extractedFields);
    this.showPopup = false;
  }
}
