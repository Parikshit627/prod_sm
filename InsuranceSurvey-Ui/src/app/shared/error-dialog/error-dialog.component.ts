import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-error-dialog',
  template: `
    <div class="dialog-container">
      
      <div class="icon">❌</div>

      <h2>Error</h2>

      <p>{{ data.message }}</p>

      <div class="actions">
        <button mat-raised-button color="primary" (click)="close()">
          OK
        </button>
      </div>

    </div>
  `,
  styles: [`
    .dialog-container {
      text-align: center;
      padding: 20px;
    }

    .icon {
      font-size: 40px;
      margin-bottom: 10px;
    }

    h2 {
      color: #d32f2f;
      margin-bottom: 10px;
    }

    p {
      font-size: 16px;
      margin: 15px 0;
    }

    .actions {
      margin-top: 20px;
    }
  `]
})
export class ErrorDialogComponent {

  constructor(
    public dialogRef: MatDialogRef<ErrorDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  close() {
    this.dialogRef.close();
  }
}