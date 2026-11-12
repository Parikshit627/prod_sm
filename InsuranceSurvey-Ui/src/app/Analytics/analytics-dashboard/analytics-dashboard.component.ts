import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import * as XLSX from 'xlsx';
import { API_PATH } from 'src/environment/api-constant';
import { CommonService } from 'src/app/service/common.service';
// Register standard Chart.js modules
Chart.register(...registerables);
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

// Try to import chartjs-plugin-datalabels
// @ts-ignore
import ChartDataLabels from 'chartjs-plugin-datalabels';

export interface SurveyRecord {
  reference_no: string;
  current_status: string;
  status_description: string;
  asset: string;
  branch: string;
  claim_no: string;
  policy_no: string;
  created_by_name: string;
  created_by_email: string;
  created_date: string;
  department: string;
  deputing_office_name: string;
  underwriting_office_name: string;
  insured_name: string;
  insurer_name: string;
  survey_type: string;
  surveyor: string;
  surveyor_email: string;
  company_gen_id: string;
  back_officer_name: string;
  back_officer_email: string;
  assign_to_name: string;
  assign_to_email: string;
  no_of_days: number;
}
@Component({
  selector: 'app-analytics-dashboard',
  templateUrl: './analytics-dashboard.component.html',
  styleUrls: ['./analytics-dashboard.component.scss']
})
export class AnalyticsDashboardComponent implements OnInit, AfterViewInit {

  // Datasets
  fullData: SurveyRecord[] = [];
  filteredData: SurveyRecord[] = [];
  paginatedData: SurveyRecord[] = [];
  tableHeaders: string[] = [];

  // Sorting Variables
sortColumn: string | null = null;
sortDirection: 'asc' | 'desc' | null = null;
private originalFilteredData: SurveyRecord[] = [];

  // Pagination Variables
  currentPage: number = 1;
  pageSize: number = 25;
  pageSizeOptions: number[] = [10, 25, 50, 100, 250];

  // Filter Variables
  fromDate: string = '';
  toDate: string = '';
  daysFrom: number | null = null;
  daysTo: number | null = null;
  statusFilter: string = '';
  branchFilter: string = '';
  createdByFilter: string = '';
  surveyorFilter: string = '';
  backOfficerFilter: string = '';
  deputingOfficeFilter: string = '';
  insurerFilter: string = '';
  surveyTypeFilter: string = '';
  insuredFilter: string = '';
  claimFilter: string = '';
  policyFilter: string = '';
  refFilter: string = '';

  // Unique Dropdown Options
  uniqueStatusList: string[] = [];
  uniqueBranchList: string[] = [];
  uniqueCreatedByList: string[] = [];
  uniqueSurveyorList: string[] = [];
  uniqueBackOfficerList: string[] = [];
  uniqueDeputingOfficeList: string[] = [];
  uniqueInsurerList: string[] = [];
  uniqueSurveyTypeList: string[] = [];
  filteredInsurers: any[] = [];
  insurerAbbreviation: string = '';
  filteredDeputingOfficeList: string[] = [];
  claimProcessingOffices: any[] = [];//abhi

  //////////////////////////////////////////
  branchIdList: any[] = [];
  surveyorList: any[] = [];
  assistantList: any[] = [];


  allSurveyorList: any[] = [];
  allAssistantList: any[] = [];
  //////////////////////////////////////////
  // Metadata
  generatedDate: string = '02-04-2026 08:12';

  // Chart Canvas Elements
  @ViewChild('statusChartRef') statusChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('branchChartRef') branchChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('backOfficerChartRef') backOfficerChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('pendingChartRef') pendingChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('surveyorChartRef') surveyorChartRef!: ElementRef<HTMLCanvasElement>;

  // Chart Instances
  statusChart: Chart | null = null;
  branchChart: Chart | null = null;
  surveyorChart: Chart | null = null;
  backOfficerChart: Chart | null = null;
  pendingChart: Chart | null = null;

  apiConstant = API_PATH;
  companyGenId: any;
  // insurer analytic
  isInsurerLogin = false;
assignedCompanies: any[] = [];
selectedCompanyGenId: string = '';
insurerBranchList: any[] = [];
insurerSurveyorList: any[] = [];
//insurer analytic

  constructor(private router: Router, private service: CommonService, private dialog: MatDialog) { }
  ngOnInit() {
  this.populateDropdownOptions();

  this.isInsurerLogin =
    localStorage.getItem('loginType') === 'insurer' &&
    this.router.url.includes('/insurer-analytics');

  if (this.isInsurerLogin) {
      // Insurer abbreviation automatically set
  this.insurerAbbreviation =
    localStorage.getItem('regAbbreviation') || '';
    //
       // HTML input mein abbreviation show karne ke liye
    this.insurerFilter = this.insurerAbbreviation;
    //
     // Claim Processing Office API
  this.getInsurerClaimProcessingOffice();
    this.getInsurerCompanyMapping();
  } else {
    // Original Analytics Dashboard - unchanged flow
    this.companyGenId = localStorage.getItem('companyGenId');

    this.getBranchList(this.companyGenId);
    this.getSurveyorList();
    this.getBackOfficeList();
    this.getAnalyticDashboardData();
  }
}

