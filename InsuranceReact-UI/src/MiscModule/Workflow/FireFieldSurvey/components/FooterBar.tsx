import React, { useEffect, useRef, useState } from 'react';
import { useSurveyState, useSurveyDispatch } from '../context/SurveyContext';
import { useSectionRegistry } from '../context/SectionRegistryContext';
import { useToast } from '../context/ToastContext';
import { allVisibleFieldsForStage, findSectionForField } from '../utils/logic';

export default function FooterBar() {
  const state = useSurveyState();
  const { dispatch, saveNow, clearDraft } = useSurveyDispatch();
  const { toast } = useToast();
  const { expandAll, jumpToField } = useSectionRegistry();
  const { submitted, saveStatus } = state;

  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setQuery(''); };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const results = query.trim()
    ? allVisibleFieldsForStage(state)
        .filter(f => f.id.toLowerCase().includes(query.trim().toLowerCase()) || f.label.toLowerCase().includes(query.trim().toLowerCase()))
        .slice(0, 8)
    : [];

  const pick = (fid: string) => {
    const domId = findSectionForField(fid, state);
    setQuery('');
    jumpToField(fid, domId);
  };

  const handleClearDraft = () => {
    if (!window.confirm('Discard the saved draft for this claim and start fresh?\n\nThis cannot be undone.')) return;
    clearDraft();
    toast('Draft cleared — starting fresh.', '');
  };

  const handleSubmit = () => {
    if (!submitted) {
      if (!window.confirm('Submit this survey?\n\nIt will be locked from further edits — sections can still be opened to review, but fields, the peril selection, and checklists become read-only until you tap Edit.')) return;
      dispatch({ type: 'SET_SUBMITTED', value: true });
      saveNow();
      toast('Survey submitted and locked. Tap Edit to make further changes.', 'success');
    } else {
      if (!window.confirm('Reopen this survey for editing?\n\nIt goes back to an editable draft until you submit again.')) return;
      dispatch({ type: 'SET_SUBMITTED', value: false });
      saveNow();
      toast('Survey reopened for editing.', '');
    }
  };

  return (
    <div className="footer-bar" style={{ display: 'flex' }}>
      <div className="footer-left">
        <div className="search-wrap" ref={wrapRef}>
          <input type="text" placeholder="🔍 Jump to a field..." value={query} onChange={e => setQuery(e.target.value)} />
          <div className={`search-results${results.length || query.trim() ? ' show' : ''}`}>
            {query.trim() && results.length === 0 && <div className="search-result-item">No matches</div>}
            {results.map(f => (
              <div key={f.id} className="search-result-item" onClick={() => pick(f.id)}>
                <span>{f.label}</span><span className="search-result-tag">{f.id}</span>
              </div>
            ))}
          </div>
        </div>
        <button className="ctrl-btn" onClick={() => setExpanded(expandAll())}>
          {expanded ? '⤡ Collapse all' : '⤢ Expand all'}
        </button>
        <button className="ctrl-btn danger" title="Discard the saved draft for this claim and start over" style={{ opacity: 0.75 }} disabled={submitted} onClick={handleClearDraft}>
          🗑️ Clear draft
        </button>
      </div>
      <div className="footer-right">
        <span className="save-badge"><span className="dot"></span><span>{saveStatus}</span></span>
        <span className="sync-badge">● Synced</span>
        <button className={`btn-primary ${submitted ? 'btn-edit' : 'btn-submit'}`} onClick={handleSubmit}>
          {submitted ? '✎ Edit' : '✓ Submit'}
        </button>
      </div>
    </div>
  );
}
