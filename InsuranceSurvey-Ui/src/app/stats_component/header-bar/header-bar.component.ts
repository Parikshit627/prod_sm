import { Component, OnInit, OnDestroy, ElementRef, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/service/common.service';
import { SideNavService } from 'src/app/service/SideNavService';
import { API_PATH } from 'src/environment/api-constant';
import { appendReactAuth } from '../../utils/react-auth.util';
import { interval, Subscription } from 'rxjs';
import { APP_CONSTANTS } from 'src/app/Constants/app-constant';
import { appendReactSessionParams } from 'src/app/service/react-session';

@Component({
  selector: 'app-header-bar',
  templateUrl: './header-bar.component.html',
  styleUrls: ['./header-bar.component.scss'],
})
export class HeaderBarComponent implements OnInit, OnDestroy {
  isSidenavOpen: boolean = false;
  userName: any;
  role: any;
  creditUsed: any;
  creditAssigned: any;
  apiConstant = API_PATH;
  appConstant = APP_CONSTANTS;
  viewCredit: boolean = false;
  services: string[] = [];
  sidebarOpen = false;
  isDropdownOpen: boolean = false;
  isInsurerDashboard = false;//abhi
  currentTime: string = '';
  isVisible: boolean = true;
  private timeSubscription: Subscription | undefined;
  fullName: any;
  logoUUID: any;
  regAbbreviation: any;
  reactApplicationLink: any;
  analyticsApplicationLink: any;
  companyGenId: any;
  logoImage: string = 'assets/Act_logo/userIcon.jpg'; // Default image path
  constructor(
    private sideNavService: SideNavService,
    private router: Router,
    private service: CommonService,
    private eRef: ElementRef
  ) { }

  ngOnInit(): void {
    this.userName = localStorage.getItem('userName');
    this.fullName = localStorage.getItem('fullName')
    this.logoUUID = localStorage.getItem('logoUUID')
    this.regAbbreviation = localStorage.getItem('regAbbreviation')
    this.reactApplicationLink = `${API_PATH.reactApplicationLink}`;
    this.analyticsApplicationLink = `${API_PATH.analyticsApplicationLink}`;
    this.companyGenId = localStorage.getItem('companyGenId');
   // Insurer login identification
this.isInsurerDashboard =
  localStorage.getItem('loginType') === 'insurer';

console.log('Login Type:', localStorage.getItem('loginType'));
console.log('Is Insurer Dashboard:', this.isInsurerDashboard);
    if (this.logoUUID) {
      const request = `${this.logoUUID}&regAbbreviation=${this.regAbbreviation}&uploadType=logo`

      this.service.getService(this.apiConstant.GET_File_Syste_Data_RegAbbreviation, request).subscribe(
        (response: any) => {
          if (response?.base64Data) {
            const base64String = response.base64Data;
            // const mimeType = getMimeType('image/jpeg'); // Adjust mimeType based on logo format
            const blob = base64ToBlob(base64String, 'image/jpeg');

            const reader = new FileReader();
            reader.onload = () => {
              this.logoImage = reader.result as string; // Update to base64 image if available
              console.log('Logo image loaded:', this.logoImage);
            };
            reader.readAsDataURL(blob);
          }
        },
        (error) => {
          console.error(`Error fetching base64 for logoUUID ${this.logoUUID}:`, error);
          // Keep default image in case of error
        }
      );
    } else {
      console.warn('No logoUUID found in localStorage. Using default image.');
      // logoImage already set to default path
    }
    function getMimeType(extension: string): string {
      switch (extension.toLowerCase()) {
        case 'jpg':
        case 'jpeg': return 'image/jpeg';
        case 'png': return 'image/png';

        default: return 'application/octet-stream';
      }

    }

    this.services = localStorage.getItem('service')?.split(',') || [];
    console.log("services", this.services);
    // this.creditDetails();
    this.updateTime();
    this.timeSubscription = interval(1000).subscribe(() => this.updateTime());


    function base64ToBlob(base64Data: string, contentType: string = 'application/octet-stream'): Blob {
      try {
        // Remove data URL prefix if present (e.g., "data:image/png;base64,")
        const base64Clean = base64Data.replace(/^data:[^;]+;base64,/, '');

        // Decode base64 string
        const byteCharacters = atob(base64Clean);
        const byteArray = new Uint8Array(byteCharacters.length);

        // Convert characters to byte values
        for (let i = 0; i < byteCharacters.length; i++) {
          byteArray[i] = byteCharacters.charCodeAt(i);
        }

        // Create and return Blob
        return new Blob([byteArray], { type: contentType });
      } catch (error) {
        console.error('Error converting base64 to Blob:', error);
        throw new Error('Invalid base64 string');
      }
    }
  }

  ngOnDestroy(): void {
    if (this.timeSubscription) {
      this.timeSubscription.unsubscribe();
    }
  }

  updateTime() {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  }

  // creditDetails() {
  //   this.service
  //     .getService(this.apiConstant.Get_Credit_Details, this.companyGenId)
  //     .subscribe((res: any) => {
  //       if (res.data.usedCredit != null && res.data.assignedCredit != null) {
  //         this.viewCredit = true;
  //         this.creditUsed = res.data.usedCredit;
  //         this.creditAssigned = res.data.assignedCredit;
  //         localStorage.setItem('creditUsed', res.data.usedCredit);
  //         localStorage.setItem('creditAssigned', res.data.assignedCredit);
  //       }
  //     });
  // }

  getReactLink(type: string): string {
    if (type === 'pi-dashboard') {
      return appendReactAuth(`${this.reactApplicationLink}pi-dashboard`);
    }
    return appendReactAuth(`${this.reactApplicationLink}?type=${type}`);
  }

  toggleSideNav() {
    this.isSidenavOpen = !this.isSidenavOpen;
    this.sideNavService.setSideNavState(this.isSidenavOpen);
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  toggleTheme() {
    document.body.classList.toggle('dark-theme');
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  toggleVisibility() {
    this.isVisible = !this.isVisible;
    // Add visibility toggle logic here
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: Event) {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.isDropdownOpen = false;
    }
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  navigateToSettings() {
    this.router.navigate(['/Setting']);
  }

  navigateToProfile() {
    this.router.navigate(['/profile']);
  }
}
