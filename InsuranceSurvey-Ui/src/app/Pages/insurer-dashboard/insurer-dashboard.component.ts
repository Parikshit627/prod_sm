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
import { appendReactSessionParams } from 'src/app/service/react-session';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-insurer-dashboard',
  templateUrl: './insurer-dashboard.component.html',
  styleUrls: ['./insurer-dashboard.component.scss'],
})
export class InsurerDashboardComponent implements OnInit, AfterViewInit {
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
  // Summary Cards Hide/Show
showSummaryCards: boolean = true;
selectedCriteria = '';
selectedFilterValue = '';
filterValues: string[] = [];
surveyorCompanies: any[] = [];
officeFilterValues: any[] = [];//abhi
claimProcessingOffices: any[] = [];//abhi
underwritingOffices: any[] = [];//abhi
insurerSearchText: string = '';//abhi
selectedSurveyorCompanyGenId: string = '';
showMoreColumns = false;
professionalType: string = '';
assignedCompanyGenIds: string[] = [];
private readonly extraColumns = [
  'createdBy',
  'assignTo',
  'status',
  'docSubmitted'
];
surveyors: any[] = [];
selectedSurveyor: string = '';
branchFilterList: any[] = [];
selectedBranchFilterId: string = '';
insurerDetails: any[] = [];//abhi
insurerOptions: any[] = [];//abhi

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
  isFilteredView: boolean = false;
  constructor(private router: Router, private service: CommonService, private dialog: MatDialog) { }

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
    this.professionalType =
  localStorage.getItem('regAbbreviation') || '';
  const savedCompanyIds = localStorage.getItem('assignedCompanyGenIds');
this.surveyorCompanies = JSON.parse(
  localStorage.getItem('assignedCompanies') || '[]'
);
if (savedCompanyIds) {
  try {
    this.assignedCompanyGenIds = JSON.parse(savedCompanyIds);
  } catch {
    this.assignedCompanyGenIds = [];
  }
}
    //this.creditDetails();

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
  //
  // Only Admin Role ID 008 can access Insurer filter
get canShowInsurerFilter(): boolean {
  return this.roleId?.includes('008') &&
         !this.roleId?.includes('007');
}
//

applyFilter(
  searchText: string | null,
  searchCriteria: string = ''
): void {
  const search = (searchText || '').trim();

  if (!search) {
    this.isFilteredView = false;
    this.dashboardTabCount = 0;
    this.dashboardDataRange = [0, this.pageSize];

    if (this.paginator) {
      this.paginator.firstPage();
    }

    this.DashboardData(
      this.selectedBranchId,
      this.dashboardDataRange,
      this.caseType
    );
    return;
  }

  this.isFilteredView = true;

  const request =
    'userSurveyorLoginId=' + encodeURIComponent(this.userName || '') +
    '&companyRegGenId=' + encodeURIComponent(this.companyGenId || '') +
    '&roleId=' + encodeURIComponent((this.roleId || []).join(',')) +
    '&branchId=' + encodeURIComponent(
      this.selectedBranchId == null
        ? 'null'
        : String(this.selectedBranchId)
    ) +
    '&searchText=' + encodeURIComponent(search) +
    '&fullName=' + encodeURIComponent(this.fullName || '') +
    '&searchCriteria=' + encodeURIComponent(searchCriteria) +
    '&assignedCompanyGenIds=' +
    (this.assignedCompanyGenIds || [])
      .map(id => encodeURIComponent(id))
      .join(',');

  console.log('Dashboard filter criteria:', searchCriteria);
  console.log('Dashboard filter value:', search);

  this.service
    .getService(
      this.apiConstant.getInsurerAllDashboardDataBySearch,
      request
    )
    .subscribe({
      next: (res: any) => {
        console.log('Insurer search API response:', res);

        const result = res?.data;

        this.dataSource.data = Array.isArray(result)
          ? result
          : Array.isArray(result?.data)
            ? result.data
            : [];

        this.totalItems = this.dataSource.data.length;
        this.dashboardTabCount = 0;
        this.isFilteredView = true;

        if (this.paginator) {
          this.paginator.pageIndex = 0;
          this.paginator.length = this.totalItems;
          this.paginator.pageSize = Math.max(this.totalItems, 1);
        }

        console.log('Filtered records:', this.dataSource.data.length);
      },
      error: (error: any) => {
        console.error('Insurer dashboard search failed:', error);
        this.dataSource.data = [];
        this.totalItems = 0;
      }
    });
}
  
