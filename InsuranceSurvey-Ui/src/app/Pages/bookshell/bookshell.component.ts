import { Component, OnInit, OnDestroy, HostListener, ViewChild, ElementRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeResourceUrl, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { Location } from '@angular/common';

interface Chapter {
  num: string;
  roman: string;
  title: string;
  icon: string;
  stripe: string;
  status: string;
  intro: string;
  contentUrl: string;
  pageNumber: number;
  knowledgeContentPagesGenId: number;
}

interface Publication {
  id: string;
  type: string; // 'book' | 'faq' | 'presentation'
  format: string; // 'html' | 'pdf' | 'ppt'
  pageSize?: string; // 'legal' | 'a4' | 'screen'
  title: string;
  shortTitle?: string;
  author: string;
  authorSub?: string;
  description: string;
  crest?: string;
  stripe?: string;
  passwordProtected: boolean;
  password?: string;
  passwordHash?: string;
  chapters?: Chapter[];
  downloadUrl?: string;
  embedUrl?: string;
  safeEmbedUrl?: SafeResourceUrl;
}

@Component({
  selector: 'app-bookshell',
  templateUrl: './bookshell.component.html',
  styleUrls: ['./bookshell.component.scss']
})
export class BookshellComponent implements OnInit, OnDestroy {
  @ViewChild('pdInput') pdInput!: ElementRef<HTMLInputElement>;

  apiConstant = API_PATH;

  // Constants / Config
  readonly SITE_URL = '';
  CATALOG: Publication[] = [];

  // readonly CATALOG: Publication[] = [
  //   {
  //     id: 'marine-insurance', type: 'book', format: 'html', pageSize: 'legal',
  //     title: "Marine Insurance — A Surveyor's Reference",
  //     shortTitle: 'Marine Insurance',
  //     author: 'Rajiv Chauhan',
  //     authorSub: 'Marine Insurance Surveyor · Professional Edition',
  //     description: 'Comprehensive digital reference covering MIA 1906, Marine Cargo Clauses, Survey Process, and more.',
  //     crest: '⚓', stripe: 'stripe-deep',
  //     passwordProtected: true, password: 'surveyor2026',
  //     chapters: [
  //       { num: 1, roman: 'CHAPTER 1', title: 'Origin of Marine Insurance', icon: '⚓', stripe: 'stripe-rust', status: 'ready', intro: 'Historical foundations and evolution of marine insurance.', contentUrl: 'assets/content/marine/chapter1.html' },
  //       { num: 2, roman: 'CHAPTER 2', title: 'Understanding the Subject', icon: '📖', stripe: 'stripe-navy', status: 'ready', intro: 'Core concepts and terminology.', contentUrl: 'assets/content/marine/chapter2.html' },
  //       { num: 3, roman: 'CHAPTER 3', title: 'Marine Insurance Act 1906 (UK)', icon: '⚖️', stripe: 'stripe-rust', status: 'ready', intro: 'Complete reference to MIA 1906.', contentUrl: 'assets/content/marine/chapter3.html' },
  //       { num: 4, roman: 'CHAPTER 4', title: 'Insurable Interest', icon: '🔗', stripe: 'stripe-navy', status: 'soon', intro: 'Doctrine of insurable interest.', contentUrl: '' },
  //       { num: 5, roman: 'CHAPTER 5', title: 'Institute / Non-Institute Clauses', icon: '📋', stripe: 'stripe-gold', status: 'soon', intro: 'ICC A, B, C clauses.', contentUrl: '' },
  //       { num: 6, roman: 'CHAPTER 6', title: 'Survey Process', icon: '🔍', stripe: 'stripe-rust', status: 'soon', intro: 'Survey methodology.', contentUrl: '' },
  //       { num: 7, roman: 'CHAPTER 7', title: 'Indemnity', icon: '🏛️', stripe: 'stripe-navy', status: 'soon', intro: 'Principle of indemnity.', contentUrl: '' }
  //     ]
  //   },
  //   {
  //     id: 'fire-insurance', type: 'book', format: 'html', pageSize: 'a4',
  //     title: 'Fire Insurance — Principles & Practice',
  //     shortTitle: 'Fire Insurance',
  //     author: 'Rajiv Chauhan',
  //     authorSub: 'Insurance Surveyor · Professional Edition',
  //     description: 'Essential reference covering fire insurance policies, claims, and risk assessment.',
  //     crest: '🔥', stripe: 'stripe-rust',
  //     passwordProtected: false,
  //     chapters: [
  //       { num: 1, roman: 'CHAPTER 1', title: 'Introduction to Fire Insurance', icon: '🔥', stripe: 'stripe-rust', status: 'ready', intro: 'Origin and development of fire insurance.', contentUrl: 'assets/content/fire/ch1.html' },
  //       { num: 2, roman: 'CHAPTER 2', title: 'Standard Fire Policy', icon: '📜', stripe: 'stripe-gold', status: 'ready', intro: 'Clauses and coverage of the standard fire policy.', contentUrl: 'assets/content/fire/ch2.html' },
  //       { num: 3, roman: 'CHAPTER 3', title: 'Claims Procedure', icon: '📋', stripe: 'stripe-navy', status: 'soon', intro: 'Step-by-step claims handling.', contentUrl: '' },
  //       { num: 4, roman: 'CHAPTER 4', title: 'Risk Assessment & Underwriting', icon: '🔎', stripe: 'stripe-rust', status: 'soon', intro: 'Evaluating fire risk for underwriting.', contentUrl: '' }
  //     ]
  //   },
  //   {
  //     id: 'strategic-risk-management', type: 'book', format: 'html', pageSize: 'a4',
  //     title: 'Strategic Risk Management for Enterprises',
  //     shortTitle: 'Strategic Risk Management',
  //     author: 'Sudheer Sharma & Arun Shokhand',
  //     authorSub: 'Risk Management Specialists · Joint Publication',
  //     description: 'A comprehensive framework for identifying, assessing, and mitigating strategic risks in modern enterprises.',
  //     crest: '🏛️', stripe: 'stripe-gold',
  //     passwordProtected: false,
  //     chapters: [
  //       { num: 1, roman: 'CHAPTER 1', title: 'Foundations of Strategic Risk', icon: '📊', stripe: 'stripe-gold', status: 'ready', intro: 'Core concepts of strategic risk management.', contentUrl: 'assets/content/risk/ch1.html' },
  //       { num: 2, roman: 'CHAPTER 2', title: 'Risk Identification Frameworks', icon: '🔎', stripe: 'stripe-navy', status: 'ready', intro: 'Systematic methods for identifying strategic risks.', contentUrl: 'assets/content/risk/ch2.html' },
  //       { num: 3, roman: 'CHAPTER 3', title: 'Quantitative Risk Assessment', icon: '📈', stripe: 'stripe-rust', status: 'soon', intro: 'Advanced quantitative techniques.', contentUrl: '' },
  //       { num: 4, roman: 'CHAPTER 4', title: 'Mitigation & Monitoring', icon: '🛡️', stripe: 'stripe-gold', status: 'soon', intro: 'Strategies for risk mitigation and monitoring.', contentUrl: '' }
  //     ]
  //   },
  //   {
  //     id: 'faq-marine', type: 'faq', format: 'pdf', pageSize: 'a4',
  //     title: 'Marine Insurance Act 1906 (PDF)',
  //     author: 'Rajiv Chauhan',
  //     description: 'The complete Marine Insurance Act 1906 PDF reference for legal survey and claims.',
  //     downloadUrl: 'assets/content/marine/12_Marine_Insurance_Act_1906_updated_Dec_2020.pdf',
  //     embedUrl: 'assets/content/marine/12_Marine_Insurance_Act_1906_updated_Dec_2020.pdf',
  //     passwordProtected: false
  //   },
  //   {
  //     id: 'faq-fire', type: 'faq', format: 'pdf', pageSize: 'legal',
  //     title: 'FAQ – Fire Insurance Claims',
  //     author: 'Rajiv Chauhan',
  //     description: 'Frequently asked questions on fire insurance claims, answered in legal-sized PDF.',
  //     downloadUrl: 'assets/docs/faq-fire.pdf', embedUrl: 'assets/docs/faq-fire.pdf',
  //     passwordProtected: false
  //   },
  //   {
  //     id: 'marine-claims-presentation', type: 'presentation', format: 'ppt', pageSize: 'screen',
  //     title: 'Presentation – Marine Cargo Clauses & Surveys',
  //     author: 'Rajiv Chauhan',
  //     description: 'Detailed presentation deck on Marine Cargo clauses, survey processes, and cargo claims.',
  //     downloadUrl: 'assets/content/marine/Marine_Cargo_CPPT 28052026.pptx',
  //     embedUrl: 'assets/content/marine/Marine_Cargo_CPPT 28052026.pptx',
  //     passwordProtected: true, password: 'claims2026'
  //   }
  // ];

  // Component States
  currentPub: Publication | null = null;
  currentChapterNum: string | null = null;
  fontScale = 100;
  isCoverShowing = false;
  isSidebarOpen = false;
  showBackToTop = false;

  // Search & Filtering
  searchQuery = '';
  searchSubject = new Subject<string>();

  // Security / Unlocking
  isPasswordModalOpen = false;
  pendingPubId: string | null = null;
  pendingCallback: (() => void) | null = null;
  passwordInput = '';
  passwordError = '';
  isCheckingPassword = false;

  unlockedCache: Record<string, boolean> = {};
  pwdHashCache: Record<string, string> = {};

  // Reading / Progress / Content
  readingProgressPct = 0;
  contentCache: Record<string, string> = {};
  loadingChapter = false;
  chapterLoadError = '';
  activeChapterHtml: SafeHtml | string = '';
  isLocalPresentationFallback = false;

  // Toast State
  toastMessage = '';
  showToast = false;
  private toastTimeout: any;

  // Share overlay
  qrOpen = false;

  // Subscriptions
  private querySub!: Subscription;
  private searchSub!: Subscription;

  // Touch swipe support
  private touchStartX = 0;
  private touchStartY = 0;

  constructor(
    private http: HttpClient,
    private sanitizer: DomSanitizer,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private service: CommonService
  ) { }

  ngOnInit(): void {
    // Restore font scale from storage if available
    const savedScale = sessionStorage.getItem('bsFontScale');
    if (savedScale) {
      const parsed = parseInt(savedScale, 10);
      this.fontScale = isNaN(parsed) ? 100 : Math.max(70, Math.min(150, parsed));
    }

    this.getKnowledgeContentPages();

    // Initialize password hashes in the background
    this.initPasswordHashes();

    // Debounced search for library
    // this.searchSub = this.searchSubject.pipe(
    //   debounceTime(220)
    // ).subscribe(val => {
    //   this.searchQuery = val;
    // });

    // Reactive handling of URL Query Params for deep linking & back/forward navigation
    this.querySub = this.route.queryParams.subscribe(params => {
      const pubId = params['pub'];
      const chParam = params['chapter'] ? String(params['chapter']) : undefined;
      this.handleNavigationParams(pubId, chParam);
    });
  }

  ngOnDestroy(): void {
    if (this.querySub) this.querySub.unsubscribe();
    if (this.searchSub) this.searchSub.unsubscribe();
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
  }

  // Pre-calculate SHA-256 password hashes safely in memory
  private async initPasswordHashes(): Promise<void> {
    for (const pub of this.CATALOG) {
      if (pub.password && !pub.passwordHash && !this.pwdHashCache[pub.id]) {
        try {
          this.pwdHashCache[pub.id] = await this.hashPwd(pub.password);
        } catch (e) {
          // Fallback to plain text if Web Crypto fails
        }
      }
    }
  }

  private async hashPwd(plain: string): Promise<string> {
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(plain));
    return Array.from(new Uint8Array(buffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  private async verifyPassword(pub: Publication, input: string): Promise<boolean> {
    if (!input) return false;
    const inputHash = await this.hashPwd(input);
    if (pub.passwordHash) {
      return inputHash === pub.passwordHash;
    }
    if (this.pwdHashCache[pub.id]) {
      return inputHash === this.pwdHashCache[pub.id];
    }
    return pub.password === input;
  }

  // Handle Query Parameters smoothly
  private handleNavigationParams(pubId: string | undefined, chParam: string | undefined): void {
    if (this.CATALOG.length === 0) {
      // Catalog not loaded yet, will handle navigation when getKnowledgeContentPages completes
      return;
    }

    if (!pubId) {
      this.goLibraryInternal();
      return;
    }

    const pub = this.CATALOG.find(p => p.id === pubId);
    if (!pub) {
      this.goLibraryInternal();
      return;
    }

    // If password-protected and not unlocked, intercept and show modal
    if (pub.passwordProtected && !this.isUnlocked(pub.id)) {
      this.openPasswordModal(pub.id, () => {
        this.loadPublicationInternal(pub);
        if (chParam && pub.type === 'book') {
          setTimeout(() => this.goChapterInternal(chParam), 100);
        }
      });
      return;
    }

    // Load successfully
    this.loadPublicationInternal(pub);
    if (chParam && pub.type === 'book') {
      setTimeout(() => this.goChapterInternal(chParam), 80);
    }
  }

  // Get filtered publications based on search input
  get filteredPublications(): Publication[] {
    const term = this.searchQuery.trim().toLowerCase();
    if (!term) return this.CATALOG;

    return this.CATALOG.filter(p =>
      p.title.toLowerCase().includes(term) ||
      p.author.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term) ||
      p.type.toLowerCase().includes(term)
    );
  }

  isUnlocked(pubId: string): boolean {
    return this.unlockedCache[pubId] === true;
  }

  private markUnlocked(pubId: string): void {
    this.unlockedCache[pubId] = true;
  }

  // Navigation Trigger Methods
  goLibrary(): void {
    this.router.navigate([], { queryParams: {} });
  }

  goBack(): void {
    this.location.back();
  }
  goLibraryInternal(): void {
    this.currentPub = null;
    this.currentChapterNum = null;
    this.isCoverShowing = false;
    this.searchQuery = '';
    this.isSidebarOpen = false;
    this.readingProgressPct = 0;
    this.qrOpen = false;
    this.isLocalPresentationFallback = false;
    this.scrollToTop();
  }

  loadPublication(pubId: string): void {
    const pub = this.CATALOG.find(p => p.id === pubId);
    if (!pub) return;

    if (pub.passwordProtected && !this.isUnlocked(pub.id)) {
      this.openPasswordModal(pub.id, () => {
        this.router.navigate([], { queryParams: { pub: pubId } });
      });
      return;
    }

    this.router.navigate([], { queryParams: { pub: pubId } });
  }

  loadPublicationInternal(pub: Publication): void {
    this.currentPub = pub;
    this.currentChapterNum = null;
    this.isCoverShowing = false;
    this.isSidebarOpen = false;
    this.readingProgressPct = 0;
    this.isLocalPresentationFallback = false;

    if (pub.type === 'book' && pub.format === 'html') {
      this.showCoverInternal();
    } else {
      // PDF or Slides presentations
      let targetUrl = pub.embedUrl || '';

      const isPdf = pub.format?.toLowerCase() === 'pdf' ||
        targetUrl.toLowerCase().endsWith('.pdf') ||
        targetUrl.toLowerCase().includes('.pdf?');

      if (pub.downloadUrl) {
        if (isPdf) {
          // For PDF, don't use officeapps.live.com, embed directly
          targetUrl = pub.embedUrl || '';
        } else if (pub.type === 'presentation' || pub.type === 'pdf') {
          const isLocal = false;
          if (isLocal) {
            this.isLocalPresentationFallback = true;
            pub.safeEmbedUrl = undefined;
            return;
          } else {
            targetUrl = 'https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(pub.downloadUrl);
          }
        }
      }

      if (targetUrl) {
        pub.safeEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(targetUrl);
      }
    }
  }

  showCoverInternal(): void {
    this.isCoverShowing = true;
    this.currentChapterNum = null;
    this.readingProgressPct = 0;
    this.scrollToTop();
  }

  get activeChapter(): Chapter | null {
    if (!this.currentPub || !this.currentChapterNum || !this.currentPub.chapters) return null;
    return this.currentPub.chapters.find(c => c.num === this.currentChapterNum) || null;
  }

  startReading(): void {
    if (!this.currentPub || !this.currentPub.chapters || this.currentPub.chapters.length === 0) return;
    this.goChapter(this.currentPub.chapters[0].num);
  }

  goChapter(num: string): void {
    if (!this.currentPub || this.currentPub.type !== 'book') return;
    this.router.navigate([], { queryParams: { pub: this.currentPub.id, chapter: num } });
  }

  goChapterInternal(num: string): void {

    if (!this.currentPub || this.currentPub.type !== 'book') {
      return;
    }

    this.isCoverShowing = false;
    this.currentChapterNum = num;

    const chapter = this.currentPub.chapters?.find(c => c.num === num);

    if (!chapter) {
      return;
    }

    if (chapter.status === 'soon') {
      this.activeChapterHtml = '';
      this.loadingChapter = false;
      return;
    }

    this.loadingChapter = true;

    this.service
      .getService(
        this.apiConstant.GetContentHtmlByGenId +
        '?knowledgeContentPagesGenId=' +
        chapter.knowledgeContentPagesGenId
      )
      .subscribe({

        next: (res: any) => {
          // Scope global body, html, and universal * rules to prevent global layout shifts and horizontal content clipping
          const scopedHtml = this.scopeChapterCss(res.data || '');
          this.activeChapterHtml = this.sanitizer.bypassSecurityTrustHtml(scopedHtml);
          this.loadingChapter = false;
        },

        error: (err) => {

          console.error(err);
          this.loadingChapter = false;
        }

      });

  }

  private async lazyLoadChapterContent(num: string): Promise<void> {
    if (!this.currentPub) return;
    const ch = this.currentPub.chapters?.find(c => c.num === num);
    if (!ch) return;

    if (!ch.contentUrl) {
      // Under preparation
      this.activeChapterHtml = '';
      return;
    }

    const cacheKey = `${this.currentPub.id}-ch${num}`;
    if (this.contentCache[cacheKey]) {

      this.activeChapterHtml = this.sanitizer.bypassSecurityTrustHtml(this.contentCache[cacheKey]);
      return;
    }

    this.loadingChapter = true;
    this.chapterLoadError = '';
    this.activeChapterHtml = '';

    this.http.get(ch.contentUrl, { responseType: 'text' }).subscribe({
      next: (htmlContent) => {
        const scopedHtml = this.scopeChapterCss(htmlContent);
        this.contentCache[cacheKey] = scopedHtml;
        this.activeChapterHtml = this.sanitizer.bypassSecurityTrustHtml(scopedHtml);
        this.loadingChapter = false;
      },
      error: (err) => {
        console.error('Failed to load chapter content', err);
        this.chapterLoadError = 'Failed to load. Please check your connection or server config.';
        this.loadingChapter = false;
      }
    });
  }

  // Next / Previous Chapter Navigation
  navigateChapter(direction: number): void {
    if (!this.currentPub || !this.currentChapterNum || !this.currentPub.chapters) return;
    const currentIdx = this.currentPub.chapters.findIndex(c => c.num === this.currentChapterNum);
    if (currentIdx === -1) return;

    const nextIdx = currentIdx + direction;
    if (nextIdx >= 0 && nextIdx < this.currentPub.chapters.length) {
      this.goChapter(this.currentPub.chapters[nextIdx].num);
    }
  }

  isPrevChapterDisabled(): boolean {
    if (!this.currentPub?.chapters || !this.currentChapterNum) return true;
    return this.currentPub.chapters.findIndex(c => c.num === this.currentChapterNum) <= 0;
  }

  isNextChapterDisabled(): boolean {
    if (!this.currentPub?.chapters || !this.currentChapterNum) return true;
    const idx = this.currentPub.chapters.findIndex(c => c.num === this.currentChapterNum);
    return idx === -1 || idx >= this.currentPub.chapters.length - 1;
  }

  // Password Security Modal Controls
  openPasswordModal(pubId: string, cb: () => void): void {
    const pub = this.CATALOG.find(p => p.id === pubId);
    if (!pub) return;

    this.pendingPubId = pubId;
    this.pendingCallback = cb;
    this.passwordInput = '';
    this.passwordError = '';
    this.isPasswordModalOpen = true;

    // Focus input field once rendered
    setTimeout(() => {
      if (this.pdInput) {
        this.pdInput.nativeElement.focus();
      }
    }, 100);
  }

  closePasswordModal(): void {
    this.isPasswordModalOpen = false;
    this.pendingPubId = null;
    this.pendingCallback = null;
    this.passwordInput = '';
    this.passwordError = '';
  }

  async submitPassword(): Promise<void> {
    const input = this.passwordInput.trim();
    if (!input) {
      this.passwordError = '⚠️ Please enter a password.';
      return;
    }

    const pub = this.CATALOG.find(p => p.id === this.pendingPubId);
    if (!pub) {
      this.passwordError = '⚠️ Publication not found.';
      return;
    }

    this.isCheckingPassword = true;
    const isValid = await this.verifyPassword(pub, input);
    this.isCheckingPassword = false;

    if (isValid) {
      this.markUnlocked(pub.id);
      this.passwordError = '';
      const callback = this.pendingCallback;
      this.closePasswordModal();

      if (callback) {
        setTimeout(callback, 100);
      }
      this.triggerToast('🔓 Content unlocked successfully');
    } else {
      this.passwordError = '❌ Incorrect password. Please try again.';
      this.passwordInput = '';
      if (this.pdInput) {
        this.pdInput.nativeElement.focus();
      }
    }
  }

  // Toast mechanism
  triggerToast(msg: string): void {
    this.toastMessage = msg;
    this.showToast = true;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.showToast = false;
    }, 2800);
  }

  // Copy sharing link
  copyLink(): void {
    const url = this.getShareUrl();
    navigator.clipboard.writeText(url).then(() => {
      this.triggerToast('Link copied to clipboard');
    }).catch(err => {
      console.error('Clipboard error', err);
    });
  }

  getShareUrl(): string {
    const base = this.SITE_URL || window.location.origin + window.location.pathname;
    if (!this.currentPub) return base;

    if (this.currentChapterNum) {
      return `${base}?pub=${this.currentPub.id}&chapter=${this.currentChapterNum}`;
    }
    return `${base}?pub=${this.currentPub.id}`;
  }

  getEncodedShareUrl(): string {
    return encodeURIComponent(this.getShareUrl());
  }

  getEncodedShareTitle(): string {
    return encodeURIComponent(this.currentPub?.title ?? 'Professional Reference Library');
  }

  getEncodedShareText(): string {
    return encodeURIComponent((this.currentPub?.title ?? 'Professional Reference Library') + '\n' + this.getShareUrl());
  }

  // QR Code support via modern robust serverless API
  getQrCodeUrl(): string {
    return `https://api.qrserver.com/v1/create-qr-code/?size=120x120&color=16120e&bgcolor=fdf8ee&data=${this.getEncodedShareUrl()}`;
  }

  toggleQR(event: Event): void {
    event.stopPropagation();
    this.qrOpen = !this.qrOpen;
  }

  @HostListener('document:click', [])
  onDocumentClick(): void {
    if (this.qrOpen) {
      this.qrOpen = false;
    }
  }

  // Font Size Resizing (A+ / A-)
  increaseFontSize(): void {
    this.fontScale = Math.min(150, this.fontScale + 5);
    sessionStorage.setItem('bsFontScale', this.fontScale.toString());
  }

  decreaseFontSize(): void {
    this.fontScale = Math.max(70, this.fontScale - 5);
    sessionStorage.setItem('bsFontScale', this.fontScale.toString());
  }

  getDynamicFontSizeStyle(): any {
    const s = 100 + (this.fontScale - 100) * 0.4;
    return { 'font-size': `${s}%` };
  }

  // Sidebar Controls
  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  // Search input debouncer
  onSearchInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.searchSubject.next(val);
  }

  // Printing support
  printPage(): void {
    window.print();
  }

  // Scroll details (back-to-top & scroll-bound progress indicators)
  @HostListener('window:scroll', [])
  @HostListener('scroll', [])
  onScroll(): void {
    const yScroll = window.scrollY || document.documentElement.scrollTop;
    this.showBackToTop = yScroll > 500;

    // Track scroll position in current active page to update visual progress indicator
    if (this.currentPub && this.currentChapterNum && this.currentPub.chapters) {
      const pageEl = document.getElementById(`page-ch${this.currentChapterNum}`);
      if (pageEl) {
        const idx = this.currentPub.chapters.findIndex(c => c.num === this.currentChapterNum);
        if (idx >= 0) {
          const rect = pageEl.getBoundingClientRect();
          const scrolled = Math.max(0, -rect.top);
          const totalScrollable = rect.height - window.innerHeight * 0.5;
          const frac = totalScrollable > 0 ? Math.min(1, scrolled / totalScrollable) : 0;
          this.readingProgressPct = ((idx + frac) / this.currentPub.chapters.length) * 100;
        }
      }
    }
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Dynamic Anchor Link Navigation & Sepia highlighting inside loaded chapters
  @HostListener('click', ['$event'])
  onContentClick(event: MouseEvent): void {
    let target = event.target as HTMLElement | null;
    while (target && target.tagName !== 'A') {
      target = target.parentElement;
    }

    if (target && target.tagName === 'A') {
      const href = target.getAttribute('href');
      if (href && href.startsWith('#')) {
        event.preventDefault();
        const targetId = href.substring(1);
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          element.classList.add('anchor-highlight');
          setTimeout(() => element.classList.remove('anchor-highlight'), 1200);
        }
      }
    }
  }

  // Keyboard Shortcuts (Arrow keys to navigate, Escape to go back/close modal)
  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcuts(event: KeyboardEvent): void {
    // Ignore input text areas
    const activeTagName = document.activeElement?.tagName ?? '';
    if (activeTagName === 'INPUT' || activeTagName === 'TEXTAREA' || (document.activeElement as HTMLElement)?.isContentEditable) {
      return;
    }

    if (event.key === 'Escape') {
      if (this.isPasswordModalOpen) {
        this.closePasswordModal();
        return;
      }
      this.goLibrary();
      return;
    }

    if (this.currentPub?.type === 'book' && this.currentChapterNum) {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        this.navigateChapter(1);
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        this.navigateChapter(-1);
      }
    }

    if (event.ctrlKey && event.key === 'p') {
      event.preventDefault();
      this.printPage();
    }
  }

  // Mobile Swipe events (Gesture-based chapter navigation)
  @HostListener('touchstart', ['$event'])
  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0].screenX;
    this.touchStartY = event.changedTouches[0].screenY;
  }

  @HostListener('touchend', ['$event'])
  onTouchEnd(event: TouchEvent): void {
    if (!this.currentPub || this.currentPub.type !== 'book' || !this.currentChapterNum) {
      return;
    }

    const endX = event.changedTouches[0].screenX;
    const endY = event.changedTouches[0].screenY;
    const dx = endX - this.touchStartX;
    const dy = endY - this.touchStartY;

    // Horizontal swipe check with threshold
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 55) {
      if (dx < 0) {
        this.navigateChapter(1); // Swipe Left -> Next
      } else {
        this.navigateChapter(-1); // Swipe Right -> Prev
      }
    }
  }

  private scopeChapterCss(html: string): string {
    if (!html) return html;

    const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
    return html.replace(styleRegex, (match, cssContent) => {
      // 1. Rewrite global body selector to target ONLY .ch-content div wrapper
      let scopedCss = cssContent.replace(/(?<![.#\w-])body\b\s*(?=[{\s,])/gi, '.ch-content');
      // 2. Rewrite global html selector to target ONLY .ch-content div wrapper
      scopedCss = scopedCss.replace(/(?<![.#\w-])html\b\s*(?=[{\s,])/gi, '.ch-content');
      // 3. Scope global universal selector '*' to only apply inside '.ch-content' wrapper
      scopedCss = scopedCss.replace(/(?<![.#\w-])\*\b\s*(?=[{\s,])/gi, '.ch-content *');

      // 4. Inject highly robust, responsive overrides to prevent text cutting/clipping on any screen size
      scopedCss += `
        .book-pages {
          display: grid !important;
          grid-template-columns: repeat(auto-fit, minmax(290px, 8.5in)) !important;
          gap: 1.5rem !important;
          justify-content: center !important;
          width: 100% !important;
          max-width: 100% !important;
        }
        .page, .pg, .page-stack, .shadow-c, .shadow-b {
          max-width: 100% !important;
        }
        .s {
          opacity: 1 !important;
          transform: none !important;
        }
      `;

      return `<style>${scopedCss}</style>`;
    });
  }

  private processUrls(docUuid: string): { embedUrl: string; downloadUrl: string } {
    if (!docUuid) {
      return { embedUrl: '', downloadUrl: '' };
    }

    let embedUrl = docUuid;
    let downloadUrl = docUuid;

    // Check if it's a Google Drive link
    if (docUuid.includes('drive.google.com')) {
      let fileId = '';

      const idMatch = docUuid.match(/[?&]id=([^&]+)/);
      if (idMatch && idMatch[1]) {
        fileId = idMatch[1];
      } else {
        const fileDMatch = docUuid.match(/\/file\/d\/([^/]+)/);
        if (fileDMatch && fileDMatch[1]) {
          fileId = fileDMatch[1];
        }
      }

      if (fileId) {
        embedUrl = `https://drive.google.com/file/d/${fileId}/preview`;
        downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
      }
    }

    return { embedUrl, downloadUrl };
  }

  getKnowledgeContentPages() {

    this.service.getService(this.apiConstant.GetAllknowledgeContent)
      .subscribe({
        next: (res: any) => {

          this.CATALOG = (res.data || []).map((item: any) => {
            const urls = this.processUrls(item.docUuid);
            return {
              id: item.contentType,
              type: item.type?.toLowerCase(),
              format: item.format,
              pageSize: item.pageSize,

              title: item.title,
              shortTitle: item.shortTitle,

              author: item.authorName,
              authorSub: item.authorSub,

              description: item.description,

              crest: item.icon,
              stripe: item.stripe,

              passwordProtected: item.isLocked,
              password: item.password,
              embedUrl: urls.embedUrl,
              downloadUrl: urls.downloadUrl,

              chapters: [...(item.knowledgeContentPages || [])]
                .filter((ch: any) => ch.status !== 'upcoming')
                .sort((a: any, b: any) => {
                  const numA = Number(a.chapterNumber);
                  const numB = Number(b.chapterNumber);

                  // If both are numbers, sort numerically
                  if (!isNaN(numA) && !isNaN(numB)) {
                    return numA - numB;
                  }

                  // Numbers come first
                  if (!isNaN(numA)) return -1;
                  if (!isNaN(numB)) return 1;

                  // Strings sorted alphabetically
                  const strA = String(a.chapterNumber || '').toLowerCase();
                  const strB = String(b.chapterNumber || '').toLowerCase();
                  return strA.localeCompare(strB);
                })
                .map((ch: any, idx: number) => ({

                  num: String(ch.chapterNumber),
                  roman: `${ch.chapterType || 'CHAPTER'} ${ch.chapterNumber}`.toUpperCase(),
                  title: ch.chapterName,
                  icon: ch.icon,
                  stripe: ch.stripe,
                  status: ch.status,
                  intro: ch.intro,
                  pageNumber: ch.pageNumber,
                  knowledgeContentPagesGenId: ch.knowledgeContentPagesGenId

                }))
            };
          });

          // Handle initial route parameters now that CATALOG is populated
          const pubId = this.route.snapshot.queryParams['pub'];
          const chParam = this.route.snapshot.queryParams['chapter'] ? String(this.route.snapshot.queryParams['chapter']) : undefined;
          if (pubId) {
            this.handleNavigationParams(pubId, chParam);
          }
        },

        error: (err) => {
          console.error('Error fetching knowledge content', err);
        }

      });

  }
}