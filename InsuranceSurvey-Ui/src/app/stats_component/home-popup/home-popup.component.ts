import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home-popup',
  templateUrl: './home-popup.component.html',
  styleUrls: ['./home-popup.component.scss']
})
export class HomePopupComponent {
  successMessage: string = 'Registration successful! Please login with your User ID and Password.';
  userId: string = '';
  regCode: string = '';

  constructor(
    public dialogRef: MatDialogRef<HomePopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { message: string; userId?: string; regCode?: string },
    private router: Router
  ) {
    // Access properties directly instead of using data.get()
    this.userId = data.userId || '';
    this.regCode = data.regCode || '';
    if (data.message) {
      this.successMessage = data.message;
    }
    console.log('User ID:', this.userId);
    console.log('Reg Code:', this.regCode);
  }

  closeDialog(): void {
    this.dialogRef.close();
    // Change -- Aman -- Start
    // this.router.navigate(['/login']);
    // Change -- Aman -- End
  }
}