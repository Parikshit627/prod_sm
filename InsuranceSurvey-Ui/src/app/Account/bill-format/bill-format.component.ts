import { Component, ElementRef, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatDialog } from '@angular/material/dialog';
import { Router, ActivatedRoute } from '@angular/router';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';
import { InsurerListComponent } from 'src/app/Pages/insurer-list/insurer-list.component';
import { APP_CONSTANTS } from 'src/app/Constants/app-constant';

@Component({
  selector: 'app-bill-format',
  templateUrl: './bill-format.component.html',
  styleUrls: ['./bill-format.component.scss']
})
export class BillFormatComponent implements OnInit {
  apiConstant = API_PATH;
  appConstant = APP_CONSTANTS;
  services: string[] = [];
  today: Date = new Date();
todayStr: string = new Date().toISOString().split('T')[0]; // 'YYYY-MM-DD' for max attr
isEditingDate: boolean = false;
  invoiceForm!: FormGroup;
  showInvoiceBox: boolean = true;
  referenceNumber: string = '';
  insurerName: string = '';
  insurerAbbreviation: string = '';
  userCompanyCode: string = '';
  pan: string = '';
  gst: string = '';
  refrenceNo: string = '';
  policyType: string = '';
  policyStartDate: string = '';
  claimNo: string = '';
  dateOfloss: string = '';
  userId: string | null = localStorage.getItem('userName') || '';
  fileData: string | null = null;
  deputingOfficCode: string = '';
  underwritingOfficeCode: string = '';
  claimProcessdata: any = null;
  underWrittingData: any = null;
  insuredName: string = '';
  Igst: boolean = false;
  sgstRate: number = 9;
  cgstRate: number = 9;
  igstRate: number = 18;
  companyGenId: string | null = localStorage.getItem('companyGenId') || 'default-company';
  filteredRefrence: any[] = [];
  filteredSubject: any[] = [];
  billToOption: string = 'Deputing-office';
  shippedToOption: string = 'Deputing-office';
  selectedLetterType: string = 'Bill Invoice';
  selectedInsurance: any = null;
  selectedConsignee: any = null;
  invoiceHeading: string = 'TAX INVOICE';
  defaultItems = [
    {
      description: 'Professional Fees',
      hsn: '9971',
      qty: 1,
      price: '',
      taxable: 0,
      gstRate: '18',
      gst: 0,
      total: 0,
      selectedAmountType: '',
      remark: '',
      showRemark: false,
      isDefault: true,
      isLocked: false
    },
    {
      description: 'Conveyance Charges',
      hsn: '9971',
      qty: 1,
      price: '',
      taxable: 0,
      gstRate: '18',
      gst: 0,
      total: 0,
      remark: '',
      showRemark: false,
      isDefault: true,
      isLocked: false
    },
    {
      description: 'Photo Charges',
      hsn: '9971',
      qty: 1,
      price: '',
      taxable: 0,
      gstRate: '18',
      gst: 0,
      total: 0,
      remark: '',
      showRemark: false,
      isDefault: true,
      isLocked: false
    }
  ];
  items: any[] = [];
  currentStatus: any;
  insurenceGenId: any;
  idvAmount: any = '';
  vehicleType: any = '';
  assessedAmount: any = '';
  estimatedAmount: any = '';
  branch: string = '';
  @ViewChild('pdfTable', { static: false }) pdfTable!: ElementRef;
  isExistingInvoice = false;
  invoiceData = {
    logoUrl: 'assets/logo.png',
    qrCodeUrl: 'assets/qr.png',
    consigner: {
      name: '',
      address: '',
      email: '',
      contact: '',
      phone: '',
      gstin: '',
      state: '',
      stateCode: ''
    },
    invoiceNo: '',
    date: '',
    receiverCompanies: [''],
    receiver: {
      address: '',
      pan: '',
      stateCode: ''
    },
    consigneeCompanies: [''],
    consignee: {
      address: '',
      gstin: '',
      stateCode: ''
    },
    estimate: 150000,
    assessment: 75000,
    paymentInfo: ', ',
    subtotal: 0,
    sgst: 0,
    cgst: 0,
    igst: 0,
    totalValue: 0,
    roundoff: 0,
    totalValueWords: 'Zero'
  };
  surveyor: string = '';
  asset: string = '';
  reportRef: string = '';
  logoImage: string = 'assets/Act_logo/letterhead.webp'; // Default image path
  registeredData: any;
  companyData: any;
  //abhi start
  bankAccounts: any[] = [];
selectedBankAccount: any = null;
showBankAccountSelector: boolean = false;
//abhi end
  remark: string = '';
  isPrinting: boolean = false;
  regAbbreviation: any;

  constructor(
    private fb: FormBuilder,
    private route: Router,
    private service: CommonService,
    private dialog: MatDialog,
    private routes: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) { }

  reportRefFlag = false;
  subjectMatter: any;
  fullName: any;
  logoUUID: any;
  userName: any;
  surveyors: any


  ngOnInit(): void {
    this.fullName = localStorage.getItem('fullName');
    this.logoUUID = localStorage.getItem('logoUUID');
    this.userName = localStorage.getItem('userName');
    this.surveyors = localStorage.getItem('surveyor');

    this.services = localStorage.getItem('service')?.split(',') || [];



    const request = this.userName + '&companyRegGenId=' + this.companyGenId;
    this.service.getService(this.apiConstant.Get_Registration_Details, request).subscribe((res: any) => {
      if (res.httpStatus == "OK") {
        this.registeredData = res.data.registered;
        console.log(this.registeredData, 'wehgui')
        this.companyData = res.data.companyRegistered;
        //abhi start
        this.bankAccounts = this.buildBankAccounts(res.data);

this.selectedBankAccount = this.bankAccounts.length > 0
  ? this.bankAccounts[0]
  : null;
  //abhi end
        this.applyZeroGstIfNoConsignerGst();
        this.loadInvoiceData();

        if (this.services.includes(this.appConstant.featureCode.invoice_heading) && this.registeredData?.invoiceHeading?.trim()) {
          this.invoiceHeading = this.registeredData.invoiceHeading;
          console.log(this.invoiceHeading, 'invoiceHeading');
        }
      }
    });

    



    this.createForm();
    // this.generateInvoiceNumber();
    this.generateCurrentDate();

    this.routes.queryParams.subscribe(params => {
      this.reportRef = params['reportRef'] || '';
      this.subjectMatter = params['subjectMatter'] || '';
      this.referenceNumber = this.reportRef;
      this.invoiceForm.patchValue({ referenceNumber: this.reportRef });

      //this.loadInvoiceData();
    });

    if (this.reportRef != '') {
      this.isPdfSaved = true;
    }

    this.regAbbreviation = localStorage.getItem('regAbbreviation') || '';
    if (this.logoUUID) {
      const request = `${this.logoUUID}&regAbbreviation=${this.regAbbreviation}&uploadType=logo`;
      this.service.getService(this.apiConstant.GET_File_Syste_Data_RegAbbreviation, request).subscribe(
        (response: any) => {
          if (response?.base64Data) {
            const base64String = response.base64Data;
            const blob = base64ToBlob(base64String, 'image/jpeg');
            const reader = new FileReader();
            reader.onload = () => {
              this.logoImage = reader.result as string;
              console.log('Logo image loaded:', this.logoImage);
            };
            reader.readAsDataURL(blob);
          }
        },
        (error) => {
          console.error(`Error fetching base64 for logoUUID ${this.logoUUID}:`, error);
        }
      );
    } else {
      console.warn('No logoUUID found in localStorage. Using default image.');
    }

    this.items = [
      ...this.defaultItems
    ];
  }




  createForm() {
    this.invoiceForm = this.fb.group({
      referenceNumber: [this.reportRef || '', Validators.required],
      subjectMatter: ['', Validators.required],
      billToOption: [this.billToOption, Validators.required],
      shippedToOption: [this.shippedToOption, Validators.required]
    });
    this.showInvoiceBox = true;
    this.updateSummary();
  }

