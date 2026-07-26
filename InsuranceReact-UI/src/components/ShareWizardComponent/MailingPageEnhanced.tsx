import { useState } from 'react';
import { X, Send, Plus, Trash2, Mail, Paperclip, CheckCircle2, Inbox, Type, Palette, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, FileText } from 'lucide-react';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Checkbox } from '../ui/checkbox';
import { MailboxViewer } from './MailboxViewer';
import { MailTemplateManager } from './MailTemplateManager';
import { toast } from 'sonner@2.0.3';

interface MailingPageEnhancedProps {
  isOpen: boolean;
  onClose: () => void;
  onSendMail: (timestamp: string) => void;
  mailType: string;
  mailLabel: string;
}

interface Attachment {
  id: string;
  name: string;
  selected: boolean;
}

interface MailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  isDefault: boolean;
  category: string;
}

interface TextFormatting {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: 'left' | 'center' | 'right';
  fontSize: number;
  color: string;
}

// TODO: Fetch contact emails from database based on asset/survey
// Expected API endpoint: GET /api/contacts/:assetId
const DUMMY_CONTACTS = {
  insurer: 'insurer@example.com',
  insured: 'insured@example.com',
  workshop: 'workshop@example.com'
};

// TODO: Fetch available attachments from database
// Expected API endpoint: GET /api/attachments/:assetId
const getAvailableAttachments = (): Attachment[] => [
  { id: '1', name: 'Survey_Report.pdf', selected: true },
  { id: '2', name: 'Photos.zip', selected: true },
  { id: '3', name: 'Documents.zip', selected: false },
  { id: '4', name: 'Scrutiny_Sheet.pdf', selected: false },
  { id: '5', name: 'Cover_Page.pdf', selected: false },
  { id: '6', name: 'Fee_Bill.pdf', selected: false }
];

