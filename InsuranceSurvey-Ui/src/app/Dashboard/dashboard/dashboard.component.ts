import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { APP_CONSTANTS } from 'src/app/Constants/app-constant';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { appendReactAuth } from '../../utils/react-auth.util';
import { appendReactSessionParams } from 'src/app/service/react-session';
import * as XLSX from 'xlsx';
import { LiveMeetingService } from 'src/app/service/live-meeting.service';//abhi
import { MatSnackBar } from '@angular/material/snack-bar';//abhi

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = [
    'sNo',
    'creatingDate',
    'referenceNo',
    'department',
    'insurerAbbreviation',
    'deputingOfficeName',
    'category',
    'policyNo',
    'tat',
    'asset',
    'dateOfloss',
    'insuredName',
    'surveyLocationName',
    'branch',
    //Change -- Aman -- Start 
    'createdBy',
    'assignTo',
    'status',
    'docSubmitted',
    'actions',
    //Change -- Aman -- End
  ];
  dataSource = new MatTableDataSource<any>();
  pageSize: number = 50; // Default page size

  @ViewChild(MatPaginator, { static: false }) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort!: MatSort;

  selectedItems: string[] = [];
  userName: any;
  fullName: any;
  companyGenId: any;
  role: any;
  apiConstant = API_PATH;
  appConstant = APP_CONSTANTS;
  services: string[] = [];
  dashboardData: any[] = [];
  insurenceGenId: any;
  surveyType: any;
  searchControl = new FormControl('');
  sidebarOpen = false;
  isDarkTheme = false;
  dashboardDatas: any;
  totalCreatedCases: number = 120;
  pendingCases: number = 36;
  totalCaseTypes: number = 4;
  generatedSurveyLink: any;
  selectedRowData: any;
  isSharePanelOpen: boolean = false;
  // Live Stream - Start
