import { Component } from '@angular/core';
import { API_PATH } from 'src/environment/api-constant';

@Component({
  selector: 'app-analytics-html-view',
  templateUrl: './analytics-html-view.component.html',
  styleUrls: ['./analytics-html-view.component.scss']
})
export class AnalyticsHtmlViewComponent {

  analyticsHtmlUrl=API_PATH.analytics_Html;
}
