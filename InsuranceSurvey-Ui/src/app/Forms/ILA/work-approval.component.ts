/**
 * Work Approval module — SINGLE FILE (sheet + surveyor review + send-link dialog + models + API calls).
 * Needs: npm i html2canvas jspdf   and   provideHttpClient() (or HttpClientModule).
 * Java back end contract (enforce SERVER-SIDE, one transaction per call):
 *  GET  /work-approvals/{token}                         -> WorkApprovalState (role + link state come from the server)
 *  POST /work-approvals/{token}/submit                  -> token must be ACTIVE; persist, flip to USED, audit row; reuse => 410 Gone
 *  POST /work-approvals/{token}/reissue {reason}        -> {token, version}; closes old token; 409 once claim settled
 *  POST /work-approvals/{token}/expiry | /settle | /send-email | /report | /response-pdf
 *  POST /work-approvals/{token}/revisions/{id}/review   -> accept | reject (never edits the original assessment)
 *  POST /work-approvals/{token}/fetch-to-assessment     -> applies the ACCEPTED revision, records who/when
 */
import { HttpClient } from '@angular/common/http';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';//abhi
import { API_PATH } from 'src/environment/api-constant';//abhi
import { FormsModule } from '@angular/forms';
import { lastValueFrom } from 'rxjs';//abhi

/* ======================= models + pure helpers ======================= */


export type ApprovalRole = 'surveyor' | 'workshop';
export type LinkStatus = 'active' | 'used' | 'revoked' | 'expired';
export type Outcome = 'accept' | 'reject';
export type ReviewStatus = 'pending' | 'accepted' | 'rejected' | 'n/a';

export const DEFAULT_RI_COMMENT = 'Acknowledged';
export const DEFAULT_PARTS_REMARK = 'Accepted';
export const MAX_AMT = 999999.99;

export const OUTCOME_TEXT: Record<Outcome, { status: string; title: string; btn: string; note: string | null; text: string }> = {
  accept: {
    status: 'Accepted by Workshop', title: 'Confirm acceptance', btn: 'Confirm & submit', note: null,
    text: 'You are accepting the assessed work scope on behalf of the workshop. Once submitted, this link expires and nothing can be changed.'
  },
  reject: {
    status: 'Rejected by Workshop', title: 'Reject this work approval', btn: 'Submit rejection', note: 'Reason for rejecting (required)',
    text: 'Tell the surveyor why the workshop cannot proceed. This link expires on submission.'
  }
};

/* ---------- report header (comes from reportData / claim master) ---------- */
export interface ReportHeader {
  licenseNumber?: string; licenseValidity?: string; phoneNo?: string; companyEmail?: string;
  fullName: string; address: string; otherRefNo: string;
  policyNo: string; claimNo: string; insuredName: string; asset: string;
  chassisNo: string; motorNo: string; makeVariant: string; model: string; dateOfLoss: string;
  workshop: string; workshopAddress: string; insurer: string;
  surveyorName?: string; surveyorContact?: string; signatureImage?: string;
  workshopMobile?: string; workshopEmail?: string; deputingAddress?: string;
}

export interface PartRow {
  sr: number;
  assessmentPartId: number; // ADD THIS
  name: string;
  estimated: number;            // always > 0 (repairer's ask)
  allowed: number;              // surveyor's figure, 0 = Not Allowed
  remark: 'Allowed' | 'Not Allowed';
  riComment: string;
  act: boolean;                 // workshop ticked "Action"
  dem: string;                  // demanded amount as typed
  stash: string;                // comment kept while Action is unticked
}

export interface Estimates {
  parts: number | null;         // null = sum of part estimates
  labour: number;
  paint: number;
  labourAllowed?: number;
  paintAllowed?: number;
}

export interface LinkRecord {
  version: number; token: string; issuedAt: number; status: LinkStatus;
  reason?: string; outcome?: Outcome; ackId?: string; usedAt?: number; closedReason?: string;
}

export interface Manager { name: string; designation: string; mobile: string; }

export interface RevisionPart {
  sr: number; name: string; status: string; estimated: number; original: number; revised: number; comment: string;
}

export interface Revision {
  id: string; version: number | null; token: string; outcome: Outcome; note: string;
  submittedAt: string | number; ackId: string; manager: Manager;
  base: {
    parts: { sr: number; name: string; estimated: number; allowed: number }[];
    estimates: { parts: number; labour: number; paint: number };
    original: { parts: number; labour: number; paint: number };
    remarks: { parts: string; labour: string; paint: string };
  };
  revised: null | {
    parts: RevisionPart[];
    settle: { parts: number; labour: number; paint: number };
    remarks: { parts: string; labour: string; paint: string };
    totals: Totals;
  };
  review: { status: ReviewStatus; at?: string | number; by?: string; note?: string };
}

export interface Totals {
  allowedBySurveyor: number; demandedByWorkshop: number; partsRevision: number;
  labour: number; paint: number; total: number;
}

/** GET /work-approvals/{token} */
export interface WorkApprovalState {
  role: ApprovalRole;
  status: LinkStatus;
  version: number;
  expiresAt?: number | null;
  claimSettled?: boolean;
  report: ReportHeader;
  parts: Omit<PartRow, 'riComment' | 'act' | 'dem' | 'stash'>[];
  estimates: Estimates;
  findingsHtml?: string;
  links?: LinkRecord[];         // surveyor only
  revisions?: Revision[];       // surveyor only
  appliedRevisionId?: string | null;
}

export interface SubmitPayload {
  token: string; version: number | null; claimNo: string; outcome: Outcome; note: string;
  settlement: null | {
    estimatedTotal: number;
    parts: { estimated: number; toSettle: number; remark: string };
    labour: { estimated: number; toSettle: number; remark: string };
    paint: { estimated: number; toSettle: number; remark: string };
  };
  partDemands: { sr: number; part: string; status: string; estimated: number; allowedBySurveyor: number; demanded: number }[];
  partComments: { sr: number; comment: string }[];
  totals: Totals | null;
  manager: Manager;
  signature: string | null;
  photo: string | null;
  vehiclePhotos: string[];
  declaration: true;
  clientTime: string;
}

export interface SubmitResponse { ackId: string; submittedAt: string; version?: number; revision?: Revision; }

export interface EmailDraft {
  from: string; to: string[]; cc: string[]; subject: string; text: string; html: string; linkUrl: string; claimNo: string;
}

/* ---------- pure helpers (kept free of Angular so they unit-test easily) ---------- */
export const r2 = (n: unknown): number => Math.round((Number(n) || 0) * 100) / 100;

export function parseAmt(s: unknown): number | null {
  const t = String(s ?? '').trim();
  return t !== '' && isFinite(Number(t)) ? Number(t) : null;
}

/** digits + one dot, max 6 digits before and 2 after */
export function cleanAmt(s: string): string {
  s = String(s).replace(/[^\d.]/g, '');
  const i = s.indexOf('.');
  if (i < 0) return s.slice(0, 6);
  return s.slice(0, i).slice(0, 6) + '.' + s.slice(i + 1).replace(/\./g, '').slice(0, 2);
}

export const formatINR = (n: number): string =>
  Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const rupee = (n: number): string => '₹' + formatINR(n);
export const signed = (d: number): string => (d === 0 ? '—' : (d > 0 ? '+' : '−') + rupee(Math.abs(d)));
export const deltaClass = (d: number): string => (d === 0 ? 'same' : d > 0 ? 'up' : 'dn');

export const effAllowed = (p: PartRow): number => {
  const v = p.act ? parseAmt(p.dem) : null;
  return v == null ? p.allowed : r2(v);
};
export const isChanged = (p: PartRow): boolean => {
  const v = p.act ? parseAmt(p.dem) : null;
  return v != null && r2(v) !== r2(p.allowed);
};

export type PartStatus = 'Allowed' | 'Not Allowed' | 'To Allow' | 'Rectified' | 'Not Required' | 'Pending';
export function statusFor(p: PartRow): PartStatus {
  if (!p.act) return p.remark || 'Pending';
  if (p.allowed === 0) return 'To Allow';
  return effAllowed(p) === 0 ? 'Not Required' : 'Rectified';
}

/* ---------- original vs revised ---------- */
export interface DiffLine { k: string; est: number; orig: number; now: number; d: number; rb: string; rr: string; rc: boolean; }
export interface DiffPart extends RevisionPart { d: number; cc: boolean; }
export interface Diff {
  lines: DiffLine[];
  tot: { est: number; orig: number; now: number; d: number };
  parts: DiffPart[];
  nChanged: number;
}

export function buildDiff(rev: Revision): Diff | null {
  const b = rev.base, r = rev.revised;
  if (!r) return null;
  const mk = (k: string, est: number, orig: number, now: number, rb: string, rr: string): DiffLine =>
    ({ k, est, orig, now, d: r2(now - orig), rb: rb || '', rr: rr || '', rc: (rb || '') !== (rr || '') });
  const lines = [
    mk('Parts', b.estimates.parts, b.original.parts, r.settle.parts, b.remarks.parts, r.remarks.parts),
    mk('Labour', b.estimates.labour, b.original.labour, r.settle.labour, b.remarks.labour, r.remarks.labour),
    mk('Paint', b.estimates.paint, b.original.paint, r.settle.paint, b.remarks.paint, r.remarks.paint)
  ];
  const sum = (k: 'est' | 'orig' | 'now') => r2(lines.reduce((s, l) => s + l[k], 0));
  const tot = { est: sum('est'), orig: sum('orig'), now: sum('now'), d: 0 };
  tot.d = r2(tot.now - tot.orig);
  const parts: DiffPart[] = r.parts.map(p => ({ ...p, d: r2(p.revised - p.original), cc: p.comment !== DEFAULT_RI_COMMENT }));
  return { lines, tot, parts, nChanged: parts.filter(p => p.d !== 0).length };
}

export type FetchState = 'idle' | 'busy' | 'done' | 'error';
export interface ShareCtx { claim: string; veh: string; ws: string; sv: string; svc: string; firm: string; }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;


const PDF = { FIRST_TOP: 6, LATER_TOP: 10, BOTTOM: 18, SIDE: 20.32 };   // mm — the report's print spec
const REPORT_TITLE = 'Initial Loss Assessment (ILA) — Part & Labour Approval';
const REPORT_FILE = 'ILA_Part_Labour_Approval.pdf';
const ST_CLASS: Record<string, string> = {
  'Allowed': 'pl-badge', 'Not Allowed': 'pl-status-not-allowed', 'To Allow': 'pl-st-toallow', 'Rectified': 'pl-st-rect', 'Not Required': 'pl-st-notreq'
};
const ST_HINT: Record<string, string> = {
  'Allowed': 'Allowed by the surveyor', 'Not Allowed': 'Not allowed by the surveyor',
  'To Allow': 'Workshop asks for this part to be allowed', 'Rectified': 'Workshop has revised the allowed amount', 'Not Required': 'Part not required — amount set to 0.00'
};

interface ErrItem { id: string; label: string; msg: string; }

/**
 * ILA — Part & Labour Approval / Settlement sheet.
 * One component, two roles (decided by the SERVER from the link token, never from the URL):
 *   surveyor -> edits findings, Saves (PDF stored), sends the link, reviews the workshop's response, Fetch to Assessment.
 *   workshop -> reviews parts, acts on rows, enters labour / paint, signs and Accepts or Rejects (single use).
 * Route: { path: 'work-approval/:token', component: WorkApprovalComponent }  (or pass [token] directly).
 */
@Component({
  selector: 'app-work-approval',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './work-approval.component.html',
  styleUrls: ['./work-approval.component.scss']
  
})
export class WorkApprovalComponent implements OnInit, OnDestroy {
  /** Optional: pass directly instead of using the route param. */
  @Input() token = '';
  companyGenId = '';
insurenceGenId = '';
referenceNo = '';
assetNumber = '';
publicWorkshopMode = false;
  /** Public URL prefix of the workshop page, e.g. https://app.surveymaster.in/work-approval/ */
  @Input() shareBase = location.origin + '/work-approval/';
  @Input() mailFrom = 'no-reply@surveymaster.in';
  @Input() previewMode = false;//abhi

  @ViewChild('sheet') sheetRef?: ElementRef<HTMLElement>;
  @ViewChild('decisionDlg') decisionDlg?: ElementRef<HTMLDialogElement>;
  @ViewChild('selfieInput') selfieInput?: ElementRef<HTMLInputElement>;
  @ViewChild('vehInput') vehInput?: ElementRef<HTMLInputElement>;

  // Sync ILA parts with Parts & Labour Assessment
@Output() syncPartsRequested = new EventEmitter<PartRow[]>();

@ViewChild('syncPartsDialog')
syncPartsDialog!: ElementRef<HTMLDialogElement>;

selectedSyncPartIds: number[] = [];
  /* ---------- view state ---------- */
  view: 'loading' | 'ready' | 'dead' = 'loading';
  deadReason: LinkStatus | 'closed' | 'invalid' | 'unreachable' = 'invalid';
  role: ApprovalRole = 'workshop';
  // ILA tabs: Surveyor and Workshop
activeTab: 'surveyor' | 'workshop' = 'surveyor';

switchTab(tab: 'surveyor' | 'workshop'): void {
  this.activeTab = tab;

  // Preview mode only: tabs switch the actual role-based UI.
  if (this.previewMode) {
    this.role = tab;
  }
}
  linkStatus: LinkStatus = 'active';
  linkVersion: number | null = null;
  expiresAt: number | null = null;
  claimSettled = false;
  links: LinkRecord[] = [];
  revisions: Revision[] = [];
  appliedRevisionId: string | null = null;
  appliedAt: number | null = null;

  /* ---------- report data ---------- */
  report!: ReportHeader;
  parts: PartRow[] = [];
  estimates: Estimates = { parts: null, labour: 0, paint: 0 };
  today = '';
  showPartList = false;
  partListLoading = false;
partListLoaded = false;
registrationAddress = '';
deletingILA = false;
deletingWorkshopParts = false;

  /* ---------- surveyor editor ---------- */
  findingsHtml = '';
  reportLocked = false;
  saving = false;
  pdfBusy = false;
  ilaSaved = false;//abhi
  showSaveFirstPopup = false;//abhi
  private openWorkshopShareAfterSave = false;//abhi
  private editorEl?: HTMLElement;

  /* ---------- workshop form ---------- */
  settle = { parts: '', labour: '', paint: '' };
  settlePartsEdited = false;
  remarks = { parts: DEFAULT_PARTS_REMARK, labour: '', paint: '' };
  manager = { name: '', designation: 'Workshop Manager', other: '', mobile: '' };
  typedSig = false;
  declaration = false;
  selfie: string | null = null;
  vehicle: string[] = [];
  workshopSignatureImage: string | null = null;//abhi
  showVehiclePhotos = false;//abhi
  errors: Record<string, string> = {};
  errList: ErrItem[] = [];
  pending: Outcome | null = null;
  dlgNote = '';
  dlgErr = '';
  submitting = false;
  submitted = false;
  statusMsg = 'Pending workshop response';
  workshopSubmitPopup = false;//abhi
  statusBad = false;
  approvalStatus = 'Pending Acceptance';
  responseAt = 'To be recorded on submission';
  outcomeNote = '';
  ackId = '';
  mySubmission: Revision | null = null;
  pdfState: { msg: string; kind: '' | 'ok' | 'bad' } = { msg: '', kind: '' };
  private pdfBlob: { blob: Blob; name: string } | null = null;
  saveChip = 'Auto-save on';
  online = true;
  toast: { msg: string; bad: boolean } | null = null;
  fetchState: FetchState = 'idle';
  fetchNote = '';
  reviewBusy = false;

