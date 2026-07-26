import { useState, useEffect } from 'react';
import { X, Send, Download } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Checkbox } from '../ui/checkbox';
import { toast } from 'sonner@2.0.3';
import { shareWizardService, EmailHistoryItem } from '../../services';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface EmailDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onEmailSent: () => void;
  mailType: string;
  mailLabel: string;
  caseData: {
    referenceNo?: string;
    asset?: string;
    insuranceClaimId?: string;
    companyGenId?: string;
    [key: string]: any;
  } | null;
  emailHistory: EmailHistoryItem[];
}

interface DocumentRequirement {
  label: string;
  checked: boolean;
}

export function EmailDialog({ 
  isOpen, 
  onClose, 
  onEmailSent, 
  mailType, 
  mailLabel, 
  caseData,
  emailHistory 
}: EmailDialogProps) {
  console.log('[EmailDialog] Component rendered');
  console.log('[EmailDialog] Mail type:', mailType);
  console.log('[EmailDialog] Case data:', caseData);

  const [toEmail, setToEmail] = useState('');
  const [ccEmail, setCcEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [templateName, setTemplateName] = useState('');
  const [docUUIDList, setDocUUIDList] = useState<string[]>([]);
  const [showReminders, setShowReminders] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [filteredHistory, setFilteredHistory] = useState<EmailHistoryItem[]>([]);

  // Document requirements list (for Papers Pending Mail)
  const [requirements, setRequirements] = useState<DocumentRequirement[]>([
    { label: 'Complete KYC details', checked: false },
    { label: 'Incident description (brief write-up and any supporting photos/videos)', checked: false },
    { label: 'Policy copy (including PI/NCB endorsements)', checked: false },
    { label: 'Signed claim form', checked: false },
    { label: 'Repair estimate / Pre-invoice (with GST in company\'s name)', checked: false },
    { label: 'Vehicle documents (RC, tax, fitness, etc.)', checked: true },
    { label: 'Driver\'s license copy (DL)', checked: false },
    { label: 'Occupancy / load challan', checked: false },
    { label: 'FIR / GD / MLC (if applicable)', checked: false },
    { label: 'Affidavit (where required)', checked: false },
    { label: 'Any other relevant evidence', checked: false }
  ]);

  // Map mail types to template names
  const getTemplateNameForMailType = (type: string): string => {
    console.log('[EmailDialog] Mapping mail type to template name:', type);
    
    const mapping: Record<string, string> = {
      'confirmation': 'Intimation Email',
      'papersPending': 'Documents Requirement',
      'submit': 'Survey Wizard Final Submission Email',
      'consent': 'Assessment Submission Email'
    };
    
    return mapping[type] || '';
  };

  // Generate requirements list HTML
  const generateRequirementsList = (): string => {
    console.log('[EmailDialog] Generating requirements list');
    return requirements
      .filter(r => r.checked)
      .map(r => `<li>${r.label}</li>`)
      .join('');
  };

  // Update email body with requirements list
  const updateEmailBody = () => {
    console.log('[EmailDialog] Updating email body with requirements');
    const requirementHTML = generateRequirementsList();
    
    // Replace placeholder with actual requirements list
    setBody(prevBody => {
      const updatedBody = prevBody.replace('${requirementsList}', requirementHTML);
      console.log('[EmailDialog] Email body updated');
      return updatedBody;
    });
  };

  // Fetch email template based on mail type
  const fetchEmailTemplate = async () => {
    console.log('[EmailDialog] Fetching email template for mail type:', mailType);
    
    if (!caseData) {
      console.log('[EmailDialog] No case data available');
      return;
    }

    setIsLoading(true);

    const emailData = {
      insurenceGenId: caseData.insuranceClaimId || '',
      referenceNo: caseData.referenceNo || '',
      companyGenId: caseData.companyGenId || ''
    };

    console.log('[EmailDialog] Email data for template:', emailData);

    try {
      let response;

      // Call the appropriate template API based on mail type
      if (mailType === 'confirmation') {
        console.log('[EmailDialog] Calling Intimation Submit Template API...');
        response = await shareWizardService.getIntimationSubmitTemplate(emailData);
      } else if (mailType === 'papersPending') {
        console.log('[EmailDialog] Calling Document Template API...');
        response = await shareWizardService.getDocumentTemplate(emailData);
      } else if (mailType === 'submit') {
        console.log('[EmailDialog] Calling Final Submit Template API...');
        response = await shareWizardService.getFinalSubmitTemplate(emailData);
      } else if (mailType === 'consent') {
        console.log('[EmailDialog] Calling Assessment Submit Template API...');
        response = await shareWizardService.getAssessmentSubmitTemplate(emailData);
      } else {
        console.log('[EmailDialog] No template API for mail type:', mailType);
        setIsLoading(false);
        return;
      }

      if (response && response.data) {
        console.log('[EmailDialog] ✅ Template fetched successfully:', response.data);
        
        setSubject(response.data.subject || '');
        setBody(response.data.body || '');
        setTemplateName(response.data.templateName || '');
        setDocUUIDList(response.data.docUUIDList || []);

        console.log('[EmailDialog] Template data set:');
        console.log('  - Subject:', response.data.subject);
        console.log('  - Template Name:', response.data.templateName);
        console.log('  - Doc UUID List:', response.data.docUUIDList);
      }

    } catch (error) {
      console.error('[EmailDialog] ❌ Error fetching email template:', error);
      toast.error('Failed to fetch email template');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter email history by template name
  const filterEmailHistory = () => {
    console.log('[EmailDialog] Filtering email history');
    
    const templateNameForType = getTemplateNameForMailType(mailType);
    console.log('[EmailDialog] Template name for filtering:', templateNameForType);
    
    const filtered = emailHistory.filter(email => email.templateName === templateNameForType);
    console.log('[EmailDialog] Filtered history count:', filtered.length);
    
    setFilteredHistory(filtered);
  };

  // Send email
  const sendEmail = async () => {
    console.log('[EmailDialog] Sending email...');

    // Validation
    if (!toEmail) {
      toast.error('Please enter a recipient email address');
      return;
    }

    if (!subject || !body) {
      toast.error('Subject and body are required');
      return;
    }

    setIsSending(true);

    const emailPayload = {
      templateName: templateName,
      to: toEmail,
      cc: ccEmail,
      subject: subject,
      body: body,
      insurenceGenId: caseData?.insuranceClaimId || '',
      referenceNo: caseData?.referenceNo || '',
      companyGenId: caseData?.companyGenId || '',
      attachment: docUUIDList.length > 0,
      docUUIDList: docUUIDList
    };

    console.log('[EmailDialog] Email payload:', emailPayload);

    try {
      const response = await shareWizardService.sendDirectEmail(emailPayload);

      if (response && response.httpStatus === 'OK') {
        console.log('[EmailDialog] ✅ Email sent successfully:', response);
        toast.success('Email sent successfully!');
        onEmailSent(); // Refresh email history in parent
        onClose();
      }

    } catch (error) {
      console.error('[EmailDialog] ❌ Error sending email:', error);
      toast.error('Error sending email');
    } finally {
      setIsSending(false);
    }
  };

  // Download email history as PDF
  const downloadFullHistoryPDF = () => {
    console.log('[EmailDialog] Downloading email history PDF');

    if (!filteredHistory || filteredHistory.length === 0) {
      toast.error('No history available');
      return;
    }

    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    pdf.text('Email History', 14, 10);

    const tableBody: any[] = [];

    filteredHistory.forEach((r: any) => {
      // Remove HTML tags from body
      const bodyText = r.body.replace(/<[^>]+>/g, '');

      // Format date
      const createdDate = new Date(r.createdDtm);
      const formattedDate = `${createdDate.getDate().toString().padStart(2, '0')}/${(createdDate.getMonth() + 1).toString().padStart(2, '0')}/${createdDate.getFullYear()}`;
      
      tableBody.push([
        `To: ${r.emailTo}\nCC: ${r.cc || '-'}\nDate: ${formattedDate}\nSubject: ${r.subject}`
      ]);

      tableBody.push([bodyText]);
      tableBody.push([' ']);
    });

    autoTable(pdf, {
      head: [['Email History']],
      body: tableBody,
      theme: 'grid',
      styles: { fontSize: 9, cellWidth: 'wrap', valign: 'top' },
      columnStyles: { 0: { cellWidth: 190 } }
    });

    pdf.save(`Email-history-${caseData?.referenceNo}.pdf`);
    console.log('[EmailDialog] PDF downloaded successfully');
    toast.success('Email history downloaded');
  };

  // Initialize when dialog opens
  useEffect(() => {
    if (isOpen) {
      console.log('[EmailDialog] Dialog opened, initializing...');
      
      // Reset form
      setToEmail('');
      setCcEmail('');
      setSubject('');
      setBody('');
      setTemplateName('');
      setDocUUIDList([]);
      setShowReminders(false);

      // Fetch template and filter history
      fetchEmailTemplate();
      filterEmailHistory();
    }
  }, [isOpen, mailType]);

  // Update body when requirements change (for Papers Pending Mail)
  useEffect(() => {
    if (mailType === 'papersPending' && body.includes('${requirementsList}')) {
      updateEmailBody();
    }
  }, [requirements]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[10001] p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-4xl animate-in slide-in-from-bottom-4 duration-300"
        style={{ maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-3.5 border-b" style={{
          background: 'linear-gradient(135deg, #1f7bd6 0%, #3fb0ff 100%)',
          color: 'white',
          borderTopLeftRadius: '12px',
          borderTopRightRadius: '12px'
        }}>
          <div>
            <h3 style={{ fontWeight: '700', fontSize: '18px' }}>EMAIL</h3>
            <p style={{ fontSize: '12px', opacity: 0.9 }}>{mailLabel}</p>
          </div>
          <Button 
            onClick={onClose} 
            size="sm"
            className="h-9 px-4"
            style={{ 
              background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', 
              color: '#fff',
              fontWeight: '700'
            }}
          >
            <X size={16} className="mr-1.5" strokeWidth={2.5} />
            Close
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-5 space-y-4">
          {/* To Email */}
          <div>
            <label className="block mb-2" style={{ fontWeight: '600', fontSize: '14px' }}>
              To <span className="text-red-500">*</span>
            </label>
            <Input
              value={toEmail}
              onChange={(e) => setToEmail(e.target.value)}
              placeholder="recipient@example.com"
              className="w-full"
            />
            {!toEmail && (
              <div style={{ color: 'red', fontSize: '12px', marginTop: '4px' }}>
                Please enter a recipient email address.
              </div>
            )}
          </div>

          {/* CC Email */}
          <div>
            <label className="block mb-2" style={{ fontWeight: '600', fontSize: '14px' }}>
              CC
            </label>
            <Input
              value={ccEmail}
              onChange={(e) => setCcEmail(e.target.value)}
              placeholder="cc@example.com"
              className="w-full"
            />
          </div>

          {/* Subject */}
          <div>
            <label className="block mb-2" style={{ fontWeight: '600', fontSize: '14px' }}>
              Subject
            </label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              readOnly
              className="w-full bg-gray-50"
            />
          </div>

          {/* Required Documents (only for Papers Pending Mail) */}
          {mailType === 'papersPending' && (
            <div>
              <label className="block mb-2" style={{ fontWeight: '600', fontSize: '14px' }}>
                Required Documents
              </label>
              <div className="border rounded-lg p-3 bg-gray-50 space-y-2 max-h-48 overflow-auto">
                {requirements.map((req, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Checkbox
                      checked={req.checked}
                      onCheckedChange={(checked) => {
                        console.log('[EmailDialog] Requirement toggled:', req.label, checked);
                        setRequirements(prev => prev.map((r, i) => 
                          i === index ? { ...r, checked: checked as boolean } : r
                        ));
                      }}
                      id={`req-${index}`}
                    />
                    <label 
                      htmlFor={`req-${index}`}
                      className="cursor-pointer"
                      style={{ fontSize: '13px', lineHeight: '1.4' }}
                    >
                      {req.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Body */}
          <div>
            <label className="block mb-2" style={{ fontWeight: '600', fontSize: '14px' }}>
              Body
            </label>
            <div 
              className="border rounded-lg p-4 bg-white min-h-[200px] max-h-[300px] overflow-auto"
              dangerouslySetInnerHTML={{ __html: body }}
              style={{ fontSize: '14px', lineHeight: '1.6' }}
            />
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="text-center text-gray-500" style={{ fontSize: '13px' }}>
              Loading email template...
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t bg-gray-50 flex justify-between items-center" style={{
          borderBottomLeftRadius: '12px',
          borderBottomRightRadius: '12px'
        }}>
          <div className="flex gap-2">
            <Button 
              onClick={onClose} 
              variant="outline"
            >
              Cancel
            </Button>
            <Button 
              onClick={sendEmail}
              disabled={!toEmail || isSending}
              style={{ background: 'linear-gradient(135deg, #1f7bd6 0%, #3fb0ff 100%)', fontWeight: '700' }}
            >
              <Send size={16} className="mr-2" strokeWidth={2.5} />
              {isSending ? 'Sending...' : 'Send'}
            </Button>
            {filteredHistory.length > 0 && (
              <Button 
                onClick={() => setShowReminders(!showReminders)}
                variant="outline"
              >
                {showReminders ? 'Hide Reminders' : 'Show Reminders'}
              </Button>
            )}
            {showReminders && filteredHistory.length > 0 && (
              <Button 
                onClick={downloadFullHistoryPDF}
                variant="outline"
              >
                <Download size={16} className="mr-2" />
                Download History
              </Button>
            )}
          </div>
        </div>

        {/* Reminders Section */}
        {showReminders && filteredHistory.length > 0 && (
          <div className="border-t p-5 bg-gray-50 max-h-96 overflow-auto">
            <h4 style={{ fontWeight: '700', fontSize: '16px', marginBottom: '12px' }}>
              Reminders ({filteredHistory.length})
            </h4>
            <div className="space-y-4">
              {filteredHistory.map((reminder, index) => (
                <div key={index} className="border rounded-lg p-4 bg-white">
                  <h5 style={{ fontWeight: '700', fontSize: '14px', marginBottom: '8px' }}>
                    Reminder {index + 1}
                  </h5>
                  <div style={{ fontSize: '13px', lineHeight: '1.6' }}>
                    <p><strong>To:</strong> {reminder.emailTo}</p>
                    <p><strong>CC:</strong> {reminder.cc || '-'}</p>
                    <p><strong>Subject:</strong> {reminder.subject}</p>
                    <p>
                      <strong>Date:</strong>{' '}
                      {new Date(reminder.createdDtm).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      })}
                    </p>
                    <div 
                      style={{ marginTop: '8px', padding: '8px', background: '#f9fafb', borderRadius: '4px' }}
                      dangerouslySetInnerHTML={{ __html: reminder.body }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
