import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

interface SeoRouteConfig {
  title: string;
  description: string;
  keywords: string[];
  path: string;
  shouldIndex: boolean;
  type?: 'WebPage' | 'CollectionPage' | 'ContactPage';
}

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private readonly siteName = 'SurveyMaster';
  private readonly baseUrl = 'https://surveymaster.in/insuretech/';
  private readonly defaultImage = 'https://surveymaster.in/insuretech/assets/img/seo-preview.png';
  private readonly structuredDataScriptId = 'surveymaster-global-seo-jsonld';

  constructor(
    private titleService: Title,
    private metaService: Meta,
    @Inject(DOCUMENT) private document: Document
  ) {}

  updateForRoute(url: string): void {
    const cleanPath = this.normalizePath(url);
    const config = this.resolveConfig(cleanPath);
    const canonicalUrl = this.toCanonicalUrl(config.path);
    const keywords = Array.from(new Set(config.keywords.map((item) => item.trim()))).join(', ');
   const robotsValue = config.shouldIndex
  ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  : 'noindex, nofollow, noarchive';

    this.titleService.setTitle(config.title);
    this.metaService.updateTag({ name: 'description', content: config.description });
    this.metaService.updateTag({ name: 'keywords', content: keywords });
    this.metaService.updateTag({ name: 'robots', content: robotsValue });
    this.metaService.updateTag({ name: 'googlebot', content: robotsValue });
    this.metaService.updateTag({ name: 'author', content: this.siteName });
    this.metaService.updateTag({ name: 'application-name', content: this.siteName });
    this.metaService.updateTag({ name: 'referrer', content: 'strict-origin-when-cross-origin' });

    this.metaService.updateTag({ property: 'og:type', content: 'website' });
    this.metaService.updateTag({ property: 'og:title', content: config.title });
    this.metaService.updateTag({ property: 'og:description', content: config.description });
    this.metaService.updateTag({ property: 'og:url', content: canonicalUrl });
    this.metaService.updateTag({ property: 'og:site_name', content: this.siteName });
    this.metaService.updateTag({ property: 'og:locale', content: 'en_IN' });
    this.metaService.updateTag({ property: 'og:image', content: this.defaultImage });

    this.metaService.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.metaService.updateTag({ name: 'twitter:title', content: config.title });
    this.metaService.updateTag({ name: 'twitter:description', content: config.description });
    this.metaService.updateTag({ name: 'twitter:image', content: this.defaultImage });

    this.upsertCanonicalLink(canonicalUrl);
    this.upsertStructuredData(config, canonicalUrl);
  }

  private resolveConfig(path: string): SeoRouteConfig {
    const routeMap: Record<string, SeoRouteConfig> = {
      '/': {
        title: 'SurveyMaster | Best AI Insurance Survey & Claim Management Software',
        description: 'SurveyMaster is India\'s leading AI-powered insurance survey software and claim management platform. Automate motor & non-motor inspections, damage assessment, and IRDA compliant reporting.',
        keywords: [
          'survey',
          'survey software',
          'insurance survey software',
          'insurance claim management',
          'motor survey software',
          'AI damage detection',
          'IRDA compliant software',
          'best survey software India'
        ],
        path: '/',
        shouldIndex: true,
        type: 'WebPage'
      },
      '/home/contact_us': {
        title: 'Contact SurveyMaster - Insurance Claims Automation Support',
        description: 'Get in touch with SurveyMaster for demos, onboarding, pricing queries, and insurance survey automation support.',
        keywords: [
          'contact SurveyMaster',
          'insurance software support',
          'insurance survey demo',
          'claim automation consultation'
        ],
        path: '/home/contact_us',
        shouldIndex: true,
        type: 'ContactPage'
      },
      '/home/faq': {
        title: 'SurveyMaster FAQs - Insurance Survey and Claims Platform',
        description: 'Read frequently asked questions about SurveyMaster features, pricing, onboarding, security, and insurance claims automation.',
        keywords: [
          'SurveyMaster FAQ',
          'insurance survey software FAQ',
          'claims automation questions',
          'insurance inspection platform help'
        ],
        path: '/home/faq',
        shouldIndex: true,
        type: 'WebPage'
      },
      '/home/privacy_policy': {
        title: 'Privacy Policy - SurveyMaster',
        description: 'Review SurveyMaster privacy policy for data handling, cookies, security controls, and user rights for insurance workflows.',
        keywords: [
          'SurveyMaster privacy policy',
          'insurance platform data privacy',
          'claim software security policy'
        ],
        path: '/home/privacy_policy',
        shouldIndex: true,
        type: 'WebPage'
      },
      '/download-center': {
        title: 'Download Center - Insurance Survey Forms and Templates',
        description: 'Download insurance claim forms, survey templates, and reports for faster field surveys and claims documentation.',
        keywords: [
          'insurance claim forms download',
          'survey templates',
          'IRDA claim documents',
          'insurance report formats'
        ],
        path: '/download-center',
        shouldIndex: true,
        type: 'CollectionPage'
      },
      '/insurer-list': {
        title: 'IRDAI Registered Insurers List - SurveyMaster',
        description: 'Explore IRDAI registered insurers with quick filters and downloadable records for insurance operations and claims workflows.',
        keywords: [
          'IRDAI registered insurers',
          'insurance companies list India',
          'general insurance companies directory'
        ],
        path: '/insurer-list',
        shouldIndex: true,
        type: 'CollectionPage'
      },
      '/motor-claim-software': {
        title: 'Motor Claim Software - SurveyMaster',
        description: 'AI-enabled motor claim software for inspection workflows, digital reports, and faster claim decisions.',
        keywords: [
          'motor claim software',
          'motor insurance claim software',
          'vehicle claim workflow'
        ],
        path: '/motor-claim-software',
        shouldIndex: true,
        type: 'WebPage'
      },
      '/insurance-survey-software': {
        title: 'Insurance Survey Software - SurveyMaster',
        description: 'Insurance survey software for surveyor productivity, documentation quality, and claim operations.',
        keywords: [
          'insurance survey software',
          'digital survey platform',
          'insurance field survey system'
        ],
        path: '/insurance-survey-software',
        shouldIndex: true,
        type: 'WebPage'
      },
      '/ai-damage-detection': {
        title: 'AI Damage Detection for Insurance - SurveyMaster',
        description: 'Improve inspection speed with AI damage detection workflows designed for motor insurance claims.',
        keywords: [
          'AI damage detection',
          'vehicle damage detection AI',
          'insurance inspection AI'
        ],
        path: '/ai-damage-detection',
        shouldIndex: true,
        type: 'WebPage'
      },
      '/vehicle-inspection-app': {
        title: 'Vehicle Inspection App - SurveyMaster',
        description: 'Vehicle inspection app for photo evidence, assessment notes, and faster claim reporting.',
        keywords: [
          'vehicle inspection app',
          'insurance inspection app',
          'car inspection software'
        ],
        path: '/vehicle-inspection-app',
        shouldIndex: true,
        type: 'WebPage'
      },
      '/claim-management-system': {
        title: 'Insurance Claim Management System - SurveyMaster',
        description: 'Claim management system for insurers to track cases, streamline workflows, and improve closure time.',
        keywords: [
          'claim management system',
          'insurance claim management',
          'claims workflow software'
        ],
        path: '/claim-management-system',
        shouldIndex: true,
        type: 'WebPage'
      }
    };

return routeMap[path] ?? {
  title: 'SurveyMaster - Insurance Survey & Claim Management Platform',
  description: 'AI powered insurance survey and claim management software platform.',
  keywords: [
    'insurance survey software',
    'claim management platform',
    'digital inspection software'
  ],
  path,
  shouldIndex: true,
  type: 'WebPage'
};
  }

  private normalizePath(url: string): string {
    const noQuery = url.split(/[?#]/)[0] || '/';
    const withLeadingSlash = noQuery.startsWith('/') ? noQuery : `/${noQuery}`;
    const withoutBasePath = withLeadingSlash.replace(/^\/insuretech(?=\/|$)/i, '') || '/';
    return withoutBasePath.toLowerCase();
  }

  private toCanonicalUrl(path: string): string {
    if (!path || path === '/') {
      return this.baseUrl;
    }
    
    const cleanPath = path.startsWith('/') ? path.substring(1) : path;
    return `${this.baseUrl}${cleanPath}`;
  }

  private upsertCanonicalLink(url: string): void {
    const head = this.document.head;
    let canonical = head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      head.appendChild(canonical);
    }

    canonical.setAttribute('href', url);
  }

  private upsertStructuredData(config: SeoRouteConfig, canonicalUrl: string): void {
    const existingScript = this.document.getElementById(this.structuredDataScriptId);
    if (existingScript) {
      existingScript.remove();
    }

    const webpageNode: any = {
      '@type': config.type || 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: config.title,
      description: config.description,
      isPartOf: { '@id': `${this.baseUrl}#website` },
      publisher: { '@id': `${this.baseUrl}#organization` }
    };

    const graph: any[] = [
      {
        '@type': 'Organization',
        '@id': `${this.baseUrl}#organization`,
        name: this.siteName,
        url: this.baseUrl,
        logo: 'https://surveymaster.in/insuretech/assets/img/logo.png'
      },
      {
        '@type': 'WebSite',
        '@id': `${this.baseUrl}#website`,
        name: this.siteName,
        url: this.baseUrl,
        inLanguage: 'en-IN'
      },
      webpageNode
    ];

    const script = this.document.createElement('script');
    script.id = this.structuredDataScriptId;
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph
    });
    this.document.head.appendChild(script);
  }
}
