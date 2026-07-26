import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss']
})
export class ConfirmDialogComponent {
 constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { action?: string; message?: string; isCancel?: boolean;referenceNo?: string; status?: string;   isCreditPopup?: boolean;},
    private router: Router
  ) {}

  isConfirmationDialog(): boolean {
    // Treat actions like 'delete', 'update', etc., as confirmation dialogs
    return this.data.action ? !['success', 'error', 'warning'].includes(this.data.action) : false;
  }

  isPasswordResetSuccess(): boolean {
    // Check for password reset success case
    return this.data.action === 'success' && this.data.message === 'Password reset successfully!';
  }

  getIconClass(): string {
    switch (this.data.action) {
      case 'success':
        return 'fa-check-circle success-icon';
      case 'error':
        return 'fa-exclamation-circle error-icon';
      case 'warning':
        return 'fa-info-circle warning-icon';
      default:
        return 'fa-info-circle';
    }
  }

  getTitle(): string {
    switch (this.data.action) {
      case 'success':
        return 'Success!';
      case 'error':
        return 'Error';
      case 'warning':
        return 'Warning';
      default:
        return 'Information';
    }
  }

  getButtonColor(): string {
    switch (this.data.action) {
      case 'success':
        return 'primary';
      case 'error':
        return 'warn';
      case 'warning':
        return 'accent';
      default:
        return 'primary';
    }
  }

  getContainerClass(): string {
    return this.data.action || '';
  }

  closeDialog(): void {
    this.dialogRef.close();
  }

  goToLogin(): void {
    this.router.navigate(['/login']).then(() => {
      this.dialogRef.close();
    });
  }

  confirmAction(): void {
  this.dialogRef.close(true);
}
}