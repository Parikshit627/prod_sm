import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild,Output, EventEmitter } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';

/**
 * INTEGRATION NOTES
 * ───────────────────────────────────────────────────────────────────────
 * This is a rebuild against the final reference HTML, not an incremental
 * edit of the previous version — the pagination model changed completely
 * (real A4 millimetres + on-screen page-break guides + an off-screen clone
 * for PDF capture, replacing the old fixed-capacity-per-page slicing), so
 * most of renderReportToPdf() is new. ngOnInit's data fetch is untouched.
 *
 * Behaviour changes versus what was delivered last time, to match this
 * reference exactly:
 *   - Checklist ticks and the right-click bubble menu are no longer
 *     blocked once the report is locked. The reference doesn't guard
 *     either, and for the bubble menu specifically, execCommand is a
 *     no-op on non-editable content anyway, so this isn't a regression
 *     in practice. Say the word if you'd rather these stayed blocked.
 *   - licenseNumber / licenseValidity / phoneNo / companyEmail now fall
 *     back to '' instead of the old '________' / '_______' placeholders,
 *     per the reference's own "leave blank" comment.
 *   - A missing docUUID from the Alfresco upload now counts as a save
 *     failure (shows the error, does not lock) rather than a console
 *     warning that still locked the report.
 *
 * Two fields still have no source in the API response shape this
 * component already fetches: surveyorName / surveyorContact (sign-off)
 * and signatureImage (seal & signature box — new in this reference; when
 * absent it falls back to the same drawn signature as before). Confirm
 * the real field names with the backend; the template hides what it can
 * (surveyor line) and falls back sensibly for what it can't (signature).
 *
 * Part List is still a new feature with no backend yet — see
 * fetchPartList() below, same as last time.
 */

export interface ReportData {
  licenseNumber?: string;
  licenseValidity?: string;
  phoneNo?: string;
  companyEmail?: string;
  otherRefNo?: string;
  insurer?: string;
  deputingAddress?: string;
  insuredName?: string;
  policyNo?: string;
  claimNo?: string;
  asset?: string;
  chassisNo?: string;
  motorNo?: string;
  makeVariant?: string;
  model?: string;
  dateOfLoss?: string;
  address?: string;
  workshop?: string;
  dateOfIntimation?: string;
  permitValidity?: string;
  surveyorName?: string;
  surveyorContact?: string;
  /** Data URL / image URL for the seal & signature box. Falls back to the drawn signature when absent. */
  signatureImage?: string;
  partList?: PartListItem[];
  [key: string]: any;
}

export interface PartListItem {
  sr: number;
  name: string;
  type: string;
  /** Placeholder field — confirm the real name once the API returns it. */
  billSr: string;
  /** Placeholder field — confirm the real name once the API returns it. */
  billAmount: number;
  remark: string;
  riComment: string;
}

interface ChecklistItem {
  label: string;
  state: 'ok' | 'flag';
  okText: string;
  flagText: string;
}

type ThresholdPreset = 'all' | '100' | '1000' | 'custom';

@Component({
  selector: 'app-ri-report',
  templateUrl: './ri-report.component.html',
  styleUrls: ['./ri-report.component.scss']
})
export class RiReportComponent implements OnInit, AfterViewInit, OnDestroy {
  companyGenId: any;
  insurenceGenId: any;
  referenceNo: any;
  userName: any;
  apiData: any;
regAbbreviation: any;
  reportData: ReportData = {}; // Object to store formatted data for HTML
  fullName: any;
  today: Date = new Date();
  apiConstant = API_PATH;
  @Output() riReportSaved = new EventEmitter<boolean>();//abhi

  @ViewChild('editor', { static: false }) editorRef!: ElementRef<HTMLElement>;
  @ViewChild('pdfTable', { static: false }) pdfTable!: ElementRef<HTMLElement>; // Reference to the report container
  @ViewChild('bubbleMenu', { static: false }) bubbleMenuRef?: ElementRef<HTMLElement>;

  fileData: any;
  fileName: any = 'File name will come here';

  // ── Save / lock state ──────────────────────────────────────────────
  reportLocked = false;
  saving = false;
  downloading = false;
  private savedJasperHtml: string | null = null;
  printing = false;
  saveError: string | null = null;
  /** "Saved" pink tint on the editor — set when locked, cleared only once the
   *  editor is focused again (matches the reference exactly: pressing Edit
   *  alone does not clear it, the user has to click back into the box). */
  editorSavedCue = false;