  async loadInvoiceData() {
    try {
      // if (this.reportRef && this.reportRef !== '') {
      //   await this.fetchRefrenceNoSubjectMatterData(this.reportRef, '');
      // } else {
      await this.ViewDetailsAccountDashboardData();
      // }
      this.findIgst();
    } catch (error) {
      console.error('Error loading invoice data:', error);
      this.initializeDefaults();
      this.findIgst();
    }
  }

  addRow() {
    this.items.push({
      description: '',
      hsn: '',
      qty: 1,
      price: '',
      taxable: '',
      gstRate: '18',
      gst: '',
      total: '',
      remark: '',
      showRemark: false,
      isDefault: false,
      isLocked: false
    });
    this.updateSummary();
  }

  removeRow(index: number) {
    if (this.items[index].isDefault) return;
    if (this.items.length > 1) {
      this.items.splice(index, 1);
      this.updateSummary();

      if (this.refrenceNo != '') {
        const sNo = index.toString();
        this.deleteItem(this.refrenceNo, this.companyGenId || '', sNo);
      }
    }
  }

  toggleRemark(item: any) {
    item.showRemark = !item.showRemark;
    if (item.showRemark) {
      setTimeout(() => this.autoGrowAll(), 0);
    }
  }

  autoGrow(event: Event) {
    const el = event.target as HTMLTextAreaElement;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }

  autoGrowAll() {
    document.querySelectorAll<HTMLTextAreaElement>('.description-remark').forEach(el => {
      el.style.height = 'auto';
      el.style.height = el.scrollHeight + 'px';
    });
  }
  calculateRow(index: number) {
    const item = this.items[index];
    item.taxable = (item.qty || 0) * (item.price || 0);
    item.gst = item.taxable * (parseFloat(item.gstRate || '18') / 100);
    item.total = item.taxable + item.gst;
    this.updateSummary();
  }

  formatPrice(item: any): void {
    if (item.price !== null && item.price !== undefined && item.price !== '') {
      const num = parseFloat(item.price);
      item.price = isNaN(num) ? 0 : num.toFixed(2);
    }
  }

  getTotalQty(): number {
    return this.items.reduce((sum, item) => sum + (item.qty || 0), 0);
  }

  getTotalPrice(): number {
    return this.items.reduce((sum, item) => sum + (item.price || 0), 0);
  }

  getTotalTaxableAmount(): number {
    return this.items.reduce((sum, item) => sum + (item.taxable || 0), 0);
  }

  getTotalGST(): number {
    return this.items.reduce((sum, item) => sum + (item.gst || 0), 0);
  }

  getTotalAmount(): number {
    return this.items.reduce((sum, item) => sum + (item.total || 0), 0);
  }
  get receiverGstn(): string {
    if (this.billToOption === 'Deputing-office') {
      return this.claimProcessdata?.gstn || '';
    } else if (this.billToOption === 'Underwriting-office') {
      return this.underWrittingData?.gstn || '';
    } else {
      // Insured case - agar receiver ka gstin field ho to yahan use karo
      return (this.invoiceData.receiver as any)?.gstin || '';
    }
  }
  updateSummary() {
    this.invoiceData.subtotal = this.getTotalTaxableAmount();
    this.invoiceData.sgst = this.Igst ? 0 : this.invoiceData.subtotal * (this.sgstRate / 100);
    this.invoiceData.cgst = this.Igst ? 0 : this.invoiceData.subtotal * (this.cgstRate / 100);
    this.invoiceData.igst = this.Igst ? this.invoiceData.subtotal * (this.igstRate / 100) : 0;
    this.invoiceData.totalValue = this.invoiceData.subtotal + (this.Igst ? this.invoiceData.igst : this.invoiceData.sgst + this.invoiceData.cgst);
    this.invoiceData.roundoff = Math.round(this.invoiceData.totalValue) - this.invoiceData.totalValue;
    this.invoiceData.totalValue = Math.round(this.invoiceData.totalValue);
    this.invoiceData.totalValueWords = this.numberToWords(this.invoiceData.totalValue);
    console.log(`Tax Summary - Subtotal: ${this.invoiceData.subtotal}, SGST: ${this.invoiceData.sgst}, CGST: ${this.invoiceData.cgst}, IGST: ${this.invoiceData.igst}, Total: ${this.invoiceData.totalValue}, Igst Flag: ${this.Igst}`);
  }
  numberToWords(num: number): string {
    if (num === 0) return 'Zero Rupees';
    const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const thousands = ['', 'Thousand', 'Lakh', 'Crore'];

    const convertLessThanThousand = (n: number): string => {
      if (n === 0) return '';
      if (n < 10) return units[n];
      if (n < 20) return teens[n - 10];
      if (n < 100) return `${tens[Math.floor(n / 10)]} ${units[n % 10]}`.trim();
      return `${units[Math.floor(n / 100)]} Hundred ${convertLessThanThousand(n % 100)}`.trim();
    };

    const parts: string[] = [];
    let i = 0;
    while (num > 0) {
      if (i === 0 || i === 1) {
        const chunk = num % 1000;
        if (chunk > 0) parts.unshift(`${convertLessThanThousand(chunk)} ${thousands[i]}`.trim());
        num = Math.floor(num / 1000);
      } else if (i === 2 || i === 3) {
        const chunk = num % 100;
        if (chunk > 0) parts.unshift(`${convertLessThanThousand(chunk)} ${thousands[i]}`.trim());
        num = Math.floor(num / 100);
      }
      i++;
    }
    return parts.length > 0 ? `${parts.join(' ')} Rupees` : 'Zero Rupees';
  }

  // findIgst(): void {
  //   const consignerStateCode = String(this.companyData.stateCode || '').padStart(2, '0');
  //   let receiverStateCode: string;

  //   console.log(`findIgst called with billToOption: ${this.billToOption}`);
  //   console.log(`Consigner State Code: ${consignerStateCode}`);

  //   if (this.billToOption === 'Deputing-office' && this.claimProcessdata?.state_code) {
  //     receiverStateCode = String(this.claimProcessdata.state_code).padStart(2, '0');
  //     console.log(`Deputing-office selected, Receiver State Code: ${receiverStateCode}`);
  //   } else if (this.billToOption === 'Underwriting-office' && this.underWrittingData?.state_code) {
  //     receiverStateCode = String(this.underWrittingData.state_code).padStart(2, '0');
  //     console.log(`Underwriting-office selected, Receiver State Code: ${receiverStateCode}`);
  //   } else if (this.billToOption === 'Insured' && this.invoiceData.receiver?.stateCode) {
  //     receiverStateCode = String(this.invoiceData.receiver.stateCode).padStart(2, '0');
  //     console.log(`Insured selected, Receiver State Code: ${receiverStateCode}`);
  //   } else {
  //     receiverStateCode = consignerStateCode;
  //     console.warn(`Receiver state code not available for ${this.billToOption}. Defaulting to consigner state code: ${receiverStateCode}`);
  //     this.openConfirmationPopup('warning', `Receiver state code not available for ${this.billToOption}. Defaulting to consigner state (${this.invoiceData.consigner.state}) for tax calculation.`);
  //   }
  // console.log( this.billToOption+receiverStateCode + "recievercode and con"+ consignerStateCode);
  //   // Change -- Aman -- Start
  //   if(consignerStateCode != receiverStateCode){
  //     this.Igst = true;
  //   };
  //    // Change -- Aman -- End
  //   console.log(`IGST calculation: ${consignerStateCode} !== ${receiverStateCode} => Igst = ${this.Igst}`);

  //   const validStateCodes = ['', '09', '27', '33', '29', '24'];
  //   if (!validStateCodes.includes(consignerStateCode) || !validStateCodes.includes(receiverStateCode)) {
  //     console.warn(`Invalid state code detected - Consigner: ${consignerStateCode}, Receiver: ${receiverStateCode}`);
  //     // this.openConfirmationPopup('warning', 'Invalid state code detected. Please verify the consigner or receiver address.');
  //   }

