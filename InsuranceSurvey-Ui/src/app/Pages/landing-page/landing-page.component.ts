import { Component, AfterViewInit, OnDestroy, HostListener, OnInit, NgZone, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Meta, Title } from '@angular/platform-browser';
import { isPlatformBrowser } from '@angular/common';
import { Inject, PLATFORM_ID } from '@angular/core';
import { ContactPopupComponent } from '../contact-popup/contact-popup.component';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { ConfirmDialogComponent } from 'src/app/Pages/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
  host: {
    '[class.dark-mode]': 'isDarkMode'
  }
})
export class LandingPageComponent implements OnInit, AfterViewInit, OnDestroy {
  contactForm: FormGroup;
  subscribeEmail = '';
  navOpen = false;
  currentIndex = 0;
  activeSection: 'home' | 'blog' = 'home';
  private autoSlideInterval: any;
  isDarkMode = false;
  isScrolled = false;
  plans: any[] = [];
  isLoadingPricing = false;
  apiConstant = API_PATH;
  private readonly canonicalUrl = 'https://surveymaster.in/insuretech';
  private readonly structuredDataScriptId = 'surveymaster-seo-jsonld';
  private scrollListener: any;
  private readonly isBrowser: boolean;

  // Features from the snippet
  features = [
    { 
      icon: 'fas fa-microchip', 
      title: 'Advanced Survey Automation', 
      desc: 'Our **survey software** leverages AI to automate repetitive tasks, allowing surveyors to focus on accuracy and complex damage assessment. Reduce manual entry by 80%.' 
    },
    { 
      icon: 'fas fa-file-signature', 
      title: 'IRDA Compliant Reporting', 
      desc: 'Generate professional, IRDA-compliant **insurance survey reports** instantly. Our platform ensures all mandatory fields and photographic evidence are captured accurately.' 
    },
    { 
      icon: 'fas fa-network-wired', 
      title: 'Real-time Claim Intimation', 
      desc: 'Speed up the **claim management** process with real-time sync between field surveyors and back-office teams. Data is always available when you need it.' 
    },
    { 
      icon: 'fas fa-robot', 
      title: 'AI Damage Detection', 
      desc: 'Utilize state-of-the-art computer vision for **vehicle damage detection**. AI models identify parts and severity automatically for fast repair cost estimation.' 
    },
    { 
      icon: 'fas fa-shield-check', 
      title: 'Secure Data Handling', 
      desc: 'Top-tier security for all your **insurance claim data**. Engineering-grade precision for accurate claims assessment and compliance with Indian regulations.' 
    },
    { 
      icon: 'fas fa-mobile-alt', 
      title: 'Mobile-First Workflow', 
      desc: 'A robust **digital survey platform** supporting Motor, Marine, Engineering, and Livestock categories with seamless mobile-to-cloud synchronization.' 
    }
  ];

  testimonials = [
    {
      name: 'Bhopendra Singh',
      title: 'Senior Surveyor (Motor & Non-Motor)',
      text: "As the first cloud-based non-motor claims solution, SurveyMaster delivers 24×7 accessibility and rock-solid reliability. Rajiv Chauhan's deep industry insight and practical design have produced a tool that accelerates survey turnaround, elevates accuracy, and instills confidence in both insurers and their clients. It's a true marvel for today's professionals and tomorrow's leaders.",
      initials: 'BS'
    },
    {
      name: 'RK Jain',
      title: 'Senior Surveyor (Motor & Non-Motor)',
      text: "SurveyMaster has completely transformed our field operations. Its seamless offline-to-online data synchronization turns days of manual reconciliation into minutes of flawless reporting—while preserving absolute data integrity. This isn't just a workflow upgrade powered by RC's vision; it's the cornerstone for next-generation surveyors, enabling insurers to settle claims faster and policyholders to enjoy a smoother, more transparent experience.",
      initials: 'RJ'
    },
    {
      name: 'VK Gulati',
      title: 'Senior Surveyor (Motor & Non-Motor)',
      text: "Guided by RC and powered by SurveyMaster, our response rates soared from 58% to 89% in just three months. Its intuitive interface engages respondents, automated reminders cut follow-up time by 70%, and real-time AI-powered analytics turn raw data into actionable insights before we even leave the field. SurveyMaster doesn't just streamline our work—it empowers us to deliver unprecedented speed and precision.",
      initials: 'VG'
    }
  ];