  // ── Checklist ───────────────────────────────────────────────────────
  checklist: ChecklistItem[] = [
    { label: 'Major Panels & Parts', state: 'ok', okText: 'Checked & found in order.', flagText: 'In Question' },
    { label: 'Repair/Replacement', state: 'ok', okText: 'Checked & found in order.', flagText: 'In Question' }
  ];

  // ── Bubble (right-click) formatting menu ────────────────────────────
  bubbleVisible = false;
  bubbleX = 0;
  bubbleY = 0;
  private savedRange: Range | null = null;
  private readonly onDocumentScroll = (): void => this.hideBubble();

  // ── Part List panel ─────────────────────────────────────────────────
  showPartList = false;
  partListLoaded = false;
  partListLoading = false;
  partListError: string | null = null;
  billThreshold: number | null = null;
  billThresholdPreset: ThresholdPreset = 'all';
  customThresholdValue: number | null = null;
reportDate: string = this.getTodayDate();
reportDateForPicker: string = this.toPickerDate(this.reportDate);
registrationAddress: string = '';

isDateEditing = false;
private previousReportDate = '';

  // ── A4 pagination spec ───────────────────────────────────────────────
  // The on-screen sheet and the generated PDF are driven by the SAME numbers:
  // 6mm top margin on page 1, 10mm top margin on page 2+, 18mm reserved at the
  // bottom of every page for the footer, 20.32mm (0.8in) side margins. These
  // must stay equal to the --pg-* custom properties in the .scss file.
  private readonly PDF_TOP_MM = 6;
  private readonly PDF_LATER_TOP_MM = 10;
  private readonly PDF_BOTTOM_MM = 18;
  private readonly PDF_SIDE_MM = 20.32;
  private readonly MM = 96 / 25.4; // CSS px per mm at 96dpi, used to convert on-screen measurements to mm

  // Elements whose content must never be split across a page break, in
  // document order. Some of these (section headings, the Part List control
  // row, a table header row) are "glue" units — see KEEP_SELECTOR — so they
  // never end up alone at the bottom of a page with nothing following.
  private readonly UNITS_SELECTOR =
    '.letterhead,.brand,.meta-row,.report-title,.sheet>p.doc,.section-title,.field-row,.field-row-split,' +
    '.editor,.pl-controls,.part-table thead tr,.part-table tbody tr,.pl-empty,.checklist,.sign-off';
  private readonly KEEP_SELECTOR = '.section-title,.pl-controls,thead tr';

