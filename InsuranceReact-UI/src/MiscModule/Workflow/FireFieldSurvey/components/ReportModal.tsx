import React, { useMemo, useState } from 'react';
import { useSurveyState } from '../context/SurveyContext';
import { buildBasicReportRows, buildAdvancedReportRows, buildTimelineEvents, buildTimelineSVG } from '../utils/report';
import { computeAdvancedTrigger } from '../utils/logic';
import type { ReportRow } from '../types';

function ReportTable({ rows }: { rows: ReportRow[] }) {
  return (
    <table className="rpt">
      <colgroup><col /><col /><col /></colgroup>
      <thead><tr><th style={{ textAlign: 'center' }}>Sr.</th><th>Field</th><th>Description / Value</th></tr></thead>
      <tbody>
        {rows.map((r, i) => {
          if (r.type === 'group') {
            return <tr key={`g-${i}`} className="rg-basic"><td className="gi">{r.icon}</td><td className="gt" colSpan={2}>{r.label}</td></tr>;
          }
          const v = String(r.value || '').trim();
          return (
            <tr key={`r-${i}`}>
              <td className="sr">{r.sn}</td>
              <td className="ev">{r.label}</td>
              <td className={`dv${v ? '' : ' empty'}${r.mono && v ? ' mono' : ''}`}>
                {v ? v.split('\n').map((line, li) => <React.Fragment key={li}>{li > 0 && <br />}{line}</React.Fragment>) : '—'}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function ReportPaper({
  showTimeline = true,
  inkMode = false,
}: {
  showTimeline?: boolean;
  inkMode?: boolean;
}) {
  const state = useSurveyState();
  const basicRows = useMemo(() => buildBasicReportRows(state), [state]);
  const advResult = useMemo(() => buildAdvancedReportRows(state), [state]);
  const advTriggered = useMemo(() => computeAdvancedTrigger(state), [state]);
  const timelineEvents = useMemo(() => buildTimelineEvents(state), [state]);
  const timelineSVG = useMemo(() => buildTimelineSVG(timelineEvents), [timelineEvents]);

  return (
    <div className={`report-paper${showTimeline ? '' : ' no-timeline'}${inkMode ? ' ink-mode' : ''}`}>
      <div className="gi-lh">
        <div className="gi-lh-name">SurveyMaster</div>
        <div className="gi-lh-subrow">
          <span className="gi-lh-sub">Fire Ins. Claim</span>
          <div className="gi-lh-ref-blk"><span className="gi-lh-ref-prefix">Claim Ref</span><span className="gi-lh-ref-num">{state.claim.claimRefNo || '—'}</span></div>
        </div>
      </div>
      <div className="gi-sec-head"><h1>General Information</h1></div>

      <div className="leg-bar basic">
        <span className="leg-bar-title">📋&ensp;Basic Survey</span>
        <span className="leg-bar-detail">{state.claim.insuredName || ''}{state.claim.insuredName ? ' · ' : ''}{state.ps01 || 'Peril not set'}</span>
      </div>
      <ReportTable rows={basicRows} />

      <div className="leg-bar adv">
        <span className="leg-bar-title">🛡️&ensp;Advanced Survey</span>
        <span className="leg-bar-detail">{advTriggered.length ? advTriggered.length + ' trigger reason(s)' : 'Not auto-triggered'}</span>
      </div>
      {advResult.emptyNote
        ? <p style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic', padding: '8px 2px' }}>{advResult.emptyNote}</p>
        : <ReportTable rows={advResult.rows} />}

      <div className="tl-section">
        <div className="tl-head"><h3>Claim Timeline</h3></div>
        {timelineSVG
          ? <div dangerouslySetInnerHTML={{ __html: timelineSVG }} />
          : <p style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', padding: '14px 0' }}>Complete date fields in the survey (Date of Loss, FIR, Brigade times, Estimated Restart, etc.) to generate this timeline.</p>}
        <div className="tl-legend">
          <div className="tl-li"><div className="tl-dot" style={{ background: '#0b7285' }}></div>Pre-Loss Context</div>
          <div className="tl-li"><div className="tl-dot" style={{ background: '#b91c1c' }}></div>Loss Event</div>
          <div className="tl-li"><div className="tl-dot" style={{ background: '#5b21b6' }}></div>Immediate Response</div>
          <div className="tl-li"><div className="tl-dot" style={{ background: '#1a6b3a' }}></div>Post-Event / Recovery</div>
        </div>
      </div>

      <div className="gi-foot"><span>SURVEYMASTER</span><span className="gi-foot-ref">{state.claim.claimRefNo || '—'}</span><span>Field Survey · General Information</span></div>
    </div>
  );
}

export default function ReportModal({ onClose }: { onClose: () => void }) {
  const [showTimeline, setShowTimeline] = useState(false);
  const [inkMode, setInkMode] = useState(false);

  const [printHintShown, setPrintHintShown] = useState(false);
  const printReport = () => {
    if (!printHintShown) {
      setPrintHintShown(true);
      // eslint-disable-next-line no-alert
      window.alert('Tip: for a clean printout with no browser date/URL header or footer, open "More settings" in the print dialog and uncheck "Headers and footers".');
    }
    window.print();
  };

  return (
    <div className="modal-overlay show" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box report-doc">
        <div className="report-toolbar">
          <h3>📄 General Information</h3>
          <div className="report-toolbar-actions">
            <label className="tog-wrap" title="Show the claim timeline in this report">
              <span className="tog-icon" aria-hidden="true">📅</span>
              <input type="checkbox" checked={showTimeline} onChange={e => setShowTimeline(e.target.checked)} aria-label="Show timeline in report" />
              <span className="tog-track" aria-hidden="true"><span className="tog-thumb"></span></span>
              <span className="tog-label">Timeline</span>
            </label>
            <label className="tog-wrap" title="Ink-friendly view — strips colour fills for a lighter printout">
              <span className="tog-icon" aria-hidden="true">💧</span>
              <input type="checkbox" checked={inkMode} onChange={e => setInkMode(e.target.checked)} aria-label="Use ink-friendly view for print" />
              <span className="tog-track" aria-hidden="true"><span className="tog-thumb"></span></span>
              <span className="tog-label">Ink-Friendly</span>
            </label>
            <button className="report-print-btn" onClick={printReport}>🖨️ Print / Save PDF</button>
            <button className="report-close-btn" onClick={onClose}>✕</button>
          </div>
        </div>
        <ReportPaper showTimeline={showTimeline} inkMode={inkMode} />
      </div>
    </div>
  );
}