  partners = [
    { src: 'assets/Act_logo/trustedpartnertata.png', alt: 'TATA AIG Insurance' },
    { src: 'assets/GIC_Insurance_Logos/1.png', alt: 'Survey Master' },
    { src: 'assets/GIC_Insurance_Logos/2.png', alt: 'ACKO Insurance' },
    { src: 'assets/GIC_Insurance_Logos/3.png', alt: 'SBI' },
    { src: 'assets/GIC_Insurance_Logos/4.png', alt: 'HDFC' },
    { src: 'assets/GIC_Insurance_Logos/5.png', alt: 'Reliance' },
    { src: 'assets/GIC_Insurance_Logos/6.png', alt: 'ICICI' },
    { src: 'assets/GIC_Insurance_Logos/7.png', alt: 'United India' },
    { src: 'assets/GIC_Insurance_Logos/8.png', alt: 'New India' },
    { src: 'assets/GIC_Insurance_Logos/9.png', alt: 'Oriental' },
    { src: 'assets/GIC_Insurance_Logos/10.png', alt: 'National' },
    { src: 'assets/GIC_Insurance_Logos/11.png', alt: 'Liberty' },
    { src: 'assets/GIC_Insurance_Logos/12.png', alt: 'Magma' },
    { src: 'assets/GIC_Insurance_Logos/13.png', alt: 'Iffco Tokia' },
  ];

  blogPosts = [
    {
      category: 'AI Technology',
      title: 'The Future of AI in Insurance Claims',
      desc: 'Exploring how artificial intelligence is revolutionizing the insurance claims process and what to expect in the coming years.',
      icon: 'fas fa-robot',
      link: '#',
      accent: false
    },
    {
      category: 'Industry Trends',
      title: 'Digital Transformation in Insurance',
      desc: 'How insurance companies are adapting to digital transformation and the role of automation in improving efficiency.',
      icon: 'fas fa-chart-line',
      link: '#',
      accent: true
    },
    {
      category: 'Security',
      title: 'Data Security in Claims Automation',
      desc: 'Best practices for ensuring data security and privacy in automated insurance claims processing systems.',
      icon: 'fas fa-shield-alt',
      link: '#',
      accent: false
    }
  ];