  /** y-offsets (px, relative to where page-1 content starts) where pages 2..N begin.
   *  Drives both the on-screen dashed page-break guides and the PDF slicing. */
  breaks: number[] = [];
  private pgTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private fb: FormBuilder,
    private service: CommonService,
    private sanitizer: DomSanitizer,
    private router: Router,
    private http: HttpClient,
    private dialog: MatDialog,
    private hostEl: ElementRef<HTMLElement>
  ) {}

  fetchSignatureImage(signUUID: string) {
  const request = `${signUUID}&regAbbreviation=${this.regAbbreviation}&uploadType=sign`;

  this.service.getService(
    this.apiConstant.GET_File_Syste_Data_RegAbbreviation,
    request
  ).subscribe({
    next: (response: any) => {
      if (response?.base64Data) {
        this.reportData.signatureImage =
          `data:image/png;base64,${response.base64Data}`;

        console.log('Signature Image Loaded:', this.reportData.signatureImage);

        this.schedule();
      } else {
        console.warn('No signature image received');
      }
    },
    error: (error) => {
      console.error('Error fetching signature:', error);
      this.reportData.signatureImage = '';
    }
  });
}
  ngOnInit(): void {
    // Retrieve data from localStorage
    this.companyGenId = localStorage.getItem('companyGenId');
    this.insurenceGenId = localStorage.getItem('insurenceGenId');
    this.referenceNo = localStorage.getItem('referenceNo');
    this.userName = localStorage.getItem('userName');
    this.fullName = localStorage.getItem('fullName');
this.regAbbreviation = localStorage.getItem('regAbbreviation');
    console.log('FullName from LocalStorage:', this.fullName);
this.getRegistrationDetails();
    const request = `${this.companyGenId}&insurenceGenId=${this.insurenceGenId}&workedByUserId=${this.userName}`;

    this.service.getService(this.apiConstant.View_Survey_Wizard_save_Details, request).subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.apiData = res.data;
          // Format the data into a structured object for the template
          this.reportData = {
            // Leave blank rather than a placeholder when the backend has nothing — matches the reference.
            licenseNumber: this.apiData.companySignDetails?.licenseNumber || '',
            licenseValidity: this.apiData.companySignDetails?.licenseValidity || '',
            companyEmail: this.apiData.companySignDetails?.emailId || '',
            phoneNo: this.apiData.companySignDetails?.phoneNo || '',

            permitValidity: this.apiData.vehicleForm?.permitValidity || 'NA',
            otherRefNo: this.apiData.userSurveyorBasicDetails?.referenceNo || 'NA',
            insurer: this.apiData.userSurveyorBasicDetails?.insurerName || 'NA',
            deputingAddress: this.apiData.userSurveyorBasicDetails?.deputingOfficeAddress || 'NA',
            insuredName: this.apiData.userSurveyorBasicDetails?.insuredName || 'NA',
            policyNo: this.apiData.userSurveyorBasicDetails?.policyNo || 'NA',
            claimNo: this.apiData.userSurveyorBasicDetails?.claimNo || 'NA',
            asset: this.apiData.userSurveyorBasicDetails?.asset || 'NA',
            chassisNo: this.apiData.vehicleForm?.chassisNo || 'NA',
            motorNo: this.apiData.vehicleForm?.motorNo || 'NA',
            makeVariant: this.apiData.vehicleForm?.makeVariant || 'NA',
            model: this.apiData.vehicleForm?.model || 'NA',
            dateOfLoss: this.apiData.userSurveyorBasicDetails?.dateOfloss || 'NA',
            address: this.apiData.lossDetailsForm?.address || 'NA',
            workshop: this.apiData.lossDetailsForm?.workshop || 'NA',
            dateOfIntimation: this.apiData.userSurveyorBasicDetails?.dateOfIntimation || 'NA',

            // New in this design — not part of the API response shape this component fetches yet.
            // Confirm the real field names with the backend.
            surveyorName: this.apiData.userSurveyorBasicDetails?.surveyorName || '',
surveyorContact: this.apiData.userSurveyorBasicDetails?.surveyorContact || '',
signatureImage: ''
          };
          const signUUID =
  this.apiData.companySignDetails?.signUUID ||
  this.apiData.companySignDetails?.signatureUUID ||
  this.apiData.userSurveyorBasicDetails?.signUUID;

console.log('SIGN UUID:', signUUID);
console.log('COMPANY SIGN DETAILS:', this.apiData.companySignDetails);

if (signUUID) {
  this.fetchSignatureImage(signUUID);
} else {
  console.warn('Sign UUID not found');
}
        }
        this.getRIReport();
        this.schedule();
      },
      error: (err) => {
        console.error('API Error:', err);
        this.reportData = {}; // Reset reportData to avoid undefined errors
      }
    });
  }

 getRIReport(): void {

  if (!this.referenceNo) {
    console.warn('Reference No not found');
    return;
  }

  const request = encodeURIComponent(this.referenceNo);

  console.log(
    'Getting RI Report for Reference No:',
    this.referenceNo
  );

  this.service.getService(
    this.apiConstant.Get_RI_Report,
    request
  ).subscribe({

    next: (res: any) => {

      console.log('RI Report GET Response:', res);

      if (res?.data) {

        // ==========================================
        // Load saved RI Report data
        // ==========================================

        this.reportData = {
          ...this.reportData,
          ...res.data
        };
this.reportDate = this.formatSavedReportDate(
  res.data?.reportDate
);
this.reportDateForPicker = this.toPickerDate(this.reportDate);
        console.log(
          'Saved RI Report loaded:',
          this.reportData
        );


        // ==========================================
        // Save jasper HTML temporarily
        // Editor ViewChild is not ready in ngOnInit
        // ==========================================

        if (res.data.jasperHtml) {

  try {

    const savedData = JSON.parse(res.data.jasperHtml);

    // Restore editor content
    this.savedJasperHtml =
      savedData.editorHtml || '';

    // Restore checklist
    if (Array.isArray(savedData.checklist)) {

      this.checklist = savedData.checklist.map((item: any) => ({
        label: item.label,
        state: item.state === 'flag' ? 'flag' : 'ok',
        okText: item.okText || 'Checked & found in order.',
        flagText: item.flagText || 'In Question'
      }));

    }

    console.log(
      'Saved RI checklist restored:',
      this.checklist
    );

  } catch (error) {

    // Old records which contain only HTML
    this.savedJasperHtml =
      res.data.jasperHtml;

    console.log(
      'Old RI Report format detected'
    );
  }

}


        // ==========================================
        // Report already exists -> show as saved
        // ==========================================

        this.reportLocked = true;
        this.editorSavedCue = true;
        this.riReportSaved.emit(true);//abhi


        // ==========================================
        // If editor is already available,
        // restore immediately
        // ==========================================

        this.restoreSavedEditorContent();

      } else {

        console.log(
          'No saved RI Report found for:',
          this.referenceNo
        );

        this.reportLocked = false;
        this.editorSavedCue = false;
      }

      this.schedule();
    },

    error: (err) => {

      console.error(
        'RI Report GET Error:',
        err
      );

      // If report doesn't exist / GET fails,
      // don't lock the report.
      this.reportLocked = false;
      this.editorSavedCue = false;
    }

  });
}
private restoreSavedEditorContent(): void {

  if (
    !this.savedJasperHtml ||
    !this.editorRef?.nativeElement
  ) {
    return;
  }

  this.editorRef.nativeElement.innerHTML =
    this.savedJasperHtml;

  console.log(
    'Saved RI Report editor content restored.'
  );

  this.schedule();
}
saveRIReport(onSuccess?: () => void): void {

  if (!this.referenceNo) {
    console.error('Reference No not found');
    this.saveError = 'Reference No not found.';
    this.saving = false;
    return;
  }

  const payload = {

    referenceNo: this.referenceNo,
reportDate: this.reportDate,
    licenseNumber: this.reportData.licenseNumber,
    licenseValidity: this.reportData.licenseValidity,
    phoneNo: this.reportData.phoneNo,
    companyEmail: this.reportData.companyEmail,
    otherRefNo: this.reportData.otherRefNo,

    insurer: this.reportData.insurer,
    deputingAddress: this.reportData.deputingAddress,
    insuredName: this.reportData.insuredName,
    policyNo: this.reportData.policyNo,
    claimNo: this.reportData.claimNo,
    asset: this.reportData.asset,

    chassisNo: this.reportData.chassisNo,
    motorNo: this.reportData.motorNo,
    makeVariant: this.reportData.makeVariant,
    model: this.reportData.model,

    dateOfLoss: this.reportData.dateOfLoss,
    address: this.reportData.address,
    workshop: this.reportData.workshop,
    dateOfIntimation: this.reportData.dateOfIntimation,
    permitValidity: this.reportData.permitValidity,

    surveyorName: this.reportData.surveyorName,
    surveyorContact: this.reportData.surveyorContact,

    signatureImage: this.reportData.signatureImage,

    jasperHtml: JSON.stringify({
  editorHtml: this.editorRef?.nativeElement?.innerHTML || '',
  checklist: this.checklist
})
  };

  console.log('RI Report SAVE Payload:', payload);

  this.service.postService(
    this.apiConstant.Save_RI_Report,
    payload
  ).subscribe({

    next: (res: any) => {

      console.log('RI Report SAVE Response:', res);

      if (res?.httpStatus === 200) {

        console.log('RI Report saved successfully');

        // Continue to PDF/DMS upload
        if (onSuccess) {
          onSuccess();
        }

      } else {

        console.error('RI Report save failed:', res);

        this.saving = false;

        this.saveError =
          res?.message || 'RI Report could not be saved.';
      }
    },

    error: (err) => {

      console.error('RI Report SAVE Error:', err);

      this.saving = false;

      this.saveError =
        'Could not save RI Report. Please try again.';
    }
  });
}
  ngAfterViewInit(): void {

  document.addEventListener(
    'scroll',
    this.onDocumentScroll,
    true
  );

  // Restore saved RI Report editor content
  // after ViewChild becomes available.
  this.restoreSavedEditorContent();

  this.repaginate();
}

  @HostListener('window:load')
  onWindowLoad(): void {
    this.repaginate();
  }

  ngOnDestroy(): void {
    document.removeEventListener('scroll', this.onDocumentScroll, true);
    if (this.pgTimer) clearTimeout(this.pgTimer);
  }

  // Function to get value or return 'NA' if undefined/null
  getValue(value: any): string {
    return value ?? 'NA';
  }


