import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatSort } from '@angular/material/sort';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-motor-dashboard',
  templateUrl: './motor-dashboard.component.html',
  styleUrls: ['./motor-dashboard.component.scss']
})
export class MotorDashboardComponent implements OnInit, AfterViewInit {

  displayedColumns: string[] = [
    'sno',
    'intimationOn',
    'refNo',
    'insurer',
    'policyNo',
    'claimNo',
    'deputingOffice',
    'vehicleType',
    'vehicleNo',
    'insured',
    'workshop',
    'surveyor',
    'branch',
    'staff',
    'closeOn',
    'actions'
  ];
  userName: any;
  companyGenId: any;
  role: any;
  apiConstant = API_PATH;
  searchText: string = '';
  searchControl = new FormControl('');
  // Change -- Aman -- Start
  roleId: any;
  dashboardTabCount: number = 0;
  dashboardDataRange: any;
  dashboardDatas: any;
  //kishore start
  selectedBranchId: any = null;
  caseType: any = 'all';
  branchIdList: any[] = [{ branchGenId: null, branchName: 'Select Branch -- All' }];
  selectedBranch: any = null;
  creditBalance: any;
  creditUsed: any;
  creditAssigned: any;
  viewCredit: boolean = false;
  totalItems: number = 0;

  // kishore end

  generatedSurveyLink: any;
  selectedRowData: any;
  isSharePanelOpen: boolean = false;

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(private router: Router, private service: CommonService, private dialog: MatDialog) {}

  ngOnInit(): void { 
    this.userName = localStorage.getItem('userName');
    this.companyGenId = localStorage.getItem('companyGenId');
    this.creditDetails();
    this.getBranchList(this.companyGenId);
    this.role = localStorage.getItem('role');
    // Change -- Aman -- Start
    this.roleId = (localStorage.getItem('roleId') || '').split(',').map(id => id.trim());
    const savedPageSize = localStorage.getItem('pageSize');
    this.pageSize = savedPageSize ? +savedPageSize : 50;
    this.dashboardDataRange = [this.dashboardTabCount, this.dashboardTabCount + this.pageSize];
    console.log(this.dashboardDataRange,"dashboard randge");
    this.dashboardTotalRequestStatus(null);
    this.MotorDashboardData(null, this.dashboardDataRange,'all');
// Change -- Aman -- End

    this.setupFilter();
  }

  dataSource = new MatTableDataSource<any>();
  pageSize: number = 50;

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

  // Change -- Aman -- Start
  MotorDashboardData(branchId: any, dashboardRange: any[], dashboardType: any): void {
     const request = this.userName + '&roleId=' + this.roleId + '&companyRegGenId=' + this.companyGenId + '&dashboardRange=' + dashboardRange + '&dashboardType=' + dashboardType + '&branchId=' + branchId;

    // const request = this.userName + '&roleId=' + this.roleId + '&companyRegGenId=' + this.companyGenId;
    // Change -- Aman -End 

    this.service.getService(this.apiConstant.Motor_Dashboard, request).subscribe((res: any) => {
      const dataWithActions = res.data.map((item: any) => ({
        ...item,
        showActions: false
      }));
      this.dataSource.data = dataWithActions;
      this.totalItems = this.dashboardDatas.motor_count;
      /* if (this.paginator) {
        this.paginator.length =
        this.totalItems;} */});
      }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
  }

  setupFilter(): void {
    this.dataSource.filterPredicate = (data: any, filter: string): boolean => {
      const searchText = filter.toLowerCase().trim();
      return (
        (data.referenceNo?.toLowerCase() || '').includes(searchText) ||
        (data.insurerAbbreviation?.toLowerCase() || '').includes(searchText) ||
        (data.policyNo?.toLowerCase() || '').includes(searchText) ||
        (data.claimNo?.toLowerCase() || '').includes(searchText) ||
        (data.asset?.toLowerCase() || '').includes(searchText)
      );
    };
  }
//kishore start
  applyFilter(searchText: string | null) {

  const filterValue = (searchText || '')
    .trim()
    .toLowerCase();

  this.dataSource.filter = filterValue;
}//kishore end
clearSearch() {

  this.searchControl.setValue('');

  this.applyFilter(this.searchControl.value);
}

  onRefresh(): void {

  this.dashboardTabCount = 0;

  if (this.paginator) {
    this.paginator.firstPage();
  }

  this.MotorDashboardData(
    this.selectedBranchId,
    this.dashboardDataRange,
    this.caseType
  );

  this.dashboardTotalRequestStatus(
    this.selectedBranchId
  );
}

  clicked(row: any): void {
    console.log(row, "row");
    this.router.navigate(['/Basic_view', row.insuranceClaimId]);
  }

  toggleActions(element: any): void {
    this.dataSource.data = this.dataSource.data.map((item: any) => ({
      ...item,
      showActions: item === element ? !item.showActions : false
    }));
  }

  showActions(element: any) {
    element.showActions = true;
    this.dataSource._updateChangeSubscription();
  }

  hideActions(element: any) {
    element.showActions = false;
    this.dataSource._updateChangeSubscription();
  }

