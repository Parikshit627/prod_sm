import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import autoTable from 'jspdf-autotable';
import jsPDF from 'jspdf';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';



@Component({
  selector: 'app-email-dialog',
  templateUrl: './email-dialog.component.html',
  styleUrls: ['./email-dialog.component.scss'],
})
export class EmailDialogComponent {
  emailData = {
    to: '',
    cc: '',
    subject: '',
    date: '',
    content: '',
    insurenceGenId: '',
    referenceNo: '',
    companyGenId: '',
    templateName: '',
    docUUIDList :[]
  };
  
  emailForm!: FormGroup;
  reminders: any[] = [];
  showReminders = false;

  requirements = [
    { label: 'Complete KYC details', checked: false },
    { label: 'Incident description (brief write-up and any supporting photos/videos)', checked: false },
    { label: 'Policy copy (including PI/NCB endorsements)', checked: false },
    { label: 'Signed claim form', checked: false },
    { label: 'Repair estimate / Pre-invoice (with GST in company’s name)', checked: false },
    { label: 'Vehicle documents (RC, tax, fitness, etc.)', checked: true },
    { label: 'Driver’s license copy (DL)', checked: false },
    { label: 'Occupancy / load challan', checked: false },
    { label: 'FIR / GD / MLC (if applicable)', checked: false },
    { label: 'Affidavit (where required)', checked: false },
    { label: 'Any other relevant evidence', checked: false }
  ];
   apiConstant = API_PATH;

  constructor(
    public dialogRef: MatDialogRef<EmailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private service: CommonService,
    private dialog: MatDialog
  ) {
     if(data){
        this.emailData.to = data.to;
        this.emailData.cc = data.cc;
        this.emailData.subject =data.subject;
        this.emailData.date = data.date;
        this.emailData.content = data.content;
        this.emailData.insurenceGenId = data.insurenceGenId;
        this.emailData.referenceNo = data.referenceNo;
        this.emailData.companyGenId = data.companyGenId;
         this.reminders = data.reminders || []; 
        this.emailData.templateName = data.templateName || '';
        this.emailData.docUUIDList=data.docUUIDList || [];
      
        console.log('Email Data:', this.emailData);

        this.updateEmailBody();
     }

  }

  toggleReminders() {
    this.showReminders = !this.showReminders;
  }

  ngOnInit(): void {
  
        this.emailForm = this.fb.group({
        templateName: [''],
        to: ['', [Validators.required]],   
        cc: [''],                                           
        subject: ['', Validators.required],
        body: ['', Validators.required],
        insurenceGenId: [''],
        referenceNo: [''],
        companyGenId: [''],
        attachment: [false],
        docUUIDList: [] 
      });
      
    }

  sendEmail() {
    console.log('sendEmail Email Data:', this.emailData);
    this.emailForm.patchValue({
      to: this.emailData.to,
      cc: this.emailData.cc,
      subject: this.emailData.subject,
      body: this.emailData.content,
      insurenceGenId: this.emailData.insurenceGenId,
      referenceNo: this.emailData.referenceNo,
      companyGenId: this.emailData.companyGenId,
      templateName : this.emailData.templateName,
      docUUIDList: this.emailData.docUUIDList

    });

    if (this.emailForm) {

       this.service.postService(this.apiConstant.send_Dirtect_Email, this.emailForm.value).subscribe({
      next: (res: any) => {
        if (res && res.httpStatus === 'OK') {
          console.log('Email sent successfully:', res);
          this.openConfirmationPopup('success', 'Email sent successfully!');
          //  window.location.reload();
          this.dialogRef.close({ refresh: true });
        } 
      },
      error: (error) => {
        console.error('Error in sending mail', error);
        this.openConfirmationPopup('error', 'Error in sending mail');
        this.dialogRef.close({ refresh: false });
      },
    });
      
    }

    console.log('Form Value:', this.emailForm.value);
    // this.dialogRef.close(this.emailData);
  }

 updateEmailBody() {
  const requirementHTML = this.generateRequirementsList();
  this.emailData.content=this.data.content;
  this.emailData.content = this.emailData.content.replace('${requirementsList}', requirementHTML);
}

downloadFullHistoryPDF_Text() {
  if (!this.reminders || this.reminders.length === 0) {
    alert("No history available.");
    return;
  }

  const PDF = new jsPDF({ unit: 'mm', format: 'a4' });
  PDF.text("Email History", 14, 10);

  const tableBody: any[] = [];

  this.reminders.forEach((r: any) => {
    const bodyText = r.body.replace(/<[^>]+>/g, ''); 

    
    const createdDate = new Date(r.createdDtm);
    const formattedDate = `${createdDate.getDate().toString().padStart(2, '0')}/${(createdDate.getMonth() + 1).toString().padStart(2, '0')}/${createdDate.getFullYear()}`;
    tableBody.push([ 
      `To: ${r.emailTo}\nCC: ${r.cc || '-'}\nDate: ${formattedDate}\nSubject: ${r.subject}`
    ]);

    
    tableBody.push([ bodyText ]);

   
    tableBody.push([ " " ]);
  });

  autoTable(PDF, {
    head: [['Email History']],   
    body: tableBody,
    theme: 'grid',
    styles: { fontSize: 9, cellWidth: 'wrap', valign: 'top' },
    columnStyles: { 0: { cellWidth: 190 } } 
  });

  PDF.save(`Email-history-${this.emailData.referenceNo}.pdf`);
}

generateRequirementsList(): string {
  return this.requirements
    .filter(r => r.checked)
    .map(r => `<li>${r.label}</li>`)
    .join('');
}

openConfirmationPopup(action: string, message: string): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        action: action,
        message: message
      },
      panelClass: 'custom-dialog-container'
    });
  }
}