  //   this.updateSummary();
  // }
  private async loadExistingInvoiceOfficeData(): Promise<void> {
  try {
    const referenceNumber =
      this.invoiceForm.get('referenceNumber')?.value ||
      this.refrenceNo ||
      this.referenceNumber;

    if (!referenceNumber) {
      console.warn('Reference number not available for existing invoice');
      return;
    }

    // SAME API used by NEW INVOICE
    const queryParams =
      `referenceNumber=${encodeURIComponent(referenceNumber)}` +
      `&subjectMatter=` +
      `&companyRegGenId=${this.companyGenId}`;

    const res: any = await this.service
      .getService(
        this.apiConstant.Report_Search_Refrence_Subject_Matter,
        queryParams
      )
      .toPromise();

    console.log(
      'Existing Invoice - Reference API Response:',
      res
    );

    if (res?.httpStatus !== 'OK' || !res?.data) {
      console.warn(
        'Reference data not found for existing invoice'
      );
      return;
    }

    // Get BOTH office codes from the SAME reference API
    this.deputingOfficCode =
      res.data.deputingOfficeCode || '';

    this.underwritingOfficeCode =
      res.data.underwritingOfficeCode || '';

    // -----------------------------------------
    // SAME API used by NEW INVOICE
    // Deputing Office
    // -----------------------------------------
    if (this.deputingOfficCode) {
      const deputeRes: any = await this.service
        .getService(
          this.apiConstant.Basic_Office_Code,
          this.deputingOfficCode
        )
        .toPromise();

      console.log(
        'Existing Invoice - Deputing Office API:',
        deputeRes
      );

      if (
        deputeRes?.httpStatus === 'OK' &&
        deputeRes?.data?.length
      ) {
        const data = deputeRes.data[0];

        this.claimProcessdata = {
          office_name: data.office_name || '',
          office_code: data.office_code || '',
          address: data.address || '',
          city: data.city || '',
          state: data.state || '',
          pincode: data.pincode || '',
          gstn: data.gstn || '',
          state_code: data.state_code || ''
        };
      }
    }

    // -----------------------------------------
    // SAME API used by NEW INVOICE
    // Underwriting Office
    // -----------------------------------------
    if (this.underwritingOfficeCode) {
      const underRes: any = await this.service
        .getService(
          this.apiConstant.Basic_Underwritting_Office_Code,
          this.underwritingOfficeCode
        )
        .toPromise();

      console.log(
        'Existing Invoice - Underwriting Office API:',
        underRes
      );

      if (
        underRes?.httpStatus === 'OK' &&
        underRes?.data?.length
      ) {
        const data = underRes.data[0];

        this.underWrittingData = {
          office_name: data.office_name || '',
          office_code: data.office_code || '',
          address: data.address || '',
          city: data.city || '',
          state: data.state || '',
          pincode: data.pincode || '',
          gstn: data.gstn || '',
          state_code: data.state_code || ''
        };
      }
    }

    console.log(
      'Existing Invoice - Final Deputing Data:',
      this.claimProcessdata
    );

    console.log(
      'Existing Invoice - Final Underwriting Data:',
      this.underWrittingData
    );

  } catch (error) {
    console.error(
      'Error loading office data for existing invoice:',
      error
    );
  }
}
  findIgst(): void {
    const consignerStateCode = String(this.companyData.stateCode || '').padStart(2, '0');
    let receiverStateCode: string;

    console.log(`findIgst called with billToOption: ${this.billToOption}`);
    console.log(`Consigner State Code: ${consignerStateCode}`);

    switch (this.billToOption) {
      case 'Deputing-office':
        receiverStateCode = String(this.claimProcessdata?.state_code || '').padStart(2, '0');
        console.log(`Deputing-office selected, Receiver State Code: ${receiverStateCode}`);
        break;


      case 'Underwriting-office':
        receiverStateCode = String(this.underWrittingData?.state_code || '').padStart(2, '0');
        console.log(`Underwriting-office selected, Receiver State Code: ${receiverStateCode}`);
        break;

      case 'Insured':
        receiverStateCode = String(this.invoiceData.receiver?.stateCode || '').padStart(2, '0');
        console.log(`Insured selected, Receiver State Code: ${receiverStateCode}`);
        break;

      default:
        receiverStateCode = consignerStateCode;
        console.warn(`Receiver state code not available for ${this.billToOption}. Defaulting to consigner state code: ${receiverStateCode}`);
        this.openConfirmationPopup(
          'warning',
          `Receiver state code not available for ${this.billToOption}. Defaulting to consigner state (${this.invoiceData.consigner?.state || 'Unknown'}) for tax calculation.`
        );
    }

    // IGST calculation: true if states are different, false otherwise
    this.Igst = consignerStateCode !== receiverStateCode;
    console.log(`IGST calculation: ${consignerStateCode} !== ${receiverStateCode} => Igst = ${this.Igst}`);

    // Optional: Validate state codes against a predefined list
    const validStateCodes = ['09', '27', '33', '29', '24']; // Add full list if needed
    if (!validStateCodes.includes(consignerStateCode) || !validStateCodes.includes(receiverStateCode)) {
      console.warn(`Invalid state code detected - Consigner: ${consignerStateCode}, Receiver: ${receiverStateCode}`);
      // Optional: Show a warning popup
      // this.openConfirmationPopup('warning', 'Invalid state code detected. Please verify the consigner or receiver address.');
    }

    // Update the final summary or recalculation
    this.updateSummary();
  }

  billTo(event: any): void {
    this.billToOption = event.value;
    this.invoiceForm.patchValue({ billToOption: event.value });
    console.log(`billTo changed to: ${this.billToOption}`);
    this.findIgst();
  }

  shippedTo(event: any): void {
    this.shippedToOption = event.value;
    this.invoiceForm.patchValue({ shippedToOption: event.value });
    console.log(`shippedTo changed to: ${this.shippedToOption}`);
    this.findIgst();
  }

