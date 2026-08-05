import React, { useState, useRef, useEffect } from 'react';
import { X, Upload, Download, Trash2, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, FileText, Image as ImageIcon, Film, CheckSquare, Loader2, AlertCircle, CheckCircle, XCircle, CloudUpload, FolderOpen, Brain, MessageSquare } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { fileSystemService } from '../../services/file-system-service';
import { useAppSelector } from '../../store/hooks';

interface SurveyWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'upload-media' | 'documents' | 'ai-media' | 'remarks';

interface MediaItem {
  name: string;
  type: 'image' | 'video' | 'pdf';
  url: string;
  uuid: string;
  uploadType: string;
}

interface UploadedFile {
  imgUuid?: string;
  imgName?: string;
  imgType?: string;
  imgTime?: string;
  imgUploadTime?: string;
  videoUUID?: string;
  videoName?: string;
  videoType?: string;
  videoUploadTime?: string;
  docUuid?: string;
  docName?: string;
  docType?: string;
  docUploadTime?: string;
}

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

interface ConfirmDialog {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function SurveyWizardModal({ isOpen, onClose }: SurveyWizardModalProps) {
  console.log('[SurveyWizardModal] Rendered with isOpen:', isOpen);

  const navigate = useNavigate();
  const { refNo } = useParams<{ refNo: string }>();

  console.log('[SurveyWizardModal] refNo from URL:', refNo);

  // Redux state
  const selectedCaseData = useAppSelector((state) => state.cases.selectedCaseData);
  const userLoginInfo = useAppSelector((state) => state.user.userLoginInfo);

  // Extract required values
  const referenceNo = selectedCaseData?.referenceNo || '';
  const insurenceGenId = selectedCaseData?.insuranceClaimId?.toString() || '';
  const companyGenId = selectedCaseData?.companyGenId || userLoginInfo?.companyGenId || '';
  const vehicleNumber = selectedCaseData?.vehicleNo || '';

  // Tab state
  const [activeTab, setActiveTab] = useState<TabType>('upload-media');

  // File selection state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Media items state
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [documentItems, setDocumentItems] = useState<MediaItem[]>([]);
  const [aiMediaItems, setAiMediaItems] = useState<MediaItem[]>([]);

  // View state
  const [viewImages, setViewImages] = useState(false);
  const [viewDocuments, setViewDocuments] = useState(false);
  const [viewAiImages, setViewAiImages] = useState(false);

  // Selection state
  const [selectedMediaItems, setSelectedMediaItems] = useState<MediaItem[]>([]);

  // Pagination state
  const [pageImages, setPageImages] = useState(0);
  const [pageDocuments, setPageDocuments] = useState(0);
  const [hasMoreImages, setHasMoreImages] = useState(false);
  const [hasMoreDocuments, setHasMoreDocuments] = useState(false);
  const pageSize = 10;

  // Uploaded files tracking
  const [uploadedImages, setUploadedImages] = useState<UploadedFile[]>([]);
  const [uploadedVideos, setUploadedVideos] = useState<UploadedFile[]>([]);
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadedFile[]>([]);

  // Modal state for viewing media
  const [modalMedia, setModalMedia] = useState<MediaItem | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Remarks state
  const [remarks, setRemarks] = useState('');

