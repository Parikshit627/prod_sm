import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl, AsyncValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { MatDialog } from '@angular/material/dialog';
import { ErrorStateMatcher } from '@angular/material/core';
import { catchError, debounceTime, distinctUntilChanged, map, Observable, of, startWith, switchMap } from 'rxjs';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';
import { HttpParams } from '@angular/common/http';
import { HttpClient } from '@angular/common/http';
import { EmailExtractorService } from 'src/app/service/email-extractor/email-extractor.service';
export class MaxDateErrorMatcher implements ErrorStateMatcher {
  isErrorState(control: any, form: any): boolean {
    return !!control && control.invalid && (control.touched || form?.submitted);
  }
}

@Component({
  selector: 'app-basic-details',
  templateUrl: './basic-details.component.html',
  styleUrls: ['./basic-details.component.scss'],
})
export class BasicDetailsComponent implements OnInit {
  claimForm!: FormGroup;
  userId: any;
  apiConstant = API_PATH;
  datasave: any = false;
  insureName: any;
  address: any;
  city: any;
  state: any;
  pincode: any;
  filteredInsurers: any[] = [];
  allInsurers: any[] = [];
  insurerAbbreviation: string = '';
  formattedAddress: any;
  filteredOffices: any[] = [];
  allOffices: any[] = [];
  officeSearchControl = new FormControl('');
  deputingOfficeCode: string = '';
  filteredUnderwritingOffices: any[] = [];
  allUnderwritingOffices: any[] = []; // Store all underwriting offices for filtering
  underwritingOfficeSearchControl = new FormControl(''); // Search control for underwriting dropdown
  companyGenId: any;
  services: String[] = [];
  departments: { serviceId: string; serviceName: string }[] = [];
  displayStartDate: string = '';
  displayEndDate: string = '';
  matcher = new MaxDateErrorMatcher();
  duplicateMessage: string | null = null;
  role: any;
  roleId: any[] = [];

  isWithinStart7Days: boolean = false;
  isWithinEnd7Days: boolean = false;
  branchIdList: any[] = [];
  surveyorList: any[] = [];
  assistantList: any[] = [];
  filteredWorkshops: any[] = [];
  selectedBranch: any = null;
selectedSurveyor: any = null;
selectedAssistant: any = null;
  regCode: any;
  isLoadingOffices: boolean = false;
  isLoadingUnderwritingOffices: boolean = false;
  private hasFetchedWorkshops: boolean = false;

  generatedSurveyLink: string = '';
  rowData: any = {};

  today = new Date();
  //email kishore extract
  emailText = '';
  isExtractingEmail = false;
  emailExtractError = '';
  emailExtractSuccess = '';
  showEmailConfirmation = false;
  showEmailPreview = false;
  // VOICE CAPTURE START  abhi
voiceCaptureOpen = false;
isVoiceListening = false;
voiceText = '';
voiceLanguage = 'en-IN';
voiceError = '';

private speechRecognition: any = null;
private finalVoiceTranscript = '';
// VOICE CAPTURE END abhi


pendingEmailPreview: { label: string; value: string }[] = [];

pendingEmailPatch: Record<string, any> = {};
pendingEmailFields: string[] = [];

private emailFieldLabels: Record<string, string> = {
  policyNo: 'Policy Number',
  claimNo: 'Claim Number',
  asset: 'Vehicle Number',
  insuredName: 'Insured Name',
  insuredMobile: 'Insured Mobile',
  insuredAddress: 'Insured Address',
  insuredEmail: 'Insured Email',
  panNo: 'PAN Number',
  addharNo: 'Aadhaar Number',
  gstNo: 'GST Number',
  bankName: 'Bank Name',
  accountNo: 'Account Number',
  ifscCode: 'IFSC Code',
  dateOfloss: 'Date of Loss',
  dateOfIntimation: 'Date of Intimation',
  timeOfloss: 'Time of Loss',
  natureOfLoss: 'Nature of Loss',
  selfSurvey: 'Self Survey',
  address: 'Place of Loss',
  policyStartDate: 'Policy Start Date',
  policyEndDate: 'Policy End Date',
  estimateAmount: 'Estimated Loss',
  provisionAmount: 'Provision Amount',
  department: 'Department',
  surveyType: 'Survey Type',
  insurerAbbreviation: 'Insurer Abbreviation',
  insurerName: 'Insurer Name',
  surveyorAppointedDate: 'Surveyor Appointed Date',
  deputingOfficeCode: 'Deputing Office Code',
  deputingOfficeName: 'Deputing Office Name',
  deputingOfficeAddress: 'Deputing Office Address',
  underwritingOfficeCode: 'Underwriting Office Code',
  underwritingOfficeName: 'Underwriting Office Name',
  underwritingOfficeAddress: 'Underwriting Office Address',
  surveyLocationName: 'Survey Location Name',
  surveyLocationAddress: 'Survey Location Address',
  surveyLocationMobile: 'Survey Location Mobile',
  surveyLocationEmail: 'Survey Location Email',
  surveyLocationGST: 'Survey Location GST',
  branch: 'Branch',
  surveyor: 'Surveyor',
  surveyorEmail: 'Surveyor Email',
  assistantName: 'Assistant',
  assistantEmail: 'Assistant Email',
  expectedDateOfCompletionOfRepair: 'Expected Completion Date'
};

/**
 * Parser field -> Intimation form control.
 * Covers every field shown on the Intimation page so a value that is present
 * in the copied text is not silently dropped.
 */
private readonly intimationFieldMapping: Record<string, string> = {
  policyNumber: 'policyNo',
  claimNumber: 'claimNo',
  vehicleNumber: 'asset',
  subjectMatter: 'asset',

  accidentDate: 'dateOfloss',
  dateOfIntimation: 'dateOfIntimation',
  timeOfLoss: 'timeOfloss',
  policyStartDate: 'policyStartDate',
  policyEndDate: 'policyEndDate',
  surveyorAppointedDate: 'surveyorAppointedDate',
  expectedCompletionDate: 'expectedDateOfCompletionOfRepair',

  insuredName: 'insuredName',
  mobileNumber: 'insuredMobile',
  insuredAddress: 'insuredAddress',
  insuredEmail: 'insuredEmail',
  panNumber: 'panNo',
  aadhaarNumber: 'addharNo',
  gstNumber: 'gstNo',
  bankName: 'bankName',
  bankAccountNumber: 'accountNo',
  ifscCode: 'ifscCode',

  estimatedLoss: 'estimateAmount',
  provisionAmount: 'provisionAmount',
  placeOfLoss: 'address',
  natureOfLoss: 'natureOfLoss',

  insurerAbbreviation: 'insurerAbbreviation',
  insurerName: 'insurerName',
  department: 'department',
  surveyType: 'surveyType',
  selfSurvey: 'selfSurvey',

  deputingOfficeCode: 'deputingOfficeCode',
  deputingOfficeName: 'deputingOfficeName',
  deputingOfficeAddress: 'deputingOfficeAddress',
  underwritingOfficeCode: 'underwritingOfficeCode',
  underwritingOfficeName: 'underwritingOfficeName',
  underwritingOfficeAddress: 'underwritingOfficeAddress',

  workshopName: 'surveyLocationName',
  workshopAddress: 'surveyLocationAddress',
  workshopLocation: 'surveyLocationAddress',
  surveyLocationName: 'surveyLocationName',
  surveyLocationAddress: 'surveyLocationAddress',
  surveyLocationMobile: 'surveyLocationMobile',
  surveyLocationEmail: 'surveyLocationEmail',
  surveyLocationGst: 'surveyLocationGST',

  branchName: 'branch',
  surveyorName: 'surveyor',
  surveyorEmail: 'surveyorEmail',
  assistantName: 'assistantName',
  assistantEmail: 'assistantEmail'
};

private readonly intimationDateControls = [
  'dateOfloss',
  'dateOfIntimation',
  'policyStartDate',
  'policyEndDate',
  'surveyorAppointedDate',
  'expectedDateOfCompletionOfRepair'
];

private readonly specialIntimationTargets = new Set(['assistantName']);


