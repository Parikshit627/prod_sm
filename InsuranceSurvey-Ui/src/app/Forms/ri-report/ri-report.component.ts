import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';

@Component({
  selector: 'app-ri-report',
  templateUrl: './ri-report.component.html',
  styleUrls: ['./ri-report.component.scss']
})
export class RiReportComponent {
 companyGenId: any;
 insurenceGenId:any;
 referenceNo:any;
 userName:any;
 apiData:any;
  showToolbar: boolean = false;

    reportData: any = {}; // Object to store formatted data for HTML
  fullName:any;
  today: Date = new Date();
 apiConstant = API_PATH;
  @ViewChild('editor', { static: false }) editorRef!: ElementRef;
   @ViewChild('pdfTable', { static: false }) pdfTable!: ElementRef; // Reference to the invoice container
   
  constructor(private fb: FormBuilder, private service: CommonService, private sanitizer: DomSanitizer, private router: Router, private http: HttpClient,private dialog: MatDialog) {}
ngOnInit(): void {
    // Retrieve data from localStorage
    this.companyGenId = localStorage.getItem('companyGenId');
    this.insurenceGenId = localStorage.getItem('insurenceGenId');
    this.referenceNo = localStorage.getItem('referenceNo');
    this.userName = localStorage.getItem('userName');
    this.fullName = localStorage.getItem('fullName');

    console.log('FullName from LocalStorage:', this.fullName);

    const request = `${this.companyGenId}&insurenceGenId=${this.insurenceGenId}&workedByUserId=${this.userName}`;
    
    this.service.getService(this.apiConstant.View_Survey_Wizard_save_Details, request).subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.apiData = res.data;
          // Format the data into a structured object for the template
          this.reportData = {
            licenseNumber: this.apiData.companySignDetails?.licenseNumber || '________',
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
            
            companyEmail: this.apiData.companySignDetails?.emailId || '_______',
            licenseValidity: this.apiData.companySignDetails?.licenseValidity || '________',
            phoneNo: this.apiData.companySignDetails?.phoneNo || '________'

          };
        }
      },
      error: (err) => {
        console.error('API Error:', err);
        this.reportData = {}; // Reset reportData to avoid undefined errors
      }
    });
  }

  // Function to get value or return 'NA' if undefined/null
  getValue(value: any): string {
    return value ?? 'NA';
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
    }).catch((error: any) => {
      pdfTable.classList.remove('pdf-font-large'); // Ensure cleanup even on error 
      console.error('Error generating PDF:', error);
    });
  }
  // Apply formatting commands (Bold, Italic, Underline)
  applyFormat(command: string): void {
    document.execCommand(command, false, ""); // Use "" instead of null
  }
  // Redo the last undone action
  applyRedo(): void {
    document.execCommand('redo');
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
   // Handle input and update content when the user types
  onInput(editor: HTMLElement): void {
    const content = editor.innerHTML;
    console.log('Editor Content:', content);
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