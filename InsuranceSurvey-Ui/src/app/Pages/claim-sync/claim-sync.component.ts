import { HttpClient } from '@angular/common/http';
import { Component, TemplateRef, ViewChild ,OnInit} from '@angular/core';
import { API_PATH } from 'src/environment/api-constant';
import { MatDialog } from '@angular/material/dialog';
import { Router,ActivatedRoute } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, map, Observable, of } from 'rxjs';
import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-claim-sync',
  templateUrl: './claim-sync.component.html',
  styleUrls: ['./claim-sync.component.scss'],
})
export class ClaimSyncComponent implements OnInit{
  selectedCompany: any = '';
  claimId: string = '';
  claimData: any = null;
  isLoading: boolean = false;
  invalidClaimId: boolean = false;

  filteredInsurers: any[] = [];

  referenceNo: string = '';
  routeReferenceNo: string = '';
  claimForm!: FormGroup;
  insurerGenId: number = 0;

  @ViewChild('createClaimDialog') createClaimDialog!: TemplateRef<any>;
  @ViewChild('invalidClaimDialog') invalidClaimDialog!: TemplateRef<any>;
  @ViewChild('confirmCreateDialog') confirmCreateDialog!: TemplateRef<any>;

  apiConstant = API_PATH;

  constructor(
    private http: HttpClient,
    private router: Router,
    public dialog: MatDialog,
    private service: CommonService,
    private snackBar: MatSnackBar,
    private route: ActivatedRoute,
    private fb: FormBuilder
  ) {}

  ngOnInit() {
  this.route.queryParams.subscribe(params => {
     this.claimForm = this.fb.group({
    claimNo: ['', {
      validators: [Validators.required],
      asyncValidators: [this.claimNoDuplicateValidator()],
      updateOn: 'blur'
    }]
  });
    const insurerName = params['insurerName'] || '';
    const abbreviation = params['insurerAbbreviation'] || '';
    this.routeReferenceNo = params['referenceNo'] || '';
    this.insurerGenId = params['insurerGenId'] || 0;
      this.selectedCompany = {
      abbreviation: abbreviation,
      insurer: insurerName
    };
  });
}
  // ==============================
  // 1. FETCH INSURER
  // ==============================
  fetchInsurerAbbreviationData(abbreviation: string): void {
    if (!abbreviation || typeof abbreviation !== 'string') {
      return; // 🔥 prevent object call
    }
    this.selectedCompany = null; // Clear previous selection

    this.service
      .getService(this.apiConstant.Basic_Abbreviation, abbreviation)
      .subscribe({
        next: (res: any) => {
          this.filteredInsurers = res?.data || [];
        },
        error: () => {
          this.filteredInsurers = [];
        },
      });
  }

  // ==============================
  // 2. FETCH CLAIM DETAILS
  // ==============================
  onSyncAndFetch() {
    if (!this.claimForm.get('claimNo')?.value || !this.selectedCompany) {
      this.dialog.open(this.invalidClaimDialog);
      return;
    }

    this.isLoading = true;

    const accessBy = localStorage.getItem('userName');
    const companyGenId = localStorage.getItem('companyGenId');
    const company = this.selectedCompany?.abbreviation;

    const url =
      `${this.apiConstant.View_Claim_Details}` +
      `claimNo=${this.claimForm.get('claimNo')?.value}` +
      `&accessBy=${accessBy}` +
      `&companyGenId=${companyGenId}` +
      `&company=${company}`;

    this.http.get(url).subscribe({
      next: (res: any) => {
        const data = res?.data?.claimFetchDetail;

        const isEmpty =
          !data ||
          Object.values(data).every((val) => val === '' || val === null);

        if (isEmpty) {
          this.claimData = null;
          this.dialog.open(this.invalidClaimDialog);
          this.isLoading = false;
          return;
        }

        this.claimData = data;
        this.isLoading = false;
      },

      error: () => {
        this.dialog.open(this.invalidClaimDialog);
        this.isLoading = false;
      },
    });
  }

  // ==============================
  // 3. CREATE CLAIM API
  // ==============================
  confirmAndProceed() {
    // Close the "Are you sure?" dialog first
    this.dialog.closeAll();

    const accessBy = localStorage.getItem('userName');
    const companyGenId = localStorage.getItem('companyGenId');
    const company = this.selectedCompany?.abbreviation;

    let url =
      `${this.apiConstant.Create_Claim_Request}` +
      `claimNo=${this.claimForm.get('claimNo')?.value}` +
      `&accessBy=${accessBy}` +
      `&companyGenId=${companyGenId}` +
      `&company=${company}`;

      if(this.routeReferenceNo && this.referenceNo!==''){
        url += `&insurenceGenId=${this.insurerGenId}&insurer=${this.selectedCompany?.insurer}}`;
         this.service.postService(this.apiConstant.orientalCLaimSave, url).subscribe(
        (response) => {
          this.openConfirmationPopup('success', 'Oriental Data Synced Successfully');
          this.router.navigate(['/Basic_view/' + this.insurerGenId]);
        },
        (error) => {
          console.error('Update Error:', error);
          this.openConfirmationPopup('error', error?.message || 'Failed to sync Oriental data. Please try again.');
        }
      );
      }else{
      this.http.get(url).subscribe({
            next: (res: any) => {
              this.referenceNo = res?.data?.referenceNo;
              // Now open the SUCCESS popup
              this.dialog.open(this.createClaimDialog, {
                width: '500px',
              });
            },
            error: (err) => {
              console.error('ERROR:', err);
              this.showErrorMessage('Failed to create claim. Please try again.');
            },
          });
      }

   
  }

  // --------------------------------
  // 4. CHECK CLAIM STATUS
  // --------------------------------
  isClaimActionable(): boolean {
    return this.claimData && this.claimData.claimStatus !== 'A';
  }

  // --------------------------------
  // 5.OPEN CREATE CLAIM POPUP
  // --------------------------------
  openCreateClaimPopup() {
    this.dialog.open(this.createClaimDialog, {
      width: '500px',
    });
  }

  createClaim() {
    this.dialog.open(this.confirmCreateDialog, {
      width: '400px',
    });
  }
  // --------------------------------
  // 6.OPEN error POPUP (snackbar fallback)
  // --------------------------------
  showErrorMessage(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['error-snackbar'],
    });
  }

  onInsurerSelected(insurer: any) {
    this.selectedCompany = insurer; 
  }

  // ==============================
  // 7. REDIRECT TO DASHBOARD
  // ==============================
  goToDashboard() {
    this.dialog.closeAll();

    this.router.navigate(['/dashboard']);
  }
  displayInsurer(insurer: any): string {
  return insurer ? insurer.abbreviation : '';
}

 claimNoDuplicateValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) {
        return of(null); // skip if empty
      }

      const request = control.value;

      return this.service.getService(this.apiConstant.checkDuplicateBasicDetails, request).pipe(
        map((res: any) => {
          return res?.httpStatus !== 'OK' ? { duplicateClaimNo: 'Claim ID already exists in Survey Master' } : null;
        }),
        catchError(() => of(null))
      );
    };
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
