import { Component, OnInit, ChangeDetectorRef, OnChanges, SimpleChanges, Input, Output, EventEmitter } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-assesment-conclusion',
  templateUrl: './assesment-conclusion.component.html',
  styleUrls: ['./assesment-conclusion.component.scss']
})
export class AssesmentConclusionComponent implements OnInit, OnChanges {

  @Input() dateofintimation!: any;
  @Input() insurerName!: string;
  @Input() insurerAbbreviation!: string;
  @Input() deputingOfficeFull!: string;
  @Input() surveyLocationNames!: string;
  @Input() dateOfloss!: any;
  @Output() commercialConclusionSaved = new EventEmitter<boolean>();//abhi

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['dateofintimation'] ||
      changes['insurerName'] ||
      changes['insurerAbbreviation'] ||
      changes['deputingOfficeFull'] ||
      changes['surveyLocationNames'] ||
      changes['dateOfloss']
    ) {
      this.buildSurveyDetailsContent();
    }
  }


  surveyDetailsContent: string = '';

  // --- TEXT DATA VARIABLES (Strings) ---
  // These match the [(content)] binding in your HTML
  observation: string = `
    <ul>
      <li>Acknowledged the damages directly attributable to an unforeseen, fortuitous incident.</li>
      <li><strong>Parts not allowed</strong> are either safe or inconsistent with reported cause of the loss.</li>
      <li>The insured’s narration regarding the cause of the loss appeared genuine and reliable.</li>
      <li>Verified the particulars of the <strong>R.C., D.L.and other docs</strong>, found documents in order.</li>
      <li><strong>Claim Sr. No. [1]:</strong> As provided records, only fresh damage permissible and allowed.</li>
    </ul>`;

  private buildSurveyDetailsContent(): void {
    //     this.surveyDetailsContent = `
    //       <p>
    //         As per the instructions received by us on dated <b>${this.dateofintimation || '________________'}</b> from <b>${this.insurerName ? this.insurerName : '________________'}</b>, <b>${this.deputingOfficeFull ? this.deputingOfficeFull : '________________'}</b>, the undersigned visited the said repairer facility known as <b>${this.surveyLocationNames ? this.surveyLocationNames : '________________'}</b> and carefully inspected/examined the captioned vehicle, reported for the loss which occurred on <b>${this.dateOfloss ? this.dateOfloss : '________________'}</b>.
    //         Discussed all the circumstances, initial photographs were collected from different angles, and the repairer was instructed to open the vehicle for observing possible internal damages, if any.
    //         A part-by-part discussion was held with the repairer against the produced estimation, keeping in view the proximity of the cause and the nature of the loss.
    //         Preliminary observations are outlined as follows:
    //       </p>

    // `;
    this.surveyDetailsContent = `
          <p>
            As per the instructions received by us on dated <b>${this.dateofintimation || '________________'}</b> from <b>${this.insurerAbbreviation ? this.insurerAbbreviation : '________________'}</b>, the undersigned visited the said repairer facility known as <b>${this.surveyLocationNames ? this.surveyLocationNames : '________________'}</b> and carefully inspected/examined the captioned vehicle, reported for the loss which occurred on <b>${this.dateOfloss ? this.dateOfloss : '________________'}</b>.
            Discussed all the circumstances, initial photographs were collected from different angles, and the repairer was instructed to open the vehicle for observing possible internal damages, if any.
            A part-by-part discussion was held with the repairer against the produced estimation, keeping in view the proximity of the cause and the nature of the loss.
            Preliminary observations are outlined as follows:
          </p>
    
    `;

  }

  notesContent: string = `
    <ul>
              <li><b>Vehicle Re-inspected by undersigned & photographs of same attached with report.</b></li>
              <li>If Painting allowed, is as per the guidelines of the insurance and regular market practice.</li>
              <li>Bills of repair/replacement checked & enclosed herewith alongwith receipt.</li>
              <li>The loss faced by insured vehicle was arisen proximately caused by Insured peril.</li>
              <li>None of the exclusions under Insurance found involved.</li>
              <li>Salvage is the property of the insurance co. or depends on the decision of the company.</li>
            </ul>`;

  concludingRemarkContent: string = `
    <p>Thus, based on the foregoing assessment, we recommend that the claim be settled—subject to your final approval and indemnity in strict accordance with the terms and conditions of the policy.</p>`;


  // --- CALCULATION VARIABLES ---
  labourAssessmentData: any = {
    totalPaint25Part: 0,
    totalGstPaint25Part: 0,
    totalEstimated: 0,
    totalEstimateGst: 0,
    totalAllowedLabourT: 0,
    totalLabourGstT: 0,
    totalPaint75Labour: 0,
    totalGstPaint75Labour: 0,
    paintMaterial25Depreciation: 0,
    accidentalLabourDepreciation: 0,
    paintLabour75Depreciation: 0,
    paintMaterial25ActualAllowed: 0,
    accidentalLabourActualAllowed: 0,
    paintLabour75ActualAllowed: 0
  };

  totalAssessmentData: any = {
    totalEstimated: 0,
    totalExTax: 0,
    totalAllowed: 0,
    totalExDep: 0,
    totalExAllowed: 0,
    totalAssessed: 0,
    totalTaxPaid: 0,
    totalMetalParts: 0,
    totalMetalGst: 0,
    policyType: 'Normal'
  };

  assessmentconclusionViewData: any = {};

  // Financial fields
  metalRate: number = 0.0;
  assessmentRate: number = 0.0;
  towingCharges: number = 0.0;
  averageClause: number = 0.0;
  salvageCharges: number = 0.0;
  finaltowingCharges: number = 0.0;
  Voluntary: number = 0.0;
  Compulsory: number = 0.0;

  isLoading: boolean = true;
  apiConstant = API_PATH;

  constructor(
    private http: HttpClient,
    private service: CommonService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    Promise.all([
      this.fetchLabourAssessment(),
      this.fetchTotalAssessment(),
      this.fetchAssessmentPro()
    ]).then(() => {
      this.isLoading = false;
      this.cdr.detectChanges();
    }).catch((err) => {
      console.error('Error fetching data:', err);
      this.isLoading = false;
      this.cdr.detectChanges();
    });
  }

  // --- API FETCH METHODS ---

  private fetchLabourAssessment(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = {
        companyGenId: localStorage.getItem('companyGenId'),
        insurenceGenId: localStorage.getItem('insurenceGenId')
      };
      this.service.getService2(this.apiConstant.CalculationLabourTotalAssessmentPro, request).subscribe({
        next: (response: any) => {
          if (response.data) {
            this.labourAssessmentData = { ...this.labourAssessmentData, ...response.data };
          }
          resolve();
        },
        error: (err) => reject(err)
      });
    });
  }

  private fetchTotalAssessment(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = {
        companyGenId: localStorage.getItem('companyGenId'),
        insurenceGenId: localStorage.getItem('insurenceGenId')
      };
      this.service.getService2(this.apiConstant.FindCalculationTotalAssessmentPro, request).subscribe({
        next: (response: any) => {
          if (response.data) {
            this.totalAssessmentData = { ...this.totalAssessmentData, ...response.data };
          }
          resolve();
        },
        error: (err) => reject(err)
      });
    });
  }

  private fetchAssessmentPro(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = {
        companyGenId: localStorage.getItem('companyGenId'),
        insurenceGenId: localStorage.getItem('insurenceGenId')
      };

      this.service.getService2(this.apiConstant.Assesement_Conclusion_View, request).subscribe({
        next: (response: any) => {
          this.assessmentconclusionViewData = response.data || {};
          //abhi start
           // Reopen / Back ke baad saved Com. Conclusion status
  if (
    response.data &&
    typeof response.data === 'object' &&
    Object.keys(response.data).length > 0
  ) {
    this.commercialConclusionSaved.emit(true);
  }//abhi end
          this.setAssessmentConclusionData(); // Map data to variables
          this.cdr.detectChanges();
          resolve();
        },
        error: (err: any) => {
          console.error('Error fetching assessment conclusion:', err);
          reject(err);
        }
      });
    });
  }

  // --- MAP API DATA TO VARIABLES ---
  private setAssessmentConclusionData(): void {
    const data = this.assessmentconclusionViewData;

    // 1. Map Text/HTML Content
    // Only overwrite default if data exists in API
    if (data.observation) this.observation = data.observation;
    if (data.surveyInspectionDetails) this.surveyDetailsContent = data.surveyInspectionDetails;
    if (data.notes) this.notesContent = data.notes;
    if (data.concludingRemark) this.concludingRemarkContent = data.concludingRemark;

    // 2. Map Financial/Numeric Data
    this.towingCharges = Number(data.towingCharges) || 0;
    this.finaltowingCharges = Number(data.towingChargesFinal) || 0;
    this.salvageCharges = Number(data.salvageCharges) || 0;
    this.averageClause = Number(data.averageClause) || 0;
    this.Compulsory = Number(data.compulsoryExcess) || 0;
    this.Voluntary = Number(data.voluntaryImposedExcess) || 0;

    this.metalRate = data.metalPartPercent != null ? Number(data.metalPartPercent) : 0;
    this.assessmentRate = data.assessmentpercent != null ? Number(data.assessmentpercent) : 0;

    // Update nested objects if necessary (Usually handled by the other API calls, but good for safety)
    if (this.totalAssessmentData) {
      this.totalAssessmentData.totalEstimated = this.totalAssessmentData.totalEstimated || 0;
    }

    this.cdr.detectChanges();
  }

  // --- UTILITY METHODS ---

  onPastePlainText(event: ClipboardEvent): void {
    // This helper strips styling when pasting text
    event.preventDefault();
    const text = event.clipboardData?.getData('text/plain');
    if (text) {
      document.execCommand('insertText', false, text);
    }
  }

  // --- GETTERS FOR TOTALS ---

  get grandTotal(): number {
    return (
      (this.totalAssessmentData?.totalEstimated || 0) +
      (this.totalAssessmentData?.totalGst || 0) +
      ((this.labourAssessmentData?.totalPaintEstimate || 0) + (this.labourAssessmentData?.totalPaintEstimateGst || 0)) * 0.25 +
      ((this.labourAssessmentData?.totalEstimated || 0) + (this.labourAssessmentData?.totalEstimateGst || 0)) +
      ((this.labourAssessmentData?.totalPaintEstimate || 0) + (this.labourAssessmentData?.totalPaintEstimateGst || 0)) * 0.75 +
      (this.towingCharges || 0)
    );
  }

  get subTotal(): number {
    const calculatedSubTotal = (
      (this.totalAssessmentData?.totalAssessed || 0) +
      (this.labourAssessmentData?.paintMaterial25ActualAllowed || 0) +
      (this.labourAssessmentData?.totalGstPaint25Part || 0) +
      (this.labourAssessmentData?.accidentalLabourActualAllowed || 0) +
      (this.labourAssessmentData?.totalLabourGstT || 0) +
      (this.labourAssessmentData?.paintLabour75ActualAllowed || 0) +
      (this.labourAssessmentData?.totalGstPaint75Labour || 0) +
      (this.finaltowingCharges || 0)
    ) - (
        (this.salvageCharges || 0) +
        ((this.totalAssessmentData?.totalTaxPaid || 0) +
          (this.labourAssessmentData?.totalPaint25Part || 0) +
          (this.labourAssessmentData?.totalGstPaint25Part || 0) +
          (this.labourAssessmentData?.totalPaint75Labour || 0) +
          (this.labourAssessmentData?.totalGstPaint75Labour || 0)) / 2
      );
    return calculatedSubTotal;
  }

  get netLossAssessed(): number {
    const netLoss = this.subTotal -
      (this.averageClause || 0) -
      (this.Compulsory || 0) -
      (this.Voluntary || 0);
    return netLoss > 0 ? netLoss : 0;
  }

  // --- SAVE LOGIC ---

  logDataAsJson(): void {
    const formValue = this.getFormValue();
    console.log('--- Saving Assessment Data ---');
    // console.log(JSON.stringify(formValue, null, 2));
    this.saveAssessmentData(formValue);
  }

  public getFormValue(): any {
    // CALCULATIONS
    const totalEstParts = (this.totalAssessmentData?.totalEstimated || 0) + (this.totalAssessmentData?.totalGst || 0);
    const paintMaterial25 = ((this.labourAssessmentData?.totalPaintEstimate || 0) + (this.labourAssessmentData?.totalPaintEstimateGst || 0)) * 25 / 100;
    const accidentalLabour = (this.labourAssessmentData?.totalEstimated || 0) + (this.labourAssessmentData?.totalEstimateGst || 0);
    const paintLabour75 = ((this.labourAssessmentData?.totalPaintEstimate || 0) + (this.labourAssessmentData?.totalPaintEstimateGst || 0)) * 75 / 100;
    const totalEstimate = totalEstParts + paintMaterial25 + accidentalLabour + paintLabour75;

    const paintMaterial25Depreciation = this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalPaint25Part || 0) / 2 : 0;
    const paintMaterial25ActualAllowed = (this.labourAssessmentData?.totalPaint25Part || 0) - paintMaterial25Depreciation;
    const paintMaterial25GST = this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalGstPaint25Part || 0) / 2 : (this.labourAssessmentData?.totalGstPaint25Part || 0);
    const paintMaterial25Assessed = (this.labourAssessmentData?.totalPaint25Part || 0) + paintMaterial25GST;
    const accidentalLabourAssessed = (this.labourAssessmentData?.totalAllowedLabourT || 0) + (this.labourAssessmentData?.totalLabourGstT || 0);
    const paintLabour75Assessed = (this.labourAssessmentData?.totalPaint75Labour || 0) + (this.labourAssessmentData?.totalGstPaint75Labour || 0);

    const grossLossAssesedGrossAllowed = (this.totalAssessmentData?.totalAllowed || 0) +
      (this.labourAssessmentData?.totalPaint25Part || 0) +
      (this.labourAssessmentData?.totalAllowedLabourT || 0) +
      (this.labourAssessmentData?.totalPaint75Labour || 0);

    const grossLossAssesedDepreciation = (this.totalAssessmentData?.totalExDep || 0) + paintMaterial25Depreciation;

    const grossLossAssesedActualAllowed = (this.totalAssessmentData?.totalExAllowed || 0) +
      paintMaterial25ActualAllowed +
      (this.labourAssessmentData?.totalAllowedLabourT || 0) +
      (this.labourAssessmentData?.totalPaint75Labour || 0);

    const grossLossAssesedAppliedGST = (this.totalAssessmentData?.totalExTax || 0) +
      paintMaterial25GST +
      (this.labourAssessmentData?.totalLabourGstT || 0) +
      (this.labourAssessmentData?.totalGstPaint75Labour || 0);

    const grossLossAssesedAssessed = (this.totalAssessmentData?.totalAssessed || 0) +
      paintMaterial25Assessed +
      accidentalLabourAssessed +
      paintLabour75Assessed;

    const imt23Deduction = ((this.totalAssessmentData?.totalTaxPaid || 0) +
      (this.labourAssessmentData?.totalPaint25Part || 0) +
      (this.labourAssessmentData?.totalGstPaint25Part || 0) +
      (this.labourAssessmentData?.totalPaint75Labour || 0) +
      (this.labourAssessmentData?.totalGstPaint75Labour || 0)) / 2;

    // CONSTRUCT PAYLOAD
    return {
      totalEstParts, paintMaterial25, accidentalLabour, paintLabour75, totalEstimate,
      towingCharges: this.towingCharges || 0,
      grandTotal: this.grandTotal,

      // Assessment Summary
      totalEstPartsGrossAllowed: this.totalAssessmentData?.totalAllowed || 0,
      totalEstPartsDepreciation: this.totalAssessmentData?.totalExDep || 0,
      totalEstPartsActualAllowed: this.totalAssessmentData?.totalExAllowed || 0,
      totalEstPartsGST: this.totalAssessmentData?.totalExTax || 0,
      totalEstPartsAssessed: this.totalAssessmentData?.totalAssessed || 0,

      paintMaterial25GrossAllowed: this.labourAssessmentData?.totalPaint25Part || 0,
      paintMaterial25Depreciation, paintMaterial25ActualAllowed, paintMaterial25GST, paintMaterial25Assessed,

      accidentalLabourGrossAllowed: this.labourAssessmentData?.totalAllowedLabourT || 0,
      accidentalLabourDepreciation: 0,
      accidentalLabourActualAllowed: this.labourAssessmentData?.totalAllowedLabourT || 0,
      accidentalLabourGST: this.labourAssessmentData?.totalLabourGstT || 0,
      accidentalLabourAssessed,

      paintLabour75GrossAllowed: this.labourAssessmentData?.totalPaint75Labour || 0,
      paintLabour75Depreciation: 0,
      paintLabour75ActualAllowed: this.labourAssessmentData?.totalPaint75Labour || 0,
      paintLabour75GST: this.labourAssessmentData?.totalGstPaint75Labour || 0,
      paintLabour75Assessed,

      grossLossAssesedGrossAllowed, grossLossAssesedDepreciation, grossLossAssesedActualAllowed,
      grossLossAssesedAppliedGST, grossLossAssesedAssessed,

      towingChargesFinal: this.finaltowingCharges || 0,
      imt23Deduction,
      salvageCharges: this.salvageCharges || 0,
      subTotal: this.subTotal,
      averageClause: this.averageClause || 0,
      compulsoryExcess: this.Compulsory || 0,
      voluntaryImposedExcess: this.Voluntary || 0,
      netLossAssessed: this.netLossAssessed,
      cashlessStatus: this.assessmentconclusionViewData.cashlessStatus || 'Yes',
      metalPartPercent: this.metalRate || 0,
      assessmentpercent: this.assessmentRate || 0,
      halfIMT21I: this.totalAssessmentData?.totalTaxPaid || 0,
      halfIMT21II: (this.labourAssessmentData?.totalPaint25Part || 0) +
        (this.labourAssessmentData?.totalGstPaint25Part || 0) +
        (this.labourAssessmentData?.totalPaint75Labour || 0) +
        (this.labourAssessmentData?.totalGstPaint75Labour || 0),

      // *** TEXT FIELDS (Using the class properties directly) ***
      // Because your HTML uses two-way binding [(content)], these variables
      // automatically contain the latest edits made by the user.
      observation: this.observation,
      surveyInspectionDetails: this.surveyDetailsContent,
      notes: this.notesContent,
      concludingRemark: this.concludingRemarkContent,

      companyGenId: localStorage.getItem('companyGenId'),
      insurenceGenId: localStorage.getItem('insurenceGenId'),
      formFlag: 'commercialConclusion'

    };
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

  private saveAssessmentData(data: any): void {
    this.service.postService(this.apiConstant.Assesment_Conclusion_Save, data).subscribe({
      next: (response: any) => {
        console.log('Save Assessment API Response:', response);
        // alert('Assessment data saved successfully!');
        this.openConfirmationPopup('success', 'Conclusion saved successfully.');
         this.commercialConclusionSaved.emit(true);//abhi
      },
      error: (err: any) => {
        console.error('Error saving assessment data:', err);
        // alert('Failed to save assessment data.');
        this.openConfirmationPopup('error', 'Failed to save Conclusion data.');
      }
    });
  }
}