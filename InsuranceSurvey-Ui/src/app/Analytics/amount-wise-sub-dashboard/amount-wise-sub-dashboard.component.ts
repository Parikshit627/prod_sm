// amount-wise-sub-dashboard.component.ts

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatExpansionModule } from '@angular/material/expansion';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

interface Range {
  label: string;
  count: number;
}

interface Category {
  name: string;
  ranges: Range[];
  total: number;
}

@Component({
  selector: 'app-amount-wise-sub-dashboard',
  standalone: true,
  imports: [CommonModule, MatExpansionModule, NgChartsModule],
  templateUrl: './amount-wise-sub-dashboard.component.html',
  styleUrls: ['./amount-wise-sub-dashboard.component.scss']
})
export class AmountWiseSubDashboardComponent {
  data: Category[] = [
    {
      name: 'Fire',
      ranges: [
        { label: '0 - 1 Lac', count: 15 },
        { label: '1 - 10 Lacs', count: 25 },
        { label: '> 10 Lacs', count: 10 }
      ],
      total: 50
    },
    {
      name: 'Marine',
      ranges: [
        { label: '0 - 25,000', count: 8 },
        { label: '25,000 - 1 Lac', count: 12 },
        { label: '> 1 Lac', count: 5 }
      ],
      total: 25
    },
    {
      name: 'Engineering',
      ranges: [
        { label: '0 - 50,000', count: 6 },
        { label: '50,000 - 2.5 Lacs', count: 9 },
        { label: '> 2.5 Lacs', count: 3 }
      ],
      total: 18
    },
    {
      name: 'Motor',
      ranges: [
        { label: '0 - 10,000', count: 35 },
        { label: '10,000 - 50,000', count: 40 },
        { label: '> 50,000', count: 15 }
      ],
      total: 90
    },
    {
      name: 'Misc',
      ranges: [
        { label: '0 - 25,000', count: 4 },
        { label: '25,000 - 1 Lac', count: 6 },
        { label: '> 1 Lac', count: 2 }
      ],
      total: 12
    },
    {
      name: 'LOP',
      ranges: [
        { label: '0 - 1 Lac', count: 8 },
        { label: '1 - 10 Lacs', count: 12 },
        { label: '> 10 Lacs', count: 4 }
      ],
      total: 24
    },
    {
      name: 'Crop',
      ranges: [
        { label: '0 - 10,000', count: 6 },
        { label: '10,000 - 50,000', count: 4 },
        { label: '> 50,000', count: 2 }
      ],
      total: 12
    }
  ];

  viewMode: 'table' | 'chart' = 'table'; // Default to table view

  barChartType: ChartType = 'bar';

  barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { title: { display: true, text: 'Category and Range' } },
      y: { title: { display: true, text: 'Count' }, beginAtZero: true }
    },
    plugins: {
      legend: {
        display: false // No need for legend since it's a single dataset
      },
      tooltip: {
        enabled: true,
        callbacks: {
          label: (context) => `${context.label}: ${context.raw || 0} surveys`
        }
      }
    }
  };

  getChartData(): ChartData<'bar'> {
    const labels: string[] = [];
    const data: number[] = [];
    const backgroundColors: string[] = [];
    const borderColors: string[] = [];
    const hoverBackgroundColors: string[] = [];

    this.data.forEach((cat, catIndex) => {
      cat.ranges.forEach((range, rangeIndex) => {
        labels.push(`${cat.name}: ${range.label}`);
        data.push(range.count);
        const colorIndex = (catIndex * cat.ranges.length + rangeIndex) % 3; // Cycle through 3 colors
        backgroundColors.push(['#4CAF50', '#2196F3', '#FF9800'][colorIndex]);
        borderColors.push(['#388E3C', '#1976D2', '#F57C00'][colorIndex]);
        hoverBackgroundColors.push(['#66BB6A', '#42A5F5', '#FFB74D'][colorIndex]);
      });
    });

    return {
      labels,
      datasets: [
        {
          data,
          label: 'Survey Counts',
          backgroundColor: backgroundColors,
          borderColor: borderColors,
          borderWidth: 1,
          hoverBackgroundColor: hoverBackgroundColors
        }
      ]
    };
  }
}