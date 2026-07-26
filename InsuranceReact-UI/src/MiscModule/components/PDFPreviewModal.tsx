/**
 * PDF Preview Modal Component
 * 
 * Full-screen modal for previewing PDF files
 * Appears above all other UI elements including navbars
 */

import React from 'react';
import { X, Download } from 'lucide-react';
import type { FileEntry } from '../../store/slices/fileInfoSlice';

interface PDFPreviewModalProps {
  file: FileEntry;
  onClose: () => void;
}

export default function PDFPreviewModal({ file, onClose }: PDFPreviewModalProps) {
  console.log('[PDFPreviewModal] Rendering modal for:', file.page, '-', file.tab);

  // Format timestamp
  const formatTimestamp = (timestamp?: string) => {
    if (!timestamp) return 'Not generated';
    
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Handle download
  const handleDownload = () => {
    console.log('[PDFPreviewModal] Download clicked for:', file.page, '-', file.tab);
    
    // Create a download link
    const link = document.createElement('a');
    link.href = file.fileBase64;
    link.download = `${file.page}-${file.tab}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    console.log('[PDFPreviewModal] Download initiated');
  };

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        console.log('[PDFPreviewModal] Escape key pressed - closing modal');
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    console.log('[PDFPreviewModal] Escape key listener added');

    return () => {
      document.removeEventListener('keydown', handleEscape);
      console.log('[PDFPreviewModal] Escape key listener removed');
    };
  }, [onClose]);

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center p-0 m-0"
      style={{ zIndex: 99999 }}
      onClick={onClose}
    >
      <div 
        className="bg-white w-full h-full flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-white flex-shrink-0">
          <div className="flex-1 min-w-0 mr-4">
            <h2 className="text-2xl font-bold text-gray-800 truncate">
              {file.page} - {file.tab}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Generated: {formatTimestamp(file.generatedAt)}
              {file.fileSizeKB && ` • ${file.fileSizeKB}`}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium"
              title="Download PDF"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium"
              title="Close (Esc)"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* PDF Viewer */}
        <div className="flex-1 overflow-hidden bg-gray-100">
          <iframe
            src={file.fileBase64}
            className="w-full h-full border-0"
            title={`Preview: ${file.page} - ${file.tab}`}
          />
        </div>
      </div>
    </div>
  );
}
