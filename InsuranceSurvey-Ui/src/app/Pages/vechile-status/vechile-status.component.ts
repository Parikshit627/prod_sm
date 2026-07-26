import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';

@Component({
  selector: 'app-vechile-status',
  templateUrl: './vechile-status.component.html',
  styleUrls: ['./vechile-status.component.scss']
})
export class VechileStatusComponent {
  vehicleNumber: string = '';
  referenceNumber: string = '';
  showResults: boolean = false;
  showNoResults: boolean = false;
  status: string = '';
  vechileDetails: any;
  insuranceDetails: any;
  // Change -- Aman -- Start
  currentStatus: any;
  docSubmitted: boolean = false;
  // Change -- Aman -- End

  apiConstant = API_PATH;

  constructor(private fb: FormBuilder, private service: CommonService, private router: Router) { }

  searchStatus() {
    const request = `${this.vehicleNumber}&refId=${this.referenceNumber}`;
    if (this.vehicleNumber || this.referenceNumber) {
      this.service.getService(this.apiConstant.Application_Status, request)
        .subscribe(
          (response: any) => {
            if (response && response.data) {
              this.vechileDetails = response.data.vehicleDetails;
              this.insuranceDetails = response.data.details;

              // Change -- Aman -- Start
              this.currentStatus = response.data.details?.currentStatus || '';
              this.docSubmitted = response.data.details?.docSubmitted || false;
              // Set status based on currentStatus
              // this.updateStatus(this.currentStatus);
              this.status= response.data.details?.status || '';
              // Change -- Aman -- End

              this.showResults = true;
              this.showNoResults = false;
            } else {
              this.showResults = false;
              this.showNoResults = true;
              this.status = ''; // Reset status on no results
            }
          },
          (error: any) => {
            console.error('API Error:', error);
            this.showResults = false;
            this.showNoResults = true;
            this.status = ''; // Reset status on error
          }
        );
    } else {
      this.showResults = false;
      this.showNoResults = true;
      this.status = ''; // Reset status if no input provided
    }
  }

  // Change -- Aman -- Start
  private updateStatus(currentStatus: any) {
    const status = String(currentStatus).trim();

    if (['1', '2', '3', '4'].includes(status)) {
      this.status = this.docSubmitted
        ? 'Media Uploaded - Under Review'
        : 'Link generated :- Media upload pending';
    } else if (['5', '6', '7', '8', '12'].includes(status)) {
      this.status = 'Media Uploaded - Under Review';
    } else if (status === '25') {
      this.status = 'Document Pending';
    } else if (status === '26') {
      this.status = 'Report Submitted to Insurance Company';
    } else if (['11', '8'].includes(status)) {
      this.status = 'Awaiting Repair Invoice';
    } else if (status === 'rejected') {
      this.status = 'Rejected';
    } else {
      this.status = 'Unknown Status';
      console.warn(`Unknown currentStatus: ${status}`);
    }
  }
  // Change -- Aman -- End