export function MailingPageEnhanced({ isOpen, onClose, onSendMail, mailType, mailLabel }: MailingPageEnhancedProps) {
  const [toEmail, setToEmail] = useState('support@surveymaster.in');
  const [ccEmails, setCcEmails] = useState<string[]>([DUMMY_CONTACTS.insured, DUMMY_CONTACTS.workshop]);
  const [subject, setSubject] = useState('Survey Confirmation - Asset UP-15DR-6934');
  const [body, setBody] = useState('Dear Sir/Madam,\n\nThis is to confirm that survey for asset UP-15DR-6934 has been scheduled.\n\nRef: SM0023/TISLA/2025-26/1\n\nBest regards,\nSurvey Team');
  const [newCc, setNewCc] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>(getAvailableAttachments());
  const [mailboxViewerOpen, setMailboxViewerOpen] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [formatting, setFormatting] = useState<TextFormatting>({
    bold: false,
    italic: false,
    underline: false,
    align: 'left',
    fontSize: 14,
    color: '#000000'
  });

  const addCcEmail = () => {
    if (newCc && !ccEmails.includes(newCc)) {
      setCcEmails([...ccEmails, newCc]);
      setNewCc('');
    }
  };

  const removeCcEmail = (email: string) => {
    setCcEmails(ccEmails.filter(e => e !== email));
  };

  const toggleAttachment = (id: string) => {
    setAttachments(prev => prev.map(att => 
      att.id === id ? { ...att, selected: !att.selected } : att
    ));
  };

  const selectAllAttachments = () => {
    const allSelected = attachments.every(att => att.selected);
    setAttachments(prev => prev.map(att => ({ ...att, selected: !allSelected })));
  };

  const handleTemplateSelect = (template: MailTemplate) => {
    setSubject(template.subject);
    setBody(template.body);
    toast.success(`Template "${template.name}" applied`);
  };

  const toggleFormatting = (format: keyof Omit<TextFormatting, 'fontSize' | 'color' | 'align'>) => {
    setFormatting(prev => ({ ...prev, [format]: !prev[format] }));
  };

  const changeFontSize = (size: number) => {
    setFormatting(prev => ({ ...prev, fontSize: size }));
  };

  const changeTextColor = (color: string) => {
    setFormatting(prev => ({ ...prev, color }));
  };

  const changeAlignment = (align: 'left' | 'center' | 'right') => {
    setFormatting(prev => ({ ...prev, align }));
  };

  // TODO: Integrate with actual email sending service via support@surveymaster.in
  // Expected API endpoint: POST /api/mails/send
  // Will store in support@surveymaster.in mailbox for tracking
  const handleSend = () => {
    if (!toEmail || !subject || !body) {
      toast.error('Please fill in all required fields');
      return;
    }

    const now = new Date();
    const timestamp = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const selectedAttachments = attachments.filter(att => att.selected);
    
    // TODO: Send email via API with attachments from support@surveymaster.in
    const emailPayload = {
      from: 'support@surveymaster.in',
      mailType,
      to: toEmail,
      cc: ccEmails,
      subject,
      body,
      timestamp,
      attachments: selectedAttachments.map(att => att.name),
      formatting
    };
    
    console.log('[Email Sent via support@surveymaster.in]', emailPayload);

    onSendMail(timestamp);
    toast.success('Email sent successfully from support@surveymaster.in!');
    onClose();
  };

  if (!isOpen) return null;

  const textareaStyle = {
    fontSize: `${formatting.fontSize}px`,
    color: formatting.color,
    textAlign: formatting.align,
    fontWeight: formatting.bold ? 'bold' : 'normal',
    fontStyle: formatting.italic ? 'italic' : 'normal',
    textDecoration: formatting.underline ? 'underline' : 'none',
    lineHeight: '1.6'
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[10000] p-4 animate-in fade-in duration-200">
        <div 
          className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-6xl animate-in slide-in-from-bottom-4 duration-300"
          style={{ height: '90vh', display: 'flex', flexDirection: 'column' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center px-5 py-3.5 border-b dark:border-gray-700" style={{
            background: 'linear-gradient(135deg, #1f7bd6 0%, #3fb0ff 100%)',
            color: 'white',
            borderTopLeftRadius: '12px',
            borderTopRightRadius: '12px'
          }}>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <Mail size={22} strokeWidth={2.5} />
              </div>
              <div>
                <h3 style={{ fontWeight: '700', fontSize: '19px', marginBottom: '2px' }}>{mailLabel}</h3>
                <p style={{ fontSize: '12px', opacity: 0.9, fontWeight: '600' }}>From: support@surveymaster.in</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setMailboxViewerOpen(true)}
                size="sm"
                className="h-9 px-3"
                style={{ 
                  background: 'rgba(255,255,255,0.2)', 
                  color: '#fff',
                  fontWeight: '700',
                  border: '1px solid rgba(255,255,255,0.3)'
                }}
              >
                <Inbox size={14} className="mr-1.5" strokeWidth={2.5} />
                Mailbox
              </Button>
              <Button 
                onClick={onClose} 
                size="sm"
                className="h-9 px-4 shadow-lg"
                style={{ 
                  background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', 
                  color: '#fff',
                  fontWeight: '700',
                  border: '2px solid rgba(255,255,255,0.3)'
                }}
              >
                <X size={16} className="mr-1.5" strokeWidth={2.5} />
                Close
              </Button>
            </div>
          </div>

          {/* Content Area with Sidebar */}
          <div className="flex-1 flex overflow-hidden">
            {/* Main Content */}
            <div className="flex-1 overflow-auto p-5">
              <div className="space-y-4">
                {/* To Field */}
                <div>
                  <label className="block mb-2" style={{ fontWeight: '600', fontSize: '14px', color: '#374151' }}>
                    To: <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={toEmail}
                    onChange={(e) => setToEmail(e.target.value)}
                    placeholder="recipient@example.com"
                    className="w-full"
                    style={{ fontSize: '14px' }}
                  />
                </div>

                {/* CC Field */}
                <div>
                  <label className="block mb-2" style={{ fontWeight: '600', fontSize: '14px', color: '#374151' }}>
                    CC:
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {ccEmails.map((email, idx) => (
                      <Badge key={idx} variant="secondary" className="pl-2.5 pr-1.5 py-1.5 gap-1.5">
                        <span style={{ fontSize: '13px' }}>{email}</span>
                        <Button
                          onClick={() => removeCcEmail(email)}
                          variant="ghost"
                          size="sm"
                          className="h-4 w-4 p-0 hover:bg-red-100"
                        >
                          <Trash2 size={11} className="text-red-600" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={newCc}
                      onChange={(e) => setNewCc(e.target.value)}
                      placeholder="Add CC email address"
                      className="flex-1"
                      style={{ fontSize: '14px' }}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCcEmail();
                        }
                      }}
                    />
                    <Button onClick={addCcEmail} variant="outline" size="sm">
                      <Plus size={16} className="mr-1" />
                      Add
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Subject Field */}
                <div>
                  <label className="block mb-2" style={{ fontWeight: '600', fontSize: '14px', color: '#374151' }}>
                    Subject: <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full"
                    style={{ fontSize: '14px' }}
                  />
                </div>

                {/* Rich Text Toolbar */}
                <div>
                  <label className="block mb-2" style={{ fontWeight: '600', fontSize: '14px', color: '#374151' }}>
                    Message: <span className="text-red-500">*</span>
                  </label>
                  <div className="border rounded-t-lg p-2 bg-gray-50 dark:bg-gray-800 flex flex-wrap gap-1 items-center">
                    {/* Font Size */}
                    <select 
                      value={formatting.fontSize}
                      onChange={(e) => changeFontSize(Number(e.target.value))}
                      className="h-8 px-2 rounded border bg-white text-sm"
                    >
                      <option value="12">12</option>
                      <option value="14">14</option>
                      <option value="16">16</option>
                      <option value="18">18</option>
                      <option value="20">20</option>
                      <option value="24">24</option>
                    </select>

                    <div className="h-6 w-px bg-gray-300 mx-1" />

                    {/* Bold */}
                    <Button
                      onClick={() => toggleFormatting('bold')}
                      size="sm"
                      variant={formatting.bold ? 'default' : 'outline'}
                      className="h-8 w-8 p-0"
                      title="Bold"
                    >
                      <Bold size={14} />
                    </Button>

                    {/* Italic */}
                    <Button
                      onClick={() => toggleFormatting('italic')}
                      size="sm"
                      variant={formatting.italic ? 'default' : 'outline'}
                      className="h-8 w-8 p-0"
                      title="Italic"
                    >
                      <Italic size={14} />
                    </Button>

                    {/* Underline */}
                    <Button
                      onClick={() => toggleFormatting('underline')}
                      size="sm"
                      variant={formatting.underline ? 'default' : 'outline'}
                      className="h-8 w-8 p-0"
                      title="Underline"
                    >
                      <Underline size={14} />
                    </Button>

                    <div className="h-6 w-px bg-gray-300 mx-1" />

                    {/* Align Left */}
                    <Button
                      onClick={() => changeAlignment('left')}
                      size="sm"
                      variant={formatting.align === 'left' ? 'default' : 'outline'}
                      className="h-8 w-8 p-0"
                      title="Align Left"
                    >
                      <AlignLeft size={14} />
                    </Button>

                    {/* Align Center */}
                    <Button
                      onClick={() => changeAlignment('center')}
                      size="sm"
                      variant={formatting.align === 'center' ? 'default' : 'outline'}
                      className="h-8 w-8 p-0"
                      title="Align Center"
                    >
                      <AlignCenter size={14} />
                    </Button>

                    {/* Align Right */}
                    <Button
                      onClick={() => changeAlignment('right')}
                      size="sm"
                      variant={formatting.align === 'right' ? 'default' : 'outline'}
                      className="h-8 w-8 p-0"
                      title="Align Right"
                    >
                      <AlignRight size={14} />
                    </Button>

                    <div className="h-6 w-px bg-gray-300 mx-1" />

                    {/* Text Color */}
                    <div className="flex items-center gap-1">
                      <Palette size={14} className="text-gray-600" />
                      <input
                        type="color"
                        value={formatting.color}
                        onChange={(e) => changeTextColor(e.target.value)}
                        className="h-8 w-12 rounded border cursor-pointer"
                        title="Text Color"
                      />
                    </div>
                  </div>
                  
                  <Textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={10}
                    className="rounded-t-none border-t-0"
                    style={textareaStyle as any}
                  />
                </div>

                {/* Auto Attachments */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="flex items-center gap-2" style={{ fontWeight: '600', fontSize: '14px', color: '#374151' }}>
                      <Paperclip size={16} />
                      Auto Attachments:
                    </label>
                    <Button
                      onClick={selectAllAttachments}
                      variant="ghost"
                      size="sm"
                      className="text-xs"
                    >
                      {attachments.every(att => att.selected) ? 'Deselect All' : 'Select All'}
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-3 bg-gray-50 rounded-lg border">
                    {attachments.map(att => (
                      <div 
                        key={att.id} 
                        className="flex items-center gap-2 p-2 bg-white rounded border hover:border-blue-300 transition-colors"
                      >
                        <Checkbox
                          checked={att.selected}
                          onCheckedChange={() => toggleAttachment(att.id)}
                          id={`att-${att.id}`}
                        />
                        <label 
                          htmlFor={`att-${att.id}`}
                          className="flex-1 cursor-pointer flex items-center gap-2"
                          style={{ fontSize: '13px' }}
                        >
                          {att.selected && <CheckCircle2 size={14} className="text-green-600" />}
                          <span className={att.selected ? 'font-semibold' : ''}>{att.name}</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Template Variables Info */}
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                  <div className="w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span style={{ fontSize: '13px', fontWeight: '700', color: 'white' }}>i</span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#92400e', lineHeight: '1.5' }}>
                    <strong>Template Variables:</strong> {'{{assetNo}}'}, {'{{refNo}}'}, {'{{surveyLink}}'} will be automatically replaced when sent from support@surveymaster.in
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar - Templates */}
            <div className="w-80 border-l dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-4 overflow-auto">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText size={18} className="text-blue-600" strokeWidth={2.5} />
                  <h4 style={{ fontSize: '15px', fontWeight: '700' }}>Templates</h4>
                </div>
              </div>
              <MailTemplateManager
                onSelectTemplate={handleTemplateSelect}
                category={mailType}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex justify-between items-center" style={{
            borderBottomLeftRadius: '12px',
            borderBottomRightRadius: '12px'
          }}>
            <div style={{ fontSize: '13px', color: '#6b7280' }} className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              {attachments.filter(att => att.selected).length} attachment(s) • From: support@surveymaster.in
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={onClose} 
                variant="outline"
                className="px-4"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSend}
                className="px-6"
                style={{ background: 'linear-gradient(135deg, #1f7bd6 0%, #3fb0ff 100%)', fontWeight: '700' }}
              >
                <Send size={16} className="mr-2" strokeWidth={2.5} />
                Send Mail
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Mailbox Viewer */}
      <MailboxViewer 
        isOpen={mailboxViewerOpen}
        onClose={() => setMailboxViewerOpen(false)}
      />
    </>
  );
}