  readonly outcomeText = OUTCOME_TEXT;
  readonly rupee = rupee;
  readonly formatINR = formatINR;
  readonly designations = ['Workshop Manager', 'Advisor', 'Other'];

  private sigCanvas?: HTMLCanvasElement;
  private sigCtx?: CanvasRenderingContext2D | null;
  private sigInk = false;
  private drawing = false;
  private saveTimer: any;
  private toastTimer: any;

constructor(
  private http: HttpClient,
  private route: ActivatedRoute,
  private cdr: ChangeDetectorRef,
  private host: ElementRef<HTMLElement>,
  private service: CommonService
) {}

readonly apiConstant = API_PATH;

  /* =====================================================================
     lifecycle
     ===================================================================== */
  // ngOnInit(): void {
  //   this.today = this.fmtDate(new Date());
  //   this.online = navigator.onLine;
  //   if (!this.token) this.token = this.route.snapshot.paramMap.get('token') || '';
  //   this.load();
  // }
//abhi start to show the demo preview of work approval component
ngOnInit(): void {
  this.today = this.fmtDate(new Date());
  this.online = navigator.onLine;

  this.route.queryParamMap.subscribe(params => {
    this.companyGenId = params.get('companyGenId') || '';
    this.insurenceGenId = params.get('insurenceGenId') || '';
    this.referenceNo = params.get('referenceNo') || '';
    this.assetNumber = params.get('assetNumber') || '';

    this.publicWorkshopMode =
      !!this.companyGenId &&
      !!this.insurenceGenId &&
      !!this.referenceNo &&
      !!this.assetNumber;

  if (this.publicWorkshopMode) {
  this.role = 'workshop';
  this.activeTab = 'workshop';
  this.loadPublicWorkshopData();
  return;
}

    if (!this.token) {
      this.token = this.route.snapshot.paramMap.get('token') || '';
    }

    if (this.previewMode) {
      this.loadSurveyDataFromRI();
      return;
    }

    this.load();
  });
}
private loadSurveyDataFromRI(): void {
  const companyGenId = localStorage.getItem('companyGenId');
  const insurenceGenId = localStorage.getItem('insurenceGenId');
  const userName = localStorage.getItem('userName');
  const fullName = localStorage.getItem('fullName') || '';

  if (!companyGenId || !insurenceGenId || !userName) {
    this.die('unreachable');
    console.error(
      'ILA: Required localStorage values are missing.',
      { companyGenId, insurenceGenId, userName }
    );
    return;
  }

  const request =
    `${companyGenId}&insurenceGenId=${insurenceGenId}` +
    `&workedByUserId=${userName}`;

  this.service
    .getService(this.apiConstant.View_Survey_Wizard_save_Details, request)
    .subscribe({
      next: (res: any) => {
        if (!res?.data) {
          this.die('unreachable');
          console.error('ILA: Survey API returned no data.', res);
          return;
        }

        const data = res.data;
        //
        
this.service.getService(
  this.apiConstant.Asesment_Pro_Labour_View,
  `?companyGenId=${encodeURIComponent(companyGenId)}&insurenceGenId=${encodeURIComponent(insurenceGenId)}`
).subscribe({
  next: (labourRes: any) => {
    const totals = labourRes?.data?.totals ?? {};

    this.estimates = {
      ...this.estimates,
      labour: Number(totals.totalEstimated ?? 0),
      paint: Number(totals.totalPaintEstimate ?? 0)
    };

    this.cdr.detectChanges();
  },
  error: (err: any) => {
    console.error('Labour Assessment API error:', err);
  }
});
//
        const basic = data.userSurveyorBasicDetails || {};
        const vehicle = data.vehicleForm || {};
        const loss = data.lossDetailsForm || {};
        const company = data.companySignDetails || {};

        //signature
        const signUUID =
  company.signUUID ||
  company.signatureUUID ||
  data.userSurveyorBasicDetails?.signUUID;
  //sign end

        const state: WorkApprovalState = {
          role: 'surveyor',
          status: 'active',
          version: 1,

          report: {
            licenseNumber: company.licenseNumber || '',
          licenseValidity: this.formatDateDDMMYYYY(company.licenseValidity),
            phoneNo: company.phoneNo || '',
            companyEmail: company.emailId || '',

            fullName,
            address: loss.address || '',
            deputingAddress: basic.deputingOfficeAddress || '',
            otherRefNo: basic.referenceNo || '',

            policyNo: basic.policyNo || '',
            claimNo: basic.claimNo || '',
            insuredName: basic.insuredName || '',
            asset: basic.asset || '',

            chassisNo: vehicle.chassisNo || '',
            motorNo: vehicle.motorNo || '',
            makeVariant: vehicle.makeVariant || '',
            model: vehicle.model || '',
            dateOfLoss: this.formatDateDDMMYYYY(basic.dateOfloss),

            workshop: loss.workshop || '',
            workshopAddress: loss.address || '',
            insurer: basic.insurerName || '',

            surveyorName: basic.surveyorName || '',
            surveyorContact: basic.surveyorContact || '',
            signatureImage: ''
          },

          // Do not show fabricated part rows or assessment amounts.
          // Connect these to the real assessment data source separately.
          parts: [],
          estimates: {
            parts: null,
            labour: 0,
            paint: 0
          }
        };

        this.applyState(state);
        if (signUUID) {
  this.fetchILASignature(signUUID);
}

this.loadAssessmentParts();
this.getRegistrationDetails();
this.loadSavedILA();

this.cdr.detectChanges();
      },

      error: (error: any) => {
        console.error('ILA: Failed to load Survey Wizard data.', error);
        this.die('unreachable');
      }
    });
}//abhi end

//signauture

private fetchILASignature(signUUID: string): void {
  const regAbbreviation =
    localStorage.getItem('regAbbreviation') || '';

  if (!signUUID || !regAbbreviation) {
    console.warn('ILA: Signature UUID or registration abbreviation missing.');
    return;
  }

  const request =
    `${encodeURIComponent(signUUID)}` +
    `&regAbbreviation=${encodeURIComponent(regAbbreviation)}` +
    `&uploadType=sign`;

  this.service.getService(
    this.apiConstant.GET_File_Syste_Data_RegAbbreviation,
    request
  ).subscribe({
    next: (response: any) => {
      if (response?.base64Data) {
        this.report.signatureImage =
          `data:image/png;base64,${response.base64Data}`;

        this.cdr.detectChanges();
        console.log('ILA surveyor signature loaded.');
      } else {
        console.warn('ILA: No signature image returned.');
      }
    },
    error: (error: any) => {
      console.error('ILA signature fetch failed:', error);
    }
  });
}
//signature end
//
// Refresh Assessment Parts whenever ILA tab is opened.
refreshAssessmentParts(): void {
  if (!this.previewMode) {
    return;
  }

  // Refresh Labour and Paint totals
  this.loadLabourAssessmentTotals();

  // Existing Parts refresh
  if (this.partListLoading || !this.report) {
    return;
  }

  this.partListLoaded = false;
  this.loadAssessmentParts();
}
//
private loadLabourAssessmentTotals(): void {
  const companyGenId = localStorage.getItem('companyGenId');
  const insurenceGenId = localStorage.getItem('insurenceGenId');

  if (!companyGenId || !insurenceGenId) {
    return;
  }

  this.service.getService(
    this.apiConstant.Asesment_Pro_Labour_View,
    `?companyGenId=${encodeURIComponent(companyGenId)}&insurenceGenId=${encodeURIComponent(insurenceGenId)}`
  ).subscribe({
    next: (res: any) => {
      const totals = res?.data?.totals ?? {};

      this.estimates = {
        ...this.estimates,
        labour: Number(totals.totalEstimated ?? 0),
        paint: Number(totals.totalPaintEstimate ?? 0)
      };

      this.cdr.detectChanges();

      console.log('Updated Labour:', this.estimates.labour);
      console.log('Updated Paint:', this.estimates.paint);
    },
    error: (err: any) => {
      console.error('Labour Assessment API failed:', err);
    }
  });
}
private loadAssessmentParts(): void {
  const companyGenId = localStorage.getItem('companyGenId');
  const insurenceGenId = localStorage.getItem('insurenceGenId');

  if (!companyGenId || !insurenceGenId || this.partListLoading) {
    return;
  }

  // IDs required for workshop parts GET API
  this.companyGenId = companyGenId;
  this.insurenceGenId = insurenceGenId;
  this.referenceNo = this.report?.otherRefNo || '';
  this.assetNumber = this.report?.asset || '';

  if (!this.referenceNo || !this.assetNumber) {
    console.error('Reference No or Asset Number missing');
    return;
  }

  this.partListLoading = true;

  const request =
    `?companyGenId=${encodeURIComponent(companyGenId)}` +
    `&insurenceGenId=${encodeURIComponent(insurenceGenId)}`;

  this.service.getService(
    this.apiConstant.Asesment_Pro_Parts_View,
    request
  ).subscribe({
    next: async (res: any) => {
      const sourceParts = res?.data?.parts || [];

     this.parts = sourceParts
  .sort((a: any, b: any) =>
    Number(a.sNo || 0) - Number(b.sNo || 0)
  )
        .map((p: any, index: number) => ({
          sr: index + 1,
          assessmentPartId: Number(p.id), 
          name: p.partsName ?? '',
          estimated: Number(p.estimated ?? p.allowed ?? 0),
          allowed: Number(p.allowed ?? 0),
          remark: p.remarks === 'Not Allowed'
            ? 'Not Allowed'
            : 'Allowed',
          riComment: DEFAULT_RI_COMMENT,
          act: false,
          dem: '',
          stash: ''
        } as PartRow));

      // Restore workshop changes from database
      await this.loadSavedWorkshopParts();

this.partListLoaded = true;
this.partListLoading = false;
this.cdr.detectChanges();

console.log('Workshop parts with saved response:', this.parts);
    },

    error: (error: any) => {
      this.partListLoading = false;
      console.error('ILA part list API failed:', error);
    }
  });
}
private getWorkshopPartsRequest(): string {
  return (
    `companyGenId=${encodeURIComponent(this.companyGenId)}` +
    `&insurenceGenId=${encodeURIComponent(this.insurenceGenId)}` +
    `&referenceNo=${encodeURIComponent(this.referenceNo)}` +
    `&assetNumber=${encodeURIComponent(this.assetNumber)}`
  );
}


deleteWorkshopPartsRecord(): void {
  if (!this.previewMode || this.role !== 'surveyor') {
    return;
  }

  if (
    !this.companyGenId ||
    !this.insurenceGenId ||
    !this.referenceNo ||
    !this.assetNumber
  ) {
    this.say('Required claim details are missing.', true);
    return;
  }

  if (this.deletingWorkshopParts) return;

  this.shConfirm = {
    title: 'Delete Workshop Parts?',
    danger: true,
    ok: 'Delete',
    text: 'Saved Workshop Parts will be deleted. Latest parts will be loaded again from Parts Assessment.',
    run: () => {
      this.performDeleteWorkshopParts();
    }
  };

  this.cdr.detectChanges();
}

private async performDeleteWorkshopParts(): Promise<void> {
  if (this.deletingWorkshopParts) return;

  this.deletingWorkshopParts = true;

  try {
    const url =
      `${this.apiConstant.Delete_Workshop_Parts}?` +
      this.getWorkshopPartsRequest();

    const response: any = await lastValueFrom(
      this.http.delete(url)
    );

    if (response?.httpStatus !== 'OK') {
      throw new Error(
        response?.message || 'Workshop Parts deletion failed.'
      );
    }

    this.parts = [];
    this.partListLoaded = false;
    this.partListLoading = false;

    await new Promise<void>((resolve, reject) => {
      const companyGenId = localStorage.getItem('companyGenId') || '';
      const insurenceGenId = localStorage.getItem('insurenceGenId') || '';

      const request =
        `?companyGenId=${encodeURIComponent(companyGenId)}` +
        `&insurenceGenId=${encodeURIComponent(insurenceGenId)}`;

      this.partListLoading = true;

      this.service.getService(
        this.apiConstant.Asesment_Pro_Parts_View,
        request
      ).subscribe({
        next: (res: any) => {
          try {
            const sourceParts = Array.isArray(res?.data?.parts)
              ? res.data.parts
              : [];

            this.parts = sourceParts
              .sort((a: any, b: any) =>
                Number(a.sNo || 0) - Number(b.sNo || 0)
              )
              .map((p: any, index: number) => ({
                sr: index + 1,
                assessmentPartId: Number(p.id),
                name: p.partsName ?? '',
                estimated: Number(p.estimated ?? p.allowed ?? 0),
                allowed: Number(p.allowed ?? 0),
                remark: p.remarks === 'Not Allowed'
                  ? 'Not Allowed'
                  : 'Allowed',
                riComment: DEFAULT_RI_COMMENT,
                act: false,
                dem: '',
                stash: ''
              } as PartRow));

            this.partListLoaded = true;
            this.partListLoading = false;
            this.cdr.detectChanges();

            resolve();
          } catch (error) {
            reject(error);
          }
        },
        error: (error: any) => {
          this.partListLoading = false;
          reject(error);
        }
      });
    });

    this.say('Workshop Parts deleted. Latest Assessment Parts loaded.');

  } catch (error: any) {
    console.error('Delete Workshop Parts failed:', error);

    this.say(
      error?.error?.message ||
      error?.message ||
      'Unable to delete Workshop Parts.',
      true
    );

  } finally {
    this.deletingWorkshopParts = false;
    this.cdr.detectChanges();
  }
}

// Delete only the saved ILA form.
// Reload Survey Wizard data so the form opens with fresh/default values.



deleteILARecord(): void {
  if (!this.previewMode || this.role !== 'surveyor') {
    return;
  }

  if (
    !this.companyGenId ||
    !this.insurenceGenId ||
    !this.referenceNo ||
    !this.assetNumber
  ) {
    this.say('Required claim details are missing.', true);
    return;
  }

  if (this.deletingILA) return;

  this.shConfirm = {
    title: 'Delete ILA Form?',
    danger: true,
    ok: 'Delete',
    text: 'The saved ILA form will be permanently deleted. You will need to fill and save the ILA form again.',
    run: () => {
      this.performDeleteILA();
    }
  };

  this.cdr.detectChanges();
}
private async performDeleteILA(): Promise<void> {
  this.deletingILA = true;

  try {
    const url =
      `${this.apiConstant.Delete_ILA}?` +
      this.getWorkshopPartsRequest();

    const response: any = await lastValueFrom(
      this.http.delete(url)
    );

    if (response?.httpStatus !== 'OK') {
      throw new Error(
        response?.message || 'ILA deletion failed.'
      );
    }

    // Reset old ILA values in the component.
    this.reportLocked = false;
    this.findingsHtml = '';
    this.ilaSaved = false;//abhi

    this.approvalStatus = 'Pending Acceptance';
    this.outcomeNote = '';
    this.responseAt = 'Not recorded';
    this.workshopSubmitPopup = false;

    this.manager = {
      name: '',
      designation: 'Workshop Manager',
      other: '',
      mobile: ''
    };

    this.declaration = false;

    this.settle = {
      parts: '',
      labour: '',
      paint: ''
    };

    this.settlePartsEdited = false;

    this.remarks = {
      parts: DEFAULT_PARTS_REMARK,
      labour: '',
      paint: ''
    };

    this.estimates = {
      parts: null,
      labour: 0,
      paint: 0
    };

    this.parts = [];
    this.partListLoaded = false;
    this.partListLoading = false;

    // Re-fetch original Survey Wizard details.
    // loadSavedILA() will find no saved ILA after successful deletion.
    this.loadSurveyDataFromRI();

    this.say('Saved ILA deleted. Fresh ILA form loaded.');
  } catch (error: any) {
    console.error('Delete ILA failed:', error);
    this.say(
      error?.error?.message || error?.message ||
      'Unable to delete ILA.',
      true
    );
  } finally {
    this.deletingILA = false;
    this.cdr.detectChanges();
  }
}

private async loadSavedWorkshopParts(): Promise<void> {
  try {
    const response: any = await lastValueFrom(
      this.service.getService(
        this.apiConstant.Get_Workshop_Parts,
        this.getWorkshopPartsRequest()
      )
    );

    const savedRows = Array.isArray(response?.data)
      ? response.data
      : [];

    if (!savedRows.length) {
      return;
    }

    const savedMap = new Map<number, any>(
  savedRows.map((row: any) => [
    Number(row.assessmentPartId),
    row
  ])
);

this.parts = this.parts.map(part => {
  const saved = savedMap.get(Number(part.assessmentPartId));

      if (!saved) {
        return part;
      }

      return {
        ...part,
        act: saved.action ?? false,
        dem: saved.demandedAmount != null
          ? Number(saved.demandedAmount).toFixed(2)
          : '',
        riComment: saved.repairerComment ?? DEFAULT_RI_COMMENT
      };
    });

    this.cdr.detectChanges();

    console.log('Workshop parts restored:', this.parts);

  } catch (error) {
    console.error('Workshop parts GET failed:', error);
  }
}

private async saveWorkshopParts(): Promise<void> {
  const payload = this.parts.map(part => ({
    companyGenId: this.companyGenId,
    insurenceGenId: Number(this.insurenceGenId),
    referenceNo: this.referenceNo,
    assetNumber: this.assetNumber,
    srNo: part.sr,
    assessmentPartId: part.assessmentPartId, 
    partName: part.name,
    estimated: part.estimated,
    allowed: part.allowed,
    status: statusFor(part),
    repairerComment: part.riComment,
    action: part.act,
    demandedAmount: part.act
      ? Number(part.dem || 0)
      : null
  }));

  const response: any = await lastValueFrom(
    this.http.post(
      this.apiConstant.Save_Workshop_Parts,
      payload
    )
  );

  if (
    response?.httpStatus &&
    response.httpStatus !== 'OK'
  ) {
    throw new Error(
      response.message || 'Workshop parts save failed'
    );
  }

  console.log('Workshop parts saved:', response);
}
private loadPublicWorkshopData(): void {
  const request =
    `${encodeURIComponent(this.companyGenId)}` +
    `&insurenceGenId=${encodeURIComponent(this.insurenceGenId)}` +
    `&referenceNo=${encodeURIComponent(this.referenceNo)}` +
    `&assetNumber=${encodeURIComponent(this.assetNumber)}`;

  this.view = 'loading';

  this.service.getService(
    this.apiConstant.Get_ILA,
    request
  ).subscribe({
    next: (res: any) => {
      const d = res?.data;

      if (res?.httpStatus !== 'OK' || !d) {
        console.error('ILA data missing:', res);
        this.die('invalid');
        return;
      }

      // Verify that the response matches the requested record.
      console.log('[Workshop] Link parameters:', {
  companyGenId: this.companyGenId,
  insurenceGenId: this.insurenceGenId,
  referenceNo: this.referenceNo,
  assetNumber: this.assetNumber
});

console.log('[Workshop] API response identifiers:', {
  companyGenId: d.companyGenId,
  insurenceGenId: d.insurenceGenId,
  referenceNo: d.referenceNo,
  otherRefNo: d.otherRefNo,
  asset: d.asset
});
      if (
        String(d.companyGenId ?? '') !== this.companyGenId ||
        String(d.insurenceGenId ?? '') !== this.insurenceGenId ||
        String(d.referenceNo ?? d.otherRefNo ?? '') !== this.referenceNo ||
        String(d.asset ?? '') !== this.assetNumber
      ) {
        console.error('ILA record does not match link parameters.');
        this.die('invalid');
        return;
      }

      // Map saved ILA data to the existing form model.
      this.report = {
        fullName: d.fullName || d.surveyorName || '',
        address: d.address || '',
        otherRefNo: d.otherRefNo || d.referenceNo || '',
        policyNo: d.policyNo || '',
        claimNo: d.claimNo || '',
        insuredName: d.insuredName || '',
        asset: d.asset || '',
        chassisNo: d.chassisNo || '',
        motorNo: d.motorNo || '',
        makeVariant: d.makeVariant || '',
        model: d.model || '',
        dateOfLoss: d.dateOfLoss || '',
        workshop: d.workshop || '',
        workshopAddress: d.address || '',
        insurer: d.insurer || '',
        licenseNumber: d.licenseNumber || '',
        licenseValidity: d.licenseValidity || '',
        phoneNo: d.phoneNo || '',
        companyEmail: d.companyEmail || '',
        surveyorName: d.surveyorName || '',
        surveyorContact: d.surveyorContact || '',
        deputingAddress: d.deputingAddress || '',
        signatureImage: d.signatureImage || ''
      };

      this.estimates = {
        parts: Number(d.partsEstimated ?? 0),
        labour: Number(d.labourEstimated ?? 0),
        paint: Number(d.paintEstimated ?? 0)
      };

      this.settle = {
        parts: String(d.partsToSettle ?? ''),
        labour: String(d.labourToSettle ?? ''),
        paint: String(d.paintToSettle ?? '')
      };

      this.remarks = {
        parts: d.partsRemark || '',
        labour: d.labourRemark || '',
        paint: d.paintRemark || ''
      };

      this.findingsHtml = d.jasperHtml || '';
      this.today = d.reportDate || this.today;

      


this.manager = {
  name: String(d.workshopRepresentativeName ?? ''),
  designation: String(d.workshopManagerDesignation ?? 'Workshop Manager'),
  other: '',
  mobile: String(d.workshopManagerMobile ?? '')
};

this.declaration = d.workshopConfirmation === true;

this.outcomeNote = d.workshopResponseNote ?? '';

this.responseAt = d.workshopResponseDateTime || null;
this.approvalStatus =
  d.workshop_status === 'ACCEPTED_BY_WORKSHOP'
    ? 'Accepted by Workshop'
    : d.workshop_status === 'REJECTED_BY_WORKSHOP'
      ? 'Rejected by Workshop'
      : 'Pending Acceptance';
       this.workshopSubmitPopup =
  d.workshop_status === 'ACCEPTED_BY_WORKSHOP' ||
  d.workshop_status === 'REJECTED_BY_WORKSHOP';


this.cdr.detectChanges();


console.log('Manager populated from GET ILA:', this.manager);

this.cdr.detectChanges();


this.declaration = d.workshopConfirmation === true;

this.responseAt = d.workshopResponseDateTime || null;


      this.role = 'workshop';
      this.activeTab = 'workshop';
      this.linkStatus = 'active';
      this.showPartList = true;
      this.view = 'ready';
      this.cdr.detectChanges();

      // Load assessment parts independently of localStorage.
      
      // Load assessment parts independently of localStorage.
      this.partListLoading = true;

      const partsRequest =
        `?companyGenId=${encodeURIComponent(this.companyGenId)}` +
        `&insurenceGenId=${encodeURIComponent(this.insurenceGenId)}`;

      this.service.getService(
        this.apiConstant.Asesment_Pro_Parts_View,
        partsRequest
      ).subscribe({
       next: async (partsRes: any) => {
          console.log('Workshop parts API response:', partsRes);

          const rows = Array.isArray(partsRes?.data?.parts)
            ? partsRes.data.parts
            : [];

         this.parts = rows
  .sort((a: any, b: any) =>
    Number(a.sNo ?? 0) - Number(b.sNo ?? 0)
  )
  .map((p: any, index: number) => ({
    sr: index + 1,
    assessmentPartId: Number(p.id),
    name: p.partsName ?? '',
    estimated: Number(p.estimated ?? p.allowed ?? 0),
    allowed: Number(p.allowed ?? 0),
    remark: p.remarks === 'Not Allowed'
      ? 'Not Allowed'
      : 'Allowed',
    riComment: DEFAULT_RI_COMMENT,
    act: false,
    dem: '',
    stash: ''
  } as PartRow));

          await this.loadSavedWorkshopParts();

this.partListLoaded = true;
this.partListLoading = false;
this.cdr.detectChanges();

console.log('Workshop mapped parts with saved response:', this.parts);
        },
        error: (err: any) => {
          this.partListLoading = false;
          console.error('Public workshop parts API failed:', err);
          this.cdr.detectChanges();
        }
      });

    },
    error: (err: any) => {
      console.error('Public workshop ILA GET failed:', err);
      this.die('unreachable');
    }
  });
}

private loadSavedILA(): void {
  const companyGenId = localStorage.getItem('companyGenId');
  const insurenceGenId = localStorage.getItem('insurenceGenId');

  const referenceNo = this.report?.otherRefNo;
  const assetNumber = this.report?.asset;

  if (!companyGenId || !insurenceGenId || !referenceNo || !assetNumber) {
    console.warn('ILA GET: Required parameters are missing.');
    return;
  }

  const request =
    `${encodeURIComponent(companyGenId)}` +
    `&insurenceGenId=${encodeURIComponent(insurenceGenId)}` +
    `&referenceNo=${encodeURIComponent(referenceNo)}` +
    `&assetNumber=${encodeURIComponent(assetNumber)}`;

  this.service.getService(this.apiConstant.Get_ILA, request).subscribe({
    next: (res: any) => {
      const saved = res?.data;

      // No saved record: existing default data remains unchanged.
      if (res?.httpStatus !== 'OK' || !saved) {
        console.log('No saved ILA found. Using default data.');
        return;
      }
      // this.ilaSaved = true;//abhi

      this.approvalStatus =
  saved.workshop_status === 'ACCEPTED_BY_WORKSHOP'
    ? 'Accepted by Workshop'
    : saved.workshop_status === 'REJECTED_BY_WORKSHOP'
      ? 'Rejected by Workshop'
      : 'Pending Acceptance';

this.outcomeNote = saved.workshopResponseNote || '';
this.responseAt = saved.workshopResponseDateTime
  || 'Not recorded';

  // Restore Workshop values in Survey Wizard ILA
this.manager = {
  name: String(saved.workshopRepresentativeName ?? ''),
  designation: String(
    saved.workshopManagerDesignation ?? 'Workshop Manager'
  ),
  other: '',
  mobile: String(saved.workshopManagerMobile ?? '')
};

this.declaration = saved.workshopConfirmation === true;

this.cdr.detectChanges();
      // Restore saved report details.
      this.report = {
        ...this.report,
        ...saved,
        workshopAddress: saved.address || this.report.workshopAddress || '',
        signatureImage: saved.signatureImage || ''
      };
      this.loadWorkshopMedia();//abhi

      // Restore saved estimates.
      this.estimates = {
        ...this.estimates,
        parts: Number(saved.partsEstimated ?? 0),
        labour: Number(saved.labourEstimated ?? 0),
        paint: Number(saved.paintEstimated ?? 0)
      };

      // Restore settlement values and remarks.
      this.settle = {
        parts: String(saved.partsToSettle ?? ''),
        labour: String(saved.labourToSettle ?? ''),
        paint: String(saved.paintToSettle ?? '')
      };

      this.settlePartsEdited = true;

      this.remarks = {
        parts: saved.partsRemark || '',
        labour: saved.labourRemark || '',
        paint: saved.paintRemark || ''
      };

      // Restore report date and findings.
      if (saved.reportDate) {
        this.today = saved.reportDate;
      }

      if (saved.jasperHtml) {
        this.findingsHtml = saved.jasperHtml;
      }

      this.cdr.detectChanges();

      // Populate the findings editor after Angular renders it.
      setTimeout(() => {
        const editor = this.host.nativeElement.querySelector(
          '.editor'
        ) as HTMLElement | null;

        if (editor) {
          editor.innerHTML = this.findingsHtml || '';
        }
      });

      console.log('Saved ILA loaded successfully:', saved);
    },
    error: (err: any) => {
      // GET failure should not prevent the default form from opening.
      console.warn('ILA GET failed. Keeping default data.', err);
    }
  });
}

private loadWorkshopMedia(): void {
  const companyGenId = localStorage.getItem('companyGenId') || '';
  const insurenceGenId = localStorage.getItem('insurenceGenId') || '';
  const referenceNo = this.report?.otherRefNo || '';
  const vehicleNumber = this.report?.asset || '';

  if (!companyGenId || !insurenceGenId || !referenceNo || !vehicleNumber) {
    console.warn('Workshop media: required IDs missing');
    return;
  }

  const loadList = (
    requestFor: 'images' | 'documents',
    uploadType: 'images' | 'document'
  ): void => {
    const query =
      `?companyGenId=${encodeURIComponent(companyGenId)}` +
      `&insurenceGenId=${encodeURIComponent(insurenceGenId)}` +
      `&vehicleNumber=${encodeURIComponent(vehicleNumber)}` +
      `&requestFor=${requestFor}`;

    this.service.getService(
      this.apiConstant.finalDocumentView,
      query
    ).subscribe({
      next: (res: any) => {
        const items = Array.isArray(res?.data) ? res.data : [];

        const getName = (item: any): string =>
          String(item?.imgName || item?.docName || '')
            .replace(/\.[^.]+$/, '')
            .toUpperCase();

        const getUuid = (item: any): string =>
          String(item?.imgUuid || item?.docUuid || '');

        const workshopItems = items.filter((item: any) =>
          getName(item).startsWith('WORKSHOP_') && getUuid(item)
        );

        if (requestFor === 'images') {
          this.selfie = null;
          this.vehicle = [];
        }

        workshopItems.forEach((item: any) => {
          const name = getName(item);
          const uuid = getUuid(item);

          if (
            requestFor === 'images' &&
            name !== 'WORKSHOP_SELFIE' &&
            !/^WORKSHOP_VEHICLE_\d+$/.test(name)
          ) {
            return;
          }

          if (
            requestFor === 'documents' &&
            name !== 'WORKSHOP_SIGNATURE'
          ) {
            return;
          }

          const fileQuery =
            `?uuid=${encodeURIComponent(uuid)}` +
            `&referenceNo=${encodeURIComponent(referenceNo)}` +
            `&uploadType=${uploadType}`;

          this.service.getService(
            this.apiConstant.getFileByReferenceNoAndUid,
            fileQuery
          ).subscribe({
            next: (fileRes: any) => {
              let base64 = fileRes?.data?.base64Data;
              if (!base64) return;

              if (base64.includes(',')) {
                base64 = base64.split(',')[1];
              }

              const imageUrl = `data:image/png;base64,${base64}`;

              if (name === 'WORKSHOP_SELFIE') {
                this.selfie = imageUrl;
              } else if (name === 'WORKSHOP_SIGNATURE') {
                this.workshopSignatureImage = imageUrl;
              } else if (/^WORKSHOP_VEHICLE_\d+$/.test(name)) {
                const index = Number(name.match(/\d+$/)?.[0]) - 1;
                this.vehicle[index] = imageUrl;
              }

              this.cdr.detectChanges();
            },
            error: (err: any) =>
              console.error('Workshop media fetch failed:', name, err)
          });
        });
      },
      error: (err: any) =>
        console.error('Workshop media list failed:', requestFor, err)
    });
  };

  loadList('images', 'images');
  loadList('documents', 'document');
}


openPublicWorkshopShare(): void {

 if (!this.ilaSaved) {
  this.showSaveFirstPopup = true;
  this.cdr.detectChanges();
  return;
}

  const companyGenId =
    localStorage.getItem('companyGenId') || this.companyGenId;

  const insurenceGenId =
    localStorage.getItem('insurenceGenId') || this.insurenceGenId;

  const referenceNo = this.report?.otherRefNo || this.referenceNo;
  const assetNumber = this.report?.asset || this.assetNumber;

  if (!companyGenId || !insurenceGenId || !referenceNo || !assetNumber) {
    window.alert(
      'Workshop link generate nahi hui. Company ID, Insurance ID, Reference No. aur Asset Number check karo.'
    );
    return;
  }

  const params = new URLSearchParams({
    companyGenId,
    insurenceGenId,
    referenceNo,
    assetNumber
  });

  // Angular app ke base URL ko preserve karega.
  const basePath = new URL(document.baseURI).pathname;
const url = new URL(
  `${basePath.replace(/\/?$/, '/') }work-approval`,
  window.location.origin
);

url.search = params.toString();

  // Link screen par dikhao; clipboard permission par depend nahi karega.
  //window.prompt('Workshop link — copy karke workshop ko bhejo:', url.href);
   this.publicWorkshopShareUrl = url.href;

this.shResetMsg('wa');
this.shResetMsg('sms');
this.shResetMsg('mail');

this.showShare();

}
closeSaveFirstPopup(): void {
  this.showSaveFirstPopup = false;
}
//
saveAndOpenWorkshopShare(): void {
  if (this.saving) return;

  this.openWorkshopShareAfterSave = true;
  this.saveILA('SURVEYOR_SAVED');
}
//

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

