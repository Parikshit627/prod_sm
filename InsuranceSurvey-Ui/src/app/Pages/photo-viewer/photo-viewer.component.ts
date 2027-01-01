import { Component, Input,Output,EventEmitter, OnInit, OnDestroy, HostListener, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonService } from 'src/app/service/common.service';
import { API_PATH } from 'src/environment/api-constant';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { lastValueFrom, from, of, Observable, Subscription } from 'rxjs';
import { mergeMap, catchError, map, switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';

const MAX_CONCURRENT_REQUESTS = 10;

interface GalleryPhoto {
  url: string;
  safeUrl?: SafeResourceUrl;
  title?: string;
  description?: string;
  isPdf?: boolean;
  isImage?: boolean;
  isVideo?: boolean;
  isOtherDoc?: boolean;
  extension?: string;
  mimeType?: string;
  uploadType?: string;
  originalDoc?: any;
}

@Component({
  selector: 'app-photo-viewer',
  templateUrl: './photo-viewer.component.html',
  styleUrls: ['./photo-viewer.component.scss']
})
export class PhotoViewerComponent implements OnInit, OnDestroy {
  selectedIndices = new Set<number>();

  @Input() set photos(value: string[] | GalleryPhoto[]) {
    if (!value || value.length === 0) {
      this.galleryImages = this.getDefaultPhotos();
    } else if (typeof value[0] === 'string') {
      this.galleryImages = (value as string[]).map((url, index) => {
        const isPdf = url.toLowerCase().includes('.pdf') || url.startsWith('data:application/pdf');
const isVideo = url.startsWith('data:video/') || /\.(mp4|webm|mov|m4v)$/i.test(url);
const isImage = !isVideo && (url.startsWith('data:image/') || (!isPdf && /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(url)));
const isOtherDoc = !isPdf && !isImage && !isVideo;
        return {
          url,
          safeUrl: isPdf ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : undefined,
          title: `Inspection Photo ${index + 1}`,
          description: 'Captured during insurance survey',
          isPdf,
          isImage,
          isVideo,
          isOtherDoc,
          uploadType: isPdf ? 'document' : 'photo'
        };
      });
    } else {
      this.galleryImages = (value as GalleryPhoto[]).map(photo => {
        const isPdf = photo.isPdf || photo.url.toLowerCase().includes('.pdf') || photo.url.startsWith('data:application/pdf');
const isVideo = photo.isVideo || photo.url.startsWith('data:video/') || /\.(mp4|webm|mov|m4v)$/i.test(photo.url);
const isImage = !isVideo && (photo.isImage || photo.url.startsWith('data:image/') || (!isPdf && /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(photo.url)));
const isOtherDoc = !isPdf && !isImage && !isVideo;
        return {
          ...photo,
          isPdf,
          isImage,
          isVideo,
          isOtherDoc,
          safeUrl: isPdf ? this.sanitizer.bypassSecurityTrustResourceUrl(photo.url) : photo.safeUrl,
          uploadType: photo.uploadType || (isPdf ? 'document' : 'photo')
        };
      });
    }
    this.currentIndex = 0;
    this.resetAutoplay();
  }

  @Input() isSmallSection: boolean = true;
  @Input() isPhotoWizard: boolean = true;
  @Input() showThumbnails: boolean = true;
  @Input() showCaptions: boolean = true;
  @Input() theme: 'light' | 'dark' | 'glass' = 'glass';
  @Input() autoPlay: boolean = false;
  @Input() autoPlayInterval: number = 4000;
  @Input() vehicleMake = '';
  @Input() vehicleModel = '';
  @Input() vehicleSegment = '';
  //kishore change start
  @Output() documentsChanged = new EventEmitter<void>();
  //kishore change end

  private _galleryImages: GalleryPhoto[] = [];
  groupedPhotos: { title: string; items: { photo: GalleryPhoto; index: number }[] }[] = [];

  get galleryImages(): GalleryPhoto[] {
    return this._galleryImages;
  }

  set galleryImages(val: GalleryPhoto[]) {
    this._galleryImages = val;
    this.updateGroupedPhotos();
  }

  currentIndex: number = 0;
  isPlaying: boolean = false;
  isLightboxOpen: boolean = false;
  isExpanded: boolean = false;
  isUploading: boolean = false;
  uploadProgress: number = 0;
  showUploadTypeModal: boolean = false;
  uploadStep: 'select-category' | 'select-inspection-type' | 'review' = 'select-category';
  selectedUploadFiles: {
    file: File,
    category: 'photo' | 'document' | 'inspection',
    inspectionType?: string,
    otherDocName?: string,
    previewUrl: string | SafeResourceUrl
  }[] = [];
  uploadAcceptType: string = 'image/*';
  currentUploadCategory: 'photo' | 'document' | 'inspection' = 'photo';
  selectedInspectionType: string = '';
  activeTab: 'media' | 'documents' | 'inspection' = 'media';

  showDeleteConfirmModal: boolean = false;
  deleteModalTitle: string = '';
  deleteModalMessage: string = '';
  deleteModalCallback: (() => void) | null = null;

  inspectionTypes = [
    { label: 'Driving License', type: 'DRIVING_LICENSE' },
    { label: 'Policy Document', type: 'POLICY_DOCUMENT' },
    { label: 'RC Certificate', type: 'RC_CERTIFICATE' },
    { label: 'Photographs', type: 'PHOTOGRAPHS' },
    { label: 'Re Inspection Report', type: 'RE_INSPECTION_REPORT' },
    { label: 'Invoice', type: 'INVOICE' },
    { label: 'Discharge Voucher', type: 'DISCHARGE_VOUCHER' },
    { label: 'Workshop Estimate', type: 'WORKSHOP_ESTIMATE' },
    { label: 'Other Document', type: 'OTHER_DOCUMENT' }
  ];

  documentTypes = [
  { label: 'Driving License', type: 'DRIVING_LICENSE' },
  { label: 'Photographs', type: 'PHOTOGRAPHS' },
  { label: 'Re Inspection Report', type: 'RE_INSPECTION_REPORT' },
  { label: 'RC Book', type: 'RC_BOOK' },
  { label: 'Invoice', type: 'INVOICE' },
  { label: 'Discharge Voucher', type: 'DISCHARGE_VOUCHER' },
  { label: 'Workshop Estimate', type: 'WORKSHOP_ESTIMATE' },
  { label: 'Other', type: 'OTHER_DOCUMENT' },
  { label: 'Intimation/Statement', type: 'INTIMATION_STATEMENT' },
  { label: 'Insurance Policy', type: 'INSURANCE_POLICY' },
  { label: 'PI/TP/Endossements', type: 'PI_TP_ENDOSSEMENTS' },
  { label: 'KYC PAN/AADHAAR', type: 'KYC_PAN_AADHAAR' },
  { label: 'Estimate', type: 'ESTIMATE' },
  { label: 'Claimform', type: 'CLAIMFORM' },
  { label: 'Permit/Fitness/tax', type: 'PERMIT_FITNESS_TAX' },
  { label: 'Load Challan/E-Way Bill', type: 'LOAD_CHALLAN_E_WAY_BILL' },
  { label: 'FIR', type: 'FIR' },
  { label: 'FIRE Bridge', type: 'FIRE_BRIDGE' },
  { label: 'MLC', type: 'MLC' }
];
  private intervalId: any = null;
  companyGenId: any;
  insurenceGenId: any;
  vechileNo: any;
  referenceNo: any;
  apiConstant = API_PATH;
  mobileViewDetails: any;
  galleryDocs: { documentId: number, preview: string }[] = [];
  private fetchSubscription?: Subscription;

  constructor(
    private service: CommonService,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer,
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private router: Router
  ) { }

  openUploadTypeModal(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.selectedUploadFiles = [];
    this.uploadStep = 'select-category';
    this.showUploadTypeModal = true;
  }

  closeUploadModal(): void {
    this.selectedUploadFiles = [];
    this.showUploadTypeModal = false;
  }

  selectUploadCategory(category: 'photo' | 'document' | 'inspection'): void {
  this.currentUploadCategory = category;

  if (category === 'photo') {
    this.uploadAcceptType = 'image/*,video/*';
    this.triggerFileSelection();
  } else {
    // Both Document and Inspection show document type list
    this.selectedInspectionType = '';
    this.uploadStep = 'select-inspection-type';
    this.cdr.detectChanges();
  }
}

  selectInspectionType(type: string): void {
    this.selectedInspectionType = type;
    this.uploadAcceptType = 'image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    this.triggerFileSelection();
  }

  triggerFileSelection(): void {
    this.cdr.detectChanges();
    setTimeout(() => {
      const fileInputEl = document.querySelector('input[type="file"]#photoViewerFileInput') as HTMLInputElement;
      if (fileInputEl) {
        fileInputEl.click();
      }
    }, 50);
  }

  onFileSelected(event: any): void {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    for (let file of Array.from(files) as File[]) {
      let previewUrl: any = '';
      if (file.type.startsWith('image/')) {
        previewUrl = this.sanitizer.bypassSecurityTrustResourceUrl(URL.createObjectURL(file));
      }
      this.selectedUploadFiles.push({
        file: file,
        category: this.currentUploadCategory,
        inspectionType:
  (this.currentUploadCategory === 'inspection' ||
   this.currentUploadCategory === 'document')
    ? this.selectedInspectionType
    : undefined,
        previewUrl: previewUrl
      });
    }
    this.uploadStep = 'review';
    event.target.value = ''; // Reset input
    this.cdr.detectChanges();
  }

  removeSelectedFile(index: number): void {
    this.selectedUploadFiles.splice(index, 1);
    if (this.selectedUploadFiles.length === 0) {
      this.uploadStep = 'select-category';
    }
    this.cdr.detectChanges();
  }

  addMoreFiles(): void {
  if (
    this.currentUploadCategory === 'inspection' ||
    this.currentUploadCategory === 'document'
  ) {
    this.uploadStep = 'select-inspection-type';
    this.cdr.detectChanges();
  } else {
    this.triggerFileSelection();
  }
}

  formatBytes(bytes: number, decimals: number = 2): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

 getInspectionLabel(type: string): string {
  const list = this.currentUploadCategory === 'document'
    ? this.documentTypes
    : this.inspectionTypes;

  const found = list.find(t => t.type === type);
  return found ? found.label : type;
}

  async submitSelectedFiles(): Promise<void> {
    if (this.selectedUploadFiles.length === 0) return;

    this.isUploading = true;
    this.uploadProgress = 0;

    const totalFiles = this.selectedUploadFiles.length;
    let successCount = 0;

    try {
      const now = new Date().toISOString();
      const imagesPayload: any[] = [];
      const videosPayload: any[] = [];
      const documentsPayload: any[] = [];

      for (let i = 0; i < totalFiles; i++) {
        const item = this.selectedUploadFiles[i];
        const file = item.file;
        const extension = file.name.split('.').pop()?.toLowerCase() || '';

        let uploadType = 'document';
        if (item.category === 'photo') {
          if (file.type.startsWith('video/')) {
            uploadType = 'video';
          } else {
            uploadType = 'images';
          }
        }

        const formData = new FormData();
        formData.append('file', file, file.name);
        formData.append('uploadType', uploadType);
        formData.append('referenceNo', this.referenceNo || '');

        try {
          const res = await lastValueFrom(this.http.post<any>(this.apiConstant.Save_File_Syste_Data_RefNo, formData));
          if (res && res.uuid) {
            const uuid = res.uuid;

            if (uploadType === 'images') {
              imagesPayload.push({
                imgUuid: uuid,
                imgName: file.name.replace(/\.[^/.]+$/, "").toUpperCase().replace(/\s+/g, '_'),
                imgType: extension,
                imgUploadTime: now,
                imgTime: now
              });
            } else if (uploadType === 'video') {
              videosPayload.push({
                videoUUID: uuid,
                videoName: file.name.replace(/\.[^/.]+$/, "").toUpperCase().replace(/\s+/g, '_'),
                videoType: extension,
                videoUploadTime: now
              });
            } else {
              let cleanName = file.name.replace(/\.[^/.]+$/, "").toUpperCase().replace(/\s+/g, '_');
              if (
  (item.category === 'inspection' ||
   item.category === 'document') &&
  item.inspectionType
) {
  if (item.inspectionType === 'OTHER_DOCUMENT' && item.otherDocName) {
    cleanName = item.otherDocName.toUpperCase().replace(/\s+/g, '_');
  } else {
    cleanName = item.inspectionType;
  }
}
              documentsPayload.push({
                docUuid: uuid,
                docName: cleanName,
                docType: file.type === 'application/pdf' ? 'pdf' : extension,
                docUploadTime: now
              });
            }
            successCount++;
          }
        } catch (uploadErr) {
          console.error(`Failed to upload ${file.name}:`, uploadErr);
        }

        this.uploadProgress = Math.round(((i + 1) / totalFiles) * 100);
        this.cdr.detectChanges();
      }

      if (successCount > 0) {
        const payload = {
          vehicleNumber: this.vechileNo || null,
          companyGenId: this.companyGenId || null,
          referenceNo: this.referenceNo || null,
          insurenceGenId: this.insurenceGenId || null,
          images: imagesPayload,
          video: videosPayload,
          documents: documentsPayload,
          action: 'submit'
        };

        await lastValueFrom(this.service.postService(this.apiConstant.Upload_Media_File, payload));
        // Notify Survey Wizard after the document metadata is saved.(kishore change)
        this.documentsChanged.emit();

        this.snackBar.open(`Successfully uploaded ${successCount} of ${totalFiles} file(s).`, 'Close', {
          duration: 3000,
          panelClass: ['snackbar-success']
        });

        this.closeUploadModal();
        this.fetchMediaFiles();
      } else {
        this.snackBar.open('Failed to upload any file.', 'Close', {
          duration: 3000,
          panelClass: ['snackbar-error']
        });
      }
    } catch (err) {
      console.error('Error during upload mapping:', err);
      this.snackBar.open('Error occurred while mapping files.', 'Close', {
        duration: 3000,
        panelClass: ['snackbar-error']
      });
    } finally {
      this.isUploading = false;
      this.uploadProgress = 0;
      this.cdr.detectChanges();
    }
  }
ngOnInit(): void {
  this.companyGenId = localStorage.getItem('companyGenId');
  this.insurenceGenId = localStorage.getItem('insurenceGenId');
  this.vechileNo = localStorage.getItem('asset');
  this.referenceNo = localStorage.getItem('referenceNo');

  console.log('MEDIA CENTER IDs:', {
    companyGenId: this.companyGenId,
    insurenceGenId: this.insurenceGenId,
    vechileNo: this.vechileNo,
    referenceNo: this.referenceNo
  });

  if (this.galleryImages.length === 0) {
    if (this.vechileNo && this.insurenceGenId && this.companyGenId) {
      this.fetchMediaFiles();
    } else {
      this.galleryImages = this.getDefaultPhotos();
    }
  }

  // ALWAYS call Live Verification API
  this.fetchLiveVerificationMedia();

  if (this.autoPlay) {
    this.startAutoplay();
  }
}


async fetchLiveVerificationMedia(): Promise<void> {
  try {
    // Current company and claim details
    const companyGenId = this.companyGenId;
    const cattleIntimationGenId = this.insurenceGenId;
    if (!companyGenId || !cattleIntimationGenId) {
      console.warn('Live Verification IDs missing', {
        companyGenId,
        cattleIntimationGenId
      });
      return;
    }

    // API 1: Dynamic sessions API
    const sessionsResponse: any = await lastValueFrom(
      this.http.get(this.apiConstant.Live_Verification_Sessions, {
        params: new HttpParams()
          .set('cattleIntimationGenId', cattleIntimationGenId)
          .set('companyGenId', companyGenId)
           .set('claimType', 'MOTOR'),
        headers: new HttpHeaders().set('X-Skip-Loader', 'true')
      })
    );

    const sessions = sessionsResponse?.data?.sessions || [];

    const mediaList = sessions.flatMap((session: any) =>
      (session.media || []).map((media: any) => ({
        ...media,
        referenceNo: media.referenceNo || session.referenceNo
      }))
    );
const uploadedMedia = mediaList;

    // API 2: Dynamic file API
    const results = await Promise.all(
      uploadedMedia.map(async (media: any) => {
        try {
          const response: any = await lastValueFrom(
            this.http.get(
              this.apiConstant.getFileByReferenceNoAndUid,
              {
                params: new HttpParams()
                  .set('uuid', media.fileUuid)
                  .set('referenceNo', media.referenceNo)
                  .set('uploadType', media.uploadType),
                headers: new HttpHeaders().set(
                  'X-Skip-Loader',
                  'true'
                )
              }
            )
          );

          const fileData = response?.data;
          let base64 = fileData?.base64Data;

          if (!base64) return null;

          const extension = String(
            fileData?.docType || media.extension || ''
          ).replace('.', '').toLowerCase();

          const isVideo = media.mediaType === 'RECORDING';

          const mimeType = isVideo
            ? (extension === 'mp4' ? 'video/mp4' : 'video/webm')
            : getMimeType(extension || 'jpg');

          const dataUrl = base64.startsWith('data:')
            ? base64
            : `data:${mimeType};base64,${base64.replace(/\s/g, '')}`;

          return {
            url: dataUrl,
            title: media.originalName || media.fileUuid,
            description: isVideo
              ? 'Live Verification Recording'
              : 'Live Verification Photo',
            isImage: !isVideo,
            isVideo,
            isPdf: false,
            isOtherDoc: false,
            extension,
            mimeType,
            uploadType: isVideo ? 'video' : 'photo',
            originalDoc: {
              ...media,
              fileUuid: media.fileUuid,
              isLiveVerification: true
            }
          } as GalleryPhoto;

        } catch (error) {
          console.error('Live media file error:', media.fileUuid, error);
          return null;
        }
      })
    );

    const validMedia = results.filter(
      (item): item is GalleryPhoto => item !== null
    );

    // Avoid duplicate media
    const existingUuids = new Set(
      this.galleryImages.map(
        item => item.originalDoc?.fileUuid || item.originalDoc?.docUuid
      ).filter(Boolean)
    );

    const newMedia = validMedia.filter(
      item => !existingUuids.has(item.originalDoc?.fileUuid)
    );

    this.galleryImages = [...this.galleryImages, ...newMedia];
    this.cdr.detectChanges();

    console.log('Live Verification media loaded:', newMedia.length);

  } catch (error) {
    console.error('Live Verification sessions API error:', error);
  }
}

  ngOnDestroy(): void {
    this.stopAutoplay();
    document.body.classList.remove('photo-viewer-expanded');
    if (this.fetchSubscription) {
      this.fetchSubscription.unsubscribe();
    }
  }

  private getDefaultPhotos(): GalleryPhoto[] {
    return [
      // {
      //   url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
      //   title: 'Vehicle Front View',
      //   description: 'Primary angle for exterior integrity check.'
      // },
      // {
      //   url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80',
      //   title: 'Vehicle Side Profile',
      //   description: 'Lateral verification of panel alignment and paint.'
      // },
      // {
      //   url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80',
      //   title: 'Headlight Detail',
      //   description: 'Close-up validation of lens clarity and front bumper seal.'
      // },
      // {
      //   url: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1200&q=80',
      //   title: 'Engine Bay & Machinery',
      //   description: 'Internal check of fluid levels, battery, and engine mounts.'
      // },
      // {
      //   url: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80',
      //   title: 'Under-carriage Assessment',
      //   description: 'Structural inspection of suspension, exhaust, and chassis.'
      // }
    ];
  }

  nextPhoto(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (this.galleryImages.length > 0) {
      this.currentIndex = (this.currentIndex + 1) % this.galleryImages.length;
      this.resetAutoplay();
    }
  }

  prevPhoto(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (this.galleryImages.length > 0) {
      this.currentIndex = (this.currentIndex - 1 + this.galleryImages.length) % this.galleryImages.length;
      this.resetAutoplay();
    }
  }

  selectPhoto(index: number): void {
    if (index >= 0 && index < this.galleryImages.length) {
      this.currentIndex = index;
      this.resetAutoplay();
    }
  }

  togglePlay(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (this.isPlaying) {
      this.stopAutoplay();
    } else {
      this.startAutoplay();
    }
  }

  private startAutoplay(): void {
    this.stopAutoplay();
    this.isPlaying = true;
    this.intervalId = setInterval(() => {
      this.currentIndex = (this.currentIndex + 1) % this.galleryImages.length;
    }, this.autoPlayInterval);
  }

  private stopAutoplay(): void {
    this.isPlaying = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private resetAutoplay(): void {
    if (this.isPlaying) {
      this.startAutoplay();
    }
  }

  openLightbox(): void {
    this.isLightboxOpen = true;
    this.stopAutoplay();
  }

  openLightboxAt(index: number): void {
    this.currentIndex = index;
    this.openLightbox();
  }

  toggleSize(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.isSmallSection = !this.isSmallSection;
  }

  toggleExpand(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.isExpanded = !this.isExpanded;
    if (this.isExpanded) {
      document.body.classList.add('photo-viewer-expanded');
    } else {
      document.body.classList.remove('photo-viewer-expanded');
    }
    this.resetAutoplay();
  }

  closeLightbox(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.isLightboxOpen = false;
    if (this.autoPlay) {
      this.startAutoplay();
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') {
      this.nextPhoto();
    } else if (event.key === 'ArrowLeft') {
      this.prevPhoto();
    } else if (event.key === 'Escape') {
      if (this.isLightboxOpen) {
        this.closeLightbox();
      } else if (this.isExpanded) {
        this.isExpanded = false;
        document.body.classList.remove('photo-viewer-expanded');
      }
    }
  }

  setActiveTab(tab: 'media' | 'documents' | 'inspection'): void {
    this.activeTab = tab;
    this.fetchMediaFiles();
  }

  fetchMediaFiles(): void {
    const requestFor = (this.activeTab === 'media' ? 'images' : 'documents');

    this.galleryImages = [];
    this.galleryDocs = [];
    this.currentIndex = 0;
    this.cdr.detectChanges();

    if (this.fetchSubscription) {
      this.fetchSubscription.unsubscribe();
    }

    const request = `vehicleNumber=${encodeURIComponent(this.vechileNo)}&insurenceGenId=${encodeURIComponent(this.insurenceGenId)}&companyGenId=${encodeURIComponent(this.companyGenId)}&requestFor=${requestFor}`;

    this.fetchSubscription = this.service.getService(this.apiConstant.Mobile_Apk_Image_View, request).pipe(
      switchMap((res: any) => {
        console.log('Mobile_Apk_Image_View response:', res);
        if (!res || !Array.isArray(res.data)) {
          console.warn('Invalid response from Mobile_Apk_Image_View API:', res);
          this.galleryImages = this.getDefaultPhotos();
          this.cdr.detectChanges();
          return of(null);
        }

        let fetchedDocs = res.data;

        // Filter based on activeTab if requestFor was documents
        if (requestFor === 'documents') {
          if (this.activeTab === 'inspection') {
            fetchedDocs = fetchedDocs.filter((doc: any) =>
              /^[A-Z0-9_]+$/.test(doc.docName)
            );
          }
        }

        this.mobileViewDetails = fetchedDocs;
        if (this.mobileViewDetails.length === 0) {
          console.warn('No documents found for this category.');
          this.cdr.detectChanges();
          return of(null);
        }

        const requests$: Observable<any>[] = this.mobileViewDetails.map((doc: any, index: number) => {
          if (!doc.docUuid || (doc.documentId === undefined || doc.documentId === null)) {
            console.warn(`Document at index ${index} missing docUuid or documentId.`, doc);
            return of(null);
          }

          const docUuid: string = doc.docUuid;
          let UploadType = 'document';
          if (doc.uploadType && doc.uploadType === 'photo') {
            UploadType = 'images';
          }
          const uploadType = UploadType;
          const fileRequest = `${docUuid}&referenceNo=${this.referenceNo}&uploadType=${uploadType}`;

          return this.service.getService1(
            this.apiConstant.Get_File_System_Data_By_RefNo + fileRequest,
            { headers: new HttpHeaders().set('X-Skip-Loader', 'true') }
          ).pipe(
            mergeMap((response: any) => {
              if (!response?.data?.base64Data) {
                console.warn(`No base64Data received for docUuid ${doc.docUuid}`);
                return of(null);
              }

             // Get actual file extension
let ext = '';

const declaredType = (doc.docType || '').toLowerCase();

if (declaredType && declaredType !== 'document') {
  ext = declaredType;
} else {
  // App uploaded files: extension comes from docUuid
  ext = doc.docUuid?.split('.').pop()?.toLowerCase() || '';
}

// Fallback from docName
if (!ext && doc.docName) {
  const parts = doc.docName.split('.');
  if (parts.length > 1) {
    ext = parts.pop()?.toLowerCase() || '';
  }
}

console.log('Document:', doc.docName, 'Extension:', ext);

              return new Observable(observer => {
                try {
                  const base64String = response.data.base64Data;
                  let cleanBase64 = base64String;
                  if (cleanBase64.includes(',')) {
                    cleanBase64 = cleanBase64.split(',')[1];
                  }
                  cleanBase64 = cleanBase64.replace(/\s/g, '');

                  // Detect file type from metadata and actual file content
const declaredType = String(
  doc.docType || doc.mimeType || response.data.contentType || ''
).toLowerCase();

const isPdfFile =
  declaredType.includes('pdf') ||
  cleanBase64.startsWith('JVBERi0');

const isImageFile =
  cleanBase64.startsWith('/9j/') ||
  cleanBase64.startsWith('iVBORw0KGgo') ||
  cleanBase64.startsWith('R0lGOD');

let mimeType: string;

if (isPdfFile) {
  mimeType = 'application/pdf';
  ext = 'pdf';
} else if (isImageFile) {
  mimeType = getMimeType(ext || 'jpg');
} else {
  mimeType = getMimeType(ext || 'doc');
}

const blob = base64ToBlob(cleanBase64, mimeType);

                  const reader = new FileReader();
                  reader.onload = () => {
                    const finalURL = reader.result as string;
                    observer.next({ finalURL, mimeType, doc, uploadType, ext });
                    observer.complete();
                  };
                  reader.onerror = (err) => {
                    console.error(`Error reading blob for docUuid ${doc.docUuid}`, err);
                    observer.next(null);
                    observer.complete();
                  };
                  reader.readAsDataURL(blob);
                } catch (err) {
                  console.error('Error processing base64 -> blob -> dataUrl', err);
                  observer.next(null);
                  observer.complete();
                }
              });
            }),
            catchError((error) => {
              console.error(`Error fetching base64 for docUuid ${doc.docUuid}:`, error);
              return of(null);
            })
          );
        });

        return from(requests$).pipe(
          mergeMap((req$: Observable<any>) => req$, MAX_CONCURRENT_REQUESTS)
        );
      })
    ).subscribe({
      next: (result: any) => {
        if (!result) return;
        const { finalURL, mimeType, doc, uploadType, ext } = result;

        const isPdf = mimeType === 'application/pdf';
        const isImage = mimeType.startsWith('image/');
        const isOtherDoc = !isPdf && !isImage;

        if (finalURL) {
          let imageObject: GalleryPhoto = {
            url: finalURL,
            safeUrl: isPdf ? this.sanitizer.bypassSecurityTrustResourceUrl(finalURL) : undefined,
            title: doc.docName ? doc.docName.replace(/\.[^/.]+$/, "").replace(/_/g, ' ') : `Document ${this.galleryImages.length + 1}`,
            description: isPdf ? 'PDF document uploaded.' : (isImage ? 'Captured during insurance survey.' : 'Document uploaded.'),
            isPdf: isPdf,
            isImage: isImage,
            isOtherDoc: isOtherDoc,
            extension: ext,
            mimeType: mimeType,
            uploadType: uploadType,
            originalDoc: doc
          };

          
const alreadyExists = this.galleryImages.some(
  img => img.originalDoc?.documentId === doc.documentId
);

if (!alreadyExists) {
  this.galleryDocs.push({
    documentId: doc.documentId,
    preview: finalURL
  });

  this.galleryImages = [...this.galleryImages, imageObject];
  this.cdr.detectChanges();
}
        } else {
          console.warn(`Invalid file type for docUuid ${doc.docUuid}`);
        }
      },
      error: (error) => {
        console.error('Error fetching mobile view details:', error);
        this.galleryImages = this.getDefaultPhotos();
        this.cdr.detectChanges();
      }
    });
  }

  getSafeUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  openPdf(url: string): void {
    const base64Part = url.split(',')[1];
    if (base64Part) {
      const blob = base64ToBlob(base64Part, 'application/pdf');
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank');
    }
  }

  toggleItemSelection(index: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (this.selectedIndices.has(index)) {
      this.selectedIndices.delete(index);
    } else {
      this.selectedIndices.add(index);
    }
  }

  isItemSelected(index: number): boolean {
    return this.selectedIndices.has(index);
  }

  selectAll(): void {
    this.selectedIndices.clear();
    for (let i = 0; i < this.galleryImages.length; i++) {
      this.selectedIndices.add(i);
    }
  }

  deselectAll(): void {
    this.selectedIndices.clear();
  }

  confirmDelete(title: string, message: string, onConfirm: () => void): void {
    this.deleteModalTitle = title;
    this.deleteModalMessage = message;
    this.deleteModalCallback = onConfirm;
    this.showDeleteConfirmModal = true;
    this.cdr.detectChanges();
  }

  onCancelDelete(): void {
    this.showDeleteConfirmModal = false;
    this.deleteModalCallback = null;
    this.cdr.detectChanges();
  }

  onConfirmDelete(): void {
    if (this.deleteModalCallback) {
      this.deleteModalCallback();
    }
    this.showDeleteConfirmModal = false;
    this.deleteModalCallback = null;
    this.cdr.detectChanges();
  }

  deletePhoto(photo: GalleryPhoto, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }

    if (!photo || !photo.originalDoc) {
      console.warn('Invalid photo or missing original document metadata.');
      return;
    }

    const doc = photo.originalDoc;
    let uuid = doc.docUuid;
    if (!uuid) {
      uuid = doc.docName;
    }

    if (!uuid) {
      console.warn('UUID missing for photo deletion');
      return;
    }

    this.confirmDelete(
      'Confirm Deletion',
      `Are you sure you want to delete "${photo.title || 'this file'}"?`,
      () => {
        let UploadType = 'document';
        if (doc.uploadType && doc.uploadType === 'photo') {
          UploadType = 'images';
        } else if (photo.uploadType) {
          UploadType = photo.uploadType;
        }

        const body = new HttpParams()
          .set('uuid', uuid)
          .set('referenceNo', this.referenceNo)
          .set('uploadType', UploadType);

        this.http.post(
          this.apiConstant.deleteFileByReferenceNoAndUid,
          body.toString(),
          { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        ).subscribe({
          next: (res: any) => {
            console.log('Delete response:', res);
            // Refresh the AI document state in Survey Wizard.
            this.documentsChanged.emit();
            this.snackBar.open('File deleted successfully', 'Close', { duration: 3000 });
            this.fetchMediaFiles();
          },
          error: (err) => {
            console.error('Delete error:', err);
            this.snackBar.open('Failed to delete file.', 'Close', { duration: 3000 });
          }
        });
      }
    );
  }

  deleteSelectedPhotos(): void {
    if (this.selectedIndices.size === 0) return;

    this.confirmDelete(
      'Confirm Bulk Deletion',
      `Are you sure you want to delete the ${this.selectedIndices.size} selected file(s)?`,
      async () => {
        const indicesArray = Array.from(this.selectedIndices);
        let successCount = 0;

        for (const index of indicesArray) {
          const photo = this.galleryImages[index];
          if (!photo || !photo.originalDoc) continue;

          const doc = photo.originalDoc;
          let uuid = doc.docUuid;
          if (!uuid) {
            uuid = doc.docName;
          }
          if (!uuid) continue;

          let UploadType = 'document';
          if (doc.uploadType && doc.uploadType === 'photo') {
            UploadType = 'images';
          } else if (photo.uploadType) {
            UploadType = photo.uploadType;
          }

          const body = new HttpParams()
            .set('uuid', uuid)
            .set('referenceNo', this.referenceNo)
            .set('uploadType', UploadType);

          try {
            await lastValueFrom(this.http.post(
              this.apiConstant.deleteFileByReferenceNoAndUid,
              body.toString(),
              { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            ));
            successCount++;
          } catch (err) {
            console.error(`Failed to delete file: ${uuid}`, err);
          }
        }

        this.snackBar.open(`Successfully deleted ${successCount} file(s).`, 'Close', { duration: 3000 });
        this.selectedIndices.clear();
        //kishore change start
        // Notify the parent after all deletion requests finish.
        if (successCount > 0) {
          this.documentsChanged.emit();
        }
        //kishore change end
        this.fetchMediaFiles();
      }
    );
  }

  downloadMedia(photo: GalleryPhoto): void {
    if (!photo || !photo.url) return;
    const filename = this.getSafeFilename(photo);

    if (photo.url.startsWith('data:')) {
      const parts = photo.url.split(',');
      const mime = parts[0].match(/:(.*?);/)?.[1] || 'application/octet-stream';
      const base64 = parts[1];
      const blob = base64ToBlob(base64, mime);
      saveAs(blob, filename);
    } else {
      fetch(photo.url)
        .then(res => res.blob())
        .then(blob => {
          saveAs(blob, filename);
        })
        .catch(err => {
          console.error('Failed to download media via fetch:', err);
          const link = document.createElement('a');
          link.href = photo.url;
          link.download = filename;
          link.target = '_blank';
          document.body.appendChild(link);
          link.click();
          link.remove();
        });
    }
  }

  downloadSelectedZip(): void {
    if (this.selectedIndices.size === 0) return;

    const zip = new JSZip();
    const promises: Promise<void>[] = [];
    const seenNames = new Set<string>();

    this.selectedIndices.forEach(index => {
      const photo = this.galleryImages[index];
      if (!photo) return;

      let filename = this.getSafeFilename(photo);
      // Ensure unique filename inside the ZIP
      let baseName = filename;
      let ext = '';
      const dotIdx = filename.lastIndexOf('.');
      if (dotIdx !== -1) {
        baseName = filename.substring(0, dotIdx);
        ext = filename.substring(dotIdx);
      }
      let counter = 1;
      while (seenNames.has(filename)) {
        filename = `${baseName}_(${counter})${ext}`;
        counter++;
      }
      seenNames.add(filename);

      if (photo.url.startsWith('data:')) {
        const parts = photo.url.split(',');
        const base64 = parts[1];
        try {
          const uint8 = base64ToUint8Array(base64);
          zip.file(filename, uint8);
        } catch (err) {
          console.error(`Failed to decode base64 for file ${filename}:`, err);
        }
      } else {
        const p = fetch(photo.url)
          .then(res => res.arrayBuffer())
          .then(buffer => {
            zip.file(filename, buffer);
          })
          .catch(err => {
            console.error(`Failed to add remote file ${filename} to zip:`, err);
          });
        promises.push(p);
      }
    });

    Promise.all(promises).then(() => {
      zip.generateAsync({ type: 'blob' }).then((content: Blob) => {
        saveAs(content, this.vechileNo + '.zip');
      });
    }).catch(err => {
      console.error('Error generating ZIP:', err);
    });
  }

  downloadSelectedIndividually(): void {
    if (this.selectedIndices.size === 0) return;

    const delay = 300;
    let count = 0;
    this.selectedIndices.forEach(index => {
      const photo = this.galleryImages[index];
      if (photo) {
        setTimeout(() => {
          this.downloadMedia(photo);
        }, count * delay);
        count++;
      }
    });
  }

  private getSafeFilename(photo: GalleryPhoto): string {
    let title = photo.title ? photo.title.trim().replace(/[^a-zA-Z0-9_-]/g, '_') : 'inspection_document';
    let ext = '';
    if (photo.extension) {
      ext = '.' + photo.extension.toLowerCase();
    } else if (photo.mimeType) {
      const mime = photo.mimeType.toLowerCase();
      if (mime === 'application/pdf') ext = '.pdf';
      else if (mime === 'image/jpeg') ext = '.jpg';
      else if (mime === 'image/png') ext = '.png';
      else if (mime === 'image/gif') ext = '.gif';
      else if (mime === 'image/webp') ext = '.webp';
      else if (mime === 'video/mp4') ext = '.mp4';
      else if (mime === 'application/msword') ext = '.doc';
      else if (mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') ext = '.docx';
      else if (mime === 'application/vnd.ms-excel') ext = '.xls';
      else if (mime === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') ext = '.xlsx';
    }

    if (!ext) {
      ext = photo.isPdf ? '.pdf' : '.png';
    }

    if (!title.toLowerCase().endsWith(ext)) {
      title += ext;
    }
    return title;
  }

  updateGroupedPhotos(): void {
    const photosGroup: { photo: GalleryPhoto; index: number }[] = [];
    const docsGroup: { photo: GalleryPhoto; index: number }[] = [];
    const otherGroup: { photo: GalleryPhoto; index: number }[] = [];

    this._galleryImages.forEach((photo, index) => {
      const type = (photo.uploadType || '').toLowerCase();
      if (type === 'photo' || type === 'video' || type === 'images' || (!photo.isPdf && type === '')) {
        photosGroup.push({ photo, index });
      } else if (type === 'document' || type === 'pdf' || (photo.isPdf && type === '')) {
        docsGroup.push({ photo, index });
      } else {
        otherGroup.push({ photo, index });
      }
    });

    const groups: { title: string; items: { photo: GalleryPhoto; index: number }[] }[] = [];
    if (photosGroup.length > 0) {
      groups.push({ title: 'Photos & Videos', items: photosGroup });
    }
    if (docsGroup.length > 0) {
      groups.push({ title: 'Documents & PDFs', items: docsGroup });
    }
    if (otherGroup.length > 0) {
      groups.push({ title: 'Other Uploaded Documents', items: otherGroup });
    }
    this.groupedPhotos = groups;
  }

  getGroupedPhotos(): { title: string; items: { photo: GalleryPhoto; index: number }[] }[] {
    return this.groupedPhotos;
  }

  /* photoMoveBtn() {
    // localStorage.setItem('asset', this.intimationDetails.asset);
    //this.router.navigate(['/Photo_Wizard']);
  } */
  //kishore start
  photoMoveBtn() {
    const vehicleDetails = {
      vehicleMake: this.vehicleMake || '',
      vehicleModel: this.vehicleModel || '',
      vehicleSegment: this.vehicleSegment || ''
  };
  console.log('PHOTO VIEWER - Sending vehicle details:', vehicleDetails);
  this.router.navigate(['/Photo_Wizard'], {
    state: { vehicleDetails }
  });
}

}
// ----------------------------functions-----------------------------------------------------------
function base64ToBlob(base64: string, contentType: string = 'application/octet-stream'): Blob {
  const byteCharacters = atob(base64);
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }

  return new Blob(byteArrays, { type: contentType });
}

function base64ToUint8Array(base64String: string): Uint8Array {
  const cleanBase64 = base64String.replace(/\s/g, '');
  const raw = atob(cleanBase64);
  const rawLength = raw.length;
  const array = new Uint8Array(new ArrayBuffer(rawLength));
  for (let i = 0; i < rawLength; i++) {
    array[i] = raw.charCodeAt(i);
  }
  return array;
}

function getMimeType(extension: string): string {
  switch (extension.toLowerCase()) {
    case 'jpg':
    case 'jpeg': return 'image/jpeg';
    case 'png': return 'image/png';
    case 'gif': return 'image/gif';
    case 'webp': return 'image/webp';
    case 'bmp': return 'image/bmp';
    case 'pdf': return 'application/pdf';
    case 'mp4': return 'video/mp4';
    case 'doc': return 'application/msword';
    case 'docx': return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    case 'xls': return 'application/vnd.ms-excel';
    case 'xlsx': return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    case 'txt': return 'text/plain';
    default: return 'application/octet-stream';
  }
}
