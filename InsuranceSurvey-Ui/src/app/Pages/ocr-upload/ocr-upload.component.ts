import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { HttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-ocr-upload',
  templateUrl: './ocr-upload.component.html',
  styleUrls: ['./ocr-upload.component.scss'],
})
export class OcrUploadComponent {
  selectedFile: File | null = null;
  isDragging = false;
  isProcessing = false;
  uploadProgress = 0;

  constructor(
    private router: Router,
    private location: Location,
    private service: CommonService,
    private http: HttpClient,
    private dialog: MatDialog // Added Dialog
  ) {}

  goBack() {
    this.location.back();
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave() {
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
    if (event.dataTransfer?.files.length) {
      this.selectedFile = event.dataTransfer.files[0];
    }
  }

  /**
   * Helper to open the consistent project popup
   */
  openNotification(action: string, message: string): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        action: action,
        message: message,
      },
      panelClass: 'custom-dialog-container'
    });
  }

  uploadAndExtract() {
    if (!this.selectedFile) {
      this.openNotification('warning', 'Please select a PDF file first.');
      return;
    }

    this.isProcessing = true;
    this.uploadProgress = 20; // Initial progress start

    const formData = new FormData();
    formData.append('file', this.selectedFile);

    // Simulated progress increment
    const progressInterval = setInterval(() => {
      if (this.uploadProgress < 90) {
        this.uploadProgress += 5;
      }
    }, 200);

    this.http
      .post(API_PATH.PDF_TO_EXCEL, formData, {
        responseType: 'blob' 
      })
      .subscribe({
        next: (blob: Blob) => {
          clearInterval(progressInterval);
          this.uploadProgress = 100;

          // Process the download
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'Extracted_Data.xlsx';
          a.click();
          window.URL.revokeObjectURL(url); 

          this.isProcessing = false;
          this.selectedFile = null;
          this.uploadProgress = 0;

          // Success Popup
          this.openNotification('success', 'PDF converted and Excel downloaded successfully!');
        },
        error: (err) => {
          clearInterval(progressInterval);
          this.isProcessing = false;
          this.uploadProgress = 0;
          console.error(err);
          
          // Error Popup
          this.openNotification('error', 'File conversion failed. Please try again or check the PDF format.');
        },
      });
  }
}