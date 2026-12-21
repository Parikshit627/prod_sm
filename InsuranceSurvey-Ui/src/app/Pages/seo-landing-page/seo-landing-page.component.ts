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

interface SeoLandingData {
  heading: string;
  subheading: string;
  intro: string;
  bullets: string[];
}

@Component({
  selector: 'app-seo-landing-page',
  templateUrl: './seo-landing-page.component.html',
  styleUrls: ['./seo-landing-page.component.scss']
})
export class SeoLandingPageComponent {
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

    /* =========================================================
       ORGANIZATION
    ========================================================= */

    {
      '@type': 'Organization',
      '@id': `${this.canonicalUrl}#organization`,
      name: 'SurveyMaster',
      url: this.canonicalUrl,
      logo: 'https://surveymaster.in/insuretech/assets/img/logo.png',

      description:
        'AI-powered insurance survey and claims automation platform for motor inspections, non-motor claims, AI damage detection, cattle muzzle scan verification, and digital insurance workflows.',

      sameAs: [
        'https://surveymaster.in',
        'https://www.linkedin.com/company/surveymasterindia',
        'https://x.com/surveymasterai',
        'https://www.youtube.com/@surveymaster-ins'
      ],

      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi']
      }
    },

    /* =========================================================
       SOFTWARE APPLICATION
    ========================================================= */

    {
      '@type': 'SoftwareApplication',
      '@id': `${this.canonicalUrl}#application`,
      name: 'SurveyMaster',

      applicationCategory: 'BusinessApplication',

      operatingSystem: 'Android, iOS, Web',

      softwareVersion: '1.0',

      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR'
      },

      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.9',
        reviewCount: '250'
      },

      featureList: [
        'Motor Survey Report Software',
        'AI Vehicle Inspection',
        'Insurance Claim Automation',
        'Digital Claim Reporting',
        'Cattle Muzzle Scan AI',
        'IRDA Compliant Reporting',
        'Survey Workflow Automation',
        'Vehicle Damage Detection',
        'Claims Lifecycle Management'
      ],

      description:
        'SurveyMaster is an AI-powered insurance survey software and claims automation platform for motor insurance inspections, vehicle damage assessment, cattle muzzle scan AI verification, digital claim reporting, and IRDA compliant workflows.',

      url: this.canonicalUrl,

      publisher: {
        '@id': `${this.canonicalUrl}#organization`
      }
    },

    /* =========================================================
       WEBSITE
    ========================================================= */

    {
      '@type': 'WebSite',
      '@id': `${this.canonicalUrl}#website`,

      name: siteTitle,

      url: this.canonicalUrl,

      inLanguage: 'en-IN',

      potentialAction: {
        '@type': 'SearchAction',
        target: `${this.canonicalUrl}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string'
      }
    },

    /* =========================================================
       WEBPAGE
    ========================================================= */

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
      },

      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: 'https://surveymaster.in/insuretech/assets/img/seo-preview.png'
      },

      breadcrumb: {
        '@id': `${this.canonicalUrl}#breadcrumb`
      }
    },

    /* =========================================================
       BREADCRUMB
    ========================================================= */

    {
      '@type': 'BreadcrumbList',
      '@id': `${this.canonicalUrl}#breadcrumb`,

      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: this.canonicalUrl
        }
      ]
    },

    /* =========================================================
       FAQ PAGE
    ========================================================= */

    {
      '@type': 'FAQPage',

      mainEntity: [

        {
          '@type': 'Question',

          name: 'What is motor survey report software?',

          acceptedAnswer: {
            '@type': 'Answer',

            text:
              'Motor survey report software helps insurance surveyors automate digital inspections, vehicle damage assessment, claim reporting, and insurance documentation workflows.'
          }
        },

        {
          '@type': 'Question',

          name: 'How does AI vehicle inspection work?',

          acceptedAnswer: {
            '@type': 'Answer',

            text:
              'AI vehicle inspection uses computer vision and machine learning to detect damaged vehicle parts, estimate severity, and improve insurance claim processing accuracy.'
          }
        },

        {
          '@type': 'Question',

          name: 'What is cattle muzzle scan AI?',

          acceptedAnswer: {
            '@type': 'Answer',

            text:
              'Cattle muzzle scan AI is a biometric livestock identification technology used for cattle insurance verification, livestock claim processing, and fraud prevention.'
          }
        },

        {
          '@type': 'Question',

          name: 'Is SurveyMaster IRDA compliant?',

          acceptedAnswer: {
            '@type': 'Answer',

            text:
              'Yes, SurveyMaster supports IRDA compliant insurance survey workflows, claim reporting systems, and digital inspection management.'
          }
        },

        {
          '@type': 'Question',

          name: 'Does SurveyMaster support mobile inspections?',

          acceptedAnswer: {
            '@type': 'Answer',

            text:
              'Yes, SurveyMaster supports mobile-first inspection workflows with geo-tagged photos, offline synchronization, video capture, and real-time reporting.'
          }
        }

      ]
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
  // Add these properties to your component class
activeFaqCategory = 'general';

faqCategories = [
  { id: 'general', label: 'General', icon: 'fas fa-info-circle' },
  { id: 'features', label: 'Features', icon: 'fas fa-cogs' },
  { id: 'pricing', label: 'Pricing & Plans', icon: 'fas fa-tags' },
  { id: 'technical', label: 'Technical', icon: 'fas fa-code' },
  { id: 'support', label: 'Support', icon: 'fas fa-life-ring' }
];

faqItems = [
  // General
  {
    category: 'general',
    question: 'What is SurveyMaster?',
    answer: 'SurveyMaster is an <strong>AI-powered insurance survey and claims automation platform</strong> designed for motor and non-motor inspections, claim intimation, damage assessment, reporting, and compliance workflows. It helps insurance companies, surveyors, and loss assessors streamline their entire claims lifecycle.',
    isOpen: false
  },
  {
    category: 'general',
    question: 'Who can use SurveyMaster?',
    answer: 'SurveyMaster is built for <strong>insurance companies, independent surveyors, loss assessors, TPAs (Third Party Administrators)</strong>, and any organization involved in insurance claim processing. Whether you handle motor, property, marine, or livestock claims — SurveyMaster has you covered.',
    isOpen: false
  },
  {
    category: 'general',
    question: 'Is SurveyMaster IRDA and CA compliant?',
    answer: 'Yes, SurveyMaster is fully compliant with <strong>IRDA (Insurance Regulatory and Development Authority)</strong> guidelines and <strong>Chartered Accountant (CA)</strong> reporting standards. All generated reports, documentation, and workflows adhere to the latest Indian insurance regulatory requirements.',
    isOpen: false
  },
  {
    category: 'general',
    question: 'How is SurveyMaster different from other survey tools?',
    answer: 'Unlike traditional tools, SurveyMaster combines <strong>AI damage detection, automated report generation, real-time stakeholder alerts, mobile-first workflows, and multi-category support</strong> (Motor, Marine, Engineering, Livestock) in a single unified platform — reducing processing time by up to 70%.',
    isOpen: false
  },

  // Features
  {
    category: 'features',
    question: 'How does the AI vehicle damage detection work?',
    answer: 'Our AI module uses <strong>state-of-the-art computer vision models</strong> to analyze vehicle photos, automatically identify damaged parts, classify severity levels, and generate repair cost estimations — all within seconds. It supports sedans, SUVs, trucks, and two-wheelers with <strong>98% accuracy</strong>.',
    isOpen: false
  },
  {
    category: 'features',
    question: 'What is the Cattle Muzzle Scan feature?',
    answer: 'Cattle Muzzle Scan uses <strong>biometric muzzle pattern recognition</strong> (similar to fingerprints in humans) for unique livestock identification. It enables accurate cattle verification for insurance claims, preventing fraud with <strong>96.4% identification accuracy</strong>.',
    isOpen: false
  },
  {
    category: 'features',
    question: 'Can I use SurveyMaster on mobile devices?',
    answer: 'Absolutely! SurveyMaster is designed with a <strong>mobile-first approach</strong>. Field surveyors can capture geo-tagged photos, record videos, fill inspection forms, and submit reports directly from their smartphones — even in areas with <strong>limited or no internet connectivity</strong> (offline sync supported).',
    isOpen: false
  },
  {
    category: 'features',
    question: 'Does SurveyMaster support automated report generation?',
    answer: 'Yes! SurveyMaster automatically generates <strong>professional, IRDA-compliant survey reports</strong> with all captured data, photographs, damage assessments, and cost estimations. Reports can be exported as <strong>PDF, Excel, or shared digitally</strong> with stakeholders in one click.',
    isOpen: false
  },

  // Pricing
  {
    category: 'pricing',
    question: 'What pricing plans are available?',
    answer: 'SurveyMaster offers <strong>flexible pricing tiers</strong> to suit businesses of all sizes — from individual surveyors to large insurance enterprises. Plans include Starter, Professional, and Enterprise options. Visit our <strong>Pricing section</strong> above or contact us for a customized quote.',
    isOpen: false
  },
  {
    category: 'pricing',
    question: 'Is there a free trial available?',
    answer: 'Yes, we offer a <strong>limited free trial</strong> so you can experience SurveyMaster\'s capabilities firsthand. Contact our sales team to get started with your trial account and explore all features without commitment.',
    isOpen: false
  },
  {
    category: 'pricing',
    question: 'Are there any hidden charges?',
    answer: 'No hidden charges. Our pricing is <strong>transparent and all-inclusive</strong>. Your subscription includes platform access, regular updates, standard support, and data storage. Any additional services (like custom integrations or premium support) are clearly communicated upfront.',
    isOpen: false
  },

  // Technical
  {
    category: 'technical',
    question: 'What technologies power SurveyMaster?',
    answer: 'SurveyMaster is built with <strong>Angular (frontend), Spring Boot (backend), PostgreSQL (database)</strong>, and utilizes <strong>TensorFlow & PyTorch</strong> for AI/ML models. The platform runs on scalable cloud infrastructure ensuring <strong>99.9% uptime</strong> and enterprise-grade security.',
    isOpen: false
  },
  {
    category: 'technical',
    question: 'Can SurveyMaster integrate with existing systems?',
    answer: 'Yes! SurveyMaster provides <strong>RESTful APIs</strong> for seamless integration with your existing claim management systems, ERP platforms, accounting software, and third-party tools. Our technical team assists with custom integration requirements.',
    isOpen: false
  },
  {
    category: 'technical',
    question: 'How secure is my data on SurveyMaster?',
    answer: 'We employ <strong>AES-256 encryption (at rest), TLS 1.3 (in transit), role-based access control (RBAC), regular security audits</strong>, and comply with industry-standard data protection practices. Your data is hosted on secure cloud servers with automated daily backups.',
    isOpen: false
  },

  // Support
  {
    category: 'support',
    question: 'What kind of support do you provide?',
    answer: 'We offer <strong>24/7 customer support</strong> via email, phone, and live chat. Enterprise clients get a <strong>dedicated account manager</strong> and priority support with guaranteed response times. We also provide comprehensive documentation and video tutorials.',
    isOpen: false
  },
  {
    category: 'support',
    question: 'Do you provide onboarding and training?',
    answer: 'Yes! Every new client receives <strong>complimentary onboarding sessions</strong>, platform walkthroughs, and user training. We also provide a downloadable <strong>User Guide PDF</strong> and video tutorials to help your team get productive quickly.',
    isOpen: false
  },
  {
    category: 'support',
    question: 'How often is the platform updated?',
    answer: 'SurveyMaster receives <strong>regular updates every 2-4 weeks</strong> including new features, AI model improvements, security patches, and performance optimizations. All updates are deployed seamlessly with <strong>zero downtime</strong> — no action needed from your side.',
    isOpen: false
  }
];

// Add these methods to your component class
toggleFaq(faq: any): void {
  // Close all other FAQs in the same category for accordion behavior
  this.faqItems
    .filter(item => item.category === faq.category && item !== faq)
    .forEach(item => item.isOpen = false);

  faq.isOpen = !faq.isOpen;
}

getFilteredFaqs(): any[] {
  return this.faqItems.filter(faq => faq.category === this.activeFaqCategory);
}
}

