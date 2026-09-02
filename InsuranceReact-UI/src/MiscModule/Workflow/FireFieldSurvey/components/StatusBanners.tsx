import React from 'react';
import { useSurveyState, useSurveyDispatch } from '../context/SurveyContext';
import { computeBasicProgress, computeAdvancedTrigger } from '../utils/logic';

export function ProgressBar() {
  const state = useSurveyState();
  const { dispatch } = useSurveyDispatch();
  const { submitted } = state;
  const prog = computeBasicProgress(state);

  return (
    <div className="progress-bar-wrap">
      <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: prog.pct + '%' }} /></div>
      <span className="progress-bar-text">{prog.pct}% complete ({prog.filled}/{prog.total} mandatory)</span>
      <span className="required-legend">
        <span className="sentiment-dot good"></span>Favourable <span className="sentiment-dot concern"></span>Concern / exclusion-linked
      </span>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--text-muted)', cursor: 'pointer', marginLeft: 'auto' }}>
        <input
          type="checkbox" style={{ width: 'auto', accentColor: 'var(--maroon)' }}
          checked={state.manualOverride} disabled={submitted}
          onChange={e => dispatch({ type: 'SET_MANUAL_OVERRIDE', checked: e.target.checked })}
        />
        Escalate to Advanced manually
      </label>
    </div>
  );
}

export function MilestoneBanner() {
  const state = useSurveyState();
  if (!state.ps01) return null;
  const prog = computeBasicProgress(state);
  const show = prog.total > 0 && prog.filled === prog.total;
  return (
    <div className={`milestone-banner${show ? ' show' : ''}`}>
      ✅ <strong>Basic Survey complete</strong> — this claim is ready to submit unless escalated to Advanced review below.
    </div>
  );
}

export function LockedBanner() {
  const { submitted } = useSurveyState();
  return (
    <div className={`locked-banner${submitted ? ' show' : ''}`}>
      🔒 <strong>This survey is submitted and locked.</strong> All fields, the peril selection, and checklists are read-only. Tap <strong>Edit</strong> in the footer to reopen it — sections can still be expanded to review while locked.
    </div>
  );
}

export function AdvancedTriggerBanner() {
  const state = useSurveyState();
  const { dispatch } = useSurveyDispatch();
  const reasons = computeAdvancedTrigger(state);

  if (!reasons.length && state.stage !== 'advanced') return null;

  return (
    <div className="tier-banner" style={{ display: 'block' }}>
      {reasons.length ? (
        <>
          🛡️ <strong>Advanced tier triggered</strong> — complete these sections to make this settlement audit-defensible. Reason(s):{' '}
          {reasons.map((r, i) => <span key={i} className="reason-tag">{r}</span>)}
          {state.stage !== 'advanced' && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'SET_STAGE', stage: 'advanced' })}
              style={{ marginLeft: 8, background: 'var(--navy)', color: '#fff', border: 'none', padding: '4px 14px', borderRadius: 16, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
            >Go to Advanced →</button>
          )}
        </>
      ) : (
        <>🛡️ <strong>Viewing Advanced tier manually</strong> — no auto-trigger condition is currently met for this claim, but you can complete these sections for any complex or high-value claim at your discretion.</>
      )}
    </div>
  );
}