  constructor(
    private fb: FormBuilder,
    private route: Router,
    private dialog: MatDialog,
    private service: CommonService,
    private titleService: Title,
    private metaService: Meta,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.contactForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      message: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit() {
    if (this.isBrowser) {
      this.initTheme();
    }
    this.fetchPricing();
  }

  private setupSeoMeta(): void {
    const siteTitle = 'SurveyMaster - AI Insurance Survey & Claims Automation Platform';
    const description = 'SurveyMaster is an AI-powered insurance survey and claims automation platform for motor and non-motor inspections, claim intimation, damage assessment, reporting, and compliance workflows.';
    const keywords = this.buildKeywordString([
      'SurveyMaster',
      'survey master',
      'insurance survey software',
      'insurance claims automation',
      'AI damage detection',
      'motor survey report software',
     'Motor Survey Report Software',
      'motor survey report',
      'motor survey',
      'vehicle damage assessment',
      'motor insurance claims',
      'non motor claims',
      'claim intimation software',
      'insurance inspection app',
      'AI insurance platform',
      'digital insurance survey',
      'loss assessor software',
      'surveyors app',
      'survey portal',
      'insurance claim management',
      'claims processing software',
      'automated claim reporting',
      'real time claim tracking',
      'insurance workflow automation',
      'computer vision insurance',
      'repair cost estimation',
      'motor claim assessment tool',
      'claim documentation software',
      'IRDA compliant survey software',
      'CA compliant insurance reports',
      'field survey app',
      'inspection reporting platform',
      'survey and loss assessment',
      'insurance SaaS India',
      'insuretech platform India',
      'survey management system',
      'insurance analytics software',
      'fraud detection insurance AI',
      'policyholder claim support',
      'insurer claims dashboard',
      'insurance surveyor tools',
      'claim settlement acceleration',
      'digital claim verification',
      'smart survey software',
      'insurance claim estimator',
      'AI claim assistant',
      'motosurvey',
      'moto survey ai',
      'vehicle inspection ai',
      'property loss assessment software',
      'livestock claim survey',
      'cattle muzzle scan ai',
      'insurance document automation',
      'claims lifecycle management',
      'enterprise claims platform',
      'best insurance survey app',
      'insurance claim software India',
      'survey report automation',
      'online surveyor portal',
      'AI powered claims platform',
      'digital survey inspection',
      'insurance claim software',
     'insurance claims management system',
     'motor insurance claim process',
     'vehicle damage assessment software',
     'insurance inspection software',
     'claims processing system',
     'insurance survey software India',
     'insurance claim automation',
     'insurance reporting software',
     'insurance workflow system',
    ]);

    this.titleService.setTitle(siteTitle);
    this.metaService.updateTag({ name: 'description', content: description });
    this.metaService.updateTag({ name: 'keywords', content: keywords });
    this.metaService.updateTag({ name: 'robots', content: 'index, follow, max-image-preview:large' });
    this.metaService.updateTag({ name: 'googlebot', content: 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1' });
    this.metaService.updateTag({ name: 'author', content: 'SurveyMaster' });
    this.metaService.updateTag({ name: 'application-name', content: 'SurveyMaster' });
    this.metaService.updateTag({ name: 'referrer', content: 'strict-origin-when-cross-origin' });

    this.metaService.updateTag({ property: 'og:type', content: 'website' });
    this.metaService.updateTag({ property: 'og:title', content: siteTitle });
    this.metaService.updateTag({ property: 'og:description', content: description });
    this.metaService.updateTag({ property: 'og:url', content: this.canonicalUrl });
    this.metaService.updateTag({ property: 'og:site_name', content: 'SurveyMaster' });
    this.metaService.updateTag({ property: 'og:locale', content: 'en_IN' });
    this.metaService.updateTag({ property: 'og:image', content: 'https://surveymaster.in/insuretech/assets/img/seo-preview.png' });

    this.metaService.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.metaService.updateTag({ name: 'twitter:title', content: siteTitle });
    this.metaService.updateTag({ name: 'twitter:description', content: description });
    this.metaService.updateTag({ name: 'twitter:image', content: 'https://surveymaster.in/insuretech/assets/img/seo-preview.png' });

    this.upsertCanonicalLink(this.canonicalUrl);
    this.upsertStructuredData(siteTitle, description);
  }

  private buildKeywordString(keywords: string[]): string {
    const normalized = keywords
      .map((keyword) => keyword.trim())
      .filter((keyword) => keyword.length > 0);

    return Array.from(new Set(normalized)).join(', ');
  }

  private upsertStructuredData(siteTitle: string, description: string): void {
    const existingScript = document.getElementById(this.structuredDataScriptId);
    if (existingScript) {
      existingScript.remove();
    }

    const structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${this.canonicalUrl}#organization`,
          name: 'SurveyMaster',
          url: this.canonicalUrl,
          logo: 'https://surveymaster.in/insuretech/assets/img/logo.png',
          sameAs: [
            'https://surveymaster.in'
          ]
        },
        {
          '@type': 'SoftwareApplication',
          '@id': `${this.canonicalUrl}#application`,
          name: 'SurveyMaster',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Android, iOS, Web',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'INR'
          },
          description,
          url: this.canonicalUrl,
          publisher: {
            '@id': `${this.canonicalUrl}#organization`
          }
        },
        {
          '@type': 'WebSite',
          '@id': `${this.canonicalUrl}#website`,
          name: siteTitle,
          url: this.canonicalUrl,
          inLanguage: 'en-IN'
        },
        {
          '@type': 'WebPage',
          '@id': `${this.canonicalUrl}#webpage`,
          url: this.canonicalUrl,
          name: siteTitle,
          description,
          isPartOf: {
            '@id': `${this.canonicalUrl}#website`
          },
          about: {
            '@id': `${this.canonicalUrl}#application`
          }
        }
      ]
    };

