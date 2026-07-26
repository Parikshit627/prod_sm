import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ChartData, ChartOptions } from 'chart.js';

export interface SurveyData {
  insurer: string;
  fire: number;
  marine: number;
  engineering: number;
  motor: number;
  misc: number;
  lop: number;
  crop: number;
  total: number;
}

@Component({
  selector: 'app-analytics-dashboard',
  templateUrl: './analytics-dashboard.component.html',
  styleUrls: ['./analytics-dashboard.component.scss']
})
export class AnalyticsDashboardComponent implements OnInit {
  filterForm!: FormGroup;
  financialYears: string[] = [
    '2021-22',
    '2022-23',
    '2023-24',
    '2024-25'
  ];
  scopes: string[] = [
    'Whole Company',
    'Surveyor'
  ];
  surveyors: string[] = [
    'Surveyor A',
    'Surveyor B',
    'Surveyor C',
    'Surveyor D',
    'Surveyor E'
  ];
  displayedColumns: string[] = [
    'insurer', 'fire', 'marine', 'engineering',
    'motor', 'misc', 'lop', 'crop', 'total'
  ];

  surveyData: SurveyData[] = [
    { insurer: 'ICICI Lombard', fire: 45, marine: 23, engineering: 12, motor: 67, misc: 8, lop: 15, crop: 12, total: 182 },
    { insurer: 'HDFC ERGO', fire: 38, marine: 19, engineering: 15, motor: 52, misc: 6, lop: 18, crop: 9, total: 157 },
    { insurer: 'Bajaj Allianz', fire: 29, marine: 16, engineering: 9, motor: 43, misc: 4, lop: 8, crop: 6, total: 115 },
    { insurer: 'New India', fire: 34, marine: 21, engineering: 18, motor: 38, misc: 5, lop: 22, crop: 14, total: 152 },
    { insurer: 'United India', fire: 28, marine: 14, engineering: 11, motor: 29, misc: 3, lop: 12, crop: 7, total: 104 },
    { insurer: 'Oriental Insurance', fire: 22, marine: 12, engineering: 8, motor: 25, misc: 2, lop: 9, crop: 5, total: 83 }
  ];

  originalSurveyData: SurveyData[] = [...this.surveyData];

  grandTotal = {
    fire: 196, marine: 105, engineering: 73, motor: 254,
    misc: 28, lop: 84, crop: 53, total: 793
  };

  showCharts: boolean = false;

  // Doughnut Chart Data
  doughnutChartData: ChartData<'doughnut'> = {
    labels: ['Fire', 'Marine', 'Engineering', 'Motor', 'Misc', 'LOP', 'Crop'],
    datasets: [{
      data: [
        this.grandTotal.fire,
        this.grandTotal.marine,
        this.grandTotal.engineering,
        this.grandTotal.motor,
        this.grandTotal.misc,
        this.grandTotal.lop,
        this.grandTotal.crop
      ],
      backgroundColor: ['#f43f5e', '#4f46e5', '#10b981', '#f59e0b', '#8b5cf6', '#f97316', '#06b6d4']
    }]
  };

  doughnutChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right', labels: { font: { size: 11 } } }
    }
  };

  // Bar Chart Data
  barChartData: ChartData<'bar'> = {
    labels: this.surveyData.map(row => row.insurer),
    datasets: [
      { data: this.surveyData.map(row => row.fire), label: 'Fire', backgroundColor: '#f43f5e' },
      { data: this.surveyData.map(row => row.marine), label: 'Marine', backgroundColor: '#4f46e5' },
      { data: this.surveyData.map(row => row.engineering), label: 'Engineering', backgroundColor: '#10b981' },
      { data: this.surveyData.map(row => row.motor), label: 'Motor', backgroundColor: '#f59e0b' },
      { data: this.surveyData.map(row => row.misc), label: 'Misc', backgroundColor: '#8b5cf6' },
      { data: this.surveyData.map(row => row.lop), label: 'LOP', backgroundColor: '#f97316' },
      { data: this.surveyData.map(row => row.crop), label: 'Crop', backgroundColor: '#06b6d4' }
    ]
  };

  barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { stacked: true },
      y: { stacked: true, beginAtZero: true }
    },
    plugins: {
      legend: { position: 'top', labels: { font: { size: 11 } } }
    }
  };

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.filterForm = this.fb.group({
      filterType: new FormControl(null),
      startDate: new FormControl(null),
      endDate: new FormControl(null),
      financialYear: new FormControl(null),
      scope: new FormControl(null),
      surveyor: new FormControl(null)
    });
  }

  toggleCharts() {
    this.showCharts = !this.showCharts;
  }

  onFilterTypeChange(filterType: string | null) {
    this.filterForm.patchValue({
      startDate: null,
      endDate: null,
      financialYear: null,
      scope: null,
      surveyor: null
    });
    this.surveyData = [...this.originalSurveyData];
    this.updateCharts();
    this.calculateGrandTotal();
  }

  onScopeChange(scope: string | null) {
    if (scope === 'Whole Company') {
      this.filterForm.patchValue({ surveyor: null });
      this.surveyData = [...this.originalSurveyData];
      this.updateCharts();
      this.calculateGrandTotal();
    }
  }

  isSearchEnabled(): boolean {
    const filterType = this.filterForm.get('filterType')?.value;
    if (!filterType) return false;
    if (filterType === 'Custom Period') {
      const startDate = this.filterForm.get('startDate')?.value;
      const endDate = this.filterForm.get('endDate')?.value;
      return !!(startDate && endDate);
    }
    if (filterType === 'Financial Year') {
      return !!this.filterForm.get('financialYear')?.value;
    }
    if (filterType === 'Scope') {
      const scope = this.filterForm.get('scope')?.value;
      if (scope === 'Whole Company') return true;
      if (scope === 'Surveyor') return !!this.filterForm.get('surveyor')?.value;
    }
    return false;
  }

  onSearch() {
    const filterType = this.filterForm.get('filterType')?.value;
    if (filterType === 'Custom Period') {
      const startDate = this.filterForm.get('startDate')?.value;
      const endDate = this.filterForm.get('endDate')?.value;
      console.log('Filter: Custom Period', {
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString()
      });
      // TODO: Implement date range filtering
    } else if (filterType === 'Financial Year') {
      const financialYear = this.filterForm.get('financialYear')?.value;
      console.log('Filter: Financial Year', { financialYear });
      // TODO: Implement financial year filtering
    } else if (filterType === 'Scope') {
      const scope = this.filterForm.get('scope')?.value;
      if (scope === 'Whole Company') {
        console.log('Filter: Scope', { scope: 'Whole Company' });
        this.surveyData = [...this.originalSurveyData];
      } else if (scope === 'Surveyor') {
        const surveyor = this.filterForm.get('surveyor')?.value;
        console.log('Filter: Scope', { scope: 'Surveyor', surveyor });
        // Simulate surveyor filtering
        this.surveyData = this.originalSurveyData.filter((data, index) => 
          index % this.surveyors.length === this.surveyors.indexOf(surveyor)
        );
      }
      this.updateCharts();
      this.calculateGrandTotal();
    }
  }

  calculateGrandTotal() {
    this.grandTotal = this.surveyData.reduce((acc, row) => {
      acc.fire += row.fire;
      acc.marine += row.marine;
      acc.engineering += row.engineering;
      acc.motor += row.motor;
      acc.misc += row.misc;
      acc.lop += row.lop;
      acc.crop += row.crop;
      acc.total += row.total;
      return acc;
    }, { fire: 0, marine: 0, engineering: 0, motor: 0, misc: 0, lop: 0, crop: 0, total: 0 });
    this.updateCharts();
  }

  updateCharts() {
    this.doughnutChartData = {
      labels: ['Fire', 'Marine', 'Engineering', 'Motor', 'Misc', 'LOP', 'Crop'],
      datasets: [{
        data: [
          this.grandTotal.fire,
          this.grandTotal.marine,
          this.grandTotal.engineering,
          this.grandTotal.motor,
          this.grandTotal.misc,
          this.grandTotal.lop,
          this.grandTotal.crop
        ],
        backgroundColor: ['#f43f5e', '#4f46e5', '#10b981', '#f59e0b', '#8b5cf6', '#f97316', '#06b6d4']
      }]
    };

    this.barChartData = {
      labels: this.surveyData.map(row => row.insurer),
      datasets: [
        { data: this.surveyData.map(row => row.fire), label: 'Fire', backgroundColor: '#f43f5e' },
        { data: this.surveyData.map(row => row.marine), label: 'Marine', backgroundColor: '#4f46e5' },
        { data: this.surveyData.map(row => row.engineering), label: 'Engineering', backgroundColor: '#10b981' },
        { data: this.surveyData.map(row => row.motor), label: 'Motor', backgroundColor: '#f59e0b' },
        { data: this.surveyData.map(row => row.misc), label: 'Misc', backgroundColor: '#8b5cf6' },
        { data: this.surveyData.map(row => row.lop), label: 'LOP', backgroundColor: '#f97316' },
        { data: this.surveyData.map(row => row.crop), label: 'Crop', backgroundColor: '#06b6d4' }
      ]
    };
  }

  onExport(): void {
    console.log('Export to Excel clicked');
    // TODO: Implement Excel export
  }
}