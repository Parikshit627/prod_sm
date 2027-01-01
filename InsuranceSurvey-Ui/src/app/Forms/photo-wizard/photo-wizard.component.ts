import { Component, ElementRef, OnInit, ViewChild, Input ,ChangeDetectorRef } from '@angular/core';
import { Location } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FormBuilder } from '@angular/forms';
import { CommonService } from 'src/app/service/common.service';
import { Router } from '@angular/router';
import { API_PATH } from 'src/environment/api-constant';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { APP_CONSTANTS } from 'src/app/Constants/app-constant';

@Component({
  selector: 'app-photo-wizard',
  templateUrl: './photo-wizard.component.html',
  styleUrls: ['./photo-wizard.component.scss']
})
export class PhotoWizardComponent implements OnInit {

  galleryImages: string[] = [];
  galleryDocs: { documentId: number, preview: string }[] = [];
  pages: { slots: number; photoSlots: (string | null)[] }[] = [
    { slots: 8, photoSlots: Array(8).fill(null) } // Default first page with 8 slots
  ];

  usedDraggedImages: { documentId: number; page: number; slot: number }[] = [];
  mediaFiles: { file: File; preview: string }[] = [];
  documentFiles: any[] = [];
  lightboxMedia: { file: File; preview: string } | null = null;
  imageDataURLs: string[] = [];
  sanitizedUrl: SafeResourceUrl | null = null;
  previewDocument: any = null;
  companyGenId: any;
  companyData: any;
  insurenceGenId: any;
  vechileNo: any;
  mobileViewDetails: any;
  blobFileList: { name: string; type: string; blob: Blob }[] = [];
  apiConstant = API_PATH;
  appConstant = APP_CONSTANTS;
  services: string[] = [];
  highlighted: string = '';
  @ViewChild('pdfTable', { static: false }) pdfTable!: ElementRef;
  userName: any;
  surveyType: any;
  referenceNo: any;
  showBottomPhotoViewer = false;
  showAiPhotoAnalysis = false;
  showWindshieldCrackDetection = false;
  currentPage = 0;
  selectedSlots = 8; // default

  aiPhotosForAnalysis: any[] = [];

  //kishore ai start
  @Input() vehicleMake = '';
  @Input() vehicleModel = '';
  @Input() vehicleSegment = '';

  constructor(
    private fb: FormBuilder,
    private service: CommonService,
    private sanitizer: DomSanitizer,
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private location: Location
  ) { }

  ngOnInit(): void {
    this.companyGenId = localStorage.getItem('companyGenId');
    this.insurenceGenId = localStorage.getItem('insurenceGenId');
    this.vechileNo = localStorage.getItem('asset');
    this.userName = localStorage.getItem('username');
    this.referenceNo = localStorage.getItem('referenceNo');
    this.surveyType = localStorage.getItem('surveyType')?.toUpperCase();
    this.services = localStorage.getItem('service')?.split(',') || [];

    //kishore start
    const navigationState = history.state;
    console.log('STEP 2 - PHOTO WIZARD STATE:', navigationState);
    const vehicleDetails = navigationState?.vehicleDetails;
    this.vehicleMake = vehicleDetails?.vehicleMake || '';
    this.vehicleModel = vehicleDetails?.vehicleModel || '';
    this.vehicleSegment = vehicleDetails?.vehicleSegment || '';
    console.log('STEP 3 - PHOTO WIZARD VALUES:', {
      make: this.vehicleMake,
      model: this.vehicleModel,
      segment: this.vehicleSegment
    });
   //kishore end
    

    this.fetchMediaFiles();
    this.fetchLiveVerificationPhotos();

    const request = this.userName + '&companyRegGenId=' + this.companyGenId;

    this.service.getService(API_PATH.Get_Registration_Details, request).subscribe(
      (res: any) => {
        if (res.httpStatus === 'OK') {
          this.companyData = res.data.companyRegistered;
          console.log('Company Data:', this.companyData);
        } else {
          console.warn('Failed to fetch company data');
        }
      },
      (error) => {
        console.error('Error fetching company data:', error);
      }
    );
    this.checkDocumentAvailability();
  }

  getDocumentIdByPreview(preview: string): number | null {
    const doc = this.galleryDocs.find(d => d.preview === preview);
    return doc ? doc.documentId : null;
  }

  isImageUsed(preview: string): boolean {
    const docId = this.getDocumentIdByPreview(preview);
    return docId !== null && this.usedDraggedImages.some(item => item.documentId === docId);
  }

  get photoSlotsIds(): string[] {
    return this.pages.flatMap((page, p) =>
      Array.from({ length: page.slots }, (_, i) => `slot-${p}-${i}`)
    );
  }

