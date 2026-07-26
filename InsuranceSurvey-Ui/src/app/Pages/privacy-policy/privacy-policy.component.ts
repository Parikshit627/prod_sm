import { Component, OnInit } from '@angular/core';

interface CookiePrefs {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  ts: number;
}

@Component({
  selector: 'app-privacy-policy',
  templateUrl: './privacy-policy.component.html',
  styleUrls: ['./privacy-policy.component.scss']
})
export class PrivacyPolicyComponent implements OnInit {
  showCookieBar: boolean = false;
  showPrefs: boolean = false;
  cookiePrefs: CookiePrefs = {
    essential: true,
    analytics: true,
    marketing: false,
    ts: 0
  };

  ngOnInit(): void {
    this.loadPrefs();
    if (!this.cookiePrefs.ts) {
      this.showCookieBar = true;
    } else {
      this.applyPrefs();
    }
  }

  loadPrefs(): void {
    try {
      const raw = localStorage.getItem('sm_cookies');
      if (raw) {
        this.cookiePrefs = JSON.parse(raw);
      }
    } catch (e) {
      console.error('Error loading cookie preferences:', e);
    }
  }

  savePrefs(): void {
    try {
      this.cookiePrefs.ts = Date.now();
      localStorage.setItem('sm_cookies', JSON.stringify(this.cookiePrefs));
      this.applyPrefs();
      this.showCookieBar = false;
    } catch (e) {
      console.error('Error saving cookie preferences:', e);
    }
  }

  togglePrefs(): void {
    this.showPrefs = !this.showPrefs;
  }

  acceptAll(): void {
    this.cookiePrefs = {
      essential: true,
      analytics: true,
      marketing: true,
      ts: Date.now()
    };
    this.savePrefs();
  }

  applyPrefs(): void {
    // Implement toggles here: enable/disable analytics/marketing SDKs
    console.log('Cookie preferences applied:', this.cookiePrefs);
    // Example: if (this.cookiePrefs.analytics) { initializeAnalytics(); }
  }
}