  async fetchRefrenceNoSubjectMatterData(referenceNumber: string, subjectMatter: string): Promise<boolean> {
    const queryParams = `referenceNumber=${referenceNumber}&subjectMatter=${subjectMatter}&companyRegGenId=${this.companyGenId}`;
    try {
      // this.ViewDetailsAccountDashboardData();

      const res: any = await this.service.getService(this.apiConstant.Report_Search_Refrence_Subject_Matter, queryParams).toPromise();
      console.log('fetchRefrenceNoSubjectMatterData Response:', res);
      if (res.httpStatus === 'OK') {

        // Change -- Aman -- Start 
        this.currentStatus = String(res.data.currentStatus);
        // Change -- Aman -- End 

        this.showInvoiceBox = true;
        this.insurerName = res.data.insurerName || '';
        this.refrenceNo = res.data.referenceNo || '';
        this.insuredName = res.data.insuredName || '----------';
        this.policyType = res.data.policyNo || '';
        this.policyStartDate = res.data.policyStartDate || '';
        this.claimNo = res.data.claimNo || '';
        this.dateOfloss = res.data.dateOfloss || '';
        this.surveyor = res.data.surveyor || '';
        this.asset = res.data.asset || '';
        this.pan = res.data.panNo || 'A';
        this.gst = res.data.gstNo || '';
        this.deputingOfficCode = res.data.deputingOfficeCode || '';
        this.underwritingOfficeCode = res.data.underwritingOfficeCode || '';
        this.invoiceData.receiver.stateCode = res.data.stateCode || this.getStateCodeFromAddress(this.invoiceData.receiver.address);
        this.invoiceData.consignee.stateCode = res.data.stateCode || this.getStateCodeFromAddress(this.invoiceData.consignee.address);
        this.insurenceGenId = res.data.insuranceClaimId || '';
        this.branch = res.data.branch || '';

        // ================================
        // Insurance Company Issued Code
        // ================================

        this.insurerAbbreviation =
          res.data.insurerAbbreviation || '';

        console.log(
          'Insurer Abbreviation:',
          this.insurerAbbreviation
        );

        console.log(
          'Company Gen ID:',
          this.companyGenId
        );

        if (this.companyGenId && this.insurerAbbreviation) {

          const issuedCodeRequest =
            `?companyGenId=${encodeURIComponent(this.companyGenId)}` +
            `&companyAbb=${encodeURIComponent(this.insurerAbbreviation)}`;

          try {

            const issuedCodeRes: any =
              await this.service
                .getService(
                  this.apiConstant.Get_Insurence_Company_Issued_Code,
                  issuedCodeRequest
                )
                .toPromise();

            console.log(
              'Insurance Company Issued Code Response:',
              issuedCodeRes
            );

            if (
              issuedCodeRes?.httpStatus === 'SUCCESS' ||
              issuedCodeRes?.httpStatus === 'OK'
            ) {

              this.userCompanyCode =
                issuedCodeRes?.data?.userCompanyCode || '';

              console.log(
                'User Company Code:',
                this.userCompanyCode
              );

            } else {

              this.userCompanyCode = '';

              console.warn(
                'Insurance Company Issued Code not found'
              );
            }

          } catch (error) {

            this.userCompanyCode = '';

            console.error(
              'Insurance Company Issued Code API Error:',
              error
            );
          }

        } else {

          this.userCompanyCode = '';

        }
        // Existing code — DON'T CHANGE

        if (this.insurenceGenId) {
          this.getSurveyWizardDetails();
        }
        // if(this.refrenceNo === ''){
        this.isPdfSaved = true;
        // }

        try {
          const deputeRes: any = await this.service.getService(this.apiConstant.Basic_Office_Code, this.deputingOfficCode).toPromise();
          if (deputeRes.httpStatus === 'OK' && deputeRes.data.length > 0) {
            this.claimProcessdata = {
              office_name: deputeRes.data[0].office_name || '',
              office_code: deputeRes.data[0].office_code || '',
              address: deputeRes.data[0].address || '',
              city: deputeRes.data[0].city || '',
              state: deputeRes.data[0].state || '',
              pincode: deputeRes.data[0].pincode || '',
              gstn: deputeRes.data[0].gstn || '',
              state_code: Number(deputeRes.data[0].state_code) || ''
            };
            this.findIgst();
            console.log('claimProcessdata:', this.claimProcessdata);
          }
        } catch (error) {
          console.error('Error fetching Deputing-office data:', error);
          this.openConfirmationPopup('error', 'Failed to fetch Deputing Office data.');
        }

        try {
          const underRes: any = await this.service.getService(this.apiConstant.Basic_Underwritting_Office_Code, this.underwritingOfficeCode).toPromise();
          if (underRes.httpStatus === 'OK' && underRes.data.length > 0) {
            this.underWrittingData = {
              office_name: underRes.data[0].office_name || '',
              office_code: underRes.data[0].office_code || '',
              address: underRes.data[0].address || '',
              city: underRes.data[0].city || '',
              state: underRes.data[0].state || '',
              pincode: underRes.data[0].pincode || '',
              gstn: underRes.data[0].gstn || '',
              state_code: Number(underRes.data[0].state_code) || ''
            };
            console.log('underWrittingData:', this.underWrittingData);
          }
        } catch (error) {
          console.error('Error fetching Underwriting-office data:', error);
          this.openConfirmationPopup('error', 'Failed to fetch Underwriting Office data.');
        }

        this.invoiceForm.patchValue({
          referenceNumber: this.refrenceNo,
          subjectMatter: this.insuredName,
          billToOption: this.billToOption,
          shippedToOption: this.shippedToOption
        });
        return true;
      } else {
        this.isPdfSaved = false;
        console.error('Error fetching invoice data:', res);
        this.initializeDefaults();
        return false;
      }
    } catch (error) {
      console.error('Error during fetchRefrenceNoSubjectMatterData:', error);
      this.initializeDefaults();
      return false;
    }

  }

