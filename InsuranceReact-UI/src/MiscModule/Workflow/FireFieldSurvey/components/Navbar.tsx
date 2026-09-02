import React from 'react';
import { useSurveyState, useSurveyDispatch, getAvailablePerilTiles } from '../context/SurveyContext';
import { computeBasicProgress, computeAdvancedProgress } from '../utils/logic';
import { useToast } from '../context/ToastContext';

export default function Navbar({ onOpenReport, onOpenShare }: { onOpenReport: () => void; onOpenShare: () => void }) {
  const state = useSurveyState();
  const { dispatch } = useSurveyDispatch();
  const { toast } = useToast();
  const { claim, ps01, ps09, stage, interviewMode } = state;

  const basicProg = computeBasicProgress(state);
  const advProg = computeAdvancedProgress(state);
  const activeTile = ps01 ? getAvailablePerilTiles(ps09).find(t => t.key === ps01) : null;

  return (
    <nav className="navbar">
      <div className="nav-left">
        <span className="brand-mark">SURVEYMASTER</span>
        <div className="claim-badge-wrap">
          <span className="claim-label">Claim</span>
          <span className="claim-value">{claim.claimRefNo}</span>
          {ps01 && <span className="claim-peril-pill" style={{ display: 'inline-block' }}>{activeTile ? activeTile.icon + ' ' : ''}{ps01}</span>}
          <button className="switch-case-link" onClick={() => toast('Claim context will be provided by the Intimation module + main dashboard once connected — not a standalone screen in this module', '')}>Switch case</button>
        </div>
      </div>
      <div className="nav-actions" style={{ display: 'flex', alignItems: 'center' }}>
        <button
          id="interviewHelperBtn"
          className={`nav-icon-btn${interviewMode ? ' active' : ''}`}
          title="Interview Helper — filter to on-site questions, in call order"
          style={{ fontSize: 15, width: 'auto', borderRadius: 20, padding: '0 14px', gap: 6, display: 'flex' }}
          onClick={() => { dispatch({ type: 'TOGGLE_INTERVIEW' }); toast(!interviewMode ? 'Interview Helper on — call-order view' : 'Interview Helper off — full form', ''); }}
        >📞 <span className="label-text" style={{ fontSize: 12, fontWeight: 700 }}>Interview</span></button>
        <button className="nav-icon-btn" title="Report preview" style={{ marginLeft: 6, display: 'flex' }} onClick={onOpenReport}>📄</button>
        <button className="nav-icon-btn" title="Share / hand off claim" style={{ marginLeft: 6, display: 'flex' }} onClick={onOpenShare}>🔗</button>
        <div className="nav-right" style={{ display: 'flex' }}>
          <button className={`stage-btn${stage === 'basic' ? ' active' : ''}`} onClick={() => dispatch({ type: 'SET_STAGE', stage: 'basic' })}>
            <span className="icon">📋</span><span className="label-text">Basic</span>
            <span className="stage-count">{basicProg.total ? `${basicProg.filled}/${basicProg.total}` : ''}</span>
          </button>
          <button className={`stage-btn${stage === 'advanced' ? ' active' : ''}`} onClick={() => dispatch({ type: 'SET_STAGE', stage: 'advanced' })}>
            <span className="icon">🛡️</span><span className="label-text">Advanced</span>
            <span className="stage-count">{advProg.total ? `${advProg.filled}/${advProg.total}` : ''}</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