getTodayDate(): string {
  const date = new Date();
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}

// Manual typing: DD/MM/YYYY
onManualReportDateChange(value: string): void {
  const digits = (value || '').replace(/\D/g, '').slice(0, 8);

  let formatted = digits;

  if (digits.length > 4) {
    formatted =
      `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  } else if (digits.length > 2) {
    formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  this.reportDate = formatted;

  // Update calendar only when a complete valid date is entered
  if (digits.length === 8) {
    const [day, month, year] = formatted.split('/').map(Number);
    const date = new Date(year, month - 1, day);

    if (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    ) {
      this.reportDateForPicker =
        `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }
}

// Load saved date in DD/MM/YYYY format
formatSavedReportDate(value: any): string {
  if (!value) return this.getTodayDate();

  const dateValue = String(value).trim();

  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = dateValue.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);

  if (dmy) {
    return `${dmy[1]}/${dmy[2]}/${dmy[3]}`;
  }

  // YYYY-MM-DD or ISO date-time
  const iso = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (iso) {
    return `${iso[3]}/${iso[2]}/${iso[1]}`;
  }

  return this.getTodayDate();
}

// Convert DD/MM/YYYY to YYYY-MM-DD for calendar
toPickerDate(value: string): string {
  if (!value) return '';

  const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return '';

  return `${match[3]}-${match[2]}-${match[1]}`;
}

