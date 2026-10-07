import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { map, Observable, startWith } from 'rxjs';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { APP_CONSTANTS } from 'src/app/Constants/app-constant';

@Component({
  selector: 'app-basic-details-view',
  templateUrl: './basic-details-view.component.html',
  styleUrls: ['./basic-details-view.component.scss']
})
export class BasicDetailsViewComponent implements OnInit {
  rowId: any;
  apiConstant = API_PATH;
  appConstant = APP_CONSTANTS;
  services: string[] = [];
  claimDetails: any = {};
  companyGenId: any;
  isEditMode = false;
  oldReferenceNo: string = '';
  updateInsuranceForm!: FormGroup;
  filteredOffices: any[] = [];
  allOffices: any[] = []; // Store all deputing offices for filtering
  officeSearchControl = new FormControl(''); // Search control for deputing office
  filteredInsurers: any[] = [];
  filteredUnderwritingOffices: any[] = [];
  allUnderwritingOffices: any[] = []; // Store all underwriting offices for filtering
  underwritingOfficeSearchControl = new FormControl(''); // Search control for underwriting office
  branchIdList: any[] = [];
  surveyorList: any[] = [];
  assistantList: any[] = [];
  showLinkPopup: boolean = false;
  generatedSurveyLink: string = '';
  isLinkCopy = false;
  isLoadingOffices: boolean = false;
  insureName: any;
  isLoadingUnderwritingOffices: boolean = false;
  formattedAddress: any;
  // Change -- Aman -- Start
  roleId: any;
  // Change -- Aman -- End
  filteredWorkshops: any[] = [];
  private hasFetchedWorkshops: boolean = false;


  constructor(
    private router: Router,
    private service: CommonService,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private dialog: MatDialog
  ) { }

  fetchInspectionDocumentsFromFinalAPI(
    companyGenId: any,
    insuranceGenId: any,
    vehicleNumber: any
  ) {
    const url =
      `${this.apiConstant.finalDocumentView}` +
      `?companyGenId=${companyGenId}` +
      `&insurenceGenId=${insuranceGenId}` +
      `&vehicleNumber=${vehicleNumber}` +
      `&requestFor=documents`;

    this.service.getService(url).subscribe({
      next: (res: any) => {
        console.log("📂 Final Documents API Response:", res);

        const files = res?.data || [];

        // 🔥 STORE IN LOCALSTORAGE (TO USE IN OTHER PAGE)
        localStorage.setItem("inspectionDocs", JSON.stringify(files));

        console.log("✅ Documents saved to localStorage");
      },
      error: (err) => {
        console.error("❌ Error fetching final documents:", err);
      }
    });
  }