  ngAfterViewInit() {
    // Render initially once canvas references are available
    this.applyFilters();
  }

  populateDropdownOptions() {

    this.uniqueStatusList =
      this.uniqueValues('status_description' as any);

    this.uniqueBranchList =
      this.uniqueValues('branch');

    this.uniqueCreatedByList =
      this.uniqueValues('created_by_name');

    this.uniqueSurveyorList =
      this.uniqueValues('surveyor');

    this.uniqueBackOfficerList =
      this.uniqueValues('back_officer_name');

    this.uniqueDeputingOfficeList =
      this.uniqueValues('deputing_office_name');

    this.filteredDeputingOfficeList =
      [...this.uniqueDeputingOfficeList];

    this.uniqueInsurerList =
      this.uniqueValues('insurer_name');

    this.uniqueSurveyTypeList =
      this.uniqueValues('survey_type');
  }

  uniqueValues(field: keyof SurveyRecord): string[] {
    return [...new Set(this.fullData.map(x => String(x[field] || '')).filter(x => x !== ''))].sort();
  }

  applyFilters() {
    let data = [...this.fullData];

    if (this.fromDate) {
      data = data.filter(x => x.created_date >= this.fromDate);
    }
    if (this.toDate) {
      data = data.filter(x => x.created_date <= this.toDate);
    }

    if (this.daysFrom !== null && this.daysFrom !== undefined && String(this.daysFrom) !== '') {
      data = data.filter(x => Number(x.no_of_days) >= Number(this.daysFrom));
    }
    if (this.daysTo !== null && this.daysTo !== undefined && String(this.daysTo) !== '') {
      data = data.filter(x => Number(x.no_of_days) <= Number(this.daysTo));
    }

    if (this.statusFilter) {
      data = data.filter(x => x.status_description === this.statusFilter);
    }
    if (this.branchFilter) {

      const selectedBranch = this.branchIdList.find(
        (b: any) => b.branchName === this.branchFilter
      );

      if (selectedBranch) {

        data = data.filter(
          (x: any) =>
            Number(x.branch_id) === Number(selectedBranch.branchGenId)
        );

      }

    }
    if (this.createdByFilter) {
      data = data.filter(x => x.created_by_name === this.createdByFilter);
    }

    if (this.surveyorFilter) {

      data = data.filter(
        (x: any) =>
          x.surveyor_name === this.surveyorFilter
      );

    }
    if (this.backOfficerFilter) {

      data = data.filter(
        (x: any) =>
          x.backoffice_name === this.backOfficerFilter
      );

    }

    if (this.deputingOfficeFilter) {
      data = data.filter(x => x.deputing_office_name === this.deputingOfficeFilter);
    }
    if (this.insurerFilter && !this.isInsurerLogin) {
  data = data.filter(x => x.insurer_name === this.insurerFilter);
}
    if (this.surveyTypeFilter) {
      data = data.filter(x => x.survey_type === this.surveyTypeFilter);
    }

    if (this.insuredFilter) {
      const term = this.insuredFilter.toLowerCase();
      data = data.filter(x => String(x.insured_name || '').toLowerCase().includes(term));
    }

    if (this.claimFilter) {
      const term = this.claimFilter.toLowerCase();
      data = data.filter(x => String(x.claim_no || '').toLowerCase().includes(term));
    }
    if (this.policyFilter) {
      const term = this.policyFilter.toLowerCase();
      data = data.filter(x => String(x.policy_no || '').toLowerCase().includes(term));
    }
    if (this.refFilter) {
      const term = this.refFilter.toLowerCase();
      data = data.filter(x => String(x.reference_no || '').toLowerCase().includes(term));
    }

    // Keep original filtered data for sorting reset
this.originalFilteredData = [...data];

// Apply current sorting, if selected
this.filteredData = this.getSortedData(this.originalFilteredData);

this.currentPage = 1;
this.updatePaginatedData();

    /*if (this.paginatedData.length > 0) {
      this.tableHeaders = Object.keys(this.paginatedData[0]);
    } else {
      this.tableHeaders = [];
    }*/
   //hide the table name abhi start
   if (this.paginatedData.length > 0) {
  const columnsToRemove = [
    'SURVEYOR_ROLE',
    'BACKOFFICE_ROLE',
    'BACKOFFICE_REG_ID',
    'BACKOFFICE_EMAIL',
    'INITIATOR_USER_NAME',
    'UPDATE_DATE',
    'SURVEYOR_REG_ID',
    'INITIATOR_ROLE',
    'BRANCH_ID',
     // Newly added columns
  'INSURANCE_CLAIM_ID',
  'INITIATOR_REG_ID',
  'SURVEYOR_USER_NAME',
  'SURVEYOR_EMAIL',
  'CURRENT_STATUS',
  'BACKOFFICE_USER_NAME',
  'INITIATOR_EMAIL'
  ];

  this.tableHeaders = Object.keys(this.paginatedData[0]).filter(
    col => !columnsToRemove.includes(col.toUpperCase())
  );
//abhi end 
} else {
  this.tableHeaders = [];
}
// Move REFERENCE_NO before DATE_OF_LOSS
// Set column order: CREATED_DATE, REFERENCE_NO, DATE_OF_LOSS

console.log('Actual Table Headers:', this.tableHeaders);

const priorityColumns = [
  'created_date',
  'reference_no',
  'date_of_loss'
];

const matchedColumns = priorityColumns
  .map(name =>
    this.tableHeaders.find(
      col => col.trim().toLowerCase() === name
    )
  )
  .filter((col): col is string => !!col);

if (matchedColumns.length === 3) {
  const existingIndexes = matchedColumns.map(
    col => this.tableHeaders.indexOf(col)
  );

  const insertIndex = Math.min(...existingIndexes);

  this.tableHeaders = this.tableHeaders.filter(
    col => !matchedColumns.includes(col)
  );

  this.tableHeaders.splice(insertIndex, 0, ...matchedColumns);
}

console.log('Updated Table Headers:', this.tableHeaders);

// Add TAT column immediately after INSURER_NAME
const insurerIndex = this.tableHeaders.findIndex(
  col => col.toLowerCase() === 'insurer_name'
);

if (
  insurerIndex !== -1 &&
  !this.tableHeaders.some(col => col.toUpperCase() === 'TAT (DAYS)')
) {
  this.tableHeaders.splice(insurerIndex + 1, 0, 'TAT (DAYS)');
}

    this.updateCharts(data);
  }

