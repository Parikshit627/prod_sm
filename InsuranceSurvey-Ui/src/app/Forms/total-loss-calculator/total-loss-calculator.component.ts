import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  HostBinding,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule,FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { CommonService } from 'src/app/service/common.service';
import { OnChanges, SimpleChanges } from '@angular/core';
import { API_PATH } from 'src/environment/api-constant';
import { CommonModule } from '@angular/common';
/* ═══════════════════════════════════════════════════════════════
   PUBLIC TYPES
   ═══════════════════════════════════════════════════════════════ */
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
export interface TlSummaryPayload {
  Total_Repair_Basis: number;
  Total_TL_Basis: number;
  Total_Salvage_Basis: number;
  Total_Salvage_Basis_WO_RC: number;
  Total_Salvage_Basis_RTI: number;
  Total_Salvage_Basis_WO_RC_RTI: number;
  Total_CL_Basis: number;
}

export type TlFieldsPayload = Record<string, number | string>;

export interface TlToggles {
  rti: boolean;
  cashLoss: boolean;
}

export type TlPublishMode = 'live' | 'save';

export interface TlBridgePayload {
  summary: TlSummaryPayload;
  fields: TlFieldsPayload;
  toggles: TlToggles;
  jasperHtml: string;
  savedAt: string | null;
  mode: TlPublishMode;
}

export interface TlJasperJson {
  generatedAt: string;
  toggles: TlToggles;
  fields: TlFieldsPayload;
  summary: TlSummaryPayload;
  htmlContent: string;
}

/* ═══════════════════════════════════════════════════════════════
   INTERNALS
   ═══════════════════════════════════════════════════════════════ */

interface CalcResults {
  idv: number;
  rtiAmt: number;
  missing: number;
  wreckRC: number;
  wreckNo: number;
  policyExcess: number;
  trbNet: number;
  tl: number;
  sRC: number;
  sNo: number;
  rtiRC: number;
  rtiNo: number;
  partsNet: number;
  depSusp: number;
  subTotal: number;
  indemAmt: number;
  cl: number;
  suspectedEcho: number;
  subTotalEcho: number;
  excessClause: number;
}

interface InlineState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  color: string | null;
}

const BRIDGE_KEY = 'tl-calculator-payload';
const BRIDGE_CHANNEL = 'tl-calculator-channel';
const DEFAULT_POLICY_TYPE = '';
const NEG_EPS = -0.005;
const VAL_EPS = 0.005;

/** Inputs that start (and reset) at "0.00" instead of empty. */
const ZERO_DEFAULT_FIELDS = ['missing_item', 'wreck_value', 'wreck_value_wo_rc', 'idv_rti'];

const PREVIEW_TEXT_FIELDS: Record<string, boolean> = { Policy_Type: true, Dep_Table_WO_Tax: true };
const PREVIEW_PERCENT_FIELDS: Record<string, boolean> = { Metal_Dep_Per: true, Indeminity_Rate: true };

/** Section heading colours — mirror the on-screen section themes and carry into the Jasper export. */
const BLOCK_THEME_COLOR: Record<string, string> = {
  'repairs': '#4338ca',
  'tl': '#7e22ce',
  'sal-rc': '#0b8278',
  'sal-norc': '#0279b7',
  'rti-rc': '#b45309',
  'rti-norc': '#be123c',
  'cl': '#04845c',
  'summary': '#1e3a8a',
};

const INR_FORMAT = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const ZERO_RESULTS: CalcResults = {
  idv: 0,
  rtiAmt: 0,
  missing: 0,
  wreckRC: 0,
  wreckNo: 0,
  policyExcess: 0,
  excessClause: 0,
  trbNet: 0,
  tl: 0,
  sRC: 0,
  sNo: 0,
  rtiRC: 0,
  rtiNo: 0,
  partsNet: 0,
  depSusp: 0,
  subTotal: 0,
  indemAmt: 0,
  cl: 0,
  suspectedEcho: 0,
  subTotalEcho: 0,
};

/* ═══════════════════════════════════════════════════════════════
   INLINE TL/CTL PREVIEW TEMPLATE
   Static markup — [data-req] blocks are removed when their toggle is off,
   then every .tlctl-field[data-field] is filled with live values.
   ═══════════════════════════════════════════════════════════════ */
