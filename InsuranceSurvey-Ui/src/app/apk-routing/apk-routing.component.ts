import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-apk-routing',
  templateUrl: './apk-routing.component.html',
  styleUrls: ['./apk-routing.component.scss']
})
export class ApkRoutingComponent  implements OnInit {
   
  private redirectTimeout: any;
  private appOpened = false;

ngOnInit(): void {
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.openApp();
  }

  ngOnDestroy(): void {
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    clearTimeout(this.redirectTimeout);
  }

  onVisibilityChange = () => {
    if (document.hidden) {
      this.appOpened = true;
      clearTimeout(this.redirectTimeout);
    }
  };
  
  openApp() {
    const appScheme = 'insurance_tagging://open';
    const playStoreUrl =
      'https://play.google.com/store/apps/details?id=com.maquib24.insurance_tagging';

    // Attempt to open app
    window.location.href = playStoreUrl;

    // Redirect to Play Store only if app did NOT open
    this.redirectTimeout = setTimeout(() => {
      if (!this.appOpened) {
        window.location.href = playStoreUrl;
      }
    }, 1500);
  }
}
