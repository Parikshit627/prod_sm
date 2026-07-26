// analyticsDashboard.module.ts

import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AngularMaterialModule } from 'src/app/angular-material.module';
import { AnalyticsDashboardComponent } from './analytics-dashboard/analytics-dashboard.component';
import { NgChartsModule } from 'ng2-charts';
import { AmountWiseSubDashboardComponent } from './amount-wise-sub-dashboard/amount-wise-sub-dashboard.component';
import { AnalyticsHtmlViewComponent } from './analytics-html-view/analytics-html-view.component';

@NgModule({
  declarations: [
    AnalyticsDashboardComponent,
    AnalyticsHtmlViewComponent // Only non-standalone components go here
  ],
  imports: [
    CommonModule,
    FormsModule,
    NgChartsModule,
    AngularMaterialModule,
    AmountWiseSubDashboardComponent // Import the standalone component
  ],
  exports: [
    AnalyticsDashboardComponent,
    AmountWiseSubDashboardComponent // Re-export the standalone component
  ],
  providers: [DatePipe]
})
export class AnalyticsDashboardModule { }