/**
 * Schedule Page Component (Page 1)
 * 
 * Contains THE-SCHEDULE document with editable recipient information and procedure content
 * Exact replica of the HTML template provided
 * 
 * TODO: Database Integration
 * - Save schedule content to database
 * - Load schedule content from API
 * - Track changes for audit
 */

import React, { useRef } from 'react';
// import Watermark from '../../components/survey/Watermark';
import { SurveyFieldData } from '../../MISC_DUMMY_DATA/ScheduleDummyData';
import { generatePdfFromElement } from '../helperFunction/pdfGenerator';

interface SchedulePageProps {
  fieldData: SurveyFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement | null) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: (element: HTMLElement) => void;
}

export interface SchedulePageRef {
  generatePdfBase64: () => Promise<string>;
}

const SchedulePage: React.FC<SchedulePageProps> = React.memo(React.forwardRef<SchedulePageRef, SchedulePageProps>((
  {
    fieldData,
    currentFocusedElement,
    onFocus,
    onFieldChange,
    onFormatUpdate
  },
  ref
) => {
  const recipientAuthorityRef = useRef<HTMLTableCellElement>(null);
  const companyNameRef = useRef<HTMLTableCellElement>(null);
  const companyAddressRef = useRef<HTMLTableCellElement>(null);
  const scheduleContentRef = useRef<HTMLDivElement>(null);

  // Expose generatePdfBase64 method to parent via ref
  React.useImperativeHandle(ref, () => ({
    generatePdfBase64: async () => {
      console.log('[SchedulePage] === PDF GENERATION START (Using Reusable Helper) ===');

      // Use the reusable PDF generator function
      const result = await generatePdfFromElement({
        element: '[data-tab="schedule"]',
        scale: 2,
        quality: 0.95,
        margins: { top: 8, right: 8, bottom: 8, left: 8 },
        orientation: 'p',
        format: 'a4',
        enableLogging: true,
        logPrefix: '[SchedulePage]'
      });

      console.log('[SchedulePage] PDF generation completed using helper function');
      console.log('[SchedulePage] Result:', {
        fileSizeKB: result.fileSizeKB,
        fileSizeMB: result.fileSizeMB,
        pageCount: result.pageCount
      });
      console.log('[SchedulePage] === PDF GENERATION COMPLETE ===');

      return result.base64;
    }
  }));

  return (
    <div className="w-full h-full relative font-['Times_New_Roman',serif] leading-[1.3] text-black" data-tab="schedule">

      {/* Main Content */}
      <>
        {/* Document Title */}
        <div className="w-full text-right mb-0 pb-1 border-b border-[#e0e0e0]">
          <h1 className="text-[18pt] text-[#2c5aa0] font-roboto font-bold">
            THE-SCHEDULE
          </h1>
        </div>

        {/* Recipient Table */}
        <table className="w-full border-collapse my-[15px]">
          <tbody>
            <tr>
              <td className="align-top p-0 text-[11pt] font-bold w-[30px]">To,</td>
              <td
                ref={recipientAuthorityRef}
                className="align-top p-0 text-[11pt] outline-none min-h-[16px] px-1 py-0.5 border border-dashed border-transparent transition-all duration-200 focus:bg-[#f9fbff] focus:shadow-[inset_0_0_0_1px_#0066cc] focus:border-[#0066cc]"
                contentEditable
                suppressContentEditableWarning
                onFocus={(e) => {
                  onFocus(e.currentTarget);
                }}
                onBlur={(e) => {
                  const newValue = e.currentTarget.textContent || '';
                  onFieldChange('schedule-recipient-authority', newValue);
                }}
                onInput={() => recipientAuthorityRef.current && onFormatUpdate(recipientAuthorityRef.current)}
              >
                {fieldData['schedule-recipient-authority'] || 'The Competent Authority'}
              </td>
            </tr>
            <tr>
              <td className="align-top p-0"></td>
              <td
                ref={companyNameRef}
                className="align-top p-0 text-[11pt] outline-none min-h-[16px] px-1 py-0.5 border border-dashed border-transparent transition-all duration-200 focus:bg-[#f9fbff] focus:shadow-[inset_0_0_0_1px_#0066cc] focus:border-[#0066cc]"
                contentEditable
                suppressContentEditableWarning
                onFocus={(e) => {
                  onFocus(e.currentTarget);
                }}
                onBlur={(e) => {
                  const newValue = e.currentTarget.innerHTML || '';
                  onFieldChange('schedule-company-name', newValue);
                }}
                onInput={() => companyNameRef.current && onFormatUpdate(companyNameRef.current)}
                dangerouslySetInnerHTML={{ __html: fieldData['schedule-company-name'] || '<strong>Enter  Company Name</strong>' }}
              />
            </tr>
            <tr>
              <td className="align-top p-0"></td>
              <td
                ref={companyAddressRef}
                className="align-top p-0 text-[11pt] outline-none min-h-[16px] px-1 py-0.5 border border-dashed border-transparent transition-all duration-200 focus:bg-[#f9fbff] focus:shadow-[inset_0_0_0_1px_#0066cc] focus:border-[#0066cc]"
                contentEditable
                suppressContentEditableWarning
                onFocus={(e) => {
                  onFocus(e.currentTarget);
                }}
                onBlur={(e) => {
                  const newValue = e.currentTarget.textContent || '';
                  onFieldChange('schedule-company-address', newValue);
                }}
                onInput={() => companyAddressRef.current && onFormatUpdate(companyAddressRef.current)}
              >
                {fieldData['schedule-company-address'] || 'Enter Company Address'}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Salutation */}
        <div className="text-[11pt] my-[15px_0_10px_0] font-bold">
          <div>Sir/Madam,</div>
        </div>

        {/* Schedule Content Box with Blue Border */}
        <div className="border border-[#ddd] p-3 mt-0 mb-0 bg-white outline-none rounded-[2px] min-h-[150px]">
          <div
            ref={scheduleContentRef}
            className="outline-none text-justify leading-[1.3] text-[12pt] font-['Times_New_Roman',serif] text-[#111] hyphens-auto m-0 p-0"
            contentEditable
            suppressContentEditableWarning
            onFocus={(e) => {
              onFocus(e.currentTarget);
            }}
            onBlur={(e) => {
              const newValue = e.currentTarget.innerHTML || '';
              onFieldChange('schedule-content', newValue);
            }}
            onInput={() => scheduleContentRef.current && onFormatUpdate(scheduleContentRef.current)}
            dangerouslySetInnerHTML={{ __html: fieldData['schedule-content'] || '' }}
          />
        </div>

        {/* Watermark - Bottom Left */}
        {/* <div className="absolute bottom-1 left-0">
          <Watermark />
        </div> */}

        {/* Page Number - Bottom Right */}
        {/* <div className="absolute bottom-1 right-1 text-[10pt] font-semibold font-roboto-condensed">
          Page 1
        </div> */}
      </>
    </div>
  );
}));

SchedulePage.displayName = 'SchedulePage';

export default SchedulePage;