  fetchMediaFiles(): void {
    const request = `vehicleNumber=${encodeURIComponent(this.vechileNo)}&insurenceGenId=${encodeURIComponent(this.insurenceGenId)}&companyGenId=${encodeURIComponent(this.companyGenId)}&requestFor=images`;

    this.blobFileList = [];
    this.imageDataURLs = [];
    this.galleryImages = [];
    this.galleryDocs = [];
    this.usedDraggedImages = [];
    this.pages = [{ slots: 8, photoSlots: Array(8).fill(null) }]; // Reset pages

    console.log('Fetching media files with request:', request);

    this.service.getService(this.apiConstant.Mobile_Apk_Image_View, request).subscribe(
      (res: any) => {
        console.log('Mobile_Apk_Image_View response:', res);
        if (!res || !Array.isArray(res.data)) {
          console.warn('Invalid response from Mobile_Apk_Image_View API:', res);
          return;
        }

        this.mobileViewDetails = res.data;
        if (this.mobileViewDetails.length === 0) {
          console.warn('No documents found for the given vehicle and insurance details.');
          return;
        }

        // ✅ Pre-populate usedDraggedImages and pages for saveStatus: true
        const savedDocs = this.mobileViewDetails.filter((doc: any) => doc.saveStatus === true);
        savedDocs.forEach((doc: any) => {
          if (doc.page && doc.slot && doc.documentId) {
            const pageIndex = doc.page - 1; // Convert to 0-based indexing
            const slotIndex = doc.slot - 1; // Convert to 0-based indexing

            // Ensure page exists
            while (this.pages.length <= pageIndex) {
              this.pages.push({ slots: this.selectedSlots, photoSlots: Array(this.selectedSlots).fill(null) });
            }

            // Ensure page has enough slots
            if (this.pages[pageIndex].slots <= slotIndex) {
              this.pages[pageIndex].slots = slotIndex + 1;
              while (this.pages[pageIndex].photoSlots.length <= slotIndex) {
                this.pages[pageIndex].photoSlots.push(null);
              }
            }

            this.usedDraggedImages.push({
              documentId: doc.documentId,
              page: doc.page,
              slot: doc.slot
            });
          }
        });

        console.log('Pre-populated usedDraggedImages from saveStatus:', this.usedDraggedImages);
        console.log('Pre-populated pages:', this.pages);

        // this.mobileViewDetails.forEach((doc: any, index: number) => {
        //   if (!doc.docUuid || (doc.documentId === undefined || doc.documentId === null)) {
        //     console.warn(`Document at index ${index} missing docUuid or documentId.`, doc);
        //     return;
        //   }

        //   const request2 = { uuid: doc.docUuid };
        //   console.log(`Fetching base64 for docUuid: ${doc.docUuid}`);

        //   this.service.postService(this.apiConstant.alfresco_dms_get, request2).subscribe(
        //     (response: any) => {
        //       if (!response?.base64Data) {
        //         console.warn(`No base64Data received for docUuid ${doc.docUuid}`);
        //         return;
        //       }

        //       try {
        //         const base64String = response.base64Data;
        //         const mimeType = getMimeType(doc.docType || 'png');
        //         const blob = base64ToBlob(base64String, mimeType);

        //         const reader = new FileReader();
        //         reader.onload = () => {
        //           const finalURL = reader.result as string;
        //           if (finalURL && finalURL.startsWith('data:image/')) {
        //             this.galleryDocs.push({
        //               documentId: doc.documentId,
        //               preview: finalURL
        //             });
        //             this.galleryImages.push(finalURL);

        //             // ✅ Assign to page and slot if saveStatus is true
        //             if (doc.saveStatus && doc.page && doc.slot) {
        //               const pageIndex = doc.page - 1;
        //               const slotIndex = doc.slot - 1;
        //               if (this.pages[pageIndex] && this.pages[pageIndex].photoSlots[slotIndex] === null) {
        //                 this.pages[pageIndex].photoSlots[slotIndex] = finalURL;
        //                 console.log(`Assigned documentId ${doc.documentId} to page ${doc.page}, slot ${doc.slot}`);
        //               } else {
        //                 console.warn(`Slot already occupied or invalid for documentId ${doc.documentId} at page ${doc.page}, slot ${doc.slot}`);
        //               }
        //             }

        //             console.log(`Added image to gallery (documentId: ${doc.documentId}):`, finalURL.substring(0, 50));
        //             this.cdr.detectChanges();
        //           } else {
        //             console.warn(`Invalid or non-image data for docUuid ${doc.docUuid}`);
        //           }
        //         };
        //         reader.onerror = (err) => {
        //           console.error(`Error reading blob for docUuid ${doc.docUuid}`, err);
        //         };
        //         reader.readAsDataURL(blob);
        //       } catch (err) {
        //         console.error('Error processing base64 -> blob -> dataUrl', err);
        //       }
        //     },
        //     (error) => {
        //       console.error(`Error fetching base64 for docUuid ${doc.docUuid}:`, error);
        //     }
        //   );
        // });
        this.mobileViewDetails.forEach((doc: any, index: number) => {
          if (!doc.docUuid || (doc.documentId === undefined || doc.documentId === null)) {
            console.warn(`Document at index ${index} missing docUuid or documentId.`, doc);
            return;
          }

          const request2 = { uuid: doc.docUuid };

          let docUuid: string = doc.docUuid;
          if (!docUuid.includes('.')) {
            docUuid = doc.docName;
          }

          const request = `${docUuid}&referenceNo=${this.referenceNo}&uploadType=images`;

          console.log(`Fetching base64 for docUuid: ${doc.docUuid}`);

          this.service.getService(this.apiConstant.Get_File_System_Data_By_RefNo, request).subscribe(
            (response: any) => {


              if (!response?.data.base64Data) {
                console.warn(`No base64Data received for docUuid ${doc.docUuid}`);
                return;
              }

              console.log('Get_File_System_Data_By_RefNo response:', response);

              try {
                const base64String = response.data.base64Data;
                const mimeType = getMimeType(doc.docType || 'png');
                const blob = base64ToBlob(base64String, mimeType);

                const reader = new FileReader();
                reader.onload = () => {
                  const finalURL = reader.result as string;
                  if (finalURL && finalURL.startsWith('data:image/')) {
                    this.galleryDocs.push({
                      documentId: doc.documentId,
                      preview: finalURL
                    });
                    this.galleryImages.push(finalURL);

                    // ✅ Assign to page and slot if saveStatus is true
                    if (doc.saveStatus && doc.page && doc.slot) {
                      const pageIndex = doc.page - 1;
                      const slotIndex = doc.slot - 1;
                      if (this.pages[pageIndex] && this.pages[pageIndex].photoSlots[slotIndex] === null) {
                        this.pages[pageIndex].photoSlots[slotIndex] = finalURL;
                        console.log(`Assigned documentId ${doc.documentId} to page ${doc.page}, slot ${doc.slot}`);
                      } else {
                        console.warn(`Slot already occupied or invalid for documentId ${doc.documentId} at page ${doc.page}, slot ${doc.slot}`);
                      }
                    }

                    console.log(`Added image to gallery (documentId: ${doc.documentId}):`, finalURL.substring(0, 50));
                    this.cdr.detectChanges();
                  } else {
                    console.warn(`Invalid or non-image data for docUuid ${doc.docUuid}`);
                  }
                };
                reader.onerror = (err) => {
                  console.error(`Error reading blob for docUuid ${doc.docUuid}`, err);
                };
                reader.readAsDataURL(blob);
              } catch (err) {
                console.error('Error processing base64 -> blob -> dataUrl', err);
              }
            },
            (error) => {
              console.error(`Error fetching base64 for docUuid ${doc.docUuid}:`, error);
            }
          );
        });

      },
      (error) => {
        console.error('Error fetching mobile view details:', error);
      }
    );
  }

