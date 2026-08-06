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

  constructor(private router: Router, private service: CommonService, private dialog: MatDialog) { }
  ngOnInit() {
    this.populateDropdownOptions();
    this.companyGenId = localStorage.getItem('companyGenId');
    this.getBranchList(this.companyGenId);
    this.getSurveyorList();
    this.getBackOfficeList();
    this.getAnalyticDashboardData();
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
    if (this.insurerFilter) {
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

    this.filteredData = data;
    this.currentPage = 1;
    this.updatePaginatedData();

    if (this.paginatedData.length > 0) {
      this.tableHeaders = Object.keys(this.paginatedData[0]);
    } else {
      this.tableHeaders = [];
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

  getRecordValue(row: any, col: string): any {

    const value = row[col];

    if (
      col.toLowerCase().includes('date') &&
      value
    ) {

      // only date format
      return new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });

    }

    return value;
  }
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