        this.cdr.detectChanges();
        console.log('Registration Address:', this.registrationAddress);
      }
    },
    error: (err: any) => {
      console.error('Registration Details API Error:', err);
    }
  });
}


saveILA(
  ilaStatus:
    | 'SURVEYOR_SAVED'
    | 'LINK_GENERATED'
    | 'WORKSHOP_ACCEPTED'
    | 'WORKSHOP_REJECTED' = 'SURVEYOR_SAVED',
  workshopNote: string = ''
): void {
 
const companyGenId =
  this.companyGenId || localStorage.getItem('companyGenId') || '';

const insurenceGenId =
  this.insurenceGenId || localStorage.getItem('insurenceGenId') || '';

  if (!companyGenId || !insurenceGenId || !this.report?.otherRefNo) {
  this.openWorkshopShareAfterSave = false;
  this.say('Company ID, Insurance ID or Reference No. missing.', true);
  return;
}

  if (this.saving) {
    return;
  }

  const payload = this.buildILAPayload(ilaStatus);

  if (
  ilaStatus === 'WORKSHOP_ACCEPTED' ||
  ilaStatus === 'WORKSHOP_REJECTED'
) {
  payload.workshop_status =
    ilaStatus === 'WORKSHOP_ACCEPTED'
      ? 'ACCEPTED_BY_WORKSHOP'
      : 'REJECTED_BY_WORKSHOP';

  payload.workshopResponseNote = workshopNote;
}
  this.saving = true;

  this.http.post<any>(this.apiConstant.Save_ILA, payload).subscribe({
    next: (res: any) => {
      this.saving = false;

      if (res?.httpStatus && res.httpStatus !== 'OK') {
        console.error('Save ILA rejected:', res);
        this.say(res.message || 'ILA save failed.', true);
        this.cdr.detectChanges();
        return;
      }

      //
      if (
  ilaStatus === 'SURVEYOR_SAVED' ||
  ilaStatus === 'LINK_GENERATED'
) {
  this.ilaSaved = true;
}
//
if (this.openWorkshopShareAfterSave) {
  this.openWorkshopShareAfterSave = false;
  this.showSaveFirstPopup = false;

  this.cdr.detectChanges();

  this.openPublicWorkshopShare();
  return;
}

      if (
  this.publicWorkshopMode &&
  (
    ilaStatus === 'WORKSHOP_ACCEPTED' ||
    ilaStatus === 'WORKSHOP_REJECTED'
  )
) {
  this.workshopSubmitPopup = true;
}

      this.say(res?.message || 'ILA saved successfully.');
      this.cdr.detectChanges();
    },

    error: (err: any) => {
  this.saving = false;
  this.openWorkshopShareAfterSave = false;
  console.error('Save ILA failed:', err);
      this.say(
        err?.error?.message || 'ILA save failed. Check the API response.',
        true
      );
      this.cdr.detectChanges();
    }
  });
}