isLiveMeetingPopupOpen: boolean = false;
meetingName: string = '';
meetingLink: string = '';
meetingCreated: boolean = false;
isLiveMeetingMinimized: boolean = false;
isMeetingLinkCopied: boolean = false;
// Live Stream - End
  // Change -- Aman -- Start
  roleId: any;
  dashboardDataRange: any;
  dashboardTabCount: number = 0;
  selectedBranchId: any = null;
  caseType: any = 'all';
  branchIdList: any[] = [{ branchGenId: null, branchName: 'all' }]; // Initialize with "All"
  selectedBranch: any = null; // Property to bind to mat-select
  creditBalance: any;
  creditUsed: any;
  creditAssigned: any;
  viewCredit: boolean = false;
  // Change -- Aman -- End

  statusHints: { status: string, colorClass: string, description: string }[] = [
    { status: 'Policy Details Filled', colorClass: 'status-policy-details', description: 'Policy details have been completed.' },
    { status: 'Vehicle Details Filled', colorClass: 'status-vehicle-details', description: 'Vehicle particulars have been filled.' },
    { status: 'Driver Details Filled', colorClass: 'status-driver-details', description: 'Driver particulars have been completed.' },
    { status: 'Loss Details Filled', colorClass: 'status-loss-details', description: 'Loss details have been filled.' },
    { status: 'Damage Details Filled', colorClass: 'status-damage-details', description: 'Damage details have been completed.' },
    { status: 'Conclusion Uploaded', colorClass: 'status-conclusion-uploaded', description: 'Conclusion has been uploaded.' },
    { status: 'Final Conclusion Uploaded', colorClass: 'status-final-conclusion', description: 'Final conclusion has been uploaded.' }
  ];

  totalItems: number = 0;
  constructor(private router: Router, private service: CommonService, private dialog: MatDialog,private liveMeetingService: LiveMeetingService, private snackBar: MatSnackBar) { }

  ngOnInit(): void {
    this.insurenceGenId = localStorage.getItem('insurenceGenId');

    // Change -- Aman -- Start -- 03-09-2025
    // this.searchControl.valueChanges.subscribe(value => {
    //   this.applyFilter(value);
    // });
    // Change -- Aman -- End -- 03-09-2025
    this.userName = localStorage.getItem('userName');
    this.fullName = localStorage.getItem('fullName');
    this.companyGenId = localStorage.getItem('companyGenId');
    this.role = localStorage.getItem('role');

    this.creditDetails();

    this.services = localStorage.getItem('service')?.split(',') || [];

    // Change -- Aman -- Start
    this.roleId = (localStorage.getItem('roleId') || '').split(',').map(id => id.trim());
    // Change -- Aman -- End

    this.isDarkTheme = localStorage.getItem('theme') === 'dark';
    const savedPageSize = localStorage.getItem('pageSize');
    this.pageSize = savedPageSize ? +savedPageSize : 50;

    // Change -- Aman -- Start
    this.dashboardDataRange = [this.dashboardTabCount, this.dashboardTabCount + this.pageSize];

    this.dashboardTotalRequestStatus(this.branchIdList[0].branchGenId);

    this.getBranchList(this.companyGenId, this.dashboardDataRange);
    // Change -- Aman -- End

  }


  // Change -- Aman -- Start -- 28-08-25
  applyFilter(searchText: string | null) {
    if (searchText === "") {
      this.DashboardData(this.selectedBranchId, this.dashboardDataRange, this.caseType);
    } else {
      const request = 'userSurveyorLoginId=' + this.userName + '&companyRegGenId=' + this.companyGenId + '&roleId=' + this.roleId + '&branchId=' + this.selectedBranchId + "&searchText=" + searchText;

      this.service.getService(this.apiConstant.getAllDashboardDataBySearch, request).subscribe({
        next: async (res: any) => {
          console.log('API Response:', res);
          this.dataSource.data = res?.data || [];
          this.totalItems = res.data?.length || 0;

          if (this.paginator) {
            this.paginator.length = this.totalItems;
          }
        },
        error: (error) => {
          console.error('Error fetching claim details:', error);
        }
      });
      // const filterValue = (value || '').trim().toLowerCase();
      // this.dataSource.filterPredicate = (data: any, filter: string): boolean => {
      //   return (
      //     (data.asset?.toLowerCase().includes(filter) || false) ||
      //     (data.insuredName?.toLowerCase().includes(filter) || false) ||
      //     (data.referenceNo?.toLowerCase().includes(filter) || false) ||
      //     (data.policyNumber?.toLowerCase().includes(filter) || false) ||
      //     (data.claimNo?.toLowerCase().includes(filter) || false)
      //   );
      // };
      // this.dataSource.filter = filterValue;
    }
  }
  // Change -- Aman -- End -- 28-08-25

  // Change -- Aman -- Start -- 03-09-2025
  clearSearch() {
    this.searchControl.setValue('');
    this.applyFilter(this.searchControl.value);
  }
  // Change -- Aman -- End -- 03-09-2025

  ngAfterViewInit() {
    // this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.paginator.pageSize = this.pageSize;
  }

  DashboardData(branchId: any, dashboardRange: any[], dashboardType: any): void {
    console.log(dashboardRange, "range...." + branchId + " dashboardType.... " + dashboardType);

    const request = 'userSurveyorLoginId=' + this.userName + '&companyRegGenId=' + this.companyGenId + '&roleId=' + this.roleId + '&dashboardRange=' + dashboardRange + '&dashboardType=' + dashboardType + '&branchId=' + branchId;

    this.service.getService(this.apiConstant.Dashboard_Details, request).subscribe({
      next: async (res: any) => {
        console.log('API Response:', res);
        this.dataSource.data = res.data?.data || [];

        this.totalItems = res.data?.totalCount || 0;

        if (this.paginator) {
          this.paginator.length = this.totalItems;
        }
        console.log('Rows:', this.dataSource.data.length);
        console.log('Total:', this.totalItems);
      },
      error: (error) => {
        console.error('Error fetching claim details:', error);
      }
    });
  }

  // Change -- Aman -- Start
  dashboardTotalRequestStatus(branchId: any): void {
    // const request = `?createdBy=${this.userName}`;
    const request = '?userLoginId=' + this.userName + '&companyRegGenId=' + this.companyGenId + '&roleId=' + this.roleId + '&branchId=' + branchId
    this.service.getService(this.apiConstant.Dasboard_Count_Data, request).subscribe({
      next: (response: any) => {
        console.log('Dashboard Count Data:', response);
        this.dashboardDatas = response.data;
      },
      error: (error) => {
        console.error('Error fetching dashboard count:', error);
      },
      complete: () => {
        console.log('Dashboard count API call completed.');
      }
    });
  }
  // Change -- Aman -- End


  onAdjust() {
    console.log('Adjust button clicked');
  }

  onFilterSelected(filterOption: string): void {
    console.log('Selected filter:', filterOption);
  }

  onRefresh(): void {
    console.log('Page is being refreshed.');

    // Change -- Aman -- Start
    this.dashboardTabCount = 0;
    // Reset paginator to first page (if you have a reference to it)
    if (this.paginator) {
      this.paginator.firstPage();
    }
    this.getBranchList(this.companyGenId, this.dashboardDataRange);
    this.dashboardTotalRequestStatus(this.branchIdList[0].branchGenId);
    // Change -- Aman -- End
  }


  calculateTat(closingDate: string, createdDate: string): string {
    const closing = closingDate ? new Date(closingDate) : new Date();
    const created = new Date(createdDate);
    const diffTime = closing.getTime() - created.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 3600 * 24));
    return `${diffDays} day(s)`;
  }

  getRowClass(row: any, index: number): string {
    const status = row.status?.toLowerCase().trim();
    switch (row.currentStatus) {
      case 2:
        if (status === 'policy details filled') return 'status-policy-details';
        break;
      case 3:
        if (status === 'vehicle details filled') return 'status-vehicle-details';
        break;
      case 4:
        if (status === 'driver details filled') return 'status-driver-details';
        break;
      case 5:
        if (status === 'loss details filled') return 'status-loss-details';
        break;
      case 6:
        if (status === 'damage details filled') return 'status-damage-details';
        break;
      case 7:
        if (status === 'conclusion uploaded') return 'status-conclusion-uploaded';
        break;
      case 8:
        if (status === 'final conclusion uploaded') return 'status-final-conclusion';
        break;
    }
    return '';
  }

  //kihore start
  clicked(row: any): void {

    localStorage.setItem('asset', row.asset);
    localStorage.setItem('surveyor', row.surveyor);

    const type = String(row.type || '').toLowerCase();
    const department = String(row.department || '').toUpperCase();
    const isMiscModule =
      ['cattle', 'fire', 'liability', 'marine', 'engineering'].some((value) => type.includes(value)) ||
      ['CATTLE', 'FIRE', 'ENGINEERING', 'LIABILITY', 'MARINE'].includes(department);

    if (isMiscModule) {
      if (row?.insuranceClaimId === undefined || row?.insuranceClaimId === null) {
        console.error('Invalid insuranceClaimId for miscellaneous claim:', row);
        return;
      }
      const encodedRef = encodeURIComponent(row.referenceNo);
      const cattleId = row.insuranceClaimId;


      const fullUrl = appendReactAuth(
        `${this.apiConstant.reactApplicationLink}${encodedRef}?cattleIntimationGenId=${cattleId}`
      );

      console.log("Navigating to Cattle Module:", fullUrl);


      window.open(fullUrl, "_blank", "noopener,noreferrer");
      return;
    }

    if (row?.insuranceClaimId !== undefined && row?.insuranceClaimId !== null) {
      this.router.navigate(['/Basic_view', row.insuranceClaimId]);
    } else {
      console.error('Invalid insuranceClaimId for Motor:', row.insuranceClaimId);
    }
  }
  //kishore end

  transform(value: string, search: string): string {
    if (!search || !value) return value;
    const pattern = search.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
    const regex = new RegExp(pattern, 'gi');
    return value.replace(regex, match => `<mark>${match}</mark>`);
  }

  toggleTheme() {
    this.isDarkTheme = !this.isDarkTheme;
    localStorage.setItem('theme', this.isDarkTheme ? 'dark' : 'light');
  }

  openShareWizard(row: any) {
    this.selectedRowData = row;
    console.log('Selected Row Data:', this.selectedRowData);
    this.isSharePanelOpen = true;
  }

  closeShareWizard() {
    this.isSharePanelOpen = false;
  }
  // Live Stream - Start

