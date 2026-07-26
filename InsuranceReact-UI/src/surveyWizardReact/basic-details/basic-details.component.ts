import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';

@Component({
    selector: 'app-survey-conclusion',
    templateUrl: './survey-conclusion-logic.html',
    styleUrls: ['./survey-wizard.component.css']
})
export class SurveyConclusionComponent implements OnInit {
    // Component's own data - fetched internally
    surveyType: any;
    signatureUrl: string = '';
    surveyorName: string = '';
    licenseNumber: string = '';
    fullName: string = '';
    signName: string = '';
    lossDetailsForms: any = {};
    metalAllowedValue: number = 0;

    // Route/URL parameters
    insurenceGenId: string = '';
    companyGenId: string = '';
    insuranceClaimId: string = '';
    referenceNo: string = '';
    conclusionForm!: FormGroup;
    finalconclusionForm!: FormGroup;

    // State variables
    panelCalculationSummary: any = {};
    reportDocumnets: any = {};
    netLossValue: string = '0.00';
    netDep: string = '0.00';
    netLossValueWithDep: string = '0.00';
    grossLossAmount: number = 0;
    grossLossDep: number = 0;
    grossLossGst: number = 0;
    labourPaintTotal: number = 0;
    finalTotalEstimate: number = 0;

    // Sanitized HTML
    sanitizedFinalObservationsAndFinding: SafeHtml | undefined;
    sanitizedFinalObservations: SafeHtml | undefined;
    sanitizedFinalNotes: SafeHtml | undefined;
    finalconclusionFormRemark: SafeHtml | undefined;

    // UI state
    showToolbar: boolean = false;
    apiConstant = API_PATH;

    // Additional state for data loading
    isLoading: boolean = true;
    userData: any = null;

    constructor(
        private fb: FormBuilder,
        private service: CommonService,
        private sanitizer: DomSanitizer,
        private route: ActivatedRoute,
        private router: Router
    ) { }

    ngOnInit() {
        // Get route parameters
        this.route.queryParams.subscribe(params => {
            this.insurenceGenId = params['insurenceGenId'] || localStorage.getItem('insurenceGenId') || '';
            this.companyGenId = params['companyGenId'] || localStorage.getItem('companyGenId') || '';
            this.insuranceClaimId = params['insuranceClaimId'] || localStorage.getItem('insuranceClaimId') || '';
            this.referenceNo = params['referenceNo'] || localStorage.getItem('referenceNo') || '';
            this.surveyType = params['surveyType'] || localStorage.getItem('surveyType') || 'final';
        });

        // Initialize forms first
        this.initForms();

        // Fetch all required data
        this.loadUserProfile();
        this.loadSurveyData();
        this.loadLossDetails();
    }

    loadUserProfile() {
        // Fetch user profile from localStorage or service
        const userString = localStorage.getItem('currentUser');
        if (userString) {
            this.userData = JSON.parse(userString);
            this.surveyorName = this.userData?.name || '';
            this.licenseNumber = this.userData?.license || '';
            this.fullName = this.userData?.fullName || '';
            this.signName = this.userData?.company || '';
            this.signatureUrl = this.userData?.signatureUrl || '';
        }
    }

