import { Component, Input } from '@angular/core'; // Ensure Input is imported
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ContactPopupComponent } from '../contact-popup/contact-popup.component';
import { ContactDialogComponent } from '../contact-dialog/contact-dialog.component';
@Component({
  selector: 'app-pricing-section',
  templateUrl: './pricing-section.component.html',
  styleUrls: ['./pricing-section.component.scss']
})
export class PricingSectionComponent {
  // This @Input decorator allows parent components to bind to [isDark]
  @Input() isDark: boolean = false; 

  constructor(
    private router: Router,
    private dialog: MatDialog
  ) {}

  navigateToContact(): void {
    this.router.navigate(['/home/contact_us']);
  }

  openContactPopup(event: Event): void {
    event.preventDefault();
    this.dialog.open(ContactPopupComponent, {
      width: '450px',
      panelClass: 'contact-dialog-panel'
    });
  }

  openContactsPopup(): void {
  this.dialog.open(ContactDialogComponent, {
    width: '700px',
    maxWidth: '95vw',
    panelClass: 'contact-dialog-panel'
  });
}
}