  constructor(
    private fb: FormBuilder,
    private route: Router,
    private service: CommonService,
    private http: HttpClient,
    private emailExtractor: EmailExtractorService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.userId = localStorage.getItem('userName');
    this.companyGenId = localStorage.getItem('companyGenId');
    this.services = localStorage.getItem('service')?.split(',').map(service => service.toUpperCase()) || [];
    this.regCode = localStorage.getItem('regCode');
    this.role = localStorage.getItem('role');
    this.roleId = (localStorage.getItem('roleId') || '').split(',').map((id: string) => id.trim());

    this.getDepartment();
    this.claimForm = this.fb.group({
      // Change -- Aman -- Start
      surveyType: ['final'],
      // surveyMode: ['', Validators.required],
      selfSurvey: [false, Validators.required],
      // Change -- Aman -- End
      dateOfIntimation: ['', [Validators.required, this.dateOfIntimationValidator.bind(this)]],
      dateOfloss: ['', [Validators.required]],
      timeOfloss: ['', Validators.required],
      addharNo: [''],
      gstNo: [''],
      bankName: [''],
      accountNo: ['', [Validators.pattern('^[0-9]{9,18}$')]],
      ifscCode: [''],
      panNo: [''],
      department: ['Motor'],
      insurerAbbreviation: ['', Validators.required],
      insurerName: ['', Validators.required],
      deputingOfficeCode: [''],
      deputingOfficeName: [''],
      deputingOfficeAddress: [''],
      underwritingOfficeCode: [''],
      underwritingOfficeName: [''],
      underwritingOfficeAddress: [''],
     // asset: ['', [Validators.required, this.vehicleNumberValidator.bind(this)]],
     asset: ['', Validators.required],
      address: [''],
      claimNo: ['', {
        validators: [Validators.required],
        asyncValidators: [this.claimNoDuplicateValidator()],
        updateOn: 'blur'  // ensures API is called only after leaving field
      }],
      policyNo: [''],
      policyStartDate: [''],
      policyEndDate: ['', [this.maxDateValidator.bind(this)]],
      insuredName: [''],
      insuredAddress: [''],
      insuredMobile: ['', [Validators.pattern('^[0-9]{10}$')]],
      insuredEmail: ['', [Validators.email]],
      surveyLocationName: ['', Validators.required],
      surveyLocationAddress: [''],
      surveyLocationMobile: [''],
      surveyLocationEmail: ['', [Validators.email]],

      // Change -- Aman -- Start
      branch: ['', Validators.required],
      branchId: [''],
      surveyor: ['', Validators.required],
      surveyorRegId: [''],
      surveyorEmail: ['', Validators.required],
      assistantEmail: ['', Validators.required],
      // Change -- Aman -- End
      officer: [''],
      officerRegId: [''],
      estimateAmount: ['', [Validators.pattern('^[0-9]+(.[0-9]{1,2})?$')]],
      provisionAmount: ['', [Validators.pattern('^[0-9]+(.[0-9]{1,2})?$')]],
      createdBy: [this.userId, Validators.required],
      companyGenId: [this.companyGenId, Validators.required],
      // Change -- Aman -- Start
      // regCode: [this.regCode, Validators.required],
      // Change -- Aman -- End
      surveyorAppointedDate: ['', Validators.required],
      surveyLocationGST: [''],
      natureOfLoss: ['Accidental', Validators.required],
      expectedDateOfCompletionOfRepair: ['', Validators.required],
    });
    if (this.role === 'Individual Surveyor' || this.roleId.includes('010')) {
      const surveyorFields = ['branch', 'surveyor', 'surveyorEmail', 'assistantEmail'];

      surveyorFields.forEach(field => {
        this.claimForm.get(field)?.clearValidators();
        this.claimForm.get(field)?.updateValueAndValidity();
      });
    }

    this.claimForm.get('policyStartDate')?.valueChanges.subscribe(() => {
      this.updateDateOfLossValidation();
      this.check7DayFlags();
      this.checkProximityAlert();
    });
    this.claimForm.get('policyEndDate')?.valueChanges.subscribe(() => {
      this.updateDateOfLossValidation();
      this.check7DayFlags();
      this.checkProximityAlert();
    });
    this.claimForm.get('dateOfloss')?.valueChanges.subscribe(() => {
      this.check7DayFlags();
      this.updateDateOfIntimationValidation();
      this.checkProximityAlert();
    });
    this.claimForm.get('dateOfIntimation')?.valueChanges.subscribe((value) => {
      this.updateDateOfIntimationValidation();

      // Intimation date drives the Surveyor Appointed Date by default.
      if (value) {
        const surveyorDateControl = this.claimForm.get('surveyorAppointedDate');
        if (surveyorDateControl && !surveyorDateControl.value) {
          surveyorDateControl.setValue(value, { emitEvent: false });
        }
      }
    });
    // Add these to trigger duplicate check on changes (with debounce to avoid too many API calls)
    // this.claimForm.get('dateOfloss')?.valueChanges.subscribe(() => this.checkDuplicate());
    // this.claimForm.get('asset')?.valueChanges.subscribe(() => this.checkDuplicate());
    this.claimForm.get('asset')?.valueChanges.subscribe((val: string) => {
      const dateOfloss = this.claimForm.get('dateOfloss')?.value;
      if (val && val.replace(/[\s\-/]/g, '').trim().length >= 8 && dateOfloss) {
        this.checkDuplicate();
      }
    });

    this.claimForm.get('dateOfloss')?.valueChanges.subscribe((val: string) => {
      const vehicleNo = this.claimForm.get('asset')?.value;
      if (vehicleNo && vehicleNo.replace(/[\s\-/]/g, '').trim().length >= 8 && val) {
        this.checkDuplicate();
      }
    });

    // Initialize office search
    this.officeSearchControl.valueChanges
      .pipe(
        startWith(''),
        map(value => this._filterOffices(value || ''))
      )
      .subscribe(filtered => {
        this.filteredOffices = filtered;
      });

    // Initialize underwriting office search
    this.underwritingOfficeSearchControl.valueChanges
      .pipe(
        startWith(''),
        map(value => this._filterUnderwritingOffices(value || ''))
      )
      .subscribe(filtered => {
        this.filteredUnderwritingOffices = filtered;
      });

    this.getBranchList(this.companyGenId);
  }
  // public checkDuplicate(): void {
  //   let vehicleNo = this.claimForm.get('asset')?.value;
  //   const dateOfloss = this.claimForm.get('dateOfloss')?.value;

  //   if (!vehicleNo || !dateOfloss) {
  //     this.claimForm.get('asset')?.setErrors(null);
  //     this.claimForm.get('dateOfloss')?.setErrors(null);
  //     return;
  //   }

  //   // Clean vehicle no
  //   vehicleNo = vehicleNo.replace(/-/g, '').trim();

  //   // Format date: yyyy-M-d
  //   const date = new Date(dateOfloss);
  //   const formattedDol = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

  //   // ✅ Build HttpParams correctly
  //   const params = new HttpParams()
  //     .set('vehicleNo', vehicleNo)
  //     .set('dol', formattedDol);

  //   this.service.getService(this.apiConstant.Duplicate_Check_DOL_VehicleNo, params).subscribe({
  //     next: (res: any) => {
  //       console.log("Duplicate API response:", res);

  //       if (res.httpStatus === 'CONFLICT') {
  //         this.duplicateMessage = res.message;
  //         this.claimForm.get('asset')?.setErrors({ duplicate: true });
  //         this.claimForm.get('dateOfloss')?.setErrors({ duplicate: true });
  //       } else if (res.httpStatus === 'OK') {
  //         this.duplicateMessage = null;
  //         this.claimForm.get('asset')?.setErrors(null);
  //         this.claimForm.get('dateOfloss')?.setErrors(null);
  //       }
  //     },
  //     error: (err) => {
  //       console.error("Duplicate check API error:", err);
  //       this.openConfirmationPopup('error', 'Unable to check duplicate. Please try again.');
  //     }
  //   });
  // }



