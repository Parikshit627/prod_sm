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
import type { SurveyFieldData } from '../../MISC_DUMMY_DATA/SurveyFieldData';

interface SchedulePageProps {
  fieldData: SurveyFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement | null) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: (element: HTMLElement) => void;
  readOnly?: boolean;
}

const SchedulePage: React.FC<SchedulePageProps> = React.memo(({
  fieldData,
  currentFocusedElement,
  onFocus,
  onFieldChange,
  onFormatUpdate,
  readOnly = false,
}) => {
  const recipientAuthorityRef = useRef<HTMLTableCellElement>(null);
  const companyNameRef = useRef<HTMLTableCellElement>(null);
  const companyAddressRef = useRef<HTMLTableCellElement>(null);
  const scheduleContentRef = useRef<HTMLDivElement>(null);

  return (
    <div className="w-full relative" data-tab="schedule" style={{ fontFamily: 'Times New Roman, serif', lineHeight: '1.3', color: '#000' }}>

      {/* Document Title */}
      <div className="w-full text-right mb-0 pb-[10px] border-b border-[#e0e0e0]">
        <h1 className="text-[18pt] text-[#2c5aa0] font-roboto" style={{ fontWeight: 'bold' }}>
          THE-SCHEDULE
        </h1>
      </div>

      {/* Recipient Table */}
      <table className="w-full border-collapse" style={{ margin: '15px 0' }}>
        <tbody>
          <tr>
            <td className="align-top p-0 text-[11pt]" style={{ width: '30px', fontWeight: 'bold' }}>To,</td>
            <td
              ref={recipientAuthorityRef}
              className="align-top p-0 text-[11pt] outline-none"
              style={{
                minHeight: '16px',
                padding: '2px 4px',
                border: '1px dashed transparent',
                transition: 'all 0.2s ease'
              }}
              contentEditable={!readOnly}
              suppressContentEditableWarning
              onFocus={(e) => {
                onFocus(e.currentTarget);
                e.currentTarget.style.backgroundColor = '#f9fbff';
                e.currentTarget.style.boxShadow = 'inset 0 0 0 1px #0066cc';
                e.currentTarget.style.border = '1px dashed #0066cc';
              }}
              onBlur={(e) => {
                onFieldChange('schedule-recipient-authority', e.currentTarget.textContent || '');
                e.currentTarget.style.backgroundColor = '';
                e.currentTarget.style.boxShadow = '';
                e.currentTarget.style.border = '1px dashed transparent';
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
              className="align-top p-0 text-[11pt] outline-none"
              style={{
                minHeight: '16px',
                padding: '2px 4px',
                border: '1px dashed transparent',
                transition: 'all 0.2s ease'
              }}
              contentEditable={!readOnly}
              suppressContentEditableWarning
              onFocus={(e) => {
                onFocus(e.currentTarget);
                e.currentTarget.style.backgroundColor = '#f9fbff';
                e.currentTarget.style.boxShadow = 'inset 0 0 0 1px #0066cc';
                e.currentTarget.style.border = '1px dashed #0066cc';
              }}
              onBlur={(e) => {
                onFieldChange('schedule-company-name', e.currentTarget.innerHTML || '');
                e.currentTarget.style.backgroundColor = '';
                e.currentTarget.style.boxShadow = '';
                e.currentTarget.style.border = '1px dashed transparent';
              }}
              onInput={() => companyNameRef.current && onFormatUpdate(companyNameRef.current)}
              dangerouslySetInnerHTML={{ __html: fieldData['schedule-company-name'] || '<span class="bold">THE NEW INDIA ASSURANCE CO. LTD.</span>' }}
            />
          </tr>
          <tr>
            <td className="align-top p-0"></td>
            <td
              ref={companyAddressRef}
              className="align-top p-0 text-[11pt] outline-none"
              style={{
                minHeight: '16px',
                padding: '2px 4px',
                border: '1px dashed transparent',
                transition: 'all 0.2s ease'
              }}
              contentEditable={!readOnly}
              suppressContentEditableWarning
              onFocus={(e) => {
                onFocus(e.currentTarget);
                e.currentTarget.style.backgroundColor = '#f9fbff';
                e.currentTarget.style.boxShadow = 'inset 0 0 0 1px #0066cc';
                e.currentTarget.style.border = '1px dashed #0066cc';
              }}
              onBlur={(e) => {
                onFieldChange('schedule-company-address', e.currentTarget.textContent || '');
                e.currentTarget.style.backgroundColor = '';
                e.currentTarget.style.boxShadow = '';
                e.currentTarget.style.border = '1px dashed transparent';
              }}
              onInput={() => companyAddressRef.current && onFormatUpdate(companyAddressRef.current)}
            >
              {fieldData['schedule-company-address'] || '[900000] CBO-II: N-34, Bombay Life Building, Connaught Place, New Delhi-110001 (India)'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Salutation */}
      <div className="text-[11pt]" style={{ margin: '15px 0 10px 0', fontWeight: 'bold' }}>
        <div>Sir/Madam,</div>
      </div>

      {/* Schedule Content - Editable Field (No outer box) */}
      <div
        ref={scheduleContentRef}
        className="outline-none"
        style={{
          textAlign: 'justify',
          lineHeight: '1.4',
          fontSize: '11pt',
          transition: 'all 0.2s ease',
          whiteSpace: 'pre-wrap',
          minHeight: '200px',
          margin: '10px 0'
        }}
        contentEditable={!readOnly}
        suppressContentEditableWarning
        onFocus={(e) => {
          onFocus(e.currentTarget);
          e.currentTarget.style.backgroundColor = '#f9fbff';
          e.currentTarget.style.boxShadow = 'inset 0 0 0 1px #0066cc';
        }}
        onBlur={(e) => {
          onFieldChange('schedule-content', e.currentTarget.textContent || '');
          e.currentTarget.style.backgroundColor = '';
          e.currentTarget.style.boxShadow = '';
        }}
        onInput={() => scheduleContentRef.current && onFormatUpdate(scheduleContentRef.current)}
      >
        {fieldData['schedule-content'] || 'Content goes here...'}
      </div>


      {/* Page Number - Bottom Right */}
      <div className="absolute bottom-1 right-1 text-[10pt] font-semibold font-roboto-condensed">
        Page 1
      </div>

      {/* CSS Styling for the page */}
      <style dangerouslySetInnerHTML={{
        __html: `
        [data-tab="schedule"] .bold {
          font-weight: bold;
        }
        
        [data-tab="schedule"] .underline {
          text-decoration: underline;
        }
        
        [data-tab="schedule"] .italic {
          font-style: italic;
        }
        
        [data-tab="schedule"] p {
          margin: 10px 0;
          font-size: 11pt;
        }
        
        [data-tab="schedule"] p:first-child {
          margin-top: 0;
        }
        
        [data-tab="schedule"] p:last-child {
          margin-bottom: 0;
        }
      `}} />
    </div>
  );
});

SchedulePage.displayName = 'SchedulePage';

export default SchedulePage;
