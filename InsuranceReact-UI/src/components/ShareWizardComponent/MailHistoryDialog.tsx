import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { X, Clock, User, FileText } from 'lucide-react';

interface MailHistoryItem {
  id: string;
  timestamp: string;
  to: string;
  cc: string[];
  subject: string;
  status: 'sent' | 'failed' | 'pending';
}

interface MailHistoryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  mailType: string;
  mailLabel: string;
}

// TODO: Fetch actual mail history from database
// Expected API endpoint: GET /api/mail-history/:mailType
const DUMMY_HISTORY: MailHistoryItem[] = [
  {
    id: '1',
    timestamp: '15/10/2025 14:30',
    to: 'insurer@example.com',
    cc: ['insured@example.com', 'workshop@example.com'],
    subject: 'Survey Confirmation - Asset UP-15DR-6934',
    status: 'sent'
  },
  {
    id: '2',
    timestamp: '12/10/2025 11:15',
    to: 'insurer@example.com',
    cc: ['insured@example.com'],
    subject: 'Survey Confirmation - Asset UP-15DR-6934',
    status: 'sent'
  }
];

export function MailHistoryDialog({ isOpen, onClose, mailType, mailLabel }: MailHistoryDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[10001] p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl animate-in slide-in-from-bottom-4 duration-300"
        style={{ maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b" style={{
          background: 'linear-gradient(135deg, #1f7bd6 0%, #3fb0ff 100%)',
          color: 'white',
          borderTopLeftRadius: '12px',
          borderTopRightRadius: '12px'
        }}>
          <div>
            <h3 style={{ fontWeight: '700', fontSize: '17px', marginBottom: '2px' }}>Mail History</h3>
            <p style={{ fontSize: '12px', opacity: 0.9 }}>{mailLabel}</p>
          </div>
          <Button 
            onClick={onClose} 
            variant="ghost" 
            size="sm"
            className="text-white hover:bg-white/20"
          >
            <X size={18} />
          </Button>
        </div>

        {/* Content */}
        <ScrollArea className="flex-1 p-4">
          {DUMMY_HISTORY.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FileText size={48} className="mx-auto mb-3 opacity-30" />
              <p style={{ fontSize: '14px' }}>No mail history available</p>
            </div>
          ) : (
            <div className="space-y-3">
              {DUMMY_HISTORY.map((item) => (
                <div 
                  key={item.id} 
                  className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-gray-400" />
                      <span style={{ fontSize: '13px', fontWeight: '600' }}>{item.timestamp}</span>
                    </div>
                    <Badge 
                      variant={item.status === 'sent' ? 'default' : 'destructive'}
                      className="text-xs"
                    >
                      {item.status.toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="space-y-1 text-sm">
                    <div className="flex items-start gap-2">
                      <User size={14} className="text-gray-400 mt-0.5" />
                      <div>
                        <span className="font-semibold text-xs text-gray-500">To:</span>{' '}
                        <span style={{ fontSize: '13px' }}>{item.to}</span>
                      </div>
                    </div>
                    
                    {item.cc.length > 0 && (
                      <div className="flex items-start gap-2 ml-6">
                        <span className="font-semibold text-xs text-gray-500">CC:</span>{' '}
                        <span style={{ fontSize: '13px' }}>{item.cc.join(', ')}</span>
                      </div>
                    )}
                    
                    <div className="flex items-start gap-2">
                      <FileText size={14} className="text-gray-400 mt-0.5" />
                      <div>
                        <span className="font-semibold text-xs text-gray-500">Subject:</span>{' '}
                        <span style={{ fontSize: '13px' }}>{item.subject}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <div className="p-3 border-t bg-gray-50 flex justify-end" style={{
          borderBottomLeftRadius: '12px',
          borderBottomRightRadius: '12px'
        }}>
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}