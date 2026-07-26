import { Component,  ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import { Router } from '@angular/router';
@Component({
  selector: 'app-help-desk',
  templateUrl: './help-desk.component.html',
  styleUrls: ['./help-desk.component.scss']
})
export class HelpDeskComponent {
 public contactForm: FormGroup; // <-- make it public

  selectedFiles: File[] = [];
  uploading = false;
  
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  
  constructor(private fb: FormBuilder, private route: Router,) {
    this.contactForm = this.fb.group({
      userId: ['', Validators.required],
      userEmail: ['', [Validators.required, Validators.email]],
      title: ['', Validators.required],
      description: ['', Validators.required],
      referenceNo: ['', Validators.required],
      // agreeTerms: [false, Validators.requiredTrue]
    });
  }
  onSubmit() {
    if (this.contactForm.valid) {

      console.log('Form submitted:', this.contactForm.value);
      this.contactForm.reset();
    }
  }

  onFileSelected(event: any): void {
    const files = Array.from(event.target.files) as File[];
    this.selectedFiles.push(...files);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.uploading = false;
    const files = Array.from(event.dataTransfer?.files || []);
    this.selectedFiles.push(...files);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.uploading = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.uploading = false;
  }


}
