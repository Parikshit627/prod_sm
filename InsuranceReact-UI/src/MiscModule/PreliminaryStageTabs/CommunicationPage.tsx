/**
 * Communication Page Component
 * 
 * Fourth page of the survey report containing:
 * - Communication with claimant/stakeholders
 * - Email records management
 * - Surveyor details and signature
 * 
 * TODO: When integrating with backend:
 * - Save email records to database
 * - Upload signature to cloud storage
 * - Implement email import from actual mail API
 */

import React, { useState, useRef } from 'react';
import { Plus, Download, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Textarea } from '../../components/ui/textarea';
import { Input } from '../../components/ui/input';
import { SurveyFieldData } from '../../MISC_DUMMY_DATA/SurveyFieldData';
import { generatePdfFromElement } from '../helperFunction/pdfGenerator';

interface CommunicationPageProps {
  fieldData: SurveyFieldData;
  currentFocusedElement: HTMLElement | null;
  onFocus: (element: HTMLElement) => void;
  onFieldChange: (fieldId: string, value: string) => void;
  onFormatUpdate: () => void;
}

export interface CommunicationPageRef {
  generatePdfBase64: () => Promise<string>;
}

interface EmailRecord {
  id: number;
  date: string;
  from: string;
  to: string;
  subject: string;
  summary: string;
}