const PREVIEW_TEMPLATE = `
<div class="tlctl-content">

  <p class="tlctl-title"><strong><u>Total Loss Calculation</u></strong> (<span class="tlctl-field" data-field="Policy_Type">&lt;Policy_Type&gt;</span>)</p>

<div class="tlctl-block" data-block="repairs" data-section="showRepairs">
    <p class="tlctl-section-head">
      <span class="tlctl-bullet" aria-hidden="true">➢</span>
      <span class="tlctl-heading-text with-col">
        <span class="tlctl-label"><strong><u>Assessment on REPAIRs Basis:</u></strong></span>
        <span class="tlctl-value"><strong><u>Amt. In Rs.</u></strong></span>
      </span>
    </p>
    <table class="tlctl-calc num-list" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr class="num-row"><td class="tlctl-label">Gross assessed Amount on <strong>Repairs</strong> basis</td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Gross_Repair_Basis">&lt;Gross_Repair_Basis&gt;</span></strong></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Deductions</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="TRB_Deductions">&lt;TRB_Deductions&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label">Total Amount after <strong>deductions</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="TRB_Less_Salvage">&lt;TRB_Less_Salvage&gt;</span></strong></td></tr>
    </table>
    <p class="tlctl-note">Remark: <em>The above Net assessed is <strong>without dismantling</strong> of the vehicle. The Net assessed Amount may exceed after dismantling of the same as the damages to the <strong>Steering system</strong>, <strong>Front suspension internal parts</strong>, <strong>Power steering pump</strong> etc. cannot be ruled out which may fetch around Rs. <strong><span class="tlctl-field" data-field="Dismantling_Est">XXXXXXX.XX</span></strong> /-.</em></p>
  </div>

  <div class="tlctl-block" data-block="tl" data-section="showTotalLoss">
    <p class="tlctl-section-head">
      <span class="tlctl-bullet" aria-hidden="true">➢</span>
      <span class="tlctl-heading-text"><strong><u>Assessment on TOTAL LOSS Basis:</u></strong></span>
    </p>
    <table class="tlctl-calc num-list" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr class="num-row"><td class="tlctl-label"><strong>Sum Insured</strong> i.e. <strong>IDV</strong> of the vehicle</td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="IDV">&lt;IDV&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Missing Items</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Missing_Item">&lt;Missing_Item&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Policy Excess</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Policy_Excess">&lt;Policy_Excess&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>Net assessed on TOTAL LOSS Basis</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_TL_Basis">&lt;Total_TL_Basis&gt;</span></strong></td></tr>
    </table>
  </div>

  <div class="tlctl-block" data-block="sal-rc" data-section="showSalvageRC">
    <p class="tlctl-section-head">
      <span class="tlctl-bullet" aria-hidden="true">➢</span>
      <span class="tlctl-heading-text"><strong><u>Assessment on NET OF SALVAGE LOSS Basis with RC:</u></strong></span>
    </p>
    <table class="tlctl-calc num-list" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr class="num-row"><td class="tlctl-label"><strong>Sum Insured</strong> i.e. <strong>IDV</strong> of the vehicle</td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="IDV">&lt;IDV&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Missing Items</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Missing_Item">&lt;Missing_Item&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Policy Excess</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Policy_Excess">&lt;Policy_Excess&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>Wreck value</strong> of the damaged vehicle <em>(As agreed upon by insured)</em>.</td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Wreck_Value">&lt;Wreck_Value&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>Net assessed on NET OF SALVAGE LOSS Basis</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_Salvage_Basis">&lt;Total_Salvage_Basis&gt;</span></strong></td></tr>
    </table>
  </div>

  <div class="tlctl-block" data-block="sal-norc" data-section="showSalvageNoRC">
    <p class="tlctl-section-head">
      <span class="tlctl-bullet" aria-hidden="true">➢</span>
      <span class="tlctl-heading-text"><strong><u>Assessment on NET OF SALVAGE LOSS Basis without RC:</u></strong></span>
    </p>
    <table class="tlctl-calc num-list" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr class="num-row"><td class="tlctl-label"><strong>Sum Insured</strong> i.e. <strong>IDV</strong> of the vehicle</td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="IDV">&lt;IDV&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Missing Items</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Missing_Item">&lt;Missing_Item&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Policy Excess</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Policy_Excess">&lt;Policy_Excess&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>Wreck value</strong> of the damaged vehicle <em>(As agreed upon by insured)</em>.</td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Wreck_Value_WO_RC">&lt;Wreck_Value_WO_RC&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>Net assessed on NET OF SALVAGE LOSS Basis</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_Salvage_Basis_WO_RC">&lt;Total_Salvage_Basis_WO_RC&gt;</span></strong></td></tr>
    </table>
  </div>

  <div class="tlctl-block" data-block="rti-rc" data-section="showRTIRC" data-req="rti">
    <p class="tlctl-section-head">
      <span class="tlctl-bullet" aria-hidden="true">➢</span>
      <span class="tlctl-heading-text"><strong><u>Assessment on Return to invoice Basis with RC:</u></strong></span>
    </p>
    <table class="tlctl-calc num-list" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr class="num-row"><td class="tlctl-label"><strong>RTI Amount</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="IDV_RTI">&lt;IDV_RTI&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Policy Excess</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Policy_Excess">&lt;Policy_Excess&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>Wreck value</strong> of the damaged vehicle <em>(As agreed upon by insured)</em>.</td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Wreck_Value">&lt;Wreck_Value&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>Net assessed on Return to invoice Basis with RC</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_Salvage_Basis_RTI">&lt;Total_Salvage_Basis_RTI&gt;</span></strong></td></tr>
    </table>
  </div>

  <div class="tlctl-block" data-block="rti-norc" data-section="showRTINoRC" data-req="rti">
    <p class="tlctl-section-head">
      <span class="tlctl-bullet" aria-hidden="true">➢</span>
      <span class="tlctl-heading-text"><strong><u>Assessment on Return to invoice Basis without RC:</u></strong></span>
    </p>
    <table class="tlctl-calc num-list" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr class="num-row"><td class="tlctl-label"><strong>RTI Amount</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="IDV_RTI">&lt;IDV_RTI&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Policy Excess</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Policy_Excess">&lt;Policy_Excess&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>Wreck value</strong> of the damaged vehicle <em>(As agreed upon by insured)</em>.</td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Wreck_Value_WO_RC">&lt;Wreck_Value_WO_RC&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>Net assessed on Return to invoice Basis without RC</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_Salvage_Basis_WO_RC_RTI">&lt;Total_Salvage_Basis_WO_RC_RTI&gt;</span></strong></td></tr>
    </table>
  </div>

  <div class="tlctl-block" data-block="cl" data-section="showCashLoss" data-req="cl">
    <p class="tlctl-section-head">
      <span class="tlctl-bullet" aria-hidden="true">➢</span>
      <span class="tlctl-heading-text"><strong><u>Assessment on CASH LOSS on Repairs Basis:</u></strong></span>
    </p>
    <table class="tlctl-calc num-list" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr class="num-row"><td class="tlctl-label">Cost of <strong>NEW PARTS</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Parts_Cost">&lt;Parts_Cost&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="add">Add:</span> Cost of <strong>Suspected Damaged parts</strong>.</td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Suspected_Parts">&lt;Suspected_Parts&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Taxes</strong> on <span class="tlctl-field" data-field="Gross_Parts_Value">&lt;Gross_Parts_Value&gt;</span></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Tax_On_Assessed_Parts">&lt;Tax_On_Assessed_Parts&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>[1 + 2 − 3]</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_Parts_WO_Tax">&lt;Total_Parts_WO_Tax&gt;</span></strong></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Depreciation</strong> (if applicable)</td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Dep_Amt_WO_Tax">&lt;Dep_Amt_WO_Tax&gt;</span></td></tr>
      <tr><td class="tlctl-label" colspan="2"><span class="tlctl-field tlctl-field-table" data-field="Dep_Table_WO_Tax"><em>&lt;Dep_Table_WO_Tax&gt;</em></span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Suspected parts Depreciation</strong> @<span class="tlctl-field" data-field="Metal_Dep_Per">&lt;Metal_Dep_Per&gt;</span></td><td class="tlctl-value" align="right"></td></tr>
      <tr><td class="tlctl-label">On parts worth Rs. <span class="tlctl-field" data-field="Suspected_Parts">&lt;Suspected_Parts&gt;</span></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Dep_On_Suspected">&lt;Dep_On_Suspected&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="add">Add:</span> <strong>Labour Charges</strong> (without taxes)</td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Labour_WO_Tax">&lt;Labour_WO_Tax&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>[4 − 5 − 6 + 7]</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Sub_Total_CLB">&lt;Sub_Total_CLB&gt;</span></strong></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <span class="tlctl-field" data-field="Indeminity_Rate">&lt;Indeminity_Rate&gt;</span>% for <strong>Cash Loss Indemnity</strong> on Rs. <span class="tlctl-field" data-field="Sub_Total_CLB">&lt;Sub_Total_CLB&gt;</span></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Indeminity_Amt">&lt;Indeminity_Amt&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><span class="less">Less:</span> <strong>Salvage Value</strong></td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="Salvage">&lt;Salvage&gt;</span></td></tr>
      <tr class="num-row">
  <td class="tlctl-label">
    <span class="less">Less:</span> <strong>Excess Clause</strong>
  </td>
  <td class="tlctl-value" align="right">
    <span class="tlctl-field" data-field="Excess_Clause">&lt;Excess_Clause&gt;</span>
  </td>
</tr>
      <tr class="num-row"><td class="tlctl-label"><span class="add">Add:</span> <strong>IMT23 Liability</strong> (if applicable)</td><td class="tlctl-value" align="right"><span class="tlctl-field" data-field="IMT23_WO_Tax">&lt;IMT23_WO_Tax&gt;</span></td></tr>
      <tr class="num-row"><td class="tlctl-label"><strong>Net assessed on CASH LOSS Basis</strong> [8 − 9 − 10 − 11 + 12]</td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_CL_Basis">&lt;Total_CL_Basis&gt;</span></strong></td></tr>
    </table>
  </div>

<div class="tlctl-block" data-block="summary" data-section="showSummary">
    <p class="tlctl-section-head">
      <span class="tlctl-bullet" aria-hidden="true">➢</span>
      <span class="tlctl-heading-text"><strong><u>Summary of ASSESSMENT</u></strong></span>
    </p>
    <table class="tlctl-calc num-list" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr class="num-row" data-section="showRepairs"><td class="tlctl-label">Assessment on <strong>Repairs Basis</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_Repair_Basis">&lt;Total_Repair_Basis&gt;</span></strong></td></tr>
      <tr class="num-row" data-section="showTotalLoss"><td class="tlctl-label">Assessment on <strong>TOTAL LOSS Basis</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_TL_Basis">&lt;Total_TL_Basis&gt;</span></strong></td></tr>
      <tr class="num-row" data-section="showSalvageRC"><td class="tlctl-label">Assessment on <strong>NET OF SALVAGE LOSS Basis with RC</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_Salvage_Basis">&lt;Total_Salvage_Basis&gt;</span></strong></td></tr>
     <tr class="num-row" data-section="showSalvageNoRC"><td class="tlctl-label">Assessment on <strong>NET OF SALVAGE LOSS Basis without RC</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_Salvage_Basis_WO_RC">&lt;Total_Salvage_Basis_WO_RC&gt;</span></strong></td></tr>
     <tr class="num-row" data-req="rti" data-section="showRTIRC"><td class="tlctl-label">Assessment on <strong>Return to invoice Basis with RC:</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_Salvage_Basis_RTI">&lt;Total_Salvage_Basis_RTI&gt;</span></strong></td></tr>
    <tr class="num-row" data-req="rti" data-section="showRTINoRC"><td class="tlctl-label">Assessment on <strong>Return to invoice Basis without RC:</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_Salvage_Basis_WO_RC_RTI">&lt;Total_Salvage_Basis_WO_RC_RTI&gt;</span></strong></td></tr>
      <tr class="num-row" data-req="cl" data-section="showCashLoss"><td class="tlctl-label">Assessment on <strong>CASH LOSS on Repairs Basis</strong></td><td class="tlctl-value" align="right"><strong><span class="tlctl-field" data-field="Total_CL_Basis">&lt;Total_CL_Basis&gt;</span></strong></td></tr>
    </table>
  </div>

 

</div>
`;

