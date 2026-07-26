import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';

@Component({
    selector: 'app-contact-popup',
    templateUrl: './contact-popup.component.html',
    styleUrls: ['./contact-popup.component.scss']
})
export class ContactPopupComponent {
    constructor(
        public dialogRef: MatDialogRef<ContactPopupComponent>,
        private router: Router
    ) { }

    onClose(): void {
        this.dialogRef.close();
    }

    goToContact(): void {
        this.dialogRef.close();
        this.router.navigate(['/home/contact_us']);
    }
}
