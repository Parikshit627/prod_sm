import { useState } from 'react';
import { X, Mail, Search, RefreshCw, Inbox, Send as SendIcon, Archive, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';

interface MailboxViewerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Email {
  id: string;
  from: string;
  to: string;
  cc?: string;
  subject: string;
  body: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'failed' | 'pending';
  attachments: string[];
  refNo?: string;
  assetNo?: string;
}

export function MailboxViewer({ isOpen, onClose }: MailboxViewerProps) {
  const [activeTab, setActiveTab] = useState<'sent' | 'inbox'>('sent');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);

  // TODO: Fetch from mailbox API
  // Expected API: GET /api/mailbox/support@surveymaster.in
  // Response: { emails: Email[], totalCount: number }
  const dummyEmails: Email[] = [
    {
      id: '1',
      from: 'support@surveymaster.in',
      to: 'client@example.com',
      cc: 'agent@example.com',
      subject: 'Survey Confirmation - Asset UP-15DR-6934',
      body: 'Dear Sir/Madam,\n\nThis is to confirm that survey for asset UP-15DR-6934 has been scheduled...',
      timestamp: '15/11/2025 14:30',
      status: 'delivered',
      attachments: [],
      refNo: 'SM0023/TISLA/2025-26/1',
      assetNo: 'UP-15DR-6934'
    },
    {
      id: '2',
      from: 'support@surveymaster.in',
      to: 'workshop@example.com',
      subject: 'Survey Link - Asset UP-15DR-6934',
      body: 'Dear Sir/Madam,\n\nPlease use the link below to upload survey photos...',
      timestamp: '15/11/2025 15:45',
      status: 'delivered',
      attachments: [],
      refNo: 'SM0023/TISLA/2025-26/1',
      assetNo: 'UP-15DR-6934'
    },
    {
      id: '3',
      from: 'support@surveymaster.in',
      to: 'insurer@example.com',
      subject: 'Preliminary Assessment (ILA) - Asset UP-15DR-6934',
      body: 'Dear Sir/Madam,\n\nPlease find attached the Initial Loss Assessment report...',
      timestamp: '16/11/2025 10:20',
      status: 'delivered',
      attachments: ['ILA_Report.pdf', 'Photos.pdf'],
      refNo: 'SM0023/TISLA/2025-26/1',
      assetNo: 'UP-15DR-6934'
    },
  ];

  const filteredEmails = dummyEmails.filter(email => 
    email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.to.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.refNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.assetNo?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const refreshMailbox = () => {
    // TODO: Refresh mailbox from server
    // API: GET /api/mailbox/support@surveymaster.in/refresh
    console.log('[Mailbox] Refreshing emails...');
  };

  const getStatusBadge = (status: Email['status']) => {
    const styles: Record<Email['status'], { bg: string; text: string; label: string }> = {
      sent: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Sent' },
      delivered: { bg: 'bg-green-100', text: 'text-green-700', label: 'Delivered' },
      failed: { bg: 'bg-red-100', text: 'text-red-700', label: 'Failed' },
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Pending' },
    };
    const style = styles[status];
    return (
      <Badge className={`${style.bg} ${style.text} border-0`} style={{ fontSize: '10px', fontWeight: '700' }}>
        {style.label}
      </Badge>
    );
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="bg-white dark:bg-gray-900 rounded-lg shadow-2xl w-full max-w-5xl m-4"
        style={{ height: '85vh', display: 'flex', flexDirection: 'column' }}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-3 border-b dark:border-gray-700" style={{
          background: 'linear-gradient(135deg, #1f7bd6 0%, #3fb0ff 100%)',
          color: 'white',
          height: '60px'
        }}>
          <div className="flex items-center gap-3">
            <Mail size={22} strokeWidth={2.5} />
            <div>
              <div style={{ fontSize: '18px', fontWeight: '700' }}>Mailbox Viewer</div>
              <div style={{ fontSize: '12px', opacity: 0.9, fontWeight: '600' }}>support@surveymaster.in</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={refreshMailbox}
              size="sm"
              className="h-9 px-3"
              style={{ 
                background: 'rgba(255,255,255,0.2)', 
                color: '#fff',
                fontWeight: '700',
                border: '1px solid rgba(255,255,255,0.3)'
              }}
            >
              <RefreshCw size={14} className="mr-1.5" strokeWidth={2.5} />
              Refresh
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

        {/* Tabs & Search */}
        <div className="px-5 py-3 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <div className="flex justify-between items-center mb-3">
            <div className="flex gap-2">
              <Button
                onClick={() => setActiveTab('sent')}
                size="sm"
                variant={activeTab === 'sent' ? 'default' : 'outline'}
                style={activeTab === 'sent' ? {
                  background: 'linear-gradient(135deg, #1f7bd6 0%, #3fb0ff 100%)',
                  color: 'white',
                  fontWeight: '700'
                } : { fontWeight: '600' }}
              >
                <SendIcon size={14} className="mr-1.5" />
                Sent ({dummyEmails.length})
              </Button>
              <Button
                onClick={() => setActiveTab('inbox')}
                size="sm"
                variant={activeTab === 'inbox' ? 'default' : 'outline'}
                style={activeTab === 'inbox' ? {
                  background: 'linear-gradient(135deg, #1f7bd6 0%, #3fb0ff 100%)',
                  color: 'white',
                  fontWeight: '700'
                } : { fontWeight: '600' }}
              >
                <Inbox size={14} className="mr-1.5" />
                Inbox (0)
              </Button>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search emails by subject, recipient, ref no, or asset..."
                className="pl-10 h-9"
                style={{ fontSize: '13px' }}
              />
            </div>
          </div>
        </div>

        {/* Email List & Preview */}
        <div className="flex-1 flex overflow-hidden">
          {/* Email List */}
          <div className="w-2/5 border-r dark:border-gray-700 bg-white dark:bg-gray-900">
            <ScrollArea className="h-full">
              <div className="p-2">
                {filteredEmails.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Mail size={48} className="mx-auto mb-3 opacity-30" />
                    <p style={{ fontWeight: '600' }}>No emails found</p>
                  </div>
                ) : (
                  filteredEmails.map((email) => (
                    <div
                      key={email.id}
                      onClick={() => setSelectedEmail(email)}
                      className={`p-3 mb-2 rounded cursor-pointer transition-colors border ${
                        selectedEmail?.id === email.id
                          ? 'bg-blue-50 border-blue-300 dark:bg-blue-900/20'
                          : 'bg-white border-gray-200 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <div style={{ fontSize: '13px', fontWeight: '700', color: '#1f7bd6' }}>
                          {email.subject}
                        </div>
                        {getStatusBadge(email.status)}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                        <strong>To:</strong> {email.to}
                      </div>
                      {email.refNo && (
                        <div style={{ fontSize: '11px', color: '#999', marginBottom: '2px' }}>
                          Ref: {email.refNo}
                        </div>
                      )}
                      <div className="flex justify-between items-center mt-2">
                        <div style={{ fontSize: '11px', color: '#999', fontWeight: '600' }}>
                          {email.timestamp}
                        </div>
                        {email.attachments.length > 0 && (
                          <Badge variant="outline" style={{ fontSize: '10px' }}>
                            📎 {email.attachments.length}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>

          {/* Email Preview */}
          <div className="flex-1 bg-gray-50 dark:bg-gray-800">
            {selectedEmail ? (
              <ScrollArea className="h-full">
                <div className="p-6">
                  <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border dark:border-gray-700 p-5">
                    <div className="flex justify-between items-start mb-4">
                      <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#1f7bd6' }}>
                        {selectedEmail.subject}
                      </h3>
                      {getStatusBadge(selectedEmail.status)}
                    </div>

                    <div className="mb-4 pb-4 border-b dark:border-gray-700">
                      <div className="grid grid-cols-2 gap-3" style={{ fontSize: '13px' }}>
                        <div>
                          <div style={{ fontWeight: '700', color: '#666', marginBottom: '4px' }}>From:</div>
                          <div style={{ fontWeight: '600' }}>{selectedEmail.from}</div>
                        </div>
                        <div>
                          <div style={{ fontWeight: '700', color: '#666', marginBottom: '4px' }}>To:</div>
                          <div style={{ fontWeight: '600' }}>{selectedEmail.to}</div>
                        </div>
                        {selectedEmail.cc && (
                          <div>
                            <div style={{ fontWeight: '700', color: '#666', marginBottom: '4px' }}>CC:</div>
                            <div style={{ fontWeight: '600' }}>{selectedEmail.cc}</div>
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: '700', color: '#666', marginBottom: '4px' }}>Date:</div>
                          <div style={{ fontWeight: '600' }}>{selectedEmail.timestamp}</div>
                        </div>
                        {selectedEmail.refNo && (
                          <div>
                            <div style={{ fontWeight: '700', color: '#666', marginBottom: '4px' }}>Ref No:</div>
                            <div style={{ fontWeight: '600', color: '#1f7bd6' }}>{selectedEmail.refNo}</div>
                          </div>
                        )}
                        {selectedEmail.assetNo && (
                          <div>
                            <div style={{ fontWeight: '700', color: '#666', marginBottom: '4px' }}>Asset:</div>
                            <div style={{ fontWeight: '600', color: '#8a1414' }}>{selectedEmail.assetNo}</div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mb-4">
                      <div style={{ fontWeight: '700', color: '#666', marginBottom: '8px', fontSize: '13px' }}>
                        Message:
                      </div>
                      <div style={{ 
                        fontSize: '14px', 
                        lineHeight: '1.6', 
                        whiteSpace: 'pre-wrap',
                        color: '#333',
                        fontWeight: '500'
                      }}>
                        {selectedEmail.body}
                      </div>
                    </div>

                    {selectedEmail.attachments.length > 0 && (
                      <div className="pt-4 border-t dark:border-gray-700">
                        <div style={{ fontWeight: '700', color: '#666', marginBottom: '8px', fontSize: '13px' }}>
                          Attachments ({selectedEmail.attachments.length}):
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {selectedEmail.attachments.map((attachment, idx) => (
                            <Badge 
                              key={idx} 
                              variant="outline" 
                              className="cursor-pointer hover:bg-blue-50"
                              style={{ fontSize: '12px', fontWeight: '600', padding: '6px 12px' }}
                            >
                              📎 {attachment}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </ScrollArea>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <Mail size={64} className="mx-auto mb-4 opacity-30" />
                  <p style={{ fontWeight: '600', fontSize: '15px' }}>Select an email to view details</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="px-5 py-2 text-center text-sm text-gray-600 dark:text-gray-400 bg-yellow-50 dark:bg-yellow-900/20 border-t dark:border-gray-700">
          <p style={{ fontWeight: '600' }}>
            📧 TODO: Mailbox integration with support@surveymaster.in - Real-time sync pending
          </p>
        </div>
      </div>
    </div>
  );
}