  async fetchLiveVerificationPhotos(): Promise<void> {
  console.log('PHOTO WIZARD: Live Verification API called');

  try {
    const params = {
      cattleIntimationGenId: String(this.insurenceGenId),
      companyGenId: String(this.companyGenId),
      claimType: 'MOTOR'
    };

    console.log('Live Verification params:', params);

    const response: any = await this.http.get(
      this.apiConstant.Live_Verification_Sessions,
      { params }
    ).toPromise();

    console.log('Live Verification response:', response);

    const sessions = response?.data?.sessions || [];

    const photos = sessions.flatMap((session: any) =>
      (session.media || [])
        .filter((media: any) => media.mediaType === 'PHOTO')
        .map((media: any) => ({
          ...media,
          referenceNo: media.referenceNo || session.referenceNo
        }))
    );

    for (const media of photos) {
      const fileResponse: any = await this.http.get(
        this.apiConstant.getFileByReferenceNoAndUid,
        {
          params: {
            uuid: media.fileUuid,
            referenceNo: media.referenceNo,
            uploadType: media.uploadType || 'images'
          }
        }
      ).toPromise();

      let base64 = fileResponse?.data?.base64Data;

      if (!base64) {
        console.warn('Photo data missing:', media.fileUuid);
        continue;
      }

      if (!base64.startsWith('data:')) {
        const extension = String(
          fileResponse?.data?.docType || media.extension || 'jpg'
        ).replace('.', '').toLowerCase();

        const mimeType = getMimeType(extension);
        base64 = `data:${mimeType};base64,${base64.replace(/\s/g, '')}`;
      }

      const documentId = -(Number(media.mediaId) || this.galleryDocs.length + 1);

      if (this.galleryImages.includes(base64)) {
        continue;
      }

      this.galleryDocs.push({
        documentId,
        preview: base64
      });

      this.galleryImages.push(base64);
    }

    this.cdr.detectChanges();

    console.log('Live Verification photos added:', photos.length);

  } catch (error) {
    console.error('Live Verification Photo Wizard error:', error);
  }
} 

