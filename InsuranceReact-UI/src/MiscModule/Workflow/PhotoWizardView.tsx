import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { miscReportService } from '../services/misc-report-service';
import { miscIntimationService } from '../services/misc-intimation-service';
import type { FetchFilesFromFileSystemResponse, FileSystemFileItem } from '../services/misc-report-service';
import type { CattleIntimationDetails } from '../services/misc-intimation-service';
import apiService from '../../services/api-service';

/**
 * PhotoWizardView Component
 * 
 * This page is accessible to both logged in and logged out users.
 * Route: /misc/photowizardView
 * 
 * The Header component is hidden for this page.
 */
export function PhotoWizardView() {
  console.log('[PhotoWizardView] Component rendered');

  // Capture query parameters from URL
  const [searchParams] = useSearchParams();
  const assetNumber = searchParams.get('assetNumber');
  const companyGenId = searchParams.get('companyGenId');
  const referenceNo = searchParams.get('referenceNo');
  const insuranceGenId = searchParams.get('insuranceGenId');
  const applicationType = searchParams.get('applicationType');

  // State for storing fetched files
  const [imagesData, setImagesData] = useState<FileSystemFileItem[]>([]);
  const [documentsData, setDocumentsData] = useState<FileSystemFileItem[]>([]);
  const [reportsData, setReportsData] = useState<FileSystemFileItem[]>([]);
  const [videosData, setVideosData] = useState<FileSystemFileItem[]>([]);
  const [intimationData, setIntimationData] = useState<CattleIntimationDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  console.log('[PhotoWizardView] === QUERY PARAMETERS ===');
  console.log('[PhotoWizardView] assetNumber:', assetNumber);
  console.log('[PhotoWizardView] companyGenId:', companyGenId);
  console.log('[PhotoWizardView] referenceNo:', referenceNo);
  console.log('[PhotoWizardView] insuranceGenId:', insuranceGenId);
  console.log('[PhotoWizardView] ================================');

  useEffect(() => {
    // Only fetch if required parameters are available
    if (!referenceNo || !insuranceGenId) {
      console.log('[PhotoWizardView] Missing required parameters - skipping API calls');
      console.log('[PhotoWizardView] - referenceNo:', referenceNo);
      console.log('[PhotoWizardView] - insuranceGenId:', insuranceGenId);
      setLoading(false);
      return;
    }

    console.log('[PhotoWizardView] === STARTING API CALLS ===');

    // Fetch all data
    const fetchAllData = async () => {
      console.log('[PhotoWizardView] Starting fetchAllData function');

      // Call API for getCattleIntimationDetails
      try {
        console.log('[PhotoWizardView] Calling getCattleIntimationDetails API...');
        console.log('[PhotoWizardView] - cattleIntimationGenId:', insuranceGenId);
       let intimationResponse;

if (applicationType?.toLowerCase() === 'motor') {

  console.log('[PhotoWizardView] Calling Motor Basic Details API');

  intimationResponse = await apiService.Get_Basic_Details({
    insuranceClaimId: insuranceGenId,
    companyRegGenId: companyGenId || ''
  });

  if (intimationResponse?.data) {
    if (intimationResponse?.data) {
  setIntimationData({
    insuredName: intimationResponse.data.insuredName,
    dateLoss: intimationResponse.data.dateOfloss,
    assetDetail: intimationResponse.data.asset,
    
  } as any);
}
  }

} else {

  console.log('[PhotoWizardView] Calling Cattle Intimation API');

  intimationResponse = await miscIntimationService.getCattleIntimationDetails({
    cattleIntimationGenId: parseInt(insuranceGenId)
  });

  if (intimationResponse?.data) {
    setIntimationData(intimationResponse.data);
  }
} 

        console.log('[PhotoWizardView] Cattle Intimation API Response:');
        console.log('[PhotoWizardView] - Message:', intimationResponse.message);
        console.log('[PhotoWizardView] - HTTP Status:', intimationResponse.httpStatus);
        console.log('[PhotoWizardView] - Name:', intimationResponse.name);

        if (intimationResponse.httpStatus === 'NO_CONTENT' || !intimationResponse.data) {
          console.log('[PhotoWizardView] ⚠️ No intimation data found (NO_CONTENT or null data)');
        } else {
          console.log('[PhotoWizardView] - Intimation Data:');
          console.log('[PhotoWizardView]   - Non Motor Type:', intimationResponse.data.nonMotorType);
          console.log('[PhotoWizardView]   - Survey Type:', intimationResponse.data.surveyType);
          console.log('[PhotoWizardView]   - Asset Detail:', intimationResponse.data.assetDetail);
          console.log('[PhotoWizardView]   - Policy No:', intimationResponse.data.policyNo);
          console.log('[PhotoWizardView]   - Date Intimation:', intimationResponse.data.dateIntimation);
          console.log('[PhotoWizardView]   - Date Loss:', intimationResponse.data.dateLoss);
          console.log('[PhotoWizardView]   - Place Loss:', intimationResponse.data.placeLoss);
          console.log('[PhotoWizardView]   - Estimated Amount:', intimationResponse.data.estimatedAmount);
          console.log('[PhotoWizardView]   - Surveyor:', intimationResponse.data.surveyor);
          console.log('[PhotoWizardView]   - Surveyor Email:', intimationResponse.data.surveyorEmail);
          console.log('[PhotoWizardView]   - MetaData:', intimationResponse.data.metaData);
if (applicationType?.toLowerCase() !== 'motor') {
  setIntimationData(intimationResponse.data);
}
        }
      } catch (error) {
        console.error('[PhotoWizardView] ✗ Error fetching cattle intimation details:', error);
        if (error instanceof Error) {
          console.error('[PhotoWizardView] Error message:', error.message);
          console.error('[PhotoWizardView] Error stack:', error.stack);
        }
        console.log('[PhotoWizardView] Continuing to next API call...');
      }

      // Call API for images
      try {
        console.log('[PhotoWizardView] Calling fetchFilesFromFileSystem API with type="images"...');
        const imagesResponse = await miscReportService.fetchFilesFromFileSystem({
          referenceNo: referenceNo,
          type: 'images'
        });


        console.log('[PhotoWizardView] Images API Response:');
        console.log('[PhotoWizardView] - Message:', imagesResponse.message);
        console.log('[PhotoWizardView] - HTTP Status:', imagesResponse.httpStatus);

        if (imagesResponse.httpStatus === 'NO_CONTENT' || !imagesResponse.data) {
          console.log('[PhotoWizardView] ⚠️ No images found (NO_CONTENT or null data)');
          setImagesData([]);
        } else {
          console.log('[PhotoWizardView] - Total Images:', imagesResponse.data.length);
          console.log('[PhotoWizardView] - Images Details (without base64):');
          imagesResponse.data.forEach((file, index) => {
            console.log('[PhotoWizardView]   [' + index + '] Name: ' + file.docName + ', Type: ' + file.docType + ', Upload Type: ' + file.uploadType + ', Base64 Length: ' + (file.base64Data?.length || 0));
          });

          setImagesData(imagesResponse.data);
        }
      } catch (error) {
        console.error('[PhotoWizardView] ✗ Error fetching images:', error);
        if (error instanceof Error) {
          console.error('[PhotoWizardView] Error message:', error.message);
          console.error('[PhotoWizardView] Error stack:', error.stack);
        }
        setImagesData([]);
        console.log('[PhotoWizardView] Continuing to next API call...');
      }

      // Call API for documents
      try {
        console.log('[PhotoWizardView] Calling fetchFilesFromFileSystem API with type="document"...');
        const documentsResponse = await miscReportService.fetchFilesFromFileSystem({
          referenceNo: referenceNo,
          type: 'document'
        });

        
        console.log('[PhotoWizardView] Documents API Response:');
        console.log('[PhotoWizardView] - Message:', documentsResponse.message);
        console.log('[PhotoWizardView] - HTTP Status:', documentsResponse.httpStatus);

        if (documentsResponse.httpStatus === 'NO_CONTENT' || !documentsResponse.data) {
          console.log('[PhotoWizardView] ⚠️ No documents found (NO_CONTENT or null data)');
          setDocumentsData([]);
          setReportsData([]);
        } else {
          console.log('[PhotoWizardView] - Total Documents:', documentsResponse.data.length);
          console.log('[PhotoWizardView] - Documents Details (without base64):');
          documentsResponse.data.forEach((file, index) => {
            console.log('[PhotoWizardView]   [' + index + '] Name: ' + file.docName + ', Type: ' + file.docType + ', Upload Type: ' + file.uploadType + ', Base64 Length: ' + (file.base64Data?.length || 0));
          });

          // Find the first MergeFile.pdf for reports section
          console.log('[PhotoWizardView] Searching for MergeFile.pdf...');
          const mergeFile = documentsResponse.data.find(file => file.docName === 'MergeFile.pdf');
          
          if (mergeFile) {
            console.log('[PhotoWizardView] ✓ Found MergeFile.pdf - moving to reports section');
            setReportsData([mergeFile]);
          } else {
            console.log('[PhotoWizardView] ⚠️ MergeFile.pdf not found in documents');
            setReportsData([]);
          }
           
          if(applicationType?.toLowerCase() === 'motor'){
             const reportsResponse = await miscReportService.fetchFilesFromFileSystem({
          referenceNo: referenceNo,
          type: 'report'
        });

        
        if (reportsResponse.httpStatus === 'OK'  && reportsResponse.data) {
                setReportsData(reportsResponse.data);
                reportsResponse.data.forEach((doc) => {
                console.log(doc.docName);
                console.log(doc.base64Data);
            });

           }

          }
           
          

          // Filter out all MergeFile.pdf files from documents
          const filteredDocuments = documentsResponse.data.filter(file => file.docName !== 'MergeFile.pdf');
          console.log('[PhotoWizardView] - Documents after filtering (excluding MergeFile.pdf):', filteredDocuments.length);

          setDocumentsData(filteredDocuments);
        }
      } catch (error) {
        console.error('[PhotoWizardView] ✗ Error fetching documents:', error);
        if (error instanceof Error) {
          console.error('[PhotoWizardView] Error message:', error.message);
          console.error('[PhotoWizardView] Error stack:', error.stack);
        }
        setDocumentsData([]);
        setReportsData([]);
        console.log('[PhotoWizardView] Continuing to next API call...');
      }

      // Skip reports API call - reports data is now extracted from documents
      console.log('[PhotoWizardView] Skipping reports API call - using MergeFile.pdf from documents');

      // Call API for videos
      try {
        console.log('[PhotoWizardView] Calling fetchFilesFromFileSystem API with type="video"...');
        const videosResponse = await miscReportService.fetchFilesFromFileSystem({
          referenceNo: referenceNo,
          type: 'video'
        });

        console.log('[PhotoWizardView] Videos API Response:');
        console.log('[PhotoWizardView] - Message:', videosResponse.message);
        console.log('[PhotoWizardView] - HTTP Status:', videosResponse.httpStatus);

        if (videosResponse.httpStatus === 'NO_CONTENT' || !videosResponse.data) {
          console.log('[PhotoWizardView] ⚠️ No videos found (NO_CONTENT or null data)');
          setVideosData([]);
        } else {
          console.log('[PhotoWizardView] - Total Videos:', videosResponse.data.length);
          console.log('[PhotoWizardView] - Videos Details (without base64):');
          videosResponse.data.forEach((file, index) => {
            console.log('[PhotoWizardView]   [' + index + '] Name: ' + file.docName + ', Type: ' + file.docType + ', Upload Type: ' + file.uploadType + ', Base64 Length: ' + (file.base64Data?.length || 0));
          });

          setVideosData(videosResponse.data);
        }
      } catch (error) {
        console.error('[PhotoWizardView] ✗ Error fetching videos:', error);
        if (error instanceof Error) {
          console.error('[PhotoWizardView] Error message:', error.message);
          console.error('[PhotoWizardView] Error stack:', error.stack);
        }
        setVideosData([]);
        console.log('[PhotoWizardView] Continuing to next API call...');
      }

      console.log('[PhotoWizardView] === ALL API CALLS COMPLETED ===');
      setLoading(false);
    };

    fetchAllData();
  }, [referenceNo, insuranceGenId]);

  // Format date from datetime to DD/MM/YYYY
  const formatDate = (dateString: string | undefined | null): string => {
    if (!dateString) return 'N/A';

    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return day + '/' + month + '/' + year;
    } catch (error) {
      console.error('[PhotoWizardView] Error formatting date:', error);
      return 'N/A';
    }
  };

 const handleImageClick = (image: FileSystemFileItem) => {
  try {
    const base64Data = image.base64Data.includes('base64,')
      ? image.base64Data.split('base64,')[1]
      : image.base64Data;

    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);

    const blob = new Blob([byteArray], { type: `image/${image.docType}` });

    const url = URL.createObjectURL(blob);

    window.open(url, '_blank');

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error('Error opening image:', error);
  }
};
  // Handle PDF click - open in new tab
  const handlePdfClick = (file: FileSystemFileItem) => {
    console.log('[PhotoWizardView] PDF clicked:', file.docName);

    try {
      // Create blob from base64 data
      const base64Data = file.base64Data.includes('base64,')
        ? file.base64Data.split('base64,')[1]
        : file.base64Data;

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });

      // Create URL and open in new tab
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');

      console.log('[PhotoWizardView] PDF opened in new tab:', file.docName);

      // Clean up the URL after a delay
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('[PhotoWizardView] Error opening PDF:', error);
      if (error instanceof Error) {
        console.error('[PhotoWizardView] Error message:', error.message);
      }
    }
  };

  // Handle Video click - open in new tab
  const handleVideoClick = (file: FileSystemFileItem) => {
    console.log('[PhotoWizardView] Video clicked:', file.docName);

    try {
      // Create blob from base64 data
      const base64Data = file.base64Data.includes('base64,')
        ? file.base64Data.split('base64,')[1]
        : file.base64Data;

      console.log('[PhotoWizardView] Decoding base64 video data...');
      console.log('[PhotoWizardView] - Base64 length:', base64Data.length);
      console.log('[PhotoWizardView] - File type:', file.docType);

      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);

      // Determine MIME type from docType
      const getMimeType = (docType: string): string => {
        const type = docType.toLowerCase();
        if (type === 'mp4') return 'video/mp4';
        if (type === 'webm') return 'video/webm';
        if (type === 'ogg') return 'video/ogg';
        if (type === 'mov') return 'video/quicktime';
        if (type === 'avi') return 'video/x-msvideo';
        return 'video/mp4'; // default
      };

      const mimeType = getMimeType(file.docType);
      console.log('[PhotoWizardView] - MIME type:', mimeType);

      const blob = new Blob([byteArray], { type: mimeType });
      console.log('[PhotoWizardView] - Blob size:', blob.size, 'bytes');

      // Create URL and open in new tab
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');

      console.log('[PhotoWizardView] Video opened in new tab:', file.docName);

      // Clean up the URL after a delay
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('[PhotoWizardView] Error opening video:', error);
      if (error instanceof Error) {
        console.error('[PhotoWizardView] Error message:', error.message);
      }
    }
  };

  // Convert base64 to blob URL for video playback
  const getVideoUrl = (file: FileSystemFileItem): string => {
    try {
      console.log('[PhotoWizardView] Creating video URL for:', file.docName);

      // Extract base64 data
      const base64Data = file.base64Data.includes('base64,')
        ? file.base64Data.split('base64,')[1]
        : file.base64Data;

      // Decode base64 to binary
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);

      // Determine MIME type
      const getMimeType = (docType: string): string => {
        const type = docType.toLowerCase();
        if (type === 'mp4') return 'video/mp4';
        if (type === 'webm') return 'video/webm';
        if (type === 'ogg') return 'video/ogg';
        if (type === 'mov') return 'video/quicktime';
        if (type === 'avi') return 'video/x-msvideo';
        return 'video/mp4'; // default
      };

      const mimeType = getMimeType(file.docType);

      // Create blob and URL
      const blob = new Blob([byteArray], { type: mimeType });
      const url = URL.createObjectURL(blob);

      console.log('[PhotoWizardView] Video URL created:', url);
      console.log('[PhotoWizardView] - Blob size:', blob.size, 'bytes');
      console.log('[PhotoWizardView] - MIME type:', mimeType);

      return url;
    } catch (error) {
      console.error('[PhotoWizardView] Error creating video URL:', error);
      return '';
    }
  };

  // Create video URLs using useMemo to prevent recreation on every render
  const videoUrls = useMemo(() => {
    console.log('[PhotoWizardView] Creating video URLs for', videosData.length, 'videos');
    return videosData.map(video => ({
      url: getVideoUrl(video),
      name: video.docName
    }));
  }, [videosData]);

  // Cleanup video URLs on unmount
  useEffect(() => {
    return () => {
      console.log('[PhotoWizardView] Cleaning up video URLs');
      videoUrls.forEach(({ url }) => {
        if (url) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, [videoUrls]);

  return (
    <div className="w-full h-screen flex flex-col">
      {/* Loading Overlay - Full Screen */}
      {loading && (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center">
          <div className="flex flex-col items-center gap-6">
            {/* Spinner */}
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>

            {/* Loading Text */}
            <div className="text-center">
              <h3 className="text-2xl font-semibold text-gray-800 mb-2">Loading Data</h3>
              <p className="text-gray-600">Please wait while we fetch your files...</p>
            </div>

            {/* Loading Steps */}
            <div className="mt-4 space-y-2 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                <span>Fetching cattle intimation details</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                <span>Loading images</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                <span>Loading documents</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                <span>Loading reports</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                <span>Loading videos</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header Section - Sticky */}
      <div className="sticky top-0 z-50 bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
        <div className="px-4 py-2">
          <div className="flex gap-2 overflow-x-auto">
            {/* Reference Number */}
            <div className="bg-white/10 backdrop-blur-sm rounded-md px-3 py-2 border border-white/20 flex-1 min-w-[140px]">
              <div className="text-[10px] text-blue-100 mb-0.5 font-medium whitespace-nowrap">Reference No</div>
              <div className="text-sm font-semibold truncate" title={referenceNo || 'N/A'}>{referenceNo || 'N/A'}</div>
            </div>

            {/* Asset Number */}
            <div className="bg-white/10 backdrop-blur-sm rounded-md px-3 py-2 border border-white/20 flex-1 min-w-[140px]">
              <div className="text-[10px] text-blue-100 mb-0.5 font-medium whitespace-nowrap">Asset Number</div>
              <div className="text-sm font-semibold truncate" title={assetNumber || 'N/A'}>{assetNumber || 'N/A'}</div>
            </div>

            {/* Date of Loss */}
            <div className="bg-white/10 backdrop-blur-sm rounded-md px-3 py-2 border border-white/20 flex-1 min-w-[140px]">
              <div className="text-[10px] text-blue-100 mb-0.5 font-medium whitespace-nowrap">Date of Loss</div>
              <div className="text-sm font-semibold whitespace-nowrap">
                {loading ? (
                  <span className="text-xs">Loading...</span>
                ) : (
                  formatDate(intimationData?.dateLoss)
                )}
              </div>
            </div>

            {/* Insured Name */}
            <div className="bg-white/10 backdrop-blur-sm rounded-md px-3 py-2 border border-white/20 flex-1 min-w-[140px]">
              <div className="text-[10px] text-blue-100 mb-0.5 font-medium whitespace-nowrap">Insured Name</div>
              <div className="text-sm font-semibold truncate" title={intimationData?.insuredName || 'N/A'}>
                {loading ? (
                  <span className="text-xs">Loading...</span>
                ) : (
                  intimationData?.insuredName || 'N/A'
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="flex-1 overflow-y-auto bg-gray-50 pb-8">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <p className="text-gray-600 text-lg">Loading files...</p>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-6">
            {/* Photos Section */}
            <div className="mt-8">
              <h2 className="text-3xl font-semibold text-gray-800 text-center mb-6">Photos</h2>

              {imagesData.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No photos available</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {imagesData.map((image, index) => (
                    <div
  key={index}
  onClick={() => handleImageClick(image)}
  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-200 cursor-pointer hover:scale-105 transform"
>
                      {/* Image container with fixed aspect ratio for landscape */}
                      <div className="w-full aspect-[16/10] bg-gray-100 flex items-center justify-center p-4">
                        <img
                          src={image.base64Data.startsWith('data:') ? image.base64Data : 'data:' + image.docType + ';base64,' + image.base64Data}
                          alt={image.docName}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      {/* Image info */}
                      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                        <p className="text-sm font-medium text-gray-700 truncate" title={image.docName}>
                          {image.docName}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Documents Section */}
            <div className="mt-12">
              <h2 className="text-3xl font-semibold text-gray-800 text-center mb-6">Documents</h2>

              {documentsData.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No documents available</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {documentsData.map((document, index) => (
                    <div
                      key={index}
                      onClick={() => handlePdfClick(document)}
                      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-200 cursor-pointer hover:scale-105 transform"
                    >
                      {/* PDF Icon container */}
                      <div className="w-full aspect-[16/10] bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-8">
                        <FileText className="w-20 h-20 text-red-600" strokeWidth={1.5} />
                      </div>
                      {/* Document info */}
                      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                        <p className="text-sm font-medium text-gray-700 truncate" title={document.docName}>
                          {document.docName}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">Click to open</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reports Section */}
            <div className="mt-12">
              <h2 className="text-3xl font-semibold text-gray-800 text-center mb-6">Reports</h2>

              {reportsData.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No reports available</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {reportsData.map((report, index) => (
                    <div
                      key={index}
                      onClick={() => handlePdfClick(report)}
                      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-200 cursor-pointer hover:scale-105 transform"
                    >
                      {/* PDF Icon container */}
                      <div className="w-full aspect-[16/10] bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-8">
                        <FileText className="w-20 h-20 text-blue-600" strokeWidth={1.5} />
                      </div>
                      {/* Report info */}
                      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                        <p
  className="text-sm font-medium text-gray-700 truncate"
  title={report.docName}
>
  {report.docName}
</p>
                        <p className="text-xs text-gray-500 mt-1">Click to open</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Videos Section */}
            <div className="mt-12">
              <h2 className="text-3xl font-semibold text-gray-800 text-center mb-6">Videos</h2>

              {videosData.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No videos available</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {videosData.map((video, index) => (
                    <div
                      key={index}
                      onClick={() => handleVideoClick(video)}
                      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-gray-200 cursor-pointer hover:scale-105 transform"
                    >
                      {/* Video container with fixed aspect ratio */}
                      <div className="w-full aspect-video bg-black flex items-center justify-center">
                        <video
                          src={videoUrls[index]?.url || ''}
                          controls
                          onClick={(e) => e.stopPropagation()}
                          className="w-full h-full"
                        >
                          Your browser does not support the video tag.
                        </video>
                      </div>
                      {/* Video info */}
                      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                        <p className="text-sm font-medium text-gray-700 truncate" title={video.docName}>
                          {video.docName}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">Click to open in new tab</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}