/* ═══════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════ */
interface CustomField {
  customFieldId?: number;
  name: string;
  value: string;
}
@Component({
  selector: 'app-total-loss-calculator',
  standalone: true,
imports: [CommonModule, ReactiveFormsModule, FormsModule],  
templateUrl: './total-loss-calculator.component.html',
  styleUrls: ['./total-loss-calculator.component.scss'],
})
export class TotalLossCalculatorComponent implements OnInit, AfterViewInit, OnDestroy, OnChanges {
  /** Text shown in the report title, e.g. "Total Loss Calculation (Private Car)". */
  @Input()
  set policyType(value: string) {
    this.policyTypeValue = value && String(value).trim() ? String(value) : DEFAULT_POLICY_TYPE;
    this.compute();
  }
  get policyType(): string {
    return this.policyTypeValue;
  }
  @Input() netLossAssessed: number = 0;
@Input() compulsoryExcess: number = 0;

  /** IDV is populated from the backend and is read-only in the UI. */
  @Input()
  set idv(value: number | string | null | undefined) {
    const parsed = typeof value === 'number' ? value : parseFloat(this.clean(value));
    this.form.controls['idv'].setValue(
      !isNaN(parsed) && parsed !== 0 ? this.fmt(parsed) : '0.00',
      { emitEvent: false }
    );
    this.compute();
  }

  /**
   * Fires on every (debounced) recalculation with mode "live", and on Save with mode "save".
   * Same payload that is broadcast on the BroadcastChannel / stored in localStorage.
   */
  @Output() readonly payloadChange = new EventEmitter<TlBridgePayload>();

  @ViewChild('previewContent') private previewContentEl?: ElementRef<HTMLDivElement>;
  @ViewChild('jasperHtmlEl') private jasperHtmlEl?: ElementRef<HTMLTextAreaElement>;
  @ViewChild('jasperJsonEl') private jasperJsonEl?: ElementRef<HTMLTextAreaElement>;

  readonly form: FormGroup;
  results: CalcResults = { ...ZERO_RESULTS };
  previewOpen = false;
  wordCountText = '— words';
  saved = false;
  saveLabel = 'Save';
showDeletePopup = false;
  private policyTypeValue = DEFAULT_POLICY_TYPE;
  private bridgeChannel: BroadcastChannel | null = null;
  private valueSub?: Subscription;
  private liveTimer?: ReturnType<typeof setTimeout>;
  private saveTimer?: ReturnType<typeof setTimeout>;
  private initTimer?: ReturnType<typeof setTimeout>;
referenceNo: string = '';
customFields: CustomField[] = [];
  /* Host classes replace the standalone page's  body.no-rti / body.no-cl  */
  @HostBinding('class.no-rti') get noRti(): boolean {
    return !this.rtiOn;
  }

  @HostBinding('class.no-cl') get noCl(): boolean {
    return !this.clOn;
  }

  
 constructor(
  private readonly fb: FormBuilder,
  private readonly cdr: ChangeDetectorRef,
  @Inject(DOCUMENT) private readonly doc: Document,
  private readonly service: CommonService
){
    this.form = this.fb.group({
      idv: ['0.00'],
      idv_rti: ['0.00'],
      missing_item: ['0.00'],
      wreck_value: ['0.00'],
      wreck_value_wo_rc: ['0.00'],
      total_repair_basis: [''],
      trb_deductions: [''],
      dismantling_est: [''],
      policyExcess: [''],
excessClause: [''],
      parts_cost: [''],
      suspected_parts: [''],
      tax_on_assessed_parts: [''],
      dep_amt_wo_tax: [''],
      metal_dep_per: [''],
      labour_wo_tax: [''],
      indeminity_rate: [''],
      salvage: [''],
      imt23_wo_tax: [''],
      rtiToggle: [false],
      clToggle: [false],
      // Individual section toggles
showRepairs: [true],
showTotalLoss: [true],
showSalvageRC: [true],
showSalvageNoRC: [true],
showRTIRC: [true],
showRTINoRC: [true],
showCashLoss: [true],
showSummary: [true],
    });

    try {
      this.bridgeChannel =
        typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(BRIDGE_CHANNEL) : null;
    } catch {
      this.bridgeChannel = null;
    }
  }
  private recommendationHtml = '';
  get rtiOn(): boolean {
    return !!this.form.controls['rtiToggle'].value;
  }

  get clOn(): boolean {
    return !!this.form.controls['clToggle'].value;
  }

  /* ─────────── lifecycle ─────────── */
ngOnInit(): void {
  this.referenceNo = localStorage.getItem('referenceNo') || '';

  this.valueSub = this.form.valueChanges.subscribe(() => this.compute());

  this.compute();

  // First check whether Total Loss is already saved
  if (this.referenceNo) {
  this.getTotalLossData();
  this.getTotalLossCustomFields();
} else {
  this.getRecommendationTemplate();
}
}

ngOnChanges(changes: SimpleChanges): void {

  if (changes['netLossAssessed'] || changes['compulsoryExcess']) {

    this.form.patchValue({
      total_repair_basis: this.netLossAssessed ?? 0,
      policyExcess: this.compulsoryExcess ?? 0,
      excessClause: this.compulsoryExcess ?? 0
    }, { emitEvent: false });

    this.compute();
  }
}
  ngAfterViewInit(): void {
    // Preview host now exists: build the report once and re-check the view so the
    // word-count label updates without an ExpressionChangedAfterItHasBeenChecked error.
    this.refreshInlinePreview();
    this.cdr.detectChanges();
    this.initTimer = setTimeout(() => this.publishTL('live'), 120);
  }

  ngOnDestroy(): void {
    this.valueSub?.unsubscribe();
    clearTimeout(this.liveTimer);
    clearTimeout(this.saveTimer);
    clearTimeout(this.initTimer);
    this.bridgeChannel?.close();
  }

  /* ─────────── template handlers ─────────── */

  /** Blur on a money field → "1,23,456.00" (or "0.00" when empty / zero). */
  onMoneyBlur(name: string): void {
    const ctrl = this.form.get(name);
    if (!ctrl || ctrl.disabled) {
      return;
    }
    const v = parseFloat(this.clean(ctrl.value));
    ctrl.setValue(!isNaN(v) && v !== 0 ? this.fmt(v) : '0.00', { emitEvent: false });
    this.compute();
  }

  /** Blur on a percentage field → clamp to 0–100. */
  onPercentBlur(name: string): void {
    const ctrl = this.form.get(name);
    if (!ctrl || ctrl.disabled) {
      return;
    }
    let p = parseFloat(this.clean(ctrl.value));
    if (isNaN(p)) {
      p = 0;
    }
    p = Math.min(100, Math.max(0, p));
    ctrl.setValue(String(p), { emitEvent: false });
    this.compute();
  }

