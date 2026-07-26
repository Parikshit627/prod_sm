import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { API_PATH } from 'src/environment/api-constant';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { CommonService } from 'src/app/service/common.service';

@Component({
  selector: 'app-foget-password',
  templateUrl: './foget-password.component.html',
  styleUrls: ['./foget-password.component.scss']
})
export class FogetPasswordComponent {
  verifyForm: FormGroup;
  passwordForm: FormGroup;
  isUserVerified = false;
   apiUrl = API_PATH;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private dialog: MatDialog,
    private service: CommonService,
  ) {
    // Step 1: Verification Form
    this.verifyForm = this.fb.group({
      userName: ['', [Validators.required, Validators.email]],
      phoneNo: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      panNumber: ['', [Validators.required, Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)]],
      userType: ['', Validators.required]
    });

    // Step 2: Password Reset Form
    this.passwordForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    return form.get('password')?.value === form.get('confirmPassword')?.value
      ? null
      : { mismatch: true };
  }

  verifyUser() {
    if (this.verifyForm.valid) {
      const payload = {
        userName: this.verifyForm.get('userName')?.value,
        phoneNo: Number(this.verifyForm.get('phoneNo')?.value), // Convert to number
        panNumber: this.verifyForm.get('panNumber')?.value,
        userType: this.verifyForm.get('userType')?.value
      };

       this.service.postService(this.apiUrl.Reset_Password, payload).subscribe({
        next: (response: any) => {
          if (response.message === 'User verified successfully. Proceed to set new password.') {
            this.isUserVerified = true;
            this.dialog.open(ConfirmDialogComponent, {
              data: { action: 'success', message: 'User verified successfully!' },
              width: '400px'
            });
          } else {
            this.verifyForm.setErrors({ invalidResponse: true });
            this.dialog.open(ConfirmDialogComponent, {
              data: { action: 'error', message: response.message },
              width: '400px'
            });
          }
        },
        error: (err) => {
          this.verifyForm.setErrors({ serverError: true });
          this.dialog.open(ConfirmDialogComponent, {
            data: { action: 'error', message: err.error?.message || 'Verification failed. Please check your details.' },
            width: '400px'
          });
        }
      });
    }
  }

  resetPassword() {
    if (this.passwordForm.valid && this.isUserVerified) {
      const payload = {
        userName: this.verifyForm.get('userName')?.value,
        phoneNo: Number(this.verifyForm.get('phoneNo')?.value), // Convert to number
        panNumber: this.verifyForm.get('panNumber')?.value,
        userType: this.verifyForm.get('userType')?.value,
        newPassword: this.passwordForm.get('password')?.value
      };

      this.service.postService(this.apiUrl.Reset_Password, payload).subscribe({
        next: (response: any) => {
          if (response.message === 'Password updated successfully for registered user.' || response.httpStatus ===200 ) {
            this.dialog.open(ConfirmDialogComponent, {
              data: { action: 'success', message: 'Password reset successfully!' },
              width: '400px'
            });
            // Optionally reset forms and state
            this.verifyForm.reset();
            this.passwordForm.reset();
            this.isUserVerified = false;
          } else {
            this.passwordForm.setErrors({ invalidResponse: true });
            this.dialog.open(ConfirmDialogComponent, {
              data: { action: 'error', message: response.message },
              width: '400px'
            });
          }
        },
        error: (err) => {
          this.passwordForm.setErrors({ serverError: true });
          this.dialog.open(ConfirmDialogComponent, {
            data: { action: 'error', message: err.error?.message || 'Password reset failed. Please try again.' },
            width: '400px'
          });
        }
      });
    }
  }
}