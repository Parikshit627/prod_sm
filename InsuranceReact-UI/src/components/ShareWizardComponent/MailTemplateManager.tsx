import { useState } from 'react';
import { FileText, Check, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';

interface MailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  isDefault: boolean;
  category: string;
}

interface MailTemplateManagerProps {
  onSelectTemplate: (template: MailTemplate) => void;
  currentTemplateId?: string;
  category: string;
}

export function MailTemplateManager({ onSelectTemplate, currentTemplateId, category }: MailTemplateManagerProps) {
  // TODO: Fetch templates from database
  // Expected API: GET /api/mail-templates?category={category}
  // Response: { templates: MailTemplate[] }
  const [templates] = useState<MailTemplate[]>([
    {
      id: 'conf-1',
      name: 'Standard Confirmation',
      subject: 'Survey Confirmation - Asset {assetNo}',
      body: `Dear Sir/Madam,

This is to confirm that survey for asset {assetNo} has been scheduled.

Ref: {refNo}
Date: {currentDate}

A surveyor will contact you shortly for the inspection.

Best regards,
Survey Team`,
      isDefault: true,
      category: 'confirmation'
    },
    {
      id: 'conf-2',
      name: 'Urgent Confirmation',
      subject: '🚨 URGENT: Survey Confirmation - Asset {assetNo}',
      body: `Dear Sir/Madam,

URGENT NOTICE: Survey for asset {assetNo} has been scheduled on priority basis.

Ref: {refNo}
Date: {currentDate}
Priority Level: HIGH

Our surveyor will contact you within 24 hours.

Best regards,
Survey Team`,
      isDefault: false,
      category: 'confirmation'
    },
    {
      id: 'conf-3',
      name: 'Professional Confirmation',
      subject: 'Survey Appointment Confirmation - {assetNo}',
      body: `Dear Valued Client,

We acknowledge receipt of your survey request for asset {assetNo}.

Reference Number: {refNo}
Scheduled Date: {currentDate}
Expected Completion: Within 48 hours

Our certified surveyor will reach out to coordinate the inspection at your convenience.

Should you have any queries, please feel free to contact us.

Warm regards,
Survey Master Team`,
      isDefault: false,
      category: 'confirmation'
    },
    {
      id: 'link-1',
      name: 'Standard Link Email',
      subject: 'Survey Link - Asset {assetNo}',
      body: `Dear Sir/Madam,

Please use the link below to upload survey photos:
{surveyLink}

This link is valid for 30 days.

Ref: {refNo}
Asset: {assetNo}

Best regards,
Survey Team`,
      isDefault: true,
      category: 'linkSent'
    },
    {
      id: 'link-2',
      name: 'Detailed Link Instructions',
      subject: 'Photo Upload Instructions - {assetNo}',
      body: `Dear Sir/Madam,

Thank you for your cooperation. Please upload survey photos using the secure link below:

📸 Upload Link: {surveyLink}

INSTRUCTIONS:
1. Click the link above
2. Take clear photos of the damaged area
3. Upload from all angles (minimum 4 photos)
4. Ensure good lighting and clarity

⏱️ Link Valid Until: 30 days from today
📋 Reference: {refNo}
🚗 Asset: {assetNo}

For assistance, contact us at support@surveymaster.in

Best regards,
Survey Master Team`,
      isDefault: false,
      category: 'linkSent'
    },
    {
      id: 'papers-1',
      name: 'Standard Document Request',
      subject: 'Papers Pending (LOR) - Asset {assetNo}',
      body: `Dear Sir/Madam,

We require the following documents to proceed with the survey:
- Vehicle Registration Certificate (RC)
- Insurance Policy Copy
- Previous Claim History
- Driving License (Copy)

Please submit at the earliest to avoid delays.

Ref: {refNo}
Asset: {assetNo}

Best regards,
Survey Team`,
      isDefault: true,
      category: 'papersPending'
    },
    {
      id: 'papers-2',
      name: 'Urgent Document Request',
      subject: '⚠️ URGENT: Documents Required - {assetNo}',
      body: `Dear Sir/Madam,

URGENT: The following documents are required immediately:

✅ MANDATORY DOCUMENTS:
- Vehicle Registration Certificate (RC)
- Valid Insurance Policy
- Previous Claim History (if any)
- Driving License
- FIR Copy (if applicable)

⏰ Deadline: Within 24 hours

Delay in submission may affect claim processing.

Ref: {refNo}
Asset: {assetNo}

Please submit at: support@surveymaster.in

Best regards,
Survey Team`,
      isDefault: false,
      category: 'papersPending'
    },
    {
      id: 'ila-1',
      name: 'Standard ILA Report',
      subject: 'Preliminary Assessment (ILA) - Asset {assetNo}',
      body: `Dear Sir/Madam,

Please find attached the Initial Loss Assessment (ILA) report for {assetNo}.

Attached Documents:
- ILA Report
- Survey Photos
- Supporting Documents

Ref: {refNo}

For any queries, please contact our office.

Best regards,
Survey Team`,
      isDefault: true,
      category: 'preliminary'
    },
    {
      id: 'ila-2',
      name: 'Detailed ILA Report',
      subject: 'Initial Loss Assessment Report - {assetNo}',
      body: `Dear Sir/Madam,

We are pleased to submit the Initial Loss Assessment (ILA) report for your review.

📊 ASSESSMENT SUMMARY:
Asset: {assetNo}
Reference: {refNo}
Assessment Date: {currentDate}

📎 ATTACHED DOCUMENTS:
1. Detailed ILA Report (PDF)
2. Survey Photographs (PDF)
3. Supporting Documentation (PDF)

The report contains comprehensive analysis of the loss and our preliminary findings.

Please review the attached documents and contact us for any clarifications.

Best regards,
Survey Master Team`,
      isDefault: false,
      category: 'preliminary'
    }
  ]);

  const filteredTemplates = templates.filter(t => t.category === category);

  return (
    <div className="border rounded-lg bg-white dark:bg-gray-900 dark:border-gray-700">
      <div className="px-4 py-2.5 border-b dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <FileText size={16} className="text-blue-600" strokeWidth={2.5} />
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#1f7bd6' }}>
              Mail Templates ({filteredTemplates.length})
            </div>
          </div>
          <Button
            onClick={() => {
              // TODO: Open template editor for creating new template
              // API: POST /api/mail-templates
              console.log('[Templates] Create new template');
            }}
            size="sm"
            variant="outline"
            className="h-7 px-2"
            style={{ fontSize: '11px', fontWeight: '700' }}
          >
            <Plus size={12} className="mr-1" />
            New
          </Button>
        </div>
      </div>

      <ScrollArea className="h-64">
        <div className="p-2">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText size={32} className="mx-auto mb-2 opacity-30" />
              <p style={{ fontSize: '12px', fontWeight: '600' }}>No templates available</p>
            </div>
          ) : (
            filteredTemplates.map((template) => (
              <div
                key={template.id}
                onClick={() => onSelectTemplate(template)}
                className={`p-3 mb-2 rounded cursor-pointer transition-all border ${
                  currentTemplateId === template.id
                    ? 'bg-blue-50 border-blue-300 shadow-sm dark:bg-blue-900/20'
                    : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300 dark:bg-gray-800 dark:border-gray-700'
                }`}
              >
                <div className="flex justify-between items-start mb-1.5">
                  <div className="flex items-center gap-2 flex-1">
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#1f7bd6' }}>
                      {template.name}
                    </div>
                    {template.isDefault && (
                      <Badge className="bg-green-100 text-green-700 border-0" style={{ fontSize: '9px', fontWeight: '700', padding: '2px 6px' }}>
                        AUTO
                      </Badge>
                    )}
                  </div>
                  {currentTemplateId === template.id && (
                    <Check size={16} className="text-blue-600 flex-shrink-0" strokeWidth={3} />
                  )}
                </div>
                <div style={{ fontSize: '11px', color: '#666', marginBottom: '6px', fontWeight: '600' }}>
                  {template.subject}
                </div>
                <div style={{ 
                  fontSize: '11px', 
                  color: '#999', 
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {template.body.substring(0, 60)}...
                </div>
                <div className="flex justify-end gap-1 mt-2">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      // TODO: Edit template
                      // API: PUT /api/mail-templates/:id
                      console.log('[Templates] Edit:', template.id);
                    }}
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                  >
                    <Edit2 size={11} className="text-blue-600" />
                  </Button>
                  {!template.isDefault && (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        // TODO: Delete template
                        // API: DELETE /api/mail-templates/:id
                        console.log('[Templates] Delete:', template.id);
                      }}
                      size="sm"
                      variant="ghost"
                      className="h-6 w-6 p-0"
                    >
                      <Trash2 size={11} className="text-red-600" />
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      <div className="px-4 py-2 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <p style={{ fontSize: '11px', color: '#666', fontWeight: '600', textAlign: 'center' }}>
          💡 Templates marked with <Badge className="inline-flex bg-green-100 text-green-700 border-0" style={{ fontSize: '8px', padding: '1px 4px', marginLeft: '2px' }}>AUTO</Badge> are used for automatic mails
        </p>
      </div>
    </div>
  );
}