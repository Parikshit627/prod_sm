import { Component, EventEmitter, Input, Output ,OnInit,OnChanges, SimpleChanges } from '@angular/core';
import { EmailDialogComponent } from '../email-dialog/email-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { firstValueFrom } from 'rxjs';
import { DatePipe } from '@angular/common';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';


@Component({
  selector: 'app-share-wizard',
  templateUrl: './share-wizard.component.html',
  styleUrls: ['./share-wizard.component.scss']
})
export class ShareWizardComponent implements OnInit, OnChanges {
  @Input() isOpen = false;
  @Input() rowData: any;
  @Input() generatedSurveyLink: any;
  @Input() isLinkCopy: any;
  @Output() closePanel = new EventEmitter<void>();
  private linksSaved = false;
  surveyToggle = false;
  apiConstant = API_PATH;
  emailHistroy: any[] = [];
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

  constructor(private dialog: MatDialog,private service: CommonService,private datePipe: DatePipe) {}
  
  ngOnInit() {
    this.getEmailHistory();
   
  }
ngOnChanges() {
  if (!this.linksSaved && this.rowData && this.generatedSurveyLink) {
    this.linksSaved = true;
    this.saveLinksToDB();
  }
}

  stages = [
    { name: 'Confirmation Mail (Ref. ID)', status: 'NO' , date:'-' },
    { name: 'Link Sent Mail (with LOR)', status: 'NO', date:'-' },
    { name: 'Papers Pending Mail', status: 'NO' , date:'-'},
    { name: 'ILA Mail (Insurer)', status: 'NO', date:'-' },
    { name: 'Approval Mail', status: 'NO' , date:'-'},
    { name: 'Consent Mail', status: 'NO', date:'-' },
    { name: 'Submit Mail', status: 'NO', date:'-' },
    { name: 'Other Mail Example', status: 'NO' , date:'-'}
  ];


  
  onClosePanel() {
    this.closePanel.emit();
  }