closeShareWizard() {
  this.isSharePanelOpen = false;
}
//kishore start
linkSurveyor(row: any): void {

  this.generatedSurveyLink =
    `${this.apiConstant.linkUrl}/survey?vehicleNumber=${row.asset}
    &companyGenId=${this.companyGenId}
    &referenceNo=${row.referenceNo}
    &insuranceGenId=${row.insuranceClaimId}`;

  console.log(this.generatedSurveyLink);
}
  openSharePopup(event: Event, row: any) {

  
  event.stopPropagation();

  this.selectedRowData = row;

  this.linkSurveyor(row);

  this.isSharePanelOpen = true;
}
  
  creditDetails() {
  this.service
    .getService(this.apiConstant.Get_Credit_Details, this.companyGenId)
    .subscribe((res: any) => {

      if (res.data.usedCredit != null && res.data.assignedCredit != null) {

        this.viewCredit = true;

        this.creditUsed = res.data.usedCredit;
        this.creditAssigned = res.data.assignedCredit;

        this.creditBalance =
          Math.max(
            0,
            (Number(this.creditAssigned) || 0) -
            (Number(this.creditUsed) || 0)
          );
      }
    });
}

getBranchList(companyGenId: string): void {

  const request = `${companyGenId}&branchName=`;

  this.service.getService(
    this.apiConstant.Get_Branch_Details,
    request
  ).subscribe(

    (response: any) => {

      if (response.httpStatus === 'OK') {

        const apiBranches = response.data.map(
          (item: any) => ({
            branchGenId: item.branchGenId,
            branchName: item.branchName
          })
        );

        this.branchIdList = [
          {
            branchGenId: null,
            branchName: 'Select Branch -- All'
          },
          ...apiBranches
        ];

        this.selectedBranch = this.branchIdList[0];
      }
    }
  );
}

onBranchChange(event: any): void {

  const selectedBranch = event.value;

  this.selectedBranchId =
    selectedBranch.branchGenId;

  this.dashboardTabCount = 0;

  this.dashboardDataRange = [
    0,
    this.pageSize
  ];

  this.MotorDashboardData(
    this.selectedBranchId,
    this.dashboardDataRange,
    this.caseType
  );

  this.dashboardTotalRequestStatus(
    this.selectedBranchId
  );
}
filterCases(dashboardType: string): void {

  this.caseType = dashboardType;

  this.dashboardTabCount = 0;

  this.dashboardDataRange = [
    0,
    this.pageSize
  ];

  this.MotorDashboardData(
    this.selectedBranchId,
    this.dashboardDataRange,
    dashboardType
  );
}

  exportToExcel(): void {
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];
  
  
  const fullRange = [0, this.totalItems];
  const request = this.userName + '&roleId=' + this.roleId + '&companyRegGenId=' + this.companyGenId + 
                  '&dashboardRange=' + fullRange + '&dashboardType=' + this.caseType + '&branchId=' + this.selectedBranchId;

 
  this.service.getService(this.apiConstant.Motor_Dashboard, request).subscribe((res: any) => {
    if (res && res.data) {
      const exportData = res.data.map((item: any, index: number) => ({
        'S.No': index + 1,
        'Intimation On': item.dateOfIntimation ? new Date(item.dateOfIntimation).toLocaleDateString('en-GB') : '',
        'Ref No.': item.referenceNo || '',
        'Insurer': item.insurerAbbreviation || '',
        'Policy No': item.policyNo || '',
        'Claim No': item.claimNo || '',
        'Deputing Office': item.deputingOfficeName || '',
        'Vehicle Type': item.department || '',
        'Vehicle No': item.asset || '',
        'Insured': item.insuredName || '',
        'Workshop': item.surveyLocationName || '',
        'Surveyor': item.surveyor || '',
        'Branch': item.branch || '',
        'Staff': item.officer || '',
        'Closed On': item.updateDate ? new Date(item.updateDate).toLocaleString('en-GB') : ''
      }));

      // 3. Generate the Excel file
      const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(exportData);
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Full Motor Report');
      XLSX.writeFile(wb, `Motor_Dashboard_Full_${dateStr}.xlsx`);
    }
  });
}
// kishore end


  shareViaWhatsApp(element: any): void {
    // Placeholder for WhatsApp sharing logic
    console.log('Share via WhatsApp:', element);
  }

  sendEmail(element: any): void {
    // Placeholder for email sending logic
    console.log('Send Email:', element);
  }

  viewDetails(element: any): void {
    this.router.navigate(['/details', element.referenceNo]);
  }

  viewQRCode(element: any): void {
    // Placeholder for QR code display logic
    console.log('View QR Code:', element);
  }

  // Change -- Aman -- Start
    onPageChange(event: PageEvent): void {
      this.pageSize = event.pageSize;
    localStorage.setItem('pageSize', this.pageSize.toString());

    // Calculate total pages
    //const totalPages = Math.ceil(this.dataSource.data.length / event.pageSize);
    const totalPages =Math.ceil(this.totalItems / event.pageSize);

    const currentPage = event.pageIndex + 1;

    console.log(`${currentPage} of ${totalPages}`);

    // Change -- Aman -- Start
    this.dashboardTabCount = event.pageIndex * this.pageSize;
    this.dashboardDataRange = [this.dashboardTabCount, this.dashboardTabCount + this.pageSize];
    console.log(this.dashboardDataRange,"dashboard randge");

     //this.MotorDashboardData(null, this.dashboardDataRange,'all');
     //kishore change
     this.MotorDashboardData(this.selectedBranchId,this.dashboardDataRange,this.caseType);
     setTimeout(() => {if (this.paginator) {this.paginator.length = this.totalItems;}});
     //kishore end
      // Change -- Aman -- End
    }
}