private formatDateDDMMYYYY(value: any): string {
  if (!value) return '';

  const date = new Date(value);
  if (isNaN(date.getTime())) return String(value);

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}
  ngOnDestroy(): void {
    clearTimeout(this.saveTimer); clearTimeout(this.toastTimer);
    this.flushDraft();
  }

  @HostListener('window:online') @HostListener('window:offline') onNet(): void { this.online = navigator.onLine; }
  @HostListener('window:pagehide') @HostListener('document:visibilitychange') flushDraft(): void {
    if (this.saveTimer && this.canEdit) { clearTimeout(this.saveTimer); this.saveTimer = null; this.saveDraft(); }
  }
  @HostListener('window:resize') onResize(): void { this.resizeSig(); }

  private fmtDate(d: Date): string { const p = (n: number) => String(n).padStart(2, '0'); return `${p(d.getDate())}-${p(d.getMonth() + 1)}-${d.getFullYear()}`; }

  //date 
  get todayForDatePicker(): string {
  const parts = this.today.split('-');

  if (parts.length !== 3) {
    return '';
  }

  const [day, month, year] = parts;
  return `${year}-${month}-${day}`;
}

openReportDatePicker(input: HTMLInputElement): void {
  if (typeof input.showPicker === 'function') {
    input.showPicker();
  } else {
    input.click();
  }
}

onReportDateChange(event: Event): void {
  const input = event.target as HTMLInputElement;

  if (!input.value) {
    return;
  }

  const [year, month, day] = input.value.split('-');
  this.today = `${day}-${month}-${year}`;
  this.cdr.detectChanges();
}
//

  load(): void {
    if (!this.token) { this.die('invalid'); return; }
    if (this.view !== 'ready') this.view = 'loading';
    this.api.getState(this.token).subscribe({
      next: st => this.applyState(st),
      error: e => this.die(e?.status === 410 ? 'closed' : [401, 403, 404].includes(e?.status) ? 'invalid' : 'unreachable')
    });
  }

  private die(reason: WorkApprovalComponent['deadReason']): void { this.deadReason = reason; this.view = 'dead'; this.cdr.markForCheck(); }

  private applyState(st: WorkApprovalState): void {
this.role = this.previewMode
  ? this.activeTab
  : (st.role === 'surveyor' ? 'surveyor' : 'workshop');
      this.linkStatus = st.status; this.linkVersion = st.version ?? null; this.expiresAt = st.expiresAt ?? null;
    this.claimSettled = !!st.claimSettled; this.links = st.links || []; this.revisions = st.revisions || [];
    this.appliedRevisionId = st.appliedRevisionId || null;
    this.report = st.report; this.estimates = st.estimates; this.findingsHtml = st.findingsHtml || this.defaultFindings(st.report);
    this.parts = st.parts.map(p => ({ ...p, riComment: DEFAULT_RI_COMMENT, act: false, dem: '', stash: '' }));

    const stt = String(st.status || 'active').toLowerCase();
    if (this.role === 'workshop' && stt !== 'active') { this.die((['used', 'revoked', 'expired'].includes(stt) ? stt : 'closed') as WorkApprovalComponent['deadReason']); return; }
    this.view = 'ready';
    this.fetchState = this.appliedRevisionId && this.appliedRevisionId === this.latestRevision?.id ? 'done' : 'idle';
    if (this.role === 'workshop') {
  this.showPartList = true;

  if (!this.previewMode) {
    this.restoreDraft();
  }
}
    setTimeout(() => this.resizeSig());
  }

  private defaultFindings(r: ReportHeader): string {
    return `<p><em>The estimate and supporting claim documents have been examined on behalf of <strong>${this.esc(r.insurer)}</strong>. ` +
      `The part-wise decisions and <strong>Initial Loss Assessment (ILA)</strong> below indicate the proposed repair/replacement scope for ` +
      `<strong>${this.esc(r.workshop)}</strong>. The workshop shall review the assessed parts and submit its part-wise and labour demands in the respective sections.</em></p>` +
      `<p><strong>Repairs shall commence only after approval and remain strictly within the authorised scope.</strong> ` +
      `Any supplementary parts or change in repair method must be reported to the surveyor and separately authorised before execution. ` +
      `<strong>Chassis No.:</strong> ${this.esc(r.chassisNo)} | <strong>Engine No.:</strong> ${this.esc(r.motorNo)}</p>`;
  }
  esc(v: unknown): string {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
  }

  /* =====================================================================
     derived values
     ===================================================================== */
  get linkActive(): boolean { return this.linkStatus === 'active'; }
  // get canEdit(): boolean { return this.role === 'workshop' && !this.submitted && !this.submitting && this.linkActive; }

  //abhi start to allow edit in preview mode
 
get canEdit(): boolean {
  return this.role === 'workshop' &&
    !this.submitted &&
    !this.submitting &&
    this.linkActive;
}

