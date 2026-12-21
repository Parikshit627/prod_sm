import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-survey-preview',
  templateUrl: './survey-preview.component.html',
  styleUrls: ['./survey-preview.component.scss'],
})
export class SurveyPreviewComponent implements OnInit, OnChanges {
  @Input() companyGenId: any;
  @Input() insuranceClaimId: any;
  @Input() userName: any;
  @Input() claimNo: any;

  @ViewChild('confirmDialog') confirmDialog!: TemplateRef<any>;
  @ViewChild('successDialog') successDialog!: TemplateRef<any>;

  loading: boolean = false;
  isSyncing: boolean = false;
  previewData: any = {};
  oicData: any = {};
  isSending: boolean = false;
  dynamicInsurerName: string = 'Insurance Company';

  // Finalized Important Fields for Audit Preview
  comparisonConfigs = [
    // --- Identity ---
    { label: 'Claim Number', sKey: 'claimNo', oKey: 'claimNumber' },
    { label: 'Policy Number', sKey: 'policyNo', oKey: 'policyNumber' },
    { label: 'Insured Name', sKey: 'insuredName', oKey: 'insuredName' },
    { label: 'CPO Code', sKey: 'underwritingOfficeCode', oKey: 'cpoCode' },

    // --- Vehicle Details ---
    {
      label: 'Registration No',
      sKey: 'regNo',
      oKey: 'vehicleRegistrationNumber',
    },
    { label: 'Chassis No', sKey: 'chassisNo', oKey: 'vehicleChasisNumber' },
    { label: 'Engine No', sKey: 'motorNo', oKey: 'vehicleEngineNumber' },
    { label: 'Vehicle Model', sKey: 'model', oKey: 'vehicleModel' },
    { label: 'Vehicle Make', sKey: 'company', oKey: 'vehicleMake' },
    { label: 'Year of Mfg', sKey: 'mfgYear', oKey: 'vehicleYearOfManufacture' },
    { label: 'Cubic Capacity', sKey: 'cubicCap', oKey: 'vehicleCubicCapacity' },

    // --- Critical Timeline  ---
    { label: 'Date of Loss', sKey: 'dateOfloss', oKey: 'dateOfLoss' },
    {
      label: 'Date of Intimation',
      sKey: 'dateOfIntimation',
      oKey: 'dateOfIntimation',
    },
    { label: 'Policy Start', sKey: 'policyStartDate', oKey: 'policyStartDate' },
    { label: 'Policy End', sKey: 'policyEndDate', oKey: 'policyEndDate' },

    // --- Driver & Assessment ---
    { label: 'Driver Name', sKey: 'driverName', oKey: 'driverName' },
    { label: 'License No', sKey: 'dlNo', oKey: 'licenseNo' },
    { label: 'Workshop Name', sKey: 'workshop', oKey: 'nameOfWorkshop' },
    {
      label: 'Estimate Amount',
      sKey: 'estimateAmount',
      oKey: 'workshopEstimateAmount',
    },

    { label: 'Workshop GST No', sKey: 'gstNo', oKey: 'workshopGst' },

    // ---  Policy Features ---
    { label: 'Nil Depreciation', sKey: 'nilDep', oKey: 'nilDepreciationCover' },
    //{label: 'Third Party Involve',sKey: 'thirdPartyInvolved',oKey: 'thirdPartyInvolved',},
  ];

