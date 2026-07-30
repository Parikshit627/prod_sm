import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { MatDialogRef } from '@angular/material/dialog';

import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';

import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-contact-dialog',
  templateUrl: './contact-dialog.component.html',
  styleUrls: ['./contact-dialog.component.scss']
})
export class ContactDialogComponent implements OnInit {

  contactForm!: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private service: CommonService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private dialogRef: MatDialogRef<ContactDialogComponent>
  ) {}

  ngOnInit(): void {

    this.contactForm = this.fb.group({
      userEmail: ['', [Validators.required, Validators.email]],
      userPhone: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]{10}$')
        ]
      ],
      subject: ['', Validators.required],
      description: ['', Validators.required]
    });

  }

  onSubmit(): void {

    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    const payload = {
      userEmail: this.contactForm.value.userEmail,
      userPhone: this.contactForm.value.userPhone,
      subject: this.contactForm.value.subject,
      description: this.contactForm.value.description
    };

    this.loading = true;

    this.service
      .postService(API_PATH.Contact_Us_API, payload)
      .subscribe({
        next: (res: any) => {

          this.loading = false;

          this.openConfirmationPopup(
            'success',
            'Contact Us Request Submitted Successfully!'
          );

          this.contactForm.reset();

          this.dialogRef.close();
        },

        error: (err) => {

          this.loading = false;

          this.snackBar.open(
            'Something went wrong ❌',
            'Close',
            {
              duration: 3000
            }
          );
        }
      });
  }

  openConfirmationPopup(
    action: string,
    message: string
  ): void {

    this.dialog.open(
      ConfirmDialogComponent,
      {
        data: {
          action,
          message
        },
        panelClass: 'custom-dialog-container'
      }
    );
  }

  closeDialog(): void {
    this.dialogRef.close();
  }
}