  // Format date method
  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? dateString : date.toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
      });
    } catch {
      return dateString;
    }
  }

  // Navigation method
  goBack(): void {
    this.router.navigate(['/login']);
  }

  // Vehicle details list
  getVehicleDetailItems() {
    if (!this.vechileDetails) return [];
    return [
      { icon: 'fas fa-car', label: 'Vehicle Number', value: this.vechileDetails.regNo },
      { icon: 'fas fa-user', label: 'Owner Name', value: this.vechileDetails.regOwner },
      { icon: 'fas fa-car-alt', label: 'Vehicle Type', value: this.vechileDetails.vehicleType },
      { icon: 'fas fa-car-side', label: 'Model', value: this.vechileDetails.model },
      { icon: 'fas fa-industry', label: 'Make Variant', value: this.vechileDetails.makeVariant },
      { icon: 'fas fa-palette', label: 'Colour', value: this.vechileDetails.colour },
      { icon: 'fas fa-car-crash', label: 'Body Type', value: this.vechileDetails.bodyType },
      { icon: 'fas fa-gas-pump', label: 'Fuel', value: this.vechileDetails.fuel },
      { icon: 'fas fa-barcode', label: 'Chassis Number', value: this.vechileDetails.chassisNo },
      { icon: 'fas fa-cogs', label: 'Engine Number', value: this.vechileDetails.motorNo },
      { icon: 'fas fa-chair', label: 'Seating Capacity', value: this.vechileDetails.seatingCapacity },
      { icon: 'fas fa-map-marker-alt', label: 'Area of Operation', value: this.vechileDetails.areaOfOperation },
      { icon: 'fas fa-calendar-check', label: 'PUCC Valid Upto', value: this.formatDate(this.vechileDetails.pucc) },
      { icon: 'fas fa-tachometer-alt', label: 'Odometer', value: this.vechileDetails.odometer },
      { icon: 'fas fa-calendar-alt', label: 'Fitness Upto', value: this.formatDate(this.vechileDetails.fitnessUpto) },
      { icon: 'fas fa-calendar-alt', label: 'Tax Upto', value: this.formatDate(this.vechileDetails.taxUpto) },
      { icon: 'fas fa-weight', label: 'Unladen Weight', value: this.vechileDetails.unladenWt },
      { icon: 'fas fa-truck-loading', label: 'Laden Weight', value: this.vechileDetails.ladenWt },
      { icon: 'fas fa-id-badge', label: 'Permit Validity', value: this.formatDate(this.vechileDetails.permitValidity) },
      { icon: 'fas fa-shield-alt', label: 'Permit Authorization', value: this.formatDate(this.vechileDetails.permitAuthorization) },
      { icon: 'fas fa-expand', label: 'Cubic Capacity', value: this.vechileDetails.cubicCap },
      { icon: 'fas fa-car-crash', label: 'Pre Accident Condition', value: this.vechileDetails.preAccident },
      { icon: 'fas fa-comment', label: 'Remark', value: this.vechileDetails.remark }
    ];
  }

  // Insurance details list
  getInsuranceDetailItems() {
    if (!this.insuranceDetails) return [];
    return [
      { icon: 'fas fa-file-invoice', label: 'Reference Number', value: this.insuranceDetails.referenceNo },
      { icon: 'fas fa-search', label: 'Survey Type', value: this.insuranceDetails.surveyType },
      { icon: 'fas fa-calendar-day', label: 'Date of Intimation', value: this.formatDate(this.insuranceDetails.dateOfIntimation) },
      { icon: 'fas fa-calendar-times', label: 'Date of Loss', value: this.formatDate(this.insuranceDetails.dateOfloss) },
      { icon: 'fas fa-id-card', label: 'Aadhar Number', value: this.insuranceDetails.addharNo },
      { icon: 'fas fa-receipt', label: 'GST Number', value: this.insuranceDetails.gstNo },
      { icon: 'fas fa-money-bill-wave', label: 'Estimate Amount', value: this.insuranceDetails.estimateAmount },
      { icon: 'fas fa-coins', label: 'Provision Amount', value: this.insuranceDetails.provisionAmount },
      { icon: 'fas fa-file-contract', label: 'Claim Number', value: this.insuranceDetails.claimNo },
      { icon: 'fas fa-file-signature', label: 'Policy Number', value: this.insuranceDetails.policyNo },
      { icon: 'fas fa-calendar-check', label: 'Policy Start Date', value: this.formatDate(this.insuranceDetails.policyStartDate) },
      { icon: 'fas fa-user-tie', label: 'Insured Name', value: this.insuranceDetails.insuredName },
      { icon: 'fas fa-map-marker-alt', label: 'Insured Address', value: this.insuranceDetails.insuredAddress },
      { icon: 'fas fa-phone', label: 'Insured Mobile', value: this.insuranceDetails.insuredMobile },
      { icon: 'fas fa-envelope', label: 'Insured Email', value: this.insuranceDetails.insuredEmail },
      { icon: 'fas fa-building', label: 'Insurance Company', value: this.insuranceDetails.insurerName },
      { icon: 'fas fa-user-hard-hat', label: 'Surveyor', value: this.insuranceDetails.surveyor },
      { icon: 'fas fa-user-shield', label: 'Officer', value: this.insuranceDetails.officer },
      { icon: 'fas fa-code-branch', label: 'Branch', value: this.insuranceDetails.branch }
    ];
  }
}