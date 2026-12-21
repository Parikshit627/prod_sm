import { Component, OnInit } from '@angular/core';
import { SideNavService } from './service/SideNavService';
import { Router, NavigationEnd } from '@angular/router';
import { LoaderService } from './loader.service';
import { filter } from 'rxjs';
import { API_PATH } from 'src/environment/api-constant';
import { CommonService } from './service/common.service';
import { SeoService } from './service/seo.service';
import { isPlatformBrowser } from '@angular/common';
import { Inject, PLATFORM_ID } from '@angular/core';
import { LiveMeetingService } from './service/live-meeting.service';//abhi


@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  title = 'ActInsureTechui';
  isHeaderVisible: boolean = true;
  isLoading = false;
  apiConstant = API_PATH;
  userName: any;
  viewCredit: boolean = false;
  creditUsed: any;
  creditAssigned: any;



  constructor(
    private router: Router,
    private loaderService: LoaderService,
    private service: CommonService,
    private seoService: SeoService,
    public liveMeetingService: LiveMeetingService,//abhi
    @Inject(PLATFORM_ID) private platformId: object
  ) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.userName = localStorage.getItem('userName');
    }

    // Handle header visibility based on route
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const currentUrl = this.router.url.split(/[?#]/)[0];
        const userName = isPlatformBrowser(this.platformId) ? localStorage.getItem('userName') : null;
        
const isInsurerDashboard =
  currentUrl.includes('insurer-dashboard');

const isLoginPage =
  currentUrl.includes('login');

this.isHeaderVisible = isInsurerDashboard || (
  !!userName && !(
    currentUrl.includes('home') ||
    currentUrl === '/' ||
    currentUrl === '' ||
    isLoginPage ||
    currentUrl.includes('download-center') ||
    currentUrl.includes('apk')
  )
);


        const finalUrl = event.urlAfterRedirects || currentUrl;
        this.seoService.updateForRoute(finalUrl);
      });

    // Initial SEO render for first route load.
    this.seoService.updateForRoute(this.router.url || '/');

    // Subscribe to loader state
    this.loaderService.isLoading$.subscribe((loading) => {
      this.isLoading = loading;
    });

    // API call to trigger loader and set credit info
    // this.service
    //   .getService(this.apiConstant.Get_Credit_Details, this.userName)
    //   .subscribe((res: any) => {
    //     if (res.data?.usedCredit != null && res.data?.assignedCredit != null) {
    //       this.viewCredit = true;
    //       this.creditUsed = res.data.usedCredit;
    //       this.creditAssigned = res.data.assignedCredit;
    //     }
    //   });
  }
}
