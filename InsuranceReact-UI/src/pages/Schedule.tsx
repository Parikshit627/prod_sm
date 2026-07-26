import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Save } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Toaster } from '../components/ui/sonner';
import { toast } from 'sonner@2.0.3';

// Components
import NavigationTabs from '../components/survey/NavigationTabs';
import RichTextToolbar from '../components/survey/RichTextToolbar';
import SchedulePage from '../components/survey/pages/SchedulePage';
import AboutLossPage from '../components/survey/pages/Parameters';

// Hooks
import { useRichTextEditor } from '../hooks/useRichTextEditor';
import { useCSVManager } from '../hooks/useCSVManager';
import { useAutoSave, loadSavedData } from '../hooks/useAutoSave';

// Data
import { initialSurveyData, tabsConfig } from '../data/dummyData';
import type { SurveyFieldData } from '../data/dummyData';

// TODO: Replace with dynamic report ID from URL/router
const CURRENT_REPORT_ID = 'demo-report-001';

export default function Schedule() {
  // ===== STATE MANAGEMENT =====
  const [activeTab, setActiveTab] = useState('schedule');
  const [fieldData, setFieldData] = useState<SurveyFieldData>(() => {
    // Try to load saved data from localStorage
    const savedData = loadSavedData(CURRENT_REPORT_ID);
    return savedData || initialSurveyData;
  });
  
  // ===== AUTO-SAVE =====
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
   * TODO: Implement debounced auto-save to backend
   * TODO: Add field validation
   * TODO: Track changes for audit trail
   */
  const handleFieldChange = useCallback((fieldId: string, value: string) => {
    setFieldData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  }, []);

  /**
   * Handle image upload
   * TODO: Upload images to cloud storage (S3, Cloudinary, etc.)
   * TODO: Optimize image size before upload
   * TODO: Add image compression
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
   * Print document
   * Opens native print dialog with optimized A4 layout
   */
  const printDocument = useCallback(() => {
    window.print();
  }, []);

  /**
   * Manual save handler
   * Triggers immediate save (bypasses debounce)
   * TODO: Connect to backend API instead of localStorage
   */
  const handleSave = useCallback(() => {
    triggerSave();
    toast.success('Report saved successfully!');
  }, [triggerSave]);
  
  /**
   * Show toast when auto-save completes
   */
  useEffect(() => {
    if (saveStatus === 'saved' && lastSaved) {
      // Only show toast for auto-save, not manual save
      const timeSinceLastSave = Date.now() - lastSaved.getTime();
      if (timeSinceLastSave < 1000) {
        // Auto-save just completed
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
    <>
      <Toaster position="top-right" />
      
      <div className="min-h-screen bg-gray-200 py-4 print:p-0 print:m-0 print:bg-white print:h-[297mm]">
        
        {/* Navigation Tabs and CSV Import/Export */}
        <NavigationTabs
          tabs={tabsConfig}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onDownloadCSV={downloadCSV}
          onUploadCSV={() => fileInputRef.current?.click()}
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
      <div className="w-[210mm] h-[297mm] mx-auto bg-white shadow-lg relative overflow-hidden print:shadow-none print:mx-0">
        
        {/* Red Box - Page Size Indicator - Hidden in Print */}
        <div className="absolute inset-0 border-2 border-red-500 pointer-events-none z-20 print:hidden" />
        
        {/* Magenta Box - Safe Print Area (4mm inside page edges) - Hidden in Print */}
        <div className="absolute top-[4mm] left-[4mm] right-[4mm] bottom-[4mm] border-2 border-magenta-500 pointer-events-none z-20 print:hidden" />
        
        {/* Content Container - 176mm wide, centered with 17mm margins */}
        <div className="absolute top-[4mm] left-[17mm] w-[176mm] h-[289mm]">
          
          {/* Schedule Page (Page 1) */}
          {activeTab === 'schedule' && (
            <SchedulePage
              fieldData={fieldData}
              currentFocusedElement={currentFocusedElement}
              onFocus={setCurrentFocusedElement}
              onFieldChange={handleFieldChange}
              onFormatUpdate={updateFormatStates}
            />
          )}
          
          {/* Parameters Page (Page 2 - formerly About Loss) */}
          {activeTab === 'parameters' && (
            <AboutLossPage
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
        <Button 
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 font-semibold flex items-center gap-2"
          disabled={saveStatus === 'saving'}
        >
          <Save className="w-4 h-4" />
          {saveStatus === 'saving' ? 'Saving...' : 'Save Now'}
        </Button>
      </div>

      {/* Custom Font Imports - Required for Times New Roman and Roboto fonts */}
      <style dangerouslySetInnerHTML={{__html: `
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
        button, [contenteditable] {
          transition: all 0.2s ease-in-out;
        }
      `}} />
      </div>
    </>
  );
}