  private checkDuplicate(): void {
    let vehicleNo = this.claimForm.get('asset')?.value;
    const dateOfloss = this.claimForm.get('dateOfloss')?.value;

    vehicleNo = String(vehicleNo || '').replace(/[\s\-/]/g, '').trim();

    if (!vehicleNo || !dateOfloss || vehicleNo.length < 8) {
      return; //  Ab agar length < 8 hai toh API call hi nahi hogi
    }

    // Format date
    const date = new Date(dateOfloss);
    const formattedDol = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

    const params = new HttpParams()
      .set('vehicleNo', vehicleNo)
      .set('dol', formattedDol);

    this.service.getService(this.apiConstant.Duplicate_Check_DOL_VehicleNo, params).subscribe({
      next: (res: any) => {
        if (res.httpStatus === 'CONFLICT') {
          this.duplicateMessage = res.message;
          this.claimForm.get('asset')?.setErrors({ duplicate: true });
          this.claimForm.get('dateOfloss')?.setErrors({ duplicate: true });

        } else {
          this.duplicateMessage = null;
          this.claimForm.get('asset')?.setErrors(null);
          this.claimForm.get('dateOfloss')?.setErrors(null);
        }
      },
      error: () => {
        this.openConfirmationPopup('error', 'Unable to check duplicate. Please try again.');
      }
    });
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

  dateOfIntimationValidator(control: FormControl) {
    const dateOfIntimation = control.value;
    const dateOfLoss = this.claimForm?.get('dateOfloss')?.value;

    if (dateOfIntimation && dateOfLoss) {
      const intimationDate = new Date(dateOfIntimation);
      const lossDate = new Date(dateOfLoss);

      if (intimationDate < lossDate) {
        return { intimationBeforeLoss: true };
      }
    }
    return null;
  }

  dateOfLossValidator(control: FormControl) {
    const dateOfLoss = control.value;
    const startDate = this.claimForm?.get('policyStartDate')?.value;
    const endDate = this.claimForm?.get('policyEndDate')?.value;

    if (startDate && endDate && dateOfLoss) {
      const lossDate = new Date(dateOfLoss);
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (lossDate < start || lossDate > end) {
        return { notWithinPolicyPeriod: true };
      }
    }
    return null;
  }

  onDateOfIntimationSelected(value: Date): void {
    if (!value) {
      return;
    }

    const lossDate = this.claimForm.get('dateOfloss')?.value;
    if (lossDate && new Date(value) < new Date(lossDate)) {
      this.openConfirmationPopup(
        'warning',
        'Date of Intimation cannot be before Date of Loss.'
      );
    }

    // Intimation date drives the Surveyor Appointed Date by default.
    this.claimForm
      .get('surveyorAppointedDate')
      ?.setValue(value, { emitEvent: false });

    this.updateDateOfIntimationValidation();
  }

  onDateOfLossSelected(value: Date): void {
    if (value) {
      this.checkPolicyCoverageForLoss(true);
    }
  }

  private checkPolicyCoverageForLoss(showPopup: boolean): boolean {
    const dateOfLoss = this.claimForm.get('dateOfloss')?.value;
    const startDate = this.claimForm.get('policyStartDate')?.value;
    const endDate = this.claimForm.get('policyEndDate')?.value;

    if (!dateOfLoss || !startDate || !endDate) {
      return false;
    }

    const loss = new Date(dateOfLoss);
    const start = new Date(startDate);
    const end = new Date(endDate);
    const invalid = loss < start || loss > end;

    this.claimForm
      .get('dateOfloss')
      ?.updateValueAndValidity({ emitEvent: false });

    if (invalid && showPopup) {
      this.openConfirmationPopup('warning', 'Policy coverage is not valid.');
    }

    return invalid;
  }

  vehicleNumberValidator(control: FormControl) {
    const value = String(control.value || '').toUpperCase().trim();

    if (!value) {
      return null;
    }

    // Accept hyphen, space and slash separators. After removing them the
    // value must be alphanumeric with at least one letter and one digit.
    const normalized = value.replace(/[\s\-/]/g, '');

    if (
      !/^[A-Z0-9]{6,15}$/.test(normalized) ||
      !/[A-Z]/.test(normalized) ||
      !/[0-9]/.test(normalized)
    ) {
      return { invalidVehicleNumber: true };
    }

    return null;
  }

  policyRangeValidator(control: FormControl) {
    const startDate = this.claimForm?.get('policyStartDate')?.value;
    const endDate = this.claimForm?.get('policyEndDate')?.value;

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      return { policyRangeInvalid: true };
    }

    return null;
  }

  private checkPolicyRange(showPopup: boolean): boolean {
    const startDate = this.claimForm.get('policyStartDate')?.value;
    const endDate = this.claimForm.get('policyEndDate')?.value;
    const invalid = !!(
      startDate &&
      endDate &&
      new Date(startDate) > new Date(endDate)
    );

    this.claimForm
      .get('policyStartDate')
      ?.updateValueAndValidity({ emitEvent: false });
    this.claimForm
      .get('policyEndDate')
      ?.updateValueAndValidity({ emitEvent: false });

    if (invalid && showPopup) {
      this.openConfirmationPopup('warning', 'Policy coverage is not valid.');
    }

    return invalid;
  }

  preventTyping(event: KeyboardEvent): void {
    event.preventDefault();
  }

  maxDateValidator(control: any) {
    const startDate = this.claimForm?.get('policyStartDate')?.value;
    const endDate = control.value;
    if (startDate && endDate) {
      const maxEndDate = new Date(startDate);
      maxEndDate.setFullYear(maxEndDate.getFullYear() + 1);
      maxEndDate.setDate(maxEndDate.getDate() - 1);
      maxEndDate.setHours(23, 59, 59);

      if (new Date(endDate) > maxEndDate) {
        return { maxDate: true };
      }
    }
    return null;
  }

  check7DayFlags(): void {
    const dateOfLoss = this.claimForm.get('dateOfloss')?.value;
    const startDate = this.claimForm.get('policyStartDate')?.value;
    const endDate = this.claimForm.get('policyEndDate')?.value;

    this.isWithinStart7Days = false;
    this.isWithinEnd7Days = false;

    if (dateOfLoss && startDate && endDate) {
      const lossDate = new Date(dateOfLoss);
      const start = new Date(startDate);
      const end = new Date(endDate);

      const startPlus7Days = new Date(start);
      startPlus7Days.setDate(start.getDate() + 7);

      const endMinus7Days = new Date(end);
      endMinus7Days.setDate(end.getDate() - 7);

      this.isWithinStart7Days = lossDate >= start && lossDate <= startPlus7Days;
      this.isWithinEnd7Days = lossDate >= endMinus7Days && lossDate <= end;
    }
  }

  updateDateOfLossValidation(): void {
    const dateOfLossControl = this.claimForm.get('dateOfloss');
    dateOfLossControl?.updateValueAndValidity();
  }

  updateDateOfIntimationValidation(): void {
    const dateOfIntimationControl = this.claimForm.get('dateOfIntimation');
    dateOfIntimationControl?.updateValueAndValidity({ emitEvent: false });
  }

  onPolicyStartDateChange(start: Date): void {
    if (start) {
      const startDate = new Date(start);
      this.claimForm.get('policyStartDate')?.setValue(startDate);
      this.displayStartDate = this.formatDateTime(startDate);

      const endDate = new Date(startDate);
      endDate.setFullYear(endDate.getFullYear() + 1);
      endDate.setDate(endDate.getDate() - 1);
      endDate.setHours(23, 59, 59);
      this.claimForm.get('policyEndDate')?.setValue(endDate);
      this.displayEndDate = this.formatDateTime(endDate);
      this.checkPolicyRange(true);
      this.checkPolicyCoverageForLoss(true);
    }
  }

  onPolicyEndDateChange(end: Date): void {
    if (end) {
      const endDate = new Date(end);
      this.claimForm.get('policyEndDate')?.setValue(endDate);
      this.displayEndDate = this.formatDateTime(endDate);
      this.checkPolicyRange(true);
      this.checkPolicyCoverageForLoss(true);
    }
  }

