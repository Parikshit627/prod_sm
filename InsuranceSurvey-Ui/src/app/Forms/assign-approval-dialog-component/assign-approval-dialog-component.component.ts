import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';

@Component({
  selector: 'app-assign-approval-dialog-component',
  templateUrl: './assign-approval-dialog-component.component.html',
  styleUrls: ['./assign-approval-dialog-component.component.scss']
})
export class AssignApprovalDialogComponentComponent implements OnInit {

  surveyorList: any[] = [];
  apiConstant = API_PATH;
  assignForm!: FormGroup;

  userId: any;
  companyGenId: any;

  constructor(
    private service: CommonService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private route: Router,
    public dialogRef: MatDialogRef<AssignApprovalDialogComponentComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.userId = localStorage.getItem('userName');
    this.companyGenId = localStorage.getItem('companyGenId');

    this.assignForm = this.fb.group({
      branchId: [this.data.branchId, Validators.required],
      branch: [this.data.branch, Validators.required],
      surveyor: [this.data.surveyor, Validators.required],
      surveyorEmail: [this.data.surveyorEmail, Validators.required],
      companyGenId: [this.companyGenId, Validators.required],
      userId: [this.userId, Validators.required],
      insuranceClaimId: [this.data.insuranceClaimId, Validators.required]
    });

    this.onSurveyorChange();
  }

  onClose(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
  if (this.assignForm.valid) {

    const formData = { ...this.assignForm.value };

    // ✅ Convert object → required format
    formData.surveyor = formData.surveyor?.fullName;
    // OR use:
    // formData.surveyorId = formData.surveyor?.id;

    this.service
      .postService(this.apiConstant.assignForApproval, formData)
      .subscribe(
        (res: any) => {
          if (res.httpStatus === 'OK') {
            this.openConfirmationPopup('success', 'Data Assign successfully.');
            this.onClose();
            this.route.navigate(['/dashboard']);
          } else {
            this.openConfirmationPopup('error', 'Failed to save data. Please try again.');
          }
        },
        (error: any) => {
          console.error('Error during API call:', error);
          this.openConfirmationPopup('error', 'Something went wrong with the API call.');
        }
      );
  }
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

  // Load surveyors for branch
  // onSurveyorChange() {
  //   const request = `${this.data.branchId}&companyGenId=${this.companyGenId}&professionalType=Surveyor`;
  //   this.service.getService(this.apiConstant.Get_Add_User_List, request)
  //     .subscribe((res: any) => {
  //       this.surveyorList = res.data || [];
  //       console.log('Surveyor List:', this.surveyorList);
  //       // }
  //     });
  // }
  onSurveyorChange() {
  const request = `${this.data.branchId}&companyGenId=${this.companyGenId}&professionalType=Surveyor`;

  this.service.getService(this.apiConstant.Get_Add_User_List, request)
    .subscribe((res: any) => {

      this.surveyorList = res.data || [];
      console.log('Surveyor List:', this.surveyorList);

      // Find the surveyor whose email matches the one already in the form
      const selectedSurveyor = this.surveyorList.find(
        (s: any) => s.emailId === this.assignForm.get('surveyorEmail')?.value
      );

      // Set dropdown default value
      if (selectedSurveyor) {
        this.assignForm.patchValue({
          surveyor: selectedSurveyor
        });
      }

    });
}


  // Update email when surveyor changes
  onSurveyorSelected(selectedSurveyor: any) {
    if (selectedSurveyor) {
      this.assignForm.patchValue({
       surveyor: selectedSurveyor,
        // surveyorEmail: selectedSurveyor.emailId
        surveyorEmail: selectedSurveyor.emailId
      });
    }
  }
  compareSurveyor(s1: any, s2: any): boolean {
  return s1 && s2 ? s1.emailId === s2.emailId : s1 === s2;
}
}