 reset(): void {
  if (!this.referenceNo) {
    console.error('Reference number is missing');
    return;
  }

  this.showDeletePopup = true;
}
confirmDeleteTotalLoss(): void {
  this.service
    .postService(
      API_PATH.Delete_Total_Loss + encodeURIComponent(this.referenceNo),
      {}
    )
    .subscribe({
      next: (res: any) => {

        console.log('Delete Response:', res);
        this.showDeletePopup = false;
        this.cdr.detectChanges();

        if (res?.httpStatus === 'OK') {

          this.service.postService(
  API_PATH.Delete_All_Total_Loss_Custom_Fields +
  encodeURIComponent(this.referenceNo),
  {}
).subscribe({

  next: (customRes: any) => {

    if (customRes?.httpStatus === 'OK' ||
        customRes?.httpStatus === 200) {

      this.customFields = [];
      this.refreshInlinePreview();
      this.cdr.detectChanges();

    } else {
      console.error('Custom fields delete failed:', customRes);
    }

  },

  error: (error: any) => {
    console.error('Delete all custom fields error:', error);
  }

});
          this.form.reset({
            idv: '0.00',
            idv_rti: '0.00',
            missing_item: '0.00',
            wreck_value: '0.00',
            wreck_value_wo_rc: '0.00',
            total_repair_basis: '',
            trb_deductions: '',
            dismantling_est: '',
            policyExcess: '',
            excessClause: '',
            parts_cost: '',
            suspected_parts: '',
            tax_on_assessed_parts: '',
            dep_amt_wo_tax: '',
            metal_dep_per: '',
            labour_wo_tax: '',
            indeminity_rate: '',
            salvage: '',
            imt23_wo_tax: '',
            rtiToggle: false,
            clToggle: false
          });

          this.compute();

          this.saved = false;
          this.saveLabel = 'Save';
          this.showDeletePopup = false;

        } else {
          console.error('Delete failed:', res);
        }
      },

      error: (error: any) => {
        console.error('Delete API Error:', error);
      }
    });
}
    print(): void {
    const preview = this.doc.getElementById('tlctlPreviewContent');
    if (!preview) {
      console.error('Preview not found');
      return;
    }

    // Remove any leftover frame from a previous click
    this.doc.getElementById('tl-print-frame')?.remove();

    // Hidden iframe in the SAME page (no new window / tab)
    const iframe = this.doc.createElement('iframe');
    iframe.id = 'tl-print-frame';
    iframe.style.cssText =
      'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
    this.doc.body.appendChild(iframe);

    const frameWin = iframe.contentWindow as Window;
    const frameDoc = frameWin.document;

    const styles = Array.from(
      this.doc.querySelectorAll('link[rel="stylesheet"], style')
    )
      .map((el) => el.outerHTML)
      .join('\n');

    frameDoc.open();
    frameDoc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Total Loss Calculation</title>
          <base href="${this.doc.baseURI}">
          ${styles}
          <style>
            @page { size: A4 portrait; margin: 0; }

            * { box-sizing: border-box; }

            html, body {
              margin: 0 !important;
              padding: 0 !important;
              background: #fff !important;
            }

            /* thead/tfoot repeat on EVERY printed page = same top/bottom space */
            table.page-layout {
              width: 210mm;
              border-collapse: collapse;
              table-layout: fixed;
            }
            table.page-layout td { padding: 0; }

            .top-space    { height: 15mm; }
            .bottom-space { height: 12mm; }

            .page-body {
              padding-left: 10mm;
              padding-right: 10mm;
            }

            .page-body .tlctl-preview {
              display: block !important;
              width: 190mm !important;
              margin: 0 !important;
              padding: 0 !important;
              font-size: 13.5px !important;
              line-height: 1.45 !important;
            }

            .page-body .tlctl-content {
              width: 190mm !important;
              max-width: 190mm !important;
              margin: 0 !important;
              padding: 0 !important;
            }

            .page-body .tlctl-title { text-align: center !important; }

            .page-body .tlctl-block {
              break-inside: avoid !important;
              page-break-inside: avoid !important;
            }
            .page-body .tlctl-section-head {
              break-after: avoid !important;
              page-break-after: avoid !important;
            }
            .page-body .tlctl-calc tr {
              break-inside: avoid !important;
              page-break-inside: avoid !important;
            }
            .page-body .tlctl-value { white-space: nowrap !important; }
            .page-body .tlctl-reco-list,
            .page-body .tlctl-bullet-list {
              break-inside: auto !important;
              page-break-inside: auto !important;
            }
          </style>
        </head>
        <body>
          <table class="page-layout">
            <thead><tr><td><div class="top-space"></div></td></tr></thead>
            <tfoot><tr><td><div class="bottom-space"></div></td></tr></tfoot>
            <tbody>
              <tr>
                <td><div class="page-body">${preview.outerHTML}</div></td>
              </tr>
            </tbody>
          </table>
        </body>
      </html>
    `);
    frameDoc.close();

    const cleanup = () => setTimeout(() => iframe.remove(), 500);

    // Give styles a moment to load, then print from the iframe
    setTimeout(() => {
      frameWin.focus();
      frameWin.addEventListener('afterprint', cleanup);
      frameWin.print();
    }, 500);
  }

    /** GET the active recommendation template and re-render the preview with it. */
 private getRecommendationTemplate(): void {

  this.service
    .getService(API_PATH.Get_Total_Loss_Recommendation_Template, '')
    .subscribe({
      next: (res: any) => {

        if (res?.httpStatus === 'OK' && res?.data) {

          this.recommendationHtml =
            res.data.recommendationHtml ??
            res.data.recommendation_html ??
            '';

          this.refreshInlinePreview();

          this.cdr.detectChanges();
        }
      },
      error: (error: any) => {
        console.error('Recommendation template error:', error);
      }
    });
}
private getTotalLossData(): void {
  this.service
    .getService(
      API_PATH.Get_Total_Loss,
      encodeURIComponent(this.referenceNo)
    )
    .subscribe({
      next: (res: any) => {
        if (res?.httpStatus === 'OK' && res?.data) {

          // Saved calculator values
          this.patchTotalLossData(res.data);

          // Saved HTML comes in jasperHtml
          const savedHtml = res.data.jasperHtml || '';

          const recoIndex = savedHtml.indexOf('RECOMMENDATIONS:');

          if (recoIndex !== -1) {
            const startIndex = savedHtml.lastIndexOf('<br/>', recoIndex);
            this.recommendationHtml = savedHtml.substring(
              startIndex !== -1 ? startIndex : recoIndex
            );
          } else {
            this.getRecommendationTemplate();
            return;
          }

          this.refreshInlinePreview();
          this.cdr.detectChanges();

        } else {
          this.getRecommendationTemplate();
        }
      },
      error: () => {
        this.getRecommendationTemplate();
      }
    });
}
private getTotalLossCustomFields(): void {

  if (!this.referenceNo) {
    this.customFields = [];
    return;
  }

  this.service
    .getService(
      API_PATH.Get_Total_Loss_Custom_Fields,
      encodeURIComponent(this.referenceNo)
    )
    .subscribe({
      next: (res: any) => {

        if (res?.httpStatus === 'OK' && Array.isArray(res.data)) {

         this.customFields = res.data.map((field: any) => ({
  customFieldId: field.customFieldId ?? field.id,
  name: field.name ?? field.fieldName ?? '',
  value: field.value ?? field.fieldValue ?? ''
}));

        } else {
          this.customFields = [];
        }

        this.refreshInlinePreview();
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Custom fields fetch error:', error);
        this.customFields = [];
      }
    });
}
private patchTotalLossData(data: any): void {
  this.form.patchValue(
    {
      idv: data.idv ?? '0.00',

      missing_item: data.missingItem ?? '0.00',

      wreck_value: data.wreckSalvageRc ?? '0.00',

      wreck_value_wo_rc: data.wreckSalvageWithoutRc ?? '0.00',

      // IMPORTANT: 4 s
      total_repair_basis: data.assssmentamountRepairBasis ?? '',

      trb_deductions: data.lessDeduction ?? '',

      dismantling_est: data.remarkAmount ?? '',

      policyExcess: data.policyExcess ?? '',

      excessClause: data.excessClause ?? '',

      idv_rti: data.rtiAmount ?? '0.00',

      rtiToggle: !!data.rti,

      clToggle: !!data.cashLoss,

      showRepairs: data.showRepairs ?? true,
showTotalLoss: data.showTotalLoss ?? true,
showSalvageRC: data.showSalvageRC ?? true,
showSalvageNoRC: data.showSalvageNoRC ?? true,
showRTIRC: data.showRTIRC ?? true,
showRTINoRC: data.showRTINoRC ?? true,
showCashLoss: data.showCashLoss ?? true,
showSummary: data.showSummary ?? true,

      parts_cost: data.newPartCost ?? '',
suspected_parts: data.damagePartCost ?? '',
tax_on_assessed_parts: data.tax ?? '',
dep_amt_wo_tax: data.depreciation ?? '',
metal_dep_per: data.partDepreciation ?? '',
labour_wo_tax: data.labourCharges ?? '',
indeminity_rate: data.cashLossIndemnityValue ?? '',
salvage: data.salvageValue ?? '',
imt23_wo_tax: data.imtLiability ?? '',
    },
    { emitEvent: false }
  );

  this.compute();

  console.log('Total Loss form patched:', this.form.value);
}
 save(): void {

  if (!this.referenceNo) {
    console.error('Reference number is missing');
    return;
  }

  // Make sure latest calculations are available
  this.compute();

  const isRepairsOn = this.form.get('showRepairs')?.value ?? true;
const isTotalLossOn = this.form.get('showTotalLoss')?.value ?? true;
const isSalvageRCOn = this.form.get('showSalvageRC')?.value ?? true;
const isSalvageNoRCOn = this.form.get('showSalvageNoRC')?.value ?? true;
const isRTIRCOn = this.form.get('showRTIRC')?.value ?? true;
const isRTINoRCOn = this.form.get('showRTINoRC')?.value ?? true;
const isCashLossOn = this.form.get('showCashLoss')?.value ?? true;
  const payload = {

    // =====================================================
    // BASIC DETAILS
    // =====================================================

    referenceNo: this.referenceNo,

    idv: this.num('idv'),

    rti: this.rtiOn,

    rtiAmount: this.num('idv_rti'),

    cashLoss: this.clOn,


    missingItem: this.num('missing_item'),

    wreckSalvageRc: this.num('wreck_value'),

    wreckSalvageWithoutRc:
      this.num('wreck_value_wo_rc'),

      // Individual section toggles
showRepairs: this.form.get('showRepairs')?.value ?? true,
showTotalLoss: this.form.get('showTotalLoss')?.value ?? true,
showSalvageRC: this.form.get('showSalvageRC')?.value ?? true,
showSalvageNoRC: this.form.get('showSalvageNoRC')?.value ?? true,
showRTIRC: this.form.get('showRTIRC')?.value ?? true,
showRTINoRC: this.form.get('showRTINoRC')?.value ?? true,
showCashLoss: this.form.get('showCashLoss')?.value ?? true,
showSummary: this.form.get('showSummary')?.value ?? true,

    // =====================================================
    // ASSESSMENT ON REPAIR BASIS
    // =====================================================

   assssmentamountRepairBasis: isRepairsOn
  ? this.num('total_repair_basis') : 0,

lessDeduction: isRepairsOn
  ? this.num('trb_deductions') : 0,

assessmentRepairBasis: isRepairsOn
  ? this.shown(this.results.trbNet) : 0,

remarkAmount: isRepairsOn
  ? this.num('dismantling_est') : 0,

    // =====================================================
    // ASSESSMENT ON TOTAL LOSS BASIS
    // =====================================================

    policyExcess:
  this.num('policyExcess'),
assessmentTotalLoss: isTotalLossOn
  ? this.shown(this.results.tl) : 0,

    // =====================================================
    // ASSESSMENT ON NET OF SALVAGE LOSS
    // WITH RC
    // =====================================================

   assessmentSalvageLossWithRc: isSalvageRCOn
  ? this.shown(this.results.sRC) : 0,


    // =====================================================
    // ASSESSMENT ON NET OF SALVAGE LOSS
    // WITHOUT RC
    // =====================================================
assessmentSalvageLossWoRc: isSalvageNoRCOn
  ? this.shown(this.results.sNo) : 0,


    // =====================================================
    // ASSESSMENT ON RETURN TO INVOICE
    // WITH RC
    // =====================================================

    assessmentReturnInvoiceWithRc:
  (this.rtiOn && isRTIRCOn)
    ? this.shown(this.results.rtiRC) : 0,

assessmentReturnInvoiceWoRc:
  (this.rtiOn && isRTINoRCOn)
    ? this.shown(this.results.rtiNo) : 0,

   // =====================================================
// CASH LOSS ON REPAIRS BASIS
// =====================================================
newPartCost: isCashLossOn ? this.num('parts_cost') : 0,

damagePartCost: isCashLossOn ? this.num('suspected_parts') : 0,

tax: isCashLossOn ? this.num('tax_on_assessed_parts') : 0,

totalPartValue: isCashLossOn ? this.shown(this.results.partsNet) : 0,

depreciation: isCashLossOn ? this.num('dep_amt_wo_tax') : 0,

partDepreciation: isCashLossOn ? this.num('metal_dep_per') : 0,

partDepreciationValue: isCashLossOn ? this.shown(this.results.depSusp) : 0,

labourCharges: isCashLossOn ? this.num('labour_wo_tax') : 0,

subTotal: isCashLossOn ? this.shown(this.results.subTotal) : 0,

cashLossIndemnity: isCashLossOn ? this.shown(this.results.indemAmt) : 0,

cashLossIndemnityValue: isCashLossOn ? this.num('indeminity_rate') : 0,

salvageValue: isCashLossOn ? this.num('salvage') : 0,

excessClause: isCashLossOn ? this.num('excessClause') : 0,

imtLiability: isCashLossOn ? this.num('imt23_wo_tax') : 0,

assessmentCashLossRepairsBasis: isCashLossOn
  ? this.shown(this.results.cl) : 0,

  jasperHtml: this.buildJasperHTML(),
  };
  
  console.log(
    '===================================='
  );

  console.log(
    'TOTAL LOSS SAVE PAYLOAD'
  );

  console.log(
    JSON.stringify(payload, null, 2)
  );

  console.log(
    '===================================='
  );


  this.service
    .postService(
      API_PATH.Save_Total_Loss,
      payload
    )
    .subscribe({

      next: (res: any) => {

        console.log(
          'Total Loss Save Response:',
          res
        );

       if (res?.httpStatus === 'OK') {

  const customFieldsPayload = {
    referenceNo: this.referenceNo,
    customFields: this.customFields
      .filter(field =>
        field.name.trim() !== '' || field.value.trim() !== ''
      )
      .map(field => ({
        name: field.name.trim(),
        value: field.value.trim()
      }))
  };

  // Save custom fields after Total Loss save succeeds
  this.service
    .postService(
      API_PATH.Save_Total_Loss_Custom_Fields,
      customFieldsPayload
    )
    .subscribe({

      next: (customRes: any) => {

        if (customRes?.httpStatus === 'OK') {

          this.publishTL('save');

          this.saved = true;
          this.saveLabel = 'Saved ✓';

          this.downloadTotalLossPDF();

          clearTimeout(this.saveTimer);

          this.saveTimer = setTimeout(() => {
            this.saved = false;
            this.saveLabel = 'Save';
          }, 1400);

        } else {

          console.error('Custom fields save failed:', customRes);
          alert('Total Loss saved, but custom fields could not be saved.');
        }
      },

      error: (error: any) => {

        console.error('Custom fields API error:', error);
        alert('Total Loss saved, but custom fields could not be saved.');
      }
    });

} else {

  console.error('Total Loss save failed:', res);
}
      },

      error: (error: any) => {

        console.error(
          'Total Loss Save API Error:',
          error
        );
      }
    });
}

private async downloadTotalLossPDF(): Promise<void> {

  const preview = this.doc.getElementById('tlctlPreviewContent');

  if (!preview) {
    console.error('Total Loss PDF content not found');
    return;
  }

  try {

    this.refreshInlinePreview();

    const previewBody = this.doc.getElementById('previewBody');
    const wasHidden = previewBody?.hasAttribute('hidden');

    if (previewBody && wasHidden) {
      previewBody.removeAttribute('hidden');
    }

    await new Promise(resolve => setTimeout(resolve, 300));

   const canvas = await html2canvas(preview as HTMLElement, {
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

    const pageWidth = 210;
    const pageHeight = 297;

    const margin = 10;

    const pdfWidth = pageWidth - (margin * 2);
    const pdfHeight = pageHeight - (margin * 2);

    // Height of one PDF page in canvas pixels
    const pageCanvasHeight =
      Math.floor((pdfHeight * canvas.width) / pdfWidth);

    let y = 0;
    let pageNumber = 0;

    while (y < canvas.height) {

      
let sliceHeight = Math.min(
  pageCanvasHeight,
  canvas.height - y
);

      const pageCanvas = this.doc.createElement('canvas');

      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeight;

      const ctx = pageCanvas.getContext('2d');

      if (!ctx) {
        throw new Error('Could not create canvas context');
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(
        0,
        0,
        pageCanvas.width,
        pageCanvas.height
      );

      ctx.drawImage(
        canvas,
        0,
        y,
        canvas.width,
        sliceHeight,
        0,
        0,
        canvas.width,
        sliceHeight
      );

      const imgData = pageCanvas.toDataURL('image/png');

      const imgHeight =
        (sliceHeight * pdfWidth) / canvas.width;

      if (pageNumber > 0) {
        pdf.addPage();
      }

      pdf.addImage(
        imgData,
        'PNG',
        margin,
        margin,
        pdfWidth,
        imgHeight
      );

      y += sliceHeight;
      pageNumber++;
    }

    const fileName = this.referenceNo
      ? `Total-Loss-${this.referenceNo}.pdf`
      : 'Total-Loss-Calculation.pdf';

    pdf.save(fileName);

    // Restore original preview state
    if (previewBody && wasHidden) {
      previewBody.setAttribute('hidden', '');
    }

  } catch (error) {

    console.error(
      'Total Loss PDF generation failed:',
      error
    );

  }
}
/** Moves the page-break up to the nearest blank pixel row so no text line is cut in half. */
private findSafeBreak(canvas: HTMLCanvasElement, y: number, sliceHeight: number): number {
  const ctx = canvas.getContext('2d');
  if (!ctx) return sliceHeight;

  const maxLookback = Math.min(120, Math.floor(sliceHeight / 4)); // canvas px (scale 2)

  for (let d = 0; d < maxLookback; d++) {
    const rowY = y + sliceHeight - d - 1;
    const row = ctx.getImageData(0, rowY, canvas.width, 1).data;
    let blank = true;
    for (let i = 0; i < row.length; i += 4) {
      if (row[i] < 245 || row[i + 1] < 245 || row[i + 2] < 245) {
        blank = false;
        break;
      }
    }
    if (blank) return sliceHeight - d;
  }
  return sliceHeight; // no gap found, keep the original cut
}
addCustomField(): void {
  this.customFields.push({
    name: '',
    value: ''
  });

  this.refreshInlinePreview();
}

removeCustomField(index: number): void {

  const field = this.customFields[index];

  if (!field) return;

  // If field is not saved in DB, remove only from UI
  if (!field.customFieldId) {
    this.customFields.splice(index, 1);
    this.refreshInlinePreview();
    return;
  }

  this.service.postService(
    API_PATH.Delete_Single_Total_Loss_Custom_Field +
    field.customFieldId,
    {}
  ).subscribe({

    next: (res: any) => {

      if (res?.httpStatus === 'OK' || res?.httpStatus === 200) {

        this.customFields.splice(index, 1);
        this.refreshInlinePreview();
        this.cdr.detectChanges();

      } else {
        alert('Custom field deletion failed');
      }
    },

    error: (error: any) => {
      console.error('Custom field delete error:', error);
      alert('Unable to delete custom field');
    }

  });
}
  togglePreview(): void {
    if (!this.previewOpen) {
      this.refreshInlinePreview();
    }
    this.previewOpen = !this.previewOpen;
  }

  /* ─────────── template helpers ─────────── */

  inr(v: number): string {
    return '₹ ' + this.fmt(v);
  }

  isNeg(v: number): boolean {
    return v < NEG_EPS;
  }

  hasVal(v: number): boolean {
    return Math.abs(v) > VAL_EPS;
  }

  /* ─────────── public API (parent components via @ViewChild) ─────────── */

  getJasperHTML(): string {
    return this.buildJasperHTML();
  }

  getJasperJSON(): TlJasperJson {
    return this.buildJasperJSON();
  }

  refresh(): void {
    this.refreshInlinePreview();
  }

  getPayload(): { summary: TlSummaryPayload; fields: TlFieldsPayload } {
    return this.collectTLPayload();
  }

  /* ═══════════════════════════════════════════════════════════
     CALCULATION
     ═══════════════════════════════════════════════════════════ */

  private clean(s: unknown): string {
    return String(s == null ? '' : s).replace(/,/g, '').replace(/[^0-9.\-]/g, '');
  }

  private num(name: string): number {
    const v = parseFloat(this.clean(this.form.get(name)?.value));
    return isNaN(v) ? 0 : v;
  }

  private fmt(v: number): string {
    return INR_FORMAT.format(isFinite(v) ? v : 0);
  }

  /** Value exactly as displayed (2-dp rounded) — what the standalone page read back from the DOM. */
  private shown(v: number): number {
    const n = parseFloat(this.inr(v).replace(/[^0-9.\-]/g, ''));
    return isNaN(n) ? 0 : n;
  }

  private compute(): void {
    const rtiOn = this.rtiOn;
    const clOn = this.clOn;

    const idv = this.num('idv');
    const rtiAmt = rtiOn ? this.num('idv_rti') : 0;
    const missing = this.num('missing_item');
    const wreckRC = this.num('wreck_value');
    const wreckNo = this.num('wreck_value_wo_rc');
    
const policyExcess = this.num('policyExcess');
const excessClause = this.num('excessClause');
    const trbNet = this.num('total_repair_basis') - this.num('trb_deductions');
    const tl = idv - missing - policyExcess;
    const sRC = idv - missing - policyExcess - wreckRC;
    const sNo = idv - missing - policyExcess - wreckNo;
    const rtiRC = rtiOn ? rtiAmt - policyExcess - wreckRC : 0;
    const rtiNo = rtiOn ? rtiAmt - policyExcess - wreckNo : 0;

    let partsNet = 0;
    let depSusp = 0;
    let subTotal = 0;
    let indemAmt = 0;
    let cl = 0;

    if (clOn) {
      const parts = this.num('parts_cost');
      const susp = this.num('suspected_parts');
      const tax = this.num('tax_on_assessed_parts');
      partsNet = parts + susp - tax;
      const depTotal = this.num('dep_amt_wo_tax');
      const metalPct = this.num('metal_dep_per');
      depSusp = (susp * metalPct) / 100;
      const labour = this.num('labour_wo_tax');
      subTotal = partsNet - depTotal - depSusp + labour;
      const indemPct = this.num('indeminity_rate');
      indemAmt = (subTotal * indemPct) / 100;
      const salvageVal = this.num('salvage');
      const imt23 = this.num('imt23_wo_tax');
      cl = subTotal - indemAmt - salvageVal - excessClause + imt23;
    }

    this.results = {
  idv,
  rtiAmt,
  missing,
  wreckRC,
  wreckNo,

  // Policy Excess
  policyExcess,

  // Cash Loss Excess Clause
  excessClause,

  trbNet,
  tl,
  sRC,
  sNo,
  rtiRC,
  rtiNo,
  partsNet,
  depSusp,
  subTotal,
  indemAmt,
  cl,

  suspectedEcho:
    clOn ? this.num('suspected_parts') : 0,

  subTotalEcho:
    subTotal,
};
    this.refreshInlinePreview();
    this.scheduleLivePublish();
  }

  /* ═══════════════════════════════════════════════════════════
     BRIDGE  (BroadcastChannel + localStorage + @Output)
     ═══════════════════════════════════════════════════════════ */

  private scheduleLivePublish(): void {
    clearTimeout(this.liveTimer);
    this.liveTimer = setTimeout(() => this.publishTL('live'), 250);
  }

  private collectTLPayload(): { summary: TlSummaryPayload; fields: TlFieldsPayload } {
    const r = this.results;
    const rtiOn = this.rtiOn;
    const clOn = this.clOn;

    const summary: TlSummaryPayload = {
      Total_Repair_Basis: this.shown(r.trbNet),
      Total_TL_Basis: this.shown(r.tl),
      Total_Salvage_Basis: this.shown(r.sRC),
      Total_Salvage_Basis_WO_RC: this.shown(r.sNo),
      Total_Salvage_Basis_RTI: rtiOn ? this.shown(r.rtiRC) : 0,
      Total_Salvage_Basis_WO_RC_RTI: rtiOn ? this.shown(r.rtiNo) : 0,
      Total_CL_Basis: clOn ? this.shown(r.cl) : 0,
    };

    const fields: TlFieldsPayload = {
      IDV: this.num('idv'),
      Missing_Item: this.num('missing_item'),
      Policy_Excess: this.num('policyExcess'),
Excess_Clause: this.num('excessClause'),
      Wreck_Value: this.num('wreck_value'),
      Wreck_Value_WO_RC: this.num('wreck_value_wo_rc'),
      IDV_RTI: this.num('idv_rti'),
      RTI_Amount: this.num('idv_rti'),
      Parts_Cost: this.num('parts_cost'),
      Suspected_Parts: this.num('suspected_parts'),
      Gross_Parts_Value: this.num('parts_cost') + this.num('suspected_parts'),
      Tax_On_Assessed_Parts: this.num('tax_on_assessed_parts'),
      Dep_Amt_WO_Tax: this.num('dep_amt_wo_tax'),
      Metal_Dep_Per: this.num('metal_dep_per'),
      Labour_WO_Tax: this.num('labour_wo_tax'),
      Indeminity_Rate: this.num('indeminity_rate'),
      Salvage: this.num('salvage'),
      IMT23_WO_Tax: this.num('imt23_wo_tax'),
      Total_Repair_Basis: this.num('total_repair_basis'),
      Gross_Repair_Basis: this.num('total_repair_basis'),
      TRB_Deductions: this.num('trb_deductions'),
      Dismantling_Est: this.num('dismantling_est'),
      Total_Parts_WO_Tax: this.shown(r.partsNet),
      Dep_On_Suspected: this.shown(r.depSusp),
      Sub_Total_CLB: this.shown(r.subTotal),
      Indeminity_Amt: this.shown(r.indemAmt),
      TRB_Less_Salvage: this.shown(r.trbNet),
      Parts_Cost_WO_Tax: this.shown(r.partsNet),
      Dep_Table_WO_Tax: 'Depreciation as per policy terms',
      Policy_Type: this.policyType,
    };

    // Summary values win over raw inputs that share a key (e.g. Total_Repair_Basis).
    return { summary, fields: { ...fields, ...summary } };
  }

  private publishTL(mode: TlPublishMode): TlBridgePayload {
    const base = this.collectTLPayload();
    const payload: TlBridgePayload = {
      summary: base.summary,
      fields: base.fields,
      toggles: { rti: this.rtiOn, cashLoss: this.clOn },
      jasperHtml: this.buildJasperHTML(),
      savedAt: mode === 'save' ? new Date().toISOString() : null,
      mode,
    };

   
      try {
        localStorage.setItem(BRIDGE_KEY, JSON.stringify(payload));
      } catch {
        /* storage unavailable */
      }
    

    if (this.bridgeChannel) {
      try {
        this.bridgeChannel.postMessage({ type: 'tl-update', mode, payload });
      } catch {
        /* channel closed */
      }
    }

    this.payloadChange.emit(payload);
    return payload;
  }

  /* ═══════════════════════════════════════════════════════════
     INLINE TL/CTL PREVIEW
     ═══════════════════════════════════════════════════════════ */
private buildCustomFieldsPreviewHTML(): string {

  const validFields = this.customFields.filter(field =>
    field.name?.trim() || field.value?.trim()
  );

  if (validFields.length === 0) {
    return '';
  }

  let html = `
    <div class="tlctl-block" data-block="custom-fields">

      <p class="tlctl-section-head">
        <strong><u>Custom Details</u></strong>
      </p>

      <table class="tlctl-calc num-list"
             width="100%"
             cellpadding="4"
             cellspacing="0"
             border="1">
        <thead>
          <tr>
            <th width="50%" align="left">Field Name</th>
            <th width="50%" align="left">Field Value</th>
          </tr>
        </thead>
        <tbody>
  `;

  validFields.forEach(field => {
    html += `
      <tr class="num-row">
        <td class="tlctl-label">
          ${this.escHtml(field.name || '')}
        </td>
        <td class="tlctl-value">
          ${this.escHtml(field.value || '')}
        </td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
    </div>
  `;

  return html;
}
  private refreshInlinePreview(): void {
    const host = this.previewContentEl?.nativeElement;
    if (!host) {
      return; // view not ready yet — ngAfterViewInit renders the first pass
    }

    const rtiOn = this.rtiOn;
    const clOn = this.clOn;

    const tmp = this.doc.createElement('div');
    tmp.innerHTML = PREVIEW_TEMPLATE;

 const reportBody = tmp.querySelector('.tlctl-content');

// 1. Custom Details first
if (reportBody) {
  reportBody.insertAdjacentHTML(
    'beforeend',
    this.buildCustomFieldsPreviewHTML()
  );
}

// 2. Recommendations after Custom Details
if (reportBody && this.recommendationHtml) {
  reportBody.insertAdjacentHTML(
    'beforeend',
    `<div data-block="recommendation">${this.recommendationHtml}</div>`
  );
}
// Remove sections whose individual toggle is OFF
Array.from(tmp.querySelectorAll('[data-section]')).forEach((node) => {
  const controlName = node.getAttribute('data-section');

  if (controlName && !this.form.get(controlName)?.value) {
    node.remove();
  }
});
    
    Array.from(tmp.querySelectorAll('[data-req]')).forEach((node) => {
      const req = node.getAttribute('data-req');
      const show = (req === 'rti' && rtiOn) || (req === 'cl' && clOn);
      if (!show) {
        node.parentNode?.removeChild(node);
      }
    });

    host.innerHTML = tmp.innerHTML;

    const recommendation = host.querySelector(
  '[data-block="recommendation"]'
) as HTMLElement;

if (recommendation) {
  recommendation.contentEditable = 'true';

  recommendation.addEventListener('input', () => {
    this.recommendationHtml = recommendation.innerHTML;
    this.updateInlinePreviewWordCount();
    this.updateJasperOutputs();
  });
}
    this.populateInlinePreview(this.collectTLPayload().fields);
    this.updateInlinePreviewWordCount();
    this.updateJasperOutputs();
  }
public refreshCustomFieldsPreview(): void {
  this.refreshInlinePreview();
}
  /** Fill every .tlctl-field[data-field] — money gets a ₹ prefix, % and text fields stay plain. */
  private populateInlinePreview(fields: TlFieldsPayload): void {
    const host = this.previewContentEl?.nativeElement;
    if (!fields || !host) {
      return;
    }
    const spans = host.querySelectorAll('.tlctl-field[data-field]');
    for (let i = 0; i < spans.length; i++) {
      const span = spans[i] as HTMLElement;
      const key = span.getAttribute('data-field');
      if (!key || !(key in fields)) {
        continue;
      }
      const raw = fields[key];
      let text: string;
      if (PREVIEW_TEXT_FIELDS[key]) {
        text =
          raw != null && raw !== ''
            ? String(raw)
            : key === 'Policy_Type'
              ? this.policyType
              : '';
      } else if (PREVIEW_PERCENT_FIELDS[key]) {
        text = String(Number(raw) || 0);
      } else {
        text = '₹ ' + this.fmt(Number(raw) || 0);
      }
      if (key === 'Dep_Table_WO_Tax') {
        const em = span.querySelector('em');
        if (em) {
          if (em.textContent !== text) {
            em.textContent = text;
          }
          continue;
        }
      }
      if (span.textContent !== text) {
        span.textContent = text;
      }
    }
  }

  private updateInlinePreviewWordCount(): void {
    const host = this.previewContentEl?.nativeElement;
    if (!host) {
      return;
    }
    const text = (host.textContent || '').trim();
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    this.wordCountText = words + ' word' + (words === 1 ? '' : 's');
  }

  /* ═══════════════════════════════════════════════════════════
     JASPER EXPORT
     ═══════════════════════════════════════════════════════════ */

  private escHtml(s: string): string {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /** Inline text with bold / italic / underline / colour → JasperSoft markup (<b> <i> <u> <font>). */
  private extractInline(
    node: Node,
    st: InlineState = { bold: false, italic: false, underline: false, color: null }
  ): string {
    let out = '';
    const kids = node.childNodes;
    for (let i = 0; i < kids.length; i++) {
      const c = kids[i];
      if (c.nodeType === 3) {
        const txt = c.nodeValue;
        if (!txt) {
          continue;
        }
        let wrapped = this.escHtml(txt);
        if (st.color) {
          wrapped = '<font color="' + st.color + '">' + wrapped + '</font>';
        }
        if (st.underline) {
          wrapped = '<u>' + wrapped + '</u>';
        }
        if (st.italic) {
          wrapped = '<i>' + wrapped + '</i>';
        }
        if (st.bold) {
          wrapped = '<b>' + wrapped + '</b>';
        }
        out += wrapped;
      } else if (c.nodeType === 1) {
        const el = c as Element;
        const tag = el.tagName.toLowerCase();
        if (tag === 'br') {
          out += '<br/>';
          continue;
        }
        const ns: InlineState = {
          bold: st.bold,
          italic: st.italic,
          underline: st.underline,
          color: st.color,
        };
        const cls = ' ' + (el.getAttribute('class') || '') + ' ';

        if (tag === 'strong' || tag === 'b') {
          ns.bold = true;
        }
        if (tag === 'em' || tag === 'i') {
          ns.italic = true;
        }
        if (tag === 'u') {
          ns.underline = true;
        }
        if (tag === 'font' && el.getAttribute('color')) {
          ns.color = el.getAttribute('color');
        }

        if (cls.indexOf(' less ') >= 0) {
          ns.bold = true;
          ns.color = '#c94c0a';
        } else if (cls.indexOf(' add ') >= 0) {
          ns.bold = true;
          ns.color = '#04845c';
        } else if (cls.indexOf(' tlctl-field ') >= 0) {
          ns.bold = true;
          ns.color = '#1e3a8a';
        } else if (cls.indexOf(' rc-with ') >= 0) {
          ns.color = '#0b8278';
        } else if (cls.indexOf(' rc-without ') >= 0) {
          ns.color = '#0279b7';
        }

        out += this.extractInline(el, ns);
      }
    }
    return out;
  }

  /** Section heading — one inline line (Jasper html markup has no table support). */
private buildSectionHead(head: Element, blockType: string | null): string {
  const labelSpan = head.querySelector('.tlctl-label');
  const valueSpan = head.querySelector('.tlctl-value');
  const labelHtml = labelSpan
    ? this.extractInline(labelSpan)
    : this.extractInline(head).replace(/^\s*➢\s*/, '').trim();
  const valueHtml = valueSpan ? this.extractInline(valueSpan) : '';
  const color = blockType ? BLOCK_THEME_COLOR[blockType] : undefined;

  const leadHtml = color
    ? '<font color="' + color + '"><b>➢&nbsp;</b></font>'
    : '<b>➢&nbsp;</b>';
  const labelOut = color
    ? '<font color="' + color + '">' + labelHtml + '</font>'
    : labelHtml;

  return (
    leadHtml +
    labelOut +
    (valueHtml ? '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' + valueHtml : '') +
    '<br/>'
  );
}

  /** Calculation table — explicit column widths so long labels wrap instead of pushing values out. */
  private buildCalcTable(tbl: Element): string {
    const out: string[] = [];
    out.push('<table cellpadding="1" cellspacing="0" width="100%" border="0">');
    let counter = 0;
    const rows = tbl.querySelectorAll('tr');
    for (let i = 0; i < rows.length; i++) {
      const tr = rows[i];
      const labelTd = tr.querySelector('td.tlctl-label');
      const valueTd = tr.querySelector('td.tlctl-value');
      if (!labelTd) {
        continue;
      }

      const labelHtml = this.extractInline(labelTd).trim();
      const valueHtml = valueTd ? this.extractInline(valueTd).trim() : '';

      let prefix = '';
      if (tr.classList.contains('num-row')) {
        counter++;
        prefix = '<b>' + counter + '. </b>';
      }

      out.push('<tr>');
      if (!valueHtml) {
        out.push(
          '<td width="100%" colspan="2" align="left" valign="top">' + prefix + labelHtml + '</td>'
        );
      } else {
        out.push('<td width="70%" align="left" valign="top">' + prefix + labelHtml + '</td>');
        out.push('<td width="30%" align="right" valign="top">' + valueHtml + '</td>');
      }
      out.push('</tr>');
    }
    out.push('</table>');
    return out.join('\n');
  }

  /** Lists are exported as tables so bold markers render reliably in JasperSoft. */
  private buildListAsTable(listEl: Element, isOrdered: boolean): string {
    const out: string[] = [];
    out.push('<table cellpadding="1" cellspacing="0" width="100%" border="0">');
    const items = listEl.querySelectorAll('li');
    let idx = 0;
    for (let i = 0; i < items.length; i++) {
      const inner = this.extractInline(items[i]).trim();
      let marker: string;
      if (isOrdered) {
        idx++;
        marker = '<b>' + idx + '.</b>';
      } else {
        marker = '<b>•</b>';
      }
      out.push('<tr>');
      out.push('<td width="' + (isOrdered ? '26' : '22') + '" valign="top">' + marker + '</td>');
      out.push('<td valign="top">' + inner + '</td>');
      out.push('</tr>');
    }
    out.push('</table>');
    return out.join('\n');
  }

  private buildJasperHTML(): string {
  const host = this.previewContentEl?.nativeElement;
  const content = host?.querySelector('.tlctl-content');

  if (!content) {
    return '';
  }

  const out: string[] = [];

  // Title
  const title = content.querySelector('.tlctl-title');

  if (title) {
    out.push(
      '<p align="center">' +
      '<b><u>' +
      this.extractInline(title) +
      '</u></b>' +
      '</p>'
    );
  }

  // Sections
  const blocks = content.querySelectorAll('.tlctl-block');

  for (let b = 0; b < blocks.length; b++) {

    const block = blocks[b];

    // -----------------------------
    // SECTION HEADING
    // -----------------------------
    const head = block.querySelector('.tlctl-section-head');

  if (head) {
  out.push(
    this.buildSectionHead(
      head,
      block.getAttribute('data-block')
    )
  );
}

    // -----------------------------
    // CALCULATION TABLE
    // -----------------------------
    const tables = block.querySelectorAll('table.tlctl-calc');

for (let t = 0; t < tables.length; t++) {
  out.push(
    this.buildCalcTable(tables[t])
  );
}

    // -----------------------------
    // REMARK / RECOMMENDATION
    // -----------------------------
    const notes =
      block.querySelectorAll('.tlctl-note, .tlctl-recommendation');

    for (let n = 0; n < notes.length; n++) {

      out.push(
        '<p align="justify">' +
        this.extractInline(notes[n]) +
        '</p>'
      );
    }

    // -----------------------------
    // ORDERED LIST
    // -----------------------------
    const orderedLists =
      block.querySelectorAll('ol.tlctl-reco-list');

    for (let o = 0; o < orderedLists.length; o++) {

      const items = orderedLists[o].querySelectorAll('li');

      for (let i = 0; i < items.length; i++) {

        out.push(
          '<p align="left">' +
          '<b>' + (i + 1) + '. </b>' +
          this.extractInline(items[i]) +
          '</p>'
        );
      }
    }

    // -----------------------------
    // BULLET LIST
    // -----------------------------
    const bulletLists =
      block.querySelectorAll('ul.tlctl-bullet-list');

    for (let u = 0; u < bulletLists.length; u++) {

      const items = bulletLists[u].querySelectorAll('li');

      for (let i = 0; i < items.length; i++) {

        out.push(
          '<p align="left">' +
          '<b>• </b>' +
          this.extractInline(items[i]) +
          '</p>'
        );
      }
    }
// Simple Jasper-safe spacing
out.push('<br/>');
}
return out.join('\n');
}

  private buildJasperJSON(html?: string): TlJasperJson {
    const base = this.collectTLPayload();
    return {
      generatedAt: new Date().toISOString(),
      toggles: { rti: this.rtiOn, cashLoss: this.clOn },
      fields: base.fields,
      summary: base.summary,
      htmlContent: html ?? this.buildJasperHTML(),
    };
  }

  /** Keeps the hidden export containers (and body[data-jasper-html]) in sync with the preview. */
  private updateJasperOutputs(): void {
    try {
      const htmlStr = this.buildJasperHTML();
      if (this.jasperHtmlEl) {
        this.jasperHtmlEl.nativeElement.value = htmlStr;
      }
      if (this.jasperJsonEl) {
        this.jasperJsonEl.nativeElement.value = JSON.stringify(this.buildJasperJSON(htmlStr));
      }
      if (this.doc.body) {
        this.doc.body.dataset['jasperHtml'] = htmlStr;
      }
    } catch {
      /* silent */
    }
  }
}