  groupCount(data: any[], field: string) {
    const map: { [key: string]: number } = {};
    data.forEach(r => {
      if (!r[field]) return;
      map[r[field]] = (map[r[field]] || 0) + 1;
    });
    return Object.entries(map).map(x => ({ label: x[0], value: x[1] }));
  }

  pendingBuckets(data: any[]) {

    const buckets = {
      "0-6 days": 0,
      "7-15 days": 0,
      "16-30 days": 0,
      "30+ days": 0
    };

    data.forEach(r => {

      if (!r.created_date) return;

      const createdDate = new Date(r.created_date);

      if (isNaN(createdDate.getTime())) return;

      const today = new Date();

      const diffTime =
        today.getTime() - createdDate.getTime();

      const d = Math.floor(
        diffTime / (1000 * 60 * 60 * 24)
      );

      if (d <= 6) {
        buckets["0-6 days"]++;
      }
      else if (d <= 15) {
        buckets["7-15 days"]++;
      }
      else if (d <= 30) {
        buckets["16-30 days"]++;
      }
      else {
        buckets["30+ days"]++;
      }

    });

    return Object.entries(buckets).map(x => ({
      label: x[0],
      value: x[1]
    }));
  }

  generateColors(n: number) {
    const colors = [];
    const startHue = 30, endHue = 330;
    const step = (endHue - startHue) / Math.max(n, 1);
    for (let i = 0; i < n; i++) {
      const hue = Math.floor(startHue + step * i);
      colors.push(`hsl(${hue},60%,72%)`);
    }
    return colors;
  }