//abhi end
  get latestRevision(): Revision | null { return this.revisions.length ? this.revisions[this.revisions.length - 1] : null; }
  get earlierRevisions(): Revision[] { return this.revisions.slice(0, -1).reverse(); }
  get nextVersion(): number { return Math.max(0, ...this.links.map(l => l.version)) + 1; }
  get currentLink(): LinkRecord | undefined { return this.links.find(l => l.token === this.token); }
  get isMobile(): boolean {
    const ua = navigator.userAgent, nav = navigator as any;
    return /Android|iPhone|iPad|iPod/i.test(ua) || !!nav.userAgentData?.mobile || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  get estParts(): number { return this.estimates.parts != null ? this.estimates.parts : r2(this.parts.reduce((s, p) => s + p.estimated, 0)); }
  get estTotal(): number { return r2(this.estParts + (Number(this.estimates.labour) || 0) + (Number(this.estimates.paint) || 0)); }
  get allowedTotal(): number { return r2(this.parts.reduce((s, p) => s + p.allowed, 0)); }          // surveyor's figure, never altered
  get estListTotal(): number { return r2(this.parts.reduce((s, p) => s + p.estimated, 0)); }
  get listTotal(): number { return r2(this.parts.reduce((s, p) => s + effAllowed(p), 0)); }        // incl. workshop changes
  get actCount(): number { return this.parts.filter(p => p.act).length; }

  get settlePartsValue(): string { return this.settlePartsEdited ? this.settle.parts : this.listTotal.toFixed(2); }
  get partsToSettle(): number { return parseAmt(this.settlePartsValue) ?? this.listTotal; }
  get settleHint(): string {
    const v = parseAmt(this.settlePartsValue);
    return this.settlePartsEdited && (v == null || v !== this.listTotal) ? 'Edited · list ' + rupee(this.listTotal) : 'Auto-filled';
  }
  get settleEdited(): boolean { const v = parseAmt(this.settlePartsValue); return this.settlePartsEdited && (v == null || v !== this.listTotal); }

  get totals(): Totals {
    const lab = parseAmt(this.settle.labour) || 0, pnt = parseAmt(this.settle.paint) || 0, parts = this.partsToSettle, sv = this.allowedTotal;
    const total = r2(parts + lab + pnt);
    return { allowedBySurveyor: sv, demandedByWorkshop: r2(total - sv), partsRevision: r2(parts - sv), labour: r2(lab), paint: r2(pnt), total };
  }
  get demCaption(): string {
    const t = this.totals;
    return 'Labour + Paint' + (t.partsRevision ? ` ${t.partsRevision > 0 ? '+' : '−'} parts revised ₹${formatINR(Math.abs(t.partsRevision))}` : '');
  }

  revTag(kind: 'parts' | 'labour' | 'paint'): string {
    const orig = kind === 'parts' ? this.allowedTotal
      : kind === 'labour' ? Number(this.estimates.labourAllowed ?? this.estimates.labour) || 0
      : Number(this.estimates.paintAllowed ?? this.estimates.paint) || 0;
    const v = kind === 'parts' ? parseAmt(this.settlePartsValue) : parseAmt(this.settle[kind]);
    let s = '';
    if (v != null) { const d = r2(v - orig); if (d !== 0) s = `Revised ${d > 0 ? '+' : '−'}${rupee(Math.abs(d))} vs ${rupee(orig)}`; }
    const edited = kind === 'parts' ? this.remarks.parts.trim() !== DEFAULT_PARTS_REMARK : this.remarks[kind].trim() !== '';
    return edited ? (s ? s + ' · ' : '') + 'remark edited' : s;
  }

  get shareCtx(): ShareCtx {
    const r = this.report;
    return { claim: r.claimNo, veh: r.asset, ws: r.workshop, sv: r.surveyorName || '', svc: (r.surveyorContact || '').replace(/[()]/g, ''), firm: r.fullName };
  }
  get linkStripText(): string {
    const v = this.linkVersion ? ' v' + this.linkVersion : '';
    if (this.submitted) return '🔒 Link expired — response submitted. You can still download or print this copy.';
    if (this.role === 'surveyor') {
      return `🔗 Workshop link${v}: ${this.linkActive ? 'ready to send' : 'closed (' + (this.linkStatus === 'used' ? 'used by the workshop' : this.linkStatus) + ')'}${this.claimSettled ? ' · claim settled' : ''} · single-use · closes when the workshop submits`;
    }
    return `🔒 Secure single-use link${v ? ' ·' + v : ''} · expires when you submit` + (this.expiresAt ? ` or on ${new Date(this.expiresAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}` : '');
  }
  get deadTitle(): string { return this.deadReason === 'used' ? 'This link has already been used' : this.deadReason === 'unreachable' ? 'We could not load this link' : 'This link is no longer active'; }
  get deadMsg(): string {
    switch (this.deadReason) {
      case 'used': return 'This work approval was already submitted. For security, a link works only once and can never be reopened. If a further response is needed, your surveyor will send a new link.';
      case 'revoked': return 'The surveyor has withdrawn this link and may have sent you a new one. Please use the latest link you received.';
      case 'expired': return 'This link has expired.';
      case 'closed': return 'This link has already been used or is no longer valid. A link works only once. If a further response is needed, your surveyor will send a new link.';
      case 'unreachable': return 'We could not check this link right now. Please check your internet connection and try again. If it keeps happening, ask your surveyor for a new link.';
      default: return 'This link is invalid or no longer exists.';
    }
  }

  /* part-table helpers */
  readonly trackSr = (_: number, p: { sr: number }) => p.sr;
  status(p: PartRow): PartStatus { return statusFor(p); }
  stClass(p: PartRow): string { return ST_CLASS[statusFor(p)] || 'pl-badge'; }
  stHint(p: PartRow): string { return ST_HINT[statusFor(p)] || ''; }
  changed(p: PartRow): boolean { return isChanged(p); }
  get plMeta(): string { return ''; }

  effAllowed(p: PartRow): number {
  const value = p.act ? Number(p.dem) : null;

  return value !== null && Number.isFinite(value)
    ? value
    : Number(p.allowed) || 0;
}
  /* =====================================================================
     part list + settlement inputs
     ===================================================================== */
  togglePartList(): void {
  this.showPartList = !this.showPartList;

  if (this.showPartList && !this.partListLoaded) {
    this.loadAssessmentParts();
  }
}

  onAct(ev: Event, p: PartRow): void {
    const cb = ev.target as HTMLInputElement;
    p.act = cb.checked;
    if (p.act) {
      p.dem = (p.allowed > 0 ? p.allowed : p.estimated).toFixed(2);            // start from the surveyor's figure, or the estimate for a part not yet allowed
      if (p.stash) { p.riComment = p.stash; p.stash = ''; }
    } else {
      p.dem = '';
      if (p.riComment !== DEFAULT_RI_COMMENT) { p.stash = p.riComment; p.riComment = DEFAULT_RI_COMMENT; }
    }
    delete this.errors['dem-' + p.sr];
    this.queueSave();
    if (p.act) setTimeout(() => { const i = this.q<HTMLInputElement>('#dem-' + p.sr); i?.focus(); i?.select(); });
  }

  onDem(ev: Event, p: PartRow): void {
    const t = ev.target as HTMLInputElement, c = cleanAmt(t.value);
    if (c !== t.value) t.value = c;
    p.dem = c; delete this.errors['dem-' + p.sr]; this.queueSave();
  }
  onDemBlur(ev: Event, p: PartRow): void {
    const t = ev.target as HTMLInputElement, n = parseAmt(t.value);
    p.dem = (n == null ? p.allowed : n).toFixed(2); t.value = p.dem;
  }
  onCmt(ev: Event, p: PartRow): void { p.riComment = (ev.target as HTMLTextAreaElement).value; this.queueSave(); }

  onAmt(ev: Event, key: 'parts' | 'labour' | 'paint'): void {
    const t = ev.target as HTMLInputElement, c = cleanAmt(t.value);
    if (c !== t.value) t.value = c;
    this.settle[key] = c;
    if (key === 'parts') this.settlePartsEdited = true;
    delete this.errors[key === 'parts' ? 'settleParts' : key === 'labour' ? 'accidentalLabour' : 'paintingLabour'];
    this.queueSave();
  }
  onAmtBlur(ev: Event, key: 'parts' | 'labour' | 'paint'): void {
    const t = ev.target as HTMLInputElement, n = parseAmt(t.value);
    if (n != null) { t.value = n.toFixed(2); this.settle[key] = t.value; }
  }
  resetSettleParts(): void { this.settlePartsEdited = false; this.settle.parts = ''; delete this.errors['settleParts']; this.queueSave(); }
  onRemark(ev: Event, key: 'parts' | 'labour' | 'paint'): void { this.remarks[key] = (ev.target as HTMLTextAreaElement).value; this.autoGrow(ev.target as HTMLTextAreaElement); this.queueSave(); }
  autoGrow(el: HTMLTextAreaElement): void { el.style.height = 'auto'; el.style.height = Math.max(30, el.scrollHeight + 2) + 'px'; }

  onField(id: string, ev?: Event): void {
    delete this.errors[id];
    if (id === 'managerName' || id === 'typedSig') { delete this.errors['managerSignature']; }
    if (ev) { const t = ev.target as HTMLInputElement; if (id === 'managerName') this.manager.name = t.value; if (id === 'managerMobile') this.manager.mobile = t.value; if (id === 'managerDesignationOther') this.manager.other = t.value; }
    if (this.typedSig && (id === 'managerName' || id === 'typedSig')) this.drawTyped();
    this.queueSave();
  }
  onDesignation(ev: Event): void {
    this.manager.designation = (ev.target as HTMLSelectElement).value;
    if (this.manager.designation !== 'Other') { this.manager.other = ''; delete this.errors['managerDesignationOther']; }
    this.queueSave();
  }
  onTypedSig(ev: Event): void { this.typedSig = (ev.target as HTMLInputElement).checked; this.drawTyped(); delete this.errors['managerSignature']; this.queueSave(); }
  onDeclaration(ev: Event): void { this.declaration = (ev.target as HTMLInputElement).checked; delete this.errors['acceptDeclaration']; }
  get designation(): string { return this.manager.designation === 'Other' ? this.manager.other.trim() : this.manager.designation; }

  /* =====================================================================
     draft autosave (text only — photos / signature are never written to shared-device storage)
     ===================================================================== */
  private get draftKey(): string { return 'wa-draft:' + this.token; }
  queueSave(): void {
    if (!this.canEdit) return;
    clearTimeout(this.saveTimer); this.saveChip = 'Saving…';
    this.saveTimer = setTimeout(() => { this.saveTimer = null; this.saveDraft(); this.cdr.markForCheck(); }, 600);
  }
  private saveDraft(): void {
    try {
      localStorage.setItem(this.draftKey, JSON.stringify({
        settle: this.settle, sp: this.settlePartsEdited, remarks: this.remarks, manager: this.manager, typed: this.typedSig,
        c: this.parts.map(p => [p.sr, p.riComment, p.act, p.dem, p.stash])
      }));
      this.saveChip = 'Draft saved ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch { this.saveChip = 'Auto-save unavailable'; }
  }
  private restoreDraft(): void {
    let d: any = null;
    try { d = JSON.parse(localStorage.getItem(this.draftKey) || 'null'); } catch { /* ignore */ }
    if (!d) return;
    Object.assign(this.settle, d.settle || {}); Object.assign(this.remarks, d.remarks || {}); Object.assign(this.manager, d.manager || {});
    this.settlePartsEdited = !!d.sp; this.typedSig = !!d.typed;
    (d.c || []).forEach(([sr, c, act, dem, stash]: [number, string, boolean, string, string]) => {
      const p = this.parts.find(x => x.sr === sr); if (!p) return;
      p.riComment = c; p.act = !!act; p.dem = act ? String(dem ?? '') : ''; p.stash = stash || '';
      if (!p.act && c !== DEFAULT_RI_COMMENT) { p.stash = c || ''; p.riComment = DEFAULT_RI_COMMENT; }
    });
    this.saveChip = 'Draft restored';
    setTimeout(() => { if (this.typedSig) this.drawTyped(); });
  }

  /** Back to the figures shown when the link opened. Name, signature and photographs are left alone. */
  resetFigures(): void {
    if (!this.canEdit || !confirm('Reset to the original figures? Part actions, comments, amounts and remarks you changed will be discarded.')) return;
    this.parts.forEach(p => { p.act = false; p.dem = ''; p.stash = ''; p.riComment = DEFAULT_RI_COMMENT; });
    this.settle = { parts: '', labour: '', paint: '' }; this.settlePartsEdited = false;
    this.remarks = { parts: DEFAULT_PARTS_REMARK, labour: '', paint: '' };
    this.errors = {}; this.errList = []; this.queueSave(); this.say('Figures restored to the original assessment.');
    setTimeout(() => this.host.nativeElement.querySelectorAll('textarea.one-line').forEach(t => this.autoGrow(t as HTMLTextAreaElement)));
  }

  /* =====================================================================
     signature pad
     ===================================================================== */
  @ViewChild('sigCanvas') set sigRef(el: ElementRef<HTMLCanvasElement> | undefined) {
    if (el && el.nativeElement !== this.sigCanvas) { this.sigCanvas = el.nativeElement; this.sigCtx = el.nativeElement.getContext('2d'); setTimeout(() => this.resizeSig()); }
  }
  resizeSig(): void {
    const c = this.sigCanvas, x = this.sigCtx; if (!c || !x) return;
    const ratio = window.devicePixelRatio || 1, r = c.getBoundingClientRect(); if (!r.width) return;
    const snap = this.sigInk ? c.toDataURL() : null;
    c.width = Math.round(r.width * ratio); c.height = Math.round(r.height * ratio);
    x.setTransform(ratio, 0, 0, ratio, 0, 0); x.lineWidth = 2; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#1B2A3C';
    if (snap) { const img = new Image(); img.onload = () => x.drawImage(img, 0, 0, r.width, r.height); img.src = snap; }
    if (this.typedSig) this.drawTyped();
  }
  private pt(e: PointerEvent): { x: number; y: number } { const r = this.sigCanvas!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  sigDown(e: PointerEvent): void {
    if (!this.canEdit || this.typedSig || !this.sigCtx) return;
    this.drawing = true; this.sigCanvas!.setPointerCapture(e.pointerId);
    const p = this.pt(e); this.sigCtx.beginPath(); this.sigCtx.moveTo(p.x, p.y); e.preventDefault();
  }
  sigMove(e: PointerEvent): void {
    if (!this.drawing || !this.sigCtx) return;
    const p = this.pt(e); this.sigCtx.lineTo(p.x, p.y); this.sigCtx.stroke(); this.sigInk = true; e.preventDefault();
  }
  sigUp(): void { const was = this.drawing; this.drawing = false; if (was && this.sigInk) delete this.errors['managerSignature']; }
  clearSig(): void {
    const r = this.sigCanvas?.getBoundingClientRect(); if (!r || !this.sigCtx) return;
    this.sigCtx.clearRect(0, 0, r.width, r.height); this.sigInk = false;
    if (this.typedSig) this.drawTyped();
  }
  private drawTyped(): void {
    const c = this.sigCanvas, x = this.sigCtx; if (!c || !x) return;
    const r = c.getBoundingClientRect(); x.clearRect(0, 0, r.width, r.height); this.sigInk = false;
    if (this.typedSig) {
      x.save(); x.fillStyle = '#1B2A3C'; x.font = 'italic 600 34px "Source Serif 4",Georgia,serif'; x.textBaseline = 'middle';
      x.fillText(this.manager.name.trim(), 16, r.height / 2, r.width - 32); x.restore();
    }
  }

  /* =====================================================================
     photographs — passport selfie (phones: compulsory on Accept / Reject) + vehicle photographs (optional)
     Replace the file inputs with your SURVEYMASTER claim camera if you have one: just push data-URLs into `vehicle`.
     ===================================================================== */
  private compress(file: File, max: number): Promise<string> {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .8));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
      img.src = url;
    });
  }
  async onSelfie(ev: Event): Promise<void> {
    const inp = ev.target as HTMLInputElement, f = inp.files?.[0]; inp.value = ''; if (!f) return;
    try { this.selfie = await this.compress(f, 720); this.cdr.markForCheck(); this.confirmDecision(); }
    catch { this.say('That image could not be read. Please try another photo.', true); }
  }
  async onVehicle(ev: Event): Promise<void> {
    const inp = ev.target as HTMLInputElement, fs = Array.from(inp.files || []).filter(f => f.type.startsWith('image/')); inp.value = ''; if (!fs.length) return;
    try { this.vehicle = this.vehicle.concat(await Promise.all(fs.map(f => this.compress(f, 1280)))); this.cdr.markForCheck(); }
    catch { this.say('That image could not be read. Please try another photo.', true); }
  }
  
removeVehicle(index: number): void {
  if (!this.canEdit) return;

  this.vehicle = this.vehicle.filter((_, i) => i !== index);

  if (this.vehicle.length === 0) {
    this.showVehiclePhotos = false;
  }

  this.cdr.markForCheck();
}


  /* =====================================================================
     validation
     ===================================================================== */
  private numOk(v: string): boolean { const n = parseAmt(v); return n != null && n >= 0 && n <= MAX_AMT; }
  private rules(outcome: Outcome): { id: string; label: string; msg: string; ok: boolean }[] {
    const acc = outcome === 'accept', mob = this.manager.mobile.replace(/[\s-]/g, '');
    const list = [
      { id: 'settleParts', label: 'To Settle Parts', msg: 'Enter an amount (0 if none), up to 9,99,999.99.', ok: !acc || this.numOk(this.settlePartsValue) },
      { id: 'accidentalLabour', label: 'To Settle Labour', msg: 'Enter an amount (0 if none), up to 9,99,999.99.', ok: !acc || this.numOk(this.settle.labour) },
      { id: 'paintingLabour', label: 'To Settle Paint', msg: 'Enter an amount (0 if none), up to 9,99,999.99.', ok: !acc || this.numOk(this.settle.paint) },
      { id: 'managerName', label: 'Manager name', msg: 'Enter the manager’s full name.', ok: this.manager.name.trim().length > 1 },
      { id: 'managerDesignationOther', label: 'Designation', msg: 'Specify the manager’s designation.', ok: this.manager.designation !== 'Other' || this.manager.other.trim().length > 1 },
      { id: 'managerMobile', label: 'Mobile number', msg: 'Enter a valid 10-digit mobile number, or leave it blank.', ok: !mob || /^(?:\+?91|0)?[6-9]\d{9}$/.test(mob) },
      { id: 'managerSignature', label: 'Signature', msg: 'Sign in the box, or tick “Use typed name”.', ok: !acc || this.sigInk || (this.typedSig && this.manager.name.trim().length > 1) },
      { id: 'acceptDeclaration', label: 'Authorisation', msg: 'Tick the authorisation statement.', ok: this.declaration }
    ];
    const rows = acc ? this.parts.filter(p => p.act).map(p => {
      const v = parseAmt(p.dem);
      return { id: 'dem-' + p.sr, label: `Part ${p.sr} – ${p.name}`,
        msg: p.allowed > 0 ? 'Enter the amount (0.00 if not required, max 9,99,999.99).' : 'Enter an amount above 0.00 (max 9,99,999.99), or untick Action.',
        ok: v != null && v <= MAX_AMT && (p.allowed > 0 || v > 0) };
    }) : [];
    return list.concat(rows);
  }
  validate(outcome: Outcome): boolean {
    const bad = this.rules(outcome).filter(r => !r.ok);
    this.errors = {}; bad.forEach(b => (this.errors[b.id] = b.msg));
    this.errList = bad.map(b => ({ id: b.id, label: b.label, msg: b.msg }));
    if (bad.length) this.focusField(bad[0].id);
    return !bad.length;
  }
  focusField(id: string): void {
    if (/^dem-/.test(id) && !this.showPartList) this.showPartList = true;
    setTimeout(() => {
      const el = document.getElementById(id) || this.q<HTMLElement>('#' + id); if (!el) return;
      el.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => el.focus({ preventScroll: true }), 250);
    });
  }

  /* =====================================================================
     decision flow:  validate -> (phone: selfie) -> confirm dialog -> submit -> link expires
     ===================================================================== */
  
