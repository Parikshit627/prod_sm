import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';


@Component({
  selector: 'app-wizard-letter',
  templateUrl: './wizard-letter.component.html',
  styleUrls: ['./wizard-letter.component.scss']
})
export class WizardLetterComponent {
   @ViewChild('pdfTable', { static: false }) pdfTable!: ElementRef; // Reference to the invoice container
  selectedLayoutType: string = 'simple';
  companyGenId: any;
  insurenceGenId:any;
  userName: any;
  fullName: any;
   apiConstant = API_PATH;
  wizardView: any;
  damageDetails: any;
  conclusionDetailsObservations:any;
  fileData: any;
  surveyType: string = '';
  conclusionDetailsNotes: any;
  conclusionDetailsRemark:any;
  conclusionDetailsEnclousre: any;
 
    constructor(
       private router: Router,
       private service: CommonService,
       private route: ActivatedRoute,private fb: FormBuilder,
     ) {}
   
     today = new Date();
ngOnInit(): void {
    
    this.companyGenId = localStorage.getItem('companyGenId');
    this.insurenceGenId = localStorage.getItem('insurenceGenId');
    this.userName = localStorage.getItem('userName'); 
    this.fullName = localStorage.getItem('fullName');
    
    const request = `${this.companyGenId}&insurenceGenId=${this.insurenceGenId}&workedByUserId=${this.userName}`;
    
    this.service.getService(this.apiConstant.View_Survey_Wizard_save_Details, request).subscribe(
      (res: any) => {
      this.wizardView = res.data
      this.damageDetails =res.data.damageDetails
      this.conclusionDetailsObservations = res.data.conclusionForm.observations
      this.conclusionDetailsNotes = res.data.conclusionForm.notes
      this.conclusionDetailsRemark = res.data.conclusionForm.remark
      this.conclusionDetailsEnclousre = res.data.conclusionForm.enclosures
      console.log(this.conclusionDetailsRemark,'yhderghewiu')

  
      this.surveyType = res?.data?.userSurveyorBasicDetails?.surveyType || '';
      console.log(this.wizardView,'ewyhtrfuiwh')
      },
      (error) => {
        console.error('Error fetching claim details:', error);
      }
    );

  }



onLayoutChange(event: any): void {
  this.selectedLayoutType = event.value;
  console.log('Layout changed to:', this.selectedLayoutType);
}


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

    pdf.save('Survey_Report.pdf');

    const dataURL = pdf.output('datauristring').replace(/^data:application\/pdf;filename=generated\.pdf;base64,/, '');
    this.fileData = dataURL;

    console.log('PDF data URL saved', this.fileData);
  }).catch((error) => {
    pdfTable.classList.remove('pdf-font-large'); // Ensure cleanup even on error
    console.error('Error generating PDF:', error);
  });
}


}