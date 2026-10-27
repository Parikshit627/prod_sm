import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import {
  DocumentAiService,
  ExtractedField,
} from 'src/app/service/document-ai.service';
import { AiAnalysisHistoryService } from 'src/app/service/ai-analysis-history.service';

@Component({
  selector: 'app-document-ai-extract',
  standalone: false,
  templateUrl: './document-ai-extract.component.html',
  styleUrls: ['./document-ai-extract.component.scss'],
})
export class DocumentAiExtractComponent implements OnChanges {
  @Input() file: File | null = null;
  @Input() category = ''; // 'policy' | 'vehicle' | 'driver'
  @Input() buttonLabel = 'Extract AI';

  @Output() autoSetDetails = new EventEmitter<ExtractedField[]>();

  loading = false;
  showPopup = false;
  errorMessage = '';
  extractedFields: ExtractedField[] = [];

  constructor(
    private documentAiService: DocumentAiService,
    private aiHistoryService: AiAnalysisHistoryService,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['file'] && this.file) {
      console.log('📄 Received file in AI Extract component:', this.file);
    }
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

    this.loading = true;
    this.errorMessage = '';
    this.extractedFields = [];

    this.documentAiService.extractDocument(this.file, this.category).subscribe({
      next: (event) => {
        if (event.result?.fields) {
          this.extractedFields = event.result.fields;
          // Save only the successful result, not intermediate SSE events.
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
      },
      complete: () => {
        this.loading = false;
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
    if (this.loading) return; // Prevent closing while processing
    this.showPopup = false;
  }

  applyDetails(): void {
    this.autoSetDetails.emit(this.extractedFields);
    this.showPopup = false;
  }
}