startDecision(o: Outcome): void {
  if (!this.canEdit || !this.validate(o)) return;

  this.pending = o;

  if (!this.selfie) {
    this.say('Please upload passport-size photo.', true);
    return;
  }

  this.confirmDecision();
}

  private confirmDecision(): void {
    if (!this.pending || (this.isMobile && !this.selfie)) return;
    this.dlgNote = ''; this.dlgErr = ''; this.decisionDlg?.nativeElement.showModal();
  }
  cancelDecision(): void { this.decisionDlg?.nativeElement.close(); }
  okDecision(): void {
    const o = OUTCOME_TEXT[this.pending!];
    if (o.note && this.dlgNote.trim().length < 3) { this.dlgErr = 'This field is required.'; return; }
    
if (this.publicWorkshopMode) {
  const outcome = this.pending!;
  const note = o.note ? this.dlgNote.trim() : '';

  this.decisionDlg?.nativeElement.close();
  this.submitWorkshopDetails(outcome, note);
  return;
}

this.decisionDlg?.nativeElement.close();
this.submit(this.pending!, o.note ? this.dlgNote.trim() : '');

  }

  private payload(outcome: Outcome, note: string): SubmitPayload {
    const acc = outcome === 'accept', t = this.totals;
    return {
      token: this.token, version: this.linkVersion, claimNo: this.report.claimNo, outcome, note,
      settlement: acc ? {
        estimatedTotal: this.estTotal,
        parts: { estimated: this.estParts, toSettle: this.partsToSettle, remark: this.remarks.parts.trim() },
        labour: { estimated: this.estimates.labour, toSettle: t.labour, remark: this.remarks.labour.trim() },
        paint: { estimated: this.estimates.paint, toSettle: t.paint, remark: this.remarks.paint.trim() }
      } : null,
      partDemands: acc ? this.parts.filter(p => p.act).map(p => ({ sr: p.sr, part: p.name, status: statusFor(p), estimated: p.estimated, allowedBySurveyor: p.allowed, demanded: effAllowed(p) })) : [],
      partComments: this.parts.filter(p => p.riComment.trim()).map(p => ({ sr: p.sr, comment: p.riComment.trim() })),
      totals: acc ? t : null,
      manager: { name: this.manager.name.trim(), designation: this.designation, mobile: this.manager.mobile.trim() },
      signature: acc ? this.sigCanvas!.toDataURL('image/png') : null,
      photo: this.selfie, vehiclePhotos: acc ? this.vehicle : [],
      declaration: true, clientTime: new Date().toISOString()
    };
  }

  private submit(outcome: Outcome, note: string): void {
    if (this.submitting) return;
    if (!navigator.onLine) { this.say('You are offline. Your entries are saved on this device — reconnect, then submit again.', true); return; }
    this.submitting = true; this.statusMsg = 'Submitting…'; this.statusBad = false;
    const body = this.payload(outcome, note);
    const base = this.snapshotBase();            // what the workshop was shown — captured before the form changes
    this.api.submit(this.token, body).subscribe({     // final submit waits for server confirmation (no optimistic UI)
      next: res => this.finalize(outcome, note, res, body, base),
      error: e => {
        this.submitting = false;
        if (e?.status === 410) { this.die('used'); return; }
        this.say(!navigator.onLine ? 'You are offline. Your entries are saved on this device — reconnect, then submit again.'
          : e?.status === 409 ? 'The claim is settled, or this item was already handled. Refresh and check its status.'
          : e?.status >= 500 ? 'The server had a problem. Your entries are safe — please try again in a moment.'
          : 'The submission did not complete. Your entries are safe — please try again.', true);
      }
    });
  }

  private snapshotBase(): Revision['base'] {
    return {
      parts: this.parts.map(p => ({ sr: p.sr, name: p.name, estimated: p.estimated, allowed: p.allowed })),
      estimates: { parts: this.estParts, labour: Number(this.estimates.labour) || 0, paint: Number(this.estimates.paint) || 0 },
      original: { parts: this.allowedTotal, labour: Number(this.estimates.labourAllowed ?? this.estimates.labour) || 0, paint: Number(this.estimates.paintAllowed ?? this.estimates.paint) || 0 },
      remarks: { parts: DEFAULT_PARTS_REMARK, labour: '', paint: '' }
    };
  }

  private finalize(outcome: Outcome, note: string, res: SubmitResponse, body: SubmitPayload, base: Revision['base']): void {
    res = res || ({} as SubmitResponse);   // a bare 204 from the server still completes the flow
    const submittedAt = res.submittedAt || new Date().toISOString();
    const ackId = res.ackId || 'WA-' + Array.from(crypto.getRandomValues(new Uint8Array(5))).map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
    this.submitted = true; this.submitting = false; if (res.version) this.linkVersion = res.version;
    try { localStorage.removeItem(this.draftKey); } catch { /* ignore */ }
    this.linkStatus = 'used';
    const acc = outcome === 'accept';
    this.mySubmission = res.revision || {
      id: 'local', version: this.linkVersion, token: this.token, outcome, note, submittedAt, ackId, manager: body.manager, base,
      revised: acc ? {
        parts: this.parts.filter(p => p.act).map(p => ({ sr: p.sr, name: p.name, status: statusFor(p), estimated: p.estimated, original: p.allowed, revised: effAllowed(p), comment: (p.riComment || '').trim() })),
        settle: { parts: this.partsToSettle, labour: this.totals.labour, paint: this.totals.paint },
        remarks: { parts: this.remarks.parts.trim(), labour: this.remarks.labour.trim(), paint: this.remarks.paint.trim() },
        totals: this.totals
      } : null,
      review: { status: acc ? 'pending' : 'n/a' }
    };
    this.ackId = ackId; this.approvalStatus = OUTCOME_TEXT[outcome].status;
    this.responseAt = new Date(submittedAt).toLocaleString('en-IN'); this.outcomeNote = note;
    this.statusMsg = OUTCOME_TEXT[outcome].status; this.statusBad = false;
    this.saveChip = 'Submitted';
    this.cdr.detectChanges();
    this.q<HTMLElement>('.receipt')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    this.autoPdf(this.mySubmission);
  }

  /* =====================================================================
     PDF — one function for Save, Print, Download and the post-submit copy, so they can never disagree.
     One screenshot of an off-screen CLONE, cut into page-sized slices at row boundaries, footer drawn by jsPDF.
     npm i html2canvas jspdf
     ===================================================================== */
  private async renderPdf(forceParts = false): Promise<any> {
    const src = this.sheetRef?.nativeElement; if (!src) throw new Error('sheet not rendered');
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
    const clone = src.cloneNode(true) as HTMLElement;
    clone.removeAttribute('id'); clone.classList.add('pdf-capture-mode');
    this.prepareClone(src, clone, forceParts);

    // appended INSIDE the component host so the component's scoped styles and CSS variables still apply to the clone
    const wrap = document.createElement('div');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.style.cssText = 'position:fixed;top:0;left:-99999px;width:794px';   // fixed A4-style width: identical PDF on phone and desktop
    wrap.appendChild(clone); this.host.nativeElement.appendChild(wrap);

    let canvas: HTMLCanvasElement; const breakPx: number[] = [];
    try {
      canvas = await html2canvas(clone, { scale: Math.max(1.5, Math.min(3, Math.sqrt(16e6 / ((clone.offsetWidth || 794) * Math.max(1, clone.scrollHeight))))), useCORS: true, allowTaint: true, backgroundColor: '#ffffff', windowWidth: 900, windowHeight: clone.scrollHeight, scrollX: 0, scrollY: 0 });
      const cr = clone.getBoundingClientRect(), k = canvas.width / cr.width;
      clone.querySelectorAll('.letterhead,.brand,.meta-row,.report-title,.field-row,.field-row-split,.field-row-trio,.sign-capture,.editor,.editor p,.sg-row,.status-line,tbody tr,tfoot tr,.split-figs,p.doc,.rev-tbl tbody tr,.rev-tbl tfoot tr,.rev-meta,.rev-note,.sign-off,.receipt')
        .forEach(el => { const r = el.getBoundingClientRect(); if (r.height) breakPx.push(Math.round((r.bottom - cr.top) * k)); });
    } finally { this.host.nativeElement.removeChild(wrap); }

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageW = pdf.internal.pageSize.getWidth(), pageH = pdf.internal.pageSize.getHeight();
    const imgW = pageW - PDF.SIDE * 2, mmPerPx = imgW / canvas.width, pxPerMm = 1 / mmPerPx;
    const cap = (first: boolean) => (pageH - (first ? PDF.FIRST_TOP : PDF.LATER_TOP) - PDF.BOTTOM) * pxPerMm;

    // plan every cut up front so "Page 1 of N" is right from page 1; cuts land on the bottom edge of a row that fits
    const cuts: [number, number][] = []; let start = 0;
    while (start < canvas.height - 1 && cuts.length < 200) {
      const c = cap(cuts.length === 0); let end = Math.min(canvas.height, start + c);
      if (end < canvas.height) { const safe = breakPx.filter(b => b > start + c * 0.35 && b <= end); if (safe.length) end = Math.max(...safe); }
      cuts.push([start, end]); start = end;
    }
    cuts.forEach(([s, e], i) => {
      const h = e - s; if (h <= 0) return;
      const slice = document.createElement('canvas'); slice.width = canvas.width; slice.height = Math.ceil(h);
      slice.getContext('2d')!.drawImage(canvas, 0, s, canvas.width, h, 0, 0, canvas.width, h);
      if (i > 0) pdf.addPage();
      pdf.addImage(slice.toDataURL('image/png', 1.0), 'PNG', PDF.SIDE, i === 0 ? PDF.FIRST_TOP : PDF.LATER_TOP, imgW, h * mmPerPx, undefined, 'FAST');
      const lineY = pageH - PDF.BOTTOM + 5;
      pdf.setDrawColor(216, 222, 228); pdf.line(PDF.SIDE, lineY, pageW - PDF.SIDE, lineY);
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.setTextColor(91, 101, 114);
      pdf.text(`Page ${i + 1} of ${cuts.length}`, pageW - PDF.SIDE, lineY + 5, { align: 'right' });
    });
    return pdf;
  }

  /** cloneNode() drops canvas pixels and typed values — rebuild them on the clone. */
  private prepareClone(orig: HTMLElement, clone: HTMLElement, forceParts: boolean): void {
    const oc = orig.querySelectorAll('canvas'), cc = clone.querySelectorAll('canvas');
    cc.forEach((c, i) => { const img = new Image(); img.src = (oc[i] as HTMLCanvasElement).toDataURL(); img.className = 'sig-canvas'; img.alt = 'Manager signature'; c.replaceWith(img); });
    clone.querySelectorAll('input[type=file]').forEach(n => n.remove());
    const sel = 'input:not([type=file]):not([type=checkbox]),textarea,select';
    const oi = orig.querySelectorAll<HTMLInputElement>(sel), ci = clone.querySelectorAll<HTMLInputElement>(sel);
    ci.forEach((c, i) => {
      const o = oi[i];
      if (o.closest('[hidden]')) { c.remove(); return; }
      let v = o.id === 'managerDesignation' ? this.designation : o.value;
      const amt = o.classList.contains('amt');
      if (amt && parseAmt(v) != null) v = (o.classList.contains('pl-dem') ? '' : '₹') + formatINR(parseAmt(v)!);
      const d = document.createElement('div');
      d.className = 'pdf-val' + (v ? '' : ' empty') + (amt ? ' num' : '') + (o.classList.contains('is-changed') ? ' is-changed' : '') + (o.classList.contains('pl-cmt') && o.classList.contains('is-on') ? ' cmt-on' : '');
      d.textContent = v; c.replaceWith(d);
    });
    const ob = orig.querySelectorAll<HTMLInputElement>('input[type=checkbox]');
    clone.querySelectorAll<HTMLInputElement>('input[type=checkbox]').forEach((c, i) => { c.checked = ob[i].checked; if (ob[i].checked) c.setAttribute('checked', ''); });
    clone.querySelectorAll('.ph,.vbadge').forEach(n => n.remove());
    if (!this.selfie) clone.querySelector('.pp-col')?.remove();
    if (!this.vehicle.length) clone.querySelector('.photo-col')?.remove();
    if (forceParts) { const pn = clone.querySelector<HTMLElement>('.part-list-panel'); if (pn) { pn.classList.add('open'); pn.style.maxHeight = 'none'; pn.style.overflow = 'visible'; } }
  }

  /* ---- toolbar actions ---- */
  async download(): Promise<void> {
    if (this.pdfBusy) return; this.pdfBusy = true;
    try { (await this.renderPdf()).save(REPORT_FILE); } catch (e) { console.error(e); this.say('The PDF could not be created. Please try again.', true); }
    finally { this.pdfBusy = false; this.cdr.markForCheck(); }
  }

  /** Opens the PDF in a new tab (embedded, so browsers set to "download PDFs" still show it) for the viewer's own print button. */
  async print(): Promise<void> {
    if (this.pdfBusy) return; this.pdfBusy = true;
    const w = window.open('', '_blank');           // opened synchronously, inside the click gesture
    try {
      const pdf = await this.renderPdf();
      if (w) {
        const url = pdf.output('bloburl');
        w.document.write(`<!DOCTYPE html><html><head><title>${this.esc(REPORT_TITLE)} — Print Preview</title><style>html,body{margin:0;height:100%;background:#525659}embed{display:block;width:100%;height:100%;border:none}</style></head><body><embed src="${url}" type="application/pdf"></body></html>`);
        w.document.close();
      } else pdf.save(REPORT_FILE);
    } catch (e) { console.error(e); w?.close(); this.say('The PDF could not be created. Please try again.', true); }
    finally { this.pdfBusy = false; this.cdr.markForCheck(); }
  }

  /* ---- surveyor: Save / Edit lock ---- */
  

onSaveEdit(): void {
  // ILA preview mode: save directly through the ILA API.
  // Preview mode does not have a workshop-link token.
  if (this.previewMode) {
    this.saveILA();
    return;
  }

  // Existing Save/Edit flow for the token-based report.
  if (this.reportLocked) {
    this.reportLocked = false;
    setTimeout(() => this.bindEditor());
    return;
  }

  this.save().then((saved: boolean) => {
    if (saved) {
      this.saveILA();
    }
  });
}


