import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { MatDialog } from '@angular/material/dialog';
import { API_PATH } from 'src/environment/api-constant';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-statuspannel',
  templateUrl: './statuspannel.component.html',
  styleUrls: ['./statuspannel.component.scss']
})
export class StatuspannelComponent implements OnInit {
  @Input() panelType: 'parts' | 'labour' = 'parts';
  
  // NEW: Accept data directly from the parent component (The Grid Data)
  @Input() tableData: any = null; 

  @Input() gstOnEstimate: boolean = false;
  gstOnLabourEstimate: boolean = true;
  @Input() accidentalLabour: boolean = false;
  @Input() paintLabour: boolean = false;
  @Input() paintBifurcationEnabled: boolean = false;
  
  isPanelOpen: boolean = false;
  partsData: any;
  LabourData: any;
  apiConstant = API_PATH;
  companyGenId: any;
  insurenceGenId: any;
  isZeroDepPolicy: any;

  private originalEstimateGst: number = 0;
  private originalPaintEstimateGst: number = 0;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private service: CommonService,
    private dialog: MatDialog,
    
  ) {}

  ngOnInit(): void {
    this.companyGenId = localStorage.getItem('companyGenId');
    this.insurenceGenId = localStorage.getItem('insurenceGenId');

    // If parent provided data, use it immediately. Otherwise, fetch from API.
    if (this.tableData) {
      this.useInputData();
    } else {
      if (this.panelType === 'parts') {
        this.fetchPartsData();
      } else if (this.panelType === 'labour') {
        this.fetchLabourData();
      }
    }

    const url = `${this.apiConstant.Asesment_Pro_Parts_View}?companyGenId=${this.companyGenId}&insurenceGenId=${this.insurenceGenId}`;
    this.service.getService(url, '').subscribe((res: any) => {
        if (res.httpStatus === 'OK' && res.data) {
          this.isZeroDepPolicy = res.data.policyType;
        }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Update when parent data changes (real-time updates from grid)
    if (changes['tableData'] && this.tableData) {
      this.useInputData();
    }

    if (changes['accidentalLabour'] && this.panelType === 'labour') {
      this.handleAccidentalLabourToggle();
    }
    
    if (changes['paintLabour'] && this.panelType === 'labour') {
      this.handlePaintLabourToggle();
    }
  }

  private useInputData(): void {
    if (this.panelType === 'parts') {
      this.partsData = this.tableData;
    } else {
      this.LabourData = this.tableData;
      this.originalEstimateGst = this.toNum(this.LabourData?.totalEstimateGst);
      this.originalPaintEstimateGst = this.toNum(this.LabourData?.totalPaintEstimateGst);
      
      // Re-apply local toggle logic
      if (!this.accidentalLabour) this.LabourData.totalEstimateGst = 0;
      if (!this.paintLabour) this.LabourData.totalPaintEstimateGst = 0;
    }
  }

  private handleAccidentalLabourToggle(): void {
    if (!this.LabourData) return;
    if (!this.accidentalLabour) {
      this.originalEstimateGst = this.toNum(this.LabourData.totalEstimateGst) || this.originalEstimateGst;
      this.LabourData.totalEstimateGst = 0;
    } else {
      this.LabourData.totalEstimateGst = this.originalEstimateGst;
    }
  }

  private handlePaintLabourToggle(): void {
    if (!this.LabourData) return;
    if (!this.paintLabour) {
      this.originalPaintEstimateGst = this.toNum(this.LabourData.totalPaintEstimateGst) || this.originalPaintEstimateGst;
      this.LabourData.totalPaintEstimateGst = 0;
    } else {
      this.LabourData.totalPaintEstimateGst = this.originalPaintEstimateGst;
    }
  }

  fetchPartsData(): void {
    const request = `?companyGenId=${encodeURIComponent(this.companyGenId)}&insurenceGenId=${this.insurenceGenId}`;
    this.service.getService(this.apiConstant.Assesment_Pro_Parts_Pannel_Calculation, request).subscribe({
      next: (res: any) => {
        if (res && res.httpStatus === 200 && res.data) {
          this.partsData = res.data;
        }
      },
      error: (error) => console.error('Error fetching parts data:', error)
    });
  }

  fetchLabourData(): void {
    const request = `?companyGenId=${encodeURIComponent(this.companyGenId)}&insurenceGenId=${this.insurenceGenId}`;
    this.service.getService(this.apiConstant.Assesent_Pro_Labour_Pannel_Calculation, request).subscribe({
      next: (res: any) => {
        if (res && res.httpStatus === 200 && res.data) {
          this.LabourData = res.data;
          this.originalEstimateGst = this.toNum(this.LabourData.totalEstimateGst);
          this.originalPaintEstimateGst = this.toNum(this.LabourData.totalPaintEstimateGst);
        }
      },
      error: (error) => console.error('Error fetching labour data:', error)
    });
  }

  togglePanel(): void {
    this.isPanelOpen = !this.isPanelOpen;
    if (this.isPanelOpen && !this.tableData) {
      if (this.panelType === 'parts') this.fetchPartsData();
      else if (this.panelType === 'labour') this.fetchLabourData();
    }
  }

  onToggleLabourGST(): void {
    console.log('GST toggle (Labour):', this.gstOnLabourEstimate ? 'ON (Tax Paid)' : 'OFF (Calculate GST)');
  }

  // Getters
  get subTotal(): number { return this.toNum(this.partsData?.totalEstimated); }
  get gstPortion(): number { return this.gstOnEstimate ? this.toNum(this.partsData?.totalGst) : 0; }
  get totalT(): number { return this.subTotal + this.gstPortion; }
  get metalGross(): number { return this.toNum(this.partsData?.totalMetalParts) + this.toNum(this.partsData?.totalMetalDep); }
  get plasticGross(): number { return this.toNum(this.partsData?.totalPlasticParts) + this.toNum(this.partsData?.totalPlasticDep); }
  get glassGross(): number { return this.toNum(this.partsData?.totalGlassParts) + this.toNum(this.partsData?.totalGlassDep); }
  get secondHandGross(): number { return this.toNum(this.partsData?.totalSecondHand) + this.toNum(this.partsData?.totalSecondHandDep); }
  get otherGross(): number { return this.toNum(this.partsData?.totalOtherParts) + this.toNum(this.partsData?.totalOtherDep); }
  get totalGrossAllowed(): number { return this.metalGross + this.plasticGross + this.glassGross + this.secondHandGross + this.otherGross; }
  get totalAppliedDep(): number { return this.toNum(this.partsData?.totalMetalDep) + this.toNum(this.partsData?.totalPlasticDep) + this.toNum(this.partsData?.totalGlassDep) + this.toNum(this.partsData?.totalSecondHandDep) + this.toNum(this.partsData?.totalOtherDep); }
  get totalActualAllowed(): number { return this.toNum(this.partsData?.totalMetalParts) + this.toNum(this.partsData?.totalPlasticParts) + this.toNum(this.partsData?.totalGlassParts) + this.toNum(this.partsData?.totalSecondHand) + this.toNum(this.partsData?.totalOtherParts) ; }
  get totalAppliedGst(): number { return this.toNum(this.partsData?.totalMetalGst) + this.toNum(this.partsData?.totalPlasticGst) + this.toNum(this.partsData?.totalGlassGst)+ this.toNum(this.partsData?.totalSecondHandGst) + this.toNum(this.partsData?.totalOtherGst) }
  get totalAllowedByRate(): number { return this.toNum(this.partsData?.totalGst28Percent) + this.toNum(this.partsData?.totalGst18Percent) + this.toNum(this.partsData?.totalGst0Percent) + this.toNum(this.partsData?.totalGst5Percent); }
  get totalTaxByRate(): number { return this.toNum(this.partsData?.totalTax28Percent) + this.toNum(this.partsData?.totalTax18Percent) + this.toNum(this.partsData?.totalTax0Percent) + this.toNum(this.partsData?.totalTax5Percent); }
  get totalDepByRate(): number { return this.toNum(this.partsData?.totalDep28Percent) + this.toNum(this.partsData?.totalDep18Percent) + this.toNum(this.partsData?.totalDep0Percent) + this.toNum(this.partsData?.totalDep5Percent); }

  get labourAccTotal(): number {
    const estimateGst = this.accidentalLabour ? this.toNum(this.LabourData?.totalEstimateGst) : 0  ;
    return this.toNum(this.LabourData?.totalEstimated) + estimateGst;
  }

  //get labourPaintTotal(): number {
    // const paintGst = this.paintLabour ? 0 : this.toNum(this.LabourData?.totalPaintEstimateGst);
    // return (this.toNum(this.LabourData?.totalPaintEstimate) * 0.75) + (paintGst * 0.75);
    // return (this.toNum(this.LabourData?.totalAllowed) * 0.75) + (this.toNum(this.LabourData?.totalGstPaint75Labour));
   // return (this.toNum(this.LabourData?.totalPaintEstimate) * 0.75)  + (this.toNum(this.LabourData?.totalPaintEstimateGst) * 0.75);
     
  //}

  get labourPaintTotal(): number {
  const paintEstimate = this.toNum(this.LabourData?.totalPaintEstimate);
  const paintEstimateGst = this.toNum(this.LabourData?.totalPaintEstimateGst);

  if (this.paintBifurcationEnabled) {
    return paintEstimate + paintEstimateGst;
  }
  return (paintEstimate * 0.75) + (paintEstimateGst * 0.75);}

  get labourTotalEstimated(): number { return this.labourAccTotal + this.labourPaintTotal; }
  
 // get netAllowed(): number {
 //   return (
      // this.toNum(this.LabourData?.totalRepair) +
      // this.toNum(this.LabourData?.totalReplace) +
      // this.labourAccTotal +
      // this.toNum(this.LabourData?.totalPaintEstimate) * 0.75

    //  this.totalLabourAllowed + (this.toNum(this.LabourData?.totalAllowed) * 0.75)
   // );
  //}

  get netAllowed(): number {
  const paintAllowed = this.toNum(this.LabourData?.totalAllowed);

  return (
    this.totalLabourAllowed +
    (this.paintBifurcationEnabled
      ? paintAllowed
      : paintAllowed * 0.75)
  );}

  //get netAllowedGst(): number {
   // return (
      // this.toNum(this.LabourData?.totalRepairGst) +
      // this.toNum(this.LabourData?.totalReplaceGst) +
      // this.toNum(this.LabourData?.totalEstimateGst) +
      // this.toNum(this.LabourData?.totalPaintEstimateGst) * 0.75

      // this.totalLabourGst + (this.toNum(this.LabourData?.totalPaintEstimateGst) * 0.75)
      // this.LabourData?.totalRepairGst + this.LabourData?.totalReplaceGst + this.totalLabourGst + (this.toNum(this.LabourData?.totalPaintEstimateGst) * 0.75)
     // this.LabourData?.totalRepairGst + this.LabourData?.totalReplaceGst + this.toNum(this.LabourData?.totalGstPaint75Labour)

   // );
  //}
  //kishore calculation change.
  get netAllowedGst(): number {
  const paintGst = this.toNum(
    this.LabourData?.totalAllowedPaintGst
  );

  return (
    this.toNum(this.LabourData?.totalRepairGst) +
    this.toNum(this.LabourData?.totalReplaceGst) +
    (this.paintBifurcationEnabled
      ? paintGst
      : this.toNum(this.LabourData?.totalGstPaint75Labour))
  );}

  get totalLabourAllowed(): number { return this.toNum(this.LabourData?.totalRepair) + this.toNum(this.LabourData?.totalReplace); }
  get totalLabourGst(): number { return this.toNum(this.LabourData?.totalRepairGst) + this.toNum(this.LabourData?.totalReplaceGst); }

  // FIX: Made PUBLIC so HTML template can use it
  public toNum(v: any): number {
    if (v == null) return 0;
    if (typeof v === 'number' && isFinite(v)) return v;
    if (typeof v === 'string') {
      const cleaned = v.replace(/[^\d.-]/g, '');
      const n = Number(cleaned);
      return isNaN(n) ? 0 : n;
    }
    return 0;
  }

  savePartPanel(): void {
    const payload = {
      companyGenId: this.companyGenId,
      insurenceGenId: this.insurenceGenId,
      gstPortion: this.gstPortion,
      totalAmount: this.totalT,
      metalGross: this.metalGross,
      plasticGross: this.plasticGross,
      glassGross: this.glassGross,
      secondHandGross: this.secondHandGross,
      otherGross: this.otherGross,
      totalGrossAllowed: this.totalGrossAllowed,
      totalAppliedDep: this.totalAppliedDep,
      totalActualAllowed: this.totalActualAllowed,
      totalAppliedGst: this.totalAppliedGst,
      totalAllowedByRate: this.totalAllowedByRate,
      totalTaxByRate: this.totalTaxByRate,
      totalDepByRate: this.totalDepByRate,
    };

     this.service.postService(this.apiConstant.Asesment_Pro_Pannel_Parts_Save, payload).subscribe(
      (res: any) => {
        if (res.httpStatus == 'OK') {
      
        console.info('Assessment Pro Pannel Parts Save:');
        } else {
          console.info('Assessment Pro Pannel Parts not Save:');
        }
      },
      (error: any) => {
        console.error('Error during API call:', error);
        
      }
    );

    // this.router.navigate(['/summary']);
    console.log('status panal save ', payload);
  }

   saveLabourPanel(): void {  
    const totalAllowed = this.toNum(this.LabourData?.totalAllowed);

  const totalAllowedPaintGst = this.toNum(
    this.LabourData?.totalAllowedPaintGst
  );

  const allowed75Labour = this.paintBifurcationEnabled
    ? totalAllowed
    : totalAllowed * 0.75;

  const allowed25Part = this.paintBifurcationEnabled
    ? 0
    : totalAllowed * 0.25;

  const gst75Labour = this.paintBifurcationEnabled
    ? totalAllowedPaintGst
    : this.toNum(this.LabourData?.totalGstPaint75Labour);

  const gst25Part = this.paintBifurcationEnabled
    ? 0
    : this.toNum(this.LabourData?.totalGstPaint25Part);

  const allowedDep = this.paintBifurcationEnabled
    ? 0
    : allowed25Part * 0.5;

  const gstDep = this.paintBifurcationEnabled
    ? 0
    : gst25Part * 0.5;
    const payload = {
      companyGenId: this.companyGenId,
      insurenceGenId: this.insurenceGenId,
      paintBifurcationEnabled: this.paintBifurcationEnabled,
      labourAccTotal: this.labourAccTotal,
      //paintingLabourPanel: (this.toNum(this.LabourData?.totalPaintEstimate) * 0.75).toFixed(2),
      // paintingLabourGstPanel: (this.toNum(this.LabourData?.totalPaintEstimateGst) * 0.75).toFixed(2),
      labourPaintTotal: this.labourPaintTotal,
      paintingLabourPanel: this.paintBifurcationEnabled
  ? this.toNum(this.LabourData?.totalPaintEstimate).toFixed(2)
  : (this.toNum(this.LabourData?.totalPaintEstimate) * 0.75).toFixed(2),

paintingLabourGstPanel: this.paintBifurcationEnabled
  ? this.toNum(this.LabourData?.totalPaintEstimateGst).toFixed(2)
  : (this.toNum(this.LabourData?.totalPaintEstimateGst) * 0.75).toFixed(2),

paintingMaterialPanel: this.paintBifurcationEnabled
  ? '0.00'
  : (this.toNum(this.labourPaintTotal) * (1 / 3)).toFixed(2),
      labourTotalEstimated: this.labourTotalEstimated,
      //paintingMaterialPanel: (this.toNum(this.labourPaintTotal * (1/3))).toFixed(2),
      netAllowed: this.netAllowed,
      netAllowedGst: this.netAllowedGst,
      allowed75LabourPannel: allowed75Labour.toFixed(2),
      allowed25PartPannel: allowed25Part.toFixed(2),
      allowedDepPannel: allowedDep.toFixed(2),
      gstDepPannel: gstDep.toFixed(2),
      totalTotalPaint: (totalAllowed + totalAllowedPaintGst).toFixed(2),
      total75LabourPannel: (allowed75Labour + gst75Labour).toFixed(2),
      total25PartPannel: (allowed25Part + gst25Part).toFixed(2),
      totalDepPannel: (allowedDep + gstDep).toFixed(2),
      //allowed75LabourPannel: (this.toNum(this.LabourData?.totalAllowed) * 0.75).toFixed(2),
      //allowed25PartPannel: (this.toNum(this.LabourData?.totalAllowed) * 0.25).toFixed(2),
      //allowedDepPannel: (this.toNum(this.LabourData?.totalAllowed) * 0.25 * 0.5).toFixed(2),
      //gstDepPannel: (this.toNum(this.LabourData?.totalGstPaint25Part) * 0.5).toFixed(2),
      //totalTotalPaint: (this.toNum(this.LabourData?.totalAllowed) + this.toNum(this.LabourData?.totalAllowedPaintGst)).toFixed(2),
      //total75LabourPannel: ((this.toNum(this.LabourData?.totalAllowed) * 0.75) + this.toNum(this.LabourData?.totalGstPaint75Labour)).toFixed(2),
      //total25PartPannel: ((this.toNum(this.LabourData?.totalAllowed) * 0.25) + (this.toNum(this.LabourData?.totalGstPaint25Part))).toFixed(2),
      //totalDepPannel: ((this.toNum(this.LabourData?.totalAllowed) * 0.25 * 0.5) + (this.toNum(this.LabourData?.totalGstPaint25Part) * 0.5)).toFixed(2),
      allowedTotalAccLabourPannel: this.totalLabourAllowed,
      gstTotalAccLabourPannel: this.totalLabourGst,
      allowedPaintLabourPanel: allowed75Labour.toFixed(2),
      //allowedPaintLabourPanel: (this.toNum(this.LabourData?.totalAllowed) * 0.75).toFixed(2),
      allowedNetAllowedPanel: this.netAllowed,
      gstNetAllowedPanel: this.netAllowedGst,
    };
    // this.router.navigate(['/summary']);
    console.log('labour status panal save ', payload);

    this.service.postService(this.apiConstant.Save_Labour_Assessment_Pannel_Pro, payload).subscribe(
      (res: any) => {
        if (res.httpStatus == 'OK') {
      
        console.info('Assessment Pro Pannel Parts Save:');
        } else {
          console.info('Assessment Pro Pannel Parts not Save:');
        }
      },
      (error: any) => {
        console.error('Error during API call:', error);
        
      }
    );
    
   }

}