  constructor(
    private service: CommonService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.initFetch();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['claimNo'] && this.claimNo) {
      this.initFetch();
    }
  }

  initFetch() {
    this.companyGenId =
      this.companyGenId || localStorage.getItem('companyGenId');
    this.userName = this.userName || localStorage.getItem('userName');
    this.insuranceClaimId =
      this.insuranceClaimId || localStorage.getItem('insurenceGenId');

    if (this.claimNo && this.companyGenId) {
      this.fetchComparisonData();
    }
  }

  fetchComparisonData() {
    this.loading = true;
    const surveyParams = `${this.companyGenId}&insurenceGenId=${this.insuranceClaimId}&workedByUserId=${this.userName}`;

    this.service
      .getService(API_PATH.View_Survey_Wizard_save_Details, surveyParams)
      .subscribe({
        next: (res: any) => {
          if (res && res.data) {
            // Merge all form data into previewData
            this.previewData = {
              ...res.data.policyForm,
              ...res.data.vehicleForm,
              ...res.data.lossDetailsForm,
              ...res.data.driverParticularsForm,
              ...res.data.userSurveyorBasicDetails,
            };

            // --- Dynamic Heading Logic ---
            // Extract insurerName from userSurveyorBasicDetails or policyForm
            if (this.previewData.insurerName) {
              this.dynamicInsurerName = this.previewData.insurerName;
            } else if (res.data.policyForm?.insurer) {
              this.dynamicInsurerName = res.data.policyForm.insurer;
            }

            // Setup parameters for the second API call
            const insurerCompany =
              res.data.userSurveyorBasicDetails?.insurerAbbreviation || 'OIC';
            const oicParamsString = `claimNo=${this.claimNo}&accessBy=${this.userName}&companyGenId=${this.companyGenId}&company=${insurerCompany}`;

            // Second API call to fetch comparison data from the Insurer's system
            this.service
              .getService(API_PATH.View_OIC_Response, oicParamsString)
              .subscribe({
                next: (oicRes: any) => {
                  if (oicRes && oicRes.data) {
                    this.oicData = oicRes.data.claimDetails || {};
                  }
                  this.loading = false;
                },
                error: (err) => {
                  console.error('Error fetching OIC response:', err);
                  this.loading = false;
                },
              });
          }
        },
        error: (err) => {
          console.error('Error fetching Survey Details:', err);
          this.loading = false;
        },
      });
  }

  // --- NEW DIALOG LOGIC ---
  openConfirmPopup() {
    this.dialog.open(this.confirmDialog, {
      width: '400px',
      disableClose: true,
    });
  }

  onConfirmSync() {
    this.dialog.closeAll();
    this.isSyncing = true;

    // Prepare parameters based on your Postman screenshot and initFetch logic
    const insurerCompany = this.previewData?.insurerAbbreviation || 'OIC';
    const syncParams = `insurenceGenId=${this.insuranceClaimId}&accessBy=${this.userName}&companyGenId=${this.companyGenId}&company=${insurerCompany}`;

    // Using the POST endpoint from your image
    this.service
      .postService(API_PATH.Save_Oriental_Final_Submission + syncParams, {})
      .subscribe({
        next: (res: any) => {
          this.isSyncing = false;
          if (res && res.message === 'save final submission to oriental') {
            this.openSuccessPopup();
          } else {
            this.openConfirmationPopup(
              'success',
              'Sync completed with unexpected response.',
            );
            // setTimeout(() => {
            //   window.location.reload();
            // }, 2000);
          }
        },
        error: (err) => {
          this.isSyncing = false;
          this.snackBar.open(
            'Failed to sync data to OIC. Please try again.',
            'Close',
            { duration: 3000 },
          );
          console.error('Sync Error:', err);
        },
      });
  }

  openSuccessPopup() {
    this.dialog.open(this.successDialog, { width: '400px' });
  }

  getCompareStatus(config: any): boolean {
    let valLeft = this.previewData[config.sKey];
    let valRight = this.oicData[config.oKey];

    if (!valLeft || !valRight || valLeft === 'null' || valRight === 'null') {
      return valLeft === valRight || (!valLeft && !valRight);
    }

    const isDate = (str: any) =>
      !isNaN(Date.parse(str)) &&
      (String(str).includes('-') || String(str).includes('/'));

    if (isDate(valLeft) && isDate(valRight)) {
      const d1 = new Date(valLeft).setHours(0, 0, 0, 0);
      const d2 = new Date(valRight).setHours(0, 0, 0, 0);
      return d1 === d2;
    }

    return (
      String(valLeft).trim().toLowerCase() ===
      String(valRight).trim().toLowerCase()
    );
  }

  viewDocument() {
    const asset =
      localStorage.getItem('asset') ||
      this.previewData?.vehicleRegistrationNumber ||
      '';

    const refNo =
      localStorage.getItem('referenceNo') ||
      this.previewData?.claimNumber ||
      this.oicData?.claimNumber ||
      '';

    const currentHost = window.location.hostname;
    const reactBaseUrl =
      currentHost.includes('motosurvey.in') || currentHost.includes('surveymaster.in')
        ? window.location.origin
        : `http://${currentHost}:3000`;
    const url = `${reactBaseUrl}/misc/photowizardView?assetNumber=${asset}&companyGenId=${encodeURIComponent(this.companyGenId)}&referenceNo=${encodeURIComponent(refNo)}&insuranceGenId=${this.insuranceClaimId}&applicationType=motor`;

    window.open(url, '_blank');
  }

  asString(val: any) {
    return String(val);
  }

  openConfirmationPopup(action: string, message: string): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        action: action,
        message: message,
      },
      panelClass: 'custom-dialog-container',
    });
  }
}