  copyLink(): void {
    navigator.clipboard.writeText(this.generatedSurveyLink).then(() => {
      this.isLinkCopy = !this.isLinkCopy;
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  }



   async openEmailDialog(stage: any) {
    this.getEmailHistory();
  this.emailData = {
    to: '',
    cc: '',
    subject: '',
    date: '',
    content: '',
    insurenceGenId: this.rowData.insuranceClaimId || '',
    referenceNo: this.rowData.referenceNo || '',
    companyGenId:  this.rowData.companyGenId || '',
    templateName: '',
    docUUIDList :[]
  };

  let reminders: any[] = [];

if(stage.name === 'Confirmation Mail (Ref. ID)') {
  const emails: any[] = this.emailHistroy.filter(e => e.templateName === 'Intimation Email');

  // if (emails.length > 0) {
  //   const latest = emails[emails.length - 1]; 
  //   this.emailData.subject = latest.subject;
  //   this.emailData.to = latest.emailTo;
  //   this.emailData.cc = latest.cc;
  //   this.emailData.date = latest.createdDtm;
  //   this.emailData.content = latest.body;
  //   this.emailData.insurenceGenId = this.rowData.insuranceClaimId;
  //   this.emailData.referenceNo = this.rowData.referenceNo;
  //   this.emailData.companyGenId = this.rowData.companyGenId;
  //   this.emailData.templateName = latest.templateName;
  // }

  try {
    const res: any = await firstValueFrom(
      this.service.postService(this.apiConstant.Get_Intimation_Submit_template, this.emailData)
    );

    if (res && res.httpStatus === 'OK') {
      this.emailData.subject = res.data.subject;
      this.emailData.content = res.data.body;
      this.emailData.templateName = res.data.templateName;
      console.log('document email template', this.emailData);
    }

  } catch (error) {
    console.error('Error in fetching document email ', error);
  }

  reminders = emails; 
  console.log('Reminders:', reminders);
}
if(stage.name === 'Papers Pending Mail') {
  const emails: any[] = this.emailHistroy.filter(e => e.templateName === 'Documents Requirement');

  // if (emails.length > 0) {
  //   const latest = emails[emails.length - 1]; 
  //   this.emailData.subject = latest.subject;
  //   this.emailData.to = latest.emailTo;
  //   this.emailData.cc = latest.cc;
  //   this.emailData.date = latest.createdDtm;
  //   this.emailData.content = latest.body;
  //   this.emailData.insurenceGenId = this.rowData.insuranceClaimId;
  //   this.emailData.referenceNo = this.rowData.referenceNo;
  //   this.emailData.companyGenId = this.rowData.companyGenId;
  //   this.emailData.templateName = latest.templateName;
  // }
  // else{
  
    try {
    const res: any = await firstValueFrom(
      this.service.postService(this.apiConstant.Get_Docunment_template, this.emailData)
    );

    if (res && res.httpStatus === 'OK') {
      this.emailData.subject = res.data.subject;
      this.emailData.content = res.data.body;
      this.emailData.templateName = res.data.templateName;
      console.log('document email template', this.emailData);
    }

  } catch (error) {
    console.error('Error in fetching document email ', error);
  }
  // }

  reminders = emails; 

  console.log('Reminders:', reminders);
}

if(stage.name === 'Submit Mail') {
  const emails: any[] = this.emailHistroy.filter(e => e.templateName === 'Survey Wizard Final Submission Email');

  // if (emails.length > 0) {
  //   const latest = emails[emails.length - 1]; 
  //   this.emailData.subject = latest.subject;
  //   this.emailData.to = latest.emailTo;
  //   this.emailData.cc = latest.cc;
  //   this.emailData.date = latest.createdDtm;
  //   this.emailData.content = latest.body;
  //   this.emailData.insurenceGenId = this.rowData.insuranceClaimId;
  //   this.emailData.referenceNo = this.rowData.referenceNo;
  //   this.emailData.companyGenId = this.rowData.companyGenId;
  //   this.emailData.templateName = latest.templateName;
  // }
  // else{
    try {
    const res: any = await firstValueFrom(
      this.service.postService(this.apiConstant.Get_Final_Submit_template, this.emailData)
    );

    if (res && res.httpStatus === 'OK') {
      this.emailData.subject = res.data.subject;
      this.emailData.content = res.data.body;
      this.emailData.templateName = res.data.templateName;
      this.emailData.docUUIDList = res.data.docUUIDList || [];

      console.log('final submit template', this.emailData);
    }

  } catch (error) {
    console.error('Error in fetching document email ', error);
  }
  // }

  reminders = emails; 

  console.log('Reminders:', reminders);
}
if(stage.name === 'Consent Mail') {
  const emails: any[] = this.emailHistroy.filter(e => e.templateName === 'Assessment Submission Email');

  // if (emails.length > 0) {
  //   const latest = emails[emails.length - 1]; 
  //   this.emailData.subject = latest.subject;
  //   this.emailData.to = latest.emailTo;
  //   this.emailData.cc = latest.cc;
  //   this.emailData.date = latest.createdDtm;
  //   this.emailData.content = latest.body;
  //   this.emailData.insurenceGenId = this.rowData.insuranceClaimId;
  //   this.emailData.referenceNo = this.rowData.referenceNo;
  //   this.emailData.companyGenId = this.rowData.companyGenId;
  //   this.emailData.templateName = latest.templateName;
  // }
  // else{
    try {
    const res: any = await firstValueFrom(
      this.service.postService(this.apiConstant.Get_Assessment_Submit_template, this.emailData)
    );

    if (res && res.httpStatus === 'OK') {
      this.emailData.subject = res.data.subject;
      this.emailData.content = res.data.body;
      this.emailData.templateName = res.data.templateName;
      this.emailData.docUUIDList = res.data.docUUIDList || [];

      console.log('Assessment Submission Email', this.emailData);
    }

  } catch (error) {
    console.error('Error in fetching Assessment Submission Email ', error);
  }
  // }

  reminders = emails; 

  console.log('Reminders:', reminders);
}

  const dialogRef = this.dialog.open(EmailDialogComponent, {
  width: '80vw',
  height: '90vh',
  position: { top: '20px', bottom: '20px' },
  data: { ...this.emailData, reminders }
});

dialogRef.afterClosed().subscribe(result => {
  if (result?.refresh) {
    this.getEmailHistory(); 
  }
});
}


  private getEmailHistory() {
    const request = `${this.rowData?.referenceNo}`;
    this.service.getService(this.apiConstant.Get_Email_History, request).subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.emailHistroy = res.data || [];
          this.emailHistroy.forEach((email: any) => {
            // email.date = new Date(email.date).toLocaleDateString('en-US'); // Format date as needed

            if( email.templateName === 'Intimation Email') {
              this.stages.forEach(stage => {
                if (stage.name === 'Confirmation Mail (Ref. ID)') {
                  stage.status = email.status==="success" ? 'YES' : 'NO';
                  if (stage.date ==='-' || new Date(email.createdDtm) > new Date(stage.date)) {
                        stage.date = this.datePipe.transform(email.createdDtm, 'dd/MM/yyyy') ?? '';
                    }
                }
              });
            }

            if( email.templateName === 'Documents Requirement') {
              this.stages.forEach(stage => {
                if (stage.name === 'Papers Pending Mail') {
                  stage.status = email.status==="success" ? 'YES' : 'NO';
                    if (stage.date ==='-' || new Date(email.createdDtm) > new Date(stage.date)) {
                     stage.date = this.datePipe.transform(email.createdDtm, 'dd/MM/yyyy') ?? '';
                    }
                }
              });
              
            }
             if( email.templateName === 'Survey Wizard Final Submission Email') {
              this.stages.forEach(stage => {
                if (stage.name === 'Submit Mail') {
                  stage.status = email.status==="success" ? 'YES' : 'NO';
                   if (stage.date ==='-' || new Date(email.createdDtm) > new Date(stage.date)) {
                      stage.date = this.datePipe.transform(email.createdDtm, 'dd/MM/yyyy') ?? '';
                    }
                   
                }
              });
              
            }
            if( email.templateName === 'Assessment Submission Email') {
              this.stages.forEach(stage => {
                if (stage.name === 'Consent Mail') {
                  stage.status = email.status==="success" ? 'YES' : 'NO';
                   if (stage.date ==='-' || new Date(email.createdDtm) > new Date(stage.date)) {
                      stage.date = this.datePipe.transform(email.createdDtm, 'dd/MM/yyyy') ?? '';
                    }
                   
                }
              });
              
            }

          });
          console.log('stage:', this.stages);
          console.log('Email history:', this.emailHistroy);
          
        } else {
          console.warn('No data received from API. Setting default values.');
        }
      },
      error: (error) => {
        console.error('Error fetching emmail history', error);
      },
    });
  }

  get whatsappLink(): string {
  if (!this.generatedSurveyLink) return '#';
  const encodedLink = encodeURIComponent(this.generatedSurveyLink);
  
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  return isMobile
    ? `https://wa.me/?text=${encodedLink}`
    : `https://web.whatsapp.com/send?text=${encodedLink}`;
}