openDateEditor(): void {
  this.previousReportDate = this.reportDate;
  this.reportDateForPicker = this.toPickerDate(this.reportDate);
  this.isDateEditing = true;
}

onReportDateChange(value: string): void {
  if (!value) return;

  const [year, month, day] = value.split('-');

  this.reportDateForPicker = value;
  this.reportDate = `${day}/${month}/${year}`;
}

saveReportDate(): void {
  if (!this.reportDateForPicker) {
    return;
  }

  // Ensure the displayed date is DD/MM/YYYY
  this.onReportDateChange(this.reportDateForPicker);
  this.isDateEditing = false;
  this.schedule();
}

cancelDateEdit(): void {
  this.reportDate = this.previousReportDate;
  this.reportDateForPicker = this.toPickerDate(this.reportDate);
  this.isDateEditing = false;
}

  // Handle input and update content when the user types
  onInput(editor: HTMLElement): void {
    const content = editor.innerHTML;
    console.log('Editor Content:', content);
    this.schedule();
  }

  onEditorFocus(): void {
    this.editorSavedCue = false;
  }
private getRegistrationDetails(): void {
  const companyGenId = localStorage.getItem('companyGenId') || '';
  const userName = localStorage.getItem('userName') || '';

  if (!userName || !companyGenId) {
    console.warn('Registration details: userName/companyGenId missing');
    return;
  }

  const request =
    `${encodeURIComponent(userName)}` +
    `&companyRegGenId=${encodeURIComponent(companyGenId)}`;

  this.service.getService(
    this.apiConstant.Get_Registration_Details,
    request
  ).subscribe({
    next: (res: any) => {
      if (res?.httpStatus === 'OK' && res?.data?.registered) {
        const registered = res.data.registered;

        this.registrationAddress = [
          registered.location,
          registered.district,
          registered.state
        ]
          .filter((value: any) =>
            value != null && String(value).trim() !== ''
          )
          .join(', ');

        console.log('Registration Address:', this.registrationAddress);
      }
    },
    error: (err: any) => {
      console.error('Registration Details API Error:', err);
    }
  });
}
  // ═══════════════════════════════════════════════════════════════════
  // PAGINATION — on-screen page-break guides + the source of truth for
  // how the PDF gets sliced. Debounced (schedule()) so it only runs once
  // after a burst of changes settles, not on every keystroke.
  // ═══════════════════════════════════════════════════════════════════
  schedule(): void {
    if (this.pgTimer) clearTimeout(this.pgTimer);
    this.pgTimer = setTimeout(() => this.repaginate(), 60);
  }

  private computeBreaks(sheet: HTMLElement): number[] {
    const base = sheet.getBoundingClientRect().top + this.PDF_TOP_MM * this.MM;
    const units = Array.from(sheet.querySelectorAll<HTMLElement>(this.UNITS_SELECTOR)).filter(
      (e) => e.getClientRects().length
    );
    const out: number[] = [];
    let start = 0;
    units.forEach((u, i) => {
      let j = i;
      while (units[j].matches(this.KEEP_SELECTOR) && units[j + 1]) j++;
      const t = u.getBoundingClientRect().top - base;
      const b = units[j].getBoundingClientRect().bottom - base;
      const cap = (297 - (out.length ? this.PDF_LATER_TOP_MM : this.PDF_TOP_MM) - this.PDF_BOTTOM_MM) * this.MM;
      if (b - start > cap && t > start + 1) {
        out.push(t);
        start = t;
      }
    });
    return out;
  }

  repaginate(): void {
    const sheet = this.pdfTable?.nativeElement;
    if (!sheet) return;
    this.breaks = this.computeBreaks(sheet);
  }

  /** Top offset (px) for the Nth page-break guide — used by the template. */
  guideTop(y: number): number {
    return this.PDF_TOP_MM * this.MM + y;
  }

  // ═══════════════════════════════════════════════════════════════════
  // BUBBLE (RIGHT-CLICK) FORMATTING MENU
  // ═══════════════════════════════════════════════════════════════════
  onEditorContextMenu(event: MouseEvent): void {
    const sel = window.getSelection();
    const editorEl = this.editorRef?.nativeElement;
    if (sel && !sel.isCollapsed && editorEl && editorEl.contains(sel.anchorNode)) {
      event.preventDefault();
      this.savedRange = sel.getRangeAt(0);
      this.bubbleX = Math.min(event.clientX, window.innerWidth - 120);
      this.bubbleY = Math.min(event.clientY, window.innerHeight - 44);
      this.bubbleVisible = true;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.bubbleVisible) return;
    const bubbleEl = this.bubbleMenuRef?.nativeElement;
    if (bubbleEl && !bubbleEl.contains(event.target as Node)) {
      this.hideBubble();
    }
  }

  private hideBubble(): void {
    this.bubbleVisible = false;
  }

  applyBlock(value: 'p' | 'ul' | 'ol'): void {
    const editorEl = this.editorRef?.nativeElement;
    editorEl?.focus();
    if (this.savedRange) {
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(this.savedRange);
    }
    if (value === 'p') document.execCommand('formatBlock', false, 'P');
    else if (value === 'ul') document.execCommand('insertUnorderedList', false);
    else if (value === 'ol') document.execCommand('insertOrderedList', false);
    this.hideBubble();
    this.schedule();
  }

  // ═══════════════════════════════════════════════════════════════════
  // CHECKLIST
  // ═══════════════════════════════════════════════════════════════════
 toggleCheck(item: ChecklistItem): void {

  item.state =
    item.state === 'ok' ? 'flag' : 'ok';

  console.log(
    'Checklist changed:',
    this.checklist
  );

  this.schedule();
}

  // ═══════════════════════════════════════════════════════════════════
  // PART LIST
  // ═══════════════════════════════════════════════════════════════════
 onPartListToggle(): void {

  this.showPartList = !this.showPartList;

  if (
    this.showPartList &&
    !this.partListLoaded &&
    !this.partListLoading
  ) {
    this.fetchPartList();
  }

  this.schedule();
}

 private fetchPartList(): void {

  if (!this.companyGenId || !this.insurenceGenId) {
    console.warn('companyGenId or insurenceGenId not found');
    return;
  }

  this.partListLoading = true;
  this.partListError = null;

  const request =
  `?companyGenId=${encodeURIComponent(this.companyGenId)}` +
  `&insurenceGenId=${encodeURIComponent(this.insurenceGenId)}`;

  console.log('Calling ViewPartsAssessmentPro:', request);

  this.service.getService(
    this.apiConstant.Asesment_Pro_Parts_View,
    request
  ).subscribe({

    next: (res: any) => {

      console.log('ViewPartsAssessmentPro Response:', res);

      const parts = res?.data?.parts || [];

      this.reportData.partList = parts
  // Only parts having amount greater than 0
  .filter((p: any) => Number(p.allowed ?? 0) > 0)

  // Sort according to original part number / sNo
  .sort((a: any, b: any) => {
    return Number(a.sNo || 0) - Number(b.sNo || 0);
  })

  // Give continuous Sr. No. 1, 2, 3, 4...
  .map((p: any, index: number) => ({
    sr: index + 1,
    name: p.partsName ?? '',
    type: p.type ?? '',
    billSr: p.billSr ?? '',
    billAmount: Number(p.allowed ?? 0),
    remark: p.remarks ?? '',
    riComment: ''
  }));

      this.partListLoaded = true;
      this.partListLoading = false;
      this.partListError = null;

      console.log(
        'Mapped RI Part List:',
        this.reportData.partList
      );

      this.schedule();
    },

    error: (err) => {

      console.error('ViewPartsAssessmentPro Error:', err);

      this.partListLoading = false;
      this.partListError = 'Could not load the part list.';
    }
  });
}

 get visiblePartList(): PartListItem[] {
  const all = this.reportData?.partList || [];

  return all
    .filter((p) =>
      p.billAmount > 0 &&
      (this.billThreshold == null || p.billAmount > this.billThreshold)
    )
    .sort((a, b) => a.sr - b.sr);
}

  get partListMeta(): string {
    const all = this.reportData?.partList || [];
    const allowed = all.filter((p) => p.remark === 'Allowed');
    const shown = this.visiblePartList;
    const label = this.billThreshold == null ? 'all amounts' : `above ₹${this.formatINR(this.billThreshold)}`;
    return `Showing ${shown.length} of ${allowed.length} allowed parts, ${label}`;
  }

  setThreshold(preset: ThresholdPreset, value: number | null): void {
    this.billThresholdPreset = preset;
    this.billThreshold = value;
    this.customThresholdValue = null;
    if (this.partListLoaded) this.schedule();
  }

  onCustomThresholdInput(raw: string): void {
    if (raw === '' || raw == null) {
      this.setThreshold('all', null);
      return;
    }
    const n = Math.max(0, Number(raw) || 0);
    this.customThresholdValue = n;
    this.billThresholdPreset = 'custom';
    this.billThreshold = n;
    if (this.partListLoaded) this.schedule();
  }

  onRiCommentEdit(item: PartListItem, event: FocusEvent): void {
    const text = (event.target as HTMLElement).textContent || '';
    item.riComment = text;
    // TODO(Angular): persist this edit once there's an endpoint for it, e.g.
    // this.service.postService(this.apiConstant.Update_RI_Comment,
    //   { claimNo: this.reportData.claimNo, sr: item.sr, riComment: text }).subscribe();
    this.schedule();
  }

  formatINR(n: number): string {
    return Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // ═══════════════════════════════════════════════════════════════════
  // PDF GENERATION — single source of truth for Save, Print and Download.
  //
  // Captures an invisible OFF-SCREEN CLONE of the report, never the live
  // page, so nothing on screen flashes, shifts, or loses its footer/Part
  // List controls while a PDF is being generated. The clone is appended
  // inside this component's own host element (not document.body) so it
  // still inherits this component's --pg-*/--ink/--accent/etc. custom
  // properties — without that, the capture would render with broken
  // colours and layout. It's then sliced at the exact break points
  // computed by repaginate(), so the PDF always matches what the on-screen
  // page-break guides show.
  // ═══════════════════════════════════════════════════════════════════
  private async renderReportToPdf(): Promise<jsPDF> {
    if ((document as any).fonts?.ready) {
      await (document as any).fonts.ready;
    }
    this.repaginate();
    const cuts = [...this.breaks];

    const original = this.pdfTable.nativeElement;
    const clone = original.cloneNode(true) as HTMLElement;
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    clone.querySelectorAll('.pg-guide').forEach((n) => n.remove());
    clone.classList.add('pdf-capture');

    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;top:0;left:-99999px;width:var(--pg-w)';
    host.appendChild(clone);
    this.hostEl.nativeElement.appendChild(host);

    let canvas: HTMLCanvasElement;
    let r: DOMRect;
    try {
      r = clone.getBoundingClientRect();
      // Keeps very long reports inside mobile browsers' canvas pixel limits.
      const scale = Math.max(1.5, Math.min(3, Math.sqrt(16e6 / (r.width * r.height))));
      canvas = await html2canvas(clone, {
        scale,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        windowWidth: Math.ceil(r.width),
        windowHeight: Math.ceil(r.height),
        scrollX: 0,
        scrollY: 0
      });
    } finally {
      this.hostEl.nativeElement.removeChild(host);
    }

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const k = canvas.width / Math.ceil(r.width);
    const mmPerPx = 25.4 / 96 / k;
    const edges = [0, ...cuts.map((y) => Math.round(y * k)), canvas.height];
    const total = edges.length - 1;

    for (let i = 0; i < total; i++) {
      const h = Math.max(1, edges[i + 1] - edges[i]);
      const s = document.createElement('canvas');
      s.width = canvas.width;
      s.height = h;
      s.getContext('2d')?.drawImage(canvas, 0, edges[i], canvas.width, h, 0, 0, canvas.width, h);

      if (i > 0) pdf.addPage();
      const topMm = i === 0 ? this.PDF_TOP_MM : this.PDF_LATER_TOP_MM;
      pdf.addImage(s.toDataURL('image/png'), 'PNG', 0, topMm, canvas.width * mmPerPx, h * mmPerPx, undefined, 'FAST');

      const lineY = pageH - 14.6; // same spot as the on-screen footer
      pdf.setDrawColor(216, 222, 228);
      pdf.line(this.PDF_SIDE_MM, lineY, pageW - this.PDF_SIDE_MM, lineY);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(11);
      pdf.setTextColor(91, 101, 114);
      pdf.text(`Page ${i + 1} of ${total}`, pageW - this.PDF_SIDE_MM, lineY + 5.8, { align: 'right' });
    }

    return pdf;
  }

  // ── Save / Edit toggle — "Save" while editable, "Edit" once locked ──
  onSaveEditClick(): void {
    if (this.reportLocked) this.unlockReport();
    else this.handleSave();
  }
async handleSave(): Promise<void> {

  this.saving = true;
  this.saveError = null;

  let pdf: jsPDF;

  // ==========================================
  // 1. Generate PDF
  // ==========================================

  try {

    pdf = await this.renderReportToPdf();

  } catch (err) {

    console.error(
      'Error preparing the report to save:',
      err
    );

    this.saveError =
      'Could not prepare the report. Please try again.';

    this.saving = false;
    return;
  }


  // ==========================================
  // 2. Convert PDF to Blob
  // ==========================================

  const dataUri =
    pdf.output('datauristring') as string;

  const base64 =
    dataUri.substring(dataUri.indexOf(',') + 1);

  const pdfBlob =
    base64ToBlob(base64, 'application/pdf');

  const formDataForReq = new FormData();

  formDataForReq.append(
    'file',
    pdfBlob
  );


  // ==========================================
  // 3. FIRST SAVE RI REPORT IN DATABASE
  // ==========================================

  this.saveRIReport(() => {

    console.log(
      'RI Report database save successful.'
    );


    // ========================================
    // 4. AFTER DB SAVE -> UPLOAD PDF TO DMS
    // ========================================

    this.service.postService(
      this.apiConstant.alfresco_dms_insert,
      formDataForReq
    ).subscribe({

      next: (res: any) => {

        console.log(
          'DMS Upload Response:',
          res
        );


        // ====================================
        // 5. CHECK DMS RESPONSE
        // ====================================

        if (!res?.docUUID) {

          console.error(
            'DMS upload did not return a docUUID:',
            res
          );

          this.saveError =
            'RI Report data saved, but PDF upload failed.';

          this.saving = false;

          return;
        }


        // ====================================
        // 6. EVERYTHING SUCCESSFUL
        // ====================================

        console.log(
          'DMS document UUID:',
          res.docUUID
        );

        this.saving = false;

        this.lockReport();
      },

      error: (err) => {

        console.error(
          'Error uploading RI Report PDF to DMS:',
          err
        );

        this.saveError =
          'RI Report data saved, but PDF upload failed.';

        this.saving = false;
      }

    });

  });

}

  private lockReport(): void {
    this.reportLocked = true;
    this.editorSavedCue = true;
      this.riReportSaved.emit(true);//abhi
  }

  private unlockReport(): void {
    this.reportLocked = false;
  }

  // Download -> saves the file straight to disk. No backend call — that's
  // what Save is for.
  async handleDownload(): Promise<void> {
    this.downloading = true;
    try {
      const pdf = await this.renderReportToPdf();
      pdf.save('ReInspection_Report.pdf');
    } catch (err) {
      console.error('Error generating download PDF:', err);
    } finally {
      this.downloading = false;
    }
  }

  // Print opens the PDF for review/printing in the browser's own PDF viewer —
  // it deliberately does NOT download a file, that's what Download is for.
  async handlePrint(): Promise<void> {
    this.printing = true;
    const previewWindow = window.open('', '_blank'); // opened inside the click so it isn't treated as a pop-up
    try {
      const pdf = await this.renderReportToPdf();
      if (previewWindow) {
        const blobUrl = pdf.output('bloburl') as unknown as string;
        previewWindow.document.title = 'Reinspection Survey Report — Print Preview';
        previewWindow.document.write(
          '<!DOCTYPE html><html><head><title>Reinspection Survey Report — Print Preview</title>' +
            '<style>html,body{margin:0;height:100%;background:#525659}' +
            'embed{display:block;width:100%;height:100%;border:none}</style></head>' +
            '<body><embed src="' + blobUrl + '" type="application/pdf"></body></html>'
        );
        previewWindow.document.close();
      } else {
        pdf.save('ReInspection_Report.pdf');
      }
    } catch (err) {
      console.error('Error generating print PDF:', err);
      previewWindow?.close();
    } finally {
      this.printing = false;
    }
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