  async ViewDetailsAccountDashboardData(): Promise<void> {
    let request = '';
    if (this.referenceNumber !== '') {
      request = 'referenceNumber=' + this.referenceNumber + '&companyGenId=' + this.companyGenId;
    } else if (this.inputSubjectMatter !== '') {
      request = 'subjectMatter=' + this.inputSubjectMatter + '&companyGenId=' + this.companyGenId;
    } else {
      request = 'referenceNumber=' + this.reportRef + '&companyGenId=' + this.companyGenId;
    }
    try {
      const res: any = await this.service.getService(this.apiConstant.Account_Dashboard_Details, request).toPromise();
      console.log('ViewDetailsAccountDashboardData Response:', res);
      // if (res.httpStatus === 'OK' && res.data && res.data.length > 0) {
      if (res.httpStatus === 'OK' && res.data && res.data.invoices && res.data.invoices.length > 0) {

        // Change -- Aman -- Start 
        this.currentStatus = String(26);
        // Change -- Aman -- End 


        const invoiceData = res.data.invoices.find(
          (item: any) =>
            String(item.referenceNumber || '').trim() ===
            String(this.referenceNumber || '').trim()
        );

        if (!invoiceData) {
          console.log(
            'No existing invoice found for:',
            this.referenceNumber
          );

          this.isExistingInvoice = false;
          this.invoiceData.invoiceNo = '';
          this.isPdfSaved = false;

          return;
        }
        console.log('Selected invoiceData:', invoiceData);
        // Restore saved bank account abhi start
if (invoiceData.paymentInfo && this.bankAccounts.length > 0) {

  const savedPaymentInfo = invoiceData.paymentInfo;

  const savedAccount = this.bankAccounts.find((account: any) =>
    savedPaymentInfo.includes(String(account.accountNumber)) &&
    savedPaymentInfo.includes(account.ifscCode)
  );

  if (savedAccount) {
    this.selectedBankAccount = savedAccount;
  }
}//abhi end
        this.insurerName = invoiceData.receiver.insurerName || '';
        this.userCompanyCode = invoiceData.userCompanyCode || '';
        this.deputingOfficCode = invoiceData.receiver.officeCode || '';
        this.underwritingOfficeCode = invoiceData.consignee.officeCode || '';
        this.pan = invoiceData.receiver.pan || '';
        this.gst = invoiceData.receiver.gst || '';
        this.refrenceNo = invoiceData.insuranceInfo.reportRefNumber || '';
        this.policyType = invoiceData.insuranceInfo.policyNumber || '';
        this.policyStartDate = invoiceData.insuranceInfo.policyStartDate || '';
        this.claimNo = invoiceData.insuranceInfo.claimNumber || '';
        this.dateOfloss = invoiceData.insuranceInfo.dateOfLoss || '';
        this.insuredName = invoiceData.insuranceInfo.insuredName || '';
        this.surveyor = invoiceData.consigner.contact || '';
        this.asset = this.asset || '';
        this.billToOption = invoiceData.billToOption || 'Deputing-office';
        this.shippedToOption = invoiceData.shippedToOption || 'Deputing-office';
        this.selectedLetterType = invoiceData.letterType || 'Bill Invoice';
        this.invoiceData.invoiceNo = invoiceData.invoiceNo || this.invoiceData.invoiceNo;
        this.isExistingInvoice = !!invoiceData.invoiceNo;
        this.invoiceData.date = invoiceData.date || this.invoiceData.date;
        this.invoiceData.estimate = invoiceData.estimate || 150000;
        this.invoiceData.assessment = invoiceData.assessment || 75000;
        this.invoiceData.subtotal = invoiceData.subtotal || '--';
        this.invoiceData.sgst = invoiceData.sgst || 0;
        this.invoiceData.cgst = invoiceData.cgst || 0;
        this.invoiceData.igst = invoiceData.igst || '--';
        this.invoiceData.totalValue = invoiceData.totalValue || '--';
        this.invoiceData.roundoff = invoiceData.roundoff || 0;
        this.invoiceData.totalValueWords = invoiceData.totalValueWords || 'Zero';

        // Load GST rates from saved values
        if (this.invoiceData.subtotal > 0) {
          this.sgstRate = +(this.invoiceData.sgst * 100 / this.invoiceData.subtotal).toFixed(2);
          this.cgstRate = +(this.invoiceData.cgst * 100 / this.invoiceData.subtotal).toFixed(2);

          if (this.invoiceData.igst > 0) {
            this.igstRate = +(this.invoiceData.igst * 100 / this.invoiceData.subtotal).toFixed(2);
          }
        }
        this.remark = invoiceData.remark || '';

        this.invoiceData.receiver = {
          ...this.invoiceData.receiver,
          address: invoiceData.receiver.address || '',
          pan: invoiceData.receiver.pan || '',
          stateCode: invoiceData.receiver.stateCode || this.getStateCodeFromAddress(invoiceData.receiver.address)
        };
        this.invoiceData.consignee = {
          ...this.invoiceData.consignee,
          address: invoiceData.consignee.address || '',
          gstin: invoiceData.consignee.gstn || '',
          stateCode: invoiceData.consignee.stateCode || this.getStateCodeFromAddress(invoiceData.consignee.address)
        };
        // this.claimProcessdata = {
        //   office_name: invoiceData.receiver.officeName || '',
        //   office_code: invoiceData.receiver.officeCode || '',
        //   address: invoiceData.receiver.address || '',
        //   city: invoiceData.receiver.address?.split(', ')[1] || '',
        //   state: invoiceData.receiver.state || '',
        //   pincode: invoiceData.receiver.address?.split(', ').pop() || '',
        //   gstn: invoiceData.receiver.gstn || '',
        //   state_code: Number(invoiceData.receiver.stateCode) || ''
        // };
        // this.underWrittingData = {
        //   office_name: invoiceData.consignee.officeName || '',
        //   office_code: invoiceData.consignee.officeCode || '',
        //   address: invoiceData.consignee.address || '',
        //   city: invoiceData.consignee.address?.split(', ')[1] || '',
        //   state: invoiceData.consignee.state || '',
        //   pincode: invoiceData.consignee.address?.split(', ').pop() || '',
        //   gstn: invoiceData.consignee.gstn || '',
        //   state_code: Number(invoiceData.consignee.stateCode) || 9
        // };
        this.billToOption =
  invoiceData.billToOption || 'Deputing-office';

this.shippedToOption =
  invoiceData.shippedToOption || 'Deputing-office';
        this.idvAmount = invoiceData.idvAmount || '';
        this.vehicleType = invoiceData.vehicleType || '';
        this.assessedAmount = invoiceData.assessedAmount || '';
        this.estimatedAmount = invoiceData.estimatedAmount || '';
        const defaultDescriptions = [
          'Professional Fees',
          'Conveyance Charges',
          'Photo Charges'
        ];

        const mergedDefaults = this.defaultItems.map(def => {
          const match = invoiceData.items?.find((item: any) => item.description === def.description);

          if (match) {
            return {
              ...def,
              qty: match.qty || 1,
              price: match.price ?? '',
              taxable: match.taxable || 0,
              gstRate: match.gst || '18',
              gst: match.taxable * (parseFloat(match.gst || '18') / 100),
              total: match.total || 0,
              selectedAmountType: match.professionalFeeType || '',
              remark: match.remark || '',
              showRemark: !!(match.remark && match.remark.trim() !== ''),
              isLocked: false,
            };
          }

          return def;
        });
        const otherItems = invoiceData.items?.filter((item: any) =>
          !defaultDescriptions.includes(item.description)
        ).map((item: any) => ({
          id: item.id,
          description: item.description,
          hsn: item.hsn,
          qty: item.qty,
          price: item.price ?? '',
          taxable: item.taxable,
          gstRate: item.gst,
          gst: item.taxable * (parseFloat(item.gst || '18') / 100),
          total: item.total,
          remark: item.remark || '',
          showRemark: !!(item.remark && item.remark.trim() !== ''),
          isDefault: false,
          isLocked: false
        })) || [];

        if (invoiceData.items && invoiceData.items.length > 0) {

          this.items = invoiceData.items.map((item: any) => ({
            id: item.id,
            description: item.description,
            hsn: item.hsn,
            qty: item.qty || 1,
            price: item.price ?? '',
            taxable: item.taxable || 0,
            gstRate: item.gst || '18',
            gst: item.taxable * (parseFloat(item.gst || '18') / 100),
            total: item.total || 0,
            selectedAmountType: item.professionalFeeType || '',
            remark: item.remark || '',
            showRemark: !!(item.remark && item.remark.trim() !== ''),
            isDefault: false,
            isLocked: false
          }));

        } else {

          this.items = [...this.defaultItems];

        }
        this.invoiceForm.patchValue({
          referenceNumber: this.refrenceNo,
          subjectMatter: this.insuredName,
          billToOption: this.billToOption,
          shippedToOption: this.shippedToOption
        });
        this.showInvoiceBox = this.selectedLetterType === 'Bill Invoice';
        await this.loadExistingInvoiceOfficeData();
        this.updateSummary();
        this.findIgst();
        this.applyZeroGstIfNoConsignerGst();
        this.cdr.detectChanges();
      } else {
        console.warn(
          'No existing invoice found in Account_Dashboard_Details'
        );

        // Survey/reference data ko reset MAT karo
        this.isExistingInvoice = false;
        this.invoiceData.invoiceNo = '';
        this.isPdfSaved = false;

        return;
      }
    } catch (error) {
      console.error('Error fetching account dashboard details:', error);
      this.initializeDefaults();
    }
  }

  initializeDefaults() {
    console.log('Initializing defaults');
    this.selectedLetterType = 'Bill Invoice';
    this.billToOption = 'Deputing-office';
    this.shippedToOption = 'Deputing-office';
    this.insurerName = '';
    this.refrenceNo = '';
    this.insuredName = '';
    this.policyType = '';
    this.policyStartDate = '';
    this.claimNo = '';
    this.dateOfloss = '';
    this.surveyor = '';
    this.asset = '';
    this.pan = '';
    this.gst = '';
    this.deputingOfficCode = '';
    this.underwritingOfficeCode = '';
    this.claimProcessdata = {
      office_name: '',
      office_code: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      gstn: '',
      state_code: ''
    };
    this.underWrittingData = {
      office_name: '',
      office_code: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      gstn: '',
      state_code: 9
    };
    this.items = [
      ...this.defaultItems
    ];
    this.invoiceForm.patchValue({
      referenceNumber: this.refrenceNo,
      subjectMatter: this.insuredName,
      billToOption: this.billToOption,
      shippedToOption: this.shippedToOption
    });
    this.showInvoiceBox = true;
    this.updateSummary();
  }

  inputSubjectMatter: any;
  async onSubjectSelected($event: MatAutocompleteSelectedEvent): Promise<void> {
    const selectedSubject = $event.option.viewValue;
    this.invoiceForm.patchValue({ subjectMatter: selectedSubject });
    console.log('Selected Subject Matter:', selectedSubject);
    this.inputSubjectMatter = selectedSubject;
    const found = await this.fetchRefrenceNoSubjectMatterData('', selectedSubject);
    if (!found) {
      await this.loadInvoiceData();
    }

  }

  async onSubjectInput($event: Event): Promise<void> {
    let subjectMatter = ($event.target as HTMLInputElement).value.toUpperCase();
    ($event.target as HTMLInputElement).value = subjectMatter;
    if (subjectMatter.length > 9) {
      this.inputSubjectMatter = subjectMatter;
      const found = await this.fetchRefrenceNoSubjectMatterData('', subjectMatter);
      if (!found) {
        await this.loadInvoiceData();
      }
    }
  }

  async onRefrenceSelected($event: MatAutocompleteSelectedEvent): Promise<void> {
    const selectedReference = $event.option.viewValue;
    this.referenceNumber = selectedReference;
    this.invoiceForm.patchValue({ referenceNumber: selectedReference });
    console.log('Selected Reference Number:', selectedReference);
    const found = await this.fetchRefrenceNoSubjectMatterData(selectedReference, '');
    if (!found) {
      await this.loadInvoiceData();
    }
  }

  async onRefrenceInput($event: Event): Promise<void> {
    const referenceNumber = ($event.target as HTMLInputElement).value;
    this.referenceNumber = referenceNumber;
    if (referenceNumber.length > 14) {
      const found = await this.fetchRefrenceNoSubjectMatterData(referenceNumber, '');
      if (!found) {
        await this.loadInvoiceData();
      } else {
        await this.ViewDetailsAccountDashboardData();
      }
    }
  }

