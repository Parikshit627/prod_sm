import React from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { useAppSelector } from '../../store/hooks';
import { reportService } from '../../services/report-service';

/**
 * Utility function to convert base64 string to Blob
 */
function base64ToBlob(base64: string, contentType: string = 'application/pdf'): Blob {
  console.log('[base64ToBlob] Converting base64 to blob');
  console.log('[base64ToBlob] Base64 length:', base64.length);
  console.log('[base64ToBlob] Content type:', contentType);
  
  const byteCharacters = atob(base64);
  const byteArrays: Uint8Array[] = [];

  for (let offset = 0; offset < byteCharacters.length; offset += 512) {
    const slice = byteCharacters.slice(offset, offset + 512);
    const byteNumbers = new Array(slice.length);

    for (let i = 0; i < slice.length; i++) {
      byteNumbers[i] = slice.charCodeAt(i);
    }

    byteArrays.push(new Uint8Array(byteNumbers));
  }

  const blob = new Blob(byteArrays, { type: contentType });
  console.log('[base64ToBlob] Blob created - size:', blob.size, 'bytes');
  return blob;
}

interface SubBarProps {
  onBackToDashboard?: () => void;
  vehicleType?: string;
}

export function SubBar({ onBackToDashboard, vehicleType }: SubBarProps) {
  console.log('[SubBar.tsx] Component rendered');
  console.log('[SubBar.tsx] Vehicle Type prop:', vehicleType);
  
  // State for dropdowns
  const [isViewDropdownOpen, setIsViewDropdownOpen] = React.useState(false);
  const [isGenerateDropdownOpen, setIsGenerateDropdownOpen] = React.useState(false);
  const viewDropdownRef = React.useRef<HTMLDivElement>(null);
  const generateDropdownRef = React.useRef<HTMLDivElement>(null);
  
  // Get selected case data from Redux
  const selectedCaseData = useAppSelector((state) => state.cases.selectedCaseData);
  console.log('[SubBar.tsx] Selected case data from Redux:', selectedCaseData);
  
  // Extract reference number and vehicle number from Redux
  const refNo = selectedCaseData?.referenceNo || 'N/A';
  const vehicleNo = selectedCaseData?.asset || 'N/A';
  
  console.log('[SubBar.tsx] Ref No:', refNo);
  console.log('[SubBar.tsx] Vehicle No:', vehicleNo);
  
  // Close dropdowns when clicking outside
  React.useEffect(() => {
    console.log('[SubBar.tsx] Setting up click outside listener');
    const handleClickOutside = (event: MouseEvent) => {
      if (viewDropdownRef.current && !viewDropdownRef.current.contains(event.target as Node)) {
        console.log('[SubBar.tsx] Clicked outside view dropdown, closing...');
        setIsViewDropdownOpen(false);
      }
      if (generateDropdownRef.current && !generateDropdownRef.current.contains(event.target as Node)) {
        console.log('[SubBar.tsx] Clicked outside generate dropdown, closing...');
        setIsGenerateDropdownOpen(false);
      }
    };

    if (isViewDropdownOpen || isGenerateDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      console.log('[SubBar.tsx] Dropdown opened, listener added');
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      console.log('[SubBar.tsx] Cleanup: listener removed');
    };
  }, [isViewDropdownOpen, isGenerateDropdownOpen]);
  
  const handleViewReportClick = () => {
    console.log('[SubBar.tsx] View Report button clicked');
    console.log('[SubBar.tsx] Current view dropdown state:', isViewDropdownOpen);
    setIsViewDropdownOpen(!isViewDropdownOpen);
    setIsGenerateDropdownOpen(false); // Close generate dropdown
    console.log('[SubBar.tsx] Toggling view dropdown to:', !isViewDropdownOpen);
  };
  
  const handleGenerateReportClick = () => {
    console.log('[SubBar.tsx] Generate Report button clicked');
    console.log('[SubBar.tsx] Current generate dropdown state:', isGenerateDropdownOpen);
    setIsGenerateDropdownOpen(!isGenerateDropdownOpen);
    setIsViewDropdownOpen(false); // Close view dropdown
    console.log('[SubBar.tsx] Toggling generate dropdown to:', !isGenerateDropdownOpen);
  };
  
  /**
   * Preview Report - Opens document in new tab using docUuid
   * Fetches the file from DMS and opens it in a new tab
   */
  const previewReport = async (docUuid: string) => {
    console.log('[SubBar.tsx] previewReport called with docUuid:', docUuid);
    
    // Get reference number from Redux
    const referenceNo = selectedCaseData?.referenceNo;
    
    if (!referenceNo) {
      console.error('[SubBar.tsx] Missing reference number for file retrieval');
      return;
    }
    
    console.log('[SubBar.tsx] Reference Number:', referenceNo);
    console.log('[SubBar.tsx] Calling getFileByReferenceAndUuid API...');
    
    try {
      // Call the API to get the file as base64
      const response = await reportService.getFileByReferenceAndUuid({
        uuid: docUuid,
        referenceNo: referenceNo,
        uploadType: 'report' // Default to 'report'
      });
      
      console.log('[SubBar.tsx] getFileByReferenceAndUuid API response:', response.data);
      
      if (response.data && response.data.data && response.data.data.base64Data) {
        const base64Data = response.data.data.base64Data;
        console.log('[SubBar.tsx] base64Data received, length:', base64Data.length);
        console.log('[SubBar.tsx] base64Data preview:', base64Data.substring(0, 100) + '...');
        
        // Convert base64 to blob
        console.log('[SubBar.tsx] Converting base64 to blob...');
        const mimeType = 'application/pdf'; // Assuming PDF for report
        const blob = base64ToBlob(base64Data, mimeType);
        
        console.log('[SubBar.tsx] Blob created successfully');
        console.log('[SubBar.tsx] Creating object URL...');
        const url = window.URL.createObjectURL(blob);
        console.log('[SubBar.tsx] Object URL created:', url);
        
        console.log('[SubBar.tsx] Opening PDF in new tab...');
        window.open(url, '_blank'); // Open in new tab
        console.log('[SubBar.tsx] PDF opened successfully');
      } else {
        console.warn('[SubBar.tsx] No base64Data received from getFileByReferenceAndUuid API');
      }
    } catch (error) {
      console.error('[SubBar.tsx] Error fetching or opening file:', error);
    }
  };
  
  /**
   * Get Documents (View Report)
   * Fetches existing document metadata and opens for preview
   */
  const getDocuments = async (reportType: string) => {
    console.log('[SubBar.tsx] getDocuments called with reportType:', reportType);
    
    // Determine docName based on reportType
    let docName = '';
    if (reportType === 'report') {
      const surveyType = selectedCaseData?.surveyType || '';
      console.log('[SubBar.tsx] Survey Type from Redux:', surveyType);
      docName = `${surveyType}_report`;
    } else {
      docName = reportType;
    }
    
    console.log('[SubBar.tsx] Document name to fetch:', docName);
    
    // Get parameters from Redux
    const companyGenId = selectedCaseData?.companyGenId;
    const insurenceGenId = selectedCaseData?.insuranceClaimId;
    
    console.log('[SubBar.tsx] API Parameters - companyGenId:', companyGenId);
    console.log('[SubBar.tsx] API Parameters - insurenceGenId:', insurenceGenId);
    
    if (!companyGenId || !insurenceGenId) {
      console.error('[SubBar.tsx] Missing required parameters for getDocuments');
      return;
    }
    
    try {
      console.log('[SubBar.tsx] Calling reportService.getDocuments...');
      const response = await reportService.getDocuments({
        companyGenId,
        insurenceGenId,
        docName
      });
      
      console.log('[SubBar.tsx] getDocuments API response:', response.data);
      
      if (response.data && response.data.data) {
        const docUuid = response.data.data.docUuid;
        console.log('[SubBar.tsx] Document UUID received:', docUuid);
        console.log('[SubBar.tsx] Document Name:', response.data.data.docName);
        console.log('[SubBar.tsx] Document Type:', response.data.data.docType);
        
        // Preview the document
        previewReport(docUuid);
      } else {
        console.warn('[SubBar.tsx] No data received from Get_Documents API');
      }
    } catch (error) {
      console.error('[SubBar.tsx] Error fetching documents:', error);
    }
  };
  
  /**
   * Generate Report
   * Generates a new report and opens it for preview
   */
  const generateReport = async (reportType: string): Promise<string | null> => {
    console.log('[SubBar.tsx] generateReport called with reportType:', reportType);
    
    // Get parameters from Redux
    const companyGenId = selectedCaseData?.companyGenId;
    const insurenceGenId = selectedCaseData?.insuranceClaimId;
    const referenceNo = selectedCaseData?.referenceNo;
    
    console.log('[SubBar.tsx] API Parameters - companyGenId:', companyGenId);
    console.log('[SubBar.tsx] API Parameters - insurenceGenId:', insurenceGenId);
    console.log('[SubBar.tsx] API Parameters - referenceNo:', referenceNo);
    console.log('[SubBar.tsx] Vehicle Type for report generation:', vehicleType);
    
    if (!companyGenId || !insurenceGenId) {
      console.error('[SubBar.tsx] Missing required parameters for generateReport');
      return null;
    }
    
    try {
      let response;
      
      // Determine which API to call based on reportType and vehicleType
      if (reportType === 'report') {
        console.log('[SubBar.tsx] Report type: Spot/Final Report');
        if (vehicleType === 'Commercial') {
          console.log('[SubBar.tsx] Vehicle is Commercial - calling generateCommercialReport');
          response = await reportService.generateCommercialReport({
            insurenceGenId,
            companyGenId
          });
        } else {
          console.log('[SubBar.tsx] Vehicle is Non-Commercial - calling generateSpotFinalReport');
          response = await reportService.generateSpotFinalReport({
            insurenceGenId,
            companyGenId
          });
        }
      } else if (reportType === 'ri_report') {
        console.log('[SubBar.tsx] Report type: RI Report - calling generateRIReport');
        response = await reportService.generateRIReport({
          insurenceGenId,
          companyGenId
        });
      } else if (reportType === 'scrutiny_sheet_report') {
        console.log('[SubBar.tsx] Report type: Scrutiny Sheet - calling generateScrutinySheetReport');
        response = await reportService.generateScrutinySheetReport({
          insurenceGenId,
          companyGenId
        });
      } else if (reportType === 'bill_report') {
        console.log('[SubBar.tsx] Report type: Bill Report - calling generateBillReport');
        if (!referenceNo) {
          console.error('[SubBar.tsx] Missing reference_number for Bill Report');
          return null;
        }
        response = await reportService.generateBillReport({
          insurenceGenId,
          companyGenId,
          reference_number: referenceNo
        });
      } else if (reportType === 'assessment_report') {
        console.log('[SubBar.tsx] Report type: Assessment Report (Annexure)');
        if (vehicleType === 'Commercial') {
          console.log('[SubBar.tsx] Vehicle is Commercial - calling generateAnnexureCommercial');
          response = await reportService.generateAnnexureCommercial({
            insurenceGenId,
            companyGenId
          });
        } else {
          console.log('[SubBar.tsx] Vehicle is Non-Commercial - calling generateDetailedAssessmentReport');
          response = await reportService.generateDetailedAssessmentReport({
            insurenceGenId,
            companyGenId
          });
        }
      }
      
      if (response && response.data && response.data.data) {
        const docUuid = response.data.data.docUuid;
        console.log('[SubBar.tsx] Report generated successfully with docUuid:', docUuid);
        
        // Preview the generated report
        previewReport(docUuid);
        
        return docUuid;
      } else {
        console.warn('[SubBar.tsx] No data received from Generate Report API');
        return null;
      }
    } catch (error) {
      console.error('[SubBar.tsx] Error generating report:', error);
      return null;
    }
  };
  
  const handleViewReportSelection = (reportType: string) => {
    console.log('[SubBar.tsx] View Report selected:', reportType);
    setIsViewDropdownOpen(false);
    
    // Map UI labels to API report types
    let apiReportType = '';
    switch (reportType) {
      case 'Spot/Final Report':
        apiReportType = 'report';
        break;
      case 'RI Report':
        apiReportType = 'ri_report';
        break;
      case 'Scrutiny Sheet':
        apiReportType = 'scrutiny_sheet_report';
        break;
      case 'Bill Report':
        apiReportType = 'bill_report';
        break;
      case 'Annexure':
        apiReportType = 'assessment_report';
        break;
      default:
        apiReportType = reportType;
    }
    
    console.log('[SubBar.tsx] Mapped API report type:', apiReportType);
    getDocuments(apiReportType);
  };
  
  const handleGenerateReportSelection = (reportType: string) => {
    console.log('[SubBar.tsx] Generate Report selected:', reportType);
    setIsGenerateDropdownOpen(false);
    
    // Map UI labels to API report types
    let apiReportType = '';
    switch (reportType) {
      case 'Spot/Final Report':
        apiReportType = 'report';
        break;
      case 'RI Report':
        apiReportType = 'ri_report';
        break;
      case 'Scrutiny Sheet':
        apiReportType = 'scrutiny_sheet_report';
        break;
      case 'Bill Report':
        apiReportType = 'bill_report';
        break;
      case 'Annexure':
        apiReportType = 'assessment_report';
        break;
      default:
        apiReportType = reportType;
    }
    
    console.log('[SubBar.tsx] Mapped API report type:', apiReportType);
    generateReport(apiReportType);
  };
  
  return (
    <div className="bg-red-800 text-white px-4 py-2 flex items-center gap-3 fixed left-0 right-0 top-14 h-12 z-40">
      <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap">
        {onBackToDashboard && (
          <button 
            onClick={onBackToDashboard}
            className="px-3 py-1.5 rounded border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-colors"
            title="Back to Motor Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        
        <div className="font-bold whitespace-nowrap ml-1.5">
          Survey Wizard
        </div>
        
        <div className="ml-1.5 px-2 py-1.5 rounded border border-white/10 bg-white/5 font-semibold">
          Ref No: <strong>{refNo}</strong>
        </div>
        
        <div className="ml-1.5 px-2 py-1.5 rounded border border-white/20 bg-black/20">
          Vehicle: <strong className="text-blue-300">{vehicleNo}</strong>
        </div>
      </div>
      
      <div className="ml-auto flex gap-2 items-center">
        <div className="relative" ref={viewDropdownRef}>
          <button 
            onClick={handleViewReportClick}
            className="bg-white/10 text-white border border-white/10 px-3 py-1.5 rounded hover:bg-white/20 transition-colors text-sm flex items-center gap-2"
          >
            View Report
            <ChevronDown className={`w-4 h-4 transition-transform ${isViewDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {isViewDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
              <button
                onClick={() => handleViewReportSelection('Spot/Final Report')}
                className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Spot/Final Report
              </button>
              <button
                onClick={() => handleViewReportSelection('RI Report')}
                className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                RI Report
              </button>
              <button
                onClick={() => handleViewReportSelection('Scrutiny Sheet')}
                className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Scrutiny Sheet
              </button>
              <button
                onClick={() => handleViewReportSelection('Bill Report')}
                className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Bill Report
              </button>
              <button
                onClick={() => handleViewReportSelection('Annexure')}
                className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Annexure
              </button>
            </div>
          )}
        </div>
        
        <div className="relative" ref={generateDropdownRef}>
          <button 
            onClick={handleGenerateReportClick}
            className="bg-white/10 text-white border border-white/10 px-3 py-1.5 rounded hover:bg-white/20 transition-colors text-sm flex items-center gap-2"
          >
            Generate Report
            <ChevronDown className={`w-4 h-4 transition-transform ${isGenerateDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {isGenerateDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
              <button
                onClick={() => handleGenerateReportSelection('Spot/Final Report')}
                className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Spot/Final Report
              </button>
              <button
                onClick={() => handleGenerateReportSelection('RI Report')}
                className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                RI Report
              </button>
              <button
                onClick={() => handleGenerateReportSelection('Scrutiny Sheet')}
                className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Scrutiny Sheet
              </button>
              <button
                onClick={() => handleGenerateReportSelection('Bill Report')}
                className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Bill Report
              </button>
              <button
                onClick={() => handleGenerateReportSelection('Annexure')}
                className="w-full text-left px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Annexure
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}