openWhatsApp() {
  window.open(this.whatsappLink, '_blank');
}

openPhotoWizardView() {

  const url = this.getPhotoWizardLink();

  console.log("PhotoWizard URL:", url);

  window.open(url, "_blank");
}

saveLinksToDB() {

  if (!this.rowData || !this.generatedSurveyLink) return;

  const payload = {
    referenceNo: this.rowData.referenceNo,
    surveyLink: this.generatedSurveyLink,
    photoWizardLink: this.getPhotoWizardLink()
  };

  this.service.postService(this.apiConstant.Save_Survey_Links, payload)
    .subscribe({
      next: (res: any) => {
        console.log("Links saved successfully", res);
      },
      error: (err) => {
        console.error("Error saving links", err);
      }
    });
}
getPhotoWizardLink(): string {

  if (!this.rowData) return'';

  const baseUrl = this.apiConstant.reactApplicationLink; 
  // => https://motosurvey.in/misc/

  const url =
    `${baseUrl}photowizardView` +
    `?assetNumber=${encodeURIComponent(this.rowData.asset || '')}` +
    `&companyGenId=${encodeURIComponent(this.rowData.companyGenId || '')}` +
    `&referenceNo=${encodeURIComponent(this.rowData.referenceNo || '')}` +
    `&insuranceGenId=${encodeURIComponent(this.rowData.insuranceGenId || this.rowData.insuranceClaimId || '')}` +
    `&applicationType=motor`;

  return url;
}

openCancelConfirm() {
  const refNo = this.rowData?.referenceNo;
   const status = this.rowData?.status;
  const dialogRef = this.dialog.open(ConfirmDialogComponent, {
    width: '400px',
    data: {
      action: `cancel reference number `,
      isCancel: true ,
      referenceNo: refNo,
      status: status 
    }
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result === true) { // ✅ YES click
      this.cancelRequest();
    }
  });
}
cancelRequest() {
  if (!this.rowData) return;

  const payload = {
    referenceNo: this.rowData.referenceNo,
    companyGenId: this.rowData.companyGenId,
    description: "Case Cancelled",
    roleId: localStorage.getItem('roleId'),
    userName: localStorage.getItem('userName')
  };

  this.service.postService(this.apiConstant.Cancel_Request, payload)
    .subscribe({
      next: (res: any) => {

        this.rowData.currentStatus = 'Case Cancelled';

        this.dialog.open(ConfirmDialogComponent, {
          data: {
            action: 'success',
            message: `Reference No: ${this.rowData.referenceNo}\n\nRequest cancelled successfully.`
          }
        });

      },
      error: (err) => {
        this.dialog.open(ConfirmDialogComponent, {
          data: {
            action: 'error',
            message: 'Failed to cancel request. Please try again.'
          }
        });

      }
    });
}
isCancelled(): boolean {
  return (
    this.rowData?.currentStatus === 'Case Cancelled' ||
    this.rowData?.currentStatus === 'CANCELLED' ||
    this.rowData?.currentStatus === 30   // agar id aa rahi ho
  );
}
canShowCancelButton(): boolean {
  const roleId = localStorage.getItem('roleId');

  if (!roleId) return false;

  // convert string to array
  const roles = roleId.split(',');

  return roles.includes('001');
}
}
