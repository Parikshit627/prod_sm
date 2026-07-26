import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatSelectChange } from '@angular/material/select';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { AddVechileComponent } from '../add-vechile/add-vechile/add-vechile.component';
import { MatDialog } from '@angular/material/dialog';
import { API_PATH } from 'src/environment/api-constant';
@Component({
  selector: 'app-setting',
  templateUrl: './setting.component.html',
  styleUrls: ['./setting.component.scss']
})
export class SettingComponent {

  constructor(private router: Router,private dialog: MatDialog, private service: CommonService) { }

  // Change -- Aman -- Start - 28-08-25
  roleId: any;
  creditHistory: any[] = [];
  totalAssigned = 0;
  companyGenId: any;
  totalUsed = 0;
  availableCredits: number = 0;
  apiConstant = API_PATH; 
  
  ngOnInit(): void {
    this.roleId = (localStorage.getItem('roleId') || '').split(',').map(id => id.trim());
    localStorage.removeItem('selectedVehicleType');
     const userName = localStorage.getItem('userName')|| '';;
    
    this.companyGenId = localStorage.getItem('companyGenId');
    this.getCreditData(this.companyGenId); 
  }
  // Change -- Aman -- End - 28-08-25
  
  onLinkClick(link: string): void {
    this.router.navigate(['/Master_Data'], { queryParams: { selected: link } });
  }

  onAccountClick(link: string): void {
    this.router.navigate(['/update_profile'], { queryParams: { selected: link } });
  }
  onLetterLayoutClick(link: string): void {
    this.router.navigate(['/Letter_Layout'], { queryParams: { selected: link } });
  }
 onPrivateVechile() {
  // ✅ Store in local storage
  localStorage.setItem('selectedVehicleType', 'Private Car');

  // ✅ Navigate to route
  this.router.navigate(['private_car']);
}
onCommercialvechile() {
  // ✅ Store in local storage
  localStorage.setItem('selectedVehicleType', 'Commercial');

  // ✅ Navigate to route
  this.router.navigate(['commercial_vechile']);
}
onTwoWheelerVechile() {
  localStorage.setItem('selectedVehicleType', 'Two-Wheeler');
  this.router.navigate(['two_wheeler']);
}
openAddVehicleDialog() {
    this.dialog.open(AddVechileComponent, {
     width: '820px',
  maxHeight: '90vh',
  disableClose: true   });
  }

  viewCreditHistory() {
  this.router.navigate(['/credit-history']);
}

viewUsedCredits() {
  this.router.navigate(['/used-credits']);
}

viewAvailableCredits() {
  this.router.navigate(['/available-credits']);
}

goToRecharge() {
  this.router.navigate(['/recharge']);
}
getCreditData(userName: string) {

  this.service
    .getService(this.apiConstant.Get_Credit_History + userName)
    .subscribe({

      next: (res: any) => {

        this.creditHistory = res.data || [];

        // ✅ Latest Record
        const latestCredit = this.creditHistory[0];

        // Current Assigned
        // this.totalAssigned =
        //   latestCredit?.assignedCredit || 0;

        // Current Used
        this.totalUsed =this.creditHistory.reduce(
  (total, item) => total + (item.usedCredit || 0),
  0
);
        // Current Available
        this.availableCredits =
          this.creditHistory.reduce(
    (total, item) =>
      total +
      (item.assignedCredit || 0) -
      (item.usedCredit || 0),
    0
  );

        console.log('Credit Data:', this.creditHistory);

      },

      error: (err) => {
        console.error('API Error:', err);
      }

    });

}
}


