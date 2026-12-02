import { Component, OnInit, ChangeDetectorRef, Input, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-assessment-sm',
  templateUrl: './assessment-sm.component.html',
  styleUrls: ['./assessment-sm.component.scss']
})
export class AssessmentSmComponent implements OnInit, OnChanges {

  @Input() companyGenId: any;
  @Input() insurenceGenId: any;
  @Input() vehicleType: any;
  @Input() metalData: any;
  @Input() labourData: any;
  @Input() lossAssessmentSaved: boolean = false;
  @Output() assessmentSMSaved = new EventEmitter<boolean>();//abhi
  // kishore change  
  @Input() paintBifurcationEnabled: boolean = false;
  @Input() idv: any;
  @Input() partsLabourRefresh: number = 0;//abhi

  // FIX 1: Rename Inputs so they don't auto-overwrite local variables
  @Input('partsList') inputPartsList: any[] = [];
  @Input('labourList') inputLabourList: any[] = [];

  showTotalLossCalculator: boolean = false;
  // Local variables used in View/Logic
  partsList: any[] = [];
  labourList: any[] = [];

  // Boolean flags
  accidentalLabour: boolean = false;
  paintLabour: boolean = false;
  isApiDataLoaded: boolean = false;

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
    paintLabour75ActualAllowed: 0,
    totalPaintEstimate: 0,
    totalPaintEstimateGst: 0
  }; isIMT23: boolean = false;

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
    totalMetalDep: 0,
    policyType: 'Normal'
  };

  assessmentconclusionViewData: any = {};

  metalRate: number = 0.0;
  assessmentRate: number = 0.0;
  towingCharges: number = 0.0;
  averageClause: number = 0.0;
  salvageCharges: number = 0.00;
  finaltowingCharges: number = 0.0;
  Voluntary: number = 0.0;
  Compulsory: number = 0.0;

  imt23Deduction: number = 0.0;
  halfImtPartsTotal: number = 0.0;
  halfPaintTotal: number = 0.0;

  surveyDetailsContent: string = '';
  observation: string = '';
  notesContent: string = '';
  concludingRemarkContent: string = '';

  isLoading: boolean = true;
  apiConstant = API_PATH;
  isMatalPartsNeeded: boolean = true;
  isAssessmentNeeded: boolean = true;

  constructor(
    private http: HttpClient,
    private service: CommonService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    if (this.companyGenId && this.insurenceGenId) {
      console.log('[Child] Init: Starting API Fetch...');
      this.fetchPartsFromApi();
      this.fetchLabourFromApi();
    }

    if (this.vehicleType === 'Commercial' && this.companyGenId && this.insurenceGenId) {
      this.loadApiData();
    } else if (this.vehicleType && this.vehicleType !== 'Commercial') {
      this.isLoading = false;
    }
  }



  // FIX 2: Updated ngOnChanges logic
  ngOnChanges(changes: SimpleChanges) {
    // 1. Force Reload on Save
    if (changes['lossAssessmentSaved'] && this.lossAssessmentSaved === true) {
      console.log('♻️ Parent Saved - Force Reload');
      this.isApiDataLoaded = false;
      // this.fetchPartsFromApi();
      this.fetchLabourFromApi();
      return;
    }
    // Refresh Assessment-SM when Parts & Labour is saved
if (
  changes['partsLabourRefresh'] &&
  changes['partsLabourRefresh'].currentValue > 0
) {
  console.log('Parts & Labour saved - Refreshing Assessment-SM');

  this.isApiDataLoaded = false;
  this.isLoading = true;

  this.fetchPartsFromApi();
  this.fetchLabourFromApi();
  this.loadApiData();

  return;
}

    // 2. Commercial Vehicle: Handle ID Changes
    if (this.vehicleType === 'Commercial') {
      const coIdChanged = changes['companyGenId'] &&
        changes['companyGenId'].currentValue !== changes['companyGenId'].previousValue &&
        !!changes['companyGenId'].currentValue;

      const insIdChanged = changes['insurenceGenId'] &&
        changes['insurenceGenId'].currentValue !== changes['insurenceGenId'].previousValue &&
        !!changes['insurenceGenId'].currentValue;

      if (coIdChanged || insIdChanged) {
        console.log('🔄 IDs Changed - Reloading Data');
        this.isApiDataLoaded = false;
        this.isLoading = true;
        this.loadApiData();
        // this.fetchPartsFromApi();
        this.fetchLabourFromApi();
      }
    }

    // 3. Handle Inputs (PREVENT OVERWRITE FIX)
    // ---------------------------------------------------------
    // If API data is already loaded, we IGNORE the parent's input list
    // to prevent the "Flicker/Blank" issue.

    // -- PARTS --
    if (changes['inputPartsList']) {
      // If API is loaded, DO NOT let the parent overwrite partsList
      if (this.isApiDataLoaded) {
        console.log('🛡️ API Data loaded. Ignoring Parent inputPartsList update.');
      } else {
        // Only accept parent data if we haven't fetched API data yet
        this.partsList = this.inputPartsList || [];
      }
    }

    // -- LABOUR --
    if (changes['inputLabourList']) {
      if (this.isApiDataLoaded) {
        console.log('🛡️ API Data loaded. Ignoring Parent inputLabourList update.');
      } else {
        this.labourList = this.inputLabourList || [];
      }
    }

    // 4. Recalculate Logic
    // We check if we have data to calculate
    const hasData = this.partsList.length > 0 || this.labourList.length > 0;

    // Check if any relevant input changed
    //const inputsChanged = changes['inputPartsList'] || changes['inputLabourList'] || changes['vehicleType'];
    // kishore change  
    const inputsChanged =changes['inputPartsList'] ||changes['inputLabourList'] ||changes['vehicleType'] ||changes['paintBifurcationEnabled'];

    // Only recalculate if inputs changed AND we aren't currently loading API data
    // (Because the API call will trigger its own calculation when done)
    if (changes['paintBifurcationEnabled'] && this.isApiDataLoaded) {
      if (this.paintBifurcationEnabled) {
      this.labourAssessmentData.totalPaint75Labour =
       Number(this.labourAssessmentData.totalAllowed) || 0;

      this.labourAssessmentData.totalGstPaint75Labour =
        Number(this.labourAssessmentData.totalAllowedPaintGst) || 0;

      this.labourAssessmentData.totalPaint25Part = 0;
      this.labourAssessmentData.totalGstPaint25Part = 0;
      } else {
         this.labourAssessmentData.totalPaint75Labour =
        (Number(this.labourAssessmentData.totalPaintEstimate) || 0) * 0.75;

        this.labourAssessmentData.totalGstPaint75Labour =
        (Number(this.labourAssessmentData.totalPaintEstimateGst) || 0) * 0.75;
      }

      this.calculateAllIMTDeductions();
      this.cdr.detectChanges();
      }
      // kishore change  end
    if (inputsChanged && hasData && !this.isApiDataLoaded) {
      this.calculateAllIMTDeductions();
      this.updateSalvageCharges();
    }
  }

  fetchLabourFromApi() {
    const url = `${this.apiConstant.Asesment_Pro_Labour_View}?companyGenId=${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;

    this.service.getService(url, '').subscribe({
      next: (res: any) => {
        // A. Capture Flags
        if (res.data) {
          if (typeof res.data.accidentLabour === 'boolean') {
            this.accidentalLabour = res.data.accidentLabour;
          }
          if (typeof res.data.paintLabour === 'boolean') {
            this.paintLabour = res.data.paintLabour;
          }

          // B. Map Labour List
          if (Array.isArray(res.data.labour)) {
            this.labourList = res.data.labour.map((apiRow: any) => ({
              ...apiRow,
              estimated: parseFloat(apiRow.estimated) || 0,
              replace: parseFloat(apiRow.replace) || 0,
              repair: parseFloat(apiRow.repair) || 0,
              paintEstimate: parseFloat(apiRow.paintEstimate) || 0,
              allowed: parseFloat(apiRow.allowed) || 0,
              labGst: parseFloat(apiRow.labGst) || 18,
              estimateGst: parseFloat(apiRow.estimateGst) || 0,
              paintEstimateGst: parseFloat(apiRow.paintEstimateGst) || 0,
              remarks: apiRow.remarks || ''
            }));


            // FIX 3: Lock Data
            this.isApiDataLoaded = true;

            // C. Calculate Totals
            // this.calculateLabourTotalsFromList();

            if (res.data.totals) {
              this.labourAssessmentData = {
                ...this.labourAssessmentData,
                totalEstimated: res.data.totals.totalEstimated,
                totalEstimateGst: res.data.totals.totalEstimateGst,
                totalAllowedLabourT: res.data.totals.totalAllowedLabourT,
                totalLabourGstT: res.data.totals.totalLabourGstT,
                totalPaintEstimate: res.data.totals.totalPaintEstimate,
                totalAllowed: res.data.totals.totalAllowed,
                // kishore change  
                totalAllowedPaintGst: res.data.totals.totalAllowedPaintGst,
                totalPaintEstimateGst: res.data.totals.totalPaintEstimateGst,
                // kishore change  
                totalPaint75Labour: res.data.totals.totalPaint75Labour,
                totalGstPaint75Labour: res.data.totals.totalGstPaint75Labour,
                totalPaint25Part: res.data.totals.totalPaint25Part,
                totalGstPaint25Part: res.data.totals.totalGstPaint25Part,
                paintLabour75ActualAllowed: res.data.totals.paintLabour75ActualAllowed,
                paintMaterial25ActualAllowed: res.data.totals.paintMaterial25ActualAllowed,
                accidentalLabourActualAllowed: res.data.totals.accidentalLabourActualAllowed,
                paintMaterial25Depreciation: this.totalAssessmentData?.policyType === 'Normal' ? (res.data.totals.totalPaint25Part * 0.5) : 0
              };
              // kishore change  start
              if (this.paintBifurcationEnabled) {
                this.labourAssessmentData.totalPaint75Labour =
                Number(res.data.totals.totalAllowed) || 0;
                this.labourAssessmentData.totalGstPaint75Labour =
                 Number(res.data.totals.totalAllowedPaintGst) || 0;
                this.labourAssessmentData.totalPaint25Part = 0;
                this.labourAssessmentData.totalGstPaint25Part = 0;
              }
              // kishore change  end


              if (this.totalAssessmentData?.policyType === 'Normal') {
                this.labourAssessmentData.paintMaterial25ActualAllowed = this.labourAssessmentData.totalPaint25Part - this.labourAssessmentData.paintMaterial25Depreciation;
              }

              console.log('[Child] Calculated Labour Totals:', this.labourAssessmentData);
              this.calculateAllIMTDeductions();
            }

          }
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('[Child] Labour API Fetch Failed:', err);
      }
    });
  }

  // calculateLabourTotalsFromList() {
  //   let totalEstimated = 0;
  //   let totalEstimateGst = 0;
  //   let totalAllowedLabourT = 0; 
  //   let totalLabourGstT = 0;

  //   let totalPaintEstimate = 0;
  //   let totalPaintEstimateGst = 0;

  //   let totalPaint75Labour = 0;
  //   let totalGstPaint75Labour = 0;

  //   let totalPaint25Part = 0;
  //   let totalGstPaint25Part = 0;

  //   this.labourList.forEach(row => {
  //       const est = row.estimated || 0;
  //       const replace = row.replace || 0;
  //       const repair = row.repair || 0;
  //       const paintEst = row.paintEstimate || 0;
  //       const allowed = row.allowed || 0;

  //       const defaultRate = 0.18;
  //       const effectiveRate = (row.labGst && row.labGst > 0) 
  //           ? (row.labGst / 100) 
  //           : defaultRate;

  //       totalEstimated += est;
  //       if (!this.accidentalLabour) {
  //           totalEstimateGst += (est * defaultRate); 
  //       }

  //       totalAllowedLabourT += (replace + repair);
  //       totalLabourGstT += ((replace + repair) * effectiveRate);

  //       totalPaintEstimate += paintEst;
  //       if (!this.paintLabour) {
  //          totalPaintEstimateGst += (paintEst * effectiveRate);
  //       }

  //       // if (paintEst > 0 || row.remarks === 'Paint') {
  //            const p75 = allowed * 0.75;
  //            const p25 = allowed * 0.25;

  //            totalPaint75Labour += p75;
  //            totalGstPaint75Labour += (p75 * effectiveRate);

  //            totalPaint25Part += p25;
  //            totalGstPaint25Part += (p25 * effectiveRate);
  //       // }
  //   });

  //   this.labourAssessmentData = {
  //       ...this.labourAssessmentData,
  //       totalEstimated: totalEstimated,
  //       totalEstimateGst: totalEstimateGst,
  //       totalAllowedLabourT: totalAllowedLabourT,
  //       totalLabourGstT: totalLabourGstT,
  //       totalPaintEstimate: totalPaintEstimate,
  //       totalPaintEstimateGst: totalPaintEstimateGst,
  //       totalPaint75Labour: totalPaint75Labour,
  //       totalGstPaint75Labour: totalGstPaint75Labour,
  //       totalPaint25Part: totalPaint25Part,
  //       totalGstPaint25Part: totalGstPaint25Part,
  //       paintLabour75ActualAllowed: totalPaint75Labour,
  //       paintMaterial25ActualAllowed: totalPaint25Part,
  //       accidentalLabourActualAllowed: totalAllowedLabourT,
  //       paintMaterial25Depreciation: this.totalAssessmentData?.policyType === 'Normal' ? (totalPaint25Part * 0.5) : 0
  //   };

  //   if(this.totalAssessmentData?.policyType === 'Normal') {
  //      this.labourAssessmentData.paintMaterial25ActualAllowed = totalPaint25Part - this.labourAssessmentData.paintMaterial25Depreciation;
  //   }

  //   console.log('[Child] Calculated Labour Totals:', this.labourAssessmentData);
  //   this.calculateAllIMTDeductions(); 
  // }

  fetchPartsFromApi() {
    this.isLoading = true;
    const url = `${this.apiConstant.Asesment_Pro_Parts_View}?companyGenId=${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;

    this.service.getService(url, '').subscribe({
      next: (res: any) => {
        // DEBUG: See exactly what the API sent
        console.log('🔥 API RAW RESPONSE:', res);

        // 1. Determine where the array is (Handle 'parts' vs direct array)
        let rawPartsArray = [];
        if (res.data && Array.isArray(res.data.parts)) {
          rawPartsArray = res.data.parts;
        } else if (res.data && Array.isArray(res.data)) {
          rawPartsArray = res.data;
        }

        if (res.httpStatus === 'OK' && rawPartsArray.length > 0) {
          console.log('✅ Found Parts Array. Length:', rawPartsArray.length);

          // DEBUG: Print keys of the first item to check naming (e.g. partsName vs partName)
          console.log('🔍 First Item Keys:', Object.keys(rawPartsArray[0]));

          this.partsList = rawPartsArray.map((row: any) => ({
            ...row,
            // SAFETY CHECK: Try multiple common names
            assemblyName: row.partsName || row.partName || row.description || '',
            partType: row.type || row.partType || '',
            depreciation: row.dep || row.depreciation || 0,

            // Numbers
            depreciated: parseFloat(row.exDep) || 0,
            assessed: parseFloat(row.assessed) || 0,
            allowed: parseFloat(row.allowed) || 0,
            imt: row.imt,
            gstRate: row.gstRate,
            depAmount: row.depAmount
          }));

          // console.log('🚀 Mapped PartsList:', this.partsList);

          this.isApiDataLoaded = true;
          this.calculateAllIMTDeductions();
          this.updateSalvageCharges();
        } else {
          console.warn('⚠️ No parts data found in response structure or array is empty.');
          this.partsList = [];
        }

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Parts API Error:', err);
        this.isLoading = false;
        this.partsList = []; // Ensure grid clears on error
        this.cdr.detectChanges();
      }
    });
  }
  loadApiData() {
    Promise.all([
      // fetchLabourAssessment Removed to prevent overwrite
      this.fetchTotalAssessment(),
      this.fetchAssessmentPro()
    ]).then(() => {
      this.isLoading = false;
      this.cdr.detectChanges();
      this.calculateAllIMTDeductions();
      this.updateSalvageCharges();
    }).catch((err) => {
      this.isLoading = false;
      this.cdr.detectChanges();
    });
  }
  // kishore change  

  private getPaintAllowed100(): number {
  return this.labourList
    .filter(row => Number(row.paintEstimate) > 0)
    .reduce((total, row) => total + (Number(row.allowed) || 0), 0);
}

private getPaintAllowed100Gst(): number {
  return this.labourList
    .filter(row => Number(row.paintEstimate) > 0)
    .reduce((total, row) => {
      const allowed = Number(row.allowed) || 0;
      const gstRate = Number(row.labGst) || 18;
      return total + (allowed * gstRate / 100);
    }, 0);
}
// kishore change  
  calculateAllIMTDeductions(): void {
    console.log('--- Calculating IMT Deductions ---');

    // 1. Reset Totals
    let totalPartsAssessedForIMT = 0;

    // 2. Iterate through Parts List
    if (this.partsList && this.partsList.length > 0) {
      this.partsList.forEach((part) => {
        // Normalize IMT value (Handle "Yes", "yes", "YES", or boolean true)
        const imtValue = String(part.imt || '').trim().toUpperCase();
        const isImtSelected = imtValue === 'YES' || part.imt === true;

        if (isImtSelected) {
          const assessedVal = Number(part.assessed) || 0;
          totalPartsAssessedForIMT += assessedVal;
          console.log(`IMT Part Found: ${part.assemblyName}, Assessed: ${assessedVal}`);
        }
      });
    }


    // 3. Set the Half Value for Parts (Result / 2)
    this.halfImtPartsTotal = totalPartsAssessedForIMT / 2;
    console.log(`Total IMT Assessed: ${totalPartsAssessedForIMT}, Half Total: ${this.halfImtPartsTotal}`);

    // 4. Calculate Paint Logic (Existing logic preserved)
    // const paintMat = Number(this.labourAssessmentData?.totalPaint25Part) || 0;
    // const paintMatGSTFull = Number(this.labourAssessmentData?.totalGstPaint25Part) || 0;

    // // Check Policy Type for Paint Material GST logic
    // const paintMatGST = (this.totalAssessmentData?.policyType === 'Normal') 
    //                     ? (paintMatGSTFull / 2) 
    //                     : paintMatGSTFull;

    const paintMat25 = Number((((this.labourAssessmentData?.totalPaint25Part || 0) - (this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalPaint25Part || 0) / 2 : 0) + (this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalGstPaint25Part || 0) / 2 : (this.labourAssessmentData?.totalGstPaint25Part || 0)))
      + (this.labourAssessmentData?.totalPaint75Labour + this.labourAssessmentData?.totalGstPaint75Labour)) / 2 || 0);

    const paintLab = Number(this.labourAssessmentData?.totalPaint75Labour) || 0;
    const paintLabGST = Number(this.labourAssessmentData?.totalGstPaint75Labour) || 0;

    // const totalPaintAssessed = (paintMat + paintMatGST) + (paintLab + paintLabGST);
    // this.halfPaintTotal = totalPaintAssessed / 2;
    this.halfPaintTotal = Number(paintMat25.toFixed(2));

    if (this.isIMT23) {
      this.imt23Deduction = this.halfImtPartsTotal + this.halfPaintTotal;
      console.log(`Final IMT23 Deduction: ${this.imt23Deduction}`);
    } else {
      this.imt23Deduction = 0;
    }

    this.cdr.detectChanges();
  }
  mapPrivateCarData() {
    const mData = this.metalData || {};
    const lData = this.labourData || {};

    this.totalAssessmentData = {
      totalEstimated: Number(mData.subtotal) || 0,
      totalGst: Number(mData.gstPortion) || 0,
      totalAllowed: (Number(mData.metalAllowed) || 0) + (Number(mData.plasticAllowed) || 0) + (Number(mData.glassAllowed) || 0) + (Number(mData.iiHandAllowed) || 0) + (Number(mData.othersAllowed) || 0),
      totalExTax: (Number(mData.metalGST) || 0) + (Number(mData.plasticGST) || 0) + (Number(mData.glassGST) || 0) + (Number(mData.iiHandGST) || 0) + (Number(mData.othersGST) || 0),
      totalExDep: (Number(mData.metalDep) || 0) + (Number(mData.plasticDep) || 0) + (Number(mData.glassDep) || 0) + (Number(mData.iiHandDep) || 0) + (Number(mData.othersDep) || 0),
      totalExAllowed: 0,
      totalAssessed: 0,
      totalMetalParts: Number(mData.metalAllowed) || 0,
      totalMetalDep: Number(mData.metalDep) || 0,
      totalMetalGst: Number(mData.metalGST) || 0,
      policyType: 'Normal'
    };

    this.totalAssessmentData.totalExAllowed = this.totalAssessmentData.totalAllowed - this.totalAssessmentData.totalExDep;
    this.totalAssessmentData.totalAssessed = this.totalAssessmentData.totalExAllowed + this.totalAssessmentData.totalExTax;

    this.towingCharges = Number(lData.towingEstimate) || 0;
    this.finaltowingCharges = Number(lData.towingAmount) || 0;

    this.updateSalvageCharges();
    this.calculateAllIMTDeductions();
    this.cdr.detectChanges();
  }

  // FIX 4: Add Missing updateAverageClause
  updateAverageClause(): void {
    // this.averageClause = (this.subTotal * (this.assessmentRate || 0)) / 100;
    this.averageClause = Number(
      ((this.subTotal * (this.assessmentRate || 0)) / 100).toFixed(2)
    );

    this.cdr.detectChanges();
  }

  // ... (Rest of fetchTotalAssessment, fetchAssessmentPro, setAssessmentConclusionData, updateSalvageCharges, getters, saveAssessment remain same)

  private fetchTotalAssessment(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = { companyGenId: this.companyGenId || localStorage.getItem('companyGenId'), insurenceGenId: this.insurenceGenId || localStorage.getItem('insurenceGenId') };
      this.service.getService2(this.apiConstant.FindCalculationTotalAssessmentPro, request).subscribe({
        next: (response: any) => {
          if (!response.data) { resolve(); return; }
          this.totalAssessmentData = { ...this.totalAssessmentData, ...response.data };
          if (response.data.isIMT23 !== undefined) {
            console.log('Setting isIMT23 from API response:', response.data.isIMT23);
            this.isIMT23 = response.data.isIMT23;
          }
          if (response.data.totalMetalDep) { this.totalAssessmentData.totalMetalDep = response.data.totalMetalDep; }
          this.cdr.markForCheck(); resolve();
        }, error: (err: any) => reject(err)
      });
    });
  }

  private fetchAssessmentPro(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = { companyGenId: this.companyGenId || localStorage.getItem('companyGenId'), insurenceGenId: this.insurenceGenId || localStorage.getItem('insurenceGenId') };
      this.service.getService2(this.apiConstant.Assesement_Conclusion_View, request).subscribe({
        next: (response: any) => {
          this.assessmentconclusionViewData = response.data || {};
          // console.log('Parikshit Fetched Assessment Conclusion Data:', this.assessmentconclusionViewData);
          //abhi start
           // Reopen / Back ke baad saved Assessment-SM status
  if (
    response.data &&
    typeof response.data === 'object' &&
    Object.keys(response.data).length > 0
  ) {
    this.assessmentSMSaved.emit(true);
  }//abhi end
          this.setAssessmentConclusionData();
          this.cdr.detectChanges();
          resolve();
        },
        error: (err: any) => reject(err)
      });
    });
  }

  private setAssessmentConclusionData(): void {
    const data = this.assessmentconclusionViewData;
    if (this.vehicleType === 'Commercial' || Object.keys(data).length > 0) {
      this.totalAssessmentData = { ...this.totalAssessmentData, policyType: this.totalAssessmentData.policyType || 'Normal' };

      if (this.totalAssessmentData.policyType === 'Normal') {
        this.labourAssessmentData.paintMaterial25Depreciation = (this.labourAssessmentData.totalPaint25Part * 0.5);
        this.labourAssessmentData.paintMaterial25ActualAllowed = (this.labourAssessmentData.totalPaint25Part - this.labourAssessmentData.paintMaterial25Depreciation);
      } else {
        this.labourAssessmentData.paintMaterial25Depreciation = 0;
        this.labourAssessmentData.paintMaterial25ActualAllowed = this.labourAssessmentData.totalPaint25Part;
      }

      this.towingCharges = Number(Number.parseFloat(data.towingCharges || 0).toFixed(2) || 0);
      this.finaltowingCharges = Number(Number.parseFloat(data.towingChargesFinal || 0).toFixed(2)) || 0;
      this.salvageCharges = Number(Number.parseFloat(data.salvageCharges || 0).toFixed(2)) || 0;
      this.averageClause = Number(Number.parseFloat(data.averageClause || 0).toFixed(2)) || 0;
      this.Compulsory = Number(Number.parseFloat(data.compulsoryExcess || 0).toFixed(2)) || 0;
      this.Voluntary = Number(Number.parseFloat(data.voluntaryImposedExcess || 0).toFixed(2)) || 0;
      this.observation = data.observation || '';
      this.surveyDetailsContent = data.surveyInspectionDetails || '';
      this.notesContent = data.notes || '';
      this.concludingRemarkContent = data.concludingRemark || '';
      this.imt23Deduction = Number(Number.parseFloat(data.imt23Deduction || 0).toFixed(2)) || 0;
      this.metalRate = data.metalPartPercent != null ? Number(data.metalPartPercent) : 0;
      this.assessmentRate = data.assessmentpercent != null ? Number(data.assessmentpercent) : 0;


      this.updateSalvageCharges();
    }
    this.cdr.detectChanges();
  }

  updateSalvageCharges(): void {
    let metalGross = 0;
    let metalDep = 0;
    let foundParts = false;

    if (this.partsList && this.partsList.length > 0) {
      this.partsList.forEach((part) => {
        const rawType = part.partType || part.type || '';
        const pType = String(rawType).toUpperCase().trim();

        if (pType === 'M' || pType === 'METAL' || pType.startsWith('MET')) {
          foundParts = true;
          const gross = Number(part.allowed) || Number(part.estimated) || 0;
          const dep = Number(part.depreciated) || Number(part.depAmount) || 0;

          metalGross += gross;
          metalDep += dep;
        }
      });
    }

    if (!foundParts || metalGross === 0) {
      metalGross = this.totalAssessmentData?.totalMetalParts || (Number(this.metalData?.metalAllowed) || 0);
      metalDep = this.totalAssessmentData?.totalMetalDep || (Number(this.metalData?.metalDep) || 0);
    }

    let metalActualAllowed = Math.max(0, metalGross - metalDep);

    if (metalActualAllowed <= 0 && metalGross > 0) {
      metalActualAllowed = metalGross;
    }

    // this.salvageCharges = (metalActualAllowed * (this.metalRate || 0)) / 100;
    this.salvageCharges = Number(((metalActualAllowed * (this.metalRate || 0)) / 100).toFixed(2));

    this.cdr.detectChanges();
  }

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

  // get subTotal(): number {
  //   return (
  //     (this.totalAssessmentData?.totalAssessed || 0) +
  //     (this.labourAssessmentData?.paintMaterial25ActualAllowed || 0) +
  //     (this.labourAssessmentData?.totalGstPaint25Part || 0) +
  //     (this.labourAssessmentData?.accidentalLabourActualAllowed || 0) +
  //     (this.labourAssessmentData?.totalLabourGstT || 0) +
  //     (this.labourAssessmentData?.paintLabour75ActualAllowed || 0) +
  //     (this.labourAssessmentData?.totalGstPaint75Labour || 0) +
  //     (this.finaltowingCharges || 0)
  //   ) - (
  //     (this.salvageCharges || 0) +
  //     (this.imt23Deduction || 0)
  //   );
  // }

  get subTotal(): number {
    return (
      ((this.totalAssessmentData?.totalAssessed || 0) +
        ((this.labourAssessmentData?.totalPaint25Part || 0) - (this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalPaint25Part || 0) / 2 : 0) + (this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalGstPaint25Part || 0) / 2 : (this.labourAssessmentData?.totalGstPaint25Part || 0))) +
        ((this.labourAssessmentData?.totalAllowedLabourT || 0) + (this.labourAssessmentData?.totalLabourGstT || 0)) +
        ((this.labourAssessmentData?.totalPaint75Labour || 0) + (this.labourAssessmentData?.totalGstPaint75Labour || 0))
      ) +
      (this.finaltowingCharges || 0)
    ) - (
        (this.salvageCharges || 0) +
        (this.imt23Deduction || 0)
      );
  }

  get netLossAssessed(): number {

    let total = this.subTotal -
      (this.averageClause || 0) -
      (this.Compulsory || 0) +
      (this.Voluntary || 0);
    if (total < 0) {
      total = 0;
    }
    return total;
    // return (
    //   this.subTotal -
    //   (this.averageClause || 0) -
    //   (this.Compulsory || 0) -
    //   (this.Voluntary || 0)
    // );
  }

  formatAsHtmlList(content: string): string {
    if (!content) return '<p></p>';
    const items = content.split(/[\n.]+/).map(item => item.trim()).filter(item => item);
    return `<p>${items}</p>`;
  }

  exportToCSV(): void {
    console.log("Exporting to CSV...");
    alert("CSV Export feature triggered.");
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

  saveAssessment(): void {
    // const totalEstParts = (this.totalAssessmentData?.totalEstimated || 0) + (this.totalAssessmentData?.totalGst || 0);
    const totalEstParts = (this.totalAssessmentData?.gstOnEstimate === false ? (this.totalAssessmentData?.totalEstimated || 0) : (this.totalAssessmentData?.totalEstimated || 0) + (this.totalAssessmentData?.totalGst || 0));
    const paintMaterial25 = ((this.labourAssessmentData?.totalPaintEstimate || 0) + (this.labourAssessmentData?.totalPaintEstimateGst || 0)) * 25 / 100;
    // const paintMaterial25 = (this.labourAssessmentData?.totalPaint25Part );
    const accidentalLabour = (this.labourAssessmentData?.totalEstimated || 0) + (this.labourAssessmentData?.totalEstimateGst || 0);
    // kishore change   
    //const paintLabour75 = ((this.labourAssessmentData?.totalPaintEstimate || 0) + (this.labourAssessmentData?.totalPaintEstimateGst || 0)) * 75 / 100;
    const paintLabour75 = this.paintBifurcationEnabled? ((this.labourAssessmentData?.totalPaintEstimate || 0) + (this.labourAssessmentData?.totalPaintEstimateGst || 0)): ((this.labourAssessmentData?.totalPaintEstimate || 0) +(this.labourAssessmentData?.totalPaintEstimateGst || 0)) * 75 / 100;
    // kishore change  
    const totalEstimate = totalEstParts + paintMaterial25 + accidentalLabour + paintLabour75;

    const paintMaterial25Depreciation = this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalPaint25Part || 0) / 2 : 0;
    const paintMaterial25ActualAllowed = (this.labourAssessmentData?.totalPaint25Part || 0) - paintMaterial25Depreciation;
    const paintMaterial25GST = this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalGstPaint25Part || 0) / 2 : (this.labourAssessmentData?.totalGstPaint25Part || 0);
    // const paintMaterial25Assessed = (this.labourAssessmentData?.totalPaint25Part || 0) + paintMaterial25GST;
    const paintMaterial25Assessed = paintMaterial25ActualAllowed + paintMaterial25GST;

    const accidentalLabourAssessed = (this.labourAssessmentData?.totalAllowedLabourT || 0) + (this.labourAssessmentData?.totalLabourGstT || 0);
    const paintLabour75Assessed = (this.labourAssessmentData?.totalPaint75Labour || 0) + (this.labourAssessmentData?.totalGstPaint75Labour || 0);

    // const grossLossAssesedAssessed =  ((this.totalAssessmentData?.totalAssessed || 0) +
    //         (this.labourAssessmentData?.totalPaint25Part || 0) +
    //         (this.totalAssessmentData?.policyType === 'Normal'
    //           ? ((this.labourAssessmentData?.totalGstPaint25Part || 0) / 2)
    //           : (this.labourAssessmentData?.totalGstPaint25Part || 0)
    //         ) +
    //         ((this.labourAssessmentData?.totalAllowedLabourT || 0) + (this.labourAssessmentData?.totalLabourGstT || 0)) +
    //         ((this.labourAssessmentData?.totalPaint75Labour || 0) + (this.labourAssessmentData?.totalGstPaint75Labour || 0))
    //         ) || 0;

    const grossLossAssesedAssessed = Number(((this.totalAssessmentData?.totalAssessed || 0) +
      ((this.labourAssessmentData?.totalPaint25Part || 0) - (this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalPaint25Part || 0) / 2 : 0) + (this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalGstPaint25Part || 0) / 2 : (this.labourAssessmentData?.totalGstPaint25Part || 0))) +
      ((this.labourAssessmentData?.totalAllowedLabourT || 0) + (this.labourAssessmentData?.totalLabourGstT || 0)) +
      ((this.labourAssessmentData?.totalPaint75Labour || 0) + (this.labourAssessmentData?.totalGstPaint75Labour || 0))
    ) || 0).toFixed(2);

    const grossLossAssesedDepreciation = (((this.totalAssessmentData?.totalExDep || 0) + (this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalPaint25Part / 2) : 0))) || 0;

    const grossLossAssesedActualAllowed = (((this.totalAssessmentData?.totalExAllowed || 0) + (this.labourAssessmentData?.totalPaint25Part - (this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalPaint25Part / 2) : 0)) + (this.labourAssessmentData?.totalAllowedLabourT || 0) + (this.labourAssessmentData?.totalPaint75Labour || 0))) || 0;

    const grossLossAssesedAppliedGST = (((this.totalAssessmentData?.totalExTax || 0) + (this.totalAssessmentData?.policyType === 'Normal' ? (this.labourAssessmentData?.totalGstPaint25Part / 2) : (this.labourAssessmentData?.totalGstPaint25Part || 0)) + (this.labourAssessmentData?.totalLabourGstT || 0) + (this.labourAssessmentData?.totalGstPaint75Labour || 0))) || 0;

    const grossLossAssesedGrossAllowed = (((this.totalAssessmentData?.totalAllowed || 0) + (this.labourAssessmentData?.totalPaint25Part || 0) + (this.labourAssessmentData?.totalAllowedLabourT || 0) + (this.labourAssessmentData?.totalPaint75Labour || 0))) || 0;


    const inspectionData = {
      totalEstParts, paintMaterial25, accidentalLabour, paintLabour75, totalEstimate,
      towingCharges: this.towingCharges || 0, grandTotal: this.grandTotal,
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
      towingChargesFinal: this.finaltowingCharges || 0,
      salvageCharges: this.salvageCharges.toFixed(2) || 0,
      subTotal: this.subTotal,
      averageClause: this.averageClause || 0,
      compulsoryExcess: this.Compulsory || 0,
      voluntaryImposedExcess: this.Voluntary || 0,
      netLossAssessed: this.netLossAssessed,
      cashlessStatus: this.assessmentconclusionViewData.cashlessStatus || 'Yes',
      metalPartPercent: this.metalRate || 0,
      assessmentpercent: this.assessmentRate || 0,
      companyGenId: this.companyGenId || localStorage.getItem('companyGenId'),
      insurenceGenId: this.insurenceGenId || localStorage.getItem('insurenceGenId'),
      imt23Deduction: this.imt23Deduction || 0,
      grossLossAssesedAssessed: grossLossAssesedAssessed,
      grossLossAssesedDepreciation: grossLossAssesedDepreciation,
      grossLossAssesedAppliedGST: grossLossAssesedAppliedGST,
      grossLossAssesedActualAllowed: grossLossAssesedActualAllowed,
      grossLossAssesedGrossAllowed: grossLossAssesedGrossAllowed,
      isMatalPartsNeeded: this.isMatalPartsNeeded,
      isAssessmentNeeded: this.isAssessmentNeeded,
    };

    this.service.postService(this.apiConstant.Assesment_Conclusion_Save, inspectionData).subscribe({
      next: (response: any) => {
        // alert('Assessment data saved successfully!');
        this.openConfirmationPopup('success', 'Assessment data saved successfully.');
          this.assessmentSMSaved.emit(true);//abhi
      },
      error: (err: any) => {
        console.error('Error', err);
        // alert('Failed to save assessment data.'); 
        this.openConfirmationPopup('error', 'Failed to save assessment data.');
      }
    });
  }

  toggleTotalLossCalculator(): void {
  this.showTotalLossCalculator = !this.showTotalLossCalculator;
}
}