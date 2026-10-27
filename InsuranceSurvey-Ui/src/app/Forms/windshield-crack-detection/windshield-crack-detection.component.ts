import {
  Component,
  EventEmitter,
  OnDestroy,
  Output,
  Input,
} from '@angular/core';
import { finalize, Subscription } from 'rxjs';
import { AiAnalysisHistoryService } from 'src/app/service/ai-analysis-history.service';
import {
  WindshieldAnalysisResult,
  WindshieldCrackDetectionService,
} from 'src/app/service/windshield-crack-detection.service';

interface WindshieldPhoto {
  id: number;
  file: File;
  previewUrl: string;
  annotatedImageUrl: string | null;
  result: WindshieldAnalysisResult | null;
  loading: boolean;
  errorMessage: string;
}

@Component({
  selector: 'app-windshield-crack-detection',
  templateUrl: './windshield-crack-detection.component.html',
  styleUrls: ['./windshield-crack-detection.component.scss'],
})
export class WindshieldCrackDetectionComponent implements OnDestroy {
  readonly MAX_PHOTOS = 4;
  readonly MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

  photos: WindshieldPhoto[] = [];
  errorMessage = '';
  isDragOver = false;
  batchAnalyzing = false;
  completedPhotos = 0;
  @Input() vehicleNumber = '';
  @Input() insuranceGenId: number | string = '';
  @Input() companyGenId = '';
  @Input() referenceNo = '';
  @Output() close = new EventEmitter<void>();

  private nextPhotoId = 1;
  private subscriptions = new Subscription();

  constructor(
    private windshieldService: WindshieldCrackDetectionService,
    private aiHistoryService: AiAnalysisHistoryService,
  ) {}

  get isAnalyzing(): boolean {
    return this.batchAnalyzing;
  }

  get canAnalyze(): boolean {
    return this.photos.length > 0 && !this.batchAnalyzing;
  }

  get hasResults(): boolean {
    return this.photos.some((photo) => photo.result !== null);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.addFiles(Array.from(input.files ?? []));
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();

    if (!this.batchAnalyzing) {
      this.isDragOver = true;
    }
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;

    if (this.batchAnalyzing) {
      return;
    }

    this.addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  private addFiles(files: File[]): void {
    this.errorMessage = '';

    if (files.length === 0) {
      return;
    }

    let added = 0;
    const rejected: string[] = [];

    for (const file of files) {
      if (this.photos.length >= this.MAX_PHOTOS) {
        rejected.push(
          `Maximum ${this.MAX_PHOTOS} photos allowed. Remove a photo before adding another.`,
        );
        break;
      }

      const extension = file.name.split('.').pop()?.toLowerCase();

      const supportedImage =
        ['image/jpeg', 'image/png'].includes(file.type) ||
        (!file.type && ['jpg', 'jpeg', 'png'].includes(extension ?? ''));

      if (!supportedImage) {
        rejected.push(`${file.name}: Use a JPG, JPEG, or PNG image.`);
        continue;
      }

      if (file.size > this.MAX_FILE_SIZE_BYTES) {
        rejected.push(`${file.name}: Maximum file size is 25 MB.`);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);

      this.photos.push({
        id: this.nextPhotoId++,
        file,
        previewUrl,
        annotatedImageUrl: null,
        result: null,
        loading: false,
        errorMessage: '',
      });

      added++;
    }

    if (rejected.length > 0) {
      this.errorMessage = rejected.join(' ');
    } else if (added > 0) {
      this.errorMessage = '';
    }
  }

  removePhoto(photoId: number): void {
    if (this.batchAnalyzing) {
      return;
    }

    const photo = this.photos.find((item) => item.id === photoId);

    if (!photo) {
      return;
    }

    URL.revokeObjectURL(photo.previewUrl);
    this.photos = this.photos.filter((item) => item.id !== photoId);
    this.errorMessage = '';
    this.completedPhotos = this.photos.filter(
      (item) => item.result !== null || !!item.errorMessage,
    ).length;
  }

  analyzeAllPhotos(): void {
    if (!this.canAnalyze) {
      return;
    }

    this.errorMessage = '';
    this.batchAnalyzing = true;
    this.completedPhotos = 0;

    const batch = this.photos.slice();
    let remaining = batch.length;

    for (const photo of batch) {
      photo.result = null;
      photo.annotatedImageUrl = null;
      photo.errorMessage = '';
      photo.loading = true;

      const subscription = this.windshieldService
        .analyzeImage(photo.file)
        .pipe(
          finalize(() => {
            photo.loading = false;
            remaining--;
            this.completedPhotos++;

            // Keep the global spinner visible until every request finishes.
            if (remaining === 0) {
              this.batchAnalyzing = false;
            }
          }),
        )
        .subscribe({
          next: (response) => {
            photo.result = response;

            if (response.annotated_image_jpeg_base64) {
              photo.annotatedImageUrl = response.annotated_image_jpeg_base64;
            }

            // Save only a valid successful response.
            if (
              response &&
              typeof response === 'object' &&
              typeof response.damage_detected === 'boolean'
            ) {
              this.aiHistoryService
                .save({
                  companyGenId: String(this.companyGenId),
                  insuranceGenId: this.insuranceGenId,
                  referenceNo: this.referenceNo,
                  vehicleNo: this.vehicleNumber || null,
                  aiType: 'WINDSHIELD',
                  workflowName: 'windshield/analyze',
                  sourceFilename: photo.file.name,
                  requestPayload: {
                    filename: photo.file.name,
                    include_image: true,
                  },
                  responseJson: response,
                  modelName: response.backend ?? null,
                  modelVersion: response.model_version ?? null,
                  status: 'SUCCESS',
                  processingTimeMs: response.processing_ms ?? null,
                  createdBy:
                    localStorage.getItem('username') || this.companyGenId,
                })
                .subscribe({
                  error: (error) =>
                    console.error('Windshield history save failed:', error),
                });
            }
          },
          error: (error) => {
            console.error(`Analysis failed for ${photo.file.name}:`, error);

            if (error.status === 0) {
              photo.errorMessage =
                'Cannot connect to the Python API. Check that FastAPI is running and CORS is configured.';
            } else {
              photo.errorMessage =
                error.error?.detail ||
                error.error?.message ||
                'Analysis failed for this photo. Please try again.';
            }
          },
        });

      this.subscriptions.add(subscription);
    }
  }

  clearAllPhotos(): void {
    if (this.batchAnalyzing) {
      return;
    }

    for (const photo of this.photos) {
      URL.revokeObjectURL(photo.previewUrl);
    }

    this.photos = [];
    this.errorMessage = '';
    this.completedPhotos = 0;
  }

  printReport(): void {
    if (!this.hasResults || this.batchAnalyzing) {
      return;
    }

    // In the print dialog, choose "Save as PDF".
    window.print();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();

    for (const photo of this.photos) {
      URL.revokeObjectURL(photo.previewUrl);
    }
  }
}
