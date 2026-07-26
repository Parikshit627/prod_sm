
import { X, Camera, FileText, Layers, Download, Send, Check, Image as ImageIcon, Copy } from 'lucide-react';
import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { saveSurveyData, generateViewerUrl } from './utils/surveyStorage';
import type { StoredPhoto, StoredDocument } from './utils/surveyStorage';
import type { GalleryItem } from '../../App';

interface ShareSliderProps {
  isOpen: boolean;
  onClose: () => void;
  photoSheetCount?: number;
  documentSheetCount?: number;
  totalPhotos?: number;
  totalDocuments?: number;
  surveyReference?: string;
  department?: string;
  photos?: GalleryItem[];
  documents?: GalleryItem[];
  droppedItems?: any[];
}

interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  initials: string;
}

export function ShareSlider({
  isOpen,
  onClose,
  photoSheetCount = 3,
  documentSheetCount = 2,
  totalPhotos = 24,
  totalDocuments = 8,
  surveyReference = 'SM0021/TASK/2025-26/00001',
  department = 'Engineering',
  photos = [],
  documents = [],
  droppedItems = []
}: ShareSliderProps) {
  const [selectedSheets, setSelectedSheets] = useState<string[]>(['photo']);
  const [selectedMethod, setSelectedMethod] = useState<'whatsapp' | 'email' | 'download'>('download');
  const [selectedFormat, setSelectedFormat] = useState<'jpg' | 'pdf'>('jpg');
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [recipientInput, setRecipientInput] = useState('');
  const [message, setMessage] = useState(`Survey Reference: ${surveyReference}`);
  const [showProgress, setShowProgress] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successTitle, setSuccessTitle] = useState('Success!');
  const [successText, setSuccessText] = useState('Operation completed successfully.');
  const [surveyId, setSurveyId] = useState<string | null>(null);
  const [viewerUrl, setViewerUrl] = useState<string>('');

  // Publish survey data when slider opens
  useEffect(() => {
    if (isOpen && !surveyId) {
      try {
        // Convert gallery items to storage format
        const storedPhotos: StoredPhoto[] = photos.map(photo => ({
          id: photo.id,
          name: photo.name,
          imageUrl: photo.imageUrl,
          category: photo.category,
          customName: photo.customName
        }));

        const storedDocuments: StoredDocument[] = documents.map(doc => ({
          id: doc.id,
          name: doc.name,
          documentType: doc.documentType,
          imageUrl: doc.imageUrl,
          isPDF: doc.isPDF,
          customName: doc.customName
        }));

        // Save survey data to mock cloud storage
        const newSurveyId = saveSurveyData({
          surveyReference,
          department,
          photos: storedPhotos,
          documents: storedDocuments,
          metadata: {
            photoSheetCount,
            documentSheetCount,
            totalPhotos,
            totalDocuments
          }
        });

        setSurveyId(newSurveyId);
        const url = generateViewerUrl(newSurveyId);
        setViewerUrl(url);

        console.log('✅ Survey published successfully!');
        console.log('📱 Survey ID:', newSurveyId);
        console.log('🔗 Viewer URL:', url);
      } catch (error) {
        console.error('❌ Failed to publish survey:', error);
      }
    }
  }, [isOpen, surveyId, surveyReference, department, photos, documents, photoSheetCount, documentSheetCount, totalPhotos, totalDocuments]);

  // Debug: Log when slider opens/closes
  useEffect(() => {
    console.log('ShareSlider isOpen:', isOpen);
  }, [isOpen]);

  // TODO: Database Integration - Load from API
  const contacts: Contact[] = [
    { id: 'rajiv', name: 'Rajiv Chauhan', phone: '+91 98765 43210', email: 'rajiv@example.com', initials: 'RC' },
    { id: 'client', name: 'Client Office', phone: '+91 87654 32109', email: 'office@clientcompany.com', initials: 'CO' },
    { id: 'manager', name: 'Project Manager', phone: '+91 76543 21098', email: 'manager@company.com', initials: 'PM' }
  ];

  // Update recipient input when contacts are selected
  useEffect(() => {
    if (selectedContacts.length === 0) {
      setRecipientInput('');
      return;
    }

    if (selectedMethod === 'whatsapp') {
      const phones = selectedContacts.map(id => {
        const contact = contacts.find(c => c.id === id);
        return contact ? contact.phone : '';
      }).filter(phone => phone);
      setRecipientInput(phones.join(', '));
    } else if (selectedMethod === 'email') {
      const emails = selectedContacts.map(id => {
        const contact = contacts.find(c => c.id === id);
        return contact ? contact.email : '';
      }).filter(email => email);
      setRecipientInput(emails.join(', '));
    }
  }, [selectedContacts, selectedMethod]);

  // Handle sheet selection
  const handleSheetSelect = (sheet: string) => {
    if (sheet === 'combined') {
      setSelectedSheets(['combined']);
      setSelectedFormat('pdf'); // Combined is always PDF
    } else {
      let newSheets = [...selectedSheets];

      // Remove 'combined' if selecting individual sheets
      newSheets = newSheets.filter(s => s !== 'combined');

      if (newSheets.includes(sheet)) {
        if (newSheets.length > 1) {
          newSheets = newSheets.filter(s => s !== sheet);
        }
      } else {
        newSheets.push(sheet);
      }

      setSelectedSheets(newSheets);
    }
  };

  // Handle contact chip toggle
  const handleContactToggle = (contactId: string) => {
    if (selectedContacts.includes(contactId)) {
      setSelectedContacts(selectedContacts.filter(id => id !== contactId));
    } else {
      setSelectedContacts([...selectedContacts, contactId]);
    }
  };

  // Handle QR download
  const handleDownloadQR = () => {
    try {
      // Get the QR code SVG element
      const svg = document.querySelector('#qr-code-svg');
      if (!svg) {
        showSuccessMessage('QR Error', 'Failed to generate QR code');
        return;
      }

      // Serialize SVG to string
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svg);

      // Create blob from SVG string
      const blob = new Blob([svgString], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);

      // Create download link
      const link = document.createElement('a');
      link.href = url;
      link.download = `Survey-QR-${surveyId || 'code'}.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showSuccessMessage('QR Code Downloaded', 'QR code saved as SVG to your device');
    } catch (error) {
      console.error('Failed to download QR code:', error);
      showSuccessMessage('Download Failed', 'Could not save QR code');
    }
  };

  // Handle QR copy
  const handleCopyQR = async () => {
    try {
      // Copy URL to clipboard
      await navigator.clipboard.writeText(viewerUrl);
      showSuccessMessage('Link Copied', 'Survey viewer link copied to clipboard');
    } catch (error) {
      // Fallback for older browsers
      try {
        const textarea = document.createElement('textarea');
        textarea.value = viewerUrl;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showSuccessMessage('Link Copied', 'Survey viewer link copied to clipboard');
      } catch (fallbackError) {
        console.error('Failed to copy link:', fallbackError);
        showSuccessMessage('Copy Failed', 'Could not copy link to clipboard');
      }
    }
  };

  // Show success message
  const showSuccessMessage = (title: string, text: string) => {
    setSuccessTitle(title);
    setSuccessText(text);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  // Handle main action
  const handleAction = async () => {
    // Validation for recipient-based methods
    if ((selectedMethod === 'whatsapp' || selectedMethod === 'email') && !recipientInput.trim()) {
      alert(`Please enter a ${selectedMethod === 'whatsapp' ? 'phone number' : 'email address'}`);
      return;
    }

    // Show progress
    setShowProgress(true);

    // Simulate processing
    setTimeout(() => {
      setShowProgress(false);

      if (selectedMethod === 'download') {
        showSuccessMessage('Files Downloaded', `Your ${selectedFormat.toUpperCase()} files are ready`);
        // TODO: Database Integration - Trigger file download
      } else if (selectedMethod === 'whatsapp') {
        showSuccessMessage('Sent via WhatsApp', `Message sent to ${recipientInput}`);
        // TODO: Database Integration - Send via WhatsApp API
      } else if (selectedMethod === 'email') {
        showSuccessMessage('Email Sent', `Email sent to ${recipientInput}`);
        // TODO: Database Integration - Send via Email API
      }
    }, 1500);
  };

  // Get action button text and icon
  const getActionButton = () => {
    if (selectedMethod === 'download') {
      return { icon: <Download size={16} />, text: 'Download' };
    } else if (selectedMethod === 'whatsapp') {
      return { icon: <Send size={16} />, text: 'Send' };
    } else {
      return { icon: <Send size={16} />, text: 'Send' };
    }
  };

  const actionButton = getActionButton();

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 print:hidden transition-opacity backdrop-blur-sm z-[999]"
          onClick={onClose}
        />
      )}

      {/* Slider Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-[400px] bg-white shadow-2xl transform transition-transform duration-300 ease-out print:hidden flex flex-col z-[1000] ${isOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-br from-blue-900 to-blue-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* <img
              src={surveyMasterLogo}
              alt="SURVEYMASTER"
              className="h-8 w-auto"
            /> */}
            <h2 className="text-lg font-bold">Share Survey Sheets</h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-white/15 hover:bg-white/25 rounded-full flex items-center justify-center transition-all hover:rotate-90"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 bg-slate-50 relative">
          {/* Survey Reference */}
          <div className="bg-white rounded-lg px-3.5 py-3.5 mb-4 border border-slate-200">
            <div className="text-[11px] text-slate-500 uppercase tracking-wide mb-0.5">Survey Reference</div>
            <div className="text-[15px] font-semibold text-slate-900">{surveyReference}</div>
          </div>

          {/* QR Code Section - SEPARATED AND BIGGER */}
          <div className="bg-white rounded-lg p-4 mb-4 border border-slate-200">
            <h4 className="text-[13px] font-semibold text-slate-900 mb-2">Digital Access QR Code</h4>
            <p className="text-[11px] text-slate-600 leading-tight mb-3">Scan to view all photos & documents from database</p>

            {/* Bigger QR Code - Centered */}
            <div className="flex justify-center mb-3">
              <div className="w-[180px] h-[180px] bg-slate-100 rounded-lg border-2 border-slate-300 flex items-center justify-center shadow-sm">
                {/* QR Code SVG - Scaled Up */}
                <QRCodeSVG
                  id="qr-code-svg"
                  value={viewerUrl}
                  size={160}
                  level="H"
                  bgColor="#f8fafc"
                  fgColor="#1e293b"
                />
              </div>
            </div>

            {/* Action Buttons - Centered */}
            <div className="flex gap-2 justify-center">
              <button
                onClick={handleDownloadQR}
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg px-4 py-2 text-xs font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-md flex items-center gap-1.5"
              >
                <Download size={14} />
                Save QR
              </button>
              <button
                onClick={handleCopyQR}
                className="bg-gradient-to-r from-slate-600 to-slate-700 text-white rounded-lg px-4 py-2 text-xs font-semibold hover:from-slate-700 hover:to-slate-800 transition-all shadow-md flex items-center gap-1.5"
              >
                <Copy size={14} />
                Copy QR
              </button>
            </div>
          </div>

          {/* Success Message */}
          {showSuccess && (
            <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 px-3 py-3 rounded-lg flex items-center gap-2.5 mb-4 animate-fadeIn">
              <div className="w-7 h-7 bg-emerald-500 text-white rounded-full flex items-center justify-center flex-shrink-0">
                <Check size={14} />
              </div>
              <div>
                <h4 className="text-[13px] font-semibold">{successTitle}</h4>
                <p className="text-[11px] opacity-90">{successText}</p>
              </div>
            </div>
          )}

          {/* Sheet Selection */}
          <div className="mb-4.5">
            <div className="flex items-center gap-1.5 mb-2.5 text-[13px] font-semibold text-slate-900">
              <Layers size={12} className="text-blue-600" />
              Select Sheets to Share
            </div>
            <div className="space-y-2">
              {/* Photo Sheet */}
              <div
                onClick={() => handleSheetSelect('photo')}
                className={`bg-white rounded-lg px-3 py-3 border-2 transition-all cursor-pointer flex items-center gap-3 ${selectedSheets.includes('photo')
                  ? 'border-blue-900 bg-blue-50'
                  : 'border-slate-200 hover:border-blue-600'
                  }`}
              >
                <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-800 text-white rounded-md flex items-center justify-center flex-shrink-0">
                  <Camera size={14} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-[13px] font-semibold text-slate-900">Photo Sheets</div>
                    <div className="bg-red-500 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                      {photoSheetCount}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-600">
                    <ImageIcon size={11} className="text-blue-600" />
                    <span>Photos: <strong>{totalPhotos}</strong></span>
                  </div>
                </div>
              </div>

              {/* Document Sheet */}
              <div
                onClick={() => handleSheetSelect('document')}
                className={`bg-white rounded-lg px-3 py-3 border-2 transition-all cursor-pointer flex items-center gap-3 ${selectedSheets.includes('document')
                  ? 'border-blue-900 bg-blue-50'
                  : 'border-slate-200 hover:border-blue-600'
                  }`}
              >
                <div className="w-9 h-9 bg-gradient-to-br from-emerald-600 to-green-800 text-white rounded-md flex items-center justify-center flex-shrink-0">
                  <FileText size={14} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-[13px] font-semibold text-slate-900">Document Sheets</div>
                    <div className="bg-red-500 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                      {documentSheetCount}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-600">
                    <FileText size={11} className="text-emerald-600" />
                    <span>Documents: <strong>{totalDocuments}</strong></span>
                  </div>
                </div>
              </div>

              {/* Combined Package */}
              <div
                onClick={() => handleSheetSelect('combined')}
                className={`bg-white rounded-lg px-3 py-3 border-2 transition-all cursor-pointer flex items-center gap-3 ${selectedSheets.includes('combined')
                  ? 'border-blue-900 bg-blue-50'
                  : 'border-slate-200 hover:border-blue-600'
                  }`}
              >
                <div className="w-9 h-9 bg-gradient-to-br from-purple-600 to-purple-800 text-white rounded-md flex items-center justify-center flex-shrink-0">
                  <Layers size={14} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-[13px] font-semibold text-slate-900">Combined Package</div>
                    <div className="bg-purple-600 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                      PDF
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-600">
                    <FileText size={11} className="text-purple-600" />
                    <span>Single PDF with all content</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Share Methods */}
          <div className="mb-4.5">
            <div className="flex items-center gap-1.5 mb-2.5 text-[13px] font-semibold text-slate-900">
              <Send size={12} className="text-blue-600" />
              Share Via
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {/* WhatsApp */}
              <div
                onClick={() => setSelectedMethod('whatsapp')}
                className={`flex flex-col items-center gap-1.5 px-2 py-3 rounded-lg border-2 transition-all cursor-pointer ${selectedMethod === 'whatsapp'
                  ? 'border-blue-900 bg-blue-50'
                  : 'border-slate-200 bg-white hover:border-blue-600'
                  }`}
              >
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-700 text-white rounded-lg flex items-center justify-center">
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </div>
                <div className="text-[12px] font-semibold text-slate-900 text-center">WhatsApp</div>
              </div>

              {/* Email */}
              <div
                onClick={() => setSelectedMethod('email')}
                className={`flex flex-col items-center gap-1.5 px-2 py-3 rounded-lg border-2 transition-all cursor-pointer ${selectedMethod === 'email'
                  ? 'border-blue-900 bg-blue-50'
                  : 'border-slate-200 bg-white hover:border-blue-600'
                  }`}
              >
                <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-700 text-white rounded-lg flex items-center justify-center">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="text-[12px] font-semibold text-slate-900 text-center">Email</div>
              </div>

              {/* Download */}
              <div
                onClick={() => setSelectedMethod('download')}
                className={`flex flex-col items-center gap-1.5 px-2 py-3 rounded-lg border-2 transition-all cursor-pointer ${selectedMethod === 'download'
                  ? 'border-blue-900 bg-blue-50'
                  : 'border-slate-200 bg-white hover:border-blue-600'
                  }`}
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-lg flex items-center justify-center">
                  <Download size={14} />
                </div>
                <div className="text-[12px] font-semibold text-slate-900 text-center">Download</div>
              </div>
            </div>
          </div>

          {/* Format Selection (only for download) */}
          {selectedMethod === 'download' && (
            <div className="mb-4.5">
              <div className="flex items-center gap-1.5 mb-2.5 text-[13px] font-semibold text-slate-900">
                <FileText size={12} className="text-blue-600" />
                Download Format
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {/* JPG Format */}
                <div
                  onClick={() => !selectedSheets.includes('combined') && setSelectedFormat('jpg')}
                  className={`flex items-center gap-2 px-2.5 py-2.5 rounded-lg border-2 transition-all ${selectedSheets.includes('combined')
                    ? 'opacity-50 cursor-not-allowed border-slate-200 bg-slate-50'
                    : `cursor-pointer ${selectedFormat === 'jpg'
                      ? 'border-blue-900 bg-blue-50'
                      : 'border-slate-200 bg-white hover:border-blue-600'
                    }`
                    }`}
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-amber-700 text-white rounded-md flex items-center justify-center flex-shrink-0">
                    <ImageIcon size={14} />
                  </div>
                  <div>
                    <h4 className="text-[12px] font-semibold text-slate-900">JPG Images</h4>
                    <p className="text-[10px] text-slate-600">High quality in ZIP</p>
                  </div>
                </div>

                {/* PDF Format */}
                <div
                  onClick={() => setSelectedFormat('pdf')}
                  className={`flex items-center gap-2 px-2.5 py-2.5 rounded-lg border-2 transition-all cursor-pointer ${selectedFormat === 'pdf'
                    ? 'border-blue-900 bg-blue-50'
                    : 'border-slate-200 bg-white hover:border-blue-600'
                    }`}
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-700 text-white rounded-md flex items-center justify-center flex-shrink-0">
                    <FileText size={14} />
                  </div>
                  <div>
                    <h4 className="text-[12px] font-semibold text-slate-900">PDF Document</h4>
                    <p className="text-[10px] text-slate-600">Professional layout</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recipient Section (for WhatsApp/Email) */}
          {(selectedMethod === 'whatsapp' || selectedMethod === 'email') && (
            <div className="mb-4.5">
              <div className="flex items-center gap-1.5 mb-2.5 text-[13px] font-semibold text-slate-900">
                <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Recipient Details
              </div>
              <div className="bg-white rounded-lg px-3.5 py-3.5 border border-slate-200">
                <div className="mb-3">
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">
                    {selectedMethod === 'whatsapp' ? 'Phone Number' : 'Email Address'}
                  </label>
                  <input
                    type={selectedMethod === 'whatsapp' ? 'tel' : 'email'}
                    value={recipientInput}
                    onChange={(e) => setRecipientInput(e.target.value)}
                    placeholder={selectedMethod === 'whatsapp' ? '+91 98765 43210' : 'recipient@example.com'}
                    className="w-full px-2.5 py-2 border border-slate-300 rounded-md text-[12px] focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
                  />
                </div>

                <div className="mb-3">
                  <label className="block text-[12px] font-medium text-slate-700 mb-1">Message</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-2.5 py-2 border border-slate-300 rounded-md text-[12px] focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all resize-none"
                    rows={3}
                  />
                </div>

                {/* Contact Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {contacts.map(contact => (
                    <div
                      key={contact.id}
                      onClick={() => handleContactToggle(contact.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-full border transition-all cursor-pointer ${selectedContacts.includes(contact.id)
                        ? 'bg-blue-900 border-blue-900 text-white'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-blue-600 hover:bg-blue-50'
                        }`}
                    >
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-semibold ${selectedContacts.includes(contact.id)
                        ? 'bg-white/20 text-white'
                        : 'bg-blue-600 text-white'
                        }`}>
                        {contact.initials}
                      </div>
                      <span className="text-[11px]">{contact.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Progress Overlay */}
          {showProgress && (
            <div className="absolute inset-0 bg-white/98 flex flex-col items-center justify-center z-10">
              <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-900 rounded-full animate-spin mb-3"></div>
              <h3 className="text-[14px] font-semibold text-slate-900 mb-1.5">Processing...</h3>
              <p className="text-[12px] text-slate-600 text-center max-w-[200px] leading-tight">
                Preparing files for sharing.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-200 bg-white">
          <div className="flex gap-2.5">
            <button
              onClick={onClose}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-3 bg-white text-slate-600 border-2 border-slate-300 rounded-lg hover:bg-slate-50 transition-colors font-semibold text-[13px]"
            >
              <X size={16} />
              Cancel
            </button>
            <button
              onClick={handleAction}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-3 bg-gradient-to-br from-blue-900 to-blue-600 text-white rounded-lg hover:shadow-lg hover:-translate-y-0.5 transition-all font-semibold text-[13px]"
            >
              {actionButton.icon}
              {actionButton.text}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}