generateWorkApprovalUrl(
  companyGenId: string,
  insurenceGenId: number,
  referenceNo: string,
  assetNumber: string
): string {
  const params = new URLSearchParams({
    companyGenId,
    insurenceGenId: String(insurenceGenId),
    referenceNo,
    assetNumber
  });

  return `${API_PATH.linkUrl}/work-approval?${params.toString()}`;
}
  async save(): Promise<boolean> {
    if (this.saving) return false;
    this.saving = true;
    try {
      const pdf = await this.renderPdf();
      await this.api.saveReport(this.token, pdf.output('blob'), REPORT_FILE, this.findingsHtml).toPromise();
      this.reportLocked = true; return true;
    } catch (e) { console.error('Error saving the report:', e); this.say('Save failed — please retry.', true); return false; }
    finally { this.saving = false; this.cdr.markForCheck(); }
  }

  @ViewChild('editor') set editorSetter(el: ElementRef<HTMLElement> | undefined) {
    if (el && el.nativeElement !== this.editorEl) { this.editorEl = el.nativeElement; this.bindEditor(); }
  }
  private bindEditor(): void { if (this.editorEl) this.editorEl.innerHTML = this.findingsHtml; }
  onEditorInput(ev: Event): void { this.findingsHtml = (ev.target as HTMLElement).innerHTML; }
  get editorEditable(): boolean { return this.role === 'surveyor' && !this.reportLocked; }

  /* ---- response PDF after Accept / Reject (downloaded on THIS device, with a retry that never loses the response) ---- */
  private pdfName(rev: Revision): string {
    return ['ILA_Response', this.report.claimNo.replace(/[^A-Za-z0-9]+/g, '-'), rev.outcome === 'accept' ? 'Accepted' : 'Rejected', rev.version ? 'v' + rev.version : null, rev.ackId]
      .filter(Boolean).join('_').replace(/[^A-Za-z0-9._-]/g, '_') + '.pdf';
  }
  private saveBlob(blob: Blob, name: string): void {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.rel = 'noopener'; a.style.display = 'none';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  async autoPdf(rev: Revision): Promise<void> {
    this.pdfBusy = true; this.pdfState = { msg: 'Preparing your PDF…', kind: '' }; this.cdr.markForCheck();
    try {
      const pdf = await this.renderPdf(true);
      this.pdfBlob = { blob: pdf.output('blob'), name: this.pdfName(rev) };
      this.saveBlob(this.pdfBlob.blob, this.pdfBlob.name);
      this.pdfState = { msg: 'PDF saved to this device: ' + this.pdfBlob.name, kind: 'ok' };
      this.api.saveResponsePdf(this.token, this.pdfBlob.blob, this.pdfBlob.name, rev.ackId).subscribe({ error: e => console.warn('Response PDF copy not stored on the server', e) });
    } catch (e) {
      console.error('Response PDF failed', e);
      this.pdfState = { msg: 'Your response is recorded, but the PDF could not be created.', kind: 'bad' };
    } finally { this.pdfBusy = false; this.cdr.markForCheck(); }
  }
  async retryPdf(): Promise<void> {
    if (this.pdfBlob) { this.saveBlob(this.pdfBlob.blob, this.pdfBlob.name); return; }
    if (this.mySubmission) await this.autoPdf(this.mySubmission);
  }

  /* =====================================================================
     surveyor: share dialog, link lifecycle, review, Fetch to Assessment
     ===================================================================== */

async openShare(): Promise<void> {
  if (this.saving) return;

  // Existing link: save the report and open sharing.
  if (this.token) {
    if (!this.reportLocked && !(await this.save())) {
      this.say('Report save nahi hui. Please retry.', true);
      return;
    }

    this.showShare();
    return;
  }

  // New link: create a server-side token first.
  if (!this.previewMode || this.role !== 'surveyor') {
    this.say('Please open the Surveyor view first.', true);
    return;
  }

  this.saving = true;

  this.api.create({
    report: this.report,
    parts: this.parts,
    estimates: this.estimates,
    findingsHtml: this.findingsHtml,
    claimNo: this.report?.claimNo
  }).subscribe({
    next: async (res) => {
      if (!res?.token) {
        this.say('Server ne link token return nahi kiya.', true);
        this.saving = false;
        return;
      }

      this.token = res.token;
      this.linkVersion = res.version ?? 1;
      this.linkStatus = 'active';
      this.saving = false;
      this.cdr.markForCheck();

      const saved = await this.save();

if (saved) {
  this.saveILA('LINK_GENERATED');
  this.showShare();
  this.say('Workshop link ready hai. Ab ise copy ya WhatsApp se share kar sakte ho.');
}
    },
    error: (err) => {
      console.error('Create Work Approval link failed:', err);
      this.saving = false;
      this.say('Link create nahi hui. Backend API check karo.', true);
      this.cdr.markForCheck();
    }
  });
}

async submitWorkshopDetails(
  outcome: Outcome,
  note: string = ''
): Promise<void> {
  if (this.saving || this.submitting || this.submitted) return;
  if (!this.publicWorkshopMode) return;

  if (!this.manager.name.trim()) {
    this.say('Workshop Manager Name is required.', true);
    return;
  }

  if (outcome === 'accept' && !this.declaration) {
    this.say('Please confirm the authorisation checkbox.', true);
    return;
  }

  if (outcome === 'accept' && !this.sigInk &&
      !(this.typedSig && this.manager.name.trim())) {
    this.say('Please provide the manager signature.', true);
    return;
  }

  this.saving = true;
  this.cdr.detectChanges();

  try {
  // 1. Upload workshop photos and signature
  await this.uploadWorkshopMedia();

  // 2. Save part-wise workshop response in separate table
  await this.saveWorkshopParts();

  // 3. Save workshop status in existing ILA table
  this.responseAt = new Date().toISOString();
  this.outcomeNote = note;

  this.saving = false;

  this.saveILA(
    outcome === 'accept'
      ? 'WORKSHOP_ACCEPTED'
      : 'WORKSHOP_REJECTED',
    note
  );

} catch (error) {
  console.error('Workshop submission failed:', error);

  this.saving = false;

  this.say(
    'Workshop details save nahi hue. Please retry.',
    true
  );

  this.cdr.detectChanges();
}
}


private dataUrlToFile(
  dataUrl: string,
  fileName: string
): File {
  const parts = dataUrl.split(',');
  const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/jpeg';

  const binary = atob(parts[1]);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new File([bytes], fileName, { type: mime });
}

private async uploadWorkshopMedia(): Promise<void> {
  const files: { file: File; uploadType: string; name: string }[] = [];

  if (this.selfie) {
    files.push({
      file: this.dataUrlToFile(this.selfie, 'workshop-selfie.jpg'),
      uploadType: 'images',
      name: 'WORKSHOP_SELFIE'
    });
  }

  this.vehicle.forEach((photo, index) => {
    files.push({
      file: this.dataUrlToFile(photo, `vehicle-${index + 1}.jpg`),
      uploadType: 'images',
      name: `WORKSHOP_VEHICLE_${index + 1}`
    });
  });

  if (this.sigCanvas &&
      (this.sigInk || this.typedSig)) {
    files.push({
      file: this.dataUrlToFile(
        this.sigCanvas.toDataURL('image/png'),
        'workshop-signature.png'
      ),
      uploadType: 'document',
      name: 'WORKSHOP_SIGNATURE'
    });
  }

  const uploadedImages: any[] = [];
  const uploadedDocuments: any[] = [];

  for (const item of files) {
    const formData = new FormData();

    formData.append('file', item.file, item.file.name);
    formData.append('uploadType', item.uploadType);
    formData.append('referenceNo', this.referenceNo);

    const response: any = await lastValueFrom(
      this.http.post(
        this.apiConstant.Save_File_Syste_Data_RefNo,
        formData
      )
    );

    if (!response?.uuid) {
      throw new Error(`UUID missing for ${item.name}`);
    }

    const now = new Date().toISOString();
    const extension =
      item.file.name.split('.').pop()?.toLowerCase() || 'jpg';

    if (item.uploadType === 'images') {
      uploadedImages.push({
        imgUuid: response.uuid,
        imgName: item.name,
        imgType: extension,
        imgTime: now,
        imgUploadTime: now
      });
    } else {
      uploadedDocuments.push({
        docUuid: response.uuid,
        docName: item.name,
        docType: extension,
        docUploadTime: now
      });
    }
  }

  if (files.length === 0) {
    return;
  }

  const mediaPayload = {
    companyGenId: this.companyGenId,
    insurenceGenId: this.insurenceGenId,
    referenceNo: this.referenceNo,
    vehicleNumber: this.assetNumber,
    images: uploadedImages,
    video: [],
    documents: uploadedDocuments,
    action: 'submit'
  };

  await lastValueFrom(
    this.service.postService(
      this.apiConstant.Upload_Media_File,
      mediaPayload
    )
  );
}



 
onReissue(reason: 'replaced' | 'reissue'): void {
  if (!this.token) {
    this.say('Link token nahi mila.', true);
    return;
  }

  this.api.reissue(this.token, reason).subscribe({
    next: (r) => {
      if (!r?.token) {
        this.say('Naya link generate nahi hua.', true);
        return;
      }

      this.token = r.token;
      this.publicWorkshopShareUrl = '';

      this.shResetMsg('wa');
      this.shResetMsg('sms');
      this.shResetMsg('mail');

      this.submitted = false;
      this.load();

      this.say(
        reason === 'replaced'
          ? 'Purana link revoke ho gaya. Naya link generate ho gaya.'
          : 'Naya workshop link generate ho gaya.'
      );
    },
    error: (e) => {
      this.say(
        e?.status === 409
          ? 'Claim settled hai. Naya link nahi ban sakta.'
          : 'Revoke/link generate nahi hua. Backend API check karein.',
        true
      );
    }
  });
}

  onSettle(settled: boolean): void {
    this.api.setSettled(this.token, settled).subscribe({
      next: () => { this.load(); this.say(settled ? 'Claim marked as settled. No further links can be issued.' : 'Claim re-opened. You can issue a new link.'); },
      error: () => this.say('The claim status could not be updated.', true)
    });
  }
  onExpiry(hours: number): void { this.expiresAt = hours ? Date.now() + hours * 3600e3 : null; }

  onDecide(ev: { decision: 'accept' | 'reject'; note: string }): void {
    const rev = this.latestRevision; if (!rev || this.reviewBusy) return;
    this.reviewBusy = true;
    this.api.review(this.token, rev.id, ev.decision, ev.note).subscribe({
      next: review => {
        this.revisions = this.revisions.map(r => (r.id === rev.id ? { ...r, review: review || { status: ev.decision === 'accept' ? 'accepted' : 'rejected', at: Date.now(), by: this.report.surveyorName, note: ev.note } } : r));
        this.reviewBusy = false;
        this.say(ev.decision === 'accept' ? 'Revision accepted. Use Fetch to Assessment to apply it.' : 'Revision rejected. The original assessment is unchanged.');
      },
      error: e => { this.reviewBusy = false; this.say(e?.status === 409 ? 'This revision was already handled. Refresh and check its status.' : 'Your decision could not be saved. Please try again.', true); }
    });
  }

  onFetch(): void {
    const rev = this.latestRevision; if (!rev || !rev.revised || this.fetchState === 'busy' || this.appliedRevisionId === rev.id) return;
    this.fetchState = 'busy'; this.fetchNote = 'Fetching the workshop’s revised details…';
    const r = rev.revised, by = new Map(r.parts.map(p => [p.sr, p]));
    const payload = {
      claimNo: this.report.claimNo, token: this.token, revisionId: rev.id, linkVersion: rev.version, ackId: rev.ackId, at: new Date().toISOString(),
      parts: rev.base.parts.map(p => { const x = by.get(p.sr); return { sr: p.sr, part: p.name, was: p.allowed, allowed: x ? x.revised : p.allowed, changed: !!x && x.revised !== p.allowed, status: x ? x.status : (p.allowed > 0 ? 'Allowed' : 'Not Allowed'), comment: x ? x.comment : DEFAULT_RI_COMMENT }; }),
      settle: r.settle, remarks: r.remarks, totals: r.totals, original: rev.base.original
    };
    this.api.fetchToAssessment(this.token, payload).subscribe({      // turns green only after a 2xx
      next: () => {
        this.appliedRevisionId = rev.id; this.appliedAt = Date.now(); this.fetchState = 'done';
        this.fetchNote = 'Assessment updated. The original assessment is kept in history.';
        this.cdr.markForCheck();
      },
      error: e => { this.fetchState = 'error'; this.fetchNote = (e?.status >= 500 ? 'The server had a problem.' : 'Fetching the revised details did not complete.') + ' Nothing was changed.'; this.cdr.markForCheck(); }
    });
  }
private buildILAPayload(
  ilaStatus:
    | 'SURVEYOR_SAVED'
    | 'LINK_GENERATED'
    | 'WORKSHOP_ACCEPTED'
    | 'WORKSHOP_REJECTED' = 'SURVEYOR_SAVED'
): any {
  const companyGenId =
  this.companyGenId || localStorage.getItem('companyGenId') || '';

const insurenceGenId =
  this.insurenceGenId || localStorage.getItem('insurenceGenId') || '';
  return {
    companyGenId,
    insurenceGenId: insurenceGenId ? Number(insurenceGenId) : null,

    referenceNo: this.report?.otherRefNo || '',
    reportDate: this.today || '',
    licenseNumber: this.report?.licenseNumber || '',
    licenseValidity: this.report?.licenseValidity || '',
    phoneNo: this.report?.phoneNo || '',
    companyEmail: this.report?.companyEmail || '',
    otherRefNo: this.report?.otherRefNo || '',

    insurer: this.report?.insurer || '',
    deputingAddress: this.report?.deputingAddress || '',
    insuredName: this.report?.insuredName || '',
    policyNo: this.report?.policyNo || '',
    claimNo: this.report?.claimNo || '',
    asset: this.report?.asset || '',

    chassisNo: this.report?.chassisNo || '',
    motorNo: this.report?.motorNo || '',
    makeVariant: this.report?.makeVariant || '',
    model: this.report?.model || '',

    dateOfLoss: this.report?.dateOfLoss || '',
    address: this.report?.address || '',
    workshop: this.report?.workshop || '',

    
workshopRepresentativeName: this.manager.name.trim(),
workshopManagerDesignation:
  this.manager.designation === 'Other'
    ? this.manager.other.trim()
    : this.manager.designation,
workshopManagerMobile: this.manager.mobile.trim(),

...(ilaStatus === 'WORKSHOP_ACCEPTED' ||
   ilaStatus === 'WORKSHOP_REJECTED'
  ? {
      workshopResponseDateTime: this.responseAt
    }
  : {}),
workshopConfirmation: this.declaration,


    dateOfIntimation: '',
    permitValidity: '',

    surveyorName: this.report?.surveyorName || '',
    surveyorContact: this.report?.surveyorContact || '',

    partsEstimated: String(this.estParts),
    partsToSettle: String(this.partsToSettle),
    partsRemark: this.remarks.parts || '',

    labourEstimated: String(this.estimates.labour || 0),
    labourToSettle: this.settle.labour || '0',
    labourRemark: this.remarks.labour || '',

    paintEstimated: String(this.estimates.paint || 0),
    paintToSettle: this.settle.paint || '0',
    paintRemark: this.remarks.paint || '',

    totalEstimated: String(this.estTotal),
    totalToSettle: String(this.totals.total),

    allowedSurveyor: String(this.allowedTotal),
    demandedWorkshop: String(this.totals.demandedByWorkshop),

    share_token: this.token || '',
    ilaStatus: ilaStatus,
workshop_status:
  ilaStatus === 'WORKSHOP_ACCEPTED'
    ? 'ACCEPTED_BY_WORKSHOP'
    : ilaStatus === 'WORKSHOP_REJECTED'
      ? 'REJECTED_BY_WORKSHOP'
      : ilaStatus === 'LINK_GENERATED'
        ? 'PENDING'
        : undefined,
    signatureImage: this.report?.signatureImage || '',
    jasperHtml: this.findingsHtml || ''
  };
}

get changedWorkshopParts(): PartRow[] {
  return (this.parts || []).filter(p => this.changed(p));
}

openSyncPartsDialog(): void {
  if (!this.previewMode || this.role !== 'surveyor') {
    return;
  }

  if (this.changedWorkshopParts.length === 0) {
    this.say('No workshop parts have changed their allowed amount.', true);
    return;
  }

  this.selectedSyncPartIds = [];
  this.syncPartsDialog.nativeElement.showModal();
}

isSyncPartSelected(part: PartRow): boolean {
  return this.selectedSyncPartIds.includes(
    Number(part.assessmentPartId)
  );
}

toggleSyncPart(part: PartRow, event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;
  const id = Number(part.assessmentPartId);

  if (checked && !this.selectedSyncPartIds.includes(id)) {
    this.selectedSyncPartIds.push(id);
  } else {
    this.selectedSyncPartIds =
      this.selectedSyncPartIds.filter(x => x !== id);
  }
}

selectAllSyncParts(event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;

  this.selectedSyncPartIds = checked
    ? this.changedWorkshopParts.map(p => Number(p.assessmentPartId))
    : [];
}

confirmSyncParts(): void {
  const selectedParts = this.changedWorkshopParts.filter(p =>
    this.selectedSyncPartIds.includes(Number(p.assessmentPartId))
  );

  if (!selectedParts.length) {
    this.say('Please select at least one changed part.', true);
    return;
  }

  this.syncPartsRequested.emit(
    selectedParts.map(p => ({
      ...p,
      workshopAllowed: effAllowed(p)
    }))
  );

  this.syncPartsDialog.nativeElement.close();
  this.selectedSyncPartIds = [];
}

closeSyncPartsDialog(): void {
  this.syncPartsDialog.nativeElement.close();
  this.selectedSyncPartIds = [];
}
  /* =====================================================================
     small utilities
     ===================================================================== */
 say(msg: string, bad = false): void {
  this.toast = { msg, bad };

  if (bad) {
    this.statusMsg = msg;
    this.statusBad = true;
  }

  clearTimeout(this.toastTimer);

  this.toastTimer = setTimeout(() => {
    this.toast = null;
    this.cdr.markForCheck();
  }, bad ? 7000 : 4500);
}
  private q<T extends Element>(sel: string): T | null { return this.host.nativeElement.querySelector<T>(sel); }
  get plTotAllowedChanged(): boolean { return this.listTotal !== this.allowedTotal; }

  /* =====================================================================
     API (inlined — replaces the separate service file). Java contract notes at the top of this file.
     ===================================================================== */
  @Input() apiBase = '/api';
  private u(token: string, tail = ''): string { return `${this.apiBase.replace(/\/$/, '')}/work-approvals/${encodeURIComponent(token)}${tail}`; }
  private api = {
    create: (payload: any) =>
  this.http.post<{ token: string; version: number; status?: string }>(
    `${this.apiBase.replace(/\/$/, '')}/work-approvals`,
    payload
  ),
    getState: (t: string) => this.http.get<WorkApprovalState>(this.u(t), { headers: { 'Cache-Control': 'no-store' } }),

    submit: (t: string, p: SubmitPayload) => this.http.post<SubmitResponse>(this.u(t, '/submit'), p),
    reissue: (t: string, reason: string) => this.http.post<{ token: string; version: number }>(this.u(t, '/reissue'), { reason }),
    setExpiry: (t: string, hours: number) => this.http.post<void>(this.u(t, '/expiry'), { hours }),
    setSettled: (t: string, settled: boolean) => this.http.post<void>(this.u(t, '/settle'), { settled }),
    sendEmail: (t: string, d: EmailDraft) => this.http.post<void>(this.u(t, '/send-email'), d),
    review: (t: string, id: string, decision: string, note: string) => this.http.post<Revision['review']>(this.u(t, `/revisions/${encodeURIComponent(id)}/review`), { decision, note }),
    fetchToAssessment: (t: string, p: unknown) => this.http.post<void>(this.u(t, '/fetch-to-assessment'), p),
    saveReport: (t: string, pdf: Blob, name: string, findingsHtml: string) => {
      const fd = new FormData(); fd.append('file', pdf, name); fd.append('findingsHtml', findingsHtml);
      return this.http.post<void>(this.u(t, '/report'), fd);
    },
    saveResponsePdf: (t: string, pdf: Blob, name: string, ackId: string) => {
      const fd = new FormData(); fd.append('file', pdf, name); fd.append('ackId', ackId);
      return this.http.post<void>(this.u(t, '/response-pdf'), fd);
    }
  };

  /* =====================================================================
     REVIEW (surveyor): workshop response vs original
     ===================================================================== */
  readonly signed = signed;
  readonly cls = deltaClass;
  readonly defaultComment = DEFAULT_RI_COMMENT;
  rvExpanded = true;
  rvAsk: null | 'accept' | 'reject' | 'fetch' = null;
  rvNote = '';
  rvNoteErr = '';
  private diffCache = new WeakMap<Revision, Diff | null>();

  diff(rev: Revision | null): Diff | null {
    if (!rev) return null;
    if (!this.diffCache.has(rev)) this.diffCache.set(rev, buildDiff(rev));
    return this.diffCache.get(rev) || null;
  }
  get reviewStatus(): string { return this.latestRevision?.review?.status ?? 'pending'; }
  get rejectedByWorkshop(): boolean { return this.latestRevision?.outcome === 'reject'; }
  get rvApplied(): boolean { return !!this.appliedRevisionId && this.appliedRevisionId === this.latestRevision?.id; }
  get rvChip(): { cls: string; label: string } {
    if (this.rejectedByWorkshop) return { cls: 'bad', label: 'Rejected by workshop' };
    if (this.reviewStatus === 'accepted') return { cls: 'ok', label: 'Revision accepted' };
    if (this.reviewStatus === 'rejected') return { cls: 'bad', label: 'Revision rejected' };
    return { cls: 'warn', label: 'Awaiting your review' };
  }
  outcomeLabel(rev: Revision): string { return OUTCOME_TEXT[rev.outcome].status; }
  fmtLong(t?: number | string | null): string {
    const d = t ? new Date(t) : null;
    return d && !isNaN(d.getTime()) ? d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
  }
  rvOpenAsk(kind: 'accept' | 'reject' | 'fetch'): void { this.rvAsk = kind; this.rvNote = ''; this.rvNoteErr = ''; }
  rvCancel(): void { this.rvAsk = null; this.rvNoteErr = ''; }
  rvConfirm(): void {
    const k = this.rvAsk;
    if (k === 'fetch') { this.rvAsk = null; this.onFetch(); return; }
    if (k === 'reject' && this.rvNote.trim().length < 3) { this.rvNoteErr = 'Please give a reason (at least 3 characters).'; return; }
    if (k) this.onDecide({ decision: k, note: this.rvNote.trim() });
    this.rvAsk = null;
  }

  /* =====================================================================
     SHARE (surveyor): WhatsApp / Email / SMS, validity, history, revoke, settle
     ===================================================================== */
  @ViewChild('shareDlg') shareDlg?: ElementRef<HTMLDialogElement>;
  shTab: 'wa' | 'mail' | 'sms' = 'wa';
  shMobile = ''; shMailTo = ''; shMailCc = ''; shSubject = ''; shMailBody = ''; shWaText = ''; shSmsText = '';
  shHours = 0; shNote = ''; shNoteKind: '' | 'ok' | 'bad' | 'warn' = ''; shMailErr = ''; shSending = false;
  shRecent: { via: string; at: number }[] = [];
  shConfirm: null | { title: string; text: string; ok: string; danger?: boolean; run: () => void } = null;
  readonly shTabs: { id: 'wa' | 'mail' | 'sms'; label: string }[] = [{ id: 'wa', label: 'WhatsApp' }, { id: 'mail', label: 'Email' }, { id: 'sms', label: 'SMS' }];
  private shSeeded = false;

  //get shUrl(): string { return this.shareBase + encodeURIComponent(this.token); }
  //link generate ui start
  
  private publicWorkshopShareUrl = '';

get shUrl(): string {
  return this.publicWorkshopShareUrl || this.shareBase + encodeURIComponent(this.token);
}
//link generate ui end
  get canNativeShare(): boolean { return !!(navigator as any).share; }
  get sortedLinks(): LinkRecord[] { return this.links.slice().sort((a, b) => b.version - a.version); }
  get shStateLabel(): string {
    const m = { active: 'Active', used: 'Used', revoked: 'Revoked', expired: 'Expired' } as const;
    return m[this.linkStatus] + (this.linkVersion ? ' · v' + this.linkVersion : '');
  }
  get shSubText(): string {
    if (this.linkActive) return this.expiresAt ? `Closes when the workshop submits, or on ${this.whenStr(this.expiresAt)} — whichever is first.` : 'Closes automatically when the workshop submits.';
    return this.linkStatus === 'used' ? 'The workshop has submitted — this link is closed and cannot be reused.' : 'This link no longer works.';
  }
  get shWaNumber(): string { return this.shNorm(this.shMobile); }
  get shWaHref(): string { return `https://wa.me/${this.shWaNumber}?text=${encodeURIComponent(this.shWaText)}`; }
  get shSmsHref(): string { return `sms:${this.shWaNumber ? '+' + this.shWaNumber : ''}?&body=${encodeURIComponent(this.shSmsText)}`; }
  get shMailHref(): string {
    const e = encodeURIComponent, cc = this.shList(this.shMailCc).join(',');
    return `mailto:${e(this.shList(this.shMailTo).join(','))}?subject=${e(this.shSubject)}&body=${e(this.shMailBody)}${cc ? '&cc=' + e(cc) : ''}`;
  }
  get shSmsCount(): string {
    const t = this.shSmsText, uni = /[^\x00-\x7F]/.test(t), lim = uni ? 70 : 160, seg = uni ? 67 : 153;
    return `${t.length} characters · ${t.length <= lim ? 1 : Math.ceil(t.length / seg)} SMS${uni ? ' (contains non-GSM characters)' : ''}`;
  }
  whenStr(t: number | string | undefined): string {
    const d = t ? new Date(t) : null;
    return d && !isNaN(d.getTime()) ? d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';
  }

  private showShare(): void {
    if (!this.shSeeded) {
      this.shSeeded = true; this.shMobile = this.report.workshopMobile || ''; this.shMailTo = this.report.workshopEmail || '';
      this.shResetMsg('wa'); this.shResetMsg('sms'); this.shResetMsg('mail');
    }
    this.shareDlg?.nativeElement.showModal();
  }
  closeShare(): void { this.shareDlg?.nativeElement.close(); }

  shResetMsg(k: 'wa' | 'sms' | 'mail'): void {
    const c = this.shareCtx, url = this.shUrl;
    if (k === 'wa') this.shWaText = `Hello, this is ${c.sv} from ${c.firm}.\n\nThe Work Approval for Claim ${c.claim} (${c.veh}) at ${c.ws} is ready. Please review the assessed parts, enter your labour demand and Accept or Reject here:\n${url}\n\nThis is a single-use link and closes once you submit.`;
    if (k === 'sms') this.shSmsText = `Work Approval - Claim ${c.claim}, ${c.veh}. Review and Accept/Reject: ${url} (single-use link) - ${c.sv} ${c.svc}`;
    if (k === 'mail') {
      this.shSubject = `Work Approval - Claim ${c.claim} | ${c.veh}`;
      this.shMailBody = `Dear Sir/Madam,\n\nGreetings from ${c.firm}.\n\nThe Work Approval for vehicle ${c.veh} (Claim No. ${c.claim}), under repair at ${c.ws}, is ready for your response. Please open the secure link below, review the assessed parts, enter your labour demand and Accept or Reject the work scope:\n\n${url}\n\nThis is a single-use link; it stops working as soon as you submit your response.\n\nRegards,\n${c.sv} (${c.svc})\n${c.firm}\n\n--\nThis message was sent from a no-reply mailbox. For any query, please contact ${c.sv} on ${c.svc}.`;
    }
    this.shSay('');
  }
  shNorm(v: string): string {
    const d = String(v || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    return /^[6-9]\d{9}$/.test(d) ? '91' + d : '';
  }
  shList(v: string): string[] { return String(v || '').split(/[;,\s]+/).filter(Boolean); }
  shSay(msg: string, kind: '' | 'ok' | 'bad' | 'warn' = ''): void { this.shNote = msg; this.shNoteKind = msg ? kind : ''; }
  shLog(via: string): void { this.shRecent = [{ via, at: Date.now() }, ...this.shRecent].slice(0, 6); }

  /** WhatsApp / SMS / mail-app deep links: block bad input instead of silently sending the wrong thing. */
  shLinkClick(ev: Event, via: 'WhatsApp' | 'SMS' | 'Mail app'): void {
    const raw = via === 'Mail app' ? '' : this.shMobile.trim();
    const text = via === 'WhatsApp' ? this.shWaText : via === 'SMS' ? this.shSmsText : this.shMailBody;
    const fail = !this.linkActive ? 'This link is closed.'
      : raw && !this.shNorm(raw) ? 'Enter a valid 10-digit mobile number, or clear the field to pick a contact in the app.'
      : !text.includes(this.shUrl) ? 'Keep the secure link in the message.' : '';
    if (fail) { ev.preventDefault(); this.shSay(fail, 'bad'); return; }
    this.shSay(''); this.shLog(via + (raw ? ' → +91 •••••' + this.shNorm(raw).slice(-5) : ''));
  }
 
async shCopy(text: string, label: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);

    this.shSay('');
    this.shLog(`${label} copied`);

    if (label === 'Link') {
      const button = document.querySelector(
        '.share-copy .accept-btn'
      ) as HTMLButtonElement | null;

      if (button) {
        button.textContent = 'Copied ✓';
        button.classList.add('copied');

        setTimeout(() => {
          button.textContent = 'Copy';
          button.classList.remove('copied');
        }, 1800);
      }
    } else {
      this.shSay(`${label} copied successfully.`, 'ok');
    }
  } catch (error) {
    console.error('Copy failed:', error);
    this.shSay(
      'Copy failed. Please copy the link manually.',
      'bad'
    );
  }

  this.cdr.markForCheck();
}

  shNativeShare(): void { (navigator as any).share({ title: 'Work Approval', text: this.shWaText }).then(() => this.shLog('Device share')).catch(() => {}); }

  private shDraft(): EmailDraft | null {
    const to = this.shList(this.shMailTo), cc = this.shList(this.shMailCc), subject = this.shSubject.trim(), url = this.shUrl, bad: string[] = [];
    if (!to.length || to.some(a => !EMAIL_RE.test(a))) bad.push('Enter a valid recipient email address.');
    if (cc.some(a => !EMAIL_RE.test(a))) bad.push('One of the Cc addresses is not valid.');
    if (!subject) bad.push('Add a subject.');
    if (!this.shMailBody.includes(url)) bad.push('Keep the secure link in the message.');
    this.shMailErr = bad.join(' ');
    if (bad.length) return null;
    const html = '<p>' + this.esc(this.shMailBody).replace(this.esc(url), `<a href="${this.esc(url)}">${this.esc(url)}</a>`).replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>') + '</p>';
    return { from: this.mailFrom, to, cc, subject, text: this.shMailBody, html, linkUrl: url, claimNo: this.report.claimNo };
  }
  shSendEmail(): void {
    if (!this.linkActive || this.shSending) return;
    const d = this.shDraft(); if (!d) return;
    this.shSending = true; this.shSay('');
    this.api.sendEmail(this.token, d).subscribe({
      next: () => { this.shSending = false; this.shSay(`Email sent to ${d.to.join(', ')} from ${this.mailFrom}.`, 'ok'); this.shLog('Email sent → ' + d.to.join(', ')); },
      error: e => { this.shSending = false; this.shSay('The email could not be sent' + (e?.status ? ` (error ${e.status})` : '') + '. Please try again, or use “Open in my mail app”.', 'bad'); }
    });
  }
  shApplyExpiry(): void {
    this.api.setExpiry(this.token, this.shHours).subscribe({ next: () => this.onExpiry(this.shHours), error: () => this.shSay('Could not update the validity on the server.', 'bad') });
  }
 