const CommunicationPage: React.FC<CommunicationPageProps> = React.memo(React.forwardRef<CommunicationPageRef, CommunicationPageProps>((
  {
    fieldData,
    onFocus,
    onFieldChange,
    onFormatUpdate
  },
  ref
) => {
  // Expose generatePdfBase64 method to parent via ref
  React.useImperativeHandle(ref, () => ({
    generatePdfBase64: async () => {
      console.log('[CommunicationPage] === PDF GENERATION START (Using Reusable Helper) ===');
      
      // Use the reusable PDF generator function
      const result = await generatePdfFromElement({
        element: '[data-tab="communication"]',
        scale: 2,
        quality: 0.95,
        margins: { top: 8, right: 8, bottom: 8, left: 8 },
        orientation: 'p',
        format: 'a4',
        enableLogging: true,
        logPrefix: '[CommunicationPage]'
      });
      
      console.log('[CommunicationPage] PDF generation completed using helper function');
      console.log('[CommunicationPage] Result:', {
        fileSizeKB: result.fileSizeKB,
        fileSizeMB: result.fileSizeMB,
        pageCount: result.pageCount
      });
      console.log('[CommunicationPage] === PDF GENERATION COMPLETE ===');
      
      return result.base64;
    }
  }));

  // Email Management State
  const [emails, setEmails] = useState<EmailRecord[]>([
    {
      id: 1,
      date: "2025-01-18 10:30 AM",
      from: "claimant@example.com",
      to: "insurance@company.com",
      subject: "Claim Notification - Policy #CL2025001",
      summary: "Claimant notified about cattle death. Initial claim form submitted. Requested guidance on next steps."
    },
    {
      id: 2,
      date: "2025-01-19 02:15 PM",
      from: "insurance@company.com",
      to: "claimant@example.com",
      subject: "Acknowledgement of Claim - Policy #CL2025001",
      summary: "Acknowledged claim receipt. Assigned survey team. Requested basic documents and incident details."
    }
  ]);

  // Signature State
  const [signature, setSignature] = useState<string | null>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);

  // Email Management Functions
  const addEmail = () => {
    const newEmail: EmailRecord = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      from: "",
      to: "",
      subject: "",
      summary: ""
    };
    setEmails([...emails, newEmail]);
  };

  const deleteEmail = (id: number) => {
    if (confirm('Are you sure you want to delete this email record?')) {
      setEmails(emails.filter(email => email.id !== id));
    }
  };

  const updateEmail = (id: number, field: keyof EmailRecord, value: string) => {
    setEmails(emails.map(email =>
      email.id === id ? { ...email, [field]: value } : email
    ));
  };

  const importEmail = (id: number) => {
    // Simulate importing email data
    updateEmail(id, 'date', "2025-01-21 09:15 AM");
    updateEmail(id, 'from', "claims@insurance.com");
    updateEmail(id, 'to', "surveyor@abc.com");
    updateEmail(id, 'subject', "Follow-up on Claim #CL2025001");
    updateEmail(id, 'summary', "Requesting update on survey findings and required documentation for claim processing.");
  };

  // Signature Upload Functions
  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSignature(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignatureDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSignature(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full h-full" data-tab="communication">
      <div className="w-full h-full flex flex-col bg-white relative overflow-hidden">

        {/* Section 6 Header */}
        <h2 className="mb-1 mt-2" style={{ fontFamily: 'Roboto, sans-serif', fontSize: '13pt' }}>
          6. COMMUNICATION WITH CLAIMANT/STAKE HOLDERS:
        </h2>

        {/* Editable Communication Info Box */}
        <div
          contentEditable
          suppressContentEditableWarning
          onFocus={(e) => onFocus(e.target as HTMLElement)}
          onBlur={(e) => onFieldChange('communication-info', e.target.innerHTML || '')}
          onInput={onFormatUpdate}
          className="w-full p-2 border border-[#ddd] bg-white mt-1 mb-1 min-h-[120px] whitespace-pre-wrap outline-none focus:border-[#0066cc] focus:bg-[#f9fbff]"
          style={{ fontFamily: 'Times New Roman, serif', fontSize: '12pt', lineHeight: '1.1' }}
          dangerouslySetInnerHTML={{ __html: fieldData['communication-info'] || '' }}
        />

        {/* Section 6.1 Header */}
        <h2 className="mt-2 mb-1" style={{ fontFamily: 'Roboto, sans-serif', fontSize: '13pt' }}>
          6.1 Communication
        </h2>

        {/* Mail Container */}
        <div className="w-full mt-2">
          {/* Mail Header */}
          <div className="bg-[#2c5aa0] text-white px-4 py-2.5 flex justify-between items-center rounded-t" style={{ fontFamily: 'Roboto, sans-serif' }}>
            <span>Number of emails: {emails.length}</span>
            <button
              onClick={addEmail}
              className="px-3 py-1.5 bg-[#28a745] text-white border-none rounded cursor-pointer flex items-center gap-1.5 hover:bg-[#218838] transition-colors"
              style={{ fontFamily: 'Roboto, sans-serif', fontSize: '11pt' }}
            >
              <Plus size={16} />
              Add Email Record
            </button>
          </div>

          {/* Email Boxes Container */}
          <div>
            {emails.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-[#666] italic text-center border border-dashed border-[#ccc] rounded mt-2.5">
                <div className="mb-4" style={{ fontSize: '48px', color: '#ccc' }}>✉️</div>
                <div>No email records yet. Click "Add Email Record" to add one.</div>
              </div>
            ) : (
              emails.map((email) => (
                <div key={email.id} className="border border-[#ddd] border-t-0 p-3 relative mb-0 bg-[#fafafa]">
                  {/* Date & Time Row */}
                  <div className="flex items-center mb-2">
                    <span className="min-w-[100px] mr-2.5" style={{ fontFamily: 'Roboto, sans-serif', fontSize: '10pt', fontWeight: 'bold' }}>
                      Date & Time:
                    </span>
                    <Input
                      type="text"
                      value={email.date}
                      onChange={(e) => updateEmail(email.id, 'date', e.target.value)}
                      placeholder="e.g. 2025-01-18 10:30 AM"
                      className="flex-1 max-w-[180px] h-8 mr-2.5 bg-white"
                      style={{ fontFamily: 'Times New Roman, serif', fontSize: '11pt' }}
                    />
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => importEmail(email.id)}
                        className="w-7 h-7 border-none rounded cursor-pointer flex items-center justify-center bg-[#28a745] text-white hover:bg-[#218838] transition-colors"
                        title="Import Mail"
                      >
                        <Download size={14} />
                      </button>
                      <button
                        onClick={() => deleteEmail(email.id)}
                        className="w-7 h-7 border-none rounded cursor-pointer flex items-center justify-center bg-[#dc3545] text-white hover:bg-[#c82333] transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* From Field */}
                  <div className="flex items-center mb-2">
                    <span className="min-w-[100px] mr-2.5" style={{ fontFamily: 'Roboto, sans-serif', fontSize: '10pt', fontWeight: 'bold' }}>
                      From:
                    </span>
                    <Input
                      type="text"
                      value={email.from}
                      onChange={(e) => updateEmail(email.id, 'from', e.target.value)}
                      placeholder="sender@example.com"
                      className="flex-1 h-8 bg-white"
                      style={{ fontFamily: 'Times New Roman, serif', fontSize: '11pt' }}
                    />
                  </div>

                  {/* To Field */}
                  <div className="flex items-center mb-2">
                    <span className="min-w-[100px] mr-2.5" style={{ fontFamily: 'Roboto, sans-serif', fontSize: '10pt', fontWeight: 'bold' }}>
                      To:
                    </span>
                    <Input
                      type="text"
                      value={email.to}
                      onChange={(e) => updateEmail(email.id, 'to', e.target.value)}
                      placeholder="recipient@example.com"
                      className="flex-1 h-8 bg-white"
                      style={{ fontFamily: 'Times New Roman, serif', fontSize: '11pt' }}
                    />
                  </div>

                  {/* Subject Field */}
                  <div className="flex items-center mb-2">
                    <span className="min-w-[100px] mr-2.5" style={{ fontFamily: 'Roboto, sans-serif', fontSize: '10pt', fontWeight: 'bold' }}>
                      Subject:
                    </span>
                    <Input
                      type="text"
                      value={email.subject}
                      onChange={(e) => updateEmail(email.id, 'subject', e.target.value)}
                      placeholder="Email subject"
                      className="flex-1 h-8 bg-white"
                      style={{ fontFamily: 'Times New Roman, serif', fontSize: '11pt' }}
                    />
                  </div>

                  {/* Summary Field */}
                  <div className="mb-2">
                    <span className="block mb-1" style={{ fontFamily: 'Roboto, sans-serif', fontSize: '10pt', fontWeight: 'bold' }}>
                      Summary / Key Points:
                    </span>
                    <Textarea
                      value={email.summary}
                      onChange={(e) => updateEmail(email.id, 'summary', e.target.value)}
                      placeholder="Brief summary of the email content"
                      className="w-full min-h-[60px] bg-white resize-none"
                      style={{ fontFamily: 'Times New Roman, serif', fontSize: '11pt', lineHeight: '1.4' }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Signature Section */}
        <div className="flex mt-8 border-t border-[#ddd] pt-5">
          {/* Surveyor Details */}
          <div
            className="flex-1 whitespace-pre-wrap outline-none"
            style={{ fontFamily: 'Times New Roman, serif', fontSize: '12pt', lineHeight: '1.5' }}
            contentEditable
            suppressContentEditableWarning
            onFocus={(e) => onFocus(e.target as HTMLElement)}
            onBlur={(e) => onFieldChange('surveyor-details', e.target.textContent || '')}
            onInput={onFormatUpdate}
          >
            {fieldData['surveyor-details'] || ''}
          </div>

          {/* Signature Box */}
          <div className="flex-1 flex flex-col items-end">
            <div
              onClick={() => signatureInputRef.current?.click()}
              onDrop={handleSignatureDrop}
              onDragOver={(e) => e.preventDefault()}
              className="w-[200px] h-[80px] border border-dashed border-[#999] flex flex-col items-center justify-center text-[#666] bg-[#f5f5f5] cursor-pointer hover:border-[#0066cc] hover:bg-[#e6f2ff] transition-colors"
              style={{ fontSize: '10pt' }}
            >
              {signature ? (
                <img src={signature} alt="Signature" className="max-w-full max-h-full" />
              ) : (
                <span>[Drag and drop signature here]</span>
              )}
            </div>
            <div className="mt-1.5 text-[#666]" style={{ fontFamily: 'Roboto, sans-serif', fontSize: '10pt' }}>
              Authorized Signature
            </div>
            <input
              ref={signatureInputRef}
              type="file"
              accept="image/*"
              onChange={handleSignatureUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* Watermark - Bottom Left */}
        <div className="absolute bottom-1 left-0">
        </div>

        {/* Page Number - Bottom Right */}
        <div className="absolute bottom-1 right-1 text-[10pt] font-semibold font-roboto-condensed">Page-4</div>
      </div>
    </div>
  );
}));

CommunicationPage.displayName = 'CommunicationPage';

export default CommunicationPage;
