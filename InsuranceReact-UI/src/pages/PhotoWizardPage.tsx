import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, 
  Film, 
  PlusCircle, 
  Eye, 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  Trash2,
  CheckCircle2,
  Sparkles,
  Loader2
} from 'lucide-react';
import jsPDF from 'jspdf';
import { useAppSelector } from '../store/hooks';
import { fileSystemService } from '../services/file-system-service';
import { userSettingsService } from '../services/user-settings-service';

interface PhotoPage {
  slots: number;
  photoSlots: (PhotoSlot | null)[];
}

interface PhotoSlot {
  preview: string;
  documentId: number;
}

interface UsedImage {
  documentId: number;
  page: number;
  slot: number;
}

interface GalleryImage {
  documentId: number;
  preview: string;
}

interface CompanyData {
  fullName?: string;
  [key: string]: any;
}

export function PhotoWizardPage() {
  console.log('[PhotoWizardPage] Component rendered');

  const navigate = useNavigate();
  const { refNo } = useParams<{ refNo: string }>();
  const userLoginInfo = useAppSelector((state) => state.user.userLoginInfo);
  const selectedCaseData = useAppSelector((state) => state.cases.selectedCaseData);

  console.log('[PhotoWizardPage] refNo from URL:', refNo);
  console.log('[PhotoWizardPage] userLoginInfo:', userLoginInfo);
  console.log('[PhotoWizardPage] selectedCaseData:', selectedCaseData);

  // State
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [pages, setPages] = useState<PhotoPage[]>([{ slots: 8, photoSlots: Array(8).fill(null) }]);
  const [usedDraggedImages, setUsedDraggedImages] = useState<UsedImage[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedSlots, setSelectedSlots] = useState(8);
  const [companyData, setCompanyData] = useState<CompanyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [draggedItem, setDraggedItem] = useState<GalleryImage | null>(null);
  const [highlightedSlot, setHighlightedSlot] = useState<string>('');

  // Extract values from Redux
  const companyGenId = selectedCaseData?.companyGenId || userLoginInfo?.companyGenId || '';
  const insurenceGenId = selectedCaseData?.insuranceClaimId?.toString() || '';
  const vehicleNo = selectedCaseData?.asset || '';
  const userName = userLoginInfo?.userName || '';
  const surveyType = selectedCaseData?.surveyType?.toUpperCase() || 'FINAL';
  const referenceNo = refNo || '';
  
  // Convert reference number from URL format (SM0012-ATLS-2025-26-42) to actual format (SM0012/ATLS/2025-26/42)
  const actualReferenceNo = (() => {
    const parts = referenceNo.split('-');
    if (parts.length === 5) {
      return `${parts[0]}/${parts[1]}/${parts[2]}-${parts[3]}/${parts[4]}`;
    }
    return referenceNo; // Fallback if format is unexpected
  })();

  console.log('[PhotoWizardPage] Extracted values:', {
    companyGenId,
    insurenceGenId,
    vehicleNo,
    userName,
    surveyType,
    referenceNo,
    actualReferenceNo
  });

  // Fetch company data
  useEffect(() => {
    console.log('[PhotoWizardPage] useEffect - fetchCompanyData');
    if (!userName || !companyGenId) {
      console.log('[PhotoWizardPage] Missing userName or companyGenId, skipping fetch');
      return;
    }

    const fetchCompanyData = async () => {
      try {
        console.log('[PhotoWizardPage] Fetching company data...');
        const response = await userSettingsService.getRegistrationDetails({
          userName,
          companyRegGenId: companyGenId
        });

        console.log('[PhotoWizardPage] Company data response:', response);
        if (response.httpStatus === 'OK' && response.data.companyRegistered) {
          setCompanyData(response.data.companyRegistered);
          console.log('[PhotoWizardPage] Company data set:', response.data.companyRegistered);
        }
      } catch (error) {
        console.error('[PhotoWizardPage] Error fetching company data:', error);
      }
    };

    fetchCompanyData();
  }, [userName, companyGenId]);

  // Fetch media files
  useEffect(() => {
    console.log('[PhotoWizardPage] useEffect - fetchMediaFiles');
    if (!vehicleNo || !insurenceGenId || !companyGenId) {
      console.log('[PhotoWizardPage] Missing required params, skipping media fetch');
      setIsLoading(false);
      return;
    }

    const fetchMediaFiles = async () => {
      try {
        console.log('[PhotoWizardPage] Fetching media files...');
        setIsLoading(true);

        // Reset gallery
        setGalleryImages([]);
        setUsedDraggedImages([]);
        setPages([{ slots: 8, photoSlots: Array(8).fill(null) }]);

        const response = await fileSystemService.mobileApkImageView({
          vehicleNumber: vehicleNo,
          insurenceGenId: insurenceGenId,
          companyGenId: companyGenId,
          requestFor: 'images'
        });

        console.log('[PhotoWizardPage] Media files response:', response);

        if (!response?.data?.length) {
          console.log('[PhotoWizardPage] No media files found');
          setIsLoading(false);
          return;
        }

        // Prepopulate saved images
        const savedDocs = response.data.filter(doc => doc.saveStatus);
        console.log('[PhotoWizardPage] Saved documents:', savedDocs);

        const usedImages: UsedImage[] = [];
        const newPages: PhotoPage[] = [{ slots: 8, photoSlots: Array(8).fill(null) }];

        savedDocs.forEach((doc) => {
          if (!doc.page || !doc.slot || !doc.documentId) return;

          const pageIndex = doc.page - 1;
          const slotIndex = doc.slot - 1;

          // Add pages if needed
          while (newPages.length <= pageIndex) {
            newPages.push({ slots: selectedSlots, photoSlots: Array(selectedSlots).fill(null) });
          }

          // Expand slots if needed
          if (newPages[pageIndex].slots <= slotIndex) {
            newPages[pageIndex].slots = slotIndex + 1;
            while (newPages[pageIndex].photoSlots.length <= slotIndex) {
              newPages[pageIndex].photoSlots.push(null);
            }
          }

          usedImages.push({ documentId: doc.documentId, page: doc.page, slot: doc.slot });
        });

        setPages(newPages);
        setUsedDraggedImages(usedImages);

        // Process all documents
        const imagePromises = response.data.map(async (doc) => {
          if (!doc.docUuid || doc.documentId == null) return null;

          try {
            console.log('[PhotoWizardPage] Processing document:', doc.docName);
            const docUuid = doc.docUuid.includes('.') ? doc.docUuid : doc.docName;

            const fileResponse = await fileSystemService.getFileRestore({
              uuid: docUuid,
              referenceNo: actualReferenceNo,
              uploadType: 'images'
            });

            console.log('[PhotoWizardPage] File restore response for:', doc.docName);

            if (!fileResponse?.data?.base64Data) {
              console.log('[PhotoWizardPage] No base64 data for:', doc.docName);
              return null;
            }

            // Convert base64 to blob and then to data URL
            const base64Data = fileResponse.data.base64Data;
            const mimeType = getMimeType(doc.docType || 'png');
            const blob = base64ToBlob(base64Data, mimeType);

            return new Promise<GalleryImage | null>((resolve) => {
              const reader = new FileReader();
              reader.onload = () => {
                const finalURL = reader.result as string;
                if (finalURL?.startsWith('data:image/')) {
                  console.log('[PhotoWizardPage] ✅ Image loaded:', doc.docName);
                  resolve({ documentId: doc.documentId, preview: finalURL });
                } else {
                  resolve(null);
                }
              };
              reader.onerror = () => resolve(null);
              reader.readAsDataURL(blob);
            });
          } catch (error) {
            console.error('[PhotoWizardPage] Error processing document:', doc.docName, error);
            return null;
          }
        });

        const results = await Promise.all(imagePromises);
        const validImages = results.filter((img): img is GalleryImage => img !== null);
        console.log('[PhotoWizardPage] Valid images loaded:', validImages.length);

        setGalleryImages(validImages);

        // Update pages with saved images
        newPages.forEach((page, pageIndex) => {
          page.photoSlots.forEach((slot, slotIndex) => {
            const savedImage = savedDocs.find(
              doc => doc.page === pageIndex + 1 && doc.slot === slotIndex + 1 && doc.saveStatus
            );
            if (savedImage) {
              const imageData = validImages.find(img => img.documentId === savedImage.documentId);
              if (imageData) {
                newPages[pageIndex].photoSlots[slotIndex] = imageData;
              }
            }
          });
        });

        setPages([...newPages]);
        setIsLoading(false);
        console.log('[PhotoWizardPage] ✅ Media files loaded successfully');
      } catch (error) {
        console.error('[PhotoWizardPage] Error fetching media files:', error);
        setIsLoading(false);
      }
    };

    fetchMediaFiles();
  }, [vehicleNo, insurenceGenId, companyGenId, referenceNo, actualReferenceNo]);
  // Removed selectedSlots from dependencies to prevent reload when changing slots

  // Helper functions
  const isImageUsed = useCallback((documentId: number): boolean => {
    return usedDraggedImages.some(item => item.documentId === documentId);
  }, [usedDraggedImages]);

  const addPage = () => {
    console.log('[PhotoWizardPage] Adding new page');
    setPages([...pages, { slots: selectedSlots, photoSlots: Array(selectedSlots).fill(null) }]);
    setCurrentPage(pages.length);
  };

  const deletePage = (pageIndex: number) => {
    console.log('[PhotoWizardPage] Deleting page:', pageIndex);
    
    // Prevent deleting the first page
    if (pageIndex === 0) {
      console.log('[PhotoWizardPage] Cannot delete first page');
      return;
    }

    // Remove images from the deleted page from usedDraggedImages
    const pageToDelete = pages[pageIndex];
    pageToDelete.photoSlots.forEach((slot) => {
      if (slot) {
        setUsedDraggedImages(prev => prev.filter(item => item.documentId !== slot.documentId));
      }
    });

    // Remove the page
    const newPages = pages.filter((_, index) => index !== pageIndex);
    setPages(newPages);

    // Adjust currentPage if necessary
    if (currentPage >= newPages.length) {
      setCurrentPage(newPages.length - 1);
    } else if (currentPage >= pageIndex) {
      setCurrentPage(Math.max(0, currentPage - 1));
    }

    console.log('[PhotoWizardPage] ✅ Page deleted successfully');
  };

  const nextPage = () => {
    if (currentPage < pages.length - 1) {
      setCurrentPage(currentPage + 1);
      console.log('[PhotoWizardPage] Next page:', currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      console.log('[PhotoWizardPage] Previous page:', currentPage - 1);
    }
  };

  const updateSlots = (pageIndex: number, value: number) => {
    console.log('[PhotoWizardPage] Updating slots for page', pageIndex, 'to', value);
    const newPages = [...pages];
    const page = newPages[pageIndex];
    page.slots = value;

    // Remove images from removed slots
    if (page.photoSlots.length > value) {
      page.photoSlots.slice(value).forEach((slot) => {
        if (slot) {
          setUsedDraggedImages(prev => prev.filter(item => item.documentId !== slot.documentId));
        }
      });
      page.photoSlots = page.photoSlots.slice(0, value);
    } else {
      // Add new empty slots
      while (page.photoSlots.length < value) {
        page.photoSlots.push(null);
      }
    }

    setPages(newPages);
    setSelectedSlots(value);
  };

  const removeImage = (pageIndex: number, slotIndex: number) => {
    console.log('[PhotoWizardPage] Removing image from page', pageIndex, 'slot', slotIndex);
    const newPages = [...pages];
    const slot = newPages[pageIndex].photoSlots[slotIndex];

    if (slot) {
      newPages[pageIndex].photoSlots[slotIndex] = null;
      setUsedDraggedImages(prev => prev.filter(item => item.documentId !== slot.documentId));
      setPages(newPages);
    }
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, image: GalleryImage) => {
    console.log('[PhotoWizardPage] Drag started:', image.documentId);
    setDraggedItem(image);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (pageIndex: number, slotIndex: number) => {
    setHighlightedSlot(`${pageIndex}-${slotIndex}`);
  };

  const handleDragLeave = () => {
    setHighlightedSlot('');
  };

  const handleDrop = (e: React.DragEvent, pageIndex: number, slotIndex: number) => {
    e.preventDefault();
    console.log('[PhotoWizardPage] Drop on page', pageIndex, 'slot', slotIndex);
    setHighlightedSlot('');

    if (!draggedItem) {
      console.log('[PhotoWizardPage] No dragged item');
      return;
    }

    // Check if image is already used
    if (isImageUsed(draggedItem.documentId)) {
      console.log('[PhotoWizardPage] Image already used, skipping');
      setDraggedItem(null);
      return;
    }

    // Place image in slot
    const newPages = [...pages];
    newPages[pageIndex].photoSlots[slotIndex] = draggedItem;
    setPages(newPages);
    setUsedDraggedImages([...usedDraggedImages, { 
      documentId: draggedItem.documentId, 
      page: pageIndex + 1, 
      slot: slotIndex + 1 
    }]);
    console.log('[PhotoWizardPage] ✅ Image placed successfully');
    setDraggedItem(null);
  };

  // PDF Generation
  const generatePDF = async (quality: 'standard' | 'high'): Promise<jsPDF> => {
    console.log('[PhotoWizardPage] Generating PDF with quality:', quality);

    let pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
    let pageWidth = pdf.internal.pageSize.getWidth();
    let pageHeight = pdf.internal.pageSize.getHeight();

    const companyName = companyData?.fullName || 'Company Name';
    const headerHeight = 20;
    const borderWidth = 3;
    const borderRadius = 11;
    const margin = 1;

    for (let pageIndex = 0; pageIndex < pages.length; pageIndex++) {
      const page = pages[pageIndex];
      const images = page.photoSlots.filter((slot): slot is PhotoSlot => slot !== null).map(slot => slot.preview);
      const numImages = images.length;

      if (numImages === 0) continue;

      const orientation = numImages === 4 ? 'l' : 'p';

      if (pageIndex > 0) {
        pdf.addPage('a4', orientation);
        pageWidth = pdf.internal.pageSize.getWidth();
        pageHeight = pdf.internal.pageSize.getHeight();
      } else if (numImages === 4) {
        pdf = new jsPDF('l', 'mm', 'a4');
        pageWidth = pdf.internal.pageSize.getWidth();
        pageHeight = pdf.internal.pageSize.getHeight();
      }

      // Add header
      pdf.setTextColor(0, 0, 0);
      pdf.setFillColor(255, 247, 230);

      if (orientation === 'p') {
        pdf.rect(0, 0, pageWidth, headerHeight, 'F');
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text(companyName, 10, 12);
        pdf.setFontSize(14);
        pdf.text(`${surveyType} SURVEY`, pageWidth / 2, 12, { align: 'center' });
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Vehicle No: ${vehicleNo}`, pageWidth - 10, 12, { align: 'right' });
      }

      // Add images
      if (numImages === 2) {
        const imageHeight = (pageHeight - headerHeight) / 2;
        let yPos = headerHeight;

        for (const img of images) {
          const imgW = pageWidth - 2 * margin;
          const imgH = imageHeight - 2 * margin;
          const processedImg = await createRoundedImageWithBorder(img, mmToPx(imgW), mmToPx(imgH), 'black', borderWidth, borderRadius);
          const finalImg = quality === 'standard' ? await compressImage(processedImg, 1600, 1200, 0.9) : processedImg;
          pdf.addImage(finalImg, quality === 'standard' ? 'JPEG' : 'PNG', margin, yPos + margin, imgW, imgH);
          yPos += imageHeight;
        }
      } else {
        const cols = 2;
        const rows = Math.ceil(images.length / cols);
        const gridWidth = pageWidth / cols;
        const gridHeight = (pageHeight - headerHeight) / rows;

        for (let i = 0; i < images.length; i++) {
          const row = Math.floor(i / cols);
          const col = i % cols;
          const x = col * gridWidth;
          const y = headerHeight + row * gridHeight;
          const imgW = gridWidth - 2 * margin;
          const imgH = gridHeight - 2 * margin;
          const processedImg = await createRoundedImageWithBorder(images[i], mmToPx(imgW), mmToPx(imgH), 'black', borderWidth, borderRadius);
          const finalImg = quality === 'standard' ? await compressImage(processedImg, 1600, 1200, 0.9) : processedImg;
          pdf.addImage(finalImg, quality === 'standard' ? 'JPEG' : 'PNG', x + margin, y + margin, imgW, imgH);
        }
      }
    }

    console.log('[PhotoWizardPage] ✅ PDF generated successfully');
    return pdf;
  };

  const viewReportPDF = async () => {
    console.log('[PhotoWizardPage] Viewing PDF report');
    setIsGeneratingPDF(true);
    try {
      const pdf = await generatePDF('high');
      const pdfUrl = URL.createObjectURL(pdf.output('blob'));
      window.open(pdfUrl, '_blank');
      console.log('[PhotoWizardPage] ✅ PDF opened in new tab');
    } catch (error) {
      console.error('[PhotoWizardPage] Error viewing PDF:', error);
      alert('Error generating PDF preview');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const downloadAsPDF = async (quality: 'standard' | 'high') => {
    console.log('[PhotoWizardPage] Downloading PDF with quality:', quality);
    setIsGeneratingPDF(true);

    try {
      const pdf = await generatePDF(quality);
      const fileName = `Photo_Wizard_${insurenceGenId}_${companyGenId}.pdf`;
      pdf.save(fileName);
      console.log('[PhotoWizardPage] ✅ PDF downloaded:', fileName);

      // Upload to file system
      const pdfBlob = pdf.output('blob');
      
      console.log('[PhotoWizardPage] Uploading PDF to file system...');
      const uploadResponse = await fileSystemService.saveFileSystemData(
        new File([pdfBlob], 'Photo_Wizard_Report.pdf', { type: 'application/pdf' }),
        'document',
        actualReferenceNo
      );

      console.log('[PhotoWizardPage] Upload response:', uploadResponse);

      if (uploadResponse.uuid) {
        // Submit to final document submission
        const payload = {
          vehicleNumber: vehicleNo,
          insurenceGenId: insurenceGenId,
          referenceNo: actualReferenceNo,
          companyGenId: companyGenId,
          applicationType: "cattle",
          action: 'submit',
          images: [],
          video: [],
          documents: [{
            docUuid: uploadResponse.uuid,
            docName: uploadResponse.uuid,
            docType: 'application/pdf',
            docUploadTime: new Date().toISOString()
          }]
        };

        console.log('[PhotoWizardPage] Submitting document metadata...');
        await fileSystemService.uploadMediaFile(payload);
        console.log('[PhotoWizardPage] ✅ Document metadata submitted');
      }

      // Save photo wizard status
      const statusPayload = {
        companyGenId: companyGenId,
        insurenceGenId: insurenceGenId,
        documents: usedDraggedImages.map(item => ({
          documentId: item.documentId,
          page: item.page,
          slot: item.slot
        }))
      };

      console.log('[PhotoWizardPage] Saving photo wizard status...');
      await fileSystemService.savePhotoWizardStatus(statusPayload);
      console.log('[PhotoWizardPage] ✅ Photo wizard status saved');

      alert('PDF downloaded and uploaded successfully!');
    } catch (error) {
      console.error('[PhotoWizardPage] Error downloading PDF:', error);
      alert('Error generating PDF');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const redirectToAIWizard = () => {
    console.log('[PhotoWizardPage] Redirecting to AI Wizard');
    const params = new URLSearchParams({
      companyGenId,
      insurenceGenId,
      referenceNo,
      vechileNo: vehicleNo
    });
    window.open(`${window.location.origin}/ai-wizard?${params}`, '_blank');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-600">Loading photo wizard...</p>
        </div>
      </div>
    );
  }

  const currentPageData = pages[currentPage];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(`/motor/${refNo}`)}
                className="flex items-center gap-2 hover:bg-white/10 px-3 py-2 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Back</span>
              </button>
              <div className="h-8 w-px bg-white/20" />
              <Film className="h-8 w-8" />
              <div>
                <h2 className="text-2xl font-bold">Photo Wizard</h2>
                {referenceNo && <p className="text-sm opacity-90">{referenceNo}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Gallery Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md overflow-hidden sticky top-6">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      📸 PHOTOS
                    </h3>
                    <p className="text-sm opacity-90">📋 {usedDraggedImages.length} photos selected</p>
                    <p className="text-xs opacity-75 italic mt-1">🎯 Drag photos to layout</p>
                  </div>
                  <div className="bg-white text-blue-600 rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl">
                    {usedDraggedImages.length}
                  </div>
                </div>
              </div>

              <div className="p-4 grid grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto">
                {galleryImages.map((image) => {
                  const used = isImageUsed(image.documentId);
                  return (
                    <div
                      key={image.documentId}
                      draggable={!used}
                      onDragStart={(e) => !used && handleDragStart(e, image)}
                      className={`relative aspect-square rounded-lg overflow-hidden border-2 ${
                        used ? 'border-green-500 opacity-50 cursor-not-allowed' : 'border-slate-200 cursor-grab active:cursor-grabbing hover:border-blue-500'
                      } transition-all`}
                    >
                      <img src={image.preview} alt="" className="w-full h-full object-cover" />
                      {used && (
                        <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                          <CheckCircle2 className="h-8 w-8 text-green-600" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Pages Editor */}
          <div className="lg:col-span-3 space-y-6">
            {/* Page Content */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-amber-100 to-amber-200 p-4 grid grid-cols-3 text-center border-b-2 border-amber-300">
                <div className="font-bold text-slate-700">{companyData?.fullName || 'Company Name'}</div>
                <div className="text-lg font-bold text-slate-800">{surveyType} SURVEY</div>
                <div className="font-medium text-slate-700">Vehicle No: {vehicleNo || '-'}</div>
              </div>

              {/* Photo Slots */}
              <div className={`p-6 grid ${
                currentPageData.slots === 2 ? 'grid-cols-1' :
                currentPageData.slots === 4 ? 'grid-cols-2' :
                currentPageData.slots === 6 ? 'grid-cols-2' :
                'grid-cols-2'
              } gap-4`}>
                {currentPageData.photoSlots.map((slot, slotIndex) => (
                  <div
                    key={slotIndex}
                    onDragOver={handleDragOver}
                    onDragEnter={() => handleDragEnter(currentPage, slotIndex)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, currentPage, slotIndex)}
                    className={`relative aspect-square rounded-lg border-2 ${
                      highlightedSlot === `${currentPage}-${slotIndex}` ? 'border-blue-500 bg-blue-50' : 'border-dashed border-slate-300'
                    } overflow-hidden transition-all`}
                  >
                    {slot ? (
                      <>
                        <img src={slot.preview} alt="" className="w-full h-full object-cover" />
                        <button
                          onClick={() => removeImage(currentPage, slotIndex)}
                          className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-lg"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-slate-400">
                        <div className="text-center">
                          <div className="text-4xl mb-2">📷</div>
                          <p className="text-sm">Drop Image Here ({slotIndex + 1})</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-center gap-4 bg-white rounded-lg shadow-md p-4">
              <button
                onClick={prevPage}
                disabled={currentPage === 0}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
                Previous
              </button>
              <span className="text-slate-700 font-medium">
                Page {currentPage + 1} of {pages.length}
              </span>
              <button
                onClick={nextPage}
                disabled={currentPage === pages.length - 1}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                Next
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Controls */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  onClick={addPage}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <PlusCircle className="h-5 w-5" />
                  Add Page
                </button>

                <button
                  onClick={() => deletePage(currentPage)}
                  disabled={currentPage === 0}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Trash2 className="h-5 w-5" />
                  Delete Page
                </button>

                <select
                  value={selectedSlots}
                  onChange={(e) => updateSlots(currentPage, parseInt(e.target.value))}
                  className="px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={2}>2 Slots</option>
                  <option value={4}>4 Slots</option>
                  <option value={6}>6 Slots</option>
                  <option value={8}>8 Slots</option>
                </select>

                <button
                  onClick={viewReportPDF}
                  disabled={isGeneratingPDF}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
                >
                  {isGeneratingPDF ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                  Preview
                </button>

                <div className="relative">
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        downloadAsPDF(e.target.value as 'standard' | 'high');
                        e.target.value = '';
                      }
                    }}
                    disabled={isGeneratingPDF}
                    className="w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors appearance-none cursor-pointer"
                  >
                    <option value="">Download PDF</option>
                    <option value="standard">Standard Quality</option>
                    <option value="high">High Quality</option>
                  </select>
                  <Download className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white pointer-events-none" />
                </div>
              </div>

              <button
                onClick={redirectToAIWizard}
                className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Sparkles className="h-5 w-5" />
                Open AI Wizard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Utility Functions
function base64ToBlob(base64: string, contentType: string = 'application/octet-stream'): Blob {
  const byteCharacters = atob(base64);
  const byteArrays = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);
    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }
    byteArrays.push(new Uint8Array(byteNumbers));
  }

  return new Blob(byteArrays, { type: contentType });
}

function getMimeType(extension: string): string {
  const types: { [key: string]: string } = {
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'pdf': 'application/pdf',
    'mp4': 'video/mp4'
  };
  return types[extension.toLowerCase()] || 'application/octet-stream';
}

function mmToPx(mm: number): number {
  return (mm * 96) / 25.4;
}

async function compressImage(base64: string, maxWidth = 800, maxHeight = 600, quality = 0.4): Promise<string> {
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
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = base64;
  });
}

async function createRoundedImageWithBorder(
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

      const drawPath = () => {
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

      drawPath();
      ctx.save();
      ctx.clip();
      ctx.drawImage(img, 0, 0, width, height);
      ctx.restore();
      drawPath();
      ctx.lineWidth = borderWidth;
      ctx.strokeStyle = borderColor;
      ctx.stroke();
      resolve(canvas.toDataURL('image/png'));
    };
  });
}