  onletterChange(value: string): void {
    console.log('Selected Letter Type:', value);
    this.selectedLetterType = value;
    this.showInvoiceBox = value === 'Bill Invoice';
    this.findIgst();
  }

  generateInvoiceNumber(): void {
    const date = new Date();
    let financialYearStart = date.getFullYear();
    if (date.getMonth() < 3) {
      financialYearStart -= 1;
    }
    //   const financialYear = `${financialYearStart}-${financialYearStart + 1}`;
    //   let count = parseInt(localStorage.getItem(`invoiceCount-${financialYear}`) || '0', 10);
    //   count += 1;
    //   const countStr = count.toString().padStart(4, '0');
    //   // this.invoiceData.invoiceNo = `TISLA/${financialYear}/${countStr}`;
    //   localStorage.setItem(`invoiceCount-${financialYear}`, count.toString());
  }

  generateCurrentDate(): void {
    const date = new Date();
    const day = ('0' + date.getDate()).slice(-2);
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear();
    this.invoiceData.date = `${day}/${month}/${year}`;
  }

  /** Called when user clicks the pencil icon to open the date picker */
startEditingDate(): void {
  this.isEditingDate = true;
}

/**
 * Called on (change) of the date <input type="date">.
 * Converts YYYY-MM-DD → DD/MM/YYYY stored in invoiceData.date.
 * Rejects any future date (browser max attr already blocks it, but guarded here too).
 */
onDateChange(event: Event): void {
  const value = (event.target as HTMLInputElement).value; // 'YYYY-MM-DD'
  if (!value) {
    this.isEditingDate = false;
    return;
  }
  const selected = new Date(value);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (selected > today) {
    return; // Future date — ignore silently
  }
  const [year, month, day] = value.split('-');
  this.invoiceData.date = `${day}/${month}/${year}`;
  this.isEditingDate = false;
}

/**
 * Converts stored DD/MM/YYYY → YYYY-MM-DD so the native date input
 * pre-populates correctly when opened (works for new & existing invoices).
 */
get invoiceDateForInput(): string {
  if (!this.invoiceData.date) return '';
  const parts = this.invoiceData.date.split('/');
  if (parts.length !== 3) return '';
  return `${parts[2]}-${parts[1]}-${parts[0]}`; // YYYY-MM-DD
}
  saveInvoice(): void {
    // this.generateInvoiceNumber();
  }

  public getStateCodeFromAddress(address: string | undefined): string {
    const stateMap: { [key: string]: string } = {
      '': '',
      'Uttar-Pradesh': '09',
      // '': '09',
      'UP': '09',
      'Maharashtra': '27',
      'Tamil Nadu': '33',
      'Karnataka': '29',
      'Gujarat': '24'
    };
    const addressParts = (address || '').split(', ');
    const state = addressParts.find(part => stateMap[part.trim()]) || '';
    const stateCode = stateMap[state] || '09';
    console.log(`getStateCodeFromAddress: Address = ${address}, State = ${state}, StateCode = ${stateCode}`);
    return stateCode;
  }

  public getStateFromAddress(address: string | undefined): string {
    const addressParts = (address || '').split(', ');
    const state = addressParts.find(part =>
      part.includes('Uttar-Pradesh') ||
      part.includes('') ||
      part.includes('') ||
      part.includes('UP') ||
      part.includes('Maharashtra') ||
      part.includes('Tamil Nadu') ||
      part.includes('Karnataka') ||
      part.includes('Gujarat')
    ) || '';
    console.log(`getStateFromAddress: Address = ${address}, State = ${state}`);
    return state;
  }

  public getCityFromAddress(address: string | undefined): string {
    const addressParts = (address || '').split(', ');
    return addressParts[1] || 'Unknown';
  }

