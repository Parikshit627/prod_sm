import React, { useMemo } from 'react';
import { useSurveyState } from '../context/SurveyContext';
import { useToast } from '../context/ToastContext';

export default function ShareModal({ onClose }: { onClose: () => void }) {
  const { claim } = useSurveyState();
  const { toast } = useToast();

  const link = useMemo(
    () => 'https://survey.taskinsurance.in/fs/' + (claim.claimRefNo || '').replace(/\//g, '-'),
    [claim.claimRefNo]
  );

  const copyLink = () => {
    navigator.clipboard?.writeText(link);
    toast('Link copied', 'success');
  };

  const message = 'SurveyMaster claim ' + (claim.claimRefNo || '') + ' — ' + link;

  return (
    <div className="modal-overlay show" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box">
        <button className="modal-close" onClick={onClose}>✕</button>
        <h3>Share this claim</h3>
        <p className="modal-sub">Hand off to another surveyor, or bring in whoever's on-site with you.</p>
        <div className="share-link-row">
          <input type="text" readOnly value={link} />
          <button className="share-copy-btn" onClick={copyLink}>Copy</button>
        </div>
        <div className="share-channels">
          <button className="share-channel-btn wa" onClick={() => window.open('https://wa.me/?text=' + encodeURIComponent(message), '_blank', 'noopener')}>
            💬<span>WhatsApp</span>
          </button>
          <button className="share-channel-btn sms" onClick={() => { window.location.href = 'sms:?body=' + encodeURIComponent(message); }}>
            ✉️<span>SMS</span>
          </button>
          <button className="share-channel-btn email" onClick={() => { window.location.href = 'mailto:?subject=' + encodeURIComponent('SurveyMaster claim ' + (claim.claimRefNo || '')) + '&body=' + encodeURIComponent(message); }}>
            📧<span>Email</span>
          </button>
        </div>
      </div>
    </div>
  );
}

