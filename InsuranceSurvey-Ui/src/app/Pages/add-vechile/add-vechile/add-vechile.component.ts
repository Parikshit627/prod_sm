import { animate, style, transition, trigger } from '@angular/animations';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';

@Component({
  selector: 'app-add-vechile',
  templateUrl: './add-vechile.component.html',
  styleUrls: ['./add-vechile.component.scss'],
  animations: [
    trigger('titleAnimation', [
      transition('1 => 2', [
        style({ opacity: 0, transform: 'translateY(-20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition('2 => 3', [
        style({ opacity: 0, transform: 'translateY(-20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('contentAnimation', [
      transition('1 => 2', [
        style({ opacity: 0, transform: 'scale(0.95)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))
      ]),
      transition('2 => 3', [
        style({ opacity: 0, transform: 'scale(0.95)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ])
  ]
})
export class AddVechileComponent implements OnInit {
  vehicleForm: FormGroup;
  vehicleTypes = ['Private Car', 'Commercial', 'Two-Wheeler', 'Other'];
  fuelTypes = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'];
  seatingOptions = [2, 4, 5, 6, 7, 8];
  currentStep = 1;
  formData: any = {};
  successMessage: string | null = null;
  errorMessage: string | null = null;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AddVechileComponent>,
    private service: CommonService
  ) {
    this.vehicleForm = this.fb.group({
      type: ['', Validators.required],
      company: ['', [Validators.required, Validators.minLength(2)]],
      model: ['', [Validators.required, Validators.minLength(2)]],
      variant: ['', Validators.required],
      seatingCapacity: ['', Validators.required],
      cubicCapacity: ['', [Validators.required, Validators.min(50)]],
      ladenWeight: ['', [Validators.required, Validators.min(0)]],
      unladenWeight: ['', [Validators.required, Validators.min(0)]],
      fule: ['', Validators.required] // Changed from 'fuel' to 'fule'
    });
  }

  ngOnInit() {
    const storedType = localStorage.getItem('selectedVehicleType');
    if (storedType && this.vehicleTypes.includes(storedType)) {
      this.vehicleForm.patchValue({ type: storedType });
      this.vehicleForm.get('type')?.disable();
    } else {
      localStorage.removeItem('selectedVehicleType');
    }
  }

  onPreview() {
    if (this.vehicleForm.valid) {
      this.errorMessage = null;
      this.formData = { ...this.vehicleForm.getRawValue() };
      this.currentStep = 2;
    } else {
      this.errorMessage = 'Please fill all required fields correctly.';
      this.markFormControlsAsTouched();
    }
  }

  onConfirm() {
    if (this.vehicleForm.valid) {
      this.isLoading = true;
      this.errorMessage = null;
      this.successMessage = null;
      this.service.postService(API_PATH.Vechile_Master_Save, this.formData).subscribe({
        next: (res: any) => {
          this.isLoading = false;
          if (res.httpStatus === 'OK') {
            this.successMessage = res.message || 'Vehicle added successfully!';
            this.currentStep = 3;
            this.vehicleForm.reset();
            localStorage.removeItem('selectedVehicleType');
          } else {
            this.errorMessage = res.message || 'Failed to save vehicle data. Please try again.';
            this.currentStep = 2;
          }
        },
        error: (error: any) => {
          this.isLoading = false;
          this.errorMessage = 'Something went wrong with the API call. Please try again.';
          this.currentStep = 2;
          console.error('Error saving vehicle:', error);
        }
      });
    } else {
      this.errorMessage = 'Please fill all required fields correctly.';
      this.currentStep = 1;
      this.markFormControlsAsTouched();
    }
  }

  closeDialog() {
    this.vehicleForm.reset();
    this.dialogRef.close();
  }

  private markFormControlsAsTouched() {
    Object.values(this.vehicleForm.controls).forEach(control => {
      control.markAsTouched();
    });
  }
}