  ngOnInit(): void {
    this.rowId = this.route.snapshot.paramMap.get('id');
    console.log('Row ID:', this.rowId);

    this.companyGenId = localStorage.getItem('companyGenId');

    // Change -- Aman -- Start -- 08-09-2025
    localStorage.setItem('imagesView', String(false));
    localStorage.setItem('docView', String(false));
    localStorage.setItem('selectedTabIndex', '0');
    localStorage.setItem('showMediaSection', JSON.stringify(true));

    this.services = localStorage.getItem('service')?.split(',') || [];
    console.log("services", this.services);
    // Change -- Aman -- End -- 08-09-2025

    // Change -- Aman -- Start
    this.roleId = (localStorage.getItem('roleId') || '').split(',').map(id => id.trim());
    // Change -- Aman -- End



    if (!this.rowId || !this.companyGenId) {
      console.error('Missing rowId or companyGenId');
      return;
    }

    this.buildForm();


    // Initialize search controls
    this.officeSearchControl.valueChanges
      .pipe(
        startWith(''),
        map(value => this._filterOffices(value || ''))
      )
      .subscribe(filtered => {
        this.filteredOffices = filtered;
      });

    this.underwritingOfficeSearchControl.valueChanges
      .pipe(
        startWith(''),
        map(value => this._filterUnderwritingOffices(value || ''))
      )
      .subscribe(filtered => {
        this.filteredUnderwritingOffices = filtered;
      });

    // Fetch claim details and patch form values
    const request = `${this.rowId}&companyRegGenId=${this.companyGenId}`;
    this.service.getService(this.apiConstant.Get_Basic_Details, request).subscribe(
      (res: any) => {
        if (res && res.data) {
          localStorage.setItem('surveyType', res.data.surveyType);
          this.claimDetails = { ...res.data };
          console.log('Claim Details:', this.claimDetails);
          this.oldReferenceNo = this.claimDetails.referenceNo;

          // ================= PROXIMITY CHECK =================

          const dateOfLoss = this.claimDetails.dateOfloss;
          const policyStartDate = this.claimDetails.policyStartDate;
          const policyEndDate = this.claimDetails.policyEndDate;

          let isCloseProximity = false;

          if (dateOfLoss && policyStartDate && policyEndDate) {

            const dol = new Date(dateOfLoss);
            const start = new Date(policyStartDate);
            const end = new Date(policyEndDate);

            dol.setHours(0, 0, 0, 0);
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);

            const diffStart =
              Math.abs(dol.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);

            const diffEnd =
              Math.abs(end.getTime() - dol.getTime()) / (1000 * 60 * 60 * 24);

            if (diffStart <= 5 || diffEnd <= 5) {
              isCloseProximity = true;
            }
          }

 
// ================= DELAY INTIMATION CHECK =================

const dateOfIntimation = this.claimDetails.dateOfIntimation;

let isDelayIntimation = false;

if (dateOfLoss && dateOfIntimation) {

  const dol = new Date(dateOfLoss);
  const intimation = new Date(dateOfIntimation);

  dol.setHours(0, 0, 0, 0);
  intimation.setHours(0, 0, 0, 0);

  const diffDays =
    (intimation.getTime() - dol.getTime()) /
    (1000 * 60 * 60 * 24);

  console.log('Date Of Loss:', dol);
  console.log('Date Of Intimation:', intimation);
  console.log('Delay Days:', diffDays);

  isDelayIntimation = diffDays > 7;
}


// ================= WARNING POPUPS =================

// BOTH CONDITIONS TRUE
if (isCloseProximity && isDelayIntimation) {

  const proximityDialogRef = this.dialog.open(
    ConfirmDialogComponent,
    {
      data: {
        action: 'warning',
        message:
          'Proximity Alert: The Date of Loss is near the Policy Start/End Date.'
      },
      panelClass: 'custom-dialog-container'
    }
  );

  proximityDialogRef.afterClosed().subscribe(() => {

    this.dialog.open(
      ConfirmDialogComponent,
      {
        data: {
          action: 'warning',
          message:
            'Delay Intimation Alert: The Date of Intimation is more than 7 days after the Date of Loss.'
        },
        panelClass: 'custom-dialog-container'
      }
    );

  });

}


// ONLY PROXIMITY TRUE
else if (isCloseProximity) {

  this.dialog.open(
    ConfirmDialogComponent,
    {
      data: {
        action: 'warning',
        message:
          'Proximity Alert: The Date of Loss is near the Policy Start/End Date.'
      },
      panelClass: 'custom-dialog-container'
    }
  );

}


// ONLY DELAY TRUE
else if (isDelayIntimation) {

  this.dialog.open(
    ConfirmDialogComponent,
    {
      data: {
        action: 'warning',
        message:
          'Delay Intimation Alert: The Date of Intimation is more than 7 days after the Date of Loss.'
      },
      panelClass: 'custom-dialog-container'
    }
  );

}
          this.updateInsuranceForm.patchValue({
            referenceNo: this.claimDetails.referenceNo || '',
            policyNo: this.claimDetails.policyNo || '',
            asset: this.claimDetails.asset || '',
            claimNo: this.claimDetails.claimNo || '',
            dateOfIntimation: this.claimDetails.dateOfIntimation || '',
            dateOfloss: this.claimDetails.dateOfloss || '',
            // addharNo: this.maskAadhaar(this.claimDetails.addharNo),
            addharNo: this.claimDetails.addharNo,
            accountNo: this.claimDetails.accountNo,
            gstNo: this.claimDetails.gstNo || '',
            // panNo: this.maskPan(this.claimDetails.panNo),
            panNo: this.claimDetails.panNo,
            address: this.claimDetails.address || '',
            department: this.claimDetails.department || '',
            insurerAbbreviation: this.claimDetails.insurerAbbreviation || '',
            insurerName: this.claimDetails.insurerName || '',
            insuredName: this.claimDetails.insuredName || '',
            insuredEmail: this.claimDetails.insuredEmail || '',
            insuredMobile: this.claimDetails.insuredMobile || '',
            bankName: this.claimDetails.bankName || '',
            branch: this.claimDetails.branch || '',
            ifscCode: this.claimDetails.ifscCode || '',
            underwritingOfficeName: this.claimDetails.underwritingOfficeName || '',
            underwritingOfficeCode: this.claimDetails.underwritingOfficeCode || '',
            underwritingOfficeAddress: this.claimDetails.underwritingOfficeAddress || '',
            estimateAmount: this.claimDetails.estimateAmount || '',
            provisionAmount: this.claimDetails.provisionAmount || '',
            surveyor: this.claimDetails.surveyor || '',
            surveyType: this.claimDetails.surveyType || '',
            surveyLocationAddress: this.claimDetails.surveyLocationAddress || '',
            deputingOfficeName: this.claimDetails.deputingOfficeName || '',
            deputingOfficeCode: this.claimDetails.deputingOfficeCode || '',
            deputingOfficeAddress: this.claimDetails.deputingOfficeAddress || '',
            policyStartDate: this.claimDetails.policyStartDate || '',
            policyEndDate: this.claimDetails.policyEndDate || '',
            insuredAddress: this.claimDetails.insuredAddress || '',
            assesment: this.claimDetails.assesment || '',
            surveyLocationEmail: this.claimDetails.surveyLocationEmail || '',
            surveyLocationName: this.claimDetails.surveyLocationName || '',
            surveyLocationMobile: this.claimDetails.surveyLocationMobile || '',
            // accountNo: this.maskAccount(this.claimDetails.accountNo),
            officer: this.claimDetails.officer || '',
            surveyorEmail: this.claimDetails.surveyorEmail || '',
            timeOfloss: this.claimDetails.timeOfloss || '',
            // Change -- Aman -- Start
            selfSurvey: this.claimDetails.selfSurvey || false,
            assistantEmail: this.claimDetails.assistantEmail || '',
            branchId: this.claimDetails.branchId || '',
            surveyorAppointedDate: this.claimDetails.surveyorAppointedDate || '',
            surveyLocationGST: this.claimDetails.surveyLocationGST || '',
            natureOfLoss: this.claimDetails.natureOfLoss || '',
            expectedDateOfCompletionOfRepair: this.claimDetails.expectedDateOfCompletionOfRepair || '',
          });
          this.updateInsuranceForm.get('surveyType')?.disable();
          this.updateInsuranceForm.get('selfSurvey')?.disable();
          // Change -- Aman -- End

          const insuranceGenId = this.claimDetails.insuranceClaimId;
          const vehicleNumber = this.claimDetails.asset;
          const companyGenId = this.companyGenId;

          console.log("✅ insuranceGenId:", insuranceGenId);
          console.log("✅ vehicleNumber:", vehicleNumber);

          // this.fetchInspectionDocumentsFromFinalAPI(
          //   companyGenId,
          //   insuranceGenId,
          //   vehicleNumber
          // );


          // (your existing patchValue code continues...)

          // Fetch office data if insurerAbbreviation exists
          if (this.claimDetails.insurerAbbreviation) {
            this.fetchOfficeCodeData(this.claimDetails.insurerAbbreviation);
            this.fetchUnderwritingOfficeCodeData(this.claimDetails.insurerAbbreviation);
          }
        } else {
          console.warn('No data received from API.');
        }
      },
      (error) => {
        console.error('Error fetching claim details:', error);
      }
    );