    const script = document.createElement('script');
    script.id = this.structuredDataScriptId;
    script.type = 'application/ld+json';
    script.text = JSON.stringify(structuredData);
    document.head.appendChild(script);
  }

  private upsertCanonicalLink(url: string): void {
    const head = document.head;
    let canonical = head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;

    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      head.appendChild(canonical);
    }

    canonical.setAttribute('href', url);
  }

  initTheme() {
    if (!this.isBrowser) return;
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
      this.isDarkMode = true;
    } else {
      this.isDarkMode = false;
    }
  }

  toggleTheme() {
    if (!this.isBrowser) return;
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
  }

  onScroll() {
    if (!this.isBrowser) return;
    // Throttled scroll logic
    const scrolled = window.scrollY > 50;
    if (scrolled !== this.isScrolled) {
      this.ngZone.run(() => {
        this.isScrolled = scrolled;
        this.cdr.markForCheck();
      });
    }
  }

  goToLogin() {
    if (!this.isBrowser) return;
    window.location.href = '/insuretech/login';
  }

  goToAiInspection() {
    if (!this.isBrowser) return;
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    window.location.href = isLocal
      ? 'http://localhost:5173/ai-wizard/'
      : `${window.location.origin}/ai-wizard/`;
  }

  goToPortalLogin() {
    if (!this.isBrowser) return;
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    window.location.href = isLocal
      ? 'http://localhost:3000/login'
      : `${window.location.origin}/reactLoginForm`;
  }

  clickContact() {
    if (!this.isBrowser) return;
    window.location.href = '/insuretech/home/contact_us';
  }

  clickPrivacyPolicy() {
    if (!this.isBrowser) return;
    window.location.href = '/insuretech/home/privacy_policy';
  }

  ngAfterViewInit() {
    if (!this.isBrowser) return;
    this.startAutoSlide();
    this.ngZone.runOutsideAngular(() => {
      this.scrollListener = this.onScroll.bind(this);
      window.addEventListener('scroll', this.scrollListener, { passive: true });
    });
  }

  startAutoSlide() {
    if (!this.isBrowser) return;
    this.ngZone.runOutsideAngular(() => {
      this.autoSlideInterval = setInterval(() => {
        this.ngZone.run(() => {
          this.nextSlide();
        });
      }, 5000);
    });
  }

  stopAutoSlide() {
    if (this.autoSlideInterval) {
      clearInterval(this.autoSlideInterval);
    }
  }

  goToSlide(index: number) {
    this.currentIndex = index;
    this.stopAutoSlide();
    this.startAutoSlide();
  }

  nextSlide() {
    this.currentIndex = (this.currentIndex + 1) % this.testimonials.length;
  }

  prevSlide() {
    this.currentIndex = (this.currentIndex - 1 + this.testimonials.length) % this.testimonials.length;
  }

  openManual() {
    if (!this.isBrowser) return;
    const link = document.createElement('a');
    link.href = 'assets/Surveymaster App User Guide.pdf';
    link.download = 'Surveymaster App User Guide.pdf';
    link.click();
  }

  openContactPopup() {
    this.dialog.open(ContactPopupComponent, {
      width: '450px',
      panelClass: 'contact-dialog-panel'
    });
  }

  ngOnDestroy() {
    this.stopAutoSlide();
    if (this.isBrowser && this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
    }
    if (this.isBrowser) {
      const structuredDataScript = document.getElementById(this.structuredDataScriptId);
      if (structuredDataScript) {
        structuredDataScript.remove();
      }
    }
  }

  fetchPricing(): void {
    this.isLoadingPricing = true;

    this.service
      .getService(this.apiConstant.GET_PRICING_DETAILS)
      .subscribe(
        (res: any) => {
          this.isLoadingPricing = false;

          if (res.httpStatus === 'OK' && res.data?.length > 0) {
            this.plans = res.data;
            console.log("Pricing Data:", this.plans);
          } else {
            this.plans = [];
            this.openConfirmationPopup('warning', 'No pricing data found.');
          }
        },
        (error: any) => {
          this.isLoadingPricing = false;
          console.error('Error during pricing API call:', error);
          this.plans = [];
          this.openConfirmationPopup('error', 'Something went wrong with the API call.');
        }
      );
  }

  openConfirmationPopup(action: string, message: string): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: {
        action: action,
        message: message,
      },
      panelClass: 'custom-dialog-container'
    });
  }
}