openLiveMeetingPopup(): void {
  this.meetingName = '';
  this.meetingLink = '';
  this.meetingCreated = false;
  this.isLiveMeetingPopupOpen = true;
}

closeLiveMeetingPopup(): void {
  this.isLiveMeetingPopupOpen = false;
}

createLiveMeeting(): void {
  if (!this.meetingName.trim()) {
    alert('Please enter meeting name.');
    return;
  }

  const roomId =
    'SM-' + Date.now() + '-' +
    Math.random().toString(36).substring(2, 8);

  this.meetingLink =
    `${window.location.origin}/live-meeting/${roomId}`;

  this.meetingCreated = true;
  // this.isLiveMeetingPopupOpen = false;
  this.isLiveMeetingMinimized = false;

  this.liveMeetingService.startMeeting(
    this.meetingName,
    this.meetingLink
  );

  console.log('Meeting Link:', this.meetingLink);
}

copyMeetingLink(): void {
  if (!this.meetingLink) return;

  navigator.clipboard.writeText(this.meetingLink)
    .then(() => {
      this.isMeetingLinkCopied = true;

      setTimeout(() => {
        this.isMeetingLinkCopied = false;
      }, 2500);
    })
    .catch(() => {
      this.isMeetingLinkCopied = false;
    });
}