shAskRevoke(): void {
  if (!this.linkActive || this.saving) return;

  this.shConfirm = {
    title: 'Revoke this link and create a new one?',
    danger: true,
    ok: 'Revoke & create new',
    text: 'Workshop status will reset to Pending Acceptance before the new link is created.',
    run: () => {
      if (this.saving) return;

      const payload = this.buildILAPayload('LINK_GENERATED');
      this.saving = true;

      this.http.post<any>(this.apiConstant.Save_ILA, payload).subscribe({
        next: (res: any) => {
          if (res?.httpStatus && res.httpStatus !== 'OK') {
            this.saving = false;
            this.say(res.message || 'Status reset failed.', true);
            this.cdr.detectChanges();
            return;
          }

          this.saving = false;
          this.onReissue('replaced');
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.saving = false;
          this.say(
            err?.error?.message || 'Status reset failed. Link was not reissued.',
            true
          );
          this.cdr.detectChanges();
        }
      });
    }
  };
}

  shAskIssue(): void {
    if (this.linkActive || this.claimSettled) return;
    this.shConfirm = { title: 'Issue a new link?', ok: 'Issue link v' + this.nextVersion,
      text: `Link${this.linkVersion ? ' v' + this.linkVersion : ''} is closed and can never be used again. Link v${this.nextVersion} will be a fresh single-use link with an empty response form. You can issue more until the claim is settled.`,
      run: () => this.onReissue('reissue') };
  }
  shAskSettle(): void {
    const to = !this.claimSettled;
    this.shConfirm = { title: to ? 'Mark this claim as settled?' : 'Re-open this claim?', danger: to, ok: to ? 'Mark settled' : 'Re-open claim',
      text: to ? 'No further links can be issued and any link that is still active is closed.' : 'The claim will accept new links again. Links that were closed stay closed.',
      run: () => this.onSettle(to) };
  }
  shRunConfirm(): void { const c = this.shConfirm; this.shConfirm = null; if (c) c.run(); }
  shStatusChip(s: LinkStatus): string { return s === 'active' ? 'ok' : s === 'used' ? 'info' : 'bad'; }
  shDetail(l: LinkRecord): string {
    if (l.status === 'used') return `${l.outcome === 'accept' ? 'Accepted by Workshop' : l.outcome === 'reject' ? 'Rejected by Workshop' : 'Responded'} · ${this.whenStr(l.usedAt)}${l.ackId ? ' · ' + l.ackId : ''}`;
    if (l.status === 'revoked') return l.closedReason === 'settled' ? 'Closed — claim settled' : 'Replaced by a newer link';
    return l.status === 'expired' ? 'Validity ended' : 'Waiting for the workshop';
  }
  shTabKey(ev: KeyboardEvent): void {
    if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
    const ids = this.shTabs.map(t => t.id), i = ids.indexOf(this.shTab);
    this.shTab = ids[(i + (ev.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length]; this.shSay(''); ev.preventDefault();
    setTimeout(() => this.q<HTMLElement>('#tab-' + this.shTab)?.focus());
  }
}