  addPage(): void {
    this.pages.push({
      slots: this.selectedSlots,
      photoSlots: Array(this.selectedSlots).fill(null)
    });
    this.currentPage = this.pages.length - 1;
  }

  nextPage(): void {
    if (this.currentPage < this.pages.length - 1) {
      this.currentPage++;
    }
  }

  prevPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
    }
  }

  updateSlots(pageIndex: number, value: number): void {
    const page = this.pages[pageIndex];
    page.slots = value;

    if (page.photoSlots.length > value) {
      // Remove images from slots that are no longer valid
      const removedImages = page.photoSlots.slice(value);
      removedImages.forEach((preview, index) => {
        if (preview) {
          const docId = this.getDocumentIdByPreview(preview);
          if (docId) {
            this.usedDraggedImages = this.usedDraggedImages.filter(item => item.documentId !== docId);
            console.log(`Removed documentId ${docId} from usedDraggedImages due to slot reduction`);
          }
        }
      });
      page.photoSlots = page.photoSlots.slice(0, value);
    } else {
      while (page.photoSlots.length < value) {
        page.photoSlots.push(null);
      }
    }
    this.cdr.detectChanges();
  }

  updateAllSlots(value: number) {
    this.pages.forEach((page, index) => {
      this.updateSlots(index, value);
    });
  }

  onDrop(event: CdkDragDrop<any>): void {
    console.log('Drop event:', event);

    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const draggedImage: string = event.previousContainer.data[event.previousIndex];

      if (event.container.id === 'gallery') {
        const docId = this.getDocumentIdByPreview(draggedImage);
        if (docId !== null) {
          this.usedDraggedImages = this.usedDraggedImages.filter(item => item.documentId !== docId);
          console.log(`Removed documentId ${docId} from usedDraggedImages`);
        }

        transferArrayItem(
          event.previousContainer.data,
          event.container.data,
          event.previousIndex,
          event.currentIndex
        );
      } else {
        const [pageIndex, slotIndex] = event.container.id.split('-').slice(1).map(Number);
        const docId = this.getDocumentIdByPreview(draggedImage);
        if (docId !== null && !this.usedDraggedImages.some(item => item.documentId === docId)) {
          this.pages[pageIndex].photoSlots[slotIndex] = draggedImage;
          this.usedDraggedImages.push({
            documentId: docId,
            page: pageIndex + 1, // 1-based indexing
            slot: slotIndex + 1  // 1-based indexing
          });
          console.log(`Dropped image into page ${pageIndex}, slot ${slotIndex} (documentId: ${docId})`);
        } else if (docId === null) {
          console.warn(`Could not find documentId for image:`, draggedImage.substring(0, 50));
        } else {
          console.warn(`Image already used (documentId: ${docId})`);
        }
      }
      this.cdr.detectChanges();
    }
    console.log('usedDraggedImages after addition:', this.usedDraggedImages);
  }

  removeImage(pageIndex: number, slotIndex: number): void {
    const preview = this.pages[pageIndex].photoSlots[slotIndex];
    if (!preview) return;

    this.pages[pageIndex].photoSlots[slotIndex] = null;
    const docId = this.getDocumentIdByPreview(preview);
    if (docId !== null) {
      this.usedDraggedImages = this.usedDraggedImages.filter(item => item.documentId !== docId);
      console.log(`Removed documentId ${docId} from usedDraggedImages`);
    }
    this.cdr.detectChanges();
  }

  onMediaSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files) return;

    Array.from(input.files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        this.mediaFiles.push({ file, preview: reader.result as string });
        console.log('Added media file:', file.name);
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    });

    input.value = '';
  }

  openLightbox(media: { file: File; preview: string }) {
    this.lightboxMedia = media;
    console.log('Opened lightbox for media:', media.file.name);
  }

  private mmToPx(mm: number): number {
    return (mm * 96) / 25.4; // 96dpi
  }

  private async generatePDF(quality: 'standard' | 'high'): Promise<jsPDF> {

    // let pdf = new jsPDF('p', 'mm', 'a4');
    let pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true // Enables internal compression
    });

    let pageWidth = pdf.internal.pageSize.getWidth();
    let pageHeight = pdf.internal.pageSize.getHeight();

    const companyName = this.companyData?.fullName || 'Company Name';
    const surveyType = (localStorage.getItem('surveyType') || 'FINAL').toUpperCase();
    const vehicleNo = this.vechileNo || '-';

    const headerHeight = 20;
    const headerWidth = 20;
    const borderWidth = 3;
    const borderRadius = 11;
    const margin = 1;

    for (let pageIndex = 0; pageIndex < this.pages.length; pageIndex++) {
      const page = this.pages[pageIndex];
      const images: string[] = page.photoSlots.filter((img): img is string => !!img);
      const numImages = images.length;
      const orientation = 'p';

      if (pageIndex > 0) {
        pdf.addPage('a4', orientation);
        pageWidth = pdf.internal.pageSize.getWidth();
        pageHeight = pdf.internal.pageSize.getHeight();
      }
      // else if (numImages === 4) {
      //   pdf = new jsPDF('l', 'mm', 'a4');
      //   pageWidth = pdf.internal.pageSize.getWidth();
      //   pageHeight = pdf.internal.pageSize.getHeight();
      // }

      if (numImages === 0) continue;

      pdf.setTextColor(0, 0, 0);
      if (orientation === 'p') {
        pdf.setFillColor(255, 247, 230);
        pdf.rect(0, 0, pageWidth, headerHeight, 'F');

        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');

        const companyLines = pdf.splitTextToSize(companyName, pageWidth * 0.4);
        pdf.text(companyLines[0], 10, 12);

        if (companyLines.length > 1) {
          pdf.text(companyLines.slice(1), 10, 17);
        }

        pdf.setFontSize(14);
        const centerX = pageWidth / 2 + 10;

        pdf.text(`${surveyType} SURVEY`, centerX, 12, { align: 'center' });

        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Vehicle no : ${vehicleNo}`, pageWidth - 10, 12, { align: 'right' });
      }
      else {
        const padding = 50;
        const availableHeight = pageHeight - 2 * padding;
        const sectionHeight = availableHeight / 3;

        pdf.setFillColor(255, 247, 230);
        pdf.rect(0, 0, headerWidth, pageHeight, 'F');

        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Vehicle No: ${vehicleNo}`, headerWidth - 5, padding + sectionHeight * 0.5, { angle: 90 });

        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${surveyType} SURVEY`, headerWidth - 5, padding + sectionHeight * 2, { angle: 90 });

        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text(companyName, headerWidth - 5, padding + sectionHeight * 4, { angle: 90 });
      }

      if (numImages === 2) {
        const imageHeight = (orientation === 'p' ? (pageHeight - headerHeight) : pageHeight) / 2;
        let yPos = orientation === 'p' ? headerHeight : 0;

        for (const img of images) {
          const imgW = pageWidth - 2 * margin;
          const imgH = imageHeight - 2 * margin;

          const processedImg = await this.createRoundedImageWithBorder(
            img,
            this.mmToPx(imgW),
            this.mmToPx(imgH),
            'black',
            borderWidth,
            borderRadius
          );
          if (quality === 'standard') {
            const compressedImage = await this.compressImage(processedImg, 1600, 1200, 0.9);

            //const compressedImage = await this.compressImage(processedImg, 800, 600, 0.4);
            pdf.addImage(compressedImage, 'JPEG', margin, yPos + margin, imgW, imgH);
          } else {
            pdf.addImage(processedImg, 'PNG', margin, yPos + margin, imgW, imgH);
          }
          yPos += imageHeight;
        }
      } else {
        const cols = 2;
        const rows = Math.ceil(numImages / cols);
        const gridWidth = orientation === 'p'
          ? pageWidth / cols
          : (pageWidth - headerWidth) / cols;
        const gridHeight = orientation === 'p'
          ? (pageHeight - headerHeight) / rows
          : pageHeight / rows;

        for (let i = 0; i < images.length; i++) {
          const img = images[i];
          const row = Math.floor(i / cols);
          const col = i % cols;

          const x = orientation === 'p'
            ? col * gridWidth
            : headerWidth + col * gridWidth;
          const y = orientation === 'p'
            ? headerHeight + row * gridHeight
            : row * gridHeight;

          const imgW = gridWidth - 2 * margin;
          const imgH = gridHeight - 2 * margin;

          const processedImg = await this.createRoundedImageWithBorder(
            img,
            this.mmToPx(imgW),
            this.mmToPx(imgH),
            'black',
            borderWidth,
            borderRadius
          );
          if (quality === 'standard') {

            //const compressedImage = await this.compressImage(processedImg, 800, 600, 0.4);
            const compressedImage = await this.compressImage(processedImg, 1600, 1200, 0.9);

            pdf.addImage(compressedImage, 'JPEG', x + margin, y + margin, imgW, imgH);
          } else {
            pdf.addImage(processedImg, 'PNG', x + margin, y + margin, imgW, imgH);
          }
        }
      }
    }

    return pdf;
  }

  isDownloadAvailable = false;
  documentStatusMessage = '';
  checkDocumentAvailability() {
    const expectedDocName = `Photo_Wizard_${this.insurenceGenId}_${this.companyGenId}.pdf`;
    const request = `vehicleNumber=${encodeURIComponent(this.vechileNo)}&insurenceGenId=${encodeURIComponent(this.insurenceGenId)}&companyGenId=${encodeURIComponent(this.companyGenId)}&requestFor=documents`;

    this.service.getService(this.apiConstant.Mobile_Apk_Image_View, request).subscribe(
      (res: any) => {
        if (!res || !Array.isArray(res.data) || res.data.length === 0) {
          this.isDownloadAvailable = false;
          this.documentStatusMessage = 'No documents found. Please upload a photo to generate the document.';
          return;
        }

        const hasDocs = res.data.some((doc: any) =>
          doc.docName === expectedDocName || (doc.docName?.toLowerCase().includes('photo_wizard'))
        );

        if (hasDocs) {
          this.isDownloadAvailable = true;
          this.documentStatusMessage = '';
        } else {
          this.isDownloadAvailable = false;
          this.documentStatusMessage = 'No Photo Wizard document found. Please upload a photo to generate the document.';
        }
      },
      (error) => {
        this.isDownloadAvailable = false;
        this.documentStatusMessage = 'Error checking documents. Please try again later.';
        console.error('Document check error:', error);
      }
    );
  }

  downloadLatestPhotoWizardDocument(): void {
    const expectedDocName = `Photo_Wizard_${this.insurenceGenId}_${this.companyGenId}.pdf`;
    const request = `vehicleNumber=${encodeURIComponent(this.vechileNo)}&insurenceGenId=${encodeURIComponent(this.insurenceGenId)}&companyGenId=${encodeURIComponent(this.companyGenId)}&requestFor=documents`;

    console.log('Fetching documents to download Photo Wizard:', request);

    this.service.getService(this.apiConstant.Mobile_Apk_Image_View, request).subscribe(
      (res: any) => {
        if (!res || !Array.isArray(res.data)) {
          console.warn('Invalid or empty response while fetching documents:', res);
          alert(
            'No Photo Wizard document has been generated yet for this vehicle.\n\nPlease upload or drag & drop the required inspection photo first. Once uploaded, you can download the Photo Wizard PDF.'
          );
          return;
        }

        const allDocs = res.data;
        console.log('Available document names:', allDocs.map((doc: any) => doc.docName));

        let matchingDocs = allDocs.filter((doc: any) => doc.docName === expectedDocName);

        if (matchingDocs.length === 0) {
          console.warn(`No exact match found for: ${expectedDocName}. Trying partial match...`);
          matchingDocs = allDocs.filter((doc: any) =>
            doc.docName?.toLowerCase().includes('photo_wizard')
          );
        }

        if (matchingDocs.length === 0) {
          console.warn('No matching Photo Wizard documents found after fallback.');
          return;
        }

        const latestDoc = matchingDocs.sort((a: any, b: any) =>
          new Date(b.docUploadTime).getTime() - new Date(a.docUploadTime).getTime()
        )[0];

        if (!latestDoc?.docUuid) {
          console.warn('Latest matching document does not have a valid docUuid:', latestDoc);
          return;
        }

        const request2 = { uuid: latestDoc.docUuid };
        console.log(`Fetching base64 for docUuid: ${latestDoc.docUuid}`);

        // this.service.postService(this.apiConstant.alfresco_dms_get, request2).subscribe(
        //   (response: any) => {
        //     if (!response?.base64Data) {
        //       console.warn(`No base64Data received for docUuid ${latestDoc.docUuid}`);
        //       return;
        //     }

        //     const mimeType = 'application/pdf';
        //     const filename = latestDoc.docName;

        //     this.downloadBase64File(response.base64Data, mimeType, filename);
        //   },
        //   (error) => {
        //     console.error(`Error fetching base64 for document (docUuid: ${latestDoc.docUuid}):`, error);
        //   }
        // );
      },
      (error) => {
        console.error('Error fetching document list:', error);
      }
    );
  }

  redirectMotoSurvey() {
    const base = this.apiConstant.AI_Wizard_link;

    const params = {
      companyGenId: this.companyGenId,
      insurenceGenId: this.insurenceGenId,
      referenceNo: this.referenceNo,
      vechileNo: this.vechileNo
    };

    const queryString = new URLSearchParams(params).toString();

    // redirect same tab
    window.location.href = `${base}?${queryString}`;

    //  new tab
    // window.open(`${base}?${queryString}`, '_blank');
  }


  private compressImage(base64: string, maxWidth = 800, maxHeight = 600, quality = 0.4): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        const aspectRatio = width / height;

        if (width > maxWidth) {
          width = maxWidth;
          height = width / aspectRatio;
        }
        if (height > maxHeight) {
          height = maxHeight;
          width = height * aspectRatio;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        // Compress to JPEG with lower quality
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedBase64);
      };
      img.src = base64;
    });
  }

  downloadBase64File(base64Data: string, mimeType: string, filename: string): void {
    const blob = base64ToBlob(base64Data, mimeType);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  async viewReportPDF() {
    const pdf = await this.generatePDF('high');
    const pdfBlob = pdf.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);
    window.open(pdfUrl, '_blank');
  }

async downloadAsPDF(quality: 'standard' | 'high') {
  const pdf = await this.generatePDF(quality);

  // Download PDF locally
  pdf.save(`Photo_Wizard_${this.insurenceGenId}_${this.companyGenId}.pdf`);

  // Same API upload flow
  const pdfBlob = pdf.output('blob');
  this.uploadPhotoWizardPDF(pdfBlob);
}
private uploadPhotoWizardPDF(pdfBlob: Blob): void {

  const formDataForReq = new FormData();
  formDataForReq.append('file', pdfBlob, 'Photo_Wizard_Report.pdf');
  formDataForReq.append('referenceNo', this.referenceNo);
  formDataForReq.append('uploadType', 'document');

  // API 1: Save PDF in DMS
  this.service.postService(
    this.apiConstant.Save_File_Syste_Data_RefNo,
    formDataForReq
  ).subscribe({
    next: (res: any) => {

      if (!res.uuid) {
        console.error('No docUUID from DMS response!');
        return;
      }

      const payload = {
        vehicleNumber: this.vechileNo || null,
        companyGenId: this.companyGenId || null,
        referenceNo: this.referenceNo || null,
        insurenceGenId: this.insurenceGenId || null,
        action: 'submit',
        documents: [
          {
            docUuid: res.uuid,
            docName: res.uuid,
            docType: 'application/pdf',
            docUploadTime: new Date().toISOString()
          }
        ]
      };

      // API 2: Final document submission
      this.service.postService(
        this.apiConstant.Upload_Media_File,
        payload
      ).subscribe({
        next: (finalRes: any) => {
          console.log('Final Submission Response:', finalRes);
        },
        error: (err) => {
          console.error('Error in Final Submission:', err);
        }
      });
    },
    error: (err) => {
      console.error('Error uploading PDF to DMS:', err);
    }
  });

  // API 3: Save photo slot status
  const statusPayload = {
    documents: this.usedDraggedImages.map(item => ({
      documentId: item.documentId,
      page: item.page,
      slot: item.slot
    })),
    companyGenId: this.companyGenId,
    insurenceGenId: this.insurenceGenId
  };

  this.service.postService(
    this.apiConstant.Saved_Status_PhotoWizard,
    statusPayload
  ).subscribe({
    next: (statusRes: any) => {
      console.log('StatusPhotoWizard Response:', statusRes);
    },
    error: (err) => {
      console.error('Error in StatusPhotoWizard API:', err);
    }
  });
}
async savePhotoWizard(): Promise<void> {
  try {
    const pdf = await this.generatePDF('high');
    const pdfBlob = pdf.output('blob');

    this.uploadPhotoWizardPDF(pdfBlob);

    console.log('Photo Wizard Save process started.');
  } catch (error) {
    console.error('Error saving Photo Wizard:', error);
  }
}

  private async createRoundedImageWithBorder(
    base64: string,
    width: number,
    height: number,
    borderColor = 'black',
    borderWidth = 4,
    borderRadius = 12
  ): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(base64);

        const drawRoundedRectPath = () => {
          ctx.beginPath();
          ctx.moveTo(borderRadius, 0);
          ctx.lineTo(width - borderRadius, 0);
          ctx.quadraticCurveTo(width, 0, width, borderRadius);
          ctx.lineTo(width, height - borderRadius);
          ctx.quadraticCurveTo(width, height, width - borderRadius, height);
          ctx.lineTo(borderRadius, height);
          ctx.quadraticCurveTo(0, height, 0, height - borderRadius);
          ctx.lineTo(0, borderRadius);
          ctx.quadraticCurveTo(0, 0, borderRadius, 0);
          ctx.closePath();
        };

        drawRoundedRectPath();
        ctx.save();
        ctx.clip();
        ctx.drawImage(img, 0, 0, width, height);
        ctx.restore();

        drawRoundedRectPath();
        ctx.lineWidth = borderWidth;
        ctx.strokeStyle = borderColor;
        ctx.stroke();

        resolve(canvas.toDataURL('image/png'));
      };
    });
  }

  private base64ToBlob(base64: string, contentType: string): Blob {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: contentType });
  }

  fileData: any;

  closeLightbox() {
    this.lightboxMedia = null;
    console.log('Closed lightbox');
  }

  isImage(media: any): boolean {
    return media.file.type.startsWith('image/');
  }

  isVideo(media: any): boolean {
    return media.file.type.startsWith('video/');
  }

  removeMedia(index: number): void {
    this.mediaFiles.splice(index, 1);
    console.log('Removed media file at index:', index);
    this.cdr.detectChanges();
  }

  onDocumentSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files) {
      Array.from(input.files).forEach(file => {
        const reader = new FileReader();
        const customFile: any = {
          name: file.name,
          type: file.type,
          file: file,
          preview: ''
        };

        if (file.type.startsWith('image/') || file.type === 'application/pdf') {
          reader.onload = () => {
            customFile.preview = reader.result;
            this.documentFiles.push(customFile);
            console.log('Added document file:', file.name);
            this.cdr.detectChanges();
          };
          reader.readAsDataURL(file);
        } else {
          this.documentFiles.push(customFile);
          console.log('Added non-previewable document file:', file.name);
        }
      });
    }
  }

  //kishore start ai start
  openAiPhotoAnalysis(): void {
  const currentReference = this.referenceNo?.trim();

  if (!currentReference) {
    console.error('Reference number is missing.');
    return;
  }

  this.aiPhotosForAnalysis = this.galleryDocs
    .map(galleryDoc => {
      const doc = this.mobileViewDetails?.find(
        (item: any) => item.documentId === galleryDoc.documentId
      );

      if (!doc?.docUuid) {
        return null;
      }

      // Do not include metadata explicitly belonging to another reference.
      if (
        doc.referenceNo &&
        doc.referenceNo.trim() !== currentReference
      ) {
        return null;
      }

      return {
        documentId: doc.documentId,
        docUuid: doc.docUuid,
        docName: doc.docName,
        docType: doc.docType,
        referenceNo: currentReference,
        vehicleNumber: this.vechileNo,
        imageUrl: galleryDoc.preview,
        imageLoading: false,
        imageError: false
      };
    })
    .filter((photo): photo is NonNullable<typeof photo> => photo !== null);

  this.showAiPhotoAnalysis = true;
}

  closeAiPhotoAnalysis(): void {
    this.showAiPhotoAnalysis = false;
  }
  //kishore end ai end
  //kishore start ai windshield
  openWindshieldDetection(): void {
  this.showWindshieldCrackDetection = true;
  }

  closeWindshieldDetection(): void {
    this.showWindshieldCrackDetection = false;
  }
  //kishore end ai windshield
  viewDocument(index: number): void {
    const doc = this.documentFiles[index];
    const file = doc.file;
    const fileType = file.type.split('/')[0];

    if (fileType === 'application' && file.type === 'application/pdf') {
      const objectURL = URL.createObjectURL(file);
      this.sanitizedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(objectURL);
      this.previewDocument = { type: 'pdf', url: this.sanitizedUrl };
      console.log('Viewing PDF document:', file.name);
    } else if (fileType === 'image') {
      const objectURL = URL.createObjectURL(file);
      this.sanitizedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(objectURL);
      this.previewDocument = { type: 'image', url: this.sanitizedUrl };
      console.log('Viewing image document:', file.name);
    } else {
      this.previewDocument = { type: 'text', textContent: 'Unsupported document type' };
      console.log('Unsupported document type:', file.name);
    }
  }

  toggleBottomPhotoViewer(): void {
    this.showBottomPhotoViewer = !this.showBottomPhotoViewer;
  }

  removeDocument(index: number): void {
    this.documentFiles.splice(index, 1);
    console.log('Removed document at index:', index);
    this.cdr.detectChanges();
  }

  closePreview(): void {
    this.previewDocument = null;
    this.sanitizedUrl = null;
    console.log('Closed document preview');
  }
  goBack() {
    this.location.back();
  }

}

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

function getMimeType(extension: string): string {
  switch (extension.toLowerCase()) {
    case 'jpg':
    case 'jpeg': return 'image/jpeg';
    case 'png': return 'image/png';
    case 'pdf': return 'application/pdf';
    case 'mp4': return 'video/mp4';
    default: return 'application/octet-stream';
  }
}