  // Loading states
  const [isFetchingImages, setIsFetchingImages] = useState(false);
  const [isFetchingDocuments, setIsFetchingDocuments] = useState(false);
  const [isFetchingAiMedia, setIsFetchingAiMedia] = useState(false);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  // Toast notifications
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Confirm dialog
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialog>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    onCancel: () => {},
  });

  // File input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  console.log('[SurveyWizardModal] State:', {
    referenceNo,
    insurenceGenId,
    companyGenId,
    activeTab,
    selectedFiles: selectedFiles.length,
    mediaItems: mediaItems.length,
  });

  // Toast functions
  const showToast = (type: 'success' | 'error' | 'warning' | 'info', message: string) => {
    console.log(`[SurveyWizardModal] Showing toast - ${type}:`, message);
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  const removeToast = (id: string) => {
    console.log('[SurveyWizardModal] Removing toast:', id);
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Confirm dialog function
  const showConfirmDialog = (title: string, message: string): Promise<boolean> => {
    console.log('[SurveyWizardModal] Showing confirm dialog:', title);
    return new Promise((resolve) => {
      setConfirmDialog({
        isOpen: true,
        title,
        message,
        onConfirm: () => {
          console.log('[SurveyWizardModal] Confirm dialog - confirmed');
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
          resolve(true);
        },
        onCancel: () => {
          console.log('[SurveyWizardModal] Confirm dialog - cancelled');
          setConfirmDialog(prev => ({ ...prev, isOpen: false }));
          resolve(false);
        },
      });
    });
  };

  if (!isOpen) {
    console.log('[SurveyWizardModal] Modal is closed, returning null');
    return null;
  }

  // File selection handler
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('[SurveyWizardModal] handleFileSelect called');
    const files = event.target.files;
    if (files && files.length > 0) {
      const fileArray = Array.from(files);
      console.log('[SurveyWizardModal] Files selected:', fileArray.length);
      setSelectedFiles(fileArray);
      showToast('info', `${fileArray.length} file(s) selected`);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Remove file from selection
  const handleRemoveFile = (fileToRemove: File) => {
    console.log('[SurveyWizardModal] Removing file:', fileToRemove.name);
    setSelectedFiles(prev => prev.filter(file => file !== fileToRemove));
  };

  // Upload and submit media
  const handleSubmitMedia = async (uploadType: 'images' | 'document') => {
    console.log('[SurveyWizardModal] handleSubmitMedia called with type:', uploadType);
    
    if (selectedFiles.length === 0) {
      showToast('warning', 'Please select files to upload');
      return;
    }

    setIsUploading(true);
    setGlobalLoading(true);
    setLoadingMessage(`Uploading ${selectedFiles.length} file(s)...`);

    try {
      const uploadPromises = selectedFiles.map(async (file, index) => {
        console.log('[SurveyWizardModal] Uploading file:', file.name);
        setLoadingMessage(`Uploading file ${index + 1} of ${selectedFiles.length}...`);
        
        const response = await fileSystemService.saveFileSystemData(
          file,
          uploadType,
          referenceNo
        );

        const now = new Date().toISOString();
        const extension = file.name.split('.').pop()?.toLowerCase() || '';

        if (file.type.startsWith('image')) {
          setUploadedImages(prev => [...prev, {
            imgUuid: response.uuid,
            imgName: response.uuid,
            imgType: extension,
            imgUploadTime: now,
            imgTime: now,
          }]);
        } else if (file.type.startsWith('video')) {
          setUploadedVideos(prev => [...prev, {
            videoUUID: response.uuid,
            videoName: response.uuid,
            videoType: extension,
            videoUploadTime: now,
          }]);
        } else {
          setUploadedDocuments(prev => [...prev, {
            docUuid: response.uuid,
            docName: response.uuid,
            docType: extension,
            docUploadTime: now,
          }]);
        }

        console.log('[SurveyWizardModal] File uploaded successfully:', response.uuid);
        return response;
      });

      await Promise.all(uploadPromises);

      setLoadingMessage('Finalizing upload...');

      const payload = {
        vehicleNumber,
        insurenceGenId,
        referenceNo,
        companyGenId,
        applicationType: "cattle",
        images: uploadedImages,
        video: uploadedVideos,
        documents: uploadedDocuments,
        action: 'submit',
      };

      console.log('[SurveyWizardModal] Submitting metadata:', payload);
      await fileSystemService.uploadMediaFile(payload);

      showToast('success', `Successfully uploaded ${selectedFiles.length} file(s)!`);
      setSelectedFiles([]);
      setUploadedImages([]);
      setUploadedVideos([]);
      setUploadedDocuments([]);

      if (uploadType === 'images') {
        fetchMediaFiles('images', false);
      } else {
        fetchMediaFiles('document', false);
      }
    } catch (error) {
      console.error('[SurveyWizardModal] Error uploading files:', error);
      showToast('error', 'Failed to upload files. Please try again.');
    } finally {
      setIsUploading(false);
      setGlobalLoading(false);
      setLoadingMessage('');
    }
  };

  // Fetch media files
  const fetchMediaFiles = async (type: 'images' | 'document', loadMore: boolean) => {
    console.log('[SurveyWizardModal] fetchMediaFiles called with type:', type, 'loadMore:', loadMore);

    const isImages = type === 'images';
    const currentPage = isImages ? pageImages : pageDocuments;
    const setLoading = isImages ? setIsFetchingImages : setIsFetchingDocuments;
    const setView = isImages ? setViewImages : setViewDocuments;
    const setPage = isImages ? setPageImages : setPageDocuments;
    const setHasMore = isImages ? setHasMoreImages : setHasMoreDocuments;
    const setItems = isImages ? setMediaItems : setDocumentItems;

    setLoading(true);
    setView(true);

    if (!loadMore) {
      setPage(0);
      setItems([]);
      setGlobalLoading(true);
      setLoadingMessage(`Fetching ${isImages ? 'images/videos' : 'documents'}...`);
    }

    try {
      const response = await fileSystemService.getFileSystemData({
        referenceNo,
        type,
        page: loadMore ? currentPage : 0,
        size: pageSize,
      });

      console.log('[SurveyWizardModal] Fetched media files:', response);

      if (response.data && response.data.length > 0) {
        const newItems: MediaItem[] = response.data.map((doc) => {
          const mimeType = doc.fileType || `application/${doc.docType}`;
          const dataURL = `data:${mimeType};base64,${doc.base64Data}`;

          let itemType: 'image' | 'video' | 'pdf' = 'image';
          if (mimeType.startsWith('video/')) {
            itemType = 'video';
          } else if (mimeType === 'application/pdf') {
            itemType = 'pdf';
          }

          return {
            name: doc.docName,
            type: itemType,
            url: dataURL,
            uuid: doc.docUuid,
            uploadType: doc.uploadType,
          };
        });

        setItems(prev => loadMore ? [...prev, ...newItems] : newItems);
        setPage(prev => prev + 1);
        setHasMore(response.data.length === pageSize);
        
        if (!loadMore) {
          showToast('success', `Loaded ${newItems.length} ${isImages ? 'media file(s)' : 'document(s)'}`);
        }
      } else {
        setHasMore(false);
        if (!loadMore) {
          showToast('info', `No ${isImages ? 'media files' : 'documents'} found`);
        }
      }
    } catch (error) {
      console.error('[SurveyWizardModal] Error fetching media files:', error);
      showToast('error', 'Failed to fetch files. Please try again.');
    } finally {
      setLoading(false);
      setGlobalLoading(false);
      setLoadingMessage('');
    }
  };

  // Fetch AI processed media
  const fetchAiMediaFiles = async () => {
    console.log('[SurveyWizardModal] fetchAiMediaFiles called');
    
    setIsFetchingAiMedia(true);
    setViewAiImages(!viewAiImages);

    if (viewAiImages) {
      setAiMediaItems([]);
      setIsFetchingAiMedia(false);
      return;
    }

    setGlobalLoading(true);
    setLoadingMessage('Fetching AI processed media...');

    try {
      const response = await fileSystemService.getAIProcessedDetails({
        insuranceGenId: insurenceGenId,
      });

      console.log('[SurveyWizardModal] AI processed details:', response);

      if (response.data?.componentDetails && response.data.componentDetails.length > 0) {
        const items: MediaItem[] = [];
        const totalImages = response.data.componentDetails.reduce((sum, comp) => sum + comp.images.length, 0);
        let processedCount = 0;

        for (const component of response.data.componentDetails) {
          for (const imageUuid of component.images) {
            try {
              processedCount++;
              setLoadingMessage(`Loading AI image ${processedCount} of ${totalImages}...`);
              
              const imageResponse = await fileSystemService.getFileRestore({
                uuid: imageUuid,
                referenceNo,
                uploadType: 'aiResources',
              });

              const url = `data:image/png;base64,${imageResponse.data.base64Data}`;
              items.push({
                name: component.name,
                type: 'image',
                url,
                uuid: imageUuid,
                uploadType: 'aiResources',
              });
            } catch (error) {
              console.error('[SurveyWizardModal] Error fetching AI image:', imageUuid, error);
            }
          }
        }

        setAiMediaItems(items);
        showToast('success', `Loaded ${items.length} AI processed image(s)`);
      } else {
        showToast('info', 'No AI processed media found');
      }
    } catch (error) {
      console.error('[SurveyWizardModal] Error fetching AI media:', error);
      showToast('error', 'Failed to fetch AI processed media. Please try again.');
    } finally {
      setIsFetchingAiMedia(false);
      setGlobalLoading(false);
      setLoadingMessage('');
    }
  };

  // Toggle media selection
  const toggleMediaSelection = (item: MediaItem) => {
    setSelectedMediaItems(prev => {
      const isSelected = prev.some(selected => selected.uuid === item.uuid);
      if (isSelected) {
        return prev.filter(selected => selected.uuid !== item.uuid);
      } else {
        return [...prev, item];
      }
    });
  };

  // Select all images
  const selectAllImages = () => {
    const allImages = mediaItems.filter(item => item.type === 'image');
    setSelectedMediaItems(allImages);
    showToast('info', `Selected ${allImages.length} image(s)`);
  };

  // Select all documents
  const selectAllDocuments = () => {
    setSelectedMediaItems(documentItems);
    showToast('info', `Selected ${documentItems.length} document(s)`);
  };

  // Unselect all
  const unselectAll = () => {
    setSelectedMediaItems([]);
    showToast('info', 'All items unselected');
  };

  // Download media
  const downloadMedia = (item: MediaItem) => {
    console.log('[SurveyWizardModal] Downloading media:', item.name);
    
    fetch(item.url)
      .then(response => response.blob())
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = item.name;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
        showToast('success', `Downloading ${item.name}`);
      })
      .catch(error => {
        console.error('[SurveyWizardModal] Download failed:', error);
        showToast('error', 'Download failed. Please try again.');
      });
  };

  // Download selected media
  const downloadSelectedMedia = () => {
    console.log('[SurveyWizardModal] Downloading selected media:', selectedMediaItems.length);
    showToast('info', `Downloading ${selectedMediaItems.length} file(s)...`);
    selectedMediaItems.forEach((item, index) => {
      setTimeout(() => downloadMedia(item), index * 100);
    });
  };

  // Delete media
  const deleteMedia = async (uuid: string, itemName: string) => {
    console.log('[SurveyWizardModal] Deleting media:', uuid);
    
    const confirmed = await showConfirmDialog(
      'Delete File',
      `Are you sure you want to delete "${itemName}"? This action cannot be undone.`
    );
    
    if (!confirmed) return;

    setGlobalLoading(true);
    setLoadingMessage('Deleting file...');

    try {
      await fileSystemService.deleteMediaFile({ docUuid: uuid });
      console.log('[SurveyWizardModal] Media deleted successfully');
      
      setMediaItems(prev => prev.filter(item => item.uuid !== uuid));
      setDocumentItems(prev => prev.filter(item => item.uuid !== uuid));
      setAiMediaItems(prev => prev.filter(item => item.uuid !== uuid));
      
      showToast('success', 'File deleted successfully');
    } catch (error) {
      console.error('[SurveyWizardModal] Error deleting media:', error);
      showToast('error', 'Failed to delete file. Please try again.');
    } finally {
      setGlobalLoading(false);
      setLoadingMessage('');
    }
  };

  // Open media in modal
  const openMediaModal = (item: MediaItem) => {
    console.log('[SurveyWizardModal] Opening media modal:', item.name);
    setModalMedia(item);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  // Close media modal
  const closeMediaModal = () => {
    console.log('[SurveyWizardModal] Closing media modal');
    setModalMedia(null);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  // Zoom handlers
  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
  };

  // Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Navigate images in modal
  const currentItems = activeTab === 'upload-media' ? mediaItems : activeTab === 'documents' ? documentItems : aiMediaItems;
  const currentIndex = currentItems.findIndex(item => item.uuid === modalMedia?.uuid);

  const handlePreviousImage = () => {
    if (currentIndex > 0) {
      openMediaModal(currentItems[currentIndex - 1]);
    }
  };

  const handleNextImage = () => {
    if (currentIndex < currentItems.length - 1) {
      openMediaModal(currentItems[currentIndex + 1]);
    }
  };

  return (
    <>
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-[70] space-y-2 max-w-md">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`flex items-start gap-3 p-4 rounded-lg shadow-lg backdrop-blur-sm animate-in slide-in-from-right duration-300 ${
              toast.type === 'success' ? 'bg-green-500/90 text-white' :
              toast.type === 'error' ? 'bg-red-500/90 text-white' :
              toast.type === 'warning' ? 'bg-yellow-500/90 text-white' :
              'bg-blue-500/90 text-white'
            }`}
          >
            {toast.type === 'success' && <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />}
            {toast.type === 'error' && <XCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />}
            {toast.type === 'warning' && <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />}
            {toast.type === 'info' && <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />}
            <div className="flex-1">
              <p className="text-sm font-medium">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Confirm Dialog */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-red-500 to-orange-500 px-6 py-4">
              <h3 className="text-lg font-semibold text-white">{confirmDialog.title}</h3>
            </div>
            <div className="p-6">
              <p className="text-gray-700 dark:text-gray-300">{confirmDialog.message}</p>
            </div>
            <div className="bg-gray-50 dark:bg-slate-900 px-6 py-4 flex justify-end gap-3">
              <button
                onClick={confirmDialog.onCancel}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Loading Overlay */}
      {globalLoading && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-8 max-w-sm w-full mx-4 animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
                <div className="absolute inset-0 h-12 w-12 border-4 border-indigo-200 dark:border-indigo-900 rounded-full"></div>
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-gray-900 dark:text-white mb-1">Processing...</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{loadingMessage}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="relative w-full max-w-5xl bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-200 dark:border-slate-700 overflow-hidden flex flex-col h-[90vh] max-h-[800px] animate-in zoom-in-95 duration-200">
          
          {/* Header */}
          <header className="bg-indigo-600 px-6 py-4 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-2 rounded-lg text-white">
                <ImageIcon className="h-6 w-6" />
              </div>
              <div className="text-white">
                <h1 className="text-lg font-bold leading-tight">Survey Wizard</h1>
                <p className="text-xs text-white/80 font-medium">Media Management System</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  console.log('[SurveyWizardModal] Move to Photo Wizard clicked');
                  console.log('[SurveyWizardModal] Navigating to /motor/photoWizard/' + refNo);
                  showToast('info', 'Navigating to Photo Wizard...');
                  onClose();
                  navigate(`/motor/photoWizard/${refNo}`);
                }}
                className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors border border-white/10"
              >
                <Film className="h-4 w-4" />
                <span>Move to Photo Wizard</span>
              </button>
              <button
                onClick={onClose}
                className="text-white hover:bg-white/10 p-2 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </header>

          {/* Tab Navigation */}
          <div className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 flex items-center gap-6 shrink-0 overflow-x-auto">
            <button
              onClick={() => setActiveTab('upload-media')}
              className={`py-4 px-2 text-sm flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'upload-media'
                  ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 font-semibold'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 font-medium'
              }`}
            >
              <CloudUpload className="h-4 w-4" />
              Upload Media
            </button>
            <button
              onClick={() => setActiveTab('documents')}
              className={`py-4 px-2 text-sm flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'documents'
                  ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 font-semibold'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 font-medium'
              }`}
            >
              <FileText className="h-4 w-4" />
              Documents
            </button>
            <button
              onClick={() => setActiveTab('ai-media')}
              className={`py-4 px-2 text-sm flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'ai-media'
                  ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 font-semibold'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 font-medium'
              }`}
            >
              <Brain className="h-4 w-4" />
              AI Processed
            </button>
            <button
              onClick={() => setActiveTab('remarks')}
              className={`py-4 px-2 text-sm flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === 'remarks'
                  ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400 font-semibold'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 font-medium'
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              Remarks
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-[#0f172a] space-y-6">
            
            {/* Upload Media Tab */}
            {activeTab === 'upload-media' && (
              <div className="space-y-6">
                {/* Upload Section */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 border-b border-indigo-100 dark:border-indigo-800/30 px-6 py-4 flex items-center gap-3">
                    <CloudUpload className="text-indigo-600 dark:text-indigo-400 h-5 w-5" />
                    <h2 className="text-gray-900 dark:text-white font-semibold">Upload Images & Videos</h2>
                  </div>
                  <div className="p-8">
                    <div className="flex flex-wrap gap-4">
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        id="media-file-input"
                      />
                      <label
                        htmlFor="media-file-input"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg shadow-sm font-medium flex items-center gap-2 transition-all transform active:scale-95 cursor-pointer"
                      >
                        <Upload className="h-4 w-4" />
                        Choose Files
                      </label>
                      <button
                        onClick={() => handleSubmitMedia('images')}
                        disabled={selectedFiles.length === 0 || isUploading}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-lg shadow-sm font-medium flex items-center gap-2 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Submit Media
                      </button>
                    </div>

                    {selectedFiles.length > 0 && (
                      <div className="mt-6 space-y-2">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                            Files Selected: {selectedFiles.length}
                          </h4>
                          <button
                            onClick={() => setSelectedFiles([])}
                            className="text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium"
                          >
                            Clear All
                          </button>
                        </div>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {selectedFiles.map((file, index) => (
                            <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-slate-700 rounded-lg px-4 py-3">
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{file.name}</span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                                  {(file.size / 1024 / 1024).toFixed(2)} MB
                                </span>
                              </div>
                              <button
                                onClick={() => handleRemoveFile(file)}
                                className="ml-3 p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center bg-gray-50 dark:bg-gray-800/50 hover:border-indigo-400 transition-colors">
                      <CloudUpload className="mx-auto text-gray-400 h-10 w-10 mb-2" />
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Or drag and drop files here to upload</p>
                    </div>
                  </div>
                </div>

                {/* Media Gallery */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                  <div className="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-800/30 px-6 py-4 flex items-center gap-3">
                    <FolderOpen className="text-blue-600 dark:text-blue-400 h-5 w-5" />
                    <h2 className="text-gray-900 dark:text-white font-semibold">Media Gallery</h2>
                  </div>
                  <div className="p-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                      <button
                        onClick={() => fetchMediaFiles('images', false)}
                        disabled={isFetchingImages}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg shadow-sm font-medium flex items-center gap-2 w-fit transition-all transform active:scale-95 disabled:opacity-50"
                      >
                        <Download className="h-4 w-4" />
                        Fetch Media
                      </button>
                      <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        <span>{mediaItems.length > 0 ? `${mediaItems.length} media file(s) loaded` : 'No media currently loaded from server'}</span>
                      </div>
                    </div>
                    
                    {mediaItems.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {mediaItems.map((item) => (
                          <div
                            key={item.uuid}
                            className="group relative aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                            onClick={() => openMediaModal(item)}
                          >
                            {item.type === 'image' && (
                              <img
                                src={item.url}
                                alt={item.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                            )}
                            {item.type === 'video' && (
                              <video
                                src={item.url}
                                className="w-full h-full object-cover"
                              />
                            )}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  downloadMedia(item);
                                }}
                                className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                              >
                                <Download className="h-4 w-4 text-white" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteMedia(item.uuid, item.name);
                                }}
                                className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                              >
                                <Trash2 className="h-4 w-4 text-white" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {hasMoreImages && (
                      <button
                        onClick={() => fetchMediaFiles('images', true)}
                        className="mt-6 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                      >
                        Load More
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Documents Tab */}
            {activeTab === 'documents' && (
              <div className="space-y-6">
                {/* Upload Section */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 border-b border-indigo-100 dark:border-indigo-800/30 px-6 py-4 flex items-center gap-3">
                    <CloudUpload className="text-indigo-600 dark:text-indigo-400 h-5 w-5" />
                    <h2 className="text-gray-900 dark:text-white font-semibold">Upload Documents</h2>
                  </div>
                  <div className="p-8">
                    <div className="flex flex-wrap gap-4">
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileSelect}
                        className="hidden"
                        id="doc-file-input"
                      />
                      <label
                        htmlFor="doc-file-input"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg shadow-sm font-medium flex items-center gap-2 transition-all transform active:scale-95 cursor-pointer"
                      >
                        <Upload className="h-4 w-4" />
                        Choose Files
                      </label>
                      <button
                        onClick={() => handleSubmitMedia('document')}
                        disabled={selectedFiles.length === 0 || isUploading}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-lg shadow-sm font-medium flex items-center gap-2 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Submit Documents
                      </button>
                    </div>

                    {selectedFiles.length > 0 && (
                      <div className="mt-6 space-y-2">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                            Files Selected: {selectedFiles.length}
                          </h4>
                          <button
                            onClick={() => setSelectedFiles([])}
                            className="text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium"
                          >
                            Clear All
                          </button>
                        </div>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {selectedFiles.map((file, index) => (
                            <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-slate-700 rounded-lg px-4 py-3">
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{file.name}</span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                                  {(file.size / 1024 / 1024).toFixed(2)} MB
                                </span>
                              </div>
                              <button
                                onClick={() => handleRemoveFile(file)}
                                className="ml-3 p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center bg-gray-50 dark:bg-gray-800/50 hover:border-indigo-400 transition-colors">
                      <CloudUpload className="mx-auto text-gray-400 h-10 w-10 mb-2" />
                      <p className="text-gray-500 dark:text-gray-400 text-sm">Or drag and drop files here to upload</p>
                    </div>
                  </div>
                </div>

                {/* Documents Gallery */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                  <div className="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-800/30 px-6 py-4 flex items-center gap-3">
                    <FolderOpen className="text-blue-600 dark:text-blue-400 h-5 w-5" />
                    <h2 className="text-gray-900 dark:text-white font-semibold">Document Gallery</h2>
                  </div>
                  <div className="p-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                      <button
                        onClick={() => fetchMediaFiles('document', false)}
                        disabled={isFetchingDocuments}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg shadow-sm font-medium flex items-center gap-2 w-fit transition-all transform active:scale-95 disabled:opacity-50"
                      >
                        <Download className="h-4 w-4" />
                        Fetch Documents
                      </button>
                      <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        <span>{documentItems.length > 0 ? `${documentItems.length} document(s) loaded` : 'No documents currently loaded from server'}</span>
                      </div>
                    </div>
                    
                    {documentItems.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {documentItems.map((item) => (
                          <div
                            key={item.uuid}
                            className="group relative aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow flex items-center justify-center"
                            onClick={() => openMediaModal(item)}
                          >
                            <FileText className="h-16 w-16 text-gray-400" />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  downloadMedia(item);
                                }}
                                className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                              >
                                <Download className="h-4 w-4 text-white" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteMedia(item.uuid, item.name);
                                }}
                                className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                              >
                                <Trash2 className="h-4 w-4 text-white" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {hasMoreDocuments && (
                      <button
                        onClick={() => fetchMediaFiles('document', true)}
                        className="mt-6 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                      >
                        Load More
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* AI Processed Tab */}
            {activeTab === 'ai-media' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                  <div className="bg-purple-50 dark:bg-purple-900/20 border-b border-purple-100 dark:border-purple-800/30 px-6 py-4 flex items-center gap-3">
                    <Brain className="text-purple-600 dark:text-purple-400 h-5 w-5" />
                    <h2 className="text-gray-900 dark:text-white font-semibold">AI Processed Media</h2>
                  </div>
                  <div className="p-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                      <button
                        onClick={fetchAiMediaFiles}
                        disabled={isFetchingAiMedia}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-lg shadow-sm font-medium flex items-center gap-2 w-fit transition-all transform active:scale-95 disabled:opacity-50"
                      >
                        <Download className="h-4 w-4" />
                        Fetch AI Media
                      </button>
                      <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        <span>{aiMediaItems.length > 0 ? `${aiMediaItems.length} AI processed image(s) loaded` : 'No AI processed media loaded'}</span>
                      </div>
                    </div>
                    
                    {aiMediaItems.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {aiMediaItems.map((item) => (
                          <div
                            key={item.uuid}
                            className="group relative aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                            onClick={() => openMediaModal(item)}
                          >
                            <img
                              src={item.url}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  downloadMedia(item);
                                }}
                                className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                              >
                                <Download className="h-4 w-4 text-white" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Remarks Tab */}
            {activeTab === 'remarks' && (
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="bg-orange-50 dark:bg-orange-900/20 border-b border-orange-100 dark:border-orange-800/30 px-6 py-4 flex items-center gap-3">
                  <MessageSquare className="text-orange-600 dark:text-orange-400 h-5 w-5" />
                  <h2 className="text-gray-900 dark:text-white font-semibold">Remarks</h2>
                </div>
                <div className="p-8">
                  <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Add your remarks here..."
                    rows={8}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 resize-none"
                  />
                  <button
                    onClick={() => {
                      console.log('[SurveyWizardModal] Saving remarks:', remarks);
                      showToast('success', 'Remarks saved successfully');
                    }}
                    className="mt-4 bg-orange-600 hover:bg-orange-700 text-white px-6 py-2.5 rounded-lg shadow-sm font-medium flex items-center gap-2 transition-all transform active:scale-95"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Save Remarks
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700 px-6 py-3 flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 shrink-0">
            <div>System Ready</div>
            <div>v2.4.0</div>
          </div>
        </div>
      </div>

      {/* Media Viewer Modal */}
      {modalMedia && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
          <div className="relative max-w-7xl w-full h-full flex flex-col">
            {/* Viewer Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-medium">{modalMedia.name}</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleZoomOut}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white"
                >
                  <ZoomOut className="h-5 w-5" />
                </button>
                <button
                  onClick={handleZoomIn}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white"
                >
                  <ZoomIn className="h-5 w-5" />
                </button>
                <button
                  onClick={() => downloadMedia(modalMedia)}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white"
                >
                  <Download className="h-5 w-5" />
                </button>
                <button
                  onClick={closeMediaModal}
                  className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Viewer Content */}
            <div
              className="flex-1 flex items-center justify-center overflow-hidden rounded-lg"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {modalMedia.type === 'image' && (
                <img
                  src={modalMedia.url}
                  alt={modalMedia.name}
                  className="max-w-full max-h-full object-contain transition-transform"
                  style={{
                    transform: `scale(${zoomLevel}) translate(${position.x}px, ${position.y}px)`,
                    cursor: zoomLevel > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
                  }}
                />
              )}
              {modalMedia.type === 'video' && (
                <video
                  src={modalMedia.url}
                  controls
                  className="max-w-full max-h-full"
                  style={{
                    transform: `scale(${zoomLevel})`,
                  }}
                />
              )}
              {modalMedia.type === 'pdf' && (
                <iframe
                  src={modalMedia.url}
                  className="w-full h-full"
                  title={modalMedia.name}
                />
              )}
            </div>

            {/* Navigation Arrows */}
            {currentIndex > 0 && (
              <button
                onClick={handlePreviousImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}
            {currentIndex < currentItems.length - 1 && (
              <button
                onClick={handleNextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors text-white"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}