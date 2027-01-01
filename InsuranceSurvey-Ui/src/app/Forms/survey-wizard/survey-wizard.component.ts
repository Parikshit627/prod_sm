////////////////////latest code
import { HttpClient } from '@angular/common/http';
import { TotalLossCalculatorComponent } from '../total-loss-calculator/total-loss-calculator.component';
//import { ChangeDetectorRef, Component, ElementRef, ViewChild } from '@angular/core';
import { ChangeDetectorRef, Component, ElementRef, ViewChild, Input ,ViewContainerRef } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { MatTabChangeEvent, MatTabGroup } from '@angular/material/tabs';
import { DomSanitizer, SafeHtml, SafeResourceUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { debounceTime, lastValueFrom, map, Observable, startWith, Subject, takeUntil } from 'rxjs';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { initialEnd } from '@syncfusion/ej2-angular-richtexteditor';
import { formatDate } from '@angular/common';
import { AssignApprovalDialogComponentComponent } from '../assign-approval-dialog-component/assign-approval-dialog-component.component';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { OnInit } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { AssesmentConclusionComponent } from '../assesment-conclusion/assesment-conclusion.component';
import { LoaderInterceptor } from './../../loader.interceptor';
import { Location } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ViewChildren, QueryList } from '@angular/core';
//import * as XLSX from 'xlsx';
import * as XLSX from 'xlsx-js-style';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { TransportVerificationDialogComponent } from 'src/app/Pages/transport-verification-dialog/transport-verification-dialog.component';
import { APP_CONSTANTS } from 'src/app/Constants/app-constant';
import { ExtractedField } from '../../service/document-ai.service';
import { PhotoViewerComponent } from '../../Pages/photo-viewer/photo-viewer.component';
import { buildReactAuthQuery } from '../../utils/react-auth.util';
//import { TransportVerificationDialogComponent } from '../pages/transport-verification-dialog/transport-verification-dialog.component';
// Note: Verify the file path and Class Name match your project
import { EmailExtractorService } from 'src/app/service/email-extractor/email-extractor.service';
import { PDFDocument } from 'pdf-lib';
@Component({
  selector: 'app-survey-wizard',
  templateUrl: './survey-wizard.component.html',
  styleUrls: ['./survey-wizard.component.scss']
})
export class SurveyWizardComponent implements OnInit {
  isPaintBifurcationEnabled: boolean = false;
  isGenerating: boolean = false;
  // Voice Capture - START abhi
voiceCaptureOpen = false;
isVoiceListening = false;
voiceText = '';
voiceLanguage = 'en-IN';
voiceError = '';

private speechRecognition: any = null;
private finalVoiceTranscript = '';
// Voice Capture - END abhi
  @ViewChild('commercialConclusionRef') commercialConclusion!: AssesmentConclusionComponent;
  @ViewChildren('tableInput') tableInputs!: QueryList<ElementRef>;
  // Add this property at the top of your class
  defaultConclusionRemark: string = `Accordingly, and on the basis of the information gathered during the survey, we submit the spot report for your kind reference. Indemnification is recommended, subject to the terms and conditions of the policy. `;
@ViewChild('partsLabourComponent')
partsLabourComponent: any;

@ViewChild('ilaApproval')
ilaApproval: any;
  defaultNotes: string[] = [
    'Vehicle Re-inspected by undersigned & photographs of same attached with report.',
    'If Painting allowed, is as per the guidelines of the insurance and regular market practice.',
    'Bills of repair/replacement checked & enclosed herewith alongwith receipt.',
    'The loss faced by insured vehicle was arisen proximately caused by Insured peril.',
    'None of the exclusions under Insurance found involved.',
    'Salvage is the property of the insurance co. or depends on the decision of the company.'
  ];
  public finalconclusionForm!: FormGroup;
  @ViewChild('tabGroup') tabGroup!: MatTabGroup;
  @ViewChild('editor', { static: false }) editorRef!: ElementRef;
  @ViewChild('pdfTable', { static: false }) pdfTable!: ElementRef; // Reference to the invoice container
  policyForm!: FormGroup;
  vehicleForm!: FormGroup;
  driverParticularsForm!: FormGroup;
  lossDetailsForm!: FormGroup;
  estAndBillForm!: FormGroup;
  assemblyForm!: FormGroup;
  metalCalculation!: FormGroup;
  // spot:boolean =true;
  apiConstant = API_PATH;
  liveVerificationUrl: SafeResourceUrl | null = null;
  appConstant = APP_CONSTANTS;
  services: string[] = [];
  intimationDetails: any;
  companyGenId: any;
  insurenceGenId: any;
  vehicleNumber: any;
  userName: any;
  fullName: any;
  damageDetails!: FormGroup;
  labourForm!: FormGroup;
  conclusionForm!: FormGroup;
  pannelCalculation!: FormGroup;
  mediaFiles: { file: File; preview: string }[] = [];
  documentFiles: any[] = [];
  remarks: string = '';
  remarksForm!: FormGroup;
  previewDocument: any = null;
  sanitizedUrl: SafeResourceUrl | null = null;
  partTypes: string[] = [];
  wizardView: any;
  validUpto: any;
  referenceNo: any;
 idv: any = '';
  today: Date = new Date();
  deputingOfficeName: any;
  deputingOfficeAddress: any;
  insuredName: any;
  policyNo: any;
  claimNo: any;
  chassisNo: any;
  motorNo: any;
  makeVariant: any;
  model: any;
  dateOfLoss: any;
  workshop: any;
  dealerType: any;
  insurer: any;
  grossLossAmount: number = 0;
  grossLossDep: number = 0;
  grossLossGst: number = 0;
  pendingApiCalls: number = 0; // Track pending API calls
  loadConclusion: boolean = true;

  labourPaintTotal: number = 0;         // Formerly subTotal
  finalTotalEstimate: number = 0;       // Formerly totalEstimate
  mobileViewDetails: any;
  hpa: any;
  asPerPolicy: any;
  claimSr: any;
  comment: any;
  company: any;
  variant: any;
  fuel: any;
  cubicCap: any;
  seatingCapacity: any;
  ladenWt: any;
  unladenWt: any;
  colour: any;
  preAccident: any;
  permitAuthorization: any;
  taxUpto: any;
  //
  permitType: any;
  //
  permitValidity: any;
  fitnessUpto: any;
  pucc: any;
  remark: any;
  dor: any;
  ownerSr: any;
  areaOfOperation: any;
  bodyType: any;
  vehicleType: any;
  driverName: any;
  selectedTabIndex: number = 0; // Added to fix Property 'selectedTabIndex' error
  regAbbreviation: any;
  page: number = 0;
  size: number = 5;
  hasMoreData: boolean = true;
  dateofintimation: any;
  insurerName: any;
  insurerAbbreviation: any;
  deputingOfficeFull: any;
  hasMoreImages = false;
  hasMoreDocs = false;

  pageImages: number = 0;
  pageDocs: number = 0;
  currentIndex: number = 0;

  mediaTabIndex: number = 0;

  showMediaSection = true;
  showBottomPhotoViewer = false;
  commonInterfaceDate: any;

  //kishore start for file uploads
  policyFile: File | null = null;
  vehicleFile: File | null = null;
  driverFile: File | null = null;

private aiDocumentsLoaded = false;

// Called when documents are uploaded or deleted in Photo Viewer.
refreshAiDocuments(): void {
  this.loadExistingAiDocuments();
}
private loadExistingAiDocuments(): void {
  // Clear stale files before loading the latest saved documents.
  this.policyFile = null;
  this.vehicleFile = null;
  this.driverFile = null;
  const companyGenId = localStorage.getItem('companyGenId');
  const insurenceGenId = localStorage.getItem('insurenceGenId');
  const vehicleNumber = localStorage.getItem('asset');
  const referenceNo = localStorage.getItem('referenceNo');

  if (!companyGenId || !insurenceGenId || !vehicleNumber || !referenceNo) {
    console.warn('Missing survey details for AI document loading');
    return;
  }

  const url =
    `${this.apiConstant.finalDocumentView}` +
    `?companyGenId=${encodeURIComponent(companyGenId)}` +
    `&insurenceGenId=${encodeURIComponent(insurenceGenId)}` +
    `&vehicleNumber=${encodeURIComponent(vehicleNumber)}` +
    `&requestFor=documents`;

  this.service.getService(url).subscribe({
    next: (res: any) => {
      const documents: any[] = Array.isArray(res?.data)
        ? res.data
        : [];

      // Match using the names stored in your document list.
      const findDocument = (aliases: string[]) =>
  documents.find((doc: any) => {
    const name = String(doc?.docName || '')
      .trim()
      .toUpperCase()
      .replace(/\.[^.]+$/, '')
      .replace(/[\s-]+/g, '_');

    return aliases.includes(name) && !!doc?.docUuid;
  });

// Policy Document
const policyDoc = findDocument([
  'POLICY',
  'POLICY_DOCUMENT',
  'INSURANCE_POLICY'
]);

// RC Document
const rcDoc = findDocument([
  'RC',
  'RC_BOOK',
  'RC_CERTIFICATE',
  'REGISTRATION_CERTIFICATE',
  'VEHICLE_RC'
]);

// Driving License
const dlDoc = findDocument([
  'DL',
  'DRIVING_LICENSE',
  'DRIVER_LICENSE',
  'DRIVING_LICENCE'
]);
      if (policyDoc) {
        this.loadAiFile(policyDoc, 'policy');
      }

      if (rcDoc) {
        this.loadAiFile(rcDoc, 'vehicle');
      }

      if (dlDoc) {
        this.loadAiFile(dlDoc, 'driver');
      }

      this.aiDocumentsLoaded = true;

      console.log('AI document matches:', {
        policy: policyDoc?.docName ?? 'Not found',
        vehicleRC: rcDoc?.docName ?? 'Not found',
        driverDL: dlDoc?.docName ?? 'Not found'
      });
    },
    error: (err: any) => {
      console.error('Failed to fetch existing AI documents:', err);
    }
  });
}

private loadAiFile(
  doc: any,
  category: 'policy' | 'vehicle' | 'driver'
): void {
  const referenceNo = localStorage.getItem('referenceNo');

  if (!referenceNo || !doc?.docUuid) {
    return;
  }

  const request =
    `?uuid=${encodeURIComponent(doc.docUuid)}` +
    `&referenceNo=${encodeURIComponent(referenceNo)}` +
    `&uploadType=document`;

  this.service.getService(
    `${this.apiConstant.getFileByReferenceNoAndUid}${request}`
  ).subscribe({
    next: (res: any) => {
      let base64Data = res?.data?.base64Data;

      if (!base64Data) {
        console.warn(`No file content returned for ${doc.docName}`);
        return;
      }

      // Support both plain Base64 and data URLs.
      if (base64Data.includes(',')) {
        base64Data = base64Data.split(',')[1];
      }

      const docType = String(
        res?.data?.docType || doc?.docType || ''
      ).toLowerCase();

      const docName = String(doc?.docName || category).trim();

      const extensionFromName =
        docName.match(/\.([^.]+)$/)?.[1]?.toLowerCase();

      const extension = (
        docType || extensionFromName || 'pdf'
      ).replace(/^\./, '');

      const mimeTypes: Record<string, string> = {
        pdf: 'application/pdf',
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        webp: 'image/webp'
      };

      const mimeType =
        mimeTypes[extension] || 'application/octet-stream';

      try {
        const binary = atob(base64Data.replace(/\s/g, ''));
        const bytes = new Uint8Array(binary.length);

        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }

        const blob = new Blob([bytes], { type: mimeType });

        const fileName = /\.[^.]+$/.test(docName)
          ? docName
          : `${docName}.${extension}`;

        const file = new File([blob], fileName, {
          type: mimeType
        });

        // Set only the matching input.
        switch (category) {
          case 'policy':
            this.policyFile = file;
            break;

          case 'vehicle':
            this.vehicleFile = file;
            break;

          case 'driver':
            this.driverFile = file;
            break;
        }

        // Keep the inspection document model synchronized if present.
        const inspectionDoc = this.inspectionDocuments?.find(
          (item: any) =>
            item.uuid === doc.docUuid ||
            item.type === (
              category === 'policy'
                ? 'POLICY'
                : category === 'vehicle'
                  ? 'RC'
                  : 'DRIVING_LICENSE'
            )
        );

        if (inspectionDoc) {
          inspectionDoc.uuid = doc.docUuid;
          inspectionDoc.fileName = file.name;
          inspectionDoc.file = file;
        }

        console.log(`Loaded ${category} document for AI:`, file.name);
      } catch (error) {
        console.error(`Failed to decode ${category} document`, error);
      }
    },
    error: (err: any) => {
      console.error(`Failed to retrieve ${category} document`, err);
    }
  });
}
  //kishore end for file uploads

  // Dropdown options
  vehicleTypes = ['Private Car', 'Two-Wheeler', 'Commercial', 'Other'];
  colours = ['Red', 'Blue', 'Black', 'White', 'Silver', 'Grey'];
  fuelTypes = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];
  seatingCapacities = ['2', '4', '5', '7', '8', '12'];
  bodyTypes = ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Van', 'Truck'];
  preAccidentOptions = ['Average', 'Good'];
  // Dropdown options as provided
  filteredVehicleTypes!: Observable<string[]>;
  vehicles: any[] = []; // Store full API response
  allCompanies: string[] = []; // Unique companies
  filteredCompanies: string[] = [];
  allModels: string[] = []; // Unique models for selected company
  filteredModels: string[] = [];
  allVariants: any[] = []; // Variants (objects) for selected company and model
  filteredVariants: string[] = [];

  inspectionMediaItems: any[] = [];
  selectedInspectionItems: any[] = [];


  // Filtered observables for autocomplete
  filteredColours!: Observable<string[]>;
  filteredFuelTypes!: Observable<string[]>;
  filteredSeatingCapacities!: Observable<string[]>;
  filteredBodyTypes!: Observable<string[]>;
  filteredPreAccidentOptions!: Observable<string[]>;
  //  filteredWorkshop: any[] = [];
  showToolbar: boolean = false;
  sanitizedFinalObservationsAndFinding: SafeHtml | undefined;
  // Inside SurveyWizardComponent class
  sanitizedConclusionRemark: SafeHtml | undefined; // <--- cursor problem property
  sanitizedFinalObservations: SafeHtml | undefined;
  netLossValue: string = '0.00';
  netDep: string = '0.00';
  netLossValueWithDep: string = '0.00';
  selectedTableControl = new FormControl('parts');
  isLoadingDocuments: boolean = false;

  vechileMasterDetails: {
    model: string;
    variant: string;
    company: string;
    vehicleVariant: string;
    seatingCapacity: string;
    fuel: string;
    cubicCapacity: string;
    type: string;
    ladenWeight: string;
    unladenWeight: string;
  }[] = [];
  filteredOptions: any[] = [];

  filteredVehicles: any[] = [];
  filteredVehicleCompany: any[] = [];
  filteredVehicleType: any[] = [];
  selectedCompany: any;
  selectedType: any;
  partsCalculationApiDetails: any;
  selectedPartType: string = '';
  depreciationOptions: string[] = [];
  selectedDepreciation: string = '';
  materialType: any;
  replaceGst: any;
  towingEstimate: number = 0;
  towingAmount: number = 0;
  panelCalculationSummary: any = {};
  reportDocumnets: any = {};
  surveyType: any;
  // New properties for tracking save status
  isPolicyFormSaved = false;
  isVehicleFormSaved = false;
  isDriverParticularsFormSaved = false;
  isLossDetailsFormSaved = false;
  isDamageDetailsSaved = false;
  isLossAssessmentSaved = false;
  isConclusionFormSaved = false;
  isFinalConclusionFormSaved = false;
  isPartsLabourSaved = false;//abhi
  isAssessmentSMSaved = false;//abhi
  isCommercialConclusionSaved = false;//abhi
  isRIReportSaved = false;//abhi
  partsLabourRefresh = 0;  //abhi
  
  // Kishore start EMAIL EXTRACTION 
  isExtractingEmail = false;
  showSurveyEmailPreview = false;
  surveyEmailError = '';
  surveyEmailSuccess = '';
  activeEmailTabName = '';
  pendingSurveyEmailPatch: Record<string, any> = {};
  pendingSurveyEmailPreview: {
  controlName: string;
  label: string;
  value: string;
  extracted: boolean;}[] = [];

  pendingSurveyEmailTabIndex: number | null = null;
  extractedEmailFieldCount = 0;
  missingEmailFieldCount = 0;
  selectAllParts: boolean = false;
  // Kishore end EMAIL EXTRACTION


  // Track tab status for color and icon
  tabStatus: { [key: string]: 'valid' | 'invalid' | 'pending' } = {
    policy: 'pending',
    vehicle: 'pending',
    driver: 'pending',
    loss: 'pending',
    damage: 'pending',
    assembly: 'pending',
    labour: 'pending',
    metal: 'pending',
    estAndBill: 'pending',
    assessment: 'pending',
    conclusion: 'pending',
    ri: 'pending'
  };



  partTypeSummary: { [key: string]: { allowed: number; gst: number; dep: number } } = {
    M: { allowed: 0, gst: 0, dep: 0 },
    P: { allowed: 0, gst: 0, dep: 0 },
    G: { allowed: 0, gst: 0, dep: 0 },
    S: { allowed: 0, gst: 0, dep: 0 },
    O: { allowed: 0, gst: 0, dep: 0 },
  };
  totalGstSummary = {
    allowed: 0,
    gst: 0,
    dep: 0,
    withTax: 0
  };
  gstSummary: { [key: string]: { allowed: number; gst: number; dep: number } } = {
    '28': { allowed: 0, gst: 0, dep: 0 },
    '18': { allowed: 0, gst: 0, dep: 0 },
    'other': { allowed: 0, gst: 0, dep: 0 }
  };
  dlNo: any;



  modalContent: { type: string; url: string } | null = null;
  insurerFinalconclusion: any;
  intimationDate: any;
  dateOfloss: any;
  deputingOfficeAddresss: any;
  surveyLocationName: any;
  sanitizedFinalNotes: SafeHtml;
  finalconclusionFormRemark: SafeHtml;
  surveyorName: any;
  licenceTypeArrayControl = new FormControl([]);

  licenceTypeOptions: string[] = [];
  licenceTypeFullData: any[] = [];
  licenceSearchQuery: string = '';
  @ViewChild('licenceInput') licenceInput!: ElementRef<HTMLInputElement>;

  // Subject to handle subscription cleanup
  private destroy$ = new Subject<void>();

  constructor(private fb: FormBuilder, private cdr: ChangeDetectorRef, private service: CommonService, private sanitizer: DomSanitizer, private router: Router,private emailExtractor: EmailExtractorService, private http: HttpClient, private dialog: MatDialog, private location: Location, private snackBar: MatSnackBar, private vcr: ViewContainerRef) {
    // Initialize forms


    this.policyForm = this.fb.group({
      insurer: [''],
      deputingOfficeCode: [''],
      deputationDate: [''],
      claimNo: [''],
      otherRefNo: [''],
      underwriting: [''],
      underwritingOffice: [''],
      policyNo: [''],
      idv: [''],
      asPerPolicy: ['As Per Policy'],
      nilDep: ['Nil Dep. Policy'],
      insuredName: [''],
      breakIn: ['None'],
      address: [''],
      contact: [''],
      email: [''],
      ncb: ['None'],
      hpa: [''],
      claimSr: [''],
      comment: ['Policy document and associated endorsements checked.'],
      deputingAddress: [''],
      policyFrom: [''],
      policyTo: [''],
      previousPolicy: [''],
      thirdPartyPolicy: [''],
    });
    //Metal calculation save
    this.metalCalculation = this.fb.group({


      companyGenId: [''],
      insurenceGenId: [''],
      metalAllowed: [''],
      metalGST: [''],
      metalDep: [''],

      plasticAllowed: [''],
      plasticGST: [''],
      plasticDep: [''],

      glassAllowed: [''],
      glassGST: [''],
      glassDep: [''],

      iiHandAllowed: [''],
      iiHandGST: [''],
      iiHandDep: [''],
      othersAllowed: [''],
      othersGST: [''],
      othersDep: [''],
      totalestimate: [''],
      gstPortion: [''],
      subtotal: [''],
      taxPaidToggle: [''],
    })
    this.vehicleForm = this.fb.group({
      regNo: [''],
      dor: [''],
      vehicleType: [''],
      cubicCap: [''],
      preAccident: ['Average'],
      regOwner: [''],
      ownerSr: [''],
      model: [''],
      mfgYear: [''],
      company: [''],
      variant: [''],
      makeVariant: [''],
      colour: [''],
      bodyType: [''],
      fuel: ['Petrol'],
      chassisNo: [''],
      motorNo: [''],
      seatingCapacity: [''],
      areaOfOperation: ['All India'],
      pucc: [''],
      odometer: [''],
      fitnessUpto: [''],
      taxUpto: [''],
      unladenWt: [''],
      ladenWt: [''],
      //
      permitType: [''],
      //
      permitValidity: [''],
      permitAuthorization: [''],
      remark: ['Verified with original and found in Order.'],
      // Commercial vehicle specific controls
      useOfVehicle: [''],
      authorizationNumber: [''],
      permitNumber: ['', [Validators.maxLength(20)]],
      others: [''],
      imt3: ['no'], // Default to 'no'
      identificationChecked: [false] // Default to false (boolean for checkbox)
    });
    console.log(this.vehicleForm.value.imt3, 'vechilform imt');

    this.driverParticularsForm = this.fb.group({
      //  dlNo: ['', [Validators.pattern(/^[A-Z]{2}\d{2} \d{11}$/)]],
      dlNo: ['', [Validators.pattern(/^[A-Z]{2}[0-9]{2}[A-Z]?[0-9]{4}[0-9]{5,7}$/i)]],

      issuedOn: [''],
      dlActive: [''],
      rcActive: [''],
      driverName: [''],
      dob: [''],
      validUptoNt: [''],
      validUptoTv: [''],
      address: [''],
      licenceType: [[], [Validators.required]],
      endorsement: ['Standard'],
      issuingAuthority: ['Licensing Authority'],
      remarkAccident: ['Vehicle was not Parked.'],
      remark: ['Verified with original and found in Order.'],
      dlRemark: ['DL verified online and found in order.'],
      rcRemark: ['RC verified online and found in order.'],
      pincode: ['', Validators.required, [Validators.pattern('[0-9]{6}')]],
      city: [''],
      state: [''],
      relationshipOfDriver: ['']
    });

    this.lossDetailsForm = this.fb.group({
      dateOfLoss: [this.lossdate || ''],

      location: ['', [Validators.maxLength(32)]],
      spotSurvey: ['Yes'],
      causeOfLoss: ['As documented in claim-form & confirmed during discussions with the claimant, insured vehicle was en-route to ________ when it was suddenly involved in an incident: _______, resulting in loss/damage to the vehicle.',[Validators.maxLength(800)]],
      reportedTo: [' No FIR Lodged. The matter was not reported to police'],
      occupancy: ['Vehicle was occupied and driven by the specified individual'],
      injury: ['No T/P Loss or injuries reported in the claim-form'],
      remarksLoss: [
        'The circumstances of the loss and the nature of the damage warranted equitable compensation.',
        Validators.maxLength(255)
      ],
      workshop: [this.surveyLocationNames],
      dealerType: [''],
      dated: [''],
      estimated: [''],
      cashless: ['No'],
      amountWords: [''],
      address: [this.surveyLocationAddress],
      remark: [''],
      timeOfloss: [this.lossTime || ''],
      surveyDate: [this.surveyDate || ''],
      spotRemark: ['The spot survey was carried out by Surveyor_________________________ .'],
      reimbursementType: [''],
    });

    this.estAndBillForm = this.fb.group({
      splitLabourCharge: [false],
      estimate: this.fb.group({
        estimateDate: [null],
        labourCharge: [null],
        sparePartsCharge: [null],
        towingCharge: [null],
        additionalEstimate: [false],
      }),
      billDetails: this.fb.group({
        billDate: [null],
        billNumber: [''],
        billReceivedDate: [null],
        labourCharge: [null],
        sparePartsCharge: [null],
        towingCharge: [null],
      }),
    });

    this.pannelCalculation = this.fb.group({
      accidentalLabourTotal: [''],
      paintingLabour75percent: [''],
      towingEstimateAnyToatl: [''],

      towingEstimate: [''],
      paintEstimation25Percent: [''],
      totalPaintAllowedCal: [''],
      totalPaintTaxCal: [''],
      totalLabourAmount: [''],
      totalLabourGST: [''],
      towingAmount: [''],
      towingGST: [''],
      gstSummaryAllowedPart: [''],
      gstSummaryGstPart: [''],
      gstSummaryDepPart: [''],
      dep50Percent: [''],
      labourPart25PercentTax: [''],

      totalEstimated: [''],
      totalReplace: [''],
      totalRepair: [''],
      totalPaintEstimate: [''],
      totalAllowed: [''],

      gstEstimated: [''],
      gstReplace: [''],
      gstRepair: [''],
      gstPaint: [''],
      gstAllowed: [''],
    });

    this.assemblyForm = this.fb.group({
      assemblies: this.fb.array([this.createAssemblyRow()]),
    });

    this.labourForm = this.fb.group({
      labourList: this.fb.array([this.createLabourRow()]),
    });

    this.damageDetails = this.fb.group({
      damagedesc: this.fb.array([
        this.createDamageAssemblyRow('Circumstances & behaviour of loss ', 'As the insured vehicle sustained a fortuitous/accidental loss.Cause and nature of loss narrated & the statement explains the characteristics of the loss, noted by us carefully. The entire affected portion(s), specific main parts affected due to the said incident, are elaborated step by step under the various sections titled under the heading of "Assemblies."'),
        this.createDamageAssemblyRow('Body shell/cabin ', `Front Windscreen was found Broken/Intact; + Front Bumper found Broken/Bent with its support & bar/members; + RHS/LHS Headlight/Indicator to check as housing affected; + Front Panel, Side panels, Cowl - affected due to incident. , RHS/LHS Door, RHS/LHS RVM& Side glasses.
  
  • Plastic grills and monograms uprooted; Claddings found affected; 
  • Roof/ mattha of the vehicle to check; 
  • Dashboard and instrument panel / cluster fitting displaced / uprooted.;
  • Foundation to be checked; 
  Above are the main damages sustained by the cabin and its associated assemblies. `),
        this.createDamageAssemblyRow('Chassis frame ', 'May be Misaligned/Bent due to the impact or travel of impact-‘Extent need to be check’'),
        this.createDamageAssemblyRow('Axle (front & rear) ', 'Front Axle seems Safe, Rear Axle found intact. Any minor misalignment will be revealed at the time of the opening.'),
        this.createDamageAssemblyRow('Cooling system ', 'Front impact found. Intercooler & Radiator system (Cores) with fan assembly in its frames pushed backside and seen wounded. The actual extent will be revealed at the time of opening the assemblies. '),
        this.createDamageAssemblyRow('Transmission system ', 'Gear Box not visible externally, but seems safe. '),
        this.createDamageAssemblyRow('Engine & surrounding ', 'Engine mechanical parts (visible) looked safe; Child partsneed to be checked. '),
        this.createDamageAssemblyRow('Electricals & wiring ', 'Associated with the accidental portion, wiring is damaged. Rest is safe. '),
        this.createDamageAssemblyRow('Battery ', 'Battery found Intact/Broken in its casing. '),
        this.createDamageAssemblyRow('Fuel system ', 'Fuel Tank found escaped from external damages. '),
        this.createDamageAssemblyRow('Exhaust system ', 'Silencer pipe, and associated pollution control system found intact. '),
        this.createDamageAssemblyRow('Braking system  ', 'Braking mechanism till the wheels found intact except the accidental area.'),
        this.createDamageAssemblyRow('Steering system ', 'Steering systemescaped. Linkage till wheels to be checked. '),
        this.createDamageAssemblyRow('Suspension system ', 'Suspension (associated with accidental area) found effected, rest is Ok. '),
        this.createDamageAssemblyRow('Wheel, disc & tyre ', 'Wheel & Tyre found escaped &safe. '),
        this.createDamageAssemblyRow('Load Body ', 'As the vehicle sustained the loss in front, the backside bodyescaped from direct impact. The actual extent or severity will reveal at thetime of final survey. Any misalignment due to impact movement should be considered. '),
        this.createDamageAssemblyRow('Misc damages ', 'All visible damages noted; Misc items like claddings, plastic attachments, guards, cover, lining, strips, locks etc. to be considered associated with the accidental portion. '),
        // this.createDamageAssemblyRow(),
      ])
    });

    // this.damageDetails = this.fb.group({
    //   damagedesc: this.fb.array([
    //     this.createDamageAssemblyRow(),
    //   ])
    // });


    this.conclusionForm = this.fb.group({
      observations: this.fb.array([
        this.fb.control('Any grievous injury to any person or third party: None reported. '),
        this.fb.control('Police report not lodged by insured or third party until survey was conducted. '),
        this.fb.control('Policy, RC, DL, Tax etc. associated documents provided by insured collected. '),
        this.fb.control('Details noted from copies/documents shown by the insured or their representative. '),
        this.fb.control('Aggregate numbers beyond reach could not be physically checked. '),
      ]),
      notes: this.fb.array([
        this.fb.control('RC and DL Verified from the ‘mParivahan’ portal. '),
        this.fb.control('Investigated the geniuses of the incident and found satisfactory. '),
        this.fb.control('Photo/video just after the incidence collected from insured and attached. '),
        this.fb.control('Statement taken from the present representative also attached for the reference. '),
        this.fb.control('Occupancy or the load carrying with guidelines also checked and found satisfactory. '),
        // this.fb.control('Salvage is the property of the insurance co. or depends on the decision of the company.'),


      ]),
      remark: ['Accordingly, and on the basis of the information gathered during the survey, we submit the spot report for your kind reference. Indemnification is recommended, subject to the terms and conditions of the policy. '],
      officerName: [''],
      officerId: [''],
      enclosures: this.fb.array([
        this.fb.control('Claim form'),
        this.fb.control('Estimate '),
        this.fb.control('Copy of RC '),
        this.fb.control('Copy of DL '),
        this.fb.control('Copy of policy '),
        this.fb.control('Repair bill'),
        this.fb.control('Satisfactory Voucher '),
        this.fb.control('Photographs  8 Nos'),
      ])
    });
    this.remarksForm = this.fb.group({
      remark: ['']
    });

    this.finalconclusionForm = this.fb.group({
      finalRemark: [`Thus, based on the foregoing assessment, we recommend that the claim be settled—subject to your final approval and indemnity in strict accordance with the terms and conditions of the policy.`],
      officerName: [''],
      finalObservationsandFinding: [`
            <p>
              As per the instructions received by us on dated <b>NA</b> from <b>Unknown Insurer</b>, <b>Unknown Office, Unknown Address</b>, the undersigned visited the said repairer facility known as <b>Unknown Location</b> and carefully inspected/examined the captioned vehicle, reported for the loss which occurred on <b>NA</b>.
              Discussed all the circumstances, initial photographs were collected from different angles, and the repairer was instructed to open the vehicle for observing possible internal damages, if any.
              A part-by-part discussion was held with the repairer against the produced estimation, keeping in view the proximity of the cause and the nature of the loss.
              Preliminary observations are outlined as follows:
            </p>
          `],
      finalObservations: [`
            <ol>
              <li>Acknowledged only those losses directly attributable to an <b>unforeseen, fortuitous incident.</b></li>
              <li><b>Parts not allowed</b> are undamaged (safe) or inconsistent with the cause of the loss.</li>
              <li>The insured’s narration regarding the cause of the loss appeared both genuine and reliable.</li>
              <li>Verified particulars of the <b>R.C., D.L., Policy etc,</b> and found in order.</li>
              <li><b>Claim Sr. No. [1]:</b> As per previous records, only fresh losses are allowed.</li>
            </ol>
          `],
      officerId: [''],
      finalNotes: [`
            <ol>
              <li><b>Vehicle Re-inspected by undersigned & photographs of same attached with report.</b></li>
              <li>If Painting allowed, is as per the guidelines of the insurance and regular market practice.</li>
              <li>Bills of repair/replacement checked & enclosed herewith alongwith receipt.</li>
              <li>The loss faced by insured vehicle was arisen proximately caused by Insured peril.</li>
              <li>None of the exclusions under Insurance found involved.</li>
              <li>Salvage is the property of the insurance co. or depends on the decision of the company.</li>
            </ol>
          `],
      lessMetalParts: ['5%'],
      lessassessment: ['5%'],
      salvageCharges: ['', [Validators.pattern(/^\d*$/)]],
      averageClause: [''],
      compulsoryClause: [''],
      otherDeductibles: [''],
      cashless: [''],
      grossLossAmount: [''],
      grossLossDep: [''],
      grossLossGst: [''],
      labourPaintTotal: [''],
      finalTotalEstimate: [''],
      netLossValue: [''],
      assessedAmount: [''],
      estimatedAmount: [''],
      finalenclosures: this.fb.array([
        this.fb.control('Claim form'),
        this.fb.control('Estimate'),
        this.fb.control('Copy of RC'),
        this.fb.control('Copy of DL'),
        this.fb.control('Copy of policy'),
        this.fb.control('Repair bill'),
        this.fb.control('Satisfactory Voucher'),
        this.fb.control('Photographs 8 Nos')
      ])
    });



    this.remarksForm = this.fb.group({
      remark: ['']
    });
    // Sanitize initial HTML content
    this.sanitizedFinalObservationsAndFinding = this.sanitizer.bypassSecurityTrustHtml(
      this.finalconclusionForm.get('finalObservationsandFinding')?.value || ''
    );
    this.sanitizedFinalObservations = this.sanitizer.bypassSecurityTrustHtml(
      this.finalconclusionForm.get('finalObservations')?.value || ''
    );
    this.sanitizedFinalNotes = this.sanitizer.bypassSecurityTrustHtml(
      this.finalconclusionForm.get('finalNotes')?.value || ''
    );
    this.finalconclusionFormRemark = this.sanitizer.bypassSecurityTrustHtml(
      this.finalconclusionForm.get('finalRemark')?.value || ''
    );
  }

  // Called when user types in the workshop input field
  // onWorkshopInput(event: any): void {
  //   const inputValue = event.target.value;
  //   if (inputValue) {
  //     this.fetchWorkshopData(inputValue);
  //   } else {
  //     this.filteredWorkshop = [];
  //   }
  // }

  // API call to fetch workshop data
  // fetchWorkshopData(searchText: string): void {
  //   this.service.getService(this.apiConstant.Workshop_Details, searchText).subscribe(
  //     (res: any) => {
  //       if (res.httpStatus === 'OK' && res.data) {
  //         // Filter by workshop_name
  //         this.filteredWorkshop = res.data.filter((item: any) =>
  //           item.workshop_name.toLowerCase().includes(searchText.toLowerCase())
  //         );
  //       } else {
  //         this.filteredWorkshop = [];
  //         alert('No matching workshop names found.');
  //       }
  //     },
  //     (error: any) => {
  //       console.error('Error during API call:', error);
  //       this.filteredWorkshop = [];
  //       alert('Something went wrong with the API call.');
  //     }
  //   );
  // }

  // Called when an autocomplete option is selected
  // onWorkshopSelected(event: any): void {
  //   const selectedWorkshopName = event.option.value;
  //   const selectedWorkshop = this.filteredWorkshop.find(
  //     (item) => item.workshop_name === selectedWorkshopName
  //   );

  //   if (selectedWorkshop) {
  //     const formattedAddress = `${selectedWorkshop.address}, District: ${selectedWorkshop.city}, State: ${selectedWorkshop.state}, ${selectedWorkshop.pincode}`;
  //     this.lossDetailsForm.get('workshop')?.setValue(selectedWorkshop.workshop_name);
  //     this.lossDetailsForm.get('address')?.setValue(formattedAddress);
  //   }
  // }


  // Getters for form arrays
  get observations(): FormArray {
    return this.conclusionForm.get('observations') as FormArray;
  }
  get notes(): FormArray {
    return this.conclusionForm.get('notes') as FormArray;
  }
  get enclosures(): FormArray {
    return this.conclusionForm.get('enclosures') as FormArray;
  }
  get finalenclosures(): FormArray {
    return this.finalconclusionForm.get('finalenclosures') as FormArray;
  }
  // Methods to manage Observations
  addObservation(): void {
    this.observations.push(this.fb.control(''));
  }
  removeObservation(index: number): void {
    if (this.observations.length > 1) {
      this.observations.removeAt(index);
    }
  }

  onPaintBifurcationChange(enabled: boolean): void {
  this.isPaintBifurcationEnabled = enabled;
}
//
onPartsLabourSaved(saved: boolean): void {
  this.isPartsLabourSaved = saved;

  if (saved) {
    this.partsLabourRefresh++;

    console.log(
      'Parts & Labour saved. Refresh Assessment-SM:',
      this.partsLabourRefresh
    );
  }
}

  // Methods to manage Notes
  addNote(): void {
    this.notes.push(this.fb.control(''));
  }
  removeNote(index: number): void {
    if (this.notes.length > 1) {
      this.notes.removeAt(index);
    }
  }
  //kishore start
  goBack() {
    const refId = localStorage.getItem('insurenceGenId');

    if (refId) {
      this.router.navigate(['/Basic_view', refId]);
    } else {
      window.history.back();
    }
  }
  //kishore end

  //   get sanitizedFinalObservations(): SafeHtml {
  //   return this.sanitizer.bypassSecurityTrustHtml(this.finalconclusionForm.get('finalObservations')?.value);
  // }
  // get sanitizedFinalObservationsAndFinding(): SafeHtml {
  //   return this.sanitizer.bypassSecurityTrustHtml(this.finalconclusionForm.get('finalObservationsandFinding')?.value);
  // }
  isArray(value: any): boolean {
    return Array.isArray(value);
  }

  // Methods to manage Enclosures
  addEnclosure(): void {
    this.enclosures.push(this.fb.control(''));
  }
  removeEnclosure(index: number): void {
    if (this.enclosures.length > 1) {
      this.enclosures.removeAt(index);
    }
  }

  // Methods to manage finalEnclosures
  addfinalEnclosure(): void {
    this.finalenclosures.push(this.fb.control(''));
  }
  removefinalEnclosure(index: number): void {
    if (this.finalenclosures.length > 1) {
      this.finalenclosures.removeAt(index);
    }
  }
  breakInFilled: boolean = false;

  onBreakInInput() {
    const value = this.policyForm.get('breakIn')?.value;
    this.breakInFilled = !!value && value.trim().length > 0;
  }

  // kishore start of email extraction

  async fetchEmailForActiveTab(sourceText?: string): Promise<void> {
    console.log("1. Fetch Email button clicked");

    console.log("2. Active tab index:", this.selectedTabIndex);

    console.log("3. Clipboard API:", navigator.clipboard);
    if (this.isExtractingEmail) {
      return;
    }

    this.isExtractingEmail = true;

    this.surveyEmailError = "";
    this.surveyEmailSuccess = "";

    this.showSurveyEmailPreview = false;

    this.pendingSurveyEmailPatch = {};
    this.pendingSurveyEmailPreview = [];

    try {
      // 1. Identify currently selected tab.
      const tabIndex = this.selectedTabIndex;

      const tabNames: Record<number, string> = {
        0: "Policy",
        1: "Vehicle",
        2: "Driver",
        3: "Loss Details",
      };

      this.activeEmailTabName = tabNames[tabIndex] || "";

      if (!this.activeEmailTabName) {
        this.surveyEmailError =
          "Email extraction is not supported on this tab.";
        return;
      }
      console.log("EMAIL EXTRACTION STARTED");
      console.log("Active tab:", this.selectedTabIndex);
      console.log("Clipboard available:", !!navigator.clipboard);
      console.log("Read clipboard function:", navigator.clipboard?.readText);
      // 2. Read copied email content.

      let emailText = "";
      if (sourceText !== undefined) {
        emailText = sourceText;
      } else {
        if (!navigator.clipboard?.readText) {
          this.showSurveyEmailMessage(
            "error",
            "Clipboard is not available. Please copy the email content and try again."
          );
           return;
        }

        emailText = await navigator.clipboard.readText();
     }

       console.log("CLIPBOARD CONTENT:", emailText);

      
      if (!emailText || !emailText.trim()) {
        this.showSurveyEmailMessage(
          "error",
          "No email content found. Please copy the email first and try again."
        );
        return;
      }
      // 3. Parse email using your existing parser.
      const result = this.emailExtractor.parse(emailText);
      console.log("ALL PARSER FIELDS:");

      console.table(
        (result.fields ?? []).map((field: any) => ({
          key: field.key,
          label: field.label,
          value: field.value,
        })),
      );
      console.log("5. Parser result:", result);
      console.log("6. Extracted fields:", result?.fields);

      const extracted: Record<string, string> = {};

      for (const field of result.fields ?? []) {
        if (
          field?.key &&
          typeof field.value === "string" &&
          field.value.trim()
        ) {
          extracted[field.key] = field.value.trim();
        }
      }
      console.log("EXTRACTED OBJECT:", extracted);

      // Split a combined "policy period" value into start/end dates.
      const policyPeriod = extracted['policyPeriod'];
      if (policyPeriod) {
        const periodMatch = String(policyPeriod).match(
          /(\d{1,2}[-/][A-Za-z]{3}[-/]\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{4})\s*(?:to|-|–|—)\s*(\d{1,2}[-/][A-Za-z]{3}[-/]\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{4})/i
        );

        if (periodMatch) {
          extracted['policyStartDate'] = periodMatch[1];
          extracted['policyEndDate'] = periodMatch[2];
        }
      }

      console.log("ACTIVE TAB:", this.activeEmailTabName);
      console.log("ACTIVE TAB MAPPING:", this.getEmailMappingForTab(tabIndex));
      // 4. Build mapping only for the active tab.
      const mapping = this.getEmailMappingForTab(tabIndex);

      if (!mapping) {
        this.surveyEmailError = "No mapping configured for this tab.";
        return;
      }

      const form = this.getFormForEmailTab(tabIndex);
      console.log("ACTIVE FORM CONTROLS:",Object.keys(form?.controls || {}));

      if (!form) {
        this.surveyEmailError = "The selected form is not initialized.";
        return;
      }

      const patch: Record<string, any> = {};

      // 5. Map extracted fields to actual form controls.
      for (const [sourceKey, targetControl] of Object.entries(mapping)) {
        console.log("MAPPING CHECK:", {
          sourceKey,
          targetControl,
          extractedValue: extracted[sourceKey],
          controlExists: !!form.get(targetControl),
        });

        const value = extracted[sourceKey];

        if (value === undefined || value === null || !String(value).trim()) {
          continue;
        }

        // Never patch a field that does not exist in this form.
        if (!form.get(targetControl)) {
          console.warn(
            `Email mapping skipped: ${targetControl} does not exist in ${this.activeEmailTabName} form`,
          );
          continue;
        }

        let finalValue: any = value.trim();

        // Date conversion.
        const dateControls = [
          "policyFrom",
          "policyTo",
          "deputationDate",
          "dor",
          "dob",
          "issuedOn",
          "validUptoNt",
          "validUptoTv",
          "dateOfLoss",
          "surveyDate",
          "pucc",
          "fitnessUpto",
          "taxUpto",
          "permitValidity",
          "permitAuthorization",
        ];

        if (dateControls.includes(targetControl)) {
          const parsedDate = this.parseSurveyEmailDate(finalValue);

          if (!parsedDate) {
            console.warn("Invalid email date:", sourceKey, finalValue);
            continue;
          }

          finalValue = parsedDate;
        }

        // Driver licence type is a multi-select field.
        if (targetControl === "licenceType") {
          finalValue = [finalValue];
        }

        // Dropdown values must match configured options.
        if (
          targetControl === "nilDep" ||
          targetControl === "previousPolicy" ||
          targetControl === "thirdPartyPolicy" ||
          targetControl === "fuel" ||
          targetControl === "cashless"
        ) {
          finalValue = this.normalizeEmailDropdownValue(
            targetControl,
            finalValue,
          );

          if (finalValue === null) {
            continue;
          }
        }

        patch[targetControl] = finalValue;
      }

      if (Object.keys(patch).length === 0) {
  console.log("FINAL PATCH:", patch);
  console.log("PATCH FIELD COUNT:", Object.keys(patch).length);

  this.pendingSurveyEmailPreview = [];
  this.pendingSurveyEmailPatch = {};
  this.showSurveyEmailPreview = false;

  // Check whether the copied email belongs to another tab.
  const tabDetails = [
    { index: 0, name: "Policy Details" },
    { index: 1, name: "Vehicle Particulars" },
    { index: 2, name: "Driver Particulars" },
    { index: 3, name: "Loss Details" }
  ];

  const otherTabMatches = tabDetails
    .filter(tab => tab.index !== tabIndex)
    .map(tab => {
      const otherMapping = this.getEmailMappingForTab(tab.index);

      const matchedKeys = Object.keys(otherMapping || {}).filter(
        sourceKey =>
          !!extracted[sourceKey] &&
          String(extracted[sourceKey]).trim() !== ""
      );

      return {
        ...tab,
        matchedKeys,
        matchCount: matchedKeys.length
      };
    })
    .filter(tab => tab.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount);

  if (otherTabMatches.length > 0) {
    const detectedTab = otherTabMatches[0];
    this.showSurveyEmailMessage(
      "error",
      `This email does not contain ${this.activeEmailTabName} details. Please copy the correct email and try again.`);
  } else {
    this.showSurveyEmailMessage(
      "error",
      `No matching ${this.activeEmailTabName} details were found in the copied email. Please copy the correct email and try again.`
    );
  }

  return;
}

      // 6. Build a complete preview for the active tab.
      // Include both extracted and missing fields.
      this.pendingSurveyEmailPatch = {};

      /* this.extractedEmailFieldCount =
  this.pendingSurveyEmailPreview.filter(item => item.extracted).length;

this.missingEmailFieldCount =
  this.pendingSurveyEmailPreview.filter(item => !item.extracted).length; */

      // Keep track of which tab initiated this preview.
      this.pendingSurveyEmailTabIndex = this.selectedTabIndex;

      if (tabIndex === 2) {
        this.pendingSurveyEmailPreview = this.getDriverEmailPreviewFields()
          .filter((item) => !!form.get(item.controlName))
          .map((item) => {
            const value = item.sourceKey ? extracted[item.sourceKey] || "" : "";

            return {
              controlName: item.controlName,
              label: item.label,
              value: String(value).trim(),
              extracted: !!String(value).trim(),
            };
          });
      } else if (tabIndex === 1) {
        this.pendingSurveyEmailPreview = this.getVehicleEmailPreviewFields()
          .filter((item) => !!form.get(item.controlName))
          .map((item) => {
            const value = item.sourceKey ? extracted[item.sourceKey] || "" : "";

            return {
              controlName: item.controlName,
              label: item.label,
              value: String(value).trim(),
              extracted: !!String(value).trim(),
            };
          });
      } else {
        // Keep the existing preview behaviour for other tabs for now.
        this.pendingSurveyEmailPreview = Object.entries(patch).map(
          ([controlName, value]) => ({
            controlName,
            label: this.getSurveyEmailFieldLabel(controlName),
            value:
              value instanceof Date
                ? value.toLocaleDateString("en-GB")
                : String(value),
            extracted: true,
          }),
        );
      }

      this.extractedEmailFieldCount = this.pendingSurveyEmailPreview.filter(
        (item) => item.extracted,
      ).length;

      this.missingEmailFieldCount = this.pendingSurveyEmailPreview.filter(
        (item) => !item.extracted,
      ).length;

      // Do not patch the form yet.
      // Check whether the preview contains any extracted fields.
      const extractedCount = this.pendingSurveyEmailPreview.filter(
        (item) => item.extracted
      ).length;
      if (extractedCount === 0) {
        this.pendingSurveyEmailPreview = [];
        this.pendingSurveyEmailPatch = {};
        this.showSurveyEmailPreview = false;

       this.showSurveyEmailMessage(
  "error",
  `This email does not contain ${this.activeEmailTabName} details. Please copy the correct email and try again.`
);
return;
    }

    this.pendingSurveyEmailPatch = { ...patch };

    this.pendingSurveyEmailTabIndex = tabIndex;

    console.log("COMPLETE PREVIEW:", this.pendingSurveyEmailPreview);
    console.log("EXTRACTED COUNT:", this.extractedEmailFieldCount);
    console.log("MISSING COUNT:", this.missingEmailFieldCount);

    // Show confirmation popup only when extraction succeeds.
    this.showSurveyEmailPreview = true;
    this.cdr.detectChanges();

    console.log("POPUP STATE:", this.showSurveyEmailPreview);
    console.log("PREVIEW DATA:", this.pendingSurveyEmailPreview);
    }  catch (error: any) {
      console.error("Survey email extraction failed:", error);
      this.showSurveyEmailPreview = false;
      this.pendingSurveyEmailPreview = [];
      this.pendingSurveyEmailPatch = {};
      if (error?.name === "NotAllowedError") {
        this.showSurveyEmailMessage("error", "Clipboard permission denied. Please allow clipboard access and try again.");
      } else if (error?.name === "NotFoundError") {
        this.showSurveyEmailMessage("error","No clipboard content available. Please copy the email first.");
      } else {
        this.showSurveyEmailMessage( "error", "Unable to read or process the email. Please try again.");
      }
    } finally {
      this.isExtractingEmail = false;
    }
  }
  testEmailButton(): void {
    console.log("FETCH EMAIL BUTTON CLICKED");
    alert("Button click is working!");
  }
  private surveyEmailMessageTimer: any = null;

private showSurveyEmailMessage(
  type: "success" | "error",
  message: string
): void {

  // Clear any previous message timer.
  if (this.surveyEmailMessageTimer) {
    clearTimeout(this.surveyEmailMessageTimer);
    this.surveyEmailMessageTimer = null;
  }

  this.surveyEmailSuccess = "";
  this.surveyEmailError = "";

  if (type === "error") {
    this.surveyEmailError = message;

    // Show snackbar only when Voice to Text popup is closed.
    if (!this.voiceCaptureOpen) {
      this.snackBar.open(message, "Close", {
        duration: 4000,
        horizontalPosition: "end",
        verticalPosition: "bottom",
        panelClass: ["survey-email-error-snackbar"]
      });
    }
  } else {
    this.surveyEmailSuccess = message;

    this.snackBar.open(message, "Close", {
      duration: 4000,
      horizontalPosition: "end",
      verticalPosition: "bottom",
      panelClass: ["survey-email-success-snackbar"]
    });
  }

  // Automatically clear inline messages after 4 seconds.
  this.surveyEmailMessageTimer = setTimeout(() => {
    this.surveyEmailError = "";
    this.surveyEmailSuccess = "";
    this.surveyEmailMessageTimer = null;
  }, 4000);
}
  private getDriverEmailPreviewFields(): {
    controlName: string;
    label: string;
    sourceKey: string | null;
  }[] {
    return [
      {
        controlName: "dlNo",
        label: "Driving Licence Number",
        sourceKey: "driverLicense",
      },
      { controlName: "issuedOn", label: "Licence Issue Date", sourceKey: null },
      { controlName: "dlActive", label: "DL Active Status", sourceKey: null },
      { controlName: "rcActive", label: "RC Active Status", sourceKey: null },
      {
        controlName: "driverName",
        label: "Driver Name",
        sourceKey: "driverName",
      },
      { controlName: "dob", label: "Date of Birth", sourceKey: "driverDOB" },
      {
        controlName: "validUptoNt",
        label: "NT Validity",
        sourceKey: "driverLicenseExpiry",
      },
      { controlName: "validUptoTv", label: "TV Validity", sourceKey: null },
      { controlName: "address", label: "Driver Address", sourceKey: null },
      // { controlName: 'licenceType', label: 'Licence Type', sourceKey: null },
      { controlName: "endorsement", label: "Endorsement", sourceKey: null },
      {
        controlName: "issuingAuthority",
        label: "Issuing Authority",
        sourceKey: null,
      },
      {
        controlName: "remarkAccident",
        label: "Accident Remark",
        sourceKey: null,
      },
      { controlName: "remark", label: "Driver Remark", sourceKey: null },
      {
        controlName: "dlRemark",
        label: "DL Verification Remark",
        sourceKey: null,
      },
      {
        controlName: "rcRemark",
        label: "RC Verification Remark",
        sourceKey: null,
      },
      { controlName: "pincode", label: "PIN Code", sourceKey: "pincode" },
      { controlName: "city", label: "City", sourceKey: "city" },
      { controlName: "state", label: "State", sourceKey: "state" },
      {
        controlName: "relationshipOfDriver",
        label: "Relationship of Driver",
        sourceKey: null,
      },
    ];
  }
  // =======================================
  // TAB-SPECIFIC EMAIL FIELD MAPPING
  // =======================================

  private getEmailMappingForTab(
    tabIndex: number,
  ): Record<string, string> | null {
    switch (tabIndex) {
      // POLICY DETAILS
      case 0:
        return {
          // Core policy/insured fields.
          policyNumber: "policyNo",
          claimNumber: "claimNo",
          otherRefNo: "otherRefNo",
          insurerAbbreviation: "insurer",
          insurerName: "insurer",
          deputingOfficeCode: "deputingOfficeCode",
          deputingOfficeAddress: "deputingAddress",
          underwritingOfficeCode: "underwritingOffice",
          underwritingOfficeName: "underwritingOffice",
          surveyorAppointedDate: "deputationDate",
          policyStartDate: "policyFrom",
          policyEndDate: "policyTo",
          insuredName: "insuredName",
          insuredAddress: "address",
          mobileNumber: "contact",
          insuredEmail: "email",
          idv: "idv",
          nilDep: "nilDep",
          breakIn: "breakIn",
          previousPolicy: "previousPolicy",
          thirdPartyPolicy: "thirdPartyPolicy",
          hpa: "hpa",
          ncb: "ncb",
          claimSr: "claimSr",
          endorsement: "asPerPolicy",
          comment: "comment",
        };

      // VEHICLE PARTICULARS
      // VEHICLE PARTICULARS
      case 1:
        return {
          vehicleNumber: "regNo",
          dateOfRegistration: "dor",
          vehicleType: "vehicleType",
          cubicCapacity: "cubicCap",
          preAccidentCondition: "preAccident",
          registeredOwnerName: "regOwner",
          ownerSerialNumber: "ownerSr",
          vehicleModel: "model",
          manufacturingYear: "mfgYear",
          vehicleMake: "company",
          vehicleVariant: "variant",
          vehicleColour: "colour",
          bodyType: "bodyType",
          fuelType: "fuel",
          chassisNumber: "chassisNo",
          motorNumber: "motorNo",
          seatingCapacity: "seatingCapacity",
          areaOfOperation: "areaOfOperation",
          puccExpiry: "pucc",
          odometerReading: "odometer",
          fitnessExpiry: "fitnessUpto",
          taxExpiry: "taxUpto",
          unladenWeight: "unladenWt",
          ladenWeight: "ladenWt",
          permitType: "permitType",
          permitExpiry: "permitValidity",
          permitAuthorization: "permitAuthorization",
          vehicleRemark: "remark",
          useOfVehicle: "useOfVehicle",
          authorizationNumber: "authorizationNumber",
          permitNumber: "permitNumber",
          otherVehicleDetails: "others",
        };

      // DRIVER PARTICULARS
      case 2:
        return {
          driverLicense: "dlNo",
          driverName: "driverName",
          driverDOB: "dob",
          driverLicenseExpiry: "validUptoNt",
          city: 'city',
          state: 'state',
          pincode: "pincode",
        };

      // LOSS DETAILS
      case 3:
        return {
          accidentDate: "dateOfLoss",
          timeOfLoss: "timeOfloss",
          placeOfLoss: "location",
          accidentDescription: "causeOfLoss",
          spotSurvey: "spotSurvey",
          spotSurveyRemark: "spotRemark",
          surveyDate: "surveyDate",
          dealerType: "dealerType",
          dated: "dated",
          estimated: "estimated",
          cashless: "cashless",
          reimbursementType: "reimbursementType",
          amountWords: "amountWords",
          remark: "remark",
        };

      default:
        return null;
    }
  }
  // =======================================
  // GET FORM FOR ACTIVE TAB
  // =======================================

  private getFormForEmailTab(tabIndex: number): FormGroup | null {
    switch (tabIndex) {
      case 0:
        return this.policyForm;

      case 1:
        return this.vehicleForm;

      case 2:
        return this.driverParticularsForm;

      case 3:
        return this.lossDetailsForm;

      default:
        return null;
    }
  }

  // =======================================
  // EMAIL DATE CONVERSION
  // =======================================

  private parseSurveyEmailDate(value: string): Date | null {
    const text = value.trim();

    const months: Record<string, number> = {
      JAN: 0,
      FEB: 1,
      MAR: 2,
      APR: 3,
      MAY: 4,
      JUN: 5,
      JUL: 6,
      AUG: 7,
      SEP: 8,
      OCT: 9,
      NOV: 10,
      DEC: 11,
    };

    // DD-MMM-YYYY or DD-MMM-YY
    let match = text.match(/^(\d{1,2})[-/ ]([A-Za-z]{3})[-/ ](\d{2,4})$/i);

    if (match) {
      const day = Number(match[1]);
      const month = months[match[2].toUpperCase()];

      let year = Number(match[3]);

      if (year < 100) {
        year += year <= 49 ? 2000 : 1900;
      }

      const date = new Date(year, month, day);

      return date.getFullYear() === year &&
        date.getMonth() === month &&
        date.getDate() === day
        ? date
        : null;
    }

    // DD/MM/YYYY or DD-MM-YYYY
    match = text.match(/^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})$/);

    if (match) {
      const day = Number(match[1]);
      const month = Number(match[2]);
      const year = Number(match[3]);

      const date = new Date(year, month - 1, day);

      return date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
        ? date
        : null;
    }

    // YYYY-MM-DD
    match = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);

    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);

      const date = new Date(year, month - 1, day);

      return date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
        ? date
        : null;
    }

    return null;
  }

  // =======================================
  // DROPDOWN VALUE NORMALIZATION
  // =======================================

  private normalizeEmailDropdownValue(
    controlName: string,
    value: string,
  ): string | null {
    const text = value.trim().toLowerCase();

    switch (controlName) {
      case "previousPolicy":
      case "thirdPartyPolicy":
      case "cashless":
        if (["yes", "y", "true"].includes(text)) {
          return "Yes";
        }

        if (["no", "n", "false"].includes(text)) {
          return "No";
        }

        return null;

      case "nilDep":
        if (text.includes("nil") || text.includes("zero dep")) {
          return "Nil Dep. Policy";
        }

        if (text.includes("regular") || text.includes("normal")) {
          return "Regular Policy";
        }

        if (text.includes("other")) {
          return "Others";
        }

        return null;

      case "fuel":
        const fuelOptions: Record<string, string> = {
          petrol: "Petrol",
          diesel: "Diesel",
          cng: "CNG",
          lpg: "LPG",
          electric: "Electric",
          ev: "Electric",
          hybrid: "Hybrid",
        };

        return fuelOptions[text] || null;

      default:
        return value;
    }
  }
  private getVehicleEmailPreviewFields(): {
    controlName: string;
    label: string;
    sourceKey: string | null;
  }[] {
    return [
      {
        controlName: "regNo",
        label: "Registration Number",
        sourceKey: "vehicleNumber",
      },
      {
        controlName: "dor",
        label: "Date of Registration",
        sourceKey: "dateOfRegistration",
      },
      {
        controlName: "vehicleType",
        label: "Vehicle Type",
        sourceKey: "vehicleType",
      },
      {
        controlName: "cubicCap",
        label: "Cubic Capacity",
        sourceKey: "cubicCapacity",
      },
      {
        controlName: "preAccident",
        label: "Pre-Accident Condition",
        sourceKey: "preAccidentCondition",
      },
      {
        controlName: "regOwner",
        label: "Registered Owner",
        sourceKey: "registeredOwnerName",
      },
      {
        controlName: "ownerSr",
        label: "Owner Serial Number",
        sourceKey: "ownerSerialNumber",
      },
      { controlName: "model", label: "Model", sourceKey: "vehicleModel" },
      {
        controlName: "mfgYear",
        label: "Manufacturing Year",
        sourceKey: "manufacturingYear",
      },
      {
        controlName: "company",
        label: "Manufacturer",
        sourceKey: "vehicleMake",
      },
      { controlName: "variant", label: "Variant", sourceKey: "vehicleVariant" },
      {
        controlName: "makeVariant",
        label: "Make / Variant",
        sourceKey: "makeVariant",
      },
      { controlName: "colour", label: "Colour", sourceKey: "vehicleColour" },
      { controlName: "bodyType", label: "Body Type", sourceKey: "bodyType" },
      { controlName: "fuel", label: "Fuel", sourceKey: "fuelType" },
      {
        controlName: "chassisNo",
        label: "Chassis Number",
        sourceKey: "chassisNumber",
      },
      {
        controlName: "motorNo",
        label: "Motor Number",
        sourceKey: "motorNumber",
      },
      {
        controlName: "seatingCapacity",
        label: "Seating Capacity",
        sourceKey: "seatingCapacity",
      },
      {
        controlName: "areaOfOperation",
        label: "Area of Operation",
        sourceKey: "areaOfOperation",
      },
      { controlName: "pucc", label: "PUCC Validity", sourceKey: "puccExpiry" },
      { controlName: "odometer", label: "Odometer", sourceKey: "odometerReading" },
      {
        controlName: "fitnessUpto",
        label: "Fitness Validity",
        sourceKey: "fitnessExpiry",
      },
      { controlName: "taxUpto", label: "Tax Validity", sourceKey: "taxExpiry" },
      {
        controlName: "unladenWt",
        label: "Unladen Weight",
        sourceKey: "unladenWeight",
      },
      {
        controlName: "ladenWt",
        label: "Laden Weight",
        sourceKey: "ladenWeight",
      },
      {
        controlName: "permitType",
        label: "Permit Type",
        sourceKey: "permitType",
      },
      {
        controlName: "permitValidity",
        label: "Permit Validity",
        sourceKey: "permitExpiry",
      },
      { controlName: 'city', label: 'City', sourceKey: 'city' },
      { controlName: 'state', label: 'State', sourceKey: 'state' },
      {
        controlName: "permitAuthorization",
        label: "Permit Authorization",
        sourceKey: "permitAuthorization",
      },
      { controlName: "remark", label: "Remark", sourceKey: "vehicleRemark" },
      {
        controlName: "useOfVehicle",
        label: "Use of Vehicle",
        sourceKey: "useOfVehicle",
      },
      {
        controlName: "authorizationNumber",
        label: "Authorization Number",
        sourceKey: "authorizationNumber",
      },
      {
        controlName: "permitNumber",
        label: "Permit Number",
        sourceKey: "permitNumber",
      },
      {
        controlName: "others",
        label: "Others",
        sourceKey: "otherVehicleDetails",
      },
    ];
  }
  private getSurveyEmailFieldLabel(controlName: string): string {
    const labels: Record<string, string> = {
      policyNo: "Policy Number",
      claimNo: "Claim Number",
      policyFrom: "Policy Start Date",
      policyTo: "Policy End Date",
      insuredName: "Insured Name",
      contact: "Contact Number",
      email: "Email",
      address: "Address",
      asPerPolicy: "Endorsement",
      idv: "IDV",
      nilDep: "Nil Depreciation",

      regNo: "Vehicle Number",
      dor: "Registration Date",
      regOwner: "Registered Owner",
      company: "Manufacturer",
      model: "Model",
      makeVariant: "Variant",
      mfgYear: "Manufacturing Year",
      chassisNo: "Chassis Number",
      motorNo: "Engine Number",
      colour: "Colour",
      fuel: "Fuel",
      seatingCapacity: "Seating Capacity",

      dlNo: "Driving Licence Number",
      driverName: "Driver Name",
      dob: "Date of Birth",
      issuedOn: "Licence Issue Date",
      validUptoNt: "NT Validity",
      validUptoTv: "TV Validity",
      licenceType: "Licence Type",
      issuingAuthority: "Issuing Authority",

      dateOfLoss: "Date of Loss",
      timeOfloss: "Time of Loss",
      location: "Place of Loss",
      causeOfLoss: "Cause of Loss",
      reportedTo: "Reported To",
      injury: "Injury Details",
      surveyDate: "Survey Date",
    };

    return labels[controlName] || controlName;
  }

  // =======================================
  // CONFIRM EMAIL AUTO-FILL
  // =======================================

  confirmSurveyEmailAutoFill(): void {
    if (!this.showSurveyEmailPreview) {
      return;
    }

    // Make sure the user has not switched tabs.
    if (this.pendingSurveyEmailTabIndex !== this.selectedTabIndex) {
      this.cancelSurveyEmailAutoFill();
      return;
    }

    const form =
      this.pendingSurveyEmailTabIndex === 2
        ? this.driverParticularsForm
        : this.getFormForEmailTab(this.pendingSurveyEmailTabIndex);

    if (!form) {
      this.cancelSurveyEmailAutoFill();
      return;
    }

    const patch: Record<string, any> = {};

    for (const item of this.pendingSurveyEmailPreview) {
      // IMPORTANT: Ignore empty values.
      // Existing form values will remain unchanged.
      const value = item.value?.trim();

      if (!value) {
        continue;
      }

      if (!form.get(item.controlName)) {
        continue;
      }

      let finalValue: any = value;

      // Convert Material datepicker values into Date objects.
      const dateControls = ["dob", "issuedOn", "validUptoNt", "validUptoTv"];

      if (
        this.pendingSurveyEmailTabIndex === 2 &&
        dateControls.includes(item.controlName)
      ) {
        const parsedDate = this.parseSurveyEmailDate(value);

        if (!parsedDate) {
          console.warn("Invalid date:", item.controlName, value);
          continue;
        }

        finalValue = parsedDate;
      }

      patch[item.controlName] = finalValue;
    }

    if (Object.keys(patch).length === 0) {
      this.surveyEmailError = "No values were entered for auto-fill.";
      return;
    }

    // Only non-empty values are patched.
    form.patchValue(patch);
    form.updateValueAndValidity();

    const count = Object.keys(patch).length;

    this.showSurveyEmailPreview = false;
    this.closeVoiceCapture();
    this.showSurveyEmailMessage(
      "success",
      `Successfully filled ${count} ${this.activeEmailTabName} field(s).`,
    );

    this.pendingSurveyEmailPatch = {};
    this.pendingSurveyEmailPreview = [];
    this.pendingSurveyEmailTabIndex = null;

    console.log("EMAIL AUTO-FILL PATCH:", patch);
  }
  // =======================================
  // CANCEL EMAIL AUTO-FILL
  // =======================================

  cancelSurveyEmailAutoFill(): void {
    this.showSurveyEmailPreview = false;
    this.pendingSurveyEmailPatch = {};
    this.pendingSurveyEmailPreview = [];
    this.pendingSurveyEmailTabIndex = null;
    this.surveyEmailError = "";
  }
  onTabChange(event: MatTabChangeEvent): void {
  this.selectedTabIndex = event.index;
  localStorage.setItem("selectedTabIndex", String(event.index));

  // Close an old preview when changing tabs.
  this.cancelSurveyEmailAutoFill();

  if (this.selectedTabIndex === 5) {
    this.loadConclusion = true;
  }

  // Refresh ILA Assessment Parts whenever ILA tab is opened.
  if (event.tab.textLabel?.trim() === 'ILA') {
    this.ilaApproval?.refreshAssessmentParts();
  }

  console.log("Selected Tab Index:", this.selectedTabIndex);
  console.log("loadConclusion : ", this.loadConclusion);
}
  //kishore end of email extraction

  toggleBottomPhotoViewer(): void {
    this.showBottomPhotoViewer = !this.showBottomPhotoViewer;
  }

  addDamageRow(): void {
    this.damagedesc.push(this.createDamageAssemblyRow());
    this.updateDamageOrderSr();
  }
  // addPartsRow(): void {
  //   this.assemblies.push(this.createAssemblyRow());
  //   this.labourList.push( this.createLabourRow());
  //   const newIndex = this.assemblies.length - 1;
  //   this.setupSyncForRow(newIndex);
  //    this.calculateTotals();  // Ensure totals update
  // }

  addPartsRow(index?: number): void {
    const newAssemblyRow = this.createAssemblyRow();
    const newLabourRow = this.createLabourRow();

    if (index !== undefined && index >= 0) {
      // Insert at specific position (index + 1)
      this.assemblies.insert(index + 1, newAssemblyRow);
      this.labourList.insert(index + 1, newLabourRow);
      this.setupSyncForRow(index + 1);
      this.updateCombinedSerialNumbers(); // Update orderSr for all rows

    } else {
      // Add at the end if index not provided
      this.assemblies.push(newAssemblyRow);
      this.labourList.push(newLabourRow);
      const newIndex = this.assemblies.length - 1;
      this.setupSyncForRow(newIndex);
    }

    this.calculateTotals();
    this.updateCombinedSerialNumbers(); // Update orderSr for all rows
    // Ensure totals update
  }

  //kishore start for rc,dl,policy mapping
  onPolicyFileSelected(file: File): void {
  this.policyFile = file;
}


// Generic mapper helper
private toFieldMap(fields: ExtractedField[]): Record<string, string> {
  return Object.fromEntries(
    fields.map(field => [field.key.trim().toLowerCase(), field.value ?? ''])
  );
}
// Vehicle File Selection & Loading
onVehicleFileSelected(file: File): void {
  this.vehicleFile = file;
}

private loadVehicleFileForAI(doc: any): void {
  const request =
    `?uuid=${encodeURIComponent(doc.uuid)}` +
    `&referenceNo=${encodeURIComponent(this.referenceNo)}` +
    `&uploadType=document`;

  this.service.getService(
    `${this.apiConstant.getFileByReferenceNoAndUid}${request}`
  ).subscribe({
    next: (res: any) => {
      const base64Data = res?.data?.base64Data;
      if (!base64Data) return;

      const docType = res?.data?.docType || 'pdf';
      let mimeType = 'application/pdf';

      if (docType.toLowerCase() === 'png') {
        mimeType = 'image/png';
      } else if (docType.toLowerCase() === 'jpg' || docType.toLowerCase() === 'jpeg') {
        mimeType = 'image/jpeg';
      }

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      const extension = mimeType === 'application/pdf' ? 'pdf' : mimeType === 'image/png' ? 'png' : 'jpg';
      const fileName = `${doc.fileName || 'RC'}.${extension}`;

      const loadedFile = new File([blob], fileName, { type: mimeType });
      doc.file = loadedFile;

      // Update component input property for child AI component
      this.vehicleFile = loadedFile;
      console.log('✅ Vehicle/RC file loaded for AI:', loadedFile);
    },
    error: (err) => {
      console.error('❌ Failed to load Vehicle file for AI:', err);
    }
  });
}

// Driver File Selection & Loading
onDriverFileSelected(file: File): void {
  this.driverFile = file;
}

private loadDriverFileForAI(doc: any): void {
  const request =
    `?uuid=${encodeURIComponent(doc.uuid)}` +
    `&referenceNo=${encodeURIComponent(this.referenceNo)}` +
    `&uploadType=document`;

  this.service.getService(
    `${this.apiConstant.getFileByReferenceNoAndUid}${request}`
  ).subscribe({
    next: (res: any) => {
      const base64Data = res?.data?.base64Data;
      if (!base64Data) return;

      const docType = res?.data?.docType || 'pdf';
      let mimeType = 'application/pdf';

      if (docType.toLowerCase() === 'png') {
        mimeType = 'image/png';
      } else if (docType.toLowerCase() === 'jpg' || docType.toLowerCase() === 'jpeg') {
        mimeType = 'image/jpeg';
      }

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      const extension = mimeType === 'application/pdf' ? 'pdf' : mimeType === 'image/png' ? 'png' : 'jpg';
      const fileName = `${doc.fileName || 'DL'}.${extension}`;

      const loadedFile = new File([blob], fileName, { type: mimeType });
      doc.file = loadedFile;

      // Update component input property for child AI component
      this.driverFile = loadedFile;
      console.log('✅ Driver/DL file loaded for AI:', loadedFile);
    },
    error: (err) => {
      console.error('❌ Failed to load Driver file for AI:', err);
    }
  });
}
private loadPolicyFileForAI(doc: any): void {
  const request =
    `?uuid=${encodeURIComponent(doc.uuid)}` +
    `&referenceNo=${encodeURIComponent(this.referenceNo)}` +
    `&uploadType=document`;

  this.service.getService(
    `${this.apiConstant.getFileByReferenceNoAndUid}${request}`
  ).subscribe({
    next: (res: any) => {
      const base64Data = res?.data?.base64Data;
      if (!base64Data) {
        console.warn('No base64 data found for Policy document');
        return;
      }

      const docType = res?.data?.docType || 'pdf';
      let mimeType = 'application/pdf';

      if (docType.toLowerCase() === 'png') {
        mimeType = 'image/png';
      } else if (docType.toLowerCase() === 'jpg' || docType.toLowerCase() === 'jpeg') {
        mimeType = 'image/jpeg';
      }

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });

      const extension =
        mimeType === 'application/pdf'
          ? 'pdf'
          : mimeType === 'image/png'
            ? 'png'
            : 'jpg';

      const fileName = `${doc.fileName || 'POLICY'}.${extension}`;

      const loadedFile = new File([blob], fileName, { type: mimeType });
      doc.file = loadedFile;

      // Update the component input property so child AI component unlocks automatically
      this.policyFile = loadedFile;

      console.log('✅ Existing Policy file loaded for AI:', loadedFile);
    },
    error: (err) => {
      console.error('❌ Failed to load Policy file for AI:', err);
    }
  });
}
// 1. Policy Auto Set

onPolicyAutoSet(fields: ExtractedField[]): void {
  if (!fields || fields.length === 0) {
    console.warn('Policy AI: No extracted fields received');
    return;
  }

  // Normalize OCR field names and values.
  const map: Record<string, string> = {};

  fields.forEach((field) => {
    if (field?.key && field.value !== undefined && field.value !== null) {
      const key = String(field.key)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

      const value = String(field.value).trim();

      if (key && value && value.toUpperCase() !== 'NA') {
        map[key] = value;
      }
    }
  });

  const getValue = (keys: string[]): string | null => {
    for (const key of keys) {
      const value = map[key];

      if (value && value.trim() !== '') {
        return value.trim();
      }
    }

    return null;
  };

  // Convert DD/MM/YYYY or DD-MM-YYYY to YYYY-MM-DD.
  // Keep unrecognized formats unchanged rather than guessing.
  const normalizePolicyDate = (value: string | null): string | null => {
    if (!value) return null;

    const text = value.trim();

    const isoMatch = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      const date = new Date(+year, +month - 1, +day);

      if (
        date.getFullYear() === +year &&
        date.getMonth() === +month - 1 &&
        date.getDate() === +day
      ) {
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      }

      return null;
    }

    const match = text.match(/^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})$/);

    if (!match) return text;

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    const date = new Date(year, month - 1, day);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null;
    }

    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  
const updatedValues: Record<string, string> = {};

// Fields marked readonly in Policy Details HTML.
// AI must not overwrite these fields.
const readonlyPolicyControls = new Set<string>([
  'deputationDate',
  'deputingOfficeCode',
  'insurer',
  'deputingAddress',
  'claimNo',
  'underwriting',
  'underwritingOffice',
  'policyNo',
  'policyFrom',
  'policyTo',
  'insuredName',
  'contact',
  'email',
  'address'
]);

const setIfPresent = (
  controlName: string,
  keys: string[],
  transform?: (value: string) => string | null
): void => {

  // Skip readonly fields.
  if (readonlyPolicyControls.has(controlName)) {
    console.log(`AI skipped readonly field: ${controlName}`);
    return;
  }

  // Make sure the control exists.
  if (!this.policyForm.get(controlName)) {
    console.warn(`Policy control not found: ${controlName}`);
    return;
  }

  const value = getValue(keys);
  if (!value) return;

  const finalValue = transform ? transform(value) : value;

  if (finalValue !== null && finalValue.trim() !== '') {
    updatedValues[controlName] = finalValue;
  }
};


  // Deputation details
  setIfPresent('insurer', [
    'insurer',
    'insurername',
    'insurancecompany',
    'companyname'
  ]);

  setIfPresent('claimNo', [
    'claimno',
    'claimnumber',
    'claimrefno'
  ]);

  // Insurance details
  setIfPresent('policyNo', [
    'policyno',
    'policynumber',
    'policyid'
  ]);

  setIfPresent('underwriting', [
    'underwriting',
    'underwritingofficecode',
    'uwcode'
  ]);

  setIfPresent('underwritingOffice', [
    'underwritingoffice',
    'uwoffice',
    'branch'
  ]);

  setIfPresent('asPerPolicy', [
  'endorsement',
  'endorsementno',
  'endorsementnumber'
]);

  setIfPresent(
    'policyFrom',
    [
      'policyfrom',
      'policystartdate',
      'effectivedate',
      'periodfrom',
      'fromdate'
    ],
    normalizePolicyDate
  );

  // Important fix: backend returns "Policy End Date".
  setIfPresent(
    'policyTo',
    [
      'policyto',
      'policyenddate',
      'policyexpirydate',
      'policyexpiry',
      'validtill',
      'periodto',
      'todate'
    ],
    normalizePolicyDate
  );

  setIfPresent('idv', [
    'idv',
    'insureddeclaredvalue',
    'vehicleidv'
  ]);

  setIfPresent('nilDep', [
    'nildep',
    'nildepreciation',
    'zerodep'
  ]);

  setIfPresent('breakIn', [
    'breakin',
    'breakininsurance'
  ]);

  setIfPresent('previousPolicy', [
    'previouspolicy',
    'prevpolicyno'
  ]);

  setIfPresent('thirdPartyPolicy', [
    'thirdpartypolicy',
    'tppolicy'
  ]);

  setIfPresent('hpa', [
    'hpa',
    'hypothecation',
    'hpawith'
  ]);

  setIfPresent('ncb', [
    'ncb',
    'noclaimbonus'
  ]);

  setIfPresent('claimSr', [
    'claimsr',
    'claimserialno'
  ]);

  // Insured details
  setIfPresent('insuredName', [
    'insured',
    'insuredname',
    'policyholder',
    'ownername',
    'name'
  ]);

  setIfPresent('contact', [
    'contact',
    'contactno',
    'phone',
    'mobile'
  ]);

  setIfPresent('email', [
    'email',
    'emailid',
    'mail'
  ]);

  setIfPresent('address', [
    'address',
    'insuredaddress',
    'communicationaddress'
  ]);

  console.log('Policy AI raw fields:', fields);
  console.log('Policy AI normalized fields:', map);
  console.log('Policy form values to patch:', updatedValues);

  if (Object.keys(updatedValues).length === 0) {
    console.warn('Policy AI: No matching form fields found');
    return;
  }

  this.policyForm.patchValue(updatedValues);
  this.policyForm.updateValueAndValidity();

  console.log('Policy form after AI mapping:', this.policyForm.value);
}

// 2. Vehicle Particulars Auto Set
onVehicleAutoSet(fields: ExtractedField[]): void {
  if (!fields || fields.length === 0) return;

  // ---------------------------------------------------------
  // 1. Normalize OCR keys
  // ---------------------------------------------------------
  const map: { [key: string]: string } = {};

  fields.forEach(f => {
    if (f?.key && f?.value !== undefined && f?.value !== null) {
      const cleanKey = String(f.key)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

      const cleanValue = String(f.value).trim();

      if (cleanKey && cleanValue) {
        map[cleanKey] = cleanValue;
      }
    }
  });

  // ---------------------------------------------------------
  // 2. Helper: get first matching OCR value
  // ---------------------------------------------------------
  const getValue = (possibleKeys: string[]): string | null => {
    for (const key of possibleKeys) {
      const value = map[key];

      if (
        value !== undefined &&
        value !== null &&
        String(value).trim() !== ''
      ) {
        return String(value).trim();
      }
    }

    return null;
  };


  const normalizeYear = (value: string | null): string | null => {
    if (!value) return null;

    const text = value.trim();

    // Exact 4-digit year
    if (/^\d{4}$/.test(text)) {
      return text;
    }

    // Find a 4-digit year anywhere in the value
    const yearMatch = text.match(/\b(19|20)\d{2}\b/);

    if (yearMatch) {
      return yearMatch[0];
    }

    return null;
  };

  const normalizeDate = (value: string | null): Date | null => {
    if (!value) return null;

    const text = value.trim();

    // DD/MM/YYYY
    let match = text.match(
      /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/
    );

    if (match) {
      const day = Number(match[1]);
      const month = Number(match[2]);
      const year = Number(match[3]);

      const date = new Date(year, month - 1, day);

      if (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      ) {
        return date;
      }

      return null;
    }

    // YYYY-MM-DD
    match = text.match(
      /^(\d{4})-(\d{1,2})-(\d{1,2})$/
    );

    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);

      const date = new Date(year, month - 1, day);

      if (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      ) {
        return date;
      }
    }

    // Try normal JS parsing as final fallback
    const parsed = new Date(text);

    if (!isNaN(parsed.getTime())) {
      return parsed;
    }

    return null;
  };

  // ---------------------------------------------------------
  // 5. Normalize numeric values
  // ---------------------------------------------------------
  const normalizeNumber = (value: string | null): string | null => {
    if (!value) return null;

    const cleaned = value
      .trim()
      .replace(/,/g, '')
      .replace(/\s+/g, ' ');

    return cleaned || null;
  };

  // ---------------------------------------------------------
  // 6. Normalize registration number
  // ---------------------------------------------------------
  const normalizeRegistrationNo = (
    value: string | null
  ): string | null => {
    if (!value) return null;

    return value
      .trim()
      .replace(/\s+/g, '')
      .toUpperCase();
  };

  // ---------------------------------------------------------
  // 7. Normalize text
  // ---------------------------------------------------------
  const normalizeText = (value: string | null): string | null => {
    if (!value) return null;

    const cleaned = value
      .trim()
      .replace(/\s+/g, ' ');

    return cleaned || null;
  };

  // ---------------------------------------------------------
  // 8. Updated form values
  // ---------------------------------------------------------
  const updatedValues: { [key: string]: any } = {};

  // =========================================================
  // VEHICLE IDENTIFICATION
  // =========================================================

  // Registration Number
  const registrationNo = normalizeRegistrationNo(
    getValue([
      'regno',
      'registrationno',
      'registrationnumber',
      'regnno',
      'regnumber',
      'registration',
      'vehicleregno',
      'vehicleregistrationno',
      'vehicleregistrationnumber'
    ])
  );

  /* if (registrationNo) {
    updatedValues['regNo'] = registrationNo;
  } */

  // Date of Registration
  const dorValue = getValue([
    'regdate',
    'regdateofregistration',
    'dateofregistration',
    'registrationdate',
    'dor',
    'dateofreg',
    'dateofregn',
    'dateofregistration',
    'regndate'
  ]);

  const dor = normalizeDate(dorValue);

  if (dor) {
    updatedValues['dor'] = dor;
  }

  // Owner Name
  const ownerName = normalizeText(
    getValue([
      'ownername',
      'regowner',
      'registeredowner',
      'registeredownername',
      'name',
      'insuredname',
      'owner'
    ])
  );

  if (ownerName) {
    updatedValues['regOwner'] = ownerName;
  }

  // Owner Serial Number
  const ownerSr = normalizeText(
    getValue([
      'osno',
      'ownersno',
      'ownerserialno',
      'ownerserialnumber',
      'ownersr',
      'ownerserial',
      'sno',
      'serialno',
      'serialnumber'
    ])
  );

  if (ownerSr) {
    updatedValues['ownerSr'] = ownerSr;
  }

  // =========================================================
  // CHASSIS / ENGINE
  // =========================================================

  const chassisNo = normalizeText(
    getValue([
      'chassisno',
      'chassisnumber',
      'chassis',
      'vin',
      'vehicleidentificationnumber'
    ])
  );

  if (chassisNo) {
    updatedValues['chassisNo'] = chassisNo;
  }

  const motorNo = normalizeText(
    getValue([
      'engineno',
      'enginenumber',
      'enginemotorno',
      'enginemotornumber',
      'motornumber',
      'motorno',
      'engine',
      'motor'
    ])
  );

  if (motorNo) {
    updatedValues['motorNo'] = motorNo;
  }

  // =========================================================
  // VEHICLE MAKE / MODEL / VARIANT
  // =========================================================

  const company = normalizeText(
    getValue([
      'make',
      'maker',
      'manufacturer',
      'company',
      'vehiclemake',
      'vehiclemaker',
      'manufacturermake'
    ])
  );

  if (company) {
    updatedValues['company'] = company;
  }

  const model = normalizeText(
    getValue([
      'model',
      'vehiclemodel',
      'modelname'
    ])
  );

  if (model) {
    updatedValues['model'] = model;
  }

  const variant = normalizeText(
    getValue([
      'variant',
      'vehiclevariant',
      'variantname',
      'modelvariant'
    ])
  );

  if (variant) {
    updatedValues['variant'] = variant;
  }

  // If a combined Make + Model + Variant value is returned
  const makeVariant = normalizeText(
    getValue([
      'makevariant',
      'makeandvariant',
      'makeandmodel',
      'vehiclemakevariant'
    ])
  );

  if (makeVariant) {
    updatedValues['makeVariant'] = makeVariant;
  }

  // =========================================================
  // MANUFACTURING YEAR
  // =========================================================

  const mfgYear = normalizeYear(
    getValue([
      'mfgdt',
      'mfgdate',
      'mfg',
      'mfgyear',
      'manufacturingyear',
      'manufactureyear',
      'yearofmanufacture',
      'manufacturingdate',
      'yearofmfg',
      'year'
    ])
  );

  if (mfgYear) {
    updatedValues['mfgYear'] = mfgYear;
  }

  // =========================================================
  // VEHICLE SPECIFICATIONS
  // =========================================================

  const cubicCap = normalizeNumber(
    getValue([
      'cucap',
      'cubiccapacity',
      'cubiccap',
      'cubiccapacitycc',
      'cc',
      'enginecapacity',
      'enginecc'
    ])
  );

  if (cubicCap) {
    updatedValues['cubicCap'] = cubicCap;
  }

  const unladenWt = normalizeNumber(
    getValue([
      'unladenwt',
      'unladenweight',
      'unladenweightkg',
      'unladen'
    ])
  );

  if (unladenWt) {
    updatedValues['unladenWt'] = unladenWt;
  }

  const ladenWt = normalizeNumber(
    getValue([
      'ladenwt',
      'ladenweight',
      'ladenweightkg',
      'laden'
    ])
  );

  if (ladenWt) {
    updatedValues['ladenWt'] = ladenWt;
  }

  const seatingCapacity = normalizeNumber(
    getValue([
      'seatingc',
      'seatingcapacity',
      'seatingcapacityincludingdriver',
      'seating',
      'seatingcap'
    ])
  );

  if (seatingCapacity) {
    updatedValues['seatingCapacity'] = seatingCapacity;
  }

  // =========================================================
  // FUEL / COLOUR / BODY TYPE
  // =========================================================

  const fuel = normalizeText(
    getValue([
      'fuel',
      'fueltype',
      'typeofuel',
      'fuelused'
    ])
  );

  if (fuel) {
    updatedValues['fuel'] = fuel;
  }

  const colour = normalizeText(
    getValue([
      'colour',
      'color',
      'vehiclecolour',
      'vehiclecolor'
    ])
  );

  if (colour) {
    updatedValues['colour'] = colour;
  }

  const bodyType = normalizeText(
    getValue([
      'bodytype',
      'typeofbody',
      'vehiclebodytype',
      'body'
    ])
  );

  if (bodyType) {
    updatedValues['bodyType'] = bodyType;
  }

  const vehicleType = normalizeText(
    getValue([
      'vehicletype',
      'typeofvehicle',
      'vehiclecategory',
      'category',
      'classofvehicle'
    ])
  );

  if (vehicleType) {
    updatedValues['vehicleType'] = vehicleType;
  }

  // =========================================================
  // ODOMETER
  // =========================================================

  const odometer = normalizeNumber(
    getValue([
      'odometer',
      'odometerreading',
      'kmreading',
      'kilometerreading',
      'kilometres',
      'kilometers'
    ])
  );

  if (odometer) {
    updatedValues['odometer'] = odometer;
  }

  // =========================================================
  // PUCC / FITNESS / TAX
  // =========================================================

  const puccValue = getValue([
    'pucc',
    'puc',
    'puccvalidupto',
    'pucvalidupto',
    'pollutionvalidupto',
    'pollutioncertificatevalidupto'
  ]);

  const pucc = normalizeDate(puccValue);

  if (pucc) {
    updatedValues['pucc'] = pucc;
  }

  const fitnessValue = getValue([
    'fitnessupto',
    'fitnessvalidupto',
    'fitnessvalidity',
    'fitnessdate',
    'fitness'
  ]);

  const fitnessUpto = normalizeDate(fitnessValue);

  if (fitnessUpto) {
    updatedValues['fitnessUpto'] = fitnessUpto;
  }

  const taxValue = getValue([
    'taxupto',
    'taxvalidupto',
    'taxvalidity',
    'taxdate',
    'roadtaxupto',
    'tax'
  ]);

  const taxUpto = normalizeDate(taxValue);

  if (taxUpto) {
    updatedValues['taxUpto'] = taxUpto;
  }

  // =========================================================
  // PERMIT DETAILS
  // =========================================================

  const permitType = normalizeText(
    getValue([
      'permittype',
      'typeofpermit',
      'permit'
    ])
  );

  if (permitType) {
    updatedValues['permitType'] = permitType;
  }

  const permitValidityValue = getValue([
    'permitvalidity',
    'permitvalidupto',
    'permitexpiry',
    'permitexpirydate',
    'permitvaliditydate'
  ]);

  const permitValidity = normalizeDate(permitValidityValue);

  if (permitValidity) {
    updatedValues['permitValidity'] = permitValidity;
  }

  const permitAuthorizationValue = getValue([
    'permitauthorization',
    'authorizationupto',
    'authorizationvalidupto',
    'authorizationvalidity',
    'authorizationexpiry',
    'authorizationexpirydate'
  ]);

  const permitAuthorization = normalizeDate(
    permitAuthorizationValue
  );

  if (permitAuthorization) {
    updatedValues['permitAuthorization'] = permitAuthorization;
  }

  const authorizationNumber = normalizeText(
    getValue([
      'authorizationnumber',
      'authorizationno',
      'authnumber',
      'authno'
    ])
  );

  if (authorizationNumber) {
    updatedValues['authorizationNumber'] = authorizationNumber;
  }

  const permitNumber = normalizeText(
    getValue([
      'permitnumber',
      'permitno',
      'permitregistrationnumber',
      'permitregno'
    ])
  );

  if (permitNumber) {
    updatedValues['permitNumber'] = permitNumber;
  }

  // =========================================================
  // USE OF VEHICLE / OTHER
  // =========================================================

  const useOfVehicle = normalizeText(
    getValue([
      'useofvehicle',
      'vehicleuse',
      'purposeofvehicle',
      'usage',
      'usageofvehicle'
    ])
  );

  if (useOfVehicle) {
    updatedValues['useOfVehicle'] = useOfVehicle;
  }

  const others = normalizeText(
    getValue([
      'others',
      'other',
      'otherdetails',
      'remarks',
      'additionaldetails'
    ])
  );

  if (others) {
    updatedValues['others'] = others;
  }

  // =========================================================
  // DEBUG
  // =========================================================

  console.log('📌 Vehicle OCR Raw Fields:', fields);
  console.log('📌 Vehicle Extracted Map:', map);
  console.log('📌 Vehicle Form Values To Patch:', updatedValues);

  // =========================================================
  // PATCH ONLY REAL vehicleForm CONTROLS
  // =========================================================

  if (Object.keys(updatedValues).length > 0) {
    this.vehicleForm.patchValue(updatedValues);

    // Force validation to run immediately
    this.vehicleForm.updateValueAndValidity();

    console.log(
      '✅ Vehicle form after AI mapping:',
      this.vehicleForm.value
    );

    console.log(
      '✅ Vehicle form validity:',
      this.vehicleForm.valid
    );

    console.log(
      '⚠️ Vehicle form errors:',
      Object.keys(this.vehicleForm.controls)
        .filter(key => this.vehicleForm.get(key)?.invalid)
        .map(key => ({
          field: key,
          value: this.vehicleForm.get(key)?.value,
          errors: this.vehicleForm.get(key)?.errors
        }))
    );
  }
}
// 3. Driver Particulars Auto Set
onDriverAutoSet(fields: ExtractedField[]): void {
  if (!fields || fields.length === 0) {
    console.warn('⚠️ Driver AI: No extracted fields received');
    return;
  }
  

   // ---------------------------------------------------------
  // SAFETY CHECK:
  // Driver AI must receive a Driving Licence document.
  // Reject Vehicle RC extraction accidentally sent here.
  // ---------------------------------------------------------
  const normalizedKeys = fields
    .map(f =>
      String(f?.key || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
    );

  const looksLikeVehicleRC =
    normalizedKeys.includes('regnnumber') ||
    normalizedKeys.includes('dateofregn') ||
    normalizedKeys.includes('chassisnumber') ||
    normalizedKeys.includes('enginemotornumber') ||
    normalizedKeys.includes('regnvalidity');

  if (looksLikeVehicleRC) {
    console.error(
      '❌ DRIVER AI received Vehicle RC data. Driver form was NOT updated.',
      fields
    );

    return;
  }


  // ---------------------------------------------------------
  // 1. Normalize OCR fields
  // ---------------------------------------------------------
  const map: { [key: string]: string } = {};

  fields.forEach(f => {
    if (
      f?.key !== undefined &&
      f?.key !== null &&
      f?.value !== undefined &&
      f?.value !== null
    ) {
      const cleanKey = String(f.key)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

      const cleanValue = String(f.value).trim();

      if (cleanKey && cleanValue) {
        map[cleanKey] = cleanValue;
      }
    }
  });

  console.log('🚗 DRIVER AI RAW:', fields);
  console.log('🚗 DRIVER AI MAP:', map);

  // ---------------------------------------------------------
  // 2. Get value using aliases
  // ---------------------------------------------------------
  const getValue = (keys: string[]): string | null => {
    for (const key of keys) {
      const cleanKey = key
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

      const value = map[cleanKey];

      if (
        value !== undefined &&
        value !== null &&
        String(value).trim() !== ''
      ) {
        return String(value).trim();
      }
    }

    return null;
  };

  // ---------------------------------------------------------
  // 3. Convert OCR date -> Date
  // ---------------------------------------------------------
  const normalizeDate = (value: string | null): Date | null => {
    if (!value) return null;

    const text = value.trim();

    // DD/MM/YYYY
    // DD-MM-YYYY
    // DD.MM.YYYY
    let match = text.match(
      /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/
    );

    if (match) {
      const day = Number(match[1]);
      const month = Number(match[2]);
      const year = Number(match[3]);

      const date = new Date(year, month - 1, day);

      if (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      ) {
        return date;
      }

      return null;
    }

    // YYYY-MM-DD
    match = text.match(
      /^(\d{4})-(\d{1,2})-(\d{1,2})$/
    );

    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);

      const date = new Date(year, month - 1, day);

      if (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
      ) {
        return date;
      }

      return null;
    }

    const parsed = new Date(text);

    return isNaN(parsed.getTime()) ? null : parsed;
  };

  // ---------------------------------------------------------
  // 4. Text cleanup
  // ---------------------------------------------------------
  const normalizeText = (value: string | null): string | null => {
    if (!value) return null;

    const cleaned = value
      .trim()
      .replace(/\s+/g, ' ');

    return cleaned || null;
  };

  // ---------------------------------------------------------
  // 5. DL number cleanup
  // ---------------------------------------------------------
  const normalizeDLNo = (value: string | null): string | null => {
    if (!value) return null;

    return value
      .trim()
      .replace(/\s+/g, '')
      .toUpperCase();
  };

  const updatedValues: { [key: string]: any } = {};

  // =========================================================
  // DRIVER IDENTIFICATION
  // =========================================================

  const dlNo = normalizeDLNo(
    getValue([
      'dlno',
      'dlnumber',
      'dl',
      'drivinglicenseno',
      'drivinglicensenumber',
      'licenseno',
      'licensenumber',
      'licenceno',
      'licencenumber'
    ])
  );

  if (dlNo) {
    updatedValues['dlNo'] = dlNo;
  }

  const driverName = normalizeText(
    getValue([
      'drivername',
      'nameofdriver',
      'name',
      'holdername',
      'fullname',
      'nameofholder',
      'licenceholdername',
      'licenseholdername'
    ])
  );

  if (driverName) {
    updatedValues['driverName'] = driverName;
  }

  // =========================================================
  // DATE OF BIRTH
  // =========================================================

  const dob = normalizeDate(
    getValue([
      'dob',
      'dateofbirth',
      'birthdate',
      'birth'
    ])
  );

  if (dob) {
    updatedValues['dob'] = dob;
  }

  // =========================================================
  // ADDRESS
  // =========================================================

  const address = normalizeText(
    getValue([
      'address',
      'presentaddress',
      'permanentaddress',
      'currentaddress',
      'residentialaddress',
      'communicationaddress'
    ])
  );

  if (address) {
    updatedValues['address'] = address;
  }

  // =========================================================
  // PINCODE
  // =========================================================

  const pincode = normalizeText(
    getValue([
      'pincode',
      'pin',
      'postalcode',
      'zipcode',
      'zip'
    ])
  );

  if (pincode) {
    updatedValues['pincode'] = pincode;
  }

  // =========================================================
  // CITY
  // =========================================================

  const city = normalizeText(
    getValue([
      'city',
      'district',
      'town',
      'citydistrict'
    ])
  );

  if (city) {
    updatedValues['city'] = city;
  }

  // =========================================================
  // STATE
  // =========================================================

  const state = normalizeText(
    getValue([
      'state',
      'statename'
    ])
  );

  if (state) {
    updatedValues['state'] = state;
  }

  // =========================================================
  // ISSUED ON
  // =========================================================

  const issuedOn = normalizeDate(
    getValue([
      'issuedon',
      'issuedate',
      'dateofissue',
      'dateofissuance',
      'doi',
      'licenceissuedate',
      'licenseissuedate'
    ])
  );

  if (issuedOn) {
    updatedValues['issuedOn'] = issuedOn;
  }

  // =========================================================
  // LICENCE TYPE
  // =========================================================
  // IMPORTANT:
  // licenceType is a multiple-select in your form.
  // Therefore patch an ARRAY.

  const licenceTypeRaw = normalizeText(
    getValue([
      'licensetype',
      'licencetype',
      'typeoflicence',
      'typeoflicense',
      'classofvehicle',
      'classofvehicles',
      'cov',
      'vehicleclass',
      'vehicleclasses'
    ])
  );

  if (licenceTypeRaw) {
    const licenceTypes = licenceTypeRaw
      .split(/[,;/|]+/)
      .map(value => value.trim())
      .filter(value => value !== '');

    if (licenceTypes.length > 0) {
      updatedValues['licenceType'] = licenceTypes;
    }
  }

  // =========================================================
  // VALIDITY - NON TRANSPORT
  // =========================================================

  const validUptoNt = normalizeDate(
    getValue([
      'validuptont',
      'validityuptont',
      'validitynt',
      'ntvalidity',
      'ntvalidupto',
      'nontransportvalidity',
      'nontransportvalidupto',
      'nontransport'
    ])
  );

  if (validUptoNt) {
    updatedValues['validUptoNt'] = validUptoNt;
  }

  // =========================================================
  // VALIDITY - TRANSPORT
  // =========================================================

  const validUptoTv = normalizeDate(
    getValue([
      'validuptotv',
      'validityuptotv',
      'validitytv',
      'tvvalidity',
      'tvvalidupto',
      'transportvalidity',
      'transportvalidupto',
      'transport'
    ])
  );

  if (validUptoTv) {
    updatedValues['validUptoTv'] = validUptoTv;
  }

  // =========================================================
  // ENDORSEMENT
  // =========================================================

  const endorsement = normalizeText(
    getValue([
      'endorsement',
      'endorsements',
      'endorsementno',
      'endorsementnumber',
      'badge'
    ])
  );

  if (endorsement) {
    updatedValues['endorsement'] = endorsement;
  }

  // =========================================================
  // ISSUING AUTHORITY
  // =========================================================

  const issuingAuthority = normalizeText(
    getValue([
      'issuingauthority',
      'issuingauthorityname',
      'issuingrto',
      'rto',
      'rtoname',
      'authority',
      'licensingauthority',
      'licenceauthority',
      'licenseauthority'
    ])
  );

  if (issuingAuthority) {
    updatedValues['issuingAuthority'] = issuingAuthority;
  }

  // =========================================================
  // OPTIONAL DRIVER FIELDS
  // =========================================================

  const relationshipOfDriver = normalizeText(
    getValue([
      'relationshipofdriver',
      'driverrelationship',
      'relationship'
    ])
  );

  if (relationshipOfDriver) {
    updatedValues['relationshipOfDriver'] = relationshipOfDriver;
  }

  // =========================================================
  // PATCH DRIVER FORM
  // =========================================================

  console.log('🚗 DRIVER VALUES TO PATCH:', updatedValues);

  if (Object.keys(updatedValues).length === 0) {
    console.warn(
      '⚠️ DRIVER AI: No matching fields found'
    );
    return;
  }

  this.driverParticularsForm.patchValue(updatedValues);
  this.driverParticularsForm.updateValueAndValidity();

  console.log(
    '✅ DRIVER FORM AFTER AI:',
    this.driverParticularsForm.value
  );

  console.log(
    '⚠️ DRIVER INVALID FIELDS:',
    Object.keys(this.driverParticularsForm.controls)
      .filter(key => this.driverParticularsForm.get(key)?.invalid)
      .map(key => ({
        field: key,
        value: this.driverParticularsForm.get(key)?.value,
        errors: this.driverParticularsForm.get(key)?.errors
      }))
  );
}
updatePolicyFile(): void {
  const policyDoc = this.inspectionDocuments?.find(
    (doc: any) => doc.type === 'POLICY'
  );
  
  console.log('📋 Policy document:', policyDoc);
  console.log('📄 Policy file:', policyDoc?.file);

  this.policyFile = policyDoc?.file || null;
}
getPolicyFile(): File | null {
  const policyDoc = this.inspectionDocuments?.find(
    (doc: any) => doc.type === 'POLICY'
  );

  console.log('📋 Policy document:', policyDoc);
  console.log('📄 Policy file:', policyDoc?.file);

  return policyDoc?.file || null;
}

//kishore end for rc,dl,policy mapping

  //kishore start
  removePartsRow(index: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        action: 'delete',
        message: 'Are you sure you want to delete this row?'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        const assembly = this.assemblies.at(index).value;
        const sr = assembly.sr;
        const insurenceGenId = assembly.insurenceGenId || this.insurenceGenId;

        if (sr) {
          // Only call API if SR exists (it's an existing record in DB)
          const selectedIds = [sr];
          const apiUrl = `${this.apiConstant.Delete_Labour_Part_list_Entery}idList=${selectedIds}&insurenceGenId=${insurenceGenId}`;

          this.service.deleteService(apiUrl).subscribe({
            next: (res) => {
              console.log('Deleted successfully from DB:', res);
              this.finalizeRowRemoval(index);
              alert('Row deleted successfully');
            },
            error: (err) => console.error('Delete failed:', err)
          });
        } else {
          // Just remove from UI if it was a newly added blank row
          this.finalizeRowRemoval(index);
        }
      }
    });
  }
  // Helper to handle UI cleanup after delete confirmation
  private finalizeRowRemoval(index: number) {
    this.assemblies.removeAt(index);
    if (this.labourList.length > index) {
      this.labourList.removeAt(index);
    }
    this.calculateTotals();
    this.updateCombinedSerialNumbers();
    this.getSurveyWizardDetails();
  }
  //kishore end




  addLabourRow(index?: number): void {
    const newLabourRow = this.createLabourRow();
    if (index !== undefined && index >= 0) {
      this.labourList.insert(index + 1, newLabourRow);
    } else {
      this.labourList.push(newLabourRow);
    }
    this.calculateTotals();
    this.updateCombinedSerialNumbers(); // Update orderSr for all rows

  }
  //kishore start
  removeLabourRow(index: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        action: 'delete',
        message: 'Are you sure you want to delete this labour row?'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.labourList.removeAt(index);
        this.snackBar.open('Labour row deleted successfully', 'Close', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });
        this.updateCombinedSerialNumbers();
      }
    });
  }

  private updateDamageOrderSr(): void {
  this.damagedesc.controls.forEach((control, index) => {
    control.patchValue(
      { orderSr: index + 1 },
      { emitEvent: false }
    );
  });
}
  //kishore end


  removeDamageRow(index: number): void {
    this.damagedesc.removeAt(index);
    this.updateDamageOrderSr();
  }

  get labourList(): FormArray {
    return this.labourForm.get('labourList') as FormArray;
  }
  get assemblies(): FormArray {
    return this.assemblyForm.get('assemblies') as FormArray;
  }
  get damagedesc(): FormArray {
    return this.damageDetails.get('damagedesc') as FormArray;
  }
  createAssemblyRow(): FormGroup {
    const row = this.fb.group({
      orderSr: [''],
      sr: [''],
      hsnCode: [''],
      assemblyName: [''],
      partType: [''],
      depreciation: [this.intimationDetails?.metalDep || ''],
      estimated: [],
      remarks: ['Not Allowed', Validators.maxLength(255)],
      allowed: [],
      gst: ['18%'],
      billSr: [''],
      withTaxwithTax: [0],
      depreciated: [0],
      assessed: [0],
      imt: ['No'], // ✅ ADD THIS LINE - Default value
      selected: [false],
    });
    this.setupCalculationSubscriptions(row);
    return row;
  }
  setupCalculationSubscriptions(row: FormGroup): void {
    const allowedControl = row.get('allowed');
    const gstControl = row.get('gst');
    const depreciationControl = row.get('depreciation');
    const imtControl = row.get('imt'); // <--- ADD THIS

    // Combine value changes with debounce to avoid rapid API calls
    allowedControl?.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.calculateDepreciation(row);
    });

    gstControl?.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.calculateDepreciation(row);
    });

    depreciationControl?.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.calculateDepreciation(row);
    });

    // ADD THIS BLOCK: When IMT changes, force a UI refresh or re-run calculation
    imtControl?.valueChanges.subscribe(() => {
      // We don't strictly need to call the API again, but we need to ensure
      // the parent array updates so the child ngOnChanges fires.
      // Calling calculateDepreciation ensures the row data is fresh.
      this.calculateDepreciation(row);
    });

    // Update remarks based on allowed value
    allowedControl?.valueChanges.subscribe(value => {
      const remarksControl = row.get('remarks');
      if (value && +value > 0) {
        remarksControl?.setValue('Allowed', { emitEvent: false });
      } else {
        remarksControl?.setValue('Not Allowed', { emitEvent: false });
      }
    });
  }
  calculateDepreciation(row: FormGroup): void {
    const allowed = row.get('allowed')?.value || 0;
    const gst = row.get('gst')?.value.replace('%', '') || '0';
    const depreciation = row.get('depreciation')?.value.replace('%', '') || '0';

    // Only call API if allowed amount is greater than 0 and depreciation is valid
    if (allowed > 0 && depreciation) {
      const url = `${this.apiConstant.Get_Amount_Gst_calculation}?amount=${allowed}&gst=${gst}&depreciationPercent=${depreciation}`;
      this.service.getService(url, '').subscribe(
        (res: any) => {
          if (res && res.httpStatus === 'OK' && res.data) {
            row.patchValue({
              withTaxwithTax: res.data.totalAmount,
              depreciated: res.data.depreciationAmount,
              assessed: res.data.assessedAmount
            });
          } else {
            console.warn('Invalid API response:', res);
            row.patchValue({
              withTaxwithTax: 0,
              depreciated: 0,
              assessed: 0
            });
          }
        },
        (error) => {
          console.error('Error fetching depreciation:', error);
          row.patchValue({
            withTaxwithTax: 0,
            depreciated: 0,
            assessed: 0
          });
        }
      );
    } else {
      // Reset values if allowed is 0 or depreciation is invalid
      row.patchValue({
        withTaxwithTax: 0,
        depreciated: 0,
        assessed: 0
      });
    }
  }

  createLabourRow(): FormGroup {
    const rows = this.fb.group({
      orderSr: [''],
      sr: [''],
      labourhsnCode: [''],
      labourPartsName: [''],
      remark: ['Not Allowed'],
      loaborEstimated: [''], // assuming only one 'loaborEstimated' is needed
      replace: [''],         // assuming only one 'replace' is needed
      repair: [''],
      paintEstimate: [0],
      // loaborEstimated:[''],
      allowed: [''],
      less: [''],
      comment: [''],
      labGst: [18],

      validators: this.atLeastOneFieldValidator()
    });


    // Set up value change subscriptions for API calls
    this.setupLabourCalculationSubscriptions(rows);
    return rows;
  }
  // Set up subscriptions for replace, repair, labGst, paintEstimate, and less fields
  // Set up subscriptions for replace, repair, labGst, paintEstimate, and less fields
  setupLabourCalculationSubscriptions(row: FormGroup): void {
    const replaceControl = row.get('replace');
    const repairControl = row.get('repair');
    const labGstControl = row.get('labGst');
    const paintEstimateControl = row.get('paintEstimate');
    const lessControl = row.get('less');

    // Subscribe to replace changes
    replaceControl?.valueChanges.pipe(debounceTime(300)).subscribe(value => {
      if (value) {
        repairControl?.setValue('', { emitEvent: false }); // Clear repair if replace is filled
      }
      this.callLabourCalculationApi(row);
    });

    // Subscribe to repair changes
    repairControl?.valueChanges.pipe(debounceTime(300)).subscribe(value => {
      if (value) {
        replaceControl?.setValue('', { emitEvent: false }); // Clear replace if repair is filled
      }
      this.callLabourCalculationApi(row);
    });

    // Subscribe to labGst, paintEstimate, and less
    labGstControl?.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.callLabourCalculationApi(row);
    });

    paintEstimateControl?.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.callPaintCalculationApi(row);
    });

    lessControl?.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.callPaintCalculationApi(row);
    });
  }
  atLeastOneFieldValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const replace = group.get('replace')?.value;
      const repair = group.get('repair')?.value;
      return replace || repair ? null : { atLeastOneRequired: true };
    };
  }
  // Call the first API for replaceAmount, repairAmount, and labourPercent
  callLabourCalculationApi(row: FormGroup): void {
    const replaceAmount = row.get('replace')?.value || '';
    const repairAmount = row.get('repair')?.value || '';
    const labourPercent = row.get('labGst')?.value || 0; // Default to 18 if not provided

    // Only call API if at least one of replaceAmount or repairAmount is provided
    if (replaceAmount || repairAmount) {
      const url = `${this.apiConstant.Get_Labour_Calculation}?replaceAmount=${replaceAmount}&repairAmount=${repairAmount}&labourPercent=${labourPercent}`;
      this.service.getService(url, '').subscribe(
        (res: any) => {
          if (res && res.httpStatus === 'OK' && res.data) {
            this.replaceGst = res.data.replaceGst
            row.patchValue({
              remark: res.data.remarks || ''
            });
          } else {
            console.warn('Invalid API response for labour calculation:', res);
            row.patchValue({
              remark: ''
            });
          }
        },
        (error) => {
          console.error('Error fetching labour calculation:', error);
          row.patchValue({
            remark: ''
          });
        }
      );
    } else {
      // Reset remark if no valid input
      row.patchValue({
        remark: ''
      });
    }
  }

  // Call the second API for paintEstmate and lessPaintPercent
  callPaintCalculationApi(row: FormGroup): void {
    const paintEstimate = row.get('paintEstimate')?.value || '';
    const lessPaintPercent = row.get('less')?.value || '';

    // Only call API if both paintEstimate and lessPaintPercent are provided
    if (paintEstimate && lessPaintPercent) {
      const url = `${this.apiConstant.Get_Labour_Calculation}?paintEstmate=${paintEstimate}&lessPaintPercent=${lessPaintPercent}`;
      this.service.getService(url, '').subscribe(
        (res: any) => {
          if (res && res.httpStatus === 'OK' && res.data) {
            row.patchValue({
              allowed: res.data.allowedPaintAmount || ''
            });
          } else {
            console.warn('Invalid API response for paint calculation:', res);
            row.patchValue({
              allowed: ''
            });
          }
        },
        (error) => {
          console.error('Error fetching paint calculation:', error);
          row.patchValue({
            allowed: ''
          });
        }
      );
    } else {
      // Reset allowed if no valid input
      row.patchValue({
        allowed: ''
      });
    }
  }
  /* createDamageAssemblyRow(partsName: string = '', description: string = ''): FormGroup {
    return this.fb.group({
      partsName: [partsName, Validators.required],
      description: [description],
    });
  } */

  //kishore change 17-11-2026
  createDamageAssemblyRow(
  partsName: string = '',
  description: string = '',
  sr: number | null = null,
  orderSr: number | null = null
): FormGroup {
  return this.fb.group({
    sr: [sr],
    orderSr: [orderSr],
    partsName: [partsName, Validators.required],
    description: [description, Validators.maxLength(1200)]
  });
}



  // Change -- Aman -- Start
  roleId: any;
  // Change -- Aman -- End

  flag: number = 0;
  driverParticularsFormApi: any;
  viewImages: boolean = false;
  viewDoc: boolean = false;
  private inputSubject = new Subject<Event>();
private buildLiveVerificationUrl(): void {
  try {
    const reactBase =
      this.apiConstant.reactApplicationLink ||
      `${window.location.protocol}//${window.location.hostname}:3000`;

    const url = new URL('/misc/live-verify', reactBase);

    url.searchParams.set('cattleIntimationGenId', String(this.insurenceGenId));
    url.searchParams.set('companyGenId', String(this.companyGenId));
    url.searchParams.set('claimType', 'MOTOR');

    if (this.referenceNo) {
      url.searchParams.set('referenceNo', String(this.referenceNo));
    }

    const authQuery = buildReactAuthQuery();

    if (authQuery) {
      new URLSearchParams(authQuery).forEach((value, key) => {
        url.searchParams.set(key, value);
      });
    }

    this.liveVerificationUrl =
      this.sanitizer.bypassSecurityTrustResourceUrl(url.toString());

    console.log('Live Verification URL:', url.toString());

  } catch (error) {
    console.error('Unable to build Live Verification URL', error);
    this.liveVerificationUrl = null;
  }
}

  ngOnInit(): void {
    // Initialize local storage values
    this.companyGenId = localStorage.getItem('companyGenId');
    this.insurenceGenId = localStorage.getItem('insurenceGenId');
    this.referenceNo = localStorage.getItem('referenceNo');
    this.buildLiveVerificationUrl();
    this.userName = localStorage.getItem('userName');
    this.fullName = localStorage.getItem('fullName');
    this.surveyType = localStorage.getItem('surveyType');
    this.asset = localStorage.getItem('asset');
    this.regAbbreviation = localStorage.getItem('regAbbreviation')
    this.selectedTabIndex = Number(localStorage.getItem('selectedTabIndex'));

    const savedMediaSection = localStorage.getItem('showMediaSection');
    this.services = localStorage.getItem('service')?.split(',') || [];

    this.commonInterfaceDate = localStorage.getItem('commonInterfaceDate');
   

    if (savedMediaSection !== null) {
      this.showMediaSection = JSON.parse(savedMediaSection);
    } else {
      this.showMediaSection = true; // or true
      localStorage.setItem('showMediaSection', JSON.stringify(this.showMediaSection));
    }

    this.inputSubject
      .pipe(debounceTime(500))
      .subscribe(event => this.onContentInputs(event));




    // Change -- Mohit -- Start -- 02-04-2026
    this.inspectionDocuments.forEach(doc => {
      if (doc.type === 'INVOICE') {
        doc.fileList = [{}]; // first empty row
      }
    });
    this.inspectionDocuments.forEach(doc => {
      if (doc.type === 'INVOICE' || doc.type === 'OTHER_DOCUMENT') {
        if (!doc.fileList || doc.fileList.length === 0) {
          doc.fileList = [{}]; // ✅ default one row
        }
      }
    });
    if (this.referenceNo) {
      this.getSurveyWizardDetails();
    }
    //kishore start
    this.loadExistingAiDocuments();
    //kishore end
    const data = localStorage.getItem("inspectionDocs");

    if (data) {
      this.inspectionMediaItems = JSON.parse(data);
      console.log("✅ Loaded from localStorage:", this.inspectionMediaItems);
    }

    // Change -- Aman -- Start -- 08-09-2025
    this.viewDoc = (localStorage.getItem('docView') ?? 'false') === 'true';
    if (this.viewDoc == true) {
      this.viewDoc = false;
      this.fetchMediaFiles("document");
    }
    this.viewImages = (localStorage.getItem('imagesView') ?? 'false') === 'true';
    if (this.viewImages == true) {
      this.viewImages = false;
      this.fetchMediaFiles("images");
    }
    // Change -- Aman -- End -- 08-09-2025


    // Change -- Aman -- Start
    this.roleId = (localStorage.getItem('roleId') || '').split(',').map(id => id.trim());
    // Change -- Aman -- End

    this.flag = 1;
    // Log initial form state and API constant
    console.log('Initial form value:', this.vehicleForm.value);
    console.log('API Constant:', this.apiConstant);
    // Set up subscriptions for assemblies
    this.assemblies.valueChanges.subscribe(() => {
      this.calculatePartTypeSummary();
      this.calculateTotals();
    });

    // Set up initial sync for the first row
    this.setupSyncForRow(0);

    // Fetch initial data
    this.setupAutocomplete();
    this.partsCalculationApi();

    // // Change -- Aman -- Start -- 06-09-2025
    // this.fetchMediaFiles();
    // // Change -- Aman -- End -- 06-09-2025

    // Patch default values with dynamic data
    // this.patchDefaultFormValues();

    // Fetch and patch API data
    this.getSurveyWizardDetails();
    this.finalconclusionForm.get('lessMetalParts')
      ?.valueChanges
      .subscribe(() => {
        this.calculateSalvageCharges();
      });

    this.finalconclusionForm.get('lessassessment')
      ?.valueChanges
      .subscribe(() => {
        this.calculateAverageClause();
      });

    this.metalCalculation.get('subtotal')?.valueChanges.subscribe(() => {
      console.log('Subtotal changed FORM:', this.metalCalculation.get('subtotal')?.value);
      console.log('Subtotal VALUE:', this.subTotal);
    });

    // Setup vehicle type autocomplete
    this.filteredVehicleTypes = this.vehicleForm.get('vehicleType')!.valueChanges.pipe(
      startWith(this.vehicleForm.get('vehicleType')?.value || ''),
      map(value => {
        console.log('Filtering vehicle types with value:', value);
        return this._filterTypes(value || '');
      })
    );

    // Subscribe to vehicleType changes for debugging
    this.vehicleForm.get('vehicleType')!.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(type => {
      console.log('Vehicle Type Changed:', type);
      // API call is handled in onVehicleTypeSelected to ensure reliability
    });

    // Initial fetch based on default vehicleType
    const initialType = this.vehicleForm.get('vehicleType')?.value;
    console.log('Initial Vehicle Type:', initialType);
    if (initialType && this.vehicleTypes.includes(initialType)) {
      this.fetchVehicleData(initialType);
    } else {
      console.warn('Initial vehicle type invalid or not set:', initialType);
    }

    this.lossDetailsForm.get('cashless')?.valueChanges.subscribe(value => {
      const control = this.lossDetailsForm.get('reimbursementType');

      if (value === 'No' || value === 'no') {
        control?.setValidators([Validators.required]);
      } else {
        control?.clearValidators();
        control?.reset();
      }

      control?.updateValueAndValidity();
    });

    // DL logic
    this.driverParticularsForm.get('dlActive')?.valueChanges.subscribe(val => {
      const control = this.driverParticularsForm.get('dlRemark');

      if (val === 'Yes') {
        if (!control?.value) {
          control?.setValue('DL verified online and found in order.');
        }
      } else {
        control?.reset();
      }
    });

    // RC logic
    this.driverParticularsForm.get('rcActive')?.valueChanges.subscribe(val => {
      const control = this.driverParticularsForm.get('rcRemark');

      if (val === 'Yes') {
        if (!control?.value) {
          control?.setValue('RC verified online and found in order.');
        }
      } else {
        control?.reset();
      }
    });
    this.getLicenceTypes();
  }

// ========== VOICE CAPTURE START ==========abhi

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

    for (
      let i = event.resultIndex;
      i < event.results.length;
      i++
    ) {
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
  this.surveyEmailError = '';
  this.voiceError = '';
}

onVoiceTextChange(value: string): void {
  this.voiceText = value;
  this.finalVoiceTranscript = value;
  this.surveyEmailError = '';
}

async processVoiceText(): Promise<void> {
  const text = this.voiceText.trim();
  this.surveyEmailError = "";
  if (!text) {
    this.snackBar.open(
      'Please speak or enter some details first.',
      'Close',
      { duration: 2500 }
    );
    return;
  }

  // Stop microphone if it is still listening.
  this.stopVoiceCapture();

  // Keep Voice to Text popup open.
  // Do not set voiceCaptureOpen = false here.

  // Process the entered text.
  await this.fetchEmailForActiveTab(text);
}

// ========== VOICE CAPTURE END ==========abhi

  ngOnDestroy(): void {
     this.stopVoiceCapture();//abhi voice
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Filter vehicle types using provided vehicleTypes array
  private _filterTypes(value: string): string[] {
    const filterValue = value.toLowerCase();
    return this.vehicleTypes.filter(type => type.toLowerCase().includes(filterValue));
  }

  // Fetch vehicle data based on type
  fetchVehicleData(type: string) {
    console.log('fetchVehicleData called with type:', type);
    // Map vehicle type to select parameter
    let selectParam = '';
    switch (type) {
      case 'Private Car':
        selectParam = 'Private Car'; // Updated to match expected API parameter
        break;
      case 'Two-Wheeler':
        selectParam = 'Two-Wheeler';
        break;
      case 'Commercial':
        selectParam = 'Commercial';
        break;
      default:
        console.warn('Unknown vehicle type, skipping API call:', type);
        return;
    }

    // Construct request parameter
    const request = `${selectParam}`;
    console.log('API Request:', { endpoint: this.apiConstant?.Private_Cars || 'undefined', request });

    // Use Private_Cars as the base endpoint for all vehicle types
    const endpoint = this.apiConstant?.Private_Cars;
    if (!endpoint) {
      console.error('API endpoint is undefined. Check apiConstant.Private_Cars configuration.');
      return;
    }

    // Call API to fetch vehicle data
    console.log('Initiating API call to:', `${endpoint}?${request}`);
    this.service.getService(endpoint, request).subscribe(
      (res: any) => {
        console.log('API Response:', res);
        this.vehicles = res.data || [];
        // Extract unique companies
        this.allCompanies = [...new Set(this.vehicles.map((v: any) => v.company))];
        this.filteredCompanies = this.allCompanies;
        console.log('Populated companies:', this.allCompanies);
        this.cdr.detectChanges(); // Force change detection
      },
      (error: any) => {
        console.error('Error fetching vehicle data:', error);
      }
    );

    // Clear downstream fields
    this.vehicleForm.patchValue({
      company: '',
      model: '',
      makeVariant: '',
      fule: '',
      cubicCap: '',
      bodyType: '',
      seatingCapacity: '',
      mfgYear: ''
    }, { emitEvent: false });
    this.allCompanies = [];
    this.allModels = [];
    this.allVariants = [];
    this.filteredCompanies = [];
    this.filteredModels = [];
    this.filteredVariants = [];
    this.cdr.detectChanges();
  }

  // Filter companies based on input
  filterCompanies(value: string | null) {
    console.log('Filtering companies with value:', value);
    const filterValue = (value || '').toLowerCase();
    this.filteredCompanies = this.allCompanies.filter(company =>
      company.toLowerCase().includes(filterValue)
    );
    this.cdr.detectChanges();
  }

  // Handle company selection
  onCompanySelected(event: MatAutocompleteSelectedEvent) {
    const company = event.option.value;
    console.log('Company selected:', company);
    this.vehicleForm.patchValue({ company }, { emitEvent: false });

    // Filter models for the selected company
    this.allModels = [...new Set(
      this.vehicles.filter((v: any) => v.company === company)
        .map((v: any) => v.model)
    )];
    this.filteredModels = this.allModels;
    console.log('Populated models:', this.allModels);

    // Clear model and downstream fields
    this.vehicleForm.patchValue({
      model: '',
      makeVariant: '',
      fuel: '',
      cubicCap: '',
      bodyType: '',
      seatingCapacity: '',
      mfgYear: '',
      ladenWt: '',
      unladenWt: ''
    }, { emitEvent: false });
    this.allVariants = [];
    this.filteredVariants = [];
    this.cdr.detectChanges();
  }

  // Filter models based on input
  filterModels(value: string | null) {
    console.log('Filtering models with value:', value);
    const filterValue = (value || '').toLowerCase();
    this.filteredModels = this.allModels.filter(model =>
      model.toLowerCase().includes(filterValue)
    );
    this.cdr.detectChanges();
  }

  // Handle model selection
  onModelSelected(event: MatAutocompleteSelectedEvent) {
    const model = event.option.value;
    console.log('Model selected:', model);
    this.vehicleForm.patchValue({ model }, { emitEvent: false });

    // Filter variants for the selected company and model
    this.allVariants = this.vehicles.filter((v: any) =>
      v.company === this.vehicleForm.value.company && v.model === model
    );
    this.filteredVariants = this.allVariants.map((v: any) => v.variant);
    console.log('Populated variants:', this.filteredVariants);

    // Clear variant and downstream fields
    this.vehicleForm.patchValue({
      makeVariant: '',
      fuel: '',
      cubicCap: '',
      bodyType: '',
      seatingCapacity: '',
      mfgYear: '',
      ladenWt: '',
      unladenWt: ''
    }, { emitEvent: false });
    this.cdr.detectChanges();
  }

  // Filter variants based on input
  filterVariants(value: string | null) {
    console.log('Filtering variants with value:', value);
    const filterValue = (value || '').toLowerCase();
    this.filteredVariants = this.allVariants
      .filter((v: any) => v.variant.toLowerCase().includes(filterValue))
      .map((v: any) => v.variant);
    this.cdr.detectChanges();
  }

  // Handle variant selection
  onVariantSelected(event: MatAutocompleteSelectedEvent) {
    const variant = event.option.value;
    console.log('Variant selected:', variant);
    this.vehicleForm.patchValue({ makeVariant: variant }, { emitEvent: false });

    // Find the full vehicle object to set additional fields
    const selectedVehicle = this.allVariants.find((v: any) => v.variant === variant);
    if (selectedVehicle) {
      console.log('Setting additional fields for variant:', selectedVehicle);
      this.vehicleForm.patchValue({
        fuel: selectedVehicle.fule || '',  // Use 'fule' to match API; change to 'fuel' if API is fixed
        cubicCap: selectedVehicle.cubicCapacity || '',
        bodyType: selectedVehicle.body_type || '',  // If present in API; otherwise empty
        seatingCapacity: selectedVehicle.seatingCapacity || '',
        mfgYear: selectedVehicle.mfg_year || '',  // If present in API; otherwise empty
        ladenWt: selectedVehicle.ladenWeight || '',
        unladenWt: selectedVehicle.unladenWeight || ''
      }, { emitEvent: false });
    }
    this.cdr.detectChanges();
  }

  // Handle vehicle type selection
  onVehicleTypeSelected(event: MatAutocompleteSelectedEvent) {
    const type = event.option.value;
    console.log('Vehicle Type Selected:', type);
    this.vehicleForm.get('vehicleType')?.setValue(type, { emitEvent: true });
    console.log('Form value after vehicle type selection:', this.vehicleForm.value);
    if (type && this.vehicleTypes.includes(type)) {
      this.fetchVehicleData(type); // Direct API call
    } else {
      console.warn('Invalid vehicle type selected:', type);
    }
    this.cdr.detectChanges();
  }
  private patchDefaultFormValues() {
    this.insurerName = this.insurerFinalconclusion || 'Unknown Insurer';
    console.log('insurerFinalconclusion', this.insurerFinalconclusion);
    const rawDate = this.intimationDate ? new Date(this.intimationDate) : null;
    this.dateofintimation = rawDate
      ? `${String(rawDate.getDate()).padStart(2, '0')}/${String(rawDate.getMonth() + 1).padStart(2, '0')}/${rawDate.getFullYear()}`
      : 'NA';

    const rawLossDate = this.lossdate ? new Date(this.lossdate) : null;
    this.dateOfloss = rawLossDate
      ? `${String(rawLossDate.getDate()).padStart(2, '0')}/${String(rawLossDate.getMonth() + 1).padStart(2, '0')}/${rawLossDate.getFullYear()}`
      : 'NA';
    const deputingOfficeName = this.deputingOfficeName || '_____________';
    const deputingOfficeAddresss = this.deputingOfficeAddresss || '_____________ ';
    const surveyLocationNames = this.surveyLocationNames || '_____________';
    this.deputingOfficeFull = `${deputingOfficeName}, ${deputingOfficeAddresss}`;
    const currentValue = this.finalconclusionForm.get('finalObservationsandFinding')?.value?.trim();
    // if (!currentValue ) {
    this.finalconclusionForm.patchValue({
      //   finalObservationsandFinding: `
      //       <p>
      //         As per the instructions received by us on dated <b>${this.dateofintimation}</b> from <b>${this.insurerName}</b>, <b>${this.deputingOfficeFull}</b>, the undersigned visited the said repairer facility known as <b>${surveyLocationNames}</b> and carefully inspected/examined the captioned vehicle, reported for the loss which occurred on <b>${this.dateOfloss}</b>.
      //         Discussed all the circumstances, initial photographs were collected from different angles, and the repairer was instructed to open the vehicle for observing possible internal damages, if any.
      //         A part-by-part discussion was held with the repairer against the produced estimation, keeping in view the proximity of the cause and the nature of the loss.
      //         Preliminary observations are outlined as follows:
      //       </p>
      //     `
      // });
      finalObservationsandFinding: `
          <p>
            As per the instructions received by us on dated <b>${this.dateofintimation}</b> from <b>${this.insurerAbbreviation}</b>, the undersigned visited the said repairer facility known as <b>${surveyLocationNames}</b> and carefully inspected/examined the captioned vehicle, reported for the loss which occurred on <b>${this.dateOfloss}</b>.
            Discussed all the circumstances, initial photographs were collected from different angles, and the repairer was instructed to open the vehicle for observing possible internal damages, if any.
            A part-by-part discussion was held with the repairer against the produced estimation, keeping in view the proximity of the cause and the nature of the loss.
            Preliminary observations are outlined as follows:
          </p>
        `
    });
    console.log("helloooo1", this.finalconclusionForm.value);


    // ✅ CRITICAL: Re-sanitize after patching (this was missing!)
    this.sanitizedFinalObservationsAndFinding = this.sanitizer.bypassSecurityTrustHtml(
      this.finalconclusionForm.get('finalObservationsandFinding')?.value || ''
    );

    // Optional: Force change detection if the view doesn't update automatically
    this.cdr.detectChanges();

    // console.log("helloooo", this.finalconclusionForm.value);
    // console.log("Sanitized value after patch:", this.sanitizedFinalObservationsAndFinding); // Debug log
    // }
  }

  partsCalculationApi() {
    this.service.getService(this.apiConstant.Part_List_Calculation, '').subscribe(
      (res: any) => {
        if (res && res.data) {
          this.partTypes = res.data.map((item: any) => item.toString());
          console.log(this.partTypes, 'part types');
        } else {
          console.warn('No data received for part types.');
        }
      },
      (error) => {
        console.error('Error fetching part types:', error);
      }
    );

  }

  onPartTypeChange(event: Event, index: number): void {
    const selectedType = (event.target as HTMLSelectElement).value;
    const request = `${selectedType}&companyGenId=${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;
    const url = `${this.apiConstant.Part_List_Calculation}`;

    this.service.getService(url, request).subscribe(
      (res: any) => {
        console.log('Part Type API Response:', res);
        if (res.httpStatus === 'OK') {
          this.materialType = res.data.materialType;

          //   if (selectedType === 'M') {
          //   const value = this.intimationDetails.metalDep ?? 0;
          //   console.log("Vishallll",this.intimationDetails.metalDep)
          //   this.assemblies.at(index).get('depreciation')?.setValue(value, { emitEvent: true });
          // } else {
          const value = res.data.materialType ?? 0;
          this.assemblies.at(index).get('depreciation')?.setValue(value, { emitEvent: true });
          // }


        } else {
          console.warn('No depreciation data found.');
          this.materialType = '';
          this.assemblies.at(index).get('depreciation')?.setValue('', { emitEvent: true });
        }

      },
      (error) => {
        console.error('Error fetching depreciation:', error);
        this.materialType = '';
        this.assemblies.at(index).get('depreciation')?.setValue('', { emitEvent: true });
      }
    );
  }



  formatToTwoDecimal(index: number, fieldNames: string[]): void {
    fieldNames.forEach(field => {
      const control = this.assemblies.at(index).get(field);
      let value = control?.value;

      if (value !== null && value !== undefined && value !== '') {
        const number = parseFloat(value);
        if (!isNaN(number)) {
          const formatted = number.toFixed(2);
          control?.setValue(formatted, { emitEvent: false });
        }
      } else {
        control?.setValue('0.00', { emitEvent: false });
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

  onSave(value: string): void {
    // 1. Update Pannel Calculation Values
    this.pannelCalculation.patchValue({
      accidentalLabourTotal: (this.labourTotals.totalEstimated + this.labourTotalsWithGst.gstEstimated).toFixed(2),
      paintingLabour75percent: ((this.labourTotals.totalPaintEstimate + this.labourTotalsWithGst.gstPaint) * 0.75).toFixed(2),
      towingEstimateAnyToatl: (this.labourTotals.totalEstimated + this.labourTotalsWithGst.gstEstimated +
        (this.labourTotals.totalPaintEstimate + this.labourTotalsWithGst.gstPaint) * 0.75).toFixed(2),
      paintEstimation25Percent: ((this.labourTotals.totalPaintEstimate + this.labourTotalsWithGst.gstPaint) * 0.25).toFixed(2),
      totalPaintAllowedCal: this.labourSummary.totalAllowed.toFixed(2),
      totalPaintTaxCal: this.labourSummary.totalGst.toFixed(2),
      totalLabourAmount: this.labourSummary.netLabour.toFixed(2),
      totalLabourGST: ((this.labourSummary.totalGst * 0.75) + (this.labourSummary.repairGst) + (this.labourSummary.replaceGst)).toFixed(2),
      towingGST: this.labourSummary.towingGst.toFixed(2),
      gstSummaryAllowedPart: this.totalGstSummary.allowed,
      gstSummaryGstPart: this.totalGstSummary.gst,
      gstSummaryDepPart: this.totalGstSummary.dep,
      dep50Percent: (this.labourSummary.paint25Part + (this.labourSummary.totalGst * 0.25)) / 2,
      labourPart25PercentTax: (this.labourSummary.totalGst * 0.25).toFixed(2),
      totalEstimated: (this.labourTotals.totalEstimated),
      totalReplace: (this.labourTotals.totalReplace),
      totalRepair: (this.labourTotals.totalRepair),
      totalPaintEstimate: (this.labourTotals.totalPaintEstimate),
      totalAllowed: (this.labourTotals.totalAllowed),
      gstEstimated: (this.labourTotalsWithGst.gstEstimated),
      gstReplace: (this.labourTotalsWithGst.gstReplace),
      gstRepair: (this.labourTotalsWithGst.gstRepair),
      gstPaint: (this.labourTotalsWithGst.gstPaint),
      gstAllowed: (this.labourTotalsWithGst.gstAllowed),
    });

    // 2. Perform Financial Calculations (Gross/Net) based on Loss Details
    // We calculate this HERE so it is available for both Private and Commercial logic
    this.grossLossAmount = parseFloat(
      (
        (parseFloat(this.lossDetailsForms?.gstSummaryAllowedPart) || 0) +
        (parseFloat(this.lossDetailsForms?.gstSummaryGstPart) || 0) -
        (parseFloat(this.lossDetailsForms?.gstSummaryDepPart) || 0) +
        (parseFloat(this.lossDetailsForms?.dep50Percent) || 0) +
        (parseFloat(this.lossDetailsForms?.totalLabourAmount) || 0) +
        (parseFloat(this.lossDetailsForms?.towingAmount) || 0)
      ).toFixed(2)
    );

    this.grossLossDep = parseFloat(
      ((parseFloat(this.lossDetailsForms?.gstSummaryDepPart) || 0) +
        (parseFloat(this.lossDetailsForms?.dep50Percent) || 0)
      ).toFixed(2));

    this.grossLossGst = parseFloat((
      (parseFloat(this.lossDetailsForms?.gstSummaryGstPart) || 0) +
      (parseFloat((this.lossDetailsForms?.labourPart25PercentTax || 0)) / 2) +
      (parseFloat(this.lossDetailsForms?.totalLabourGST) || 0) +
      (parseFloat(this.lossDetailsForms?.towingGST) || 0)
    ).toFixed(2));

    const assessedAmount =
      (Number(this.netLossValue) || 0) +
      (Number(this.grossLossDep) || 0);

    const estimatedAmount =
      (Number(this.getLabourPaintTotal()) || 0) +
      (Number(this.getFinalTotalEstimate()) || 0);
    // Determine current tab index and flag
    /* const currentTabIndex = this.tabGroup.selectedIndex ?? 0;
    this.flag = currentTabIndex + 1; */

    //kishore start
    const currentTabIndex = this.tabGroup.selectedIndex ?? 0;

    if (this.surveyType === 'final' && this.vehicleForm.get('vehicleType')?.value !== 'Commercial') {
      if (currentTabIndex === 4) {
        this.flag = 31;
      } else if (currentTabIndex === 5) {
        this.flag = 6;
      } else if (currentTabIndex === 6) {
        this.flag = 7;
      } else {
        this.flag = currentTabIndex + 1;
      }
    } else if (this.surveyType === 'spot') {
      if (currentTabIndex === 5) {
        this.flag = 6;
      } else {
        this.flag = currentTabIndex + 1;
      }
    } else {
      this.flag = currentTabIndex + 1;
    }

    //ksihore end


    // 3. Initialize Payload Object
    const allFormData: any = {
      companyGenId: this.companyGenId,
      insurenceGenId: this.insurenceGenId,
      workedBySurveyName: this.fullName,
      workedByUserId: this.userName,
      flag: this.flag,
      surveyType: this.policyForm.get('surveyType')?.value,
      roleId: localStorage.getItem('roleId') || ''
    };

    // Helper function for Date Formatting
    const formatToDateString = (date: Date | string | null | undefined): string | null => {
      if (!date || date === '') return null;
      try {
        if (typeof date === 'string') {
          const parsedDate = new Date(date);
          if (isNaN(parsedDate.getTime())) return null;
          return formatDate(parsedDate, 'yyyy-MM-dd', 'en-US');
        }
        return formatDate(date, 'yyyy-MM-dd', 'en-US');
      } catch (error) {
        console.warn(`Invalid date value: ${date}`, error);
        return null;
      }
    };

    // 4. Collect Standard Forms
    if (this.policyForm) {
      allFormData.policyForm = this.policyForm.value;
    }

    if (this.vehicleForm) {
      console.log('Raw Vehicle Form Value:', this.vehicleForm.value);
      const vehicleValue: any = {
        regNo: this.vehicleForm.value.regNo,
        dor: formatToDateString(this.vehicleForm.value.dor),
        vehicleType: this.vehicleForm.value.vehicleType,
        cubicCap: this.vehicleForm.value.cubicCap,
        preAccident: this.vehicleForm.value.preAccident,
        regOwner: this.vehicleForm.value.regOwner,
        ownerSr: this.vehicleForm.value.ownerSr,
        model: this.vehicleForm.value.model,
        mfgYear: this.vehicleForm.value.mfgYear,
        company: this.vehicleForm.value.company,
        variant: this.vehicleForm.value.variant,
        makeVariant: this.vehicleForm.value.makeVariant,
        colour: this.vehicleForm.value.colour,
        bodyType: this.vehicleForm.value.bodyType,
        fuel: this.vehicleForm.value.fuel,
        chassisNo: this.vehicleForm.value.chassisNo,
        motorNo: this.vehicleForm.value.motorNo,
        seatingCapacity: this.vehicleForm.value.seatingCapacity,
        areaOfOperation: this.vehicleForm.value.areaOfOperation,
        pucc: formatToDateString(this.vehicleForm.value.pucc),
        odometer: this.vehicleForm.value.odometer,
        fitnessUpto: formatToDateString(this.vehicleForm.value.fitnessUpto),
        taxUpto: formatToDateString(this.vehicleForm.value.taxUpto),
        unladenWt: this.vehicleForm.value.unladenWt,
        ladenWt: this.vehicleForm.value.ladenWt,
        permitType: this.vehicleForm.value.permitType,
        permitValidity: formatToDateString(this.vehicleForm.value.permitValidity),
        permitAuthorization: formatToDateString(this.vehicleForm.value.permitAuthorization),
        remark: this.vehicleForm.value.remark,
        authorizationNumber: this.vehicleForm.value.authorizationNumber ?? '',
        permitNumber: this.vehicleForm.value.permitNumber ?? '',
        useOfVehicle: this.vehicleForm.value.useOfVehicle ?? '',
        others: this.vehicleForm.value.others ?? '',
        imt3: this.vehicleForm.value.imt3 ?? 'no',
        identificationChecked: this.vehicleForm.get('identificationChecked')?.value || false
      };
      allFormData.vehicleForm = vehicleValue;
    }

    if (this.driverParticularsForm) {
      const driverParticularsValue = { ...this.driverParticularsForm.value };

      if (driverParticularsValue.licenceType && typeof driverParticularsValue.licenceType === 'string') {
        driverParticularsValue.licenceType = driverParticularsValue.licenceType
          .split(',')
          .map((item: string) => item.trim())
          .filter((item: string) => item !== '');
      }
      const selectedTypes = driverParticularsValue.licenceType;

      if (selectedTypes && selectedTypes.length > 0) {

        const codes = this.licenceTypeFullData
          .filter((x: any) => selectedTypes.includes(x.licenseType))
          .map((x: any) => x.licenseTypeCode);

        driverParticularsValue.licenceTypeCode = codes.join(',');
      }
      allFormData.driverParticularsForm = driverParticularsValue;
    }

    if (this.lossDetailsForm) {
      // allFormData.lossDetailsForm = this.lossDetailsForm.value;
      allFormData.lossDetailsForm = {
        ...this.lossDetailsForm.value,
        surveyDate: this.lossDetailsForm.value.surveyDate
          ? formatDate(
            this.lossDetailsForm.value.surveyDate,
            'yyyy-MM-dd',
            'en-US'
          )
          : null
      };
    }

    if (this.pannelCalculation.valid && value !== "final") {
      allFormData.pannelCalculation = this.pannelCalculation.value;
    }

    if (this.assemblyForm) {
      allFormData.assemblyForm = this.assemblyForm.get('assemblies')!.value;
      // Save Metal Calculation via separate API
      if (this.metalCalculation && this.metalCalculation) {
        this.metalCalculation.patchValue({
          gstPortion: this.gstPortion.toFixed(2),
          subtotal: this.subTotal,
          totalestimate: this.total.toFixed(2),
        });
        const metalCalculationData = this.metalCalculation.value;
        this.service.postService(this.apiConstant.Metal_Calculation_save, metalCalculationData).subscribe(
          (metalRes: any) => {
            if (metalRes.httpStatus === 'OK') {
              console.log('Metal calculation saved successfully!');
            }
          },
          (error: any) => console.error('Error saving metal calculation: ', error)
        );
      }
    }

    if (this.estAndBillForm.dirty && this.estAndBillForm.valid) {
      allFormData.estAndBillForm = this.estAndBillForm.value;
    }

    if (this.labourForm) {
      allFormData.labourForm = this.labourForm.get('labourList')!.value;
    }
    if (this.metalCalculation.dirty && this.metalCalculation.valid) {
      allFormData.metalCalculation = this.metalCalculation.get('labourList')!.value;
    }

    if (this.damageDetails.valid) {
      //allFormData.damageDetails = this.damageDetails.get('damagedesc')!.value;
      // Update order before sending to backend
      //kishore start
      this.updateDamageOrderSr();
      allFormData.damageDetails = this.damagedesc.getRawValue();
    }
    else {
      this.snackBar.open('Please fill in all Parts Names in the Damage Details section.', 'Close', {
        duration: 3000,
        panelClass: ['warning-snackbar']
      });
      return;
    }

    if (this.conclusionForm.valid) {
      allFormData.conclusionForm = this.conclusionForm!.value;
    }

    // 5. Logic for Final Conclusion (Private vs Commercial)
    // Open survey-wizard.component.ts
    // Go to the onSave() method
    // Replace the "5. Logic for Final Conclusion" block with this:

    // 5. Logic for Final Conclusion (Private vs Commercial)
    if (this.vehicleForm.get('vehicleType')?.value === 'Commercial') {
      console.log("Saving Commercial Conclusion Data...");

      // Check if component exists
      if (this.commercialConclusion) {

        // FIX: Call the helper method we created in the child
        // We cast to 'any' to avoid TS errors until you update the interface
        const childFormData = (this.commercialConclusion as any).getFormValue();

        if (childFormData) {
          console.log("Commercial Data Captured:", childFormData);
          allFormData.finalConclusionForm = childFormData;
        } else {
          console.error("Commercial data is empty.");
        }
      } else {
        console.warn("Commercial Conclusion Component not found in View.");
      }
    } else {
      // Logic for Private Car (Uses Parent's form)
      if (this.finalconclusionForm) {
        // Patch calculated values into the form first (optional, but keeps UI synced)
        this.finalconclusionForm.patchValue({
          grossLossAmount: this.grossLossAmount,
          grossLossDep: this.grossLossDep,
          grossLossGst: this.grossLossGst,
          netLossValue: this.netLossValue,
          labourPaintTotal: this.labourPaintTotal,
          finalTotalEstimate: this.finalTotalEstimate,
          assessedAmount: assessedAmount.toFixed(2),
          estimatedAmount: estimatedAmount.toFixed(2)
        });
        allFormData.finalConclusionForm = this.finalconclusionForm.value;
      }
    }

    // 6. Overwrite Financial Totals in Payload
    // (This ensures consistency regardless of whether data came from Parent or Child)
    if (allFormData.finalConclusionForm) {
      allFormData.finalConclusionForm.grossLossAmount = this.grossLossAmount;
      allFormData.finalConclusionForm.grossLossDep = this.grossLossDep;
      allFormData.finalConclusionForm.grossLossGst = this.grossLossGst;
      allFormData.finalConclusionForm.netLossValue = this.netLossValue;

      // Ensure these exist if not already in the form
      if (this.labourPaintTotal) allFormData.finalConclusionForm.labourPaintTotal = this.labourPaintTotal;
      if (this.finalTotalEstimate) allFormData.finalConclusionForm.finalTotalEstimate = this.finalTotalEstimate;

      allFormData.finalConclusionForm.assessedAmount =
        assessedAmount.toFixed(2);

      allFormData.finalConclusionForm.estimatedAmount =
        estimatedAmount.toFixed(2);
    }

    // 7. Submit API Call
    if (Object.keys(allFormData).length > 0) {
      console.log('Flag before API call:', this.flag);
      console.log('Combined Form Data:', allFormData);

      this.service.postService(this.apiConstant.Survey_Wizard_save_Details, allFormData).subscribe(
        (res: any) => {
          if (res.httpStatus === 'OK') {
            this.patchFormData(res.data);
            this.openConfirmationPopup('success', 'Data saved successfully.');
            setTimeout(() => {
              window.location.reload();
            }, 1000);

          } else {
            // this.openConfirmationPopup('error', 'Something went wrong with the API call.');
            this.snackBar.open(res.message || 'Validation failed', 'Close');
          }
        },
        (error) => {
          // console.error('Error saving form data:', error);
          // this.openConfirmationPopup('error', 'Failed to save data. Please try again.');
        }
      );
    }

    this.conclusionData();
  }
  onBack() {
    if (this.tabGroup && this.tabGroup.selectedIndex !== null && this.tabGroup.selectedIndex > 0) {
      let newIndex = this.tabGroup.selectedIndex - 1;

      // Skip tabs that are not visible based on surveyType
      while (newIndex >= 0) {
        if (this.isTabVisible(newIndex)) {
          this.tabGroup.selectedIndex = newIndex;
          break;
        }
        newIndex--;
      }
    }
  }

  // Check if a tab is visible based on surveyType
  private isTabVisible(index: number): boolean {
    const tabVisibility = [
      true, // Policy Details (always visible)
      true, // Vehicle Particulars (always visible)
      true, // Driver Particulars (always visible)
      true, // Loss Details (always visible)
      this.surveyType === 'spot', // Damage Details (visible only if surveyType is 'spot')
      this.surveyType === 'final', // Loss Assessment (visible only if surveyType is 'final')
      true, // Conclusion (always visible)
      this.surveyType === 'final' // RI Report (visible only if surveyType is 'final')
    ];
    return tabVisibility[index];
  }

  // Navigate to the next tab
  onNext() {
    if (this.tabGroup && this.tabGroup.selectedIndex !== null) {
      let newIndex = this.tabGroup.selectedIndex + 1;

      // Skip tabs that are not visible based on surveyType
      while (newIndex < this.tabGroup._tabs.length) {
        if (this.isTabVisible(newIndex)) {
          this.tabGroup.selectedIndex = newIndex;
          break;
        }
        newIndex++;
      }
    }
  }
  onPastePlainText(event: ClipboardEvent): void {
    event.preventDefault();
    const text = event.clipboardData?.getData('text/plain'); // ✅ plain text only
    if (text) {
      document.execCommand('insertText', false, text);
    }
  }

  onMediaSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files) return;

    Array.from(input.files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        this.mediaFiles.push({ file, preview: reader.result as string });
      };
      reader.readAsDataURL(file);
    });

    input.value = ''; // Reset input for same file re-selection
  }

  removeMedia(index: number): void {
    this.mediaFiles.splice(index, 1);
  }

  isImage(media: any): boolean {
    return media.file.type.startsWith('image/');
  }

  isVideo(media: any): boolean {
    return media.file.type.startsWith('video/');
  }
  lightboxMedia: { file: File; preview: string } | null = null;

  openLightbox(media: { file: File; preview: string }) {
    this.lightboxMedia = media;
  }

  closeLightbox() {
    this.lightboxMedia = null;
  }
  onDocumentSelected(event: Event, doc: any): void {
    const input = event.target as HTMLInputElement;

    if (input.files) {
      Array.from(input.files).forEach(file => {
        const reader = new FileReader();

        // Create custom file object with preview
        const customFile: any = {
          name: file.name,
          type: file.type,
          file: file,
          preview: '' // this will hold the preview data
        };

        // Check if it's an image or PDF
        if (file.type.startsWith('image/') || file.type === 'application/pdf') {
          reader.onload = () => {
            customFile.preview = reader.result; // store preview data
            this.documentFiles.push(customFile); // push the custom file object
          };
          reader.readAsDataURL(file); // Read image or PDF as base64
        } else {
          // If it's not an image/PDF, store it without preview
          this.documentFiles.push(customFile);
        }
      });
    }
  }

  removeDocument(index: number): void {
    this.documentFiles.splice(index, 1);
  }


  toggleMediaSection() {
    this.showMediaSection = !this.showMediaSection;
    localStorage.setItem('showMediaSection', JSON.stringify(this.showMediaSection));
  }

  viewDocument(index: number): void {
    const doc = this.documentFiles[index]; // Get the selected document
    const file = doc.file;  // Get the actual file from the custom object

    const fileType = file.type.split('/')[0];  // Extract file type (pdf, image, etc.)

    // For PDF files
    if (fileType === 'application' && file.type === 'application/pdf') {
      const objectURL = URL.createObjectURL(file); // Create URL from the file object
      this.sanitizedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(objectURL);
      this.previewDocument = { type: 'pdf', url: this.sanitizedUrl };
    }
    // For image files
    else if (fileType === 'image') {
      const objectURL = URL.createObjectURL(file); // Create URL from the file object
      this.sanitizedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(objectURL);
      this.previewDocument = { type: 'image', url: this.sanitizedUrl };
    }
    // For Word files (e.g., .docx, .doc)
    else if (fileType === 'application' && (file.type === 'application/msword' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')) {
      this.previewDocument = { type: 'text', textContent: this.getTextFromDoc(file) };
    }
    // For Excel files (e.g., .xls, .xlsx)
    else if (fileType === 'application' && (file.type === 'application/vnd.ms-excel' || file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) {
      this.previewDocument = { type: 'text', textContent: this.getTextFromExcel(file) };
    }
    // If unsupported file type
    else {
      console.error("Unsupported file type:", file.type);
    }
  }
  // Close the preview modal
  closePreview(): void {
    this.previewDocument = null;
    this.sanitizedUrl = null;
  }

  getTextFromDoc(file: File): string {
    // This is a placeholder method for extracting text from Word files.
    // You would need a library such as 'mammoth.js' or 'docxtemplater' to extract actual text.
    return "This is a placeholder for Word document content.";
  }

  // Method to extract text content from an Excel document (placeholder)
  getTextFromExcel(file: File): string {
    // This is a placeholder method for extracting text from Excel files.
    // You would need a library such as 'xlsx' to extract actual content.
    return "This is a placeholder for Excel document content.";
  }

  refreshComponent() {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([this.router.url]);
    });
  }
  viewVechileDetails(companyId: any, typeId: any, model: any) {
    console.log(companyId, typeId, model);
    const request = `${companyId}&typeId=${typeId}&model=${model}`;

    this.service.getService(this.apiConstant.View_Vechile_Details, request).subscribe(
      (res: any) => {
        if (res && res.data) {
          this.vechileMasterDetails = res.data.map((item: any) => ({
            model: item.model,
            variant: item.variant,

            vehicleVariant: item.vehicle_variant,
            seatingCapacity: item.seating_capacity,
            fuel: item.fule,
            cubicCapacity: item.cubic_capacity,

            ladenWeight: item.laden_weight,
            unladenWeight: item.unladen_weight
          }));
          console.log(this.vechileMasterDetails, 'vehicle master details');

        } else {
          console.warn('No data received from API.');
        }
      },
      (error) => {
        console.error('Error fetching vehicle details:', error);
      }
    );
  }
  submitAllDocuments() {

    const documents: any[] = [];

    this.inspectionDocuments.forEach(doc => {

      if (doc.uuid) {

        const ext = doc.fileName.split('.').pop();

        documents.push({
          docUuid: doc.uuid,
          docName: doc.type === 'OTHER_DOCUMENT' ? doc.otherDocName : doc.type,
          docType: ext
        });

      }

    });

    const payload = {

      referenceNo: this.referenceNo,
      images: [],
      video: [],
      documents: documents,
      action: 'submit'

    };

    this.service.postService(this.apiConstant.Upload_Media_File, payload)
      .subscribe({

        next: (res: any) => {

          console.log("Documents submitted", res);

        },

        error: (err: any) => {

          console.error("Submit error", err);

        }

      });

  }

  // onSelectVehicle(event: any): void {
  //   console.log(event, 'selected value');
  //   const selectedValue = event.target.value;
  //   console.log(selectedValue, 'selected value');
  //   if (selectedValue && selectedValue.length >= 1) {
  //         // Patch form values from API response
  //         this.vehicleForm.patchValue({
  //           model: selectedValue.model,
  //           seatingCapacity: selectedValue.seating_capacity,
  //           cubicCap: selectedValue.cubic_capacity,
  //           fuel: selectedValue.fule,
  //           unladenWt: selectedValue.unladen_weight,
  //           vehicleType: selectedValue.type,
  //           // Add more fields if needed
  //         });
  //   } else {
  //     this.vechileMasterDetails = [];
  //   }
  // }

  onSelectVehicle(event: any): void {
    const selectedCompany = event.option.value; // This is the string value shown in the input
    console.log(selectedCompany, 'selected company name');

    const selectedVehicle = this.vechileMasterDetails[selectedCompany.index];

    console.log(selectedCompany.index, 'selected index');
    console.log(selectedVehicle, 'selected vehicle details');

    if (selectedVehicle) {
      // Patch form values from the selected object
      this.vehicleForm.patchValue({
        model: selectedVehicle.model,
        seatingCapacity: selectedVehicle.seatingCapacity,
        cubicCap: selectedVehicle.cubicCapacity,
        fuel: selectedVehicle.fuel,
        unladenWt: selectedVehicle.unladenWeight,
        variant: selectedVehicle.variant,
        makeVariant: this.selectedCompany.value + " " + selectedVehicle.variant,
        ladenWt: selectedVehicle.ladenWeight,
      });
    } else {
      this.vechileMasterDetails = [];
    }
  }

  onModelInput(event: any): void {
    const val = event.target.value;
    console.log(val, 'model');
    this.vechileMasterDetails = [];
    if (val && val.length >= 1) {
      this.viewVechileDetails(this.selectedCompany.id, this.selectedType.id, val);
    } else {
      this.vechileMasterDetails = [];
    }
  }

  onTypeInput(event: any): void {
    const val = event.target.value;
    this.filteredVehicleCompany = [];
    console.log(val, 'type');
    if (val && val.length >= 1) {
      this.getVehicleType(val);
    } else {
      this.filteredVehicleCompany = [];
    }
  }

  jsonPayLoadDocImage: any = {
    vehicleNumber: '',
    referenceNo: '',
    insurenceGenId: '',
  }
  // onCompanyInput(event: any): void {
  //   const val = event.target.value;
  //   this.vechileMasterDetails = [];
  //   console.log(val,'make');
  //   if (val && val.length >= 1) {
  //     // this.viewVechileDetails("","","",val);
  //     // this.filteredVehicles = this.vechileMasterDetails.filter(item =>item.model);
  //     // console.log(this.filteredVehicles,'filteredVehicles');
  //   } else {
  //     this.vechileMasterDetails = [];
  //   }
  // }

  // vechile:any =false;


showTotalLossCalculator = false;

toggleTotalLossCalculator(): void {
  this.showTotalLossCalculator = !this.showTotalLossCalculator;
}



  getLabourPaintTotal(): number {
    const parts = Number(this.lossDetailsForms?.totalEstimate) || 0; // fixed this line
    const paintMaterial = Number(this.lossDetailsForms?.paintEstimation25Percent) || 0;
    const paintLabour = Number(this.lossDetailsForms?.paintingLabour75percent) || 0;
    const accidentalLabour = Number(this.lossDetailsForms?.accidentalLabourTotal) || 0;

    return parts + paintMaterial + paintLabour + accidentalLabour;
  }

  getFinalTotalEstimate(): number {
    const towing = Number(this.lossDetailsForms?.towingEstimate) || 0;
    const other = Number(this.lossDetailsForms?.otherEstimates) || 0;
    return towing + other;
  }

  signatureUrl: SafeResourceUrl | null = null;
  signName: any;
  licenseNumber: any;
  lossdate: any;
  lossTime: any;
  surveyLocationNames: any;
  surveyLocationAddress: any;
  lossDetailsForms: any;
  toggle: any;
  // Change -- Aman -- Start
  currentStatus: any;
  branchId: any;
  surveyorEmail: any;
  surveyor: any;
  branch: any;
  insuranceClaimId: any;
  deptRemarks: string = '';
  surveyDate: any;
  // Change -- Aman -- End

  private getSurveyWizardDetails() {
    const request = `${this.companyGenId}&insurenceGenId=${this.insurenceGenId}&workedByUserId=${this.userName}`;
    this.service.getService(this.apiConstant.View_Survey_Wizard_save_Details, request).subscribe({
      next: (res: any) => {
        console.log("🔥 FULL API RESPONSE:", JSON.stringify(res, null, 2));
        if (res && res.data) {

        const createdDate = new Date(res.data.userSurveyorBasicDetails?.createdDate);
        const commonInterfaceDate = new Date(this.commonInterfaceDate);

        console.log("createdDate:", createdDate);
        console.log("commonInterfaceDate:", commonInterfaceDate);

        if (
          createdDate < commonInterfaceDate &&
          this.services.includes(this.appConstant.featureCode.commen_interface)
        ) {
          this.services = this.services.filter(
            service => service !== this.appConstant.featureCode.commen_interface
          );

          console.log(
            "Removed 'commen_interface' from services due to date condition.",
            this.services
          );
        }

          this.insurerAbbreviation = res.data.userSurveyorBasicDetails?.insurerAbbreviation || '';

          // Change -- Aman -- Start
          console.log(res.data.userSurveyorBasicDetails.currentStatus, "amanWorkflow..");
          //kishore change

          this.currentStatus = res.data.userSurveyorBasicDetails.currentStatus;


          if (this.roleId && this.roleId.includes('010')) {

            if (this.currentStatus != '1' && this.currentStatus != '2' && this.currentStatus != '3' && this.currentStatus != '4') {
              this.currentStatus = '99';
            }
          }
          //kishore end
          this.branchId = res.data.userSurveyorBasicDetails.branchId;
          this.branch = res.data.userSurveyorBasicDetails.branch;
          this.surveyorEmail = res.data.userSurveyorBasicDetails.surveyorEmail;
          this.surveyor = res.data.userSurveyorBasicDetails.surveyor;
          this.insuranceClaimId = res.data.userSurveyorBasicDetails.insuranceClaimId;


          this.lossdate = res.data.userSurveyorBasicDetails?.dateOfloss || '';
          this.surveyLocationNames = res.data.userSurveyorBasicDetails?.surveyLocationName || '';
          this.surveyLocationAddress = res.data.userSurveyorBasicDetails?.surveyLocationAddress || '';
          this.lossTime = res.data.userSurveyorBasicDetails?.timeOfloss || '';
          this.insurerFinalconclusion = res.data.userSurveyorBasicDetails?.insurerName || '';
          this.intimationDate = res.data.userSurveyorBasicDetails?.dateOfIntimation || '';
          this.deputingOfficeName = res.data.userSurveyorBasicDetails?.deputingOfficeName || '';
          this.deputingOfficeAddresss = res.data.userSurveyorBasicDetails?.deputingOfficeAddress || '';
          this.surveyorName = res.data.userSurveyorBasicDetails?.surveyor || '';
          console.log('vishal11111', this.lossdate, this.surveyLocationNames, this.surveyLocationAddress, this.insurerFinalconclusion);


          const rawDate = this.intimationDate ? new Date(this.intimationDate) : null;
          this.dateofintimation = rawDate
            ? `${String(rawDate.getDate()).padStart(2, '0')}/${String(rawDate.getMonth() + 1).padStart(2, '0')}/${rawDate.getFullYear()}`
            : 'NA';

          const rawLossDate = this.lossdate ? new Date(this.lossdate) : null;
          this.dateOfloss = rawLossDate
            ? `${String(rawLossDate.getDate()).padStart(2, '0')}/${String(rawLossDate.getMonth() + 1).padStart(2, '0')}/${rawLossDate.getFullYear()}`
            : 'NA';


          if (res.data.userSurveyorBasicDetails.remarks != '' && res.data.userSurveyorBasicDetails.remarks != null) {
            this.deptRemarks = res.data.userSurveyorBasicDetails.remarks;
            console.log(this.deptRemarks, "am,an");

          }
          // Change -- Aman -- End


          if (res.data.lossDetailsForm?.taxPaidToggle === 'Yes' || res.data.lossDetailsForm?.taxPaidToggle === 'No') {
            this.toggle = res.data.lossDetailsForm?.taxPaidToggle;
            setTimeout(() => {
              if (this.toggle === 'Yes') {
                this.onTaxToggle(true);
              }
              else {
                this.onTaxToggle(false);
                this.taxPaidStatus = 'No'
              }
            }, 1000);
          }

          const serverDocs = res?.data?.documents || [];

          serverDocs.forEach((serverDoc: any) => {

            const matchedDoc = this.inspectionDocuments.find(doc =>
              serverDoc.docName.includes(doc.type)
            );

            if (matchedDoc) {
              matchedDoc.uuid = serverDoc.docUuid;
              matchedDoc.fileName = serverDoc.docName;
              //kishore start
              // Load actual Policy file for AI extraction
   /*  if (matchedDoc.type === 'POLICY' && matchedDoc.uuid) {
      this.loadPolicyFileForAI(matchedDoc);
    } */
    //kishore end
            }

          });

          console.log("Mapped Inspection Docs:", this.inspectionDocuments);
          // this.loadInspectionDocumentsFromServer();

          // console.log("vishalToggle ",  this.toggle)
          this.handleResponseData(res.data);
        } else {
          console.warn('No data received from API. Setting default values.');
          this.setDefaultValues();
        }

      },
      error: (error) => {
        console.error('Error fetching survey wizard details:', error);
        this.setDefaultValues();
      },
      complete: () => {
        console.log('Survey wizard details fetch completed.');
      }
    });
  }

  private setupAutocomplete() {
    this.filteredVehicleTypes = this.vehicleForm.get('vehicleType')!.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value, this.vehicleTypes))
    );
    this.filteredColours = this.vehicleForm.get('colour')!.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value, this.colours))
    );
    this.filteredFuelTypes = this.vehicleForm.get('fuel')!.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value, this.fuelTypes))
    );
    this.filteredSeatingCapacities = this.vehicleForm.get('seatingCapacity')!.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value, this.seatingCapacities))
    );
    this.filteredBodyTypes = this.vehicleForm.get('bodyType')!.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value, this.bodyTypes))
    );
    this.filteredPreAccidentOptions = this.vehicleForm.get('preAccident')!.valueChanges.pipe(
      startWith(''),
      map(value => this._filter(value, this.preAccidentOptions))
    );
  }

  private _filter(value: string, options: string[]): string[] {
    const filterValue = value ? value.toLowerCase() : '';
    return options.filter(option => option.toLowerCase().includes(filterValue));
  }
  private handleResponseData(data: any) {
    try {
      console.log('checkdata', data);

      this.lossDetailsForms = data.lossDetailsForm || {};
      console.log('Loss Details:', this.lossDetailsForms);
this.idv = data.policyForm?.idv || '';
console.log('Survey Wizard IDV:', this.idv);

      this.jsonPayLoadDocImage = {
        vehicleNumber: data.userSurveyorBasicDetails?.asset || '',
        insurenceGenId: this.insurenceGenId || '',
        referenceNo
          : data.userSurveyorBasicDetails?.referenceNo || ''
      };

      // this.lossdate = data.userSurveyorBasicDetails?.dateOfloss || '';
      // this.surveyLocationNames = data.userSurveyorBasicDetails?.surveyLocationName || '';
      // this.surveyLocationAddress = data.userSurveyorBasicDetails?.surveyLocationAddress || '';
      // this.lossTime = data.userSurveyorBasicDetails?.timeOfloss || '';
      // this.insurerFinalconclusion = data.userSurveyorBasicDetails?.insurerName || '';
      // this.intimationDate = data.userSurveyorBasicDetails?.dateOfIntimation || '';
      // this.deputingOfficeName = data.userSurveyorBasicDetails?.deputingOfficeName || '';
      // this.deputingOfficeAddresss = data.userSurveyorBasicDetails?.deputingOfficeAddress || '';
      // this.surveyorName = data.userSurveyorBasicDetails?.surveyor || '';
      // console.log('vishal11111',this.lossdate ,this.surveyLocationNames ,this.surveyLocationAddress ,this.insurerFinalconclusion  );



      if (data.companySignDetails) {
        this.signName = data.companySignDetails.fullName || '';
        this.licenseNumber = data.companySignDetails.licenseNumber || '';
        if (data.companySignDetails.signUUID) {
          this.fetchSignatureImage(data.companySignDetails.signUUID);
        }
      }
      // Set save status based on API response
      // this.isPolicyFormSaved = !!data.policyForm || !!data.userSurveyorBasicDetails?.policyNo;
      this.isPolicyFormSaved = !!data.policyForm;
      // this.isVehicleFormSaved = !!data.vehicleForm || !!data.userSurveyorBasicDetails?.asset;
      this.isVehicleFormSaved = !!data.vehicleForm;
      this.isDriverParticularsFormSaved = !!data.driverParticularsForm;
      // this.isLossDetailsFormSaved = !!data.lossDetailsForm || !!data.userSurveyorBasicDetails?.dateOfloss;
      this.isLossDetailsFormSaved = !!data.lossDetailsForm;
      this.isDamageDetailsSaved = data.damageDetails?.length > 0;
      // this.isLossAssessmentSaved = !!data.assemblyForm?.length || !!data.labourForm?.length;
      this.isLossAssessmentSaved = !!data.assemblyForm?.length;
      this.isConclusionFormSaved = !!data.conclusionForm;
      this.isFinalConclusionFormSaved = !!data.finalconclusionForm;
      console.error('checksettimeout', data);

      setTimeout(() => {
        console.error('checksettimeout');

        this.populateForms(data);
        // this.fetchMediaFiles();
        // Re-patch default values to ensure dynamic fields are updated with API data
        this.patchDefaultFormValues();
        //  this.initialNetLossValue();this.calculatePartTypeSummary(); 
        this.calculatePartTypeSummary();
        this.cdr.detectChanges();
        console.error('checksettimeout', data);

      }, 2000);
      this.initialNetLossValue();
    } catch (error) {
      console.error('Error processing response data:', error);
      this.setDefaultValues();
    }
  }

  private populateForms(data: any) {
    // Policy Form
    this.policyForm = this.fb.group({
      insurer: [data.policyForm?.insurer || data.userSurveyorBasicDetails?.insurerName || '', [Validators.required]],
      deputingOfficeCode: [this.getDeputingOffice(data) || ''],
      deputationDate: [data.userSurveyorBasicDetails?.dateOfIntimation || data.policyForm?.deputationDate || '', [Validators.required]],
      claimNo: [data.policyForm?.claimNo || data.userSurveyorBasicDetails?.claimNo || '', [Validators.required]],
      otherRefNo: [data.policyForm?.otherRefNo || data.userSurveyorBasicDetails?.referenceNo || ''],
      underwriting: [data.policyForm?.underwriting || data.userSurveyorBasicDetails?.underwritingOfficeCode || ''],
      underwritingOffice: [data.policyForm?.underwritingOffice || data.userSurveyorBasicDetails?.underwritingOfficeName || 'NA'],
      policyNo: [data.policyForm?.policyNo || data.userSurveyorBasicDetails?.policyNo || '', [Validators.required]],
      idv: [data.policyForm?.idv || ''],
      asPerPolicy: [data.policyForm?.asPerPolicy || 'As Per Policy'],
      nilDep: [data.policyForm?.nilDep || 'Nil Dep. Policy'],
      insuredName: [data.policyForm?.insuredName || data.userSurveyorBasicDetails?.insuredName || '', [Validators.required]],
      breakIn: [data.policyForm?.breakIn || 'None'],
      address: [data.policyForm?.address || data.userSurveyorBasicDetails?.insuredAddress || data.userSurveyorBasicDetails?.address || ''],
      contact: [data.policyForm?.contact || data.userSurveyorBasicDetails?.insuredMobile || ''],
      email: [data.policyForm?.email || data.userSurveyorBasicDetails?.insuredEmail || ''],
      ncb: [data.policyForm?.ncb || 'None'],
      hpa: [data.policyForm?.hpa || ''],
      claimSr: [data.policyForm?.claimSr || ''],
      comment: [data.policyForm?.comment || 'Policy document and associated endorsements checked.'],
      deputingAddress: [data.policyForm?.deputingAddress || data.userSurveyorBasicDetails?.deputingOfficeAddress || ''],
      policyFrom: [data.policyForm?.policyFrom || data.userSurveyorBasicDetails?.policyStartDate || ''],
      policyTo: [data.policyForm?.policyTo || data.userSurveyorBasicDetails?.policyEndDate || ''],
      //correct both fields
      previousPolicy: [data.policyForm?.previousPolicy || ''],
      thirdPartyPolicy: [data.policyForm?.thirdPartyPolicy || '']
    });

    // Vehicle Form
    this.vehicleForm = this.fb.group({
      regNo: [data.vehicleForm?.regNo || data.userSurveyorBasicDetails?.asset || '', [Validators.required]],
      dor: [data.vehicleForm?.dor || ''],
      vehicleType: [data.vehicleForm?.vehicleType || data.userSurveyorBasicDetails?.vehicleType || 'Private Car'],
      cubicCap: [data.vehicleForm?.cubicCap || ''],
      preAccident: [data.vehicleForm?.preAccident || 'Average'],
      regOwner: [data.vehicleForm?.regOwner || data.userSurveyorBasicDetails?.insuredName || '', [Validators.required]],
      ownerSr: [data.vehicleForm?.ownerSr || ''],
      model: [data.vehicleForm?.model || ''],
      mfgYear: [data.vehicleForm?.mfgYear || '', [

        Validators.pattern(/^\d{4}$/) // only 4 digits
      ]],
      company: [data.vehicleForm?.company || ''],
      variant: [data.vehicleForm?.variant || ''],
      makeVariant: [data.vehicleForm?.makeVariant || ''],
      colour: [data.vehicleForm?.colour || ''],
      bodyType: [data.vehicleForm?.bodyType || ''],
      fuel: [data.vehicleForm?.fuel || 'Petrol'],
      chassisNo: [data.vehicleForm?.chassisNo || ''],
      motorNo: [data.vehicleForm?.motorNo || ''],
      seatingCapacity: [data.vehicleForm?.seatingCapacity || ''],
      areaOfOperation: [data.vehicleForm?.areaOfOperation || 'All India'],
      pucc: [data.vehicleForm?.pucc || ''],
      odometer: [data.vehicleForm?.odometer || ''],
      fitnessUpto: [data.vehicleForm?.fitnessUpto || ''],
      taxUpto: [data.vehicleForm?.taxUpto || ''],
      unladenWt: [data.vehicleForm?.unladenWt || ''],
      ladenWt: [data.vehicleForm?.ladenWt || ''],
      permitType: [data.vehicleForm?.permitType || ''],
      permitValidity: [data.vehicleForm?.permitValidity || ''],
      permitAuthorization: [data.vehicleForm?.permitAuthorization || ''],
      remark: [data.vehicleForm?.remark || ''],
      useOfVehicle: [data.vehicleForm?.useOfVehicle || ''],
      authorizationNumber: [data.vehicleForm?.authorizationNumber || ''],
      permitNumber: [data.vehicleForm?.permitNumber || data.vehicleForm?.authorizationUpto || '', [
        Validators.maxLength(20),
      ]],
      others: [data.vehicleForm?.others || ''],
      imt3: [data.vehicleForm?.imt3 || 'no'], // Default to 'no'
      identificationChecked: [data.vehicleForm?.identificationChecked || false] // Default to false (boolean for checkbox)

    });

    // Driver Particulars Form
    let licenceTypeVal = data.driverParticularsForm?.licenceType || [];
    if (typeof licenceTypeVal === 'string') {
      licenceTypeVal = licenceTypeVal
        .split(',')
        .map((item: string) => item.trim())
        .filter((item: string) => item !== '');
    }

    this.driverParticularsForm = this.fb.group({
      dlNo: [data.driverParticularsForm?.dlNo || ''],
      issuedOn: [data.driverParticularsForm?.issuedOn || ''],
      dlActive: [data.driverParticularsForm?.dlActive || 'No'],
      rcActive: [data.driverParticularsForm?.rcActive || 'No'],
      driverName: [data.driverParticularsForm?.driverName || ''],
      dob: [data.driverParticularsForm?.dob || ''],
      validUptoNt: [data.driverParticularsForm?.validUptoNt || ''],
      validUptoTv: [data.driverParticularsForm?.validUptoTv || ''],
      address: [data.driverParticularsForm?.address || ''],
      licenceType: [licenceTypeVal],
      endorsement: [data.driverParticularsForm?.endorsement || 'Standard'],
      issuingAuthority: [data.driverParticularsForm?.issuingAuthority || 'Licensing Authority'],
      remarkAccident: [data.driverParticularsForm?.remarkAccident || 'Vehicle was not parked.'],
      remark: [data.driverParticularsForm?.remark || 'Verified with original and found in Order.'],

      dlRemark: [
        data.driverParticularsForm?.dlRemark || 'DL verified online and found in order.'
      ],
      rcRemark: [
        data.driverParticularsForm?.rcRemark || 'RC verified online and found in order.'
      ],
      pincode: [data.driverParticularsForm?.pincode || ''],
      city: [data.driverParticularsForm?.city || ''],
      state: [data.driverParticularsForm?.state || ''],
      relationshipOfDriver: [data.driverParticularsForm?.relationshipOfDriver || ''],
    });

    // Loss Details Form
    this.lossDetailsForm = this.fb.group({
      dateOfLoss: [this.lossdate || data.userSurveyorBasicDetails?.dateOfloss || ''],
      timeOfloss: [this.lossTime || data.userSurveyorBasicDetails?.timeOfloss || ''],
      placeOfLoss: [data.lossDetailsForm?.placeOfLoss || data.userSurveyorBasicDetails?.surveyLocationAddress || ''],
      thirdPartyDetails: [data.lossDetailsForm?.thirdPartyDetails || false],
      entrustedDate: [data.userSurveyorBasicDetails?.dateOfIntimation || data.lossDetailsForm?.entrustedDate || ''],
      dateOfSurvey: [data.lossDetailsForm?.dateOfSurvey || ''],
      timeOfSurvey: [data.lossDetailsForm?.timeOfSurvey || ''],
      policeAction: [data.lossDetailsForm?.policeAction || false],
      causeOfLoss: [data.lossDetailsForm?.causeOfLoss || 'As documented in claim-form & confirmed during discussions with the claimant, insured vehicle was en-route to ________ when it was suddenly involved in an incident: _______, resulting in loss/damage to the vehicle.',[Validators.maxLength(800)]],
      placeOfSurvey: [data.lossDetailsForm?.placeOfSurvey || data.userSurveyorBasicDetails?.surveyLocationName || ''],
      isDamageRelevant: [data.lossDetailsForm?.isDamageRelevant || ''],
      paymentInFavour: [data.lossDetailsForm?.paymentInFavour || ''],
      location: [(data.lossDetailsForm?.location ||data.userSurveyorBasicDetails?.surveyLocationAddress ||'').slice(0, 32),[Validators.maxLength(32)]],
      spotSurvey: [data.lossDetailsForm?.spotSurvey || 'No'],
      reportedTo: [data.lossDetailsForm?.reportedTo || 'No FIR Lodged. The matter was not reported to police'],
      occupancy: [data.lossDetailsForm?.occupancy || 'Vehicle was occupied and driven by the specified individual'],
      injury: [data.lossDetailsForm?.injury || 'No T/P Loss or injuries reported in the claim-form'],
      remarksLoss: [
        data.lossDetailsForm?.remarksLoss ||
          'The circumstances of the loss and the nature of the damage warranted equitable compensation.',
        Validators.maxLength(255)
      ],
      workshop: [this.surveyLocationNames || data.userSurveyorBasicDetails?.surveyLocationName || ''],
      dealerType: [data.lossDetailsForm?.dealerType || ''],
      dated: [data.lossDetailsForm?.dated || ''],
      estimated: [data.lossDetailsForm?.estimated || data.userSurveyorBasicDetails?.estimateAmount || ''],
      cashless: [data.lossDetailsForm?.cashless || 'No'],
      amountWords: [data.lossDetailsForm?.amountWords || ''],
      address: [this.surveyLocationAddress || data.userSurveyorBasicDetails?.surveyLocationAddress || ''],
      remark: [data.lossDetailsForm?.remark || ''],
      surveyDate: [data.lossDetailsForm?.surveyDate || ''],
      reimbursementType: [data.lossDetailsForm?.reimbursementType || ''],
      spotRemark: [data.lossDetailsForm?.spotRemark || 'The spot survey was carried out by Surveyor_________________________ .'],
    });

    // Estimate and Bill Form
    this.estAndBillForm = this.fb.group({
      splitLabourCharge: [data.estAndBillForm?.splitLabourCharge || false],
      estimate: this.fb.group({
        estimateDate: [data.estAndBillForm?.estimate?.estimateDate || null],
        labourCharge: [data.estAndBillForm?.estimate?.labourCharge || null],
        sparePartsCharge: [data.estAndBillForm?.estimate?.sparePartsCharge || null],
        towingCharge: [data.estAndBillForm?.estimate?.towingCharge || null],
        additionalEstimate: [data.estAndBillForm?.estimate?.additionalEstimate || false]
      }),
      billDetails: this.fb.group({
        billDate: [data.estAndBillForm?.billDetails?.billDate || null],
        billNumber: [data.estAndBillForm?.billDetails?.billNumber || ''],
        billReceivedDate: [data.estAndBillForm?.billDetails?.billReceivedDate || null],
        labourCharge: [data.estAndBillForm?.billDetails?.labourCharge || null],
        sparePartsCharge: [data.estAndBillForm?.billDetails?.sparePartsCharge || null],
        towingCharge: [data.estAndBillForm?.billDetails?.towingCharge || null]
      })
    });

    // Panel Calculation Form
    this.pannelCalculation = this.fb.group({
      accidentalLabourTotal: [data.lossDetailsForm?.accidentalLabourTotal || '0.00'],
      paintingLabour75percent: [data.lossDetailsForm?.paintingLabour75percent || '0.00'],
      towingEstimateAnyToatl: [data.lossDetailsForm?.towingEstimateAnyToatl || '0.00'],
      towingEstimate: [data.lossDetailsForm?.towingEstimate || '0.00'],
      paintEstimation25Percent: [data.lossDetailsForm?.paintEstimation25Percent || '0.00'],
      totalPaintAllowedCal: [data.lossDetailsForm?.totalPaintAllowedCal || '0.00'],
      totalPaintTaxCal: [data.lossDetailsForm?.totalPaintTaxCal || '0.00'],
      totalLabourAmount: [data.lossDetailsForm?.totalLabourAmount || '0.00'],
      totalLabourGST: [data.lossDetailsForm?.totalLabourGST || '0.00'],
      towingAmount: [data.lossDetailsForm?.towingAmount || '0.00'],
      towingGST: [data.lossDetailsForm?.towingGST || '0.00'],
      gstSummaryAllowedPart: [data.lossDetailsForm?.gstSummaryAllowedPart || '0'],
      gstSummaryGstPart: [data.lossDetailsForm?.gstSummaryGstPart || '0'],
      gstSummaryDepPart: [data.lossDetailsForm?.gstSummaryDepPart || '0'],
      dep50Percent: [data.lossDetailsForm?.dep50Percent || '0'],
      labourPart25PercentTax: [data.lossDetailsForm?.labourPart25PercentTax || '0.00'],

      totalEstimated: [this.labourTotals.totalEstimated || '0.00'],
      totalReplace: [this.labourTotals.totalReplace || '0.00'],
      totalRepair: [this.labourTotals.totalRepair || '0.00'],
      totalPaintEstimate: [this.labourTotals.totalPaintEstimate || '0.00'],
      totalAllowed: [this.labourTotals.totalAllowed || '0.00'],

      gstEstimated: [this.labourTotalsWithGst.gstEstimated || '0.00'],
      gstReplace: [this.labourTotalsWithGst.gstReplace || '0.00'],
      gstRepair: [this.labourTotalsWithGst.gstRepair || '0.00'],
      gstPaint: [this.labourTotalsWithGst.gstPaint || '0.00'],
      gstAllowed: [this.labourTotalsWithGst.gstAllowed || '0.00'],

    });

    // Damage Description
    //kishore change start
   // Damage Description
// Damage Description - Load records in display order
if (Array.isArray(data.damageDetails) && data.damageDetails.length > 0) {

  // Clear existing default rows
  while (this.damagedesc.length > 0) {
    this.damagedesc.removeAt(0);
  }

  // Sort using backend orderSr
  const sortedDamageDetails = [...data.damageDetails].sort(
    (a: any, b: any) =>
      (a.orderSr ?? a.sr ?? 0) - (b.orderSr ?? b.sr ?? 0)
  );

  sortedDamageDetails.forEach((item: any, index: number) => {
    this.damagedesc.push(
      this.createDamageAssemblyRow(
        item.partsName || '',
        item.description || '',
        item.sr ?? null,
        item.orderSr ?? index + 1
      )
    );
  });

  console.log('Damage Details loaded:', this.damagedesc.value);
}
    //kishore change end
    // else {
    //   this.damagedesc.push(this.createDamageAssemblyRow());
    // }

    // Assembly Form
    if (data.assemblyForm?.length > 0) {
      while (this.assemblies.length) this.assemblies.removeAt(0);
      data.assemblyForm.forEach((item: any) => {
        console.log("Checking API Item:", item); // Check console: Does 'item' have 'imt'?
        // debugger; // This will pause execution so you can inspect 'item'
        const rawIMT = item.imt || item.IMT || item.Imt || 'No';
        const row = this.fb.group({
          orderSr: [item.orderSr || ''],
          sr: [item.sr || ''],
          hsnCode: [item.hsnCode || ''],
          assemblyName: [item.assemblyName || ''],
          partType: [item.partType || 'M'],
          depreciation: [item.depreciation || '0'],
          //gst: [item.gst || '28%'],
          gst: [item.gst ? (item.gst.toString().trim().endsWith('%') ? item.gst.toString().trim() : item.gst.toString().trim() + '%') : '28%'],
          billSr: [item.billSr || ''],
          remarks: [item.remarks || 'Not Allowed', Validators.maxLength(255)],
          estimated: [Number(item.estimated || 0).toFixed(2)],
          allowed: [Number(item.allowed || 0).toFixed(2)],
          withTaxwithTax: [Number(item.withTaxwithTax || 0).toFixed(2)],
          depreciated: [Number(item.depreciated || 0).toFixed(2)],
          assessed: [Number(item.assessed || 0).toFixed(2)],
          imt: [rawIMT],
          selected: [false],

        });
        this.setupCalculationSubscriptions(row);
        this.assemblies.push(row);
      });
    } else {
      // this.assemblies.push(this.createAssemblyRow());
    }

    // Labour Form
    if (data.labourForm?.length > 0) {
      while (this.labourList.length) this.labourList.removeAt(0);
      data.labourForm.forEach((item: any) => {
        const row = this.fb.group({
          sr: [item.sr || ' '],
          orderSr: [item.orderSr || ' '],
          labourhsnCode: [item.labourhsnCode || ' '],
          labourPartsName: [item.labourPartsName || ' '],
          remark: [item.remark || 'Not Allowed'],
          loaborEstimated: [Number(item.loaborEstimated || 0).toFixed(2)],
          replace: [Number(item.replace || 0).toFixed(2)],
          repair: [Number(item.repair || 0).toFixed(2)],
          paintEstimate: [Number(item.paintEstimate || 0)],
          allowed: [Number(item.allowed || 0).toFixed(2)],
          less: [item.less || '0'],
          comment: [item.comment || ' '],
          labGst: [item.labGst || 18]
        }, { validators: this.atLeastOneFieldValidator() });
        this.setupLabourCalculationSubscriptions(row);
        this.labourList.push(row);
      });
    } else {
      // this.labourList.push(this.createLabourRow());
    }

    // Update combined serial numbers
    this.updateCombinedSerialNumbers();

    // Conclusion Form
    // Conclusion Form
    if (data.conclusionForm) {
      // Clear existing arrays
      while (this.observations.length) this.observations.removeAt(0);
      while (this.notes.length) this.notes.removeAt(0);
      while (this.enclosures.length) this.enclosures.removeAt(0);

      // Observations
      (data.conclusionForm.observations || ['']).forEach((obs: string) => {
        this.observations.push(this.fb.control(obs || ''));
      });

      // --- CHANGE START: NOTES LOGIC ---
      // Check if API has notes AND it is not an empty array. Otherwise, use defaults.
      const apiNotes = data.conclusionForm.notes;
      const notesToUse = (apiNotes && apiNotes.length > 0) ? apiNotes : this.defaultNotes;

      notesToUse.forEach((note: string) => {
        this.notes.push(this.fb.control(note));
      });
      // --- CHANGE END ---

      // Enclosures
      (data.conclusionForm.enclosures || ['']).forEach((enc: string) => {
        this.enclosures.push(this.fb.control(enc || ''));
      });

      this.conclusionForm.patchValue({
        // This line is already correct in your code, keeping it here for context
        remark: data.conclusionForm.remark || this.defaultConclusionRemark,
        officerName: data.conclusionForm.officerName || data.userSurveyorBasicDetails?.officer || '',
        officerId: data.conclusionForm.officerId || data.userSurveyorBasicDetails?.officerRegId || ''
      });
      //  cursor problem fixed
      this.sanitizedConclusionRemark = this.sanitizer.bypassSecurityTrustHtml(
        this.conclusionForm.get('remark')?.value || ''
      );
    } else {
      // If no conclusion form data exists, initialize defaults
      this.initializeDefaultArrays();
      this.conclusionForm.patchValue({
        remark: this.defaultConclusionRemark
      });
      //  cursor problem fixed
      this.sanitizedConclusionRemark = this.sanitizer.bypassSecurityTrustHtml(
        this.conclusionForm.get('remark')?.value || ''
      );
    }


    // Final Conclusion Form
    if (data.finalconclusionForm) {
      // Clear existing enclosures
      while (this.finalenclosures.length) this.finalenclosures.removeAt(0);

      // Patch enclosures exactly as received
      const enclosures = data.finalconclusionForm.finalenclosures
        ? data.finalconclusionForm.finalenclosures.split(',').map((enc: string) => enc.trim()).filter((enc: string) => enc)
        : ['Claim form', 'Estimate', 'Copy of RC', 'Copy of DL', 'Copy of policy', 'Repair bill', 'Satisfactory Voucher', 'Photographs 8 Nos'];

      enclosures.forEach((enc: string) => {
        this.finalenclosures.push(this.fb.control(enc));
      });

      // Patch all fields exactly as received or use default values
      console.log('vishalcheck', this.finalconclusionForm.value)
      this.finalconclusionForm.patchValue({
        finalRemark: data.finalconclusionForm.finalRemark || this.finalconclusionForm.get('finalRemark')?.value,
        officerName: data.finalconclusionForm.officerName || '',
        finalObservationsandFinding: data.finalconclusionForm.finalObservationsandFinding || this.finalconclusionForm.get('finalObservationsandFinding')?.value,
        finalObservations: data.finalconclusionForm.finalObservations || this.finalconclusionForm.get('finalObservations')?.value,
        officerId: data.finalconclusionForm.officerId || '',
        finalNotes: data.finalconclusionForm.finalNotes || this.finalconclusionForm.get('finalNotes')?.value,
        lessMetalParts: data.finalconclusionForm.lessMetalParts || '5%',
        lessassessment: data.finalconclusionForm.lessassessment || '5%',
        salvageCharges: data.finalconclusionForm.salvageCharges || '0',
        averageClause: data.finalconclusionForm.averageClause || '0',
        compulsoryClause: data.finalconclusionForm.compulsoryClause || '0',
        otherDeductibles: data.finalconclusionForm.otherDeductibles || '0',
        cashless: data.finalconclusionForm.cashless || '',
        grossLossAmount: data.finalconclusionForm.grossLossAmount || '',
        grossLossDep: data.finalconclusionForm.grossLossDep || '',
        grossLossGst: data.finalconclusionForm.grossLossGst || '',
        labourPaintTotal: data.finalconclusionForm.labourPaintTotal || '',
        finalTotalEstimate: data.finalconclusionForm.finalTotalEstimate || '',
        netLossValue: this.netLossValue || '',
      });
      console.log('vishalcheck', this.finalconclusionForm.value)

      // Sanitize HTML content
      this.sanitizedFinalObservationsAndFinding = this.sanitizer.bypassSecurityTrustHtml(
        this.finalconclusionForm.get('finalObservationsandFinding')?.value || ''
      );
      this.sanitizedFinalObservations = this.sanitizer.bypassSecurityTrustHtml(
        this.finalconclusionForm.get('finalObservations')?.value || ''
      );
      this.sanitizedFinalNotes = this.sanitizer.bypassSecurityTrustHtml(
        this.finalconclusionForm.get('finalNotes')?.value || ''
      );
      this.finalconclusionFormRemark = this.sanitizer.bypassSecurityTrustHtml(
        this.finalconclusionForm.get('finalRemark')?.value || ''
      );
    } else {
      // Initialize with default values if finalconclusionForm is absent
      while (this.finalenclosures.length) this.finalenclosures.removeAt(0);
      ['Claim form', 'Estimate', 'Copy of RC', 'Copy of DL', 'Copy of policy', 'Repair bill', 'Satisfactory Voucher', 'Photographs 8 Nos'].forEach(enc => {
        this.finalenclosures.push(this.fb.control(enc));
      });

      this.finalconclusionForm.patchValue({
        finalRemark: this.finalconclusionForm.get('finalRemark')?.value,
        officerName: '',
        finalObservationsandFinding: this.finalconclusionForm.get('finalObservationsandFinding')?.value,
        finalObservations: this.finalconclusionForm.get('finalObservations')?.value,
        officerId: '',
        finalNotes: this.finalconclusionForm.get('finalNotes')?.value,
        lessMetalParts: '5%',
        lessassessment: '5%',
        // Change --- Aman -- Start -- BY Parikshit -- 08-09-2025
        salvageCharges: '0',
        averageClause: '0',
        compulsoryClause: '0',
        otherDeductibles: '0',
        // Change --- Aman -- End -- BY Parikshit -- 08-09-2025
        cashless: '',
        grossLossAmount: '',
        grossLossDep: '',
        grossLossGst: '',
        labourPaintTotal: '',
        finalTotalEstimate: '',
        netLossValue: this.netLossValue || '',

      });

      // Sanitize HTML content
      this.sanitizedFinalObservationsAndFinding = this.sanitizer.bypassSecurityTrustHtml(
        this.finalconclusionForm.get('finalObservationsandFinding')?.value || ''
      );
      this.sanitizedFinalObservations = this.sanitizer.bypassSecurityTrustHtml(
        this.finalconclusionForm.get('finalObservations')?.value || ''
      );
      this.sanitizedFinalNotes = this.sanitizer.bypassSecurityTrustHtml(
        this.finalconclusionForm.get('finalNotes')?.value || ''
      );
      this.finalconclusionFormRemark = this.sanitizer.bypassSecurityTrustHtml(
        this.finalconclusionForm.get('finalRemark')?.value || ''
      );
    }

    // Trigger calculations
    this.calculatePartTypeSummary();
    this.calculateTotals();
  }
  private setDefaultValues() {
    this.jsonPayLoadDocImage = { vehicleNumber: ' ', insurenceGenId: ' ', referenceNo: ' ' };
    this.lossdate = ' ';
    this.surveyLocationNames = ' ';
    this.surveyLocationAddress = ' ';
    this.lossTime = ' ';
    this.insurerFinalconclusion = ' ';
    this.intimationDate = ' ';
    this.deputingOfficeName = ' ';
    this.deputingOfficeAddresss = ' ';
    this.signName = ' ';
    this.licenseNumber = ' ';

    setTimeout(() => {
      this.initializeDefaultForms();
      this.initializeDefaultArrays();
      this.patchDefaultFormValues();

    }, 100);
  }

  private initializeDefaultForms() {
    this.policyForm = this.fb.group({
      insurer: ['', [Validators.required]],
      deputingOfficeCode: [''],
      deputationDate: ['', [Validators.required]],
      claimNo: ['', [Validators.required]],
      otherRefNo: [''],
      underwriting: [''],
      underwritingOffice: ['NA'],
      policyNo: ['', [Validators.required]],
      idv: [''],
      asPerPolicy: ['As Per Policy'],
      nilDep: ['Nil Dep. Policy'],
      insuredName: ['', [Validators.required]],
      breakIn: ['None'],
      address: [''],
      contact: [''],
      email: [''],
      ncb: ['None'],
      hpa: [''],
      claimSr: [''],
      comment: ['Policy document and associated endorsements checked.'],
      deputingAddress: [''],
      policyFrom: [''],
      policyTo: [''],
      thirdPartyPolicy: [''],
      previousPolicy: ['']
    });
    this.vehicleForm = this.fb.group({
      regNo: [''],
      dor: [''], // No validators, allow empty
      vehicleType: ['Private Car'],
      cubicCap: [''],
      preAccident: ['Average'],
      regOwner: [''],
      ownerSr: [''],
      model: [''],
      mfgYear: [''],
      company: [''],
      variant: [''],
      makeVariant: [''],
      colour: [''],
      bodyType: [''],
      fuel: ['Petrol'],
      chassisNo: [''],
      motorNo: [''],
      seatingCapacity: [''],
      areaOfOperation: ['All India'],
      pucc: [''], // No validators, allow empty
      odometer: [''],
      fitnessUpto: [''], // No validators, allow empty
      taxUpto: [''], // No validators, allow empty
      unladenWt: [''],
      ladenWt: [''],
      permitType: [''], // No validators, allow empty
      permitValidity: [''], // No validators, allow empty
      permitAuthorization: [''], // No validators, allow empty
      remark: ['Verified with original and found in Order.'],
      // Commercial vehicle specific controls
      useOfVehicle: [''],
      authorizationNumber: [''],
      permitNumber: ['', [Validators.maxLength(20)]],
      others: [''],
      imt3: ['no'], // Default to 'no'
      identificationChecked: [false] // Default to false (boolean for checkbox)
    });

    this.driverParticularsForm = this.fb.group({
      //  dlNo: ['', [Validators.pattern(/^[A-Z]{2}\d{2} \d{11}$/)]],
      dlNo: ['', [Validators.pattern(/^[A-Z]{2}[0-9]{2}[A-Z]?[0-9]{4}[0-9]{5,7}$/i)]],
      //
      issuedOn: [''],
      dlActive: [''],
      rcActive: [''],
      driverName: [''],
      dob: [''],
      validUptoNt: [''],
      validUptoTv: [''],
      address: [''],
      licenceType: [[], [Validators.required]],
      endorsement: ['Standard'],
      issuingAuthority: ['Licensing Authority'],
      remarkAccident: ['Vehicle was not parked.'],
      remark: ['Verified with original and found in Order.']
      ,
      pincode: [''],
      city: [''],
      state: [''],
      relationshipOfDriver: ['']
    });

    this.lossDetailsForm = this.fb.group({
      dateOfLoss: [' '],
      timeOfloss: [' '],
      placeOfLoss: [' '],
      thirdPartyDetails: [false],
      entrustedDate: [' '],
      dateOfSurvey: [' '],
      timeOfSurvey: [' '],
      policeAction: [false],
      causeOfLoss: ['As documented in claim-form & confirmed during discussions with the claimant, insured vehicle was en-route to ________ when it was suddenly involved in an incident: _______, resulting in loss/damage to the vehicle.'],
      placeOfSurvey: [' '],
      isDamageRelevant: [' '],
      paymentInFavour: [' '],
      location: [' '],
      spotSurvey: ['No'],
      reportedTo: ['No FIR Lodged. The matter was not reported to police'],
      occupancy: ['Vehicle was occupied and driven by the specified individual'],
      injury: ['No T/P Loss or injuries reported in the claim-form'],
      remarksLoss: [
        'The circumstances of the loss and the nature of the damage warranted equitable compensation.',
        Validators.maxLength(255)
      ],
      workshop: [' '],
      dealerType: [' '],
      dated: [' '],
      estimated: [' '],
      cashless: ['No'],
      amountWords: [' '],
      address: [' '],
      remark: [' '],
      surveyDate: [' '],
      reimbursementType: [''],
    });

    this.estAndBillForm = this.fb.group({
      splitLabourCharge: [false],
      estimate: this.fb.group({
        estimateDate: [null],
        labourCharge: [null],
        sparePartsCharge: [null],
        towingCharge: [null],
        additionalEstimate: [false]
      }),
      billDetails: this.fb.group({
        billDate: [null],
        billNumber: [' '],
        billReceivedDate: [null],
        labourCharge: [null],
        sparePartsCharge: [null],
        towingCharge: [null]
      })
    });

    this.pannelCalculation = this.fb.group({
      accidentalLabourTotal: ['0.00'],
      paintingLabour75percent: ['0.00'],
      towingEstimateAnyToatl: ['0.00'],
      towingEstimate: ['0.00'],
      paintEstimation25Percent: ['0.00'],
      totalPaintAllowedCal: ['0.00'],
      totalPaintTaxCal: ['0.00'],
      totalLabourAmount: ['0.00'],
      totalLabourGST: ['0.00'],
      towingAmount: ['0.00'],
      towingGST: ['0.00'],
      gstSummaryAllowedPart: ['0'],
      gstSummaryGstPart: ['0'],
      gstSummaryDepPart: ['0'],
      dep50Percent: ['0'],
      labourPart25PercentTax: ['0.00'],

      totalEstimated: ['0.00'],
      totalReplace: ['0.00'],
      totalRepair: ['0.00'],
      totalPaintEstimate: ['0.00'],
      totalAllowed: ['0.00'],

      gstEstimated: ['0.00'],
      gstReplace: ['0.00'],
      gstRepair: ['0.00'],
      gstPaint: ['0.00'],
      gstAllowed: ['0.00'],

    });
  }

  private initializeDefaultArrays() {
    if (this.damagedesc.length === 0) this.damagedesc.push(this.createDamageAssemblyRow());
    if (this.assemblies.length === 0) this.assemblies.push(this.createAssemblyRow());
    if (this.labourList.length === 0) this.labourList.push(this.createLabourRow());
    if (this.observations.length === 0) this.observations.push(this.fb.control(' '));
    if (this.notes.length === 0) {
      this.defaultNotes.forEach(note => this.notes.push(this.fb.control(note)));
    }
    if (this.enclosures.length === 0) this.enclosures.push(this.fb.control(' '));
    if (this.finalenclosures.length === 0) this.finalenclosures.push(this.fb.control(' '));
  }

  private getDeputingOffice(data: any): string {
    const code = data.userSurveyorBasicDetails?.deputingOfficeCode || '';
    const name = data.userSurveyorBasicDetails?.deputingOfficeName || '';
    return code && name ? `${code}, ${name}` : ' ';
  }
  //Method to fetch signature image
  fetchSignatureImage(signUUID: string) {
    // const request = { uuid: signUUID };
    const request = `${signUUID}&regAbbreviation=${this.regAbbreviation}&uploadType=sign`
    // this.service.postService(this.apiConstant.alfresco_dms_get, request).subscribe(
    this.service.getService(this.apiConstant.GET_File_Syste_Data_RegAbbreviation, request).subscribe(
      (response: any) => {
        if (response && response.base64Data) {
          const base64String = response.base64Data;
          const mimeType = 'image/png'; // Adjust based on actual signature image type
          const dataURL = `data:${mimeType};base64,${base64String}`;
          this.signatureUrl = this.sanitizer.bypassSecurityTrustResourceUrl(dataURL);
          console.log(this.signatureUrl, 'this.signatureUrl')
        } else {
          console.warn('No signature data received from API.');
        }
      },
      (error) => {
        console.error('Error fetching signature image:', error);
        this.signatureUrl = null;
      }
    );
  }
  select: any = false;
  getVehicleCompany(event: any): void {
    this.select = true;
    const company = event.target.value;
    const request = `${company}`;
    this.service.getService(this.apiConstant.View_Vehicle_Company_Details, request + "").subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.filteredVehicleCompany = res.data;
        } else {
          console.warn('No data received from API.');
          this.filteredVehicleCompany = [];
        }
      },
      error: (error) => {
        console.error('Error fetching claim details:', error);
      }
    });
  }

  onSelectVehicleCompany(event: any): void {
    this.selectedCompany = event.option.value;
    this.vehicleForm.get('company')?.setValue(this.selectedCompany.value);
    this.getVehicleType("");
  }

  getVehicleType(type: any): void {
    const request = `${type}`;
    this.service.getService(this.apiConstant.View_Vehicle_Type_Details, request + "").subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.filteredVehicleType = res.data;
        } else {
          console.warn('No data received from API.');
          this.filteredVehicleType = [];
        }
      },
      error: (error) => {
        console.error('Error fetching claim details:', error);
      }
    });
  }

  onSelectVehicleType(event: any): void {
    this.selectedType = event.value;
    console.log(this.selectedType, 'selected vehicle type');
    this.vehicleForm.get('vehicleType')?.setValue(this.selectedType.value);
    this.viewVechileDetails(this.selectedCompany.id, this.selectedType.id, "");
  }

  previewUrl: string | ArrayBuffer | null = null;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl = reader.result;
      };
      reader.readAsDataURL(file);
    } else {
      // alert("Only image files are allowed.");
      this.snackBar.open('Only image files are allowed.', 'Close', { duration: 3000 });
    }
  }

  removeImage(): void {
    this.previewUrl = null;
  }


  // saveExteriorCarParts(): void {
  //   const formData = this.assemblyForm.get('assemblies')!.value;

  //   console.log("saveExteriorCarParts data ", formData);

  //   const json = formData.map((item: any) => ({
  //     hsn: item.hsnCode,
  //     partName: item.assemblyName,
  //     type: item.partType,
  //     vehicleTypeId: this.selectedType.id,
  //     cost: item.estimated,
  //     gst: item.gst
  //   }));

  //   console.log('json -saveExteriorCarParts ', json);


  //   this.service.postService(this.apiConstant.Save_Exterior_Car_Parts, json).subscribe(
  //     (res: any) => {
  //       if (res.httpStatus === 'OK') {
  //         console.log('Data saved successfully! -- saveExteriorCarParts ');


  //       } else {
  //         console.log('Issues for API');
  //       }
  //     }
  //   );
  // }

  //   saveExteriorCarParts(): void {
  //   const formData = this.assemblyForm.get('assemblies')!.value;

  //   console.log("saveExteriorCarParts data ", formData);

  //   const json = formData.map((item: any) => ({
  //     hsn: item.hsnCode,
  //     partName: item.assemblyName,
  //     type: item.partType,
  //     vehicleTypeId: this.selectedType.id,
  //     cost: item.estimated,
  //     gst: item.gst
  //   }));

  //   console.log('json -saveExteriorCarParts ', json);

  //   this.service.postService(this.apiConstant.Save_Exterior_Car_Parts, json).subscribe(
  //     (res: any) => {
  //       if (res.httpStatus === 'OK') {
  //         console.log('Data saved successfully! -- saveExteriorCarParts ');

  //         // Check if metalCalculation form is dirty and valid, then save it

  //       } else {
  //         console.log('Issues for Save_Exterior_Car_Parts API');
  //       }
  //     },
  //     (error: any) => {
  //       console.error('Error saving exterior car parts: ', error);
  //     }
  //   );
  // }
  subTotal: number = 0;
  gstPortion: number = 0;
  total: number = 0;

  calculateTotals() {
    this.subTotal = 0;
    this.gstPortion = 0;
    this.total = 0;

    this.assemblies.controls.forEach((ctrl: AbstractControl) => {
      const group = ctrl as FormGroup;

      const estimated = Number(group.get('estimated')?.value) || 0;

      // Get GST value from form, like "18%" or "28%"
      const gstString = group.get('gst')?.value || '0%';
      const gstRate = parseFloat(gstString.replace('%', '')) / 100;

      this.subTotal += estimated;
      this.gstPortion += estimated * gstRate;
    });

    this.originalGstPortion = this.gstPortion;
    this.total = this.subTotal + this.originalGstPortion;

    if (this.toggle === 'Yes') {
      this.onTaxToggle(true);
    }
    else {
      this.onTaxToggle(false);
      this.taxPaidStatus = 'No'
    }
  }

  // isTaxPaid: boolean =true; // checkbox starts checked
  originalGstPortion: number = this.gstPortion;


  taxPaidStatus: string = "Yes"; // default
  onTaxToggle(isChecked: boolean) {
    console.log("ddddddddd", isChecked)
    if (isChecked) {
      this.gstPortion = 0;
      this.total = this.subTotal + this.gstPortion;
      this.taxPaidStatus = "Yes";
      console.log("toggle tax if yes :", this.taxPaidStatus)


      console.log("yesss", this.gstPortion, "   ", this.total)
    } else {
      this.gstPortion = this.originalGstPortion;
      this.total = this.subTotal + this.originalGstPortion;
      this.taxPaidStatus = "No";
      console.log("toggle tax if no :", this.taxPaidStatus)

      console.log("noooo", this.gstPortion, "   ", this.total)

    }
    this.metalCalculation.patchValue({
      taxPaidToggle: this.taxPaidStatus
    });

    console.log('Toggled: ', isChecked, 'GST:', this.gstPortion);
  }


  get allowedTotal() {
    return this.assemblies.controls.reduce((sum, ctrl) => sum + (+ctrl.get('allowed')?.value || 0), 0);
  }

  get withTaxTotal() {
    return this.assemblies.controls.reduce((sum, ctrl) => sum + (+ctrl.get('withTaxwithTax')?.value || 0), 0);
  }

  get depreciatedTotal() {
    return this.assemblies.controls.reduce((sum, ctrl) => sum + (+ctrl.get('depreciated')?.value || 0), 0);
  }

  get assessedTotal() {
    return this.assemblies.controls.reduce((sum, ctrl) => sum + (+ctrl.get('assessed')?.value || 0), 0);
  }

syncIlaPartsToAssessment(selectedParts: any[]): void {

  if (!this.partsLabourComponent) {
    this.ilaApproval?.say(
      'Parts & Labour component is not available.',
      true
    );
    return;
  }

  const result =
    this.partsLabourComponent.syncSelectedIlaParts(selectedParts);

  this.isPartsLabourSaved = false;

  this.ilaApproval?.say(
    `Sync completed! ${result.partsUpdated} parts updated in Parts Assessment and ${result.labourUpdated} rows updated in Labour Assessment. ${result.skipped} parts could not be matched. Please save the tables.`,
    result.partsUpdated === 0
  );
}

  //   getPartList(event: any): void {
  //   const value = event.target.value;
  //   console.log(value, 'Part value');
  //   const request = `${value}&vehicleTypeId=${this.selectedType.id}`;

  //   if (value && value.length >= 1) {
  //     this.service.getService(this.apiConstant.Exterior_Car_Parts, request).subscribe(
  //       (res: any) => {
  //         if (res?.data) {
  //           this.filteredOptions = res.data;

  //           // Optional: Auto-set fields if exact match exists (user typed fully)
  //           const selectedPart = res.data.find((item: any) => item.part_name === value);
  //           if (selectedPart) {
  //             const assemblyControl = this.assemblies.controls.find(control => control.get('assemblyName')?.value === value);
  //             const labourListControl = this.labourList.controls.find(control => control.get('labourPartsName')?.value === value);

  //             if (assemblyControl) {
  //               assemblyControl.patchValue({
  //                 hsnCode: selectedPart.hsn || '',
  //                 gst: selectedPart.gst || '28%',
  //                 partType: selectedPart.type || 'P',
  //                 estimated: selectedPart.cost || ''
  //               });
  //             }
  //             if (labourListControl) {
  //               labourListControl.patchValue({
  //                 labourhsnCode: selectedPart.hsn || '',
  //                 loaborEstimated: selectedPart.cost || ''
  //               });
  //             }
  //           }
  //         } else {
  //           this.filteredOptions = [];
  //         }
  //       },
  //       (error) => console.error('Error fetching parts:', error)
  //     );
  //   } else {
  //     this.filteredOptions = [];
  //   }
  // }

  onPartSelected(event: any, index: number): void {
    const selectedPart = event.option.value;

    const assemblyArray = this.assemblyForm.get('assemblies') as FormArray;
    const assemblyGroup = assemblyArray.at(index) as FormGroup;
    assemblyGroup.get('assemblyName')?.setValue(selectedPart.part_name);
    assemblyGroup.get('hsnCode')?.setValue(selectedPart.hsn || '');
    // assemblyGroup.patchValue({
    //   assemblyName: selectedPart.part_name,
    //   hsnCode: selectedPart.hsn || '',
    // }, { emitEvent: false });
  }

  onLaburPartSelected(event: any, index: number): void {
    const selectedPart = event.option.value;
    const labourArray = this.labourForm.get('labourList') as FormArray;
    const labourGroup = labourArray.at(index) as FormGroup;
    labourGroup.get('labourPartsName')?.setValue(selectedPart.part_name);
    labourGroup.get('labourhsnCode')?.setValue(selectedPart.hsn || '');
  }



  setupSyncForRow(index: number) {
    const assemblyArray = this.assemblyForm.get('assemblies') as FormArray;
    const labourArray = this.labourForm.get('labourList') as FormArray;

    const assemblyGroup = assemblyArray.at(index) as FormGroup;
    const labourGroup = labourArray.at(index) as FormGroup;
    console.log(index, 'index');
    console.log(this.assemblyForm.get('assemblies')?.value, 'assemblyGroupList');
    console.log(this.labourForm.get('labourList')?.value, 'labourGroupList');

    // Sync individual fields
    assemblyGroup.get('hsnCode')?.valueChanges.subscribe(value => {
      labourGroup.get('labourhsnCode')?.setValue(value);
    });

    // assemblyGroup.get('estimated')?.valueChanges.subscribe(value => {
    //   labourGroup.get('loaborEstimated')?.setValue(value, { emitEvent: false });
    // });

    assemblyGroup.get('assemblyName')?.valueChanges.subscribe(value => {
      labourGroup.get('labourPartsName')?.setValue(value);
    });

    // assemblyGroup.get('allowed')?.valueChanges.subscribe(value => {
    //   labourGroup.get('allowed')?.setValue(value, { emitEvent: false });
    //   if (value > 0) {
    //     labourGroup.get('remark')?.setValue("Allowed", { emitEvent: false });
    //   }

    // });
    // assemblyGroup.get('remarks')?.valueChanges.subscribe(value => {
    //   labourGroup.get('remark')?.setValue(value, { emitEvent: false });
    // });

  }






  //   calculatePartTypeSummary(): void {
  //   // Reset totals
  //   this.partTypeSummary = {
  //     M: { allowed: 0, gst: 0, dep: 0 },
  //     P: { allowed: 0, gst: 0, dep: 0 },
  //     G: { allowed: 0, gst: 0, dep: 0 },
  //     S: { allowed: 0, gst: 0, dep: 0 },
  //     O: { allowed: 0, gst: 0, dep: 0 }
  //   };
  //   this.gstSummary = {
  //     '28': { allowed: 0, gst: 0, dep: 0 },
  //     '18': { allowed: 0, gst: 0, dep: 0 },
  //     'other': { allowed: 0, gst: 0, dep: 0 }
  //   };
  //   this.totalGstSummary = { allowed: 0, gst: 0, dep: 0, withTax: 0 }; // reset

  //   // Loop through assemblies
  //   this.assemblies.controls.forEach((control: AbstractControl) => {
  //     const group = control as FormGroup;

  //     const partType = group.get('partType')?.value;
  //     const allowed = parseFloat(group.get('allowed')?.value) || 0;
  //     const withTax = parseFloat(group.get('withTaxwithTax')?.value) || 0;
  //     const gstStr = group.get('gst')?.value || '0%';
  //     const depreciationPercent = parseFloat(group.get('depreciation')?.value) || 0;

  //     const gstRate = parseFloat(gstStr.replace('%', '')) || 0;
  //     const gstAmount = (allowed * gstRate) / 100;
  //     const depAmount = (withTax * depreciationPercent) / 100;

  //     // Part type summary
  //     if (this.partTypeSummary[partType]) {
  //       this.partTypeSummary[partType].allowed += allowed;
  //       this.partTypeSummary[partType].gst += gstAmount;
  //       this.partTypeSummary[partType].dep += depAmount;
  //     }

  //     // GST-wise summary
  //     let gstKey = 'other';
  //     if (gstRate === 28) gstKey = '28';
  //     else if (gstRate === 18) gstKey = '18';

  //     this.gstSummary[gstKey].allowed += allowed;
  //     this.gstSummary[gstKey].gst += gstAmount;
  //     this.gstSummary[gstKey].dep += depAmount;

  //     // Accumulate totals
  //     this.totalGstSummary.allowed += allowed;
  //     this.totalGstSummary.gst += gstAmount;
  //     this.totalGstSummary.dep += depAmount;
  //   });

  //   // ✅ PATCH FORM VALUES AFTER CALCULATION
  //   this.l.patchValue({
  //     metalAllowed: this.partTypeSummary['M'].allowed,
  //     metalGST: this.partTypeSummary['M'].gst,
  //     metalDep: this.partTypeSummary['M'].dep,
  //     plasticAllowed: this.partTypeSummary['P'].allowed,
  //     plasticGST: this.partTypeSummary['P'].gst,
  //     plasticDep: this.partTypeSummary['P'].dep,
  //     glassAllowed: this.partTypeSummary['G'].allowed,
  //     glassGST: this.partTypeSummary['G'].gst,
  //     glassDep: this.partTypeSummary['G'].dep,
  //     iiHandAllowed: this.partTypeSummary['S'].allowed,
  //     iiHandGST: this.partTypeSummary['S'].gst,
  //     iiHandDep: this.partTypeSummary['S'].dep,
  //     othersAllowed: this.partTypeSummary['O'].allowed,
  //     othersGST: this.partTypeSummary['O'].gst,
  //     othersDep: this.partTypeSummary['O'].dep,
  //     companyGenId:this.companyGenId,
  //     insurenceGenId: this.insurenceGenId,

  //   });
  // }
  calculatePartTypeSummary(): void {
    // 1. Reset totals
    this.partTypeSummary = {
      M: { allowed: 0, gst: 0, dep: 0 },
      P: { allowed: 0, gst: 0, dep: 0 },
      G: { allowed: 0, gst: 0, dep: 0 },
      S: { allowed: 0, gst: 0, dep: 0 },
      O: { allowed: 0, gst: 0, dep: 0 },
    };

    this.gstSummary = {
      '28': { allowed: 0, gst: 0, dep: 0 },
      '18': { allowed: 0, gst: 0, dep: 0 },
      'other': { allowed: 0, gst: 0, dep: 0 },
    };
    this.totalGstSummary = { allowed: 0, gst: 0, dep: 0, withTax: 0 };

    // 2. Loop through assemblies
    this.assemblies.controls.forEach((control: AbstractControl) => {
      const group = control as FormGroup;

      // --- FIX: Normalize Part Type ---
      let rawType = group.get('partType')?.value;
      let typeKey = 'O'; // Default to Others

      if (rawType) {
        rawType = rawType.toString().toUpperCase().trim();
        if (rawType === 'M' || rawType === 'METAL') typeKey = 'M';
        else if (rawType === 'P' || rawType === 'PLASTIC') typeKey = 'P';
        else if (rawType === 'G' || rawType === 'GLASS') typeKey = 'G';
        else if (rawType === 'S' || rawType === 'SALVAGE' || rawType.includes('HAND')) typeKey = 'S';
      }

      const allowed = parseFloat(group.get('allowed')?.value) || 0;
      const withTax = parseFloat(group.get('withTaxwithTax')?.value) || 0;
      const gstStr = group.get('gst')?.value || '0%';
      const depreciationPercent = parseFloat(group.get('depreciation')?.value) || 0;

      const gstRate = parseFloat(gstStr.replace('%', '')) || 0;
      const gstAmount = (allowed * gstRate) / 100;
      const depAmount = (withTax * depreciationPercent) / 100;

      // 3. Perform Summation using the fixed key
      if (this.partTypeSummary[typeKey]) {
        this.partTypeSummary[typeKey].allowed += allowed;
        this.partTypeSummary[typeKey].gst += gstAmount;
        this.partTypeSummary[typeKey].dep += depAmount;
      }

      // GST-wise summary
      let gstKey = 'other';
      if (gstRate === 28) gstKey = '28';
      else if (gstRate === 18) gstKey = '18';

      this.gstSummary[gstKey].allowed += allowed;
      this.gstSummary[gstKey].gst += gstAmount;
      this.gstSummary[gstKey].dep += depAmount;

      // Totals
      this.totalGstSummary.allowed += allowed;
      this.totalGstSummary.gst += gstAmount;
      this.totalGstSummary.dep += depAmount;
    });

    // 4. Patch Form with corrected totals
    this.metalCalculation.patchValue({
      metalAllowed: this.partTypeSummary['M'].allowed.toFixed(2),
      metalGST: this.partTypeSummary['M'].gst.toFixed(2),
      metalDep: this.partTypeSummary['M'].dep.toFixed(2),

      plasticAllowed: this.partTypeSummary['P'].allowed.toFixed(2),
      plasticGST: this.partTypeSummary['P'].gst.toFixed(2),
      plasticDep: this.partTypeSummary['P'].dep.toFixed(2),

      glassAllowed: this.partTypeSummary['G'].allowed.toFixed(2),
      glassGST: this.partTypeSummary['G'].gst.toFixed(2),
      glassDep: this.partTypeSummary['G'].dep.toFixed(2),

      iiHandAllowed: this.partTypeSummary['S'].allowed.toFixed(2),
      iiHandGST: this.partTypeSummary['S'].gst.toFixed(2),
      iiHandDep: this.partTypeSummary['S'].dep.toFixed(2),

      othersAllowed: this.partTypeSummary['O'].allowed.toFixed(2),
      othersGST: this.partTypeSummary['O'].gst.toFixed(2),
      othersDep: this.partTypeSummary['O'].dep.toFixed(2),

      companyGenId: this.companyGenId,
      insurenceGenId: this.insurenceGenId,
    });

    //kishore start
    const newGrossLoss = (this.totalGstSummary.allowed + this.totalGstSummary.gst - this.totalGstSummary.dep) +
      this.labourSummary.netLabour + this.towingAmount;

    this.finalconclusionForm.patchValue({ grossLossAmount: newGrossLoss.toFixed(2) }, { emitEvent: false });
    this.calculateSalvageCharges();
    this.calculateAverageClause();
    this.updateNetLossOnly();
    console.log("FINAL Metal Calculation Form:", this.metalCalculation.value);
    //kishore end

  }
  // onContentInput(event: Event) {
  //   const content = (event.target as HTMLElement).innerHTML;
  //   this.finalconclusionForm.get('finalRemark')?.setValue(content);
  // }
  // onContentInputFinalObservations(event: Event): void {
  //   const content = (event.target as HTMLElement).innerHTML;
  //   this.finalconclusionForm.get('finalObservations')?.setValue(content);
  // }
  //  onContentInputFinalObservationsandFinding(event: Event): void {
  //   const content = (event.target as HTMLElement).innerHTML;
  //   this.finalconclusionForm.get('finalObservationsandFinding')?.setValue(content);
  // }
  // onContentInputFinalNotes(event: Event): void {
  //   const content = (event.target as HTMLElement).innerHTML;
  //   this.finalconclusionForm.get('finalNotes')?.setValue(content);
  // }

  onContentInputs(event: Event) {
    const content = (event.target as HTMLElement).innerHTML;
    this.conclusionForm.get('remark')?.setValue(content);
  }

  onEditorInput(event: Event) {
    this.inputSubject.next(event);
  }


  toggleToolbar() {
    this.showToolbar = !this.showToolbar;
  }
  showToolbars: boolean = false;
  private history: Map<HTMLElement, { content: string; range?: Range }[]> = new Map();
  private redoHistory: Map<HTMLElement, { content: string; range?: Range }[]> = new Map();
  private isFormatting = false;
  toggleToolbars(): void {
    this.showToolbar = !this.showToolbar;
  }

  // Initialize history for an editor
  private initHistory(editor: HTMLElement): void {
    if (!this.history.has(editor)) {
      this.history.set(editor, []);
      this.redoHistory.set(editor, []);
    }
  }

  // Format method for handling toolbar commands
  format(command: string, value?: string): void {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      console.warn('No selection found');
      return;
    }

    const range = selection.getRangeAt(0);
    const editor = range.commonAncestorContainer.parentElement?.closest('.text-editor') as HTMLElement | null;
    if (!editor) {
      console.warn('No text-editor found');
      return;
    }

    this.initHistory(editor);
    this.saveState(editor, range);
    editor.focus();

    try {
      let success = false;
      switch (command) {
        case 'bold':
        case 'italic':
        case 'underline':
        case 'justifyLeft':
        case 'justifyRight':
        case 'justifyCenter':
          success = document.execCommand(command, false, undefined);
          break;
        case 'fontSize':
          if (value) {
            success = document.execCommand('fontSize', false, value);
          }
          break;
        case 'foreColor':
          if (value) {
            success = document.execCommand('foreColor', false, value);
          }
          break;
        case 'insertUnorderedList':
          this.toggleBulletList(editor, selection, range);
          success = true;
          break;
        case 'undo':
          this.performUndo(editor);
          success = true;
          break;
        case 'redo':
          this.performRedo(editor);
          success = true;
          break;
        default:
          console.warn(`Unsupported command: ${command}`);
          return;
      }

      if (!success && command !== 'undo' && command !== 'redo') {
        console.warn(`Command ${command} failed`);
      }

      this.updateFormControl(editor);
    } catch (error) {
      console.error(`Error executing command ${command}:`, error);
    }
  }

  // Save the current editor state and selection
  private saveState(editor: HTMLElement, range: Range): void {
    if (this.isFormatting) return;
    const history = this.history.get(editor) || [];
    history.push({
      content: editor.innerHTML,
      range: range.cloneRange()
    });
    this.history.set(editor, history.slice(-50)); // Limit to 50 states
    this.redoHistory.set(editor, []); // Clear redo stack
  }

  // Perform undo operation
  private performUndo(editor: HTMLElement): void {
    const history = this.history.get(editor) || [];
    if (history.length === 0) {
      console.warn('Nothing to undo');
      return;
    }

    this.isFormatting = true;
    const redoHistory = this.redoHistory.get(editor) || [];
    redoHistory.push({
      content: editor.innerHTML,
      range: window.getSelection()?.getRangeAt(0)?.cloneRange()
    });
    this.redoHistory.set(editor, redoHistory);

    const state = history.pop();
    if (state) {
      editor.innerHTML = state.content;
      if (state.range) {
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(state.range);
      }
      this.updateFormControl(editor);
    }
    this.history.set(editor, history);
    this.isFormatting = false;
  }

  // Perform redo operation
  private performRedo(editor: HTMLElement): void {
    const redoHistory = this.redoHistory.get(editor) || [];
    if (redoHistory.length === 0) {
      console.warn('Nothing to redo');
      return;
    }

    this.isFormatting = true;
    const history = this.history.get(editor) || [];
    history.push({
      content: editor.innerHTML,
      range: window.getSelection()?.getRangeAt(0)?.cloneRange()
    });
    this.history.set(editor, history);

    const state = redoHistory.pop();
    if (state) {
      editor.innerHTML = state.content;
      if (state.range) {
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(state.range);
      }
      this.updateFormControl(editor);
    }
    this.redoHistory.set(editor, redoHistory);
    this.isFormatting = false;
  }

  // Toggle bullet list using DOM manipulation
  private toggleBulletList(editor: HTMLElement, selection: Selection, range: Range): void {
    const selectedNode = range.commonAncestorContainer;
    const list = selectedNode.parentElement?.closest('ul') as HTMLUListElement | null;

    if (list) {
      // Unwrap list items
      const fragment = document.createDocumentFragment();
      const items = list.querySelectorAll('li') as NodeListOf<HTMLLIElement>;
      items.forEach((li) => {
        const text = document.createTextNode(li.textContent || '');
        fragment.appendChild(text);
        fragment.appendChild(document.createElement('br'));
      });
      list.replaceWith(fragment);

      // Set cursor after the unwrapped content
      selection.removeAllRanges();
      const newRange = document.createRange();
      newRange.setStartAfter(fragment.lastChild || editor.lastChild!);
      newRange.collapse(true);
      selection.addRange(newRange);
    } else {
      // Create a new unordered list
      const ul = document.createElement('ul') as HTMLUListElement;
      const li = document.createElement('li') as HTMLLIElement;
      if (range.toString().length > 0) {
        li.appendChild(range.extractContents());
      } else {
        li.textContent = '\u200B'; // Zero-width space for empty list item
      }
      ul.appendChild(li);
      range.insertNode(ul);

      // Set cursor inside the new list item
      selection.removeAllRanges();
      const newRange = document.createRange();
      newRange.setStart(li, li.childNodes.length);
      newRange.collapse(true);
      selection.addRange(newRange);
    }
  }

  // Update form controls based on editor content
  updateFormControl(editor: HTMLElement): void {
    if (this.isFormatting) return;
    const content = editor.innerHTML;
    if (editor.classList.contains('observations-and-finding')) {
      this.sanitizedFinalObservationsAndFinding = this.sanitizer.bypassSecurityTrustHtml(content);
    } else if (editor.classList.contains('final-observations')) {
      this.sanitizedFinalObservations = this.sanitizer.bypassSecurityTrustHtml(content);
    } else if (editor.classList.contains('final-notes')) {
      this.finalconclusionForm.get('finalNotes')?.setValue(content);
    } else if (editor.classList.contains('final-remark')) {
      this.finalconclusionForm.get('finalRemark')?.setValue(content);
    }


  }

  isLicenceTypeString(): boolean {
    const val = this.driverParticularsForm.get('licenceType')?.value;
    return typeof val === 'string' && val.trim() !== '';
  }

  get allLicenceOptions(): string[] {
    if (!this.driverParticularsForm) {
      return this.licenceTypeOptions;
    }
    const selected = this.driverParticularsForm.get('licenceType')?.value || [];
    const selectedArr = Array.isArray(selected) ? selected : [selected];
    const combined = [...new Set([...this.licenceTypeOptions, ...selectedArr])];
    return combined;
  }

  get filteredLicenceTypes(): string[] {
    const query = this.licenceSearchQuery.toLowerCase().trim();
    if (!query) {
      return this.allLicenceOptions;
    }
    return this.allLicenceOptions.filter(type =>
      type.toLowerCase().includes(query)
    );
  }

  hasExactMatch(): boolean {
    if (!this.licenceSearchQuery) return true;
    const query = this.licenceSearchQuery.toLowerCase().trim();
    return this.allLicenceOptions.some(type => type.toLowerCase().trim() === query);
  }

  addCustomLicence(value: string) {
    if (!value) return;
    const cleanValue = value.trim();
    if (!cleanValue) return;

    const currentSelected = this.driverParticularsForm.get('licenceType')?.value || [];
    const selectedArr = Array.isArray(currentSelected) ? [...currentSelected] : [currentSelected];

    if (!selectedArr.includes(cleanValue)) {
      selectedArr.push(cleanValue);
      this.driverParticularsForm.get('licenceType')?.setValue(selectedArr);
    }
    this.licenceSearchQuery = '';
  }

  focusLicenceInput() {
    setTimeout(() => {
      if (this.licenceInput) {
        this.licenceInput.nativeElement.focus();
      }
    }, 100);
  }

  convertStringToArray(event: Event): void {
    const input = (event.target as HTMLInputElement).value;
    // Split the string by commas, trim whitespace, and filter out empty entries
    const licenceArray = input
      .split(',')
      .map(item => item.trim())
      .filter(item => item !== '');
    // Update the form control with the array
    this.driverParticularsForm.get('licenceType')?.setValue(licenceArray);
  }

  onSelectChange() {
    const selected = this.licenceTypeArrayControl.value;
    this.driverParticularsForm.get('licenceType')?.setValue(selected);
  }

  // Input handlers (update as needed based on your form setup)
  onContentInputFinalObservationsandFinding(event: Event) {
    const target = event.target as HTMLElement;
    const content = target.innerHTML;

    // Just update the form control
    this.finalconclusionForm.get('finalObservationsandFinding')?.setValue(content);

    // ❌ Don't update sanitizedFinalObservationsAndFinding here
  }


  onContentInputFinalObservations(event: Event) {
    const target = event.target as HTMLElement;
    const content = target.innerHTML;

    // Update form control
    this.finalconclusionForm.get('finalObservations')?.setValue(content);

    // 🚫 Don't set sanitizedFinalObservations again here
    // Because it causes Angular to overwrite the content and reset cursor
  }

  onContentInputFinalNotes(event: Event) {
    const target = event.target as HTMLElement;
    const content = target.innerHTML;

    // Update only the form control
    this.finalconclusionForm.get('finalNotes')?.setValue(content);

    // ❌ Do NOT reassign this.sanitizedFinalNotes here
  }

  onContentInput(event: Event): void {
    const target = event.target as HTMLElement;
    const content = target.innerHTML;

    // Update only the form control
    this.finalconclusionForm.get('finalRemark')?.setValue(content);

  }


  get labourSummary() {
    let totalAllowed = 0;
    let totalGst = 0;
    let towingAllowed = 0;
    let towingGst = 0;

    let replaceAllowed = 0;
    let repairAllowed = 0;
    let paintAllowed = 0;

    let replaceGst = 0;
    let repairGst = 0;
    let paintGst = 0;

    this.labourList.controls.forEach(control => {
      const allowed = +control.get('allowed')?.value || 0;
      const gst = +control.get('labGst')?.value || 0;

      const replace = +control.get('replace')?.value || 0;
      const repair = +control.get('repair')?.value || 0;
      const paint = +control.get('allowed')?.value || 0;
      const loaborEstimated = +control.get('loaborEstimated')?.value || 0; // This is towingAllowed

      // Individual GST amounts
      const replaceGstAmount = replace * (gst / 100);
      const repairGstAmount = repair * (gst / 100);
      const paintGstAmount = paint * (gst / 100);
      const towingGstAmount = 0;

      // Sum everything
      totalAllowed += allowed;
      totalGst += paintGstAmount;

      replaceAllowed += replace;
      repairAllowed += repair;
      paintAllowed += paint;
      // towingAllowed += loaborEstimated;

      replaceGst += replaceGstAmount;
      repairGst += repairGstAmount;
      paintGst += paintGstAmount;
      towingGst += towingGstAmount;
    });

    const paint25Part = totalAllowed * 0.25;
    const paint75Labour = totalAllowed * 0.75;

    const subtotal = totalAllowed + totalGst;
    const depreciationAmount = subtotal * 0.5;
    // const netLabour = subtotal - depreciationAmount;
    const netLabour = replaceAllowed + replaceGst + repairGst + repairAllowed + (totalAllowed * 0.75) + (totalGst * 0.75)

    // const netLabour: number = (
    //   replaceAllowed +
    //   repairAllowed +
    //   this.labourSummary.paint75Labour +
    //   (this.labourSummary.totalGst * 0.75)
    // );

    return {
      totalAllowed,
      totalGst,
      towingAllowed,
      towingGst,
      replaceAllowed,
      repairAllowed,
      paintAllowed,
      replaceGst,
      repairGst,
      paintGst,
      subtotal,
      depreciationAmount,
      netLabour,
      paint25Part,
      paint75Labour
    };
  }



  get labourTotals() {
    let totalEstimated = 0;
    let totalReplace = 0;
    let totalRepair = 0;
    let totalPaintEstimate = 0;
    let totalAllowed = 0;

    this.labourList.controls.forEach(control => {
      totalEstimated += +control.get('loaborEstimated')?.value || 0;
      totalReplace += +control.get('replace')?.value || 0;
      totalRepair += +control.get('repair')?.value || 0;
      totalPaintEstimate += +control.get('paintEstimate')?.value || 0;
      totalAllowed += +control.get('allowed')?.value || 0;
    });

    return {
      totalEstimated,
      totalReplace,
      totalRepair,
      totalPaintEstimate,
      totalAllowed
    };
  }


  get labourTotalsWithGst() {
    let totalEstimated = 0, gstEstimated = 0;
    let totalReplace = 0, gstReplace = 0;
    let totalRepair = 0, gstRepair = 0;
    let totalPaint = 0, gstPaint = 0;
    let totalAllowed = 0, gstAllowed = 0;

    this.labourList.controls.forEach(control => {
      const gstPercent = +control.get('labGst')?.value || 0;

      const estimated = +control.get('loaborEstimated')?.value || 0;
      const replace = +control.get('replace')?.value || 0;
      const repair = +control.get('repair')?.value || 0;
      const paint = +control.get('paintEstimate')?.value || 0;
      const allowed = +control.get('allowed')?.value || 0;

      totalEstimated += estimated;
      gstEstimated += estimated * gstPercent / 100;

      totalReplace += replace;
      gstReplace += replace * gstPercent / 100;

      totalRepair += repair;
      gstRepair += repair * gstPercent / 100;

      totalPaint += paint;
      gstPaint += paint * gstPercent / 100;

      totalAllowed += allowed;
      gstAllowed += allowed * gstPercent / 100;
    });

    return {
      totalEstimated, gstEstimated,
      totalReplace, gstReplace,
      totalRepair, gstRepair,
      totalPaint, gstPaint,
      totalAllowed, gstAllowed
    };
  }
  onTowingEstimateChange(value: string) {
    this.towingEstimate = Number(value) || 0;
  }
  onTowingAmountChange(value: string) {
    this.towingAmount = Number(value) || 0;
  }

  // Apply formatting commands (Bold, Italic, Underline)
  applyFormat(command: string): void {
    document.execCommand(command, false, ""); // Use "" instead of null
  }

  // Apply alignment (left, center, right)
  applyAlignment(alignment: string): void {
    document.execCommand('justify' + alignment.charAt(0).toUpperCase() + alignment.slice(1), false, ""); // Use "" instead of null
  }
  // Apply font size
  applyFontSize(event: any): void {
    document.execCommand('fontSize', false, event.target.value);
  }

  // Change font color
  changeFontColor(): void {
    const color = prompt('Enter a color code (e.g., #ff0000):', '#000000');
    if (color) {
      document.execCommand('foreColor', false, color);
    }
  }

  // Undo the last action
  applyUndo(): void {
    document.execCommand('undo');
  }
  //kishore start
  updateCombinedSerialNumbers(): void {
    this.assemblies.controls.forEach((control, index) => {
      control.get('orderSr')?.setValue(index + 1, { emitEvent: false });
    });
    this.labourList.controls.forEach((control, index) => {
      control.get('orderSr')?.setValue(index + 1, { emitEvent: false });
    });
  }
  //kishore end
  // Redo the last undone action
  applyRedo(): void {
    document.execCommand('redo');
  }

  // Handle input and update content when the user types
  onInput(editor: HTMLElement): void {
    const content = editor.innerHTML;
    console.log('Editor Content:', content);
  }
  fileData: any;
  fileName: any = 'File name will come here';
  public downloadAsPDF() {
    console.log('Generating PDF...');

    const pdfTable = this.pdfTable?.nativeElement;

    if (!pdfTable) {
      console.error('PDF table element not found');
      return;
    }

    // Add temporary class to increase font size
    pdfTable.classList.add('pdf-font-large');

    html2canvas(pdfTable, {
      scale: 3, // High resolution
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      windowWidth: pdfTable.scrollWidth,
      windowHeight: pdfTable.scrollHeight,
      scrollX: 0,
      scrollY: 0
    }).then((canvas) => {
      // Remove the temporary class after capture
      // pdfTable.classList.remove('pdf-font-large');ki

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * pageWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      // Add remaining pages
      while (heightLeft > 0) {
        pdf.addPage();
        position = heightLeft - imgHeight;
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      pdf.save('ReInspection_Report.pdf');

      const dataURL = pdf.output('datauristring').replace(/^data:application\/pdf;filename=generated\.pdf;base64,/, '');
      this.fileData = dataURL;
      console.log("fileeeeeeeee=>", this.fileData)

      const pdfBlob = base64ToBlob(this.fileData, 'application/pdf');

      console.log("Blob PDF =>", pdfBlob);
      const formDataForReq = new FormData();


      formDataForReq.append('file', pdfBlob);

      this.service.postService(this.apiConstant.alfresco_dms_insert, formDataForReq).subscribe((res: any) => {
        console.log("data =================> ", res);
        if (!res.docUUID) {
          return;
        }



        const docData = {
          // "docType": onlyFileName,        // Only the filename, clean
          // "logoName": onlyFileName,         // From API response
          "logoUUID": res.docUUID,         // From API response
          // "base64Data": inputValue.split(",")[1], // Just the Base64 part
        };

        console.log("Uploaded Document Data:", docData);
        console.log("logoUUID  : " + res.docUUID);


        console.log("logoUUID  : " + res.docUUID);
      });
      // console.log('PDF data URL saved', this.fileData);
    }).catch((error) => {
      pdfTable.classList.remove('pdf-font-large'); // Ensure cleanup even on error
      console.error('Error generating PDF:', error);
    });
  }
  blobFileList: { name: string; type: string; blob: Blob }[] = [];
  mediaItems: { name: string; type: string, url: string, uuid: string, uploadType: string }[] = [];

  imageDataURLs: string[] = [];
  videoDataURLs: string[] = [];
  pdfDataURLs: { name: string, byteStream: string, uuid: string }[] = [];

  inspectionDocuments: any[] = [
    { label: 'Driving License', type: 'DRIVING_LICENSE', file: null, fileName: '', uuid: '' },
    { label: 'Photographs', type: 'PHOTOGRAPHS', file: null, fileName: '', uuid: '' },
    { label: 'Re Inspection Report', type: 'RE_INSPECTION_REPORT', file: null, fileName: '', uuid: '' },
    { label: 'Invoice', type: 'INVOICE', file: null, fileName: '', uuid: '' },
    { label: 'Discharge Voucher', type: 'DISCHARGE_VOUCHER', file: null, fileName: '', uuid: '' },
    { label: 'Workshop Estimate', type: 'WORKSHOP_ESTIMATE', file: null, fileName: '', uuid: '' },
    { label: 'Other Document', type: 'OTHER_DOCUMENT', otherDocName: '', file: null, fileName: '', uuid: '' },
    { label: 'Policy', type: 'POLICY', file: null, fileName: '', uuid: '' },
  ];
  addOtherDocument() {
    this.inspectionDocuments.push({
      type: 'OTHER_DOCUMENT',
      label: 'Other Document',
      fileName: '',
      otherDocName: ''
    });
  }
  removeOtherDocument(index: number) {
    this.inspectionDocuments.splice(index, 1);
  }


  // Change -- Aman -- Start -- 06-09-2025
  // fetchMediaFiles(requestFor: string) {
  //   if (requestFor === 'images') {
  //     if (this.viewImages === true) {
  //       this.viewImages = false
  //       this.mediaItems = []; // clear previous data
  //     } else {
  //       this.viewImages = true
  //     }
  //     localStorage.setItem('imagesView', String(this.viewImages));

  //     // api for image

  //   } if (requestFor === 'documents') {
  //     if (this.viewDoc === true) {
  //       this.viewDoc = false
  //       this.pdfDataURLs = []; // clear previous data
  //     } else {
  //       this.viewDoc = true
  //     }
  //     localStorage.setItem('docView', String(this.viewDoc));

  //     // api for Doc

  //   }
  //   // this.viewDocImage = !this.viewDocImage;
  //   // localStorage.setItem('docView', String(this.viewDocImage));
  //   // if (!this.viewImages && !this.viewDoc) {
  //   //   window.location.reload();
  //   //   return;
  //   // }
  //   // if (this.viewImages && this.viewDoc) {
  //   //   window.location.reload();
  //   //   return;
  //   // }
  //   // Change -- Aman -- End -- 06-09-2025


  //   // const vehicleNumber = this.vehicleForm.get('asset')?.value || 'XXXXXXX';
  //   const request = `vehicleNumber=${this.asset}&insurenceGenId=${this.insurenceGenId}&companyGenId=${this.companyGenId}&requestFor=${requestFor}`;
  //   this.blobFileList = [];
  //   this.imageDataURLs = [];
  //   // Clear previous data

  //   this.service.getService(this.apiConstant.Mobile_Apk_Image_View, request).subscribe(
  //     (res: any) => {
  //       if (res && res.data && Array.isArray(res.data)) {
  //         this.mobileViewDetails = res.data;
  //         console.log(this.mobileViewDetails, 'Fetched Mobile View Documents');

  //         this.mediaItems = []; // clear previous data

  //         this.mobileViewDetails.forEach((doc: any) => {
  //           const request2 = { uuid: doc.docUuid };
  //           this.service.postService(this.apiConstant.alfresco_dms_get, request2).subscribe(
  //             (response: any) => {
  //               if (response && response.base64Data) {
  //                 const base64String = response.base64Data;
  //                 const mimeType = getMimeType(doc.docType);
  //                 const dataURL = `data:${mimeType};base64,${base64String}`;


  //                 if (mimeType.startsWith('image/')) {
  //                   this.mediaItems.push({ name: doc.docName, type: 'image', url: dataURL, uuid: doc.docUuid, uploadType: doc.uploadType });
  //                 } else if (mimeType.startsWith('video/')) {
  //                   this.mediaItems.push({ name: doc.docName, type: 'video', url: dataURL, uuid: doc.docUuid, uploadType: doc.uploadType });
  //                 } else if (mimeType === 'application/pdf') {
  //                   this.pdfDataURLs.push({ name: doc.docName, byteStream: base64String, uuid: doc.docUuid });
  //                 }
  //                 console.log("meiaitemlog", this.mediaItems)
  //                 const blob = base64ToBlob(base64String, mimeType);
  //                 const file = {
  //                   name: doc.docName,
  //                   type: mimeType,
  //                   blob: blob
  //                 };
  //                 this.blobFileList.push(file);
  //               }
  //             },
  //             (error) => {
  //               console.error(`Error fetching base64 for docUuid ${doc.docUuid}:`, error);
  //             }
  //           );
  //         });

  //       } else {
  //         console.warn('No data received from Mobile_Apk_Image_View API.');
  //       }
  //     },
  //     (error) => {
  //       console.error('Error fetching mobile view details:', error);
  //     }
  //   );
  // }


  //change fileSystem -- parikshit 19-09-2025--start

  //  fetchMediaFiles(requestFor: string) {
  //   if (requestFor === 'images') {
  //     if (this.viewImages === true) {
  //       this.viewImages = false
  //       this.mediaItems = []; // clear previous data
  //     } else {
  //       this.viewImages = true
  //     }
  //     localStorage.setItem('imagesView', String(this.viewImages));

  //     // api for image

  //   } if (requestFor === 'document') {
  //     if (this.viewDoc === true) {
  //       this.viewDoc = false
  //       this.pdfDataURLs = []; // clear previous data
  //     } else {
  //       this.viewDoc = true
  //     }
  //     localStorage.setItem('docView', String(this.viewDoc));

  //     // api for Doc

  //   }
  //   // this.viewDocImage = !this.viewDocImage;
  //   // localStorage.setItem('docView', String(this.viewDocImage));
  //   // if (!this.viewImages && !this.viewDoc) {
  //   //   window.location.reload();
  //   //   return;
  //   // }
  //   // if (this.viewImages && this.viewDoc) {
  //   //   window.location.reload();
  //   //   return;
  //   // }
  //   // Change -- Aman -- End -- 06-09-2025


  //   // const vehicleNumber = this.vehicleForm.get('asset')?.value || 'XXXXXXX';
  //   // const request = `vehicleNumber=${this.asset}&insurenceGenId=${this.insurenceGenId}&companyGenId=${this.companyGenId}&requestFor=${requestFor}`;
  //    const request = `${this.referenceNo}&type=${requestFor}`;
  //   this.blobFileList = [];
  //   this.imageDataURLs = [];
  //   // Clear previous data
  // this.service.getService(this.apiConstant.Get_File_System_Data, request).subscribe(
  //     (res: any) => {
  //       if (res && res.data && Array.isArray(res.data)) {
  //         this.mobileViewDetails = res.data;
  //         console.log(this.mobileViewDetails, 'Fetched Mobile View Documents');

  //         this.mediaItems = []; // clear previous data

  //         // this.mobileViewDetails.forEach((doc: any) => {
  //         //     if (doc.docType && doc.base64Data) {
  //         //         const base64String = doc.base64Data;
  //         //         const mimeType = getMimeType(doc.docType);
  //         //         const dataURL = `data:${mimeType};base64,${base64String}`;
  //         //          console.log(" doc : ", doc);

  //         //         if (mimeType.startsWith('image/')) {
  //         //           this.mediaItems.push({ name: doc.docName, type: 'image', url: dataURL, uuid: doc.docUuid, uploadType: doc.uploadType });
  //         //         } else if (mimeType.startsWith('video/')) {
  //         //           this.mediaItems.push({ name: doc.docName, type: 'video', url: dataURL, uuid: doc.docUuid, uploadType: doc.uploadType });
  //         //         } else if (mimeType === 'application/pdf') {
  //         //           this.pdfDataURLs.push({ name: doc.docName, byteStream: base64String, uuid: doc.docUuid });
  //         //         }
  //         //         console.log("meiaitemlog", this.mediaItems)
  //         //         const blob = base64ToBlob(base64String, mimeType);
  //         //         const file = {
  //         //           name: doc.docName,
  //         //           type: mimeType,
  //         //           blob: blob
  //         //         };
  //         //         this.blobFileList.push(file);
  //         //       }
  //         // });

  //       this.mobileViewDetails.forEach((doc: any) => {
  //       const blob = new Blob([new Uint8Array(doc.fileBytes)], { type: doc.fileType });
  //       const url = window.URL.createObjectURL(blob);

  // if (doc.fileType.startsWith('image/')) {
  //   this.mediaItems.push({ name: doc.docName, type: 'image', url: url, uuid: doc.docUuid, uploadType: doc.uploadType });
  // } else if (doc.fileType.startsWith('video/')) {
  //   this.mediaItems.push({ name: doc.docName, type: 'image', url: url, uuid: doc.docUuid, uploadType: doc.uploadType});
  // } else if (doc.fileType === 'application/pdf') {
  //    this.pdfDataURLs.push({ name: doc.docName, byteStream: doc.base64String, uuid: doc.docUuid });
  // }
  //     });

  //       }
  //    else {
  //         console.warn('No data received from Mobile_Apk_Image_View API.');
  //       }
  //     },
  //     (error) => {
  //       console.error('Error fetching mobile view details:', error);
  //     }
  //   );
  // }



  // fetchMediaFiles(requestFor: string, loadMore = false) {
  //   if (!loadMore) {
  //     this.page = 0;
  //     this.mediaItems = [];
  //     this.pdfDataURLs = [];
  //   }

  //   const request = `${this.referenceNo}&type=${requestFor}&page=${this.page}&size=${this.size}`;

  //   this.service.getService(this.apiConstant.Get_File_System_Data, request).subscribe(
  //     (res: any) => {
  //       if (res && res.data && Array.isArray(res.data) && res.data.length > 0) {
  //         this.hasMoreData = true;

  //         res.data.forEach((doc: any) => {
  //           const base64String = doc.base64Data;
  //           console.log("doc",doc);
  //           const mimeType = getMimeType(doc.docType);
  //           const dataURL = `data:${mimeType};base64,${base64String}`;

  //         if (doc.fileType.startsWith('image/')) {
  //           this.mediaItems.push({ name: doc.docName, type: 'image', url: dataURL, uuid: doc.docUuid, uploadType: doc.uploadType });
  //         } else if (doc.fileType.startsWith('video/')) {
  //           this.mediaItems.push({ name: doc.docName, type: 'image', url: dataURL, uuid: doc.docUuid, uploadType: doc.uploadType});
  //         } else if (doc.fileType === 'application/pdf') {
  //            this.pdfDataURLs.push({ name: doc.docName, byteStream: doc.base64String, uuid: doc.docUuid });
  //         }
  //         });

  //         this.page++; // increment page for next load
  //       } else {
  //         this.hasMoreData = false;
  //       }
  //     },
  //     (error) => {
  //       console.error('Error fetching data:', error);
  //     }
  //   );
  // }

  // fetchMediaFiles(requestFor: string, loadMore = false) {
  //   if (!loadMore) {
  //     this.page = 0;
  //     this.mediaItems = [];
  //     this.pdfDataURLs = [];
  //   }

  //   const request = `${this.referenceNo}&type=${requestFor}&page=${this.page}&size=${this.size}`;

  //   this.service.getService(this.apiConstant.Get_File_System_Data, request).subscribe(
  //     (res: any) => {
  //       if (res && res.data && Array.isArray(res.data) && res.data.length > 0) {
  //         this.hasMoreData = true;

  //         res.data.forEach((doc: any) => {
  //           const base64String = doc.base64Data;
  //           let mimeType = '';

  //           // If backend gives fileType, use it. Else, derive from docType
  //           if (doc.fileType) {
  //             mimeType = doc.fileType;
  //           } else {
  //             mimeType = getMimeType(doc.docType) || 'application/octet-stream';
  //           }

  //           const dataURL = `data:${mimeType};base64,${base64String}`;

  //           if (mimeType.startsWith('image/')) {
  //             this.mediaItems.push({
  //               name: doc.docName,
  //               type: 'image',
  //               url: dataURL,
  //               uuid: doc.docUuid,
  //               uploadType: doc.uploadType
  //             });
  //           } else if (mimeType.startsWith('video/')) {
  //             this.mediaItems.push({
  //               name: doc.docName,
  //               type: 'video',
  //               url: dataURL,
  //               uuid: doc.docUuid,
  //               uploadType: doc.uploadType
  //             });
  //           } else if (mimeType === 'application/pdf') {
  //             this.pdfDataURLs.push({
  //               name: doc.docName,
  //               byteStream: base64String,
  //               uuid: doc.docUuid
  //             });
  //           } else {
  //             console.warn('Unknown file type:', mimeType, 'for', doc.docName);
  //           }
  //         });

  //         this.page++; // increment page for next load
  //       } else {
  //         this.hasMoreData = false;
  //       }
  //     },
  //     (error) => {
  //       console.error('Error fetching data:', error);
  //     }
  //   );
  // }


  fetchMediaFiles(requestFor: string, loadMore = false) {
    if (requestFor === 'images') {
      if (!loadMore) {
        this.pageImages = 0;
        this.mediaItems = [];
      }

      const request = `${this.referenceNo}&type=${requestFor}&page=${this.pageImages}&size=${this.size}`;

      this.service.getService(this.apiConstant.Get_File_System_Data, request).subscribe(
        (res: any) => {

          console.log('API Full Response:', res); // ✅ full response
          console.log('API Data:', res?.data);    // ✅ only data array

          console.log('--- API RESPONSE START ---');
          console.log('Reference No:', this.referenceNo);
          console.log('Request Type:', requestFor);
          console.log('Page:', requestFor === 'images' ? this.pageImages : this.pageDocs);
          console.log('Response:', res);
          console.log('Data Length:', res?.data?.length);
          console.log('--- API RESPONSE END ---');
          if (res && res.data && Array.isArray(res.data) && res.data.length > 0) {

            res.data.forEach((doc: any) => {
              const base64String = doc.base64Data;
              let mimeType = '';

              // If backend gives fileType, use it. Else, derive from docType
              if (doc.fileType) {
                mimeType = doc.fileType;
              } else {
                mimeType = getMimeType(doc.docType) || 'application/octet-stream';
              }

              const dataURL = `data:${mimeType};base64,${base64String}`;

              if (mimeType.startsWith('image/')) {
                this.mediaItems.push({
                  name: doc.docName,
                  type: 'image',
                  url: dataURL,
                  uuid: doc.docUuid,
                  uploadType: doc.uploadType
                });
              } else if (mimeType.startsWith('video/')) {
                this.mediaItems.push({
                  name: doc.docName,
                  type: 'video',
                  url: dataURL,
                  uuid: doc.docUuid,
                  uploadType: doc.uploadType
                });
              } else if (mimeType === 'application/pdf') {
                this.pdfDataURLs.push({
                  name: doc.docName,
                  byteStream: base64String,
                  uuid: doc.docUuid
                });
              } else {
                console.warn('Unknown file type:', mimeType, 'for', doc.docName);
              }
            });

            this.pageImages++;
            this.hasMoreImages = true; // increment page for next load
          } else {
            this.hasMoreImages = false;
          }
        },
        (error) => {
          console.error('Error fetching data:', error);
        }
      );
    }
    if (requestFor === 'document') {
      if (!loadMore) {
        this.pageDocs = 0;
        this.pdfDataURLs = [];
      }

      const request = `${this.referenceNo}&type=${requestFor}&page=${this.pageDocs}&size=${this.size}`;

      this.service.getService(this.apiConstant.Get_File_System_Data, request).subscribe(
        (res: any) => {
          if (res && res.data && Array.isArray(res.data) && res.data.length > 0) {

            res.data.forEach((doc: any) => {
              const base64String = doc.base64Data;
              let mimeType = '';

              // If backend gives fileType, use it. Else, derive from docType
              if (doc.fileType) {
                mimeType = doc.fileType;
              } else {
                mimeType = getMimeType(doc.docType) || 'application/octet-stream';
              }

              const dataURL = `data:${mimeType};base64,${base64String}`;

              if (mimeType.startsWith('image/')) {
                this.mediaItems.push({
                  name: doc.docName,
                  type: 'image',
                  url: dataURL,
                  uuid: doc.docUuid,
                  uploadType: doc.uploadType
                });
              } else if (mimeType.startsWith('video/')) {
                this.mediaItems.push({
                  name: doc.docName,
                  type: 'video',
                  url: dataURL,
                  uuid: doc.docUuid,
                  uploadType: doc.uploadType
                });
              } else if (mimeType === 'application/pdf') {
                this.pdfDataURLs.push({
                  name: doc.docName,
                  byteStream: base64String,
                  uuid: doc.docUuid
                });
              } else {
                console.warn('Unknown file type:', mimeType, 'for', doc.docName);
              }
            });

            this.pageDocs++;
            this.hasMoreDocs = true; // increment page for next load
          } else {
            this.hasMoreDocs = false;
          }
        },
        (error) => {
          console.error('Error fetching data:', error);
        }
      );

    }
  }


  deleteMediaFile(doc: any) {

    if (!doc || !doc.uuid) {
      console.warn('Invalid document');
      return;
    }

    const body = new HttpParams()
      .set('uuid', doc.uuid) // ✅ this is docName now
      .set('referenceNo', this.referenceNo)
      .set('uploadType', doc.uploadType || 'document');

    this.http.post(
      this.apiConstant.deleteFileByReferenceNoAndUid,
      body.toString(),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    ).subscribe({
      next: () => {
        console.log('Deleted successfully');

        this.mediaItems = this.mediaItems.filter(item => item.uuid !== doc.uuid);
        this.pdfDataURLs = this.pdfDataURLs.filter(item => item.uuid !== doc.uuid);
      },
      error: (err) => {
        console.error('Delete failed', err);
      }
    });
  }

  //latest

  //change fileSystem -- parikshit 19-09-2025--end


  reloadPage() {
    // if (this.viewDoc === false) {
    window.location.reload();
    // return;
    // }
    // if (this.viewImages === false) {
    //   window.location.reload();
    return;
    // }
  }

  // async PreviewReport(reportType: String) {
  //   let docUuid = this.reportDocumnets.docUuid;
  //   if (!docUuid) {
  //     try {
  //       const generatedDocUuid = await this.generateReport(reportType);
  //       docUuid = generatedDocUuid;
  //       console.log(docUuid, 'Generated docUUID');
  //       if (!docUuid) {
  //         console.error('Failed to generate report, docUUID is empty.');
  //         return;
  //       }
  //     } catch (error) {
  //       console.error('Error generating report:', error);
  //       return;
  //     }
  //   }

  //   const request2 = { uuid: docUuid };
  //   this.service.postService(this.apiConstant.apache_dms_get, request2).subscribe(
  //     (response: any) => {
  //       if (response && response.base64Data) {
  //         const base64Data = response.base64Data;
  //         console.log(base64Data, 'base64Data');
  //         const mimeType = 'application/pdf'; // Assuming PDF for report
  //         const blob = base64ToBlob(base64Data, mimeType);

  //         const url = window.URL.createObjectURL(blob);
  //         window.open(url, '_blank'); // Open in new tab
  //       }
  //     },
  //     (error) => {
  //       console.error('Error fetching base64 data:', error);
  //     }
  //   );
  // }

  async PreviewReport(docUuid: String, docType: string = 'pdf') {
    // let docUuid = this.reportDocumnets.docUuid;
    if (!docUuid) {
      // try {
      //   const generatedDocUuid = await this.generateReport(reportType);
      //   docUuid = generatedDocUuid;
      //   console.log(docUuid, 'Generated docUUID');
      //   if (!docUuid) {
      //     console.error('Failed to generate report, docUUID is empty.');
      //     return;
      //   }
      // } catch (error) {
      //   console.error('Error generating report:', error);
      //   return;
      // }
      // alert("Please generate the report first.");
      this.snackBar.open(
        'Please generate the report first.',
        'Close',
        {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'bottom'
        }
      );
      return;
    }
    const request = `${docUuid}&referenceNo=${this.referenceNo}&uploadType=report`;
    this.service.getService(this.apiConstant.Get_File_System_Data_By_RefNo, request).subscribe(
      (response: any) => {
        if (response && response.data.base64Data) {
         
const base64Data = response.data.base64Data;
const selectedType = String(docType).toLowerCase();

if (selectedType === 'docx') {
  const mimeType =
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  const blob = base64ToBlob(base64Data, mimeType);

  // Download the generated Word report
  saveAs(blob, `Survey_Report_${this.referenceNo || 'Report'}.docx`);

  return;
}

// Existing PDF preview — unchanged
const blob = base64ToBlob(base64Data, 'application/pdf');
const url = window.URL.createObjectURL(blob);
window.open(url, '_blank');

        }
      },
      (error) => {
        console.error('Error fetching base64 data:', error);
      }
    );
  }

  asset: any;
  photoMoveBtn() {
    // localStorage.setItem('asset', this.intimationDetails.asset);
    this.router.navigate(['/Photo_Wizard']);
  }


  isModalOpen: boolean = false;
  currentImageIndex: number = 0;
  zoomLevel: number = 1;

  currentVideoIndex: number = -1;  // Add this

  isVideoModalOpen: boolean = false;

  posX = 0;  // current horizontal offset in px
  posY = 0;  // current vertical offset in px

  isDragging = false;
  dragStartX = 0;
  dragStartY = 0;
  dragLastX = 0;
  dragLastY = 0;

  minZoom = 0.5;
  maxZoom = 3;
  zoomStep = 0.25;


  openImage(index: number) {
    this.currentImageIndex = index;
    this.isModalOpen = true;
    this.resetZoomAndPosition();
  }
  openMedia(index: number) {
    const selectedItem = this.mediaItems[index];
    if (selectedItem.type === 'pdf') {
      this.openPdf(selectedItem.url);
    } else {
      this.modalContent = selectedItem;
      this.isModalOpen = true;
      this.resetZoomAndPosition();
    }
  }


  closeModal() {
    this.isModalOpen = false;
    this.resetZoomAndPosition();
  }
  resetVideoState() {
    // Reset video state if needed (like pause or reset playback)
    const videoElement = document.querySelector('video');
    if (videoElement) {
      videoElement.pause();
      videoElement.currentTime = 0;
    }
  }


  nextImage() {
    const imageItems = this.mediaItems.filter(item => item.type === 'image');
    if (this.currentImageIndex < imageItems.length - 1) {
      this.currentImageIndex++;
      this.modalContent = imageItems[this.currentImageIndex];
      this.resetZoomAndPosition();
    }
  }

  previousImage() {
    const imageItems = this.mediaItems.filter(item => item.type === 'image');
    if (this.currentImageIndex > 0) {
      this.currentImageIndex--;
      this.modalContent = imageItems[this.currentImageIndex];
      this.resetZoomAndPosition();
    }
  }


  zoomIn() {
    this.zoomLevel = Math.min(this.zoomLevel + this.zoomStep, this.maxZoom);
    this.resetPositionIfNeeded();
  }

  zoomOut() {
    this.zoomLevel = Math.max(this.minZoom, this.zoomLevel - this.zoomStep);
    this.resetPositionIfNeeded();
  }

  resetZoomAndPosition() {
    this.zoomLevel = 1;
    this.posX = 0;
    this.posY = 0;
    this.isDragging = false;
  }

  resetPositionIfNeeded() {
    // Optionally reset position if zoomLevel <=1 to center image
    if (this.zoomLevel <= 1) {
      this.posX = 0;
      this.posY = 0;
    } else {
      // Optional: Clamp position so image never drags outside container bounds
      this.clampPosition();
    }
  }

  // Clamp posX, posY so the image doesn't go outside the container bounds (basic example)
  clampPosition() {
    // You can improve this by dynamically calculating container & image sizes
    const maxOffset = 300; // example max offset in px (tweak as needed)
    this.posX = Math.min(maxOffset, Math.max(-maxOffset, this.posX));
    this.posY = Math.min(maxOffset, Math.max(-maxOffset, this.posY));
  }

  // Mouse drag handlers:

  startDrag(event: MouseEvent) {
    if (this.zoomLevel <= 1) return; // No drag if zoomed out fully

    this.isDragging = true;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    this.dragLastX = this.posX;
    this.dragLastY = this.posY;
    event.preventDefault();
  }

  onDrag(event: MouseEvent) {
    if (!this.isDragging) return;

    const deltaX = event.clientX - this.dragStartX;
    const deltaY = event.clientY - this.dragStartY;

    this.posX = this.dragLastX + deltaX;
    this.posY = this.dragLastY + deltaY;

    this.clampPosition();
    event.preventDefault();
  }

  endDrag() {
    this.isDragging = false;
  }

  // Mouse wheel zoom handler

  onWheelZoom(event: WheelEvent) {
    event.preventDefault();
    if (event.deltaY < 0) {
      this.zoomIn();
    } else {
      this.zoomOut();
    }
  }


  openPdf(pdfUrl: string) {
    window.open(pdfUrl, '_blank');
  }

  /////////////////////////////////////////////////////////////////////////////////////////






  uploadedImages: { imgUuid: any; imgName: string; imgType: string; imgTime: string; imgUploadTime: string; }[] = [];
  uploadedVideos: { videoUUID: any; videoName: string; videoType: string; videoUploadTime: string; }[] = [];
  // selectedFiles: string[] = [];
  selectedFiles: File[] = [];
  allUploadedFiles: string[] = []; // Persistent list of all uploaded file names
  uploadedDocuments: {
    docUuid: any;
    docName: string;
    docType: string;
    docUploadTime: string;
  }[] = [];
  selectedMediaItems: any[] = []; // Track selected media items for download


  //   onMediaFileSelected(event: Event): void {
  //     const input = event.target as HTMLInputElement;
  //     if (!input.files || input.files.length === 0) {
  //       this.selectedFiles = [];
  //       return;
  //     }

  //     const now = new Date().toISOString();
  //     this.selectedFiles = Array.from(input.files).map(file => file.name);

  //     Array.from(input.files).forEach((file) => {
  //       const formData = new FormData();
  //       formData.append('file', file);
  //       formData.append('uploadType', '');
  //       formData.append('referenceNo', this.referenceNo || '');

  //       // this.http.post<any>(this.apiConstant.alfresco_dms_insert, formData).subscribe({
  //        this.http.post<any>(this.apiConstant.alfresco_dms_insert, formData).subscribe({
  //         next: (res) => {
  //           const extension = file.name.split('.').pop()?.toLowerCase() || '';

  //          if (file.type.startsWith('image')) {
  //   this.uploadedImages.push({
  //     imgUuid: res.uuid,
  //     imgName: file.name,
  //     imgType: extension,
  //     imgTime: now,
  //     imgUploadTime: now
  //   });
  //   // Add to allUploadedFiles if not already present
  //   if (!this.allUploadedFiles.includes(file.name)) {
  //     this.allUploadedFiles.push(file.name);
  //   }
  // } else if (
  //   file.type === 'application/pdf' ||
  //   file.type === 'application/msword' ||
  //   file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
  //   file.type === 'application/vnd.ms-excel' ||
  //   file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  // ) {
  //   this.uploadedDocuments.push({
  //     docUuid: res.uuid,
  //     docName: file.name,
  //     docType: extension,
  //     docUploadTime: now
  //   });
  //   // Add to allUploadedFiles if not already present
  //   if (!this.allUploadedFiles.includes(file.name)) {
  //     this.allUploadedFiles.push(file.name);
  //   }
  // } else if (file.type.startsWith('video')) {
  //   this.uploadedVideos.push({
  //     videoUUID: res.uuid,
  //     videoName: file.name,
  //     videoType: extension,
  //     videoUploadTime: now
  //   });
  //   // Add to allUploadedFiles if not already present
  //   if (!this.allUploadedFiles.includes(file.name)) {
  //     this.allUploadedFiles.push(file.name);
  //   }
  // }
  //         },
  //         error: (error) => {
  //           console.error(`Upload failed for file: ${file.name}`, error);
  //           // Remove failed file from selectedFiles
  //           this.selectedFiles = this.selectedFiles.filter(name => name !== file.name);
  //         }
  //       });
  //     });

  //     // Clear the input to allow re-uploading the same files if needed
  //     input.value = '';
  //   }

  onMediaFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      this.selectedFiles = [];
      return;
    }
    this.selectedFiles = Array.from(input.files);

    input.value = '';
  }

  //   onSubmitFiles(uploadType: string): void {
  //   if (this.selectedFiles.length === 0) {
  //     console.warn("No files selected for upload.");
  //     return;
  //   }

  //   this.selectedFiles.forEach((file: File) => {

  //     if (this.allUploadedFiles.includes(file.name)) {
  //       console.log(`Skipping already uploaded file: ${file.name}`);
  //       return;
  //     }

  //     const formData = new FormData();

  //     formData.append('file', file, file.name);
  //     formData.append('uploadType', uploadType || '');
  //     formData.append('referenceNo', this.referenceNo || '');


  //     this.http.post<any>(this.apiConstant.Save_File_Syste_Data_RefNo, formData).subscribe({
  //       next: (res) => {
  //         console.log(`Successfully uploaded ${file.name}`);
  //         const now = new Date().toISOString();
  //         const extension = file.name.split('.').pop()?.toLowerCase() || '';


  //         this.allUploadedFiles.push(file.name);


  //         if (file.type.startsWith('image')) {
  //           this.uploadedImages.push({
  //             imgUuid: res.uuid,
  //             imgName: file.name,
  //             imgType: extension,
  //             imgUploadTime: now,
  //             imgTime: now
  //           });
  //         } else if (file.type.startsWith('video')) {
  //           this.uploadedVideos.push({
  //             videoUUID: res.uuid,
  //             videoName: file.name,
  //             videoType: extension,
  //             videoUploadTime: now
  //           });
  //         } else {
  //           this.uploadedDocuments.push({
  //             docUuid: res.uuid,
  //             docName: file.name,
  //             docType: extension,
  //             docUploadTime: now
  //           });
  //         }
  //       },
  //       error: (error) => {
  //         console.error(`Upload failed for file: ${file.name}`, error);

  //       }
  //     });
  //   });


  //   this.selectedFiles = [];
  // }

  // submitMedia(uploadType: string): void {

  //   this.onSubmitFiles(uploadType);

  //   const payload = {
  //     vehicleNumber: this.jsonPayLoadDocImage.vehicleNumber,
  //     insurenceGenId: this.jsonPayLoadDocImage.insurenceGenId,
  //     referenceNo: this.jsonPayLoadDocImage.referenceNo,
  //     companyGenId: this.companyGenId,
  //     images: this.uploadedImages,
  //     video: this.uploadedVideos,
  //       documents: this.uploadedDocuments, // optional
  //       action:'submit'
  //   };

  //   this.service.postService(this.apiConstant.Upload_Media_File, payload).subscribe(
  //     () => {
  //       alert('Submission successful!');
  //       location.reload();
  //     //  this.fetchMediaFiles(); // Refresh the page after alert
  //     },
  //     (error) => console.error('Error submitting media:', error)
  //   );
  // }

  uploadDocument(doc: any) {

    if (!doc.file) return;

    const formData = new FormData();

    formData.append('file', doc.file);
    formData.append('uploadType', 'document');
    formData.append('referenceNo', this.referenceNo);

    this.http.post(this.apiConstant.Save_File_Syste_Data_RefNo, formData)
      .subscribe({

        next: (res: any) => {

          console.log("Upload success", res);

          /* store uuid returned from API */
          doc.uuid = res.uuid;

        },

        error: (err) => {

          console.error("Upload failed", err);

        }

      });

  }

  async submitMedia(uploadType: string): Promise<void> {
    try {
      // Wait for uploads to finish
      await this.onSubmitFiles(uploadType);

      // Now build payload safely
      const payload = {
        vehicleNumber: this.jsonPayLoadDocImage.vehicleNumber,
        insurenceGenId: this.jsonPayLoadDocImage.insurenceGenId,
        referenceNo: this.jsonPayLoadDocImage.referenceNo,
        companyGenId: this.companyGenId,
        images: this.uploadedImages,
        video: this.uploadedVideos,
        documents: this.uploadedDocuments,
        action: 'submit'
      };

      // Submit media
      this.service.postService(this.apiConstant.Upload_Media_File, payload).subscribe(
        (res: any) => {
          if (res)
            // alert('Submission successful!');
            // this.snackBar.open('Submission successful!', 'Close', { duration: 3000 });
            this.openConfirmationPopup('success', 'Media saved successfully.');
          setTimeout(() => {
            location.reload();
          }, 3000);

          //  this.fetchMediaFiles(); // Refresh the page after alert
        },
        (error) => {
          this.openConfirmationPopup('error', 'Error occurred while submitting media.');
          console.error('Error submitting media:', error);
        }
      );
    } catch (error) {
      this.openConfirmationPopup('error', 'Error occurred while submitting media.');
      console.error('Error submitting media:', error);
    }
  }

  async onSubmitFiles(uploadType: string): Promise<void> {
    if (this.selectedFiles.length === 0) {
      console.warn("No files selected for upload.");
      return;
    }

    const uploadPromises = this.selectedFiles.map((file: File) => {
      if (this.allUploadedFiles.includes(file.name)) {
        console.log(`Skipping already uploaded file: ${file.name}`);
        return Promise.resolve(); // Skip already uploaded
      }

      const formData = new FormData();
      formData.append('file', file, file.name);
      formData.append('uploadType', uploadType || '');
      formData.append('referenceNo', this.referenceNo || '');

      // Convert Observable to Promise
      return lastValueFrom(this.http.post<any>(this.apiConstant.Save_File_Syste_Data_RefNo, formData))
        .then(res => {
          console.log(`Successfully uploaded ${file.name}`);
          const now = new Date().toISOString();
          const extension = file.name.split('.').pop()?.toLowerCase() || '';

          this.allUploadedFiles.push(file.name);

          if (file.type.startsWith('image') && uploadType === 'images') {
            this.uploadedImages.push({
              imgUuid: res.uuid,
              imgName: res.uuid,
              imgType: extension,
              imgUploadTime: now,
              imgTime: now
            });
          } else if (file.type.startsWith('video')) {
            this.uploadedVideos.push({
              videoUUID: res.uuid,
              videoName: res.uuid,
              videoType: extension,
              videoUploadTime: now
            });
          } else {
            this.uploadedDocuments.push({
              docUuid: res.uuid,
              docName: res.uuid,
              docType: extension,
              docUploadTime: now
            });
          }
        })
        .catch(error => {
          console.error(`Upload failed for file: ${file.name}`, error);
        });
    });

    await Promise.all(uploadPromises); // Wait for all uploads to complete
    this.selectedFiles = [];
  }


  // removeFile(fileName: string): void {
  //     // Remove from allUploadedFiles
  //     this.allUploadedFiles = this.allUploadedFiles.filter(name => name !== fileName);

  //     // Remove from uploadedImages
  //     this.uploadedImages = this.uploadedImages.filter(image => image.imgName !== fileName);

  //     // Remove from uploadedVideos
  //     this.uploadedVideos = this.uploadedVideos.filter(video => video.videoName !== fileName);
  //         this.selectedMediaItems = this.selectedMediaItems.filter(item => item.name !== fileName);

  //   }

  removeFile(fileToRemove: File): void {
    // Remove from allUploadedFiles
    this.selectedFiles = this.selectedFiles.filter(file => file !== fileToRemove);

    // // Remove from uploadedImages
    // this.selectedFiles = this.selectedFiles.filter(image => image.imgName !== fileName);

    // // Remove from uploadedVideos
    // this.selectedFiles = this.selectedFiles.filter(video => video.videoName !== fileName);
    //     this.selectedMediaItems = this.selectedMediaItems.filter(item => item.name !== fileName);

  }



  toggleMediaSelection(item: any, event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    if (checkbox.checked) {
      if (!this.selectedMediaItems.includes(item)) {
        this.selectedMediaItems.push(item);
      }
    } else {
      this.selectedMediaItems = this.selectedMediaItems.filter(selected => selected !== item);
    }
  }
  selectAllImages(): void {
    // Clear current selection
    this.selectedMediaItems = [];

    // Select only images from mediaItems
    this.mediaItems.forEach(item => {
      if (item.type === 'image') {
        this.selectedMediaItems.push(item);
      }
    });
  }

  selectedDocumentsItems: any[] = [];

  // toggleDocumentSelection(item: any): void {
  //   if (item.selected) {
  //     this.selectedDocumentsItems.push(item);
  //   } else {
  //     this.selectedDocumentsItems = this.selectedDocumentsItems.filter(i => i !== item);
  //   }
  // }

  selectAllDocuments(): void {
    // Clear current selection
    this.selectedDocumentsItems = [];

    // Select only images from mediaItems
    this.pdfDataURLs.forEach(item => {
      // if (item.type === 'pdf') {
      this.selectedDocumentsItems.push(item);
      // }
    });
  }

  downloadMedia(item: any): void {
    if (!item.url) {
      console.error('No URL available for download');
      return;
    }

    fetch(item.url)
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.blob();
      })
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = item.name;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
      })
      .catch(error => console.error('Download failed:', error));
  }

  downloadSelectedMedia(): void {
    const delay = 100; // milliseconds between downloads

    this.selectedMediaItems.forEach((item, index) => {
      setTimeout(() => {
        if (item.type === 'image') {
          this.downloadMedia(item);
        }
      }, index * delay); // stagger downloads
    });
  }

  downloadDocumentsMedia(): void {
    const delay = 100; // milliseconds between downloads

    this.selectedDocumentsItems.forEach((item, index) => {
      setTimeout(() => {
        this.downloadDocuments(item);
      }, index * delay); // stagger downloads
    });
  }


  downloadDocuments(item: { name: string; byteStream: string }): void {
    const byteCharacters = atob(item.byteStream); // decode base64 string
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });

    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = item.name || 'document.pdf'; // fallback name
    link.click();

    // Optional: clean up
    window.URL.revokeObjectURL(link.href);
  }

  /////////////////////////////////////////////////////////////////////////////

  getDocuments(reportType: String) {
  let docName: String = '';
  if (reportType == 'report') {
    console.log(this.surveyType, "this.surveyType ");
    docName = this.surveyType + "_report";
  } else {
    docName = reportType;
  }
  this.reportDocumnets = {}; // Reset before fetching new documents

  // ▼ ADD: Spot/Final ke liye pehle Total Loss saved hai ya nahi check karo
  const totalLossCheck: Promise<any> =
    reportType == 'report' ? this.fetchSavedTotalLoss() : Promise.resolve(null);

  const request = `${this.companyGenId}&insurenceGenId=${this.insurenceGenId}&docName=${docName}`;
  this.service.getService(this.apiConstant.Get_Documents, request).subscribe({
    next: (res: any) => {
      if (res && res.data) {
        this.reportDocumnets = res.data;
      } else {
        console.warn('No data received from Get_Documents API.');
      }
      console.log('Documents fetched successfully:', this.reportDocumnets);

     if (reportType === 'report' && this.reportDocumnets?.docUuid) {
  this.previewReportWithTotalLoss(
    this.reportDocumnets.docUuid,
    totalLossCheck
  );
} else if (this.reportDocumnets?.docUuid) {
  this.PreviewReport(this.reportDocumnets.docUuid);
} else {
  const message = reportType === 'request_letter_report'
    ? 'Please generate Request Letter first.'
    : 'Please generate the report first.';

  this.snackBar.open(message, 'Close', {
    duration: 3000,
    horizontalPosition: 'right',
    verticalPosition: 'bottom'
  });
}
    },
    error: (error: any) => {
      console.error('Error fetching documents:', error);
    }
  });
}
  // confirmDelete(doc: any, event: MouseEvent): void {
  //   event.stopPropagation();

  //   const confirmed = confirm('Are you sure you want to delete this document?');
  //   if (confirmed) {
  //     this.deleteDocument(doc);
  //   }
  // }
  confirmDelete(doc: any, event: MouseEvent): void {
    event.stopPropagation();

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      disableClose: true,
      data: {
        action: 'delete',
        message: 'Are you sure you want to delete this Media Item?'
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        this.deleteDocument(doc);
      }
    });
  }



  deleteDocument(doc: any) {

    const uuid = doc?.name;

    if (!uuid) {
      console.warn("UUID missing", doc);
      return;
    }

    const body = new HttpParams()
      .set('uuid', uuid)
      .set('referenceNo', this.referenceNo)
      .set('uploadType', 'images');

    this.http.post(
      this.apiConstant.deleteFileByReferenceNoAndUid,
      body.toString(),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    ).subscribe({

      next: (res: any) => {

        console.log("DELETE RESPONSE:", res);

        // ✅ CHECK RESPONSE PROPERLY
        if (res?.message !== 'success') {
          console.warn("Delete failed ❌", res);
          alert("Delete failed. File not found or already deleted.");
          return;
        }

        // ✅ ONLY REMOVE IF SUCCESS
        console.log("Deleted successfully ✅");

        this.mediaItems = this.mediaItems.filter(item => item.name !== uuid);
        this.pdfDataURLs = this.pdfDataURLs.filter(item => item.name !== uuid);
      },

      error: (err) => {
        console.error("Delete error", err);
      }

    });
  }


  // confirmDeletea(doc: any, event: MouseEvent): void {
  //   event.stopPropagation();

  //   const confirmed = confirm('Are you sure you want to delete this document?');
  //   if (confirmed) {
  //     this.deleteDocumenta(doc);
  //   }
  // }
  confirmDeletea(doc: any, event: MouseEvent): void {
    event.stopPropagation();

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      disableClose: true,
      data: {
        action: 'delete',
        message: 'Are you sure you want to delete this Media Item?'
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        this.deleteDocumenta(doc);
      }
    });
  }



  deleteDocumenta(doc: any) {

    const uuid = doc?.name;

    if (!uuid) {
      console.warn("UUID missing", doc);
      return;
    }

    const body = new HttpParams()
      .set('uuid', uuid)
      .set('referenceNo', this.referenceNo)
      .set('uploadType', 'document');

    this.http.post(
      this.apiConstant.deleteFileByReferenceNoAndUid,
      body.toString(),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    ).subscribe({

      next: (res: any) => {

        console.log("DELETE RESPONSE:", res);

        // ✅ CHECK RESPONSE PROPERLY
        if (res?.message !== 'success') {
          console.warn("Delete failed ❌", res);
          alert("Delete failed. File not found or already deleted.");
          return;
        }

        // ✅ ONLY REMOVE IF SUCCESS
        console.log("Deleted successfully ✅");

        this.mediaItems = this.mediaItems.filter(item => item.name !== uuid);
        this.pdfDataURLs = this.pdfDataURLs.filter(item => item.name !== uuid);
      },

      error: (err) => {
        console.error("Delete error", err);
      }

    });
  }


  
  
  
 generateReport(
  reportType: String,
  docType: String = 'pdf',
  event?: Event
): Promise<String> {
    // 1. Stop Event Bubbling (Prevents parent elements from detecting the click)
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }

    // 2. Prevent Double Clicks (If already generating, do nothing)
    if (this.isGenerating) {
      console.log('Report generation already in progress...');
      return Promise.reject('Already generating');
    }

    this.isGenerating = true; // Lock the function

    let request =
  `${Number(this.insurenceGenId)}&companyGenId=${this.companyGenId}&docType=${docType}`;
    let url = "";
    const type = this.services.includes(this.appConstant.featureCode.commen_interface) ? "Commercial" : this.vehicleForm.get('vehicleType')?.value;
    if (reportType == 'report') {

      if (this.vehicleForm && type === 'Commercial') {
        url = this.apiConstant.Generate_Commercial_Report;
      } else {
        url = this.apiConstant.Generate_Spot_Final_Report;
      }
    } else if (reportType == 'ri_report') {
      url = this.apiConstant.Generate_RI_Report;
    } else if (reportType == 'scrutiny_sheet_report' && type === 'Commercial') {
      url = this.apiConstant.Generate_Com_Scrutiny_Sheet_Report;
    } else if (reportType == 'scrutiny_sheet_report') {
      url = this.apiConstant.Generate_Scrutiny_Sheet_Report;
    } else if (reportType == 'bill_report') {
      url = this.apiConstant.Generate_Bill_Report;
      request = `${Number(this.insurenceGenId)}&reference_number=${this.referenceNo}&companyGenId=${this.companyGenId}`;
    } else if (reportType == 'assessment_report') {
      if (this.vehicleForm && type === 'Commercial') {
        url = this.apiConstant.Generate_Annexure_Commercial;
      } else {
        url = this.apiConstant.Generate__Report;
      }
      request = `${Number(this.insurenceGenId)}&companyGenId=${this.companyGenId}`;
    }
 else if (reportType == 'request_letter_report') {

  url = this.apiConstant.Generate_Request_Letter;

  request =
    `${Number(this.insurenceGenId)}` +
    `&companyGenId=${encodeURIComponent(this.companyGenId)}` +
    `&type=${docType}`;
}
const totalLossCheck: Promise<any> =
  reportType == 'report' ? this.fetchSavedTotalLoss() : Promise.resolve(null);
    return new Promise<String>((resolve, reject) => {
      this.service.postService(url + request, null).subscribe(
        (res: any) => {
          this.isGenerating = false; // <--- UNLOCK on Success
          if (res && res.data) {
            const docUuid = res.data.docUuid;
            console.log('Report generated successfully with docUuid:', docUuid);
            resolve(docUuid);
if (reportType == 'report' && docType === 'pdf') {
  this.previewReportWithTotalLoss(docUuid, totalLossCheck);
} else {
   this.PreviewReport(docUuid, String(docType));
}
          } else {
            console.warn('No data received from Generate_Report API.');
            reject('No data received');
          }
        },
        (error) => {
          this.isGenerating = false; // <--- UNLOCK on Error
          console.error('Error fetching intimation details:', error);
          reject(error);
        }
      );
    });
  }


  calculateEstimates(): void {
    const s = this.panelCalculationSummary;
    if (!s) return;

    const totalParts = +s.totalParts || 0; // Optional: only include if available
    const paint25 = +s.paintEstimation25Percent || 0;
    const labour75 = +s.paintingLabour75percent || 0;
    const accidental = +s.accidentalLabourTotal || 0;
    const towing = +s.towingAmount || 0;
    const other = +s.otherEstimates || 0; // Optional field

    this.labourPaintTotal = totalParts + paint25 + labour75 + accidental;
    this.finalTotalEstimate = other + towing;
  }
///////chnge start by aayush 11/9/2026
getReportDocument(docName: string): Promise<any> {
  const request =
    `${this.companyGenId}&insurenceGenId=${this.insurenceGenId}&docName=${docName}`;

  return new Promise((resolve) => {
    this.service.getService(
      this.apiConstant.Get_Documents,
      request
    ).subscribe({
      next: (res: any) => {

        if (res?.data?.docUuid) {
          resolve(res.data);
        } else {
          resolve(null);
        }

      },

      error: (error: any) => {
        console.error(`Error fetching ${docName}:`, error);
        resolve(null);
      }
    });
  });
}
async generateMergeReport(): Promise<void> {

  if (this.isGenerating) {
    return;
  }

  this.isGenerating = true;

  try {
    
    const type = this.services.includes(this.appConstant.featureCode.commen_interface) ? "Commercial" :       this.vehicleForm.get('vehicleType')?.value;

    // 1. Existing Spot/Final Report
    const spotReportName = `${this.surveyType}_report`;

    const spotReport = await this.getReportDocument(spotReportName);

    // 2. Existing Annexure
    let annexureReport = await this.getReportDocument('assessment_report');

    if(type === 'Commercial') {
        annexureReport = await this.getReportDocument('commercial_assessment_report');
    }

  

    // 3. Check both reports exist
    if (!spotReport?.docUuid || !annexureReport?.docUuid) {

      this.snackBar.open(
        'Please generate Spot/Final Report and Annexure first.',
        'Close',
        {
          duration: 4000,
          horizontalPosition: 'right',
          verticalPosition: 'bottom'
        }
      );

      return;
    }

    console.log('Spot Report UUID:', spotReport.docUuid);
    console.log('Annexure UUID:', annexureReport.docUuid);

    // 4. Get both PDFs
    const spotPdf = await this.getPdfBlob(spotReport.docUuid);
    const annexurePdf = await this.getPdfBlob(annexureReport.docUuid);

    if (!spotPdf || !annexurePdf) {

      this.snackBar.open(
        'Unable to fetch Spot/Final Report or Annexure PDF.',
        'Close',
        {
          duration: 4000
        }
      );

      return;
    }

    // 5. Merge PDFs
    const mergedPdf = await PDFDocument.create();

    const spotDocument = await PDFDocument.load(
      await spotPdf.arrayBuffer()
    );

    const annexureDocument = await PDFDocument.load(
      await annexurePdf.arrayBuffer()
    );

    // Add Spot/Final Report first
    const spotPages = await mergedPdf.copyPages(
      spotDocument,
      spotDocument.getPageIndices()
    );

    spotPages.forEach(page => {
      mergedPdf.addPage(page);
    });

    // Add Annexure second
    const annexurePages = await mergedPdf.copyPages(
      annexureDocument,
      annexureDocument.getPageIndices()
    );

    annexurePages.forEach(page => {
      mergedPdf.addPage(page);
    });

    // 6. Generate final merged PDF
    const mergedBytes = await mergedPdf.save();

    const mergedBlob = new Blob(
      [mergedBytes],
      { type: 'application/pdf' }
    );

    // 7. Preview merged PDF
    const mergedUrl = window.URL.createObjectURL(mergedBlob);

    window.open(mergedUrl, '_blank');

    this.snackBar.open(
      'Spot/Final Report and Annexure merged successfully.',
      'Close',
      {
        duration: 3000,
        horizontalPosition: 'right',
        verticalPosition: 'bottom'
      }
    );

  } catch (error) {

    console.error('Merge Report Error:', error);

    this.snackBar.open(
      'Unable to merge reports.',
      'Close',
      {
        duration: 4000
      }
    );

  } finally {

    this.isGenerating = false;

  }
}
getPdfBlob(docUuid: string): Promise<Blob | null> {

  return new Promise((resolve) => {

    const request =
      `${docUuid}&referenceNo=${this.referenceNo}&uploadType=report`;

    this.service.getService(
      this.apiConstant.Get_File_System_Data_By_RefNo,
      request
    ).subscribe({

      next: (response: any) => {

        if (response?.data?.base64Data) {

          const base64Data = response.data.base64Data;

          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);

          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] =
              byteCharacters.charCodeAt(i);
          }

          const byteArray =
            new Uint8Array(byteNumbers);

          const blob = new Blob(
            [byteArray],
            { type: 'application/pdf' }
          );

          resolve(blob);

        } else {

          resolve(null);

        }

      },

      error: (error) => {

        console.error(
          'Error fetching PDF:',
          docUuid,
          error
        );

        resolve(null);

      }

    });

  });
}
/** Same GET the calculator uses. Returns saved data, or null if nothing is saved. */
private fetchSavedTotalLoss(): Promise<any> {
  if (!this.referenceNo) return Promise.resolve(null);

  return new Promise((resolve) => {
    this.service
      .getService(this.apiConstant.Get_Total_Loss, encodeURIComponent(this.referenceNo))
      .subscribe({
        next: (res: any) =>
          resolve(res?.httpStatus === 'OK' && res?.data ? res.data : null),
        error: () => resolve(null)
      });
  });
}

/** Not saved -> usual preview. Saved -> Final/Spot report + Total Loss merged. */
private async previewReportWithTotalLoss(docUuid: string, totalLossCheck: Promise<any>): Promise<void> {
  try {
    const tlData = await totalLossCheck;

    if (!tlData) {
      this.PreviewReport(docUuid);           // as usual
      return;
    }

    const reportPdf = await this.getPdfBlob(docUuid);
    const tlPdf = await this.createTotalLossPdfBlob(tlData);

    if (!reportPdf || !tlPdf) {
      this.PreviewReport(docUuid);           // fallback: report only
      return;
    }

    const merged = await PDFDocument.create();
    for (const blob of [reportPdf, tlPdf]) {   // report first, Total Loss after
      const src = await PDFDocument.load(await blob.arrayBuffer());
      const pages = await merged.copyPages(src, src.getPageIndices());
      pages.forEach(p => merged.addPage(p));
    }

    const bytes = await merged.save();
    const url = window.URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    window.open(url, '_blank');

  } catch (error) {
    console.error('Report + Total Loss merge error:', error);
    this.PreviewReport(docUuid);
  }
}

/** Renders the calculator off-screen with the saved data and returns its PDF as a Blob. */
private async createTotalLossPdfBlob(tlData: any): Promise<Blob | null> {
  const ref = this.vcr.createComponent(TotalLossCalculatorComponent);
  const host = ref.location.nativeElement as HTMLElement;

  try {
    host.style.cssText =
      'position:fixed;left:-10000px;top:0;width:960px;pointer-events:none;';

    const inst: any = ref.instance;
    inst.policyType = this.vehicleForm?.get('vehicleType')?.value || 'Private Car';
    ref.changeDetectorRef.detectChanges();     // runs ngOnInit / ngAfterViewInit

    inst.patchTotalLossData(tlData);           // fill saved values
    inst.previewOpen = true;                   // show the preview section
    inst.refreshInlinePreview();               // render the Total Loss layout
    ref.changeDetectorRef.detectChanges();

    const preview = host.querySelector('#tlctlPreviewContent') as HTMLElement | null;
    if (!preview) return null;

    await new Promise(resolve => setTimeout(resolve, 300));

    const canvas = await html2canvas(preview, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      onclone: (clonedDoc: Document) => {
        const st = clonedDoc.createElement('style');
        st.textContent = '.tlctl-field { white-space: nowrap !important; }';
        clonedDoc.head.appendChild(st);
      }
    });

    const pdf = new jsPDF('p', 'mm', 'a4');
    const margin = 10;
    const pdfWidth = 210 - margin * 2;
    const pdfHeight = 297 - margin * 2;
    const pageCanvasHeight = Math.floor((pdfHeight * canvas.width) / pdfWidth);

    let y = 0;
    let pageNumber = 0;

    while (y < canvas.height) {
      let sliceHeight = Math.min(pageCanvasHeight, canvas.height - y);
      if (y + sliceHeight < canvas.height) {
        sliceHeight = this.tlFindSafeBreak(canvas, y, sliceHeight);
      }

      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeight;
      const ctx = pageCanvas.getContext('2d');
      if (!ctx) throw new Error('Could not create canvas context');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(canvas, 0, y, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);

      if (pageNumber > 0) pdf.addPage();
      pdf.addImage(
        pageCanvas.toDataURL('image/png'), 'PNG',
        margin, margin, pdfWidth, (sliceHeight * pdfWidth) / canvas.width
      );

      y += sliceHeight;
      pageNumber++;
    }

    return pdf.output('blob');

  } catch (error) {
    console.error('Total Loss PDF build failed:', error);
    return null;
  } finally {
    ref.destroy();
  }
}

/** Moves the page break up to a blank row so no text line is cut in half. */
private tlFindSafeBreak(canvas: HTMLCanvasElement, y: number, sliceHeight: number): number {
  const ctx = canvas.getContext('2d');
  if (!ctx) return sliceHeight;

  const maxLookback = Math.min(120, Math.floor(sliceHeight / 4));
  for (let d = 0; d < maxLookback; d++) {
    const row = ctx.getImageData(0, y + sliceHeight - d - 1, canvas.width, 1).data;
    let blank = true;
    for (let i = 0; i < row.length; i += 4) {
      if (row[i] < 245 || row[i + 1] < 245 || row[i + 2] < 245) { blank = false; break; }
    }
    if (blank) return sliceHeight - d;
  }
  return sliceHeight;
}
///////chnge end by aayush 11/9/2026
  restrictAlphaInput(event: KeyboardEvent): void {
    const input = event.target as HTMLInputElement;

    // Allow special keys like Backspace, Tab, Arrow keys, Delete
    if (
      event.key === 'Backspace' ||
      event.key === 'Tab' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'Delete'
    ) {
      return;
    }

    const inputChar = event.key;

    // ✅ Allow only digits and decimal point
    if (!/[0-9.]/.test(inputChar)) {
      event.preventDefault();
      return;
    }

    // ✅ Only one decimal point
    if (inputChar === '.' && input.value.includes('.')) {
      event.preventDefault();
      return;
    }

    // ✅ Restrict to 2 decimal places
    if (input.value.includes('.')) {
      const decimalPart = input.value.split('.')[1];
      if (decimalPart.length >= 2 && input.selectionStart! > input.value.indexOf('.')) {
        event.preventDefault();
        return;
      }
    }
  }



  //method for conclusion
  conclusionData() {
    const requests = `${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;
    this.service.getService(this.apiConstant.Conclusion_Calcultaion_View, requests).subscribe(
      (res: any) => {
        this.panelCalculationSummary = res.data;  // <-- assign here
        // this.calculateGrossLoss();
        this.calculateEstimates();

        console.log('panelCalculationSummary:', this.panelCalculationSummary);
      },
      (error) => {
        console.error('Error fetching claim details:', error);
      }
    );
  }

  preventNonNumeric(event: KeyboardEvent): void {
    const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];

    if (allowedKeys.includes(event.key)) {
      return;
    }

    // Allow only digits 0-9
    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  // Keyboard navigation for Parts List
  getTabIndex(row: number, col: number): number {
    return row * 14 + col + 1; // Adjust based on number of focusable elements per row
  }

  onKeydown(event: KeyboardEvent, row: number, col: number) {
    const totalRows = this.assemblies.length;
    const totalCols = 14; // Number of focusable elements in a row (including buttons)

    let nextRow = row;
    let nextCol = col;

    switch (event.key) {
      case 'ArrowUp':
        if (row > 0) {
          nextRow = row - 1;
        }
        break;
      case 'ArrowDown':
      case 'Enter':
        if (row < totalRows - 1) {
          nextRow = row + 1;
        }
        break;
      case 'ArrowLeft':
        if (col > 0) {
          nextCol = col - 1;
        } else if (row > 0) {
          nextRow = row - 1;
          nextCol = totalCols - 1;
        }
        break;
      case 'ArrowRight':
      case 'Tab':
        if (col < totalCols - 1) {
          nextCol = col + 1;
        } else if (row < totalRows - 1) {
          nextRow = row + 1;
          nextCol = 0;
        }
        break;
    }

    if (nextRow !== row || nextCol !== col) {
      event.preventDefault();
      const nextElement = document.querySelector(`[tabindex="${this.getTabIndex(nextRow, nextCol)}"]`) as HTMLElement;
      if (nextElement) {
        nextElement.focus();
      }
    }
    this.setupSyncForRow(nextRow);

  }

  // Keyboard navigation for Labour List
  // onKeydown(event: KeyboardEvent, row: number, col: number): void {

  //   switch (event.key) {

  //     case 'ArrowRight':
  //     case 'Enter':
  //       event.preventDefault();
  //       this.focusCell(row, col + 1, 1);
  //       break;

  //     case 'ArrowLeft':
  //       event.preventDefault();
  //       this.focusCell(row, col - 1, -1);
  //       break;

  //     case 'ArrowDown':
  //       event.preventDefault();
  //       this.focusCell(row + 1, col, 1);
  //       break;

  //     case 'ArrowUp':
  //       event.preventDefault();
  //       this.focusCell(row - 1, col, -1);
  //       break;
  //   }
  // }

  getLabourTabIndex(row: number, col: number): number {
    return 1000 + row * 13 + col + 1; // Offset to avoid conflict with parts table
  }

  onLabourKeydown(event: KeyboardEvent, row: number, col: number) {
    const totalRows = this.labourList.length;
    const totalCols = 13; // Number of focusable elements in a row (including buttons)

    let nextRow = row;
    let nextCol = col;

    switch (event.key) {
      case 'ArrowUp':
        if (row > 0) {
          nextRow = row - 1;
        }
        break;
      case 'ArrowDown':
      case 'Enter':
        if (row < totalRows - 1) {
          nextRow = row + 1;
        }
        break;
      case 'ArrowLeft':
        if (col > 0) {
          nextCol = col - 1;
        } else if (row > 0) {
          nextRow = row - 1;
          nextCol = totalCols - 1;
        }
        break;
      case 'ArrowRight':
      case 'Tab':
        if (col < totalCols - 1) {
          nextCol = col + 1;
        } else if (row < totalRows - 1) {
          nextRow = row + 1;
          nextCol = 0;
        }
        break;
    }

    if (nextRow !== row || nextCol !== col) {
      event.preventDefault();
      const nextElement = document.querySelector(`[tabindex="${this.getLabourTabIndex(nextRow, nextCol)}"]`) as HTMLElement;
      if (nextElement) {
        nextElement.focus();
      }
    }
  }
  viewDocumentpdf(byteStream: string): void {
    if (byteStream) {
      // Convert the base64 byte stream into a Blob object
      debugger;
      let fileBlob = new Blob;

      fileBlob = new Blob([new Uint8Array(atob(byteStream).split("").map(c => c.charCodeAt(0)))], { type: 'application/pdf' });

      // Create a URL for the Blob
      const fileUrl = URL.createObjectURL(fileBlob);

      // Open the PDF in a new tab
      window.open(fileUrl, '_blank');
    } else {
      // Handle the case where no data was received
      console.error("No file data received or the file could not be found.");
    }
  }
  formatDLNo() {
    const ctrl = this.driverParticularsForm.get('dlNo');
    if (!ctrl) return;

    let value = ctrl.value?.toUpperCase().replace(/\s+/g, '').trim();

    if (value.length >= 15) {
      // Format like: DL14 20110012345
      const formatted = value.slice(0, 4) + ' ' + value.slice(4);
      ctrl.setValue(formatted, { emitEvent: false });
    }
  }

  initialNetLossValue(): void {
    const lossDetails = this.lossDetailsForms || {};
    let total =
      (+lossDetails.gstSummaryAllowedPart || 0) +
      (+lossDetails.gstSummaryGstPart || 0) -
      (+lossDetails.gstSummaryDepPart || 0) +
      (+lossDetails.dep50Percent || 0) +
      (+lossDetails.totalLabourAmount || 0) +
      (+lossDetails.towingAmount || 0);

    console.log('initialNetLossValue total befor', total);

    total =
      total -
      (+this.finalconclusionForm.get('salvageCharges')?.value || 0) -
      (+this.finalconclusionForm.get('averageClause')?.value || 0) -
      (+this.finalconclusionForm.get('compulsoryClause')?.value || 0) -
      (+this.finalconclusionForm.get('otherDeductibles')?.value || 0);

    console.log('initialNetLossValue total after salvageCharges', this.finalconclusionForm.get('salvageCharges')?.value);

    console.log('initialNetLossValue total after', total);

    this.netLossValue = total.toFixed(2);

    this.netDep = ((+lossDetails.gstSummaryDepPart || 0) + (+lossDetails.dep50Percent || 0)).toFixed(2);

    this.netLossValueWithDep = (Number(this.netLossValue) + Number(this.netDep)).toFixed(2);


  }

  calculateNetLoss(event: any, valueType: String): void {
    const lossDetails = this.lossDetailsForms || {};
    console.log('calculateNetLoss event', event.target.value);

    if (valueType === 'salvageCharges') {
      this.finalconclusionForm.get('salvageCharges')?.setValue(event.target.value);
    }
    else if (valueType === 'averageClause') {
      this.finalconclusionForm.get('averageClause')?.setValue(event.target.value);
    }
    else if (valueType === 'compulsoryClause') {
      this.finalconclusionForm.get('compulsoryClause')?.setValue(event.target.value);
    }
    else if (valueType === 'otherDeductibles') {
      this.finalconclusionForm.get('otherDeductibles')?.setValue(event.target.value);
    }
    // console.log('calculateNetLoss lossDetails', lossDetails);
    console.log('calculateNetLoss finalconclusionForm', this.finalconclusionForm.value);

    console.log('calculateNetLoss salvageCharges...............', this.finalconclusionForm.get('salvageCharges')?.value);
    let total =
      (+lossDetails.gstSummaryAllowedPart || 0) +
      (+lossDetails.gstSummaryGstPart || 0) -
      (+lossDetails.gstSummaryDepPart || 0) +
      (+lossDetails.dep50Percent || 0) +
      (+lossDetails.totalLabourAmount || 0) +
      (+lossDetails.towingAmount || 0);

    total =
      total -
      (+this.finalconclusionForm.get('salvageCharges')?.value || 0) -
      (+this.finalconclusionForm.get('averageClause')?.value || 0) -
      (+this.finalconclusionForm.get('compulsoryClause')?.value || 0) -
      (+this.finalconclusionForm.get('otherDeductibles')?.value || 0);

    this.netLossValue = total.toFixed(2);
    if (Number(this.netLossValue) < 0) {
      this.netLossValue = '0.00';
    }
    this.netLossValueWithDep = (Number(this.netLossValue) + Number(this.netDep)).toFixed(2);

  }

  patchFormData(data: any): void {
    if (data.assemblyForm && data.assemblyForm.length > 0) {
      while (this.assemblies.length) this.assemblies.removeAt(0);

      data.assemblyForm.forEach((item: any, index: number) => {
        // ✅ NORMALIZE IMT VALUE (Handle case variations)
        const rawIMT = item.imt || item.IMT || item.Imt || 'No';
        console.log(`[Parent] Row ${index + 1}: Found IMT Value = '${rawIMT}'`);

        const row = this.fb.group({
          orderSr: [item.orderSr],
          sr: [item.sr || ''],
          hsnCode: [item.hsnCode || ''],
          assemblyName: [item.assemblyName || ''],
          partType: [item.partType || 'M'],
          depreciation: [item.depreciation || '0'],
          remarks: [item.remarks || 'Not Allowed', Validators.maxLength(255)],
          //gst: [item.gst || '18%'],
          gst: [item.gst ? (item.gst.toString().trim().endsWith('%') ? item.gst.toString().trim() : item.gst.toString().trim() + '%') : '18%'],
          billSr: [item.billSr || ''],
          estimated: [Number(item.estimated || 0).toFixed(2)],
          allowed: [Number(item.allowed || 0).toFixed(2)],
          withTaxwithTax: [Number(item.withTaxwithTax || 0).toFixed(2)],
          depreciated: [Number(item.depreciated || 0).toFixed(2)],
          assessed: [Number(item.assessed || 0).toFixed(2)],
          imt: [rawIMT] // ✅ ADD THIS LINE - Map from API
        });

        this.setupCalculationSubscriptions(row);
        this.assemblies.push(row);
      });
    }
  }

  // Change -- Aman -- Start
  openAssignDialog() {
    const dialogRef = this.dialog.open(AssignApprovalDialogComponentComponent, {
      width: '600px',
      data: {
        branchId: this.branchId,
        branch: this.branch,
        surveyorEmail: this.surveyorEmail,
        surveyor: this.surveyor,
        insuranceClaimId: this.insuranceClaimId
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Assigned:', result);
      }
    });
  }

  Comment: string = '';

  approve(comment: string) {
    if (comment === '') {
      this.openConfirmationPopup('warning', 'Please fill the remarks correctly.');
    } else {
      const formData = {
        comment: comment,
        buttonActivity: 'Approved',
        companyGenId: this.companyGenId,
        userId: this.userName,
        insuranceClaimId: this.insuranceClaimId
      };
      this.service.postService(this.apiConstant.workflowBySurveyor, formData)
        .subscribe((res: any) => {
          if (res.httpStatus === 'OK') {
            this.openConfirmationPopup('success', 'Request Approved successfully.');
            this.router.navigate(['/dashboard']);
          } else {
            this.openConfirmationPopup('error', 'Failed to save data. Please try again.');
          }
        },
          (error: any) => {
            console.error('Error during API call:', error);
            this.openConfirmationPopup('error', 'Something went wrong with the API call.');
          }
        );
    }
  }

  onMediaTabChange = (index: number) => {
    this.mediaTabIndex = index;
  }


  referBack(comment: string) {
    if (comment === '') {
      this.openConfirmationPopup('warning', 'Please fill the remarks correctly.');
    } else {
      const formData = {
        comment: comment,
        buttonActivity: 'Rework',
        companyGenId: this.companyGenId,
        userId: this.userName,
        insuranceClaimId: this.insuranceClaimId
      };
      this.service.postService(this.apiConstant.workflowBySurveyor, formData)
        .subscribe((res: any) => {
          if (res.httpStatus === 'OK') {
            this.openConfirmationPopup('success', 'Request Assign for Rework.');
            this.router.navigate(['/dashboard']);
          } else {
            this.openConfirmationPopup('error', 'Failed to save data. Please try again.');
          }
        },
          (error: any) => {
            console.error('Error during API call:', error);
            this.openConfirmationPopup('error', 'Something went wrong with the API call.');
          }
        );
    }
  }

  // Change -- Aman -- End

  // Change -- Aman -- Start -- 03-11-2025
  aiMediaFiles: { name: string; url: string; uuid: string }[] = [];
  viewAiImages: boolean = false;

  fetchAiMediaFiles() {
    const request = `${this.insurenceGenId}`;
    // Toggle the state first
    this.viewAiImages = !this.viewAiImages;

    // If user turned OFF the view, just stop here
    if (!this.viewAiImages) {
      this.aiMediaFiles = [];
      return;
    }

    this.service.getService(this.apiConstant.getAiProcessedDetails, request).subscribe(
      async (res: any) => {
        console.log(res.data.componentDetails, "response from the ai components");

        if (res && res.data && Array.isArray(res.data.componentDetails) && res.data.componentDetails.length > 0) {
          // clear old data
          this.aiMediaFiles = [];

          for (const doc of res.data.componentDetails) {
            // if (Array.isArray(doc.images)) {
            for (const img of doc.images) {
              const request = `${img}&referenceNo=${this.referenceNo}&uploadType=aiResources`;
              console.log(`Fetching base64 for docUuid: ${doc.docUuid}`);

              this.service.getService(this.apiConstant.getFileRestore, request).subscribe(
                (response: any) => {
                  const url = `data:image/png;base64,${response.data.base64Data}`;
                  this.aiMediaFiles.push({
                    name: doc.name,
                    url: url,
                    uuid: img
                  });
                });
            }
            // }
          }
        }
      },
      (error) => {
        console.error("Error fetching AI processed details", error);
      }
    );
  }

  /*      get sanitizedConclusionRemark(): SafeHtml {
       return this.sanitizer.bypassSecurityTrustHtml(this.conclusionForm.get('remark')?.value || '');
     } */

  aiDetails: { name: string; damages: string; prices: string }[] = [];
  fetchAiDetails() {
    const request = `${this.insuranceClaimId}`;
    this.service.getService(this.apiConstant.getAiProcessedDetails, request).subscribe(
      (res: any) => {
        console.log(res.data.componentDetails, "response from the ai components");

        if (res && Array.isArray(res.data.componentDetails)) {
          const aiParts = res.data.componentDetails;

          const assemblyArray = this.assemblyForm.get('assemblies') as FormArray;
          const labourArray = this.labourForm.get('labourList') as FormArray;

          // ---------------------------------------------------------
          // 1. CAPTURE EXISTING IDs BEFORE CLEARING
          // ---------------------------------------------------------
          // We create a Map: PartName -> Database ID (sr)
          const existingMap = new Map<string, string>();
          const existingLabourMap = new Map<string, string>();

          assemblyArray.controls.forEach((ctrl) => {
            const val = ctrl.value;
            if (val.assemblyName && val.sr) {
              existingMap.set(val.assemblyName.trim().toLowerCase(), val.sr);
            }
          });

          // Optional: Capture labour IDs if names match closely,
          // though typically labour is tightly coupled to the part index.
          labourArray.controls.forEach((ctrl) => {
            const val = ctrl.value;
            if (val.labourPartsName && val.sr) {
              existingLabourMap.set(val.labourPartsName.trim().toLowerCase(), val.sr);
            }
          });

          // 2. Clear existing rows
          while (assemblyArray.length !== 0) {
            assemblyArray.removeAt(0);
          }
          while (labourArray.length !== 0) {
            labourArray.removeAt(0);
          }

          aiParts.forEach((part: any, index: number) => {
            const prices = part.prices || {};
            const rowNumber = index + 1;

            const depValue = prices.DEPRECIATION || this.intimationDetails?.metalDep || '0';

            // ---------------------------------------------------------
            // 3. CHECK FOR MATCHING ID
            // ---------------------------------------------------------
            // If the new AI part name matches an old one, use the old SR.
            const partNameKey = (part.name || '').trim().toLowerCase();
            const preservedSr = existingMap.get(partNameKey) || '';
            const preservedLabourSr = existingLabourMap.get(partNameKey) || '';

            const partRow = this.fb.group({
              hsnCode: [''],
              assemblyName: [part.name || ''],
              partType: ['M'],
              depreciation: [depValue],
              estimated: [Number(prices.PRICE || 0).toFixed(2)],
              remarks: [part.damages ? part.damages.join(', ') : 'Allowed'],
              allowed: [Number(prices.PRICE || 0).toFixed(2)],
              gst: ['18%'],
              billSr: [rowNumber],
              withTaxwithTax: [this.calculateWithTax(prices.PRICE || 0, 18).toFixed(2)],
              depreciated: [0],
              assessed: [0],
              // Use preserved SR if found, otherwise empty (New)
              sr: [preservedSr],
              orderSr: [rowNumber],
              imt: ['No']
            });

            this.setupCalculationSubscriptions(partRow);
            this.calculateDepreciation(partRow);

            const labourRows = this.fb.group({
              orderSr: [rowNumber],
              // Use preserved Labour SR if found
              sr: [preservedLabourSr],
              labourhsnCode: [''],
              labourPartsName: [part.name || ''],
              remark: [part.damages ? part.damages.join(', ') : 'Allowed'],
              loaborEstimated: [Number(prices.LABOUR || 0).toFixed(2)],
              replace: [''],
              repair: [''],
              paintEstimate: [Number(prices.PAINT || 0)],
              allowed: [''],
              less: [''],
              comment: [''],
              labGst: [18],
              validators: this.atLeastOneFieldValidator()
            });

            this.setupLabourCalculationSubscriptions(labourRows);

            assemblyArray.push(partRow);
            labourArray.push(labourRows);
          });

          // Final sync to ensure everything is aligned
          this.updateCombinedSerialNumbers();
          this.calculateTotals();
        }
      },
      (error) => {
        console.error('Failed to fetch AI details:', error);
      }
    );
  }
  calculateWithTax(amount: number, gstPercent: number): number {
    return amount + (amount * gstPercent) / 100;
  }

  // Inpection document Upload page methods //


  getFormattedDocType(type: string): string {
    const map: any = {
      driving_license: 'DRIVING_LICENSE',
      photographs: 'PHOTOGRAPHS',
      re_inspection_report: 'RE_INSPECTION_REPORT',
      invoice: 'INVOICE',
      discharge_voucher: 'DISCHARGE_VOUCHER',
      workshop_estimate: 'WORKSHOP_ESTIMATE',
      other_document: 'OTHER_DOCUMENT'
    };

    return map[type?.toLowerCase()] || type?.toUpperCase();
  }


  getFileExtension(file: File): string {
    const name = file.name || '';
    return name.substring(name.lastIndexOf('.') + 1).toLowerCase();
  }

  uploadAndSubmit(file: any, doc: any) {

    const formData = new FormData();
    formData.append('file', file);
    formData.append('uploadType', 'document');
    formData.append('referenceNo', this.referenceNo);

    this.http.post(this.apiConstant.Save_File_Syste_Data_RefNo, formData)
      .subscribe({
        next: (res: any) => {

          const uploadedUuid = res.uuid;
          const now = new Date().toISOString();

          let finalName = doc.docName || doc.label;

          if (finalName === 'OTHER_DOCUMENT' && doc.otherDocName) {
            finalName = doc.otherDocName.toUpperCase();
          } else {
            finalName = finalName.toUpperCase();
          }

          finalName = finalName.replace(/\s+/g, '_');
          const extension = this.getFileExtension(file);
          const payload = {
            vehicleNumber: this.jsonPayLoadDocImage.vehicleNumber,
            insurenceGenId: this.jsonPayLoadDocImage.insurenceGenId,
            referenceNo: this.jsonPayLoadDocImage.referenceNo,
            companyGenId: this.companyGenId,
            images: [],
            video: [],
            documents: [
              {
                docUuid: uploadedUuid,
                docName: finalName,
                docType: extension,
                docUploadTime: now
              }
            ],
            action: 'submit'
          };

          this.service.postService(this.apiConstant.Upload_Media_File, payload)
            .subscribe({
              next: (submitRes: any) => {

                const returnedDoc = submitRes?.data?.documents?.[0];

                if (returnedDoc) {
                  doc.uuid = returnedDoc.docUuid?.trim();
                  doc.fileName = returnedDoc.docName;
                  doc.file = null;
                  doc.uploaded = true;
                }

                console.log("✅ Upload + Submit Done");
              },
              error: (err) => {
                console.error("❌ Submit failed", err);
              }
            });
        },
        error: (err) => {
          console.error("❌ Upload failed", err);
        }
      });
  }



  addInvoiceFile(doc: any) {
    doc.fileList.push({});
  }

  onInvoiceFileSelected(event: any, doc: any, index: number) {
    const file = event.target.files[0];
    if (!file) return;

    doc.fileList[index] = {
      file: file,
      name: file.name
    };

    event.target.value = '';
  }

  addOtherFile(doc: any) {
    doc.fileList.push({});
  }

  onOtherFileSelected(event: any, doc: any, index: number) {
    const file = event.target.files[0];
    if (!file) return;

    doc.fileList[index].file = file;
    doc.fileList[index].name = file.name;

    event.target.value = '';
  }

  submitOtherFile(doc: any, fileObj: any) {

    const inputName = fileObj.otherDocName;

    if (!inputName) {
      this.snackBar.open('Please enter document name', 'Close', { duration: 3000 });
      return;
    }

    // ✅ REGEX VALIDATION
    const isValid = /^[A-Za-z0-9_]+$/.test(inputName);

    if (!isValid) {
      this.snackBar.open(
        'Only letters, numbers and underscore (_) are allowed',
        'Close',
        { duration: 4000 }
      );
      return;
    }

    const formData = new FormData();
    formData.append('file', fileObj.file);
    formData.append('uploadType', 'document');
    formData.append('referenceNo', this.referenceNo);

    this.http.post(this.apiConstant.Save_File_Syste_Data_RefNo, formData)
      .subscribe({
        next: (res: any) => {

          const uuid = res.uuid;
          const now = new Date().toISOString();
          let finalName = doc.docName || doc.label;

          if (finalName === 'OTHER_DOCUMENT' && doc.otherDocName) {
            finalName = doc.otherDocName.toUpperCase();
          } else {
            finalName = finalName.toUpperCase();
          }

          finalName = finalName.replace(/\s+/g, '_');
          const extension = this.getFileExtension(fileObj.file);
          const payload = {
            vehicleNumber: this.jsonPayLoadDocImage.vehicleNumber,
            insurenceGenId: this.jsonPayLoadDocImage.insurenceGenId,
            referenceNo: this.jsonPayLoadDocImage.referenceNo,
            companyGenId: this.companyGenId,
            images: [],
            video: [],
            documents: [{
              docUuid: uuid,
              docName: finalName,
              docType: extension,
              docUploadTime: now
            }],
            action: 'submit'
          };

          this.service.postService(this.apiConstant.Upload_Media_File, payload)
            .subscribe(() => {
              fileObj.uuid = uuid;
              console.log("✅ Other document uploaded");
            });
        }
      });
  }



  submitInvoiceFile(doc: any, fileObj: any) {
    const formData = new FormData();
    formData.append('file', fileObj.file);
    formData.append('uploadType', 'document');
    formData.append('referenceNo', this.referenceNo);

    this.http.post(this.apiConstant.Save_File_Syste_Data_RefNo, formData)
      .subscribe({
        next: (res: any) => {

          const uuid = res.uuid;
          const now = new Date().toISOString();
          const extension = this.getFileExtension(fileObj.file);

          let finalName = doc.docName || doc.label;

          if (finalName === 'OTHER_DOCUMENT' && doc.otherDocName) {
            finalName = doc.otherDocName.toUpperCase();
          } else {
            finalName = finalName.toUpperCase();
          }
          const payload = {
            vehicleNumber: this.jsonPayLoadDocImage.vehicleNumber,
            insurenceGenId: this.jsonPayLoadDocImage.insurenceGenId,
            referenceNo: this.jsonPayLoadDocImage.referenceNo,
            companyGenId: this.companyGenId,
            images: [],
            video: [],
            documents: [{
              docUuid: uuid,
              docName: finalName,
              docType: extension,
              docUploadTime: now
            }],
            action: 'submit'
          };

          this.service.postService(this.apiConstant.Upload_Media_File, payload)
            .subscribe(() => {
              fileObj.uuid = uuid;
              console.log("✅ Invoice uploaded");
            });
        }
      });
  }

  removeInvoiceFile(doc: any, index: number) {
    const file = doc.fileList[index];

    if (file?.uuid) {
      const body = new HttpParams()
        .set('uuid', file.uuid)
        .set('referenceNo', this.referenceNo)
        .set('uploadType', 'document');

      this.http.post(
        this.apiConstant.deleteFileByReferenceNoAndUid,
        body.toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      ).subscribe({
        next: () => {
          console.log("✅ Deleted invoice file:", file.uuid);
          doc.fileList.splice(index, 1);
        },
        error: (err) => console.error("❌ Delete failed:", err)
      });

    } else {
      doc.fileList.splice(index, 1);
    }
  }

  loadInspectionDocumentsFromServer() {

    this.isLoadingDocuments = true;
    this.inspectionMediaItems = [];

    const insuranceGenId = localStorage.getItem('insurenceGenId');
    const vehicleNumber = localStorage.getItem('asset');
    const companyGenId = localStorage.getItem('companyGenId');
    const referenceNo = localStorage.getItem('referenceNo');

    if (!insuranceGenId || !vehicleNumber || !companyGenId || !referenceNo) {
      console.warn("❌ Missing required params");
      this.isLoadingDocuments = false;
      return;
    }

    const url =
      `${this.apiConstant.finalDocumentView}?companyGenId=${companyGenId}&insurenceGenId=${insuranceGenId}&vehicleNumber=${vehicleNumber}&requestFor=documents`;

    this.service.getService(url).subscribe({
      next: async (res: any) => {

        const documents = res?.data || [];

        const inspectionDocs = documents.filter((doc: any) =>
          /^[A-Z0-9_]+$/.test(doc.docName)
        );

        for (const file of inspectionDocs) {
          try {
            const fileRes: any = await lastValueFrom(
              this.service.getService(
                `${this.apiConstant.getFileByReferenceNoAndUid}?uuid=${file.docUuid}&referenceNo=${encodeURIComponent(referenceNo)}&uploadType=document`
              )
            );

            const base64Data = fileRes?.data?.base64Data;
            if (!base64Data) continue;

            const isPdf =
              file.docType?.toLowerCase() === 'pdf' ||
              file.docName?.toLowerCase().endsWith('.pdf');

            let mimeType = 'image/jpeg';

            if (file.docType?.toLowerCase() === 'png' || file.docName?.toLowerCase().endsWith('.png')) {
              mimeType = 'image/png';
            } else if (isPdf) {
              mimeType = 'application/pdf';
            }
            const previewUrl = isPdf
              ? 'assets/photo/image.png'
              : `data:${mimeType};base64,${base64Data}`;

            const actualUrl = `data:${mimeType};base64,${base64Data}`;

            this.inspectionMediaItems.push({
              uuid: file.docUuid,
              name: file.docName,
              documentType: file.docType,
              isPdf: isPdf,
              url: previewUrl,
              actualUrl: actualUrl
            });

          } catch (err) {
            console.error('❌ File fetch failed:', file.docUuid, err);
          }
        }

        this.isLoadingDocuments = false;
      },

      error: (err) => {
        console.error("❌ Error fetching documents:", err);
        this.isLoadingDocuments = false;
      }
    });
  }

  //kishore start of ocr
  // Navigate to OCR
  openOcrComponent() {
    this.router.navigate(['/ocr-upload']);
  }
  //kishore of vahan
  openVerificationDialog(type: 'DL' | 'RC' | 'Fitness'): void {
    const idValue = type === 'DL'
      ? this.driverParticularsForm.get('dlNo')?.value
      : this.vehicleForm.get('regNo')?.value;

    const dialogRef = this.dialog.open(TransportVerificationDialogComponent, {
      width: '550px',
      data: {
        type: type,
        id: idValue,
        dob: this.driverParticularsForm.get('dob')?.value,
        companyGenId: this.companyGenId
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.verifiedData) {
        this.patchVerificationData(type, result.verifiedData);
      }
    });
  }

  private patchVerificationData(type: string, apiData: any) {
    if (type === 'DL') {
      this.driverParticularsForm.patchValue({
        driverName: apiData.name,
        dlActive: 'Yes',
        dlRemark: `DL Verified: Issued at ${apiData.issuedAt}`
      });
    }
    else if (type === 'RC') {
      this.driverParticularsForm.patchValue({
        rcActive: 'Yes',
        rcRemark: `RC Verified: ${apiData.vehicleMake} ${apiData.vehicleModel}`
      });
      this.vehicleForm.patchValue({
        regOwner: apiData.name,
        chassisNo: apiData.chassisNo,
        motorNo: apiData.engineNo,
        fuel: apiData.fuelType
      });
    }
    else if (type === 'Fitness') {

      const parts = apiData.fitnessValidUpto.split('-');
      const expiryDate = new Date(+parts[2], +parts[1] - 1, +parts[0]);

      this.vehicleForm.patchValue({
        fitnessUpto: expiryDate,
        remark: `Fitness verified online. Valid upto: ${apiData.fitnessValidUpto}`
      });
    }

    this.snackBar.open(`${type} details updated successfully`, 'Close', { duration: 3000 });
  }


  //kishore start (savage calculation)
  // kishore start (savage calculation fixed)
  calculateSalvageCharges(): void {
    const metalAllowed = this.partTypeSummary['M']?.allowed || 0;
    const metalGst = this.partTypeSummary['M']?.gst || 0;

    // Base matches TL guidance exactly: (Allowed + GST)
    const salvageBase = metalAllowed + metalGst;

    const salvagePercent = Number(
      (this.finalconclusionForm.get('lessMetalParts')?.value || '0')
        .toString().replace('%', '').trim()
    );
    const salvageAmount = (salvageBase * salvagePercent) / 100;

    this.finalconclusionForm.patchValue({ salvageCharges: salvageAmount.toFixed(2) }, { emitEvent: false });
    this.updateNetLossOnly();
  }

  calculateAverageClause(): void {
    // Use the exact operational summary fields to determine real-time Gross Loss Assessed
    const allowedParts = this.totalGstSummary.allowed || 0;
    const gstParts = this.totalGstSummary.gst || 0;
    const depParts = this.totalGstSummary.dep || 0;
    const netLabour = Number(this.labourSummary?.netLabour || 0);
    const towing = Number(this.towingAmount || 0);

    const currentGrossLoss = (allowedParts + gstParts - depParts) + netLabour + towing;

    const averagePercent = Number(
      (this.finalconclusionForm.get('lessassessment')?.value || '0')
        .toString().replace('%', '').trim()
    );
    const averageClauseAmount = (currentGrossLoss * averagePercent) / 100;

    this.finalconclusionForm.patchValue({ averageClause: averageClauseAmount.toFixed(2) }, { emitEvent: false });
    this.updateNetLossOnly();
  }

 
updateNetLossOnly(): void {
  const lossDetails = this.lossDetailsForms || {};

  const allowedParts = Number(lossDetails.gstSummaryAllowedPart) || 0;
  const gstParts = Number(lossDetails.gstSummaryGstPart) || 0;
  const depParts = Number(lossDetails.gstSummaryDepPart) || 0;
  const dep50Percent = Number(lossDetails.dep50Percent) || 0;
  const netLabour = Number(lossDetails.totalLabourAmount) || 0;
  const towing = Number(lossDetails.towingAmount) || 0;

  const grossLoss =
    allowedParts + gstParts - depParts +
    dep50Percent + netLabour + towing;

  const salvage =
    Number(this.finalconclusionForm.get('salvageCharges')?.value) || 0;
  const averageClause =
    Number(this.finalconclusionForm.get('averageClause')?.value) || 0;
  const compulsoryClause =
    Number(this.finalconclusionForm.get('compulsoryClause')?.value) || 0;
  const otherDeductibles =
    Number(this.finalconclusionForm.get('otherDeductibles')?.value) || 0;

  const netLoss = Math.max(
    0,
    grossLoss - salvage - averageClause -
    compulsoryClause - otherDeductibles
  );

  this.netLossValue = netLoss.toFixed(2);

  this.finalconclusionForm.patchValue(
    { netLossValue: this.netLossValue },
    { emitEvent: false }
  );

  const totalDep = depParts + dep50Percent;
  this.netLossValueWithDep = (netLoss + totalDep).toFixed(2);

  this.cdr.detectChanges();
}


  // kishore end
  //kishore end  (savage calculation)
  //kishore end of vahan


  async downloadExcelTemplate() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Assessment', {
      views: [{ state: 'frozen', xSplit: 0, ySplit: 1 }]
    });

    const headers = [
      'hsn', 'partsName', 'type', 'estimated',
      'remarks', 'allowed', 'gstRate', 'billSr'
    ];


    const headerRow = worksheet.addRow(headers);


    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE6A06C' }
      };
      cell.font = {
        bold: true,
        color: { argb: 'FFFFFFFF' },
        size: 12
      };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };


      cell.protection = { locked: true };
    });


    worksheet.columns = [
      { width: 15 }, { width: 30 }, { width: 10 }, { width: 15 },
      { width: 20 }, { width: 15 }, { width: 12 }, { width: 10 }
    ];


    for (let i = 2; i <= 1000; i++) {
      const row = worksheet.getRow(i);
      for (let j = 1; j <= headers.length; j++) {
        row.getCell(j).protection = { locked: false };
      }
    }


    await worksheet.protect('1234', {
      selectLockedCells: true,
      selectUnlockedCells: true,
      formatCells: true,
      insertRows: true,
      deleteRows: true
    });


    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, 'Private_Vehicle_Template.xlsx');
  }

  // Open File Picker for Import
  openImportDialog() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx, .xls';
    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        this.processImportedData(jsonData);
      };
      reader.readAsArrayBuffer(file);
    };
    input.click();
  }

  private processImportedData(importedRows: any[]) {
    if (!importedRows || importedRows.length === 0) return;

    const rowsArray = this.assemblies;
    const labourArray = this.labourList;

    for (let i = rowsArray.length - 1; i >= 0; i--) {
      const uiRow = rowsArray.at(i).value;
      const isBlank = !uiRow.assemblyName && (!uiRow.estimated || parseFloat(uiRow.estimated) === 0);

      if (isBlank) {
        rowsArray.removeAt(i);
        if (labourArray.length > i) {
          labourArray.removeAt(i);
        }
      }
    }

    importedRows.forEach((row) => {
      let rawGst = row.gstRate;
      let gstValue: string;

      if (rawGst === null || rawGst === undefined || rawGst === '') {
        gstValue = '18%';
      } else {
        let cleanGst = rawGst.toString().trim().replace('%', '');
        let numGst = parseFloat(cleanGst);
        if (numGst > 0 && numGst < 1) {
          numGst = numGst * 100;
        }
        gstValue = numGst + '%';
      }

      const nextSrNo = rowsArray.length + 1;

      const newRow = this.fb.group({
        orderSr: [nextSrNo],
        hsnCode: [row.hsn || row.hsnCode || ''],
        assemblyName: [row.partsName || row.assemblyName || ''],
        partType: [row.type || row.partType || 'M'],
        depreciation: [row.dep || row.depreciation || '0'],
        estimated: [Number(parseFloat(row.estimated) || 0).toFixed(2)],
        remarks: [row.remarks || 'Allowed'],
        allowed: [Number(parseFloat(row.allowed) || 0).toFixed(2)],
        gst: [gstValue],
        billSr: [row.billSr !== null && row.billSr !== undefined ? row.billSr : ''],
        imt: [row.imt || 'No'],
        withTaxwithTax: [Number(parseFloat(row['With Tax'] || row.withTaxwithTax) || 0).toFixed(2)],
        depreciated: [Number(parseFloat(row['Depreciated'] || row.depreciated) || 0).toFixed(2)],
        assessed: [Number(parseFloat(row['Assessed'] || row.assessed) || 0).toFixed(2)],
        selected: [false]
      });

      this.setupCalculationSubscriptions(newRow);
      rowsArray.push(newRow);

      const labourRow = this.fb.group({
        orderSr: [nextSrNo],
        sr: [''],
        labourhsnCode: [row.hsn || row.hsnCode || ''],
        labourPartsName: [row.partsName || row.assemblyName || ''],
        remark: ['Not Allowed'],
        loaborEstimated: [''],
        replace: [''],
        repair: [''],
        paintEstimate: [0],
        allowed: [''],
        less: [''],
        comment: [''],
        labGst: [18]
      });

      this.labourList.push(labourRow);
      const insertedIndex = rowsArray.length - 1;

      this.onPartTypeChange(
        { target: { value: row.type || row.partType || 'M' } } as any,
        insertedIndex
      );
    });

    // 3. Final refresh of calculations and sequence
    this.calculateTotals();
    this.updateCombinedSerialNumbers();

    this.dialog.open(ConfirmDialogComponent, {
      data: { action: 'success', message: `Imported ${importedRows.length} rows successfully.` }
    });
  }
  //kishore end of ocr

  submitInspectionDocument(doc: any) {

    if (doc.type === 'INVOICE' && doc.fileList?.length) {
      doc.fileList.forEach((file: any) => {
        this.uploadAndSubmit(file, doc);
      });
    }
    else if (doc.file) {
      this.uploadAndSubmit(doc.file, doc);
    }
  }

  toggleInspectionSelection(item: any, event: any) {
    if (event.target.checked) {
      this.selectedInspectionItems.push(item);
    } else {
      this.selectedInspectionItems =
        this.selectedInspectionItems.filter(i => i !== item);
    }
  }

  openInspectionMedia(index: number) {
    console.log("CLICK WORKING", index);

    const item = this.inspectionMediaItems[index];
    console.log("ITEM:", item);

    if (item.isPdf) {

      const byteCharacters = atob(item.actualUrl.split(',')[1]);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);

      const blob = new Blob([byteArray], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);

      window.open(blobUrl, '_blank');

      return;
    }

    this.modalContent = {
      type: 'image',
      url: item.actualUrl
    };

    this.currentIndex = index;
    this.isModalOpen = true;
  }

  downloadInspectionMedia(item: any) {

    const fileUrl = item.isPdf ? item.actualUrl : item.url;

    const link = document.createElement('a');
    link.href = fileUrl;

    link.download = item.name || (item.isPdf ? 'document.pdf' : 'image.jpg');

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }



  onInspectionDocumentSelected(event: any, doc: any) {

    let finalName = doc.docName || doc.label;

    if (finalName === 'OTHER_DOCUMENT' && doc.otherDocName) {
      finalName = doc.otherDocName.toUpperCase();
    } else {
      finalName = finalName.toUpperCase();
    }

    finalName = finalName.replace(/\s+/g, '_');
    const files = event.target.files;
    if (!files || files.length === 0) return;

    if (doc.type === 'INVOICE') {

      doc.fileList = doc.fileList || [];

      for (let file of files) {
        const alreadyExists = doc.fileList.some((f: any) => f.name === finalName);
        if (alreadyExists) continue;

        doc.fileList.push({
          file: file,
          name: finalName,
          uuid: ''
        });
      }

      doc.fileName = doc.fileList.map((f: any) => f.name).join(', ');
    }

    else {
      const file = files[0];
      if (!file) return;

      if (doc.uuid) {

        const oldUuid = doc.uuid;
        this.deleteInspectionDocument(doc);

        setTimeout(() => {
          if (!doc.uuid || doc.uuid === oldUuid) {
            doc.file = file;
            doc.fileName = finalName;
            doc.uploaded = false;
          }
        }, 300);

        event.target.value = '';
        return;
      }

      doc.file = file;
      doc.fileName = finalName;
      doc.uploaded = false;
    }

    event.target.value = '';
  }

  deleteInspectionDocument(doc: any) {

    if (doc.url) {

      this.inspectionMediaItems =
        this.inspectionMediaItems.filter(item => item.uuid !== doc.uuid);

      const body = new HttpParams()
        .set('uuid', doc.uuid)
        .set('referenceNo', this.referenceNo)
        .set('uploadType', 'document');

      this.http.post(
        this.apiConstant.deleteFileByReferenceNoAndUid,
        body.toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      ).subscribe();

      return;
    }

    if (doc.type === 'INVOICE' && doc.fileList?.length) {

      doc.fileList.forEach((file: any) => {
        if (!file.uuid) return;

        const body = new HttpParams()
          .set('uuid', file.uuid)
          .set('referenceNo', this.referenceNo)
          .set('uploadType', 'document');

        this.http.post(
          this.apiConstant.deleteFileByReferenceNoAndUid,
          body.toString(),
          { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        ).subscribe();
      });

      doc.fileList = [];
      doc.fileName = '';
      doc.uuid = '';
      return;
    }

    if (!doc.uuid) {
      doc.file = null;
      doc.fileName = '';
      return;
    }

    const body = new HttpParams()
      .set('uuid', doc.uuid)
      .set('referenceNo', this.referenceNo)
      .set('uploadType', 'document');

    this.http.post(
      this.apiConstant.deleteFileByReferenceNoAndUid,
      body.toString(),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    ).subscribe({
      next: () => {
        doc.file = null;
        doc.fileName = '';
        doc.uuid = '';
        doc.fileList = [];

        if (doc.type === 'OTHER_DOCUMENT') {
          doc.otherDocName = '';
        }
      }
    });
  }

  removeOtherFile(doc: any, index: number) {
    const file = doc.fileList[index];

    if (file?.uuid) {
      const body = new HttpParams()
        .set('uuid', file.uuid)
        .set('referenceNo', this.referenceNo)
        .set('uploadType', 'document');

      this.http.post(
        this.apiConstant.deleteFileByReferenceNoAndUid,
        body.toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      ).subscribe({
        next: () => {
          console.log("✅ Deleted other doc:", file.uuid);
          doc.fileList.splice(index, 1);
        },
        error: (err) => console.error("❌ Delete failed:", err)
      });

    } else {
      doc.fileList.splice(index, 1);
    }
  }

  // loadSingleInspectionDocument(doc: any) {
  //   if (!this.referenceNo || !doc.uuid) return;

  //   const url = `${this.apiConstant.getFileByReferenceNoAndUid}?uuid=${encodeURIComponent(doc.uuid)}&referenceNo=${encodeURIComponent(this.referenceNo)}&uploadType=document`;

  //   this.service.getService(url).subscribe({
  //     next: (res: any) => {

  //       const returnedDoc = res?.data?.documents?.[0];

  //       if (returnedDoc?.docUuid) {
  //         doc.uuid = returnedDoc.docUuid.trim();
  //         doc.fileName = returnedDoc.docName;
  //         doc.docName = returnedDoc.docName;

  //         if (doc.docName === 'OTHER_DOCUMENT') {
  //           doc.otherDocName = returnedDoc.docName;
  //         }
  //       }
  //     },
  //     error: (err) => console.error("Error fetching document", err)
  //   });
  // }

  // loadInspectionDocuments() {
  //   if (!this.referenceNo) return;

  //   this.inspectionDocuments.forEach(doc => {
  //     if (doc.uuid) this.loadSingleInspectionDocument(doc);
  //   });
  // }

  // generateInspectionFileName(fileName: string, docType: string): string {
  //   const name = fileName.substring(0, fileName.lastIndexOf('.'));
  //   const ext = fileName.substring(fileName.lastIndexOf('.'));
  //   return `${name}_${docType}${ext}`;
  // }
  // }
  // Optional helper (if your backend gives only filenames)
  // async getImageUrl(imgUuid: string): Promise<string> {
  //   const request = `{imgUuid}&referenceNo=${this.referenceNo}&uploadType=aiResources`;

  //   const res: any = this.service.getService1(this.apiConstant.getFileRestore, request).toPromise();

  //   if (res?.data?.base64Data) {
  //     return `data:image/png;base64,${res.data.base64Data}`;
  //   } else {
  //     return '';
  //   }
  // }
  // Change -- Aman -- End -- 03-11-2025

  getLicenceTypes() {
    this.service.getService(this.apiConstant.Get_Licence_Types)
      .subscribe((res: any) => {
        if (res.httpStatus === 'OK') {

          this.licenceTypeFullData = res.data;
          this.licenceTypeOptions = res.data.map((x: any) => x.licenseType);

          console.log("Licence Types:", this.licenceTypeOptions);
        }
      });
  }

  toggleSelectAllParts(event: any): void {

    this.selectAllParts = event.target.checked;

    console.log("Select All Parts:", this.selectAllParts);

    this.assemblies.controls.forEach((control: any) => {

      control.patchValue({
        selected: this.selectAllParts
      }, { emitEvent: false });

    });

    console.log("Assemblies:", this.assemblies.value);

  }

  onPartRowSelectionChange(): void {

    this.selectAllParts = this.assemblies.controls.every(
      (control: any) => control.get('selected')?.value === true
    );

  }



  //kishore start
  deleteSelectedPartsRows(): void {
    const selectedIds: number[] = [];
    const selectedIndices: number[] = [];

    // 1. Identify selected rows
    this.assemblies.controls.forEach((control: any, index: number) => {
      if (control.get('selected')?.value === true) {
        const sr = control.get('sr')?.value;
        if (sr) selectedIds.push(sr);
        selectedIndices.push(index);
      }
    });

    // 2. Warning if nothing is selected
    if (selectedIndices.length === 0) {
      this.dialog.open(ConfirmDialogComponent, {
        width: '400px',
        data: {
          action: 'warning',
          message: 'Please select at least one row to delete.'
        }
      });
      return;
    }

    // 3. Confirmation Dialog
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        action: 'delete',
        message: `Are you sure you want to delete ${selectedIndices.length} selected row(s)?`
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        // 4. API Call if rows exist in Database
        if (selectedIds.length > 0) {
          const apiUrl = `${this.apiConstant.Delete_Labour_Part_list_Entery}idList=${selectedIds}&insurenceGenId=${this.insurenceGenId}`;

          this.service.deleteService(apiUrl).subscribe({
            next: (res: any) => {
              // Remove from UI
              this.performUiCleanup(selectedIndices);

              // 5. SUCCESS POPUP (Matching the commercial style)
              this.dialog.open(ConfirmDialogComponent, {
                width: '400px',
                data: {
                  action: 'success',
                  message: 'Selected rows deleted successfully'
                }
              });
            },
            error: (err) => {
              this.openConfirmationPopup('error', 'Server error: Failed to delete data.');
            }
          });
        } else {
          // Just remove from UI if they are new unsaved rows
          this.performUiCleanup(selectedIndices);
        }
      }
    });
  }

  /** * Helper method to clean up FormArrays and recalculate
   */
  private performUiCleanup(indices: number[]) {
    // Sort descending to prevent index shifting while removing
    indices.sort((a, b) => b - a).forEach(index => {
      this.assemblies.removeAt(index);
      if (this.labourList.length > index) {
        this.labourList.removeAt(index);
      }
    });

    this.selectAllParts = false;
    this.calculateTotals();
    this.updateCombinedSerialNumbers();
    // Refresh data from server to ensure sync
    this.getSurveyWizardDetails();
  }

  private removeRowsFromUI(indices: number[]) {

    indices.sort((a, b) => b - a).forEach(index => {
      this.assemblies.removeAt(index);
      if (this.labourList.length > index) {
        this.labourList.removeAt(index);
      }
    });

    this.selectAllParts = false;
    this.calculateTotals();
    this.updateCombinedSerialNumbers();
  }

  //kishore end

  selectInputValue(event: any): void {
    setTimeout(() => {
      event.target.select();
    });
  }

  focusCell(row: number, col: number, direction: number = 1): void {

    const maxCol = 13;

    while (col >= 0 && col <= maxCol) {

      const element = document.querySelector(
        `[data-row="${row}"][data-col="${col}"]`
      ) as HTMLElement;

      if (
        element &&
        !element.hasAttribute('readonly') &&
        !element.hasAttribute('disabled')
      ) {

        const tagName = element.tagName.toLowerCase();

        const isEditable =
          tagName === 'input' ||
          tagName === 'textarea' ||
          tagName === 'select' ||
          element.getAttribute('contenteditable') === 'true';

        if (isEditable) {

          element.focus();

          setTimeout(() => {

            if (
              element instanceof HTMLInputElement ||
              element instanceof HTMLTextAreaElement
            ) {
              element.select();
            }

          });

          return;
        }
      }

      col += direction;
    }
  }

  onPaste(event: ClipboardEvent): void {

    const pastedText =
      event.clipboardData?.getData('text');

    console.log('Pasted:', pastedText);
  }

}

// Utility to convert base64 to Blob
function base64ToBlob(base64: string, contentType: string = 'application/pdf'): Blob {
  const byteCharacters = atob(base64);
  const byteArrays: Uint8Array[] = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);

    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }

    byteArrays.push(new Uint8Array(byteNumbers));
  }

  return new Blob(byteArrays, { type: contentType });

}
function getMimeType(extension: string): string {
  switch (extension.toLowerCase()) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'pdf':
      return 'application/pdf';
    case 'mp4':
      return 'video/mp4';
    default:
      return 'application/octet-stream';
  }




}