  private formatDateTime(date: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
      `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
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
      this.claimForm.patchValue({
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
    if (this.allInsurers.length > 0) {
      this.filterInsurers(abbreviation);
      return;
    }

    // Load the full alphabetical list once so users can search by either
    // abbreviation or insurer name.
    this.service
      .getService(this.apiConstant.Basic_Abbreviation, '')
      .subscribe(
        (res: any) => {
          if (res.httpStatus === 'OK' && res.data?.length > 0) {
            this.allInsurers = [...res.data].sort((a: any, b: any) =>
              String(a.abbreviation || '').localeCompare(
                String(b.abbreviation || '')
              )
            );
            this.filterInsurers(abbreviation);
          } else {
            this.filteredInsurers = [];
            this.openConfirmationPopup(
              'warning',
              'No insurer list found.'
            );
          }
        },
        (error: any) => {
          console.error('Error during insurer abbreviation API call:', error);
          this.filteredInsurers = [];
          this.openConfirmationPopup('error', 'Something went wrong with the API call.');
        }
      );
  }

  onInsurerFocus(): void {
    if (this.allInsurers.length === 0) {
      this.fetchInsurerAbbreviationData('');
      return;
    }

    if (this.filteredInsurers.length === 0) {
      this.filteredInsurers = [...this.allInsurers];
    }
  }

  private filterInsurers(searchValue: string): void {
    const search = String(searchValue || '').toLowerCase().trim();

    this.filteredInsurers = this.allInsurers
      .filter(
        (item: any) =>
          !search ||
          String(item.abbreviation || '').toLowerCase().includes(search) ||
          String(item.insurer || '').toLowerCase().includes(search)
      )
      .sort((a: any, b: any) =>
        String(a.abbreviation || '').localeCompare(
          String(b.abbreviation || '')
        )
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
      this.claimForm.patchValue({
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
    const insurerAbbreviation = this.claimForm.get('insurerAbbreviation')?.value;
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
            this.allOffices = res.data;
            this.filteredOffices = [...this.allOffices];
            this.officeSearchControl.setValue('');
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

  this.claimForm.patchValue({
    deputingOfficeName: selectedOffice.office_name,
    deputingOfficeAddress: formattedAddress
  });

    }
    this.officeSearchControl.setValue('');
  }

  onUnderwritingOfficeCodeInputClick(): void {
    const insurerAbbreviation = this.claimForm.get('insurerAbbreviation')?.value;
    if (insurerAbbreviation && this.allUnderwritingOffices.length === 0) {
      this.fetchUnderwritingOfficeCodeData(insurerAbbreviation);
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

  this.claimForm.patchValue({
    underwritingOfficeName: selectedOffice.office_name,
    underwritingOfficeAddress: formattedAddress
  });
}
    this.underwritingOfficeSearchControl.setValue(''); // Reset search after selection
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
      this.claimForm.patchValue({
        surveyLocationName: selectedWorkshop.workshop_name,
        surveyLocationAddress: formattedAddress,
        surveyLocationMobile: selectedWorkshop.phnNo || '',
        surveyLocationEmail: selectedWorkshop.email || '',
        surveyLocationGST: selectedWorkshop.gstn || ''
      });
    }
  }

  /**
   * The API DTO uses primitive long for these fields, so "" cannot be
   * deserialized (it produces a 400 Bad Request). Empty values are omitted,
   * numeric IDs are preserved as strings, and dates are sent as yyyy-MM-dd
   * to avoid timezone shifts.
   */
  private buildBasicDetailsPayload(formData: any): any {
    const payload: any = { ...formData };

    const integerFields = [
      'addharNo',
      'accountNo',
      'insuredMobile',
      'surveyLocationMobile',
      'estimateAmount',
      'provisionAmount'
    ];

    for (const key of integerFields) {
      const raw = payload[key];

      if (raw === '' || raw === null || raw === undefined) {
        delete payload[key];
        continue;
      }

      const digits = String(raw).replace(/\D/g, '');

      if (!digits) {
        delete payload[key];
        continue;
      }

      if (key === 'accountNo') {
        // PostgreSQL column is bigint; >18 digits cannot be stored.
        if (digits.length > 18) {
          console.warn(
            'Account number has more than 18 digits and cannot be stored in the backend; it was not sent.'
          );
          delete payload[key];
          continue;
        }

        // Send as a string so 18-digit values keep full precision; Jackson
        // converts it to long.
        payload[key] = digits;
        continue;
      }

      payload[key] = Number(digits);
    }

    for (const key of [
      'branchId',
      'surveyorRegId',
      'officerRegId',
      'insuranceClaimId'
    ]) {
      if (
        payload[key] === '' ||
        payload[key] === null ||
        payload[key] === undefined
      ) {
        delete payload[key];
        continue;
      }

      payload[key] = Number(payload[key]);
    }

    for (const key of [
      'dateOfIntimation',
      'dateOfloss',
      'policyStartDate',
      'policyEndDate',
      'surveyorAppointedDate',
      'expectedDateOfCompletionOfRepair'
    ]) {
      if (payload[key]) {
        payload[key] = this.toLocalDateOnly(payload[key]);
      }
    }

    return payload;
  }

  private toLocalDateOnly(value: any): string | null {
    if (!value) {
      return null;
    }

    const date = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  onAccountNumberInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '');

    if (digits !== input.value) {
      input.value = digits;
      this.claimForm.get('accountNo')?.setValue(digits);
    }
  }

  onSubmit(): void {
    if (this.claimForm.valid) {
      // Policy coverage is shown as a warning popup only; it must not block
      // saving a no-claim report.
      const formData = { ...this.claimForm.value };
      // 2. OVERRIDE FOR INDIVIDUAL SURVEYOR - Force assign to self!
      if (this.role === 'Individual Surveyor' || this.roleId.includes('010')) {
        formData.surveyor = localStorage.getItem('fullName') || 'Self';
        formData.surveyorEmail = this.userId;
        formData.assignTo = this.userId;
        formData.selfSurvey = true;
      }
      const payload = this.buildBasicDetailsPayload(formData);
      const proceedSave = () => {

        this.service
          .postService(this.apiConstant.Basic_save_Details, payload)
          .subscribe(
            (res: any) => {

              if (res.httpStatus === 'OK') {

                const refNo = res?.data?.referenceNo || '';
                this.rowData = res.data;

                this.linkSurveyor();

                this.saveLinksToDB();

                const dialogRef = this.dialog.open(ConfirmDialogComponent, {
                  data: {
                    action: 'success',
                    message: `Reference No: ${refNo}\n\nData saved successfully.`
                  },
                  panelClass: 'custom-dialog-container'
                });

                dialogRef.afterClosed().subscribe(() => {
                  this.resetForm();
                   this.route.navigate(['/dashboard']); //Abhi
                });

              } else {

                this.datasave = false;

                this.openConfirmationPopup(
                  'error',
                  'Failed to save data. Please try again.'
                );
              }
            },
            (error: any) => {

              console.error('Error during API call:', error);

              this.openConfirmationPopup(
                'error',
                'Something went wrong with the API call.'
              );
            }
          );
      };

      proceedSave();

    } else {
  this.claimForm.markAllAsTouched();

  const intimationControl = this.claimForm.get('dateOfIntimation');
  intimationControl?.markAsTouched();
  intimationControl?.updateValueAndValidity({ emitEvent: false });
  this.claimForm.updateValueAndValidity();

  if (this.claimForm.get('dateOfIntimation')?.hasError('intimationBeforeLoss')) {
    this.openConfirmationPopup(
      'warning',
      'Date of Intimation cannot be before Date of Loss.'
    );
  } else if (this.claimForm.get('accountNo')?.hasError('pattern')) {
    this.openConfirmationPopup(
      'warning',
      'Account Number must be 9–18 digits (numbers only). Please correct it before saving.'
    );
  } else {
    this.openConfirmationPopup(
      'warning',
      'Please fill all required fields correctly.'
    );
  }
}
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

  calculateAge(startDate: Date): string {
    const validityDate = new Date(startDate);
    validityDate.setFullYear(validityDate.getFullYear() + 1);
    validityDate.setDate(validityDate.getDate() - 1);
    validityDate.setHours(23, 59, 59, 999);
    return (
      validityDate.toLocaleDateString() +
      ' ' +
      validityDate.toLocaleTimeString()
    );
  }

  resetForm() {
  this.claimForm.reset();
  this.claimForm.patchValue(
    {
      surveyType: 'final',
      department: 'Motor',
      natureOfLoss: 'Accidental',
      selfSurvey: false
    },
    { emitEvent: false }
  );

  // Clear selected dropdown values
  this.selectedBranch = null;
  this.selectedSurveyor = null;
  this.selectedAssistant = null;

  // Clear dependent dropdown options
  this.surveyorList = [];
  this.assistantList = [];

  this.isWithinStart7Days = false;
  this.isWithinEnd7Days = false;
  this.filteredInsurers = [];
  this.allOffices = [];
  this.filteredOffices = [];
  this.allUnderwritingOffices = [];
  this.filteredUnderwritingOffices = [];
  this.filteredWorkshops = [];
  this.hasFetchedWorkshops = false;
}

  toUpperCase(controlName: string) {
    const control = this.claimForm.get(controlName);
    if (control) {
      const value = control.value?.toUpperCase() || '';
      control.setValue(value, { emitEvent: false });
    }
  }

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
          // NEW FIX: Skip warning for Individual Surveyor
          if (this.role === 'Individual Surveyor' || this.roleId.includes('010')) {
            console.log('Individual Surveyor has no branch, skipping warning.');
          } else {
            this.openConfirmationPopup('warning', 'No Branch Register for this company, Please register a branch.');
          }
          console.log('no branch data found');
        }
      },
      (error) => {
        // Also skip the error popup for Individual Surveyors if the API fails entirely
        if (this.role === 'Individual Surveyor' || this.roleId.includes('010')) {
          console.log('Individual Surveyor branch API error bypassed.');
        } else {
          this.openConfirmationPopup('error', 'Issue in branch API.');
        }
      }
    );
  }
  onBranchChange(event: any): void {
    const selectedBranch = event.value;
     this.selectedBranch = selectedBranch;
    if (selectedBranch) {
      this.claimForm.get('branch')?.setValue(selectedBranch.branchName);
      this.claimForm.get('branchId')?.setValue(selectedBranch.branchGenId);
      console.log('Selected Branch:', this.claimForm.get('branch')?.value);
      // Change -- Aman -- Start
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
      this.claimForm.get('branch')?.setValue('');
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
     this.selectedSurveyor = selectedSurveyor;
    if (selectedSurveyor) {
      this.claimForm.get('surveyor')?.setValue(selectedSurveyor.fullName);
      this.claimForm.get('surveyorEmail')?.setValue(selectedSurveyor.emailId);
      this.claimForm.get('surveyorRegId')?.setValue(selectedSurveyor.regId);
      console.log('Selected Surveyor:', this.claimForm.get('surveyor')?.value);
    } else {
      this.claimForm.get('surveyor')?.setValue('');
    }
  }

  //kishore email extract start

  // ========== VOICE CAPTURE METHODS Abhi START ==========

openVoiceCapture(): void {
  this.voiceCaptureOpen = true;
  this.voiceError = '';
}

closeVoiceCapture(): void {
  this.stopVoiceCapture();
  this.voiceCaptureOpen = false;
}

startVoiceCapture(): void {
  const browserWindow: any = window as any;

  const SpeechRecognition =
    browserWindow.SpeechRecognition ||
    browserWindow.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    this.voiceError =
      'Speech recognition is not supported. Please use Google Chrome.';
    return;
  }

  if (this.isVoiceListening) {
    return;
  }

  this.voiceError = '';
  this.finalVoiceTranscript = this.voiceText;

  this.speechRecognition = new SpeechRecognition();

  this.speechRecognition.lang = this.voiceLanguage;
  this.speechRecognition.continuous = true;
  this.speechRecognition.interimResults = true;

  this.speechRecognition.onstart = () => {
    this.isVoiceListening = true;
  };

  this.speechRecognition.onresult = (event: any) => {
    let interimTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;

      if (event.results[i].isFinal) {
        this.finalVoiceTranscript += transcript + ' ';
      } else {
        interimTranscript += transcript;
      }
    }

    this.voiceText =
      this.finalVoiceTranscript + interimTranscript;
  };

  this.speechRecognition.onerror = (event: any) => {
    this.voiceError =
      event.error === 'not-allowed'
        ? 'Microphone permission denied. Please allow microphone access.'
        : 'Voice recognition error: ' + event.error;

    this.isVoiceListening = false;
  };

  this.speechRecognition.onend = () => {
    this.isVoiceListening = false;
  };

  try {
    this.speechRecognition.start();
  } catch (error) {
    console.error('Voice capture error:', error);
    this.voiceError = 'Unable to start microphone. Please try again.';
    this.isVoiceListening = false;
  }
}

stopVoiceCapture(): void {
  if (this.speechRecognition) {
    try {
      this.speechRecognition.stop();
    } catch (error) {
      console.warn('Voice stop error:', error);
    }
  }

  this.isVoiceListening = false;
}

clearVoiceText(): void {
  this.voiceText = '';
  this.finalVoiceTranscript = '';
}

onVoiceTextChange(value: string): void {
  this.voiceText = value;
  this.finalVoiceTranscript = value;
  this.voiceError = '';
}

get voiceWordCount(): number {
  return this.voiceText.trim()
    ? this.voiceText.trim().split(/\s+/).length
    : 0;
}

copyVoiceText(): void {
  if (!this.voiceText.trim()) {
    this.openConfirmationPopup(
      'warning',
      'No text available to copy.'
    );
    return;
  }

  navigator.clipboard.writeText(this.voiceText)
    .then(() => {
      this.openConfirmationPopup(
        'success',
        'Text copied successfully.'
      );
    })
    .catch(() => {
      this.openConfirmationPopup(
        'error',
        'Unable to copy text.'
      );
    });
}

// ========== VOICE CAPTURE METHODS Abhi END ==========


fillDetailsFromVoice(): void {
  if (!this.voiceText.trim()) {
    this.openConfirmationPopup(
      'warning',
      'Please speak or enter some details first.'
    );
    return;
  }

  const result = this.emailExtractor.parse(this.voiceText);
  console.log('VOICE INPUT:', this.voiceText);
console.log('VOICE PARSER RESULT:', result);
console.table(result?.fields ?? []);

  if (!result || !result.fields?.length) {
    this.openConfirmationPopup(
      'warning',
      'Unable to extract claim details from voice text.'
    );
    return;
  }

  // Shared mapping used by both the clipboard and voice paths.
  const mapping = this.intimationFieldMapping;
  const dateControls = this.intimationDateControls;

  const extracted: Record<string, string> = {};

  for (const field of result.fields) {
    if (typeof field.value === 'string' && field.value.trim()) {
      extracted[field.key] = field.value.trim();
    }
  }

// Voice-specific fallback extraction.
// The existing email parser remains unchanged.
const voiceText = this.voiceText.trim();

const captureVoiceValue = (pattern: RegExp): string => {
  return voiceText.match(pattern)?.[1]?.trim() || '';
};

// Extract time of loss.
if (!extracted['timeOfLoss']) {
  extracted['timeOfLoss'] = captureVoiceValue(
    /\b(?:time\s+of\s+loss|loss\s+time)\s*(?:was|is|at|:)?\s*(\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?))\b/i
  );
}

// Extract policy number.
if (!extracted['policyNumber']) {
  extracted['policyNumber'] = captureVoiceValue(
    /\bpolicy\s+(?:number|no\.?)\s*(?:is|:)?\s*([A-Z0-9/-]+)/i
  );
}

// Extract claim number.
if (!extracted['claimNumber']) {
  extracted['claimNumber'] = captureVoiceValue(
    /\bclaim\s+(?:number|no\.?)\s*(?:is|:)?\s*([A-Z0-9/-]+)/i
  );
}

// Extract vehicle registration number.
if (!extracted['vehicleNumber']) {
  extracted['vehicleNumber'] = captureVoiceValue(
    /\b(?:vehicle|registration|reg)\s+(?:number|no\.?)\s*(?:is|:)?\s*([A-Z0-9 -]+)/i
  ).replace(/[.,]+$/, '').trim();
}

// Extract insured name.
if (!extracted['insuredName']) {
  extracted['insuredName'] = captureVoiceValue(
    /\b(?:insured\s+name|name\s+of\s+insured)\s*(?:is|:)?\s*([^,.;]+)/i
  );
}

// Extract mobile number.
if (!extracted['mobileNumber']) {
  extracted['mobileNumber'] = captureVoiceValue(
    /\b(?:mobile|phone|contact)\s+(?:number|no\.?)\s*(?:is|:)?\s*(\d{10})\b/i
  );
}

// Extract estimated loss.
if (!extracted['estimatedLoss']) {
  extracted['estimatedLoss'] = captureVoiceValue(
    /\b(?:estimated\s+loss|loss\s+amount|estimate)\s*(?:is|of|:)?\s*(?:₹|rs\.?)?\s*([\d,]+(?:\.\d+)?)/i
  );
}

console.log('VOICE FALLBACK EXTRACTION:', extracted);


  // Same insurer abbreviation extraction used by email parser
  const brokerOffice = extracted['brokerAndIssuingOffice'] || '';

  if (brokerOffice) {
    const issuingOfficePart = brokerOffice.split('/').pop()?.trim() || '';
    const abbreviationMatch = issuingOfficePart.match(/\b[A-Z]{2,8}\b/);

    if (abbreviationMatch) {
      extracted['insurerAbbreviation'] = abbreviationMatch[0];
    }
  }

  // Extract policy start and end dates if provided as a period
  const policyPeriod = extracted['policyPeriod'];

  if (policyPeriod) {
    const periodMatch = policyPeriod.match(
      /(\d{1,2}[-/][A-Za-z]{3}[-/]\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{4})\s+to\s+(\d{1,2}[-/][A-Za-z]{3}[-/]\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{4})/i
    );

    if (periodMatch) {
      extracted['policyStartDate'] = periodMatch[1];
      extracted['policyEndDate'] = periodMatch[2];
    }
  }

  if (extracted['aadhaarNumber']) {
    extracted['aadhaarNumber'] =
      extracted['aadhaarNumber'].replace(/\s/g, '');
  }

  const patch: Record<string, any> = {};

  for (const [sourceKey, targetKey] of Object.entries(mapping)) {
    let value = extracted[sourceKey];

    if (
      !value ||
      (!this.claimForm.get(targetKey) &&
        !this.specialIntimationTargets.has(targetKey))
    ) {
      continue;
    }

    if (dateControls.includes(targetKey)) {
      const parsedDate = this.parseEmailDate(value);

      if (!parsedDate) {
        continue;
      }

      patch[targetKey] = parsedDate;
      continue;
    }

    if (
      targetKey === 'estimateAmount' ||
      targetKey === 'provisionAmount'
    ) {
      const numericValue = Number(
        value.replace(/[,\s₹]/g, '')
      );

      if (!Number.isFinite(numericValue) || numericValue < 0) {
        continue;
      }

      value = String(Math.round(numericValue));
    }

    patch[targetKey] = value;
  }

  this.normalizeIntimationPatch(patch, extracted);

  if (Object.keys(patch).length === 0) {

  // First close the Voice to Text popup.
  this.closeVoiceCapture();

  // Then display the warning.
  this.openConfirmationPopup(
    'warning',
    'No matching claim details found. Please enter valid claim information and try again.'
  );

  return;
}

  // Store extracted values temporarily.
// Do not update the actual form yet.
this.pendingEmailPatch = { ...patch };

// Prepare read-only preview.
this.pendingEmailPreview = Object.entries(patch).map(
  ([controlName, value]) => ({
    label: this.emailFieldLabels[controlName] || controlName,
    value: value instanceof Date
      ? value.toLocaleDateString('en-GB')
      : String(value)
  })
);

// Close Voice popup.
this.closeVoiceCapture();

// Open existing confirmation preview popup.
this.showEmailPreview = true;

this.emailExtractError = '';
this.emailExtractSuccess = '';

  console.log('Voice extracted fields:', extracted);
  console.log('Voice form patch:', patch);
}


private emailSuccessTimer: ReturnType<typeof setTimeout> | undefined;

// Fetch copied email and extract fields locally in Angular.
async extractEmailAndFillForm(): Promise<void> {
  if (this.isExtractingEmail) {
    return;
  }

  this.isExtractingEmail = true;
  this.emailExtractError = '';
  this.emailExtractSuccess = '';
  this.showEmailPreview = false;
  this.pendingEmailPatch = {};
  this.pendingEmailPreview = [];

  try {
    // Read the email copied to the clipboard.
    const emailText = await navigator.clipboard.readText();

    if (!emailText.trim()) {
      this.openConfirmationPopup('warning','No email content found. Please copy the correct insurance claim email and try again.');
      return;
    }
    

    // Run the parser locally. No HTTP request is made.
    
    const result = this.emailExtractor.parse(emailText);

    const extracted: Record<string, string> = {};

    // Collect only fields containing actual values.
    for (const field of result.fields ?? []) {
     if (typeof field.value === 'string' && field.value.trim()) {
      extracted[field.key] = field.value.trim();
  }
  }
  // Extract insurer abbreviation from the issuing-office part.
// Example: Ace Insurance Brokers Pvt Ltd / UIICL NEW DELHI
const brokerOffice = extracted['brokerAndIssuingOffice'] || '';

if (brokerOffice) {
  const issuingOfficePart = brokerOffice.split('/').pop()?.trim() || '';

  const abbreviationMatch = issuingOfficePart.match(
    /\b[A-Z]{2,8}\b/
  );

  if (abbreviationMatch) {
    extracted['insurerAbbreviation'] = abbreviationMatch[0];
  }
}

const subjectMatterMatch = result.text.match(
  /^\s*[-*]\s*Subject\s*:\s*([A-Z0-9-]+)\s*$/im
);

if (subjectMatterMatch) {
  extracted['subjectMatter'] = subjectMatterMatch[1].trim();
}
if (extracted['aadhaarNumber']) {
  extracted['aadhaarNumber'] =
    extracted['aadhaarNumber'].replace(/\s/g, '');
}
// Split combined Policy Period into Start Date and End Date.
const policyPeriod = extracted['policyPeriod'];

if (policyPeriod) {
  const periodMatch = policyPeriod.match(
    /(\d{1,2}[-/][A-Za-z]{3}[-/]\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{4})\s+to\s+(\d{1,2}[-/][A-Za-z]{3}[-/]\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{4})/i
  );

  if (periodMatch) {
    extracted['policyStartDate'] = periodMatch[1];
    extracted['policyEndDate'] = periodMatch[2];
  }
}
    // Map extracted field keys to existing Angular form controls.
    const mapping = this.intimationFieldMapping;
    const dateControls = this.intimationDateControls;

    const patch: Record<string, any> = {};

    for (const [sourceKey, targetKey] of Object.entries(mapping)) {
      let value = extracted[sourceKey];

       // Skip empty values and controls that do not exist.
       if (
         !value ||
         (!this.claimForm.get(targetKey) &&
           !this.specialIntimationTargets.has(targetKey))
       ) {
         continue;
       }

        // Remove commas, spaces and currency symbols from amounts.
       if (targetKey === 'estimateAmount') {
  const numericValue = Number(
    String(value).replace(/[,\s₹]/g, '')
  );

  if (!Number.isFinite(numericValue) || numericValue < 0) {
    continue;
  }

  value = String(Math.round(numericValue));
}

      if (dateControls.includes(targetKey)) {
        const parsedDate = this.parseEmailDate(value);

        if (!parsedDate) {
          console.warn(
            `Could not parse ${sourceKey}:`,
            value
          );
          continue;
        }

        patch[targetKey] = parsedDate;
      } else {
        patch[targetKey] = value;
      }
    }

    this.normalizeIntimationPatch(patch, extracted);

    // Do not open an empty preview.
    if (Object.keys(patch).length === 0) {
      this.openConfirmationPopup('warning','Unable to extract claim details. Please copy the correct insurance claim email and try again.');
      return;
    }

    // Prepare preview data without modifying the form.
    this.pendingEmailPatch = { ...patch };

    // Store only the fields that can be safely auto-filled.
    this.pendingEmailPatch = { ...patch };

    // Preview only the fields that will actually be written to the form.
    this.pendingEmailPreview = Object.entries(patch).map(
      ([controlName, value]) => ({
        label: this.emailFieldLabels[controlName] || controlName,
        value:
          value instanceof Date
            ? value.toLocaleDateString('en-GB')
            : String(value)
      })
    );

    // Display the Yes/No confirmation popup.
    this.showEmailPreview = true;
    this.emailExtractError = '';
    this.emailExtractSuccess = '';

    console.log('Local extraction result:', result);
    console.log('Fields awaiting confirmation:', patch);

  } catch (error) {
    console.error('Email extraction failed:', error);

    this.openConfirmationPopup('error','Unable to process the copied email. Please try again.');

  } finally {
    // Always reset the loading indicator.
    this.isExtractingEmail = false;
  }
}
private selectInsurerFromEmail(abbreviation: string): void {
  if (!abbreviation) return;

  this.service
    .getService(this.apiConstant.Basic_Abbreviation, abbreviation)
    .subscribe({
      next: (res: any) => {
        if (res.httpStatus !== 'OK' || !res.data?.length) {
          console.warn('Insurer abbreviation not found:', abbreviation);
          return;
        }

        const selectedInsurer = res.data.find(
          (item: any) =>
            item.abbreviation?.toUpperCase() === abbreviation.toUpperCase()
        );

        if (!selectedInsurer) {
          console.warn('Exact insurer abbreviation not found:', abbreviation);
          return;
        }

        this.filteredInsurers = [selectedInsurer];

        this.claimForm.get('insurerAbbreviation')?.setValue(
          selectedInsurer.abbreviation
        );

        // Reuse your existing selection logic.
        // This automatically fills Insurer Name.
        this.onAbbreviationSelected({
          option: {
            value: selectedInsurer.abbreviation
          }
        });

        console.log('Insurer selected:', selectedInsurer);
      },
      error: (error: any) => {
        console.error('Insurer lookup failed:', error);
      }
    });
}

/**
 * Normalise extracted values to the exact values the form controls and
 * validators expect. This is what makes fuzzy labels usable: the parser can
 * return "coler", "MOTOR", "self survey" etc., and the form still receives a
 * valid option/value.
 */
private normalizeIntimationPatch(
  patch: Record<string, any>,
  extracted: Record<string, string>
): void {
  if (patch['department']) {
    const match = this.departments.find((department) =>
      this.fuzzyTextMatch(department.serviceName, patch['department'])
    );

    if (match) {
      patch['department'] = match.serviceName;
    } else if (this.departments.length) {
      delete patch['department'];
    }
  }

  if (patch['surveyType']) {
    const text = String(patch['surveyType']).toLowerCase();

    if (text.includes('self')) {
      patch['surveyType'] = 'other';
      patch['selfSurvey'] = true;
    } else if (text.includes('spot')) {
      patch['surveyType'] = 'spot';
    } else if (text.includes('final')) {
      patch['surveyType'] = 'final';
    } else if (text.includes('other')) {
      patch['surveyType'] = 'other';
    } else {
      delete patch['surveyType'];
    }
  }

  if ('selfSurvey' in patch) {
    // The control is a checkbox; never assign the string "No".
    patch['selfSurvey'] = /yes|true|checked|self/i.test(
      String(patch['selfSurvey'] ?? '')
    );
  } else if (/self|yes|true/i.test(String(extracted['selfSurvey'] ?? ''))) {
    patch['selfSurvey'] = true;
  }

  if (patch['natureOfLoss']) {
    const text = String(patch['natureOfLoss']).toLowerCase();

    if (text.includes('theft')) {
      patch['natureOfLoss'] = 'Theft';
    } else if (text.includes('fire')) {
      patch['natureOfLoss'] = 'Fire';
    } else if (
      text.includes('accident') ||
      text.includes('collision') ||
      text.includes('damage')
    ) {
      patch['natureOfLoss'] = 'Accidental';
    } else if (text.includes('other')) {
      patch['natureOfLoss'] = 'Others';
    } else {
      delete patch['natureOfLoss'];
    }
  }

  if (patch['insuredMobile']) {
    patch['insuredMobile'] = String(patch['insuredMobile'])
      .replace(/\D/g, '')
      .slice(-10);
  }

  if (patch['surveyLocationMobile']) {
    patch['surveyLocationMobile'] = String(patch['surveyLocationMobile'])
      .replace(/\D/g, '')
      .slice(-10);
  }

  if (patch['addharNo']) {
    patch['addharNo'] = String(patch['addharNo'])
      .replace(/\D/g, '')
      .slice(0, 12);
  }

  for (const key of ['panNo', 'gstNo', 'surveyLocationGST']) {
    if (patch[key]) {
      patch[key] = String(patch[key]).replace(/\s/g, '').toUpperCase();
    }
  }

  if (patch['insurerAbbreviation']) {
    patch['insurerAbbreviation'] = String(patch['insurerAbbreviation'])
      .trim()
      .toUpperCase();
  }

  if (patch['panNo'] && !/^[A-Z]{5}\d{4}[A-Z]$/.test(patch['panNo'])) {
    delete patch['panNo'];
  }

  if (patch['addharNo'] && !/^\d{12}$/.test(patch['addharNo'])) {
    delete patch['addharNo'];
  }

  if (patch['insuredMobile'] && !/^\d{10}$/.test(patch['insuredMobile'])) {
    delete patch['insuredMobile'];
  }
}

private fuzzyText(value: any): string {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

private fuzzyTextMatch(left: any, right: any): boolean {
  const a = this.fuzzyText(left);
  const b = this.fuzzyText(right);

  if (!a || !b) {
    return false;
  }

  return a === b || a.includes(b) || b.includes(a);
}

/**
 * Selects are bound to objects, not free text. Try to resolve extracted
 * names against the lists already available to the form, and let the
 * existing change handlers set the dependent fields.
 */
private applyLookupSelections(formPatch: Record<string, any>): void {
  const branchText = formPatch['branch'];
  delete formPatch['branch'];

  const surveyorText = formPatch['surveyor'];
  delete formPatch['surveyor'];

  const assistantText = formPatch['assistantName'];
  delete formPatch['assistantName'];

  if (branchText) {
    const match = this.branchIdList.find((branch) =>
      this.fuzzyTextMatch(branch.branchName, branchText)
    );

    if (match) {
      this.onBranchChange({ value: match });
    }
  }

  if (surveyorText) {
    const match = this.surveyorList.find((surveyor) =>
      this.fuzzyTextMatch(surveyor.fullName, surveyorText)
    );

    if (match) {
      this.onSurveyorChange({ value: match });
    }
  }

  if (assistantText) {
    const match = this.assistantList.find((assistant) =>
      this.fuzzyTextMatch(assistant.fullName, assistantText)
    );

    if (match) {
      this.onAssistantChange({ value: match });
    }
  }
}

// Called when the user clicks "Yes, Auto-fill".
confirmEmailAutoFill(): void {
  if (
    !this.showEmailPreview ||
    Object.keys(this.pendingEmailPatch).length === 0
  ) {
    return;
  }

  const fieldsToFill = Object.keys(this.pendingEmailPatch);
  const count = fieldsToFill.length;

  // Fill the existing Angular form only after confirmation.
  const emailAbbreviation =
  this.pendingEmailPatch['insurerAbbreviation'];

const formPatch = { ...this.pendingEmailPatch };

// Resolve the abbreviation through the existing lookup; keep any parsed
// insurer name as a fallback when the abbreviation is missing or unresolved.
delete formPatch['insurerAbbreviation'];

this.applyLookupSelections(formPatch);

this.claimForm.patchValue(formPatch);

// Automatically select insurer through the existing API.
if (emailAbbreviation) {
  this.selectInsurerFromEmail(emailAbbreviation);
}
  this.claimForm.updateValueAndValidity();

  this.showEmailPreview = false;
  this.emailExtractError = '';

  // Clear any previous success-message timer.
  if (this.emailSuccessTimer) {
    clearTimeout(this.emailSuccessTimer);
  }

  this.emailExtractSuccess =
    `Successfully filled ${count} field${count === 1 ? '' : 's'}.`;

  // Automatically hide the success message after 3 seconds.
  this.emailSuccessTimer = setTimeout(() => {
    this.emailExtractSuccess = '';
    this.emailSuccessTimer = undefined;
  }, 3000);

  this.pendingEmailPatch = {};
  this.pendingEmailPreview = [];

  console.log('Auto-filled form controls:', fieldsToFill);
}


// Called when the user clicks "No, Cancel".
cancelEmailAutoFill(): void {
  this.showEmailPreview = false;
  this.pendingEmailPatch = {};
  this.pendingEmailPreview = [];
}


// Supports dates such as 27-OCT-26, 27/10/2026 and 27-10-2026.
private parseEmailDate(value: string): Date | null {
  const months: Record<string, number> = {
    JAN: 0, FEB: 1, MAR: 2, APR: 3,
    MAY: 4, JUN: 5, JUL: 6, AUG: 7,
    SEP: 8, OCT: 9, NOV: 10, DEC: 11
  };

  const match = value.trim().match(
    /^(\d{1,2})[-/ ]([A-Za-z]{3}|\d{1,2})[-/ ](\d{2}|\d{4})$/i
  );

  if (!match) {
    return null;
  }

  const day = Number(match[1]);
  const monthText = match[2].toUpperCase();

  const month = /^\d+$/.test(monthText)
    ? Number(monthText) - 1
    : months[monthText];

  let year = Number(match[3]);

  if (year < 100) {
    year += year <= 49 ? 2000 : 1900;
  }

  if (
    !Number.isInteger(month) ||
    month < 0 ||
    month > 11 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  const date = new Date(year, month, day);

  // Reject invalid dates such as 31-Feb-2026.
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

//kishore email extract end

  onAssistantChange(event: any): void {
    const selectedAssistant = event.value;
     this.selectedAssistant = selectedAssistant;
    if (selectedAssistant) {
      this.claimForm.get('officer')?.setValue(selectedAssistant.fullName);
      this.claimForm.get('officerRegId')?.setValue(selectedAssistant.regId);
      // Change -- Aman -- Start
      this.claimForm.get('assistantEmail')?.setValue(selectedAssistant.emailId);
      // Change -- Aman -- End
      console.log('Selected Assistant:', this.claimForm.get('officer')?.value);
    }
  }

  claimNoDuplicateValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) {
        return of(null); // skip if empty
      }

      const request = control.value;

      return this.service.getService(this.apiConstant.checkDuplicateBasicDetails, request).pipe(
        map((res: any) => {
          return res?.httpStatus === 'CONFLICT' ? { duplicateClaimNo: res.message } : null;
        }),
        catchError(() => of(null))
      );
    };
  }

  linkSurveyor(): void {

    this.generatedSurveyLink =
      `${this.apiConstant.linkUrl}/survey` +
      `?vehicleNumber=${this.rowData.asset}` +
      `&companyGenId=${this.rowData.companyGenId}` +
      `&referenceNo=${this.rowData.referenceNo}` +
      `&insuranceGenId=${this.rowData.insuranceClaimId}`;

    console.log('Generated Survey Link:', this.generatedSurveyLink);
  }

  getPhotoWizardLink(): string {

    const baseUrl = this.apiConstant.reactApplicationLink;

    return `${baseUrl}photowizardView` +
      `?assetNumber=${encodeURIComponent(this.rowData.asset || '')}` +
      `&companyGenId=${encodeURIComponent(this.rowData.companyGenId || '')}` +
      `&referenceNo=${encodeURIComponent(this.rowData.referenceNo || '')}` +
      `&insuranceGenId=${encodeURIComponent(this.rowData.insuranceClaimId || '')}` +
      `&applicationType=motor`;
  }

  saveLinksToDB() {

    if (!this.generatedSurveyLink) return;

    const payload = {
      referenceNo: this.rowData.referenceNo,
      surveyLink: this.generatedSurveyLink,
      photoWizardLink: this.getPhotoWizardLink()
    };

    this.service.postService(this.apiConstant.Save_Survey_Links, payload)
      .subscribe({
        next: (res: any) => {
          console.log("Links saved successfully", res);
        },
        error: (err) => {
          console.error("Error saving links", err);
        }
      });
  }

  getDepartment(): void {

    this.service.getService(this.apiConstant.Get_All_Services, "").subscribe(
      (response: any) => {
        if (response.httpStatus === "OK") {
          this.departments = response.data.service
            .filter((item: { serviceId: any }) => item.serviceId !== "105" && item.serviceId !== "106")
            .map((item: { serviceId: any; serviceName: any }) => ({
              serviceId: item.serviceId,
              serviceName: item.serviceName
            }));

        } if (response.httpStatus === "NO_CONTENT") {
          alert('no data found');
        }
      },
      (error) => {
        alert('Issue in api'); // Reset error on API failure
      }
    );
  }

  /////////////////////////////////////// PROXIMITY ALERT LOGIC STARTS HERE
  private proximityPopupShown = false;
private delayIntimationPopupShown = false;
checkProximityAlert(): void {

  const dateOfLoss = this.claimForm.get('dateOfloss')?.value;
  const policyStartDate = this.claimForm.get('policyStartDate')?.value;
  const policyEndDate = this.claimForm.get('policyEndDate')?.value;
  const dateOfIntimation = this.claimForm.get('dateOfIntimation')?.value;


  // =====================================
  // EXISTING PROXIMITY LOGIC
  // =====================================

  if (dateOfLoss && policyStartDate && policyEndDate) {

    const dol = new Date(dateOfLoss);
    const start = new Date(policyStartDate);
    const end = new Date(policyEndDate);

    dol.setHours(0, 0, 0, 0);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const diffStart =
      Math.abs(dol.getTime() - start.getTime()) /
      (1000 * 60 * 60 * 24);

    const diffEnd =
      Math.abs(end.getTime() - dol.getTime()) /
      (1000 * 60 * 60 * 24);

    const isCloseProximity =
      diffStart <= 5 || diffEnd <= 5;

    // popup only once
    if (isCloseProximity && !this.proximityPopupShown) {

      this.proximityPopupShown = true;

      this.openConfirmationPopup(
        'warning',
        'Proximity Alert: The Date of Loss is near the Policy Start/End Date.'
      );
    }

    // reset if user changes to non-proximity date
    if (!isCloseProximity) {
      this.proximityPopupShown = false;
    }
  }


  // =====================================
  // DELAY INTIMATION LOGIC
  // =====================================

  if (dateOfLoss && dateOfIntimation) {

    const lossDate = new Date(dateOfLoss);
    const intimationDate = new Date(dateOfIntimation);

    lossDate.setHours(0, 0, 0, 0);
    intimationDate.setHours(0, 0, 0, 0);

    const diffDays =
      (intimationDate.getTime() - lossDate.getTime()) /
      (1000 * 60 * 60 * 24);

    const isDelayIntimation = diffDays > 7;

    console.log('Date Of Loss:', lossDate);
    console.log('Date Of Intimation:', intimationDate);
    console.log('Delay Days:', diffDays);

    if (
      isDelayIntimation &&
      !this.delayIntimationPopupShown
    ) {

      this.delayIntimationPopupShown = true;

      this.openConfirmationPopup(
        'warning',
        'Delay Intimation Alert: The Date of Intimation is more than 7 days after the Date of Loss.'
      );
    }

    if (!isDelayIntimation) {
      this.delayIntimationPopupShown = false;
    }
  }
}

}