shareMeetingOnWhatsApp(): void {
  if (!this.meetingLink) return;

  const message =
    `Join my Live Meeting: ${this.meetingName}\n${this.meetingLink}`;

  window.open(
    `https://wa.me/?text=${encodeURIComponent(message)}`,
    '_blank'
  );
}

// Live Stream - End

  navigateToSettings() {
    this.router.navigate(['/settings']);
  }

  navigateToProfile() {
    this.router.navigate(['/profile']);
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }


  // Change -- Aman -- Start
  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    localStorage.setItem('pageSize', this.pageSize.toString());

    // Calculate total pages
    const totalPages = Math.ceil(this.totalItems / event.pageSize);

    const currentPage = event.pageIndex + 1;

    console.log(`${currentPage} of ${totalPages}`);

    // Change -- Aman -- Start
    this.dashboardTabCount = event.pageIndex * this.pageSize;
    this.dashboardDataRange = [this.dashboardTabCount, this.dashboardTabCount + this.pageSize];
    console.log(this.dashboardDataRange);

    if (this.caseType === 'today') {
      this.todayCase();
    } else {
      this.DashboardData(this.selectedBranchId, this.dashboardDataRange, this.caseType);
    }
    // Change -- Aman -- End
  }

  showActions(element: any) {
    element.showActions = true;
    this.dataSource._updateChangeSubscription();
  }

  hideActions(element: any) {
    element.showActions = false;
    this.dataSource._updateChangeSubscription();
  }

  // Change -- Aman -- Start - 28-08-25
  exportData: any;
  exportToExcel() {
    const dashboardRange = [0, this.dashboardDatas.all_count];

    const request = 'userSurveyorLoginId=' + this.userName + '&companyRegGenId=' + this.companyGenId + '&roleId=' + this.roleId + '&dashboardRange=' + dashboardRange + '&dashboardType=' + 'all' + '&branchId=' + this.selectedBranchId;

    this.service.getService(this.apiConstant.Dashboard_Details, request).subscribe({
      next: async (res: any) => {
        console.log('Export API Response:', res);
        if (!res || !res.data.data || res.data.data.length === 0) {
          alert('No data available to export.');
          return;
        }

        const dashboardItems = res.data.data;

        // const subApiPromises = dashboardItems.map((item: any) => {
        //   const subRequest = `${this.companyGenId}&insurenceGenId=${item.insuranceClaimId}&workedByUserId=${this.userName}`;
        //   return this.service.getService(this.apiConstant.View_Survey_Wizard_save_Details, subRequest).toPromise()
        //     .then((subRes: any) => {
        //       return subRes?.data ?? null;
        //     })
        //     .catch((err) => {
        //       console.error(`Error in sub-API for Claim ID ${item.insuranceClaimId}:`, err);
        //       return null;
        //     });
        // });

        // const allSubData = (await Promise.all(subApiPromises)).filter(data => data !== null);

        // Define the fields to include in the Excel, matching the provided Excel structure
        const fieldsToInclude = [
          'S.No',
          'Created on',
          'Ref. No.',
          'Survey Type',
          'Loss Date',
          'Intimation Date',
          'Tat',
          'Current Status',
          'Insurer',
          'Category',
          'Deputing Office',
          'Underwriting Office',
          'Policy No.',
          'Claim No.',
          'VehicleNo.',
          'Insured Name',
          'Insured Contact No.',
          'Garare Name', // Using typo as per provided Excel
          'Garage Contact No.',
          'Submit Date',
          'Assessed Amount',
          'Branch Name',
          'Surveyor',
          'Back Officer'
        ];

        // Mapping of Excel column names to API field names
        const fieldMapping: { [key: string]: string } = {
          'Created on': 'createdDate',
          'Ref. No.': 'referenceNo',
          'Survey Type': 'surveyType',
          'Loss Date': 'dateOfloss',
          'Category': 'vehicleType',
          'Intimation Date': 'dateOfIntimation',
          'Tat': 'tat', // Placeholder; computed in loop
          'Current Status': 'status',
          'Insurer': 'insurerName',
          'Deputing Office': 'deputingOfficeName',
          'Underwriting Office': 'underwritingOfficeName',
          'Policy No.': 'policyNo',
          'Claim No.': 'claimNo',
          'VehicleNo.': 'asset',
          'Insured Name': 'insuredName',
          'Insured Contact No.': 'insuredMobile',
          'Garare Name': 'surveyLocationName',
          'Garage Contact No.': 'surveyLocationMobile',
          'Submit Date': 'updateDate',
          'Assessed Amount': 'estimateAmount',
          'Branch Name': 'branch',
          'Surveyor': 'surveyor',
          'Back Officer': 'officer'
        };

        // Map and format data for Excel
        this.exportData = dashboardItems.map((item: any, index: number) => {
          const result: any = { 'S.No': index + 1 };

          // Map API fields to Excel columns
          Object.keys(fieldMapping).forEach((excelField) => {
            let value;
            if (excelField === 'Tat') {
              // Calculate Tat using calculateTat method
              value = item.updateDate && item.createdDate ? this.calculateTat(item.updateDate, item.createdDate) : '';
            } else {
              const apiField = fieldMapping[excelField];
              value = item[apiField] !== null && item[apiField] !== undefined ? item[apiField] : '';
            }

            // Format date fields
            if (['Created on', 'Loss Date', 'Intimation Date', 'Submit Date'].includes(excelField) && value && !isNaN(Date.parse(value))) {
              value = new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).split('/').join('-');
            }

            // Format numbers (e.g., mobile numbers, amounts)
            if (['Insured Contact No.', 'Garage Contact No.'].includes(excelField) && typeof value === 'number') {
              value = value.toString(); // Ensure mobile numbers are strings
            }
            if (excelField === 'Assessed Amount' && typeof value === 'number') {
              value = value.toFixed(2); // Format amount to 2 decimal places
            }

            result[excelField] = value;
          });

          return result;
        });

        // Generate Excel with styling
        const XLSXUtils = (XLSX as any).utils;
        const XLSXWriteFile = (XLSX as any).writeFile;
        const ws = XLSXUtils.json_to_sheet(this.exportData, { header: fieldsToInclude });

        // Apply header styling: bold, blue background, white text
        fieldsToInclude.forEach((_, index) => {
          const cellRef = XLSXUtils.encode_cell({ r: 0, c: index });
          ws[cellRef].s = {
            font: { bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '0000FF' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        });

        // Apply bold and red text to data in Ref. No., VehicleNo., and Insured Name columns
        const columnsToStyle = ['Ref. No.', 'VehicleNo.', 'Insured Name'];
        const columnIndices = columnsToStyle.map(field => fieldsToInclude.indexOf(field));

        for (let row = 1; row <= this.exportData.length; row++) {
          columnIndices.forEach(colIndex => {
            const cellRef = XLSXUtils.encode_cell({ r: row, c: colIndex });
            if (ws[cellRef]) {
              ws[cellRef].s = {
                font: { bold: true, color: { rgb: 'FF0000' } },
                alignment: { horizontal: 'left', vertical: 'center' }
              };
            }
          });
        }

        // Set column widths (approximate, based on content)
        ws['!cols'] = fieldsToInclude.map((field, index) => {
          if (field === 'Ref. No.') return { wch: 20 };
          if (field === 'Insured Name' || field === 'Garare Name') return { wch: 25 };
          if (field === 'Current Status' || field === 'Insurer') return { wch: 22 };
          return { wch: 15 };
        });

        const wb = XLSXUtils.book_new();
        XLSXUtils.book_append_sheet(wb, ws, 'Survey Wizard Data');
        XLSXWriteFile(wb, `SurveyWizard_${new Date().toISOString().split('T')[0]}.xlsx`);
      },
      error: (error) => {
        console.error('Error fetching Dashboard Details:', error);
        alert('Failed to fetch data for export. Please try again.');
      }
    });
  }
  // Change -- Aman -- End - 28-08-25

  //kishore start
  linkSurveyor(row: any): void {
    if (row.department === 'CATTLE') {
      // Update this if Cattle has a different survey link structure
      this.generatedSurveyLink = `${this.apiConstant.linkUrl}/cattle-survey?referenceNo=${row.referenceNo}&cattleId=${row.insuranceClaimId}`;
    } else {
      this.generatedSurveyLink = `${this.apiConstant.linkUrl}/survey?vehicleNumber=${row.asset}&companyGenId=${this.companyGenId}&referenceNo=${row.referenceNo}&insuranceGenId=${row.insuranceClaimId}`;
    }
    console.log('Link Request:', this.generatedSurveyLink);
  }
  //kishore ennd

  // Change -- Aman -- Start 
  /*  getBranchList(companyGenId: string, dashboardRange: any): void {
     const request = `${companyGenId}&branchName=${''}`;
     this.service.getService(this.apiConstant.Get_Branch_Details, request).subscribe(
       (response: any) => {
         if (response.httpStatus === 'OK') {
           // Map API response and append to existing branchIdList (preserving "All")
           const apiBranches = response.data.map((item: { branchGenId: any; branchName: any }) => ({
             branchGenId: item.branchGenId,
             branchName: item.branchName
           }));
           this.branchIdList = [{ branchGenId: null, branchName: 'Select Branch -- All' }, ...apiBranches];
           this.selectedBranch = this.branchIdList[0]; // Ensure "All" remains selected
           console.log('Branch List:', this.branchIdList);
 
 
           // Change -- Aman -- Start
           this.DashboardData(this.branchIdList[0].branchGenId, dashboardRange, 'all');
           // Change -- Aman -- End
 
         }
         if (response.httpStatus === 'NO_CONTENT') {
           // Keep only "All" option if no data is returned
           this.branchIdList = [{ branchGenId: null, branchName: 'all' }];
           this.selectedBranch = this.branchIdList[0]; // Ensure "All" is selected
           this.openConfirmationPopup('warning', 'No Branch Register for this company, Please register a branch.');
           console.log('no branch data found');
         }
       },
       (error) => {
         // Keep only "All" option on error
         this.branchIdList = [{ branchGenId: null, branchName: 'all' }];
         this.selectedBranch = this.branchIdList[0]; // Ensure "All" is selected
         this.openConfirmationPopup('error', 'Issue in branch API.');
       }
     );
   } */
  getBranchList(companyGenId: string, dashboardRange: any): void {
    const request = `${companyGenId}&branchName=${''}`;
    this.service.getService(this.apiConstant.Get_Branch_Details, request).subscribe(
      (response: any) => {
        if (response.httpStatus === 'OK') {
          // Map API response and append to existing branchIdList (preserving "All")
          const apiBranches = response.data.map((item: { branchGenId: any; branchName: any }) => ({
            branchGenId: item.branchGenId,
            branchName: item.branchName
          }));
          this.branchIdList = [{ branchGenId: null, branchName: 'Select Branch -- All' }, ...apiBranches];
          this.selectedBranch = this.branchIdList[0]; // Ensure "All" remains selected
          console.log('Branch List:', this.branchIdList);

          // Change -- Aman -- Start
          this.DashboardData(this.branchIdList[0].branchGenId, dashboardRange, 'all');
          // Change -- Aman -- End

        }
        if (response.httpStatus === 'NO_CONTENT') {
          // Keep only "All" option if no data is returned
          this.branchIdList = [{ branchGenId: null, branchName: 'all' }];
          this.selectedBranch = this.branchIdList[0]; // Ensure "All" is selected

          // NEW FIX: Role Check
          if (this.role === 'Individual Surveyor' || this.roleId.includes('010')) {
            // It is completely normal for Individual Surveyors to have no branch. Load the table!
            this.DashboardData(null, dashboardRange, 'all');
          } else {
            // Normal companies get the warning if they forgot to add a branch
            this.openConfirmationPopup('warning', 'No Branch Register for this company, Please register a branch.');
          }
          console.log('no branch data found');
        }
      },
      (error) => {
        // Keep only "All" option on error
        this.branchIdList = [{ branchGenId: null, branchName: 'all' }];
        this.selectedBranch = this.branchIdList[0]; // Ensure "All" is selected
        this.openConfirmationPopup('error', 'Issue in branch API.');
      }
    );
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


  onBranchChange(event: any): void {
    const selectedBranch = event.value;
    console.log("selectedBranch", selectedBranch);

    // Change -- Aman -- Start
    this.dashboardTabCount = 0;
    // Reset paginator to first page (if you have a reference to it)
    if (this.paginator) {
      this.paginator.firstPage();
    }

    this.selectedBranchId = selectedBranch.branchGenId;

    this.dashboardTotalRequestStatus(selectedBranch.branchGenId);

    this.DashboardData(selectedBranch.branchGenId, this.dashboardDataRange, this.caseType);
    // Change -- Aman -- End
  }

  // Change -- Aman -- Start
  filterCases(dashboardType: string): void {
    this.caseType = dashboardType;
    this.dashboardTabCount = 0;
    this.dashboardDataRange = [0, this.pageSize];

    if (this.paginator) {
      this.paginator.firstPage();
    }
    this.DashboardData(this.selectedBranchId, this.dashboardDataRange, dashboardType);
  }

  goToClaimSync(): void {
    this.router.navigate(['/claim-sync']);
  }


  todayCase() {
    this.caseType = "today";
    const request = 'userSurveyorLoginId=' + this.userName + '&companyRegGenId=' + this.companyGenId + '&roleId=' + this.roleId + '&dashboardRange=' + this.dashboardDataRange + '&branchId=' + this.selectedBranchId;

    this.service.getService(this.apiConstant.ToadyDashboardData, request).subscribe({
      next: async (res: any) => {
        console.log('API Response:', res);
        this.dataSource.data = res?.data || [];
        this.totalItems = res.data?.length || 0;
        this.dashboardTabCount = 0;
        this.dashboardDataRange = [0, this.pageSize];

        if (this.paginator) {
          this.paginator.firstPage(); // ⭐ UI reset
        }
        if (this.paginator) {
          this.paginator.length = this.totalItems;
        }
      },
      error: (error) => {
        console.error('Error fetching claim details:', error);
      }
    });
  }

  // Change -- Aman -- End 

  //   creditDetails() {
  //   this.service
  //     .getService(this.apiConstant.Get_Credit_Details, this.companyGenId)
  //     .subscribe((res: any) => {
  //        if (res.data.usedCredit != null && res.data.assignedCredit != null) {
  //          this.viewCredit = true;
  //          this.creditUsed = res.data.usedCredit;
  //          this.creditAssigned = res.data.assignedCredit;
  //          localStorage.setItem('creditUsed', res.data.usedCredit);
  //          localStorage.setItem('creditAssigned', res.data.assignedCredit);

  //          this.creditBalance = Math.max( 0,(Number(this.creditAssigned) || 0) -(Number(this.creditUsed)||0));
  //       //this.creditBalance = 0;
  //        if (this.creditBalance <= 0) {
  //         this.openCreditPopup();
  //       }
  //        }
  //     });
  // }
  creditDetails() {

    this.service
      .getService(
        this.apiConstant.Get_Credit_History + this.companyGenId
      )
      .subscribe((res: any) => {

        const creditHistory = res.data || [];

        // Total Assigned
        this.creditAssigned = creditHistory.reduce(
          (total: number, item: any) =>
            total + (item.assignedCredit || 0),
          0
        );

        // Total Used
        this.creditUsed = creditHistory.reduce(
          (total: number, item: any) =>
            total + (item.usedCredit || 0),
          0
        );

        // Available
        this.creditBalance =
          this.creditAssigned - this.creditUsed;

        if (this.creditBalance < 0) {
          this.creditBalance = 0;
        }

        console.log('Credit Balance:', this.creditBalance);

        if (this.creditBalance <= 0) {
          this.openCreditPopup();
        }

      });
  }

  openCreditPopup(): void {

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      disableClose: true,
      panelClass: 'custom-dialog-container',
      data: {
        isCreditPopup: true,

        action: 'warning',

        message:
          'Your credit balance is 0. Please add credits to continue creating requests.',
      }
    });

    dialogRef.afterClosed().subscribe((result: any) => {

      if (result === true) {
        this.router.navigate(['/recharge']);
      }

    });

  }

}