    loadSurveyData() {
        if (!this.insurenceGenId || !this.companyGenId) {
            this.isLoading = false;
            return;
        }

        // Fetch survey data using existing API endpoint
        const requests = `${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;
        this.service.getService(this.apiConstant.View_Survey_Wizard_save_Details, requests).subscribe(
            (res: any) => {
                if (res && res.data) {
                    this.patchData(res.data, this.metalAllowedValue);
                    this.isLoading = false;
                }
            },
            (error) => {
                console.error('Error fetching survey data:', error);
                this.isLoading = false;
            }
        );
    }

    loadLossDetails() {
        if (!this.insurenceGenId || !this.companyGenId) return;

        // Fetch loss details / panel calculation
        this.conclusionData(this.companyGenId, this.insurenceGenId);

        // Fetch panel calculation values for lossDetailsForms
        const requests = `${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;
        this.service.getService(this.apiConstant.Conclusion_Calcultaion_View, requests).subscribe(
            (res: any) => {
                if (res && res.data) {
                    this.lossDetailsForms = res.data;
                    this.metalAllowedValue = res.data.metalAllowed || 0;
                    this.initialNetLossValue(this.lossDetailsForms);
                }
            },
            (error) => {
                console.error('Error fetching loss details:', error);
            }
        );
    }

    initForms() {
        this.conclusionForm = this.fb.group({
            observations: this.fb.array([
                this.fb.control('Any grievous injury to any person or third party: None reported. '),
                this.fb.control('Police report not lodged by insured or third party until survey was conducted. '),
                this.fb.control('Policy, RC, DL, Permit, Fitness, Tax etc. documents provided by insured and collected.'),
                this.fb.control('Details noted from copies/documents shown by the insured or their representative. '),
                this.fb.control('Aggregate numbers beyond reach could not be physically checked.'),
            ]),
            notes: this.fb.array([
                this.fb.control('At the time of survey vehicle was removed from the spot by police authority. '),
                this.fb.control('The Survey was conducted by us in the police station at Jangpura (Delhi). '),
                this.fb.control('Photo of actual spot place also attached for reference.'),
            ]),
            remark: ['Thus, based on the foregoing assessment, we recommend that the claim be settled—subject to your final approval and indemnity in strict accordance with the terms and conditions of the policy.This report is issued without prejudice or bias. We reserve the right to amend or correct any unintentional errors or omissions.'],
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

        this.finalconclusionForm = this.fb.group({
            finalRemark: [`
        Thus, based on the foregoing assessment, we recommend that the claim be settled—subject to your final approval and indemnity in strict accordance with the terms and conditions of the policy.
        This report is issued without prejudice or bias. We reserve the right to amend or correct any unintentional errors or omissions.
      `],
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
        <h1><b><ui>Observation And Findings</ui></b></h1>
        <p>
          <li>We have acknowledged only those losses directly attributable to an <b>unforeseen, fortuitous incident.</b></li>
          <li><b>Parts not allowed</b> are either undamaged (safe) or inconsistent with the reported cause and nature of the loss.</li>
          <li>The insured’s narration regarding the cause of the loss appeared both genuine and reliable.</li>
          <li>We verified the particulars of the <b>R.C., D.L., Policy, and C-Form,</b> and found all documents to be in proper order.</li>
          <li><b>Claim Sr. No. [1]:</b> As per previous records, only fresh losses are permissible and have been allowed.</li>
        </p>
      `],
            officerId: [''],
            finalNotes: [`
        <p>
          <li><b>Vehicle Re-inspected by undersigned & photographs of same attached with report.</b></li>
          <li>If Painting allowed, is as per the guidelines of the insurance and regular market practice.</li>
          <li>Bills of repair/replacement checked & enclosed herewith alongwith receipt.</li>
          <li>The loss faced by insured vehicle was arisen proximately caused by Insured peril.</li>
          <li>None of the exclusions under Insurance found involved.</li>
          <li>Salvage is the property of the insurance co. or depends on the decision of the company.</li>
        </p>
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

        this.updateSanitizedValues();
    }

    updateSanitizedValues() {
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

    // Helper methods for Array controls
    addObservation() { this.observations.push(this.fb.control('')); }
    removeObservation(index: number) { if (this.observations.length > 1) this.observations.removeAt(index); }

    addNote() { this.notes.push(this.fb.control('')); }
    removeNote(index: number) { if (this.notes.length > 1) this.notes.removeAt(index); }

    addEnclosure() { this.enclosures.push(this.fb.control('')); }
    removeEnclosure(index: number) { if (this.enclosures.length > 1) this.enclosures.removeAt(index); }

    addfinalEnclosure() { this.finalenclosures.push(this.fb.control('')); }
    removefinalEnclosure(index: number) { if (this.finalenclosures.length > 1) this.finalenclosures.removeAt(index); }

    conclusionData(companyGenId: any, insurenceGenId: any) {
        const requests = `${companyGenId}&insurenceGenId=${insurenceGenId}`;
        this.service.getService(this.apiConstant.Conclusion_Calcultaion_View, requests).subscribe(
            (res: any) => {
                this.panelCalculationSummary = res.data;
                this.calculateEstimates();
                console.log('panelCalculationSummary:', this.panelCalculationSummary);
            },
            (error) => {
                console.error('Error fetching claim details:', error);
            }
        );
    }

    calculateEstimates(): void {
        const s = this.panelCalculationSummary;
        if (!s) return;

        const totalParts = +s.totalParts || 0;
        const paint25 = +s.paintEstimation25Percent || 0;
        const labour75 = +s.paintingLabour75percent || 0;
        const accidental = +s.accidentalLabourTotal || 0;
        const towing = +s.towingAmount || 0;
        const other = +s.otherEstimates || 0;

        this.labourPaintTotal = totalParts + paint25 + labour75 + accidental;
        this.finalTotalEstimate = other + towing;
    }

    initialNetLossValue(lossDetailsForms: any): void {
        const lossDetails = lossDetailsForms || {};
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

    calculateNetLoss(event: any, valueType: String, lossDetailsForms: any): void {
        const lossDetails = lossDetailsForms || {};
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

    patchDefaultFormValues(data: any) {
        const {
            insurerFinalconclusion,
            intimationDate,
            lossdate,
            deputingOfficeName,
            deputingOfficeAddresss,
            surveyLocationNames
        } = data;

        const insurerName = insurerFinalconclusion || 'Unknown Insurer';
        // console.log('insurerFinalconclusion', insurerFinalconclusion);
        const rawDate = intimationDate ? new Date(intimationDate) : null;
        const dateofintimation = rawDate
            ? `${String(rawDate.getDate()).padStart(2, '0')}/${String(rawDate.getMonth() + 1).padStart(2, '0')}/${rawDate.getFullYear()}`
            : 'NA';

        const rawLossDate = lossdate ? new Date(lossdate) : null;
        const dateOfloss = rawLossDate
            ? `${String(rawLossDate.getDate()).padStart(2, '0')}/${String(rawLossDate.getMonth() + 1).padStart(2, '0')}/${rawLossDate.getFullYear()}`
            : 'NA';
        const finalDeputingOfficeName = deputingOfficeName || 'Unknown Office';
        const finalDeputingOfficeAddresss = deputingOfficeAddresss || 'Unknown Address';
        const finalSurveyLocationNames = surveyLocationNames || 'Unknown Location';
        const deputingOfficeFull = `${finalDeputingOfficeName}, ${finalDeputingOfficeAddresss}`;

        // Check if we need to patch (if value is empty/default). Logic from component was:
        // const currentValue = this.finalconclusionForm.get('finalObservationsandFinding')?.value?.trim();
        // if (!currentValue ) { ... }
        // The component had this commented out, but then patched anyway.

        this.finalconclusionForm.patchValue({
            finalObservationsandFinding: `
      <p>
        As per the instructions received by us on dated <b>${dateofintimation}</b> from <b>${insurerName}</b>, <b>${deputingOfficeFull}</b>, the undersigned visited the said repairer facility known as <b>${finalSurveyLocationNames}</b> and carefully inspected/examined the captioned vehicle, reported for the loss which occurred on <b>${dateOfloss}</b>.
        Discussed all the circumstances, initial photographs were collected from different angles, and the repairer was instructed to open the vehicle for observing possible internal damages, if any.
        A part-by-part discussion was held with the repairer against the produced estimation, keeping in view the proximity of the cause and the nature of the loss.
        Preliminary observations are outlined as follows:
      </p>
    `
        });

        this.updateSanitizedValues();
    }

    initializeDefaults() {
        if (this.observations.length === 0) this.observations.push(this.fb.control(''));
        if (this.notes.length === 0) this.notes.push(this.fb.control(''));
        if (this.enclosures.length === 0) this.enclosures.push(this.fb.control(''));
        if (this.finalenclosures.length === 0) this.finalenclosures.push(this.fb.control(''));
    }

    patchData(data: any, metalAllowedValue: number = 0) {
        // Conclusion Form
        if (data.conclusionForm) {
            while (this.observations.length) this.observations.removeAt(0);
            while (this.notes.length) this.notes.removeAt(0);
            while (this.enclosures.length) this.enclosures.removeAt(0);

            (data.conclusionForm.observations || ['']).forEach((obs: string) => {
                this.observations.push(this.fb.control(obs || ''));
            });
            (data.conclusionForm.notes || ['']).forEach((note: string) => {
                this.notes.push(this.fb.control(note || ''));
            });
            (data.conclusionForm.enclosures || ['']).forEach((enc: string) => {
                this.enclosures.push(this.fb.control(enc || ''));
            });

            this.conclusionForm.patchValue({
                remark: data.conclusionForm.remark || '',
                officerName: data.conclusionForm.officerName || data.userSurveyorBasicDetails?.officer || '',
                officerId: data.conclusionForm.officerId || data.userSurveyorBasicDetails?.officerRegId || ''
            });
        } else {
            this.initializeDefaults();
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

            this.updateSanitizedValues();
        } else {
            // Initialize with default values if finalconclusionForm is absent
            while (this.finalenclosures.length) this.finalenclosures.removeAt(0);
            ['Claim form', 'Estimate', 'Copy of RC', 'Copy of DL', 'Copy of policy', 'Repair bill', 'Satisfactory Voucher', 'Photographs 8 Nos'].forEach(enc => {
                this.finalenclosures.push(this.fb.control(enc));
            });

            const calculatedSalvage = (metalAllowedValue * 5) / 100;

            this.finalconclusionForm.patchValue({
                finalRemark: this.finalconclusionForm.get('finalRemark')?.value,
                officerName: '',
                finalObservationsandFinding: this.finalconclusionForm.get('finalObservationsandFinding')?.value,
                finalObservations: this.finalconclusionForm.get('finalObservations')?.value,
                officerId: '',
                finalNotes: this.finalconclusionForm.get('finalNotes')?.value,
                lessMetalParts: '5%',
                lessassessment: '5%',
                salvageCharges: calculatedSalvage,
                averageClause: '0',
                compulsoryClause: '0',
                otherDeductibles: '0',
                cashless: '',
                grossLossAmount: '',
                grossLossDep: '',
                grossLossGst: '',
                labourPaintTotal: '',
                finalTotalEstimate: '',
                netLossValue: this.netLossValue || '',
            });
            this.updateSanitizedValues();
        }
    }

    // UI Methods for Rich Text Editing
    format(command: string, value?: string) {
        document.execCommand(command, false, value);
    }

    toggleToolbars() {
        this.showToolbar = !this.showToolbar;
    }

    onContentInputs(event: Event) {
        const content = (event.target as HTMLElement).innerHTML;
        this.conclusionForm.get('remark')?.setValue(content);
    }

    onContentInput(event: Event) {
        const content = (event.target as HTMLElement).innerHTML;
        this.finalconclusionForm.get('finalRemark')?.setValue(content);
        this.finalconclusionFormRemark = this.sanitizer.bypassSecurityTrustHtml(content);
    }

    onContentInputFinalObservationsandFinding(event: Event) {
        const content = (event.target as HTMLElement).innerHTML;
        this.finalconclusionForm.get('finalObservationsandFinding')?.setValue(content);
        this.sanitizedFinalObservationsAndFinding = this.sanitizer.bypassSecurityTrustHtml(content);
    }

    onContentInputFinalObservations(event: Event) {
        const content = (event.target as HTMLElement).innerHTML;
        this.finalconclusionForm.get('finalObservations')?.setValue(content);
        this.sanitizedFinalObservations = this.sanitizer.bypassSecurityTrustHtml(content);
    }

    onContentInputFinalNotes(event: Event) {
        const content = (event.target as HTMLElement).innerHTML;
        this.finalconclusionForm.get('finalNotes')?.setValue(content);
        this.sanitizedFinalNotes = this.sanitizer.bypassSecurityTrustHtml(content);
    }

    onPastePlainText(event: ClipboardEvent) {
        event.preventDefault();
        const text = event.clipboardData?.getData('text/plain');
        if (text) {
            document.execCommand('insertText', false, text);
        }
    }

    preventNonNumeric(event: KeyboardEvent): void {
        const allowedKeys = ['Backspace', 'Tab', 'Enter', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
        if (allowedKeys.includes(event.key)) {
            return;
        }
        if (!/^\d$/.test(event.key) && event.key !== '.') {
            event.preventDefault();
        }
    }

    // Calculation Helper Methods
    getLabourPaintTotal(): number {
        return this.labourPaintTotal;
    }

    getFinalTotalEstimate(): number {
        return this.finalTotalEstimate;
    }

    // Navigation Methods - Now using Router directly
    onBack() {
        // Navigate to previous step or dashboard
        this.router.navigate(['/survey-wizard'], {
            queryParams: {
                insurenceGenId: this.insurenceGenId,
                companyGenId: this.companyGenId,
                step: 'lossDetails' // or previous step
            }
        });
    }

    onNext() {
        // Navigate to next step
        this.router.navigate(['/survey-wizard'], {
            queryParams: {
                insurenceGenId: this.insurenceGenId,
                companyGenId: this.companyGenId,
                step: 'documents' // or next step
            }
        });
    }

    onSave(type: string) {
        // Prepare form data for saving
        const conclusionData = {
            ...this.conclusionForm.value,
            observations: this.observations.value,
            notes: this.notes.value,
            enclosures: this.enclosures.value
        };

        const finalConclusionData = {
            ...this.finalconclusionForm.value,
            finalenclosures: this.finalenclosures.value.join(', ')
        };

        const payload = {
            insurenceGenId: this.insurenceGenId,
            companyGenId: this.companyGenId,
            insuranceClaimId: this.insuranceClaimId,
            conclusionForm: conclusionData,
            finalconclusionForm: finalConclusionData,
            type: type
        };

        // Save via API
        this.service.postService(this.apiConstant.Survey_Wizard_save_Details, payload).subscribe(
            (res: any) => {
                if (res.httpStatus === 'OK') {
                    console.log('Conclusion saved successfully');

                    if (type === 'final') {
                        // Navigate to dashboard or summary page
                        this.router.navigate(['/dashboard']);
                    } else {
                        // Navigate to next step
                        this.onNext();
                    }
                } else {
                    console.error('Failed to save conclusion');
                }
            },
            (error) => {
                console.error('Error saving conclusion:', error);
            }
        );
    }
}
}