  clearSearch() {
    this.searchControl.setValue('');
    this.applyFilter(this.searchControl.value);
  }
 
  //abhi new
  resetDashboardFilters(): void {
  this.searchControl.setValue('');
  this.selectedCriteria = '';
  this.selectedFilterValue = '';
  this.filterValues = [];
  this.insurerSearchText = '';//abhi
this.isFilteredView = false;
this.pageSize = Number(localStorage.getItem('pageSize')) || 50;
  this.dashboardTabCount = 0;
  this.dashboardDataRange = [0, this.pageSize];
this.selectedSurveyor = '';
this.surveyors = [];
this.selectedSurveyorCompanyGenId = '';
  if (this.paginator) {
    this.paginator.firstPage();
  }

  this.DashboardData(
    this.selectedBranchId,
    this.dashboardDataRange,
    this.caseType
  );
  this.dashboardTotalRequestStatus(this.selectedBranchId);
}//abhi

  ngAfterViewInit() {
    // this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.paginator.pageSize = this.pageSize;
  }

 
DashboardData(branchId: any, dashboardRange: any[], dashboardType: any): void {
  console.log(
    dashboardRange,
    "range...." + branchId + " dashboardType.... " + dashboardType
  );

  const isAdminDashboard =
    this.roleId?.includes('008') &&
    !this.roleId?.includes('007');

  let request =
    'userSurveyorLoginId=' + encodeURIComponent(this.userName) +
    '&companyRegGenId=' + encodeURIComponent(this.companyGenId) +
    '&roleId=' + encodeURIComponent(this.roleId.join(',')) +
    '&dashboardRange=' + this.dashboardDataRange.join(',') +
    '&dashboardType=' + encodeURIComponent(dashboardType) +
    '&fullName=' + encodeURIComponent(this.fullName) +
    '&branchId=' + (
      branchId == null ||
      String(branchId).trim() === '' ||
      String(branchId).toLowerCase() === 'null'
        ? ''
        : encodeURIComponent(String(branchId))
    );

  if (isAdminDashboard) {
    // Admin Role 008
    if (this.selectedSurveyorCompanyGenId) {
      request +=
        '&selectedCompanyGenId=' +
        encodeURIComponent(this.selectedSurveyorCompanyGenId);
    }
  } else {
    // Existing Insurer Role 007 flow unchanged
    const companyIdsToUse =
      this.selectedCriteria === 'surveyorCompany' &&
      this.selectedSurveyorCompanyGenId
        ? [this.selectedSurveyorCompanyGenId]
        : this.assignedCompanyGenIds;

    request +=
      '&assignedCompanyGenIds=' +
      companyIdsToUse
        .map(id => encodeURIComponent(id))
        .join(',');
  }

  console.log('Dashboard API Request:', request);

  this.service.getService(
    this.apiConstant.Insurer_Dashboard_Details,
    request
  ).subscribe({
    next: (res: any) => {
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


  // Change -- aayush -- Start
 



dashboardTotalRequestStatus(branchId: any): void {

  const isAdminDashboard =
    this.roleId?.includes('008') &&
    !this.roleId?.includes('007');

  let request =
    '?userLoginId=' + encodeURIComponent(this.userName || '') +
    '&companyRegGenId=' + encodeURIComponent(this.companyGenId || '') +
    '&roleId=' + encodeURIComponent((this.roleId || []).join(',')) +
    '&branchId=' + encodeURIComponent(
      branchId == null ? 'null' : String(branchId)
    ) +
    '&fullName=' + encodeURIComponent(this.fullName || '');

  if (isAdminDashboard) {

    // Admin Role 008: Selected Surveyor Company
    if (
      this.selectedCriteria === 'surveyorCompany' &&
      this.selectedSurveyorCompanyGenId
    ) {
      request +=
        '&selectedCompanyGenId=' +
        encodeURIComponent(this.selectedSurveyorCompanyGenId);
    }

  } else {

    // Insurer Role 007: Existing working filter
    const companyIdsToUse =
      this.selectedCriteria === 'surveyorCompany' &&
      this.selectedSurveyorCompanyGenId
        ? [this.selectedSurveyorCompanyGenId]
        : (this.assignedCompanyGenIds || []);

    request +=
      '&assignedCompanyGenIds=' +
      companyIdsToUse
        .map(id => encodeURIComponent(id))
        .join(',');

    console.log('Role 007 Count Company IDs:', companyIdsToUse);
  }

  console.log('Count API Request:', request);

  this.service.getService(
    this.apiConstant.Insurer_Dasboard_Count_Data,
    request
  ).subscribe({
    next: (response: any) => {
      console.log('Insurer Dashboard Count Data:', response);
      this.dashboardDatas = response?.data || {};
    },
    error: (error: any) => {
      console.error('Error fetching insurer dashboard count:', error);
    }
  });
}




  // Change -- aayush -- End


  onAdjust() {
    console.log('Adjust button clicked');
  }

  onFilterSelected(filterOption: string): void {
    console.log('Selected filter:', filterOption);
  }
//abhi new

onCriteriaChange(): void {
   // NIC Role 007  Insurer filter block
  if (
    this.selectedCriteria === 'insurerAbbreviation' &&
    !this.canShowInsurerFilter
  ) {
    this.selectedCriteria = '';
    this.selectedFilterValue = '';
    this.insurerDetails = [];
    this.insurerOptions = [];
    this.insurerSearchText = '';
    return;
  }
  this.selectedFilterValue = '';
  this.filterValues = [];
    this.insurerSearchText = '';//abhi
if (this.selectedCriteria === 'surveyor') {

  const companyIds = this.assignedCompanyGenIds || [];

  if (!companyIds.length) {
    this.surveyors = [];
    return;
  }

  const params =
    companyIds
      .map(id => `companyGenIds=${encodeURIComponent(id)}`)
      .join('&') +
    '&professionalType=Surveyor';

  this.service.getService(
    this.apiConstant.Get_Users_By_Multiple_Company_Gen_Ids,
    '?' + params
  ).subscribe({
    next: (res: any) => {
      console.log('Surveyors API response:', res);

      this.surveyors = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.data)
          ? res.data.data
          : [];
    },
    error: (error: any) => {
      console.error('Surveyors API failed:', error);
      this.surveyors = [];
    }
  });

  return;
}

  if (this.selectedCriteria === 'surveyorCompany') {

  // Admin Role 008 - All Surveyor Companies
  if (
    this.roleId?.includes('008') &&
    !this.roleId?.includes('007')
  ) {
    this.service.getService(
      this.apiConstant.Get_All_Surveyor_Companies
    ).subscribe({
      next: (res: any) => {
        console.log('Admin All Surveyor Companies:', res);

        this.surveyorCompanies = Array.isArray(res?.data)
          ? res.data
          : [];

        console.log('Admin Surveyor Companies:', this.surveyorCompanies);
      },
      error: (error: any) => {
        console.error('Admin Surveyor Companies API failed:', error);
        this.surveyorCompanies = [];
      }
    });

    return;
  }

  // Insurer Role 007 - Existing API unchanged
  this.service.getService(
    this.apiConstant.Insurer_Company_Mapping,
    '?insurerAbbreviation=' + encodeURIComponent(this.professionalType)
  ).subscribe({
    next: (res: any) => {
      this.surveyorCompanies = Array.isArray(res?.data)
        ? res.data
        : [];

      console.log('Insurer Surveyor Companies:', this.surveyorCompanies);
    },
    error: (error: any) => {
      console.error('Insurer Surveyor Company API failed:', error);
      this.surveyorCompanies = [];
    }
  });

  return;
}
  // Claim Processing Office API
  if (this.selectedCriteria === 'claimProcessingOffice') {
    this.service
      .getService(this.apiConstant.Basic_Office_Code, encodeURIComponent(this.professionalType))
      .subscribe({
        next: (res: any) => {
          console.log('Claim Processing Office API response:', res);

          const offices = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.data?.data)
              ? res.data.data
              : [];

          this.claimProcessingOffices = offices;

this.filterValues = offices
  .map((office: any) => office.office_name)
  .filter((value: any) => value !== null && value !== undefined && value !== '');
        },
        error: (error: any) => {
          console.error('Claim Processing Office API failed:', error);
          this.filterValues = [];
        }
      });

    return;
  }

  // Underwriting Office API
  if (this.selectedCriteria === 'underwritingOffice') {
    this.service
      .getService(this.apiConstant.Basic_Underwritting_Office_Code, encodeURIComponent(this.professionalType))
      .subscribe({
        next: (res: any) => {
          console.log('Underwriting Office API response:', res);

          const offices = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.data?.data)
              ? res.data.data
              : [];

         this.underwritingOffices = offices;

this.filterValues = offices
  .map((office: any) => office.office_name)
  .filter((value: any) =>
    value !== null && value !== undefined && value !== ''
  );
        },
        error: (error: any) => {
          console.error('Underwriting Office API failed:', error);
          this.filterValues = [];
        }
      });

    return;
  }
if (this.selectedCriteria === 'branch') {
  const companyIds = this.assignedCompanyGenIds || [];

  if (!companyIds.length) {
    this.branchFilterList = [];
    return;
  }

  const params =
    companyIds
      .map(id => `companyGenIds=${encodeURIComponent(id)}`)
      .join('&') +
    '&branchName=';

  this.service.getService(
    this.apiConstant.Get_Branch_Master_Details_By_Multiple_Company_Gen_Ids,
    '?' + params
  ).subscribe({
    next: (res: any) => {
      console.log('Multiple Company Branch API:', res);

      this.branchFilterList = Array.isArray(res?.data)
        ? res.data
        : [];

      console.log('Branch Filter List:', this.branchFilterList);
    },
    error: (error: any) => {
      console.error('Branch API failed:', error);
      this.branchFilterList = [];
    }
  });

  return;
}

if (this.selectedCriteria === 'department') {
  this.filterValues = [
    'MOTOR',
    'CATTLE',
    'MARINE',
    'ENGINEERING',
    'FIRE'
  ];
  return;
}


// Insurer Details API - Call when Insurer criteria is selected
if (this.selectedCriteria === 'insurerAbbreviation') {

  this.service.getService(
    this.apiConstant.Basic_Abbreviation
  ).subscribe({
    next: (res: any) => {

      console.log('Complete Insurer API Response:', res);

      this.insurerDetails = Array.isArray(res?.data)
        ? res.data
        : [];

     // Unique Insurer Abbreviation with Full Name
this.insurerOptions = [
  ...new Map(
    this.insurerDetails
      .filter((item: any) => item.abbreviation && item.insurer)
      .map((item: any) => [
        String(item.abbreviation).trim().toUpperCase(),
        {
          abbreviation: String(item.abbreviation).trim(),
          insurer: String(item.insurer).trim()
        }
      ])
  ).values()
];

console.log('Insurer Options:', this.insurerOptions);
      console.log('All Insurer Abbreviations:', this.filterValues);
    },
    error: (error: any) => {
      console.error('Insurer API Failed:', error);
      this.insurerDetails = [];
      this.filterValues = [];
    }
  });

  return;
}

  // Existing criteria: use currently loaded dashboard rows
  const values = this.dataSource.data
    .map((row: any) => row[this.selectedCriteria])
    .filter((value: any) =>
      value !== null &&
      value !== undefined &&
      String(value).trim() !== ''
    )
    .map((value: any) => String(value));

  this.filterValues = [...new Set(values)].sort();
}

get filteredInsurerOptions(): any[] {
  const search = this.insurerSearchText.toLowerCase().trim();

  return this.insurerOptions.filter(item =>
    item.abbreviation.toLowerCase().includes(search) ||
    item.insurer.toLowerCase().includes(search)
  );
}
//
// Insurer server-side search API
onInsurerSearchChange(searchText: string): void {

    // NIC Role 007 Insurer Search API block
  if (!this.canShowInsurerFilter) {
    return;
  }

  this.insurerSearchText = searchText;

  this.service.getService(
    this.apiConstant.Basic_Abbreviation,
    encodeURIComponent(searchText.trim())
  ).subscribe({
    next: (res: any) => {

      console.log('Insurer Search API Response:', res);

      this.insurerDetails = Array.isArray(res?.data)
        ? res.data
        : [];

      this.filterValues = [
        ...new Set(
          this.insurerDetails
            .map((item: any) => item.abbreviation)
            .filter((value: any) =>
              value !== null &&
              value !== undefined &&
              String(value).trim() !== ''
            )
            .map((value: any) => String(value).trim())
        )
      ].sort();

    },
    error: (error: any) => {
      console.error('Insurer Search API Error:', error);
      this.filterValues = [];
    }
  });
}

//abhi
getFilterDisplay(value: string): string {

  // Claim Processing Office
  if (this.selectedCriteria === 'claimProcessingOffice') {
    const office = this.claimProcessingOffices.find(
      (item: any) => item.office_name === value
    );

    return office
      ? `${office.office_name} (${office.office_code})`
      : value;
  }

  // Underwriting Office
  if (this.selectedCriteria === 'underwritingOffice') {
    const office = this.underwritingOffices.find(
      (item: any) => item.office_name === value
    );

    return office
      ? `${office.office_name} (${office.office_code})`
      : value;
  }

  return value;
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
      const baseUrl = (this.apiConstant as any).miscUrl || this.apiConstant.linkUrl;
      const fullUrl = appendReactSessionParams(`${baseUrl}/misc/${encodedRef}?cattleIntimationGenId=${row.insuranceClaimId}`);
      console.log("Navigating to Miscellaneous Module:", fullUrl);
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
  //abhi
  toggleSummaryCards(): void {
  this.showSummaryCards = !this.showSummaryCards;
}
//abhi

//abhi new
toggleMoreColumns(): void {
  this.showMoreColumns = !this.showMoreColumns;

  if (this.showMoreColumns) {
    this.extraColumns.forEach(column => {
      if (!this.displayedColumns.includes(column)) {
        this.displayedColumns.push(column);
      }
    });
  } else {
    this.displayedColumns = this.displayedColumns.filter(
      column => !this.extraColumns.includes(column)
    );
  }
}//abhi

  openShareWizard(row: any) {
    this.selectedRowData = row;
    console.log('Selected Row Data:', this.selectedRowData);
    this.isSharePanelOpen = true;
  }

  closeShareWizard() {
    this.isSharePanelOpen = false;
  }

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
 
exportToExcel(): void {
  // Search/filter view mein currently loaded filtered records export honge.
  if (this.isFilteredView) {
    this.downloadExcel(this.dataSource.data);
    return;
  }

  // Insurer Dashboard ke liye correct API parameters
  const companyIdsToUse =
    this.selectedCriteria === 'surveyorCompany' &&
    this.selectedSurveyorCompanyGenId
      ? [this.selectedSurveyorCompanyGenId]
      : this.assignedCompanyGenIds;

  const exportRange = [0, this.totalItems || this.dataSource.data.length];

  const request =
    'userSurveyorLoginId=' + encodeURIComponent(this.userName || '') +
    '&companyRegGenId=' + encodeURIComponent(this.companyGenId || '') +
    '&roleId=' + encodeURIComponent((this.roleId || []).join(',')) +
    '&dashboardRange=' + exportRange.join(',') +
    '&dashboardType=' + encodeURIComponent(this.caseType || 'all') +
    '&fullName=' + encodeURIComponent(this.fullName || '') +
    '&branchId=' + (
      this.selectedBranchId == null
        ? ''
        : encodeURIComponent(String(this.selectedBranchId))
    ) +
    '&assignedCompanyGenIds=' +
    companyIdsToUse.map(id => encodeURIComponent(id)).join(',');

  // Correct Insurer Dashboard API
  this.service.getService(
    this.apiConstant.Insurer_Dashboard_Details,
    request
  ).subscribe({
    next: (res: any) => {
      console.log('Insurer Export API Response:', res);

      const records = Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data)
          ? res.data
          : [];

      if (!records.length) {
        alert('No data available to export.');
        return;
      }

      this.downloadExcel(records);
    },
    error: (error: any) => {
      console.error('Insurer Export API Error:', error);
      alert('Failed to fetch data for export. Please try again.');
    }
  });
}


// Excel download function
private downloadExcel(dashboardItems: any[]): void {

  if (!dashboardItems || dashboardItems.length === 0) {
    alert('No data available to export.');
    return;
  }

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
    'Garare Name',
    'Garage Contact No.',
    'Submit Date',
    'Assessed Amount',
    'Branch Name',
    'Surveyor',
    'Back Officer'
  ];

  const fieldMapping: { [key: string]: string } = {
    'Created on': 'createdDate',
    'Ref. No.': 'referenceNo',
    'Survey Type': 'surveyType',
    'Loss Date': 'dateOfloss',
    'Category': 'vehicleType',
    'Intimation Date': 'dateOfIntimation',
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

  this.exportData = dashboardItems.map((item: any, index: number) => {
    const result: any = {
      'S.No': index + 1
    };

    Object.keys(fieldMapping).forEach((excelField) => {
      let value: any;

      if (excelField === 'Tat') {
        value = item.updateDate && item.createdDate
          ? this.calculateTat(item.updateDate, item.createdDate)
          : '';
      } else {
        const apiField = fieldMapping[excelField];
        value = item[apiField] ?? '';
      }

      if (
        ['Created on', 'Loss Date', 'Intimation Date', 'Submit Date']
          .includes(excelField) &&
        value &&
        !isNaN(Date.parse(value))
      ) {
        value = new Date(value)
          .toLocaleDateString('en-GB')
          .split('/')
          .join('-');
      }

      if (
        ['Insured Contact No.', 'Garage Contact No.'].includes(excelField) &&
        value !== ''
      ) {
        value = String(value);
      }

      if (excelField === 'Assessed Amount' && typeof value === 'number') {
        value = value.toFixed(2);
      }

      result[excelField] = value;
    });

    return result;
  });

  const ws = XLSX.utils.json_to_sheet(
    this.exportData,
    { header: fieldsToInclude }
  );

  // Header styling
  fieldsToInclude.forEach((_, index) => {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c: index });

    if (ws[cellRef]) {
      ws[cellRef].s = {
        font: { bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '0000FF' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }
  });

  // Column widths
  ws['!cols'] = fieldsToInclude.map((field) => {
    if (field === 'Ref. No.') return { wch: 20 };
    if (field === 'Insured Name' || field === 'Garare Name') {
      return { wch: 25 };
    }
    if (field === 'Current Status' || field === 'Insurer') {
      return { wch: 22 };
    }
    return { wch: 15 };
  });

  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    wb,
    ws,
    'Insurer Dashboard Data'
  );

  XLSX.writeFile(
    wb,
    `InsurerDashboard_${new Date().toISOString().split('T')[0]}.xlsx`
  );

  console.log('Excel exported successfully:', this.exportData.length);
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
  this.branchIdList = [
    { branchGenId: null, branchName: 'all' }
  ];

  this.selectedBranch = this.branchIdList[0];
  this.selectedBranchId = null;

  // Branch validation temporarily disabled
  this.DashboardData(
    null,
    dashboardRange,
    this.caseType || 'all'
  );

  console.log('No branch data found. Loading insurer dashboard.');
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


  
todayCase(): void {
  this.caseType = 'today';

  const isAdminDashboard =
    this.roleId?.includes('008') &&
    !this.roleId?.includes('007');

  const branchId =
    this.selectedBranchId == null ||
    String(this.selectedBranchId).trim() === '' ||
    String(this.selectedBranchId).toLowerCase() === 'null'
      ? 'null'
      : String(this.selectedBranchId);

  let request =
    'userSurveyorLoginId=' + encodeURIComponent(this.userName || '') +
    '&companyRegGenId=' + encodeURIComponent(this.companyGenId || '') +
    '&roleId=' + encodeURIComponent((this.roleId || []).join(',')) +
    '&dashboardRange=' + this.dashboardDataRange[0] +
    '&dashboardRange=' + this.dashboardDataRange[1] +
    '&branchId=' + encodeURIComponent(branchId);

  let apiUrl = this.apiConstant.ToadyDashboardData;

  if (isAdminDashboard) {
    apiUrl = this.apiConstant.AdminTodayDashboardData;

    if (this.selectedSurveyorCompanyGenId) {
      request +=
        '&selectedCompanyGenId=' +
        encodeURIComponent(this.selectedSurveyorCompanyGenId);
    }
  }

  console.log('Today Dashboard API:', apiUrl);
  console.log('Today Dashboard Request:', request);

  this.service.getService(apiUrl, request).subscribe({
    next: (res: any) => {
      console.log('Today Dashboard API Response:', res);

      const records = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.data)
          ? res.data.data
          : [];

      this.dataSource.data = records;
      this.totalItems = res?.data?.totalCount ?? records.length;

      this.dashboardTabCount = 0;

      if (this.paginator) {
        this.paginator.firstPage();
        this.paginator.length = this.totalItems;
      }
    },
    error: (error: any) => {
      console.error('Today Dashboard API Error:', error);
      this.dataSource.data = [];
      this.totalItems = 0;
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
  // creditDetails() {

  //   this.service
  //     .getService(
  //       this.apiConstant.Get_Credit_History + this.companyGenId
  //     )
  //     .subscribe((res: any) => {

  //       const creditHistory = res.data || [];

  //       // Total Assigned
  //       this.creditAssigned = creditHistory.reduce(
  //         (total: number, item: any) =>
  //           total + (item.assignedCredit || 0),
  //         0
  //       );

  //       // Total Used
  //       this.creditUsed = creditHistory.reduce(
  //         (total: number, item: any) =>
  //           total + (item.usedCredit || 0),
  //         0
  //       );

  //       // Available
  //       this.creditBalance =
  //         this.creditAssigned - this.creditUsed;

  //       if (this.creditBalance < 0) {
  //         this.creditBalance = 0;
  //       }

  //       console.log('Credit Balance:', this.creditBalance);

  //       if (this.creditBalance <= 0) {
  //         this.openCreditPopup();
  //       }

  //     });
  // }

  // openCreditPopup(): void {

  //   const dialogRef = this.dialog.open(ConfirmDialogComponent, {
  //     width: '420px',
  //     disableClose: true,
  //     panelClass: 'custom-dialog-container',
  //     data: {
  //       isCreditPopup: true,

  //       action: 'warning',

  //       message:
  //         'Your credit balance is 0. Please add credits to continue creating requests.',
  //     }
  //   });

  //   dialogRef.afterClosed().subscribe((result: any) => {

  //     if (result === true) {
  //       this.router.navigate(['/recharge']);
  //     }

  //   });

  // }
 onFilterValueChange(): void {
  if (!this.selectedCriteria || !this.selectedFilterValue) {
    return;
  }

  if (this.selectedCriteria === 'surveyorCompany') {
    this.selectedSurveyorCompanyGenId = this.selectedFilterValue;

    this.dashboardTabCount = 0;
    this.dashboardDataRange = [0, this.pageSize];
    this.isFilteredView = false;

    if (this.paginator) {
      this.paginator.firstPage();
    }

    this.DashboardData(
      this.selectedBranchId,
      this.dashboardDataRange,
      this.caseType
    );

    this.dashboardTotalRequestStatus(this.selectedBranchId);
    return;
  }

  if (this.selectedCriteria === 'surveyor') {
    this.selectedSurveyor = this.selectedFilterValue;
    this.applyFilter(this.selectedSurveyor);
    return;
  }

  if (this.selectedCriteria === 'department') {
    this.applyFilter(this.selectedFilterValue, 'department');
    return;
  }
// // Insurer Details API
// if (this.selectedCriteria === 'insurerAbbreviation') {

//   const abbreviation = this.selectedFilterValue;

//   this.service.getService(
//     this.apiConstant.Basic_Abbreviation,
//     encodeURIComponent(abbreviation)
//   ).subscribe({
//     next: (res: any) => {

//       console.log('Insurer Details API Response:', res);

//       this.insurerDetails = Array.isArray(res?.data)
//         ? res.data
//         : [];

//       console.log('Selected Insurer Details:', this.insurerDetails);
//     },
//     error: (error: any) => {

//       console.error('Insurer Details API Failed:', error);

//       this.insurerDetails = [];
//     }
//   });

//   return;
// }
  this.applyFilter(this.selectedFilterValue);
}

}







