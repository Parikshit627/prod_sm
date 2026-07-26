import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Save, Printer } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Toaster } from '../../components/ui/sonner';
import { toast } from 'sonner@2.0.3';
import printJS from 'print-js';

// Components
import NavigationTabs from '../survey/NavigationTabs';
import RichTextToolbar from '../survey/RichTextToolbar';
import AssessmentPage from '../Pages/AssessmentPage';

// Hooks
import { useRichTextEditor } from '../hooks/useRichTextEditor';
import { useCSVManager } from '../hooks/useCSVManager';
import { useAutoSave, loadSavedData } from '../hooks/useAutoSave';

// Data
import { initialSurveyData } from '../../MISC_DUMMY_DATA/SurveyFieldData';
import type { SurveyFieldData } from '../../MISC_DUMMY_DATA/SurveyFieldData';

// TODO: Replace with dynamic report ID from URL/router
const CURRENT_REPORT_ID = 'demo-report-assessment';

// Tab configuration for Assessment
const assessmentTabConfig = [
  { id: 'assessment', label: 'ASSESSMENT' }
];

export function Assessment() {
  // ===== STATE MANAGEMENT =====
  const [activeTab, setActiveTab] = useState('assessment');
  const [fieldData, setFieldData] = useState<SurveyFieldData>(() => {
    // Try to load saved data from localStorage
    // TODO: Replace with API call to fetch assessment data
    const savedData = loadSavedData(CURRENT_REPORT_ID);
    return { ...initialSurveyData, ...savedData };
  });

  // ===== AUTO-SAVE =====
  // TODO: Connect to backend API instead of localStorage
  const { saveStatus, lastSaved, triggerSave, hasUnsavedChanges } = useAutoSave(
    fieldData,
    CURRENT_REPORT_ID,
    {
      enabled: true,
      debounceDelay: 2000 // Auto-save after 2 seconds of inactivity
    }
  );

  // ===== REFS =====
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const printContentRef = useRef<HTMLDivElement>(null);

  // ===== CUSTOM HOOKS =====
  const {
    currentFocusedElement,
    activeFormats,
    setCurrentFocusedElement,
    execCommand,
    updateFormatStates
  } = useRichTextEditor();

  const { downloadCSV, uploadCSV } = useCSVManager({
    fieldData,
    onDataImport: setFieldData
  });

  // ===== EVENT HANDLERS =====
  /**
   * Handle field change
   * TODO: Add field validation (amounts must be numbers, dates must be valid)
   * TODO: Auto-calculate dependent fields (gross loss, net loss)
   * TODO: Implement debounced auto-save to backend
   */
  const handleFieldChange = useCallback((fieldId: string, value: string) => {
    setFieldData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  }, []);

  /**
   * Handle image upload
   * TODO: Upload images to cloud storage (Supabase Storage, AWS S3, etc.)
   * TODO: Optimize image size before upload
   * TODO: Add image compression
   * TODO: Store image metadata in database
   */
  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !currentFocusedElement) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      document.execCommand('insertImage', false, result);
      currentFocusedElement.focus();
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }, [currentFocusedElement]);

  /**
   * Print document using printJS
   * Captures only the content area and converts it to PDF for printing
   * Dynamically calculates scale to fit content on one A4 page
   */
  const printDocument = useCallback(() => {
    console.log('[Assessment] Print button clicked');
    console.log('[Assessment] Active tab:', activeTab);

    if (!printContentRef.current) {
      console.error('[Assessment] Print content ref is null');
      toast.error('Unable to print - content not found');
      return;
    }

    try {
      console.log('[Assessment] Preparing content for print using printJS...');

      // Measure the actual content dimensions
      const contentElement = printContentRef.current;
      const contentHeightPx = contentElement.scrollHeight;
      const contentWidthPx = contentElement.scrollWidth;

      console.log('[Assessment] Content dimensions (pixels):', {
        height: contentHeightPx,
        width: contentWidthPx
      });

      // Convert pixels to mm (at 96 DPI: 1mm = 3.7795px)
      const PX_TO_MM = 3.7795;
      const contentHeightMm = contentHeightPx / PX_TO_MM;
      const contentWidthMm = contentWidthPx / PX_TO_MM;

      console.log('[Assessment] Content dimensions (mm):', {
        height: contentHeightMm.toFixed(2),
        width: contentWidthMm.toFixed(2)
      });

      // A4 dimensions: 210mm × 297mm
      // With margins (5mm top/bottom, 5mm left/right): available space is ~287mm height, ~200mm width
      const A4_HEIGHT_MM = 297;
      const A4_WIDTH_MM = 210;
      const MARGIN_MM = 10; // Total vertical margin
      const AVAILABLE_HEIGHT_MM = A4_HEIGHT_MM - MARGIN_MM;
      const AVAILABLE_WIDTH_MM = A4_WIDTH_MM - MARGIN_MM;

      // Calculate required scale to fit content
      const scaleForHeight = AVAILABLE_HEIGHT_MM / contentHeightMm;
      const scaleForWidth = AVAILABLE_WIDTH_MM / contentWidthMm;

      // Use the smaller scale to ensure both dimensions fit
      let calculatedScale = Math.min(scaleForHeight, scaleForWidth);

      // Cap the scale between 0.3 (min readable) and 0.98 (max to ensure margins)
      calculatedScale = Math.min(Math.max(calculatedScale, 0.3), 0.98);

      console.log('[Assessment] Scale calculation:', {
        scaleForHeight: scaleForHeight.toFixed(3),
        scaleForWidth: scaleForWidth.toFixed(3),
        finalScale: calculatedScale.toFixed(3)
      });

      // Use printJS to print only the content area
      printJS({
        printable: printContentRef.current,
        type: 'html',
        targetStyles: ['*'],
        header: null, // Remove default header with timestamp
        documentTitle: '', // Remove document title
        style: `
          @page {
            size: A4;
            margin: 5mm;
          }
          body {
            margin: 0;
            padding: 0;
            transform: scale(${calculatedScale});
            transform-origin: top left;
          }
          * {
            box-sizing: border-box;
          }
        `,
        scanStyles: true,
        onPrintDialogClose: () => {
          console.log('[Assessment] Print dialog closed');
        },
        onError: (error: Error) => {
          console.error('[Assessment] Print error:', error);
          toast.error('Failed to print');
        }
      });

      console.log('[Assessment] Print initiated successfully with scale:', calculatedScale.toFixed(3));

    } catch (error) {
      console.error('[Assessment] Print error:', error);
      toast.error('Failed to generate print preview');
    }
  }, [activeTab]);

  /**
   * Manual save handler
   * Triggers immediate save (bypasses debounce)
   * TODO: Connect to backend API instead of localStorage
   */
  const handleSave = useCallback(() => {
    triggerSave();
    toast.success('Assessment saved successfully!');
  }, [triggerSave]);

  /**
   * Show toast when auto-save completes
   */
  useEffect(() => {
    if (saveStatus === 'saved' && lastSaved) {
      const timeSinceLastSave = Date.now() - lastSaved.getTime();
      if (timeSinceLastSave < 1000) {
        toast.success('Auto-saved', {
          duration: 2000,
        });
      }
    } else if (saveStatus === 'error') {
      toast.error('Auto-save failed. Please try saving manually.');
    }
  }, [saveStatus, lastSaved]);

  // ===== RENDER =====
  return (
    <div className="h-full w-full overflow-auto">
      <Toaster position="top-right" />

      <div className="min-h-full bg-gray-200 py-4 print:p-0 print:m-0 print:bg-white print:h-[297mm]">

        {/* Navigation Tabs and CSV Import/Export */}
        <NavigationTabs
          tabs={assessmentTabConfig}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onDownloadCSV={downloadCSV}
          onUploadCSV={() => fileInputRef.current?.click()}
          onOpenMap={() => { }} // No map needed for Assessment, but prop is required by type
        />

        {/* Hidden file input for CSV upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={uploadCSV}
        />

        {/* Rich Text Editor Toolbar */}
        <RichTextToolbar
          currentFocusedElement={currentFocusedElement}
          activeFormats={activeFormats}
          onCommand={execCommand}
          onPrint={printDocument}
          onImageUpload={() => imageInputRef.current?.click()}
        />

        {/* Hidden file input for image upload */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />

        {/* Page Container - Exact A4 Size: 210mm x 297mm (8.27 x 11.69 inches) */}
        <div className="w-[210mm] h-[297mm] mx-auto bg-white shadow-lg relative overflow-hidden print:shadow-none print:mx-0" id="printable-area">

          {/* Red Box - Page Size Indicator - Hidden in Print */}
          <div className="absolute inset-0 border-2 border-red-500 pointer-events-none z-20 print:hidden" />

          {/* Magenta Box - Safe Print Area (4mm inside page edges) - Hidden in Print */}
          <div className="absolute top-[4mm] left-[4mm] right-[4mm] bottom-[4mm] border-2 border-magenta-500 pointer-events-none z-20 print:hidden" />

          {/* Content Container - 176mm wide, centered with 17mm margins - THIS IS WHAT GETS PRINTED */}
          <div
            ref={printContentRef}
            className="absolute top-[4mm] left-[17mm] w-[176mm] h-[289mm] overflow-auto"
          >

            {/* Assessment Page */}
            {activeTab === 'assessment' && (
              <AssessmentPage
                fieldData={fieldData}
                currentFocusedElement={currentFocusedElement}
                onFocus={setCurrentFocusedElement}
                onFieldChange={handleFieldChange}
                onFormatUpdate={updateFormatStates}
              />
            )}

          </div>
        </div>

        {/* Save/Edit Button with Status Indicator */}
        <div className="w-[210mm] mx-auto mt-4 flex justify-between items-center print:hidden">
          {/* Auto-Save Status */}
          <div className="flex items-center gap-2 text-sm">
            {saveStatus === 'saving' && (
              <span className="text-blue-600 flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Saving...
              </span>
            )}
            {saveStatus === 'saved' && (
              <span className="text-green-600 flex items-center gap-1">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Saved {lastSaved && `at ${lastSaved.toLocaleTimeString()}`}
              </span>
            )}
            {saveStatus === 'error' && (
              <span className="text-red-600 flex items-center gap-1">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Save failed
              </span>
            )}
            {hasUnsavedChanges && saveStatus === 'idle' && (
              <span className="text-gray-500">
                Unsaved changes
              </span>
            )}
          </div>

          {/* Manual Save Button */}
          <div className="flex items-center gap-2">
            <Button
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 font-semibold flex items-center gap-2"
              disabled={saveStatus === 'saving'}
            >
              <Save className="w-4 h-4" />
              {saveStatus === 'saving' ? 'Saving...' : 'Save Now'}
            </Button>

            {/* Print Button */}
            <Button
              onClick={printDocument}
              className="bg-gray-600 hover:bg-gray-700 text-white px-5 py-2.5 font-semibold flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </Button>
          </div>
        </div>

        {/* Custom Font Imports - Required for Roboto fonts */}
        <style dangerouslySetInnerHTML={{
          __html: `
          @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&family=Roboto+Condensed:wght@300;400;700&display=swap');
          
          .font-roboto {
            font-family: 'Roboto', sans-serif;
          }
          
          .font-roboto-condensed {
            font-family: 'Roboto Condensed', sans-serif;
          }
          
          /* Enhanced focus states for better UX */
          [contenteditable]:focus {
            outline: 2px solid #3b82f6;
            outline-offset: 1px;
            background-color: #eff6ff;
          }
          
          /* Smooth transitions for interactive elements */
          button, [contenteditable], input {
            transition: all 0.2s ease-in-out;
          }
          
          /* Print styles */
          @media print {
            @page {
              size: A4;
              margin: 0;
            }
            
            body {
              margin: 0;
              padding: 0;
            }
          }
        `}} />
      </div>
    </div>
  );
}