  updateCharts(data: any[]) {
    if (!this.statusChartRef || !this.statusChartRef.nativeElement) return;

    const statusData = this.groupCount(data, "status_description");
    const branchData = this.groupCount(data, "branch_id");
    const survData = this.groupCount(data, "surveyor_name");
    const backData = this.groupCount(data, "backoffice_name");
    const pendData = this.pendingBuckets(data);

    if (this.statusChart) this.statusChart.destroy();
    if (this.branchChart) this.branchChart.destroy();
    if (this.surveyorChart) this.surveyorChart.destroy();
    if (this.backOfficerChart) this.backOfficerChart.destroy();
    if (this.pendingChart) this.pendingChart.destroy();

    const pluginsList = ChartDataLabels ? [ChartDataLabels] : [];

    // Create Status Chart
    this.statusChart = new Chart(this.statusChartRef.nativeElement, {
      type: "bar",
      data: {
        labels: statusData.map(x => x.label),
        datasets: [{
          data: statusData.map(x => x.value),
          backgroundColor: this.generateColors(statusData.length),
          hoverBorderWidth: 3,
          hoverBorderColor: "#333"
        }]
      },
      plugins: pluginsList,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: "Cases by Status" },
          datalabels: { anchor: "end", align: "top", formatter: (v: any) => v }
        } as any
      }
    });

    // Create Branch Chart
    this.branchChart = new Chart(this.branchChartRef.nativeElement, {
      type: "bar",
      data: {
        labels: branchData.map(x => x.label),
        datasets: [{
          data: branchData.map(x => x.value),
          backgroundColor: this.generateColors(branchData.length),
          hoverBorderWidth: 3,
          hoverBorderColor: "#333"
        }]
      },
      plugins: pluginsList,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: "Top Branches" },
          datalabels: { anchor: "end", align: "top", formatter: (v: any) => v }
        } as any
      }
    });

    // Create Back Officer Chart
    this.backOfficerChart = new Chart(this.backOfficerChartRef.nativeElement, {
      type: "bar",
      data: {
        labels: backData.map(x => x.label),
        datasets: [{
          data: backData.map(x => x.value),
          backgroundColor: this.generateColors(backData.length),
          hoverBorderWidth: 3,
          hoverBorderColor: "#333"
        }]
      },
      plugins: pluginsList,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: "Top Back Officers" },
          datalabels: { anchor: "end", align: "top", formatter: (v: any) => v }
        } as any
      }
    });

    // Create Pending Chart
    this.pendingChart = new Chart(this.pendingChartRef.nativeElement, {
      type: "bar",
      data: {
        labels: pendData.map(x => x.label),
        datasets: [{
          label: 'Cases',
          data: pendData.map(x => x.value),
          backgroundColor: this.generateColors(pendData.length),
          hoverBorderWidth: 3,
          hoverBorderColor: "#333"
        }]
      },
      plugins: pluginsList,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: "Cases by Pending Days" },
          datalabels: { anchor: "end", align: "top", formatter: (v: any) => v }
        } as any
      }
    });

    // Create Surveyor Chart
    this.surveyorChart = new Chart(this.surveyorChartRef.nativeElement, {
      type: "pie",
      data: {
        labels: survData.map(x => x.label),
        datasets: [{
          data: survData.map(x => x.value),
          backgroundColor: this.generateColors(survData.length),
          hoverOffset: 18
        }]
      },
      plugins: pluginsList,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: true, text: "Top Surveyors" },
          datalabels: {
            formatter: (value: any, ctx: any) => {
              const total = ctx.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
              if (total === 0) return '0%';
              const pct = ((value / total) * 100).toFixed(0);
              return value + "\n" + pct + "%";
            }
          }
        } as any
      }
    });
  }

  exportToExcel() {
    if (this.filteredData.length === 0) {
      alert("No data to export");
      return;
    }

    const ws = XLSX.utils.json_to_sheet(this.filteredData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Filtered_Data");
    XLSX.writeFile(wb, "Survey_Filtered_Report.xlsx");
  }

  // Pagination Helpers
  get totalPages(): number {
    return Math.ceil(this.filteredData.length / this.pageSize);
  }

  get startIndex(): number {
    return (this.currentPage - 1) * this.pageSize;
  }

  get endIndex(): number {
    return Math.min(this.startIndex + this.pageSize, this.filteredData.length);
  }

  updatePaginatedData() {
    this.paginatedData = this.filteredData.slice(this.startIndex, this.endIndex);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePaginatedData();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePaginatedData();
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedData();
    }
  }

  onPageSizeChange() {
    this.currentPage = 1;
    this.updatePaginatedData();
  }

  get visiblePages(): number[] {
    const total = this.totalPages;
    const current = this.currentPage;
    const maxVisible = 5;

    if (total <= maxVisible) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    let start = Math.max(current - Math.floor(maxVisible / 2), 1);
    let end = start + maxVisible - 1;

    if (end > total) {
      end = total;
      start = Math.max(end - maxVisible + 1, 1);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  // Column Sorting Start

sortByColumn(column: string): void {

  if (this.sortColumn !== column) {
    this.sortColumn = column;
    this.sortDirection = 'asc';
  }
  else if (this.sortDirection === 'asc') {
    this.sortDirection = 'desc';
  }
  else {
    this.sortColumn = null;
    this.sortDirection = null;
  }

  if (this.sortDirection === null) {
    this.filteredData = [...this.originalFilteredData];
  } else {
    this.filteredData = this.getSortedData(this.originalFilteredData);
  }

  this.currentPage = 1;
  this.updatePaginatedData();
}


getSortedData(data: SurveyRecord[]): SurveyRecord[] {

  if (!this.sortColumn || !this.sortDirection) {
    return [...data];
  }

  const column = this.sortColumn;
  const direction = this.sortDirection;

  return [...data].sort((a: any, b: any) => {

    const valueA = column.toUpperCase() === 'TAT (DAYS)'
  ? this.getAnalyticsTatDays(a)
  : a[column];

const valueB = column.toUpperCase() === 'TAT (DAYS)'
  ? this.getAnalyticsTatDays(b)
  : b[column];

    // Empty values always remain at the bottom
    const emptyA = valueA === null || valueA === undefined || valueA === '';
    const emptyB = valueB === null || valueB === undefined || valueB === '';

    if (emptyA && emptyB) return 0;
    if (emptyA) return 1;
    if (emptyB) return -1;

    let result = 0;

    // Date sorting
    if (column.toLowerCase().includes('date')) {

      const dateA = new Date(valueA).getTime();
      const dateB = new Date(valueB).getTime();

      if (isNaN(dateA) || isNaN(dateB)) {
        result = String(valueA).localeCompare(String(valueB));
      } else {
        result = dateA - dateB;
      }

    }

    // Number sorting
    else if (
      !isNaN(Number(valueA)) &&
      !isNaN(Number(valueB)) &&
      String(valueA).trim() !== '' &&
      String(valueB).trim() !== ''
    ) {

      result = Number(valueA) - Number(valueB);

    }

    // Text sorting
    else {

      result = String(valueA).localeCompare(
        String(valueB),
        undefined,
        {
          numeric: true,
          sensitivity: 'base'
        }
      );

    }

    return direction === 'asc' ? result : -result;

  });
}

// Column Sorting End

// TAT Calculation - Same as Insurer Dashboard
calculateAnalyticsTat(row: any): string {

  const createdDate = row.created_date || row.createdDate;

  if (!createdDate) {
    return '-';
  }

  const start = new Date(createdDate);
  const today = new Date();

  if (isNaN(start.getTime())) {
    return '-';
  }

  start.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  if (start > today) {
    return '0 Days';
  }

  // Calculate Years
  let years = today.getFullYear() - start.getFullYear();

  let dateAfterYears = new Date(start);
  dateAfterYears.setFullYear(start.getFullYear() + years);

  if (dateAfterYears > today) {
    years--;
    dateAfterYears = new Date(start);
    dateAfterYears.setFullYear(start.getFullYear() + years);
  }

  // Calculate Months
  let months =
    (today.getFullYear() - dateAfterYears.getFullYear()) * 12 +
    today.getMonth() - dateAfterYears.getMonth();

  let dateAfterMonths = new Date(dateAfterYears);
  const originalDay = dateAfterMonths.getDate();

  dateAfterMonths.setDate(1);
  dateAfterMonths.setMonth(dateAfterMonths.getMonth() + months);

  const lastDay = new Date(
    dateAfterMonths.getFullYear(),
    dateAfterMonths.getMonth() + 1,
    0
  ).getDate();

  dateAfterMonths.setDate(Math.min(originalDay, lastDay));

  if (dateAfterMonths > today) {
    months--;
    dateAfterMonths = new Date(dateAfterYears);

    const adjustedMonths = dateAfterMonths.getMonth() + months;
    dateAfterMonths.setDate(1);
    dateAfterMonths.setMonth(adjustedMonths);

    const adjustedLastDay = new Date(
      dateAfterMonths.getFullYear(),
      dateAfterMonths.getMonth() + 1,
      0
    ).getDate();

    dateAfterMonths.setDate(Math.min(originalDay, adjustedLastDay));
  }

  // Calculate Remaining Days
  const diffTime = today.getTime() - dateAfterMonths.getTime();
  const days = Math.round(diffTime / (1000 * 60 * 60 * 24));

  // Final TAT Format
  const result: string[] = [];

  if (years > 0) result.push(`${years} Year${years > 1 ? 's' : ''}`);
  if (months > 0) result.push(`${months} Month${months > 1 ? 's' : ''}`);
  if (days > 0) result.push(`${days} Day${days > 1 ? 's' : ''}`);

  return result.length > 0 ? result.join(' ') : '0 Days';
}


// Numeric TAT value for sorting
getAnalyticsTatDays(row: any): number {

  const createdDate = row.created_date || row.createdDate;

  const closingDate =
    row.closing_date ||
    row.closingDate ||
    row.update_date ||
    row.updateDate;

  if (!createdDate) {
    return 0;
  }

  const closing = closingDate
    ? new Date(closingDate)
    : new Date();

  const created = new Date(createdDate);

  if (isNaN(closing.getTime()) || isNaN(created.getTime())) {
    return 0;
  }

  return Math.floor(
    (closing.getTime() - created.getTime()) / (1000 * 3600 * 24)
  );
}
//get record value
 getRecordValue(row: any, col: string): any {

  // TAT column
  if (col.toUpperCase() === 'TAT (DAYS)') {
    return this.calculateAnalyticsTat(row);
  }

  const value = row[col];

  if (
    col.toLowerCase().includes('date') &&
    value
  ) {
    return new Date(value).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  return value;
}
  //insurer analytic

getInsurerCompanyMapping(): void {
  const insurerAbbreviation =
    localStorage.getItem('regAbbreviation') || '';

  if (!insurerAbbreviation) {
    console.error('Insurer abbreviation not found.');
    return;
  }

  const request =
    '?insurerAbbreviation=' +
    encodeURIComponent(insurerAbbreviation);

  this.service.getService(
    this.apiConstant.Insurer_Company_Mapping,
    request
  ).subscribe({
    next: (res: any) => {
      console.log('Insurer Company Mapping:', res);

    if (res?.httpStatus === 'OK' && Array.isArray(res.data)) {

  this.assignedCompanies = res.data;

  this.selectedCompanyGenId = 'ALL';

  // API 3: All mapped companies ki branches
  this.getInsurerBranches('ALL');

  // API 4: All mapped companies ka analytics data
  this.getInsurerAnalyticsData();

} else {

  this.assignedCompanies = [];
  this.branchIdList = [];
  this.surveyorList = [];
  this.assistantList = [];

}
    },
    error: (error: any) => {
      console.error('Insurer Company Mapping API Error:', error);
      this.assignedCompanies = [];
    }
  });
}


getInsurerClaimProcessingOffice(): void {

  const officeCode =
    this.insurerAbbreviation ||
    localStorage.getItem('regAbbreviation') ||
    '';

  if (!officeCode) {
    console.error('Insurer Office Code not found');
    return;
  }

  this.service.getService(
    this.apiConstant.Basic_Office_Code,
    encodeURIComponent(officeCode)
  ).subscribe({

    next: (res: any) => {

      console.log('Claim Processing Office API Response:', res);

      const offices = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.data)
          ? res.data.data
          : [];

      this.claimProcessingOffices = offices;

      this.filteredDeputingOfficeList = offices
        .map((office: any) => office.office_name)
        .filter((name: any) => name);

      console.log(
        'Insurer Claim Processing Offices:',
        this.claimProcessingOffices
      );

    },

    error: (error: any) => {

      console.error(
        'Claim Processing Office API Error:',
        error
      );

      this.claimProcessingOffices = [];
      this.filteredDeputingOfficeList = [];

    }

  });
}



onCompanyChange(companyGenId: string): void {
  this.selectedCompanyGenId = companyGenId || 'ALL';

  // Insurer Analytics only
  if (this.isInsurerLogin) {
    this.branchFilter = '';
    this.surveyorFilter = '';

    // Company change par old lists clear
    this.branchIdList = [];
    this.surveyorList = [];

    // Selected company ki branches aur surveyors load
    this.getInsurerBranches(
      this.selectedCompanyGenId
    );

    this.getInsurerSurveyors(
      this.selectedCompanyGenId
    );
    this.getInsurerBackOfficeList(this.selectedCompanyGenId);

    // Selected company ka analytics data
    if (this.selectedCompanyGenId === 'ALL') {
      this.getInsurerAnalyticsData();
    } else {
      this.getInsurerAnalyticsData(
        this.selectedCompanyGenId
      );
    }
  }
}

//insurer analytic abhi



getInsurerAnalyticsData(selectedCompanyGenId?: string): void {

  const insurerAbbreviation =
    localStorage.getItem('regAbbreviation') || '';

  if (!insurerAbbreviation || !this.assignedCompanies?.length) {
    console.error('Insurer abbreviation or companies missing');
    return;
  }

  // ALL ya koi selection nahi = sabhi companies
  const companyIds =
    !selectedCompanyGenId || selectedCompanyGenId === 'ALL'
      ? this.assignedCompanies.map((company: any) => company.companyGenId)
      : [selectedCompanyGenId];

  const companyParams = companyIds
    .map(id => `companyGenIds=${encodeURIComponent(id)}`)
    .join('&');

  const request =
    `?insurerAbbreviation=${encodeURIComponent(insurerAbbreviation)}&${companyParams}`;

  console.log('Analytics Request:', request);

  this.service.getService(
    this.apiConstant.getAnalyticDashboardDataByInsurer,
    request
  ).subscribe({
    next: (res: any) => {

      console.log('Analytics Response:', res);

      this.fullData = res?.data || [];

      this.populateDropdownOptions();
      this.applyFilters();
    },
    error: (error: any) => {
      console.error('Analytics API Error:', error);
    }
  });
}

//

getInsurerBranches(selectedCompanyGenId: string = 'ALL'): void {

  const companyIds =
    selectedCompanyGenId === 'ALL'
      ? this.assignedCompanies.map(
          (company: any) => company.companyGenId
        )
      : [selectedCompanyGenId];

  if (!companyIds.length) {
    this.branchIdList = [];
    return;
  }

  const params = companyIds
    .map(id => `companyGenIds=${encodeURIComponent(id)}`)
    .join('&') + '&branchName=';

  this.service.getService(
    this.apiConstant.Get_Branch_Master_Details_By_Multiple_Company_Gen_Ids,
    '?' + params
  ).subscribe({
    next: (res: any) => {
      console.log('Insurer Branch API Response:', res);

      this.branchIdList = Array.isArray(res?.data)
        ? res.data.map((branch: any) => ({
            branchGenId: branch.branchGenId,
            branchName: branch.branchName,
            branchAbbreviation: branch.branchAbbreviation,
            companyGenId: branch.companyGenId
          }))
        : [];

      console.log('Insurer Branch List:', this.branchIdList);
    },
    error: (error: any) => {
      console.error('Insurer Branch API Error:', error);
      this.branchIdList = [];
    }
  });
}

//

getInsurerSurveyors(selectedCompanyGenId: string = 'ALL'): void {

  const companyIds =
    selectedCompanyGenId === 'ALL'
      ? this.assignedCompanies.map(
          (company: any) => company.companyGenId
        )
      : [selectedCompanyGenId];

  if (!companyIds.length) {
    this.surveyorList = [];
    return;
  }

  const params = companyIds
    .map(id => `companyGenIds=${encodeURIComponent(id)}`)
    .join('&') + '&professionalType=Surveyor';

  this.service.getService(
    this.apiConstant.Get_Users_By_Multiple_Company_Gen_Ids,
    '?' + params
  ).subscribe({
    next: (res: any) => {
      console.log('Insurer Surveyor API Response:', res);

      this.surveyorList = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.data)
          ? res.data.data
          : [];

      console.log('Insurer Surveyor List:', this.surveyorList);
    },
    error: (error: any) => {
      console.error('Insurer Surveyor API Error:', error);
      this.surveyorList = [];
    }
  });
}


getInsurerBackOfficeList(selectedCompanyGenId: string = 'ALL'): void {

  const companyIds =
    selectedCompanyGenId === 'ALL'
      ? this.assignedCompanies.map(
          (company: any) => company.companyGenId
        )
      : [selectedCompanyGenId];

  this.allAssistantList = [];
  this.assistantList = [];

  if (!companyIds.length) {
    return;
  }

  let completedRequests = 0;
  let allBackOfficers: any[] = [];

  companyIds.forEach((companyGenId: string) => {

    const request =
      `${encodeURIComponent(companyGenId)}` +
      `&professionalType=back-office`;

    this.service.getService(
      this.apiConstant.Get_Added_User_List,
      request
    ).subscribe({

      next: (response: any) => {

        console.log('Insurer Backoffice Response:', response);

        if (response?.httpStatus === 'OK' &&
            Array.isArray(response.data)) {

          allBackOfficers = [
            ...allBackOfficers,
            ...response.data
          ];
        }

        completedRequests++;

        if (completedRequests === companyIds.length) {
          this.allAssistantList = allBackOfficers;
          this.assistantList = [...allBackOfficers];

          console.log(
            'Insurer Backoffice List:',
            this.assistantList
          );
        }
      },

      error: (error: any) => {

        console.error('Insurer Backoffice API Error:', error);

        completedRequests++;

        if (completedRequests === companyIds.length) {
          this.allAssistantList = allBackOfficers;
          this.assistantList = [...allBackOfficers];
        }
      }
    });
  });
}



// reset filter start
resetInsurerFilters(): void {
  // Reset date filters
  this.fromDate = '';
  this.toDate = '';
  this.daysFrom = null;
  this.daysTo = null;

  // Reset dropdown filters
  this.statusFilter = '';
  this.branchFilter = '';
  this.surveyorFilter = '';
  this.createdByFilter = '';
  this.backOfficerFilter = '';
  this.deputingOfficeFilter = '';
  this.surveyTypeFilter = '';

  // Reset text filters
  this.insuredFilter = '';
  this.claimFilter = '';
  this.policyFilter = '';
  this.refFilter = '';

  // Reset company selection
  this.selectedCompanyGenId = 'ALL';

  // Maintain insurer abbreviation
  this.insurerFilter =
    localStorage.getItem('regAbbreviation') || '';

  // Reload all insurer analytics data
  this.getInsurerAnalyticsData();
}
// reset filter end

  ///////////////////////////////////////////chnges by Aayush start/////////////////////////////
  getAnalyticDashboardData() {
    this.service.getService(
      this.apiConstant.getAnalyticDashboardData,
      this.companyGenId
    ).subscribe({

      next: (res: any) => {

        console.log('API Response:', res);

        this.fullData = res?.data || [];

        this.populateDropdownOptions();

        this.applyFilters();
      },

      error: (error) => {
        console.error('Error fetching dashboard data:', error);
      }

    });
  }

  getBranchList(companyGenId: String): void {

    const request = `${companyGenId}&branchName=${''}`;

    this.service
      .getService(this.apiConstant.Get_Branch_Details, request)
      .subscribe({

        next: (response: any) => {

          if (response.httpStatus === 'OK') {

            this.branchIdList = response.data.map(
              (item: any) => ({
                branchGenId: item.branchGenId,
                branchName: item.branchName
              })
            );

            console.log('Branch List:', this.branchIdList);

          } else {

            this.branchIdList = [];

          }

        },

        error: (error) => {

          console.error('Branch API Error:', error);

        }

      });

  }

  getSurveyorList(): void {

    const request =
      `${encodeURIComponent(this.companyGenId)}` +
      `&professionalType=Surveyor`;

    this.service
      .getService(
        this.apiConstant.Get_Added_User_List,
        request
      )
      .subscribe({

        next: (response: any) => {

          console.log('Surveyor API Response:', response);

          if (response.httpStatus === 'OK') {

            this.allSurveyorList = response.data;

            this.surveyorList = [...this.allSurveyorList];

            console.log('Surveyor List:', this.surveyorList);

          } else {

            this.allSurveyorList = [];
            this.surveyorList = [];

          }

        },

        error: (error) => {

          console.error('Surveyor API Error:', error);

        }

      });

  }

  getBackOfficeList(): void {

    const request =
      `${encodeURIComponent(this.companyGenId)}` +
      `&professionalType=back-office`;

    this.service
      .getService(
        this.apiConstant.Get_Added_User_List,
        request
      )
      .subscribe({

        next: (response: any) => {

          console.log('Backoffice API Response:', response);

          if (response.httpStatus === 'OK') {

            this.allAssistantList = response.data;

            this.assistantList = [...this.allAssistantList];

            console.log('Backoffice List:', this.assistantList);

          } else {

            this.allAssistantList = [];
            this.assistantList = [];

          }

        },

        error: (error) => {

          console.error('Backoffice API Error:', error);

        }

      });

  }

  onBranchChange(branchName: any): void {
      // INSURER ANALYTICS: Branch aur Surveyor dropdown independent rahenge
  

if (this.isInsurerLogin) {

  this.surveyorFilter = '';
  this.backOfficerFilter = '';

  const selectedBranch = this.branchIdList.find(
    (x: any) => x.branchName === branchName
  );

  this.branchFilter = selectedBranch
    ? selectedBranch.branchName
    : '';

  // Purani values clear karo
  this.surveyorList = [];
  this.allSurveyorList = [];
  this.assistantList = [];
  this.allAssistantList = [];

  this.applyFilters();

  // All Branches select hone par API call nahi hogi
  if (!selectedBranch) {
    return;
  }

  const branchId = selectedBranch.branchGenId;
  const companyGenId = selectedBranch.companyGenId;

  // 1. Branch Wise Surveyor API
  const surveyorRequest =
    `${branchId}` +
    `&companyGenId=${encodeURIComponent(companyGenId)}` +
    `&professionalType=Surveyor`;

  console.log('Surveyor Request:', surveyorRequest);

  this.service.getService(
    this.apiConstant.Get_Add_User_List,
    surveyorRequest
  ).subscribe({
    next: (response: any) => {

      console.log('Branch Wise Surveyor Response:', response);

      this.surveyorList =
        response?.httpStatus === 'OK'
          ? response.data || []
          : [];

      this.allSurveyorList = [...this.surveyorList];

    },
    error: (error: any) => {
      console.error('Surveyor API Error:', error);
      this.surveyorList = [];
      this.allSurveyorList = [];
    }
  });

  // 2. Branch Wise Back Office API
  const backOfficeRequest =
    `${branchId}` +
    `&companyGenId=${encodeURIComponent(companyGenId)}` +
    `&professionalType=back-office`;

  console.log('Back Office Request:', backOfficeRequest);

  this.service.getService(
    this.apiConstant.Get_Add_User_List,
    backOfficeRequest
  ).subscribe({
    next: (response: any) => {

      console.log('Branch Wise Back Office Response:', response);

      this.assistantList =
        response?.httpStatus === 'OK'
          ? response.data || []
          : [];

      this.allAssistantList = [...this.assistantList];

    },
    error: (error: any) => {
      console.error('Back Office API Error:', error);
      this.assistantList = [];
      this.allAssistantList = [];
    }
  });

  return;
}



    this.surveyorFilter = '';
    this.backOfficerFilter = '';

    const selectedBranch = this.branchIdList.find(
      (x: any) => x.branchName === branchName
    );

    if (selectedBranch) {

      this.branchFilter = selectedBranch.branchName;

      // IMPORTANT
      this.applyFilters();

      // Surveyor API
      const surveyorRequest =
        `${selectedBranch.branchGenId}` +
        `&companyGenId=${encodeURIComponent(this.companyGenId)}` +
        `&professionalType=Surveyor`;

      this.service
        .getService(
          this.apiConstant.Get_Add_User_List,
          surveyorRequest
        )
        .subscribe({

          next: (response: any) => {

            if (response.httpStatus === 'OK') {

              this.surveyorList = response.data;

            } else {

              this.surveyorList = [];

            }

          },

          error: () => {

            this.surveyorList = [];

          }

        });

      // Backoffice API
      const assistantRequest =
        `${selectedBranch.branchGenId}` +
        `&companyGenId=${encodeURIComponent(this.companyGenId)}` +
        `&professionalType=back-office`;

      this.service
        .getService(
          this.apiConstant.Get_Add_User_List,
          assistantRequest
        )
        .subscribe({

          next: (response: any) => {

            if (response.httpStatus === 'OK') {

              this.assistantList = response.data;

            } else {

              this.assistantList = [];

            }

          },

          error: () => {

            this.assistantList = [];

          }

        });

    } else {

      this.branchFilter = '';

      this.applyFilters();

      this.getSurveyorList();

      this.getBackOfficeList();

    }

  }

  onInsurerChange(): void {

    this.deputingOfficeFilter = '';

    // no insurer selected
    if (!this.insurerFilter) {

      this.filteredDeputingOfficeList =
        [...this.uniqueDeputingOfficeList];

      this.applyFilters();

      return;
    }

    // insurer wise offices
    const filteredData = this.fullData.filter(
      (x: any) =>
        x.insurer_name === this.insurerFilter
    );

    this.filteredDeputingOfficeList =
      [...new Set(
        filteredData
          .map((x: any) => x.deputing_office_name)
          .filter((x: any) => x)
      )].sort();

    this.applyFilters();
  }

  onInsurerInput(event: any): void {

    const abbreviation =
      event.target.value?.trim();

    if (!abbreviation) {

      this.filteredInsurers = [];

      this.insurerFilter = '';

      this.filteredDeputingOfficeList =
        [...this.uniqueDeputingOfficeList];

      this.applyFilters();

      return;
    }

    this.service
      .getService(
        this.apiConstant.Basic_Abbreviation,
        abbreviation
      )
      .subscribe({

        next: (res: any) => {

          if (
            res.httpStatus === 'OK' &&
            res.data?.length > 0
          ) {

            this.filteredInsurers =
              res.data;

          } else {

            this.filteredInsurers = [];

          }

        },

        error: (error: any) => {

          console.error(
            'Insurer API Error:',
            error
          );

          this.filteredInsurers = [];

        }

      });

  }
  onInsurerSelected(event: any): void {

    const selectedInsurer =
      event.option.value;

    this.insurerFilter =
      selectedInsurer;

    const filteredData =
      this.fullData.filter(
        (x: any) =>
          x.insurer_name === selectedInsurer
      );

    this.filteredDeputingOfficeList =
      [...new Set(
        filteredData
          .map((x: any) =>
            x.deputing_office_name
          )
          .filter((x: any) => x)
      )].sort();

    this.deputingOfficeFilter = '';

    this.applyFilters();
  }
  ///////////////////////////////////////////chnges by Aayush end/////////////////////////////
}
