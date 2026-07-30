import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';


@Component({
  selector: 'app-contact',
  templateUrl: './contact-landing.component.html',
  styleUrls: ['./contact-landing.component.scss'],
})
export class ContactLandingComponent implements OnInit {

  contactForm!: FormGroup;
  loading = false;
  

  constructor(
    private fb: FormBuilder,
    private service: CommonService,   // 👈 tumhara existing service
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.contactForm = this.fb.group({
      userEmail: ['', [Validators.required, Validators.email]],
      userPhone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      subject: ['', Validators.required],
      description: ['', Validators.required]
    });
  }

  onSubmit() {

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

    console.log("Payload:", payload);

    this.loading = true;

    // 🔥 API CALL (Tumhare format me)
    this.service.postService(API_PATH.Contact_Us_API, payload)
      .subscribe({
        next: (res: any) => {
          this.loading = false;

        this.openConfirmationPopup('success', 'Contact Us Request Submitted Successfully!');
this.contactForm.reset({
  userEmail: '',
  userPhone: '',
  subject: '',
  description: ''
});

this.contactForm.markAsPristine();
this.contactForm.markAsUntouched();

Object.keys(this.contactForm.controls).forEach(key => {
  this.contactForm.get(key)?.setErrors(null);
});
        },
        error: (err) => {
          this.loading = false;

          this.snackBar.open('Something went wrong ❌', 'Close', {
            duration: 3000
          });
        }
      });
  }
    openConfirmationPopup(action: string, message: string): void {
      this.dialog.open(ConfirmDialogComponent, {
        data: {
          action: action,
          message: message,
        },
        panelClass: 'custom-dialog-container'
      });
    }

    goBack(): void {
  this.router.navigate(['']);
}
}