    this.getBranchList(this.companyGenId);
  }

  private _filterOffices(value: string): any[] {
    const filterValue = value.toLowerCase();
    return this.allOffices.filter(office =>
      office.office_code.toLowerCase().includes(filterValue) ||
      office.office_name.toLowerCase().includes(filterValue)
    );
  }

  private _filterUnderwritingOffices(value: string): any[] {
    const filterValue = value.toLowerCase();
    return this.allUnderwritingOffices.filter(office =>
      office.office_code.toLowerCase().includes(filterValue) ||
      office.office_name.toLowerCase().includes(filterValue)
    );
  }

  buildForm(): void {
    this.updateInsuranceForm = this.fb.group({
      referenceNo: [''],
      policyNo: [''],
      asset: [''],
      claimNo: [''],
      dateOfIntimation: [''],
      dateOfloss: [''],
      addharNo: [''],
      gstNo: [''],
      panNo: [''],
      address: [''],
      department: [''],
      insurerAbbreviation: [''],
      insurerName: [''],
      insuredName: [''],
      insuredEmail: [''],
      insuredMobile: [''],
      bankName: [''],
      bankBranch: [''],
      branch: [''],
      ifscCode: [''],
      underwritingOfficeName: [''],
      underwritingOfficeCode: [''],
      underwritingOfficeAddress: [''],
      estimateAmount: [''],
      provisionAmount: [''],
      surveyor: [''],
      // Change -- Aman -- Start
      surveyType: ['', { disabled: !this.isEditMode }],
      branchId: [''],
      // Change -- Aman -- End
      surveyLocationAddress: [''],
      deputingOfficeName: [''],
      deputingOfficeCode: [''],
      deputingOfficeAddress: [''],
      policyStartDate: [''],
      policyEndDate: [''],
      insuredAddress: [''],
      assesment: [''],
      surveyLocationEmail: [''],
      surveyLocationName: [''],
      surveyLocationMobile: [''],
      accountNo: [''],
      officer: [''],
      surveyorEmail: [''],
      timeOfloss: [''],
      // Change -- Aman -- Start
      selfSurvey: [false, { disabled: !this.isEditMode }],
      assistantEmail: [''],
      // Change -- Aman -- End
      surveyorAppointedDate: [''],
      surveyLocationGST: [''],
      natureOfLoss: [''],
      expectedDateOfCompletionOfRepair: [''],
    });
  }

  toggleEdit(): void {
    this.isEditMode = !this.isEditMode;
    if (!this.isEditMode) {
      this.saveClaimDetails();
    }
    if (this.isEditMode) {
      this.updateInsuranceForm.get('surveyType')?.enable();
      this.updateInsuranceForm.get('selfSurvey')?.enable();
    } else {
      this.updateInsuranceForm.get('surveyType')?.disable();
      this.updateInsuranceForm.get('selfSurvey')?.disable();
    }
  }

  openConfirmationPopup(action: string, message: string): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        action: action,
        message: message
      },
      panelClass: 'custom-dialog-container'
    });
  }

  saveClaimDetails(): void {
    if (this.updateInsuranceForm.valid) {

      const dateFields = [
  'dateOfIntimation',
  'dateOfloss',
  'policyStartDate',
  'policyEndDate'
];

      dateFields.forEach(field => {
        const rawValue = this.updateInsuranceForm.get(field)?.value;
        if (rawValue && rawValue.includes('/')) {
          // Convert dd/MM/yyyy → yyyy-MM-dd
          const formattedDate = convertDdMmYyyyToYyyyMmDd(rawValue);
          this.updateInsuranceForm.patchValue({ [field]: formattedDate });
        }
      });

      // ================= PROXIMITY CHECK =================

      let isCloseProximity = false;

      const dateOfLoss = this.updateInsuranceForm.get('dateOfloss')?.value;
      const policyStartDate = this.updateInsuranceForm.get('policyStartDate')?.value;
      const policyEndDate = this.updateInsuranceForm.get('policyEndDate')?.value;

      if (dateOfLoss && policyStartDate && policyEndDate) {

        const dol = new Date(dateOfLoss);
        const start = new Date(policyStartDate);
        const end = new Date(policyEndDate);

        dol.setHours(0, 0, 0, 0);
        start.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);

        const diffStart =
          Math.abs(dol.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);

        const diffEnd =
          Math.abs(end.getTime() - dol.getTime()) / (1000 * 60 * 60 * 24);

        if (diffStart <= 5 || diffEnd <= 5) {
          isCloseProximity = true;
        }
      }
      const updateRequest = {
        ...this.updateInsuranceForm.value,
        companyRegGenId: this.companyGenId,
       oldReferenceNo: this.oldReferenceNo,
  referenceNo: this.updateInsuranceForm.get('referenceNo')?.value
      };
      console.log('Form Values:', this.updateInsuranceForm.value);
      console.log('Update Request:', updateRequest);

      const proceedSave = () => {

        this.service.postService(this.apiConstant.Update_Basic_Details, updateRequest).subscribe(
  (response: any) => {

    console.log('Update Response:', response);

    // ================= BACKEND ERROR RESPONSE =================
    if (response?.httpStatus !== 'OK') {

      this.openConfirmationPopup(
        'error',
        response?.message || 'Something went wrong while updating data.'
      );

      return;
    }

    // ================= SUCCESS =================

    console.log('Update Success:', response);

    this.claimDetails = {
      ...this.claimDetails,
      ...this.updateInsuranceForm.value
    };

    // New reference becomes old reference for next update
    this.oldReferenceNo = this.claimDetails.referenceNo;

    this.openConfirmationPopup(
      'success',
      response?.message || 'Data saved successfully.'
    );
  },

          (error) => {

            console.error('Update Error:', error);

            this.openConfirmationPopup(
              'error',
              'Something went wrong with the API call.'
            );
          }
        );
      };

      // ================= WARNING POPUP =================

      if (isCloseProximity) {

        const dialogRef = this.dialog.open(ConfirmDialogComponent, {
          data: {
            action: 'warning',
            message:
              'Proximity Alert: The Date of Loss is near the Policy Start/End Date. Do you want to continue?'
          },
          panelClass: 'custom-dialog-container'
        });

        dialogRef.afterClosed().subscribe(() => {
          proceedSave();
        });

      } else {

        proceedSave();
      }
    } else {
      console.warn('Form is invalid');
      this.openConfirmationPopup('warning', 'Please fill all required fields correctly.');
    }
  }

  moveWizard(): void {
    localStorage.setItem('insurenceGenId', this.rowId);
    localStorage.setItem('referenceNo', this.claimDetails.referenceNo);
    this.router.navigate(['/Survey_Wizard']);
  }

  movePhotoWizard(): void {
    localStorage.setItem('insurenceGenId', this.rowId);
    localStorage.setItem('referenceNo', this.claimDetails.referenceNo);
    this.router.navigate(['/Photo_Wizard']);
  }

  /*  getBranchList(companyGenId: String): void {
     const request = `${companyGenId}&branchName=${''}`;
     this.service.getService(this.apiConstant.Get_Branch_Details, request).subscribe(
       (response: any) => {
         if (response.httpStatus === 'OK') {
           this.branchIdList = response.data
             .map((item: { branchGenId: any; branchName: any }) => ({
               branchGenId: item.branchGenId,
               branchName: item.branchName
             }));
           console.log('Branch List:', this.branchIdList);
         } if (response.httpStatus === 'NO_CONTENT') {
           this.openConfirmationPopup('warning', 'No Branch Register for this company, Please register a branch.');
           console.log('no branch data found');
         }
       },
       (error) => {
         this.openConfirmationPopup('error', 'Issue in branch API.');
       }
     );
   } */
  getBranchList(companyGenId: String): void {
    const request = `${companyGenId}&branchName=${''}`;
    this.service.getService(this.apiConstant.Get_Branch_Details, request).subscribe(
      (response: any) => {
        if (response.httpStatus === 'OK') {
          this.branchIdList = response.data
            .map((item: { branchGenId: any; branchName: any }) => ({
              branchGenId: item.branchGenId,
              branchName: item.branchName
            }));
          console.log('Branch List:', this.branchIdList);
        }
        if (response.httpStatus === 'NO_CONTENT') {
          // NEW FIX: Skip the empty branch warning ONLY for Individual Surveyors
          if ((this.roleId && this.roleId.includes('010'))) {
            console.log('Individual Surveyor has no branch, skipping warning.');
          } else {
            this.openConfirmationPopup('warning', 'No Branch Register for this company, Please register a branch.');
          }
          console.log('no branch data found');
        }
      },
      (error) => {
        // Skip the error popup ONLY for Individual Surveyors
        if ((this.roleId && this.roleId.includes('010'))) {
          console.log('Individual Surveyor branch API error bypassed.');
        } else {
          this.openConfirmationPopup('error', 'Issue in branch API.');
        }
      }
    );
  }

  onBranchChange(event: any): void {
    const selectedBranch = event.value;
    console.log("selectedBranch", selectedBranch);

    if (selectedBranch) {
      this.updateInsuranceForm.get('branch')?.setValue(selectedBranch.branchName);
      this.updateInsuranceForm.get('branchId')?.setValue(selectedBranch.branchGenId);
      console.log('Selected Branch:', this.updateInsuranceForm.get('branch')?.value);
      // Change -- Aman -- Start
      this.getUserList(selectedBranch.branchGenId, this.companyGenId, 'Surveyor');
      this.updateInsuranceForm.get('surveyorEmail')?.setValue('');
      this.getUserList(selectedBranch.branchGenId, this.companyGenId, 'Surveyor')
        .subscribe((userList) => {
          this.surveyorList = userList;
          console.log('Surveyor List:', this.surveyorList);
        });
      // Change -- Aman -- End

      this.getUserList(selectedBranch.branchGenId, this.companyGenId, 'back-office')
        .subscribe((userList) => {
          this.assistantList = userList;
          console.log('Assistant List:', this.assistantList);
        });
    } else {
      this.updateInsuranceForm.get('branch')?.setValue('');
    }
  }

  getUserList(branchGenId: Number, companyGenId: String, professionalType: String): Observable<any[]> {
    const request = `${branchGenId}&companyGenId=${companyGenId}&professionalType=${professionalType}`;
    return this.service.getService(this.apiConstant.Get_Add_User_List, request).pipe(
      map((response: any) => {
        if (response.httpStatus === 'OK') {
          return response.data.map((item: { regId: any; fullName: any; professionalType: any; emailId: any }) => ({
            regId: item.regId,
            fullName: item.fullName,
            professionalType: item.professionalType,
            emailId: item.emailId
          }));
        } else {
          if (response.httpStatus === 'NO_CONTENT') {
            console.log(`no ${professionalType} data found`);
          }
          return [];
        }
      })
    );
  }

  onSurveyorChange(event: any): void {
    const selectedSurveyor = event.value;
    if (selectedSurveyor) {
      this.updateInsuranceForm.get('surveyor')?.setValue(selectedSurveyor.fullName);
      this.updateInsuranceForm.get('surveyorEmail')?.setValue(selectedSurveyor.emailId);
      this.updateInsuranceForm.get('surveyorRegId')?.setValue(selectedSurveyor.regId);
      console.log('Selected Surveyor:', this.updateInsuranceForm.get('surveyor')?.value);
    } else {
      this.updateInsuranceForm.get('surveyor')?.setValue('');
    }
  }

  onAssistantChange(event: any): void {
    const selectedAssistant = event.value;
    if (selectedAssistant) {
      this.updateInsuranceForm.get('officer')?.setValue(selectedAssistant.fullName);
      this.updateInsuranceForm.get('officerRegId')?.setValue(selectedAssistant.regId);
      // Change -- Aman -- Start
      this.updateInsuranceForm.get('assistantEmail')?.setValue(selectedAssistant.emailId);
      // Change -- Aman -- End
      console.log('Selected Assistant:', this.updateInsuranceForm.get('officer')?.value);
    }
  }

  linkSurveyor(): void {
    this.generatedSurveyLink = `${this.apiConstant.linkUrl}/survey?vehicleNumber=${this.claimDetails.asset}&companyGenId=${this.claimDetails.companyGenId}&referenceNo=${this.claimDetails.referenceNo}&insuranceGenId=${this.claimDetails.insuranceClaimId}`;
    console.log('Link Surveyor Request:', this.generatedSurveyLink);
    this.showLinkPopup = true;
  }

  copyLink(): void {

    // Change -- Aman -- Start
    // const request = this.companyGenId + "&insuranceClaimId=" + this.claimDetails.insuranceClaimId;

    //  this.service.getService(this.apiConstant.linkGeneratedForSurvey, request).subscribe((res:any) => {
    //         if(res.httpStatus === 'OK'){
    //           alert("Link copied...")
    //         }
    //    });
    // Change -- Aman -- End

    navigator.clipboard.writeText(this.generatedSurveyLink).then(() => {
      this.isLinkCopy = !this.isLinkCopy;
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  }

  closePopup(): void {
    this.showLinkPopup = false;
  }

  openLink(): void {
    window.open(this.generatedSurveyLink, '_blank');
  }

  onAbbreviationInput(event: any): void {
    const abbreviation = event.target.value;
    if (abbreviation) {
      this.fetchInsurerAbbreviationData(abbreviation);
    } else {
      this.filteredInsurers = [];
      this.allOffices = [];
      this.filteredOffices = [];
      this.allUnderwritingOffices = [];
      this.filteredUnderwritingOffices = [];
      this.updateInsuranceForm.patchValue({
        insurerName: '',
        address: '',
        deputingOfficeCode: '',
        deputingOfficeName: '',
        deputingOfficeAddress: '',
        underwritingOfficeCode: '',
        underwritingOfficeName: '',
        underwritingOfficeAddress: ''
      });
    }
  }

  fetchInsurerAbbreviationData(abbreviation: string): void {
    this.service
      .getService(this.apiConstant.Basic_Abbreviation, abbreviation)
      .subscribe(
        (res: any) => {
          if (res.httpStatus === 'OK' && res.data?.length > 0) {
            this.filteredInsurers = res.data.filter((item: any) =>
              item.abbreviation.toLowerCase().includes(abbreviation.toLowerCase())
            );
          } else {
            this.filteredInsurers = [];
            this.openConfirmationPopup('warning', 'No matching abbreviations found.');
          }
        },
        (error: any) => {
          console.error('Error during insurer abbreviation API call:', error);
          this.filteredInsurers = [];
          this.openConfirmationPopup('error', 'Something went wrong with the API call.');
        }
      );
  }

  onAbbreviationSelected(event: any): void {
    const selectedAbbreviation = event.option.value;
    const selectedInsurer = this.filteredInsurers.find(
      (insurer) => insurer.abbreviation === selectedAbbreviation
    );

    if (selectedInsurer) {
      this.insureName = selectedInsurer.insurer;
      this.formattedAddress = `${selectedInsurer.address} District:${selectedInsurer.city} State:${selectedInsurer.state} ${selectedInsurer.pincode}`;
      this.updateInsuranceForm.patchValue({
        insurerName: this.insureName,
        address: this.formattedAddress,
        deputingOfficeCode: '',
        deputingOfficeName: '',
        deputingOfficeAddress: '',
        underwritingOfficeCode: '',
        underwritingOfficeName: '',
        underwritingOfficeAddress: ''
      });

      this.fetchOfficeCodeData(selectedAbbreviation);
      this.fetchUnderwritingOfficeCodeData(selectedAbbreviation);
    }
  }

  onOfficeCodeInputClick(): void {
    const insurerAbbreviation = this.updateInsuranceForm.get('insurerAbbreviation')?.value;
    if (insurerAbbreviation && this.allOffices.length === 0) {
      this.fetchOfficeCodeData(insurerAbbreviation);
    }
  }

  fetchOfficeCodeData(searchValue: string): void {
    this.isLoadingOffices = true;
    this.service
      .getService(this.apiConstant.Basic_Office_Code, searchValue)
      .subscribe(
        (res: any) => {
          this.isLoadingOffices = false;
          if (res.httpStatus === 'OK' && res.data?.length > 0) {
            this.allOffices = res.data; // Store all offices
            this.filteredOffices = [...this.allOffices]; // Initialize filtered list
            this.officeSearchControl.setValue(''); // Reset search
          } else {
            this.allOffices = [];
            this.filteredOffices = [];
            this.openConfirmationPopup('warning', 'No matching office codes found.');
          }
        },
        (error: any) => {
          this.isLoadingOffices = false;
          console.error('Error during deputing office API call:', error);
          this.allOffices = [];
          this.filteredOffices = [];
          this.openConfirmationPopup('error', 'Something went wrong with the API call.');
        }
      );
  }

  onOfficeCodeSelected(event: any): void {
  const selectedOfficeCode = event.option.value;

  const selectedOffice = this.allOffices.find(
    (office) => office.office_code === selectedOfficeCode
  );

  if (selectedOffice) {

    const formattedAddress =
      `${selectedOffice.address || ''}, ` +
      `${selectedOffice.city || ''}, ` +
      `${selectedOffice.pincode || ''}`;

    this.updateInsuranceForm.patchValue({
      deputingOfficeCode: selectedOffice.office_code,
      deputingOfficeName: selectedOffice.office_name,
      deputingOfficeAddress: formattedAddress
    });

    console.log('Selected Deputing Office:', selectedOffice);
    console.log('Formatted Deputing Address:', formattedAddress);
  }

  this.officeSearchControl.setValue('');
}

  onUnderwritingOfficeCodeInputClick(): void {
    const insurerAbbreviation = this.updateInsuranceForm.get('insurerAbbreviation')?.value;
    if (insurerAbbreviation && this.allUnderwritingOffices.length === 0) {
      this.fetchUnderwritingOfficeCodeData(insurerAbbreviation);
    }
  }

  onLocationNameFocus(): void {
    this.isAutocompleteInteraction = true;
    if (!this.hasFetchedWorkshops) {
      this.fetchWorkshopData('');
      this.hasFetchedWorkshops = true;
    }
  }

  onLocationNameInput(event: any): void {
    const inputValue = event.target.value;
    this.isAutocompleteInteraction = false;
    if (inputValue) {
      this.fetchWorkshopData(inputValue);
    } else {
      this.fetchWorkshopData('');
    }
  }

  private isAutocompleteInteraction: boolean = false;

  fetchWorkshopData(searchText: string): void {
    this.service.getService(this.apiConstant.Workshop_Details, searchText).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK' && res.data) {
          this.filteredWorkshops = res.data.filter((item: any) =>
            item.workshop_name.toLowerCase().includes(searchText.toLowerCase())
          );
          if (this.filteredWorkshops.length === 0 && this.isAutocompleteInteraction && searchText) {
            this.openConfirmationPopup('warning', 'No matching workshop names found.');
          }
        } else {
          this.filteredWorkshops = [];
          if (this.isAutocompleteInteraction && searchText) {
            this.openConfirmationPopup('warning', 'No matching workshop names found.');
          }
        }
      },
      (error: any) => {
        console.error('Error during workshop API call:', error);
        this.filteredWorkshops = [];
        if (this.isAutocompleteInteraction && searchText) {
          this.openConfirmationPopup('error', 'Something went wrong with the API call.');
        }
      }
    );
  }

  onLocationNameSelected(event: any): void {
    this.isAutocompleteInteraction = true;
    const selectedWorkshopName = event.option.value;
    const selectedWorkshop = this.filteredWorkshops.find(
      (item) => item.workshop_name === selectedWorkshopName
    );

    if (selectedWorkshop) {
      const formattedAddress = `${selectedWorkshop.address}, District: ${selectedWorkshop.city}, State: ${selectedWorkshop.state}, ${selectedWorkshop.pincode}`;
      this.updateInsuranceForm.patchValue({
        surveyLocationName: selectedWorkshop.workshop_name,
        surveyLocationAddress: formattedAddress,
        surveyLocationMobile: selectedWorkshop.phnNo || '',
        surveyLocationEmail: selectedWorkshop.email || '',
        surveyLocationGST: selectedWorkshop.gstn || ''
      });
    }
  }

  fetchUnderwritingOfficeCodeData(searchValue: string): void {
    this.isLoadingUnderwritingOffices = true;
    this.service
      .getService(this.apiConstant.Basic_Underwritting_Office_Code, searchValue)
      .subscribe(
        (res: any) => {
          this.isLoadingUnderwritingOffices = false;
          if (res.httpStatus === 'OK' && res.data?.length > 0) {
            this.allUnderwritingOffices = res.data; // Store all underwriting offices
            this.filteredUnderwritingOffices = [...this.allUnderwritingOffices]; // Initialize filtered list
            this.underwritingOfficeSearchControl.setValue(''); // Reset search
          } else {
            this.allUnderwritingOffices = [];
            this.filteredUnderwritingOffices = [];
            this.openConfirmationPopup('warning', 'No matching underwriting office codes found.');
          }
        },
        (error: any) => {
          this.isLoadingUnderwritingOffices = false;
          console.error('Error during underwriting office API call:', error);
          this.allUnderwritingOffices = [];
          this.filteredUnderwritingOffices = [];
          this.openConfirmationPopup('error', 'Something went wrong with the API call.');
        }
      );
  }

  maskAadhaar(value: any): string {
    if (!value) return '';
    const str = value.toString();
    const last4 = str.slice(-4);

    return 'XXXX XXXX ' + last4;
  }

  maskAccount(value: any): string {
    if (!value) return '';
    const str = value.toString();
    const last4 = str.slice(-4);

    return 'XXXX XXXX ' + last4;
  }

  maskPan(value: string): string {
    if (!value) return '';

    const str = value.trim();
    if (str.length <= 4) return str;

    return 'X'.repeat(str.length - 4) + str.slice(-4);
  }
  onUnderwritingOfficeCodeSelected(event: any): void {
  const selectedOfficeCode = event.option.value;

  const selectedOffice = this.allUnderwritingOffices.find(
    (office) => office.office_code === selectedOfficeCode
  );

  if (selectedOffice) {

    const formattedAddress =
      `${selectedOffice.address || ''}, ` +
      `${selectedOffice.city || ''}, ` +
      `${selectedOffice.pincode || ''}`;

    this.updateInsuranceForm.patchValue({
      underwritingOfficeCode: selectedOffice.office_code,
      underwritingOfficeName: selectedOffice.office_name,
      underwritingOfficeAddress: formattedAddress
    });

    console.log('Selected Underwriting Office:', selectedOffice);
    console.log('Formatted Underwriting Address:', formattedAddress);
  }

  this.underwritingOfficeSearchControl.setValue('');
}

  preventTyping(event: KeyboardEvent): void {
    event.preventDefault(); // Blocks manual typing in Office Code
  }
  goToClaimSync(): void {
    this.router.navigate(['/claim-sync'], {
      queryParams: {
        insurerName: this.claimDetails.insurerName,
        insurerAbbreviation: this.claimDetails.insurerAbbreviation,
        referenceNo: this.claimDetails.referenceNo,
        insurerGenId: this.claimDetails.insuranceClaimId
      }
    });
  }

 


  goToSmStatement(): void {

    const statementData = {
      insurenceClaimId: this.claimDetails.insuranceClaimId,
      referenceNo: this.claimDetails.referenceNo,
      claimId: this.claimDetails.claimNo,
      claimType: this.claimDetails.department,
      vehicle: this.claimDetails.asset,
      policy: this.claimDetails.policyNo,
      incidentDate: this.claimDetails.dateOfIntimation,
      surveyor: this.claimDetails.surveyor,
      InsuranceGenId: this.claimDetails.insuranceGenId,
      name: this.claimDetails.insuredName,
      phone: this.claimDetails.insuredMobile,
      role: 'Insured / Policyholder',
      address: this.claimDetails.insuredAddress
    };

    localStorage.setItem(
      'statementClaimData',
      JSON.stringify(statementData)
    );

    this.router.navigate(['/sm-statement']);
  }
}
const convertDdMmYyyyToYyyyMmDd = (dateStr: string): string | null => {
  if (!dateStr) return null;

  const parts = dateStr.split('/');
  if (parts.length !== 3) return null;

  const day = parts[0].padStart(2, '0');
  const month = parts[1].padStart(2, '0');
  const year = parts[2];

  return `${year}-${month}-${day}`;
};