  public getPincodeFromAddress(address: string | undefined): string {
    const addressParts = (address || '').split(', ');
    return addressParts[addressParts.length - 1]?.split(' - ').pop() || 'Unknown';
  }
  isPdfSaved: boolean = false;
  confirmAndSavePDF(): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '350px',
      data: {
        action: 'Save Invoice',
        message: 'Are you sure you want to save this invoice ?'
      }
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result) {
        this.onSubmit();
      }
    });
  }

  applyZeroGstIfNoConsignerGst() {

    if (!this.companyData?.gstNumber || this.companyData.gstNumber.trim() === '') {

      this.sgstRate = 0;
      this.cgstRate = 0;
      this.igstRate = 0;

      this.items.forEach((item, index) => {
        item.gstRate = '0';
        this.calculateRow(index);
      });
    }
    //abhi start
    }

  buildBankAccounts(data: any): any[] {
    const accounts: any[] = [];

    // registered account
    if (
      data?.registered?.bankName &&
      data.registered.bankName.trim() !== '' &&
      data?.registered?.ifscCode &&
      data.registered.ifscCode.trim() !== '' &&
      data?.registered?.accountNumber &&
      Number(data.registered.accountNumber) !== 0
    ) {
      accounts.push({
        source: 'registered',
        bankName: data.registered.bankName,
        accountNumber: data.registered.accountNumber,
        ifscCode: data.registered.ifscCode
      });
    }

    // companyRegistered account
    if (
      data?.companyRegistered?.bankName &&
      data.companyRegistered.bankName.trim() !== '' &&
      data?.companyRegistered?.ifscCode &&
      data.companyRegistered.ifscCode.trim() !== '' &&
      data?.companyRegistered?.accountNumber &&
      Number(data.companyRegistered.accountNumber) !== 0
    ) {
      accounts.push({
        source: 'companyRegistered',
        bankName: data.companyRegistered.bankName,
        accountNumber: data.companyRegistered.accountNumber,
        ifscCode: data.companyRegistered.ifscCode
      });
    }

    // company_bank_accounts
    if (Array.isArray(data?.bankAccounts)) {
      data.bankAccounts.forEach((account: any) => {
        if (
          account?.bankName &&
          account.bankName.trim() !== '' &&
          account?.ifscCode &&
          account.ifscCode.trim() !== '' &&
          account?.accountNumber &&
          String(account.accountNumber).trim() !== '' &&
          String(account.accountNumber) !== '0'
        ) {
          accounts.push({
            source: 'company_bank_accounts',
            id: account.id,
            bankName: account.bankName,
            accountNumber: account.accountNumber,
            ifscCode: account.ifscCode
          });
        }
      });
    }

    return accounts;
  }

  openBankAccountSelector(): void {
    this.showBankAccountSelector = true;
  }

  closeBankAccountSelector(): void {
    this.showBankAccountSelector = false;
  }

  selectBankAccount(account: any): void {
    this.selectedBankAccount = account;
    this.showBankAccountSelector = false;
  }

  onSubmit(): void {
    //abhi end 
    console.log('Form Values:', this.invoiceForm.value);
    console.log('Form Valid:', this.invoiceForm.valid);
    console.log('Items:', this.items);

    // Validate form
    if (!this.invoiceForm.valid) {
      const errors = [];
      if (this.invoiceForm.get('referenceNumber')?.hasError('required')) errors.push('Reference Number is required');
      if (this.invoiceForm.get('subjectMatter')?.hasError('required')) errors.push('Subject Matter is required');
      if (this.invoiceForm.get('billToOption')?.hasError('required')) errors.push('Bill To option is required');
      if (this.invoiceForm.get('shippedToOption')?.hasError('required')) errors.push('Shipped To option is required');
      this.openConfirmationPopup('error', `Please fill all required fields: ${errors.join(', ')}.`);
      return;
    }

    // Relaxed items validation
    const invalidItems = this.items.filter(item => !item.description || !item.price || item.price <= 0);
    if (invalidItems.length > 0) {
      this.openConfirmationPopup('warning', 'Some items are missing description or valid price. Using defaults for submission.');
      this.items = this.items.map(item => ({
        ...item,
        id: item.id,
        description: item.description || '',
        price: item.price && item.price > 0 ? item.price : 0,
        taxable: item.taxable || 0,
        gst: item.gst || 0,
        total: item.total || 0,
        remark: item.remark || '',
        isLocked: false
      }));
      this.updateSummary();
    }

    // Ensure office data is present
    if (!this.claimProcessdata || !this.underWrittingData) {
      this.openConfirmationPopup('warning', 'Office data missing. Using default values.');
      this.initializeDefaults();
    }

    const invoicePayload = {
      userId: this.userId,
      userCompanyCode: this.userCompanyCode,
      companyGenId: this.companyGenId,
      invoiceNo: this.invoiceData.invoiceNo,
      date: this.invoiceData.date,
      referenceNumber: this.invoiceForm.get('referenceNumber')?.value,
      // subjectMatter: this.invoiceForm.get('subjectMatter')?.value,
      subjectMatter: this.asset,
      billToOption: this.billToOption,
      shippedToOption: this.shippedToOption,
      consigner: {
        name: this.companyData.fullName,
        address: this.companyData.location + ' , ' + this.companyData.district + ' , ' + this.companyData.state + ' , ' + this.companyData.pinCode,
        email: this.companyData.emailId,
        contact: this.surveyors,
        phone: this.companyData.phoneNo,
        gstin: this.companyData.gstNumber,
        state: this.companyData.state,
        stateCode: this.companyData.stateCode,
      },
      receiver: {
        insurerName: this.insurerName,
        officeCode: this.billToOption === 'Deputing-office' ? this.claimProcessdata?.office_code :
          this.billToOption === 'Underwriting-office' ? this.underWrittingData?.office_code : '',
        officeName: this.billToOption === 'Deputing-office' ? this.claimProcessdata?.office_name :
          this.billToOption === 'Underwriting-office' ? this.underWrittingData?.office_name : '',
        address: this.billToOption === 'Deputing-office' ?
          `${this.claimProcessdata?.address}, ${this.claimProcessdata?.city}, ${this.claimProcessdata?.state}, ${this.claimProcessdata?.pincode}` :
          this.billToOption === 'Underwriting-office' ?
            `${this.underWrittingData?.address}, ${this.underWrittingData?.city}, ${this.underWrittingData?.state}, ${this.underWrittingData?.pincode}` :
            this.invoiceData.receiver.address,
        gstn: this.billToOption === 'Deputing-office' ? this.claimProcessdata?.gstn :
          this.billToOption === 'Underwriting-office' ? this.underWrittingData?.gstn : '',
        state: this.billToOption === 'Deputing-office' ? this.claimProcessdata?.state :
          this.billToOption === 'Underwriting-office' ? this.underWrittingData?.state :
            this.getStateFromAddress(this.invoiceData.receiver.address),
        stateCode: this.billToOption === 'Deputing-office' ? String(this.claimProcessdata?.state_code).padStart(2, '0') :
          this.billToOption === 'Underwriting-office' ? String(this.underWrittingData?.state_code).padStart(2, '0') :
            String(this.invoiceData.receiver.stateCode).padStart(2, '0'),
        pan: this.billToOption === 'Insured' ? this.invoiceData.receiver.pan : this.pan,
        gst: this.billToOption === 'Insured' ? '' : this.gst,
        city: this.billToOption === 'Deputing-office' ? this.claimProcessdata?.city :
          this.billToOption === 'Underwriting-office' ? this.underWrittingData?.city :
            this.getCityFromAddress(this.invoiceData.receiver.address),
        pincode: this.billToOption === 'Deputing-office' ? this.claimProcessdata?.pincode :
          this.billToOption === 'Underwriting-office' ? this.underWrittingData?.pincode :
            this.getPincodeFromAddress(this.invoiceData.receiver.address)
      },
      consignee: {
        insurerName: this.insurerName,
        officeCode: this.shippedToOption === 'Deputing-office' ? this.claimProcessdata?.office_code :
          this.shippedToOption === 'Underwriting-office' ? this.underWrittingData?.office_code : '',
        officeName: this.shippedToOption === 'Deputing-office' ? this.claimProcessdata?.office_name :
          this.shippedToOption === 'Underwriting-office' ? this.underWrittingData?.office_name : '',
        address: this.shippedToOption === 'Deputing-office' ?
          `${this.claimProcessdata?.address}, ${this.claimProcessdata?.city}, ${this.claimProcessdata?.state}, ${this.claimProcessdata?.pincode}` :
          this.shippedToOption === 'Underwriting-office' ?
            `${this.underWrittingData?.address}, ${this.underWrittingData?.city}, ${this.underWrittingData?.state}, ${this.underWrittingData?.pincode}` :
            this.invoiceData.consignee.address,
        gstn: this.shippedToOption === 'Deputing-office' ? this.claimProcessdata?.gstn :
          this.shippedToOption === 'Underwriting-office' ? this.underWrittingData?.gstn :
            this.invoiceData.consignee.gstin,
        state: this.shippedToOption === 'Deputing-office' ? this.claimProcessdata?.state :
          this.shippedToOption === 'Underwriting-office' ? this.underWrittingData?.state :
            this.getStateFromAddress(this.invoiceData.consignee.address),
        stateCode: this.shippedToOption === 'Deputing-office' ? String(this.claimProcessdata?.state_code).padStart(2, '0') :
          this.shippedToOption === 'Underwriting-office' ? String(this.underWrittingData?.state_code).padStart(2, '0') :
            String(this.invoiceData.consignee.stateCode).padStart(2, '0'),
        city: this.shippedToOption === 'Deputing-office' ? this.claimProcessdata?.city :
          this.shippedToOption === 'Underwriting-office' ? this.underWrittingData?.city :
            this.getCityFromAddress(this.invoiceData.consignee.address),
        pincode: this.shippedToOption === 'Deputing-office' ? this.claimProcessdata?.pincode :
          this.shippedToOption === 'Underwriting-office' ? this.underWrittingData?.pincode :
            this.getPincodeFromAddress(this.invoiceData.consignee.address)
      },
      insuranceInfo: {
        reportRefNumber: this.refrenceNo,
        insuredName: this.insuredName,
        policyNumber: this.policyType,
        policyStartDate: this.policyStartDate,
        claimNumber: this.claimNo,
        dateOfLoss: this.dateOfloss,
        surveyor: this.surveyor,
        asset: this.asset
      },
      estimate: this.invoiceData.estimate,
      assessment: this.invoiceData.assessment,
      items: this.items.filter(item => item.description && item.description.trim() !== '' && item.price > 0).map(item => ({
        id: item.id,
        description: item.description,
        hsn: item.hsn,
        qty: item.qty,
        price: item.price ?? '',
        taxable: item.taxable,
        gst: item.gstRate,
        total: item.total,
        professionalFeeType: item.selectedAmountType || '',
        remark: item.remark || '',
      })),
      subtotal: this.invoiceData.subtotal,
      sgst: this.invoiceData.sgst,
      cgst: this.invoiceData.cgst,
      igst: this.invoiceData.igst,
      totalValue: this.invoiceData.totalValue,
      roundoff: this.invoiceData.totalValue,
      totalValueWords: this.invoiceData.totalValueWords,
      //abhi start
     paymentInfo: this.companyData.fullName +
  '<br>Account: ' + (this.selectedBankAccount?.accountNumber || '') +
  '<br>Bank: ' + (this.selectedBankAccount?.bankName || '') +
  '<br>IFSC: ' + (this.selectedBankAccount?.ifscCode || ''),
      //abhi end 
      // paymentInfo :'<p>{{fullName}}<br>Account: {{ this.companyData.accountNumber }}<br>Bank: {{ this.companyData.bankName }}<br>IFSC: {{ this.companyData.ifscCode }}</p>',
      fileData: this.fileData,
      letterType: this.selectedLetterType,
      remark: this.remark,
      idvAmount: this.idvAmount,
      vehicleType: this.vehicleType,
      assessedAmount: this.assessedAmount,
      estimatedAmount: this.estimatedAmount,
      branch: this.branch,
    };

    console.log('Invoice Payload:', JSON.stringify(invoicePayload, null, 2));

    this.service.postService(this.apiConstant.Bill_Format_Save, invoicePayload).subscribe({
      next: (res: any) => {
        if (res.httpStatus === 'OK') {
          this.isPdfSaved = true;
          this.invoiceData.invoiceNo = res.data.invoiceNo;
          this.isExistingInvoice = true;

          setTimeout(() => {
            this.cdr.detectChanges();
            this.openConfirmationPopup('success', 'Invoice saved successfully!');
          }, 0);

        } else {
          if (res.message === 'Invoice Number already exists.') {
            this.openConfirmationPopup('warning', 'Sorry,invoice with the same number already exists.');
          } else {
            this.openConfirmationPopup(
              'error',
              res.message || 'Failed to save data. Please try again.'
            );
          }
        }
      },
      error: (error: any) => {
        console.error('Error saving invoice:', error);
        this.openConfirmationPopup('error', 'Something went wrong with the API call.');
      }
    });
  }

  openConfirmationPopup(action: string, message: string): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: { action, message },
      panelClass: 'custom-dialog-container'
    });
  }

  downloadAsPDF(): void {
    this.isPrinting = true;
    this.cdr.detectChanges();

    const element = this.pdfTable.nativeElement;

    html2canvas(element, {
      scale: 3, // High resolution for crisp text
      useCORS: true,
      backgroundColor: '#ffffff',
      windowWidth: 794 // standard A4 pixel width
    }).then((canvas) => {
      const pdf = new jsPDF('p', 'mm', 'a4');

      const pageWidth = pdf.internal.pageSize.getWidth(); // 210
      const pageHeight = pdf.internal.pageSize.getHeight(); // 297
      const margin = 12; // 12mm margin on all sides

      const contentWidth = pageWidth - 2 * margin; // 186
      const contentHeight = pageHeight - 2 * margin; // 273

      // Scale the image width to fit the content area width
      const imgWidth = contentWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      const imgData = canvas.toDataURL('image/png', 1.0);

      // Calculate total page count
      const totalPages = Math.max(1, Math.ceil(imgHeight / contentHeight));

      let heightLeft = imgHeight;
      let position = 0;
      let currentPage = 1;

      // Add Page 1 image
      pdf.addImage(imgData, 'PNG', margin, margin + position, imgWidth, imgHeight, undefined, 'FAST');

      // Draw white frames, page borders, and page numbers on Page 1
      this.drawPageDecorations(pdf, currentPage, totalPages, margin, contentWidth, contentHeight);

      heightLeft -= contentHeight;

      // Add subsequent pages if needed
      while (heightLeft > 0) {
        pdf.addPage();
        currentPage++;
        position -= contentHeight;

        pdf.addImage(imgData, 'PNG', margin, margin + position, imgWidth, imgHeight, undefined, 'FAST');

        // Draw decorations on current page
        this.drawPageDecorations(pdf, currentPage, totalPages, margin, contentWidth, contentHeight);

        heightLeft -= contentHeight;
      }

      pdf.save('TaxInvoice.pdf');

      this.isPrinting = false;
      this.cdr.detectChanges();
    }).catch((error) => {
      console.error('Error generating PDF:', error);
      this.isPrinting = false;
      this.cdr.detectChanges();
    });
  }

  private drawPageDecorations(
    pdf: any,
    pageNum: number,
    totalPages: number,
    margin: number,
    contentWidth: number,
    contentHeight: number
  ): void {
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    // 1. Draw solid white rectangles over margins to mask image overflow
    pdf.setFillColor(255, 255, 255);

    // Top mask
    pdf.rect(0, 0, pageWidth, margin, 'F');
    // Bottom mask
    pdf.rect(0, pageHeight - margin, pageWidth, margin, 'F');
    // Left mask
    pdf.rect(0, 0, margin, pageHeight, 'F');
    // Right mask
    pdf.rect(pageWidth - margin, 0, margin, pageHeight, 'F');

    // 2. Draw a clean, professional border around the content area
    pdf.setDrawColor(15, 43, 91); // primary theme color (#0f2b5b)
    pdf.setLineWidth(0.4); // 0.4mm thin line
    pdf.rect(margin, margin, contentWidth, contentHeight, 'D');

    // 3. Add Page Number in footer
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Page ${pageNum} of ${totalPages}`, pageWidth / 2, pageHeight - (margin / 2), { align: 'center' });
  }

  deleteItem(referenceNumber: string, companyGenId: string, sNo: string) {
    const queryParams = `referenceId=${referenceNumber}&companyGenId=${companyGenId}&sNo=${sNo}`;
    this.service.getService(this.apiConstant.deleteItemByRefrenceIdAndCompanyGenIdAndSNo, queryParams).subscribe({
      next: (res: any) => {
        if (res.httpStatus === 'OK') {
          this.openConfirmationPopup('success', 'Item deleted successfully!');
        }
      },
      error: (error: any) => {
        console.error('Error deleting Item:', error);
        this.openConfirmationPopup('error', 'Something went wrong with the API call.');
      }
    });
  }

  ////////////////////////

  private getSurveyWizardDetails() {
    const request =
      `${this.companyGenId}` +
      `&insurenceGenId=${this.insurenceGenId}` +
      `&workedByUserId=${this.userName}`;

    this.service
      .getService(this.apiConstant.View_Survey_Wizard_save_Details, request)
      .subscribe({
        next: (res: any) => {
          console.log('Survey Wizard Response', res);

          if (res?.data) {

            this.idvAmount = res.data.policyForm?.idv || 0;

            this.vehicleType =
              res.data.vehicleForm?.vehicleType || '';

            console.log('Vehicle Type =>', this.vehicleType);

            if (
              this.vehicleType &&
              this.vehicleType.toLowerCase().includes('commercial')
            ) {
              console.log('Commercial Vehicle Found');
              this.getConclusionAssessment();
            } else {

              this.assessedAmount = res.data.finalconclusionForm?.assessedAmount || 0;
              this.estimatedAmount = res.data.finalconclusionForm?.estimatedAmount || 0;
            }

          }
        },
        error: (err) => {
          console.error('Survey Wizard Error', err);
        }
      });
  }
  private getConclusionAssessment() {

    const request =
      `?companyGenId=${this.companyGenId}` +
      `&insurenceGenId=${this.insurenceGenId}`;

    this.service
      .getService(
        this.apiConstant.Assesement_Conclusion_View,
        request
      )
      .subscribe({
        next: (res: any) => {

          console.log('Conclusion Assessment Response', res);
          this.assessedAmount =
            res?.data?.netLossAssessed || 0;

          this.estimatedAmount =
            (res?.data?.totalEstimate || 0) + (res?.data?.towingCharges || 0);

          console.log('Assessed Amount:', this.assessedAmount);
          console.log('Estimated Amount:', this.estimatedAmount);
        },
        error: (err) => {
          console.error('Conclusion Assessment Error', err);
        }
      });
  }


  onAmountTypeChange(item: any, index: number) {

    // if (item.selectedAmountType === 'IDV') {
    //   item.price = Number(this.idvAmount || 0);
    // }

    // if (item.selectedAmountType === 'ASSESSED') {
    //   item.price = Number(this.assessedAmount || 0);
    // }

    // if (item.selectedAmountType === 'ESTIMATED') {
    //   item.price = Number(this.estimatedAmount || 0);
    // }

    this.calculateRow(index);
  }
  ////////////////////////
}

// Helper function to get MIME type (not strictly needed if you're hardcoding 'image/jpeg')
function getMimeType(extension: string): string {
  switch (extension.toLowerCase()) {
    case 'jpg':
    case 'jpeg': return 'image/jpeg';
    case 'png': return 'image/png';
    default: return 'application/octet-stream';
  }
}

// Convert base64 string to Blob
function base64ToBlob(base64Data: string, contentType: string = 'application/octet-stream'): Blob {
  try {
    const base64Clean = base64Data.replace(/^data:[^;]+;base64,/, '');
    const byteCharacters = atob(base64Clean);
    const byteArray = new Uint8Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteArray[i] = byteCharacters.charCodeAt(i);
    }

    return new Blob([byteArray], { type: contentType });
  } catch (error) {
    console.error('Error converting base64 to Blob:', error);
    throw new Error('Invalid base64 string');
  }



}